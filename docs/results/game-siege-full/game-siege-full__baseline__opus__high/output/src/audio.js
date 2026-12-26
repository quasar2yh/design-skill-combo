// WebAudio로 합성한 효과음 (외부 음원 없음). 재질마다 다른 충돌음.
export class Sfx {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.noiseBuf = null;
    this.lastPlay = new Map();
    this.enabled = true;
    this.activeVoices = 0;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.55;
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    this.master.connect(comp).connect(this.ctx.destination);
    const len = this.ctx.sampleRate * 1.5;
    this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return true;
  }

  _ok(key, gap) {
    if (!this.ctx || !this.enabled) return false;
    if (this.activeVoices > 24) return false;
    const now = this.ctx.currentTime;
    const last = this.lastPlay.get(key) || 0;
    if (now - last < gap) return false;
    this.lastPlay.set(key, now);
    return true;
  }

  _voice(dur) {
    this.activeVoices++;
    setTimeout(() => { this.activeVoices--; }, dur * 1000 + 50);
  }

  _noise(t, dur, { type = 'bandpass', freq = 800, q = 1, gain = 0.5, sweep = null, attack = 0.002 } = {}) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.playbackRate.value = 0.8 + Math.random() * 0.4;
    const f = ctx.createBiquadFilter();
    f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.master);
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.05);
  }

  _tone(t, dur, { freq = 200, end = null, type = 'sine', gain = 0.4, attack = 0.003 } = {}) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (end) o.frequency.exponentialRampToValueAtTime(end, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  // 재질별 충돌음. strength: 0~1
  impact(mat, strength) {
    const s = Math.min(1, Math.max(0.05, strength));
    if (!this._ok('imp-' + mat, 0.045)) return;
    const t = this.ctx.currentTime;
    this._voice(0.4);
    if (mat === 'wood') {
      // 둔탁한 "톡/쿵"
      this._tone(t, 0.14, { freq: 210 + Math.random() * 60, end: 120, type: 'triangle', gain: 0.35 * s });
      this._noise(t, 0.08, { freq: 900 + Math.random() * 300, q: 2.5, gain: 0.35 * s });
    } else if (mat === 'stone') {
      // 낮은 "쿵" + 자갈 긁힘
      this._tone(t, 0.25, { freq: 95 + Math.random() * 20, end: 50, type: 'sine', gain: 0.55 * s });
      this._noise(t, 0.18, { type: 'lowpass', freq: 500, q: 0.7, gain: 0.4 * s });
    } else if (mat === 'glass') {
      // 높은 "땡"
      const f = 2200 + Math.random() * 1400;
      this._tone(t, 0.35, { freq: f, type: 'sine', gain: 0.16 * s });
      this._tone(t, 0.25, { freq: f * 1.51, type: 'sine', gain: 0.09 * s });
      this._noise(t, 0.05, { type: 'highpass', freq: 4000, gain: 0.2 * s });
    } else if (mat === 'ground') {
      this._noise(t, 0.22, { type: 'lowpass', freq: 300, q: 0.5, gain: 0.5 * s });
      this._tone(t, 0.2, { freq: 70, end: 40, gain: 0.35 * s });
    } else {
      // 투석 돌
      this._tone(t, 0.2, { freq: 130, end: 60, gain: 0.45 * s });
      this._noise(t, 0.12, { type: 'lowpass', freq: 700, gain: 0.35 * s });
    }
  }

  shatter(mat) {
    if (!this._ok('brk-' + mat, 0.06)) return;
    const t = this.ctx.currentTime;
    this._voice(0.8);
    if (mat === 'glass') {
      for (let i = 0; i < 7; i++) {
        const dt = Math.random() * 0.18;
        this._tone(t + dt, 0.25 + Math.random() * 0.3, { freq: 2500 + Math.random() * 3500, gain: 0.08 });
      }
      this._noise(t, 0.4, { type: 'highpass', freq: 3000, gain: 0.35, sweep: 6000 });
    } else if (mat === 'wood') {
      // 나무 부러지는 "우지끈"
      for (let i = 0; i < 4; i++) this._noise(t + i * 0.025, 0.06, { freq: 1200 + Math.random() * 800, q: 4, gain: 0.35 });
      this._tone(t, 0.18, { freq: 160, end: 80, type: 'sawtooth', gain: 0.12 });
    } else {
      this._noise(t, 0.5, { type: 'lowpass', freq: 900, sweep: 200, gain: 0.5 });
      this._tone(t, 0.35, { freq: 80, end: 40, gain: 0.4 });
    }
  }

  explosion() {
    if (!this._ok('boom', 0.1)) return;
    const t = this.ctx.currentTime;
    this._voice(1.6);
    this._noise(t, 1.4, { type: 'lowpass', freq: 2200, sweep: 120, q: 0.6, gain: 0.9, attack: 0.005 });
    this._tone(t, 0.9, { freq: 90, end: 30, gain: 0.8 });
    this._noise(t + 0.02, 0.25, { type: 'bandpass', freq: 400, q: 0.8, gain: 0.5 });
  }

  split() {
    if (!this._ok('split', 0.1)) return;
    const t = this.ctx.currentTime;
    this._noise(t, 0.12, { type: 'highpass', freq: 1500, gain: 0.35 });
    this._tone(t, 0.15, { freq: 700, end: 1400, type: 'triangle', gain: 0.15 });
  }

  launch(power) {
    if (!this._ok('launch', 0.1)) return;
    const t = this.ctx.currentTime;
    this._voice(0.8);
    // 팔이 막대에 부딪히는 "탕" + 바람 가르는 소리
    this._tone(t + 0.06, 0.25, { freq: 120, end: 70, type: 'triangle', gain: 0.5 });
    this._noise(t + 0.06, 0.08, { freq: 700, q: 2, gain: 0.4 });
    this._noise(t, 0.6, { type: 'bandpass', freq: 400, sweep: 1800 * (0.6 + power * 0.4), q: 1.2, gain: 0.2 });
  }

  creak(tension) {
    if (!this._ok('creak', 0.11)) return;
    const t = this.ctx.currentTime;
    this._tone(t, 0.09, { freq: 90 + tension * 140, end: 70 + tension * 120, type: 'sawtooth', gain: 0.035 + tension * 0.03 });
  }

  flagDown() {
    if (!this._ok('flag', 0.15)) return;
    const t = this.ctx.currentTime;
    [523, 659, 784].forEach((f, i) => this._tone(t + i * 0.08, 0.3, { freq: f, type: 'triangle', gain: 0.18 }));
  }

  select() {
    if (!this._ok('sel', 0.05)) return;
    const t = this.ctx.currentTime;
    this._tone(t, 0.08, { freq: 880, type: 'square', gain: 0.05 });
  }

  win() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [523, 659, 784, 1047].forEach((f, i) => {
      this._tone(t + i * 0.13, 0.5, { freq: f, type: 'triangle', gain: 0.22 });
      this._tone(t + i * 0.13, 0.5, { freq: f / 2, type: 'sine', gain: 0.12 });
    });
  }

  lose() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [392, 330, 262].forEach((f, i) => this._tone(t + i * 0.2, 0.5, { freq: f, type: 'triangle', gain: 0.2 }));
  }
}
