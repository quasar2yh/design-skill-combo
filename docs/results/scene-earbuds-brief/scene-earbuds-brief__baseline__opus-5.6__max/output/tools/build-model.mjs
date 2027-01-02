// 제품 모델 생성기
// 거리함수(SDF)로 정의한 이어버드 셸과 케이스를 메시로 뽑고, 법선·AO를 구워 src/model.bin 으로 저장한다.
// 실행: npm run model
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import { NOZZLE, CASE, plateRho } from '../src/shape.js';

await MeshoptEncoder.ready;
await MeshoptSimplifier.ready;

/* ───────── SDF 도구 ───────── */

// 3차 smooth-min: 곡률까지 이어져 반사가 꺾이지 않는다.
const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - (h * h * h * k) / 6;
};
const smax = (a, b, k) => -smin(-a, -b, k);

const ellipsoid = (x, y, z, a, b, c) => {
  const k0 = Math.hypot(x / a, y / b, z / c);
  const k1 = Math.hypot(x / (a * a), y / (b * b), z / (c * c));
  return k1 < 1e-9 ? -Math.min(a, b, c) : (k0 * (k0 - 1)) / k1;
};

/** o에서 d 방향으로 뻗은 둥근 원뿔 */
const roundCone = (x, y, z, o, d, len, r0, r1) => {
  const px = x - o[0];
  const py = y - o[1];
  const pz = z - o[2];
  const t = Math.min(Math.max((px * d[0] + py * d[1] + pz * d[2]) / len, 0), 1);
  const s = t * len;
  return Math.hypot(px - d[0] * s, py - d[1] * s, pz - d[2] * s) - (r0 + (r1 - r0) * t);
};

/* ───────── 이어버드 ───────── */

const SHELL_DEPTH = 8.4;

/** 플레이트 아래쪽 몸통. 위쪽 단면은 플레이트 외곽과 정확히 일치한다. */
function shellBody(x, y, z) {
  // 아래로 갈수록 노즐 쪽으로 기운다
  const t = Math.max(-z, 0);
  const sx = x + 0.018 * t * t + 0.05 * t;
  const sy = y - 0.004 * t * t;
  const rho = plateRho(sx, sy) * 1.012;
  const m = 2.25;
  const g = Math.pow(Math.pow(rho, m) + Math.pow(Math.abs(z) / SHELL_DEPTH, m), 1 / m);
  const r = Math.hypot(sx, sy, z);
  return g < 1e-6 ? -8 : r * (1 - 1 / g);
}

function budShell(x, y, z) {
  let d = shellBody(x, y, z);
  // 귀 안쪽(컨차)에 닿는 볼록한 부분
  d = smin(d, ellipsoid(x + 2.9, y + 0.9, z + 5.6, 6.6, 6.5, 5.2), 4.2);
  d = smin(d, roundCone(x, y, z, NOZZLE.o, NOZZLE.d, NOZZLE.len, NOZZLE.r0, NOZZLE.r1), 4.6);
  // 링과 맞닿는 윗면에서 자른다
  return smax(d, z + 0.18, 0.25);
}

/** 실리콘 팁의 대략적인 부피 (AO·케이스 홈 계산용) */
function tipProxy(x, y, z) {
  const c = NOZZLE.tipAt + 4.0;
  const px = x - (NOZZLE.o[0] + NOZZLE.d[0] * c);
  const py = y - (NOZZLE.o[1] + NOZZLE.d[1] * c);
  const pz = z - (NOZZLE.o[2] + NOZZLE.d[2] * c);
  const t = px * NOZZLE.d[0] + py * NOZZLE.d[1] + pz * NOZZLE.d[2];
  const r = Math.sqrt(Math.max(px * px + py * py + pz * pz - t * t, 0));
  return ellipsoid(r, t, 0, 5.9, 4.0, 5.9);
}

const plateProxy = (x, y, z) =>
  Math.max((plateRho(x, y) - 1) * 9.5, Math.abs(z - 0.9) - 1.3);

const budAll = (x, y, z) => Math.min(budShell(x, y, z), tipProxy(x, y, z), plateProxy(x, y, z));

/* ───────── 케이스 ───────── */

function pebble(x, y, z, off) {
  const a = CASE.A - off;
  const b = CASE.B - off;
  const c = CASE.C - off;
  const yy = y - CASE.yc;
  const e = Math.pow(Math.pow(Math.abs(x) / a, CASE.n) + Math.pow(Math.abs(z) / b, CASE.n), CASE.m / CASE.n);
  const g = Math.pow(e + Math.pow(Math.abs(yy) / c, CASE.m), 1 / CASE.m);
  const r = Math.hypot(x, yy, z);
  return g < 1e-6 ? -c : r * (1 - 1 / g);
}

