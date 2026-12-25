import * as THREE from 'three';
import { ARENA_HALF, BOSS, COLORS, FEEL } from '../game/config';
import { addFlashAttribute } from '../systems/Enemies';
import { bossPlateGeometry, bossShellGeometry } from './droneGeometry';

export type BossState =
  | 'enter'
  | 'idle'
  | 'barrageTell'
  | 'barrage'
  | 'chargeTell'
  | 'charge'
  | 'recover'
  | 'summonTell'
  | 'phaseShift'
  | 'dead';

export interface BossEvents {
  fireRing: (x: number, z: number, count: number, offset: number, speed: number) => void;
  summon: (x: number, z: number, count: number) => void;
  tell: (kind: 'barrage' | 'charge' | 'summon') => void;
  chargeStart: () => void;
  chargeCrash: (x: number, z: number) => void;
  phaseShift: () => void;
  /** push a circle out of cover; returns true on contact */
  resolve: (pos: THREE.Vector3, r: number) => boolean;
}

/**
 * "관제 코어" — cycles radial barrage → charge → summon. Every attack has a
 * telegraph state first. Phase 2 (≤50% HP) shortens idle and adds bullets.
 * Armour: outside the post-charge recover window the core takes BOSS.armor damage.
 */
export class Boss {
  readonly group = new THREE.Group();
  hp = BOSS.hp;
  x = 0;
  z = -ARENA_HALF - 3;
  active = false;
  state: BossState = 'enter';
  timer = 0;
  phase2 = false;
  flash = 0;
  chargeX = 0;
  chargeZ = 1;
  chargeLen = 0;
  private chargeTravel = 0;
  private patternIndex = 0;
  private ringsLeft = 0;
  private ringTimer = 0;
  private ringOffset = 0;
  private spin = 0;
  private open = 0;
  private readonly shell: THREE.Mesh;
  private readonly plates: THREE.InstancedMesh;
  private readonly core: THREE.Mesh;
  private readonly coreMat: THREE.MeshStandardMaterial;
  private readonly shellMat: THREE.MeshStandardMaterial;
  private readonly flashAttr: THREE.InstancedBufferAttribute;
  private readonly light: THREE.PointLight;
  private readonly shield: THREE.Mesh;
  private readonly shieldMat: THREE.MeshBasicMaterial;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly sc = new THREE.Vector3(1, 1, 1);
  private readonly up = new THREE.Vector3(0, 1, 0);

