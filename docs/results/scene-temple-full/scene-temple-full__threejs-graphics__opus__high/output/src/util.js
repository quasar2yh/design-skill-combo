// 공용 수학 · 노이즈 유틸리티 (결정적: 같은 seed → 같은 결과)

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
export const smoother = (t) => {
  t = clamp(t, 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
};

export function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 격자값 테이블 (해시 대신 조회 → CPU 텍스처 생성 속도 확보)
const TBL = new Float32Array(65536);
{
  const r = rng(918273);
  for (let i = 0; i < TBL.length; i++) TBL[i] = r();
}
const lat = (x, y, s) => TBL[((x + s * 131) & 255) | (((y + s * 71) & 255) << 8)];
const lat3 = (x, y, z, s) => TBL[((x + z * 57 + s * 131) & 255) | (((y + z * 113 + s * 71) & 255) << 8)];

export function hashi(x, y, z, s) {
  let h = (s | 0) ^ 0x9e3779b9;
  h = Math.imul(h ^ (x | 0), 0x27d4eb2d); h ^= h >>> 15;
  h = Math.imul(h ^ (y | 0), 0x165667b1); h ^= h >>> 13;
  h = Math.imul(h ^ (z | 0), 0x85ebca6b); h ^= h >>> 16;
  h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const pmod = (a, p) => ((a % p) + p) % p;

// 주기적 값 노이즈 (타일링 텍스처용). 주기 px, py 는 격자 단위 정수.
export function noise2p(x, y, px, py, s) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const x0 = pmod(xi, px), x1 = pmod(xi + 1, px);
  const y0 = pmod(yi, py), y1 = pmod(yi + 1, py);
  const a = lat(x0, y0, s), b = lat(x1, y0, s), c = lat(x0, y1, s), d = lat(x1, y1, s);
  const u = fade(xf), v = fade(yf);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export function fbm2p(x, y, oct, p, s) {
  let sum = 0, amp = 0.5, f = 1, norm = 0;
  for (let o = 0; o < oct; o++) {
    sum += amp * noise2p(x * f, y * f, p * f, p * f, s + o * 17);
    norm += amp; amp *= 0.5; f *= 2;
  }
  return sum / norm;
}

export function noise3(x, y, z, s) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const u = fade(x - xi), v = fade(y - yi), w = fade(z - zi);
  const c000 = lat3(xi, yi, zi, s), c100 = lat3(xi + 1, yi, zi, s);
  const c010 = lat3(xi, yi + 1, zi, s), c110 = lat3(xi + 1, yi + 1, zi, s);
  const c001 = lat3(xi, yi, zi + 1, s), c101 = lat3(xi + 1, yi, zi + 1, s);
  const c011 = lat3(xi, yi + 1, zi + 1, s), c111 = lat3(xi + 1, yi + 1, zi + 1, s);
  const x00 = lerp(c000, c100, u), x10 = lerp(c010, c110, u);
  const x01 = lerp(c001, c101, u), x11 = lerp(c011, c111, u);
  return lerp(lerp(x00, x10, v), lerp(x01, x11, v), w);
}

export function fbm3(x, y, z, oct, s) {
  let sum = 0, amp = 0.5, f = 1, norm = 0;
  for (let o = 0; o < oct; o++) {
    sum += amp * noise3(x * f, y * f, z * f, s + o * 13);
    norm += amp; amp *= 0.5; f *= 2;
  }
  return sum / norm;
}

// 주기적 보로노이: 판석 바닥용
export function worley2p(x, y, p, s) {
  const xi = Math.floor(x), yi = Math.floor(y);
  let f1 = 1e9, f2 = 1e9, id = 0;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const cx = xi + dx, cy = yi + dy;
      const wx = pmod(cx, p), wy = pmod(cy, p);
      const fx = cx + 0.12 + 0.76 * hashi(wx, wy, 1, s);
      const fy = cy + 0.12 + 0.76 * hashi(wx, wy, 2, s);
      const d = Math.hypot(x - fx, y - fy);
      if (d < f1) { f2 = f1; f1 = d; id = wx * 131 + wy; }
      else if (d < f2) f2 = d;
    }
  }
  return [f1, f2, id];
}

// 단조 3차 보간 (Fritsch–Carlson). 키 사이에서 넘침 없이 C1 연속.
export function pchip(xs, ys) {
  const n = xs.length;
  const h = [], d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) {
    h[i] = xs[i + 1] - xs[i];
    d[i] = (ys[i + 1] - ys[i]) / h[i];
  }
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m[i] = 0;
    else {
      const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1];
      m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
    }
  }
  return (x) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const t = (x - xs[i]) / h[i], t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h[i] * m[i] +
      (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h[i] * m[i + 1];
  };
}

export function pchipVec(times, vecs) {
  const fx = pchip(times, vecs.map((v) => v.x));
  const fy = pchip(times, vecs.map((v) => v.y));
  const fz = pchip(times, vecs.map((v) => v.z));
  return (t, out) => out.set(fx(t), fy(t), fz(t));
}

export const tick = () => new Promise((r) => setTimeout(r, 0));
