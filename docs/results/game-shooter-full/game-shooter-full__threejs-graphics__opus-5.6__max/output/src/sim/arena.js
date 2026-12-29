// 경기장의 충돌·시야·길찾기. 렌더링과 무관한 순수 로직입니다. 좌표는 (x, z) 평면, 갑판 중심이 원점입니다.

import { CONFIG } from '../config.js';
import { DEG, clamp } from '../util.js';

const A = CONFIG.arena;

/** 선분(x0,z0)-(x1,z1)이 원에 처음 닿는 비율 t(0..1). 닿지 않으면 -1 */
export function segmentCircle(x0, z0, x1, z1, cx, cz, r) {
  const dx = x1 - x0;
  const dz = z1 - z0;
  const fx = x0 - cx;
  const fz = z0 - cz;
  const c = fx * fx + fz * fz - r * r;
  if (c <= 0) return 0;
  const a = dx * dx + dz * dz;
  if (a < 1e-12) return -1;
  const b = fx * dx + fz * dz;
  if (b >= 0) return -1;
  const disc = b * b - a * c;
  if (disc < 0) return -1;
  const t = (-b - Math.sqrt(disc)) / a;
  return t <= 1 ? t : -1;
}

export class Arena {
  constructor() {
    this.half = A.half;
    this.boxes = A.crates.map((crate, index) => {
      const size = A.crateSize[crate.kind];
      const yaw = crate.yaw * DEG;
      return {
        index,
        x: crate.x,
        z: crate.z,
        hx: size.w / 2,
        hz: size.d / 2,
        h: size.h,
        yaw,
        c: Math.cos(yaw),
        s: Math.sin(yaw),
      };
    });
    this.reactor = { x: 0, z: 0, r: A.reactorRadius };
    this.hit = { t: 1, nx: 0, nz: 0, box: -1 };
    this.flow = new FlowField(this);
  }

  /** 원(p.x, p.z, r)을 상자와 반응로 밖으로 밀어냅니다. 부딪혔으면 true */
  resolve(p, r) {
    let touched = false;
    for (const b of this.boxes) {
      const dx = p.x - b.x;
      const dz = p.z - b.z;
      const reach = b.hx + b.hz + r;
      if (dx * dx + dz * dz > reach * reach) continue;
      // 월드 → 상자 로컬 (three.js rotation.y와 같은 방향)
      const lx = dx * b.c - dz * b.s;
      const lz = dx * b.s + dz * b.c;
      const qx = clamp(lx, -b.hx, b.hx);
      const qz = clamp(lz, -b.hz, b.hz);
      let ox = lx - qx;
      let oz = lz - qz;
      const d2 = ox * ox + oz * oz;
      if (d2 >= r * r) continue;
      let nx = lx;
      let nz = lz;
      if (d2 > 1e-10) {
        const d = Math.sqrt(d2);
        nx = qx + (ox / d) * r;
        nz = qz + (oz / d) * r;
      } else {
        const px = b.hx - Math.abs(lx);
        const pz = b.hz - Math.abs(lz);
        if (px < pz) nx = (lx < 0 ? -1 : 1) * (b.hx + r);
        else nz = (lz < 0 ? -1 : 1) * (b.hz + r);
      }
      ox = nx - lx;
      oz = nz - lz;
      p.x += ox * b.c + oz * b.s;
      p.z += -ox * b.s + oz * b.c;
      touched = true;
    }
    const rc = this.reactor;
    const dx = p.x - rc.x;
    const dz = p.z - rc.z;
    const min = rc.r + r;
    const d2 = dx * dx + dz * dz;
    if (d2 < min * min) {
      const d = Math.sqrt(d2) || 1e-6;
      p.x = rc.x + (dx / d) * min;
      p.z = rc.z + (dz / d) * min;
      touched = true;
    }
    return touched;
  }

  /** 선분이 처음 부딪히는 지점. 결과는 this.hit에 담고, 막혔으면 true */
  raycast(x0, z0, x1, z1, pad = 0) {
    const hit = this.hit;
    hit.t = 1;
    hit.box = -1;
    let found = false;
    const dx = x1 - x0;
    const dz = z1 - z0;
    for (const b of this.boxes) {
      const ox = x0 - b.x;
      const oz = z0 - b.z;
      const lx = ox * b.c - oz * b.s;
      const lz = ox * b.s + oz * b.c;
      const vx = dx * b.c - dz * b.s;
      const vz = dx * b.s + dz * b.c;
      const ex = b.hx + pad;
      const ez = b.hz + pad;
      let t0 = 0;
      let t1 = 1;
      let axis = 0;
      let sign = 0;
      if (Math.abs(vx) < 1e-9) {
        if (Math.abs(lx) > ex) continue;
      } else {
        const inv = 1 / vx;
        let a = (-ex - lx) * inv;
        let c = (ex - lx) * inv;
        let sg = -1;
        if (a > c) {
          const tmp = a;
          a = c;
          c = tmp;
          sg = 1;
        }
        if (a > t0) {
          t0 = a;
          axis = 1;
          sign = sg;
        }
        if (c < t1) t1 = c;
        if (t0 > t1) continue;
      }
      if (Math.abs(vz) < 1e-9) {
        if (Math.abs(lz) > ez) continue;
      } else {
        const inv = 1 / vz;
        let a = (-ez - lz) * inv;
        let c = (ez - lz) * inv;
        let sg = -1;
        if (a > c) {
          const tmp = a;
          a = c;
          c = tmp;
          sg = 1;
        }
        if (a > t0) {
          t0 = a;
          axis = 2;
          sign = sg;
        }
        if (c < t1) t1 = c;
        if (t0 > t1) continue;
      }
      if (t0 < hit.t || (!found && t0 <= 1)) {
        hit.t = t0;
        hit.box = b.index;
        const nx = axis === 1 ? sign : 0;
        const nz = axis === 2 ? sign : 0;
        hit.nx = nx * b.c + nz * b.s;
        hit.nz = -nx * b.s + nz * b.c;
        found = true;
      }
    }
    const rc = this.reactor;
    const t = segmentCircle(x0, z0, x1, z1, rc.x, rc.z, rc.r + pad);
    if (t >= 0 && t < hit.t) {
      hit.t = t;
      hit.box = -2;
      const hx = x0 + dx * t - rc.x;
      const hz = z0 + dz * t - rc.z;
      const l = Math.hypot(hx, hz) || 1;
      hit.nx = hx / l;
      hit.nz = hz / l;
      found = true;
    }
    return found;
  }

