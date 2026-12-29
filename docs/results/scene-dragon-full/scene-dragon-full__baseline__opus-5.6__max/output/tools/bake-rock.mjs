// 바위 조각 6종 → src/assets/rock.bin
// 절리면(평면)으로 깎은 각기둥 여러 개를 합쳐 날카로운 바위를 만들고, 런타임에서 조합해 봉우리를 쌓는다.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { MeshoptSimplifier } from 'meshoptimizer';
import { surfaceNets, smoothstep, clamp, smin, smax, vnoise } from './sdf-lib.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, '../src/assets/rock.bin');
await MeshoptSimplifier.ready;

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const nrmz = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const fbm = (x, y, z) => vnoise(x, y, z) * 0.55 + vnoise(x * 2.1 + 7, y * 2.1, z * 2.1) * 0.28 + vnoise(x * 4.3, y * 4.3 + 3, z * 4.3) * 0.17;

// 각기둥 하나: 옆면 절리 + 위쪽 비스듬한 면
function prism(R, { w, d, h, cx = 0, cz = 0, y0 = -1, sides = 6, tilt = 0.14, topTilt = 0.32, chips = 5, yaw = 0 }) {
  const planes = [];
  for (let i = 0; i < sides; i++) {
    const a = yaw + ((i + (R() - 0.5) * 0.55) / sides) * Math.PI * 2;
    const n = nrmz([Math.cos(a), (R() - 0.35) * tilt * 2, Math.sin(a)]);
    planes.push([n, Math.hypot(Math.cos(a) * w, Math.sin(a) * d) * (0.86 + R() * 0.24)]);
  }
  const top = 2 + Math.floor(R() * 2);
  for (let i = 0; i < top; i++) { const a = R() * 6.283, t = topTilt * (0.35 + R()); planes.push([nrmz([Math.cos(a) * t, 1, Math.sin(a) * t]), h * (0.9 + R() * 0.12)]); }
  for (let i = 0; i < chips; i++) { const a = R() * 6.283, y = -0.1 + R() * 1.0, n = nrmz([Math.cos(a), y, Math.sin(a)]); const s = Math.hypot(n[0] * w, n[1] * h, n[2] * d) * (0.86 + R() * 0.18); planes.push([n, s]); }
  return (x, y, z) => {
    x -= cx; z -= cz;
    let m = -1e9;
    for (let i = 0; i < planes.length; i++) { const p = planes[i], v = x * p[0][0] + y * p[0][1] + z * p[0][2] - p[1]; m = m < -1e8 ? v : smax(m, v, 0.035); }
    return Math.max(m, y0 - y);
  };
}

function rock(seed, { parts, w, d, h, spreadX = 0.7, spreadZ = 0.7, grooves = 7, rough = 0.05, tilt, topTilt }) {
  const R = rng(seed), P = [], yaw = R() * 6;
  for (let i = 0; i < parts; i++) {
    const k = i === 0 ? 1 : 0.42 + R() * 0.4, a = (i / parts) * 6.283 + R() * 1.4, q = i === 0 ? 0 : 0.75 + R() * 0.45;
    P.push(prism(R, { w: w * k, d: d * k, h: h * (i === 0 ? 1 : 0.3 + R() * 0.62), cx: Math.cos(a) * w * spreadX * q, cz: Math.sin(a) * d * spreadZ * q, y0: -h * 0.35, sides: 5 + Math.floor(R() * 3), yaw: yaw + (R() - 0.5) * 0.35, tilt, topTilt }));
  }
  const G = Array.from({ length: grooves }, () => ({ n: nrmz([(R() - 0.5) * 0.5, 1, (R() - 0.5) * 0.5]), o: -h * 0.3 + R() * h * 1.25, w: 0.03 + R() * 0.05, d: 0.03 + R() * 0.07 }));
  const V = Array.from({ length: 4 }, () => { const a = yaw + R() * 6.283; return { n: nrmz([Math.cos(a), (R() - 0.5) * 0.3, Math.sin(a)]), o: (R() - 0.5) * w * 1.3, w: 0.025 + R() * 0.03, d: 0.05 + R() * 0.08 }; });
  return (x, y, z) => {
    let m = 1e9;
    for (const p of P) m = Math.min(m, p(x, y, z));
    if (m > 0.6) return m - 0.2;
    // 층리와 세로 균열
    const wob = (vnoise(x * 0.9, y * 0.9, z * 0.9) - 0.5) * 0.3;
    for (const g of G) { const t = Math.abs(x * g.n[0] + y * g.n[1] + z * g.n[2] - g.o + wob); m += g.d * smoothstep(g.w, 0, t); }
    for (const g of V) { const t = Math.abs(x * g.n[0] + y * g.n[1] + z * g.n[2] - g.o + wob); m += g.d * smoothstep(g.w, 0, t); }
    m -= rough * (fbm(x * 1.6, y * 1.6, z * 1.6) - 0.5) * 2 + rough * 0.45 * (fbm(x * 5, y * 5, z * 5) - 0.5);
    return m;
  };
}

