// The film as a pure function of time: film(t) -> everything one frame needs. Nothing accumulates,
// so any moment can be drawn directly and second 20 always meets second 0.
import { box } from './rig.js';
import { BUD, CASE } from './shape.js';

export const DURATION = 20;
export const CUTS = [0, 4.4, 8.6, 12.6, 20];

/* ---------- curves ---------- */
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, t) => { const x = cl((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const sss = (a, b, t) => { const x = cl((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], k)) : lerp(a, b, k));
const bump = (a, b, c, d, t) => ss(a, b, t) * (1 - ss(c, d, t));

/* ---------- light colours ---------- */
const WARM = [1, 0.91, 0.79], COOL = [0.76, 0.88, 1], WHITE = [1, 0.985, 0.96];

const REST = CASE.cBot; // the case resting on the table
const seatQ = [-Math.SQRT1_2, 0, 0, Math.SQRT1_2]; // bud lying in its tray, face up

// a bud planted in the table like a garden stone: foot position, yaw, lean back, roll
function plant(x, z, yaw, lean, roll) {
  const [a, b, c] = [-lean, yaw, roll], sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b), sc = Math.sin(c), cc = Math.cos(c);
  // R = Ry * Rx * Rz applied to the centre of the round foot (0, botY, -1)
  const v = [0, BUD.botY, -1], r1 = [cc * v[0] - sc * v[1], sc * v[0] + cc * v[1], v[2]], r2 = [r1[0], ca * r1[1] - sa * r1[2], sa * r1[1] + ca * r1[2]], r3 = [cb * r2[0] + sb * r2[2], r2[1], -sb * r2[0] + cb * r2[2]];
  return { p: [x - r3[0], BUD.rBot - 0.15 - r3[1], z - r3[2]], r: [a, b, c] };
}

// distance of a point along the lens axis: where to pull focus
const depth = (cam, l, p) => { const d = l.map((v, i) => v - cam[i]), n = Math.hypot(...d); return p.reduce((s, v, i) => s + ((v - cam[i]) * d[i]) / n, 0); };

/* ---------- shots ---------- */
// 1. The grain. So close that the lid of the case is a landscape of lines; light crosses it.
function grain(u, t) {
  const k = u / 4.4, x = lerp(9, -5, k);
  const sweep = lerp(-170, 190, sss(-0.4, 4.6, u));
  return {
    cam: { p: [x + 3, 28 + 27, 4.5 + 36], l: [x, 28, 3.5], fov: 24, roll: -0.03 },
    lens: { a: 1.15, focus: 45, max: 22 },
    pod: { p: [0, REST, 0], r: [0, lerp(-0.22, 0.10, k), 0], open: 0 },
    lights: [
      box([sweep, 120, -70], [0, 28, 0], 46, 190, 5.2 * ss(0, 0.8, u), { tint: WARM, fall: 1.5, soft: 0.22 }),
      box([0, 70, -190], [0, 28, 0], 420, 7, 7 * ss(0, 0.5, u), { tint: COOL, soft: 0.3 }),
      box([-60, 150, 120], [0, 28, 0], 120, 60, 0.7 * ss(1, 3, u), { tint: WHITE, soft: 0.3 }),
    ],
    table: { stones: [[0, 0, 30, 1]], uReflK: 0 }, // the mirror image hides under the case here
    bg: { base: [0.002, 0.002, 0.0024] },
  };
}

// 2. One bud turns from the ear side to the grained blade; its twin answers behind it.
function turn(u, t) {
  const k = u / 4.2, ry = lerp(2.35, 6.62, sss(-0.5, 4.6, u));
  return {
    cam: { p: [lerp(20, 4, k), lerp(2, 6, k), 150], l: [lerp(12, 10, k), -3.4, -3], fov: lerp(16.5, 15.2, k), roll: 0 },
    lens: { a: 1.6, focus: 147, max: 20 },
    budR: { p: [0, 0, 0], r: [0.06, ry, -0.16] },
    budL: { p: [lerp(41, 45, k), -5.5, -95], r: [0.1, -ry + 0.5, 0.20] },
    lights: [
      box([-120, 46, 70], [0, 0, 0], 34, 190, 7.5, { tint: WARM, fall: 1.4, soft: 0.16 }),
      box([118, 30, -60], [0, 0, 0], 22, 210, 11, { tint: COOL, fall: 1, soft: 0.14 }),
      box([lerp(-60, 60, k), 170, 20], [0, 0, 0], 160, 46, 4.5, { tint: WHITE, soft: 0.2 }),
      box([30, 20, 220], [0, 0, 0], 90, 140, 0.55, { tint: WHITE, soft: 0.4 }),
    ],
    bg: { dir: [0.12, 0.05, -1], tight: 30, glow: [0.020, 0.021, 0.024], base: [0.0018, 0.0018, 0.0020] },
  };
}

// 3. The case opens along its seam; the blades inside catch the light one after the other.
function open(u, t) {
  const k = u / 4.0, lift = sss(0.4, 2.7, u);
  const el = lerp(0.20, 0.70, sss(0.1, 4.2, u)), az = lerp(-0.42, -0.12, k), d = lerp(158, 166, sss(0.3, 3.2, u)), ly = lerp(17, 29, sss(0.3, 2.8, u));
  return {
    cam: { p: [Math.sin(az) * Math.cos(el) * d, ly + Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d], l: [0, ly, lerp(0, -4, k)], fov: lerp(27, 30, sss(0.3, 2.8, u)) }, // the open lid stays whole in the frame
    lens: { a: 1.3, focus: d - 10, max: 16 },
    pod: { p: [0, REST, 0], r: [0, 0, 0], open: 1.5 * lift },
    budR: { p: [CASE.budX, REST + CASE.budY, CASE.budZ], q: seatQ, seat: 1 },
    budL: { p: [-CASE.budX, REST + CASE.budY, CASE.budZ], q: seatQ, seat: 1 },
    lights: [
      box([-130, 110, 60], [0, 12, 0], 50, 200, 5, { tint: WARM, soft: 0.16, floor: 0.5 }),
      box([150, 90, -60], [0, 18, 0], 30, 200, 8, { tint: COOL, soft: 0.14, floor: 0.35 }),
      box([lerp(-150, 60, ss(1.2, 4, u)), 18 + 212 * Math.sin(el + 0.1), -212 * Math.cos(el + 0.1)], [0, 18, 0], 110, 80, 3.2 * ss(0.8, 2.0, u), { tint: WHITE, soft: 0.3, fall: 3.5 }), // stays in the mirror direction of the blades
      box([20, 70, 260], [0, 40, 0], 160, 90, 0.9 * ss(1.2, 3.2, u), { tint: WARM, soft: 0.5, floor: 0 }),
    ],
    table: { stones: [[0, 0, 30, 1]] },
    bg: { dir: [0, 0.02, -1], tight: 14, glow: [0.016, 0.017, 0.020], base: [0.0018, 0.0018, 0.0020] },
  };
}

// 4. The set piece: three stones on a raked table, everything turning together.
function garden(u, t) {
  const k = u / 7.4, rise = sss(-0.6, 5.4, u), phi = lerp(-0.70, 0.10, 1 - Math.pow(1 - k, 1.35));
  const turnP = (x, z) => [Math.cos(phi) * x + Math.sin(phi) * z, -Math.sin(phi) * x + Math.cos(phi) * z];
  const st = [[28, -8, 31, 1], [-18, 20, 7.2, 1], [-36, -5, 7.2, 1]];
  const at = (i) => turnP(st[i][0], st[i][1]);
  const az = lerp(0.42, -0.03, rise), el = lerp(0.17, 0.47, rise), d = lerp(205, 262, rise);
  const look = mix([2, 17, 4], [-33, 13, 4], rise), cam = [look[0] + Math.sin(az) * Math.cos(el) * d, look[1] + Math.sin(el) * d, look[2] + Math.cos(az) * Math.cos(el) * d];
  return {
    cam: { p: cam, l: look, fov: 24 },
    lens: { a: lerp(2.2, 1.5, rise), focus: lerp(depth(cam, look, [at(1)[0], 16, at(1)[1]]), d - 5, rise), max: 14 }, // the bud first, then everything
    pod: { p: [at(0)[0], REST, at(0)[1]], r: [0, phi - 0.1, 0], open: 0 },
    budR: plant(...at(1), phi + 0.28, 0.30, -0.05),
    budL: plant(...at(2), phi + 2.45, 0.10, 0.06),
    lights: [
      box([-150, 120, 130], [0, 14, 0], 70, 150, 4.5, { tint: WARM, soft: 0.2, fall: 1.6, floor: 0.12 }),
      box([190, 110, -60], [0, 18, 0], 36, 180, 8, { tint: COOL, soft: 0.14, floor: 0.25 }),
      box([lerp(-185, 125, ss(0.9, 7.4, u)), 250, -120], [10, 0, 0], 200, 70, 8, { tint: WHITE, soft: 0.25, fall: 1.4 }), // crosses the table while the name appears
      box([185, 52, 200], [-16, 14, 10], 60, 130, 2.6 * ss(0.5, 4.5, u), { tint: WARM, soft: 0.35, fall: 1.2, floor: 0.06 }),
    ],
    table: { phi, stones: st, uPitch: 3.0, uTheta: 0.5, uLand: 0.15, wave: [1.6 * bump(1.2, 2.6, 4.8, 7.2, u), 0.26, u * 5.2, 20 + 52 * Math.max(0, u - 1.0)] },
    bg: { dir: [0.1, 0.06, -1], tight: 12, glow: [0.018, 0.020, 0.024], base: [0.002, 0.002, 0.0024] },
  };
}

const SHOTS = [grain, turn, open, garden];

/* ---------- words ---------- */
function words(t) {
  return {
    line: { in: ss(1.3, 2.9, t), out: ss(3.7, 4.35, t) },
    title: { in: ss(14.3, 16.1, t), out: ss(19.1, 19.9, t) },
    tag: { in: ss(15.5, 17.0, t), out: ss(19.0, 19.8, t) },
  };
}

export function film(t) {
  t = ((t % DURATION) + DURATION) % DURATION;
  let i = 0; while (i < SHOTS.length - 1 && t >= CUTS[i + 1]) i++;
  const S = SHOTS[i](t - CUTS[i], t);
  S.words = words(t); S.shot = i; S.t = t;
  S.film = { uExp: 1, uFade: ss(-0.02, 0.3, t) * (1 - ss(19.3, 19.96, t)), ...(S.film || {}) };
  return S;
}
