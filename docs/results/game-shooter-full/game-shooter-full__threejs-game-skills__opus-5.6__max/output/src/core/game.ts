import * as THREE from 'three';
import { GameAudio } from '../audio/audio.ts';
import { World } from '../render/world.ts';
import type { ViewFrame } from '../render/stage.ts';
import { CFG } from '../sim/config.ts';
import { BOSS_WAVE, Sim } from '../sim/sim.ts';
import type { Intent, SimEvent } from '../sim/types.ts';
import { Ui } from '../ui/ui.ts';
import type { UiAction } from '../ui/ui.ts';
import { Input } from './input.ts';
import type { Command } from './input.ts';
import { AdaptiveResolution, canvasDpr, SOFT } from './quality.ts';
import type { Quality } from './quality.ts';
import { load, save } from './storage.ts';

export type GameState = 'title' | 'play' | 'pause' | 'result';

export interface GameOptions {
  quality: Quality;
  /** 0부터 시작하는 시작 웨이브(?wave) */
  startWave: number;
  god: boolean;
  seed: number | null;
}

const MAX_STEP = 1 / 60;

/** 전체 흐름: 화면 전환, 시간(히트스톱·슬로모션), 사건 전달, 프레임 순서 */
export class Game {
  readonly sim = new Sim();
  readonly world: World;
  readonly audio: GameAudio;
  readonly input: Input;
  readonly ui: Ui;
  readonly options: GameOptions;
  state: GameState = 'title';
  /** 검사용: true면 스스로 프레임을 돌리지 않는다 */
  manual = false;
  /** 검사용: 시뮬레이션을 멈춘 채 같은 장면을 계속 그린다 */
  frozen = false;
  /** 총 프레임 수와 최근 프레임 시간(진단용) */
  frames = 0;
  best: number;

  private freeze = 0;
  private sinceStop = 1;
  private slow = 0;
  private slowScale = 1;
  private endTimer = -1;
  private blendTarget = 0;
  private last = 0;
  /** 최근 프레임 시간의 평균(초) */
  private pace = 1 / 60;
  private width = 1;
  private height = 1;
  private shake: boolean;
  readonly resolution = new AdaptiveResolution();
  private readonly pick = (x: number, y: number, out: { x: number; z: number }): void => this.world.stage.pick(x, y, out);
  private readonly project = (x: number, y: number, z: number, out: ViewFrame): ViewFrame => this.world.stage.project(x, y, z, out);

  constructor(canvas: HTMLCanvasElement, uiRoot: HTMLElement, renderer: THREE.WebGLRenderer, options: GameOptions) {
    this.options = options;
    this.world = new World(renderer, options.quality);
    this.audio = new GameAudio(load('muted', false));
    this.input = new Input(canvas);
    this.best = load('best', 0);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.shake = load('shake', !reduced);
    this.setReducedMotion(reduced);
    this.ui = new Ui(uiRoot, {
      act: (a) => this.act(a),
      pick: (i) => this.choose(i),
      hover: () => this.audio.play('hover'),
    });

    this.sim.god = options.god;
    this.sim.emit = (e) => this.onEvent(e);
    this.sim.isOnScreen = (x, z, m) => this.world.stage.isOnScreen(x, z, m);
    this.world.onBossBlast = () => {
      this.audio.play('bossBlast');
      this.slowTo(0.28, 0.35);
      this.vibrate(180);
    };
    this.input.onCommand = (c) => this.command(c);
    this.input.onGesture = () => this.audio.unlock();
    this.input.onTouchChange = (t) => {
      this.ui.setTouch(t);
      this.resize();
    };
    this.input.onBlur = () => {
      if (this.state === 'play') this.pause();
    };

    window.addEventListener('resize', () => this.resize());
    window.visualViewport?.addEventListener('resize', () => this.resize());
    this.resize();
    this.resolution.restart(options.quality, canvasDpr(options.quality, this.width, this.height));
    this.applyShake();
    this.ui.setTouch(this.input.touch);
    this.ui.hud.setMuted(this.audio.muted);
    this.ui.screens.setToggles(this.audio.muted, this.shake);
    this.world.warm(this.sim);
    this.toTitle();
  }

  // ───────────── 화면 전환 ─────────────

  toTitle(): void {
    this.state = 'title';
    this.sim.reset(1);
    this.world.reset(this.sim);
    this.world.dimTarget = 0;
    this.world.stage.blend = 0;
    this.blendTarget = 0;
    this.endTimer = -1;
    this.clearTime();
    this.input.capturing = false;
    this.input.release();
    this.ui.setPlaying(false);
    this.ui.showHud(false);
    this.ui.screens.setBest(this.best);
    this.ui.show('title', !this.input.touch);
    this.audio.setMusic(0.1, 0.8);
  }

