// The product as functions (millimetres): SDFs for the organic parts, explicit surfaces for everything
// that carries a sharp highlight (blade, lid, bowl, bezels), so edges are made of clean loops.
import { BUD, CASE, lidHeight, lidStoneFrame } from '../src/shape.js';
import { smin, rmax, ellipsoid, unevenCapsule, roundCone } from './mesher.mjs';

export const B = BUD, C = CASE;
const H = B.topY - B.botY;
export const outline = (x, y) => unevenCapsule(x, B.topY - y, B.rTop, B.rBot, H);
export const faceZ = (x, y) => B.zFace - (x * x) / (2 * B.domeX) - ((y - B.domeYc) ** 2) / (2 * B.domeY);

/* ---------- blade: outline parameter s in [0,1), profile parameter in rows ---------- */
const sb = (B.rTop - B.rBot) / H, ca = Math.sqrt(1 - sb * sb), phi0 = Math.asin(sb); // side lines lean by phi0
const arcTop = B.rTop * (Math.PI + 2 * phi0), arcBot = B.rBot * (Math.PI - 2 * phi0), side = H * ca, PER = arcTop + arcBot + 2 * side;
// returns foot point on the axis, outward normal and local radius
export function bladeOutline(s) {
  let d = (((s % 1) + 1) % 1) * PER;
  if (d < arcTop) { const a = -phi0 + d / B.rTop; return { k: [0, B.topY], n: [Math.cos(a), Math.sin(a)], r: B.rTop }; }
  d -= arcTop;
  if (d < side) { const u = d / side; return { k: [0, B.topY - H * u], n: [-ca, -sb], r: B.rTop + (B.rBot - B.rTop) * u }; }
  d -= side;
  if (d < arcBot) { const a = Math.PI + phi0 + d / B.rBot; return { k: [0, B.botY], n: [Math.cos(a), Math.sin(a)], r: B.rBot }; }
  const u = 1 - (d - arcBot) / side; return { k: [0, B.topY - H * u], n: [ca, -sb], r: B.rTop + (B.rBot - B.rTop) * u };
}
const P = 2.5, sq = (a) => [Math.pow(Math.sin(a), 2 / P), Math.pow(Math.cos(a), 2 / P)];
export const BLADE_R = 1.5, BLADE_BACK = -1.4, BACK_R = 0.3;
// rows: 'face' k 0..1 | 'fillet' a 0..1 | 'side' 0..1 | 'back' a 0..1 | 'under' 0..1
export function bladePoint(s, row, v) {
  const o = bladeOutline(s);
  const at = (inset) => [o.k[0] + o.n[0] * (o.r - inset), o.k[1] + o.n[1] * (o.r - inset)];
  const drop = (x, y, d) => { const gx = x / B.domeX, gy = (y - B.domeYc) / B.domeY; return faceZ(x, y) - d * Math.sqrt(1 + gx * gx + gy * gy); };
  if (row === 'face') { const [x, y] = at(o.r - (o.r - BLADE_R) * v); return [x, y, faceZ(x, y)]; }
  if (row === 'fillet') { const [u, w] = sq((v * Math.PI) / 2), [x, y] = at(BLADE_R * (1 - u)); return [x, y, drop(x, y, BLADE_R * (1 - w))]; }
  const [ex, ey] = at(0), z0 = drop(ex, ey, BLADE_R), z1 = BLADE_BACK + BACK_R;
  if (row === 'side') return [ex, ey, z0 + (z1 - z0) * v];
  if (row === 'back') { const [u, w] = sq((v * Math.PI) / 2), [x, y] = at(BACK_R * (1 - w)); return [x, y, z1 - BACK_R * u]; }
  const [x, y] = at(BACK_R + 1.2 * v); return [x, y, BLADE_BACK];
}

/* ---------- bud body (SDF) ---------- */
export const nE = B.nozzleEnd, nD = B.nozzleDir;
export function body(x, y, z) {
  let stem = rmax(outline(x, y) + 0.42, -z - 3.75, 1.7);
  stem = rmax(stem, z - 0.2, 0.3);
  const bulb = ellipsoid(x - 0.55, y - 6.6, z + 7.5, 8.05, 7.6, 7.35); // sits in the concha
  let d = smin(stem, bulb, 3.6);
  const a = [nE[0] - nD[0] * 7.2, nE[1] - nD[1] * 7.2, nE[2] - nD[2] * 7.2];
  d = smin(d, roundCone([x, y, z], a, nE, 5.5, 2.75), 4.2);
  const h = (x - nE[0]) * nD[0] + (y - nE[1]) * nD[1] + (z - nE[2]) * nD[2];
  return rmax(d, h - 0.7, 0.35);
}

