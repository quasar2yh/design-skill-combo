// Shot table (times and lenses from the director's list), cameras, per-shot light/grade, sky clock.
import * as THREE from 'three';
import { deckY, smooth, clamp, lerp } from './core.js';
import { flockLeader } from './birds.js';

export const LOOP = 20;
// Lens -> vertical FOV for a 36 mm-wide (full-frame) gate cropped to 16:9 (gate height 20.25 mm).
export const vfov = (mm) => THREE.MathUtils.radToDeg(2 * Math.atan(10.125 / mm));

export const SHOTS = [
  { id: 1, t0: 0, t1: 5, mm: 20, name: '하늘 (타임랩스)' },
  { id: 2, t0: 5, t1: 10, mm: 35, name: '새 떼, 다리' },
  { id: 3, t0: 10, t1: 12, mm: 50, name: '견우' },
  { id: 4, t0: 12, t1: 14, mm: 50, name: '직녀' },
  { id: 5, t0: 14, t1: 18, mm: 40, name: '만남' },
  { id: 6, t0: 18, t1: 20, mm: 24, name: '흩어짐' },
];
export const DISSOLVE_12 = [4.5, 5.5];   // centred on 5.0
export const DISSOLVE_LOOP = 0.35;       // half-width of the loop dissolve, centred on 20.0 / 0.0

export function shotAt(T) {
  for (const s of SHOTS) if (T < s.t1) return s.id;
  return 6;
}

// Which renders are composited at trailer time T: [{shot, t}], f = blend toward the second.
export function layersAt(T) {
  if (T >= DISSOLVE_12[0] && T < DISSOLVE_12[1]) {
    return { layers: [{ shot: 1, t: T }, { shot: 2, t: T }], f: smooth(DISSOLVE_12[0], DISSOLVE_12[1], T) };
  }
  if (T >= LOOP - DISSOLVE_LOOP) {
    return { layers: [{ shot: 6, t: T }, { shot: 1, t: T - LOOP }], f: smooth(LOOP - DISSOLVE_LOOP, LOOP + DISSOLVE_LOOP, T) };
  }
  if (T < DISSOLVE_LOOP) {
    return { layers: [{ shot: 6, t: T + LOOP }, { shot: 1, t: T }], f: smooth(LOOP - DISSOLVE_LOOP, LOOP + DISSOLVE_LOOP, T + LOOP) };
  }
  return { layers: [{ shot: shotAt(T), t: T }], f: 0 };
}

// ---------- sky clock: time-lapse in shot 1 (and the tail of shot 6 that runs into it) ----------
const K = 25; // time-lapse factor
const I = (t) => (t <= 0 ? 0 : t < 1 ? t * t * t - 0.5 * t * t * t * t : 0.5 + (t - 1));
const S1 = (t) => t + (K - 1) * (I(t) - I(5));
export function skyClock(t, shot) {
  if (shot === 1) return S1(t);
  if (shot === 6) return S1(t - LOOP);
  return t;
}
const OMEGA = THREE.MathUtils.degToRad(0.43); // sky rotation per real second
export function skyAngle(S) { return -OMEGA * (S - 7.5); }
export function trailAngle(t, shot) {
  if (shot !== 1) return 0;
  return Math.min(OMEGA * (S1(t) - S1(0)), THREE.MathUtils.degToRad(58));
}

// ---------- cameras ----------
const dirAzEl = (az, el) => {
  const a = THREE.MathUtils.degToRad(az), e = THREE.MathUtils.degToRad(el);
  return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e));
};
export const P1 = new THREE.Vector3(-2, 14, 26);
export const D1 = dirAzEl(-36, 25);

