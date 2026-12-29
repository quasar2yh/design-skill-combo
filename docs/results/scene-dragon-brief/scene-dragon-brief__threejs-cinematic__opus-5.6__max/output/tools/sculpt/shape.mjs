// The dragon as signed-distance "clay". Everything is written for x >= 0 and mirrored.
import { Field, roundCone, ellipsoid, sphere, chain, smoothChain, curve, smin, smax, clamp, mix, sstep } from './sdf.mjs';
import { profile, HEAD_Z, WING, LEG, JAW_PIVOT } from '../../src/dragon/rig.js';

const tmp = [];
// elliptical loft along z from the axial profile
function axial() {
  const f = (x, y, z) => {
    const zc = clamp(z, -15.0, 12.4);
    profile(zc, tmp);
    const yy = y - tmp[0], w = tmp[1], h = yy > 0 ? tmp[2] : tmp[3];
    // the back is a little peaked, the belly a little boxy
    const nx = x / w, ny = yy / h;
    const k0 = Math.sqrt(nx * nx + ny * ny), k1 = Math.sqrt((nx / w) * (nx / w) + (ny / h) * (ny / h));
    let d = k1 < 1e-6 ? -Math.min(w, h) : (k0 * (k0 - 1)) / k1;
    if (z !== zc) { const dz = Math.abs(z - zc); d = Math.sqrt(Math.max(d, 0) ** 2 + dz * dz) + Math.min(d, 0); }
    return d;
  };
  return { f, c: [0, 0, -1.3], R: 40 };
}

