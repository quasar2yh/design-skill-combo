/**
 * Fully procedural Web Audio: night ambience (wind + crickets), a soft
 * pentatonic music-box loop, and event SFX. No audio files are loaded.
 */
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

export class Audio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private sfx: GainNode | null = null;
  private music: GainNode | null = null;
  private ambience: GainNode | null = null;
  private delay: DelayNode | null = null;
  private noise: AudioBuffer | null = null;
  private muted = false;
  private nextNote = 0;
  private step = 0;
  private cricketTimer = 0;
  private musicLevel = 0.0;

  /** Must be called from a user gesture. */
  unlock(): void {
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      const ctx = new Ctor();
      this.ctx = ctx;
      this.master = ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.8;
      this.master.connect(ctx.destination);
      this.sfx = ctx.createGain();
      this.sfx.gain.value = 0.7;
      this.sfx.connect(this.master);
      this.music = ctx.createGain();
      this.music.gain.value = 0;
      this.delay = ctx.createDelay(1);
      this.delay.delayTime.value = 0.36;
      const fb = ctx.createGain();
      fb.gain.value = 0.38;
      const damp = ctx.createBiquadFilter();
      damp.type = 'lowpass';
      damp.frequency.value = 2200;
      this.music.connect(this.master);
      this.music.connect(this.delay);
      this.delay.connect(damp);
      damp.connect(fb);
      fb.connect(this.delay);
      damp.connect(this.master);
      this.ambience = ctx.createGain();
      this.ambience.gain.value = 0.0;
      this.ambience.connect(this.master);

      const len = ctx.sampleRate * 2;
      this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = this.noise.getChannelData(0);
      let seed = 12345;
      for (let i = 0; i < len; i++) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        data[i] = (seed / 4294967296) * 2 - 1;
      }
      this.startWind();
      this.nextNote = ctx.currentTime + 0.2;
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    this.ambience?.gain.setTargetAtTime(0.55, this.ctx.currentTime, 1.5);
  }

  get isMuted(): boolean {
    return this.muted;
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.ctx && this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.8, this.ctx.currentTime, 0.05);
    return this.muted;
  }

  /** 0 = menu (quiet), 1 = full run music. */
  setMusicLevel(level: number): void {
    this.musicLevel = level;
    if (this.ctx && this.music) this.music.gain.setTargetAtTime(0.16 * level, this.ctx.currentTime, 0.6);
  }

  update(delta: number, intensity: number): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    // Music-box arpeggio scheduler (look-ahead)
    const tempo = 0.19 - intensity * 0.04;
    while (this.nextNote < ctx.currentTime + 0.25) {
      const chord = [0, 0, -3, -5][Math.floor(this.step / 16) % 4];
      const idx = [0, 2, 4, 2, 5, 4, 2, 1][this.step % 8] + (this.step % 16 >= 8 ? 1 : 0);
      const semis = PENTA[Math.min(PENTA.length - 1, idx)] + chord;
      if (this.musicLevel > 0.01) this.tone(this.music!, 523.25 * Math.pow(2, semis / 12), this.nextNote, 0.5, 'triangle', 0.22);
      if (this.step % 8 === 0 && this.musicLevel > 0.01) {
        this.tone(this.music!, 130.81 * Math.pow(2, chord / 12), this.nextNote, tempo * 8, 'sine', 0.4);
      }
      this.nextNote += tempo;
      this.step++;
    }
    // Crickets
    this.cricketTimer -= delta;
    if (this.cricketTimer <= 0) {
      this.cricketTimer = 0.6 + Math.random() * 1.8;
      this.cricket();
    }
  }

  pickup(combo: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfx) return;
    const t = ctx.currentTime;
    const semis = PENTA[Math.min(PENTA.length - 1, combo % PENTA.length)];
    const f = 880 * Math.pow(2, semis / 12);
    this.tone(this.sfx, f, t, 0.22, 'sine', 0.28);
    this.tone(this.sfx, f * 2, t + 0.03, 0.16, 'sine', 0.1);
  }

  jump(): void {
    this.sweep(300, 900, 0.16, 0.22, 'bandpass');
  }

  slide(): void {
    this.sweep(1400, 350, 0.28, 0.2, 'lowpass');
  }

  lane(): void {
    this.sweep(2200, 1500, 0.06, 0.07, 'bandpass');
  }

  land(): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfx) return;
    this.thump(ctx.currentTime, 90, 0.18, 0.25);
  }

  hit(): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfx) return;
    const t = ctx.currentTime;
    this.thump(t, 70, 0.4, 0.8);
    this.noiseBurst(t, 0.35, 900, 0.5);
    this.tone(this.sfx, 220, t, 0.4, 'sawtooth', 0.08, 110);
  }

  smash(): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfx) return;
    this.noiseBurst(ctx.currentTime, 0.25, 2400, 0.35);
    this.thump(ctx.currentTime, 120, 0.2, 0.35);
  }

  dash(): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfx) return;
    const t = ctx.currentTime;
    [0, 4, 7, 12, 16].forEach((s, i) => this.tone(this.sfx!, 523 * Math.pow(2, s / 12), t + i * 0.05, 0.5, 'triangle', 0.16));
    this.sweep(200, 2400, 0.6, 0.25, 'bandpass');
  }

  ready(): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfx) return;
    const t = ctx.currentTime;
    this.tone(this.sfx, 1318, t, 0.3, 'sine', 0.15);
    this.tone(this.sfx, 1760, t + 0.08, 0.4, 'sine', 0.15);
  }

  speedUp(): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfx) return;
    const t = ctx.currentTime;
    [0, 7, 12].forEach((s, i) => this.tone(this.sfx!, 659 * Math.pow(2, s / 12), t + i * 0.07, 0.35, 'triangle', 0.13));
  }

  gameOver(win: boolean): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfx) return;
    const t = ctx.currentTime;
    const notes = win ? [0, 4, 7, 12, 16, 19] : [7, 3, 0, -5];
    notes.forEach((s, i) => this.tone(this.sfx!, 440 * Math.pow(2, s / 12), t + i * (win ? 0.11 : 0.18), win ? 0.9 : 0.7, 'triangle', 0.2));
  }

  click(): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfx) return;
    this.tone(this.sfx, 1046, ctx.currentTime, 0.12, 'sine', 0.12);
  }

  dispose(): void {
    void this.ctx?.close();
    this.ctx = null;
  }

  // ───────── primitives ─────────
  private tone(
    dest: AudioNode,
    freq: number,
    t: number,
    dur: number,
    type: OscillatorType,
    gain: number,
    endFreq?: number,
  ): void {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  private sweep(from: number, to: number, dur: number, gain: number, type: BiquadFilterType): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfx || !this.noise) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.Q.value = 3;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(this.sfx);
    src.start(t, Math.random());
    src.stop(t + dur + 0.05);
  }

  private noiseBurst(t: number, dur: number, freq: number, gain: number): void {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(freq, t);
    f.frequency.exponentialRampToValueAtTime(120, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(this.sfx!);
    src.start(t);
    src.stop(t + dur + 0.05);
  }

  private thump(t: number, freq: number, dur: number, gain: number): void {
    this.tone(this.sfx!, freq * 1.8, t, dur, 'sine', gain, freq * 0.5);
  }

  private startWind(): void {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 420;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.11;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 220;
    lfo.connect(lfoGain);
    lfoGain.connect(f.frequency);
    const g = ctx.createGain();
    g.gain.value = 0.12;
    src.connect(f);
    f.connect(g);
    g.connect(this.ambience!);
    src.start();
    lfo.start();
  }

  private cricket(): void {
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const base = 4200 + Math.random() * 900;
    const pan = ctx.createStereoPanner();
    pan.pan.value = Math.random() * 2 - 1;
    pan.connect(this.ambience!);
    for (let k = 0; k < 3; k++) this.tone(pan, base, t + k * 0.055, 0.04, 'sine', 0.025);
  }
}
