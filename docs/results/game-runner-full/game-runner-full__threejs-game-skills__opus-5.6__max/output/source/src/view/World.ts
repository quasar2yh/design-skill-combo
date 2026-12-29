import * as THREE from 'three';
import { HIT, MOON, PALETTE } from '../config';
import { Pipeline } from '../core/Pipeline';
import type { Quality } from '../core/Quality';
import type { RunSim } from '../sim/run';
import type { SimEvent } from '../sim/types';
import { Motes, MoonAura, TailTrail } from './Atmospherics';
import { CameraRig } from './CameraRig';
import { Collectibles } from './Collectibles';
import { Effects } from './Effects';
import { Forest } from './Forest';
import { FoxAnimator } from './FoxAnimator';
import { createFox, type FoxModel } from './FoxModel';
import { Ground } from './Ground';
import { Lights } from './Lights';
import { Obstacles } from './Obstacles';
import { shared } from './shading';
import { Sky } from './Sky';
import { createLeafAtlas, createNoiseTexture, createReliefTexture } from './textures';

export type WorldMode = 'title' | 'run' | 'over';

/** 부딪힌 뒤 깜빡이는 빠르기(초당 번) */
const BLINK_RATE = 9;
const REVEAL_TIME = 0.8;
const GOLD = new THREE.Color(PALETTE.firefly);
const MOONLIGHT = new THREE.Color(PALETTE.moon);

const damp = (from: number, to: number, rate: number, dt: number): number => to + (from - to) * Math.exp(-rate * dt);

/** 시뮬레이션 상태를 받아 숲·여우·장애물을 그린다. 규칙은 하나도 모른다. */
export class World {
  readonly pipeline: Pipeline;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(60, 1, 0.1, 400);
  readonly rig = new CameraRig(this.camera);
  readonly fox: FoxModel;
  /** GPU에 다 올라가 그릴 수 있는지. 그래픽 연결이 끊긴 동안은 false */
  ready = false;
  /** 흔들림·깜빡임을 줄인다(운영체제의 "동작 줄이기" 설정을 따른다) */
  reducedMotion = false;

  private readonly noise = createNoiseTexture();
  private readonly relief = createReliefTexture(this.noise);
  private readonly atlas = createLeafAtlas();
  private readonly sky = new Sky();
  private readonly ground: Ground;
  private readonly forest: Forest;
  private readonly lights: Lights;
  private readonly obstacles: Obstacles;
  private readonly collectibles = new Collectibles();
  private readonly effects: Effects;
  private readonly motes: Motes;
  private readonly aura = new MoonAura();
  private readonly trail = new TailTrail();
  private readonly animator: FoxAnimator;
  private readonly tip = new THREE.Vector3();
  private readonly tint = new THREE.Color();

  private time = 0;
  private flash = 0;
  private hurtGlow = 0;
  private moonGlow = 0;
  private tailGlow = 1;
  private tailPulse = 0;
  private fade = 0;
  private dim = 1;
  private dripClock = 0;
  /** 게임 오버 뒤 미끄러져 멈추는 거리 */
  private glide = 0;
  private glideSpeed = 0;
  /** 게임 오버 뒤 흐른 시간. 규칙 시간은 멈췄지만 부서지던 장애물은 마저 흩어져야 한다. */
  private overTime = 0;
  /** 시작 화면에서 0, 달리기 시작하면 1로. 장애물과 반딧불이 솟아오르는 정도 */
  private reveal = 0;
  private lastX = 0;
  private sweep = 0;

  constructor(renderer: THREE.WebGLRenderer, quality: Quality) {
    this.pipeline = new Pipeline(renderer, this.scene, this.camera, quality.samples);
    shared.uNoise.value = this.noise;
    shared.uRelief.value = this.relief;
    const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    this.ground = new Ground(anisotropy);
    this.forest = new Forest(quality.density, this.atlas);
    this.lights = new Lights(quality.shadowSize);
    this.obstacles = new Obstacles(this.atlas);
    this.effects = new Effects(quality.particles);
    this.motes = new Motes(quality.motes);
    this.fox = createFox(quality.fur);
    this.animator = new FoxAnimator(this.fox);
    this.scene.add(
      this.sky.mesh,
      this.ground.mesh,
      this.forest.group,
      this.lights.group,
      this.obstacles.group,
      this.collectibles.group,
      this.fox.mesh,
      this.trail.mesh,
      this.aura.mesh,
      this.motes.mesh,
      this.effects.dust.mesh,
      this.effects.light.mesh,
    );
  }

