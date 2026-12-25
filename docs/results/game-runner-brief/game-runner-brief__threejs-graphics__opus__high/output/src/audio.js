// WebAudio 합성 효과음 (외부 음원 파일 없음)
export class Sfx {
  constructor() { this.ctx = null; this.muted = false; this.master = null; }
  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.5;
    this.master.connect(this.ctx.destination);
    // 은은한 밤 숲의 패드
    const pad = this.ctx.createGain(); pad.gain.value = 0.035; pad.connect(this.master);
    const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 600; lp.connect(pad);
    for (const f of [110, 164.8, 220.5]) {
      const o = this.ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
      const lfo = this.ctx.createOscillator(); lfo.frequency.value = 0.07 + Math.random() * 0.05;
      const lg = this.ctx.createGain(); lg.gain.value = 1.5; lfo.connect(lg); lg.connect(o.detune);
      o.connect(lp); o.start(); lfo.start();
    }
  }
  setMuted(m) { this.muted = m; if (this.master) this.master.gain.value = m ? 0 : 0.5; }
  tone(freq, dur, type = 'sine', vol = 0.2, slide = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.05);
  }
  noise(dur, freq, vol = 0.2) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * dur), this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = this.ctx.createBufferSource(); s.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
    const g = this.ctx.createGain(); g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t);
  }
  collect(combo) {
    const base = 880 * Math.pow(2, Math.min(combo, 12) / 12);
    this.tone(base, 0.18, 'sine', 0.13); setTimeout(() => this.tone(base * 1.5, 0.22, 'sine', 0.08), 45);
  }
  jump() { this.noise(0.18, 1400, 0.12); this.tone(420, 0.16, 'sine', 0.05, 1.6); }
  slide() { this.noise(0.3, 700, 0.12); }
  lane() { this.noise(0.08, 2400, 0.05); }
  hit() { this.tone(140, 0.45, 'sawtooth', 0.18, 0.4); this.noise(0.35, 300, 0.3); }
  over() { [523, 440, 349, 262].forEach((f, i) => setTimeout(() => this.tone(f, 0.5, 'triangle', 0.12), i * 180)); }
  dawn() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.7, 'sine', 0.12), i * 150)); }
  level() { this.tone(660, 0.12, 'square', 0.04); setTimeout(() => this.tone(990, 0.16, 'square', 0.04), 90); }
}
