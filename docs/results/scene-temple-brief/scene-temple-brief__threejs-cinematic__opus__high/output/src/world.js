// The world: jungle, temple exterior, corridor with cracked vault, treasure room, treasure.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { U, LAYOUT, patch, rng, noise2 } from './shared.js';
import { leafClusterTex, bigLeafTex, fernTex, grassTex, litterTex } from './tex.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------------------------------------------------------------- geometry buckets (merged per material)
class Buckets {
  constructor() { this.map = new Map(); }
  add(key, geo) { if (!this.map.has(key)) this.map.set(key, []); this.map.get(key).push(geo); }
  build(group, mats, flags) {
    for (const [key, list] of this.map) {
      const geo = mergeGeometries(list.map(g => g.index ? g : g), false);
      const mesh = new THREE.Mesh(geo, mats[key]);
      const f = flags[key] || {};
      mesh.castShadow = f.cast !== false;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      group.add(mesh);
    }
  }
}
function boxGeo(x0, x1, y0, y1, z0, z1, { noBottom = false, rotY = 0, rotX = 0, rotZ = 0 } = {}) {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
  if (noBottom) {
    const idx = Array.from(g.index.array);
    idx.splice(18, 6);
    g.setIndex(idx);
    g.clearGroups();
  }
  if (rotX || rotY || rotZ) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rotX, rotY, rotZ)));
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return g;
}
function xform(g, pos, rot = [0, 0, 0], scl = [1, 1, 1]) {
  const m = new THREE.Matrix4().compose(pos, new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), V3(...scl));
  g.applyMatrix4(m);
  return g;
}

// ---------------------------------------------------------------- ground
export function groundH(x, z) {
  let h = (noise2(x * 0.045, z * 0.045) - 0.5) * 2.4 + (noise2(x * 0.17 + 5, z * 0.17 - 3) - 0.5) * 0.7;
  const d = Math.hypot(x / 42, (z + 15) / 62);
  h += Math.max(0, d - 0.75) * 9;
  // flatten the forecourt and the temple base
  const fx = smooth(36, 30, Math.abs(x)), fz = smooth(14, 8, z);
  h *= 1 - 0.85 * fx * fz;
  const px = smooth(6, 2.5, Math.abs(x - pathX(z))), pz = smooth(42, 36, z);
  h *= 1 - 0.6 * px * pz * (1 - fx * fz);
  return h - 0.15;
}
function pathX(z) { return z > 24 ? 1.2 + (z - 24) * 0.13 : z > 14 ? 0.4 + (z - 14) * 0.08 : Math.max(0, z * 0.03); }
function distPath(x, z) { return z < -2 ? 1e3 : Math.abs(x - pathX(z)); }

// light channels the sunbeams need: keep canopy and trees out of them
let RAYS = [];
function inRay(p, pad) {
  for (const r of RAYS) {
    const d = p.clone().sub(r);
    const t = d.dot(U.uSunDir.value);
    if (t < 0) continue;
    if (d.addScaledVector(U.uSunDir.value, -t).length() < pad) return true;
  }
  return false;
}
function inTemple(x, z, pad = 0) { return Math.abs(x) < 31 + pad && z < 2 + pad && z > -73 - pad; }