export function bodyField() {
  const F = new Field();
  F.add(axial(), 0, 'axial');
  // ---- torso masses
  F.add(ellipsoid([0.42, -0.70, 4.64], [0.70, 0.84, 1.10], [0.12, 0, 0]), 0.35);           // pectorals
  F.add(smoothChain([[0, -1.15, 5.2], [0, -1.40, 4.3], [0, -1.24, 3.1], [0, -0.98, 1.8]], [0.16, 0.22, 0.18, 0.09], 12), 0.30); // keel
  F.add(ellipsoid([0.86, -0.20, 4.36], [0.48, 0.92, 0.78], [0.25, 0, 0.12]), 0.28);          // shoulder
  F.add(ellipsoid([0.70, 0.70, 4.10], [0.54, 0.50, 0.98], [0.1, 0, 0]), 0.28);              // wing shoulder
  F.add(smoothChain([[0.82, 0.70, 3.8], [0.80, 0.46, 2.7], [0.60, 0.34, 1.4]], [0.40, 0.31, 0.16], 8), 0.32);  // latissimus
  F.add(ellipsoid([0.70, -0.28, 0.30], [0.58, 1.02, 1.02], [-0.35, 0, 0.1]), 0.30);          // haunch
  F.add(smoothChain([[0.46, 0.02, -0.2], [0.34, 0.02, -1.8], [0.19, 0.0, -3.8]], [0.47, 0.38, 0.27], 8), 0.25); // tail root
  F.add(smoothChain([[0, 0.84, 5.6], [0, 1.02, 4.6], [0, 1.06, 3.6], [0, 1.02, 2.2], [0, 0.90, 0.6], [0, 0.78, -1.0], [0, 0.58, -3.4], [0, 0.35, -7.2], [0, 0.15, -11.5]],
    [0.12, 0.15, 0.15, 0.13, 0.12, 0.11, 0.09, 0.06, 0.03], 40), 0.16);                       // spine ridge
  // ---- neck: two long cords each side, windpipe under
  F.add(smoothChain([[0.58, 0.24, 4.9], [0.50, 0.24, 6.2], [0.37, 0.22, 7.8], [0.29, 0.19, 9.6], [0.28, 0.17, 11.6]], [0.44, 0.33, 0.25, 0.21, 0.22], 18), 0.16);
  F.add(smoothChain([[0.56, -0.40, 5.0], [0.44, -0.24, 6.4], [0.33, -0.17, 8.0], [0.27, -0.14, 9.8], [0.30, -0.14, 11.7]], [0.46, 0.33, 0.25, 0.21, 0.22], 18), 0.16);
  F.add(smoothChain([[0, -0.94, 5.6], [0, -0.64, 7.0], [0, -0.47, 8.8], [0, -0.40, 10.6], [0, -0.38, 11.9]], [0.19, 0.16, 0.13, 0.12, 0.13], 16), 0.14);
  F.add(smoothChain([[0, 0.73, 6.0], [0, 0.60, 7.4], [0, 0.49, 9.4], [0, 0.43, 11.6]], [0.13, 0.11, 0.09, 0.10], 14), 0.14);
  // ribs, only on the flank
  F.disp((x, y, z, d) => {
    const m = sstep(0.9, 1.5, z) * (1 - sstep(3.6, 4.2, z)) * sstep(-0.85, -0.45, y) * (1 - sstep(0.15, 0.55, y));
    if (m <= 0) return d;
    const w = Math.sin((z + y * 0.45) * 13.5);
    return d - m * 0.020 * w;
  }, [0.8, -0.2, 2.6], 2.4, 0.05);

  // ---- foreleg
  {
    const { a, b, c, d, e } = LEG.fore, g = 'fore';
    F.add(roundCone([0.92, -0.34, 4.44], b, 0.56, 0.32), 0.22, g);
    F.add(ellipsoid([1.10, -0.92, 4.22], [0.27, 0.66, 0.34], [-0.45, 0, 0.3]), 0.16, g);     // biceps
    F.add(ellipsoid([1.24, -1.08, 3.66], [0.26, 0.64, 0.29], [-0.5, 0, 0.25]), 0.16, g);     // triceps
    F.add(sphere([1.44, -1.74, 3.42], 0.20), 0.14, g);                                      // elbow
    F.add(roundCone(b, c, 0.32, 0.185), 0.12, g);
    F.add(ellipsoid([1.50, -2.12, 3.78], [0.26, 0.56, 0.31], [0.42, 0, 0.05]), 0.14, g);
    F.add(ellipsoid([1.32, -2.15, 3.72], [0.18, 0.50, 0.24], [0.42, 0, 0]), 0.14, g);
    F.add(sphere(c, 0.185), 0.08, g);
    F.add(roundCone(c, [1.40, -3.66, 4.60], 0.17, 0.19), 0.10, g);
    foot(F, [1.40, -3.68, 4.58], 0.80, g, 3.93);
  }
  // ---- hindleg
  {
    const { a, b, c, d } = LEG.hind, g = 'hind';
    F.add(roundCone([0.82, -0.32, 0.18], b, 0.82, 0.38), 0.24, g);
    F.add(ellipsoid([1.12, -0.90, 0.98], [0.36, 0.86, 0.46], [-0.62, 0, 0.35]), 0.20, g);    // quadriceps
    F.add(ellipsoid([1.02, -0.98, 0.36], [0.33, 0.78, 0.42], [-0.75, 0, 0.35]), 0.20, g);    // hamstring
    F.add(sphere([1.44, -1.72, 1.46], 0.25), 0.14, g);                                      // knee
    F.add(roundCone(b, c, 0.36, 0.175), 0.12, g);
    F.add(ellipsoid([1.38, -2.08, 0.62], [0.28, 0.54, 0.37], [0.95, 0, 0]), 0.16, g);        // calf
    F.add(sphere([1.30, -3.00, -0.44], 0.18), 0.08, g);
    F.add(roundCone(c, [1.34, -3.76, 0.26], 0.165, 0.19), 0.10, g);
    foot(F, [1.34, -3.80, 0.28], 1.0, g, 4.06);
  }
  // ---- wing arm
  {
    const { S, E, W } = WING, g = 'wing';
    F.add(roundCone(S, E, 0.42, 0.20), 0.22, g);
    F.add(ellipsoid([1.95, 1.10, 3.98], [0.80, 0.26, 0.30], [0, 0.33, 0.18]), 0.16, g);       // deltoid
    F.add(ellipsoid([2.10, 0.98, 3.52], [0.85, 0.24, 0.24], [0, 0.33, 0.18]), 0.16, g);       // triceps
    F.add(sphere(E, 0.235), 0.10, g);
    F.add(sphere([3.72, 1.42, 3.02], 0.16), 0.10, g);                                       // elbow point
    F.add(roundCone(E, W, 0.215, 0.135), 0.10, g);
    F.add(ellipsoid([4.85, 1.63, 3.97], [0.95, 0.17, 0.21], [0, -0.515, 0.10]), 0.12, g);     // forearm flexors
    F.add(ellipsoid([5.05, 1.54, 3.83], [0.95, 0.16, 0.18], [0, -0.515, 0.10]), 0.12, g);
    F.add(sphere(W, 0.205), 0.09, g);
    F.add(sphere([7.77, 1.96, 5.61], 0.15), 0.08, g);
    F.add(smoothChain([[7.73, 1.96, 5.55], [7.81, 2.08, 5.87], [7.95, 2.11, 6.15]], [0.13, 0.115, 0.085], 5), 0.06, g); // thumb
    for (const f of WING.fingers) {
      const l = Math.hypot(...f.dir), q = f.dir.map((v) => v / l);
      F.add(roundCone(W, [W[0] + q[0] * 0.7, W[1] + q[1] * 0.7, W[2] + q[2] * 0.7], 0.135, 0.085), 0.06, g);
    }
    const s = WING.spur, l = Math.hypot(...s.dir), q = s.dir.map((v) => v / l);
    F.add(roundCone(E, [E[0] + q[0] * 0.8, E[1] + q[1] * 0.8, E[2] + q[2] * 0.8], 0.17, 0.085), 0.08, g);
  }
  headOps(F);
  return F;
}

