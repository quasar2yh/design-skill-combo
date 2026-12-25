// Shared single-scattering atmosphere (Rayleigh + Mie + ozone).
// ONE model drives: the sky-view LUT (sky dome), aerial perspective on terrain,
// dragon and clouds, the sun's transmitted colour (direct light) and the
// ambient fill (CPU port of the same integral).
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

export const ATMO = {
  Re: 6360e3, Ra: 6420e3, HR: 8000, HM: 1200,
  betaR: [5.802e-6, 13.558e-6, 33.1e-6], betaMs: 3.996e-6, betaMe: 4.44e-6,
  betaO: [0.65e-6, 1.881e-6, 0.085e-6], g: 0.8,
  sunI: 20,      // sun irradiance scale (scene-referred units)
  alt0: 2600,    // altitude (m) of world y = 0 (the cloud-sea top)
};

export const ATMO_GLSL = /* glsl */ `
#ifndef ATMO_DEF
#define ATMO_DEF
#define PI_A 3.14159265359
const float A_RE = 6360e3, A_RA = 6420e3, A_HR = 8000.0, A_HM = 1200.0;
const vec3 A_BR = vec3(5.802e-6, 13.558e-6, 33.1e-6);
const float A_BMS = 3.996e-6, A_BME = 4.44e-6;
const vec3 A_BO = vec3(0.65e-6, 1.881e-6, 0.085e-6);
vec2 aRaySphere(vec3 ro, vec3 rd, float r){
  float b = dot(ro, rd); float c = dot(ro, ro) - r*r; float d = b*b - c;
  if (d < 0.0) return vec2(1e20, -1e20);
  d = sqrt(d); return vec2(-b - d, -b + d);
}
vec3 aDens(float h){ return vec3(exp(-h/A_HR), exp(-h/A_HM), max(0.0, 1.0 - abs(h - 25000.0)/15000.0)); }
vec3 aExt(vec3 d){ return A_BR*d.x + A_BME*d.y + A_BO*d.z; }
vec3 aSunT(vec3 p, vec3 L){
  vec2 g = aRaySphere(p, L, A_RE);
  if (g.x > 0.0 && g.x < 1e19) return vec3(0.0);
  float tmax = aRaySphere(p, L, A_RA).y;
  vec3 od = vec3(0.0); float dt = tmax / 8.0;
  for (int i = 0; i < 8; i++){
    vec3 q = p + L * (dt * (float(i) + 0.5));
    od += aExt(aDens(length(q) - A_RE)) * dt;
  }
  return exp(-od);
}
vec3 aSky(float alt, vec3 rd, vec3 L, float sunI){
  vec3 ro = vec3(0.0, A_RE + alt, 0.0);
  float tmax = aRaySphere(ro, rd, A_RA).y;
  vec2 tg = aRaySphere(ro, rd, A_RE);
  if (tg.x > 0.0 && tg.x < 1e19) tmax = min(tmax, tg.x);
  const int N = 24;
  vec3 sR = vec3(0.0), sM = vec3(0.0), od = vec3(0.0);
  float tPrev = 0.0;
  for (int i = 0; i < N; i++){
    float x = (float(i) + 1.0) / float(N);
    float t1 = tmax * x * x;
    float ds = t1 - tPrev; float tm = 0.5 * (t1 + tPrev); tPrev = t1;
    vec3 p = ro + rd * tm;
    vec3 d = aDens(length(p) - A_RE);
    od += aExt(d) * ds;
    vec3 T = exp(-od) * aSunT(p, L);
    sR += T * d.x * ds; sM += T * d.y * ds;
  }
  float mu = dot(rd, L);
  float phR = 3.0 / (16.0 * PI_A) * (1.0 + mu*mu);
  float g = 0.8; float g2 = g*g;
  float phM = 3.0/(8.0*PI_A) * ((1.0-g2)*(1.0+mu*mu)) / ((2.0+g2) * pow(1.0 + g2 - 2.0*g*mu, 1.5));
  return sunI * (sR * A_BR * phR + sM * A_BMS * phM);
}
// equirect sky-view LUT addressing: more texels near the horizon
vec2 skyUV(vec3 d){
  float az = atan(d.x, -d.z);
  float el = asin(clamp(d.y, -1.0, 1.0));
  float v = 0.5 + 0.5 * sign(el) * sqrt(abs(el) / (0.5 * PI_A));
  return vec2(az / (2.0 * PI_A) + 0.5, v);
}
vec3 skyDirFromUV(vec2 uv){
  float az = (uv.x - 0.5) * 2.0 * PI_A;
  float s = uv.y * 2.0 - 1.0;
  float el = sign(s) * s * s * 0.5 * PI_A;
  return vec3(cos(el) * sin(az), sin(el), -cos(el) * cos(az));
}
#endif
`;

