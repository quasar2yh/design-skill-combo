// The shot list. Everything on screen is a pure function of T (0..20 s).
import { keys, curve, ease, easeSpan, lerp, clamp, smooth, smoother } from './gl.js';
import { light, kelvin } from './film.js';

export const DUR = 20, LOOP_IN = 19.5;        // the last half second returns to shot 1
export const GAUGE = 36;                      // 35 mm film: 36 mm wide gate, 16:9 crop
export const vfov = (mm) => 2 * Math.atan(GAUGE / 2 / mm / (16 / 9));

export const SHOTS = [
  { n: 1, t0: 0, t1: 4, mm: 24, speed: 1 },
  { n: 2, t0: 4, t1: 8, mm: 85, speed: 1 },
  { n: 3, t0: 8, t1: 12, mm: 35, speed: 1 },
  { n: 4, t0: 12, t1: 16, mm: 28, speed: .4 },
  { n: 5, t0: 16, t1: 20, mm: 24, speed: 1 },
];
export const shotAt = (T) => SHOTS.find((s) => T < s.t1) || SHOTS[4];

// ---------- colour script: hex codes are what must appear on screen (inverted through the film response) ----------
// zen / mid / hor: sky from top to horizon, glow: air around the sun, gk: horizon band, wide lobe, tight lobe, disc
const LOOK = {
  1: [{ zen: '#1b1f46', mid: '#2b2f5c', hor: '#4f4683', glow: '#86689a', gk: [1.1, .10, 0, 0], sky: [5.0, 8, 2, 0], ge: 14, el: -7, K: 2500, sun: 0, lit: 1.5, frost: 1, ck: 1, amb: 1.15, haze: [2.0e-4, .010, 0, 1] },
      { zen: '#232751', mid: '#383a6c', hor: '#625590', glow: '#9c749c', gk: [1.3, .14, 0, 0], sky: [5.0, 8, 2, 0], ge: 14, el: -5, K: 2500, sun: 0, lit: 1.6, frost: 1, ck: 1, amb: 1.2, haze: [2.0e-4, .010, 0, 1] }],
  2: [{ zen: '#262a55', mid: '#3f3f74', hor: '#6b5b95', glow: '#a0769f', gk: [1.3, .15, 0, 0], sky: [5, 8, 2, 0], ge: 14, el: -4.5, K: 2500, sun: 0, lit: 1.6, frost: 1, ck: 1, amb: 1.05, haze: [2.0e-4, .010, 0, 1] },
      { zen: '#3a3a6e', mid: '#6b5b95', hor: '#9778a8', glow: '#d08c8c', gk: [1.4, .2, 0, 0], sky: [5, 8, 2, 0], ge: 14, el: -1, K: 2500, sun: 0, lit: 1.8, frost: 1, ck: 1, amb: 1.2, haze: [2.0e-4, .010, 0, 1] }],
  3: [{ zen: '#33376b', mid: '#66558c', hor: '#bb7a62', glow: '#f39246', gk: [1.5, .55, .08, 22], sky: [5.0, 8, 2.0, .30], ge: 12, el: 4.4, K: 2500, sun: 2.6, lit: 0, frost: .55, ck: .34, amb: .9, haze: [1.1e-3, .016, 24, 1] },
      { zen: '#4b5088', mid: '#a57a86', hor: '#ea9c5c', glow: '#ffa24c', gk: [2.0, 1.0, .20, 34], sky: [5.0, 8, 2.0, .35], ge: 11, el: 12.4, K: 2900, sun: 3.4, lit: 0, frost: .25, ck: .34, amb: 1.0, haze: [1.3e-3, .016, 24, 1] }],
  4: [{ zen: '#4a78aa', mid: '#a9adb4', hor: '#f0c184', glow: '#ffc873', gk: [1.5, .75, .22, 34], sky: [6.0, 7, 1.8, .40], ge: 16, el: 14, K: 3300, sun: 3.6, lit: 0, frost: .12, ck: .19, amb: 1.0, haze: [5e-4, .012, 20, 1] },
      { zen: '#4080bd', mid: '#9dbccb', hor: '#f6d49a', glow: '#ffd28a', gk: [1.4, .70, .22, 34], sky: [7.0, 7, 1.8, .30], ge: 20, el: 16.5, K: 3800, sun: 3.8, lit: 0, frost: 0, ck: .165, amb: 1.0, haze: [4e-4, .012, 20, 1] }],
  5: [{ zen: '#2f74c6', mid: '#7db6e2', hor: '#efe0bd', glow: '#ffdc9c', gk: [.95, .52, .20, 34], sky: [8.0, 9, 2.0, .20], ge: 30, el: 16.8, K: 4100, sun: 3.9, lit: 0, frost: 0, ck: .125, amb: .95, haze: [2.6e-4, .010, 0, 1] },
      { zen: '#2468c4', mid: '#62a8e4', hor: '#ede6cd', glow: '#ffe3b0', gk: [.75, .42, .18, 34], sky: [9.0, 9.5, 2.0, .08], ge: 44, el: 18.2, K: 4500, sun: 4.0, lit: 0, frost: 0, ck: .12, amb: 1.0, haze: [2.3e-4, .010, 0, 1] }],
};
const mixLook = (a, b, t) => { const o = {}; for (const k in a) o[k] = typeof a[k] === 'string' ? light(a[k]).map((v, i) => Math.exp(lerp(Math.log(v), Math.log(light(b[k])[i]), t))) : Array.isArray(a[k]) ? a[k].map((v, i) => lerp(v, b[k][i], t)) : lerp(a[k], b[k], t); return o; };
const mixState = (a, b, t) => { const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => lerp(v, b[k][i], t)) : typeof a[k] === 'number' ? lerp(a[k], b[k], t) : (t < .5 ? a[k] : b[k]); return o; };
export function lookAt(T) {
  const s = shotAt(T), l = mixLook(LOOK[s.n][0], LOOK[s.n][1], clamp((T - s.t0) / 4));
  if (T <= LOOP_IN) return l;
  const back = mixLook(LOOK[1][0], LOOK[1][1], 0), u = (T - LOOP_IN) / (DUR - LOOP_IN), o = mixState(l, back, ease(u)), out = 1 - smooth(0, .62, u); o.el = lerp(l.el, back.el, smooth(.55, 1, u)); o.sun = l.sun * out; o.gk = o.gk.map((v, i) => i > 1 ? l.gk[i] * out : v); o.lit = back.lit * smooth(.2, 1, u); o.frost = 1; return o;       // the light goes out first, only then does the sun sink unseen
}
export const loopMix = (T) => T <= LOOP_IN ? 0 : ease((T - LOOP_IN) / (DUR - LOOP_IN));

