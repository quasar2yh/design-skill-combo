import * as THREE from 'three';
import { HEAD, HASH, FS_VERT } from './glsl.js';
import { makeNoise, makeHanji } from './textures.js';

// 그림 한 장이 만들어지는 순서
//   1) 밑그림: 색 + (법선·식별번호·거리)   2) 먹선과 담채   3) 호분 알갱이·비·안개   4) 번짐   5) 한지
export const triangle = new THREE.BufferGeometry();
triangle.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));

function screenMaterial(fragmentShader, uniforms, extra = {}) {
  return new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: FS_VERT, fragmentShader: HEAD + fragmentShader, uniforms,
    depthTest: false, depthWrite: false, ...extra,
  });
}

const PAINT = /* glsl */`
uniform sampler2D tColor, tInfo, tNoise, tPaper;
uniform vec2 uRes;
uniform float uPxM, uLine, uBoil, uWobble, uInkAmt;
uniform vec3 uInk;
in vec2 vUv;
out vec4 o;
const int K = 12;
const vec2 TAP[12] = vec2[12](
  vec2(1.,0.), vec2(-1.,0.), vec2(.5,.866), vec2(-.5,-.866), vec2(-.5,.866), vec2(.5,-.866),
  vec2(.5,.289), vec2(-.5,-.289), vec2(0.,.577), vec2(0.,-.577), vec2(-.5,.289), vec2(.5,-.289));
vec3 nrm(vec2 e){ return vec3(e, sqrt(max(0., 1. - dot(e, e)))); }
void main(){
  vec2 px = 1. / uRes;
  float k = uRes.y / 1080.;
  vec2 q = gl_FragCoord.xy / uRes.y;
  vec4 w = texture(tNoise, q * 1.9 + uBoil);
  vec4 w2 = texture(tNoise, q * .63 + uBoil * 1.7);
  vec2 uv = vUv + ((w.rg - .5) * 1.0 + (w2.rg - .5) * 1.2) * px * uWobble * k;
  vec4 c = texture(tColor, uv);
  vec4 a = texture(tInfo, uv);
  // 가장 가까운 물체의 거리로 붓 굵기를 정한다
  float za = a.a, near = za, who = a.b;
  float R0 = 4.2 * k;
  for (int i = 0; i < 4; i++) { vec4 d = texture(tInfo, uv + TAP[i + 2] * px * R0); if (d.a < near) { near = d.a; who = d.b; } }
  float thin = step(299.5, who);                          // 300번부터는 가는 선으로 그릴 물체(띠, 깃)
  float press = .55 + .95 * smoothstep(.25, .75, mix(w2.b, w.r, .45));
  float wid = clamp(uLine * uPxM / near * mix(1., .46, thin), 0., 4.6 * k) * press;
  if (wid > .28) {
    float ida = floor(a.b), nwa = fract(a.b);
    vec3 na = nrm(a.rg);
    float qa = 1. / za;
    float sum = 0., soft = 0.; vec2 dir = vec2(0.);
    float R = max(wid, .8);
    for (int i = 0; i < K; i += 2) {
      vec2 off = TAP[i] * R;
      vec4 b = texture(tInfo, uv + off * px), d = texture(tInfo, uv - off * px);
      float zb = b.a, zd = d.a;
      float eb = step(.5, abs(floor(b.b) - ida)), ed = step(.5, abs(floor(d.b) - ida));
      float cz = abs(1. / zb + 1. / zd - 2. * qa) * za;
      float ez = smoothstep(.035, .09, cz);
      eb = max(eb, ez * step(za, zb)); ed = max(ed, ez * step(za, zd));
      float n1 = (1. - eb) * smoothstep(.16, .62, 1. - dot(na, nrm(b.rg))) * nwa;
      float n2 = (1. - ed) * smoothstep(.16, .62, 1. - dot(na, nrm(d.rg))) * nwa;
      sum += eb + ed; soft += n1 + n2;
      dir += off * (eb * sign(zb - za) - ed * sign(zd - za));
    }
    sum /= float(K); soft /= float(K);
    float side = length(dir) > .001 ? dot(normalize(dir), vec2(.5, -.866)) : 0.;
    float lo = .20 - .09 * side;
    float line = smoothstep(lo, lo + .20, sum);
    line = max(line, smoothstep(.16, .5, soft) * .72);
    line *= smoothstep(.28, .95, wid / k);
    // 마른 붓: 종이결 사이로 먹이 끊긴다
    float dry = texture(tPaper, q * 1.05).b;
    line *= mix(1., smoothstep(.30, .56, dry + (press - .7) * .35), .42);
    c.rgb = mix(c.rgb, uInk, line * uInkAmt);
    c.a *= 1. - line;
  }
  o = c;
}`;

