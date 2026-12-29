// 게임의 시작점: 화면 상태(시작 → 플레이 → 강화 → … → 결과)와 매 프레임의 순서를 관리합니다.
//
// 주소 옵션
//   ?debug     개발 패널(웨이브 건너뛰기, 무적, 부하 시험, 후처리 끄기, 판정 보기)
//   ?seed=7    같은 등장·강화 순서로 고정
//   ?q=low     화질을 정해 시작(high/low/soft). 정하지 않으면 기기에 맞춰 고릅니다.

import * as THREE from 'three';
import { Sound } from './audio/sound.js';
import { CONFIG } from './config.js';
import { Input } from './input.js';
import { World, createInput } from './sim/world.js';
import { Hud } from './ui/hud.js';
import { Screens } from './ui/screens.js';
import { Touch } from './ui/touch.js';
import { angleDiff, clamp } from './util.js';
import { GameView } from './view/gameview.js';

const FEEL = CONFIG.feel;
const AIM_Y = CONFIG.weapon.muzzleHeight;

// 갑판에 찍는 글자. 웹폰트가 글자 묶음별로 나뉘어 있어서 쓸 글자를 모두 알려 줘야 합니다.
const DECK_FONT = '"Black Han Sans"';
const DECK_TEXT = `정비갑판반응로구역관계자외접근금지북문동남서적0123456789 ${CONFIG.arena.crates.map((c) => c.tag).join('')}`;

const frame = () => new Promise((done) => requestAnimationFrame(done));
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/** WebGL 2가 없으면 오류를 던지고, 있으면 기기에 맞는 화질 이름을 돌려줍니다. */
function pickQuality(coarse) {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) {
    const error = new Error('WebGL 2를 쓸 수 없습니다.');
    error.name = 'WebGLError';
    throw error;
  }
  let gpu = String(gl.getParameter(gl.RENDERER));
  if (/webkit/i.test(gpu)) {
    // Chrome 계열은 실제 이름을 확장으로만 알려 줍니다.
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    if (info) gpu = String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
  }
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  if (/swiftshader|llvmpipe|softpipe|basic render/i.test(gpu)) return 'soft'; // 그래픽 가속이 꺼진 브라우저
  return coarse ? 'low' : 'high';
}

/**
 * HUD가 처음 나타날 때 브라우저가 글자·선 그리기를 준비하느라 화면이 0.1초쯤 멈칫합니다.
 * 불러오는 화면 위에 거의 보이지 않게 몇 프레임 그려서 그 준비를 미리 끝냅니다.
 */
async function primeHud() {
  document.body.classList.add('prime');
  for (let i = 0; i < 4; i++) await frame();
  document.body.classList.remove('prime');
}

/** fail(message): 불러오는 화면 자리에 오류 안내를 띄웁니다(index.html). */
export async function boot(fail) {
  const params = new URLSearchParams(location.search);
  const coarse = matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches;
  const auto = pickQuality(coarse);
  const quality = ['high', 'low', 'soft'].includes(params.get('q')) ? params.get('q') : auto;

  const sound = new Sound();
  await Promise.all([
    sound.prepare(),
    // 글꼴이 늦으면 기다리지 않고 시스템 글꼴로 갑판 글자를 찍습니다.
    Promise.race([document.fonts.load(`80px ${DECK_FONT}`, DECK_TEXT), wait(4000)]).catch(() => {}),
  ]);

  const canvas = document.getElementById('stage');
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    fail('그래픽 장치 연결이 끊겼습니다. 새로고침하면 다시 시작합니다.');
  });
  const fixedSeed = params.has('seed') ? Number(params.get('seed')) || 1 : null;
  const world = new World(fixedSeed ?? 1);
  const view = new GameView(canvas, world, { quality, font: DECK_FONT });
  const game = new Game({ canvas, world, view, sound, fixedSeed });
  await view.warmup();
  await primeHud();

  if (params.has('debug')) {
    const { attachDebug } = await import('./debug.js');
    attachDebug(game);
  }
  await frame();
  game.toTitle();
  if (coarse) game.touch.setActive(true);
  game.loop();
}

