import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Sfx } from './audio.js';
import {
  makeFloorTextures, makeCrateTexture, makeGlowTexture, makeScorchTexture, makePlanetTexture, breachOutline,
} from './textures.js';

// =====================================================================
// 설정
// =====================================================================
const DEBUG = new URLSearchParams(location.search).has('debug');
const GAME_TIME = 180;
const AX = 30, AZ = 19;            // 이동 가능한 갑판 반경
const FLOOR_W = 64, FLOOR_D = 42;
const PLAYER_R = 0.6;
const PLAYER_SPEED = 8.6;
const PLAYER_MAXHP = 100;
const DASH_SPEED = 27, DASH_TIME = 0.16, DASH_CD = 1.25, DASH_IFRAME = 0.28;
const EMP_RADIUS = 13;
const BULLET_SPEED = 44, BULLET_RANGE = 24;
const MAX_ALIVE = 110;
const WEAPON_KILLS = [0, 25, 70, 150, 260];
const WEAPONS = [
  { rate: 7, shots: [[0, 0]] },
  { rate: 8, shots: [[-0.22, 0], [0.22, 0]] },
  { rate: 8.5, shots: [[0, -0.12], [0, 0], [0, 0.12]] },
  { rate: 8.5, shots: [[-0.2, -0.05], [0.2, 0.05], [0, -0.2], [0, 0.2]] },
  { rate: 9, shots: [[0, -0.26], [0, -0.13], [0, 0], [0, 0.13], [0, 0.26]] },
];
const DEFS = {
  swarm:   { hp: 1,  speed: 6.6, r: 0.5,  dmg: 10,  score: 10,  emp: 1.7, cost: 1, accel: 5,  mass: 1 },
  heavy:   { hp: 7,  speed: 4.0, r: 0.95, dmg: 16, score: 45,  emp: 4,   cost: 4, accel: 3,  mass: 4 },
  gunner:  { hp: 3,  speed: 4.6, r: 0.7,  dmg: 10, score: 30,  emp: 3,   cost: 3, accel: 4,  mass: 2 },
  bomber:  { hp: 2,  speed: 5.6, r: 0.6,  dmg: 0,  score: 35,  emp: 3,   cost: 3, accel: 6,  mass: 1.5 },
  carrier: { hp: 120, speed: 2.0, r: 2.0,  dmg: 20, score: 600, emp: 30,  cost: 0, accel: 1.5, mass: 30 },
};
const DROP_CHANCE = { swarm: 0.012, heavy: 0.12, gunner: 0.07, bomber: 0.06, carrier: 1 };

const OBST = [
  { x: -18, z: -7, w: 3, d: 2 }, { x: 18, z: 7, w: 3, d: 2 },
  { x: -3, z: -11.5, w: 4, d: 2 }, { x: 4, z: 11.5, w: 4, d: 2 },
  { x: -22, z: 9, w: 2, d: 2 }, { x: 23, z: -11, w: 2, d: 2 },
  { x: 8, z: 2.5, w: 1.6, d: 1.6, h: 1.2 }, { x: -14, z: 13, w: 2, d: 3 },
  { x: 11, z: -15, w: 3, d: 2 },
].map((o) => ({ ...o, h: o.h || 1.6, minX: o.x - o.w / 2, maxX: o.x + o.w / 2, minZ: o.z - o.d / 2, maxZ: o.z + o.d / 2 }));
const BREACHES = [{ x: -9, z: 5, r: 2.6 }, { x: 14, z: -5.5, r: 2.0 }];
const CANISTER_POS = [[-12, -3], [5, -8], [-3, 8.5], [17, 2], [-24, -12], [24, 13], [-25, 3], [26, -3]];
const HATCHES = [
  { x: -18, z: -AZ, side: 'n' }, { x: 6, z: -AZ, side: 'n' },
  { x: -6, z: AZ, side: 's' }, { x: 18, z: AZ, side: 's' },
  { x: -AX, z: -6, side: 'w' }, { x: -AX, z: 8, side: 'w' },
  { x: AX, z: -8, side: 'e' }, { x: AX, z: 6, side: 'e' },
];
const PHASES = [
  { t: 0.5, text: '드론 폭주 감지', sub: '구조선 도착까지 갑판을 사수하라', cls: '' },
  { t: 30, text: '장갑 드론 출현', sub: '단단하다 — 집중 사격하라', cls: 'warn' },
  { t: 52, text: '사수 드론 출현', sub: '분홍색 탄환을 피하라', cls: 'warn' },
  { t: 80, text: '자폭 드론 출현', sub: '노랗게 깜빡이면 옆으로 피하라', cls: 'warn' },
  { t: 150, text: '최종 30초', sub: '모든 해치가 열린다 — 버텨라!', cls: 'warn' },
];
const SURGES = [45, 92, 128, 165];
const CARRIERS = [105, 146];

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;

// =====================================================================
// 렌더러 / 씬
// =====================================================================
const canvas = document.getElementById('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020308);
const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.5, 900);
const CAM_OFF = new THREE.Vector3(0, 31, 14.5);
const camTarget = new THREE.Vector3();
let camDistScale = 1;

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth / 2, window.innerHeight / 2), 0.9, 0.45, 1.0);
composer.addPass(bloom);
composer.addPass(new OutputPass());

function onResize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h);
  composer.setSize(w, h);
  camera.aspect = w / h;
  camDistScale = Math.max(1, Math.pow(1.65 / camera.aspect, 0.75));
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', onResize);
onResize();

// 조명
const hemi = new THREE.HemisphereLight(0x8ea4c8, 0x2a1810, 0.75);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xdfe8ff, 2.1);
sun.position.set(14, 34, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 28, bottom: -28, near: 1, far: 90 });
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.03;
scene.add(sun);
scene.add(sun.target);

const glowTex = makeGlowTexture();
const scorchTex = makeScorchTexture();

// ---------------- 우주 배경 (갑판 구멍과 가장자리 너머로 보임) ----------------
{
  const n = 2600;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = Math.random() * TAU, v = Math.random() * 0.9 + 0.1;
    const r = 380 + Math.random() * 80;
    pos[i * 3] = Math.cos(u) * Math.sqrt(1 - v * v) * r;
    pos[i * 3 + 1] = -v * r + 60;
    pos[i * 3 + 2] = Math.sin(u) * Math.sqrt(1 - v * v) * r;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const stars = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xcfe3ff, size: 1.6, sizeAttenuation: false }));
  scene.add(stars);
  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(220, 48, 32),
    new THREE.MeshLambertMaterial({ map: makePlanetTexture() }),
  );
  planet.position.set(60, -280, -480);
  planet.rotation.z = 0.35;
  scene.add(planet);
  const atmo = new THREE.Mesh(
    new THREE.SphereGeometry(229, 48, 32),
    new THREE.MeshBasicMaterial({ color: 0x4a7dff, transparent: true, opacity: 0.18, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  atmo.position.copy(planet.position);
  scene.add(atmo);
}

// ---------------- 갑판 바닥 ----------------
{
  const { map, emissiveMap } = makeFloorTextures({ W: FLOOR_W, D: FLOOR_D, PPU: 32, breaches: BREACHES, hatches: HATCHES, AX, AZ });
  const floorMat = new THREE.MeshStandardMaterial({
    map, emissiveMap, emissive: 0xffffff, emissiveIntensity: 1.4, roughness: 0.72, metalness: 0.35, alphaTest: 0.5,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(FLOOR_W, FLOOR_D), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  // 파손 구멍 안쪽 벽면(두께감)
  const holeMat = new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: 0.8, metalness: 0.4, emissive: 0x3a1204, side: THREE.DoubleSide });
  const capMat = new THREE.MeshBasicMaterial({ visible: false });
  BREACHES.forEach((b, i) => {
    const pts = breachOutline(b, 300 + i);
    const shape = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x - b.x, z - b.z)));
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 1.6, bevelEnabled: false });
    const m = new THREE.Mesh(geo, [capMat, holeMat]);
    m.rotation.x = Math.PI / 2;
    m.position.set(b.x, -0.02, b.z);
    scene.add(m);
    // 끊어진 배관
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, b.r * 1.4, 8), new THREE.MeshStandardMaterial({ color: 0x55606a, metalness: 0.8, roughness: 0.35 }));
    pipe.rotation.z = Math.PI / 2;
    pipe.rotation.y = i ? 0.7 : -0.4;
    pipe.position.set(b.x + 0.3, -0.7, b.z - 0.2);
    scene.add(pipe);
  });
  // 갑판 가장자리 단면
  const edgeMat = new THREE.MeshStandardMaterial({ color: 0x1f262e, roughness: 0.6, metalness: 0.6 });
  for (const [x, z, w, d] of [[0, -FLOOR_D / 2, FLOOR_W, 0.3], [0, FLOOR_D / 2, FLOOR_W, 0.3], [-FLOOR_W / 2, 0, 0.3, FLOOR_D], [FLOOR_W / 2, 0, 0.3, FLOOR_D]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 2.2, d), edgeMat);
    m.position.set(x, -1.1, z);
    scene.add(m);
  }
}

// ---------------- 벽 / 해치 ----------------
const flickerMats = [];
const hatchObjs = [];
{
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x323b46, roughness: 0.55, metalness: 0.6 });
  const wallH = 1.1, t = 0.6;
  const addWall = (x, z, w, d) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, wallH, d), wallMat);
    m.position.set(x, wallH / 2, z);
    m.castShadow = true; m.receiveShadow = true;
    scene.add(m);
  };
  addWall(0, -AZ - t / 2 - PLAYER_R, FLOOR_W - 1, t);
  addWall(0, AZ + t / 2 + PLAYER_R, FLOOR_W - 1, t);
  addWall(-AX - t / 2 - PLAYER_R, 0, t, FLOOR_D - 1);
  addWall(AX + t / 2 + PLAYER_R, 0, t, FLOOR_D - 1);
  // 벽 위 조명 띠 (일부는 고장 나서 깜빡임)
  const segs = [];
  for (let x = -AX; x < AX; x += 4) segs.push([x + 2, -AZ - 0.9, 3.6, 0.12], [x + 2, AZ + 0.9, 3.6, 0.12]);
  for (let z = -AZ + 1; z < AZ; z += 4) segs.push([-AX - 0.9, z + 1.5, 0.12, 3.6], [AX + 0.9, z + 1.5, 0.12, 3.6]);
  const stripGeo = new THREE.BoxGeometry(1, 0.08, 1);
  for (const [x, z, w, d] of segs) {
    const broken = Math.random() < 0.22;
    const mat = new THREE.MeshBasicMaterial({ color: broken ? new THREE.Color(3, 0.7, 0.3) : new THREE.Color(0.4, 1.6, 2.4) });
    const m = new THREE.Mesh(stripGeo, mat);
    m.scale.set(w, 1, d);
    m.position.set(x, wallH + 0.04, z);
    scene.add(m);
    if (broken) flickerMats.push({ mat, base: mat.color.clone(), phase: Math.random() * 10 });
  }
  // 해치
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1a1f26, roughness: 0.5, metalness: 0.7 });
  for (const h of HATCHES) {
    const g = new THREE.Group();
    const ns = h.side === 'n' || h.side === 's';
    const frame = new THREE.Mesh(new THREE.BoxGeometry(ns ? 3.4 : 0.9, 1.9, ns ? 0.9 : 3.4), frameMat);
    frame.position.y = 0.95;
    frame.castShadow = true;
    g.add(frame);
    const lightMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 0.02, 0.005) });
    const light = new THREE.Mesh(new THREE.BoxGeometry(ns ? 2.6 : 0.95, 0.22, ns ? 0.95 : 2.6), lightMat);
    light.position.y = 1.95;
    g.add(light);
    const door = new THREE.Mesh(new THREE.BoxGeometry(ns ? 2.4 : 0.95, 1.4, ns ? 0.95 : 2.4), new THREE.MeshBasicMaterial({ color: 0x050505 }));
    door.position.y = 0.75;
    g.add(door);
    const off = PLAYER_R + 0.3;
    g.position.set(h.x + (h.side === 'w' ? -off : h.side === 'e' ? off : 0), 0, h.z + (h.side === 'n' ? -off : h.side === 's' ? off : 0));
    scene.add(g);
    const inward = { n: [0, 1], s: [0, -1], w: [1, 0], e: [-1, 0] }[h.side];
    hatchObjs.push({ ...h, group: g, lightMat, door, warn: 0, spawnX: h.x + inward[0] * 1.4, spawnZ: h.z + inward[1] * 1.4, inward });
  }
}

