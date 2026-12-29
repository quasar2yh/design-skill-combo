// Bakes the dragon: SDF sculpt -> surface nets -> decimation -> skin weights + baked AO/cavity -> assets/dragon.bin
// usage: node tools/bake/dragon.mjs [--quick]
import fs from 'node:fs';
import path from 'node:path';
import { Sculpt, surfaceNets, smin, smax, clamp, sstep, mix, noise3, fbm3, cell3, cr, cr1 } from './sdf.mjs';
import * as R from '../../src/dragon/rig.js';
import { writePack } from './pack.mjs';

const { V, bodyAt, FORE, HIND, WING, HEAD_Z, SPINE_Z, NS, HEAD, JAW, side, mir } = R;
const QUICK = process.argv.includes('--quick');
const HZ = HEAD_Z;
const t0 = Date.now(), log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...a);

// ====================================================================================== body
function bodyBase(x, y, z) {
  const zc = clamp(z, -20.2, 13.4), [, w, ht, hb, keel] = bodyAt(zc);
  const r = Math.hypot(x, y); if (r > 9) return r - 3;
  const v = y > 0 ? y / ht : y / hb, kx = Math.abs(x) * (1 + keel * Math.max(-v, 0) ** 2) / w;
  const n = 2.25, q = Math.pow(Math.pow(kx, n) + Math.pow(Math.abs(v), n), 1 / n);
  let d = r < 1e-5 ? -Math.min(w, hb) : r * (1 - 1 / Math.max(q, 1e-4));
  if (d < -Math.min(w, hb, ht)) d = -Math.min(w, hb, ht);
  const dz = z - zc; return dz !== 0 ? Math.hypot(Math.max(d, 0), dz) + Math.min(d, 0) : d * .92;
}
const body = new Sculpt(bodyBase);
{
  const b = body;
  // dorsal ridge under the spines
  b.tube([[0, .62, 12.2], [0, .78, 9], [0, 1.02, 6], [0, 1.38, 3.4], [0, 1.42, 1], [0, 1.30, -2.4], [0, 1.22, -4.6], [0, .82, -7.6], [0, .50, -11.6], [0, .28, -15.6]], [.14, .17, .24, .34, .34, .32, .28, .2, .14, .08], .28);
  // neck: two long side muscles and the throat
  b.tube([[1.0, .35, 3.6], [.68, .42, 5.6], [.46, .32, 8], [.35, .25, 10.4], [.36, .24, 12.2]], [.55, .42, .29, .24, .24], .22);
  b.tube([[.60, -.95, 3.8], [.44, -.60, 5.8], [.29, -.39, 8.2], [.22, -.32, 10.6], [.22, -.32, 12.1]], [.55, .42, .28, .24, .24], .2);
  // trapezius from neck to wing root
  b.tube([[.32, .82, 7.2], [.52, 1.08, 5.0], [.88, 1.26, 3.2]], [.20, .34, .46], .35);
  // shoulder block, scapula, pectoral
  b.ell([1.26, -.10, 2.95], [.52, 1.22, .92], .42, 1, [14, 0, -10]);
  b.cone([1.42, .55, 2.35], [1.36, -.6, 3.25], .28, .34, .32);
  b.ell([.78, -1.22, 3.35], [.62, .62, 1.15], .38);
  // wing root: a heavy flight muscle over the ribs
  b.ell([.98, .98, 2.15], [.62, .52, 1.05], .34, 1, [0, 0, 24]);
  b.tube([[1.0, 1.02, 1.6], [1.10, .80, .2], [1.02, .66, -1.6], [.86, .62, -3.0]], [.44, .36, .24, .12], .34);
  // latissimus / flank sweeping to the hip
  b.tube([[1.46, .20, 1.8], [1.44, -.10, .3], [1.30, -.20, -1.3], [1.18, -.16, -2.8]], [.40, .34, .26, .22], .4);
  // hip block
  b.ell([1.06, -.12, -3.45], [.70, 1.10, 1.20], .42, 1, [-10, 0, -6]);
  // tail side muscles
  b.tube([[.98, .28, -4.6], [.72, .22, -7.2], [.46, .16, -10.4], [.28, .1, -13.6]], [.44, .34, .24, .13], .3);

  // ---- foreleg
  const F = FORE, dl = (a, c, t, o) => { const p = V.lerp(a, c, t); return [p[0] + o[0], p[1] + o[1], p[2] + o[2]]; };
  b.cone(F.sh, F.el, .74, .40, .40);
  b.ell(dl(F.sh, F.el, .42, [.10, 0, -.26]), [.40, .82, .44], .28, 1, [-24, 0, 14]);      // triceps
  b.ell(dl(F.sh, F.el, .52, [.02, .05, .30]), [.30, .70, .32], .22, 1, [-28, 0, 14]);     // biceps
  b.cone(F.el, F.wr, .40, .245, .20);
  b.ell(dl(F.el, F.wr, .26, [.08, 0, .10]), [.35, .74, .36], .2, 1, [24, 0, 0]);
  b.ell(dl(F.el, [0, 0, 0], 0, [.06, .06, -.22]), [.17, .24, .20], .14);                   // elbow point
  b.ell(F.wr, [.29, .27, .30], .12);
  b.cone(F.wr, F.ball, .27, .31, .14); b.ell([1.72, -4.66, 3.38], [.50, .24, .42], .14);
  for (const [ox, oz, l] of [[-.40, .05, .92], [-.13, .16, 1.08], [.15, .15, 1.08], [.42, .02, .92]]) toe(b, [1.72 + ox * .75, -4.62, 3.45 + oz], ox * .42, l, .165);
  toe(b, [1.52, -4.55, 2.95], -2.5, .55, .14);
  // ---- hind leg
  const H = HIND;
  b.cone(H.hi, H.kn, 1.02, .52, .42);
  b.ell(dl(H.hi, H.kn, .45, [.16, .10, .30]), [.48, 1.05, .62], .3, 1, [34, 0, 16]);      // quadriceps
  b.ell(dl(H.hi, H.kn, .55, [.02, -.15, -.52]), [.36, .86, .46], .26, 1, [30, 0, 14]);    // hamstring
  b.ell(dl(H.kn, [0, 0, 0], 0, [.02, .0, .16]), [.32, .34, .30], .18);
  b.cone(H.kn, H.an, .47, .23, .20);
  b.ell(dl(H.kn, H.an, .30, [.03, -.02, -.20]), [.30, .66, .38], .18, 1, [-58, 0, 0]);     // calf
  b.cone(V.lerp(H.kn, H.an, .55), V.add(H.an, [0, .12, -.20]), .16, .12, .12);             // achilles
  b.ell(V.add(H.an, [0, .04, -.12]), [.24, .24, .30], .12);
  b.cone(H.an, H.ball, .235, .28, .12); b.ell([1.70, -4.63, -3.72], [.50, .24, .44], .14);
  for (const [ox, oz, l] of [[-.42, .02, 1.0], [-.14, .16, 1.2], [.16, .15, 1.2], [.44, -.02, 1.0]]) toe(b, [1.70 + ox * .75, -4.60, -3.68 + oz], ox * .40, l, .175);
  // ---- wing arm
  const { S, E, W } = WING;
  b.cone(S, E, .56, .31, .42);
  b.ell(dl(S, E, .40, [0, .16, .10]), [1.25, .34, .42], .26, 1, [0, 18, 22]);
  b.ell(dl(S, E, .46, [0, -.16, -.08]), [1.1, .30, .36], .24, 1, [0, 18, 22]);
  b.ell(E, [.34, .32, .34], .16); b.cone(E, V.add(E, [.12, .10, -.55]), .22, .06, .14);
  b.cone(E, W, .30, .19, .16);
  b.ell(dl(E, W, .24, [0, .06, .08]), [1.25, .27, .33], .2, 1, [0, -24, 10]);
  b.ell(dl(E, W, .60, [0, -.02, .10]), [1.4, .17, .21], .16, 1, [0, -24, 10]);
  b.ell(W, [.29, .26, .30], .12);
}
function toe(b, p, yaw, len, r) {
  const d = [Math.sin(yaw), 0, Math.cos(yaw)], at = (t, y) => [p[0] + d[0] * len * t, p[1] + y, p[2] + d[2] * len * t];
  b.cone(at(-.15, .10), at(.42, .10), r * 1.02, r * .92, .10); b.ell(at(.42, .13), [r * 1.05, r * 1.0, r * 1.15], .06);
  b.cone(at(.42, .08), at(.88, -.08), r * .92, r * .80, .06); b.ell(at(.86, -.06), [r * .92, r * .86, r * 1.0], .05);
  b.ell(at(.60, -.12), [r * .95, r * .55, r * 1.5], .08);
}
const limbDist = {   // rough distance to each limb's own volume, for skin weights
  fore: (x, y, z) => segs([[FORE.sh, FORE.el, .80, .44], [FORE.el, FORE.wr, .46, .28], [FORE.wr, FORE.ball, .30, .42], [FORE.ball, FORE.tip, .5, .5]], x, y, z),
  hind: (x, y, z) => segs([[HIND.hi, HIND.kn, 1.12, .60], [HIND.kn, HIND.an, .54, .28], [HIND.an, HIND.ball, .28, .4], [HIND.ball, HIND.tip, .5, .5]], x, y, z),
  wing: (x, y, z) => segs([[WING.S, WING.E, .58, .36], [WING.E, WING.W, .36, .24]], x, y, z),
};
function segs(S, x, y, z) { let m = 1e9, i = 0, tt = 0; const all = []; S.forEach(([a, b, ra, rb], n) => { const ab = V.sub(b, a), t = clamp(((x - a[0]) * ab[0] + (y - a[1]) * ab[1] + (z - a[2]) * ab[2]) / V.dot(ab, ab), 0, 1);
  const d = Math.hypot(x - a[0] - ab[0] * t, y - a[1] - ab[1] * t, z - a[2] - ab[2] * t) - (ra + (rb - ra) * t); all.push(d); if (d < m) { m = d; i = n; tt = t; } }); return { d: m, i, t: tt, all }; }