// ---------------------------------------------------------------- build
export function buildWorld(scene, renderer) {
  const group = new THREE.Group();
  scene.add(group);
  const R = rng(7);
  const L = LAYOUT;

  // --- light channels: corridor gaps and the oculus
  const hole = L.idol.clone().addScaledVector(U.uSunDir.value, (9.3 - L.idol.y) / U.uSunDir.value.y);
  RAYS = L.gaps.map(z => V3(0, 8.2, z)).concat([hole]);
  // hero shafts falling into the forecourt and onto the threshold (canopy holes)
  const SHAFTS = [V3(-4.2, 0, 13), V3(3.4, 0, 24), V3(-1.2, 0, 21.5), V3(5.6, 0, 18), V3(-7.5, 0, 4.5), V3(7.2, 0, 3.5), V3(-6.6, 3.6, -1.4), V3(6.9, 3.6, -1.0), V3(-12, 0, 8), V3(11.5, 0, 12), V3(-9, 0, 27), V3(9, 0, 25)];
  const RAYS_IN = RAYS.slice();
  RAYS = RAYS.concat(SHAFTS);

  // --- environment for gold and gems (a dark room lit by one warm shaft)
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.03, 0.022, 0.015), side: THREE.BackSide })));
  const shaft = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 7.5, 5.5), side: THREE.DoubleSide }));
  shaft.position.set(-1, 5.9, -4); shaft.rotation.x = Math.PI / 2; envScene.add(shaft);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.33, 0.1), side: THREE.DoubleSide }));
  glow.position.set(0, -5.9, 0); glow.rotation.x = -Math.PI / 2; envScene.add(glow);
  const side = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 0.2, 0.14), side: THREE.DoubleSide }));
  side.position.set(0, 1, 9.9); envScene.add(side);
  // structure for the gold to reflect: a sky hole, warm glowing patches of coins, dark pillars
  const hole2 = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ color: new THREE.Color(30, 28, 24), side: THREE.DoubleSide }));
  hole2.position.set(-0.8, 5.95, -3.2); hole2.rotation.x = Math.PI / 2; envScene.add(hole2);
  const rr = rng(5);
  for (let i = 0; i < 14; i++) {
    const g2 = new THREE.Mesh(new THREE.PlaneGeometry(1 + rr() * 2.5, 0.6 + rr() * 1.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.95, 0.3).multiplyScalar(0.4 + rr() * 1.4), side: THREE.DoubleSide }));
    const a = rr() * 6.28; g2.position.set(Math.cos(a) * 9.8, -4 + rr() * 3, Math.sin(a) * 9.8); g2.lookAt(0, 0, 0); envScene.add(g2);
  }
  for (let i = 0; i < 6; i++) {
    const p2 = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.004, 0.003, 0.002), side: THREE.DoubleSide }));
    const a = i / 6 * 6.28 + 0.3; p2.position.set(Math.cos(a) * 9.7, 0, Math.sin(a) * 9.7); p2.lookAt(0, 0, 0); envScene.add(p2);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(envScene, 0.02).texture;

  // --- materials
  const std = (o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: 0xffffff, roughness: 0.9, metalness: 0 }, o));
  const M = {
    outer: patch(std(), { defines: { STONE: '', OUTER: '' }, uniforms: { uMoss: { value: 1.05 } } }),
    portal: patch(std(), { defines: { STONE: '', GLYPH: '' }, uniforms: { uMoss: { value: 0.8 }, uGlyphY: { value: new THREE.Vector2(4.1, 6.7) } } }),
    stair: patch(std(), { defines: { STONE: '' }, uniforms: { uMoss: { value: 1.0 } } }),
    inner: patch(std(), { defines: { STONE: '' }, uniforms: { uMoss: { value: 0.12 }, uTint: { value: V3(0.92, 0.86, 0.78) } } }),
    room: patch(std(), { defines: { STONE: '', GLYPH: '' }, uniforms: { uMoss: { value: 0.04 }, uGlyphY: { value: new THREE.Vector2(1.4, 5.6) }, uTint: { value: V3(0.95, 0.88, 0.78) } } }),
    ground: patch(std(), { defines: { GROUND: '' } }),
    bark: patch(std(), { defines: { BARK: '' }, uniforms: { uMoss: { value: 1.0 } } }),
    root: patch(std(), { defines: { BARK: '' }, uniforms: { uMoss: { value: 0.6 }, uTint: { value: V3(0.85, 0.8, 0.75) } } }),
    gold: patch(std({ color: new THREE.Color(1.0, 0.72, 0.30), metalness: 1, roughness: 0.3, envMap: envTex, envMapIntensity: 1.2 }), { uniforms: { uEnvKeep: { value: 1 } } }),
    idol: patch(std({ color: new THREE.Color(1.0, 0.74, 0.32), metalness: 1, roughness: 0.16, envMap: envTex, envMapIntensity: 1.6 }), { defines: { GOLD: '' }, uniforms: { uEnvKeep: { value: 1 } } }),
    goldDark: patch(std({ color: new THREE.Color(0.85, 0.55, 0.22), metalness: 1, roughness: 0.42, envMap: envTex, envMapIntensity: 1.0 }), { uniforms: { uEnvKeep: { value: 1 } } }),
    wood: patch(std(), { defines: { WOOD: '' } }),
    bone: patch(std({ color: new THREE.Color(0.19, 0.17, 0.13), roughness: 0.9 })),
    dark: patch(std({ color: new THREE.Color(0.012, 0.01, 0.008), roughness: 1 })),
    gemR: patch(std({ color: new THREE.Color(0.6, 0.02, 0.03), roughness: 0.08, envMap: envTex, envMapIntensity: 2.5, emissive: new THREE.Color(0.05, 0, 0) }), { uniforms: { uEnvKeep: { value: 1 } } }),
    gemG: patch(std({ color: new THREE.Color(0.02, 0.45, 0.15), roughness: 0.08, envMap: envTex, envMapIntensity: 2.5, emissive: new THREE.Color(0, 0.05, 0.015) }), { uniforms: { uEnvKeep: { value: 1 } } }),
    gemB: patch(std({ color: new THREE.Color(0.03, 0.1, 0.6), roughness: 0.08, envMap: envTex, envMapIntensity: 2.5 }), { uniforms: { uEnvKeep: { value: 1 } } }),
  };
  const B = new Buckets();
  const castFlags = { outer: { cast: false }, ground: { cast: false } };

  // ================================================================ temple exterior
  const tiers = [
    [-30, 30, 0, 3.6, -72, 1], [-24, 24, 3.6, 8.4, -64, -3], [-19, 19, 8.4, 13.2, -57, -9],
    [-14, 14, 13.2, 18, -50, -15], [-9, 9, 18, 22.8, -43, -21], [-5, 5, 22.8, 28, -36, -26],
  ];
  for (const t of tiers) {
    B.add('outer', boxGeo(t[0], t[1], t[2], t[3], t[4], t[5], { noBottom: true }));
    // a projecting cornice on each tier top
    B.add('outer', boxGeo(t[0] - 0.25, t[1] + 0.25, t[3] - 0.35, t[3] - 0.05, t[5] - 0.1, t[5] + 0.3, { noBottom: true }));
  }
  // portal block with door
  B.add('portal', boxGeo(-5, -1.5, 3.6, 12, -3, 0.5));
  B.add('portal', boxGeo(1.5, 5, 3.6, 12, -3, 0.5));
  B.add('portal', boxGeo(-1.5, 1.5, 7.0, 12, -3, 0.5));
  B.add('portal', boxGeo(-5.5, 5.5, 9.7, 10.3, -3.3, 0.95));            // cornice
  B.add('portal', boxGeo(-5.2, 5.2, 12, 12.6, -3.2, 0.7));
  B.add('portal', boxGeo(-3.6, 3.6, 12.6, 14.2, -2.6, 0.1));            // roof crest
  for (let i = -3; i <= 3; i++) B.add('portal', boxGeo(i * 1.0 - 0.3, i * 1.0 + 0.3, 14.2, 15.0 + (i % 2 ? 0 : 0.4), -1.6, -0.6));
  // door frame stones
  B.add('portal', boxGeo(-1.85, -1.5, 3.6, 7.0, 0.5, 0.75));
  B.add('portal', boxGeo(1.5, 1.85, 3.6, 7.0, 0.5, 0.75));
  B.add('portal', boxGeo(-1.85, 1.85, 7.0, 7.35, 0.5, 0.8));
  // the mask above the door
  B.add('portal', boxGeo(-1.6, 1.6, 9.0, 9.4, 0.5, 1.05));               // brow
  for (const s of [-1, 1]) {
    B.add('portal', boxGeo(s * 0.35 - 0.38 * 1, s * 0.35 + 0.38, 8.25, 8.85, 0.5, 0.82).translate(s * 0.38, 0, 0));
    B.add('dark', boxGeo(s * 0.73 - 0.17, s * 0.73 + 0.17, 8.4, 8.7, 0.8, 0.86));
    const ear = new THREE.CylinderGeometry(0.42, 0.42, 0.3, 20); ear.rotateX(Math.PI / 2); ear.translate(s * 1.95, 8.5, 0.65);
    B.add('portal', ear);
    const earIn = new THREE.CylinderGeometry(0.18, 0.18, 0.1, 16); earIn.rotateX(Math.PI / 2); earIn.translate(s * 1.95, 8.5, 0.82);
    B.add('dark', earIn);
    for (let f = 0; f < 2; f++) {
      const fang = new THREE.ConeGeometry(0.07, 0.3, 6); fang.rotateX(Math.PI); fang.translate(s * (0.25 + f * 0.35), 7.42, 0.85);
      B.add('portal', fang);
    }
  }
  B.add('portal', boxGeo(-0.22, 0.22, 7.85, 8.6, 0.5, 1.0));             // nose
  B.add('portal', boxGeo(-0.9, 0.9, 7.62, 7.8, 0.5, 0.92));              // upper lip
  B.add('dark', boxGeo(-0.8, 0.8, 7.38, 7.62, 0.5, 0.78));               // open mouth
  B.add('portal', boxGeo(-0.9, 0.9, 7.35, 7.42, 0.5, 0.9));
  // stairs
  for (let i = 0; i < 10; i++) {
    const g = boxGeo(-4, 4, 0, 0.36 * (i + 1), 1, 7 - 0.6 * i, { rotY: (R() - 0.5) * 0.012 });
    g.translate((R() - 0.5) * 0.04, -R() * 0.03, 0);
    B.add('stair', g);
  }
  for (const s of [-1, 1]) {
    B.add('stair', boxGeo(-0.45, 0.45, -0.32, 0.32, -3.6, 3.6, { rotX: Math.atan2(3.6, 6) }).translate(s * 4.45, 2.05, 4.1));
    // serpent head at the foot of the balustrade
    B.add('stair', boxGeo(-0.55, 0.55, 0, 1.1, 6.6, 8.3).translate(s * 4.45, 0, 0));
    B.add('stair', boxGeo(-0.6, 0.6, 0.0, 0.35, 7.6, 8.7).translate(s * 4.45, 0, 0));     // jaw
    B.add('dark', boxGeo(-0.5, 0.5, 0.35, 0.5, 7.9, 8.32).translate(s * 4.45, 0, 0));
    for (const e of [-1, 1]) {
      B.add('stair', boxGeo(-0.14, 0.14, 0.9, 1.25, 7.5, 7.9).translate(s * 4.45 + e * 0.36, 0, 0));
      const fang = new THREE.ConeGeometry(0.06, 0.28, 6); fang.rotateX(Math.PI); fang.translate(s * 4.45 + e * 0.3, 0.42, 8.2); B.add('stair', fang);
    }
  }
  // rubble
  for (let i = 0; i < 70; i++) {
    let x, z, y = 0;
    if (i < 40) { x = (R() < 0.5 ? -1 : 1) * (5 + R() * 25); z = 1 + R() * 6; }
    else if (i < 55) { x = (R() < 0.5 ? -1 : 1) * (6 + R() * 22); z = -2.5 + R() * 3.2; y = 3.6; }
    else { x = (R() - 0.5) * 50; z = 8 + R() * 14; if (distPath(x, z) < 2.5) continue; }
    const w = 0.4 + R() * 0.9, h = 0.25 + R() * 0.5, d = 0.35 + R() * 0.7;
    const gy = y === 0 ? groundH(x, z) : y;
    B.add('stair', boxGeo(-w / 2, w / 2, -h / 2, h / 2, -d / 2, d / 2, { rotY: R() * 3, rotX: (R() - 0.5) * 0.5, rotZ: (R() - 0.5) * 0.5 }).translate(x, gy + h * 0.25, z));
  }

  // ================================================================ corridor
  const fc = L.floorC, ch = L.corrHalf;
  B.add('inner', boxGeo(-ch, ch, fc - 0.3, fc, -11, 0.5));
  for (const s of [-1, 1]) {
    const a = s < 0 ? [-ch - 0.6, -ch] : [ch, ch + 0.6];
    B.add('inner', boxGeo(a[0], a[1], 0.3, 6.2, -20.4, -3));
    for (let k = 0; k < 4; k++) {
      const inner = ch - 0.3 * (k + 1);
      const b = s < 0 ? [-ch - 0.6, -inner] : [inner, ch + 0.6];
      B.add('inner', boxGeo(b[0], b[1], 6.2 + 0.45 * k, 6.65 + 0.45 * k, -20.4, -3));
    }
  }
  {
    const gaps = L.gaps.slice().sort((a, b) => b - a);
    let zTop = -3;
    for (const gz of gaps) {
      B.add('inner', boxGeo(-0.7, 0.7, L.capY, L.capY + 0.45, gz + 0.35, zTop));
      zTop = gz - 0.35;
    }
    B.add('inner', boxGeo(-0.7, 0.7, L.capY, L.capY + 0.45, -20.4, zTop));
  }
  for (let i = 0; i < 10; i++) {
    B.add('inner', boxGeo(-ch, ch, 0.3, fc - 0.3 * (i + 1), -11 - 0.6 * (i + 1), -11 - 0.6 * i).translate(0, -R() * 0.02, 0));
  }
  B.add('inner', boxGeo(-ch, ch, 0.3, L.floorR, -21, -17));
  // fallen stones and debris on the corridor floor
  for (let i = 0; i < 16; i++) {
    const z = -2 - R() * 8, x = (R() < 0.5 ? -1 : 1) * (0.8 + R() * 0.6), w = 0.12 + R() * 0.3;
    B.add('inner', boxGeo(-w, w, -w * 0.6, w * 0.6, -w, w, { rotY: R() * 3, rotX: R() * 0.6 }).translate(x, fc + w * 0.3, z));
  }
  // dart holes in the walls
  for (let i = 0; i < 28; i++) {
    const s = i % 2 ? 1 : -1, z = -6.4 - Math.floor(i / 4) * 0.42 - (i % 4 > 1 ? 0.21 : 0), y = fc + 0.95 + (i % 4 > 1 ? 0.5 : 0);
    const g = new THREE.CylinderGeometry(0.035, 0.035, 0.03, 8); g.rotateZ(Math.PI / 2); g.translate(s * (ch - 0.005), y, z);
    B.add('dark', g);
  }

  // ================================================================ treasure room
  const fr = L.floorR, rh = L.roomHalf;
  B.add('inner', boxGeo(-rh, rh, 0.3, fr, -39, -21));
  for (const s of [-1, 1]) {
    const a = s < 0 ? [-rh - 0.8, -rh] : [rh, rh + 0.8];
    B.add('room', boxGeo(a[0], a[1], 0.3, 6.0, -39.8, -20.2));
    for (let k = 0; k < 5; k++) {
      const inner = rh - 0.9 * (k + 1);
      const b = s < 0 ? [-rh - 0.8, -inner] : [inner, rh + 0.8];
      B.add('room', boxGeo(b[0], b[1], 6.0 + 0.6 * k, 6.6 + 0.6 * k, -39.8, -20.2));
    }
  }
  B.add('room', boxGeo(-rh - 0.8, -ch, 0.3, 9.6, -21, -20.4));
  B.add('room', boxGeo(ch, rh + 0.8, 0.3, 9.6, -21, -20.4));
  B.add('room', boxGeo(-ch, ch, 3.4, 9.6, -21, -20.4));
  B.add('room', boxGeo(-ch - 0.25, ch + 0.25, 3.2, 3.55, -21.25, -20.9));   // lintel lip
  B.add('room', boxGeo(-rh - 0.8, rh + 0.8, 0.3, 9.6, -39.8, -39));
  {
    const hx = hole.x, hz = hole.z, hw = 0.9, y0 = L.roomRoof, y1 = L.roomRoof + 0.6;
    B.add('inner', boxGeo(-3.6, 3.6, y0, y1, -39.8, hz - hw));
    B.add('inner', boxGeo(-3.6, 3.6, y0, y1, hz + hw, -20.2));
    B.add('inner', boxGeo(-3.6, hx - hw, y0, y1, hz - hw, hz + hw));
    B.add('inner', boxGeo(hx + hw, 3.6, y0, y1, hz - hw, hz + hw));
  }
  // columns
  for (const cx of [-4.6, 4.6]) for (const cz of [-24.6, -36.4]) {
    B.add('room', boxGeo(cx - 0.5, cx + 0.5, fr, 7.8, cz - 0.5, cz + 0.5));
    B.add('room', boxGeo(cx - 0.65, cx + 0.65, fr, fr + 0.35, cz - 0.65, cz + 0.65));
    B.add('room', boxGeo(cx - 0.65, cx + 0.65, 7.45, 7.8, cz - 0.65, cz + 0.65));
  }
  // guardian statues
  for (const s of [-1, 1]) {
    const x = s * 5.9, z = -37.6;
    B.add('inner', boxGeo(x - 0.8, x + 0.8, fr, fr + 0.6, z - 0.7, z + 0.7));
    B.add('inner', boxGeo(x - 0.5, x - 0.1, fr + 0.6, fr + 1.9, z - 0.3, z + 0.25));
    B.add('inner', boxGeo(x + 0.1, x + 0.5, fr + 0.6, fr + 1.9, z - 0.3, z + 0.25));
    B.add('inner', boxGeo(x - 0.62, x + 0.62, fr + 1.9, fr + 3.2, z - 0.35, z + 0.3));
    B.add('inner', boxGeo(x - 0.35, x + 0.35, fr + 3.2, fr + 3.75, z - 0.32, z + 0.3));
    B.add('inner', boxGeo(x - 0.55, x + 0.55, fr + 3.75, fr + 4.2, z - 0.4, z + 0.2));
    B.add('dark', boxGeo(x - 0.26, x + 0.26, fr + 3.45, fr + 3.55, z + 0.29, z + 0.32));
    for (const e of [-1, 1]) B.add('inner', boxGeo(x + e * 0.62 - 0.17, x + e * 0.62 + 0.17, fr + 2.0, fr + 3.15, z - 0.2, z + 0.25).translate(e * 0.08, 0, 0));
    const spear = new THREE.CylinderGeometry(0.05, 0.05, 4.4, 8); spear.translate(x + s * 0.85, fr + 2.3, z + 0.15); B.add('inner', spear);
    const tip = new THREE.ConeGeometry(0.12, 0.45, 4); tip.translate(x + s * 0.85, fr + 4.7, z + 0.15); B.add('inner', tip);
  }
  // braziers (cold)
  for (const s of [-1, 1]) {
    const g = new THREE.CylinderGeometry(0.3, 0.38, 1.0, 12); g.translate(s * 3.0, fr + 0.5, -26.2); B.add('inner', g);
    const b = new THREE.CylinderGeometry(0.62, 0.34, 0.4, 16, 1, true); b.translate(s * 3.0, fr + 1.2, -26.2); B.add('inner', b);
    const c = new THREE.CircleGeometry(0.58, 16); c.rotateX(-Math.PI / 2); c.translate(s * 3.0, fr + 1.25, -26.2); B.add('dark', c);
  }
  // pedestal
  const iz = L.idol.z;
  B.add('room', boxGeo(-1.6, 1.6, fr, fr + 0.5, iz - 1.6, iz + 1.6));
  B.add('room', boxGeo(-1.2, 1.2, fr + 0.5, fr + 1.0, iz - 1.2, iz + 1.2));
  B.add('room', boxGeo(-0.8, 0.8, fr + 1.0, fr + 1.6, iz - 0.8, iz + 0.8));

  // ---------------------------------------------------------------- the idol: a seated gold figure with a plumed crown
  const py = fr + 1.6;
  {
    const up = V3(0, 1, 0);
    const limb = (a, b, r, key = 'idol') => {
      const d = b.clone().sub(a), len = d.length();
      const g = new THREE.CapsuleGeometry(r, Math.max(0.001, len), 6, 14);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, d.normalize()));
      g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
      B.add(key, g);
    };
    const P = (x, y, z) => V3(x, py + y, iz + z);
    B.add('room', boxGeo(-0.52, 0.52, py, py + 0.2, iz - 0.42, iz + 0.42));            // throne slab
    B.add('idol', boxGeo(-0.56, 0.56, py + 0.17, py + 0.24, iz - 0.46, iz + 0.46));
    // crossed legs and feet
    limb(P(-0.36, 0.36, 0.14), P(0.2, 0.33, 0.3), 0.105);
    limb(P(0.36, 0.36, 0.14), P(-0.2, 0.31, 0.32), 0.1);
    for (const s of [-1, 1]) { const f = new THREE.SphereGeometry(0.08, 12, 8); f.scale(1.3, 0.7, 0.9); f.translate(s * 0.24, py + 0.3, iz + 0.36); B.add('idol', f); }
    // torso
    const prof = [[0.0, 0.3], [0.27, 0.3], [0.3, 0.42], [0.27, 0.58], [0.32, 0.8], [0.33, 0.9], [0.22, 0.98], [0.12, 1.02], [0.0, 1.03]].map(p => new THREE.Vector2(p[0], p[1]));
    const torso = new THREE.LatheGeometry(prof, 28); torso.scale(1, 1, 0.72); torso.translate(0, py, iz); B.add('idol', torso);
    // pectoral with a ruby
    const pect = new THREE.CylinderGeometry(0.17, 0.17, 0.03, 26); pect.rotateX(Math.PI / 2); pect.translate(0, py + 0.78, iz + 0.235); B.add('idol', pect);
    const pr = new THREE.TorusGeometry(0.17, 0.018, 8, 28); pr.translate(0, py + 0.78, iz + 0.25); B.add('idol', pr);
    const ruby = new THREE.IcosahedronGeometry(0.065, 1); ruby.scale(1, 1, 0.55); ruby.translate(0, py + 0.78, iz + 0.265); B.add('gemR', ruby);
    // arms: shoulders -> elbows -> hands on the knees
    for (const s of [-1, 1]) {
      const sh = P(s * 0.3, 0.88, 0.0), el = P(s * 0.36, 0.6, 0.08), ha = P(s * 0.24, 0.46, 0.33);
      limb(sh, el, 0.075); limb(el, ha, 0.065);
      const h = new THREE.SphereGeometry(0.07, 12, 8); h.scale(1, 0.8, 1.2); h.translate(ha.x, ha.y, ha.z + 0.03); B.add('idol', h);
      const cuff = new THREE.TorusGeometry(0.075, 0.016, 6, 18); cuff.rotateX(Math.PI / 2); cuff.translate(el.x, el.y - 0.04, el.z + 0.06); B.add('idol', cuff);
      const sp = new THREE.SphereGeometry(0.09, 12, 8); sp.translate(sh.x, sh.y, sh.z); B.add('idol', sp);
    }
    // head
    const head = new THREE.SphereGeometry(0.2, 26, 18); head.scale(1.0, 1.14, 0.98); head.translate(0, py + 1.2, iz + 0.02); B.add('idol', head);
    { const brow = new THREE.TorusGeometry(0.16, 0.022, 8, 24, Math.PI * 0.62); brow.rotateZ(Math.PI * 0.19); brow.scale(1, 0.55, 1); brow.translate(0, py + 1.2, iz + 0.12); B.add('idol', brow); }
    { const nose = new THREE.ConeGeometry(0.045, 0.13, 4); nose.rotateY(Math.PI / 4); nose.scale(1, 1, 0.7); nose.translate(0, py + 1.18, iz + 0.2); B.add('idol', nose); }
    { const lip = new THREE.CapsuleGeometry(0.022, 0.1, 4, 10); lip.rotateZ(Math.PI / 2); lip.translate(0, py + 1.07, iz + 0.185); B.add('idol', lip); }
    B.add('dark', boxGeo(-0.06, 0.06, py + 1.045, py + 1.06, iz + 0.15, iz + 0.19));
    for (const s of [-1, 1]) {
      const eye = new THREE.IcosahedronGeometry(0.042, 1); eye.scale(1.35, 0.7, 0.5); eye.translate(s * 0.085, py + 1.225, iz + 0.19); B.add('gemG', eye);
      const ear = new THREE.CylinderGeometry(0.045, 0.045, 0.03, 18); ear.rotateZ(Math.PI / 2); ear.translate(s * 0.212, py + 1.17, iz + 0.0); B.add('idol', ear);
      const earG = new THREE.IcosahedronGeometry(0.03, 0); earG.translate(s * 0.232, py + 1.17, iz); B.add('gemB', earG);
    }
    // crown band, medallion, plumes
    const band = new THREE.CylinderGeometry(0.215, 0.205, 0.11, 28, 1, true); band.translate(0, py + 1.39, iz + 0.01); B.add('idol', band);
    const cap = new THREE.CylinderGeometry(0.2, 0.215, 0.06, 28); cap.translate(0, py + 1.46, iz + 0.01); B.add('idol', cap);
    const med = new THREE.CylinderGeometry(0.08, 0.08, 0.03, 20); med.rotateX(Math.PI / 2); med.translate(0, py + 1.42, iz + 0.215); B.add('idol', med);
    const medG = new THREE.IcosahedronGeometry(0.035, 1); medG.scale(1, 1, 0.6); medG.translate(0, py + 1.42, iz + 0.235); B.add('gemR', medG);
    for (let i = 0; i < 13; i++) {
      const a = (i / 12 - 0.5) * 2.7;
      const len = 0.5 + 0.12 * Math.cos(a * 1.1);
      const plume = new THREE.CapsuleGeometry(0.035, len, 4, 8); plume.scale(1, 1, 0.35);
      plume.translate(0, len / 2 + 0.1, 0); plume.rotateZ(a); plume.rotateX(-0.22);
      plume.translate(0, py + 1.42, iz - 0.08); B.add('idol', plume);
      const tip = new THREE.CylinderGeometry(0.05, 0.05, 0.02, 14); tip.rotateX(Math.PI / 2);
      tip.translate(-Math.sin(a) * (len + 0.15), Math.cos(a) * (len + 0.15), 0); tip.rotateX(-0.22); tip.translate(0, py + 1.42, iz - 0.07); B.add('idol', tip);
    }
  }

  // ---------------------------------------------------------------- treasure: coins, chests, vessels, gems
  const coinGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.006, 10);
  const coinM = [];
  const mounds = [
    [-2.1, iz - 0.1, 1.55, 0.55, 1400], [2.15, iz + 0.3, 1.5, 0.5, 1300], [0.0, iz - 2.6, 2.1, 0.6, 1500],
    [-3.3, iz + 2.6, 0.95, 0.26, 420], [3.2, iz + 2.5, 1.0, 0.3, 460], [0.9, iz + 2.9, 0.9, 0.16, 300], [-0.7, iz + 2.2, 0.7, 0.12, 200],
  ];
  const tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler(), one = V3(1, 1, 1);
  const mound = (x, z) => {
    let h = 0;
    for (const m of mounds) { const d = Math.hypot(x - m[0], z - m[1]) / m[2]; if (d < 1) h = Math.max(h, m[3] * Math.pow(1 - d * d, 1.4)); }
    return h;
  };
  for (const m of mounds) {
    for (let i = 0; i < m[4]; i++) {
      const a = R() * Math.PI * 2, d = Math.sqrt(R()) * m[2];
      const x = m[0] + Math.cos(a) * d, z = m[1] + Math.sin(a) * d;
      if (Math.abs(x) < 1.65 && Math.abs(z - iz) < 1.65) continue;
      const h = mound(x, z);
      const e = 0.01, sx = (mound(x + e, z) - mound(x - e, z)) / (2 * e), sz = (mound(x, z + e) - mound(x, z - e)) / (2 * e);
      tmpE.set(Math.atan(sz) + (R() - 0.5) * 0.9, R() * 6.3, -Math.atan(sx) + (R() - 0.5) * 0.9);
      tmpQ.setFromEuler(tmpE);
      coinM.push(new THREE.Matrix4().compose(V3(x, fr + h + 0.003 + R() * 0.01, z), tmpQ.clone(), one));
    }
  }
  // coins spilled on the floor toward the camera and on the pedestal steps
  for (let i = 0; i < 700; i++) {
    const x = (R() - 0.5) * 9, z = iz + 1.5 + Math.pow(R(), 1.6) * 6.5;
    if (Math.abs(x) < 1.65 && Math.abs(z - iz) < 1.65) continue;
    tmpQ.setFromEuler(tmpE.set((R() - 0.5) * 0.25, R() * 6.3, (R() - 0.5) * 0.25));
    coinM.push(new THREE.Matrix4().compose(V3(x, fr + 0.004, z), tmpQ.clone(), one));
  }
  for (let i = 0; i < 260; i++) {
    const lvl = Math.floor(R() * 2), half = lvl ? 1.2 : 1.6, inner = lvl ? 0.8 : 1.2;
    const a = R() * Math.PI * 2;
    let x = Math.cos(a) * half * 1.1, z = Math.sin(a) * half * 1.1;
    x = Math.max(-half, Math.min(half, x)); z = Math.max(-half, Math.min(half, z));
    const t = inner + R() * (half - inner) * 0.95, sc = t / half;
    tmpQ.setFromEuler(tmpE.set((R() - 0.5) * 0.3, R() * 6.3, (R() - 0.5) * 0.3));
    coinM.push(new THREE.Matrix4().compose(V3(x * sc, fr + (lvl ? 1.0 : 0.5) + 0.004, iz + z * sc), tmpQ.clone(), one));
  }
  // chests
  const chests = [[-3.3, iz + 2.0, 0.5], [3.5, iz + 0.8, -0.6], [-2.9, iz - 2.9, 0.25], [3.0, iz - 3.2, -0.2]];
  for (const [x, z, ry] of chests) {
    const g = new THREE.Group(); g.position.set(x, fr, z); g.rotation.y = ry;
    const parts = [];
    parts.push(['wood', boxGeo(-0.5, 0.5, 0, 0.52, -0.32, 0.32)]);
    for (const bx of [-0.36, 0, 0.36]) parts.push(['goldDark', boxGeo(bx - 0.035, bx + 0.035, -0.005, 0.53, -0.33, 0.33)]);
    const lid = boxGeo(-0.5, 0.5, 0, 0.1, 0, 0.64);
    parts.push(['wood', lid.clone().applyMatrix4(new THREE.Matrix4().makeRotationX(-1.9)).translate(0, 0.52, -0.32)]);
    for (const [k, geo] of parts) { geo.applyMatrix4(g.matrixWorld.compose(g.position, new THREE.Quaternion().setFromEuler(g.rotation), one)); B.add(k, geo); }
    const mtx = new THREE.Matrix4().compose(g.position, new THREE.Quaternion().setFromEuler(g.rotation), one);
    for (let i = 0; i < 160; i++) {
      const lx = (R() - 0.5) * 0.9, lz = (R() - 0.5) * 0.55, lh = 0.5 + 0.12 * (1 - (lx * lx) / 0.2 - (lz * lz) / 0.075) + R() * 0.02;
      tmpQ.setFromEuler(tmpE.set((R() - 0.5) * 1.0, R() * 6.3, (R() - 0.5) * 1.0));
      coinM.push(new THREE.Matrix4().compose(V3(lx, lh, lz), tmpQ.clone(), one).premultiply(mtx));
    }
  }
  {
    const coins = new THREE.InstancedMesh(coinGeo, M.gold, coinM.length);
    const col = new THREE.Color();
    coinM.forEach((m, i) => { coins.setMatrixAt(i, m); const k = R(); coins.setColorAt(i, col.setRGB(0.85 + 0.15 * k, 0.78 + 0.22 * k, 0.6 + 0.4 * k * k)); });
    coins.castShadow = true; coins.receiveShadow = true; coins.frustumCulled = false;
    group.add(coins);
  }
  // vessels
  const vaseProf = [[0, 0], [0.12, 0], [0.16, 0.08], [0.2, 0.2], [0.15, 0.36], [0.08, 0.44], [0.1, 0.52], [0.0, 0.52]].map(p => new THREE.Vector2(p[0], p[1]));
  const vases = [[-1.25, iz + 1.3, 1.0], [1.3, iz + 1.25, 1.2], [-4.0, iz - 0.6, 1.3], [4.1, iz - 1.6, 1.1], [0.9, iz - 0.9, 0.7, fr + 1.0], [-0.95, iz - 0.85, 0.75, fr + 1.0], [-1.7, iz + 3.3, 0.8]];
  for (const v of vases) {
    const g = new THREE.LatheGeometry(vaseProf, 20); g.scale(v[2], v[2], v[2]);
    const y = v[3] !== undefined ? v[3] : fr + mound(v[0], v[1]) * 0.6;
    g.translate(v[0], y, v[1]); B.add('idol', g);
  }
  for (let i = 0; i < 6; i++) {
    const g = new THREE.CylinderGeometry(0.22, 0.17, 0.035, 22);
    g.rotateX((R() - 0.5) * 0.8); g.rotateZ((R() - 0.5) * 0.8);
    const x = (R() - 0.5) * 7, z = iz + 1.8 + R() * 2.5; g.translate(x, fr + mound(x, z) + 0.03, z); B.add('gold', g);
  }
  // gems
  for (let i = 0; i < 70; i++) {
    const m = mounds[i % 4];
    const a = R() * 6.28, d = Math.sqrt(R()) * m[2] * 0.9, x = m[0] + Math.cos(a) * d, z = m[1] + Math.sin(a) * d;
    if (Math.abs(x) < 1.65 && Math.abs(z - iz) < 1.65) continue;
    const g = new THREE.IcosahedronGeometry(0.035 + R() * 0.03, 0);
    g.translate(x, fr + mound(x, z) + 0.02, z);
    B.add(['gemR', 'gemG', 'gemB'][i % 3], g);
  }

  // ---------------------------------------------------------------- skeleton of an earlier explorer (corridor)
  {
    const sx = 1.05, sz = -7.3, sy = fc;
    const skull = new THREE.SphereGeometry(0.105, 20, 14); skull.scale(0.9, 1.0, 1.2); xform(skull, V3(sx - 0.05, sy + 0.62, sz + 0.06), [0.3, -0.9, 0.2]); B.add('bone', skull);
    const jaw = boxGeo(-0.06, 0.06, -0.03, 0.02, -0.05, 0.08); xform(jaw, V3(sx - 0.1, sy + 0.53, sz + 0.12), [0.3, -0.9, 0.2]); B.add('bone', jaw);
    for (const e of [-1, 1]) { const so = new THREE.SphereGeometry(0.03, 8, 6); so.translate(sx - 0.16 + e * 0.025, sy + 0.64, sz + 0.12 + e * 0.035); B.add('dark', so); }
    const spine = new THREE.CylinderGeometry(0.025, 0.025, 0.6, 6); xform(spine, V3(sx + 0.12, sy + 0.32, sz - 0.05), [0, 0, 0.35]); B.add('bone', spine);
    for (let i = 0; i < 6; i++) {
      const rib = new THREE.TorusGeometry(0.13 - i * 0.008, 0.009, 4, 12, Math.PI * 1.2);
      xform(rib, V3(sx + 0.05 + i * 0.012, sy + 0.18 + i * 0.065, sz - 0.05), [Math.PI / 2, 0.2, 0.3 + i * 0.03]); B.add('bone', rib);
    }
    for (const [a, b, c] of [[-0.25, 0.1, 0.15], [-0.35, -0.2, -0.1], [-0.6, 0.35, 0.05]]) {
      const bone = new THREE.CylinderGeometry(0.022, 0.018, 0.46, 6); xform(bone, V3(sx + a, sy + 0.04, sz + b), [Math.PI / 2, c * 3, Math.PI / 2 + c]); B.add('bone', bone);
    }
    const spear = new THREE.CylinderGeometry(0.018, 0.018, 1.6, 6); xform(spear, V3(sx - 0.55, sy + 0.04, sz + 0.5), [Math.PI / 2, 0, 0.9]); B.add('wood', spear);
  }

  // ================================================================ ground
  {
    const g = new THREE.PlaneGeometry(260, 260, 220, 220); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, groundH(p.getX(i), p.getZ(i)));
    g.computeVertexNormals();
    B.add('ground', g);
  }

  // ================================================================ trees, roots, vines
  const crowns = [];   // [x,y,z,r]
  function tree(x, y0, z, H, rb, lean = [0, 0]) {
    const seg = 18, rad = 12;
    const g = new THREE.CylinderGeometry(rb * 0.4, rb, H, rad, seg, true);
    g.translate(0, H / 2, 0);
    const p = g.attributes.position, ph = R() * 6.3;
    for (let i = 0; i < p.count; i++) {
      let px = p.getX(i), py = p.getY(i), pz = p.getZ(i);
      const a = Math.atan2(pz, px), t = py / H;
      const butt = 1 + 1.6 * Math.exp(-py / 1.4) * Math.pow(Math.max(0, Math.cos(5 * a + ph)), 2);
      const wob = 1 + 0.08 * Math.sin(a * 3 + py * 0.7 + ph);
      px *= butt * wob; pz *= butt * wob;
      px += lean[0] * t * t * H; pz += lean[1] * t * t * H;
      p.setXYZ(i, px, py - (py < 0.01 ? 0.6 : 0), pz);
    }
    g.computeVertexNormals();
    g.translate(x, y0, z);
    B.add('bark', g);
    const top = V3(x + lean[0] * H, y0 + H, z + lean[1] * H);
    const nb = 3 + Math.floor(R() * 3);
    for (let b = 0; b < nb; b++) {
      const a = R() * 6.3, len = 4 + R() * 4, up = 0.5 + R() * 0.5, h0 = 0.72 + R() * 0.25;
      const base = V3(x + lean[0] * h0 * h0 * H, y0 + h0 * H, z + lean[1] * h0 * h0 * H);
      const end = base.clone().add(V3(Math.cos(a) * len, up * len * 0.6, Math.sin(a) * len));
      const curve = new THREE.QuadraticBezierCurve3(base, base.clone().lerp(end, 0.5).add(V3(0, len * 0.2, 0)), end);
      B.add('bark', new THREE.TubeGeometry(curve, 8, rb * 0.16, 6, false));
      crowns.push([end.x, end.y + 0.8, end.z, 2.8 + R() * 1.8]);
    }
    crowns.push([top.x, top.y + 0.5, top.z, 4 + R() * 3]);
  }
  // trees on the ground
  const treeSpots = [];
  for (let i = 0; i < 400 && treeSpots.length < 72; i++) {
    const x = (R() - 0.5) * 130, z = -95 + R() * 170;
    if (inTemple(x, z, 3)) continue;
    if (distPath(x, z) < 3.5 && z < 44) continue;
    if (z > 2 && z < 22 && Math.abs(x) < 9) continue;          // forecourt clearing
    if (treeSpots.some(t => Math.hypot(t[0] - x, t[1] - z) < 6.5)) continue;
    treeSpots.push([x, z]);
  }
  // framing trees close to the start of the take
  treeSpots.push([-4.6, 30.5], [6.8, 27.5], [-6.5, 19], [8.2, 16], [-12, 36], [11, 38]);
  for (const [x, z] of treeSpots) {
    const H = 20 + R() * 14, rb = 0.45 + R() * 0.65;
    if (inRay(V3(x, 20, z), 4)) continue;
    tree(x, groundH(x, z), z, H, rb, [(R() - 0.5) * 0.12, (R() - 0.5) * 0.12]);
  }
  // trees growing out of the temple
  tree(-14.5, 8.4, -6.5, 16, 0.7, [0.05, 0.08]);
  tree(15.5, 8.4, -5.5, 15, 0.6, [-0.06, 0.07]);
  tree(11, 13.2, -12.5, 13, 0.55, [0.04, 0.05]);
  tree(-7.5, 13.2, -12, 17, 0.9, [0.02, 0.06]);        // the strangler fig
  // strangler roots over the portal and the tiers
  const rootCurves = [
    [[-6.3, 13.4, -10.8], [-5.4, 13.0, -6], [-4.2, 12.7, -1.2], [-3.7, 12.1, 0.62], [-3.6, 10.6, 0.9], [-3.9, 8.0, 0.62], [-4.1, 5.0, 0.6], [-4.4, 3.65, 1.3], [-4.6, 3.5, 2.0]],
    [[-6.8, 13.4, -10.5], [-6.5, 12.8, -6.5], [-5.8, 12.5, -3.0], [-5.3, 12.2, 0.7], [-5.3, 10.6, 0.95], [-5.35, 9.0, 0.6], [-5.5, 6.0, 0.62], [-5.5, 3.7, 1.0]],
    [[-6.0, 13.4, -10.9], [-4.0, 13.2, -7], [-1.5, 12.8, -2.0], [0.2, 12.65, 0.4], [0.8, 12.4, 0.82], [1.0, 11.4, 1.0], [1.15, 10.4, 1.0]],
    [[-8.6, 13.3, -10.5], [-9.5, 11.0, -9.2], [-10.5, 8.6, -8.4], [-11.5, 8.5, -4.0], [-11.9, 8.2, -2.9], [-12.2, 6.0, -2.85], [-12.4, 3.7, -2.4], [-12.6, 3.65, 0.3], [-12.8, 3.4, 1.1], [-13.0, 1.5, 1.15], [-13.2, 0.0, 2.2]],
    [[-7.0, 13.3, -10.2], [-7.0, 12.0, -9.2], [-7.4, 8.7, -8.9], [-7.2, 8.5, -4.0], [-7.2, 8.0, -2.85], [-7.0, 5.0, -2.8], [-6.8, 3.7, -2.2], [-6.6, 3.6, 0.8], [-6.5, 2.0, 1.12], [-6.3, 0.0, 2.6]],
  ];
  rootCurves.forEach((pts, i) => {
    const c = new THREE.CatmullRomCurve3(pts.map(p => V3(...p)));
    B.add('root', new THREE.TubeGeometry(c, 90, i < 2 ? 0.22 : 0.16, 8, false));
    if (i < 3) {   // thinner side roots
      for (let k = 0; k < 3; k++) {
        const t = 0.45 + k * 0.15, p0 = c.getPoint(t);
        const sideC = new THREE.CatmullRomCurve3([p0, p0.clone().add(V3((R() - 0.5) * 1.2, -1.2, 0.15)), p0.clone().add(V3((R() - 0.5) * 1.6, -2.6 - R() * 1.5, 0.1))]);
        B.add('root', new THREE.TubeGeometry(sideC, 20, 0.06, 5, false));
      }
    }
  });
  // hanging lianas and vines in front of the facade
  const vineLeafPts = [];
  function liana(top, len, sag, r, leafy) {
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      pts.push(V3(top.x + Math.sin(t * 3 + top.x) * sag, top.y - t * len, top.z + Math.sin(t * 2.3 + top.z) * sag * 0.6));
    }
    const c = new THREE.CatmullRomCurve3(pts);
    B.add('root', new THREE.TubeGeometry(c, 24, r, 4, false));
    if (leafy) for (let i = 0; i < leafy; i++) vineLeafPts.push(c.getPoint(0.05 + R() * 0.95));
  }
  for (const x of [-1.25, -0.85, 0.95, 1.35, -2.4, 2.6, -3.2]) {
    const len = 1.6 + R() * 2.6;
    liana(V3(x, 9.65, 0.98 + R() * 0.15), len, 0.06, 0.02, 9);
  }
  for (let i = 0; i < 18; i++) {
    const x = (R() - 0.5) * 44; if (Math.abs(x) < 5.5) continue;
    liana(V3(x, 8.3, -2.6 + R() * 0.2), 1.5 + R() * 3.5, 0.08, 0.025, 8);
    liana(V3(x * 0.8, 3.5, 1.05), 0.8 + R() * 2.0, 0.05, 0.02, 5);
  }
  for (let i = 0; i < 46; i++) {
    const x = (R() - 0.5) * 70, z = -10 + R() * 60;
    if (inTemple(x, z, 1) || distPath(x, z) < 2.2) continue;
    liana(V3(x, 18 + R() * 8, z), 10 + R() * 12, 0.5, 0.035 + R() * 0.03, 0);
  }
  // hanging roots in the corridor and the room
  for (const gz of L.gaps) for (let k = 0; k < 4; k++) {
    const p = V3((R() - 0.5) * 0.6, L.capY + 0.1, gz + (R() - 0.5) * 0.5);
    const c = new THREE.CatmullRomCurve3([p, p.clone().add(V3((R() - 0.5) * 0.3, -0.6 - R() * 0.4, (R() - 0.5) * 0.3)), p.clone().add(V3((R() - 0.5) * 0.5, -1.0 - R() * 1.6, (R() - 0.5) * 0.4))]);
    B.add('root', new THREE.TubeGeometry(c, 16, 0.012 + R() * 0.015, 4, false));
  }
  for (let k = 0; k < 10; k++) {
    const p = V3(hole.x + (R() - 0.5) * 1.6, L.roomRoof + 0.05, hole.z + (R() - 0.5) * 1.6);
    const c = new THREE.CatmullRomCurve3([p, p.clone().add(V3((R() - 0.5) * 0.3, -0.8, 0.1)), p.clone().add(V3((R() - 0.5) * 0.6, -1.4 - R() * 2.2, (R() - 0.5) * 0.4))]);
    B.add('root', new THREE.TubeGeometry(c, 16, 0.015 + R() * 0.02, 4, false));
  }

  B.build(group, M, castFlags);

  // ================================================================ foliage (instanced cards)
  const texCluster = leafClusterTex(), texBig = bigLeafTex(), texFern = fernTex(), texGrass = grassTex(), texLitter = litterTex();
  const fol = (map, wind, trans, rough = 0.7) => patch(new THREE.MeshStandardMaterial({ map, alphaTest: 0.42, alphaToCoverage: true, side: THREE.DoubleSide, roughness: rough }),
    { defines: { FOLIAGE: '' }, uniforms: { uWind: { value: wind }, uTrans: { value: trans } } });
  const MF = {
    cluster: fol(texCluster, 0.05, 0.55, 0.65), big: fol(texBig, 0.035, 0.6, 0.55), fern: fol(texFern, 0.05, 0.5),
    grass: fol(texGrass, 0.08, 0.4), vine: fol(texCluster, 0.03, 0.5, 0.65),
    litter: patch(new THREE.MeshStandardMaterial({ map: texLitter, alphaTest: 0.5, roughness: 0.85 })),
  };
  function cardGeo(w, h, bend, cup, center = false, sx = 2, sy = 6) {
    const g = new THREE.PlaneGeometry(w, h, sx, sy);
    if (!center) g.translate(0, h / 2, 0);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), v = center ? y / h + 0.5 : y / h;
      p.setZ(i, bend * v * v * h + cup * (x / w) * (x / w) * w);
    }
    g.computeVertexNormals();
    return g;
  }
  const G = {
    cluster: cardGeo(1, 1, 0, 0.12, true, 2, 2),
    big: cardGeo(0.5, 1, 0.35, 0.12),
    fern: cardGeo(0.5, 1, 0.55, 0.08),
    grass: mergeGeometries([cardGeo(1, 1, 0.1, 0), cardGeo(1, 1, 0.1, 0).rotateY(Math.PI / 2)]),
    litter: new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
  };
  const lists = { cluster: [], big: [], fern: [], grass: [], vine: [], litter: [] };
  const q = new THREE.Quaternion(), e = new THREE.Euler(), s3 = V3(1, 1, 1), c3 = new THREE.Color();
  const put = (k, pos, rx, ry, rz, s, bright = 1, hue = 0) => {
    q.setFromEuler(e.set(rx, ry, rz, 'YXZ'));
    const col = c3.setRGB(bright * (1 + hue * 0.12), bright, bright * (1 - hue * 0.2)).clone();
    lists[k].push([new THREE.Matrix4().compose(pos, q.clone(), s3.set(s, s, s).clone()), col]);
  };
  const plantBig = (x, y, z, size, n = 6) => {
    for (let i = 0; i < n; i++) put('big', V3(x, y, z), 0.25 + R() * 0.75, i / n * 6.28 + R() * 0.7, (R() - 0.5) * 0.3, size * (0.65 + R() * 0.5), 0.8 + R() * 0.4, (R() - 0.5));
  };
  const plantFern = (x, y, z, size, n = 10) => {
    for (let i = 0; i < n; i++) put('fern', V3(x, y, z), 0.55 + R() * 0.6, i / n * 6.28 + R() * 0.5, (R() - 0.5) * 0.3, size * (0.7 + R() * 0.45), 0.8 + R() * 0.45, (R() - 0.5));
  };
  const plantGrass = (x, y, z, size) => put('grass', V3(x, y, z), (R() - 0.5) * 0.2, R() * 6.3, (R() - 0.5) * 0.2, size, 0.75 + R() * 0.5, R() - 0.3);

  // canopy
  for (const [cx, cy, cz, cr] of crowns) {
    const n = Math.floor(cr * 5.5);
    for (let i = 0; i < n; i++) {
      const a = R() * 6.28, u = R() * 2 - 1, rr = cr * (0.55 + 0.45 * Math.cbrt(R()));
      const p = V3(cx + Math.cos(a) * Math.sqrt(1 - u * u) * rr, cy + u * rr * 0.45, cz + Math.sin(a) * Math.sqrt(1 - u * u) * rr);
      if (inRay(p, 3.0)) continue;
      put('cluster', p, R() * 6.3, R() * 6.3, R() * 6.3, 2.4 + R() * 2.2, 0.7 + R() * 0.5, (R() - 0.5) * 1.2);
    }
  }
  for (let x = -62; x < 62; x += 2.3) for (let z = -75; z < 66; z += 2.3) {
    const px = x + (R() - 0.5) * 2, pz = z + (R() - 0.5) * 2;
    const n = noise2(px * 0.06, pz * 0.06) * 0.7 + noise2(px * 0.2, pz * 0.2) * 0.3;
    if (n < 0.16) continue;
    const p = V3(px, 20 + R() * 12 + n * 4, pz);
    if (inRay(p, 3.2)) continue;
    put('cluster', p, R() * 6.3, R() * 6.3, R() * 6.3, 2.8 + R() * 2.4, 0.65 + R() * 0.5, (R() - 0.5) * 1.2);
  }
  for (let x = -60; x < 60; x += 3.1) for (let z = -70; z < 62; z += 3.1) {
    const px = x + (R() - 0.5) * 3, pz = z + (R() - 0.5) * 3;
    if (noise2(px * 0.045 + 9, pz * 0.045) < 0.25) continue;
    const p = V3(px, 30 + R() * 7, pz);
    if (inRay(p, 3.6)) continue;
    put('cluster', p, R() * 6.3, R() * 6.3, R() * 6.3, 3.5 + R() * 3, 0.6 + R() * 0.5, (R() - 0.5) * 1.2);
  }
  // creeping leaves on the facade
  for (let i = 0; i < 520; i++) {
    let x, y, z;
    const k = R();
    if (k < 0.35) { x = (R() - 0.5) * 11; y = 3.7 + R() * 9; z = 0.54 + R() * 0.03; if (Math.abs(x) < 2.0 && y < 7.5) continue; if (Math.abs(x) < 2.3 && y > 7.3 && y < 9.6 && R() < 0.8) continue; }
    else if (k < 0.65) { x = (R() < 0.5 ? -1 : 1) * (5 + R() * 19); y = 3.7 + Math.pow(R(), 0.6) * 4.6; z = -2.95; }
    else if (k < 0.9) { x = (R() < 0.5 ? -1 : 1) * (4.3 + R() * 25.5); y = Math.pow(R(), 0.7) * 3.5; z = 1.04; }
    else { x = (R() < 0.5 ? -1 : 1) * (2 + R() * 17); y = 8.5 + Math.pow(R(), 0.6) * 4.6; z = -8.95; }
    put('vine', V3(x, y, z), 0, 0, R() * 6.3, 0.5 + R() * 1.1, 0.7 + R() * 0.5, R() - 0.5);
  }
  // understory on the forest floor
  for (let i = 0; i < 5200; i++) {
    const x = (R() - 0.5) * 110, z = -40 + R() * 105;
    if (inTemple(x, z, 0.5)) continue;
    if (z > 0 && z < 8 && Math.abs(x) < 5.5) continue;              // stairs
    const dp = distPath(x, z);
    if (dp < 1.3 && z < 40) continue;
    const n = noise2(x * 0.15 + 3, z * 0.15);
    const y = groundH(x, z);
    const near = smooth(9, 2, dp);
    const k = R();
    if (k < 0.33) { if (n > 0.3 - near * 0.25) plantBig(x, y, z, 1.1 + R() * 1.3); }
    else if (k < 0.7) { if (n > 0.22 - near * 0.2) plantFern(x, y, z, 0.8 + R() * 0.8); }
    else plantGrass(x, y, z, 0.5 + R() * 0.6);
  }
  for (let i = 0; i < 1800; i++) {
    const z = 1 + R() * 34, x = pathX(z) + (R() - 0.5) * 26;
    if (z < 8.5 && Math.abs(x) < 5.6) continue;
    if (distPath(x, z) < 1.1) continue;
    const y = groundH(x, z), k = R();
    if (k < 0.45) plantGrass(x, y, z, 0.35 + R() * 0.5);
    else if (k < 0.85) plantFern(x, y, z, 0.5 + R() * 0.6, 8);
    else plantBig(x, y, z, 0.8 + R() * 0.9, 5);
  }
  // hero foliage the camera brushes past at the start
  plantBig(3.3, groundH(3.3, 28.4), 28.4, 2.1, 7);
  plantBig(0.4, groundH(0.4, 29.0), 29.0, 1.8, 6);
  plantFern(2.9, groundH(2.9, 29.5), 29.5, 1.3, 11);
  plantBig(-0.4, groundH(-0.4, 26.5), 26.5, 2.0, 7);
  plantBig(2.6, groundH(2.6, 24.6), 24.6, 1.7, 6);
  plantFern(-1.2, groundH(-1.2, 22.0), 22.0, 1.4, 12);
  plantFern(2.2, groundH(2.2, 19.5), 19.5, 1.2, 10);
  plantBig(-2.2, groundH(-2.2, 17.0), 17.0, 1.9, 7);
  plantBig(3.1, groundH(3.1, 13.6), 13.6, 1.6, 6);
  // plants on the temple ledges and stairs
  for (let i = 0; i < 420; i++) {
    const t = tiers[Math.floor(R() * 4)];
    const x = t[0] + R() * (t[1] - t[0]), z = t[5] - R() * 2.2;
    if (Math.abs(x) < 5.6 && t[3] < 13) continue;
    const k = R();
    if (k < 0.5) plantFern(x, t[3], z, 0.6 + R() * 0.7, 8); else if (k < 0.75) plantBig(x, t[3], z, 0.8 + R() * 0.9, 5); else plantGrass(x, t[3], z, 0.4 + R() * 0.4);
  }
  for (let i = 0; i < 60; i++) {
    const s = Math.floor(R() * 10), x = (R() < 0.5 ? -1 : 1) * (2.2 + R() * 1.8), z = 7 - 0.6 * s - 0.1 - R() * 0.2;
    plantGrass(x, 0.36 * (s + 1), z, 0.25 + R() * 0.3);
  }
  for (let i = 0; i < 26; i++) plantGrass((R() - 0.5) * 6, 3.6, 0.55 + R() * 0.4, 0.2 + R() * 0.25);
  for (let i = 0; i < 60; i++) {
    const x = (R() < 0.5 ? -1 : 1) * (1.9 + R() * 3.0), y = 12.6 + R() * 0.2, z = -1 + R() * 1.6;
    if (R() < 0.6) plantFern(x, y, z, 0.6 + R() * 0.5, 7); else plantGrass(x, y, z, 0.4);
  }
  // vine leaves
  for (const p of vineLeafPts) put('vine', p, R() * 6.3, R() * 6.3, R() * 6.3, 0.28 + R() * 0.28, 0.8 + R() * 0.4, R() - 0.5);
  // litter on the forest floor
  for (let i = 0; i < 2400; i++) {
    const x = (R() - 0.5) * 70, z = -5 + R() * 55;
    if (inTemple(x, z, 0) || (z > 0 && z < 8 && Math.abs(x) < 5)) continue;
    put('litter', V3(x, groundH(x, z) + 0.03, z), 0, R() * 6.3, 0, 0.6 + R() * 0.8, 0.7 + R() * 0.6, 0);
  }
  for (const k in lists) {
    const L2 = lists[k]; if (!L2.length) continue;
    const im = new THREE.InstancedMesh(G[k === 'vine' ? 'cluster' : k], MF[k], L2.length);
    L2.forEach(([m, c], i) => { im.setMatrixAt(i, m); im.setColorAt(i, c); });
    im.castShadow = k !== 'litter' && k !== 'grass';
    im.receiveShadow = true;
    im.frustumCulled = false;
    group.add(im);
  }

  // ================================================================ sky dome
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { uSunDir: U.uSunDir, uSunCol: U.uSunCol },
    vertexShader: `varying vec3 vDir; void main(){ vDir = position; vec4 p = modelViewMatrix*vec4(position,1.0); gl_Position = projectionMatrix*p; }`,
    fragmentShader: `uniform vec3 uSunDir, uSunCol; varying vec3 vDir;
      void main(){
        vec3 d = normalize(vDir); float s = max(dot(d, uSunDir), 0.0);
        vec3 zen = vec3(0.34, 0.50, 0.68)*1.5, hor = vec3(0.70, 0.78, 0.72)*1.45;
        vec3 c = mix(hor, zen, smoothstep(0.0, 0.7, d.y));
        c += uSunCol*(pow(s, 5.0)*2.2 + pow(s, 48.0)*6.0 + smoothstep(0.9993, 0.9997, s)*40.0);
        c *= mix(0.35, 1.0, smoothstep(-0.15, 0.08, d.y));
        gl_FragColor = vec4(c, 1.0);
      }`,
  }));
  sky.frustumCulled = false; sky.renderOrder = -10;
  scene.add(sky);

  // ================================================================ lights
  const sun = new THREE.DirectionalLight(new THREE.Color(U.uSunCol.value.x, U.uSunCol.value.y, U.uSunCol.value.z), U.uSunI.value);
  sun.target.position.set(0, 0, -8);
  sun.position.copy(sun.target.position).addScaledVector(U.uSunDir.value, 110);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  const sc = sun.shadow.camera;
  sc.left = -48; sc.right = 48; sc.top = 62; sc.bottom = -62; sc.near = 40; sc.far = 190;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025;
  scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(new THREE.Color(0.62, 0.74, 0.70), new THREE.Color(0.20, 0.17, 0.09), 1.25);
  scene.add(hemi);

  // bounce lights (analytic, see bounce() in shared.js)
  const bp = U.uBP.value, bc = U.uBC.value;
  const down = U.uSunDir.value.clone().negate();
  L.gaps.forEach((gz, i) => {
    const floorY = gz < -11 ? fc - 0.3 * Math.min(10, (-11 - gz) / 0.6) : fc;
    const t = (L.capY - floorY) / -down.y;
    bp[i].set(down.x * t, floorY + 0.4, gz + down.z * t, 1.5);
    bc[i].set(0.13, 0.095, 0.06);
  });
  bp[4].set(L.idol.x, L.idol.y, L.idol.z + 0.4, 2.4); bc[4].set(0.55, 0.36, 0.14);
  bp[5].set(0.2, fr + 0.5, iz + 2.2, 4.5); bc[5].set(0.16, 0.10, 0.04);
  bp[6].set(hole.x, 7.5, hole.z, 5.0); bc[6].set(0.02, 0.025, 0.03);
  bp[7].set(0, 6.0, -2.0, 3.0); bc[7].set(0.03, 0.035, 0.03);

  return { sun, sky, hole, envTex };
}