// ---------------- 화물 상자(엄폐물) ----------------
{
  const crateMat = new THREE.MeshStandardMaterial({ map: makeCrateTexture(), roughness: 0.7, metalness: 0.25 });
  const consoleMat = new THREE.MeshStandardMaterial({ color: 0x2b333c, roughness: 0.4, metalness: 0.7 });
  for (const o of OBST) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(o.w, o.h, o.d), o.h < 1.5 ? consoleMat : crateMat);
    m.position.set(o.x, o.h / 2, o.z);
    m.castShadow = true; m.receiveShadow = true;
    scene.add(m);
    if (o.h < 1.5) {
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(o.w * 0.7, o.d * 0.5), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 1.4, 0.9) }));
      scr.rotation.x = -Math.PI / 2;
      scr.position.set(o.x, o.h + 0.01, o.z);
      scene.add(scr);
      flickerMats.push({ mat: scr.material, base: scr.material.color.clone(), phase: 3 });
    }
  }
}

// 파손 부위 근처 주황빛 (깜빡임)
const breachLights = BREACHES.map((b) => {
  const l = new THREE.PointLight(0xff6a20, 14, 11, 2);
  l.position.set(b.x, 0.6, b.z);
  scene.add(l);
  return l;
});

// ---------------- 냉각제 탱크 (폭발물) ----------------
const canisters = [];
{
  const geo = new THREE.CylinderGeometry(0.55, 0.55, 1.3, 14);
  const bandGeo = new THREE.CylinderGeometry(0.58, 0.58, 0.22, 14);
  const capGeo = new THREE.CylinderGeometry(0.3, 0.4, 0.2, 10);
  for (const [x, z] of CANISTER_POS) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x2a6db8, roughness: 0.35, metalness: 0.5 }));
    body.position.y = 0.65;
    body.castShadow = true;
    const bandMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 1.1, 1.8) });
    const band = new THREE.Mesh(bandGeo, bandMat);
    band.position.y = 0.75;
    const cap = new THREE.Mesh(capGeo, new THREE.MeshStandardMaterial({ color: 0x334, metalness: 0.7, roughness: 0.4 }));
    cap.position.y = 1.4;
    g.add(body, band, cap);
    g.position.set(x, 0, z);
    scene.add(g);
    canisters.push({ x, z, r: 0.6, hp: 3, alive: true, respawn: 0, group: g, bandMat, bodyMat: body.material, flash: 0 });
  }
}

// =====================================================================
// 플레이어
// =====================================================================
const player = {
  group: new THREE.Group(), pos: new THREE.Vector3(), vel: new THREE.Vector3(), aim: new THREE.Vector3(0, 0, -1),
  hp: PLAYER_MAXHP, invuln: 0, dashT: 0, dashCd: 0, dashDir: new THREE.Vector3(), fireCd: 0, emp: 0,
  alive: true, hurtFlash: 0, muzzle: new THREE.Vector3(),
};
let playerVisorMat, playerBodyMat, playerRing, aimLine, playerLight, thrusterMat;
{
  const g = player.group;
  playerBodyMat = new THREE.MeshStandardMaterial({ color: 0xaab6c4, roughness: 0.5, metalness: 0.5, emissive: 0x000000 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x2a313a, roughness: 0.5, metalness: 0.7 });
  playerVisorMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.6, 3.4) });
  thrusterMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.2, 0.3) });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.62, 0.45, 12), darkMat);
  base.position.y = 0.25;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.8), playerBodyMat);
  torso.position.y = 0.82;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.32, 0.5), playerBodyMat);
  head.position.set(0, 1.28, 0.05);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.06), playerVisorMat);
  visor.position.set(0, 1.3, 0.32);
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.55, 0.3), darkMat);
  pack.position.set(0, 0.9, -0.52);
  const thr = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.12, 0.08), thrusterMat);
  thr.position.set(0, 0.7, -0.69);
  const padL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.22, 0.6), playerBodyMat);
  padL.position.set(-0.6, 1.08, 0);
  const gun = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 1.1), darkMat);
  gun.position.set(0.55, 0.95, 0.45);
  const tip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.1), playerVisorMat);
  tip.position.set(0.55, 0.95, 1.02);
  for (const m of [base, torso, head, pack, padL, gun]) m.castShadow = true;
  g.add(base, torso, head, visor, pack, thr, padL, gun, tip);
  scene.add(g);
  playerRing = new THREE.Mesh(
    new THREE.RingGeometry(0.85, 1.0, 40),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 1.5, 2.0), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  playerRing.rotation.x = -Math.PI / 2;
  playerRing.position.y = 0.03;
  scene.add(playerRing);
  aimLine = new THREE.Mesh(
    new THREE.PlaneGeometry(0.05, 1),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 1.6, 2.2), transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  aimLine.rotation.x = -Math.PI / 2;
  aimLine.geometry.translate(0, 0.5, 0);
  scene.add(aimLine);
  playerLight = new THREE.PointLight(0x7fdcff, 14, 12, 2);
  scene.add(playerLight);
}

// =====================================================================
// 드론
// =====================================================================
const GEO = {
  swarmBody: new THREE.OctahedronGeometry(0.56, 0).scale(1, 0.55, 1.15),
  swarmEye: new THREE.SphereGeometry(0.2, 8, 6),
  ring: new THREE.TorusGeometry(0.62, 0.045, 6, 22).rotateX(Math.PI / 2),
  smallRing: new THREE.TorusGeometry(0.36, 0.05, 6, 16).rotateX(Math.PI / 2),
  heavyBody: new THREE.BoxGeometry(1.5, 0.6, 1.5),
  heavyTop: new THREE.CylinderGeometry(0.45, 0.6, 0.35, 8),
  heavyEye: new THREE.BoxGeometry(0.95, 0.14, 0.12),
  gunBody: new THREE.CylinderGeometry(0.7, 0.55, 0.42, 8),
  gunBarrel: new THREE.BoxGeometry(0.16, 0.16, 0.9),
  gunEye: new THREE.SphereGeometry(0.22, 10, 8),
  bombBody: new THREE.IcosahedronGeometry(0.55, 0),
  bombCore: new THREE.SphereGeometry(0.32, 10, 8),
  carBody: new THREE.CylinderGeometry(2.0, 2.4, 0.9, 6),
  carCore: new THREE.SphereGeometry(0.75, 16, 12),
  carRing: new THREE.TorusGeometry(0.85, 0.08, 6, 20).rotateX(Math.PI / 2),
};
const darkMetal = new THREE.MeshStandardMaterial({ color: 0x23272d, roughness: 0.45, metalness: 0.8 });
const BODY_COLORS = { swarm: 0xa8482a, heavy: 0x7a6040, gunner: 0x6a4a88, bomber: 0xa88a20, carrier: 0x5a4048 };
const BODY_EMISSIVE = { swarm: [0.28, 0.05, 0.02], heavy: [0.2, 0.1, 0.02], gunner: [0.16, 0.03, 0.25], bomber: [0.25, 0.2, 0.0], carrier: [0.2, 0.03, 0.03] };
const EYE_COLORS = {
  swarm: new THREE.Color(4, 0.55, 0.2), heavy: new THREE.Color(4, 1.6, 0.2), gunner: new THREE.Color(2.6, 0.4, 3.6),
  bomber: new THREE.Color(4, 3.4, 0.3), carrier: new THREE.Color(5, 0.4, 0.25),
};

function buildDrone(type) {
  const group = new THREE.Group();
  group.rotation.order = 'YXZ';
  const bodyMat = new THREE.MeshStandardMaterial({ color: BODY_COLORS[type], roughness: 0.45, metalness: 0.55, flatShading: true, emissive: 0x000000 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: EYE_COLORS[type].clone() });
  const rotors = [];
  const add = (geo, mat, x = 0, y = 0, z = 0, shadow = false) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    if (shadow) m.castShadow = true;
    group.add(m);
    return m;
  };
  if (type === 'swarm') {
    add(GEO.swarmBody, bodyMat, 0, 0, 0, true);
    add(GEO.swarmEye, eyeMat, 0, 0.05, 0.42);
    rotors.push(add(GEO.ring, darkMetal, 0, 0.05, 0));
  } else if (type === 'heavy') {
    add(GEO.heavyBody, bodyMat, 0, 0, 0, true);
    add(GEO.heavyTop, bodyMat, 0, 0.45, 0, true);
    add(GEO.heavyEye, eyeMat, 0, 0.05, 0.76);
    for (const [x, z] of [[-0.85, -0.85], [0.85, -0.85], [-0.85, 0.85], [0.85, 0.85]]) rotors.push(add(GEO.smallRing, darkMetal, x, 0.25, z));
  } else if (type === 'gunner') {
    add(GEO.gunBody, bodyMat, 0, 0, 0, true);
    add(GEO.gunBarrel, darkMetal, 0, 0, 0.75);
    add(GEO.gunEye, eyeMat, 0, 0.28, 0.25);
    rotors.push(add(GEO.ring, darkMetal, 0, 0.12, 0));
  } else if (type === 'bomber') {
    add(GEO.bombBody, bodyMat, 0, 0, 0, true);
    add(GEO.bombCore, eyeMat, 0, 0, 0);
    rotors.push(add(GEO.ring, darkMetal, 0, 0.2, 0));
    bodyMat.transparent = true;
    bodyMat.opacity = 0.85;
  } else if (type === 'carrier') {
    add(GEO.carBody, bodyMat, 0, 0, 0, true);
    add(GEO.carCore, eyeMat, 0, 0.6, 0);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU;
      rotors.push(add(GEO.carRing, darkMetal, Math.cos(a) * 2.3, 0.3, Math.sin(a) * 2.3));
    }
  }
  group.visible = false;
  scene.add(group);
  return { type, group, bodyMat, eyeMat, rotors, pos: group.position, vel: new THREE.Vector3(), alive: false };
}

const dronePool = { swarm: [], heavy: [], gunner: [], bomber: [], carrier: [] };
const drones = [];

