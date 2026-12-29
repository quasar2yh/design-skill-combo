import { FIXED_DT, SPEED } from '../config';

const smooth = (k: number): number => k * k * (3 - 2 * k);

/** n번째 단계의 목표 속도: 12 × 1.1ⁿ, 최대 24m/s */
export const stepSpeed = (step: number): number =>
  Math.min(SPEED.max, SPEED.start * Math.pow(1 + SPEED.stepGain, step));

export const speedStepAt = (time: number): number => Math.floor(time / SPEED.stepEvery);

/** 달린 시간(초)에서의 속도(m/s) */
export function speedAt(time: number): number {
  const step = speedStepAt(time);
  const target = stepSpeed(step);
  if (step === 0) return target;
  const since = time - step * SPEED.stepEvery;
  if (since >= SPEED.rampTime) return target;
  const previous = stepSpeed(step - 1);
  return previous + (target - previous) * smooth(since / SPEED.rampTime);
}

/**
 * "이 거리에 언제 도착하는가"를 미리 계산하는 가상 주자.
 * 속도는 시간만의 함수이므로 도착 시각과 그때의 속도를 정확히 알 수 있고,
 * 장애물 간격을 화면에 나온 순간이 아니라 실제로 만나는 순간의 속도로 보장할 수 있다.
 */
export class Timeline {
  time = 0;
  distance = 0;

  /** distance에 닿을 때까지 진행하고 그 시각을 돌려준다. 거리는 단조 증가로만 물어야 한다. */
  advanceTo(distance: number): number {
    while (this.distance < distance) {
      this.distance += speedAt(this.time) * FIXED_DT;
      this.time += FIXED_DT;
    }
    const overshoot = this.distance - distance;
    return this.time - overshoot / speedAt(this.time);
  }

  /** time이 될 때까지 진행하고 그때의 거리를 돌려준다. */
  advanceToTime(time: number): number {
    while (this.time < time) {
      this.distance += speedAt(this.time) * FIXED_DT;
      this.time += FIXED_DT;
    }
    return this.distance;
  }
}
