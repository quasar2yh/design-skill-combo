/** 소리의 앞문. 음악, 숲의 배경음, 효과음을 한데 섞는다. */
import { clamp, lerp } from '../core/math.js';
import { read, write } from '../core/store.js';
import { Kit, forestImpulse, pitch } from './instruments.js';
import { Music } from './music.js';

const VOLUME = 0.8;

export class Sound {
  constructor() {
    this.muted = read('muted') === 1;
    this.state = { speed: 0, tails: 1, light: 1 };
    this.nextChime = 0;
    this.nextHeart = 0;
  }

  /** 브라우저는 사용자의 첫 입력 뒤에만 소리를 허락한다. 클릭이나 키 입력 안에서 부른다. */
  unlock() {
    if (this.ctx) {
      this.ctx.resume();
      return;
    }
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    this.build(new Context());
    this.timer = setInterval(() => this.ctx.state === 'running' && this.advance(this.ctx.currentTime), 60);
  }

  build(ctx) {
    this.ctx = ctx;
    this.kit = new Kit(ctx);
    const gain = (value) => {
      const g = ctx.createGain();
      g.gain.value = value;
      return g;
    };
    this.master = gain(this.muted ? 0 : VOLUME);
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.ratio.value = 6;
    limiter.release.value = 0.18;
    this.master.connect(limiter).connect(ctx.destination);

    const reverb = ctx.createConvolver();
    reverb.buffer = forestImpulse(ctx, 2.2);
    reverb.connect(gain(0.42)).connect(this.master);

    this.musicBus = gain(0);
    this.muffle = ctx.createBiquadFilter(); // 부딪히면 음악만 잠시 먹먹해진다
    this.muffle.type = 'lowpass';
    this.muffle.frequency.value = 12000;
    this.musicBus.connect(this.muffle).connect(this.master);
    this.muffle.connect(reverb);
    this.fx = gain(1);
    this.fx.connect(this.master);
    this.fx.connect(reverb);

    this.music = new Music(ctx, this.kit, this.musicBus);
    this.wind = this.air(380, 0.7, 0.045);
    this.rush = this.air(1200, 0.5, 0);
    this.music.vibrato(this.wind.gain.gain, 0.13, 0.022);
  }

  /** 계속 부는 바람 한 겹 */
  air(frequency, q, level) {
    const { ctx } = this;
    const source = ctx.createBufferSource();
    source.buffer = this.kit.noise;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    filter.Q.value = q;
    const gain = ctx.createGain();
    gain.gain.value = level;
    source.connect(filter).connect(gain).connect(this.master);
    source.start();
    return { filter, gain };
  }

  /** 60 ms마다 불려 가까운 앞날의 소리를 예약한다. */
  advance(now) {
    const { state } = this;
    if (Math.random() < 0.045) this.cricket(now + Math.random() * 0.2);
    const fast = clamp((state.speed - 6) / 27, 0, 1);
    this.rush.gain.gain.setTargetAtTime(fast ** 1.5 * 0.075, now, 0.25);
    this.rush.filter.frequency.setTargetAtTime(lerp(800, 2100, fast), now, 0.3);
    this.music.advance(now, state);
    // 달빛이 얼마 남지 않으면 심장이 뛴다.
    if (this.music.playing && state.light < 0.26 && now > this.nextHeart) {
      this.nextHeart = now + lerp(0.5, 0.9, state.light / 0.26);
      this.kit.tone(this.fx, now + 0.02, { from: 96, to: 52, gain: 0.5, length: 0.17 });
      this.kit.tone(this.fx, now + 0.19, { from: 84, to: 48, gain: 0.34, length: 0.19 });
    }
  }

  cricket(when) {
    const { ctx } = this;
    const from = 4000 + Math.random() * 600;
    let out = this.master;
    if (ctx.createStereoPanner) {
      out = ctx.createStereoPanner();
      out.pan.value = Math.random() * 1.8 - 0.9;
      out.connect(this.master);
    }
    const gain = 0.006 + Math.random() * 0.007;
    for (let i = 0; i < 4; i++) this.kit.tone(out, when + i * 0.05, { from, gain, length: 0.032, attack: 0.006 });
  }

  // ── 흐름 ──────────────────────────────────────────────

  setMuted(on) {
    this.muted = on;
    write('muted', on ? 1 : 0);
    if (this.ctx) this.master.gain.setTargetAtTime(on ? 0 : VOLUME, this.ctx.currentTime, 0.04);
  }

  hold(on) {
    if (this.ctx) on ? this.ctx.suspend() : this.ctx.resume();
  }

