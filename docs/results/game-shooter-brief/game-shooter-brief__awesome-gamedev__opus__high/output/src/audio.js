// 합성 사운드 — 외부 오디오 파일 없이 Web Audio API로 모든 효과음과 음악을 만든다.
export class Sfx {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.intensity = 0;
    this.musicOn = false;
    this._last = {};
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    const ctx = (this.ctx = new C());
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.7;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 6;
    this.master.connect(comp).connect(ctx.destination);
    this.sfxBus = ctx.createGain();
    this.sfxBus.gain.value = 0.9;
    this.sfxBus.connect(this.master);
    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = 0.32;
    this.musicBus.connect(this.master);
    const len = ctx.sampleRate;
    this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }

  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.7, this.ctx.currentTime, 0.02);
  }

  // 같은 소리가 너무 촘촘하게 겹치지 않도록 제한
  _gate(name, gap) {
    if (!this.ctx) return false;
    const now = this.ctx.currentTime;
    if (this._last[name] && now - this._last[name] < gap) return false;
    this._last[name] = now;
    return true;
  }

  tone({ type = 'square', f0 = 440, f1 = f0, dur = 0.1, vol = 0.1, when = 0, attack = 0.004, bus, detune = 0 }) {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.detune.value = detune;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(bus || this.sfxBus);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  noise({ dur = 0.2, vol = 0.2, type = 'lowpass', f0 = 2000, f1 = f0, q = 1, when = 0, bus }) {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime + when;
    const s = ctx.createBufferSource();
    s.buffer = this.noiseBuf;
    s.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(bus || this.sfxBus);
    s.start(t, Math.random() * 0.5);
    s.stop(t + dur + 0.02);
  }

  shoot(level) {
    if (!this._gate('shoot', 0.05)) return;
    const f = 980 + level * 60 + Math.random() * 80;
    this.tone({ type: 'square', f0: f, f1: f * 0.32, dur: 0.06, vol: 0.035 });
    this.noise({ dur: 0.04, vol: 0.03, type: 'highpass', f0: 3000 });
  }
  hit() {
    if (!this._gate('hit', 0.03)) return;
    this.tone({ type: 'triangle', f0: 1700 + Math.random() * 300, f1: 900, dur: 0.04, vol: 0.05 });
  }
  pop() {
    if (!this._gate('pop', 0.025)) return;
    this.noise({ dur: 0.18, vol: 0.18, type: 'lowpass', f0: 3500, f1: 300 });
    this.tone({ type: 'sine', f0: 240 + Math.random() * 60, f1: 60, dur: 0.14, vol: 0.12 });
  }
  boom(size = 1) {
    if (!this._gate('boom', 0.05)) return;
    this.noise({ dur: 0.35 + size * 0.3, vol: 0.32 + size * 0.1, type: 'lowpass', f0: 2400, f1: 120 });
    this.tone({ type: 'sine', f0: 130, f1: 32, dur: 0.3 + size * 0.25, vol: 0.4 });
  }
  hurt() {
    this.tone({ type: 'sawtooth', f0: 220, f1: 50, dur: 0.28, vol: 0.22 });
    this.noise({ dur: 0.2, vol: 0.25, type: 'bandpass', f0: 900, f1: 200, q: 2 });
  }
  dash() {
    this.noise({ dur: 0.2, vol: 0.18, type: 'bandpass', f0: 500, f1: 3500, q: 1.5 });
  }
  emp() {
    this.tone({ type: 'sawtooth', f0: 1800, f1: 40, dur: 0.9, vol: 0.22 });
    this.tone({ type: 'sine', f0: 90, f1: 30, dur: 1.0, vol: 0.45 });
    this.noise({ dur: 0.9, vol: 0.3, type: 'lowpass', f0: 6000, f1: 200 });
  }
  empReady() {
    [520, 780, 1040].forEach((f, i) => this.tone({ type: 'triangle', f0: f, dur: 0.12, vol: 0.09, when: i * 0.07 }));
  }
  pickup() {
    [660, 880, 1320].forEach((f, i) => this.tone({ type: 'triangle', f0: f, dur: 0.1, vol: 0.12, when: i * 0.06 }));
  }
  levelUp() {
    [440, 554, 659, 880, 1108].forEach((f, i) => this.tone({ type: 'square', f0: f, dur: 0.11, vol: 0.06, when: i * 0.055 }));
  }
  warn() {
    for (let i = 0; i < 4; i++) {
      this.tone({ type: 'square', f0: 620, dur: 0.22, vol: 0.07, when: i * 0.5 });
      this.tone({ type: 'square', f0: 460, dur: 0.22, vol: 0.07, when: i * 0.5 + 0.25 });
    }
  }
  arm() {
    if (!this._gate('arm', 0.08)) return;
    this.tone({ type: 'square', f0: 1500, dur: 0.05, vol: 0.06 });
  }
  enemyShot() {
    if (!this._gate('eshot', 0.06)) return;
    this.tone({ type: 'sine', f0: 620, f1: 260, dur: 0.14, vol: 0.09 });
  }
  charge() {
    if (!this._gate('charge', 0.15)) return;
    this.tone({ type: 'sine', f0: 300, f1: 900, dur: 0.35, vol: 0.035 });
  }
  heartbeat() {
    this.tone({ type: 'sine', f0: 70, f1: 45, dur: 0.12, vol: 0.25 });
    this.tone({ type: 'sine', f0: 65, f1: 40, dur: 0.12, vol: 0.18, when: 0.16 });
  }
  victory() {
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) =>
      this.tone({ type: 'triangle', f0: f, dur: 0.25, vol: 0.12, when: i * 0.12 }));
  }
  defeat() {
    [330, 262, 196, 131].forEach((f, i) => this.tone({ type: 'sawtooth', f0: f, f1: f * 0.97, dur: 0.4, vol: 0.08, when: i * 0.22 }));
  }

  // ---------------- 음악: 템포와 밀도가 긴장도(intensity)에 따라 올라간다 ----------------
  startMusic() {
    if (!this.ctx) return;
    this.musicOn = true;
    this.step = 0;
    this.nextTime = this.ctx.currentTime + 0.06;
    this.musicBus.gain.cancelScheduledValues(this.ctx.currentTime);
    this.musicBus.gain.setValueAtTime(0.32, this.ctx.currentTime);
    if (!this.timerId) this.timerId = setInterval(() => this._sched(), 25);
  }
  stopMusic() {
    this.musicOn = false;
    if (this.timerId) clearInterval(this.timerId);
    this.timerId = null;
  }
  _sched() {
    if (!this.musicOn || !this.ctx) return;
    const bpm = 112 + this.intensity * 28;
    const stepDur = 60 / bpm / 4;
    while (this.nextTime < this.ctx.currentTime + 0.12) {
      this._playStep(this.step, this.nextTime - this.ctx.currentTime);
      this.nextTime += stepDur;
      this.step++;
    }
  }
  _playStep(step, when) {
    const s = step % 16;
    const bar = Math.floor(step / 16) % 4;
    const I = this.intensity;
    const bus = this.musicBus;
    // 킥
    if (s % 4 === 0 || (I > 0.6 && s === 14)) this.tone({ type: 'sine', f0: 150, f1: 38, dur: 0.16, vol: 0.5, when, bus });
    // 하이햇
    if (s % 2 === 1 || (I > 0.45 && Math.random() < 0.5)) this.noise({ dur: 0.03, vol: 0.05 + I * 0.04, type: 'highpass', f0: 7500, when, bus });
    // 스네어
    if (I > 0.25 && (s === 4 || s === 12)) this.noise({ dur: 0.12, vol: 0.16, type: 'bandpass', f0: 1800, q: 0.8, when, bus });
    // 베이스 (A 단조)
    const roots = [55, 55, 65.4, 49];
    const root = roots[bar];
    const pat = [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 2, 1.5];
    if (s % 2 === 0 || I > 0.5) {
      const m = pat[s];
      if (m) this._bass(root * m, when, stepDur(this), 0.11 + I * 0.05);
    }
    // 아르페지오 (긴장도가 높을 때)
    if (I > 0.35 && s % 2 === 0) {
      const arp = [4, 4.75, 6, 4.75, 8, 6, 4.75, 6];
      this.tone({ type: 'square', f0: root * arp[(s / 2) % 8] * 2, dur: 0.08, vol: 0.025 + I * 0.02, when, bus });
    }
  }
  _bass(f, when, dur, vol) {
    const ctx = this.ctx;
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = f;
    const flt = ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(300 + this.intensity * 900, t);
    flt.frequency.exponentialRampToValueAtTime(120, t + dur * 1.8);
    flt.Q.value = 6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 1.8);
    o.connect(flt).connect(g).connect(this.musicBus);
    o.start(t);
    o.stop(t + dur * 2);
  }
}

function stepDur(sfx) {
  return 60 / (112 + sfx.intensity * 28) / 4;
}