function spawnDrone(type, x, z, vx = 0, vz = 0) {
  const def = DEFS[type];
  const d = dronePool[type].pop() || buildDrone(type);
  const D = difficulty();
  d.def = def;
  d.alive = true;
  d.maxHp = d.hp = Math.max(1, Math.round(def.hp * (type === 'carrier' ? 1 + (D.hp - 1) * 0.5 : D.hp)));
  d.r = def.r;
  d.speed = def.speed * D.speed * rand(0.92, 1.08);
  d.pos.set(x, 1.1, z);
  d.vel.set(vx, 0, vz);
  d.flash = 0;
  d.age = 0;
  d.seed = Math.random() * 100;
  d.state = 'seek';
  d.timer = 0;
  d.strafe = Math.random() < 0.5 ? 1 : -1;
  d.fireT = rand(1.5, 2.5);
  d.contactCd = 0;
  d.spawnT = 0.4;
  d.empId = -1;
  d.lungeX = 0; d.lungeZ = 0;
  d.lead = Math.random() < 0.5;
  if (type === 'carrier') d.timer = 2.5;
  d.eyeMat.color.copy(EYE_COLORS[type]);
  d.em = BODY_EMISSIVE[type];
  d.bodyMat.emissive.setRGB(d.em[0], d.em[1], d.em[2]);
  d.group.visible = true;
  d.group.scale.setScalar(0.3);
  drones.push(d);
  return d;
}

function releaseDrone(d) {
  d.alive = false;
  d.group.visible = false;
  dronePool[d.type].push(d);
}

// =====================================================================
// 탄환 (InstancedMesh)
// =====================================================================
const MAX_PB = 400, MAX_EB = 220;
const pbMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.12, 0.95), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.8, 3.2, 4.2) }), MAX_PB);
pbMesh.frustumCulled = false;
pbMesh.count = 0;
scene.add(pbMesh);
const ebMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.3, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(4.5, 0.6, 3.2) }), MAX_EB);
ebMesh.frustumCulled = false;
ebMesh.count = 0;
scene.add(ebMesh);
const pBullets = [], eBullets = [];
const dummy = new THREE.Object3D();

// =====================================================================
// 파티클 / 이펙트
// =====================================================================
class Particles {
  constructor(max, size, additive = true) {
    this.max = max;
    this.count = 0;
    this.pos = new Float32Array(max * 3);
    this.col = new Float32Array(max * 3);
    this.base = new Float32Array(max * 3);
    this.vel = new Float32Array(max * 3);
    this.life = new Float32Array(max);
    this.maxLife = new Float32Array(max);
    this.drag = new Float32Array(max);
    this.grav = new Float32Array(max);
    this.geo = new THREE.BufferGeometry();
    this.posAttr = new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage);
    this.colAttr = new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage);
    this.geo.setAttribute('position', this.posAttr);
    this.geo.setAttribute('color', this.colAttr);
    this.geo.setDrawRange(0, 0);
    this.points = new THREE.Points(this.geo, new THREE.PointsMaterial({
      size, map: glowTex, vertexColors: true, transparent: true, depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    }));
    this.points.frustumCulled = false;
    scene.add(this.points);
  }
  emit(x, y, z, vx, vy, vz, r, g, b, life, drag = 2, grav = 0) {
    if (this.count >= this.max) return;
    const i = this.count++, i3 = i * 3;
    this.pos[i3] = x; this.pos[i3 + 1] = y; this.pos[i3 + 2] = z;
    this.vel[i3] = vx; this.vel[i3 + 1] = vy; this.vel[i3 + 2] = vz;
    this.base[i3] = r; this.base[i3 + 1] = g; this.base[i3 + 2] = b;
    this.life[i] = this.maxLife[i] = life;
    this.drag[i] = drag; this.grav[i] = grav;
  }
  update(dt) {
    let n = this.count;
    for (let i = 0; i < n; i++) {
      this.life[i] -= dt;
      if (this.life[i] <= 0) {
        n--;
        this._copy(n, i);
        i--;
        continue;
      }
      const i3 = i * 3;
      const k = Math.max(0, 1 - this.drag[i] * dt);
      this.vel[i3] *= k; this.vel[i3 + 1] = this.vel[i3 + 1] * k - this.grav[i] * dt; this.vel[i3 + 2] *= k;
      this.pos[i3] += this.vel[i3] * dt; this.pos[i3 + 1] += this.vel[i3 + 1] * dt; this.pos[i3 + 2] += this.vel[i3 + 2] * dt;
      if (this.grav[i] > 0 && this.pos[i3 + 1] < 0.05) { this.pos[i3 + 1] = 0.05; this.vel[i3 + 1] *= -0.35; }
      const f = this.life[i] / this.maxLife[i];
      const a = f * f * (3 - 2 * f);
      this.col[i3] = this.base[i3] * a; this.col[i3 + 1] = this.base[i3 + 1] * a; this.col[i3 + 2] = this.base[i3 + 2] * a;
    }
    this.count = n;
    this.geo.setDrawRange(0, n);
    this.posAttr.needsUpdate = true;
    this.colAttr.needsUpdate = true;
  }
  _copy(from, to) {
    const f3 = from * 3, t3 = to * 3;
    for (let k = 0; k < 3; k++) {
      this.pos[t3 + k] = this.pos[f3 + k]; this.vel[t3 + k] = this.vel[f3 + k];
      this.base[t3 + k] = this.base[f3 + k]; this.col[t3 + k] = this.col[f3 + k];
    }
    this.life[to] = this.life[from]; this.maxLife[to] = this.maxLife[from];
    this.drag[to] = this.drag[from]; this.grav[to] = this.grav[from];
  }
  clear() { this.count = 0; this.geo.setDrawRange(0, 0); }
}
const sparks = new Particles(3500, 0.32);
const puffs = new Particles(700, 1.9);

const rings = [];
for (let i = 0; i < 24; i++) {
  const m = new THREE.Mesh(
    new THREE.RingGeometry(0.88, 1, 56),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
  );
  m.rotation.x = -Math.PI / 2;
  m.visible = false;
  scene.add(m);
  rings.push({ mesh: m, t: 0, dur: 1, r0: 0, r1: 1, active: false, op: 1 });
}
function spawnRing(x, z, r0, r1, dur, color, op = 0.9, y = 0.15) {
  const r = rings.find((q) => !q.active) || rings[0];
  r.active = true; r.t = 0; r.dur = dur; r.r0 = r0; r.r1 = r1; r.op = op;
  r.mesh.material.color.copy(color);
  r.mesh.position.set(x, y, z);
  r.mesh.visible = true;
}

const decals = [];
let decalIdx = 0;
{
  const geo = new THREE.PlaneGeometry(1, 1);
  for (let i = 0; i < 40; i++) {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: scorchTex, transparent: true, depthWrite: false, opacity: 0.75, color: 0x000000, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.012;
    m.visible = false;
    scene.add(m);
    decals.push(m);
  }
}
function addDecal(x, z, s) {
  for (const b of BREACHES) if (Math.hypot(x - b.x, z - b.z) < b.r + s * 0.4) return;
  const m = decals[decalIdx++ % decals.length];
  m.visible = true;
  m.position.x = x; m.position.z = z;
  m.scale.set(s, s, 1);
  m.rotation.z = Math.random() * TAU;
}

const C_ORANGE = new THREE.Color(1, 0.55, 0.2);
const C_CYAN = new THREE.Color(0.4, 0.9, 1);
const C_PINK = new THREE.Color(1, 0.3, 0.8);
const C_GREEN = new THREE.Color(0.3, 1, 0.5);
const C_YELLOW = new THREE.Color(1, 0.85, 0.3);
const C_WHITE = new THREE.Color(1, 1, 1);

function burst(x, y, z, n, speed, r, g, b, life = 0.6, grav = 9) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, el = Math.random() * 0.9 + 0.1, s = speed * (0.4 + Math.random() * 0.8);
    sparks.emit(x, y, z, Math.cos(a) * s * (1 - el * 0.5), el * s * 0.9, Math.sin(a) * s * (1 - el * 0.5), r, g, b, life * (0.5 + Math.random()), 2.2, grav);
  }
}
function explosionFx(x, z, size, color = C_ORANGE) {
  burst(x, 1, z, Math.floor(14 + size * 22), 8 + size * 4, color.r * 3, color.g * 3, color.b * 3, 0.55 + size * 0.15);
  for (let i = 0; i < 3 + size * 4; i++) {
    puffs.emit(x + rand(-0.4, 0.4) * size, 1 + Math.random() * 0.5, z + rand(-0.4, 0.4) * size, rand(-2, 2), rand(1, 3), rand(-2, 2),
      color.r * 1.8, color.g * 1.6, color.b * 1.4, 0.3 + Math.random() * 0.3, 3);
  }
  spawnRing(x, z, 0.3, 1.4 + size * 1.6, 0.35 + size * 0.06, color, 0.85);
  addDecal(x, z, 1.4 + size * 1.2);
}

// =====================================================================
// 오디오, 입력, UI
// =====================================================================
const sfx = new Sfx();
const keys = new Set();
const input = { moveX: 0, moveZ: 0, fire: false, dash: false, emp: false, aimX: 0, aimZ: -5, override: false };
const mouseNdc = new THREE.Vector2(0, 0);
let mouseClient = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
let mouseDown = false;
const raycaster = new THREE.Raycaster();
const aimPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.95);
const tmpV = new THREE.Vector3();

const $ = (id) => document.getElementById(id);
const ui = {
  hud: $('hud'), score: $('score'), combo: $('combo'), timer: $('timer'), progress: $('progress-fill'),
  kills: $('kills'), wlevel: $('wlevel'), wnext: $('wnext'), hpText: $('hp-text'), hpFill: $('hp-fill'),
  dashText: $('dash-text'), dashFill: $('dash-fill'), empText: $('emp-text'), empFill: $('emp-fill'),
  bossbar: $('bossbar'), bossFill: $('boss-fill'), banner: $('banner'), vignette: $('vignette'), flash: $('flash'),
  crosshair: $('crosshair'), start: $('screen-start'), pause: $('screen-pause'), over: $('screen-over'),
};
const hpBar = ui.hpFill.parentElement, empBar = ui.empFill.parentElement;

let best = 0;
try { best = parseInt(localStorage.getItem('deck7-best') || '0', 10) || 0; } catch { best = 0; }
const fmt = (n) => Math.floor(n).toLocaleString('ko-KR');
function showBest() {
  $('best-start').textContent = best > 0 ? `최고 기록 ${fmt(best)}점` : '';
}
showBest();

let bannerTimer = 0;
let bannerCls = '';
function banner(text, sub = '', cls = '', dur = 2.6) {
  // 경고 문구가 떠 있는 동안에는 덜 중요한 알림으로 덮지 않는다
  if (bannerCls === 'warn' && bannerTimer > 0.8 && cls !== 'warn') return;
  bannerCls = cls;
  ui.banner.className = 'show ' + cls;
  ui.banner.innerHTML = '';
  ui.banner.append(document.createTextNode(text));
  if (sub) {
    const s = document.createElement('span');
    s.className = 'sub';
    s.textContent = sub;
    ui.banner.append(s);
  }
  bannerTimer = dur;
}

// =====================================================================
// 게임 상태
// =====================================================================
let state = 'title'; // title | play | paused | ending | over
const G = {
  t: 0, score: 0, kills: 0, combo: 0, comboT: 0, maxCombo: 0, wlevel: 0, budget: 0, pending: [],
  phaseIdx: 0, surgeIdx: 0, carrierIdx: 0, surgeWarned: -1, blasts: [], pickups: [], endT: 0, won: false,
  trauma: 0, timeScale: 1, slowT: 0, empId: 0, empWaves: [], lastHeart: 0, survivalAcc: 0, finalOpen: false,
  lastHpPickup: 0,
};