class Game {
  constructor({ canvas, world, view, sound, fixedSeed }) {
    this.world = world;
    this.view = view;
    this.sound = sound;
    this.fixedSeed = fixedSeed;
    this.state = 'loading'; // loading | title | play | upgrade | pause | result
    this.resumeTo = 'play';
    this.cmd = createInput();
    this.autopilot = null; // 개발 패널의 자동 조종

    this.hud = new Hud(world);
    this.screens = new Screens({
      start: () => this.start(),
      resume: () => this.resume(),
      restart: () => this.start(),
      pick: (id) => this.pick(id),
      hover: () => sound.play('tick', { gain: 0.6 }),
    });
    this.input = new Input(canvas, {
      playing: () => this.state === 'play',
      key: (code) => this.onKey(code),
      blur: () => this.state === 'play' && !this.autopilot && this.pause(),
      touchMode: (on) => this.touch.setActive(on),
    });
    this.touch = new Touch(canvas, this.input, (on) => {
      document.body.classList.toggle('touch', on);
      this.hud.onLayout?.();
      this.frameTitle();
    });

    sound.listen(world);
    document.addEventListener('visibilitychange', () => sound.setPaused(document.hidden || this.state === 'pause'));
    for (const type of ['pointerdown', 'pointerup', 'keydown', 'touchend']) addEventListener(type, () => sound.unlock(), { passive: true });
    document.getElementById('btn-pause').addEventListener('click', () => this.pause());
    const mute = document.getElementById('btn-mute');
    mute.addEventListener('click', (e) => {
      this.toggleMute();
      if (e.detail) mute.blur(); // 마우스로 누른 뒤 Space(대시)가 이 버튼을 다시 누르지 않게
    });
    this.muteButton = mute;
    this.showMute(sound.muted);

    this.hold = 0; // 남은 히트스톱
    this.sinceHold = 1;
    this.slow = 0; // 남은 슬로모션
    this.endT = 0; // 결과 화면까지 남은 시간
    this.pickT = 0;
    this.picked = null;
    this.lastCause = '';
    this.aimEase = 0;
    this.listen(world);

    this.ray = new THREE.Raycaster();
    this.plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -AIM_Y);
    this.ndc = new THREE.Vector2();
    this.hitPoint = new THREE.Vector3();

