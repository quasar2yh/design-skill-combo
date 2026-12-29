import type * as THREE from 'three';
import { createBot, pickUpgrade, SKILLS } from '../../tests/sim/bot.ts';
import type { Game } from '../core/game.ts';
import { CFG } from '../sim/config.ts';
import { createRng } from '../sim/rng.ts';
import { BOSS_WAVE, UPGRADE_IDS } from '../sim/sim.ts';
import type { Intent } from '../sim/types.ts';
import { Kind } from '../sim/types.ts';

const STEP = 1 / 60;

/** ?test: 자동 검사용 훅 / ?debug: 기획자용 수치 조절판. 일반 실행에서는 이 파일을 내려받지 않는다 */
export async function installDebug(game: Game, renderer: THREE.WebGLRenderer, params: URLSearchParams): Promise<void> {
  installDiagnostics(game, renderer);
  if (params.has('test')) installHooks(game);
  if (params.has('debug')) await installTuner(game, renderer);
}

function installDiagnostics(game: Game, renderer: THREE.WebGLRenderer): void {
  Object.defineProperty(window, '__THREE_GAME_DIAGNOSTICS__', {
    configurable: true,
    get: () => {
      const { sim } = game;
      const info = renderer.info;
      const canvas = renderer.domElement;
      return {
        frame: game.frames,
        elapsed: sim.run.time,
        score: sim.run.score,
        targetScore: 0,
        complete: sim.phase === 'won',
        state: game.state,
        phase: sim.phase,
        wave: sim.wave + 1,
        enemies: sim.aliveCount(),
        playerBullets: sim.playerBullets.count,
        enemyBullets: sim.enemyBullets.count,
        player: { position: { x: sim.player.x, y: 0, z: sim.player.z }, speed: Math.hypot(sim.player.vx, sim.player.vz), hp: sim.player.hp },
        renderer: {
          calls: info.render.calls,
          triangles: info.render.triangles,
          geometries: info.memory.geometries,
          textures: info.memory.textures,
        },
        canvas: {
          clientWidth: canvas.clientWidth,
          clientHeight: canvas.clientHeight,
          width: canvas.width,
          height: canvas.height,
          dpr: renderer.getPixelRatio(),
          scale: game.resolution.scale,
          quality: game.options.quality.name,
        },
        audio: { ready: game.audio.ready, played: { ...game.audio.played } },
      };
    },
  });
}

/** 봇이 직접 플레이한 상태를 만든다. until이 참이 되거나 시간이 다 되면 멈춘다 */
function simulate(game: Game, seconds: number, until: () => boolean, seed: number, control?: (i: Intent) => void): void {
  const bot = createBot(SKILLS.good, createRng(seed));
  const { sim, world } = game;
  const n = Math.round(seconds / STEP);
  for (let i = 0; i < n; i += 1) {
    if (sim.phase === 'choose') {
      game.ui.screens.cardLock = 0;
      game.choose(0);
    }
    const intent = bot(sim, STEP);
    control?.(intent);
    sim.step(STEP, intent);
    world.stage.blend = 1;
    world.update(sim, STEP, STEP);
    game.ui.update(sim, game.input, (x, y, z, o) => world.stage.project(x, y, z, o), STEP);
    if (until()) break;
  }
}

function begin(game: Game, wave: number): void {
  game.options.startWave = wave;
  game.start();
  game.world.stage.blend = 1;
}

