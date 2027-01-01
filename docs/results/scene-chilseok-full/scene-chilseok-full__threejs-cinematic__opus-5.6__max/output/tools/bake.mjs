// 머리, 머리카락, 손, 신, 소를 SDF(거리 함수)로 빚어 메시로 굽는다 -> src/meshes.bin
// 단위 cm 로 빚고 m 로 내보낸다. 사람 머리는 두 귀 사이가 원점, y 위, z 얼굴 앞.
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const { min, max, sqrt, abs, hypot, sin, cos, PI } = Math;
const clamp = (x, a, b) => min(b, max(a, x));
const E = (p, c, r) => { // 타원체
  const x = (p[0] - c[0]) / r[0], y = (p[1] - c[1]) / r[1], z = (p[2] - c[2]) / r[2];
  const k0 = hypot(x, y, z), k1 = hypot(x / r[0], y / r[1], z / r[2]);
  return k1 < 1e-9 ? -min(r[0], r[1], r[2]) : (k0 * (k0 - 1)) / k1;
};
const C = (p, a, b, ra, rb = ra) => { // 굵기가 변하는 캡슐
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = p[0] - a[0], py = p[1] - a[1], pz = p[2] - a[2];
  const t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), 0, 1);
  return hypot(px - bx * t, py - by * t, pz - bz * t) - (ra + (rb - ra) * t);
};
const U = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
const SUB = (a, b, k) => -U(-a, b, k);   // a 에서 b 를 파낸다
const M = (p) => [abs(p[0]), p[1], p[2]]; // 좌우 대칭

// ---------------- 얼굴 ----------------
function face(s) {
  return (p) => {
    const q = M(p);
    let d = E(p, [0, 3.3, -1.3], s.cran);
    d = U(d, E(p, [0, -1.5, 2.4], s.mass), 3.0);
    d = U(d, C(q, [s.jaw[0], s.jaw[1], -0.4], [0.8, s.chin[0] + 0.15, 5.0], s.jaw[2], 1.2), 2.2);  // 귀밑에서 턱 끝까지의 턱선
    d = U(d, E(p, [0, s.chin[0], 5.6], [1.75, 1.3, s.chin[1]]), 1.5);
    d = U(d, E(q, [3.2, -2.0, 4.7], s.cheek), 2.2);
    d = U(d, E(p, [0, 3.4, 4.9], [4.6, 3.3, 2.55]), 2.6);
    d = SUB(d, E(q, [3.15, 0.75, 9.3], [2.0, 1.15, 1.75]), 1.5);           // 눈두덩이 들어간 자리
    d = U(d, E(q, [3.05, 0.45, 6.35], [1.55, 1.0, 0.95]), 0.6);
    d = U(d, C(p, [0, 1.9, 7.1], [0, -1.1, s.nose[0] - 0.55], 0.52, 0.70), 1.3);
    d = U(d, E(p, [0, -1.65, s.nose[0]], [s.nose[1], s.nose[1] * 0.9, s.nose[1]]), 0.8);
    d = U(d, E(q, [0.8, -1.95, s.nose[0] - 0.75], [0.50, 0.46, 0.72]), 0.5);
    d = U(d, E(p, [0, -4.1, 6.45], [2.4, 1.7, 1.45]), 1.3);
    d = U(d, E(p, [0, -3.85, 7.65], [1.6, 0.42, 0.56]), 0.45);
    d = U(d, E(p, [0, -4.75, 7.45], [1.25, 0.48, 0.60]), 0.45);
    d = SUB(d, E(p, [0, -5.75, 8.6], [1.6, 0.50, 0.9]), 0.7);
    let ear = E(q, [7.35, -0.4, -1.1], [0.62, 2.35, 1.45]);
    ear = SUB(ear, E(q, [8.1, -0.1, -0.8], [0.55, 1.55, 0.85]), 0.4);
    d = U(d, ear, 0.45);
    d = U(d, C(p, [0, -5.2, -2.3], [0, -19, -3.2], s.neck, s.neck * 1.06), 1.2);
    d = U(d, E(p, s.bust[0], s.bust[1]), 2.5);                               // 깃 사이로 보이는 가슴 위쪽
    return d;
  };
}
const faceF = face({ cran: [7.1, 8.6, 8.8], mass: [5.5, 6.5, 5.5], jaw: [4.55, -4.2, 1.55], chin: [-7.25, 1.45], cheek: [2.7, 2.4, 2.35], nose: [8.65, 0.74], neck: 2.85, bust: [[0, -20.7, -0.2], [4.9, 3.6, 3.1]] });
const faceM = face({ cran: [7.4, 8.8, 9.0], mass: [5.9, 6.9, 5.7], jaw: [5.05, -4.7, 1.75], chin: [-7.9, 1.65], cheek: [2.75, 2.4, 2.25], nose: [8.9, 0.86], neck: 3.75, bust: [[0, -20.5, 0.4], [6.6, 4.2, 4.3]] });