const DOWN = /* glsl */`
uniform sampler2D tA, tB, tNoise;
uniform float uMix, uFirst;
uniform vec2 uTexel;
in vec2 vUv;
out vec4 o;
vec3 src(vec2 uv){
  vec4 a = texture(tA, uv);
  if (uFirst < .5) return a.rgb;
  vec3 c = a.rgb * min(a.a, 1.5);
  if (uMix > 0.) { vec4 b = texture(tB, uv); c = mix(c, b.rgb * min(b.a, 1.5), uMix); }
  return c;
}
void main(){
  vec3 s = src(vUv) * 4.;
  s += src(vUv + uTexel * vec2(1., 1.)); s += src(vUv + uTexel * vec2(-1., 1.));
  s += src(vUv + uTexel * vec2(1., -1.)); s += src(vUv + uTexel * vec2(-1., -1.));
  o = vec4(s / 8., 1.);
}`;
const UP = /* glsl */`
uniform sampler2D tA;
uniform vec2 uTexel;
uniform float uGain;
in vec2 vUv;
out vec4 o;
void main(){
  vec3 s = vec3(0.);
  s += texture(tA, vUv + uTexel * vec2(-2., 0.)).rgb + texture(tA, vUv + uTexel * vec2(2., 0.)).rgb;
  s += texture(tA, vUv + uTexel * vec2(0., -2.)).rgb + texture(tA, vUv + uTexel * vec2(0., 2.)).rgb;
  s += 2. * (texture(tA, vUv + uTexel * vec2(1., 1.)).rgb + texture(tA, vUv + uTexel * vec2(-1., 1.)).rgb
           + texture(tA, vUv + uTexel * vec2(1., -1.)).rgb + texture(tA, vUv + uTexel * vec2(-1., -1.)).rgb);
  o = vec4(s / 12. * uGain, 1.);
}`;

