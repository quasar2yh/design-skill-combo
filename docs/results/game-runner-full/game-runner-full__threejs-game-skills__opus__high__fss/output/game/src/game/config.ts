// All tuned gameplay constants live here. Values marked "spec" come straight from
// the design document; values marked "tuned" were adjusted for feel (see README).

export const LANES = [-1, 0, 1] as const;
export const LANE_WIDTH = 2.5; // spec
export const LANE_CHANGE_TIME = 0.15; // spec, ease-out

export const JUMP_HEIGHT = 1.6; // spec
export const JUMP_TIME = 0.6; // spec (total airtime)
export const JUMP_VELOCITY = (4 * JUMP_HEIGHT) / JUMP_TIME;
export const GRAVITY = (8 * JUMP_HEIGHT) / (JUMP_TIME * JUMP_TIME);
export const JUMP_BUFFER = 0.12; // spec: 120 ms landing buffer
export const SLIDE_TIME = 0.7; // spec
export const FAST_FALL_SPEED = 22; // tuned: slide pressed in the air slams down

export const START_SPEED = 12; // spec
export const SPEED_STEP_TIME = 30; // spec
export const SPEED_STEP_MULT = 1.1; // spec
export const MAX_SPEED = 24; // spec
export const SPEED_RAMP_TIME = 1.5; // tuned: each +10% step is eased in over 1.5 s

export const START_LIVES = 3; // spec
export const HIT_INVULN_TIME = 1.5; // spec
export const HITSTOP_TIME = 0.08; // spec
export const SHAKE_TIME = 0.25; // spec

// Fairness forgiveness (tuned, pass 2 — from bot playtests)
export const LATE_PRESS_GRACE_TIME = 0.05; // jump/slide pressed ≤ ~1 frame after first contact still counts…
export const LATE_PRESS_GRACE_DIST = 0.45; // …but never more than 45 cm of overlap
export const POWER_END_GRACE = 0.6; // brief blink-invulnerability when the blessing runs out
export const RESUME_HOLD = 0.6; // world stays frozen this long after unpausing

export const FIREFLY_POINTS = 10; // spec
export const COMBO_WINDOW = 1.0; // spec
export const COMBO_MAX = 3; // spec

export const POWER_MIN_INTERVAL = 20; // spec
export const POWER_MAX_INTERVAL = 30; // spec
export const POWER_DURATION = 5; // spec
export const POWER_WARN_TIME = 1; // spec

export const MIN_REACTION_TIME = 0.8; // spec fairness floor
export const SINGLE_LANE_ONLY_UNTIL = 20; // spec
export const FIRST_OBSTACLE_TIME = 3.2; // tuned: short safe intro segment
export const SPAWN_AHEAD = 96; // metres ahead the spawner fills (hidden in fog)
export const DESPAWN_BEHIND = 14; // metres behind the fox before recycling

export const FOG_NEAR = 34; // tuned: crisp until ~35 m, hazy past 40 m
export const FOG_FAR = 88;

export const CAMERA_BACK = 6; // spec
export const CAMERA_HEIGHT = 3; // spec
export const FOV_MIN = 60; // spec
export const FOV_MAX = 72; // spec
export const CAMERA_LANE_DAMPING = 9; // tuned: exp damping rate (≈110 ms lag)

// Fox hurtbox (slightly smaller than the mesh: forgiving contact)
export const FOX_HALF_WIDTH = 0.28;
export const FOX_HALF_DEPTH = 0.38;
export const FOX_STAND_HEIGHT = 1.0;
export const FOX_SLIDE_HEIGHT = 0.5;

export const BEST_SCORE_KEY = 'moonfox-runner.best';