function difficulty(t = G.t) {
  const k = clamp(t / GAME_TIME, 0, 1);
  return { hp: 1 + k * 1.5, speed: 1 + k * 0.45, fire: 1 + k * 0.6 };
}

function resetGame() {
  for (const d of drones) releaseDrone(d);
  drones.length = 0;
  pBullets.length = 0; eBullets.length = 0;
  pbMesh.count = 0; ebMesh.count = 0;
  for (const p of G.pickups) scene.remove(p.mesh);
  sparks.clear(); puffs.clear();
  for (const r of rings) { r.active = false; r.mesh.visible = false; }
  for (const m of decals) m.visible = false;
  for (const c of canisters) { c.alive = true; c.hp = 3; c.group.visible = true; c.group.scale.setScalar(1); }
  Object.assign(G, {
    t: 0, score: 0, kills: 0, combo: 0, comboT: 0, maxCombo: 0, wlevel: 0, budget: 2, pending: [],
    phaseIdx: 0, surgeIdx: 0, carrierIdx: 0, surgeWarned: -1, blasts: [], pickups: [], endT: 0, won: false,
    trauma: 0, timeScale: 1, slowT: 0, empId: 0, empWaves: [], lastHeart: 0, survivalAcc: 0, finalOpen: false,
    lastHpPickup: 0,
  });
  Object.assign(player, { hp: PLAYER_MAXHP, invuln: 1.0, dashT: 0, dashCd: 0, fireCd: 0, emp: 0, alive: true, hurtFlash: 0 });
  player.pos.set(0, 0, 0);
  player.vel.set(0, 0, 0);
  player.group.visible = true;
  player.group.position.set(0, 0, 0);
  player.aim.set(0, 0, -1);
  playerRing.visible = true;
  aimLine.visible = true;
  camTarget.set(0, 0, 0);
  for (const h of hatchObjs) h.warn = 0;
  hudCache = {};
  bannerTimer = 0; bannerCls = '';
  ui.banner.classList.remove('show');
}

function startGame() {
  sfx.init();
  resetGame();
  state = 'play';
  ui.start.classList.add('hidden');
  ui.over.classList.add('hidden');
  ui.pause.classList.add('hidden');
  ui.hud.classList.remove('hidden');
  document.body.classList.add('playing');
  mouseDown = false;
  keys.clear();
  sfx.intensity = 0;
  sfx.startMusic();
}

function toTitle() {
  state = 'title';
  resetGame();
  sfx.stopMusic();
  ui.over.classList.add('hidden');
  ui.pause.classList.add('hidden');
  ui.hud.classList.add('hidden');
  ui.start.classList.remove('hidden');
  document.body.classList.remove('playing');
  showBest();
}

function setPaused(p) {
  if (p && state === 'play') {
    state = 'paused';
    ui.pause.classList.remove('hidden');
    document.body.classList.remove('playing');
    sfx.stopMusic();
    mouseDown = false;
    keys.clear();
  } else if (!p && state === 'paused') {
    state = 'play';
    ui.pause.classList.add('hidden');
    document.body.classList.add('playing');
    sfx.startMusic();
  }
}

let overShownAt = 0;
function finishGame(won) {
  state = 'over';
  overShownAt = performance.now();
  sfx.stopMusic();
  document.body.classList.remove('playing');
  ui.hud.classList.add('hidden');
  const isBest = G.score > best;
  if (isBest) {
    best = Math.floor(G.score);
    try { localStorage.setItem('deck7-best', String(best)); } catch { /* 저장 불가 환경 */ }
  }
  ui.over.classList.remove('hidden', 'win', 'lose');
  ui.over.classList.add(won ? 'win' : 'lose');
  $('over-kicker').textContent = won ? '작전 성공' : '작전 실패';
  $('over-title').textContent = won ? '생존 성공!' : '방어선 붕괴';
  $('over-sub').textContent = won
    ? `구조선이 도킹했다. 남은 체력 보너스 포함 ${fmt(G.winBonus || 0)}점 추가.`
    : `구조선 도착까지 ${Math.ceil(GAME_TIME - G.t)}초 남았었다. 다시 도전하라.`;
  $('st-score').textContent = fmt(G.score);
  const tt = Math.min(G.t, GAME_TIME);
  $('st-time').textContent = `${Math.floor(tt / 60)}:${String(Math.floor(tt % 60)).padStart(2, '0')}`;
  $('st-kills').textContent = fmt(G.kills);
  $('st-combo').textContent = fmt(G.maxCombo);
  $('st-best').textContent = isBest ? '★ 새 최고 기록! ★' : `최고 기록 ${fmt(best)}점`;
}

