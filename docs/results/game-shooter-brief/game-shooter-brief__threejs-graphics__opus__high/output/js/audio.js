// WebAudio로 즉석 합성하는 효과음 (외부 음원 파일 없음).
export class Sfx {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.last = {};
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
    this.master.gain.value = this.muted ? 0 : 0.5;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 6;
    this.master.connect(comp);
    comp.connect(ctx.destination);

    const len = ctx.sampleRate;
    this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    let s = 12345;
    for (let i = 0; i < len; i++) {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      d[i] = (s / 0x7fffffff) * 2 - 1;
    }

    // 정거장 배경 웅웅거림
    const hum = ctx.createOscillator();
    hum.type = 'sawtooth';
    hum.frequency.value = 48;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 140;
    const hg = ctx.createGain();
    hg.gain.value = 0.035;
    hum.connect(lp).connect(hg).connect(this.master);
    hum.start();
  }

  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.5, this.ctx.currentTime, 0.02);
  }

  _gate(name, ms) {
    const t = performance.now();
    if (this.last[name] && t - this.last[name] < ms) return true;
    this.last[name] = t;
    return false;
  }

  tone({ type = 'square', f0 = 440, f1 = f0, dur = 0.1, gain = 0.1, delay = 0 }) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  noise({ dur = 0.3, gain = 0.2, f0 = 2000, f1 = 200, q = 0.8, delay = 0 }) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.master);
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.02);
  }

  shot() { if (!this._gate('shot', 55)) this.tone({ type: 'square', f0: 1500, f1: 320, dur: 0.06, gain: 0.035 }); }
  hit() { if (!this._gate('hit', 35)) this.tone({ type: 'triangle', f0: 700, f1: 240, dur: 0.05, gain: 0.05 }); }
  enemyShot() { if (!this._gate('eshot', 70)) this.tone({ type: 'sine', f0: 380, f1: 900, dur: 0.12, gain: 0.04 }); }
  boom(size = 1) {
    if (this._gate('boom', 45)) return;
    this.noise({ dur: 0.3 + 0.25 * size, gain: Math.min(0.5, 0.18 + 0.12 * size), f0: 2600, f1: 90 });
    this.tone({ type: 'sine', f0: 140, f1: 32, dur: 0.25 + 0.15 * size, gain: 0.22 });
  }
  hurt() { if (!this._gate('hurt', 120)) { this.tone({ type: 'sawtooth', f0: 220, f1: 70, dur: 0.25, gain: 0.12 }); this.noise({ dur: 0.15, gain: 0.12, f0: 900, f1: 200 }); } }
  coreHit() { if (!this._gate('core', 220)) this.tone({ type: 'square', f0: 160, f1: 110, dur: 0.18, gain: 0.06 }); }
  pickup() { [0, 0.06, 0.12].forEach((d, i) => this.tone({ type: 'triangle', f0: 600 + i * 260, f1: 900 + i * 300, dur: 0.1, gain: 0.07, delay: d })); }
  dash() { this.noise({ dur: 0.18, gain: 0.12, f0: 5000, f1: 600, q: 2 }); }
  emp() { this.tone({ type: 'sawtooth', f0: 80, f1: 1800, dur: 0.5, gain: 0.12 }); this.noise({ dur: 0.8, gain: 0.25, f0: 6000, f1: 100 }); }
  alarm() { [0, 0.32].forEach((d) => { this.tone({ type: 'square', f0: 660, f1: 640, dur: 0.14, gain: 0.05, delay: d }); this.tone({ type: 'square', f0: 440, f1: 430, dur: 0.14, gain: 0.05, delay: d + 0.16 }); }); }
  win() { [0, 0.12, 0.24, 0.4].forEach((d, i) => this.tone({ type: 'triangle', f0: [523, 659, 784, 1046][i], f1: [523, 659, 784, 1046][i], dur: 0.3, gain: 0.09, delay: d })); }
  lose() { this.tone({ type: 'sawtooth', f0: 300, f1: 40, dur: 1.4, gain: 0.12 }); }
}