export const SUN_AZ = 9 * Math.PI / 180;       // the sun rises 9 degrees right of -Z, above a saddle in the far range
export const RIDGE_EL = 6.0;                  // elevation of that saddle seen from shot 3 (degrees): the sun clears it at about 8.8 s

// ---------- cameras ----------
// each returns { p, t (look-at target), roll }; every move is a sine ease-in-out over the whole shot, so nothing starts or stops abruptly
const mv = (a, b, e) => a.map((v, i) => lerp(v, b[i], e));
const sh = (t, f, s) => Math.sin(t * f + s) * .6 + Math.sin(t * f * 1.73 + s * 2.1) * .4;
export const HOME = { p: [-9, 44, 88], t: [-4, 41.7, 0] };           // first frame of shot 1 = framing of shot 5
export const SET2 = { p: [0, 45, 10], t: [0, 42, 0], eye: 2.7, rock: 1.1 };      // filled in once the head's resting place is known
export function camAt(T) {
  const s = shotAt(T), e = ease((T - s.t0) / 4);
  if (s.n === 1) return { p: mv(HOME.p, [-7, 44.8, 74], e), t: mv(HOME.t, [-3, 46.6, 0], e), roll: 0 };          // slow dolly in, slight tilt up
  if (s.n === 2) { const a = .0016, b = .0022; return { p: [SET2.p[0] + sh(T, 1.7, .4) * a, SET2.p[1] + sh(T, 2.1, 1.3) * a, SET2.p[2] + sh(T, 1.3, 2.2) * a], t: [SET2.t[0] + sh(T, 2.3, .9) * b, SET2.t[1] + sh(T, 1.9, 2.7) * b, SET2.t[2]], roll: 0 }; }    // locked off, barely breathing
  if (s.n === 3) return { p: mv([.8, 41.9, 27], [-5.2, 41.9, 26.4], e), t: mv([3.9, 46.1, -1], [-2.0, 46.3, -1], e), roll: 0 };   // slow truck to the left, low angle
  if (s.n === 4) return { p: mv([7.5, 29, 47], [5.0, 53, 45], e), t: mv([.6, 46.5, 0], [.2, 47.5, 0], e), roll: 0 };               // crane up
  // shot 5: locked off; the shock of the great downstroke at 18.5 s reaches the camera and dies away within half a second
  const u = T - 18.5, k = u > 0 ? Math.min(u / .035, 1) * Math.exp(-u * 6.2) * (1 - smooth(.75, .98, u)) : 0;
  return { p: [HOME.p[0] + sh(u, 61, .3) * .16 * k, HOME.p[1] + (sh(u, 73, 1.9) * .24 + .10) * k, HOME.p[2] + .35 * k], t: [HOME.t[0] + sh(u, 57, 2.2) * 1.3 * k, HOME.t[1] + sh(u, 66, .7) * 1.7 * k, 0], roll: sh(u, 49, 1.1) * .011 * k };
}

