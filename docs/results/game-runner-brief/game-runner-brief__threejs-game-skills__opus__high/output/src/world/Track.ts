import * as THREE from 'three';
import { FIREFLY, FOX, LANES, TRACK, tierAt } from '../game/config';
import { ObstacleKit, SHAPES, type ObstacleKind } from './ObstacleKit';
import { createGlowTexture } from './textures';

/** Lane cell: free, thorn bush, low log (jump), high trunk (slide). */
type Cell = '.' | 'T' | 'L' | 'H';
type Row = [Cell, Cell, Cell];

export type Obstacle = {
  kind: ObstacleKind;
  group: THREE.Group;
  active: boolean;
  trackPos: number;
  x: number;
  lane: number; // -1 for full width
};

export type Firefly = {
  active: boolean;
  trackPos: number;
  x: number;
  y: number;
  phase: number;
  pulled: number; // 0..1 magnet blend
};

const POOL: Record<ObstacleKind, number> = { thorn: 14, log: 10, logFull: 6, high: 6 };
const FIREFLY_POOL = 140;

/** Weighted pattern table per tier. Every row leaves at least one solution. */
const PATTERNS: Array<Array<[number, string]>> = [
  [
    [4, 'single'],
    [2, 'fullLog'],
    [1.5, 'high'],
    [1, 'logPair'],
  ],
  [
    [2, 'single'],
    [3, 'double'],
    [2, 'fullLog'],
    [2, 'high'],
    [1.5, 'logPair'],
    [1.2, 'thornLog'],
  ],
  [
    [3, 'double'],
    [2.5, 'thornLog'],
    [1.5, 'fullLog'],
    [2, 'high'],
    [1, 'logPair'],
    [1.6, 'combo'],
  ],
  [
    [3, 'double'],
    [3, 'thornLog'],
    [2, 'high'],
    [1, 'fullLog'],
    [2.6, 'combo'],
  ],
];

/**
 * Procedural track: spawns obstacle rows and firefly patterns ahead of the
 * runner in "track distance" space; world z = -(trackPos - distance).
 */
export class Track {
  readonly group = new THREE.Group();
  readonly obstacles: Obstacle[] = [];
  readonly fireflies: Firefly[] = [];
  private readonly coreMesh: THREE.InstancedMesh;
  private readonly halo: THREE.Points;
  private readonly haloPositions: Float32Array;
  private readonly haloSizes: Float32Array;
  private nextRowPos = TRACK.firstRow;
  private rowCount = 0;
  private readonly matrix = new THREE.Matrix4();
  private readonly tmpPos = new THREE.Vector3();
  private readonly tmpQuat = new THREE.Quaternion();
  private readonly tmpScale = new THREE.Vector3();

