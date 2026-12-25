// 세트 제작: 밀림 → 신전 정면 → 횃불 복도 → 돌문 → 원형 홀 → 제단과 보물
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, fbm3, clamp, smoothstep, lerp, tick } from './util.js';
import {
  GROUND_Y, EYE, DOOR, DOOR_Z, CORR, HALL, hallPos, SUN_DIR, ALTAR_TOP, TREASURE, TREASURE_FACE_PHI,
  MURAL, OCULUS, CORR_TORCHES, HALL_TORCHES,
} from './layout.js';
import * as TX from './textures.js';

const D2R = Math.PI / 180;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const LAYER_CORR = 1, LAYER_HALL = 2;
export const NT = CORR_TORCHES.length + HALL_TORCHES.length; // 14
export const NB = 5;

// ---------------------------------------------------------------------------
// 지오메트리 도구
// ---------------------------------------------------------------------------
function roughen(g, amp, freq, seed) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const dx = fbm3(x * freq, y * freq, z * freq, 2, seed) - 0.5;
    const dy = fbm3(x * freq + 31.1, y * freq, z * freq, 2, seed + 1) - 0.5;
    const dz = fbm3(x * freq, y * freq + 17.3, z * freq, 2, seed + 2) - 0.5;
    p.setXYZ(i, x + dx * 2 * amp, y + dy * 2 * amp, z + dz * 2 * amp);
  }
  g.computeVertexNormals();
}
function boxUV(g, tile) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    const x = p.getX(i) / tile, y = p.getY(i) / tile, z = p.getZ(i) / tile;
    if (ax >= ay && ax >= az) { uv[i * 2] = z; uv[i * 2 + 1] = y; }
    else if (ay >= az) { uv[i * 2] = x; uv[i * 2 + 1] = z; }
    else { uv[i * 2] = x; uv[i * 2 + 1] = y; }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}
const segs = (x, step = 0.3) => Math.max(1, Math.min(14, Math.round(x / step)));
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _one = V3(1, 1, 1);

function stoneBox(w, h, d, x, y, z, rx = 0, ry = 0, rz = 0, amp = 0.025, seed = 1, pre = null) {
  const g = new THREE.BoxGeometry(w, h, d, segs(w), segs(h), segs(d));
  _e.set(rx, ry, rz); _q.setFromEuler(_e); _m4.compose(V3(x, y, z), _q, _one);
  g.applyMatrix4(_m4);
  if (pre) g.applyMatrix4(pre);
  roughen(g, amp, 1.7, seed); boxUV(g, 2.0);
  return g;
}
function stoneCyl(r0, r1, h, x, y, z, rx, ry, rz, amp, seed, jagged = 0) {
  const g = new THREE.CylinderGeometry(r0, r1, h, 22, segs(h, 0.2), false);
  if (jagged > 0) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const yy = p.getY(i);
      if (yy > h / 2 - 1e-4) {
        const a = Math.atan2(p.getZ(i), p.getX(i));
        const dn = jagged * (0.5 + 0.5 * Math.sin(a * 3 + seed) * Math.sin(a * 5.3 + seed * 2)) + jagged * 0.3 * fbm3(p.getX(i) * 6, 0, p.getZ(i) * 6, 2, seed);
        p.setY(i, yy - dn);
      }
    }
  }
  _e.set(rx, ry, rz); _q.setFromEuler(_e); _m4.compose(V3(x, y, z), _q, _one);
  g.applyMatrix4(_m4);
  roughen(g, amp, 2.2, seed); boxUV(g, 2.0);
  return g;
}

function blockCourse(out, o) {
  const { x0, x1, rows, zc, depth, holes = [], seed, lenMin = 0.7, lenMax = 1.5, gap = 0.025, missing = 0, amp = 0.022, zJit = 0.05 } = o;
  const R = rng(seed);
  for (let r = 0; r < rows.length - 1; r++) {
    const y0 = rows[r], y1 = rows[r + 1];
    let x = x0 - R() * lenMin * 0.8;
    while (x < x1) {
      const len = lenMin + R() * (lenMax - lenMin);
      const a = Math.max(x, x0), b = Math.min(x + len, x1);
      x += len;
      if (b - a < 0.12) continue;
      let ivs = [[a, b]];
      for (const h of holes) {
        if (y0 < h.y1 - 1e-3 && y1 > h.y0 + 1e-3) {
          ivs = ivs.flatMap(([p, q]) => {
            const res = [];
            if (h.x0 > p) res.push([p, Math.min(q, h.x0)]);
            if (h.x1 < q) res.push([Math.max(p, h.x1), q]);
            return res.filter(([s, t]) => t - s > 0.1);
          });
        }
      }
      for (const [p, q] of ivs) {
        const skip = R() < missing;
        const gx = gap * (0.6 + R() * 0.8), d = depth * (0.94 + R() * 0.1);
        const jz = (R() - 0.5) * zJit, rx = (R() - 0.5) * 0.02, ry = (R() - 0.5) * 0.03, rz = (R() - 0.5) * 0.025, sd = Math.floor(R() * 1e6);
        if (skip) continue;
        out.push(stoneBox(q - p - gx, y1 - y0 - gx, d, (p + q) / 2, (y0 + y1) / 2, zc + jz, rx, ry, rz, amp, sd));
      }
    }
  }
}

