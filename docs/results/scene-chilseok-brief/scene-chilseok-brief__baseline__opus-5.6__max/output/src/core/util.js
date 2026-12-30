// 수학 도우미 · 고정 시드 난수 · 노이즈
export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const smoother = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * t * (t * (t * 6 - 15) + 10);
};
export const easeInOut = (t) => {
  t = clamp(t);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const gauss = (x, s) => Math.exp(-(x * x) / (2 * s * s));

export function rng(seed) {
  let a = seed >>> 0;
  const f = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.range = (lo, hi) => lo + (hi - lo) * f();
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  f.gauss = () => {
    const u = Math.max(1e-6, f());
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * f());
  };
  return f;
}

const PERM = (() => {
  const r = rng(7071);
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  return Uint8Array.from([...p, ...p]);
})();

const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const g3 = (h, x, y, z) => {
  h &= 15;
  const u = h < 8 ? x : y;
  const v = h < 4 ? y : h === 12 || h === 14 ? x : z;
  return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
};

/** 펄린 노이즈. px·py·pz를 주면 그 주기로 이어지는 타일이 된다. */
export function perlin(x, y = 0, z = 0, px = 256, py = 256, pz = 256) {
  const fx = Math.floor(x), fy = Math.floor(y), fz = Math.floor(z);
  const m = (v, p) => (((v % p) + p) % p) & 255;
  const X0 = m(fx, px), X1 = m(fx + 1, px);
  const Y0 = m(fy, py), Y1 = m(fy + 1, py);
  const Z0 = m(fz, pz), Z1 = m(fz + 1, pz);
  x -= fx; y -= fy; z -= fz;
  const u = fade(x), v = fade(y), w = fade(z);
  const h = (a, b, c) => PERM[PERM[PERM[a] + b] + c];
  return lerp(
    lerp(
      lerp(g3(h(X0, Y0, Z0), x, y, z), g3(h(X1, Y0, Z0), x - 1, y, z), u),
      lerp(g3(h(X0, Y1, Z0), x, y - 1, z), g3(h(X1, Y1, Z0), x - 1, y - 1, z), u), v),
    lerp(
      lerp(g3(h(X0, Y0, Z1), x, y, z - 1), g3(h(X1, Y0, Z1), x - 1, y, z - 1), u),
      lerp(g3(h(X0, Y1, Z1), x, y - 1, z - 1), g3(h(X1, Y1, Z1), x - 1, y - 1, z - 1), u), v), w);
}

export function fbm(x, y = 0, z = 0, oct = 4) {
  let s = 0, a = 0.5, f = 1;
  for (let i = 0; i < oct; i++) {
    s += a * perlin(x * f, y * f, z * f);
    a *= 0.5; f *= 2.03;
  }
  return s;
}

export function fbmTile(x, y, period, oct = 4, seed = 0) {
  let s = 0, a = 0.5, f = 1;
  for (let i = 0; i < oct; i++) {
    const p = period * f;
    s += a * perlin(x * p, y * p, seed + i * 7.31, p, p);
    a *= 0.5; f *= 2;
  }
  return s;
}
