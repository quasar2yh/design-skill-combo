import * as THREE from 'three';
import type { ActiveObstacle } from '../world/Obstacles';

type ObstacleKind = ActiveObstacle['kind'];
import { PALETTE } from '../world/materials';
import { BillboardPool, ENV, MODE, SHAPE } from './Billboards';
import { updateClarity } from './clarity';
import { ImpactPost } from './ImpactPost';
import { ArcRibbon, GroundSigil, MoonBeam, ShardPool, SpiritTrail, createArcGeometry } from './Shapes';

export interface VfxContext {
  foxX: number;
  foxY: number;
  sliding: boolean;
  /** Glowing tail tip (world). */
  tail: THREE.Vector3;
  /** Approaching blessing orb, or null. */
  orb: THREE.Vector3 | null;
  /** 0..1 — how close the next obstacle in the fox's lane is during the blessing. */
  charge: number;
  /** Seconds of blessing left (0 = none). */
  blessing: number;
  /** Final-second warning of the blessing. */
  blessingWarn: boolean;
}

const hdr = (hex: string, k: number) => new THREE.Color(hex).multiplyScalar(k);

const C = {
  gold: PALETTE.firefly.clone().multiplyScalar(3.4),
  goldSoft: PALETTE.firefly.clone().multiplyScalar(2.4),
  goldHot: hdr('#fff3c4', 3.0),
  moon: PALETTE.moon.clone().multiplyScalar(2.6),
  moonSoft: PALETTE.moon.clone().multiplyScalar(1.5),
  moonHot: hdr('#ffffff', 3.2),
  moonBeam: hdr('#9fc4ff', 0.65),
  beamHot: hdr('#dfeaff', 1.2),
  hit: hdr('#ff5a3a', 3.0),
  spark: hdr('#ffb070', 2.6),
  suck: hdr('#ffe2c8', 2.2),
  ember: hdr('#ff8a4a', 2.2),
};

const SHARD_COLORS: Record<'wood' | 'leaf' | 'stone' | 'moon', THREE.Color[]> = {
  wood: [new THREE.Color('#6a4430'), new THREE.Color('#c79a66'), new THREE.Color('#4d7a3a')],
  leaf: [new THREE.Color('#2f5a3a'), new THREE.Color('#4a3122'), new THREE.Color('#9fc0ae')],
  stone: [new THREE.Color('#7c8691'), new THREE.Color('#5c656e'), new THREE.Color('#5d8a48')],
  moon: [new THREE.Color('#dfeaff'), new THREE.Color('#b9d0ff')],
};

const DUST_COLORS = {
  wood: new THREE.Color('#a08a74'),
  leaf: new THREE.Color('#7f9a78'),
  stone: new THREE.Color('#a3abb5'),
  moon: new THREE.Color('#aebfdc'),
};

function family(kind: ObstacleKind | null): 'wood' | 'leaf' | 'stone' {
  if (kind === 'rock') return 'stone';
  if (kind === 'branch') return 'leaf';
  return 'wood';
}

/**
 * Event-driven VFX for the big moments, each with anticipation → climax →
 * aftermath beats. Shapes are deliberately different per event:
 *  - score: star glint + homing spirit motes into the tail, crescent sweep on tier-up
 *  - hit: hold-and-pop jagged impact star, suction splinters, shards, dust, embers
 *  - blessing: orb suction, vertical moonbeam drop, ground sigil, spirit trail, aura shatter
 *  - smash: aura charge, vertical crescent cleave, glowing moon shards
 */
export class MoonVfx {
  readonly group = new THREE.Group();
  readonly post = new ImpactPost();
  private readonly glints = new BillboardPool(420, true);
  private readonly puffs = new BillboardPool(64, false);
  private readonly shards = new ShardPool(110, PALETTE.moon.clone().multiplyScalar(1.4));
  private readonly arcGeometry = createArcGeometry();
  private readonly ribbons: ArcRibbon[];
  private readonly beam = new MoonBeam(C.moonBeam, C.beamHot);
  private readonly sigil = new GroundSigil(C.moonSoft);
  private readonly trail = new SpiritTrail(C.moonSoft);
  private readonly foxAnchor = new THREE.Vector3();
  private readonly tail = new THREE.Vector3();
  private foxX = 0;
  private foxY = 0;
  private sliding = false;
  private orbAcc = 0;
  private chargeAcc = 0;
  private warnAcc = 0;
  private reduced = false;
  /** Homing motes that reached the tail since the last read. */
  arrivals = 0;

