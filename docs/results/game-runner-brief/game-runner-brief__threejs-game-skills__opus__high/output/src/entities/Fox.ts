import * as THREE from 'three';
import { FOX, LANES } from '../game/config';

type Leg = { pivot: THREE.Group; phase: number; front: boolean };

/**
 * Procedural fox spirit: faceted silver-white body, ink-dark socks, glowing
 * cyan eyes and three flame-tipped tails. Owns lane/jump/slide kinematics.
 */
export class Fox {
  readonly group = new THREE.Group();
  readonly body = new THREE.Group();
  readonly tailTips: THREE.Object3D[] = [];
  readonly light: THREE.PointLight;

  lane = 1;
  x = 0;
  y = 0;
  vy = 0;
  slideTimer = 0;
  grounded = true;
  invuln = 0;
  dashing = false;

  private bufferedJump = 0;
  private bufferedSlide = 0;
  private runPhase = 0;
  private lean = 0;
  private landSquash = 0;
  private readonly legs: Leg[] = [];
  private readonly tails: THREE.Group[][] = [];
  private readonly head = new THREE.Group();
  private readonly furMat: THREE.MeshStandardMaterial;
  private readonly flameMat: THREE.MeshStandardMaterial;

  constructor() {
    this.furMat = new THREE.MeshStandardMaterial({
      color: '#eef1ff',
      emissive: new THREE.Color('#5d7dff'),
      emissiveIntensity: 0.18,
      roughness: 0.55,
      flatShading: true,
    });
    const darkMat = new THREE.MeshStandardMaterial({ color: '#1d2240', roughness: 0.6, flatShading: true });
    const innerEarMat = new THREE.MeshStandardMaterial({
      color: '#7fd8ff',
      emissive: new THREE.Color('#3fb6ff'),
      emissiveIntensity: 0.9,
      flatShading: true,
    });
    this.flameMat = new THREE.MeshStandardMaterial({
      color: '#bff4ff',
      emissive: new THREE.Color('#5fe0ff'),
      emissiveIntensity: 2.4,
      roughness: 0.3,
      flatShading: true,
    });
    const eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 3.2, 4.0) });

    this.group.add(this.body);

    // Torso (two faceted ellipsoids: chest + haunch)
    const chest = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 1), this.furMat);
    chest.scale.set(0.95, 1.0, 1.25);
    chest.position.set(0, 0.62, -0.22);
    const haunch = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 1), this.furMat);
    haunch.scale.set(0.95, 0.95, 1.2);
    haunch.position.set(0, 0.6, 0.2);
    const ruff = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 0), this.furMat);
    ruff.scale.set(1.15, 1.1, 0.8);
    ruff.position.set(0, 0.6, -0.48);
    this.body.add(chest, haunch, ruff);

    // Head
    this.head.position.set(0, 0.86, -0.56);
    const skull = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1), this.furMat);
    skull.scale.set(1.05, 0.92, 1.0);
    const snout = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 6), this.furMat);
    snout.rotation.x = -Math.PI / 2;
    snout.position.set(0, -0.05, -0.27);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), darkMat);
    nose.position.set(0, -0.04, -0.44);
    this.head.add(skull, snout, nose);
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 4), this.furMat);
      ear.position.set(side * 0.11, 0.2, 0.02);
      ear.rotation.z = -side * 0.25;
      const inner = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.17, 4), innerEarMat);
      inner.position.set(side * 0.112, 0.19, -0.02);
      inner.rotation.z = -side * 0.25;
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 4), eyeMat);
      eye.scale.set(1.4, 0.7, 1);
      eye.position.set(side * 0.09, 0.03, -0.16);
      this.head.add(ear, inner, eye);
    }
    this.body.add(this.head);

    // Legs (pivot at the hip/shoulder so they swing)
    const legGeo = new THREE.CylinderGeometry(0.05, 0.04, 0.42, 5);
    legGeo.translate(0, -0.21, 0);
    const pawGeo = new THREE.CylinderGeometry(0.045, 0.06, 0.12, 5);
    pawGeo.translate(0, -0.42, 0);
    const legDefs: Array<[number, number, number, boolean]> = [
      [-0.13, -0.32, 0, true],
      [0.13, -0.32, Math.PI, true],
      [-0.13, 0.28, Math.PI * 0.6, false],
      [0.13, 0.28, Math.PI * 1.6, false],
    ];
    for (const [x, z, phase, front] of legDefs) {
      const pivot = new THREE.Group();
      pivot.position.set(x, 0.52, z);
      pivot.add(new THREE.Mesh(legGeo, this.furMat), new THREE.Mesh(pawGeo, darkMat));
      this.body.add(pivot);
      this.legs.push({ pivot, phase, front });
    }

    // Three tails: chains of tapered segments, glowing flame tips
    const segGeo = new THREE.IcosahedronGeometry(0.15, 1);
    for (let t = 0; t < 3; t++) {
      const chain: THREE.Group[] = [];
      let parent: THREE.Object3D = this.body;
      for (let s = 0; s < 5; s++) {
        const seg = new THREE.Group();
        if (s === 0) {
          seg.position.set((t - 1) * 0.1, 0.68, 0.42);
          seg.rotation.set(0.9, (t - 1) * 0.55, 0);
        } else {
          seg.position.set(0, 0.2, 0);
        }
        const scale = 1 - s * 0.12;
        const tip = s >= 3;
        const mesh = new THREE.Mesh(segGeo, tip ? this.flameMat : this.furMat);
        mesh.scale.set(scale * 0.9, scale * 1.5, scale * 0.9);
        mesh.position.y = 0.1;
        seg.add(mesh);
        parent.add(seg);
        parent = seg;
        chain.push(seg);
      }
      const tipMarker = new THREE.Object3D();
      tipMarker.position.y = 0.22;
      parent.add(tipMarker);
      this.tailTips.push(tipMarker);
      this.tails.push(chain);
    }

    this.body.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.castShadow = true;
    });

    this.light = new THREE.PointLight('#7fdcff', 2.2, 7, 1.6);
    this.light.position.set(0, 1.4, -0.6);
    this.group.add(this.light);
  }

  reset(): void {
    this.lane = 1;
    this.x = LANES[1];
    this.y = 0;
    this.vy = 0;
    this.slideTimer = 0;
    this.grounded = true;
    this.invuln = 0;
    this.dashing = false;
    this.bufferedJump = 0;
    this.bufferedSlide = 0;
    this.lean = 0;
    this.group.position.set(this.x, 0, 0);
    this.body.scale.set(1, 1, 1);
    this.group.visible = true;
  }

  get sliding(): boolean {
    return this.slideTimer > 0;
  }

  get height(): number {
    return this.sliding ? FOX.slideHeight : FOX.standHeight;
  }

  /** Returns true when the lane actually changed. */
  move(dir: -1 | 1): boolean {
    const next = Math.max(0, Math.min(2, this.lane + dir));
    if (next === this.lane) return false;
    this.lane = next;
    return true;
  }

  requestJump(): void {
    this.bufferedJump = FOX.inputBuffer;
  }

  requestSlide(): void {
    this.bufferedSlide = FOX.inputBuffer;
  }

  /** Simulation step. Returns event flags for audio/fx. */
  step(delta: number): { jumped: boolean; slid: boolean; landed: boolean } {
    const result = { jumped: false, slid: false, landed: false };
    this.bufferedJump = Math.max(0, this.bufferedJump - delta);
    this.bufferedSlide = Math.max(0, this.bufferedSlide - delta);

    if (this.bufferedJump > 0 && this.grounded) {
      this.vy = FOX.jumpVelocity;
      this.grounded = false;
      this.slideTimer = 0;
      this.bufferedJump = 0;
      result.jumped = true;
    }
    if (this.bufferedSlide > 0) {
      if (this.grounded) {
        if (!this.sliding) result.slid = true;
        this.slideTimer = FOX.slideTime;
        this.bufferedSlide = 0;
      } else if (this.vy > FOX.fastFallVelocity) {
        // Slam down; the buffered slide fires on landing.
        this.vy = FOX.fastFallVelocity;
        this.bufferedSlide = 0.35;
      }
    }

    if (!this.grounded) {
      this.vy -= FOX.gravity * delta;
      this.y += this.vy * delta;
      if (this.y <= 0) {
        this.y = 0;
        this.vy = 0;
        this.grounded = true;
        this.landSquash = 1;
        result.landed = true;
      }
    }
    if (this.slideTimer > 0) this.slideTimer = Math.max(0, this.slideTimer - delta);

    const targetX = LANES[this.lane];
    const prevX = this.x;
    this.x += (targetX - this.x) * (1 - Math.exp(-FOX.laneSharpness * delta));
    const vx = delta > 0 ? (this.x - prevX) / delta : 0;
    this.lean += (THREE.MathUtils.clamp(-vx * 0.06, -0.45, 0.45) - this.lean) * (1 - Math.exp(-12 * delta));

    if (this.invuln > 0) this.invuln = Math.max(0, this.invuln - delta);
    return result;
  }

  /** Visual pose. `speed` drives the gallop cadence; `time` drives idle flicker. */
  animate(delta: number, speed: number, time: number): void {
    this.group.position.set(this.x, this.y, 0);
    this.runPhase += delta * (6 + speed * 0.42);
    const p = this.runPhase;

    this.landSquash = Math.max(0, this.landSquash - delta * 6);
    const slideK = this.sliding ? 1 : 0;
    const air = this.grounded ? 0 : 1;

    // Body: gallop bob + pitch, slide crouch, landing squash
    const bob = this.grounded && !this.sliding ? Math.abs(Math.sin(p)) * 0.08 : 0;
    this.body.position.y = bob - slideK * 0.28;
    const pitch = this.grounded ? Math.sin(p) * 0.08 : THREE.MathUtils.clamp(-this.vy * 0.03, -0.35, 0.35);
    this.body.rotation.x = pitch + slideK * 0.12;
    this.body.rotation.z = this.lean;
    this.body.rotation.y = this.lean * 0.4;
    const sq = this.landSquash * 0.22;
    this.body.scale.set(1 + sq * 0.5 + slideK * 0.12, 1 - sq - slideK * 0.18, 1 + sq * 0.3 + slideK * 0.22);

    this.head.rotation.x = -pitch * 0.6 + slideK * 0.1;

    for (const leg of this.legs) {
      let swing: number;
      if (air) swing = leg.front ? 0.9 : -0.9; // stretched leap
      else if (this.sliding) swing = leg.front ? 1.25 : -1.3; // laid flat
      else swing = Math.sin(p + leg.phase) * 0.95;
      leg.pivot.rotation.x += (swing - leg.pivot.rotation.x) * Math.min(1, delta * 22);
    }

    for (let t = 0; t < this.tails.length; t++) {
      const chain = this.tails[t];
      for (let s = 1; s < chain.length; s++) {
        const wave = Math.sin(time * 7 + p * 0.5 - s * 0.7 + t * 2.1);
        chain[s].rotation.x = 0.18 + wave * 0.12 + air * 0.08;
        chain[s].rotation.z = Math.sin(time * 4.3 - s * 0.6 + t * 1.7) * 0.18 - this.lean * 0.3;
      }
    }

    // Spirit glow: flicker, brighter while dashing
    const flicker = 0.85 + Math.sin(time * 23) * 0.08 + Math.sin(time * 13.7) * 0.07;
    this.flameMat.emissiveIntensity = (this.dashing ? 3.2 : 2.4) * flicker;
    this.flameMat.emissive.set(this.dashing ? '#ffc46b' : '#5fe0ff');
    this.furMat.emissiveIntensity = this.dashing ? 0.35 : 0.18;
    this.light.intensity = (this.dashing ? 4 : 2.2) * flicker;
    this.light.color.set(this.dashing ? '#ffcf8a' : '#7fdcff');

    // Invulnerability blink
    this.body.visible = this.invuln <= 0 || this.dashing || Math.floor(this.invuln * 14) % 2 === 0;
  }

  /** Settle into a still mid-gallop pose for deterministic captures. */
  stabilize(): void {
    this.runPhase = 0.6;
    this.animate(0, 0, 0);
  }
}
