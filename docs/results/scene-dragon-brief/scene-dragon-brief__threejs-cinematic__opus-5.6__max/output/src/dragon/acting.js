// The performance: every joint is a pure function of film time T, so any frame can be drawn on its own.
// Angles run along the spine in degrees; wings and legs as described in pose.js. Metres, seconds.
import { spine, mixSpine, mixWing, ypr, qrot, qslerp, AXIAL, S_OF } from './pose.js';
import { clamp, mix, sstep, smoother, keys, noise1 } from '../core.js';

const D2R = Math.PI / 180;
export const FOOT = { fore: 0.21, hind: 0.20 };
const curve = (K) => (s) => keys(K, s);
const v3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
// point / direction given in the root's own frame
const rq = (r) => ypr(r.yaw, r.pitch, r.roll);
const at = (r, x, y, z) => { const v = qrot(rq(r), [x, y, z]); return [r.p[0] + v[0], r.p[1] + v[1], r.p[2] + v[2]]; };
const to = (r, v) => qrot(rq(r), v);
// ground-plane helpers: only the heading of the root matters
const gp = (r, x, y, z) => { const c = Math.cos(r.yaw), s = Math.sin(r.yaw); return [r.p[0] + x * c + z * s, y, r.p[2] - x * s + z * c]; };
const gd = (r, v) => { const c = Math.cos(r.yaw), s = Math.sin(r.yaw); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; };

export const WINGS = {
  folded: { elev: 0.30, sweep: 1.35, twist: -1.45, elbow: 1.0, wrist: 1.0, fan: 0, curl: 0.10, tip: 0.05, pron: 0, flex: 0 },
  half: { elev: 0.92, sweep: 0.62, twist: -0.62, elbow: 0.60, wrist: 0.80, fan: 0, curl: 0.16, tip: 0.1, pron: 0, flex: 0 },
  spread: { elev: 0.70, sweep: 0.05, twist: -0.12, elbow: 0.0, wrist: 0.0, fan: 0.45, curl: 0.06, tip: -0.02, pron: 0, flex: 0 },
  high: { elev: 1.12, sweep: 0.16, twist: -0.18, elbow: 0.12, wrist: 0.10, fan: 0.2, curl: 0.10, tip: 0.05, pron: 0, flex: 0 },
  down: { elev: -0.62, sweep: -0.10, twist: 0.18, elbow: 0.0, wrist: 0.0, fan: 0.55, curl: -0.10, tip: -0.10, pron: 0, flex: 0 },
};