  start(): void {
    const seed = this.options.seed ?? Math.floor(Math.random() * 1e9);
    const wave = this.options.startWave;
    this.clearTime();
    this.endTimer = -1;
    this.ui.hud.reset();
    this.sim.reset(seed);
    this.world.reset(this.sim);
    this.world.dimTarget = 0;
    this.input.flush();
    // 뒤쪽 웨이브부터 시작하면 그때까지 골랐을 만한 강화를 미리 준다
    for (let i = 0; i < wave; i += 1) this.sim.applyUpgrade((['fireRate', 'split', 'moveSpeed', 'pierce', 'fireRate'] as const)[i % 5]);
    this.sim.beginWave(wave);
    this.state = 'play';
    this.blendTarget = 1;
    this.input.capturing = true;
    this.ui.setPlaying(true);
    this.ui.showHud(true);
    this.ui.show(null);
    this.audio.play('start');
  }

  pause(): void {
    if (this.state !== 'play' || this.sim.phase === 'dead' || this.sim.phase === 'won') return;
    this.state = 'pause';
    this.input.capturing = false;
    this.input.flush();
    this.world.dimTarget = 0.45;
    this.ui.setPlaying(false);
    this.ui.show('pause', true);
  }

  resume(): void {
    if (this.state !== 'pause') return;
    this.state = 'play';
    this.world.dimTarget = this.sim.phase === 'choose' ? 0.42 : 0;
    this.input.flush();
    if (this.sim.phase === 'choose') this.openChoice();
    else {
      this.input.capturing = true;
      this.ui.setPlaying(true);
      this.ui.show(null);
    }
  }

  private openChoice(): void {
    this.input.capturing = false;
    this.input.flush();
    this.world.dimTarget = 0.42;
    this.ui.setPlaying(false);
    this.ui.screens.buildCards(this.sim);
    this.ui.show('choose');
  }

  choose(index: number): void {
    if (this.state !== 'play' || this.sim.phase !== 'choose' || this.ui.screens.cardLock > 0) return;
    if (!this.sim.offered[index]) return;
    this.ui.screens.markPicked(index);
    this.sim.choose(index);
    this.world.dimTarget = 0;
    this.input.flush();
    this.input.capturing = true;
    this.ui.setPlaying(true);
    this.ui.show(null);
  }

  private finish(won: boolean): void {
    this.state = 'result';
    const score = this.sim.run.score;
    const previousBest = this.best;
    if (score > previousBest) {
      this.best = score;
      save('best', score);
    }
    this.input.capturing = false;
    this.input.flush();
    this.ui.setPlaying(false);
    this.ui.showHud(false);
    this.ui.screens.buildResult(this.sim, won, previousBest);
    this.ui.show('result', true);
    this.world.dimTarget = won ? 0 : 0.3;
    this.audio.play(won ? 'victory' : 'defeat');
    this.audio.setMusic(0.08, 0.7);
  }

  // ───────────── 입력 ─────────────

  private act(a: UiAction): void {
    if (a !== 'dash') this.audio.play('click');
    switch (a) {
      case 'start':
        if (this.state === 'title') this.start();
        break;
      case 'resume':
        this.resume();
        break;
      case 'restart':
        this.start();
        break;
      case 'title':
        this.toTitle();
        break;
      case 'pause':
        this.pause();
        break;
      case 'mute':
        this.toggleMute();
        break;
      case 'shake':
        this.shake = !this.shake;
        save('shake', this.shake);
        this.applyShake();
        this.ui.screens.setToggles(this.audio.muted, this.shake);
        break;
      case 'skip':
        this.sim.skipRest();
        break;
      case 'dash':
        if (this.state === 'play') this.input.queueDash();
        break;
    }
  }

  private command(c: Command): void {
    switch (c) {
      case 'mute':
        this.toggleMute();
        break;
      case 'pause':
        if (this.state === 'play') this.pause();
        else if (this.state === 'pause') this.resume();
        break;
      case 'confirm':
        // 버튼에 포커스가 있으면 브라우저가 이미 눌러 준다
        if (document.activeElement instanceof HTMLButtonElement) break;
        if (this.state === 'title') this.act('start');
        else if (this.state === 'result') this.act('restart');
        else if (this.state === 'pause') this.act('resume');
        else if (this.sim.phase === 'rest') this.act('skip');
        break;
      case 'restart':
        if (this.state === 'result') this.act('restart');
        break;
      case 'pick1':
        this.choose(0);
        break;
      case 'pick2':
        this.choose(1);
        break;
      case 'pick3':
        this.choose(2);
        break;
    }
  }

