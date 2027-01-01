// 화면 파이프라인
// 장면(MRT: 색 + 먹선 버퍼, MSAA) -> 먹선 -> (모션 블러) -> 번짐 -> 한지 위에 앉히기
import * as THREE from 'three';
import { U, pass, blit, rt, rng, v2, v3, FS_VS, TAU } from './core.js';

// 한지: 닥나무 섬유(캔버스로 그은 가는 획) + 펄프 요철
function bakePaper(renderer) {
  const W = 1920, H = 1080, cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, W, H);
  const r = rng(4242);
  g.lineCap = 'round';
  for (let i = 0; i < 2100; i++) {
    const long = r() < 0.16, len = long ? r.range(120, 340) : r.range(24, 110);
    let x = r() * W, y = r() * H, a = r() * TAU, k = r.gauss() * (long ? 0.006 : 0.016);
    const light = r() < 0.62;
    g.strokeStyle = light ? `rgba(255,255,255,${r.range(0.05, long ? 0.34 : 0.22)})` : `rgba(0,0,0,${r.range(0.04, 0.20)})`;
    g.lineWidth = long ? r.range(0.7, 1.7) : r.range(0.5, 1.2);
    g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < len; s += 9) { a += k * 9 + r.gauss() * 0.05; x += Math.cos(a) * 9; y += Math.sin(a) * 9; g.lineTo(x, y); }
    g.stroke();
  }
  const tx = new THREE.CanvasTexture(cv);
  tx.generateMipmaps = false; tx.minFilter = THREE.LinearFilter;
  const t = rt(W, H, { mip: true });
  const m = pass(/* glsl */`
  uniform sampler2D tF;
  void main(){
    vec2 p = vUv*vec2(1.7778, 1.);
    float f = texture(tF, vUv).r - .5;
    float pulp = texture(uNoise, p*2.1).g*.5 + texture(uNoise, p*5.3).a*.5;
    float fine = texture(uNoise, p*3.7 + .31).a;
    float laid = sin(vUv.y*1080.*.42 + texture(uNoise, p*1.3).r*6.)*.5 + .5;     // 발틀 자국
    oCol = vec4(f + .5, pulp, fine, laid);
  }`, { tF: { value: tx } }, 'paperBake');
  blit(renderer, m, t);
  m.dispose(); tx.dispose();
  return t.texture;
}

