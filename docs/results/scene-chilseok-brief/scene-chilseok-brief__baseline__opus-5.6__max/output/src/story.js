// 이야기 시간표: 20초를 여덟 컷으로 나누고, 컷마다 카메라·빛·두 사람의 동작을 정한다.
// 모든 값은 시각 t만으로 정해지므로 몇 번을 되풀이해도 똑같이 이어진다.
import { Vector3 } from 'three';
import { TAU, clamp, lerp, smooth, smoother, easeInOut, easeOut } from './core/util.js';
import { bridgeY } from './actors/birds.js';
import { bankY } from './world/banks.js';

export const LOOP = 20;
export const CUT = [0, 3.9, 5.9, 7.7, 10.5, 11.9, 13.5, 16.3, LOOP];
const T_BRIDGE = 9.62;                                                     // 마지막 새가 내려앉는 순간
const T_TOUCH = 14.45;                                                     // 두 손이 맞닿는 순간

const V = (x, y, z) => new Vector3(x, y, z);
const seg = (t, a, b) => clamp((t - a) / (b - a));
const mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const dirTo = (p, azDeg, elDeg) => {
  const a = (azDeg * Math.PI) / 180, e = (elDeg * Math.PI) / 180;
  return [p[0] + Math.sin(a) * Math.cos(e) * 10, p[1] + Math.sin(e) * 10, p[2] - Math.cos(a) * Math.cos(e) * 10];
};
/** 손으로 든 듯한 아주 작은 흔들림. 20초에 맞아떨어지는 주기만 쓴다 */
const sway = (t, k) => [k * (Math.sin(TAU * t * 0.15) + 0.5 * Math.sin(TAU * t * 0.35 + 1)), k * 0.7 * (Math.sin(TAU * t * 0.2 + 2) + 0.4 * Math.sin(TAU * t * 0.45)), 0];

/* ── 두 사람이 서 있는 자리 ── */
const STAND_G = [-10.15, 0.55], STAND_J = [10.35, 0.55];
function placeG(t) {
  if (t < CUT[3] + 0.6) return STAND_G;
  if (t < CUT[4]) { const k = seg(t, 8.3, 10.5); return [lerp(-10.15, -6.7, k * k * 0.5 + k * 0.5), lerp(0.55, 0.05, smooth(0, 0.6, k))]; }
  if (t < CUT[6]) { const k = seg(t, 10.5, 13.5); return [lerp(-6.0, -1.95, k * 0.72 + k * k * 0.28), 0]; }
  const a = easeOut(seg(t, 13.35, 14.55)), b = smoother(15.15, 16.0, t);
  return [lerp(-1.28, -0.345, a) + 0.163 * b, 0];
}
function placeJ(t) {
  if (t < CUT[3] + 0.6) return STAND_J;
  if (t < CUT[4]) { const k = seg(t, 8.3, 10.5); return [lerp(10.35, 6.8, k * k * 0.5 + k * 0.5), lerp(0.55, 0.05, smooth(0, 0.6, k))]; }
  if (t < CUT[6]) { const k = seg(t, 10.5, 13.5); return [lerp(6.1, 1.85, k * 0.70 + k * k * 0.30), 0]; }
  const a = easeOut(seg(t, 13.35, 14.55)), b = smoother(15.15, 16.0, t);
  return [lerp(1.22, 0.345, a) - 0.163 * b, 0];
}
const standY = (x, z) => {
  const b = bridgeY(x) - 0.045, g = bankY(x, z);
  return Math.abs(x) > 9.4 ? g : Math.abs(x) < 8.9 ? Math.max(b, Math.abs(x) > 8.4 ? g * smooth(8.4, 8.9, Math.abs(x)) : -9) : lerp(Math.max(b, 0), g, smooth(8.9, 9.4, Math.abs(x)));
};