  private toggleMute(): void {
    this.audio.setMuted(!this.audio.muted);
    save('muted', this.audio.muted);
    this.ui.hud.setMuted(this.audio.muted);
    this.ui.screens.setToggles(this.audio.muted, this.shake);
  }

  private applyShake(): void {
    this.world.stage.shakeScale = this.shake ? 1 : 0;
  }

  setReducedMotion(on: boolean): void {
    this.world.reducedMotion = on;
    document.documentElement.classList.toggle('calm', on);
  }

  private vibrate(ms: number): void {
    if (!this.input.touch || !this.shake) return;
    try {
      navigator.vibrate?.(ms);
    } catch {
      // 진동을 막아 둔 브라우저에서는 조용히 넘어간다
    }
  }

  // ───────────── 사건 ─────────────

  private onEvent(e: SimEvent): void {
    this.world.onEvent(e);
    this.audio.onEvent(e, this.world.stage.focusPoint.x);
    this.ui.onEvent(e, this.sim, this.project);
    const F = CFG.feel;
    switch (e.type) {
      case 'kill':
        this.stop(F.killHitstop);
        break;
      case 'playerHit':
        this.stop(F.killHitstop * 1.5);
        this.vibrate(70);
        break;
      case 'dash':
        this.vibrate(12);
        break;
      case 'choose':
        this.openChoice();
        break;
      case 'bulletsCleared':
        this.world.scatterBullets(this.sim);
        break;
      case 'playerDead':
        this.slowTo(0.55, 0.22);
        this.endTimer = 1.7;
        this.vibrate(220);
        break;
      case 'bossKilled':
        this.slowTo(F.bossSlowmo, F.bossSlowmoScale);
        this.endTimer = 3.7;
        break;
      default:
        break;
    }
  }

  /** 히트스톱. 여러 대가 한꺼번에 터져도 멈춤이 이어 붙지 않는다 */
  private stop(seconds: number): void {
    if (this.sinceStop < CFG.feel.hitstopGap) return;
    this.freeze = seconds;
    this.sinceStop = 0;
  }

  private slowTo(seconds: number, scale: number): void {
    this.slow = seconds;
    this.slowScale = scale;
    this.freeze = 0;
  }

  private clearTime(): void {
    this.freeze = 0;
    this.slow = 0;
    this.sinceStop = 1;
  }

  // ───────────── 프레임 ─────────────

  resize(): void {
    this.width = Math.max(1, window.innerWidth);
    this.height = Math.max(1, window.innerHeight);
    const q = this.options.quality;
    this.world.resize(this.width, this.height, canvasDpr(q, this.width, this.height), this.input.touch || q.name === 'low');
    this.ui.resize(this.width, this.height);
  }

  /** 프레임 시간을 보고 내부 해상도를 조절한다. 그래도 모자라면 가장 가벼운 단계로 내린다 */
  private adapt(dt: number): void {
    const verdict = this.resolution.sample(dt);
    if (verdict === 'resize') {
      this.world.setScale(this.resolution.scale);
    } else if (verdict === 'downgrade' && this.options.quality !== SOFT) {
      this.options.quality = SOFT;
      this.world.setQuality(SOFT);
      this.world.setScale(1);
      this.resize();
      this.resolution.restart(SOFT, canvasDpr(SOFT, this.width, this.height));
    }
  }

  run(): void {
    const loop = (now: number): void => {
      requestAnimationFrame(loop);
      if (this.manual) return;
      const dt = this.last ? (now - this.last) / 1000 : 1 / 60;
      this.last = now;
      if (this.frozen) {
        this.world.render(0);
        return;
      }
      // 시작 화면도 같은 장면을 그리므로, 출격하기 전에 이 기기에 맞는 해상도를 미리 찾아 둔다
      if (this.state === 'play' || this.state === 'title') this.adapt(dt);
      // 한 번 튄 프레임은 느린 화면으로 넘기고, 계속 느린 기기에서는 게임 속도를 실제 시간에 맞춘다
      const longest = Math.min(0.2, Math.max(0.05, this.pace * 1.6));
      this.pace += (Math.min(dt, 0.25) - this.pace) * (1 - Math.exp(-Math.min(dt, 0.25)));
      this.frame(Math.min(longest, Math.max(0.0005, dt)));
    };
    requestAnimationFrame(loop);
  }

