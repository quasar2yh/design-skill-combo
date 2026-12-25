import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Input, type Intent } from '../core/Input';
import { Loop } from '../core/Loop';
import { createRenderer } from '../core/Renderer';
import { Fox } from '../entities/Fox';
import { Audio } from '../systems/Audio';
import { Particles } from '../systems/Particles';
import { Hud, type Screen } from '../ui/Hud';
import { createSeededRandom } from '../utils/random';
import { Forest } from '../world/Forest';
import { MOON_DIR, Sky } from '../world/Sky';
import { Track, type Obstacle } from '../world/Track';
import { DASH, FIREFLY, FOX, RUN, SCORE, speedAt } from './config';

const BEST_KEY = 'moonlit-fox.best';
const NIGHT_FOG = new THREE.Color('#0b1430');
const DAWN_FOG = new THREE.Color('#4b3f63');
const MOON_COLOR = new THREE.Color('#a9c0ff');
const DAWN_LIGHT = new THREE.Color('#ffc59a');

const COLORS = {
  firefly: new THREE.Color(1.3, 1.8, 0.45),
  spirit: new THREE.Color(0.3, 0.95, 1.5),
  ember: new THREE.Color(1.3, 0.7, 0.22),
  thorn: new THREE.Color(0.75, 0.25, 1.2),
  wood: new THREE.Color(0.7, 0.45, 0.25),
  puff: new THREE.Color(0.35, 0.4, 0.55),
  spiritTrail: new THREE.Color(0.18, 0.55, 0.9),
  emberTrail: new THREE.Color(0.9, 0.45, 0.12),
};

const HIT_REASON: Record<Obstacle['kind'], string> = {
  thorn: '가시덤불에 찔렸어요. 차선을 바꿔 피하세요!',
  log: '쓰러진 통나무에 걸렸어요. 점프로 넘어가세요!',
  logFull: '쓰러진 통나무에 걸렸어요. 점프로 넘어가세요!',
  high: '걸쳐진 나무에 부딪혔어요. 슬라이드로 지나가세요!',
};

export class Game {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(62, 1, 0.1, 500);
  private readonly composer: EffectComposer;
  private readonly bloom: UnrealBloomPass;
  private readonly input: Input;
  private readonly hud = new Hud();
  private readonly audio = new Audio();
  private readonly fox = new Fox();
  private readonly forest = new Forest();
  private readonly track = new Track();
  private readonly sky = new Sky();
  private readonly particles = new Particles();
  private readonly hemi: THREE.HemisphereLight;
  private readonly moon: THREE.DirectionalLight;
  private readonly fill: THREE.DirectionalLight;
  private readonly fog = new THREE.FogExp2(NIGHT_FOG.getHex(), 0.017);
  private readonly loop = new Loop(
    (dt, t) => this.update(dt, t),
    () => this.render(),
  );
  private readonly intents: Intent[] = [];
  private readonly tmpVec = new THREE.Vector3();
  private readonly lookTarget = new THREE.Vector3(0, 1, -8);

  private screen: Screen = 'title';
  private rng = createSeededRandom(1);
  private seedBase = (Date.now() & 0xffff) + 1;
  private runCount = 0;
  private frame = 0;
  private time = 0;

  // Run state
  private elapsed = 0;
  private distance = 0;
  private speed: number = RUN.attractSpeed;
  private speedFactor = 1;
  private fireflyCount = 0;
  private fireflyScore = 0;
  private bonusScore = 0;
  private combo = 0;
  private comboTimer = 0;
  private maxMultiplier = 1;
  private lives: number = RUN.lives;
  private dash = 0;
  private dashTimer = 0;
  private hitstop = 0;
  private trauma = 0;
  private fovKick = 0;
  private nextMilestone: number = RUN.speedMilestone;
  private overDelay = 0;
  private lastReason = '';
  private won = false;
  private best = 0;
  private dashWasReady = false;
  private trailClock = 0;