// low, broad skin folds and osteoderm rows, added on top of the smooth sculpt
function bodySkin(x, y, z) {
  let d = body.eval(x, y, z); if (Math.abs(d) > .5) return d;
  const ax = Math.abs(x), onBody = sstep(.2, -.1, Math.min(limbDist.wing(ax, y, z).d, limbDist.fore(ax, y, z).d, limbDist.hind(ax, y, z).d));
  const [, w, ht] = bodyAt(clamp(z, -20, 13)), th = Math.atan2(ax / w, y / ht);                  // 0 = back, pi = belly
  // two rows of raised keeled scutes either side of the spine
  const s = Math.pow(clamp(w / 1.5, .05, 1), .75), per = .62 * s + .05;
  for (const [a0, hgt, off] of [[.42, .085, 0], [.86, .065, .5]]) {
    const cyc = z / per + off, fz = cyc - Math.floor(cyc) - .5, a = (th - a0) / .17;
    const bump = Math.exp(-a * a * 2.2) * Math.max(0, 1 - Math.abs(fz + .12) * 2.1);
    d -= bump * hgt * s * onBody * sstep(-18, -14, z);
  }
  // ribs under the skin on the flank
  const rib = Math.sin(z * 6.2 + th * 1.6) * sstep(1.0, 1.4, th) * sstep(2.5, 2.0, th) * sstep(-1.6, -.4, z) * sstep(2.4, 1.2, z);
  d -= rib * .022 * onBody;
  // slow organic irregularity
  d -= fbm3(x * .9 + 5, y * .9, z * .9, 3) * .05 + fbm3(x * 2.6, y * 2.6 + 7, z * 2.6, 2) * .018;
  return d;
}

// ====================================================================================== head (z measured from the atlas)
const HS = [ // z, half width, top, bottom
  [-.9, .56, .60, -.52], [-.4, .60, .64, -.50], [.1, .70, .72, -.44], [.6, .80, .82, -.36], [1.05, .78, .84, -.28], [1.5, .66, .74, -.22], [2.0, .54, .575, -.18],
  [2.6, .455, .47, -.145], [3.2, .415, .425, -.115], [3.65, .395, .43, -.09], [3.95, .34, .37, -.06], [4.15, .235, .25, -.02], [4.27, .09, .12, .03], [4.32, .02, .06, .045]];
