// Web Audio로 합성한 효과음. 외부 에셋 없음.
// 브라우저 자동 재생 정책 때문에 첫 입력(키/포인터) 뒤에 init()을 부른다.

export class Sfx {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.last = Object.create(null);
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    this.ctx = ctx;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 10;
    comp.ratio.value = 6;
    comp.attack.value = 0.003;
    comp.release.value = 0.15;
    comp.connect(ctx.destination);
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.55;
    this.master.connect(comp);
    // 1초짜리 화이트 노이즈 버퍼
    const len = ctx.sampleRate;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf;
  }

  setMuted(m) {
    this.muted = m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(m ? 0 : 0.55, this.ctx.currentTime, 0.02);
    }
  }

  // 같은 소리가 한 프레임에 수십 번 겹치지 않게 최소 간격을 둔다.
  gate(name, minGap) {
    if (!this.ctx || this.muted) return false;
    const t = this.ctx.currentTime;
    if (this.last[name] !== undefined && t - this.last[name] < minGap) return false;
    this.last[name] = t;
    return true;
  }

  tone({ type = 'square', f0 = 440, f1 = f0, dur = 0.1, vol = 0.2, delay = 0, attack = 0.002 }) {
    const ctx = this.ctx;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(f1, 20), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  noise({ dur = 0.15, vol = 0.3, type = 'lowpass', f0 = 2000, f1 = f0, q = 1, delay = 0, attack = 0.002 }) {
    const ctx = this.ctx;
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(f1, 20), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.master);
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.02);
  }

  shoot() {
    if (!this.gate('shoot', 0.05)) return;
    const p = 1 + (Math.random() - 0.5) * 0.08;
    this.tone({ type: 'square', f0: 880 * p, f1: 220 * p, dur: 0.07, vol: 0.07 });
    this.noise({ dur: 0.05, vol: 0.08, type: 'highpass', f0: 3000 });
  }
  hit() {
    if (!this.gate('hit', 0.03)) return;
    this.tone({ type: 'triangle', f0: 1400, f1: 700, dur: 0.05, vol: 0.12 });
  }
  kill(big = false) {
    if (!this.gate('kill', 0.04)) return;
    this.noise({ dur: big ? 0.5 : 0.28, vol: big ? 0.45 : 0.3, type: 'lowpass', f0: 3000, f1: 200 });
    this.tone({ type: 'sine', f0: big ? 140 : 180, f1: 40, dur: big ? 0.4 : 0.22, vol: 0.35 });
  }
  hurt() {
    if (!this.ctx || this.muted) return;
    this.tone({ type: 'sawtooth', f0: 320, f1: 60, dur: 0.35, vol: 0.28 });
    this.noise({ dur: 0.3, vol: 0.35, type: 'lowpass', f0: 1800, f1: 150 });
  }
  dash() {
    if (!this.gate('dash', 0.05)) return;
    this.noise({ dur: 0.2, vol: 0.3, type: 'bandpass', f0: 600, f1: 3500, q: 1.5, attack: 0.02 });
    this.tone({ type: 'sine', f0: 300, f1: 900, dur: 0.15, vol: 0.08 });
  }
  waveStart() {
    if (!this.ctx || this.muted) return;
    this.tone({ type: 'square', f0: 440, dur: 0.12, vol: 0.1 });
    this.tone({ type: 'square', f0: 660, dur: 0.12, vol: 0.1, delay: 0.13 });
    this.tone({ type: 'square', f0: 880, dur: 0.25, vol: 0.1, delay: 0.26 });
  }
  sniperCharge() {
    if (!this.gate('scharge', 0.08)) return;
    this.tone({ type: 'sine', f0: 500, f1: 1600, dur: 1.1, vol: 0.06, attack: 0.05 });
  }
  sniperShot() {
    if (!this.gate('sshot', 0.05)) return;
    this.tone({ type: 'sawtooth', f0: 1200, f1: 300, dur: 0.12, vol: 0.12 });
    this.noise({ dur: 0.08, vol: 0.12, type: 'highpass', f0: 2500 });
  }
  bossTele() {
    if (!this.gate('btele', 0.2)) return;
    this.tone({ type: 'sawtooth', f0: 90, f1: 260, dur: 0.6, vol: 0.18, attack: 0.05 });
  }
  bossFire() {
    if (!this.gate('bfire', 0.08)) return;
    this.noise({ dur: 0.25, vol: 0.25, type: 'lowpass', f0: 1500, f1: 300 });
    this.tone({ type: 'square', f0: 220, f1: 110, dur: 0.18, vol: 0.12 });
  }
  bossCharge() {
    if (!this.gate('bcharge', 0.2)) return;
    this.noise({ dur: 0.6, vol: 0.35, type: 'bandpass', f0: 300, f1: 1200, q: 2 });
  }
  alarm() {
    if (!this.ctx || this.muted) return;
    for (let i = 0; i < 3; i++) {
      this.tone({ type: 'sawtooth', f0: 520, f1: 380, dur: 0.38, vol: 0.12, delay: i * 0.45 });
    }
  }
  upgrade() {
    if (!this.ctx || this.muted) return;
    this.tone({ type: 'triangle', f0: 660, dur: 0.1, vol: 0.15 });
    this.tone({ type: 'triangle', f0: 990, dur: 0.2, vol: 0.15, delay: 0.08 });
  }
  victory() {
    if (!this.ctx || this.muted) return;
    [523, 659, 784, 1047].forEach((f, i) => this.tone({ type: 'square', f0: f, dur: 0.3, vol: 0.09, delay: i * 0.14 }));
  }
  defeat() {
    if (!this.ctx || this.muted) return;
    [392, 330, 262, 196].forEach((f, i) => this.tone({ type: 'triangle', f0: f, dur: 0.4, vol: 0.14, delay: i * 0.2 }));
  }
}
