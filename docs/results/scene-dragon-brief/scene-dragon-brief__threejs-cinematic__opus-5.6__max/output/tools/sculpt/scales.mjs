// Carves individually placed scales into the head: explicit seeds first (midline, eye rings, lips, brow),
// then weighted Poisson fill + Lloyd relaxation, then a domed plate per Voronoi cell.
import { HEAD_Z } from '../../src/dragon/rig.js';
import { EYE, lip } from './shape.mjs';
import { clamp, mix, sstep } from './sdf.mjs';

const rnd = (() => { let s = 1234567; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })();
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const eyeP = [EYE.c[0] + EYE.n[0] * 0.11, EYE.c[1] + EYE.n[1] * 0.11, EYE.c[2] + EYE.n[2] * 0.11];

// scale radius in metres, local head coordinates (x >= 0)
export function sizeAt(x, y, z) {
  const e = Math.hypot(x - eyeP[0], y - eyeP[1], z - eyeP[2]);
  let r = 0.036;
  r = mix(r, 0.048, sstep(0.30, 0.48, y) * sstep(1.5, 1.0, z));                 // brow and crown plates
  r = mix(r, 0.040, sstep(0.16, 0.05, x) * sstep(0.12, 0.2, y));                // bridge
  r = mix(r, 0.024, sstep(0.22, 0.06, Math.hypot(x - 0.17, y - 0.17, z - 2.53))); // nostril
  r = mix(r, 0.044, sstep(0.55, 0.25, z) * sstep(-0.4, -0.05, y));              // jaw muscle
  r = mix(r, 0.030, sstep(-0.28, -0.42, y));                                    // throat
  r = mix(r, 0.046, sstep(0.1, -0.35, z));                                      // towards the neck
  r = Math.min(r, mix(0.0165, 0.050, sstep(0.17, 0.55, e)));                    // fine skin round the eye
  return r;
}
// 0 where the surface is smooth skin (mouth, socket, gums)
function maskAt(x, y, z, ny, jaw) {
  let m = 1;
  const e = Math.hypot(x - eyeP[0], y - eyeP[1], z - eyeP[2]);
  m *= sstep(0.120, 0.150, Math.hypot(x - EYE.c[0], y - EYE.c[1], z - EYE.c[2])) ;
  if (z > 0.42) {
    const w = lip(z, 2), yl = lip(z, 1);
    if (!jaw) m *= 1 - sstep(0.015, 0.045, w - x) * sstep(0.055, 0.0, y - yl) ;
    else m *= 1 - sstep(0.045, 0.085, w - x) * sstep(-0.13, -0.09, y - yl) * sstep(-0.35, 0.2, ny);
    if (!jaw && ny < -0.25 && x < w - 0.03 && y < yl + 0.14) m = 0;
    if (jaw && ny > 0.1 && x < w - 0.05) m = 0;
  }
  return m;
}

