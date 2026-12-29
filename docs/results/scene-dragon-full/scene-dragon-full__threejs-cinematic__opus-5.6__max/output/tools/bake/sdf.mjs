// Small SDF sculpting kit + sparse surface-nets mesher (Node only; used to bake assets).

export const smin = (a, b, k) => { const h = k - Math.abs(a - b); return h <= 0 ? Math.min(a, b) : Math.min(a, b) - h * h * 0.25 / k; };
export const smax = (a, b, k) => { const h = k - Math.abs(a - b); return h <= 0 ? Math.max(a, b) : Math.max(a, b) + h * h * 0.25 / k; };
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const mix = (a, b, t) => a + (b - a) * t;

// ---------- value/gradient noise ----------
const P = new Uint8Array(512); { let s = 1337; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const a = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } for (let i = 0; i < 512; i++) P[i] = a[i & 255]; }
const G = [[1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0], [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1], [0, 1, 1], [0, -1, 1], [0, 1, -1], [0, -1, -1], [1, 1, 0], [-1, 1, 0], [0, -1, 1], [0, -1, -1]];
export function noise3(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); x -= X; y -= Y; z -= Z;
  const u = x * x * x * (x * (x * 6 - 15) + 10), v = y * y * y * (y * (y * 6 - 15) + 10), w = z * z * z * (z * (z * 6 - 15) + 10);
  const g = (i, j, k) => { const h = G[P[(P[(P[(X + i) & 255] + Y + j) & 255] + Z + k) & 255] & 15]; return h[0] * (x - i) + h[1] * (y - j) + h[2] * (z - k); };
  return mix(mix(mix(g(0, 0, 0), g(1, 0, 0), u), mix(g(0, 1, 0), g(1, 1, 0), u), v), mix(mix(g(0, 0, 1), g(1, 0, 1), u), mix(g(0, 1, 1), g(1, 1, 1), u), v), w);
}
export const fbm3 = (x, y, z, o = 4) => { let a = .5, s = 0; for (let i = 0; i < o; i++) { s += a * noise3(x, y, z); x = x * 2.03 + 17.1; y = y * 2.03 + 3.7; z = z * 2.03 + 9.2; a *= .5; } return s; };
const hsh = (i, j, k, s) => { let h = (i * 374761393 + j * 668265263 + k * 1274126177 + s * 974634777) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// cellular noise: returns [F1, F2, id]
export function cell3(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let a = 9, b = 9, id = 0;
  for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) {
    const cx = X + i, cy = Y + j, cz = Z + k, dx = cx + hsh(cx, cy, cz, 1) - x, dy = cy + hsh(cx, cy, cz, 2) - y, dz = cz + hsh(cx, cy, cz, 3) - z, d = dx * dx + dy * dy + dz * dz;
    if (d < a) { b = a; a = d; id = hsh(cx, cy, cz, 4); } else if (d < b) b = d;
  }
  return [Math.sqrt(a), Math.sqrt(b), id];
}

// fractured rock: every cell is a flat, randomly tilted face. Returns [F2 - F1, offset of the face (-.5...5 plus tilt)]
export function facet3(x, y, z, tilt = .8) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let a = 9, b = 9, q = null;
  for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const cx = X + i, cy = Y + j, cz = Z + k, dx = cx + hsh(cx, cy, cz, 1) - x, dy = cy + hsh(cx, cy, cz, 2) - y, dz = cz + hsh(cx, cy, cz, 3) - z, d = dx * dx + dy * dy + dz * dz; if (d < a) { b = a; a = d; q = [cx, cy, cz, dx, dy, dz]; } else if (d < b) b = d; }
  const h = (n) => hsh(q[0], q[1], q[2], n) - .5; return [Math.sqrt(b) - Math.sqrt(a), h(4) - 2 * tilt * (q[3] * h(5) + q[4] * h(6) + q[5] * h(7))];
}

