import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { DESPAWN_BEHIND, LANE_WIDTH } from '../game/config';
import { CELL_DEPTH, WIDE_LOG_DEPTH, type ObstacleRow } from '../game/Spawner';
import { PALETTE, SURF, createOutlineMaterial, createRimMaterial, jiggle, paint } from './materials';

export type ObstacleKind = 'log' | 'logWide' | 'branch' | 'rock';

export interface Collider {
  halfX: number;
  minY: number;
  maxY: number;
  halfZ: number;
}

// Colliders are a touch smaller than the visuals (forgiving contact).
export const COLLIDERS: Record<ObstacleKind, Collider> = {
  log: { halfX: 1.0, minY: 0, maxY: 0.72, halfZ: 0.36 },
  logWide: { halfX: 3.9, minY: 0, maxY: 0.74, halfZ: 0.38 },
  branch: { halfX: 1.02, minY: 0.92, maxY: 3.2, halfZ: 0.3 },
  rock: { halfX: 0.98, minY: 0, maxY: 1.9, halfZ: 0.72 },
};

export interface ActiveObstacle {
  kind: ObstacleKind;
  x: number;
  /** Absolute distance of the obstacle's centre. */
  d: number;
  z: number;
  rowId: number;
  yaw: number;
  scale: number;
  hit: boolean;
  /** Passed the fox without contact. */
  cleared: boolean;
  /** Came within a hair of the fox (near-miss feedback). */
  closeCall: boolean;
  /** runTime of the first overlapping step (late-press grace), -1 if none. */
  contactAt: number;
  /** Anim-clock time it was smashed (hit or blessing pass), -1 if intact. */
  knockAt: number;
}

const KNOCK_HOLD = 0.08; // matches the hitstop: the impact frame holds still
const KNOCK_TIME = 0.34;

// Camera sits 6 m behind; past ~4.8 m an obstacle is below the view frustum.
const OBSTACLE_DESPAWN = Math.min(DESPAWN_BEHIND, 4.8);

const CAPACITY: Record<ObstacleKind, number> = { log: 24, logWide: 8, branch: 30, rock: 36 };

class KindPool {
  readonly mesh: THREE.InstancedMesh;
  readonly outline: THREE.InstancedMesh;

  constructor(geometry: THREE.BufferGeometry, material: THREE.Material, outlineMaterial: THREE.Material, capacity: number) {
    this.mesh = new THREE.InstancedMesh(geometry, material, capacity);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.outline = new THREE.InstancedMesh(geometry, outlineMaterial, capacity);
    this.outline.instanceMatrix = this.mesh.instanceMatrix; // share the same buffer
    this.outline.frustumCulled = false;
    this.outline.count = 0;
  }
}

/**
 * Object pool of obstacles. Each kind is one InstancedMesh (+ a shared-matrix
 * outline hull); active records are recycled through a free list.
 */
export class Obstacles {
  readonly group = new THREE.Group();
  readonly active: ActiveObstacle[] = [];
  private readonly free: ActiveObstacle[] = [];
  private readonly pools: Record<ObstacleKind, KindPool>;
  private readonly matrix = new THREE.Matrix4();
  private readonly quat = new THREE.Quaternion();
  private readonly pos = new THREE.Vector3();
  private readonly scl = new THREE.Vector3();
  private readonly euler = new THREE.Euler();
  private readonly disposables: Array<{ dispose(): void }> = [];

  constructor(private readonly rng: () => number) {
    const material = createRimMaterial({ vertexColors: true, roughness: 0.85, flatShading: true }, 0.7, 2.2);
    const outline = createOutlineMaterial(PALETTE.moon.clone().multiplyScalar(0.62), 1, 0.045);
    this.disposables.push(material, outline);
    const geometries: Record<ObstacleKind, THREE.BufferGeometry> = {
      log: buildLog(2.1, 0.42, 1),
      logWide: buildLog(7.9, 0.45, 3),
      branch: buildBranch(),
      rock: buildRock(),
    };
    this.pools = {
      log: new KindPool(geometries.log, material, outline, CAPACITY.log),
      logWide: new KindPool(geometries.logWide, material, outline, CAPACITY.logWide),
      branch: new KindPool(geometries.branch, material, outline, CAPACITY.branch),
      rock: new KindPool(geometries.rock, material, outline, CAPACITY.rock),
    };
    for (const pool of Object.values(this.pools)) {
      this.group.add(pool.outline, pool.mesh);
      this.disposables.push(pool.mesh.geometry);
    }
  }

