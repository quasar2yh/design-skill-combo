import * as THREE from 'three';
import { createRng, range, type Rng } from '../sim/rng';
import { CHUNK_LENGTH, groundHeight } from './Ground';
import {
  buildBirch,
  buildCairn,
  buildFern,
  buildGrass,
  buildJangseung,
  buildLantern,
  buildMushrooms,
  buildOldTree,
  buildPine,
  buildShrub,
  buildSotdae,
  buildStone,
  trunkOnlyDepth,
} from './Props';
import { createKitMaterial } from './kitMaterial';

/** 숲 한 마디의 길이와, 동시에 유지하는 마디 수 */
const SECTION = 12;
const SECTIONS = 11;
const BEHIND = 1;
/** 그림자맵이 덮는 거리까지의 마디 수. 그 너머 나무는 그림자를 그리지 않는다. */
const SHADOW_SECTIONS = 6;

interface Placement {
  x: number;
  z: number;
  y?: number;
  turn: number;
  scale: number;
  tilt?: number;
}

interface PropKind {
  geometry: THREE.BufferGeometry;
  /** 마디 하나에 놓는 최대 개수 */
  perSection: number;
  shadow?: boolean;
  place(rng: Rng, index: number, section: number): Placement | null;
}

/** 숲 한 마디에 놓인 것들. 종류마다 행렬을 앞에서부터 채워 둔다. */
interface Section {
  index: number;
  matrices: Float32Array[];
  counts: number[];
}

const side = (rng: Rng): number => (rng() < 0.5 ? -1 : 1);

/**
 * 길 양옆의 숲. 종류마다 인스턴스 메시 하나로 그리고,
 * 지나간 마디의 자리를 앞쪽 새 마디가 그대로 물려받는다(오브젝트 풀).
 */
export class Forest {
  readonly group = new THREE.Group();
  private readonly meshes: THREE.InstancedMesh[] = [];
  private readonly kinds: PropKind[];
  private readonly sections: Section[];
  /** 종류마다: 그림자를 그릴 만큼 가까운 것의 개수 */
  private readonly near: number[];
  private readonly dummy = new THREE.Object3D();
  private readonly material: THREE.MeshLambertMaterial;
  private readonly depth = trunkOnlyDepth();
  private first = Number.NaN;
  private seed = 1;

  constructor(density: number, private readonly atlas: THREE.Texture) {
    this.material = createKitMaterial(this.atlas, { key: 'forest', rim: 0.42 });
    this.kinds = this.createKinds(density);
    this.near = this.kinds.map(() => 0);
    this.sections = Array.from({ length: SECTIONS }, () => ({
      index: Number.NaN,
      matrices: this.kinds.map((kind) => new Float32Array(kind.perSection * 16)),
      counts: this.kinds.map(() => 0),
    }));
    this.kinds.forEach((kind, k) => {
      const mesh = new THREE.InstancedMesh(kind.geometry, this.material, kind.perSection * SECTIONS);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.frustumCulled = false;
      mesh.castShadow = kind.shadow ?? false;
      mesh.receiveShadow = true;
      mesh.customDepthMaterial = this.depth;
      let all = 0;
      mesh.onBeforeShadow = () => {
        all = mesh.count;
        mesh.count = this.near[k];
      };
      mesh.onAfterShadow = () => {
        mesh.count = all;
      };
      this.meshes.push(mesh);
      this.group.add(mesh);
    });
  }

  reset(seed: number): void {
    this.seed = seed;
    this.first = Number.NaN;
    for (const section of this.sections) section.index = Number.NaN;
  }

  update(distance: number): void {
    const first = Math.floor(distance / SECTION) - BEHIND;
    if (first === this.first) return;
    this.first = first;
    for (let i = first; i < first + SECTIONS; i += 1) {
      const section = this.sectionAt(i);
      if (section.index !== i) this.fill(section, i);
    }
    this.pack();
  }

  dispose(): void {
    for (const mesh of this.meshes) {
      mesh.geometry.dispose();
      mesh.dispose();
    }
    this.material.dispose();
    this.depth.dispose();
  }

  private sectionAt(index: number): Section {
    return this.sections[((index % SECTIONS) + SECTIONS) % SECTIONS];
  }

  private fill(section: Section, index: number): void {
    const rng = createRng((this.seed * 7919 + index * 104729) >>> 0);
    const start = index * SECTION;
    const { dummy } = this;
    section.index = index;
    this.kinds.forEach((kind, k) => {
      let count = 0;
      for (let i = 0; i < kind.perSection; i += 1) {
        const spot = kind.place(rng, i, index);
        if (!spot) continue;
        const s = start + spot.z;
        const wrapped = ((s % CHUNK_LENGTH) + CHUNK_LENGTH) % CHUNK_LENGTH;
        dummy.position.set(spot.x, (spot.y ?? 0) + groundHeight(spot.x, wrapped) - 0.04, -s);
        dummy.rotation.set(spot.tilt ?? 0, spot.turn, (spot.tilt ?? 0) * 0.6);
        dummy.scale.setScalar(spot.scale);
        dummy.updateMatrix();
        dummy.matrix.toArray(section.matrices[k], count * 16);
        count += 1;
      }
      section.counts[k] = count;
    });
  }

