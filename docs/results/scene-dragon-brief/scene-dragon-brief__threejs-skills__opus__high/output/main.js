// 천 년의 잠에서 깨어나다 — 20초 루프 three.js 시네마틱
// 모든 애니메이션은 루프 시간 t(0~20초)의 순수 함수로 계산되므로 매 루프가 동일하게 재생된다.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const DURATION = 20;
const query = new URLSearchParams(location.search);
const FIXED_T = query.has('t') ? parseFloat(query.get('t')) : null; // 디버그용: ?t=7.5 로 특정 시점 고정

// ───────────────────────── 유틸 ─────────────────────────
const TAU = Math.PI * 2;
const V3 = THREE.Vector3;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const ramp = (a, b, x) => easeInOut(clamp((x - a) / (b - a), 0, 1));
const deg = THREE.MathUtils.degToRad;

function kf(t, frames) {
  if (t <= frames[0][0]) return frames[0][1];
  for (let i = 1; i < frames.length; i++) {
    if (t <= frames[i][0]) {
      const [t0, v0] = frames[i - 1], [t1, v1] = frames[i];
      let u = (t - t0) / (t1 - t0); u = u * u * (3 - 2 * u);
      return Array.isArray(v0) ? v0.map((x, k) => lerp(x, v1[k], u)) : lerp(v0, v1, u);
    }
  }
  return frames[frames.length - 1][1];
}

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2(ix, iy, seed) {
  let h = (Math.imul(ix | 0, 374761393) + Math.imul(iy | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function vnoise(x, y, seed = 0) {
  const ix = Math.floor(x), iy = Math.floor(y);
  let fx = x - ix, fy = y - iy;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, seed), b = hash2(ix + 1, iy, seed), c = hash2(ix, iy + 1, seed), d = hash2(ix + 1, iy + 1, seed);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
function fbm(x, y, oct, seed) {
  let s = 0, a = 0.5, n = 0;
  for (let i = 0; i < oct; i++) { s += a * vnoise(x, y, seed + i * 17); n += a; x = x * 2.03 + 1.3; y = y * 2.03 - 0.7; a *= 0.5; }
  return s / n;
}
function ridged(x, y, oct, seed) {
  let s = 0, a = 0.5, n = 0;
  for (let i = 0; i < oct; i++) {
    let v = 1 - Math.abs(vnoise(x, y, seed + i * 31) * 2 - 1); v *= v;
    s += a * v; n += a; x = x * 2.1 + 0.4; y = y * 2.1 + 1.9; a *= 0.5;
  }
  return s / n;
}

// ───────────────────────── 렌더러 / 씬 ─────────────────────────
const frameEl = document.getElementById('frame');
const capEl = document.getElementById('cap');
const titleEl = document.getElementById('title');

const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
frameEl.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.0016);

const camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.5, 14000);

// 무대 좌표계: 해가 떠오르는 방향(F)을 기준으로 연출
const SUN_AZ = 0.45;
const F = new V3(Math.sin(SUN_AZ), 0, -Math.cos(SUN_AZ)).normalize(); // 해 쪽 수평 방향
const UP = new V3(0, 1, 0);
const RT = new V3().crossVectors(F, UP).normalize();
const SUN_YAW = Math.atan2(F.x, F.z);
const PH = 40; // 정상 고원 높이
const G = new V3(0, PH, 0);
const stage = (r, u, f, out = new V3()) => out.copy(G).addScaledVector(RT, r).addScaledVector(UP, u).addScaledVector(F, f);

const sunElevDeg = (t) => -5 + 14 * Math.pow(clamp(t, 0, DURATION) / DURATION, 0.85);
function sunDirAt(t, out = new V3()) {
  const e = deg(sunElevDeg(t));
  return out.copy(F).multiplyScalar(Math.cos(e)).addScaledVector(UP, Math.sin(e)).normalize();
}

// 색 팔레트 (선형 색공간)
const PAL = {
  zenith: [[0, [0.004, 0.008, 0.03]], [5, [0.015, 0.035, 0.09]], [10, [0.035, 0.1, 0.26]], [20, [0.045, 0.15, 0.42]]],
  horizon: [[0, [0.08, 0.055, 0.085]], [4, [0.42, 0.19, 0.14]], [8, [0.78, 0.4, 0.23]], [14, [0.78, 0.47, 0.3]], [20, [0.74, 0.48, 0.32]]],
  sunCol: [[0, [1.0, 0.32, 0.1]], [6, [1.0, 0.45, 0.2]], [12, [1.0, 0.62, 0.38]], [20, [1.0, 0.74, 0.52]]],
  glow: [[0, 0.25], [4, 0.7], [8, 1.0]],
  stars: [[0, 0.6], [3.2, 0]],
  cloudShade: [[0, [0.03, 0.035, 0.07]], [6, [0.17, 0.13, 0.19]], [12, [0.28, 0.25, 0.33]], [20, [0.34, 0.32, 0.4]]],
  cloudLit: [[0, [0.07, 0.07, 0.13]], [5, [0.7, 0.4, 0.3]], [10, [1.1, 0.72, 0.5]], [20, [1.2, 0.95, 0.78]]],
  exposure: [[0, 0.78], [6, 1.0], [15.5, 1.0], [17.0, 0.85], [20, 0.82]],
  hemi: [[0, 0.35], [6, 0.7], [12, 1.0]],
};

// 공유 유니폼 (하늘/구름/날개막/눈)
const U = {
  sunDir: { value: new V3() },      // 실제 태양 방향 (하늘)
  lightDir: { value: new V3() },    // 조명 방향 (약간 높게 보정)
  sunCol: { value: new THREE.Color() },
  sunI: { value: 0 },
  ambCol: { value: new THREE.Color() },
  fogCol: { value: new THREE.Color() },
  fogDensity: { value: 0.0016 },
  time: { value: 0 },
  zenith: { value: new THREE.Color() },
  horizon: { value: new THREE.Color() },
  glow: { value: 1 },
  band: { value: 1 },
};
const SKY_GLSL = /* glsl */`
  uniform vec3 sunDir, sunCol, zenith, horizon;
  uniform float glow, band;
  vec3 skyColor(vec3 d) {
    float yc = clamp(d.y, 0.0, 1.0);
    float mu = dot(d, sunDir);
    vec3 col = mix(zenith, horizon, pow(1.0 - yc, 5.0));
    vec3 sh = normalize(vec3(sunDir.x, 0.0, sunDir.z));
    vec3 dh = normalize(vec3(d.x, 0.0, d.z) + 1e-5);
    float az = max(dot(dh, sh), 0.0);
    col += sunCol * pow(az, 3.0) * pow(1.0 - yc, 7.0) * 0.9 * glow * band;
    col += sunCol * (pow(max(mu, 0.0), 5.0) * 0.1 + pow(max(mu, 0.0), 40.0) * 0.4) * glow;
    col += sunCol * (pow(max(mu, 0.0), 900.0) * 2.2 + pow(max(mu, 0.0), 6000.0) * 3.0) * glow;
    return col;
  }`;

// ───────────────────────── 하늘 ─────────────────────────
const skyMat = new THREE.ShaderMaterial({
  uniforms: {
    sunDir: U.sunDir, sunCol: U.sunCol, time: U.time,
    zenith: U.zenith, horizon: U.horizon, glow: U.glow, band: U.band, stars: { value: 1 },
  },
  vertexShader: /* glsl */`
    varying vec3 vDir;
    void main() {
      vec4 w = modelMatrix * vec4(position, 1.0);
      vDir = w.xyz - cameraPosition;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: /* glsl */`
    ${SKY_GLSL}
    uniform float stars, time;
    varying vec3 vDir;
    float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    void main() {
      vec3 d = normalize(vDir);
      float y = d.y;
      float mu = dot(d, sunDir);
      vec3 col = skyColor(d);
      col += sunCol * smoothstep(0.99962, 0.99978, mu) * 14.0;
      col = mix(col, horizon * 0.8, smoothstep(0.0, -0.12, y));
      if (stars > 0.001) {
        vec3 g = floor(d * 320.0);
        float s = hash(g);
        float st = step(0.9975, s) * smoothstep(0.15, 0.45, y);
        col += vec3(0.8, 0.85, 1.0) * st * stars * (0.55 + 0.45 * sin(time * 3.0 + s * 300.0)) * 1.6;
      }
      gl_FragColor = vec4(col, 1.0);
    }`,
  side: THREE.BackSide, depthWrite: false, fog: false,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(12000, 64, 32), skyMat);
sky.renderOrder = -100; sky.frustumCulled = false;
scene.add(sky);

// ───────────────────────── 구름 바다 (적층 볼륨 레이어) ─────────────────────────
function makeNoiseTexture() {
  const S = 256, rnd = mulberry32(7);
  const R = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) R[i] = Math.floor(rnd() * 256);
  const data = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x;
    data[i * 4] = R[i];
    data[i * 4 + 1] = R[((y - 17) & 255) * S + ((x - 37) & 255)];
    data[i * 4 + 2] = 0; data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, S, S, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = tex.minFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}
const noiseTex = makeNoiseTexture();
const cloudShared = {
  noiseTex: { value: noiseTex },
  shadeCol: { value: new THREE.Color() },
  litCol: { value: new THREE.Color() },
};
const NL = 14;
const cloudGeo = new THREE.PlaneGeometry(18000, 18000).rotateX(-Math.PI / 2);
for (let i = 0; i < NL; i++) {
  const h = i / (NL - 1);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      ...cloudShared, sunDir: U.sunDir, sunCol: U.sunCol, zenith: U.zenith, horizon: U.horizon, glow: U.glow, band: U.band,
      fogDensity: U.fogDensity, time: U.time,
      layerH: { value: h }, layerAlpha: { value: lerp(0.55, 0.3, h) },
    },
    vertexShader: /* glsl */`
      varying vec3 vW;
      void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */`
      uniform sampler2D noiseTex;
      ${SKY_GLSL}
      uniform vec3 shadeCol, litCol;
      uniform float layerH, layerAlpha, time, fogDensity;
      varying vec3 vW;
      float n3(vec3 x) {
        vec3 p = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
        vec2 uv = (p.xy + vec2(37.0, 17.0) * p.z) + f.xy;
        vec2 rg = texture2D(noiseTex, (uv + 0.5) / 256.0).yx;
        return mix(rg.x, rg.y, f.z);
      }
      float fbm(vec3 p) {
        float a = 0.5, s = 0.0;
        for (int i = 0; i < 5; i++) { s += a * n3(p); p = p * 2.02 + vec3(1.7, 9.2, 3.1); a *= 0.5; }
        return s / 0.96875;
      }
      void main() {
        vec3 p = vec3(vW.x, vW.z, 0.0) * 0.017;
        p.xy += vec2(time * 0.014, time * 0.005);
        p.z = layerH * 1.6;
        float n = fbm(p);
        float big = n3(vec3(vW.xz * 0.0016, 4.0));
        float cov = 0.36 + layerH * 0.3 - big * 0.12;
        float d = smoothstep(cov, cov + 0.07, n);
        float dens = clamp((n - cov) * 3.0, 0.0, 1.0);
        vec3 toFrag = vW - cameraPosition;
        float dist = length(toFrag);
        vec3 V = toFrag / dist;
        float fwd = pow(max(dot(V, sunDir), 0.0), 6.0);
        float edge = 1.0 - smoothstep(cov, cov + 0.3, n);
        vec3 col = mix(shadeCol, litCol, smoothstep(0.0, 1.0, layerH * 0.85 + dens * 0.45));
        col += sunCol * fwd * (0.2 + edge * 1.4) * (0.3 + 0.7 * layerH);
        float fogF = 1.0 - exp(-pow(fogDensity * dist, 2.0));
        col = mix(col, skyColor(normalize(vec3(V.x, 0.0, V.z))) * 0.9, fogF);
        float a = layerH < 0.01 ? 1.0 : d * layerAlpha;
        gl_FragColor = vec4(col, a);
      }`,
    transparent: true, depthWrite: false, fog: false,
  });
  const m = new THREE.Mesh(cloudGeo, mat);
  m.position.y = -1 + h * 11;
  m.renderOrder = 1 + i;
  m.frustumCulled = false;
  scene.add(m);
}

