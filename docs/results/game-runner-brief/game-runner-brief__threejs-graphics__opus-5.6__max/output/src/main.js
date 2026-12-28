/**
 * 여우불. 규칙(game), 화면(render), 소리(audio), 글자(ui)를 이어 한 판을 돌린다.
 *
 * 주소 옵션
 *   ?seed=7         같은 숲과 같은 코스를 다시 만든다
 *   ?quality=high   화질 고정: high, mid, low, min
 *   ?debug=1        1 후처리 전, 2 달빛 줄기만, 3 번짐만, 4 번짐 끔 (콘솔에 window.game이 열린다)
 */
import { PLAY, QUALITY } from './config.js';
import { clamp, damp } from './core/math.js';
import { Governor } from './core/governor.js';
import { read, write } from './core/store.js';
import { Input } from './game/input.js';
import { World } from './game/world.js';
import { BIOMES, biomeAt } from './render/biomes.js';
import { GATES } from './render/landmarks.js';
import { Stage } from './render/stage.js';
import { Sound } from './audio/sound.js';
import { Hud } from './ui/hud.js';
import { Screens, WORDS } from './ui/screens.js';

const query = new URLSearchParams(location.search);
const fixedSeed = query.has('seed') ? Math.abs(Number(query.get('seed'))) || 1 : null;

