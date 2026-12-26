// 모든 조정값을 지각적 역할별로 묶어 둔다 (게임 규칙 / 화면 연출 / 효과 풀 / 품질 단계).
export const CONFIG = {
  worldSeed: 7, // 갑판 배치(구멍, 손상 타일, 상자)는 항상 같은 시드로 생성된다.

  match: { duration: 180 },

  arena: { tile: 4, cols: 16, rows: 12, wallHeight: 2.2, flyHeight: 1.25 },

  player: {
    hp: 100, speed: 9.5, radius: 0.55,
    dashDistance: 5.8, dashTime: 0.16, dashCooldown: 1.7,
    invulnAfterHit: 0.7,
    bulletSpeed: 48, bulletLife: 0.85,
  },

  core: { hp: 650, radius: 2.7 },

  emp: { radius: 16, speed: 34, damage: 30, stun: 1.2 },

  director: {
    baseRate: 0.7,        // 초당 생성 그룹 수 (시작)
    rateGrowth: 0.02,     // 초당 증가량
    finalBoost: 1.25,     // 최종 단계 배율
    baseCap: 34, capGrowth: 0.55,
    hpGrowthPerSec: 1 / 95,
    speedGrowthPerSec: 1 / 260,
    eliteFrom: 120, eliteChance: 0.3,
  },

  look: {
    exposure: 1.0,
    bloomStrength: 0.6, bloomRadius: 0.35, bloomThreshold: 1.1,
    envIntensity: 0.22,
  },

  camera: { fov: 42, height: 30, back: 15, lead: 0.2, maxLead: 6, follow: 6 },

  fx: { sparkPool: 7000, ringPool: 128, debrisPool: 360, scorchPool: 90, flashLights: 3 },

  quality: {
    high: { label: '높음', pixelRatioMax: 2, shadowMap: 2048, msaa: 4 },
    low: { label: '낮음', pixelRatioMax: 1, shadowMap: 1024, msaa: 0 },
  },
};
