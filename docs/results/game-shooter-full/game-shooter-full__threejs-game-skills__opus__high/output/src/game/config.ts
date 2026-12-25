// All tunable numbers in one place. Values marked "spec" come straight from the
// design doc; values marked "tuned" were adjusted for feel (see final notes).

export const ARENA_HALF = 20; // 40 x 40 m deck (spec)
export const PLAYER_BOUND = ARENA_HALF - 0.7;

export const COLORS = {
  playerBullet: 0x3ee6ff, // spec
  enemyBullet: 0xff7a1a, // spec
  telegraph: 0xff2a2a,
  emergency: 0xff3b2f,
  reactor: 0x3aa8ff,
  hacked: 0xff2d6f,
};

export const PLAYER = {
  maxHp: 5, // spec
  speed: 7, // spec, m/s
  accelTime: 0.08, // spec, seconds to reach top speed
  radius: 0.55,
  hurtInvuln: 1.0, // spec
  fireRate: 8, // spec, shots per second
  bulletSpeed: 30, // spec, m/s
  spreadDeg: 2, // spec, +-degrees
  bulletLife: 0.9, // 27 m range
  bulletDamage: 1,
  dashDistance: 6, // spec
  dashTime: 0.15, // spec
  dashCooldown: 2.0, // spec
  dashCooldownMin: 0.5,
  muzzleHeight: 1.15,
};

export const CAMERA = {
  pitchDeg: 55, // spec
  height: 18, // spec
  lead: 2, // spec, metres toward aim direction
  fov: 46,
  followLag: 0.12, // seconds (exponential smoothing time constant)
};

export type EnemyKind = 'rusher' | 'sniper' | 'splitter' | 'mini';

export interface EnemyDef {
  hp: number;
  speed: number;
  radius: number;
  score: number;
  contactDamage: number;
}

export const ENEMY: Record<EnemyKind, EnemyDef> = {
  rusher: { hp: 2, speed: 5, radius: 0.5, score: 100, contactDamage: 1 }, // spec
  sniper: { hp: 3, speed: 3, radius: 0.55, score: 150, contactDamage: 1 }, // spec
  splitter: { hp: 4, speed: 4, radius: 0.7, score: 200, contactDamage: 1 }, // spec
  mini: { hp: 1, speed: 5.6, radius: 0.36, score: 50, contactDamage: 1 }, // split product
};

export const SNIPER = {
  keepDistance: 12, // spec
  telegraph: 1.2, // spec — total warning time before the shot
  lockTime: 0.35, // tuned: last part of the warning the line stops tracking
  firstShotMin: 0.7, // tuned: snipers start their first telegraph soon after reaching the deck
  firstShotMax: 1.5,
  cooldownMin: 2.2,
  cooldownMax: 3.4,
  bulletSpeed: 24,
};

export const BOSS = {
  hp: 200, // tuned from spec 120: stacked upgrades (2-way + fire rate) melted 120 HP in ~19 s
  speed: 2, // spec
  radius: 1.7,
  hoverY: 2.4,
  score: 5000,
  armor: 0.35, // tuned: damage multiplier while the core is shielded (1.0 when exposed after a charge)
};

export const FEEL = {
  hitFlash: 0.06, // spec, 60 ms
  knockback: 3.2, // m/s impulse, decays quickly
  killHitstop: 0.04, // spec, 40 ms
  hitstopScale: 0.05,
  hitstopMinGap: 0.12, // tuned: avoid a stutter chain when many enemies die together
  bossSlowmo: 0.3, // spec
  bossSlowmoScale: 0.2,
  traumaHurt: 0.62,
  traumaKill: 0.16,
};

export const WAVES = {
  restTime: 5, // spec
  spawnInterval: 1.35, // tuned: seconds between spawn groups at wave 1 (shrinks per wave)
};

export const POOL = {
  enemies: 96,
  playerBullets: 220,
  enemyBullets: 320,
  sparks: 900,
  debris: 260,
  rings: 32,
  telegraphs: 12,
};
