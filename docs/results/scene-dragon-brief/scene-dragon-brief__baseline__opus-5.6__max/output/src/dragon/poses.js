// 핵심 자세. 각 자세는 리그가 받는 값의 묶음이며 acting.js 가 시간에 따라 이어 붙인다.
// 방향: yaw 180 = 태양(-Z) 쪽을 바라봄.
const both = (o) => ({ L: { ...o }, R: { ...o } });

export const SLEEP = {
  root: { x: 4.6, y: 1.95, z: 0.0, yaw: 180, pitch: 0, roll: -5 },
  spine: { yaw: 46, pitch: 0, roll: 4 },
  neck: { yaw: [8, 10, 9], pitch: [-7, -3, 0], roll: 0, drape: 1 },
  head: { yaw: 298, pitch: -4, roll: 4 },
  jaw: 0,
  tail: { yaw: [12, 16, 13], pitch: [-5, 0, 0], roll: 0, drape: 1 },
  arms: {
    L: { x: 0.9, y: 0.42, z: -4.4, yaw: 205, pitch: 0, meta: 16, splay: 1.0 },
    R: { x: 6.3, y: 0.42, z: -5.6, yaw: 172, pitch: 0, meta: 16, splay: 1.2 },
  },
  legs: {
    L: { x: 1.6, y: 0.42, z: 1.6, yaw: 200, pitch: 0, meta: 14, splay: 0.9 },
    R: { x: 7.0, y: 0.42, z: 1.5, yaw: 168, pitch: 0, meta: 14, splay: 0.55 },
  },
  wings: {
    L: { elev: -8, sweep: 0, twist: 4, elbow: 0.98, wrist: 0.95, curl: -2, flex: -7, droop: 2, fan: 3, pron: 0 },
    R: { elev: -20, sweep: -4, twist: -4, elbow: 0.97, wrist: 0.90, curl: -4, flex: 8, droop: -7, fan: 3, pron: 0 },
  },
};

export const STAND = {
  root: { x: 0, y: 5.9, z: 0.4, yaw: 180, pitch: 4, roll: 0 },
  spine: { yaw: 0, pitch: 4, roll: 0 },
  neck: { yaw: [0, 0, 0], pitch: [9, 6, -7], roll: 0, drape: 0 },
  head: { yaw: 180, pitch: 0, roll: 0 },
  jaw: 0,
  tail: { yaw: [0, 3, 6], pitch: [-3, 1, 2], roll: 0, drape: 1 },
  arms: { L: { x: -2.0, y: 0.42, z: -3.4, yaw: 184, pitch: 0, meta: 50, splay: 0.25 }, R: { x: 2.0, y: 0.42, z: -2.6, yaw: 176, pitch: 0, meta: 50, splay: 0.25 } },
  legs: { L: { x: -2.1, y: 0.42, z: 4.3, yaw: 186, pitch: 0, meta: 60, splay: 0.3 }, R: { x: 2.1, y: 0.42, z: 3.4, yaw: 174, pitch: 0, meta: 60, splay: 0.3 } },
  wings: both({ elev: 74, sweep: 0, twist: 0, elbow: 1.0, wrist: 1.0, curl: 2, flex: 0, droop: 0, fan: 1 }),
};