/** 이어버드가 들어앉는 홈 */
function seat(x, y, z) {
  const s = x < 0 ? -1 : 1;
  const lx = s * x - CASE.seatX;
  const ly = -(z - CASE.seatZ);
  const lz = y - CASE.seatY;
  const body = shellBody(lx, ly, Math.min(lz, 0)) - 0.32;
  let d = smin(body, ellipsoid(lx + 2.9, ly + 0.9, lz + 5.6, 6.9, 6.8, 5.5), 4.2);
  d = smin(d, tipProxy(lx, ly, lz) - 0.45, 1.2);
  return d;
}

function caseBase(x, y, z) {
  let d = pebble(x, y, z, 0);
  d = smax(d, y - (CASE.split - 0.07), 1.1);
  d = smax(d, -y, 1.0);
  const cav = Math.max(seat(x, y, z), pebble(x, y, z, 1.7));
  return smax(d, -cav, 0.7);
}

function caseLid(x, y, z) {
  let d = pebble(x, y, z, 0);
  d = smax(d, CASE.split + 0.07 - y, 1.1);
  return smax(d, -pebble(x, y, z, 1.75), 0.7);
}

/* ───────── 서피스 넷 ───────── */

const EDGES = [
  [0, 1], [2, 3], [4, 5], [6, 7],
  [0, 2], [1, 3], [4, 6], [5, 7],
  [0, 4], [1, 5], [2, 6], [3, 7],
];

function surfaceNets(sdf, min, max, h) {
  const n = [0, 1, 2].map((a) => Math.ceil((max[a] - min[a]) / h) + 1);
  const [nx, ny, nz] = n;
  const F = new Float32Array(nx * ny * nz);
  const at = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) F[at(i, j, k)] = sdf(min[0] + i * h, min[1] + j * h, min[2] + k * h);

  const id = new Int32Array(nx * ny * nz).fill(-1);
  const P = [];
  const c = new Float64Array(8);
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        let mask = 0;
        for (let q = 0; q < 8; q++) {
          c[q] = F[at(i + (q & 1), j + ((q >> 1) & 1), k + ((q >> 2) & 1))];
          if (c[q] < 0) mask |= 1 << q;
        }
        if (mask === 0 || mask === 255) continue;
        let x = 0;
        let y = 0;
        let z = 0;
        let m = 0;
        for (const [a, b] of EDGES) {
          if (c[a] < 0 === c[b] < 0) continue;
          const t = c[a] / (c[a] - c[b]);
          x += (a & 1) + t * ((b & 1) - (a & 1));
          y += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1));
          z += ((a >> 2) & 1) + t * (((b >> 2) & 1) - ((a >> 2) & 1));
          m++;
        }
        id[at(i, j, k)] = P.length / 3;
        P.push(min[0] + (i + x / m) * h, min[1] + (j + y / m) * h, min[2] + (k + z / m) * h);
      }

  const I = [];
  const quad = (a, b, c2, d, flip) => {
    if (a < 0 || b < 0 || c2 < 0 || d < 0) return;
    const D = (p, q) =>
      (P[p * 3] - P[q * 3]) ** 2 + (P[p * 3 + 1] - P[q * 3 + 1]) ** 2 + (P[p * 3 + 2] - P[q * 3 + 2]) ** 2;
    const t = D(a, c2) <= D(b, d) ? [a, b, c2, a, c2, d] : [b, c2, d, b, d, a];
    if (flip) for (let q = 0; q < 6; q += 3) [t[q + 1], t[q + 2]] = [t[q + 2], t[q + 1]];
    I.push(...t);
  };
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const f = F[at(i, j, k)] < 0;
        if (f !== F[at(i + 1, j, k)] < 0)
          quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !f);
        if (f !== F[at(i, j + 1, k)] < 0)
          quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !f);
        if (f !== F[at(i, j, k + 1)] < 0)
          quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !f);
      }

  // 정점을 실제 표면 위로 옮기고, 법선은 거리함수의 기울기로 구한다
  const count = P.length / 3;
  const pos = new Float32Array(P);
  const nrm = new Float32Array(count * 3);
  const e = 0.012;
  for (let v = 0; v < count; v++) {
    let [x, y, z] = [pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]];
    let g = [0, 1, 0];
    for (let it = 0; it < 5; it++) {
      g = [
        (sdf(x + e, y, z) - sdf(x - e, y, z)) / (2 * e),
        (sdf(x, y + e, z) - sdf(x, y - e, z)) / (2 * e),
        (sdf(x, y, z + e) - sdf(x, y, z - e)) / (2 * e),
      ];
      const l2 = Math.max(g[0] ** 2 + g[1] ** 2 + g[2] ** 2, 1e-6);
      const s = sdf(x, y, z) / l2;
      const lim = Math.max(-0.5 * h, Math.min(0.5 * h, s));
      if (it < 4) {
        x -= g[0] * lim;
        y -= g[1] * lim;
        z -= g[2] * lim;
      }
    }
    const l = Math.hypot(...g) || 1;
    pos.set([x, y, z], v * 3);
    nrm.set([g[0] / l, g[1] / l, g[2] / l], v * 3);
  }
  return { pos, nrm, idx: new Uint32Array(I) };
}