  /** 그래픽 연결이 끊겨 있는지(드라이버 재시작, 절전에서 깨어남 등) */
  get disconnected(): boolean {
    return this.pipeline.renderer.getContext().isContextLost();
  }

  /** 첫 장면이 뜨기 전에 셰이더를 모두 준비해, 처음 부딪히거나 가호를 먹을 때 끊기지 않게 한다. */
  async prepare(): Promise<void> {
    const { renderer } = this.pipeline;
    this.ready = false;
    const hidden: THREE.Object3D[] = [];
    this.scene.traverse((object) => {
      if (object.visible) return;
      object.visible = true;
      hidden.push(object);
    });
    const materials = renderer.compile(this.scene, this.camera);
    if (renderer.extensions.has('KHR_parallel_shader_compile')) {
      const compiled = (material: THREE.Material): boolean => (renderer.properties.get(material) as { currentProgram?: { isReady(): boolean } }).currentProgram?.isReady() ?? true;
      while (![...materials].every(compiled)) await new Promise((resolve) => setTimeout(resolve, 10));
    }
    // 모든 모양을 한 번 그려 GPU에 올려 둔다. 장애물이 처음 나타날 때 끊기지 않는다.
    this.pipeline.render();
    for (const object of hidden) object.visible = false;
    this.ready = true;
  }

  /**
   * GPU에 올려 둔 것을 모두 놓아준다. 그래픽 연결이 끊겼을 때 부른다.
   * 원본은 메모리에 남아 있어, 연결이 돌아온 뒤 prepare()가 다시 올린다.
   */
  release(): void {
    this.ready = false;
    const { sky, ground, forest, lights, obstacles, collectibles, effects, motes, aura, trail, fox, atlas, noise, relief } = this;
    for (const part of [sky, ground, forest, lights, obstacles, collectibles, effects, motes, aura, trail, fox, atlas, noise, relief]) part.dispose();
    this.pipeline.release();
  }

  setSize(width: number, height: number, pixelRatio: number): void {
    this.camera.aspect = width / Math.max(1, height);
    this.camera.updateProjectionMatrix();
    this.pipeline.setSize(width, height, pixelRatio);
    this.obstacles.resolution.value.set(width * pixelRatio, height * pixelRatio, Math.max(1, pixelRatio));
  }

  /** 새 판. 지난 판의 흔적(입자·궤적·번쩍임·자세)을 모두 지운다. */
  reset(seed: number, mode: 'title' | 'run'): void {
    this.forest.reset(seed);
    this.effects.reset();
    this.trail.reset();
    this.animator.reset(mode === 'title' ? 'sit' : 'run');
    this.flash = this.hurtGlow = this.moonGlow = this.tailPulse = this.fade = this.dripClock = this.sweep = 0;
    this.tailGlow = 1;
    this.glide = this.glideSpeed = this.overTime = 0;
    this.dim = 1;
    this.reveal = mode === 'title' ? 0 : 1;
    this.lastX = 0;
    this.fox.mesh.visible = true;
  }

