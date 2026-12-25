import * as THREE from 'three';
import { ARENA_HALF, COLORS, POOL } from '../game/config';
import { FlatBatch } from './FlatBatch';

export interface Bullet {
  x: number;
  z: number;
  vx: number;
  vz: number;
  dx: number;
  dz: number;
  life: number;
  age: number;
  pierce: number;
  damage: number;
  radius: number;
  /** ids of enemies already hit (so a piercing round never double-hits) */
  hit0: number;
  hit1: number;
  hit2: number;
  hitAny: boolean;
  source: number;
}

function makeBullet(): Bullet {
  return {
    x: 0,
    z: 0,
    vx: 0,
    vz: 0,
    dx: 0,
    dz: 1,
    life: 0,
    age: 0,
    pierce: 0,
    damage: 1,
    radius: 0.2,
    hit0: -1,
    hit1: -1,
    hit2: -1,
    hitAny: false,
    source: 0,
  };
}

/** Fixed-capacity pool; active items are packed at the front (swap-remove). */
export class BulletPool {
  readonly items: Bullet[] = [];
  count = 0;

  constructor(capacity: number) {
    for (let i = 0; i < capacity; i += 1) this.items.push(makeBullet());
  }

  spawn(): Bullet | null {
    if (this.count >= this.items.length) return null;
    const b = this.items[this.count];
    this.count += 1;
    b.age = 0;
    b.hit0 = -1;
    b.hit1 = -1;
    b.hit2 = -1;
    b.hitAny = false;
    return b;
  }

  removeAt(i: number): void {
    this.count -= 1;
    const last = this.items[this.count];
    this.items[this.count] = this.items[i];
    this.items[i] = last;
  }

  clear(): void {
    this.count = 0;
  }
}

export class BulletRenderer {
  readonly group = new THREE.Group();
  private readonly playerTrail: FlatBatch;
  private readonly playerHead: FlatBatch;
  private readonly enemyUnder: FlatBatch;
  private readonly enemyGlow: FlatBatch;
  private readonly enemyCore: FlatBatch;
  private readonly pc = new THREE.Color(COLORS.playerBullet);
  private readonly ec = new THREE.Color(COLORS.enemyBullet);

  constructor(glowTex: THREE.Texture, streakTex: THREE.Texture) {
    this.playerTrail = new FlatBatch(POOL.playerBullets, streakTex, { renderOrder: 9 });
    this.playerHead = new FlatBatch(POOL.playerBullets, glowTex, { renderOrder: 9 });
    this.enemyUnder = new FlatBatch(POOL.enemyBullets, glowTex, { additive: false, renderOrder: 9, opacity: 0.75 });
    this.enemyGlow = new FlatBatch(POOL.enemyBullets, glowTex, { renderOrder: 10 });
    this.enemyCore = new FlatBatch(POOL.enemyBullets, glowTex, { renderOrder: 11 });
    this.group.add(
      this.playerTrail.mesh,
      this.playerHead.mesh,
      this.enemyUnder.mesh,
      this.enemyGlow.mesh,
      this.enemyCore.mesh,
    );
  }

  draw(player: BulletPool, enemy: BulletPool, time: number): void {
    const y = 1.1;
    this.playerTrail.begin();
    this.playerHead.begin();
    const p = this.pc;
    for (let i = 0; i < player.count; i += 1) {
      const b = player.items[i];
      // trail grows over the first few frames so it never starts behind the muzzle
      const len = Math.min(1.5, 0.3 + b.age * 30);
      const cx = b.x - b.dx * len * 0.42;
      const cz = b.z - b.dz * len * 0.42;
      this.playerTrail.push(cx, y, cz, b.dx, b.dz, 0.24, len, p.r * 2.6, p.g * 2.6, p.b * 2.6);
      this.playerHead.push(b.x, y, b.z, b.dx, b.dz, 0.5, 0.5, p.r * 1.6 + 0.5, p.g * 1.6 + 0.5, p.b * 1.6 + 0.5);
    }
    this.playerTrail.end();
    this.playerHead.end();

    this.enemyUnder.begin();
    this.enemyGlow.begin();
    this.enemyCore.begin();
    const e = this.ec;
    for (let i = 0; i < enemy.count; i += 1) {
      const b = enemy.items[i];
      const pulse = 1 + 0.18 * Math.sin(time * 24 + i);
      const s = b.radius * 2;
      this.enemyUnder.push(b.x, y - 0.02, b.z, 0, -1, s * 2.4, s * 2.4, 0, 0, 0);
      this.enemyGlow.push(b.x, y, b.z, 0, -1, s * 2.3 * pulse, s * 2.3 * pulse, e.r * 1.5, e.g * 1.5, e.b * 1.5);
      this.enemyCore.push(b.x, y + 0.01, b.z, 0, -1, s * 1.05, s * 1.05, 2.4, 1.5, 0.9);
    }
    this.enemyUnder.end();
    this.enemyGlow.end();
    this.enemyCore.end();
  }
}

export function outOfArena(x: number, z: number, margin = 3): boolean {
  const lim = ARENA_HALF + margin;
  return x < -lim || x > lim || z < -lim || z > lim;
}
