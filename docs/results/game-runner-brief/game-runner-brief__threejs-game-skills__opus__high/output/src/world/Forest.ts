import * as THREE from 'three';
import { createSeededRandom } from '../utils/random';
import { createBarkTexture, createGlowTexture, createGrassTexture, createPathTexture } from './textures';

const CHUNK_LENGTH = 60;
const CHUNK_COUNT = 3;
const PATH_HALF_WIDTH = 3.6;
const GROUND_FRONT = 30;
const GROUND_BACK = -170;
const PATH_REPEAT = 7.2; // metres per path texture tile

type Chunk = { group: THREE.Group; offset: number };

function posMod(a: number, n: number): number {
  return ((a % n) + n) % n;
}

/**
 * Scrolling forest: path + floor planes (UV scroll), leap-frogging chunks of
 * instanced trees/rocks/ferns/mushrooms, drifting ground mist and ambient
 * forest fireflies. The runner stays at z = 0; the world moves toward +z.
 */
export class Forest {
  readonly group = new THREE.Group();
  private readonly chunks: Chunk[] = [];
  private readonly pathTexture: THREE.CanvasTexture;
  private readonly grassTexture: THREE.CanvasTexture;
  private readonly mist: THREE.Points;
  private readonly mistMaterial: THREE.PointsMaterial;
  private readonly ambient: THREE.Points;
  private readonly ambientBase: Float32Array;
  private readonly glowTexture: THREE.Texture;

  constructor() {
    this.pathTexture = createPathTexture();
    this.grassTexture = createGrassTexture();
    this.glowTexture = createGlowTexture();

    const groundLength = GROUND_FRONT - GROUND_BACK;
    this.pathTexture.repeat.set(1, groundLength / PATH_REPEAT);
    const path = new THREE.Mesh(
      new THREE.PlaneGeometry(PATH_HALF_WIDTH * 2, groundLength),
      new THREE.MeshStandardMaterial({ map: this.pathTexture, roughness: 0.95, metalness: 0, color: '#9a93a8' }),
    );
    path.rotation.x = -Math.PI / 2;
    path.position.set(0, 0, (GROUND_FRONT + GROUND_BACK) / 2);
    path.receiveShadow = true;
    this.group.add(path);

    this.grassTexture.repeat.set(10, groundLength / 8);
    const floorMat = new THREE.MeshStandardMaterial({ map: this.grassTexture, roughness: 1, color: '#7f8fa0' });
    for (const side of [-1, 1]) {
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, groundLength), floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(side * (PATH_HALF_WIDTH + 40), -0.02, (GROUND_FRONT + GROUND_BACK) / 2);
      floor.receiveShadow = true;
      this.group.add(floor);
    }

