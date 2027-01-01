// World constants and helpers shared by every module. Pure functions only.
export const DUR = 20;
export const B_L = 21.5, B_BASE = 3.3, B_RISE = 5.2;
export const deckY = (x) => { const k = x / B_L; return B_BASE + B_RISE * Math.max(0, 1 - k * k); };
export const deckSlope = (x) => Math.abs(x) < B_L ? -2 * B_RISE * x / (B_L * B_L) : 0;
export const riverX = (z) => { const t = Math.max(0, -z - 24); return 30 * Math.sin(t * 0.0125) * smooth(0, 190, t) - 0.035 * t; };
export const riverW = (z) => 17.5 + 0.05 * Math.max(0, -z - 30);
export const riverY = (z) => { const t = Math.max(0, -z - 85); return 0.00040 * t * t; };

export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const mix = (a, b, t) => a + (b - a) * t;
export function smooth(a, b, x) { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }
export function smoother(a, b, x) { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); }
export const lin = (a, b, x) => clamp((x - a) / (b - a));
export const easeOut = (t, p = 3) => 1 - Math.pow(1 - clamp(t), p);
export const easeIn = (t, p = 3) => Math.pow(clamp(t), p);

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
// smooth 1D noise, -1..1
const H = new Float32Array(1024); { const r = rng(77); for (let i = 0; i < 1024; i++) H[i] = r() * 2 - 1; }
export function n1(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return H[i & 1023] * (1 - u) + H[(i + 1) & 1023] * u; }
