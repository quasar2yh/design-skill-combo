// 연출 콘티(카메라 동선표)를 코드로 옮긴 파일.
// 장면의 모든 상태는 t(0–20초)의 함수라서 어떤 시각이든 그대로 재현된다.
// 단위는 m, 초, 도. 카메라는 -z 방향으로 들어간다. 시야각은 수평 기준(36mm 풀프레임).

export const DURATION = 20;
const RAD = Math.PI / 180;

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const ease5 = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * k * (k * (k * 6 - 15) + 10); };

/* ------------------------------------------------------------------ 세트 치수 */
export const SET = {
  half: 1.8,            // 복도 반폭
  bay: 2.0,             // 기둥 간격
  bay0: -1.0,           // 첫 기둥이 시작되는 z
  doorRest: -9.9,       // 0–8초의 돌문 위치
  doorZ: -12.9,         // 카메라가 통과할 때의 돌문 위치
  hall: { x: 0, z: -22.2, R: 8.0, floor: -4.2 },
  facing: 60 * RAD,     // 보물이 바라보는 방향(홀 중심 기준 각도). 벽화는 정반대편
};
const H = SET.hall;
const polar = (deg, r, y) => [H.x + r * Math.sin(deg * RAD), y, H.z + r * Math.cos(deg * RAD)];
export const TREASURE = [H.x, -1.93, H.z];

/* ------------------------------------------------------------------ 스플라인 */
// 시각을 매개변수로 하는 C2 연속 3차 스플라인. 위치, 속도, 가속도가 모두 이어진다.
class Spline {
  constructor(ts, ys, d0 = null, d1 = null) {
    const n = ts.length, a = new Float64Array(n), b = new Float64Array(n), c = new Float64Array(n), r = new Float64Array(n);
    for (let i = 1; i < n - 1; i++) {
      const h0 = ts[i] - ts[i - 1], h1 = ts[i + 1] - ts[i];
      a[i] = h0; b[i] = 2 * (h0 + h1); c[i] = h1;
      r[i] = 6 * ((ys[i + 1] - ys[i]) / h1 - (ys[i] - ys[i - 1]) / h0);
    }
    b[0] = b[n - 1] = 1;
    if (d0 !== null) { const h = ts[1] - ts[0]; b[0] = 2 * h; c[0] = h; r[0] = 6 * ((ys[1] - ys[0]) / h - d0); }
    if (d1 !== null) { const h = ts[n - 1] - ts[n - 2]; b[n - 1] = 2 * h; a[n - 1] = h; r[n - 1] = 6 * (d1 - (ys[n - 1] - ys[n - 2]) / h); }
    for (let i = 1; i < n; i++) { const w = a[i] / b[i - 1]; b[i] -= w * c[i - 1]; r[i] -= w * r[i - 1]; }
    const m = new Float64Array(n); m[n - 1] = r[n - 1] / b[n - 1];
    for (let i = n - 2; i >= 0; i--) m[i] = (r[i] - c[i] * m[i + 1]) / b[i];
    this.ts = ts; this.ys = ys; this.m = m;
  }
  at(t) {
    const { ts, ys, m } = this; const n = ts.length;
    t = clamp(t, ts[0], ts[n - 1]);
    let i = 0; while (i < n - 2 && t > ts[i + 1]) i++;
    const h = ts[i + 1] - ts[i], A = (ts[i + 1] - t) / h, B = 1 - A;
    return A * ys[i] + B * ys[i + 1] + ((A * A * A - A) * m[i] + (B * B * B - B) * m[i + 1]) * h * h / 6;
  }
}
const track = (rows, d0, d1) => {
  const ts = rows.map(r => r[0]);
  const s = [0, 1, 2].map(k => new Spline(ts, rows.map(r => r[1][k]), d0 ? d0[k] : null, d1 ? d1[k] : null));
  return (t, out = []) => { out[0] = s[0].at(t); out[1] = s[1].at(t); out[2] = s[2].at(t); return out; };
};

/* ------------------------------------------------------------------ 카메라 경로 */
// 8.0초 z=-4.9, 12.0초 z=-10.9 : 정확히 6m 전진
export const camPos = track([
  [0.0, [0.50, 1.00, 7.30]],
  [1.4, [0.06, 1.08, 5.35]],
  [2.7, [-0.10, 1.27, 3.40]],
  [4.0, [0.02, 1.46, 1.38]],
  [5.2, [0.05, 1.57, -0.52]],
  [6.6, [-0.03, 1.60, -2.72]],
  [8.0, [0, 1.60, -4.9]],
  [9.3, [0, 1.60, -6.85]],
  [10.7, [0, 1.60, -8.95]],
  [12.0, [0, 1.60, -10.9]],
  [12.7, [0, 1.61, -11.95]],
  [13.4, [0, 1.59, -13.06]],
  [14.0, polar(2.2, 7.90, 1.37)],
  [14.7, polar(10.5, 6.60, 0.76)],
  [15.4, polar(22.5, 5.78, -0.18)],
  [16.1, polar(34.5, 5.15, -1.08)],
  [16.7, polar(42, 4.58, -1.58)],
  [17.2, polar(45.8, 4.14, -1.80)],
  [18.0, polar(49.5, 3.6, -1.89)],
  [18.7, polar(54.2, 3.2, -1.91)],
  [19.3, polar(58.6, 2.85, -1.91)],
  [20.0, polar(61.5, 2.5, -1.91)],
]);

