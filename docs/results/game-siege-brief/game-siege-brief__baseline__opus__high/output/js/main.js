import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { buildLevels } from './levels.js';
import {
  PHYS, FLAG_DIM, createWorld, makeBlockBody, makeFlagBody, makeStaticBody, makeStoneBody,
  launchParams, wakeNear, propagateWake,
} from './physics.js';
import { Sfx } from './audio.js';

// ---------------------------------------------------------------------------
// 기본 설정
// ---------------------------------------------------------------------------
const LEVELS = buildLevels();
const BEST_KEY = 'siege-catapult-best';
const SCORE = { stoneBlock: 10, woodBlock: 5, flag: 500, stoneLeft: 300, timePar: 60, timeRate: 5 };

const $ = (id) => document.getElementById(id);
const sfx = new Sfx();

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
$('app').appendChild(renderer.domElement);

const scene = new THREE.Scene();
const HORIZON = new THREE.Color(0xcfe0ea);
scene.fog = new THREE.Fog(HORIZON, 90, 320);

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 6, 12);

// ---------------------------------------------------------------------------
// 절차적 텍스처 (외부 에셋 없음)
// ---------------------------------------------------------------------------
function rand(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
function canvasTex(size, draw, repeat = true) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
const stoneTex = canvasTex(256, (g, s) => {
  const r = rand(7);
  g.fillStyle = '#8d8578'; g.fillRect(0, 0, s, s);
  const rows = 4, rh = s / rows;
  for (let y = 0; y < rows; y++) {
    const off = (y % 2) * (s / 4);
    for (let x = -1; x < 3; x++) {
      const bx = x * (s / 2) + off, by = y * rh;
      const l = 120 + r() * 40;
      g.fillStyle = `rgb(${l + 8},${l},${l - 12})`;
      g.fillRect(bx + 3, by + 3, s / 2 - 6, rh - 6);
      for (let k = 0; k < 60; k++) {
        const d = r() * 40 - 20;
        g.fillStyle = `rgba(${d > 0 ? 255 : 0},${d > 0 ? 250 : 0},${d > 0 ? 240 : 0},${Math.abs(d) / 260})`;
        g.fillRect(bx + 3 + r() * (s / 2 - 8), by + 3 + r() * (rh - 8), 2 + r() * 6, 2 + r() * 4);
      }
    }
  }
  g.strokeStyle = 'rgba(40,35,30,0.55)'; g.lineWidth = 3;
  for (let y = 0; y <= rows; y++) { g.beginPath(); g.moveTo(0, y * rh); g.lineTo(s, y * rh); g.stroke(); }
});
const woodTex = canvasTex(256, (g, s) => {
  const r = rand(3);
  g.fillStyle = '#8a5a32'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 70; i++) {
    const y = r() * s, l = r();
    g.strokeStyle = `rgba(${l > 0.5 ? '170,115,65' : '70,40,20'},${0.25 + r() * 0.35})`;
    g.lineWidth = 1 + r() * 3;
    g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= s; x += 16) g.lineTo(x, y + Math.sin(x * 0.03 + i) * 3);
    g.stroke();
  }
  g.fillStyle = 'rgba(40,22,10,0.6)';
  for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(r() * s, r() * s, 6, 3, 0, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = 'rgba(30,18,8,0.7)'; g.fillRect(0, 0, s, 3); g.fillRect(0, s / 2, s, 2);
});
const grassTex = canvasTex(256, (g, s) => {
  const r = rand(11);
  g.fillStyle = '#5d8a3a'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 2600; i++) {
    const l = r();
    g.fillStyle = l > 0.5 ? `rgba(120,170,70,${0.25 * r()})` : `rgba(40,70,25,${0.3 * r()})`;
    g.fillRect(r() * s, r() * s, 2 + r() * 4, 2 + r() * 4);
  }
});
grassTex.repeat.set(70, 70);
const rockTex = canvasTex(256, (g, s) => {
  const r = rand(19);
  g.fillStyle = '#77716a'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 300; i++) {
    const l = 80 + r() * 80;
    g.fillStyle = `rgba(${l},${l - 4},${l - 10},0.35)`;
    g.beginPath(); g.arc(r() * s, r() * s, 3 + r() * 16, 0, Math.PI * 2); g.fill();
  }
});
const flagTex = canvasTex(256, (g, s) => {
  g.fillStyle = '#b3202a'; g.fillRect(0, 0, s, s);
  g.fillStyle = '#e9c24a'; g.fillRect(0, 0, s, 18); g.fillRect(0, s - 18, s, 18);
  // 왕관 문장
  g.fillStyle = '#f2d060';
  g.beginPath();
  g.moveTo(70, 170); g.lineTo(186, 170); g.lineTo(196, 90); g.lineTo(160, 130); g.lineTo(128, 70);
  g.lineTo(96, 130); g.lineTo(60, 90); g.closePath(); g.fill();
  g.fillRect(70, 178, 116, 14);
}, false);
const softTex = canvasTex(64, (g, s) => {
  const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, s, s);
}, false);

const MAT = {
  stone: new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.92, metalness: 0 }),
  wood: new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.85, metalness: 0 }),
  roof: new THREE.MeshStandardMaterial({ map: woodTex, color: 0xb08060, roughness: 0.85 }),
  rock: new THREE.MeshStandardMaterial({ map: rockTex, roughness: 1 }),
  ammo: new THREE.MeshStandardMaterial({ color: 0x8b847a, roughness: 0.95, flatShading: true }),
  iron: new THREE.MeshStandardMaterial({ color: 0x3b3b40, roughness: 0.5, metalness: 0.6 }),
  rope: new THREE.MeshStandardMaterial({ color: 0xc9b07a, roughness: 1 }),
  flag: new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.8 }),
  pole: new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 0.6 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xe3b84a, roughness: 0.35, metalness: 0.8 }),
};