  /** 가까운 마디부터 차례로 이어 붙인다. 앞의 것이 뒤를 가려 덜 그리고, 그림자는 앞부분만 그린다. */
  private pack(): void {
    this.meshes.forEach((mesh, k) => {
      const out = mesh.instanceMatrix.array;
      let count = 0;
      for (let i = 0; i < SECTIONS; i += 1) {
        const section = this.sectionAt(this.first + i);
        out.set(section.matrices[k].subarray(0, section.counts[k] * 16), count * 16);
        count += section.counts[k];
        if (i === SHADOW_SECTIONS - 1) this.near[k] = count;
      }
      mesh.count = count;
      mesh.visible = count > 0;
      mesh.instanceMatrix.needsUpdate = true;
    });
  }

  private createKinds(density: number): PropKind[] {
    const many = (n: number): number => Math.max(1, Math.round(n * density));
    const tree = (geometry: THREE.BufferGeometry, perSection: number, near: number, far: number, shadow: boolean, chance = 1): PropKind => ({
      geometry,
      perSection,
      shadow,
      place: (rng, i) => {
        const spot = { x: (i % 2 ? 1 : -1) * range(rng, near, far), z: ((i + rng()) / perSection) * SECTION, turn: rng() * 6.28, scale: range(rng, 0.85, 1.18), tilt: range(rng, -0.04, 0.04) };
        return rng() < chance ? spot : null;
      },
    });
    /** 드문 이정표. 몇 마디에 한 번, 길가에 */
    const landmark = (geometry: THREE.BufferGeometry, every: number, offset: number, x: number, face: boolean, scale = 1): PropKind => ({
      geometry,
      perSection: 1,
      shadow: true,
      place: (rng, _i, section) => {
        const s = side(rng);
        const z = range(rng, 2, 10);
        const spin = range(rng, -0.25, 0.25);
        if (section < 1 || (((section + offset) % every) + every) % every !== 0) return null;
        return { x: s * x, z, turn: face ? -s * 0.75 + spin : rng() * 6.28, scale };
      },
    });
    /** 길가를 따라 촘촘히 깔리는 풀 */
    const edge = (geometry: THREE.BufferGeometry, perSection: number, near: number, far: number, low: number, high: number): PropKind => ({
      geometry,
      perSection,
      place: (rng) => {
        const k = rng();
        return { x: side(rng) * (near + (far - near) * k * k), z: rng() * SECTION, turn: rng() * 6.28, scale: range(rng, low, high) };
      },
    });

    return [
      tree(buildPine(11, 'near'), 3, 6.6, 9.6, true),
      tree(buildPine(23, 'near'), 2, 8.5, 14, true, 0.85),
      tree(buildBirch(5, 'near'), 3, 6.3, 10, true, 0.9),
      tree(buildBirch(17, 'near'), 2, 7.4, 13, true, 0.8),
      tree(buildPine(31, 'far'), many(6), 13, 34, false),
      tree(buildBirch(41, 'far'), many(4), 12, 28, false),
      landmark(buildOldTree(3), 5, 3, 7.7, false, 1),
      landmark(buildJangseung(), 9, 5, 5.5, true, 1.05),
      landmark(buildSotdae(), 9, 1, 5.6, true, 1),
      landmark(buildCairn(9), 4, 0, 5.2, false, 1.1),
      landmark(buildLantern(), 4, 2, 5.05, false, 1),
      edge(buildShrub(8), many(5), 5.4, 11, 0.8, 1.5),
      edge(buildFern(6), many(9), 4.9, 8.5, 0.75, 1.35),
      edge(buildGrass(2, false), many(46), 4.15, 9, 0.8, 1.7),
      edge(buildGrass(14, true), many(16), 4.3, 7.5, 0.8, 1.5),
      {
        // 차선 사이의 짧은 풀. 낮게 유지해 장애물로 오해받지 않게 한다.
        geometry: buildGrass(29, false),
        perSection: many(18),
        place: (rng) => ({ x: side(rng) * 1.25 + range(rng, -0.2, 0.2), z: rng() * SECTION, turn: rng() * 6.28, scale: range(rng, 0.32, 0.62) }),
      },
      edge(buildStone(4), many(7), 4.5, 9, 0.35, 1.3),
      {
        geometry: buildMushrooms(12),
        perSection: 2,
        place: (rng) => {
          const spot = { x: side(rng) * range(rng, 4.7, 6.4), z: rng() * SECTION, turn: rng() * 6.28, scale: range(rng, 0.8, 1.5) };
          return rng() < 0.6 ? spot : null;
        },
      },
    ];
  }
}
