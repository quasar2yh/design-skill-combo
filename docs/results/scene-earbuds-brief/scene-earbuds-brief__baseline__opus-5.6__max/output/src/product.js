// 결 버즈 2 — 이어버드와 케이스 조립
import {
  BufferAttribute, BufferGeometry, CanvasTexture, Group, LinearMipmapLinearFilter, Mesh, Quaternion, ShaderMaterial, GLSL3, DoubleSide, Vector2, Vector3, Vector4, Color,
} from 'three';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import modelBytes from './model.bin';
import { vertex, fragment } from './glsl.js';
import { PLATE, MOON, NOZZLE, CASE, HINGE, plateRho, plateRadius, plateZ } from './shape.js';

/* ───────── 메시 읽기 ───────── */

async function readModel() {
  await MeshoptDecoder.ready;
  const view = new DataView(modelBytes.buffer, modelBytes.byteOffset, modelBytes.byteLength);
  const hl = view.getUint32(0, true);
  const { parts } = JSON.parse(new TextDecoder().decode(modelBytes.subarray(4, 4 + hl)));
  const blob = ([o, l]) => modelBytes.subarray(4 + hl + o, 4 + hl + o + l);
  const out = {};
  for (const p of parts) {
    const n = p.vertices;
    const rawP = new Uint8Array(n * 8);
    const rawN = new Uint8Array(n * 4);
    const rawI = new Uint8Array(p.indices * 4);
    MeshoptDecoder.decodeVertexBuffer(rawP, n, 8, blob(p.pos));
    MeshoptDecoder.decodeVertexBuffer(rawN, n, 4, blob(p.nrm));
    MeshoptDecoder.decodeIndexBuffer(rawI, p.indices, 4, blob(p.idx));
    const P = new Uint16Array(rawP.buffer);
    const N = new Int16Array(rawN.buffer);
    const pos = new Float32Array(n * 3);
    const nrm = new Float32Array(n * 3);
    const ao = new Float32Array(n);
    for (let v = 0; v < n; v++) {
      for (let a = 0; a < 3; a++) pos[v * 3 + a] = p.lo[a] + (P[v * 4 + a] / 65535) * p.scale;
      ao[v] = P[v * 4 + 3] / 65535;
      let x = N[v * 2] / 32764;
      let y = N[v * 2 + 1] / 32764;
      const z = 1 - Math.abs(x) - Math.abs(y);
      if (z < 0) [x, y] = [(1 - Math.abs(y)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (y < 0 ? -1 : 1)];
      const l = Math.hypot(x, y, z);
      nrm[v * 3] = x / l;
      nrm[v * 3 + 1] = y / l;
      nrm[v * 3 + 2] = z / l;
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('normal', new BufferAttribute(nrm, 3));
    g.setAttribute('ao', new BufferAttribute(ao, 1));
    if (p.uv) {
      const rawU = new Uint8Array(n * 4);
      MeshoptDecoder.decodeVertexBuffer(rawU, n, 4, blob(p.uv));
      const U = new Int16Array(rawU.buffer);
      const uv = new Float32Array(n * 2);
      for (let q = 0; q < n * 2; q++) uv[q] = U[q] / 400;
      g.setAttribute('guv', new BufferAttribute(uv, 2));
    }
    g.setIndex(new BufferAttribute(new Uint32Array(rawI.buffer), 1));
    out[p.name] = g;
  }
  return out;
}

/* ───────── 파라메트릭 곡면 ───────── */

/** f(u, v) → [x, y, z]. 법선은 수치 미분으로 구한다. */
function surface(f, nu, nv, { ao = () => 1, flip = false, normal = null } = {}) {
  const pos = new Float32Array((nu + 1) * (nv + 1) * 3);
  const nrm = new Float32Array((nu + 1) * (nv + 1) * 3);
  const occ = new Float32Array((nu + 1) * (nv + 1));
  const idx = [];
  const e = 1e-4;
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const u = i / nu;
      const v = j / nv;
      const k = j * (nu + 1) + i;
      const p = f(u, v);
      let n;
      if (normal) n = normal(u, v, p);
      else {
        const a = f(u + e, v);
        const b = f(u - e, v);
        const vc = Math.min(Math.max(v, e), 1 - e);
        const c = f(u, vc + e);
        const d = f(u, vc - e);
        const U = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
        const V = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
        n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]];
        if (flip) n = n.map((q) => -q);
      }
      const l = Math.hypot(...n) || 1;
      pos.set(p, k * 3);
      nrm.set([n[0] / l, n[1] / l, n[2] / l], k * 3);
      occ[k] = ao(u, v);
      if (i < nu && j < nv) {
        const a0 = k;
        const b0 = k + 1;
        const c0 = k + nu + 2;
        const d0 = k + nu + 1;
        if (flip) idx.push(a0, c0, b0, a0, d0, c0);
        else idx.push(a0, b0, c0, a0, c0, d0);
      }
    }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('normal', new BufferAttribute(nrm, 3));
  g.setAttribute('ao', new BufferAttribute(occ, 1));
  g.setIndex(idx);
  return g;
}

const TAU = Math.PI * 2;