// 블록 크기에 맞춰 UV를 늘려 텍스처가 늘어지지 않도록 함
const geoCache = new Map();
function boxGeo(sx, sy, sz, tile = 1.6) {
  const key = `${sx.toFixed(3)}_${sy.toFixed(3)}_${sz.toFixed(3)}_${tile}`;
  if (geoCache.has(key)) return geoCache.get(key);
  const geo = new THREE.BoxGeometry(sx, sy, sz);
  const uv = geo.attributes.uv;
  const dims = [[sz, sy], [sz, sy], [sx, sz], [sx, sz], [sx, sy], [sx, sy]];
  for (let f = 0; f < 6; f++) {
    for (let v = 0; v < 4; v++) {
      const i = f * 4 + v;
      uv.setXY(i, uv.getX(i) * dims[f][0] / tile, uv.getY(i) * dims[f][1] / tile * 2);
    }
  }
  geoCache.set(key, geo);
  return geo;
}

// ---------------------------------------------------------------------------
// 환경: 하늘, 조명, 지면, 장식
// ---------------------------------------------------------------------------
{
  const skyGeo = new THREE.SphereGeometry(600, 32, 16);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(0x3d7fd0) }, bottom: { value: HORIZON.clone() } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying vec3 vP; void main(){ float h = clamp(vP.y*1.6+0.05,0.,1.); gl_FragColor = vec4(mix(bottom, top, pow(h,0.7)),1.); }',
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));
}
const clouds = [];
scene.add(new THREE.HemisphereLight(0xdfefff, 0x5a6b3a, 0.85));
const sun = new THREE.DirectionalLight(0xfff1d6, 2.4);
sun.position.set(-30, 50, 20);
sun.target.position.set(0, 0, -30);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -36, right: 36, top: 44, bottom: -44, near: 5, far: 140 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);

{
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  // 흙길
  const path = new THREE.Mesh(new THREE.PlaneGeometry(4, 30), new THREE.MeshStandardMaterial({ color: 0x8a7350, roughness: 1, transparent: true, opacity: 0.55 }));
  path.rotation.x = -Math.PI / 2; path.position.set(0, 0.01, -8); path.receiveShadow = true;
  scene.add(path);

  // 나무들
  const r = rand(42);
  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.25, 1.6, 6);
  const leafGeo = new THREE.ConeGeometry(1.3, 3.4, 7);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5a3d22, roughness: 1 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f5e2a, roughness: 1, flatShading: true });
  const N = 140;
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, N);
  const leaves = new THREE.InstancedMesh(leafGeo, leafMat, N);
  trunks.castShadow = leaves.castShadow = true;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3();
  let n = 0;
  while (n < N) {
    const x = (r() * 2 - 1) * 140, z = 30 - r() * 170;
    if (Math.abs(x) < 20 && z > -70 && z < 14) continue;
    const s = 0.8 + r() * 0.9;
    sc.set(s, s, s); q.setFromEuler(new THREE.Euler(0, r() * 6, 0));
    m.compose(p.set(x, 0.8 * s, z), q, sc); trunks.setMatrixAt(n, m);
    m.compose(p.set(x, (1.6 + 1.5) * s, z), q, sc); leaves.setMatrixAt(n, m);
    n++;
  }
  scene.add(trunks, leaves);

  // 먼 산
  const mMat = new THREE.MeshStandardMaterial({ color: 0x6f8597, roughness: 1, flatShading: true });
  for (let i = 0; i < 16; i++) {
    const a = -Math.PI * 0.95 + (i / 15) * Math.PI * 0.9;
    const d = 230 + r() * 60;
    const h = 40 + r() * 60;
    const mt = new THREE.Mesh(new THREE.ConeGeometry(30 + r() * 30, h, 5), mMat);
    mt.position.set(Math.cos(a) * d, h / 2 - 2, Math.sin(a) * d - 40);
    mt.rotation.y = r() * 3;
    scene.add(mt);
  }
  // 구름
  const cloudMat = new THREE.SpriteMaterial({ map: softTex, color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false, fog: false });
  for (let i = 0; i < 18; i++) {
    const g = new THREE.Group();
    for (let k = 0; k < 5; k++) {
      const s = new THREE.Sprite(cloudMat);
      s.scale.setScalar(18 + r() * 18);
      s.position.set((r() - 0.5) * 30, (r() - 0.5) * 5, (r() - 0.5) * 10);
      g.add(s);
    }
    g.position.set((r() - 0.5) * 360, 60 + r() * 40, -40 - r() * 260);
    g.userData.speed = 0.5 + r();
    scene.add(g);
    clouds.push(g);
  }
}

