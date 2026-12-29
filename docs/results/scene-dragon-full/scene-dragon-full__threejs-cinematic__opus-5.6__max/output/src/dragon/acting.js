// The dragon's performance, shot by shot. Input: story time T; output: controls for pose.solve().
import { keys, curve, ease, lerp, clamp, smooth, smoother } from '../gl.js';
import { V, bodyAt } from './rig.js';
import { euler, app, frame, mulM, axis } from './pose.js';

const { add, mad, norm, sub } = V, D = Math.PI / 180;
export const PERCH = { y: 40, ground: () => 40 };                     // replaced by the terrain module
const G = (x, z) => PERCH.ground(x, z);
const lerpK = (A, B, t) => A.map(([z, v], i) => [z, lerp(v, B[i][1], t)]);
const wob = (t, f, p = 0) => Math.sin(t * f * 6.2832 + p);
// a wing control: open/raise/sweep/twist for upper arm, forearm, hand
const wing = (o, r, s, t, belly = 0, curl = 0) => ({ open: Array.isArray(o) ? o : [o, o, o], raise: Array.isArray(r) ? r : [r, r, r], sweep: Array.isArray(s) ? s : [s, s, s], twist: Array.isArray(t) ? t : [t, t, t], belly, curl });

// slow sleeping breath: long in, longer out, short rest (period 4 s so the loop closes)
export const sleepBreath = (t) => { const u = ((t / 4) % 1 + 1) % 1; return u < .42 ? ease(u / .42) : u < .92 ? 1 - ease((u - .42) / .50) : 0; };

// ---------- shot 1 (and the last half second): asleep, curled round on the summit ----------
export function sleeping(t, still = 1) {
  const br = sleepBreath(t), hd = 92 * D, pos = [1.2, 0, -4.6]; pos[1] = G(pos[0], pos[2]) + 1.72;
  const b = euler(hd, 0, 0);
  return {
    pos, basis: b, breath: br * .105, ground: G, rest: () => 1, lift: (z) => .55 * smooth(8.5, 12, z) * (1 + br * .12 * still),
    yaw: [[-20, -.20], [-16, -.20], [-11, -.215], [-6, -.20], [-3, -.17], [2, -.17], [4.5, -.24], [7.5, -.30], [10.5, -.27], [12.4, -.10]],
    pitch: [[-20, 0], [12.4, 0]], roll: [[-20, 0], [12, 0]],
    look: norm([-.93, -.05 + br * .012 * still, .36]), lookW: .92, jaw: 0,
    fore: [0, 1].map((s) => legRest(b, pos, s, 'fore')), hind: [0, 1].map((s) => legRest(b, pos, s, 'hind')),
    wing: [0, 1].map((s) => wing(.02, [.05 + br * .05, .02 + br * .03, 0], 0, 0, .10)),
  };
}
// legs folded under a lying body
function legRest(b, pos, s, kind) {
  const sg = s ? -1 : 1, at = (p) => { const q = add(pos, app(b, p)); q[1] = G(q[0], q[2]) + .16; return q; };
  if (kind === 'fore') return { foot: at([sg * 2.05, 0, 2.6]), fwd: app(b, norm([sg * .18, 0, 1])), pole: app(b, norm([sg * .55, .35, -1])) };
  return { foot: at([sg * 2.35, 0, -3.6]), fwd: app(b, norm([sg * .25, 0, 1])), pole: app(b, norm([sg * .75, .9, .7])), meta: [0, .45, -.89] };
}

// ---------- shot 3: the head comes up and turns to the light ----------
export function waking(t) {
  const up = smoother(.35, 3.35, t), nk = smoother(.15, 2.9, t), br = .35 + .65 * ease(clamp((t - .4) / 2.4)) - .5 * ease(clamp((t - 2.9) / 1.4)), hd = 96 * D, pos = [-5.6, 0, -.6];
  pos[1] = G(pos[0], pos[2]) + lerp(1.72, 2.15, nk); const b = euler(hd, lerp(0, 9, nk) * D, 0);
  const A = { yaw: [[-20, -.12], [-12, -.10], [-5, -.06], [2, 0], [5, .02], [8, .05], [12.4, .06]], pitch: [[-20, 0], [-6, 0], [2, 0], [5, .02], [8, -.03], [12.4, -.02]] };
  const B = { yaw: [[-20, -.12], [-12, -.10], [-5, -.06], [2, 0], [5, .02], [8, .05], [12.4, .07]], pitch: [[-20, 0], [-6, 0], [2, .05], [5, .235], [8, .03], [12.4, -.20]] };
  const look = V.lerp(norm([.94, -.12, -.10]), norm([.70, .16, -.66]), up);
  return {
    pos, basis: b, breath: br * .09, ground: G, rest: (z) => smooth(1.5, -2.5, z), yaw: lerpK(A.yaw, B.yaw, nk), pitch: lerpK(A.pitch, B.pitch, nk), roll: [[-20, 0], [12, 0]],
    look: norm(look), lookW: .95, jaw: .05 + .20 * smooth(2.5, 3.4, t),
    fore: [0, 1].map((s) => ({ ...legRest(b, pos, s, 'fore'), foot: (() => { const q = add(pos, app(euler(hd, 0, 0), [s ? -1.75 : 1.75, 0, 3.1])); q[1] = G(q[0], q[2]) + .16; return q; })(), fwd: app(euler(hd, 0, 0), [0, 0, 1]) })), hind: [0, 1].map((s) => legRest(euler(hd, 0, 0), pos, s, 'hind')),
    wing: [0, 1].map((s) => wing(.03 + .05 * nk, [.06 + .10 * nk, .04 * nk, 0], 0, 0, .10)),
  };
}