  constructor() {
    this.shellMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.8 });
    addFlashAttribute(this.shellMat);
    const shellGeo = bossShellGeometry();
    shellGeo.setAttribute('aFlash', new THREE.BufferAttribute(new Float32Array(shellGeo.attributes.position.count), 1));
    this.shell = new THREE.Mesh(shellGeo, this.shellMat);
    this.shell.castShadow = true;
    this.group.add(this.shell);

    const plateGeo = bossPlateGeometry();
    this.flashAttr = new THREE.InstancedBufferAttribute(new Float32Array(8), 1);
    plateGeo.setAttribute('aFlash', this.flashAttr);
    this.plates = new THREE.InstancedMesh(plateGeo, this.shellMat, 8);
    this.plates.castShadow = true;
    this.plates.frustumCulled = false;
    this.group.add(this.plates);

    this.coreMat = new THREE.MeshStandardMaterial({
      color: 0x330814,
      emissive: COLORS.hacked,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    });
    this.core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.85, 2), this.coreMat);
    this.group.add(this.core);

    // translucent shield bubble: visible while armoured, collapses when the core is exposed
    this.shieldMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(COLORS.hacked).multiplyScalar(0.5),
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.shield = new THREE.Mesh(new THREE.IcosahedronGeometry(2.05, 2), this.shieldMat);
    this.group.add(this.shield);

    this.light = new THREE.PointLight(COLORS.hacked, 0, 14, 1.6);
    this.light.position.y = 0.2;
    this.group.add(this.light);
    this.group.visible = false;
  }

  reset(): void {
    this.hp = BOSS.hp;
    this.x = 0;
    this.z = -ARENA_HALF - 4;
    this.active = false;
    this.state = 'enter';
    this.timer = 0;
    this.phase2 = false;
    this.flash = 0;
    this.patternIndex = 0;
    this.ringsLeft = 0;
    this.open = 0;
    this.group.visible = false;
    this.light.intensity = 0;
    this.applyFlash(0);
  }

  spawn(): void {
    this.reset();
    this.active = true;
    this.group.visible = true;
    this.light.intensity = 14;
  }

  /** Returns the damage actually applied. */
  damage(amount: number): number {
    if (!this.active || this.state === 'dead' || this.state === 'enter' || this.state === 'phaseShift') return 0;
    const mult = this.state === 'recover' ? 1 : BOSS.armor;
    const dmg = amount * mult;
    this.hp = Math.max(0, this.hp - dmg);
    this.flash = FEEL.hitFlash;
    return dmg;
  }

  get exposed(): boolean {
    return this.state === 'recover';
  }

  get contactRadius(): number {
    return BOSS.radius;
  }

  private nextPattern(ev: BossEvents): void {
    const order = ['barrage', 'charge', 'summon', 'barrage', 'charge'] as const;
    const next = order[this.patternIndex % order.length];
    this.patternIndex += 1;
    if (next === 'barrage') {
      this.state = 'barrageTell';
      this.timer = this.phase2 ? 0.6 : 0.8;
      ev.tell('barrage');
    } else if (next === 'charge') {
      this.state = 'chargeTell';
      this.timer = this.phase2 ? 0.75 : 0.95;
      this.chargeX = 0;
      this.chargeZ = 1;
      ev.tell('charge');
    } else {
      this.state = 'summonTell';
      this.timer = 0.7;
      ev.tell('summon');
    }
  }

  update(dt: number, time: number, px: number, pz: number, ev: BossEvents): void {
    if (!this.active) return;
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt);
    let dx = px - this.x;
    let dz = pz - this.z;
    const dist = Math.hypot(dx, dz) || 1e-4;
    dx /= dist;
    dz /= dist;
    const lim = ARENA_HALF - 2.2;

    if (!this.phase2 && this.hp <= BOSS.hp * 0.5 && this.state !== 'charge' && this.state !== 'dead') {
      this.phase2 = true;
      this.state = 'phaseShift';
      this.timer = 1.1;
      ev.phaseShift();
    }

    switch (this.state) {
      case 'enter': {
        this.z += 4 * dt;
        if (this.z >= -9) {
          this.state = 'idle';
          this.timer = 1.2;
        }
        break;
      }
      case 'idle': {
        // drift toward the player at the spec speed, but keep a little distance
        const want = dist > 6 ? 1 : dist < 4 ? -0.6 : 0;
        this.x += dx * BOSS.speed * want * dt;
        this.z += dz * BOSS.speed * want * dt;
        this.timer -= dt;
        if (this.timer <= 0) this.nextPattern(ev);
        break;
      }
      case 'barrageTell': {
        this.timer -= dt;
        if (this.timer <= 0) {
          this.state = 'barrage';
          this.ringsLeft = this.phase2 ? 4 : 3;
          this.ringTimer = 0;
          this.ringOffset = time;
        }
        break;
      }
      case 'barrage': {
        this.ringTimer -= dt;
        if (this.ringTimer <= 0 && this.ringsLeft > 0) {
          const count = this.phase2 ? 22 : 16;
          const idx = (this.phase2 ? 4 : 3) - this.ringsLeft;
          ev.fireRing(this.x, this.z, count, this.ringOffset + idx * (Math.PI / count) * (this.phase2 ? 0.7 : 1), this.phase2 ? 8.2 : 7);
          this.ringsLeft -= 1;
          this.ringTimer = this.phase2 ? 0.3 : 0.42;
        }
        if (this.ringsLeft <= 0 && this.ringTimer <= 0) {
          this.state = 'idle';
          this.timer = this.phase2 ? 0.9 : 1.6;
        }
        break;
      }
      case 'chargeTell': {
        const before = this.timer;
        this.timer -= dt;
        // track for the first 60%, then lock so a sidestep is fair
        const total = this.phase2 ? 0.75 : 0.95;
        if (before > total * 0.4) {
          this.chargeX = dx;
          this.chargeZ = dz;
        }
        this.chargeLen = Math.min(18, this.laneLength(this.x, this.z, this.chargeX, this.chargeZ));
        if (this.timer <= 0) {
          this.state = 'charge';
          this.chargeTravel = 0;
          ev.chargeStart();
        }
        break;
      }
      case 'charge': {
        const sp = this.phase2 ? 19 : 16;
        const step = sp * dt;
        this.x += this.chargeX * step;
        this.z += this.chargeZ * step;
        this.chargeTravel += step;
        if (this.chargeTravel >= this.chargeLen || Math.abs(this.x) > lim || Math.abs(this.z) > lim) {
          this.state = 'recover';
          this.timer = this.phase2 ? 1.2 : 1.6;
        }
        break;
      }
      case 'recover': {
        this.timer -= dt;
        if (this.timer <= 0) {
          this.state = 'idle';
          this.timer = this.phase2 ? 0.5 : 0.9;
        }
        break;
      }
      case 'summonTell': {
        this.timer -= dt;
        if (this.timer <= 0) {
          ev.summon(this.x, this.z, this.phase2 ? 6 : 4);
          this.state = 'idle';
          this.timer = this.phase2 ? 1.0 : 1.5;
        }
        break;
      }
      case 'phaseShift': {
        this.timer -= dt;
        if (this.timer <= 0) {
          this.state = 'idle';
          this.timer = 0.4;
        }
        break;
      }
      case 'dead':
        break;
    }
    if (this.state !== 'enter') {
      this.x = Math.max(-lim, Math.min(lim, this.x));
      this.z = Math.max(-lim, Math.min(lim, this.z));
      // the core is big and heavy: it cannot pass through crates or the reactor
      this.v.set(this.x, 0, this.z);
      if (ev.resolve(this.v, BOSS.radius * 0.9)) {
        this.x = this.v.x;
        this.z = this.v.z;
        if (this.state === 'charge') {
          // slamming into cover ends the charge early and stuns it (same opening)
          this.state = 'recover';
          this.timer = this.phase2 ? 1.4 : 1.8;
          ev.chargeCrash(this.x, this.z);
        }
      }
    }
    this.animate(dt, time);
  }

  private laneLength(x: number, z: number, dx: number, dz: number): number {
    const lim = ARENA_HALF - 2.2;
    let t = 40;
    if (dx > 1e-4) t = Math.min(t, (lim - x) / dx);
    if (dx < -1e-4) t = Math.min(t, (-lim - x) / dx);
    if (dz > 1e-4) t = Math.min(t, (lim - z) / dz);
    if (dz < -1e-4) t = Math.min(t, (-lim - z) / dz);
    return Math.max(2, t);
  }

  private applyFlash(v: number): void {
    const arr = this.flashAttr.array as Float32Array;
    arr.fill(v);
    this.flashAttr.needsUpdate = true;
    const sa = this.shell.geometry.getAttribute('aFlash') as THREE.BufferAttribute;
    (sa.array as Float32Array).fill(v);
    sa.needsUpdate = true;
  }

  private lastFlashOn = false;

  animate(dt: number, time: number): void {
    const tell = this.state === 'barrageTell' || this.state === 'chargeTell' || this.state === 'summonTell';
    const wantOpen = this.state === 'recover' ? 1 : this.state === 'barrage' ? 0.45 : 0;
    this.open += (wantOpen - this.open) * Math.min(1, dt * 8);
    const spinRate = this.state === 'charge' ? 9 : tell ? 5 : this.phase2 ? 2.2 : 1.2;
    this.spin += spinRate * dt;

    const hover = BOSS.hoverY + Math.sin(time * 1.6) * 0.15;
    const shake = tell ? Math.sin(time * 70) * 0.05 : 0;
    this.group.position.set(this.x + shake, hover, this.z);
    this.shell.rotation.y = -this.spin * 0.4;
    this.core.rotation.set(time * 0.7, time * 1.1, 0);
    const coreScale = 1 + (tell ? 0.18 * Math.sin(time * 30) : 0) + this.open * 0.2;
    const shieldUp = 1 - this.open;
    this.shield.visible = shieldUp > 0.05;
    this.shield.scale.setScalar(0.6 + 0.4 * shieldUp + (this.flash > 0 ? 0.04 : 0));
    this.shield.rotation.y = time * 0.5;
    this.shieldMat.opacity = (0.16 + (this.flash > 0 ? 0.22 : 0)) * shieldUp;
    this.core.scale.setScalar(coreScale);
    this.coreMat.emissiveIntensity = (this.phase2 ? 1.9 : 1.4) + (tell ? 1.1 : 0) + this.open * 1.0;
    if (this.phase2) this.coreMat.emissive.setRGB(1.0, 0.18, 0.25);
    else this.coreMat.emissive.setHex(COLORS.hacked);
    this.light.intensity = 14 + (tell ? 16 : 0) + this.open * 10;

    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + this.spin;
      const r = 1.15 + this.open * 0.85;
      this.v.set(Math.sin(a) * r, 0.1, Math.cos(a) * r);
      this.q.setFromAxisAngle(this.up, a);
      TILT.setFromAxisAngle(AXIS_X, -0.25 - this.open * 0.6);
      this.q.multiply(TILT);
      this.m.compose(this.v, this.q, this.sc);
      this.plates.setMatrixAt(i, this.m);
    }
    this.plates.instanceMatrix.needsUpdate = true;
    const flashOn = this.flash > 0;
    if (flashOn !== this.lastFlashOn) {
      this.applyFlash(flashOn ? 1 : 0);
      this.lastFlashOn = flashOn;
    }
  }

  kill(): void {
    this.state = 'dead';
    this.active = false;
    this.group.visible = false;
    this.light.intensity = 0;
  }
}

const TILT = new THREE.Quaternion();
const AXIS_X = new THREE.Vector3(1, 0, 0);
