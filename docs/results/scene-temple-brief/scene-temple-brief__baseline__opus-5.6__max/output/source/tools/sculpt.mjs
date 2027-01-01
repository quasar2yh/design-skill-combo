// 조각상 굽기: 입구의 돌 얼굴, 황금 가면, 수호상, 태양 원반 → ../assets/sculpt.bin
// 모든 형태는 이 파일의 SDF 식에서 나온다 (외부 모델 없음).
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  abs,
  min,
  max,
  hypot,
  sin,
  cos,
  atan2,
  floor,
  PI,
  clamp,
  mix,
  smooth,
  smin,
  smax,
  sph,
  ell,
  box,
  box2,
  cap,
  discZ,
  discY,
  torZ,
  vnoise,
  fbm,
  hash3,
  build,
  pack,
} from './sdf-kit.mjs';

const modc = (v, p) => v - p * Math.round(v / p);

/** 네모난 소용돌이 번개무늬(뇌문). u∈±.45, v∈±.24 */
const fret = (u, v) =>
  min(
    box2(u, v + 0.18, 0.43, 0.034),
    box2(u - 0.4, v - 0.0, 0.034, 0.21),
    box2(u - 0.06, v - 0.18, 0.37, 0.034),
    box2(u + 0.28, v - 0.055, 0.034, 0.15),
    box2(u + 0.03, v + 0.065, 0.28, 0.034),
    box2(u - 0.22, v - 0.0, 0.034, 0.1),
  );

// ------------------------------------------------------------------ 얼굴
// 단위: m. 정면 +z, 바닥 y=0. open=true 면 입이 문이 된다.
function face(x, y, z, open) {
  const ax = abs(x);
  let d;
  if (open) {
    d = box(x, y - 3.0, z - 0.05, 2.35, 3.4, 1.3, 1.15);
    d = smin(d, ell(x, y - 1.6, z - 0.66, 2.0, 2.2, 1.28), 0.5);
  } else {
    const t = mix(0.74, 1, smooth(0.9, 3.7, y));
    d = box(x / t, y - 3.8, z - 0.05, 2.28, 2.9, 1.3, 1.25) * t;
    d = smin(d, ell(x, y - 2.25, z - 0.72, 1.3, 0.95, 1.12), 0.5);
    d = smin(d, ell(x, y - 1.42, z - 0.95, 0.8, 0.55, 0.78), 0.35);
  }
  d = smin(d, ell(x, y - 5.2, z - 0.5, 2.05, 1.15, 1.2), 0.5);
  d = smin(d, ell(ax - 1.45, y - 3.42, z - 1.0, 0.82, 0.74, 0.78), 0.5);
  // 눈두덩 → 눈꺼풀 → 눈알
  d = smax(d, -ell(ax - 1.13, y - 4.4, z - 1.98, 0.84, 0.5, 0.58), 0.28);
  const ex = ax - 1.1,
    ey = y - 4.34 - (ax - 1.1) * 0.1;
  const slit = (open ? 0.2 : 0.155) * (1 - (ex / 0.6) * (ex / 0.6)) - abs(ey + 0.1);
  const lid = smax(ell(ex, ey, z - 1.04, 0.72, 0.52, 0.6), slit, 0.05);
  d = smin(d, lid, 0.1);
  d = min(d, ell(ex, ey, z - 1.03, 0.62, 0.43, 0.5));
  if (open) d = smax(d, -cap(ex + 0.05, ey + 0.09, z, 0, 0, 1.28, 0, 0, 2.2, 0.15, 0.17), 0.04);
  // 눈썹 능선: 안쪽이 처져 엄한 인상
  const bt = clamp((ax - 0.28) / 1.84);
  const b =
    (hypot(ax - 0.28 - bt * 1.84, y - (4.8 + 1.5 * bt - 1.66 * bt * bt), z - (1.96 + 0.44 * bt - 1.24 * bt * bt)) -
      mix(0.2, 0.12, bt * bt)) *
    0.72;
  d = smin(d, b, 0.2);
  // 코
  d = smin(d, cap(x, y, z, 0, 4.78, 1.66, 0, 3.62, 2.2, 0.22, 0.4), 0.34);
  d = smin(d, ell(x, y - 3.47, z - 2.28, 0.47, 0.37, 0.42), 0.2);
  d = smin(d, ell(ax - 0.45, y - 3.35, z - 2.0, 0.28, 0.25, 0.35), 0.14);
  d = smax(d, -ell(ax - 0.25, y - 3.1, z - 2.3, 0.16, 0.14, 0.24), 0.08);
  // 팔자 주름
  d = smax(d, -cap(ax, y, z, 0.78, 3.42, 2.0, open ? 1.62 : 1.32, open ? 2.2 : 2.45, open ? 1.78 : 1.7, 0.06, 0.1), 0.2);
  return d;
}

