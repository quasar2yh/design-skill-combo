// Ink-wash post chain: ink lines from depth/normal/id (brush-weighted), colour wash that bleeds off the lines,
// pigment pooling at colour edges, wet-bleed dissolve, soft glow, hanji paper (fibres + pulp), grade.
import * as THREE from 'three';
import { Pass } from './core.js';

const INK = `
uniform sampler2D tColor; uniform sampler2D tInfo; uniform vec2 uRes; uniform float uLineW;
void main(){
  vec2 px = 1.0 / uRes;
  float sc = uRes.y / 1080.0;
  vec2 fp = vUv * uRes / sc;                      // 1080p-normalised pixel coords (stable look across sizes)
  // colour layer wobbles a little off the line layer, like wash laid over a drawing
  vec2 wob = (vec2(vnoise(fp/70.0), vnoise(fp/70.0 + 17.0)) - 0.5) * 3.2 * px * sc;
  vec3 col = texture(tColor, vUv + wob).rgb;
  vec3 blur = (texture(tColor, vUv + wob + vec2(2.5, 1.5)*px*sc).rgb + texture(tColor, vUv + wob + vec2(-1.5, 2.5)*px*sc).rgb +
               texture(tColor, vUv + wob + vec2(-2.5, -1.5)*px*sc).rgb + texture(tColor, vUv + wob + vec2(1.5, -2.5)*px*sc).rgb) * 0.25;
  col = mix(col, blur, 0.35);
  // pigment pooling: darker where the wash changes
  float pool = clamp(length(blur - col) * 1.2, 0.0, 0.25);
  col *= 1.0 - pool;

  // ink lines
  float w = uLineW * sc * (0.55 + 0.9*vnoise(fp/120.0 + 3.1));
  // hand-drawn wobble of the line layer
  vec2 lw = (vec2(vnoise(fp/38.0 + 5.0), vnoise(fp/38.0 + 11.0)) - 0.5) * 1.6 * px * sc;
  vec2 uvL = vUv + lw;
  vec4 c = texture(tInfo, uvL);
  vec4 l = texture(tInfo, uvL - vec2(w, 0.0)*px), r = texture(tInfo, uvL + vec2(w, 0.0)*px);
  vec4 u = texture(tInfo, uvL + vec2(0.0, w)*px), d = texture(tInfo, uvL - vec2(0.0, w)*px);
  float ic = 1.0 / max(c.z, 0.05), il = 1.0 / max(l.z, 0.05), ir = 1.0 / max(r.z, 0.05), iu = 1.0 / max(u.z, 0.05), id = 1.0 / max(d.z, 0.05);
  float lap = max(abs(il + ir - 2.0*ic), abs(iu + id - 2.0*ic)) / max(max(ic, max(il, max(ir, max(iu, id)))), 1e-5);
  float eD = smoothstep(0.06, 0.2, lap);
  vec3 nc = vec3(c.xy, sqrt(max(0.0, 1.0 - dot(c.xy, c.xy))));
  float mn = 1.0;
  for (int k = 0; k < 4; k++){
    vec4 s = k == 0 ? l : (k == 1 ? r : (k == 2 ? u : d));
    vec3 ns = vec3(s.xy, sqrt(max(0.0, 1.0 - dot(s.xy, s.xy))));
    mn = min(mn, dot(nc, ns));
  }
  float eN = smoothstep(0.55, 0.3, mn) * step(0.01, c.w);
  float eI = max(max(step(0.004, abs(c.w - l.w)), step(0.004, abs(c.w - r.w))), max(step(0.004, abs(c.w - u.w)), step(0.004, abs(c.w - d.w))));
  float dmin = min(c.z, min(min(l.z, r.z), min(u.z, d.z)));
  float edge = max(eD, max(eN*0.85, eI));
  edge *= mix(1.0, 0.28, smoothstep(25.0, 500.0, dmin));
  edge *= 0.72 + 0.28*vnoise(fp/2.5);               // dry-brush break-up
  vec3 inkC = vec3(0.03, 0.032, 0.05);
  col = mix(col, inkC, clamp(edge, 0.0, 1.0) * 0.92);
  outColor = vec4(col, 1.0);
}`;

