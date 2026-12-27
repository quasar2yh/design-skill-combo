import * as THREE from 'three';
import { DESPAWN_BEHIND, LANE_WIDTH } from '../game/config';
import type { PickupSpawn } from '../game/Spawner';
import { PALETTE, getGlowTexture } from './materials';

export interface ActivePickup {
  kind: 'firefly' | 'power';
  x: number;
  y: number;
  d: number;
  z: number;
  phase: number;
}

const FIREFLY_CAPACITY = 220;
const PICKUP_DESPAWN = Math.min(DESPAWN_BEHIND, 3);

/**
 * Firefly pool (two InstancedMeshes: hot core + additive halo) and the
 * "달의 가호" power-up (a pooled crescent with a sky beam telegraph).
 */
export class Collectibles {
  readonly group = new THREE.Group();
  readonly fireflies: ActivePickup[] = [];
  readonly powers: ActivePickup[] = [];
  private readonly free: ActivePickup[] = [];
  private readonly cores: THREE.InstancedMesh;
  private readonly halos: THREE.InstancedMesh;
  private readonly powerGroup = new THREE.Group();
  private readonly crescent: THREE.Mesh;
  private readonly beam: THREE.Mesh;
  private readonly matrix = new THREE.Matrix4();
  private readonly quat = new THREE.Quaternion();
  private readonly pos = new THREE.Vector3();
  private readonly scl = new THREE.Vector3();
  private readonly color = new THREE.Color();
  private readonly disposables: Array<{ dispose(): void }> = [];
  // Lock-on (anticipation): fireflies the fox is about to collect brighten and
  // lean toward it. Purely visual — collision still uses the logical position.
  private lockX = 0;
  private lockY = 0;
  private lockReach = 0;
  private lockOn = false;

