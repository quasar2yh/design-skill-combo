// 후처리: 구름 합성, 빛줄기, 블룸, 피사계 심도, 톤매핑과 색보정
import { WebGLRenderTarget, HalfFloatType, RGBAFormat, LinearFilter, Vector2, Vector3 } from 'three';
import { Pass } from './pass.js';
import { U, GLSL_BASE } from './common.js';

const COMPOSITE = /* glsl */`
uniform sampler2D tScene, tCloud, tDepth; uniform vec2 uFull, uLow; uniform float uNearZ, uFarZ; in vec2 vUv; out vec4 o;
float lin(float z) { return z >= 1.0 ? 5e4 : uNearZ * uFarZ / (uFarZ - z * (uFarZ - uNearZ)); }
void main() {
  vec3 c = texture(tScene, vUv).rgb; float z = lin(texelFetch(tDepth, ivec2(gl_FragCoord.xy), 0).r);
  vec2 p = vUv * uLow - 0.5, f = fract(p), b = floor(p); vec4 s = vec4(0.0); float w = 0.0;
  for (int j = 0; j <= 1; j++) for (int i = 0; i <= 1; i++) {
    vec2 q = (clamp(b + vec2(i, j), vec2(0.0), uLow - 1.0) + 0.5) / uLow;
    float zq = lin(texelFetch(tDepth, ivec2(q * uFull), 0).r), k = mix(1.0 - f.x, f.x, float(i)) * mix(1.0 - f.y, f.y, float(j)) + 1e-3;
    k *= 1.0 / (1e-3 + abs(z - zq) / (z * 0.06 + 0.5)); s += texture(tCloud, q) * k; w += k;
  }
  s /= w; c = min(max(c * s.a + s.rgb, 0.0), 120.0); o = vec4(c, 1.0);
}`;

const DOWN = /* glsl */`
uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uFirst; in vec2 vUv; out vec4 o;
vec3 s(vec2 d) { return min(texture(tSrc, vUv + d * uTexel).rgb, vec3(90.0)); }
float k(vec3 c) { return 1.0 / (1.0 + max(c.r, max(c.g, c.b))); }
void main() {
  vec3 a = s(vec2(-1, -1)), b = s(vec2(1, -1)), c = s(vec2(-1, 1)), d = s(vec2(1, 1)), e = s(vec2(0));
  vec3 f = s(vec2(-2, 0)), g = s(vec2(2, 0)), h = s(vec2(0, -2)), i = s(vec2(0, 2));
  if (uFirst > 0.5) { float wa = k(a), wb = k(b), wc = k(c), wd = k(d), we = k(e); o = vec4((a * wa + b * wb + c * wc + d * wd + e * we) / (wa + wb + wc + wd + we), 1.0); }
  else o = vec4((a + b + c + d) * 0.17 + e * 0.12 + (f + g + h + i) * 0.05, 1.0);
}`;
const UP = /* glsl */`
uniform sampler2D tSrc, tBase; uniform vec2 uTexel; uniform float uMix; in vec2 vUv; out vec4 o;
void main() {
  vec3 c = texture(tSrc, vUv).rgb * 0.25; vec2 t = uTexel;
  c += (texture(tSrc, vUv + vec2(t.x, 0)).rgb + texture(tSrc, vUv - vec2(t.x, 0)).rgb + texture(tSrc, vUv + vec2(0, t.y)).rgb + texture(tSrc, vUv - vec2(0, t.y)).rgb) * 0.125;
  c += (texture(tSrc, vUv + t).rgb + texture(tSrc, vUv - t).rgb + texture(tSrc, vUv + vec2(t.x, -t.y)).rgb + texture(tSrc, vUv + vec2(-t.x, t.y)).rgb) * 0.0625;
  o = vec4(mix(texture(tBase, vUv).rgb, c, uMix), 1.0);
}`;

