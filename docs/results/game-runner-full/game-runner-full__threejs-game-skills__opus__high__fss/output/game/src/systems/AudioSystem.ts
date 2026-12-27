// Fully synthesised Web Audio: no external assets. The context is created on
// the first user input (autoplay policy) and M toggles the master gain.

const PENTATONIC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

export class AudioSystem {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private sfx: GainNode | null = null;
  private ambience: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private muted = false;
  private cricketTimer = 0;
  private ambienceOn = false;

  constructor(private readonly rng: () => number) {}

  get isMuted(): boolean {
    return this.muted;
  }

  get isRunning(): boolean {
    return this.context?.state === 'running';
  }

  /** Call from an input handler. Safe to call repeatedly. */
  unlock(): void {
    if (this.context) {
      if (this.context.state === 'suspended') void this.context.resume();
      return;
    }
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    this.context = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.8;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    this.master.connect(comp).connect(ctx.destination);
    this.sfx = ctx.createGain();
    this.sfx.gain.value = 0.9;
    this.sfx.connect(this.master);
    this.ambience = ctx.createGain();
    this.ambience.gain.value = 0;
    this.ambience.connect(this.master);

    const length = ctx.sampleRate;
    this.noise = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = this.rng() * 2 - 1;
    void ctx.resume();
    this.startAmbience();
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.master && this.context) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.8, this.context.currentTime, 0.03);
    }
    return this.muted;
  }

  /** Ambient night bed: soft wind noise + a low moon drone; crickets in update(). */
  private startAmbience(): void {
    const ctx = this.context;
    if (!ctx || !this.ambience || !this.noise || this.ambienceOn) return;
    this.ambienceOn = true;
    const wind = ctx.createBufferSource();
    wind.buffer = this.noise;
    wind.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = 'lowpass';
    band.frequency.value = 420;
    const windGain = ctx.createGain();
    windGain.gain.value = 0.05;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.03;
    lfo.connect(lfoGain).connect(windGain.gain);
    wind.connect(band).connect(windGain).connect(this.ambience);
    wind.start();
    lfo.start();

    for (const [freq, gain] of [
      [110, 0.022],
      [164.8, 0.014],
      [220.5, 0.008],
    ] as const) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = gain;
      osc.connect(g).connect(this.ambience);
      osc.start();
    }
    this.ambience.gain.setTargetAtTime(1, ctx.currentTime, 1.5);
  }

  update(dt: number): void {
    if (!this.isRunning) return;
    this.cricketTimer -= dt;
    if (this.cricketTimer <= 0) {
      this.cricketTimer = 0.9 + this.rng() * 2.2;
      this.cricket();
    }
  }

  private cricket(): void {
    const ctx = this.context;
    if (!ctx || !this.ambience) return;
    const now = ctx.currentTime;
    const base = 4200 + this.rng() * 900;
    const pan = ctx.createStereoPanner();
    pan.pan.value = this.rng() * 1.6 - 0.8;
    pan.connect(this.ambience);
    for (let i = 0; i < 3; i += 1) {
      const t = now + i * 0.07;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = base;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.012, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
      osc.connect(g).connect(pan);
      osc.start(t);
      osc.stop(t + 0.06);
    }
  }

  private tone(type: OscillatorType, from: number, to: number, duration: number, volume: number, delay = 0): void {
    const ctx = this.context;
    if (!ctx || !this.sfx || ctx.state !== 'running') return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + duration);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(volume, t + Math.min(0.015, duration * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(g).connect(this.sfx);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  private burst(duration: number, volume: number, freq: number, type: BiquadFilterType, q = 1, delay = 0): void {
    const ctx = this.context;
    if (!ctx || !this.sfx || !this.noise || ctx.state !== 'running') return;
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.playbackRate.value = 0.8 + this.rng() * 0.4;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    filter.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(volume, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    src.connect(filter).connect(g).connect(this.sfx);
    src.start(t, this.rng() * 0.5);
    src.stop(t + duration + 0.02);
  }

  private vary(): number {
    return 1 + (this.rng() - 0.5) * 0.08;
  }

  jump(): void {
    const v = this.vary();
    this.tone('sine', 330 * v, 720 * v, 0.16, 0.16);
    this.burst(0.12, 0.05, 1800, 'bandpass', 0.8);
  }

  land(): void {
    this.burst(0.14, 0.12, 380, 'lowpass', 0.7);
    this.tone('sine', 120, 60, 0.1, 0.12);
  }

  slide(): void {
    this.burst(0.32, 0.09, 900, 'bandpass', 0.6);
  }

  lane(): void {
    this.burst(0.08, 0.05, 2400, 'bandpass', 1.2);
  }

  bump(): void {
    this.tone('triangle', 140, 110, 0.07, 0.06);
  }

  /** Bell chime that climbs a pentatonic scale with the combo chain. */
  collect(chain: number, multiplier: number): void {
    const step = PENTATONIC[Math.min(PENTATONIC.length - 1, chain)];
    const freq = 660 * Math.pow(2, step / 12);
    this.tone('sine', freq, freq * 1.005, 0.32, 0.13);
    this.tone('triangle', freq * 2, freq * 2.01, 0.16, 0.035 * multiplier);
  }

  hit(): void {
    // Crack (transient) → body thud → low sub drop: reads as a heavy stop.
    this.burst(0.06, 0.55, 2400, 'highpass', 0.7);
    this.burst(0.35, 0.5, 260, 'lowpass', 0.9);
    this.tone('square', 190, 55, 0.3, 0.12);
    this.tone('sine', 90, 38, 0.42, 0.34);
  }

  /** Combo tier reached (×2 / ×3): a bright rising chord on top of the pickup note. */
  comboUp(multiplier: number): void {
    const root = multiplier >= 3 ? 880 : 784;
    const chord = multiplier >= 3 ? [0, 4, 7, 12] : [0, 4, 7];
    chord.forEach((semi, i) => {
      const f = root * Math.pow(2, semi / 12);
      this.tone('triangle', f, f * 1.004, 0.34, 0.05, 0.035 * i);
    });
    this.burst(0.22, 0.05, 6000, 'highpass', 0.8, 0.02);
  }

  /** Close call: short airy whoosh with a faint glint. */
  nearMiss(): void {
    this.burst(0.2, 0.12, 1400, 'bandpass', 1.4);
    this.tone('sine', 1600, 2200, 0.1, 0.03, 0.05);
  }

  /** Soft double heartbeat for the last life. */
  heartbeat(): void {
    this.tone('sine', 62, 44, 0.16, 0.22);
    this.tone('sine', 58, 42, 0.16, 0.16, 0.2);
  }

  /** Score milestone (every 1,000 points). */
  milestone(): void {
    [0, 7, 12].forEach((semi, i) => {
      const f = 660 * Math.pow(2, semi / 12);
      this.tone('sine', f, f, 0.22, 0.05, 0.07 * i);
    });
  }

  /** The obstacle the fox crashed into breaks apart. */
  shatter(): void {
    this.burst(0.25, 0.18, 900, 'bandpass', 0.8, 0.07);
  }

  power(): void {
    const notes = [0, 4, 7, 12, 16];
    notes.forEach((n, i) => {
      const f = 523 * Math.pow(2, n / 12);
      this.tone('sine', f, f, 0.5, 0.1, i * 0.06);
      this.tone('triangle', f * 2, f * 2, 0.25, 0.03, i * 0.06);
    });
    this.burst(0.8, 0.06, 5200, 'highpass', 0.5);
  }

  powerWarn(): void {
    this.tone('sine', 880, 870, 0.08, 0.06);
  }

  powerEnd(): void {
    this.tone('sine', 784, 392, 0.4, 0.08);
  }

  shieldPass(): void {
    this.tone('sine', 1200, 1800, 0.12, 0.06);
    this.burst(0.18, 0.08, 3000, 'bandpass', 1);
  }

  speedUp(): void {
    this.tone('sawtooth', 220, 440, 0.4, 0.035);
    this.tone('sine', 440, 880, 0.4, 0.06, 0.05);
  }

  gameOver(): void {
    [0, -3, -7, -12].forEach((n, i) => {
      const f = 392 * Math.pow(2, n / 12);
      this.tone('triangle', f, f * 0.98, 0.5, 0.1, i * 0.16);
    });
  }

  ui(): void {
    this.tone('sine', 600, 900, 0.09, 0.07);
  }

  dispose(): void {
    void this.context?.close();
    this.context = null;
  }
}