// Aerial perspective chunk (needs tSkyLUT, uHazeBeta). Uses sky radiance as the
// in-scatter asymptote, so haze hue tracks the sky per azimuth.
export const HAZE_GLSL = /* glsl */ `
uniform sampler2D tSkyLUT;
uniform vec3 uHazeBeta;
vec3 applyHaze(vec3 col, vec3 dir, float dist){
  vec3 T = exp(-uHazeBeta * dist);
  vec3 d = normalize(vec3(dir.x, max(dir.y, 0.015), dir.z));
  vec3 ins = texture2D(tSkyLUT, skyUV(d)).rgb;
  return col * T + ins * (1.0 - T);
}
`;

// ---------------- CPU port (for light colours / ambient) ----------------
function raySphere(ro, rd, r) {
  const b = ro[0] * rd[0] + ro[1] * rd[1] + ro[2] * rd[2];
  const c = ro[0] ** 2 + ro[1] ** 2 + ro[2] ** 2 - r * r;
  const d = b * b - c;
  if (d < 0) return [1e20, -1e20];
  const s = Math.sqrt(d);
  return [-b - s, -b + s];
}
function ext(h, out) {
  const dr = Math.exp(-h / ATMO.HR), dm = Math.exp(-h / ATMO.HM), dO = Math.max(0, 1 - Math.abs(h - 25000) / 15000);
  for (let i = 0; i < 3; i++) out[i] = ATMO.betaR[i] * dr + ATMO.betaMe * dm + ATMO.betaO[i] * dO;
  return [dr, dm];
}
export function sunTransmittance(alt, L) {
  const p = [0, ATMO.Re + alt, 0];
  { const g = raySphere(p, L, ATMO.Re)[0]; if (g > 0 && g < 1e19) return [0, 0, 0]; }
  const tmax = raySphere(p, L, ATMO.Ra)[1];
  const n = 32, dt = tmax / n, od = [0, 0, 0], e = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    const t = dt * (i + 0.5);
    const q = [p[0] + L[0] * t, p[1] + L[1] * t, p[2] + L[2] * t];
    ext(Math.hypot(q[0], q[1], q[2]) - ATMO.Re, e);
    for (let k = 0; k < 3; k++) od[k] += e[k] * dt;
  }
  return od.map((x) => Math.exp(-x));
}
function sunT8(p, L) {
  { const g = raySphere(p, L, ATMO.Re)[0]; if (g > 0 && g < 1e19) return [0, 0, 0]; }
  const tmax = raySphere(p, L, ATMO.Ra)[1];
  const dt = tmax / 8, od = [0, 0, 0], e = [0, 0, 0];
  for (let i = 0; i < 8; i++) {
    const t = dt * (i + 0.5);
    ext(Math.hypot(p[0] + L[0] * t, p[1] + L[1] * t, p[2] + L[2] * t) - ATMO.Re, e);
    for (let k = 0; k < 3; k++) od[k] += e[k] * dt;
  }
  return od.map((x) => Math.exp(-x));
}
export function skyRadiance(alt, rd, L) {
  const ro = [0, ATMO.Re + alt, 0];
  let tmax = raySphere(ro, rd, ATMO.Ra)[1];
  const tg = raySphere(ro, rd, ATMO.Re);
  if (tg[0] > 0 && tg[0] < 1e19) tmax = Math.min(tmax, tg[0]);
  const N = 16, sR = [0, 0, 0], sM = [0, 0, 0], od = [0, 0, 0], e = [0, 0, 0];
  let tPrev = 0;
  for (let i = 0; i < N; i++) {
    const x = (i + 1) / N, t1 = tmax * x * x, ds = t1 - tPrev, tm = 0.5 * (t1 + tPrev);
    tPrev = t1;
    const p = [ro[0] + rd[0] * tm, ro[1] + rd[1] * tm, ro[2] + rd[2] * tm];
    const [dr, dm] = ext(Math.hypot(p[0], p[1], p[2]) - ATMO.Re, e);
    for (let k = 0; k < 3; k++) od[k] += e[k] * ds;
    const Ts = sunT8(p, L);
    for (let k = 0; k < 3; k++) {
      const T = Math.exp(-od[k]) * Ts[k];
      sR[k] += T * dr * ds; sM[k] += T * dm * ds;
    }
  }
  const mu = rd[0] * L[0] + rd[1] * L[1] + rd[2] * L[2];
  const phR = (3 / (16 * Math.PI)) * (1 + mu * mu);
  const g = ATMO.g, g2 = g * g;
  const phM = ((3 / (8 * Math.PI)) * ((1 - g2) * (1 + mu * mu))) / ((2 + g2) * Math.pow(1 + g2 - 2 * g * mu, 1.5));
  return [0, 1, 2].map((k) => ATMO.sunI * (sR[k] * ATMO.betaR[k] * phR + sM[k] * ATMO.betaMs * phM));
}
// Hemispherical average sky radiance (for HemisphereLight & cloud ambient).
export function skyAmbient(alt, L) {
  const acc = [0, 0, 0];
  let wsum = 0;
  const dirs = [[0, 1, 0, 1.0]];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    for (const [el, w] of [[0.55, 1.0], [0.12, 0.8]]) {
      dirs.push([Math.cos(el) * Math.sin(a), Math.sin(el), -Math.cos(el) * Math.cos(a), w]);
    }
  }
  for (const d of dirs) {
    const r = skyRadiance(alt, [d[0], d[1], d[2]], L);
    for (let k = 0; k < 3; k++) acc[k] += r[k] * d[3];
    wsum += d[3];
  }
  return acc.map((x) => x / wsum);
}

