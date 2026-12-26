// Authored one-take camera: a single continuous time-parameterised Hermite spline for
// position and look target (no cuts, no stacked smoothing), plus deterministic handheld
// motion whose amplitude follows the dramatic "tension" curve. Pure JS (no three import)
// so it can be validated headlessly against the temple's void volumes.

export const DURATION = 20;

// t, position, look target, roll (deg), vertical FOV (deg), handheld tension (0..1)
export const KEYS = [
  { t: 0.0,  p: [1.75, 1.30, 31.0],  l: [0.70, 3.00, 10.0],  roll: 1.2,  fov: 46, k: 0.45 },
  { t: 2.4,  p: [1.05, 1.50, 23.6],  l: [0.25, 4.10, 0.0],   roll: 0.6,  fov: 46, k: 0.45 },
  { t: 4.6,  p: [0.38, 2.00, 15.6],  l: [0.00, 4.80, 0.0],   roll: -0.4, fov: 46, k: 0.5 },
  { t: 6.4,  p: [0.05, 2.70, 9.1],   l: [0.00, 4.90, 0.0],   roll: 0.0,  fov: 45, k: 0.55 },
  { t: 7.8,  p: [0.00, 3.30, 4.3],   l: [0.00, 4.05, -3.0],  roll: 0.0,  fov: 45, k: 0.6 },
  { t: 8.8,  p: [0.00, 3.48, 0.95],  l: [0.00, 3.55, -6.0],  roll: 0.0,  fov: 46, k: 0.75 },
  { t: 9.8,  p: [0.05, 3.48, -2.55], l: [0.00, 3.40, -10.0], roll: -0.5, fov: 46, k: 0.95 },
  { t: 10.9, p: [0.12, 3.40, -5.45], l: [0.05, 5.50, -10.5], roll: -0.8, fov: 46, k: 1.0 },  // glance up at the shifting ceiling
  { t: 11.9, p: [0.10, 3.40, -7.05], l: [0.00, 3.20, -14.0], roll: 0.4,  fov: 46, k: 1.0 },
  { t: 13.2, p: [0.00, 3.35, -12.4], l: [0.00, 1.30, -22.0], roll: 0.0,  fov: 46, k: 0.95 },
  { t: 14.5, p: [0.00, 2.35, -17.8], l: [0.00, -0.60, -26.0], roll: 0.0, fov: 46, k: 0.9 },
  { t: 15.6, p: [0.00, 0.02, -22.0], l: [0.00, -1.00, -30.0], roll: 0.0, fov: 46, k: 0.85 },
  { t: 16.5, p: [-0.05, -1.18, -25.4], l: [0.00, -0.55, -34.0], roll: 0.0, fov: 46, k: 0.6 },
  { t: 17.7, p: [-1.45, -0.70, -29.0], l: [0.00, -0.20, -36.0], roll: 0.8, fov: 44, k: 0.4 },
  { t: 18.7, p: [-1.55, 0.02, -31.85], l: [0.00, -0.05, -36.0], roll: 0.5, fov: 41, k: 0.25 },
  { t: 20.0, p: [-1.02, 0.36, -33.05], l: [0.00, -0.05, -36.0], roll: 0.0, fov: 38, k: 0.15 },
];

function hermiteTrack(keys, get) {
  const n = keys.length;
  const vals = keys.map(get);
  const dim = Array.isArray(vals[0]) ? vals[0].length : 1;
  const V = vals.map((v) => (Array.isArray(v) ? v : [v]));
  const T = keys.map((k) => k.t);
  // Non-uniform Catmull-Rom tangents (derivative w.r.t. time); zero velocity at loop start,
  // slow drift (half one-sided slope) at the end so the final frame keeps living.
  const M = V.map((v, i) => {
    if (i === 0) return v.map(() => 0);
    if (i === n - 1) return v.map((x, d) => 0.5 * (x - V[i - 1][d]) / (T[i] - T[i - 1]));
    return v.map((x, d) => (V[i + 1][d] - V[i - 1][d]) / (T[i + 1] - T[i - 1]));
  });
  return (t) => {
    let i = 0;
    while (i < n - 2 && t > T[i + 1]) i++;
    const h = T[i + 1] - T[i];
    const s = Math.min(1, Math.max(0, (t - T[i]) / h));
    const s2 = s * s, s3 = s2 * s;
    const h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s, h01 = -2 * s3 + 3 * s2, h11 = s3 - s2;
    const out = new Array(dim);
    for (let d = 0; d < dim; d++) {
      out[d] = h00 * V[i][d] + h10 * h * M[i][d] + h01 * V[i + 1][d] + h11 * h * M[i + 1][d];
    }
    return dim === 1 ? out[0] : out;
  };
}

// Monotone smooth scalar track (no overshoot) for exposure, fog, etc.
export function smoothTrack(pairs) {
  return (t) => {
    if (t <= pairs[0][0]) return pairs[0][1];
    for (let i = 0; i < pairs.length - 1; i++) {
      const [t0, v0] = pairs[i], [t1, v1] = pairs[i + 1];
      if (t <= t1) {
        const s = (t - t0) / (t1 - t0);
        const e = s * s * (3 - 2 * s);
        return v0 + (v1 - v0) * e;
      }
    }
    return pairs[pairs.length - 1][1];
  };
}

const posTrack = hermiteTrack(KEYS, (k) => k.p);
const lookTrack = hermiteTrack(KEYS, (k) => k.l);
const rollTrack = smoothTrack(KEYS.map((k) => [k.t, k.roll]));
const fovTrack = smoothTrack(KEYS.map((k) => [k.t, k.fov]));
const tensionTrack = smoothTrack(KEYS.map((k) => [k.t, k.k]));

const sines = (t, f, ph) => Math.sin(t * f[0] + ph) * 0.55 + Math.sin(t * f[1] + ph * 1.7) * 0.3 + Math.sin(t * f[2] + ph * 2.3) * 0.15;

export function evalCamera(t, shakeEventT = 10.55) {
  const pos = posTrack(t);
  const look = lookTrack(t);
  const k = tensionTrack(t);
  // Handheld: low-frequency positional drift + small angular jitter, scaled by tension.
  const a = 0.018 * k;
  const off = [
    a * sines(t, [0.9, 1.7, 3.1], 0.3),
    a * 0.8 * sines(t, [1.3, 2.3, 4.1], 1.9),
    a * 0.5 * sines(t, [0.7, 1.9, 2.9], 4.2),
  ];
  let pitch = 0.0035 * k * sines(t, [1.1, 2.7, 5.3], 2.2);
  let yaw = 0.004 * k * sines(t, [0.8, 2.1, 4.7], 5.1);
  // Impact shake when the ceiling shifts (exponentially decaying, high frequency).
  const dt = t - shakeEventT;
  let impact = 0;
  if (dt > 0) impact = Math.exp(-dt * 2.6) * Math.min(1, dt * 30);
  pitch += impact * 0.012 * Math.sin(dt * 47.0) ;
  yaw += impact * 0.009 * Math.sin(dt * 39.0 + 1.3);
  off[1] += impact * 0.03 * Math.sin(dt * 53.0 + 0.4);
  return {
    pos: [pos[0] + off[0], pos[1] + off[1], pos[2] + off[2]],
    look,
    roll: (rollTrack(t) * Math.PI) / 180 + impact * 0.006 * Math.sin(dt * 31.0),
    fov: fovTrack(t),
    pitch,
    yaw,
    tension: k,
    impact,
  };
}