// ---------- sculpt: a list of primitives combined in order with smooth booleans ----------
export class Sculpt {
  constructor(base = null) { this.base = base; this.p = []; }
  _push(o) { this.p.push(o); return this; }
  // round cone a->b, radius ra->rb; flat = [axis, scale] squashes the section along an axis
  cone(a, b, ra, rb, k = .2, op = 1) {
    const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L2 = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2;
    const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], R = Math.sqrt(L2) / 2 + Math.max(ra, rb);
    return this._push({ op, k, c, R, f: (x, y, z) => { const px = x - a[0], py = y - a[1], pz = z - a[2]; const t = clamp((px * ab[0] + py * ab[1] + pz * ab[2]) / L2, 0, 1);
      const qx = px - ab[0] * t, qy = py - ab[1] * t, qz = pz - ab[2] * t; return Math.sqrt(qx * qx + qy * qy + qz * qz) - (ra + (rb - ra) * t); } });
  }
  // smooth tube through points with radii
  tube(pts, rad, k = .2, op = 1, seg = 5) {
    const q = [], r = [], n = pts.length;
    for (let i = 0; i < n - 1; i++) for (let s = 0; s < seg; s++) { const t = s / seg; q.push(cr(pts, i, t)); r.push(cr1(rad, i, t)); }
    q.push(pts[n - 1]); r.push(rad[n - 1]);
    let mn = [9e9, 9e9, 9e9], mx = [-9e9, -9e9, -9e9]; q.forEach((p, i) => { for (let a = 0; a < 3; a++) { mn[a] = Math.min(mn[a], p[a] - r[i]); mx[a] = Math.max(mx[a], p[a] + r[i]); } });
    const c = [0, 1, 2].map((a) => (mn[a] + mx[a]) / 2), R = Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) / 2;
    const S = q.slice(0, -1).map((a, i) => { const b = q[i + 1], ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; return [a[0], a[1], a[2], ab[0], ab[1], ab[2], ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2 || 1e-9, r[i], r[i + 1]]; });
    return this._push({ op, k, c, R, f: (x, y, z) => { let m = 1e9; for (const s of S) { const px = x - s[0], py = y - s[1], pz = z - s[2], t = clamp((px * s[3] + py * s[4] + pz * s[5]) / s[6], 0, 1), qx = px - s[3] * t, qy = py - s[4] * t, qz = pz - s[5] * t;
      const d = Math.sqrt(qx * qx + qy * qy + qz * qz) - (s[7] + (s[8] - s[7]) * t); if (d < m) m = d; } return m; } });
  }
  // ellipsoid with optional rotation (euler xyz in degrees)
  ell(c, r, k = .2, op = 1, rot = null) {
    const M = rot ? eul(rot) : null, R = Math.max(...r);
    return this._push({ op, k, c, R, f: (x, y, z) => { let px = x - c[0], py = y - c[1], pz = z - c[2]; if (M) { const a = M[0] * px + M[3] * py + M[6] * pz, b = M[1] * px + M[4] * py + M[7] * pz, d = M[2] * px + M[5] * py + M[8] * pz; px = a; py = b; pz = d; }
      const ax = px / r[0], ay = py / r[1], az = pz / r[2], k0 = Math.sqrt(ax * ax + ay * ay + az * az), bx = ax / r[0], by = ay / r[1], bz = az / r[2], k1 = Math.sqrt(bx * bx + by * by + bz * bz);
      return k1 < 1e-9 ? -Math.min(...r) : k0 * (k0 - 1) / k1; } });
  }
  fn(c, R, f, k = .1, op = 1) { return this._push({ op, k, c, R, f }); }
  eval(x, y, z) {
    let d = this.base ? this.base(x, y, z) : 1e3; const ax = Math.abs(x);
    for (const p of this.p) {
      const dx = ax - p.c[0], dy = y - p.c[1], dz = z - p.c[2], lb = Math.sqrt(dx * dx + dy * dy + dz * dz) - p.R;
      if (p.op > 0) { if (lb > d + p.k) continue; d = smin(d, p.f(ax, y, z), p.k); }
      else { if (-lb < d - p.k) continue; d = smax(d, -p.f(ax, y, z), p.k); }
    }
    return d;
  }
}
export function eul([rx, ry, rz]) {
  const d = Math.PI / 180, a = Math.cos(rx * d), b = Math.sin(rx * d), c = Math.cos(ry * d), e = Math.sin(ry * d), f = Math.cos(rz * d), g = Math.sin(rz * d);
  // R = Rz*Ry*Rx (row-major)
  return [f * c, f * e * b - g * a, f * e * a + g * b, g * c, g * e * b + f * a, g * e * a - f * b, -e, c * b, c * a];
}
export const cr1 = (r, i, t) => { const a = r[Math.max(i - 1, 0)], b = r[i], c = r[i + 1], d = r[Math.min(i + 2, r.length - 1)]; return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); };
export const cr = (p, i, t) => [0, 1, 2].map((k) => cr1(p.map((v) => v[k]), i, t));

