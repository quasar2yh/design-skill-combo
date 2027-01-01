// 은하수의 자리. 하늘을 그리는 쪽(sky.js)과 새 떼를 계산하는 워커가 같은 식을 쓴다.
const D = Math.PI / 180;
export const POLE_EL = 38 * D;                         // 한반도에서 본 북극성 고도
export const C0 = 16 * D;                              // 은하수가 북극성에 가장 가까이 지나는 각거리
const cb = Math.cos(C0), sb = Math.sin(C0), cp = Math.cos(POLE_EL), sp = Math.sin(POLE_EL);

// 은하수 좌표(l: 띠를 따라, c: 띠를 가로질러, 라디안) -> 극좌표(r, phi)
export function bandToPolar(l, c) {
  // b1 = (cos C0) P + (sin C0) e1,  b2 = e2,  m = (sin C0) P - (cos C0) e1   (성분: [e1, e2, P])
  const cc = Math.cos(c), sc = Math.sin(c), cl = Math.cos(l), sl = Math.sin(l);
  const x = cc * cl * sb - sc * cb, y = cc * sl, z = cc * cl * cb + sc * sb;
  return [Math.acos(Math.min(1, Math.max(-1, z))), Math.atan2(y, x)];
}
// 극좌표 -> 세계 방향 (P = 북극성, e1 = 동쪽, e2)
export function polarToDir(r, ph) {
  const a = Math.cos(r), s = Math.sin(r), x = s * Math.cos(ph), y = s * Math.sin(ph);
  return [x, a * sp + y * cp, -a * cp + y * sp];
}

// 숏 6이 도착하는(=숏 1의) 카메라
export const END = { x: 0, y: 20, z: 42, yaw: 12 * D, pitch: 31 * D, lensSky: 20, lensWorld: 24 };