function installHooks(game: Game): void {
  const { sim, world } = game;
  let seed = 42;
  const visibleEnemies = (): number => sim.enemies.filter((e) => e.active && sim.isOnScreen(e.x, e.z, -1)).length;

  const crowd = (wave: number, enough: number, shootFor: number): void => {
    begin(game, wave);
    sim.god = true;
    let shooting = 0;
    simulate(game, 26, () => shooting >= shootFor && sim.playerBullets.count > 1, seed, (i) => {
      if (shooting > 0 || visibleEnemies() >= enough) shooting += STEP;
      else i.fire = false;
    });
    sim.god = false;
  };

  const states: Record<string, () => void> = {
    // 첫 프레임이 돌기 전에 불려도 로봇이 제자리에 서 있도록 몇 프레임을 먼저 흘린다
    title: () => {
      game.toTitle();
      endFrames(game, 0.5);
    },
    // 적이 쌓인 장면을 만들려고 화면에 여러 기가 들어올 때까지는 쏘지 않는다
    'active-play': () => crowd(2, 6, 0.55),
    'late-wave': () => crowd(4, 9, 0.8),
    'sniper-lock': () => {
      begin(game, 1);
      sim.god = true;
      simulate(game, 24, () => sim.enemies.some((e) => e.active && e.locked && e.timer < 0.25), seed, (i) => {
        i.fire = sim.enemies.every((e) => !e.active || e.kind !== Kind.Sniper) && i.fire;
        i.dash = false;
      });
      sim.god = false;
    },
    'boss-barrage': () => {
      begin(game, BOSS_WAVE);
      sim.god = true;
      let volleys = 0;
      simulate(game, 20, () => {
        if (sim.enemyBullets.count > 34) volleys += 1;
        return volleys > 12;
      }, seed);
      sim.god = false;
    },
    'boss-charge': () => {
      begin(game, BOSS_WAVE);
      sim.god = true;
      simulate(game, 20, () => sim.boss.state === 'chargeWarn' && sim.boss.laneLocked, seed);
      sim.god = false;
    },
    'boss-open': () => {
      begin(game, BOSS_WAVE);
      sim.god = true;
      let t = 0;
      simulate(game, 30, () => sim.boss.open && sim.boss.hp < CFG.boss.hp && (t += STEP) > 0.4, seed);
      sim.god = false;
    },
    choose: () => {
      begin(game, 2);
      sim.god = true;
      simulate(game, 60, () => sim.phase === 'choose', seed);
      sim.god = false;
      game.ui.screens.cardLock = 0.01;
    },
    pause: () => {
      states['active-play']();
      game.pause();
    },
    defeat: () => {
      begin(game, 3);
      simulate(game, 60, () => sim.phase === 'dead', seed, (i) => {
        i.moveX = 0;
        i.moveZ = 0;
        i.dash = false;
        i.fire = sim.waves.time < 7 && i.fire;
      });
      endFrames(game, 2.6);
    },
    victory: () => {
      begin(game, BOSS_WAVE);
      sim.god = true;
      simulate(game, 90, () => sim.phase === 'won', seed);
      sim.god = false;
      endFrames(game, 5);
    },
    stress: () => {
      begin(game, 4);
      sim.god = true;
      fillStress(game);
      for (let i = 0; i < 30; i += 1) {
        fillStress(game);
        world.stage.blend = 1;
        game.frame(STEP);
      }
    },
  };

  const hooks = {
    seed: (value: number) => {
      seed = value;
      game.options.seed = value;
    },
    setState: (name: string) => {
      const apply = states[name];
      if (!apply) throw new Error(`알 수 없는 상태: ${name}`);
      apply();
      game.world.render(0);
      return { state: name };
    },
    setPausedForScreenshot: (paused: boolean) => {
      game.frozen = paused;
    },
    setReducedMotion: (on: boolean) => game.setReducedMotion(on),
    hideDebugUi: (hidden: boolean) => {
      document.querySelectorAll<HTMLElement>('.lil-gui.root').forEach((n) => {
        n.style.display = hidden ? 'none' : '';
      });
    },
    states: Object.keys(states),
    fillStress: () => fillStress(game),
    /** 실제 키보드·마우스 입력으로 완주하는 검사에서 "어디를 누를지"만 봇에게 묻는다 */
    bot: (skill: string, botSeed: number) => createBot(SKILLS[skill] ?? SKILLS.good, createRng(botSeed)),
    pickUpgrade: (random: () => number) => pickUpgrade(sim, random),
    game,
  };
  (window as unknown as Record<string, unknown>).__THREE_GAME_TEST_HOOKS__ = hooks;
}

/** 결과 화면이 뜰 때까지 실제 프레임 함수를 돌린다 */
function endFrames(game: Game, seconds: number): void {
  for (let i = 0; i < seconds / STEP; i += 1) game.frame(STEP);
}

