import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Input } from '../core/Input';
import { Loop } from '../core/Loop';
import { createRenderer, PostChain, resizeRenderer } from '../core/Renderer';
import { Boss, type BossEvents } from '../entities/Boss';
import { RobotModel } from '../entities/Robot';
import { Audio } from '../systems/Audio';
import { BulletPool, BulletRenderer, outOfArena } from '../systems/Bullets';
import { Enemies, type Enemy, type EnemyContext } from '../systems/Enemies';
import { Fx } from '../systems/Fx';
import { Hud, type ArrowTarget } from '../ui/Hud';
import { createSeededRandom } from '../utils/random';
import { Arena, GATES } from '../world/Arena';
import {
  ARENA_HALF,
  BOSS,
  CAMERA,
  COLORS,
  ENEMY,
  FEEL,
  PLAYER,
  PLAYER_BOUND,
  POOL,
  SNIPER,
  WAVES,
  type EnemyKind,
} from './config';
import { applyUpgrade, baseStats, emptyTaken, rollUpgrades, UPGRADES, type PlayerStats, type UpgradeDef, type UpgradeId } from './Upgrades';
import { buildSpawnQueue, TOTAL_WAVES, WAVE_DEFS } from './Waves';

type Mode = 'title' | 'play' | 'upgrade' | 'result';
type Phase = 'wave' | 'rest' | 'bossIntro' | 'boss' | 'victoryOutro' | 'defeatOutro';

const KIND_COLOR: Record<EnemyKind, THREE.Color> = {
  rusher: new THREE.Color(COLORS.hacked).multiplyScalar(2),
  mini: new THREE.Color(COLORS.hacked).multiplyScalar(2),
  sniper: new THREE.Color(COLORS.telegraph).multiplyScalar(2),
  splitter: new THREE.Color(0xc04dff).multiplyScalar(2),
};
const CYAN = new THREE.Color(COLORS.playerBullet).multiplyScalar(2);
const ORANGE = new THREE.Color(COLORS.enemyBullet).multiplyScalar(2);
const WHITE = new THREE.Color(1.6, 1.6, 1.6);
const RED = new THREE.Color(COLORS.emergency).multiplyScalar(2);
const KIND_NAME: Record<'rusher' | 'sniper' | 'splitter', string> = { rusher: '돌진', sniper: '저격', splitter: '분열' };

export class Game {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(CAMERA.fov, 1, 0.5, 220);
  private readonly post: PostChain;
  private readonly input: Input;
  private readonly hud = new Hud();
  private readonly audio = new Audio();
  private readonly arena: Arena;
  private readonly robot = new RobotModel();
  private readonly enemies = new Enemies();
  private readonly boss = new Boss();
  private readonly fx: Fx;
  private readonly playerBullets = new BulletPool(POOL.playerBullets);
  private readonly enemyBullets = new BulletPool(POOL.enemyBullets);
  private readonly bulletRenderer: BulletRenderer;
  private readonly loop = new Loop(
    (dt, t) => this.update(dt, t),
    () => this.render(),
  );
  private rng = createSeededRandom(7);

  // player
  private px = 0;
  private pz = 6;
  private pvx = 0;
  private pvz = 0;
  private hp: number = PLAYER.maxHp;
  private stats: PlayerStats = baseStats();
  private taken = emptyTaken();
  private aimX = 0;
  private aimZ = -1;
  private aimDist = 6;
  private fireCooldown = 0;
  private dashTime = 0;
  private dashCd = 0;
  private dashDirX = 0;
  private dashDirZ = -1;
  private ghostTimer = 0;
  private invuln = 0;
  private hurtTint = 0;
  private lowerYaw = Math.PI;
  private recoil = 0;
  private muzzleLight: THREE.PointLight;
  private readonly ghosts: Array<{ obj: THREE.Group; mat: THREE.MeshBasicMaterial; life: number }> = [];
  private ghostIndex = 0;

  // run state
  private mode: Mode = 'title';
  private phase: Phase = 'wave';
  private paused = false;
  private waveIndex = 0;
  private queue: EnemyKind[][] = [];
  private queued = 0;
  private spawnTimer = 0;
  private restTimer = 0;
  private outroTimer = 0;
  private runTime = 0;
  private kills = 0;
  private shotsFired = 0;
  private shotsHit = 0;
  private score = 0;
  private options: UpgradeDef[] = [];
  private pickLock = 0;
  private victory = false;

  // feel
  private hitstop = 0;
  private hitstopGap = 0;
  private slowmo = 0;
  private trauma = 0;
  private fovPunch = 0;
  private shakeClock = 0;
  private ambientTime = 0;
  private readonly camTarget = new THREE.Vector3(0, 0, 6);
  private readonly camOffset: THREE.Vector3;

  // diagnostics / test
  private frame = 0;
  private fps = 60;
  private pausedForScreenshot = false;
  private reducedMotion = false;
  private invulnerableCheat = false;
  private minTelegraph = Infinity;
  private sniperShots = 0;
  private playerHitsBy = { contact: 0, sniper: 0, boss: 0, bossContact: 0 };

