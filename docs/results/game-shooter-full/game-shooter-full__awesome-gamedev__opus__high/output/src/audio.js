// Web Audio 합성 효과음. 외부 에셋 없음.
// 첫 입력(keydown/pointerdown)에서 unlock()으로 켠다.

export class SFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.last = Object.create(null);
    try { this.muted = localStorage.getItem('reactorKeeper.muted') === '1'; } catch (e) { /* 저장소 없음 */ }
  }

  get ready() { return !!this.ctx && this.ctx.state === 'running'; }

  unlock() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!this.ctx) {
      this.ctx = new AC();
      const c = this.ctx;
      this.master = c.createGain();
      this.master.gain.value = this.muted ? 0 : 0.7;
      const comp = c.createDynamicsCompressor();
      comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.12;
      this.master.connect(comp); comp.connect(c.destination);
      this.sfxBus = c.createGain(); this.sfxBus.gain.value = 1; this.sfxBus.connect(this.master);
      // 화이트 노이즈 버퍼
      const len = c.sampleRate * 1.0;
      this.noise = c.createBuffer(1, len, c.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      // 디스토션 커브
      this.curve = new Float32Array(1024);
      for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; this.curve[i] = Math.tanh(x * 3.5); }
      this._ambient();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  setMuted(m) {
    this.muted = m;
    try { localStorage.setItem('reactorKeeper.muted', m ? '1' : '0'); } catch (e) { /* 무시 */ }
    if (this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.7, this.ctx.currentTime, 0.02);
  }
  toggleMute() { this.setMuted(!this.muted); return this.muted; }

  _gate(name, minGap) {
    if (!this.ready) return false;
    const t = this.ctx.currentTime;
    if (this.last[name] !== undefined && t - this.last[name] < minGap) return false;
    this.last[name] = t;
    return true;
  }

  _out(pan) {
    const c = this.ctx;
    if (pan && c.createStereoPanner) {
      const p = c.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      p.connect(this.sfxBus);
      return p;
    }
    return this.sfxBus;
  }

  _tone({ type = 'sine', f0 = 440, f1 = f0, dur = 0.1, gain = 0.2, attack = 0.002, delay = 0, pan = 0, curve = 'exp', dist = false, lp = 0 }) {
    const c = this.ctx, t = c.currentTime + delay;
    const o = c.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) {
      if (curve === 'exp') o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
      else o.frequency.linearRampToValueAtTime(f1, t + dur);
    }
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = o;
    if (dist) { const ws = c.createWaveShaper(); ws.curve = this.curve; node.connect(ws); node = ws; }
    if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; node.connect(f); node = f; }
    node.connect(g); g.connect(this._out(pan));
    o.start(t); o.stop(t + dur + 0.05);
  }

  _noise({ dur = 0.2, gain = 0.2, type = 'lowpass', f0 = 2000, f1 = f0, q = 1, attack = 0.002, delay = 0, pan = 0 }) {
    const c = this.ctx, t = c.currentTime + delay;
    const s = c.createBufferSource(); s.buffer = this.noise;
    s.playbackRate.value = 0.8 + Math.random() * 0.4;
    const f = c.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this._out(pan));
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }

  _ambient() {
    // 반응로의 낮은 웅웅거림 + 아주 옅은 경보 맥동
    const c = this.ctx;
    const g = c.createGain(); g.gain.value = 0.035; g.connect(this.master);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 320; lp.connect(g);
    [55, 55.6, 110.3].forEach((f, i) => {
      const o = c.createOscillator(); o.type = i === 2 ? 'triangle' : 'sawtooth'; o.frequency.value = f;
      const og = c.createGain(); og.gain.value = i === 2 ? 0.4 : 0.6; o.connect(og); og.connect(lp); o.start();
    });
    const lfo = c.createOscillator(); lfo.frequency.value = 0.25;
    const lg = c.createGain(); lg.gain.value = 0.015; lfo.connect(lg); lg.connect(g.gain); lfo.start();
  }

  // ---------- 게임 효과음 ----------
  shoot(pan) {
    if (!this._gate('shoot', 0.045)) return;
    const p = 0.97 + Math.random() * 0.06;
    this._tone({ type: 'square', f0: 1500 * p, f1: 340 * p, dur: 0.07, gain: 0.045, pan, lp: 4200 });
    this._noise({ dur: 0.03, gain: 0.05, type: 'highpass', f0: 3000, pan });
  }
  hit(pan) {
    if (!this._gate('hit', 0.03)) return;
    this._tone({ type: 'triangle', f0: 1900, f1: 700, dur: 0.05, gain: 0.08, pan });
  }
  kill(pan, big = false) {
    if (!this._gate('kill', 0.03)) return;
    this._noise({ dur: big ? 0.55 : 0.28, gain: big ? 0.35 : 0.22, type: 'lowpass', f0: big ? 2600 : 3200, f1: 200, pan });
    this._tone({ type: 'sine', f0: big ? 160 : 210, f1: 40, dur: big ? 0.45 : 0.22, gain: big ? 0.45 : 0.28, pan });
    this._tone({ type: 'square', f0: 880, f1: 1320, dur: 0.06, gain: 0.03, pan, delay: 0.01 });
  }
  crateHit(pan) {
    if (!this._gate('crate', 0.06)) return;
    this._noise({ dur: 0.05, gain: 0.04, type: 'bandpass', f0: 2400, q: 3, pan });
  }
  hurt() {
    if (!this._gate('hurt', 0.1)) return;
    this._tone({ type: 'sawtooth', f0: 260, f1: 50, dur: 0.38, gain: 0.32, dist: true, lp: 1800 });
    this._noise({ dur: 0.3, gain: 0.3, type: 'lowpass', f0: 1800, f1: 300 });
    this._tone({ type: 'square', f0: 120, f1: 90, dur: 0.2, gain: 0.12, delay: 0.05 });
  }
  dash() {
    if (!this._gate('dash', 0.08)) return;
    this._noise({ dur: 0.22, gain: 0.2, type: 'bandpass', f0: 500, f1: 3200, q: 2.2 });
    this._tone({ type: 'sine', f0: 300, f1: 900, dur: 0.15, gain: 0.08 });
  }
  dashReady() {
    if (!this._gate('dashReady', 0.2)) return;
    this._tone({ type: 'sine', f0: 1320, dur: 0.06, gain: 0.04 });
  }
  waveStart() {
    if (!this._gate('wave', 0.3)) return;
    [0, 0.22].forEach((d, i) => {
      this._tone({ type: 'square', f0: 620, f1: 620, dur: 0.16, gain: 0.07, delay: d, lp: 2400 });
      this._tone({ type: 'square', f0: 930, f1: 930, dur: 0.16, gain: 0.05, delay: d + 0.08, lp: 2400 });
    });
    this._noise({ dur: 0.6, gain: 0.06, type: 'bandpass', f0: 300, f1: 1200, q: 4, delay: 0.1 });
  }
  waveClear() {
    if (!this._gate('clear', 0.3)) return;
    [523, 659, 784, 1046].forEach((f, i) => this._tone({ type: 'triangle', f0: f, dur: 0.22, gain: 0.09, delay: i * 0.07 }));
  }
  sniperAim(pan) {
    // 1.2초 예고 동안 상승하는 경고음
    if (!this._gate('sAim', 0.15)) return;
    this._tone({ type: 'sine', f0: 520, f1: 1400, dur: 0.85, gain: 0.06, pan, attack: 0.05 });
  }
  sniperLock(pan) {
    if (!this._gate('sLock', 0.1)) return;
    [0, 0.09, 0.18].forEach(d => this._tone({ type: 'square', f0: 1760, dur: 0.05, gain: 0.05, delay: d, pan, lp: 5000 }));
  }
  sniperShot(pan) {
    if (!this._gate('sShot', 0.05)) return;
    this._tone({ type: 'sawtooth', f0: 2200, f1: 180, dur: 0.18, gain: 0.12, pan, lp: 6000 });
    this._noise({ dur: 0.12, gain: 0.1, type: 'highpass', f0: 1500, pan });
  }
  bossTell() {
    this._tone({ type: 'sawtooth', f0: 90, f1: 360, dur: 0.75, gain: 0.14, lp: 1400, attack: 0.05 });
  }
  bossBarrage() {
    if (!this._gate('bBar', 0.12)) return;
    this._tone({ type: 'square', f0: 500, f1: 140, dur: 0.2, gain: 0.1, lp: 2000 });
    this._noise({ dur: 0.18, gain: 0.1, type: 'bandpass', f0: 900, q: 1.5 });
  }
  bossChargeTell() {
    [0, 0.25, 0.5].forEach(d => this._tone({ type: 'sawtooth', f0: 220, f1: 240, dur: 0.18, gain: 0.1, delay: d, lp: 1500 }));
  }
  bossCharge() {
    this._noise({ dur: 0.7, gain: 0.25, type: 'lowpass', f0: 600, f1: 2400, q: 2 });
    this._tone({ type: 'sawtooth', f0: 70, f1: 140, dur: 0.6, gain: 0.18, dist: true, lp: 900 });
  }
  bossSlam() {
    this._noise({ dur: 0.4, gain: 0.3, type: 'lowpass', f0: 900, f1: 100 });
    this._tone({ type: 'sine', f0: 110, f1: 35, dur: 0.4, gain: 0.35 });
  }
  summon() {
    this._tone({ type: 'triangle', f0: 300, f1: 900, dur: 0.8, gain: 0.08, curve: 'lin', attack: 0.1 });
    this._tone({ type: 'triangle', f0: 305, f1: 910, dur: 0.8, gain: 0.06, curve: 'lin', attack: 0.1, delay: 0.03 });
  }
  bossRoar() {
    this._tone({ type: 'sawtooth', f0: 60, f1: 40, dur: 1.2, gain: 0.3, dist: true, lp: 700, attack: 0.08 });
    this._tone({ type: 'square', f0: 180, f1: 90, dur: 1.0, gain: 0.08, lp: 1200, attack: 0.05 });
    this._noise({ dur: 1.0, gain: 0.15, type: 'bandpass', f0: 300, f1: 900, q: 1 });
  }
  pick() {
    [660, 880, 1320].forEach((f, i) => this._tone({ type: 'triangle', f0: f, dur: 0.16, gain: 0.09, delay: i * 0.05 }));
  }
  uiMove() {
    if (!this._gate('ui', 0.04)) return;
    this._tone({ type: 'sine', f0: 980, dur: 0.04, gain: 0.04 });
  }
  victory() {
    const notes = [523, 659, 784, 1046, 784, 1046, 1318];
    notes.forEach((f, i) => this._tone({ type: 'triangle', f0: f, dur: 0.3, gain: 0.1, delay: i * 0.12 }));
  }
  defeat() {
    [392, 330, 262, 196].forEach((f, i) => this._tone({ type: 'sawtooth', f0: f, f1: f * 0.97, dur: 0.4, gain: 0.07, delay: i * 0.2, lp: 1400 }));
  }
}
