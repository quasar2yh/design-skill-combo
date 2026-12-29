// Dragon rig: rest pose, bone table, shared by the bake tool (Node) and the runtime (browser).
// Rest pose: spine straight along +Z (head at +Z), Y up, wings open. Units: metres.

export const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  mad: (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a) => Math.hypot(a[0], a[1], a[2]),
  norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};

// ---------- spine ----------
const range = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
export const HEAD_Z = 12.4;                    // atlas joint
export const TAIL_Z = -20.0;
export const SPINE_Z = [
  ...range(TAIL_Z, -5.0, 19),                  // tail 0..18
  ...range(-4.0, 4.0, 9),                      // torso 19..27
  ...range(4.75, HEAD_Z, 13),                  // neck 28..40
];
export const NS = SPINE_Z.length;              // 41
export const I_HIP = SPINE_Z.indexOf(-4.0);    // 19
export const I_CHEST = SPINE_Z.indexOf(2.0);   // 25

// body cross-section stations: z, half width, height above axis, depth below axis, keel (narrower belly)
export const BODY = [
  [-20.4, .03, .03, .03, 0], [-20.0, .07, .07, .07, 0], [-18, .16, .17, .16, 0], [-16, .24, .26, .24, 0], [-14, .33, .36, .33, 0],
  [-12, .44, .48, .43, 0], [-10, .57, .62, .55, 0], [-8, .74, .80, .70, .05], [-6.4, .95, 1.0, .88, .1],
  [-5, 1.18, 1.18, 1.05, .12], [-3.8, 1.34, 1.30, 1.18, .15], [-2.4, 1.32, 1.30, 1.18, .15], [-1, 1.26, 1.28, 1.24, .18],
  [.4, 1.38, 1.36, 1.48, .25], [1.8, 1.55, 1.46, 1.78, .38], [3, 1.52, 1.46, 1.82, .45], [4, 1.28, 1.34, 1.52, .40],
  [5, 1.00, 1.14, 1.14, .30], [6.2, .80, .94, .88, .2], [7.6, .66, .78, .72, .12], [9.2, .56, .67, .61, .1],
  [10.8, .51, .60, .55, .08], [12, .55, .62, .55, .05], [12.8, .62, .68, .58, .05], [13.6, .50, .52, .45, .05],
];
export function bodyAt(z) {
  const B = BODY; let i = 0;
  if (z <= B[0][0]) return B[0]; if (z >= B[B.length - 1][0]) return B[B.length - 1];
  while (z > B[i + 1][0]) i++;
  const a = B[Math.max(i - 1, 0)], b = B[i], c = B[i + 1], d = B[Math.min(i + 2, B.length - 1)];
  const t = (z - b[0]) / (c[0] - b[0]), t2 = t * t, t3 = t2 * t, out = [z];
  for (let k = 1; k < 5; k++) {                // monotone-ish Hermite so the profile is smooth
    const m1 = (c[k] - a[k]) / (c[0] - a[0]), m2 = (d[k] - b[k]) / (d[0] - b[0]), h = c[0] - b[0];
    out.push((2 * t3 - 3 * t2 + 1) * b[k] + (t3 - 2 * t2 + t) * h * m1 + (-2 * t3 + 3 * t2) * c[k] + (t3 - t2) * h * m2);
  }
  return out;
}

// ---------- limbs (+x side; the other side is mirrored) ----------
export const FORE = { sh: [1.12, -.55, 3.0], el: [1.78, -2.35, 1.85], wr: [1.72, -4.25, 2.8], ball: [1.72, -4.72, 3.5], tip: [1.72, -4.86, 4.5] };
export const HIND = { hi: [.92, -.35, -3.5], kn: [1.78, -2.25, -2.15], an: [1.70, -3.55, -4.45], ball: [1.70, -4.68, -3.75], tip: [1.70, -4.84, -2.75] };

// ---------- wing ----------
const wS = [1.0, 1.12, 2.3], wE = [4.75, 2.65, 1.0], wW = [10.7, 3.7, 3.7];
export const DIGITS = [                        // plan angle back from the leading edge (deg), length, droop
  { a: 4, len: 13.6, seg: [.42, .33, .25], bend: 9 },
  { a: 31, len: 13.9, seg: [.40, .33, .27], bend: 12 },
  { a: 58, len: 12.2, seg: [.40, .33, .27], bend: 14 },
  { a: 86, len: 10.4, seg: [.42, .33, .25], bend: 15 },
];
function digitJoints(d) {
  // the finger leaves the wrist outward (+x), rotated back by a, and curls down by bend per segment
  const ar = d.a * Math.PI / 180; let p = wW; const out = [p];
  let drop = 4 * Math.PI / 180;                // slight upward start gives an umbrella-like camber
  let back = ar;
  for (let k = 0; k < 3; k++) {
    const dir = [Math.cos(back) * Math.cos(drop), Math.sin(drop), -Math.sin(back) * Math.cos(drop)];
    p = V.mad(p, dir, d.len * d.seg[k]); out.push(p);
    drop -= d.bend * Math.PI / 180; back += (6 + d.a * .02) * Math.PI / 180;
  }
  return out;
}
export const WING = { S: wS, E: wE, W: wW, digits: DIGITS.map(digitJoints), thumb: [wW, V.add(wW, [.55, .35, 1.3])], flank: [[1.25, .55, .6], [1.22, .45, -1.6], [1.05, .35, -4.2], [.80, .30, -6.6]] };

// ---------- bone table ----------
export const HEAD = NS, JAW = NS + 1;
const L0 = NS + 2, PER = 7 + 2 + 1 + 12;       // per side: fore(ua,fa,ha) hind(th,sh,mt,ft) wing(hu,ra) thumb digits 4x3
export const NB = L0 + PER * 2;
export const side = (s) => { const o = L0 + PER * s; return {
  ua: o, fa: o + 1, ha: o + 2, th: o + 3, sh: o + 4, mt: o + 5, ft: o + 6, hu: o + 7, ra: o + 8, tb: o + 9, dg: (i, k) => o + 10 + i * 3 + k }; };

export const mir = (p, s) => s ? [-p[0], p[1], p[2]] : p;

// rest origin of every bone (bind matrices are pure translations: no rest rotation, which keeps the maths simple)
export function restOrigins() {
  const o = new Array(NB);
  for (let i = 0; i < NS; i++) o[i] = [0, 0, SPINE_Z[i]];
  o[HEAD] = [0, 0, HEAD_Z]; o[JAW] = [0, -.22, HEAD_Z + .42];
  for (let s = 0; s < 2; s++) {
    const b = side(s);
    o[b.ua] = mir(FORE.sh, s); o[b.fa] = mir(FORE.el, s); o[b.ha] = mir(FORE.wr, s);
    o[b.th] = mir(HIND.hi, s); o[b.sh] = mir(HIND.kn, s); o[b.mt] = mir(HIND.an, s); o[b.ft] = mir(HIND.ball, s);
    o[b.hu] = mir(WING.S, s); o[b.ra] = mir(WING.E, s); o[b.tb] = mir(WING.W, s);
    for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) o[b.dg(i, k)] = mir(WING.digits[i][k], s);
  }
  return o;
}
