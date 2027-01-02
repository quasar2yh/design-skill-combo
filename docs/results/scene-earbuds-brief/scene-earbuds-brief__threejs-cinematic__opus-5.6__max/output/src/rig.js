import * as THREE from 'three';
import { U } from './materials.js';
import { NL } from './glsl.js';

const c = new THREE.Vector3(), a = new THREE.Vector3(), n = new THREE.Vector3(), x = new THREE.Vector3(), y = new THREE.Vector3(), up = new THREE.Vector3();

// A softbox: centre, aim point, width, height (mm), radiance, options.
//   floor: share the turntable mirrors, roll: turn around its own axis, fall: falloff from the hot centre to the rim, soft: edge softness (share of half size)
export const box = (at, aim, w, h, I, o = {}) => ({ at, aim, w, h, I, roll: 0, fall: 0.8, soft: 0.06, floor: 1, tint: [1, 1, 1], ...o });

export function setLights(list) {
  for (let i = 0; i < NL; i++) {
    const l = list[i];
    if (!l || l.I <= 0) { U.uLi.value[i].set(0, 0, 0); U.uLc.value[i].set(0, 1e4, 0); continue; }
    c.fromArray(l.at); a.fromArray(l.aim); n.subVectors(a, c).normalize();
    up.set(0, 1, 0); if (Math.abs(n.y) > 0.98) up.set(0, 0, -1);
    x.crossVectors(up, n).normalize(); y.crossVectors(n, x);
    const cr = Math.cos(l.roll), sr = Math.sin(l.roll);
    U.uLx.value[i].set(0, 0, 0).addScaledVector(x, cr).addScaledVector(y, sr);
    U.uLy.value[i].set(0, 0, 0).addScaledVector(y, cr).addScaledVector(x, -sr);
    U.uLc.value[i].copy(c); U.uLn.value[i].copy(n);
    U.uLs.value[i].set(2 / l.w, 2 / l.h, l.fall, l.soft);
    U.uLk.value[i] = l.floor;
    U.uLi.value[i].set(l.tint[0] * l.I, l.tint[1] * l.I, l.tint[2] * l.I);
  }
}
