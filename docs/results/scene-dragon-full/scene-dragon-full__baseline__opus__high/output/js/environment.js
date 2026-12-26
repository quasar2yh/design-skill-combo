import * as THREE from 'three';
import { G, NOISE_GLSL, ATMO_GLSL } from './shaders.js';
import { clamp, smoothstep, lerp, fbm2, fbm3, rng, easeOutCubic } from './util.js';
import { makeRockNormal, makePuffAtlas, makeFrostTextures } from './textures.js';

export const CLOUD_TOP = -22;
export const SUN_AZ = new THREE.Vector3(-0.42, 0, -1).normalize(); // 해가 뜨는 수평 방향

// ---------------------------------------------------------------------------
// 용이 잠든 산봉우리
// ---------------------------------------------------------------------------
export function peakEdge(a) {
  return 7.4 + 1.0 * Math.sin(a * 3 + 1) + 0.6 * Math.sin(a * 5 + 2) + 0.35 * Math.sin(a * 11 + 0.3);
}
export function peakHeight(x, z) {
  const r = Math.hypot(x, z);
  const a = Math.atan2(z, x);
  const edge = peakEdge(a);
  let y = -0.006 * r * r + 0.16 * (fbm2(x * 0.45 + 10, z * 0.45, 3, 2) - 0.5);
  const d = r - edge;
  const k = 2.6;
  const sp = Math.log1p(Math.exp(Math.min(k * d, 60))) / k;
  y -= sp * 3.4 + Math.max(d, 0) ** 2 * 0.006;
  const cr = smoothstep(edge - 0.3, edge + 5, r);
  // 능선(버트레스)과 바위 턱
  const rid = 1 - Math.abs(fbm2(Math.cos(a) * 3 + 5, Math.sin(a) * 3 + r * 0.04, 4, 6) * 2 - 1);
  y += cr * ((fbm2(x * 0.08, z * 0.08, 4, 5) - 0.5) * 12 + (rid - 0.5) * 7 + (fbm2(x * 0.35, z * 0.35, 3, 8) - 0.5) * 3.5);
  y += cr * Math.round((fbm2(x * 0.15, z * 0.15, 2, 9) * 6)) * 0.9; // 층리 계단
  return y;
}
/** 평탄부(용이 눕는 곳)의 지면 높이 — 바위 작은 요철만 */
export function groundY(x, z) {
  return peakHeight(x, z);
}

