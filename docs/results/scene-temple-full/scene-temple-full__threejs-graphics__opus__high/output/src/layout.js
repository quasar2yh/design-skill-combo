// 세트 배치도: 카메라 동선표의 수치(거리·렌즈)에서 공간 치수를 역산한다.
import * as THREE from 'three';

const D2R = Math.PI / 180;

// 렌즈: 풀프레임 36mm 폭 센서를 16:9로 자른 높이(20.25mm) 기준. three.js fov는 수직 화각.
export const SENSOR_H = 36 * 9 / 16;
export const vfovFromMM = (mm) => 2 * Math.atan(SENSOR_H / 2 / mm) / D2R;
export const mmFromVfov = (deg) => (SENSOR_H / 2) / Math.tan(deg * D2R / 2);

export const EYE = 1.6;          // 복도 눈높이 (복도 바닥 y=0)
export const GROUND_Y = -0.5;    // 밀림 지면

// 돌리 줌: 8–12초, 6m 전진, 수직 화각 30°↔70°
// 문 크기 고정 조건: d·tan(fov/2) = 일정 → d0/d1 = tan35°/tan15°, d0 - d1 = 6m
const K = Math.tan(35 * D2R) / Math.tan(15 * D2R);
export const DOLLY = { t0: 8, t1: 12, z0: -5.0, travel: 6.0, fovNarrow: 30, fovWide: 70 };
export const DOOR_D0 = DOLLY.travel * K / (K - 1);        // 9.719m (8초 시점 문까지 거리)
export const DOOR_D1 = DOOR_D0 - DOLLY.travel;             // 3.719m (12초)
export const DOOR_Z = DOLLY.z0 - DOOR_D0;                  // 돌문 앞면 z
export const DOOR_HALF = DOOR_D0 * Math.tan(15 * D2R);     // 프레임 반높이에 담기는 실제 높이(m) — 일정
export const DOOR = {
  z: DOOR_Z, halfW: 1.4, h: 3.6,
  center: new THREE.Vector3(0, 1.8, DOOR_Z),
  slabFront: DOOR_Z + 0.17, slabBack: DOOR_Z - 0.63,
};

export const CORR = { halfW: 1.8, wallTop: 3.3, vaultTop: 5.0, capHalf: 0.45, zStart: -1.0, zEnd: DOOR_Z };

export const HALL = { cx: 0, cz: -20.6, floorY: -2.4, R: 5.5, wallTop: 5.0 };
export const hallPos = (phiDeg, r, y) =>
  new THREE.Vector3(HALL.cx + r * Math.cos(phiDeg * D2R), y, HALL.cz + r * Math.sin(phiDeg * D2R));

// 단 하나의 태양: 밀림의 나뭇잎 틈 빛과 홀 천장 구멍의 빛기둥이 같은 방향
export const SUN_DIR = new THREE.Vector3(0.195, 0.978, -0.0707).normalize(); // 태양을 향하는 방향

export const ALTAR_TOP = new THREE.Vector3(0, -1.23, HALL.cz);
export const TREASURE = new THREE.Vector3(0, -0.93, HALL.cz);
export const TREASURE_FACE_PHI = 158; // 보물 원반이 바라보는 방향(마지막 카메라 쪽)

export const MURAL = { phi0: -45, phi1: 5, y0: -2.0, y1: 1.1, r: 5.44 };
export const MURAL_FOCUS = hallPos(-20, 5.44, -0.95);

// 천장 구멍: 보물 위를 지나는 태양 축이 돔 구면과 만나는 곳
export const OCULUS = (() => {
  const Cd = new THREE.Vector3(HALL.cx, HALL.wallTop, HALL.cz);
  const o = ALTAR_TOP.clone().sub(Cd);
  const b = o.dot(SUN_DIR), c = o.lengthSq() - HALL.R * HALL.R;
  const s = -b + Math.sqrt(b * b - c);
  return { s, p: ALTAR_TOP.clone().addScaledVector(SUN_DIR, s), r: 0.95 };
})();

// 횃불 조명 큐 (초). 복도: 카메라 앞쪽부터 0.5초 간격
export const CORR_TORCHES = Array.from({ length: 8 }, (_, i) => ({
  side: i % 2 === 0 ? -1 : 1,
  z: -1.6 - 1.7 * i,
  cue: 4.0 + 0.5 * i,
  shadow: i === 2 || i === 5,
}));
// 홀: 카메라가 문을 지나며 시선이 도는 순서대로
export const HALL_TORCHES = [
  { phi: 122, cue: 12.9 }, { phi: 60, cue: 13.2 }, { phi: 185, cue: 13.7 },
  { phi: 10, cue: 14.15 }, { phi: -50, cue: 14.5 }, { phi: 250, cue: 14.85 },
];
