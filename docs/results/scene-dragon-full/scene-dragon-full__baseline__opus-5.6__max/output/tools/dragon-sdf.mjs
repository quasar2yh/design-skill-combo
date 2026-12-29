// 용의 조각. 모든 좌표는 휴식 자세(rig.js) 기준. 좌우 대칭이라 |x|만 쓴다.
import { sampleBody, makeSampler, LEGS, WING, HEAD_Z } from '../src/dragon/rig.js';
import { clamp, mix, smoothstep, smin, smax, ellipsoid, muscle, roundCone, loft, vnoise } from './sdf-lib.mjs';

const tb = new Float64Array(5);

// 배비늘 좌표: 몸 굵기에 비례해 간격이 줄어든다
const V_TABLE = [];
{
  let v = 0; const t = new Float64Array(5);
  for (let z = -21.4; z <= 13.4; z += 0.05) { V_TABLE.push(v); sampleBody(z, t); v += 0.05 / (0.3 * Math.max(0.08, (t[1] + t[3]) * 0.5) + 0.05); }
}
export function vCoord(z) { const f = clamp((z + 21.4) / 0.05, 0, V_TABLE.length - 1.001), i = Math.floor(f); return mix(V_TABLE[i], V_TABLE[i + 1], f - i); }

function toes(d, x, y, z, base, angles, len, r, back) {
  for (const a of angles) {
    const c = Math.cos(a), s = Math.sin(a);
    const m = [base[0] + s * len * 0.5, base[1] + 0.13, base[2] + c * len * 0.5];
    const e = [base[0] + s * len, base[1] - 0.05, base[2] + c * len];
    d = smin(d, roundCone(x, y, z, [base[0] + s * 0.06, base[1] + 0.1, base[2] + c * 0.06], m, r * 1.12, r), 0.09);
    d = smin(d, roundCone(x, y, z, m, e, r * 1.02, r * 0.78), 0.03);
  }
  if (back) {
    const e = [base[0] - 0.12, base[1] - 0.05, base[2] - len * 0.62];
    d = smin(d, roundCone(x, y, z, [base[0], base[1] + 0.12, base[2] - 0.05], e, r * 0.95, r * 0.7), 0.08);
  }
  return d;
}

export const TOE_ANGLES = { front: [-0.42, 0.02, 0.5], hind: [-0.38, 0.0, 0.4] };
export const TOE_LEN = { front: 0.78, hind: 0.9 };
export const TOE_R = { front: 0.165, hind: 0.185 };

export function torsoOnly(x, y, z) {
  x = Math.abs(x);
  let d = loft(x, y, z, sampleBody, tb, -21.3, 13.2);
  const r = (tb[1] + tb[2]) * 0.5;
  // 등은 좁은 능선
  d -= 0.05 * r * Math.exp(-(x * x) / (0.035 * r * r + 0.002)) * smoothstep(0.1, 0.9, y / (r + 0.01));
  // 배비늘(가로 판)
  if (d < 0.5 && d > -0.5) {
    const rb = (tb[1] + tb[3]) * 0.5;
    const ang = Math.atan2(x, -(y - tb[0]));
    const m = smoothstep(1.0, 0.74, ang) * smoothstep(-19.5, -14, z);
    if (m > 0) {
      const f = vCoord(z) + 0.18 * ang * ang, s = f - Math.floor(f);
      d -= m * rb * (0.06 * (1 - s) * smoothstep(0.0, 0.12, s) - 0.012);
    }
  }
  return d;
}