  startRun() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.state.light = 1;
    this.kit.gong(this.fx, now, 0.24);
    this.musicBus.gain.cancelScheduledValues(now);
    this.musicBus.gain.setTargetAtTime(0.6, now, 0.25);
    this.muffle.frequency.cancelScheduledValues(now);
    this.muffle.frequency.setTargetAtTime(12000, now, 0.1);
    this.music.start(now);
  }

  endRun(fade = 0.35) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.state.speed = 0;
    this.music.stop(now);
    this.musicBus.gain.cancelScheduledValues(now);
    this.musicBus.gain.setTargetAtTime(0, now, fade);
  }

  // ── 효과음 ────────────────────────────────────────────

  /** 방울 소리. 이어 모을수록 다섯 음 계단을 오르고, 꼭대기에서는 오르내린다. */
  chime(streak) {
    if (!this.ctx) return;
    const when = Math.max(this.ctx.currentTime, this.nextChime);
    this.nextChime = when + 0.035;
    const k = streak - 1;
    const f = pitch(10 + (k < 8 ? k : 5 + Math.abs(((k - 8) % 6) - 3)));
    this.kit.tone(this.fx, when, { from: f, gain: 0.19, length: 0.4 });
    this.kit.tone(this.fx, when, { from: f * 2.76, gain: 0.055, length: 0.14 });
  }

  jump() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.kit.burst(this.fx, now, { from: 480, to: 1900, q: 1.1, gain: 0.5, length: 0.24, attack: 0.03 });
    this.kit.tone(this.fx, now, { from: 220, to: 440, gain: 0.13, length: 0.18 });
  }

  land(hard) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.kit.tone(this.fx, now, { from: 130, to: 58, gain: hard ? 0.46 : 0.28, length: 0.13 });
    this.kit.burst(this.fx, now, { filter: 'lowpass', from: 1000, gain: hard ? 0.24 : 0.13, length: 0.08 });
  }

  slide() {
    if (!this.ctx) return;
    this.kit.burst(this.fx, this.ctx.currentTime, { from: 2100, to: 600, q: 0.7, gain: 0.36, length: 0.42, attack: 0.03 });
  }

  lane() {
    if (!this.ctx) return;
    this.kit.burst(this.fx, this.ctx.currentTime, { from: 900, to: 1500, q: 1.3, gain: 0.34, length: 0.1, attack: 0.015 });
  }

  footfall() {
    if (!this.ctx) return;
    this.kit.burst(this.master, this.ctx.currentTime, { filter: 'lowpass', from: 300 + Math.random() * 160, gain: 0.34, length: 0.05 });
  }

  hit() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.kit.tone(this.fx, now, { from: 170, to: 44, gain: 0.8, length: 0.34 });
    this.kit.burst(this.fx, now, { from: 2600, to: 420, q: 0.7, gain: 0.5, length: 0.24 });
    this.kit.tone(this.fx, now + 0.01, { type: 'triangle', from: 233, to: 208, gain: 0.16, length: 0.5 });
    const f = this.muffle.frequency;
    f.cancelScheduledValues(now);
    f.setTargetAtTime(380, now, 0.02);
    f.setTargetAtTime(12000, now + 0.6, 0.35);
  }

  /** 꼬리를 되찾으면 줄을 낮은 음부터 훑어 올린다. */
  tail(count) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const start = count >= 6 ? 5 : 3;
    for (let i = 0; i < 10; i++) {
      const { buffer, rate } = this.music.strings[Math.min(14, start + i)];
      const s = this.ctx.createBufferSource();
      const g = this.ctx.createGain();
      s.buffer = buffer;
      s.playbackRate.value = rate;
      g.gain.value = 0.34;
      s.connect(g).connect(this.fx);
      s.start(now + i * 0.042);
    }
    this.kit.windChime(this.fx, now + 0.4, 0.05);
    if (count === 9) this.kit.gong(this.fx, now + 0.45, 0.3);
  }

  gate() {
    if (this.ctx) this.kit.windChime(this.fx, this.ctx.currentTime, 0.06);
  }

  /** 단추 소리. 나무를 가볍게 두드린다. */
  tap() {
    if (!this.ctx) return;
    this.kit.tone(this.fx, this.ctx.currentTime, { type: 'triangle', from: 720, to: 520, gain: 0.16, length: 0.07 });
  }

  /** 달빛이 다했을 때: 가락이 내려앉고 징이 멀어진다. */
  over() {
    if (!this.ctx) return;
    this.endRun(0.25);
    const now = this.ctx.currentTime;
    [10, 8, 7, 5, 4, 0].forEach((note, i) => {
      const { buffer, rate } = this.music.strings[note];
      const s = this.ctx.createBufferSource();
      const g = this.ctx.createGain();
      s.buffer = buffer;
      s.playbackRate.value = rate;
      g.gain.value = 0.5 - i * 0.04;
      s.connect(g).connect(this.fx);
      s.start(now + 0.4 + i * (0.3 + i * 0.03));
    });
    this.kit.gong(this.fx, now + 2.7, 0.2);
  }
}