// 떠다니는 구름 조각 (스프라이트)
function makeSoftCloudTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const rnd = mulberry32(99);
  for (let i = 0; i < 40; i++) {
    const x = 128 + (rnd() - 0.5) * 120, y = 128 + (rnd() - 0.5) * 60, r = 30 + rnd() * 60;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,0.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const wispTex = makeSoftCloudTexture();
const wisps = [];
{
  const rnd = mulberry32(5);
  for (let i = 0; i < 18; i++) {
    const mat = new THREE.SpriteMaterial({ map: wispTex, transparent: true, depthWrite: false, opacity: 0.5, fog: true });
    const s = new THREE.Sprite(mat);
    const a = rnd() * TAU, r = 28 + rnd() * 70;
    s.userData.base = new V3(Math.cos(a) * r, 10 + rnd() * 18, Math.sin(a) * r);
    s.userData.speed = 0.5 + rnd() * 0.8;
    const sc = 30 + rnd() * 40;
    s.scale.set(sc, sc * 0.4, 1);
    s.renderOrder = 20;
    scene.add(s); wisps.push(s);
  }
}

// ───────────────────────── 산 ─────────────────────────
function peakHeight(x, z) {
  const d = Math.hypot(x, z);
  const warp = fbm(x * 0.025 + 3.1, z * 0.025 - 7.2, 3, 5);
  const r = d * (0.8 + 0.4 * warp);
  let h = PH + 0.5 - 0.5 * r - 0.012 * r * r;
  h = h > -14 ? h : -14 + (h + 14) * 0.05;
  const m = smoothstep(6, 16, d);
  const rid = ridged(x * 0.045, z * 0.045, 5, 9);
  h += (rid * 14 - 6) * m * (1 - 0.5 * smoothstep(50, 100, d));
  const ang = Math.atan2(z, x);
  const spur = 1 - Math.abs(Math.sin(ang * 2.5 + warp * 4.0 + d * 0.015));
  h += (spur * spur * 10 - 3.5) * smoothstep(6, 20, d) * (1 - smoothstep(55, 95, d));
  h += (fbm(x * 0.15, z * 0.15, 4, 21) - 0.5) * 3.5 * m;
  const pr = d * (0.9 + 0.25 * warp);
  const plat = 1 - smoothstep(6.5, 10.0, pr);
  const top = PH + (fbm(x * 0.2, z * 0.2, 3, 33) - 0.5) * 0.5 - smoothstep(4, 9, pr) * 1.2;
  return h * (1 - plat) + top * plat;
}
const groundY = (x, z) => peakHeight(x, z);

function makeTileNoiseCanvas(size, period, seed) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'); const img = g.createImageData(size, size);
  const tn = (x, y, p, s) => {
    const ix = Math.floor(x), iy = Math.floor(y); let fx = x - ix, fy = y - iy;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const h = (a, b) => hash2(((a % p) + p) % p, ((b % p) + p) % p, s);
    const A = h(ix, iy), B = h(ix + 1, iy), C = h(ix, iy + 1), D = h(ix + 1, iy + 1);
    return A + (B - A) * fx + (C - A) * fy + (A - B - C + D) * fx * fy;
  };
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let v = 0, a = 0.5, n = 0, p = period;
    for (let o = 0; o < 5; o++) { v += a * tn(x / size * p, y / size * p, p, seed + o); n += a; a *= 0.5; p *= 2; }
    v /= n;
    const k = (y * size + x) * 4; const b = Math.floor(clamp(v, 0, 1) * 255);
    img.data[k] = img.data[k + 1] = img.data[k + 2] = b; img.data[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}
const rockTex = new THREE.CanvasTexture(makeTileNoiseCanvas(256, 6, 3));
rockTex.wrapS = rockTex.wrapT = THREE.RepeatWrapping;
rockTex.repeat.set(70, 70);
rockTex.anisotropy = 8;

function buildTerrain(size, segs, heightFn, colorRng, opts = {}) {
  const geo = new THREE.PlaneGeometry(size, size, segs, segs).rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, heightFn(pos.getX(i), pos.getZ(i)));
  geo.computeVertexNormals();
  const nrm = geo.attributes.normal;
  const col = new Float32Array(pos.count * 3);
  const rockA = new THREE.Color(0.06, 0.055, 0.05), rockB = new THREE.Color(0.17, 0.15, 0.13), snow = new THREE.Color(0.78, 0.82, 0.9);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), ny = nrm.getY(i);
    const n1 = fbm(x * 0.08 + colorRng, z * 0.08, 3, 41);
    const n2 = vnoise(x * 0.6, z * 0.6, 43);
    c.copy(rockA).lerp(rockB, clamp(n1 * 1.3 - 0.15 + n2 * 0.2, 0, 1));
    const snowAmt = smoothstep(0.7, 0.86, ny + (n1 - 0.5) * 0.25) * smoothstep(opts.snowLine ?? 8, (opts.snowLine ?? 8) + 10, y);
    c.lerp(snow, snowAmt * (opts.snowMax ?? 0.92));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}
const terrainMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.93, metalness: 0, bumpMap: rockTex, bumpScale: 2.2 });
const terrain = new THREE.Mesh(buildTerrain(240, 300, peakHeight, 0), terrainMat);
terrain.receiveShadow = true; terrain.castShadow = true;
scene.add(terrain);

// 먼 산봉우리들
const farMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
const FAR_PEAKS = [
  { x: -140, z: -360, H: 58, R: 34, s: 1 }, { x: 210, z: -430, H: 50, R: 40, s: 2 }, { x: 60, z: -560, H: 70, R: 50, s: 3 },
  { x: 330, z: -230, H: 38, R: 30, s: 4 }, { x: -330, z: -160, H: 44, R: 36, s: 5 }, { x: -260, z: 210, H: 40, R: 34, s: 6 },
  { x: 250, z: 260, H: 52, R: 40, s: 7 }, { x: -60, z: 380, H: 36, R: 30, s: 8 }, { x: 460, z: -520, H: 62, R: 55, s: 9 },
  { x: -470, z: -520, H: 48, R: 50, s: 10 },
];
for (const p of FAR_PEAKS) {
  const fn = (x, z) => {
    const d = Math.hypot(x, z);
    const w = fbm(x * 0.02 + p.s * 7, z * 0.02, 3, p.s);
    let h = p.H * Math.exp(-Math.pow(d * (0.8 + 0.4 * w) / p.R, 1.2)) - 14;
    h += (ridged(x * 0.03 + p.s, z * 0.03, 5, p.s * 13) * 16 - 7) * smoothstep(2, 14, d);
    return h;
  };
  const m = new THREE.Mesh(buildTerrain(p.R * 5, 110, fn, p.s * 10, { snowLine: 12, snowMax: 0.85 }), farMat);
  m.position.set(p.x, 0, p.z);
  scene.add(m);
}

// 고원 가장자리 바위
{
  const rnd = mulberry32(21);
  const rockMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.16, 0.145, 0.13), roughness: 0.95, bumpMap: rockTex, bumpScale: 3 });
  for (let i = 0; i < 34; i++) {
    const g = new THREE.IcosahedronGeometry(1, 3);
    const pa = g.attributes.position;
    for (let k = 0; k < pa.count; k++) {
      const v = new V3().fromBufferAttribute(pa, k);
      v.multiplyScalar(0.8 + 0.4 * vnoise(v.x * 1.7 + i * 3, v.y * 1.7 + v.z * 1.3, i));
      pa.setXYZ(k, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, rockMat);
    const a = rnd() * TAU, r = 7.5 + rnd() * 4;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    m.position.set(x, groundY(x, z) - 0.2, z);
    const s = 0.4 + rnd() * 1.1;
    m.scale.set(s * (0.8 + rnd() * 0.6), s * (0.5 + rnd() * 0.8), s * (0.8 + rnd() * 0.6));
    m.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
  }
}

// ───────────────────────── 조명 ─────────────────────────
const sunLight = new THREE.DirectionalLight(0xffffff, 1);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
Object.assign(sunLight.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 260 });
sunLight.shadow.bias = -0.0006;
sunLight.shadow.normalBias = 0.06;
scene.add(sunLight, sunLight.target);
const hemi = new THREE.HemisphereLight(0x8899cc, 0x2a2020, 0.5);
scene.add(hemi);
const mouthLight = new THREE.PointLight(0xff6a20, 0, 9, 2);

