// Pose solver. The spine is driven by heading/pitch curves along its length (so the body can uncoil through
// more than half a turn without shrinking), legs by two-bone IK, wings by a handful of anatomical angles.
import { BONES, B, NECK, TAIL, LEG, WING } from './rig.js';

export const N = BONES.length;
const TORSO = [B.pelvis, B.spine1, B.spine2, B.spine3, B.chest];
export const FWD = [...TORSO, ...NECK, B.head];             // order along the spine, pelvis to head
export const AXIAL = [...FWD, ...TAIL];
const NF = FWD.length;                                       // 15, the tail follows
export const S_OF = AXIAL.map((b, i) => (i < NF - 1 ? (BONES[b].p[2] + BONES[AXIAL[i + 1]].p[2]) / 2 : i === NF - 1 ? 12.6 : BONES[b].p[2]));

// ---- quaternion helpers on plain arrays (x, y, z, w)
export const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const qax = (x, y, z, a) => { const l = Math.hypot(x, y, z) || 1, s = Math.sin(a / 2) / l; return [x * s, y * s, z * s, Math.cos(a / 2)]; };
export const qrot = (q, v) => { const [x, y, z, w] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]; };
export const qconj = (q) => [-q[0], -q[1], -q[2], q[3]];
export const qnorm = (q) => { const l = Math.hypot(...q) || 1; return q.map((c) => c / l); };
export const qslerp = (a, b, t) => { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1; if (d < 0) { d = -d; s = -1; } if (d > 0.9995) return qnorm(a.map((v, i) => v + (b[i] * s - v) * t)); const o = Math.acos(d), so = Math.sin(o), ka = Math.sin((1 - t) * o) / so, kb = (Math.sin(t * o) / so) * s; return a.map((v, i) => v * ka + b[i] * kb); };
// yaw to the dragon's left (+), nose up (+), roll clockwise seen from behind (+ = right wing down)
export const ypr = (y, p, r = 0) => qmul(qmul(qax(0, 1, 0, y), qax(1, 0, 0, -p)), qax(0, 0, 1, r));
const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a) => Math.hypot(a[0], a[1], a[2]), norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
};
export { V };
// quaternion from an orthonormal basis given as columns
function qbasis(x, y, z) {
  const m00 = x[0], m10 = x[1], m20 = x[2], m01 = y[0], m11 = y[1], m21 = y[2], m02 = z[0], m12 = z[1], m22 = z[2], t = m00 + m11 + m22;
  if (t > 0) { const s = Math.sqrt(t + 1) * 2; return [(m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s, s / 4]; }
  if (m00 > m11 && m00 > m22) { const s = Math.sqrt(1 + m00 - m11 - m22) * 2; return [s / 4, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s]; }
  if (m11 > m22) { const s = Math.sqrt(1 + m11 - m00 - m22) * 2; return [(m01 + m10) / s, s / 4, (m12 + m21) / s, (m02 - m20) / s]; }
  const s = Math.sqrt(1 + m22 - m00 - m11) * 2; return [(m02 + m20) / s, (m12 + m21) / s, s / 4, (m10 - m01) / s];
}
// rotation that carries rest direction d0 (with bend normal n0) onto d (with bend normal n)
function qalign(d0, n0, d, n) {
  const a = V.norm(d0), c = V.norm(V.cross(a, n0)), b = V.cross(c, a), A = V.norm(d), C = V.norm(V.cross(A, n)), Bn = V.cross(C, A);
  return qmul(qbasis(A, Bn, C), qconj(qbasis(a, b, c)));
}

// ---- wing: angles for the left wing, mirrored for the right -------------------------------------------
const wingRest = (() => {
  const h = V.norm(V.sub(WING.E, WING.S)), f = V.norm(V.sub(WING.W, WING.E)), n = V.norm(V.cross(f, h));
  return { h, f, n: n[1] < 0 ? V.mul(n, -1) : n };
})();
// how far each finger has to swing back to lie along the forearm
const FOLD = (() => {
  const { f, n } = wingRest; const ang = (d) => Math.atan2(V.dot(V.cross(f, d), n), V.dot(f, d));
  const s = Math.sign(ang(V.norm(WING.fingers[1].dir)));
  return { s, fing: WING.fingers.map((g, i) => (Math.PI * (0.945 + 0.012 * i) - Math.abs(ang(V.norm(g.dir)))) * s), spur: (Math.PI * 0.95 - Math.abs(ang(V.norm(WING.spur.dir)))) * s };
})();
const mirQ = (q) => [q[0], -q[1], -q[2], q[3]];
// w: {elev, sweep, twist, elbow(0..1), wrist(0..1), fan, curl, tip}
function wingLocal(w) {
  const { h, n } = wingRest, out = {};
  out.hum = qmul(qmul(qax(0, 0, 1, w.elev), qax(0, 1, 0, w.sweep)), qax(...h, w.twist));
  out.fore = qmul(qax(...n, -FOLD.s * 2.02 * w.elbow), qax(...wingRest.f, w.pron ?? 0));
  out.wrist = qax(...V.cross(n, wingRest.f), w.flex ?? 0);
  WING.fingers.forEach((g, i) => {
    const d = V.norm(g.dir), side = V.norm(V.cross(d, n)), k = 1 - i * 0.12;
    const open = (w.fan ?? 0) * (1.5 - i) * 0.10;
    out['f' + i + 'a'] = qmul(qax(...n, FOLD.fing[i] * w.wrist - open), qax(...side, -(w.curl ?? 0) * 0.55 * k));
    out['f' + i + 'b'] = qax(...side, -(w.curl ?? 0) * 0.75 * k - (w.tip ?? 0) * 0.5);
    out['f' + i + 'c'] = qax(...side, -(w.curl ?? 0) * 0.9 * k - (w.tip ?? 0) * 0.9);
  });
  out.spur = qmul(qax(...n, FOLD.spur * w.wrist), qax(...V.norm(V.cross(V.norm(WING.spur.dir), n)), -(w.curl ?? 0) * 0.5));
  return out;
}
export const mixWing = (a, b, t) => { const o = {}; for (const k of ['elev', 'sweep', 'twist', 'elbow', 'wrist', 'fan', 'curl', 'tip', 'pron', 'flex']) o[k] = (a[k] ?? 0) + ((b[k] ?? 0) - (a[k] ?? 0)) * (typeof t === 'function' ? t(k) : t); return o; };

// ---- the rig ---------------------------------------------------------------------------------------------
const OFF = BONES.map((b) => (b.parent < 0 ? b.p.slice() : V.sub(b.p, BONES[b.parent].p)));
const FLAGS = new Uint8Array(N); // 1 axial, 2 wing, 3 leg
AXIAL.forEach((b) => { FLAGS[b] = 1; });
const legRest = {};
for (const k of ['fore', 'hind']) {
  const L = LEG[k], a = k === 'fore' ? L.a : L.a, u = V.sub(L.b, a), l = V.sub(L.c, L.b), m = V.sub(L.d, L.c), t = V.sub(L.e, L.d);
  legRest[k] = { a, u, l, m, t, lu: V.len(u), ll: V.len(l), lm: V.len(m), n: V.norm(V.cross(u, l)) };
}
const IDQ = [0, 0, 0, 1];

const NECK_K = [1.10, 1.10, 0.86]; // the sculpted neck reads a little long and thin on screen
const STRETCH = BONES.map((b, i) => (NECK.includes(b.parent) ? NECK_K[2] : 1));

export class Rig {
  constructor() {
    this.q = Array.from({ length: N }, () => IDQ.slice()); this.wq = Array.from({ length: N }, () => IDQ.slice()); this.wp = Array.from({ length: N }, () => [0, 0, 0]);
    this.scale = Array.from({ length: N }, () => null);
    this.rows = new Float32Array(N * 12);
  }
  // P: {root:{p,yaw,pitch,roll}, Y,P,R (per axial bone, radians, relative to the root), wingL, wingR, legs:{foreL,foreR,hindL,hindR}, jaw, breath}
  solve(P) {
    const rq = P.root.q ?? ypr(P.root.yaw, P.root.pitch, P.root.roll), { wq, wp, q } = this;
    AXIAL.forEach((b, i) => { wq[b] = qmul(rq, ypr(P.Y[i], P.P[i], P.R[i])); });
    if (P.headQ) wq[B.head] = P.headQ;
    q[B.jaw] = qax(1, 0, 0, P.jaw ?? 0);
    for (const [sd, w] of [['L', P.wingL], ['R', P.wingR]]) { const l = wingLocal(w); for (const k in l) q[B[k + sd]] = sd === 'L' ? l[k] : mirQ(l[k]); }
    for (let i = 0; i < N; i++) {
      const p = BONES[i].parent;
      if (p < 0) wp[i] = P.root.p.slice(); else wp[i] = V.add(wp[p], qrot(wq[p], STRETCH[i] === 1 ? OFF[i] : V.mul(OFF[i], STRETCH[i])));
      if (FLAGS[i] !== 1) wq[i] = p < 0 ? q[i] : qmul(wq[p], q[i]);
    }
    for (const [k, base] of [['foreL', 'fore'], ['foreR', 'fore'], ['hindL', 'hind'], ['hindR', 'hind']]) if (P.legs?.[k]) this.leg(k, base, P.legs[k]);
    // breathing: ribs widen, a little lift
    const br = P.breath ?? 0; this.scale[B.spine2] = [1 + 0.030 * br, 1 + 0.022 * br, 1]; this.scale[B.spine3] = [1 + 0.045 * br, 1 + 0.030 * br, 1]; this.scale[B.chest] = [1 + 0.030 * br, 1 + 0.022 * br, 1]; this.scale[B.spine1] = [1 + 0.012 * br, 1 + 0.010 * br, 1];
    NECK.forEach((b, i) => { const k = Math.min(1, (i + 0.4) / 1.6), t = Math.min(1, (NECK.length - i) / 2.2); this.scale[b] = [1 + (NECK_K[0] - 1) * k * t, 1 + (NECK_K[1] - 1) * k * t, NECK_K[2]]; });
    return this;
  }
  // t: {d: ball of the foot (world), m: direction ankle->ball (world), knee: pole direction (world), toe: heading quaternion or yaw}
  leg(k, base, t) {
    const L = legRest[base], sd = k.slice(-1), s = sd === 'L' ? 1 : -1, nm = base === 'fore' ? ['armA', 'armB', 'hand', 'toeF'] : ['legA', 'legB', 'foot', 'toeH'];
    const [ia, ib, ic, id] = nm.map((x) => B[x + sd]), { wp, wq } = this, mr = (v) => [v[0] * s, v[1], v[2]];
    const a = wp[ia], m = V.norm(t.m), c = V.sub(t.d, V.mul(m, L.lm)); let ac = V.sub(c, a), d = V.len(ac); const mx = (L.lu + L.ll) * 0.997; let cc = c;
    if (d > mx) { ac = V.mul(ac, mx / d); d = mx; cc = V.add(a, ac); } if (d < Math.abs(L.lu - L.ll) + 0.05) d = Math.abs(L.lu - L.ll) + 0.05;
    const dir = V.norm(ac), ca = Math.min(Math.max((L.lu * L.lu + d * d - L.ll * L.ll) / (2 * L.lu * d), -1), 1), sa = Math.sqrt(1 - ca * ca);
    let pole = V.sub(t.knee, V.mul(dir, V.dot(t.knee, dir))); pole = V.norm(pole);
    const b = V.add(a, V.add(V.mul(dir, L.lu * ca), V.mul(pole, L.lu * sa)));
    const du = V.sub(b, a), dl = V.sub(cc, b), n = V.norm(V.cross(du, dl)), n0 = mr(L.n); if (s < 0) { n0[0] *= -1; n0[1] *= -1; n0[2] *= -1; }
    wq[ia] = qalign(mr(L.u), n0, du, n); wq[ib] = qalign(mr(L.l), n0, dl, n); wp[ib] = b; wp[ic] = cc;
    wq[ic] = qalign(mr(L.m), n0, m, n); wp[id] = V.add(cc, V.mul(m, L.lm));
    wq[id] = t.toe ?? wq[ic];
  }
  // rows of the 3x4 skin matrices
  write(out = this.rows) {
    for (let i = 0; i < N; i++) {
      const [x, y, z, w] = this.wq[i], p = this.wp[i], r = BONES[i].p, s = this.scale[i], o = i * 12;
      let m00 = 1 - 2 * (y * y + z * z), m01 = 2 * (x * y - z * w), m02 = 2 * (x * z + y * w), m10 = 2 * (x * y + z * w), m11 = 1 - 2 * (x * x + z * z), m12 = 2 * (y * z - x * w), m20 = 2 * (x * z - y * w), m21 = 2 * (y * z + x * w), m22 = 1 - 2 * (x * x + y * y);
      if (s) { m00 *= s[0]; m10 *= s[0]; m20 *= s[0]; m01 *= s[1]; m11 *= s[1]; m21 *= s[1]; m02 *= s[2]; m12 *= s[2]; m22 *= s[2]; }
      out[o] = m00; out[o + 1] = m01; out[o + 2] = m02; out[o + 3] = p[0] - (m00 * r[0] + m01 * r[1] + m02 * r[2]);
      out[o + 4] = m10; out[o + 5] = m11; out[o + 6] = m12; out[o + 7] = p[1] - (m10 * r[0] + m11 * r[1] + m12 * r[2]);
      out[o + 8] = m20; out[o + 9] = m21; out[o + 10] = m22; out[o + 11] = p[2] - (m20 * r[0] + m21 * r[1] + m22 * r[2]);
    }
    return out;
  }
  // rest-space point carried by one bone
  point(b, v) { return V.add(this.wp[b], qrot(this.wq[b], V.sub(v, BONES[b].p))); }
}

// spine curves: fwd(s) and tail(s) return [yaw, pitch, roll] in degrees for a position s along the rest spine
export function spine(fwd, tail) {
  const Y = [], P = [], R = [], d = Math.PI / 180;
  AXIAL.forEach((b, i) => { const v = i < NF ? fwd(S_OF[i], i) : tail(-S_OF[i], i - NF); Y.push(v[0] * d); P.push(v[1] * d); R.push((v[2] ?? 0) * d); });
  return { Y, P, R };
}
// per-bone blend, w(i, s) in 0..1
export function mixSpine(a, b, w) { const f = typeof w === 'function' ? w : () => w; const o = { Y: [], P: [], R: [] }; AXIAL.forEach((_, i) => { const k = f(i, S_OF[i]); for (const c of ['Y', 'P', 'R']) o[c].push(a[c][i] + (b[c][i] - a[c][i]) * k); }); return o; }