// ---------------------------------------------------------------------------
// 투석기 모델
// ---------------------------------------------------------------------------
const catapult = new THREE.Group();
scene.add(catapult);
const ARM_PIVOT = new THREE.Vector3(0, 1.05, 0.25);
const ARM_LEN = 2.45;
const ARM_REST = 1.2;      // 뒤로 젖힌 장전 각도 (+Z 방향)
const ARM_RELEASE = -0.5;  // 발사 시 멈추는 각도
let arm, cupStone;
{
  const add = (geo, mat, x, y, z, parent = catapult) => {
    const mm = new THREE.Mesh(geo, mat);
    mm.position.set(x, y, z); mm.castShadow = true; mm.receiveShadow = true;
    parent.add(mm); return mm;
  };
  const W = MAT.wood;
  add(boxGeo(0.28, 0.28, 3.4, 1), W, -0.85, 0.55, 0.3);
  add(boxGeo(0.28, 0.28, 3.4, 1), W, 0.85, 0.55, 0.3);
  add(boxGeo(1.98, 0.24, 0.26, 1), W, 0, 0.55, -1.2);
  add(boxGeo(1.98, 0.24, 0.26, 1), W, 0, 0.55, 1.8);
  add(boxGeo(1.98, 0.2, 0.22, 1), W, 0, 0.55, 0.25);
  // 지지대(A 프레임)
  for (const sx of [-0.85, 0.85]) {
    const a = add(boxGeo(0.2, 2.2, 0.2, 1), W, sx, 1.5, -0.62); a.rotation.x = 0.1;
    const b = add(boxGeo(0.2, 1.5, 0.2, 1), W, sx, 1.05, -0.05); b.rotation.x = -0.75;
    add(boxGeo(0.22, 0.6, 0.22, 1), W, sx, 0.85, 0.25);
  }
  add(boxGeo(1.98, 0.22, 0.22, 1), W, 0, 2.5, -0.62); // 멈춤대
  add(new THREE.CylinderGeometry(0.09, 0.09, 1.9, 10).rotateZ(Math.PI / 2), MAT.iron, ARM_PIVOT.x, ARM_PIVOT.y, ARM_PIVOT.z);
  // 바퀴
  const wheelGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.18, 16).rotateZ(Math.PI / 2);
  for (const [x, z] of [[-1.05, -0.9], [1.05, -0.9], [-1.05, 1.5], [1.05, 1.5]]) {
    add(wheelGeo, W, x, 0.48, z);
    add(new THREE.CylinderGeometry(0.12, 0.12, 0.22, 8).rotateZ(Math.PI / 2), MAT.iron, x, 0.48, z);
  }
  // 팔
  arm = new THREE.Group();
  arm.position.copy(ARM_PIVOT);
  catapult.add(arm);
  add(boxGeo(0.2, ARM_LEN + 0.7, 0.2, 1), W, 0, ARM_LEN / 2 - 0.35, 0, arm);
  const cup = add(new THREE.CylinderGeometry(0.46, 0.3, 0.3, 12, 1, true), MAT.wood, 0, ARM_LEN, -0.2, arm);
  cup.rotation.x = -Math.PI / 2;
  cup.material = MAT.wood.clone(); cup.material.side = THREE.DoubleSide;
  add(new THREE.CircleGeometry(0.3, 12).rotateY(Math.PI), MAT.wood, 0, ARM_LEN, -0.06, arm).material = cup.material;
  add(boxGeo(0.6, 0.6, 0.6, 1), MAT.iron, 0, -0.6, 0, arm); // 평형추
  cupStone = add(makeRockGeo(), MAT.ammo, 0, ARM_LEN, -0.5, arm);
  arm.rotation.x = ARM_REST;
}
function makeRockGeo() {
  const g = new THREE.IcosahedronGeometry(PHYS.stoneRadius, 1);
  const pos = g.attributes.position;
  const r = rand(5);
  const map = new Map();
  for (let i = 0; i < pos.count; i++) {
    const k = `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`;
    if (!map.has(k)) map.set(k, 0.9 + r() * 0.16);
    const f = map.get(k);
    pos.setXYZ(i, pos.getX(i) * f, pos.getY(i) * f, pos.getZ(i) * f);
  }
  g.computeVertexNormals();
  return g;
}
const rockGeo = makeRockGeo();

// 궤적 미리보기 점
const DOTS = 70;
const dotMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }), DOTS);
dotMesh.frustumCulled = false;
scene.add(dotMesh);
const lastDotMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffd060, transparent: true, opacity: 0.6 }), DOTS);
lastDotMesh.frustumCulled = false;
scene.add(lastDotMesh);

// 지난 돌의 첫 착탄 지점 표시
const CAM_DEFAULT = { yawOff: 0.28, phi: 0.4, dist: 11 };
const landMarker = new THREE.Mesh(
  new THREE.RingGeometry(0.45, 0.75, 24).rotateX(-Math.PI / 2),
  new THREE.MeshBasicMaterial({ color: 0xff5533, transparent: true, opacity: 0.85, depthTest: false }),
);
landMarker.renderOrder = 5;
landMarker.visible = false;
scene.add(landMarker);
function markLanding(p, normalUp = true) {
  landMarker.position.set(p.x, normalUp ? Math.max(0.03, p.y - PHYS.stoneRadius + 0.03) : p.y, p.z);
  landMarker.visible = true;
}

// 먼지 파티클
const dustPool = [];
{
  const mat = new THREE.SpriteMaterial({ map: softTex, color: 0xcdbb9a, transparent: true, depthWrite: false });
  for (let i = 0; i < 60; i++) {
    const s = new THREE.Sprite(mat.clone());
    s.visible = false; s.userData = { life: 0, max: 1, vel: new THREE.Vector3() };
    scene.add(s); dustPool.push(s);
  }
}
let dustIdx = 0;
function spawnDust(p, n = 8, strength = 1) {
  for (let i = 0; i < n; i++) {
    const s = dustPool[dustIdx++ % dustPool.length];
    s.visible = true;
    s.position.set(p.x + (Math.random() - 0.5) * 0.8, p.y + Math.random() * 0.4, p.z + (Math.random() - 0.5) * 0.8);
    s.userData.vel.set((Math.random() - 0.5) * 3 * strength, (0.6 + Math.random() * 1.6) * strength, (Math.random() - 0.5) * 3 * strength);
    s.userData.life = 0; s.userData.max = 0.9 + Math.random() * 0.8;
    s.scale.setScalar(0.6);
  }
}
function updateDust(dt) {
  for (const s of dustPool) {
    if (!s.visible) continue;
    const u = s.userData;
    u.life += dt;
    if (u.life >= u.max) { s.visible = false; continue; }
    s.position.addScaledVector(u.vel, dt);
    u.vel.multiplyScalar(1 - dt * 1.8);
    const k = u.life / u.max;
    s.scale.setScalar(0.6 + k * 2.6);
    s.material.opacity = 0.7 * (1 - k);
  }
}

