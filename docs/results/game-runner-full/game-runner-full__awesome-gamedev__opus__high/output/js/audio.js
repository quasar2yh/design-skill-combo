// audio.js — Web Audio로 합성한 효과음과 잔잔한 배경 패드. 외부 에셋 없음.
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28];

export class Sound {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.music = null;
  }

  /** 첫 사용자 입력에서 호출 */
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = (this.ctx = new AC());
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.8;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    this.master.connect(comp).connect(ctx.destination);
    this.sfx = ctx.createGain(); this.sfx.gain.value = 0.9; this.sfx.connect(this.master);
    this.bgm = ctx.createGain(); this.bgm.gain.value = 0; this.bgm.connect(this.master);
    // 노이즈 버퍼
    const len = ctx.sampleRate * 1.0;
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.startMusic();
  }

  setMuted(m) {
    this.muted = m;
    if (this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.8, this.ctx.currentTime, 0.03);
  }

  setMusicLevel(v, tc = 0.6) {
    if (this.ctx) this.bgm.gain.setTargetAtTime(v, this.ctx.currentTime, tc);
  }

  get ok() { return !!this.ctx && this.ctx.state === 'running'; }

  tone({ type = 'sine', f0, f1 = f0, t = 0.15, gain = 0.3, attack = 0.005, delay = 0, dest }) {
    if (!this.ok) return;
    const c = this.ctx, now = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, now);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, now + t);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gain, now + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, now + t);
    o.connect(g).connect(dest || this.sfx);
    o.start(now); o.stop(now + t + 0.05);
  }

  noiseBurst({ t = 0.15, gain = 0.3, freq = 800, f1 = freq, q = 0.8, type = 'lowpass', delay = 0 }) {
    if (!this.ok) return;
    const c = this.ctx, now = c.currentTime + delay;
    const s = c.createBufferSource(); s.buffer = this.noise;
    const f = c.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(freq, now);
    if (f1 !== freq) f.frequency.exponentialRampToValueAtTime(f1, now + t);
    const g = c.createGain();
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + t);
    s.connect(f).connect(g).connect(this.sfx);
    s.start(now, Math.random() * 0.5); s.stop(now + t + 0.05);
  }

  jump() {
    this.tone({ type: 'triangle', f0: 330, f1: 720, t: 0.16, gain: 0.22 });
    this.noiseBurst({ t: 0.1, gain: 0.06, freq: 2500, type: 'highpass' });
  }
  land() { this.noiseBurst({ t: 0.09, gain: 0.16, freq: 500, f1: 150 }); }
  slide() { this.noiseBurst({ t: 0.32, gain: 0.12, freq: 1800, f1: 400, type: 'bandpass', q: 1.2 }); }
  lane() { this.noiseBurst({ t: 0.08, gain: 0.05, freq: 3000, f1: 1400, type: 'bandpass', q: 2 }); }
  bump() { this.tone({ type: 'sine', f0: 140, f1: 90, t: 0.1, gain: 0.18 }); }

  /** 콤보 사슬 길이에 따라 오음계로 올라가는 음 */
  collect(chain) {
    const step = PENTA[Math.min(chain - 1, PENTA.length - 1)];
    const f = 660 * Math.pow(2, step / 12);
    this.tone({ type: 'sine', f0: f, t: 0.28, gain: 0.16 });
    this.tone({ type: 'sine', f0: f * 2.01, t: 0.14, gain: 0.05 });
  }

  hit() {
    this.noiseBurst({ t: 0.35, gain: 0.5, freq: 1600, f1: 120 });
    this.tone({ type: 'sine', f0: 150, f1: 45, t: 0.35, gain: 0.55 });
    this.tone({ type: 'square', f0: 220, f1: 110, t: 0.12, gain: 0.06 });
  }
  smash() {
    this.noiseBurst({ t: 0.2, gain: 0.25, freq: 3000, f1: 600, type: 'bandpass', q: 0.7 });
    this.tone({ type: 'sine', f0: 1320, f1: 1980, t: 0.18, gain: 0.08 });
  }
  power() {
    [0, 4, 7, 12, 16].forEach((s, i) =>
      this.tone({ type: 'triangle', f0: 523.25 * Math.pow(2, s / 12), t: 0.4, gain: 0.14, delay: i * 0.06 }));
    this.noiseBurst({ t: 0.6, gain: 0.08, freq: 6000, type: 'highpass' });
  }
  powerEnd() {
    this.tone({ type: 'triangle', f0: 784, t: 0.18, gain: 0.12 });
    this.tone({ type: 'triangle', f0: 523, t: 0.3, gain: 0.12, delay: 0.12 });
  }
  speedUp() {
    this.noiseBurst({ t: 0.6, gain: 0.12, freq: 400, f1: 3000, type: 'bandpass', q: 1.5 });
    this.tone({ type: 'sine', f0: 660, t: 0.25, gain: 0.07, delay: 0.25 });
    this.tone({ type: 'sine', f0: 990, t: 0.35, gain: 0.07, delay: 0.38 });
  }
  gameOver() {
    [0, -3, -7, -12].forEach((s, i) =>
      this.tone({ type: 'triangle', f0: 440 * Math.pow(2, s / 12), t: 0.5, gain: 0.14, delay: i * 0.16 }));
  }
  start() {
    [0, 7, 12].forEach((s, i) => this.tone({ type: 'sine', f0: 587 * Math.pow(2, s / 12), t: 0.3, gain: 0.1, delay: i * 0.07 }));
  }

  /** 잔잔한 숲 패드: 4화음 순환 + 가끔 반짝이는 음 */
  startMusic() {
    const c = this.ctx;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 0.5;
    lp.connect(this.bgm);
    const lfo = c.createOscillator(); lfo.frequency.value = 0.07;
    const lfoG = c.createGain(); lfoG.gain.value = 350; lfo.connect(lfoG).connect(lp.frequency); lfo.start();
    const voices = [];
    for (let i = 0; i < 4; i++) {
      const o = c.createOscillator(); o.type = i % 2 ? 'triangle' : 'sine';
      const o2 = c.createOscillator(); o2.type = 'sine'; o2.detune.value = 7;
      const g = c.createGain(); g.gain.value = 0.05;
      o.connect(g); o2.connect(g); g.connect(lp);
      o.start(); o2.start();
      voices.push([o, o2]);
    }
    // Am9 - Fmaj7 - Cadd9 - Em7 (낮은 음역)
    const chords = [[45, 52, 59, 64], [41, 48, 57, 64], [48, 55, 62, 64], [40, 47, 55, 62]];
    const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
    let idx = 0;
    const change = () => {
      if (!this.ctx) return;
      const ch = chords[idx++ % chords.length];
      const now = c.currentTime;
      voices.forEach(([o, o2], i) => {
        o.frequency.setTargetAtTime(mtof(ch[i]), now, 0.8);
        o2.frequency.setTargetAtTime(mtof(ch[i]), now, 0.8);
      });
      // 반짝이는 음 하나
      const top = ch[3] + 24 + [0, 3, 5, 7][Math.floor(Math.random() * 4)];
      this.tone({ type: 'sine', f0: mtof(top), t: 1.6, gain: 0.025, attack: 0.05, dest: this.bgm, delay: 0.5 + Math.random() });
    };
    change();
    this.music = setInterval(change, 4200);
  }
}