/** 자리에서 걸음 위상·속도·끌림을 뽑는다 */
function motion(place, t, sgn, cycle) {
  const [x, z] = place(t), h = 0.05;
  const cut = CUT.slice().reverse().find((c) => t >= c) ?? 0;
  const t0 = Math.max(cut, t - h), [x0] = place(t0), [x1] = place(t0 + h);
  const v = Math.abs(x1 - x0) / h;
  return { x, z, v, walk: smooth(0.05, 0.75, v), phase: (Math.abs(x) / cycle) * -1 + 20, yaw: (sgn * Math.PI) / 2 };
}
const wind = (t) => [0.035 * Math.sin(TAU * t * 0.2), 0.075 + 0.035 * Math.sin(TAU * t * 0.3 + 1)];
const toLocal = (yaw, wx, wz) => [wx * Math.cos(yaw) - wz * Math.sin(yaw), wx * Math.sin(yaw) + wz * Math.cos(yaw)];
const blink = (t, list) => { let k = 1; for (const b of list) k = Math.min(k, 1 - smooth(0.10, 0.03, Math.abs(t - b))); return k; };
const dirs = (l, r, k) => (k > 0 ? Object.assign([V(...l), V(...r)], { k }) : null);

/* ── 견우 ── */
function gyeonu(t) {
  const m = motion(placeG, t, 1, 1.32), k = m.walk, w = Math.sin(TAU * m.phase), gap = Math.abs(m.x);
  const near = smoother(15.10, 16.0, t), hold = smoother(13.75, 14.5, t), reach = smooth(12.6, 13.3, t);
  let hl, hr, polL = [0.55, -0.35, -0.9], polR = [-0.55, -0.35, -0.9], hd = null, head, face, lean = 0.075 * k;
  if (t < CUT[3]) {
    // 두 손을 모으고 기다리다, 새 떼를 보고 저도 모르게 손을 뻗는다
    const look = smooth(4.55, 5.10, t), out = smoother(4.95, 5.75, t);
    hl = mix([0.030, 1.010, 0.225], [0.060, 1.125, 0.215], out); hr = mix([-0.032, 0.992, 0.238], [-0.170, 1.270, 0.455], out);
    polL = [0.9, -0.75, -0.35]; polR = mix([-0.9, -0.75, -0.35], [-0.5, -1, -0.2], out);
    hd = dirs([-0.95, 0.12, 0.30], mix([0.95, 0.10, 0.30], [0.05, 0.10, 1], out), 0.8);
    head = [lerp(0.02, -0.12, look), lerp(-0.22, 0.30, look), 0]; lean += 0.045 * out;
    face = { open: lerp(0.60, 1, look) * blink(t, [4.42]), smile: 0.05 + 0.40 * out, sad: 0.9 * (1 - look), gx: -0.2, gy: lerp(-0.6, 0.6, look), blush: 0 };
  } else if (t < CUT[6]) {
    hl = mix([0.235, 0.905 - 0.02 * w * k, 0.075 - 0.22 * w * k], [0.150, 1.120, 0.380], reach * 0.9);
    hr = mix([-0.235, 0.905 + 0.02 * w * k, 0.075 + 0.22 * w * k], [-0.150, 1.140, 0.400], reach * 0.9);
    head = [-0.10, 0.02, 0]; face = { open: blink(t, [12.6]), smile: 0.6, sad: 0.1, gx: 0.2, gy: 0, blush: 0.3 };
  } else {
    // 손을 맞잡고, 이마를 맞댄다
    const st = [0.150, 1.120, 0.360], H = [0.070, lerp(1.075, 1.195, near), Math.max(0.105, gap - 0.075)];
    hl = mix(st, H, hold); hr = mix([-st[0], st[1] + 0.015, st[2]], [-H[0], H[1], H[2]], hold);
    polL = mix(polL, [1, -0.85, 0.05], hold); polR = mix(polR, [-1, -0.85, 0.05], hold);
    hd = dirs([-0.10, lerp(0.05, 0.45, near), 1], [0.10, lerp(0.05, 0.45, near), 1], 0.85 * hold);
    const shut = smooth(15.60, 15.80, t);
    head = [lerp(-0.12, -0.36, smooth(13.9, 15.2, t)), lerp(0, -0.14, hold) - 0.16 * near, 0.06 * near]; lean += 0.040 * hold + 0.055 * near;
    face = { open: blink(t, [14.05, 14.95]) * (1 - shut), smile: lerp(0.45, 1, smooth(14.4, 15.4, t)), sad: 0.45 * (1 - near) * hold, gx: 0.75 * hold, gy: -0.35 * hold, blush: 0.4 + 0.6 * near };
  }
  const [fx, fz] = toLocal(m.yaw, ...wind(t));
  return {
    t, x: m.x, z: m.z, y: standY(m.x, m.z), yaw: m.yaw, walk: k, phase: m.phase, stride: 0.80, flow: [fx, fz - 0.115 * m.v],
    lean, head, face, hl: V(...hl), hr: V(...hr), upL: V(1 - hold, -hold, 0.2), upR: V(-(1 - hold), -hold, 0.2), polL: V(...polL), polR: V(...polR), handDir: hd,
    press: t >= CUT[6] ? gap * 0.94 : undefined,
    ground: (dz) => (Math.abs(m.x) < 8.9 ? bridgeY(m.x + dz) - bridgeY(m.x) : 0),
  };
}

