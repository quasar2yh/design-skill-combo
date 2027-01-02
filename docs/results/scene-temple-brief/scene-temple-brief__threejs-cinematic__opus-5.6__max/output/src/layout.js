// 공간 배치 상수(단위 m). 카메라는 -z 방향으로 들어간다.
export const L = {
  ribs: [-3.35, -6.2, -9.1, -12.0, -14.9, -17.8], doorZ: -20.0, // 목구멍의 갈비뼈(아치) 위치와 문틀 앞면
  halfW: 1.5, wallH: 2.3, vaultH: 2.0,
  lv: [0, -0.51, -1.02], stepA: [-6.6, -6.95, -7.3], stepB: [-12.4, -12.75, -13.1],
  slabZ: -20.55, slabW: 2.5, doorH: 2.45, doorW: 1.22,
  cha: { x: -1.3, z: -29.8, R: 8.6, H: 9.6 }, water: -1.55, // 보물실(돔) 중심/반지름/높이, 수면
  hole: [-1.3, 7.9, -29.8], holeR: 1.3, aim: [0.2, 0.55, -33.1], // 천장 구멍과 빛이 닿는 곳
  isl: { x: 0, z: -33.2, R: 3.2, top: -0.86 }, mask: { x: 0, y: 1.0, z: -33.15, s: 0.44, tilt: -0.14 },
  shaft: { x: 0.35, z: -10.7, r: 0.42 }, // 회랑 천장이 무너진 구멍
};
export function floorY(z) {
  let y = 0; for (const s of L.stepA) if (z < s) y -= 0.17; for (const s of L.stepB) if (z < s) y -= 0.17; return y;
}
export const levelAt = (z) => (z < L.ribs[3] ? L.lv[2] : z < L.ribs[1] ? L.lv[1] : L.lv[0]);
export function domeR(y) { // 수면 위 높이에 따른 돔 안쪽 반지름
  const t = Math.min(0.999, Math.max(0, (y - L.water) / L.cha.H)); return L.cha.R * Math.pow(1 - Math.pow(t, 2.2), 0.75);
}
