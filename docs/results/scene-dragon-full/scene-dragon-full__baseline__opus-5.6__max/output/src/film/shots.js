// 숏 리스트. 콘티의 시간·렌즈·조리개를 그대로 데이터로 둔다.
// lens: 35mm 필름(가로 36mm) 기준 초점 거리(mm), fstop: 조리개 느낌,
// dof: 실제 착란원 대비 배율(거대한 피사체라 실제 값 그대로면 광각에서 심도 차이가 안 보인다)
export const DURATION = 20;
export const SHOTS = [
  { id: 1, start: 0, end: 4, lens: 24, fstop: 8, dof: 10, name: '익스트림 와이드' },
  { id: 2, start: 4, end: 8, lens: 85, fstop: 1.8, dof: 1, name: '익스트림 클로즈업' },
  { id: 3, start: 8, end: 12, lens: 35, fstop: 2.8, dof: 4, name: '미디엄 와이드' },
  { id: 4, start: 12, end: 16, lens: 28, fstop: 4, dof: 12, name: '와이드' },
  { id: 5, start: 16, end: 20, lens: 24, fstop: 11, dof: 10, name: '익스트림 와이드' },
];
export const LOOP_BLEND = 0.5; // 마지막 0.5초에 숏 1로 돌아간다
export const FILM_WIDTH = 36; // mm

export const shotAt = (t) => SHOTS.find((s) => t >= s.start && t < s.end) || SHOTS[SHOTS.length - 1];
