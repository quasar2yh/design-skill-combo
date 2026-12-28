/**
 * 조절값 모음. 역할별로 묶어 두었다.
 *  PLAY    : 손맛과 난이도
 *  WORLD   : 숲의 크기와 배치 간격
 *  LOOK    : 빛, 공기, 색
 *  QUALITY : 기기 성능에 맞춘 단계
 */

export const PLAY = {
  // 속도(m/s). v = start + accel * t, 상한 max.
  startSpeed: 13,
  maxSpeed: 33,
  accel: 0.105,

  laneWidth: 2.2,
  reachX: 2.5, // 마우스로 갈 수 있는 좌우 한계

  // 좌우 이동(임계 감쇠 스프링)
  steerStiffness: 230,
  steerDamping: 28,

  jumpHeight: 1.62,
  jumpTime: 0.66,
  fastFall: 58,
  slideTime: 0.6,
  slideHold: 1.05, // 누르고 있을 때 늘어나는 한계
  inputBuffer: 0.15,

  // 달빛(체력). 밤이 깊을수록 빨리 줄어 완벽하게 달려도 3분 안팎에서 끝난다.
  lightMax: 100,
  lightPerFirefly: 2,
  drain: (t) => 1.3 + 0.012 * t + (t / 78) ** 3.2,
  hitCost: (t) => 13 + 12 * Math.min(1, t / 110),
  invulnerable: 1.4,
  hitSlow: 0.5,
  hitRecover: 1.1,

  // 꼬리 = 점수 배수. n번째 꼬리를 되찾는 데 필요한 반딧불 수
  tailCost: [12, 18, 26, 34, 44, 54, 66, 78],
  maxTails: 9,
  pointsPerFirefly: 10,

  magnet: 1.05,
  nightLength: 180, // 이 시간 동안 하늘이 새벽으로 넘어간다
};

export const WORLD = {
  chunk: 40,
  // 지형과 풀은 4개 조각을 돌려 쓴다. 지형 노이즈의 주기도 이 값에 맞춘다.
  templates: 4,
  ahead: 5,
  spawnAhead: 135,
  despawnBehind: 14,
  biomeLength: 560,
  biomeBlend: 80,
};

export const LOOK = {
  moon: {
    azimuth: 0.05, // 길 정면에서 오른쪽으로(rad)
    elevation: 0.3,
    turn: 0.4, // 길이 굽을 때 하늘이 따라 도는 비율. 달이 늘 길 끝 하늘에 남는다.
    discRadius: 0.058, // 실제 달보다 크게 그린다(rad)
    intensity: 6,
  },
  fill: 0.95, // 하늘빛 채움. 달빛과의 비가 밤의 깊이를 정한다.
  air: 0.0115, // 안개 밀도(1/m)
  shafts: 1.0, // 달빛 줄기의 세기
  exposure: 1.12,
  bloom: 0.55,
};

export const QUALITY = {
  high: {
    dpr: 1.5, maxPixels: 3.4e6, samples: 4, shadow: 2048, volumetric: 0.5, volumeSteps: 18,
    bloomLevels: 6, grass: 1, furShells: 12, motes: 1, forest: 1,
  },
  mid: {
    dpr: 1, maxPixels: 1.55e6, samples: 4, shadow: 1280, volumetric: 0.4, volumeSteps: 14,
    bloomLevels: 5, grass: 0.62, furShells: 8, motes: 0.7, forest: 0.85,
  },
  low: {
    dpr: 0.85, maxPixels: 1.1e6, samples: 2, shadow: 1024, volumetric: 0.3, volumeSteps: 9,
    bloomLevels: 4, grass: 0.34, furShells: 4, motes: 0.45, forest: 0.65,
  },
  min: {
    dpr: 0.6, maxPixels: 0.36e6, samples: 0, shadow: 512, volumetric: 0, volumeSteps: 0,
    bloomLevels: 4, grass: 0.1, furShells: 0, motes: 0.25, forest: 0.4,
  },
};

export const QUALITY_ORDER = ['min', 'low', 'mid', 'high'];
