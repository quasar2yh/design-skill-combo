import * as THREE from 'three';
import { CFG, GATES } from '../sim/config.ts';
import { createRng } from '../sim/rng.ts';
import type { Sim } from '../sim/sim.ts';
import type { SimEvent } from '../sim/types.ts';
import type { Quality } from '../core/quality.ts';
import { Blobs } from './blobs.ts';
import { BossView } from './bossView.ts';
import { Deck } from './deck.ts';
import { DroneViews } from './drones.ts';
import { Fx } from './fx.ts';
import { Pipeline } from './pipeline.ts';
import { Reactor } from './reactor.ts';
import { RobotView } from './robot.ts';
import { ShotViews } from './shots.ts';
import { Space } from './space.ts';
import { Stage } from './stage.ts';
import type { ViewFrame } from './stage.ts';
import { Telegraphs } from './telegraphs.ts';

const approach = (value: number, target: number, rate: number, dt: number): number =>
  value + (target - value) * (1 - Math.exp(-rate * dt));

/** 화면에 보이는 모든 것. 시뮬레이션 상태를 읽어 그리고, 사건을 받아 연출을 터뜨린다 */
export class World {
  readonly renderer: THREE.WebGLRenderer;
  readonly stage: Stage;
  readonly deck: Deck;
  readonly reactor = new Reactor();
  readonly space: Space;
  readonly robot = new RobotView();
  readonly drones = new DroneViews();
  readonly boss = new BossView();
  readonly shots = new ShotViews();
  readonly telegraphs = new Telegraphs();
  readonly blobs = new Blobs();
  readonly fx: Fx;
  readonly pipeline: Pipeline;
  /** 보스가 폭발한 순간 한 번 불린다(소리와 진동용) */
  onBossBlast: () => void = () => {};

  time = 0;
  /** 화면 색을 식히는 목표값(게임 오버) */
  coldTarget = 0;
  dimTarget = 0;
  reducedMotion = false;

  private readonly rng = createRng(4242);
  private pulse = -1;
  private readonly gateTimer = [0, 0, 0, 0];
  private alarmTarget = 1;
  private powerTarget = 1;
  private relightTarget = 0;
  private readonly shock = { t: 1, duration: 1, strength: 0, x: 0, z: 0 };
  private trailTimer = 0;
  private popTimer = 0;
  private blasted = false;
  private aspect = 1;
  private readonly frame: ViewFrame = { x: 0, y: 0, inside: false };
  /** 움직이면서 그림자를 드리우는 메시 */
  private readonly movers: THREE.Object3D[] = [];
  private width = 1;
  private height = 1;
  private dpr = 0;
  private scale = 1;

  constructor(renderer: THREE.WebGLRenderer, quality: Quality) {
    this.renderer = renderer;
    this.stage = new Stage(renderer, quality);
    this.deck = new Deck(quality.deckTexture, Math.min(8, renderer.capabilities.getMaxAnisotropy()));
    this.space = new Space(renderer, quality.spaceTexture);
    this.space.mesh.renderOrder = 10;
    this.fx = new Fx(quality.fxLights);
    this.pipeline = new Pipeline(renderer, quality.samples);
    const s = this.stage.scene;
    s.add(this.space.mesh, this.deck.group, this.reactor.group, this.drones.group, this.boss.group);
    s.add(this.blobs.mesh, this.telegraphs.group, this.shots.group, this.fx.group);
    this.robot.addTo(s);
    for (const o of s.children) {
      if (o === this.deck.group || o === this.reactor.group) continue;
      o.traverse((c) => {
        if (c.castShadow && !(c instanceof THREE.Light)) this.movers.push(c);
      });
    }
    this.setQuality(quality);
  }

  /** 게임을 멈추지 않고 바꿀 수 있는 그래픽 설정을 적용한다 */
  setQuality(q: Quality): void {
    this.stage.setReflections(q.reflections);
    this.fx.limit(q.particles, q.fxLights);
    this.pipeline.setSamples(q.samples);
    for (const m of this.movers) m.castShadow = q.liveShadows;
    this.renderer.shadowMap.autoUpdate = q.liveShadows;
    this.renderer.shadowMap.needsUpdate = true;
  }

  resize(width: number, height: number, dpr: number, touch: boolean): void {
    // 크기를 다시 넣기만 해도 캔버스가 지워지므로, 정말 바뀌었을 때만 건드린다
    if (width !== this.width || height !== this.height || dpr !== this.dpr) {
      this.width = width;
      this.height = height;
      this.dpr = dpr;
      this.aspect = width / height;
      this.renderer.setPixelRatio(dpr);
      this.renderer.setSize(width, height, false);
      this.setScale(this.scale);
    }
    this.stage.resize(width, height, touch);
  }