// ---------- what the dragon does to the cloud sea ----------
// clock: drift of the clouds in seconds. It runs on through every cut and is back at 0 when the film loops.
export function cloudsAt(T) {
  const s = shotAt(T), o = { clock: T, push: [0, 0, 0, 0], push2: [0, 14, 0], vort: [0, 40, 0, 0], vort2: [0, 0, 0, 3], mix: 1, collar: [7, 52] };
  if (s.n === 4) {                                                   // mist lies around the summit until the wings throw it outwards; slow motion includes the clouds
    const u = (T - 12) * .4, g = 1 - Math.exp(-Math.max(u - .16, 0) * 1.35); o.clock = 12 + u; o.collar = [23, 27];
    if (u > .16) { o.push = [0, -3, 7 + 84 * g, 15 * smooth(.16, .5, u) * (1 - .55 * smooth(.8, 1.6, u))]; o.push2 = [27 * smooth(.20, 1.0, u), 9 + 9 * g, 16 * g]; } }
  if (s.n === 5) {                                                   // the leap and the beats set the sea turning around the peak; the shock of 18.5 runs outwards through it
    o.clock = T - 20; const w = smoother(16.5, 18.7, T);
    o.vort = [.35 + 3.6 * smooth(16.2, 20.2, T), 150, 30 * w, 11 * w]; o.vort2 = [0, -4, (T - 16) * 1.25, 3];
    const a = T < 18.42 ? T - 16.62 : T - 18.46, big = T >= 18.42; if (a > 0) { const l = big ? 1.05 : 1.75; o.push = [0, big ? 10 : 0, 14 + (big ? 105 : 80) * (1 - Math.exp(-a * (big ? 1.7 : 1.1))), (big ? 15 : 10) * smooth(0, .14, a) * Math.pow(Math.max(1 - a / l, 0), 1.3)]; o.push2 = [(big ? 5 : 8) * smooth(0, .3, a) * Math.max(1 - a / l, 0), big ? 9 : 12, 6 * smooth(0, .4, a) * Math.max(1 - a / l, 0)]; }
    o.mix = 1 - loopMix(T); }
  return o;
}

// ---------- lens per shot: focus distance (m), blur radius of infinity and depth held sharp around the focus (px at 1080p), shafts, flare, bloom, vignette ----------
const dist = (a, b) => Math.hypot(a[0] - b.x, a[1] - b.y, a[2] - b.z);
export function lensAt(T, S, cam) {
  const s = shotAt(T), head = S.T[41], chest = S.T[25], base = { focus: 90, blur: 1.4, hold: .1, max: 26, taps: 20, rays: 0, flare: 0, bloom: .035, vig: .85, ev: 1, grain: .020 };
  if (s.n === 1) return { ...base, focus: dist(chest, cam) };
  if (s.n === 2) { const k = smoother(4.95, 6.15, T), f = Math.exp(lerp(Math.log(SET2.rock), Math.log(SET2.eye), k)), mm = 85, N = 1.8; return { ...base, focus: f, hold: lerp(3.4, 1.7, k), blur: .5 * mm * mm / N / (f * 1000 - mm) * 1920 / GAUGE, max: 58, taps: 64, bloom: .04 }; }      // a real 85 mm at f/1.8: rack from the frosted rock to the eye
  if (s.n === 3) return { ...base, focus: dist(head, cam), blur: 4.2, rays: .07 + .26 * smooth(8.5, 9.15, T) - .10 * smooth(9.6, 11, T), flare: .55, bloom: .04, taps: 26 };
  if (s.n === 4) return { ...base, focus: dist(chest, cam), blur: 2.6, rays: .16, flare: .25, bloom: .035 };
  const b = loopMix(T), home = 90; return { ...base, focus: T < LOOP_IN ? lerp(dist(chest, cam), home, smooth(18.9, 19.45, T)) : lerp(home, dist(chest, cam), b), blur: 1.4, rays: .10 * (1 - b), flare: .15 * (1 - smooth(0, .5, b)) };
}
export { light, kelvin };
