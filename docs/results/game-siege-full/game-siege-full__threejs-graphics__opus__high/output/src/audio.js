// WebAudio 합성 효과음 — 외부 음원 없음. 재질마다 다른 충돌음.
export class Sfx {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.last = {};
  }
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.55;
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    this.master.connect(comp);
    comp.connect(this.ctx.destination);
    const len = this.ctx.sampleRate * 1.5;
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    let seed = 12345;
    for (let i = 0; i < len; i++) { seed = (seed * 16807) % 2147483647; d[i] = (seed / 2147483647) * 2 - 1; }
  }
  get ok() { return this.ctx && this.enabled && this.ctx.state === 'running'; }
  limit(key, gap) {
    const t = performance.now();
    if (this.last[key] && t - this.last[key] < gap) return false;
    this.last[key] = t;
    return true;
  }
  env(g, t, a, peak, dec) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
  }
  noiseBurst(type, freq, q, peak, dec, sweepTo, delay = 0) {
    const c = this.ctx, t = c.currentTime + delay;
    const src = c.createBufferSource();
    src.buffer = this.noise;
    src.playbackRate.value = 0.8 + Math.random() * 0.4;
    const f = c.createBiquadFilter();
    f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dec);
    const g = c.createGain();
    this.env(g, t, 0.004, peak, dec);
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(t, Math.random() * 0.5, dec + 0.1);
  }
  tone(type, freq, peak, dec, freqTo, delay = 0) {
    const c = this.ctx, t = c.currentTime + delay;
    const o = c.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (freqTo) o.frequency.exponentialRampToValueAtTime(freqTo, t + dec);
    const g = c.createGain();
    this.env(g, t, 0.003, peak, dec);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dec + 0.05);
  }

  /** 재질별 충돌음. s = 0..1 세기 */
  hit(mat, s) {
    if (!this.ok || !this.limit('hit' + mat, 45)) return;
    s = Math.min(1, Math.max(0.05, s));
    if (mat === 'wood') {
      const f = 170 + Math.random() * 90;
      this.tone('triangle', f, 0.35 * s, 0.12, f * 0.7);
      this.noiseBurst('bandpass', 900 + Math.random() * 500, 3, 0.4 * s, 0.08);
    } else if (mat === 'stone') {
      this.tone('sine', 70 + Math.random() * 25, 0.6 * s, 0.25, 45);
      this.noiseBurst('lowpass', 500, 0.7, 0.45 * s, 0.18);
    } else if (mat === 'glass') {
      for (let k = 0; k < 3; k++) this.tone('sine', 2400 + Math.random() * 2600, 0.1 * s, 0.25 + Math.random() * 0.3);
      this.noiseBurst('highpass', 5000, 1, 0.12 * s, 0.05);
    }
  }
  shatter(mat) {
    if (!this.ok || !this.limit('br' + mat, 60)) return;
    if (mat === 'glass') {
      for (let k = 0; k < 7; k++) this.tone('sine', 1800 + Math.random() * 4200, 0.07, 0.3 + Math.random() * 0.5, null, Math.random() * 0.12);
      this.noiseBurst('highpass', 3000, 0.8, 0.35, 0.35);
    } else if (mat === 'wood') {
      this.noiseBurst('bandpass', 700, 1.2, 0.6, 0.22, 300);
      this.tone('sawtooth', 120, 0.12, 0.12, 60);
      this.noiseBurst('highpass', 2500, 1, 0.2, 0.06, null, 0.03);
    } else {
      this.noiseBurst('lowpass', 900, 0.8, 0.7, 0.4, 150);
      this.tone('sine', 55, 0.5, 0.35, 35);
    }
  }
  explode() {
    if (!this.ok) return;
    this.noiseBurst('lowpass', 1800, 0.6, 1.0, 1.1, 90);
    this.tone('sine', 70, 0.9, 0.7, 28);
    this.noiseBurst('bandpass', 400, 0.5, 0.5, 0.5, 120, 0.05);
  }
  launch(p) {
    if (!this.ok) return;
    this.tone('square', 90, 0.08, 0.08, 60);
    this.noiseBurst('bandpass', 350, 1.5, 0.35 + p * 0.3, 0.4, 1600);
    this.tone('triangle', 140, 0.35, 0.18, 80, 0.06); // 팔이 멈춤대를 때림
    this.noiseBurst('lowpass', 600, 1, 0.4, 0.12, null, 0.06);
  }
  creak(t) {
    if (!this.ok || !this.limit('creak', 140)) return;
    this.tone('sawtooth', 80 + t * 90 + Math.random() * 20, 0.03 + t * 0.04, 0.09, 70 + t * 60);
  }
  split() {
    if (!this.ok) return;
    this.noiseBurst('highpass', 1800, 1, 0.4, 0.12);
    this.tone('square', 900, 0.08, 0.12, 400);
  }
  flag() {
    if (!this.ok) return;
    [784, 659, 523].forEach((f, i) => this.tone('triangle', f, 0.18, 0.18, null, i * 0.09));
  }
  bridge() {
    if (!this.ok) return;
    this.noiseBurst('bandpass', 300, 2, 0.6, 0.5, 120);
    this.tone('sawtooth', 110, 0.15, 0.4, 50);
  }
  ui() {
    if (!this.ok) return;
    this.tone('triangle', 660, 0.1, 0.06);
  }
  win() {
    if (!this.ok) return;
    [523, 659, 784, 1047].forEach((f, i) => this.tone('triangle', f, 0.2, 0.35, null, i * 0.12));
  }
  lose() {
    if (!this.ok) return;
    [392, 349, 311, 262].forEach((f, i) => this.tone('triangle', f, 0.18, 0.4, null, i * 0.16));
  }
  star(i) {
    if (!this.ok) return;
    this.tone('sine', 880 + i * 220, 0.18, 0.3);
  }
}