// 변위 평면: origin + U*x + V*y + n*(H-1)*depth (n = U×V 가 앞면)
function dispPlane({ origin, U, V, w, h, du = 0.06, sampler = null, tileU = 2, tileV = 2, uv0 = [0, 0], depth = 0.05 }) {
  const nx = Math.max(1, Math.round(w / du)), ny = Math.max(1, Math.round(h / du));
  const n = new THREE.Vector3().crossVectors(U, V).normalize();
  const pos = new Float32Array((nx + 1) * (ny + 1) * 3), uv = new Float32Array((nx + 1) * (ny + 1) * 2);
  let k = 0;
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, k++) {
    const x = i / nx * w, y = j / ny * h;
    const u = uv0[0] + x / tileU, v = uv0[1] + y / tileV;
    const H = sampler ? sampler(u, v) : 1;
    const d = (H - 1) * depth;
    pos[k * 3] = origin.x + U.x * x + V.x * y + n.x * d;
    pos[k * 3 + 1] = origin.y + U.y * x + V.y * y + n.y * d;
    pos[k * 3 + 2] = origin.z + U.z * x + V.z * y + n.z * d;
    uv[k * 2] = u; uv[k * 2 + 1] = v;
  }
  const idx = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 2, d = a + nx + 1;
    idx.push(a, b, c, a, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// 안쪽을 향하는 원통 벽 (φ 증가 = 안에서 볼 때 오른쪽)
function curvedWall({ cx, cz, R, phi0, phi1, y0, y1, du = 0.07, sampler = null, depth = 0.05, uvFn }) {
  const nx = Math.max(2, Math.round(R * (phi1 - phi0) / du)), ny = Math.max(1, Math.round((y1 - y0) / du));
  const pos = new Float32Array((nx + 1) * (ny + 1) * 3), uv = new Float32Array((nx + 1) * (ny + 1) * 2);
  let k = 0;
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, k++) {
    const phi = phi0 + (phi1 - phi0) * i / nx, y = y0 + (y1 - y0) * j / ny;
    const [u, v] = uvFn(phi, y, i / nx, j / ny);
    const H = sampler ? sampler(u, v) : 1;
    const r = R + (1 - H) * depth;
    pos[k * 3] = cx + r * Math.cos(phi); pos[k * 3 + 1] = y; pos[k * 3 + 2] = cz + r * Math.sin(phi);
    uv[k * 2] = u; uv[k * 2 + 1] = v;
  }
  const idx = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 2, d = a + nx + 1;
    idx.push(a, b, c, a, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

function domeGeo({ cx, cy, cz, R, sampler, depth, nRep }) {
  const nP = 180, nA = 60;
  const pos = new Float32Array((nP + 1) * (nA + 1) * 3), uv = new Float32Array((nP + 1) * (nA + 1) * 2);
  let k = 0;
  for (let j = 0; j <= nA; j++) for (let i = 0; i <= nP; i++, k++) {
    const phi = i / nP * Math.PI * 2, a = j / nA * Math.PI / 2 * 0.999;
    const u = phi / (Math.PI * 2) * nRep, v = a * R / 2;
    const H = sampler(u, v), r = R + (1 - H) * depth;
    pos[k * 3] = cx + r * Math.cos(a) * Math.cos(phi); pos[k * 3 + 1] = cy + r * Math.sin(a); pos[k * 3 + 2] = cz + r * Math.cos(a) * Math.sin(phi);
    uv[k * 2] = u; uv[k * 2 + 1] = v;
  }
  const idx = [];
  for (let j = 0; j < nA; j++) for (let i = 0; i < nP; i++) {
    const a = j * (nP + 1) + i, b = a + 1, c = a + nP + 2, d = a + nP + 1;
    idx.push(a, b, c, a, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// ---------------------------------------------------------------------------
// 재질 주입: 이끼(위를 향한 면 + 지면 근처 + 얼룩), 천장 구멍 컷
// ---------------------------------------------------------------------------
function addMoss(mat, U, opt, key, extraFrag = '') {
  const u = {
    uMossCol: { value: new THREE.Color(0.05, 0.08, 0.017) },
    uMossAmt: { value: opt.amount }, uMossIn: { value: opt.interior },
    tMoss: { value: U.tMoss }, uGroundY: { value: GROUND_Y },
    uOcA: { value: ALTAR_TOP }, uOcU: { value: SUN_DIR }, uOcR: { value: OCULUS.r },
  };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMWP;\nvarying vec3 vMWN;')
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
      {
        mat4 mmM = modelMatrix;
        #ifdef USE_INSTANCING
          mmM = modelMatrix * instanceMatrix;
        #endif
        vMWP = (mmM * vec4(transformed, 1.0)).xyz;
        vMWN = normalize(mat3(mmM) * objectNormal);
      }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
      varying vec3 vMWP; varying vec3 vMWN;
      uniform vec3 uMossCol; uniform float uMossAmt; uniform float uMossIn; uniform sampler2D tMoss; uniform float uGroundY;
      uniform vec3 uOcA; uniform vec3 uOcU; uniform float uOcR;`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      ${extraFrag}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      float mUp = clamp(normalize(vMWN).y, 0.0, 1.0);
      vec3 mn = texture2D(tMoss, vMWP.xz * 0.23 + vec2(vMWP.y * 0.11, 0.0)).rgb;
      vec3 mn2 = texture2D(tMoss, vec2(vMWP.x + vMWP.z, vMWP.y) * 0.31).rgb;
      float mossUp = smoothstep(0.5, 0.8, mUp + (mn.r - 0.5) * 0.8 + (mn.b - 0.5) * 0.3);
      float mossLow = (1.0 - smoothstep(0.0, 1.5, vMWP.y - uGroundY)) * smoothstep(0.38, 0.6, mn2.r) * smoothstep(-2.0, -0.6, vMWP.z);
      float mossSide = smoothstep(0.6, 0.74, mn2.g) * 0.75;
      float zone = mix(uMossIn, 1.0, smoothstep(-5.0, 0.5, vMWP.z));
      float moss = clamp(max(max(mossUp, mossLow), mossSide) * uMossAmt * zone, 0.0, 1.0);
      diffuseColor.rgb = mix(diffuseColor.rgb, uMossCol * (0.5 + 1.0 * mn.g), moss);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      roughnessFactor = mix(roughnessFactor, 0.97, moss);`);
  };
  mat.customProgramCacheKey = () => 'moss-' + key;
  mat.userData.moss = u;
}

function stoneMat(set, U, opt, key, extra = '') {
  const m = new THREE.MeshStandardMaterial({
    map: set.map, normalMap: set.normalMap, roughnessMap: set.orm, aoMap: set.orm,
    roughness: 1, metalness: 0, normalScale: new THREE.Vector2(opt.ns ?? 1, opt.ns ?? 1),
    side: opt.side ?? THREE.FrontSide,
  });
  addMoss(m, U, opt, key, extra);
  return m;
}

function leafMaterial(map, U, key) {
  const m = new THREE.MeshStandardMaterial({ map, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.5, metalness: 0, shadowSide: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = U.uTime; sh.uniforms.uCamPos = U.uCamPos; sh.uniforms.uSunDir = U.uSunDir; sh.uniforms.uTrans = U.uLeafTrans;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime; uniform vec3 uCamPos; varying vec3 vLWP;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 iP = instanceMatrix[3].xyz;
      #else
        vec3 iP = vec3(0.0);
      #endif
      float ph = dot(iP, vec3(0.73, 0.21, 0.57));
      float bend = position.y * position.y;
      transformed.z += (sin(uTime * 1.3 + ph) * 0.035 + sin(uTime * 2.9 + ph * 1.7) * 0.015) * bend;
      transformed.x += sin(uTime * 1.1 + ph * 0.7) * 0.02 * bend;`)
      .replace('#include <project_vertex>', `
      vec4 lwp = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        lwp = instanceMatrix * lwp;
      #endif
      lwp = modelMatrix * lwp;
      vec3 dcp = lwp.xyz - uCamPos; float dlp = length(dcp);
      lwp.xyz += dcp / max(dlp, 1e-3) * 0.3 * (1.0 - smoothstep(0.0, 0.8, dlp));
      vLWP = lwp.xyz;
      vec4 mvPosition = viewMatrix * lwp;
      gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uSunDir; uniform vec3 uTrans; varying vec3 vLWP;')
      .replace('#include <opaque_fragment>', `
      {
        vec3 vdir = normalize(vLWP - cameraPosition);
        float tr = pow(max(dot(vdir, uSunDir), 0.0), 4.0);
        outgoingLight += diffuseColor.rgb * uTrans * (0.2 + 2.4 * tr);
      }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'leaf-' + key;
  return m;
}

// ---------------------------------------------------------------------------
// 식생 도구
// ---------------------------------------------------------------------------
const LEAF_SPEC = {
  A: { w: 0.85, cu: 0.10, dr: 0.18, cell: [0, 0.5] },
  B: { w: 0.42, cu: 0.06, dr: 0.28, cell: [0.5, 0.5] },
  C: { w: 0.8, cu: 0.06, dr: 0.06, cell: [0, 0] },
  D: { w: 0.55, cu: 0.0, dr: 0.30, cell: [0.5, 0] },
};
function leafGeo(type) {
  const s = LEAF_SPEC[type];
  const g = new THREE.PlaneGeometry(s.w, 1, 4, 8);
  g.translate(0, 0.5, 0);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), xn = x / (s.w * 0.5);
    p.setZ(i, s.cu * xn * xn * s.w * 0.5 - s.dr * y * y);
    uv.setXY(i, s.cell[0] + (x / s.w + 0.5) * 0.5, s.cell[1] + y * 0.5);
  }
  g.computeVertexNormals();
  return g;
}
const _X = V3(0, 0, 0), _Y = V3(0, 0, 0), _Z = V3(0, 0, 0);
function basisMatrix(pos, dir, hint, sx, sy, sz) {
  _Y.copy(dir).normalize();
  _Z.copy(hint).addScaledVector(_Y, -hint.dot(_Y));
  if (_Z.lengthSq() < 1e-6) _Z.set(1, 0, 0).addScaledVector(_Y, -_Y.x);
  _Z.normalize();
  _X.crossVectors(_Y, _Z);
  const m = new THREE.Matrix4().makeBasis(_X.clone().multiplyScalar(sx), _Y.clone().multiplyScalar(sy), _Z.clone().multiplyScalar(sz));
  m.setPosition(pos);
  return m;
}

// ---------------------------------------------------------------------------
export async function buildWorld(renderer, scene, U, progress) {
  TX.setAniso(Math.min(8, renderer.capabilities.getMaxAnisotropy()));
  progress('돌 질감을 깎는 중…'); await tick();
  const ashlar = TX.makeStoneSet({ size: 1024, mode: 'ashlar', rows: 4, lenMin: 0.55, lenMax: 1.25, joint: 0.016, bevel: 0.03, depth: 0.07, seed: 11, moss: 0.6 });
  await tick();
  const rough = TX.makeStoneSet({ size: 1024, mode: 'rough', depth: 0.03, seed: 23, moss: 0.35, cracks: 1.2 });
  await tick();
  const flag = TX.makeStoneSet({ size: 512, mode: 'voronoi', cells: 3, joint: 0.02, bevel: 0.03, depth: 0.04, seed: 37, moss: 0.8,
    palette: [[0.55, 0.46, 0.34], [0.5, 0.41, 0.3], [0.6, 0.5, 0.37]] });
  progress('밀림을 기르는 중…'); await tick();
  const groundT = TX.makeGround({ size: 1024, tile: 4, seed: 5 });
  const bark = TX.makeBark({ size: 512 });
  const leaves = TX.makeLeafAtlas(3);
  U.tMoss = TX.makeMossNoise();
  const goldRough = TX.makeGoldRough();
  progress('부조와 벽화를 새기는 중…'); await tick();
  const relA = TX.makeRelief('panel', 3);
  const relB = TX.makeRelief('panelB', 8);
  const frieze = TX.makeRelief('frieze', 5);
  const doorRel = TX.makeRelief('door', 9);
  const mural = TX.makeMural(12);
  progress('신전을 쌓는 중…'); await tick();

  // ---------------- 재질 ----------------
  const M = {};
  M.rough = stoneMat(rough, U, { amount: 1.0, interior: 0.22 }, 'rough');
  M.roughDS = stoneMat(rough, U, { amount: 1.0, interior: 0.22, side: THREE.DoubleSide }, 'roughDS');
  M.ashlar = stoneMat(ashlar, U, { amount: 0.9, interior: 0.18 }, 'ashlar');
  M.dome = stoneMat(ashlar, U, { amount: 0.9, interior: 0.3 }, 'dome',
    `{ vec3 oq = vMWP - uOcA; float os = dot(oq, uOcU); float orh = length(oq - os * uOcU); if (os > 6.0 && orh < uOcR) discard; }`);
  M.flag = stoneMat(flag, U, { amount: 1.0, interior: 0.3 }, 'flag');
  const relMat = (r, key) => {
    const m = new THREE.MeshStandardMaterial({ map: r.map, normalMap: r.normalMap, roughnessMap: r.orm, aoMap: r.orm, roughness: 1, metalness: 0 });
    addMoss(m, U, { amount: 0.6, interior: 0.15 }, key);
    return m;
  };
  M.relA = relMat(relA, 'relA'); M.relB = relMat(relB, 'relB'); M.frieze = relMat(frieze, 'frieze'); M.door = relMat(doorRel, 'door');
  M.mural = new THREE.MeshStandardMaterial({ map: mural.map, normalMap: mural.normalMap, roughness: 0.92, metalness: 0 });
  M.ground = new THREE.MeshStandardMaterial({ map: groundT.map, normalMap: groundT.normalMap, roughnessMap: groundT.orm, aoMap: groundT.orm, roughness: 1 });
  M.bark = new THREE.MeshStandardMaterial({ map: bark.map, normalMap: bark.normalMap, roughness: 0.92 });
  M.vine = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.06, 0.07, 0.03), roughness: 0.8 });
  M.stem = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.09, 0.16, 0.04), roughness: 0.6 });
  M.leaf = leafMaterial(leaves, U, 'main');
  M.iron = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.035, 0.03, 0.028), roughness: 0.55, metalness: 0.85 });
  M.casing = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide });

  const B = { roughJ: [], roughC: [], roughH: [], ashC: [], ashH: [], flagC: [], flagH: [], relA: [], relB: [], frieze: [], iron: [], bark: [], vine: [], mural: [] };
  const R = rng(2024);

  // ===================== 밀림 지면 =====================
  const pathX = (z) => 0.12 * Math.sin(z * 0.55);
  const groundH = (x, z) => {
    const pm = smoothstep(0.9, 3.2, Math.abs(x - pathX(z)));
    const tm = smoothstep(1.0, 4.5, z);
    const n = fbm3(x * 0.16, 0.5, z * 0.16, 3, 5) - 0.5;
    const b = fbm3(x * 0.9, 1.3, z * 0.9, 2, 9) - 0.5;
    return GROUND_Y + (n * 1.8 + b * 0.3) * pm * tm + b * 0.05;
  };
  {
    const g = new THREE.PlaneGeometry(80, 44, 220, 120);
    g.rotateX(-Math.PI / 2); g.translate(0, 0, 44 / 2 - 1.3);
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      p.setY(i, groundH(x, z));
      uv.setXY(i, x / groundT.tile, z / groundT.tile);
    }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, M.ground); m.receiveShadow = true; m.castShadow = false;
    scene.add(m);
  }

  // ===================== 신전 정면 =====================
  // 1층: 입구(폭 2.6m, 높이 3.8m) + 상인방
  blockCourse(B.roughJ, { x0: -9, x1: 9, rows: [-0.7, -0.05, 0.65, 1.35, 2.0, 2.6, 3.2, 3.8, 4.25, 4.7], zc: -0.5, depth: 1.0,
    holes: [{ x0: -1.3, x1: 1.3, y0: -1, y1: 3.8 }, { x0: -2.3, x1: 2.3, y0: 3.8, y1: 4.7 }], seed: 1, missing: 0.035 });
  B.roughJ.push(stoneBox(4.6, 0.9, 1.15, 0, 4.25, -0.45, 0, 0, 0.004, 0.02, 77));
  B.frieze.push(dispPlane({ origin: V3(-2.1, 3.85, 0.125 + frieze.depth - 0.01), U: V3(1, 0, 0), V: V3(0, 1, 0), w: 4.2, h: 0.8, du: 0.02, sampler: frieze.sampleH, tileU: 4.2, tileV: 0.8, depth: frieze.depth }));
  // 문설주 (앞으로 돌출된 틀)
  for (const sg of [-1, 1]) {
    for (let k = 0; k < 3; k++) B.roughJ.push(stoneBox(0.45, 1.25, 0.3, sg * 1.53, -0.05 + 0.64 + k * 1.28, 0.12, 0, (R() - 0.5) * 0.03, (R() - 0.5) * 0.02, 0.015, 300 + k + sg * 10));
  }
  // 계단 3단
  for (let k = 0; k < 3; k++) {
    const top = -0.17 * k, z0 = 0.25 + 0.3 * k;
    let x = -2.6;
    while (x < 2.6) {
      const l = Math.min(0.9 + R() * 0.8, 2.6 - x);
      B.roughJ.push(stoneBox(l - 0.03, 0.17 + 0.25, 0.3 + (k === 2 ? 0.2 : 0), x + l / 2, top - (0.17 + 0.25) / 2, z0 + 0.15 + (k === 2 ? 0.1 : 0), 0, (R() - 0.5) * 0.04, (R() - 0.5) * 0.03, 0.02, 400 + k * 10 + Math.floor(x * 10)));
      x += l;
    }
  }
  // 코어(블록 틈 뒤의 어둠) + 처마
  B.roughJ.push(stoneBox(7.7, 5.4, 0.85, -5.15, 2.0, -0.57, 0, 0, 0, 0.01, 501));
  B.roughJ.push(stoneBox(7.7, 5.4, 0.85, 5.15, 2.0, -0.57, 0, 0, 0, 0.01, 502));
  {
    let x = -9.3;
    while (x < 9.3) {
      const l = Math.min(1.5 + R() * 0.8, 9.3 - x);
      if (R() > 0.06) B.roughJ.push(stoneBox(l - 0.04, 0.36, 1.6, x + l / 2, 4.88, -0.5, (R() - 0.5) * 0.03, (R() - 0.5) * 0.03, (R() - 0.5) * 0.03, 0.03, 600 + Math.floor(x * 7)));
      x += l;
    }
  }
  // 2층 + 부조 벽감
  blockCourse(B.roughJ, { x0: -7, x1: 7, rows: [5.05, 5.6, 6.1, 6.6, 7.1, 7.6], zc: -1.8, depth: 1.2,
    holes: [{ x0: -1.55, x1: 1.55, y0: 5.3, y1: 7.3 }], seed: 2, missing: 0.04 });
  B.roughJ.push(stoneBox(3.3, 0.24, 1.2, 0, 5.17, -1.8, 0, 0, 0, 0.01, 701));
  B.roughJ.push(stoneBox(3.3, 0.28, 1.2, 0, 7.45, -1.8, 0, 0, 0, 0.01, 702));
  B.roughJ.push(stoneBox(13.8, 2.6, 1.0, 0, 6.33, -2.0, 0, 0, 0, 0.01, 703));
  B.relA.push(dispPlane({ origin: V3(-1.48, 5.42, -1.3 + relA.depth), U: V3(1, 0, 0), V: V3(0, 1, 0), w: 1.4, h: 1.8, du: 0.02, sampler: relA.sampleH, tileU: 1.4, tileV: 1.8, depth: relA.depth }));
  B.relB.push(dispPlane({ origin: V3(0.08, 5.42, -1.3 + relB.depth), U: V3(1, 0, 0), V: V3(0, 1, 0), w: 1.4, h: 1.8, du: 0.02, sampler: relB.sampleH, tileU: 1.4, tileV: 1.8, depth: relB.depth }));
  {
    let x = -7.3;
    while (x < 7.3) {
      const l = Math.min(1.4 + R() * 0.8, 7.3 - x);
      if (R() > 0.1) B.roughJ.push(stoneBox(l - 0.04, 0.3, 1.5, x + l / 2, 7.75, -1.75, (R() - 0.5) * 0.04, 0, (R() - 0.5) * 0.04, 0.03, 800 + Math.floor(x * 7)));
      x += l;
    }
  }
  // 3층 + 무너진 볏 장식
  blockCourse(B.roughJ, { x0: -4.6, x1: 4.6, rows: [7.9, 8.45, 9.0, 9.6], zc: -3.2, depth: 1.2, seed: 3, missing: 0.08 });
  B.roughJ.push(stoneBox(9.0, 1.7, 1.0, 0, 8.75, -3.5, 0, 0, 0, 0.01, 901));
  for (let k = 0; k < 7; k++) {
    const x = -3.6 + k * 1.2 + (R() - 0.5) * 0.3, h = 0.4 + R() * 0.8;
    if (R() < 0.25) continue;
    B.roughJ.push(stoneBox(0.9, h, 0.8, x, 9.6 + h / 2, -3.2, (R() - 0.5) * 0.15, (R() - 0.5) * 0.3, (R() - 0.5) * 0.2, 0.06, 950 + k));
  }
  // 바깥 기둥: 왼쪽은 서 있고, 오른쪽은 부러져 북이 바닥에 굴러다님
  const column = (out, x, y0, z, height, broken, seed, r = 0.38) => {
    const Rr = rng(seed);
    out.push(stoneBox(1.05, 0.32, 1.05, x, y0 + 0.16, z, 0, Rr() * 0.3, 0, 0.02, seed + 1));
    let y = y0 + 0.32;
    const n = Math.max(1, Math.round(height / 0.68));
    const dh = height / n;
    for (let k = 0; k < n; k++) {
      const last = k === n - 1;
      out.push(stoneCyl(r * 0.98, r, dh - 0.02, x + (Rr() - 0.5) * 0.04, y + dh / 2, z + (Rr() - 0.5) * 0.04,
        (Rr() - 0.5) * 0.02, Rr() * 6, (Rr() - 0.5) * 0.02, 0.025, seed + 10 + k, last && broken ? 0.3 : 0));
      y += dh;
    }
    if (!broken) out.push(stoneBox(1.1, 0.36, 1.1, x, y + 0.18, z, 0, Rr() * 0.2, 0, 0.025, seed + 50));
    return y;
  };
  column(B.roughJ, -2.95, GROUND_Y - 0.1, 1.7, 4.2, false, 1100);
  column(B.roughJ, 2.95, GROUND_Y - 0.1, 1.7, 2.1, true, 1200);
  B.roughJ.push(stoneCyl(0.37, 0.38, 0.66, 3.7, GROUND_Y + 0.25, 3.3, 0.1, 0.4, Math.PI / 2, 0.03, 1300));
  B.roughJ.push(stoneCyl(0.37, 0.38, 0.66, 4.6, GROUND_Y + 0.22, 2.4, 0, 1.3, Math.PI / 2 + 0.1, 0.03, 1301, 0.15));
  B.roughJ.push(stoneBox(1.1, 0.36, 1.1, 2.3, GROUND_Y + 0.1, 4.2, 0.3, 0.6, 0.25, 0.04, 1302));
  B.roughJ.push(stoneBox(1.3, 0.7, 0.9, -2.4, GROUND_Y + 0.2, 3.4, 0.15, 0.5, -0.1, 0.06, 1303));
  for (let k = 0; k < 26; k++) {
    const x = (R() - 0.5) * 10, z = 0.6 + R() * 5;
    if (Math.abs(x) < 0.9 && z < 7) continue;
    const s = 0.12 + R() * 0.3;
    B.roughJ.push(stoneBox(s, s * 0.7, s * 0.9, x, groundH(x, z) + s * 0.2, z, R() * 3, R() * 3, R() * 3, s * 0.25, 1400 + k));
  }

  // ===================== 복도 =====================
  const corrLen = CORR.zStart - DOOR.slabBack + 0.05;
  B.ashC.push(dispPlane({ origin: V3(-CORR.halfW, -0.1, CORR.zStart), U: V3(0, 0, -1), V: V3(0, 1, 0), w: corrLen, h: CORR.wallTop + 0.15, du: 0.06, sampler: ashlar.sampleH, uv0: [0.37, 0.05], depth: ashlar.depth }));
  B.ashC.push(dispPlane({ origin: V3(CORR.halfW, -0.1, CORR.zStart - corrLen), U: V3(0, 0, 1), V: V3(0, 1, 0), w: corrLen, h: CORR.wallTop + 0.15, du: 0.06, sampler: ashlar.sampleH, uv0: [0.81, 0.05], depth: ashlar.depth }));
  {
    const dx = CORR.halfW - CORR.capHalf, dy = CORR.vaultTop - CORR.wallTop, l = Math.hypot(dx, dy) + 0.05;
    B.ashC.push(dispPlane({ origin: V3(-CORR.halfW, CORR.wallTop, CORR.zStart), U: V3(0, 0, -1), V: V3(dx, dy, 0).normalize(), w: corrLen, h: l, du: 0.07, sampler: ashlar.sampleH, uv0: [0.2, 0.3], depth: ashlar.depth * 0.7 }));
    B.ashC.push(dispPlane({ origin: V3(CORR.halfW, CORR.wallTop, CORR.zStart - corrLen), U: V3(0, 0, 1), V: V3(-dx, dy, 0).normalize(), w: corrLen, h: l, du: 0.07, sampler: ashlar.sampleH, uv0: [0.6, 0.7], depth: ashlar.depth * 0.7 }));
    B.ashC.push(dispPlane({ origin: V3(-CORR.capHalf - 0.06, CORR.vaultTop - 0.02, CORR.zStart - corrLen), U: V3(1, 0, 0), V: V3(0, 0, 1), w: CORR.capHalf * 2 + 0.12, h: corrLen, du: 0.08, sampler: ashlar.sampleH, depth: 0.03 }));
  }
  B.flagC.push(dispPlane({ origin: V3(-CORR.halfW - 0.05, 0, 0.27), U: V3(1, 0, 0), V: V3(0, 0, -1), w: CORR.halfW * 2 + 0.1, h: 0.27 - DOOR.slabBack + 0.02, du: 0.05, sampler: flag.sampleH, depth: flag.depth }));
  // 외피(틈으로 하늘이 비치지 않도록)
  {
    const zc = (CORR.zStart + DOOR.slabBack) / 2, L = CORR.zStart - DOOR.slabBack;
    const mk = (w, h, x, y, z, rx, ry) => { const g = new THREE.PlaneGeometry(w, h); g.rotateX(rx); g.rotateY(ry); g.translate(x, y, z); return g; };
    const cg = mergeGeometries([mk(L, 6, -2.4, 2.5, zc, 0, Math.PI / 2), mk(L, 6, 2.4, 2.5, zc, 0, -Math.PI / 2), mk(4.8, L, 0, 5.6, zc, Math.PI / 2, 0), mk(4.8, L, 0, -0.4, zc, -Math.PI / 2, 0)]);
    const cm = new THREE.Mesh(cg, M.casing); cm.castShadow = true; scene.add(cm); // 태양 그림자 차폐 (복도 안으로 햇빛이 새지 않도록)
  }
  // 부조 패널 (횃불 사이, 낮게 비치는 빛이 결을 드러냄)
  const panelZs = { left: [-3.3, -6.7, -10.1], right: [-1.95, -5.0, -8.4, -11.8] };
  panelZs.left.forEach((zc, k) => {
    const r = k % 2 ? relB : relA;
    (k % 2 ? B.relB : B.relA).push(dispPlane({ origin: V3(-CORR.halfW + r.depth - 0.012, 0.55, zc + 0.7), U: V3(0, 0, -1), V: V3(0, 1, 0), w: 1.4, h: 1.8, du: 0.02, sampler: r.sampleH, tileU: 1.4, tileV: 1.8, depth: r.depth }));
  });
  panelZs.right.forEach((zc, k) => {
    const r = k % 2 ? relA : relB;
    (k % 2 ? B.relA : B.relB).push(dispPlane({ origin: V3(CORR.halfW - r.depth + 0.012, 0.55, zc - 0.7), U: V3(0, 0, 1), V: V3(0, 1, 0), w: 1.4, h: 1.8, du: 0.02, sampler: r.sampleH, tileU: 1.4, tileV: 1.8, depth: r.depth }));
  });
  // 복도 바닥 잔해
  for (let k = 0; k < 46; k++) {
    const side = R() < 0.5 ? -1 : 1, x = side * (1.25 + R() * 0.5), z = -1.3 - R() * 13;
    const s = 0.08 + R() * 0.22;
    B.roughC.push(stoneBox(s, s * 0.7, s * 0.9, x, s * 0.25, z, R() * 3, R() * 3, R() * 3, s * 0.25, 1500 + k));
  }
  B.roughC.push(stoneBox(0.9, 0.5, 0.7, 1.35, 0.22, -7.5, 0.1, 0.4, 0.15, 0.05, 1600));
  B.roughC.push(stoneBox(0.7, 0.4, 0.6, -1.4, 0.18, -12.4, -0.1, 1.0, 0.1, 0.05, 1601));

  // ===================== 돌문 =====================
  blockCourse(B.roughC, { x0: -3, x1: 3, rows: [-2.4, -1.2, 0, 1.25, 2.45, 3.6, 4.3, 5.0], zc: (DOOR.slabFront + DOOR.slabBack) / 2, depth: 0.8,
    holes: [{ x0: -DOOR.halfW, x1: DOOR.halfW, y0: 0, y1: DOOR.h }], seed: 4, lenMin: 0.8, lenMax: 1.5, amp: 0.012, zJit: 0.0, gap: 0.018 });
  B.frieze.push(dispPlane({ origin: V3(-1.75, 3.66, DOOR.slabFront + frieze.depth - 0.012), U: V3(1, 0, 0), V: V3(0, 1, 0), w: 3.5, h: 0.6, du: 0.02, sampler: frieze.sampleH, tileU: 3.5, tileV: 0.6, depth: frieze.depth }));
  const doorLeaves = [];
  for (const sg of [-1, 1]) {
    const grp = new THREE.Group();
    const box = stoneBox(DOOR.halfW - 0.01, DOOR.h - 0.02, 0.3, sg * DOOR.halfW / 2, DOOR.h / 2, DOOR_Z - 0.15, 0, 0, 0, 0.005, 1700 + sg);
    const bm = new THREE.Mesh(box, M.rough);
    const rp = dispPlane({ origin: V3(sg < 0 ? -DOOR.halfW : 0, 0.0, DOOR_Z + doorRel.depth - 0.006), U: V3(1, 0, 0), V: V3(0, 1, 0), w: DOOR.halfW, h: DOOR.h, du: 0.022,
      sampler: doorRel.sampleH, tileU: DOOR.halfW * 2, tileV: DOOR.h, uv0: [sg < 0 ? 0 : 0.5, 0], depth: doorRel.depth });
    const rm = new THREE.Mesh(rp, M.door);
    for (const m of [bm, rm]) { m.castShadow = true; m.receiveShadow = true; m.layers.enable(LAYER_CORR); grp.add(m); }
    scene.add(grp);
    doorLeaves.push({ grp, sg });
  }

  // ===================== 원형 홀 =====================
  const NREP = Math.round(2 * Math.PI * HALL.R / 2);
  const wallUV = (phi, y) => [phi / (2 * Math.PI) * NREP, y / 2];
  B.ashH.push(curvedWall({ cx: HALL.cx, cz: HALL.cz, R: HALL.R, phi0: 106 * D2R, phi1: 434 * D2R, y0: HALL.floorY - 0.2, y1: HALL.wallTop + 0.06, du: 0.07, sampler: ashlar.sampleH, depth: ashlar.depth, uvFn: wallUV }));
  {
    const dg = domeGeo({ cx: HALL.cx, cy: HALL.wallTop, cz: HALL.cz, R: HALL.R, sampler: ashlar.sampleH, depth: 0.04, nRep: NREP });
    const dm = new THREE.Mesh(dg, M.dome); dm.receiveShadow = true; scene.add(dm);
    const lg = new THREE.LatheGeometry([new THREE.Vector2(5.62, 4.78), new THREE.Vector2(5.32, 4.84), new THREE.Vector2(5.2, 4.98), new THREE.Vector2(5.22, 5.12), new THREE.Vector2(5.62, 5.2)], 120);
    lg.translate(HALL.cx, 0, HALL.cz); roughen(lg, 0.015, 2, 33); boxUV(lg, 2);
    const lm = new THREE.Mesh(lg, M.roughDS); lm.receiveShadow = true; scene.add(lm);
    // 천장 구멍의 두께(짧은 원통)와 그 너머 하늘
    const sh = new THREE.CylinderGeometry(OCULUS.r, OCULUS.r, 1.6, 40, 2, true);
    sh.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), SUN_DIR)));
    sh.translate(...ALTAR_TOP.clone().addScaledVector(SUN_DIR, OCULUS.s + 0.5).toArray());
    roughen(sh, 0.02, 3, 44); boxUV(sh, 2);
    const shm = new THREE.Mesh(sh, M.roughDS); shm.castShadow = true; shm.layers.enable(LAYER_HALL); scene.add(shm);
    const sky = new THREE.Mesh(new THREE.CircleGeometry(OCULUS.r * 1.6, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 9.6, 10.5), fog: false }));
    sky.position.copy(ALTAR_TOP).addScaledVector(SUN_DIR, OCULUS.s + 1.4);
    sky.lookAt(ALTAR_TOP); scene.add(sky);
  }
  // 외피
  {
    const cg = new THREE.CylinderGeometry(5.9, 5.9, 8.6, 48, 1, true);
    cg.translate(HALL.cx, HALL.floorY + 4.1, HALL.cz);
    scene.add(new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ color: 0, side: THREE.BackSide })));
  }
  B.flagH.push(dispPlane({ origin: V3(-6, HALL.floorY, DOOR.slabBack + 0.3), U: V3(1, 0, 0), V: V3(0, 0, -1), w: 12, h: 12, du: 0.07, sampler: flag.sampleH, depth: flag.depth, uv0: [0.3, 0.6] }));
  // 단상(문 안쪽) + 계단
  B.roughH.push(stoneBox(4.4, 2.45, 1.0, 0, -1.22, DOOR.slabBack - 0.5, 0, 0, 0, 0.012, 2000));
  for (let k = 0; k < 11; k++) {
    const top = -0.2 * (k + 1), h = top - HALL.floorY + 0.05, z = DOOR.slabBack - 1.0 - 0.25 * k - 0.135;
    B.roughH.push(stoneBox(2.8, h, 0.28, (R() - 0.5) * 0.03, HALL.floorY - 0.05 + h / 2, z, 0, (R() - 0.5) * 0.02, 0, 0.012, 2100 + k));
  }
  // 홀 기둥
  [[-66, 6.9, false], [26, 3.1, true], [165, 6.9, false], [205, 1.3, true], [240, 6.9, false], [275, 4.4, true]].forEach(([phi, h, br], k) => {
    const p = hallPos(phi, 4.7, 0);
    column(B.roughH, p.x, HALL.floorY, p.z, h, br, 3000 + k * 100, 0.34);
  });
  {
    const p1 = hallPos(212, 3.6, 0), p2 = hallPos(222, 3.2, 0);
    B.roughH.push(stoneCyl(0.33, 0.34, 0.66, p1.x, HALL.floorY + 0.3, p1.z, 0, 0.7, Math.PI / 2, 0.03, 3900));
    B.roughH.push(stoneCyl(0.33, 0.34, 0.66, p2.x, HALL.floorY + 0.28, p2.z, 0.2, 2.1, Math.PI / 2, 0.03, 3901, 0.12));
  }
  for (let k = 0; k < 50; k++) {
    const phi = R() * 360, r = 2.4 + R() * 2.9;
    if (phi > 70 && phi < 175 && r < 4.6) continue;
    const p = hallPos(phi, r, 0), s = 0.07 + R() * 0.22;
    B.roughH.push(stoneBox(s, s * 0.7, s * 0.9, p.x, HALL.floorY + s * 0.25, p.z, R() * 3, R() * 3, R() * 3, s * 0.25, 3500 + k));
  }
  // 제단
  {
    const fphi = 125 * D2R, n = V3(Math.cos(fphi), 0, Math.sin(fphi));
    const ry = Math.atan2(n.x, n.z);
    const pre = new THREE.Matrix4().makeRotationY(ry).setPosition(ALTAR_TOP.x, 0, ALTAR_TOP.z);
    const fy = HALL.floorY;
    B.roughH.push(stoneBox(1.55, 0.35, 1.15, 0, fy + 0.175, 0, 0, 0, 0, 0.02, 4000, pre));
    B.roughH.push(stoneBox(1.15, 0.76, 0.85, 0, fy + 0.35 + 0.38, 0, 0, 0, 0, 0.012, 4001, pre));
    B.roughH.push(stoneBox(1.38, 0.09, 1.04, 0, ALTAR_TOP.y - 0.045, 0, 0, 0, 0, 0.006, 4002, pre));
    const right = V3(n.z, 0, -n.x);
    const o = ALTAR_TOP.clone().setY(fy + 0.4).addScaledVector(n, 0.425 + relA.depth - 0.01).addScaledVector(right, -0.5);
    B.relA.push(dispPlane({ origin: o, U: right, V: V3(0, 1, 0), w: 1.0, h: 0.62, du: 0.012, sampler: relA.sampleH, tileU: 1.0, tileV: 0.62, depth: relA.depth * 0.8 }));
  }
  // 벽화
  B.mural.push(curvedWall({ cx: HALL.cx, cz: HALL.cz, R: MURAL.r, phi0: MURAL.phi0 * D2R, phi1: MURAL.phi1 * D2R, y0: MURAL.y0, y1: MURAL.y1, du: 0.1, uvFn: (p, y, u, v) => [u, v] }));

  // ---------------- 병합 & 배치 ----------------
  const flush = (arr, mat, layers = [], cast = true) => {
    if (!arr.length) return null;
    const g = mergeGeometries(arr, false);
    arr.forEach((x) => x.dispose());
    const m = new THREE.Mesh(g, mat);
    m.castShadow = cast; m.receiveShadow = true;
    layers.forEach((l) => m.layers.enable(l));
    scene.add(m);
    return m;
  };
  flush(B.roughJ, M.rough);
  flush(B.roughC, M.rough, [LAYER_CORR]);
  flush(B.roughH, M.rough, [LAYER_HALL]);
  flush(B.ashC, M.ashlar, [], false); // 벽은 횃불 그림자를 받기만 함 (투영 비용 절감)
  flush(B.ashH, M.ashlar, [], false);
  flush(B.flagC, M.flag, [LAYER_CORR], false);
  flush(B.flagH, M.flag, [LAYER_HALL], false);
  flush(B.relA, M.relA, [LAYER_CORR]);
  flush(B.relB, M.relB, [LAYER_CORR]);
  flush(B.frieze, M.frieze, [LAYER_CORR]);
  flush(B.mural, M.mural, [], false);
  progress('나무와 덩굴을 심는 중…'); await tick();

  // ===================== 식생 =====================
  const inst = { A: [], B: [], C: [], D: [] };
  const stems = [];
  const stemGeo = new THREE.CylinderGeometry(0.012, 0.02, 1, 5, 1, true); stemGeo.translate(0, 0.5, 0);
  const up = V3(0, 1, 0);
  const addLeaf = (type, pos, dir, hint, s) => inst[type].push(basisMatrix(pos, dir, hint, s, s, s));
  const addStem = (a, b, thick = 1) => { const d = b.clone().sub(a); stems.push(basisMatrix(a, d, V3(1, 0.1, 0.3), thick, d.length(), thick)); };

  // 햇살 기둥이 지나가는 나뭇잎 틈
  const JBEAMS = [
    { g: V3(0.9, GROUND_Y, 3.7), r: 0.38 }, { g: V3(-1.8, GROUND_Y, 5.8), r: 0.5 },
    { g: V3(2.6, GROUND_Y, 7.4), r: 0.6 }, { g: V3(-0.7, GROUND_Y, 9.6), r: 0.45 },
  ];
  const inGap = (p, pad) => JBEAMS.some((b) => {
    const q = p.clone().sub(b.g); const s = q.dot(SUN_DIR);
    return q.addScaledVector(SUN_DIR, -s).length() < b.r + pad;
  });

  const plantA = (x, z, n, size, seed, lean = null) => {
    const Rr = rng(seed), base = V3(x, groundH(x, z), z);
    for (let k = 0; k < n; k++) {
      let yaw = k / n * Math.PI * 2 + Rr() * 0.8;
      if (lean) yaw = lean + (Rr() - 0.5) * 2.2;
      const tilt = 0.35 + Rr() * 0.7, len = size * (0.7 + Rr() * 0.45);
      const dS = V3(Math.sin(tilt) * Math.cos(yaw), Math.cos(tilt), Math.sin(tilt) * Math.sin(yaw));
      const tip = base.clone().addScaledVector(dS, len);
      addStem(base, tip, 1.2);
      const t2 = tilt + 0.8 + Rr() * 0.5;
      const dL = V3(Math.sin(t2) * Math.cos(yaw), Math.cos(t2), Math.sin(t2) * Math.sin(yaw));
      addLeaf('A', tip, dL, up, size * (0.55 + Rr() * 0.3));
    }
  };
  const plantB = (x, z, n, size, seed, lean = null) => {
    const Rr = rng(seed), base = V3(x, groundH(x, z), z);
    const top = base.clone().add(V3(0, size * 0.55, 0));
    addStem(base, top, 3.5);
    for (let k = 0; k < n; k++) {
      let yaw = k / n * Math.PI * 2 + Rr() * 0.6;
      if (lean !== null && k < n / 2) yaw = lean + (Rr() - 0.5) * 1.2;
      const tilt = 0.5 + Rr() * 0.6;
      const dL = V3(Math.sin(tilt) * Math.cos(yaw), Math.cos(tilt), Math.sin(tilt) * Math.sin(yaw));
      addLeaf('B', top.clone().add(V3(0, Rr() * 0.2, 0)), dL, up, size * (0.9 + Rr() * 0.4));
    }
  };
  const fern = (x, z, n, size, seed, y = null) => {
    const Rr = rng(seed), base = V3(x, y ?? groundH(x, z), z);
    for (let k = 0; k < n; k++) {
      const yaw = k / n * Math.PI * 2 + Rr(), tilt = 0.6 + Rr() * 0.6;
      addLeaf('D', base, V3(Math.sin(tilt) * Math.cos(yaw), Math.cos(tilt), Math.sin(tilt) * Math.sin(yaw)), up, size * (0.6 + Rr() * 0.5));
    }
  };
  // 길가의 전경 식물 (카메라 바로 옆을 스치도록)
  plantA(0.95, 5.95, 7, 1.0, 11, Math.PI * 0.95);
  plantB(-1.45, 5.3, 6, 1.7, 12, -0.15);
  plantA(-0.85, 3.95, 6, 0.95, 13, 0.1);
  plantB(1.4, 3.05, 6, 1.6, 14, Math.PI);
  plantA(-1.05, 2.25, 6, 0.85, 15, 0.2);
  plantA(1.15, 1.75, 5, 0.8, 16, Math.PI);
  plantA(0.55, 7.4, 6, 1.0, 17);
  plantB(-0.9, 7.9, 6, 1.5, 18);
  for (let k = 0; k < 34; k++) {
    const x = (R() - 0.5) * 18, z = 1.5 + R() * 15;
    if (Math.abs(x - pathX(z)) < 1.6) continue;
    (R() < 0.5 ? plantA : plantB)(x, z, 5 + Math.floor(R() * 3), 0.8 + R() * 0.9, 100 + k);
  }
  for (let k = 0; k < 110; k++) {
    const x = (R() - 0.5) * 20, z = 1.2 + R() * 16;
    if (Math.abs(x - pathX(z)) < 0.65 || (Math.abs(x) < 3 && z < 1.4)) continue;
    fern(x, z, 6, 0.5 + R() * 0.6, 200 + k);
  }
  // 신전 위에 자란 고사리
  for (let k = 0; k < 14; k++) fern(-8 + R() * 16, 0, 5, 0.5 + R() * 0.4, 400 + k, 5.06);
  for (let k = 0; k < 9; k++) fern(-6 + R() * 12, -1.6, 5, 0.5 + R() * 0.4, 420 + k, 7.92);
  // 나무
  const TREES = [[-4.6, 3.4, 0.9, 13], [5.4, 4.8, 0.85, 13], [-6.8, 8.6, 1.1, 14], [7.2, 9.8, 1.0, 14], [-3.9, 13.2, 0.8, 13],
    [3.6, 14.6, 0.9, 13], [-9.6, 4.2, 1.0, 13], [9.8, 2.4, 0.95, 13], [-11, 12, 1.1, 14], [11.5, 13, 1.0, 14], [0.8, 19, 1.2, 14],
    [-6, 18, 1.0, 14], [6.5, 20, 1.1, 14], [-7.6, 1.2, 1.0, 13], [7.9, 1.0, 0.9, 13]];
  for (const [x, z, r, h] of TREES) {
    const g = new THREE.CylinderGeometry(r * 0.55, r, h, 20, Math.round(h / 0.35), true);
    const p = g.attributes.position, seed = Math.floor(x * 13 + z * 7);
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i), py = p.getY(i), pz = p.getZ(i), yy = py + h / 2;
      const a = Math.atan2(pz, px);
      const but = 1 + 1.7 * Math.exp(-yy * 1.6) * Math.pow(0.5 + 0.5 * Math.sin(a * 5 + seed), 3);
      const nn = 1 + 0.12 * (fbm3(px * 2, py * 0.6, pz * 2, 2, seed) - 0.5);
      p.setXYZ(i, px * but * nn, py, pz * but * nn);
    }
    g.translate(x, GROUND_Y + h / 2 - 0.4, z);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3, uv.getY(i) * h / 2);
    g.computeVertexNormals();
    B.bark.push(g);
    // 가지
    for (let k = 0; k < 4; k++) {
      const a = k * 1.7 + seed, y0 = GROUND_Y + h * (0.6 + 0.1 * k);
      const b = new THREE.CylinderGeometry(0.08, 0.16, 3.2, 8, 3, true); b.translate(0, 1.6, 0);
      b.applyMatrix4(basisMatrix(V3(x, y0, z), V3(Math.cos(a), 0.7, Math.sin(a)), up, 1, 1, 1));
      B.bark.push(b);
    }
  }
  // 수관 (햇살 기둥 자리는 비워 둠)
  const canopyLeaf = (p, s) => {
    if (inGap(p, 0.35 + s * 0.4)) return;
    const a = R() * Math.PI * 2;
    addLeaf(R() < 0.6 ? 'B' : 'A', p, V3(Math.cos(a), -0.2 + R() * 0.5, Math.sin(a)), V3((R() - 0.5) * 0.4, 1, (R() - 0.5) * 0.4), s);
  };
  for (const [x, z, , h] of TREES) for (let k = 0; k < 70; k++) {
    const a = R() * 6.283, rr = Math.sqrt(R()) * 4.2;
    canopyLeaf(V3(x + Math.cos(a) * rr, GROUND_Y + h - 2.6 + R() * 3.2, z + Math.sin(a) * rr), 1.2 + R() * 1.1);
  }
  for (let k = 0; k < 520; k++) canopyLeaf(V3((R() - 0.5) * 15, 7.4 + R() * 4.2, -1.5 + R() * 15), 1.2 + R() * 1.2);
  // 덩굴
  const vine = (pts, radius, leafEvery, leafS, seed, wallNormal = null) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const len = curve.getLength();
    B.vine.push(new THREE.TubeGeometry(curve, Math.max(8, Math.ceil(len / 0.1)), radius, 5, false));
    const Rr = rng(seed);
    const n = Math.floor(len / leafEvery);
    for (let k = 1; k < n; k++) {
      const u = k / n, p = curve.getPointAt(u);
      if (wallNormal) {
        const a = Rr() * Math.PI * 2;
        addLeaf('C', p.clone().addScaledVector(wallNormal, 0.02), V3(Math.cos(a) * 0.8, -0.5 + Math.sin(a) * 0.5, 0).add(wallNormal.clone().multiplyScalar(0.25)), wallNormal, leafS * (0.7 + Rr() * 0.6));
      } else {
        const a = Rr() * Math.PI * 2;
        addLeaf('C', p, V3(Math.cos(a), -0.6 + Rr() * 0.5, Math.sin(a)), V3((Rr() - 0.5), 1, (Rr() - 0.5)), leafS * (0.7 + Rr() * 0.6));
      }
    }
  };
  const hanging = (x, z, top, bottom, seed, r = 0.014) => {
    const Rr = rng(seed), pts = [];
    for (let k = 0; k <= 7; k++) {
      const t = k / 7, w = Math.sin(t * Math.PI) * 0.25;
      pts.push(V3(x + (Rr() - 0.5) * w, lerp(top, bottom, t), z + (Rr() - 0.5) * w));
    }
    vine(pts, r, 0.17, 0.15, seed);
  };
  [[0.68, 4.3, 1.35], [-0.62, 3.45, 1.7], [0.58, 2.45, 2.15], [-0.98, 5.05, 1.0], [0.95, 5.65, 0.85], [-0.5, 1.9, 2.6], [0.75, 6.8, 1.2]].forEach(([x, z, b], k) => hanging(x, z, 8.5, b, 500 + k));
  for (let k = 0; k < 30; k++) {
    const x = (R() - 0.5) * 13, z = 1.2 + R() * 11;
    if (Math.abs(x) < 1.2 && z < 7) continue;
    hanging(x, z, 8 + R() * 2, 1.0 + R() * 4.5, 600 + k, 0.01 + R() * 0.01);
  }
  // 정면을 타고 내려오는 덩굴
  for (let k = 0; k < 16; k++) {
    let x = -8 + R() * 16;
    if (k < 4) x = [-1.75, 1.8, -2.25, 2.4][k];
    const bottom = k < 4 ? 1.6 + R() * 1.5 : 0.2 + R() * 3.5;
    const Rr = rng(700 + k), pts = [];
    for (let j = 0; j <= 8; j++) {
      const t = j / 8, y = lerp(5.0, bottom, t);
      const zf = y > 3.8 && Math.abs(x) < 2.4 ? 0.21 : (y < 3.85 && Math.abs(x) < 1.75 && Math.abs(x) > 1.3 ? 0.31 : 0.075);
      pts.push(V3(x + (Rr() - 0.5) * 0.5 * Math.sin(t * 3), y, zf + 0.04 + Rr() * 0.03));
    }
    vine(pts, 0.016, 0.14, 0.17, 700 + k, V3(0, 0, 1));
  }
  // 상인방에서 입구로 늘어진 덩굴 (카메라 머리 위)
  [[-0.9, 2.5], [-0.35, 3.0], [0.25, 3.1], [0.8, 2.6], [1.15, 2.1], [-1.15, 2.0]].forEach(([x, b], k) => hanging(x, 0.05, 3.82, b, 800 + k, 0.011));
  // 복도 입구 쪽 천장 뿌리
  [[-1.55, -1.4, 1.2], [1.6, -1.9, 1.6], [-1.6, -2.6, 2.2], [0.3, -1.3, 3.4], [1.55, -3.4, 2.4]].forEach(([x, z, b], k) => hanging(x, z, 4.4, b, 850 + k, 0.009));
  // 천장 구멍에서 빛기둥 속으로 내려온 덩굴
  for (let k = 0; k < 5; k++) {
    const a = k / 5 * Math.PI * 2 + 0.4;
    const top = OCULUS.p.clone().add(V3(Math.cos(a) * (OCULUS.r + 0.05), -0.1, Math.sin(a) * (OCULUS.r + 0.05)));
    hanging(top.x, top.z, top.y, top.y - 2.5 - R() * 3, 900 + k, 0.01);
  }
  flush(B.bark, M.bark);
  flush(B.vine, M.vine);
  const leafMeshes = [];
  for (const t of ['A', 'B', 'C', 'D']) {
    if (!inst[t].length) continue;
    const im = new THREE.InstancedMesh(leafGeo(t), M.leaf, inst[t].length);
    inst[t].forEach((m, i) => im.setMatrixAt(i, m));
    im.castShadow = true; im.receiveShadow = true; im.computeBoundingSphere();
    scene.add(im); leafMeshes.push(im);
  }
  {
    const im = new THREE.InstancedMesh(stemGeo, M.stem, stems.length);
    stems.forEach((m, i) => im.setMatrixAt(i, m));
    im.castShadow = true; im.receiveShadow = true; im.computeBoundingSphere(); scene.add(im);
  }

  // 하늘 돔 (지평선은 안개색, 위는 밝은 연무 → 잎 틈이 하얗게 탄다)
  {
    const sky = new THREE.Mesh(new THREE.SphereGeometry(70, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { uHor: U.uFogCol, uTop: { value: new THREE.Color(5.0, 5.4, 4.6) } },
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 uHor; uniform vec3 uTop; varying vec3 vD; void main(){ float t = smoothstep(-0.05, 0.6, vD.y); gl_FragColor = vec4(mix(uHor, uTop, t), 1.0); }',
    }));
    sky.position.set(0, 0, 8); sky.frustumCulled = false; sky.renderOrder = -1;
    scene.add(sky);
  }
  progress('횃불을 다는 중…'); await tick();

  // ===================== 횃불 =====================
  const torches = [];
  const ironBox = (w, h, d, pos, ry, rx = 0) => {
    const g = new THREE.BoxGeometry(w, h, d);
    _e.set(rx, ry, 0, 'YXZ'); _q.setFromEuler(_e); _m4.compose(pos, _q, _one); g.applyMatrix4(_m4);
    return g;
  };
  const makeTorch = (flame, wallN, cue, corridor, shadow) => {
    const ry = Math.atan2(wallN.x, wallN.z);
    const bowl = new THREE.LatheGeometry([[0, -0.11], [0.05, -0.105], [0.085, -0.04], [0.1, 0.0], [0.088, 0.008], [0.07, -0.03], [0, -0.035]].map(([a, b]) => new THREE.Vector2(a, b)), 14);
    bowl.translate(flame.x, flame.y, flame.z);
    B.iron.push(bowl);
    B.iron.push(ironBox(0.045, 0.045, 0.32, flame.clone().addScaledVector(wallN, -0.16).add(V3(0, -0.09, 0)), ry));
    B.iron.push(ironBox(0.035, 0.035, 0.36, flame.clone().addScaledVector(wallN, -0.17).add(V3(0, -0.22, 0)), ry, 0.75));
    B.iron.push(ironBox(0.12, 0.32, 0.03, flame.clone().addScaledVector(wallN, -0.31).add(V3(0, -0.17, 0)), ry));
    const light = new THREE.PointLight(new THREE.Color(1.0, 0.46, 0.16), 0, 16, 2);
    const base = flame.clone().add(V3(0, 0.16, 0)).addScaledVector(wallN, 0.06);
    light.position.copy(base);
    if (shadow) {
      light.castShadow = true;
      light.shadow.mapSize.set(512, 512);
      light.shadow.camera.near = 0.05; light.shadow.camera.far = 9;
      light.shadow.bias = -0.003; light.shadow.normalBias = 0.025;
      light.shadow.camera.layers.set(LAYER_CORR);
    }
    scene.add(light);
    torches.push({ flame, light, base, cue, corridor, seed: torches.length * 2.37 + 0.5, ign: 0 });
  };
  for (const t of CORR_TORCHES) {
    const flame = V3(t.side * (CORR.halfW - 0.31), 2.2, t.z);
    makeTorch(flame, V3(-t.side, 0, 0), t.cue, true, t.shadow);
  }
  for (const t of HALL_TORCHES) {
    const flame = hallPos(t.phi, HALL.R - 0.32, HALL.floorY + 2.3);
    const n = V3(HALL.cx, 0, HALL.cz).sub(flame.clone().setY(0)).normalize();
    makeTorch(flame, n, t.cue, false, false);
  }
  {
    const m = flush(B.iron, M.iron, [LAYER_CORR]);
    m.castShadow = true;
  }
  // 불꽃 빌보드
  const flameMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    uniforms: { uTime: U.uTime, uLean: U.uLean },
    vertexShader: /* glsl */`
      attribute float aIgn; attribute float aSeed;
      uniform float uTime; uniform vec3 uLean;
      varying vec2 vUv; varying float vIgn; varying float vSeed;
      void main(){
        vUv = uv; vIgn = aIgn; vSeed = aSeed;
        vec3 c = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        vec3 toC = cameraPosition - c; toC.y = 0.0; toC = normalize(toC + vec3(1e-4, 0.0, 0.0));
        vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), toC));
        float hgt = position.y;
        float fl = 0.85 + 0.15 * sin(uTime * 13.0 + aSeed * 7.0) + 0.08 * sin(uTime * 23.0 + aSeed * 3.0);
        float gw = 0.5 + 0.5 * clamp(aIgn, 0.0, 1.0);
        vec3 wp = c + right * position.x * 0.24 * gw + vec3(0.0, 1.0, 0.0) * hgt * 0.5 * aIgn * fl + uLean * hgt * hgt * 0.5 + toC * 0.02;
        gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform float uTime;
      varying vec2 vUv; varying float vIgn; varying float vSeed;
      float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
      void main(){
        if (vIgn <= 0.001) discard;
        float y = vUv.y; float x = (vUv.x - 0.5) * 2.0;
        float n = vn(vec2(x * 1.7 + vSeed, y * 3.0 - uTime * 4.2)) * 0.65 + vn(vec2(x * 4.0 - vSeed, y * 7.0 - uTime * 7.0)) * 0.35;
        x += (n - 0.5) * 0.7 * y;
        float w = mix(0.62, 0.04, pow(y, 0.85)) * (0.8 + 0.4 * n);
        float d = abs(x) / max(w, 1e-3);
        float body = (1.0 - smoothstep(0.55, 1.0, d)) * smoothstep(0.0, 0.1, y) * (1.0 - smoothstep(0.6, 1.0, y + (n - 0.5) * 0.45));
        float core = (1.0 - smoothstep(0.0, 0.55, d)) * (1.0 - smoothstep(0.08, 0.45, y));
        vec3 col = mix(vec3(1.0, 0.22, 0.03) * 4.0, vec3(1.0, 0.72, 0.36) * 14.0, core);
        float a = body * clamp(vIgn, 0.0, 1.6);
        gl_FragColor = vec4(col * a, 1.0);
      }`,
  });
  const fg = new THREE.PlaneGeometry(1, 1); fg.translate(0, 0.5, 0);
  const flames = new THREE.InstancedMesh(fg, flameMat, torches.length);
  const aIgn = new THREE.InstancedBufferAttribute(new Float32Array(torches.length), 1); aIgn.setUsage(THREE.DynamicDrawUsage);
  const aSeed = new THREE.InstancedBufferAttribute(new Float32Array(torches.map((t) => t.seed)), 1);
  fg.setAttribute('aIgn', aIgn); fg.setAttribute('aSeed', aSeed);
  torches.forEach((t, i) => { _m4.makeTranslation(t.flame.x, t.flame.y - 0.02, t.flame.z); flames.setMatrixAt(i, _m4); });
  flames.frustumCulled = false; scene.add(flames);

  // ===================== 빛기둥 정의 (후처리 적분 + 먼지 조명 공유) =====================
  const beams = [];
  for (const b of JBEAMS) beams.push({ A: b.g.clone(), U: SUN_DIR.clone(), R0: b.r, k: 0, s0: -0.4, s1: 11.5, col: new THREE.Color(1.0, 0.95, 0.78), g: 0.5, base: 0.42, kind: 'jungle' });
  {
    const tanA = OCULUS.r / (60 - OCULUS.s);
    const s0 = -1.6;
    beams.push({ A: ALTAR_TOP.clone(), U: SUN_DIR.clone(), R0: OCULUS.r + (OCULUS.s - s0) * tanA, k: -tanA, s0, s1: OCULUS.s + 1.2, col: new THREE.Color(0.86, 0.93, 1.0), g: 0.3, base: 0.055, kind: 'hall' });
  }

  // ===================== 먼지 · 불티 =====================
  const dust = (() => {
    const P = [], S = [], K = [];
    const Rr = rng(31);
    for (let k = 0; k < 700; k++) { P.push((Rr() - 0.5) * 6, GROUND_Y + Rr() * 4.5, 0.5 + Rr() * 8); S.push(Rr()); K.push(0); }
    for (let k = 0; k < 1700; k++) { P.push((Rr() - 0.5) * 3.4, Rr() * 4.6, -0.8 - Rr() * 13.8); S.push(Rr()); K.push(1); }
    const hb = beams[4];
    for (let k = 0; k < 2600; k++) {
      let p;
      if (k < 1700) {
        const s = hb.s0 + 0.4 + Rr() * (OCULUS.s - hb.s0), a = Rr() * 6.283, r = Math.sqrt(Rr()) * 1.15;
        const x = V3(1, 0, 0).cross(SUN_DIR).normalize(), y = SUN_DIR.clone().cross(x);
        p = ALTAR_TOP.clone().addScaledVector(SUN_DIR, s).addScaledVector(x, Math.cos(a) * r).addScaledVector(y, Math.sin(a) * r);
      } else p = hallPos(Rr() * 360, Math.sqrt(Rr()) * 5.2, HALL.floorY + Rr() * 7);
      P.push(p.x, p.y, p.z); S.push(Rr()); K.push(2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('aSeed', new THREE.Float32BufferAttribute(S, 1));
    g.setAttribute('aKind', new THREE.Float32BufferAttribute(K, 1));
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
      defines: { NT, NB },
      uniforms: {
        uTime: U.uTime, uTorchP: U.uTorchP, uTorchI: U.uTorchI,
        uBA: U.uBA, uBU: U.uBU, uBR: U.uBR, uBC: U.uBC,
        uFocal: U.uFocal, uN: U.uN, uFocus: U.uFocus, uResY: U.uResY, uSensorH: U.uSensorH, uProjScale: U.uProjScale, uMaxCoc: U.uMaxCoc,
        uKindAmt: U.uDustAmt,
      },
      vertexShader: /* glsl */`
        attribute float aSeed; attribute float aKind;
        uniform float uTime; uniform vec3 uTorchP[NT]; uniform float uTorchI[NT];
        uniform vec3 uBA[NB]; uniform vec3 uBU[NB]; uniform vec4 uBR[NB]; uniform vec4 uBC[NB];
        uniform float uFocal, uN, uFocus, uResY, uSensorH, uProjScale, uMaxCoc;
        uniform vec3 uKindAmt;
        varying vec3 vCol; varying float vA;
        void main(){
          vec3 p = position; float s = aSeed * 6.2831;
          p += vec3(sin(uTime * 0.13 + s * 3.1) * 0.22, sin(uTime * 0.09 + s * 1.7) * 0.14 - fract(uTime * 0.012 + aSeed) * 0.15, cos(uTime * 0.11 + s * 2.3) * 0.22);
          vec3 L = vec3(0.0);
          for (int i = 0; i < NT; i++) { vec3 d = uTorchP[i] - p; L += vec3(1.0, 0.45, 0.15) * uTorchI[i] / (dot(d, d) + 0.25); }
          for (int i = 0; i < NB; i++) {
            vec3 q = p - uBA[i]; float sb = dot(q, uBU[i]); float rho = length(q - sb * uBU[i]);
            float Rs = uBR[i].x + uBR[i].y * (sb - uBR[i].z);
            float inside = (1.0 - smoothstep(Rs * 0.55, Rs, rho)) * step(uBR[i].z, sb) * step(sb, uBR[i].w);
            L += uBC[i].rgb * inside * 60.0;
          }
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          float D = max(-mv.z, 0.05);
          float px = (0.0025 + 0.003 * fract(aSeed * 7.13)) * uProjScale / D;
          float f = uFocal * 0.001; float A = f / uN;
          float coc = abs(A * f * (D - uFocus) / (D * max(uFocus - f, 1e-3))) / (uSensorH * 0.001) * uResY * 0.5;
          coc = min(coc, uMaxCoc * 1.5);
          float bp = max(px, 1.0);
          float sz = bp + coc * 2.0;
          gl_PointSize = min(sz, 90.0);
          float tw = 0.6 + 0.4 * sin(uTime * 2.3 + s * 5.0);
          int ki = int(aKind + 0.5);
          float amt = ki == 0 ? uKindAmt.x : (ki == 1 ? uKindAmt.y : uKindAmt.z);
          vA = bp * bp / (sz * sz) * tw * amt * min(px, 1.0);
          vCol = L;
        }`,
      fragmentShader: /* glsl */`
        varying vec3 vCol; varying float vA;
        void main(){
          vec2 c = gl_PointCoord - 0.5; float r = length(c) * 2.0;
          float disk = 1.0 - smoothstep(0.7, 1.0, r);
          gl_FragColor = vec4(vCol * vA * disk, 1.0);
        }`,
    });
    const pts = new THREE.Points(g, mat); pts.frustumCulled = false; scene.add(pts);
    return pts;
  })();
  const embers = (() => {
    const T = [], S = [], P = [];
    const Rr = rng(77);
    torches.forEach((t, i) => { for (let k = 0; k < 14; k++) { P.push(0, 0, 0); T.push(i); S.push(Rr()); } });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('aTorch', new THREE.Float32BufferAttribute(T, 1));
    g.setAttribute('aSeed', new THREE.Float32BufferAttribute(S, 1));
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
      defines: { NT },
      uniforms: { uTime: U.uTime, uTorchF: U.uTorchF, uTorchIgn: U.uTorchIgn, uLean: U.uLean, uProjScale: U.uProjScale },
      vertexShader: /* glsl */`
        attribute float aTorch; attribute float aSeed;
        uniform float uTime; uniform vec3 uTorchF[NT]; uniform float uTorchIgn[NT]; uniform vec3 uLean; uniform float uProjScale;
        varying float vA;
        void main(){
          int ti = int(aTorch + 0.5);
          float sp = 0.45 + 0.5 * fract(aSeed * 13.1);
          float life = fract(uTime * sp + aSeed * 7.0);
          vec3 p = uTorchF[ti] + vec3(sin(aSeed * 40.0 + life * 6.0) * 0.07 * life, 0.25 + life * 1.0, cos(aSeed * 30.0 + life * 5.0) * 0.07 * life) + uLean * life * 0.8;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(0.012 * uProjScale / max(-mv.z, 0.1), 1.0, 6.0);
          vA = (1.0 - life) * (1.0 - life) * clamp(uTorchIgn[ti], 0.0, 1.0) * step(0.35, fract(aSeed * 5.7 + floor(uTime * sp + aSeed * 7.0) * 0.618));
        }`,
      fragmentShader: /* glsl */`
        varying float vA;
        void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(5.0, 1.6, 0.35) * vA * (1.0 - smoothstep(0.4, 1.0, r)), 1.0); }`,
    });
    const pts = new THREE.Points(g, mat); pts.frustumCulled = false; scene.add(pts);
    return pts;
  })();
  progress('보물을 닦는 중…'); await tick();

  // ===================== 보물 =====================
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, uniforms: { uS: { value: SUN_DIR } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 uS; varying vec3 vD; void main(){
      float y = vD.y; vec3 c = mix(vec3(0.09, 0.055, 0.03), vec3(0.32, 0.22, 0.12), smoothstep(-0.1, 0.9, y));
      c = mix(c, vec3(0.16, 0.1, 0.05), smoothstep(0.0, -0.6, y));
      c += vec3(0.9, 0.85, 0.75) * pow(max(dot(vD, uS), 0.0), 6.0);
      gl_FragColor = vec4(c, 1.0); }`,
  })));
  for (let k = 0; k < 6; k++) {
    const a = k / 6 * Math.PI * 2 + 0.3;
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 2.6, 0.7) }));
    s.position.set(Math.cos(a) * 9, -0.5 + (k % 2) * 1.5, Math.sin(a) * 9); envScene.add(s);
  }
  {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 30, 16, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(14, 15, 16), side: THREE.DoubleSide }));
    b.quaternion.setFromUnitVectors(V3(0, 1, 0), SUN_DIR); b.position.set(1.2, 0, -0.6); envScene.add(b);
    const o = new THREE.Mesh(new THREE.CircleGeometry(2.5, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(30, 31, 33), side: THREE.DoubleSide }));
    o.position.copy(SUN_DIR).multiplyScalar(18); o.lookAt(0, 0, 0); envScene.add(o);
    const f = new THREE.Mesh(new THREE.CircleGeometry(12, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 0.2, 0.15), side: THREE.DoubleSide }));
    f.rotation.x = -Math.PI / 2; f.position.y = -3; envScene.add(f);
  }
  const envMap = pmrem.fromScene(envScene, 0.02, 0.1, 60).texture;
  const gold = new THREE.MeshStandardMaterial({ color: new THREE.Color(1.0, 0.6, 0.17), metalness: 1, roughness: 0.5, roughnessMap: goldRough, envMap, envMapIntensity: 1.5 });
  const goldDark = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.85, 0.55, 0.2), metalness: 1, roughness: 0.4, envMap, envMapIntensity: 0.8 });
  const ruby = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.6, 0.02, 0.03), metalness: 0.1, roughness: 0.05, envMap, envMapIntensity: 2.0, flatShading: true });
  const emerald = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.02, 0.4, 0.15), metalness: 0.1, roughness: 0.05, envMap, envMapIntensity: 2.0, flatShading: true });
  const treasure = new THREE.Group();
  {
    const disc = new THREE.Group();
    const prof = [[0, 0.03], [0.012, 0.029], [0.018, 0.022], [0.022, 0.017], [0.026, 0.02], [0.03, 0.021], [0.034, 0.014], [0.05, 0.013], [0.054, 0.019], [0.058, 0.019],
      [0.062, 0.012], [0.08, 0.011], [0.084, 0.017], [0.09, 0.017], [0.094, 0.009], [0.105, 0.007], [0.108, 0.002], [0.106, 0.0], [0.0, 0.0]].map(([a, b]) => new THREE.Vector2(a, b));
    const body = new THREE.LatheGeometry(prof, 64); body.rotateX(Math.PI / 2);
    disc.add(new THREE.Mesh(body, gold));
    for (let k = 0; k < 16; k++) {
      const a = k / 16 * Math.PI * 2, L = k % 2 ? 0.145 : 0.168;
      const sh = new THREE.Shape(); sh.moveTo(0.1, -0.014); sh.lineTo(L, 0); sh.lineTo(0.1, 0.014); sh.lineTo(0.1, -0.014);
      const eg = new THREE.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.0025, bevelSegments: 1 });
      eg.rotateZ(a);
      disc.add(new THREE.Mesh(eg, gold));
    }
    const g0 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.012, 0), ruby); g0.position.z = 0.032; disc.add(g0);
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * Math.PI * 2 + 0.2, g = new THREE.Mesh(new THREE.IcosahedronGeometry(0.0055, 0), k % 2 ? ruby : emerald);
      g.position.set(Math.cos(a) * 0.072, Math.sin(a) * 0.072, 0.016); disc.add(g);
    }
    disc.position.set(0, TREASURE.y - ALTAR_TOP.y + 0.01, 0);
    disc.rotation.x = -0.2;
    treasure.add(disc);
    const stand = new THREE.LatheGeometry([[0, 0], [0.07, 0], [0.072, 0.008], [0.05, 0.014], [0.018, 0.02], [0.014, 0.12], [0.03, 0.13], [0, 0.135]].map(([a, b]) => new THREE.Vector2(a, b)), 32);
    const st = new THREE.Mesh(stand, goldDark); st.position.set(0, 0, -0.035); st.scale.set(1, 1.28, 1); treasure.add(st);
    const chal = new THREE.LatheGeometry([[0, 0], [0.035, 0], [0.038, 0.006], [0.012, 0.014], [0.008, 0.05], [0.016, 0.058], [0.008, 0.066], [0.01, 0.08],
      [0.04, 0.11], [0.05, 0.15], [0.047, 0.152], [0.037, 0.115], [0.0, 0.108]].map(([a, b]) => new THREE.Vector2(a, b)), 40);
    const ch = new THREE.Mesh(chal, gold); ch.position.set(-0.24, 0, 0.12); ch.scale.setScalar(0.95); treasure.add(ch);
    const ch2 = new THREE.Mesh(chal, goldDark); ch2.position.set(0.3, 0.012, 0.02); ch2.rotation.set(0, 0, Math.PI / 2.2); ch2.scale.setScalar(0.8); treasure.add(ch2);
    const Rr = rng(55);
    const coins = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.0028, 18), gold, 90);
    for (let k = 0; k < 90; k++) {
      const a = Rr() * 6.283, r = 0.08 + Math.sqrt(Rr()) * 0.32;
      _e.set((Rr() - 0.5) * 0.6, Rr() * 6, (Rr() - 0.5) * 0.6); _q.setFromEuler(_e);
      const pile = Math.max(0, 0.03 - r * 0.06) * Rr();
      _m4.compose(V3(Math.cos(a) * r, 0.0016 + pile + Rr() * 0.004, Math.sin(a) * r * 0.7 + 0.06), _q, _one);
      coins.setMatrixAt(k, _m4);
    }
    treasure.add(coins);
    for (let k = 0; k < 9; k++) {
      const g = new THREE.Mesh(new THREE.IcosahedronGeometry(0.009 + Rr() * 0.006, 0), k % 3 ? ruby : emerald);
      const a = Rr() * 6.283, r = 0.12 + Rr() * 0.25;
      g.position.set(Math.cos(a) * r, 0.008, Math.sin(a) * r * 0.7 + 0.06); g.rotation.set(Rr() * 3, Rr() * 3, 0); treasure.add(g);
    }
    treasure.position.copy(ALTAR_TOP);
    const n = V3(Math.cos(TREASURE_FACE_PHI * D2R), 0, Math.sin(TREASURE_FACE_PHI * D2R));
    treasure.rotation.y = Math.atan2(n.x, n.z);
    treasure.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.layers.enable(LAYER_HALL); } });
    scene.add(treasure);
  }

  // ===================== 조명 =====================
  const L = {};
  L.hemi = new THREE.HemisphereLight(new THREE.Color(0.42, 0.6, 0.46), new THREE.Color(0.1, 0.085, 0.05), 1.0);
  scene.add(L.hemi);
  L.sun = new THREE.DirectionalLight(new THREE.Color(1.0, 0.92, 0.76), 4.0);
  L.sun.position.copy(V3(0, 0, 4).addScaledVector(SUN_DIR, 40)); L.sun.target.position.set(0, 0, 4);
  L.sun.castShadow = true; L.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(L.sun.shadow.camera, { left: -15, right: 15, top: 19, bottom: -19, near: 5, far: 80 });
  L.sun.shadow.bias = -0.0004; L.sun.shadow.normalBias = 0.04;
  scene.add(L.sun, L.sun.target);
  L.spot = new THREE.SpotLight(new THREE.Color(0.95, 0.97, 1.0), 0, 0, Math.atan(OCULUS.r / (60 - OCULUS.s)) * 1.12, 0.35, 0);
  L.spot.position.copy(ALTAR_TOP).addScaledVector(SUN_DIR, 60); L.spot.target.position.copy(ALTAR_TOP);
  L.spot.castShadow = true; L.spot.shadow.mapSize.set(1024, 1024);
  L.spot.shadow.camera.near = 42; L.spot.shadow.camera.far = 66; L.spot.shadow.bias = -0.0002; L.spot.shadow.normalBias = 0.01;
  L.spot.shadow.camera.layers.set(LAYER_HALL);
  scene.add(L.spot, L.spot.target);
  L.bounce = new THREE.PointLight(new THREE.Color(0.75, 0.85, 1.0), 0, 12, 2);
  L.bounce.position.copy(ALTAR_TOP).add(V3(0.6, -0.4, 0.9)); scene.add(L.bounce);
  L.spill = new THREE.PointLight(new THREE.Color(0.7, 0.82, 1.0), 0, 10, 2);
  L.spill.position.set(0, 1.2, DOOR.slabBack - 1.2); scene.add(L.spill);
  L.glint = new THREE.PointLight(new THREE.Color(1.0, 0.8, 0.5), 0, 3, 2);
  L.glint.position.copy(TREASURE).add(hallPos(158, 0.55, 0.3).sub(V3(HALL.cx, 0, HALL.cz))); scene.add(L.glint);

  return { torches, flames, aIgn, beams, dust, embers, doorLeaves, L, M, leafMeshes, treasure };
}
