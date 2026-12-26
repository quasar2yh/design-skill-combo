// Web Audio 합성 효과음 — 외부 에셋 없음. 첫 입력 뒤에 unlock() 으로 켠다.
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28];

export class Sfx {
  constructor() {
    this.ctx = null;
    let m = false;
    try { m = localStorage.getItem('moonfox.muted') === '1'; } catch (e) { /* 저장소 없음 */ }
    this.muted = m;
  }

  get ready() { return !!this.ctx && this.ctx.state === 'running'; }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      const c = this.ctx;
      this.master = c.createGain();
      this.master.gain.value = this.muted ? 0 : 0.85;
      const comp = c.createDynamicsCompressor();
      comp.threshold.value = -14; comp.ratio.value = 4;
      this.master.connect(comp).connect(c.destination);
      // 공용 노이즈 버퍼
      const len = c.sampleRate * 2;
      this.noiseBuf = c.createBuffer(1, len, c.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this._ambient();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    try { localStorage.setItem('moonfox.muted', this.muted ? '1' : '0'); } catch (e) { /* 무시 */ }
    if (this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.85, this.ctx.currentTime, 0.02);
    return this.muted;
  }

  _ambient() {
    // 숲 바람: 저역 통과 노이즈 + 느린 LFO, 아주 작게
    const c = this.ctx;
    const src = c.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380;
    const g = c.createGain(); g.gain.value = 0.035;
    const lfo = c.createOscillator(); lfo.frequency.value = 0.13;
    const lg = c.createGain(); lg.gain.value = 0.02;
    lfo.connect(lg).connect(g.gain);
    src.connect(lp).connect(g).connect(this.master);
    src.start(); lfo.start();
    // 낮은 패드 (달빛 분위기)
    const pad = c.createGain(); pad.gain.value = 0.012; pad.connect(this.master);
    for (const f of [110, 164.8, 220.5]) {
      const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(pad); o.start();
    }
  }

  _tone({ type = 'sine', f0 = 440, f1 = null, dur = 0.15, vol = 0.2, attack = 0.005, delay = 0, curve = 'exp' }) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime + delay;
    const o = c.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1) {
      if (curve === 'exp') o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      else o.frequency.linearRampToValueAtTime(f1, t + dur);
    }
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master);
    o.start(t); o.stop(t + dur + 0.05);
  }

  _noise({ dur = 0.2, vol = 0.2, type = 'lowpass', f0 = 1000, f1 = null, q = 0.8, delay = 0 }) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime + delay;
    const s = c.createBufferSource(); s.buffer = this.noiseBuf;
    const f = c.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(this.master);
    s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
  }

  jump() {
    this._tone({ type: 'sine', f0: 330, f1: 760, dur: 0.16, vol: 0.18 });
    this._noise({ dur: 0.12, vol: 0.06, type: 'highpass', f0: 2500 });
  }
  land() { this._noise({ dur: 0.09, vol: 0.12, type: 'lowpass', f0: 700, f1: 200 }); }
  slide() { this._noise({ dur: 0.35, vol: 0.1, type: 'bandpass', f0: 1800, f1: 400, q: 1.2 }); }
  lane() { this._noise({ dur: 0.07, vol: 0.05, type: 'bandpass', f0: 900, f1: 1800, q: 1.5 }); }
  bump() { this._tone({ type: 'triangle', f0: 160, f1: 120, dur: 0.08, vol: 0.08 }); }

  // 콤보에 따라 오음음계로 올라가는 수집음
  collect(chain) {
    const semi = PENTA[Math.min(PENTA.length - 1, Math.max(0, chain - 1))];
    const f = 659.25 * Math.pow(2, semi / 12);
    this._tone({ type: 'sine', f0: f, dur: 0.22, vol: 0.16 });
    this._tone({ type: 'triangle', f0: f * 2, dur: 0.12, vol: 0.05, delay: 0.015 });
  }

  hit() {
    this._tone({ type: 'sine', f0: 150, f1: 45, dur: 0.35, vol: 0.5 });
    this._tone({ type: 'square', f0: 95, f1: 60, dur: 0.12, vol: 0.06 });
    this._noise({ dur: 0.28, vol: 0.3, type: 'lowpass', f0: 1400, f1: 200 });
  }

  power() {
    [0, 4, 7, 12, 16, 19].forEach((s, i) => {
      this._tone({ type: 'triangle', f0: 523.25 * Math.pow(2, s / 12), dur: 0.35, vol: 0.11, delay: i * 0.055 });
    });
    this._noise({ dur: 0.6, vol: 0.05, type: 'highpass', f0: 5000, delay: 0.05 });
  }
  powerEnd() {
    this._tone({ type: 'triangle', f0: 784, f1: 523, dur: 0.3, vol: 0.09 });
  }
  smash() {
    this._noise({ dur: 0.25, vol: 0.18, type: 'bandpass', f0: 2400, f1: 600, q: 0.9 });
    this._tone({ type: 'sine', f0: 880, f1: 1320, dur: 0.14, vol: 0.07 });
  }
  start() {
    this._tone({ type: 'sine', f0: 523.25, dur: 0.18, vol: 0.14 });
    this._tone({ type: 'sine', f0: 783.99, dur: 0.3, vol: 0.14, delay: 0.1 });
  }
  gameOver() {
    [784, 659, 523, 392].forEach((f, i) => this._tone({ type: 'triangle', f0: f, dur: 0.4, vol: 0.12, delay: 0.12 + i * 0.16 }));
  }
  record() {
    [0, 4, 7, 12].forEach((s, i) => this._tone({ type: 'sine', f0: 659.25 * Math.pow(2, s / 12), dur: 0.3, vol: 0.1, delay: 0.9 + i * 0.09 }));
  }
}