  constructor(private readonly rng: () => number) {
    this.ribbons = [new ArcRibbon(this.arcGeometry), new ArcRibbon(this.arcGeometry), new ArcRibbon(this.arcGeometry)];
    this.group.add(this.sigil.mesh, this.puffs.mesh, this.shards.mesh, this.beam.mesh, this.trail.mesh, this.glints.mesh);
    for (const r of this.ribbons) this.group.add(r.mesh);
    this.glints.onArrive = (x, y, z) => {
      this.arrivals += 1;
      this.glints.spawn({ shape: SHAPE.star, x, y, z, life: 0.2, size: 0.5, sizeEnd: 0.7, color: C.goldHot, clarity: 0.3, scroll: false, rot: 0.4 });
    };
  }

  setReducedMotion(on: boolean): void {
    this.reduced = on;
    this.post.reducedMotion = on;
  }

  // ---------------------------------------------------------------- events

  /** Score: firefly collected at (x,y,z). */
  collect(x: number, y: number, z: number, mult: number, tierUp: boolean): void {
    const r = this.rng;
    // Climax: a crisp four-point glint (bigger per multiplier).
    this.glints.spawn({ shape: SHAPE.star, x, y, z, life: 0.28, size: 0.7 + mult * 0.2, sizeEnd: 0.95 + mult * 0.25, color: C.gold, clarity: 0.45, scroll: false, rot: r() * 0.3 });
    // Aftermath: the light is carried home — spirit motes curve into the tail.
    const motes = 1 + mult;
    for (let i = 0; i < motes; i += 1) {
      const side = (i % 2 === 0 ? 1 : -1) * (x >= this.foxX ? 1 : -1);
      this.glints.spawn({
        shape: SHAPE.mote,
        mode: MODE.homing,
        env: ENV.homing,
        x: x + (r() - 0.5) * 0.15,
        y: y + (r() - 0.5) * 0.15,
        z,
        ax: side * (0.45 + r() * 0.4),
        ay: 0.55 + r() * 0.5,
        az: 0.25 + r() * 0.3,
        life: 0.26 + i * 0.05,
        delay: 0.02 + i * 0.035,
        size: 0.17,
        color: C.goldSoft,
        clarity: 0.55,
        scroll: false,
        arriveGlint: i === motes - 1,
      });
    }
    if (tierUp) this.comboTier(mult);
  }

  private comboTier(mult: number): void {
    const [a, b] = this.ribbons;
    a.offset.set(0, 0.42, 0);
    a.mesh.scale.set(1.05, 1, 1.05);
    a.mesh.rotation.set(0.22, 0, 0);
    a.play({ color: C.goldSoft, hot: C.goldHot, sweep: 0.17, life: 0.5, clarity: 0.7 });
    if (mult >= 3) {
      b.offset.set(0, 0.95, 0);
      b.mesh.scale.set(-1.3, 1, 1.3); // mirrored: sweeps the other way
      b.mesh.rotation.set(-0.12, 0, 0);
      b.play({ color: C.gold, hot: C.goldHot, sweep: 0.2, life: 0.6, delay: 0.05, clarity: 0.7 });
    }
  }

