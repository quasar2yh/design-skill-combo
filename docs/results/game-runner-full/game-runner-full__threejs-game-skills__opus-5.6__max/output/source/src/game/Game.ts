import { AudioSystem } from '../audio/AudioSystem';
import { HIT, STORAGE } from '../config';
import { Input, type Command } from '../core/Input';
import { createRenderer } from '../core/Pipeline';
import { AdaptiveQuality, detectQuality, type Quality } from '../core/Quality';
import { readNumber, readText, writeText } from '../core/storage';
import { RunSim } from '../sim/run';
import { speedStepAt } from '../sim/speed';
import type { ObstacleKind, Row, SimEvent } from '../sim/types';
import { Ui, type HintKind } from '../ui/Ui';
import { World } from '../view/World';

export type GameState = 'loading' | 'title' | 'playing' | 'paused' | 'over';

/** 게임 오버 화면이 뜨기까지, 그리고 스페이스로 다시 시작할 수 있기까지(초) */
const OVER_DELAY = 0.85;
const RESTART_LOCK = 0.55;
/** 일시정지를 풀면 이 시간에 걸쳐 원래 속도로 돌아온다(초) */
const RESUME_RAMP = 0.6;
const START_RAMP = 0.35;
/** 첫 판 안내: 장애물이 이만큼(초) 앞에 오면 조작법을 띄운다 */
const HINT_LEAD = 1.55;
const HINT_OF: Record<ObstacleKind, HintKind> = { log: 'jump', branch: 'slide', rock: 'lane' };

/** 화면 흐름과 시간을 맡는다. 규칙은 RunSim, 그림은 World, 글자는 Ui, 소리는 AudioSystem이 맡는다. */
export class Game {
  state: GameState = 'loading';
  sim: RunSim;
  best = readNumber(STORAGE.best);
  /** 화면을 멈춰 둔 채 캡처할 때 쓴다(QA) */
  frozen = false;
  frame = 0;
  /** 최근 프레임 시간(초) */
  frameTime = 1 / 60;

  readonly ui: Ui;
  readonly world: World;
  readonly audio = new AudioSystem(readText(STORAGE.muted) === '1');
  readonly quality: Quality;
  readonly adaptive: AdaptiveQuality;

  private nextSeed: () => number = () => (Math.random() * 0xffffffff) >>> 0;
  private last = 0;
  private hitstop = 0;
  private ramp = 1;
  private rampTime = START_RAMP;
  private overClock = 0;
  /** 끊긴 그래픽 연결을 기다리는 타이머 */
  private patience = 0;
  private cause: ObstacleKind | null = null;
  private record = false;
  private bestBefore = 0;
  private learned: Set<string>;
  /** 지금 안내하고 있는 줄 */
  private lesson: { row: Row; kind: HintKind } | null = null;
  private readonly onFrame: Array<() => void> = [];

