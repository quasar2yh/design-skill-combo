/**
 * 기획서 수치를 한곳에 모은 파일.
 * 손맛 조정은 여기서만 하고, 기획서와 다른 값에는 [조정] 표시와 이유를 남긴다.
 */

export const LANE = {
  count: 3,
  /** 차선 간격(m) */
  width: 2.5,
  /** 차선 이동 시간(초), ease-out */
  moveTime: 0.15,
} as const;

export const JUMP = {
  /** 최고 높이(m) */
  height: 1.6,
  /** 체공 시간(초) */
  airTime: 0.6,
  /** 착지 전 이 시간 안에 누른 점프는 착지 순간 실행(초) */
  buffer: 0.12,
  /** 공중에서 슬라이드를 눌렀을 때의 하강 속도(m/s) */
  fastFall: 24,
} as const;

/** 높이 h, 체공 T에서 중력과 초속을 역산한다. g = 8h/T², v0 = 4h/T */
export const GRAVITY = (8 * JUMP.height) / (JUMP.airTime * JUMP.airTime);
export const JUMP_VELOCITY = (4 * JUMP.height) / JUMP.airTime;

export const SLIDE = {
  duration: 0.7,
} as const;

export const SPEED = {
  start: 12,
  max: 24,
  /** 30초마다 +10%(복리) */
  stepEvery: 30,
  stepGain: 0.1,
  /** [조정] 계단식으로 뚝 오르지 않게 2초에 걸쳐 올린다. 30초 경계와 +10% 폭은 기획서 그대로. */
  rampTime: 2,
} as const;

export const LIVES = 3;

export const HIT = {
  invincible: 1.5,
  hitstop: 0.08,
  shake: 0.25,
} as const;

export const SCORE = {
  perMeter: 1,
  firefly: 10,
  comboWindow: 1,
  comboMax: 3,
} as const;

export const MOON = {
  /** 등장 간격(초) */
  every: [20, 30] as const,
  duration: 5,
  /** 끝나기 전 깜빡이며 알리는 시간(초)과 초당 깜빡이는 횟수 */
  warn: 1,
  blinkRate: 4,
} as const;

export const FAIR = {
  /** 연달아 나오는 장애물 사이에 남아야 하는 최소 반응 시간(초) */
  minReaction: 0.8,
  /** 처음 이 시간 동안은 한 차선짜리 장애물만 "내보낸다"(생성 시점 기준) */
  singlesUntil: 20,
} as const;

/** 플레이어 충돌 상자. 보이는 몸보다 조금 작게 잡아 스치는 충돌을 봐준다. */
export const PLAYER_BOX = {
  halfWidth: 0.32,
  halfLength: 0.4,
  height: 1.05,
  slideHeight: 0.55,
} as const;

/** 장애물 충돌 상자(m). yMin/yMax는 지면 기준 높이. */
export const OBSTACLE_BOX = {
  log: { halfDepth: 0.32, yMin: 0, yMax: 0.62, halfWidth: { 1: 1.02, 3: 3.7 } },
  branch: { halfDepth: 0.36, yMin: 0.95, yMax: 3.2, halfWidth: { 1: 1.05, 3: 3.7 } },
  rock: { halfDepth: 0.72, yMin: 0, yMax: 2.3, halfWidth: { 1: 0.98, 2: 2.2 } },
} as const;

/** 길 앞쪽으로 장애물을 미리 내보내는 거리(m). 안개가 완전히 덮는 거리보다 멀다. */
export const SPAWN_AHEAD = 112;
/** 지나간 물체를 풀로 돌려보내는 거리(m) */
export const DESPAWN_BEHIND = 12;

export const CAMERA = {
  back: 6,
  height: 3,
  fovSlow: 60,
  fovFast: 72,
} as const;

export const FOG = {
  near: 40,
  far: 108,
} as const;

export const PALETTE = {
  night: '#1b2a4a',
  forest: '#0f1d1a',
  moon: '#cfe3ff',
  firefly: '#ffd86b',
  hurt: '#ff3b30',
} as const;

export const STORAGE = {
  best: 'moonlit-fox.best',
  muted: 'moonlit-fox.muted',
  learned: 'moonlit-fox.learned',
} as const;

/** 시뮬레이션 고정 스텝(초) */
export const FIXED_DT = 1 / 120;

export const laneX = (lane: number): number => (lane - 1) * LANE.width;
