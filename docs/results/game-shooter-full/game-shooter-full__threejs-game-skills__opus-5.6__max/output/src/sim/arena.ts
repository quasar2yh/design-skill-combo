import { CFG, CRATES } from './config.ts';

export interface Crate {
  x: number;
  z: number;
  hw: number;
  hd: number;
  h: number;
  rot: number;
  cos: number;
  sin: number;
  style: number;
}

export interface CastHit {
  /** 선분 위 위치 0–1. 막히지 않으면 Infinity */
  t: number;
  nx: number;
  nz: number;
}

/**
 * 경기장 충돌. 모든 판정은 XZ 평면의 원과 선분으로 한다.
 * 회전 규칙은 three.js의 rotation.y와 같다: world = center + (lx·cos + lz·sin, −lx·sin + lz·cos)
 */
export class Arena {
  readonly half = CFG.arena.half;
  readonly reactorRadius = CFG.arena.reactorRadius;
  readonly crates: Crate[] = CRATES.map((c) => ({ ...c, cos: Math.cos(c.rot), sin: Math.sin(c.rot) }));

  /** 원을 장애물 밖으로 밀어낸다. 닿았으면 true */
  pushOut(p: { x: number; z: number }, r: number): boolean {
    let touched = false;
    const rr = this.reactorRadius + r;
    const d2 = p.x * p.x + p.z * p.z;
    if (d2 < rr * rr) {
      const d = Math.sqrt(d2);
      if (d > 1e-4) {
        p.x = (p.x / d) * rr;
        p.z = (p.z / d) * rr;
      } else {
        p.x = rr;
      }
      touched = true;
    }
    for (const c of this.crates) {
      const dx = p.x - c.x;
      const dz = p.z - c.z;
      let lx = dx * c.cos - dz * c.sin;
      let lz = dx * c.sin + dz * c.cos;
      const qx = Math.max(-c.hw, Math.min(c.hw, lx));
      const qz = Math.max(-c.hd, Math.min(c.hd, lz));
      const ox = lx - qx;
      const oz = lz - qz;
      const o2 = ox * ox + oz * oz;
      if (o2 >= r * r) continue;
      if (o2 > 1e-8) {
        const o = Math.sqrt(o2);
        lx = qx + (ox / o) * r;
        lz = qz + (oz / o) * r;
      } else {
        // 중심이 상자 안에 있으면 가장 가까운 면으로 뺀다
        const px = c.hw - Math.abs(lx);
        const pz = c.hd - Math.abs(lz);
        if (px < pz) lx = Math.sign(lx || 1) * (c.hw + r);
        else lz = Math.sign(lz || 1) * (c.hd + r);
      }
      p.x = c.x + lx * c.cos + lz * c.sin;
      p.z = c.z - lx * c.sin + lz * c.cos;
      touched = true;
    }
    return touched;
  }

  /** 난간 안쪽으로 가둔다. 닿았으면 true */
  clampInside(p: { x: number; z: number }, r: number): boolean {
    const m = this.half - 0.25 - r;
    const x = Math.max(-m, Math.min(m, p.x));
    const z = Math.max(-m, Math.min(m, p.z));
    const hit = x !== p.x || z !== p.z;
    p.x = x;
    p.z = z;
    return hit;
  }

  /** 굵기 r인 선분이 처음 부딪히는 곳 */
  cast(x0: number, z0: number, x1: number, z1: number, r: number, out: CastHit): CastHit {
    out.t = Infinity;
    out.nx = 0;
    out.nz = 0;
    const dx = x1 - x0;
    const dz = z1 - z0;

    // 반응로(원)
    const rr = this.reactorRadius + r;
    const a = dx * dx + dz * dz;
    if (a > 1e-10) {
      const b = x0 * dx + z0 * dz;
      const c = x0 * x0 + z0 * z0 - rr * rr;
      if (c <= 0) {
        out.t = 0;
        const l = Math.hypot(x0, z0) || 1;
        out.nx = x0 / l;
        out.nz = z0 / l;
      } else {
        const disc = b * b - a * c;
        if (disc >= 0) {
          const t = (-b - Math.sqrt(disc)) / a;
          if (t >= 0 && t <= 1) {
            out.t = t;
            out.nx = (x0 + dx * t) / rr;
            out.nz = (z0 + dz * t) / rr;
          }
        }
      }
    }

    // 상자(회전 사각형을 r만큼 부풀린 슬래브 검사)
    for (const c of this.crates) {
      const ox = x0 - c.x;
      const oz = z0 - c.z;
      const lx = ox * c.cos - oz * c.sin;
      const lz = ox * c.sin + oz * c.cos;
      const ldx = dx * c.cos - dz * c.sin;
      const ldz = dx * c.sin + dz * c.cos;
      const hw = c.hw + r;
      const hd = c.hd + r;
      let tMin = 0;
      let tMax = 1;
      let nx = 0;
      let nz = 0;
      if (Math.abs(ldx) < 1e-9) {
        if (Math.abs(lx) > hw) continue;
      } else {
        let t1 = (-hw - lx) / ldx;
        let t2 = (hw - lx) / ldx;
        let sign = -1;
        if (t1 > t2) {
          const tmp = t1;
          t1 = t2;
          t2 = tmp;
          sign = 1;
        }
        if (t1 > tMin) {
          tMin = t1;
          nx = sign;
          nz = 0;
        }
        tMax = Math.min(tMax, t2);
        if (tMin > tMax) continue;
      }
      if (Math.abs(ldz) < 1e-9) {
        if (Math.abs(lz) > hd) continue;
      } else {
        let t1 = (-hd - lz) / ldz;
        let t2 = (hd - lz) / ldz;
        let sign = -1;
        if (t1 > t2) {
          const tmp = t1;
          t1 = t2;
          t2 = tmp;
          sign = 1;
        }
        if (t1 > tMin) {
          tMin = t1;
          nx = 0;
          nz = sign;
        }
        tMax = Math.min(tMax, t2);
        if (tMin > tMax) continue;
      }
      if (tMin < out.t) {
        out.t = tMin;
        out.nx = nx * c.cos + nz * c.sin;
        out.nz = -nx * c.sin + nz * c.cos;
      }
    }
    return out;
  }

  private readonly tmp: CastHit = { t: 0, nx: 0, nz: 0 };

  hasLineOfSight(x0: number, z0: number, x1: number, z1: number, r: number): boolean {
    return this.cast(x0, z0, x1, z1, r, this.tmp).t === Infinity;
  }

  /** 난간이나 장애물까지의 거리. 저격 조준선과 보스 돌진 경로에 쓴다 */
  rayLength(x: number, z: number, dx: number, dz: number, max: number, r: number, wall = this.half): number {
    let len = max;
    const m = wall - r;
    if (dx > 1e-6) len = Math.min(len, (m - x) / dx);
    else if (dx < -1e-6) len = Math.min(len, (-m - x) / dx);
    if (dz > 1e-6) len = Math.min(len, (m - z) / dz);
    else if (dz < -1e-6) len = Math.min(len, (-m - z) / dz);
    len = Math.max(0, len);
    const hit = this.cast(x, z, x + dx * len, z + dz * len, r, this.tmp);
    return hit.t === Infinity ? len : len * hit.t;
  }
}
