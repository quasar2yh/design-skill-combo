// The world: jungle approach, facade, torch corridor with carved reliefs, the great door,
// the round hall with oculus light shaft, altar and treasure. All shading is custom (glsl.js).
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { NT, NB, SURF_VS, SURF_FS, RELIEF_BAKE_FS, FLAME_VS, FLAME_FS, SLIT_VS, SLIT_FS, MOTE_VS, MOTE_FS } from './glsl.js';
import { Z_DOOR, HALL_Z, basePos, doorSlide, tension } from './timeline.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// deterministic random
let seed = 1337;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const rr = (a, b) => a + (b - a) * rnd();
function vnoise(x, y, z) {
  const h = (i, j, k) => { let n = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return n - Math.floor(n); };
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const l = (a, b, t) => a + (b - a) * t;
  return l(l(l(h(xi, yi, zi), h(xi + 1, yi, zi), u), l(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), u), v),
    l(l(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), u), l(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), u), v), w) * 2 - 1;
}

// ------------------------------------------------------------------------------------------ uniforms
export const U = {
  uT: { value: 0 },
  uTP: { value: Array.from({ length: NT }, () => V3(0, -100, 0)) },
  uTC: { value: Array.from({ length: NT }, () => V3(0, 0, 0)) },
  uTZ: { value: new Array(NT).fill(0) },
  uNT: { value: 0 },
  uBO: { value: Array.from({ length: NB }, () => V3()) },
  uBD: { value: Array.from({ length: NB }, () => V3(0, -1, 0)) },
  uBP: { value: Array.from({ length: NB }, () => new THREE.Vector4(1, 0, 1, 0)) },
  uBC: { value: Array.from({ length: NB }, () => V3()) },
  uBS: { value: new Array(NB).fill(0) },
  uSunDir: { value: V3(0.42, 0.8, 0.42).normalize() },
  uSunCol: { value: V3(1.0, 0.86, 0.6).multiplyScalar(3.4) },
  uAmbSky: { value: V3(0.15, 0.21, 0.14) },
  uAmbGnd: { value: V3(0.04, 0.05, 0.03) },
  uFogOut: { value: V3(0.13, 0.185, 0.13) },
  uDenOut: { value: 0.05 },
  uDenIn: { value: 0.022 },
  uScat: { value: 0.0032 },
  uCamZone: { value: 0 },
  tReliefC: { value: null },
  tReliefD: { value: null },
};

const matCache = new Map();
export function surf(kind, o = {}) {
  const key = JSON.stringify({ kind, ...o, env: undefined }) + (o.env ? 'env' : '');
  if (matCache.has(key)) return matCache.get(key);
  const defines = { KIND: kind };
  if (o.relief) defines.RELIEF = o.relief;
  if (o.mural) defines.MURAL = 1;
  const m = new THREE.ShaderMaterial({
    vertexShader: SURF_VS, fragmentShader: SURF_FS, defines,
    uniforms: {
      ...U,
      uMode: { value: o.mode ?? 0 }, uBlock: { value: o.block ? V3(...o.block) : V3(1.1, 0.5, 1.1) },
      uTint: { value: o.tint ? V3(...o.tint) : V3(1, 1, 1) }, uMossK: { value: o.moss ?? 1 },
      uRingC: { value: new THREE.Vector2(0, HALL_Z) }, uLeafX: { value: o.leafX ?? 0 },
      uEmit: { value: o.emit ? V3(...o.emit) : V3() }, uEnv: { value: o.env ?? null }, uEnvGain: { value: o.envGain ?? 1 },
    },
    side: o.side ?? THREE.FrontSide,
  });
  if (!o.noCache) matCache.set(key, m);
  return m;
}

