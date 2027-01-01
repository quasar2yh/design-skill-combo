// 숏 리스트. 시각(초)과 렌즈(mm)는 콘티 그대로. 렌즈는 35mm 풀프레임(가로 36mm) 기준이다.
import { clamp, lerp, smooth, DEG } from './core.js';

export const DUR = 20;
export const SHOTS = [
  { n: 1, t0: 0, t1: 5, lens: 20 },     // 익스트림 와이드, 은하수와 별 궤적 -> 디졸브
  { n: 2, t0: 5, t1: 10, lens: 35 },    // 와이드, 새 떼 -> 컷
  { n: 3, t0: 10, t1: 12, lens: 50 },   // 견우 -> 컷
  { n: 4, t0: 12, t1: 14, lens: 50 },   // 직녀 -> 컷
  { n: 5, t0: 14, t1: 18, lens: 40 },   // 만남, 360도 아크 -> 컷
  { n: 6, t0: 18, t1: 20, lens: 24 },   // 흩어짐, 크레인 업 -> 숏 1
];
export const DISSOLVE = 0.5;            // 5초를 가운데 두고 앞뒤로 0.5초
export const shotAt = (T) => SHOTS.find((s) => T < s.t1) ?? SHOTS[SHOTS.length - 1];

// ---- 타임랩스: 숏 6 끝에서 시간이 빨라지기 시작해 숏 1로 그대로 이어진다 ----
const OMEGA = 9.2 * DEG, LEAD = 1.0, RAMP = 1.6;
const ramp = (tau) => { const x = (tau + LEAD) / RAMP; return x <= 0 ? 0 : x < 1 ? RAMP * (x * x * x - 0.5 * x * x * x * x) : RAMP * (x - 0.5); };
export const trailAt = (tau) => OMEGA * ramp(tau);
export const cloudAt = (tau) => 0.35 * (tau + 2) + 1.0 * ramp(tau);

// ---- 세계 시간: 두 손이 맞닿는 순간 거의 멈췄다가, 비와 함께 다시 흐른다 ----
const rate = (T) => {
  const hush = smooth(14.75, 15.15, T) * (1 - smooth(15.85, 16.5, T));
  return lerp(1, 0.10, hush) * lerp(1, 0.72, smooth(15.5, 16.5, T) * (1 - smooth(17.9, 18, T)));
};
const WT = new Float32Array(DUR * 120 + 2);
for (let i = 1; i < WT.length; i++) WT[i] = WT[i - 1] + rate((i - 0.5) / 120) / 120;
export const worldTime = (T) => { const x = clamp(T, 0, DUR) * 120, i = Math.floor(x); return lerp(WT[i], WT[i + 1], x - i); };

// ---- 발걸음: 한 걸음 2/3초. 2초짜리 숏 하나에 정확히 세 걸음이 들어가 두 사람의 박자가 컷을 넘어 이어진다 ----
export const STEP = 2 / 3;
export const STRIDE = 0.66;             // 한 걸음 길이 (m)
