/** Tuned gameplay constants. Distances in metres, times in seconds. */
export const LANES = [-2.2, 0, 2.2] as const;
export const LANE_WIDTH = 2.2;

export const RUN = {
  /** A full night: surviving this long reaches dawn and ends the run as a win. */
  dawnTime: 180,
  startSpeed: 14,
  maxSpeed: 40,
  linearAccel: 0.14,
  quadAccel: 0.00012,
  attractSpeed: 9,
  lives: 3,
  invulnTime: 1.5,
  hitstop: 0.09,
  hitSlowdown: 0.82,
  speedRecover: 2.2,
  speedMilestone: 30,
};

export const FOX = {
  laneSharpness: 16,
  gravity: 40,
  jumpVelocity: 11,
  fastFallVelocity: -22,
  slideTime: 0.72,
  standHeight: 1.05,
  slideHeight: 0.5,
  halfWidth: 0.38,
  halfDepth: 0.55,
  inputBuffer: 0.16,
};

export const SCORE = {
  firefly: 10,
  perMetre: 1,
  comboStep: 8,
  maxMultiplier: 5,
  comboWindow: 4,
  smashBonus: 25,
  dawnBonus: 1000,
  lifeBonus: 300,
};

export const DASH = {
  perFirefly: 0.03,
  duration: 3.5,
  speedBoost: 1.25,
  magnetRadius: 6.5,
};

export const TRACK = {
  spawnAhead: 100,
  despawnBehind: 10,
  firstRow: 60,
  gapTimeStart: 1.45,
  gapTimeEnd: 0.78,
  gapTimeRamp: 150,
  breatherEvery: 7,
};

export const FIREFLY = {
  collectRadius: 0.95,
  hoverHeight: 0.95,
  spacing: 2.3,
};

export function speedAt(t: number): number {
  return Math.min(RUN.maxSpeed, RUN.startSpeed + t * RUN.linearAccel + t * t * RUN.quadAccel);
}

/** Difficulty tier 0..3 from elapsed run time. */
export function tierAt(t: number): number {
  if (t < 25) return 0;
  if (t < 60) return 1;
  if (t < 110) return 2;
  return 3;
}
