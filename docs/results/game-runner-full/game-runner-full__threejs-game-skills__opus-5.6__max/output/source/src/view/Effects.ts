import * as THREE from 'three';
import { PALETTE } from '../config';
import { createRng, range, type Rng } from '../sim/rng';
import type { Obstacle } from '../sim/types';
import { ParticleField } from './Particles';

const GOLD = new THREE.Color(PALETTE.firefly);
const GOLD_HOT = new THREE.Color('#ffe9a8');
const MOON = new THREE.Color(PALETTE.moon);
const DUST = new THREE.Color('#7f8ba6');
const DUST_WARM = new THREE.Color('#8b8791');
const BARK = new THREE.Color('#6b5a63');
const LEAF = new THREE.Color('#5c8f8a');
const STONE = new THREE.Color('#8494b3');
const HURT = new THREE.Color(PALETTE.hurt);

/** 충격량을 재는 기준: 가장 높이 뛰었다 내려올 때의 속도(m/s) */
const FULL_FALL = 10.7;

/** 게임 사건을 빛과 먼지로 바꾼다. 어떤 효과도 판정에 영향을 주지 않는다. */
export class Effects {
  readonly light: ParticleField;
  readonly dust: ParticleField;
  private rng: Rng = createRng(9001);
  private stepClock = 0;

  constructor(scale: number) {
    this.light = new ParticleField(Math.round(320 * scale), true);
    this.dust = new ParticleField(Math.round(150 * scale), false);
  }

  reset(): void {
    this.light.clear();
    this.dust.clear();
    this.rng = createRng(9001);
    this.stepClock = 0;
  }

  update(dt: number): void {
    this.light.update(dt);
    this.dust.update(dt);
  }