function st(T, z) { let i = 0; if (z <= T[0][0]) return T[0]; const N = T.length; if (z >= T[N - 1][0]) return T[N - 1]; while (z > T[i + 1][0]) i++;
  const a = T[Math.max(i - 1, 0)], b = T[i], c = T[i + 1], d = T[Math.min(i + 2, N - 1)], h = c[0] - b[0], t = (z - b[0]) / h, t2 = t * t, t3 = t2 * t, o = [z];
  for (let k = 1; k < b.length; k++) { const m1 = (c[k] - a[k]) / (c[0] - a[0]), m2 = (d[k] - b[k]) / (d[0] - b[0]); o.push((2 * t3 - 3 * t2 + 1) * b[k] + (t3 - 2 * t2 + t) * h * m1 + (-2 * t3 + 3 * t2) * c[k] + (t3 - t2) * h * m2); } return o; }
function prof(T, n, taper) { return (x, y, z) => { const z0 = T[0][0], z1 = T[T.length - 1][0], zc = clamp(z, z0, z1), [, w, t, b] = st(T, zc), yc = (t + b) / 2, hh = (t - b) / 2, dy = y - yc, r = Math.hypot(x, dy);
  if (r > 3) return r - 1; const v = dy / hh, kx = Math.abs(x) * (1 + taper * v) / w, q = Math.pow(Math.pow(kx, n) + Math.pow(Math.abs(v), n), 1 / n); let d = r < 1e-5 ? -Math.min(w, hh) : r * (1 - 1 / Math.max(q, 1e-4)); d = Math.max(d, -Math.min(w, hh));
  const dz = z - zc; return dz !== 0 ? Math.hypot(Math.max(d, 0), dz) + Math.min(d, 0) : d * .9; }; }

export const EYE = { c: [.515, .53, 1.46], r: .205 };
const head = new Sculpt(prof(HS, 2.5, .16));
{
  const h = head;
  h.ell([0, .36, .72], [.74, .58, .98], .3);                                                       // cranium
  h.tube([[0, .80, .9], [0, .74, 1.5], [0, .60, 2.1], [0, .50, 2.8], [0, .47, 3.45], [0, .44, 3.8]], [.17, .15, .12, .10, .09, .07], .16);   // nasal ridge
  h.tube([[.30, .60, 1.9], [.27, .47, 2.6], [.25, .42, 3.2], [.24, .40, 3.6]], [.10, .085, .08, .08], .12);                           // side ridges of the snout
  h.ell([.245, .335, 3.72], [.165, .135, .25], .12, 1, [0, 16, 0]);                               // nostril bulge
  h.ell([.375, .365, 3.80], [.085, .062, .15], .05, -1, [18, 24, 0]);                             // nostril
  h.tube([[.86, -.16, .55], [.74, -.20, 1.05], [.58, -.155, 1.9], [.455, -.115, 2.7], [.41, -.085, 3.3], [.345, -.05, 3.85], [.19, -.01, 4.13], [0, .01, 4.21]], [.10, .095, .085, .08, .08, .08, .07, .06], .07);  // lip
  h.tube([[.62, .10, 2.35], [.76, .17, 1.75], [.88, .13, 1.05], [.96, .02, .45], [.90, -.08, -.02]], [.10, .15, .19, .20, .15], .17);        // cheekbone
  h.ell([.62, .36, .42], [.33, .42, .56], .22);                                                    // temporal muscle
  h.ell([.74, -.24, .28], [.24, .40, .44], .2);                                                    // jaw muscle
  h.ell([.62, .50, 1.46], [.235, .205, .33], .10, -1, [0, 14, 0]);                                 // eye socket
  h.tube([[.30, .64, 2.16], [.50, .755, 1.80], [.685, .845, 1.42], [.82, .885, 1.0], [.88, .84, .62], [.82, .72, .30]], [.085, .125, .155, .175, .15, .10], .11);   // brow
  h.tube([[.60, .52, 1.80], [.665, .615, 1.60], [.70, .665, 1.42], [.685, .62, 1.22], [.63, .52, 1.10]], [.035, .045, .052, .048, .035], .04);                       // upper lid
  h.tube([[.60, .52, 1.80], [.675, .445, 1.62], [.705, .405, 1.45], [.69, .43, 1.24], [.63, .52, 1.10]], [.035, .045, .05, .045, .035], .045);                       // lower lid
  h.tube([[.66, .28, 1.86], [.75, .30, 1.50], [.76, .36, 1.12]], [.05, .06, .05], .08);          // fold under the eye
  h.ell([.44, .78, .10], [.29, .28, .32], .16); h.ell([.86, .42, .02], [.19, .20, .22], .12);     // horn bosses
  h.ell([.94, .06, .02], [.13, .13, .14], .09); h.ell([.93, -.20, .10], [.12, .12, .13], .09); h.ell([.84, -.44, .20], [.11, .11, .12], .08);  // cheek spike bosses
  h.tube([[0, -.36, .7], [0, -.30, 1.6], [0, -.235, 2.6], [0, -.19, 3.5]], [.30, .27, .23, .17], .06, -1);                                   // palate
}
const JS = [[.12, .60, -.20, -.66], [.5, .66, -.17, -.70], [1.0, .60, -.19, -.62], [1.7, .49, -.165, -.52], [2.4, .40, -.135, -.44], [3.0, .345, -.11, -.40], [3.5, .315, -.085, -.41], [3.82, .25, -.06, -.38], [4.0, .14, -.06, -.27], [4.08, .03, -.10, -.18]];
const jaw = new Sculpt(prof(JS, 2.7, -.22));
{
  const j = jaw;
  j.tube([[.74, -.30, .34], [.70, -.46, .75], [.56, -.42, 1.5], [.43, -.33, 2.4], [.36, -.28, 3.1], [.24, -.24, 3.75], [0, -.22, 3.98]], [.18, .20, .14, .115, .105, .10, .09], .13);
  j.ell([0, -.40, 3.62], [.22, .13, .30], .12);
  j.ell([.74, -.44, .42], [.16, .28, .34], .15);
  j.tube([[0, -.10, .9], [0, -.06, 1.7], [0, -.04, 2.6], [0, -.02, 3.5]], [.40, .31, .25, .16], .07, -1);   // trough for the tongue
  j.tube([[0, -.34, .6], [0, -.27, 1.6], [0, -.215, 2.6], [0, -.17, 3.3]], [.24, .20, .16, .07], .05);       // tongue
}
// raised plates over the skull (only where they belong) + fine irregularity
function skullSkin(d, x, y, z, which) {
  if (Math.abs(d) > .25) return d;
  const ax = Math.abs(x);
  const inMouth = which === 0 ? sstep(-.08, -.16, y) * sstep(.62, .5, ax) : sstep(-.32, -.22, y) * sstep(.5, .36, ax);
  const eyeD = Math.hypot(ax - .69, (y - .53) * 1.1, z - 1.45), eye = sstep(.24, .38, eyeD);
  const top = sstep(.1, .5, y) * sstep(4.2, 3.6, z);
  const c = cell3(ax * 4.6 + 3, y * 4.6, z * 3.6 + 11), e = sstep(.02, .20, c[1] - c[0]);
  const c2 = cell3(ax * 9.5, y * 9.5 + 4, z * 8.5), e2 = sstep(.02, .22, c2[1] - c2[0]);
  let o = (e - .75) * .030 * mix(.35, 1, top) + (e2 - .75) * .011;
  o *= eye * (1 - inMouth);
  if (inMouth > 0) o += Math.sin(z * 17) * .008 * inMouth;                                           // palate rugae
  return d - o - fbm3(x * 2.2, y * 2.2 + 3, z * 2.2, 2) * .022 * eye;
}
const headF = (x, y, z) => skullSkin(head.eval(x, y, z - HZ), x, y, z - HZ, 0);
const jawF = (x, y, z) => skullSkin(jaw.eval(x, y, z - HZ), x, y, z - HZ, 1);
// neck root of the head piece must equal the body surface where they meet: blend the two fields over 0.6 m
const HB0 = HZ - .55, HB1 = HZ + .15;
const joinF = (x, y, z) => { const t = sstep(HB0, HB1, z); return t <= 0 ? bodySkin(x, y, z) : t >= 1 ? headF(x, y, z) : mix(bodySkin(x, y, z), headF(x, y, z), t); };