// ───────────────────────── 용 재질 ─────────────────────────
function makeScaleTextures() {
  const W = 512, H = 256, cw = 32, ch = 32;
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const cCol = mk(), cBump = mk(), cEm = mk();
  const gc = cCol.getContext('2d'), gb = cBump.getContext('2d'), ge = cEm.getContext('2d');
  gc.fillStyle = '#2a2a2a'; gc.fillRect(0, 0, W, H);
  gb.fillStyle = '#000'; gb.fillRect(0, 0, W, H);
  ge.fillStyle = '#000'; ge.fillRect(0, 0, W, H);
  const rnd = mulberry32(3);
  const cols = W / cw, rows = H / ch;
  // 꼬리 쪽(+x) 비늘부터 그려서 머리 쪽 비늘이 위에 겹치게 한다
  for (let i = cols + 1; i >= -1; i--) {
    for (let j = -1; j <= rows + 1; j++) {
      const cx = i * cw, cy = j * ch + (i % 2 ? ch / 2 : 0);
      const br = 0.75 + rnd() * 0.25, glow = rnd();
      for (const ox of [-W, 0, W]) for (const oy of [-H, 0, H]) {
        const x = cx + ox, y = cy + oy;
        if (x < -cw * 1.5 || x > W + cw * 1.5 || y < -ch * 1.5 || y > H + ch * 1.5) continue;
        const r = cw * 0.78;
        let gr = gc.createRadialGradient(x - r * 0.35, y, r * 0.1, x, y, r);
        const v = Math.floor(200 * br), e = Math.floor(70 * br);
        gr.addColorStop(0, `rgb(${v},${v},${v})`); gr.addColorStop(0.75, `rgb(${Math.floor(v * 0.8)},${Math.floor(v * 0.8)},${Math.floor(v * 0.8)})`); gr.addColorStop(1, `rgb(${e},${e},${e})`);
        gc.fillStyle = gr; gc.beginPath(); gc.arc(x, y, r, 0, TAU); gc.fill();
        gr = gb.createRadialGradient(x - r * 0.4, y, 0, x, y, r);
        gr.addColorStop(0, '#fff'); gr.addColorStop(0.8, '#999'); gr.addColorStop(1, '#111');
        gb.fillStyle = gr; gb.beginPath(); gb.arc(x, y, r, 0, TAU); gb.fill();
        ge.fillStyle = '#000'; ge.beginPath(); ge.arc(x, y, r, 0, TAU); ge.fill();
        ge.strokeStyle = `rgba(255,${120 + Math.floor(glow * 80)},40,${0.35 + glow * 0.65})`;
        ge.lineWidth = 1.6; ge.beginPath(); ge.arc(x, y, r - 1, -Math.PI / 2, Math.PI / 2); ge.stroke();
      }
    }
  }
  const tCol = new THREE.CanvasTexture(cCol), tBump = new THREE.CanvasTexture(cBump), tEm = new THREE.CanvasTexture(cEm);
  tCol.colorSpace = THREE.SRGBColorSpace; tEm.colorSpace = THREE.SRGBColorSpace;
  for (const t of [tCol, tBump, tEm]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; }
  return { tCol, tBump, tEm };
}
const scaleTex = makeScaleTextures();
const bodyMat = new THREE.MeshStandardMaterial({
  map: scaleTex.tCol, bumpMap: scaleTex.tBump, bumpScale: 2.5,
  emissiveMap: scaleTex.tEm, emissive: new THREE.Color(1.0, 0.36, 0.08), emissiveIntensity: 0,
  roughness: 0.42, metalness: 0.32, vertexColors: true,
});
const skinMat = bodyMat.clone();
skinMat.vertexColors = false;
for (const k of ['map', 'bumpMap', 'emissiveMap']) { skinMat[k] = bodyMat[k].clone(); skinMat[k].repeat.set(6, 4); }
skinMat.color = new THREE.Color(0.3, 0.075, 0.05);
const hornMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.1 });
const clawMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.1, 0.085, 0.07), roughness: 0.35, metalness: 0.1 });
const spikeMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.06, 0.035, 0.03), roughness: 0.45, metalness: 0.3 });
const toothMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.8, 0.74, 0.62), roughness: 0.4 });

// ───────────────────────── 용 척추 / 자세 ─────────────────────────
const N = 64, L = 18, DS = L / (N - 1), ANCHOR = Math.round(0.3 * (N - 1));
const RAD = 22;
const RKEYS = [[0, 0.42], [0.1, 0.52], [0.26, 0.8], [0.36, 1.05], [0.46, 0.95], [0.56, 0.72], [0.75, 0.36], [0.9, 0.15], [1.0, 0.03]];
function bodyRadius(s) {
  for (let i = 1; i < RKEYS.length; i++) {
    if (s <= RKEYS[i][0]) {
      const [s0, r0] = RKEYS[i - 1], [s1, r1] = RKEYS[i];
      let u = (s - s0) / (s1 - s0); u = u * u * (3 - 2 * u);
      return lerp(r0, r1, u);
    }
  }
  return RKEYS[RKEYS.length - 1][1];
}

// 각 자세: s(0=머리,1=꼬리끝)에서 [요 곡률 κ, 피치 θ]
const POSES = [
  // 0: 잠 (몸을 말고 엎드림)
  (s) => {
    let k = lerp(0.62, 0.1, smoothstep(0.2, 0.3, s)); k = lerp(k, 0.36, smoothstep(0.45, 0.6, s));
    const th = lerp(-0.08, 0.0, smoothstep(0.12, 0.27, s)) + 0.14 * smoothstep(0.48, 0.56, s) * (1 - smoothstep(0.7, 0.8, s));
    return [k, th];
  },
  // 1: 깨어남 (고개를 들고 해를 바라봄)
  (s, t) => {
    let k = lerp(0.07, 0.0, smoothstep(0.2, 0.3, s)); k = lerp(k, 0.3, smoothstep(0.5, 0.65, s));
    k += 0.08 * Math.sin(t * 0.9 + s * 4) * smoothstep(0.6, 1, s);
    let th = lerp(0.22, 1.0, smoothstep(0.02, 0.2, s)); th = lerp(th, 0.12, smoothstep(0.22, 0.32, s));
    th = lerp(th, 0.45, smoothstep(0.5, 0.58, s)); th = lerp(th, 0.12, smoothstep(0.66, 0.8, s));
    th += 0.04 * Math.sin(t * 1.1 - s * 6) * (1 - smoothstep(0, 0.3, s));
    return [k, th];
  },
  // 2: 도약 준비 (웅크림)
  (s) => {
    const k = 0.12 * smoothstep(0.55, 0.75, s);
    let th = lerp(0.12, 0.6, smoothstep(0.02, 0.2, s)); th = lerp(th, 0.2, smoothstep(0.22, 0.32, s)); th = lerp(th, -0.12, smoothstep(0.5, 0.62, s));
    return [k, th];
  },
  // 3: 비행
  (s, t) => {
    const ph = t * 5.4;
    const k = 0.07 * Math.sin(TAU * 1.1 * s - ph * 0.5) * smoothstep(0.35, 0.7, s);
    const th = lerp(0.3, 0.02, smoothstep(0.05, 0.3, s)) + 0.08 * Math.sin(TAU * 1.4 * s - ph) * smoothstep(0.45, 1.0, s);
    return [k, th];
  },
];

const P = Array.from({ length: N }, () => new V3());
const T = Array.from({ length: N }, () => new V3());
const SD = Array.from({ length: N }, () => new V3());
const NR = Array.from({ length: N }, () => new V3());
const RX = new Float32Array(N), RY = new Float32Array(N);
const PSI = new Float32Array(N), TH = new Float32Array(N), KK = new Float32Array(N);

function computeSpine(w, t, breath = 0) {
  for (let i = 0; i < N; i++) {
    const s = i / (N - 1);
    let k = 0, th = 0;
    for (let p = 0; p < 4; p++) if (w[p] > 1e-4) { const r = POSES[p](s, t); k += w[p] * r[0]; th += w[p] * r[1]; }
    KK[i] = k; TH[i] = th;
    const r = bodyRadius(s) * (1 + breath * smoothstep(0.2, 0.35, s) * (1 - smoothstep(0.45, 0.6, s)));
    RX[i] = r; RY[i] = r;
  }
  PSI[ANCHOR] = 0;
  for (let i = ANCHOR - 1; i >= 0; i--) PSI[i] = PSI[i + 1] + KK[i] * DS;
  for (let i = ANCHOR + 1; i < N; i++) PSI[i] = PSI[i - 1] - KK[i] * DS;
  const h = new V3();
  P[ANCHOR].set(0, 0, 0);
  for (let i = ANCHOR - 1; i >= 0; i--) {
    h.set(Math.sin(PSI[i]) * Math.cos(TH[i]), Math.sin(TH[i]), Math.cos(PSI[i]) * Math.cos(TH[i]));
    P[i].copy(P[i + 1]).addScaledVector(h, DS);
  }
  for (let i = ANCHOR + 1; i < N; i++) {
    h.set(Math.sin(PSI[i]) * Math.cos(TH[i]), Math.sin(TH[i]), Math.cos(PSI[i]) * Math.cos(TH[i]));
    P[i].copy(P[i - 1]).addScaledVector(h, -DS);
  }
  for (let i = 0; i < N; i++) {
    const a = P[Math.min(i + 1, N - 1)], b = P[Math.max(i - 1, 0)];
    T[i].subVectors(b, a).normalize(); // 머리 방향
    SD[i].crossVectors(UP, T[i]);
    if (SD[i].lengthSq() < 1e-6) SD[i].set(1, 0, 0);
    SD[i].normalize();
    NR[i].crossVectors(T[i], SD[i]).normalize();
  }
}

// 자세 기준값 계산 (잠/깨어남의 머리 방향, 무게중심)
computeSpine([1, 0, 0, 0], 0);
const PSI_HEAD_SLEEP = PSI[0];
const sleepCentroid = new V3(); for (let i = 0; i < N; i++) sleepCentroid.add(P[i]); sleepCentroid.multiplyScalar(1 / N);
computeSpine([0, 1, 0, 0], 0);
const PSI_HEAD_ALERT = PSI[0];

const YAW = [SUN_YAW + 0.5 - PSI_HEAD_SLEEP, SUN_YAW - PSI_HEAD_ALERT, SUN_YAW, SUN_YAW];
const ROOT_SLEEP = G.clone().sub(sleepCentroid.clone().applyAxisAngle(UP, YAW[0]).setY(0)); ROOT_SLEEP.y = PH + 0.8;
const ROOT_ALERT = G.clone().addScaledVector(F, 0.5); ROOT_ALERT.y = PH + 2.6;
const ROOT_CROUCH = G.clone().addScaledVector(F, 1.0); ROOT_CROUCH.y = PH + 1.5;
const T_LAUNCH = 14.3;

function poseWeights(t) {
  const a = ramp(8.6, 11.0, t), c = ramp(13.4, T_LAUNCH, t), f = ramp(T_LAUNCH, 15.3, t);
  return [1 - a, a * (1 - c), a * c * (1 - f), a * c * f];
}
function dragonRoot(t, out = new V3()) {
  if (t >= T_LAUNCH) {
    const u = t - T_LAUNCH;
    return out.copy(ROOT_CROUCH).addScaledVector(F, 2 * u + 3.2 * u * u).addScaledVector(UP, 7 * u - 0.45 * u * u);
  }
  const w = poseWeights(t);
  return out.set(0, 0, 0).addScaledVector(ROOT_SLEEP, w[0]).addScaledVector(ROOT_ALERT, w[1]).addScaledVector(ROOT_CROUCH, w[2] + w[3]);
}

// ───────────────────────── 용 메시 ─────────────────────────
const dragon = new THREE.Group();
dragon.rotation.order = 'YXZ';
scene.add(dragon);

