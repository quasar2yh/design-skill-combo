// 카메라 동선표 → 스플라인과 렌즈·조명 큐
import * as THREE from "three";

export const DURATION = 20;
export const SENSOR_W = 0.036; // 풀프레임 36mm 가로 기준으로 mm → 화각 변환
export const ASPECT = 16 / 9;

// 공간 배치 (미터)
export const LAYOUT = {
  facadeZ: 12, // 신전 정면
  corridorZ0: 10.5, // 복도 시작
  doorZ: -5.2, // 돌문 정면(복도 끝 면)
  hallC: new THREE.Vector3(0, 0, -16.4), // 원형 홀 중심 (y는 별도)
  hallR: 10,
  hallFloor: -3,
  altarTop: -1.5,
  camFinalTheta: THREE.MathUtils.degToRad(-106),
};
export const MURAL_THETA = LAYOUT.camFinalTheta + Math.PI;

const C = LAYOUT.hallC;
const polar = (deg, r, y) => {
  const a = THREE.MathUtils.degToRad(deg);
  return new THREE.Vector3(C.x + Math.sin(a) * r, y, C.z + Math.cos(a) * r);
};

// 1초 간격 키 (균일 Catmull-Rom → 시간에 대해 C1 연속: 속도도 끊기지 않음)
const CAM_KEYS = [
  new THREE.Vector3(0.9, 1.25, 21.0), // 0  밀림 밖
  new THREE.Vector3(0.62, 1.4, 19.0), // 1
  new THREE.Vector3(0.3, 1.5, 16.9), // 2
  new THREE.Vector3(0.08, 1.58, 14.8), // 3
  new THREE.Vector3(0.0, 1.6, 12.6), // 4  입구 문턱
  new THREE.Vector3(0.0, 1.62, 10.6), // 5  복도 (걷는 속도 ≈2m/s)
  new THREE.Vector3(0.0, 1.62, 8.6), // 6
  new THREE.Vector3(0.0, 1.62, 6.55), // 7
  new THREE.Vector3(0.0, 1.62, 4.52), // 8  돌리 줌 시작: 문까지 9.72m
  new THREE.Vector3(0.0, 1.62, 3.02), // 9
  new THREE.Vector3(0.0, 1.62, 1.52), // 10
  new THREE.Vector3(0.0, 1.62, 0.02), // 11
  new THREE.Vector3(0.0, 1.62, -1.48), // 12 돌리 줌 끝: 문까지 3.72m (6m 전진)
  new THREE.Vector3(0.0, 1.62, -3.6), // 13
  polar(-6, 9.0, 1.05), // 14 홀 진입
  polar(-38, 7.4, 0.0), // 15 원을 그리며 하강
  polar(-72, 5.6, -0.8), // 16
  polar(-95, 3.6, -1.05), // 17 제단으로
  polar(-103, 2.45, -1.1), // 18
  polar(-105, 2.05, -1.12), // 19
  polar(-106, 1.9, -1.13), // 20
];

const TREASURE = new THREE.Vector3(C.x, -1.24, C.z);
export const TREASURE_POS = TREASURE;
const DOOR_CENTER = new THREE.Vector3(0, 1.9, LAYOUT.doorZ);

const LOOK_KEYS = [
  new THREE.Vector3(0.3, 3.4, 12), // 0 신전 윤곽을 올려다봄
  new THREE.Vector3(0.2, 3.0, 11),
  new THREE.Vector3(0.1, 2.5, 9.5),
  new THREE.Vector3(0.0, 2.05, 7),
  new THREE.Vector3(0.0, 1.85, 3.5), // 4
  new THREE.Vector3(0.0, 1.75, 0.5),
  new THREE.Vector3(0.0, 1.8, -2.5),
  DOOR_CENTER.clone(), // 7
  DOOR_CENTER.clone(), // 8
  DOOR_CENTER.clone(),
  DOOR_CENTER.clone(),
  DOOR_CENTER.clone(),
  DOOR_CENTER.clone(), // 12
  DOOR_CENTER.clone(), // 13 (11–12초 구간까지 시선이 문 중심에 정확히 고정되도록)
  new THREE.Vector3(0.3, -0.7, -15.2),
  new THREE.Vector3(0.1, -1.15, -16.2),
  new THREE.Vector3(0.0, -1.2, -16.4), // 16
  TREASURE.clone(),
  TREASURE.clone(),
  TREASURE.clone(),
  TREASURE.clone(), // 20
];