export function limbsOnly(x, y, z) {
  x = Math.abs(x);
  const F = LEGS.front, H = LEGS.hind;
  // 앞다리
  let d = roundCone(x, y, z, F.hip, F.knee, 0.54, 0.38);
  d = smin(d, muscle(x, y, z, [1.12, -0.15, 3.0], [1.74, -1.9, 2.2], 0.7), 0.25);
  d = smin(d, roundCone(x, y, z, F.knee, F.ankle, 0.38, 0.24), 0.12);
  d = smin(d, muscle(x, y, z, [1.76, -1.95, 2.15], [1.64, -3.05, 2.65], 0.45), 0.15);
  d = smin(d, roundCone(x, y, z, F.ankle, F.toe, 0.25, 0.25), 0.1);
  d = toes(d, x, y, z, F.toe, TOE_ANGLES.front, TOE_LEN.front, TOE_R.front, true);
  // 뒷다리
  let e = roundCone(x, y, z, H.hip, H.knee, 0.7, 0.43);
  e = smin(e, muscle(x, y, z, [0.95, 0.2, -3.8], [1.74, -1.72, -2.42], 0.93), 0.25);
  e = smin(e, roundCone(x, y, z, H.knee, H.ankle, 0.43, 0.24), 0.12);
  e = smin(e, muscle(x, y, z, [1.76, -1.6, -2.5], [1.6, -2.75, -3.55], 0.5), 0.15);
  e = smin(e, roundCone(x, y, z, H.ankle, H.toe, 0.25, 0.27), 0.1);
  e = toes(e, x, y, z, H.toe, TOE_ANGLES.hind, TOE_LEN.hind, TOE_R.hind, true);
  return Math.min(d, e);
}

export function armOnly(x, y, z) {
  x = Math.abs(x);
  const { root, elbow, wrist } = WING;
  let d = roundCone(x, y, z, root, elbow, 0.42, 0.25);
  d = smin(d, muscle(x, y, z, [0.7, 0.85, 2.45], [3.1, 1.75, 1.2], 0.52), 0.25);
  d = smin(d, roundCone(x, y, z, elbow, wrist, 0.25, 0.15), 0.1);
  d = smin(d, muscle(x, y, z, [3.95, 1.95, 0.9], [6.3, 2.12, 2.6], 0.29), 0.12);
  d = smin(d, ellipsoid(x, y, z, wrist[0], wrist[1], wrist[2], 0.24, 0.2, 0.24), 0.1);
  return d;
}

export function body(x, y, z) {
  const ax = Math.abs(x);
  let d = torsoOnly(ax, y, z);
  // 근육: 가슴, 어깨, 견갑, 엉덩이
  if (z > -6 && z < 6) {
    d = smin(d, ellipsoid(ax, y, z, 0.62, -1.15, 3.1, 0.75, 0.75, 1.25), 0.35);
    d = smin(d, ellipsoid(ax, y, z, 0.8, 0.75, 2.3, 0.62, 0.68, 1.35), 0.35);
    d = smin(d, ellipsoid(ax, y, z, 0.72, 0.35, -3.6, 0.62, 0.75, 1.35), 0.3);
    // 갈비뼈 결
    const rib = smoothstep(-1.0, 0.3, z) * smoothstep(3.0, 1.6, z) * smoothstep(0.55, 0.95, ax) * smoothstep(1.2, 0.4, Math.abs(y + 0.3));
    d += 0.03 * rib * (0.5 + 0.5 * Math.cos((z + y * 0.35) * 9.0));
    d = smin(d, limbsOnly(ax, y, z), 0.32);
    d = smin(d, armOnly(ax, y, z), 0.3);
  } else if (ax > 2 && z > -2) {
    d = Math.min(d, armOnly(ax, y, z));
  }
  // 목 힘줄
  const nk = smoothstep(3.8, 5.5, z) * smoothstep(12.4, 11.0, z);
  if (nk > 0) {
    const ang = Math.atan2(ax, y);
    d -= nk * 0.035 * (Math.exp(-Math.pow((ang - 1.05) / 0.22, 2)) + 0.8 * Math.exp(-Math.pow((ang - 2.05) / 0.2, 2)));
  }
  return d;
}