// ---- spine attitudes ----------------------------------------------------------------------------------------
const S = {
  // asleep in profile: the neck lies round to the left with the head on the snow, the tail goes the other way
  sleep: spine((s) => [keys([[0, -16], [2.5, 0], [5.0, 38], [7.0, 84], [9.0, 110], [11, 106], [12.6, 97]], s), keys([[0, 3], [3, 7], [4.8, 1], [6.0, -15], [7.8, -12], [9.5, -1], [11, 3], [12.6, -1]], s)],
    (s) => [keys([[0.9, -6], [3, 26], [6, 74], [9, 118], [12, 158], [15, 196]], s), keys([[0.9, 5], [4, 5.5], [8, 3.5], [12, 2], [15, 0]], s)]),
  wake: spine((s) => [keys([[0, -10], [2.5, -4], [5, 14], [7, 40], [9, 62], [11, 74], [12.6, 80]], s), keys([[0, 2], [3, 8], [5, 18], [6.2, 40], [7.8, 52], [9.5, 34], [11, 4], [12.6, -10]], s)],
    (s) => [keys([[0.9, -4], [4, 24], [8, 66], [12, 104], [15, 130]], s), keys([[0.9, 8], [4, 9], [8, 6], [12, 2], [15, 0]], s)]),
  stand: spine((s) => [0, keys([[0, 0], [3, 5], [4.8, 14], [5.8, 34], [7.0, 72], [8.2, 94], [9.4, 80], [10.5, 36], [11.4, -6], [12.6, -24]], s)],
    (s) => [keys([[0.9, 0], [5, 12], [9, 34], [15, 70]], s), keys([[0.9, 16], [4, 22], [7, 15], [11, 2], [15, -14]], s)]),
  roar: spine((s) => [0, keys([[0, 0], [3, 7], [4.8, 18], [5.8, 32], [7.0, 50], [8.4, 58], [9.8, 46], [11.0, 24], [12.6, 9]], s)],
    (s) => [keys([[0.9, 0], [5, -8], [9, -26], [15, -58]], s), keys([[0.9, 18], [4, 28], [7, 24], [11, 10], [15, -6]], s)]),
  crouch: spine((s) => [0, keys([[0, 0], [3, -2], [4.8, 4], [6, 20], [7.5, 34], [9, 32], [10.5, 14], [12.6, -4]], s)],
    (s) => [keys([[0.9, 0], [6, 6], [15, 20]], s), keys([[0.9, 14], [4, 22], [8, 20], [12, 8], [15, 0]], s)]),
  launch: spine((s) => [0, keys([[0, 0], [4.8, 4], [6.5, 12], [9, 8], [11, -4], [12.6, -14]], s)],
    (s) => [0, keys([[0.9, -6], [5, -16], [10, -26], [15, -30]], s)]),
  glide: spine((s) => [0, keys([[0, 0], [4.8, 3], [6.5, 11], [8.5, 9], [10.5, -2], [12.6, -10]], s)],
    (s) => [0, keys([[0.9, 1], [6, 4], [11, 1], [15, -6]], s)]),
};
const add = (a, f) => { const o = { Y: a.Y.slice(), P: a.P.slice(), R: a.R.slice() }; AXIAL.forEach((_, i) => { const v = f(S_OF[i], i); o.Y[i] += (v[0] ?? 0) * D2R; o.P[i] += (v[1] ?? 0) * D2R; o.R[i] += (v[2] ?? 0) * D2R; }); return o; };

