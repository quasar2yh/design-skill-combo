// Bakes the summit: ridge network -> layered, fractured rock (SDF) + wind-packed snow -> surface nets -> decimation.
// Also stores a small height grid so the dragon's body and feet can rest on the ground.
// usage: node tools/bake/peak.mjs [--quick]
import fs from 'node:fs';
import path from 'node:path';
import { surfaceNets, smin, smax, clamp, sstep, mix, noise3, fbm3, facet3, eul } from './sdf.mjs';
import { writePack } from './pack.mjs';

const QUICK = process.argv.includes('--quick'), t0 = Date.now(), log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...a);

// ---------- crest lines: [x, z, height, half width of the crest]
const RIDGES = [
  [[-100, 30, -14, 1], [-74, 17, 4, 1], [-56, 8, 13, 1], [-43, 2, 20.5, 1], [-32, -2, 27.0, 1.3], [-22, -3, 33.4, 2.2], [-13.5, -2.6, 37.4, 4.4], [-6, -1.8, 39.6, 7.2], [1, -1.2, 40.0, 7.8], [7.5, -1.8, 39.2, 5.0], [11.5, -3.4, 35.6, 2.2], [17, -6, 29.5, 1.2], [26, -10, 23.0, 1], [38, -16, 11, 1], [56, -26, -8, 2]],
  [[2, 4, 39.0, 5], [5, 10, 34.6, 2.0], [8, 16, 29.8, 1.4], [11, 23, 22.5, 1.2], [15, 32, 12, 1.2], [21, 46, -6, 2]],
  [[-8, 3, 38.0, 4], [-12, 10, 30.5, 1.6], [-16, 18, 22, 1.2], [-22, 30, 10, 1.2], [-30, 44, -8, 2]],
  [[-20, -1, 34, 2], [-28, 8, 22, 1.2], [-37, 18, 11, 1.2], [-48, 32, -8, 2]],
  [[-3, -8, 39, 4], [-9, -19, 28, 2], [-18, -34, 8, 3]], [[6, -8, 38, 3], [14, -21, 22, 2], [24, -36, 0, 3]],
  [[26, -10, 23, 1], [30, 1, 13, 1.2], [36, 13, 2, 1.2], [43, 28, -14, 2]],
];
// horns on the crests: x, z, top, sharpness
const HORNS = [[23.4, -9.0, 32.6, 2.3], [-36.0, -1.0, 29.6, 2.0], [-53.0, 6.6, 19.5, 2.0]];
const n2 = (x, z, s, o = 3) => fbm3(x / s + 11.3, 4.7, z / s - 6.1, o);
const ridged = (x, z, oct) => { let a = 1, s = 0, n = 0, w = 1; for (let i = 0; i < oct; i++) { let v = 1 - Math.abs(noise3(x, 1.7 * i + .3, z)) * 1.9; v = Math.max(v, 0); v = v * v * w; w = clamp(v * 1.7, 0, 1); s += v * a; n += a; a *= .52; const t = x * 1.62 - z * 1.22; z = x * 1.22 + z * 1.62 + 13.7; x = t; } return s / n; };
function base(x, z) {                                                // height, plateau mask
  const wx = x + n2(x, z, 23) * 7 + n2(x, z, 6, 2) * 1.2, wz = z + n2(x + 90, z, 23) * 7 + n2(x + 50, z, 6, 2) * 1.2; let h = -1e3, near = 1e3;
  RIDGES.forEach((R) => { for (let i = 0; i < R.length - 1; i++) {
    const a = R[i], b = R[i + 1], ex = b[0] - a[0], ez = b[1] - a[1], t = clamp(((wx - a[0]) * ex + (wz - a[1]) * ez) / (ex * ex + ez * ez), 0, 1), d = Math.hypot(wx - a[0] - ex * t, wz - a[1] - ez * t), e = Math.max(d - mix(a[3], b[3], t), 0);
    h = smax(h, mix(a[2], b[2], t) - 1.42 * (Math.sqrt(e * e + 1.2) - 1.095) - .011 * e * e, 1.4); near = Math.min(near, e); } });
  for (const [hx, hz, y, k] of HORNS) { const d = Math.hypot(wx - hx, (wz - hz) * 1.15); h = smax(h, y - k * Math.pow(d, .80) - .25 * d, 1.2); near = Math.min(near, d); }
  const top = sstep(34.6, 37.8, h) * sstep(20, 12.5, Math.hypot(x + 2, z * 1.2)), off = sstep(.3, 7, near) * (1 - top);
  h -= (1 - ridged(x / 25 + 2.2, z / 25 + 5.1, 7)) * 9.5 * off - 3.4 * off + (1 - ridged(x / 7.5 + 7, z / 7.5, 5)) * 1.5 * (1 - top) - .7 * (1 - top);
  const dip = .30 * x - .16 * z + n2(x, z, 26, 2) * 4, P = 5.4, q = (h + dip) / P, f = q - Math.floor(q), led = (Math.floor(q) + sstep(.38, .74, f)) * P - dip; h = mix(h, led, .26 * (1 - top));
  h += -.075 * z * top + n2(x, z, 5.5, 3) * .38 * top;
  return [h, top];
}
// ---------- the height field lives on a grid (cubic lookup) so the 3D function stays cheap
class Grid {
  constructor(x0, z0, nx, nz, s, f) { Object.assign(this, { x0, z0, nx, nz, s }); this.d = new Float32Array(nx * nz); if (f) for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) this.d[i + k * nx] = f(x0 + i * s, z0 + k * s); }
  at(x, z) { const u = clamp((x - this.x0) / this.s, 1, this.nx - 2.001), v = clamp((z - this.z0) / this.s, 1, this.nz - 2.001), i = Math.floor(u), k = Math.floor(v), a = u - i, b = v - k, D = this.d, n = this.nx;
    const w = (t) => [((-.5 * t + 1) * t - .5) * t, (1.5 * t - 2.5) * t * t + 1, ((-1.5 * t + 2) * t + .5) * t, (.5 * t - .5) * t * t], A = w(a), B = w(b); let s = 0;
    for (let m = 0; m < 4; m++) { const o = i - 1 + (k - 1 + m) * n; s += B[m] * (A[0] * D[o] + A[1] * D[o + 1] + A[2] * D[o + 2] + A[3] * D[o + 3]); } return s; }
  lin(x, z) { const u = clamp((x - this.x0) / this.s, 0, this.nx - 1.001), v = clamp((z - this.z0) / this.s, 0, this.nz - 1.001), i = Math.floor(u), k = Math.floor(v), a = u - i, b = v - k, o = i + k * this.nx, D = this.d, n = this.nx; return (D[o] * (1 - a) + D[o + 1] * a) * (1 - b) + (D[o + n] * (1 - a) + D[o + n + 1] * a) * b; }
  blur(r) { const t = new Float32Array(this.d.length), n = this.nx, m = this.nz, K = []; let ks = 0; const R = Math.ceil(r * 2.5 / this.s); for (let i = -R; i <= R; i++) { const w = Math.exp(-.5 * (i * this.s / r) ** 2); K.push(w); ks += w; }
    for (let k = 0; k < m; k++) for (let i = 0; i < n; i++) { let s = 0; for (let j = -R; j <= R; j++) s += K[j + R] * this.d[clamp(i + j, 0, n - 1) + k * n]; t[i + k * n] = s / ks; }
    const g = new Grid(this.x0, this.z0, n, m, this.s); for (let k = 0; k < m; k++) for (let i = 0; i < n; i++) { let s = 0; for (let j = -R; j <= R; j++) s += K[j + R] * t[i + clamp(k + j, 0, m - 1) * n]; g.d[i + k * n] = s / ks; } return g; }
}
const X0 = -96, Z0 = -46, SX = 168, SZ = 116, GS = QUICK ? .5 : .25, NX = Math.round(SX / GS) + 1, NZ = Math.round(SZ / GS) + 1;
const top = new Grid(X0, Z0, NX, NZ, GS), H = new Grid(X0, Z0, NX, NZ, GS, (x, z) => { const [h, t] = base(x, z); top.d[Math.round((x - X0) / GS) + Math.round((z - Z0) / GS) * NX] = t; return h; }); log('height grid', NX, NZ);
const C = new Grid(X0, Z0, NX, NZ, GS, (x, z) => { const e = .6, gx = (H.lin(x + e, z) - H.lin(x - e, z)) / (2 * e), gz = (H.lin(x, z + e) - H.lin(x, z - e)) / (2 * e); return 1 / Math.sqrt(1 + gx * gx + gz * gz); });

