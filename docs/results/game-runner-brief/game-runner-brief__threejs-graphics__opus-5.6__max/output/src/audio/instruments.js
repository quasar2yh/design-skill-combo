/** 소리 재료. 음원 파일 없이 모두 계산으로 만든다. */
import { clamp, lerp } from '../core/math.js';

const STEPS = [0, 3, 5, 7, 10]; // 계면조의 라 도 레 미 솔

/** 음계의 i번째 음(Hz). 0 = 낮은 라(110), 5 = 라(220), 10 = 라(440) */
export const pitch = (i) => 110 * 2 ** (Math.floor(i / 5) + STEPS[i % 5] / 12);

function noiseBuffer(ctx, seconds) {
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  const d = buffer.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buffer;
}

/** 숲의 잔향. 높은 소리부터 먼저 사라진다. */
export function forestImpulse(ctx, seconds) {
  const n = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buffer.getChannelData(c);
    let low = 0;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      low += (Math.random() * 2 - 1 - low) * lerp(0.6, 0.08, t);
      d[i] = low * (1 - t) ** 3.4 * Math.min(1, i / 700);
    }
  }
  return buffer;
}

/**
 * 가야금 줄 하나(카플러스-스트롱). 버퍼는 정수 주기로 만들고, 어긋난 음정은 재생 속도로 바로잡는다.
 * @returns {{ buffer: AudioBuffer, rate: number }}
 */
export function pluck(ctx, frequency) {
  const { sampleRate } = ctx;
  const n = Math.round(sampleRate / frequency - 0.5);
  const seconds = clamp(3 - frequency / 420, 1.1, 2.6);
  const buffer = ctx.createBuffer(1, Math.floor(sampleRate * seconds), sampleRate);
  const out = buffer.getChannelData(0);

  // 손끝으로 뜯은 순간의 줄 모양. 끝에서 5분의 1 되는 곳을 뜯어 그 배음이 빠진다.
  const raw = new Float32Array(n);
  let low = 0;
  for (let i = 0; i < n; i++) raw[i] = low += (Math.random() * 2 - 1 - low) * 0.55;
  const spot = Math.round(n * 0.2);
  const line = raw.map((v, i) => v - raw[(i - spot + n) % n]);

  const halfLife = clamp(0.95 - frequency / 1500, 0.32, 0.9);
  const keep = 0.5 ** (1 / (frequency * halfLife));
  let last = 0;
  let peak = 0;
  for (let i = 0; i < out.length; i++) {
    const k = i % n;
    const v = line[k];
    line[k] = keep * 0.5 * (v + last);
    last = v;
    out[i] = v * Math.min(1, i / 40, (out.length - i) / 2400);
    peak = Math.max(peak, Math.abs(out[i]));
  }
  for (let i = 0; i < out.length; i++) out[i] *= 0.9 / peak;
  return { buffer, rate: (frequency * (n + 0.5)) / sampleRate };
}

/** 짧은 소리를 내는 두 가지 붓: 음 하나(tone)와 걸러 낸 잡음 한 줌(burst) */
export class Kit {
  constructor(ctx) {
    this.ctx = ctx;
    this.noise = noiseBuffer(ctx, 3);
  }

  envelope(when, gain, attack, length) {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(gain, when + attack);
    g.gain.exponentialRampToValueAtTime(0.0002, when + attack + length);
    return g;
  }

  tone(out, when, { type = 'sine', from, to = from, gain, length, attack = 0.005 }) {
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(from, when);
    if (to !== from) o.frequency.exponentialRampToValueAtTime(to, when + length * 0.7);
    o.connect(this.envelope(when, gain, attack, length)).connect(out);
    o.start(when);
    o.stop(when + attack + length + 0.02);
  }

  burst(out, when, { filter = 'bandpass', from, to = from, q = 1, gain, length, attack = 0.002 }) {
    const { ctx } = this;
    const s = ctx.createBufferSource();
    s.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = filter;
    f.Q.value = q;
    f.frequency.setValueAtTime(from, when);
    if (to !== from) f.frequency.exponentialRampToValueAtTime(to, when + attack + length);
    s.connect(f).connect(this.envelope(when, gain, attack, length)).connect(out);
    s.start(when, Math.random() * 2, attack + length + 0.02);
  }

  /** 징. 두 겹의 낮은 금속음이 서로 어긋나며 출렁인다. */
  gong(out, when, gain) {
    [[1, 1, 3.4], [1.004, 0.8, 3.1], [1.51, 0.42, 2.3], [2.02, 0.34, 1.8], [2.71, 0.2, 1.1], [3.46, 0.12, 0.7]].forEach(([ratio, level, length]) => {
      const f = 138 * ratio;
      this.tone(out, when, { from: f * 0.985, to: f, gain: gain * level, length, attack: 0.012 + 0.02 * ratio });
    });
  }

  /** 처마 끝 풍경 */
  windChime(out, when, gain) {
    [0, 0.16, 0.27, 0.52].forEach((delay, i) => {
      const f = [1760, 2093, 1568, 2349][i] * (1 + (Math.random() - 0.5) * 0.004);
      this.tone(out, when + delay, { from: f, gain: gain * (1 - i * 0.16), length: 1.5, attack: 0.003 });
      this.tone(out, when + delay, { from: f * 2.76, gain: gain * 0.3, length: 0.5, attack: 0.002 });
    });
  }
}