function bake(name, fn, min, max, h, target) {
  const m = surfaceNets(fn, min, max, h, { refine: 2, eps: h * 0.5, lip: 1.8 });
  const [idx, err] = MeshoptSimplifier.simplify(m.idx, m.pos, 3, target * 3, 0.02, ['LockBorder']);
  const n0 = m.pos.length / 3, order = new Int32Array(n0).fill(-1); let c = 0; const I = [];
  for (const v of idx) { if (order[v] < 0) order[v] = c++; I.push(order[v]); }
  const pos = new Uint16Array(c * 3), nrm = new Int8Array(c * 2), ao = new Uint8Array(c);
  for (let v = 0; v < n0; v++) {
    const o = order[v]; if (o < 0) continue;
    const p = [m.pos[v * 3], m.pos[v * 3 + 1], m.pos[v * 3 + 2]], q = [m.nrm[v * 3], m.nrm[v * 3 + 1], m.nrm[v * 3 + 2]];
    for (let e = 0; e < 3; e++) pos[o * 3 + e] = Math.round(clamp((p[e] - min[e]) / (max[e] - min[e]), 0, 1) * 65535);
    const s = Math.abs(q[0]) + Math.abs(q[1]) + Math.abs(q[2]) || 1; let ox = q[0] / s, oy = q[1] / s;
    if (q[2] < 0) { const A = (1 - Math.abs(oy)) * (ox >= 0 ? 1 : -1), B = (1 - Math.abs(ox)) * (oy >= 0 ? 1 : -1); ox = A; oy = B; }
    nrm[o * 2] = Math.round(ox * 127); nrm[o * 2 + 1] = Math.round(oy * 127);
    let occ = 0, ws = 0;
    for (let i = 1; i <= 5; i++) { const d = h * Math.pow(1.8, i), w = 1 / (1 + i * 0.3); occ += w * clamp(1 - fn(p[0] + q[0] * d, p[1] + q[1] * d, p[2] + q[2] * d) / d, 0, 1); ws += w; }
    ao[o] = Math.round(255 * clamp(1 - occ / ws, 0, 1));
  }
  const bytes = []; let prev = 0;
  for (const i of I) { let d = i - prev; prev = i; d = d >= 0 ? d * 2 : -d * 2 - 1; while (d > 127) { bytes.push((d & 127) | 128); d >>>= 7; } bytes.push(d); }
  console.log(name, 'raw', n0, '→ verts', c, 'tris', I.length / 3, 'err', err.toFixed(4));
  return { name, n: c, tri: I.length / 3, min, max, data: { pos, nrm, ao, idx: new Uint8Array(bytes) } };
}

const t0 = Date.now();
const B = (w, h, d) => [[-w, -h * 0.42, -d], [w, h * 1.15, d]];
const defs = [
  ['colA', rock(11, { parts: 6, w: 1.0, d: 0.9, h: 3.0, topTilt: 0.45 }), ...B(2.6, 3.0, 2.5), 0.062, 3400],
  ['colB', rock(29, { parts: 7, w: 0.9, d: 1.1, h: 2.6, topTilt: 0.7, tilt: 0.2 }), ...B(2.6, 2.6, 2.8), 0.062, 3400],
  ['fin', rock(47, { parts: 5, w: 1.5, d: 0.55, h: 2.7, topTilt: 0.9, tilt: 0.16 }), ...B(3.6, 2.7, 1.7), 0.062, 3000],
  ['slab', rock(61, { parts: 6, w: 1.5, d: 1.3, h: 0.8, topTilt: 0.16, tilt: 0.3, grooves: 4 }), ...B(3.6, 0.95, 3.2), 0.055, 3000],
  ['boulA', rock(83, { parts: 3, w: 1.0, d: 0.85, h: 0.95, spreadX: 0.5, spreadZ: 0.5, topTilt: 0.8, tilt: 0.45, grooves: 3 }), ...B(2.2, 1.15, 2.0), 0.045, 2400],
  ['boulB', rock(97, { parts: 4, w: 1.1, d: 0.9, h: 0.8, spreadX: 0.6, spreadZ: 0.6, topTilt: 0.7, tilt: 0.5, grooves: 3 }), ...B(2.5, 1.0, 2.2), 0.045, 2400],
];
const meshes = defs.map((a) => bake(...a));
const chunks = []; let off = 0;
const head = meshes.map(({ name, n, tri, min, max, data }) => {
  const o = { name, n, tri, min, max, at: {} };
  for (const [k, a] of Object.entries(data)) { while (off % 4) { chunks.push(Buffer.from([0])); off++; } o.at[k] = [off, a.byteLength]; chunks.push(Buffer.from(a.buffer, a.byteOffset, a.byteLength)); off += a.byteLength; }
  return o;
});
const js = Buffer.from(JSON.stringify(head)), pad = Buffer.alloc((4 - ((js.length + 4) % 4)) % 4, 32), len = Buffer.alloc(4); len.writeUInt32LE(js.length + pad.length);
const gz = zlib.gzipSync(Buffer.concat([len, js, pad, ...chunks]), { level: 9 });
fs.writeFileSync(OUT, gz);
console.log('gz', gz.length, Date.now() - t0, 'ms');