    // Path edge: low mossy berm so the path reads as a carved trail.
    const bermMat = new THREE.MeshStandardMaterial({ color: '#2b3a34', roughness: 1, flatShading: true });
    for (const side of [-1, 1]) {
      const berm = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, groundLength, 6, 1, true), bermMat);
      berm.rotation.x = Math.PI / 2;
      berm.scale.set(1, 1, 0.45);
      berm.position.set(side * (PATH_HALF_WIDTH + 0.15), 0.02, (GROUND_FRONT + GROUND_BACK) / 2);
      berm.receiveShadow = true;
      this.group.add(berm);
    }

    const kit = new ForestKit();
    for (let i = 0; i < CHUNK_COUNT; i++) {
      const group = kit.buildChunk(100 + i * 17);
      this.group.add(group);
      this.chunks.push({ group, offset: -i * CHUNK_LENGTH });
    }

    // Low drifting mist (large, faint additive sprites)
    const mistCount = 140;
    const mistPos = new Float32Array(mistCount * 3);
    const mrng = createSeededRandom(77);
    for (let i = 0; i < mistCount; i++) {
      mistPos[i * 3] = (mrng() - 0.5) * 34;
      mistPos[i * 3 + 1] = 0.2 + mrng() * 1.1;
      mistPos[i * 3 + 2] = GROUND_BACK + mrng() * (GROUND_FRONT - GROUND_BACK);
    }
    const mistGeo = new THREE.BufferGeometry();
    mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPos, 3));
    this.mistMaterial = new THREE.PointsMaterial({
      size: 9,
      map: this.glowTexture,
      color: new THREE.Color(0.16, 0.2, 0.32),
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    this.mist = new THREE.Points(mistGeo, this.mistMaterial);
    this.mist.frustumCulled = false;
    this.group.add(this.mist);

    // Ambient forest fireflies drifting between the trees
    const ambCount = 160;
    const ambPos = new Float32Array(ambCount * 3);
    this.ambientBase = new Float32Array(ambCount * 4);
    for (let i = 0; i < ambCount; i++) {
      const side = mrng() < 0.5 ? -1 : 1;
      const x = side * (4.5 + mrng() * 22);
      const y = 0.5 + mrng() * 4;
      const z = GROUND_BACK + mrng() * (GROUND_FRONT - GROUND_BACK);
      ambPos.set([x, y, z], i * 3);
      this.ambientBase.set([x, y, z, mrng() * 100], i * 4);
    }
    const ambGeo = new THREE.BufferGeometry();
    ambGeo.setAttribute('position', new THREE.BufferAttribute(ambPos, 3));
    this.ambient = new THREE.Points(
      ambGeo,
      new THREE.PointsMaterial({
        size: 0.55,
        map: this.glowTexture,
        color: new THREE.Color(1.6, 2.2, 0.7),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
        fog: true,
      }),
    );
    this.ambient.frustumCulled = false;
    this.group.add(this.ambient);
  }

  update(distance: number, time: number, delta: number, dawn: number): void {
    this.pathTexture.offset.y = (distance / PATH_REPEAT) % 1;
    this.grassTexture.offset.y = (distance / 8) % 1;

    const total = CHUNK_LENGTH * CHUNK_COUNT;
    const wrapFront = 70; // chunk front edge; spans [z - CHUNK_LENGTH, z]
    for (const chunk of this.chunks) {
      const z = posMod(chunk.offset + distance + (total - wrapFront), total) - (total - wrapFront);
      chunk.group.position.z = z;
    }

    const step = this.lastDistance < 0 ? 0 : Math.max(0, distance - this.lastDistance);
    this.lastDistance = distance;
    const span = GROUND_FRONT - GROUND_BACK;

    const mistPos = this.mist.geometry.getAttribute('position') as THREE.BufferAttribute;
    const mistArr = mistPos.array as Float32Array;
    for (let i = 0; i < mistPos.count; i++) {
      let z = mistArr[i * 3 + 2] + step + delta * 0.4;
      if (z > GROUND_FRONT) z -= span;
      mistArr[i * 3 + 2] = z;
    }
    mistPos.needsUpdate = true;
    this.mistMaterial.opacity = 0.32 + dawn * 0.25;

    const ambPos = this.ambient.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = ambPos.array as Float32Array;
    const base = this.ambientBase;
    for (let i = 0; i < ambPos.count; i++) {
      const p = base[i * 4 + 3];
      let z = base[i * 4 + 2] + step;
      if (z > GROUND_FRONT) z -= span;
      base[i * 4 + 2] = z;
      arr[i * 3] = base[i * 4] + Math.sin(time * 0.6 + p) * 0.6;
      arr[i * 3 + 1] = base[i * 4 + 1] + Math.sin(time * 0.9 + p * 1.7) * 0.4;
      arr[i * 3 + 2] = z;
    }
    ambPos.needsUpdate = true;
    (this.ambient.material as THREE.PointsMaterial).opacity = 1 - dawn * 0.7;
  }

  private lastDistance = -1;

  /** Snap scrolling state (used on restart so mist does not jump). */
  resetScroll(): void {
    this.lastDistance = -1;
  }
}

