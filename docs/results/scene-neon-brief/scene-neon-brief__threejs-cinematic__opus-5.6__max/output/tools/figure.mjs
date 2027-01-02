// Sculpts the person in the alley as a signed distance field and meshes it with surface nets.
// npm run figure  ->  dist/assets/figure.bin
//
// Layout: u32 count of parts, then per part: u32 nv, u32 ni, i16 pos[3*nv] (1/16384 m, y offset 1 m),
//         i8 oct-normal[2*nv], u8 material[nv], pad to 4, u16 index[ni], pad to 4.
import fs from 'fs';
import path from 'path';
import { MeshoptSimplifier } from 'meshoptimizer';
const proj = path.resolve(import.meta.dirname, '..');
await MeshoptSimplifier.ready;

const { hypot, min, max, abs, sin, cos, exp, atan2, sqrt, floor, sign, PI } = Math;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const smin = (a, b, k) => { const h = clamp(0.5 + (0.5 * (b - a)) / k); return lerp(b, a, h) - k * h * (1 - h); };
const smax = (a, b, k) => -smin(-a, -b, k);
const ell = (x, y, z, rx, ry, rz) => { const k0 = hypot(x / rx, y / ry, z / rz), k1 = hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz)); return k1 < 1e-9 ? -min(rx, ry, rz) : (k0 * (k0 - 1)) / k1; };
const cone = (p, a, b, r1, r2) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = p[0] - a[0], py = p[1] - a[1], pz = p[2] - a[2]; const h = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)); return hypot(px - bx * h, py - by * h, pz - bz * h) - lerp(r1, r2, h); };
const along = (p, a, b) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2]; return clamp(((p[0] - a[0]) * bx + (p[1] - a[1]) * by + (p[2] - a[2]) * bz) / (bx * bx + by * by + bz * bz)); };
const h3 = (x, y, z) => { const s = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - floor(s); };
const vn = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); const L = (a, b, c) => h3(i + a, j + b, k + c); return lerp(lerp(lerp(L(0, 0, 0), L(1, 0, 0), u), lerp(L(0, 1, 0), L(1, 1, 0), u), v), lerp(lerp(L(0, 0, 1), L(1, 0, 1), u), lerp(L(0, 1, 1), L(1, 1, 1), u), v), w) * 2 - 1; };
const table = (rows) => (y) => { let i = 0; while (i < rows.length - 2 && y > rows[i + 1][0]) i++; const a = rows[max(0, i - 1)], b = rows[i], c = rows[i + 1], d = rows[min(rows.length - 1, i + 2)]; const t = clamp((y - b[0]) / (c[0] - b[0])), t2 = t * t, t3 = t2 * t; return b.slice(1).map((_, k) => { k++; const m0 = ((c[k] - a[k]) / (c[0] - a[0])) * (c[0] - b[0]), m1 = ((d[k] - b[k]) / (d[0] - b[0])) * (c[0] - b[0]); return (2 * t3 - 3 * t2 + 1) * b[k] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * c[k] + (t3 - t2) * m1; }); };

// half widths of the coat by height: rx, rz, centre x, centre z
const COAT = table([[0.40, 0.262, 0.212, -0.012, 0.022], [0.56, 0.246, 0.195, -0.010, 0.016], [0.74, 0.224, 0.176, -0.006, 0.010], [0.92, 0.199, 0.156, -0.002, 0.006], [1.03, 0.176, 0.136, 0, 0.006], [1.08, 0.168, 0.128, 0, 0.008], [1.16, 0.181, 0.136, 0, 0.016], [1.28, 0.197, 0.141, 0, 0.022], [1.38, 0.176, 0.118, 0, 0.014], [1.46, 0.085, 0.080, 0, 0.0], [1.5, 0.06, 0.06, 0, -0.004]]);
const SHL = [-0.168, 1.376, 0.006], SHR = [0.168, 1.382, 0.0];
const ELL = [-0.262, 1.105, 0.062], WRL = [-0.196, 0.925, -0.052];      // left hand in the pocket
const ELR = [0.262, 1.120, -0.012], WRR = [0.140, 1.225, -0.196];        // right hand on the umbrella
const MAT = { COAT: 0, HAIR: 1, SKIN: 2, PANTS: 3, SHOE: 4, BELT: 5 };

