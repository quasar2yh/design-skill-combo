// 프리미티브 조합 하드서피스 모델. 적 드론은 [선체, 발광부] 두 머티리얼 그룹을 가진 단일 지오메트리로 합쳐
// 타입당 InstancedMesh 하나로 그린다. 앞쪽은 +Z.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { makeFlashMaterial } from './fx.js';

const PI = Math.PI;

function T(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  return new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
    new THREE.Vector3(sx, sy, sz));
}

function P(geo, m) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (m) g.applyMatrix4(m);
  for (const k of Object.keys(g.attributes)) {
    if (k !== 'position' && k !== 'normal' && k !== 'uv') g.deleteAttribute(k);
  }
  return g;
}

function slots(hull, glow) {
  const h = mergeGeometries(hull, false);
  const g = mergeGeometries(glow, false);
  const out = mergeGeometries([h, g], true);
  out.computeBoundingSphere();
  return out;
}

export function chargerGeometry() {
  const hull = [
    P(new THREE.OctahedronGeometry(0.5, 0), T(0, 0, 0, 0, 0, 0, 0.8, 0.42, 1.15)),
    P(new THREE.BoxGeometry(0.55, 0.05, 0.34), T(0.47, 0, -0.12, 0, 0, -0.28)),
    P(new THREE.BoxGeometry(0.55, 0.05, 0.34), T(-0.47, 0, -0.12, 0, 0, 0.28)),
    P(new THREE.CylinderGeometry(0.13, 0.18, 0.28, 10), T(0, 0, -0.52, PI / 2, 0, 0)),
  ];
  const glow = [
    P(new THREE.BoxGeometry(0.24, 0.06, 0.16), T(0, 0.12, 0.2)),
    P(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 10), T(0, 0, -0.67, PI / 2, 0, 0)),
    P(new THREE.BoxGeometry(0.08, 0.07, 0.36), T(0.74, -0.08, -0.12, 0, 0, -0.28)),
    P(new THREE.BoxGeometry(0.08, 0.07, 0.36), T(-0.74, -0.08, -0.12, 0, 0, 0.28)),
  ];
  return slots(hull, glow);
}

export function sniperGeometry() {
  const hull = [
    P(new RoundedBoxGeometry(0.5, 0.3, 0.78, 2, 0.07)),
    P(new THREE.CylinderGeometry(0.045, 0.055, 0.85, 8), T(0, 0.02, 0.78, PI / 2, 0, 0)),
    P(new THREE.CylinderGeometry(0.1, 0.1, 0.52, 10), T(0.34, -0.03, -0.04, PI / 2, 0, 0)),
    P(new THREE.CylinderGeometry(0.1, 0.1, 0.52, 10), T(-0.34, -0.03, -0.04, PI / 2, 0, 0)),
    P(new THREE.BoxGeometry(0.12, 0.1, 0.3), T(0, 0.2, 0.12)),
    P(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 4), T(0.12, 0.38, -0.25)),
  ];
  const glow = [
    P(new THREE.SphereGeometry(0.075, 10, 8), T(0, 0.02, 1.22)),
    P(new THREE.BoxGeometry(0.36, 0.045, 0.05), T(0, 0.07, 0.4)),
    P(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 10), T(0.34, -0.03, -0.31, PI / 2, 0, 0)),
    P(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 10), T(-0.34, -0.03, -0.31, PI / 2, 0, 0)),
    P(new THREE.SphereGeometry(0.04, 6, 4), T(0.12, 0.64, -0.25)),
  ];
  return slots(hull, glow);
}

export function splitterGeometry() {
  const hull = [
    P(new THREE.SphereGeometry(0.56, 18, 8, 0, PI * 2, 0, PI * 0.5), T(0, 0.08, 0)),
    P(new THREE.SphereGeometry(0.56, 18, 8, 0, PI * 2, PI * 0.5, PI * 0.5), T(0, -0.08, 0)),
    P(new THREE.BoxGeometry(0.16, 0.36, 0.24), T(0.58, 0, 0)),
    P(new THREE.BoxGeometry(0.16, 0.36, 0.24), T(-0.58, 0, 0)),
    P(new THREE.BoxGeometry(0.09, 0.09, 0.3), T(0.2, 0, 0.56)),
    P(new THREE.BoxGeometry(0.09, 0.09, 0.3), T(-0.2, 0, 0.56)),
  ];
  const glow = [
    P(new THREE.SphereGeometry(0.44, 16, 10)),
    P(new THREE.TorusGeometry(0.52, 0.025, 6, 32), T(0, 0, 0, PI / 2, 0, 0)),
  ];
  return slots(hull, glow);
}