const MIX = `
uniform sampler2D tA; uniform sampler2D tB; uniform float uF; uniform vec2 uRes;
void main(){
  vec3 a = texture(tA, vUv).rgb;
  vec3 col = a;
  if (uF > 0.0){
    vec3 b = texture(tB, vUv).rgb;
    vec2 fp = vUv * vec2(uRes.x / uRes.y, 1.0);
    float n = fbm2(fp * 2.4 + 2.0) * 0.8 + 0.2 * fbm2(fp * 9.0 + 5.0);
    float th = uF * 1.7 - 0.35;
    float m = smoothstep(n - 0.3, n + 0.3, th);
    col = mix(a, b, m);
    col *= 1.0 - 0.22 * (m * (1.0 - m) * 4.0);       // wet edge of the bleed
  }
  outColor = vec4(col, 1.0);
}`;

const BRIGHT = `
uniform sampler2D tSrc; uniform vec2 uTexel;
void main(){
  vec3 s = vec3(0.0);
  for (int j = -1; j <= 1; j += 2) for (int i = -1; i <= 1; i += 2) s += texture(tSrc, vUv + vec2(float(i), float(j)) * uTexel).rgb;
  s *= 0.25;
  float l = max(s.r, max(s.g, s.b));
  outColor = vec4(s * smoothstep(0.7, 1.5, l), 1.0);
}`;
const BLUR = `
uniform sampler2D tSrc; uniform vec2 uDir;
void main(){
  vec3 s = texture(tSrc, vUv).rgb * 0.2270;
  s += (texture(tSrc, vUv + uDir*1.3846).rgb + texture(tSrc, vUv - uDir*1.3846).rgb) * 0.3162;
  s += (texture(tSrc, vUv + uDir*3.2308).rgb + texture(tSrc, vUv - uDir*3.2308).rgb) * 0.0703;
  outColor = vec4(s, 1.0);
}`;

const PAPER = `
uniform vec2 uRes;
float fibres(vec2 p, float cell, float wpx, float seed){
  vec2 q = p / cell; vec2 c = floor(q); float acc = 0.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++){
    vec2 cc = c + vec2(float(i), float(j));
    if (hash12(cc + seed*7.0) > 0.7) continue;
    vec2 o = cc + hash22(cc + seed);
    float ang = hash12(cc*1.7 + seed) * 6.2831;
    vec2 dir = vec2(cos(ang), sin(ang));
    float len = 0.5 + 1.0*hash12(cc + 3.1 + seed);
    vec2 d = q - o; float al = dot(d, dir); float ac = dot(d, vec2(-dir.y, dir.x));
    ac += 0.35 * al * al * (hash12(cc + 7.7 + seed) - 0.5);
    float f = (1.0 - smoothstep(0.0, wpx/cell, abs(ac))) * (1.0 - smoothstep(len*0.6, len, abs(al)));
    acc = max(acc, f * (0.4 + 0.6*hash12(cc + 9.9)));
  }
  return acc;
}
void main(){
  float sc = uRes.y / 1080.0;
  vec2 p = vUv * uRes / sc;
  float pulp = fbm2(p / 260.0) * 0.6 + fbm2(p / 45.0 + 9.0) * 0.4;
  float fb = max(fibres(p, 34.0, 0.7, 1.0), fibres(p, 90.0, 1.1, 2.0) * 0.8);
  fb = max(fb, fibres(p, 16.0, 0.5, 3.0) * 0.5);
  float fine = vnoise(p / 1.6);
  outColor = vec4(pulp, fb, fine, 1.0);
}`;