/* ── 직녀 ── */
function jiknyeo(t) {
  const m = motion(placeJ, t, -1, 0.86), k = m.walk, w = Math.sin(TAU * m.phase), gap = Math.abs(m.x);
  const near = smoother(15.10, 16.0, t), hold = smoother(13.80, 14.5, t);
  let hl, hr, up = [0.2, 1, 0.5], polL = [0.8, -0.75, -0.35], hd = null, head, face, lean = 0.06 * k;
  if (t < CUT[3]) {
    // 고개를 떨구고 있다가, 새소리에 두 손을 가슴에 모으고 올려다본다
    const look = smooth(6.20, 6.80, t);
    hl = mix([0.036, 1.045, 0.215], [0.050, 1.148, 0.205], look); hr = mix([-0.036, 1.032, 0.208], [-0.050, 1.140, 0.198], look);
    hd = dirs(mix([-0.85, -0.10, 0.45], [-0.62, 0.80, 0.30], look), mix([0.85, -0.10, 0.40], [0.62, 0.80, 0.24], look), 0.85);
    up = mix([0.2, 1, 0.5], [0.15, 0.4, 1], look); polL = [0.9, -0.85, -0.20];
    head = [lerp(0.10, 0.20, look), lerp(-0.22, 0.27, look), 0.04 * look];
    face = { open: lerp(0.50, 1, look) * blink(t, [6.05]), smile: 0.55 * smooth(6.5, 7.2, t), sad: 0.9 * (1 - look), gx: -0.55 * look, gy: lerp(-0.7, 0.7, look), blush: 0 };
  } else if (t < CUT[6]) {
    const r = smooth(12.2, 13.1, t);
    hl = mix([0.170, 0.950, 0.262], [0.105, 1.115, 0.390], r); hr = mix([-0.180, 0.945 + 0.012 * w, 0.268], [-0.110, 1.075, 0.370], r);
    head = [0.10, 0.03, 0]; face = { open: blink(t, [12.9]), smile: 0.65, sad: 0.1, gx: -0.2, gy: 0.1, blush: 0.5 };
  } else {
    const H = [0.064, lerp(1.098, 1.215, near), Math.max(0.100, gap - 0.066)];
    hl = mix([0.095, 1.120, 0.345], H, hold); hr = mix([-0.095, 1.100, 0.335], [-H[0], H[1], H[2]], hold);
    up = [0.2, 1, 0.5 * (1 - hold)]; polL = mix(polL, [1, -0.85, 0.05], hold);
    hd = dirs([-0.10, lerp(-0.05, 0.40, near), 1], [0.10, lerp(-0.05, 0.40, near), 1], 0.85 * hold);
    const shut = smooth(15.40, 15.60, t);
    head = [lerp(0.12, 0.34, smooth(13.9, 15.2, t)), lerp(0.02, 0.15, hold) - 0.02 * near, -0.05 * near]; lean += 0.025 * hold + 0.055 * near;
    face = { open: blink(t, [14.25]) * (1 - shut), smile: lerp(0.4, 1, smooth(14.5, 15.3, t)), sad: 0.5 * (1 - near) * hold, gx: -0.75 * hold, gy: 0.35 * hold, blush: 0.5 + 0.5 * near, tear: t > 14.7 ? 0.15 + 0.85 * smooth(14.7, 16.0, t) : 0 };
  }
  const [fx, fz] = toLocal(m.yaw, ...wind(t));
  return {
    t, x: m.x, z: m.z, y: standY(m.x, m.z), yaw: m.yaw, walk: k, phase: m.phase, flow: [fx, fz - 0.105 * m.v],
    lean, head, face, hl: V(...hl), hr: V(...hr), upL: V(...up), upR: V(-up[0], up[1], up[2]), polL: V(...polL), polR: V(-polL[0], polL[1], polL[2]), handDir: hd,
    lift: t < CUT[3] ? 0.42 : t < CUT[6] ? 0.50 : lerp(0.44, 0.80, smooth(13.8, 15.6, t)), spread: t >= CUT[6] ? 1.25 : 1,
    hike: t >= CUT[4] && t < CUT[5] ? 1 : t >= CUT[5] && t < CUT[6] ? 0.35 : 0, twist: t >= CUT[4] ? 1.05 : 0.2,
    press: t >= CUT[6] ? gap * 0.98 : undefined,
    ground: (dz) => (Math.abs(m.x) < 8.9 ? bridgeY(m.x - dz) - bridgeY(m.x) : 0),
  };
}