const mouth2 = (x, y) => box2(x, y - 1.0 + 0.1 * Math.exp(-(x * x) / 0.05) * smooth(0.5, 1.8, y), 1.08, 1.54, 0.82);

function earFlare(ax, y, z) {
  const fx = ax - 2.84,
    fy = y - 3.74;
  let d = discZ(fx, fy, z - 0.5, 0.64, 0.24, 0.07);
  d = smin(d, torZ(fx, fy, z - 0.74, 0.55, 0.095), 0.03);
  d = smax(d, -discZ(fx, fy, z - 0.82, 0.4, 0.14, 0.03), 0.03);
  const a = atan2(fy, fx),
    r = hypot(fx, fy),
    sa = modc(a, PI / 5) * r;
  d = min(d, sph(r - 0.29, sa, z - 0.7, 0.07));
  d = smin(d, sph(fx, fy, z - 0.64, 0.19), 0.02);
  // 귓불과 드림 장식
  d = smin(d, box(ax - 2.5, y - 4.35, z - 0.12, 0.25, 0.8, 0.36, 0.2), 0.12);
  let p = box(ax - 2.84, y - 2.62, z - 0.46, 0.2, 0.52, 0.15, 0.05);
  p = smax(p, -max(abs(modc(y - 2.62, 0.26)) - 0.022, 0.53 - z), 0.01);
  p = smin(p, sph(ax - 2.84, y - 2.0, z - 0.46, 0.21), 0.05);
  return min(d, p);
}

const BAND_Y = 6.0;
function crown(x, y, z, gold) {
  const ax = abs(x);
  // 머리띠
  const hx = x / 2.62,
    hz = (z + 0.35) / 2.36,
    rr = hypot(hx, hz),
    e = (rr - 1) * 2.4,
    s = atan2(hx, max(hz, 0.02)) * 2.5;
  let d = box2(e + 0.16, y - BAND_Y, 0.2, 0.46, 0.05);
  if (z < 0.1) d = max(d, 0.1 - z);
  const row = abs(y - BAND_Y) - 0.385;
  d = min(d, sph(modc(s, 0.235), row, e - 0.035, 0.085));
  // 뇌문 음각
  const cu = modc(s + 0.45, 0.98) * (s > 0 ? 1 : -1),
    fr = fret(cu, (y - BAND_Y) * 1.0);
  d = smax(d, -max(fr, abs(e - 0.07) - 0.07), 0.015);
  // 부채꼴 깃 관
  let f = 9;
  const ox = x,
    oy = y - 5.1,
    th = atan2(ox, oy);
  const N = 13,
    stepA = (2 * 1.16) / (N - 1);
  const k = clamp(Math.round(th / stepA), -(N - 1) / 2, (N - 1) / 2);
  for (const kk of [k - 1, k, k + 1]) {
    if (abs(kk) > (N - 1) / 2) continue;
    const t = kk * stepA,
      ca = cos(t),
      sa = sin(t);
    const u = ox * ca - oy * sa,
      v = ox * sa + oy * ca;
    const len = 2.95 - abs(kk) * 0.085 - (abs(kk) % 2) * 0.24,
      w = mix(0.14, 0.31, smooth(0.9, 2.5, v));
    const zc = z - 0.42 + (abs(kk) % 2) * 0.13 + 0.03 * v;
    let b = box(u, v - len / 2, zc, w, len / 2, 0.11, 0.1);
    b = smin(b, cap(u, v, zc, 0, 1.0, 0.09, 0, len - 0.5, 0.09, 0.045), 0.03);
    b = min(b, torZ(u, v - len + 0.3, zc - 0.1, 0.13, 0.042));
    b = min(b, sph(u, v - len + 0.3, zc - 0.07, 0.07));
    // 깃결
    if (gold) b += 0.011 * smooth(0.02, 0.06, abs(u)) * (0.5 + 0.5 * cos((v * 1.0 - abs(u) * 1.1) * 46)) * smooth(len - 0.5, len - 0.7, v);
    f = min(f, b);
  }
  d = min(d, f);
  // 이마 중앙 메달리온
  const my = y - BAND_Y - 0.1,
    mr = hypot(x, my),
    ma = atan2(my, x);
  let m = discZ(x, my, z - 1.98, 0.74, 0.2, 0.05);
  m = smin(m, torZ(x, my, z - 2.18, 0.66, 0.07), 0.03);
  m = min(m, sph(mr - 0.66, modc(ma, PI / 12) * mr, z - 2.24, 0.06));
  if (gold) {
    d = smax(min(d, m), -discZ(x, my, z - 2.25, 0.47, 0.19, 0.02), 0.03);
    m = torZ(x, my, z - 2.17, 0.5, 0.05);
  } else {
    m = smax(m, -discZ(x, my, z - 2.3, 0.4, 0.2, 0.03), 0.04);
    m = min(m, sph(x, my, z - 2.05, 0.24));
  }
  return min(d, m);
}