// ---------------------------------------------------------------------------
// 물리 세계와 스테이지
// ---------------------------------------------------------------------------
let phys = createWorld(CANNON);
const level = {
  def: null, idx: 0, objs: [], blocks: [], blockBodies: [], stones: [], flag: null, flagMesh: null, cloth: null,
};

function clearLevel() {
  for (const o of level.objs) {
    scene.remove(o.mesh);
  }
  level.objs = []; level.blocks = []; level.blockBodies = []; level.stones = [];
  level.flag = null; level.flagMesh = null; level.cloth = null;
  phys = createWorld(CANNON);
}

function addObj(mesh, body, extra = {}) {
  scene.add(mesh);
  phys.world.addBody(body);
  const o = { mesh, body, ...extra };
  level.objs.push(o);
  return o;
}

function buildFlagMesh() {
  const g = new THREE.Group();
  const [px, py, pz] = FLAG_DIM.plate, [qx, qy] = FLAG_DIM.pole, o = FLAG_DIM.origin;
  const plate = new THREE.Mesh(boxGeo(px, py, pz, 1), MAT.wood);
  plate.position.y = -o + py / 2;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(qx / 2, qx / 2 * 1.2, qy, 10), MAT.pole);
  pole.position.y = -o + py + qy / 2;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), MAT.gold);
  knob.position.y = -o + py + qy + 0.08;
  const clothGeo = new THREE.PlaneGeometry(1.3, 0.85, 16, 6);
  clothGeo.translate(0.65 + qx / 2, 0, 0);
  const cloth = new THREE.Mesh(clothGeo, MAT.flag);
  cloth.position.y = -o + py + qy - 0.45;
  cloth.userData.base = clothGeo.attributes.position.array.slice();
  for (const m of [plate, pole, knob, cloth]) { m.castShadow = true; m.receiveShadow = true; g.add(m); }
  return { group: g, cloth };
}

function loadLevel(idx) {
  clearLevel();
  const def = LEVELS[idx];
  level.def = def; level.idx = idx;
  for (const s of def.statics) {
    const body = makeStaticBody(CANNON, s, phys.mats);
    const mesh = new THREE.Mesh(boxGeo(...s.size, 3), MAT.rock);
    mesh.position.set(...s.pos); mesh.castShadow = mesh.receiveShadow = true;
    addObj(mesh, body);
  }
  for (const s of def.blocks) {
    const body = makeBlockBody(CANNON, s, phys.mats);
    const mat = s.roof ? MAT.roof : MAT[s.type];
    const mesh = new THREE.Mesh(boxGeo(...s.size, s.type === 'wood' ? 2.4 : 1.6), mat);
    mesh.castShadow = mesh.receiveShadow = true;
    body.sleep();
    const o = addObj(mesh, body, { start: body.position.clone(), fallen: false, type: s.type, dyn: true });
    level.blocks.push(o); level.blockBodies.push(body);
    body.addEventListener('collide', onBlockCollide);
  }
  // 깃발
  const fb = makeFlagBody(CANNON, def.flag.pos, phys.mats);
  fb.sleep();
  const fm = buildFlagMesh();
  const fo = addObj(fm.group, fb, { dyn: true });
  level.flag = fb; level.flagMesh = fm.group; level.cloth = fm.cloth;
  level.blockBodies.push(fb);
  fb.addEventListener('collide', (e) => {
    if (e.body.isGround) onFlagDown();
  });
  syncMeshes();
  void fo;
}

function syncMeshes() {
  for (const o of level.objs) {
    if (o.body.type === CANNON.Body.STATIC) continue;
    o.mesh.position.copy(o.body.position);
    o.mesh.quaternion.copy(o.body.quaternion);
  }
}

let lastSoundAt = 0;
function onBlockCollide(e) {
  const v = Math.abs(e.contact.getImpactVelocityAlongNormal());
  if (v < 2.2) return;
  const now = performance.now();
  if (now - lastSoundAt < 55) return;
  lastSoundAt = now;
  const self = e.target;
  const isWood = self.mass < 6;
  sfx.impact(Math.min(1, v / 12), isWood ? 'wood' : 'stone', distVol(self.position));
  if (v > 4 && (e.body.isGround)) spawnDust(self.position, 4, 0.7);
}
function distVol(p) {
  const d = camera.position.distanceTo(p);
  return Math.max(0.15, Math.min(1, 25 / (d + 5)));
}

// ---------------------------------------------------------------------------
// 게임 상태
// ---------------------------------------------------------------------------
const G = {
  state: 'menu', // menu | aim | swing | flying | settling | final | won | clear | over | victory
  paused: false,
  yaw: 0, pitch: THREE.MathUtils.degToRad(40), power: 0, lastPower: -1,
  charging: false, chargeT: 0,
  stonesLeft: 0, runScore: 0, stageBlockScore: 0, stageTime: 0,
  stateT: 0, wind: 0, flagDown: false, currentStone: null, slowT: 0,
  viewCastle: false, camYawOff: 0.28, camPhi: 0.4, camDist: 11, shake: 0,
  best: Number(localStorage.getItem(BEST_KEY) || 0),
};

function setState(s) { G.state = s; G.stateT = 0; }

function startRun() {
  G.runScore = 0;
  startStage(0);
}