export function makePipeline(renderer) {
  const P = { w: 0, h: 0, samples: 4 };
  const tPaper = bakePaper(renderer);
  const px = { value: v2() }, nf = { value: v2(0.1, 1000) };
  const src = { a: { value: null }, b: { value: null }, d: { value: null } };

  const ink = pass(/* glsl */`
  uniform sampler2D tCol, tInk, tDep; uniform vec2 uPx, uNF; uniform float uBoil, uLine; uniform vec2 uFar;
  float linZ(float d){ return uNF.x*uNF.y/(uNF.y - d*(uNF.y - uNF.x)); }
  const vec2 D[4] = vec2[4](vec2(1., 0.), vec2(0., 1.), vec2(.71, .71), vec2(.71, -.71));
  float part(float a, float b){ return smoothstep(.010, .026, abs(a - b)); }
  float edge(vec3 a, vec3 b, float z0, float z){
    return max(part(a.z, b.z), max(smoothstep(.17, .40, distance(a.xy, b.xy))*.7, smoothstep(.016, .045, abs(z - z0)/min(z, z0))));
  }
  void near(float id, float z, inout float zp, inout float zb){ if (id > .49) zb = max(zb, z); else if (id > .02) zp = min(zp, z); }
  void main(){
    vec3 c = texture(tCol, vUv).rgb;
    vec2 q = vUv*vec2(1.7778, 1.);
    vec4 w = texture(uNoise, q*2.1 + uBoil);
    vec2 uv = vUv + (w.rg - .5)*uPx*uPix*4.5;                                // 손의 떨림
    float press = uPix*uLine*(.45 + 1.75*smoothstep(.30, .72, texture(uNoise, q*.9 + uBoil*.37).g)), r = max(press, .95);   // 붓의 눌림. 한 픽셀보다 가늘면 점점이 끊기므로 옅게 긋는다
    vec4 g0 = texture(tInk, uv);
    vec3 a = g0.a > .004 ? g0.rgb/g0.a : vec3(.5, .5, 0.);
    float z0 = linZ(texture(tDep, uv).r), zn = z0, e = 0., m = 0., idm = a.z, zp = 1e6, zb = 0.;          // zp: 사람·소의 가장 앞 깊이, zb: 새의 가장 뒤 깊이
    near(a.z, z0, zp, zb);
    for (int i = 0; i < 4; i++) {
      vec2 o = D[i]*r*uPx;
      vec4 g = texture(tInk, uv + o), h = texture(tInk, uv - o);
      vec3 b = g.a > .004 ? g.rgb/g.a : vec3(.5, .5, 0.), c2 = h.a > .004 ? h.rgb/h.a : vec3(.5, .5, 0.);
      float z1 = linZ(texture(tDep, uv + o).r), z2 = linZ(texture(tDep, uv - o).r);
      float s1 = edge(a, b, z0, z1)*max(g.a, g0.a), s2 = edge(a, c2, z0, z2)*max(h.a, g0.a), s3 = part(b.z, c2.z)*max(g.a, h.a);   // s3: 반쯤 섞인 픽셀을 건너뛰어 본다
      e += max(s1 + s2, s3); m = max(m, max(s3, max(s1, s2))); idm = max(idm, max(b.z, c2.z)); zn = min(zn, min(z1, z2));
      near(b.z, z1, zp, zb); near(c2.z, z2, zp, zb);
    }
    if (m > .01) {
      float s = clamp(e*.34, 0., 1.)*.75 + m*.25;
      float hair = texture(uNoise, q*2.4 + uBoil).a;
      s *= smoothstep(-.10, .34, s - hair*.42 + .12);                           // 마른 붓의 끊김
      s *= mix(.30, 1., min(press/r, 1.))*(1. - smoothstep(uFar.x, uFar.y, zn));                                 // 쓸려 흐르는 배경에는 선을 긋지 않는다
      bool pale = idm > .49 && zp > zb*.992;                                    // 새끼리는 물 빠진 선, 새 앞에 선 사람과 나머지는 먹선
      c = mix(c, pale ? c*.55 + vec3(.204, .261, .385) : vec3(.035, .042, .070), s*(pale ? .50 : .93));
    }
    oCol = vec4(c, 1.);
  }`, { tCol: src.a, tInk: src.b, tDep: src.d, uPx: px, uNF: nf, uBoil: { value: 0 }, uLine: { value: 1 }, uFar: { value: v2(1e5, 2e5) } }, 'ink');

  // 깊이를 보는 재투영 블러: 가까운 것은 먼 것 위로 번지지 않는다. 붓으로 쓸어낸 배경이 된다.
  const mb = pass(/* glsl */`
  uniform sampler2D tCol, tDep; uniform vec2 uPx, uNF; uniform mat4 uRe; uniform float uShut; uniform vec4 uKeep;
  float linZ(float d){ return uNF.x*uNF.y/(uNF.y - d*(uNF.y - uNF.x)); }
  void main(){
    float d = texture(tDep, vUv).r, z = linZ(d);
    vec3 c0 = texture(tCol, vUv).rgb;
    vec4 p = uRe*vec4(vUv*2. - 1., d*2. - 1., 1.);
    vec2 vel = (vUv - (p.xy/p.w*.5 + .5))*uShut;
    vel *= smoothstep(uKeep.x, uKeep.y, z)*min(1., 88.*uPix/max(length(vel/uPx), .001));
    float L = length(vel/uPx); if (L < .7) { oCol = vec4(c0, 1.); return; }
    float j = h21(gl_FragCoord.xy), lim = min(z*.90, uKeep.y); vec3 acc = c0, a = c0, b = c0;             // 앞뒤로 나아가다 두 사람에 막히면 마지막 색을 이어 쓴다
    for (int i = 0; i < 7; i++) {
      vec2 o = vel*(float(i) + .30 + .70*j)/14., f = o + vel/L*1.6;
      if (linZ(textureLod(tDep, vUv + f, 0.).r) > lim) a = textureLod(tCol, vUv + o, 0.).rgb;
      if (linZ(textureLod(tDep, vUv - f, 0.).r) > lim) b = textureLod(tCol, vUv - o, 0.).rgb;
      acc += a + b;
    }
    oCol = vec4(acc/15., 1.);
  }`, { tCol: src.a, tDep: src.d, uPx: px, uNF: nf, uRe: { value: new THREE.Matrix4() }, uShut: { value: 1 }, uKeep: { value: new THREE.Vector4(0, 0.01, 0, 0) } }, 'motionBlur');

  // 디졸브: 다음 그림이 젖은 종이에 스며들듯 나타난다 (가운데 시각 = 콘티의 전환 시각)
  const mixp = pass(/* glsl */`
  uniform sampler2D tCol, tB; uniform float uK;
  void main(){
    vec2 q = vUv*vec2(1.7778, 1.);
    float n = texture(uNoise, q*.55 + .2).r*.72 + texture(uNoise, q*1.9).g*.28;
    n = clamp((n - .5)*1.35 + .5, 0., 1.);
    float soft = .45, k = smoothstep(n - soft, n + soft, mix(-soft, 1. + soft, uK));
    vec3 a = texture(tCol, vUv).rgb, b = texture(tB, vUv).rgb;
    oCol = vec4(mix(a, b, k), 1.);
  }`, { tCol: src.a, tB: src.b, uK: { value: 0 } }, 'dissolve');

  const down = pass(/* glsl */`
  uniform sampler2D tCol; uniform vec2 uPx;
  void main(){
    vec2 o = uPx;
    vec3 c = texture(tCol, vUv).rgb*.25;
    c += (texture(tCol, vUv + o*vec2(1., 1.)).rgb + texture(tCol, vUv + o*vec2(-1., 1.)).rgb + texture(tCol, vUv + o*vec2(1., -1.)).rgb + texture(tCol, vUv + o*vec2(-1., -1.)).rgb)*.1875;
    oCol = vec4(c, 1.);
  }`, { tCol: src.a, uPx: { value: v2() } }, 'down');
  const up = pass(/* glsl */`
  uniform sampler2D tCol, tB; uniform vec2 uPx; uniform float uMixK;
  void main(){
    vec2 o = uPx; vec3 c = vec3(0.);
    c += (texture(tCol, vUv + o*vec2(1., 0.)).rgb + texture(tCol, vUv + o*vec2(-1., 0.)).rgb + texture(tCol, vUv + o*vec2(0., 1.)).rgb + texture(tCol, vUv + o*vec2(0., -1.)).rgb)*.166;
    c += (texture(tCol, vUv + o).rgb + texture(tCol, vUv - o).rgb + texture(tCol, vUv + o*vec2(1., -1.)).rgb + texture(tCol, vUv + o*vec2(-1., 1.)).rgb)*.084;
    oCol = vec4(mix(texture(tB, vUv).rgb, c, uMixK), 1.);
  }`, { tCol: src.a, tB: src.b, uPx: { value: v2() }, uMixK: { value: 0.55 } }, 'up');

  const fin = pass(/* glsl */`
  uniform sampler2D tCol, tSoft, tWide, tPaper; uniform float uGlow, uPaperK, uVig; uniform vec3 uTone;
  void main(){
    vec3 c = texture(tCol, vUv).rgb, s = texture(tSoft, vUv).rgb, w = texture(tWide, vUv).rgb;
    float l = luma(c), ls = luma(s);
    c *= 1. - clamp((ls - l)*1.15, 0., .30);                                   // 젖은 가장자리에 먹이 고인다
    vec3 gl = w*smoothstep(.24, .72, luma(w))*.72 + s*smoothstep(.55, .95, ls)*.30;
    c = 1. - (1. - min(c, 1.))*(1. - min(gl*uGlow, vec3(.85)));                // 번짐
    c *= uTone;
    vec4 p = texture(tPaper, vUv);
    float fib = p.r - .5, pulp = p.g - .5, fine = p.b - .5, laid = p.a - .5;
    l = luma(c);
    float dens = -log(max(l, .018))/4.;                                       // 물감 농도
    float gran = (pulp*.62 + fine*.50)*mix(.30, 1., smoothstep(0., .55, dens));  // 과립: 짙은 워시일수록 펄프 골에 앉는다
    c *= exp(-gran*uPaperK*.62);
    c += (fib*.20 + laid*.016)*uPaperK*(.16 + l*.62);                          // 섬유
    vec2 q = vUv*2. - 1.;
    float v = dot(q*vec2(.82, .92), q*vec2(.82, .92)) + (texture(uNoise, vUv*vec2(1.2, .7)).r - .5)*.55;
    c *= 1. - uVig*smoothstep(.55, 1.75, v);
    c = mix(c, c*vec3(1.02, 1., .955) + vec3(.010, .008, .002), smoothstep(.25, .9, l));   // 밝은 곳은 종이색으로
    c += (h21(gl_FragCoord.xy + fract(uT)*61.) - .5)/255.;
    oCol = vec4(c, 1.);
  }`, { tCol: src.a, tSoft: { value: null }, tWide: { value: null }, tPaper: { value: tPaper }, uGlow: { value: 1 }, uPaperK: { value: 1 }, uVig: { value: 0.42 }, uTone: { value: v3(1, 1, 1) } }, 'final');

  const scene = (w, h) => {
    const t = new THREE.WebGLRenderTarget(w, h, { count: 2, samples: P.samples, depthBuffer: true, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    t.textures[0].format = THREE.RGBFormat; t.textures[0].type = THREE.UnsignedInt101111Type;
    t.textures[1].format = THREE.RGBAFormat; t.textures[1].type = THREE.UnsignedByteType;
    t.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    return t;
  };

  P.resize = (w, h, samples = P.samples) => {
    if (w === P.w && h === P.h && samples === P.samples) return;
    for (const k of ['A', 'i1', 'i2', 'i3']) P[k]?.dispose();
    P.mips?.forEach((m) => m.dispose()); P.ups?.forEach((m) => m.dispose());
    P.w = w; P.h = h; P.samples = samples;
    P.A = scene(w, h); for (const k of ['i1', 'i2', 'i3']) P[k] = rt(w, h, { hdr: true });
    P.mips = []; P.ups = [];
    for (let i = 1; i <= 5; i++) { const a = Math.max(2, w >> i), b = Math.max(2, h >> i); P.mips.push(rt(a, b, { hdr: true })); if (i < 5) P.ups.push(rt(a, b, { hdr: true })); }
  };
  P.tiny = scene(32, 18); P.dot = rt(32, 18, { hdr: true });          // 예열용

  P.ink = (target, out, line, color, far) => {
    src.a.value = color ?? target.textures[0]; if (far) ink.uniforms.uFar.value.set(...far); else ink.uniforms.uFar.value.set(1e5, 2e5); src.b.value = target.textures[1]; src.d.value = target.depthTexture;
    px.value.set(1 / P.w, 1 / P.h); ink.uniforms.uLine.value = line;
    blit(renderer, ink, out);
  };
  P.blur = (target, out, re, shutter, keep) => {
    src.a.value = target.textures[0]; src.d.value = target.depthTexture; mb.uniforms.uRe.value.copy(re); mb.uniforms.uShut.value = shutter;
    mb.uniforms.uKeep.value.set(keep[0], keep[1], 0, 0);
    blit(renderer, mb, out);
  };
  P.dissolve = (a, b, out, k) => { src.a.value = a.texture; src.b.value = b.texture; mixp.uniforms.uK.value = k; blit(renderer, mixp, out); };
  P.finish = (img, look) => {
    let prev = img.texture, pw = P.w, ph = P.h;
    for (const m of P.mips) { src.a.value = prev; down.uniforms.uPx.value.set(1 / pw, 1 / ph); blit(renderer, down, m); prev = m.texture; pw = m.width; ph = m.height; }
    for (let i = P.ups.length - 1; i >= 0; i--) {
      src.a.value = prev; src.b.value = P.mips[i].texture; up.uniforms.uPx.value.set(1 / pw, 1 / ph); up.uniforms.uMixK.value = 0.62;
      blit(renderer, up, P.ups[i]); prev = P.ups[i].texture; pw = P.ups[i].width; ph = P.ups[i].height;
    }
    src.a.value = img.texture; fin.uniforms.tSoft.value = P.mips[1].texture; fin.uniforms.tWide.value = P.ups[0].texture;
    for (const k of ['uGlow', 'uPaperK', 'uVig']) fin.uniforms[k].value = look[k];
    fin.uniforms.uTone.value.copy(look.tone);
    blit(renderer, fin, null);
  };
  P.boil = (v) => { ink.uniforms.uBoil.value = v; };
  P.setNF = (n, f) => nf.value.set(n, f); P.nf = nf;
  P.materials = { ink, mb, mixp, down, up, fin };
  return P;
}
