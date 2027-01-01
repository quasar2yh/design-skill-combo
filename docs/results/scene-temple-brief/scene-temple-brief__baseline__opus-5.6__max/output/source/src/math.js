// 난수·잡음·보간 — 브라우저와 node(빛 굽기)에서 함께 쓴다.
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const TAU = Math.PI * 2;

/** 시드 고정 난수 (mulberry32) */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const H = (x, y, z) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
/** 3차원 값 잡음 (-1..1) */
export function noise3(x, y, z) {
  const ix = Math.floor(x),
    iy = Math.floor(y),
    iz = Math.floor(z);
  let fx = x - ix,
    fy = y - iy,
    fz = z - iz;
  fx = fx * fx * (3 - 2 * fx);
  fy = fy * fy * (3 - 2 * fy);
  fz = fz * fz * (3 - 2 * fz);
  const a = H(ix, iy, iz),
    b = H(ix + 1, iy, iz),
    c = H(ix, iy + 1, iz),
    d = H(ix + 1, iy + 1, iz);
  const e = H(ix, iy, iz + 1),
    f = H(ix + 1, iy, iz + 1),
    g = H(ix, iy + 1, iz + 1),
    h = H(ix + 1, iy + 1, iz + 1);
  const p = a + (b - a) * fx,
    q = c + (d - c) * fx,
    r = e + (f - e) * fx,
    s = g + (h - g) * fx;
  const u = p + (q - p) * fy,
    v = r + (s - r) * fy;
  return (u + (v - u) * fz) * 2 - 1;
}
export function fbm3(x, y, z, o = 3) {
  let s = 0,
    a = 0.5;
  for (let i = 0; i < o; i++) {
    s += a * noise3(x, y, z);
    x = x * 2.03 + 11.3;
    y = y * 2.03 + 5.7;
    z = z * 2.03 + 3.1;
    a *= 0.5;
  }
  return s;
}