/** Builds instanced forest chunks; geometries and materials are shared across chunks. */
class ForestKit {
  private readonly bark = createBarkTexture();
  private readonly trunkGeo = new THREE.CylinderGeometry(0.22, 0.34, 1, 7, 1);
  private readonly coneGeo = new THREE.ConeGeometry(1, 1, 8, 1);
  private readonly blobGeo = new THREE.IcosahedronGeometry(1, 1);
  private readonly rockGeo = new THREE.DodecahedronGeometry(1, 0);
  private readonly fernGeo = new THREE.ConeGeometry(0.5, 1, 5, 1, true);
  private readonly stemGeo = new THREE.CylinderGeometry(0.04, 0.05, 1, 5);
  private readonly capGeo = new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  private readonly trunkMat: THREE.MeshStandardMaterial;
  private readonly needleMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, flatShading: true });
  private readonly leafMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85, flatShading: true });
  private readonly rockMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92, flatShading: true });
  private readonly fernMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.9,
    flatShading: true,
    side: THREE.DoubleSide,
  });
  private readonly stemMat = new THREE.MeshStandardMaterial({ color: '#c9d4e8', roughness: 0.7 });
  private readonly capMat = new THREE.MeshStandardMaterial({
    color: '#3fb8c9',
    emissive: new THREE.Color('#38e0ff'),
    emissiveIntensity: 1.6,
    roughness: 0.5,
  });

  constructor() {
    this.bark.repeat.set(2, 4);
    this.trunkMat = new THREE.MeshStandardMaterial({ map: this.bark, color: '#8b8c9e', roughness: 0.95 });
    this.trunkGeo.translate(0, 0.5, 0);
    this.coneGeo.translate(0, 0.5, 0);
    this.fernGeo.translate(0, 0.5, 0);
    this.stemGeo.translate(0, 0.5, 0);
  }

  buildChunk(seed: number): THREE.Group {
    const rng = createSeededRandom(seed);
    const group = new THREE.Group();
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const s = new THREE.Vector3();
    const p = new THREE.Vector3();
    const c = new THREE.Color();

    type Tree = { x: number; z: number; h: number; r: number; pine: boolean };
    const trees: Tree[] = [];
    for (let i = 0; i < 70; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      // Bias density close to the path so the trail feels enclosed.
      const r = 1.1 + rng() * 1.3;
      // Keep canopies clear of the trail: trunk distance >= path edge + canopy radius.
      const dist = 5.2 + r * 1.3 + Math.pow(rng(), 1.5) * 24;
      const x = side * dist;
      const z = -rng() * CHUNK_LENGTH;
      const h = 7 + rng() * 9 + (dist > 14 ? 3 : 0);
      trees.push({ x, z, h, r, pine: rng() < 0.7 });
    }

    const trunks = new THREE.InstancedMesh(this.trunkGeo, this.trunkMat, trees.length);
    const pines = trees.filter((t) => t.pine);
    const broad = trees.filter((t) => !t.pine);
    const needles = new THREE.InstancedMesh(this.coneGeo, this.needleMat, pines.length * 3);
    const leaves = new THREE.InstancedMesh(this.blobGeo, this.leafMat, broad.length * 3);

    trees.forEach((t, i) => {
      e.set((rng() - 0.5) * 0.06, rng() * 6, (rng() - 0.5) * 0.06);
      q.setFromEuler(e);
      const trunkH = t.pine ? t.h * 0.45 : t.h * 0.6;
      s.set(1 + t.r * 0.3, trunkH, 1 + t.r * 0.3);
      m.compose(p.set(t.x, 0, t.z), q, s);
      trunks.setMatrixAt(i, m);
      c.setHSL(0.07, 0.15, 0.55 + rng() * 0.25);
      trunks.setColorAt(i, c);
    });

    let ni = 0;
    for (const t of pines) {
      for (let k = 0; k < 3; k++) {
        const base = t.h * (0.25 + k * 0.2);
        const r = t.r * (1.25 - k * 0.3);
        e.set(0, rng() * 6, 0);
        q.setFromEuler(e);
        m.compose(p.set(t.x, base, t.z), q, s.set(r, t.h * 0.42, r));
        needles.setMatrixAt(ni, m);
        c.setHSL(0.42 + rng() * 0.08, 0.32 + rng() * 0.12, 0.13 + rng() * 0.07 + k * 0.015);
        needles.setColorAt(ni, c);
        ni++;
      }
    }
    let li = 0;
    for (const t of broad) {
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2 + rng();
        const r = t.r * (0.8 + rng() * 0.5);
        m.compose(
          p.set(t.x + Math.cos(a) * t.r * 0.6, t.h * 0.62 + rng() * t.h * 0.2, t.z + Math.sin(a) * t.r * 0.6),
          q.setFromEuler(e.set(rng(), rng(), rng())),
          s.set(r, r * 0.85, r),
        );
        leaves.setMatrixAt(li, m);
        c.setHSL(0.33 + rng() * 0.1, 0.3, 0.14 + rng() * 0.08);
        leaves.setColorAt(li, c);
        li++;
      }
    }

    // Rocks along the path edge and scattered
    const rockCount = 26;
    const rocks = new THREE.InstancedMesh(this.rockGeo, this.rockMat, rockCount);
    for (let i = 0; i < rockCount; i++) {
      const side = rng() < 0.5 ? -1 : 1;
      const near = i < 14;
      const x = side * (near ? 4 + rng() * 1.6 : 6 + rng() * 18);
      const sz = near ? 0.18 + rng() * 0.3 : 0.4 + rng() * 1.1;
      m.compose(
        p.set(x, sz * 0.3, -rng() * CHUNK_LENGTH),
        q.setFromEuler(e.set(rng() * 3, rng() * 3, rng() * 3)),
        s.set(sz * (1 + rng() * 0.6), sz * 0.7, sz),
      );
      rocks.setMatrixAt(i, m);
      c.setHSL(0.6, 0.06 + rng() * 0.06, 0.32 + rng() * 0.18);
      rocks.setColorAt(i, c);
    }

    // Ferns / undergrowth tufts at the path edges
    const fernCount = 140;
    const ferns = new THREE.InstancedMesh(this.fernGeo, this.fernMat, fernCount);
    for (let i = 0; i < fernCount; i++) {
      const side = rng() < 0.5 ? -1 : 1;
      const x = side * (3.9 + Math.pow(rng(), 2) * 12);
      const h = 0.25 + rng() * 0.5;
      m.compose(
        p.set(x, 0, -rng() * CHUNK_LENGTH),
        q.setFromEuler(e.set((rng() - 0.5) * 0.5, rng() * 6, (rng() - 0.5) * 0.5)),
        s.set(0.45 + rng() * 0.6, h, 0.45 + rng() * 0.6),
      );
      ferns.setMatrixAt(i, m);
      c.setHSL(0.3 + rng() * 0.12, 0.35, 0.09 + rng() * 0.07);
      ferns.setColorAt(i, c);
    }

    // Glowing moon-mushroom clusters (teal accent light in the undergrowth)
    const shroomCount = 22;
    const stems = new THREE.InstancedMesh(this.stemGeo, this.stemMat, shroomCount);
    const caps = new THREE.InstancedMesh(this.capGeo, this.capMat, shroomCount);
    for (let i = 0; i < shroomCount; i++) {
      const cluster = Math.floor(i / 3);
      const crng = createSeededRandom(seed * 13 + cluster);
      const side = crng() < 0.5 ? -1 : 1;
      const cx = side * (4.2 + crng() * 3);
      const cz = -crng() * CHUNK_LENGTH;
      const x = cx + (rng() - 0.5) * 0.6;
      const z = cz + (rng() - 0.5) * 0.6;
      const h = 0.14 + rng() * 0.22;
      const r = 0.07 + rng() * 0.08;
      m.compose(p.set(x, 0, z), q.identity(), s.set(1, h, 1));
      stems.setMatrixAt(i, m);
      m.compose(p.set(x, h, z), q.identity(), s.set(r, r * 0.8, r));
      caps.setMatrixAt(i, m);
    }

    for (const mesh of [trunks, needles, leaves, rocks]) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
    ferns.receiveShadow = true;
    for (const mesh of [trunks, needles, leaves, rocks, ferns, stems, caps]) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
      group.add(mesh);
    }
    return group;
  }
}