function buildPeak(rockNormal) {
  const NR = 120, NA = 180, RMAX = 150;
  const pos = [], col = [], uv = [], idx = [];
  const c = new THREE.Color();
  for (let i = 0; i <= NR; i++) {
    const r = RMAX * Math.pow(i / NR, 1.8);
    for (let j = 0; j <= NA; j++) {
      const a = (j / NA) * Math.PI * 2;
      let x = Math.cos(a) * r, z = Math.sin(a) * r;
      const y = peakHeight(x, z);
      const edge = peakEdge(a);
      const cr = smoothstep(edge, edge + 8, r);
      const ox = (fbm3(x * 0.1, y * 0.1, z * 0.1, 3, 4) - 0.5) * 6.0 + (fbm3(x * 0.4, y * 0.4, z * 0.4, 2, 14) - 0.5) * 1.6;
      const oz = (fbm3(x * 0.1 + 7, y * 0.1, z * 0.1, 3, 4) - 0.5) * 6.0 + (fbm3(x * 0.4 + 3, y * 0.4, z * 0.4, 2, 15) - 0.5) * 1.6;
      x += ox * cr; z += oz * cr;
      pos.push(x, y, z);
      uv.push(x * 0.22 + y * 0.1, z * 0.22 - y * 0.1);
      col.push(0, 0, 0);
    }
  }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) {
    const a = i * (NA + 1) + j, b = a + NA + 1;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const n = g.attributes.normal;
  const colors = new Float32Array(pos.length);
  for (let k = 0; k < n.count; k++) {
    const x = pos[k * 3], y = pos[k * 3 + 1], z = pos[k * 3 + 2];
    const ny = n.getY(k);
    const nn = fbm2(x * 0.15, z * 0.15, 3, 12);
    const rock = 0.13 + 0.12 * fbm2(x * 0.5, z * 0.5 + y * 0.3, 3, 13) + 0.05 * Math.sin(y * 1.3 + nn * 4);
    c.setRGB(rock * 1.08, rock * 1.0, rock * 0.94, THREE.SRGBColorSpace);
    const frost = smoothstep(0.72, 0.92, ny) * smoothstep(-30, -4, y) * smoothstep(0.4, 0.62, nn + 0.12 * ny);
    const fc = new THREE.Color().setRGB(0.74, 0.79, 0.88, THREE.SRGBColorSpace);
    c.lerp(fc, frost * 0.9);
    colors[k * 3] = c.r; colors[k * 3 + 1] = c.g; colors[k * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const m = new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.88, metalness: 0.0,
    normalMap: rockNormal, normalScale: new THREE.Vector2(1.3, 1.3),
  });
  const mesh = new THREE.Mesh(g, m);
  mesh.receiveShadow = true;
  // 능선 위 들쭉날쭉한 바위 첨탑
  const rand = rng(4242);
  const rg = new THREE.IcosahedronGeometry(1, 2);
  const rp = rg.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < rp.count; i++) {
    v.fromBufferAttribute(rp, i);
    v.multiplyScalar(0.75 + 0.5 * fbm3(v.x * 1.3, v.y * 1.3, v.z * 1.3, 3, 71));
    rp.setXYZ(i, v.x, v.y, v.z);
  }
  rg.computeVertexNormals();
  const rm = new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(0.2, 0.19, 0.18, THREE.SRGBColorSpace), roughness: 0.92, flatShading: true, normalMap: rockNormal });
  const spires = new THREE.InstancedMesh(rg, rm, 70);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), e = new THREE.Euler();
  let k = 0;
  while (k < 70) {
    const a = rand() * Math.PI * 2;
    const ed = peakEdge(a);
    const r = ed + 0.3 + rand() * 9;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const s0 = (0.8 + rand() * 1.8) * (r < ed + 3 ? 0.45 : 1.0);
    const y = peakHeight(x, z) + s0 * 0.4;
    e.set((rand() - 0.5) * 0.5, rand() * 6.28, (rand() - 0.5) * 0.5);
    q.setFromEuler(e);
    sc.set(s0 * (0.6 + rand() * 0.5), s0 * (1.0 + rand() * 1.2), s0 * (0.6 + rand() * 0.5));
    m4.compose(v.set(x, y, z), q, sc);
    spires.setMatrixAt(k++, m4);
  }
  spires.castShadow = true; spires.receiveShadow = true;
  mesh.add(spires);
  return mesh;
}

