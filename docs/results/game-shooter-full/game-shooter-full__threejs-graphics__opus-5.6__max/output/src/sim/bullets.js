// 탄 오브젝트 풀. 살아 있는 탄이 항상 배열 앞쪽에 모여 있어(dense) 그대로 인스턴싱에 쓸 수 있습니다.

export const BULLET = { PLAYER: 0, ORB: 1, BOLT: 2 };

const MAX_HITS = 8;

export class BulletPool {
  constructor(capacity) {
    this.capacity = capacity;
    this.n = 0;
    this.kind = new Uint8Array(capacity);
    this.x = new Float32Array(capacity);
    this.z = new Float32Array(capacity);
    this.vx = new Float32Array(capacity);
    this.vz = new Float32Array(capacity);
    this.age = new Float32Array(capacity);
    this.life = new Float32Array(capacity);
    this.radius = new Float32Array(capacity);
    this.pierce = new Uint8Array(capacity);
    this.scored = new Uint8Array(capacity); // 이 탄이 명중으로 집계되었는지
    this.hitCount = new Uint8Array(capacity);
    this.hits = new Int32Array(capacity * MAX_HITS);
  }

  clear() {
    this.n = 0;
  }

  spawn(kind, x, z, vx, vz, life, radius, pierce = 0) {
    if (this.n >= this.capacity) return -1;
    const i = this.n++;
    this.kind[i] = kind;
    this.x[i] = x;
    this.z[i] = z;
    this.vx[i] = vx;
    this.vz[i] = vz;
    this.age[i] = 0;
    this.life[i] = life;
    this.radius[i] = radius;
    this.pierce[i] = pierce;
    this.scored[i] = 0;
    this.hitCount[i] = 0;
    return i;
  }

  /** 마지막 탄을 빈자리로 옮기는 swap-remove */
  remove(i) {
    const last = --this.n;
    if (i === last) return;
    this.kind[i] = this.kind[last];
    this.x[i] = this.x[last];
    this.z[i] = this.z[last];
    this.vx[i] = this.vx[last];
    this.vz[i] = this.vz[last];
    this.age[i] = this.age[last];
    this.life[i] = this.life[last];
    this.radius[i] = this.radius[last];
    this.pierce[i] = this.pierce[last];
    this.scored[i] = this.scored[last];
    this.hitCount[i] = this.hitCount[last];
    const a = i * MAX_HITS;
    const b = last * MAX_HITS;
    for (let k = 0; k < MAX_HITS; k++) this.hits[a + k] = this.hits[b + k];
  }

  hasHit(i, id) {
    const base = i * MAX_HITS;
    const n = Math.min(this.hitCount[i], MAX_HITS);
    for (let k = 0; k < n; k++) if (this.hits[base + k] === id) return true;
    return false;
  }

  recordHit(i, id) {
    this.hits[i * MAX_HITS + (this.hitCount[i] % MAX_HITS)] = id;
    this.hitCount[i]++;
  }

  removeKind(isEnemy) {
    for (let i = this.n - 1; i >= 0; i--) if (this.kind[i] !== BULLET.PLAYER === isEnemy) this.remove(i);
  }
}