// ---------- sparse surface nets ----------
export function surfaceNets(f, mn, mx, h, { B = 8, lip = 1.7, project = 3 } = {}) {
  const n = [0, 1, 2].map((a) => Math.ceil((mx[a] - mn[a]) / h)), nb = n.map((v) => Math.ceil(v / B));
  const key = (i, j, k) => i + n[0] * (j + n[1] * k), vmap = new Map(), pos = [], edges = [];
  const rad = B * h * Math.sqrt(3) / 2, S = B + 1, g = new Float32Array(S * S * S); let act = 0, ev = 0;
  for (let bk = 0; bk < nb[2]; bk++) for (let bj = 0; bj < nb[1]; bj++) for (let bi = 0; bi < nb[0]; bi++) {
    const x0 = mn[0] + bi * B * h, y0 = mn[1] + bj * B * h, z0 = mn[2] + bk * B * h;
    if (Math.abs(f(x0 + B * h / 2, y0 + B * h / 2, z0 + B * h / 2)) > rad * lip) continue;
    act++; ev += g.length;
    for (let k = 0; k < S; k++) for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) g[i + S * (j + S * k)] = f(x0 + i * h, y0 + j * h, z0 + k * h);
    for (let k = 0; k < B; k++) for (let j = 0; j < B; j++) for (let i = 0; i < B; i++) {
      const o = i + S * (j + S * k), v = [g[o], g[o + 1], g[o + S], g[o + S + 1], g[o + S * S], g[o + S * S + 1], g[o + S * S + S], g[o + S * S + S + 1]];
      let m = 0; for (let c = 0; c < 8; c++) if (v[c] < 0) m |= 1 << c; if (m === 0 || m === 255) continue;
      let sx = 0, sy = 0, sz = 0, c = 0;
      const E = (a, b) => { if ((v[a] < 0) === (v[b] < 0)) return; const t = v[a] / (v[a] - v[b]); sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; c++; };
      E(0, 1); E(2, 3); E(4, 5); E(6, 7); E(0, 2); E(1, 3); E(4, 6); E(5, 7); E(0, 4); E(1, 5); E(2, 6); E(3, 7);
      const I = bi * B + i, J = bj * B + j, K = bk * B + k;
      vmap.set(key(I, J, K), pos.length / 3); pos.push(x0 + (i + sx / c) * h, y0 + (j + sy / c) * h, z0 + (k + sz / c) * h);
      const s = v[0] < 0; if (s !== (v[1] < 0)) edges.push(I, J, K, 0, s); if (s !== (v[2] < 0)) edges.push(I, J, K, 1, s); if (s !== (v[4] < 0)) edges.push(I, J, K, 2, s);
    }
  }
  const idx = [];
  for (let e = 0; e < edges.length; e += 5) {
    const [I, J, K, a, s] = [edges[e], edges[e + 1], edges[e + 2], edges[e + 3], edges[e + 4]];
    const q = a === 0 ? [[0, 0, 0], [0, -1, 0], [0, -1, -1], [0, 0, -1]] : a === 1 ? [[0, 0, 0], [0, 0, -1], [-1, 0, -1], [-1, 0, 0]] : [[0, 0, 0], [-1, 0, 0], [-1, -1, 0], [0, -1, 0]];
    const v = q.map((o) => vmap.get(key(I + o[0], J + o[1], K + o[2]))); if (v.some((x) => x === undefined)) continue;
    if (s) idx.push(v[0], v[1], v[2], v[0], v[2], v[3]); else idx.push(v[0], v[2], v[1], v[0], v[3], v[2]);
  }
  // pull vertices onto the iso-surface, normals from the gradient
  const nor = new Float32Array(pos.length), P3 = new Float32Array(pos), e = h * .45;
  for (let i = 0; i < P3.length; i += 3) {
    let x = P3[i], y = P3[i + 1], z = P3[i + 2], gx, gy, gz;
    const grad = () => { gx = f(x + e, y, z) - f(x - e, y, z); gy = f(x, y + e, z) - f(x, y - e, z); gz = f(x, y, z + e) - f(x, y, z - e); const l = Math.hypot(gx, gy, gz) || 1; const s = l / (2 * e); gx /= l; gy /= l; gz /= l; return s; };
    for (let it = 0; it < project; it++) { const s = grad(), d = clamp(f(x, y, z) / Math.max(s, .3), -h * .5, h * .5); x -= gx * d; y -= gy * d; z -= gz * d; }
    grad(); P3[i] = x; P3[i + 1] = y; P3[i + 2] = z; nor[i] = gx; nor[i + 1] = gy; nor[i + 2] = gz;
  }
  return { pos: P3, nor, idx: new Uint32Array(idx), stats: { act, ev, v: P3.length / 3, t: idx.length / 3 } };
}
