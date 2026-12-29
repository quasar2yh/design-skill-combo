// Dragon rig: rest-pose joints, shared by the offline sculpt tool (tools/) and the page.
// Units are metres. Rest pose: +Z forward, +Y up, +X is the dragon's LEFT side.
// Every bone has an identity rest rotation, so a bone is just a name, a parent and a joint position.

export const HEAD_Z = 12.0;
export const NECK_N = 9;
export const TAIL_N = 14;
export const NECK_Z0 = 5.4;
export const TAIL_Z0 = -0.9;
export const TAIL_Z1 = -15.0;

const bones = [];
const index = {};
function add(name, parent, p) {
  index[name] = bones.length;
  bones.push({ name, parent: parent === null ? -1 : index[parent], p });
}

// ---- axial skeleton -------------------------------------------------------------------------
add('pelvis', null, [0, 0.0, 0.0]);
add('spine1', 'pelvis', [0, 0.05, 1.1]);
add('spine2', 'spine1', [0, 0.09, 2.2]);
add('spine3', 'spine2', [0, 0.08, 3.3]);
add('chest', 'spine3', [0, 0.04, 4.3]);

export const NECK = [];
for (let i = 0; i < NECK_N; i++) {
  const z = NECK_Z0 + ((HEAD_Z - NECK_Z0) * i) / NECK_N;
  add('neck' + i, i === 0 ? 'chest' : 'neck' + (i - 1), [0, 0, z]);
  NECK.push(index['neck' + i]);
}
add('head', 'neck' + (NECK_N - 1), [0, 0, HEAD_Z]);
export const JAW_PIVOT = [0, -0.13, 0.42]; // relative to the head joint
add('jaw', 'head', [JAW_PIVOT[0], JAW_PIVOT[1], HEAD_Z + JAW_PIVOT[2]]);

export const TAIL = [];
{
  // segments shorten towards the tip so the end of the tail can whip
  let z = TAIL_Z0;
  const w = [];
  let sum = 0;
  for (let i = 0; i < TAIL_N; i++) { const k = 1.25 - (0.55 * i) / (TAIL_N - 1); w.push(k); sum += k; }
  for (let i = 0; i < TAIL_N; i++) {
    add('tail' + i, i === 0 ? 'pelvis' : 'tail' + (i - 1), [0, 0, z]);
    TAIL.push(index['tail' + i]);
    z += ((TAIL_Z1 - TAIL_Z0) * w[i]) / sum;
  }
}

// ---- wings (rest pose: fully spread, close to horizontal) --------------------------------------
export const WING = {
  S: [1.02, 0.94, 4.15],
  E: [3.65, 1.42, 3.2],
  W: [7.70, 1.92, 5.45],
  // finger directions in the wing plane (x out, z forward) and lengths; three bones per finger
  fingers: [
    { dir: [0.925, -0.02, -0.38], len: 13.4, bend: 0.10 },
    { dir: [0.70, -0.03, -0.715], len: 12.8, bend: 0.09 },
    { dir: [0.355, -0.03, -0.935], len: 10.9, bend: 0.07 },
    { dir: [-0.035, -0.03, -1.0], len: 9.1, bend: 0.05 },
  ],
  spur: { dir: [-0.06, -0.05, -1.0], len: 6.1 }, // strut from the elbow
  bodyA: [0.92, 0.66, 3.7],  // membrane root along the flank
  bodyB: [0.68, 0.32, -0.9],
  seg: [0.40, 0.33, 0.27],
};
const norm = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l); };
export const fingerJoints = (f, root) => {
  // points of a finger: three segments, each one bending a little more towards the tail
  const d = norm(f.dir);
  const pts = [root.slice()];
  let a = 0;
  let p = root.slice();
  for (let s = 0; s < 3; s++) {
    a = f.bend * s;
    const c = Math.cos(a), sn = Math.sin(a);
    // rotate in the xz plane: outward finger curves back
    const dx = d[0] * c - Math.sign(1) * Math.abs(d[2]) * sn * (d[0] >= 0 ? 1 : -1) * Math.abs(d[0]);
    const dz = d[2] - Math.abs(d[0]) * sn * 0.9;
    const dd = norm([dx, d[1], dz]);
    const L = f.len * WING.seg[s];
    p = [p[0] + dd[0] * L, p[1] + dd[1] * L, p[2] + dd[2] * L];
    pts.push(p);
  }
  return pts;
};
const mir = (p, s) => [p[0] * s, p[1], p[2]];
export const FINGER_REST = { L: [], R: [] };
export const SPUR_REST = { L: null, R: null };
for (const [sd, s] of [['L', 1], ['R', -1]]) {
  add('hum' + sd, 'chest', mir(WING.S, s));
  add('fore' + sd, 'hum' + sd, mir(WING.E, s));
  add('wrist' + sd, 'fore' + sd, mir(WING.W, s));
  WING.fingers.forEach((f, i) => {
    const pts = fingerJoints(f, WING.W).map((p) => mir(p, s));
    FINGER_REST[sd].push(pts);
    add(`f${i}a${sd}`, 'wrist' + sd, pts[0]);
    add(`f${i}b${sd}`, `f${i}a${sd}`, pts[1]);
    add(`f${i}c${sd}`, `f${i}b${sd}`, pts[2]);
  });
  const e = WING.E, sp = WING.spur, d = norm(sp.dir);
  const tip = [e[0] + d[0] * sp.len, e[1] + d[1] * sp.len, e[2] + d[2] * sp.len];
  SPUR_REST[sd] = [mir(e, s), mir(tip, s)];
  add('spur' + sd, 'fore' + sd, mir(e, s));
}