// ------------------------------------------------------------------------------------------ helpers
const world = new THREE.Group();
function add(geo, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); world.add(m); return m; }
function box(x0, x1, y0, y1, z0, z1, mat) {
  return add(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
}
function rock(r, mat, x, y, z, sq = [1, 0.7, 1]) {
  let g = new THREE.IcosahedronGeometry(1, 2);
  g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g);
  const p = g.attributes.position; const s = rnd() * 10;
  for (let i = 0; i < p.count; i++) {
    const v = V3(p.getX(i), p.getY(i), p.getZ(i));
    const d = 1 + 0.28 * vnoise(v.x * 1.6 + s, v.y * 1.6, v.z * 1.6) + 0.1 * vnoise(v.x * 4 + s, v.y * 4, v.z * 4);
    v.multiplyScalar(d); v.x *= sq[0]; v.y *= sq[1]; v.z *= sq[2];
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  const m = add(g, mat, x, y, z); m.scale.setScalar(r); m.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
  return m;
}
function pillar(r, h, mat, x, y, z, broken = 0) {
  const g = new THREE.CylinderGeometry(r * 0.93, r, h, 22, Math.max(2, Math.round(h * 3)), false);
  const p = g.attributes.position; const s = rnd() * 10;
  for (let i = 0; i < p.count; i++) {
    let X = p.getX(i), Y = p.getY(i), Z = p.getZ(i);
    const a = Math.atan2(X, Z);
    const k = 1 + 0.035 * vnoise(Math.cos(a) * 2 + s, Y * 1.5, Math.sin(a) * 2) + 0.025 * Math.cos(a * 11) ;
    X *= k; Z *= k;
    if (broken && Y > h / 2 - 0.01) Y += -broken * (0.5 + 0.5 * vnoise(X * 4 + s, 0, Z * 4)) - broken * 0.6 * Math.max(0, Math.sin(a + s));
    p.setXYZ(i, X, Y + h / 2, Z);
  }
  g.computeVertexNormals();
  return add(g, mat, x, y, z);
}
function tube(points, radius, mat, seg = 40) {
  const c = new THREE.CatmullRomCurve3(points);
  return add(new THREE.TubeGeometry(c, seg, radius, 6, false), mat);
}

// leaves: one instanced mesh, matrices from (base, length dir, face normal hint)
const leafList = [];
function leaf(base, dir, nHint, w, l, type = 0, droop = 0.5, fold = 0.5) {
  const y = dir.clone().normalize();
  const z = nHint.clone().sub(y.clone().multiplyScalar(nHint.dot(y))).normalize();
  const x = new THREE.Vector3().crossVectors(y, z);
  const m = new THREE.Matrix4().makeBasis(x.multiplyScalar(w), y.multiplyScalar(l), z);
  m.setPosition(base);
  leafList.push({ m, seed: [rnd(), type, droop, fold] });
}

// ------------------------------------------------------------------------------------------ build
export const torches = [];   // {pos, zone, ign, col, flame}
export const dyn = {};
const beamBase = [];

export function buildWorld(scene) {
  const stone = surf(0, { mode: 1, block: [1.15, 0.52, 1.15] });
  const stoneBig = surf(0, { mode: 1, block: [1.6, 0.75, 1.6] });
  const flags = surf(0, { mode: 1, block: [0.9, 0.45, 0.9], moss: 1 });
  const rubble = surf(0, { mode: 0 });
  const relief = surf(0, { mode: 1, block: [1.8, 0.62, 1.8], relief: 1, moss: 0.8 });
  const drum = surf(0, { mode: 3 });
  const ring = surf(0, { mode: 2, side: THREE.BackSide });
  const ringMural = surf(0, { mode: 2, side: THREE.BackSide, mural: true });
  const ringFloor = surf(0, { mode: 2 });
  const iron = surf(0, { mode: 0, tint: [0.32, 0.27, 0.24], moss: 0 });
  const ground = surf(1);
  const bark = surf(2);
  const vine = surf(3);
  const root = surf(3, { tint: [1.1, 0.8, 0.7] });

  // ---- sky / canopy dome
  const sky = add(new THREE.SphereGeometry(220, 48, 24), surf(7, { side: THREE.BackSide }));
  sky.frustumCulled = false;

  // ---- jungle ground
  const gg = new THREE.PlaneGeometry(140, 70, 70, 35); gg.rotateX(-Math.PI / 2);
  { const p = gg.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) + 35;
      const far = Math.min(1, Math.max(0, (Math.hypot(x, z) - 6) / 10));
      p.setY(i, far * (0.6 * vnoise(x * 0.15, 0, z * 0.15) + 0.5) * 0.8 - 0.02 * (1 - far)); }
    gg.computeVertexNormals(); }
  add(gg, ground, 0, 0, 35);

  // ---- facade
  box(-8, -1.3, -0.3, 7, -1.4, 0, stone);
  box(1.3, 8, -0.3, 7, -1.4, 0, stone);
  box(-1.3, 1.3, 3.6, 7, -1.4, 0, stone);
  box(-1.78, -1.3, -0.3, 3.95, 0, 0.28, stoneBig);
  box(1.3, 1.78, -0.3, 3.95, 0, 0.28, stoneBig);
  box(-1.95, 1.95, 3.6, 4.35, -0.1, 0.36, stoneBig);           // lintel
  box(-8.4, 8.4, 6.55, 7.2, -1.55, 0.28, stoneBig);           // cornice
  box(-6.6, 6.6, 7.2, 9.7, -5.0, -0.5, stone);
  box(-4.6, 4.6, 9.7, 11.8, -5.0, -1.6, stone);
  box(-2.4, 2.4, 11.8, 13.0, -4.0, -2.4, stone);
  box(-14, -8, -0.3, 3.6, -1.6, -0.2, stone);                  // ruined wings
  box(8, 14, -0.3, 2.8, -1.6, -0.2, stone);
  box(-8.5, -1.9, -0.3, 0.45, 0, 0.7, stoneBig);                // plinth
  box(1.9, 8.5, -0.3, 0.45, 0, 0.7, stoneBig);
  box(-1.3, 1.3, -0.4, 0.02, -1.45, 0.05, flags);               // threshold
  // broken pillars + drums + rubble outside
  pillar(0.36, 3.5, drum, -2.65, 0, 1.75, 0);
  box(-3.1, -2.2, 3.5, 3.78, 1.3, 2.2, stoneBig);
  pillar(0.36, 1.7, drum, 2.65, 0, 1.75, 0.35);
  { const d1 = pillar(0.35, 0.62, drum, 3.7, 0.36, 3.2); d1.rotation.set(Math.PI / 2, 0, 0.6);
    const d2 = pillar(0.35, 0.62, drum, 3.0, 0.36, 4.5); d2.rotation.set(Math.PI / 2, 0.2, 1.9);
    const d3 = pillar(0.35, 0.55, drum, -3.6, 0.33, 3.9, 0.1); d3.rotation.set(Math.PI / 2, 0, -0.4); }
  for (let i = 0; i < 26; i++) {
    const side = rnd() < 0.5 ? -1 : 1; const x = side * rr(1.4, 7.5), z = rr(0.3, 5);
    rock(rr(0.12, 0.45), rubble, x, 0.05, z);
  }
  { const b = box(-0.6, 0.6, 0, 0.55, 0, 1.0, stone); b.position.set(-5.2, 0.22, 2.3); b.rotation.set(0.1, 0.5, 0.15);
    const c = box(-0.5, 0.5, 0, 0.5, 0, 0.9, stone); c.position.set(5.6, 0.2, 1.4); c.rotation.set(-0.1, -0.3, 0.2); }

  // ---- trees
  const treeAt = [[-4.4, 2.8, 0.62], [5.2, 3.9, 0.72], [-9.6, 1.4, 0.8], [10.2, 0.9, 0.85], [-7.5, 8, 0.7],
    [8.4, 7.4, 0.66], [-13, 6, 0.9], [14, 5.2, 0.9], [-3.8, 13, 0.6], [4.5, 12, 0.6], [-17, 14, 1.0], [18, 16, 1.0]];
  for (const [x, z, r] of treeAt) {
    const g = new THREE.CylinderGeometry(r * 0.75, r, 34, 16, 34, true);
    const p = g.attributes.position; const s = rnd() * 9;
    for (let i = 0; i < p.count; i++) {
      let X = p.getX(i), Y = p.getY(i) + 17, Z = p.getZ(i); const a = Math.atan2(X, Z);
      const k = 1 + 1.5 * Math.exp(-Y * 1.8) * (0.45 + 0.55 * Math.max(0, Math.sin(a * 5 + s))) + 0.06 * vnoise(X * 2, Y * 0.5 + s, Z * 2);
      p.setXYZ(i, X * k + 0.25 * Math.sin(Y * 0.15 + s), Y - 0.25, Z * k);
    }
    g.computeVertexNormals();
    add(g, bark, x, 0, z);
  }

  // ---- vines and roots
  for (let i = 0; i < 16; i++) {
    let x = rr(-3.4, 3.4); const bottom = Math.abs(x) < 0.55 ? rr(2.6, 3.4) : rr(0.6, 3.2);
    const z0 = rr(0.3, 0.45), sway = rr(-0.2, 0.2);
    const pts = []; for (let k = 0; k <= 6; k++) { const t = k / 6; pts.push(V3(x + sway * Math.sin(t * 3), 6.9 - (6.9 - bottom) * t, z0 + 0.18 * Math.sin(t * Math.PI) + (i % 3) * 0.08)); }
    tube(pts, rr(0.01, 0.028), vine, 24);
    for (let k = 0; k < 9; k++) { const t = rnd(); const pp = new THREE.CatmullRomCurve3(pts).getPoint(t);
      leaf(pp, V3(rr(-1, 1), rr(-1.2, 0.2), rr(0.2, 1)), V3(rr(-0.3, 0.3), 0.4, 1), rr(0.12, 0.2), rr(0.18, 0.3), 0, 0.3, 0.5); }
  }
  for (let i = 0; i < 9; i++) { // roots creeping down the facade
    const x0 = rr(-7, 7); if (Math.abs(x0) < 2.2) continue;
    const pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push(V3(x0 + 0.6 * Math.sin(t * 5 + i), 7.2 - 7.3 * t, 0.08 + 0.05 * Math.sin(t * 9))); }
    tube(pts, rr(0.03, 0.07), root, 40);
    for (let k = 0; k < 10; k++) { const pp = new THREE.CatmullRomCurve3(pts).getPoint(rnd());
      leaf(pp.add(V3(0, 0, 0.05)), V3(rr(-1, 1), rr(-0.5, 0.5), 0.3), V3(0, 0.2, 1), rr(0.12, 0.22), rr(0.2, 0.34), 0, 0.2, 0.4); }
  }
  for (let i = 0; i < 4; i++) { // lianas across the frame
    const x = [-1.6, 1.9, -2.6, 2.8][i], z = [3.4, 2.6, 4.8, 5.2][i];
    tube([V3(x + 0.8, 12, z + 1), V3(x + 0.3, 6, z + 0.4), V3(x, 2.5, z), V3(x - 0.2, 0, z - 0.2)], rr(0.03, 0.05), vine, 30);
  }

  // ---- leaves: near-lens foreground. The take starts inside the foliage; leaves slide past the lens
  // in the first ~2 s, then the clearing in front of the portal opens up.
  const nearT = [0.0, 0.25, 0.5, 0.75, 1.0, 1.3, 1.6, 1.95, 2.5, 3.1];
  nearT.forEach((t, k) => {
    const p = basePos(Math.min(4.3, t + 0.4));
    const side = k % 2 === 0 ? 1 : -1; const up = [0.3, -0.4, 0.65, -0.15, 0.1, -0.55, 0.45, -0.3, 0.2, -0.45][k];
    const reach = k < 8 ? rr(0.3, 0.5) : rr(0.6, 0.8);
    const base = V3(p.x + side * (reach + 1.1), p.y + up, p.z - 0.1);
    const tip = V3(p.x + side * reach, p.y + up * 0.7 + rr(-0.15, 0.1), p.z + rr(-0.15, 0.1));
    leaf(base, tip.clone().sub(base), V3(0, 0.35, 1), rr(0.5, 0.68), base.distanceTo(tip) * 1.1, 0, 0.35, 0.7);
  });
  for (let k = 0; k < 4; k++) { // overhead drooping leaves
    const p = basePos(0.15 + k * 0.45);
    const base = V3(p.x + rr(-0.7, 0.7), p.y + rr(1.2, 1.5), p.z + rr(-0.5, -0.2));
    leaf(base, V3(rr(-0.4, 0.4), -1, rr(0.1, 0.5)), V3(0, 0.2, 1), rr(0.45, 0.6), rr(0.9, 1.2), 0, 0.6, 0.6);
  }
  // undergrowth
  for (let i = 0; i < 300; i++) {
    const x = rr(-13, 13), z = rr(0.5, 16);
    if (Math.abs(x) < 1.3 && z < 7) continue;
    if (Math.abs(x) < 2.6 && z < 2.6) continue;
    const a = rnd() * Math.PI * 2; const dir = V3(Math.cos(a), rr(0.6, 1.6), Math.sin(a));
    const big = rnd() < 0.35;
    leaf(V3(x, 0, z), dir, V3(0, 1, 0.3), big ? rr(0.45, 0.7) : rr(0.25, 0.45), big ? rr(1.0, 1.8) : rr(0.5, 1.0), 0, rr(0.3, 0.9), rnd());
  }
  for (let i = 0; i < 220; i++) { // ferns
    const x = rr(-12, 12), z = rr(0.2, 14);
    if (Math.abs(x) < 1.0 && z < 6.5) continue;
    if (Math.abs(x) < 2.0 && z < 1.6) continue;
    for (let f = 0; f < 5; f++) { const a = f / 5 * Math.PI * 2 + rnd();
      leaf(V3(x, 0, z), V3(Math.cos(a), rr(0.5, 1.0), Math.sin(a)), V3(0, 1, 0), rr(0.22, 0.3), rr(0.5, 0.9), 1, 0.7, 0.2); }
  }
  for (let i = 0; i < 120; i++) { // hanging canopy leaves in the upper frame
    const x = rr(-9, 9), z = rr(-0.5, 9), y = rr(4.5, 9);
    if (Math.abs(x) < 2.2 && y < 6.5) continue;
    leaf(V3(x, y, z), V3(rr(-1, 1), rr(-1.4, -0.3), rr(-1, 1)), V3(0, -1, 0.2), rr(0.4, 0.7), rr(0.9, 1.6), 0, 0.5, 0.6);
  }
  for (let i = 0; i < 30; i++) { // leaves creeping into the entrance
    const side = rnd() < 0.5 ? -1 : 1;
    leaf(V3(side * rr(1.0, 1.5), rr(0, 0.3), rr(-2.4, 0.4)), V3(-side * rr(0.2, 0.8), rr(0.3, 0.9), rr(-0.3, 0.3)), V3(0, 1, 0), rr(0.2, 0.35), rr(0.4, 0.8), 0, 0.5, 0.5);
  }

  // ---- corridor
  box(-1.6, 1.6, -0.4, 0, Z_DOOR - 0.05, -1.4, flags);
  box(-2.3, -1.6, -0.3, 2.7, Z_DOOR - 0.8, -1.4, relief);
  box(1.6, 2.3, -0.3, 2.7, Z_DOOR - 0.8, -1.4, relief);
  const corb = [[1.3, 2.7, 3.2], [1.0, 3.2, 3.7], [0.7, 3.7, 4.2]];
  for (const [x, y0, y1] of corb) { box(-2.3, -x, y0, y1, Z_DOOR - 0.8, -1.4, stone); box(x, 2.3, y0, y1, Z_DOOR - 0.8, -1.4, stone); }
  box(-2.3, 2.3, 4.2, 4.8, Z_DOOR - 0.8, -1.4, stone);
  box(-2.3, 2.3, 4.2, 7.2, -1.6, -1.2, stone);
  // rubble and roots inside
  rock(0.22, rubble, 1.25, 0.08, -3.2); rock(0.15, rubble, -1.3, 0.05, -5.0); rock(0.3, rubble, 1.2, 0.1, -9.4);
  rock(0.18, rubble, -1.2, 0.06, -12.2); rock(0.12, rubble, 0.9, 0.04, -7.1);
  { const b = box(-0.4, 0.4, 0, 0.45, -0.5, 0.5, stone); b.position.set(-1.05, 0.2, -10.6); b.rotation.set(0.05, 0.35, 0.1); }
  for (let i = 0; i < 7; i++) {
    const x = rr(-0.9, 0.9) + (i % 2 ? 0.4 : -0.4), z = rr(-1.6, -5.5);
    const end = rr(2.6, 3.4);
    tube([V3(x, 4.25, z), V3(x + 0.1, 3.6, z + 0.15), V3(x - 0.05, end, z + 0.05)], rr(0.012, 0.03), root, 12);
  }
  for (let i = 0; i < 6; i++) { // roots along wall base
    const side = i % 2 ? 1 : -1; const z0 = -1.6 - i * 0.9;
    tube([V3(side * 1.58, 2.6, z0), V3(side * 1.55, 1.5, z0 - 0.4), V3(side * 1.5, 0.4, z0 - 0.3), V3(side * 1.3, 0.02, z0 - 0.7)], rr(0.02, 0.04), root, 20);
  }

  // ---- end wall, door frame, door
  box(-1.6, -1.3, -0.3, 4.2, Z_DOOR - 0.92, Z_DOOR, stoneBig);
  box(1.3, 1.6, -0.3, 4.2, Z_DOOR - 0.92, Z_DOOR, stoneBig);
  box(-1.6, 1.6, 3.5, 4.2, Z_DOOR - 0.92, Z_DOOR, stoneBig);
  box(-1.6, 1.6, 3.5, 3.95, Z_DOOR, Z_DOOR + 0.16, stoneBig);
  box(-1.6, -1.33, -0.3, 3.5, Z_DOOR, Z_DOOR + 0.1, stoneBig);
  box(1.33, 1.6, -0.3, 3.5, Z_DOOR, Z_DOOR + 0.1, stoneBig);
  box(-1.3, 1.3, -0.4, 0, -16.35, Z_DOOR - 0.05, flags);
  const leafGeo = new THREE.BoxGeometry(1.3, 3.5, 0.4); leafGeo.translate(0, 1.75, 0);
  const doorL = add(leafGeo, surf(0, { mode: 1, block: [3, 0.9, 3], relief: 2, leafX: -0.65, moss: 0.3, noCache: true }), -0.65, 0, Z_DOOR - 0.27);
  const doorR = add(leafGeo, surf(0, { mode: 1, block: [3, 0.9, 3], relief: 2, leafX: 0.65, moss: 0.3, noCache: true }), 0.65, 0, Z_DOOR - 0.27);
  const slitMat = new THREE.ShaderMaterial({ vertexShader: SLIT_VS, fragmentShader: SLIT_FS, uniforms: { uT: U.uT, uI: { value: 0 } },
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
  const slit = add(new THREE.PlaneGeometry(1, 3.5), slitMat, 0, 1.75, Z_DOOR - 0.3);
  dyn.doorL = doorL; dyn.doorR = doorR; dyn.slit = slit;

  // ---- round hall
  const HZ = HALL_Z;
  const floorG = new THREE.CircleGeometry(6.5, 72); floorG.rotateX(-Math.PI / 2);
  add(floorG, ringFloor, 0, -3, HZ);
  add(new THREE.CylinderGeometry(6.5, 6.5, 3.0, 96, 6, true), ringMural, 0, -1.5, HZ);
  { const g = new THREE.RingGeometry(5.0, 6.5, 96, 2); g.rotateX(-Math.PI / 2); add(g, ringFloor, 0, 0, HZ);
    const g2 = new THREE.RingGeometry(5.0, 6.5, 96, 2); g2.rotateX(Math.PI / 2); add(g2, ringFloor, 0, -0.42, HZ);
    add(new THREE.CylinderGeometry(5.0, 5.0, 0.42, 96, 1, true), ring, 0, -0.21, HZ); }
  const gapA = Math.asin(1.3 / 6.5);
  add(new THREE.CylinderGeometry(6.5, 6.5, 4.05, 96, 7, true, gapA, Math.PI * 2 - 2 * gapA), ring, 0, 2.0, HZ);
  add(new THREE.CylinderGeometry(6.5, 6.5, 0.6, 24, 1, true, -gapA - 0.01, 2 * gapA + 0.02), ring, 0, 3.75, HZ);
  const ocA = Math.asin(1.0 / 6.5);
  add(new THREE.SphereGeometry(6.5, 96, 40, 0, Math.PI * 2, ocA, Math.PI / 2 - ocA), ring, 0, 4.0, HZ);
  add(new THREE.CylinderGeometry(1.0, 1.0, 1.0, 40, 1, true), ring, 0, 10.85, HZ);
  { const g = new THREE.CircleGeometry(1.3, 40); g.rotateX(Math.PI / 2);
    add(g, surf(8, { emit: [4.2, 4.7, 5.3] }), 0, 11.35, HZ); }
  // stairs from the gallery down to the hall floor
  for (let k = 0; k < 7; k++) {
    const top = -0.375 * (k + 1); const rOut = 5.0 - 0.32 * k, rIn = 5.0 - 0.32 * (k + 1);
    box(-1.25, 1.25, -3.0, top, HZ + rIn, HZ + rOut, flags);
  }
  // pillars under the gallery (some broken)
  const pAng = [35, 62, 118, 145, 180, -145, -118, -62, -35];
  pAng.forEach((a, i) => {
    const r = 4.85, x = r * Math.sin(a * Math.PI / 180), z = HZ + r * Math.cos(a * Math.PI / 180);
    if (i === 6) { pillar(0.38, 1.3, drum, x, -3, z, 0.3); const d = pillar(0.37, 0.62, drum, x - 0.9, -2.64, z + 0.6); d.rotation.set(Math.PI / 2, 0, 0.8); return; }
    pillar(0.38, 2.58, drum, x, -3, z);
    box(x - 0.48, x + 0.48, -0.5, -0.42, z - 0.48, z + 0.48, stoneBig);
  });
  // gallery columns
  [[100, 3.6, 0], [140, 2.1, 0.4], [-140, 3.6, 0], [-100, 1.2, 0.3], [165, 3.6, 0], [-165, 2.6, 0.3]].forEach(([a, h, b]) => {
    const r = 6.0; pillar(0.34, h, drum, r * Math.sin(a * Math.PI / 180), 0, HZ + r * Math.cos(a * Math.PI / 180), b);
  });
  { const d = pillar(0.33, 0.6, drum, 4.0, 0.33, HZ - 4.6); d.rotation.set(Math.PI / 2, 0, 1.2); }
  { // fallen column on the hall floor
    for (let k = 0; k < 3; k++) { const d = pillar(0.37, 0.6, drum, -1.6 - k * 0.66 * 0.8, -2.64, HZ - 2.8 - k * 0.66 * 0.6);
      d.rotation.set(Math.PI / 2, 0, -0.93 + k * 0.08); }
  }
  for (let i = 0; i < 18; i++) { const a = rnd() * Math.PI * 2, r = rr(2.0, 4.6); rock(rr(0.08, 0.3), rubble, r * Math.sin(a), -2.95, HZ + r * Math.cos(a)); }
  // altar
  const altar = surf(0, { mode: 1, block: [1.6, 0.75, 1.6], tint: [0.5, 0.46, 0.44], moss: 0.5 });
  box(-1.2, 1.2, -3.0, -2.6, HZ - 1.2, HZ + 1.2, altar);
  box(-0.82, 0.82, -2.6, -2.1, HZ - 0.82, HZ + 0.82, altar);
  box(-0.56, 0.56, -2.1, -1.8, HZ - 0.56, HZ + 0.56, altar);
  // hanging roots from the oculus
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + rnd() * 0.4; const x = Math.sin(a) * 1.0, z = HZ + Math.cos(a) * 1.0;
    const end = rr(6.0, 8.6);
    tube([V3(x, 10.4, z), V3(x * 0.95, 9.4, z + 0.05), V3(x * 0.9 + 0.05, end, z)], rr(0.012, 0.03), root, 12); }
  for (let i = 0; i < 8; i++) { const a = rr(-2.6, 2.6) + Math.PI; const x = Math.sin(a) * 6.35, z = HZ + Math.cos(a) * 6.35;
    tube([V3(x, 6.5, z), V3(x * 0.99, 3.0, z * 1.0), V3(x * 0.98, rr(-2.5, 1.0), z)], rr(0.02, 0.045), root, 20); }

  // ---- torches
  const flameMat = (s) => new THREE.ShaderMaterial({ vertexShader: FLAME_VS, fragmentShader: FLAME_FS,
    uniforms: { uT: U.uT, uI: { value: 0 }, uSeed: { value: s }, uSize: { value: new THREE.Vector2(0.2, 0.42) } },
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
  const flameGeo = new THREE.PlaneGeometry(1, 1);
  const bowlGeo = new THREE.CylinderGeometry(0.11, 0.06, 0.14, 14);
  const addTorch = (pos, outward, zone, ign) => {
    const holder = pos.clone().add(outward.clone().multiplyScalar(-0.03));
    add(bowlGeo, iron, holder.x, holder.y - 0.06, holder.z);
    const arm = holder.clone().add(outward.clone().multiplyScalar(-0.12));
    const a = add(new THREE.BoxGeometry(0.05, 0.05, 0.24), iron, arm.x, holder.y - 0.12, arm.z);
    a.lookAt(V3(holder.x + outward.x * 10, holder.y - 0.12, holder.z + outward.z * 10));
    const f = add(flameGeo, flameMat(rnd()), pos.x, pos.y, pos.z); f.frustumCulled = false;
    torches.push({ pos: pos.clone().add(V3(0, 0.12, 0)), zone, ign, col: V3(1.0, 0.50, 0.19), I: 4.1, flame: f });
  };
  // one torch per cue, alternating walls (zig-zag), 0.5 s apart, running ahead of the camera
  for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1; addTorch(V3(s * 1.4, 2.0, -2.0 - 1.8 * i), V3(-s, 0, 0), 0, 4.0 + 0.5 * i); }
  // the door's own pair, right beside the door plane: flares up on the first frame of the dolly zoom (8 s)
  for (const s of [-1, 1]) addTorch(V3(s * 1.45, 2.3, Z_DOOR + 0.22), V3(-s, 0, 0), 0, 8.0);
  [[30, 12.95], [75, 13.2], [120, 13.45], [165, 13.7]].forEach(([a, t]) => {
    for (const s of [-1, 1]) { const ar = s * a * Math.PI / 180; const r = 6.12;
      addTorch(V3(r * Math.sin(ar), 1.9, HZ + r * Math.cos(ar)), V3(-Math.sin(ar), 0, -Math.cos(ar)), 1, t); } });
  [[72, 14.05], [108, 14.25], [40, 13.9], [-40, 13.9], [150, 14.45], [-150, 14.45]].forEach(([a, t]) => { const ar = a * Math.PI / 180; const r = 6.12;
    addTorch(V3(r * Math.sin(ar), -1.15, HZ + r * Math.cos(ar)), V3(-Math.sin(ar), 0, -Math.cos(ar)), 1, t); });
  torches.forEach(t => { t.flame.material.uniforms.uSize.value.set(0.2, 0.42); });
  torches.forEach(t => { if (t.zone === 1) t.I = 3.9; if (t.ign === 8.0) t.I = 2.0; });
  // extra lights: door spill (both zones), treasure bounce
  dyn.doorLights = [torches.length, torches.length + 1];
  torches.push({ pos: V3(0, 2.1, Z_DOOR - 0.14), zone: 0, ign: 99, col: V3(0.75, 0.88, 1.0), I: 0, special: 'door' });
  torches.push({ pos: V3(0, 0.9, Z_DOOR - 0.14), zone: 0, ign: 99, col: V3(0.75, 0.88, 1.0), I: 0, special: 'door' });
  torches.push({ pos: V3(0, -1.3, HZ), zone: 1, ign: 99, col: V3(1.0, 0.70, 0.32), I: 0, special: 'gold' });

  // ---- beams: jungle sun shafts + oculus shaft
  const S = U.uSunDir.value;
  [[-2.9, 1.6, 0.5], [2.5, 1.1, 0.36], [-1.9, 4.4, 0.3], [3.4, 5.2, 0.5]].forEach(([x, z, r], i) => {
    U.uBO.value[i].set(x, 0, z); U.uBD.value[i].copy(S).negate(); U.uBP.value[i].set(r, -0.2, 14, 0);
    U.uBC.value[i].set(1.0, 0.92, 0.72).multiplyScalar(7.0); U.uBS.value[i] = 0.13;
  });
  const ocO = V3(-0.35, 11.2, HZ + 0.2), ocT = V3(0, -1.8, HZ);
  U.uBO.value[4].copy(ocO); U.uBD.value[4].copy(ocT.clone().sub(ocO).normalize()); U.uBP.value[4].set(0.92, -3.2, 11.2, 1);
  U.uBC.value[4].set(0.84, 0.93, 1.06).multiplyScalar(3.4); U.uBS.value[4] = 0.12;

  for (let b = 0; b < NB; b++) beamBase[b] = U.uBC.value[b].clone();

  // ---- leaves instanced
  const lg = new THREE.PlaneGeometry(1, 1, 4, 8);
  const leaves = new THREE.InstancedMesh(lg, surf(4, { side: THREE.DoubleSide }), leafList.length);
  const seeds = new Float32Array(leafList.length * 4);
  leafList.forEach((l, i) => { leaves.setMatrixAt(i, l.m); seeds.set(l.seed, i * 4); });
  lg.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 4));
  leaves.frustumCulled = false;
  world.add(leaves);

  // ---- motes
  const MN = 3400; const mp = new Float32Array(MN * 3), ms = new Float32Array(MN * 4);
  for (let i = 0; i < MN; i++) {
    let x, y, z, g;
    if (i < 700) { g = 0; x = rr(-4, 4); y = rr(0.2, 4.5); z = rr(-0.5, 8); }
    else if (i < 1500) { g = 1; x = rr(-1.5, 1.5); y = rr(0.1, 4.0); z = rr(-15, -1.4); }
    else if (i < 3000) { g = 2; const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 1.5; y = rr(-3, 10.5);
      const t = (11.2 - y) / (11.2 + 1.8); x = -0.35 * (1 - t) + Math.cos(a) * r; z = HZ + 0.2 * (1 - t) + Math.sin(a) * r; }
    else { g = 3; x = rr(-1.3, 1.3); y = rr(3.3, 3.5); z = rr(Z_DOOR + 0.05, Z_DOOR + 0.35); }
    mp.set([x, y, z], i * 3); ms.set([rnd(), rnd(), rnd(), g], i * 4);
  }
  const mg = new THREE.BufferGeometry();
  mg.setAttribute('position', new THREE.BufferAttribute(mp, 3)); mg.setAttribute('aSeed', new THREE.BufferAttribute(ms, 4));
  const moteMat = new THREE.ShaderMaterial({ vertexShader: MOTE_VS, fragmentShader: MOTE_FS,
    uniforms: { ...U, uDofK: { value: 1 }, uFocusD: { value: 0.2 }, uMaxR: { value: 20 }, uPxScale: { value: 1000 } },
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
  const motes = new THREE.Points(mg, moteMat); motes.frustumCulled = false;
  world.add(motes);
  dyn.motes = motes;

  scene.add(world);
  return world;
}

// ---- bake relief carvings to height textures (cheap lookups for normals and self-shadows)
export function bakeRelief(renderer) {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); const sc = new THREE.Scene(); sc.add(quad);
  const mk = (rel, w, h) => {
    const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
    quad.material = new THREE.ShaderMaterial({ defines: { RELIEF: rel }, fragmentShader: RELIEF_BAKE_FS,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }' });
    renderer.setRenderTarget(rt); renderer.render(sc, cam); renderer.setRenderTarget(null);
    return rt.texture;
  };
  U.tReliefC.value = mk(1, 1536, 512);
  U.tReliefD.value = mk(2, 512, 688);
}

// ---- treasure (separate so the env capture can hide it)
export function buildTreasure(scene, envTex) {
  const g = new THREE.Group();
  const gold = surf(5, { env: envTex, envGain: 1.6, tint: [1, 1, 1] });
  const goldDeep = surf(5, { env: envTex, envGain: 1.4, tint: [0.92, 0.82, 0.7] });
  const prof = [[0, 0], [0.125, 0], [0.13, 0.012], [0.118, 0.026], [0.07, 0.045], [0.036, 0.07], [0.03, 0.12], [0.05, 0.135],
    [0.052, 0.148], [0.032, 0.162], [0.027, 0.22], [0.045, 0.245], [0.1, 0.285], [0.135, 0.33], [0.152, 0.39], [0.158, 0.425],
    [0.162, 0.432], [0.152, 0.436], [0.146, 0.42]].map(([r, y]) => new THREE.Vector2(r, y));
  const cup = new THREE.Mesh(new THREE.LatheGeometry(prof, 96), gold);
  cup.position.set(0, -1.8, HALL_Z); g.add(cup);
  const inner = new THREE.Mesh(new THREE.CircleGeometry(0.145, 48).rotateX(-Math.PI / 2), goldDeep);
  inner.position.set(0, -1.8 + 0.40, HALL_Z); g.add(inner);
  // coins
  const cg = new THREE.CylinderGeometry(0.02, 0.02, 0.004, 16);
  const NC = 220; const coins = new THREE.InstancedMesh(cg, goldDeep, NC);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < NC; i++) {
    const a = rnd() * 6.283, r = 0.17 + Math.pow(rnd(), 1.4) * 0.36;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.abs(x) > 0.54 || Math.abs(z) > 0.54) { i--; continue; }
    const pile = Math.max(0, 0.06 * (1 - r / 0.4)) * rnd();
    e.set(rr(-0.5, 0.5), rnd() * 6, rr(-0.5, 0.5)); q.setFromEuler(e);
    m.compose(V3(x, -1.8 + 0.002 + pile, HALL_Z + z), q, V3(1, 1, 1)); coins.setMatrixAt(i, m);
  }
  g.add(coins);
  // gems on the cup band and loose
  const gem = new THREE.OctahedronGeometry(0.017, 0);
  const red = new THREE.InstancedMesh(gem, surf(6, { env: envTex, tint: [1.0, 0.08, 0.05], envGain: 1 }), 10);
  const grn = new THREE.InstancedMesh(gem, surf(6, { env: envTex, tint: [0.05, 0.9, 0.35], envGain: 1 }), 6);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; const r = 0.137 + (i % 2) * 0.0;
    m.compose(V3(Math.sin(a) * 0.138, -1.8 + 0.345, HALL_Z + Math.cos(a) * 0.138), q.setFromEuler(e.set(0, a, 0)), V3(1, 1.3, 0.6)); red.setMatrixAt(i, m); }
  for (let i = 0; i < 6; i++) { const a = rnd() * 6.283, r = rr(0.2, 0.42);
    m.compose(V3(Math.cos(a) * r, -1.8 + 0.012, HALL_Z + Math.sin(a) * r), q.setFromEuler(e.set(rnd(), rnd(), rnd())), V3(1.2, 1.2, 1.2)); grn.setMatrixAt(i, m); }
  g.add(red, grn);
  scene.add(g);
  return g;
}