const D1 = eul([9, 25, -11]), rot = (M, x, y, z) => [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z];
function rock(x, y, z) {
  let d = (y - H.at(x, z)) * C.lin(x, z); if (Math.abs(d) > 2.6) return d;
  const t = top.lin(x, z), k = mix(1, .30, t), r = .55 + .9 * sstep(-.25, .3, noise3(x / 11 + 3, y / 11, z / 11));                                   // some faces are more broken than others
  const wx = x + noise3(x / 4, y / 4, z / 4) * .9, wz = z + noise3(x / 4 + 40, y / 4, z / 4) * .9, [a, b, c] = rot(D1, wx, y, wz);
  const c1 = facet3(a / 4.6, b / 6.4, c / 4.6, .9); d -= (c1[1] * .95 - sstep(.07, 0, c1[0]) * .40) * k * r; if (Math.abs(d) > 1.2) return d;
  const c2 = facet3(a / 1.7 + 7, b / 1.9, c / 1.7, .9); d -= (c2[1] * .44 - sstep(.08, 0, c2[0]) * .15) * mix(1, .5, t) * r; if (Math.abs(d) > .6) return d;
  const c3 = facet3(a / .62 + 3, b / .40 + 9, c / .62, .9); d -= (c3[1] * .17 - sstep(.10, 0, c3[0]) * .05) * r;
  return d - fbm3(x * 2.1, y * 2.1, z * 2.1, 2) * .05;
}
// ---------- highest rock point over the grid, then snow that fills hollows and ledges but slides off steep faces
const T = new Grid(X0, Z0, NX, NZ, GS, (x, z) => { let y = H.lin(x, z) + 3.2; for (let i = 0; i < 70; i++) { const d = rock(x, y, z); if (d < .03) break; y -= Math.max(d * .8, .03); } return y; }); log('rock tops');
const Tb = T.blur(.75), Tw = T.blur(2.2);
const S = new Grid(X0, Z0, NX, NZ, GS, (x, z) => { const e = .7, gx = (Tb.lin(x + e, z) - Tb.lin(x - e, z)) / (2 * e), gz = (Tb.lin(x, z + e) - Tb.lin(x, z - e)) / (2 * e), s = Math.hypot(gx, gz), t = top.lin(x, z);
  const tw = (gx * gx + gz * gz) ** .5, wx = (Tw.lin(x + 1.2, z) - Tw.lin(x - 1.2, z)) / 2.4, wz = (Tw.lin(x, z + 1.2) - Tw.lin(x, z - 1.2)) / 2.4, sl = Math.hypot(wx, wz), lee = clamp((gx * .5 + gz * -.2) * .3, -.2, .2), hollow = clamp((Tw.lin(x, z) - Tb.lin(x, z)) * .8, -1.2, 1.0), ex = n2(x + 7, z, 9, 3);
  const depth = mix(.55, .62, t) * sstep(1.55, .75, sl) + hollow * .85 + lee + ex * mix(.75, .34, t) - .75 * sstep(.75, 1.7, sl) - .25 * sstep(1.0, 2.2, tw) - .08; return mix(Tb.lin(x, z), Tw.lin(x, z), .40 + .30 * t) + depth; }).blur(QUICK ? .5 : .42);
