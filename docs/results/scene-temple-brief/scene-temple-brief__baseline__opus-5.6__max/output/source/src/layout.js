// 장면의 치수와 배치 (단위 m). 카메라는 +z(밀림)에서 -z(보물실)로 들어간다.
const floorY = -1.8;
export const L = {
  floorY,
  waterY: floorY + 0.009,
  // 입구에서 회랑까지: 돌 얼굴 입 → 계단 → 회랑
  stairZ0: -1.3,
  stairZ1: -4.9,
  corrZ0: -4.9,
  corrZ1: -25.0,
  halfW: 1.55,
  wallH: 2.75,
  vaultH: 4.7,
  bay: 4.8,
  torchZ: [-7.6, -12.4, -17.2, -22.0],
  nicheZ: [-10.0, -14.8, -19.6],
  torchY: floorY + 2.02,
  torchX: 1.19,
  torchFar: 11,
  // 석문
  slabZ: -25.2,
  slabT: 0.62,
  doorW: 1.12,
  doorH: 2.75,
  // 보물실
  ch: { x: 0, z: -36.4, r: 9.8, wallH: 5.2, top: 10.4, oculus: 1.35 },
};
L.bayZ = L.torchZ; // 벽기둥 중심
// 천창 빛의 기울기 (x/y, z/y). 빛은 천창 한가운데를 지나 비스듬히 내려와 더 깊은 쪽의 제단에 닿는다.
export const BEAM_TILT = [0, 0.33];
L.isl = { x: 0, z: L.ch.z - BEAM_TILT[1] * (L.ch.top - 2.2) };