// 몸통 튜브
const tubeGeo = new THREE.BufferGeometry();
const tubeCount = N * (RAD + 1);
const tubePos = new Float32Array(tubeCount * 3), tubeNrm = new Float32Array(tubeCount * 3), tubeUv = new Float32Array(tubeCount * 2), tubeCol = new Float32Array(tubeCount * 3);
{
  const idx = [];
  const back = new THREE.Color(0.13, 0.028, 0.025), side = new THREE.Color(0.3, 0.07, 0.048), belly = new THREE.Color(0.62, 0.42, 0.22), c = new THREE.Color();
  for (let i = 0; i < N; i++) for (let j = 0; j <= RAD; j++) {
    const k = i * (RAD + 1) + j;
    const a = -Math.PI / 2 + (j / RAD) * TAU, sa = Math.sin(a);
    tubeUv[k * 2] = (i / (N - 1)) * L * 0.24; tubeUv[k * 2 + 1] = (j / RAD) * 3;
    c.copy(side).lerp(back, smoothstep(0.3, 0.95, sa)).lerp(belly, smoothstep(-0.35, -0.75, sa) * (1 - smoothstep(0.75, 0.98, i / (N - 1))));
    tubeCol[k * 3] = c.r; tubeCol[k * 3 + 1] = c.g; tubeCol[k * 3 + 2] = c.b;
    if (i < N - 1 && j < RAD) { const A = k, B = k + RAD + 1; idx.push(A, B, A + 1, B, B + 1, A + 1); }
  }
  tubeGeo.setIndex(idx);
  tubeGeo.setAttribute('position', new THREE.BufferAttribute(tubePos, 3).setUsage(THREE.DynamicDrawUsage));
  tubeGeo.setAttribute('normal', new THREE.BufferAttribute(tubeNrm, 3).setUsage(THREE.DynamicDrawUsage));
  tubeGeo.setAttribute('uv', new THREE.BufferAttribute(tubeUv, 2));
  tubeGeo.setAttribute('color', new THREE.BufferAttribute(tubeCol, 3));
}
const tube = new THREE.Mesh(tubeGeo, bodyMat);
tube.castShadow = tube.receiveShadow = true; tube.frustumCulled = false;
dragon.add(tube);

function updateTube() {
  const n = new V3(), q = new V3();
  for (let i = 0; i < N; i++) for (let j = 0; j <= RAD; j++) {
    const k = i * (RAD + 1) + j;
    const a = -Math.PI / 2 + (j / RAD) * TAU, ca = Math.cos(a), sa = Math.sin(a);
    const rx = RX[i], ry = RY[i] * (sa < 0 ? 0.78 : 0.92);
    q.copy(P[i]).addScaledVector(SD[i], ca * rx).addScaledVector(NR[i], sa * ry);
    n.copy(SD[i]).multiplyScalar(ca / rx).addScaledVector(NR[i], sa / ry).normalize();
    tubePos[k * 3] = q.x; tubePos[k * 3 + 1] = q.y; tubePos[k * 3 + 2] = q.z;
    tubeNrm[k * 3] = n.x; tubeNrm[k * 3 + 1] = n.y; tubeNrm[k * 3 + 2] = n.z;
  }
  tubeGeo.attributes.position.needsUpdate = true;
  tubeGeo.attributes.normal.needsUpdate = true;
}

// 등가시
const SPIKES = 36;
const spikeGeo = new THREE.ConeGeometry(1, 1, 6).translate(0, 0.5, 0);
const spikes = new THREE.InstancedMesh(spikeGeo, spikeMat, SPIKES);
spikes.castShadow = true; spikes.frustumCulled = false;
dragon.add(spikes);
function updateSpikes() {
  const m = new THREE.Matrix4(), dir = new V3(), z = new V3(), x = new V3();
  for (let k = 0; k < SPIKES; k++) {
    const s = 0.03 + (k / (SPIKES - 1)) * 0.92;
    const fi = s * (N - 1), i = Math.floor(fi), f = fi - i, i2 = Math.min(i + 1, N - 1);
    const p = new V3().lerpVectors(P[i], P[i2], f);
    const nr = new V3().lerpVectors(NR[i], NR[i2], f).normalize();
    const tg = new V3().lerpVectors(T[i], T[i2], f).normalize();
    const r = bodyRadius(s);
    p.addScaledVector(nr, r * 0.86);
    dir.copy(nr).multiplyScalar(0.75).addScaledVector(tg, -0.65).normalize();
    x.crossVectors(dir, tg).normalize();
    z.crossVectors(x, dir);
    const hgt = (0.18 + 0.62 * r) * (1 + 0.25 * Math.sin(k * 2.1));
    const br = 0.07 + 0.12 * r;
    m.makeBasis(x.multiplyScalar(br), dir.multiplyScalar(hgt), z.multiplyScalar(br * 0.35));
    m.setPosition(p);
    spikes.setMatrixAt(k, m);
  }
  spikes.instanceMatrix.needsUpdate = true;
}

// 꼬리 끝 칼날
const tailBlade = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.9, 4).translate(0, 0.45, 0), spikeMat);
tailBlade.scale.set(1, 1, 0.18); tailBlade.castShadow = true;
dragon.add(tailBlade);

// 원통/원뿔 세그먼트 배치 헬퍼
const _d = new V3();
const YAXIS = new V3(0, 1, 0);
function placeSeg(mesh, a, b) {
  _d.subVectors(b, a);
  const len = _d.length();
  mesh.position.addVectors(a, b).multiplyScalar(0.5);
  if (len > 1e-5) mesh.quaternion.setFromUnitVectors(YAXIS, _d.multiplyScalar(1 / len));
  mesh.scale.set(1, Math.max(len, 1e-4), 1);
}
const seg = (r0, r1, mat, rs = 10) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 1, rs), mat); m.castShadow = true; dragon.add(m); return m; };
const ball = (r, mat) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat); m.castShadow = true; dragon.add(m); return m; };

// ── 머리 ──
function taperTube(pts, r0, r1, segs = 24, rs = 8, power = 1) {
  const curve = new THREE.CatmullRomCurve3(pts);
  const fr = curve.computeFrenetFrames(segs, false);
  const pos = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs, c = curve.getPointAt(u), r = lerp(r0, r1, Math.pow(u, power));
    for (let j = 0; j <= rs; j++) {
      const a = (j / rs) * TAU;
      const nx = fr.normals[i].x * Math.cos(a) + fr.binormals[i].x * Math.sin(a);
      const ny = fr.normals[i].y * Math.cos(a) + fr.binormals[i].y * Math.sin(a);
      const nz = fr.normals[i].z * Math.cos(a) + fr.binormals[i].z * Math.sin(a);
      pos.push(c.x + nx * r, c.y + ny * r, c.z + nz * r);
      if (i < segs && j < rs) { const A = i * (rs + 1) + j, B = A + rs + 1; idx.push(A, B, A + 1, B, B + 1, A + 1); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const col = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs, ring = 0.85 + 0.15 * Math.sin(u * 60.0);
    for (let j = 0; j <= rs; j++) col.push(lerp(0.05, 0.5, u * u) * ring, lerp(0.035, 0.43, u * u) * ring, lerp(0.03, 0.33, u * u) * ring);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
function deformedSphere(fn, ws = 48, hs = 32) {
  const g = new THREE.SphereGeometry(1, ws, hs).rotateX(Math.PI / 2);
  const p = g.attributes.position, v = new V3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals();
  return g;
}
const skullW = (u) => 0.5 * (1 - 0.4 * smoothstep(0.3, 1.0, u)) * (1 + 0.08 * Math.exp(-(((u - 0.3) / 0.12) ** 2)));
const skullHT = (u) => 0.42 * (1 - 0.42 * smoothstep(0.25, 1.0, u));
const skullHB = (u) => 0.25 * (1 - 0.45 * smoothstep(0.25, 1.0, u));
const skullGeo = deformedSphere((v) => {
  const u = (v.z + 1) / 2, x = v.x, y = v.y;
  let X = x * skullW(u), Y = y > 0 ? y * skullHT(u) : y * skullHB(u);
  const brow = Math.exp(-(((u - 0.48) / 0.09) ** 2)) * smoothstep(0.2, 0.7, Math.abs(x)) * Math.max(y, 0);
  Y += brow * 0.1; X += Math.sign(x) * brow * 0.05;
  Y += Math.exp(-(((u - 0.75) / 0.15) ** 2)) * Math.max(y, 0) * (1 - Math.abs(x)) * 0.035;
  v.set(X, Y, -0.45 + u * 2.0);
});
const jawGeo = deformedSphere((v) => {
  const u = (v.z + 1) / 2;
  const w = 0.4 * (1 - 0.45 * smoothstep(0.2, 1, u));
  const ht = 0.07, hb = 0.2 * (1 - 0.45 * smoothstep(0.3, 1, u));
  v.set(v.x * w, v.y > 0 ? v.y * ht : v.y * hb, -0.1 + u * 1.68);
});

const headGroup = new THREE.Group(); dragon.add(headGroup);
const head = new THREE.Group(); head.scale.setScalar(1.45); headGroup.add(head);
const skull = new THREE.Mesh(skullGeo, skinMat); skull.castShadow = skull.receiveShadow = true; head.add(skull);
const jawPivot = new THREE.Group(); jawPivot.position.set(0, -0.1, -0.25); head.add(jawPivot);
const jaw = new THREE.Mesh(jawGeo, skinMat); jaw.position.set(0, -0.06, 0); jaw.castShadow = true; jawPivot.add(jaw);
const mouthGlowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0), fog: false });
const mouthGlow = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), mouthGlowMat);
mouthGlow.position.set(0, -0.15, 0.65); mouthGlow.scale.set(0.24, 0.05, 0.62); head.add(mouthGlow);
mouthLight.position.set(0, -0.2, 1.2); head.add(mouthLight);

for (const sgn of [1, -1]) {
  // 큰 뿔
  const h1 = new THREE.Mesh(taperTube([new V3(0.24 * sgn, 0.26, -0.1), new V3(0.4 * sgn, 0.52, -0.6), new V3(0.48 * sgn, 0.64, -1.2), new V3(0.44 * sgn, 0.52, -1.8), new V3(0.34 * sgn, 0.3, -2.25)], 0.14, 0.012, 28, 10, 0.8), hornMat);
  h1.castShadow = true; head.add(h1);
  const h2 = new THREE.Mesh(taperTube([new V3(0.36 * sgn, 0.06, -0.12), new V3(0.6 * sgn, 0.08, -0.5), new V3(0.76 * sgn, -0.02, -0.95)], 0.075, 0.01, 16, 8), hornMat);
  h2.castShadow = true; head.add(h2);
  const h3 = new THREE.Mesh(taperTube([new V3(0.3 * sgn, -0.18, -0.15), new V3(0.48 * sgn, -0.3, -0.5), new V3(0.58 * sgn, -0.42, -0.85)], 0.06, 0.01, 14, 7), hornMat);
  head.add(h3);
  // 눈썹뼈
  const brow = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), skinMat);
  brow.position.set(0.37 * sgn, 0.31, 0.5); brow.scale.set(0.12, 0.06, 0.3); brow.rotation.y = 0.3 * sgn; head.add(brow);
  // 이빨
  for (let k = 0; k < 5; k++) {
    const u = 0.55 + k * 0.085, z = -0.45 + u * 2.0;
    const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.022, k === 1 ? 0.15 : 0.09, 6), toothMat);
    tooth.rotation.x = Math.PI; tooth.position.set(sgn * skullW(u) * 0.74, -0.11, z); head.add(tooth);
    const lt = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.08, 6), toothMat);
    const uj = 0.4 + k * 0.1; lt.position.set(sgn * 0.4 * (1 - 0.45 * smoothstep(0.2, 1, uj)) * 0.7, 0.03, -0.1 + uj * 1.68);
    jaw.add(lt);
  }
  // 콧구멍
  const nos = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0x0a0302 }));
  nos.position.set(0.12 * sgn, 0.1, 1.44); nos.scale.set(1, 0.6, 1.4); head.add(nos);
  // 뒤통수 가시
  for (let k = 0; k < 3; k++) {
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.35 - k * 0.07, 6), spikeMat);
    sp.position.set(0.12 * sgn, 0.3 - k * 0.02, -0.25 - k * 0.18); sp.rotation.x = -1.1; head.add(sp);
  }
}
const nostrilMarks = [new THREE.Object3D(), new THREE.Object3D()];
nostrilMarks[0].position.set(0.12, 0.08, 1.52); nostrilMarks[1].position.set(-0.12, 0.08, 1.52);
head.add(nostrilMarks[0], nostrilMarks[1]);