// ---------- shot 4 (story time runs at 0.4x): wings thrown open with an overshoot ----------
// spring response with a gentle start: 0 -> 1.09 -> 1
export const spread = (t) => { if (t <= 0) return 0; const w = 4.55, z = .60, wd = w * Math.sqrt(1 - z * z), k = Math.exp(-z * w * t); return (1 - k * (Math.cos(wd * t) + z * w / wd * Math.sin(wd * t))); };
export function unfurl(t) {                                           // t: 0..1.6 s of real action
  const o = [spread((t - .02) * 1.28), spread((t - .13) * 1.24), spread((t - .24) * 1.24)], rise = smoother(0, 1.15, t), hd = 32 * D, pos = [-1.2, 0, -.8];
  pos[1] = G(pos[0], pos[2]) + lerp(2.9, 4.55, rise); const b = euler(hd, lerp(4, 24, rise) * D, 0), flat = euler(hd, 0, 0);
  const lift = lerp(.0, .30, smooth(.2, 1.1, t)), roar = smooth(.55, 1.0, t);
  const foot = (s, z, x) => { const q = add([pos[0], 0, pos[2]], app(flat, [(s ? -1 : 1) * x, 0, z])); q[1] = G(q[0], q[2]) + .16; return q; };
  return {
    pos, basis: b, breath: .10 * rise, ground: G, rest: (z) => smooth(-6, -12, z),
    yaw: [[-20, .05], [-12, .10], [-5, .05], [2, 0], [6, lerp(-.02, .03, rise)], [12.4, lerp(-.05, .02, rise)]],
    pitch: [[-20, .05], [-12, .07], [-6, .06], [-2, .03], [2, .04], [5, lerp(.10, .26, rise)], [8, lerp(.02, .03, rise)], [12.4, lerp(-.22, -.24, rise)]], roll: [[-20, 0], [12, 0]],
    look: norm([lerp(.50, .84, rise), lerp(-.08, .24, rise), lerp(.78, .46, rise)]), lookW: .95, jaw: .06 + .46 * roar,
    fore: [0, 1].map((s) => ({ foot: foot(s, 1.9 + (s ? .5 : 0), 2.0), fwd: app(flat, norm([(s ? -1 : 1) * .15, 0, 1])), pole: app(flat, [(s ? -1 : 1) * .35, .1, -1]) })),
    hind: [0, 1].map((s) => ({ foot: foot(s, -5.0 + (s ? .4 : 0), 1.95), fwd: app(flat, norm([(s ? -1 : 1) * .2, 0, 1])), pole: app(flat, [(s ? -1 : 1) * .4, .35, 1]), meta: [0, .80, -.60] })),
    wing: [0, 1].map((s) => wing(o, [lift + .10, lift * .7 + .02, lift * .4 - .06], [.12, .06, .0], [.10, .10, .06], .22 * o[2] + .5 * Math.max(0, o[2] - 1), .10)),
  };
}