// 카메라가 바라보는 지점
export const camAim = track([
  [0.0, [-0.50, 1.95, -1.0]],
  [1.4, [-0.20, 1.85, -1.5]],
  [2.7, [0.05, 1.65, -3.0]],
  [4.0, [0.05, 1.62, -6.0]],
  [5.2, [0.0, 1.60, -10.0]],
  [6.6, [0, 1.60, -15.0]],
  [8.0, [0, 1.60, -18.0]],
  [9.3, [0, 1.60, -20.0]],
  [10.7, [0, 1.60, -22.0]],
  [12.0, [0, 1.60, -24.0]],
  [12.7, [0, 1.10, H.z - 0.6]],
  [13.4, [0.04, -0.45, H.z - 0.3]],
  [14.0, [0.10, -1.10, H.z - 0.1]],
  [14.7, [0.10, -1.50, H.z]],
  [15.4, [0.05, -1.74, H.z]],
  [16.1, [0, -1.86, H.z]],
  [16.7, [-0.070, -1.90, H.z + 0.07]],
  [17.2, [-0.180, -1.90, H.z + 0.185]],
  [18.0, [-0.180, -1.90, H.z + 0.21]],
  [18.7, [-0.070, -1.925, H.z + 0.09]],
  [19.3, [0, -1.93, H.z]],
  [20.0, [0, -1.93, H.z]],
]);

/* ------------------------------------------------------------------ 렌즈 */
const hfov = mm => 2 * Math.atan(18 / mm) / RAD;
const mmRamp = (a, b, k) => hfov(Math.exp(lerp(Math.log(a), Math.log(b), k)));
export function lensFov(t) {                       // 수평 시야각(도)
  if (t < 4.4) return mmRamp(24, 28, ease5(3.6, 4.4, t));
  if (t < 8.0) return lerp(hfov(28), 70, ease5(7.4, 8.0, t));
  if (t < 12.0) return lerp(70, 30, sstep(8.0, 12.0, t));
  if (t < 15.3) return lerp(30, hfov(35), ease5(12.0, 13.0, t));
  return mmRamp(35, 85, ease5(15.3, 16.5, t));
}
export const mmOf = fov => 18 / Math.tan(fov * RAD / 2);

/* ------------------------------------------------------------------ 돌문과 늘어나는 복도 */
// 카메라가 다가가면서 시야각까지 좁히면 문은 커질 수밖에 없다.
// 그래서 세트가 움직인다: 문까지의 거리 = K / tan(시야각/2) 가 되도록 문이 복도를 따라 물러난다.
const pos = [];
const camZ = t => camPos(t, pos)[2];
const halfTan = t => Math.tan(lensFov(t) * RAD / 2);
const K = (camZ(8) - SET.doorRest) * Math.tan(35 * RAD);
const dollyDoor = t => camZ(t) - K / (halfTan(t) * (1 + 0.03 * sstep(11.5, 12.0, t)));
const FOLD = 13.25;                                 // 늘어난 복도가 다시 접히는 시각
const D12 = dollyDoor(12), V12 = (dollyDoor(12) - dollyDoor(11.99)) / 0.01;
function doorZ(t) {
  if (t <= 8) return SET.doorRest;
  if (t <= 12) return dollyDoor(t);
  if (t >= FOLD) return SET.doorZ;
  const h = FOLD - 12, k = (t - 12) / h, k2 = k * k, k3 = k2 * k, k4 = k3 * k, k5 = k4 * k;
  return D12 * (1 - 10 * k3 + 15 * k4 - 6 * k5) + V12 * h * (k - 6 * k3 + 8 * k4 - 3 * k5) + SET.doorZ * (10 * k3 - 15 * k4 + 6 * k5);
}
function corridorZ(t) {                             // 12초 이후 벽은 문과 한 몸으로 움직인다
  if (t <= 12) return 0;
  const e = clamp((t - 12) / 0.35), slip = V12 * 0.35 * (e - e * e * e + e * e * e * e / 2);
  return doorZ(t) - D12 - slip;
}