/** 성능 예산 장면: 적 60기, 내 탄 150발, 적 탄 150발을 유지한다 */
function fillStress(game: Game): void {
  const { sim } = game;
  const rng = createRng(Math.floor(sim.run.time * 60) + 5);
  sim.player.hp = CFG.player.hp;
  for (let n = sim.aliveCount(); n < 60; n += 1) {
    const a = rng() * Math.PI * 2;
    const r = 7 + rng() * 9;
    const e = sim.spawnEnemy(([Kind.Rusher, Kind.Sniper, Kind.Splitter, Kind.Mini] as const)[n % 4], Math.cos(a) * r, Math.sin(a) * r);
    if (e) e.hp = 40;
  }
  const { x, z } = sim.player;
  while (sim.playerBullets.count < 150) {
    const a = rng() * Math.PI * 2;
    const r = 1 + rng() * 9;
    sim.playerBullets.spawn(x + Math.cos(a) * r, z + Math.sin(a) * r, Math.cos(a) * 14, Math.sin(a) * 14, 0.16, 0, rng());
  }
  while (sim.enemyBullets.count < 150) {
    const a = rng() * Math.PI * 2;
    const r = 3 + rng() * 9;
    sim.enemyBullets.spawn(x + Math.cos(a) * r, z + Math.sin(a) * r, Math.cos(a) * 5, Math.sin(a) * 5, 0.24, 1, rng());
  }
}

async function installTuner(game: Game, renderer: THREE.WebGLRenderer): Promise<void> {
  const { default: GUI } = await import('lil-gui');
  const gui = new GUI({ title: '수치 조절', width: 300 });
  gui.domElement.style.zIndex = '5';
  const { sim } = game;

  const run = gui.addFolder('진행');
  run.add({ wave: 1 }, 'wave', 1, BOSS_WAVE + 1, 1).name('시작 웨이브 (6 = 보스)').onChange((v: number) => {
    game.options.startWave = v - 1;
  });
  run.add({ go: () => game.start() }, 'go').name('이 웨이브부터 새로 시작');
  run.add(sim, 'god').name('무적').listen();
  for (const id of UPGRADE_IDS) run.add({ give: () => sim.applyUpgrade(id) }, 'give').name(`강화 주기: ${id}`);

  const player = gui.addFolder('로봇 (다음 판부터)').close();
  player.add(CFG.player, 'speed', 3, 12, 0.1).name('속도 m/s');
  player.add(CFG.player, 'accelTime', 0.02, 0.4, 0.01).name('가속 시간 초');
  player.add(CFG.player, 'fireRate', 2, 20, 0.5).name('연사 발/초');
  player.add(CFG.player, 'bulletSpeed', 12, 60, 1).name('탄속 m/s');
  player.add(CFG.player, 'spreadDeg', 0, 10, 0.1).name('퍼짐 ±도');
  player.add(CFG.player, 'dashDistance', 2, 12, 0.1).name('대시 거리 m');
  player.add(CFG.player, 'dashTime', 0.05, 0.4, 0.01).name('대시 시간 초');
  player.add(CFG.player, 'dashCooldown', 0.5, 5, 0.1).name('대시 재사용 초');

  const enemies = gui.addFolder('적').close();
  for (const [key, label] of [['rusher', '돌진'], ['sniper', '저격'], ['splitter', '분열'], ['mini', '작은 드론']] as const) {
    enemies.add(CFG[key], 'hp', 1, 20, 1).name(`${label} 체력`);
    enemies.add(CFG[key], 'speed', 1, 12, 0.1).name(`${label} 속도`);
  }
  enemies.add(CFG.sniper, 'aimTime', 0.5, 2.5, 0.05).name('저격 예고 초');
  enemies.add(CFG.boss, 'hp', 20, 400, 5).name('보스 체력');
  enemies.add(CFG.boss, 'armoredDamage', 0, 1, 0.05).name('장갑 닫힘 피해 비율');

  const feel = gui.addFolder('손맛').close();
  feel.add(CFG.feel, 'hitFlash', 0, 0.2, 0.01).name('명중 번쩍임 초');
  feel.add(CFG.feel, 'killHitstop', 0, 0.15, 0.005).name('히트스톱 초');
  feel.add(CFG.feel, 'shakeHurt', 0, 1, 0.01).name('흔들림: 피격');
  feel.add(CFG.feel, 'shakeKill', 0, 1, 0.01).name('흔들림: 처치');
  feel.add(CFG.camera, 'lead', 0, 6, 0.1).name('카메라 앞서 보기 m');
  feel.add(CFG.camera, 'followTau', 0.01, 0.6, 0.01).name('카메라 따라오기 초');

  const view = gui.addFolder('화면').close();
  view.add(game.world.pipeline, 'bloom', 0, 1.5, 0.01).name('빛 번짐');
  view.add(game.world.pipeline, 'exposure', 0.4, 2, 0.01).name('노출');
  view.add({ info: () => console.info({ ...renderer.info.render, ...renderer.info.memory }) }, 'info').name('렌더 통계를 콘솔에');
}