// ---------------- 머리카락. 부위 번호: 0 머리칼, 1 장식(금/적), 2 이마띠 ----------------
function hairF(p) {
  const q = M(p);
  let d = E(p, [0, 3.5, -1.8], [7.9, 9.35, 9.6]);
  d = U(d, E(q, [5.9, -0.6, -2.2], [2.35, 4.6, 4.2]), 2.2);
  d = SUB(d, E(p, [0, -2.2, 9.2], [6.75, 9.9, 8.3]), 1.0);
  { const h = (p[1] + 2.9 - 0.50 * p[2]) * 0.894, k = max(1.4 - abs(d + h), 0) / 1.4; d = max(d, -h) + k * k * 1.4 * 0.25; }   // 귀 위를 지나 목덜미로 내려가는 옆머리 선
  d = U(d, E(p, [0, -4.4, -9.4], [4.1, 3.7, 3.3]), 1.3);                   // 쪽
  d = SUB(d, C(p, [0, 12.2, 5.5], [0, 13.6, -6], 0.45), 0.5);              // 가르마
  let k = E(p, [0, 12.6, -2.6], [3.9, 2.2, 3.3]);                          // 정수리 매듭
  // 선녀의 쌍고리
  const yw = 0.80, X0 = q[0] - 3.5, Z0 = p[2] + 2.9, X1 = X0 * cos(yw) - Z0 * sin(yw), z = X0 * sin(yw) + Z0 * cos(yw);   // 옆에서도 고리로 보이도록 비스듬히
  const a = 0.26, x = X1 * cos(a) - (q[1] - 18.4) * sin(a), y = X1 * sin(a) + (q[1] - 18.4) * cos(a);
  const e = hypot(x / 3.7, y / 5.4), ring = hypot((e - 1) * 4.1, z * 0.86) - 1.08;
  k = U(k, ring, 0.9);
  const hair = U(d, k, 0.9);
  const pin = min(C(q, [0, 13.0, 0.9], [6.4, 13.6, 0.2], 0.30), E(q, [6.7, 13.65, 0.15], [0.75, 0.75, 0.75]), E(p, [0, 13.4, 1.1], [1.25, 1.05, 0.7]));
  return [min(hair, pin), pin < hair ? 1 : 0];
}
function hairM(p) {
  const q = M(p);
  let d = E(p, [0, 3.6, -1.8], [8.1, 9.4, 9.7]);
  d = SUB(d, E(p, [0, -2.6, 9.0], [7.0, 10.0, 8.0]), 1.0);
  d = SUB(d, E(q, [8.0, -4.0, 0.4], [3.2, 5.6, 4.4]), 0.9);
  d = SUB(d, E(p, [0, -13.0, 1], [10, 7.4, 9]), 1.5);
  d = U(d, C(p, [0, 9.5, -2.4], [0, 13.6, -3.0], 4.4, 1.5), 1.6);
  d = U(d, E(p, [0, 16.0, -3.0], [2.1, 2.9, 2.1]), 0.6);                   // 상투
  const tie = E(p, [0, 13.7, -3.0], [2.0, 0.75, 2.0]);
  const slab = abs(p[1] + p[2] * 0.16 - 5.9) - 1.25;
  const band = max(E(p, [0, 3.5, -1.5], [8.45, 9.8, 10.0]), slab, -E(p, [0, 3.5, -1.5], [7.6, 9.0, 9.1])) - 0.05;
  const m = min(d, tie, band);
  return [m, m === band ? 2 : m === tie ? 1 : 0];
}

