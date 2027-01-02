// 조명 볼륨의 격자 정의와 부호화. 베이크 도구와 셰이더 쪽이 함께 쓴다.
export const VOL = {
  nx: 30, ny: 34, nz: 120,
  min: [-4.5, 0, -56],
  max: [3.7, 15.8, 12],
};
// L0 는 로그 8비트
export const L_MIN = 0.002;
export const L_MAX = 60;
const K = Math.log2(L_MAX / L_MIN + 1);
export const encL = (v) => Math.max(0, Math.min(255, Math.round((Math.log2(Math.max(0, v) / L_MIN + 1) / K) * 255)));
export const decL = (b) => L_MIN * (Math.pow(2, (b / 255) * K) - 1);
