/**
 * 검사용 도구. 주소에 ?qa=1을 붙였을 때만 켜진다.
 * 자동 테스트와 화면 캡처가 같은 장면을 다시 만들 수 있게 한다.
 */
import { FIXED_DT, LIVES } from './config';
import type { Game } from './game/Game';
import { Autopilot } from './sim/autopilot';
import { RunSim } from './sim/run';
import type { Intent } from './sim/types';

const CODES: Record<Intent, string> = { left: 'ArrowLeft', right: 'ArrowRight', jump: 'Space', slide: 'ArrowDown' };

/** 화면이 바뀌는 중간 모습(반쯤 사라진 글자 등)이 캡처에 남지 않게 끝까지 넘긴다. */
function finishTransitions(): void {
  for (const animation of document.getAnimations()) {
    const byStyle = animation instanceof CSSTransition || animation instanceof CSSAnimation;
    if (byStyle && Number(animation.effect?.getComputedTiming().endTime) < Infinity) animation.finish();
  }
}

/** @param started 게임이 시작 화면을 띄울 준비를 마치면 풀리는 약속 */
export function installQa(game: Game, started: Promise<void>): void {
  let seed = 42;

  /** 자동 주행으로 원하는 순간까지 빠르게 감는다. 규칙 코드는 실제 플레이와 같다. */
  const fastForward = (done: (sim: RunSim) => boolean, limit: number): void => {
    const { sim } = game;
    const pilot = new Autopilot(0.18, (intent) => sim.press(intent));
    while (sim.time < limit && !sim.over && !done(sim)) {
      pilot.update(sim);
      sim.step();
    }
    sim.events.length = 0;
  };

  /** 입자와 궤적이 자연스럽게 깔리도록 마지막 순간은 화면까지 함께 돌린다. */
  const settle = (seconds: number, steer = true): void => {
    const pilot = new Autopilot(0.18, (intent) => game.sim.press(intent));
    for (let t = 0; t < seconds; t += 1 / 60) {
      if (steer && game.state === 'playing') pilot.update(game.sim);
      game.tick(1 / 60);
    }
  };

  const freshRun = (): void => {
    game.useSeed(seed);
    if (game.state === 'title') {
      game.sim = new RunSim(seed);
      game.world.reset(seed, 'title');
      game.begin();
    } else {
      if (game.state === 'playing') game.pause();
      game.restart();
    }
    settle(0.9);
  };

  /** 아무것도 하지 않고 달려 다음 장애물에 부딪힌다. */
  const crash = (): void => {
    const lives = game.sim.lives;
    for (let i = 0; i < 60 * 40 && game.sim.lives === lives && !game.sim.over; i += 1) {
      const next = game.sim.rows.find((row) => row.z > game.sim.distance);
      const { lane } = game.sim.player;
      if (next && next.cells[lane] === 'free') {
        const blocked = next.cells.findIndex((cell) => cell !== 'free');
        game.sim.press(blocked < lane ? 'left' : 'right');
      }
      game.tick(1 / 60);
    }
  };

  const states: Record<string, () => void> = {
    title: () => {
      game.useSeed(seed);
      if (game.state !== 'title') throw new Error('시작 화면은 새로 연 페이지에서만 확인합니다.');
      game.sim = new RunSim(seed);
      game.world.reset(seed, 'title');
      settle(2, false);
    },
    'active-play': () => {
      freshRun();
      fastForward((sim) => sim.time > 26, 40);
      settle(1.4);
    },
    'late-play': () => {
      freshRun();
      fastForward((sim) => sim.time > 150, 170);
      settle(1.4);
    },
    combo: () => {
      freshRun();
      fastForward((sim) => sim.time > 12 && sim.multiplier >= 3 && sim.comboLeft > 0.9, 120);
      settle(0.05);
    },
    moon: () => {
      freshRun();
      fastForward((sim) => sim.moonLeft > 0, 200);
      settle(1.1);
    },
    hit: () => {
      freshRun();
      fastForward((sim) => sim.time > 8, 12);
      settle(0.5);
      crash();
      game.tick(1 / 60);
    },
    paused: () => {
      freshRun();
      fastForward((sim) => sim.time > 26, 40);
      settle(1);
      game.pause();
    },
    'game-over': () => {
      freshRun();
      fastForward((sim) => sim.time > 14, 20);
      settle(0.4);
      for (let i = 0; i < LIVES; i += 1) crash();
      settle(2.6, false);
    },
  };

  window.__THREE_GAME_TEST_HOOKS__ = {
    seed(value) {
      seed = value >>> 0;
      game.useSeed(seed);
    },
    async setState(name) {
      const enter = states[name];
      if (!enter) throw new Error(`알 수 없는 상태: ${name}`);
      await started;
      enter();
      finishTransitions();
      return { state: name };
    },
    setPausedForScreenshot(paused) {
      game.frozen = paused;
    },
    setReducedMotion(enabled) {
      game.world.reducedMotion = enabled;
    },
    hideDebugUi() {
      // 화면에 띄우는 디버그 도구가 없다.
    },
  };

  // 실제 키보드 이벤트로 조작하는 봇. 입력 처리부터 게임 오버까지 플레이어와 같은 길을 지난다.
  let bot: Autopilot | null = null;
  window.__MOONLIT_FOX__ = {
    game,
    bot(reaction) {
      bot =
        reaction === null
          ? null
          : new Autopilot(reaction, (intent) => {
              window.dispatchEvent(new KeyboardEvent('keydown', { code: CODES[intent], cancelable: true }));
              window.dispatchEvent(new KeyboardEvent('keyup', { code: CODES[intent] }));
            });
    },
  };

  game.watch(() => {
    if (bot && game.state === 'playing') bot.update(game.sim);
    const { sim, world } = game;
    const { info } = world.pipeline.renderer;
    const { canvas } = game.ui;
    window.__THREE_GAME_DIAGNOSTICS__ = {
      frame: game.frame,
      elapsed: sim.time,
      state: game.state,
      score: sim.score,
      best: game.best,
      lives: sim.lives,
      multiplier: sim.multiplier,
      moonLeft: sim.moonLeft,
      seed: sim.seed,
      complete: sim.over,
      player: {
        position: { x: sim.player.x, y: sim.player.y, z: -sim.distance },
        lane: sim.player.lane,
        sliding: sim.player.sliding,
        speed: sim.speed,
      },
      camera: { x: world.camera.position.x, y: world.camera.position.y, z: world.camera.position.z, fov: world.camera.fov },
      renderer: {
        calls: info.render.calls,
        triangles: info.render.triangles,
        geometries: info.memory.geometries,
        textures: info.memory.textures,
      },
      quality: { kind: game.quality.kind, step: game.adaptive.level, samples: game.adaptive.samples, scale: game.adaptive.scale },
      audio: game.audio.inspect(),
      canvas: {
        clientWidth: canvas.clientWidth,
        clientHeight: canvas.clientHeight,
        width: canvas.width,
        height: canvas.height,
        dpr: world.pipeline.renderer.getPixelRatio(),
      },
      fixedStep: FIXED_DT,
    };
  });
}