// 해를 가리는 것(용, 산, 구름)을 남긴 밝기 마스크 → 해 쪽으로 방사 블러
const MASK = GLSL_BASE + /* glsl */`
uniform sampler2D tDepth, tCloud; uniform vec3 uRayF, uRayR, uRayU; uniform float uAspect; in vec2 vUv; out vec4 o;
void main() {
  float z = texture(tDepth, vUv).r, T = texture(tCloud, vUv).a; vec2 n = vUv * 2.0 - 1.0; vec3 d = normalize(uRayF + uRayR * n.x + uRayU * n.y);
  float m = max(dot(d, uSunDir), 0.0); o = vec4((z >= 1.0 ? T : 0.0) * (0.25 * pow(m, 40.0) + pow(m, 420.0)));
}`;
const RAYS = /* glsl */`
uniform sampler2D tSrc; uniform vec2 uSun; uniform float uLen; in vec2 vUv; out vec4 o;
void main() { vec2 d = (uSun - vUv) * uLen / 10.0; float s = 0.0, w = 1.0, n = 0.0; vec2 p = vUv; for (int i = 0; i < 10; i++) { s += texture(tSrc, p).r * w; n += w; w *= 0.93; p += d; } o = vec4(s / n); }`;

const DOF = /* glsl */`
uniform sampler2D tSrc, tDepth; uniform float uNearZ, uFarZ, uFocus, uAperture, uMax; uniform vec2 uTexel; in vec2 vUv; out vec4 o;
float lin(float z) { return z >= 1.0 ? 5e4 : uNearZ * uFarZ / (uFarZ - z * (uFarZ - uNearZ)); }
float coc(vec2 uv) { float z = lin(texture(tDepth, uv).r); return clamp((z - uFocus) / z * uAperture, -uMax, uMax); }
void main() {
  float c = coc(vUv), sz = abs(c); vec3 col = min(texture(tSrc, vUv).rgb, vec3(40.0)); float tot = 1.0, r = 0.9;
  // 황금각 나선 모으기: 흐린 앞/뒤 물체만 번지고 초점 맞은 곳은 지킨다
  for (int i = 0; i < TAPS; i++) {
    float a = float(i) * 2.39996323; r = sqrt((float(i) + 0.5) / float(TAPS)) * uMax;
    vec2 uv = vUv + vec2(cos(a), sin(a)) * uTexel * r; float sc = coc(uv), s = abs(sc); vec3 sm = min(texture(tSrc, uv).rgb, vec3(40.0));
    if (sc > c) s = clamp(s, 0.0, sz * 2.0);
    float m = smoothstep(r - 0.7, r + 0.7, s); col += mix(col / tot, sm, m); tot += 1.0;
  }
  o = vec4(col / tot, clamp(sz / 1.6, 0.0, 1.0));
}`;