const FINAL = /* glsl */`
uniform sampler2D tA, tB, tBloom, tNoise, tPaper;
uniform vec2 uRes, uSrc;
uniform float uMix, uTime, uBloom;
in vec2 vUv;
out vec4 o;
${HASH}
float mixAt(vec2 q){
  if (uMix <= 0.) return 0.;
  if (uMix >= 1.) return 1.;
  // 젖은 종이에 먹이 스미듯 겹쳐지는 디졸브. 한가운데에서 정확히 반반이 된다.
  float n = texture(tNoise, q * .55).r * .6 + texture(tNoise, q * 1.6).b * .4;
  n = clamp((n - .5) * 1.5 + .5, 0., 1.);
  float m = smoothstep(0., 1., clamp((uMix - n * .45) / .55, 0., 1.));
  return mix(uMix, m, .5);
}
vec3 pic(vec2 uv, float m){
  vec3 c = texture(tA, uv).rgb;
  if (m > 0.) c = mix(c, texture(tB, uv).rgb, m);
  return c;
}
float luma(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
void main(){
  vec2 q = gl_FragCoord.xy / uRes.y;
  float m = mixAt(q);
  vec2 px = 1. / uSrc;
  // 가장자리 계단을 눌러 주는 가벼운 FXAA
  vec3 c = pic(vUv, m);
  float lM = luma(c);
  float lNW = luma(pic(vUv + px * vec2(-.75, .75), m)), lNE = luma(pic(vUv + px * vec2(.75, .75), m));
  float lSW = luma(pic(vUv + px * vec2(-.75, -.75), m)), lSE = luma(pic(vUv + px * vec2(.75, -.75), m));
  float lo = min(lM, min(min(lNW, lNE), min(lSW, lSE))), hi = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
  if (hi - lo > max(.035, hi * .12)) {
    vec2 d = vec2(-((lNW + lNE) - (lSW + lSE)), ((lNW + lSW) - (lNE + lSE)));
    float r = 1. / (min(abs(d.x), abs(d.y)) + max((lNW + lNE + lSW + lSE) * .03, .008));
    d = clamp(d * r, -6., 6.) * px;
    vec3 a = .5 * (pic(vUv + d * (1. / 3. - .5), m) + pic(vUv + d * (2. / 3. - .5), m));
    vec3 b = a * .5 + .25 * (pic(vUv - d * .5, m) + pic(vUv + d * .5, m));
    float lB = luma(b);
    c = (lB < lo || lB > hi) ? a : b;
  }
  // 번짐: 호분과 등불 둘레로 물기가 배어난다
  vec3 bl = texture(tBloom, vUv).rgb * uBloom;
  c = c + bl * (1. - c * .75);

  // 한지
  vec2 pu = gl_FragCoord.xy / uRes.y * (1080. / 1024.);
  vec4 P = texture(tPaper, pu), P2 = texture(tPaper, pu + vec2(.0011, -.0011));
  vec4 N = texture(tNoise, q * .42 + .37);
  float L = luma(c);
  float grain = (P.b - .5) * 1.05 + (N.r - .5) * .36;
  c = pow(max(c, 0.), vec3(1. + grain * .34));                   // 결을 따라 안료가 고이는 정도
  vec3 paper = vec3(.93, .89, .80);
  c += (paper - c) * P.g * mix(.10, .13, smoothstep(.0, .5, L));   // 물이 덜 든 밝은 올
  c *= 1. - P.r * mix(.10, .17, L);                                // 어두운 올
  c += (P.b - P2.b) * .055;                                        // 종이 요철
  c = mix(c, paper * luma(c) * 1.07, .05);

  // 가장자리로 갈수록 먹이 짙게 고인다
  vec2 e = vUv * 2. - 1.;
  float v = dot(e * vec2(.86, .94), e * vec2(.86, .94));
  c *= 1. - .30 * smoothstep(.55, 1.75, v + (N.r - .5) * .55);
  c += (hash21(gl_FragCoord.xy + fract(uTime) * 61.) - .5) / 255.;
  o = vec4(c, 1.);
}`;

