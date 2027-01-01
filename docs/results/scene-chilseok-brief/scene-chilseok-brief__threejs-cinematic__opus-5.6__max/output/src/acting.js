// What the two of them do, as poses at film time T. Local frame: +z ahead, +y up, +x the figure's left.
import { v3, Walk } from './body.js';
import { deckY, deckSlope, clamp, mix, smooth, smoother, n1, B_L } from './world.js';

const ramp = (t, D, v0, v1) => { const x = clamp(t / D); return v0 * t + (v1 - v0) * (t < D ? D * (x * x * x - x * x * x * x / 2) : D / 2 + (t - D)); };
export const BANK_J = 24.4, BANK_G = -24.4;
export const T_RUN = 9.7, T_MEET = 12.5, T_TOUCH = 14.8;

const close = (t) => 0.10 * (1 - smoother(15.05, 16.1, t));
const wJ1 = new Walk(T_RUN - .4, T_MEET, (t) => 16.6 - ramp(t - T_RUN + .4, 1.5, .9, 3.0), .30, .90, 3.0, .15);
const wG1 = new Walk(T_RUN - .4, T_MEET, (t) => -13.6 + ramp(t - T_RUN + .4, 1.2, 1.6, 3.1), .34, 1.02, 3.0, .4);
const wJ2 = new Walk(T_MEET - .3, 20, (t) => .375 + close(t) + .62 * Math.pow(Math.max(0, T_TOUCH - t), 2), .28, .86, 3.0, .1);
const wG2 = new Walk(T_MEET - .3, 20, (t) => -(.385 + close(t) + .66 * Math.pow(Math.max(0, T_TOUCH - .10 - t), 2)), .30, .98, 3.0, .32);

function base(T, x, z, yaw, dir) {
  return { t: T, x, y: deckY(x), z, yaw, dir, v: 0, psi: 0, slope: deckSlope(x), onDeck: Math.abs(x) < B_L ? 1 : 0, lean: .02, twist: 0, push: 0, hp: 0, hy: 0, hr: 0, shut: 0, drag: .02, lag: 0, hold: 0, wind: .45, curl: [.35, .35], elbow: [v3(.55, -.6, -.6), v3(-.55, -.6, -.6)], foot: null, wrist: null };
}
const still = (x, d, a) => [{ x: x + d * a, y: 0, pitch: 0, press: 0 }, { x: x - d * a, y: 0, pitch: 0, press: 0 }];
function gait(P, w, T, lift) { P.v = w.v(T); P.psi = w.psi(T); P.foot = [w.foot(0, T, lift), w.foot(1, T, lift)]; const v0 = w.v(T - .14), v1 = w.v(T - .30); P.drag = .02 + .30 * clamp(v0 / 3); P.lag = clamp((P.v - v1) * 1.3, -1, 1); }

// world point -> figure space
function local(P, wx, wy, wz) { const s = Math.sin(P.yaw), c = Math.cos(P.yaw), dx = wx - P.x, dz = wz - P.z; return v3(dx * c - dz * s, wy - P.y, dx * s + dz * c); }

export function jiknyeoPose(T) {
  let P; const DIR = -1, yaw = -Math.PI / 2;
  if (T < T_RUN - .4 || T >= 20) { // waiting on her bank
    P = base(T, BANK_J, 1.75, yaw + .06, DIR); P.foot = still(P.x, DIR, .035); const up = smooth(5.25, 5.95, T) * (1 - .55 * smooth(6.35, 7.1, T)); P.hp = mix(.10, -.30, up) + .02 * n1(T * .6); P.hy = mix(.02, .24, up) + .05 * n1(T * .5 + 9); P.wind = .55 + .55 * smooth(5.0, 5.6, T); P.scarfL = 1.7; P.scarfUp = .30;
    const rise = smooth(5.3, 6.2, T); P.wrist = [v3(.050, mix(1.015, 1.13, rise), mix(.232, .215, rise)), v3(-.045, mix(1.000, 1.12, rise), mix(.238, .222, rise))]; P.curl = [.55, .5]; P.elbow = [v3(.9, -.5, -.3), v3(-.9, -.5, -.3)]; P.lean = .03; P.shut = blink(T, [1.7, 6.42]); return P;
  }
  const s5 = T >= T_MEET, w = s5 ? wJ2 : wJ1; P = base(T, w.x(T), .05, yaw, DIR); gait(P, w, T, .13); const run = clamp(P.v / 2.8), k = P.psi * Math.PI * 2, sw = Math.sin(k);
  P.lean = .02 + .17 * run; P.wind = .35; P.scarfL = s5 ? 2.0 : 1.35; P.scarfK = s5 ? [1, 1] : [.34, 1]; /* the tail next to the lens stays short */ P.scarfUp = s5 ? mix(.52, .30, run) : -.06;
  const holdS = s5 ? 1 - smooth(13.7, 14.35, T) : smooth(T_RUN - .4, T_RUN + .1, T); P.hold = holdS;
  // left hand gathers the skirt, right hand reaches ahead
  const a = v3(.235, .900 + .015 * sw, .215), b = v3(-.20, 1.03 + .05 * sw * run, .17 + .15 * sw * run), rst = v3(.21, .92, .10); let L = rst.lerp(a, holdS), R = b;
  P.curl = [mix(.35, .95, holdS), .30]; P.hp = -.05 - .05 * run; P.hy = .02 * n1(T);
  if (s5) {
    const g = smoother(13.55, 14.70, T), g2 = smoother(13.95, 14.85, T), sq = smooth(14.8, 15.3, T), y0 = deckY(0) + mix(1.120, 1.105, sq) + .004 * Math.sin(T * 1.9);
    const hx = mix(P.x - .40, .012, smooth(14.3, 14.85, T)); const Rw = local(P, hx + .092, y0 + .022, -.112), Lw = local(P, hx + .092, y0 + .022, .118);
    R.lerp(Rw, g); L.lerp(Lw, g2); P.handDir = [{ f: v3(-.16, .02, 1).normalize(), up: v3(.10, 1, .12), k: g2 }, { f: v3(.16, .02, 1).normalize(), up: v3(-.10, 1, .12), k: g }];
    P.curl = [mix(P.curl[0], mix(.16, .62, sq), g2), mix(.30, mix(.14, .62, sq), g)]; P.elbow = [v3(1.25, -.62, -.10), v3(-1.25, -.62, -.10)];
    const m = smooth(14.9, 16.1, T); P.lean = mix(P.lean, .165, m); P.hp = mix(P.hp, mix(-.20, -.055, smooth(15.6, 16.5, T)), smooth(13.6, 14.8, T)); P.hr = .05 * m; P.push = .015 * m; P.shut = Math.max(blink(T, [13.4]), smooth(15.75, 16.05, T)); P.wind = mix(.35, .8, smooth(14.6, 15.4, T)); P.scarfUp = mix(P.scarfUp, .62, m); P.frontMax = mix(9, Math.max(.20, P.x + .085), smooth(14.2, 15, T)); P.meet = m;
  }
  P.wrist = [L, R]; return P;
}

