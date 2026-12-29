/**
 * 탄 오브젝트 풀. 살아 있는 탄이 항상 앞쪽 [0, count)에 모이도록 swap-remove 한다.
 * 렌더러는 같은 배열을 그대로 읽어 인스턴스 버퍼를 채운다.
 */
export class BulletPool {
  readonly capacity: number;
  count = 0;
  readonly x: Float32Array;
  readonly z: Float32Array;
  readonly vx: Float32Array;
  readonly vz: Float32Array;
  readonly age: Float32Array;
  readonly radius: Float32Array;
  readonly kind: Uint8Array;
  readonly pierce: Uint8Array;
  readonly seed: Float32Array;
  /** 관통한 적을 다시 때리지 않도록 마지막으로 맞힌 적 id를 기억한다 */
  readonly hit0: Int32Array;
  readonly hit1: Int32Array;
  readonly hit2: Int32Array;
  /** 명중률 집계 대상인지(적이 없을 때 쏜 탄은 뺀다) / 이미 명중했는지 */
  readonly counted: Uint8Array;
  readonly scored: Uint8Array;

  constructor(capacity: number) {
    this.capacity = capacity;
    this.x = new Float32Array(capacity);
    this.z = new Float32Array(capacity);
    this.vx = new Float32Array(capacity);
    this.vz = new Float32Array(capacity);
    this.age = new Float32Array(capacity);
    this.radius = new Float32Array(capacity);
    this.kind = new Uint8Array(capacity);
    this.pierce = new Uint8Array(capacity);
    this.seed = new Float32Array(capacity);
    this.hit0 = new Int32Array(capacity);
    this.hit1 = new Int32Array(capacity);
    this.hit2 = new Int32Array(capacity);
    this.counted = new Uint8Array(capacity);
    this.scored = new Uint8Array(capacity);
  }

  spawn(x: number, z: number, vx: number, vz: number, radius: number, kind: number, seed: number): number {
    if (this.count >= this.capacity) return -1;
    const i = this.count;
    this.count += 1;
    this.x[i] = x;
    this.z[i] = z;
    this.vx[i] = vx;
    this.vz[i] = vz;
    this.age[i] = 0;
    this.radius[i] = radius;
    this.kind[i] = kind;
    this.pierce[i] = 0;
    this.seed[i] = seed;
    this.hit0[i] = -1;
    this.hit1[i] = -1;
    this.hit2[i] = -1;
    this.counted[i] = 0;
    this.scored[i] = 0;
    return i;
  }

  remove(i: number): void {
    const last = this.count - 1;
    if (i !== last) {
      this.x[i] = this.x[last];
      this.z[i] = this.z[last];
      this.vx[i] = this.vx[last];
      this.vz[i] = this.vz[last];
      this.age[i] = this.age[last];
      this.radius[i] = this.radius[last];
      this.kind[i] = this.kind[last];
      this.pierce[i] = this.pierce[last];
      this.seed[i] = this.seed[last];
      this.hit0[i] = this.hit0[last];
      this.hit1[i] = this.hit1[last];
      this.hit2[i] = this.hit2[last];
      this.counted[i] = this.counted[last];
      this.scored[i] = this.scored[last];
    }
    this.count = last;
  }

  hasHit(i: number, id: number): boolean {
    return this.hit0[i] === id || this.hit1[i] === id || this.hit2[i] === id;
  }

  recordHit(i: number, id: number): void {
    this.hit2[i] = this.hit1[i];
    this.hit1[i] = this.hit0[i];
    this.hit0[i] = id;
  }

  clear(): void {
    this.count = 0;
  }
}

/** 선분 (x0,z0)→(x1,z1)이 원 (cx,cz,r)에 처음 닿는 t. 닿지 않으면 Infinity */
export function segmentCircle(
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  cx: number,
  cz: number,
  r: number,
): number {
  const ox = x0 - cx;
  const oz = z0 - cz;
  const c = ox * ox + oz * oz - r * r;
  if (c <= 0) return 0;
  const dx = x1 - x0;
  const dz = z1 - z0;
  const a = dx * dx + dz * dz;
  if (a < 1e-10) return Infinity;
  const b = ox * dx + oz * dz;
  if (b >= 0) return Infinity;
  const disc = b * b - a * c;
  if (disc < 0) return Infinity;
  const t = (-b - Math.sqrt(disc)) / a;
  return t <= 1 ? t : Infinity;
}