function coat(p) {
  const [x, y, z] = p, [rx, rz, cx, cz] = COAT(clamp(y, 0.4, 1.5));
  const X = x - cx, Z = z - cz, ph = atan2(Z / rz, X / rx);
  // drapery: gathers under the belt opening into folds toward the hem
  const dn = sstep(1.05, 0.42, y), up = sstep(1.09, 1.16, y) * sstep(1.34, 1.2, y);
  const w = y * 1.35;
  let f = 0.50 * sin(ph * 5 + 0.9 + w * 0.6) + 0.34 * sin(ph * 8 - 1.7 - w * 1.1) + 0.26 * sin(ph * 13 + 2.2 + w * 1.7);
  f = sign(f) * abs(f) ** 0.8;
  let s = 1 + f * (0.010 + 0.072 * dn) * sstep(1.06, 0.98, y) + up * 0.020 * (sin(ph * 15 + 1.1) * 0.6 + sin(ph * 23 + y * 9) * 0.4) * sstep(1.26, 1.12, y);
  let d = (hypot(X / (rx * s), Z / (rz * s)) - 1) * min(rx, rz);
  // pulled creases across the back and the seat
  d -= 0.0050 * vn(x * 9 + y * 7, y * 15 - abs(x) * 9, z * 8) * sstep(1.42, 1.34, y) + 0.0022 * vn(x * 26, y * 34, z * 26);
  const back = sstep(0.02, 0.06, Z);
  d += 0.0065 * exp(-((X / 0.0055) ** 2)) * back * sstep(0.86, 0.80, y);      // centre vent
  d += 0.0022 * exp(-((X / 0.004) ** 2)) * back * sstep(0.84, 0.9, y);         // centre seam
  const flap = 1.245 + 0.030 * (1 - (X / 0.17) ** 2);                           // storm flap of a trench coat
  d -= 0.0075 * sstep(flap - 0.004, flap + 0.004, y) * back * sstep(1.44, 1.38, y);
  d = smax(d, y - 1.455, 0.02); d = smax(d, 0.405 + 0.008 * sin(ph * 3 + 1) - y, 0.012);
  return d;
}
const belt = (p) => { const [x, y, z] = p, [rx, rz, cx, cz] = COAT(1.078), yy = y - 1.078 - 0.012 * (x - cx) ; return smax((hypot((x - cx) / rx, (z - cz) / rz) - 1) * min(rx, rz) - 0.0065, abs(yy) - 0.021, 0.006); };
function sleeve(p, a, b, c, r) {
  const t1 = along(p, a, b), t2 = along(p, b, c);
  let d = smin(cone(p, a, b, r[0], r[1]), cone(p, b, c, r[1] + 0.003, r[2]), 0.03);
  const q = hypot(p[0] - b[0], p[1] - b[1], p[2] - b[2]); // elbow bunching
  d -= 0.0048 * sin(q * 95) * exp(-q * q / 0.011) + 0.0032 * vn(p[0] * 24, p[1] * 32, p[2] * 24);
  d -= 0.004 * sstep(0.93, 0.96, t2) + 0 * t1; // cuff strap
  return d;
}
function collar(p) { // turned up against the rain
  const [x, y, z] = p, t = (y - 1.425) / 0.115, lean = 0.012 * t; const r = lerp(0.078, 0.107, clamp(t)) + 0.006 * sin(atan2(z, x) * 3 + 0.6);
  const d = abs(hypot(x, (z - 0.004 - lean) * 0.93) - r) - 0.0062; const top = 1.535 + 0.016 * (z / 0.1) + 0.006 * sin(x * 40);
  return smax(smax(d, y - top, 0.006), 1.415 - y, 0.01);
}
function body(p) {
  const out = []; const y = p[1];
  let c = coat(p); c = smin(c, cone(p, SHL, SHR, 0.060, 0.060), 0.055);
  c = smin(c, sleeve(p, [SHL[0] - 0.022, SHL[1] - 0.006, SHL[2]], ELL, WRL, [0.060, 0.052, 0.046]), 0.022);
  c = smin(c, sleeve(p, [SHR[0] + 0.022, SHR[1] - 0.006, SHR[2]], ELR, WRR, [0.060, 0.052, 0.044]), 0.022);
  c = smin(c, collar(p), 0.008);
  out.push([c, MAT.COAT], [belt(p), MAT.BELT]);
  out.push([cone(p, [0, 1.40, 0.0], [0, 1.54, -0.008], 0.052, 0.049), MAT.SKIN]);
  if (y > 1.1 && p[0] > 0.02) { const h = smin(ell(p[0] - 0.128, y - 1.252, p[2] + 0.226, 0.034, 0.046, 0.030), cone(p, [0.115, 1.262, -0.246], [0.150, 1.258, -0.244], 0.013, 0.012), 0.012); out.push([h, MAT.SKIN]); }
  if (y < 0.72) {
    for (const s of [-1, 1]) {
      const k = s < 0 ? 0 : -0.035; // weight on the left leg
      let l = cone(p, [s * 0.082, 0.62, 0.01], [s * 0.094, 0.10, 0.012 + k], 0.072, 0.052); l -= 0.0032 * vn(p[0] * 20, y * 30, p[2] * 20) + 0.003 * sin(y * 70 + s) * sstep(0.24, 0.1, y);
      l = smax(l, 0.052 - y, 0.01); out.push([l, MAT.PANTS]);
      const sx = p[0] - s * 0.098 - s * 0.008, sz = p[2] - k; let f = smin(ell(sx, y - 0.045, sz + 0.055, 0.043, 0.046, 0.125), ell(sx, y - 0.052, sz - 0.012, 0.036, 0.056, 0.058), 0.03); f = smax(f, 0.0 - y, 0.004); out.push([f, MAT.SHOE]);
    }
  }
  return best(out);
}
function head(p) {
  const [x, y, z] = p, ph = atan2(z, x), out = [];
  const face = smin(ell(x, y - 1.640, z + 0.016, 0.074, 0.100, 0.088), ell(x, y - 1.585, z + 0.030, 0.056, 0.052, 0.062), 0.03); out.push([smin(face, cone(p, [0, 1.50, -0.004], [0, 1.58, -0.01], 0.049, 0.05), 0.02), MAT.SKIN]);
  // short bob, damp, parted strands
  let h = ell(x, y - 1.655, z - 0.008, 0.093, 0.110, 0.107);
  const sk = smax((hypot(x / (0.094 + 0.06 * (1.63 - y)), (z - 0.008) / (0.104 + 0.05 * (1.63 - y))) - 1) * 0.094, abs(y - 1.60) - 0.066, 0.02); h = smin(h, sk, 0.03);
  const str = sin(ph * 34 + 2.5 * sin(y * 26 + ph * 3)) * 0.5 + sin(ph * 61 + y * 40) * 0.3 + sin(ph * 15 + 1) * 0.5; h -= 0.0030 * str * sstep(1.77, 1.66, y);
  const cut = 1.541 + 0.010 * sin(ph * 9 + 1) + 0.008 * sin(ph * 23) + 0.010 * (x / 0.09); h = smax(h, cut - y, 0.005);
  h = smax(h, -ell(x, y - 1.615, z + 0.10, 0.060, 0.082, 0.07), 0.015); out.push([h, MAT.HAIR]);
  out.push([ell(abs(x) - 0.082, y - 1.625, z + 0.002, 0.012, 0.030, 0.02), MAT.SKIN]);
  return best(out);
}
const best = (l) => { let b = l[0]; for (const q of l) if (q[0] < b[0]) b = q; return b; };