const SC = new Grid(X0, Z0, NX, NZ, GS, (x, z) => { const e = .5, gx = (S.lin(x + e, z) - S.lin(x - e, z)) / (2 * e), gz = (S.lin(x, z + e) - S.lin(x, z - e)) / (2 * e); return 1 / Math.sqrt(1 + gx * gx + gz * gz); }); log('snow');
const snowD = (x, y, z) => (y - S.at(x, z)) * SC.lin(x, z);
const F = (x, y, z) => { const s = snowD(x, y, z); if (s < -3) return s; return smin(rock(x, y, z), s, .16); };

// ---------- mesh: fine around the summit, coarser below
const CAMS = [[-7, 33, 122], [-5, 34, 104], [4, 26, 50], [4, 54, 48], [4, 41, 27], [-3, 41, 27], [10, 50, 50]];
const { MeshoptSimplifier: simp, MeshoptEncoder: enc } = await import(pathOf('meshoptimizer')); await simp.ready; await enc.ready;
const IN = [[-29, 27.5, -13], [18, 46, 26]];                          // fine box
const inside = (p, m = 0) => p[0] > IN[0][0] + m && p[0] < IN[1][0] - m && p[1] > IN[0][1] + m && p[2] > IN[0][2] + m && p[2] < IN[1][2] - m;
function keep(m, f) { const I = []; for (let i = 0; i < m.idx.length; i += 3) { const v = [0, 1, 2].map((k) => { const o = m.idx[i + k] * 3; return [m.pos[o], m.pos[o + 1], m.pos[o + 2]]; }), n = [0, 1, 2].map((k) => m.nor[m.idx[i] * 3 + k] + m.nor[m.idx[i + 1] * 3 + k] + m.nor[m.idx[i + 2] * 3 + k]), l = Math.hypot(...n) || 1;
  if (!v.some(f)) continue; const c = v[0]; let see = false; for (const q of CAMS) { const e = [q[0] - c[0], q[1] - c[1], q[2] - c[2]], L = Math.hypot(...e); if ((e[0] * n[0] + e[1] * n[1] + e[2] * n[2]) / (L * l) > -.18) { see = true; break; } } if (see) I.push(m.idx[i], m.idx[i + 1], m.idx[i + 2]); } return { ...m, idx: new Uint32Array(I) }; }