function foot(F, p, s, g, ground) {
  // three forward toes with raised knuckles, one inner toe behind
  F.add(ellipsoid([p[0], p[1] - 0.02, p[2] + 0.05 * s], [0.22 * s, 0.15 * s, 0.27 * s]), 0.08, g);
  for (const t of TOES) {
    const k = toePoints(p, s, t, ground);
    F.add(chain(k.pts, k.r), 0.05, g);
    F.add(sphere(k.pts[1], k.r[1] * 1.12), 0.04, g);
  }
}
export const TOES = [
  { a: -0.42, l: 0.66 }, { a: 0.0, l: 0.78 }, { a: 0.40, l: 0.68 }, { a: 2.55, l: 0.42 },
];
export function toePoints(p, s, t, ground) {
  const dx = Math.sin(t.a), dz = Math.cos(t.a), l = t.l * s, base = [p[0] + dx * 0.10 * s, p[1], p[2] + dz * 0.10 * s];
  const yk = -ground + 0.17 * s, yt = -ground + 0.085 * s;
  return {
    pts: [base, [p[0] + dx * l * 0.52, yk + 0.05 * s, p[2] + dz * l * 0.52], [p[0] + dx * l * 0.80, yk - 0.03 * s, p[2] + dz * l * 0.80], [p[0] + dx * l, yt, p[2] + dz * l]],
    r: [0.135 * s, 0.112 * s, 0.098 * s, 0.078 * s],
    dir: [dx, 0, dz],
  };
}

// ================================ HEAD ==========================================================
// local coordinates: origin at the head joint, +z to the nose, 2.85 m long
const H = (p) => [p[0], p[1], p[2] + HEAD_Z];
const HC = (pts) => pts.map(H);

export const EYE = { c: [0.350, 0.200, 1.10], r: 0.132, n: [0.885, 0.13, 0.45] };
{ const l = Math.hypot(...EYE.n); EYE.n = EYE.n.map((v) => v / l); }

const table = (T) => {
  const n = T.length;
  return (z, c) => {
    if (z <= T[0][0]) return T[0][c];
    if (z >= T[n - 1][0]) return T[n - 1][c];
    let i = 0; while (z > T[i + 1][0]) i++;
    const h = T[i + 1][0] - T[i][0], t = (z - T[i][0]) / h;
    const sl = (k) => (k <= 0 || k >= n - 1 ? 0 : (T[k + 1][c] - T[k - 1][c]) / (T[k + 1][0] - T[k - 1][0]));
    const t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * T[i][c] + (t3 - 2 * t2 + t) * h * sl(i) + (-2 * t3 + 3 * t2) * T[i + 1][c] + (t3 - t2) * h * sl(i + 1);
  };
};
// mouth line: z, y, half width at the lip
export const LIP = [
  [0.40, 0.02, 0.485], [0.62, -0.06, 0.480], [0.90, -0.135, 0.440], [1.25, -0.170, 0.380], [1.60, -0.145, 0.318], [1.95, -0.105, 0.272],
  [2.25, -0.120, 0.252], [2.50, -0.165, 0.222], [2.68, -0.175, 0.160], [2.80, -0.150, 0.050],
];
export const lip = table(LIP);
const SK = table([
  // z, yc, w, hu, hd
  [-0.25, 0.00, 0.40, 0.40, 0.42],
  [0.05, 0.02, 0.44, 0.44, 0.40],
  [0.35, 0.06, 0.465, 0.44, 0.34],
  [0.75, 0.10, 0.430, 0.385, 0.30],
  [1.10, 0.10, 0.375, 0.315, 0.30],
  [1.40, 0.08, 0.318, 0.245, 0.27],
  [1.80, 0.055, 0.268, 0.205, 0.22],
  [2.20, 0.045, 0.238, 0.190, 0.21],
  [2.48, 0.035, 0.202, 0.182, 0.23],
  [2.62, 0.022, 0.172, 0.158, 0.23],
]);