function mesh(f, lo, hi, h, target) {
  const n = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / h) + 1), [nx, ny, nz] = n, V = new Float32Array(nx * ny * nz), id = (i, j, k) => (k * ny + j) * nx + i;
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[id(i, j, k)] = f([lo[0] + i * h, lo[1] + j * h, lo[2] + k * h])[0];
  const pos = [], map = new Int32Array(nx * ny * nz).fill(-1), idx = [];
  const C = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], EG = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0; const v = C.map(([a, b, c], q) => { const t = V[id(i + a, j + b, k + c)]; if (t < 0) m |= 1 << q; return t; }); if (m === 0 || m === 255) continue;
    let s = [0, 0, 0], c = 0; for (const [a, b] of EG) { if (((m >> a) & 1) === ((m >> b) & 1)) continue; const t = v[a] / (v[a] - v[b]); for (let q = 0; q < 3; q++) s[q] += C[a][q] + (C[b][q] - C[a][q]) * t; c++; }
    map[id(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + s[0] / c) * h, lo[1] + (j + s[1] / c) * h, lo[2] + (k + s[2] / c) * h);
  }
  const q4 = (a, b, c, d, fl) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (fl) idx.push(a, b, c, a, c, d); else idx.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = V[id(i, j, k)] < 0;
    if (a !== V[id(i + 1, j, k)] < 0) q4(map[id(i, j - 1, k - 1)], map[id(i, j, k - 1)], map[id(i, j, k)], map[id(i, j - 1, k)], a);
    if (a !== V[id(i, j + 1, k)] < 0) q4(map[id(i - 1, j, k - 1)], map[id(i - 1, j, k)], map[id(i, j, k)], map[id(i, j, k - 1)], a);
    if (a !== V[id(i, j, k + 1)] < 0) q4(map[id(i - 1, j - 1, k)], map[id(i, j - 1, k)], map[id(i, j, k)], map[id(i - 1, j, k)], a);
  }
  let P = new Float32Array(pos), I = new Uint32Array(idx);
  // pull the vertices onto the surface, one Newton step
  const g = (p, e = 0.0015) => { const d = (i) => { const a = [...p], b = [...p]; a[i] += e; b[i] -= e; return f(a)[0] - f(b)[0]; }; const v = [d(0), d(1), d(2)], l = hypot(...v) || 1; return v.map((x) => x / l); };
  for (let i = 0; i < P.length; i += 3) { const p = [P[i], P[i + 1], P[i + 2]], d = f(p)[0], n2 = g(p); for (let q = 0; q < 3; q++) P[i + q] -= n2[q] * clamp(d, -h * 0.5, h * 0.5) * 0.8; }
  const raw = I.length / 3; const [S, err] = MeshoptSimplifier.simplify(I, P, 3, target * 3, 0.02, []);
  const re = new Map(), vs = [], out = new Uint32Array(S.length); S.forEach((v, i) => { let t = re.get(v); if (t === undefined) { t = vs.length; re.set(v, t); vs.push(v); } out[i] = t; });
  const Q = new Float32Array(vs.length * 3), N = new Float32Array(vs.length * 3), M = new Uint8Array(vs.length);
  vs.forEach((v, i) => { const p = [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]]; Q.set(p, i * 3); N.set(g(p, 0.0026), i * 3); M[i] = f(p)[1]; });
  console.log('mesh', raw, '->', S.length / 3, 'triangles', vs.length, 'vertices', 'err', err.toFixed(4));
  return { Q, N, M, I: out };
}