// 눈 (눈꺼풀/세로 동공/발광)
const eyeMat = new THREE.ShaderMaterial({
  uniforms: {
    open: { value: 0 }, glow: { value: 0 }, pupil: { value: 0.4 },
    lidCol: { value: new THREE.Color(0.1, 0.025, 0.02) },
    lightDir: U.lightDir, sunCol: U.sunCol, sunI: U.sunI, ambCol: U.ambCol,
  },
  vertexShader: /* glsl */`
    varying vec3 vP; varying vec3 vN; varying vec3 vW;
    void main() {
      vP = position;
      vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
      vN = normalize(mat3(modelMatrix) * normal);
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: /* glsl */`
    uniform float open, glow, pupil, sunI;
    uniform vec3 lidCol, lightDir, sunCol, ambCol;
    varying vec3 vP; varying vec3 vN; varying vec3 vW;
    void main() {
      vec3 p = normalize(vP);
      vec3 N = normalize(vN);
      vec3 V = normalize(cameraPosition - vW);
      float ndl = max(dot(N, lightDir), 0.0);
      float lidLine = open * 0.82;
      float edge = abs(p.y) - lidLine * sqrt(max(0.0, 1.0 - pow(p.z / 0.98, 2.0)));
      vec3 col;
      if (edge > 0.0 || p.x < 0.15) {
        col = lidCol * (ambCol * 0.6 + sunCol * sunI * ndl * 0.32);
        col *= 0.7 + 0.3 * smoothstep(0.0, 0.08, edge);
      } else {
        float r = length(p.yz);
        vec3 iris = mix(vec3(2.6, 1.15, 0.22), vec3(0.9, 0.2, 0.02), smoothstep(0.0, 0.8, r));
        float ang = atan(p.y, p.z);
        iris *= 0.75 + 0.25 * sin(ang * 38.0 + r * 9.0);
        float wdt = pupil * sqrt(max(0.0, 1.0 - pow(p.y / 0.8, 2.0)));
        float slit = 1.0 - smoothstep(wdt * 0.65, wdt, abs(p.z));
        col = iris * (0.05 + glow) * (1.0 - slit);
        col += vec3(0.02, 0.005, 0.0) * slit;
        col *= smoothstep(0.0, 0.06, -edge);
        vec3 R = reflect(-lightDir, N);
        col += sunCol * pow(max(dot(R, V), 0.0), 80.0) * sunI * 0.8;
      }
      gl_FragColor = vec4(col, 1.0);
    }`,
});
const eyeGeo = new THREE.SphereGeometry(1, 32, 24);
const eyes = [];
for (const sgn of [1, -1]) {
  const e = new THREE.Mesh(eyeGeo, eyeMat);
  e.position.set(0.395 * sgn, 0.17, 0.55);
  e.scale.set(0.12 * sgn, 0.12, 0.12);
  e.rotation.y = -0.38 * sgn;
  head.add(e); eyes.push(e);
}

// ── 다리 ──
const LEG_DEF = [
  { s: 0.31, sgn: 1, front: true }, { s: 0.31, sgn: -1, front: true },
  { s: 0.53, sgn: 1, front: false }, { s: 0.53, sgn: -1, front: false },
];
const LEG_POSES = {
  front: [[[0.35, -0.45, 0.82], [0.05, -0.2, 1]], [[0.18, -0.85, 0.45], [0, -0.9, -0.35]], [[0.25, -0.55, 0.8], [0, -0.9, -0.3]], [[0.3, -0.55, -0.75], [0.05, -0.12, -1]]],
  hind: [[[0.55, -0.35, 0.75], [0.1, -0.5, -0.86]], [[0.25, -0.4, 0.85], [0.05, -0.8, -0.6]], [[0.3, -0.25, 0.92], [0, -0.75, -0.65]], [[0.25, -0.45, -0.85], [0.05, 0.05, -1]]],
};
const legs = LEG_DEF.map((d) => {
  const l1 = d.front ? 1.5 : 1.9, l2 = d.front ? 1.4 : 1.6, r = d.front ? 0.38 : 0.52;
  return {
    ...d, l1, l2,
    thigh: seg(r, r * 0.66, skinMat, 12), shin: seg(r * 0.62, r * 0.45, skinMat, 10),
    knee: ball(r * 0.62, skinMat), foot: ball(r * 0.5, skinMat), hip: ball(r * 1.05, skinMat),
    claws: [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.06, 1, 6), clawMat); m.castShadow = true; dragon.add(m); return m; }),
  };
});
function blendDir(list, w, k, out) {
  out.set(0, 0, 0);
  for (let p = 0; p < 4; p++) out.x += list[p][k][0] * w[p], out.y += list[p][k][1] * w[p], out.z += list[p][k][2] * w[p];
  return out.normalize();
}
function updateLegs(w) {
  const d1 = new V3(), d2 = new V3(), hip = new V3(), knee = new V3(), foot = new V3(), v = new V3(), tip = new V3();
  for (const L of legs) {
    const i = Math.round(L.s * (N - 1));
    const sd = SD[i], nr = NR[i], tg = T[i], sg = L.sgn;
    const toBody = (a, out) => out.copy(sd).multiplyScalar(a.x * sg).addScaledVector(nr, a.y).addScaledVector(tg, a.z);
    hip.copy(P[i]).addScaledVector(sd, RX[i] * 0.62 * sg).addScaledVector(nr, -RY[i] * 0.3);
    const list = L.front ? LEG_POSES.front : LEG_POSES.hind;
    toBody(blendDir(list, w, 0, v), d1); knee.copy(hip).addScaledVector(d1, L.l1);
    toBody(blendDir(list, w, 1, v), d2); foot.copy(knee).addScaledVector(d2, L.l2);
    placeSeg(L.thigh, hip, knee); placeSeg(L.shin, knee, foot);
    L.knee.position.copy(knee); L.foot.position.copy(foot); L.hip.position.copy(hip);
    for (let c = 0; c < 3; c++) {
      v.copy(tg).multiplyScalar(0.8).addScaledVector(nr, -0.45).addScaledVector(sd, (c - 1) * 0.35 * sg).normalize();
      tip.copy(foot).addScaledVector(v, 0.42);
      const base = new V3().copy(foot).addScaledVector(v, 0.12).addScaledVector(sd, (c - 1) * 0.08);
      placeSeg(L.claws[c], base, tip);
    }
  }
}

// ── 날개 ──
const HUM = [new V3(0.5, 0.05, -0.86).normalize(), new V3(0.75, 0.45, -0.2).normalize()];
const FORE = [new V3(0.28, 0.02, 0.96).normalize(), new V3(0.8, 0.25, 0.45).normalize()];
const FING_F = [new V3(0.32, -0.2, -0.92), new V3(0.3, -0.27, -0.91), new V3(0.27, -0.34, -0.9), new V3(0.24, -0.4, -0.88)].map((v) => v.normalize());
const FING_S = [10, 40, 72, 105].map((a, k) => new V3(Math.cos(deg(a)), [0.12, -0.02, -0.06, -0.08][k], -Math.sin(deg(a))).normalize());
const FLEN = [6.4, 6.6, 5.8, 4.6];
const L_HUM = 2.8, L_FORE = 3.6;
const NU = 8, NV = 6, BNU = 8, BNV = 14;
const FP = (NU + 1) * (NV + 1), BP = (BNU + 1) * (BNV + 1);

const membraneMat = new THREE.ShaderMaterial({
  uniforms: {
    lightDir: U.lightDir, sunCol: U.sunCol, sunI: U.sunI, ambCol: U.ambCol, fogCol: U.fogCol, fogDensity: U.fogDensity,
    baseCol: { value: new THREE.Color(0.16, 0.035, 0.03) }, glowCol: { value: new THREE.Color(1.0, 0.26, 0.07) }, spread: { value: 0 },
  },
  vertexShader: /* glsl */`
    varying vec3 vN; varying vec3 vW; varying vec2 vUv;
    void main() {
      vUv = uv;
      vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
      vN = normalize(mat3(modelMatrix) * normal);
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: /* glsl */`
    uniform vec3 lightDir, sunCol, ambCol, fogCol, baseCol, glowCol;
    uniform float sunI, fogDensity, spread;
    varying vec3 vN; varying vec3 vW; varying vec2 vUv;
    void main() {
      vec3 V = normalize(cameraPosition - vW);
      vec3 N = normalize(vN);
      if (dot(N, V) < 0.0) N = -N;
      float diff = max(dot(N, lightDir), 0.0);
      float back = max(dot(-N, lightDir), 0.0);
      float scatter = pow(max(dot(-V, lightDir), 0.0), 4.0);
      float thin = pow(max(sin(3.14159 * vUv.y), 0.0), 0.6) * (0.5 + 0.5 * vUv.x);
      float f = abs(fract(vUv.y * 3.0 + 0.5) - 0.5);
      float vein = 1.0 - smoothstep(0.012, 0.05, f);
      float mottle = 0.75 + 0.25 * sin(vUv.x * 23.0 + sin(vUv.y * 17.0) * 2.0) * sin(vUv.y * 11.0 + vUv.x * 5.0);
      vec3 col = baseCol * mottle * (ambCol * 0.8 + sunCol * sunI * diff * 0.35);
      col += glowCol * sunCol * sunI * (back * 0.16 + scatter * 0.55) * thin * (1.0 - 0.8 * vein) * mottle * (0.2 + 0.8 * spread);
      col += baseCol * sunCol * sunI * pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.4;
      float dist = length(vW - cameraPosition);
      col = mix(col, fogCol, 1.0 - exp(-pow(fogDensity * dist, 2.0)));
      gl_FragColor = vec4(col, 1.0);
    }`,
  side: THREE.DoubleSide,
});

function makeWing(sgn) {
  const geo = new THREE.BufferGeometry();
  const total = 3 * FP + BP;
  const pos = new Float32Array(total * 3), uv = new Float32Array(total * 2), idx = [];
  const grid = (off, nu, nv, uvFn) => {
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const k = off + i * (nv + 1) + j; const [a, b] = uvFn(i / nu, j / nv); uv[k * 2] = a; uv[k * 2 + 1] = b;
      if (i < nu && j < nv) { const A = k, B = k + nv + 1; idx.push(A, B, A + 1, B, B + 1, A + 1); }
    }
  };
  for (let p = 0; p < 3; p++) grid(p * FP, NU, NV, (u, v) => [u, v]);
  grid(3 * FP, BNU, BNV, (i, j) => [j, i]);
  geo.setIndex(idx);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const mesh = new THREE.Mesh(geo, membraneMat);
  mesh.castShadow = true; mesh.frustumCulled = false;
  dragon.add(mesh);
  return {
    sgn, geo, pos, mesh,
    hum: seg(0.22, 0.16, skinMat), fore: seg(0.16, 0.1, skinMat),
    fingers: FLEN.map(() => seg(0.09, 0.022, skinMat, 7)),
    shoulderBall: ball(0.42, skinMat), elbow: ball(0.17, skinMat), wrist: ball(0.13, skinMat),
    thumb: (() => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.06, 1, 6), clawMat); dragon.add(m); return m; })(),
  };
}
const wings = [makeWing(1), makeWing(-1)];

