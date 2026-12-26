// 콘티의 시간표. 모든 시각 값은 여기 한 곳에서만 정의한다.
export const LOOP = 20;

export const SHOTS = [
  { id: 1, start: 0, end: 5, focal: 20, name: '익스트림 와이드 · 하늘' },
  { id: 2, start: 5, end: 10, focal: 35, name: '와이드 · 새 떼 아크' },
  { id: 3, start: 10, end: 12, focal: 50, name: '미디엄 · 견우' },
  { id: 4, start: 12, end: 14, focal: 50, name: '미디엄 · 직녀' },
  { id: 5, start: 14, end: 18, focal: 40, name: '미디엄 투샷 · 아크' },
  { id: 6, start: 18, end: 20, focal: 24, name: '와이드 · 크레인 업' },
];

// 숏1→2 디졸브: 중심이 정확히 5.0초(콘티 전환 시각)에 오도록 대칭 배치.
export const DISSOLVE = { start: 4.7, end: 5.3 };

export function shotIndexAt(t) {
  for (let i = 0; i < SHOTS.length; i++) if (t < SHOTS[i].end) return i;
  return SHOTS.length - 1;
}

export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const smooth = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const lerp = (a, b, u) => a + (b - a) * u;
export const easeInOut = (u) => { u = clamp01(u); return u * u * (3 - 2 * u); };
export const easeInOutQuint = (u) => { u = clamp01(u); return u < 0.5 ? 16 * u ** 5 : 1 - (-2 * u + 2) ** 5 / 2; };

// ── 하늘(일주운동) 회전각 A(t) ─────────────────────────────────────
// 속도 v(t): 숏1에서 빠른 타임랩스 → 4~5초 감속 → 숏2~5 정지 → 숏6에서 다시 가속.
// 한 루프의 적분이 정확히 2π라 20초→0초 이음새에서 각도·각속도가 모두 연속이다.
const V = (2 * Math.PI) / 5.5;
const S = (u) => u * u * u - (u * u * u * u) / 2; // ∫ smoothstep
function A0(t) {
  if (t < 4) return V * t;
  if (t < 5) { const u = t - 4; return V * (4 + u - S(u)); }
  if (t < 18) return V * 4.5;
  const u = Math.min(1, (t - 18) / 2);
  return V * (4.5 + 2 * S(u));
}
export const A_REST = V * 4.5;
export function skyAngleUnwrapped(t) {
  const k = Math.floor(t / LOOP);
  return A0(t - k * LOOP) + 2 * Math.PI * k;
}
export const TRAIL_WINDOW = 1.25; // 별 궤적이 남는 시간 길이(초)
export function skyState(t) {
  const a = skyAngleUnwrapped(t);
  const past = skyAngleUnwrapped(t - TRAIL_WINDOW);
  return { theta: a - A_REST, trail: a - past, cycles: a / (2 * Math.PI) };
}

// ── 걸음 박자(두 사람 공통) ───────────────────────────────────────
// 1.5걸음/초: 10.0, 12.0, 14.0초 컷이 모두 정확히 발 디딤 순간에 떨어진다.
export const CADENCE = 1.5;
export const WALK_T0 = 10 - 2 / CADENCE; // 9.333…
export const WALK_SPEED = 0.85; // m/s, 보폭 0.57m
export const gaitPhase = (t) => Math.PI * CADENCE * (t - WALK_T0);

// 다리(교량) 형태
export const BRIDGE = { L: 18, H: 2.4, halfW: 1.25 };
export const deckY = (x) => {
  const u = Math.max(-1, Math.min(1, x / BRIDGE.L));
  return BRIDGE.H * Math.cos((u * Math.PI) / 2);
};

// 견우(서쪽, -x)와 직녀(동쪽, +x)의 다리 위 위치와 걸음 크기
export function couple(t) {
  let d, amp, speed;
  if (t < 14) {
    const w = Math.max(0, t - WALK_T0);
    d = 17.0 - WALK_SPEED * w;
    speed = t >= WALK_T0 ? WALK_SPEED : 0;
  } else {
    // 편집상 생략(ellipsis) 후 다리 가운데: 같은 박자로 두 걸음 더 디디고 멈춤
    const u = clamp01((t - 14) / (4 / 3));
    d = 0.36 + 0.57 * (1 - u) * (1 - u);
    speed = (2 * 0.57 * (1 - u)) / (4 / 3);
  }
  amp = clamp01(speed / WALK_SPEED);
  const ph = gaitPhase(t);
  return { xG: -d, xJ: d, amp, ph };
}