const _t = new THREE.Vector3();
export function cameraFor(shot, t, cam) {
  const s = SHOTS[shot - 1];
  cam.fov = vfov(s.mm);
  let pos, look;
  if (shot === 1) {
    pos = P1.clone(); look = P1.clone().add(D1);
  } else if (shot === 2) {
    // slow arc to the left following the flock, settling on the finished bridge
    const u = clamp((t - 4.5) / 5.5, 0, 1);
    const a = THREE.MathUtils.degToRad(lerp(26, -8, u));
    const R = 50;
    // low, under the bridge line, so the finished bridge stands against the Milky Way
    pos = new THREE.Vector3(R * Math.sin(a), -10.0 + 0.8 * u, R * Math.cos(a));
    const L = flockLeader(Math.max(t - 0.45, 2.0));
    const fl = new THREE.Vector3(L[0], L[1], L[2]);
    const bridge = new THREE.Vector3(0, 6.0, 0);
    look = fl.lerp(bridge, smooth(6.0, 9.4, t));
    look.y += 2.0;
  } else if (shot === 3 || shot === 4) {
    const x = shot === 3 ? -23.75 : 23.75;
    const y = deckY(x) + 1.35;
    pos = new THREE.Vector3(x, y, 5.7);
    look = new THREE.Vector3(x, y - 0.3, 0);
  } else if (shot === 5) {
    // one full orbit in 4 s at constant speed
    const b = ((t - 14) / 4) * Math.PI * 2;
    const R = 4.4, cy = deckY(0) + 1.45;
    pos = new THREE.Vector3(R * Math.sin(b), cy, R * Math.cos(b));
    look = new THREE.Vector3(0, deckY(0) + 1.12, 0);
  } else {
    // crane up from the pair into the shot-1 composition
    const u0 = clamp((t - 18) / 2, 0, 1);
    const u = Math.pow(u0, 1.35);                       // linger on the scattering bridge, then rise
    const e = u * u * u * (u * (u * 6 - 15) + 10);
    const pA = new THREE.Vector3(4.5, deckY(0) + 1.5, 12.5);
    const dA = new THREE.Vector3(0, deckY(0) + 1.1, 0).sub(pA).normalize();
    pos = pA.clone().lerp(P1, e);
    pos.y += Math.sin(e * Math.PI) * 1.5;
    const ee = smooth(0.08, 1.0, u);
    const d = dA.clone().lerp(D1, ee).normalize();
    look = pos.clone().add(d);
  }
  cam.position.copy(pos);
  cam.up.set(0, 1, 0);
  cam.lookAt(look);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  return cam;
}

// ---------- per-shot light and grade ----------
const LOOKS = {
  1: { amb: [0.2, 0.24, 0.4], moon: [0.45, 0.52, 0.7], lan: 0.0, rim: 0.15, rimCol: [0.7, 0.78, 0.95], haze: [0.085, 0.11, 0.2], hazeD: 420, tint: [0.96, 1.0, 1.07], sat: 0.95, glow: 0.85, tip: 0.6 },
  2: { amb: [0.2, 0.24, 0.4], moon: [0.5, 0.57, 0.76], lan: 1.0, rim: 0.3, rimCol: [0.7, 0.78, 0.95], haze: [0.085, 0.11, 0.2], hazeD: 380, tint: [0.97, 1.0, 1.05], sat: 0.98, glow: 0.8, tip: 1.7 },
  3: { amb: [0.22, 0.22, 0.34], moon: [0.3, 0.34, 0.48], lan: 1.15, rim: 0.4, rimCol: [1.0, 0.78, 0.5], haze: [0.09, 0.105, 0.19], hazeD: 380, tint: [1.05, 1.0, 0.93], sat: 1.02, glow: 0.8, tip: 0.8 },
  4: { amb: [0.2, 0.24, 0.42], moon: [0.72, 0.84, 1.08], lan: 0.0, rim: 0.55, rimCol: [0.72, 0.85, 1.05], haze: [0.08, 0.11, 0.21], hazeD: 380, tint: [0.95, 0.99, 1.06], sat: 0.96, glow: 0.8, tip: 0.8 },
  5: { amb: [0.21, 0.23, 0.38], moon: [0.55, 0.63, 0.85], lan: 0.95, rim: 0.5, rimCol: [1.0, 0.9, 0.78], haze: [0.085, 0.11, 0.2], hazeD: 380, tint: [1.0, 0.99, 1.02], sat: 1.0, glow: 0.95, tip: 0.8 },
};
export function lookFor(shot, t) {
  if (shot !== 6) return LOOKS[shot];
  const u = smooth(18.3, 19.8, t);
  const a = LOOKS[5], b = LOOKS[1], o = {};
  for (const k of Object.keys(a)) o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => lerp(v, b[k][i], u)) : lerp(a[k], b[k], u);
  return o;
}
