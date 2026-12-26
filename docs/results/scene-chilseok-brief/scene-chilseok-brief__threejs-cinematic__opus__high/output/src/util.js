// Shared helpers, bridge geometry and the lovers' timeline.
// Everything animated is a pure function of loop time T (0..DURATION).

export const DURATION = 20;

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const sstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
export const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

// Deterministic PRNG (mulberry32)
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function gauss(r) {
  const u = Math.max(1e-6, r());
  const v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2831853 * v);
}

// ---- The magpie bridge (Ojakgyo): an arch spanning x in [-L, L] over the star river ----
export const BR = { L: 16, H: 3.2, W: 1.25 };
export const deckY = (x) => (Math.abs(x) >= BR.L ? 0 : BR.H * (1 - (x / BR.L) ** 2));
export const deckSlope = (x) => (Math.abs(x) >= BR.L ? 0 : (-2 * BR.H * x) / (BR.L * BR.L));
export const RIVER_Y = -7.5;

// When the bird occupying deck position x has landed (ends first, centre last).
export const BUILD = { t0: 2.6, span: 7.0 };
export const landTime = (x, jitter) =>
  BUILD.t0 + BUILD.span * Math.pow(1 - Math.min(1, Math.abs(x) / BR.L), 0.85) + jitter;

// ---- The lovers' walk: trapezoid velocity profile from the bridge ends to the centre ----
const WALK = { t0: 6.0, t1: 15.5, x0: 16.6, x1: 0.44, acc: 0.12, dec: 0.16 };
function trapezoid(u) {
  const { acc: a, dec: d } = WALK;
  const v = 1 / (1 - a / 2 - d / 2);
  if (u <= 0) return [0, 0];
  if (u >= 1) return [1, 0];
  if (u < a) return [(v * u * u) / (2 * a), (v * u) / a];
  if (u > 1 - d) return [1 - (v * (1 - u) * (1 - u)) / (2 * d), (v * (1 - u)) / d];
  return [v * (a / 2 + (u - a)), v];
}
// Returns |x| from the centre, walked distance and normalised speed (0..1+)
export function lover(T) {
  const u = (T - WALK.t0) / (WALK.t1 - WALK.t0);
  const [p, sp] = trapezoid(u);
  let ax = lerp(WALK.x0, WALK.x1, p);
  // the final small step into each other's arms
  const close = sstep(16.55, 17.45, T);
  ax -= close * 0.19;
  const dist = (WALK.x0 - WALK.x1) * p + close * 0.19;
  return { ax, dist, speed: sp * (u > 0 && u < 1 ? 1 : 0) + close * (1 - close) * 0.6, close };
}