// ====================================================================================== mesh parts
const MAT = { SKIN: 0, HEAD: 1, MOUTH: 2, HORN: 3, TOOTH: 4, BONE: 5, FRILL: 6, EYE: 7, CLAW: 8, TAILFIN: 9 };
const parts = [];
function decimate(m, ratio, err, simp) {
  // attribute-aware simplification: normals keep creases where the sculpt has them
  const [ix, e] = simp.simplifyWithAttributes(m.idx, m.pos, 3, m.nor, 3, [.35, .35, .35], null, Math.floor(m.idx.length * ratio / 3) * 3, err, ['LockBorder']);
  const map = new Int32Array(m.pos.length / 3).fill(-1); let n = 0; const P = [], N = [], I = new Uint32Array(ix.length);
  for (let i = 0; i < ix.length; i++) { const v = ix[i]; if (map[v] < 0) { map[v] = n++; P.push(m.pos[v * 3], m.pos[v * 3 + 1], m.pos[v * 3 + 2]); N.push(m.nor[v * 3], m.nor[v * 3 + 1], m.nor[v * 3 + 2]); } I[i] = map[v]; }
  return { pos: new Float32Array(P), nor: new Float32Array(N), idx: I, err: e };
}
function crop(m, keep) { // drop triangles entirely outside the kept region
  const I = []; for (let i = 0; i < m.idx.length; i += 3) { const a = m.idx[i], b = m.idx[i + 1], c = m.idx[i + 2]; if (keep(m.pos[a * 3 + 2]) || keep(m.pos[b * 3 + 2]) || keep(m.pos[c * 3 + 2])) I.push(a, b, c); }
  return { ...m, idx: new Uint32Array(I) };
}

// tube with rings; path in rest space; returns positions/normals/uv-ish param t
function tubeMesh(pts, rad, { seg = 6, sides = 10, ridge = 0, ridgeN = 14, flat = 1, up = [0, 1, 0], cap = true } = {}) {
  const P = [], N = [], T = [], I = [], n = pts.length, rows = (n - 1) * seg + 1; let prev = up;
  for (let r = 0; r < rows; r++) {
    const i = Math.min(Math.floor(r / seg), n - 2), t = r / seg - i, p = cr(pts, i, t), rr = Math.max(cr1(rad, i, t), .002), q = r / (rows - 1);
    const e = 1e-2, a = i + t, pa = at(pts, Math.max(a - e, 0)), pb = at(pts, Math.min(a + e, n - 1)), tan = V.norm(V.sub(pb, pa));
    let bx = V.norm(V.cross(prev, tan)); if (!isFinite(bx[0])) bx = [1, 0, 0]; const by = V.cross(tan, bx); prev = by;
    const k = rr * (1 + ridge * (Math.pow(.5 + .5 * Math.cos(q * ridgeN * 6.2832), 2.0) - .5) * (1 - q * .8));
    for (let s = 0; s <= sides; s++) { const an = s / sides * 6.28319, c = Math.cos(an), d = Math.sin(an), o = V.add(V.mul(bx, c * flat), by.map((v) => v * d)); P.push(...V.mad(p, o, k)); N.push(...V.norm(V.add(V.mul(bx, c / flat), V.mul(by, d)))); T.push(q); }
  }
  const S = sides + 1; for (let r = 0; r < rows - 1; r++) for (let s = 0; s < sides; s++) { const a = r * S + s, b = a + S; I.push(a, a + 1, b, a + 1, b + 1, b); }
  return { pos: P, nor: N, t: T, idx: I };
  function at(p, u) { const i = Math.min(Math.floor(u), n - 2); return cr(p, i, u - i); }
}
const mirrorMesh = (m) => ({ ...m, pos: m.pos.map((v, i) => i % 3 === 0 ? -v : v), nor: m.nor.map((v, i) => i % 3 === 0 ? -v : v), idx: m.idx.map((_, i, a) => a[i - i % 3 + [0, 2, 1][i % 3]]) });
function addPart(m, mat, skin, { both = false, ao = null, ext = null } = {}) {
  const put = (g, s) => parts.push({ pos: Float32Array.from(g.pos), nor: Float32Array.from(g.nor), idx: Uint32Array.from(g.idx), t: g.t ? Float32Array.from(g.t) : null, mat, skin: (p, i) => skin(p, s, i), ao, ext });
  put(m, 0); if (both) put(mirrorMesh(m), 1);
}
const h2 = (p) => [p[0], p[1], p[2] + HZ];
const toHead = () => [[HEAD, 1]], toJaw = () => [[JAW, 1]];
function spineW(z) { z = clamp(z, SPINE_Z[0], SPINE_Z[NS - 1]); let i = 0; while (i < NS - 2 && z > SPINE_Z[i + 1]) i++; const t = clamp((z - SPINE_Z[i]) / (SPINE_Z[i + 1] - SPINE_Z[i]), 0, 1); return [[i, 1 - t], [i + 1, t]]; }