// 돌 얼굴: 석재 이음매, 침식, 균열
function stoneFace(x, y, z) {
  const warp = 0.05 * vnoise(x * 0.9, y * 0.9, z * 0.9);
  let d = face(x, y, z, true);
  const ax = abs(x);
  d = smin(d, earFlare(ax, y, z), 0.05);
  d = smin(d, crown(x, y, z, false), 0.05);
  // 벌린 입 = 문
  const m2 = mouth2(x, y);
  const zl = 1.93 - 0.2 * x * x,
    lipR = y > 1.6 ? 0.3 : mix(0.3, 0.22, smooth(1.6, 0.4, y));
  d = smin(d, hypot(m2, (z - zl) * 0.9) - lipR, 0.12);
  d = smax(d, -max(m2 + 0.02, -z - 3), 0.1);
  // 이빨
  const arch = (u) => {
    const q = abs(u);
    return 2.5 + (q > 0.24 ? Math.sqrt(max(0.67 - (q - 0.24) ** 2, 0)) - 0.82 : 0);
  };
  const T = [
    [0.185, 0.17, 0.74],
    [0.54, 0.165, 0.7],
    [0.86, 0.17, 1.16],
  ];
  for (const [tx, tw, tl] of T) {
    const broken = x > 0 && tx === 0.54 ? 0.22 : x < 0 && tx === 0.185 ? 0.08 : 0;
    const L = tl - broken,
      top = arch(tx) + 0.12,
      v = (top - y) / L,
      w = tx > 0.8 ? mix(tw, 0.05, smooth(0.2, 1, v)) : mix(tw, tw * 0.86, clamp(v));
    d = min(d, box(ax - tx, y - (top - L / 2), z - 1.98, max(w, 0.03), L / 2, 0.17, 0.05));
  }
  // 아래턱 송곳니
  d = min(d, cap(ax, y, z, 0.86, -0.1, 1.74, 0.82, 0.62, 1.76, 0.2, 0.05));
  // 석재 단: 줄눈과 어긋남
  const C = 0.66,
    row = floor((y + warp) / C),
    fy = abs((y + warp) / C - row - 0.5) * C;
  const jy = C * 0.5 - fy,
    off = hash3(row, 7, 3) * 1.3,
    W = 1.15;
  const col = floor((x + off + warp) / W),
    jx = W * 0.5 - abs((x + off + warp) / W - col - 0.5) * W;
  const j = min(jy, jx);
  d += 0.05 * smooth(0.028, 0.006, j) + (hash3(row, col, 5) - 0.5) * 0.045;
  // 침식
  d += 0.035 * fbm(x * 1.25, y * 1.25, z * 1.25, 3) + 0.014 * fbm(x * 5.5 + 9, y * 5.5, z * 5.5, 3);
  d += 0.16 * max(0, vnoise(x * 1.9 + 31, y * 1.9, z * 1.9) - 0.42);
  // 큰 균열
  const cr = abs(vnoise(x * 0.55 + 3.1, y * 0.42 + 1.7, z * 0.3) + 0.35 * vnoise(x * 1.9, y * 1.9, z * 1.9));
  d += 0.1 * smooth(0.035, 0.0, cr) * smooth(-0.1, 0.25, vnoise(x * 0.4 + 9, y * 0.4, 2)) * smooth(0.2, 0.5, m2); // 입안은 매끈하게
  // 부서진 관: 오른쪽 깃 끝
  const br = 1.5 - hypot(x - 2.7, y - 7.9) + 0.35 * fbm(x * 1.7, y * 1.7, z * 1.7, 3);
  if (br > -0.6) d = smax(d, br, 0.06);
  return d;
}