const t0 = Date.now();
const parts = [mesh(body, [-0.36, -0.01, -0.34], [0.36, 1.58, 0.30], 0.0072, 17000), mesh(head, [-0.13, 1.48, -0.15], [0.13, 1.79, 0.15], 0.0042, 5200)];
const bufs = [Buffer.from(new Uint32Array([parts.length]).buffer)];
const pad = (b) => (b.length % 4 ? Buffer.concat([b, Buffer.alloc(4 - (b.length % 4))]) : b);
for (const { Q, N, M, I } of parts) {
  const nv = M.length, p = new Int16Array(nv * 3), n = new Int8Array(nv * 2);
  for (let i = 0; i < nv; i++) {
    p[i * 3] = Math.round(Q[i * 3] * 16384); p[i * 3 + 1] = Math.round((Q[i * 3 + 1] - 1) * 16384); p[i * 3 + 2] = Math.round(Q[i * 3 + 2] * 16384);
    let [a, b, c] = [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]]; const l = abs(a) + abs(b) + abs(c); a /= l; b /= l; if (c < 0) { const s = a; a = (1 - abs(b)) * (a >= 0 ? 1 : -1); b = (1 - abs(s)) * (b >= 0 ? 1 : -1); } n[i * 2] = Math.round(a * 127); n[i * 2 + 1] = Math.round(b * 127);
  }
  bufs.push(Buffer.from(new Uint32Array([nv, I.length]).buffer), pad(Buffer.from(p.buffer)), pad(Buffer.from(n.buffer)), pad(Buffer.from(M)), pad(Buffer.from(new Uint16Array(I).buffer)));
}
const out = Buffer.concat(bufs); fs.writeFileSync(path.join(proj, 'dist/assets/figure.bin'), out);
console.log('figure.bin', (out.length / 1024).toFixed(0), 'KB', ((Date.now() - t0) / 1000).toFixed(1) + 's');
