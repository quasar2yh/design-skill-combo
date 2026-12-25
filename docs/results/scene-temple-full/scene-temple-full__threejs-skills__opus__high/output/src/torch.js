// 횃불과 화로: 몸체(메시) + 불꽃(빌보드) + 빛 번짐 + 점광원
import * as THREE from "three";
import { makeFlameMaterial, makeGlowMaterial } from "./materials.js";
import { chippedBlock } from "./geometry.js";

const iron = new THREE.MeshStandardMaterial({ color: 0x2a2420, metalness: 0.7, roughness: 0.55 });
const wood = new THREE.MeshStandardMaterial({ color: 0x3b2716, roughness: 0.9 });
const charcoal = new THREE.MeshStandardMaterial({ color: 0x120c08, roughness: 1, emissive: 0xff4010, emissiveIntensity: 0 });

const flameGeo = new THREE.PlaneGeometry(0.34, 0.66).translate(0, 0.31, 0);
const glowGeo = new THREE.PlaneGeometry(1, 1);

function makeLight(shadow) {
  const light = new THREE.PointLight(0xff9c55, 0, 14, 2);
  if (shadow) {
    light.castShadow = true;
    light.shadow.mapSize.set(512, 512);
    light.shadow.bias = -0.004;
    light.shadow.normalBias = 0.03;
    light.shadow.radius = 3;
    light.shadow.camera.near = 0.1;
    light.shadow.camera.far = 11;
    light.shadow.autoUpdate = false;
    light.shadow.needsUpdate = true;
  }
  return light;
}

export function makeTorch({ pos, normal, seed, shadow = false }) {
  const group = new THREE.Group();
  const up = new THREE.Vector3(0, 1, 0);
  const n = normal.clone().normalize();
  // 벽 고정 쇠붙이
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, 0.03), iron);
  plate.position.copy(pos).addScaledVector(n, 0.015);
  plate.lookAt(plate.position.clone().add(n));
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.2), iron);
  arm.position.copy(pos).addScaledVector(n, 0.11).addScaledVector(up, -0.04);
  arm.lookAt(arm.position.clone().add(n));
  // 기울어진 나무 손잡이
  const dir = n.clone().multiplyScalar(Math.sin(0.38)).addScaledVector(up, Math.cos(0.38)).normalize();
  const stickBase = pos.clone().addScaledVector(n, 0.14).addScaledVector(up, -0.22);
  const stickLen = 0.6;
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.022, stickLen, 8), wood);
  stick.position.copy(stickBase).addScaledVector(dir, stickLen / 2);
  stick.quaternion.setFromUnitVectors(up, dir);
  const cupPos = stickBase.clone().addScaledVector(dir, stickLen);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.045, 0.13, 12, 1, true), iron);
  cup.material = iron;
  cup.position.copy(cupPos);
  cup.quaternion.setFromUnitVectors(up, dir);
  const coal = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 6), charcoal.clone());
  coal.position.copy(cupPos).addScaledVector(up, 0.03);
  coal.scale.set(1, 0.6, 1);
  for (const m of [plate, arm, stick, cup]) { m.castShadow = true; m.receiveShadow = true; }
  group.add(plate, arm, stick, cup, coal);

  const flameBase = cupPos.clone().addScaledVector(up, 0.04);
  const flameMat = makeFlameMaterial(seed);
  const flame = new THREE.Mesh(flameGeo, flameMat);
  flame.position.copy(flameBase);
  flame.renderOrder = 5;
  const flame2 = new THREE.Mesh(flameGeo, makeFlameMaterial(seed + 0.37));
  flame2.position.copy(flameBase);
  flame2.scale.set(0.7, 0.8, 0.7);
  flame2.renderOrder = 5;
  const glow = new THREE.Mesh(glowGeo, makeGlowMaterial(0xff7a2a, 0.14));
  glow.position.copy(flameBase).addScaledVector(up, 0.2);
  glow.scale.setScalar(1.5);
  glow.renderOrder = 6;
  group.add(flame, flame2, glow);

  const light = makeLight(shadow);
  const lightBase = flameBase.clone().addScaledVector(up, 0.22).addScaledVector(n, 0.12);
  light.position.copy(lightBase);

  return { group, flame, flame2, glow, light, lightBase, flameBase, coal, seed, power: 6, flameScale: 1 };
}

export function makeBrazier({ pos, seed, stoneMat }) {
  const group = new THREE.Group();
  const ped = new THREE.Mesh(chippedBlock(0.42, 1.1, 0.42, seed, 0.04), stoneMat);
  ped.position.set(pos.x, 0.55, pos.z);
  ped.castShadow = true; ped.receiveShadow = true;
  const prof = [[0.0, 0], [0.12, 0], [0.14, 0.03], [0.26, 0.12], [0.29, 0.2], [0.27, 0.21], [0.24, 0.14], [0.0, 0.1]].map(([x, y]) => new THREE.Vector2(x, y));
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(prof, 24), iron);
  bowl.position.set(pos.x, 1.1, pos.z);
  bowl.castShadow = true;
  const coal = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 6), charcoal.clone());
  coal.position.set(pos.x, 1.24, pos.z);
  coal.scale.set(1, 0.3, 1);
  group.add(ped, bowl, coal);
  const flameBase = new THREE.Vector3(pos.x, 1.25, pos.z);
  const flame = new THREE.Mesh(flameGeo, makeFlameMaterial(seed));
  flame.position.copy(flameBase);
  flame.scale.setScalar(1.25);
  flame.renderOrder = 5;
  const flame2 = new THREE.Mesh(flameGeo, makeFlameMaterial(seed + 0.51));
  flame2.position.copy(flameBase).add(new THREE.Vector3(0.06, 0, 0.03));
  flame2.scale.setScalar(1.4);
  flame2.renderOrder = 5;
  const glow = new THREE.Mesh(glowGeo, makeGlowMaterial(0xff7a2a, 0.16));
  glow.position.copy(flameBase).add(new THREE.Vector3(0, 0.4, 0));
  glow.scale.setScalar(2.0);
  glow.renderOrder = 6;
  group.add(flame, flame2, glow);
  const light = makeLight(false);
  const lightBase = flameBase.clone().add(new THREE.Vector3(0, 0.45, 0.15));
  light.position.copy(lightBase);
  return { group, flame, flame2, glow, light, lightBase, flameBase, coal, seed, power: 7, flameScale: 1.25 };
}
