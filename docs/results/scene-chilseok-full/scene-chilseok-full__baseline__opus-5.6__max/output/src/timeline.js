// 숏 리스트 — 시간(초)과 렌즈(mm)는 연출 콘티 값 그대로다.
export const LOOP = 20;
export const SHOTS = [
  { id: 1, from: 0, to: 5, lens: 20, size: '익스트림 와이드', move: '고정 · 타임랩스', out: '디졸브' },
  { id: 2, from: 5, to: 10, lens: 35, size: '와이드', move: '왼쪽으로 느린 아크', out: '컷' },
  { id: 3, from: 10, to: 12, lens: 50, size: '미디엄 · 옆모습', move: '고정', out: '컷(교차 편집)' },
  { id: 4, from: 12, to: 14, lens: 50, size: '미디엄 · 옆모습', move: '고정', out: '컷' },
  { id: 5, from: 14, to: 18, lens: 40, size: '미디엄 투샷', move: '4초에 한 바퀴', out: '컷' },
  { id: 6, from: 18, to: 20, lens: 24, size: '와이드', move: '크레인 업', out: '반복' },
];
// 디졸브는 5.0초를 정확히 한가운데 둔다(5.0초에 두 숏이 반반).
export const DISSOLVE = { at: 5, half: 0.4 };
// 교차 편집의 박자. 0.5초에 한 걸음이라 모든 컷(10·12·14초)이 발이 닿는 순간에 놓인다.
export const STEP = 0.5;

export function shotAt(t) {
  for (let i = SHOTS.length - 1; i >= 0; i--) if (t >= SHOTS[i].from) return SHOTS[i];
  return SHOTS[0];
}
