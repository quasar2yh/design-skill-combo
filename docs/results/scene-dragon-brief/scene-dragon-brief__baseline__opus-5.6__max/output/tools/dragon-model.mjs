// 용의 살(SDF 조형): 몸통/목/꼬리 로프트 + 근육 + 다리 + 날개 팔 + 머리/턱
import { sphere, roundCone, ellipsoid, table, clamp, mix, smooth, smin, Model } from './sdf.mjs';
import { BONES, BONE, AXIAL_CHAIN, REST, fingerJoints } from '../src/dragon/skeleton.js';

const D = Math.PI / 180;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);

// ------------------------------------------------ 뼈 가중치 함수
const axial = AXIAL_CHAIN.map((b) => {
  const B = BONES[b];
  return { b, z0: Math.min(B.head[2], B.tail[2]), z1: Math.max(B.head[2], B.tail[2]) };
});
export function axialWeights(p) {
  const z = p[2];
  let i = axial.findIndex((s) => z < s.z1);
  if (i < 0) i = axial.length - 1;
  const s = axial[i], f = clamp((z - s.z0) / (s.z1 - s.z0), 0, 1);
  if (f < 0.5) return i > 0 ? [[axial[i - 1].b, 0.5 - f], [s.b, 0.5 + f]] : [[s.b, 1]];
  return i < axial.length - 1 ? [[s.b, 1.5 - f], [axial[i + 1].b, f - 0.5]] : [[s.b, 1]];
}
function chainWeights(bones, blend) {
  const segs = bones.map((n) => ({ b: BONE[n], a: BONES[BONE[n]].head, e: BONES[BONE[n]].tail }));
  return (p) => {
    let best = 0, bd = 1e9, bt = 0;
    segs.forEach((s, i) => {
      const d = sub(s.e, s.a), q = sub(p, s.a), L2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2;
      const t = clamp((q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / L2, 0, 1);
      const c = [q[0] - d[0] * t, q[1] - d[1] * t, q[2] - d[2] * t], dd = len(c);
      if (dd < bd - 1e-5) { bd = dd; best = i; bt = t; }
    });
    const s = segs[best], L = len(sub(s.e, s.a));
    const dA = bt * L, dB = (1 - bt) * L;
    if (dA < blend && best > 0) { const w = 0.5 + 0.5 * (dA / blend); return [[s.b, w], [segs[best - 1].b, 1 - w]]; }
    if (dB < blend && best < segs.length - 1) { const w = 0.5 + 0.5 * (dB / blend); return [[s.b, w], [segs[best + 1].b, 1 - w]]; }
    return [[s.b, 1]];
  };
}
const one = (n) => { const b = BONE[n]; return () => [[b, 1]]; };
const armW = chainWeights(['armL0', 'armL1', 'armL2', 'armL3'], 0.5);
const legW = chainWeights(['legL0', 'legL1', 'legL2', 'legL3'], 0.55);
const wingW = chainWeights(['wingL0', 'wingL1'], 0.9);

// ------------------------------------------------ 몸통 로프트
//        z      y중심  반폭   위     아래
const LOFT = table([
  [-23.3, 5.50, 0.04, 0.05, 0.04],
  [-22.0, 5.50, 0.085, 0.10, 0.09],
  [-20.0, 5.50, 0.16, 0.18, 0.16],
  [-17.0, 5.50, 0.28, 0.31, 0.28],
  [-14.0, 5.50, 0.42, 0.46, 0.42],
  [-11.0, 5.50, 0.58, 0.65, 0.60],
  [-8.5, 5.50, 0.76, 0.84, 0.82],
  [-6.5, 5.50, 0.96, 1.00, 1.05],
  [-4.8, 5.55, 1.16, 1.10, 1.28],
  [-3.2, 5.62, 1.30, 1.16, 1.36],
  [-1.4, 5.75, 1.18, 1.14, 1.38],
  [0.4, 5.90, 1.40, 1.28, 1.95],
  [2.0, 5.98, 1.66, 1.42, 2.55],
  [3.2, 6.05, 1.58, 1.42, 2.42],
  [4.3, 6.18, 1.25, 1.24, 1.68],
  [5.4, 6.30, 1.02, 1.08, 1.24],
  [7.0, 6.45, 0.88, 0.96, 1.00],
  [9.0, 6.62, 0.77, 0.86, 0.85],
  [11.0, 6.78, 0.69, 0.78, 0.74],
  [12.6, 6.90, 0.64, 0.72, 0.67],
  [13.6, 6.97, 0.66, 0.70, 0.67],
  [14.6, 7.02, 0.62, 0.62, 0.62],
]);
export const loftAt = (z) => { const r = LOFT(z); return { yc: r[0], w: r[1], top: r[2], bot: r[3] }; };

function loftSdf(x, y, z) {
  const zc = clamp(z, -23.3, 14.6);
  const r = LOFT(zc);
  const yc = r[0], w0 = r[1], top = r[2], bot = r[3];
  const qy = y - yc;
  const ny = qy > 0 ? qy / top : -qy / bot;
  // 등은 능선처럼 좁아지고 배는 용골처럼 살짝 모인다
  const w = w0 * (qy > 0 ? 1 - 0.16 * Math.min(ny, 1) : 1 - 0.10 * Math.min(ny, 1));
  const nx = x / w;
  const e = 2.15;
  const rho = Math.pow(Math.pow(nx, e) + Math.pow(ny, e), 1 / e);
  const q = Math.hypot(x, qy);
  let d = rho < 1e-4 ? -Math.min(w0, top, bot) : q * (1 - 1 / rho);
  const dz = Math.abs(z - zc);
  if (dz > 0) d = d > 0 ? Math.hypot(d, dz) : dz;
  return d;
}

const P = [];
const add = (d, k, w, tag) => P.push({ d, k, w, op: 'add', tag });
const cut = (d, k, tag) => P.push({ d, k, w: null, op: 'sub', tag });

add(loftSdf, 0, axialWeights, 'axis');

// 목 근육 다발과 목덜미
add(roundCone([0.86, 5.75, 4.6], [0.50, 6.40, 9.2], 0.50, 0.28), 0.22, axialWeights);
add(roundCone([0.50, 6.40, 9.2], [0.40, 6.72, 13.3], 0.28, 0.24), 0.18, axialWeights);
add(roundCone([0.62, 7.05, 3.6], [0.30, 7.28, 8.6], 0.42, 0.24), 0.24, axialWeights);
add(roundCone([0.30, 7.28, 8.6], [0.26, 7.42, 13.2], 0.24, 0.20), 0.18, axialWeights);
add(roundCone([0.0, 5.05, 5.2], [0.0, 5.92, 9.0], 0.55, 0.30), 0.30, axialWeights);

// 가슴, 용골, 견갑
add(ellipsoid([0.78, 4.35, 2.85], [0.80, 1.02, 1.35], [0.25, 0, -0.15]), 0.30, axialWeights);
add(roundCone([0, 3.95, 3.35], [0, 4.05, 1.0], 0.55, 0.40), 0.55, axialWeights);
add(ellipsoid([1.22, 6.15, 2.35], [0.52, 1.05, 0.95], [0.15, 0, -0.2]), 0.28, axialWeights);
add(ellipsoid([1.10, 5.55, 0.4], [0.45, 0.85, 1.30], [0.1, 0, 0.12]), 0.35, axialWeights);
// 등 근육
add(roundCone([0.50, 6.95, 1.6], [0.45, 6.62, -3.0], 0.42, 0.34), 0.32, axialWeights);
// 꼬리 뿌리 근육
add(roundCone([0.70, 5.45, -4.6], [0.42, 5.45, -9.5], 0.62, 0.32), 0.35, axialWeights);

// 날개 어깨와 팔
add(ellipsoid([1.02, 6.82, 2.05], [0.95, 0.60, 1.12], [0, 0, 0.12]), 0.38, axialWeights);
{
  const W = REST.wing, sh = W.shoulder, el = W.elbow, wr = W.wrist;
  add(roundCone(sh, el, 0.60, 0.35), 0.42, wingW);
  add(ellipsoid([3.0, 7.22, 1.42], [1.35, 0.44, 0.50], [0, 22 * D, 6 * D]), 0.30, wingW);
  add(ellipsoid([3.2, 7.05, 1.05], [1.25, 0.34, 0.44], [0, 22 * D, 6 * D]), 0.26, wingW);
  add(sphere([6.12, 7.42, 0.12], 0.42), 0.22, wingW);
  add(roundCone(el, wr, 0.36, 0.23), 0.20, wingW);
  add(ellipsoid([7.9, 7.50, 1.18], [1.65, 0.36, 0.40], [0, -26 * D, 0]), 0.28, wingW);
  add(ellipsoid([12.25, 7.45, 3.35], [0.46, 0.34, 0.42]), 0.20, wingW);
  add(roundCone([0.6, 6.95, 0.0], [2.7, 7.12, 1.25], 0.48, 0.34), 0.40, axialWeights);
}

// 앞다리
{
  const J = REST.arm.joints;
  add(ellipsoid([1.46, 5.20, 2.95], [0.74, 1.22, 1.08], [0.1, 0, -0.12]), 0.30, armW);
  add(roundCone(J[0], J[1], 0.90, 0.46), 0.30, armW);
  add(ellipsoid([1.88, 4.20, 2.98], [0.46, 0.92, 0.48], [0.42, 0, 0]), 0.13, armW);
  add(ellipsoid([1.84, 4.05, 1.92], [0.47, 1.00, 0.52], [0.50, 0, 0]), 0.13, armW);
  add(sphere([1.98, 3.06, 1.80], 0.34), 0.18, armW);
  add(roundCone(J[1], J[2], 0.46, 0.27), 0.16, armW);
  add(ellipsoid([2.03, 2.50, 2.42], [0.50, 0.82, 0.52], [-0.38, 0, 0]), 0.15, armW);
  add(roundCone([1.80, 2.9, 1.75], [1.84, 1.3, 2.62], 0.24, 0.12), 0.10, armW);
  add(roundCone(J[2], J[3], 0.27, 0.32), 0.16, armW);
  add(ellipsoid([1.95, 0.36, 3.62], [0.46, 0.28, 0.48]), 0.16, armW);
}
// 뒷다리
{
  const J = REST.leg.joints;
  add(ellipsoid([1.02, 5.35, -3.65], [0.80, 1.10, 1.35], [0.2, 0, -0.1]), 0.35, axialWeights);
  add(roundCone([1.34, 4.9, -3.2], [2.00, 3.42, -2.05], 1.12, 0.60), 0.32, legW);
  add(ellipsoid([1.80, 4.30, -2.22], [0.62, 1.14, 0.66], [-0.72, 0, 0.18]), 0.16, legW);
  add(ellipsoid([1.70, 4.05, -3.40], [0.62, 1.24, 0.70], [-0.55, 0, 0.18]), 0.18, legW);
  add(sphere([2.06, 3.18, -1.78], 0.46), 0.18, legW);
  add(roundCone(J[1], J[2], 0.54, 0.26), 0.16, legW);
  add(ellipsoid([2.07, 2.74, -2.92], [0.50, 0.50, 1.00], [-0.65, 0, 0]), 0.16, legW);
  add(roundCone([2.05, 1.75, -4.18], [2.05, 0.62, -3.55], 0.24, 0.26), 0.14, legW);
  add(roundCone(J[2], J[3], 0.26, 0.32), 0.16, legW);
  add(ellipsoid([2.05, 0.35, -3.15], [0.48, 0.29, 0.58]), 0.16, legW);
}
// 발가락. 발톱은 make-dragon.mjs 에서 단단한 부품으로 붙인다.
export const CLAWS = [];
function toes(root, dirs, w, bone, s) {
  for (const [deg, L, back] of dirs) {
    const a = deg * D, dx = Math.sin(a), dz = Math.cos(a) * (back ? -1 : 1);
    const at = (t, y, o = 0) => [root[0] + dx * (L * t + 0.18) + o, y, root[2] + dz * (L * t + 0.18)];
    const p0 = at(0, 0.36 * s), p1 = at(0.50, 0.44 * s), p2 = at(1.0, 0.20 * s);
    add(roundCone(p0, p1, 0.20 * s, 0.185 * s), 0.10, w);
    add(sphere(p1, 0.205 * s), 0.05, w);
    add(roundCone(p1, p2, 0.175 * s, 0.135 * s), 0.05, w);
    CLAWS.push({ at: p2, dir: [dx, -0.10, dz], len: 0.72 * s * (back ? 0.7 : 1), r: 0.125 * s, bone });
  }
}
toes([1.95, 0, 3.55], [[-24, 0.86], [2, 1.0], [27, 0.86], [38, 0.42, true]], armW, 'armL3', 1.16);
toes([2.05, 0, -3.15], [[-22, 0.96], [2, 1.12], [25, 0.96], [18, 0.62, true]], legW, 'legL3', 1.22);

// ------------------------------------------------ 머리 (머리 로컬 좌표 → 월드: +HB)
export const HB = REST.headBase;
const h3 = (p) => [p[0] + HB[0], p[1] + HB[1], p[2] + HB[2]];
const headW = one('head'), jawW = one('jaw');

// 사다리꼴 둥근 상자 단면 로프트: z → 위y, 아래y, 위폭, 아래폭, 모서리반경
function boxLoft(tbl, z0, z1) {
  const T = table(tbl);
  return (X, Y, Z) => {
    const x = X - HB[0], y = Y - HB[1], z = Z - HB[2];
    const zc = clamp(z, z0, z1), r = T(zc);
    const top = r[0], bot = r[1], wt = r[2], wb = r[3], rad = r[4];
    const mid = (top + bot) / 2, hh = (top - bot) / 2;
    const w = mix(wb, wt, clamp((y - bot) / (top - bot), 0, 1));
    const rr = Math.min(rad, hh * 0.98, w * 0.98);
    const qx = Math.abs(x) - (w - rr), qy = Math.abs(y - mid) - (hh - rr);
    const d2 = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rr;
    const dz = Math.abs(z - zc);
    return dz > 0 ? (d2 > 0 ? Math.hypot(d2, dz) : Math.max(d2, dz)) : d2;
  };
}
const SKULL = [
  // z     top    bot    wTop   wBot   rad
  [-0.35, 0.50, -0.50, 0.42, 0.58, 0.40],
  [0.15, 0.78, -0.54, 0.52, 0.84, 0.38],
  [0.70, 0.97, -0.44, 0.56, 0.97, 0.30],
  [1.25, 1.00, -0.27, 0.52, 0.91, 0.24],
  [1.80, 0.89, -0.17, 0.42, 0.76, 0.20],
  [2.30, 0.68, -0.12, 0.31, 0.60, 0.16],
  [2.80, 0.53, -0.10, 0.25, 0.49, 0.14],
  [3.30, 0.47, -0.12, 0.23, 0.43, 0.13],
  [3.70, 0.46, -0.17, 0.23, 0.41, 0.14],
  [4.00, 0.34, -0.23, 0.18, 0.33, 0.13],
  [4.24, 0.10, -0.31, 0.10, 0.19, 0.09],
  [4.36, -0.10, -0.38, 0.05, 0.09, 0.05],
];
const EYE = [0.588, 0.548, 1.735];
export const EYE_WORLD = h3(EYE);
export const EYE_R = 0.205;
const Hd = [];
const hadd = (d, k) => Hd.push({ d, k, w: headW, op: 'add', tag: 'head' });
const hcut = (d, k) => Hd.push({ d, k, w: headW, op: 'sub', tag: 'head' });
// 점 목록을 따라 반지름이 변하는 능선. 끝은 표면 아래로 가라앉혀 자연스럽게 사라지게 한다
const ridge = (pts, k) => { for (let i = 0; i < pts.length - 1; i++) hadd(roundCone(h3(pts[i].slice(0, 3)), h3(pts[i + 1].slice(0, 3)), pts[i][3], pts[i + 1][3]), k); };
hadd(boxLoft(SKULL, -0.35, 4.36), 0.30);
// 정수리~콧등 중앙 능선
ridge([[0, 0.86, 0.55, 0.13], [0, 0.96, 1.25, 0.12], [0, 0.76, 2.05, 0.09], [0, 0.49, 2.95, 0.07], [0, 0.42, 3.75, 0.08]], 0.16);
// 눈썹뼈: 눈 위로 처마처럼 튀어나온다
ridge([[0.60, 0.90, 0.55, 0.16], [0.68, 0.98, 1.10, 0.155], [0.655, 0.925, 1.62, 0.135], [0.555, 0.775, 2.08, 0.095], [0.40, 0.560, 2.62, 0.055], [0.27, 0.42, 3.15, 0.03]], 0.13);
hadd(ellipsoid(h3([0.665, 0.835, 1.66]), [0.17, 0.055, 0.40], [0.26, 0.20, -0.30]), 0.07);
// 눈구멍
hcut(ellipsoid(h3([0.79, 0.555, 1.75]), [0.25, 0.195, 0.31], [0.16, 0.10, 0]), 0.10);
// 광대 능선
ridge([[0.44, 0.16, 2.85, 0.04], [0.57, 0.225, 2.32, 0.085], [0.735, 0.275, 1.88, 0.105], [0.875, 0.300, 1.36, 0.135], [0.955, 0.16, 0.72, 0.19], [0.86, 0.10, 0.18, 0.17]], 0.15);
// 관자놀이, 뺨, 코 옆 홈
hcut(ellipsoid(h3([0.97, 0.60, 0.92]), [0.16, 0.14, 0.27], [0.22, 0, 0]), 0.13);
hcut(ellipsoid(h3([0.88, 0.02, 1.52]), [0.12, 0.10, 0.34], [-0.10, -0.22, 0]), 0.12);
hcut(ellipsoid(h3([0.55, 0.235, 3.02]), [0.13, 0.075, 0.42], [0.10, -0.12, 0]), 0.14);
hcut(ellipsoid(h3([0.20, 0.60, 3.05]), [0.09, 0.09, 0.50], [0.06, 0, 0]), 0.12);
hcut(ellipsoid(h3([0.27, 0.90, 1.75]), [0.12, 0.10, 0.60], [0.34, 0, 0]), 0.14);
// 윗입술 말림
ridge([[0.24, -0.22, 4.02, 0.045], [0.355, -0.135, 3.55, 0.065], [0.44, -0.055, 2.85, 0.058], [0.62, -0.055, 2.05, 0.066], [0.80, -0.145, 1.35, 0.075], [0.90, -0.27, 0.85, 0.07]], 0.12);
// 콧방울과 찢어진 콧구멍
hadd(ellipsoid(h3([0.265, 0.335, 3.74]), [0.135, 0.155, 0.33], [0.20, 0.22, 0]), 0.13);
hcut(ellipsoid(h3([0.385, 0.335, 3.90]), [0.075, 0.052, 0.155], [0.55, 0.42, 0.35]), 0.045);
hcut(ellipsoid(h3([0.375, 0.41, 3.74]), [0.045, 0.030, 0.13], [0.30, 0.35, 0.3]), 0.04);
// 턱 근육
hadd(ellipsoid(h3([0.82, -0.10, 0.58]), [0.25, 0.44, 0.50], [0.18, 0, 0]), 0.18);
// 뿔 뿌리를 감싸는 살
ridge([[0.40, 0.86, 0.78, 0.24], [0.49, 1.05, 0.22, 0.285]], 0.18);
ridge([[0.80, 0.46, 0.50, 0.17], [0.92, 0.56, 0.08, 0.165]], 0.14);
ridge([[0.90, 0.00, 0.40, 0.15], [1.00, 0.00, 0.06, 0.13]], 0.14);
ridge([[0.62, 0.86, 0.70, 0.13], [0.74, 0.97, 0.34, 0.12]], 0.10);
// 입천장
hcut(ellipsoid(h3([0, -0.42, 2.6]), [0.36, 0.30, 1.50]), 0.10);

// 아래턱 (별도 메시)
const JAW = [
  // z     top    bot    wTop   wBot   rad
  [0.35, -0.34, -0.86, 0.80, 0.56, 0.20],
  [0.90, -0.33, -0.93, 0.84, 0.52, 0.20],
  [1.60, -0.25, -0.78, 0.72, 0.42, 0.17],
  [2.35, -0.19, -0.61, 0.53, 0.30, 0.14],
  [3.10, -0.19, -0.53, 0.405, 0.23, 0.12],
  [3.65, -0.23, -0.55, 0.335, 0.20, 0.12],
  [3.98, -0.30, -0.52, 0.22, 0.13, 0.09],
  [4.10, -0.35, -0.47, 0.12, 0.08, 0.05],
];
const Jw = [];
const jadd = (d, k) => Jw.push({ d, k, w: jawW, op: 'add', tag: 'jaw' });
const jcut = (d, k) => Jw.push({ d, k, w: jawW, op: 'sub', tag: 'jaw' });
const jridge = (pts, k) => { for (let i = 0; i < pts.length - 1; i++) jadd(roundCone(h3(pts[i].slice(0, 3)), h3(pts[i + 1].slice(0, 3)), pts[i][3], pts[i + 1][3]), k); };
jadd(boxLoft(JAW, 0.35, 4.10), 0);
jridge([[0.24, -0.33, 3.92, 0.04], [0.335, -0.285, 3.45, 0.055], [0.43, -0.255, 2.75, 0.052], [0.60, -0.275, 1.95, 0.060], [0.76, -0.36, 1.25, 0.065], [0.82, -0.44, 0.7, 0.05]], 0.10);
jadd(ellipsoid(h3([0, -0.53, 3.66]), [0.17, 0.12, 0.30], [0.12, 0, 0]), 0.12);
jridge([[0.24, -0.50, 2.7, 0.05], [0.42, -0.70, 1.7, 0.10], [0.62, -0.76, 0.85, 0.17]], 0.20);
jcut(ellipsoid(h3([0, -0.12, 2.75]), [0.32, 0.24, 1.30], [-0.03, 0, 0]), 0.08);
jcut(ellipsoid(h3([0, -0.10, 1.4]), [0.54, 0.26, 0.9], [0, 0, 0]), 0.10);
jcut(ellipsoid(h3([0.74, -0.60, 1.55]), [0.10, 0.09, 0.50], [-0.12, -0.24, 0]), 0.12);

export const bodyPrims = P;
export const headPrims = Hd;
export const bodyModel = new Model([...P, ...Hd]);
export const headModel = new Model([...P.slice(0, 6), ...Hd]);
export const jawModel = new Model(Jw);

// ------------------------------------------------ 머리 장식 배치 (뿔/가시/이빨)
export const HEAD_AT = h3;
export { smin, mix, clamp, smooth };