  /** Collision: the fox ran into an obstacle (kind null = test/forced hit). */
  hit(x: number, y: number, z: number, kind: ObstacleKind | null): void {
    const r = this.rng;
    const fam = family(kind);
    const HOLD = 0.08; // the gameplay hitstop
    // Anticipation / hold: the impact star contracts while splinters are sucked in.
    this.glints.spawn({ shape: SHAPE.impact, env: ENV.impact, x, y, z, life: 0.36, size: 1.15, sizeEnd: 1.9, color: C.hit, clarity: 0.85, rot: r() * 6.28, seed: r() });
    for (let i = 0; i < 7; i += 1) {
      this.glints.spawn({ shape: SHAPE.splinter, mode: MODE.suction, env: ENV.suction, x, y, z, ax: x, ay: y, az: z, radius: 1.0 + r() * 0.5, angle: (i / 7) * 6.28 + r() * 0.4, turns: 0.04, life: HOLD, size: 0.11, color: C.suck, clarity: 0.7 });
    }
    // Climax (after the hold): splinter sparks fan out sideways and up.
    for (let i = 0; i < 14; i += 1) {
      const side = i % 2 === 0 ? 1 : -1;
      this.glints.spawn({ shape: SHAPE.splinter, x, y, z, vx: side * (2 + r() * 6), vy: 1 + r() * 5, vz: (r() - 0.75) * 4, gravity: 10, drag: 1.6, life: 0.32 + r() * 0.2, delay: HOLD, size: 0.09, color: C.spark, clarity: 0.85 });
    }
    // Payload: real chunks of the obstacle.
    this.shards.burst(x, y, z, SHARD_COLORS[fam], kind ? 14 : 6, r, { delay: HOLD, speed: 5.2, size: fam === 'leaf' ? 0.18 : 0.22, glow: 0.12 });
    // Aftermath: dust settles, embers drift up.
    for (let i = 0; i < 5; i += 1) {
      this.puffs.spawn({ shape: SHAPE.puff, env: ENV.smoke, x: x + (r() - 0.5) * 1.2, y: 0.35 + r() * 0.35, z: z + r() * 0.3, vx: (r() - 0.5) * 1.8, vy: 0.35 + r() * 0.4, drag: 1.7, life: 0.9 + r() * 0.45, delay: 0.06 + r() * 0.06, size: 0.7, sizeEnd: 1.8, color: DUST_COLORS[fam], alpha: 0.7, clarity: 1, seed: r() });
    }
    for (let i = 0; i < 8; i += 1) {
      this.glints.spawn({ shape: SHAPE.mote, x: x + (r() - 0.5) * 0.6, y: y + (r() - 0.5) * 0.4, z, vx: (r() - 0.5) * 2.4, vy: 0.8 + r() * 1.4, gravity: -0.5, drag: 1.3, life: 0.9 + r() * 0.5, delay: 0.12 + r() * 0.2, size: 0.08, color: C.ember, clarity: 0.9 });
    }
    this.post.setAnchor(this.foxAnchor.set(x, y, z));
    this.post.shockwave(0.9, 0.42, HOLD);
    this.post.chromaKick(0.0035, 0.14, HOLD);
  }

  /** Attack / destruction: the blessed fox smashes an obstacle apart. */
  smash(x: number, y: number, z: number, kind: ObstacleKind | null): void {
    const r = this.rng;
    const fam = family(kind);
    const cleave = this.ribbons[2];
    cleave.offset.set(0, 0.95, -0.85);
    cleave.followY = 0.6;
    cleave.mesh.scale.set(1.25, 1, 1.25);
    cleave.mesh.rotation.set(Math.PI / 2, 0, -0.55 + (r() - 0.5) * 0.3); // a vertical, banked slash
    cleave.play({ color: C.moon, hot: C.moonHot, sweep: 0.1, life: 0.42, len: 0.7, clarity: 0.55 });
    this.glints.spawn({ shape: SHAPE.star, x, y, z, life: 0.28, size: 1.1, sizeEnd: 1.5, color: C.moon, clarity: 0.88, rot: 0.785 });
    this.shards.burst(x, y, z, SHARD_COLORS[fam], 10, r, { glow: 1.3, speed: 6, size: 0.22 });
    this.shards.burst(x, y, z, SHARD_COLORS.moon, 4, r, { glow: 1.4, speed: 5, size: 0.12 });
    for (let i = 0; i < 10; i += 1) {
      const side = i % 2 === 0 ? 1 : -1;
      this.glints.spawn({ shape: SHAPE.crescent, x, y, z, vx: side * (2 + r() * 3.5), vy: 1 + r() * 2.5, vz: -r() * 2, gravity: 2.5, drag: 1.5, life: 0.6 + r() * 0.35, size: 0.18, spin: (r() - 0.5) * 9, rot: r() * 6.28, color: C.moonSoft, clarity: 0.85 });
    }
    for (let i = 0; i < 3; i += 1) {
      this.puffs.spawn({ shape: SHAPE.puff, env: ENV.smoke, x: x + (r() - 0.5) * 1.0, y: 0.4 + r() * 0.3, z, vx: (r() - 0.5) * 1.6, vy: 0.4, drag: 1.6, life: 0.8 + r() * 0.3, size: 0.6, sizeEnd: 1.4, color: DUST_COLORS.moon, alpha: 0.35, clarity: 1, seed: r() });
    }
    this.post.setAnchor(this.foxAnchor.set(x, y, z));
    this.post.shockwave(0.5, 0.34);
    this.post.flashOnce(0.32, '#dfeaff', 0.22);
  }