// ---- feet ------------------------------------------------------------------------------------------------------
const REST = { p: [-4.3, 0.98, -2.1], yaw: 0.10, pitch: 0, roll: 0 }, UP = { p: [0, 3.92, 0.7], yaw: 0, pitch: 0.13, roll: 0 };
const lie = {
  foreL: { d: [1.15, 6.25], m: [0.05, -0.30, 0.95], knee: [0.65, 0.70, -0.45], yaw: 0.12 }, foreR: { d: [-1.55, 5.35], m: [-0.05, -0.30, 0.95], knee: [-0.75, 0.65, -0.45], yaw: -0.1 },
  hindL: { d: [2.0, 1.75], m: [0.05, -0.34, 0.94], knee: [0.55, 0.70, 0.60], yaw: 0.25 }, hindR: { d: [-1.75, 1.55], m: [-0.05, -0.34, 0.94], knee: [-0.60, 0.70, 0.55], yaw: -0.25 },
};
const plant = {
  foreL: { d: [1.62, 5.35], m: [0, -0.77, 0.64], knee: [0.40, 0.05, -1], yaw: 0.10 }, foreR: { d: [-1.62, 4.75], m: [0, -0.77, 0.64], knee: [-0.40, 0.05, -1], yaw: -0.10 },
  hindL: { d: [1.65, 0.70], m: [0, -0.78, 0.62], knee: [0.40, 0.1, 1], yaw: 0.18 }, hindR: { d: [-1.65, -0.05], m: [0, -0.78, 0.62], knee: [-0.40, 0.1, 1], yaw: -0.18 },
};
const KEY = ['foreL', 'foreR', 'hindL', 'hindR'], STEP = { foreR: [8.35, 0.62], foreL: [8.95, 0.70], hindR: [8.70, 0.60], hindL: [9.45, 0.62] };
let ground = () => 0;
export const setGround = (f) => { ground = f; };
const foot = (k, x, z) => Math.max(ground(x, z), -1.2) + (k[0] === 'f' ? FOOT.fore : FOOT.hind);
function legsAt(T) {
  const L = {};
  for (const k of KEY) {
    const [t0, dt] = STEP[k], u = smoother(t0, t0 + dt, T), a = lie[k], b = plant[k], A = gp(REST, a.d[0], 0, a.d[1]), Bp = gp(UP, b.d[0], 0, b.d[1]);
    const x = mix(A[0], Bp[0], u), z = mix(A[2], Bp[2], u), y = mix(foot(k, A[0], A[2]), foot(k, Bp[0], Bp[2]), u) + Math.sin(Math.PI * u) * 0.55;
    const g = smoother(t0 - 0.2, t0 + dt + 0.35, T);
    L[k] = { d: [x, y, z], m: v3(gd(REST, a.m), gd(UP, b.m), g), knee: v3(gd(REST, a.knee), gd(UP, b.knee), g), toe: ypr(mix(REST.yaw + a.yaw, UP.yaw + b.yaw, u), -Math.sin(Math.PI * u) * 0.7) };
  }
  return L;
}
// legs carried by the body in the air: 0 = just left the ground, 1 = tucked away
function legsAir(r, tuck, sway = 0) {
  const L = {};
  for (const k of KEY) {
    const s = k.endsWith('L') ? 1 : -1, f = k[0] === 'f', y = mix(f ? -3.1 : -3.3, f ? -1.95 : -1.15, tuck) + sway * 0.10, z = mix(f ? 3.6 : -1.6, f ? 3.0 : -3.5, tuck);
    L[k] = { d: at(r, s * (f ? 1.05 : 1.0), y, z), m: to(r, f ? [0, mix(-0.7, -0.25, tuck), -0.9] : [0, mix(-0.6, -0.15, tuck), -0.95]), knee: to(r, f ? [s * 0.5, -0.2, -1] : [s * 0.6, -0.6, 0.8]), toe: undefined };
    L[k].toe = ypr(r.yaw, r.pitch + mix(-1.2, f ? -2.1 : -2.4, tuck), 0);
  }
  return L;
}
const mixLegs = (a, b, t) => { const o = {}; for (const k of KEY) o[k] = { d: v3(a[k].d, b[k].d, t), m: v3(a[k].m, b[k].m, t), knee: v3(a[k].knee, b[k].knee, t), toe: qslerp(a[k].toe, b[k].toe, t) }; return o; };

// ---- wing beat: ph 0..1, down on the first half, folding a little on the way up --------------------------------
export function beat(ph, amp = 1) {
  const p = ph - Math.floor(ph), dn = p < 0.52, u = dn ? p / 0.52 : (p - 0.52) / 0.48, e = 0.5 - 0.5 * Math.cos(Math.PI * u);
  const elev = dn ? mix(0.98, -0.52, e) : mix(-0.52, 0.98, e), up = dn ? 0 : Math.sin(Math.PI * u), ld = dn ? Math.sin(Math.PI * u) : 0;
  return {
    w: { elev: 0.16 + (elev - 0.16) * amp, sweep: 0.02 - 0.16 * ld * amp + 0.26 * up * amp, twist: -0.06 + 0.20 * ld * amp - 0.30 * up * amp, elbow: 0.40 * up * amp, wrist: 0.32 * up * amp, fan: 0.45 - 0.3 * up, curl: -0.16 * ld * amp + 0.24 * up * amp, tip: -0.18 * ld * amp + 0.20 * up * amp, pron: 0, flex: -0.10 * ld * amp + 0.14 * up * amp },
    air: 0.35 + (0.65 * ld - 0.95 * up) * amp, lift: ld - 0.6 * up,
  };
}