// ---- legs ---------------------------------------------------------------------------------------
export const LEG = {
  fore: { a: [1.06, -0.46, 4.42], b: [1.42, -1.72, 3.55], c: [1.38, -3.28, 4.25], d: [1.40, -3.72, 4.62], e: [1.42, -3.86, 5.25] },
  hind: { a: [0.80, -0.14, 0.10], b: [1.42, -1.72, 1.35], c: [1.30, -3.02, -0.38], d: [1.34, -3.86, 0.30], e: [1.36, -3.98, 1.0] },
};
for (const [sd, s] of [['L', 1], ['R', -1]]) {
  const f = LEG.fore, h = LEG.hind;
  add('armA' + sd, 'chest', mir(f.a, s));
  add('armB' + sd, 'armA' + sd, mir(f.b, s));
  add('hand' + sd, 'armB' + sd, mir(f.c, s));
  add('toeF' + sd, 'hand' + sd, mir(f.d, s));
  add('legA' + sd, 'pelvis', mir(h.a, s));
  add('legB' + sd, 'legA' + sd, mir(h.b, s));
  add('foot' + sd, 'legB' + sd, mir(h.c, s));
  add('toeH' + sd, 'foot' + sd, mir(h.d, s));
}

export const BONES = bones;
export const B = index;

// ---- axial body profile: z, centre y, half width, half height up, half height down -----------------
export const PROFILE = [
  [-15.0, 0.00, 0.030, 0.035, 0.030],
  [-13.0, 0.00, 0.090, 0.105, 0.090],
  [-11.0, 0.00, 0.160, 0.190, 0.160],
  [-9.0, 0.00, 0.240, 0.285, 0.240],
  [-7.0, 0.00, 0.330, 0.385, 0.330],
  [-5.0, 0.00, 0.440, 0.500, 0.435],
  [-3.0, 0.00, 0.575, 0.640, 0.565],
  [-1.5, 0.00, 0.700, 0.770, 0.700],
  [-0.5, 0.00, 0.790, 0.850, 0.800],
  [0.6, 0.02, 0.870, 0.910, 0.920],
  [1.6, 0.06, 0.940, 0.940, 1.040],
  [2.6, 0.09, 1.030, 0.980, 1.200],
  [3.5, 0.08, 1.110, 1.030, 1.390],
  [4.3, 0.04, 1.110, 1.050, 1.450],
  [5.0, 0.02, 0.980, 0.980, 1.230],
  [5.7, 0.01, 0.820, 0.860, 0.980],
  [6.5, 0.00, 0.690, 0.740, 0.770],
  [7.6, 0.00, 0.590, 0.640, 0.630],
  [9.0, 0.00, 0.510, 0.550, 0.535],
  [10.4, 0.00, 0.465, 0.495, 0.480],
  [11.5, 0.00, 0.445, 0.470, 0.460],
  [12.4, 0.00, 0.435, 0.460, 0.450],
];

// monotone cubic interpolation of a PROFILE column
const slopes = [];
for (let c = 1; c < 5; c++) {
  const n = PROFILE.length, d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((PROFILE[i + 1][c] - PROFILE[i][c]) / (PROFILE[i + 1][0] - PROFILE[i][0]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
  slopes[c] = m;
}
export function profile(z, out = []) {
  const P = PROFILE, n = P.length;
  let i = 0;
  const zc = Math.min(Math.max(z, P[0][0]), P[n - 1][0]);
  while (i < n - 2 && zc > P[i + 1][0]) i++;
  const h = P[i + 1][0] - P[i][0], t = (zc - P[i][0]) / h, t2 = t * t, t3 = t2 * t;
  const a = 2 * t3 - 3 * t2 + 1, b = t3 - 2 * t2 + t, c = -2 * t3 + 3 * t2, d = t3 - t2;
  for (let k = 1; k < 5; k++) out[k - 1] = a * P[i][k] + b * h * slopes[k][i] + c * P[i + 1][k] + d * h * slopes[k][i + 1];
  return out; // [yc, w, hu, hd]
}
