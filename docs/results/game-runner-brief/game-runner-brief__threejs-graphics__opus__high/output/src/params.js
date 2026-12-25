// 모든 튜닝 값은 지각적 역할별로 묶여 있습니다.
import * as THREE from 'three';

export const PARAMS = {
  // 게임 규칙 / 손맛
  gameplay: {
    lanes: [-2.3, 0, 2.3],
    laneSwitchTime: 0.14,       // 레인 이동 시간(초)
    startSpeed: 13,             // m/s
    maxSpeed: 40,               // m/s
    accel: 0.17,                // 초당 증가 m/s
    runDuration: 180,           // 3분이 지나면 새벽 (클리어)
    lives: 3,
    invulnTime: 1.6,
    hitSlowdown: 0.82,          // 충돌 시 속도 배율
    jumpVelocity: 9.2,
    gravity: 26,
    slideTime: 0.62,
    fireflyPoints: 10,
    comboStep: 8,               // 반딧불 n개마다 배율 +1
    maxCombo: 5,
    dawnBonus: 2000,
    spawnAhead: 125,            // 플레이어 앞 몇 m까지 패턴을 생성
    // 패턴 사이 반응 시간(초): 시작 -> 최종
    gapTimeStart: 1.35,
    gapTimeEnd: 0.78,
  },
  // 카메라 / 연출
  camera: {
    fovBase: 60,
    fovFast: 74,
    offset: new THREE.Vector3(0, 3.4, 6.6),
    lookAhead: 7.5,
    lookHeight: 1.25,
    lateralFollow: 0.62,
    shake: 0.32,
  },
  // 달빛과 조명
  light: {
    moonDir: new THREE.Vector3(-0.27, 0.34, -1).normalize(), // 월광이 오는 방향(달을 향하는 방향)
    moonColor: new THREE.Color(0.74, 0.83, 1.0),
    moonIntensity: 2.1,
    hemiSky: new THREE.Color(0x30477a),
    hemiGround: new THREE.Color(0x0b1016),
    hemiIntensity: 0.62,
    spiritLight: new THREE.Color(0x9fd4ff),
    spiritLightIntensity: 7.0,
    exposure: 1.05,
  },
  // 대기 / 하늘
  atmosphere: {
    fogColor: new THREE.Color(0x0d1a2e),
    fogDensity: 0.019,
    zenith: new THREE.Color(0x020610),
    horizon: new THREE.Color(0x14243d),
    moonDiscRadius: 0.034,       // 라디안
    moonRadiance: 3.6,
    starDensity: 0.9,
    mistOpacity: 0.2,
  },
  // 여우 정령 외형
  spirit: {
    core: new THREE.Color(0.10, 0.22, 0.55),
    rim: new THREE.Color(0.55, 0.82, 1.3),
    tailTip: new THREE.Color(0.6, 0.78, 1.1),
  },
  // 후처리
  post: {
    bloomStrength: 0.7,
    bloomRadius: 0.4,
    bloomThreshold: 1.0,
  },
};

// 그래픽 품질 등급 — 각 등급은 실제 메커니즘(그림자 해상도, 인스턴스 수, 해상도, 블룸)을 바꿉니다.
export const QUALITY = {
  low:  { pixelRatio: 1.0, shadowMap: 1024, shadows: true,  trees: 150, ferns: 260, ambientFlies: 140, bloom: false, antialias: false },
  mid:  { pixelRatio: 1.5, shadowMap: 2048, shadows: true,  trees: 260, ferns: 520, ambientFlies: 260, bloom: true,  antialias: true },
  high: { pixelRatio: 2.0, shadowMap: 4096, shadows: true,  trees: 360, ferns: 820, ambientFlies: 420, bloom: true,  antialias: true },
};

// 결정적 시드 난수 (mulberry32)
export function makeRng(seed) {
  let a = seed >>> 0;
  const rng = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  rng.range = (lo, hi) => lo + (hi - lo) * rng();
  rng.int = (lo, hi) => Math.floor(lo + (hi - lo + 1) * rng());
  rng.pick = (arr) => arr[Math.floor(rng() * arr.length)];
  return rng;
}

// 공용 GLSL 노이즈 조각
export const GLSL_NOISE = /* glsl */`
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash12(i), b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0)), d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(17.1, 9.3); a *= 0.5; }
  return s;
}
`;
