import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ARENA_HALF, COLORS } from '../game/config';
import { createCrateTexture, createDeckDecal, createDeckTextures, createGlowTexture } from './textures';

export interface BoxCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export const REACTOR_RADIUS = 1.75;

const CRATES: Array<{ x: number; z: number; w: number; d: number; h: number; color: string; label: string }> = [
  { x: -9, z: -8, w: 3.2, d: 2, h: 1.6, color: '#4d5a3c', label: 'R7-CARGO' },
  { x: 9.5, z: -7, w: 2.2, d: 2.2, h: 1.9, color: '#3c5068', label: 'COOLANT' },
  { x: -10, z: 8, w: 2.4, d: 2.4, h: 1.7, color: '#6a5c2c', label: 'SPARES' },
  { x: 8.5, z: 9.5, w: 3.4, d: 1.7, h: 1.5, color: '#4d5a3c', label: 'R7-CARGO' },
  { x: 0, z: -12.5, w: 4.2, d: 1.7, h: 1.5, color: '#3c5068', label: 'FUEL CELL' },
  { x: -15.5, z: -1, w: 1.7, d: 3.6, h: 1.6, color: '#5a4038', label: 'DRONE PARTS' },
  { x: 15.5, z: 2, w: 1.7, d: 3.2, h: 1.6, color: '#6a5c2c', label: 'SPARES' },
];

export const GATES: THREE.Vector3[] = [
  new THREE.Vector3(0, 0, -ARENA_HALF - 2.5),
  new THREE.Vector3(0, 0, ARENA_HALF + 2.5),
  new THREE.Vector3(ARENA_HALF + 2.5, 0, 0),
  new THREE.Vector3(-ARENA_HALF - 2.5, 0, 0),
];

export class Arena {
  readonly group = new THREE.Group();
  readonly boxes: BoxCollider[] = [];
  private readonly reactorRings: THREE.Mesh[] = [];
  private reactorCoreMat!: THREE.MeshStandardMaterial;
  private reactorLight!: THREE.PointLight;
  private readonly alarmLights: THREE.PointLight[] = [];
  private readonly beaconHeads: THREE.Object3D[] = [];
  private beaconMat!: THREE.MeshStandardMaterial;
  private stripMat!: THREE.MeshStandardMaterial;
  private gateMat!: THREE.MeshBasicMaterial;

  constructor(rng: () => number) {
    this.buildDeck(rng);
    this.buildRails();
    this.buildCrates(rng);
    this.buildReactor();
    this.buildLights();
    this.buildStars(rng);
  }

  private buildDeck(rng: () => number): void {
    const { map, rough } = createDeckTextures(rng);
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(ARENA_HALF * 2, 0.6, ARENA_HALF * 2),
      [
        new THREE.MeshStandardMaterial({ color: 0x23262b, roughness: 0.8, metalness: 0.6 }),
        new THREE.MeshStandardMaterial({ color: 0x23262b, roughness: 0.8, metalness: 0.6 }),
        new THREE.MeshStandardMaterial({ map, roughnessMap: rough, roughness: 1, metalness: 0.55, color: 0xb8bec8 }),
        new THREE.MeshStandardMaterial({ color: 0x111215 }),
        new THREE.MeshStandardMaterial({ color: 0x23262b, roughness: 0.8, metalness: 0.6 }),
        new THREE.MeshStandardMaterial({ color: 0x23262b, roughness: 0.8, metalness: 0.6 }),
      ],
    );
    deck.position.y = -0.3;
    deck.receiveShadow = true;
    this.group.add(deck);

    const decal = new THREE.Mesh(
      new THREE.PlaneGeometry(ARENA_HALF * 2, ARENA_HALF * 2),
      new THREE.MeshStandardMaterial({
        map: createDeckDecal(),
        transparent: true,
        roughness: 0.7,
        metalness: 0.2,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      }),
    );
    decal.rotation.x = -Math.PI / 2;
    decal.position.y = 0.005;
    decal.receiveShadow = true;
    this.group.add(decal);