// =====================================================================
// 입력 처리
// =====================================================================
window.addEventListener('keydown', (e) => {
  if (e.repeat && (e.code === 'Space' || e.code === 'KeyQ' || e.code === 'KeyE')) { e.preventDefault(); return; }
  keys.add(e.code);
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (state === 'title' && (e.code === 'Enter' || e.code === 'NumpadEnter')) { startGame(); return; }
  if (state === 'over' && (e.code === 'Enter' || e.code === 'KeyR' || e.code === 'NumpadEnter') && performance.now() - overShownAt > 600) { startGame(); return; }
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (state === 'play') setPaused(true); else if (state === 'paused') setPaused(false);
    return;
  }
  if (e.code === 'KeyM') { sfx.setMuted(!sfx.muted); banner(sfx.muted ? '소리 꺼짐' : '소리 켜짐', '', '', 1); }
  if (state === 'play') {
    if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') input.dash = true;
    if (e.code === 'KeyQ' || e.code === 'KeyE') input.emp = true;
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => { keys.clear(); mouseDown = false; if (state === 'play') setPaused(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play') setPaused(true); });
window.addEventListener('pointermove', (e) => {
  mouseClient = { x: e.clientX, y: e.clientY };
  mouseNdc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
});
// mousedown은 버튼마다 발생한다 (pointerdown은 왼쪽을 누른 채 우클릭하면 발생하지 않음)
canvas.addEventListener('mousedown', (e) => {
  mouseClient = { x: e.clientX, y: e.clientY };
  mouseNdc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  if (state !== 'play') return;
  if (e.button === 0) mouseDown = true;
  if (e.button === 2) input.emp = true;
});
window.addEventListener('mouseup', (e) => { if (e.button === 0) mouseDown = false; });
window.addEventListener('contextmenu', (e) => e.preventDefault());
$('btn-start').addEventListener('click', startGame);
$('btn-restart').addEventListener('click', () => { if (performance.now() - overShownAt > 400) startGame(); });
$('btn-title').addEventListener('click', toTitle);
$('btn-resume').addEventListener('click', () => setPaused(false));
$('btn-quit').addEventListener('click', toTitle);

function readInput() {
  if (input.override) return;
  let mx = 0, mz = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) mz -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) mz += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
  const l = Math.hypot(mx, mz);
  input.moveX = l ? mx / l : 0;
  input.moveZ = l ? mz / l : 0;
  input.fire = mouseDown;
  raycaster.setFromCamera(mouseNdc, camera);
  if (raycaster.ray.intersectPlane(aimPlane, tmpV)) { input.aimX = tmpV.x; input.aimZ = tmpV.z; }
}

// =====================================================================
// 충돌 헬퍼
// =====================================================================
function pushOutBoxes(p, r) {
  let hit = false;
  for (const o of OBST) {
    const cx = clamp(p.x, o.minX, o.maxX), cz = clamp(p.z, o.minZ, o.maxZ);
    const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
    if (d2 >= r * r) continue;
    hit = true;
    if (d2 > 1e-8) {
      const d = Math.sqrt(d2);
      p.x = cx + (dx / d) * r; p.z = cz + (dz / d) * r;
    } else {
      const l = p.x - o.minX, rr = o.maxX - p.x, t = p.z - o.minZ, b = o.maxZ - p.z, m = Math.min(l, rr, t, b);
      if (m === l) p.x = o.minX - r; else if (m === rr) p.x = o.maxX + r; else if (m === t) p.z = o.minZ - r; else p.z = o.maxZ + r;
    }
  }
  return hit;
}
function pushOutCircle(p, r, cx, cz, cr) {
  const dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz), m = r + cr;
  if (d < m && d > 1e-6) { p.x = cx + (dx / d) * m; p.z = cz + (dz / d) * m; return true; }
  return false;
}
function inBox(x, z, pad = 0) {
  for (const o of OBST) if (x > o.minX - pad && x < o.maxX + pad && z > o.minZ - pad && z < o.maxZ + pad) return o;
  return null;
}
function segHit(ax, az, bx, bz, cx, cz, r) {
  const abx = bx - ax, abz = bz - az, l2 = abx * abx + abz * abz;
  let t = l2 > 0 ? ((cx - ax) * abx + (cz - az) * abz) / l2 : 0;
  t = clamp(t, 0, 1);
  const px = ax + abx * t - cx, pz = az + abz * t - cz;
  return px * px + pz * pz <= r * r;
}
function onScreen(x, z, margin = 0.95) {
  tmpV.set(x, 1, z).project(camera);
  return Math.abs(tmpV.x) < margin && Math.abs(tmpV.y) < margin;
}

// =====================================================================
// 전투 로직
// =====================================================================
function addTrauma(v) { G.trauma = Math.min(1, G.trauma + v); }

function hurtPlayer(dmg, sx, sz) {
  if (!player.alive || player.invuln > 0 || player.dashT > 0 || state !== 'play') return false;
  player.hp -= dmg;
  player.invuln = 0.55;
  player.hurtFlash = 1;
  const dx = player.pos.x - sx, dz = player.pos.z - sz, d = Math.hypot(dx, dz) || 1;
  player.vel.x += (dx / d) * 9; player.vel.z += (dz / d) * 9;
  addTrauma(0.35 + dmg / 60);
  if (G.combo >= 8) banner('콤보 끊김', '', 'warn', 0.9);
  G.combo = 0; G.comboT = 0;
  sfx.hurt();
  burst(player.pos.x, 1, player.pos.z, 16, 7, 3, 0.6, 0.3, 0.4);
  if (player.hp <= 0) {
    player.hp = 0;
    killPlayer();
  }
  return true;
}

function killPlayer() {
  player.alive = false;
  state = 'ending';
  G.won = false;
  G.endT = 2.0;
  G.slowT = 1.4;
  player.group.visible = false;
  playerRing.visible = false;
  aimLine.visible = false;
  explosionFx(player.pos.x, player.pos.z, 3, C_CYAN);
  burst(player.pos.x, 1, player.pos.z, 80, 14, 1, 2.5, 3.5, 1.2);
  addTrauma(1);
  sfx.boom(2);
  sfx.defeat();
  sfx.stopMusic();
}

function winGame() {
  state = 'ending';
  G.won = true;
  G.endT = 3.2;
  G.winBonus = 10000 + Math.floor(player.hp) * 100;
  G.score += G.winBonus;
  banner('구조선 도킹 완료!', '정거장 방어에 성공했다', 'good', 3);
  sfx.victory();
  sfx.stopMusic();
  G.pending.length = 0;
  eBullets.length = 0;
  let k = 0;
  for (const d of drones) {
    if (!d.alive) continue;
    G.blasts.push({ x: d.pos.x, z: d.pos.z, delay: 0.15 + (k++ % 40) * 0.04, r: 0, drone: d, quiet: true });
  }
  spawnRing(player.pos.x, player.pos.z, 1, 40, 1.6, C_CYAN, 0.8);
}

function damageDrone(d, dmg, kx = 0, kz = 0, source = 'bullet') {
  if (!d.alive) return;
  d.hp -= dmg;
  d.flash = 1;
  const km = 1 / d.def.mass;
  d.vel.x += kx * km; d.vel.z += kz * km;
  if (d.hp <= 0) killDrone(d, source);
}

function killDrone(d, source) {
  if (!d.alive) return;
  const { x, z } = d.pos;
  const def = d.def;
  releaseDrone(d);
  const scoring = state === 'play' && source !== 'contact' && source !== 'self';
  if (scoring) {
    G.kills++;
    G.combo++;
    G.comboT = 3;
    G.maxCombo = Math.max(G.maxCombo, G.combo);
    G.score += def.score * comboMult();
    const before = player.emp;
    player.emp = Math.min(100, player.emp + def.emp);
    if (before < 100 && player.emp >= 100) { sfx.empReady(); banner('EMP 충전 완료', '우클릭 또는 Q', 'good', 1.6); }
    // 무기 강화
    const lvl = WEAPON_KILLS.filter((k) => G.kills >= k).length - 1;
    if (lvl > G.wlevel) {
      G.wlevel = lvl;
      sfx.levelUp();
      banner(`무기 강화 Lv.${lvl + 1}`, ['', '쌍열 펄스', '3방향 확산', '4연장 확산', '5방향 폭풍 사격'][lvl], 'good', 1.8);
      spawnRing(player.pos.x, player.pos.z, 0.5, 4, 0.5, C_CYAN, 0.9);
    }
    // 회복 아이템
    let chance = DROP_CHANCE[d.type];
    if (player.hp < 45) chance *= 2.2;
    if (G.t - G.lastHpPickup > 30) chance *= 1.6;
    if (Math.random() < chance) spawnPickup(x, z);
    if (d.type === 'carrier') { spawnPickup(x + 1.5, z); spawnPickup(x - 1.5, z + 1); }
  }
  if (d.type === 'bomber') {
    G.blasts.push({ x, z, delay: 0.05, r: 3.4, playerDmg: 22, droneDmg: 6, color: C_YELLOW, size: 2 });
  } else if (d.type === 'carrier') {
    G.blasts.push({ x, z, delay: 0.0, r: 6, playerDmg: 0, droneDmg: 10, color: C_ORANGE, size: 4 });
    addTrauma(0.8);
    G.slowT = 0.35;
  } else {
    const size = d.type === 'heavy' ? 1.6 : d.type === 'gunner' ? 1.1 : 0.7;
    explosionFx(x, z, size, d.type === 'gunner' ? C_PINK : C_ORANGE);
    if (d.type === 'heavy') { sfx.boom(0.6); addTrauma(0.18); } else sfx.pop();
  }
}

function comboMult() { return 1 + Math.min(3, Math.floor(G.combo / 8) * 0.5); }

function processBlast(b) {
  if (b.drone) { // 승리 연출: 남은 드론 일괄 폭파
    if (b.drone.alive) {
      const d = b.drone;
      explosionFx(d.pos.x, d.pos.z, d.type === 'carrier' ? 3 : 1, C_CYAN);
      releaseDrone(d);
      sfx.pop();
    }
    return;
  }
  explosionFx(b.x, b.z, b.size, b.color);
  sfx.boom(b.size / 2);
  addTrauma(0.25 + b.size * 0.08);
  for (const d of drones) {
    if (!d.alive) continue;
    const dx = d.pos.x - b.x, dz = d.pos.z - b.z, dist = Math.hypot(dx, dz);
    if (dist < b.r + d.r) {
      const n = dist || 1;
      damageDrone(d, b.droneDmg, (dx / n) * 14, (dz / n) * 14, 'blast');
    }
  }
  for (const c of canisters) {
    if (c.alive && Math.hypot(c.x - b.x, c.z - b.z) < b.r + 0.4) hitCanister(c, 99);
  }
  if (b.playerDmg && player.alive) {
    const dist = Math.hypot(player.pos.x - b.x, player.pos.z - b.z);
    if (dist < b.r * 0.85 + PLAYER_R) hurtPlayer(Math.round(b.playerDmg * (dist < b.r * 0.5 ? 1 : 0.6)), b.x, b.z);
  }
}

function hitCanister(c, dmg) {
  if (!c.alive) return;
  c.hp -= dmg;
  c.flash = 1;
  if (c.hp <= 0) {
    c.alive = false;
    c.group.visible = false;
    c.respawn = 24;
    G.blasts.push({ x: c.x, z: c.z, delay: 0.08, r: 5.2, playerDmg: 18, droneDmg: 9, color: C_CYAN, size: 3 });
    for (let i = 0; i < 12; i++) puffs.emit(c.x, 0.8, c.z, rand(-6, 6), rand(2, 6), rand(-6, 6), 0.8, 2.2, 3.0, 0.8, 2.5);
  }
}

function fireWeapon() {
  const w = WEAPONS[G.wlevel];
  player.fireCd += 1 / w.rate;
  const ax = player.aim.x, az = player.aim.z;
  const px = az, pz = -ax;
  const mx = player.pos.x + ax * 1.1 + px * 0.55, mz = player.pos.z + az * 1.1 + pz * 0.55;
  for (const [lat, ang] of w.shots) {
    if (pBullets.length >= MAX_PB) break;
    const c = Math.cos(ang), s = Math.sin(ang);
    const dx = ax * c - az * s, dz = ax * s + az * c;
    const jitter = rand(-0.025, 0.025);
    const jx = dx - dz * jitter, jz = dz + dx * jitter;
    pBullets.push({ x: mx + px * lat, z: mz + pz * lat, px: player.pos.x, pz: player.pos.z, vx: jx * BULLET_SPEED, vz: jz * BULLET_SPEED, life: BULLET_RANGE / BULLET_SPEED });
  }
  player.muzzle.set(mx, 0.95, mz);
  for (let i = 0; i < 3; i++) sparks.emit(mx, 0.95, mz, ax * rand(4, 9) + rand(-2, 2), rand(0, 1.5), az * rand(4, 9) + rand(-2, 2), 1.2, 2.8, 3.5, 0.12, 6, 0);
  sfx.shoot(G.wlevel);
}

function fireEnemy(d) {
  if (eBullets.length >= MAX_EB) return;
  const sp = 11 * (1 + G.t / GAME_TIME * 0.25);
  // 일부 사격은 플레이어의 이동 방향을 예측한다 (직선으로만 도망치면 맞는다)
  let tx = player.pos.x, tz = player.pos.z;
  if (d.lead) {
    const tt = Math.hypot(tx - d.pos.x, tz - d.pos.z) / sp;
    tx += player.vel.x * tt * 0.8; tz += player.vel.z * tt * 0.8;
  }
  d.lead = !d.lead;
  const dx = tx - d.pos.x, dz = tz - d.pos.z, l = Math.hypot(dx, dz) || 1;
  const spread = G.t > 120 ? [-0.18, 0, 0.18] : [0];
  for (const a of spread) {
    const c = Math.cos(a), s = Math.sin(a);
    const vx = (dx / l) * c - (dz / l) * s, vz = (dx / l) * s + (dz / l) * c;
    eBullets.push({ x: d.pos.x + vx * 0.9, z: d.pos.z + vz * 0.9, vx: vx * sp, vz: vz * sp, life: 3.2 });
  }
  sfx.enemyShot();
}

function useEmp() {
  if (player.emp < 100 || !player.alive) return;
  player.emp = 0;
  G.empId++;
  G.empWaves.push({ x: player.pos.x, z: player.pos.z, t: 0, id: G.empId });
  player.invuln = Math.max(player.invuln, 0.6);
  spawnRing(player.pos.x, player.pos.z, 0.5, EMP_RADIUS, 0.5, new THREE.Color(0.6, 1.4, 2.0), 1);
  spawnRing(player.pos.x, player.pos.z, 0.5, EMP_RADIUS * 0.7, 0.65, C_WHITE, 0.6, 0.3);
  burst(player.pos.x, 1, player.pos.z, 90, 22, 1.2, 2.4, 3.5, 0.7, 2);
  ui.flash.style.opacity = '0.45';
  addTrauma(0.6);
  G.slowT = 0.12;
  sfx.emp();
}

function spawnPickup(x, z) {
  if (G.pickups.length >= 4) return;
  x = clamp(x, -AX + 1, AX - 1); z = clamp(z, -AZ + 1, AZ - 1);
  const p = { x, z };
  pushOutBoxes(p, 0.6);
  for (const b of BREACHES) pushOutCircle(p, 0.6, b.x, b.z, b.r);
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 1.6, 0.6) });
  const a = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.26, 0.26), mat);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.8), mat);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.8, 28), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 1.6, 0.6), transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = -0.55;
  g.add(a, b, ring);
  g.position.set(p.x, 0.7, p.z);
  scene.add(g);
  G.pickups.push({ x: p.x, z: p.z, life: 12, mesh: g });
}

// =====================================================================
// 스폰 디렉터
// =====================================================================
function pickHatch(minDist = 13) {
  const ok = hatchObjs.filter((h) => Math.hypot(h.spawnX - player.pos.x, h.spawnZ - player.pos.z) > minDist);
  const list = ok.length ? ok : hatchObjs;
  return list[Math.floor(Math.random() * list.length)];
}
function pickType(t) {
  const w = t < 30 ? { swarm: 1 }
    : t < 52 ? { swarm: 0.8, heavy: 0.2 }
    : t < 80 ? { swarm: 0.62, heavy: 0.2, gunner: 0.18 }
    : t < 140 ? { swarm: 0.48, heavy: 0.18, gunner: 0.18, bomber: 0.16 }
    : { swarm: 0.42, heavy: 0.2, gunner: 0.2, bomber: 0.18 };
  let r = Math.random();
  for (const [k, v] of Object.entries(w)) { if ((r -= v) <= 0) return k; }
  return 'swarm';
}
function queueSpawn(h, type, delay) {
  G.pending.push({ h, type, t: delay });
}
function spawnRate(t) {
  return 1.2 + t * 0.055 + (t > 150 ? 3.5 : 0);
}