function skinWeights(p) {   // body vertices
  const [x, y, z] = p, s = x < 0 ? 1 : 0, ax = Math.abs(x), b = side(s);
  let W = spineW(z);
  const dB = bodyBase(ax, y, z);
  const LL = [['fore', [b.ua, b.fa, b.ha, b.ha]], ['hind', [b.th, b.sh, b.mt, b.ft]], ['wing', [b.hu, b.ra]]].map(([n, ids]) => ({ n, ids, r: limbDist[n](ax, y, z) })).sort((a, c) => a.r.d - c.r.d)[0];
  const w = { fore: [.30, .12], hind: [.36, .12], wing: [.30, .10] }[LL.n];
  const m = sstep(-w[1], w[0], dB - Math.max(LL.r.d, -.25) * .35 - .02);
  if (m > 0) {
    const inv = LL.r.all.map((d) => 1 / Math.pow(Math.max(d + .18, .03), 3.0)), o = inv.map((v, i) => [i, v]).sort((a, c) => c[1] - a[1]).slice(0, 2), sum = o[0][1] + o[1][1];
    const acc = {}; for (const [i, v] of W) acc[i] = (acc[i] || 0) + v * (1 - m); for (const [i, v] of o) acc[LL.ids[i]] = (acc[LL.ids[i]] || 0) + v / sum * m;
    W = Object.entries(acc).map(([i, v]) => [+i, v]);
  }
  return W;
}
const headW = (p) => { const m = sstep(HZ - .5, HZ + .6, p[2]); return [...spineW(p[2]).map(([i, v]) => [i, v * (1 - m)]), [HEAD, m]]; };
const jawW = (p) => { const z = p[2] - HZ, m = sstep(.15, .75, z) * sstep(-.05, -.30, p[1]) + 0; return [[HEAD, 1 - m], [JAW, m]]; };