// ---------------- 머리(지역 좌표: 목 관절이 원점, +Z 주둥이) ----------------
const UPPER = makeSampler([
  [-0.7, 0.02, 0.5, 0.56, 0.5],
  [-0.2, 0.04, 0.6, 0.66, 0.5],
  [0.25, 0.06, 0.69, 0.74, 0.44],
  [0.7, 0.08, 0.69, 0.76, 0.32],
  [1.1, 0.1, 0.61, 0.69, 0.24],
  [1.5, 0.11, 0.49, 0.53, 0.21],
  [1.9, 0.12, 0.42, 0.42, 0.2],
  [2.3, 0.12, 0.385, 0.385, 0.19],
  [2.7, 0.12, 0.37, 0.39, 0.19],
  [3.0, 0.11, 0.345, 0.36, 0.2],
  [3.25, 0.07, 0.26, 0.27, 0.2],
  [3.4, 0.03, 0.15, 0.16, 0.14],
  [3.47, 0.01, 0.03, 0.03, 0.03],
]);
const LOWER = makeSampler([
  [0.0, -0.34, 0.46, 0.25, 0.34],
  [0.45, -0.36, 0.55, 0.28, 0.41],
  [1.0, -0.32, 0.47, 0.25, 0.31],
  [1.6, -0.28, 0.375, 0.22, 0.235],
  [2.2, -0.25, 0.32, 0.2, 0.2],
  [2.75, -0.235, 0.29, 0.19, 0.2],
  [3.05, -0.22, 0.22, 0.17, 0.18],
  [3.22, -0.2, 0.1, 0.1, 0.1],
]);
export const EYE = { c: [0.5, 0.395, 1.17], r: 0.2 };
const th = new Float64Array(5);

// 아몬드 모양 눈 틈(안쪽이 음수). 앞쪽 끝이 낮아 매서운 인상
function eyeSlit(y, z) {
  const dz = z - (EYE.c[2] + 0.02), dy = y - EYE.c[1];
  const ca = 0.966, sa = 0.259, u = dz * ca - dy * sa, v = dy * ca + dz * sa;
  const a = 0.185, up = 0.075, lo = 0.095;
  const Ru = (a * a + up * up) / (2 * up), Rl = (a * a + lo * lo) / (2 * lo);
  return Math.max(Math.hypot(u, v + Ru - up) - Ru, Math.hypot(u, v - Rl + lo) - Rl);
}