// 황금 가면
function collar(x, y, z) {
  const cy = y - 1.75,
    r = hypot(x, cy * 1.06),
    a = atan2(x, -cy);
  const zz = z - 0.62 + 0.2 * (r - 1.2);
  let d = smax(box2(r - 1.98, zz, 0.98, 0.07, 0.05), cy - 0.25, 0.05);
  const rings = [
    [1.28, 0.1, 30],
    [1.58, 0.13, 26],
    [1.95, 0.15, 30],
    [2.34, 0.15, 36],
    [2.68, 0.13, 44],
  ];
  for (const [R, w, n] of rings) {
    const sa = modc(a, (2 * PI) / n) * R,
      hw = (PI / n) * R * 0.86;
    if (abs(a) < 1.75) d = min(d, smax(box(sa, r - R, zz - 0.09, hw, w, 0.07, 0.055), cy - 0.3, 0.03));
  }
  const n2 = 36,
    sa = modc(a, (2 * PI) / n2) * 2.98;
  if (abs(a) < 1.62) d = min(d, ell(sa, r - 3.0, zz - 0.05, 0.1, 0.19, 0.08));
  return d;
}
function goldMask(x, y, z) {
  const ax = abs(x);
  let d = face(x, y, z, false);
  // 다문 입
  const lx = clamp(ax, 0, 1.0),
    q = lx * lx,
    bow = Math.exp(-q / 0.03),
    zc = 2.02 - 0.5 * q;
  const up = (hypot(ax - lx, y - (2.53 - 0.16 * q - 0.045 * bow), z - zc) - 0.175 * Math.sqrt(1 - q * 0.9)) * 0.8;
  const lo = (hypot(ax - lx, y - (2.19 + 0.15 * q), z - zc + 0.01) - 0.205 * Math.sqrt(1 - q * 0.94)) * 0.8;
  d = smin(d, up, 0.1);
  d = smin(d, lo, 0.1);
  d = smax(d, -(hypot(ax - lx, y - (2.365 - 0.02 * bow + 0.03 * q), (z - zc - 0.22) * 0.55) - 0.045), 0.06);
  d = smax(d, -cap(x, y, z, 0, 3.0, 2.26, 0, 2.78, 2.22, 0.05, 0.08), 0.12);
  d = smin(d, earFlare(ax, y, z), 0.04);
  d = min(d, crown(x, y, z, true));
  d = min(d, collar(x, y, z));
  return d;
}
/** 0 금, 1 옥, 2 흑요석, 3 조개, 4 산호 */
function goldMat(x, y, z) {
  const ax = abs(x),
    ex = ax - 1.1,
    ey = y - 4.34 - ex * 0.1;
  if (z > 1.2 && ell(ex, ey, z - 1.03, 0.62, 0.43, 0.5) < 0.012 && abs(ey + 0.1) < 0.165 * (1 - (ex / 0.6) ** 2) + 0.012) return 3;
  const fr = hypot(ax - 2.84, y - 3.74);
  if (fr < 0.215 && z > 0.6) return 4;
  if (fr < 0.4 && z > 0.55) return 1;
  if (abs(ax - 2.84) < 0.24 && y < 3.1 && y > 2.2 && z > 0.5) return 1;
  const cy = y - 1.75,
    r = hypot(x, cy * 1.06),
    zz = z - 0.62 + 0.2 * (r - 1.2);
  if (cy < 0.3 && zz > 0.06 && z < 1.2 && collar(x, y, z) < 0.012 && face(x, y, z, false) > 0.02) {
    if (abs(r - 1.58) < 0.14 || abs(r - 2.34) < 0.16) return 1;
    if (abs(r - 2.68) < 0.14) return 4;
  }
  const th = atan2(x, y - 5.1),
    stepA = 2.32 / 12,
    k = Math.round(th / stepA),
    t = k * stepA;
  if (y > 6.3 && abs(k) <= 6) {
    const u = x * cos(t) - (y - 5.1) * sin(t),
      v = x * sin(t) + (y - 5.1) * cos(t),
      len = 2.95 - abs(k) * 0.085 - (abs(k) % 2) * 0.24;
    if (hypot(u, v - len + 0.3) < 0.1) return k % 2 ? 4 : 1;
  }
  return 0;
}

