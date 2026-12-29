import type { Arena } from './arena.ts';

const N = 48;
const ORIGIN = -24;
const DIAG = Math.SQRT2;

/**
 * 플레이어까지의 거리장(1m 격자). 드론이 상자 뒤에 걸려 웨이브가 끝나지 않는 일을 막는다.
 * 시야가 트여 있으면 드론은 거리장을 쓰지 않고 곧장 달려간다.
 */
export class NavField {
  private readonly blocked = new Uint8Array(N * N);
  private readonly dist = new Float32Array(N * N);
  private readonly heap = new Int32Array(N * N * 4);
  private readonly heapKey = new Float32Array(N * N * 4);
  private heapSize = 0;
  private readonly arena: Arena;
  private readonly radius: number;

  constructor(arena: Arena, radius: number) {
    this.arena = arena;
    this.radius = radius;
    const limit = arena.half - 0.3 - radius * 0.6;
    for (let iz = 0; iz < N; iz += 1) {
      for (let ix = 0; ix < N; ix += 1) {
        const x = ORIGIN + ix + 0.5;
        const z = ORIGIN + iz + 0.5;
        const p = { x, z };
        const outside = Math.abs(x) > limit || Math.abs(z) > limit;
        this.blocked[iz * N + ix] = outside || arena.pushOut(p, radius) ? 1 : 0;
      }
    }
  }

  compute(tx: number, tz: number): void {
    this.dist.fill(Infinity);
    this.heapSize = 0;
    const cx = Math.floor(tx - ORIGIN);
    const cz = Math.floor(tz - ORIGIN);
    // 목표가 막힌 칸(상자에 붙어 있음)이면 주변의 열린 칸에서 시작한다
    for (let oz = -2; oz <= 2; oz += 1) {
      for (let ox = -2; ox <= 2; ox += 1) {
        const ix = cx + ox;
        const iz = cz + oz;
        if (ix < 0 || iz < 0 || ix >= N || iz >= N) continue;
        const i = iz * N + ix;
        if (this.blocked[i]) continue;
        const d = Math.hypot(ORIGIN + ix + 0.5 - tx, ORIGIN + iz + 0.5 - tz);
        if (d > 2.4) continue;
        this.dist[i] = d;
        this.push(i, d);
      }
    }
    while (this.heapSize > 0) {
      const key = this.heapKey[0];
      const i = this.pop();
      if (key > this.dist[i]) continue;
      const ix = i % N;
      const iz = (i / N) | 0;
      for (let oz = -1; oz <= 1; oz += 1) {
        for (let ox = -1; ox <= 1; ox += 1) {
          if (ox === 0 && oz === 0) continue;
          const jx = ix + ox;
          const jz = iz + oz;
          if (jx < 0 || jz < 0 || jx >= N || jz >= N) continue;
          const j = jz * N + jx;
          if (this.blocked[j]) continue;
          // 모서리를 대각선으로 스치지 않게 한다
          if (ox !== 0 && oz !== 0 && (this.blocked[iz * N + jx] || this.blocked[jz * N + ix])) continue;
          const nd = this.dist[i] + (ox !== 0 && oz !== 0 ? DIAG : 1);
          if (nd < this.dist[j] - 1e-4) {
            this.dist[j] = nd;
            this.push(j, nd);
          }
        }
      }
    }
  }

  /** (x,z)에서 목표로 가는 방향. 몇 칸 앞까지 내다보고 가장 먼 보이는 칸을 향한다 */
  direction(x: number, z: number, out: { x: number; z: number }): boolean {
    let i = this.bestNear(x, z);
    if (i < 0) return false;
    let gx = ORIGIN + (i % N) + 0.5;
    let gz = ORIGIN + ((i / N) | 0) + 0.5;
    for (let step = 0; step < 4; step += 1) {
      const n = this.lowestNeighbor(i);
      if (n < 0) break;
      const nx = ORIGIN + (n % N) + 0.5;
      const nz = ORIGIN + ((n / N) | 0) + 0.5;
      if (!this.arena.hasLineOfSight(x, z, nx, nz, this.radius * 0.9)) break;
      i = n;
      gx = nx;
      gz = nz;
    }
    const dx = gx - x;
    const dz = gz - z;
    const l = Math.hypot(dx, dz);
    if (l < 1e-3) return false;
    out.x = dx / l;
    out.z = dz / l;
    return true;
  }

  private bestNear(x: number, z: number): number {
    const cx = Math.floor(x - ORIGIN);
    const cz = Math.floor(z - ORIGIN);
    let best = -1;
    let bestScore = Infinity;
    for (let oz = -2; oz <= 2; oz += 1) {
      for (let ox = -2; ox <= 2; ox += 1) {
        const ix = cx + ox;
        const iz = cz + oz;
        if (ix < 0 || iz < 0 || ix >= N || iz >= N) continue;
        const i = iz * N + ix;
        if (this.blocked[i] || this.dist[i] === Infinity) continue;
        const px = ORIGIN + ix + 0.5;
        const pz = ORIGIN + iz + 0.5;
        const score = this.dist[i] + Math.hypot(px - x, pz - z) * 1.2;
        if (score < bestScore) {
          bestScore = score;
          best = i;
        }
      }
    }
    return best;
  }

  private lowestNeighbor(i: number): number {
    const ix = i % N;
    const iz = (i / N) | 0;
    let best = -1;
    let bd = this.dist[i];
    for (let oz = -1; oz <= 1; oz += 1) {
      for (let ox = -1; ox <= 1; ox += 1) {
        const jx = ix + ox;
        const jz = iz + oz;
        if (jx < 0 || jz < 0 || jx >= N || jz >= N) continue;
        const j = jz * N + jx;
        if (this.dist[j] < bd - 1e-4) {
          bd = this.dist[j];
          best = j;
        }
      }
    }
    return best;
  }

  private push(node: number, key: number): void {
    if (this.heapSize >= this.heap.length) return;
    let i = this.heapSize;
    this.heapSize += 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.heapKey[p] <= key) break;
      this.heapKey[i] = this.heapKey[p];
      this.heap[i] = this.heap[p];
      i = p;
    }
    this.heapKey[i] = key;
    this.heap[i] = node;
  }

  private pop(): number {
    const top = this.heap[0];
    this.heapSize -= 1;
    const key = this.heapKey[this.heapSize];
    const node = this.heap[this.heapSize];
    let i = 0;
    for (;;) {
      let c = i * 2 + 1;
      if (c >= this.heapSize) break;
      if (c + 1 < this.heapSize && this.heapKey[c + 1] < this.heapKey[c]) c += 1;
      if (this.heapKey[c] >= key) break;
      this.heapKey[i] = this.heapKey[c];
      this.heap[i] = this.heap[c];
      i = c;
    }
    this.heapKey[i] = key;
    this.heap[i] = node;
    return top;
  }
}