// ---- flight path of the last shot ------------------------------------------------------------------------------
export const FLY0 = 16.0;
export function flightPath(T) {
  const t = T - FLY0;
  return [-10 + 13.0 * smoother(0, 3.2, t), 26.5 + 2.6 * t + 1.05 * Math.max(t - 0.9, 0) ** 2, 28 - 24.5 * t];
}
const BEAT = [[15.02, 0], [15.58, 0.52], [16.12, 1], [16.78, 1.52], [17.48, 2], [18.14, 2.52], [18.88, 3], [20.5, 3.25]];

export function act(T) {
  const breathe = (per, ph) => { const x = (T / per + ph) % 1; return x < 0.42 ? sstep(0, 0.42, x) : 1 - sstep(0.42, 0.95, x); };
  const P = { jaw: 0, breath: 0, flutter: 0, airL: 0, airR: 0 };
  // ---- 1. asleep, then rising ------------------------------------------------------------------------------
  if (T < 14.85) {
    const slow = breathe(4.4, 0.10), br = mix(slow, breathe(2.0, 0.3), sstep(7.5, 9, T));
    const kw = (s) => 0.10 * Math.max(s - 5, 0) / 7, awake = (i, s) => smoother(7.55 + kw(s), 9.25 + kw(s) * 1.5, T), stand = (i, s) => (s < -1 ? smoother(8.4 + (-s) * 0.05, 11.2 + (-s) * 0.05, T) : smoother(8.75 + kw(s) * 2, 10.55 + kw(s) * 3.4, T));
    let sp = mixSpine(mixSpine(S.sleep, S.wake, awake), S.stand, stand);
    const ro = keys([[11.6, 0], [12.35, -0.35], [12.95, 1], [13.9, 1], [14.45, 0]], T); if (ro !== 0) sp = mixSpine(sp, S.roar, ro);
    const cr = smoother(14.15, 14.78, T); sp = mixSpine(sp, S.crouch, cr);
    const live = sstep(8, 10, T), trem = sstep(12.8, 13.1, T) * (1 - sstep(13.7, 14.1, T));
    sp = add(sp, (s) => [live * (1.6 * noise1(T * 0.7 + s * 0.12) * clamp(s / 8)) + (s < 0 ? 5 * Math.sin(T * 1.3 + s * 0.42) * clamp(-s / 9) * mix(0.10, 1, live) : 0), (0.7 * br - 0.3) * clamp((s - 3) / 6) * mix(0.35, 1.2, live) + trem * 0.8 * noise1(T * 26 + s) * clamp((s - 5) / 6), 0]);
    const up = smoother(8.15, 10.35, T), lean = Math.sin(Math.PI * sstep(8.3, 9.9, T));
    const root = { p: v3(REST.p, UP.p, up), yaw: mix(REST.yaw, 0, smoother(8.2, 10.2, T)) + 0.10 * lean, pitch: mix(0, UP.pitch, smoother(8.7, 10.6, T)) - 0.14 * Math.sin(Math.PI * sstep(8.1, 9.3, T)), roll: -0.10 * Math.sin(Math.PI * 2 * sstep(8.2, 10.4, T)) };
    root.p[1] += 0.05 * br * up - 0.10 * ro * 0 + 0.035 * (1 - up) * br; root.p[1] -= 1.55 * cr; root.p[2] -= 0.55 * cr; root.pitch -= 0.17 * cr; root.pitch += 0.05 * Math.max(ro, 0);
    Object.assign(P, { root, ...sp, legs: legsAt(T), breath: br * mix(0.6, 1.2, live) - 0.3 + 1.6 * keys([[11.8, 0], [12.6, 1], [13.9, -0.5], [14.4, 0]], T) });
    P.jaw = keys([[9.9, 0], [10.35, 0.16], [10.95, 0.05], [12.3, 0.03], [12.75, 0.30], [13.05, 0.66], [13.75, 0.62], [14.3, 0.06]], T) + trem * 0.02 * noise1(T * 31);
    // wings: a shrug that throws off the snow, then shoulder, elbow, wrist, fingers in turn
    const W = (d) => {
      const t = T - d, shrug = Math.sin(Math.PI * sstep(9.35, 10.3, t)) * 0.16, a = (t0, t1) => { const u = clamp((t - t0) / (t1 - t0)), e = smoother(0, 1, u); return e; };
      const over = (t0, w, k) => { const u = t - t0; return u < 0 ? 0 : Math.exp(-u * 3.2) * Math.sin(u * w) * k; };
      const k = { elev: a(11.05, 12.05), sweep: a(11.15, 12.35), twist: a(11.10, 12.30), elbow: a(11.35, 12.55), wrist: a(11.65, 12.95), fan: a(12.2, 13.2), curl: a(11.9, 13.0), tip: a(12.0, 13.1) };
      const w = mixWing(WINGS.folded, WINGS.spread, (n) => k[n] ?? k.elev); w.elev += 0.62 * Math.sin(Math.PI * a(11.0, 12.95)) + over(12.8, 7, 0.10) + shrug; w.sweep -= shrug * 1.2; w.elbow -= shrug * 0.9; w.curl += 0.22 * Math.sin(Math.PI * a(11.8, 13.0)); w.tip += 0.3 * Math.sin(Math.PI * a(12.0, 13.2)) - over(13.0, 8, 0.12);
      w.elev += 0.025 * Math.sin(T * 1.9) * a(12.8, 13.4); return mixWing(w, WINGS.high, smoother(14.05, 14.85, t));
    };
    P.wingL = W(0); P.wingR = W(0.07); if (T < 9.4) P.wingR.sweep += 0.42 * (1 - smoother(8.4, 9.4, T));
    const open = sstep(11.7, 12.9, T); P.airL = open * (0.55 + 0.35 * Math.sin(T * 2.6)); P.airR = open * (0.55 + 0.35 * Math.sin(T * 2.6 + 0.8)); P.flutter = open * 0.5 + 1.0 * keys([[11.6, 0], [12.5, 1], [13.3, 0.15], [14.2, 0.1], [14.8, 0.5]], T);
  } else {
    // ---- 2. the leap and the first strokes --------------------------------------------------------------------
    const ph = keys(BEAT, T), b = beat(ph, 1.12), t = T - 14.85, far = T >= FLY0;
    let root;
    if (!far) {
      const go = clamp(t / 1.75), z = 0.15 + 3.4 * Math.max(t - 0.12, 0) + 12.8 * Math.max(t - 0.12, 0) ** 1.75, y = 2.37 + 9.6 * smoother(0.05, 1.0, t) + 5.6 * sstep(0.7, 1.9, t) + 0.25 * b.lift;
      root = { p: [0.0 + 0.7 * go, y, z], yaw: -0.05 * go, pitch: keys([[0, -0.04], [0.28, 0.62], [0.75, 0.58], [1.3, 0.20], [1.8, 0.10]], t), roll: 0.10 * sstep(0.7, 1.7, t) };
      const sp = mixSpine(mixSpine(S.crouch, S.launch, smoother(0.05, 0.55, t)), S.glide, 0.5 * sstep(0.9, 1.7, t)); Object.assign(P, add(sp, (s) => [0, (s < 0 ? 5 * Math.sin(ph * 6.283 - 0.6 + s * 0.22) * clamp(-s / 7) : -2.2 * b.lift * clamp(s / 9)), 0]));
      // the hind feet push until the legs are straight
      const g = legsAt(14.85), air = legsAir(root, sstep(0.55, 1.25, t)); P.legs = {}; const kF = smoother(0.10, 0.34, t), kH = smoother(0.30, 0.58, t), mx = (k, u) => mixLegs(g, air, u)[k]; for (const k of KEY) P.legs[k] = mx(k, k[0] === 'f' ? kF : kH);
      const w0 = mixWing(WINGS.high, b.w, smoother(0.02, 0.30, t)); P.wingL = w0; P.wingR = { ...w0 }; P.airL = P.airR = mix(0.5, b.air * 1.25, sstep(0, 0.3, t)); P.flutter = 0.55 * Math.abs(b.air);
      P.jaw = 0.10 * Math.sin(Math.PI * clamp(t / 1.2));
    } else {
      const p = flightPath(T), q = flightPath(T + 0.05), d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], a = flightPath(T - 0.25), c = flightPath(T + 0.30), sp2 = Math.hypot(d[0], d[2]);
      const gl = sstep(18.45, 19.1, T), yaw = Math.atan2(d[0], d[2]), bank = clamp((Math.atan2(c[0] - p[0], -(c[2] - p[2])) - Math.atan2(p[0] - a[0], -(p[2] - a[2]))) * 5.0, -0.34, 0.34) * (1 - 0.8 * gl); p[1] += 0.42 * b.lift * (1 - gl);
      root = { p, yaw, pitch: Math.atan2(d[1], sp2) + 0.06 + 0.16 * gl, roll: bank };
      Object.assign(P, add(S.glide, (s) => [s > 0 ? -bank * 14 * clamp((s - 5) / 7) : bank * 18 * clamp(-s / 12) + 2 * Math.sin(T * 1.8 + s * 0.3), s < 0 ? 4.5 * (1 - gl * 0.6) * Math.sin(ph * 6.283 - 0.6 + s * 0.22) * clamp(-s / 7) : -2.0 * b.lift * (1 - gl) * clamp(s / 9), s > 5 ? -bank * 40 * clamp((s - 5) / 7) : 0]));
      const w = mixWing(b.w, { ...WINGS.spread, elev: 0.26, twist: -0.34, fan: 0.55, curl: -0.05, tip: -0.10 }, gl); P.wingL = { ...w, elev: w.elev - bank * 0.10 }; P.wingR = { ...w, elev: w.elev + bank * 0.10 }; P.airL = P.airR = mix(b.air, 0.55, gl); P.flutter = 0.25; P.legs = legsAir(root, 1, Math.sin(T * 3));
    }
    P.root = root; P.breath = 0.3;
  }
  return P;
}