function director(dt) {
  const t = G.t;
  // 안내 문구
  if (G.phaseIdx < PHASES.length && t >= PHASES[G.phaseIdx].t) {
    const p = PHASES[G.phaseIdx++];
    banner(p.text, p.sub, p.cls, 2.8);
    if (p.cls === 'warn') sfx.warn();
  }
  // 대규모 편대
  if (G.surgeIdx < SURGES.length) {
    const st = SURGES[G.surgeIdx];
    if (t >= st - 3 && G.surgeWarned !== G.surgeIdx) {
      G.surgeWarned = G.surgeIdx;
      const sides = ['n', 's', 'w', 'e'];
      // 플레이어에서 먼 쪽 면을 고른다
      const far = sides.sort((a, b) => sideDist(b) - sideDist(a))[Math.floor(Math.random() * 2)];
      G.surgeSide = far;
      banner('⚠ 대규모 드론 편대 접근', { n: '북쪽 해치', s: '남쪽 해치', w: '서쪽 해치', e: '동쪽 해치' }[far] + ' 주의', 'warn', 2.8);
      sfx.warn();
      for (const h of hatchObjs) if (h.side === far) h.warn = Math.max(h.warn, 3);
    }
    if (t >= st) {
      G.surgeIdx++;
      const hs = hatchObjs.filter((h) => h.side === G.surgeSide);
      const n = 16 + Math.floor(t / 8);
      for (let i = 0; i < n; i++) {
        const type = t > 120 && i % 6 === 5 ? 'bomber' : t > 85 && i % 7 === 3 ? 'heavy' : 'swarm';
        queueSpawn(hs[i % hs.length], type, 0.1 + i * 0.12);
      }
    }
  }
  // 모선 드론
  if (G.carrierIdx < CARRIERS.length && t >= CARRIERS[G.carrierIdx]) {
    G.carrierIdx++;
    const h = pickHatch(16);
    queueSpawn(h, 'carrier', 1.6);
    h.warn = 2;
    banner('⚠ 모선 드론 접근!', '작은 드론을 계속 쏟아낸다 — 먼저 격추하라', 'warn', 3);
    sfx.warn();
  }
  if (t >= 150 && !G.finalOpen) G.finalOpen = true;
  // 일반 스폰
  G.budget += spawnRate(t) * dt;
  let alive = 0;
  for (const d of drones) if (d.alive) alive++;
  alive += G.pending.length;
  while (G.budget >= 1 && alive < MAX_ALIVE) {
    const type = pickType(t);
    const cost = DEFS[type].cost;
    if (G.budget < cost) break;
    G.budget -= cost;
    const h = pickHatch();
    const group = type === 'swarm' ? Math.min(Math.floor(G.budget) + 1, 1 + Math.floor(Math.random() * (2 + t / 45))) : 1;
    for (let i = 0; i < group; i++) {
      if (i > 0) G.budget -= 1;
      queueSpawn(h, type, 0.9 + i * 0.15);
      alive++;
    }
    h.warn = Math.max(h.warn, 1.1);
  }
  if (G.budget > 8) G.budget = 8;
  // 대기 중 스폰 처리
  for (let i = G.pending.length - 1; i >= 0; i--) {
    const p = G.pending[i];
    p.t -= dt;
    p.h.warn = Math.max(p.h.warn, Math.min(p.t + 0.2, 1.2));
    if (p.t <= 0) {
      G.pending.splice(i, 1);
      const h = p.h;
      const side = rand(-1, 1);
      const x = h.spawnX + (h.inward[1] !== 0 ? side : 0) * 1.0;
      const z = h.spawnZ + (h.inward[0] !== 0 ? side : 0) * 1.0;
      spawnDrone(p.type, x, z, h.inward[0] * 7, h.inward[1] * 7);
      for (let k = 0; k < 6; k++) sparks.emit(x, 1, z, h.inward[0] * rand(2, 6) + rand(-2, 2), rand(0, 3), h.inward[1] * rand(2, 6) + rand(-2, 2), 3, 0.8, 0.3, 0.35, 3, 6);
    }
  }
}
function sideDist(s) {
  return s === 'n' ? player.pos.z + AZ : s === 's' ? AZ - player.pos.z : s === 'w' ? player.pos.x + AX : AX - player.pos.x;
}

// =====================================================================
// 업데이트
// =====================================================================
function updatePlayer(dt) {
  if (!player.alive) return;
  // 조준
  const ax = input.aimX - player.pos.x, az = input.aimZ - player.pos.z;
  const al = Math.hypot(ax, az);
  if (al > 0.3) player.aim.set(ax / al, 0, az / al);
  // 이동
  if (input.dash && player.dashCd <= 0) {
    const mx = input.moveX, mz = input.moveZ;
    if (mx || mz) player.dashDir.set(mx, 0, mz); else player.dashDir.copy(player.aim);
    player.dashT = DASH_TIME;
    player.dashCd = DASH_CD;
    player.invuln = Math.max(player.invuln, DASH_IFRAME);
    sfx.dash();
    spawnRing(player.pos.x, player.pos.z, 0.4, 1.8, 0.25, C_CYAN, 0.6, 0.05);
  }
  input.dash = false;
  if (player.dashT > 0) {
    player.dashT -= dt;
    player.vel.set(player.dashDir.x * DASH_SPEED, 0, player.dashDir.z * DASH_SPEED);
    for (let i = 0; i < 3; i++) sparks.emit(player.pos.x + rand(-0.3, 0.3), rand(0.4, 1.3), player.pos.z + rand(-0.3, 0.3), 0, 0, 0, 0.5, 1.8, 2.6, 0.3, 0, 0);
  } else {
    const k = 1 - Math.exp(-16 * dt);
    player.vel.x = lerp(player.vel.x, input.moveX * PLAYER_SPEED, k);
    player.vel.z = lerp(player.vel.z, input.moveZ * PLAYER_SPEED, k);
  }
  player.pos.x += player.vel.x * dt;
  player.pos.z += player.vel.z * dt;
  player.pos.x = clamp(player.pos.x, -AX, AX);
  player.pos.z = clamp(player.pos.z, -AZ, AZ);
  pushOutBoxes(player.pos, PLAYER_R);
  for (const b of BREACHES) pushOutCircle(player.pos, PLAYER_R, b.x, b.z, b.r * 0.85);
  for (const c of canisters) if (c.alive) pushOutCircle(player.pos, PLAYER_R, c.x, c.z, c.r);
  player.dashCd = Math.max(0, player.dashCd - dt);
  player.invuln = Math.max(0, player.invuln - dt);
  // 사격
  player.fireCd = Math.max(-0.02, player.fireCd - dt);
  if (input.fire) { while (player.fireCd <= 0) fireWeapon(); }
  if (input.emp) { useEmp(); input.emp = false; }
  // 회복 아이템
  for (let i = G.pickups.length - 1; i >= 0; i--) {
    const p = G.pickups[i];
    const dx = player.pos.x - p.x, dz = player.pos.z - p.z, d = Math.hypot(dx, dz);
    if (d < 3.2 && d > 0.01) { const s = (1 - d / 3.2) * 14 * dt; p.x += (dx / d) * s; p.z += (dz / d) * s; }
    if (d < 1.2) {
      player.hp = Math.min(PLAYER_MAXHP, player.hp + 25);
      G.lastHpPickup = G.t;
      sfx.pickup();
      burst(p.x, 0.8, p.z, 20, 5, 0.6, 3, 1, 0.5, 2);
      spawnRing(player.pos.x, player.pos.z, 0.5, 2.5, 0.4, C_GREEN, 0.8);
      scene.remove(p.mesh);
      G.pickups.splice(i, 1);
    }
  }
}

function updateDrones(dt) {
  const px = player.pos.x, pz = player.pos.z;
  const D = difficulty();
  for (const d of drones) {
    if (!d.alive) continue;
    d.age += dt;
    d.contactCd = Math.max(0, d.contactCd - dt);
    if (d.spawnT > 0) d.spawnT = Math.max(0, d.spawnT - dt);
    const dx = px - d.pos.x, dz = pz - d.pos.z;
    const dist = Math.hypot(dx, dz) || 0.001;
    const nx = dx / dist, nz = dz / dist;
    let wx = nx, wz = nz, spd = d.speed;
    const targetAlive = player.alive;
    switch (d.type) {
      case 'swarm': {
        const weave = Math.sin(d.age * 2.6 + d.seed) * 0.55 * Math.min(1, dist / 6);
        wx = nx - nz * weave; wz = nz + nx * weave;
        break;
      }
      case 'gunner': {
        if (dist > 13) { wx = nx; wz = nz; } else if (dist < 8.5) { wx = -nx; wz = -nz; } else { wx = -nz * d.strafe; wz = nx * d.strafe; spd *= 0.55; }
        if (Math.random() < dt * 0.35) d.strafe *= -1;
        const vis = onScreen(d.pos.x, d.pos.z, 0.9);
        if (vis && targetAlive) d.fireT -= dt * D.fire;
        else d.fireT = Math.max(d.fireT, 0.9);
        const tele = clamp(1 - d.fireT / 0.6, 0, 1);
        d.eyeMat.color.copy(EYE_COLORS.gunner).multiplyScalar(1 + tele * 2.5);
        if (tele > 0 && Math.random() < 0.6) sparks.emit(d.pos.x + rand(-0.6, 0.6), 1.4, d.pos.z + rand(-0.6, 0.6), 0, 0, 0, 2, 0.4, 2.4, 0.2, 0, 0);
        if (tele > 0 && tele < 0.15) sfx.charge();
        if (d.fireT <= 0) { fireEnemy(d); d.fireT = rand(1.7, 2.5); }
        break;
      }
      case 'bomber': {
        if (d.state === 'seek') {
          if (dist < 5.8 && targetAlive) { d.state = 'arm'; d.timer = 0.7; sfx.arm(); }
        } else if (d.state === 'arm') {
          d.timer -= dt;
          wx = 0; wz = 0; spd = 0;
          d.vel.multiplyScalar(Math.max(0, 1 - dt * 8));
          const blink = Math.sin(d.age * 40) > 0;
          d.bodyMat.emissive.setRGB(blink ? 2.5 : 0.2, blink ? 2.0 : 0.1, 0);
          if (Math.floor(d.timer * 10) !== Math.floor((d.timer + dt) * 10)) sfx.arm();
          if (d.timer <= 0) { d.state = 'lunge'; d.timer = 0.5; d.lungeX = nx; d.lungeZ = nz; }
        } else if (d.state === 'lunge') {
          d.timer -= dt;
          d.vel.set(d.lungeX * 19, 0, d.lungeZ * 19);
          wx = d.lungeX; wz = d.lungeZ; spd = 19;
          if (dist < d.r + PLAYER_R + 0.3 || d.timer <= 0) { killDrone(d, 'self'); continue; }
        }
        break;
      }
      case 'carrier': {
        if (dist < 9) { wx = -nz; wz = nx; spd *= 0.7; }
        d.timer -= dt;
        if (d.timer <= 0 && state === 'play') {
          d.timer = 3.4;
          let alive = 0;
          for (const o of drones) if (o.alive) alive++;
          if (alive < MAX_ALIVE + 15) {
            for (let i = 0; i < 3; i++) {
              const a = Math.random() * TAU;
              spawnDrone('swarm', d.pos.x + Math.cos(a) * 2.2, d.pos.z + Math.sin(a) * 2.2, Math.cos(a) * 6, Math.sin(a) * 6);
            }
            spawnRing(d.pos.x, d.pos.z, 1, 3.5, 0.4, C_ORANGE, 0.7);
          }
        }
        break;
      }
      default: break;
    }
    if (!targetAlive && d.type !== 'bomber') { wx = -nz * 0.5; wz = nx * 0.5; }
    if (d.state !== 'lunge') {
      const k = Math.min(1, dt * d.def.accel);
      d.vel.x += (wx * spd - d.vel.x) * k;
      d.vel.z += (wz * spd - d.vel.z) * k;
    }
    d.pos.x += d.vel.x * dt;
    d.pos.z += d.vel.z * dt;
    if (d.type !== 'carrier') {
      if (pushOutBoxes(d.pos, d.r)) { d.vel.x += -nz * d.strafe * 2; d.vel.z += nx * d.strafe * 2; }
    }
    d.pos.x = clamp(d.pos.x, -AX - 0.5, AX + 0.5);
    d.pos.z = clamp(d.pos.z, -AZ - 0.5, AZ + 0.5);
    // 플레이어 접촉
    if (player.alive && dist < d.r + PLAYER_R) {
      if (d.type === 'swarm') {
        if (hurtPlayer(d.def.dmg, d.pos.x, d.pos.z)) { killDrone(d, 'contact'); continue; }
      } else if (d.def.dmg > 0 && d.contactCd <= 0) {
        if (hurtPlayer(d.def.dmg, d.pos.x, d.pos.z)) { d.contactCd = 0.9; d.vel.x = -nx * 7; d.vel.z = -nz * 7; }
      }
      // 겹침 해소 (플레이어는 조금만 밀림)
      const over = d.r + PLAYER_R - dist;
      d.pos.x -= nx * over * 0.8; d.pos.z -= nz * over * 0.8;
      player.pos.x += nx * over * 0.2; player.pos.z += nz * over * 0.2;
    }
  }
  // 드론 간 분리
  const n = drones.length;
  for (let i = 0; i < n; i++) {
    const a = drones[i];
    if (!a.alive) continue;
    for (let j = i + 1; j < n; j++) {
      const b = drones[j];
      if (!b.alive) continue;
      const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z;
      const m = (a.r + b.r) * 1.05;
      if (Math.abs(dx) > m || Math.abs(dz) > m) continue;
      const d2 = dx * dx + dz * dz;
      if (d2 >= m * m) continue;
      const d = Math.sqrt(d2) || 0.01;
      const over = (m - d) * 0.5;
      const wa = b.def.mass / (a.def.mass + b.def.mass), wb = 1 - wa;
      const ux = dx / d, uz = dz / d;
      a.pos.x -= ux * over * wa * 2; a.pos.z -= uz * over * wa * 2;
      b.pos.x += ux * over * wb * 2; b.pos.z += uz * over * wb * 2;
    }
  }
  // 죽은 드론 정리
  for (let i = drones.length - 1; i >= 0; i--) if (!drones[i].alive) drones.splice(i, 1);
}