function skullLoft() {
  const n = 2.5;
  const f = (x, y, zz) => {
    const z = zz - HEAD_Z, zc = clamp(z, -0.25, 2.62);
    const yc = SK(zc, 1), w = SK(zc, 2), hu = SK(zc, 3), hd = SK(zc, 4);
    const yy = y - yc, h = yy > 0 ? hu : hd;
    const ax = Math.abs(x) / w, ay = Math.abs(yy) / h;
    const r = Math.pow(Math.pow(ax, n) + Math.pow(ay, n), 1 / n);
    let d = (r - 1) * Math.min(w, h) * 0.92;
    if (z !== zc) { const dz = Math.abs(z - zc); d = Math.sqrt(Math.max(d, 0) ** 2 + dz * dz) + Math.min(d, 0); }
    return d;
  };
  return { f, c: H([0, 0, 1.3]), R: 1.75 };
}

function headOps(F) {
  const g = 'head';
  F.add(skullLoft(), 0.16, g);
  // cranium and jaw muscle
  F.add(ellipsoid(H([0.0, 0.20, 0.42]), [0.40, 0.32, 0.50]), 0.12, g);
  F.add(ellipsoid(H([0.36, -0.12, 0.34]), [0.17, 0.30, 0.34], [0.2, 0, 0.12]), 0.10, g);
  F.add(sphere(H([EYE.c[0] - EYE.n[0] * 0.035, EYE.c[1] - 0.005, EYE.c[2] - EYE.n[2] * 0.035]), 0.222), 0.10, g);
  F.add(ellipsoid(H([0.27, 0.320, 0.84]), [0.215, 0.195, 0.44], [0, 0.05, 0]), 0.12, g);
  F.add(ellipsoid(H([0.20, 0.265, 1.28]), [0.155, 0.110, 0.30], [0.14, -0.15, 0]), 0.10, g);
  // crown ridge running into the dorsal blades
  F.add(smoothChain(HC([[0.0, 0.44, 1.00], [0.0, 0.50, 0.70], [0.0, 0.505, 0.36], [0.0, 0.455, 0.0], [0.0, 0.42, -0.35]]), [0.050, 0.060, 0.065, 0.070, 0.075], 12), 0.10, g);
  // snout: central bridge with a shallow gutter each side, cheek mass over the lip
  F.add(smoothChain(HC([[0.0, 0.415, 1.02], [0.0, 0.330, 1.40], [0.0, 0.250, 1.85], [0.0, 0.225, 2.25], [0.0, 0.200, 2.60]]), [0.070, 0.068, 0.060, 0.055, 0.050], 14), 0.07, g);
  F.add(smoothChain(HC([[0.165, 0.330, 1.42], [0.140, 0.245, 1.80], [0.125, 0.215, 2.18]]), [0.040, 0.044, 0.050], 8), 0.06, g);
  F.add(smoothChain(HC([[0.355, -0.040, 1.22], [0.290, -0.030, 1.62], [0.238, -0.020, 2.00], [0.205, -0.040, 2.42]]), [0.080, 0.075, 0.068, 0.070], 10), 0.08, g);
  // brow: starts low by the bridge, sweeps back and up into the horn
  F.add(smoothChain(HC([[0.150, 0.330, 1.58], [0.270, 0.358, 1.44], [0.395, 0.384, 1.24], [0.470, 0.428, 0.98], [0.485, 0.478, 0.70], [0.405, 0.495, 0.42]]), [0.036, 0.068, 0.096, 0.108, 0.106, 0.11], 20), 0.050, g);
  F.add(smoothChain(HC([[0.345, 0.412, 1.37], [0.468, 0.455, 1.14], [0.530, 0.510, 0.88], [0.500, 0.560, 0.64]]), [0.030, 0.046, 0.052, 0.042], 10), 0.035, g);
  // cheek bone under the eye
  F.add(smoothChain(HC([[0.270, 0.075, 1.72], [0.355, 0.020, 1.42], [0.428, 0.005, 1.12], [0.485, 0.025, 0.80], [0.480, 0.085, 0.48]]), [0.034, 0.056, 0.070, 0.082, 0.085], 16), 0.06, g);
  // hollows: temple, in front of the eye, under the cheek bone
  F.sub(ellipsoid(H([0.565, 0.245, 0.68]), [0.095, 0.095, 0.17], [0, 0.15, 0]), 0.07);
  F.sub(ellipsoid(H([0.372, 0.165, 1.56]), [0.075, 0.070, 0.22], [0.05, -0.16, 0]), 0.07);
  F.sub(ellipsoid(H([0.520, -0.120, 0.86]), [0.055, 0.055, 0.22], [0.1, -0.10, 0]), 0.06);
  // eye socket and rim
  const c = EYE.c, n = EYE.n;
  F.sub(sphere(H([c[0] + n[0] * 0.075, c[1] + n[1] * 0.075, c[2] + n[2] * 0.075]), 0.158), 0.035);
  {
    // rim: ring of round segments around the eye axis
    const up = [0, 1, 0], t = norm(cross(up, n)), b = cross(n, t), ring = [], rr = [];
    for (let i = 0; i <= 20; i++) {
      const a = (i / 20) * Math.PI * 2, R = 0.158, o = 0.050 + 0.012 * Math.cos(a);
      ring.push(H([c[0] + n[0] * o + (t[0] * Math.cos(a) * 1.12 + b[0] * Math.sin(a) * 0.92) * R, c[1] + n[1] * o + (t[1] * Math.cos(a) * 1.12 + b[1] * Math.sin(a) * 0.92) * R, c[2] + n[2] * o + (t[2] * Math.cos(a) * 1.12 + b[2] * Math.sin(a) * 0.92) * R]));
      rr.push(0.030);
    }
    F.add(chain(ring, rr), 0.035, g);
  }
  // nostril
  F.add(ellipsoid(H([0.112, 0.185, 2.475]), [0.086, 0.088, 0.165], [0.1, -0.22, 0]), 0.045, g);
  F.add(smoothChain(HC([[0.150, 0.245, 2.40], [0.175, 0.250, 2.50], [0.172, 0.205, 2.61]]), [0.026, 0.034, 0.026], 8), 0.03, g);
  F.sub(ellipsoid(H([0.196, 0.185, 2.545]), [0.070, 0.032, 0.082], [0.50, -0.45, 0.25]), 0.02);
  // small nose horn boss and beak
  F.add(ellipsoid(H([0, 0.245, 2.36]), [0.055, 0.070, 0.13], [-0.3, 0, 0]), 0.05, g);
  F.add(ellipsoid(H([0, 0.015, 2.60]), [0.168, 0.150, 0.215]), 0.07, g);
  F.add(roundCone(H([0, -0.055, 2.66]), H([0, -0.205, 2.735]), 0.120, 0.062), 0.06, g);
  // collars where the horns grow
  F.add(roundCone(H([0.235, 0.36, 0.36]), H([0.295, 0.475, 0.13]), 0.165, 0.150), 0.08, g);
  F.add(roundCone(H([0.400, 0.20, 0.30]), H([0.470, 0.235, 0.12]), 0.115, 0.095), 0.06, g);
  F.add(roundCone(H([0.430, 0.00, 0.22]), H([0.500, 0.00, 0.06]), 0.095, 0.070), 0.05, g);
  F.add(roundCone(H([0.390, -0.20, 0.22]), H([0.440, -0.225, 0.07]), 0.090, 0.060), 0.05, g);
  // cut the mouth line, then roll the lip over it
  F.disp((x, y, zz, d) => {
    const z = zz - HEAD_Z;
    if (z < 0.36) return d;
    const yl = lip(z, 1), fade = sstep(0.36, 0.66, z);
    return smax(d, (yl - y) * fade - (1 - fade) * 0.3, 0.025);
  }, H([0, -0.2, 1.6]), 1.5, 0.12);
  {
    const pts = [], r = [];
    for (let i = 0; i <= 30; i++) {
      const z = mix(0.62, 2.76, i / 30), w = lip(z, 2);
      pts.push(H([Math.max(w - 0.030, 0.0), lip(z, 1) + 0.030 + 0.010 * Math.sin(z * 21), z])); r.push(0.033);
    }
    F.add(chain(pts, r), 0.045, g);
  }
  // palate
  F.sub(ellipsoid(H([0, -0.17, 1.72]), [0.185, 0.11, 0.82], [0, 0, 0]), 0.05);
}