const FINAL = GLSL_BASE + /* glsl */`
uniform sampler2D tSrc, tBloom, tRays, tDof; uniform float uBloom, uRays, uDofOn, uExposure, uFade, uVig, uGrain, uSat, uContrast, uAspect, uStreak; uniform vec3 uLift, uGain, uRayCol; uniform vec2 uSunUv, uTexel; in vec2 vUv; out vec4 o;
vec3 aces(vec3 x) { // ACES 근사(Hill)
  x = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777) * x;
  vec3 a = x * (x + 0.0245786) - 0.000090537, b = x * (0.983729 * x + 0.4329510) + 0.238081; x = a / b;
  return clamp(mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602) * x, 0.0, 1.0);
}
#ifdef EDGE_AA
// 다중 표본을 못 쓰는 등급: 밝기 경계를 찾아 그 방향으로 두 번 섞는다 (FXAA 축약형)
float lm(vec3 c) { float l = dot(c, vec3(0.3, 0.6, 0.1)) * uExposure; return l / (1.0 + l); }
vec3 source(vec2 uv) {
  vec3 m = texture(tSrc, uv).rgb; float M = lm(m), a = lm(texture(tSrc, uv + vec2(-1, -1) * uTexel).rgb), b = lm(texture(tSrc, uv + vec2(1, -1) * uTexel).rgb), c = lm(texture(tSrc, uv + vec2(-1, 1) * uTexel).rgb), d = lm(texture(tSrc, uv + vec2(1, 1) * uTexel).rgb);
  float lo = min(M, min(min(a, b), min(c, d))), hi = max(M, max(max(a, b), max(c, d))); if (hi - lo < max(0.03, hi * 0.10)) return m;
  vec2 g = vec2(-((a + b) - (c + d)), (a + c) - (b + d)); g = clamp(g / (min(abs(g.x), abs(g.y)) + max((a + b + c + d) * 0.03, 0.008)), -6.0, 6.0) * uTexel;
  vec3 p = 0.5 * (texture(tSrc, uv - g / 6.0).rgb + texture(tSrc, uv + g / 6.0).rgb), q = p * 0.5 + 0.25 * (texture(tSrc, uv - g * 0.5).rgb + texture(tSrc, uv + g * 0.5).rgb); float l = lm(q); return l < lo || l > hi ? p : q;
}
#else
#define source(uv) texture(tSrc, uv).rgb
#endif
void main() {
  vec3 c = source(vUv);
  if (uDofOn > 0.5) { vec4 d = texture(tDof, vUv); c = mix(c, d.rgb, d.a); }
  vec3 b = texture(tBloom, vUv).rgb; c = mix(c, b, uBloom) + b * uBloom * 0.5;
  float r = texture(tRays, vUv).r; c += uRayCol * r * uRays;
  // 해 주위의 얇은 가로 번짐
  vec2 q = (vUv - uSunUv) * vec2(uAspect, 1.0); c += uRayCol * uStreak * exp(-abs(q.y) * 90.0) * exp(-abs(q.x) * 2.4) * 0.6;
  c *= uExposure * uFade * uFade; // 빛의 양으로 어두워지므로 해가 마지막까지 남는다
  vec2 v = (vUv - 0.5) * vec2(1.0, 0.92); c *= mix(1.0, 1.0 - smoothstep(0.22, 0.86, length(v)), uVig);
  c = aces(c * 1.05);
  c = pow(c, vec3(1.0 / 2.2)); float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, uSat); c = mix(c, c * c * (3.0 - 2.0 * c), uContrast);
  c = c * uGain + uLift * (1.0 - c) * (1.0 - c);
  float g = hash12(gl_FragCoord.xy + fract(uTime * 7.31) * 613.0) - 0.5; c += g * uGrain * (0.35 + 0.65 * (1.0 - l));
  c *= smoothstep(0.0, 0.25, uFade); o = vec4(c + (hash12(gl_FragCoord.yx + 9.1) - 0.5) / 255.0, 1.0);
}`;

const rt = (w, h, o = {}) => new WebGLRenderTarget(w, h, { type: HalfFloatType, format: RGBAFormat, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false, ...o });

