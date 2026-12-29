import { createRng } from '../sim/rng.ts';
import type { SimEvent } from '../sim/types.ts';
import { Kind } from '../sim/types.ts';
import { Music } from './music.ts';
import { MIN_GAP, SOUNDS } from './sounds.ts';
import type { SoundName } from './sounds.ts';
import { Synth } from './synth.ts';

const MUSIC_GAIN = 0.62;

/** 브라우저 정책상 첫 입력 뒤에 켜진다. M은 효과음과 음악을 모두 끈다 */
export class GameAudio {
  muted: boolean;
  /** 지금까지 낸 소리의 횟수(검사용) */
  readonly played: Partial<Record<SoundName, number>> = {};

  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfx: Synth | null = null;
  private music: Music | null = null;
  private intensity = 0;
  private readonly last = new Map<SoundName, number>();
  private readonly rng = createRng(99);

  constructor(muted: boolean) {
    this.muted = muted;
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) void this.ctx.suspend();
      else void this.ctx.resume();
    });
  }

  get ready(): boolean {
    return this.ctx?.state === 'running';
  }

  /** 사용자 입력 이벤트 안에서 불러야 한다 */
  unlock(): void {
    if (!this.ctx) {
      try {
        this.build(new AudioContext({ latencyHint: 'interactive' }));
      } catch {
        return; // 오디오를 쓸 수 없는 환경에서는 소리 없이 진행한다
      }
    }
    if (this.ctx && this.ctx.state !== 'running' && !document.hidden) void this.ctx.resume().catch(() => {});
  }

  private build(ctx: AudioContext): void {
    this.ctx = ctx;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -13;
    limiter.knee.value = 10;
    limiter.ratio.value = 7;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.16;
    limiter.connect(ctx.destination);
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.8;
    this.master.connect(limiter);
    const sfxBus = ctx.createGain();
    sfxBus.gain.value = 0.85;
    sfxBus.connect(this.master);
    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = MUSIC_GAIN;
    this.musicBus.connect(this.master);
    this.sfx = new Synth(ctx, sfxBus, this.rng);
    this.music = new Music(new Synth(ctx, this.musicBus, this.rng));
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.ctx && this.master) this.master.gain.setTargetAtTime(muted ? 0 : 0.8, this.ctx.currentTime, 0.02);
  }

  /** 반주의 긴장도와 음량. 일시정지 때는 작게 깐다 */
  setMusic(intensity: number, volume = 1): void {
    this.intensity = intensity;
    if (this.ctx && this.musicBus) this.musicBus.gain.setTargetAtTime(MUSIC_GAIN * volume, this.ctx.currentTime, 0.2);
  }

  update(dt: number): void {
    if (!this.music || !this.ready || this.muted) return;
    this.music.target = this.intensity;
    this.music.update(dt);
  }

  play(name: SoundName, pan = 0): void {
    this.played[name] = (this.played[name] ?? 0) + 1;
    if (!this.sfx || !this.ctx || !this.ready || this.muted) return;
    const now = this.ctx.currentTime;
    if (now - (this.last.get(name) ?? -1) < (MIN_GAP[name] ?? 0)) return;
    this.last.set(name, now);
    SOUNDS[name]({ synth: this.sfx, pan: Math.max(-0.75, Math.min(0.75, pan)), r: this.rng() });
  }

  /** listenerX: 화면 중심의 x. 소리가 난 쪽으로 좌우를 나눈다 */
  onEvent(e: SimEvent, listenerX: number): void {
    const pan = 'x' in e ? (e.x - listenerX) / 17 : 0;
    switch (e.type) {
      case 'shot':
        this.play('shot', pan * 0.6);
        break;
      case 'hit':
        this.play(e.armored ? 'tink' : 'hit', pan);
        break;
      case 'kill':
        this.play(e.kind === Kind.Splitter ? 'bigKill' : e.kind === Kind.Mini ? 'smallKill' : 'kill', pan);
        break;
      case 'playerHit':
        this.play('hurt');
        break;
      case 'playerDead':
        this.play('bossCrash');
        break;
      case 'dash':
        this.play('dash');
        break;
      case 'dashReady':
        this.play('dashReady');
        break;
      case 'gateWarn':
        this.play('gate', [0, 0.7, 0, -0.7][e.gate]);
        break;
      case 'spawn':
        if (e.portal) this.play('portal', pan);
        break;
      case 'sniperAim':
        this.play('aim', pan);
        break;
      case 'sniperLock':
        this.play('lock', pan);
        break;
      case 'sniperShot':
        this.play('snipe', pan);
        break;
      case 'waveStart':
        this.play(e.boss ? 'bossStart' : 'wave');
        break;
      case 'waveClear':
        this.play('clear');
        break;
      case 'choose':
        this.play('choose');
        break;
      case 'upgrade':
        this.play('upgrade');
        break;
      case 'bossWarn':
        this.play('bossCharge');
        break;
      case 'bossVolley':
        this.play('bossVolley', pan);
        break;
      case 'bossCharge':
        this.play('bossRush', pan);
        break;
      case 'bossCrash':
        this.play('bossCrash', pan);
        break;
      case 'bossOpen':
        this.play('bossOpen', pan);
        break;
      case 'bossClose':
        this.play('bossClose');
        break;
      case 'bossPhase2':
        this.play('bossRoar');
        break;
      case 'bossKilled':
        this.play('bossPop');
        break;
      default:
        break;
    }
  }
}