function startStage(idx) {
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  G.paused = false;
  loadLevel(idx);
  const d = level.def;
  G.stonesLeft = d.stones;
  G.stageBlockScore = 0;
  G.stageTime = 0;
  G.flagDown = false;
  G.yaw = 0; G.pitch = THREE.MathUtils.degToRad(40); G.power = 0; G.lastPower = -1;
  G.charging = false; G.currentStone = null;
  G.viewCastle = false; G.camYawOff = CAM_DEFAULT.yawOff; G.camPhi = CAM_DEFAULT.phi; G.camDist = CAM_DEFAULT.dist;
  landMarker.visible = false;
  rollWind();
  arm.rotation.x = ARM_REST; cupStone.visible = true;
  catapult.rotation.y = 0;
  hideScreens();
  $('hud').classList.remove('hidden');
  setState('aim');
  camSnap();
  toast(`스테이지 ${idx + 1} — ${d.name}`, d.desc, 3200);
  updateHud(true);
}

function rollWind() {
  const w = level.def.wind;
  if (w.mode === 'fixed') G.wind = w.x;
  else if (w.mode === 'random') G.wind = Math.round(((Math.random() * 2 - 1) * w.max) * 10) / 10;
  else G.wind = 0;
}

function fire() {
  if (G.state !== 'aim' || G.stonesLeft <= 0) return;
  G.lastPower = G.power;
  G.stonesLeft--;
  setState('swing');
  sfx.launch();
  updateHud(true);
}

function releaseStone() {
  const { origin, vel } = launchParams(G.yaw, G.pitch, G.lastPower);
  const body = makeStoneBody(CANNON, phys.mats);
  body.position.set(...origin);
  body.velocity.set(...vel);
  body.angularVelocity.set(Math.random() * 4 - 2, Math.random() * 2, Math.random() * 4 - 2);
  const mesh = new THREE.Mesh(rockGeo, MAT.ammo);
  mesh.castShadow = true;
  const o = addObj(mesh, body, { dyn: true, stone: true, hit: false });
  level.stones.push(o);
  body.addEventListener('collide', (e) => {
    const v = Math.abs(e.contact.getImpactVelocityAlongNormal());
    if (e.body.isBlock || e.body.isFlag) {
      wakeNear(level.blockBodies, body.position, 6);
      if (!o.hit) { G.shake = Math.min(1, v / 18); }
    }
    if (v > 1.5) {
      const now = performance.now();
      if (now - lastSoundAt > 40) {
        lastSoundAt = now;
        sfx.impact(Math.min(1, v / 16), e.body.isGround ? 'ground' : (e.body.mass && e.body.mass < 6 ? 'wood' : 'stone'), distVol(body.position));
      }
      if (v > 3) spawnDust(body.position, e.body.isGround ? 10 : 6, Math.min(1.5, v / 10));
    }
    if (!o.hit) markLanding(body.position);
    o.hit = true;
  });
  G.currentStone = o;
  G.slowT = 0;
  cupStone.visible = false;
  setState('flying');
}

function onFlagDown() {
  if (G.flagDown) return;
  if (!['aim', 'swing', 'flying', 'settling', 'final'].includes(G.state)) return;
  G.flagDown = true;
  G.charging = false;
  setState('won');
  sfx.fanfare();
  toast('깃발이 떨어졌다!', '성탑 함락', 2200);
}

function stageResult() {
  const blocks = G.stageBlockScore;
  const stones = G.stonesLeft * SCORE.stoneLeft;
  const time = Math.max(0, Math.round((SCORE.timePar - G.stageTime) * SCORE.timeRate));
  return { blocks, flag: SCORE.flag, stones, time, total: blocks + SCORE.flag + stones + time };
}

function showClear() {
  const r = stageResult();
  G.runScore += r.total;
  G.stageBlockScore = 0;
  setState('clear');
  const last = level.idx === LEVELS.length - 1;
  if (last) { showVictory(); return; }
  $('clearName').textContent = `스테이지 ${level.idx + 1} · ${level.def.name}  (${G.stageTime.toFixed(1)}초)`;
  $('clearTable').innerHTML = `
    <tr><td>무너뜨린 블록</td><td>${r.blocks}</td></tr>
    <tr><td>깃발 함락</td><td>+${r.flag}</td></tr>
    <tr><td>남은 돌 ${G.stonesLeft}개 × ${SCORE.stoneLeft}</td><td>+${r.stones}</td></tr>
    <tr><td>시간 보너스</td><td>+${r.time}</td></tr>
    <tr class="sum"><td>스테이지 점수</td><td>${r.total}</td></tr>`;
  $('clearTotal').textContent = G.runScore.toLocaleString();
  $('clearScreen').classList.remove('hidden');
}

function saveBest() {
  const isNew = G.runScore > G.best;
  if (isNew) { G.best = G.runScore; localStorage.setItem(BEST_KEY, String(G.best)); }
  return isNew;
}

function showVictory() {
  setState('victory');
  const isNew = saveBest();
  $('winScore').textContent = G.runScore.toLocaleString();
  $('winBest').textContent = G.best.toLocaleString();
  $('winBestLine').innerHTML = isNew ? '<span class="new-record">새 최고 기록!</span>' : `최고 기록: ${G.best.toLocaleString()}점`;
  $('winScreen').classList.remove('hidden');
}

function showGameOver() {
  G.runScore += G.stageBlockScore;
  G.stageBlockScore = 0;
  setState('over');
  sfx.fail();
  const isNew = saveBest();
  $('overMsg').textContent = `스테이지 ${level.idx + 1} · ${level.def.name}에서 돌이 모두 떨어졌지만 깃발은 아직 휘날립니다…`;
  $('overScore').textContent = G.runScore.toLocaleString();
  $('overBest').innerHTML = `${G.best.toLocaleString()}점${isNew ? ' <span class="new-record">(새 기록!)</span>' : ''}`;
  $('overScreen').classList.remove('hidden');
}

function hideScreens() {
  for (const id of ['startScreen', 'clearScreen', 'overScreen', 'winScreen', 'pauseScreen', 'loading']) $(id).classList.add('hidden');
}