function polySample(pts, cum, v, out) {
  const target = v * cum[cum.length - 1];
  for (let i = 1; i < pts.length; i++) {
    if (target <= cum[i] || i === pts.length - 1) {
      const seglen = cum[i] - cum[i - 1];
      const f = seglen > 1e-6 ? clamp((target - cum[i - 1]) / seglen, 0, 1) : 0;
      return out.lerpVectors(pts[i - 1], pts[i], f);
    }
  }
  return out.copy(pts[pts.length - 1]);
}
const cumOf = (pts) => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + pts[i].distanceTo(pts[i - 1])); return c; };
const rotZ = (v, a, out) => out.set(v.x * Math.cos(a) - v.y * Math.sin(a), v.x * Math.sin(a) + v.y * Math.cos(a), v.z);

function updateWing(W, spread, phi, lag, billow) {
  const i = ANCHOR, sg = W.sgn;
  const ox = new V3().copy(SD[i]).multiplyScalar(sg), oy = NR[i], oz = T[i];
  const o = new V3().copy(P[i]).addScaledVector(SD[i], RX[i] * 0.5 * sg).addScaledVector(NR[i], RY[i] * 0.72);
  const toD = (v, out = new V3()) => out.copy(o).addScaledVector(ox, v.x).addScaledVector(oy, v.y).addScaledVector(oz, v.z);
  const tmp = new V3(), tmp2 = new V3();
  const hum = new V3().lerpVectors(HUM[0], HUM[1], spread).normalize();
  const fore = new V3().lerpVectors(FORE[0], FORE[1], spread).normalize();
  const eL = rotZ(hum.multiplyScalar(L_HUM), phi, new V3());
  const wL = new V3().copy(eL).add(rotZ(fore.multiplyScalar(L_FORE), phi + lag * 0.3, tmp));
  const tipsL = FLEN.map((len, k) => {
    const d = new V3().lerpVectors(FING_F[k], FING_S[k], spread).normalize().multiplyScalar(len);
    return new V3().copy(wL).add(rotZ(d, phi + lag * (0.5 + k * 0.18), tmp2));
  });
  const S = toD(new V3()), E = toD(eL), Wr = toD(wL), tips = tipsL.map((t) => toD(t));
  placeSeg(W.hum, S, E); placeSeg(W.fore, E, Wr);
  tips.forEach((tp, k) => placeSeg(W.fingers[k], Wr, tp));
  W.shoulderBall.position.copy(S); W.elbow.position.copy(E); W.wrist.position.copy(Wr);
  const thumbDir = new V3().subVectors(Wr, E).normalize().addScaledVector(oy, 0.6).normalize();
  placeSeg(W.thumb, Wr, new V3().copy(Wr).addScaledVector(thumbDir, 0.45));

  const pos = W.pos, down = new V3().copy(oy).multiplyScalar(-1);
  const q = new V3(), dA = new V3(), dB = new V3(), dE = new V3();
  // 손가락 사이 막
  for (let p = 0; p < 3; p++) {
    dA.subVectors(tips[p], Wr); dB.subVectors(tips[p + 1], Wr);
    const scl = (dA.length() + dB.length()) * 0.5;
    for (let a = 0; a <= NU; a++) for (let b = 0; b <= NV; b++) {
      const u = a / NU, v = b / NV;
      dE.lerpVectors(dA, dB, v).multiplyScalar(1 - 0.2 * Math.sin(Math.PI * v));
      q.copy(Wr).addScaledVector(dE, u).addScaledVector(down, billow * scl * 0.07 * Math.sin(Math.PI * v) * Math.sin(Math.PI * u));
      const k = p * FP + a * (NV + 1) + b;
      pos[k * 3] = q.x; pos[k * 3 + 1] = q.y; pos[k * 3 + 2] = q.z;
    }
  }
  // 팔과 몸통 사이 막
  const arm = [S, E, Wr, tips[3]];
  const bodyPts = [];
  const iEnd = Math.round(0.6 * (N - 1));
  for (let k = 0; k <= 5; k++) {
    const ii = Math.round(lerp(ANCHOR, iEnd, k / 5));
    bodyPts.push(new V3().copy(P[ii]).addScaledVector(SD[ii], RX[ii] * 0.55 * sg).addScaledVector(NR[ii], RY[ii] * 0.55));
  }
  bodyPts[0].copy(S);
  const cA = cumOf(arm), cB = cumOf(bodyPts);
  const pa = new V3(), pb = new V3();
  for (let a = 0; a <= BNU; a++) for (let b = 0; b <= BNV; b++) {
    const u = a / BNU, v = b / BNV;
    polySample(arm, cA, v, pa); polySample(bodyPts, cB, v, pb);
    q.lerpVectors(pb, pa, u);
    const sc = pa.distanceTo(pb);
    q.addScaledVector(down, billow * sc * 0.08 * Math.sin(Math.PI * u) * Math.sin(Math.PI * Math.min(v * 1.3, 1)));
    const k = 3 * FP + a * (BNV + 1) + b;
    pos[k * 3] = q.x; pos[k * 3 + 1] = q.y; pos[k * 3 + 2] = q.z;
  }
  W.geo.attributes.position.needsUpdate = true;
  W.geo.computeVertexNormals();
}

// ───────────────────────── 파티클 ─────────────────────────
const ptScale = { value: 500 };
const ptVert = /* glsl */`
  attribute float aAlpha; attribute float aSize;
  uniform float uScale; varying float vA;
  void main() {
    vA = aAlpha;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aAlpha <= 0.001 ? 0.0 : clamp(aSize * uScale / max(-mv.z, 0.1), 0.0, 256.0);
  }`;
const ptFrag = /* glsl */`
  uniform vec3 uColor; uniform float uSoft; varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float a = pow(clamp(1.0 - d, 0.0, 1.0), uSoft);
    gl_FragColor = vec4(uColor, a * vA);
  }`;
function makePoints(n, color, additive, soft) {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3), alpha = new Float32Array(n), size = new Float32Array(n);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('aAlpha', new THREE.BufferAttribute(alpha, 1).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('aSize', new THREE.BufferAttribute(size, 1).setUsage(THREE.DynamicDrawUsage));
  const m = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(...color) }, uScale: ptScale, uSoft: { value: soft } },
    vertexShader: ptVert, fragmentShader: ptFrag, transparent: true, depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 30; scene.add(pts);
  return { n, pos, alpha, size, g, m, data: [] };
}
const flush = (S) => { S.g.attributes.position.needsUpdate = true; S.g.attributes.aAlpha.needsUpdate = true; S.g.attributes.aSize.needsUpdate = true; };

const rndP = mulberry32(777);
// 1) 깨어나며 떨어지는 눈/먼지
const dust = makePoints(380, [0.9, 0.8, 0.72], false, 1.6);
for (let i = 0; i < dust.n; i++) {
  const a = rndP() * TAU, r = Math.sqrt(rndP()) * 7;
  dust.data.push({ t0: 8.8 + rndP() * 3.8, life: 2.2 + rndP() * 2, o: new V3(G.x + Math.cos(a) * r, PH + 0.4 + rndP() * 3, G.z + Math.sin(a) * r), v: new V3((rndP() - 0.5) * 1.3, 0.4 + rndP() * 1.2, (rndP() - 0.5) * 1.3), s: 0.12 + rndP() * 0.25 });
}
// 2) 도약 순간 폭발하는 눈보라
const burst = makePoints(520, [0.95, 0.88, 0.8], false, 1.3);
for (let i = 0; i < burst.n; i++) {
  const a = rndP() * TAU, r = 1.0 + rndP() * 4.5;
  const dir = new V3(Math.cos(a), 0, Math.sin(a));
  burst.data.push({ t0: T_LAUNCH - 0.05 + Math.pow(rndP(), 2) * 0.9, life: 2.4 + rndP() * 1.8, o: new V3(ROOT_CROUCH.x + dir.x * r, PH + 0.2, ROOT_CROUCH.z + dir.z * r), v: dir.multiplyScalar(3 + rndP() * 7).setY(0.6 + rndP() * 3.2), s: 0.5 + rndP() * 0.9 });
}
// 3) 비늘 틈에서 피어오르는 불씨
const embers = makePoints(240, [3.2, 1.2, 0.3], true, 2.0);
for (let i = 0; i < embers.n; i++) {
  embers.data.push({ t0: 8.0 + rndP() * 9.5, life: 1.8 + rndP() * 2.2, off: new V3((rndP() - 0.5) * 7, rndP() * 3, (rndP() - 0.5) * 7), vy: 0.7 + rndP() * 1.2, ph: rndP() * TAU, s: 0.1 + rndP() * 0.15 });
}
// 4) 콧김
const steam = makePoints(150, [0.85, 0.82, 0.8], false, 1.8);
for (let i = 0; i < steam.n; i++) {
  const burstIdx = i % 2;
  steam.data.push({ t0: (burstIdx ? 8.05 : 7.55) + rndP() * 0.35, life: 0.9 + rndP() * 0.6, side: i % 4 < 2 ? 0 : 1, sp: new V3(rndP() - 0.5, rndP() - 0.5, rndP() - 0.5), s: 0.08 + rndP() * 0.08 });
}
// 5) 햇살 속 반짝이는 얼음 결정
const glitter = makePoints(380, [1.6, 1.3, 0.9], true, 2.5);
for (let i = 0; i < glitter.n; i++) glitter.data.push({ b: new V3((rndP() - 0.5) * 70, rndP() * 26, (rndP() - 0.5) * 70), ph: rndP() * TAU, sp: 0.5 + rndP() });