export function headUpper(x, y, z) {
  x = Math.abs(x);
  let d = loft(x, y, z, UPPER, th, -0.7, 3.47, 2.5);
  // 콧등의 쌍능선과 가운데 능선
  d = smin(d, roundCone(x, y, z, [0.2, 0.55, 1.6], [0.19, 0.45, 2.85], 0.07, 0.06), 0.1);
  d = smin(d, roundCone(x, y, z, [0, 0.66, 1.2], [0, 0.49, 2.6], 0.07, 0.04), 0.1);
  // 눈 위 뼈: 콧등에서 시작해 눈을 덮고 뿔 밑동으로 이어진다
  let brow = roundCone(x, y, z, [0.28, 0.5, 2.0], [0.48, 0.63, 1.5], 0.05, 0.1);
  brow = smin(brow, roundCone(x, y, z, [0.48, 0.63, 1.5], [0.62, 0.72, 1.05], 0.1, 0.135), 0.08);
  brow = smin(brow, roundCone(x, y, z, [0.62, 0.72, 1.05], [0.62, 0.8, 0.5], 0.135, 0.17), 0.1);
  brow = smin(brow, roundCone(x, y, z, [0.62, 0.8, 0.5], [0.46, 0.82, 0.05], 0.17, 0.23), 0.1);
  d = smin(d, brow, 0.2);
  // 광대
  let zyg = roundCone(x, y, z, [0.38, 0.17, 2.05], [0.63, 0.13, 1.3], 0.06, 0.12);
  zyg = smin(zyg, roundCone(x, y, z, [0.63, 0.13, 1.3], [0.79, 0.04, 0.5], 0.12, 0.2), 0.1);
  d = smin(d, zyg, 0.18);
  // 턱 근육
  d = smin(d, ellipsoid(x, y, z, 0.62, -0.16, 0.42, 0.28, 0.45, 0.45), 0.2);
  // 두개골 뒤 테두리(투구처럼 목을 덮는다)
  let rim = roundCone(x, y, z, [0.2, 0.78, -0.05], [0.68, 0.56, -0.12], 0.15, 0.14);
  rim = smin(rim, roundCone(x, y, z, [0.68, 0.56, -0.12], [0.86, 0.06, -0.05], 0.14, 0.13), 0.1);
  rim = smin(rim, roundCone(x, y, z, [0.86, 0.06, -0.05], [0.7, -0.42, 0.1], 0.13, 0.11), 0.1);
  d = smin(d, rim, 0.2);
  // 눈구멍 골
  d = smax(d, -ellipsoid(x, y, z, 0.7, 0.41, 1.25, 0.17, 0.16, 0.36), 0.12);
  d = smax(d, -ellipsoid(x, y, z, EYE.c[0], EYE.c[1], EYE.c[2], 0.215, 0.21, 0.215), 0.03);
  // 눈꺼풀: 안구를 감싼 껍질에 아몬드 틈
  if (x > 0.3) {
    const sp = Math.sqrt((x - EYE.c[0]) ** 2 + (y - EYE.c[1]) ** 2 + (z - EYE.c[2]) ** 2);
    let lid = smax(sp - 0.246, -eyeSlit(y, z), 0.03);
    d = smin(d, lid, 0.07);
    // 눈꺼풀 주름
    d += 0.012 * Math.exp(-Math.pow((sp - 0.262) / 0.012, 2)) * smoothstep(0.5, 0.6, x);
  }
  // 콧구멍
  d = smin(d, ellipsoid(x, y, z, 0.225, 0.37, 2.98, 0.16, 0.13, 0.25), 0.1);
  d = smax(d, -muscle(x, y, z, [0.41, 0.45, 2.86], [0.27, 0.36, 3.2], 0.06), 0.05);
  // 주둥이 옆 골
  d = smax(d, -muscle(x, y, z, [0.52, 0.32, 1.75], [0.43, 0.28, 2.72], 0.09), 0.16);
  // 윗입술과 부리
  let lip = roundCone(x, y, z, [0.64, -0.14, 0.85], [0.47, -0.06, 1.6], 0.09, 0.08);
  lip = smin(lip, roundCone(x, y, z, [0.47, -0.06, 1.6], [0.385, -0.02, 2.35], 0.08, 0.075), 0.05);
  lip = smin(lip, roundCone(x, y, z, [0.385, -0.02, 2.35], [0.33, -0.07, 2.95], 0.075, 0.085), 0.05);
  lip = smin(lip, roundCone(x, y, z, [0.33, -0.07, 2.95], [0.1, -0.09, 3.3], 0.085, 0.11), 0.06);
  d = smin(d, lip, 0.08);
  d = smin(d, ellipsoid(x, y, z, 0, -0.04, 3.3, 0.17, 0.25, 0.17), 0.12);
  // 표면 결
  d -= 0.014 * (vnoise(x * 7 + 3.1, y * 7, z * 5 + 1.7) - 0.5);
  return d;
}

export function headLower(x, y, z) {
  x = Math.abs(x);
  let d = loft(x, y, z, LOWER, th, 0.0, 3.22, 2.3);
  d = smin(d, ellipsoid(x, y, z, 0, -0.32, 2.88, 0.21, 0.2, 0.26), 0.1);
  d = smin(d, ellipsoid(x, y, z, 0.42, -0.45, 0.42, 0.22, 0.32, 0.42), 0.15);
  let r = roundCone(x, y, z, [0.55, -0.46, 0.5], [0.34, -0.36, 1.9], 0.085, 0.055);
  r = smin(r, roundCone(x, y, z, [0.34, -0.36, 1.9], [0.24, -0.33, 2.85], 0.055, 0.055), 0.05);
  d = smin(d, r, 0.08);
  // 입 안: 파낸 바닥과 혀
  d = smax(d, -ellipsoid(x, y, z, 0, 0.0, 2.0, 0.21, 0.17, 1.0), 0.04);
  d = smin(d, ellipsoid(x, y, z, 0, -0.13, 1.85, 0.12, 0.05, 0.85), 0.03);
  d -= 0.012 * (vnoise(x * 7 + 9.1, y * 7, z * 6) - 0.5);
  return d;
}

export function head(x, y, z) { return Math.min(headUpper(x, y, z), headLower(x, y, z)); }

// 전체(주변광 차폐 계산용)
export function whole(x, y, z) {
  let d = body(x, y, z);
  if (z > HEAD_Z - 1.5) d = Math.min(d, head(x, y, z - HEAD_Z));
  return d;
}