// ---------------- 손. 손목이 원점, 손끝이 -y, 손바닥이 +z, 엄지가 +x ----------------
function hand(curl) {
  const bend = (x, y, z, l, c, dx) => { const pts = [[x, y, z]]; let a = c * 0.5, px = x, py = y, pz = z; for (let i = 0; i < 3; i++) { const s = l * [0.44, 0.31, 0.25][i]; px += dx * s; py -= cos(a) * s; pz += sin(a) * s; pts.push([px, py, pz]); a += c; } return pts; };
  const F = [bend(2.30, -7.9, 0.05, 6.3, curl * 0.80, 0.03), bend(0.80, -8.4, -0.10, 7.1, curl, 0.00), bend(-0.72, -8.2, -0.05, 6.7, curl * 1.10, -0.01), bend(-2.12, -7.4, 0.15, 5.3, curl * 1.25, -0.02)];
  const T = [[2.1, -2.3, 0.6], [3.7, -4.3, 1.5], [4.0, -6.4, 2.1], [3.7, -8.1, 2.6]];
  return (p) => {
    let d = E(p, [0.05, -4.7, 0], [3.15, 4.6, 1.25]);
    d = U(d, E(p, [1.6, -3.3, 0.6], [1.6, 2.7, 1.2]), 1.2);
    d = U(d, C(p, [0, 2.6, 0], [0, -2, 0], 1.95, 2.2), 1.6);
    for (const f of F) { let k = 1e9; for (let i = 0; i < 3; i++) k = min(k, C(p, f[i], f[i + 1], 0.80 - i * 0.10, 0.72 - i * 0.10)); d = U(d, k, 0.35); }
    let t = 1e9; for (let i = 0; i < 3; i++) t = min(t, C(p, T[i], T[i + 1], 1.02 - i * 0.13, 0.90 - i * 0.13));
    return U(d, t, 0.8);
  };
}

// ---------------- 신. 발목 아래 땅이 원점, 발끝이 +z. 0 버선/발, 1 신 ----------------
function shoe(p) {
  let f = E(p, [0, 3.6, 3.5], [4.0, 4.6, 11.5]);
  f = U(f, C(p, [0, 4.5, -2.5], [0, 12, -3.0], 3.9, 4.1), 3);
  let s = E(p, [0, 1.8, 4.2], [4.7, 3.5, 13.2]);
  s = U(s, C(p, [0, 2.2, 14.5], [0, 5.2, 18.2], 1.9, 0.7), 2.2);           // 살짝 들린 코
  s = max(s, p[1] - 4.0 - max(0, p[2] - 9) * 0.35 - max(0, -p[2] - 2) * 0.28);
  const d = max(min(f, s), -p[1]);
  return [d, s < f + 0.05 ? 1 : 0];
}

