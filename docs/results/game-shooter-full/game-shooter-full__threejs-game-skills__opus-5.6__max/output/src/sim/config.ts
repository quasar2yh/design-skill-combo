/**
 * 기획서 수치 모음. 순서는 기획서 표를 따른다.
 * 기획서와 다르게 잡은 값과 기획서에 없어서 정한 값에는 이유를 함께 적었다.
 */
export const CFG = {
  /** 플레이어 · 조작 */
  player: {
    hp: 5,
    speed: 7, // m/s
    accelTime: 0.08, // 최고 속도까지 걸리는 시간(초)
    fireRate: 8, // 발/초
    bulletSpeed: 30, // m/s
    spreadDeg: 2, // ±도
    dashDistance: 6, // m
    dashTime: 0.15, // 초, 이 동안 무적
    dashCooldown: 2, // 초
    dashBuffer: 0.12, // 재사용이 이만큼 남았을 때 누른 대시는 기억했다가 바로 실행
    hitInvuln: 1, // 피격 뒤 무적(초)
    radius: 0.45, // 피격 판정 반지름. 보이는 몸통(약 0.75m)보다 작게 잡았다
    bulletRadius: 0.16,
    /** 맞으면 주변 드론을 밀어내 한 번에 여러 대가 겹쳐 때리는 상황을 막는다 */
    hitRepulseRadius: 3.4,
    hitRepulseSpeed: 10,
  },

  /** 경기장 */
  arena: {
    half: 20, // 40×40m
    gateWidth: 5.2,
    spawnDistance: 24.5, // 게이트 바깥, 드론이 나타나는 거리
    reactorRadius: 2.6,
  },

  /** 카메라 */
  camera: {
    pitchDeg: 55,
    height: 18,
    lead: 2, // 조준 방향으로 앞서 보여 주는 거리
    fov: 47,
    followTau: 0.1, // 따라오는 부드러움(초). 작을수록 즉각적
    leadTau: 0.22,
    /** 원근 때문에 화면 아래쪽 시야가 짧다. 그만큼 화면 중심을 아래로 내린다 */
    southBias: 1.1,
  },

  /** 적 */
  rusher: { hp: 2, speed: 5, radius: 0.58, score: 100, accel: 7, knock: 3.4 },
  sniper: {
    hp: 3,
    speed: 3,
    radius: 0.58,
    score: 200,
    accel: 5,
    knock: 3,
    keepDistance: 12,
    aimTime: 1.2, // 붉은 조준선 예고
    lockTime: 0.4, // 예고의 마지막 구간. 조준선이 고정되고 깜빡인다
    cooldown: [1.7, 2.6] as const,
    bulletSpeed: 26,
    maxAiming: 3, // 동시에 조준하는 수. 조준선이 겹쳐 못 읽는 상황을 막는다
  },
  splitter: { hp: 4, speed: 4, radius: 0.82, score: 150, accel: 5, knock: 1.9 },
  mini: { hp: 1, speed: 5, radius: 0.42, score: 50, accel: 8, knock: 4, graceTime: 0.45, burst: 7.5 },

  boss: {
    hp: 120,
    speed: 2,
    radius: 1.9,
    score: 5000,
    phase2At: 0.5,
    /** 패턴 중에는 장갑이 닫혀 피해가 줄고, 패턴 사이에 열린다("빈틈에 공격") */
    armoredDamage: 0,
    /** 한 번 열렸을 때 이만큼 맞으면 장갑을 일찍 닫는다. 강화를 몰아 준 판에서도 패턴을 고루 보게 한다 */
    windowCap: 14,
    /** 부딪혀 멈춘 동안의 상한. 돌진을 상자로 유도한 보상이라 더 크게 잡았다 */
    crashCap: 28,
    enterTime: 2.6,
    rest: [1.5, 1.05] as const, // 1페이즈, 2페이즈
    barrage: {
      telegraph: [0.85, 0.65] as const,
      volleys: [3, 4] as const,
      interval: [0.5, 0.36] as const,
      count: [16, 18] as const,
      speed: [6.6, 7.4] as const,
    },
    charge: {
      telegraph: [0.95, 0.7] as const,
      lockTime: [0.4, 0.32] as const,
      speed: [19, 23] as const,
      maxDistance: 17,
      repeats: [1, 2] as const,
      crashStun: 1.7, // 상자·반응로·난간에 부딪히면 이만큼 더 무방비
    },
    summon: {
      telegraph: 1,
      rushers: [4, 5] as const,
      maxAdds: 12,
    },
  },

  /**
   * 웨이브. t는 웨이브 시작 뒤 초, gates는 동시에 여는 게이트 수. 적의 수는 기획서 그대로다.
   * 조금씩 흘려보내면 화면이 자주 비어서, 몇 무리로 뭉쳐 한꺼번에 들이닥치게 했다.
   */
  waves: [
    {
      groups: [
        { t: 0, rusher: 4 },
        { t: 3.8, rusher: 4, gates: 2 },
      ],
    },
    {
      groups: [
        { t: 0, rusher: 5, gates: 2 },
        { t: 4, sniper: 1, rusher: 2, gates: 2 },
        { t: 7.6, sniper: 1, rusher: 3, gates: 3 },
      ],
    },
    {
      groups: [
        { t: 0, splitter: 2, rusher: 2, gates: 2 },
        { t: 5.2, splitter: 2, rusher: 6, gates: 3 },
      ],
    },
    {
      groups: [
        { t: 0, rusher: 5, sniper: 1, gates: 3 },
        { t: 4.6, splitter: 2, sniper: 1, rusher: 1, gates: 3 },
        { t: 9.6, splitter: 2, sniper: 2, rusher: 4, gates: 4 },
      ],
    },
    {
      groups: [
        { t: 0, rusher: 6, sniper: 1, splitter: 1, gates: 3 },
        { t: 5, splitter: 3, sniper: 2, rusher: 2, gates: 3 },
        { t: 11, splitter: 2, sniper: 3, rusher: 4, gates: 4 },
      ],
    },
  ] as WaveDef[],

  flow: {
    introTime: 1.5, // 웨이브 이름을 보여 주는 시간
    bossIntroTime: 2.2,
    restTime: 5, // 웨이브가 끝난 뒤 쉬는 시간
    gateWarn: 0.9, // 드론이 나오기 전 게이트 경보
    spawnGap: 0.24,
    /** 남은 적이 이 수 이하이면 다음 무리를 앞당겨 빈 시간을 줄인다 */
    hurryBelow: 2,
    /** 화면 밖에 있는 드론은 이 배율로 서둘러 온다. 화면에 들어오면 기획서 속도로 돌아간다 */
    offscreenBoost: 1.9,
  },

  upgrades: {
    fireRate: 1.2,
    moveSpeed: 1.1,
    heal: 2,
    dashCooldown: 0.5,
    dashCooldownMin: 0.5,
    splitAngleDeg: 3.2,
    maxPierce: 3,
  },

  score: {
    waveClear: 300, // × 웨이브 번호
    noHitWave: 500,
    hpBonus: 500, // 승리했을 때 남은 체력 1당
    accuracyBonus: 20, // 승리했을 때 명중률 1%당
  },

  /** 게임 필 */
  feel: {
    hitFlash: 0.06,
    killHitstop: 0.04,
    /** 여러 대가 한꺼번에 터질 때 멈춤이 이어 붙지 않게 하는 최소 간격 */
    hitstopGap: 0.11,
    bossSlowmo: 0.3,
    bossSlowmoScale: 0.12,
    shakeHurt: 0.85,
    shakeKill: 0.16,
    shakeShot: 0.03,
  },

  /** 오브젝트 풀 */
  pool: { enemies: 96, playerBullets: 320, enemyBullets: 320 },
};