/* ── 카메라 ── */
const HOME = [0, 3.4, 27.5], SKY_EL = 31, F_WIDE = 39;
const SHOTS = [
  { // 1. 하늘의 은하수를 따라 내려와, 강을 사이에 둔 두 사람
    cam(t) {
      const k = smoother(1.25, 3.45, t), p = mix(HOME, [0, 3.7, 26.6], smooth(1.1, 4.0, t));
      return { p, l: dirTo(p, 0, lerp(SKY_EL, -3.6, k)), f: F_WIDE };
    }, moon: [20.5, 13.2, 1], key: [-0.25, 0.62, 0.74], rim: [0.2, 0.4, -1], stars: 1,
  },
  { // 2. 견우: 소를 곁에 두고 강 건너를 바라본다
    cam(t) { const k = seg(t, CUT[1], CUT[2]); return { p: mix([-8.30, 1.42, 5.35], [-8.05, 1.50, 4.85], k), l: mix([-11.0, 1.42, -0.40], [-10.5, 1.55, -0.40], k), f: 33 }; },
    moon: [-22, 14, 1], key: [0.35, 0.62, 0.70], rim: [0.6, 0.45, -0.7], stars: 0.6,
  },
  { // 3. 직녀: 베틀 앞에서 새 떼를 올려다본다
    cam(t) { const k = seg(t, CUT[2], CUT[3]); return { p: mix([8.05, 1.42, 2.35], [8.30, 1.40, 2.10], k), l: mix([10.75, 1.40, -0.10], [10.72, 1.48, -0.10], k), f: 33 }; },
    moon: [20.5, 13.2, 1], key: [-0.62, 0.55, 0.56], rim: [0.6, 0.45, -0.7], stars: 0.6,
  },
  { // 4. 새들이 양쪽에서 쏟아져 들어와 다리를 잇는다
    cam(t) { const k = smooth(0, 1, seg(t, CUT[3], CUT[4])); return { p: mix([-6.8, 0.2, 11.8], [0.9, 4.5, 8.4], k), l: mix([-1.2, 2.5, -1.0], [0.1, 2.15, 0], k), f: lerp(46, 40, k) }; },
    moon: [20.5, 13.2, 1], key: [-0.2, 0.7, 0.68], rim: [0, 0.4, -1], stars: 0.8,
  },
  { // 5. 새 등을 디디는 꽃신
    cam(t) { const x = 5.2 + (placeJ(t)[0] - 5.2) * 0.78, y = bridgeY(x); return { p: [x - 0.78, y + 0.44, 1.38], l: [x - 0.36, y + 0.15, 0], f: 36 }; },
    moon: [-10, 9, 1], key: [-0.45, 0.62, 0.64], rim: [0.2, 0.5, -1], stars: 0.2,
  },
  { // 6. 다리 양끝에서 마주 다가오는 두 사람
    cam(t) { const k = smooth(0, 1, seg(t, CUT[5], CUT[6])); return { p: mix([-0.4, 1.25, 12.6], [0.0, 2.05, 8.8], k), l: mix([0, 3.05, 0], [0, 3.15, 0], k), f: 34 }; },
    moon: [19.5, 12.8, 1], key: [0.0, 0.62, 0.78], rim: [0, 0.4, -1], stars: 0.12,
  },
  { // 7. 일 년 만의 만남
    cam(t) { const k = smooth(0, 1, seg(t, CUT[6], CUT[7])); return { p: mix([-0.95, 3.52, 3.75], [0.45, 3.66, 2.75], k), l: mix([0.0, 3.52, 0], [0.0, 3.70, 0], k), f: lerp(31, 28, k) }; },
    moon: [19.0, 15.0, 1], key: [-0.15, 0.55, 0.82], rim: [0.1, 0.4, -1], stars: 0.15,
  },
  { // 8. 멀어지며 온 다리를 담고, 다시 하늘의 은하수로
    cam(t) {
      const k = easeInOut(seg(t, CUT[7], 18.45)), u = smoother(18.25, LOOP, t);
      const p = mix([0.75, 3.95, 5.2], HOME, k);
      return { p, l: dirTo(p, lerp(-8.2, 0, k), lerp(lerp(-5.2, -2.4, k), SKY_EL, u)), f: lerp(34, F_WIDE, k) };
    }, moon: [20.5, 13.2, 1], key: [-0.15, 0.62, 0.77], rim: [0.1, 0.4, -1], stars: (t) => lerp(0.2, 1, smooth(17.0, 18.6, t)),
  },
];