export function carve(mesh, jaw) {
  const P = mesh.pos, N = mesh.nor, n = P.length / 3, Rmax = 0.055;
  const loc = (i) => [Math.abs(P[i * 3]), P[i * 3 + 1], P[i * 3 + 2] - HEAD_Z];
  const seeds = [], G = 0.11, grid = new Map(), gk = (x, y, z) => `${Math.floor(x / G)},${Math.floor(y / G)},${Math.floor(z / G)}`;
  const near = (p, fn) => { const a = Math.floor(p[0] / G), b = Math.floor(p[1] / G), c = Math.floor(p[2] / G); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const L = grid.get(`${a + i},${b + j},${c + k}`); if (L) for (const s of L) fn(s); } };
  const put = (p, r, tag) => { const s = { p, r, tag, h: rnd(), t: rnd(), id: seeds.length }; seeds.push(s); const k = gk(...p); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(s); return s; };
  // ---- vertex buckets to snap explicit seeds to the surface
  const vb = new Map(), VG = 0.05;
  for (let i = 0; i < n; i++) { if (P[i * 3] < -1e-4) continue; const l = loc(i), k = `${Math.floor(l[0] / VG)},${Math.floor(l[1] / VG)},${Math.floor(l[2] / VG)}`; if (!vb.has(k)) vb.set(k, []); vb.get(k).push(i); }
  const snap = (p, need) => {
    let best = -1, bd = 1e9; const a = Math.floor(p[0] / VG), b = Math.floor(p[1] / VG), c = Math.floor(p[2] / VG);
    for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) for (let k = -2; k < 3; k++) for (const v of vb.get(`${a + i},${b + j},${c + k}`) ?? []) { const l = loc(v), d = dist(l, p); if (d < bd && (!need || need(v))) { bd = d; best = v; } }
    return best < 0 ? null : loc(best);
  };
  const ok = (p, r, f = 0.92) => { let good = true; near(p, (s) => { if (dist(s.p, p) < (s.r + r) * f) good = false; }); return good; };
  if (!jaw) {
    // midline row
    const topV = new Map();
    for (let i = 0; i < n; i++) if (Math.abs(P[i * 3]) < 0.008 && N[i * 3 + 1] > 0.1) { const k = Math.round((P[i * 3 + 2] - HEAD_Z) / 0.01); const q = topV.get(k); if (!q || q[1] < P[i * 3 + 1]) topV.set(k, loc(i)); }
    for (let z = 2.78; z > -0.4;) { const q = topV.get(Math.round(z / 0.01)); const r = q ? sizeAt(0, q[1], z) * 1.08 : 0.03; if (q) put([0, q[1], q[2]], r, 'mid'); z -= r * 1.72; }
    // two rings round the eye
    const nn = EYE.n, t = (() => { const c = [nn[2], 0, -nn[0]], l = Math.hypot(...c); return c.map((v) => v / l); })();
    const b = [nn[1] * t[2] - nn[2] * t[1], nn[2] * t[0] - nn[0] * t[2], nn[0] * t[1] - nn[1] * t[0]];
    for (const [R, m, r, o, off] of [[0.176, 26, 0.0205, 0, 0.052], [0.222, 25, 0.0255, 0.5, 0.040]]) for (let i = 0; i < m; i++) {
      const a = ((i + o) / m) * Math.PI * 2, c = Math.cos(a) * 1.10, s = Math.sin(a) * 0.93;
      const q = snap([0, 1, 2].map((k) => EYE.c[k] + nn[k] * off + (t[k] * c + b[k] * s) * R)); if (q && ok(q, r, 0.62)) put(q, r, 'ring');
    }
  }
  // labial plates
  for (let z = 2.60; z > 0.55;) { const r = 0.030 + 0.006 * rnd(); const q = snap([lip(z, 2), lip(z, 1) + (jaw ? -0.075 : 0.035), z]); if (q && ok(q, r, 0.7)) put(q, r, 'lip'); z -= r * 1.8; }
  // ---- fill
  const order = []; for (let i = 0; i < n; i++) if (P[i * 3] >= -1e-4) order.push(i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const nex = seeds.length;
  for (const i of order) { const l = loc(i); const m = maskAt(l[0], l[1], l[2], N[i * 3 + 1], jaw); if (m < 0.3) continue; const r = sizeAt(...l) * (0.86 + 0.30 * rnd()); if (l[0] < r * 0.8) continue; if (ok(l, r, 0.90)) put(l, r, 'fill'); }
  // ---- assign + relax
  const cell = new Int32Array(n), bord = new Float32Array(n);
  const assign = () => {
    grid.clear(); for (const s of seeds) { const k = gk(...s.p); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(s); }
    for (let i = 0; i < n; i++) {
      const l = loc(i); let a = null, da = 1e9, b = null, db = 1e9;
      near(l, (s) => {
        // plates are a little longer than wide
        const dx = l[0] - s.p[0], dy = l[1] - s.p[1], dz = (l[2] - s.p[2]) * (s.tag === 'fill' ? 0.88 : 1);
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz) / s.r;
        if (d < da) { b = a; db = da; a = s; da = d; } else if (d < db) { b = s; db = d; }
      });
      cell[i] = a ? a.id : -1; bord[i] = a && b ? (db - da) / (1 / a.r + 1 / b.r) : 0.05;
    }
  };
  assign();
  for (let it = 0; it < 6; it++) {
    const c = seeds.map(() => [0, 0, 0, 0]);
    for (let i = 0; i < n; i++) if (cell[i] >= 0) { const l = loc(i), q = c[cell[i]]; q[0] += l[0]; q[1] += l[1]; q[2] += l[2]; q[3]++; }
    seeds.forEach((s, i) => { if (i < nex || !c[i][3]) return; const w = 0.7; for (let k = 0; k < 3; k++) s.p[k] = mix(s.p[k], c[i][k] / c[i][3], w); });
    assign();
  }
  // ---- displace
  const cav = new Float32Array(n), sid = new Float32Array(n), H = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const s = seeds[cell[i]]; if (!s) continue;
    const l = loc(i), m = maskAt(l[0], l[1], l[2], N[i * 3 + 1], jaw);
    const r = s.r, b = bord[i];
    const e = clamp(b / (r * 0.42), 0, 1), dome = 1 - (1 - e) * (1 - e) * (1 - e);    // steep edge, flat top
    const back = clamp((s.p[2] - l[2]) / r, -1, 1);                                  // the free edge points to the tail
    let h = r * (0.215 * dome + 0.085 * back * dome) * (0.80 + 0.4 * s.h);
    if (s.tag === 'ring') h *= 1.25;
    // chipped, weathered surface
    h += m * r * 0.014 * Math.sin(l[0] * 210 + s.t * 40) * Math.sin(l[1] * 190 + s.h * 30) * Math.sin(l[2] * 170) * dome;
    const nk = sstep(-0.36, -0.10, l[2]);
    H[i] = h * m * nk; cav[i] = (1 - e) * m * nk; sid[i] = s.t;
  }
  for (let i = 0; i < n; i++) { const h = H[i]; P[i * 3] += N[i * 3] * h; P[i * 3 + 1] += N[i * 3 + 1] * h; P[i * 3 + 2] += N[i * 3 + 2] * h; }
  mesh.cav = cav; mesh.sid = sid; mesh.nSeeds = seeds.length;
  return mesh;
}