export class Post {
  constructor(q) {
    this.q = q; this.mips = Array.from({ length: q.bloomMips }, () => rt(8, 8)); this.ups = Array.from({ length: q.bloomMips - 1 }, () => rt(8, 8));
    this.color = rt(8, 8); this.mask = [rt(8, 8), rt(8, 8)]; this.dof = rt(8, 8);
    const z = { uNearZ: { value: 1 }, uFarZ: { value: 1 } }; this.z = z;
    this.pComp = new Pass(COMPOSITE, { tScene: { value: null }, tCloud: { value: null }, tDepth: { value: null }, uFull: { value: new Vector2() }, uLow: { value: new Vector2() }, ...z });
    this.pDown = new Pass(DOWN, { tSrc: { value: null }, uTexel: { value: new Vector2() }, uFirst: { value: 0 } });
    this.pUp = new Pass(UP, { tSrc: { value: null }, tBase: { value: null }, uTexel: { value: new Vector2() }, uMix: { value: 0.6 } });
    this.pMask = new Pass(MASK, { ...U, tDepth: { value: null }, tCloud: { value: null }, uAspect: { value: 16 / 9 } });
    this.pRays = new Pass(RAYS, { tSrc: { value: null }, uSun: { value: new Vector2() }, uLen: { value: 1 } });
    this.pDof = new Pass(DOF, { tSrc: { value: null }, tDepth: { value: null }, uFocus: { value: 10 }, uAperture: { value: 0 }, uMax: { value: 8 }, uTexel: { value: new Vector2() }, ...z }, { defines: { TAPS: q.dofTaps } });
    this.pFinal = new Pass(FINAL, {
      ...U, tSrc: { value: null }, tBloom: { value: null }, tRays: { value: null }, tDof: { value: null }, uBloom: { value: 0.07 }, uRays: { value: 0 }, uDofOn: { value: 0 }, uExposure: { value: 1 }, uFade: { value: 1 },
      uVig: { value: 0.35 }, uGrain: { value: 0.035 }, uSat: { value: 1.06 }, uContrast: { value: 0.16 }, uAspect: { value: 16 / 9 }, uStreak: { value: 0 }, uLift: { value: new Vector3(0.006, 0.010, 0.022) }, uGain: { value: new Vector3(1.01, 1.0, 0.985) },
      uRayCol: { value: new Vector3(1, 0.6, 0.3) }, uSunUv: { value: new Vector2() }, uTexel: { value: new Vector2() },
    }, q.msaa ? {} : { defines: { EDGE_AA: 1 } });
  }
  resize(w, h) {
    this.w = w; this.h = h; this.color.setSize(w, h);
    let a = w, b = h; this.mips.forEach((m, i) => { a = Math.max(2, Math.round(a / 2)); b = Math.max(2, Math.round(b / 2)); m.setSize(a, b); if (this.ups[i]) this.ups[i].setSize(a, b); });
    const s = this.q.raysDiv; this.mask.forEach((m) => m.setSize(Math.max(4, Math.round(w / s)), Math.max(4, Math.round(h / s))));
    this.dof.setSize(Math.max(4, Math.round(w / 2)), Math.max(4, Math.round(h / 2)));
  }
  composite(r, scene, cloud, near, far) {
    this.z.uNearZ.value = near; this.z.uFarZ.value = far; const u = this.pComp.uniforms;
    u.tScene.value = scene.texture; u.tDepth.value = scene.depthTexture; u.tCloud.value = cloud.texture; u.uFull.value.set(this.w, this.h); u.uLow.value.set(cloud.width, cloud.height);
    this.pComp.render(r, this.color);
  }
  finish(r, scene, cloud, look, target) {
    const src = this.color.texture;
    // 블룸
    let s = src, w = this.w, h = this.h;
    this.mips.forEach((m, i) => { const u = this.pDown.uniforms; u.tSrc.value = s; u.uTexel.value.set(1 / w, 1 / h); u.uFirst.value = i === 0 ? 1 : 0; this.pDown.render(r, m); s = m.texture; w = m.width; h = m.height; });
    for (let i = this.ups.length - 1; i >= 0; i--) { const u = this.pUp.uniforms; u.tSrc.value = s; u.tBase.value = this.mips[i].texture; u.uTexel.value.set(1 / w, 1 / h); u.uMix.value = look.bloomSpread; this.pUp.render(r, this.ups[i]); s = this.ups[i].texture; w = this.ups[i].width; h = this.ups[i].height; }
    // 빛줄기
    const f = this.pFinal.uniforms;
    if (look.rays > 0.001) {
      const m = this.pMask.uniforms; m.tDepth.value = scene.depthTexture; m.tCloud.value = cloud.texture; this.pMask.render(r, this.mask[0]);
      const u = this.pRays.uniforms; u.uSun.value.copy(look.sunUv); u.tSrc.value = this.mask[0].texture; u.uLen.value = 0.12; this.pRays.render(r, this.mask[1]); u.tSrc.value = this.mask[1].texture; u.uLen.value = 0.80; this.pRays.render(r, this.mask[0]);
    }
    f.tRays.value = this.mask[0].texture; f.uRays.value = look.rays; f.uRayCol.value.set(look.rayCol.r, look.rayCol.g, look.rayCol.b); f.uSunUv.value.copy(look.sunUv); f.uStreak.value = look.streak;
    // 피사계 심도
    const dof = look.aperture > this.q.dofMin; f.uDofOn.value = dof ? 1 : 0;
    if (dof) { const u = this.pDof.uniforms; u.tSrc.value = this.mips[0].texture; /* 반 해상도 원본이라 작은 반짝임이 점무늬로 갈라지지 않는다 */ u.tDepth.value = scene.depthTexture; u.uFocus.value = look.focus; const k = this.h / 1080; u.uAperture.value = look.aperture * k; u.uMax.value = Math.max(look.maxBlur * k, 1); u.uTexel.value.set(1 / this.w, 1 / this.h); this.pDof.render(r, this.dof); }
    f.tDof.value = this.dof.texture; f.tSrc.value = src; f.tBloom.value = s;
    f.uBloom.value = look.bloom; f.uExposure.value = look.exposure; f.uFade.value = look.fade; f.uVig.value = look.vignette; f.uSat.value = look.sat; f.uContrast.value = look.contrast; f.uGrain.value = look.grain; f.uTexel.value.set(1 / this.w, 1 / this.h);
    this.pFinal.render(r, target);
  }
}