const FINAL = `
uniform sampler2D tSrc; uniform sampler2D tGlow; uniform sampler2D tPaper; uniform vec3 uTint; uniform float uSat; uniform float uGlow; uniform vec2 uRes;
void main(){
  vec3 col = texture(tSrc, vUv).rgb;
  col += texture(tGlow, vUv).rgb * uGlow;
  col *= uTint;
  float l = luma(col);
  col = mix(vec3(l), col, uSat);
  // soft shoulder so highlights stay paper-white, not clipped
  col = col / (1.0 + max(col - 0.85, 0.0) * 1.4);
  vec4 pp = texture(tPaper, vUv);
  vec3 paper = vec3(0.97, 0.94, 0.87);
  col *= 0.86 + 0.24 * pp.r;                          // pulp mottling
  col += paper * pp.g * 0.07 * (1.0 - 0.6*l);        // fibres show through the wash
  col = mix(col, col * paper, 0.35);                 // the warm white of hanji
  col *= 0.975 + 0.05 * pp.b;
  // pigment granulation: lit colour settles into the paper grain
  float lit = clamp(l * 1.8, 0.0, 1.0);
  col *= 1.0 - lit * (0.09 * (1.0 - pp.b) + 0.05 * pp.g);
  col = max(col, vec3(0.026, 0.028, 0.04) * (0.85 + 0.3*pp.r));   // ink never reaches pure black on paper
  vec2 q = vUv - 0.5;
  col *= 1.0 - 0.32 * pow(length(q * vec2(1.0, 0.8)) * 1.35, 2.6);
  col += (hash12(vUv * uRes) - 0.5) / 255.0;
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

export function createPost(renderer, msaa = 4) {
  const HF = THREE.HalfFloatType;
  const mk = (w, h) => new THREE.WebGLRenderTarget(w, h, { type: HF, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const P = {
    ink: new Pass(INK, { tColor: { value: null }, tInfo: { value: null }, uRes: { value: new THREE.Vector2() }, uLineW: { value: 1.25 } }),
    mix: new Pass(MIX, { tA: { value: null }, tB: { value: null }, uF: { value: 0 }, uRes: { value: new THREE.Vector2() } }),
    bright: new Pass(BRIGHT, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() } }),
    blur: new Pass(BLUR, { tSrc: { value: null }, uDir: { value: new THREE.Vector2() } }),
    paper: new Pass(PAPER, { uRes: { value: new THREE.Vector2() } }),
    final: new Pass(FINAL, { tSrc: { value: null }, tGlow: { value: null }, tPaper: { value: null }, uTint: { value: new THREE.Vector3(1, 1, 1) },
      uSat: { value: 1 }, uGlow: { value: 0.8 }, uRes: { value: new THREE.Vector2() } }),
  };
  let W = 0, H = 0, scene = null, inks = [], mixRT = null, gA = null, gB = null, paperRT = null;

  function resize(w, h) {
    W = w; H = h;
    [scene, mixRT, gA, gB, paperRT, ...inks].forEach(r => r && r.dispose());
    scene = new THREE.WebGLRenderTarget(w, h, { type: HF, count: 2, samples: msaa, depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    scene.textures[0].minFilter = scene.textures[0].magFilter = THREE.LinearFilter;
    inks = [mk(w, h), mk(w, h)];
    mixRT = mk(w, h);
    gA = mk(w >> 2, h >> 2); gB = mk(w >> 2, h >> 2);
    paperRT = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false });
    P.paper.u.uRes.value.set(w, h);
    P.paper.render(renderer, paperRT);
  }

  // Render one shot layer into ink buffer i.
  function renderLayer(i, sceneObj, cam, lineW) {
    renderer.setRenderTarget(scene);
    renderer.setClearColor(0x000000, 0);
    renderer.clear(true, true, true);
    renderer.render(sceneObj, cam);
    P.ink.u.tColor.value = scene.textures[0];
    P.ink.u.tInfo.value = scene.textures[1];
    P.ink.u.uRes.value.set(W, H);
    P.ink.u.uLineW.value = lineW;
    P.ink.render(renderer, inks[i]);
  }

  function composite(f, look) {
    P.mix.u.tA.value = inks[0].texture; P.mix.u.tB.value = inks[1].texture; P.mix.u.uF.value = f; P.mix.u.uRes.value.set(W, H);
    P.mix.render(renderer, mixRT);
    P.bright.u.tSrc.value = mixRT.texture; P.bright.u.uTexel.value.set(1.5 / W, 1.5 / H);
    P.bright.render(renderer, gA);
    for (let k = 0; k < 2; k++) {
      P.blur.u.tSrc.value = gA.texture; P.blur.u.uDir.value.set((1 + k) / (W >> 2), 0); P.blur.render(renderer, gB);
      P.blur.u.tSrc.value = gB.texture; P.blur.u.uDir.value.set(0, (1 + k) / (H >> 2)); P.blur.render(renderer, gA);
    }
    P.final.u.tSrc.value = mixRT.texture; P.final.u.tGlow.value = gA.texture; P.final.u.tPaper.value = paperRT.texture;
    P.final.u.uTint.value.set(...look.tint); P.final.u.uSat.value = look.sat; P.final.u.uGlow.value = look.glow;
    P.final.u.uRes.value.set(W, H);
    P.final.render(renderer, null);
  }
  return { resize, renderLayer, composite, get size() { return [W, H]; } };
}
