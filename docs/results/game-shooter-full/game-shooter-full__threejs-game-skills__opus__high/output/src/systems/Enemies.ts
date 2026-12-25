import * as THREE from 'three';
import { ARENA_HALF, COLORS, ENEMY, FEEL, POOL, SNIPER, type EnemyKind } from '../game/config';
import type { Arena } from '../world/Arena';
import {
  rusherBody,
  rusherGlow,
  sniperBody,
  sniperGlow,
  splitterBody,
  splitterGlow,
} from '../entities/droneGeometry';

export interface Enemy {
  id: number;
  kind: EnemyKind;
  hp: number;
  x: number;
  z: number;
  vx: number;
  vz: number;
  kx: number;
  kz: number;
  yaw: number;
  flash: number;
  entered: boolean;
  phase: number;
  state: 'move' | 'aim';
  timer: number;
  aimX: number;
  aimZ: number;
  aimLen: number;
  aimTotal: number;
  strafe: number;
  spawnT: number;
  radius: number;
  speed: number;
}

export interface EnemyContext {
  px: number;
  pz: number;
  rng: () => number;
  arena: Arena;
  /** sniper finished its telegraph: fire along (dx,dz). telegraphTime is the warning it gave. */
  fireSniper: (e: Enemy, dx: number, dz: number, telegraphTime: number) => void;
  onAimStart: (e: Enemy) => void;
  onAimLock: (e: Enemy) => void;
}

/** Adds an instanced per-instance white flash to a standard material. */
export function addFlashAttribute(material: THREE.MeshStandardMaterial): void {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aFlash;\nvarying float vFlash;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFlash = aFlash;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vFlash;')
      .replace(
        '#include <opaque_fragment>',
        '#include <opaque_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(3.0), clamp(vFlash, 0.0, 1.0));',
      );
  };
  material.customProgramCacheKey = () => 'flash-v1';
}

class KindMesh {
  readonly body: THREE.InstancedMesh;
  readonly glow: THREE.InstancedMesh;
  readonly flash: THREE.InstancedBufferAttribute;
  count = 0;

  constructor(bodyGeo: THREE.BufferGeometry, glowGeo: THREE.BufferGeometry, bodyMat: THREE.Material, glowColor: THREE.Color) {
    this.flash = new THREE.InstancedBufferAttribute(new Float32Array(POOL.enemies), 1);
    this.flash.setUsage(THREE.DynamicDrawUsage);
    bodyGeo.setAttribute('aFlash', this.flash);
    this.body = new THREE.InstancedMesh(bodyGeo, bodyMat, POOL.enemies);
    this.body.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.body.castShadow = true;
    this.body.frustumCulled = false;
    this.body.count = 0;
    const glowMat = new THREE.MeshBasicMaterial({ color: glowColor, vertexColors: true });
    this.glow = new THREE.InstancedMesh(glowGeo, glowMat, POOL.enemies);
    this.glow.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.glow.frustumCulled = false;
    this.glow.count = 0;
  }
}

export class Enemies {
  readonly group = new THREE.Group();
  readonly list: Enemy[] = [];
  count = 0;
  private nextId = 1;
  private readonly meshes: Record<'rusher' | 'sniper' | 'splitter', KindMesh>;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly p = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private readonly up = new THREE.Vector3(0, 1, 0);
  private readonly n2 = new THREE.Vector2();

