/** 무대. 게임 상태를 받아 숲, 여우, 장애물, 카메라, 빛을 한 프레임씩 맞춘다. */
import * as THREE from 'three';
import { LOOK, PLAY, QUALITY, WORLD } from '../config.js';
import { isSoftware } from '../core/governor.js';
import { clamp, damp, lerp, smoothstep } from '../core/math.js';
import { biomeAt, blendColor, blendNumber } from './biomes.js';
import { CameraRig } from './camera.js';
import { Effects, KIND } from './effects.js';
import { Trail, env } from './env.js';
import { Fireflies } from './fireflies.js';
import { Forest } from './forest.js';
import { Fox } from './fox/index.js';
import { Hazards } from './hazards.js';
import { Landmarks } from './landmarks.js';
import { Moonlight } from './moonlight.js';
import { Pipeline } from './pipeline.js';
import { Sky } from './sky.js';
import { Terrain } from './terrain.js';
import { createTextures } from './textures.js';
import { Undergrowth } from './undergrowth.js';

const rgb = (r, g, b) => new THREE.Color(r, g, b);

/** 밤의 흐름. at: 판의 진행(0..1) */
const NIGHT = [
  { at: 0, zenith: rgb(0.006, 0.014, 0.038), horizon: rgb(0.028, 0.064, 0.122), moon: rgb(0.74, 0.86, 1.0), fill: rgb(0.27, 0.45, 0.88), air: rgb(1, 1, 1), dawn: 0 },
  { at: 0.4, zenith: rgb(0.006, 0.02, 0.042), horizon: rgb(0.026, 0.088, 0.13), moon: rgb(0.72, 0.92, 1.0), fill: rgb(0.24, 0.5, 0.82), air: rgb(0.9, 1.15, 1.08), dawn: 0 },
  { at: 0.72, zenith: rgb(0.018, 0.016, 0.056), horizon: rgb(0.085, 0.066, 0.165), moon: rgb(0.9, 0.86, 1.0), fill: rgb(0.42, 0.4, 0.88), air: rgb(1.25, 0.98, 1.28), dawn: 0.12 },
  { at: 1, zenith: rgb(0.045, 0.05, 0.12), horizon: rgb(0.42, 0.2, 0.26), moon: rgb(1.0, 0.86, 0.8), fill: rgb(0.66, 0.5, 0.82), air: rgb(3.1, 1.5, 1.85), dawn: 1 },
];

export class Stage {
  constructor(canvas, seed) {
    this.pipeline = new Pipeline(canvas);
    const { renderer } = this.pipeline;
    this.textures = createTextures(renderer, isSoftware(renderer.getContext()) ? 1 : 8);
    env.uNoise.value = this.textures.noise;
    this.scene = new THREE.Scene();
    this.sky = new Sky(this.textures);
    this.terrain = new Terrain(this.textures);
    this.forest = new Forest(this.textures, seed);
    this.undergrowth = new Undergrowth(this.textures, this.terrain.tint);
    this.landmarks = new Landmarks(this.textures);
    this.hazards = new Hazards(this.textures);
    this.moon = new Moonlight();
    this.fox = new Fox();
    this.fireflies = new Fireflies();
    this.effects = new Effects();
    this.rig = new CameraRig();
    this.scene.add(
      this.sky.mesh, this.terrain.group, this.forest.group, this.undergrowth.group, this.landmarks.group,
      this.hazards.group, this.moon.group, this.fox.group, this.fireflies.group, this.effects.group,
    );
    this.trail = new Trail(seed);
    this.tmp = new THREE.Vector3();
    this.night = 0;
    this.pulse = 0;
    this.hurt = 0;
    this.dissolve = 0;
    this.titleTails = 9;
    this.wispTimer = 0;
    this.foxState = {};
    this.calm = false; // 동작 줄이기: 흔들림, 기울기, 속도 번짐, 깜빡임을 끈다
  }

  setQuality(name) {
    const q = QUALITY[name];
    this.pipeline.setQuality(name);
    this.moon.setResolution(q.shadow);
    this.undergrowth.density = q.grass;
    this.forest.density = q.forest; // 새로 나타나는 조각부터 적용되어 보이던 나무가 사라지지 않는다
    this.fox.setShells(q.furShells);
    this.effects.setDensity(q.motes);
    this.rig.resize(this.pipeline.size.width, this.pipeline.size.height);
  }

  resize() {
    this.pipeline.resize();
    this.rig.resize(this.pipeline.size.width, this.pipeline.size.height);
  }

  /** 새 판. 숲과 길의 굽이를 시드로 다시 정한다. */
  reset(seed) {
    this.trail = new Trail(seed);
    this.forest.reset(seed);
    this.fireflies.reset();
    this.hurt = 0;
    this.pulse = 0;
    this.dissolve = 0;
    this.night = 0;
    this.fox.uniforms.uDissolve.value = 0;
    this.fox.tails.settled = false;
  }