function plateGeometry() {
  const radii = new Map();
  const R = (u) => {
    if (!radii.has(u)) radii.set(u, plateRadius(u * TAU));
    return radii.get(u);
  };
  const { A, h, p, q } = PLATE;
  return surface(
    (u, v) => {
      const s = (1 - (1 - v) ** 1.8) * 0.992;
      const r = R(u) * s;
      const x = r * Math.cos(u * TAU);
      const y = r * Math.sin(u * TAU);
      return [x, y, plateZ(x, y)];
    },
    160, 44,
    {
      flip: true,
      normal: (u, v, [x, y, z]) => {
        const r = plateRho(x, y);
        const e = 1e-4;
        const gx = (plateRho(x + e, y) - plateRho(x - e, y)) / (2 * e);
        const gy = (plateRho(x, y + e) - plateRho(x, y - e)) / (2 * e);
        const k = p * Math.pow(Math.max(r, 1e-6), p - 1);
        return [k * gx, k * gy, (q * Math.pow(z, q - 1)) / Math.pow(h, q)];
      },
      ao: (u, v) => 1 - 0.45 * Math.max(0, (v - 0.86) / 0.14) ** 2,
    },
  );
}

const MOON_Z = plateZ(MOON.x, MOON.y);
const sgnpow = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);

function ringGeometry() {
  return surface(
    (u, v) => {
      const th = u * TAU;
      const a = v * TAU;
      const r = plateRadius(th) - 0.12 + 0.44 * sgnpow(Math.cos(a), 0.7);
      return [r * Math.cos(th), r * Math.sin(th), -0.02 + 0.46 * sgnpow(Math.sin(a), 0.7)];
    },
    200, 20,
  );
}

function moonGeometry() {
  return surface(
    (u, v) => {
      const a = v * Math.PI * 0.5;
      const r = MOON.r * Math.sin(a);
      return [MOON.x + r * Math.cos(u * TAU), MOON.y + r * Math.sin(u * TAU), MOON_Z - 0.35 + (MOON.lift + 0.35) * Math.cos(a)];
    },
    72, 18,
    {
      flip: true,
      normal: (u, v) => {
        const a = v * Math.PI * 0.5;
        const c = MOON.lift + 0.35;
        return [(Math.sin(a) * Math.cos(u * TAU)) / MOON.r, (Math.sin(a) * Math.sin(u * TAU)) / MOON.r, Math.cos(a) / c];
      },
      ao: (u, v) => 1 - 0.6 * Math.max(0, (v - 0.72) / 0.28) ** 2,
    },
  );
}

/** 점들을 부드럽게 잇는 균등 B-스플라인 */
function spline(points) {
  const p = [points[0], points[0], ...points, points.at(-1), points.at(-1)];
  const n = p.length - 3;
  return (t) => {
    const x = Math.min(Math.max(t, 0), 1) * n;
    const i = Math.min(Math.floor(x), n - 1);
    const f = x - i;
    const w = [(1 - f) ** 3, 3 * f ** 3 - 6 * f * f + 4, -3 * f ** 3 + 3 * f * f + 3 * f + 1, f ** 3];
    return [0, 1].map((a) => w.reduce((s, q, k) => s + q * p[i + k][a], 0) / 6);
  };
}

// 실리콘 팁 단면 (반지름, 축 방향 위치)
const TIP_PROFILE = [
  [1.72, 4.6], [1.72, 6.2], [1.74, 7.3], [2.0, 7.95], [2.7, 8.1], [3.7, 7.75], [4.75, 6.75], [5.55, 5.3], [6.05, 3.6],
  [6.15, 2.1], [5.95, 0.95], [5.55, 0.35], [5.15, 0.45], [5.1, 1.3], [5.15, 2.6], [4.85, 4.1], [4.0, 5.3], [3.1, 5.6],
  [2.9, 4.7], [2.9, 2.0], [2.9, -0.2],
];

function tipGeometry() {
  const c = spline(TIP_PROFILE);
  return surface(
    (u, v) => {
      const [r, t] = c(v);
      return [r * Math.cos(u * TAU), r * 0.9 * Math.sin(u * TAU), t];
    },
    96, 84,
    {
      flip: true,
      ao: (u, v) => {
        if (v < 0.2) return 0.12 + 0.88 * (v / 0.2) ** 1.6;
        if (v > 0.56) return 0.08 + 0.72 * (1 - Math.min((v - 0.56) / 0.22, 1)) ** 1.5;
        return 1 - 0.25 * Math.max(0, (v - 0.44) / 0.12) ** 2;
      },
    },
  );
}

function grillGeometry() {
  return surface(
    (u, v) => {
      const r = 1.8 * v;
      return [r * Math.cos(u * TAU), r * 0.9 * Math.sin(u * TAU), 6.88 + 0.3 * (1 - v * v)];
    },
    96, 6, // 팁과 분할 수를 맞춰야 맞닿는 선이 매끈하다
    { flip: true, normal: (u, v, [x, y]) => [x * 0.22, y * 0.22, 1], ao: (u, v) => 0.85 - 0.45 * v * v },
  );
}

