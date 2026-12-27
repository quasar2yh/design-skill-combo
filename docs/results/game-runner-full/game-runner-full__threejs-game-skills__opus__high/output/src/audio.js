// Web Audio 합성 효과음. 첫 입력 뒤에 AudioContext를 만들고(자동재생 정책), M으로 음소거.
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26];
const MUTE_KEY = 'moonfox.muted';

export class Audio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    try {
      this.muted = localStorage.getItem(MUTE_KEY) === '1';
    } catch {
      /* 저장소 차단 환경 */
    }
    this.noiseBuffer = null;
    this.ambience = null;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.8;
    this.master.connect(comp).connect(this.ctx.destination);
    const len = this.ctx.sampleRate;
    this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this.startAmbience();
  }

  toggleMute() {
    this.muted = !this.muted;
    try {
      localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0');
    } catch {
      /* noop */
    }
    if (this.master) {
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.8, t, 0.03);
    }
    return this.muted;
  }

  get ready() {
    return !!this.ctx && this.ctx.state === 'running';
  }

  // ---- 기본 빌딩 블록 ----
  tone({ freq = 440, to = null, dur = 0.2, type = 'sine', gain = 0.2, attack = 0.005, delay = 0, dest = null }) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(dest || this.master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  noise({ dur = 0.2, gain = 0.2, filter = 'lowpass', freq = 1200, to = null, q = 0.8, delay = 0 }) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = filter;
    f.frequency.setValueAtTime(freq, t);
    if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
    f.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.master);
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.05);
  }

  // ---- 게임 이벤트 ----
  jump() {
    this.tone({ freq: 380, to: 760, dur: 0.16, type: 'triangle', gain: 0.16 });
    this.noise({ dur: 0.14, gain: 0.05, filter: 'bandpass', freq: 900, to: 2400 });
  }
  land() {
    this.noise({ dur: 0.1, gain: 0.08, filter: 'lowpass', freq: 600, to: 200 });
  }
  slide() {
    this.noise({ dur: 0.32, gain: 0.07, filter: 'bandpass', freq: 2600, to: 700, q: 1.2 });
  }
  lane() {
    this.noise({ dur: 0.08, gain: 0.035, filter: 'bandpass', freq: 1800, to: 3200, q: 1.5 });
  }
  /** step: 연속 수집 횟수(0부터). 콤보가 이어질수록 5음계를 따라 올라간다. */
  collect(step, mult) {
    const semi = PENTA[Math.min(step, PENTA.length - 1)];
    const f = 784 * Math.pow(2, semi / 12);
    this.tone({ freq: f, dur: 0.28, type: 'sine', gain: 0.13 });
    this.tone({ freq: f * 2, dur: 0.14, type: 'triangle', gain: 0.04 });
    if (mult >= 3) this.tone({ freq: f * 1.5, dur: 0.2, type: 'sine', gain: 0.04, delay: 0.03 });
  }
  hit() {
    this.noise({ dur: 0.35, gain: 0.32, filter: 'lowpass', freq: 1400, to: 120 });
    this.tone({ freq: 140, to: 42, dur: 0.38, type: 'sine', gain: 0.42 });
    this.tone({ freq: 220, to: 90, dur: 0.18, type: 'square', gain: 0.06 });
  }
  power() {
    [0, 4, 7, 12, 16].forEach((s, i) =>
      this.tone({ freq: 523 * Math.pow(2, s / 12), dur: 0.5, type: 'sine', gain: 0.1, delay: i * 0.06 }),
    );
    this.noise({ dur: 0.8, gain: 0.05, filter: 'highpass', freq: 5000, delay: 0.05 });
  }
  powerWarn() {
    this.tone({ freq: 1046, dur: 0.1, type: 'sine', gain: 0.06 });
  }
  powerEnd() {
    this.tone({ freq: 784, to: 392, dur: 0.35, type: 'sine', gain: 0.09 });
  }
  speedUp() {
    this.tone({ freq: 659, dur: 0.3, type: 'triangle', gain: 0.06 });
    this.tone({ freq: 988, dur: 0.4, type: 'triangle', gain: 0.06, delay: 0.09 });
  }
  gameOver() {
    [0, -3, -7, -12].forEach((s, i) =>
      this.tone({ freq: 440 * Math.pow(2, s / 12), dur: 0.55, type: 'triangle', gain: 0.12, delay: i * 0.16 }),
    );
  }
  click() {
    this.tone({ freq: 880, dur: 0.08, type: 'sine', gain: 0.06 });
  }

  // 아주 조용한 숲 배경음: 낮은 드론 + 바람
  startAmbience() {
    if (!this.ctx || this.ambience) return;
    const ctx = this.ctx;
    const g = ctx.createGain();
    g.gain.value = 0.05;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 420;
    g.connect(this.master);
    lp.connect(g);
    const oscs = [110, 164.8, 220.5].map((f, i) => {
      const o = ctx.createOscillator();
      o.type = i === 2 ? 'triangle' : 'sine';
      o.frequency.value = f;
      const og = ctx.createGain();
      og.gain.value = i === 2 ? 0.25 : 0.5;
      o.connect(og).connect(lp);
      o.start();
      return o;
    });
    const wind = ctx.createBufferSource();
    wind.buffer = this.noiseBuffer;
    wind.loop = true;
    const wf = ctx.createBiquadFilter();
    wf.type = 'bandpass';
    wf.frequency.value = 500;
    wf.Q.value = 0.6;
    const wg = ctx.createGain();
    wg.gain.value = 0.35;
    wind.connect(wf).connect(wg).connect(g);
    wind.start();
    this.ambience = { g, oscs, wind };
  }

  setAmbienceLevel(level) {
    if (!this.ambience) return;
    this.ambience.g.gain.setTargetAtTime(0.05 * level, this.ctx.currentTime, 0.4);
  }
}
