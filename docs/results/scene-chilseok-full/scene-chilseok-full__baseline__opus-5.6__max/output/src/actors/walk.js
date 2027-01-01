import { clamp, smooth, lerp, TAU } from '../util.js';
import { STEP } from '../timeline.js';

// 걸음. 발자국이 찍힐 자리를 먼저 정하고 그 사이를 몸이 지나가므로 발이 미끄러지지 않는다.
// 두 사람 모두 전체 시계의 STEP 배수에 발을 디뎌 교차 편집에서도 박자가 이어진다.
const CYCLE = STEP * 2, SWING = CYCLE * 0.38;

export class Walk {
  // dir: 걷는 방향(±1), x(t): 몸의 위치, lead: 짝수 박에 디디는 발(+1 오른발), stop: 멈추는 시각
  constructor({ dir, x, lead = 1, reach = 0.27, stop = Infinity, rest = 0 }) { Object.assign(this, { dir, x, lead, reach, stop, rest }); }
  s(t) { return this.x(t) * this.dir; }
  plant(k) { // k번째 박자에 찍히는 발자국
    const t = k * STEP, side = (k & 1) === 0 ? this.lead : -this.lead;
    if (t >= this.stop - 1e-6) return this.s(this.stop + 1) + side * this.lead * this.rest;
    return this.s(t) + this.reach * Math.min(1, (this.s(t + 0.1) - this.s(t)) / 0.1 / 0.95);
  }
  foot(side, t) {
    let k = Math.floor(t / STEP + 1e-6);
    if (((k & 1) === 0 ? this.lead : -this.lead) !== side) k--;
    const last = Math.ceil(this.stop / STEP - 1e-6) + 1; // 멈춘 뒤 마지막으로 발을 모으는 박
    const t0 = k * STEP, a = this.plant(k);
    const settled = k + 2 > last && k * STEP >= this.stop - STEP;
    const since = t - t0, air = since - (CYCLE - SWING);
    const heel = 0.34 * (1 - smooth(0, 0.09, since));
    if (settled) return { x: a, lift: 0, pitch: heel * 0.5, load: 1 };
    const b = this.plant(k + 2), go = clamp(Math.abs(b - a) / 0.5);
    if (air < 0) return { x: a, lift: 0, pitch: (heel - 0.95 * Math.pow(smooth(0.22, 0, -air), 1.6)) * go, load: smooth(0, 0.07, since) * smooth(0, 0.10, -air) };
    const q = air / SWING, e = q * q * (3 - 2 * q);
    return { x: lerp(a, b, e), lift: (0.085 * Math.sin(Math.PI * Math.pow(q, 0.8)) + 0.012 * Math.sin(Math.PI * q)) * go, pitch: lerp(-0.95, 0.34, smooth(0.05, 0.85, q)) * go, load: 0 };
  }
  // 걸음의 세기(멈추면 0)
  go(t) { return clamp((this.s(t + 0.08) - this.s(t - 0.08)) / 0.16 / 0.9); }
  phase(t) { return (TAU * t) / CYCLE + (this.lead > 0 ? 0 : Math.PI); } // 0이면 오른발이 앞에 닿는 순간
}