function updateBullets(dt) {
  // 플레이어 탄
  for (let i = pBullets.length - 1; i >= 0; i--) {
    const b = pBullets[i];
    const ox = b.x, oz = b.z;
    b.x += b.vx * dt; b.z += b.vz * dt;
    b.life -= dt;
    let dead = b.life <= 0 || Math.abs(b.x) > AX + 2 || Math.abs(b.z) > AZ + 2;
    if (!dead && inBox(b.x, b.z)) {
      dead = true;
      burst(b.x, 0.95, b.z, 4, 4, 1, 2.4, 3, 0.25, 6);
    }
    if (!dead) {
      for (const c of canisters) {
        if (c.alive && segHit(ox, oz, b.x, b.z, c.x, c.z, c.r + 0.1)) { hitCanister(c, 1); dead = true; burst(b.x, 0.9, b.z, 4, 4, 1, 2, 3, 0.2); break; }
      }
    }
    if (!dead) {
      for (const d of drones) {
        if (!d.alive) continue;
        if (segHit(ox, oz, b.x, b.z, d.pos.x, d.pos.z, d.r + 0.12)) {
          const l = Math.hypot(b.vx, b.vz);
          damageDrone(d, 1, (b.vx / l) * 2.2, (b.vz / l) * 2.2);
          burst(b.x, 1, b.z, 3, 5, 3, 1.6, 0.6, 0.2, 6);
          sfx.hit();
          dead = true;
          break;
        }
      }
    }
    if (dead) { pBullets[i] = pBullets[pBullets.length - 1]; pBullets.pop(); }
  }
  // 적 탄
  for (let i = eBullets.length - 1; i >= 0; i--) {
    const b = eBullets[i];
    const ox = b.x, oz = b.z;
    b.x += b.vx * dt; b.z += b.vz * dt;
    b.life -= dt;
    let dead = b.life <= 0 || Math.abs(b.x) > AX + 2 || Math.abs(b.z) > AZ + 2 || !!inBox(b.x, b.z);
    if (!dead) {
      for (const c of canisters) {
        if (c.alive && segHit(ox, oz, b.x, b.z, c.x, c.z, c.r + 0.2)) { hitCanister(c, 1); dead = true; break; }
      }
    }
    if (!dead && player.alive && segHit(ox, oz, b.x, b.z, player.pos.x, player.pos.z, PLAYER_R + 0.22)) {
      if (hurtPlayer(10, ox, oz)) dead = true;
    }
    if (dead) {
      burst(b.x, 0.95, b.z, 5, 4, 3, 0.6, 2.4, 0.25, 6);
      eBullets[i] = eBullets[eBullets.length - 1];
      eBullets.pop();
    }
  }
}

function updateEmp(dt) {
  for (let i = G.empWaves.length - 1; i >= 0; i--) {
    const w = G.empWaves[i];
    w.t += dt;
    const r = Math.min(1, w.t / 0.5) * EMP_RADIUS;
    for (const d of drones) {
      if (!d.alive || d.empId === w.id) continue;
      const dx = d.pos.x - w.x, dz = d.pos.z - w.z, dist = Math.hypot(dx, dz);
      if (dist < r + d.r) {
        d.empId = w.id;
        damageDrone(d, d.type === 'carrier' ? 25 : 14, (dx / (dist || 1)) * 16, (dz / (dist || 1)) * 16, 'emp');
        if (d.alive && d.type === 'bomber') { d.state = 'seek'; d.bodyMat.emissive.setRGB(0, 0, 0); }
      }
    }
    for (let j = eBullets.length - 1; j >= 0; j--) {
      const b = eBullets[j];
      if (Math.hypot(b.x - w.x, b.z - w.z) < r) { burst(b.x, 1, b.z, 4, 3, 1, 2, 3, 0.3); eBullets[j] = eBullets[eBullets.length - 1]; eBullets.pop(); }
    }
    if (w.t > 0.55) G.empWaves.splice(i, 1);
  }
}

function update(dt) {
  if (window.__deckBot && state === 'play') window.__deckBot(botApi);
  readInput();
  if (state === 'play') {
    G.t += dt;
    G.survivalAcc += dt;
    if (G.survivalAcc >= 1) { G.survivalAcc -= 1; G.score += 5; }
    director(dt);
    if (G.t >= GAME_TIME) { G.t = GAME_TIME; winGame(); }
  }
  updatePlayer(dt);
  updateDrones(dt);
  updateBullets(dt);
  updateEmp(dt);
  // 지연 폭발 (연쇄 반응)
  for (let i = G.blasts.length - 1; i >= 0; i--) {
    const b = G.blasts[i];
    b.delay -= dt;
    if (b.delay <= 0) { G.blasts.splice(i, 1); processBlast(b); }
  }
  // 탱크 재생성
  for (const c of canisters) {
    if (!c.alive) {
      c.respawn -= dt;
      if (c.respawn <= 0 && Math.hypot(player.pos.x - c.x, player.pos.z - c.z) > 2) {
        c.alive = true; c.hp = 3; c.group.visible = true; c.group.scale.setScalar(0.01);
        spawnRing(c.x, c.z, 0.2, 1.6, 0.5, C_CYAN, 0.8);
      }
    }
  }
  // 아이템 수명
  for (let i = G.pickups.length - 1; i >= 0; i--) {
    const p = G.pickups[i];
    p.life -= dt;
    if (p.life <= 0) { scene.remove(p.mesh); G.pickups.splice(i, 1); }
  }
  // 콤보
  if (G.comboT > 0) { G.comboT -= dt; if (G.comboT <= 0) G.combo = 0; }
  // 종료 연출
  if (state === 'ending') {
    G.endT -= dt;
    if (G.endT <= 0) finishGame(G.won);
  }
}

// =====================================================================
// 화면 갱신 (연출)
// =====================================================================
let hudCache = {};
function setText(el, key, v) { if (hudCache[key] !== v) { hudCache[key] = v; el.textContent = v; } }
function setStyle(el, key, prop, v) { if (hudCache[key] !== v) { hudCache[key] = v; el.style[prop] = v; } }

function updateHud() {
  const rem = Math.max(0, GAME_TIME - G.t);
  setText(ui.timer, 'timer', `${String(Math.floor(rem / 60)).padStart(2, '0')}:${String(Math.floor(rem % 60)).padStart(2, '0')}`);
  const urgent = rem <= 30;
  if (hudCache.urgent !== urgent) { hudCache.urgent = urgent; ui.timer.classList.toggle('urgent', urgent); }
  setStyle(ui.progress, 'prog', 'width', `${(G.t / GAME_TIME * 100).toFixed(1)}%`);
  setText(ui.score, 'score', fmt(G.score));
  const mult = comboMult();
  setText(ui.combo, 'combo', G.combo >= 3 ? `${G.combo} 연속 처치 · 배율 x${mult.toFixed(1)}` : '');
  const hot = mult >= 2;
  if (hudCache.hot !== hot) { hudCache.hot = hot; ui.combo.classList.toggle('hot', hot); }
  setText(ui.kills, 'kills', fmt(G.kills));
  setText(ui.wlevel, 'wl', `Lv.${G.wlevel + 1}`);
  setText(ui.wnext, 'wn', G.wlevel < WEAPON_KILLS.length - 1 ? `${WEAPON_KILLS[G.wlevel + 1] - G.kills}마리` : '최대');
  const hp = Math.ceil(player.hp);
  setText(ui.hpText, 'hp', String(hp));
  setStyle(ui.hpFill, 'hpw', 'width', `${hp}%`);
  const low = hp <= 30;
  if (hudCache.low !== low) { hudCache.low = low; hpBar.classList.toggle('low', low); }
  const dashReady = player.dashCd <= 0;
  setText(ui.dashText, 'dash', dashReady ? '준비' : `${player.dashCd.toFixed(1)}초`);
  setStyle(ui.dashFill, 'dashw', 'width', `${((1 - player.dashCd / DASH_CD) * 100).toFixed(0)}%`);
  const emp = Math.floor(player.emp);
  const ready = emp >= 100;
  setText(ui.empText, 'emp', ready ? '준비 완료!' : `${emp}%`);
  setStyle(ui.empFill, 'empw', 'width', `${emp}%`);
  if (hudCache.empReady !== ready) { hudCache.empReady = ready; empBar.classList.toggle('ready', ready); ui.empText.classList.toggle('ready', ready); }
  const boss = drones.find((d) => d.alive && d.type === 'carrier');
  if (hudCache.boss !== !!boss) { hudCache.boss = !!boss; ui.bossbar.classList.toggle('hidden', !boss); }
  if (boss) setStyle(ui.bossFill, 'bossw', 'width', `${(boss.hp / boss.maxHp * 100).toFixed(0)}%`);
}