  constructor() {
    for (let i = 0; i < POOL.enemies; i += 1) {
      this.list.push({
        id: 0,
        kind: 'rusher',
        hp: 1,
        x: 0,
        z: 0,
        vx: 0,
        vz: 0,
        kx: 0,
        kz: 0,
        yaw: 0,
        flash: 0,
        entered: false,
        phase: 0,
        state: 'move',
        timer: 0,
        aimX: 0,
        aimZ: 1,
        aimLen: 0,
        aimTotal: 0,
        strafe: 1,
        spawnT: 0,
        radius: 0.5,
        speed: 1,
      });
    }
    const bodyMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.75 });
    addFlashAttribute(bodyMat);
    const hacked = new THREE.Color(COLORS.hacked).multiplyScalar(2.4);
    const sniperGlowColor = new THREE.Color(COLORS.telegraph).multiplyScalar(2.6);
    const splitGlow = new THREE.Color(0xc04dff).multiplyScalar(2.4);
    this.meshes = {
      rusher: new KindMesh(rusherBody(), rusherGlow(), bodyMat, hacked),
      sniper: new KindMesh(sniperBody(), sniperGlow(), bodyMat, sniperGlowColor),
      splitter: new KindMesh(splitterBody(), splitterGlow(), bodyMat, splitGlow),
    };
    for (const k of Object.values(this.meshes)) this.group.add(k.body, k.glow);
  }

  clear(): void {
    this.count = 0;
    this.writeInstances(0);
  }

  spawn(kind: EnemyKind, x: number, z: number, rng: () => number): Enemy | null {
    if (this.count >= this.list.length) return null;
    const e = this.list[this.count];
    this.count += 1;
    const def = ENEMY[kind];
    e.id = this.nextId++;
    e.kind = kind;
    e.hp = def.hp;
    e.radius = def.radius;
    e.speed = def.speed * (0.92 + rng() * 0.16);
    e.x = x;
    e.z = z;
    e.vx = 0;
    e.vz = 0;
    e.kx = 0;
    e.kz = 0;
    e.yaw = Math.atan2(-x, -z);
    e.flash = 0;
    e.entered = Math.abs(x) < ARENA_HALF - 0.5 && Math.abs(z) < ARENA_HALF - 0.5;
    e.phase = rng() * Math.PI * 2;
    e.state = 'move';
    e.timer = SNIPER.firstShotMin + rng() * (SNIPER.firstShotMax - SNIPER.firstShotMin);
    e.aimX = 0;
    e.aimZ = 1;
    e.aimLen = 0;
    e.aimTotal = 0;
    e.strafe = rng() > 0.5 ? 1 : -1;
    e.spawnT = 0;
    return e;
  }

  removeAt(i: number): void {
    this.count -= 1;
    const last = this.list[this.count];
    this.list[this.count] = this.list[i];
    this.list[i] = last;
  }

  hit(e: Enemy, damage: number, dirX: number, dirZ: number): void {
    e.hp -= damage;
    e.flash = FEEL.hitFlash;
    const kb = e.kind === 'splitter' ? FEEL.knockback * 0.6 : FEEL.knockback;
    e.kx += dirX * kb;
    e.kz += dirZ * kb;
    if (e.state === 'aim') {
      // getting hit does not cancel the shot, but snipers wobble so the hit reads
      e.kx *= 0.5;
      e.kz *= 0.5;
    }
  }

  update(dt: number, time: number, ctx: EnemyContext): void {
    const { px, pz, arena } = ctx;
    const lim = ARENA_HALF - 0.6;
    for (let i = 0; i < this.count; i += 1) {
      const e = this.list[i];
      e.spawnT = Math.min(1, e.spawnT + dt * 2.5);
      if (e.flash > 0) e.flash = Math.max(0, e.flash - dt);
      let dx = px - e.x;
      let dz = pz - e.z;
      const dist = Math.hypot(dx, dz) || 1e-4;
      dx /= dist;
      dz /= dist;

      let wantX = dx;
      let wantZ = dz;
      let speed = e.speed;

      if (e.kind === 'sniper') {
        if (!e.entered) {
          // fly straight onto the deck first
          wantX = -Math.sign(e.x) * (Math.abs(e.x) > ARENA_HALF - 1 ? 1 : 0);
          wantZ = -Math.sign(e.z) * (Math.abs(e.z) > ARENA_HALF - 1 ? 1 : 0);
          const l = Math.hypot(wantX, wantZ) || 1;
          wantX /= l;
          wantZ /= l;
        } else {
          const band = dist - SNIPER.keepDistance;
          const radial = Math.max(-1, Math.min(1, band / 2));
          // tangential strafe keeps snipers moving around the player
          wantX = dx * radial + -dz * e.strafe * 0.6;
          wantZ = dz * radial + dx * e.strafe * 0.6;
          const l = Math.hypot(wantX, wantZ) || 1;
          wantX /= l;
          wantZ /= l;
          if (Math.abs(e.x) > lim - 1.5 || Math.abs(e.z) > lim - 1.5) {
            // steer back from the rail
            wantX -= Math.sign(e.x) * (Math.abs(e.x) > lim - 1.5 ? 1 : 0);
            wantZ -= Math.sign(e.z) * (Math.abs(e.z) > lim - 1.5 ? 1 : 0);
          }
        }
        this.updateSniper(e, dt, dist, dx, dz, ctx);
        if (e.state === 'aim') speed *= 0.25;
      } else if (e.entered) {
        // obstacle look-ahead: slide around crates and the reactor
        const free = arena.raycast(e.x, e.z, dx, dz, 2.6);
        if (free < 2.6 && dist > free) {
          const lx = -dz;
          const lz = dx;
          const leftFree = arena.raycast(e.x, e.z, (dx + lx) * 0.7071, (dz + lz) * 0.7071, 3);
          const rightFree = arena.raycast(e.x, e.z, (dx - lx) * 0.7071, (dz - lz) * 0.7071, 3);
          const side = leftFree >= rightFree ? 1 : -1;
          wantX = dx * 0.25 + lx * side;
          wantZ = dz * 0.25 + lz * side;
          const l = Math.hypot(wantX, wantZ) || 1;
          wantX /= l;
          wantZ /= l;
        }
      }

      // separation from neighbours
      let sx = 0;
      let sz = 0;
      for (let j = 0; j < this.count; j += 1) {
        if (j === i) continue;
        const o = this.list[j];
        const ox = e.x - o.x;
        const oz = e.z - o.z;
        const rr = (e.radius + o.radius) * 1.15;
        const d2 = ox * ox + oz * oz;
        if (d2 < rr * rr && d2 > 1e-6) {
          const d = Math.sqrt(d2);
          const push = (rr - d) / rr;
          sx += (ox / d) * push;
          sz += (oz / d) * push;
        }
      }
      wantX += sx * 1.6;
      wantZ += sz * 1.6;

      // velocity smoothing gives drones a little inertia
      const accel = 1 - Math.exp(-dt * 6);
      e.vx += (wantX * speed - e.vx) * accel;
      e.vz += (wantZ * speed - e.vz) * accel;
      const kDecay = Math.exp(-dt * 10);
      e.kx *= kDecay;
      e.kz *= kDecay;
      e.x += (e.vx + e.kx) * dt;
      e.z += (e.vz + e.kz) * dt;

      if (!e.entered) {
        if (Math.abs(e.x) < ARENA_HALF - 0.8 && Math.abs(e.z) < ARENA_HALF - 0.8) e.entered = true;
      } else {
        e.x = Math.max(-lim, Math.min(lim, e.x));
        e.z = Math.max(-lim, Math.min(lim, e.z));
        this.p.set(e.x, 0, e.z);
        if (arena.resolveCircle(this.p, e.radius, this.n2)) {
          e.x = this.p.x;
          e.z = this.p.z;
        }
      }

      // facing
      const faceX = e.kind === 'sniper' ? (e.state === 'aim' ? e.aimX : dx) : e.vx;
      const faceZ = e.kind === 'sniper' ? (e.state === 'aim' ? e.aimZ : dz) : e.vz;
      if (Math.abs(faceX) + Math.abs(faceZ) > 0.01) {
        const target = Math.atan2(faceX, faceZ);
        let diff = target - e.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        e.yaw += diff * Math.min(1, dt * 10);
      }
    }
    this.writeInstances(time);
  }

  private updateSniper(e: Enemy, dt: number, dist: number, dx: number, dz: number, ctx: EnemyContext): void {
    if (e.state === 'move') {
      e.timer -= dt;
      if (e.timer <= 0) {
        const inside = Math.abs(e.x) < ARENA_HALF - 1 && Math.abs(e.z) < ARENA_HALF - 1;
        const clear = ctx.arena.raycast(e.x, e.z, dx, dz, dist) >= dist - 0.3;
        if (e.entered && inside && dist < 22 && clear) {
          e.state = 'aim';
          e.timer = SNIPER.telegraph;
          e.aimTotal = 0;
          e.aimX = dx;
          e.aimZ = dz;
          ctx.onAimStart(e);
        } else {
          e.timer = 0.35;
        }
      }
      return;
    }
    // aiming: track during the first part, then lock
    const prev = e.timer;
    e.timer -= dt;
    e.aimTotal += dt;
    if (e.timer > SNIPER.lockTime) {
      const turn = Math.min(1, dt * 5);
      e.aimX += (dx - e.aimX) * turn;
      e.aimZ += (dz - e.aimZ) * turn;
      const l = Math.hypot(e.aimX, e.aimZ) || 1;
      e.aimX /= l;
      e.aimZ /= l;
    } else if (prev > SNIPER.lockTime) {
      ctx.onAimLock(e);
    }
    e.aimLen = ctx.arena.raycast(e.x + e.aimX * 1.2, e.z + e.aimZ * 1.2, e.aimX, e.aimZ, 34);
    if (e.timer <= 0) {
      ctx.fireSniper(e, e.aimX, e.aimZ, e.aimTotal);
      e.state = 'move';
      e.timer = SNIPER.cooldownMin + ctx.rng() * (SNIPER.cooldownMax - SNIPER.cooldownMin);
      e.strafe = ctx.rng() > 0.5 ? 1 : -1;
    }
  }

  writeInstances(time: number): void {
    const counts = { rusher: 0, sniper: 0, splitter: 0 };
    for (let i = 0; i < this.count; i += 1) {
      const e = this.list[i];
      const key = e.kind === 'mini' ? 'rusher' : e.kind;
      const km = this.meshes[key];
      const idx = counts[key];
      counts[key] += 1;
      const bob = Math.sin(time * 3 + e.phase) * 0.12;
      const baseY = e.kind === 'splitter' ? 1.05 : e.kind === 'sniper' ? 1.25 : 0.95;
      const scale = (e.kind === 'mini' ? 0.66 : 1) * 1.25 * (0.3 + 0.7 * e.spawnT);
      // bank into turns
      const bank = Math.max(-0.5, Math.min(0.5, (e.vx * Math.cos(e.yaw) - e.vz * Math.sin(e.yaw)) * -0.08));
      this.q.setFromAxisAngle(this.up, e.yaw);
      if (e.kind !== 'sniper') {
          const qb = TMP_Q.setFromAxisAngle(FWD.set(Math.sin(e.yaw), 0, Math.cos(e.yaw)), bank);
        this.q.premultiply(qb);
      }
      if (e.kind === 'splitter') {
        // splitter rolls slowly
        TMP_Q.setFromAxisAngle(FWD.set(0, 0, 1), Math.sin(time * 2 + e.phase) * 0.25);
        this.q.multiply(TMP_Q);
      }
      const hitSquash = e.flash > 0 ? 1 + e.flash * 3 : 1;
      this.p.set(e.x, baseY + bob, e.z);
      this.s.set(scale * hitSquash, scale / hitSquash, scale * hitSquash);
      this.m.compose(this.p, this.q, this.s);
      km.body.setMatrixAt(idx, this.m);
      km.glow.setMatrixAt(idx, this.m);
      (km.flash.array as Float32Array)[idx] = e.flash > 0 ? 1 : 0;
    }
    for (const key of ['rusher', 'sniper', 'splitter'] as const) {
      const km = this.meshes[key];
      km.body.count = counts[key];
      km.glow.count = counts[key];
      km.body.instanceMatrix.needsUpdate = true;
      km.glow.instanceMatrix.needsUpdate = true;
      km.flash.needsUpdate = true;
    }
  }
}

const TMP_Q = new THREE.Quaternion();
const FWD = new THREE.Vector3();
