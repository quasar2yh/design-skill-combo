import * as THREE from 'three';
import { Input, type Intent } from '../core/Input';
import { Loop } from '../core/Loop';
import { RenderPipeline } from '../core/Renderer';
import { Fox } from '../entities/Fox';
import { AudioSystem } from '../systems/AudioSystem';
import { CameraRig } from '../systems/CameraRig';
import { Hud } from '../systems/Hud';
import { ParticleSystem } from '../systems/Particles';
import { createSeededRandom } from '../utils/random';
import { MoonVfx, type VfxContext } from '../vfx/MoonVfx';
import { Collectibles, type ActivePickup } from '../world/Collectibles';
import { Environment } from '../world/Environment';
import { PALETTE } from '../world/materials';
import { COLLIDERS, Obstacles, type ActiveObstacle } from '../world/Obstacles';
import {
  COMBO_MAX,
  COMBO_WINDOW,
  DESPAWN_BEHIND,
  FIREFLY_POINTS,
  FOX_HALF_DEPTH,
  FOX_HALF_WIDTH,
  HITSTOP_TIME,
  HIT_INVULN_TIME,
  LATE_PRESS_GRACE_DIST,
  LATE_PRESS_GRACE_TIME,
  POWER_DURATION,
  POWER_END_GRACE,
  RESUME_HOLD,
  POWER_WARN_TIME,
  SPAWN_AHEAD,
  START_LIVES,
  START_SPEED,
} from './config';
import { distanceAt, speedAt, speedStepAt, stepSpeed } from './difficulty';
import { INTRO_LESSONS, Spawner, laneAction, passableLanes, type ObstacleRow, type SpawnOutput } from './Spawner';
import { loadBest, saveBest } from './storage';
import { BOT_PROFILES, PlaytestBot } from './PlaytestBot';

export interface HitRecord {
  t: number;
  kind: string;
  cause: string;
  speed: number;
  forgiven: boolean;
  y: number;
  vy: number;
  z: number;
  trace: string;
}

type PopupTone = '' | 'x2' | 'x3' | 'moon' | 'hint';
type State = 'title' | 'playing' | 'paused' | 'dying' | 'gameover';

const ATTRACT_SPEED = 8;
const SIM_STEP = 1 / 60;
const DYING_TIME = 1.15;
const RESTART_GUARD_MS = 550;

export class Game {
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(60, 1, 0.1, 420);
  private readonly pipeline: RenderPipeline;
  private readonly input = new Input();
  private readonly hud = new Hud();
  private readonly cameraRig: CameraRig;
  private readonly loop = new Loop(
    (delta) => {
      const t0 = performance.now();
      this.update(delta);
      this.cpuUpdateAcc += performance.now() - t0;
    },
    () => {
      const t0 = performance.now();
      this.render();
      this.cpuRenderAcc += performance.now() - t0;
    },
  );
  // CPU cost per frame (ms), averaged over the same 0.5 s window as fps.
  private cpuUpdateAcc = 0;
  private cpuRenderAcc = 0;
  private cpuUpdateMs = 0;
  private cpuRenderMs = 0;
  private warmupMs = 0;
  private disposed = false;
  private readonly listeners = new AbortController();

  // Every gameplay/FX random draw flows through these seeded generators.
  private worldRng = createSeededRandom(7);
  private fxRng = createSeededRandom(11);
  /** Separate stream so new VFX never shift the audio/particle draws. */
  private vfxRng = createSeededRandom(13);
  private readonly vfx: MoonVfx;
  private readonly vfxCtx: VfxContext = { foxX: 0, foxY: 0, sliding: false, tail: new THREE.Vector3(), orb: null, charge: 0, blessing: 0, blessingWarn: false };
  private readonly orbPos = new THREE.Vector3();
  private charge = 0;
  private readonly audio = new AudioSystem(() => this.fxRng());
  private readonly env: Environment;
  private readonly fox = new Fox();
  private readonly obstacles: Obstacles;
  private readonly collectibles = new Collectibles();
  private readonly sparkles: ParticleSystem;
  private readonly dust: ParticleSystem;
  private readonly spawner = new Spawner(1);
  private readonly spawnOut: SpawnOutput = { rows: [], pickups: [] };
  private readonly rows: ObstacleRow[] = [];
  private readonly intents: Intent[] = [];
  private readonly tmp = new THREE.Vector3();
  private readonly tmp2 = new THREE.Vector3();

  private state: State = 'title';
  private frame = 0;
  private time = 0; // real-time animation clock
  private runTime = 0;
  private distance = 0;
  private speed = START_SPEED;
  private speedStep = 0;
  private lives = START_LIVES;
  private invulnerable = 0;
  private power = 0;
  private powerWarned = false;
  private hitstop = 0;
  private dyingTime = 0;
  private fireflyPoints = 0;
  private fireflyCount = 0;
  private chain = 0;
  private comboMult = 1;
  private maxCombo = 1;
  private lastCollectTime = -10;
  private hits = 0;
  private nearMisses = 0;
  private shieldPasses = 0;
  private score = 0;
  private best = loadBest();
  private newRecord = false;
  private gameOverAt = 0;
  private wispTimer = 0;
  private resumeHold = 0;
  private introPrompted = 0;
  private nextMilestone = 1000;
  private heartbeatTimer = 0;
  private lastNearMissAt = -10;
  private readonly hintsShown = new Set<string>();
  private slideDustTimer = 0;
  private fixedSeed: number | null = null;
  private runCounter = 0;

  // Test / QA controls
  private bot: PlaytestBot | null = null;
  private readonly hitLog: HitRecord[] = [];
  private autopilot = false;
  private timeScale = 1;
  private pausedForScreenshot = false;
  private reducedMotion = false;
  private fpsAccum = 0;
  private fpsFrames = 0;
  private fps = 0;

  private readonly diagnostics: ThreeGameDiagnostics;

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.pipeline = new RenderPipeline(canvas, this.scene, this.camera, 2);
    this.cameraRig = new CameraRig(this.camera);
    this.env = new Environment(this.scene, () => this.worldRng());
    this.obstacles = new Obstacles(() => this.worldRng());
    this.sparkles = new ParticleSystem(700, true, () => this.fxRng(), false);
    this.dust = new ParticleSystem(260, false, () => this.fxRng(), true);
    this.scene.add(this.fox.group, this.obstacles.group, this.collectibles.group, this.dust.points, this.sparkles.points);
    this.vfx = new MoonVfx(() => this.vfxRng());
    this.scene.add(this.vfx.group);
    this.pipeline.composer.addPass(this.vfx.post.pass);

