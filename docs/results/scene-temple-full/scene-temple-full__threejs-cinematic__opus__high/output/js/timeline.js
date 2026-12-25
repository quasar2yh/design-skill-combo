// The one-take: every animated value is a pure function of shot time T in [0, 20).
import * as THREE from 'three';

export const DUR = 20;
export const Z_DOOR = -15.22;
export const HALL_Z = -22.5;
export const TREASURE = new THREE.Vector3(0, -1.6, HALL_Z);
export const MURAL_X = 6.5;

const D2R = Math.PI / 180;
// Full-frame 36 x 24 mm stills back; 16:9 frame -> horizontal FOV from focal length (36 mm wide gate).
export const hfovMM = mm => 2 * Math.atan(18 / mm) / D2R;
const F24 = hfovMM(24), F28 = hfovMM(28), F35 = hfovMM(35), F85 = hfovMM(85);

// Dolly zoom: 8 s -> 12 s the camera covers 6 m toward the door while the horizontal FOV opens 30 deg -> 70 deg.
// d * tan(fov/2) = const  =>  d(8) = 6 / (1 - tan15/tan35) = 9.72 m, d(12) = 3.72 m.
const T15 = Math.tan(15 * D2R), T35 = Math.tan(35 * D2R);
export const D_START = 6 / (1 - T15 / T35);
const FRAME_W = 2 * D_START * T15; // constant width (m) of the frame at the door plane

const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

// Time-knotted (non-uniform) Catmull-Rom: C1-continuous position AND velocity along one spline.
function track(keys) {
  const ts = keys.map(k => k[0]);
  const ps = keys.map(k => new THREE.Vector3(k[1], k[2], k[3]));
  const n = ps.length;
  const ms = ps.map((p, i) => {
    if (i === 0) return ps[1].clone().sub(ps[0]).divideScalar(ts[1] - ts[0]);
    if (i === n - 1) return ps[n - 1].clone().sub(ps[n - 2]).divideScalar(ts[n - 1] - ts[n - 2]);
    return ps[i + 1].clone().sub(ps[i - 1]).divideScalar(ts[i + 1] - ts[i - 1]);
  });
  return (t, out) => {
    t = Math.min(ts[n - 1], Math.max(ts[0], t));
    let i = 0; while (i < n - 2 && t > ts[i + 1]) i++;
    const h = ts[i + 1] - ts[i], s = (t - ts[i]) / h, s2 = s * s, s3 = s2 * s;
    const h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s, h01 = -2 * s3 + 3 * s2, h11 = s3 - s2;
    return out.set(0, 0, 0)
      .addScaledVector(ps[i], h00).addScaledVector(ms[i], h * h10)
      .addScaledVector(ps[i + 1], h01).addScaledVector(ms[i + 1], h * h11);
  };
}

const zAt8 = Z_DOOR + D_START;           // -5.50
const camPath = track([
  [0, 0.50, 1.42, 5.5],
  [1, 0.40, 1.48, 4.45],
  [2, 0.22, 1.53, 3.30],
  [3, 0.08, 1.57, 2.00],
  [4, 0.00, 1.60, 0.50],
  [5, 0.00, 1.60, -1.00],
  [6, 0.00, 1.60, -2.50],
  [7, 0.00, 1.60, -4.00],
  [8, 0.00, 1.60, zAt8],
  [9, 0.00, 1.60, zAt8 - 1.5],
  [10, 0.00, 1.60, zAt8 - 3.0],
  [11, 0.00, 1.60, zAt8 - 4.5],
  [12, 0.00, 1.60, zAt8 - 6.0],      // d = 3.72 m
  [13, 0.00, 1.60, -13.15],
  [14, 0.00, 1.40, -15.30],
  [15, -1.45, 0.80, -17.75],
  [16, -3.00, -0.12, -19.95],
  [17, -3.35, -0.85, -22.15],
  [18, -2.85, -1.30, -22.45],
  [19, -2.42, -1.47, -22.50],
  [20, -2.08, -1.52, -22.50],
]);
const DOOR_C = [0, 1.75, Z_DOOR];
const lookPath = track([
  [0, 0.25, 1.90, -1.0],
  [1, 0.15, 2.00, -1.2],
  [2, 0.05, 1.95, -1.6],
  [3, 0.00, 1.85, -3.0],
  [4, 0.00, 1.75, -7.0],
  [5, -0.55, 1.70, -10.0],
  [6, 0.45, 1.72, -12.0],
  [7, ...DOOR_C], [8, ...DOOR_C], [9, ...DOOR_C], [10, ...DOOR_C], [11, ...DOOR_C], [12, ...DOOR_C], [12.4, ...DOOR_C],
  [13, 0.00, 1.00, -21.0],
  [14, -0.30, -0.40, -22.6],
  [15, 0.15, -1.00, -22.6],
  [16, 0.10, -1.40, -22.5],
  [17, 0.00, -1.58, -22.5],
  [18, 0.00, -1.60, -22.5],
  [20, 0.00, -1.60, -22.5],
]);