// ---------------- GPU sky-view LUT ----------------
export class SkyLUT {
  constructor(w = 256, h = 128) {
    this.target = new THREE.WebGLRenderTarget(w, h, {
      type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
      wrapS: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping, depthBuffer: false,
    });
    this.target.texture.wrapS = THREE.RepeatWrapping;
    this.material = new THREE.ShaderMaterial({
      uniforms: { uAlt: { value: 2800 }, uSunDir: { value: new THREE.Vector3(0, 0, -1) }, uSunI: { value: ATMO.sunI } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: ATMO_GLSL + `
        uniform float uAlt; uniform vec3 uSunDir; uniform float uSunI; varying vec2 vUv;
        void main(){ vec3 d = skyDirFromUV(vUv); gl_FragColor = vec4(aSky(uAlt, d, uSunDir, uSunI), 1.0); }`,
      depthTest: false, depthWrite: false,
    });
    this.quad = new FullScreenQuad(this.material);
  }
  render(renderer, alt, sunDir) {
    this.material.uniforms.uAlt.value = alt;
    this.material.uniforms.uSunDir.value.copy(sunDir);
    renderer.setRenderTarget(this.target);
    this.quad.render(renderer);
    renderer.setRenderTarget(null);
  }
}

// ---------------- Sky dome: LUT + sun disc + cirrus + fading stars --------
export function makeSkyDome(shared) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      tSkyLUT: shared.tSkyLUT, uSunDir: shared.uSunDir, uSunE: shared.uSunE, uSunEHigh: shared.uSunEHigh,
      uAmb: shared.uAmb, uTime: shared.uTime, uNight: { value: 1 }, uDebug: shared.uDebug, tCirrus: shared.tCirrus,
    },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }`,
    fragmentShader: ATMO_GLSL + `
      uniform sampler2D tSkyLUT, tCirrus; uniform vec3 uSunDir, uSunE, uSunEHigh, uAmb; uniform float uTime, uNight; uniform int uDebug;
      varying vec3 vDir;
      float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
      float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
        return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float s=0.0,a=0.5; for(int i=0;i<5;i++){ s+=a*vn(p); p=p*2.07+vec2(3.1,1.7); a*=0.5;} return s; }
      float hg(float c, float g){ float g2=g*g; return (1.0-g2)/(4.0*PI_A*pow(1.0+g2-2.0*g*c,1.5)); }
      void main(){
        vec3 d = normalize(vDir);
        vec3 col = texture2D(tSkyLUT, skyUV(d)).rgb;
        float mu = dot(d, uSunDir);
        // sun disc (0.55 deg radius) with limb darkening; transmitted colour
        float cosR = cos(0.0096);
        if (mu > cosR) {
          float r = sqrt(max(0.0, 1.0 - (1.0 - mu) / (1.0 - cosR)));
          col += uSunE * 160.0 * (0.4 + 0.6 * r);
        }
        // high cirrus at ~9 km, lit by the high-altitude sun colour (pink before sunrise)
        if (d.y > 0.02) {
          vec2 pp = d.xz / (d.y + 0.06) * 0.11;
          vec2 q = vec2(pp.x * 0.8 + pp.y * 0.3, pp.y * 1.2 - pp.x * 0.2);
          float n = texture2D(tCirrus, q + vec2(uTime * 0.0006, 0.0)).r;
          float streak = texture2D(tCirrus, vec2(q.x * 0.3, q.y * 1.6) + n * 0.25).g;
          float cov = smoothstep(0.56, 0.86, streak * 0.6 + n * 0.5) * smoothstep(0.03, 0.3, d.y);
          vec3 lit = uSunEHigh * (0.25 * hg(mu, 0.0) * 4.0 + 1.2 * hg(mu, 0.75)) + uAmb * 0.9;
          col = mix(col, lit * 0.35, cov * 0.5);
        }
        // stars fade with daylight
        if (uNight > 0.001 && d.y > 0.0) {
          vec2 sp = vec2(atan(d.x, -d.z) * 160.0, asin(d.y) * 160.0);
          vec2 cell = floor(sp); float h = h21(cell);
          vec2 f = fract(sp) - 0.5 - (vec2(h21(cell+7.1), h21(cell+3.3)) - 0.5) * 0.7;
          float star = step(0.985, h) * smoothstep(0.12, 0.0, length(f)) * (0.5 + 0.5 * sin(uTime * 3.0 + h * 50.0));
          col += vec3(0.8, 0.85, 1.0) * star * uNight * 0.08 * smoothstep(0.0, 0.25, d.y);
        }
        gl_FragColor = vec4(col, 1.0);
      }`,
    side: THREE.BackSide, depthWrite: false, depthTest: true,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(40000, 64, 32), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return mesh;
}