export const camCurve = new THREE.CatmullRomCurve3(CAM_KEYS, false, "catmullrom", 0.5);
export const lookCurve = new THREE.CatmullRomCurve3(LOOK_KEYS, false, "catmullrom", 0.5);

const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const smooth = (a, b, t) => {
  const x = clamp01((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};
export const smoother = (a, b, t) => {
  const x = clamp01((t - a) / (b - a));
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const lerp = (a, b, t) => a + (b - a) * t;

export const mmToHfov = (mm) => 2 * Math.atan((SENSOR_W * 1000) / 2 / mm);
export const hfovToMm = (h) => (SENSOR_W * 1000) / 2 / Math.tan(h / 2);
export const hfovToVfovDeg = (h) => THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(h / 2) / ASPECT));

export function camPos(t, out = new THREE.Vector3()) {
  return camCurve.getPoint(THREE.MathUtils.clamp(t, 0, DURATION) / DURATION, out);
}
export function lookPos(t, out = new THREE.Vector3()) {
  return lookCurve.getPoint(THREE.MathUtils.clamp(t, 0, DURATION) / DURATION, out);
}

// 돌리 줌: d·tan(hfov/2) = 일정 → 문의 화면 크기 고정
const D_START = CAM_KEYS[8].z - LAYOUT.doorZ; // 9.72
const D_END = CAM_KEYS[12].z - LAYOUT.doorZ; // 3.72
const DZ_HFOV_START = THREE.MathUtils.degToRad(30);
const DZ_K = D_START * Math.tan(DZ_HFOV_START / 2);
export const DOLLY = { D_START, D_END, K: DZ_K, hfovEnd: 2 * Math.atan(DZ_K / D_END) };

const _v = new THREE.Vector3();
/** 가로 화각(라디안) */
export function hfovAt(t) {
  const H24 = mmToHfov(24), H28 = mmToHfov(28), H35 = mmToHfov(35), H85 = mmToHfov(85);
  if (t < 3.7) return H24;
  if (t < 4.3) return lerp(H24, H28, smooth(3.7, 4.3, t));
  if (t < 7.4) return H28;
  if (t < 8.0) return lerp(H28, DZ_HFOV_START, smoother(7.4, 8.0, t));
  if (t <= 12.0) {
    const d = camPos(t, _v).z - LAYOUT.doorZ;
    return 2 * Math.atan(DZ_K / d);
  }
  if (t < 12.9) return lerp(DOLLY.hfovEnd, H35, smooth(12.0, 12.9, t));
  if (t < 16.0) return H35;
  if (t < 17.2) return lerp(H35, H85, smoother(16.0, 17.2, t));
  return H85;
}

/** 조리개 (f-number) */
export function fstopAt(t) {
  if (t < 4) return 2.0;
  if (t < 8) return lerp(2.0, 4.0, smooth(4, 5, t));
  if (t < 12) return lerp(4.0, 5.6, smooth(8, 9, t));
  if (t < 16) return lerp(5.6, 4.0, smooth(12, 13, t));
  return lerp(4.0, 1.4, smooth(16, 17.2, t));
}

// 횃불 점화 시간
export const TORCH_TIMES = [4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5];
export const BRAZIER_TIME = 8.0;
export const HALL_TORCH_TIMES = [13.5, 14.0, 14.5, 15.0];
export const DOOR_OPEN = [10.9, 12.45];

export function doorOpenAmount(t) {
  return smoother(DOOR_OPEN[0], DOOR_OPEN[1], t);
}
/** 8–12초 긴장: 불빛 흔들림 증폭 */
export function tensionAt(t) {
  return smooth(8.0, 9.2, t) * (1 - smooth(12.4, 13.6, t));
}
/** 19.5초부터 흰빛 → 0초에서 흰빛이 걷힘 (이음새) */
export function whiteAt(t) {
  const a = Math.pow(smooth(19.5, 20.0, t), 1.4);
  const b = 1 - smooth(0.0, 0.75, t);
  return Math.max(a, b * b * (1.2 - 0.2 * b));
}
/** 경이: 보물 앞 빛의 폭발 */
export function wonderAt(t) {
  return smooth(16.2, 17.4, t);
}