  spawnRow(row: ObstacleRow): void {
    if (row.wideLog) {
      this.add('logWide', 0, row.d + WIDE_LOG_DEPTH / 2, row.id);
      return;
    }
    for (let lane = 0; lane < 3; lane += 1) {
      const cell = row.cells[lane];
      if (cell === 'none') continue;
      this.add(cell, (lane - 1) * LANE_WIDTH, row.d + CELL_DEPTH[cell] / 2, row.id);
    }
  }

  private add(kind: ObstacleKind, x: number, d: number, rowId: number): void {
    const count = this.active.reduce((n, o) => n + (o.kind === kind ? 1 : 0), 0);
    if (count >= CAPACITY[kind]) return; // pool exhausted (never expected)
    const item = this.free.pop() ?? ({} as ActiveObstacle);
    item.kind = kind;
    item.x = x;
    item.d = d;
    item.z = -1000;
    item.rowId = rowId;
    item.hit = false;
    item.cleared = false;
    item.closeCall = false;
    item.contactAt = -1;
    item.knockAt = -1;
    item.yaw = kind === 'rock' ? (this.rng() - 0.5) * 1.2 : kind === 'branch' ? (this.rng() - 0.5) * 0.12 : (this.rng() - 0.5) * 0.06;
    item.scale = kind === 'rock' ? 0.94 + this.rng() * 0.1 : 1;
    this.active.push(item);
  }

  update(distance: number, time: number): void {
    // Recycle obstacles that are behind the camera.
    for (let i = this.active.length - 1; i >= 0; i -= 1) {
      const item = this.active[i];
      item.z = distance - item.d;
      if (item.z > OBSTACLE_DESPAWN) {
        this.active.splice(i, 1);
        this.free.push(item);
      }
    }
    for (const pool of Object.values(this.pools)) {
      pool.mesh.count = 0;
    }
    for (const item of this.active) {
      const pool = this.pools[item.kind];
      const sway = item.kind === 'branch' ? Math.sin(time * 1.3 + item.d) * 0.03 : 0;
      let scale = item.scale;
      let tilt = 0;
      let lift = 0;
      if (item.knockAt >= 0) {
        // Smashed: a held impact bulge, then it tips away and crumbles.
        const t = time - item.knockAt;
        if (t >= KNOCK_TIME) continue;
        if (t < KNOCK_HOLD) scale *= 1.08;
        else {
          const k = (t - KNOCK_HOLD) / (KNOCK_TIME - KNOCK_HOLD);
          scale *= 1.08 * (1 - k * k);
          tilt = -k * (item.kind === 'branch' ? 1.6 : 0.9);
          lift = k * (item.kind === 'branch' ? 0.8 : 0.35);
        }
      }
      this.euler.set(tilt, item.yaw, sway);
      this.quat.setFromEuler(this.euler);
      this.pos.set(item.x, lift, item.z);
      this.scl.setScalar(Math.max(0.0001, scale));
      this.matrix.compose(this.pos, this.quat, this.scl);
      pool.mesh.setMatrixAt(pool.mesh.count, this.matrix);
      pool.mesh.count += 1;
    }
    for (const pool of Object.values(this.pools)) {
      pool.outline.count = pool.mesh.count;
      pool.mesh.instanceMatrix.needsUpdate = true;
    }
  }

  /** Break an obstacle apart (it stops being drawn ~0.34 s later). */
  knock(item: ActiveObstacle, time: number, instant: boolean): void {
    if (item.knockAt < 0) item.knockAt = instant ? time - KNOCK_TIME : time;
  }

  clear(): void {
    while (this.active.length > 0) this.free.push(this.active.pop() as ActiveObstacle);
    for (const pool of Object.values(this.pools)) {
      pool.mesh.count = 0;
      pool.outline.count = 0;
    }
  }

  dispose(): void {
    for (const d of this.disposables) d.dispose();
  }
}

// ---------------------------------------------------------------------------
// Procedural obstacle kits (merged, vertex-coloured → one draw call per kind)