// ---------------------------------------------------------------------------
// 해가 넘어오는 먼 산등성이(연봉)와 원경 봉우리들
// ---------------------------------------------------------------------------
const MASSIF_DIST = 950;
const E1 = new THREE.Vector3(-SUN_AZ.z, 0, SUN_AZ.x); // 능선 방향
export function massifHeight(u, v) {
  const ridge = 158 + 26 * Math.sin(u * 0.0042 + 0.4) + 34 * (fbm2(u * 0.006 + 3, 1.7, 4, 41) - 0.5)
    + 22 * Math.abs(fbm2(u * 0.02, 5.1, 3, 43) - 0.5);
  const taper = smoothstep(1000, 380, Math.abs(u));
  const prof = Math.exp(-Math.pow(v / (230 + 60 * fbm2(u * 0.004, 2, 2, 44)), 2));
  const detail = (fbm2(u * 0.012, v * 0.012, 4, 45) - 0.5) * 60 * prof;
  return (ridge * taper + 60) * prof - 70 + detail;
}
function buildMassif(rockNormal) {
  const NU = 220, NV = 70, UM = 1150, VM = 460;
  const pos = [], idx = [], col = [];
  const c = new THREE.Color();
  for (let i = 0; i <= NU; i++) {
    const u = -UM + (2 * UM * i) / NU;
    for (let j = 0; j <= NV; j++) {
      const v = -VM + (2 * VM * j) / NV;
      const h = massifHeight(u, v);
      const p = SUN_AZ.clone().multiplyScalar(MASSIF_DIST + v).addScaledVector(E1, u);
      pos.push(p.x, h, p.z);
      const snow = smoothstep(60, 140, h + 30 * (fbm2(u * 0.02, v * 0.02, 3, 46) - 0.5));
      c.setRGB(lerp(0.13, 0.62, snow), lerp(0.13, 0.66, snow), lerp(0.16, 0.76, snow), THREE.SRGBColorSpace);
      col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
    const a = i * (NV + 1) + j, b = a + NV + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
  return new THREE.Mesh(g, m);
}

/** 정상(0, 5, 0)에서 해 방위로 바라본 연봉 능선의 앙각(도) */
export function ridgeElevationDeg() {
  let best = -90;
  for (let v = -460; v <= 460; v += 2) {
    const h = massifHeight(0, v);
    const e = Math.atan2(h - 5, MASSIF_DIST + v) * 180 / Math.PI;
    if (e > best) best = e;
  }
  return best;
}

function buildDistantPeak(cx, cz, R, H, seed) {
  const NR = 36, NA = 64;
  const pos = [], idx = [], col = [];
  const c = new THREE.Color();
  for (let i = 0; i <= NR; i++) {
    const rr = i / NR;
    for (let j = 0; j <= NA; j++) {
      const a = (j / NA) * Math.PI * 2;
      const ridged = 1 - Math.abs(fbm2(Math.cos(a) * 2 + seed, Math.sin(a) * 2 + rr * 3, 4, seed) * 2 - 1);
      const r = rr * R * (0.8 + 0.4 * fbm2(a * 1.5, seed, 2, seed + 2));
      const h = H * Math.pow(1 - rr, 1.5) * (0.7 + 0.6 * ridged) - 60;
      pos.push(cx + Math.cos(a) * r, h, cz + Math.sin(a) * r);
      const snow = smoothstep(H * 0.35, H * 0.7, h + 60);
      c.setRGB(lerp(0.12, 0.6, snow), lerp(0.12, 0.64, snow), lerp(0.15, 0.74, snow), THREE.SRGBColorSpace);
      col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) {
    const a = i * (NA + 1) + j, b = a + NA + 1;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// ---------------------------------------------------------------------------
// 하늘
// ---------------------------------------------------------------------------
function buildSky() {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      ...G,
      uStarTime: { value: 0 },
      uStarI: { value: 1 },
      uSunDiskI: { value: 40 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main(){
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vDir = wp.xyz - cameraPosition;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      ${ATMO_GLSL}
      ${NOISE_GLSL}
      uniform float uStarTime; uniform float uStarI; uniform float uSunDiskI; uniform float uTime;
      varying vec3 vDir;
      vec3 stars(vec3 d){
        float sc = 230.0;
        vec3 p = d * sc;
        vec3 cell = floor(p);
        vec3 acc = vec3(0.0);
        for (int k = 0; k < 2; k++) {
          vec3 c = cell + (k == 0 ? vec3(0.0) : vec3(0.5));
          vec3 ci = floor(p - (k == 0 ? vec3(0.0) : vec3(0.5)));
          float h = hash13(ci + float(k) * 17.0);
          if (h > 0.986) {
            vec3 sp = ci + (k == 0 ? vec3(0.0) : vec3(0.5)) + vec3(hash13(ci + 1.7), hash13(ci + 3.1), hash13(ci + 5.3)) * 0.8 + 0.1;
            float dist = length(p - sp) / sc;
            float fadeT = 0.4 + hash13(ci + 9.1) * 7.4;    // 별마다 사라지는 시각
            float vis = 1.0 - smoothstep(fadeT - 0.35, fadeT + 0.35, uStarTime);
            float tw = 0.8 + 0.2 * sin(uTime * (2.0 + h * 40.0) + h * 300.0);
            float mag = pow(hash13(ci + 11.3), 3.0) * 7.0 + 0.6;
            vec3 tint = mix(vec3(0.75, 0.82, 1.0), vec3(1.0, 0.9, 0.75), hash13(ci + 13.7));
            acc += tint * mag * tw * vis * exp(-pow(dist / 0.00065, 2.0));
          }
        }
        return acc;
      }
      void main(){
        vec3 d = normalize(vDir);
        vec3 col = skyColor(d);
        col += stars(d) * uStarI * smoothstep(0.02, 0.25, d.y);
        float mu = dot(d, uSunDir);
        float r = 0.0095;
        float disk = smoothstep(cos(r * 1.25), cos(r), mu);
        col += uSunColor * disk * uSunDiskI;
        col += uSunColor * pow(max(mu, 0.0), 900.0) * uSunDiskI * 0.08;
        gl_FragColor = vec4(col, 1.0);
      }`,
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(15000, 48, 24), mat);
  mesh.renderOrder = -1000;
  mesh.frustumCulled = false;
  return mesh;
}

// ---------------------------------------------------------------------------
// 구름바다 바닥면 (불투명, 깊이 기록) — 천천히 흐르고, 소용돌이와 충격파 반응
// ---------------------------------------------------------------------------
function buildCloudSea() {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      ...G,
      uSwirl: { value: 0 },
      uShockR: { value: -100 },
      uShockAmp: { value: 0 },
      uPush: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      void main(){
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      ${ATMO_GLSL}
      ${NOISE_GLSL}
      uniform vec3 uCloudLit; uniform vec3 uCloudShade; uniform float uTimeA;
      uniform float uSwirl; uniform float uShockR; uniform float uShockAmp; uniform float uPush;
      varying vec3 vWorld;
      float field(vec2 p, float detail){
        float r = length(p);
        float ang = uSwirl * exp(-r / 110.0);
        float cs = cos(ang), sn = sin(ang);
        p = mat2(cs, -sn, sn, cs) * p;
        p *= 1.0 - uPush * 0.15 * exp(-r / 60.0);
        vec2 drift = vec2(uTimeA * 1.6, uTimeA * 0.25);
        vec2 q = (p - drift) * 0.0042;
        float h = fbm4(q + vec2(3.1, 1.7));
        h = h * 0.75 + 0.25 * fbm2o((p - drift * 1.4) * 0.016) * detail + (1.0 - detail) * 0.12;
        h += uShockAmp * exp(-pow((r - uShockR) / 9.0, 2.0)) * 0.35;
        return h;
      }
      void main(){
        vec3 V = cameraPosition - vWorld;
        float dist = length(V);
        V /= dist;
        float detail = smoothstep(2200.0, 400.0, dist);
        vec2 p = vWorld.xz;
        float e = 2.5 + dist * 0.004;
        float h = field(p, detail);
        float hx = field(p + vec2(e, 0.0), detail);
        float hz = field(p + vec2(0.0, e), detail);
        float S = 26.0 * detail + 4.0;
        vec3 N = normalize(vec3(-(hx - h) / e * S, 1.0, -(hz - h) / e * S));
        vec3 L = uSunDir;
        float diff = clamp(dot(N, L) * 0.6 + 0.4, 0.0, 1.0);
        float cav = smoothstep(0.25, 0.75, h);
        vec3 col = uCloudShade * mix(0.8, 1.05, cav) * (0.82 + 0.2 * N.y);
        col += uCloudLit * uSunColor * uSunI * diff * mix(0.55, 1.0, cav) * 0.5;
        float fwd = pow(max(dot(-V, L), 0.0), 6.0);
        col += uSunColor * uSunI * fwd * 0.3;
        // 날갯짓 충격파 고리
        float rr = length(vWorld.xz);
        float ring = exp(-pow((rr - uShockR) / 6.0, 2.0)) - 0.6 * exp(-pow((rr - uShockR + 12.0) / 8.0, 2.0));
        col *= 1.0 + uShockAmp * ring * 0.55;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const g = new THREE.PlaneGeometry(30000, 30000, 1, 1);
  g.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(g, mat);
  mesh.position.y = CLOUD_TOP;
  mesh.frustumCulled = false;
  return mesh;
}

// ---------------------------------------------------------------------------
// 볼륨감 있는 구름 퍼프 (인스턴스 빌보드, 소프트 파티클, 원근 정렬)
// ---------------------------------------------------------------------------
class Puffs {
  constructor(depthTex) {
    const rand = rng(777);
    const items = [];
    // 구름바다 퍼프
    for (let i = 0; i < 2300; i++) {
      const u = rand();
      const r = 16 + 1150 * Math.pow(u, 1.55);
      const a = rand() * Math.PI * 2;
      const size = lerp(13, 80, smoothstep(0, 1000, r)) * (0.6 + 0.8 * rand());
      items.push({ kind: 0, x: Math.cos(a) * r, z: Math.sin(a) * r, y: CLOUD_TOP - 1 + size * 0.08 + rand() * 4,
        size, rot: (rand() - 0.5) * 0.4, alpha: 0.3 + 0.35 * rand(), idx: Math.floor(rand() * 4) });
    }
    // 산 밑동을 감싸는 구름
    for (let i = 0; i < 140; i++) {
      const a = rand() * Math.PI * 2;
      const r = 12 + rand() * 30;
      const size = 14 + rand() * 16;
      items.push({ kind: 0, x: Math.cos(a) * r, z: Math.sin(a) * r, y: CLOUD_TOP + rand() * 7, size,
        rot: (rand() - 0.5) * 0.5, alpha: 0.6 + 0.35 * rand(), idx: Math.floor(rand() * 4) });
    }
    // 정상 주변의 옅은 안개 자락
    for (let i = 0; i < 170; i++) {
      const a = rand() * Math.PI * 2;
      const r = 9 + rand() * 24;
      const y = -13 + rand() * 12 + smoothstep(9, 16, r) * 0;
      items.push({ kind: 1, r0: r, a0: a, y0: Math.min(y, r < 11 ? -3 : 0.8), size: 5 + rand() * 9,
        rot: (rand() - 0.5) * 0.8, alpha: 0.16 + 0.26 * rand(), idx: Math.floor(rand() * 4), sp: 0.5 + rand() });
    }
    this.items = items;
    const N = items.length;
    this.N = N;
    const geo = new THREE.InstancedBufferGeometry();
    const quad = new THREE.PlaneGeometry(1, 1);
    geo.index = quad.index;
    geo.setAttribute('position', quad.attributes.position);
    this.aPos = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.aData = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('iPos', this.aPos);
    geo.setAttribute('iData', this.aData);
    geo.instanceCount = N;
    this.tmpPos = new Float32Array(N * 3);
    this.tmpData = new Float32Array(N * 4);
    this.keys = new Float64Array(N);

    this.material = new THREE.ShaderMaterial({
      uniforms: {
        ...G,
        tPuff: { value: makePuffAtlas() },
        tDepth: { value: depthTex },
        uRes: { value: new THREE.Vector2(1, 1) },
        uNear: { value: 0.1 }, uFar: { value: 20000 },
        uCamRight: { value: new THREE.Vector3() },
        uCamUp: { value: new THREE.Vector3() },
        uCamBack: { value: new THREE.Vector3() },
      },
      vertexShader: /* glsl */ `
        attribute vec3 iPos; attribute vec4 iData;
        uniform vec3 uCamRight; uniform vec3 uCamUp;
        varying vec2 vUv; varying vec2 vCorner; varying float vAlpha; varying float vIdx; varying vec3 vWorld; varying float vViewZ;
        void main(){
          float size = iData.x, rot = iData.y;
          vec2 c = position.xy;
          float cs = cos(rot), sn = sin(rot);
          vec2 rc = vec2(c.x * cs - c.y * sn, c.x * sn + c.y * cs);
          vec3 wp = iPos + (uCamRight * rc.x + uCamUp * rc.y * 0.5) * size;
          vec4 mv = viewMatrix * vec4(wp, 1.0);
          vViewZ = -mv.z;
          gl_Position = projectionMatrix * mv;
          vUv = c + 0.5; vCorner = rc * 2.0; vAlpha = iData.z; vIdx = iData.w; vWorld = wp;
        }`,
      fragmentShader: /* glsl */ `
        #include <packing>
        ${ATMO_GLSL}
        uniform sampler2D tPuff; uniform sampler2D tDepth; uniform vec2 uRes; uniform float uNear; uniform float uFar;
        uniform vec3 uCamRight; uniform vec3 uCamUp; uniform vec3 uCamBack;
        uniform vec3 uCloudLit; uniform vec3 uCloudShade;
        varying vec2 vUv; varying vec2 vCorner; varying float vAlpha; varying float vIdx; varying vec3 vWorld; varying float vViewZ;
        void main(){
          vec2 auv = (vUv + vec2(mod(vIdx, 2.0), floor(vIdx / 2.0))) * 0.5;
          vec4 tx = texture2D(tPuff, auv);
          float a = tx.a * vAlpha;
          if (a < 0.002) discard;
          float d = texture2D(tDepth, gl_FragCoord.xy / uRes).x;
          float sceneZ = -perspectiveDepthToViewZ(d, uNear, uFar);
          float soft = clamp((sceneZ - vViewZ) / max(2.0, vViewZ * 0.05), 0.0, 1.0);
          a *= soft * smoothstep(1.0, 6.0, vViewZ);
          if (a < 0.002) discard;
          vec2 cc = vCorner;
          float r2 = dot(cc, cc);
          vec3 nw = normalize(uCamRight * cc.x + uCamUp * cc.y * 1.3 + uCamBack * (sqrt(max(1.0 - r2, 0.0)) + 0.25));
          vec3 L = uSunDir;
          float thick = tx.r;
          float diff = mix(0.6, clamp(dot(nw, L) * 0.55 + 0.45, 0.0, 1.0), 0.55);
          vec3 V = normalize(cameraPosition - vWorld);
          float fwd = pow(max(dot(-V, L), 0.0), 6.0);
          vec3 col = uCloudShade * (0.78 + 0.22 * clamp(nw.y * 0.5 + 0.6, 0.0, 1.0)) * mix(1.0, 0.86, thick);
          col += uCloudLit * uSunColor * uSunI * diff * mix(0.75, 1.0, tx.g) * 0.5;
          col += uSunColor * uSunI * fwd * (0.25 + 0.3 * (1.0 - thick));
          vec3 rd = -V; float dist = length(vWorld - cameraPosition);
          col = mix(col, fogColorDir(rd), fogAmount(cameraPosition, rd, dist));
          gl_FragColor = vec4(col * a, a);
        }`,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    });
    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.frustumCulled = false;
  }

  update(t, a, camera) {
    const items = this.items, N = this.N;
    const wind = 1.6;
    const swirl = smoothstep(16.4, 19.8, t) * 2.4;
    const push = a >= 12.25 ? 1 - Math.exp(-(a - 12.25) * 1.9) : 0;
    const shockT = t >= 18.5 ? clamp((t - 18.5) / 1.3) : 0;
    const shockFront = easeOutCubic(shockT) * 95;
    const lift = smoothstep(16.6, 19.8, t);
    const me = camera.matrixWorldInverse.elements;
    const P = this.tmpPos, D = this.tmpData;
    for (let i = 0; i < N; i++) {
      const it = items[i];
      let x, y, z, alpha = it.alpha, size = it.size;
      if (it.kind === 0) {
        x = it.x + wind * a; z = it.z + wind * 0.15 * a; y = it.y;
        x = ((x + 1250) % 2500 + 2500) % 2500 - 1250;
        alpha *= smoothstep(1250, 1080, Math.abs(x)) * smoothstep(1250, 1100, Math.abs(z));
        let r = Math.hypot(x, z);
        if (swirl > 0 && r < 450) {
          const ang = swirl * Math.exp(-r / 95);
          const cs = Math.cos(ang), sn = Math.sin(ang);
          const nx = x * cs - z * sn; z = x * sn + z * cs; x = nx;
          y += lift * 2.5 * Math.exp(-r / 60);
        }
        if (shockT > 0 && r > 1) {
          const k = 14 * Math.exp(-Math.pow((r - shockFront) / 22, 2)) * (1 - shockT * 0.6);
          x += (x / r) * k; z += (z / r) * k; y += k * 0.25;
        }
      } else {
        let r = it.r0 + push * 16 / (1 + (it.r0 - 9) / 18) + shockFront * 0.3;
        let ang = it.a0 + 0.025 * a * it.sp + swirl * 1.6 * Math.exp(-(it.r0 - 8) / 22);
        y = it.y0 + push * 2.5 + lift * (2 + it.sp * 3) * smoothstep(9, 20, r) + Math.sin(a * 0.3 + it.a0 * 5) * 0.4;
        x = Math.cos(ang) * r; z = Math.sin(ang) * r;
        alpha *= (1 - push * 0.35) * (1 - shockT * 0.5) * (1 - lift * 0.4) * (1 - 0.55 * smoothstep(11, 17, t));
        size *= 1 + push * 0.4 + lift * 0.3;
      }
      P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z;
      D[i * 4] = size; D[i * 4 + 1] = it.rot + a * 0.004 * (i % 2 ? 1 : -1); D[i * 4 + 2] = alpha; D[i * 4 + 3] = it.idx;
      const vz = -(me[2] * x + me[6] * y + me[10] * z + me[14]);
      this.keys[i] = Math.floor(clamp(30000 - vz, 0, 60000) * 16) * 4096 + i;
    }
    this.keys.sort();
    const ap = this.aPos.array, ad = this.aData.array;
    for (let k = 0; k < N; k++) {
      const i = this.keys[k] % 4096;
      ap[k * 3] = P[i * 3]; ap[k * 3 + 1] = P[i * 3 + 1]; ap[k * 3 + 2] = P[i * 3 + 2];
      ad[k * 4] = D[i * 4]; ad[k * 4 + 1] = D[i * 4 + 1]; ad[k * 4 + 2] = D[i * 4 + 2]; ad[k * 4 + 3] = D[i * 4 + 3];
    }
    // 정렬 순서: 키 오름차순 = 먼 것부터
    this.aPos.needsUpdate = true;
    this.aData.needsUpdate = true;
    const mw = camera.matrixWorld.elements;
    this.material.uniforms.uCamRight.value.set(mw[0], mw[1], mw[2]);
    this.material.uniforms.uCamUp.value.set(mw[4], mw[5], mw[6]);
    this.material.uniforms.uCamBack.value.set(mw[8], mw[9], mw[10]);
    this.material.uniforms.uNear.value = camera.near;
    this.material.uniforms.uFar.value = camera.far;
    return { swirl, shockT, shockFront, push };
  }
}

// ---------------------------------------------------------------------------
// 숏 2의 서리 낀 바위
// ---------------------------------------------------------------------------
function buildFrostRock() {
  const tex = makeFrostTextures();
  const g = new THREE.IcosahedronGeometry(1, 5);
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = fbm3(v.x * 1.6, v.y * 1.6, v.z * 1.6, 4, 91);
    const n2 = fbm3(v.x * 5, v.y * 5, v.z * 5, 3, 92);
    v.multiplyScalar(0.72 + n * 0.55 + n2 * 0.08);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({
    map: tex.map, normalMap: tex.normalMap, normalScale: new THREE.Vector2(1.6, 1.6),
    roughness: 0.55, metalness: 0.0,
  });
  tex.map.repeat.set(2, 2); tex.normalMap.repeat.set(2, 2);
  const rock = new THREE.Mesh(g, m);
  rock.castShadow = true; rock.receiveShadow = true;
  // 서리 바늘 결정
  const needle = new THREE.ConeGeometry(0.0035, 1, 4, 1);
  needle.translate(0, 0.5, 0);
  const nMat = new THREE.MeshStandardMaterial({ color: 0xe6f0ff, roughness: 0.25, metalness: 0.0, emissive: 0x1a2030 });
  const count = 900;
  const needles = new THREE.InstancedMesh(needle, nMat, count);
  const rand = rng(5);
  const nrm = g.attributes.normal;
  const q = new THREE.Quaternion(), s = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), m4 = new THREE.Matrix4();
  let k = 0, guard = 0;
  while (k < count && guard++ < 20000) {
    const i = Math.floor(rand() * p.count);
    const nx = nrm.getX(i), ny = nrm.getY(i), nz = nrm.getZ(i);
    if (ny < 0.15) continue;
    v.fromBufferAttribute(p, i);
    const dir = new THREE.Vector3(nx + (rand() - 0.5) * 0.9, ny + (rand() - 0.5) * 0.6, nz + (rand() - 0.5) * 0.9).normalize();
    q.setFromUnitVectors(up, dir);
    const L = 0.006 + rand() * 0.018;
    s.set(0.6 + rand(), L, 0.6 + rand());
    m4.compose(v, q, s);
    needles.setMatrixAt(k++, m4);
  }
  needles.count = k;
  rock.add(needles);
  return rock;
}

// ---------------------------------------------------------------------------
export class Environment {
  constructor(scene, cloudScene, depthTex) {
    const rockNormal = makeRockNormal();
    this.sky = buildSky();
    scene.add(this.sky);
    this.peak = buildPeak(rockNormal);
    scene.add(this.peak);
    this.massif = buildMassif(rockNormal);
    scene.add(this.massif);

    const dMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
    const rand = rng(31);
    const baseAz = Math.atan2(SUN_AZ.z, SUN_AZ.x);
    const peaks = [
      [-62, 1500, 210, 420], [-35, 2600, 300, 700], [32, 1300, 120, 300], [48, 2300, 260, 600],
      [70, 1100, 90, 260], [95, 1800, 180, 450], [125, 900, 70, 200], [160, 1600, 150, 420],
      [-150, 1400, 160, 380], [-110, 2100, 240, 550], [-90, 800, 60, 180], [12, 3800, 380, 900],
      [200, 2600, 260, 700], [62, 3400, 330, 800],
    ];
    for (const [deg, dist, H, R] of peaks) {
      const a = baseAz - deg * Math.PI / 180;
      const g = buildDistantPeak(Math.cos(a) * dist, Math.sin(a) * dist, R, H + 60, Math.floor(rand() * 100));
      scene.add(new THREE.Mesh(g, dMat));
    }

    this.sea = buildCloudSea();
    scene.add(this.sea);
    this.puffs = new Puffs(depthTex);
    cloudScene.add(this.puffs.mesh);

    this.frostRock = buildFrostRock();
    scene.add(this.frostRock);
  }

  update(t, a, camera) {
    this.sky.position.copy(camera.position);
    const s = this.puffs.update(t, a, camera);
    const su = this.sea.material.uniforms;
    su.uSwirl.value = s.swirl * 1.1;
    su.uShockR.value = s.shockT > 0 ? s.shockFront : -100;
    su.uShockAmp.value = s.shockT > 0 ? (1 - s.shockT) : 0;
    su.uPush.value = s.push;
    this.sky.material.uniforms.uStarTime.value = t;
  }
}