  /** 캔버스는 그대로 두고 장면을 그리는 내부 해상도만 바꾼다 */
  setScale(scale: number): void {
    this.scale = scale;
    const c = this.renderer.domElement;
    this.pipeline.resize(Math.max(2, Math.round(c.width * scale)), Math.max(2, Math.round(c.height * scale)));
  }

  /** 새 판: 남은 이펙트와 조명 상태를 모두 처음으로 */
  reset(sim: Sim): void {
    this.fx.clear();
    this.robot.reset();
    this.boss.reset();
    this.stage.snap(sim);
    this.pulse = -1;
    this.gateTimer.fill(0);
    this.alarmTarget = 1;
    this.powerTarget = 1;
    this.relightTarget = 0;
    this.stage.relight = 0;
    this.deck.alarm = 1;
    this.reactor.power = 1;
    this.coldTarget = 0;
    this.pipeline.cold = 0;
    this.pipeline.hurt = 0;
    this.pipeline.chroma = 0;
    this.shock.t = 1;
    this.shock.strength = 0;
    this.blasted = false;
  }

  private shockwave(x: number, z: number, duration: number, strength: number): void {
    this.shock.t = 0;
    this.shock.duration = duration;
    this.shock.strength = this.reducedMotion ? 0 : strength;
    this.shock.x = x;
    this.shock.z = z;
  }

  onEvent(e: SimEvent): void {
    const F = CFG.feel;
    const { fx, stage, robot } = this;
    switch (e.type) {
      case 'shot':
        robot.onShot(this.rng);
        stage.addKick(e.dx, e.dz, 0.035);
        break;
      case 'hit':
        fx.hit(e.x, e.z, e.dx, e.dz, e.armored, e.boss);
        break;
      case 'wallHit':
        fx.wallHit(e.x, e.z, e.nx, e.nz, e.hostile);
        break;
      case 'kill':
        fx.kill(e.x, e.z, e.dx, e.dz, e.kind);
        stage.addTrauma(F.shakeKill);
        break;
      case 'playerHit':
        fx.playerHit(e.x, e.z, e.fromX, e.fromZ);
        robot.onHurt();
        stage.addTrauma(F.shakeHurt);
        this.pipeline.hurt = 1;
        this.pipeline.chroma = this.reducedMotion ? 0 : 0.011;
        break;
      case 'playerDead':
        fx.playerDead(e.x, e.z);
        stage.addTrauma(1);
        this.shockwave(e.x, e.z, 0.9, 0.8);
        this.coldTarget = 0.72;
        this.powerTarget = 0.22;
        break;
      case 'dash':
        robot.onDash(e.dx, e.dz);
        fx.dash(e.x, e.z, e.dx, e.dz);
        break;
      case 'dashReady':
        break;
      case 'gateWarn':
        this.gateTimer[e.gate] = 2.1;
        break;
      case 'spawn':
        if (e.portal) fx.portal(e.x, e.z);
        break;
      case 'sniperShot':
        fx.sniperShot(e.x, e.z, e.dx, e.dz);
        break;
      case 'waveStart':
        if (e.boss) this.alarmTarget = 1.45;
        break;
      case 'waveClear':
        this.pulse = 0;
        break;
      case 'bossVolley':
        fx.bossVolley(e.x, e.z);
        stage.addTrauma(0.2);
        break;
      case 'bossCharge':
        fx.bossCharge(e.x, e.z, e.dx, e.dz);
        stage.addTrauma(0.28);
        break;
      case 'bossCrash':
        fx.bossCrash(e.x, e.z, e.dx, e.dz);
        stage.addTrauma(0.62);
        this.shockwave(e.x, e.z, 0.5, 0.4);
        break;
      case 'bossOpen':
        fx.bossOpen(e.x, e.z);
        break;
      case 'bossPhase2':
        fx.bossPhase2(e.x, e.z);
        stage.addTrauma(0.6);
        this.shockwave(e.x, e.z, 0.8, 0.7);
        break;
      case 'bossKilled':
        this.boss.die();
        this.popTimer = 0;
        this.blasted = false;
        stage.addTrauma(0.7);
        this.pipeline.chroma = this.reducedMotion ? 0 : 0.012;
        this.shockwave(e.x, e.z, 0.6, 0.5);
        break;
      default:
        break;
    }
  }

  /** 적 탄이 사라지기 직전에 불러 흩어지는 빛을 남긴다 */
  scatterBullets(sim: Sim): void {
    const b = sim.enemyBullets;
    for (let i = 0; i < b.count; i += 1) this.fx.bulletGone(b.x[i], b.z[i]);
  }

