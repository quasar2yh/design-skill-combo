// Shot table: 5 shots over 20 s. cam(u, T) returns position, look target, fov.
import * as THREE from 'three';
import { lover, deckY, lerp, sstep, easeInOut } from './util.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mixV = (a, b, t) => a.clone().lerp(b, t);

export const SHOTS = [
  {
    // 1. The sky over Chilseok: tilt down from Altair & Vega to the star river where the flocks gather
    name: 'sky', t0: 0, t1: 5.2, hand: 0.5, aura: 2.2, bloom: 0.55,
    cam(u) {
      const e = easeInOut(Math.min(1, u * 1.08));
      return { pos: mixV(V(0, 2.4, 36), V(0, 4.6, 29.5), u), look: mixV(V(0, 26, -40), V(0, 0.9, 0), e), fov: lerp(46, 40, u) };
    },
  },
  {
    // 2. Low tracking shot along the bridge as birds stream in and lock wings
    name: 'build', t0: 5.2, t1: 10.2, hand: 0.8, aura: 1.4, bloom: 0.55,
    cam(u) {
      const x = lerp(-15.5, -3.5, u);
      return { pos: V(x, lerp(3.3, 4.1, u), lerp(9.0, 7.4, u)), look: V(x + 6.5, deckY(x + 6.5) - 0.9, -1.5), fov: 38 };
    },
  },
  {
    // 3. Over Gyeonu's shoulder: Jiknyeo hurrying toward him down the bridge
    name: 'ots-gyeonu', t0: 10.2, t1: 12.7, hand: 0.6, aura: 0.8, bloom: 0.5,
    cam(u, T) {
      const x = -lover(T).ax;
      return { pos: V(x - 3.3, deckY(x) + 2.05, 1.55), look: V(x + 6, deckY(x + 6) + 0.9, -0.2), fov: 28 };
    },
  },
  {
    // 4. Reverse, over Jiknyeo's shoulder (same side of the line), her scarf in the foreground
    name: 'ots-jiknyeo', t0: 12.7, t1: 15.0, hand: 0.6, aura: 0.8, bloom: 0.5,
    cam(u, T) {
      const x = lover(T).ax;
      const px = x + 3.1;
      return { pos: V(px, deckY(px) + 1.85, 1.5), look: V(x - 5, deckY(x - 5) + 0.95, -0.15), fov: 28 };
    },
  },
  {
    // 5. They meet at the crown of the bridge: slow arc and pull back into the rain and the stars
    name: 'meet', t0: 15.0, t1: 20.0, hand: 0.25, aura: 0.7, bloom: 0.6,
    cam(u) {
      const a = lerp(-0.42, 0.1, u);
      const R = lerp(5.4, 9.6, sstep(0.25, 1, u));
      const y = lerp(3.75, 5.6, sstep(0.3, 1, u));
      return {
        pos: V(Math.sin(a) * R, y, Math.cos(a) * R),
        look: V(0, lerp(4.15, 3.95, u), lerp(0, -1.2, u)),
        fov: lerp(30, 38, sstep(0.25, 1, u)),
      };
    },
  },
];

export function shotAt(T) {
  for (const s of SHOTS) if (T < s.t1) return s;
  return SHOTS[SHOTS.length - 1];
}

// operator's hand: slow unrelated sines, a few cm, tiny look offset and roll
export function handheld(T, k) {
  const s = (f, p) => Math.sin(T * f + p);
  return {
    dp: V(s(0.71, 1) + 0.5 * s(1.93, 2), s(0.53, 3) + 0.5 * s(1.37, 4), s(0.61, 5) * 0.6).multiplyScalar(0.035 * k),
    dl: V(s(0.43, 6) + 0.4 * s(1.1, 7), s(0.37, 8) + 0.4 * s(1.21, 9), 0).multiplyScalar(0.0042 * k),
    roll: (s(0.29, 10) + 0.3 * s(0.97, 11)) * 0.0035 * k,
  };
}
