// 게임 전체 수치. 기획서 1차 사양을 출발점으로 하며, 조정한 값은 README.md에 기록.
export const CFG = {
  // 차선
  laneCount: 3,
  laneWidth: 2.5,          // m
  laneMoveTime: 0.15,      // s, ease-out

  // 점프 (높이 1.6m, 체공 0.6s → v0 = 4h/T, g = 8h/T²)
  jumpHeight: 1.6,
  jumpTime: 0.6,
  jumpBuffer: 0.12,        // s, 착지 전 입력 버퍼
  slideTime: 0.7,
  fastFallSpeed: 22,       // m/s, 공중 슬라이드 입력 시 하강 속도

  // 속도
  startSpeed: 12,
  speedStepTime: 30,       // s마다
  speedStepRate: 1.10,     // +10%
  maxSpeed: 24,

  // 목숨 · 무적
  lives: 3,
  hitInvuln: 1.5,
  hitStop: 0.08,
  shakeTime: 0.25,
  shakeAmp: 0.35,

  // 점수
  pointsPerMeter: 1,
  fireflyPoints: 10,
  comboWindow: 1.0,        // s
  comboX2At: 4,            // 연속 n번째부터 ×2
  comboX3At: 8,            // 연속 n번째부터 ×3

  // 파워업
  powerMin: 20,
  powerMax: 30,
  powerDuration: 5,
  powerWarn: 1,

  // 장애물 · 공정성
  minReactionTime: 0.8,    // s, 연속 장애물 사이 최소 반응 시간
  singleOnlyUntil: 20,     // s, 이 시간 전에는 한 차선짜리만
  spawnAhead: 78,          // m, 이 거리까지 미리 배치
  firstRowDistance: 42,    // m, 첫 장애물 위치

  // 카메라
  camBack: 6,
  camHeight: 3,
  fovMin: 60,
  fovMax: 72,
  camLaneDamp: 9,          // 1/s, 클수록 빨리 따라옴

  // 안개
  fogNear: 14,
  fogFar: 58,
};

export const PALETTE = {
  night: 0x1b2a4a,
  forest: 0x0f1d1a,
  moon: 0xcfe3ff,
  firefly: 0xffd86b,
};

// 장애물 치수 (충돌 박스 기준)
export const OBST = {
  log:    { depth: 0.76, yMin: 0.0, yMax: 0.72 },  // 점프로 넘기
  branch: { depth: 0.5,  yMin: 1.0, yMax: 1.75 },  // 슬라이드로 지나기
  rock:   { depth: 1.3,  yMin: 0.0, yMax: 1.6 },   // 차선 이동으로 피하기
};

export function laneX(lane) {
  return (lane - 1) * CFG.laneWidth;
}

// 경과 시간 t(초)에서의 목표 속도. 30초마다 +10%를 연속 곡선으로 적용(계단 대신 부드럽게).
export function speedAt(t) {
  const s = CFG.startSpeed * Math.pow(CFG.speedStepRate, t / CFG.speedStepTime);
  return Math.min(CFG.maxSpeed, s);
}