  /** dt: 게임 시간(멈춤 0), realDt: 실제 시간 */
  update(sim: Sim, dt: number, realDt: number): void {
    this.time += dt;
    const t = this.time;

    this.deck.alarm = approach(this.deck.alarm, this.alarmTarget, 1.6, realDt);
    this.reactor.power = approach(this.reactor.power, this.powerTarget, 1.8, realDt);
    this.stage.relight = approach(this.stage.relight, this.relightTarget, 1.4, realDt);
    for (const g of GATES) {
      this.gateTimer[g.id] = Math.max(0, this.gateTimer[g.id] - dt);
      this.deck.gateAlert[g.id] = approach(this.deck.gateAlert[g.id], this.gateTimer[g.id] > 0 ? 1 : 0, 9, dt);
    }
    if (this.pulse >= 0) {
      this.pulse += dt / 1.5;
      this.deck.pulse = this.pulse >= 1 ? 0 : this.pulse;
      if (this.pulse >= 1) this.pulse = -1;
    }

    this.updateTrails(sim, dt);
    this.updateBossDeath(sim, dt);

    this.stage.update(sim, realDt);
    this.deck.update(t);
    // 시작 화면은 바닥을 비스듬히 보므로 푸른빛이 과하게 번진다. 그만큼 줄인다
    this.reactor.wash = 0.5 + 0.5 * this.stage.blend;
    this.reactor.update(t);
    this.robot.update(sim, dt, realDt, t);
    this.drones.update(sim, t);
    this.boss.update(sim, dt, t);
    this.blobs.update(sim, this.boss.group.visible);
    this.shots.update(sim, t);
    this.telegraphs.update(sim, t);
    this.fx.update(dt);
    this.updatePost(sim, realDt);
  }

  /** 일시정지: 세계는 멈춘 채 화면 어둡기만 바뀐다 */
  idle(realDt: number): void {
    this.pipeline.dim = approach(this.pipeline.dim, this.dimTarget, 9, realDt);
  }

  private updateTrails(sim: Sim, dt: number): void {
    this.trailTimer -= dt;
    if (this.trailTimer > 0 || dt <= 0) return;
    this.trailTimer = 0.016;
    const p = sim.player;
    if (p.dashT > 0) this.fx.dashTrail(p.x, p.z, p.dashDx, p.dashDz);
    const b = sim.boss;
    if (b.active && b.state === 'charge') this.fx.bossTrail(b.x, b.z, b.laneDx, b.laneDz);
  }

  private updateBossDeath(sim: Sim, dt: number): void {
    if (this.boss.dying < 0 || this.blasted) return;
    const b = sim.boss;
    this.popTimer -= dt;
    if (this.popTimer <= 0) {
      this.popTimer = 0.085;
      this.fx.bossPop(b.x, b.z);
      this.stage.addTrauma(0.3);
    }
    if (this.boss.dying >= 0.98) {
      this.blasted = true;
      this.fx.bossBlast(b.x, b.z);
      this.stage.addTrauma(1);
      this.shockwave(b.x, b.z, 1.1, 1);
      this.alarmTarget = 0;
      this.powerTarget = 1.75;
      this.relightTarget = 1;
      this.pulse = 0;
      this.onBossBlast();
    }
  }

  private updatePost(sim: Sim, realDt: number): void {
    const p = this.pipeline;
    p.hurt = Math.max(0, p.hurt - realDt * 2.1);
    p.chroma = Math.max(0, p.chroma - realDt * 0.028);
    const low = sim.player.hp === 1 && sim.phase !== 'dead' && sim.phase !== 'ready' && sim.phase !== 'won';
    p.lowHealth = approach(p.lowHealth, low ? 1 : 0, 4, realDt);
    p.cold = approach(p.cold, this.coldTarget, 2.2, realDt);
    p.dim = approach(p.dim, this.dimTarget, 9, realDt);
    const s = this.shock;
    if (s.t < 1) {
      s.t = Math.min(1, s.t + realDt / s.duration);
      this.stage.project(s.x, 0.8, s.z, this.frame);
      p.wave.set(this.frame.x / this.width, 1 - this.frame.y / this.height, s.t, s.strength);
    } else {
      p.wave.w = 0;
    }
    const f = this.stage.focusPoint;
    this.space.update(f.x, f.y, this.aspect);
  }

  render(realDt: number): void {
    this.renderer.info.reset();
    this.pipeline.render(this.stage.scene, this.stage.camera, realDt);
  }

  /** 모든 재질과 버퍼를 한 번씩 그려 두어, 첫 적·첫 폭발에서 화면이 끊기지 않게 한다 */
  warm(sim: Sim): void {
    this.stage.update(sim, 0);
    for (const on of [true, false]) {
      this.drones.warm(on);
      this.boss.warm(on);
      this.shots.warm(on);
      this.telegraphs.warm(on);
      this.fx.warm(on);
      if (on) {
        this.renderer.compile(this.stage.scene, this.stage.camera);
        this.pipeline.render(this.stage.scene, this.stage.camera, 0);
      }
    }
  }
}