/* ───────── AO ───────── */

function bakeAO(mesh, sdf, reach, rays = 72) {
  const n = mesh.pos.length / 3;
  const ao = new Float32Array(n);
  const dirs = [];
  for (let i = 0; i < rays; i++) {
    const u = (i + 0.5) / rays;
    const r = Math.sqrt(u);
    const a = i * 2.399963;
    dirs.push([r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - u)]);
  }
  for (let v = 0; v < n; v++) {
    const N = mesh.nrm.subarray(v * 3, v * 3 + 3);
    const P = mesh.pos.subarray(v * 3, v * 3 + 3);
    const up = Math.abs(N[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let T = [up[1] * N[2] - up[2] * N[1], up[2] * N[0] - up[0] * N[2], up[0] * N[1] - up[1] * N[0]];
    const tl = Math.hypot(...T);
    T = T.map((q) => q / tl);
    const B = [N[1] * T[2] - N[2] * T[1], N[2] * T[0] - N[0] * T[2], N[0] * T[1] - N[1] * T[0]];
    let open = 0;
    for (const d of dirs) {
      const D = [0, 1, 2].map((a) => T[a] * d[0] + B[a] * d[1] + N[a] * d[2]);
      let t = 0.12;
      let vis = 1;
      while (t < reach) {
        const s = sdf(P[0] + D[0] * t + N[0] * 0.05, P[1] + D[1] * t + N[1] * 0.05, P[2] + D[2] * t + N[2] * 0.05);
        if (s < 0.01) {
          vis = Math.min(1, (t / reach) ** 2);
          break;
        }
        t += Math.max(s * 0.9, 0.12);
      }
      open += vis;
    }
    ao[v] = open / rays;
  }
  return ao;
}

/* ───────── 경량화와 저장 ───────── */

function simplify(mesh, extra, targetTris, weight = 0.35) {
  const n = mesh.pos.length / 3;
  const attr = new Float32Array(n * 4);
  for (let v = 0; v < n; v++) {
    attr.set(mesh.nrm.subarray(v * 3, v * 3 + 3), v * 4);
    attr[v * 4 + 3] = extra.ao[v];
  }
  const [idx, err] = MeshoptSimplifier.simplifyWithAttributes(
    mesh.idx, mesh.pos, 3, attr, 4, [weight, weight, weight, 0.1], null, targetTris * 3, 1, ['ErrorAbsolute', 'RegularizeLight'],
  );
  const [remap, unique] = MeshoptEncoder.reorderMesh(idx, true, true);
  const pick = (src, k) => {
    const out = new Float32Array(unique * k);
    for (let v = 0; v < n; v++)
      if (remap[v] !== 0xffffffff) for (let q = 0; q < k; q++) out[remap[v] * k + q] = src[v * k + q];
    return out;
  };
  const out = { idx, pos: pick(mesh.pos, 3), nrm: pick(mesh.nrm, 3), err };
  for (const [key, a] of Object.entries(extra)) out[key] = pick(a, a.length / n);
  return out;
}

const blobs = [];
let offset = 0;
const push = (u8) => {
  const o = offset;
  blobs.push(u8);
  offset += u8.length;
  return [o, u8.length];
};

function pack(name, m) {
  const n = m.pos.length / 3;
  const lo = [0, 1, 2].map((a) => Infinity);
  const hi = [0, 1, 2].map((a) => -Infinity);
  for (let v = 0; v < n; v++)
    for (let a = 0; a < 3; a++) {
      lo[a] = Math.min(lo[a], m.pos[v * 3 + a]);
      hi[a] = Math.max(hi[a], m.pos[v * 3 + a]);
    }
  const scale = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]);
  const P = new Uint16Array(n * 4);
  const N = new Int16Array(n * 2);
  for (let v = 0; v < n; v++) {
    for (let a = 0; a < 3; a++) P[v * 4 + a] = Math.round(((m.pos[v * 3 + a] - lo[a]) / scale) * 65535);
    P[v * 4 + 3] = Math.round(Math.min(Math.max(m.ao[v], 0), 1) * 255) * 257;
    let [x, y, z] = m.nrm.subarray(v * 3, v * 3 + 3);
    const s = Math.abs(x) + Math.abs(y) + Math.abs(z);
    x /= s;
    y /= s;
    if (z < 0) [x, y] = [(1 - Math.abs(y)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (y < 0 ? -1 : 1)];
    N[v * 2] = Math.round(x * 8191) * 4;
    N[v * 2 + 1] = Math.round(y * 8191) * 4;
  }
  const part = {
    name,
    vertices: n,
    indices: m.idx.length,
    lo,
    scale,
    pos: push(MeshoptEncoder.encodeVertexBuffer(new Uint8Array(P.buffer), n, 8)),
    nrm: push(MeshoptEncoder.encodeVertexBuffer(new Uint8Array(N.buffer), n, 4)),
  };
  if (m.uv) {
    const U = new Int16Array(n * 2);
    for (let q = 0; q < n * 2; q++) U[q] = Math.round(m.uv[q] * 400);
    part.uv = push(MeshoptEncoder.encodeVertexBuffer(new Uint8Array(U.buffer), n, 4));
  }
  part.idx = push(MeshoptEncoder.encodeIndexBuffer(new Uint8Array(m.idx.buffer, m.idx.byteOffset, m.idx.byteLength), m.idx.length, 4));
  return part;
}

