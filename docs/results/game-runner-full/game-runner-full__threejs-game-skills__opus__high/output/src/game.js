// 게임 통합: 상태 기계(title → playing ⇄ paused → dying → gameover → playing), 고정 순서 업데이트, 렌더링, 테스트 훅.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { CONFIG, laneX, speedAtDistance } from './config.js';
import { PatternGenerator, PLAYER_BOX, validateRow, validateGap } from './patterns.js';
import { World } from './world.js';
import { Obstacles } from './obstacles.js';
import { Fireflies, MoonPower } from './pickups.js';
import { Particles } from './particles.js';
import { Fox } from './fox.js';
import { Input } from './input.js';
import { Audio } from './audio.js';
import { Hud } from './hud.js';

const BEST_KEY = 'moonfox.best';
const GRAVITY = (8 * CONFIG.jumpHeight) / (CONFIG.jumpTime * CONFIG.jumpTime); // 35.6 m/s²
const JUMP_V = (4 * CONFIG.jumpHeight) / CONFIG.jumpTime; // 10.7 m/s
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const noise = (t, s) => {
  const x = Math.sin(t * 12.9898 + s * 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
};

const COL_FIREFLY = new THREE.Color(CONFIG.palette.firefly).multiplyScalar(2.4);
const COL_MOON = new THREE.Color(CONFIG.palette.moon).multiplyScalar(1.6);
const COL_DUST = new THREE.Color(0x8a7b66);
const COL_DUST2 = new THREE.Color(0x5c5246);
const COL_HIT = new THREE.Color(1.6, 0.35, 0.2);
const COL_MOSS = new THREE.Color(0x5f9a52);

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    const params = new URLSearchParams(location.search);
    this.seed = Number(params.get('seed')) || (Date.now() % 100000) + 1;

    // ---------- 렌더러 ----------
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(this.pixelRatio);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.info.autoReset = false;
    this.renderer = renderer;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(CONFIG.fovMin, 1, 0.1, 600);
    this.camera.position.set(0, CONFIG.camHeight, CONFIG.camBack);
    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);

    this.world = new World(this.scene, this.worldGroup, renderer);
    this.obstacles = new Obstacles(this.worldGroup);
    this.fireflies = new Fireflies(this.worldGroup);
    this.power = new MoonPower(this.worldGroup);
    this.sparks = new Particles(this.worldGroup, 500, { additive: true });
    this.dust = new Particles(this.worldGroup, 220, { additive: false });
    this.fox = new Fox(this.scene);

    // ---------- 후처리: HDR 블룸(반딧불, 꼬리, 달, 가호) ----------
    const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    this.composer = new EffectComposer(renderer, rt);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.7, 0.55, 0.85);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());

    // ---------- 입력/오디오/HUD ----------
    this.input = new Input(canvas);
    this.audio = new Audio();
    this.hud = new Hud();
    this.hud.setMuted(this.audio.muted);
    const unlock = () => this.audio.unlock();
    window.addEventListener('keydown', unlock);
    window.addEventListener('pointerdown', unlock);

    this.best = this.loadBest();
    this.hud.setBest(this.best);
    this.generator = new PatternGenerator(this.seed);

    this.bindUi();
    window.addEventListener('resize', () => this.resize());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.state === 'playing') this.setPaused(true);
    });
    window.addEventListener('blur', () => {
      if (this.state === 'playing') this.setPaused(true);
    });
    window.addEventListener('pagehide', () => this.saveBest());

    this.frame = 0;
    this.time = 0;
    this.fpsAvg = 60;
    this.screenshotFrozen = false;
    this.god = false;
    this.camX = 0;
    this.camY = CONFIG.camHeight;
    this.fov = CONFIG.fovMin;
    this.fovPunch = 0;
    this.shakeT = 0;
    this.hitstopT = 0;
    this.stats = { runtimeViolations: 0, rowsSpawned: 0, restarts: 0 };

    this.state = 'title';
    this.resetRun();
    this.hud.showScreen('title');
    this.resize();
    this.installHooks();

    this.last = performance.now();
    renderer.setAnimationLoop(() => this.tick());
  }

  // =================================================================
  // 상태 전환
  // =================================================================
  resetRun() {
    this.run = {
      dist: 0,
      time: 0,
      speed: CONFIG.startSpeed,
      lives: CONFIG.lives,
      invuln: 0,
      power: 0,
      powerWarnTick: 0,
      fireflyScore: 0,
      fireflies: 0,
      streak: 0,
      comboLeft: 0,
      mult: 1,
      maxMult: 1,
      hits: 0,
      newRecord: false,
      bestAtStart: this.best,
      speedStep: 0,
      dyingT: 0,
      tailEmit: 0,
    };
    this.player = {
      lane: 1,
      x: 0,
      fromX: 0,
      toX: 0,
      laneT: 1,
      laneVel: 0,
      y: 0,
      vy: 0,
      airborne: false,
      gravMul: 1,
      sliding: false,
      slideT: 0,
      slideAfterLand: false,
      jumpBuffer: 0,
    };
    this.prevSpawnedRow = null;
    this.generator.reset(this.seed);
    this.obstacles.reset();
    this.fireflies.reset();
    this.power.hide();
    this.sparks.clear();
    this.dust.clear();
    this.fox.reset();
    this.world.reset();
    this.worldGroup.position.z = 0;
    this.hitstopT = 0;
    this.shakeT = 0;
    this.fovPunch = 0;
    this.camX = 0;
    this.hud.resetRun();
    this.input.clear();
  }

  startRun(force = false) {
    if (this.state === 'playing' && !force) return;
    if (this.state === 'gameover' || this.state === 'paused') this.stats.restarts++;
    // 매 판 새 시드(테스트에서 시드를 고정했다면 그대로)
    if (!this.fixedSeed) this.seed = (this.seed * 1103515245 + 12345) % 2147483647 || 1;
    this.resetRun();
    this.state = 'playing';
    this.hud.showScreen('playing');
    this.audio.click();
    this.audio.setAmbienceLevel(1);
    this.hud.toast('달려라, 여우야!', '반딧불을 모아 숲을 밝혀요', true);
  }

  setPaused(p) {
    if (p && this.state === 'playing') {
      this.state = 'paused';
      this.hud.showScreen('paused');
      this.audio.setAmbienceLevel(0.35);
    } else if (!p && this.state === 'paused') {
      this.state = 'playing';
      this.hud.showScreen('playing');
      this.audio.setAmbienceLevel(1);
      this.last = performance.now();
    }
  }

  gameOver() {
    this.state = 'gameover';
    this.overLockT = 0.6; // 실수로 바로 재시작되지 않게
    const score = this.score;
    const newRecord = score > this.run.bestAtStart && score > 0;
    if (score > this.best) {
      this.best = score;
      this.saveBest();
    }
    this.hud.setBest(this.best);
    this.hud.showGameOver({
      score,
      best: this.best,
      newRecord,
      dist: this.run.dist,
      fireflies: this.run.fireflies,
      maxMult: this.run.maxMult,
      time: this.run.time,
    });
    this.audio.setAmbienceLevel(0.5);
  }

  get score() {
    return Math.floor(this.run.dist * CONFIG.pointsPerMeter) + this.run.fireflyScore;
  }

  loadBest() {
    try {
      return Math.max(0, parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0);
    } catch {
      return 0;
    }
  }
  saveBest() {
    try {
      localStorage.setItem(BEST_KEY, String(this.best));
    } catch {
      /* 저장 불가 환경 */
    }
  }

  bindUi() {
    const on = (id, fn) =>
      document.getElementById(id).addEventListener('click', (e) => {
        e.stopPropagation();
        this.audio.unlock();
        fn();
      });
    on('btn-start', () => this.startRun());
    on('btn-retry', () => {
      if (this.overLockT <= 0) this.startRun();
    });
    on('btn-resume', () => this.setPaused(false));
    on('btn-restart-pause', () => this.startRun());
    on('btn-pause', () => (this.state === 'playing' ? this.setPaused(true) : this.setPaused(false)));
    on('btn-mute', () => this.toggleMute());
    // 시작 화면은 아무 곳이나 클릭해도 시작
    document.getElementById('screen-title').addEventListener('click', () => {
      this.audio.unlock();
      this.startRun();
    });
  }

  toggleMute() {
    const m = this.audio.toggleMute();
    this.hud.setMuted(m);
  }

  // =================================================================
  // 입력 처리
  // =================================================================
  handleIntents() {
    for (const intent of this.input.drain()) {
      if (intent === 'mute') {
        this.toggleMute();
        continue;
      }
      switch (this.state) {
        case 'title':
          if (intent === 'space' || intent === 'confirm' || intent === 'tap') this.startRun();
          break;
        case 'playing':
          if (intent === 'pause') this.setPaused(true);
          else this.playerAction(intent);
          break;
        case 'paused':
          if (intent === 'pause' || intent === 'confirm') this.setPaused(false);
          else if (intent === 'restart') this.startRun();
          break;
        case 'gameover':
          if (this.overLockT <= 0 && (intent === 'restart' || intent === 'space' || intent === 'confirm')) this.startRun();
          break;
        default:
          break;
      }
    }
  }

  playerAction(intent) {
    const p = this.player;
    if (intent === 'left' || intent === 'right') {
      const lane = THREE.MathUtils.clamp(p.lane + (intent === 'left' ? -1 : 1), 0, CONFIG.lanes - 1);
      if (lane !== p.lane) {
        p.lane = lane;
        p.fromX = p.x;
        p.toX = laneX(lane);
        p.laneT = 0;
        this.audio.lane();
      }
    } else if (intent === 'jump') {
      if (!p.airborne) this.doJump();
      else p.jumpBuffer = CONFIG.jumpBuffer; // 착지 전 120ms 안이면 착지 순간 점프
    } else if (intent === 'slide') {
      if (p.airborne) {
        // 빠르게 내려온 뒤 슬라이드
        p.vy = Math.min(p.vy, -CONFIG.fastFallSpeed);
        p.gravMul = CONFIG.fastFallGravityMul;
        p.slideAfterLand = true;
        p.jumpBuffer = 0;
      } else this.startSlide();
    }
  }

  doJump() {
    const p = this.player;
    p.airborne = true;
    p.vy = JUMP_V;
    p.gravMul = 1;
    p.sliding = false;
    p.slideT = 0;
    p.jumpBuffer = 0;
    p.slideAfterLand = false;
    this.fox.onJump();
    this.audio.jump();
    this.emitDust(5, 0.6);
  }

  startSlide() {
    const p = this.player;
    p.sliding = true;
    p.slideT = CONFIG.slideTime;
    this.audio.slide();
    this.emitDust(8, 0.9);
  }

  // =================================================================
  // 프레임
  // =================================================================
  tick() {
    const now = performance.now();
    const realDt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    if (realDt > 0) this.fpsAvg += (1 / realDt - this.fpsAvg) * 0.05;
    if (!this.screenshotFrozen) this.step(realDt);
    this.render();
    this.publishDiagnostics();
  }

  /** 고정 순서 업데이트. realDt: 실제 경과, 게임플레이는 히트스톱/슬로모션이 적용된 gdt를 쓴다. */
  step(realDt) {
    this.frame++;
    this.time += realDt;
    this.handleIntents();
    if (this.overLockT > 0) this.overLockT -= realDt;

    let gdt = 0;
    const run = this.run;
    if (this.state === 'playing' || this.state === 'dying') {
      if (this.hitstopT > 0) {
        this.hitstopT -= realDt; // 히트스톱은 실제 시간으로 감소
        gdt = 0;
      } else gdt = this.state === 'dying' ? realDt * 0.3 : realDt;
    } else if (this.state === 'title') {
      // 시작 화면: 장애물 없이 천천히 달리는 장면
      run.dist += 5 * realDt;
    }

    let moveDelta = 0;
    if (gdt > 0) {
      const steps = Math.max(1, Math.ceil((gdt * run.speed) / 0.25));
      const h = gdt / steps;
      for (let i = 0; i < steps; i++) {
        const before = run.dist;
        this.updatePlayer(h);
        run.speed = speedAtDistance(run.dist);
        run.dist += run.speed * h;
        run.time += h;
        moveDelta += run.dist - before;
        if (this.state === 'playing') {
          this.checkCollisions();
          this.checkPickups();
        }
      }
      this.updateTimers(gdt);
      if (this.state === 'dying') {
        run.dyingT += realDt;
        if (run.dyingT > 1.0) this.gameOver();
      }
    } else if (this.state === 'title') moveDelta = 5 * realDt;

    // 스폰/회수
    if (this.state === 'playing' || this.state === 'dying') this.spawnAhead();
    this.obstacles.update(run.dist);
    this.worldGroup.position.z = run.dist;

    // 시각 갱신
    const animDt = this.state === 'paused' || this.state === 'gameover' ? 0 : gdt || (this.state === 'title' ? realDt : 0);
    this.world.update(run.dist, moveDelta, this.time, this.camera);
    this.fireflies.update(run.dist, this.time);
    this.power.update(run.dist, this.time);
    this.sparks.update(animDt);
    this.dust.update(animDt);

    const p = this.player;
    const invulnBlink = run.invuln > 0 && Math.floor(run.invuln * 14) % 2 === 1;
    const powerBlink = run.power > 0 && run.power <= CONFIG.powerWarn && Math.floor(run.power * 10) % 2 === 1;
    this.fox.update(animDt, this.state === 'paused' ? 0 : realDt, this.time, {
      x: p.x,
      y: p.y,
      vy: p.vy,
      speed: this.state === 'title' ? 5 : run.speed,
      airborne: p.airborne,
      sliding: p.sliding,
      laneVel: p.laneVel,
      running: this.state !== 'gameover',
      blinkHidden: invulnBlink,
      power: run.power > 0,
      powerBlinkHidden: powerBlink,
    });

    // 꼬리에서 흩날리는 달빛 가루
    if (animDt > 0) {
      run.tailEmit -= animDt;
      if (run.tailEmit <= 0) {
        run.tailEmit = 0.07;
        const tip = this.fox.getTailTip(this._tmp || (this._tmp = new THREE.Vector3()));
        this.sparks.emit({
          x: tip.x + (Math.random() - 0.5) * 0.15,
          y: tip.y + (Math.random() - 0.5) * 0.1,
          z: tip.z - run.dist,
          vx: (Math.random() - 0.5) * 0.4,
          vy: 0.3 + Math.random() * 0.4,
          vz: 0,
          life: 0.5 + Math.random() * 0.3,
          size: 0.06 + Math.random() * 0.05,
          color: COL_MOON,
          drag: 1,
        });
      }
    }

    this.updateCamera(realDt);
    this.hud.update({
      score: this.score,
      best: this.best,
      newRecord: run.newRecord,
      lives: run.lives,
      mult: run.mult,
      streak: run.streak,
      comboLeft: run.comboLeft,
      power: run.power,
      speed: run.speed,
      dist: run.dist,
    });
    // 화면 가장자리 붉은 번쩍임
    this.hud.hitFlash(Math.max(0, this.fox.flash / CONFIG.hitFlashTime) * 0.9);
  }

  updatePlayer(h) {
    const p = this.player;
    const prevX = p.x;
    if (p.laneT < 1) {
      p.laneT = Math.min(1, p.laneT + h / CONFIG.laneChangeTime);
      p.x = p.fromX + (p.toX - p.fromX) * easeOutCubic(p.laneT);
    }
    p.laneVel = (p.x - prevX) / h;

    if (p.jumpBuffer > 0) p.jumpBuffer -= h;
    if (p.airborne) {
      p.vy -= GRAVITY * p.gravMul * h;
      p.y += p.vy * h;
      if (p.y <= 0) {
        const impact = Math.min(1.3, Math.abs(p.vy) / JUMP_V);
        p.y = 0;
        p.vy = 0;
        p.airborne = false;
        p.gravMul = 1;
        this.fox.onLand(impact);
        this.emitDust(12, 1);
        this.audio.land();
        if (p.slideAfterLand) {
          p.slideAfterLand = false;
          this.startSlide();
        } else if (p.jumpBuffer > 0) {
          this.doJump(); // 입력 버퍼 실행
        }
      }
    }
    if (p.sliding) {
      p.slideT -= h;
      if (p.slideT <= 0) {
        p.sliding = false;
        p.slideT = 0;
      }
    }
  }

  playerHeight() {
    return this.player.sliding && !this.player.airborne ? PLAYER_BOX.slideHeight : PLAYER_BOX.standHeight;
  }

  checkCollisions() {
    const p = this.player;
    const d = this.run.dist;
    const top = p.y + this.playerHeight();
    for (const ob of this.obstacles.active) {
      if (ob.d - ob.halfD > d + PLAYER_BOX.halfD) break;
      if (ob.hit || ob.d + ob.halfD < d - PLAYER_BOX.halfD) continue;
      if (Math.abs(p.x - ob.x) >= ob.halfX + PLAYER_BOX.halfX) continue;
      if (p.y >= ob.maxY || top <= ob.minY) continue;
      ob.hit = true;
      this.onObstacleContact(ob);
      if (this.state !== 'playing') return;
    }
  }

  onObstacleContact(ob) {
    const run = this.run;
    const local = { x: this.player.x, y: this.player.y + 0.6, z: -run.dist - 0.5 };
    if (run.power > 0 || this.god) {
      // 가호 중엔 달빛이 장애물을 스치며 튕겨낸다
      for (let i = 0; i < 14; i++) this.sparks.emit(burst(local, COL_MOON, 4, 0.5, 0.14));
      if (run.power > 0) this.audio.powerWarn();
      return;
    }
    if (run.invuln > 0) return;
    run.lives--;
    run.hits++;
    run.invuln = CONFIG.hitInvuln;
    run.streak = 0;
    run.comboLeft = 0;
    run.mult = 1;
    this.hitstopT = CONFIG.hitstop;
    this.shakeT = CONFIG.shakeTime;
    this.fox.onHit();
    this.audio.hit();
    for (let i = 0; i < 18; i++) this.sparks.emit(burst(local, COL_HIT, 5, 0.45, 0.16));
    for (let i = 0; i < 10; i++) this.dust.emit(burst(local, ob.type === 'rock' || ob.type === 'branch' ? COL_MOSS : COL_DUST, 3.5, 0.6, 0.35, 6));
    if (run.lives <= 0) {
      this.state = 'dying';
      run.dyingT = 0;
      this.audio.gameOver();
      this.hud.toast('빛이 흐려져요…');
    }
  }

  checkPickups() {
    const p = this.player;
    const run = this.run;
    const top = p.y + this.playerHeight();
    for (let i = this.fireflies.activeList.length - 1; i >= 0; i--) {
      const f = this.fireflies.activeList[i];
      if (Math.abs(f.d - run.dist) > 0.8) continue;
      if (Math.abs(f.x - p.x) > 0.85) continue;
      if (f.y < p.y - 0.45 || f.y > top + 0.5) continue;
      this.collectFirefly(f);
    }
    const pw = this.power;
    if (pw.active && Math.abs(pw.d - run.dist) < 1.0 && Math.abs(laneX(pw.lane) - p.x) < 1.0 && pw.y > p.y - 0.6 && pw.y < top + 0.8) {
      pw.hide();
      run.power = CONFIG.powerDuration;
      run.powerWarnTick = 0;
      this.fovPunch = 5;
      this.audio.power();
      this.hud.toast('달의 가호!', '5초 동안 무적', false);
      const at = { x: p.x, y: p.y + 0.7, z: -run.dist };
      for (let i = 0; i < 40; i++) this.sparks.emit(burst(at, COL_MOON, 6, 0.7, 0.18));
    }
  }

  collectFirefly(f) {
    const run = this.run;
    run.streak = run.comboLeft > 0 ? run.streak + 1 : 1;
    run.mult = Math.min(CONFIG.comboMaxMult, run.streak);
    run.maxMult = Math.max(run.maxMult, run.mult);
    run.comboLeft = CONFIG.comboWindow;
    run.fireflyScore += CONFIG.fireflyPoints * run.mult;
    run.fireflies++;
    this.audio.collect(run.streak - 1, run.mult);
    this.hud.bumpScore();
    const at = { x: f.x, y: f.y, z: -f.d };
    for (let i = 0; i < 9 + run.mult * 3; i++) {
      const o = burst(at, COL_FIREFLY, 2.6, 0.45, 0.12);
      o.vz -= run.speed * 0.55; // 여우를 따라 잠깐 흩날림
      this.sparks.emit(o);
    }
    this.fireflies.release(f);
  }

  updateTimers(dt) {
    const run = this.run;
    if (run.invuln > 0) run.invuln = Math.max(0, run.invuln - dt);
    if (run.comboLeft > 0) {
      run.comboLeft -= dt;
      if (run.comboLeft <= 0) {
        run.comboLeft = 0;
        run.streak = 0;
        run.mult = 1;
      }
    }
    if (run.power > 0) {
      const before = run.power;
      run.power = Math.max(0, run.power - dt);
      if (run.power <= CONFIG.powerWarn) {
        run.powerWarnTick -= dt;
        if (run.powerWarnTick <= 0) {
          run.powerWarnTick = 0.25;
          this.audio.powerWarn();
        }
      }
      if (before > 0 && run.power === 0) this.audio.powerEnd();
    }
    // 30초마다 속도 상승 알림
    const stepN = Math.floor(run.time / CONFIG.speedGrowthPeriod);
    if (stepN > run.speedStep) {
      run.speedStep = stepN;
      if (this.state === 'playing') {
        const maxed = run.speed >= CONFIG.maxSpeed - 0.01;
        this.hud.toast(maxed ? '최고 속도!' : '속도가 빨라져요', `${run.speed.toFixed(1)} m/s`);
        this.audio.speedUp();
      }
    }
    if (!run.newRecord && run.bestAtStart > 0 && this.score > run.bestAtStart) {
      run.newRecord = true;
      this.hud.toast('새 기록!', '지금부터는 모두 신기록', true);
    }
    if (this.fovPunch > 0) this.fovPunch = Math.max(0, this.fovPunch - dt * 6);
  }

  spawnAhead() {
    const run = this.run;
    let guard = 0;
    while ((this.generator.lastRow ? this.generator.lastRow.d : 0) < run.dist + CONFIG.spawnAhead && guard++ < 20) {
      const ev = this.generator.next();
      // 런타임에서도 독립 검증(테스트/진단용 카운터)
      if (validateRow(ev.row) || validateGap(this.prevSpawnedRow, ev.row)) this.stats.runtimeViolations++;
      this.prevSpawnedRow = ev.row;
      this.stats.rowsSpawned++;
      this.obstacles.spawnRow(ev.row);
      for (const f of ev.fireflies) this.fireflies.spawn(f);
      if (ev.power) this.power.spawn(ev.power);
    }
  }

  emitDust(n, strength) {
    const p = this.player;
    const z = -this.run.dist;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.6 + Math.random() * 1.4) * strength;
      this.dust.emit({
        x: p.x + Math.cos(a) * 0.25,
        y: 0.06,
        z: z + Math.sin(a) * 0.3,
        vx: Math.cos(a) * sp,
        vy: 0.4 + Math.random() * 0.8 * strength,
        vz: Math.sin(a) * sp * 0.6,
        life: 0.45 + Math.random() * 0.35,
        size: 0.28 + Math.random() * 0.25,
        color: Math.random() < 0.5 ? COL_DUST : COL_DUST2,
        drag: 3.5,
        gravity: 1.2,
        grow: 1.4,
      });
    }
  }

  // =================================================================
  // 카메라
  // =================================================================
  updateCamera(dt) {
    const cam = this.camera;
    const p = this.player;
    // 차선 이동은 감쇠로 살짝 늦게 따라감
    this.camX += (p.x - this.camX) * (1 - Math.exp(-CONFIG.camLaneDamping * dt));
    this.camY += (CONFIG.camHeight + p.y * 0.35 - this.camY) * (1 - Math.exp(-6 * dt));
    const speedK = THREE.MathUtils.clamp((this.run.speed - CONFIG.startSpeed) / (CONFIG.maxSpeed - CONFIG.startSpeed), 0, 1);
    const targetFov = CONFIG.fovMin + (CONFIG.fovMax - CONFIG.fovMin) * speedK + this.fovPunch + 14 * this.portraitK;
    this.fov += (targetFov - this.fov) * (1 - Math.exp(-4 * dt));
    if (Math.abs(cam.fov - this.fov) > 0.01) {
      cam.fov = this.fov;
      cam.updateProjectionMatrix();
    }
    cam.position.set(this.camX * 0.85, this.camY + 1.4 * this.portraitK, CONFIG.camBack + 3.2 * this.portraitK);
    cam.lookAt(this.camX * 0.9, 1.0 + p.y * 0.2, -CONFIG.camLookAhead);
    if (this.shakeT > 0) {
      this.shakeT = Math.max(0, this.shakeT - dt);
      const k = this.shakeT / CONFIG.shakeTime;
      const amp = CONFIG.shakeAmp * k * k;
      const t = this.time * 38;
      cam.position.x += amp * noise(t, 1);
      cam.position.y += amp * noise(t, 2);
      cam.rotation.z += amp * 0.25 * noise(t, 3);
    }
  }

  // =================================================================
  // 렌더/리사이즈
  // =================================================================
  resize() {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(this.pixelRatio);
    this.composer.setSize(w, h);
    this.camera.aspect = w / h;
    // 세로 화면에서는 세 차선이 다 보이도록 시야를 약간 넓힘
    this.camera.updateProjectionMatrix();
    this.viewH = h;
    // 세로(좁은) 화면 보정: 데스크톱(가로)에서는 0 → 사양 그대로, 휴대폰 세로에서만 카메라를 뒤·위로 빼고 시야를 넓힘
    this.portraitK = THREE.MathUtils.clamp((1.25 - w / h) / 0.8, 0, 1);
    const startBtn = document.getElementById("btn-start");
    if (startBtn && window.matchMedia("(pointer: coarse)").matches) startBtn.textContent = "화면을 탭해서 시작";
  }

  render() {
    const scale = (this.viewH * this.pixelRatio) / (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov) / 2));
    this.world.setPointScale(scale);
    this.fireflies.setPointScale(scale);
    this.sparks.setPointScale(scale);
    this.dust.setPointScale(scale);
    this.renderer.info.reset();
    this.composer.render();
  }

  publishDiagnostics() {
    const info = this.renderer.info;
    const run = this.run;
    const p = this.player;
    window.__THREE_GAME_DIAGNOSTICS__ = {
      frame: this.frame,
      state: this.state,
      seed: this.seed,
      score: this.score,
      best: this.best,
      lives: run.lives,
      hits: run.hits,
      dist: +run.dist.toFixed(2),
      speed: +run.speed.toFixed(2),
      time: +run.time.toFixed(2),
      fireflies: run.fireflies,
      mult: run.mult,
      power: +run.power.toFixed(2),
      invuln: +run.invuln.toFixed(2),
      complete: false,
      failed: this.state === 'gameover',
      player: { lane: p.lane, x: +p.x.toFixed(3), y: +p.y.toFixed(3), airborne: p.airborne, sliding: p.sliding, position: [p.x, p.y, -run.dist] },
      fps: +this.fpsAvg.toFixed(1),
      renderer: {
        calls: info.render.calls,
        triangles: info.render.triangles,
        geometries: info.memory.geometries,
        textures: info.memory.textures,
      },
      fairness: {
        runtimeViolations: this.stats.runtimeViolations,
        generatorFallbacks: this.generator.stats.violations,
        rowsSpawned: this.stats.rowsSpawned,
        minReaction: Number.isFinite(this.generator.stats.minReaction) ? +this.generator.stats.minReaction.toFixed(3) : null,
      },
      pools: {
        obstaclesActive: this.obstacles.count,
        firefliesActive: this.fireflies.activeList.length,
        logInUse: this.obstacles.pools.log.inUse,
        rockInUse: this.obstacles.pools.rock.inUse,
        branchInUse: this.obstacles.pools.branch.inUse,
        logWideInUse: this.obstacles.pools.logWide.inUse,
      },
      restarts: this.stats.restarts,
      audio: { state: this.audio.ctx ? this.audio.ctx.state : "locked", muted: this.audio.muted },
    };
  }

  /** 봇/테스트용: 앞쪽 장애물 줄 */
  upcomingRows(n = 4) {
    const d = this.run.dist;
    return this.obstacles.rows.filter((r) => r.d + 1 > d).slice(0, n).map((r) => ({ d: r.d, lanes: r.lanes, wide: r.wide }));
  }

  // =================================================================
  // 테스트 훅(검사 도구 계약: seed / setState / setPausedForScreenshot)
  // =================================================================
  installHooks() {
    const game = this;
    const simulate = (seconds) => {
      const dt = 1 / 60;
      for (let t = 0; t < seconds; t += dt) game.step(dt);
    };
    window.__THREE_GAME_TEST_HOOKS__ = {
      seed(n) {
        game.seed = Number(n) || 1;
        game.fixedSeed = true;
        game.generator.reset(game.seed);
        return { seed: game.seed };
      },
      setPausedForScreenshot(paused) {
        game.screenshotFrozen = !!paused;
        game.last = performance.now();
        return { paused: game.screenshotFrozen };
      },
      async setState(name) {
        game.screenshotFrozen = false;
        game.god = false;
        if (name === 'title') {
          game.state = 'gameover';
          game.resetRun();
          game.state = 'title';
          game.hud.showScreen('title');
        } else if (name === 'active-play' || name === 'late-game' || name === 'power' || name === 'paused') {
          game.startRun(true);
          game.god = true; // 장면 준비 중에는 피해 없음
          simulate(name === 'late-game' ? 135 : name === 'power' ? 22 : 7);
          if (name === 'power') {
            game.run.power = CONFIG.powerDuration - 0.5;
          }
          game.god = false;
          game.run.invuln = 0;
          game.hud.clearToast();
          if (name === 'paused') game.setPaused(true);
        } else if (name === 'gameover') {
          game.startRun(true);
          game.god = true;
          simulate(12);
          game.god = false;
          game.run.lives = 0;
          game.gameOver();
        } else {
          throw new Error(`unknown state ${name}`);
        }
        game.step(1 / 60); // 바뀐 상태를 HUD·여우 오라에 반영한 뒤 응답
        return { state: name };
      },
      // 봇용 읽기 전용 도우미
      upcoming: (n) => game.upcomingRows(n),
      setGod(v) {
        game.god = !!v;
        return game.god;
      },
    };
    window.__game = game;
  }
}

function burst(at, color, speed, life, size, gravity = 0) {
  const u = Math.random() * 2 - 1;
  const a = Math.random() * Math.PI * 2;
  const r = Math.sqrt(1 - u * u);
  const s = speed * (0.4 + Math.random() * 0.6);
  return {
    x: at.x,
    y: at.y,
    z: at.z,
    vx: Math.cos(a) * r * s,
    vy: Math.abs(u) * s * 0.8 + 0.5,
    vz: Math.sin(a) * r * s,
    life: life * (0.6 + Math.random() * 0.6),
    size: size * (0.7 + Math.random() * 0.6),
    color,
    drag: 2.2,
    gravity,
  };
}
