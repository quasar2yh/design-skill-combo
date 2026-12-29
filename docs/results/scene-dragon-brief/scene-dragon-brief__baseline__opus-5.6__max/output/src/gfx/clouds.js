// 구름바다. 매 프레임 구름 높이/햇빛 가림 지도를 굽고, 저해상도에서 레이마칭한 뒤 깊이를 보며 합성한다.
import { ClampToEdgeWrapping, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, Vector2, Vector4, WebGLRenderTarget } from 'three';
import { Pass } from './pass.js';
import { U, GLSL_BASE } from './common.js';

export const CLOUD_Y = -66;
const NEAR = 1000, FAR = 15000;

const TOP = /* glsl */`
uniform sampler2D uNoise; uniform vec4 uWind; uniform float uCloudY;
const mat2 R1 = mat2(0.8, 0.6, -0.6, 0.8), R2 = mat2(0.28, 0.96, -0.96, 0.28);
float cloudTop(vec2 p) {
  vec2 a = p + uWind.xy, b = R1 * p + uWind.zw, c = R2 * p + uWind.xy * 1.4;
  float n = textureLod(uNoise, a / 3300.0, 0.0).r, b1 = textureLod(uNoise, b / 1450.0, 0.0).g, b2 = textureLod(uNoise, a / 520.0 + 0.31, 0.0).g, b3 = textureLod(uNoise, c / 170.0, 0.0).g;
  float h = (n - 0.5) * 64.0 + (b1 - 0.62) * 74.0 + (b2 - 0.62) * 40.0 * (0.30 + b1) + (b3 - 0.62) * 11.0;
  float r = length(p);
  h = mix(h, h * 0.55 - 6.0, exp(-r * r / 32000.0));
  return uCloudY + h;
}`;

const MAP_H = GLSL_BASE + TOP + /* glsl */`
uniform float uHalf; in vec2 vUv; out vec4 o;
void main() { o = vec4(cloudTop((vUv * 2.0 - 1.0) * uHalf)); }`;

// r: 구름 윗면 높이, g: 이 높이보다 위라야 해가 보인다, ba: 윗면 기울기
const MAP_S = GLSL_BASE + /* glsl */`
uniform sampler2D uH; uniform float uHalf; uniform vec2 uTexel; in vec2 vUv; out vec4 o;
void main() {
  float h = texture(uH, vUv).r;
  float wx = uTexel.x * 2.0 * uHalf;
  float dx = texture(uH, vUv + vec2(uTexel.x, 0)).r - texture(uH, vUv - vec2(uTexel.x, 0)).r, dz = texture(uH, vUv + vec2(0, uTexel.x)).r - texture(uH, vUv - vec2(0, uTexel.x)).r;
  vec2 L = normalize(uSunDir.xz); float tanE = max(uSunDir.y, 0.012) / length(uSunDir.xz);
  float s = h - 1.0, d = wx * 0.8, g = 1.0;
  for (int i = 0; i < STEPS; i++) { vec2 q = vUv + L * d / (2.0 * uHalf); s = max(s, texture(uH, q).r - d * tanE); d *= GROW; }
  o = vec4(h, s, -dx / (2.0 * wx), -dz / (2.0 * wx));
}`;