  react(event: SimEvent, sim: RunSim): void {
    const x = sim.player.x;
    const y = sim.player.y;
    const z = -sim.distance;
    const { speed } = sim;
    switch (event.type) {
      case 'jump':
        this.animator.jump();
        this.effects.takeoff(x, z, speed);
        break;
      case 'land':
        this.animator.land(event.impact);
        this.effects.land(x, z, event.impact, speed);
        break;
      case 'laneChange':
        this.animator.laneChange(event.dir);
        break;
      case 'slideStart':
        this.effects.land(x, z, 5, speed);
        break;
      case 'pickup':
        this.effects.pickup(event.x, event.y, -event.z, event.multiplier, speed);
        this.tailPulse = Math.min(1, this.tailPulse + 0.55);
        break;
      case 'hit':
        this.animator.hit();
        this.effects.hit(event.obstacle, x, y, speed);
        this.flash = 1;
        this.hurtGlow = 1;
        this.rig.shake(this.reducedMotion ? 0.25 : 1);
        break;
      case 'smash':
        this.effects.smash(event.obstacle, x, y, speed);
        this.rig.shake(this.reducedMotion ? 0.1 : 0.4);
        break;
      case 'moonStart':
        this.effects.moonStart(x, y, z, speed);
        break;
      case 'gameOver':
        this.glideSpeed = speed * 0.8;
        break;
      default:
        break;
    }
  }

  /**
   * @param realDt 실제로 흐른 시간
   * @param dt 게임 속 시간(히트스톱·일시정지 동안 0)
   */
  update(sim: RunSim, mode: WorldMode, realDt: number, dt: number): void {
    this.time += mode === 'title' ? realDt : dt;
    const { time } = this;
    shared.uTime.value = time;

    if (this.glideSpeed > 0) {
      this.glide += this.glideSpeed * dt;
      this.glideSpeed *= Math.exp(-5.5 * dt);
      if (this.glideSpeed < 0.05) this.glideSpeed = 0;
    }
    if (mode === 'over') this.overTime += dt;
    const distance = sim.viewDistance + this.glide;
    const x = sim.viewX;
    const y = mode === 'over' ? Math.max(0, sim.player.y - this.glide * 1.2) : sim.viewY;
    const moving = mode === 'run' ? sim.speed : this.glideSpeed;

    if (mode !== 'title') this.reveal = Math.min(1, this.reveal + realDt / REVEAL_TIME);
    const rise = this.reveal * this.reveal * (3 - 2 * this.reveal);

    this.bendRoad(distance);
    this.ground.update(distance);
    this.forest.update(distance);
    this.lights.follow(-distance);
    this.obstacles.update(sim.obstacles, sim.time + this.overTime, rise);
    this.collectibles.update(sim.fireflies, sim.moons, time, rise);
    this.motes.update(distance, moving);

    this.animateFox(sim, mode, x, y, distance, dt, realDt, moving);
    this.rig.update(dt, realDt, { x, y, distance, speed: mode === 'run' ? sim.speed : 12 });
    shared.uFoxDistance.value = this.camera.position.distanceTo(this.fox.mesh.position);
    this.effects.update(mode === 'title' ? realDt : dt);

    const lowLife = mode === 'run' && sim.lives === 1 ? 0.13 + 0.05 * Math.sin(time * 3.2) : 0;
    this.hurtGlow = damp(this.hurtGlow, 0, 3.6, realDt);
    this.dim = damp(this.dim, mode === 'over' ? 0.34 : 0, mode === 'over' ? 2.2 : 7, realDt);
    this.pipeline.setMood(time, Math.max(this.hurtGlow, lowLife), this.moonGlow, this.dim);
  }

  render(): void {
    if (this.ready) this.pipeline.render();
  }

  /** 월드 위치를 화면 좌표(px)로 */
  project(x: number, y: number, z: number, width: number, height: number): { x: number; y: number } {
    this.tip.set(x, y, z).project(this.camera);
    return { x: (this.tip.x * 0.5 + 0.5) * width, y: (0.5 - this.tip.y * 0.5) * height };
  }

  setDetail(samples: number, shadowSize: number): void {
    this.pipeline.setSamples(samples);
    this.lights.setShadowSize(shadowSize);
  }

  /** 길이 천천히 좌우로 굽이친다. 눈에 보이는 효과일 뿐 차선과 판정은 늘 곧다. */
  private bendRoad(distance: number): void {
    const ease = Math.min(1, distance / 160);
    const curve = (Math.sin(distance * 0.0061) + 0.55 * Math.sin(distance * 0.0137 + 1.3)) * ease;
    shared.uBend.value.set(curve * 0.00062, -0.0005 - 0.0001 * Math.sin(distance * 0.0093) * ease);
    this.sky.update(curve * 0.085);
  }