export function storyAt(t) {
  let i = 0;
  while (i < SHOTS.length - 1 && t >= CUT[i + 1]) i++;
  const s = SHOTS[i], cam = s.cam(t), sw = sway(t, i === 0 || i === 7 ? 0 : i === 6 || i === 4 ? 0.012 : 0.03);
  cam.p = cam.p.map((v, k) => v + sw[k]);
  const a = t - T_BRIDGE, b = t - T_TOUCH;
  const wave = b > 0 ? [b * 3.4, 0.75 * smooth(0, 0.25, b) * smooth(4.2, 1.5, b)] : a > 0 && a < 2.4 ? [a * 8.5 - 0.8, (i === 4 ? 0.26 : 1) * smooth(0, 0.12, a) * smooth(2.4, 0.8, a)] : [-10, 0];
  return {
    shot: i, cam, glint: [b, i >= 6 ? smooth(17.6, 16.6, t) : 0, bridgeY(0) + 1.115 + 0.115 * smoother(15.10, 16.0, t)], moon: s.moon, key: s.key, rim: s.rim, stars: typeof s.stars === 'function' ? s.stars(t) : s.stars,
    g: gyeonu(t), j: jiknyeo(t), wave, cast: [i !== 2 && i !== 4, i !== 1],
    keep: i === 1 ? [[-10.15, 0.2, 1.8, 0.55, 1.25], [-12.6, 0.8, 1.2, -0.7, 1.35]] : i === 2 ? [[10.35, 0.2, 1.7, 0.55, 1.4]] : [],
    petal: i === 0 || t > 18.9 ? 0.35 : 1,
    rain: smooth(14.9, 16.4, t) * smooth(19.3, 18.0, t),
    hero: 1 + 0.9 * smooth(16.4, 18.4, t) + (t < 2.4 ? 0.9 * smooth(2.4, 0.4, t) : 0),
    title: [smooth(0.10, 1.35, t), smooth(3.0, 3.6, t)],
  };
}