// ── 플레이어 정비 로봇 ─────────────────────────────────────────
export function buildPlayer(cyan) {
  const white = new THREE.MeshStandardMaterial({ color: 0xd4d9df, metalness: 0.3, roughness: 0.42 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x262a31, metalness: 0.6, roughness: 0.5 });
  const stripe = new THREE.MeshStandardMaterial({ color: 0x1c7f8c, metalness: 0.3, roughness: 0.5 });
  const glow = new THREE.MeshBasicMaterial({ color: cyan.clone().multiplyScalar(3.0) });
  const mats = [white, dark, stripe, glow];

  const root = new THREE.Group();
  const lower = new THREE.Group();
  const upper = new THREE.Group();
  root.add(lower, upper);
  const add = (parent, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    m.castShadow = true; m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  // 하체: 궤도형 섀시
  add(lower, new RoundedBoxGeometry(0.78, 0.3, 0.86, 2, 0.08), white, 0, 0.38, 0);
  add(lower, new RoundedBoxGeometry(0.24, 0.38, 1.04, 2, 0.1), dark, 0.5, 0.22, 0);
  add(lower, new RoundedBoxGeometry(0.24, 0.38, 1.04, 2, 0.1), dark, -0.5, 0.22, 0);
  add(lower, new THREE.BoxGeometry(0.06, 0.06, 0.6), glow, 0.63, 0.3, 0);
  add(lower, new THREE.BoxGeometry(0.06, 0.06, 0.6), glow, -0.63, 0.3, 0);
  add(lower, new THREE.CylinderGeometry(0.22, 0.26, 0.2, 14), dark, 0, 0.6, 0);
  // 상체: 커서를 향해 회전
  add(upper, new RoundedBoxGeometry(0.78, 0.5, 0.56, 2, 0.1), white, 0, 0.93, 0);
  add(upper, new THREE.BoxGeometry(0.8, 0.08, 0.58), stripe, 0, 0.8, 0);
  add(upper, new THREE.BoxGeometry(0.3, 0.06, 0.02), glow, 0, 1.0, 0.285);
  add(upper, new RoundedBoxGeometry(0.38, 0.26, 0.34, 2, 0.06), white, 0, 1.3, 0.04);
  add(upper, new THREE.BoxGeometry(0.3, 0.08, 0.02), glow, 0, 1.32, 0.215);
  add(upper, new THREE.SphereGeometry(0.13, 12, 8), dark, 0.46, 1.0, 0);
  add(upper, new THREE.BoxGeometry(0.17, 0.17, 0.42), dark, 0.46, 0.98, 0.22);
  const gun = new THREE.Group();
  gun.position.set(0.46, 1.0, 0.5);
  upper.add(gun);
  add(gun, new RoundedBoxGeometry(0.2, 0.22, 0.5, 2, 0.05), white, 0, 0, 0);
  add(gun, new THREE.CylinderGeometry(0.05, 0.065, 0.42, 10), dark, 0, 0, 0.42, PI / 2);
  add(gun, new THREE.TorusGeometry(0.06, 0.018, 6, 14), glow, 0, 0, 0.63);
  add(gun, new THREE.BoxGeometry(0.04, 0.05, 0.34), glow, 0.105, 0.03, 0);
  add(upper, new THREE.BoxGeometry(0.14, 0.14, 0.4), dark, -0.46, 0.88, 0.14);
  add(upper, new THREE.BoxGeometry(0.05, 0.16, 0.12), white, -0.42, 0.88, 0.38);
  add(upper, new THREE.BoxGeometry(0.05, 0.16, 0.12), white, -0.5, 0.88, 0.38);
  add(upper, new THREE.CylinderGeometry(0.15, 0.15, 0.5, 12), dark, 0, 1.0, -0.38);
  add(upper, new THREE.CylinderGeometry(0.012, 0.012, 0.55, 4), dark, -0.22, 1.5, -0.3);
  add(upper, new THREE.SphereGeometry(0.04, 8, 6), glow, -0.22, 1.79, -0.3);

  return { root, lower, upper, gun, gunBaseZ: 0.5, muzzleLocal: new THREE.Vector3(0.46, 1.0, 1.15), mats };
}

// ── 보스 "관제 코어" ──────────────────────────────────────────
export function buildBoss() {
  const hull = makeFlashMaterial({ color: 0x3d434c, metalness: 0.65, roughness: 0.38 }, { mode: 'uniform', gain: 2.0 });
  const coreColor = new THREE.Color('#ff2a3c');
  const core = new THREE.MeshBasicMaterial({ color: coreColor.clone().multiplyScalar(3) });
  const trim = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff4a5a').multiplyScalar(2.2) });

  const g = new THREE.Group();
  const coreMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 1), core);
  g.add(coreMesh);
  const shell = new THREE.Group();
  g.add(shell);
  const plates = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * PI * 2;
    const p = new THREE.Group();
    p.rotation.y = a;
    const plate = new THREE.Mesh(new RoundedBoxGeometry(0.95, 1.35, 0.3, 2, 0.08), hull);
    plate.position.set(0, 0, 1.2);
    plate.rotation.x = -0.12;
    plate.castShadow = true;
    const light = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.07, 0.04), trim);
    light.position.set(0, 0.25, 1.37);
    light.rotation.x = -0.12;
    p.add(plate, light);
    shell.add(p);
    plates.push({ plate, light });
  }
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.75, 0.38, 8), hull);
  crown.position.y = 1.0; crown.castShadow = true;
  g.add(crown);
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.5, 0.1), hull);
    const a = (i / 4) * PI * 2 + PI / 4;
    s.position.set(Math.sin(a) * 0.42, 1.38, Math.cos(a) * 0.42);
    s.castShadow = true;
    g.add(s);
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.13, 8, 36), hull);
  ring.rotation.x = PI / 2; ring.position.y = -0.78; ring.castShadow = true;
  g.add(ring);
  const thr = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.05, 6, 36), trim);
  thr.rotation.x = PI / 2; thr.position.y = -0.92;
  g.add(thr);
  return { group: g, shell, plates, coreMesh, coreMat: core, coreColor, hullMat: hull, trimMat: trim };
}