  constructor() {
    const kit = new ObstacleKit();
    for (const kind of Object.keys(POOL) as ObstacleKind[]) {
      for (let i = 0; i < POOL[kind]; i++) {
        const group = kit.create(kind);
        group.visible = false;
        this.group.add(group);
        this.obstacles.push({ kind, group, active: false, trackPos: 0, x: 0, lane: -1 });
      }
    }

    for (let i = 0; i < FIREFLY_POOL; i++) {
      this.fireflies.push({ active: false, trackPos: 0, x: 0, y: 0, phase: i * 1.37, pulled: 0 });
    }
    this.coreMesh = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.075, 8, 6),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 4.2, 1.3) }),
      FIREFLY_POOL,
    );
    this.coreMesh.frustumCulled = false;
    this.group.add(this.coreMesh);

    this.haloPositions = new Float32Array(FIREFLY_POOL * 3);
    this.haloSizes = new Float32Array(FIREFLY_POOL);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.haloPositions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(this.haloSizes, 1));
    this.halo = new THREE.Points(
      geo,
      new THREE.ShaderMaterial({
        uniforms: { uMap: { value: createGlowTexture() }, uScale: { value: 420 } },
        vertexShader: /* glsl */ `
          attribute float aSize;
          uniform float uScale;
          varying float vSize;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = min(aSize * uScale / max(0.5, -mv.z), 120.0);
            vSize = aSize;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform sampler2D uMap;
          varying float vSize;
          void main() {
            if (vSize <= 0.0) discard;
            float a = texture2D(uMap, gl_PointCoord).r;
            gl_FragColor = vec4(vec3(1.25, 1.6, 0.45) * a, a);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.halo.frustumCulled = false;
    this.group.add(this.halo);
  }

  reset(): void {
    for (const o of this.obstacles) {
      o.active = false;
      o.group.visible = false;
    }
    for (const f of this.fireflies) f.active = false;
    this.nextRowPos = TRACK.firstRow;
    this.rowCount = 0;
  }

  /** Opening reward line so the first seconds already teach "collect". */
  seedOpening(distance: number): void {
    for (let i = 0; i < 8; i++) this.spawnFirefly(distance + 16 + i * 2.6, LANES[1], FIREFLY.hoverHeight);
  }

  /** Spawn rows until the look-ahead window is full. */
  generate(distance: number, elapsed: number, speed: number, rng: () => number): void {
    while (this.nextRowPos < distance + TRACK.spawnAhead) {
      const tier = tierAt(elapsed);
      const gapTime =
        TRACK.gapTimeStart + (TRACK.gapTimeEnd - TRACK.gapTimeStart) * Math.min(1, elapsed / TRACK.gapTimeRamp);
      const baseGap = Math.max(11, speed * gapTime) * (0.88 + rng() * 0.28);
      this.rowCount += 1;

      if (this.rowCount % TRACK.breatherEvery === 0) {
        this.spawnSnake(this.nextRowPos - baseGap * 0.3, rng, speed);
        this.nextRowPos += baseGap * 1.35;
        continue;
      }

      const pattern = pick(PATTERNS[tier], rng);
      if (pattern === 'combo') {
        const first = rng() < 0.5 ? this.makeRow('fullLog', rng) : this.makeRow('high', rng);
        this.placeRow(first, this.nextRowPos, rng, speed);
        const second = this.makeRow(rng() < 0.5 ? 'double' : 'thornLog', rng);
        const comboGap = Math.max(10, speed * 0.66);
        this.placeRow(second, this.nextRowPos + comboGap, rng, speed);
        this.nextRowPos += comboGap + baseGap;
      } else {
        this.placeRow(this.makeRow(pattern, rng), this.nextRowPos, rng, speed);
        this.nextRowPos += baseGap;
      }
    }
  }

  private makeRow(pattern: string, rng: () => number): Row {
    const lane = Math.floor(rng() * 3);
    const row: Row = ['.', '.', '.'];
    switch (pattern) {
      case 'single':
        row[lane] = 'T';
        break;
      case 'double':
        row[0] = row[1] = row[2] = 'T';
        row[lane] = '.';
        break;
      case 'fullLog':
        row[0] = row[1] = row[2] = 'L';
        break;
      case 'high':
        row[0] = row[1] = row[2] = 'H';
        break;
      case 'logPair':
        row[0] = row[1] = row[2] = 'L';
        row[lane] = '.';
        break;
      case 'thornLog': {
        row[0] = row[1] = row[2] = 'T';
        row[lane] = 'L';
        // Sometimes open a third option to keep it readable at speed.
        if (rng() < 0.35) row[(lane + 1 + Math.floor(rng() * 2)) % 3] = '.';
        break;
      }
    }
    return row;
  }

  private placeRow(row: Row, pos: number, rng: () => number, speed: number): void {
    const allLog = row.every((c) => c === 'L');
    const allHigh = row.every((c) => c === 'H');
    if (allHigh) {
      this.spawnObstacle('high', pos, 0, -1);
    } else if (allLog) {
      this.spawnObstacle('logFull', pos, 0, -1);
    } else {
      row.forEach((cell, lane) => {
        if (cell === 'T') this.spawnObstacle('thorn', pos, LANES[lane] + (rng() - 0.5) * 0.12, lane);
        else if (cell === 'L') this.spawnObstacle('log', pos, LANES[lane], lane);
      });
    }

    // Firefly bait on a solvable lane
    if (rng() < 0.82) {
      const options = [0, 1, 2].filter((l) => row[l] !== 'T');
      const lane = options[Math.floor(rng() * options.length)];
      const x = LANES[lane];
      const cell = row[lane];
      if (cell === 'L') this.spawnArc(pos, x, speed);
      else if (cell === 'H') for (let i = -2; i <= 2; i++) this.spawnFirefly(pos + i * 1.6, x, 0.42);
      else for (let i = 0; i < 5; i++) this.spawnFirefly(pos - 9 + i * 2.4, x, FIREFLY.hoverHeight);
    }
  }

  /** Arc matching the jump parabola when the player jumps on time. */
  private spawnArc(pos: number, x: number, speed: number): void {
    const air = (2 * FOX.jumpVelocity) / FOX.gravity;
    for (let k = -2; k <= 2; k++) {
      const t = air / 2 + (k / 2.4) * (air / 2);
      const y = FOX.jumpVelocity * t - 0.5 * FOX.gravity * t * t;
      this.spawnFirefly(pos + (t - air / 2) * speed, x, 0.55 + Math.max(0, y));
    }
  }

  /** Breather: lane-weaving firefly snake with no obstacles. */
  private spawnSnake(start: number, rng: () => number, speed: number): void {
    let lane = Math.floor(rng() * 3);
    const spacing = Math.max(2.2, speed * 0.12);
    for (let i = 0; i < 12; i++) {
      if (i > 0 && i % 4 === 0) lane = lane === 1 ? (rng() < 0.5 ? 0 : 2) : 1;
      this.spawnFirefly(start + i * spacing, LANES[lane], FIREFLY.hoverHeight);
    }
  }

  private spawnObstacle(kind: ObstacleKind, pos: number, x: number, lane: number): void {
    const o = this.obstacles.find((item) => !item.active && item.kind === kind);
    if (!o) return;
    o.active = true;
    o.trackPos = pos;
    o.x = x;
    o.lane = lane;
    o.group.visible = true;
    o.group.position.set(x, 0, -100);
    o.group.rotation.y = kind === 'thorn' ? pos * 0.7 : 0;
    o.group.scale.set(1, 1, 1);
  }

  spawnFirefly(pos: number, x: number, y: number): void {
    const f = this.fireflies.find((item) => !item.active);
    if (!f) return;
    f.active = true;
    f.trackPos = pos;
    f.x = x;
    f.y = y;
    f.pulled = 0;
  }

  /** Position active entities for the current distance and recycle passed ones. */
  sync(distance: number, time: number): void {
    for (const o of this.obstacles) {
      if (!o.active) continue;
      const z = distance - o.trackPos;
      if (z > TRACK.despawnBehind) {
        o.active = false;
        o.group.visible = false;
        continue;
      }
      o.group.position.z = z;
    }

    for (let i = 0; i < this.fireflies.length; i++) {
      const f = this.fireflies[i];
      let size = 0;
      if (f.active) {
        const z = distance - f.trackPos;
        if (z > TRACK.despawnBehind) {
          f.active = false;
        } else {
          const bob = Math.sin(time * 3 + f.phase) * 0.08;
          const twinkle = 0.75 + 0.25 * Math.sin(time * 9 + f.phase * 3);
          this.tmpPos.set(f.x, f.y + bob, z);
          this.tmpScale.setScalar(twinkle);
          // Shrink halos right at the runner so they never hide the fox.
          const near = z > -3.5 ? 0.35 + 0.65 * Math.min(1, Math.max(0, (-z - 0.5) / 3)) : 1;
          size = 0.7 * twinkle * near;
          this.haloPositions[i * 3] = f.x;
          this.haloPositions[i * 3 + 1] = f.y + bob;
          this.haloPositions[i * 3 + 2] = z;
        }
      }
      if (!f.active) {
        this.tmpPos.set(0, -50, 0);
        this.tmpScale.setScalar(0);
        this.haloPositions[i * 3 + 1] = -50;
      }
      this.haloSizes[i] = size;
      this.matrix.compose(this.tmpPos, this.tmpQuat, this.tmpScale);
      this.coreMesh.setMatrixAt(i, this.matrix);
    }
    this.coreMesh.instanceMatrix.needsUpdate = true;
    this.halo.geometry.getAttribute('position').needsUpdate = true;
    this.halo.geometry.getAttribute('aSize').needsUpdate = true;
  }

  /** World-space z of a firefly or obstacle. */
  static zOf(distance: number, trackPos: number): number {
    return distance - trackPos;
  }

  shapeOf(o: Obstacle) {
    return SHAPES[o.kind];
  }

  /** Upcoming obstacles for diagnostics / bot playtests. */
  upcoming(distance: number, limit = 6): Array<{ kind: ObstacleKind; lane: number; ahead: number }> {
    const list: Array<{ kind: ObstacleKind; lane: number; ahead: number }> = [];
    for (const o of this.obstacles) {
      if (!o.active) continue;
      const ahead = o.trackPos - distance;
      if (ahead < -2) continue;
      list.push({ kind: o.kind, lane: o.lane, ahead });
    }
    list.sort((a, b) => a.ahead - b.ahead);
    return list.slice(0, limit);
  }

  setHaloScale(heightPx: number): void {
    (this.halo.material as THREE.ShaderMaterial).uniforms.uScale.value = heightPx * 0.78;
  }
}

function pick(table: Array<[number, string]>, rng: () => number): string {
  let total = 0;
  for (const [w] of table) total += w;
  let r = rng() * total;
  for (const [w, name] of table) {
    r -= w;
    if (r <= 0) return name;
  }
  return table[table.length - 1][1];
}
