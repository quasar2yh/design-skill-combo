/** 타일링되는 노이즈와 지형용 함수. 모델과 텍스처를 코드로 만들 때 함께 쓴다. */
import { createRng } from '../sim/rng';

const PERM = (() => {
  const rng = createRng(20240917);
  const table = new Uint8Array(512);
  const base = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [base[i], base[j]] = [base[j], base[i]];
  }
  for (let i = 0; i < 512; i += 1) table[i] = base[i & 255];
  return table;
})();

const fade = (t: number): number => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const mod = (n: number, m: number): number => ((n % m) + m) % m;

const hash2 = (x: number, y: number): number => PERM[PERM[x & 255] + (y & 255)] / 255;
const hash3 = (x: number, y: number, z: number): number => PERM[PERM[PERM[x & 255] + (y & 255)] + (z & 255)] / 255;

/** 주기가 있는 2D 값 노이즈(0~1) */
export function tileNoise(x: number, y: number, periodX: number, periodY: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const u = fade(x - xi);
  const v = fade(y - yi);
  const x0 = mod(xi, periodX);
  const x1 = mod(xi + 1, periodX);
  const y0 = mod(yi, periodY);
  const y1 = mod(yi + 1, periodY);
  return lerp(lerp(hash2(x0, y0), hash2(x1, y0), u), lerp(hash2(x0, y1), hash2(x1, y1), u), v);
}

export function tileFbm(x: number, y: number, periodX: number, periodY: number, octaves: number): number {
  let sum = 0;
  let amplitude = 0.5;
  let total = 0;
  for (let i = 0; i < octaves; i += 1) {
    const k = 1 << i;
    sum += amplitude * tileNoise(x * k + i * 17.3, y * k + i * 9.1, periodX * k, periodY * k);
    total += amplitude;
    amplitude *= 0.5;
  }
  return sum / total;
}

/** 3D 값 노이즈(-1~1). 바위·나무 표면을 밀고 당기는 데 쓴다. */
export function noise3(x: number, y: number, z: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const u = fade(x - xi);
  const v = fade(y - yi);
  const w = fade(z - zi);
  const near = lerp(
    lerp(hash3(xi, yi, zi), hash3(xi + 1, yi, zi), u),
    lerp(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), u),
    v,
  );
  const far = lerp(
    lerp(hash3(xi, yi, zi + 1), hash3(xi + 1, yi, zi + 1), u),
    lerp(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), u),
    v,
  );
  return lerp(near, far, w) * 2 - 1;
}

export function fbm3(x: number, y: number, z: number, octaves = 3): number {
  let sum = 0;
  let amplitude = 0.5;
  let frequency = 1;
  for (let i = 0; i < octaves; i += 1) {
    sum += amplitude * noise3(x * frequency + i * 11.7, y * frequency + i * 5.3, z * frequency + i * 7.9);
    amplitude *= 0.5;
    frequency *= 2.03;
  }
  return sum;
}
