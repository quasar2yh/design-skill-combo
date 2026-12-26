// 합성 사운드 (외부 오디오 파일 없음) — WebAudio로 모든 효과음을 즉석에서 만든다.
export class Sfx {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.lastThud = 0;
    this.lastClack = 0;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.7;
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    this.master.connect(comp).connect(this.ctx.destination);
    // 노이즈 버퍼 공유
    const len = this.ctx.sampleRate * 2;
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.startAmbience();
  }

  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.7, this.ctx.currentTime, 0.05);
  }

  get t() { return this.ctx.currentTime; }

  noiseSrc() {
    const s = this.ctx.createBufferSource();
    s.buffer = this.noise;
    s.loop = true;
    s.playbackRate.value = 0.8 + Math.random() * 0.4;
    return s;
  }

  env(gainNode, t0, a, peak, dec) {
    const g = gainNode.gain;
    g.setValueAtTime(0.0001, t0);
    g.exponentialRampToValueAtTime(peak, t0 + a);
    g.exponentialRampToValueAtTime(0.0001, t0 + a + dec);
  }

  startAmbience() {
    const n = this.noiseSrc();
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 380;
    const g = this.ctx.createGain();
    g.gain.value = 0.035;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.13;
    const lg = this.ctx.createGain();
    lg.gain.value = 160;
    lfo.connect(lg).connect(f.frequency);
    n.connect(f).connect(g).connect(this.master);
    n.start();
    lfo.start();
  }

  launch() {
    if (!this.ctx) return;
    const t = this.t;
    // 나무 삐걱임
    const o = this.ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(95, t);
    o.frequency.exponentialRampToValueAtTime(55, t + 0.35);
    const of = this.ctx.createBiquadFilter();
    of.type = 'bandpass';
    of.frequency.value = 420;
    of.Q.value = 3;
    const og = this.ctx.createGain();
    this.env(og, t, 0.02, 0.25, 0.35);
    o.connect(of).connect(og).connect(this.master);
    o.start(t); o.stop(t + 0.5);
    // 바람 가르는 소리
    const n = this.noiseSrc();
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 1.2;
    f.frequency.setValueAtTime(300, t + 0.1);
    f.frequency.exponentialRampToValueAtTime(1800, t + 0.45);
    f.frequency.exponentialRampToValueAtTime(500, t + 1.0);
    const g = this.ctx.createGain();
    this.env(g, t + 0.1, 0.25, 0.45, 0.75);
    n.connect(f).connect(g).connect(this.master);
    n.start(t); n.stop(t + 1.3);
    // 둔탁한 받침대 충격
    this.thump(t + 0.42, 0.35, 70);
  }

  thump(t, vol, freq) {
    const o = this.ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq * 1.8, t);
    o.frequency.exponentialRampToValueAtTime(freq * 0.6, t + 0.25);
    const g = this.ctx.createGain();
    this.env(g, t, 0.005, vol, 0.3);
    o.connect(g).connect(this.master);
    o.start(t); o.stop(t + 0.4);
  }

  // 큰 충돌(투사체가 성벽에 맞을 때)
  impact(strength) {
    if (!this.ctx) return;
    const now = this.t;
    if (now - this.lastThud < 0.07) return;
    this.lastThud = now;
    const v = Math.min(1, Math.max(0.12, strength));
    const n = this.noiseSrc();
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(1800 * v + 300, now);
    f.frequency.exponentialRampToValueAtTime(180, now + 0.4);
    const g = this.ctx.createGain();
    this.env(g, now, 0.004, 0.9 * v, 0.45 + 0.4 * v);
    n.connect(f).connect(g).connect(this.master);
    n.start(now); n.stop(now + 1.1);
    this.thump(now, 0.8 * v, 55);
  }

  // 돌끼리 부딪히는 짧은 소리
  clack(strength) {
    if (!this.ctx) return;
    const now = this.t;
    if (now - this.lastClack < 0.045) return;
    this.lastClack = now;
    const v = Math.min(0.5, Math.max(0.05, strength));
    const n = this.noiseSrc();
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 500 + Math.random() * 900;
    f.Q.value = 2.5;
    const g = this.ctx.createGain();
    this.env(g, now, 0.002, v, 0.12 + Math.random() * 0.08);
    n.connect(f).connect(g).connect(this.master);
    n.start(now); n.stop(now + 0.3);
  }

  explosion() {
    if (!this.ctx) return;
    const t = this.t;
    const n = this.noiseSrc();
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(3000, t);
    f.frequency.exponentialRampToValueAtTime(120, t + 1.4);
    const g = this.ctx.createGain();
    this.env(g, t, 0.005, 1.0, 1.6);
    n.connect(f).connect(g).connect(this.master);
    n.start(t); n.stop(t + 1.8);
    this.thump(t, 1.0, 40);
  }

  horn() {
    if (!this.ctx) return;
    const t = this.t;
    [[220, 0], [330, 0.18]].forEach(([fr, dt]) => {
      const o = this.ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = fr;
      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 1100;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t + dt);
      g.gain.exponentialRampToValueAtTime(0.22, t + dt + 0.06);
      g.gain.setValueAtTime(0.22, t + dt + 0.32);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.6);
      o.connect(f).connect(g).connect(this.master);
      o.start(t + dt); o.stop(t + dt + 0.7);
    });
  }

  notes(seq, type = 'triangle', vol = 0.22) {
    if (!this.ctx) return;
    const t = this.t;
    seq.forEach(([fr, dt, dur]) => {
      const o = this.ctx.createOscillator();
      o.type = type;
      o.frequency.value = fr;
      const g = this.ctx.createGain();
      this.env(g, t + dt, 0.02, vol, dur);
      o.connect(g).connect(this.master);
      o.start(t + dt); o.stop(t + dt + dur + 0.1);
    });
  }

  fanfare() { this.notes([[392, 0, 0.2], [523, 0.15, 0.2], [659, 0.3, 0.2], [784, 0.45, 0.6], [659, 0.62, 0.15], [784, 0.75, 0.9]]); }
  fail() { this.notes([[392, 0, 0.35], [349, 0.3, 0.35], [311, 0.6, 0.35], [262, 0.9, 0.9]], 'sawtooth', 0.1); }
  click() { this.notes([[880, 0, 0.05]], 'square', 0.05); }
  tick() { this.notes([[1320, 0, 0.03]], 'square', 0.025); }
}