function goMenu() {
  hideScreens();
  $('hud').classList.add('hidden');
  $('bestStart').textContent = G.best.toLocaleString();
  $('startScreen').classList.remove('hidden');
  setState('menu');
}

function togglePause() {
  if (!['aim', 'swing', 'flying', 'settling', 'final', 'won'].includes(G.state)) return;
  G.paused = !G.paused;
  G.charging = false;
  $('pauseScreen').classList.toggle('hidden', !G.paused);
}

// ---------------------------------------------------------------------------
// 입력
// ---------------------------------------------------------------------------
const keys = new Set();
window.addEventListener('keydown', (e) => {
  const k = e.code;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(k)) e.preventDefault();
  if (e.repeat && k !== 'Space') { keys.add(k); return; }
  keys.add(k);
  if (k === 'Escape' || k === 'KeyP') { togglePause(); return; }
  if (k === 'Enter' || k === 'NumpadEnter') {
    e.preventDefault();
    sfx.unlock();
    if (G.state === 'menu') startRun();
    else if (G.state === 'clear') startStage(level.idx + 1);
    else if (G.state === 'over' || G.state === 'victory') startRun();
    else if (G.paused) togglePause();
    return;
  }
  if (G.paused) return;
  if (k === 'KeyR' && (G.state === 'over' || G.state === 'victory')) { startRun(); return; }
  if (k === 'KeyV') G.viewCastle = !G.viewCastle;
  if (k === 'Space' && !e.repeat) beginCharge();
});
window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
  if (e.code === 'Space') endCharge();
});
window.addEventListener('blur', () => { keys.clear(); G.charging = false; });

function beginCharge() {
  if (G.state !== 'aim' || G.paused || G.stonesLeft <= 0) return;
  sfx.unlock();
  G.charging = true; G.chargeT = 0; G.power = 0;
  G.viewCastle = false;
}
function endCharge() {
  if (!G.charging) return;
  G.charging = false;
  fire();
}

const canvas = renderer.domElement;
let dragging = false, lastX = 0, lastY = 0;
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('mousedown', (e) => {
  if (e.button === 0) beginCharge();
  if (e.button === 2) { dragging = true; lastX = e.clientX; lastY = e.clientY; }
});
window.addEventListener('mouseup', (e) => {
  if (e.button === 0) endCharge();
  if (e.button === 2) dragging = false;
});
window.addEventListener('mousemove', (e) => {
  if (!dragging) return;
  const dx = e.clientX - lastX, dy = e.clientY - lastY;
  lastX = e.clientX; lastY = e.clientY;
  G.camYawOff -= dx * 0.005;
  G.camPhi = THREE.MathUtils.clamp(G.camPhi + dy * 0.004, 0.05, 1.3);
});
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  G.camDist = THREE.MathUtils.clamp(G.camDist * (1 + Math.sign(e.deltaY) * 0.1), 5, 30);
}, { passive: false });