const BARK = '#4a3122';
const BARK_DARK = '#332117';
const RINGS = '#b48b5a';
const MOSS = '#4d7a3a';
const LEAF = '#24462f';
const LEAF_LIGHT = '#33603c';
const LICHEN = '#9fc0ae';
const STONE = '#66707a';

function buildLog(length: number, radius: number, stubs: number): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const trunk = jiggle(new THREE.CylinderGeometry(radius, radius * 1.04, length, 14, 4, true), 0.035, length);
  trunk.rotateZ(Math.PI / 2).translate(0, radius, 0);
  parts.push(paint(trunk, BARK, 0.12, 3, SURF.barkX));
  for (const side of [-1, 1]) {
    // Cut face with end grain, slightly recessed bark lip around it.
    const cap = new THREE.CircleGeometry(radius * 0.97, 14).rotateY((side * Math.PI) / 2);
    cap.translate((side * length) / 2 - side * 0.01, radius, 0);
    parts.push(paint(cap, RINGS, 0.03, side + 5, SURF.rings));
    const lip = new THREE.TorusGeometry(radius * 0.99, 0.035, 4, 14).rotateY(Math.PI / 2);
    lip.translate((side * length) / 2, radius, 0);
    parts.push(paint(lip, BARK_DARK, 0.1, side + 7, SURF.barkX));
  }
  // Raised bark plates catch the rim light along the top.
  for (let i = 0; i < Math.round(length * 1.6); i += 1) {
    const ridge = new THREE.BoxGeometry(length * (0.12 + ((i * 5) % 4) * 0.03), 0.045, 0.07);
    const a = i * 2.39;
    ridge.translate(0, radius * 1.0, 0).rotateX(a).translate(((i * 0.37) % 1 - 0.5) * length * 0.8, radius, 0);
    parts.push(paint(ridge, BARK_DARK, 0.1, i, SURF.barkX));
  }
  // Moss blankets on top
  for (let i = 0; i < stubs + 1; i += 1) {
    const moss = jiggle(new THREE.SphereGeometry(0.32, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2), 0.12, i + 3);
    moss.scale(1.5, 0.32, 0.95).translate(((i + 0.5) / (stubs + 1) - 0.5) * length * 0.8, radius * 1.88, 0);
    parts.push(paint(moss, MOSS, 0.12, i + 20, SURF.moss));
  }
  // Broken branch stubs (short, angled back so they never read as poles)
  for (let i = 0; i < stubs; i += 1) {
    const stub = new THREE.CylinderGeometry(0.045, 0.085, 0.34, 6);
    stub.translate(0, 0.17, 0).rotateZ(0.7 * (i % 2 ? 1 : -1)).rotateX(0.55).translate(((i + 0.7) / (stubs + 1) - 0.5) * length, radius * 1.75, -0.12);
    parts.push(paint(stub, BARK, 0.12, i + 30, SURF.barkY));
  }
  // Fungus shelves on the camera-facing side: scale cue + a warm accent.
  for (let i = 0; i < Math.max(1, Math.round(length / 2.2)); i += 1) {
    const shelf = new THREE.CylinderGeometry(0.13, 0.15, 0.04, 9, 1, false, 0, Math.PI);
    shelf.rotateY(Math.PI).translate(((i * 0.61 + 0.2) % 1 - 0.5) * length * 0.85, radius * (0.7 + (i % 2) * 0.35), radius * 0.98);
    parts.push(paint(shelf, '#b98d5c', 0.12, i + 90, SURF.plain));
  }
  const merged = mergeGeometries(parts);
  if (!merged) throw new Error('log merge failed');
  return merged;
}

