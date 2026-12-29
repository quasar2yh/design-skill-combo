// The cut: six shots in twenty seconds. Every value is a function of film time, so the loop is exact.
import { clamp, mix, sstep, smoother, keys, noise1 } from './core.js';
import { act, eyes, crustAt, snowAt, emberAt, setGround, flightPath, FLY0 } from './dragon/acting.js';
import { Rig } from './dragon/pose.js';
import { B, HEAD_Z } from './dragon/rig.js';

export const LENGTH = 20;
export const CUTS = [0, 4.4, 7.8, 11.0, 14.4, FLY0, 20];
export { setGround };
const probe = new Rig();
const headAt = (T) => { probe.solve(act(T)); return (v) => probe.point(B.head, [v[0], v[1], v[2] + HEAD_Z]); };
const bodyAt = (T) => { probe.solve(act(T)); return probe.point(B.neck2, [0, 0, 7]); };
const v3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
// the operator's hands: slow unrelated drifts and a trace of tremor
function hand(c, T, k, seed = 0) {
  const n = (f, s) => noise1(T * f + s * 17.3 + seed * 5.1), d = Math.hypot(c.t[0] - c.p[0], c.t[1] - c.p[1], c.t[2] - c.p[2]), l = d * 0.0042 * k;
  const p = [c.p[0] + 0.05 * k * n(0.7, 1), c.p[1] + 0.05 * k * n(0.6, 2), c.p[2] + 0.04 * k * n(0.5, 3)], t = [c.t[0] + l * (n(0.55, 4) + 0.18 * n(5.1, 5)), c.t[1] + l * (n(0.62, 6) + 0.18 * n(5.7, 7)), c.t[2]];
  return { ...c, p, t, roll: (c.roll ?? 0) + 0.0035 * k * n(0.45, 8) };
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const SHOTS = [
  { // 1. Above the clouds before sunrise. The ridge between the two horns is breathing.
    cam(T, u) { const e = 1 - (1 - u) ** 1.6, d = mix(132, 38, e), az = 11.5 * Math.PI / 180, p = [1.6 + Math.sin(az) * d - 16 * (1 - e), mix(27, 2.4, e), Math.cos(az) * d - 1]; return hand({ p, t: [mix(2.5, 1.2, e), mix(5.7, 4.6, e), -4], fov: mix(29, 25, e) }, T, 0.8, 1); },
    sun: (u) => [mix(-2.2, 0.25, u), -9.5], shadow: () => ({ c: [0, 4, 0], r: 46 }),
    look: (u) => ({ exp: mix(3.2, 1.35, sstep(0.25, 1, u)), bloom: 0.07, shaft: 0.045, shaftTh: 1.0, dof: [0, 60, 6], ao: 0.7, aoR: 1.6, vig: 0.30, tint: [1.03, 0.99, 0.97], shad: [0.90, 0.96, 1.12] }),
    ext: (u) => ({ stars: 1.6 * (1 - sstep(0.1, 0.9, u)), soft: 7, uMist: [0.006, 0.0, 5.0, 170], fog: [0.000042, 0.0004, -46, 0.045] }),
  },
  { // 2. First light finds the eye.
    cam(T, u) { const h = headAt(T), e = smoother(0, 1, u) * 0.5 + u * 0.5, p = h(v3([1.62, 0.66, 3.55], [1.10, 0.38, 2.45], e)), t = h(v3([0.30, 0.14, 1.36], [0.40, 0.18, 1.17], e)); return hand({ p, t, fov: mix(23, 16.5, e), near: 0.05 }, T, 0.16, 2); },
    sun: (u) => [mix(1.6, 3.0, u), -15], shadow: (T) => ({ c: headAt(T)([0.3, 0.1, 1.2]), r: 5.0, near: 4.2 }),
    look: (u) => ({ exp: mix(2.1, 1.05, sstep(0.06, 0.38, u)), bloom: 0.06, shaft: 0, dof: [110, 1.9, 15], ao: 0.6, aoR: 0.10, vig: 0.34, eyeFocus: 1 }),
    ext: (u, T) => { const c = headAt(T)([0.3, 0.1, 1.2]), n = [-0.30, 0.93, -0.20], w = mix(1.1, -1.6, sstep(4.55, 5.75, T)); return { uMist: [0, 0, 5, 60], line: [...n, n[0] * c[0] + n[1] * c[1] + n[2] * c[2] + w], lineW: 0.16, macro: true, uWake: 1.35 * sstep(5.75, 7.7, T) }; },
  },
  { // 3. The mountain gets up.
    cam(T, u) { const e = u, p = v3([9.8, 1.0, 18.5], [7.8, 1.3, 22.5], e), t = v3([-0.6, 2.2, 0.5], [0.6, 7.0, 2.6], smoother(0.02, 0.80, u)); return hand({ p, t, fov: mix(34, 43, smoother(0.1, 0.85, u)) }, T, 1.0, 3); },
    sun: (u) => [mix(2.6, 3.4, u), -4], shadow: () => ({ c: [0, 4, 1], r: 17 }),
    look: () => ({ exp: 0.95, bloom: 0.07, shaft: 0.14, shaftTh: 1.2, dof: [16, 19, 8], ao: 0.7, aoR: 1.0 }),
    ext: () => ({ uMist: [0.0045, -0.2, 2.6, 90], cirrus: 0.75, flock: 3 }),
  },
  { // 4. Wings, with the sun through them.
    cam(T, u) { const e = 0.6 * u + 0.4 * smoother(0, 1, u), p = v3([-7.6, 1.3, 22.5], [-11.2, 1.8, 32], e), t = v3([0.9, 5.9, 1.4], [0.6, 7.2, 0], e); return hand({ p, t, fov: mix(39, 40, e) }, T, 0.7, 4); },
    sun: (u) => [mix(3.8, 4.8, u), 12], shadow: () => ({ c: [0, 7, 0], r: 25 }),
    look: () => ({ exp: 0.78, bloom: 0.075, shaft: 0.24, shaftTh: 1.3, dof: [10, 32, 5], ao: 0.6, aoR: 1.4 }),
    ext: () => ({ uMist: [0.0045, -0.2, 3.2, 110], cirrus: 0.75, beam: 1 }),
  },
  { // 5. The leap, over the lens.
    cam(T, u) { const e = u, p = v3([4.2, 0.45, 18.4], [3.4, 0.25, 18.0], e), b = bodyAt(T - 0.05);
      // the operator leans back as far as a neck will go, then lets the dragon pass out over the top of the frame
      const far = 3.4 + 1.3 * Math.log(1 + Math.exp((p[2] - b[2] - 3.4) / 1.3)), h = [p[0] + mix((b[0] - p[0]) * 9 / far, b[0] - p[0], 0.35) * Math.min(far / 9, 1), b[1], p[2] - far];
      const t = v3([0.2, 6.0, 2.5], h, smoother(0.22, 0.46, u)); return hand({ p, t, fov: mix(58, 64, smoother(0.2, 0.9, u)) }, T, 1.0 + 2.6 * keys([[0.26, 0], [0.38, 1], [0.7, 0.5], [0.9, 1.0], [1, 0.8]], u), 5); },
    sun: (u) => [mix(5.0, 5.4, u), 3], shadow: (T) => { const p = act(T).root.p; return { c: [p[0], p[1] + 1.5, p[2] + 2], r: 25 }; },
    look: () => ({ exp: 0.72, bloom: 0.07, shaft: 0.20, shaftTh: 1.4, dof: [8, 14, 5], ao: 0.6, aoR: 1.4 }),
    ext: (u, T) => { const t = T - 15.02; return { cirrus: 0.75, uMist: [0.0045, -0.2, 3.2, 90], uGust: [t > 0 ? 1.5 + 17 * Math.pow(t, 0.72) : 0, t > 0 ? 0.11 * Math.exp(-t * 2.4) * sstep(0, 0.12, t) : 0, 1.4 + 3.0 * Math.max(t, 0)], uGustC: [0, 0.2, 4.0] }; },
  },
  { // 6. Into the morning.
    cam(T, u) { const t = T - FLY0, d = flightPath(T), e = smoother(0.1, 1, u), p = [-13 + 1.45 * t, 25.0 + 0.7 * t, 67 - 14.6 * t], a = [mix(d[0], p[0] + 9.5, 0.45), mix(d[1] + mix(2.5, -0.5, sstep(0, 0.5, u)), p[1] + mix(3.0, 7.0, e), 0.50), d[2] - 14]; return hand({ p, t: a, fov: mix(45, 34, u), roll: -0.03 * Math.sin(u * 3.0) }, T, 0.9, 6); },
    sun: (u) => [mix(5.2, 5.8, u), 9], shadow: (T) => { const p = act(T).root.p; return { c: [p[0], p[1] + 2, p[2]], r: 23 }; },
    look: () => ({ exp: 0.35, bloom: 0.10, shaft: 0.20, shaftTh: 1.8, dof: [0, 40, 4], ao: 0.4, aoR: 1.2, white: 0.8 }),
    ext: () => ({ fog: [0.000036, 0.00022, -46, 0.045] }),
  },
];
export const shotAt = (T) => { let i = 0; while (i < 5 && T >= CUTS[i + 1]) i++; return i; };

// complete description of one frame; dt is the time since the previous one (for the shutter)
export function stateAt(T, dt, o = {}) {
  const i = shotAt(T), s = SHOTS[i], t0 = CUTS[i], t1 = CUTS[i + 1], u = (T - t0) / (t1 - t0), Tp = Math.max(T - dt, t0), up = (Tp - t0) / (t1 - t0);
  const cam = s.cam(T, u), look = s.look(u, T); if (look.dof) look.dof = look.dof.slice();
  if (look.eyeFocus) look.dof[1] = dist(cam.p, headAt(T)([0.45, 0.2, 1.15]));
  look.fade = Math.max(1 - sstep(0, 0.9, T), sstep(19.15, 19.95, T));
  return { T, dt, shot: i, u, cam, camP: s.cam(Tp, up), sun: s.sun(u), shadow: s.shadow(T), look, P: act(T), Pp: o.fresh ? act(Tp) : null, eye: eyes(T), uCrust: crustAt(T), uSnow: snowAt(T), uEmber: emberAt(T), uCloud: [0.075, 1, 1, T * 5.0], ...s.ext(u, T) };
}
