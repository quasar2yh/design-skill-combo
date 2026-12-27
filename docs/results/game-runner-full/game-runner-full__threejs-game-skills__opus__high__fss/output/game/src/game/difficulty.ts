import {
  MAX_SPEED,
  SPEED_RAMP_TIME,
  SPEED_STEP_MULT,
  SPEED_STEP_TIME,
  START_SPEED,
} from './config';

/** Target speed of step n (0 = start). */
export function stepSpeed(step: number): number {
  return Math.min(MAX_SPEED, START_SPEED * Math.pow(SPEED_STEP_MULT, step));
}

export function speedStepAt(time: number): number {
  return Math.floor(Math.max(0, time) / SPEED_STEP_TIME);
}

/**
 * Run speed as a pure function of run time: +10% every 30 s, each step eased in
 * linearly over SPEED_RAMP_TIME, capped at MAX_SPEED. Because distance is the
 * integral of this curve, the spawner can compute exact arrival times.
 */
export function speedAt(time: number): number {
  const t = Math.max(0, time);
  const n = speedStepAt(t);
  const base = stepSpeed(n);
  if (n === 0) return base;
  const into = t - n * SPEED_STEP_TIME;
  if (into >= SPEED_RAMP_TIME) return base;
  const prev = stepSpeed(n - 1);
  return prev + (base - prev) * (into / SPEED_RAMP_TIME);
}

/** Distance run after `time` seconds (closed-form integral of speedAt). */
export function distanceAt(time: number): number {
  const t = Math.max(0, time);
  const n = speedStepAt(t);
  let distance = 0;
  // Full completed steps.
  for (let i = 0; i < n; i += 1) {
    distance += stepIntegral(i, SPEED_STEP_TIME);
  }
  distance += stepIntegral(n, t - n * SPEED_STEP_TIME);
  return distance;
}

function stepIntegral(step: number, duration: number): number {
  const base = stepSpeed(step);
  if (step === 0) return base * duration;
  const prev = stepSpeed(step - 1);
  const ramp = Math.min(duration, SPEED_RAMP_TIME);
  const rampEndSpeed = prev + (base - prev) * (ramp / SPEED_RAMP_TIME);
  const rampDistance = ((prev + rampEndSpeed) / 2) * ramp;
  return rampDistance + base * Math.max(0, duration - SPEED_RAMP_TIME);
}

/** Inverse of distanceAt (monotonic), via bisection. */
export function timeAtDistance(distance: number): number {
  if (distance <= 0) return 0;
  let lo = 0;
  let hi = distance / START_SPEED + 1; // upper bound: always at least START_SPEED
  for (let i = 0; i < 48; i += 1) {
    const mid = (lo + hi) / 2;
    if (distanceAt(mid) < distance) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