  // Test/capture controls
  private pausedForScreenshot = false;
  private reducedMotion = false;
  private lastHeight = 0;

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.renderer = createRenderer(canvas);
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.info.autoReset = false;

    this.scene.fog = this.fog;
    this.scene.background = NIGHT_FOG.clone();

    this.hemi = new THREE.HemisphereLight('#4b63b8', '#0a0f1c', 0.55);
    this.scene.add(this.hemi);

    this.moon = new THREE.DirectionalLight(MOON_COLOR.getHex(), 2.4);
    this.moon.castShadow = true;
    this.moon.shadow.mapSize.set(2048, 2048);
    const sc = this.moon.shadow.camera;
    sc.left = -26;
    sc.right = 26;
    sc.top = 34;
    sc.bottom = -34;
    sc.near = 1;
    sc.far = 120;
    this.moon.shadow.bias = -0.0006;
    this.moon.shadow.normalBias = 0.03;
    this.moon.target.position.set(0, 0, -22);
    this.moon.position.copy(this.moon.target.position).addScaledVector(MOON_DIR, 55);
    this.scene.add(this.moon, this.moon.target);

    // Cool fill from behind the camera so obstacle faces read against the backlight.
    this.fill = new THREE.DirectionalLight('#6f88d8', 0.55);
    this.fill.position.set(2, 6, 12);
    this.scene.add(this.fill);