function hingeGeometry() {
  // 끝이 둥글게 닫힌 원기둥 (초이차곡면)
  const L = 8.5;
  const R = 1.05;
  const e = 0.22;
  return surface(
    (u, v) => {
      const a = u * TAU;
      const b = (v - 0.5) * Math.PI;
      const r = R * sgnpow(Math.cos(b), e);
      return [L * sgnpow(Math.sin(b), e), r * Math.cos(a), -r * Math.sin(a)];
    },
    28, 40,
    {
      normal: (u, v) => {
        const a = u * TAU;
        const b = (v - 0.5) * Math.PI;
        const c = sgnpow(Math.cos(b), 2 - e) / R;
        return [sgnpow(Math.sin(b), 2 - e) / L, c * Math.cos(a), -c * Math.sin(a)];
      },
      ao: () => 0.5,
    },
  );
}

/* ───────── 조립 ───────── */

/** 케이스 안쪽에 상감할 이름 */
function logoTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#000';
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#fff';
  g.font = '360 168px "Hahmlet Film"';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('결 버즈 2', c.width / 2, c.height / 2 + 6);
  const t = new CanvasTexture(c);
  t.minFilter = LinearMipmapLinearFilter;
  t.anisotropy = 8;
  return t;
}

const PLATE_FLOW = {
  uFlow: { value: new Vector4(MOON.r + 0.05, 0.6, 0.47, 3.4) },
  uWave: { value: new Vector3(0.75, 0.3, 0.9) },
  uMoon: { value: new Vector2(MOON.x, MOON.y) },
};
const LID_FLOW = {
  uFlow: { value: new Vector4(3.1, 1.0, 0.46, 6.4) },
  uWave: { value: new Vector3(1.5, 0.11, 0.7) },
  uMoon: { value: new Vector2(12.5, -18.5) },
};

export async function createProduct(shared) {
  const geo = await readModel();
  const mat = (part, own = {}, opts = {}) =>
    new ShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: vertex,
      fragmentShader: fragment(part),
      uniforms: { ...shared, ...own },
      ...opts,
    });

  const uBall = { value: [new Vector4(0, 1e5, 0, 1), new Vector4(0, 1e5, 0, 1)] };
  const uLed = { value: 0 };

  const M = {
    plate: mat('plate', PLATE_FLOW),
    moon: mat('moon', { uMoon: PLATE_FLOW.uMoon }),
    ring: mat('metal', { uTint: { value: new Color(0.42, 0.405, 0.39) }, uRough: { value: 0.085 }, uGate: { value: 0 } }),
    hinge: mat('metal', { uTint: { value: new Color(0.16, 0.155, 0.15) }, uRough: { value: 0.16 }, uGate: { value: 1 } }),
    shell: mat('shell'),
    tip: mat('tip', {}, { side: DoubleSide }),
    grill: mat('grill'),
    base: mat('base', { uBall, uLed, uLogo: { value: logoTexture() } }),
    lid: mat('lid', LID_FLOW),
  };

  const G = {
    plate: plateGeometry(),
    ring: ringGeometry(),
    moon: moonGeometry(),
    tip: tipGeometry(),
    grill: grillGeometry(),
    hinge: hingeGeometry(),
  };

  function bud(mirror) {
    const g = new Group(); // 회전·이동용
    const body = new Group(); // 좌우 대칭용
    if (mirror) body.scale.x = -1;
    const add = (ge, ma, parent = body) => {
      const m = new Mesh(ge, ma);
      parent.add(m);
      return m;
    };
    add(G.plate, M.plate);
    add(G.ring, M.ring);
    add(G.moon, M.moon);
    add(geo.shell, M.shell);
    const nozzle = new Group();
    const d = new Vector3(...NOZZLE.d);
    nozzle.quaternion.copy(new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), d));
    nozzle.position.set(...NOZZLE.o).addScaledVector(d, NOZZLE.tipAt);
    add(G.tip, M.tip, nozzle);
    add(G.grill, M.grill, nozzle);
    body.add(nozzle);
    g.add(body);
    return { group: g, nozzle };
  }

  const right = bud(false);
  const left = bud(true);

  const box = new Group();
  box.add(new Mesh(geo.base, M.base));
  const lid = new Group();
  lid.position.set(0, HINGE.y, HINGE.z);
  const lidMesh = new Mesh(geo.lid, M.lid);
  lidMesh.position.set(0, -HINGE.y, -HINGE.z);
  lid.add(lidMesh);
  box.add(lid);
  const hinge = new Mesh(G.hinge, M.hinge);
  hinge.position.set(0, HINGE.y - 0.3, HINGE.z + 0.95);
  box.add(hinge);

  return {
    right,
    left,
    box,
    /** 0 = 닫힘, 1 = 활짝 열림 */
    setLid(open) {
      lid.rotation.x = -open * 1.92;
    },
    uBall,
    uLed,
  };
}

/** 케이스 안에 앉은 자리 (side: +1 오른쪽, -1 왼쪽) */
export const seatPosition = (side) => new Vector3(side * CASE.seatX, CASE.seatY, CASE.seatZ);
