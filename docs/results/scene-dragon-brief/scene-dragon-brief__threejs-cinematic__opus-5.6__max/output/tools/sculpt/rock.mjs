// The summit: a granite pinnacle with vertical joints, a hollow on top where the dragon has slept, drifted snow.
import { smin, smax, clamp, mix, sstep } from './sdf.mjs';

const H = (x, y, z, s) => { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(s | 0, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
export function noise(x, y, z, s = 0) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * u * (u * (u * 6 - 15) + 10); v = v * v * v * (v * (v * 6 - 15) + 10); w = w * w * w * (w * (w * 6 - 15) + 10);
  const a = mix(mix(H(i, j, k, s), H(i + 1, j, k, s), u), mix(H(i, j + 1, k, s), H(i + 1, j + 1, k, s), u), v), b = mix(mix(H(i, j, k + 1, s), H(i + 1, j, k + 1, s), u), mix(H(i, j + 1, k + 1, s), H(i + 1, j + 1, k + 1, s), u), v);
  return mix(a, b, w) * 2 - 1;
}
export const fbm = (x, y, z, o, s = 0) => { let a = 0.5, r = 0; for (let i = 0; i < o; i++) { r += a * noise(x, y, z, s + i); x = x * 2.03 + 1.7; y = y * 2.03 + 9.2; z = z * 2.03 + 3.1; a *= 0.5; } return r; };
export const ridged = (x, y, z, o, s = 0) => { let a = 0.5, r = 0, w = 1; for (let i = 0; i < o; i++) { let n = 1 - Math.abs(noise(x, y, z, s + i)) * 1.7; n = Math.max(n, 0); n *= n; r += a * n * w; w = clamp(n * 1.8, 0, 1); x = x * 2.05 + 5.1; y = y * 2.05 + 1.3; z = z * 2.05 + 7.7; a *= 0.5; } return r; };
// fractured blocks: inside every cell the surface is one tilted plane, stepped in or out -> flat faces, sharp arrises
function joints(x, y, z, sx, sy, s, off, tilt) {
  const X = x / sx, Y = y / sy, Z = z / sx, i = Math.floor(X), j = Math.floor(Y), k = Math.floor(Z); let a = 9, b = 9, A = null, Bc = null;
  for (let q = -1; q < 2; q++) for (let r = -1; r < 2; r++) for (let t = -1; t < 2; t++) {
    const I = i + q, J = j + r, K = k + t, px = I + 0.10 + 0.80 * H(I, J, K, s) - X, py = J + 0.10 + 0.80 * H(I, J, K, s + 1) - Y, pz = K + 0.10 + 0.80 * H(I, J, K, s + 2) - Z;
    const d = Math.max(Math.abs(px + pz * 0.35), Math.abs(pz - px * 0.35), Math.abs(py) * 0.95) * 0.55 + Math.hypot(px, py, pz) * 0.45;
    if (d < a) { b = a; Bc = A; a = d; A = [I, J, K, px, py, pz]; } else if (d < b) { b = d; Bc = [I, J, K, px, py, pz]; }
  }
  const pl = (c) => { const [I, J, K, px, py, pz] = c, an = H(I, J, K, s + 4) * 6.283, ty = (H(I, J, K, s + 5) - 0.5) * 0.7; return (H(I, J, K, s + 3) - 0.5) * off - ((px * Math.cos(an) + pz * Math.sin(an)) * sx + py * sy * ty) * tilt; };
  const e = (b - a) * sx, t = sstep(0, 0.045 * sx, e), oa = pl(A);
  return t < 1 ? mix((oa + pl(Bc)) / 2, oa, t) : oa;
}

const RAD = [[-170, 104], [-120, 70], [-85, 49], [-60, 36.5], [-42, 29], [-26, 23.4], [-14, 19.0], [-8, 16.6], [-4, 14.6], [-1.5, 14.2], [0.5, 14.8], [6, 14.8]];
const radAt = (y) => { if (y <= RAD[0][0]) return RAD[0][1]; const n = RAD.length; if (y >= RAD[n - 1][0]) return RAD[n - 1][1]; let i = 0; while (y > RAD[i + 1][0]) i++; const t = (y - RAD[i][0]) / (RAD[i + 1][0] - RAD[i][0]); return mix(RAD[i][1], RAD[i + 1][1], t * t * (3 - 2 * t) * 0.5 + t * 0.5); };
// [x, z, top y, radius at top, flare per metre, lean x, lean z]
const SPIRES = [
  [-17.4, -7.6, 17.0, 1.3, 0.33, -0.10, -0.05], [-14.2, -12.4, 8.2, 1.1, 0.34, -0.03, -0.10], [16.4, -8.8, 9.6, 1.3, 0.36, 0.08, -0.04], [14.0, -13.2, 4.4, 1.0, 0.36, 0.05, -0.08], [-19.2, 1.6, 4.6, 1.0, 0.38, -0.08, 0.04], [18.6, 0.2, 2.6, 1.2, 0.42, 0.05, 0.0],
  [-39, -10, -17, 2.4, 0.42, -0.04, 0.0], [-33, 14, -33, 2.2, 0.45, -0.05, 0.05], [36, 6, -23, 2.4, 0.42, 0.05, 0.02], [29, 27, -40, 2.6, 0.48, 0.05, 0.05], [-14, 37, -44, 2.6, 0.50, 0.0, 0.05], [9, -40, -28, 2.6, 0.45, 0.02, -0.05], [-47, 24, -52, 3.0, 0.52, -0.05, 0.05], [52, -20, -46, 3.0, 0.50, 0.05, 0.0],
];
export function macro(x, y, z) {
  const r = Math.hypot(x, z), an = Math.atan2(x, z);
  const m = 1 + 0.13 * noise(Math.sin(an) * 1.4, Math.cos(an) * 1.4, y * 0.012, 40) + 0.07 * noise(Math.sin(an) * 3.4, Math.cos(an) * 3.4, y * 0.03, 41);
  let d = (r - radAt(y) * (1 + (m - 1) * sstep(1, -12, y))) * 0.80;
  // hollow top: a shallow bowl, lower towards the front and at the gap where the sun comes up
  const rim = sstep(7, 13.5, r), top = -0.15 + rim * (0.75 + 0.7 * noise(Math.sin(an) * 2.2, Math.cos(an) * 2.2, 0, 42)) - 0.45 * sstep(6, 13, z) - 1.0 * sstep(-6, -13, z) * sstep(12, 6, Math.abs(x)) + 0.18 * noise(x * 0.22, 0, z * 0.22, 43);
  d = smax(d, y - top, 1.6);
  for (const [sx, sz, ty, r0, fl, lx, lz] of SPIRES) {
    const dy = ty - y; if (dy < -14 && d < 4) continue;
    const px = x - sx - lx * -dy, pz = z - sz - lz * -dy, q = Math.hypot(px, pz) * (1 + 0.16 * noise(px * 0.25, y * 0.08, pz * 0.25, 44));
    let s = dy > 0 ? (q - r0 - fl * dy - 0.9 * Math.sqrt(dy + 0.2) * 0.5) * 0.88 : Math.hypot(Math.max(q - r0, 0), -dy);
    d = smin(d, s, 2.2);
  }
  return d;
}
const flat = (x, y, z) => sstep(12.5, 9.5, Math.hypot(x, z)) * sstep(-3, -0.8, y) * sstep(3, 1.2, y);
export function rockD(x, y, z) {
  const m = macro(x, y, z);
  if (m > 7 || m < -7) return m;
  const f = flat(x, y, z), gap = sstep(-5, -8, z) * sstep(13, 9, Math.abs(x)) * sstep(-4, -1, y), k = 1 - Math.max(0.70 * f, 0.62 * gap);
  const wx = x + 1.1 * noise(x * 0.07, y * 0.04, z * 0.07, 50), wz = z + 1.1 * noise(x * 0.07, y * 0.04, z * 0.07, 51), wy = y + 0.16 * x + 0.08 * z;
  let d = m + joints(wx, wy, wz, 7.4, 17, 60, 3.0 * k, 0.34 * k) + joints(wx + 3, wy, wz, 2.9, 6.4, 70, 1.05 * k, 0.40 * k);
  if (Math.abs(d) < 1.4) {
    d += joints(wx, wy, wz + 5, 1.05, 2.0, 80, 0.30, 0.34) * (1 - 0.5 * gap);
    if (Math.hypot(x, z) < 24 && y > -14) d += joints(wx + 9, wy, wz, 0.42, 0.62, 85, 0.085, 0.30);
    d += 0.10 * fbm(x * 0.6, y * 0.45, z * 0.6, 3, 90);
  }
  return d;
}
export function snowD(x, y, z) {
  const e = 0.35, m = macro(x, y, z); if (m > 3 || m < -3) return m + 2;
  let nx = macro(x + e, y, z) - macro(x - e, y, z), ny = macro(x, y + e, z) - macro(x, y - e, z), nz = macro(x, y, z + e) - macro(x, y, z - e); const l = Math.hypot(nx, ny, nz) || 1; ny /= l;
  const up = sstep(0.55, 0.92, ny), drift = 0.22 * noise(x * 0.16 + 4, 0, z * 0.30, 100) + 0.10 * noise(x * 0.5, 0, z * 0.9, 101) + 0.025 * noise(x * 2.1, 0, z * 3.4, 102);
  return m + 2.2 * (1 - up) - 0.10 - drift;
}
export function rockField() {
  return { custom: true, d: (x, y, z) => { const r = rockD(x, y, z); return smin(r, snowD(x, y, z), 0.22); } };
}
export const snowAmount = (x, y, z) => sstep(-0.10, 0.12, rockD(x, y, z) - snowD(x, y, z));