  constructor() {
    const coreGeo = new THREE.IcosahedronGeometry(0.1, 1);
    const coreMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    this.cores = new THREE.InstancedMesh(coreGeo, coreMat, FIREFLY_CAPACITY);
    this.cores.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.cores.frustumCulled = false;
    this.cores.count = 0;

    const haloGeo = new THREE.PlaneGeometry(1, 1);
    const haloMat = new THREE.MeshBasicMaterial({
      map: getGlowTexture(),
      color: '#ffffff',
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.halos = new THREE.InstancedMesh(haloGeo, haloMat, FIREFLY_CAPACITY);
    this.halos.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.halos.frustumCulled = false;
    this.halos.count = 0;
    for (let i = 0; i < FIREFLY_CAPACITY; i += 1) {
      this.cores.setColorAt(i, PALETTE.firefly);
      this.halos.setColorAt(i, PALETTE.firefly);
    }
    this.group.add(this.halos, this.cores);

    // Power-up: crescent moon + halo + tall beam so it reads from far away.
    const crescentGeo = new THREE.TorusGeometry(0.34, 0.1, 8, 28, Math.PI * 1.35);
    const crescentMat = new THREE.MeshBasicMaterial({ color: PALETTE.moon.clone().multiplyScalar(2.6) });
    this.crescent = new THREE.Mesh(crescentGeo, crescentMat);
    this.crescent.rotation.z = 0.9;
    const haloSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: getGlowTexture(),
        color: PALETTE.moon.clone().multiplyScalar(1.3),
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
      }),
    );
    haloSprite.scale.setScalar(1.9);
    const beamGeo = new THREE.CylinderGeometry(0.22, 0.5, 9, 16, 1, true).translate(0, 4.5, 0);
    const beamMat = new THREE.MeshBasicMaterial({
      color: PALETTE.moon.clone().multiplyScalar(0.35),
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.beam = new THREE.Mesh(beamGeo, beamMat);
    this.beam.position.y = -0.9;
    this.powerGroup.add(this.beam, haloSprite, this.crescent);
    this.powerGroup.visible = false;
    this.group.add(this.powerGroup);

    this.disposables.push(coreGeo, coreMat, haloGeo, haloMat, crescentGeo, crescentMat, beamGeo, beamMat, haloSprite.material);
  }

  spawn(pickup: PickupSpawn, phase: number): void {
    const list = pickup.kind === 'firefly' ? this.fireflies : this.powers;
    if (pickup.kind === 'firefly' && list.length >= FIREFLY_CAPACITY) return;
    const item = this.free.pop() ?? ({} as ActivePickup);
    item.kind = pickup.kind;
    item.x = (pickup.lane - 1) * LANE_WIDTH;
    item.y = pickup.y;
    item.d = pickup.d;
    item.z = -1000;
    item.phase = phase;
    list.push(item);
  }

  remove(item: ActivePickup): void {
    const list = item.kind === 'firefly' ? this.fireflies : this.powers;
    const index = list.indexOf(item);
    if (index >= 0) {
      list.splice(index, 1);
      this.free.push(item);
    }
  }

  setLockOn(active: boolean, foxX = 0, centerY = 0, reachX = 0): void {
    this.lockOn = active;
    this.lockX = foxX;
    this.lockY = centerY;
    this.lockReach = reachX;
  }

  update(distance: number, time: number): void {
    for (const list of [this.fireflies, this.powers]) {
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const item = list[i];
        item.z = distance - item.d;
        if (item.z > PICKUP_DESPAWN) {
          list.splice(i, 1);
          this.free.push(item);
        }
      }
    }

    let n = 0;
    for (const item of this.fireflies) {
      if (item.z < -110) continue;
      // "꺼져 가는" fireflies: slow, uneven breathing glow.
      const flicker = 0.55 + 0.45 * Math.sin(time * 3.1 + item.phase) * Math.sin(time * 1.7 + item.phase * 2.3);
      const bob = Math.sin(time * 2.4 + item.phase) * 0.08;
      this.pos.set(item.x + Math.sin(time * 1.9 + item.phase) * 0.05, item.y + bob, item.z);
      let lock = 0;
      if (this.lockOn && item.z > -5 && item.z < 0.8 && Math.abs(item.x - this.lockX) < this.lockReach && Math.abs(item.y - this.lockY) < 0.85) {
        lock = THREE.MathUtils.smoothstep(item.z, -5, -0.6);
        this.pos.x += (this.lockX - item.x) * lock * 0.45;
        this.pos.y += (this.lockY - this.pos.y) * lock * 0.35;
      }
      this.quat.identity();
      this.scl.setScalar(1 + lock * 0.45);
      this.matrix.compose(this.pos, this.quat, this.scl);
      this.cores.setMatrixAt(n, this.matrix);
      this.color.copy(PALETTE.firefly).multiplyScalar((2.2 + 2.6 * flicker) * (1 + lock * 0.9));
      this.cores.setColorAt(n, this.color);
      this.scl.setScalar((0.75 + flicker * 0.35) * (1 + lock * 0.3));
      this.matrix.compose(this.pos, this.quat, this.scl);
      this.halos.setMatrixAt(n, this.matrix);
      this.color.copy(PALETTE.firefly).multiplyScalar((0.35 + 0.55 * flicker) * (1 + lock * 0.5));
      this.halos.setColorAt(n, this.color);
      n += 1;
    }
    this.cores.count = n;
    this.halos.count = n;
    this.cores.instanceMatrix.needsUpdate = true;
    this.halos.instanceMatrix.needsUpdate = true;
    if (this.cores.instanceColor) this.cores.instanceColor.needsUpdate = true;
    if (this.halos.instanceColor) this.halos.instanceColor.needsUpdate = true;

    const power = this.powers[0];
    this.powerGroup.visible = Boolean(power);
    if (power) {
      this.powerGroup.position.set(power.x, power.y + Math.sin(time * 2.2) * 0.12, power.z);
      this.crescent.rotation.y = time * 2.0;
      // Tall beam telegraphs from afar, then fades so it never curtains the camera.
      const near = THREE.MathUtils.clamp((-power.z - 4) / 14, 0, 1);
      (this.beam.material as THREE.MeshBasicMaterial).opacity = (0.35 + Math.sin(time * 4) * 0.12) * near;
      this.beam.visible = near > 0.01;
    }
  }

  clear(): void {
    while (this.fireflies.length > 0) this.free.push(this.fireflies.pop() as ActivePickup);
    while (this.powers.length > 0) this.free.push(this.powers.pop() as ActivePickup);
    this.cores.count = 0;
    this.halos.count = 0;
    this.powerGroup.visible = false;
  }

  dispose(): void {
    for (const d of this.disposables) d.dispose();
  }
}
