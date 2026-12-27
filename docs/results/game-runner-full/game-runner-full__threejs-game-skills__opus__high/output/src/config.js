// 모든 튜닝 수치를 한곳에. 기획서 수치 = 주석의 [사양], 조정한 값은 [조정] 표시.
export const CONFIG = {
  lanes: 3,
  laneWidth: 2.5, // [사양] 차선 간격 2.5m
  laneChangeTime: 0.15, // [사양] 0.15초 ease-out

  jumpHeight: 1.6, // [사양]
  jumpTime: 0.6, // [사양] 체공 0.6초
  jumpBuffer: 0.12, // [사양] 착지 전 120ms 입력 버퍼
  slideTime: 0.7, // [사양]
  fastFallSpeed: 16, // 공중 슬라이드 입력 시 즉시 낙하 속도(m/s)
  fastFallGravityMul: 3.2,

  startSpeed: 12, // [사양]
  speedGrowth: 1.1, // [사양] 30초마다 +10%
  speedGrowthPeriod: 30,
  maxSpeed: 24, // [사양]

  lives: 3, // [사양]
  hitInvuln: 1.5, // [사양] 1.5초 무적(깜빡임)

  pointsPerMeter: 1, // [사양]
  fireflyPoints: 10, // [사양]
  comboWindow: 1.0, // [사양] 1초 안 연속 수집
  comboMaxMult: 3, // [사양] ×3 최대

  powerMinInterval: 20, // [사양]
  powerMaxInterval: 30,
  powerDuration: 5, // [사양]
  powerWarn: 1, // [사양] 끝나기 1초 전 깜빡임

  minReaction: 0.8, // [사양] 연속 장애물 사이 최소 반응 시간(초)
  singleLaneOnlyUntil: 20, // [사양] 처음 20초 한 차선짜리만
  firstRowDistance: 50, // 시작 후 첫 장애물까지(≈4초)
  spawnAhead: 88, // 이 거리 앞까지 미리 생성(안개 끝 64m 너머에서 등장)
  despawnBehind: 12,

  camBack: 6, // [사양]
  camHeight: 3, // [사양]
  fovMin: 60, // [사양]
  fovMax: 72, // [사양]
  camLaneDamping: 7.5, // 차선 추적 감쇠(1/s) — 클수록 빠르게 따라옴
  camLookAhead: 8,

  hitstop: 0.08, // [사양] 80ms
  shakeTime: 0.25, // [사양]
  shakeAmp: 0.32,
  hitFlashTime: 0.3,

  fogNear: 18, // [사양 해석] 40m 지점에서 약 절반 흐림, 64m에서 완전 안개
  fogFar: 64,

  palette: {
    night: 0x1b2a4a, // 밤하늘 남색
    shadow: 0x0f1d1a, // 숲 그림자
    moon: 0xcfe3ff, // 달빛
    firefly: 0xffd86b, // 반딧불
  },
};

/** 차선 인덱스(0,1,2) → x 좌표 */
export function laneX(lane) {
  return (lane - 1) * CONFIG.laneWidth;
}

// 속도 곡선: v(t) = v0 · 1.1^(t/30) 을 거리 함수로 바꾸면 dv/dD = ln(1.1)/30 (상수) → v(D)는 거리에 선형.
// 같은 곡선을 시간 대신 거리로 표현하면, 생성기가 줄의 위치만으로 도착 속도/시간을 정확히 계산할 수 있다.
const K = Math.log(CONFIG.speedGrowth) / CONFIG.speedGrowthPeriod; // 1/s
const D_CAP = (CONFIG.maxSpeed - CONFIG.startSpeed) / K;
const T_CAP = Math.log(CONFIG.maxSpeed / CONFIG.startSpeed) / K;

export function speedAtDistance(d) {
  return Math.min(CONFIG.maxSpeed, CONFIG.startSpeed + Math.max(0, d) * K);
}

/** 거리 d에 도착하는 플레이 시간(초). 히트스톱 등 게임 시간 정지와 무관하게 정확. */
export function timeAtDistance(d) {
  if (d <= 0) return 0;
  if (d < D_CAP) return Math.log(speedAtDistance(d) / CONFIG.startSpeed) / K;
  return T_CAP + (d - D_CAP) / CONFIG.maxSpeed;
}