  constructor() {
    this.sim = new RunSim(this.nextSeed());
    this.learned = new Set(readText(STORAGE.learned).split(',').filter(Boolean));
    this.ui = new Ui({
      resume: () => this.resume(),
      restart: () => this.restart(),
      pause: () => (this.state === 'paused' ? this.resume() : this.pause()),
      mute: () => this.toggleMute(),
    });
    this.ui.setMuted(this.audio.isMuted);
    this.ui.setBest(this.best);
    const renderer = createRenderer(this.ui.canvas);
    this.quality = detectQuality(renderer.getContext());
    this.world = new World(renderer, this.quality);
    this.adaptive = new AdaptiveQuality(this.quality, () => {
      this.world.setDetail(this.adaptive.samples, this.adaptive.shadowSize);
      this.resize();
    });
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.world.reducedMotion = motion.matches;
    motion.addEventListener('change', () => (this.world.reducedMotion = motion.matches));

    new Input(
      this.ui.stage,
      (commands) => this.command(commands),
      () => this.tap(),
      () => this.audio.unlock(),
    );
    window.addEventListener('resize', () => {
      this.adaptive.remeasure();
      this.resize();
    });
    window.addEventListener('blur', () => this.pause());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.pause();
      this.audio.sleep(document.hidden);
    });
    this.ui.canvas.addEventListener('webglcontextlost', () => this.loseGraphics());
    this.ui.canvas.addEventListener('webglcontextrestored', () => void this.regainGraphics());
  }

  async start(): Promise<void> {
    this.resize();
    this.world.reset(this.sim.seed, 'title');
    this.world.rig.toTitle();
    this.world.update(this.sim, 'title', 0.001, 0);
    for (;;) {
      await this.world.prepare();
      // 준비하는 사이 그래픽 연결이 끊겼는지는 한 박자 쉬어야 알 수 있다. 끊겼으면 돌아온 뒤 다시 준비한다.
      await new Promise(requestAnimationFrame);
      if (!this.world.disconnected) break;
      await new Promise((resolve) => this.ui.canvas.addEventListener('webglcontextrestored', resolve, { once: true }));
    }
    this.state = 'title';
    this.ui.show('title');
    this.last = performance.now();
    requestAnimationFrame(this.loop);
  }

  /** 테스트에서 같은 숲을 다시 만들 때 */
  useSeed(seed: number): void {
    this.nextSeed = () => seed >>> 0;
  }

  watch(callback: () => void): void {
    this.onFrame.push(callback);
  }

  // 화면 흐름 ---------------------------------------------------

  /** 시작 화면 → 달리기. 보고 있던 그 숲길을 그대로 달려 나간다. */
  begin(): void {
    if (this.state !== 'title' || !this.world.ready) return;
    this.launch(true);
  }

  /** 게임 오버·일시정지 → 새 판. 모든 상태를 새로 만든다. */
  restart(): void {
    if ((this.state !== 'over' && this.state !== 'paused') || !this.world.ready) return;
    this.sim = new RunSim(this.nextSeed());
    this.world.reset(this.sim.seed, 'run');
    this.launch(false);
  }

  pause(): void {
    if (this.state !== 'playing') return;
    this.state = 'paused';
    this.ui.show('pause');
    this.audio.setMode('pause');
  }

  resume(): void {
    if (this.state !== 'paused' || !this.world.ready) return;
    this.state = 'playing';
    this.ramp = 0;
    this.rampTime = RESUME_RAMP;
    this.ui.show('play');
    this.audio.setMode('run');
    this.adaptive.rest(0.5);
  }

  toggleMute(): void {
    const muted = !this.audio.isMuted;
    this.audio.setMuted(muted);
    this.ui.setMuted(muted);
    writeText(STORAGE.muted, muted ? '1' : '0');
    if (!muted) this.audio.click();
  }

  private launch(fromTitle: boolean): void {
    this.state = 'playing';
    this.hitstop = 0;
    this.overClock = 0;
    this.cause = null;
    this.record = false;
    this.lesson = null;
    this.bestBefore = this.best;
    this.ramp = 0;
    this.rampTime = START_RAMP;
    this.sim.events.length = 0;
    this.world.rig.begin(fromTitle);
    this.ui.reset(this.best);
    this.ui.show('play');
    this.audio.setMode('run');
    this.adaptive.rest(1);
  }

  /** 그래픽 연결이 끊기면 멈추고 기다린다. 대개 1초 안에 돌아온다. */
  private loseGraphics(): void {
    this.pause();
    this.world.release();
    // 끊긴 캔버스는 하얗게 비어 보인다. 돌아올 때까지 밤하늘색 바탕만 남긴다.
    this.ui.canvas.style.visibility = 'hidden';
    window.clearTimeout(this.patience);
    this.patience = window.setTimeout(() => this.ui.announce('그래픽 연결이 끊겼습니다. 페이지를 새로 고쳐 주세요.'), 5000);
  }

  private async regainGraphics(): Promise<void> {
    window.clearTimeout(this.patience);
    this.ui.announce(null);
    // 여는 중이었다면 start()가 이어서 준비한다.
    if (this.state !== 'loading') await this.world.prepare();
    this.ui.canvas.style.visibility = '';
    this.adaptive.rest(1);
  }

  // 입력 --------------------------------------------------------

  private command(commands: Command[]): void {
    for (const command of commands) {
      if (command === 'mute') {
        this.toggleMute();
        continue;
      }
      if (this.state === 'title') {
        if (command === 'confirm') this.begin();
      } else if (this.state === 'playing') {
        if (command === 'pause') this.pause();
        else if (command === 'left' || command === 'right' || command === 'jump' || command === 'slide') this.sim.press(command);
      } else if (this.state === 'paused') {
        if (command === 'pause' || command === 'confirm') this.resume();
        else if (command === 'restart') this.restart();
      } else if (this.state === 'over') {
        const ready = this.overClock > OVER_DELAY + RESTART_LOCK;
        if (command === 'restart' || (command === 'confirm' && ready)) this.restart();
      }
      // 한 번 누른 키가 두 화면에 걸쳐 쓰이지 않게, 화면이 바뀌면 나머지 뜻은 버린다.
      if (command === 'confirm' || command === 'pause' || command === 'restart') return;
    }
  }

  private tap(): void {
    if (this.state === 'title') this.begin();
  }

  // 한 프레임 ---------------------------------------------------

  private readonly loop = (now: number): void => {
    requestAnimationFrame(this.loop);
    const elapsed = Math.max(0, (now - this.last) / 1000);
    this.last = now;
    // 아주 느린 순간에는 장애물을 건너뛰는 대신 게임이 느려진다.
    const real = Math.min(elapsed, 0.1);
    this.frameTime += (elapsed - this.frameTime) * 0.08;
    if (!this.frozen) this.tick(real);
    this.world.render();
    this.frame += 1;
    if (this.state === 'playing' || this.state === 'title') this.adaptive.sample(elapsed);
    for (const callback of this.onFrame) callback();
  };

  /** @param real 실제로 흐른 시간(초) */
  tick(real: number): void {
    const { sim } = this;
    let dt = 0;
    if (this.state === 'playing' || this.state === 'over') dt = this.gameTime(real);
    if (this.state === 'playing') {
      sim.advance(dt);
      this.drainEvents();
      this.showHints();
      this.ui.update(sim, this.bestBefore);
    } else if (this.state === 'over') {
      this.overClock += real;
      this.showOver(real);
    }
    if (this.state !== 'paused') {
      const mode = this.state === 'over' ? 'over' : this.state === 'playing' ? 'run' : 'title';
      this.world.update(sim, mode, real, dt);
    }
    this.audio.update(sim.speed, speedStepAt(sim.time), this.state === 'playing' ? sim.moonLeft : 0);
  }

  /** 히트스톱과 출발·재개의 완만한 가속을 뺀, 게임 속에서 흐를 시간 */
  private gameTime(real: number): number {
    let dt = real;
    if (this.hitstop > 0) {
      const held = Math.min(this.hitstop, dt);
      this.hitstop -= held;
      dt -= held;
    }
    if (this.ramp < 1 && this.state === 'playing') {
      this.ramp = Math.min(1, this.ramp + dt / this.rampTime);
      dt *= 0.12 + 0.88 * this.ramp * this.ramp;
    }
    return dt;
  }

  private drainEvents(): void {
    const { sim } = this;
    const events = sim.events.splice(0);
    for (const event of events) {
      this.world.react(event, sim);
      this.audio.react(event);
      this.react(event);
    }
  }

  private react(event: SimEvent): void {
    const { sim } = this;
    switch (event.type) {
      case 'hit':
        this.hitstop = HIT.hitstop;
        this.cause = event.obstacle.kind;
        break;
      case 'pickup': {
        // 여우 옆에 띄운다. 머리 위로 올리면 다음 장애물을 가린다.
        const at = this.world.project(event.x + 0.95, event.y, -sim.distance, window.innerWidth, window.innerHeight);
        this.ui.pop(event.points, at.x, at.y);
        break;
      }
      case 'speedUp':
        this.ui.toast('숲길이 빨라집니다');
        break;
      case 'moonStart':
        this.ui.toast('달의 가호', 1.2);
        break;
      case 'gameOver':
        this.finish();
        break;
      default:
        break;
    }
  }

  private finish(): void {
    const { score } = this.sim;
    this.state = 'over';
    this.overClock = 0;
    this.record = score > this.bestBefore;
    if (this.record) {
      this.best = score;
      writeText(STORAGE.best, String(score));
    }
    this.ui.update(this.sim, this.bestBefore);
    this.ui.hint(null);
    this.audio.setMode('over');
    if (this.record) this.audio.newRecord();
  }

  private showOver(real: number): void {
    const before = this.overClock - real;
    if (before < OVER_DELAY && this.overClock >= OVER_DELAY) {
      const { sim } = this;
      this.ui.showResult({
        score: sim.score,
        best: this.best,
        record: this.record,
        distance: Math.floor(sim.distance),
        fireflies: sim.fireflyCount,
        streak: sim.bestStreak,
        cause: this.cause,
      });
    }
    const ready = OVER_DELAY + RESTART_LOCK;
    if (before < ready && this.overClock >= ready) this.ui.focusRestart();
  }

  /** 처음 하는 사람에게만, 장애물마다 한 번 제 동작으로 피할 때까지 조작을 알려 준다. */
  private showHints(): void {
    if (this.learned.size >= 3) return;
    const { sim } = this;
    const { player } = sim;
    let hint: HintKind | null = null;
    for (const row of sim.rows) {
      const ahead = (row.z - sim.distance) / sim.speed;
      if (ahead < -0.1) {
        if (this.lesson?.row === row) {
          if (row.obstacles.every((obstacle) => !obstacle.resolved)) this.learn(this.lesson.kind);
          this.lesson = null;
        }
        continue;
      }
      const kind = row.obstacles.find((obstacle) => player.lane >= obstacle.lane && player.lane < obstacle.lane + obstacle.span)?.kind;
      if (kind && ahead < HINT_LEAD && !this.learned.has(HINT_OF[kind])) {
        this.lesson = { row, kind: HINT_OF[kind] };
        // 이미 알맞게 움직였으면 안내는 물러난다.
        const doing = (kind === 'log' && !player.grounded) || (kind === 'branch' && player.sliding);
        if (!doing) hint = HINT_OF[kind];
      }
      break;
    }
    this.ui.hint(hint);
  }

  private learn(kind: HintKind): void {
    if (this.learned.has(kind)) return;
    this.learned.add(kind);
    writeText(STORAGE.learned, [...this.learned].join(','));
  }

  private resize(): void {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    this.world.setSize(width, height, this.adaptive.pixelRatio(width, height));
  }
}