function updateParticles(t) {
  const q = new V3();
  for (let i = 0; i < dust.n; i++) {
    const d = dust.data[i], age = t - d.t0;
    if (age < 0 || age > d.life) { dust.alpha[i] = 0; continue; }
    q.copy(d.o).addScaledVector(d.v, age).addScaledVector(F, -0.6 * age); q.y -= 0.2 * age * age;
    dust.pos.set([q.x, q.y, q.z], i * 3);
    dust.alpha[i] = Math.sin(Math.PI * age / d.life) * 0.3; dust.size[i] = d.s * (1 + age * 0.6);
  }
  for (let i = 0; i < burst.n; i++) {
    const d = burst.data[i], age = t - d.t0;
    if (age < 0 || age > d.life) { burst.alpha[i] = 0; continue; }
    const k = 1.4, e = (1 - Math.exp(-k * age)) / k;
    q.copy(d.o).addScaledVector(d.v, e); q.y -= 0.35 * age * age;
    burst.pos.set([q.x, q.y, q.z], i * 3);
    burst.alpha[i] = Math.pow(1 - age / d.life, 1.6) * smoothstep(0, 0.08, age) * 0.32; burst.size[i] = d.s * (1 + age * 0.9);
  }
  const root = new V3();
  for (let i = 0; i < embers.n; i++) {
    const d = embers.data[i], age = t - d.t0;
    if (age < 0 || age > d.life) { embers.alpha[i] = 0; continue; }
    dragonRoot(d.t0, root);
    q.copy(root).add(d.off);
    q.y += d.vy * age; q.x += Math.sin(age * 2 + d.ph) * 0.5; q.z += Math.cos(age * 1.7 + d.ph) * 0.5;
    embers.pos.set([q.x, q.y, q.z], i * 3);
    embers.alpha[i] = Math.sin(Math.PI * age / d.life) * (0.6 + 0.4 * Math.sin(t * 13 + d.ph)); embers.size[i] = d.s;
  }
  const nw = [new V3(), new V3()];
  nostrilMarks[0].getWorldPosition(nw[0]); nostrilMarks[1].getWorldPosition(nw[1]);
  const hf = new V3(), hx = new V3(), hy = new V3();
  headGroup.matrixWorld.extractBasis(hx, hy, hf);
  for (let i = 0; i < steam.n; i++) {
    const d = steam.data[i], age = t - d.t0;
    if (age < 0 || age > d.life) { steam.alpha[i] = 0; continue; }
    q.copy(nw[d.side]).addScaledVector(hf, age * 1.4).addScaledVector(d.sp, age * 0.6).addScaledVector(UP, age * 0.25);
    steam.pos.set([q.x, q.y, q.z], i * 3);
    steam.alpha[i] = 0.32 * Math.pow(1 - age / d.life, 1.5) * smoothstep(0, 0.06, age); steam.size[i] = d.s * (1 + age * 6);
  }
  const sunVis = smoothstep(-1.5, 2, sunElevDeg(t));
  for (let i = 0; i < glitter.n; i++) {
    const d = glitter.data[i];
    let x = d.b.x + t * 0.8 * d.sp, z = d.b.z - t * 0.3, y = d.b.y + Math.sin(t * 0.7 + d.ph) * 0.6;
    x = ((x + 35) % 70 + 70) % 70 - 35;
    glitter.pos.set([G.x + x, PH + 1 + y, G.z + z], i * 3);
    glitter.alpha[i] = sunVis * Math.pow(0.5 + 0.5 * Math.sin(t * 4 * d.sp + d.ph * 3), 6) * 0.9; glitter.size[i] = 0.09;
  }
  [dust, burst, embers, steam, glitter].forEach(flush);
}

// ───────────────────────── 용 업데이트 ─────────────────────────
const dState = { root: new V3() };
function updateDragon(t) {
  const w = poseWeights(t);
  const breath = 0.03 * Math.sin(t * 1.25) * w[0] + 0.02 * Math.sin(t * 2.0) * w[1];
  computeSpine(w, t, breath);
  updateTube(); updateSpikes(); updateLegs(w);

  // 루트 위치/방향
  const root = dragonRoot(t, dState.root);
  dragon.position.copy(root);
  let yaw = 0; for (let p = 0; p < 4; p++) yaw += YAW[p] * w[p];
  let pitch = 0, roll = 0;
  if (t >= T_LAUNCH) {
    const u = t - T_LAUNCH;
    const vf = 2 + 6.4 * u, vy = 7 - 0.9 * u;
    pitch = smoothstep(0, 0.7, u) * Math.min(0.95, Math.atan2(vy, vf));
    roll = 0.14 * Math.sin(u * 1.2) * smoothstep(1.5, 3, u);
    yaw += 0.08 * Math.sin(u * 0.8) * smoothstep(1.5, 3, u);
  }
  pitch -= 0.06 * w[2]; // 웅크릴 때 앞으로 숙임
  dragon.rotation.set(-pitch, yaw, roll);

  // 꼬리 칼날
  const tip = P[N - 1], tdir = new V3().subVectors(P[N - 1], P[N - 3]).normalize();
  tailBlade.position.copy(tip).addScaledVector(tdir, -0.15);
  tailBlade.quaternion.setFromUnitVectors(YAXIS, tdir);

  // 머리
  const hp = [0.15, 0.2, -0.1, 0.3].reduce((a, v, k) => a + v * w[k], 0) + 0.03 * Math.sin(t * 1.3) * w[0];
  const hyaw = 0.12 * Math.sin(t * 0.8) * w[1];
  const m = new THREE.Matrix4().makeBasis(SD[0], NR[0], T[0]);
  headGroup.quaternion.setFromRotationMatrix(m);
  headGroup.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(hp, hyaw, 0, 'YXZ')));
  headGroup.position.copy(P[0]).addScaledVector(T[0], -0.05);

  // 턱 (포효)
  const roar = kf(t, [[0, 0], [12.25, 0], [12.55, 1], [13.0, 1], [13.35, 0]]);
  const snort = kf(t, [[0, 0], [7.45, 0], [7.6, 1], [7.9, 0], [8.0, 0], [8.1, 1], [8.4, 0]]);
  jawPivot.rotation.x = roar * 0.6 + snort * 0.04 + (t > T_LAUNCH ? 0.08 : 0);
  const mg = roar * 3.5 + (t > T_LAUNCH ? 0.6 : 0);
  mouthGlowMat.color.setRGB(1.0 * mg, 0.38 * mg, 0.08 * mg);
  mouthLight.intensity = roar * 25;

  // 눈
  eyeMat.uniforms.open.value = kf(t, [[0, 0], [6.0, 0], [6.35, 0.35], [6.6, 0.35], [6.8, 0.04], [7.0, 0.04], [7.5, 1.0], [16.9, 1.0], [17.0, 0.1], [17.15, 1.0]]);
  eyeMat.uniforms.pupil.value = kf(t, [[0, 0.5], [7.0, 0.5], [8.2, 0.1], [12.4, 0.1], [12.6, 0.06]]);
  eyeMat.uniforms.glow.value = kf(t, [[0, 0], [6.0, 0.25], [7.5, 1.0], [12.4, 1.0], [12.7, 1.7], [13.4, 1.1]]);

  // 비늘 틈 발광
  const crack = kf(t, [[0, 0], [7.4, 0], [10.5, 1], [12.4, 1], [12.7, 1.8], [13.6, 1.1]]);
  bodyMat.emissiveIntensity = skinMat.emissiveIntensity = crack * (0.9 + 0.25 * Math.sin(t * 3.1)) * 1.4;

  // 날개
  let spread = ramp(9.8, 12.1, t);
  spread += 0.04 * Math.sin((t - 9.8) * 10) * spread * (1 - spread) * 4;
  let phi = -0.1 * (1 - spread) + spread * (0.15 + 0.22 * Math.sin(Math.PI * clamp((t - 9.8) / 2.3, 0, 1))) + 0.04 * Math.sin(t * 1.4) * spread;
  let lag = 0;
  const cr = ramp(13.4, T_LAUNCH, t);
  phi = lerp(phi, 0.95, cr);
  if (t >= T_LAUNCH) {
    const u = t - T_LAUNCH, om = TAU / 1.15;
    const A = lerp(0.8, 0.5, smoothstep(2.5, 5, u));
    phi = 0.15 + A * Math.cos(om * u);
    lag = 0.4 * Math.sin(om * u) * (A / 0.8);
  }
  const billow = spread * (0.6 + (t >= T_LAUNCH ? 0.6 * Math.max(0, Math.sin(TAU / 1.15 * (t - T_LAUNCH))) : 0));
  membraneMat.uniforms.spread.value = clamp(spread, 0, 1);
  for (const W of wings) updateWing(W, spread, phi, lag, billow);
  dragon.updateMatrixWorld(true);
}