/* ------------------------------------------------------------------ 횃불 큐 */
export const DOOR_TORCH = [6.5, 7.0];
export const CUES = [];                             // 복도 기둥 횃불: 4.0초부터 0.5초 간격
{
  for (let k = 0; k < 12; k++) {
    const z = SET.bay0 - 0.21 - SET.bay * k;
    let at = 4.0 + 0.5 * k;
    if (z < SET.doorRest + 0.1) {                   // 물러나는 문이 지나간 자리에서 켜진다
      at = 99;
      for (let t = 8; t <= 12; t += 0.005) if (doorZ(t) < z - 0.45) { at = t; break; }
      if (at > 12 && z > doorZ(12)) at = 11.95;     // 문 바로 옆 마지막 횃불
    }
    CUES.push({ z, side: k % 2 ? 1 : -1, at });
  }
}
export const HALL_CUES = [13.05, 13.4, 13.75, 14.1, 14.45, 14.8];
export const MURAL_CUES = [16.55, 16.95];

/* ------------------------------------------------------------------ 초점 */
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
function focusOf(t, p) {
  const keys = [
    [0, 1 / Math.max(1.2, p[2] + 0.2), 1.4],
    [3.6, 1 / Math.max(1.2, p[2] + 0.2), 1.8],
    [4.6, 1 / 4.5, 2.8],
    [7.6, 1 / 5.0, 4.0],
    [8.0, 1 / Math.max(1, p[2] - doorZ(t)), 4.0],
    [12.0, 1 / Math.max(1, p[2] - doorZ(t)), 4.0],
    [13.2, 1 / dist(p, TREASURE), 2.8],
    [15.3, 1 / dist(p, TREASURE), 2.8],
    [16.3, 1 / dist(p, TREASURE), 1.4],
    [20, 1 / dist(p, TREASURE), 1.4],
  ];
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const k = sstep(keys[i][0], keys[i + 1][0], t);
  let inv = lerp(keys[i][1], keys[i + 1][1], k);
  const N = lerp(keys[i][2], keys[i + 1][2], k);
  // 랙 포커스: 보물 → 벽화(17.0–17.6) → 보물(18.2–18.8)
  const rack = ease5(17.0, 17.6, t) * (1 - ease5(18.2, 18.8, t));
  if (rack > 0) {
    const d = dist(p, TREASURE) + H.R - 0.25;
    inv = lerp(inv, 1 / d, rack);
  }
  return { dist: 1 / inv, N, rack };
}

/* ------------------------------------------------------------------ 구간 이름(HUD용) */
export const SHOTS = [
  { at: 0, name: '밀림', tech: '전경 프레이밍' },
  { at: 4, name: '돌 복도', tech: '조명 큐' },
  { at: 8, name: '돌문', tech: '돌리 줌' },
  { at: 12, name: '원형 홀', tech: '볼류메트릭 빛' },
  { at: 16, name: '보물', tech: '랙 포커스' },
];

/* ------------------------------------------------------------------ 한 시각의 전체 상태 */
export function sample(t) {
  const p = camPos(t, []), aim = camAim(t, []);
  const fov = lensFov(t);
  const shot = SHOTS[Math.min(4, Math.floor(t / 4))];
  // 손으로 든 카메라의 미세한 흔들림. 돌리 줌(8–12초)에서는 완전히 멈춘다.
  const hand = (1 - 0.35 * sstep(3.5, 5, t)) * (1 - sstep(7.2, 8, t)) + 0.35 * sstep(12.2, 13.5, t) * (1 - 0.72 * sstep(15, 16.5, t));
  const n = (f, s) => Math.sin(t * f + s) * 0.6 + Math.sin(t * f * 2.13 + s * 1.7) * 0.3 + Math.sin(t * f * 3.71 + s * 2.9) * 0.1;
  const walk = sstep(3.6, 4.8, t) * (1 - sstep(7.0, 8.0, t));
  p[0] += 0.012 * hand * n(1.7, 0.4);
  p[1] += 0.010 * hand * n(2.1, 1.9) + 0.011 * walk * Math.sin(t * 11.2);
  const shake = { yaw: 0.0045 * hand * n(1.3, 3.1), pitch: 0.0040 * hand * n(1.6, 5.2), roll: 0.0060 * hand * n(0.9, 7.7) + 0.003 * walk * Math.sin(t * 5.6) };
  const dz = doorZ(t);
  return {
    t, p, aim, fov, mm: mmOf(fov), shake, shot,
    focus: focusOf(t, p),
    doorZ: dz, corridorZ: corridorZ(t),
    doorDist: p[2] - dz,
    open: ease5(11.6, 13.15, t),                    // 돌문이 열리는 정도
    beam: sstep(12.2, 14.6, t),                     // 천장 빛기둥이 열리는 정도
    // 흰빛: 노출이 먼저 치솟아 금빛부터 타오르고(flash), 마지막 순간만 순백으로 덮는다(white). 0초는 그 반대
    white: Math.max(sstep(19.80, 19.97, t), 1 - sstep(0.02, 0.34, t)),
    flash: Math.max(Math.pow(clamp((t - 19.5) / 0.46), 1.7), Math.pow(1 - clamp(t / 0.85), 2.2)),
  };
}
