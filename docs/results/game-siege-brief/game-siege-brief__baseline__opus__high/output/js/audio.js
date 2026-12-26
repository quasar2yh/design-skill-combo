// Web Audio로 합성한 효과음 (외부 사운드 파일 없음)
export class Sfx {
  constructor() { this.ctx = null; this.master = null; this.noiseBuf = null; }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.55;
      this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate * 1.5;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  _noise(t, dur, freq, q, gain, type = 'lowpass', freqEnd) {
    const c = this.ctx;
    const src = c.createBufferSource(); src.buffer = this.noiseBuf;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (freqEnd) f.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.master);
    src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
  }

  _tone(t, dur, f0, f1, gain, type = 'sine') {
    const c = this.ctx;
    const o = c.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master);
    o.start(t); o.stop(t + dur + 0.05);
  }

  launch() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(t, 0.12, 180, 90, 0.25, 'square');      // 나무 삐걱
    this._noise(t + 0.05, 0.5, 400, 1.2, 0.5, 'bandpass', 2400); // 휙
    this._tone(t + 0.2, 0.25, 90, 45, 0.6);            // 멈춤대 충돌
    this._noise(t + 0.2, 0.18, 600, 0.8, 0.4);
  }

  tick(p) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(t, 0.05, 300 + p * 500, null, 0.05, 'triangle');
  }

  impact(strength, kind, vol = 1) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const g = Math.max(0.02, strength * vol);
    if (kind === 'wood') {
      this._tone(t, 0.12, 320 + Math.random() * 120, 180, 0.35 * g, 'triangle');
      this._noise(t, 0.1, 1800, 1, 0.3 * g, 'bandpass');
    } else if (kind === 'ground') {
      this._tone(t, 0.3, 80, 40, 0.8 * g);
      this._noise(t, 0.35, 300, 0.7, 0.6 * g);
    } else {
      this._tone(t, 0.2, 140 + Math.random() * 40, 60, 0.6 * g);
      this._noise(t, 0.25, 900, 0.9, 0.55 * g);
    }
  }

  fanfare() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      this._tone(t + i * 0.13, 0.35, f, null, 0.22, 'triangle');
      this._tone(t + i * 0.13, 0.35, f * 2, null, 0.05, 'square');
    });
    this._tone(t + 0.55, 0.9, 783.99, null, 0.18, 'triangle');
    this._tone(t + 0.55, 0.9, 1046.5, null, 0.18, 'triangle');
  }

  fail() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [392, 349.23, 311.13, 261.63].forEach((f, i) => this._tone(t + i * 0.22, 0.4, f, f * 0.97, 0.2, 'triangle'));
  }
}