const MARCH = GLSL_BASE + /* glsl */`
uniform sampler2D uMapN, uMapF, uDepth; uniform sampler3D uVol; uniform vec4 uWind; uniform float uCloudY, uNearZ, uFarZ, uDensity;
uniform vec3 uRayF, uRayR, uRayU; uniform vec2 uFull; in vec2 vUv; out vec4 o;
uniform float uPx, uFarTexel, uNearTexel;
// 비스듬히 멀어질수록 한 화소가 덮는 구름 면이 길어진다: 그만큼 흐린 단계의 지도를 읽어 자글거림을 막는다
float lodAt(float t, float texel) { return max(log2(max(t * t * uPx / max(uCam.y - uCloudY, 12.0), t * uPx) * 0.7 / texel), 0.0); }
vec4 cmap(vec2 p, float t) {
  float r = max(abs(p.x), abs(p.y)) / ${NEAR.toFixed(1)}; vec4 a = vec4(0.0);
  if (r < 0.97) a = textureLod(uMapN, p / ${(2 * NEAR).toFixed(1)} + 0.5, lodAt(t, uNearTexel));
  if (r > 0.86) { vec4 b = textureLod(uMapF, p / ${(2 * FAR).toFixed(1)} + 0.5, lodAt(t, uFarTexel)); a = r < 0.97 ? mix(a, b, smoothstep(0.86, 0.97, r)) : b; }
  return a;
}
float hg(float c, float g) { float g2 = g * g; return (1.0 - g2) / (12.566 * pow(1.0 + g2 - 2.0 * g * c, 1.5)); }
// 산이 구름 위로 길게 드리우는 그림자
float peakShadow(vec3 p) {
  vec2 L = normalize(uSunDir.xz); float s = -dot(p.xz, L); if (s < 0.0) return 1.0;
  float y = p.y + s * uSunDir.y / length(uSunDir.xz), lat = abs(p.x * L.y - p.z * L.x), w = 13.0 + max(-y, 0.0) * 0.95, soft = 5.0 + s * 0.035;
  return 1.0 - 0.86 * (1.0 - smoothstep(w - soft, w + soft, lat)) * (1.0 - smoothstep(-4.0, 8.0, y)) * exp(-s / 2600.0);
}
vec3 light(vec3 p, vec4 m, float depth, float cosT, float t) {
  float far = smoothstep(500.0, 3200.0, t); m.zw *= 1.0 - 0.65 * far; // 멀리서는 잔 굴곡이 한 화소보다 작다: 평균 밝기로 모은다
  float occ = max(m.y - p.y, 0.0);
  float sh = mix(0.74 * exp(-occ * 0.11) + 0.26 * exp(-occ * 0.02), 0.70 * exp(-occ * 0.012), 0.75 * far) * peakShadow(p);
  vec3 n = normalize(vec3(m.z, 0.75, m.w));
  float wrap = sat((dot(n, uSunDir) + 0.30) / 1.30);
  float ph = hg(cosT, 0.66) * 1.15 + hg(cosT, 0.25) * 0.5;
  float thin = exp(-depth * 0.10);
  vec3 sun = uSunCol * sh * (0.62 * wrap + ph * (0.45 + 0.9 * thin));
  vec3 amb = ambientAt(n) * (0.42 + 0.58 * exp(-max(m.x - p.y, 0.0) * 0.06)) * (0.72 + 0.28 * sat(1.0 - length(m.zw) * 0.4));
  return sun * 0.92 + amb * 0.95;
}
void main() {
  ivec2 px = ivec2(vUv * uFull); float z = texelFetch(uDepth, px, 0).r;
  vec2 nd = vUv * 2.0 - 1.0; vec3 dir = uRayF + uRayR * nd.x + uRayU * nd.y; float inv = 1.0 / length(dir); vec3 rd = dir * inv;
  float zl = z >= 1.0 ? 1e6 : uNearZ * uFarZ / (uFarZ - z * (uFarZ - uNearZ)); float tmax = zl / inv;
  float yT = uCloudY + 84.0, yB = uCloudY - 58.0, t0 = 0.0, t1 = min(tmax, 24000.0);
  o = vec4(0.0, 0.0, 0.0, 1.0);
  if (uCam.y > yT) { if (rd.y > -2e-4) return; t0 = (yT - uCam.y) / rd.y; } else if (rd.y > 0.0) t1 = min(t1, (yT - uCam.y) / rd.y);
  if (rd.y < 0.0) t1 = min(t1, (yB - uCam.y) / rd.y);
  if (t0 >= t1) return;
  float jit = ign(gl_FragCoord.xy), T = 1.0, cosT = dot(rd, uSunDir), k = length(rd.xz); vec3 C = vec3(0.0);
  vec3 haze = skyGrad(normalize(vec3(rd.x, max(rd.y, 0.0) * 0.35 + 0.012, rd.z)));
  float t = t0, tHit = -1.0; bool first = true; float endT = t1;
  t += jit * (1.0 + t0 * 0.004);
  for (int i = 0; i < STEPS; i++) {
    if (t > t1) break;
    vec3 p = uCam + rd * t; vec4 m = cmap(p.xz, t);
    float ms = 0.9 + t * 0.0055, d = p.y - m.x, det = 0.0;
    float near = 1.0 - smoothstep(200.0, 760.0, t);
    if (near > 0.0 && d < 16.0) {
      vec3 q = p * 0.021 + vec3(uWind.x, -uTime * 0.7, uWind.y) * 0.021;
      det = (textureLod(uVol, q, 0.0).r - 0.60) * 15.0;
      det += (textureLod(uVol, q * 3.1 + 0.37, 0.0).r - 0.60) * 5.5 * (1.0 - smoothstep(60.0, 420.0, t));
      d -= det * near;
    }
    if (d > ms * 0.35) { t += max(d * 0.62 / (abs(rd.y) + mix(0.95, 0.30, smoothstep(250.0, 2600.0, t)) * k), ms * 0.85); continue; }
    float ds = ms * (1.0 + 0.6 * float(i) / float(STEPS));
    float sg = uDensity * smoothstep(0.0, 1.0, sat(-d / (4.0 + t * 0.010) + 0.10));
    float a = 1.0 - exp(-sg * ds);
    vec3 li = mix(light(p, m, -d, cosT, t), haze, 1.0 - exp(-t * uHaze * 1.25));
    C += T * a * li; T *= 1.0 - a;
    if (T < 0.012) { T = 0.0; break; }
    t += ds;
  }
  // 걸음 수가 모자라 닿지 못한 먼 구름은 높이 지도 위의 한 점으로 마무리해 지평선까지 잇는다
  if (rd.y < -2e-4 && T > 0.004) {
    float tp = min((uCam.y - uCloudY) / -rd.y, 26000.0); vec4 m = vec4(0.0);
    for (int i = 0; i < 3; i++) { m = cmap(uCam.xz + rd.xz * tp, tp); tp = clamp(mix(tp, (uCam.y - m.x) / -rd.y, 0.7), t0, 26000.0); }
    float cv = z >= 1.0 ? 1.0 : smoothstep(0.0, 25.0 + tp * 0.02, tmax - tp) * smoothstep(300.0, 700.0, tp);
    vec3 p = uCam + rd * tp; p.y = m.x - 3.0; C += T * cv * mix(light(p, m, 3.0, cosT, tp), haze, 1.0 - exp(-tp * uHaze * 1.25)); T *= 1.0 - cv;
  }
  o = vec4(C, T);
}`;

