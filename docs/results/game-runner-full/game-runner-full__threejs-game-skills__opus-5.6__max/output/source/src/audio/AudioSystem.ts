import { MOON } from '../config';
import { createRng } from '../sim/rng';
import type { SimEvent } from '../sim/types';
import { SAMPLE_RATE, Synth, WIND_BLEND, createSoundBank, note, type SoundBank } from './Synth';

export type AudioMode = 'title' | 'run' | 'pause' | 'over';

/** 굿거리장단: 한 마디 12박. 왼손 "쿵"과 오른손 "덕"이 놓이는 자리와 세기 */
const LOW = [1, 0, 0, 0.62, 0, 0, 0.8, 0, 0, 0.62, 0, 0];
const HIGH = [0.7, 0, 0.42, 0, 0.3, 0.26, 0, 0, 0.42, 0, 0.3, 0.26];
/** 가락 조각. 숫자는 음계의 칸, null은 쉼 */
const MOTIFS: Array<Array<number | null>> = [
  [5, null, null, 7, null, null, 8, null, 7, 5, null, null],
  [3, null, 5, null, null, null, 7, null, null, 5, null, 3],
  [8, null, null, 7, null, 5, null, null, 3, null, null, null],
  [5, null, null, null, null, 7, 8, null, null, 10, null, null],
  [2, null, 3, 5, null, null, 3, null, null, 0, null, null],
];

const LOOK_AHEAD = 0.16;
/** 묶음별 크기. 효과음이 가장 앞에 서고, 음악은 그 아래, 바람과 풀벌레는 겨우 들릴 만큼 */
export const LEVELS = { master: 0.9, effects: 2.3, music: 2.1 } as const;

/** 소리 전부. 브라우저 정책에 맞춰 첫 입력 전에는 소리 장치를 열지 않는다. */
export class AudioSystem {
  private context: AudioContext | null = null;
  private synth: Synth | null = null;
  private master: GainNode | null = null;
  private output: AudioNode | null = null;
  private meter: AnalyserNode | null = null;
  private music: GainNode | null = null;
  private air: GainNode | null = null;
  private musicSynth: Synth | null = null;
  private mode: AudioMode = 'title';
  private nextPulse = 0;
  private pulse = 0;
  private motif = 0;
  private lastTick = -1;
  private readonly rng = createRng(1357);
  private readonly bank: SoundBank | null = typeof AudioContext === 'undefined' ? null : createSoundBank();

  constructor(private muted: boolean) {}

  get isMuted(): boolean {
    return this.muted;
  }