let realTime = 0;
function updateVisuals(dt, rdt) {
  realTime += rdt;
  // 플레이어
  const pg = player.group;
  pg.position.set(player.pos.x, 0, player.pos.z);
  pg.rotation.y = Math.atan2(player.aim.x, player.aim.z);
  const blinking = player.invuln > 0 && player.dashT <= 0 && Math.sin(realTime * 40) > 0 && state === 'play';
  pg.visible = player.alive && !blinking;
  player.hurtFlash = Math.max(0, player.hurtFlash - rdt * 4);
  playerBodyMat.emissive.setRGB(player.hurtFlash * 2, player.hurtFlash * 0.2, player.hurtFlash * 0.1);
  thrusterMat.color.setRGB(3, 1.2 + Math.random() * 0.5, 0.3).multiplyScalar(player.dashT > 0 ? 2 : 1);
  playerRing.position.x = player.pos.x; playerRing.position.z = player.pos.z;
  playerRing.material.color.setRGB(0.3, 1.5, 2.0).lerp(new THREE.Color(2.5, 0.3, 0.2), player.hp < 30 ? 0.5 + 0.5 * Math.sin(realTime * 8) : 0);
  playerLight.position.set(player.pos.x, 3.2, player.pos.z);
  // 조준선
  const ax = input.aimX - player.pos.x, az = input.aimZ - player.pos.z;
  const len = clamp(Math.hypot(ax, az) - 1.2, 0.2, 18);
  const sx = player.pos.x + player.aim.x * 1.2 + player.aim.z * 0.55;
  const sz = player.pos.z + player.aim.z * 1.2 - player.aim.x * 0.55;
  aimLine.position.set(sx, 0.95, sz);
  aimLine.rotation.set(-Math.PI / 2, 0, Math.atan2(-player.aim.x, -player.aim.z));
  aimLine.scale.set(1, len, 1);
  aimLine.visible = player.alive && state !== 'title';

  // 드론 외형
  for (const d of drones) {
    if (!d.alive) continue;
    const g = d.group;
    const s = d.spawnT > 0 ? 1 - d.spawnT / 0.4 * 0.7 : 1;
    g.scale.setScalar(s);
    g.position.y = (d.type === 'carrier' ? 1.6 : 1.1) + Math.sin(d.age * 3 + d.seed) * 0.12;
    const sp = Math.hypot(d.vel.x, d.vel.z);
    let fx = d.vel.x, fz = d.vel.z;
    if (d.type === 'gunner' || d.type === 'carrier' || sp < 0.5) { fx = player.pos.x - d.pos.x; fz = player.pos.z - d.pos.z; }
    const targetYaw = Math.atan2(fx, fz);
    let dy = targetYaw - g.rotation.y;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    g.rotation.y += dy * Math.min(1, rdt * 10);
    g.rotation.x = clamp(sp * 0.04, 0, 0.4);
    for (const r of d.rotors) r.rotation.y += rdt * 25;
    d.flash = Math.max(0, d.flash - rdt * 8);
    if (d.type !== 'bomber' || d.state === 'seek') {
      const f = d.flash * 3;
      if (d.type === 'bomber') {
        const pulse = 0.4 + 0.4 * Math.sin(d.age * 6);
        d.bodyMat.emissive.setRGB(f + pulse * 0.6, f + pulse * 0.5, f);
      } else d.bodyMat.emissive.setRGB(d.em[0] + f, d.em[1] + f, d.em[2] + f);
    }
    if (d.type === 'carrier') d.eyeMat.color.copy(EYE_COLORS.carrier).multiplyScalar(1 + 0.5 * Math.sin(d.age * 5) + d.flash);
    // 피해 입은 드론은 연기
    if (d.hp < d.maxHp * 0.5 && d.maxHp > 2 && Math.random() < rdt * 12) puffs.emit(d.pos.x, g.position.y + 0.3, d.pos.z, rand(-0.5, 0.5), 1.5, rand(-0.5, 0.5), 0.25, 0.22, 0.2, 0.6, 1);
  }

  // 탄환 인스턴스
  for (let i = 0; i < pBullets.length; i++) {
    const b = pBullets[i];
    dummy.position.set(b.x, 0.95, b.z);
    dummy.rotation.set(0, Math.atan2(b.vx, b.vz), 0);
    dummy.updateMatrix();
    pbMesh.setMatrixAt(i, dummy.matrix);
  }
  pbMesh.count = pBullets.length;
  pbMesh.instanceMatrix.needsUpdate = true;
  const pulse = 1 + Math.sin(realTime * 18) * 0.15;
  for (let i = 0; i < eBullets.length; i++) {
    const b = eBullets[i];
    dummy.position.set(b.x, 1.0, b.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(pulse);
    dummy.updateMatrix();
    ebMesh.setMatrixAt(i, dummy.matrix);
  }
  dummy.scale.setScalar(1);
  ebMesh.count = eBullets.length;
  ebMesh.instanceMatrix.needsUpdate = true;

  // 이펙트
  sparks.update(dt);
  puffs.update(dt);
  for (const r of rings) {
    if (!r.active) continue;
    r.t += dt;
    const f = r.t / r.dur;
    if (f >= 1) { r.active = false; r.mesh.visible = false; continue; }
    const e = 1 - Math.pow(1 - f, 3);
    const s = lerp(r.r0, r.r1, e);
    r.mesh.scale.set(s, s, s);
    r.mesh.material.opacity = r.op * (1 - f);
  }
  for (const p of G.pickups) {
    p.mesh.position.set(p.x, 0.7 + Math.sin(realTime * 3) * 0.12, p.z);
    p.mesh.rotation.y += rdt * 2;
    p.mesh.visible = p.life > 3 || Math.sin(realTime * 20) > 0;
  }
  for (const c of canisters) {
    if (!c.alive) continue;
    if (c.group.scale.x < 1) c.group.scale.setScalar(Math.min(1, c.group.scale.x + rdt * 2));
    c.flash = Math.max(0, c.flash - rdt * 6);
    const k = 1 + 0.15 * Math.sin(realTime * 3 + c.x) + c.flash * 3;
    const dmgTint = c.hp < 3 ? (Math.sin(realTime * (c.hp === 1 ? 24 : 12)) > 0 ? 1 : 0) : 0;
    c.bandMat.color.setRGB(0.2 * k + dmgTint * 2, 1.1 * k, 1.8 * k);
    c.bodyMat.emissive.setRGB(c.flash, c.flash, c.flash);
  }
  // 해치 경고등
  for (const h of hatchObjs) {
    h.warn = Math.max(0, h.warn - dt);
    if (h.warn > 0) {
      const on = Math.sin(realTime * 22) > 0;
      h.lightMat.color.setRGB(on ? 1.9 : 0.4, on ? 0.06 : 0.02, on ? 0.03 : 0.01);
      h.door.material.color.setRGB(on ? 0.5 : 0.1, 0.02, 0.01);
    } else {
      h.lightMat.color.setRGB(0.25, 0.02, 0.005);
      h.door.material.color.setRGB(0.02, 0.02, 0.02);
    }
  }
  // 고장 난 조명 깜빡임
  for (const f of flickerMats) {
    const v = Math.sin(realTime * 13 + f.phase) + Math.sin(realTime * 31 + f.phase * 2);
    f.mat.color.copy(f.base).multiplyScalar(v > 0.4 ? 1 : v > -0.5 ? 0.25 : 0.05);
  }
  breachLights.forEach((l, i) => {
    l.intensity = 10 + Math.sin(realTime * 7 + i) * 3 + (Math.random() < 0.05 ? 8 : 0);
    if (Math.random() < rdt * 3) {
      const b = BREACHES[i], a = Math.random() * TAU;
      burst(b.x + Math.cos(a) * b.r * 0.9, 0.1, b.z + Math.sin(a) * b.r * 0.9, 6, 4, 3, 1.4, 0.4, 0.6, 9);
    }
  });
  // 경보 분위기: 편대 경고 중 붉은 조명
  const alarm = hatchObjs.some((h) => h.warn > 1.3) || (G.finalOpen && state === 'play');
  const alarmK = alarm ? 0.5 + 0.5 * Math.sin(realTime * 5) : 0;
  hemi.color.setRGB(0.56 + alarmK * 0.4, 0.64 - alarmK * 0.3, 0.78 - alarmK * 0.4);

  // 카메라
  const lead = state === 'play' ? clamp(Math.hypot(ax, az), 0, 10) * 0.22 : 0;
  const tx = clamp(player.pos.x + player.aim.x * lead, -21, 21);
  const tz = clamp(player.pos.z + player.aim.z * lead, -14, 12);
  const ck = 1 - Math.exp(-6 * rdt);
  camTarget.x = lerp(camTarget.x, tx, ck);
  camTarget.z = lerp(camTarget.z, tz, ck);
  G.trauma = Math.max(0, G.trauma - rdt * 1.6);
  const sh = G.trauma * G.trauma;
  const shx = (Math.sin(realTime * 61) + Math.sin(realTime * 37.3)) * 0.5 * sh * 0.9;
  const shz = (Math.sin(realTime * 53.7) + Math.sin(realTime * 29.1)) * 0.5 * sh * 0.9;
  if (state === 'title') {
    const a = realTime * 0.08;
    camera.position.set(Math.sin(a) * 26, 26, Math.cos(a) * 26);
    camera.lookAt(0, 0, 0);
  } else {
    camera.position.set(camTarget.x + CAM_OFF.x * camDistScale + shx, CAM_OFF.y * camDistScale, camTarget.z + CAM_OFF.z * camDistScale + shz);
    camera.lookAt(camTarget.x + shx * 0.5, 0, camTarget.z + shz * 0.5);
  }
  // 화면 효과
  const lowHp = state === 'play' && player.hp <= 30 && player.alive;
  const vig = Math.max(player.hurtFlash * 0.9, lowHp ? 0.35 + 0.25 * Math.sin(realTime * 6) : 0);
  ui.vignette.style.opacity = vig.toFixed(2);
  const fo = parseFloat(ui.flash.style.opacity || '0');
  if (fo > 0) ui.flash.style.opacity = Math.max(0, fo - rdt * 2.5).toFixed(2);
  if (lowHp && realTime - G.lastHeart > 0.9) { G.lastHeart = realTime; sfx.heartbeat(); }
  if (bannerTimer > 0) { bannerTimer -= rdt; if (bannerTimer <= 0) ui.banner.classList.remove('show'); }
  ui.crosshair.style.transform = `translate(${mouseClient.x}px, ${mouseClient.y}px)`;
  // 긴장도 → 음악
  let alive = 0;
  for (const d of drones) if (d.alive) alive++;
  sfx.intensity = clamp(G.t / GAME_TIME * 0.7 + alive / MAX_ALIVE * 0.4, 0, 1);
  if (state === 'play' || state === 'ending') updateHud();
}

// =====================================================================
// 메인 루프
// =====================================================================
let last = performance.now();
function frame(now) {
  const rdt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  let dt = rdt;
  if (G.slowT > 0) { G.slowT -= rdt; dt *= 0.3; }
  if (state === 'play' || state === 'ending') update(dt);
  else if (state === 'title') { sparks.update(rdt); puffs.update(rdt); }
  if (state !== 'paused') updateVisuals(state === 'title' ? rdt : dt, rdt);
  composer.render();
}

ui.crosshair.style.left = '0px';
ui.crosshair.style.top = '0px';
document.getElementById('loading').remove();
renderer.setAnimationLoop(frame);

// =====================================================================
// 테스트용 훅 (?debug 일 때만)
// =====================================================================
const botApi = { player, drones, eBullets, canisters, G, input, AX, AZ, DEFS, get state() { return state; } };
if (DEBUG) {
  window.__deck = {
    botApi,
    start: startGame,
    info: () => ({
      state, t: +G.t.toFixed(2), hp: player.hp, score: Math.floor(G.score), kills: G.kills, alive: drones.length,
      wlevel: G.wlevel + 1, emp: Math.floor(player.emp), combo: G.combo, maxCombo: G.maxCombo, pickups: G.pickups.length,
      px: +player.pos.x.toFixed(2), pz: +player.pos.z.toFixed(2), eb: eBullets.length,
    }),
    project(x, z) { const v = new THREE.Vector3(x, 1.1, z).project(camera); return { x: (v.x + 1) / 2 * window.innerWidth, y: (1 - v.y) / 2 * window.innerHeight }; },
    // 렌더 없이 시뮬레이션만 빠르게 진행
    step(sec, dt = 1 / 60) {
      const n = Math.round(sec / dt);
      for (let i = 0; i < n && (state === 'play' || state === 'ending'); i++) {
        update(dt);
        updateVisuals(dt, dt);
      }
      return this.info();
    },
  };
}