export class Stage {
  constructor(canvas, context) {
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, context, antialias: false, alpha: false, depth: false, stencil: false });
    r.autoClear = false;
    r.outputColorSpace = THREE.LinearSRGBColorSpace; // 색은 처음부터 끝까지 물감 값(화면 값)으로 다룬다
    r.sortObjects = true;
    r.setPixelRatio(1);
    this.noise = makeNoise();
    this.paper = makeHanji();
    this.scene = new THREE.Scene();
    this.cam = new THREE.Camera();
    this.quad = new THREE.Mesh(triangle, null);
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);
    this.samples = 4;

    this.common = {
      tNoise: { value: this.noise }, tPaper: { value: this.paper }, tInfo: { value: null },
      uRes: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 }, uBoil: { value: 0 }, uPxM: { value: 1 },
    };
    this.paintMat = screenMaterial(PAINT, {
      tColor: { value: null }, tInfo: this.common.tInfo, tNoise: this.common.tNoise, tPaper: this.common.tPaper,
      uRes: this.common.uRes, uPxM: this.common.uPxM, uBoil: this.common.uBoil,
      uLine: { value: 0.0085 }, uWobble: { value: 1.6 }, uInkAmt: { value: 0.94 }, uInk: { value: new THREE.Color(0.035, 0.04, 0.062) },
    });
    this.downMat = screenMaterial(DOWN, { tA: { value: null }, tB: { value: null }, tNoise: this.common.tNoise, uMix: { value: 0 }, uFirst: { value: 0 }, uTexel: { value: new THREE.Vector2() } });
    this.upMat = screenMaterial(UP, { tA: { value: null }, uTexel: { value: new THREE.Vector2() }, uGain: { value: 1 } }, {
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true,
    });
    this.finalMat = screenMaterial(FINAL, {
      tA: { value: null }, tB: { value: null }, tBloom: { value: null }, tNoise: this.common.tNoise, tPaper: this.common.tPaper,
      uRes: { value: new THREE.Vector2() }, uSrc: this.common.uRes, uMix: { value: 0 }, uTime: this.common.uTime, uBloom: { value: 0.9 },
    });
  }

  // out: 캔버스 크기, scale: 내부 해상도 비율
  setSize(outW, outH, inW, inH) {
    this.renderer.setSize(outW, outH, false);
    this.finalMat.uniforms.uRes.value.set(outW, outH);
    if (this.w === inW && this.h === inH && this.gbuf && this.gbuf.samples === this.samples) return;
    this.w = inW; this.h = inH;
    this.common.uRes.value.set(inW, inH);
    for (const t of [this.gbuf, this.glight, this.a, this.b, ...(this.mips || [])]) t && t.dispose();
    const half = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, generateMipmaps: false, colorSpace: THREE.NoColorSpace };
    const sheet = (samples) => {
      const g = new THREE.WebGLRenderTarget(inW, inH, { ...half, count: 2, samples, depthBuffer: true, resolveDepthBuffer: false });
      g.textures[0].type = THREE.UnsignedByteType;
      g.textures[1].minFilter = g.textures[1].magFilter = THREE.NearestFilter;
      return g;
    };
    this.gbuf = sheet(this.samples); this.glight = sheet(0); // 하늘뿐인 숏 1과 두 장을 겹쳐 그리는 디졸브에서는 다중 표본을 아낀다
    this.a = new THREE.WebGLRenderTarget(inW, inH, { ...half, depthBuffer: false });
    this.b = new THREE.WebGLRenderTarget(inW, inH, { ...half, depthBuffer: false });
    this.mips = [];
    let w = inW, h = inH;
    for (let i = 0; i < 6; i++) {
      w = Math.max(2, w >> 1); h = Math.max(2, h >> 1);
      this.mips.push(new THREE.WebGLRenderTarget(w, h, { ...half, depthBuffer: false }));
    }
  }

  pass(mat, target) {
    this.quad.material = mat;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.scene, this.cam);
  }

  // 숏 하나를 그려 target(a 또는 b)에 담는다
  paint(shapes, washes, camera, target, light = false) {
    const r = this.renderer, g = light ? this.glight : this.gbuf;
    this.paintMat.uniforms.tColor.value = g.textures[0]; this.common.tInfo.value = g.textures[1];
    this.common.uPxM.value = this.h / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
    r.setRenderTarget(g);
    r.clear(true, true, false);
    r.render(shapes, camera);
    this.pass(this.paintMat, target);
    r.render(washes, camera);
  }

  // a와 b를 mix 비율로 겹쳐 화면에 낸다
  present(mix) {
    const d = this.downMat.uniforms, u = this.upMat.uniforms, f = this.finalMat.uniforms;
    d.tB.value = this.b.texture; d.uMix.value = mix;
    let src = this.a;
    for (let i = 0; i < this.mips.length; i++) {
      d.tA.value = src.texture; d.uFirst.value = i === 0 ? 1 : 0;
      d.uTexel.value.set(1 / src.width, 1 / src.height);
      this.pass(this.downMat, this.mips[i]);
      src = this.mips[i];
    }
    for (let i = this.mips.length - 1; i > 0; i--) {
      u.tA.value = this.mips[i].texture;
      u.uTexel.value.set(0.5 / this.mips[i].width, 0.5 / this.mips[i].height);
      u.uGain.value = 0.82;
      this.pass(this.upMat, this.mips[i - 1]);
    }
    f.tA.value = this.a.texture; f.tB.value = this.b.texture; f.tBloom.value = this.mips[0].texture; f.uMix.value = mix;
    this.pass(this.finalMat, null);
  }
}