  /** 검사용: 지금 스피커로 나가는 소리의 크기(실효값)까지 돌려준다. */
  inspect(): { context: string; muted: boolean; mode: AudioMode; level: number } {
    let level = 0;
    if (this.context && this.output) {
      if (!this.meter) {
        this.meter = this.context.createAnalyser();
        this.meter.fftSize = 2048;
        this.output.connect(this.meter);
      }
      const samples = new Float32Array(this.meter.fftSize);
      this.meter.getFloatTimeDomainData(samples);
      level = Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length);
    }
    return { context: this.context?.state ?? 'none', muted: this.muted, mode: this.mode, level };
  }

  /** 사용자가 처음 누른 순간에 부른다. 이미 켜져 있으면 잠든 컨텍스트만 깨운다. */
  unlock(): void {
    if (this.context) {
      if (this.context.state === 'suspended') void this.context.resume();
      return;
    }
    if (!this.bank) return;
    const context = new AudioContext({ latencyHint: 'interactive', sampleRate: SAMPLE_RATE });
    this.context = context;

    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -14;
    limiter.ratio.value = 5;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.18;
    const master = context.createGain();
    master.gain.value = this.muted ? 0 : LEVELS.master;
    master.connect(limiter).connect(context.destination);
    this.master = master;
    this.output = limiter;

    const effects = context.createGain();
    effects.gain.value = LEVELS.effects;
    effects.connect(master);
    this.synth = new Synth(context, effects, this.bank);

    const music = context.createGain();
    music.gain.value = 0;
    music.connect(master);
    this.music = music;
    this.musicSynth = new Synth(context, music, this.bank);

    this.air = this.createAir(context, master, this.bank.wind);
    this.applyMode(0.6);
    void context.resume();
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    this.ramp(this.master, muted ? 0 : LEVELS.master, 0.05);
  }

  setMode(mode: AudioMode): void {
    if (this.mode === mode) return;
    this.mode = mode;
    this.applyMode(mode === 'pause' ? 0.12 : 0.5);
  }

  /** 탭이 가려지면 완전히 재운다. */
  sleep(asleep: boolean): void {
    if (!this.context) return;
    if (asleep) void this.context.suspend();
    else void this.context.resume();
  }

  click(): void {
    if (this.synth && this.context) this.synth.click(this.context.currentTime);
  }

  newRecord(): void {
    if (this.synth && this.context) this.synth.newRecord(this.context.currentTime + 0.95);
  }

  react(event: SimEvent): void {
    const { synth, context } = this;
    if (!synth || !context || this.muted) return;
    const now = context.currentTime;
    switch (event.type) {
      case 'jump':
        synth.jump(now);
        break;
      case 'land':
        synth.land(now, event.impact / 10.7);
        break;
      case 'laneChange':
        synth.lane(now, event.dir);
        break;
      case 'slideStart':
        synth.slide(now);
        break;
      case 'pickup':
        synth.pickup(now, event.streak);
        break;
      case 'hit':
        synth.hit(now);
        break;
      case 'smash':
        synth.smash(now);
        break;
      case 'moonStart':
        synth.moonStart(now);
        break;
      case 'moonEnd':
        synth.moonEnd(now);
        break;
      case 'speedUp':
        synth.speedUp(now);
        break;
      case 'gameOver':
        synth.gameOver(now + 0.25);
        break;
      default:
        break;
    }
  }

  /**
   * 배경음을 조금씩 앞서 예약한다. 빨라질수록 장단이 조여들고 악기가 하나씩 늘어난다.
   * @param moonLeft 달의 가호가 남은 시간. 마지막 1초는 화면의 깜빡임에 맞춰 째깍인다.
   */
  update(speed: number, step: number, moonLeft: number): void {
    const { context, musicSynth } = this;
    if (!context || !musicSynth || context.state !== 'running') return;
    if (this.mode === 'pause' || this.mode === 'over') return;
    const now = context.currentTime;
    const tick = moonLeft > 0 && moonLeft <= MOON.warn ? Math.floor((MOON.warn - moonLeft) * MOON.blinkRate) : -1;
    if (tick > this.lastTick && !this.muted) this.synth?.moonTick(now, tick);
    this.lastTick = tick;
    if (this.nextPulse < now) this.nextPulse = now + 0.06;
    const running = this.mode === 'run';
    const beats = running ? 88 * Math.pow(speed / 12, 0.62) : 62;
    const pulseTime = 60 / beats / 3;
    while (this.nextPulse < now + LOOK_AHEAD) {
      this.playPulse(musicSynth, this.nextPulse, pulseTime, running ? step : -1);
      this.nextPulse += pulseTime;
      this.pulse += 1;
    }
  }

  private playPulse(synth: Synth, at: number, pulseTime: number, step: number): void {
    const slot = this.pulse % 12;
    if (slot === 0) {
      this.motif = Math.floor(this.rng() * MOTIFS.length);
      const root = Math.floor(this.pulse / 12) % 4 === 3 ? -3 : -5;
      synth.tone(at, { type: 'triangle', from: note(root), attack: 0.5, decay: pulseTime * 13, gain: 0.12, send: 0.3 });
      synth.tone(at, { from: note(root + 3), attack: 0.7, decay: pulseTime * 12, gain: 0.05, pan: 0.2, send: 0.4 });
    }
    const degree = MOTIFS[this.motif][slot];
    const resting = step < 0 && Math.floor(this.pulse / 12) % 2 === 1;
    if (degree !== null && !resting) {
      synth.pluck(at, note(degree), 0.24 + (slot === 0 ? 0.05 : 0), 0.4, -0.12 + (slot % 3) * 0.12);
      // 속도가 오르면 옥타브 위에서 메아리처럼 따라붙는다
      if (step >= 3 && slot % 3 === 0) synth.pluck(at + pulseTime, note(degree + 5), 0.11, 0.5, 0.3);
    }
    if (step < 0) return;
    const drive = Math.min(1, 0.45 + step * 0.12);
    if (LOW[slot] > 0) synth.drum(at, 'low', LOW[slot] * 0.5 * drive);
    if (step >= 1 && HIGH[slot] > 0) synth.drum(at, 'high', HIGH[slot] * 0.34 * drive);
    if (step >= 4 && slot % 3 === 1) synth.noise(at, { filter: 'highpass', from: 6200, attack: 0.001, decay: 0.04, gain: 0.05, pan: -0.3 });
  }

  /** 밤 숲의 바람과 풀벌레 */
  private createAir(context: AudioContext, output: AudioNode, windBuffer: AudioBuffer): GainNode {
    const air = context.createGain();
    air.gain.value = 0;
    air.connect(output);
    const wind = context.createBufferSource();
    wind.buffer = windBuffer;
    wind.loop = true;
    wind.loopStart = WIND_BLEND;
    const windLevel = context.createGain();
    windLevel.gain.value = 0.062;
    const gust = context.createOscillator();
    gust.frequency.value = 0.09;
    const gustDepth = context.createGain();
    gustDepth.gain.value = 0.03;
    gust.connect(gustDepth).connect(windLevel.gain);
    wind.connect(windLevel).connect(air);
    wind.start();
    gust.start();

    // 풀벌레: 높은 음을 잘게 끊어 멀리서 울게 한다
    for (const [freq, rate, slowRate, pan, level] of [
      [4180, 17, 0.31, -0.6, 0.015],
      [4730, 21, 0.23, 0.65, 0.011],
    ]) {
      const tone = context.createOscillator();
      tone.frequency.value = freq;
      const chirp = context.createGain();
      chirp.gain.value = 0;
      const beat = context.createOscillator();
      beat.type = 'square';
      beat.frequency.value = rate;
      const beatDepth = context.createGain();
      beatDepth.gain.value = level;
      beat.connect(beatDepth).connect(chirp.gain);
      const phrase = context.createGain();
      phrase.gain.value = 0.5;
      const breath = context.createOscillator();
      breath.frequency.value = slowRate;
      const breathDepth = context.createGain();
      breathDepth.gain.value = 0.5;
      breath.connect(breathDepth).connect(phrase.gain);
      const panner = context.createStereoPanner();
      panner.pan.value = pan;
      tone.connect(chirp).connect(phrase).connect(panner).connect(air);
      tone.start();
      beat.start();
      breath.start();
    }
    return air;
  }

  private applyMode(seconds: number): void {
    const music = { title: 0.5, run: 0.6, pause: 0, over: 0 }[this.mode] * LEVELS.music;
    const air = { title: 0.9, run: 0.6, pause: 0.35, over: 0.8 }[this.mode];
    this.ramp(this.music, music, seconds);
    this.ramp(this.air, air, seconds);
  }

  private ramp(node: GainNode | null, value: number, seconds: number): void {
    if (!node || !this.context) return;
    const now = this.context.currentTime;
    node.gain.cancelScheduledValues(now);
    node.gain.setTargetAtTime(value, now, Math.max(0.01, seconds / 3));
  }
}