$('btnStart').onclick = () => { sfx.unlock(); startRun(); };
$('btnNext').onclick = () => startStage(level.idx + 1);
$('btnRetry').onclick = () => startRun();
$('btnAgain').onclick = () => startRun();
$('btnResume').onclick = () => togglePause();
$('btnRestart').onclick = () => { G.paused = false; startRun(); };

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------------------------------------------------------------------------
// HUD
// ---------------------------------------------------------------------------
let toastTimer = 0;
function toast(title, sub = '', ms = 1800) {
  const el = $('toast');
  el.innerHTML = `${title}${sub ? `<small>${sub}</small>` : ''}`;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

let hudCache = {};
function setText(id, v) { if (hudCache[id] !== v) { hudCache[id] = v; $(id).textContent = v; } }
function updateHud(force = false) {
  if (force) hudCache = {};
  const d = level.def;
  if (!d) return;
  setText('hudStage', `스테이지 ${level.idx + 1} / ${LEVELS.length}`);
  setText('hudStageName', d.name);
  setText('hudScore', (G.runScore + G.stageBlockScore).toLocaleString());
  setText('hudTime', G.stageTime.toFixed(1));
  setText('hudPitch', `${Math.round(THREE.MathUtils.radToDeg(G.pitch))}°`);
  const yd = Math.round(-THREE.MathUtils.radToDeg(G.yaw));
  setText('hudYaw', yd === 0 ? '0°' : `${yd > 0 ? '오른쪽' : '왼쪽'} ${Math.abs(yd)}°`);
  setText('hudPower', `${Math.round((G.charging ? G.power : Math.max(0, G.lastPower)) * 100)}%`);
  $('powerFill').style.width = `${(G.charging ? G.power : 0) * 100}%`;
  const pl = $('powerLast');
  if (G.lastPower >= 0) { pl.style.display = 'block'; pl.style.left = `calc(${G.lastPower * 100}% - 1px)`; } else pl.style.display = 'none';
  const sk = `${G.stonesLeft}/${d.stones}`;
  if (hudCache.stones !== sk) {
    hudCache.stones = sk;
    $('hudStones').innerHTML = Array.from({ length: d.stones }, (_, i) => `<div class="stone-ico ${i < G.stonesLeft ? '' : 'used'}"></div>`).join('');
  }
  let wt = '바람 없음';
  if (G.wind !== 0) wt = `바람 ${G.wind < 0 ? '← ' : ''}${Math.abs(G.wind).toFixed(1)} m/s${G.wind > 0 ? ' →' : ''}`;
  if (d.wind.mode === 'random' && G.wind !== 0) wt += ' (매번 바뀜)';
  setText('hudWind', wt);
}

// ---------------------------------------------------------------------------
// 궤적 미리보기
// ---------------------------------------------------------------------------
const _m = new THREE.Matrix4();
const _hidden = new THREE.Matrix4().makeScale(0, 0, 0);
function simulatePath(power, maxT, mesh, every = 3) {
  const { origin, vel } = launchParams(G.yaw, G.pitch, power);
  let [x, y, z] = origin, [vx, vy, vz] = vel;
  const dt = PHYS.dt, damp = Math.pow(1 - 0.01, dt), ax = G.wind * PHYS.windAccel;
  let n = 0;
  const steps = Math.floor(maxT / dt);
  for (let k = 1; k <= steps && n < DOTS; k++) {
    vx += ax * dt; vy += PHYS.gravity * dt;
    vx *= damp; vy *= damp; vz *= damp;
    x += vx * dt; y += vy * dt; z += vz * dt;
    if (y < 0) break;
    if (k % every === 0) {
      const s = 1 - (k / steps) * 0.6;
      _m.makeScale(s, s, s).setPosition(x, y, z);
      mesh.setMatrixAt(n++, _m);
    }
  }
  for (let i = n; i < DOTS; i++) mesh.setMatrixAt(i, _hidden);
  mesh.instanceMatrix.needsUpdate = true;
}
function updatePreview() {
  const show = G.state === 'aim' && !G.paused;
  dotMesh.visible = show;
  lastDotMesh.visible = show && G.lastPower >= 0;
  if (!show) return;
  const p = G.charging ? G.power : (G.lastPower >= 0 ? G.lastPower : 0.5);
  simulatePath(p, level.def.preview, dotMesh, 3);
  dotMesh.material.opacity = G.charging ? 0.9 : 0.45;
  if (G.lastPower >= 0 && G.charging) simulatePath(G.lastPower, level.def.preview, lastDotMesh, 4);
  else lastDotMesh.visible = false;
}

// ---------------------------------------------------------------------------
// 카메라
// ---------------------------------------------------------------------------
const camPos = new THREE.Vector3(0, 6, 12);
const camLook = new THREE.Vector3(0, 2, -20);
const _v = new THREE.Vector3(), _t = new THREE.Vector3();
function aimCam(outPos, outLook) {
  const theta = G.yaw + G.camYawOff;
  const pivot = _t.set(0, 2.2, 0);
  outPos.set(
    pivot.x + Math.sin(theta) * Math.cos(G.camPhi) * G.camDist,
    pivot.y + Math.sin(G.camPhi) * G.camDist,
    pivot.z + Math.cos(theta) * Math.cos(G.camPhi) * G.camDist,
  );
  outLook.set(pivot.x - Math.sin(G.yaw) * 22, 1.4, pivot.z - Math.cos(G.yaw) * 22);
}
function castleCam(outPos, outLook) {
  const f = level.def.focus;
  outLook.set(f[0], f[1] - 0.5, f[2]);
  outPos.set(f[0] + 17, f[1] + 9, f[2] + 23);
}
function camSnap() { aimCam(camPos, camLook); }
function updateCamera(dt) {
  const desiredPos = new THREE.Vector3(), desiredLook = new THREE.Vector3();
  let k = 3.5;
  const s = G.currentStone;
  if ((G.state === 'flying') && s) {
    const p = s.body.position, v = s.body.velocity;
    const hv = _v.set(v.x, 0, v.z);
    if (hv.lengthSq() < 0.01) hv.set(0, 0, -1);
    hv.normalize();
    if (!s.hit) {
      desiredPos.set(p.x - hv.x * 9 + hv.z * 3, p.y + 3.2, p.z - hv.z * 9 - hv.x * 3);
      desiredLook.set(p.x + hv.x * 6, p.y, p.z + hv.z * 6);
      k = 6;
    } else {
      castleCam(desiredPos, desiredLook);
      desiredLook.lerp(new THREE.Vector3(p.x, p.y, p.z), 0.3);
      k = 2.2;
    }
  } else if (['settling', 'final', 'won'].includes(G.state) || (G.state === 'aim' && G.viewCastle) || G.state === 'clear' || G.state === 'over' || G.state === 'victory') {
    castleCam(desiredPos, desiredLook);
    k = 2;
  } else if (G.state === 'menu') {
    const t = performance.now() * 0.00008;
    desiredLook.set(0, 3, -40);
    desiredPos.set(Math.sin(t) * 32, 12, -40 + Math.cos(t) * 32);
    k = 1.2;
  } else {
    aimCam(desiredPos, desiredLook);
    k = 5;
  }
  const a = 1 - Math.exp(-dt * k);
  camPos.lerp(desiredPos, a);
  camLook.lerp(desiredLook, a);
  camera.position.copy(camPos);
  if (G.shake > 0.001) {
    camera.position.x += (Math.random() - 0.5) * G.shake * 0.6;
    camera.position.y += (Math.random() - 0.5) * G.shake * 0.6;
    G.shake *= Math.exp(-dt * 6);
  }
  camera.lookAt(camLook);
}

// ---------------------------------------------------------------------------
// 업데이트 루프
// ---------------------------------------------------------------------------
let acc = 0, stepCount = 0;
function physicsStep(dt) {
  acc += Math.min(dt, 0.1);
  let n = 0;
  while (acc >= PHYS.dt && n < 4) {
    const s = G.currentStone;
    if (s && G.wind !== 0 && s.body.position.y > 0.6) {
      s.body.applyForce(new CANNON.Vec3(G.wind * PHYS.windAccel * PHYS.stoneMass, 0, 0));
    }
    phys.world.step(PHYS.dt);
    if (++stepCount % 6 === 0) propagateWake(level.blockBodies);
    acc -= PHYS.dt; n++;
  }
  if (n === 4) acc = 0;
}

function checkBlocks() {
  for (const o of level.blocks) {
    if (o.fallen) continue;
    const p = o.body.position;
    const d = Math.hypot(p.x - o.start.x, p.y - o.start.y, p.z - o.start.z);
    if (d > 0.9) {
      o.fallen = true;
      G.stageBlockScore += o.type === 'wood' ? SCORE.woodBlock : SCORE.stoneBlock;
    }
  }
  const f = level.flag;
  if (f && !G.flagDown && f.position.y < 0.45) onFlagDown();
}

function allSleeping() {
  for (const b of level.blockBodies) {
    if (b.sleepState === 0) {
      const v = b.velocity;
      if (v.x * v.x + v.y * v.y + v.z * v.z > 0.05) return false;
    }
  }
  return true;
}

function updateAim(dt) {
  const fine = keys.has('ShiftLeft') || keys.has('ShiftRight');
  const ys = (fine ? 0.08 : 0.45) * dt, ps = (fine ? 0.08 : 0.45) * dt;
  if (keys.has('ArrowLeft') || keys.has('KeyA')) G.yaw += ys;
  if (keys.has('ArrowRight') || keys.has('KeyD')) G.yaw -= ys;
  if (keys.has('ArrowUp') || keys.has('KeyW')) G.pitch += ps;
  if (keys.has('ArrowDown') || keys.has('KeyS')) G.pitch -= ps;
  G.yaw = THREE.MathUtils.clamp(G.yaw, -0.7, 0.7);
  G.pitch = THREE.MathUtils.clamp(G.pitch, THREE.MathUtils.degToRad(12), THREE.MathUtils.degToRad(70));
  if (G.charging) {
    G.chargeT += dt / 1.7;
    const ph = G.chargeT % 2;
    G.power = ph < 1 ? ph : 2 - ph;
    if (Math.floor(G.chargeT * 12) !== Math.floor((G.chargeT - dt / 1.7) * 12)) sfx.tick(G.power);
  }
}

function updateGame(dt) {
  G.stateT += dt;
  const playing = ['aim', 'swing', 'flying', 'settling', 'final'].includes(G.state);
  if (playing) G.stageTime += dt;

  // 투석기 애니메이션
  catapult.rotation.y += (G.yaw - catapult.rotation.y) * Math.min(1, dt * 12);
  if (G.state === 'aim') {
    updateAim(dt);
    const target = ARM_REST + (G.charging ? G.power * 0.22 : 0);
    arm.rotation.x += (target - arm.rotation.x) * Math.min(1, dt * 10);
    cupStone.visible = G.stonesLeft > 0;
  } else if (G.state === 'swing') {
    const T = 0.2;
    const k = Math.min(1, G.stateT / T);
    arm.rotation.x = ARM_REST + (ARM_RELEASE - ARM_REST) * (k * k);
    if (k >= 1) releaseStone();
  } else {
    arm.rotation.x += (ARM_RELEASE + 0.1 - arm.rotation.x) * Math.min(1, dt * 3);
  }

  if (G.state === 'flying') {
    const s = G.currentStone.body;
    const sp = s.velocity.length();
    if (sp < 1.2) G.slowT += dt; else G.slowT = 0;
    if (G.slowT > 0.5 || G.stateT > 7 || s.position.y < -5) {
      setState('settling');
      if (!G.currentStone.hit && s.position.y > -5) { /* 빗나감 */ }
    }
  } else if (G.state === 'settling') {
    if (G.stateT > 1.6) {
      if (G.stonesLeft > 0) {
        if (level.def.wind.mode === 'random') rollWind();
        G.currentStone = null;
        G.viewCastle = false;
        setState('aim');
        toast(`남은 돌 ${G.stonesLeft}개`, G.wind !== 0 ? `바람 ${Math.abs(G.wind).toFixed(1)} m/s ${G.wind < 0 ? '왼쪽' : '오른쪽'}으로` : '', 1500);
      } else {
        G.currentStone = null;
        setState('final');
        toast('돌을 모두 던졌습니다', '깃발이 쓰러지기를 기다리는 중…', 2500);
      }
    }
  } else if (G.state === 'final') {
    if ((G.stateT > 2.5 && allSleeping()) || G.stateT > 7) showGameOver();
  } else if (G.state === 'won') {
    if (G.stateT > 2.4) showClear();
  }
}

function updateFlagCloth(t) {
  const c = level.cloth;
  if (!c) return;
  const pos = c.geometry.attributes.position;
  const base = c.userData.base;
  const amp = 0.09 + Math.abs(G.wind) * 0.02;
  for (let i = 0; i < pos.count; i++) {
    const x = base[i * 3], y = base[i * 3 + 1];
    const w = Math.max(0, x - 0.07);
    pos.setZ(i, Math.sin(x * 4.2 - t * 6) * amp * w + Math.sin(y * 3 + t * 3) * 0.03 * w);
  }
  pos.needsUpdate = true;
  c.geometry.computeVertexNormals();
}

let lastT = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  if (!G.paused) {
    if (G.state !== 'menu') physicsStep(dt);
    syncMeshes();
    if (['aim', 'swing', 'flying', 'settling', 'final', 'won'].includes(G.state)) {
      checkBlocks();
      updateGame(dt);
    }
    updateDust(dt);
    for (const c of clouds) { c.position.x += (c.userData.speed + G.wind * 0.6) * dt; if (c.position.x > 200) c.position.x = -200; if (c.position.x < -200) c.position.x = 200; }
  }
  updateFlagCloth(now / 1000);
  updatePreview();
  updateCamera(dt);
  if (G.state !== 'menu') updateHud();
  renderer.render(scene, camera);
}

// 디버그/테스트용 핸들 (게임 진행에는 영향 없음)
window.__siege = { G, level, startStage, fire };

// 시작: 메뉴 배경으로 첫 스테이지를 보여줌
loadLevel(0);
goMenu();
requestAnimationFrame(frame);