// the eye has its own clock
export function eyes(T) {
  const j = (a, b) => sstep(a, b, T), trem = j(5.45, 5.7) * (1 - j(6.0, 6.2)) * 0.05 * Math.max(0, noise1(T * 17));
  const up = trem + 0.10 * j(5.75, 5.95) + 0.36 * j(6.0, 6.35) + 0.52 * j(6.45, 6.85) + 0.06 * j(7.3, 7.5), low = 0.12 * j(5.85, 6.05) + 0.5 * j(6.05, 6.45) + 0.38 * j(6.5, 6.9);
  const bl = (t) => Math.exp(-(((T - t) / 0.075) ** 2)), blink = Math.min(bl(10.05) + bl(11.45), 1);
  return { up: clamp(up * (1 - blink)), low: clamp(low * (1 - 0.6 * blink)), third: 1 - sstep(6.62, 6.98, T) + 0.0, pupil: mix(0.95, 0.10, smoother(6.72, 7.35, T)) + 0.10 * j(7.8, 9), yaw: mix(0.20, -0.02, smoother(7.12, 7.22, T)) + mix(0, 0.10, smoother(7.52, 7.60, T)), pitch: mix(-0.10, 0.03, smoother(7.12, 7.24, T)), glow: 0.30 * j(6.7, 7.3) };
}
// how much stone and snow still clings to the hide
export const crustAt = (T) => keys([[5.4, 1], [6.4, 0.80], [7.8, 0.66], [8.6, 0.50], [9.6, 0.20], [10.6, 0.03], [11.2, 0]], T);
export const snowAt = (T) => keys([[7.7, 1], [8.6, 0.72], [9.5, 0.36], [10.6, 0.10], [12.2, 0]], T);
export const emberAt = (T) => keys([[7.0, 0], [8.6, 0.35], [10.2, 0.8], [12.2, 0.7], [12.9, 1.5], [13.8, 1.5], [14.6, 0.5], [16, 0.35]], T);
