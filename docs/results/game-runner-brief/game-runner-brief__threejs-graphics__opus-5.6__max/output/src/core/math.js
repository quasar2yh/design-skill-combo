export const TAU = Math.PI * 2;

export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const saturate = (v) => clamp(v, 0, 1);
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, v) => saturate((v - a) / (b - a));
export const smoothstep = (a, b, v) => {
  const t = invLerp(a, b, v);
  return t * t * (3 - 2 * t);
};

/** 프레임률과 무관한 지수 감쇠. lambda가 클수록 빨리 따라간다. */
export const damp = (current, target, lambda, dt) =>
  lerp(current, target, 1 - Math.exp(-lambda * dt));

/** 임계 감쇠에 가까운 스프링 한 축. state = { x, v } */
export function spring(state, target, stiffness, damping, dt) {
  state.v += ((target - state.x) * stiffness - state.v * damping) * dt;
  state.x += state.v * dt;
  return state.x;
}

/** 시드 고정 난수(mulberry32). 같은 시드는 언제나 같은 숲과 같은 코스를 만든다. */
export class Rng {
  constructor(seed = 1) {
    this.state = seed >>> 0;
  }
  next() {
    this.state = (this.state + 0x6d2b79f5) | 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  range(lo, hi) {
    return lo + (hi - lo) * this.next();
  }
  int(lo, hi) {
    return Math.floor(this.range(lo, hi + 1));
  }
  chance(p) {
    return this.next() < p;
  }
  sign() {
    return this.next() < 0.5 ? -1 : 1;
  }
  pick(list) {
    return list[Math.floor(this.next() * list.length)];
  }
  /** 가중치 표 { key: weight }에서 하나를 고른다. */
  weighted(table) {
    let total = 0;
    for (const key in table) total += table[key];
    let r = this.next() * total;
    for (const key in table) {
      r -= table[key];
      if (r <= 0) return key;
    }
    return Object.keys(table)[0];
  }
}

function hash2(ix, iy, seed) {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(seed, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const wrap = (i, period) => ((i % period) + period) % period;
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);

/** y축으로만 주기를 갖는 값 노이즈(0..1). 순환하는 지형에 쓴다. */
export function noise2(x, y, periodY, seed = 0) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = fade(x - ix);
  const fy = fade(y - iy);
  const y0 = wrap(iy, periodY);
  const y1 = wrap(iy + 1, periodY);
  return lerp(
    lerp(hash2(ix, y0, seed), hash2(ix + 1, y0, seed), fx),
    lerp(hash2(ix, y1, seed), hash2(ix + 1, y1, seed), fx),
    fy,
  );
}