  /** 게임에서 일어난 일을 빛과 흔들림으로 옮긴다. */
  react(event, world) {
    const z = -world.s;
    const { effects, rig } = this;
    switch (event.type) {
      case 'start':
        // 시작 화면의 여덟 꼬리가 흩어져 길 위의 반딧불이 된다.
        for (let i = 1; i < this.titleTails; i++) {
          this.fox.tailTip(i, this.tmp);
          const { x, y, z: tz } = this.tmp;
          for (let k = 0; k < 9; k++) {
            const u = Math.random();
            effects.emit(k % 3 ? KIND.spark : KIND.wisp, x * u, lerp(0.9, y, u), tz * u, (Math.random() - 0.5) * 3, 0.6 + Math.random() * 2, -9 - Math.random() * 26, 0.9 + Math.random() * 0.7, k % 3 ? 0.07 : 0.2, 2.4, 1.45, 0.45, Math.random() * 0.25);
          }
        }
        this.titleTails = 1;
        break;
      case 'collect':
        effects.collect(world.x, world.y + 0.75, z - 0.35, world.speed, event.streak % 8 === 0);
        this.pulse = Math.min(1, this.pulse + 0.16);
        break;
      case 'tail':
        effects.bloom(world.x, world.y, z, world.speed);
        this.pulse = 1.5;
        rig.recoil = 0.8;
        break;
      case 'hit':
        effects.hit(world.x, world.y, z, world.speed, event.hazard.type === 'bramble' || event.hazard.root);
        rig.shake(0.85);
        this.hurt = 1;
        break;
      case 'jump':
        effects.step(world.x, z + 0.2, 2.2);
        break;
      case 'land':
        effects.land(world.x, z, world.speed, event.hard);
        if (event.hard) rig.shake(0.22);
        break;
      case 'die':
        rig.go('ending', 2.2, world.s);
        break;
      default:
    }
  }

  update(dt, world) {
    env.uTime.value += dt;
    const time = env.uTime.value;
    const { s } = world;

    // 길과 하늘
    this.trail.update(s);
    const heading = this.trail.heading(s);
    const slope = this.trail.slope(s);
    this.night = clamp(world.time / PLAY.nightLength, 0, 1);
    this.applyNight(this.night);
    this.moon.update(s, heading, slope, lerp(LOOK.moon.elevation, LOOK.moon.elevation - 0.09, this.night));
    this.sky.uniforms.uYaw.value = heading * LOOK.moon.turn;
    this.sky.uniforms.uPitch.value = slope;

    // 숲의 구간
    const at = biomeAt(s + 26);
    env.uAirShape.value.x = LOOK.air * blendNumber('air', at);
    blendColor('ambient', at, env.uAirAmbient.value).multiply(this.airTint);
    blendColor('moon', at, env.uAirMoon.value).multiply(this.moonTint).multiplyScalar(LOOK.shafts);
    blendColor('ground', at, this.terrain.tint.value);
    env.uOpen.value = blendNumber('open', at);
    const gust = 0.75 + 0.35 * Math.sin(time * 0.23) + 0.2 * Math.sin(time * 0.61 + 2);
    env.uWind.value.z = gust;

    const first = Math.floor((s - 14) / WORLD.chunk);
    this.terrain.update(first);
    this.forest.update(first, s);
    this.undergrowth.update(first, s);
    this.landmarks.update(s);
    this.hazards.update(world.hazards);
    this.fireflies.update(dt, world.flies);

    this.updateFox(dt, time, world);
    this.updateEffects(dt, world);

    this.rig.update(dt, { s, x: world.x, y: world.y, vx: world.side.v, speed: world.speed, calm: this.calm });

    const fx = this.pipeline.fx;
    this.hurt = damp(this.hurt, 0, 2.6, dt);
    fx.hurt = this.hurt;
    fx.speed = damp(fx.speed, world.phase === 'run' && !this.calm ? smoothstep(20, 33, world.speed) * 0.5 : 0, 3, dt);
    this.effects.streak.value = world.speed * 0.022;
  }

  applyNight(p) {
    let i = 0;
    while (i < NIGHT.length - 2 && p > NIGHT[i + 1].at) i++;
    const a = NIGHT[i];
    const b = NIGHT[i + 1];
    const k = smoothstep(a.at, b.at, p);
    const u = this.sky.uniforms;
    u.uZenith.value.copy(a.zenith).lerp(b.zenith, k);
    u.uHorizon.value.copy(a.horizon).lerp(b.horizon, k);
    u.uDawnAmount.value = lerp(a.dawn, b.dawn, k);
    env.uMoonColor.value.copy(a.moon).lerp(b.moon, k);
    this.moonTint = (this.moonTint ?? new THREE.Color()).copy(env.uMoonColor.value);
    this.airTint = (this.airTint ?? new THREE.Color()).copy(a.air).lerp(b.air, k);
    this.moon.fill.color.copy(a.fill).lerp(b.fill, k);
    this.moon.fill.groundColor.setRGB(0.045, 0.062, 0.07);
    this.moon.fill.intensity = LOOK.fill;
  }