// ───────────────────────── 카메라 연출 ─────────────────────────
const camPos = new V3(), camLook = new V3();
function shake(t, amp, out) {
  out.x += amp * (Math.sin(t * 37.1) * 0.6 + Math.sin(t * 23.7 + 1.3) * 0.4);
  out.y += amp * (Math.sin(t * 41.3 + 0.7) * 0.6 + Math.sin(t * 19.1) * 0.4);
  out.z += amp * Math.sin(t * 29.9 + 2.1) * 0.5;
}
function updateCamera(t) {
  const a = new V3(), b = new V3();
  let fov = 35;
  if (t < 5.0) { // S1: 여명, 봉우리 원경
    const u = easeInOut(t / 5.0) * 0.85 + (t / 5.0) * 0.15;
    camPos.lerpVectors(stage(-22, 10, -76, a), stage(-15, 7.5, -50, b), u);
    camLook.copy(stage(0, 4.5 + u * 0.5, 0, a));
    fov = 30;
  } else if (t < 8.6) { // S2: 눈 클로즈업
    const u = (t - 5.0) / 3.6;
    const eye = new V3(); eyes[1].getWorldPosition(eye);
    const hx = new V3(), hy = new V3(), hz = new V3();
    headGroup.matrixWorld.extractBasis(hx, hy, hz);
    const dist = lerp(2.1, 1.25, easeInOut(u));
    camPos.copy(eye).addScaledVector(hx, -2.3 * dist).addScaledVector(hz, 2.6 * dist).addScaledVector(hy, 0.55 * dist + 0.1);
    camLook.copy(eye).addScaledVector(hz, 0.35 - 0.2 * u).addScaledVector(hx, 0.05);
    fov = lerp(32, 27, u);
  } else if (t < 10.6) { // S3a: 정면 로우앵글, 고개를 듦
    const u = (t - 8.6) / 2.0;
    camPos.lerpVectors(stage(7.5, 1.6, 13.5, a), stage(6, 1.3, 11.5, b), easeInOut(u));
    const hp = new V3(); headGroup.getWorldPosition(hp);
    camLook.copy(P[ANCHOR]).applyMatrix4(dragon.matrixWorld).lerp(hp, 0.6);
    fov = 40;
  } else if (t < 13.4) { // S3b: 후측면, 해를 등진 날개
    const u = (t - 10.6) / 2.8;
    camPos.lerpVectors(stage(-12.5, 1.2, -15.5, a), stage(-10, 2.4, -13, b), easeInOut(u));
    camLook.copy(stage(0.5, 4.6 + u * 0.6, 2, a));
    fov = 46;
    shake(t, 0.06 * kf(t, [[12.3, 0], [12.6, 1], [13.1, 1], [13.4, 0]]), camPos);
  } else if (t < 16.2) { // S4: 측면, 도약
    const u = (t - 13.4) / 2.8;
    camPos.lerpVectors(stage(17, 1.1, -4, a), stage(19, 4, 1, b), easeInOut(u));
    const r = dragonRoot(Math.max(13.4, t - 0.12), new V3());
    camLook.copy(r).addScaledVector(UP, 1.0);
    fov = 50;
    shake(t, 0.12 * kf(t, [[14.2, 0], [14.35, 1], [15.2, 0]]), camPos);
  } else { // S5: 해를 향해 비상
    const u = (t - 16.2) / 3.8;
    camPos.lerpVectors(stage(-9, 2.2, -36, a), stage(-6, 4.5, -31, b), easeInOut(u));
    const r = dragonRoot(t, new V3());
    const toR = r.clone().sub(camPos);
    const sunP = camPos.clone().addScaledVector(U.sunDir.value, toR.length());
    camLook.copy(r).lerp(sunP, 0.4);
    camLook.y -= toR.length() * 0.05;
    fov = lerp(40, 34, u);
  }
  const gy = groundY(camPos.x, camPos.z);
  if (Math.abs(camPos.x) < 115 && Math.abs(camPos.z) < 115) camPos.y = Math.max(camPos.y, gy + 0.8);
  camera.position.copy(camPos);
  camera.lookAt(camLook);
  if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
}

// ───────────────────────── 환경 업데이트 ─────────────────────────
const tmpC = new THREE.Color();
const setC = (c, arr) => c.setRGB(arr[0], arr[1], arr[2]);
function updateEnvironment(t) {
  const e = sunElevDeg(t);
  sunDirAt(t, U.sunDir.value);
  const le = deg(Math.max(e, -2) + 12);
  U.lightDir.value.copy(F).multiplyScalar(Math.cos(le)).addScaledVector(UP, Math.sin(le)).applyAxisAngle(UP, 0.12).normalize();
  setC(U.sunCol.value, kf(t, PAL.sunCol));
  U.sunI.value = 0.35 + 3.9 * smoothstep(-2.0, 1.5, e);
  const zen = kf(t, PAL.zenith), hor = kf(t, PAL.horizon);
  setC(U.zenith.value, zen); setC(U.horizon.value, hor);
  U.glow.value = kf(t, PAL.glow);
  U.band.value = kf(t, [[0, 1], [9, 0.85], [20, 0.45]]);
  skyMat.uniforms.stars.value = kf(t, PAL.stars);
  U.time.value = t;
  const sc = kf(t, PAL.sunCol), gl = U.glow.value * 0.3;
  U.fogCol.value.setRGB((hor[0] + sc[0] * gl) * 0.85, (hor[1] + sc[1] * gl) * 0.85, (hor[2] + sc[2] * gl) * 0.88);
  scene.fog.color.copy(U.fogCol.value);
  setC(cloudShared.shadeCol.value, kf(t, PAL.cloudShade));
  setC(cloudShared.litCol.value, kf(t, PAL.cloudLit));
  U.ambCol.value.setRGB(zen[0] * 2 + 0.06, zen[1] * 2 + 0.05, zen[2] * 1.6 + 0.07);

  sunLight.color.copy(U.sunCol.value);
  sunLight.intensity = U.sunI.value;
  const focus = t >= T_LAUNCH ? dState.root : G;
  sunLight.target.position.copy(focus);
  sunLight.position.copy(focus).addScaledVector(U.lightDir.value, 110);
  hemi.intensity = kf(t, PAL.hemi);
  hemi.color.setRGB(zen[0] * 3 + 0.15, zen[1] * 3 + 0.15, zen[2] * 2 + 0.25);
  hemi.groundColor.setRGB(hor[0] * 0.25, hor[1] * 0.2, hor[2] * 0.2);
  renderer.toneMappingExposure = kf(t, PAL.exposure);

  const lit = kf(t, PAL.cloudLit);
  for (const s of wisps) {
    s.position.copy(s.userData.base).addScaledVector(RT, t * s.userData.speed);
    s.material.color.setRGB(lit[0] * 0.8, lit[1] * 0.8, lit[2] * 0.85);
  }
  dust.m.uniforms.uColor.value.setRGB(0.25 + lit[0] * 0.6, 0.25 + lit[1] * 0.6, 0.28 + lit[2] * 0.6);
  burst.m.uniforms.uColor.value.setRGB(0.3 + lit[0] * 0.7, 0.3 + lit[1] * 0.7, 0.33 + lit[2] * 0.7);
}

// ───────────────────────── 후처리 ─────────────────────────
const rt = new THREE.WebGLRenderTarget(16, 9, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const quadVert = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const godRays = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, sunPos: { value: new THREE.Vector2(0.5, 0.5) }, intensity: { value: 0 } },
  vertexShader: quadVert,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform vec2 sunPos; uniform float intensity; varying vec2 vUv;
    void main() {
      vec3 base = texture2D(tDiffuse, vUv).rgb;
      if (intensity < 0.001) { gl_FragColor = vec4(base, 1.0); return; }
      vec2 delta = (vUv - sunPos) * (0.92 / 56.0);
      vec2 c = vUv; float decay = 1.0; vec3 acc = vec3(0.0);
      for (int i = 0; i < 56; i++) {
        c -= delta;
        vec3 s = texture2D(tDiffuse, c).rgb;
        float l = dot(s, vec3(0.2126, 0.7152, 0.0722));
        acc += min(s, vec3(8.0)) * smoothstep(4.0, 10.0, l) * decay;
        decay *= 0.962;
      }
      float D = length((vUv - sunPos) * vec2(1.7778, 1.0));
      gl_FragColor = vec4(base + acc / 56.0 * intensity * exp(-D * 2.2), 1.0);
    }`,
});
composer.addPass(godRays);
const bloom = new UnrealBloomPass(new THREE.Vector2(16, 9), 0.4, 0.12, 2.0);
composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, fade: { value: 1 }, time: { value: 0 }, res: { value: new THREE.Vector2(1920, 1080) } },
  vertexShader: quadVert,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform float fade, time; uniform vec2 res; varying vec2 vUv;
    void main() {
      vec2 q = vUv - 0.5;
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      // 약한 색수차
      float ca = dot(q, q) * 0.004;
      c.r = texture2D(tDiffuse, vUv + q * ca * 2.0).r;
      c.b = texture2D(tDiffuse, vUv - q * ca * 2.0).b;
      float l = dot(c, vec3(0.299, 0.587, 0.114));
      c = mix(c, c * vec3(0.9, 0.98, 1.1), (1.0 - l) * 0.3);
      c = mix(c, c * vec3(1.06, 1.0, 0.9), l * 0.25);
      c = (c - 0.5) * 1.05 + 0.5;
      float v = 1.0 - dot(q * vec2(1.0, 0.85), q) * 1.25;
      c *= clamp(v, 0.0, 1.0);
      float g = fract(sin(dot(floor(vUv * res) + fract(time * 7.13) * 91.7, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
      c += g * 0.03;
      gl_FragColor = vec4(max(c, 0.0) * fade, 1.0);
    }`,
});
composer.addPass(grade);

function updatePost(t) {
  // 화면상 태양 위치 → 빛내림 세기
  const sp = camera.position.clone().addScaledVector(U.sunDir.value, 1000).project(camera);
  const inFront = sp.z < 1;
  const sx = sp.x * 0.5 + 0.5, sy = sp.y * 0.5 + 0.5;
  godRays.uniforms.sunPos.value.set(sx, sy);
  const off = Math.max(Math.abs(sp.x), Math.abs(sp.y));
  godRays.uniforms.intensity.value = inFront ? 1.2 * (1 - smoothstep(1.0, 1.8, off)) * smoothstep(-2.5, 0.5, sunElevDeg(t)) : 0;
  grade.uniforms.fade.value = smoothstep(0, 0.9, t) * (1 - smoothstep(19.3, 20, t));
  grade.uniforms.time.value = t;
}

// ───────────────────────── 자막 ─────────────────────────
function updateText(t) {
  const c = smoothstep(0.9, 1.8, t) * (1 - smoothstep(3.9, 4.7, t));
  capEl.style.opacity = c.toFixed(3);
  capEl.style.transform = `translateY(${((1 - c) * 0.6).toFixed(3)}em)`;
  const ti = smoothstep(16.8, 17.9, t) * (1 - smoothstep(19.0, 19.6, t));
  titleEl.style.opacity = ti.toFixed(3);
  titleEl.style.letterSpacing = `${(0.02 + (t - 16.8) * 0.01).toFixed(3)}em`;
}

// ───────────────────────── 크기 / 루프 ─────────────────────────
function resize() {
  const W = window.innerWidth, H = window.innerHeight;
  let w = W, h = (W * 9) / 16;
  if (h > H) { h = H; w = (H * 16) / 9; }
  w = Math.floor(w); h = Math.floor(h);
  frameEl.style.width = w + 'px'; frameEl.style.height = h + 'px';
  frameEl.style.setProperty('--u', (h / 100).toFixed(2) + 'px');
  let pr = Math.min(window.devicePixelRatio || 1, 1.25);
  if (w * pr > 2200) pr = 2200 / w;
  renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
  composer.setPixelRatio(pr); composer.setSize(w, h);
  grade.uniforms.res.value.set(w * pr, h * pr);
  camera.aspect = 16 / 9; camera.updateProjectionMatrix();
  ptScale.value = (h * pr) / (2 * Math.tan(deg(camera.fov) / 2));
}
window.addEventListener('resize', resize);
resize();

const timer = new THREE.Timer();
timer.connect(document);
function frame(ts) {
  timer.update(ts);
  const t = FIXED_T !== null ? FIXED_T : timer.getElapsed() % DURATION;
  updateEnvironment(t);
  updateDragon(t);
  updateCamera(t);
  ptScale.value = (renderer.getDrawingBufferSize(new THREE.Vector2()).y) / (2 * Math.tan(deg(camera.fov) / 2));
  camera.updateMatrixWorld();
  sky.position.copy(camera.position);
  updateParticles(t);
  updatePost(t);
  updateText(t);
  composer.render();
}
renderer.setAnimationLoop(frame);
