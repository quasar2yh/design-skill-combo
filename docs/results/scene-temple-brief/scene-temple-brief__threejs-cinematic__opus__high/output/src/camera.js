// One continuous 20 s take. Everything here is a pure function of take time T.
import * as THREE from 'three';

export const DURATION = 20;

// t, position, look-at, vertical fov, focus distance (m), DOF strength K, max blur px (at 1080p)
const KEYS = [
  [0.0, [2.2, 1.2, 30.5], [0.5, 3.8, 0], 38, 26, 34, 24],
  [2.4, [1.45, 1.45, 24.0], [0.3, 4.4, 0], 37, 22, 34, 24],
  [4.7, [0.7, 2.1, 16.5], [0.0, 5.3, 0], 36, 16, 30, 20],
  [6.8, [0.15, 3.4, 9.8], [0.0, 5.7, -1], 37, 9.5, 24, 16],
  [8.4, [0.0, 4.85, 4.0], [0.0, 5.35, -4], 40, 5.5, 18, 12],
  [9.6, [0.0, 5.15, 0.7], [0.0, 5.0, -8], 42, 5.0, 14, 10],
  [11.1, [0.06, 5.05, -3.6], [0.3, 4.6, -9], 42, 4.5, 14, 10],
  [12.4, [0.0, 4.95, -5.6], [0.62, 4.0, -7.6], 42, 2.6, 14, 10],
  [13.6, [-0.12, 4.9, -8.4], [0.15, 3.8, -16], 42, 5.0, 14, 10],
  [15.0, [0.0, 4.55, -11.0], [0.0, 2.4, -20.5], 40, 8.0, 14, 10],
  [16.6, [0.0, 3.05, -15.6], [0.0, 2.4, -27], 38, 11.0, 16, 12],
  [18.2, [0.45, 2.35, -21.8], [0.0, 2.85, -31.5], 34, 9.7, 20, 14],
  [20.0, [0.85, 1.8, -25.6], [0.0, 3.05, -31.5], 32, 6.0, 26, 18],
];

// non-uniform Catmull-Rom in time (C1 continuous velocity)
function hermite(get, t) {
  const n = KEYS.length;
  t = Math.min(Math.max(t, 0), KEYS[n - 1][0]);
  let i = 0;
  while (i < n - 2 && t > KEYS[i + 1][0]) i++;
  const t0 = KEYS[i][0], t1 = KEYS[i + 1][0], h = t1 - t0, u = (t - t0) / h;
  const p0 = get(i), p1 = get(i + 1);
  const tan = (k) => {
    if (k === 0) return p1.map((v, j) => (v - p0[j]) / h * 0.6);           // ease out of the first key
    if (k === n - 1) return get(k).map((v, j) => (v - get(k - 1)[j]) / (KEYS[k][0] - KEYS[k - 1][0]) * 0.55); // ease into the last
    const a = get(k - 1), b = get(k + 1);
    return b.map((v, j) => (v - a[j]) / (KEYS[k + 1][0] - KEYS[k - 1][0]));
  };
  const m0 = tan(i), m1 = tan(i + 1);
  const u2 = u * u, u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  return p0.map((v, j) => h00 * v + h10 * h * m0[j] + h01 * p1[j] + h11 * h * m1[j]);
}

const S = Math.sin;
// tension beats
const pulse = (t, t0, rise, decay) => { const x = t - t0; return x < 0 ? 0 : Math.min(1, x / rise) * Math.exp(-x * decay); };
export const BEATS = { bats: 5.75, rumble: 12.05 };

export function camAt(T, out = {}) {
  const p = hermite(i => KEYS[i][1], T);
  const l = hermite(i => KEYS[i][2], T);
  const [fov, focus, K, maxPx] = hermite(i => KEYS[i].slice(3, 7), T);
  // operator's hand: slow unrelated sines + tremor; calmer at the end
  const hand = 1 - 0.75 * Math.max(0, Math.min(1, (T - 17.5) / 2.5));
  const hx = (S(T * 0.71 + 1.3) * 0.6 + S(T * 1.73 + 0.2) * 0.3 + S(T * 4.1) * 0.08) * 0.035 * hand;
  const hy = (S(T * 0.93 + 2.1) * 0.6 + S(T * 2.11 + 1.0) * 0.3 + S(T * 5.3) * 0.08) * 0.03 * hand;
  const lx = (S(T * 0.57 + 0.4) * 0.6 + S(T * 1.37 + 2.5) * 0.4) * 0.05 * hand;
  const ly = (S(T * 0.81 + 3.1) * 0.6 + S(T * 1.91 + 0.7) * 0.4) * 0.04 * hand;
  let roll = (S(T * 0.43 + 0.9) * 0.7 + S(T * 1.21) * 0.3) * 0.0035 * hand;
  // flinch when the bats burst out
  const fl = pulse(T, BEATS.bats + 1.05, 0.12, 2.6);
  // rumble: the stone shifts
  const rx = T - BEATS.rumble;
  const env = rx > 0 && rx < 1.6 ? Math.min(1, rx / 0.08) * Math.exp(-rx * 2.4) : 0;
  const sh = env * 0.022;
  const shx = sh * (S(T * 61.0) * 0.6 + S(T * 97.0 + 1.0) * 0.4);
  const shy = sh * (S(T * 73.0 + 2.0) * 0.6 + S(T * 109.0) * 0.4);
  roll += env * 0.004 * S(T * 53.0) - fl * 0.012;
  const pos = new THREE.Vector3(p[0] + hx + shx, p[1] + hy + shy - fl * 0.07, p[2] + fl * 0.09);
  const look = new THREE.Vector3(l[0] + lx + shx * 3, l[1] + ly + shy * 3 + fl * 0.35, l[2]);
  out.pos = pos; out.look = look; out.roll = roll;
  out.fov = fov; out.focus = focus; out.K = K; out.maxPx = maxPx;
  return out;
}

export function applyCam(cam, T, aspect) {
  const c = camAt(T);
  cam.position.copy(c.pos);
  cam.up.set(Math.sin(c.roll), Math.cos(c.roll), 0);
  cam.lookAt(c.look);
  // focus breathing
  cam.fov = c.fov * (1 - 0.06 / Math.max(c.focus, 0.5));
  cam.aspect = aspect;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
  return c;
}

// look/grade timeline -------------------------------------------------------------------------
const lerpKeys = (keys, T) => {
  if (T <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (T <= t1) { let u = (T - t0) / (t1 - t0); u = u * u * (3 - 2 * u); return v0 + (v1 - v0) * u; }
  }
  return keys[keys.length - 1][1];
};
// exposure: the eye opening up as we leave daylight, closing a little on the lit treasure
const EXPO = [[0, 1.2], [3.5, 1.3], [7.8, 1.75], [10.2, 2.6], [12, 3.2], [15, 3.5], [17.5, 2.8], [20, 2.6]];
export function looks(T) {
  return {
    exposure: lerpKeys(EXPO, T),
    warm: lerpKeys([[0, 0], [14, 0], [18, 1], [20, 1]], T),
    fade: Math.min(1, T / 0.7) * Math.min(1, (DURATION - T) / 0.55),
    vol: lerpKeys([[0, 0.8], [7.5, 0.8], [9.5, 1.0]], T),
    punch: lerpKeys([[0, 1], [7.8, 1], [9.8, 0.3], [20, 0.3]], T),
  };
}
