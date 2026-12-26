// WebAudio 합성 효과음 (외부 음원 없음)
export class Sfx {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.lastImpact = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.55;
      this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate * 1.5;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.55;
    return this.muted;
  }

  _ok() { return this.ctx && !this.muted; }

  _noise(dur, type, f0, f1, gain, q = 1, delay = 0) {
    const c = this.ctx, t = c.currentTime + delay;
    const src = c.createBufferSource();
    src.buffer = this.noise;
    const flt = c.createBiquadFilter();
    flt.type = type;
    flt.Q.value = q;
    flt.frequency.setValueAtTime(f0, t);
    flt.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt).connect(g).connect(this.master);
    src.start(t, Math.random() * 0.5, dur + 0.05);
  }

  _tone(freq, dur, type, gain, slideTo = null, delay = 0) {
    const c = this.ctx, t = c.currentTime + delay;
    const o = c.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  launch() {
    if (!this._ok()) return;
    this._tone(180, 0.18, 'sawtooth', 0.08, 60);
    this._noise(0.12, 'lowpass', 900, 200, 0.5, 1);
    this._noise(0.7, 'bandpass', 500, 1800, 0.18, 2, 0.08);
    this._tone(70, 0.3, 'sine', 0.5, 40, 0.3);
  }

  impact(strength) {
    if (!this._ok()) return;
    const now = this.ctx.currentTime;
    if (now - this.lastImpact < 0.05) return;
    this.lastImpact = now;
    const s = Math.min(1, strength);
    this._noise(0.25 + s * 0.35, 'lowpass', 500 + s * 900, 90, 0.15 + s * 0.6, 0.8);
    this._tone(55 + Math.random() * 20, 0.25, 'sine', 0.2 + s * 0.4, 30);
  }

  thud(strength) {
    if (!this._ok()) return;
    const now = this.ctx.currentTime;
    if (now - this.lastImpact < 0.04) return;
    this.lastImpact = now;
    const s = Math.min(1, strength);
    this._noise(0.18 + s * 0.2, 'lowpass', 300 + s * 700 + Math.random() * 200, 80, 0.08 + s * 0.3, 1);
  }

  flag() {
    if (!this._ok()) return;
    [523, 659, 784].forEach((f, i) => this._tone(f, 0.22, 'triangle', 0.18, null, i * 0.09));
  }

  clear() {
    if (!this._ok()) return;
    [392, 523, 659, 784, 1046].forEach((f, i) => this._tone(f, 0.35, 'triangle', 0.2, null, i * 0.11));
    this._tone(196, 0.9, 'sawtooth', 0.05, null, 0.0);
  }

  fail() {
    if (!this._ok()) return;
    [392, 330, 262, 196].forEach((f, i) => this._tone(f, 0.4, 'triangle', 0.18, f * 0.97, i * 0.18));
  }

  click() {
    if (!this._ok()) return;
    this._tone(880, 0.06, 'square', 0.05);
  }
}