  updateFox(dt, time, world) {
    const f = this.foxState;
    const ready = world.phase === 'ready';
    f.mode = ready ? 'idle' : 'run';
    f.s = world.s;
    f.x = world.x;
    f.y = world.y;
    f.vx = world.side.v;
    f.speed = world.speed;
    f.airborne = world.airborne;
    f.sliding = world.sliding > 0;
    f.rise = world.rise;
    f.tails = ready ? this.titleTails : world.tails;
    f.light = world.light / PLAY.lightMax;
    f.yaw = ready ? 1.34 : 0;
    this.fox.update(dt, time, f);

    const u = this.fox.uniforms;
    this.pulse = damp(this.pulse, 0, 4.2, dt);
    u.uPulse.value = this.pulse;
    // 부딪힌 뒤 잠시 반투명해져 무적임을 알린다.
    const flicker = this.calm ? 0 : 0.35 * Math.sin(world.invulnerable * 26);
    u.uGhost.value = world.phase === 'run' && world.invulnerable > 0 ? 0.55 + flicker : 0;
    const dying = world.phase === 'dying' || world.phase === 'over';
    this.dissolve = dying ? Math.min(1, this.dissolve + dt / 1.7) : 0;
    u.uDissolve.value = this.dissolve;
    this.fox.group.visible = this.dissolve < 1;
    this.terrain.shadeUnder(this.fox, world.y, 1 - this.dissolve);

    const glow = u.uSpirit.value * (1 - this.dissolve) * (1 + this.pulse * 0.6);
    env.uFoxLight.value.setRGB(0.55 + this.pulse * 0.8, 1.35 + this.pulse * 0.5, 2.0).multiplyScalar(glow * 0.95);
    this.pipeline.foxGlow.set(0.4 + this.pulse * 0.5, 0.86, 1, glow);
  }

  updateEffects(dt, world) {
    const { effects, fox, tmp } = this;
    const z = -world.s;
    if (dt > 0) {
      for (const i of fox.rig.steps) {
        const toe = fox.rig.toes[i];
        effects.step(world.x + toe.x, z + toe.z, 1);
      }
      this.wispTimer -= dt;
      const dying = world.phase === 'dying';
      if (this.wispTimer <= 0 && fox.group.visible) {
        this.wispTimer = dying ? 0.012 : world.phase === 'ready' ? 0.09 : 0.045;
        if (dying) {
          // 여우불이 되어 달로 돌아간다.
          const a = Math.random() * 6.28;
          effects.wisp(world.x + Math.cos(a) * 0.25, 0.4 + Math.random() * 0.9, z + (Math.random() - 0.5) * 1.5, Math.cos(a) * 0.5, 2.4 + Math.random() * 2.6, -3 - Math.random() * 5, 0.16 + Math.random() * 0.2, 1.8);
        } else {
          const count = world.phase === 'ready' ? this.titleTails : world.tails;
          fox.tailTip(Math.floor(Math.random() * count), tmp);
          effects.wisp(tmp.x, tmp.y, tmp.z, (Math.random() - 0.5) * 0.4, 0.2, -world.speed * 0.55, 0.11 + Math.random() * 0.09, 1.1 * fox.uniforms.uSpirit.value);
        }
      }
    }
    effects.flush();
  }

  render() {
    this.pipeline.render(this.scene, this.rig.camera, this.moon.light);
  }

  /** 여우의 자세와 꼬리가 자리 잡을 때까지 화면 밖에서 시간을 흘린다. */
  settle(world) {
    for (let i = 0; i < 45; i++) this.update(1 / 30, world);
  }

  /**
   * 어두운 화면 뒤에서 네 숲과 장애물을 한 번씩 그려 본다.
   * 달리는 도중에 셰이더를 만들거나 메시를 올리느라 끊기는 일을 막는다. rehearsal: 쓰고 버릴 World
   */
  async prepare(rehearsal) {
    const { renderer, scene } = this.pipeline;
    this.update(0, rehearsal);
    renderer.setRenderTarget(scene); // 셰이더는 그려질 버퍼의 색 공간에 맞춰 만들어진다
    const compiled = renderer.compileAsync(this.scene, this.rig.camera);
    renderer.setRenderTarget(null);
    await compiled;

    this.rig.go('chase', 0, 0);
    rehearsal.phase = 'run';
    this.react({ type: 'collect', streak: 8 }, rehearsal);
    for (let i = 0; i < 4; i++) {
      rehearsal.s = 45 + i * WORLD.biomeLength;
      rehearsal.course.extend(rehearsal.s + WORLD.spawnAhead);
      rehearsal.retire();
      this.update(1 / 60, rehearsal);
      this.render();
      await new Promise((resolve) => setTimeout(resolve));
    }
  }
}