  /** Blessing taken: the moon answers. */
  blessingStart(foxX: number, foxY: number): void {
    const r = this.rng;
    this.beam.play();
    this.sigil.play();
    this.glints.spawn({ shape: SHAPE.star, x: foxX + 0.9, y: foxY + 1.5, z: 0.05, life: 0.36, delay: 0.08, size: 1.3, sizeEnd: 1.8, color: C.moon, clarity: 0.9, scroll: false, rot: 0 });
    for (let i = 0; i < 18; i += 1) {
      const a = (i / 18) * Math.PI * 2 + r() * 0.2;
      this.glints.spawn({ shape: SHAPE.crescent, x: foxX + Math.cos(a) * 0.4, y: foxY + 0.4, z: Math.sin(a) * 0.3, vx: Math.cos(a) * (3 + r() * 2.5), vy: 1.4 + r() * 1.8, vz: Math.sin(a) * (1.5 + r() * 1.5) - 1, gravity: 1.6, drag: 1.4, life: 0.8 + r() * 0.45, delay: 0.09, size: 0.2, spin: (r() - 0.5) * 7, rot: r() * 6.28, color: C.moonSoft, clarity: 0.85 });
    }
    this.post.setAnchor(this.foxAnchor.set(foxX, foxY + 0.6, 0));
    this.post.shockwave(1, 0.6, 0.09);
    this.post.flashOnce(0.16, '#e8f2ff', 0.3, 0.09);
    this.post.washOnce(0.22, '#9fc4ff', 1.1);
    this.trail.setActive(true);
  }

  /** Blessing over: the aura breaks into moonlight shards. */
  blessingEnd(foxX: number, foxY: number): void {
    const r = this.rng;
    this.trail.setActive(false);
    this.shards.burst(foxX, foxY + 0.6, 0, SHARD_COLORS.moon, 12, r, { glow: 1.3, speed: 3.2, size: 0.13, ring: true });
    for (let i = 0; i < 10; i += 1) {
      this.glints.spawn({ shape: SHAPE.crescent, x: foxX + (r() - 0.5) * 1.2, y: foxY + 0.5 + r() * 0.6, z: (r() - 0.5) * 0.6, vx: (r() - 0.5) * 1.5, vy: 0.3 + r() * 0.5, gravity: 0.9, drag: 1.2, life: 0.8 + r() * 0.3, size: 0.15, spin: (r() - 0.5) * 6, rot: r() * 6.28, color: C.moonSoft, clarity: 0.85 });
    }
    this.glints.spawn({ shape: SHAPE.star, x: foxX, y: foxY + 0.7, z: 0.05, life: 0.25, size: 1.0, sizeEnd: 1.3, color: C.moon, clarity: 0.9, scroll: false });
    this.post.setAnchor(this.foxAnchor.set(foxX, foxY + 0.6, 0));
    this.post.flashOnce(0.2, '#dfeaff', 0.2);
  }

  // ---------------------------------------------------------------- frame