// ---------------- 소. 앞다리와 뒷다리 사이 땅이 원점, 머리가 +x. 0 몸, 1 주둥이, 2 발굽, 3 뿔, 4 안쪽 귀 ----------------
function ox(p) {
  const q = [p[0], p[1], abs(p[2])];
  let d = E(p, [-6, 98, 0], [60, 36, 31]);
  d = U(d, E(p, [-58, 103, 0], [34, 33, 27]), 18);
  d = U(d, E(q, [-64, 92, 14], [24, 27, 14]), 12);
  d = U(d, E(p, [42, 106, 0], [33, 37, 26]), 18);
  d = U(d, E(p, [26, 128, 0], [30, 14, 12]), 14);                           // 어깨 혹
  d = U(d, C(p, [56, 112, 0], [98, 134, 0], 25, 17), 14);
  d = U(d, E(p, [72, 92, 0], [22, 24, 6.5]), 12);                          // 목 아래 늘어진 살
  // 머리
  let h = E(p, [108, 139, 0], [17, 15.5, 13.5]);
  h = U(h, C(p, [112, 133, 0], [136, 111, 0], 12.2, 8.8), 7);
  h = U(h, E(p, [139, 108, 0], [9, 8.2, 9.2]), 5);
  h = U(h, E(q, [114, 141, 9], [6, 4.4, 4]), 3.5);                         // 눈두덩
  h = SUB(h, E(q, [146.5, 110.5, 4.6], [2.2, 1.6, 1.6]), 1.2);             // 콧구멍
  h = SUB(h, E(p, [147, 102.5, 0], [8, 0.9, 7.5]), 1.2);                   // 입
  let ear = E([q[0], q[1] * cos(0.25) - q[2] * sin(0.25), q[1] * sin(0.25) + q[2] * cos(0.25)], [99, 128.5, 57], [4.2, 5.4, 11]);
  ear = SUB(ear, E([q[0], q[1] * cos(0.25) - q[2] * sin(0.25), q[1] * sin(0.25) + q[2] * cos(0.25)], [103.5, 128.0, 58], [2.6, 3.4, 8]), 1);
  h = U(h, ear, 2.2);
  d = U(d, h, 7);
  // 다리
  const leg = (a, b, c, e, r) => min(C(q, a, b, r[0], r[1]), C(q, b, c, r[1], r[2]), C(q, c, e, r[2] * 1.06, r[3]));
  const fl = leg([42, 86, 14], [42, 46, 14], [41, 18, 14], [43, 7, 14], [13, 7.2, 5.1, 5.6]);
  const bl = leg([-66, 84, 14], [-58, 54, 15], [-70, 37, 15], [-66, 7, 15], [17, 9.6, 6.3, 5.6]);
  d = U(d, fl, 9); d = U(d, bl, 10);
  const hoof = max(min(E(q, [45, 4, 14], [8.2, 9, 6.8]), E(q, [-64, 4, 15], [8.2, 9, 6.8])), -p[1]);
  d = U(d, hoof, 1.5); d = max(d, -p[1]);
  // 뿔
  const H = [[103, 150, 8], [104, 158, 14.5], [108, 167, 17], [115, 173, 14.5]];
  let horn = 1e9; for (let i = 0; i < 3; i++) horn = min(horn, C(q, H[i], H[i + 1], 3.3 - i * 0.95, 2.35 - i * 0.95));
  const m = min(d, horn);
  const part = horn < d ? 3 : p[1] < 8.5 ? 2 : p[0] > 131 && p[1] < 121 ? 1 : 0;
  return [m, part];
}

// ---------------- 표면 그물(Surface Nets) ----------------
function nets(f, lo, hi, step, name) {
  const g = (p) => { const r = f(p); return typeof r === 'number' ? [r, 0] : r; };
  const n = lo.map((a, i) => Math.ceil((hi[i] - a) / step) + 1), [nx, ny, nz] = n, V = new Float32Array(nx * ny * nz);
  const at = (i, j, k) => i + nx * (j + ny * k), P = (i, j, k) => [lo[0] + i * step, lo[1] + j * step, lo[2] + k * step];
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[at(i, j, k)] = g(P(i, j, k))[0];
  const id = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1), cid = (i, j, k) => i + (nx - 1) * (j + (ny - 1) * k);
  const pos = [], nor = [], part = [], idx = [];
  const ED = []; for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) ED.push([a, a | b]);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0; const v = [];
    for (let c = 0; c < 8; c++) { const w = V[at(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))]; v.push(w); if (w < 0) m |= 1 << c; }
    if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, cnt = 0;
    for (const [a, b] of ED) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; cnt++; }
    const q = P(i + x / cnt, j + y / cnt, k + z / cnt), e = step * 0.35;
    for (let it = 0; it < 2; it++) { // 표면으로 한 번 더 당긴다
      const d = g(q)[0], gx = g([q[0] + e, q[1], q[2]])[0] - g([q[0] - e, q[1], q[2]])[0], gy = g([q[0], q[1] + e, q[2]])[0] - g([q[0], q[1] - e, q[2]])[0], gz = g([q[0], q[1], q[2] + e])[0] - g([q[0], q[1], q[2] - e])[0], l = hypot(gx, gy, gz) || 1;
      if (it === 0) { const s = clamp(d, -step * 0.6, step * 0.6); q[0] -= (gx / l) * s; q[1] -= (gy / l) * s; q[2] -= (gz / l) * s; } else nor.push(gx / l, gy / l, gz / l);
    }
    id[cid(i, j, k)] = pos.length / 3; pos.push(...q); part.push(g(q)[1]);
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = V[at(i, j, k)] < 0;
    const quad = (b, p0, p1, p2, p3) => { if (a === b) return; const q = a ? [p0, p1, p2, p3] : [p0, p3, p2, p1]; idx.push(q[0], q[1], q[2], q[0], q[2], q[3]); };
    if (i < nx - 1) quad(V[at(i + 1, j, k)] < 0, id[cid(i, j - 1, k - 1)], id[cid(i, j, k - 1)], id[cid(i, j, k)], id[cid(i, j - 1, k)]);
    if (j < ny - 1) quad(V[at(i, j + 1, k)] < 0, id[cid(i - 1, j, k - 1)], id[cid(i - 1, j, k)], id[cid(i, j, k)], id[cid(i, j, k - 1)]);
    if (k < nz - 1) quad(V[at(i, j, k + 1)] < 0, id[cid(i - 1, j - 1, k)], id[cid(i, j - 1, k)], id[cid(i, j, k)], id[cid(i - 1, j, k)]);
  }
  console.log(name.padEnd(7), String(pos.length / 3).padStart(6), 'verts', String(idx.length / 3).padStart(6), 'tris');
  return { name, pos, nor, part, idx };
}

