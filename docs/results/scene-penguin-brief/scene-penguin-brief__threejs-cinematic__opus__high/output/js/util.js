// Small math + material helpers shared by every module.
import * as THREE from 'three';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, u) => a + (b - a) * u;
export const win = (t, a, b) => clamp((t - a) / (b - a));           // 0..1 inside [a,b]
export const smooth = (u) => u * u * (3 - 2 * u);
export const sstep = (a, b, t) => smooth(win(t, a, b));
export const easeOutCubic = (u) => 1 - Math.pow(1 - u, 3);
export const easeInQuad = (u) => u * u;
export const easeInOut = (u) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
export const easeOutBack = (u, s = 1.9) => 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2);
// damped spring that settles at 1 (overshoots) — the "boing" of every pop
export const spring = (u, k = 7, w = 18) => (u <= 0 ? 0 : 1 - Math.exp(-k * u) * Math.cos(w * u));
// 0 → 1 → 0 bump inside [a,b]
export const bump = (t, a, b) => { const u = win(t, a, b); return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0; };
// ballistic hop: height 0 at a and b, h at the middle
export const hop = (t, a, b, h) => { const u = win(t, a, b); return u > 0 && u < 1 ? 4 * h * u * (1 - u) : 0; };
// envelope that rises over [a,a+r], holds, falls over [b-r,b]
export const env = (t, a, b, r = 0.15) => Math.min(win(t, a, a + r), 1 - win(t, b - r, b));

// deterministic random
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
}
// cheap smooth value noise (2D) for terrain bumps
export function noise2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const h = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  const u = smooth(xf), v = smooth(yf);
  return lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v);
}

// ---------- toon materials with ink outlines ----------
let gradientMap = null;
function getGradient() {
  if (gradientMap) return gradientMap;
  const data = new Uint8Array([110, 110, 110, 255, 190, 190, 190, 255, 255, 255, 255, 255]);
  gradientMap = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  gradientMap.minFilter = gradientMap.magFilter = THREE.NearestFilter;
  gradientMap.needsUpdate = true;
  return gradientMap;
}
const toonCache = new Map();
export function toon(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (toonCache.has(key)) return toonCache.get(key);
  const m = new THREE.MeshToonMaterial({ color, gradientMap: getGradient(), ...opts });
  toonCache.set(key, m);
  return m;
}

export const INK = new THREE.Color('#1b2340');
const outlineMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
outlineMat.onBeforeCompile = (s) => {
  s.uniforms.uOutline = { value: 0.016 };
  s.vertexShader = s.vertexShader
    .replace('#include <common>', '#include <common>\nuniform float uOutline;')
    .replace('#include <begin_vertex>', 'vec3 transformed = position + normal * uOutline;');
};
outlineMat.customProgramCacheKey = () => 'ink-outline';

// mesh + inverted-hull outline child
export function part(geo, mat, { outline = true, shadow = true } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = shadow; m.receiveShadow = true;
  if (outline) {
    const o = new THREE.Mesh(geo, outlineMat);
    o.castShadow = false; o.receiveShadow = false;
    m.add(o);
  }
  return m;
}
// ellipsoid geometry with baked radii (keeps outlines uniform in thickness)
export function ellipsoid(rx, ry, rz, ws = 56, hs = 40) {
  const g = new THREE.SphereGeometry(1, ws, hs);
  g.scale(rx, ry, rz);            // scale() also transforms the normals correctly (no seam crack)
  return g;
}
