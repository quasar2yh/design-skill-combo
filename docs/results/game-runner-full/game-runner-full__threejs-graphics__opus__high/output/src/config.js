// 게임 수치 — 지각/역할별로 묶음. 기획서 1차 사양을 기본값으로 두고,
// 조정한 값은 주석에 "조정:"으로 표시했다.

export const CFG = {
  // ── 조작 ─────────────────────────────────────────
  laneWidth: 2.5,          // 차선 간격 (m)
  laneChangeTime: 0.15,    // 차선 이동 (s, ease-out)
  jumpHeight: 1.6,         // 점프 높이 (m)
  jumpTime: 0.6,           // 체공 시간 (s)
  jumpBuffer: 0.12,        // 착지 전 입력 버퍼 (s)
  slideTime: 0.7,          // 슬라이드 (s)
  fastFallSpeed: 20,       // 공중 슬라이드 입력 시 급강하 초기 속도 (m/s)
  fastFallGravityMul: 2.6, // 급강하 중 중력 배수

  // ── 속도 ─────────────────────────────────────────
  speedStart: 12,          // 시작 속도 (m/s)
  speedStepEvery: 30,      // 몇 초마다
  speedStepMul: 1.1,       // +10%
  speedMax: 24,            // 최대 (m/s)
  speedRampTime: 1.5,      // 조정: 단계 상승을 1.5초에 걸쳐 부드럽게 (순간 가속 튐 방지)

  // ── 규칙 ─────────────────────────────────────────
  lives: 3,
  hitInvuln: 1.5,          // 피격 후 무적 (s)
  comboWindow: 1.0,        // 콤보 유지 시간 (s)
  comboMax: 3,
  distScore: 1,            // 1m당 점수
  fireflyScore: 10,
  powerMin: 20,            // 달의 가호 등장 간격 (s)
  powerMax: 30,
  powerDuration: 5,        // 무적 (s)
  powerBlink: 1,           // 끝나기 전 깜빡임 (s)
  powerEndGrace: 0.25,     // 조정: 가호가 장애물 한가운데서 끝날 때를 위한 조용한 유예

  // ── 공정성 / 생성 ───────────────────────────────
  minReaction: 0.8,        // 연속 장애물 사이 최소 반응 시간 (s)
  singleLaneUntil: 20,     // 처음 20초는 한 차선 장애물만
  firstRowDistance: 55,    // 첫 장애물까지 거리 (m)
  spawnAhead: 95,          // 생성 지평선 (m) — 안개 끝(62m) 뒤에서 생성되어 팝인 없음
  despawnBehind: 8,

  // ── 게임 필 ──────────────────────────────────────
  hitStop: 0.08,           // 히트스톱 (s)
  shakeTime: 0.25,         // 화면 흔들림 (s)
  shakeAmp: 0.22,          // 흔들림 진폭 (m)
  flashTime: 0.3,          // 붉은 번쩍임 (s)

  // ── 플레이어 판정 상자 (m) ───────────────────────
  player: { halfX: 0.36, halfZ: 0.42, height: 1.1, slideHeight: 0.5 },

  // ── 카메라 ───────────────────────────────────────
  cam: { back: 6, height: 3, fovMin: 60, fovMax: 72, followRate: 9, lookAhead: 10, lookHeight: 1.0 },

  // ── 대기 ─────────────────────────────────────────
  fogNear: 18,
  fogFar: 62,              // 40m에서 안개 약 50%, 62m 이후 완전히 가려짐
};

// 장애물 판정 (hd = 진행 방향 반 깊이, hx = 좌우 반 폭, y0~y1 = 높이 범위)
// 판정은 보이는 모양보다 살짝 작게 잡아 억울한 충돌을 줄였다.
export const OB = {
  log:    { hd: 0.40, hx: 1.0, y0: 0.0,  y1: 0.72 },  // 점프로 넘음 (보이는 높이 0.84)
  rock:   { hd: 0.78, hx: 0.95, y0: 0.0, y1: 2.1 },   // 점프로 못 넘음 (점프 1.6m)
  branch: { hd: 0.35, hx: 1.05, y0: 0.92, y1: 1.9 },  // 서 있으면(1.1) 닿고 슬라이드(0.5)면 통과
};
export const WIDE_HX = 4.4;   // 세 차선 전체 장애물 반 폭

export const laneX = (i) => (i - 1) * CFG.laneWidth;

// 점프 물리: 높이 H, 체공 T → v0 = 4H/T, g = 8H/T²
export const JUMP_V0 = (4 * CFG.jumpHeight) / CFG.jumpTime;
export const GRAVITY = (8 * CFG.jumpHeight) / (CFG.jumpTime * CFG.jumpTime);

// 속도 단계 (연속·단조 증가). 30초마다 단계가 오르며 speedRampTime 동안 보간된다.
export function speedLevel(t) {
  if (t <= 0) return 0;
  const k = Math.floor(t / CFG.speedStepEvery);
  if (k === 0) return 0;
  const r = Math.min(1, (t - k * CFG.speedStepEvery) / CFG.speedRampTime);
  const sm = r * r * (3 - 2 * r);
  return k - 1 + sm;
}

export function speedAt(t) {
  return Math.min(CFG.speedMax, CFG.speedStart * Math.pow(CFG.speedStepMul, speedLevel(t)));
}