// ---------- shot 5: crouch, leap, three wing beats, out through the top of the frame ----------
const BEAT = .92;                                                      // seconds per wing beat; the strong downstroke lands on 18.5
export const beatPhase = (T) => (T - 18.5) / BEAT;                     // integer = bottom half of the downstroke at full speed
const PATH = [[16, [-1.0, 4.1, -.8]], [16.45, [-1.0, 3.2, -1.1]], [16.8, [-1.0, 5.4, .2]], [17.2, [-1.0, 9.6, 4.6]], [17.6, [-1.1, 12.6, 13]], [18.05, [-1.7, 14.0, 27.5]], [18.5, [-2.6, 15.0, 44]], [18.8, [-3.2, 20.5, 54.5]], [19.1, [-3.9, 32, 64.5]], [19.5, [-4.6, 54, 76]], [20, [-5, 90, 90]]];
export const flightPos = (T) => { const p = curve(PATH, T); return [p[0], PERCH.y + p[1], p[2]]; };
export function flying(T) {
  const p = flightPos(T), v = norm(sub(flightPos(T + .04), flightPos(T - .04))), air = smooth(16.72, 17.1, T), crouch = smooth(16.0, 16.4, T) * (1 - smooth(16.5, 16.75, T));
  // wing beat: fast powerful downstroke, slower folded upstroke
  const ph = beatPhase(T), u = ph - Math.floor(ph + .5), beat = (q) => { const w = q - Math.floor(q); return w < .42 ? Math.cos(Math.PI * w / .42) : -Math.cos(Math.PI * (w - .42) / .58); };
  const q0 = ph + .21, amp = smooth(16.35, 16.75, T), a0 = beat(q0), a1 = beat(q0 - .07), a2 = beat(q0 - .15), vel = (beat(q0 + .02) - beat(q0 - .02)) / .04;          // vel < 0 on the way down
  const start = smooth(16.0, 16.5, T), pw = 1 - smooth(18.9, 19.3, T) * .0;
  const raise = [lerp(.30, .10 + .72 * a0, amp) + start * (1 - amp) * .35, lerp(.20, .04 + .50 * a1, amp), lerp(.06, -.02 + .46 * a2, amp)];
  const up = Math.max(0, vel) * .10 * amp, op = [1 - up * .35, 1 - up * 1.0, 1 - up * 1.1];
  const hd = lerp(14 * D, -2 * D, air), climb = Math.asin(clamp(v[1], -1, 1)), pit = lerp(lerp(16, -2, crouch) * D, climb * .62 + 8 * D, air), b = euler(hd, pit, .03 * wob(T, .5)), flat = euler(hd, 0, 0);
  const wave = (z) => .035 * Math.sin(T * 6.83 - z * .42) * air;
  const plant = (s, z, x) => { const q = add([-1.0, 0, -.8], app(flat, [(s ? -1 : 1) * x, 0, z])); q[1] = G(q[0], q[2]) + .16; return q; };
  const off = smooth(16.74, 17.0, T), trail = (s, o) => add(p, app(b, [(s ? -1 : 1) * o[0], o[1], o[2]]));
  return {
    pos: p, basis: b, breath: .05 + .04 * a0, ground: G, rest: (z) => (1 - air) * smooth(-6, -12, z), yaw: [[-20, 0], [-10, .02 * wob(T, .55) + wave(-10)], [2, 0], [12.4, .02 * wob(T, .4)]],
    pitch: [[-20, lerp(.05, .03 + wave(-20) * 1.6, air)], [-14, lerp(.06, wave(-14) * 1.3, air)], [-8, lerp(.06, wave(-8), air)], [-3, .02], [2, .02 * a0], [5, lerp(.22, .05 + .03 * a0, air)], [8, lerp(.03, .0, air)], [12.4, lerp(-.24, -.07 - .03 * a0, air)]], roll: [[-20, 0], [12, 0]],
    look: norm(V.lerp([.10, .05, 1], [v[0], v[1] * .55 - .05, v[2]], air)), lookW: .8, jaw: .06 + .55 * smooth(16.3, 16.7, T) * (1 - smooth(17.7, 18.2, T)),
    fore: [0, 1].map((s) => ({ foot: V.lerp(plant(s, 1.9, 2.0), trail(s, [1.55, -2.5, .9]), off), fwd: norm(V.lerp(app(flat, [0, 0, 1]), app(b, [0, -.75, -.55]), off)), up: norm(V.lerp([0, 1, 0], app(b, [0, .5, -.8]), off)), pole: V.lerp(app(flat, [(s ? -1 : 1) * .35, .1, -1]), app(b, [(s ? -1 : 1) * .5, .1, -1]), off) })),
    hind: [0, 1].map((s) => ({ foot: V.lerp(plant(s, -5.0, 1.95), trail(s, [1.25, -2.4, -9.6]), off), fwd: norm(V.lerp(app(flat, [0, 0, 1]), app(b, [0, -.55, -.85]), off)), up: norm(V.lerp([0, 1, 0], app(b, [0, .85, -.5]), off)), pole: V.lerp(app(flat, [(s ? -1 : 1) * .4, .35, 1]), app(b, [(s ? -1 : 1) * .3, -.8, .4]), off), meta: [0, .80, -.60] })),
    wing: [0, 1].map((s) => wing(op, raise, [.16 - .20 * a0 * amp, .10 - .10 * a1 * amp, -.10 * a2 * amp], [.10 + .16 * clamp(-vel * .12, -1, 1) * amp, .08 + .20 * clamp(-vel * .12, -1, 1) * amp, .22 * clamp(-vel * .12, -1, 1) * amp], .20 + .55 * clamp(-vel * .13, -.35, 1) * amp, .10 + .25 * clamp(vel * .12, 0, 1))),
  };
}

export function perform(T) {
  if (T < 4) return sleeping(T);
  if (T < 8) return sleeping(T, .12);
  if (T < 12) return waking(T - 8);
  if (T < 16) return unfurl((T - 12) * .4);
  if (T < 19.5) return flying(T);
  return sleeping(T - 20);
}