  private readonly raycaster = new THREE.Raycaster();
  private readonly ndc = new THREE.Vector2();
  private readonly aimPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.1);
  private readonly tmpV = new THREE.Vector3();
  private readonly tmpV2 = new THREE.Vector3();
  private readonly arrowTargets: ArrowTarget[] = [];

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.renderer = createRenderer(canvas);
    this.renderer.info.autoReset = false;
    this.post = new PostChain(this.renderer, this.scene, this.camera);
    this.scene.background = new THREE.Color(0x05070a);
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.28;
    pmrem.dispose();

    this.arena = new Arena(createSeededRandom(99));
    this.enemyCtx.arena = this.arena;
    this.scene.add(this.arena.group);
    this.fx = new Fx(this.rng);
    this.bulletRenderer = new BulletRenderer(this.fx.glowTex, this.fx.streakTex);
    this.scene.add(this.enemies.group, this.boss.group, this.robot.root, this.fx.group, this.bulletRenderer.group);

    this.muzzleLight = new THREE.PointLight(COLORS.playerBullet, 0, 7, 1.5);
    this.robot.muzzle.add(this.muzzleLight);
    // readability at an 18 m camera height: model drawn 1.3x, hitbox unchanged
    this.robot.root.scale.setScalar(1.3);

    for (let i = 0; i < 6; i += 1) {
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(COLORS.playerBullet).multiplyScalar(0.9),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const obj = this.robot.createGhost(mat);
      obj.scale.setScalar(1.3);
      obj.visible = false;
      this.scene.add(obj);
      this.ghosts.push({ obj, mat, life: 0 });
    }

    const pitch = THREE.MathUtils.degToRad(CAMERA.pitchDeg);
    this.camOffset = new THREE.Vector3(0, CAMERA.height, CAMERA.height / Math.tan(pitch));

    this.input = new Input(
      canvas,
      this.el('#stick-move'),
      this.el('#stick-aim'),
      this.el('#dash-button'),
    );
    this.input.onFirstGesture = () => this.audio.unlock();
    this.audio.setRng(this.rng);

    this.el('#start-button').addEventListener('click', () => this.startRun());
    this.el('#restart-button').addEventListener('click', () => this.startRun());
    this.el('#resume-button').addEventListener('click', () => this.setPaused(false));
    this.el('#quit-button').addEventListener('click', () => {
      this.setPaused(false);
      this.startRun();
    });
    this.el('#pause-button').addEventListener('click', () => this.setPaused(!this.paused));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.mode === 'play') this.setPaused(true);
    });
    window.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') this.hud.setTouch(true);
    });
    if (window.matchMedia('(pointer: coarse)').matches) this.hud.setTouch(true);

    this.resetRun();
    this.mode = 'title';
    this.hud.show('title');
    this.hud.setHudVisible(false);
    this.snapCamera();
    resizeRenderer(this.renderer, this.camera, this.post, 2);
    this.installTestHooks();
    this.publishDiagnostics();
  }

  start(): void {
    this.loop.start();
  }

  dispose(): void {
    this.loop.stop();
    this.input.dispose();
    this.audio.dispose();
    this.renderer.dispose();
  }

  // ------------------------------------------------------------------ flow

  private resetRun(): void {
    this.enemies.clear();
    this.playerBullets.clear();
    this.enemyBullets.clear();
    this.fx.clear();
    this.boss.reset();
    this.stats = baseStats();
    this.taken = emptyTaken();
    this.hp = PLAYER.maxHp;
    this.px = 0;
    this.pz = 6;
    this.pvx = 0;
    this.pvz = 0;
    this.aimX = 0;
    this.aimZ = -1;
    this.fireCooldown = 0;
    this.dashTime = 0;
    this.dashCd = 0;
    this.invuln = 0;
    this.hurtTint = 0;
    this.recoil = 0;
    this.waveIndex = 0;
    this.queue = [];
    this.queued = 0;
    this.runTime = 0;
    this.kills = 0;
    this.shotsFired = 0;
    this.shotsHit = 0;
    this.score = 0;
    this.hitstop = 0;
    this.slowmo = 0;
    this.trauma = 0;
    this.fovPunch = 0;
    this.victory = false;
    this.paused = false;
    this.minTelegraph = Infinity;
    this.sniperShots = 0;
    this.playerHitsBy = { contact: 0, sniper: 0, boss: 0, bossContact: 0 };
    for (const g of this.ghosts) {
      g.life = 0;
      g.obj.visible = false;
    }
    this.robot.root.visible = true;
    this.robot.setHurtTint(0);
    this.hud.resetCache();
    this.hud.clearBanner();
    this.hud.setBadges(this.taken, UPGRADES);
    this.hud.setBoss(false, 1, false, false);
    this.input.resetHeld();
    this.updateRobotVisual(0);
    this.bulletRenderer.draw(this.playerBullets, this.enemyBullets, 0);
    this.drawTelegraphs();
    this.snapCamera();
  }

  private startRun(): void {
    this.audio.unlock();
    this.audio.ui();
    this.resetRun();
    this.mode = 'play';
    this.hud.show('none');
    this.hud.setHudVisible(true);
    this.hud.setPlaying(true);
    this.startWave(0);
  }

  private startWave(i: number): void {
    this.waveIndex = i;
    this.phase = 'wave';
    const def = WAVE_DEFS[i];
    this.queue = buildSpawnQueue(def, this.rng);
    this.queued = this.queue.reduce((a, g) => a + g.length, 0);
    this.spawnTimer = 1.0;
    const parts: string[] = [];
    for (const k of ['rusher', 'sniper', 'splitter'] as const) if (def[k] > 0) parts.push(`${KIND_NAME[k]} ${def[k]}`);
    this.hud.showBanner(`웨이브 ${i + 1}`, parts.join(' · '), false, 2000);
    this.audio.waveStart();
    this.audio.setIntensity(i / TOTAL_WAVES);
  }

  private waveCleared(): void {
    this.phase = 'rest';
    this.restTimer = WAVES.restTime;
    const bonus = 250 * (this.waveIndex + 1);
    this.score += bonus;
    this.hud.showBanner(`웨이브 ${this.waveIndex + 1} 정리`, `보너스 +${bonus} · ${WAVES.restTime}초 정비 후 강화 선택`, false, 2400);
    this.audio.waveClear();
  }

  private openUpgrade(): void {
    this.mode = 'upgrade';
    this.options = rollUpgrades(this.taken, this.rng);
    this.playerBullets.clear();
    this.enemyBullets.clear();
    this.bulletRenderer.draw(this.playerBullets, this.enemyBullets, this.ambientTime);
    this.hud.clearBanner();
    this.pickLock = 0.35; // ignore held keys/clicks from combat for a moment
    this.hud.showCards(this.options, this.taken, this.waveIndex + 1, (i) => this.pick(i));
    this.hud.show('upgrade');
    this.hud.setPlaying(false);
    this.input.resetHeld();
  }

  private pick(i: number): void {
    if (this.mode !== 'upgrade' || this.pickLock > 0) return;
    const opt = this.options[i];
    if (!opt) return;
    this.hud.armCard(i);
    applyUpgrade(opt.id, this.stats);
    this.taken[opt.id] += 1;
    if (opt.id === 'heal') {
      if (this.hp >= PLAYER.maxHp) this.score += 300;
      this.hp = Math.min(PLAYER.maxHp, this.hp + 2);
    }
    this.hud.setBadges(this.taken, UPGRADES);
    this.audio.pick();
    this.mode = 'play';
    this.hud.show('none');
    this.hud.setPlaying(true);
    this.input.resetHeld();
    if (this.waveIndex + 1 < TOTAL_WAVES) this.startWave(this.waveIndex + 1);
    else this.startBoss();
  }

  private startBoss(): void {
    this.phase = 'bossIntro';
    this.waveIndex = TOTAL_WAVES;
    this.boss.spawn();
    this.hud.showBanner('경고: 관제 코어 접근', '돌진 후 코어가 노출된 순간을 노려라', true, 2800);
    this.audio.bossTell();
    this.audio.setIntensity(1);
  }

  private finishRun(victory: boolean): void {
    this.mode = 'result';
    this.victory = victory;
    this.hud.setPlaying(false);
    this.hud.setHudVisible(false);
    const wave = victory ? '보스 격파' : this.waveIndex >= TOTAL_WAVES ? '보스' : `${this.waveIndex + 1}`;
    this.hud.showResult({
      victory,
      time: this.runTime,
      kills: this.kills,
      accuracy: this.shotsFired > 0 ? this.shotsHit / this.shotsFired : 0,
      wave,
      score: this.score,
    });
    this.hud.show('result');
    if (victory) this.audio.victory();
    else this.audio.defeat();
  }

  private setPaused(p: boolean): void {
    if (this.mode !== 'play') return;
    this.paused = p;
    this.hud.show(p ? 'pause' : 'none');
    this.hud.setPlaying(!p);
    this.input.resetHeld();
  }

  // ------------------------------------------------------------------ loop

  private update(dt: number, _t: number): void {
    this.frame += 1;
    this.fps += (1 / Math.max(1e-4, dt) - this.fps) * 0.05;
    resizeRenderer(this.renderer, this.camera, this.post, 2);
    if (this.pausedForScreenshot) {
      this.publishDiagnostics();
      return;
    }
    this.input.poll();
    this.handleKeys();

    const ambientDt = this.reducedMotion ? 0 : dt;
    this.ambientTime += ambientDt;
    const alarm = this.phase === 'boss' || this.phase === 'bossIntro' ? 1 : this.waveIndex / TOTAL_WAVES;
    this.arena.update(this.ambientTime, alarm);

    if (this.mode === 'play' && !this.paused) {
      this.stepPlay(dt);
    } else if (this.mode === 'upgrade') {
      this.pickLock = Math.max(0, this.pickLock - dt);
      this.fx.update(dt * 0.3);
    }

    this.updateCamera(dt);
    this.updateHud();
    this.publishDiagnostics();
  }

  private handleKeys(): void {
    const keys = this.input.consumePressed();
    for (const code of keys) {
      if (code === 'KeyM') this.hud.setMuted(this.audio.toggleMute());
      if (this.mode === 'title' && (code === 'Enter' || code === 'NumpadEnter')) this.startRun();
      else if (this.mode === 'result' && (code === 'KeyR' || code === 'Enter' || code === 'NumpadEnter')) this.startRun();
      else if (this.mode === 'play' && (code === 'KeyP' || code === 'Escape')) this.setPaused(!this.paused);
      else if (this.mode === 'upgrade') {
        const idx = code === 'Digit1' || code === 'Numpad1' ? 0 : code === 'Digit2' || code === 'Numpad2' ? 1 : code === 'Digit3' || code === 'Numpad3' ? 2 : -1;
        if (idx >= 0) this.pick(idx);
      }
    }
  }

  private stepPlay(dt: number): void {
    // time scale: hitstop (40 ms freeze) and boss-kill slow motion, both in real time
    let scale = 1;
    if (this.hitstop > 0) {
      this.hitstop -= dt;
      scale = FEEL.hitstopScale;
    }
    if (this.slowmo > 0) {
      this.slowmo -= dt;
      scale = Math.min(scale, FEEL.bossSlowmoScale);
    }
    this.hitstopGap = Math.max(0, this.hitstopGap - dt);
    const gdt = dt * scale;
    const alive = this.phase !== 'defeatOutro';
    if (this.phase !== 'victoryOutro' && this.phase !== 'defeatOutro') this.runTime += gdt;

    if (alive) this.updatePlayer(gdt, dt);
    this.updateWaves(gdt);
    this.enemyCtx.px = this.px;
    this.enemyCtx.pz = this.pz;
    this.enemies.update(gdt, this.ambientTime, this.enemyCtx);
    if (this.boss.active) {
      this.boss.update(gdt, this.ambientTime, this.px, this.pz, this.bossEvents);
      if (this.phase === 'bossIntro' && this.boss.state !== 'enter') this.phase = 'boss';
    }
    this.updatePlayerBullets(gdt);
    this.updateEnemyBullets(gdt);
    if (alive) this.updateContacts();
    this.fx.update(gdt);
    this.updateGhosts(dt);
    this.drawTelegraphs();
    this.bulletRenderer.draw(this.playerBullets, this.enemyBullets, this.ambientTime);

    if (this.phase === 'victoryOutro' || this.phase === 'defeatOutro') {
      this.outroTimer -= dt;
      if (this.outroTimer <= 0) this.finishRun(this.phase === 'victoryOutro');
    }
  }

  // ------------------------------------------------------------------ player

  private updatePlayer(gdt: number, realDt: number): void {
    const inp = this.input;
    // aim
    if (inp.touchMode) {
      if (inp.touchAim) {
        this.aimX = inp.touchAimX;
        this.aimZ = inp.touchAimY;
        this.aimDist = 7;
      } else if (Math.hypot(this.pvx, this.pvz) > 0.5) {
        const l = Math.hypot(this.pvx, this.pvz);
        this.aimX += (this.pvx / l - this.aimX) * Math.min(1, realDt * 8);
        this.aimZ += (this.pvz / l - this.aimZ) * Math.min(1, realDt * 8);
        const n = Math.hypot(this.aimX, this.aimZ) || 1;
        this.aimX /= n;
        this.aimZ /= n;
      }
    } else {
      this.ndc.set((inp.mouseX / window.innerWidth) * 2 - 1, -(inp.mouseY / window.innerHeight) * 2 + 1);
      this.raycaster.setFromCamera(this.ndc, this.camera);
      if (this.raycaster.ray.intersectPlane(this.aimPlane, this.tmpV)) {
        const dx = this.tmpV.x - this.px;
        const dz = this.tmpV.z - this.pz;
        const d = Math.hypot(dx, dz);
        if (d > 0.3) {
          this.aimX = dx / d;
          this.aimZ = dz / d;
        }
        this.aimDist = d;
      }
    }

    // dash
    this.dashCd = Math.max(0, this.dashCd - gdt);
    if (inp.consumeDash() && this.dashCd <= 0 && this.dashTime <= 0) {
      const ml = Math.hypot(inp.moveX, inp.moveZ);
      if (ml > 0.2) {
        this.dashDirX = inp.moveX / ml;
        this.dashDirZ = inp.moveZ / ml;
      } else {
        this.dashDirX = this.aimX;
        this.dashDirZ = this.aimZ;
      }
      this.dashTime = PLAYER.dashTime;
      this.dashCd = this.stats.dashCooldown;
      this.ghostTimer = 0;
      this.fovPunch = Math.min(8, this.fovPunch + 5);
      this.audio.dash();
      this.fx.ring(this.px, this.pz, 0.4, 1.8, 0.25, CYAN);
    }

    if (this.dashTime > 0) {
      const sp = PLAYER.dashDistance / PLAYER.dashTime;
      this.pvx = this.dashDirX * sp;
      this.pvz = this.dashDirZ * sp;
      this.dashTime -= gdt;
      this.ghostTimer -= gdt;
      if (this.ghostTimer <= 0) {
        this.spawnGhost();
        this.ghostTimer = 0.03;
      }
      this.fx.spark(this.px, 0.4, this.pz, Math.atan2(-this.dashDirX, -this.dashDirZ), 0.5, 2, 3, 7, CYAN, 0.25, 0.08);
      if (this.dashTime <= 0) {
        // carry a little momentum out of the dash
        const keep = this.stats.speed;
        this.pvx = this.dashDirX * keep;
        this.pvz = this.dashDirZ * keep;
      }
    } else {
      // 0 → top speed in 0.08 s (spec); same rate for braking
      const tx = inp.moveX * this.stats.speed;
      const tz = inp.moveZ * this.stats.speed;
      const maxDelta = (this.stats.speed / PLAYER.accelTime) * gdt;
      let dx = tx - this.pvx;
      let dz = tz - this.pvz;
      const dl = Math.hypot(dx, dz);
      if (dl > maxDelta) {
        dx = (dx / dl) * maxDelta;
        dz = (dz / dl) * maxDelta;
      }
      this.pvx += dx;
      this.pvz += dz;
    }

    this.px += this.pvx * gdt;
    this.pz += this.pvz * gdt;
    this.px = Math.max(-PLAYER_BOUND, Math.min(PLAYER_BOUND, this.px));
    this.pz = Math.max(-PLAYER_BOUND, Math.min(PLAYER_BOUND, this.pz));
    this.tmpV.set(this.px, 0, this.pz);
    if (this.arena.resolveCircle(this.tmpV, PLAYER.radius)) {
      this.px = this.tmpV.x;
      this.pz = this.tmpV.z;
    }

    this.invuln = Math.max(0, this.invuln - gdt);
    this.hurtTint = Math.max(0, this.hurtTint - realDt * 4);

    // fire
    this.fireCooldown -= gdt;
    const canFire = this.phase !== 'victoryOutro';
    if (inp.firing && canFire) {
      let guard = 0;
      while (this.fireCooldown <= 0 && guard < 4) {
        this.fire();
        this.fireCooldown += 1 / this.stats.fireRate;
        guard += 1;
      }
    } else if (this.fireCooldown < 0) {
      this.fireCooldown = 0;
    }
    this.recoil = Math.max(0, this.recoil - realDt * 10);
    const ml = this.muzzleLight;
    ml.intensity = Math.max(0, ml.intensity - realDt * 160);

    this.updateRobotVisual(gdt);
  }

  private fire(): void {
    this.robot.root.updateMatrixWorld(true);
    this.robot.muzzle.getWorldPosition(this.tmpV2);
    const mx = this.tmpV2.x;
    const mz = this.tmpV2.z;
    // aim from the muzzle at the cursor point so shots land where the reticle is
    let bx = this.aimX;
    let bz = this.aimZ;
    if (this.aimDist > 2.2 && !this.input.touchMode) {
      const tx = this.px + this.aimX * this.aimDist - mx;
      const tz = this.pz + this.aimZ * this.aimDist - mz;
      const l = Math.hypot(tx, tz) || 1;
      bx = tx / l;
      bz = tz / l;
    }
    const base = Math.atan2(bx, bz);
    const spread = THREE.MathUtils.degToRad(PLAYER.spreadDeg);
    const n = this.stats.shots;
    for (let s = 0; s < n; s += 1) {
      const fan = n > 1 ? (s === 0 ? -1 : 1) * THREE.MathUtils.degToRad(5) : 0;
      const a = base + fan + (this.rng() * 2 - 1) * spread;
      const b = this.playerBullets.spawn();
      if (!b) break;
      b.dx = Math.sin(a);
      b.dz = Math.cos(a);
      b.vx = b.dx * PLAYER.bulletSpeed;
      b.vz = b.dz * PLAYER.bulletSpeed;
      b.x = mx;
      b.z = mz;
      b.life = PLAYER.bulletLife;
      b.pierce = this.stats.pierce;
      b.damage = PLAYER.bulletDamage;
      b.radius = 0.2;
      this.shotsFired += 1;
    }
    this.recoil = 1;
    this.muzzleLight.intensity = 14;
    this.fx.flashAt(mx, mz, 0.42, 0.05, CYAN, 1.12);
    this.fx.spark(mx, 1.1, mz, base, 0.35, 2, 6, 12, CYAN, 0.08, 0.06);
    this.audio.shoot();
  }

  private updateRobotVisual(dt: number): void {
    const r = this.robot;
    r.root.position.set(this.px, 0, this.pz);
    const sp = Math.hypot(this.pvx, this.pvz);
    if (sp > 0.6) {
      const target = Math.atan2(this.pvx, this.pvz);
      let diff = target - this.lowerYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.lowerYaw += diff * Math.min(1, dt * 14);
    }
    r.lower.rotation.y = this.lowerYaw;
    r.upper.rotation.y = Math.atan2(this.aimX, this.aimZ);
    r.upper.position.x = -this.aimX * this.recoil * 0.06;
    r.upper.position.z = -this.aimZ * this.recoil * 0.06;
    r.animate(this.ambientTime, Math.min(1, sp / PLAYER.speed));
    // hurt blink: 1 s of 12 Hz flicker (spec)
    const blinking = this.invuln > 0 && this.dashTime <= 0 && this.hp > 0;
    r.root.visible = !blinking || Math.floor(this.invuln * 24) % 2 === 0;
    r.setHurtTint(this.hurtTint);
  }

  private spawnGhost(): void {
    const g = this.ghosts[this.ghostIndex];
    this.ghostIndex = (this.ghostIndex + 1) % this.ghosts.length;
    g.obj.position.set(this.px, 0, this.pz);
    g.obj.children[0].rotation.y = this.robot.lower.rotation.y;
    g.obj.children[1].rotation.y = this.robot.upper.rotation.y;
    g.obj.visible = true;
    g.life = 0.22;
  }

  private updateGhosts(dt: number): void {
    for (const g of this.ghosts) {
      if (g.life <= 0) continue;
      g.life -= dt;
      g.mat.opacity = Math.max(0, g.life / 0.22) * 0.45;
      if (g.life <= 0) g.obj.visible = false;
    }
  }

  private get playerVulnerable(): boolean {
    return this.invuln <= 0 && this.dashTime <= 0 && !this.invulnerableCheat && this.hp > 0;
  }

  private damagePlayer(source: 'contact' | 'sniper' | 'boss' | 'bossContact'): void {
    if (!this.playerVulnerable) return;
    this.hp -= 1;
    this.playerHitsBy[source] += 1;
    this.invuln = PLAYER.hurtInvuln;
    this.hurtTint = 1;
    this.trauma = Math.min(1, this.trauma + FEEL.traumaHurt);
    this.hitstop = Math.max(this.hitstop, 0.07);
    this.audio.hurt();
    this.hud.hurt();
    this.fx.spark(this.px, 1, this.pz, 0, Math.PI, 16, 4, 10, RED, 0.35);
    this.fx.ring(this.px, this.pz, 0.4, 2.6, 0.3, RED);
    if (this.hp <= 0) {
      this.hp = 0;
      this.phase = 'defeatOutro';
      this.outroTimer = 1.8;
      this.robot.root.visible = false;
      this.fx.explosion(this.px, this.pz, 2, CYAN);
      this.fx.explosion(this.px, this.pz, 1.2, ORANGE);
      this.trauma = 1;
      this.slowmo = 0.5;
      this.audio.kill(true);
      this.hud.whiteFlash(0.5, 200);
    }
  }

  // ------------------------------------------------------------------ waves

  private updateWaves(gdt: number): void {
    if (this.phase === 'wave') {
      this.spawnTimer -= gdt;
      if (this.spawnTimer <= 0 && this.queue.length > 0 && this.enemies.count < 42) {
        const group = this.queue.shift()!;
        this.queued -= group.length;
        this.spawnGroup(group);
        const base = WAVES.spawnInterval - this.waveIndex * 0.07;
        this.spawnTimer = base * (0.8 + this.rng() * 0.4) * (0.6 + group.length * 0.3);
      }
      if (this.queue.length === 0 && this.enemies.count === 0) this.waveCleared();
    } else if (this.phase === 'rest') {
      this.restTimer -= gdt;
      if (this.restTimer <= 0) this.openUpgrade();
    }
  }

  private spawnGroup(group: EnemyKind[]): void {
    // prefer gates whose deck entrance is off-screen (spec: enemies appear off-screen)
    const candidates: number[] = [];
    let farthest = 0;
    let farD = -1;
    for (let g = 0; g < GATES.length; g += 1) {
      const gate = GATES[g];
      this.tmpV.set(Math.sign(gate.x) * (ARENA_HALF - 0.5), 1, Math.sign(gate.z) * (ARENA_HALF - 0.5)).project(this.camera);
      const onScreen = Math.abs(this.tmpV.x) < 1.02 && Math.abs(this.tmpV.y) < 1.02;
      const d = Math.hypot(gate.x - this.px, gate.z - this.pz);
      if (!onScreen && d > 12) candidates.push(g);
      if (d > farD) {
        farD = d;
        farthest = g;
      }
    }
    const gi = candidates.length > 0 ? candidates[Math.floor(this.rng() * candidates.length)] : farthest;
    const gate = GATES[gi];
    const lateralX = gate.x === 0 ? 1 : 0;
    const lateralZ = gate.z === 0 ? 1 : 0;
    for (let i = 0; i < group.length; i += 1) {
      const off = (this.rng() - 0.5) * 3.2;
      const back = i * 1.2;
      this.enemies.spawn(
        group[i],
        gate.x + lateralX * off + Math.sign(gate.x) * back,
        gate.z + lateralZ * off + Math.sign(gate.z) * back,
        this.rng,
      );
    }
  }

  // ------------------------------------------------------------------ combat

  private readonly enemyCtx: EnemyContext = {
    px: 0,
    pz: 0,
    rng: () => this.rng(),
    arena: null as unknown as Arena,
    fireSniper: (e, dx, dz, tele) => {
      const b = this.enemyBullets.spawn();
      if (!b) return;
      b.x = e.x + dx * 1.3;
      b.z = e.z + dz * 1.3;
      b.dx = dx;
      b.dz = dz;
      b.vx = dx * SNIPER.bulletSpeed;
      b.vz = dz * SNIPER.bulletSpeed;
      b.life = 2;
      b.radius = 0.26;
      b.source = 1;
      this.sniperShots += 1;
      this.minTelegraph = Math.min(this.minTelegraph, tele);
      this.fx.flashAt(b.x, b.z, 0.9, 0.08, ORANGE, 1.2);
      this.fx.spark(b.x, 1.2, b.z, Math.atan2(dx, dz), 0.3, 6, 6, 14, ORANGE, 0.15);
      this.audio.sniperFire();
    },
    onAimStart: () => this.audio.sniperCharge(),
    onAimLock: () => this.audio.sniperLock(),
  };

  private readonly bossEvents: BossEvents = {
    fireRing: (x, z, count, offset, speed) => {
      for (let i = 0; i < count; i += 1) {
        const a = offset + (i / count) * Math.PI * 2;
        const b = this.enemyBullets.spawn();
        if (!b) return;
        b.dx = Math.sin(a);
        b.dz = Math.cos(a);
        b.x = x + b.dx * 2;
        b.z = z + b.dz * 2;
        b.vx = b.dx * speed;
        b.vz = b.dz * speed;
        b.life = 6;
        b.radius = 0.24;
        b.source = 2;
      }
      this.fx.ring(x, z, 1, 3.2, 0.25, ORANGE);
      this.audio.bossRing();
    },
    summon: (x, z, count) => {
      for (let i = 0; i < count; i += 1) {
        const a = (i / count) * Math.PI * 2 + this.rng();
        const sx = Math.max(-ARENA_HALF + 1, Math.min(ARENA_HALF - 1, x + Math.sin(a) * 2.8));
        const sz = Math.max(-ARENA_HALF + 1, Math.min(ARENA_HALF - 1, z + Math.cos(a) * 2.8));
        const e = this.enemies.spawn(i % 3 === 2 && this.boss.phase2 ? 'splitter' : 'rusher', sx, sz, this.rng);
        if (e) {
          e.kx = Math.sin(a) * 6;
          e.kz = Math.cos(a) * 6;
          this.fx.flashAt(sx, sz, 1.4, 0.2, KIND_COLOR.rusher, 1);
        }
      }
    },
    tell: (kind) => {
      this.audio.bossTell();
      if (kind === 'barrage') this.fx.ring(this.boss.x, this.boss.z, 4.5, 1.2, 0.75, ORANGE);
      if (kind === 'summon') this.fx.ring(this.boss.x, this.boss.z, 0.8, 4, 0.6, KIND_COLOR.rusher);
    },
    chargeStart: () => {
      this.audio.bossCharge();
      this.trauma = Math.min(1, this.trauma + 0.25);
    },
    chargeCrash: (x, z) => {
      this.trauma = Math.min(1, this.trauma + 0.45);
      this.fx.spark(x, 1.5, z, 0, Math.PI, 24, 4, 12, ORANGE, 0.4);
      this.fx.ring(x, z, 1, 5, 0.35, ORANGE);
      this.audio.kill(true);
    },
    resolve: (pos, r) => this.arena.resolveCircle(pos, r),
    phaseShift: () => {
      this.hud.showBanner('코어 과부하!', '패턴이 빨라집니다', true, 2000);
      this.hud.whiteFlash(0.35, 160);
      this.fx.ring(this.boss.x, this.boss.z, 1, 9, 0.6, KIND_COLOR.rusher);
      this.trauma = Math.min(1, this.trauma + 0.4);
      this.audio.bossCharge();
      this.enemyBullets.clear();
    },
  };

  private updatePlayerBullets(gdt: number): void {
    const pool = this.playerBullets;
    const list = this.enemies.list;
    for (let i = 0; i < pool.count; ) {
      const b = pool.items[i];
      b.x += b.vx * gdt;
      b.z += b.vz * gdt;
      b.life -= gdt;
      b.age += gdt;
      let consumed = false;
      if (b.life <= 0 || outOfArena(b.x, b.z, 1)) {
        consumed = true;
      } else if (this.arena.pointBlocked(b.x, b.z)) {
        consumed = true;
        this.fx.spark(b.x, 1.1, b.z, Math.atan2(-b.dx, -b.dz), 0.9, 4, 2, 6, CYAN, 0.18, 0.06);
      } else {
        for (let j = 0; j < this.enemies.count; j += 1) {
          const e = list[j];
          if (e.id === b.hit0 || e.id === b.hit1 || e.id === b.hit2) continue;
          const rr = e.radius + b.radius;
          const dx = e.x - b.x;
          const dz = e.z - b.z;
          if (dx * dx + dz * dz > rr * rr) continue;
          // hit
          if (!b.hitAny) {
            b.hitAny = true;
            this.shotsHit += 1;
          }
          this.enemies.hit(e, b.damage, b.dx, b.dz);
          this.fx.spark(b.x, 1.1, b.z, Math.atan2(-b.dx, -b.dz), 0.8, 5, 3, 9, WHITE, 0.16, 0.07);
          this.audio.hit();
          if (e.hp <= 0) {
            this.killEnemy(j, true);
            j -= 1; // swap-removed: re-check this slot
          }
          if (b.pierce > 0) {
            b.pierce -= 1;
            if (b.hit0 < 0) b.hit0 = e.id;
            else if (b.hit1 < 0) b.hit1 = e.id;
            else b.hit2 = e.id;
          } else {
            consumed = true;
            break;
          }
        }
        if (!consumed && this.boss.active && this.boss.state !== 'dead') {
          const rr = BOSS.radius + b.radius;
          const dx = this.boss.x - b.x;
          const dz = this.boss.z - b.z;
          if (dx * dx + dz * dz < rr * rr) {
            consumed = true;
            const dmg = this.boss.damage(b.damage);
            if (!b.hitAny) {
              b.hitAny = true;
              this.shotsHit += 1;
            }
            if (dmg >= 1) {
              this.fx.spark(b.x, 1.6, b.z, Math.atan2(-b.dx, -b.dz), 0.9, 7, 4, 11, WHITE, 0.2, 0.08);
              this.audio.hit();
            } else {
              this.fx.spark(b.x, 1.6, b.z, Math.atan2(-b.dx, -b.dz), 1.2, 3, 3, 7, CYAN, 0.12, 0.05);
              this.audio.armorHit();
            }
            this.score += Math.round(dmg * 10);
            if (this.boss.hp <= 0) this.killBoss();
          }
        }
      }
      if (consumed) pool.removeAt(i);
      else i += 1;
    }
  }

  private updateEnemyBullets(gdt: number): void {
    const pool = this.enemyBullets;
    for (let i = 0; i < pool.count; ) {
      const b = pool.items[i];
      b.x += b.vx * gdt;
      b.z += b.vz * gdt;
      b.life -= gdt;
      let consumed = b.life <= 0 || outOfArena(b.x, b.z, 2);
      if (!consumed && this.arena.pointBlocked(b.x, b.z)) {
        consumed = true;
        this.fx.spark(b.x, 1.1, b.z, Math.atan2(-b.dx, -b.dz), 1, 4, 2, 5, ORANGE, 0.16, 0.06);
      }
      if (!consumed && this.phase !== 'defeatOutro') {
        const rr = 0.38 + b.radius; // forgiving hitbox (smaller than the robot model)
        const dx = this.px - b.x;
        const dz = this.pz - b.z;
        if (dx * dx + dz * dz < rr * rr && this.playerVulnerable) {
          consumed = true;
          this.damagePlayer(b.source === 1 ? 'sniper' : 'boss');
        }
      }
      if (consumed) pool.removeAt(i);
      else i += 1;
    }
  }

  private updateContacts(): void {
    const list = this.enemies.list;
    for (let j = 0; j < this.enemies.count; j += 1) {
      const e = list[j];
      const rr = e.radius + PLAYER.radius * 0.75;
      const dx = e.x - this.px;
      const dz = e.z - this.pz;
      const d2 = dx * dx + dz * dz;
      if (d2 > rr * rr) continue;
      const d = Math.sqrt(d2) || 1e-3;
      if (this.playerVulnerable) {
        this.damagePlayer('contact');
        if (e.kind === 'rusher' || e.kind === 'mini') {
          // rammer detonates on impact
          this.killEnemy(j, false);
          j -= 1;
          continue;
        }
      }
      // shove apart
      e.kx += (dx / d) * 6;
      e.kz += (dz / d) * 6;
    }
    if (this.boss.active && this.boss.state !== 'dead') {
      const rr = BOSS.radius + PLAYER.radius * 0.7;
      const dx = this.px - this.boss.x;
      const dz = this.pz - this.boss.z;
      const d = Math.hypot(dx, dz);
      if (d < rr) {
        this.damagePlayer('bossContact');
        const n = d || 1e-3;
        this.px = this.boss.x + (dx / n) * rr;
        this.pz = this.boss.z + (dz / n) * rr;
        this.pvx += (dx / n) * 10;
        this.pvz += (dz / n) * 10;
      }
    }
  }

  private killEnemy(index: number, byPlayer: boolean): void {
    const e: Enemy = this.enemies.list[index];
    const color = KIND_COLOR[e.kind];
    const y = e.kind === 'sniper' ? 1.25 : 1;
    const scale = e.kind === 'splitter' ? 1.4 : e.kind === 'mini' ? 0.7 : 1;
    this.fx.explosion(e.x, e.z, scale, color, y);
    this.audio.kill();
    if (this.hitstopGap <= 0) {
      this.hitstop = Math.max(this.hitstop, FEEL.killHitstop);
      this.hitstopGap = FEEL.hitstopMinGap;
    }
    this.trauma = Math.min(1, this.trauma + FEEL.traumaKill * (byPlayer ? 1 : 0.5));
    const kind = e.kind;
    const ex = e.x;
    const ez = e.z;
    if (byPlayer) {
      this.kills += 1;
      this.score += ENEMY[kind].score;
    }
    this.enemies.removeAt(index);
    if (kind === 'splitter') {
      // splits into two small rushers flung sideways
      let dx = this.px - ex;
      let dz = this.pz - ez;
      const l = Math.hypot(dx, dz) || 1;
      dx /= l;
      dz /= l;
      for (const side of [-1, 1]) {
        const m = this.enemies.spawn('mini', ex - dz * side * 0.6, ez + dx * side * 0.6, this.rng);
        if (m) {
          m.kx = -dz * side * 7;
          m.kz = dx * side * 7;
          m.spawnT = 0.6;
          m.entered = true;
        }
      }
    }
  }

  private killBoss(): void {
    const bx = this.boss.x;
    const bz = this.boss.z;
    this.boss.kill();
    this.slowmo = FEEL.bossSlowmo;
    this.trauma = 1;
    this.score += BOSS.score + this.hp * 500;
    this.kills += 1;
    this.fx.explosion(bx, bz, 3.2, KIND_COLOR.rusher, 2.2);
    this.fx.explosion(bx, bz, 2.2, ORANGE, 2.4);
    this.fx.explosion(bx, bz, 1.6, WHITE, 2.6);
    this.fx.ring(bx, bz, 1, 16, 0.9, KIND_COLOR.rusher);
    this.hud.whiteFlash(0.85, 260);
    this.audio.kill(true);
    this.enemyBullets.clear();
    while (this.enemies.count > 0) this.killEnemy(this.enemies.count - 1, true);
    this.hud.showBanner('관제 코어 격파!', '반응로 안정화 완료', false, 2400);
    this.hud.setBoss(false, 0, true, false);
    this.phase = 'victoryOutro';
    this.outroTimer = 2.4;
  }

  // ------------------------------------------------------------------ render helpers

  private drawTelegraphs(): void {
    const beams = this.fx.beams;
    const lanes = this.fx.lanes;
    beams.begin();
    lanes.begin();
    const list = this.enemies.list;
    const blink = Math.floor(this.ambientTime * 20) % 2 === 0;
    for (let i = 0; i < this.enemies.count; i += 1) {
      const e = list[i];
      if (e.kind !== 'sniper' || e.state !== 'aim') continue;
      const progress = 1 - e.timer / SNIPER.telegraph;
      const locked = e.timer <= SNIPER.lockTime;
      const len = e.aimLen;
      const sx = e.x + e.aimX * 1.2;
      const sz = e.z + e.aimZ * 1.2;
      const cx = sx + e.aimX * len * 0.5;
      const cz = sz + e.aimZ * len * 0.5;
      const k = locked ? (blink ? 3.2 : 1.6) : 0.5 + progress * 1.4;
      const w = locked ? 0.2 : 0.07 + progress * 0.08;
      // soft wide underglow + bright core line
      beams.push(cx, 1.1, cz, e.aimX, e.aimZ, w * 5, len, 0.5 * k, 0.03 * k, 0.03 * k);
      beams.push(cx, 1.11, cz, e.aimX, e.aimZ, w, len, 1.6 * k, 0.12 * k, 0.1 * k);
    }
    const b = this.boss;
    if (b.active && b.state === 'chargeTell') {
      const len = b.chargeLen + BOSS.radius;
      const cx = b.x + b.chargeX * len * 0.5;
      const cz = b.z + b.chargeZ * len * 0.5;
      const k = blink ? 1.1 : 0.7;
      lanes.push(cx, 0.06, cz, b.chargeX, b.chargeZ, BOSS.radius * 2.4, len, 0.55 * k, 0.05 * k, 0.04 * k);
      for (const side of [-1, 1]) {
        const ox = -b.chargeZ * side * BOSS.radius * 1.1;
        const oz = b.chargeX * side * BOSS.radius * 1.1;
        beams.push(cx + ox, 0.08, cz + oz, b.chargeX, b.chargeZ, 0.14, len, 2.2 * k, 0.2 * k, 0.12 * k);
      }
    }
    beams.end();
    lanes.end();
  }

  private snapCamera(): void {
    this.camTarget.set(this.px, 0, this.pz);
    this.camera.position.copy(this.camTarget).add(this.camOffset);
    this.camera.lookAt(this.camTarget);
  }

  private updateCamera(dt: number): void {
    // look 2 m ahead along the aim (spec), exponential follow
    const lead = this.mode === 'play' ? CAMERA.lead * Math.min(1, this.aimDist / 3) : 0;
    const tx = this.px + this.aimX * lead;
    const tz = this.pz + this.aimZ * lead;
    const k = 1 - Math.exp(-dt / CAMERA.followLag);
    this.camTarget.x += (tx - this.camTarget.x) * k;
    this.camTarget.z += (tz - this.camTarget.z) * k;
    // Narrow (portrait phone) screens: widen FOV, then pull back along the same
    // 55° line, so at least ~10 m of deck stays visible on each side.
    let baseFov = CAMERA.fov;
    let distScale = 1;
    const aspect = this.camera.aspect;
    if (aspect < 1.3) {
      const needTan = 10 / this.camOffset.length();
      let vTan = needTan / aspect;
      const maxTan = Math.tan(THREE.MathUtils.degToRad(31));
      if (vTan > maxTan) {
        distScale = vTan / maxTan;
        vTan = maxTan;
      }
      baseFov = Math.max(CAMERA.fov, THREE.MathUtils.radToDeg(2 * Math.atan(vTan)));
    }
    this.camera.position.copy(this.camOffset).multiplyScalar(distScale).add(this.camTarget);
    this.camera.lookAt(this.camTarget);

    // trauma shake (shake = trauma^2), decays in real time
    this.trauma = Math.max(0, this.trauma - dt * 1.6);
    this.shakeClock += dt;
    if (this.trauma > 0 && !this.reducedMotion) {
      const s = this.trauma * this.trauma;
      const f = this.shakeClock * 34;
      this.camera.position.x += 0.6 * s * noise(f, 1);
      this.camera.position.z += 0.6 * s * noise(f, 2);
      this.camera.rotation.z += 0.03 * s * noise(f, 3);
    }
    this.fovPunch *= Math.exp(-dt / 0.15);
    const fov = baseFov + this.fovPunch;
    if (Math.abs(this.camera.fov - fov) > 0.01) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }
  }

  private updateHud(): void {
    const h = this.hud;
    if (this.mode === 'title') return;
    h.setHp(this.hp, PLAYER.maxHp);
    h.setScore(this.score);
    h.setTime(this.runTime);
    const cdTotal = this.stats.dashCooldown;
    h.setDash(this.dashCd <= 0 ? 1 : 1 - this.dashCd / cdTotal, this.dashCd);
    if (this.phase === 'rest') {
      h.setWave(`정비 ${Math.max(0, Math.ceil(this.restTimer))}`);
      h.setRemaining(0);
    } else if (this.waveIndex >= TOTAL_WAVES) {
      h.setWave('보스');
      h.setRemaining(this.enemies.count + (this.boss.active ? 1 : 0));
    } else {
      h.setWave(`${this.waveIndex + 1} / ${TOTAL_WAVES}`);
      h.setRemaining(this.enemies.count + this.queued);
    }
    if (this.boss.active) h.setBoss(true, this.boss.hp / BOSS.hp, this.boss.phase2, this.boss.exposed);

    // reticle
    h.setReticle(this.input.mouseX, this.input.mouseY, this.input.firing);

    // off-screen arrows
    let n = 0;
    const w = window.innerWidth;
    const hh = window.innerHeight;
    const margin = 30;
    const addArrow = (x: number, y: number, z: number, cls: string) => {
      if (n >= 18) return;
      this.tmpV.set(x, y, z).project(this.camera);
      if (Math.abs(this.tmpV.x) <= 0.98 && Math.abs(this.tmpV.y) <= 0.98) return;
      const dx = this.tmpV.x * (w / 2);
      const dy = -this.tmpV.y * (hh / 2);
      // keep arrows clear of the boss bar at the top edge
      const topMargin = this.boss.active ? 78 : margin;
      const halfY = dy < 0 ? hh / 2 - topMargin : hh / 2 - margin;
      const t = Math.min((w / 2 - margin) / Math.max(1e-3, Math.abs(dx)), halfY / Math.max(1e-3, Math.abs(dy)));
      let target = this.arrowTargets[n];
      if (!target) {
        target = { x: 0, y: 0, angle: 0, cls: '' };
        this.arrowTargets[n] = target;
      }
      target.x = w / 2 + dx * t;
      target.y = hh / 2 + dy * t;
      target.angle = Math.atan2(dy, dx);
      target.cls = cls;
      n += 1;
    };
    if (this.mode === 'play') {
      if (this.boss.active) addArrow(this.boss.x, BOSS.hoverY, this.boss.z, 'boss');
      const list = this.enemies.list;
      for (let i = 0; i < this.enemies.count; i += 1) {
        const e = list[i];
        addArrow(e.x, 1, e.z, e.kind === 'sniper' ? (e.state === 'aim' ? 'sniper aiming' : 'sniper') : '');
      }
    }
    h.setArrows(this.arrowTargets, n);
  }

  private render(): void {
    this.renderer.info.reset();
    this.post.render();
  }

  // ------------------------------------------------------------------ test hooks & diagnostics

  private installTestHooks(): void {
    const hooks: ThreeGameTestHooks = {
      seed: (value: number) => {
        this.rng = createSeededRandom(value);
        this.fx.setRng(this.rng);
        this.audio.setRng(this.rng);
      },
      setState: (name: string) => {
        switch (name) {
          case 'title':
            this.resetRun();
            this.mode = 'title';
            this.hud.show('title');
            this.hud.setHudVisible(false);
            this.hud.setPlaying(false);
            break;
          case 'active-play':
          case 'wave-1':
            this.startRun();
            this.simulate(5);
            break;
          case 'wave-4':
            this.startRun();
            this.startWave(3);
            this.simulate(7);
            break;
          case 'sniper-telegraph': {
            this.startRun();
            this.enemies.clear();
            this.queue = [];
            this.queued = 0;
            const e = this.enemies.spawn('sniper', -8, -4, this.rng);
            if (e) {
              e.entered = true;
              e.timer = 0.01;
            }
            this.enemies.spawn('rusher', 6, -6, this.rng);
            this.enemies.spawn('splitter', 9, 1, this.rng);
            this.simulate(0.8);
            break;
          }
          case 'upgrade':
            this.startRun();
            this.enemies.clear();
            this.queue = [];
            this.queued = 0;
            this.simulate(0.2);
            this.restTimer = 0;
            this.simulate(0.1);
            break;
          case 'boss':
            this.startRun();
            this.enemies.clear();
            this.queue = [];
            this.waveIndex = TOTAL_WAVES - 1;
            this.startBoss();
            this.simulate(6.5);
            break;
          case 'boss-exposed':
            this.startRun();
            this.enemies.clear();
            this.queue = [];
            this.waveIndex = TOTAL_WAVES - 1;
            this.startBoss();
            this.simulate(4);
            this.hud.clearBanner();
            this.boss.x = 6;
            this.boss.z = 1.5;
            this.boss.state = 'recover';
            this.boss.timer = 5;
            this.aimX = 0.2;
            this.aimZ = -1;
            this.aimDist = 7;
            this.enemyBullets.clear();
            this.simulate(0.5);
            break;
          case 'victory':
            this.startRun();
            this.kills = 61;
            this.shotsFired = 900;
            this.shotsHit = 612;
            this.score = 21450;
            this.runTime = 171;
            this.finishRun(true);
            break;
          case 'defeat':
            this.startRun();
            this.startWave(2);
            this.kills = 23;
            this.shotsFired = 310;
            this.shotsHit = 198;
            this.score = 4350;
            this.runTime = 74;
            this.finishRun(false);
            break;
          case 'stress':
            this.startRun();
            this.stress(60, POOL.enemyBullets);
            this.simulate(0.3);
            break;
          default:
            throw new Error(`Unknown test state: ${name}`);
        }
        this.updateHud();
        this.render();
        this.publishDiagnostics();
        return { state: name };
      },
      setPausedForScreenshot: (paused: boolean) => {
        this.pausedForScreenshot = paused;
      },
      setReducedMotion: (enabled: boolean) => {
        this.reducedMotion = enabled;
      },
      hideDebugUi: () => undefined,
      setInvulnerable: (on: boolean) => {
        this.invulnerableCheat = on;
      },
      stress: (enemies: number, bullets: number) => this.stress(enemies, bullets),
      snapshot: () => ({
        mode: this.mode,
        phase: this.phase,
        player: { x: this.px, z: this.pz, hp: this.hp },
        enemies: this.enemies.list.slice(0, this.enemies.count).map((e) => ({
          kind: e.kind,
          x: e.x,
          z: e.z,
          aiming: e.state === 'aim',
          aimX: e.aimX,
          aimZ: e.aimZ,
          timer: e.timer,
        })),
        enemyBullets: this.enemyBullets.items.slice(0, this.enemyBullets.count).map((b) => ({ x: b.x, z: b.z, vx: b.vx, vz: b.vz })),
        boss: this.boss.active ? { x: this.boss.x, z: this.boss.z, hp: this.boss.hp, state: this.boss.state } : null,
        options: this.options.map((o) => o.id),
        dashReady: this.dashCd <= 0,
        camera: { x: this.camera.position.x, z: this.camera.position.z },
      }),
      worldToScreen: (x: number, z: number) => {
        this.tmpV.set(x, 1.1, z).project(this.camera);
        return { x: (this.tmpV.x * 0.5 + 0.5) * window.innerWidth, y: (-this.tmpV.y * 0.5 + 0.5) * window.innerHeight };
      },
    };
    window.__THREE_GAME_TEST_HOOKS__ = hooks;
  }

  /** Fixed-step fast-forward used by named test states. */
  private simulate(seconds: number): void {
    const step = 1 / 60;
    for (let t = 0; t < seconds; t += step) {
      this.ambientTime += step;
      this.input.poll();
      this.stepPlay(step);
      this.updateCamera(step);
    }
    this.updateHud();
  }

  private stress(enemyCount: number, bulletCount: number): void {
    this.queue = [];
    this.queued = 0;
    const kinds: EnemyKind[] = ['rusher', 'sniper', 'splitter', 'mini'];
    for (let i = 0; i < enemyCount; i += 1) {
      const a = (i / enemyCount) * Math.PI * 2;
      const r = 9 + (i % 3) * 3;
      const e = this.enemies.spawn(kinds[i % 4], Math.sin(a) * r, Math.cos(a) * r, this.rng);
      if (e) e.entered = true;
    }
    for (let i = 0; i < bulletCount; i += 1) {
      const b = this.enemyBullets.spawn();
      if (!b) break;
      const a = (i / bulletCount) * Math.PI * 2 * 7;
      b.x = Math.sin(a) * (4 + (i % 10));
      b.z = Math.cos(a) * (4 + (i % 10));
      b.dx = Math.sin(a + 1.2);
      b.dz = Math.cos(a + 1.2);
      b.vx = b.dx * 2;
      b.vz = b.dz * 2;
      b.life = 30;
      b.radius = 0.24;
      b.source = 2;
    }
    this.invulnerableCheat = true;
  }

  private publishDiagnostics(): void {
    const info = this.renderer.info;
    window.__THREE_GAME_DIAGNOSTICS__ = {
      frame: this.frame,
      elapsed: this.runTime,
      score: this.score,
      complete: this.mode === 'result',
      victory: this.victory,
      mode: this.mode,
      phase: this.phase,
      paused: this.paused,
      wave: this.waveIndex + 1,
      hp: this.hp,
      kills: this.kills,
      shotsFired: this.shotsFired,
      shotsHit: this.shotsHit,
      enemies: this.enemies.count,
      queued: this.queued,
      playerBullets: this.playerBullets.count,
      enemyBullets: this.enemyBullets.count,
      particles: this.fx.activeParticles,
      bossHp: this.boss.active ? this.boss.hp : null,
      bossState: this.boss.active ? this.boss.state : null,
      stats: { ...this.stats },
      taken: { ...this.taken } as Record<UpgradeId, number>,
      sniperShots: this.sniperShots,
      minSniperTelegraph: Number.isFinite(this.minTelegraph) ? this.minTelegraph : null,
      hitsBy: { ...this.playerHitsBy },
      fps: Math.round(this.fps),
      player: {
        position: { x: this.px, y: 0, z: this.pz },
        speed: Math.hypot(this.pvx, this.pvz),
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
        dpr: Math.min(window.devicePixelRatio || 1, 2),
      },
    };
  }

  private el(sel: string): HTMLElement {
    const e = document.querySelector<HTMLElement>(sel);
    if (!e) throw new Error(`Missing element ${sel}`);
    return e;
  }
}

function noise(t: number, seed: number): number {
  const x = Math.sin(t * 12.9898 + seed * 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}