/** 뚜껑 윗면을 따라 잰 길이. 결의 간격이 옆면에서도 고르게 유지된다. */
function lidUV(pos) {
  const n = pos.length / 3;
  const uv = new Float32Array(n * 2);
  const top = (x, z) => {
    const e = Math.pow(Math.pow(Math.abs(x) / CASE.A, CASE.n) + Math.pow(Math.abs(z) / CASE.B, CASE.n), CASE.m / CASE.n);
    return CASE.C * Math.pow(Math.max(1 - e, 0), 1 / CASE.m);
  };
  const arc = (f, end) => {
    const steps = 160;
    let s = 0;
    let py = f(0);
    let pt = 0;
    for (let i = 1; i <= steps; i++) {
      // 끝으로 갈수록 가팔라지므로 간격을 촘촘히
      const t = end * (1 - (1 - i / steps) ** 2);
      const y = f(t);
      s += Math.hypot(t - pt, y - py);
      pt = t;
      py = y;
    }
    return s;
  };
  for (let v = 0; v < n; v++) {
    const x = pos[v * 3];
    const z = pos[v * 3 + 2];
    uv[v * 2] = Math.sign(x) * arc((t) => top(t, z * 0.6), Math.abs(x));
    uv[v * 2 + 1] = Math.sign(z) * arc((t) => top(x * 0.985, t), Math.abs(z));
  }
  return uv;
}

const quick = process.argv.includes('--quick');
const parts = [];
const job = (name, sdf, aoSdf, min, max, h, tris, reach, uv) => {
  const t0 = performance.now();
  const raw = surfaceNets(sdf, min, max, quick ? h * 1.6 : h);
  // AO는 경량화한 뒤 굽는다 (정점 수가 훨씬 적다)
  const blank = { ao: new Float32Array(raw.pos.length / 3) };
  const m = simplify(raw, blank, tris);
  m.ao = bakeAO(m, aoSdf, reach, quick ? 24 : 96);
  if (uv) m.uv = uv(m.pos);
  parts.push(pack(name, m));
  console.log(
    name.padEnd(10),
    `정점 ${raw.pos.length / 3} → ${m.pos.length / 3}`,
    `삼각형 ${raw.idx.length / 3} → ${m.idx.length / 3}`,
    `오차 ${m.err.toFixed(4)}mm`,
    `${((performance.now() - t0) / 1000).toFixed(1)}s`,
  );
};

job('shell', budShell, budAll, [-14, -12, -15.5], [13, 12.5, 1.2], 0.2, 20000, 14);
job('base', caseBase, caseBase, [-33, -1.2, -25], [33, 17, 25], 0.28, 36000, 16);
job('lid', caseLid, caseLid, [-33, 14.5, -25], [33, 28, 25], 0.26, 36000, 16, lidUV);

const header = new TextEncoder().encode(JSON.stringify({ parts }));
const pad = (4 - (header.length % 4)) % 4;
const out = new Uint8Array(4 + header.length + pad + offset);
new DataView(out.buffer).setUint32(0, header.length + pad, true);
out.set(header, 4);
out.fill(32, 4 + header.length, 4 + header.length + pad);
let o = 4 + header.length + pad;
for (const b of blobs) {
  out.set(b, o);
  o += b.length;
}
const file = fileURLToPath(new URL('../src/model.bin', import.meta.url));
writeFileSync(file, out);
console.log(`src/model.bin ${(out.length / 1024).toFixed(0)} KB`);
