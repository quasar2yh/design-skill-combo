// Web Audio 합성 효과음. 외부 에셋 없음.
const PENTA = [0, 2, 4, 7, 9]; // 콤보 음계(펜타토닉)

export class Sfx {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    try { this.muted = localStorage.getItem('moonfox.muted') === '1'; } catch (e) { /* 저장소 없음 */ }
  }

  // 첫 사용자 입력 뒤에 호출
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.55;
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      this.master.connect(comp).connect(this.ctx.destination);
      this.noiseBuf = this.makeNoise();
      this.startAmbience();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    try { localStorage.setItem('moonfox.muted', this.muted ? '1' : '0'); } catch (e) { /* 무시 */ }
    if (this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.55, this.ctx.currentTime, 0.02);
    return this.muted;
  }

  makeNoise() {
    const len = this.ctx.sampleRate;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  ready() { return this.ctx && this.ctx.state === 'running'; }

  tone({ type = 'sine', f0, f1 = f0, dur = 0.15, gain = 0.3, attack = 0.005, delay = 0, dest = this.master }) {
    const c = this.ctx, t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(dest);
    o.start(t); o.stop(t + dur + 0.02);
  }

  noise({ dur = 0.2, gain = 0.3, freq = 1200, q = 1, type = 'bandpass', f1, delay = 0 }) {
    const c = this.ctx, t = c.currentTime + delay;
    const s = c.createBufferSource(); s.buffer = this.noiseBuf;
    const f = c.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(freq, t);
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(this.master);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }

  startAmbience() {
    // 낮게 깔리는 숲의 밤 패드
    const c = this.ctx;
    const g = c.createGain(); g.gain.value = 0.035;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 600;
    [110, 164.8, 220.5].forEach((f, i) => {
      const o = c.createOscillator(); o.type = i === 1 ? 'triangle' : 'sine'; o.frequency.value = f;
      const lfo = c.createOscillator(); lfo.frequency.value = 0.07 + i * 0.05;
      const lg = c.createGain(); lg.gain.value = 1.6;
      lfo.connect(lg).connect(o.detune);
      o.connect(lp); o.start(); lfo.start();
    });
    lp.connect(g).connect(this.master);
  }

  jump() { if (!this.ready()) return; this.tone({ type: 'triangle', f0: 320, f1: 640, dur: 0.16, gain: 0.18 }); this.noise({ dur: 0.1, gain: 0.05, freq: 2500, q: 0.7 }); }
  land() { if (!this.ready()) return; this.noise({ dur: 0.12, gain: 0.16, freq: 400, q: 0.8, type: 'lowpass', f1: 120 }); }
  slide() { if (!this.ready()) return; this.noise({ dur: 0.35, gain: 0.09, freq: 1800, q: 0.6, f1: 500 }); }
  lane() { if (!this.ready()) return; this.noise({ dur: 0.09, gain: 0.05, freq: 3000, q: 1.2, f1: 1400 }); }

  collect(chain) {
    if (!this.ready()) return;
    const step = Math.min(chain - 1, 14);
    const semis = 12 * Math.floor(step / 5) + PENTA[step % 5];
    const f = 784 * Math.pow(2, semis / 12);
    this.tone({ type: 'sine', f0: f, dur: 0.22, gain: 0.14 });
    this.tone({ type: 'sine', f0: f * 2, dur: 0.12, gain: 0.04 });
  }

  hit() {
    if (!this.ready()) return;
    this.noise({ dur: 0.28, gain: 0.35, freq: 900, q: 0.6, type: 'lowpass', f1: 150 });
    this.tone({ type: 'sawtooth', f0: 180, f1: 55, dur: 0.3, gain: 0.16 });
  }

  power() {
    if (!this.ready()) return;
    [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone({ type: 'triangle', f0: f, dur: 0.35, gain: 0.12, delay: i * 0.06 }));
  }

  powerEnd() { if (!this.ready()) return; this.tone({ type: 'sine', f0: 880, f1: 440, dur: 0.3, gain: 0.1 }); }

  gameOver() {
    if (!this.ready()) return;
    [392, 330, 262, 196].forEach((f, i) => this.tone({ type: 'triangle', f0: f, dur: 0.45, gain: 0.13, delay: i * 0.14 }));
  }

  record() {
    if (!this.ready()) return;
    [784, 988, 1175, 1568].forEach((f, i) => this.tone({ type: 'sine', f0: f, dur: 0.4, gain: 0.1, delay: 0.7 + i * 0.09 }));
  }

  click() { if (!this.ready()) return; this.tone({ type: 'sine', f0: 660, dur: 0.07, gain: 0.08 }); }
}