const list = [
  nets(faceF, [-8.6, -20.5, -11], [8.6, 13, 11], 0.44, 'faceF'),
  nets(faceM, [-9, -20.5, -11.5], [9, 13.5, 11], 0.46, 'faceM'),
  nets(hairF, [-10.5, -10, -14], [10.5, 27, 8], 0.60, 'hairF'),
  nets(hairM, [-9.5, -9, -12.5], [9.5, 20.5, 9.5], 0.55, 'hairM'),
  nets(hand(0.52), [-4.5, -16.5, -2.6], [6, 3, 8], 0.32, 'hand'),
  nets(hand(0.80), [-4.5, -16.5, -2.6], [6, 3, 9], 0.32, 'grip'),
  nets(shoe, [-6, -1, -11], [6, 12, 21], 0.60, 'shoe'),
  nets(ox, [-98, -2, -38], [152, 180, 38], 2.3, 'ox'),
];

// ---------------- 묶기: [u32 머리말 길이][JSON][데이터] 위치 u16, 법선 i8 + 부위 u8, 인덱스 u16 ----------------
const parts = [], head = [];
let off = 0;
const push = (b) => { const pad = (4 - (off & 3)) & 3; if (pad) { parts.push(Buffer.alloc(pad)); off += pad; } const o = off; parts.push(b); off += b.length; return o; };
for (const m of list) {
  const n = m.pos.length / 3, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (let i = 0; i < m.pos.length; i++) { lo[i % 3] = min(lo[i % 3], m.pos[i]); hi[i % 3] = max(hi[i % 3], m.pos[i]); }
  const p = new Uint16Array(n * 3), q = new Int8Array(n * 4), ix = new Uint16Array(m.idx);
  for (let i = 0; i < n * 3; i++) p[i] = Math.round(((m.pos[i] - lo[i % 3]) / (hi[i % 3] - lo[i % 3])) * 65535);
  for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) q[i * 4 + k] = Math.round(clamp(m.nor[i * 3 + k], -1, 1) * 127); q[i * 4 + 3] = m.part[i]; }
  head.push({ name: m.name, n, t: ix.length, lo: lo.map((v) => +(v / 100).toFixed(6)), hi: hi.map((v) => +(v / 100).toFixed(6)), p: push(Buffer.from(p.buffer)), q: push(Buffer.from(q.buffer)), i: push(Buffer.from(ix.buffer)) });
}
let js = JSON.stringify(head); while ((js.length + 4) & 3) js += ' ';
const len = Buffer.alloc(4); len.writeUInt32LE(js.length);
const out = resolve(dirname(fileURLToPath(import.meta.url)), '../src/meshes.bin');
const bin = Buffer.concat([len, Buffer.from(js), ...parts]);
writeFileSync(out, bin);
console.log('src/meshes.bin', (bin.length / 1024).toFixed(0), 'KB');
