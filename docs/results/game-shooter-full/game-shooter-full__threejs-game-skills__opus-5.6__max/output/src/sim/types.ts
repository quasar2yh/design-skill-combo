export const Kind = { Rusher: 0, Sniper: 1, Splitter: 2, Mini: 3 } as const;
export type KindId = (typeof Kind)[keyof typeof Kind];

export type UpgradeId = 'fireRate' | 'moveSpeed' | 'pierce' | 'heal' | 'dashCooldown' | 'split';

export type Phase =
  | 'ready' // 시작 화면
  | 'intro' // 웨이브 이름 표시
  | 'fight'
  | 'rest' // 웨이브 뒤 5초
  | 'choose' // 강화 선택(시뮬레이션 정지)
  | 'won'
  | 'dead';

/** 무엇에 맞았는지. 게임 오버 화면의 조언에 쓴다 */
export type HurtCause = 'contact' | 'sniper' | 'barrage' | 'boss';

/** 키보드·마우스와 터치가 똑같이 만들어 내는 의도 */
export interface Intent {
  moveX: number;
  moveZ: number;
  /** 조준하는 월드 좌표 */
  aimX: number;
  aimZ: number;
  fire: boolean;
  /** 이번 프레임에 대시를 눌렀는지 */
  dash: boolean;
}

export interface Enemy {
  active: boolean;
  id: number;
  kind: KindId;
  x: number;
  z: number;
  vx: number;
  vz: number;
  /** 넉백 속도(따로 감쇠) */
  kx: number;
  kz: number;
  yaw: number;
  hp: number;
  radius: number;
  flash: number;
  age: number;
  stun: number;
  /** 갓 나온 드론이 피해를 주지 않는 시간 */
  grace: number;
  state: 'enter' | 'move' | 'aim';
  timer: number;
  aimDx: number;
  aimDz: number;
  aimLen: number;
  locked: boolean;
  strafe: number;
  strafeTimer: number;
  flank: number;
  seed: number;
  gate: number;
}

export interface SummonMark {
  x: number;
  z: number;
}

export type SimEvent =
  | { type: 'shot'; x: number; z: number; dx: number; dz: number; count: number }
  | { type: 'hit'; x: number; z: number; dx: number; dz: number; armored: boolean; boss: boolean }
  | { type: 'wallHit'; x: number; z: number; nx: number; nz: number; hostile: boolean }
  | { type: 'kill'; x: number; z: number; dx: number; dz: number; kind: KindId; score: number }
  | { type: 'playerHit'; x: number; z: number; fromX: number; fromZ: number; hp: number; cause: HurtCause }
  | { type: 'playerDead'; x: number; z: number }
  | { type: 'dash'; x: number; z: number; dx: number; dz: number }
  | { type: 'dashReady' }
  | { type: 'gateWarn'; gate: number; count: number }
  | { type: 'spawn'; x: number; z: number; kind: KindId; portal: boolean }
  | { type: 'sniperAim'; x: number; z: number }
  | { type: 'sniperLock'; x: number; z: number }
  | { type: 'sniperShot'; x: number; z: number; dx: number; dz: number }
  | { type: 'waveStart'; wave: number; boss: boolean }
  | { type: 'waveClear'; wave: number; noHit: boolean; bonus: number }
  | { type: 'choose' }
  | { type: 'upgrade'; id: UpgradeId }
  | { type: 'bossWarn'; pattern: 'barrage' | 'charge' | 'summon' }
  | { type: 'bossVolley'; x: number; z: number }
  | { type: 'bossCharge'; x: number; z: number; dx: number; dz: number }
  | { type: 'bossCrash'; x: number; z: number; dx: number; dz: number }
  | { type: 'bossOpen'; x: number; z: number }
  | { type: 'bossClose' }
  | { type: 'bossPhase2'; x: number; z: number }
  | { type: 'bossKilled'; x: number; z: number }
  | { type: 'bulletsCleared' };