  private animateFox(sim: RunSim, mode: WorldMode, x: number, y: number, distance: number, dt: number, realDt: number, moving: number): void {
    const { fox } = this;
    const { player } = sim;
    const z = -distance;
    const running = mode === 'run';
    this.animator.update({
      dt: mode === 'title' ? realDt : dt,
      time: this.time,
      mode: running ? 'run' : mode === 'over' ? 'lie' : 'sit',
      speed: Math.max(moving, 6),
      grounded: y <= 0.001,
      sliding: player.sliding,
      rise: player.vy / 10.7,
    });
    fox.mesh.position.set(x, y, z);

    // 부딪힘: 붉은 번쩍임이 가라앉은 뒤 무적이 끝날 때까지 깜빡인다
    this.flash = dt > 0 ? damp(this.flash, 0, 11, dt) : this.flash;
    fox.uniforms.uFlash.value = this.flash * (this.reducedMotion ? 0.6 : 0.92);
    const sinceHit = HIT.invincible - sim.hurtLeft;
    const blinking = running && sim.hurtLeft > 0 && sim.moonLeft <= 0 && sinceHit > 0.2;
    fox.mesh.visible = !blinking || this.reducedMotion || (sim.hurtLeft * BLINK_RATE) % 1 < 0.6;

    // 달의 가호: 마지막 1초는 깜빡여 끝을 알린다
    let moon = running && sim.moonLeft > 0 ? 1 : 0;
    if (moon > 0 && sim.moonLeft <= MOON.warn) moon = (sim.moonLeft * MOON.blinkRate) % 1 > 0.45 ? 1 : 0.12;
    this.moonGlow = damp(this.moonGlow, moon, sim.moonLeft > 0 && sim.moonLeft <= MOON.warn ? 34 : 12, dt);
    fox.uniforms.uMoonAura.value = this.moonGlow * 0.75;
    this.aura.update(x, y, z, this.moonGlow * 0.85, player.sliding && running);

    // 꼬리: 콤보가 오를수록 밝고, 쓰러지면 꺼져 간다
    this.tailPulse = damp(this.tailPulse, 0, 4.5, dt);
    this.fade = damp(this.fade, mode === 'over' ? 0.62 : 0, 1.6, realDt);
    this.tailGlow = damp(this.tailGlow, running ? 0.92 + (sim.multiplier - 1) * 0.16 : 0.9, 6, dt);
    const glow = (this.tailGlow + this.tailPulse * 0.5) * (1 - this.fade);
    fox.uniforms.uTail.value = glow;
    fox.uniforms.uFade.value = this.fade * 0.35;

    fox.mesh.updateMatrixWorld();
    this.animator.tailTip(this.tip);
    this.lights.tail.position.set(this.tip.x, this.tip.y + 0.32, this.tip.z + 0.1);
    this.lights.tail.intensity = 4.2 * glow;
    this.tint.copy(GOLD).lerp(MOONLIGHT, Math.min(1, this.moonGlow));
    // 곧게 달릴 땐 옅고, 옆으로 옮기거나 콤보가 이어질 때 또렷해진다
    const sweep = dt > 0 ? Math.min(1, Math.abs(x - this.lastX) / dt / 12) : 0;
    this.lastX = x;
    this.sweep = Math.max(sweep, damp(this.sweep, 0, 5, dt));
    this.trail.update(this.tip, mode === 'title' ? realDt : dt, running ? 0.14 + 0.3 * this.sweep + 0.16 * (sim.multiplier - 1) + this.moonGlow * 0.12 : 0, this.tint);

    if (running && dt > 0) {
      if (player.grounded) this.effects.ground(x, z, dt, sim.speed, player.sliding);
      if (sim.moonLeft > 0) {
        this.dripClock += dt * 34;
        for (; this.dripClock > 1; this.dripClock -= 1) this.effects.moonDrip(x, y, z, sim.speed);
      }
    }
    if (mode === 'over' && dt > 0) {
      this.dripClock += dt * 6;
      for (; this.dripClock > 1; this.dripClock -= 1) this.effects.farewell(x, y, z);
    }
  }
}