// ------------------------------------------------------------------------------------------ per-frame
function flick(t, i, amp) {
  return 1 + amp * (0.55 * Math.sin(t * 9.7 + i * 1.37) * Math.sin(t * 3.1 + i * 0.7) + 0.3 * Math.sin(t * 23.3 + i * 2.9) + 0.15 * Math.sin(t * 41 + i * 5.1));
}
export function updateWorld(T, camPos) {
  U.uT.value = T;
  U.uCamZone.value = camPos.z < -15.65 ? 1 : 0;
  const ten = tension(T);
  const gust = 1 - 0.22 * ten * (Math.exp(-Math.pow((T - 10.2) / 0.18, 2)) + Math.exp(-Math.pow((T - 11.25) / 0.2, 2)));
  const open = ss(12.0, 13.3, T), crack = ss(11.45, 11.9, T);
  let n = 0;
  torches.forEach((tc, i) => {
    let I = 0;
    if (tc.special === 'door') I = 1.2 * crack * (1 - 0.6 * open);
    else if (tc.special === 'gold') I = 0.5 * ss(14.5, 17.5, T) + 9 * Math.pow(ss(19.4, 20, T), 2);
    else if (T >= tc.ign) {
      const dt = T - tc.ign;
      const e = ss(0, 0.2, dt);
      const flare = 1.3 * Math.exp(-dt * 5.0) * e;
      const amp = 0.13 + 0.22 * ten;
      I = tc.I * (e * flick(T, i, amp) * (tc.zone === 0 ? gust : 1) + flare);
      tc.flame.material.uniforms.uI.value = I / tc.I * 1.0;
      const sc = (0.25 + 0.75 * e) * (1 + 0.35 * flare);
      tc.flame.material.uniforms.uSize.value.set(0.2 * sc, 0.42 * sc * (0.92 + 0.1 * flick(T * 1.3, i + 3, 0.6)));
    }
    if (tc.flame && T < tc.ign) tc.flame.material.uniforms.uI.value = 0;
    const j = tc.flame ? 0.04 * (1 + 0.8 * ten) * (flick(T * 1.7, i + 11, 1) - 1) : 0; // flame sway -> shadows move on the reliefs
    if (I > 1e-4) { // pack active lights first so shader loops stop early
      U.uTP.value[n].set(tc.pos.x + j, tc.pos.y + j * 0.6, tc.pos.z - j * 0.7);
      U.uTC.value[n].copy(tc.col).multiplyScalar(I);
      U.uTZ.value[n] = tc.zone; n++;
    }
  });
  for (let k = n; k < NT; k++) U.uTC.value[k].set(0, 0, 0);
  U.uNT.value = n;
  // beams: jungle shafts only while outside, the oculus shaft once the door can reveal it
  const jungleOn = T < 6.5 ? 1 : 0, hallOn = T > 11.2 ? 1 : 0;
  for (let b = 0; b < 4; b++) U.uBC.value[b].copy(beamBase[b]).multiplyScalar(jungleOn);
  U.uBC.value[4].copy(beamBase[4]).multiplyScalar(hallOn);
  const sl = doorSlide(T);
  dyn.doorL.position.x = -0.65 - sl; dyn.doorR.position.x = 0.65 + sl;
  const gap = 2 * sl;
  dyn.slit.scale.x = Math.max(gap, 0.002);
  dyn.slit.material.uniforms.uI.value = (gap > 0.0005 ? 1 : 0) * 7 * (1 - ss(0.05, 0.9, gap)) * crack;
  dyn.slit.visible = gap < 1.0 && T > 11.4;
}
