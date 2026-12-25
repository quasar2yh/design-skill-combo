// Web Audio 합성 효과음. 첫 사용자 입력에서 AudioContext를 만든다(자동재생 정책).
export class Sfx {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.last = Object.create(null);
  }
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = this.ctx = new AC();
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.6;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 10; comp.ratio.value = 5;
    this.master.connect(comp); comp.connect(ctx.destination);
    const len = ctx.sampleRate;
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    let s = 12345;
    for (let i = 0; i < len; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; d[i] = (s / 0x7fffffff) * 2 - 1; }
  }
  setMuted(m) {
    this.muted = m;
    if (this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.6, this.ctx.currentTime, 0.02);
  }
  ok(name, gap) {
    if (!this.ctx || this.muted) return false;
    const t = this.ctx.currentTime;
    if (this.last[name] !== undefined && t - this.last[name] < gap) return false;
    this.last[name] = t;
    return true;
  }
  env(g, t, a, peak, dur) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }
  tone(type, f0, f1, dur, vol, delay = 0, attack = 0.004) {
    const c = this.ctx, t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(f1, 1), t + dur);
    this.env(g, t, attack, vol, dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.02);
  }
  hiss(dur, vol, type, f0, f1, q = 1, delay = 0, attack = 0.003) {
    const c = this.ctx, t = c.currentTime + delay;
    const src = c.createBufferSource(); src.buffer = this.noise;
    src.playbackRate.value = 0.7 + Math.random() * 0.6;
    const f = c.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(f1, 10), t + dur);
    const g = c.createGain();
    this.env(g, t, attack, vol, dur);
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.02);
  }
  shoot() { if (!this.ok('shoot', 0.05)) return; this.tone('square', 1250, 420, 0.06, 0.045); this.hiss(0.04, 0.05, 'highpass', 3000, 6000); }
  hit() { if (!this.ok('hit', 0.03)) return; this.tone('triangle', 1700, 900, 0.045, 0.07); }
  kill(big) {
    if (!this.ok('kill', 0.04)) return;
    this.hiss(big ? 0.45 : 0.26, big ? 0.5 : 0.32, 'lowpass', 2600, 160, 0.8);
    this.tone('sine', big ? 120 : 170, 38, big ? 0.4 : 0.22, big ? 0.5 : 0.32);
  }
  hurt() { if (!this.ok('hurt', 0.1)) return; this.tone('sawtooth', 240, 55, 0.32, 0.25); this.hiss(0.22, 0.3, 'bandpass', 900, 200, 1.5); }
  dash() { if (!this.ok('dash', 0.08)) return; this.hiss(0.2, 0.22, 'bandpass', 500, 3200, 2.5); this.tone('sine', 300, 700, 0.12, 0.05); }
  waveStart() { if (!this.ok('wave', 0.3)) return; this.tone('square', 523, 523, 0.12, 0.08); this.tone('square', 784, 784, 0.18, 0.08, 0.14); }
  waveClear() { if (!this.ok('clear', 0.3)) return; [523, 659, 784].forEach((f, i) => this.tone('triangle', f, f, 0.16, 0.1, i * 0.08)); }
  sniperAim() { if (!this.ok('aim', 0.15)) return; this.tone('sine', 380, 1100, 1.15, 0.035, 0, 0.05); }
  sniperShot() { if (!this.ok('eshot', 0.04)) return; this.tone('sawtooth', 900, 160, 0.14, 0.09); }
  bossTele() { if (!this.ok('btele', 0.2)) return; this.tone('sawtooth', 70, 260, 0.6, 0.16, 0, 0.05); }
  bossRing() { if (!this.ok('bring', 0.1)) return; this.tone('square', 330, 120, 0.2, 0.12); this.hiss(0.18, 0.15, 'bandpass', 1500, 500, 2); }
  bossSlam() { if (!this.ok('bslam', 0.1)) return; this.tone('sine', 90, 30, 0.45, 0.5); this.hiss(0.35, 0.35, 'lowpass', 1200, 100); }
  summon() { if (!this.ok('summon', 0.2)) return; [300, 360, 300, 420].forEach((f, i) => this.tone('square', f, f, 0.1, 0.06, i * 0.1)); }
  alarm() { if (!this.ok('alarm', 0.5)) return; for (let i = 0; i < 3; i++) this.tone('sawtooth', 440, 330, 0.35, 0.1, i * 0.42, 0.02); }
  upgrade() { if (!this.ok('up', 0.1)) return; [660, 880, 1320].forEach((f, i) => this.tone('triangle', f, f, 0.12, 0.09, i * 0.06)); }
  click() { if (!this.ok('click', 0.05)) return; this.tone('square', 900, 900, 0.03, 0.04); }
  win() { if (!this.ok('win', 0.5)) return; [523, 659, 784, 1046].forEach((f, i) => this.tone('triangle', f, f, 0.3, 0.12, i * 0.13)); }
  lose() { if (!this.ok('lose', 0.5)) return; [392, 311, 233, 175].forEach((f, i) => this.tone('sawtooth', f, f * 0.98, 0.32, 0.08, i * 0.16)); }
}
