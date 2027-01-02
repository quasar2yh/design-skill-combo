// 세트 치수(단위: m). s = 카메라가 전진하는 방향의 거리, 월드 z = -s
export const DUR = 20;
export const RAD = Math.PI / 180;
export const ASPECT = 16 / 9;

export const GROUND_Y = -0.34;      // jungle floor; the corridor floor is y = 0
export const ENT_S = 5.9;           // outer face of the facade
export const COR_W = 1.6;           // half width of the corridor
export const ENT_W = 0.98, ENT_H = 2.30;   // half width / height of the entrance

export const TORCH_S0 = 7.7, TORCH_DS = 1.0, N_COR = 21, SKIP = 17;   // k even: left wall, k odd: right wall
export const WALL_P = 4.0;    // length of one wall panel: two pilasters, one torch every 2 m on each wall
export const TORCH_Y = 1.72;

export const DOOR_W = 1.08, DOOR_H = 2.62;  // half width, height of the door leaves
export const D1 = 4.2;              // camera -> door at 8.0 s

// round hall, measured from the door plane (local s')
export const HALL_R = 9.0, HALL_C = 9.7, HALL_FLOOR = -2.6, HALL_WALL_TOP = 3.3, OCULUS_Y = 6.6;
export const N_PIL = 10, PIL_R = 7.1;
export const pillarAngle = i => (72 + 36 * i) * RAD;        // door sits in the gap at 90 deg, mural in the gap at 198 deg
export const MURAL_A = 198 * RAD;
// polar -> local hall coordinates (x right, s' forward)
export const pol = (r, a) => [r * Math.cos(a), HALL_C - r * Math.sin(a)];

export const ALTAR_TOP = HALL_FLOOR + 1.13;
export const TREASURE_Y = ALTAR_TOP + 0.30;
