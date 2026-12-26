// 효과음과 배경음을 Web Audio API로 실시간 합성합니다 (외부 음원 파일 없음).
export class Sfx {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.intensity = 0;
    this.musicOn = false;
    this.last = {};
    this.step = 0;
    this.nextT = 0;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = (this.ctx = new AC());
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.55;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    this.master.connect(comp);
    comp.connect(ctx.destination);
    this.sfxBus = ctx.createGain();
    this.sfxBus.gain.value = 0.9;
    this.sfxBus.connect(this.master);
    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = 0.5;
    this.musicBus.connect(this.master);

    const len = ctx.sampleRate;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf;

    this.timer = setInterval(() => this._sched(), 25);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.55, this.ctx.currentTime, 0.03);
    return this.muted;
  }

  _ok(name, gap) {
    if (!this.ctx || this.muted) return false;
    const t = this.ctx.currentTime;
    if (gap && this.last[name] !== undefined && t - this.last[name] < gap) return false;
    this.last[name] = t;
    return true;
  }

  _osc(type, f0, f1, dur, vol, when, dest) {
    const ctx = this.ctx;
    when = when ?? ctx.currentTime;
    dest = dest || this.sfxBus;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, when);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), when + dur);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(vol, when + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.connect(g).connect(dest);
    o.start(when);
    o.stop(when + dur + 0.05);
  }

  _noise(dur, vol, ftype, f0, f1, q = 1, when, dest) {
    const ctx = this.ctx;
    when = when ?? ctx.currentTime;
    dest = dest || this.sfxBus;
    const s = ctx.createBufferSource();
    s.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = ftype;
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, when);
    if (f1 && f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), when + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(vol, when + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    s.connect(f).connect(g).connect(dest);
    s.start(when, Math.random() * 0.4);
    s.stop(when + dur + 0.05);
  }

  // ---------- 효과음 ----------
  shoot(over) {
    if (!this._ok('shoot', 0.04)) return;
    this._osc('square', over ? 1200 : 900, over ? 300 : 220, 0.07, 0.045);
    this._noise(0.04, 0.03, 'highpass', 3000, 3000, 0.7);
  }
  enemyShot(big) {
    if (!this._ok('eshot', 0.06)) return;
    this._osc('triangle', big ? 220 : 320, big ? 520 : 760, 0.14, big ? 0.09 : 0.06);
  }
  hit() {
    if (!this._ok('hit', 0.035)) return;
    this._osc('square', 340, 160, 0.045, 0.035);
  }
  ricochet() {
    if (!this._ok('rico', 0.07)) return;
    this._osc('sine', 2200, 1400, 0.05, 0.02);
  }
  explode(size = 1) {
    if (!this._ok('boom', 0.03)) return;
    const s = Math.min(3, size);
    this._noise(0.35 * s, 0.22 + 0.08 * s, 'lowpass', 2400, 90, 0.8);
    this._osc('sine', 140, 38, 0.3 * s, 0.25 + 0.05 * s);
  }
  hurt() {
    if (!this._ok('hurt', 0.1)) return;
    this._osc('sawtooth', 220, 60, 0.28, 0.16);
    this._noise(0.2, 0.15, 'bandpass', 900, 300, 1.2);
  }
  pickup() {
    if (!this._ok('pick', 0.05)) return;
    const t = this.ctx.currentTime;
    [660, 880, 1320].forEach((f, i) => this._osc('triangle', f, f, 0.12, 0.08, t + i * 0.06));
  }
  dash() {
    if (!this._ok('dash', 0.05)) return;
    this._noise(0.2, 0.14, 'bandpass', 500, 2600, 1.5);
  }
  charge() {
    if (!this._ok('charge', 0.12)) return;
    this._osc('sawtooth', 120, 520, 0.6, 0.04);
  }
  emp() {
    if (!this._ok('emp', 0.1)) return;
    this._osc('sine', 90, 30, 0.9, 0.45);
    this._osc('sawtooth', 1600, 80, 0.6, 0.08);
    this._noise(0.7, 0.25, 'lowpass', 4000, 200, 0.6);
  }
  overheat() {
    if (!this._ok('oh', 0.3)) return;
    this._osc('sawtooth', 500, 90, 0.45, 0.08);
    this._noise(0.5, 0.08, 'highpass', 4000, 1500, 0.5);
  }
  alarm() {
    if (!this._ok('alarm', 0.5)) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < 4; i++) this._osc('square', i % 2 ? 520 : 760, i % 2 ? 520 : 760, 0.17, 0.05, t + i * 0.19);
  }
  beep(high) {
    if (!this._ok('beep', 0.2)) return;
    this._osc('sine', high ? 1320 : 990, high ? 1320 : 990, 0.12, 0.09);
  }
  win() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => this._osc('triangle', f, f, 0.25, 0.1, t + i * 0.13));
  }
  lose() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    [392, 330, 262, 196].forEach((f, i) => this._osc('sawtooth', f, f * 0.97, 0.35, 0.07, t + i * 0.22));
  }

  // ---------- 배경음 (단순 시퀀서) ----------
  startMusic() {
    if (!this.ctx) return;
    this.musicOn = true;
    this.step = 0;
    this.nextT = this.ctx.currentTime + 0.08;
  }
  setMusic(on) {
    if (!this.ctx) return;
    this.musicOn = on;
    if (on) this.nextT = this.ctx.currentTime + 0.08;
  }
  _sched() {
    if (!this.ctx || !this.musicOn) return;
    const now = this.ctx.currentTime;
    if (this.nextT < now) this.nextT = now + 0.05;
    while (this.nextT < now + 0.15) {
      const bpm = 104 + this.intensity * 44;
      const sd = 60 / bpm / 2;
      this._step(this.step, this.nextT, sd);
      this.nextT += sd;
      this.step = (this.step + 1) % 32;
    }
  }
  _step(s, t, sd) {
    if (this.muted) return;
    const I = this.intensity;
    const bus = this.musicBus;
    const root = [0, -4, -2, -5][Math.floor(s / 8)];
    const pat = [0, 0, 12, 0, 0, 12, 7, 0];
    const n = root + pat[s % 8];
    // 베이스
    {
      const ctx = this.ctx;
      const o = ctx.createOscillator();
      const f = ctx.createBiquadFilter();
      const g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.value = 55 * Math.pow(2, n / 12);
      f.type = 'lowpass';
      f.frequency.setValueAtTime(300 + I * 1100, t);
      f.frequency.exponentialRampToValueAtTime(120, t + sd * 0.9);
      f.Q.value = 4;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.14, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + sd * 0.95);
      o.connect(f).connect(g).connect(bus);
      o.start(t);
      o.stop(t + sd + 0.05);
    }
    if (s % 4 === 0) this._osc('sine', 130, 42, 0.18, 0.32, t, bus);
    if (I > 0.18 && s % 2 === 1) this._noise(0.035, 0.035 + I * 0.03, 'highpass', 7500, 7500, 0.7, t, bus);
    if (I > 0.4 && s % 8 === 4) this._noise(0.14, 0.12, 'bandpass', 1800, 900, 0.9, t, bus);
    if (I > 0.6) {
      const chord = [0, 3, 7, 12, 15, 12, 7, 3];
      const f = 220 * Math.pow(2, (root + chord[s % 8]) / 12);
      this._osc('square', f, f, sd * 0.7, 0.022 + (I - 0.6) * 0.04, t, bus);
    }
  }
}