    this.diagnostics = this.createDiagnostics();
    this.bindUi();
    this.onResize();
    this.warmupShaders();
    this.enterTitle();
    // QA hooks (setState, forceHit, fastForward, autopilot…) are not part of the
    // player build: dev server, or a page opened with ?qa (inspector / scripts).
    if (import.meta.env.DEV || new URLSearchParams(window.location.search).has('qa')) this.installTestHooks();
    this.publishDiagnostics();
  }

  start(): void {
    this.loop.start();
  }

  /**
   * Build every shader program while the title is up instead of on first use.
   * Before this, the first collect / hit / blessing / smash compiled 16 programs
   * mid-run (up to a ~1.3 s freeze on an Intel iGPU, D3D11 shader compiles).
   *
   * 1. Hidden pooled objects and empty instanced meshes are revealed and
   *    unculled, and `compileAsync` (KHR_parallel_shader_compile) builds their
   *    programs in the background. The composer's HDR target is bound during the
   *    call so the cache keys (linear output, no tone mapping) match the real
   *    scene pass. Visibility is restored immediately, so the title keeps running.
   * 2. When that resolves, one revealed frame builds the remaining shadow-depth
   *    and impact-post variants, and a normal frame is drawn right after it in
   *    the same task, so the revealed frame is never shown.
   */
  private warmupShaders(): void {
    const t0 = performance.now();
    const renderer = this.pipeline.renderer;
    const reveal = () => {
      const hidden: THREE.Object3D[] = [];
      const culled: THREE.Object3D[] = [];
      this.scene.traverse((o) => {
        if (!o.visible) {
          hidden.push(o);
          o.visible = true;
        }
        if (o.frustumCulled) {
          culled.push(o);
          o.frustumCulled = false;
        }
      });
      return () => {
        for (const o of hidden) o.visible = false;
        for (const o of culled) o.frustumCulled = true;
      };
    };
    const restore = reveal();
    const previous = renderer.getRenderTarget();
    renderer.setRenderTarget(this.pipeline.composer.readBuffer);
    const pending = renderer.compileAsync(this.scene, this.camera);
    renderer.setRenderTarget(previous);
    restore();
    this.warmupMs = -1; // in progress
    void pending
      .catch(() => undefined)
      .then(() => {
        if (this.disposed) return;
        const restoreAll = reveal();
        const post = this.vfx.post.pass;
        const postWas = post.enabled;
        post.enabled = true;
        this.pipeline.render();
        post.enabled = postWas;
        restoreAll();
        this.render();
        this.warmupMs = performance.now() - t0;
      });
  }

  // ---------------------------------------------------------------- lifecycle

  private enterTitle(): void {
    this.state = 'title';
    this.hud.setTitleBest(this.best);
    this.hud.setScreen('title');
    this.fox.reset();
    this.vfx.clear();
    this.cameraRig.snap(0);
  }

  private startRun(): void {
    this.runCounter += 1;
    const seed = this.fixedSeed ?? ((Date.now() ^ (this.runCounter * 2654435761)) >>> 0);
    this.worldRng = createSeededRandom(seed);
    this.fxRng = createSeededRandom(seed ^ 0x9e3779b9);
    this.vfxRng = createSeededRandom(seed ^ 0x51ed2701);
    this.vfx.clear();
    this.charge = 0;
    this.spawner.reset(seed);
    this.obstacles.clear();
    this.collectibles.clear();
    this.sparkles.clear();
    this.dust.clear();
    this.rows.length = 0;
    this.fox.reset();
    this.runTime = 0;
    this.distance = 0;
    this.speed = START_SPEED;
    this.speedStep = 0;
    this.lives = START_LIVES;
    this.invulnerable = 0;
    this.power = 0;
    this.powerWarned = false;
    this.hitstop = 0;
    this.dyingTime = 0;
    this.fireflyPoints = 0;
    this.fireflyCount = 0;
    this.chain = 0;
    this.comboMult = 1;
    this.maxCombo = 1;
    this.lastCollectTime = -10;
    this.hits = 0;
    this.nearMisses = 0;
    this.shieldPasses = 0;
    this.score = 0;
    this.newRecord = false;
    this.wispTimer = 0;
    this.resumeHold = 0;
    this.introPrompted = 0;
    this.nextMilestone = 1000;
    this.heartbeatTimer = 0;
    this.lastNearMissAt = -10;
    this.hintsShown.clear();
    this.hud.clearPopups();
    this.hitLog.length = 0;
    this.input.clear();
    this.cameraRig.snap(0);
    this.state = 'playing';
    this.hud.invalidate();
    this.hud.setScreen('playing');
    this.hud.toast('달려라!', 'gold', 900);
    this.audio.ui();
    // Fill the road ahead immediately so the first frame is complete.
    this.spawnAhead();
  }

  private setPaused(paused: boolean): void {
    if (paused && this.state === 'playing') {
      this.state = 'paused';
      this.hud.setScreen('paused');
      this.audio.ui();
    } else if (!paused && this.state === 'paused') {
      this.state = 'playing';
      this.hud.setScreen('playing');
      this.audio.ui();
      // Fairness: give the eyes a moment to re-read the road before it moves.
      this.resumeHold = RESUME_HOLD;
      this.hud.toast('준비…', '', RESUME_HOLD * 1000 + 250);
    }
  }

  private startDying(): void {
    this.state = 'dying';
    this.dyingTime = 0;
    this.hud.setScreen('dying');
    this.hud.toast('반딧불이 흩어졌다…', 'danger', 1200);
  }

  private enterGameOver(): void {
    this.state = 'gameover';
    this.newRecord = this.score > this.best;
    if (this.newRecord) {
      this.best = this.score;
      saveBest(this.best);
    }
    this.hud.showResults({
      score: this.score,
      best: this.best,
      distance: this.distance,
      fireflies: this.fireflyCount,
      maxCombo: this.maxCombo,
      time: this.runTime,
      newRecord: this.newRecord,
    });
    this.hud.setScreen('gameover');
    this.hud.setTitleBest(this.best);
    this.gameOverAt = performance.now();
    this.audio.gameOver();
    this.hud.restartButton.focus({ preventScroll: true });
  }

  // ---------------------------------------------------------------- frame

  private update(rawDelta: number): void {
    this.frame += 1;
    if (this.pipeline.resize()) this.onResize();
    this.fpsAccum += rawDelta;
    this.fpsFrames += 1;
    if (this.fpsAccum >= 0.5) {
      this.fps = this.fpsFrames / this.fpsAccum;
      this.cpuUpdateMs = this.cpuUpdateAcc / this.fpsFrames;
      this.cpuRenderMs = this.cpuRenderAcc / this.fpsFrames;
      this.cpuUpdateAcc = 0;
      this.cpuRenderAcc = 0;
      this.fpsAccum = 0;
      this.fpsFrames = 0;
    }
    if (this.pausedForScreenshot) {
      this.publishDiagnostics();
      return;
    }
    const delta = rawDelta * this.timeScale;
    if (!this.reducedMotion) this.time += delta;

    for (const intent of this.input.drain(this.intents)) this.handleIntent(intent);
    if (this.autopilot && this.state === 'playing') this.runAutopilot();

    // Fixed sub-steps keep collisions tunnel-free at high speed / low fps.
    let remaining = delta;
    while (remaining > 1e-6) {
      const step = Math.min(SIM_STEP, remaining);
      remaining -= step;
      this.simulate(step);
    }

    this.cameraRig.update(delta, this.fox.x, this.fox.y, this.state === 'title' ? START_SPEED : this.speed);
    this.audio.update(delta);
    this.hud.update({
      score: this.score,
      best: Math.max(this.best, this.state === 'gameover' ? 0 : this.score),
      lives: this.lives,
      combo: this.comboMult,
      powerRemaining: this.power,
      powerDuration: POWER_DURATION,
      powerWarn: this.power > 0 && this.power <= POWER_WARN_TIME,
      newRecord: this.state !== 'gameover' && this.state !== 'title' && this.best > 0 && this.score > this.best,
      chain: this.chain,
      comboLeft: this.comboMult >= 2 ? 1 - (this.runTime - this.lastCollectTime) / COMBO_WINDOW : 0,
      danger: (this.state === 'playing' || this.state === 'paused') && this.lives === 1,
    });
    this.publishDiagnostics();
  }

  private simulate(dt: number): void {
    const animDt = this.reducedMotion ? 0 : dt;
    let dz = 0;
    switch (this.state) {
      case 'title': {
        dz = ATTRACT_SPEED * dt;
        this.fox.update(dt, ATTRACT_SPEED, animDt);
        this.fox.events.length = 0;
        this.env.update(dz, this.time, this.camera);
        break;
      }
      case 'playing':
        dz = this.stepPlay(dt, animDt);
        break;
      case 'dying': {
        this.dyingTime += dt;
        const slow = Math.max(0, 1 - this.dyingTime / 0.7);
        const before = this.distance;
        this.distance += this.speed * slow * slow * dt;
        dz = this.distance - before;
        this.fox.update(dt * slow, this.speed * slow, animDt * slow);
        this.fox.events.length = 0;
        this.fox.setShown(Math.floor(this.dyingTime * 14) % 2 === 0 || this.dyingTime > 0.8);
        this.obstacles.update(this.distance, this.time);
        this.collectibles.update(this.distance, this.time);
        this.env.update(dz, this.time, this.camera);
        if (this.dyingTime >= DYING_TIME) this.enterGameOver();
        break;
      }
      case 'paused':
      case 'gameover':
        // World frozen; ambient FX keep breathing.
        this.collectibles.update(this.distance, this.time);
        break;
    }
    this.sparkles.update(dt, dz);
    this.dust.update(dt, dz);
    this.stepVfx(dt, dz);
  }

  private stepVfx(dt: number, dz: number): void {
    const ctx = this.vfxCtx;
    const playing = this.state === 'playing';
    ctx.foxX = this.fox.x;
    ctx.foxY = this.fox.y;
    ctx.sliding = this.fox.sliding;
    ctx.tail.copy(this.fox.tailTipWorld);
    const orb = playing ? this.collectibles.powers[0] : undefined;
    ctx.orb = orb ? this.orbPos.set(orb.x, orb.y, orb.z) : null;
    ctx.charge = playing && this.power > 0 ? this.charge : 0;
    ctx.blessing = playing || this.state === 'paused' ? this.power : 0;
    ctx.blessingWarn = playing && this.power > 0 && this.power <= POWER_WARN_TIME;
    this.vfx.step(dt, dz, ctx);
    if (this.vfx.arrivals > 0) {
      // The carried light lands in the tail: a second, smaller glow pulse.
      this.fox.pulseGlow(0.35 + this.comboMult * 0.1);
      this.vfx.arrivals = 0;
    }
  }

  /** Blessing anticipation: 0..1 as the next obstacle in the fox's path closes in. */
  private updateCharge(): void {
    let best = 0;
    if (this.power > 0) {
      for (const o of this.obstacles.active) {
        if (o.hit || o.cleared || o.knockAt >= 0 || o.z > 0 || o.z < -6) continue;
        if (o.kind !== 'logWide' && Math.abs(o.x - this.fox.x) > 1.3) continue;
        best = Math.max(best, 1 + o.z / 6);
      }
    }
    this.charge = best;
  }

  private stepPlay(dt: number, animDt: number): number {
    // Hitstop: gameplay time stops for 80 ms; camera/particles keep running.
    let gdt = dt;
    if (this.hitstop > 0) {
      this.hitstop -= dt;
      gdt = 0;
    } else if (this.resumeHold > 0) {
      this.resumeHold = Math.max(0, this.resumeHold - dt);
      gdt = 0;
    }
    const before = this.distance;
    this.runTime += gdt;
    this.distance = distanceAt(this.runTime);
    this.speed = speedAt(this.runTime);
    const dz = this.distance - before;

    const step = speedStepAt(this.runTime);
    if (step > this.speedStep) {
      const faster = stepSpeed(step) > stepSpeed(this.speedStep);
      this.speedStep = step;
      if (faster) {
        this.hud.toast('속도 상승!', '', 1000);
        this.audio.speedUp();
        this.cameraRig.kick(4);
      }
    }

    this.spawnAhead();
    this.fox.update(gdt, this.speed, gdt > 0 ? animDt : 0);
    this.handleFoxEvents();
    this.obstacles.update(this.distance, this.time);
    const lockCenter = this.fox.y + (this.fox.sliding ? 0.3 : 0.55);
    this.collectibles.setLockOn(true, this.fox.x, lockCenter, 0.75 * (this.power > 0 ? 1.5 : 1));
    this.collectibles.update(this.distance, this.time);
    this.env.update(dz, this.time, this.camera);
    this.updateCharge();

    if (gdt > 0) {
      this.checkObstacles();
      this.checkPickups();
      this.invulnerable = Math.max(0, this.invulnerable - gdt);
      if (this.power > 0) {
        this.power = Math.max(0, this.power - gdt);
        if (this.power <= POWER_WARN_TIME && !this.powerWarned) {
          this.powerWarned = true;
          this.audio.powerWarn();
        }
        if (this.power === 0) {
          this.vfx.blessingEnd(this.fox.x, this.fox.y);
          this.audio.powerEnd();
          this.hud.toast('가호가 사라졌다', '', 900);
          // Fairness: a short blink window so the blessing never ends mid-obstacle.
          this.invulnerable = Math.max(this.invulnerable, POWER_END_GRACE);
        }
      }
      if (this.chain > 0 && this.runTime - this.lastCollectTime > COMBO_WINDOW) {
        if (this.chain >= 5) {
          this.popupBesideFox(`${this.chain}연속!`, 'x2', 30, 800);
        }
        this.chain = 0;
        this.comboMult = 1;
      }
      if (this.lives === 1) {
        this.heartbeatTimer -= gdt;
        if (this.heartbeatTimer <= 0) {
          this.heartbeatTimer = 1.1;
          this.audio.heartbeat();
        }
      }
      this.emitTrailFx(gdt);
      this.updateIntroPrompts();
    }

    // Visual state: hit i-frames blink; moon aura blinks in its final second.
    const powerOn = this.power > 0;
    const powerBlink = powerOn && this.power <= POWER_WARN_TIME && Math.floor(this.power * 10) % 2 === 0;
    this.fox.setAura(powerOn ? 1 + this.charge * 1.3 : 0, powerOn && !powerBlink);
    // The impact itself (hitstop + first 0.15 s) stays solid so the red flash reads; then blink.
    const impact = this.hitstop > 0 || this.invulnerable > HIT_INVULN_TIME - 0.15;
    this.fox.setShown(powerOn || impact || this.invulnerable <= 0 || Math.floor(this.invulnerable * 12) % 2 === 0);

    this.score = Math.floor(this.distance) + this.fireflyPoints;
    if (this.score >= this.nextMilestone) {
      this.hud.toast(`${fmtScore.format(this.nextMilestone)}점!`, 'gold', 850);
      this.audio.milestone();
      this.nextMilestone += 1000;
    }
    return dz;
  }

  private spawnAhead(): void {
    this.spawnOut.rows.length = 0;
    this.spawnOut.pickups.length = 0;
    this.spawner.update(this.distance + SPAWN_AHEAD, this.spawnOut);
    for (const row of this.spawnOut.rows) {
      this.obstacles.spawnRow(row);
      this.rows.push(row);
    }
    for (const pickup of this.spawnOut.pickups) this.collectibles.spawn(pickup, this.fxRng() * 10);
    while (this.rows.length > 0 && this.distance - (this.rows[0].d + this.rows[0].depth) > DESPAWN_BEHIND) this.rows.shift();
  }

  private handleFoxEvents(): void {
    for (const event of this.fox.events) {
      switch (event) {
        case 'jump':
          this.audio.jump();
          this.tmp.set(this.fox.x, 0.05, 0.1);
          this.dust.emit(this.tmp, { count: 6, color: DUST, speed: 1.6, spread: 0.2, up: 0.4, life: 0.45, size: 0.32, gravity: 1.5, drag: 3, jitter: 0.25, vz: 2 });
          break;
        case 'land':
          this.audio.land();
          this.tmp.set(this.fox.x, 0.05, 0);
          this.dust.emit(this.tmp, { count: 16, color: DUST, speed: 3.2, spread: 0.05, up: 0.6, life: 0.6, size: 0.42, gravity: 2.2, drag: 3.5, jitter: 0.35, vz: 1.5 });
          break;
        case 'slide':
          this.audio.slide();
          break;
        case 'lane':
          this.audio.lane();
          break;
        case 'bump':
          this.audio.bump();
          break;
        case 'fastFall':
          this.audio.lane();
          break;
      }
    }
    this.fox.events.length = 0;
  }

  private emitTrailFx(dt: number): void {
    // Spirit wisps stream off the glowing tail tip.
    this.wispTimer -= dt;
    if (this.wispTimer <= 0) {
      this.wispTimer = 0.035;
      const color = this.power > 0 ? MOON_SPARK : TAIL_SPARK;
      this.sparkles.emit(this.fox.tailTipWorld, { count: 1, color, speed: 0.4, spread: 1, up: 0.3, life: 0.55, size: 0.12, gravity: -0.2, drag: 1, jitter: 0.12 });
    }
    if (this.fox.sliding) {
      this.slideDustTimer -= dt;
      if (this.slideDustTimer <= 0) {
        this.slideDustTimer = 0.04;
        this.tmp.set(this.fox.x, 0.05, 0.3);
        this.dust.emit(this.tmp, { count: 2, color: DUST, speed: 1.2, spread: 0.2, up: 0.5, life: 0.4, size: 0.3, gravity: 1, drag: 3, jitter: 0.2, vz: 1 });
      }
    }
  }

  // ---------------------------------------------------------------- collision

  private checkObstacles(): void {
    const fox = this.fox;
    const box = fox.hurtbox;
    for (const o of this.obstacles.active) {
      if (o.hit || o.cleared) continue;
      const c = COLLIDERS[o.kind];
      const reachZ = c.halfZ + FOX_HALF_DEPTH;
      if (o.z > reachZ) {
        // Fully passed without a hit.
        o.cleared = true;
        if (o.closeCall) this.onNearMiss(o);
        continue;
      }
      if (o.z < -reachZ) continue;
      const xGap = Math.abs(o.x - fox.x) - (c.halfX + FOX_HALF_WIDTH);
      const ground = c.minY < 0.5; // log/rock rise from the ground, branch hangs
      const yGap = ground ? box.minY - c.maxY : c.minY - box.maxY;
      if (xGap >= 0) {
        if (xGap < 0.3 && fox.laneChanging) o.closeCall = true; // dodged sideways at the last moment
        continue;
      }
      // Jump grace: once a jump has started, a log can no longer trip the fox.
      // (Pressing 30–70 ms "late" used to clip the log's front edge mid-rise.)
      if ((o.kind === 'log' || o.kind === 'logWide') && !fox.grounded && fox.vy > 0 && fox.y > 0.06) {
        if (yGap < 0.25) o.closeCall = true;
        continue;
      }
      if (yGap < 0) {
        // Late-press grace: a jump/slide that lands within ~one frame of the
        // first contact still counts (keyboard → next frame latency).
        if (o.kind !== 'rock') {
          if (o.contactAt < 0) o.contactAt = this.runTime;
          if (this.runTime - o.contactAt < Math.min(LATE_PRESS_GRACE_TIME, LATE_PRESS_GRACE_DIST / this.speed)) continue;
        }
        this.onHit(o);
        continue;
      }
      if (o.contactAt >= 0) o.closeCall = true; // saved by the grace window
      if (yGap < 0.22) o.closeCall = true;
    }
  }

  /** Dodged by a hair: pure feedback (no score, so the spec's scoring rules stay intact). */
  private onNearMiss(o: ActiveObstacle): void {
    if (this.power > 0 || this.invulnerable > 0) return;
    this.nearMisses += 1;
    if (this.runTime - this.lastNearMissAt < 0.7) return;
    this.lastNearMissAt = this.runTime;
    this.audio.nearMiss();
    this.popupBesideFox('아슬아슬!', 'moon', 26, 600, (o.x > this.fox.x ? -1 : 1) as 1 | -1);
    this.tmp.set((this.fox.x + o.x) * 0.5, 0.7, 0.2);
    this.sparkles.emit(this.tmp, { count: 10, color: MOON_SPARK, speed: 2.4, spread: 0.6, up: 0.6, life: 0.4, size: 0.1, gravity: 0, drag: 3, jitter: 0.25, vz: 3 });
  }

  // Readability rule: feedback text never sits in the band where the next rows
  // are read (horizon → ~5 m ahead). Score text floats beside the fox; hints sit
  // low on screen over road that has already been passed.
  private popupSide: 1 | -1 = 1;

  private foxScreen(): { x: number; y: number; h: number } {
    this.tmp2.set(this.fox.x, Math.min(this.fox.y, 0.5) + 0.75, 0).project(this.camera);
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    return { x: (this.tmp2.x * 0.5 + 0.5) * w, y: (0.5 - this.tmp2.y * 0.5) * h, h };
  }

  private popupBesideFox(text: string, tone: PopupTone, rise = 28, duration = 650, side?: 1 | -1): void {
    const p = this.foxScreen();
    if (side === undefined) {
      this.popupSide = (this.popupSide * -1) as 1 | -1;
      side = this.popupSide;
    }
    this.hud.popup(text, p.x + side * p.h * 0.11, p.y, tone, rise, duration);
  }

  private popupLow(text: string, tone: PopupTone, duration: number): void {
    const p = this.foxScreen();
    this.hud.popup(text, p.x, p.h * 0.84, tone, 14, duration);
  }

  /** Tutorial beats: name the verb ~1.2 s before each of the first three rows. */
  private updateIntroPrompts(): void {
    if (this.introPrompted >= INTRO_LESSONS.length) return;
    const row = this.rows.find((r) => r.id === this.introPrompted + 1);
    if (!row || row.arrivalTime - this.runTime > 1.2) return;
    this.introPrompted += 1;
    const kind = INTRO_LESSONS[row.id - 1];
    const text = kind === 'log' ? '점프! ↑' : kind === 'branch' ? '슬라이드! ↓' : '옆 차선으로! ← →';
    this.popupLow(text, 'moon', 1250);
  }

  /** First crash into each obstacle type (early in a run) explains what to do. */
  private showHint(kind: string): void {
    const key = kind === 'logWide' ? 'log' : kind;
    if (this.hintsShown.has(key) || this.runTime > 100) return;
    this.hintsShown.add(key);
    const text = key === 'log' ? '통나무는 점프!' : key === 'branch' ? '가지는 슬라이드!' : '바위는 옆 차선으로!';
    this.popupLow(text, 'hint', 1500);
  }

  private classifyHit(o: ActiveObstacle): string {
    const fox = this.fox;
    const obstacleLane = Math.round(o.x / 2.5);
    if (fox.laneChanging && o.kind !== 'logWide') {
      return obstacleLane === fox.lane ? 'side-into' : 'side-leaving';
    }
    if (o.kind === 'log' || o.kind === 'logWide') {
      if (fox.grounded && fox.droppedJumpWithin(0.6)) return 'buffer-dropped';
      if (fox.grounded) return fox.sliding ? 'slid-into-log' : 'no-jump';
      return fox.vy > 0 ? 'late-jump' : 'early-jump';
    }
    if (o.kind === 'branch') return fox.grounded ? 'no-slide' : 'jumped-into-branch';
    return 'rock';
  }

  private onHit(o: ActiveObstacle | null): void {
    if (o) {
      o.hit = true;
      if (this.hitLog.length < 200) {
        const note = this.bot?.notes.get(o.rowId);
        this.hitLog.push({ t: this.runTime, kind: o.kind, cause: this.classifyHit(o) + (note ? `/${note}` : ''), trace: this.bot ? `${this.bot.trace.get(o.rowId) ?? 'no-press'} | row ${o.rowId} plan ${this.bot.planRow}` : '', speed: this.speed, forgiven: this.power > 0 || this.invulnerable > 0, y: this.fox.y, vy: this.fox.vy, z: o.z });
      }
    }
    if (this.power > 0) {
      // Moon blessing: smash straight through with a shimmer.
      this.shieldPasses += 1;
      this.audio.shieldPass();
      this.cameraRig.shake(0.1);
      this.cameraRig.kick(1.5);
      if (o) this.obstacles.knock(o, this.time, this.reducedMotion);
      const c = this.contactPoint(o);
      this.vfx.smash(c.x, c.y, c.z, o ? o.kind : null);
      return;
    }
    if (this.invulnerable > 0) return;
    this.lives -= 1;
    this.hits += 1;
    this.invulnerable = HIT_INVULN_TIME;
    this.hitstop = HITSTOP_TIME;
    this.chain = 0;
    this.comboMult = 1;
    // Impact (spec: 80 ms hitstop, 0.25 s shake, red flash) plus a punch-in,
    // the obstacle breaking apart and the fox knocked back.
    this.cameraRig.shake(0.46);
    this.cameraRig.kick(-6);
    this.cameraRig.push(-0.45);
    this.fox.flashHit();
    this.hud.hitFlash();
    this.hud.loseLife(Math.max(0, this.lives));
    this.audio.hit();
    if (o) {
      this.obstacles.knock(o, this.time, this.reducedMotion);
      this.audio.shatter();
      this.showHint(o.kind);
    }
    const c = this.contactPoint(o);
    this.vfx.hit(c.x, c.y, c.z, o ? o.kind : null);
    if (this.lives <= 0) {
      this.lives = 0;
      this.startDying();
    }
  }

  /** Where fox and obstacle meet (VFX origin). */
  private contactPoint(o: ActiveObstacle | null): THREE.Vector3 {
    const fx = this.fox.x;
    if (!o) return this.tmp.set(fx, this.fox.y + 0.6, -0.35);
    const x = o.kind === 'logWide' ? fx : (fx + o.x) * 0.5;
    const y = o.kind === 'branch' ? Math.max(1.0, this.fox.y + 0.85) : o.kind === 'rock' ? 0.8 : Math.max(0.42, this.fox.y + 0.3);
    return this.tmp.set(x, y, -0.4);
  }

  private checkPickups(): void {
    const fox = this.fox;
    const centerY = fox.y + (fox.sliding ? 0.3 : 0.55);
    const reach = this.power > 0 ? 1.5 : 1; // the blessing gently pulls fireflies in
    const list = this.collectibles.fireflies;
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const f = list[i];
      if (Math.abs(f.z) > 0.8) continue;
      if (Math.abs(f.x - fox.x) > 0.75 * reach) continue;
      if (Math.abs(f.y - centerY) > 0.85) continue;
      this.collectFirefly(f);
    }
    const power = this.collectibles.powers[0];
    if (power && Math.abs(power.z) < 0.9 && Math.abs(power.x - fox.x) < 0.95 && Math.abs(power.y - centerY) < 1.2) {
      this.collectibles.remove(power);
      this.grantBlessing();
    }
  }

  private grantBlessing(): void {
    this.power = POWER_DURATION;
    this.powerWarned = false;
    this.invulnerable = 0;
    this.audio.power();
    this.hud.toast('달의 가호! 5초 무적', '', 1300);
    this.cameraRig.kick(5);
    this.vfx.blessingStart(this.fox.x, this.fox.y);
  }

  private collectFirefly(f: ActivePickup): void {
    const prevMult = this.comboMult;
    this.chain = this.runTime - this.lastCollectTime <= COMBO_WINDOW ? this.chain + 1 : 1;
    this.lastCollectTime = this.runTime;
    this.comboMult = Math.min(COMBO_MAX, this.chain);
    this.maxCombo = Math.max(this.maxCombo, this.comboMult);
    this.fireflyPoints += FIREFLY_POINTS * this.comboMult;
    this.fireflyCount += 1;
    const tierUp = this.comboMult > prevMult;
    this.audio.collect(this.chain - 1, this.comboMult);
    if (tierUp) this.audio.comboUp(this.comboMult);
    this.hud.punchScore(this.comboMult);
    this.fox.pulseGlow(0.3 + this.comboMult * 0.12);
    this.tmp.set(f.x, f.y, f.z);
    this.sparkles.emit(this.tmp, { count: 5 + this.comboMult * 2, color: FIREFLY_SPARK, speed: 2.4, spread: 1, up: 0.8, life: 0.45, size: 0.11, gravity: -0.5, drag: 2.5, jitter: 0.1 });
    this.vfx.collect(f.x, f.y, f.z, this.comboMult, tierUp);
    const tone = this.comboMult >= 3 ? 'x3' : this.comboMult === 2 ? 'x2' : '';
    this.popupBesideFox(`+${FIREFLY_POINTS * this.comboMult}`, tone, 22 + this.comboMult * 6, 520 + this.comboMult * 60);
    this.collectibles.remove(f);
  }

  // ---------------------------------------------------------------- input

  private handleIntent(intent: Intent): void {
    if (intent === 'mute') {
      this.hud.setMuted(this.audio.toggleMute());
      return;
    }
    switch (this.state) {
      case 'title':
        if (intent === 'confirm' || intent === 'tap') this.startRun();
        break;
      case 'playing':
        if (intent === 'left') this.fox.moveLane(-1);
        else if (intent === 'right') this.fox.moveLane(1);
        else if (intent === 'jump') this.fox.jump();
        else if (intent === 'slide') this.fox.slide();
        else if (intent === 'pause') this.setPaused(true);
        break;
      case 'paused':
        if (intent === 'pause') this.setPaused(false);
        else if (intent === 'restart') this.startRun();
        break;
      case 'gameover':
        if ((intent === 'restart' || intent === 'confirm') && performance.now() - this.gameOverAt > RESTART_GUARD_MS) {
          this.startRun();
        }
        break;
      case 'dying':
        break;
    }
  }

  private bindUi(): void {
    // Audio must be unlocked inside a real user-gesture handler.
    const unlock = () => this.audio.unlock();
    // Every listener is tied to one signal so dispose() really detaches this game.
    const opts = { signal: this.listeners.signal };
    window.addEventListener('keydown', unlock, opts);
    window.addEventListener('pointerdown', unlock, opts);

    const press = (button: HTMLButtonElement, action: () => void) => {
      button.addEventListener(
        'click',
        (event) => {
          event.stopPropagation();
          this.audio.unlock();
          action();
          button.blur();
        },
        opts,
      );
    };
    press(this.hud.startButton, () => this.state === 'title' && this.startRun());
    press(this.hud.resumeButton, () => this.setPaused(false));
    press(this.hud.pauseRestartButton, () => this.state === 'paused' && this.startRun());
    press(this.hud.restartButton, () => this.state === 'gameover' && this.startRun());
    press(this.hud.pauseButton, () => (this.state === 'paused' ? this.setPaused(false) : this.setPaused(true)));
    press(this.hud.muteButton, () => this.hud.setMuted(this.audio.toggleMute()));

    // Clicking anywhere on the title screen starts (not just the button).
    document.getElementById('title-screen')?.addEventListener(
      'click',
      () => {
        if (this.state === 'title') this.startRun();
      },
      opts,
    );

    // Auto-pause when the tab loses focus mid-run.
    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.hidden) this.setPaused(true);
      },
      opts,
    );
    window.addEventListener('blur', () => this.setPaused(true), opts);
    window.addEventListener(
      'resize',
      () => {
        if (this.pipeline.resize()) this.onResize();
      },
      opts,
    );
  }

  private onResize(): void {
    const h = this.pipeline.bufferHeight;
    this.sparkles.setViewportHeight(h);
    this.dust.setViewportHeight(h);
    this.env.setViewportHeight(h);
  }

  // ---------------------------------------------------------------- autopilot (QA only)

  /** Reads the next row and issues the same intents a player would. */
  private runAutopilot(): void {
    const fox = this.fox;
    if (this.bot) {
      this.bot.update(
        { rows: this.rows, distance: this.distance, speed: this.speed, runTime: this.runTime, foxLane: fox.lane, grounded: fox.grounded, sliding: fox.sliding },
        (intent) => this.input.push(intent),
      );
      return;
    }
    const row = this.rows.find((r) => r.d + r.depth + FOX_HALF_DEPTH > this.distance);
    if (!row) return;
    const foxLane = fox.lane + 1;
    const lanes = passableLanes(row);
    let target = lanes[0];
    let bestCost = Infinity;
    for (const lane of lanes) {
      const action = laneAction(row, lane);
      const cost = Math.abs(lane - foxLane) + (action === 'run' ? 0 : 0.6);
      if (cost < bestCost) {
        bestCost = cost;
        target = lane;
      }
    }
    if (target < foxLane) this.input.push('left');
    else if (target > foxLane) this.input.push('right');
    const timeToRow = (row.d - this.distance - FOX_HALF_DEPTH) / this.speed;
    const action = laneAction(row, target);
    if (action === 'jump' && timeToRow < 0.2 && timeToRow > -0.05 && (fox.grounded || fox.sliding)) this.input.push('jump');
    if (action === 'jump' && !fox.grounded && timeToRow < 0.12) this.input.push('jump');
    if (action === 'slide' && timeToRow < 0.16 && !fox.sliding) this.input.push('slide');
  }

  // ---------------------------------------------------------------- render & diagnostics

  private render(): void {
    this.vfx.sync(this.camera, this.canvas.width, this.canvas.height, this.camera.aspect);
    this.pipeline.render();
  }

  private createDiagnostics(): ThreeGameDiagnostics {
    return {
      frame: 0,
      state: 'title',
      elapsed: 0,
      runTime: 0,
      distance: 0,
      speed: 0,
      speedStep: 0,
      score: 0,
      best: 0,
      lives: 0,
      combo: 1,
      maxCombo: 1,
      fireflies: 0,
      power: 0,
      invulnerable: 0,
      hits: 0,
      nearMisses: 0,
      chain: 0,
      shieldPasses: 0,
      newRecord: false,
      fov: 60,
      fps: 0,
      cpu: { updateMs: 0, renderMs: 0, warmupMs: 0 },
      autopilot: false,
      fox: { lane: 0, x: 0, y: 0, grounded: true, sliding: false, visible: true },
      player: { position: { x: 0, y: 0, z: 0 }, speed: 0 },
      pools: { obstacles: 0, fireflies: 0, powers: 0, rows: 0 },
      fairness: { rows: 0, violations: 0, minReaction: 0, firstMultiLaneTime: 0 },
      renderer: { calls: 0, triangles: 0, geometries: 0, textures: 0, programs: 0 },
      canvas: { clientWidth: 0, clientHeight: 0, width: 0, height: 0, dpr: 1, msaa: 4 },
      audio: { running: false, muted: false },
    };
  }

  private publishDiagnostics(): void {
    const d = this.diagnostics;
    const info = this.pipeline.renderer.info;
    d.frame = this.frame;
    d.state = this.state;
    d.elapsed = this.time;
    d.runTime = this.runTime;
    d.distance = this.distance;
    d.speed = this.state === 'title' ? ATTRACT_SPEED : this.speed;
    d.speedStep = this.speedStep;
    d.score = this.score;
    d.best = this.best;
    d.lives = this.lives;
    d.combo = this.comboMult;
    d.maxCombo = this.maxCombo;
    d.fireflies = this.fireflyCount;
    d.power = this.power;
    d.invulnerable = this.invulnerable;
    d.hits = this.hits;
    d.nearMisses = this.nearMisses;
    d.chain = this.chain;
    d.shieldPasses = this.shieldPasses;
    d.newRecord = this.newRecord;
    d.fov = this.camera.fov;
    d.fps = this.fps;
    d.cpu.updateMs = this.cpuUpdateMs;
    d.cpu.renderMs = this.cpuRenderMs;
    d.cpu.warmupMs = this.warmupMs;
    d.autopilot = this.autopilot;
    d.fox.lane = this.fox.lane;
    d.fox.x = this.fox.x;
    d.fox.y = this.fox.y;
    d.fox.grounded = this.fox.grounded;
    d.fox.sliding = this.fox.sliding;
    d.fox.visible = this.fox.isShown;
    d.player.position.x = this.fox.x;
    d.player.position.y = this.fox.y;
    d.player.position.z = -this.distance;
    d.player.speed = d.speed;
    d.pools.obstacles = this.obstacles.active.length;
    d.pools.fireflies = this.collectibles.fireflies.length;
    d.pools.powers = this.collectibles.powers.length;
    d.pools.rows = this.rows.length;
    const stats = this.spawner.stats;
    d.fairness.rows = stats.rows;
    d.fairness.violations = stats.violations;
    d.fairness.minReaction = Number.isFinite(stats.minReaction) ? stats.minReaction : 0;
    d.fairness.firstMultiLaneTime = Number.isFinite(stats.firstMultiLaneTime) ? stats.firstMultiLaneTime : 0;
    d.renderer.calls = info.render.calls;
    d.renderer.triangles = info.render.triangles;
    d.renderer.geometries = info.memory.geometries;
    d.renderer.textures = info.memory.textures;
    d.renderer.programs = info.programs?.length ?? 0;
    d.canvas.clientWidth = this.canvas.clientWidth;
    d.canvas.clientHeight = this.canvas.clientHeight;
    d.canvas.width = this.canvas.width;
    d.canvas.height = this.canvas.height;
    d.canvas.dpr = this.pipeline.pixelRatio;
    d.canvas.msaa = this.pipeline.msaaSamples;
    d.audio.running = this.audio.isRunning;
    d.audio.muted = this.audio.isMuted;
    d.vfx = this.vfx.stats();
    window.__THREE_GAME_DIAGNOSTICS__ = d;
  }

  private installTestHooks(): void {
    const states: Record<string, () => void> = {
      title: () => this.enterTitle(),
      'active-play': () => {
        this.startRun();
        this.fastForward(9, true);
      },
      'late-play': () => {
        this.startRun();
        this.fastForward(130, true);
      },
      power: () => {
        this.startRun();
        this.fastForward(6, true);
        this.power = POWER_DURATION - 0.5;
      },
      paused: () => {
        this.startRun();
        this.fastForward(5, true);
        this.setPaused(true);
      },
      gameover: () => {
        this.startRun();
        this.fastForward(14, true);
        this.autopilot = false;
        for (let i = 0; i < START_LIVES; i += 1) {
          this.invulnerable = 0;
          this.onHit(null);
        }
        this.fastForward(DYING_TIME + 0.1, false);
      },
    };
    window.__THREE_GAME_TEST_HOOKS__ = {
      seed: (value: number) => {
        this.fixedSeed = value >>> 0;
        this.worldRng = createSeededRandom(value);
        this.fxRng = createSeededRandom(value ^ 0x9e3779b9);
      },
      setState: (name: string) => {
        const apply = states[name];
        if (!apply) throw new Error(`Unknown test state: ${name}`);
        apply();
        this.hud.clearPopups();
        this.hud.clearToast();
        if (this.state === 'gameover') this.hud.finishCountUp();
        this.cameraRig.update(1, this.fox.x, this.fox.y, this.speed);
        this.hud.update({
          score: this.score,
          best: this.best,
          lives: this.lives,
          combo: this.comboMult,
          powerRemaining: this.power,
          powerDuration: POWER_DURATION,
          powerWarn: false,
          newRecord: false,
          chain: this.chain,
          comboLeft: this.comboMult >= 2 ? 1 - (this.runTime - this.lastCollectTime) / COMBO_WINDOW : 0,
          danger: this.lives === 1 && this.state === 'playing',
        });
        this.render();
        this.publishDiagnostics();
        return { state: name };
      },
      setPausedForScreenshot: (paused: boolean) => {
        this.pausedForScreenshot = paused;
      },
      setReducedMotion: (enabled: boolean) => {
        this.reducedMotion = enabled;
        this.cameraRig.reducedMotion = enabled;
        this.vfx.setReducedMotion(enabled);
      },
      hideDebugUi: () => undefined,
      fastForward: (seconds: number, autopilot = true) => this.fastForward(seconds, autopilot),
      setAutopilot: (enabled: boolean, profile?: string) => {
        this.autopilot = enabled;
        const prof = profile ? BOT_PROFILES[profile] : undefined;
        this.bot = enabled && prof ? new PlaytestBot(prof, this.runCounter + 1) : null;
      },
      setTimeScale: (scale: number) => {
        this.timeScale = Math.max(0.1, Math.min(4, scale));
      },
      playtest: (profile: string, seed: number, maxSeconds = 300) => {
        const prof = BOT_PROFILES[profile];
        if (!prof) throw new Error(`Unknown bot profile ${profile}`);
        this.fixedSeed = seed >>> 0;
        this.startRun();
        this.bot = new PlaytestBot(prof, seed);
        const prevAuto = this.autopilot;
        this.autopilot = true;
        const maxSteps = Math.round(maxSeconds / SIM_STEP);
        for (let i = 0; i < maxSteps && this.state === 'playing'; i += 1) {
          for (const intent of this.input.drain(this.intents)) this.handleIntent(intent);
          this.runAutopilot();
          this.time += SIM_STEP;
          this.simulate(SIM_STEP);
        }
        const result = {
          profile,
          seed,
          died: this.state !== 'playing',
          runTime: this.runTime,
          distance: this.distance,
          score: this.score,
          fireflies: this.fireflyCount,
          maxCombo: this.maxCombo,
          nearMisses: this.nearMisses,
          hits: this.hitLog.map((h) => ({ ...h })),
        };
        this.bot = null;
        this.autopilot = prevAuto;
        this.hud.clearPopups();
        this.hud.clearToast();
        this.enterTitle();
        this.publishDiagnostics();
        return result;
      },
      triggerVfx: (name: string, kind?: string) => {
        const k = (kind ?? 'rock') as ActiveObstacle['kind'];
        const fox = this.fox;
        if (name === 'collect') this.vfx.collect(fox.x + 0.25, fox.y + 0.6, -0.3, 3, true);
        else if (name === 'hit') {
          const c = this.contactPoint(null);
          this.vfx.hit(c.x, c.y, c.z, k);
        } else if (name === 'smash') {
          const c = this.contactPoint(null);
          this.vfx.smash(c.x, c.y, c.z, k);
        } else if (name === 'blessing') this.grantBlessing();
        else if (name === 'blessing-end') this.power = Math.min(this.power, 0.02);
        else throw new Error(`Unknown vfx ${name}`);
        return this.vfx.stats();
      },
      forceHit: () => {
        if (this.state !== 'playing') return;
        this.invulnerable = 0;
        this.onHit(null);
        this.publishDiagnostics();
      },
    };
  }

  private fastForward(seconds: number, autopilot: boolean): ThreeGameDiagnostics {
    const previous = this.autopilot;
    this.autopilot = autopilot;
    const steps = Math.round(seconds / SIM_STEP);
    for (let i = 0; i < steps; i += 1) {
      for (const intent of this.input.drain(this.intents)) this.handleIntent(intent);
      if (this.autopilot && this.state === 'playing') this.runAutopilot();
      this.time += SIM_STEP;
      this.simulate(SIM_STEP);
      this.cameraRig.update(SIM_STEP, this.fox.x, this.fox.y, this.speed);
    }
    this.autopilot = previous;
    this.publishDiagnostics();
    return this.diagnostics;
  }

  dispose(): void {
    this.disposed = true;
    this.listeners.abort();
    this.loop.stop();
    this.input.dispose();
    this.audio.dispose();
    this.env.dispose();
    this.fox.dispose();
    this.obstacles.dispose();
    this.collectibles.dispose();
    this.sparkles.dispose();
    this.dust.dispose();
    this.vfx.dispose();
    this.pipeline.dispose();
    window.__THREE_GAME_DIAGNOSTICS__ = undefined;
    window.__THREE_GAME_TEST_HOOKS__ = undefined;
  }
}

const DUST = new THREE.Color('#8a7660');
const fmtScore = new Intl.NumberFormat('ko-KR');
const TAIL_SPARK = new THREE.Color('#ffcf8a').multiplyScalar(2.2);
const MOON_SPARK = PALETTE.moon.clone().multiplyScalar(2.6);
const FIREFLY_SPARK = PALETTE.firefly.clone().multiplyScalar(3.2);