export function gyeonuPose(T) {
  let P; const DIR = 1, yaw = Math.PI / 2;
  if (T < T_RUN - .4 || T >= 20) { // his bank, lantern in hand, the ox beside him
    P = base(T, BANK_G, 1.35, yaw - .02, DIR); P.foot = still(P.x, DIR, .05); P.hp = -.02 - .16 * smooth(4.5, 5.2, T) + .02 * n1(T * .5 + 30); P.hy = -.05 + .05 * n1(T * .4 + 3); P.wind = .6; P.wrist = [v3(.23, .90, .04), v3(-.24, 1.16 + .006 * Math.sin(T * 1.4), .34)]; P.curl = [.4, .95]; P.lean = .02; P.shut = blink(T, [2.6, 6.1]); return P;
  }
  const s5 = T >= T_MEET, w = s5 ? wG2 : wG1; P = base(T, w.x(T), -.05, yaw, DIR); gait(P, w, T, .17); const run = clamp(P.v / 2.8), k = P.psi * Math.PI * 2, sw = Math.sin(k);
  P.lean = .02 + .20 * run; P.wind = .4; const amp = run; let L = v3(.235 - .03 * amp, mix(.90, 1.10, amp) + .05 * sw * amp, .06 + (.08 - .24 * sw) * amp), R = v3(-.235 + .03 * amp, mix(.90, 1.10, amp) - .05 * sw * amp, .06 + (.08 + .24 * sw) * amp); P.curl = [mix(.35, .7, run), mix(.35, .7, run)]; P.elbow = [v3(.35, -.4, -.9), v3(-.35, -.4, -.9)]; P.hp = -.04 * run;
  if (s5) {
    const g = smoother(13.35, 14.60, T), g2 = smoother(13.75, 14.80, T), sq = smooth(14.8, 15.3, T), y0 = deckY(0) + mix(1.120, 1.105, sq) + .004 * Math.sin(T * 1.9); const hx = mix(P.x + .42, -.004, smooth(14.3, 14.85, T));
    const Rw = local(P, hx - .098, y0 - .020, .118), Lw = local(P, hx - .098, y0 - .020, -.112); R.lerp(Rw, g); L.lerp(Lw, g2); // right hand (+z, nearer the lens) leads
    P.handDir = [{ f: v3(-.14, .06, 1).normalize(), up: v3(.15, -1, .1), k: g2 }, { f: v3(.14, .06, 1).normalize(), up: v3(-.15, -1, .1), k: g }]; P.curl = [mix(P.curl[0], mix(.12, .55, sq), g2), mix(P.curl[1], mix(.10, .55, sq), g)]; P.thumb = [mix(.5, .85, sq), mix(.5, .85, sq)]; P.elbow = [v3(.55, -.75, -.5), v3(-.55, -.75, -.5)];
    const m = smooth(14.9, 16.1, T); P.lean = mix(P.lean, .170, m); P.hp = mix(P.hp, mix(.15, .30, smooth(15.6, 16.6, T)), smooth(13.8, 14.9, T)); P.hr = -.05 * m; P.push = .01 * m; P.shut = Math.max(blink(T, [13.9]), smooth(16.15, 16.5, T)); P.wind = mix(.4, .85, smooth(14.6, 15.4, T)); P.meet = m;
  }
  P.wrist = [L, R]; return P;
}
function blink(T, ts) { let b = 0; for (const t of ts) b = Math.max(b, 1 - Math.abs(T - t) / .09); return clamp(b * 1.6); }

export function feetOf(PJ, PG) { const o = []; for (const [P, w, s] of [[PJ, .062, 1], [PG, .082, -1]]) if (P.onDeck) P.foot.forEach((f, i) => { if (f.press > .01) o.push({ x: f.x, z: P.z + (i ? -1 : 1) * w * s, press: f.press }); }); return o; }
