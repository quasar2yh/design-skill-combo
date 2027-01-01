// The cut: six shots, 20 seconds. Every value is a pure function of film time T.
import * as THREE from 'three';
import { mix, smooth, smoother, n1, clamp, deckY } from './world.js';
import { jiknyeoPose, gyeonuPose } from './acting.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const LV = (a, b, t) => V(mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t));
const HOME = { p: [-2.2, 6.3, 60], l: [0.3, 10.1, 0], fov: 38 }; // first and last camera of the loop

export const SHOTS = [
  { // 1. waiting: the river comes down out of the Milky Way between two shores
    name: '기다림', t0: 0.0, t1: 3.5, dof: [26, 56, 4], edge: 4, mist: 1, hand: .35,
    cam: (u) => { const e = u * u * (1.6 - .6 * u); return { p: LV(HOME.p, [0.8, 7.4, 53], e), l: LV(HOME.l, [0.3, 9.7, 0], e), fov: HOME.fov }; } },
  { // 2a. the herdsman and his ox, looking at the light on the other shore
    name: '건너편', t0: 3.5, t1: 5.2, dof: [24, 7, 8], edge: 5, mist: .8, hand: .5,
    cam: (u) => ({ p: LV([-32.3, 5.10, 3.70], [-31.4, 5.00, 3.62], u), l: LV([-20, 5.85, 2.55], [-20, 6.00, 2.35], u), fov: 33.5, focus: mix(7.2, 11, smooth(.35, 1, u)) }) },
  { // 2b. the weaver lifts her head: wings
    name: '날개 소리', t0: 5.2, t1: 6.9, banks: [0, 1], dof: [26, 2.7, 9], edge: 5, mist: .7, hand: .7,
    cam: (u) => { const p = LV([21.55, 4.60, 3.35], [22.05, 4.78, 2.75], u); return { p, l: LV([24.4, 4.72, 1.35], [24.4, 4.80, 1.50], u), fov: 32, focus: Math.hypot(24.4 - p.x, 1.75 - p.z) }; } },
  { // 3. the bridge grows out of both banks and closes
    name: '오작교', t0: 6.9, t1: 9.9, mb: .35, dof: [24, 12, 8], edge: 5, mist: .8, hand: .8,
    cam: (u) => { const e = u * u * (3 - 2 * u) * .75 + u * .25; return { p: V(mix(14.6, 1.0, e), mix(5.6, 9.75, e), mix(5.6, 13.6, e)), l: V(mix(11.6, -.1, e), mix(7.55, 9.8, e), mix(-1.5, 0, e)), fov: mix(46, 38, e), roll: mix(.045, 0, e), focus: mix(6.0, 13.6, e) }; } },
  { // 4. first steps on the birds' backs, then the run up the arch
    name: '첫걸음', t0: 9.9, t1: 12.5, banks: [1, 0], mb: .45, dof: [26, 3.0, 10], edge: 4, mist: .5, hand: 1,
    cam: (u, T) => { const x = jiknyeoPose(T).x, e = smoother(.16, .92, u), y = deckY(x + 1.6); return { p: V(x + mix(1.7, 3.1, e), y + mix(.34, 1.95, e), mix(1.35, 1.10, e)), l: V(x - mix(.15, 4.2, e), deckY(x - mix(0, 2.6, e)) + mix(.34, 1.25, e), mix(.05, -.22, e)), fov: mix(38, 36, e), focus: mix(2.0, 3.2, e) }; } },
  { // 5. the meeting; the half moon settles between them
    name: '만남', t0: 12.5, t1: 17.2, banks: [0, 0], dof: [34, 6, 12], edge: 6, mist: .5, hand: .45,
    cam: (u) => { const e = smoother(.0, .92, u), a = mix(.10, -.228, e), r = mix(7.0, 2.45, e), y = mix(9.35, 9.24, e); return { p: V(Math.sin(a) * r, y, Math.cos(a) * r), l: V(0, mix(9.52, 9.86, e), 0), fov: mix(34, 30, e), focus: r }; } },
  { // 6. the whole river again, and wings
    name: '은하수', t0: 17.2, t1: 20, mb: .7, dof: [26, 20, 7], edge: 4, mist: 1, hand: .3,
    cam: (u) => { const e = smoother(-.10, .98, u) , k = (e - smoother(-.10, .98, 0)) / (1 - smoother(-.10, .98, 0)); const q = Math.pow(k, 1.25); return { p: LV([1.2, 9.9, 6.6], HOME.p, q), l: LV([0, 9.55, 0], HOME.l, k), fov: mix(34, HOME.fov, k), focus: mix(6.6, 60, q) }; } },
];

export function shotAt(T) { return SHOTS.find(s => T >= s.t0 && T < s.t1) || SHOTS[SHOTS.length - 1]; }

export function setCamera(cam, shot, T, aspect) {
  const u = (T - shot.t0) / (shot.t1 - shot.t0), c = shot.cam(u, T);
  const h = shot.hand ?? 0.5, a = 0.022 * h, D = c.p.distanceTo(c.l), W = (20 - T < .8 ? 20 - T : Math.min(T, .8)) / .8; // operator's hand settles at the loop point
  c.p.x += (n1(T * 0.55 + 3) + 0.4 * n1(T * 1.7 + 11)) * a * 2 * W; c.p.y += (n1(T * 0.6 + 40) + 0.4 * n1(T * 1.9 + 50)) * a * 1.6 * W;
  c.l.x += n1(T * 0.7 + 70) * 0.0035 * h * D * W; c.l.y += n1(T * 0.8 + 90) * 0.003 * h * D * W;
  cam.fov = c.fov; cam.aspect = aspect; cam.near = 0.1; cam.far = 4000;
  cam.position.copy(c.p); cam.up.set(Math.sin((c.roll || 0) + n1(T * 0.5 + 130) * 0.003 * h * W), 1, 0); cam.lookAt(c.l);
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
  return c;
}