// ------------------------------------------------------------------ 수호상 (높이 약 2.15 m)
function guardBody(x, y, z) {
  const ax = abs(x);
  let d = box(ax - 0.2, y - 0.07, z - 0.1, 0.115, 0.075, 0.2, 0.045);
  d = smin(d, cap(ax, y, z, 0.2, 0.1, 0.02, 0.19, 0.5, 0.05, 0.105, 0.125), 0.05);
  d = smin(d, cap(ax, y, z, 0.19, 0.5, 0.05, 0.17, 0.92, 0.0, 0.125, 0.165), 0.05);
  d = min(d, discY(ax - 0.195, y - 0.5, z - 0.05, 0.155, 0.045, 0.02));
  d = min(d, discY(ax - 0.2, y - 0.2, z - 0.03, 0.135, 0.04, 0.02));
  // 치마
  const sk = box2(hypot(x * 0.82, z * 1.25) - mix(0.31, 0.26, smooth(0.66, 1.08, y)), y - 0.88, 0.05, 0.21, 0.03);
  const sa = atan2(x, z);
  d = smin(d, min(sk, max(hypot(x * 0.82, z * 1.25) - 0.28, abs(y - 0.9) - 0.2)) + 0.006 * cos(sa * 26), 0.02);
  let lp = box(x, y - 0.74, z - 0.27, 0.125, 0.36, 0.035, 0.02);
  lp = smax(lp, -max(box2(ax - 0.05, modc(y - 0.55, 0.15), 0.035, 0.035), 0.29 - z), 0.008);
  d = min(d, lp);
  d = min(d, discY(x * 0.84, y - 1.1, z * 1.18, 0.315, 0.055, 0.02));
  d = min(d, discZ(x, y - 1.1, z - 0.28, 0.1, 0.05, 0.02));
  // 몸통
  d = smin(d, ell(x, y - 1.36, z, 0.325, 0.36, 0.225), 0.06);
  d = smin(d, ell(ax - 0.13, y - 1.49, z - 0.1, 0.17, 0.14, 0.13), 0.06);
  d = smin(d, sph(ax - 0.37, y - 1.58, z, 0.145), 0.06);
  d = min(d, discZ((ax - 0.42) * 0.9, y - 1.6, z - 0.1, 0.15, 0.05, 0.025));
  d = min(d, torZ(ax - 0.42, y - 1.6, z - 0.155, 0.08, 0.018));
  // 팔과 손
  d = smin(d, cap(ax, y, z, 0.42, 1.55, 0.0, 0.47, 1.22, 0.06, 0.098, 0.09), 0.04);
  d = smin(d, cap(ax, y, z, 0.47, 1.22, 0.06, 0.12, 1.24, 0.34, 0.088, 0.072), 0.03);
  d = min(d, discY(ax - 0.455, y - 1.34, z - 0.04, 0.125, 0.03, 0.015));
  d = smin(d, sph(x - 0.03, y - 1.18, z - 0.37, 0.09), 0.03);
  d = smin(d, sph(x + 0.03, y - 1.33, z - 0.37, 0.088), 0.03);
  // 깃 장식 목걸이
  const nr = hypot(x, z * 1.15);
  d = min(d, discY(x, y - 1.69, z * 1.15, 0.285, 0.04, 0.02));
  const na = atan2(x, z * 1.15);
  d = min(d, sph(nr - 0.29, y - 1.655, modc(na, PI / 15) * 0.29, 0.034));
  d = smin(d, cap(x, y, z, 0, 1.6, 0, 0, 1.84, 0, 0.11), 0.03);
  // 흑요석 날 몽둥이
  let cl = box(x, y - 0.56, z - 0.38, 0.1, 0.52, 0.034, 0.02);
  cl = min(cl, box(ax - 0.108, modc(y - 0.1, 0.13), z - 0.38, 0.032, 0.048, 0.016, 0.004) + (y < 0.08 || y > 1.02 ? 0.1 : 0));
  cl = smax(cl, -max(torZ(x, modc(y - 0.3, 0.26), z - 0.42, 0.055, 0.012), abs(y - 0.55) - 0.4), 0.006);
  d = min(d, cl, cap(x, y, z, 0, 1.0, 0.38, 0, 1.52, 0.38, 0.036), sph(x, y - 1.55, z - 0.38, 0.06));
  // 등판(벽감에 붙음)
  d = smin(d, box(x, y - 0.9, z + 0.2, 0.36, 0.9, 0.07, 0.04), 0.06);
  d += 0.008 * fbm(x * 7, y * 7, z * 7, 3) + 0.035 * max(0, vnoise(x * 6 + 4, y * 6, z * 6) - 0.5);
  return d;
}
// 머리는 목(0,0,0) 기준: 따로 돌아간다
function guardHead(x, y, z) {
  const ax = abs(x);
  let d = box(x, y - 0.17, z - 0.02, 0.185, 0.2, 0.17, 0.1);
  d = smin(d, ell(x, y - 0.05, z - 0.1, 0.15, 0.1, 0.13), 0.06);
  // 고리눈
  d = smax(d, -sph(ax - 0.085, y - 0.2, z - 0.215, 0.066), 0.02);
  d = min(d, torZ(ax - 0.085, y - 0.2, z - 0.185, 0.064, 0.019));
  d = smin(d, cap(ax, y, z, 0.02, 0.265, 0.2, 0.16, 0.3, 0.15, 0.03, 0.022), 0.03);
  // 코, 으르렁대는 입
  d = smin(d, cap(x, y, z, 0, 0.24, 0.185, 0, 0.135, 0.235, 0.024, 0.045), 0.03);
  d = smin(d, sph(ax - 0.042, y - 0.125, z - 0.215, 0.032), 0.02);
  const m2 = box2(x, y - 0.03, 0.105, 0.042, 0.035);
  d = smin(d, hypot(m2, z - 0.2) - 0.022, 0.02);
  d = smax(d, -max(m2, 0.13 - z), 0.012);
  d = min(d, box(modc(x, 0.045), y - 0.052, z - 0.185, 0.016, 0.022, 0.02, 0.006) + (ax > 0.09 ? 0.1 : 0));
  d = min(d, cap(ax, y, z, 0.083, 0.07, 0.205, 0.08, -0.03, 0.21, 0.017, 0.005));
  // 귀고리
  const fr = hypot(y - 0.13, z - 0.02);
  d = min(d, max(fr - 0.085, abs(ax - 0.215) - 0.035));
  d = min(d, hypot(fr - 0.07, ax - 0.25) - 0.018);
  d = min(d, box(ax - 0.215, y + 0.04, z - 0.02, 0.03, 0.1, 0.035, 0.015));
  // 투구와 깃
  d = min(d, box(x, y - 0.37, z - 0.01, 0.215, 0.05, 0.2, 0.03));
  d = min(d, sph(modc(x, 0.062), y - 0.37, z - 0.212, 0.026) + (ax > 0.2 ? 0.1 : 0));
  const oy = y - 0.3,
    th = atan2(x, oy),
    st = 0.27,
    k = clamp(Math.round(th / st), -4, 4),
    t = k * st;
  const u = x * cos(t) - oy * sin(t),
    v = x * sin(t) + oy * cos(t),
    len = 0.5 - abs(k) * 0.024;
  let f = box(u, v - len / 2, z + 0.03, mix(0.028, 0.062, smooth(0.1, 0.42, v)), len / 2, 0.035, 0.022);
  f = smin(f, cap(u, v, z, 0, 0.12, 0.012, 0, len - 0.06, 0.012, 0.011), 0.008);
  d = min(d, f);
  d = min(d, discZ(x, y - 0.46, z - 0.1, 0.085, 0.05, 0.02), torZ(x, y - 0.46, z - 0.15, 0.055, 0.014));
  d += 0.005 * fbm(x * 9 + 2, y * 9, z * 9, 3) + 0.02 * max(0, vnoise(x * 9 + 7, y * 9, z * 9) - 0.5);
  return d;
}

