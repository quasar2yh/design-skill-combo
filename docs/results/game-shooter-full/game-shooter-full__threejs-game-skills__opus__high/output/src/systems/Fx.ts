import * as THREE from 'three';
import { POOL } from '../game/config';
import { createGlowTexture, createRingTexture, createStreakTexture } from '../world/textures';
import { FlatBatch } from './FlatBatch';

type Rng = () => number;

interface Spark {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  max: number;
  r: number;
  g: number;
  b: number;
  w: number;
  drag: number;
}

interface Debris {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  sx: number;
  sy: number;
  life: number;
  max: number;
  s: number;
  hot: number;
}

interface Ring {
  x: number;
  y: number;
  z: number;
  r0: number;
  r1: number;
  life: number;
  max: number;
  r: number;
  g: number;
  b: number;
  glow: boolean;
}

function beamTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 8;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  const g = ctx.createLinearGradient(0, 0, 64, 0);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.5)');
  g.addColorStop(0.5, 'rgba(255,255,255,1)');
  g.addColorStop(0.65, 'rgba(255,255,255,0.5)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 8);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Pooled particles, shockwave rings, flashes and immediate-mode telegraph beams. */
export class Fx {
  readonly group = new THREE.Group();
  readonly glowTex = createGlowTexture();
  readonly streakTex = createStreakTexture();
  readonly ringTex = createRingTexture();
  readonly beamTex = beamTexture();

  private readonly sparks: Spark[] = [];
  private sparkCount = 0;
  private readonly debris: Debris[] = [];
  private debrisCount = 0;
  private readonly rings: Ring[] = [];
  private ringCount = 0;

  private readonly sparkBatch: FlatBatch;
  private readonly ringBatch: FlatBatch;
  private readonly flashBatch: FlatBatch;
  /** Telegraph beams are pushed every frame by the game (begin/end handled here). */
  readonly beams: FlatBatch;
  readonly lanes: FlatBatch;
  private readonly debrisMesh: THREE.InstancedMesh;
  private readonly tmpMatrix = new THREE.Matrix4();
  private readonly tmpQuat = new THREE.Quaternion();
  private readonly tmpEuler = new THREE.Euler();
  private readonly tmpPos = new THREE.Vector3();
  private readonly tmpScale = new THREE.Vector3();
  private readonly tmpColor = new THREE.Color();

  constructor(private rng: Rng) {
    for (let i = 0; i < POOL.sparks; i += 1) {
      this.sparks.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0, max: 1, r: 1, g: 1, b: 1, w: 0.1, drag: 4 });
    }
    for (let i = 0; i < POOL.debris; i += 1) {
      this.debris.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, sx: 0, sy: 0, life: 0, max: 1, s: 0.1, hot: 0 });
    }
    for (let i = 0; i < POOL.rings; i += 1) {
      this.rings.push({ x: 0, y: 0, z: 0, r0: 0, r1: 1, life: 0, max: 1, r: 1, g: 1, b: 1, glow: false });
    }
    this.sparkBatch = new FlatBatch(POOL.sparks, this.streakTex, { renderOrder: 8 });
    this.ringBatch = new FlatBatch(POOL.rings, this.ringTex, { renderOrder: 7 });
    this.flashBatch = new FlatBatch(POOL.rings, this.glowTex, { renderOrder: 7 });
    this.beams = new FlatBatch(64, this.beamTex, { renderOrder: 6 });
    this.lanes = new FlatBatch(8, this.beamTex, { renderOrder: 4 });
    this.group.add(
      this.lanes.mesh,
      this.beams.mesh,
      this.ringBatch.mesh,
      this.flashBatch.mesh,
      this.sparkBatch.mesh,
    );

    const debrisGeo = new THREE.BoxGeometry(1, 0.5, 0.7);
    const debrisMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0.7 });
    this.debrisMesh = new THREE.InstancedMesh(debrisGeo, debrisMat, POOL.debris);
    this.debrisMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.debrisMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(POOL.debris * 3), 3);
    this.debrisMesh.frustumCulled = false;
    this.debrisMesh.castShadow = true;
    this.debrisMesh.count = 0;
    this.group.add(this.debrisMesh);
  }

  setRng(rng: Rng): void {
    this.rng = rng;
  }

  clear(): void {
    this.sparkCount = 0;
    this.debrisCount = 0;
    this.ringCount = 0;
    this.sparkBatch.begin();
    this.sparkBatch.end();
    this.ringBatch.begin();
    this.ringBatch.end();
    this.flashBatch.begin();
    this.flashBatch.end();
    this.debrisMesh.count = 0;
  }

  spark(
    x: number,
    y: number,
    z: number,
    angle: number,
    spread: number,
    count: number,
    speedMin: number,
    speedMax: number,
    color: THREE.Color,
    life = 0.35,
    width = 0.09,
  ): void {
    for (let n = 0; n < count; n += 1) {
      if (this.sparkCount >= this.sparks.length) return;
      const p = this.sparks[this.sparkCount];
      this.sparkCount += 1;
      const a = angle + (this.rng() - 0.5) * 2 * spread;
      const sp = speedMin + this.rng() * (speedMax - speedMin);
      p.x = x;
      p.y = y;
      p.z = z;
      p.vx = Math.sin(a) * sp;
      p.vz = Math.cos(a) * sp;
      p.vy = (this.rng() - 0.3) * sp * 0.25;
      p.max = life * (0.6 + this.rng() * 0.6);
      p.life = p.max;
      p.r = color.r;
      p.g = color.g;
      p.b = color.b;
      p.w = width * (0.7 + this.rng() * 0.6);
      p.drag = 3 + this.rng() * 3;
    }
  }

  debrisBurst(x: number, y: number, z: number, count: number, size: number, hotColor: THREE.Color): void {
    for (let n = 0; n < count; n += 1) {
      if (this.debrisCount >= this.debris.length) return;
      const d = this.debris[this.debrisCount];
      this.debrisCount += 1;
      const a = this.rng() * Math.PI * 2;
      const sp = 2 + this.rng() * 5;
      d.x = x;
      d.y = y;
      d.z = z;
      d.vx = Math.sin(a) * sp;
      d.vz = Math.cos(a) * sp;
      d.vy = 3 + this.rng() * 4;
      d.rx = this.rng() * 6;
      d.ry = this.rng() * 6;
      d.sx = (this.rng() - 0.5) * 18;
      d.sy = (this.rng() - 0.5) * 18;
      d.max = 0.9 + this.rng() * 0.6;
      d.life = d.max;
      d.s = size * (0.5 + this.rng() * 0.8);
      d.hot = this.rng() > 0.6 ? 1 : 0;
      // pack the hot colour into instance colour on write
      if (d.hot) this.tmpColor.copy(hotColor);
    }
  }

  ring(x: number, z: number, r0: number, r1: number, life: number, color: THREE.Color, glow = false, y = 0.06): void {
    if (this.ringCount >= this.rings.length) return;
    const r = this.rings[this.ringCount];
    this.ringCount += 1;
    r.x = x;
    r.y = y;
    r.z = z;
    r.r0 = r0;
    r.r1 = r1;
    r.max = life;
    r.life = life;
    r.r = color.r;
    r.g = color.g;
    r.b = color.b;
    r.glow = glow;
  }

  explosion(x: number, z: number, scale: number, color: THREE.Color, y = 1): void {
    this.flashAt(x, z, 3.2 * scale, 0.16, color, y);
    this.flashAt(x, z, 1.6 * scale, 0.1, WHITE, y + 0.1);
    this.ring(x, z, 0.3 * scale, 3.4 * scale, 0.32, color);
    this.spark(x, y, z, 0, Math.PI, Math.round(18 * scale), 5, 14 * scale, color, 0.42, 0.11);
    this.spark(x, y, z, 0, Math.PI, Math.round(8 * scale), 3, 8, HOT, 0.3, 0.14);
    this.debrisBurst(x, y, z, Math.round(6 * scale), 0.22 * scale, color);
  }

  flashAt(x: number, z: number, size: number, life: number, color: THREE.Color, y = 1): void {
    this.ring(x, z, size, size * 1.15, life, color, true, y);
  }

  update(dt: number): void {
    // sparks
    this.sparkBatch.begin();
    for (let i = 0; i < this.sparkCount; ) {
      const p = this.sparks[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.sparkCount -= 1;
        const last = this.sparks[this.sparkCount];
        this.sparks[this.sparkCount] = p;
        this.sparks[i] = last;
        continue;
      }
      const k = Math.exp(-p.drag * dt);
      p.vx *= k;
      p.vz *= k;
      p.vy -= 6 * dt;
      p.x += p.vx * dt;
      p.y = Math.max(0.05, p.y + p.vy * dt);
      p.z += p.vz * dt;
      const sp = Math.hypot(p.vx, p.vz);
      const t = p.life / p.max;
      if (sp > 0.05) {
        const len = Math.min(1.6, 0.12 + sp * 0.07);
        const f = t * 2.4;
        this.sparkBatch.push(p.x, p.y, p.z, p.vx / sp, p.vz / sp, p.w, len, p.r * f, p.g * f, p.b * f);
      }
      i += 1;
    }
    this.sparkBatch.end();

    // rings & flashes
    this.ringBatch.begin();
    this.flashBatch.begin();
    for (let i = 0; i < this.ringCount; ) {
      const r = this.rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.ringCount -= 1;
        const last = this.rings[this.ringCount];
        this.rings[this.ringCount] = r;
        this.rings[i] = last;
        continue;
      }
      const t = 1 - r.life / r.max;
      const ease = 1 - Math.pow(1 - t, 3);
      const radius = r.r0 + (r.r1 - r.r0) * ease;
      const fade = (1 - t) * (r.glow ? 2.2 : 1.8);
      const batch = r.glow ? this.flashBatch : this.ringBatch;
      batch.push(r.x, r.y, r.z, 0, -1, radius * 2, radius * 2, r.r * fade, r.g * fade, r.b * fade);
      i += 1;
    }
    this.ringBatch.end();
    this.flashBatch.end();

    // debris
    const colors = this.debrisMesh.instanceColor!.array as Float32Array;
    let n = 0;
    for (let i = 0; i < this.debrisCount; ) {
      const d = this.debris[i];
      d.life -= dt;
      if (d.life <= 0) {
        this.debrisCount -= 1;
        const last = this.debris[this.debrisCount];
        this.debris[this.debrisCount] = d;
        this.debris[i] = last;
        continue;
      }
      d.vy -= 18 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.z += d.vz * dt;
      if (d.y < d.s * 0.3) {
        d.y = d.s * 0.3;
        d.vy = -d.vy * 0.35;
        d.vx *= 0.6;
        d.vz *= 0.6;
        d.sx *= 0.5;
        d.sy *= 0.5;
      }
      d.rx += d.sx * dt;
      d.ry += d.sy * dt;
      const shrink = Math.min(1, d.life / 0.3);
      this.tmpPos.set(d.x, d.y, d.z);
      this.tmpEuler.set(d.rx, d.ry, 0);
      this.tmpQuat.setFromEuler(this.tmpEuler);
      this.tmpScale.setScalar(d.s * shrink);
      this.tmpMatrix.compose(this.tmpPos, this.tmpQuat, this.tmpScale);
      this.debrisMesh.setMatrixAt(n, this.tmpMatrix);
      const heat = d.hot * Math.max(0, d.life / d.max - 0.3) * 4;
      colors[n * 3] = 0.22 + heat * 1.0;
      colors[n * 3 + 1] = 0.23 + heat * 0.35;
      colors[n * 3 + 2] = 0.26 + heat * 0.1;
      n += 1;
      i += 1;
    }
    this.debrisMesh.count = n;
    if (n > 0) {
      this.debrisMesh.instanceMatrix.needsUpdate = true;
      this.debrisMesh.instanceColor!.needsUpdate = true;
    }
  }

  get activeParticles(): number {
    return this.sparkCount + this.debrisCount + this.ringCount;
  }
}

const WHITE = new THREE.Color(2.2, 2.2, 2.2);
const HOT = new THREE.Color(2.4, 1.5, 0.6);
