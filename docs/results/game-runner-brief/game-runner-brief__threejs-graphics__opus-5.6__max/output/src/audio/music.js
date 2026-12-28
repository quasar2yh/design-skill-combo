/**
 * 가야금과 장구로 치는 자진모리.
 * 빠르기는 여우의 발걸음을 따르고, 꼬리를 되찾을수록 악기가 더해진다.
 *   꼬리 1~2 가야금·장구  → 3 아쟁  → 4 옥타브 겹음·잔가락  → 6 대금
 */
import { Rng, TAU, clamp, lerp } from '../core/math.js';
import { pitch, pluck } from './instruments.js';

const _ = -1; // 쉬는 칸
// 한 장단은 열두 칸, 숫자는 음계의 몇 번째 음인지(10 = 가운데 라). 네 장단이 메기고 받으며 한 바퀴를 돈다.
const PHRASES = [
  [
    [10, _, 9, 8, _, 7, 8, _, _, 5, _, _],
    [5, _, 7, 8, _, 8, 10, _, 9, 8, _, _],
    [8, _, _, 8, _, 10, 9, _, 8, 7, _, _],
  ],
  [
    [8, _, _, 7, _, 5, 7, _, 8, 5, _, _],
    [7, _, 8, 7, _, 5, 4, _, 5, 5, _, _],
    [10, _, 11, 10, _, 9, 8, _, 7, 8, _, _],
  ],
  [
    [12, _, 11, 10, _, _, 11, _, 10, 8, _, _],
    [13, _, 12, 11, _, 10, 11, _, 10, 8, _, _],
    [10, 10, _, 12, _, 10, 13, _, 12, 10, _, _],
  ],
  [
    [8, _, 7, 5, _, 4, 5, _, _, 5, _, _],
    [10, _, 8, 7, _, 8, 5, _, 4, 5, _, _],
    [8, 8, _, 10, _, 8, 7, _, 5, 5, _, _],
  ],
];

// 덩: 두 손, 쿵: 왼손의 낮은 궁편, 덕: 오른손의 열채
const JANGDAN = ['덩', '', '', '쿵', '', '덕', '쿵', '덕', '', '쿵', '덕', ''];

export class Music {
  constructor(ctx, kit, out) {
    this.ctx = ctx;
    this.kit = kit;
    this.out = out;
    this.rng = new Rng(20);
    this.strings = Array.from({ length: 15 }, (_v, i) => pluck(ctx, pitch(i)));
    this.playing = false;
    // 아쟁: 라와 미를 낮게 끄는 지속음
    this.ajaeng = this.held('sawtooth', [110, 110.4, 165], 420);
    this.daegeum = this.held('triangle', [440], 1900);
    this.vibrato(this.daegeum.voices[0].frequency, 5.2, 5);
    this.vibrato(this.ajaeng.gain.gain, 3.1, 0.006);
  }

  held(type, frequencies, cutoff) {
    const { ctx } = this;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    filter.connect(gain).connect(this.out);
    const voices = frequencies.map((f) => {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = f;
      o.connect(filter);
      o.start();
      return o;
    });
    return { gain, voices };
  }

  vibrato(param, rate, depth) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.frequency.value = rate;
    g.gain.value = depth;
    o.connect(g).connect(param);
    o.start();
  }

  start(now) {
    this.playing = true;
    this.slot = 0;
    this.round = 0;
    this.next = now + 0.5;
  }

  stop(now) {
    this.playing = false;
    this.ajaeng.gain.gain.setTargetAtTime(0, now, 0.3);
    this.daegeum.gain.gain.setTargetAtTime(0, now, 0.2);
  }

  /** 앞으로 0.25초 안에 울릴 소리를 예약한다. */
  advance(now, state) {
    if (!this.playing) return;
    if (this.next < now) this.next = now + 0.02;
    while (this.next < now + 0.25) {
      this.strike(this.next, state);
      const tempo = lerp(90, 148, clamp((state.speed - 13) / 20, 0, 1));
      this.next += 60 / tempo / 3;
      this.slot = (this.slot + 1) % 12;
    }
  }

  strike(when, { tails }) {
    const { slot, kit, out } = this;
    if (slot === 0) {
      this.bar = this.rng.pick(PHRASES[this.round % 4]);
      this.ajaeng.gain.gain.setTargetAtTime(tails >= 3 ? 0.05 : 0, when, 0.8);
      const sing = tails >= 6 && this.round % 4 !== 1;
      if (sing) this.daegeum.voices[0].frequency.setTargetAtTime(pitch(this.bar[0] < 9 ? this.bar[0] + 5 : this.bar[0]), when, 0.05);
      this.daegeum.gain.gain.setTargetAtTime(sing ? 0.07 : 0, when, 0.2);
      this.round++;
    }

    const stroke = JANGDAN[slot];
    if (stroke === '덩' || stroke === '쿵') {
      kit.tone(out, when, { from: 150, to: 78, gain: stroke === '덩' ? 0.5 : 0.34, length: 0.26 });
      kit.burst(out, when, { filter: 'lowpass', from: 420, gain: 0.16, length: 0.05 });
    }
    const lively = !stroke && tails >= 4 && (slot === 2 || slot === 11);
    if (stroke === '덩' || stroke === '덕' || lively) {
      const g = lively ? 0.3 : 1;
      kit.burst(out, when, { from: 1700, q: 1.4, gain: 0.3 * g, length: 0.055 });
      kit.tone(out, when, { type: 'triangle', from: 460, to: 360, gain: 0.09 * g, length: 0.06 });
    }

    const note = this.bar[slot];
    if (note < 0) return;
    let length = 1;
    while (slot + length < 12 && this.bar[slot + length] < 0) length++;
    const strong = slot % 3 === 0;
    this.string(note, when, strong ? 0.5 : 0.36, length);
    if (strong && tails >= 4 && note >= 5) this.string(note - 5, when + 0.014, 0.26, 1);
  }

  string(note, when, gain, length) {
    const { ctx } = this;
    const { buffer, rate } = this.strings[note];
    const s = ctx.createBufferSource();
    s.buffer = buffer;
    const bend = s.playbackRate;
    if (length >= 3) {
      // 농현: 긴 음은 왼손으로 줄을 눌러 떤다.
      const curve = Float32Array.from({ length: 48 }, (_v, i) => rate * (1 + 0.012 * Math.sin((i / 48) * TAU * 3.6) * Math.min(1, i / 14)));
      bend.setValueAtTime(rate, when);
      bend.setValueCurveAtTime(curve, when + 0.14, 0.66);
    } else if (this.rng.chance(0.22)) {
      // 꺾는 음: 반음 위에서 흘러내린다.
      bend.setValueAtTime(rate * 1.0595, when);
      bend.exponentialRampToValueAtTime(rate, when + 0.08);
    } else bend.setValueAtTime(rate, when);
    const g = ctx.createGain();
    g.gain.value = gain;
    s.connect(g).connect(this.out);
    s.start(when);
  }
}