  /** 점이 장애물(여유 pad 포함) 안에 있는지 */
  inside(x, z, pad = 0) {
    for (const b of this.boxes) {
      const dx = x - b.x;
      const dz = z - b.z;
      const lx = dx * b.c - dz * b.s;
      const lz = dx * b.s + dz * b.c;
      if (Math.abs(lx) < b.hx + pad && Math.abs(lz) < b.hz + pad) return true;
    }
    return Math.hypot(x - this.reactor.x, z - this.reactor.z) < this.reactor.r + pad;
  }
}

/**
 * 플레이어까지의 거리장. 직선으로 갈 수 없는 드론이 상자와 반응로를 돌아가게 합니다.
 * 1m 격자 BFS라서 갱신 비용이 거의 없습니다.
 */
class FlowField {
  constructor(arena) {
    this.arena = arena;
    this.half = 28;
    this.n = this.half * 2;
    const total = this.n * this.n;
    this.blocked = new Uint8Array(total);
    this.dist = new Int16Array(total);
    this.queue = new Int32Array(total);
    for (let j = 0; j < this.n; j++) {
      for (let i = 0; i < this.n; i++) {
        const x = i - this.half + 0.5;
        const z = j - this.half + 0.5;
        this.blocked[j * this.n + i] = arena.inside(x, z, 0.72) ? 1 : 0;
      }
    }
    this.dist.fill(-1);
  }

  cell(x, z) {
    const i = clamp(Math.floor(x + this.half), 0, this.n - 1);
    const j = clamp(Math.floor(z + this.half), 0, this.n - 1);
    return j * this.n + i;
  }

  update(px, pz) {
    const { n, blocked, dist, queue } = this;
    dist.fill(-1);
    let head = 0;
    let tail = 0;
    const start = this.cell(px, pz);
    dist[start] = 0;
    queue[tail++] = start;
    while (head < tail) {
      const c = queue[head++];
      const i = c % n;
      const j = (c / n) | 0;
      const d = dist[c] + 1;
      if (i > 0 && dist[c - 1] < 0 && !blocked[c - 1]) (dist[c - 1] = d), (queue[tail++] = c - 1);
      if (i < n - 1 && dist[c + 1] < 0 && !blocked[c + 1]) (dist[c + 1] = d), (queue[tail++] = c + 1);
      if (j > 0 && dist[c - n] < 0 && !blocked[c - n]) (dist[c - n] = d), (queue[tail++] = c - n);
      if (j < n - 1 && dist[c + n] < 0 && !blocked[c + n]) (dist[c + n] = d), (queue[tail++] = c + n);
    }
  }

  /** 거리장을 따라 몇 칸 내려가며, 직선으로 보이는 가장 먼 칸을 목표로 삼습니다. */
  steer(x, z, radius, out) {
    const { n, half, dist } = this;
    let c = this.cell(x, z);
    let bestX = x;
    let bestZ = z;
    let found = false;
    for (let step = 0; step < 9; step++) {
      let next = -1;
      let low = dist[c] < 0 ? 32767 : dist[c];
      const i = c % n;
      const j = (c / n) | 0;
      for (let dj = -1; dj <= 1; dj++) {
        for (let di = -1; di <= 1; di++) {
          if (!di && !dj) continue;
          const ni = i + di;
          const nj = j + dj;
          if (ni < 0 || nj < 0 || ni >= n || nj >= n) continue;
          const nc = nj * n + ni;
          const d = dist[nc];
          if (d < 0) continue;
          // 대각선으로 모서리를 뚫고 지나가지 않게
          if (di && dj && (dist[j * n + ni] < 0 || dist[nj * n + i] < 0)) continue;
          if (d < low) {
            low = d;
            next = nc;
          }
        }
      }
      if (next < 0) break;
      const nx = (next % n) - half + 0.5;
      const nz = ((next / n) | 0) - half + 0.5;
      if (step > 0 && this.arena.raycast(x, z, nx, nz, radius)) break;
      bestX = nx;
      bestZ = nz;
      found = true;
      c = next;
    }
    const dx = bestX - x;
    const dz = bestZ - z;
    const l = Math.hypot(dx, dz);
    if (!found || l < 1e-4) return false;
    out.x = dx / l;
    out.z = dz / l;
    return true;
  }
}
