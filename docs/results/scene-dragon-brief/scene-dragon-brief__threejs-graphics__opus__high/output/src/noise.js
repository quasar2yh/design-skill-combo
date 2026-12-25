// Deterministic noise toolkit (CPU). Every generator takes an explicit seed so
// terrain, cloud fields and particles are reproducible (?seed= in the URL).

export function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ihash(x, y, z, s) {
  let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1) ^ Math.imul(z | 0, 0x1b873593) ^ Math.imul(s | 0, 0x5bd1e995);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}
export const hash01 = (x, y, z, s) => ihash(x, y, z, s) / 4294967296;

const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a, b, t) => a + (b - a) * t;
const G3 = [
  [1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0], [1, 0, 1], [-1, 0, 1],
  [1, 0, -1], [-1, 0, -1], [0, 1, 1], [0, -1, 1], [0, 1, -1], [0, -1, -1],
];
const wrap = (i, p) => (p > 0 ? ((i % p) + p) % p : i);

function g3(ix, iy, iz, x, y, z, p, s) {
  const g = G3[ihash(wrap(ix, p), wrap(iy, p), wrap(iz, p), s) % 12];
  return g[0] * x + g[1] * y + g[2] * z;
}

// Perlin gradient noise, ~[-1,1]. period > 0 makes it tile.
export function perlin3(x, y, z, period = 0, seed = 0) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = x - ix, fy = y - iy, fz = z - iz;
  const u = fade(fx), v = fade(fy), w = fade(fz);
  const p = period, s = seed;
  const n000 = g3(ix, iy, iz, fx, fy, fz, p, s);
  const n100 = g3(ix + 1, iy, iz, fx - 1, fy, fz, p, s);
  const n010 = g3(ix, iy + 1, iz, fx, fy - 1, fz, p, s);
  const n110 = g3(ix + 1, iy + 1, iz, fx - 1, fy - 1, fz, p, s);
  const n001 = g3(ix, iy, iz + 1, fx, fy, fz - 1, p, s);
  const n101 = g3(ix + 1, iy, iz + 1, fx - 1, fy, fz - 1, p, s);
  const n011 = g3(ix, iy + 1, iz + 1, fx, fy - 1, fz - 1, p, s);
  const n111 = g3(ix + 1, iy + 1, iz + 1, fx - 1, fy - 1, fz - 1, p, s);
  return lerp(
    lerp(lerp(n000, n100, u), lerp(n010, n110, u), v),
    lerp(lerp(n001, n101, u), lerp(n011, n111, u), v),
    w,
  );
}

export function perlin2(x, y, seed = 0, period = 0) {
  return perlin3(x, y, 0.5, period, seed);
}

export function fbm2(x, y, seed = 0, oct = 5, period = 0) {
  let a = 0.5, f = 1, s = 0, n = 0;
  for (let i = 0; i < oct; i++) {
    s += a * perlin2(x * f, y * f, seed + i * 17, period ? period * f : 0);
    n += a; a *= 0.5; f *= 2;
  }
  return s / n; // ~[-0.7,0.7]
}

export function ridged3(x, y, z, seed = 0, oct = 4) {
  let a = 0.5, f = 1, s = 0, n = 0, w = 1;
  for (let i = 0; i < oct; i++) {
    let r = 1 - Math.abs(perlin3(x * f, y * f, z * f, 0, seed + i * 31));
    r *= r;
    s += a * r * w;
    w = Math.min(1, r * 1.6);
    n += a; a *= 0.5; f *= 2.03;
  }
  return s / n; // [0,1]
}

// Tileable Worley distance (inverted later). x,y,z in [0,1).
export function worley3(x, y, z, cells, seed) {
  const px = x * cells, py = y * cells, pz = z * cells;
  const ix = Math.floor(px), iy = Math.floor(py), iz = Math.floor(pz);
  let best = 1e9;
  for (let dz = -1; dz <= 1; dz++)
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const cx = ix + dx, cy = iy + dy, cz = iz + dz;
        const wx = wrap(cx, cells), wy = wrap(cy, cells), wz = wrap(cz, cells);
        const h = ihash(wx, wy, wz, seed);
        const fx = cx + (h & 1023) / 1023;
        const fy = cy + ((h >>> 10) & 1023) / 1023;
        const fz = cz + ((h >>> 20) & 1023) / 1023;
        const d = (fx - px) ** 2 + (fy - py) ** 2 + (fz - pz) ** 2;
        if (d < best) best = d;
      }
  return Math.min(1, Math.sqrt(best));
}

export const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const mix = lerp;