export function jawField() {
  const F = new Field(), g = 'jaw';
  const pts = [], r = [], low = [], lr = [];
  for (let i = 0; i <= 26; i++) {
    const t = i / 26, z = mix(0.42, 2.66, t), w = lip(z, 2);
    const h = mix(0.105, 0.060, sstep(0.0, 0.8, t));
    pts.push(H([Math.max(w - 0.074 - 0.04 * sstep(0.86, 1, t), 0.0), lip(z, 1) - 0.030 - h, z])); r.push(h);
    low.push(H([Math.max(w * 0.80 - 0.066, 0.0), lip(z, 1) - mix(0.27, 0.135, sstep(0, 0.75, t)), z])); lr.push(mix(0.115, 0.070, sstep(0, 0.8, t)));
  }
  F.add(chain(pts, r), 0, g);
  F.add(chain(low, lr), 0.08, g);
  // chin
  F.add(ellipsoid(H([0, -0.268, 2.555]), [0.190, 0.095, 0.140]), 0.06, g);
  F.add(ellipsoid(H([0, -0.212, 2.595]), [0.160, 0.055, 0.105]), 0.06, g);
  // floor of the mouth and throat skin
  F.add({
    f: (x, y, zz) => {
      const z = zz - HEAD_Z, zc = clamp(z, 0.10, 2.60), w = lip(Math.max(zc, 0.45), 2) * 0.86, yc = lip(Math.max(zc, 0.42), 1) - mix(0.27, 0.165, sstep(0.3, 1.9, zc));
      const nx = x / w, ny = (y - yc) / 0.085, k0 = Math.hypot(nx, ny), k1 = Math.hypot(nx / w, ny / 0.085);
      const d = k1 < 1e-6 ? -0.08 : (k0 * (k0 - 1)) / k1;
      return z === zc ? d : Math.hypot(Math.max(d, 0), z - zc) + Math.min(d, 0);
    }, c: H([0, -0.35, 1.35]), R: 1.5,
  }, 0.06, g);
  // jaw angle
  F.add(ellipsoid(H([0.375, -0.255, 0.52]), [0.115, 0.165, 0.27], [0.25, 0, 0.1]), 0.09, g);
  F.add(smoothChain(HC([[0.33, -0.43, 0.72], [0.27, -0.41, 1.10], [0.20, -0.345, 1.60], [0.13, -0.31, 2.10]]), [0.050, 0.046, 0.040, 0.036], 8), 0.05, g);
  // tongue
  F.add(ellipsoid(H([0, -0.215, 1.45]), [0.115, 0.045, 0.72], [0.03, 0, 0]), 0.02, 'tongue');
  // trim above the lip so nothing pokes through the upper jaw
  F.disp((x, y, zz, d) => {
    const z = zz - HEAD_Z;
    return smax(d, y - (lip(clamp(z, 0.42, 2.8), 1) - 0.018 + 0.05 * (1 - sstep(0.30, 0.62, z))), 0.02);
  }, H([0, -0.1, 1.4]), 2.2, 0.2);
  return F;
}