function crumbs(m) { const n = m.pos.length / 3, par = new Int32Array(n).map((_, i) => i), find = (i) => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }; for (let i = 0; i < m.idx.length; i += 3) { const a = find(m.idx[i]); par[find(m.idx[i + 1])] = a; par[find(m.idx[i + 2])] = a; }
  const c = new Int32Array(n); for (let i = 0; i < m.idx.length; i++) c[find(m.idx[i])]++; const big = c.reduce((a, b) => Math.max(a, b), 0), I = []; for (let i = 0; i < m.idx.length; i += 3) if (c[find(m.idx[i])] > big * .02) I.push(m.idx[i], m.idx[i + 1], m.idx[i + 2]); return { ...m, idx: new Uint32Array(I) }; }
function dec(m, ratio, err) { const [ix, e] = simp.simplifyWithAttributes(m.idx, m.pos, 3, m.nor, 3, [.6, .6, .6], null, Math.floor(m.idx.length * ratio / 3) * 3, err, ['LockBorder']); const map = new Int32Array(m.pos.length / 3).fill(-1), P = [], N = [], I = new Uint32Array(ix.length); let n = 0;
  for (let i = 0; i < ix.length; i++) { const v = ix[i]; if (map[v] < 0) { map[v] = n++; for (let k = 0; k < 3; k++) { P.push(m.pos[v * 3 + k]); N.push(m.nor[v * 3 + k]); } } I[i] = map[v]; } return { pos: P, nor: N, idx: I, e }; }
