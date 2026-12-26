// Shot table. Every camera is a pure function of trailer time T (20 s loop).
import * as THREE from 'three';
import { lerp, smooth, clamp } from './util.js';

const v = (x, y, z) => new THREE.Vector3(x, y, z);
const mix3 = (a, b, t) => a.clone().lerp(b, t);

// operator's hand: slow unrelated sines + a little tremor
function hand(T, amt) {
  const s = Math.sin;
  return {
    p: v(s(T * 0.71 + 1.3) * 0.6 + s(T * 1.93) * 0.25 + s(T * 7.1) * 0.05, s(T * 0.53 + 0.4) * 0.5 + s(T * 2.3 + 2.0) * 0.2, s(T * 0.37) * 0.4).multiplyScalar(0.035 * amt),
    l: v(s(T * 0.61 + 0.2) + s(T * 1.7) * 0.3, s(T * 0.83 + 1.1) + s(T * 2.9) * 0.2, 0).multiplyScalar(0.0045 * amt),
    roll: (s(T * 0.47 + 0.6) + s(T * 1.31) * 0.3) * 0.0035 * amt,
  };
}

export const SHOTS = [
  {
    // 1. low over a puddle; rack focus from the rain rings to the alley
    name: 'puddle', t0: 0, dur: 5, exp: 1.0, tint: [0.97, 1.0, 1.04], focusPt: v(0, 3, -9), hand: 0.4,
    cam(u, T) {
      const pos = mix3(v(0.85, 0.30, 5.4), v(0.62, 0.44, 3.0), u);
      const look = mix3(v(-0.25, 1.9, -40), v(-0.15, 2.7, -40), u);
      const inv = lerp(1 / 1.9, 1 / 26, smooth(0.22, 0.72, u));
      return { pos, look, fov: 40, focus: 1 / inv, dof: [24, 1 / inv, 13] };
    },
  },
  {
    // 2. looking up: a patrol craft passes overhead and drifts away down the alley with its searchlight
    name: 'overhead', t0: 5, dur: 5, exp: 0.85, tint: [0.96, 1.0, 1.05], focusPt: v(0, 6, -26), force: ['hero', 'heroGlow'], hand: 0.9,
    cam(u, T, ctx) {
      const pos = mix3(v(-0.55, 1.65, -21.4), v(-0.45, 1.7, -22.2), u);
      const hp = ctx.vehicles.heroState(T).add(v(0, -1.0, -2.5));
      const up = v(0.1, 26, -31);
      const s = smooth(6.4, 8.1, T);
      const look = mix3(up, hp, s);
      const focus = lerp(22, pos.distanceTo(hp), s);
      return { pos, look, fov: 36, focus, dof: [14, focus, 7] };
    },
  },
  {
    // 3. long lens: the lone figure under a buzzing sign
    name: 'figure', t0: 10, dur: 5, exp: 1.05, tint: [1.0, 0.99, 1.02], focusPt: v(1.8, 3, -40), force: ['figure', 'figure2'], hand: 0.6,
    cam(u, T, ctx) {
      const pos = mix3(v(-2.15, 1.42, -28.8), v(-1.95, 1.52, -31.4), u);
      const tgt = ctx.figure.head.clone().add(v(-0.15, -0.05, 0));
      const look = mix3(tgt.clone().add(v(-0.1, 0.05, 0.4)), tgt, u);
      const focus = pos.distanceTo(ctx.figure.head);
      return { pos, look, fov: 21 - 2.5 * u, focus, dof: [62, focus, 16] };
    },
  },
  {
    // 4. crane up through the signs towards the far city; fade to black (loop point)
    name: 'crane', t0: 15, dur: 5, exp: 1.0, tint: [0.97, 1.0, 1.04], focusPt: v(0, 9, -60), hand: 0.25,
    cam(u, T) {
      const e = u * u * (3 - 2 * u) * 0.35 + u * 0.65;
      const pos = mix3(v(0.25, 1.9, -50), v(0.05, 21.5, -60), e);
      const look = mix3(v(0.0, 3.6, -108), v(0, 11, -125), e);
      return { pos, look, fov: 42, focus: 60, dof: [10, 60, 6] };
    },
  },
];
export const DUR = 20;

export function shotAt(T) {
  let i = SHOTS.length - 1;
  while (i > 0 && T < SHOTS[i].t0) i--;
  const s = SHOTS[i];
  return { shot: s, idx: i, u: clamp((T - s.t0) / s.dur, 0, 1) };
}

export function evalCamera(T, ctx) {
  const { shot, idx, u } = shotAt(T);
  const c = shot.cam(u, T, ctx);
  const h = hand(T, shot.hand ?? 0.5);
  c.pos.add(h.p);
  const dir = c.look.clone().sub(c.pos);
  const dist = dir.length();
  c.look.add(h.l.clone().multiplyScalar(dist));
  c.roll = h.roll;
  c.fov *= 1 - 0.05 / Math.max(c.focus, 0.5); // focus breathing
  return { ...c, shot, idx, u };
}