// ================================ HORNS, SPIKES, CLAWS, TEETH ====================================
// each: control points (world rest pose), radii, squash, bone name, kind
export function growths() {
  const G = [];
  const add = (pts, r0, bone, o = {}) => G.push({ pts, r0, bone, ...o });
  const both = (pts, r0, bone, o = {}) => {
    add(pts, r0, bone.replace('#', 'L'), { side: 1, ...o });
    add(pts.map((p) => [-p[0], p[1], p[2]]), r0, bone.replace('#', 'R'), { side: -1, ...o });
  };
  // crown horns: long double curve
  both(HC([[0.255, 0.400, 0.30], [0.345, 0.600, -0.02], [0.470, 0.760, -0.46], [0.590, 0.800, -0.98], [0.655, 0.800, -1.48], [0.650, 0.900, -1.94]]), 0.142, 'head', { kind: 'horn', ridges: 26, seg: 44, rad: 18, pow: 0.82 });
  // second pair, lower and shorter
  both(HC([[0.420, 0.215, 0.26], [0.560, 0.270, -0.02], [0.690, 0.270, -0.36], [0.770, 0.240, -0.72], [0.790, 0.270, -1.02]]), 0.090, 'head', { kind: 'horn', ridges: 16, seg: 28, rad: 14, pow: 0.85 });
  both(HC([[0.450, 0.000, 0.20], [0.585, -0.010, 0.00], [0.690, -0.050, -0.24], [0.750, -0.080, -0.52]]), 0.066, 'head', { kind: 'horn', ridges: 9, seg: 18, rad: 12, pow: 0.9 });
  both(HC([[0.400, -0.205, 0.20], [0.500, -0.250, 0.03], [0.575, -0.310, -0.16], [0.610, -0.360, -0.36]]), 0.054, 'head', { kind: 'horn', ridges: 7, seg: 16, rad: 10, pow: 0.9 });
  // jaw angle and chin spikes
  both(HC([[0.340, -0.400, 0.62], [0.395, -0.500, 0.50], [0.435, -0.590, 0.33]]), 0.046, 'jaw', { kind: 'horn', ridges: 5, seg: 12, rad: 10 });
  both(HC([[0.255, -0.415, 1.02], [0.285, -0.500, 0.94], [0.300, -0.575, 0.80]]), 0.036, 'jaw', { kind: 'horn', ridges: 4, seg: 10, rad: 8 });
  both(HC([[0.100, -0.320, 2.44], [0.115, -0.415, 2.40], [0.120, -0.505, 2.30]]), 0.034, 'jaw', { kind: 'horn', ridges: 4, seg: 10, rad: 8 });
  both(HC([[0.150, -0.330, 2.02], [0.165, -0.405, 1.98], [0.170, -0.465, 1.90]]), 0.026, 'jaw', { kind: 'horn', ridges: 3, seg: 10, rad: 8 });
  // brow spikes
  both(HC([[0.468, 0.455, 1.02], [0.530, 0.520, 0.92], [0.570, 0.590, 0.76]]), 0.045, 'head', { kind: 'horn', ridges: 4, seg: 10, rad: 9 });
  both(HC([[0.480, 0.495, 0.78], [0.545, 0.580, 0.66], [0.590, 0.670, 0.46]]), 0.052, 'head', { kind: 'horn', ridges: 5, seg: 12, rad: 9 });
  both(HC([[0.420, 0.420, 1.24], [0.470, 0.470, 1.17], [0.500, 0.520, 1.06]]), 0.034, 'head', { kind: 'horn', ridges: 3, seg: 9, rad: 8 });
  // nose horn
  add(HC([[0, 0.255, 2.38], [0, 0.345, 2.35], [0, 0.430, 2.26]]), 0.052, 'head', { kind: 'horn', ridges: 5, seg: 12, rad: 12 });

  // ---- teeth: [z, length, radius, offset from the lip line]
  const up = [[2.735, 0.115, 0.028, -0.020], [2.61, 0.250, 0.046, 0.004], [2.47, 0.105, 0.030, -0.014], [2.34, 0.090, 0.027, -0.018], [2.20, 0.105, 0.029, -0.014], [2.05, 0.205, 0.042, 0.004], [1.90, 0.125, 0.032, -0.008], [1.75, 0.090, 0.027, -0.016], [1.60, 0.100, 0.028, -0.014], [1.44, 0.088, 0.026, -0.016], [1.29, 0.078, 0.024, -0.018], [1.13, 0.066, 0.022, -0.020], [0.98, 0.054, 0.020, -0.022]];
  for (const [z, l, r, o] of up) {
    const w = Math.max(lip(z, 2), 0.09), y = lip(z, 1);
    both(HC([[w - 0.030 + o, y + 0.060, z], [w - 0.014 + o, y - l * 0.40, z + 0.010], [w - 0.024 + o, y - l, z - 0.030]]), r, 'head', { kind: 'tooth', seg: 8, rad: 9 });
  }
  const dn = [[2.665, 0.110, 0.026], [2.525, 0.205, 0.040], [2.40, 0.090, 0.027], [2.27, 0.085, 0.025], [2.125, 0.110, 0.029], [1.98, 0.080, 0.025], [1.83, 0.078, 0.025], [1.68, 0.070, 0.023], [1.52, 0.064, 0.021], [1.36, 0.058, 0.020], [1.20, 0.050, 0.019], [1.05, 0.044, 0.017]];
  for (const [z, l, r] of dn) {
    const w = lip(z, 2), y = lip(z, 1) - 0.050;
    both(HC([[Math.max(w - 0.104, 0.03), y - 0.035, z], [Math.max(w - 0.094, 0.034), y + l * 0.5, z + 0.006], [Math.max(w - 0.102, 0.030), y + l, z - 0.020]]), r, 'jaw', { kind: 'tooth', seg: 7, rad: 8 });
  }

  // ---- claws
  const claw = (p, s, ground, bone) => {
    for (const t of TOES) {
      const k = toePoints(p, s, t, ground), e = k.pts[3], d = k.dir, L = (t.l > 0.5 ? 0.46 : 0.34) * s;
      both([[e[0] - d[0] * 0.07 * s, e[1] + 0.012 * s, e[2] - d[2] * 0.07 * s], [e[0] + d[0] * L * 0.42, e[1] + 0.055 * s, e[2] + d[2] * L * 0.42], [e[0] + d[0] * L * 0.80, e[1] - 0.005 * s, e[2] + d[2] * L * 0.80], [e[0] + d[0] * L, e[1] - 0.085 * s, e[2] + d[2] * L]],
        0.074 * s, bone, { kind: 'claw', seg: 12, rad: 10 });
    }
  };
  claw([1.40, -3.68, 4.58], 0.80, 3.93, 'toeF#');
  claw([1.34, -3.80, 0.28], 1.0, 4.06, 'toeH#');
  // wing thumb claw
  both([[7.91, 2.11, 6.07], [8.05, 2.18, 6.37], [8.13, 2.08, 6.67], [8.11, 1.88, 6.87]], 0.082, 'wrist#', { kind: 'claw', seg: 14, rad: 10 });

  // ---- dorsal blades: spacing and height follow the body
  let z = HEAD_Z + 0.05, i = 0;
  while (z > -14.6) {
    const p = profile(z, []);
    const n = sstep(12.0, 9.5, z), sh = Math.exp(-(((z - 5.2) / 2.4) ** 2)), t = sstep(-1, -14.5, z);
    const Hh = mix(0.30 + 0.16 * n + 0.20 * sh, 0.12, t) * (i % 2 ? 0.86 : 1.0);
    const Lb = Hh * 0.80, y0 = p[0] + p[2] + 0.02;
    G.push({ kind: 'blade', z, y: y0, h: Hh, l: Lb, i });
    z -= Lb * 0.98 + 0.03; i++;
  }
  // two rows of keeled scutes beside the spine
  let zz = 11.2, k = 0;
  while (zz > -9.5) {
    const p = profile(zz, []), t = sstep(0, -10, zz), sz = mix(0.20 + 0.07 * Math.exp(-(((zz - 4.5) / 3) ** 2)), 0.10, t) * (k % 3 === 1 ? 1.12 : 0.92);
    for (const [ang, m] of [[0.42, 1], [0.80, 0.78]]) {
      const a = ang * (1 + 0.05 * Math.sin(k * 1.7)), nx = Math.sin(a), ny = Math.cos(a);
      const x = p[1] * nx, y = p[0] + p[2] * ny * 1.02;
      for (const s of [1, -1]) G.push({ kind: 'scute', p: [x * s, y, zz - (m < 1 ? sz * 0.6 : 0)], n: [nx * s, ny, 0], h: sz * m, i: k });
    }
    zz -= sz * 1.45; k++;
  }
  // elbows, heels, shoulders
  both([[1.42, -1.72, 3.44], [1.50, -1.66, 3.16], [1.56, -1.52, 2.90]], 0.085, 'armB#', { kind: 'horn', ridges: 4, seg: 10, rad: 9 });
  both([[1.31, -2.98, -0.46], [1.33, -2.90, -0.74], [1.35, -2.74, -0.96]], 0.075, 'foot#', { kind: 'horn', ridges: 4, seg: 10, rad: 9 });
  both([[3.70, 1.46, 2.98], [3.78, 1.60, 2.72], [3.84, 1.82, 2.52]], 0.080, 'fore#', { kind: 'horn', ridges: 4, seg: 10, rad: 9 });
  // tail tip
  both([[0.03, 0.0, -13.7], [0.24, 0.03, -14.15], [0.44, 0.08, -14.85]], 0.080, 'tail13', { kind: 'horn', ridges: 5, seg: 12, rad: 9 });
  both([[0.02, 0.0, -14.35], [0.17, 0.02, -14.80], [0.27, 0.06, -15.45]], 0.062, 'tail13', { kind: 'horn', ridges: 5, seg: 12, rad: 9 });
  add([[0, 0.0, -14.7], [0, 0.02, -15.4], [0, 0.10, -16.05]], 0.052, 'tail13', { kind: 'horn', ridges: 5, seg: 12, rad: 9 });
  return G;
}

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l); };