    // Underside truss so the deck reads as a station platform floating in space.
    const trussMat = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.7, metalness: 0.7 });
    const beam = new THREE.BoxGeometry(ARENA_HALF * 2 + 4, 0.5, 0.5);
    for (let i = -2; i <= 2; i += 1) {
      const a = new THREE.Mesh(beam, trussMat);
      a.position.set(0, -1.4, i * 9);
      this.group.add(a);
      const b = new THREE.Mesh(beam, trussMat);
      b.rotation.y = Math.PI / 2;
      b.position.set(i * 9, -1.9, 0);
      this.group.add(b);
    }

    // Gate glow pads at the four spawn edges.
    this.gateMat = new THREE.MeshBasicMaterial({
      map: createGlowTexture(),
      color: new THREE.Color(COLORS.emergency).multiplyScalar(1.4),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const gateGeo = new THREE.PlaneGeometry(6, 3);
    for (const [x, z, ry] of [
      [0, -ARENA_HALF + 0.4, 0],
      [0, ARENA_HALF - 0.4, 0],
      [ARENA_HALF - 0.4, 0, Math.PI / 2],
      [-ARENA_HALF + 0.4, 0, Math.PI / 2],
    ]) {
      const pad = new THREE.Mesh(gateGeo, this.gateMat);
      pad.rotation.set(-Math.PI / 2, 0, ry);
      pad.position.set(x, 0.03, z);
      this.group.add(pad);
    }
  }

  private buildRails(): void {
    const postMat = new THREE.MeshStandardMaterial({ color: 0x3a3e45, roughness: 0.5, metalness: 0.8 });
    this.stripMat = new THREE.MeshStandardMaterial({
      color: 0x220606,
      emissive: COLORS.emergency,
      emissiveIntensity: 1.6,
      roughness: 0.4,
    });
    const railGeo = new THREE.BoxGeometry(1, 0.12, 0.12);
    const stripGeo = new THREE.BoxGeometry(1, 0.06, 0.16);
    const postGeo = new THREE.BoxGeometry(0.22, 1.1, 0.22);
    const h = ARENA_HALF;
    const sides: Array<[number, number, number]> = [
      [0, -h, 0],
      [0, h, 0],
      [-h, 0, Math.PI / 2],
      [h, 0, Math.PI / 2],
    ];
    for (const [x, z, ry] of sides) {
      // leave a 4 m gap at each gate
      for (const segSign of [-1, 1]) {
        const segLen = h - 2;
        const cx = ry === 0 ? segSign * (2 + segLen / 2) : x;
        const cz = ry === 0 ? z : segSign * (2 + segLen / 2);
        const rail = new THREE.Mesh(railGeo, postMat);
        rail.scale.x = segLen;
        rail.rotation.y = ry;
        rail.position.set(cx, 1.0, cz);
        rail.castShadow = true;
        this.group.add(rail);
        const rail2 = rail.clone();
        rail2.position.y = 0.55;
        this.group.add(rail2);
        const strip = new THREE.Mesh(stripGeo, this.stripMat);
        strip.scale.x = segLen;
        strip.rotation.y = ry;
        strip.position.set(cx, 0.05, cz);
        this.group.add(strip);
        const posts = Math.floor(segLen / 3);
        for (let i = 0; i <= posts; i += 1) {
          const t = 2 + (segLen * i) / posts;
          const post = new THREE.Mesh(postGeo, postMat);
          post.position.set(ry === 0 ? segSign * t : x, 0.55, ry === 0 ? z : segSign * t);
          post.castShadow = true;
          this.group.add(post);
        }
      }
    }

    // Rotating emergency beacons at the corners.
    this.beaconMat = new THREE.MeshStandardMaterial({
      color: 0x330808,
      emissive: COLORS.emergency,
      emissiveIntensity: 3,
    });
    const baseGeo = new THREE.CylinderGeometry(0.35, 0.45, 1.6, 12);
    const headGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.4, 12);
    const finGeo = new THREE.BoxGeometry(0.06, 0.36, 0.7);
    for (const [x, z] of [
      [-h, -h],
      [h, -h],
      [-h, h],
      [h, h],
    ]) {
      const base = new THREE.Mesh(baseGeo, postMat);
      base.position.set(x, 0.8, z);
      base.castShadow = true;
      this.group.add(base);
      const head = new THREE.Group();
      head.position.set(x, 1.8, z);
      head.add(new THREE.Mesh(headGeo, this.beaconMat));
      const fin = new THREE.Mesh(finGeo, postMat);
      head.add(fin);
      this.group.add(head);
      this.beaconHeads.push(head);
    }
  }

  private buildCrates(rng: () => number): void {
    const textures = new Map<string, THREE.CanvasTexture>();
    const strapMat = new THREE.MeshStandardMaterial({ color: 0x1b1c1f, roughness: 0.6, metalness: 0.5 });
    for (const crate of CRATES) {
      const key = `${crate.color}|${crate.label}`;
      let tex = textures.get(key);
      if (!tex) {
        tex = createCrateTexture(crate.color, crate.label, rng);
        textures.set(key, tex);
      }
      const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62, metalness: 0.35 });
      const mesh = new THREE.Mesh(new RoundedBoxGeometry(crate.w, crate.h, crate.d, 2, 0.08), mat);
      mesh.position.set(crate.x, crate.h / 2, crate.z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.group.add(mesh);
      // straps
      const strapGeo = new THREE.BoxGeometry(crate.w + 0.04, crate.h + 0.04, 0.12);
      for (const off of [-0.3, 0.3]) {
        const strap = new THREE.Mesh(strapGeo, strapMat);
        strap.position.set(crate.x, crate.h / 2, crate.z + off * crate.d);
        this.group.add(strap);
      }
      // small top case on some crates for silhouette variety
      if (crate.h > 1.55 && rng() > 0.3) {
        const top = new THREE.Mesh(new RoundedBoxGeometry(crate.w * 0.45, 0.5, crate.d * 0.55, 2, 0.05), mat);
        top.position.set(crate.x + crate.w * 0.18, crate.h + 0.25, crate.z - crate.d * 0.1);
        top.rotation.y = 0.12;
        top.castShadow = true;
        this.group.add(top);
      }
      const pad = 0.02;
      this.boxes.push({
        minX: crate.x - crate.w / 2 - pad,
        maxX: crate.x + crate.w / 2 + pad,
        minZ: crate.z - crate.d / 2 - pad,
        maxZ: crate.z + crate.d / 2 + pad,
      });
    }
  }

  private buildReactor(): void {
    const metal = new THREE.MeshStandardMaterial({ color: 0x4a505a, roughness: 0.35, metalness: 0.9 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1d2026, roughness: 0.5, metalness: 0.8 });
    const reactor = new THREE.Group();

    const base = new THREE.Mesh(new THREE.CylinderGeometry(REACTOR_RADIUS + 0.25, REACTOR_RADIUS + 0.45, 0.5, 32), dark);
    base.position.y = 0.25;
    base.receiveShadow = true;
    base.castShadow = true;
    reactor.add(base);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(REACTOR_RADIUS - 0.1, REACTOR_RADIUS, 0.4, 32), metal);
    collar.position.y = 0.7;
    collar.castShadow = true;
    reactor.add(collar);

    this.reactorCoreMat = new THREE.MeshStandardMaterial({
      color: 0x0b2a4a,
      emissive: COLORS.reactor,
      emissiveIntensity: 2.4,
      roughness: 0.2,
      metalness: 0.1,
    });
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 2.6, 24, 1, true), this.reactorCoreMat);
    core.position.y = 2.1;
    reactor.add(core);

    // struts around the core
    const strutGeo = new THREE.BoxGeometry(0.22, 2.8, 0.36);
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      const strut = new THREE.Mesh(strutGeo, metal);
      strut.position.set(Math.cos(a) * 1.05, 2.1, Math.sin(a) * 1.05);
      strut.rotation.y = -a;
      strut.castShadow = true;
      reactor.add(strut);
    }
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.25, 0.4, 24), metal);
    cap.position.y = 3.55;
    cap.castShadow = true;
    reactor.add(cap);
    const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.7, 0.35, 16), dark);
    capTop.position.y = 3.9;
    reactor.add(capTop);

    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x0d2034,
      emissive: COLORS.reactor,
      emissiveIntensity: 1.5,
      roughness: 0.3,
      metalness: 0.6,
    });
    for (let i = 0; i < 3; i += 1) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.35 + i * 0.12, 0.05, 8, 48), ringMat);
      ring.position.y = 1.4 + i * 0.75;
      ring.rotation.x = Math.PI / 2;
      reactor.add(ring);
      this.reactorRings.push(ring);
    }

    // pipes running to the deck
    const pipeMat = new THREE.MeshStandardMaterial({ color: 0x343840, roughness: 0.4, metalness: 0.85 });
    const pipeGeo = new THREE.CylinderGeometry(0.14, 0.14, 2.4, 10);
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const pipe = new THREE.Mesh(pipeGeo, pipeMat);
      pipe.rotation.z = Math.PI / 2;
      pipe.rotation.y = -a;
      pipe.position.set(Math.cos(a) * (REACTOR_RADIUS + 1.1), 0.18, Math.sin(a) * (REACTOR_RADIUS + 1.1));
      pipe.castShadow = true;
      reactor.add(pipe);
    }

    // floor glow under the reactor
    const glow = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 9),
      new THREE.MeshBasicMaterial({
        map: createGlowTexture(),
        color: new THREE.Color(COLORS.reactor).multiplyScalar(0.32),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    glow.rotation.x = -Math.PI / 2;
    glow.position.y = 0.02;
    reactor.add(glow);

    this.reactorLight = new THREE.PointLight(COLORS.reactor, 36, 22, 1.6);
    this.reactorLight.position.set(0, 3.2, 0);
    reactor.add(this.reactorLight);
    this.group.add(reactor);
  }

  private buildLights(): void {
    const hemi = new THREE.HemisphereLight(0x8090a8, 0x16181c, 0.75);
    this.group.add(hemi);

    const key = new THREE.DirectionalLight(0xb8c6dc, 1.25);
    key.position.set(-10, 24, 12);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 70;
    key.shadow.camera.left = -26;
    key.shadow.camera.right = 26;
    key.shadow.camera.top = 26;
    key.shadow.camera.bottom = -26;
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.03;
    this.group.add(key);

    // Emergency red pools along the perimeter (warm side of the contrast).
    const h = ARENA_HALF - 2;
    for (const [x, z] of [
      [-h, -h],
      [h, -h],
      [-h, h],
      [h, h],
    ]) {
      const light = new THREE.PointLight(COLORS.emergency, 55, 20, 1.5);
      light.position.set(x, 3, z);
      this.group.add(light);
      this.alarmLights.push(light);
    }
  }

  private buildStars(rng: () => number): void {
    const count = 1400;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const r = 60 + rng() * 120;
      const a = rng() * Math.PI * 2;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = -25 - rng() * 60;
      positions[i * 3 + 2] = Math.sin(a) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const stars = new THREE.Points(
      geo,
      new THREE.PointsMaterial({ color: 0x9fb2d8, size: 0.6, sizeAttenuation: true, transparent: true, opacity: 0.8 }),
    );
    this.group.add(stars);
  }

  /** Ambient animation. `alarm` 0..1 increases the emergency pulse (boss phase). */
  update(time: number, alarm: number): void {
    for (let i = 0; i < this.reactorRings.length; i += 1) {
      const ring = this.reactorRings[i];
      ring.rotation.z = time * (0.6 + i * 0.35) * (i % 2 === 0 ? 1 : -1);
      ring.position.y = 1.4 + i * 0.75 + Math.sin(time * 1.4 + i) * 0.06;
    }
    const pulse = 0.5 + 0.5 * Math.sin(time * 2.2);
    this.reactorCoreMat.emissiveIntensity = 1.1 + pulse * 0.7;
    this.reactorLight.intensity = 32 + pulse * 10;

    const speed = 2.4 + alarm * 3;
    const alarmPulse = 0.5 + 0.5 * Math.sin(time * speed * 1.3);
    for (let i = 0; i < this.alarmLights.length; i += 1) {
      this.alarmLights[i].intensity = 30 + alarmPulse * (35 + alarm * 25);
    }
    for (let i = 0; i < this.beaconHeads.length; i += 1) {
      this.beaconHeads[i].rotation.y = time * speed + i;
    }
    this.beaconMat.emissiveIntensity = 1.5 + alarmPulse * 3;
    this.stripMat.emissiveIntensity = 0.8 + alarmPulse * 1.4;
    this.gateMat.opacity = 0.35 + alarmPulse * 0.4;
  }

  /** Push a circle (x,z,radius) out of all colliders. Returns true when a collision was resolved. */
  resolveCircle(pos: THREE.Vector3, r: number, outNormal?: THREE.Vector2): boolean {
    let hit = false;
    for (const b of this.boxes) {
      const cx = Math.max(b.minX, Math.min(pos.x, b.maxX));
      const cz = Math.max(b.minZ, Math.min(pos.z, b.maxZ));
      let dx = pos.x - cx;
      let dz = pos.z - cz;
      const d2 = dx * dx + dz * dz;
      if (d2 < r * r) {
        if (d2 > 1e-8) {
          const d = Math.sqrt(d2);
          dx /= d;
          dz /= d;
          pos.x = cx + dx * r;
          pos.z = cz + dz * r;
        } else {
          // centre inside the box: push out along the shallowest axis
          const left = pos.x - b.minX;
          const right = b.maxX - pos.x;
          const top = pos.z - b.minZ;
          const bottom = b.maxZ - pos.z;
          const m = Math.min(left, right, top, bottom);
          dx = 0;
          dz = 0;
          if (m === left) {
            pos.x = b.minX - r;
            dx = -1;
          } else if (m === right) {
            pos.x = b.maxX + r;
            dx = 1;
          } else if (m === top) {
            pos.z = b.minZ - r;
            dz = -1;
          } else {
            pos.z = b.maxZ + r;
            dz = 1;
          }
        }
        if (outNormal) outNormal.set(dx, dz);
        hit = true;
      }
    }
    const rr = REACTOR_RADIUS + r;
    const d2 = pos.x * pos.x + pos.z * pos.z;
    if (d2 < rr * rr) {
      const d = Math.sqrt(d2) || 1e-4;
      const nx = pos.x / d;
      const nz = pos.z / d;
      pos.x = nx * rr;
      pos.z = nz * rr;
      if (outNormal) outNormal.set(nx, nz);
      hit = true;
    }
    return hit;
  }

  /** Is a projectile point blocked by cover? */
  pointBlocked(x: number, z: number): boolean {
    for (const b of this.boxes) {
      if (x > b.minX && x < b.maxX && z > b.minZ && z < b.maxZ) return true;
    }
    return x * x + z * z < REACTOR_RADIUS * REACTOR_RADIUS;
  }

  /** Distance along a ray (unit dir) until it hits cover, capped at maxDist. */
  raycast(ox: number, oz: number, dx: number, dz: number, maxDist: number): number {
    let best = maxDist;
    for (const b of this.boxes) {
      let tmin = 0;
      let tmax = best;
      if (Math.abs(dx) < 1e-6) {
        if (ox < b.minX || ox > b.maxX) continue;
      } else {
        let t1 = (b.minX - ox) / dx;
        let t2 = (b.maxX - ox) / dx;
        if (t1 > t2) [t1, t2] = [t2, t1];
        tmin = Math.max(tmin, t1);
        tmax = Math.min(tmax, t2);
        if (tmin > tmax) continue;
      }
      if (Math.abs(dz) < 1e-6) {
        if (oz < b.minZ || oz > b.maxZ) continue;
      } else {
        let t1 = (b.minZ - oz) / dz;
        let t2 = (b.maxZ - oz) / dz;
        if (t1 > t2) [t1, t2] = [t2, t1];
        tmin = Math.max(tmin, t1);
        tmax = Math.min(tmax, t2);
        if (tmin > tmax) continue;
      }
      if (tmin < best) best = tmin;
    }
    // reactor circle
    const b = ox * dx + oz * dz;
    const c = ox * ox + oz * oz - REACTOR_RADIUS * REACTOR_RADIUS;
    const disc = b * b - c;
    if (disc > 0) {
      const t = -b - Math.sqrt(disc);
      if (t > 0 && t < best) best = t;
    }
    return best;
  }
}