  step(dt: number, dz: number, ctx: VfxContext): void {
    const r = this.rng;
    this.foxX = ctx.foxX;
    this.foxY = ctx.foxY;
    this.sliding = ctx.sliding;
    this.tail.copy(ctx.tail);
    this.foxAnchor.set(ctx.foxX, ctx.foxY + (ctx.sliding ? 0.35 : 0.6), 0);

    // Anticipation: the approaching blessing orb drinks in moonlight.
    if (ctx.orb && ctx.orb.z > -9 && ctx.orb.z < -0.9) {
      this.orbAcc += dt * 30;
      while (this.orbAcc >= 1) {
        this.orbAcc -= 1;
        this.glints.spawn({ shape: r() < 0.5 ? SHAPE.crescent : SHAPE.mote, mode: MODE.suction, env: ENV.suction, x: ctx.orb.x, y: ctx.orb.y, z: ctx.orb.z, ax: ctx.orb.x, ay: ctx.orb.y, az: ctx.orb.z, radius: 1.3 + r() * 0.6, angle: r() * 6.28, turns: 0.45, life: 0.5, size: 0.11, sizeEnd: 0.16, color: C.moonSoft, clarity: 0.8, rot: r() * 6.28 });
      }
    } else this.orbAcc = 0;

    // Anticipation: during the blessing, moonlight gathers on the fox as the next obstacle nears.
    if (ctx.charge > 0.01) {
      this.chargeAcc += dt * 34 * ctx.charge;
      while (this.chargeAcc >= 1) {
        this.chargeAcc -= 1;
        this.glints.spawn({ shape: SHAPE.splinter, mode: MODE.suctionFox, env: ENV.suction, x: this.foxAnchor.x, y: this.foxAnchor.y, z: 0, radius: 1.1 + r() * 0.4, angle: r() * 6.28, turns: 0.2, life: 0.28, size: 0.07, color: C.moonSoft, clarity: 0.75, scroll: false });
      }
    } else this.chargeAcc = 0;

    // Warning beat: in its final second the aura sheds flakes before it breaks.
    if (ctx.blessingWarn) {
      this.warnAcc += dt * 16;
      while (this.warnAcc >= 1) {
        this.warnAcc -= 1;
        this.glints.spawn({ shape: SHAPE.crescent, x: ctx.foxX + (r() - 0.5) * 1.1, y: ctx.foxY + 0.4 + r() * 0.7, z: (r() - 0.5) * 0.5, vx: (r() - 0.5) * 0.8, vy: 0.2, gravity: 1.2, drag: 1, life: 0.6, size: 0.13, spin: (r() - 0.5) * 6, rot: r() * 6.28, color: C.moonSoft, clarity: 0.85 });
      }
    } else this.warnAcc = 0;

    this.glints.step(dt, dz, this.foxAnchor, this.tail);
    this.puffs.step(dt, dz, this.foxAnchor, this.tail);
    this.shards.step(dt, dz);
    for (const rb of this.ribbons) rb.step(dt);
    this.beam.step(dt);
    this.sigil.step(dt);
    this.trail.setActive(ctx.blessing > 0);
    this.trail.step(dt, dz, ctx.tail);
    this.postDt += dt;
  }

  private postDt = 0;

  /** Upload GPU state once per rendered frame. */
  sync(camera: THREE.Camera, bufferW: number, bufferH: number, aspect: number): void {
    updateClarity(this.foxX, this.foxY, this.sliding, camera, bufferW, bufferH);
    this.glints.sync();
    this.puffs.sync();
    this.shards.sync();
    for (const rb of this.ribbons) rb.sync(this.foxX, this.foxY);
    this.beam.sync(this.foxX);
    this.sigil.sync(this.foxX);
    this.trail.sync(camera);
    this.post.update(this.postDt, camera, aspect);
    this.postDt = 0;
  }

  /** Forget every live effect (new run, title). */
  clear(): void {
    this.glints.clear();
    this.puffs.clear();
    this.shards.clear();
    for (const rb of this.ribbons) rb.clear();
    this.beam.clear();
    this.sigil.clear();
    this.trail.clear();
    this.post.clear();
    this.arrivals = 0;
    this.postDt = 0;
  }

  get reducedMotion(): boolean {
    return this.reduced;
  }

  stats(): { billboards: number; shards: number; post: boolean; trail: boolean } {
    return { billboards: this.glints.liveCount + this.puffs.liveCount, shards: this.shards.liveCount, post: this.post.active, trail: this.trail.mesh.visible };
  }

  dispose(): void {
    this.glints.dispose();
    this.puffs.dispose();
    this.shards.dispose();
    for (const rb of this.ribbons) rb.dispose();
    this.arcGeometry.dispose();
    this.beam.dispose();
    this.sigil.dispose();
    this.trail.dispose();
    this.post.dispose();
  }
}