export class Clouds {
  constructor(tex, q) {
    this.q = q;
    const rt = (s) => new WebGLRenderTarget(s, s, { type: HalfFloatType, format: RGBAFormat, minFilter: LinearFilter, magFilter: LinearFilter, wrapS: ClampToEdgeWrapping, wrapT: ClampToEdgeWrapping, depthBuffer: false });
    this.n = [rt(q.cloudMap), rt(q.cloudMap)]; this.f = [rt(q.cloudMapFar), rt(q.cloudMapFar)];
    for (const m of [this.n[1].texture, this.f[1].texture]) { m.generateMipmaps = true; m.minFilter = LinearMipmapLinearFilter; }
    this.uWind = { value: new Vector4() }; this.uY = { value: CLOUD_Y }; this.density = { value: 0.16 };
    const base = { ...U, uNoise: { value: tex.noise }, uWind: this.uWind, uCloudY: this.uY };
    this.pH = new Pass(MAP_H, { ...base, uHalf: { value: NEAR } });
    this.pS = new Pass(MAP_S, { ...base, uH: { value: null }, uHalf: { value: NEAR }, uTexel: { value: new Vector2() } }, { defines: { STEPS: q.cloudShadowSteps, GROW: Math.pow(620, 1 / q.cloudShadowSteps).toFixed(4) } });
    this.pM = new Pass(MARCH, {
      ...base, uMapN: { value: this.n[1].texture }, uMapF: { value: this.f[1].texture }, uDepth: { value: null }, uVol: { value: tex.vol }, uNearZ: { value: 1 }, uFarZ: { value: 1 },
      uRayF: U.uRayF, uRayR: U.uRayR, uRayU: U.uRayU, uFull: { value: new Vector2() }, uDensity: this.density, uPx: { value: 0.002 }, uFarTexel: { value: (2 * FAR) / q.cloudMapFar }, uNearTexel: { value: (2 * NEAR) / q.cloudMap },
    }, { defines: { STEPS: q.cloudSteps } });
    this.rt = new WebGLRenderTarget(8, 8, { type: HalfFloatType, format: RGBAFormat, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false });
    this.tick = 0;
  }
  resize(w, h) { this.rt.setSize(Math.max(8, Math.round(w * this.q.cloudScale)), Math.max(8, Math.round(h * this.q.cloudScale))); }
  updateMaps(renderer, t, force) {
    this.uWind.value.set(300 + t * 9.0, 120 - t * 5.0, -80 - t * 4.0, 700 + t * 7.5);
    const bake = (pair, half) => {
      this.pH.uniforms.uHalf.value = half; this.pH.render(renderer, pair[0]);
      const u = this.pS.uniforms; u.uHalf.value = half; u.uH.value = pair[0].texture; u.uTexel.value.set(1 / pair[0].width, 1); this.pS.render(renderer, pair[1]);
    };
    const n = this.tick++;
    if (force || n % this.q.cloudEvery === 0) bake(this.n, NEAR);
    if (force || n % (this.q.cloudEvery * 4) === 1) bake(this.f, FAR);
  }
  march(renderer, depthTex, w, h, near, far) {
    const u = this.pM.uniforms; u.uDepth.value = depthTex; u.uFull.value.set(w, h); u.uNearZ.value = near; u.uFarZ.value = far; u.uPx.value = (2 * U.uRayU.value.length()) / this.rt.height;
    this.pM.render(renderer, this.rt);
  }
}