function buildBranch(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  // A heavy bough slung across the lane at head height, hanging from two
  // vines that climb out of view into the canopy: it reads as "overhead".
  const bough = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([new THREE.Vector3(-1.45, 1.62, 0), new THREE.Vector3(-0.5, 1.5, 0.04), new THREE.Vector3(0.5, 1.52, -0.03), new THREE.Vector3(1.45, 1.66, 0)]),
    16, 0.19, 8, false,
  );
  parts.push(paint(bough, BARK, 0.1, 1, SURF.barkX));
  for (const side of [-1, 1]) {
    const vine = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 1.3, 1.6, 0),
        new THREE.Vector3(side * 1.2, 2.6, 0.12),
        new THREE.Vector3(side * 1.38, 3.8, -0.08),
        new THREE.Vector3(side * 1.25, 5.6, 0.05),
      ]),
      14, 0.055, 5, false,
    );
    parts.push(paint(vine, '#3b3a24', 0.1, side + 3, SURF.barkY));
    const knot = jiggle(new THREE.IcosahedronGeometry(0.24, 1), 0.15, side + 11);
    knot.scale(1, 0.8, 0.9).translate(side * 1.42, 1.64, 0);
    parts.push(paint(knot, BARK_DARK, 0.1, side + 13, SURF.barkX));
  }
  // Leaf clusters hanging to head height.
  const clusters: Array<[number, number, number, number]> = [
    [-1.0, 1.34, 0.05, 0.42],
    [-0.35, 1.3, -0.05, 0.46],
    [0.35, 1.32, 0.04, 0.44],
    [1.0, 1.36, -0.04, 0.4],
    [-0.7, 1.78, 0.1, 0.38],
    [0.7, 1.8, -0.08, 0.36],
  ];
  clusters.forEach(([x, y, z, r], i) => {
    const leaf = jiggle(new THREE.IcosahedronGeometry(r, 2), 0.2, i * 3.1);
    leaf.scale(1.25, 0.78, 0.75).translate(x, y, z);
    parts.push(paint(leaf, i % 2 ? LEAF : LEAF_LIGHT, 0.12, i + 40, SURF.leaf));
  });
  // Pale hanging lichen strands: they mark the "duck here" line from afar.
  for (let i = 0; i < 11; i += 1) {
    const len = 0.3 + ((i * 7) % 5) * 0.05;
    const strand = new THREE.ConeGeometry(0.035, len, 4).rotateX(Math.PI);
    strand.translate(-1.25 + i * 0.25, 1.06 + len / 2 - 0.02, (i % 3 - 1) * 0.12);
    parts.push(paint(strand, LICHEN, 0.1, i + 60, SURF.plain));
  }
  const merged = mergeGeometries(parts);
  if (!merged) throw new Error('branch merge failed');
  return merged;
}

/** Chiselled boulder: few large facets, flat planted base, cracked top. */
function boulder(radius: number, seed: number, squash: number): THREE.BufferGeometry {
  const g = jiggle(new THREE.IcosahedronGeometry(radius, 1), 0.2, seed);
  const pos = g.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i += 1) {
    let y = pos.getY(i) * squash;
    if (y < -radius * 0.55) y = -radius * 0.55 - (y + radius * 0.55) * 0.15; // planted base
    pos.setY(i, y);
  }
  // Keep it welded: smooth normals feed the outline hull; the material's flat
  // shading still renders crisp facets.
  g.computeVertexNormals();
  return g;
}

function buildRock(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const main = boulder(1, 7.3, 0.98);
  main.scale(1.0, 1.0, 0.82).translate(0, 0.62 + 0.3, 0);
  parts.push(paint(main, STONE, 0.12, 1, SURF.stone));
  const cap = boulder(0.55, 3.9, 0.7);
  cap.rotateY(0.8).translate(0.12, 1.62, -0.05);
  parts.push(paint(cap, STONE, 0.1, 2, SURF.stone));
  const side = boulder(0.45, 2.1, 0.85);
  side.translate(-0.74, 0.3, 0.4);
  parts.push(paint(side, STONE, 0.12, 3, SURF.stone));
  const pebble = boulder(0.26, 4.4, 0.8);
  pebble.translate(0.82, 0.16, 0.5);
  parts.push(paint(pebble, STONE, 0.12, 4, SURF.stone));
  // Fern tuft at the base
  for (let i = 0; i < 6; i += 1) {
    const frond = new THREE.ConeGeometry(0.075, 0.6, 3);
    frond.translate(0, 0.3, 0).rotateZ((i - 2.5) * 0.32).translate(0.5 + i * 0.07, 0.0, 0.6);
    parts.push(paint(frond, LEAF_LIGHT, 0.15, i + 80, SURF.leaf));
  }
  const merged = mergeGeometries(parts);
  if (!merged) throw new Error('rock merge failed');
  return merged;
}