// ------------------------------------------------------------------ 가면 뒤의 태양 원반 (반지름 1)
function sunDisc(x, y, z) {
  const r = hypot(x, y),
    a = atan2(y, x);
  let d = discZ(x, y, z, 0.78, 0.03, 0.01);
  for (const [R, w] of [
    [0.4, 0.014],
    [0.52, 0.01],
    [0.66, 0.01],
    [0.765, 0.02],
  ])
    d = smin(d, torZ(x, y, z - 0.03, R, w), 0.006);
  // 상형 문자 칸
  const n = 20,
    c = Math.round(a / ((2 * PI) / n)),
    la = a - c * ((2 * PI) / n),
    u = la * 0.59,
    v = r - 0.59;
  const id = ((c % n) + n) % n,
    h1 = hash3(id, 1, 9),
    h2 = hash3(id, 2, 9);
  let g = abs(box2(u, v, 0.072, 0.052, 0.02)) - 0.006;
  g = min(
    g,
    h1 < 0.33
      ? abs(hypot(u, v) - 0.024) - 0.006
      : h1 < 0.66
        ? box2(u, abs(v) - 0.018, 0.045, 0.006)
        : min(hypot(abs(u) - 0.026, v) - 0.013, box2(u, v + 0.03, 0.04, 0.005)),
  );
  if (h2 > 0.5) g = min(g, hypot(u - 0.045, v - 0.026) - 0.008);
  d = min(d, max(g, abs(z - 0.03) - 0.014));
  d = min(d, sph(r - 0.46, modc(a, PI / 24) * 0.46, z - 0.03, 0.016));
  // 안쪽 꽃잎
  const pa = modc(a, PI / 8);
  d = min(d, ell(r - 0.28, pa * r, z - 0.03, 0.09, 0.034, 0.018));
  // 햇살: 곧은 살과 물결 살이 번갈아
  const m = 16,
    k = Math.round(a / ((2 * PI) / m)),
    ra = a - k * ((2 * PI) / m);
  if (k & 1) {
    const wv = ra * r - 0.018 * sin((r - 0.78) * 34);
    d = min(d, box(wv, r - 0.89, z, mix(0.05, 0.006, smooth(0.78, 1.0, r)), 0.12, 0.018, 0.004));
  } else {
    const w = mix(0.085, 0.004, smooth(0.78, 1.06, r));
    d = min(d, max(box(ra * r, r - 0.92, z, w, 0.14, 0.022, 0.004), 0.0 - 1));
    d = min(d, cap(r, ra * r, z, 0.79, 0, 0.02, 1.0, 0, 0.012, 0.011, 0.004));
  }
  return d * 0.8;
}