    this.scene.add(this.sky.mesh, this.forest.group, this.track.group, this.fox.group, this.particles.points);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.7, 0.5, 0.9);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());

    this.input = new Input(canvas);
    this.bindButtons();

    try {
      this.best = Number(localStorage.getItem(BEST_KEY) ?? 0) || 0;
    } catch {
      this.best = 0;
    }
    this.hud.setBest(this.best);

    this.enterTitle();
    this.resize();
    this.installTestHooks();
    this.publishDiagnostics();

    document.addEventListener('visibilitychange', this.onVisibility);
  }

  start(): void {
    this.loop.start();
  }

  dispose(): void {
    this.loop.stop();
    this.input.dispose();
    this.audio.dispose();
    this.composer.dispose();
    this.renderer.dispose();
    document.removeEventListener('visibilitychange', this.onVisibility);
    window.__THREE_GAME_DIAGNOSTICS__ = undefined;
    window.__THREE_GAME_TEST_HOOKS__ = undefined;
  }

  // ───────────────────────── state transitions ─────────────────────────

  private enterTitle(): void {
    this.screen = 'title';
    this.track.reset();
    this.fox.reset();
    this.particles.clear();
    this.speed = RUN.attractSpeed;
    this.elapsed = 0;
    this.hud.showScreen('title');
    this.hud.setBest(this.best);
    this.hud.clearToast();
    this.audio.setMusicLevel(0.35);
  }

  private startRun(): void {
    this.audio.unlock();
    this.audio.click();
    this.runCount += 1;
    this.rng = createSeededRandom(this.seedBase + this.runCount * 7919);
    this.resetRunState();
    this.track.seedOpening(this.distance);
    this.screen = 'playing';
    this.hud.showScreen('playing');
    this.hud.showToast('반딧불을 모으며 달려요!', 'good', 1.8);
    this.audio.setMusicLevel(1);
  }

  private resetRunState(): void {
    this.elapsed = 0;
    this.distance = 0;
    this.speed = RUN.startSpeed;
    this.speedFactor = 1;
    this.fireflyCount = 0;
    this.fireflyScore = 0;
    this.bonusScore = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.maxMultiplier = 1;
    this.lives = RUN.lives;
    this.dash = 0;
    this.dashTimer = 0;
    this.hitstop = 0;
    this.trauma = 0;
    this.fovKick = 0;
    this.nextMilestone = RUN.speedMilestone;
    this.overDelay = 0;
    this.won = false;
    this.dashWasReady = false;
    this.track.reset();
    this.fox.reset();
    this.particles.clear();
    this.forest.resetScroll();
    this.hud.resetLives(RUN.lives);
  }

  private endRun(win: boolean, reason: string): void {
    this.won = win;
    if (win) {
      const lifeBonus = this.lives * SCORE.lifeBonus;
      this.bonusScore += SCORE.dawnBonus + lifeBonus;
      reason = `새벽 도착 보너스 +${SCORE.dawnBonus.toLocaleString('ko-KR')} · 남은 정령불 보너스 +${lifeBonus.toLocaleString('ko-KR')}`;
    }
    this.lastReason = reason;
    this.screen = 'gameover';
    this.overDelay = win ? 0.4 : 0.85;
    this.fox.dashing = false;
    this.dashTimer = 0;
    this.audio.gameOver(win);
    this.audio.setMusicLevel(0.25);
    const score = this.totalScore();
    const newBest = score > this.best;
    if (newBest) {
      this.best = score;
      try {
        localStorage.setItem(BEST_KEY, String(Math.floor(score)));
      } catch {
        /* storage unavailable: keep in-memory best */
      }
    }
    this.hud.showResult({
      win,
      reason,
      score,
      best: this.best,
      newBest,
      fireflies: this.fireflyCount,
      distance: this.distance,
      time: this.elapsed,
      maxMultiplier: this.maxMultiplier,
    });
    this.hud.clearToast();
    if (win) this.hud.showToast('새벽이 밝았어요!', 'good', 2);
  }

  private setPaused(paused: boolean): void {
    if (paused && this.screen === 'playing') {
      this.screen = 'paused';
      this.hud.showScreen('paused');
      this.audio.setMusicLevel(0.2);
    } else if (!paused && this.screen === 'paused') {
      this.screen = 'playing';
      this.hud.showScreen('playing');
      this.audio.setMusicLevel(1);
    }
  }

  private bindButtons(): void {
    const on = (sel: string, fn: () => void) =>
      document.querySelector(sel)?.addEventListener('click', (e) => {
        e.preventDefault();
        fn();
      });
    on('#start-button', () => this.startRun());
    on('#restart-button', () => {
      if (this.screen === 'gameover' && this.overDelay <= 0) this.startRun();
    });
    on('#menu-button', () => {
      this.audio.click();
      this.enterTitle();
    });
    on('#resume-button', () => this.setPaused(false));
    on('#quit-button', () => {
      this.audio.click();
      this.enterTitle();
    });
    this.hud.dashButton.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      this.input.push('dash');
    });
  }

  private readonly onVisibility = () => {
    if (document.hidden) this.setPaused(true);
  };

  // ───────────────────────── main loop ─────────────────────────

  private update(rawDelta: number, _wall: number): void {
    this.frame += 1;
    this.resize();
    if (this.pausedForScreenshot) {
      this.publishDiagnostics();
      return;
    }
    const delta = rawDelta;
    this.time += this.reducedMotion ? 0 : delta;

    this.input.drain(this.intents);
    for (const intent of this.intents) this.handleIntent(intent);

    switch (this.screen) {
      case 'title':
        this.updateAttract(delta);
        break;
      case 'playing':
        this.updatePlaying(delta);
        break;
      case 'paused':
        break;
      case 'gameover':
        this.updateGameOver(delta);
        break;
    }

    if (this.screen !== 'paused') {
      this.particles.update(delta, this.screen === 'playing' && this.hitstop > 0 ? 0 : this.speed);
      this.audio.update(delta, Math.min(1, this.elapsed / RUN.dawnTime));
    }
    this.updateAtmosphere();
    this.updateCamera(this.screen === 'paused' ? 0 : delta);
    this.hud.update(
      {
        score: this.totalScore(),
        fireflies: this.fireflyCount,
        distance: this.distance,
        multiplier: this.multiplier(),
        timeLeft: RUN.dawnTime - this.elapsed,
        dawnProgress: Math.min(1, this.elapsed / RUN.dawnTime),
        speed: this.speed,
        lives: this.lives,
        dash: this.dashTimer > 0 ? this.dashTimer / DASH.duration : this.dash,
        dashing: this.dashTimer > 0,
      },
      delta,
    );
    this.publishDiagnostics();
  }

  private handleIntent(intent: Intent): void {
    if (intent === 'mute') {
      const muted = this.audio.toggleMute();
      this.hud.showToast(muted ? '소리 꺼짐' : '소리 켜짐', 'info', 1);
      return;
    }
    switch (this.screen) {
      case 'title':
        if (intent === 'confirm') this.startRun();
        break;
      case 'paused':
        if (intent === 'pause' || intent === 'confirm') this.setPaused(false);
        break;
      case 'gameover':
        if (this.overDelay <= 0 && (intent === 'confirm' || intent === 'restart')) this.startRun();
        break;
      case 'playing':
        if (intent === 'pause') this.setPaused(true);
        else if (intent === 'left' || intent === 'right') {
          if (this.fox.move(intent === 'left' ? -1 : 1)) this.audio.lane();
        } else if (intent === 'jump') this.fox.requestJump();
        else if (intent === 'slide') this.fox.requestSlide();
        else if (intent === 'dash') this.tryDash();
        else if (intent === 'restart') this.startRun();
        break;
    }
  }

  private updateAttract(delta: number): void {
    this.speed = RUN.attractSpeed;
    this.distance += this.speed * delta;
    this.fox.step(delta);
    this.fox.animate(this.reducedMotion ? 0 : delta, this.speed, this.time);
    this.forest.update(this.distance, this.time, delta, 0);
    this.track.sync(this.distance, this.time);
    this.emitTrail(delta);
  }

  private updateGameOver(delta: number): void {
    if (this.overDelay > 0) {
      this.overDelay -= delta;
      if (this.overDelay <= 0) this.hud.showScreen('gameover');
    }
    // Coast to a gentle trot behind the results panel.
    this.speed += ((this.won ? 8 : 0) - this.speed) * (1 - Math.exp(-2.5 * delta));
    this.distance += this.speed * delta;
    this.fox.step(delta);
    this.fox.animate(delta, this.speed, this.time);
    this.forest.update(this.distance, this.time, delta, this.dawn());
    this.track.sync(this.distance, this.time);
    if (this.won) this.emitTrail(delta);
  }

  private updatePlaying(delta: number): void {
    let dt = delta;
    if (this.hitstop > 0) {
      this.hitstop -= delta;
      dt = 0;
    }

    this.elapsed += dt;
    this.speedFactor += (1 - this.speedFactor) * (1 - Math.exp(-dt / RUN.speedRecover * 3));
    const dashing = this.dashTimer > 0;
    this.speed = speedAt(this.elapsed) * this.speedFactor * (dashing ? DASH.speedBoost : 1);
    const step = this.speed * dt;
    this.distance += step;

    const ev = this.fox.step(dt);
    if (ev.jumped) {
      this.audio.jump();
      this.puff(4);
    }
    if (ev.slid) {
      this.audio.slide();
      this.puff(6);
    }
    if (ev.landed) {
      this.audio.land();
      this.puff(5);
    }

    if (dashing) {
      this.dashTimer = Math.max(0, this.dashTimer - dt);
      if (this.dashTimer === 0) {
        this.fox.dashing = false;
        this.fox.invuln = 0.6;
        this.hud.showToast('여우불이 잦아들었어요', 'info', 1);
      }
    }

    this.track.generate(this.distance, this.elapsed, this.speed, this.rng);
    if (dashing) this.applyMagnet(dt);
    this.track.sync(this.distance, this.time);
    this.collideObstacles(step);
    this.collectFireflies(step);

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }

    const ready = this.dash >= 1;
    if (ready && !this.dashWasReady && this.dashTimer <= 0) {
      this.audio.ready();
      this.hud.showToast('여우불 준비 완료! Shift / E / 휠 클릭', 'good', 1.8);
    }
    this.dashWasReady = ready;

    if (this.elapsed >= this.nextMilestone && this.elapsed < RUN.dawnTime - 1) {
      this.nextMilestone += RUN.speedMilestone;
      this.audio.speedUp();
      this.hud.showToast(`속도 상승! ${Math.round(speedAt(this.elapsed) * 3.6)} km/h`, 'info', 1.4);
    }

    this.fox.animate(dt === 0 ? 0 : delta, this.speed, this.time);
    this.forest.update(this.distance, this.time, dt, this.dawn());
    this.emitTrail(dt);

    if (this.elapsed >= RUN.dawnTime) this.endRun(true, '');
  }

  // ───────────────────────── gameplay systems ─────────────────────────

  private collideObstacles(step: number): void {
    const fox = this.fox;
    const fy0 = fox.y;
    const fy1 = fox.y + fox.height;
    for (const o of this.track.obstacles) {
      if (!o.active) continue;
      const z = o.group.position.z;
      const shape = this.track.shapeOf(o);
      // Swept z interval of the obstacle this frame vs the fox's box.
      if (z + shape.halfZ < -FOX.halfDepth || z - step - shape.halfZ > FOX.halfDepth) continue;
      if (Math.abs(fox.x - o.x) > shape.halfX + FOX.halfWidth) continue;
      if (fy1 <= shape.minY || fy0 >= shape.maxY) continue;

      if (fox.dashing) {
        this.smash(o);
        continue;
      }
      if (fox.invuln > 0) continue;
      this.takeHit(o);
      if (this.screen !== 'playing') return;
    }
  }

  private smash(o: Obstacle): void {
    o.active = false;
    o.group.visible = false;
    this.bonusScore += SCORE.smashBonus;
    this.audio.smash();
    this.trauma = Math.min(1, this.trauma + 0.25);
    const color = o.kind === 'thorn' ? COLORS.thorn : COLORS.wood;
    const y = o.kind === 'high' ? 1.6 : 0.6;
    this.particles.burst(this.fox.x, y, -1.2, 16, color, 8, 0.28, 0.6, this.rng, 8);
    this.particles.burst(this.fox.x, y, -1.2, 6, COLORS.ember, 5, 0.35, 0.45, this.rng);
  }

  private takeHit(o: Obstacle): void {
    this.lives -= 1;
    this.combo = 0;
    this.comboTimer = 0;
    this.hitstop = RUN.hitstop;
    this.trauma = Math.min(1, this.trauma + 0.75);
    this.speedFactor = RUN.hitSlowdown;
    this.fox.invuln = RUN.invulnTime;
    o.active = false;
    o.group.visible = false;
    this.audio.hit();
    this.hud.flashHit();
    const color = o.kind === 'thorn' ? COLORS.thorn : COLORS.wood;
    const y = o.kind === 'high' ? 1.5 : 0.6;
    this.particles.burst(this.fox.x, y, -0.3, 34, color, 8, 0.4, 0.9, this.rng, 10);
    this.particles.burst(this.fox.x, this.fox.y + 0.6, 0, 16, COLORS.spirit, 5, 0.45, 0.7, this.rng);
    if (this.lives <= 0) {
      this.endRun(false, HIT_REASON[o.kind]);
    } else {
      this.hud.showToast(`정령불 −1 · ${HIT_REASON[o.kind].split('.')[0]}`, 'danger', 1.6);
    }
  }

  private collectFireflies(step: number): void {
    const fox = this.fox;
    const cy = fox.y + fox.height * 0.5;
    for (const f of this.track.fireflies) {
      if (!f.active) continue;
      const z = this.distance - f.trackPos;
      if (z + 0.6 < -FOX.halfDepth || z - step - 0.6 > FOX.halfDepth) continue;
      if (Math.abs(f.x - fox.x) > FIREFLY.collectRadius) continue;
      if (Math.abs(f.y - cy) > FIREFLY.collectRadius + fox.height * 0.3) continue;
      f.active = false;
      this.combo += 1;
      this.comboTimer = SCORE.comboWindow;
      const mult = this.multiplier();
      this.maxMultiplier = Math.max(this.maxMultiplier, mult);
      this.fireflyCount += 1;
      this.fireflyScore += SCORE.firefly * mult;
      if (this.dashTimer <= 0) this.dash = Math.min(1, this.dash + DASH.perFirefly);
      this.audio.pickup(this.combo);
      this.particles.burst(f.x, f.y, Math.min(0, z), 10, COLORS.firefly, 3.2, 0.28, 0.5, this.rng);
      if (this.combo > 0 && this.combo % SCORE.comboStep === 0 && mult <= SCORE.maxMultiplier) {
        this.hud.showToast(`콤보 ×${mult}!`, 'good', 1);
      }
    }
  }

  private applyMagnet(dt: number): void {
    const fox = this.fox;
    const k = 1 - Math.exp(-9 * dt);
    for (const f of this.track.fireflies) {
      if (!f.active) continue;
      const ahead = f.trackPos - this.distance;
      if (ahead < -1 || ahead > DASH.magnetRadius * 2.2) continue;
      if (Math.abs(f.x - fox.x) > DASH.magnetRadius) continue;
      f.x += (fox.x - f.x) * k;
      f.y += (fox.y + 0.55 - f.y) * k;
      f.trackPos += (this.distance - f.trackPos) * k * 0.5;
    }
  }

  private tryDash(): void {
    if (this.dash < 1 || this.dashTimer > 0) return;
    this.dash = 0;
    this.dashTimer = DASH.duration;
    this.fox.dashing = true;
    this.fovKick = 1;
    this.trauma = Math.min(1, this.trauma + 0.3);
    this.audio.dash();
    this.hud.showToast('여우불! 장애물을 부수며 달려요', 'good', 1.6);
    this.particles.burst(this.fox.x, 0.7, -0.5, 24, COLORS.ember, 8, 0.32, 0.55, this.rng);
  }

  private multiplier(): number {
    return Math.min(SCORE.maxMultiplier, 1 + Math.floor(this.combo / SCORE.comboStep));
  }

  private totalScore(): number {
    return Math.floor(this.distance * SCORE.perMetre) + this.fireflyScore + this.bonusScore;
  }

  private dawn(): number {
    const t = THREE.MathUtils.clamp((this.elapsed - 100) / (RUN.dawnTime - 100), 0, 1);
    return t * t * (3 - 2 * t);
  }

  // ───────────────────────── presentation ─────────────────────────

  private emitTrail(dt: number): void {
    if (dt <= 0 || this.reducedMotion) return;
    this.trailClock += dt;
    if (this.trailClock < 1 / 30) return;
    this.trailClock = 0;
    const color = this.fox.dashing ? COLORS.emberTrail : COLORS.spiritTrail;
    const n = this.fox.dashing ? 2 : 1;
    for (const tip of this.fox.tailTips) {
      tip.getWorldPosition(this.tmpVec);
      for (let i = 0; i < n; i++) {
        this.particles.emit(
          this.tmpVec.x + (this.rng() - 0.5) * 0.1,
          this.tmpVec.y + (this.rng() - 0.5) * 0.1,
          this.tmpVec.z,
          (this.rng() - 0.5) * 0.6,
          0.4 + this.rng() * 0.5,
          0,
          color,
          0.09 + this.rng() * 0.07,
          0.26 + this.rng() * 0.12,
          { drag: 1.5, scroll: 0.3 },
        );
      }
    }
  }

  private puff(count: number): void {
    for (let i = 0; i < count; i++) {
      this.particles.emit(
        this.fox.x + (this.rng() - 0.5) * 0.6,
        0.08,
        0.2,
        (this.rng() - 0.5) * 2,
        0.4 + this.rng() * 0.6,
        0.5,
        COLORS.puff,
        0.35,
        0.35,
        { drag: 4, scroll: 0.8 },
      );
    }
  }

  private updateAtmosphere(): void {
    const dawn = this.screen === 'title' ? 0 : this.dawn();
    this.fog.color.copy(NIGHT_FOG).lerp(DAWN_FOG, dawn);
    (this.scene.background as THREE.Color).copy(this.fog.color);
    this.fog.density = 0.017 - dawn * 0.004;
    this.moon.color.copy(MOON_COLOR).lerp(DAWN_LIGHT, dawn * 0.7);
    this.hemi.intensity = 0.55 + dawn * 0.6;
    this.sky.update(this.time, dawn, this.camera);
  }

  private updateCamera(delta: number): void {
    const fox = this.fox;
    const title = this.screen === 'title';
    const sway = title ? Math.sin(this.time * 0.25) * 0.8 : 0;
    const desiredX = fox.x * 0.55 + sway;
    const desiredY = (title ? 2.6 : 3.1) + fox.y * 0.35;
    const desiredZ = title ? 5.4 : 6.3;
    const k = delta > 0 ? 1 - Math.exp(-8 * delta) : 1;
    this.camera.position.x += (desiredX - this.camera.position.x) * k;
    this.camera.position.y += (desiredY - this.camera.position.y) * k;
    this.camera.position.z += (desiredZ - this.camera.position.z) * k;
    this.lookTarget.set(fox.x * 0.7, 1.0 + fox.y * 0.3, -9);

    this.trauma = Math.max(0, this.trauma - delta * 1.6);
    this.fovKick = Math.max(0, this.fovKick - delta * 1.4);
    const shake = this.reducedMotion ? 0 : this.trauma * this.trauma;
    this.camera.lookAt(this.lookTarget);
    if (shake > 0) {
      this.camera.position.x += (Math.sin(this.time * 61) * 0.18 + Math.sin(this.time * 37) * 0.1) * shake;
      this.camera.position.y += Math.sin(this.time * 53 + 1) * 0.14 * shake;
      this.camera.rotation.z += Math.sin(this.time * 47) * 0.03 * shake;
    }
    const speedFov = THREE.MathUtils.clamp((this.speed - RUN.startSpeed) * 0.42, 0, 12);
    const fov = 62 + (title ? 0 : speedFov) + this.fovKick * 8 + (this.dashTimer > 0 ? 4 : 0);
    if (Math.abs(this.camera.fov - fov) > 0.01) {
      this.camera.fov += (fov - this.camera.fov) * (delta > 0 ? 1 - Math.exp(-6 * delta) : 1);
      this.camera.updateProjectionMatrix();
    }
  }

  private resize(): void {
    const w = Math.max(1, Math.floor(this.canvas.clientWidth));
    const h = Math.max(1, Math.floor(this.canvas.clientHeight));
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const bw = Math.floor(w * dpr);
    const bh = Math.floor(h * dpr);
    if (this.canvas.width === bw && this.canvas.height === bh && this.lastHeight === bh) return;
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(dpr);
    this.composer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.track.setHaloScale(bh);
    this.particles.setScale(bh);
    this.lastHeight = bh;
  }

  private render(): void {
    this.renderer.info.reset();
    this.composer.render();
  }

  // ───────────────────────── test hooks & diagnostics ─────────────────────────

  /** Deterministically advance a run (used by named capture states). */
  private simulate(seconds: number, keepAlive = true): void {
    const dt = 1 / 60;
    for (let i = 0; i < seconds * 60; i++) {
      if (keepAlive) this.fox.invuln = 10;
      this.updatePlaying(dt);
      this.particles.update(dt, this.speed);
      if (this.screen !== 'playing') break;
    }
    if (keepAlive) this.fox.invuln = 0;
    this.fox.animate(0, this.speed, this.time);
  }

  private installTestHooks(): void {
    window.__THREE_GAME_TEST_HOOKS__ = {
      seed: (value: number) => {
        this.seedBase = value;
        this.runCount = 0;
        this.rng = createSeededRandom(value);
      },
      setState: (name: string) => {
        const known = ['title', 'active-play', 'dash', 'game-over', 'victory'];
        if (!known.includes(name)) throw new Error(`Unknown test state: ${name}`);
        this.pausedForScreenshot = false;
        if (name === 'title') {
          this.enterTitle();
          this.distance = 40;
          this.updateAttract(1 / 60);
        } else {
          this.startRun();
          this.hud.clearToast();
          if (name === 'active-play') {
            this.simulate(9);
            this.lives = 2;
          } else if (name === 'dash') {
            this.simulate(6);
            this.dash = 1;
            this.tryDash();
            this.simulate(0.8);
          } else if (name === 'game-over') {
            this.simulate(20);
            this.fireflyCount = Math.max(this.fireflyCount, 12);
            this.lives = 0;
            this.endRun(false, HIT_REASON.thorn);
            this.overDelay = 0;
            this.hud.showScreen('gameover');
          } else if (name === 'victory') {
            this.simulate(4);
            this.elapsed = RUN.dawnTime;
            this.endRun(true, '');
            this.overDelay = 0;
            this.hud.showScreen('gameover');
          }
          this.hud.clearToast();
        }
        this.updateAtmosphere();
        this.updateCamera(0);
        this.hud.update(
          {
            score: this.totalScore(),
            fireflies: this.fireflyCount,
            distance: this.distance,
            multiplier: this.multiplier(),
            timeLeft: RUN.dawnTime - this.elapsed,
            dawnProgress: Math.min(1, this.elapsed / RUN.dawnTime),
            speed: this.speed,
            lives: this.lives,
            dash: this.dashTimer > 0 ? this.dashTimer / DASH.duration : this.dash,
            dashing: this.dashTimer > 0,
          },
          0,
        );
        this.render();
        this.publishDiagnostics();
        return { state: name };
      },
      setPausedForScreenshot: (paused: boolean) => {
        this.pausedForScreenshot = paused;
      },
      setReducedMotion: (enabled: boolean) => {
        this.reducedMotion = enabled;
        if (enabled) this.fox.stabilize();
        this.render();
        this.publishDiagnostics();
      },
      hideDebugUi: () => {
        /* no debug UI in this build */
      },
    };
  }

  private publishDiagnostics(): void {
    const info = this.renderer.info;
    window.__THREE_GAME_DIAGNOSTICS__ = {
      frame: this.frame,
      elapsed: this.elapsed,
      score: this.totalScore(),
      targetScore: 0,
      complete: this.screen === 'gameover',
      state: this.screen,
      lives: this.lives,
      fireflies: this.fireflyCount,
      distance: this.distance,
      runSpeed: this.speed,
      dash: this.dash,
      dashing: this.dashTimer > 0,
      won: this.won,
      reason: this.lastReason,
      lane: this.fox.lane,
      upcoming: this.track.upcoming(this.distance),
      player: {
        position: { x: this.fox.x, y: this.fox.y, z: 0 },
        speed: this.speed,
        sliding: this.fox.sliding,
        grounded: this.fox.grounded,
      },
      renderer: {
        calls: info.render.calls,
        triangles: info.render.triangles,
        geometries: info.memory.geometries,
        textures: info.memory.textures,
      },
      canvas: {
        clientWidth: this.canvas.clientWidth,
        clientHeight: this.canvas.clientHeight,
        width: this.canvas.width,
        height: this.canvas.height,
        dpr: Math.min(window.devicePixelRatio || 1, 1.75),
      },
    };
  }
}