/* ---------- case: lofted shells ---------- */
// superellipse outline resampled by arc length
const N = 4000, tab = [];
{
  let L = 0, p = null;
  for (let i = 0; i <= N; i++) { const t = (i / N) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), q = [Math.sign(c) * C.a * Math.pow(Math.abs(c), 2 / C.n), Math.sign(s) * C.b * Math.pow(Math.abs(s), 2 / C.n)]; if (p) L += Math.hypot(q[0] - p[0], q[1] - p[1]); tab.push([L, q[0], q[1]]); p = q; }
}
export function rim(s) {
  const L = (((s % 1) + 1) % 1) * tab[N][0]; let a = 0, b = N;
  while (b - a > 1) { const m = (a + b) >> 1; if (tab[m][0] <= L) a = m; else b = m; }
  const k = (L - tab[a][0]) / (tab[b][0] - tab[a][0] || 1), x = tab[a][1] + (tab[b][1] - tab[a][1]) * k, z = tab[a][2] + (tab[b][2] - tab[a][2]) * k;
  let nx = Math.sign(x) * Math.pow(Math.abs(x / C.a), C.n - 1) / C.a, nz = Math.sign(z) * Math.pow(Math.abs(z / C.b), C.n - 1) / C.b; const l = Math.hypot(nx, nz);
  return { x, z, nx: nx / l, nz: nz / l };
}
// shallow thumb scoop across the seam at the front
export const scoop = (x, y, z) => (z > 0 ? 1.15 * Math.exp(-((x / 6.2) ** 2) - (y / 1.55) ** 2) : 0);
export const RIM_R = 0.34, SEAM = 0.055;
// up = +1 lid, -1 bowl. rows: 'dome' 0 (pole) .. 1 | 'outer' | 'flat' | 'inner' | 'wall' | 'cave'
export function shellPoint(s, up, row, v) {
  const o = rim(s), c = up > 0 ? C.cTop : C.cBot, m = up > 0 ? C.mTop : C.mBot;
  const y0 = SEAM + RIM_R; // where the fillet starts
  const scale = (y) => Math.pow(1 - Math.pow(Math.min(1, Math.abs(y) / c), m), 1 / m);
  const put = (g, y, t) => { const x = o.x * g, z = o.z * g, k = t + scoop(x, y, z) * Math.max(0, 1 - t / C.wall); return [x - o.nx * k, up * y, z - o.nz * k]; };
  if (row === 'dome') { const aE = Math.acos(Math.pow(y0 / c, m / 2)), a = v * aE, y = c * Math.pow(Math.cos(a), 2 / m), g = Math.pow(Math.sin(a), 2 / m); return put(g, y, 0); }
  if (row === 'outer') { const [u, w] = sq((v * Math.PI) / 2); return put(scale(y0), y0 - RIM_R * u, RIM_R * (1 - w)); }
  const g0 = scale(y0);
  if (row === 'flat') return put(g0, SEAM, RIM_R + (C.wall - 2 * RIM_R) * v);
  if (row === 'inner') { const [u, w] = sq(((1 - v) * Math.PI) / 2); const p = put(g0, y0 - RIM_R * u, C.wall - RIM_R * (1 - w)); return p; }
  if (row === 'wall') return put(g0, y0 + v * (up > 0 ? 0.8 : 1.9), C.wall);
  // inside of the lid
  const yw = y0 + 0.8, ci = c - C.wall, a0 = Math.acos(Math.pow(yw / ci, m / 2)), a = (1 - v) * a0, y = ci * Math.pow(Math.cos(a), 2 / m), g = Math.pow(Math.sin(a) / Math.sin(a0), 2 / m);
  const e = put(g0, yw, C.wall); return [e[0] * g, up * y, e[2] * g];
}

/* ---------- tray with the two beds (SDF) ---------- */
const mod = (v, n) => Math.pow(Math.abs(v), n);
export function wall(x, z, t) {
  const a = C.a - t, b = C.b - t, e = 0.02, f = (u, v) => Math.pow(mod(u / a, C.n) + mod(v / b, C.n), 1 / C.n) - 1;
  const g = Math.hypot(f(x + e, z) - f(x - e, z), f(x, z + e) - f(x, z - e)) / (2 * e);
  return f(x, z) / Math.max(g, 0.02);
}
// plan view of a bed: blade outline + relief for the bulb and the tip (mirrored in GLSL: bed())
export function bed(x, z) {
  const bx = Math.abs(x) - C.budX, by = -(z - C.budZ);
  const bu = Math.hypot(bx - 0.55, by - 6.6) - 8.5, ti = Math.hypot(bx - 5.0, by - 8.6) - 6.4;
  return smin(outline(bx, by) - 0.45, smin(bu, ti, 2.5), 1.0);
}
export function tray(x, y, z) {
  const bx = Math.abs(x) - C.budX, by = -(z - C.budZ), deep = smin(Math.hypot(bx - 0.55, by - 6.6) - 8.5, Math.hypot(bx - 5.0, by - 8.6) - 6.4, 2.5);
  const beds = smin(rmax(outline(bx, by) - 0.45, C.deckY - 5.5 - y, 0.8), rmax(deep, C.deckY - 12.5 - y, 2.5), 1.0);
  let d = Math.max(wall(x, z, C.wall - 0.25), y - C.deckY, -14.5 - y);
  return Math.max(d, -beds);
}

/* ---------- stones and bezels: laid onto a host surface ---------- */
const SF = lidStoneFrame();
export const hostBlade = (u, v, h) => { const x = u, y = B.topY + v, gx = x / B.domeX, gy = (y - B.domeYc) / B.domeY, l = Math.sqrt(1 + gx * gx + gy * gy); return [x + (gx / l) * h, y + (gy / l) * h, faceZ(x, y) + h / l]; };
export const hostLid = (u, v, h) => {
  const x = C.stone[0] + u, z = C.stone[1] - v, e = 1e-3, y = lidHeight(x, z), dx = (lidHeight(x + e, z) - lidHeight(x - e, z)) / (2 * e), dz = (lidHeight(x, z + e) - lidHeight(x, z - e)) / (2 * e), l = Math.hypot(dx, 1, dz);
  return [x - (dx / l) * h, y + h / l, z - (dz / l) * h];
};
export { SF };