    // 화살표가 HUD와 조작 버튼에 가리지 않는 안쪽 여백
    this.hud.onLayout = () => {
      const touch = this.touch.active;
      Object.assign(view.markers.insets, { top: this.hud.topEdge + 22, bottom: touch ? 30 : 40, left: touch ? 24 : 34, right: touch ? 24 : 34 });
    };
    const fit = () => {
      view.resize(Math.max(1, innerWidth), Math.max(1, innerHeight));
      this.hud.onLayout();
      this.frameTitle();
    };
    addEventListener('resize', fit);
    fit();
    this.last = performance.now();
    this.stats = { ms: 16.7 };
  }

  listen(w) {
    w.on('enemyKilled', (e) => {
      if (!e.score || this.sinceHold < FEEL.hitstopGap) return;
      this.hold = FEEL.hitstop;
      this.sinceHold = 0;
    });
    w.on('bossKilled', () => {
      this.hold = 0;
      this.slow = FEEL.bossSlow;
    });
    w.on('playerHit', (e) => (this.lastCause = e.cause));
    w.on('lost', () => (this.endT = CONFIG.flow.resultDelayLose));
    w.on('won', () => (this.endT = CONFIG.flow.resultDelayWin));
    w.on('offer', (e) => {
      this.state = 'upgrade';
      this.screens.showUpgrade(e.choices, w);
    });
  }

  // ── 상태 전환 ──

  toTitle() {
    this.state = 'title';
    this.world.reset(this.fixedSeed ?? 1);
    this.world.player.aim = 0.3;
    this.view.rig.blend = 0;
    this.view.rig.blendTarget = 0;
    this.view.rig.snap(this.world.player);
    this.screens.show('title');
    this.frameTitle();
  }

  /** 시작 화면의 카메라를 글자가 비워 둔 자리에 맞춥니다. */
  frameTitle() {
    this.view.composeTitle(innerWidth / innerHeight, this.screens.titleGap());
  }

  /** 첫 시작과 다시 시작이 같은 길을 씁니다. 웨이브 · 강화 · 체력 · 점수는 world.reset이 모두 되돌립니다. */
  start() {
    const w = this.world;
    const fromTitle = this.state === 'title';
    const aim = w.player.aim;
    this.sound.setPaused(false);
    this.input.release();
    this.hold = this.slow = this.endT = this.pickT = 0;
    this.sinceHold = 1;
    this.picked = null;
    this.lastCause = '';
    w.reset(this.fixedSeed ?? (Math.random() * 2 ** 31) | 0);
    const rig = this.view.rig;
    rig.blendTarget = 1;
    rig.zoomTarget = 0;
    rig.placePlayer(0, 0);
    if (fromTitle) w.player.aim = aim;
    else rig.blend = 1;
    rig.snap(w.player);
    this.aimEase = fromTitle ? 1 : 0;
    this.state = 'play';
    this.screens.show('play');
    w.start();
  }

  pause() {
    if (this.state !== 'play' && this.state !== 'upgrade') return;
    if (this.state === 'upgrade' && this.picked) return;
    this.resumeTo = this.state;
    this.state = 'pause';
    this.input.release();
    this.sound.setPaused(true);
    this.screens.show('pause');
  }

  resume() {
    if (this.state !== 'pause') return;
    this.sound.setPaused(false);
    this.state = this.resumeTo;
    this.screens.show(this.resumeTo);
  }

  pick(id) {
    this.picked = id;
    this.pickT = 0.36; // 고른 카드가 튀어 오르는 동안
  }

  finish() {
    this.state = 'result';
    const rig = this.view.rig;
    rig.zoomTarget = 1;
    // 결과표에 로봇이 가리지 않게 화면을 옮깁니다(가로 화면은 오른쪽, 세로 화면은 위쪽).
    if (innerWidth / innerHeight > 1.15) rig.placePlayer(innerWidth < 1000 ? 0.56 : 0.28, 0);
    else rig.placePlayer(0, 0.66);
    this.screens.showResult(this.world, this.lastCause);
  }

  toggleMute() {
    this.showMute(this.sound.toggleMute());
  }

  showMute(muted) {
    this.muteButton.setAttribute('aria-pressed', muted);
    this.muteButton.setAttribute('aria-label', muted ? '소리 켜기' : '소리 끄기');
  }

  onKey(code) {
    if (code === 'KeyM') this.toggleMute();
    else if (code === 'KeyP' || code === 'Escape') this.state === 'pause' ? this.resume() : this.pause();
    else if (code === 'Enter' || code === 'NumpadEnter') {
      if (!(document.activeElement instanceof HTMLButtonElement)) this.screens.confirm();
    } else if (this.state === 'upgrade') {
      const n = /^(?:Digit|Numpad)([123])$/.exec(code);
      if (n) this.screens.pick(n[1] - 1);
    }
  }

  // ── 매 프레임 ──

  loop() {
    const tick = (now) => {
      requestAnimationFrame(tick);
      const ms = now - this.last;
      this.last = now;
      this.stats.ms += (ms - this.stats.ms) * 0.1;
      if (this.state !== 'pause' && !document.hidden) this.view.stage.adapt(ms, this.state === 'title');
      this.advance(clamp(ms / 1000, 0, 0.1)); // 10fps까지는 느려지지 않고 제 속도로 진행합니다
    };
    this.last = performance.now();
    requestAnimationFrame(tick);
  }

  /** 한 프레임: 입력 → 시뮬레이션 → 소리 · HUD → 화면 */
  advance(dt) {
    const w = this.world;
    if (this.state === 'pause') {
      this.view.render();
      return;
    }

    if (this.state === 'title') {
      this.lookAtPointer(dt);
      this.view.update(dt, dt, dt, { idle: true, aim: 0 });
      this.view.render();
      return;
    }

    if (this.state === 'upgrade' && this.picked) {
      this.pickT -= dt;
      if (this.pickT <= 0) {
        const id = this.picked;
        this.picked = null;
        this.state = 'play';
        this.screens.show('play');
        w.choose(id);
      }
    }

    // 히트스톱: 정해진 시간만큼 시뮬레이션만 멈춥니다. 파티클은 계속 움직여 끊김이 아니라 타격으로 읽힙니다.
    this.sinceHold += dt;
    const held = Math.min(this.hold, dt);
    this.hold -= held;
    let simDt = dt - held;
    let fxDt = dt;
    if (this.slow > 0) {
      // 0.3초 슬로모션. 끝의 0.08초 동안 원래 속도로 돌아옵니다.
      const k = clamp(this.slow / 0.08, 0, 1);
      const scale = 1 + (FEEL.bossSlowScale - 1) * k;
      this.slow -= dt;
      simDt *= scale;
      fxDt *= scale;
    }

    this.readInput(dt);
    if (simDt > 0) w.step(simDt, this.cmd);
    this.sound.update(w);
    this.hud.update(dt);
    this.view.update(simDt, fxDt, dt, { aim: this.state === 'play' ? 1 : 0 });
    this.view.render();

    if (this.endT > 0 && (w.phase === 'lost' || w.phase === 'won')) {
      this.endT -= dt;
      if (this.endT <= 0) this.finish();
    }
  }

  readInput(dt) {
    const w = this.world;
    const cmd = this.cmd;
    if (this.state !== 'play') {
      cmd.mx = cmd.mz = 0;
      cmd.fire = false;
      cmd.dash = false;
      return;
    }
    if (this.autopilot) {
      this.autopilot(w, cmd, dt);
      return;
    }
    this.input.fill(cmd);
    if (this.touch.active) this.touch.aimPoint(w, cmd);
    else {
      const { x, y } = this.input.pointer;
      this.hud.moveReticle(x, y);
      if (this.pointOnDeck(x, y)) {
        cmd.aimX = this.hitPoint.x;
        cmd.aimZ = this.hitPoint.z;
      }
    }
    // 시작 직후 카메라가 날아오는 동안은 상체를 부드럽게 돌려 커서 쪽을 향하게 합니다.
    if (this.aimEase > 0) {
      this.aimEase = Math.max(0, this.aimEase - dt * 1.2);
      const p = w.player;
      const want = Math.atan2(cmd.aimX - p.x, cmd.aimZ - p.z);
      const a = p.aim + angleDiff(p.aim, want) * (1 - Math.exp(-dt * (3 + 24 * (1 - this.aimEase))));
      cmd.aimX = p.x + Math.sin(a) * 6;
      cmd.aimZ = p.z + Math.cos(a) * 6;
    }
  }

  /** 화면 좌표 → 탄이 날아다니는 높이의 바닥면 위 좌표 */
  pointOnDeck(x, y) {
    this.ndc.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2);
    this.ray.setFromCamera(this.ndc, this.view.stage.camera);
    return this.ray.ray.intersectPlane(this.plane, this.hitPoint) !== null;
  }

  /** 시작 화면에서는 로봇이 커서 쪽으로 몸을 살짝 돌립니다. */
  lookAtPointer(dt) {
    const p = this.world.player;
    const x = (this.input.pointer.x / innerWidth) * 2 - 1;
    const want = 0.22 + clamp(x, -1, 1) * 0.55;
    p.aim += angleDiff(p.aim, want) * (1 - Math.exp(-dt * 3));
  }
}
