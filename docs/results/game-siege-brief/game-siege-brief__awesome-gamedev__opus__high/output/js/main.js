import * as THREE from 'three';
import RAPIER from 'rapier';
import { Sfx } from './audio.js';
import * as TX from './textures.js';
import { STAGES, AMMO, AMMO_ORDER } from './levels.js';

const $ = (id) => document.getElementById(id);
const DEG = Math.PI / 180;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TEST = new URLSearchParams(location.search).has('test');
const sfx = new Sfx();

await RAPIER.init();

// ───────────────────────── 렌더러 / 장면 ─────────────────────────
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: TEST });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
$('app').appendChild(renderer.domElement);

const scene = new THREE.Scene();
const FOG = new THREE.Color(0xd6dccf);
scene.fog = new THREE.Fog(FOG, 110, 330);
const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 900);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// 하늘
{
  const geo = new THREE.SphereGeometry(600, 32, 16);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(0x4f86c6) }, mid: { value: new THREE.Color(0xa9c6e0) }, bottom: { value: FOG.clone() }, sun: { value: new THREE.Vector3(-0.45, 0.55, 0.3).normalize() } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; uniform vec3 sun; varying vec3 vP;
      void main(){ float h = vP.y; vec3 c = mix(bottom, mid, smoothstep(-0.02, 0.18, h)); c = mix(c, top, smoothstep(0.18, 0.75, h));
      float s = max(dot(vP, sun), 0.0); c += vec3(1.0,0.85,0.6) * (pow(s, 300.0) * 2.5 + pow(s, 8.0) * 0.18);
      gl_FragColor = vec4(c, 1.0); }`,
  });
  scene.add(new THREE.Mesh(geo, mat));
}

const hemi = new THREE.HemisphereLight(0xd8e8ff, 0x5b4a2e, 1.15);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d6, 2.7);
sun.position.set(-45, 62, 30);
sun.target.position.set(0, 0, -38);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -42, right: 42, top: 48, bottom: -48, near: 10, far: 190 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);

// 재질
const tex = {
  stone: TX.stoneTexture(), wood: TX.woodTexture(), grass: TX.grassTexture(), dirt: TX.dirtTexture(), dot: TX.softDot(),
};
const MAT = {
  stone: [0xffffff, 0xece4d6, 0xdfe3e6, 0xf2e8da].map((c) => new THREE.MeshStandardMaterial({ map: tex.stone, color: c, roughness: 0.93 })),
  wood: [new THREE.MeshStandardMaterial({ map: tex.wood, color: 0xffffff, roughness: 0.85 }), new THREE.MeshStandardMaterial({ map: tex.wood, color: 0xd9c0a0, roughness: 0.85 })],
  rampart: [new THREE.MeshStandardMaterial({ map: tex.stone, color: 0x8d8a86, roughness: 1 })],
  frame: new THREE.MeshStandardMaterial({ map: tex.wood, color: 0xc9a27a, roughness: 0.8 }),
  iron: new THREE.MeshStandardMaterial({ color: 0x3b3b40, roughness: 0.5, metalness: 0.7 }),
  rope: new THREE.MeshStandardMaterial({ color: 0xc8b48a, roughness: 1 }),
  flagPole: new THREE.MeshStandardMaterial({ color: 0x5a3b22, roughness: 0.7 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xe0b040, roughness: 0.35, metalness: 0.8 }),
};
const DENSITY = { stone: 1.0, wood: 0.35 };

// 바닥, 길, 언덕, 나무
{
  const g = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ map: tex.grass, roughness: 1 }));
  tex.grass.repeat.set(90, 90);
  g.rotation.x = -Math.PI / 2;
  g.receiveShadow = true;
  scene.add(g);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(7, 80), new THREE.MeshStandardMaterial({ map: tex.dirt, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }));
  tex.dirt.repeat.set(1, 11);
  path.rotation.x = -Math.PI / 2;
  path.position.set(0, 0.01, -28);
  path.receiveShadow = true;
  scene.add(path);
  const yard = new THREE.Mesh(new THREE.CircleGeometry(30, 40), new THREE.MeshStandardMaterial({ color: 0xb59f78, map: tex.dirt, alphaMap: TX.radialFade(), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1 }));
  yard.rotation.x = -Math.PI / 2;
  yard.position.set(0, 0.008, -52);
  yard.receiveShadow = true;
  scene.add(yard);

  const hillMat = new THREE.MeshStandardMaterial({ color: 0x55703a, roughness: 1, flatShading: true });
  const hills = [[-160, -260, 110, 40], [60, -300, 140, 55], [230, -180, 90, 35], [-260, -60, 100, 30], [260, 40, 120, 30], [-200, 180, 120, 28], [120, 260, 140, 34]];
  for (const [x, z, r, h] of hills) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 10), hillMat);
    m.scale.y = h / r;
    m.position.set(x, -h * 0.15, z);
    scene.add(m);
  }

  const N = 170;
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.25, 0.35, 2, 6), new THREE.MeshStandardMaterial({ color: 0x5a3e24, roughness: 1 }), N);
  const leaf = new THREE.InstancedMesh(new THREE.ConeGeometry(2.1, 5.5, 7), new THREE.MeshStandardMaterial({ color: 0x3f6b33, roughness: 1, flatShading: true }), N);
  trunk.castShadow = leaf.castShadow = true;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  const col = new THREE.Color();
  let seed = 42;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < N; i++) {
    let x, z;
    do { x = (rnd() - 0.5) * 260; z = 40 - rnd() * 230; } while (Math.abs(x) < 26 && z > -80 && z < 22);
    const k = 0.7 + rnd() * 0.8;
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * 6);
    s.set(k, k, k);
    p.set(x, 1 * k, z);
    m4.compose(p, q, s); trunk.setMatrixAt(i, m4);
    p.set(x, (2 + 2.6) * k, z);
    m4.compose(p, q, s); leaf.setMatrixAt(i, m4);
    leaf.setColorAt(i, col.setHSL(0.27 + rnd() * 0.06, 0.4, 0.22 + rnd() * 0.1));
  }
  scene.add(trunk, leaf);

  const rockMat = new THREE.MeshStandardMaterial({ color: 0x8a8680, roughness: 1, flatShading: true });
  for (let i = 0; i < 26; i++) {
    const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.4 + rnd() * 0.9, 0), rockMat);
    let x, z;
    do { x = (rnd() - 0.5) * 90; z = 15 - rnd() * 90; } while (Math.abs(x) < 6);
    r.position.set(x, 0.1, z);
    r.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
    r.scale.y = 0.6;
    r.castShadow = r.receiveShadow = true;
    scene.add(r);
  }
}

// ───────────────────────── 투석기 모델 ─────────────────────────
const ARM_LONG = 5.0, PIVOT_Y = 4.0;
const ARM_REST = -143 * DEG, ARM_RELEASE = -296 * DEG;
const treb = (() => {
  const g = new THREE.Group();
  const beam = (sx, sy, sz, x, y, z, rx = 0, ry = 0, rz = 0, mat = MAT.frame) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    return m;
  };
  for (const sx of [-1.1, 1.1]) {
    beam(0.35, 0.35, 6.4, sx, 0.75, 0);
    // A 프레임
    const a = Math.atan2(1.7, PIVOT_Y - 0.75);
    const len = Math.hypot(1.7, PIVOT_Y - 0.75) + 0.3;
    beam(0.3, len, 0.3, sx, (PIVOT_Y + 0.75) / 2, 0.85, a, 0, 0);
    beam(0.3, len, 0.3, sx, (PIVOT_Y + 0.75) / 2, -0.85, -a, 0, 0);
    beam(0.22, 0.22, 2.2, sx, 2.0, 0);
    for (const sz of [-2.6, 2.6]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.22, 14), MAT.frame);
      w.rotation.z = Math.PI / 2;
      w.position.set(sx * 1.35, 0.62, sz);
      w.castShadow = true;
      g.add(w);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.26, 8), MAT.iron);
      hub.rotation.z = Math.PI / 2; hub.position.copy(w.position);
      g.add(hub);
    }
  }
  for (const sz of [-2.9, -0.6, 2.9]) beam(2.55, 0.3, 0.3, 0, 0.75, sz);
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 2.7, 10), MAT.iron);
  axle.rotation.z = Math.PI / 2; axle.position.y = PIVOT_Y; axle.castShadow = true;
  g.add(axle);

  const pivot = new THREE.Group();
  pivot.position.y = PIVOT_Y;
  g.add(pivot);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, ARM_LONG + 1.9), MAT.frame);
  arm.position.z = -(ARM_LONG - 1.9) / 2;
  arm.castShadow = true;
  pivot.add(arm);
  const cwHolder = new THREE.Group();
  cwHolder.position.z = 1.75;
  pivot.add(cwHolder);
  const cw = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.1, 1.1), MAT.frame);
  cw.position.y = -0.9; cw.castShadow = true;
  cwHolder.add(cw);
  const band = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.16, 1.14), MAT.iron);
  band.position.y = -0.7;
  cwHolder.add(band);
  const tip = new THREE.Group();
  tip.position.z = -ARM_LONG;
  pivot.add(tip);
  const sling = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.3, 4), MAT.rope);
  sling.position.y = -0.65;
  tip.add(sling);
  const cradle = new THREE.Group();
  cradle.position.y = -1.3;
  tip.add(cradle);
  scene.add(g);
  return { g, pivot, cwHolder, tip, cradle, sling };
})();

const projGeo = {
  stone: new THREE.IcosahedronGeometry(AMMO.stone.radius, 1),
  boulder: new THREE.IcosahedronGeometry(AMMO.boulder.radius, 1),
  pot: new THREE.SphereGeometry(AMMO.pot.radius, 14, 10),
};
const projMat = {
  stone: new THREE.MeshStandardMaterial({ map: tex.stone, color: 0xb9b2a6, roughness: 0.9, flatShading: true }),
  boulder: new THREE.MeshStandardMaterial({ map: tex.stone, color: 0x7d776e, roughness: 0.95, flatShading: true }),
  pot: new THREE.MeshStandardMaterial({ color: 0xa4552c, roughness: 0.6, emissive: 0x501000, emissiveIntensity: 0.6 }),
};
function makeProjMesh(type) {
  const m = new THREE.Mesh(projGeo[type], projMat[type]);
  m.castShadow = true;
  if (type === 'pot') {
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 0.25, 8), projMat.pot);
    neck.position.y = AMMO.pot.radius;
    m.add(neck);
    const fuse = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffc040 }));
    fuse.position.y = AMMO.pot.radius + 0.2;
    m.add(fuse);
  }
  return m;
}
let cradleMesh = null;
function setCradle(type) {
  if (cradleMesh) treb.cradle.remove(cradleMesh);
  cradleMesh = null;
  if (!type) return;
  cradleMesh = makeProjMesh(type);
  cradleMesh.position.y = -AMMO[type].radius * 0.6;
  treb.cradle.add(cradleMesh);
}

// 궤적 미리보기 + 직전 궤적
const PREVIEW_MAX = 260;
const previewGeo = new THREE.BufferGeometry();
previewGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PREVIEW_MAX * 3), 3));
const preview = new THREE.Points(previewGeo, new THREE.PointsMaterial({ map: tex.dot, color: 0xffe27a, size: 0.42, transparent: true, depthWrite: false, opacity: 0.95 }));
preview.frustumCulled = false;
scene.add(preview);
const trailGeo = new THREE.BufferGeometry();
trailGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(600 * 3), 3));
trailGeo.setDrawRange(0, 0);
const lastTrail = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 }));
lastTrail.frustumCulled = false;
scene.add(lastTrail);
const landMark = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.75, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }));
landMark.rotation.x = -Math.PI / 2;
landMark.visible = false;
scene.add(landMark);

// ───────────────────────── 파티클 ─────────────────────────
const particles = [];
const PARTICLE_N = 260;
for (let i = 0; i < PARTICLE_N; i++) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex.dot, transparent: true, depthWrite: false, color: 0xffffff }));
  sp.visible = false;
  scene.add(sp);
  particles.push({ sp, life: 0, max: 1, v: new THREE.Vector3(), grow: 1, g: 0, s0: 1, a0: 1 });
}
let pIdx = 0;
function spawnParticle(pos, vel, color, size, life, opts = {}) {
  const p = particles[pIdx];
  pIdx = (pIdx + 1) % PARTICLE_N;
  p.sp.visible = true;
  p.sp.position.copy(pos);
  p.v.copy(vel);
  p.sp.material.color.set(color);
  p.sp.material.blending = opts.add ? THREE.AdditiveBlending : THREE.NormalBlending;
  p.life = life; p.max = life; p.s0 = size; p.grow = opts.grow ?? 1.8; p.g = opts.g ?? -0.6; p.a0 = opts.alpha ?? 0.8;
  p.sp.scale.setScalar(size);
}
function dust(pos, n, strength = 1, color = 0xb5a58a) {
  const v = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    v.set((Math.random() - 0.5) * 4, Math.random() * 2.5, (Math.random() - 0.5) * 4).multiplyScalar(strength);
    spawnParticle(pos, v, color, 0.8 + Math.random() * 1.2 * strength, 1 + Math.random() * 0.9, { grow: 2.5, g: 0.4, alpha: 0.55 });
  }
}
function updateParticles(dt) {
  for (const p of particles) {
    if (p.life <= 0) continue;
    p.life -= dt;
    if (p.life <= 0) { p.sp.visible = false; continue; }
    const k = 1 - p.life / p.max;
    p.v.y += p.g * dt;
    p.v.multiplyScalar(1 - 1.6 * dt);
    p.sp.position.addScaledVector(p.v, dt);
    p.sp.scale.setScalar(p.s0 * (1 + k * p.grow));
    p.sp.material.opacity = p.a0 * (1 - k) * Math.min(1, k * 8 + 0.3);
  }
}
const flash = new THREE.PointLight(0xffa040, 0, 30, 1.6);
scene.add(flash);

// ───────────────────────── 게임 상태 ─────────────────────────
const BEST_KEY = 'siege-trebuchet-best';
const G = {
  state: 'loading', // loading | title | play | clear | fail | victory | pause
  phase: 'aim',     // aim | swing | flight | impact | settle | done
  stageIdx: 0, score: 0, stageStartScore: 0, lives: 3,
  best: Number(localStorage.getItem(BEST_KEY) || 0),
  aim: { yaw: 0, pitch: 45, power: 60 },
  ammo: {}, sel: 'stone', shots: 0,
  flagsDown: 0, blocksDown: 0, stageBlocks: 0, stageFlagScore: 0,
  timeScale: 1, slowT: 0, trauma: 0,
  view: 'aim', phaseT: 0, armT: 0, armState: 'ready',
  wind: 0, totalShots: 0, runTime: 0, stageTime: 0,
  camMode: 'title',
};

let world = null, eventQueue = null;
const ents = [];
const colMap = new Map();
let groundHandle = -1;
const stageGroup = new THREE.Group();
scene.add(stageGroup);
let activeProj = null;
let pendingExplosions = [];
let focus = new THREE.Vector3(0, 4, -45);
let trailPts = [];

// UV를 실제 크기에 맞춘 박스 지오메트리 (긴 블록에서도 돌 결이 늘어나지 않게)
const geoCache = new Map();
function blockGeo(sx, sy, sz) {
  const key = `${sx.toFixed(2)}_${sy.toFixed(2)}_${sz.toFixed(2)}`;
  if (geoCache.has(key)) return geoCache.get(key);
  const g = new THREE.BoxGeometry(sx, sy, sz);
  const uv = g.attributes.uv;
  const T = 1.25;
  const dims = [[sz, sy], [sz, sy], [sx, sz], [sx, sz], [sx, sy], [sx, sy]];
  for (let f = 0; f < 6; f++) {
    for (let k = 0; k < 4; k++) {
      const i = f * 4 + k;
      uv.setXY(i, uv.getX(i) * dims[f][0] / T, uv.getY(i) * dims[f][1] / T);
    }
  }
  geoCache.set(key, g);
  return g;
}

function makeFlagMesh(color) {
  const grp = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.2, 0.7), MAT.iron);
  base.castShadow = true;
  grp.add(base);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.1, 8), MAT.flagPole);
  pole.position.y = 1.1; pole.castShadow = true;
  grp.add(pole);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), MAT.gold);
  knob.position.y = 2.2;
  grp.add(knob);
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.8, 12, 6), new THREE.MeshStandardMaterial({ map: TX.flagTexture(color, '#f1d27a'), side: THREE.DoubleSide, roughness: 0.8 }));
  cloth.geometry.translate(0.65, 0, 0);
  cloth.position.set(0.05, 1.72, 0);
  cloth.castShadow = true;
  cloth.userData.base = Float32Array.from(cloth.geometry.attributes.position.array);
  grp.add(cloth);
  grp.userData.cloth = cloth;
  // 위치 표시용 빛나는 고리 (멀리서도 깃발 위치가 보이게)
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex.dot, color: 0xff5040, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.position.y = 1.8; halo.scale.setScalar(2.6);
  grp.add(halo);
  grp.userData.halo = halo;
  return grp;
}

function quatY(a) { return { x: 0, y: Math.sin(a / 2), z: 0, w: Math.cos(a / 2) }; }

function buildStage(idx) {
  // 정리
  for (const e of ents) stageGroup.remove(e.mesh);
  ents.length = 0;
  colMap.clear();
  while (stageGroup.children.length) stageGroup.remove(stageGroup.children[0]);
  if (world) world.free();
  world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
  world.timestep = 1 / 60;
  world.numSolverIterations = 8;
  eventQueue = new RAPIER.EventQueue(true);
  const gb = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(0, -0.5, 0));
  groundHandle = world.createCollider(RAPIER.ColliderDesc.cuboid(300, 0.5, 300).setFriction(0.9), gb).handle;
  activeProj = null;
  pendingExplosions = [];

  const st = STAGES[idx];
  const pieces = [];
  st.build(pieces);
  let fx = 0, fz = 0, fn = 0, fy = 0;
  let mi = 0;
  for (const p of pieces) {
    if (p.kind === 'static') {
      const [sx, sy, sz] = p.size;
      const b = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(...p.pos));
      world.createCollider(RAPIER.ColliderDesc.cuboid(sx / 2, sy / 2, sz / 2).setFriction(0.9), b);
      const m = new THREE.Mesh(blockGeo(sx, sy, sz), MAT.rampart[0]);
      m.position.set(...p.pos);
      m.castShadow = m.receiveShadow = true;
      stageGroup.add(m);
      // 외벽 위 톱니 장식
      for (let x = -sx / 2 + 0.5; x < sx / 2 - 0.3; x += 1.6) {
        const c = new THREE.Mesh(blockGeo(0.8, 0.6, sz), MAT.rampart[0]);
        c.position.set(p.pos[0] + x + 0.4, sy + 0.3, p.pos[2]);
        c.castShadow = true;
        stageGroup.add(c);
        const cb = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(c.position.x, c.position.y, c.position.z));
        world.createCollider(RAPIER.ColliderDesc.cuboid(0.4, 0.3, sz / 2).setFriction(0.9), cb);
      }
      continue;
    }
    if (p.kind === 'block') {
      const [sx, sy, sz] = p.size;
      const desc = RAPIER.RigidBodyDesc.dynamic().setTranslation(...p.pos).setLinearDamping(0.05).setAngularDamping(0.2);
      if (p.rotY) desc.setRotation(quatY(p.rotY));
      const body = world.createRigidBody(desc);
      const col = world.createCollider(
        RAPIER.ColliderDesc.cuboid(sx / 2 - 0.002, sy / 2 - 0.002, sz / 2 - 0.002).setDensity(DENSITY[p.mat]).setFriction(p.mat === 'wood' ? 0.7 : 0.8).setRestitution(0.04)
          .setActiveEvents(RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(25), body);
      const mats = MAT[p.mat];
      const mesh = new THREE.Mesh(blockGeo(sx, sy, sz), mats[mi++ % mats.length]);
      mesh.castShadow = mesh.receiveShadow = true;
      stageGroup.add(mesh);
      const e = { kind: 'block', body, mesh, mat: p.mat, start: new THREE.Vector3(...p.pos), counted: false };
      ents.push(e);
      colMap.set(col.handle, e);
    } else if (p.kind === 'flag') {
      const [x, y, z] = p.pos;
      const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, y + 0.1, z).setAngularDamping(0.3));
      const c1 = world.createCollider(RAPIER.ColliderDesc.cuboid(0.35, 0.1, 0.35).setDensity(3).setFriction(0.8).setActiveEvents(RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(25), body);
      const c2 = world.createCollider(RAPIER.ColliderDesc.cuboid(0.06, 1.05, 0.06).setTranslation(0, 1.15, 0).setDensity(0.4).setFriction(0.6), body);
      const mesh = makeFlagMesh(p.color);
      stageGroup.add(mesh);
      const e = { kind: 'flag', body, mesh, down: false, downT: 0, start: new THREE.Vector3(x, y, z), phase: Math.random() * 6 };
      ents.push(e);
      colMap.set(c1.handle, e); colMap.set(c2.handle, e);
      fx += x; fz += z; fy = Math.max(fy, y); fn++;
    }
  }
  focus.set(fx / fn, fy * 0.55, fz / fn);
  // 미리 굴려서 쌓인 블록을 안정시킨다 (화면에 보이기 전)
  for (let i = 0; i < 90; i++) world.step();
  for (const e of ents) e.start.copy(e.body.translation());
  syncMeshes();
  G.stageBlocks = ents.filter((e) => e.kind === 'block').length;
  return st;
}

function syncMeshes() {
  for (const e of ents) {
    const t = e.body.translation(), r = e.body.rotation();
    e.mesh.position.set(t.x, t.y, t.z);
    e.mesh.quaternion.set(r.x, r.y, r.z, r.w);
  }
}

// ───────────────────────── 발사 계산 ─────────────────────────
function forwardVec(yawDeg) { const y = yawDeg * DEG; return new THREE.Vector3(Math.sin(y), 0, -Math.cos(y)); }
function releasePoint(yawDeg) {
  const f = forwardVec(yawDeg);
  const d = Math.cos(ARM_RELEASE) * ARM_LONG; // 앞으로 나간 거리
  const h = PIVOT_Y + Math.sin(ARM_RELEASE) * ARM_LONG;
  return new THREE.Vector3(f.x * d, h, f.z * d);
}
function launchVelocity(aim, type) {
  const f = forwardVec(aim.yaw);
  const p = aim.pitch * DEG;
  const sp = AMMO[type].maxSpeed * aim.power / 100;
  return new THREE.Vector3(f.x * Math.cos(p) * sp, Math.sin(p) * sp, f.z * Math.cos(p) * sp);
}
const _pv = new THREE.Vector3();
function updatePreview() {
  const show = G.state === 'play' && (G.phase === 'aim' || G.phase === 'swing') && G.ammo[G.sel] > 0;
  preview.visible = show;
  if (!show) return;
  const p = releasePoint(G.aim.yaw);
  const v = launchVelocity(G.aim, G.sel);
  const arr = previewGeo.attributes.position.array;
  const dt = 1 / 30;
  const pts = [];
  for (let i = 0; i < PREVIEW_MAX && p.y > 0; i++) {
    pts.push(p.x, p.y, p.z);
    v.x += G.wind * dt; v.y -= 9.81 * dt;
    p.addScaledVector(v, dt);
  }
  const n = Math.max(3, Math.floor((pts.length / 3) * STAGES[G.stageIdx].preview));
  arr.set(pts.slice(0, n * 3));
  previewGeo.setDrawRange(0, n);
  previewGeo.attributes.position.needsUpdate = true;
}

function fire() {
  if (G.state !== 'play' || G.phase !== 'aim' || G.armState !== 'ready') return false;
  if (!(G.ammo[G.sel] > 0)) { toast('이 탄은 다 썼습니다', true); return false; }
  sfx.unlock();
  G.ammo[G.sel]--;
  G.shots++; G.totalShots++;
  G.firingType = G.sel;
  G.firingAim = { ...G.aim };
  G.phase = 'swing';
  G.armState = 'swing'; G.armT = 0;
  sfx.launch();
  hud();
  return true;
}

function releaseProjectile() {
  const type = G.firingType;
  const a = AMMO[type];
  setCradle(null);
  const p = releasePoint(G.firingAim.yaw);
  const v = launchVelocity(G.firingAim, type);
  const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(p.x, p.y, p.z).setLinvel(v.x, v.y, v.z)
    .setAngvel({ x: (Math.random() - 0.5) * 6, y: (Math.random() - 0.5) * 2, z: (Math.random() - 0.5) * 6 }).setCcdEnabled(true).setAngularDamping(0.4));
  const col = world.createCollider(RAPIER.ColliderDesc.ball(a.radius).setDensity(a.density).setFriction(0.7).setRestitution(0.12)
    .setActiveEvents(RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(5), body);
  const mesh = makeProjMesh(type);
  stageGroup.add(mesh);
  const e = { kind: 'proj', type, body, mesh, hit: false, age: 0, slowT: 0, exploded: false };
  ents.push(e);
  colMap.set(col.handle, e);
  activeProj = e;
  trailPts = [];
  G.phase = 'flight';
  G.phaseT = 0;
  G.impactPos = null;
}

function explode(pos) {
  sfx.explosion();
  G.trauma = Math.min(1, G.trauma + 0.9);
  flash.position.copy(pos); flash.intensity = 900;
  const v = new THREE.Vector3();
  for (let i = 0; i < 26; i++) {
    v.set((Math.random() - 0.5) * 14, Math.random() * 9, (Math.random() - 0.5) * 14);
    spawnParticle(pos, v, i % 3 ? 0xffa030 : 0xffe080, 1.2 + Math.random() * 1.5, 0.45 + Math.random() * 0.3, { add: true, grow: 2, g: -2, alpha: 1 });
  }
  for (let i = 0; i < 22; i++) {
    v.set((Math.random() - 0.5) * 7, 1 + Math.random() * 5, (Math.random() - 0.5) * 7);
    spawnParticle(pos, v, 0x5a5048, 1.5 + Math.random() * 1.5, 1.6 + Math.random(), { grow: 3, g: 0.5, alpha: 0.7 });
  }
  const R = 5.5, K = 11;
  for (const e of ents) {
    if (e.kind === 'proj') continue;
    const t = e.body.translation();
    const d = v.set(t.x - pos.x, t.y - pos.y + 0.6, t.z - pos.z);
    const dist = d.length();
    if (dist > R) continue;
    const fall = 1 - dist / R;
    d.normalize().multiplyScalar(K * fall * e.body.mass());
    e.body.applyImpulse({ x: d.x, y: d.y + 2 * fall * e.body.mass(), z: d.z }, true);
    e.body.applyTorqueImpulse({ x: (Math.random() - 0.5) * e.body.mass() * 2, y: 0, z: (Math.random() - 0.5) * e.body.mass() * 2 }, true);
  }
}

function handleContact(ev) {
  const h1 = ev.collider1(), h2 = ev.collider2();
  const a = colMap.get(h1), b = colMap.get(h2);
  const f = ev.totalForceMagnitude();
  const proj = a && a.kind === 'proj' ? a : b && b.kind === 'proj' ? b : null;
  const other = proj === a ? b : a;
  if (proj) {
    const pv = proj.body.linvel();
    const sp = Math.hypot(pv.x, pv.y, pv.z);
    if (!proj.hit) {
      proj.hit = true;
      // 땅에서 끝없이 굴러가지 않게 (구름 저항 대신)
      proj.body.setLinearDamping(0.35);
      proj.body.setAngularDamping(1.5);
      const t = proj.body.translation();
      if (proj === activeProj) G.impactPos = new THREE.Vector3(t.x, t.y, t.z);
      const strength = clamp(f / (proj.body.mass() * 900), 0.15, 1);
      sfx.impact(strength);
      G.trauma = Math.min(1, G.trauma + (other ? 0.45 : 0.25) * strength + 0.1);
      dust(new THREE.Vector3(t.x, t.y, t.z), other ? 14 : 9, other ? 1.2 : 0.9, other ? 0xb8ad98 : 0x9a8460);
      if (proj.type === 'pot' && !proj.exploded) { proj.exploded = true; pendingExplosions.push({ e: proj, pos: new THREE.Vector3(t.x, t.y, t.z) }); }
    } else if (sp > 3) {
      sfx.clack(sp / 20);
    }
    return;
  }
  // 블록끼리 / 블록-땅
  const va = a ? a.body.linvel() : { x: 0, y: 0, z: 0 };
  const vb = b ? b.body.linvel() : { x: 0, y: 0, z: 0 };
  const sp = Math.max(Math.hypot(va.x, va.y, va.z), Math.hypot(vb.x, vb.y, vb.z));
  if (sp > 1.8) {
    sfx.clack(sp / 14);
    if ((h1 === groundHandle || h2 === groundHandle) && sp > 4.5 && Math.random() < 0.5) {
      const e = a || b;
      const t = e.body.translation();
      dust(new THREE.Vector3(t.x, 0.3, t.z), 4, 0.7, 0x9a8460);
    }
  }
}

// ───────────────────────── 흐름 ─────────────────────────
function startRun() {
  sfx.unlock();
  G.score = 0; G.lives = 3; G.totalShots = 0; G.runTime = 0;
  startStage(0);
}

function startStage(idx) {
  G.stageIdx = idx;
  const st = buildStage(idx);
  G.stageStartScore = G.score;
  G.ammo = { stone: 0, boulder: 0, pot: 0, ...st.ammo };
  G.sel = AMMO_ORDER.find((k) => G.ammo[k] > 0);
  G.shots = 0; G.flagsDown = 0; G.blocksDown = 0; G.stageFlagScore = 0; G.stageTime = 0;
  G.aim = { ...st.aim };
  G.wind = st.wind;
  G.state = 'play';
  G.phase = 'intro';
  G.phaseT = 0;
  G.view = 'aim';
  G.armState = 'ready'; G.armT = 0;
  G.timeScale = 1; G.slowT = 0;
  treb.pivot.rotation.x = ARM_REST;
  setCradle(G.sel);
  trailGeo.setDrawRange(0, 0);
  landMark.visible = false;
  hidePanels();
  $('hud').classList.remove('hidden');
  $('introNum').textContent = `스테이지 ${idx + 1}`;
  $('introName').textContent = st.name;
  $('introHint').textContent = st.hint;
  $('intro').classList.add('show');
  G.camMode = 'intro';
  hud();
}

function hidePanels() {
  for (const id of ['title', 'clear', 'fail', 'victory', 'pause', 'loading']) $(id).classList.remove('show');
}

function stageClear() {
  G.state = 'clear';
  tip('');
  const st = STAGES[G.stageIdx];
  const left = AMMO_ORDER.reduce((s, k) => s + G.ammo[k], 0);
  const leftBonus = left * 400;
  const clearBonus = 500;
  G.score += leftBonus + clearBonus;
  const stars = G.shots <= st.par ? 3 : G.shots <= st.par + 1 ? 2 : 1;
  $('stars').innerHTML = [0, 1, 2].map((i) => `<span class="${i < stars ? '' : 'off'}">★</span>`).join('');
  $('breakdown').innerHTML = `
    <tr><td>깃발 함락 ×${G.flagsDown}</td><td>+${G.stageFlagScore}</td></tr>
    <tr><td>무너뜨린 블록 ×${G.blocksDown}</td><td>+${G.blocksDown * 10}</td></tr>
    <tr><td>남은 탄 ×${left}</td><td>+${leftBonus}</td></tr>
    <tr><td>클리어 보너스</td><td>+${clearBonus}</td></tr>
    <tr><td>사용한 탄 / 목표</td><td>${G.shots} / ${st.par}</td></tr>`;
  $('clearTotal').textContent = G.score.toLocaleString();
  $('nextBtn').innerHTML = G.stageIdx < STAGES.length - 1 ? '다음 스테이지 <small>Enter</small>' : '결과 보기 <small>Enter</small>';
  updateBest();
  sfx.fanfare();
  $('clear').classList.add('show');
  panelShownAt = performance.now();
  hud();
}

function stageFail(byRestart = false) {
  G.state = 'fail';
  tip('');
  G.lives--;
  G.score = G.stageStartScore;
  sfx.fail();
  const over = G.lives <= 0;
  $('failTitle').textContent = over ? '게임 오버' : '공성 실패';
  const left = ents.filter((e) => e.kind === 'flag' && !e.down).length;
  $('failMsg').innerHTML = over
    ? `재도전 기회를 모두 잃었습니다.<br>스테이지 ${G.stageIdx + 1}까지 진격했습니다.`
    : `${byRestart ? '공성을 포기하고 다시 시작합니다.' : `깃발 ${left}개가 아직 버티고 있습니다.`}<br>남은 재도전 기회: <b>${G.lives}</b>`;
  $('failScore').textContent = G.score.toLocaleString();
  $('retryBtn').classList.toggle('hidden', over);
  $('restartBtn').innerHTML = over ? '다시 시작 <small>Enter</small>' : '처음부터 다시 시작';
  $('restartBtn').classList.toggle('primary', over);
  if (over) updateBest();
  $('fail').classList.add('show');
  panelShownAt = performance.now();
  hud();
}

function nextStage() {
  if (G.stageIdx < STAGES.length - 1) startStage(G.stageIdx + 1);
  else victory();
}

function victory() {
  G.state = 'victory';
  hidePanels();
  const rec = G.score > G.best;
  updateBest();
  $('vicScore').textContent = G.score.toLocaleString();
  $('vicBest').innerHTML = rec ? '🏆 <b>새 최고 기록!</b>' : `최고 기록 ${G.best.toLocaleString()}`;
  $('vicStats').textContent = `사용한 탄 ${G.totalShots}발 · 플레이 시간 ${Math.floor(G.runTime / 60)}분 ${Math.floor(G.runTime % 60)}초 · 남은 기회 ${G.lives}`;
  $('victory').classList.add('show');
  panelShownAt = performance.now();
  sfx.fanfare();
}

function updateBest() {
  if (G.score > G.best) {
    G.best = G.score;
    try { localStorage.setItem(BEST_KEY, String(G.best)); } catch (_) { /* 저장 불가 환경 */ }
  }
}

function restartStageKey() {
  if (G.state !== 'play') return;
  if (G.shots === 0) { startStage(G.stageIdx); return; }
  // 이미 쏜 뒤 다시 시작하면 기회를 하나 쓴다
  stageFail(true);
}

function goTitle() {
  G.state = 'title';
  hidePanels();
  $('hud').classList.add('hidden');
  $('intro').classList.remove('show');
  $('titleBest').textContent = G.best.toLocaleString();
  $('title').classList.add('show');
  buildStage(0);
  G.camMode = 'title';
  setCradle('stone');
}

function togglePause() {
  if (G.state === 'play') {
    G.state = 'pause';
    $('muteState').textContent = `소리: ${sfx.muted ? '꺼짐' : '켜짐'} (M)`;
    $('pause').classList.add('show');
  } else if (G.state === 'pause') {
    G.state = 'play';
    $('pause').classList.remove('show');
  }
}

// ───────────────────────── HUD ─────────────────────────
function toast(text, small = false) {
  const d = document.createElement('div');
  d.className = 'toast' + (small ? ' small' : '');
  d.textContent = text;
  $('toasts').appendChild(d);
  setTimeout(() => d.remove(), 1850);
}
let tipText = '';
function tip(text) {
  if (text === tipText) return;
  tipText = text;
  const el = $('phaseTip');
  el.textContent = text;
  el.classList.toggle('on', !!text);
}

function hud() {
  $('stageNum').textContent = G.stageIdx + 1;
  $('stageTotal').textContent = STAGES.length;
  $('stageName').textContent = STAGES[G.stageIdx].name;
  $('score').textContent = G.score.toLocaleString();
  $('best').textContent = Math.max(G.best, G.score).toLocaleString();
  const flags = ents.filter((e) => e.kind === 'flag');
  $('flags').innerHTML = `깃발 ${flags.filter((f) => !f.down).length}개 남음 ` + flags.map((f) => `<span class="f ${f.down ? 'down' : ''}">⚑</span>`).join('');
  $('lives').innerHTML = '재도전 기회 ' + [0, 1, 2].map((i) => `<span class="h ${i < G.lives ? '' : 'off'}">♥</span>`).join('');
  const w = G.wind;
  $('wind').textContent = w === 0 ? '바람 없음' : `바람 ${w < 0 ? '← 왼쪽으로' : '오른쪽으로 →'} ${Math.abs(w).toFixed(1)}`;
  $('ammo').innerHTML = AMMO_ORDER.filter((k) => STAGES[G.stageIdx].ammo[k]).map((k) => {
    const a = AMMO[k];
    const col = '#' + a.color.toString(16).padStart(6, '0');
    return `<div class="slot ${G.sel === k ? 'sel' : ''} ${G.ammo[k] ? '' : 'empty'}" data-k="${k}"><span class="k">${a.key}</span>
      <div class="ico ${k}" style="background:${col}"></div><div class="nm">${a.name}</div><div class="ct">×${G.ammo[k]}</div></div>`;
  }).join('');
  gauges();
}
function gauges() {
  const y = Math.round(G.aim.yaw * 10) / 10;
  $('gYaw').textContent = y === 0 ? '정면' : `${y > 0 ? '오른쪽' : '왼쪽'} ${Math.abs(y).toFixed(1)}°`;
  $('gPitch').textContent = `${G.aim.pitch.toFixed(1)}°`;
  $('gPower').textContent = `${Math.round(G.aim.power)}%`;
  $('gPowerBar').style.width = `${(G.aim.power - 30) / 70 * 100}%`;
  $('fireBtn').disabled = !(G.state === 'play' && G.phase === 'aim' && G.armState === 'ready' && G.ammo[G.sel] > 0);
}

$('ammo').addEventListener('click', (ev) => {
  const s = ev.target.closest('.slot');
  if (s) selectAmmo(s.dataset.k);
});
$('fireBtn').addEventListener('click', () => fire());
$('startBtn').addEventListener('click', () => { sfx.click(); startRun(); });
$('nextBtn').addEventListener('click', () => { sfx.click(); nextStage(); });
$('retryBtn').addEventListener('click', () => { sfx.click(); startStage(G.stageIdx); });
$('restartBtn').addEventListener('click', () => { sfx.click(); startRun(); });
$('againBtn').addEventListener('click', () => { sfx.click(); startRun(); });
$('resumeBtn').addEventListener('click', () => togglePause());
$('pRestartStage').addEventListener('click', () => { G.state = 'play'; $('pause').classList.remove('show'); restartStageKey(); });
$('pTitle').addEventListener('click', () => goTitle());

function selectAmmo(k) {
  if (G.state !== 'play' || !STAGES[G.stageIdx].ammo[k]) return;
  if (!G.ammo[k]) { toast(`${AMMO[k].name}: 남은 탄이 없습니다`, true); return; }
  G.sel = k;
  sfx.tick();
  if (G.armState === 'ready') setCradle(k);
  hud();
}

// ───────────────────────── 입력 ─────────────────────────
const keys = new Set();
let panelShownAt = 0;
window.addEventListener('keydown', (e) => {
  const k = e.code;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(k)) e.preventDefault();
  sfx.unlock();
  if (e.repeat && !['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyQ', 'KeyE', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) return;
  keys.add(k);
  if (k === 'KeyM') { sfx.setMuted(!sfx.muted); toast(sfx.muted ? '소리 꺼짐' : '소리 켜짐', true); $('muteState').textContent = `소리: ${sfx.muted ? '꺼짐' : '켜짐'} (M)`; }
  const confirm = (k === 'Enter' || k === 'Space') && performance.now() - panelShownAt > 700;
  if (G.state === 'title' && (k === 'Enter' || k === 'Space')) { startRun(); return; }
  if (G.state === 'clear' && confirm) { nextStage(); return; }
  if (G.state === 'fail' && confirm) { if (G.lives > 0) startStage(G.stageIdx); else startRun(); return; }
  if (G.state === 'victory' && confirm) { startRun(); return; }
  if (k === 'Escape' || k === 'KeyP') { togglePause(); return; }
  if (G.state !== 'play') return;
  if (k === 'Space' || k === 'KeyF' || k === 'Enter') {
    if (G.phase === 'intro') { endIntro(); return; }
    if (G.phase === 'flight' || G.phase === 'impact') { skipToAim(); return; }
    fire();
  }
  if (k === 'Digit1') selectAmmo('stone');
  if (k === 'Digit2') selectAmmo('boulder');
  if (k === 'Digit3') selectAmmo('pot');
  if (k === 'Tab') {
    const avail = AMMO_ORDER.filter((a) => G.ammo[a] > 0);
    if (avail.length) selectAmmo(avail[(avail.indexOf(G.sel) + 1) % avail.length]);
  }
  if (k === 'KeyV') G.view = G.view === 'castle' ? 'aim' : 'castle';
  if (k === 'KeyR') restartStageKey();
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => { keys.clear(); if (G.state === 'play') togglePause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && G.state === 'play') togglePause(); });

let drag = null;
renderer.domElement.addEventListener('pointerdown', (e) => {
  sfx.unlock();
  if (e.button !== 0) return;
  drag = { x: e.clientX, y: e.clientY };
  renderer.domElement.setPointerCapture(e.pointerId);
});
renderer.domElement.addEventListener('pointermove', (e) => {
  if (!drag || G.state !== 'play') return;
  const fine = e.shiftKey ? 0.25 : 1;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  drag.x = e.clientX; drag.y = e.clientY;
  if (G.phase !== 'aim' && G.phase !== 'swing' && G.phase !== 'intro') return;
  G.aim.yaw = clamp(G.aim.yaw + dx * 0.08 * fine, -40, 40);
  G.aim.pitch = clamp(G.aim.pitch - dy * 0.08 * fine, 30, 75);
});
renderer.domElement.addEventListener('pointerup', () => { drag = null; });
renderer.domElement.addEventListener('pointercancel', () => { drag = null; });
renderer.domElement.addEventListener('wheel', (e) => {
  e.preventDefault();
  if (G.state !== 'play') return;
  G.aim.power = clamp(G.aim.power + (e.deltaY < 0 ? 1 : -1) * (e.shiftKey ? 0.5 : 1), 30, 100);
}, { passive: false });

function applyKeys(dt) {
  if (G.state !== 'play' || !(G.phase === 'aim' || G.phase === 'swing' || G.phase === 'intro')) return;
  const fine = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 0.25 : 1;
  const r = 14 * dt * fine;
  let changed = false;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) { G.aim.yaw -= r; changed = true; }
  if (keys.has('KeyD') || keys.has('ArrowRight')) { G.aim.yaw += r; changed = true; }
  if (keys.has('KeyW') || keys.has('ArrowUp')) { G.aim.pitch += r; changed = true; }
  if (keys.has('KeyS') || keys.has('ArrowDown')) { G.aim.pitch -= r; changed = true; }
  if (keys.has('KeyE')) { G.aim.power += 18 * dt * fine; changed = true; }
  if (keys.has('KeyQ')) { G.aim.power -= 18 * dt * fine; changed = true; }
  if (changed) {
    G.aim.yaw = clamp(G.aim.yaw, -40, 40);
    G.aim.pitch = clamp(G.aim.pitch, 30, 75);
    G.aim.power = clamp(G.aim.power, 30, 100);
    if (G.view === 'castle') G.view = 'aim';
  }
}

function endIntro() {
  $('intro').classList.remove('show');
  G.phase = 'aim';
  G.camMode = 'aim';
}
function skipToAim() {
  G.phase = remainingAmmo() > 0 ? 'aim' : 'settle';
  G.phaseT = 0;
  finishTrail();
}
function remainingAmmo() { return AMMO_ORDER.reduce((s, k) => s + (G.ammo[k] || 0), 0); }

function finishTrail() {
  if (!trailPts.length) return;
  const arr = trailGeo.attributes.position.array;
  const n = Math.min(600, trailPts.length / 3);
  arr.set(trailPts.slice(0, n * 3));
  trailGeo.setDrawRange(0, n);
  trailGeo.attributes.position.needsUpdate = true;
  if (G.impactPos) {
    landMark.position.set(G.impactPos.x, 0.05, G.impactPos.z);
    landMark.visible = true;
  }
  trailPts = [];
}

// ───────────────────────── 갱신 ─────────────────────────
let acc = 0;
let checkT = 0;
function updatePlay(dtReal) {
  G.stageTime += dtReal;
  G.runTime += dtReal;
  if (G.slowT > 0) { G.slowT -= dtReal; G.timeScale = G.slowT > 0 ? 0.35 : 1; }
  const dt = dtReal * G.timeScale;
  applyKeys(dtReal);

  // 투석기 팔 애니메이션
  if (G.armState === 'swing') {
    G.armT += dt;
    const k = clamp(G.armT / 0.5, 0, 1);
    treb.pivot.rotation.x = ARM_REST + (ARM_RELEASE - ARM_REST) * (k * k);
    if (k >= 1) { releaseProjectile(); G.armState = 'follow'; G.armT = 0; }
  } else if (G.armState === 'follow') {
    G.armT += dt;
    treb.pivot.rotation.x = ARM_RELEASE - Math.sin(clamp(G.armT / 0.35, 0, 1) * Math.PI) * 0.15;
    if (G.armT > 0.6) { G.armState = 'reset'; G.armT = 0; }
  } else if (G.armState === 'reset') {
    G.armT += dt;
    const k = clamp(G.armT / 1.3, 0, 1);
    const e = k * k * (3 - 2 * k);
    treb.pivot.rotation.x = ARM_RELEASE + (ARM_REST - ARM_RELEASE) * e;
    if (k >= 1) {
      G.armState = 'ready';
      if (!(G.ammo[G.sel] > 0)) G.sel = AMMO_ORDER.find((a) => G.ammo[a] > 0) || G.sel;
      setCradle(G.ammo[G.sel] > 0 ? G.sel : null);
      hud();
    }
  }
  treb.cwHolder.rotation.x = -treb.pivot.rotation.x;
  treb.tip.rotation.x = -treb.pivot.rotation.x * (G.armState === 'swing' ? 0.6 : 1);

  // 물리 (고정 스텝)
  acc += dt;
  let steps = 0;
  while (acc >= 1 / 60 && steps < 4) {
    for (const e of ents) {
      if (e.kind === 'proj' && !e.hit && G.wind) e.body.applyImpulse({ x: G.wind * e.body.mass() / 60, y: 0, z: 0 }, true);
    }
    world.step(eventQueue);
    eventQueue.drainContactForceEvents(handleContact);
    for (const ex of pendingExplosions) {
      explode(ex.pos);
      world.removeRigidBody(ex.e.body);
      stageGroup.remove(ex.e.mesh);
      ents.splice(ents.indexOf(ex.e), 1);
      if (activeProj === ex.e) activeProj = null;
    }
    pendingExplosions = [];
    acc -= 1 / 60;
    steps++;
  }
  if (steps === 4) acc = 0;
  syncMeshes();

  // 투사체 추적
  if (activeProj) {
    const p = activeProj;
    p.age += dt;
    const t = p.body.translation();
    const v = p.body.linvel();
    const sp = Math.hypot(v.x, v.y, v.z);
    if (G.phase === 'flight' && !p.hit && trailPts.length < 1800) trailPts.push(t.x, t.y, t.z);
    if (p.type === 'pot' && !p.hit && Math.random() < 0.7) {
      spawnParticle(new THREE.Vector3(t.x, t.y + 0.5, t.z), new THREE.Vector3(0, 0.5, 0), 0xffb040, 0.6, 0.35, { add: true, grow: 0.5, g: 0, alpha: 0.9 });
    }
    if (t.y < -20) { p.hit = true; G.impactPos = new THREE.Vector3(t.x, 0, t.z); }
    if (G.phase === 'flight' && (p.hit || p.age > 9)) {
      if (!G.impactPos) G.impactPos = new THREE.Vector3(t.x, t.y, t.z);
      G.phase = 'impact'; G.phaseT = 0;
      finishTrail();
    }
    if (sp < 0.6) p.slowT += dt; else p.slowT = 0;
    if (p.slowT > 1 || p.age > 14) activeProj = null;
  } else if (G.phase === 'flight') {
    // 폭발로 사라짐
    G.phase = 'impact'; G.phaseT = 0;
    finishTrail();
  }

  // 단계 진행
  G.phaseT += dtReal;
  if (G.phase === 'intro' && G.phaseT > 2.6) endIntro();
  if (G.phase === 'impact' && G.phaseT > 2.4) {
    G.phase = remainingAmmo() > 0 ? 'aim' : 'settle';
    G.phaseT = 0;
  }

  // 블록 붕괴 / 깃발 판정
  checkT += dt;
  if (checkT > 0.2) {
    checkT = 0;
    let newly = 0;
    for (const e of ents) {
      if (e.kind !== 'block' || e.counted) continue;
      const t = e.body.translation();
      const r = e.body.rotation();
      const tilt = 1 - 2 * (r.x * r.x + r.z * r.z); // 위쪽 벡터의 y 성분
      if (Math.hypot(t.x - e.start.x, t.y - e.start.y, t.z - e.start.z) > 1.0 || tilt < 0.8) { e.counted = true; newly++; }
    }
    if (newly) {
      G.blocksDown += newly;
      G.score += newly * 10;
      hud();
    }
  }
  let allDown = true;
  for (const e of ents) {
    if (e.kind !== 'flag' || e.down) continue;
    const t = e.body.translation();
    if (t.y < 1.6) e.downT += dt; else e.downT = 0;
    if (e.downT > 0.35) {
      e.down = true;
      G.flagsDown++;
      const pts = 300;
      G.score += pts; G.stageFlagScore += pts;
      sfx.horn();
      toast(`깃발 함락! +${pts}`);
      G.slowT = 0.9;
      G.trauma = Math.min(1, G.trauma + 0.2);
      dust(new THREE.Vector3(t.x, 0.4, t.z), 10, 1, 0xd8c8a0);
      hud();
    } else allDown = false;
  }
  if (allDown && G.phase !== 'done') {
    G.phase = 'done'; G.phaseT = 0;
    tip('');
  }
  if (G.phase === 'done' && G.phaseT > 2.0) stageClear();

  if (G.phase === 'settle') {
    // 탄을 다 썼다: 성이 잠잠해질 때까지 지켜본다
    let moving = false;
    for (const e of ents) {
      if (e.body.isSleeping()) continue;
      const v = e.body.linvel();
      if (Math.hypot(v.x, v.y, v.z) > 0.35) { moving = true; break; }
    }
    if (moving) G.calmT = 0; else G.calmT = (G.calmT || 0) + dtReal;
    if (G.calmT > 1.4 || G.phaseT > 9) stageFail();
  }

  // 안내 문구
  if (G.phase === 'aim' && G.armState !== 'ready') tip('장전 중…');
  else if (G.phase === 'aim') tip(G.view === 'castle' ? '성 보기 (V로 돌아가기)' : '');
  else if (G.phase === 'flight' || G.phase === 'impact') tip('Space: 건너뛰기');
  else if (G.phase === 'settle') tip('탄을 모두 썼습니다… 성이 무너지는지 지켜보는 중');
  else if (G.phase !== 'done') tip('');

  // 깃발 천 펄럭임
  const now = performance.now() / 1000;
  for (const e of ents) {
    if (e.kind !== 'flag') continue;
    const cloth = e.mesh.userData.cloth;
    const pos = cloth.geometry.attributes.position;
    const base = cloth.userData.base;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3];
      pos.array[i * 3 + 2] = Math.sin(now * 7 + x * 4.5 + e.phase) * 0.09 * x + Math.sin(now * 3.1 + base[i * 3 + 1] * 3) * 0.03 * x;
    }
    pos.needsUpdate = true;
    e.mesh.userData.halo.visible = !e.down;
    e.mesh.userData.halo.material.opacity = 0.25 + Math.sin(now * 3 + e.phase) * 0.1;
  }

  treb.g.rotation.y = -G.aim.yaw * DEG;
  gauges();
}

// ───────────────────────── 카메라 ─────────────────────────
const camPos = new THREE.Vector3(30, 18, 20);
const camLook = new THREE.Vector3(0, 4, -40);
const tPos = new THREE.Vector3(), tLook = new THREE.Vector3();
function updateCamera(dt, time) {
  let k = 3;
  const mode = G.state === 'title' ? 'title' : G.phase;
  if (mode === 'title') {
    const a = time * 0.08;
    tPos.set(focus.x + Math.sin(a) * 34, 15, focus.z + Math.cos(a) * 34);
    tLook.copy(focus);
    k = 2;
  } else if (mode === 'intro') {
    tPos.set(focus.x + 16, 11, focus.z + 26);
    tLook.copy(focus);
    k = 1.6;
  } else if (mode === 'flight' && activeProj) {
    const t = activeProj.body.translation();
    const v = activeProj.body.linvel();
    const dir = new THREE.Vector3(v.x, 0, v.z).normalize();
    const back = activeProj.type === 'boulder' ? 15 : 12;
    tPos.set(t.x - dir.x * back + 2.5, t.y + 4.5, t.z - dir.z * back);
    tPos.y = Math.max(tPos.y, 2);
    // 투사체와 성을 함께 담아 어디로 떨어질지 보이게
    tLook.set(t.x + v.x * 0.2, t.y + v.y * 0.1, t.z + v.z * 0.2).lerp(focus, 0.3);
    k = 5;
  } else if (mode === 'impact' || mode === 'done' || mode === 'settle') {
    const ip = G.impactPos && mode === 'impact' ? G.impactPos : focus;
    // 앞쪽 외벽에 가리지 않도록 옆쪽 높은 곳에서 본다
    tPos.set(focus.x + 18, Math.max(11, focus.y + 8), focus.z + 15);
    tLook.set(ip.x * 0.5 + focus.x * 0.5, Math.max(2.5, ip.y * 0.5 + focus.y * 0.5), ip.z * 0.5 + focus.z * 0.5);
    k = 2.2;
  } else if (G.view === 'castle') {
    tPos.set(focus.x + 9, focus.y + 6, focus.z + 26);
    tLook.copy(focus);
    k = 3;
  } else {
    const f = forwardVec(G.aim.yaw);
    const right = new THREE.Vector3(-f.z, 0, f.x);
    tPos.set(0, 0, 0).addScaledVector(f, -13).addScaledVector(right, 3.2);
    tPos.y = 9.5;
    tLook.set(0, 0, 0).addScaledVector(f, 36);
    tLook.y = 3.2;
    k = 4;
  }
  const a = 1 - Math.exp(-k * dt);
  camPos.lerp(tPos, a);
  camLook.lerp(tLook, a);
  camera.position.copy(camPos);
  G.trauma = Math.max(0, G.trauma - dt * 1.4);
  const s = G.trauma * G.trauma;
  if (s > 0.001) {
    camera.position.x += (Math.random() - 0.5) * s * 1.2;
    camera.position.y += (Math.random() - 0.5) * s * 1.0;
    camera.position.z += (Math.random() - 0.5) * s * 1.2;
  }
  camera.lookAt(camLook);
}

// ───────────────────────── 메인 루프 ─────────────────────────
const clock = new THREE.Timer();
function frame(ts) {
  clock.update(ts);
  const dt = Math.min(clock.getDelta(), 0.05);
  const time = clock.getElapsed();
  if (G.state === 'play') updatePlay(dt);
  else if (G.state === 'clear' || G.state === 'fail' || G.state === 'victory') {
    // 패널 뒤에서도 잔해가 굴러가게
    world.step(); syncMeshes();
  }
  if (flash.intensity > 0) flash.intensity = Math.max(0, flash.intensity - dt * 3000);
  if (G.state !== 'pause') updateParticles(dt * G.timeScale);
  updatePreview();
  updateCamera(dt, time);
  renderer.render(scene, camera);
}

// 시작
goTitle();
renderer.setAnimationLoop(frame);

if (TEST) {
  window.__siege = {
    G, ents, STAGES, startRun, startStage, fire, selectAmmo,
    flags: () => ents.filter((e) => e.kind === 'flag').map((e) => ({ y: e.body.translation().y, down: e.down })),
    setAim: (yaw, pitch, power) => { G.aim.yaw = yaw; G.aim.pitch = pitch; G.aim.power = power; },
  };
}