  /** 한 프레임. realDt는 실제로 흐른 시간(초) */
  frame(realDt: number): void {
    this.frames += 1;
    const { sim, world, input } = this;
    let dt = 0;

    if (this.state === 'title') {
      // 로봇이 마우스를 바라본다
      const x = input.touch ? 0.32 : input.mouseX / this.width - 0.62;
      const y = input.touch ? 0 : input.mouseY / this.height - 0.45;
      sim.player.aimX = THREE.MathUtils.clamp(x * 1.6, -0.9, 0.9);
      sim.player.aimZ = 1 - Math.abs(y) * 0.2;
      const l = Math.hypot(sim.player.aimX, sim.player.aimZ);
      sim.player.aimX /= l;
      sim.player.aimZ /= l;
      dt = realDt;
    } else if (this.state !== 'pause') {
      dt = this.advance(realDt);
    }

    world.stage.blend += (this.blendTarget - world.stage.blend) * (1 - Math.exp(-realDt * 3.4));
    if (this.blendTarget - world.stage.blend < 0.002 && this.blendTarget === 1) world.stage.blend = 1;
    this.updateCamera(realDt);

    if (this.state === 'pause') world.idle(realDt);
    else world.update(sim, dt, realDt);
    world.render(realDt);

    this.ui.update(sim, input, this.project, realDt);
    this.updateMusic();
    this.audio.update(realDt);
  }

  /** 게임 시간을 흘려보내고, 흐른 만큼을 돌려준다 */
  private advance(realDt: number): number {
    const sim = this.sim;
    this.sinceStop += realDt;
    let left = realDt;
    if (this.freeze > 0) {
      const used = Math.min(this.freeze, left);
      this.freeze -= used;
      left -= used;
    }
    let scale = 1;
    if (this.slow > 0) {
      this.slow -= realDt;
      scale = this.slowScale;
    }
    const dt = left * scale;
    if (dt > 0) {
      const intent = this.input.sample(sim, this.pick);
      if (this.state === 'result') this.pose(intent, realDt);
      const n = Math.max(1, Math.ceil(dt / MAX_STEP));
      for (let i = 0; i < n; i += 1) {
        sim.step(dt / n, intent);
        intent.dash = false;
        // 이번 스텝에서 히트스톱이 걸렸으면 남은 시간은 멈춘다
        if (this.freeze > 0) break;
      }
    }
    if (this.endTimer > 0 && this.state === 'play') {
      this.endTimer -= realDt;
      if (this.endTimer <= 0) this.finish(sim.phase === 'won');
    }
    return dt;
  }

  /** 결과 화면: 조작을 끊고, 이긴 로봇이 카메라 쪽을 돌아본다 */
  private pose(intent: Intent, realDt: number): void {
    const p = this.sim.player;
    const now = Math.atan2(p.aimX, p.aimZ);
    const turn = Math.atan2(Math.sin(-0.35 - now), Math.cos(-0.35 - now));
    const yaw = now + turn * (1 - Math.exp(-realDt * 3.2));
    intent.moveX = 0;
    intent.moveZ = 0;
    intent.fire = false;
    intent.dash = false;
    intent.aimX = p.x + Math.sin(yaw) * 6;
    intent.aimZ = p.z + Math.cos(yaw) * 6;
  }

  private updateCamera(realDt: number): void {
    const { sim, world } = this;
    const stage = world.stage;
    const ended = this.state === 'result' || sim.phase === 'dead' || sim.phase === 'won';
    // 보스가 터지는 동안에는 폭발을 화면에 담고, 결과 화면에서 로봇에게 다가간다
    const falling = this.state === 'play' && sim.phase === 'won';
    const zoom = falling ? 0.88 : ended ? (sim.phase === 'won' ? 0.72 : 0.66) : 1;
    // 결과 화면에서는 글자가 왼쪽에 놓이므로 로봇을 오른쪽에 둔다
    const wide = this.width / this.height > 1.1;
    const offset = this.state === 'result' && wide ? -5.4 : 0;
    const k = 1 - Math.exp(-realDt * (ended ? 1.7 : 5));
    stage.zoom += (zoom - stage.zoom) * k;
    stage.panX += (offset - stage.panX) * k;
    stage.panZ += ((this.state === 'result' && !wide ? 4.4 : 0) - stage.panZ) * k;
    // 보스가 들어오는 동안 게이트 쪽을 함께 보여 준다
    const entering = sim.boss.active && sim.boss.state === 'enter';
    stage.peekAt.set(sim.boss.x, sim.boss.z);
    stage.peek += ((entering ? 0.45 : falling ? 0.66 : 0) - stage.peek) * (1 - Math.exp(-realDt * (falling ? 4.5 : 2.6)));
    if (stage.peek < 0.002) stage.peek = 0;
  }

  private updateMusic(): void {
    if (this.state === 'title' || this.state === 'result') return;
    const phase = this.sim.phase;
    const boss = this.sim.wave === BOSS_WAVE;
    let k = boss ? 1 : 0.36 + this.sim.wave * 0.11;
    if (phase === 'rest' || phase === 'choose') k = 0.2;
    if (phase === 'dead' || phase === 'won') k = 0.05;
    this.audio.setMusic(k, this.state === 'pause' ? 0.3 : 1);
  }
}
