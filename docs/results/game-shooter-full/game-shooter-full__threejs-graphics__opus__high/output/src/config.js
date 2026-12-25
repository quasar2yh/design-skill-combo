// 모든 튜닝 수치를 지각적 역할별로 묶어 둔다. (기획서 1차 사양 → 손맛 조정값은 주석에 원래 값 표기)

export const CONFIG = {
  // ── 경기장 / 카메라 ───────────────────────────────────────────
  arena: {
    half: 20,          // 40×40m 갑판
    inner: 19.6,       // 벽 안쪽 면
    gateHalf: 2.3,     // 출입구(적 등장 게이트) 반폭
    spawnRadius: 21.8, // 게이트 바깥 등장 지점
  },
  camera: {
    pitchDeg: 55,
    height: 18,
    lead: 2,                 // 조준 방향으로 앞서 보기
    followRate: 7,           // 지수 감쇠 추적 속도 (1/s)
    baseFov: 45,
    minHorizontalSpan: 24,   // 세로 화면(휴대폰)에서도 좌우 24m는 보이도록 FOV 보정
  },

  // ── 플레이어 ────────────────────────────────────────────────
  player: {
    maxHp: 5,
    radius: 0.45,
    speed: 7,
    accelTime: 0.08,
    decelTime: 0.06,
    invulnOnHit: 1.0,
    fireRate: 8,
    bulletSpeed: 30,
    bulletLife: 1.0,
    bulletRadius: 0.14,
    spreadDeg: 2,
    streamGapDeg: 7,   // 탄 여러 갈래일 때 갈래 사이 각도
    dashDist: 6,
    dashTime: 0.15,
    dashCooldown: 2,
    dashBuffer: 0.12,  // 재사용 직전에 누른 대시를 기억하는 시간
    knockOnHit: 6,
  },

  // ── 적 ──────────────────────────────────────────────────────
  enemies: {
    charger:  { hp: 2, speed: 5,   radius: 0.5,  scale: 1.0,  score: 100, glow: '#ff2e55' },
    mini:     { hp: 1, speed: 5.5, radius: 0.34, scale: 0.62, score: 50,  glow: '#ff5a7a' },
    sniper:   { hp: 3, speed: 3,   radius: 0.5,  scale: 1.0,  score: 200, glow: '#ff3344',
                keepDist: 12, aimTime: 1.2, lockTime: 0.35, shotSpeed: 24, cooldown: [2.4, 3.4], firstDelay: [1.0, 2.0] },
    splitter: { hp: 4, speed: 4,   radius: 0.62, scale: 1.0,  score: 250, glow: '#b44cff', splitStun: 0.35 },
  },
  boss: {
    // 기획 120 → 180. 패턴 중에는 장갑이 닫혀 피해 20%, 패턴 사이 빈틈(코어 노출)에만 100%.
    hp: 180, speed: 2, radius: 1.45, score: 5000, hover: 1.6, armorMul: 0.2,
    p1: { gap: 2.0, ringTele: 0.75, ringCount: 18, ringSpeed: 7.0, volleys: 2, volleyGap: 0.42,
          chargeTele: 0.95, chargeSpeed: 15, charges: 1, summonTele: 0.9, summonCount: 4 },
    p2: { gap: 1.2, ringTele: 0.55, ringCount: 24, ringSpeed: 8.5, volleys: 3, volleyGap: 0.32,
          chargeTele: 0.7, chargeSpeed: 17, charges: 2, summonTele: 0.7, summonCount: 5 },
  },
  enemyBullet: { radius: 0.2, life: 3.2 },

  // ── 웨이브 흐름 ─────────────────────────────────────────────
  flow: {
    restTime: 5,
    waveStartDelay: 1.3,
    aliveCap: 60,
    bossIntro: 2.6,
  },

  // ── 게임 필 ────────────────────────────────────────────────
  feel: {
    hitFlash: 0.06,
    knockback: 3.2,
    hitstop: 0.04,
    hitstopMinGap: 0.12,     // 연속 처치 시 화면이 덜컥거리지 않도록 최소 간격
    bossSlowmoGame: 0.3,     // 게임 시간 0.3초를
    bossSlowmoScale: 0.25,   // 1/4 속도로 → 실제 1.2초 체감
    shakeHurt: 0.65,
    shakeKill: 0.1,
    shakeMax: 0.75,          // m, trauma² 에 곱해짐
    shakeDecay: 1.7,
  },

  // ── 색 (가독성 계층: 적 탄 > 내 탄 > 조준선 > 표면) ────────────
  colors: {
    playerShot: '#3ee6ff',
    enemyShot: '#ff7a1a',
    telegraph: '#ff2338',
    reactor: '#3f7dff',
    emergency: '#ff2a1c',
  },
  // 장면 기준 HDR 계층: 적 탄 > 내 탄 > 조준선 > 드론 발광 > 일반 표면. ACES에서 색조가 하얗게 날아가지 않는 범위.
  hdr: {
    playerShot: 2.2,
    enemyShot: 2.6,
    telegraph: 1.9,
    droneGlow: 2.2,
    reactorCore: 1.7,
    emergencyStrip: 1.6,
  },
  bloom: { strength: 0.5, radius: 0.35, threshold: 1.05 },
};

export const WAVES = [
  { charger: 8,                          interval: 1.6, burst: 2 },
  { charger: 10, sniper: 2,              interval: 1.5, burst: 3 },
  { splitter: 4, charger: 8,             interval: 1.6, burst: 3 },
  { charger: 10, sniper: 4, splitter: 4, interval: 1.5, burst: 4 },
  { charger: 12, sniper: 6, splitter: 6, interval: 1.4, burst: 4 },
  { boss: 1 },
];

export const QUALITY = {
  high: { maxPixelRatio: 2, msaa: 4, shadowMap: 2048, stars: 1600, bloom: true },
  low:  { maxPixelRatio: 1.25, msaa: 0, shadowMap: 1024, stars: 700, bloom: true },
};
