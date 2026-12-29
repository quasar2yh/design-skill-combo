import type { Synth } from './synth.ts';

const hz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

/** 네 마디 진행: D단조 – 내림나 – 바 – 가단조 */
const CHORDS = [
  { root: 38, pad: [50, 57, 65] },
  { root: 34, pad: [50, 58, 65] },
  { root: 41, pad: [48, 57, 65] },
  { root: 33, pad: [48, 57, 64] },
];
const BASS = [1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0];
const ARP = [0, 1, 2, 3, 2, 1, 3, 2];

/**
 * 조용히 깔리는 반주. 긴장도(0–1)에 따라 악기가 하나씩 더해진다.
 * 패드만(메뉴) → 베이스(1웨이브) → 하이햇 → 킥 → 아르페지오(후반·보스)
 */
export class Music {
  intensity = 0;
  target = 0;
  private readonly synth: Synth;
  private step = 0;
  private nextTime = 0;

  constructor(synth: Synth) {
    this.synth = synth;
  }

  /** 다음 0.2초 안에 울릴 음을 미리 걸어 둔다. 프레임이 밀려도 박자가 흔들리지 않는다 */
  update(dt: number): void {
    const now = this.synth.ctx.currentTime;
    this.intensity += (this.target - this.intensity) * (1 - Math.exp(-dt * 1.6));
    if (this.nextTime < now - 0.3) this.nextTime = now + 0.06;
    const bpm = 112 + this.intensity * 14;
    const sixteenth = 60 / bpm / 4;
    while (this.nextTime < now + 0.2) {
      this.play(this.step, this.nextTime - now, sixteenth);
      this.nextTime += sixteenth;
      this.step = (this.step + 1) % 128;
    }
  }

  private play(step: number, delay: number, sixteenth: number): void {
    const s = this.synth;
    const k = this.intensity;
    const bar = Math.floor(step / 32) % 4;
    const at = step % 16;
    const chord = CHORDS[bar];

    if (step % 32 === 0) {
      const long = sixteenth * 34;
      chord.pad.forEach((note, i) => {
        for (const detune of [-7, 6]) {
          s.tone({ type: 'sawtooth', from: hz(note), time: long, gain: 0.028, attack: long * 0.35, delay, detune, low: [360 + k * 500, 260], pan: (i - 1) * 0.5, send: 0.5 });
        }
      });
      s.tone({ from: hz(chord.root), time: long, gain: 0.07, attack: long * 0.2, delay });
    }
    if (k > 0.24 && BASS[at]) {
      const up = at === 7 || at === 13 ? 12 : 0;
      s.tone({
        type: 'sawtooth', from: hz(chord.root + up), time: sixteenth * 1.5, gain: 0.1 + k * 0.05, delay,
        low: [240 + k * 820 + (at % 4 === 0 ? 260 : 0), 130],
      });
    }
    if (k > 0.38 && at % 4 === 2) s.noise({ time: 0.045, gain: 0.05 + k * 0.03, filter: 'highpass', from: 7600, delay, pan: 0.2 });
    if (k > 0.72 && at % 2 === 1) s.noise({ time: 0.025, gain: 0.03, filter: 'highpass', from: 9200, delay, pan: -0.25 });
    if (k > 0.5 && at % 4 === 0) s.tone({ from: 118, to: 40, time: 0.17, gain: 0.34 * k, delay });
    if (k > 0.5 && at % 8 === 4) {
      s.noise({ time: 0.12, gain: 0.1 * k, filter: 'bandpass', from: 1900, to: 1200, q: 0.8, delay, send: 0.25 });
    }
    if (k > 0.64) {
      const note = chord.pad[ARP[step % 8] % 3] + (ARP[step % 8] === 3 ? 12 : 0) + 12;
      s.tone({ type: 'triangle', from: hz(note), time: sixteenth * 1.7, gain: 0.034 * k, delay, pan: step % 2 ? 0.45 : -0.45, send: 0.35 });
    }
  }
}