const JOBS = [
  ['stoneFace', stoneFace, [-3.75, -0.45, -0.95, 3.75, 8.35, 2.98], 0.0265, { target: 116000, err: 0.0035, slack: 2.0 }],
  [
    'goldMask',
    goldMask,
    [-3.75, -1.55, -0.55, 3.75, 8.3, 2.95],
    0.021,
    { target: 140000, err: 0.0016, slack: 2.1, mat: goldMat, nEps: 0.5 },
  ],
  ['guardBody', guardBody, [-0.72, -0.04, -0.32, 0.72, 1.92, 0.52], 0.0105, { target: 20000, err: 0.004, aoScale: 0.4, slack: 1.9 }],
  ['guardHead', guardHead, [-0.5, -0.16, -0.26, 0.5, 0.9, 0.34], 0.0068, { target: 20000, err: 0.004, aoScale: 0.25, slack: 1.9 }],
  ['sunDisc', sunDisc, [-1.1, -1.1, -0.06, 1.1, 1.1, 0.08], 0.0075, { target: 46000, err: 0.003, aoScale: 0.12, slack: 2.4 }],
];

if (isMainThread) {
  const only = process.argv[2];
  const self = fileURLToPath(import.meta.url);
  const jobs = JOBS.map((j, i) => i).filter((i) => !only || only.split(',').includes(JOBS[i][0]));
  const res = await Promise.all(
    jobs.map(
      (i) =>
        new Promise((ok, no) => {
          const w = new Worker(self, { workerData: i, resourceLimits: { maxOldGenerationSizeMb: 8192 } });
          w.on('message', ok);
          w.on('error', no);
        }),
    ),
  );
  const out = await pack(res);
  const dir = fileURLToPath(new URL('../../assets/', import.meta.url));
  mkdirSync(dir, { recursive: true });
  const file = dir + (only ? `sculpt-${only}.bin` : 'sculpt.bin');
  writeFileSync(file, out);
  console.log(file, (out.length / 1024).toFixed(0) + ' KB');
} else {
  const [name, sdf, bounds, h, opt] = JOBS[workerData];
  parentPort.postMessage(await build(name, sdf, bounds, h, opt));
}
