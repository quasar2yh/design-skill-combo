// Shot table. Four shots, 20 seconds, cut on motion. Everything is a pure function of film time T.
//
//  1  puddle moon   the moon is first seen in a puddle, then the camera lifts to the alley
//  2  vacant        straight up the canyon, an empty air taxi slides overhead
//  3  eclipse       long lens, a clear umbrella, a head crossing the false moon
//  4  last light    from above: the moon turns out to be an advertisement, the VACANCY neon dies

import { lerp, smooth, smoother, noise1 } from './util.js';

export const DUR = 20;
export const HERO = [-0.15, 0, -13]; // where the figure stands

const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

const SHOTS = [
  {
    name: 'puddle', t0: 0, t1: 5.2, hand: 0.35, look: { f0: 0.035, rip: 1, rain: 0.9, exp: 1.30, black: 0.0022 },
    cam(u) {
      const k = smoother(0.16, 0.92, u);
      const pos = mix3([0.5, 0.235, 7.3], [0.34, 0.52, 5.4], smooth(0, 1, u) * 0.5 + u * 0.5);
      const pitch = lerp(-7.2, 3.1, k);
      return { pos, yaw: lerp(0.3, 0.9, u), pitch, fov: lerp(31, 29, u), focus: lerp(24, 19.5, smoother(0.2, 0.8, u)), ap: 20, max: 15 };
    },
  },
  {
    name: 'vacant', t0: 5.2, t1: 10, hand: 0.6, look: { f0: 0.07, rip: 1, rain: 1.1, exp: 1.06, black: 0.0048 },
    cam(u) {
      const k = smoother(0.12, 0.95, u);
      const pos = mix3([0.35, 1.0, 3.9], [0.2, 1.25, 2.6], u);
      return { pos, yaw: lerp(-1.5, 0.6, u), pitch: lerp(57, 19, k), fov: lerp(56, 50, u), roll: lerp(-3.5, 0, k), focus: lerp(9, 22, u), ap: 9, max: 5 };
    },
  },
  {
    name: 'eclipse', t0: 10, t1: 14.8, hand: 0.45, look: { f0: 0.06, rip: 1, rain: 0.56, exp: 1.10, black: 0.0150 },
    cam(u) {
      const a = lerp(-0.62, 0.52, u); // slides sideways so the head crosses the moon
      const pos = [a, lerp(0.93, 0.98, u), lerp(-8.15, -8.45, u)];
      return { pos, look: [lerp(-0.12, 0.05, u), 1.66, HERO[2]], fov: lerp(20.5, 19, u), focus: 4.7, ap: 105, max: 26 };
    },
  },
  {
    name: 'last light', t0: 14.8, t1: 20, hand: 0.25, look: { f0: 0.13, rip: 0.8, rain: 0.8, exp: 1.14, steam: 0.34, fog: 0.82, black: 0.0062 },
    cam(u) { // crane back and up: the closer we were, the smaller the person gets
      const e = smoother(-0.10, 1.06, u) * 0.82 + u * 0.18;
      const pos = [lerp(-0.22, -0.36, e), lerp(2.0, 7.2, e ** 1.15), lerp(-5.0, 10.6, e)];
      return { pos, yaw: lerp(-0.2, 0.7, e), pitch: lerp(-1.4, -6.0, e), fov: lerp(34, 37, e), focus: lerp(8.2, 20, e), ap: 18, max: 9, black: lerp(0.0045, 0.0115, e) };
    },
  },
];

export function shotAt(T) {
  for (let i = 0; i < SHOTS.length; i++) if (T < SHOTS[i].t1) return i;
  return SHOTS.length - 1;
}

const D2R = Math.PI / 180;
// i may be forced, so the pose half a shutter before a cut still belongs to the right shot
export function applyCamera(camera, T, i = shotAt(T)) {
  const s = SHOTS[i], u = (T - s.t0) / (s.t1 - s.t0), c = s.cam(u, T - s.t0);
  // the operator breathes: slow unrelated sways plus a little tremor
  const h = s.hand, w = T * 0.9 + i * 40;
  const ox = (noise1(w * 0.55, 1) * 0.7 + noise1(w * 1.7, 2) * 0.3) * 0.02 * h, oy = (noise1(w * 0.62, 3) * 0.7 + noise1(w * 1.9, 4) * 0.3) * 0.016 * h;
  const ry = (noise1(w * 0.5, 5) + 0.35 * noise1(w * 2.1, 6)) * 0.24 * h, rp = (noise1(w * 0.57, 7) + 0.35 * noise1(w * 2.3, 8)) * 0.2 * h, rr = noise1(w * 0.4, 9) * 0.25 * h;
  camera.position.set(c.pos[0] + ox, c.pos[1] + oy, c.pos[2]);
  let yaw = c.yaw || 0, pitch = c.pitch || 0;
  if (c.look) {
    const dx = c.look[0] - c.pos[0], dy = c.look[1] - c.pos[1], dz = c.look[2] - c.pos[2];
    yaw = Math.atan2(-dx, -dz) / D2R; pitch = Math.atan2(dy, Math.hypot(dx, dz)) / D2R;
  }
  const k = c.fov / 35;
  camera.rotation.set((pitch + rp * k) * D2R, (yaw + ry * k) * D2R, ((c.roll || 0) + rr) * D2R, 'YXZ');
  camera.fov = c.fov; // breathing of the lens is negligible at these focus distances
  camera.near = 0.08; camera.far = 700;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
  return { i, u, t: T - s.t0, shot: s, ...c };
}