// weights are diffused over the surface so a strongly bent joint folds like skin instead of tearing
function diffuse(m, fn, iters) {
  const n = m.pos.length / 3, nb = Array.from({ length: n }, () => new Set());
  for (let i = 0; i < m.idx.length; i += 3) { const [a, b, c] = [m.idx[i], m.idx[i + 1], m.idx[i + 2]]; nb[a].add(b).add(c); nb[b].add(a).add(c); nb[c].add(a).add(b); }
  let W = Array.from({ length: n }, (_, i) => new Map(fn([m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]])));
  for (let it = 0; it < iters; it++) {
    const N = new Array(n);
    for (let i = 0; i < n; i++) { const o = new Map(), a = W[i]; let sw = 0;
      for (const j of nb[i]) { const d = Math.hypot(m.pos[i * 3] - m.pos[j * 3], m.pos[i * 3 + 1] - m.pos[j * 3 + 1], m.pos[i * 3 + 2] - m.pos[j * 3 + 2]), w = 1 / (d + .02); sw += w; for (const [k, v] of W[j]) o.set(k, (o.get(k) || 0) + v * w); }
      const r = new Map(); for (const [k, v] of a) r.set(k, v * .4); for (const [k, v] of o) { const q = v / sw * .6 + (r.get(k) || 0); if (q > .002) r.set(k, q); } N[i] = r; }
    W = N;
  }
  return W.map((r) => [...r]);
}
async function main() {
  const { MeshoptSimplifier: simp, MeshoptEncoder: enc } = await import(pathOf('meshoptimizer')); await simp.ready; await enc.ready;
  const hb = QUICK ? .09 : .052, hh = QUICK ? .045 : .0235;
  let m = surfaceNets(bodySkin, [-11.4, -5.3, -20.5], [11.4, 4.6, HZ + .1], hb); log('body', m.stats);
  m = decimate(crop(m, (z) => z < HB0 + .06), QUICK ? .6 : .36, .0016, simp); log('  ->', m.idx.length / 3, 'tris err', m.err.toFixed(5));
  const bodyW = diffuse(m, skinWeights, QUICK ? 10 : 26);
  parts.push({ ...m, mat: MAT.SKIN, skin: (_, i) => bodyW[i], f: bodySkin });
  m = surfaceNets(joinF, [-1.35, -.95, HB0 - .1], [1.35, 1.35, HZ + 4.45], hh); log('head', m.stats);
  m = decimate(crop(m, (z) => z > HB0 - .02), QUICK ? .6 : .40, .004, simp); log('  ->', m.idx.length / 3, 'tris err', m.err.toFixed(5));
  parts.push({ ...m, mat: MAT.HEAD, skin: headW, f: joinF, mouth: 0 });
  m = surfaceNets(jawF, [-1.2, -.95, HZ - .1], [1.2, .2, HZ + 4.3], hh); log('jaw', m.stats);
  m = decimate(m, QUICK ? .6 : .40, .005, simp); log('  ->', m.idx.length / 3);
  parts.push({ ...m, mat: MAT.HEAD, skin: jawW, f: jawF, mouth: 1 });

  // ---- horns (head space)
  const horn = (pts, r, o = {}) => addPart(tubeMesh(pts.map(h2), r, { seg: 7, sides: 14, ridge: .10, ridgeN: 26, ...o }), MAT.HORN, toHead, { both: true });
  horn([[.42, .74, .22], [.56, 1.02, -.30], [.78, 1.34, -1.10], [1.00, 1.56, -2.05], [1.08, 1.74, -3.0], [.98, 2.08, -3.80], [.86, 2.42, -4.25]], [.27, .25, .215, .17, .12, .065, .008], { ridge: .14, ridgeN: 34 });
  horn([[.84, .40, .10], [1.02, .52, -.45], [1.17, .60, -1.05], [1.24, .74, -1.62]], [.165, .135, .085, .006], { ridgeN: 16 });
  const cheek = [[[.93, .06, .10], [1.13, .06, -.30], [1.27, .10, -.80], [1.32, .20, -1.22]], [[.92, -.20, .16], [1.10, -.26, -.18], [1.20, -.30, -.58], [1.24, -.28, -.92]], [[.82, -.45, .24], [.96, -.56, -.04], [1.03, -.64, -.34], [1.05, -.68, -.60]]];
  cheek.forEach((p, i) => horn(p, [[.115, .09, .055, .005], [.10, .08, .045, .005], [.085, .065, .04, .005]][i], { sides: 9, seg: 4, ridgeN: 9 }));
  // brow spikes, nasal spikes, chin
  for (const [p, d, l, r] of [[[.80, .96, 1.12], [.22, .62, -.75], .42, .075], [[.70, .95, 1.42], [.16, .62, -.76], .30, .06], [[.55, .86, 1.72], [.08, .60, -.79], .20, .048], [[.84, .92, .80], [.30, .58, -.76], .46, .07]])
    horn([p, V.mad(p, V.norm(d), l * .5), V.mad(V.mad(p, V.norm(d), l), [0, .25, 0], l * .2)], [r, r * .62, .004], { sides: 8, seg: 3, ridge: 0 });
  const mid = (pts, r, w, f = toHead) => addPart(tubeMesh(pts.map(h2), r, { sides: 8, seg: 4, flat: .55, ridge: .04, ridgeN: 5 }), MAT.HORN, w || f);
  mid([[0, .47, 3.62], [0, .66, 3.55], [0, .86, 3.36]], [.10, .062, .004]); mid([[0, .53, 3.15], [0, .66, 3.06], [0, .78, 2.92]], [.075, .045, .004]); mid([[0, .57, 2.72], [0, .68, 2.62], [0, .78, 2.50]], [.065, .04, .004]);
  for (let i = 0; i < 4; i++) { const z = .95 - i * .42, l = .34 + i * .10; mid([[0, .90 - i * .035, z], [0, 1.02 + i * .01, z - l * .55], [0, 1.10 + i * .05, z - l * 1.25]], [.085 + i * .01, .06, .004]); }
  mid([[0, -.47, 3.55], [0, -.62, 3.42], [0, -.80, 3.16]], [.075, .05, .004], toJaw);
  addPart(tubeMesh([[.40, -.52, 2.2], [.44, -.62, 2.02], [.46, -.74, 1.72]].map(h2), [.06, .04, .004], { sides: 7, seg: 3 }), MAT.HORN, toJaw, { both: true });
  addPart(tubeMesh([[.52, -.60, 1.35], [.58, -.72, 1.12], [.62, -.86, .78]].map(h2), [.07, .05, .004], { sides: 7, seg: 3 }), MAT.HORN, toJaw, { both: true });
  // ---- teeth
  const tooth = (p, l, r, dir, w, lean) => addPart(tubeMesh([p, [p[0] + lean[0] * l * .5, p[1] + dir * l * .55, p[2] + lean[1] * l * .4], [p[0] + lean[0] * l * .7, p[1] + dir * l, p[2] + lean[1] * l * 1.0]].map(h2), [r, r * .68, .003], { sides: 7, seg: 3 }), MAT.TOOTH, w, { both: true });
  const lipU = (z) => { const T = [[.55, .84, -.16], [1.05, .72, -.20], [1.9, .56, -.155], [2.7, .435, -.115], [3.3, .385, -.085], [3.85, .315, -.05], [4.1, .15, -.02]]; return st(T, z); };
  for (let i = 0; i < 17; i++) { const z = 1.15 + i * .172, [, x, y] = lipU(z), big = [1.55, 1, .8, 1.25, 1, 1.75, .9, .75, 1.1, .9, 1.35, 1, .8, 1.3, 2.1, 1.6, 1.05][i] || 1; tooth([x + .012, y - .015, z], .150 * big, .036 * Math.sqrt(big), -1, toHead, [.10, -.26]); }
  const lipL = (z) => { const T = [[.9, .60, -.24], [1.7, .47, -.22], [2.4, .375, -.19], [3.0, .32, -.165], [3.5, .285, -.14], [3.8, .20, -.12], [3.95, .10, -.11]]; return st(T, z); };
  for (let i = 0; i < 15; i++) { const z = 1.25 + i * .180, [, x, y] = lipL(z), big = [1, .8, 1.2, .9, 1.4, .8, 1, 1.2, .8, 1.1, .9, 1.4, 2.0, 1.5, 1.0][i] || 1; tooth([x + .055, y - .04, z], .135 * big, .034 * Math.sqrt(big), 1, toJaw, [.22, -.20]); }
  // ---- frill between the horn and the cheek spikes (thin skin, lets the light through)
  { const rib = [[[.84, .40, .10], [1.02, .52, -.45], [1.17, .60, -1.05]], cheek[0].slice(0, 4), cheek[1].slice(0, 4), cheek[2].slice(0, 4)], U = 8, Vn = 7, P = [], N = [], T = [], I = [], EX = [];
    for (let k = 0; k < 3; k++) { const o = P.length / 3; for (let i = 0; i <= U; i++) for (let j = 0; j <= Vn; j++) { const u = i / U, v = j / Vn, lim = (r) => (r === rib[0] ? .95 : .82) * (1 - .30 * Math.sin(Math.PI * u) * v);
          const q = (r) => { const t = v * lim(r) * (r.length - 1), a = Math.min(Math.floor(t), r.length - 2); return cr(r, a, t - a); }, p = V.lerp(q(rib[k]), q(rib[k + 1]), u); p[0] += Math.sin(Math.PI * u) * .05 * v; P.push(...h2(p)); T.push(v); EX.push(Math.sin(Math.PI * u)); }
      for (let i = 0; i < U; i++) for (let j = 0; j < Vn; j++) { const a = o + i * (Vn + 1) + j, b = a + Vn + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } }
    N.push(...gridNormals(P, I)); addPart({ pos: P, nor: N, t: T, idx: I }, MAT.FRILL, toHead, { both: true, ext: EX }); }
  // ---- eyeballs
  { const P = [], N = [], T = [], I = [], a = 14, b = 10, c = h2(EYE.c); for (let i = 0; i <= b; i++) for (let j = 0; j <= a; j++) { const th = i / b * Math.PI, ph = j / a * 2 * Math.PI, n = [Math.cos(th), Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph)]; P.push(...V.mad(c, n, EYE.r)); N.push(...n); T.push(i / b); }
    for (let i = 0; i < b; i++) for (let j = 0; j < a; j++) { const k = i * (a + 1) + j, l = k + a + 1; I.push(k, l, k + 1, k + 1, l, l + 1); } addPart({ pos: P, nor: N, t: T, idx: I }, MAT.EYE, toHead, { both: true }); }

  // ---- dorsal blades from the nape to the tail
  { let z = 11.85, i = 0; while (z > -18.6) { const [, w, ht] = bodyAt(z); const s = z > 4 ? mix(1.05, .50, sstep(4, 12, z)) : z > -5 ? mix(.92, 1.08, sstep(-5, 3, z)) : mix(.92, .20, sstep(-5, -18, z)), l = s * (i % 2 ? .88 : 1.04), y = ht + .02;
      const lean = z > 4 ? .85 : .95;
      addPart(tubeMesh([[0, y - .16, z + .16 * s], [0, y + l * .34, z - l * .10], [0, y + l * .72, z - l * .42 * lean], [0, y + l * 1.02, z - l * 1.0 * lean]], [.30 * s, .215 * s, .12 * s, .004], { sides: 8, seg: 3, flat: .30, up: [0, 0, 1], ridge: .05, ridgeN: 6 }), MAT.HORN, ((W) => () => W)(spineW(z))); z -= .30 + .40 * s; i++; } }
  // ---- tail blade: a leaf-shaped fin of horn at the tip
  { const sp = (o, l, w) => addPart(tubeMesh([[.05, 0, o], [.05 + l * .45, .02, o - l * .30], [.05 + l * .80, .05, o - l * .95]], [w, w * .7, .004], { sides: 8, seg: 4, flat: .42, up: [0, 0, 1] }), MAT.HORN, () => spineW(o), { both: true });
    sp(-17.2, .7, .17); sp(-18.1, 1.0, .20); sp(-19.0, 1.15, .22);
    addPart(tubeMesh([[0, 0, -19.6], [0, .03, -20.6], [0, .10, -21.7]], [.13, .14, .004], { sides: 8, seg: 5, flat: 1.5 }), MAT.HORN, () => [[0, 1]]); }
  // ---- claws
  const claw = (p, yaw, l, r, bone) => { const d = [Math.sin(yaw), 0, Math.cos(yaw)], q = (t, y) => [p[0] + d[0] * t, p[1] + y, p[2] + d[2] * t]; addPart(tubeMesh([q(-.10, .02), q(l * .35, .06), q(l * .75, -.05), q(l, -.24)], [r, r * .86, r * .5, .004], { sides: 9, seg: 4 }), MAT.CLAW, (_, s) => [[bone(side(s)), 1]], { both: true }); };
  for (const [ox, oz, l] of [[-.40, .05, .92], [-.13, .16, 1.08], [.15, .15, 1.08], [.42, .02, .92]]) { const y = ox * .42; claw([1.72 + ox * .75 + Math.sin(y) * l * .92, -4.66, 3.45 + oz + Math.cos(y) * l * .92], y, .60, .125, (b) => b.ha); }
  claw([1.52 + Math.sin(-2.5) * .5, -4.60, 2.95 + Math.cos(-2.5) * .5], -2.5, .42, .10, (b) => b.ha);
  for (const [ox, oz, l] of [[-.42, .02, 1.0], [-.14, .16, 1.2], [.16, .15, 1.2], [.44, -.02, 1.0]]) { const y = ox * .40; claw([1.70 + ox * .75 + Math.sin(y) * l * .92, -4.64, -3.68 + oz + Math.cos(y) * l * .92], y, .66, .135, (b) => b.ft); }
  // ---- wing fingers: three tapered bones with knuckles, plus the wrist claw
  WING.digits.forEach((J, di) => {
    const L = [0, 1, 2].map((k) => V.len(V.sub(J[k + 1], J[k]))), tot = L[0] + L[1] + L[2], kn = [0, L[0] / tot, (L[0] + L[1]) / tot, 1], pts = [], rad = [], N = 24;
    for (let i = 0; i <= N; i++) { const t = i / N; let k = 0; while (k < 2 && t > kn[k + 1]) k++; pts.push(cr(J, k, (t - kn[k]) / (kn[k + 1] - kn[k])));
      const knuckle = kn.slice(0, 3).reduce((q, c, n) => q + Math.exp(-(((t - c) / .018) ** 2)) * [.10, .055, .035][n], 0); rad.push(mix(.150, .020, Math.pow(t, .75)) + knuckle * .55 - (t > .985 ? .012 : 0)); }
    addPart(tubeMesh(pts, rad, { sides: 9, seg: 2 }), MAT.BONE, (p, s, i) => { const row = Math.floor(i / 10), t = row / (N * 2), b = side(s); let k = 0; while (k < 2 && t > kn[k + 1]) k++; const w = .035;
      const up = k < 2 ? sstep(kn[k + 1] - w, kn[k + 1] + w, t) : 0, dn = k > 0 ? 1 - sstep(kn[k] - w, kn[k] + w, t) : 0; const o = [[b.dg(di, k), 1 - up - dn]]; if (up > 0) o.push([b.dg(di, k + 1), up]); if (dn > 0) o.push([b.dg(di, k - 1), dn]); return o; }, { both: true }); });
  { const W = WING.W; addPart(tubeMesh([W, V.add(W, [.30, .20, .50]), V.add(W, [.52, .26, 1.05]), V.add(W, [.60, .02, 1.62])], [.17, .15, .10, .004], { sides: 10, seg: 5 }), MAT.CLAW, (_, s) => [[side(s).tb, 1]], { both: true }); }

  // ====================================================================================== merge + bake attributes
  let nv = 0, ni = 0; for (const p of parts) { nv += p.pos.length / 3; ni += p.idx.length; } log('total', nv, 'verts', ni / 3, 'tris', parts.length, 'parts');
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), a = new Uint8Array(nv * 4), si = new Uint8Array(nv * 4), sw = new Uint8Array(nv * 4), idx = new Uint32Array(ni);
  const solid = (x, y, z) => { let d = z > HB0 ? Math.min(joinF(x, y, z), z > HZ - .1 ? jaw.eval(x, y, z - HZ) : 9) : body.eval(x, y, z); return d; };
  let vo = 0, io = 0;
  for (const p of parts) {
    const n = p.pos.length / 3; pos.set(p.pos, vo * 3); nor.set(p.nor, vo * 3);
    for (let i = 0; i < p.idx.length; i++) idx[io++] = p.idx[i] + vo;
    for (let i = 0; i < n; i++) {
      const P = [p.pos[i * 3], p.pos[i * 3 + 1], p.pos[i * 3 + 2]], N = [p.nor[i * 3], p.nor[i * 3 + 1], p.nor[i * 3 + 2]], o = (vo + i) * 4;
      // ambient occlusion: how quickly free space opens up along the normal (several reaches)
      let occ = 0, wsum = 0; for (const [r, w] of [[.06, .8], [.16, 1], [.4, 1], [.9, .8], [1.8, .5]]) { occ += w * clamp((r - solid(P[0] + N[0] * r, P[1] + N[1] * r, P[2] + N[2] * r)) / r, 0, 1); wsum += w; }
      const ao = clamp(1 - occ / wsum * 1.15, 0, 1);
      // cavity: mean curvature at two scales (0.5 = flat, >0.5 raised edge, <0.5 crease)
      let cav = .5; if (p.f) { const lap = (e) => { const c = p.f(...P); return (p.f(P[0] + e, P[1], P[2]) + p.f(P[0] - e, P[1], P[2]) + p.f(P[0], P[1] + e, P[2]) + p.f(P[0], P[1] - e, P[2]) + p.f(P[0], P[1], P[2] + e) + p.f(P[0], P[1], P[2] - e) - 6 * c) / (e * e); };
        cav = clamp(.5 + lap(.045) * .012 + lap(.14) * .03, 0, 1); }
      let mat = p.mat; if (p.mouth === 0 && P[1] < -.10 && P[2] > HZ + .55 && Math.abs(P[0]) < lipU(P[2] - HZ)[1] - .035 && N[1] < .3) mat = MAT.MOUTH; if (p.mouth === 1 && P[2] > HZ + .6 && P[2] < HZ + 3.86 && Math.abs(P[0]) < lipL(P[2] - HZ)[1] - .03 && N[1] > .05 && P[1] > -.42) mat = MAT.MOUTH;
      a[o] = Math.round(ao * 255); a[o + 1] = Math.round(cav * 255); a[o + 2] = mat; a[o + 3] = p.t ? Math.round(p.t[i] * 255) : 0; if (p.ext) a[o + 1] = Math.round(p.ext[i] * 255);
      const W = p.skin(P, i).filter((w) => w[1] > .004).sort((u, v) => v[1] - u[1]).slice(0, 4), s = W.reduce((q, w) => q + w[1], 0); let left = 255; W.forEach(([b, w], k) => { const q = k === W.length - 1 ? left : Math.min(left, Math.round(w / s * 255)); si[o + k] = b; sw[o + k] = q; left -= q; });
    }
    vo += n;
  }
  log('attributes baked');
  // reorder for the vertex cache and for compression
  const [remap, uniq] = enc.reorderMesh(idx, true, true);
  const re = (A, k) => { const B = new A.constructor(uniq * k); for (let i = 0; i < nv; i++) if (remap[i] !== 0xffffffff) for (let j = 0; j < k; j++) B[remap[i] * k + j] = A[i * k + j]; return B; };
  const out = writePack({ kind: 'dragon', nv: uniq, ni }, { pos: { data: re(pos, 3), n: 3, q: 16 }, nor: { data: re(nor, 3), n: 3, oct: true }, a: { data: re(a, 4), n: 4 }, si: { data: re(si, 4), n: 4 }, sw: { data: re(sw, 4), n: 4 }, idx: { data: idx, index: true } });
  const file = new URL('../../assets/dragon.bin', import.meta.url); fs.mkdirSync(new URL('.', file), { recursive: true }); fs.writeFileSync(file, out); log('assets/dragon.bin', (out.length / 1024).toFixed(0) + ' KB', uniq, 'verts');
}
function gridNormals(P, I) { const N = new Array(P.length).fill(0); for (let i = 0; i < I.length; i += 3) { const g = (k) => [P[I[i + k] * 3], P[I[i + k] * 3 + 1], P[I[i + k] * 3 + 2]], a = g(0), n = V.cross(V.sub(g(1), a), V.sub(g(2), a)); for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) N[I[i + k] * 3 + j] += n[j]; }
  for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; } return N; }
function pathOf(m) { const base = process.env.BAKE_MODULES; return base ? 'file:///' + path.resolve(base, m, 'index.js').replace(/\\/g, '/') : m; }
export { head };
if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) main();