  /** 반딧불을 품는 순간: 콤보가 높을수록 조각이 많고 크게 튄다 */
  pickup(x: number, y: number, z: number, multiplier: number, speed: number): void {
    const { rng } = this;
    const count = 7 + multiplier * 3;
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2 + rng() * 0.7;
      const v = range(rng, 1.3, 3.1) * (0.85 + multiplier * 0.15);
      this.light.emit({
        x, y, z,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v + 1.1,
        vz: -speed * range(rng, 0.62, 0.95),
        life: range(rng, 0.32, 0.6),
        size: range(rng, 0.05, 0.11),
        grow: 0.15,
        color: rng() < 0.4 ? GOLD_HOT : GOLD,
        drag: 2.4,
        shape: rng() < 0.35 ? 1 : 0,
        spin: range(rng, -4, 4),
      });
    }
    this.light.emit({ x, y, z, vx: 0, vy: 0, vz: -speed * 0.9, life: 0.2, size: 0.3 + multiplier * 0.07, grow: 1.9, color: GOLD, alpha: 0.55 });
  }

  land(x: number, z: number, impact: number, speed: number): void {
    const { rng } = this;
    const k = Math.min(1.5, impact / FULL_FALL);
    const count = Math.round(8 * k) + 3;
    for (let i = 0; i < count; i += 1) {
      const side = i % 2 ? 1 : -1;
      this.dust.emit({
        x: x + side * range(rng, 0.05, 0.3),
        y: range(rng, 0.04, 0.12),
        z: z + range(rng, -0.35, 0.35),
        vx: side * range(rng, 0.9, 2.6) * k,
        vy: range(rng, 0.5, 1.5) * k,
        vz: -speed * range(rng, 0.25, 0.5),
        life: range(rng, 0.38, 0.66),
        size: range(rng, 0.13, 0.24) * (0.8 + k * 0.3),
        grow: 2.4,
        color: rng() < 0.5 ? DUST : DUST_WARM,
        alpha: 0.5,
        drag: 3.6,
        spin: range(rng, -1.6, 1.6),
      });
    }
  }

  takeoff(x: number, z: number, speed: number): void {
    const { rng } = this;
    for (let i = 0; i < 5; i += 1) {
      this.dust.emit({
        x: x + range(rng, -0.2, 0.2),
        y: 0.06,
        z: z + range(rng, 0, 0.45),
        vx: range(rng, -0.9, 0.9),
        vy: range(rng, 0.3, 0.9),
        vz: -speed * range(rng, 0.05, 0.2),
        life: range(rng, 0.3, 0.5),
        size: range(rng, 0.1, 0.18),
        grow: 2.2,
        color: DUST,
        alpha: 0.42,
        drag: 3.2,
        spin: range(rng, -1.5, 1.5),
      });
    }
  }

  /** 달리는 발밑의 잔먼지와 미끄러질 때의 긴 먼지 */
  ground(x: number, z: number, dt: number, speed: number, sliding: boolean): void {
    this.stepClock += dt * (sliding ? 46 : 5 + speed * 0.32);
    const { rng } = this;
    while (this.stepClock > 1) {
      this.stepClock -= 1;
      const side = rng() < 0.5 ? -1 : 1;
      if (!sliding) {
        this.dust.emit({
          x: x + side * range(rng, 0.05, 0.16),
          y: 0.05,
          z: z + range(rng, 0.1, 0.45),
          vx: side * range(rng, 0.1, 0.5),
          vy: range(rng, 0.2, 0.6),
          vz: -speed * 0.12,
          life: range(rng, 0.25, 0.42),
          size: range(rng, 0.06, 0.11),
          grow: 2.1,
          color: DUST,
          alpha: 0.26,
          drag: 3,
          spin: range(rng, -1.5, 1.5),
        });
        continue;
      }
      this.dust.emit({
        x: x + side * range(rng, 0.14, 0.34),
        y: 0.07,
        z: z + range(rng, -0.2, 0.5),
        vx: side * range(rng, 0.8, 2.1),
        vy: range(rng, 0.35, 1.1),
        vz: -speed * range(rng, 0.3, 0.55),
        life: range(rng, 0.28, 0.5),
        size: range(rng, 0.1, 0.19),
        grow: 2.3,
        color: rng() < 0.5 ? DUST : DUST_WARM,
        alpha: 0.42,
        drag: 3,
        spin: range(rng, -2, 2),
      });
      if (rng() < 0.22) {
        this.light.emit({
          x: x + side * 0.2, y: 0.08, z,
          vx: side * range(rng, 0.6, 1.8),
          vy: range(rng, 0.8, 1.8),
          vz: -speed * 0.45,
          life: 0.28,
          size: 0.045,
          color: GOLD,
          alpha: 0.8,
          gravity: 6,
        });
      }
    }
  }

  hit(obstacle: Obstacle, x: number, y: number, speed: number): void {
    this.debris(obstacle, x, y, speed, 0.7);
    const { rng } = this;
    const z = -obstacle.z + obstacle.halfDepth;
    for (let i = 0; i < 12; i += 1) {
      const a = rng() * Math.PI * 2;
      const v = range(rng, 1.6, 4.4);
      this.light.emit({
        x, y: y + 0.55, z,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v + 1.2,
        vz: range(rng, -3, 2),
        life: range(rng, 0.22, 0.45),
        size: range(rng, 0.05, 0.1),
        color: i % 3 ? HURT : GOLD,
        drag: 2.5,
        shape: i % 2,
      });
    }
    // 몸에서 흩어지는 반딧불빛: 목숨 하나를 잃었다는 표시
    for (let i = 0; i < 8; i += 1) {
      this.light.emit({
        x, y: y + 0.6, z: z + 0.3,
        vx: range(rng, -1.8, 1.8),
        vy: range(rng, 1.4, 3.4),
        vz: -speed * range(rng, 0.2, 0.7),
        life: range(rng, 0.7, 1.2),
        size: range(rng, 0.06, 0.1),
        color: GOLD,
        alpha: 0.9,
        drag: 1.2,
        gravity: 1.6,
      });
    }
  }

  /** 달의 가호로 뚫고 지나가기 */
  smash(obstacle: Obstacle, x: number, y: number, speed: number): void {
    this.debris(obstacle, x, y, speed, 1.25);
    const { rng } = this;
    const z = -obstacle.z;
    for (let i = 0; i < 16; i += 1) {
      const a = (i / 16) * Math.PI * 2;
      const v = range(rng, 2.4, 5.2);
      this.light.emit({
        x, y: y + 0.6, z,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v * 0.8 + 0.8,
        vz: -speed * range(rng, 0.5, 1),
        life: range(rng, 0.3, 0.6),
        size: range(rng, 0.07, 0.15),
        color: MOON,
        drag: 2.2,
        shape: i % 2,
        spin: range(rng, -5, 5),
      });
    }
    this.light.emit({ x, y: y + 0.6, z, vx: 0, vy: 0, vz: -speed * 0.9, life: 0.26, size: 0.7, grow: 2.6, color: MOON, alpha: 0.6 });
  }

  moonStart(x: number, y: number, z: number, speed: number): void {
    const { rng } = this;
    for (let i = 0; i < 26; i += 1) {
      const a = (i / 26) * Math.PI * 2;
      const v = range(rng, 1.6, 3.8);
      this.light.emit({
        x: x + Math.cos(a) * 0.3,
        y: y + 0.6 + Math.sin(a) * 0.3,
        z,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v + 0.6,
        vz: -speed * range(rng, 0.85, 1.1),
        life: range(rng, 0.45, 0.85),
        size: range(rng, 0.06, 0.13),
        color: MOON,
        drag: 1.8,
        shape: i % 2,
        spin: range(rng, -4, 4),
      });
    }
    this.light.emit({ x, y: y + 0.6, z, vx: 0, vy: 0, vz: -speed, life: 0.42, size: 0.5, grow: 5.5, color: MOON, alpha: 0.55 });
  }

  /** 가호를 두른 동안 흘리는 달빛 가루 */
  moonDrip(x: number, y: number, z: number, speed: number): void {
    const { rng } = this;
    this.light.emit({
      x: x + range(rng, -0.45, 0.45),
      y: y + range(rng, 0.15, 1.1),
      z: z + range(rng, -0.3, 0.9),
      vx: range(rng, -0.4, 0.4),
      vy: range(rng, 0.1, 0.8),
      vz: -speed * 0.35,
      life: range(rng, 0.35, 0.7),
      size: range(rng, 0.045, 0.09),
      color: MOON,
      alpha: 0.9,
      shape: rng() < 0.6 ? 1 : 0,
      spin: range(rng, -3, 3),
    });
  }

  /** 게임 오버: 꼬리빛이 하나둘 하늘로 돌아간다 */
  farewell(x: number, y: number, z: number): void {
    const { rng } = this;
    this.light.emit({
      x: x + range(rng, -0.4, 0.4),
      y: y + range(rng, 0.1, 0.4),
      z: z + range(rng, 0.1, 1.5),
      vx: range(rng, -0.25, 0.25),
      vy: range(rng, 0.5, 1.2),
      vz: range(rng, -0.2, 0.2),
      life: range(rng, 1.2, 2.2),
      size: range(rng, 0.04, 0.085),
      color: GOLD,
      alpha: 0.9,
      drag: 0.2,
    });
  }

  dispose(): void {
    this.light.dispose();
    this.dust.dispose();
  }

  private debris(obstacle: Obstacle, x: number, y: number, speed: number, power: number): void {
    const { rng } = this;
    const color = obstacle.kind === 'log' ? BARK : obstacle.kind === 'branch' ? LEAF : STONE;
    const height = obstacle.kind === 'branch' ? 1.4 : obstacle.kind === 'log' ? 0.35 : 0.8;
    for (let i = 0; i < 14; i += 1) {
      this.dust.emit({
        x: x + range(rng, -0.7, 0.7),
        y: height + range(rng, -0.25, 0.45),
        z: -obstacle.z + range(rng, -0.3, 0.4),
        vx: range(rng, -3.4, 3.4) * power,
        vy: range(rng, 1.4, 5) * power,
        vz: -speed * range(rng, 0.2, 0.75) * power,
        life: range(rng, 0.5, 0.95),
        size: range(rng, 0.05, 0.13),
        grow: 0.8,
        color,
        gravity: 13,
        drag: 0.6,
        spin: range(rng, -12, 12),
        shape: 1,
      });
    }
    for (let i = 0; i < 6; i += 1) {
      this.dust.emit({
        x: x + range(rng, -0.5, 0.5),
        y: y + range(rng, 0.1, 0.8),
        z: -obstacle.z,
        vx: range(rng, -1.8, 1.8),
        vy: range(rng, 0.4, 1.8),
        vz: -speed * range(rng, 0.1, 0.4),
        life: range(rng, 0.4, 0.7),
        size: range(rng, 0.2, 0.34),
        grow: 2.2,
        color: DUST,
        alpha: 0.45,
        drag: 3,
        spin: range(rng, -1.5, 1.5),
      });
    }
  }
}