export interface WaveGroup {
  t: number;
  rusher?: number;
  sniper?: number;
  splitter?: number;
  gates?: number;
}

export interface WaveDef {
  groups: WaveGroup[];
}

/** 화물 상자 8개: 중심 x, z, 반폭, 반깊이, 높이, 회전(rad), 색 종류 */
export const CRATES = [
  { x: -9.6, z: -7.6, hw: 1.9, hd: 0.95, h: 1.55, rot: 0.32, style: 0 },
  { x: 9.2, z: -9.4, hw: 0.95, hd: 1.9, h: 1.55, rot: 0.12, style: 1 },
  { x: 10.6, z: 6.6, hw: 1.9, hd: 0.95, h: 1.55, rot: -0.2, style: 2 },
  { x: -8.8, z: 9, hw: 1.15, hd: 1.15, h: 1.35, rot: 0.5, style: 3 },
  { x: -14.4, z: 1.4, hw: 0.95, hd: 1.9, h: 1.55, rot: 0, style: 2 },
  { x: 14.6, z: -1.6, hw: 1.15, hd: 1.15, h: 1.35, rot: 0.2, style: 0 },
  { x: 2, z: -13.6, hw: 1.9, hd: 0.95, h: 1.55, rot: 0.06, style: 3 },
  { x: -1.6, z: 13.8, hw: 1.9, hd: 0.95, h: 1.55, rot: -0.1, style: 1 },
] as const;

/** 게이트 네 곳: 북(화면 위) · 동 · 남 · 서 */
export const GATES = [
  { id: 0, name: '북', dx: 0, dz: -1 },
  { id: 1, name: '동', dx: 1, dz: 0 },
  { id: 2, name: '남', dx: 0, dz: 1 },
  { id: 3, name: '서', dx: -1, dz: 0 },
] as const;