export function basePos(t, out = new THREE.Vector3()) { return camPath(t, out); }

// horizontal FOV in degrees
export function hfovAt(t) {
  const p = camPath(t, new THREE.Vector3());
  const d = Math.max(0.3, p.z - Z_DOOR);
  const vert = 2 * Math.atan(FRAME_W / (2 * d)) / D2R;
  if (t < 3.6) return F24;
  if (t < 4.4) return mix(F24, F28, ss(3.6, 4.4, t));
  if (t < 7.2) return F28;
  if (t < 8.0) return mix(F28, vert, ss(7.2, 8.0, t));
  if (t <= 12.0) return vert;
  if (t < 13.0) return mix(vert, F35, ss(12.0, 13.0, t));
  if (t < 16.0) return F35;
  if (t < 17.4) return mix(F35, F85, ss(16.0, 17.4, t));
  return F85;
}

const handAmp = t => t < 4 ? 1.0 : t < 8 ? mix(1.0, 0.7, ss(4, 5, t)) : t < 12 ? mix(0.7, 0.22, ss(8, 8.6, t)) :
  t < 16 ? mix(0.22, 0.6, ss(12, 13, t)) : mix(0.6, 0.18, ss(16, 17, t));

const _p = new THREE.Vector3(), _l = new THREE.Vector3();
export function cameraAt(t, cam) {
  camPath(t, _p); lookPath(t, _l);
  const a = handAmp(t);
  const walk = ss(4, 4.6, t) * (1 - ss(7.5, 8.2, t));
  _p.x += a * (0.010 * Math.sin(t * 1.13 + 0.3) + 0.005 * Math.sin(t * 2.71 + 1.1));
  _p.y += a * (0.008 * Math.sin(t * 0.93 + 2.0) + 0.004 * Math.sin(t * 2.33)) + walk * 0.007 * Math.sin(t * 2 * Math.PI * 1.8);
  _l.x += a * 0.02 * Math.sin(t * 0.71 + 0.5);
  _l.y += a * 0.016 * Math.sin(t * 0.83 + 1.7);
  cam.position.copy(_p);
  cam.up.set(0, 1, 0);
  cam.lookAt(_l);
  // gentle banking into the descending arc + operator roll
  const bank = -1.6 * D2R * ss(13.6, 14.8, t) * (1 - ss(16.2, 17.6, t));
  cam.rotateZ(bank + a * 0.18 * D2R * Math.sin(t * 0.57 + 0.9));
  const hf = hfovAt(t);
  cam.fov = 2 * Math.atan(Math.tan(hf * D2R / 2) / cam.aspect) / D2R;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
  return hf;
}

// focus distance (m) and f-number
export function focusAt(t, camPos) {
  const dDoor = Math.max(0.5, camPos.z - Z_DOOR);
  const dT = camPos.distanceTo(TREASURE);
  const dPortal = Math.max(1.0, Math.hypot(camPos.z - 0, camPos.y - 1.8));
  const dMural = Math.max(1, MURAL_X - camPos.x);
  let D; // dioptres
  if (t < 4) D = mix(1 / dPortal, 1 / 3.6, ss(3.2, 4.4, t));
  else if (t < 7.2) D = 1 / 3.6;
  else if (t < 8) D = mix(1 / 3.6, 1 / dDoor, ss(7.2, 8, t));
  else if (t < 12) D = 1 / dDoor;
  else if (t < 13.4) D = mix(1 / dDoor, 1 / dT, ss(12, 13.4, t));
  else {
    // rack focus: treasure -> mural -> treasure
    const r = ss(17.3, 17.9, t) * (1 - ss(18.6, 19.2, t));
    D = mix(1 / dT, 1 / dMural, r);
  }
  const N = t < 4 ? 1.4 : t < 8 ? mix(1.4, 2.0, ss(3.6, 4.6, t)) : t < 12 ? mix(2.0, 2.8, ss(7.4, 8.0, t)) :
    t < 16 ? mix(2.8, 2.0, ss(12, 13, t)) : mix(2.0, 1.4, ss(16, 17.2, t));
  return { D, N };
}

export function exposureAt(t) {
  const k = [[0, 1.55], [3.0, 1.55], [5.0, 0.95], [8, 0.95], [11.5, 1.0], [13.4, 1.1], [16, 1.05], [17.5, 1.0], [20, 1.0]];
  let i = 0; while (i < k.length - 2 && t > k[i + 1][0]) i++;
  return mix(k[i][1], k[i + 1][1], ss(k[i][0], k[i + 1][0], t));
}

// white bloom-out 19.5 -> 20, bloom-in 0 -> 0.75: both ends are pure white, so the loop seam is invisible
export function whiteAt(t) { return t >= 19.5 ? ss(19.5, 20, t) : 1 - ss(0, 0.8, t); }

export const doorSlide = t => 0.035 * ss(11.45, 11.9, t) + 1.265 * ss(12.0, 13.3, t);
export const tension = t => ss(8, 9, t) * (1 - ss(12.2, 13, t));