class Game {
  constructor(canvas) {
    this.mode = 'loading'; // loading → title → run ⇄ paused → result
    this.pace = 1; // 시간이 흐르는 빠르기
    this.ease = 6;
    this.freeze = 0;
    this.fade = 1;
    this.curtain = () => {}; // 화면을 덮은 뒤 할 일. 있는 동안 어두워진다
    this.resultAt = 0;

    this.stage = new Stage(canvas, this.pickSeed());
    this.stage.pipeline.debug = Number(query.get('debug')) || 0;
    this.stage.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const forced = query.get('quality');
    this.governor = new Governor(
      this.stage.pipeline.renderer.getContext(),
      (tier) => this.stage.setQuality(tier),
      forced in QUALITY ? forced : undefined,
    );
    this.hud = new Hud();
    this.sound = new Sound();
    this.screens = new Screens({
      start: () => this.begin(),
      again: () => this.restart(),
      resume: () => this.resume(),
      pause: () => this.pause(),
      home: () => this.home(),
      mute: () => this.toggleMute(),
    });
    this.screens.muted(this.sound.muted);
    this.input = new Input(canvas, (action, down, event) => this.act(action, down, event));
    this.world = this.newWorld();

    addEventListener('resize', () => {
      this.stage.resize();
      this.redraw = true;
    });
    addEventListener('blur', () => this.pause());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.pause();
      if (this.mode !== 'paused') this.sound.hold(document.hidden);
    });
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      window.showFailure('그래픽 장치와 연결이 끊어졌습니다. 다시 시도를 눌러 주세요.');
    });
  }

  pickSeed() {
    return (this.seed = fixedSeed ?? Math.floor(Math.random() * 1e9) + 1);
  }

  newWorld() {
    this.lesson = read('runs') < 2;
    return new World(this.seed, { gentle: this.lesson });
  }

  async load() {
    await this.stage.prepare(new World(this.seed));
    this.renew();
    this.showTitle();
    this.screens.ready();
    this.governor.rest(1);
  }

  // ── 화면의 흐름 ───────────────────────────────────────

  showTitle() {
    this.mode = 'title';
    this.stage.titleTails = PLAY.maxTails;
    this.stage.rig.go('title', 0, 0);
    this.stage.settle(this.world);
    this.hud.clear();
    this.screens.show('title');
    this.curtain = null;
  }

  begin() {
    if (this.mode !== 'title' || this.curtain) return;
    this.sound.unlock();
    this.sound.tap();
    this.launch(1.6);
  }

  /** 여우를 달리게 한다. handoff: 카메라가 등 뒤로 돌아가는 데 걸리는 시간 */
  launch(handoff) {
    this.mode = 'run';
    this.gate = 0;
    this.input.begin();
    write('runs', read('runs') + 1);
    this.hud.clear();
    this.hud.setBest(read('best'));
    this.hud.update(this.world);
    this.screens.show('run');
    this.world.start();
    this.stage.rig.go('chase', handoff, this.world.s);
    this.sound.startRun();
    this.governor.rest(1);
  }

  restart() {
    if (this.mode !== 'result' || this.curtain || performance.now() - this.resultAt < 500) return;
    this.sound.unlock();
    this.sound.tap();
    this.cover(() => {
      this.renew();
      this.stage.titleTails = 1;
      this.stage.rig.go('chase', 0, 0);
      this.stage.settle(this.world);
      this.launch(0);
    });
  }

  home() {
    if ((this.mode !== 'result' && this.mode !== 'paused') || this.curtain) return;
    this.sound.hold(false);
    this.sound.tap();
    this.sound.endRun();
    this.cover(() => {
      this.renew();
      this.showTitle();
    });
  }

  /** 새 숲, 새 코스 */
  renew() {
    this.pickSeed();
    this.world = this.newWorld();
    this.stage.reset(this.seed);
    this.pace = 1;
    this.freeze = 0;
  }

  cover(job) {
    this.curtain = job;
    document.body.classList.add('covered');
  }

  pause() {
    if (this.mode !== 'run' || this.world.phase !== 'run') return;
    this.mode = 'paused';
    this.world.slideHeld = false;
    this.input.end();
    this.sound.hold(true);
    this.screens.show('paused');
  }

  resume() {
    if (this.mode !== 'paused' || this.curtain) return;
    this.mode = 'run';
    this.input.begin();
    this.sound.hold(false);
    this.screens.show('run');
    // 느리게 다시 흘러 앞길을 읽을 틈을 준다.
    this.pace = 0.08;
    this.ease = 2.4;
    this.governor.rest(1);
  }

  finish() {
    const score = Math.round(this.world.score);
    const best = read('best');
    if (score > best) write('best', score);
    this.mode = 'result';
    this.resultAt = performance.now();
    this.input.end();
    this.screens.result(this.world, best, score > best);
    this.screens.show('result');
  }

  toggleMute() {
    this.sound.setMuted(!this.sound.muted);
    this.screens.muted(this.sound.muted);
    if (this.mode === 'run') document.activeElement?.blur();
  }

  // ── 조작 ──────────────────────────────────────────────

  act(action, down, event) {
    if (action === 'mute') {
      if (down) this.toggleMute();
      return;
    }
    if (this.mode === 'run') {
      const { world } = this;
      if (action === 'slide') world.slideHeld = down;
      if (!down) return;
      if (action === 'left') world.laneStep(-1);
      else if (action === 'right') world.laneStep(1);
      else if (action === 'jump') world.jump();
      else if (action === 'slide') world.slide();
      else if (action === 'pause') this.pause();
      return;
    }
    if (!down) return;
    if (action === 'pause') this.resume();
    // 단추에 초점이 있으면 Enter와 Space는 단추가 스스로 처리한다.
    const go = action === 'confirm' || event.code === 'Space';
    if (!go || document.activeElement?.tagName === 'BUTTON') return;
    if (this.mode === 'title') this.begin();
    else if (this.mode === 'paused') this.resume();
    else if (this.mode === 'result') this.restart();
  }

  // ── 매 프레임 ─────────────────────────────────────────

  frame(dt) {
    const { world, stage } = this;
    this.fade = damp(this.fade, this.curtain ? 1 : 0, this.curtain ? 14 : 4, dt);
    if (this.curtain && this.fade > 0.98) {
      const job = this.curtain;
      this.curtain = null;
      document.body.classList.remove('covered');
      job();
      return;
    }
    stage.pipeline.fx.fade = this.fade < 0.004 ? 0 : this.fade;
    if (this.mode === 'paused') return;

    // 부딪히면 잠깐 멎고, 달빛이 다하면 잠시 느려진다.
    this.freeze = Math.max(0, this.freeze - dt);
    const goal = this.freeze > 0 ? 0.05 : world.phase === 'dying' && world.dyingTime < 0.4 ? 0.4 : 1;
    this.pace = goal < this.pace ? goal : damp(this.pace, goal, this.ease, dt);
    if (this.pace > 0.97) this.ease = 6;
    const step = dt * this.pace;

    if (this.mode === 'run') {
      const x = this.input.steerX;
      if (x !== null) world.steer(x);
      world.update(step);
      for (const event of world.events) this.react(event);
      world.events.length = 0;
      this.guide();
      this.hud.update(world);
      Object.assign(this.sound.state, { speed: world.speed, tails: world.tails, light: world.light / PLAY.lightMax });
    }
    stage.update(step, world);
    if (this.mode === 'run' && stage.fox.rig.steps.length) this.sound.footfall();
  }

  react(event) {
    const { sound, hud, world } = this;
    this.stage.react(event, world);
    switch (event.type) {
      case 'collect': sound.chime(event.streak); break;
      case 'jump': sound.jump(); break;
      case 'land': sound.land(event.hard); break;
      case 'slide': sound.slide(); break;
      case 'lane': sound.lane(); break;
      case 'tail':
        sound.tail(event.count);
        hud.tailGained(event.count);
        break;
      case 'hit':
        sound.hit();
        this.freeze = 0.07;
        if (event.lost) hud.tailLost(world.tails);
        break;
      case 'die':
        sound.over();
        hud.clear();
        break;
      case 'over': this.finish(); break;
      default:
    }
  }

  /** 처음 두 판은 새 장애물 앞에서 할 일을 알려 준다. 홍살문을 지나면 숲의 이름을 띄운다. */
  guide() {
    const { world, hud } = this;
    if (world.phase !== 'run') return;
    if (this.lesson) {
      const next = world.hazards.find((h) => h.s > world.s - 0.5);
      const near = next?.hint && next.s - world.s < Math.max(world.speed, 10) * 2.6;
      hud.hint(near ? next.hint : null, this.input.device);
    }
    if (world.s > GATES[this.gate] - 3) {
      hud.place(BIOMES[biomeAt(GATES[this.gate] + 1).a].label);
      this.sound.gate();
      this.gate++;
    }
  }

  run() {
    let last = performance.now();
    const loop = (now) => {
      requestAnimationFrame(loop);
      const ms = now - last;
      last = now;
      const still = this.mode === 'paused' && !this.curtain;
      if (!still) this.governor.frame(ms);
      this.frame(clamp(ms / 1000, 0, 0.1));
      if (still && !this.redraw) return; // 멈춘 동안에는 다시 그리지 않는다
      if (still) this.stage.update(0, this.world);
      this.redraw = false;
      this.stage.render();
    };
    requestAnimationFrame(loop);
  }
}

async function main() {
  const probe = document.createElement('canvas').getContext('webgl2');
  if (!probe) {
    window.showFailure('이 브라우저에서는 WebGL2를 쓸 수 없습니다. 최신 Chrome, Edge, Firefox, Safari에서 하드웨어 가속을 켜고 다시 열어 주세요.');
    return;
  }
  probe.getExtension('WEBGL_lose_context')?.loseContext();

  // 나중에 뜰 글자까지 미리 받아 두어 달리는 도중 글꼴이 바뀌지 않게 한다.
  const text = document.body.textContent + WORDS + Object.values(BIOMES).map((b) => b.label).join('');
  for (const font of ['Diphylleia', 'Gowun Dodum']) document.fonts.load(`20px "${font}"`, text).catch(() => {});

  // 시작 화면의 글자가 먼저 그려진 다음 무거운 준비를 한다.
  await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));
  const game = new Game(document.getElementById('view'));
  if (query.has('debug')) window.game = game;
  await game.load();
  game.run();
}

main().catch((error) => {
  console.error(error);
  window.showFailure('숲을 준비하다 문제가 생겼습니다. 다시 시도해도 같다면 다른 브라우저에서 열어 주세요.');
});
