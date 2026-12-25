/**
 * Fully synthesized Web Audio SFX. The context is created on the first user
 * gesture (browser autoplay policy). M toggles mute.
 */
export class Audio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private sfx: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private hum: { osc: OscillatorNode; gain: GainNode } | null = null;
  muted = false;
  private lastShot = 0;
  private lastHit = 0;
  private rng: () => number = Math.random;

  setRng(rng: () => number): void {
    this.rng = rng;
  }

  unlock(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    this.ctx = new Ctor();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.7;
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 6;
    this.master.connect(comp).connect(this.ctx.destination);
    this.sfx = this.ctx.createGain();
    this.sfx.gain.value = 1;
    this.sfx.connect(this.master);
    const len = this.ctx.sampleRate;
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    let seed = 1234567;
    for (let i = 0; i < len; i += 1) {
      seed = (seed * 16807) % 2147483647;
      data[i] = (seed / 2147483647) * 2 - 1;
    }
    this.startHum();
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.7, this.ctx.currentTime, 0.02);
    return this.muted;
  }

  private ready(): AudioContext | null {
    if (!this.ctx || this.ctx.state !== 'running' || this.muted) return null;
    return this.ctx;
  }

  private startHum(): void {
    if (!this.ctx || !this.master) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 46;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 160;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.045;
    osc.connect(filter).connect(gain).connect(this.master);
    osc.start();
    this.hum = { osc, gain };
  }

  setIntensity(v: number): void {
    if (!this.hum || !this.ctx) return;
    this.hum.osc.frequency.setTargetAtTime(46 + v * 14, this.ctx.currentTime, 0.4);
    this.hum.gain.gain.setTargetAtTime(0.04 + v * 0.03, this.ctx.currentTime, 0.4);
  }

  private tone(
    type: OscillatorType,
    f0: number,
    f1: number,
    dur: number,
    vol: number,
    delay = 0,
    filterHz = 0,
  ): void {
    const ctx = this.ready();
    if (!ctx || !this.sfx) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node: AudioNode = osc;
    if (filterHz > 0) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = filterHz;
      osc.connect(f);
      node = f;
    }
    node.connect(g).connect(this.sfx);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  private burst(dur: number, vol: number, type: BiquadFilterType, f0: number, f1: number, q = 1, delay = 0): void {
    const ctx = this.ready();
    if (!ctx || !this.sfx || !this.noise) return;
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.playbackRate.value = 0.8 + this.rng() * 0.4;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.sfx);
    src.start(t, this.rng() * 0.5);
    src.stop(t + dur + 0.02);
  }

  shoot(): void {
    const ctx = this.ready();
    if (!ctx || ctx.currentTime - this.lastShot < 0.03) return;
    this.lastShot = ctx.currentTime;
    const p = 1 + (this.rng() - 0.5) * 0.12;
    this.tone('square', 1500 * p, 320 * p, 0.07, 0.07, 0, 4200);
    this.burst(0.04, 0.05, 'highpass', 3000, 1800);
  }

  hit(): void {
    const ctx = this.ready();
    if (!ctx || ctx.currentTime - this.lastHit < 0.025) return;
    this.lastHit = ctx.currentTime;
    const p = 1 + (this.rng() - 0.5) * 0.2;
    this.tone('triangle', 900 * p, 500 * p, 0.05, 0.12);
    this.burst(0.03, 0.06, 'bandpass', 2500, 1500, 3);
  }

  armorHit(): void {
    const ctx = this.ready();
    if (!ctx || ctx.currentTime - this.lastHit < 0.03) return;
    this.lastHit = ctx.currentTime;
    this.tone('square', 2400, 1800, 0.04, 0.05, 0, 3000);
  }

  kill(big = false): void {
    const p = 1 + (this.rng() - 0.5) * 0.15;
    this.burst(big ? 0.5 : 0.28, big ? 0.5 : 0.32, 'lowpass', 3200 * p, 200, 0.8);
    this.tone('sine', 160 * p, 40, big ? 0.45 : 0.22, big ? 0.5 : 0.3);
    this.tone('square', 600 * p, 90, 0.12, 0.05, 0, 1600);
  }

  hurt(): void {
    this.tone('sawtooth', 260, 60, 0.35, 0.28, 0, 1400);
    this.tone('square', 130, 50, 0.3, 0.18, 0.02, 800);
    this.burst(0.25, 0.25, 'lowpass', 1800, 200);
  }

  dash(): void {
    this.burst(0.2, 0.22, 'bandpass', 600, 3200, 2);
    this.tone('sine', 300, 900, 0.14, 0.08);
  }

  waveStart(): void {
    this.tone('square', 440, 440, 0.16, 0.08, 0, 2000);
    this.tone('square', 660, 660, 0.16, 0.08, 0.18, 2000);
    this.tone('square', 880, 880, 0.3, 0.09, 0.36, 2400);
  }

  waveClear(): void {
    this.tone('triangle', 523, 523, 0.14, 0.12);
    this.tone('triangle', 659, 659, 0.14, 0.12, 0.1);
    this.tone('triangle', 784, 784, 0.3, 0.14, 0.2);
  }

  sniperCharge(): void {
    this.tone('sine', 300, 1300, 1.0, 0.05);
  }

  sniperLock(): void {
    this.tone('square', 1800, 1800, 0.06, 0.06, 0, 5000);
    this.tone('square', 1800, 1800, 0.06, 0.06, 0.1, 5000);
  }

  sniperFire(): void {
    this.tone('sawtooth', 1100, 180, 0.18, 0.12, 0, 3000);
    this.burst(0.08, 0.1, 'highpass', 2000, 900);
  }

  bossTell(): void {
    this.tone('sawtooth', 90, 220, 0.6, 0.16, 0, 900);
  }

  bossRing(): void {
    this.tone('square', 520, 260, 0.14, 0.06, 0, 2200);
  }

  bossCharge(): void {
    this.burst(0.5, 0.3, 'bandpass', 300, 1500, 1.5);
    this.tone('sawtooth', 80, 40, 0.5, 0.2, 0, 600);
  }

  pick(): void {
    this.tone('triangle', 660, 1320, 0.12, 0.12);
    this.tone('sine', 990, 1980, 0.2, 0.08, 0.06);
  }

  ui(): void {
    this.tone('sine', 880, 1100, 0.05, 0.06);
  }

  victory(): void {
    [523, 659, 784, 1046].forEach((f, i) => this.tone('triangle', f, f, 0.4, 0.14, i * 0.14));
  }

  defeat(): void {
    [392, 330, 262, 196].forEach((f, i) => this.tone('sawtooth', f, f * 0.98, 0.35, 0.1, i * 0.18, 1400));
  }

  dispose(): void {
    void this.ctx?.close();
    this.ctx = null;
  }
}
