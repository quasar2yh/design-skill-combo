// Web Audio로 직접 합성하는 효과음 / 숲 분위기음 (외부 음원 없음)
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];

export const Sfx = {
  ctx: null, master: null, amb: null, muted: false, cricketT: 2,

  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.55;
    this.master.connect(this.ctx.destination);
    this.buildAmbient();
  },
  resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.55, this.ctx.currentTime, 0.05);
  },

  buildAmbient() {
    const c = this.ctx;
    this.amb = c.createGain(); this.amb.gain.value = 0; this.amb.connect(this.master);
    // 낮게 깔리는 화음
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.connect(this.amb);
    for (const [f, v] of [[110, 0.05], [164.81, 0.035], [220.5, 0.02], [277.2, 0.015]]) {
      const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      const g = c.createGain(); g.gain.value = v;
      const lfo = c.createOscillator(); lfo.frequency.value = 0.07 + Math.random() * 0.1;
      const lg = c.createGain(); lg.gain.value = v * 0.6; lfo.connect(lg); lg.connect(g.gain); lfo.start();
      o.connect(g); g.connect(lp); o.start();
    }
    // 바람 소리
    const buf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 420; bp.Q.value = 0.6;
    const wg = c.createGain(); wg.gain.value = 0.035;
    const wl = c.createOscillator(); wl.frequency.value = 0.12; const wlg = c.createGain(); wlg.gain.value = 0.025;
    wl.connect(wlg); wlg.connect(wg.gain); wl.start();
    src.connect(bp); bp.connect(wg); wg.connect(this.amb); src.start();
    this.noiseBuf = buf;
  },
  start() { if (this.amb) this.amb.gain.setTargetAtTime(1, this.ctx.currentTime, 1.2); },
  suspendAmbient(s) { if (this.amb) this.amb.gain.setTargetAtTime(s ? 0.15 : 1, this.ctx.currentTime, 0.2); },

  tone(freq, dur, { type = 'sine', vol = 0.15, slide = 0, delay = 0, attack = 0.005 } = {}) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime + delay;
    const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.05);
  },
  noise(dur, { vol = 0.15, freq = 1200, q = 1, type = 'bandpass', slide = 0, delay = 0 } = {}) {
    if (!this.ctx || !this.noiseBuf) return;
    const c = this.ctx, t = c.currentTime + delay;
    const s = c.createBufferSource(); s.buffer = this.noiseBuf;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (slide) f.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  },

  pickup(chain) {
    const n = PENTA[(chain - 1) % PENTA.length];
    const f = 880 * Math.pow(2, n / 12);
    this.tone(f, 0.18, { vol: 0.09 });
    this.tone(f * 2, 0.12, { vol: 0.03, type: 'triangle' });
  },
  jump() { this.noise(0.22, { vol: 0.08, freq: 500, slide: 1800, q: 0.8 }); this.tone(330, 0.15, { vol: 0.04, slide: 220, type: 'triangle' }); },
  swish() { this.noise(0.12, { vol: 0.05, freq: 1800, slide: -900, q: 1.2 }); },
  hit() {
    this.tone(120, 0.35, { vol: 0.28, slide: -70, type: 'triangle' });
    this.noise(0.3, { vol: 0.22, freq: 700, slide: -500, q: 0.7, type: 'lowpass' });
    this.tone(196, 0.25, { vol: 0.06, type: 'sawtooth', slide: -80 });
  },
  heal() { [0, 4, 7, 12].forEach((s, i) => this.tone(523.25 * Math.pow(2, s / 12), 0.35, { vol: 0.08, delay: i * 0.08, type: 'triangle' })); },
  orb() {
    [0, 7, 12, 16, 19, 24].forEach((s, i) => this.tone(440 * Math.pow(2, s / 12), 0.4, { vol: 0.07, delay: i * 0.05 }));
    this.noise(0.6, { vol: 0.05, freq: 3000, slide: 3000, q: 2 });
  },
  gameOver() { [7, 3, 0, -5].forEach((s, i) => this.tone(330 * Math.pow(2, s / 12), 0.5, { vol: 0.09, delay: i * 0.18, type: 'triangle' })); },
  win() { [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => this.tone(392 * Math.pow(2, s / 12), 0.6, { vol: 0.08, delay: i * 0.1, type: 'triangle' })); },

  // 가끔 들리는 풀벌레 소리
  tick(dt, active) {
    if (!this.ctx || !active || this.muted) return;
    this.cricketT -= dt;
    if (this.cricketT <= 0) {
      this.cricketT = 1.5 + Math.random() * 4;
      const f = 3800 + Math.random() * 1200;
      for (let i = 0; i < 3; i++) this.tone(f, 0.05, { vol: 0.012, delay: i * 0.07, type: 'square' });
    }
  },
};