let m = surfaceNets(F, [IN[0][0] - 1, IN[0][1] - 1, IN[0][2] - 1], [IN[1][0] + 1, IN[1][1], IN[1][2] + 1], QUICK ? .34 : .185, { lip: 2.2 }); log('summit', m.stats);
const A = dec(keep(crumbs(m), (p) => inside(p)), QUICK ? .6 : .30, .0022); log(' ->', A.idx.length / 3, 'tris', A.e.toFixed(5));
m = surfaceNets(F, [-88, -9, -30], [58, 41, 52], QUICK ? .9 : .52, { lip: 2.4 }); log('flanks', m.stats);
const B = dec(keep(crumbs(m), (p) => p[1] > -6 && !inside(p, .6)), QUICK ? .6 : .40, .0035); log(' ->', B.idx.length / 3, 'tris', B.e.toFixed(5));

const nv = (A.pos.length + B.pos.length) / 3, pos = Float32Array.from(A.pos.concat(B.pos)), nor = Float32Array.from(A.nor.concat(B.nor)), idx = new Uint32Array(A.idx.length + B.idx.length); idx.set(A.idx); const o = A.pos.length / 3; for (let i = 0; i < B.idx.length; i++) idx[A.idx.length + i] = B.idx[i] + o;
const a = new Uint8Array(nv * 4);
for (let i = 0; i < nv; i++) { const p = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], n = [nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]]; let occ = 0, ws = 0;
  for (const [r, w] of [[.12, .7], [.35, 1], [.9, 1], [2.2, 1], [5, .9]]) { const q = [n[0] * .8, n[1] * .8 + .35, n[2] * .8], l = Math.hypot(...q), k = r / l; occ += w * clamp((r - F(p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k)) / r, 0, 1); ws += w; }
  const sn = snowD(...p), rk = rock(...p), lap = (e) => (F(p[0] + e, p[1], p[2]) + F(p[0] - e, p[1], p[2]) + F(p[0], p[1] + e, p[2]) + F(p[0], p[1] - e, p[2]) + F(p[0], p[1], p[2] + e) + F(p[0], p[1], p[2] - e) - 6 * F(...p)) / (e * e);
  a[i * 4] = Math.round(clamp(1 - occ / ws * 1.05, 0, 1) * 255); a[i * 4 + 1] = Math.round(clamp(.5 + lap(.22) * .05 + lap(.6) * .10, 0, 1) * 255); a[i * 4 + 2] = Math.round(clamp(.5 + (rk - sn) * 2.4, 0, 1) * 255); a[i * 4 + 3] = Math.round(clamp((T.lin(p[0], p[2]) - p[1]) / 6, 0, 1) * 255); }
log('attributes', nv, 'verts', idx.length / 3, 'tris');
// ---------- ground grid for the dragon
const gx0 = -42, gz0 = -32, gs = .5, gnx = 125, gnz = 101, G = new Float32Array(gnx * gnz); for (let k = 0; k < gnz; k++) for (let i = 0; i < gnx; i++) { const x = gx0 + i * gs, z = gz0 + k * gs; let y = Math.max(T.lin(x, z), S.lin(x, z)) + .4; for (let j = 0; j < 30; j++) { const d = F(x, y, z); if (d < .01) break; y -= Math.max(d * .85, .01); } G[i + k * gnx] = y; }
const [remap, uniq] = enc.reorderMesh(idx, true, true), re = (A, k) => { const B = new A.constructor(uniq * k); for (let i = 0; i < nv; i++) if (remap[i] !== 0xffffffff) for (let j = 0; j < k; j++) B[remap[i] * k + j] = A[i * k + j]; return B; };
const out = writePack({ kind: 'peak', nv: uniq, ni: idx.length, grid: { x0: gx0, z0: gz0, s: gs, nx: gnx, nz: gnz } }, { pos: { data: re(pos, 3), n: 3, q: 16 }, nor: { data: re(nor, 3), n: 3, oct: true }, a: { data: re(a, 4), n: 4 }, gnd: { data: G, n: 1, q: 16 }, idx: { data: idx, index: true } });
fs.writeFileSync(new URL('../../assets/peak.bin', import.meta.url), out); log('assets/peak.bin', (out.length / 1024).toFixed(0) + ' KB', uniq, 'verts');
function pathOf(m) { const b = process.env.BAKE_MODULES; return b ? 'file:///' + path.resolve(b, m, 'index.js').replace(/\\/g, '/') : m; }
