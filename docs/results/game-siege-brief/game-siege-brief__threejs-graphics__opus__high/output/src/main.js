// 성탑 함락 — 투석기 공성 물리 퍼즐 (three.js r160 + Rapier 0.14)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Physics, initPhysics, FLAG_DOWN_Y, BALL, PLAY_BOUNDS } from './physics.js';
import { STAGES, buildStage } from './stages.js';
import { createRng, createTextures, applyBoxUV, createSky, createTerrain, createForest, createCatapult, createFlagVisual, CATAPULT } from './scenery.js';
import { Sfx } from './audio.js';

// ======================================================================= 설정 (지각적 역할별 그룹)
const params = new URLSearchParams(location.search);
const SEED = Number(params.get('seed') || 1337) | 0;

const CONFIG = {
  aim: { yawLimit: 35, pitchMin: 15, pitchMax: 70, yawRate: 26, pitchRate: 20, powerRate: 0.4, vMin: 13, vMax: 33, previewFraction: 0.4 },
  camera: { fov: 46, aimDist: 15, aimElev: 0.42, aimSide: 2.6, followRate: 5.5, settleRate: 3.2 },
  light: { sunAzimuthDeg: -42, sunElevationDeg: 36, sun: 3.4, sunColor: 0xfff0dc, hemiSky: 0xbcd6f5, hemiGround: 0x6b6a45, hemi: 1.05, exposure: 0.95 },
  atmosphere: { zenith: 0x3f72bd, horizon: 0xc9d9e6, fogNear: 110, fogFar: 680 },
  rules: { lives: 3, blockScore: 10, flagScore: 500, clearBonus: 1000, stoneBonus: 300, lifeBonus: 1000, clearDelay: 1.6 },
};

// ======================================================================= 렌더러 / 씬
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = CONFIG.light.exposure;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(CONFIG.camera.fov, 1, 0.1, 2500);

const quality = { level: params.get('q') === 'low' ? 'low' : 'high' };
function applyQuality() {
  const high = quality.level === 'high';
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, high ? 2 : 1));
  renderer.shadowMap.enabled = high;
  scene.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => (m.needsUpdate = true)); });
  onResize();
}
function onResize() {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', onResize);

// 단일 태양: 하늘의 태양 원반, 방향광, 그림자가 같은 방향을 공유
const L = CONFIG.light;
const az = THREE.MathUtils.degToRad(L.sunAzimuthDeg), elv = THREE.MathUtils.degToRad(L.sunElevationDeg);
const sunDir = new THREE.Vector3(Math.sin(az) * Math.cos(elv), Math.sin(elv), Math.cos(az) * Math.cos(elv)).normalize();
const horizonColor = new THREE.Color(CONFIG.atmosphere.horizon);
scene.fog = new THREE.Fog(horizonColor, CONFIG.atmosphere.fogNear, CONFIG.atmosphere.fogFar);
const sky = createSky(sunDir, new THREE.Color(CONFIG.atmosphere.zenith), horizonColor);
scene.add(sky);

const hemi = new THREE.HemisphereLight(L.hemiSky, L.hemiGround, L.hemi);
scene.add(hemi);
const sun = new THREE.DirectionalLight(L.sunColor, L.sun);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.035;
scene.add(sun, sun.target);

const textures = createTextures(SEED);
const terrain = createTerrain(SEED, textures);
scene.add(terrain.mesh);
scene.add(createForest(SEED, terrain.heightAt, 700));

const catapult = createCatapult(textures);
scene.add(catapult.group);

// ======================================================================= 재질 & 지오메트리 캐시
const rng = createRng(SEED + 7);
const tintSet = (hexes, tex, extra = {}) => hexes.map((h) => new THREE.MeshStandardMaterial({
  color: h, map: tex.map, normalMap: tex.normal, normalScale: new THREE.Vector2(0.9, 0.9), roughness: 0.92, metalness: 0, ...extra,
}));
const MATS = {
  stone: tintSet([0xc9c2b4, 0xbab4a8, 0xd2c8b4, 0xb1ada4, 0xc4baa6], textures.stone),
  capStone: tintSet([0x9c958a, 0xa59d8f], textures.stone),
  heavy: tintSet([0x7b7774, 0x6e6a68, 0x85807a], textures.stone, { roughness: 0.8 }),
  wood: tintSet([0xa77a52, 0x9a6e48, 0xb08458], textures.wood, { roughness: 0.85 }),
  plank: tintSet([0x8f6844, 0x9d7450], textures.wood, { roughness: 0.85 }),
};
const debugMats = {
  awake: new THREE.MeshStandardMaterial({ color: 0xff8a2a, roughness: 0.8 }),
  sleep: new THREE.MeshStandardMaterial({ color: 0x3a6ccf, roughness: 0.8 }),
  ball: new THREE.MeshStandardMaterial({ color: 0xff2a6a, roughness: 0.5 }),
};
const ballMat = new THREE.MeshStandardMaterial({ color: 0x8c877e, map: textures.stone.map, normalMap: textures.stone.normal, roughness: 0.9 });

const geoCache = new Map();
function blockGeometry(s, variant) {
  const r3 = (v) => Math.round(v * 1000);
  let key;
  if (s.type === 'cyl') key = `c${r3(s.r)}_${r3(s.sy)}`;
  else if (s.wedge) key = `w${r3(s.wedge.ai)}_${r3(s.wedge.ao)}_${r3(s.sy)}_${r3(s.sz)}`;
  else key = `b${r3(s.sx)}_${r3(s.sy)}_${r3(s.sz)}`;
  key += `_${variant}`;
  let g = geoCache.get(key);
  if (g) return g;
  if (s.type === 'cyl') {
    g = new THREE.CylinderGeometry(s.r, s.r, s.sy, 24);
  } else if (s.wedge) {
    // 원형 탑의 시각용 쐐기 석재(물리는 내접 상자). 로컬 +Z = 탑 안쪽.
    const bv = 0.035, t = s.sz / 2;
    const sh = new THREE.Shape();
    sh.moveTo(-s.wedge.ao + bv, -t + bv);
    sh.lineTo(s.wedge.ao - bv, -t + bv);
    sh.lineTo(s.wedge.ai - bv, t - bv);
    sh.lineTo(-s.wedge.ai + bv, t - bv);
    sh.closePath();
    g = new THREE.ExtrudeGeometry(sh, { depth: s.sy - 2 * bv, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelSegments: 2 });
    g.rotateX(Math.PI / 2);
    g.center();
    g.computeVertexNormals();
  } else {
    const rad = Math.min(0.05, Math.min(s.sx, s.sy, s.sz) * 0.12);
    g = new RoundedBoxGeometry(s.sx, s.sy, s.sz, 2, rad);
  }
  applyBoxUV(g, 0.75, variant * 0.37, variant * 0.61);
  geoCache.set(key, g);
  return g;
}
const ballGeo = (() => {
  const g = new THREE.IcosahedronGeometry(BALL.radius, 3);
  const p = g.attributes.position, v = new THREE.Vector3();
  const r = createRng(SEED + 99);
  const bumps = Array.from({ length: 7 }, () => new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize());
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let k = 1;
    for (const b of bumps) k -= Math.max(0, v.dot(b) - 0.8) * 0.25;
    v.multiplyScalar(BALL.radius * k);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
})();

// ======================================================================= 조준 미리보기 & 탄약 더미
const PREVIEW_N = 28;
const previewDots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff1b8, transparent: true, opacity: 0.9, fog: false }), PREVIEW_N);
previewDots.frustumCulled = false;
scene.add(previewDots);

const bucketBall = new THREE.Mesh(ballGeo, ballMat);
bucketBall.castShadow = true;
catapult.bucket.add(bucketBall);

const ammo = [];
{
  // 탄약 더미(남은 돌 수를 그대로 보여 준다): 바닥 6개 + 위 2개
  const d = BALL.radius * 2.05;
  const spots = [[0, 0, 0], [1, 0, 0], [0.5, 0, 0.87], [-0.5, 0, 0.87], [0.5, 0.82, 0.29], [1.5, 0, 0.87], [-1, 0, 0], [0, 0.82, 0.87]];
  for (const [x, y, z] of spots) {
    const m = new THREE.Mesh(ballGeo, ballMat);
    m.position.set(3.0 + x * d, BALL.radius + y * d, 1.8 + z * d);
    m.rotation.set(x * 3, z * 5, y * 2);
    m.castShadow = m.receiveShadow = true;
    scene.add(m); // 탄약 더미는 고정, 투석기만 회전
    ammo.push(m);
  }
}

// 판정선 시각화(디버그): 깃발이 이 높이 아래면 '떨어짐'
const flagLine = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ color: 0xff3355, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }));
flagLine.rotation.x = -Math.PI / 2;
flagLine.visible = false;
scene.add(flagLine);

// ======================================================================= 먼지 파티클
const dustMat = new THREE.SpriteMaterial({ map: textures.dust, color: 0xbfae92, transparent: true, depthWrite: false, opacity: 0.6 });
const dust = [];
for (let i = 0; i < 90; i++) {
  const s = new THREE.Sprite(dustMat.clone());
  s.visible = false;
  scene.add(s);
  dust.push({ s, life: 0, max: 1, v: new THREE.Vector3(), size: 1 });
}
let dustCursor = 0;
function spawnDust(pos, strength, count = 6) {
  for (let i = 0; i < count; i++) {
    const d = dust[dustCursor++ % dust.length];
    d.s.visible = true;
    d.s.position.set(pos.x + (Math.random() - 0.5) * 0.8, Math.max(0.2, pos.y + (Math.random() - 0.3) * 0.6), pos.z + (Math.random() - 0.5) * 0.8);
    d.v.set((Math.random() - 0.5) * 2.5, 0.6 + Math.random() * 1.6, (Math.random() - 0.5) * 2.5).multiplyScalar(0.6 + strength * 0.5);
    d.life = 0;
    d.max = 1.2 + Math.random() * 1.0;
    d.size = 0.8 + strength * 1.4 + Math.random() * 0.6;
  }
}
function updateDust(dt) {
  for (const d of dust) {
    if (!d.s.visible) continue;
    d.life += dt;
    const t = d.life / d.max;
    if (t >= 1) { d.s.visible = false; continue; }
    d.v.multiplyScalar(Math.exp(-dt * 2));
    d.s.position.addScaledVector(d.v, dt);
    const sc = d.size * (0.6 + t * 1.6);
    d.s.scale.set(sc, sc, sc);
    d.s.material.opacity = 0.55 * (1 - t) * Math.min(1, t * 8);
  }
}

// ======================================================================= 게임 상태
const sfx = new Sfx();
const G = {
  mode: 'title', // title | play | clear | fail | gameover | victory | paused
  stageIndex: 0, score: 0, stageStartScore: 0, lives: CONFIG.rules.lives,
  best: Number(localStorage.getItem('siege.best') || 0),
  stones: 0, yaw: 0, pitch: 42, power: 0.55,
  shot: 'ready', shotT: 0, armT: 0, skip: false, released: false, quiet: 0, impactT: -1,
  camView: 'aim', camYawOff: 0, camPitchOff: 0, titleT: 0,
  clearTimer: -1, stageBlocks: 0, stageFlags: 0, debug: false, time: 0,
};
let physics = null;
let layout = null;
let blocks = [];
let flags = [];
let balls = [];
let activeBall = null;
const stageGroup = new THREE.Group();
scene.add(stageGroup);

function loadStage(i) {
  G.stageIndex = i;
  const st = STAGES[i];
  stageGroup.clear();
  if (physics) physics.dispose();
  physics = new Physics();
  physics.setWind(st.wind[0], st.wind[1]);
  layout = buildStage(st);
  const srng = createRng(SEED * 31 + i);
  blocks = layout.blocks.map((spec) => {
    const body = physics.addBlock(spec);
    const variants = MATS[spec.kind];
    const vi = Math.floor(srng() * variants.length);
    const mesh = new THREE.Mesh(blockGeometry(spec, Math.floor(srng() * 3)), variants[vi]);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.userData.mat = mesh.material;
    stageGroup.add(mesh);
    let lastFx = -1;
    body.onImpact = (s, other) => {
      if (other !== 'ground' || G.time - lastFx < 0.4) return;
      lastFx = G.time;
      spawnDust(body.pos, Math.min(1, s), 3);
      sfx.thud(s);
    };
    return { spec, body, mesh, p0: null, scored: false };
  });
  flags = layout.flags.map((spec) => {
    const body = physics.addFlag(spec);
    const vis = createFlagVisual(spec.color, textures);
    stageGroup.add(vis.group);
    return { spec, body, vis, down: false, downT: 0 };
  });
  physics.settle(); // 보이지 않게 미리 안착 → 모두 잠든 상태로 시작
  for (const b of blocks) b.p0 = { ...b.body.pos };
  balls = [];
  activeBall = null;
  G.stones = st.stones;
  G.shot = 'ready';
  G.shotT = 0;
  G.clearTimer = -1;
  G.stageBlocks = 0;
  G.stageFlags = 0;
  G.camView = 'aim';
  G.yaw = 0; G.pitch = 42; G.power = 0.55;
  catapult.setArm(CATAPULT.rest);
  catapult.group.rotation.y = 0;

  // 그림자 프러스텀: 투석기와 성을 함께 덮도록 스테이지마다 맞춤
  const cz = layout.center.z;
  const mid = new THREE.Vector3(layout.center.x * 0.5, 0, cz * 0.5);
  const half = Math.abs(cz) * 0.5 + layout.extent + 8;
  sun.target.position.copy(mid);
  sun.position.copy(mid).addScaledVector(sunDir, 120);
  const sc = sun.shadow.camera;
  sc.left = -half; sc.right = half; sc.top = half; sc.bottom = -half; sc.near = 20; sc.far = 260;
  sc.updateProjectionMatrix();
  flagLine.position.set(layout.center.x, FLAG_DOWN_Y, cz);
  syncMeshes();
  updateHUD(true);
}

// ======================================================================= 입력
const keys = new Set();
const drag = { left: false, right: false, x: 0, y: 0 };
window.addEventListener('keydown', (e) => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  sfx.unlock();
  if (e.repeat) { keys.add(e.code); return; }
  keys.add(e.code);
  onKeyAction(e.code);
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => keys.clear());
const cvs = renderer.domElement;
cvs.addEventListener('contextmenu', (e) => e.preventDefault());
cvs.addEventListener('pointerdown', (e) => {
  sfx.unlock();
  if (e.button === 0) drag.left = true;
  if (e.button === 2) drag.right = true;
  drag.x = e.clientX; drag.y = e.clientY;
  cvs.setPointerCapture(e.pointerId);
});
cvs.addEventListener('pointerup', (e) => {
  if (e.button === 0) drag.left = false;
  if (e.button === 2) drag.right = false;
});
cvs.addEventListener('pointermove', (e) => {
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  drag.x = e.clientX; drag.y = e.clientY;
  const fine = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 0.3 : 1;
  if (drag.left && canAim()) {
    G.yaw = clampYaw(G.yaw - dx * 0.12 * fine);
    G.pitch = clampPitch(G.pitch - dy * 0.1 * fine);
  }
  if (drag.right && G.mode === 'play') {
    G.camYawOff = THREE.MathUtils.clamp(G.camYawOff - dx * 0.005, -1.4, 1.4);
    G.camPitchOff = THREE.MathUtils.clamp(G.camPitchOff + dy * 0.004, -0.25, 0.7);
  }
});
cvs.addEventListener('wheel', (e) => {
  e.preventDefault();
  if (!canAim()) return;
  const fine = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 0.25 : 1;
  G.power = THREE.MathUtils.clamp(G.power - Math.sign(e.deltaY) * 0.02 * fine, 0, 1);
}, { passive: false });

const clampYaw = (y) => THREE.MathUtils.clamp(y, -CONFIG.aim.yawLimit, CONFIG.aim.yawLimit);
const clampPitch = (p) => THREE.MathUtils.clamp(p, CONFIG.aim.pitchMin, CONFIG.aim.pitchMax);
const canAim = () => G.mode === 'play' && G.shot === 'ready' && G.clearTimer < 0;

function onKeyAction(code) {
  if (code === 'KeyM') { toast(sfx.toggleMute() ? '소리 끔' : '소리 켬', '', 0.9); return; }
  if (code === 'KeyG') { quality.level = quality.level === 'high' ? 'low' : 'high'; applyQuality(); toast(`그래픽 품질: ${quality.level === 'high' ? '높음' : '낮음'}`, '', 1); return; }
  if (code === 'KeyB') { G.debug = !G.debug; document.getElementById('debug').classList.toggle('hidden', !G.debug); flagLine.visible = G.debug; if (!G.debug) restoreMaterials(); return; }
  if (G.mode === 'title') { if (code === 'Enter' || code === 'Space') startGame(); return; }
  if (G.mode === 'paused') { if (code === 'KeyP' || code === 'Escape' || code === 'Enter') resume(); return; }
  if (G.mode === 'clear') { if (code === 'Enter' || code === 'Space') nextStage(); return; }
  if (G.mode === 'fail') { if (code === 'Enter' || code === 'Space') retryStage(); return; }
  if (G.mode === 'gameover' || G.mode === 'victory') { if (code === 'Enter' || code === 'Space') startGame(); return; }
  if (G.mode !== 'play') return;
  if (code === 'KeyP' || code === 'Escape') { pause(); return; }
  if (code === 'Space' || code === 'Enter') {
    if (G.shot === 'ready') fire();
    else if (G.shot === 'watch' || G.shot === 'flight') G.skip = true;
    return;
  }
  if (code === 'KeyC') { G.camView = G.camView === 'aim' ? 'castle' : 'aim'; return; }
  if (code === 'KeyV') { G.camYawOff = 0; G.camPitchOff = 0; return; }
  if (code === 'KeyR' && G.clearTimer < 0) { stageFailed('공성을 포기했습니다.'); }
}

function updateAimInput(dt) {
  if (!canAim()) return;
  const fine = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 0.25 : 1;
  const k = (a, b) => (keys.has(a) || keys.has(b) ? 1 : 0);
  const A = CONFIG.aim;
  G.yaw = clampYaw(G.yaw + (k('KeyA', 'ArrowLeft') - k('KeyD', 'ArrowRight')) * A.yawRate * fine * dt);
  G.pitch = clampPitch(G.pitch + (k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown')) * A.pitchRate * fine * dt);
  G.power = THREE.MathUtils.clamp(G.power + (k('KeyE', 'Equal') - k('KeyQ', 'Minus')) * A.powerRate * fine * dt, 0, 1);
}

// ======================================================================= 발사
const _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _q = new THREE.Quaternion();
const UP = new THREE.Vector3(0, 1, 0);
function launchSpeed() { return THREE.MathUtils.lerp(CONFIG.aim.vMin, CONFIG.aim.vMax, G.power); }
function aimDir(out) {
  const y = THREE.MathUtils.degToRad(G.yaw), p = THREE.MathUtils.degToRad(G.pitch);
  return out.set(-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p));
}
function releaseAlpha() { return THREE.MathUtils.degToRad(90 - G.pitch); }
function releasePoint(out) {
  catapult.releaseLocal(releaseAlpha(), out);
  return out.applyAxisAngle(UP, THREE.MathUtils.degToRad(G.yaw)).add(catapult.group.position);
}

function fire() {
  if (G.stones <= 0) return;
  G.shot = 'swing';
  G.shotT = 0;
  G.released = false;
  G.skip = false;
  sfx.launch();
}

function release() {
  G.released = true;
  G.stones--;
  const pos = releasePoint(new THREE.Vector3());
  const vel = aimDir(new THREE.Vector3()).multiplyScalar(launchSpeed());
  const body = physics.addBall(pos, vel, { x: -vel.z * 0.3, y: 0, z: vel.x * 0.3 });
  const mesh = new THREE.Mesh(ballGeo, ballMat);
  mesh.castShadow = true;
  mesh.userData.mat = ballMat;
  stageGroup.add(mesh);
  const ball = { body, mesh, impacted: false };
  let lastFx = -1;
  body.onImpact = (s, other, start) => {
    if (start && !ball.impacted) { ball.impacted = true; G.impactT = G.time; }
    if (s < 0.12 || G.time - lastFx < 0.25) return;
    lastFx = G.time;
    sfx.impact(s);
    spawnDust(body.pos, Math.min(1, s), Math.min(12, 3 + Math.floor(s * 10)));
  };
  balls.push(ball);
  activeBall = ball;
  if (balls.length > 5) removeBall(balls[0]);
}

function removeBall(ball) {
  physics.removeBall(ball.body);
  stageGroup.remove(ball.mesh);
  balls.splice(balls.indexOf(ball), 1);
  if (activeBall === ball) activeBall = null;
}

function updateShot(dt) {
  G.shotT += dt;
  const ease = (t) => t * t * (3 - 2 * t);
  switch (G.shot) {
    case 'ready':
      catapult.setArm(CATAPULT.rest);
      catapult.group.rotation.y = THREE.MathUtils.degToRad(G.yaw); // 조준 방향으로 차체 회전
      break;
    case 'swing': {
      const t = Math.min(1, G.shotT / 0.3);
      const a = THREE.MathUtils.lerp(CATAPULT.rest, CATAPULT.stop, t * t);
      catapult.setArm(a);
      if (!G.released && a >= releaseAlpha()) release();
      if (t >= 1) {
        if (!G.released) release();
        G.shot = 'flight'; G.shotT = 0; G.quiet = 0; G.armT = 0;
      }
      break;
    }
    case 'flight': {
      armReturn(dt, ease);
      const b = activeBall;
      const landed = !b || (b.impacted && G.time - G.impactT > 0.6);
      if (landed || G.shotT > 9 || G.skip) { G.shot = 'watch'; G.shotT = 0; G.quiet = 0; }
      break;
    }
    case 'watch': {
      armReturn(dt, ease);
      G.quiet = physics.fastCount === 0 ? G.quiet + dt : 0;
      if ((G.shotT > 1.0 && G.quiet > 0.5) || G.shotT > 4.5 || G.skip) endShot();
      break;
    }
    case 'final': {
      // 마지막 돌 이후: 흔들리던 깃발이 판정될 시간을 조금 더 준다
      G.quiet = physics.fastCount === 0 ? G.quiet + dt : 0;
      if (G.clearTimer >= 0) break;
      if ((G.shotT > 1.0 && G.quiet > 0.8) || G.shotT > 5) stageFailed('돌을 모두 던졌지만 깃발이 아직 성 위에 있습니다.');
      break;
    }
  }
  bucketBall.visible = (G.shot === 'ready' && G.stones > 0) || (G.shot === 'swing' && !G.released);
  const pile = Math.max(0, G.stones - (bucketBall.visible ? 1 : 0));
  ammo.forEach((m, i) => (m.visible = i < pile));
}
function armReturn(dt, ease) {
  G.armT += dt;
  const t = THREE.MathUtils.clamp((G.armT - 0.35) / 1.1, 0, 1);
  catapult.setArm(THREE.MathUtils.lerp(CATAPULT.stop, CATAPULT.rest, ease(t)));
}

function endShot() {
  G.shotT = 0;
  G.skip = false;
  catapult.setArm(CATAPULT.rest);
  G.shot = G.stones <= 0 && G.clearTimer < 0 ? 'final' : 'ready';
}

// ======================================================================= 판정 & 점수
const allFlagsDown = () => flags.every((f) => f.down);
let scoreTick = 0;
function updateJudgement(dt) {
  if (G.mode !== 'play') return;
  for (const f of flags) {
    if (f.down) continue;
    if (f.body.pos.y < FLAG_DOWN_Y) {
      f.downT += dt;
      if (f.downT > 0.35) {
        f.down = true;
        G.stageFlags++;
        addScore(CONFIG.rules.flagScore);
        sfx.flag();
        const left = flags.filter((x) => !x.down).length;
        toast('깃발 함락!', left ? `+${CONFIG.rules.flagScore} · 남은 깃발 ${left}개` : `+${CONFIG.rules.flagScore} · 모든 깃발을 떨어뜨렸습니다`, 1.5);
        f.vis.clothMat.emissiveIntensity = 0;
        f.vis.clothMat.color.multiplyScalar(0.55);
      }
    } else f.downT = 0;
  }
  scoreTick += dt;
  if (scoreTick > 0.25) {
    scoreTick = 0;
    for (const b of blocks) {
      if (b.scored) continue;
      const p = b.body.pos;
      const dx = p.x - b.p0.x, dy = p.y - b.p0.y, dz = p.z - b.p0.z;
      if (dx * dx + dy * dy + dz * dz > 1.0) { b.scored = true; G.stageBlocks++; addScore(CONFIG.rules.blockScore); }
    }
  }
  if (G.clearTimer < 0 && allFlagsDown()) G.clearTimer = CONFIG.rules.clearDelay;
  if (G.clearTimer >= 0) {
    G.clearTimer -= dt;
    if (G.clearTimer < 0) stageCleared();
  }
  // 경계 밖으로 나간 돌 정리
  for (const b of [...balls]) {
    const p = b.body.pos;
    if (Math.abs(p.x) > PLAY_BOUNDS.x || p.z < PLAY_BOUNDS.zMin || p.z > PLAY_BOUNDS.zMax || p.y < -5) {
      if (b === activeBall && !b.impacted) { b.impacted = true; G.impactT = G.time - 1; }
      removeBall(b);
    }
  }
}
function addScore(n) {
  G.score += n;
}
function saveBest() {
  if (G.score > G.best) { G.best = G.score; localStorage.setItem('siege.best', String(G.best)); return true; }
  return false;
}

// ======================================================================= 화면 전환
const overlay = document.getElementById('overlay');
const card = document.getElementById('card');
const hud = document.getElementById('hud');
function showCard(html, buttons) {
  card.innerHTML = html + `<div class="btns">${buttons.map((b, i) => `<button class="btn ${b.secondary ? 'secondary' : ''}" data-i="${i}">${b.label}</button>`).join('')}</div>`;
  card.querySelectorAll('button').forEach((el) => el.addEventListener('click', () => { sfx.unlock(); sfx.click(); el.blur(); buttons[Number(el.dataset.i)].action(); }));
  overlay.classList.remove('hidden');
  toastEl.style.opacity = 0;
  toastTimer = 0;
}
function hideCard() { overlay.classList.add('hidden'); }
const fmt = (n) => n.toLocaleString('ko-KR');
// 받침 유무에 따른 목적격 조사(을/를)
const eulReul = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && c % 28 ? '을' : '를'); };

function showTitle() {
  G.mode = 'title';
  hud.classList.add('hidden');
  showCard(`
    <h1>성탑 함락</h1>
    <div class="sub">투석기 공성 물리 퍼즐</div>
    <ul>
      <li>정해진 개수의 돌을 던져 성탑을 무너뜨리세요.</li>
      <li>탑 꼭대기의 <b>깃발을 모두 땅에 떨어뜨리면</b> 스테이지 클리어! (받침이 높이 ${FLAG_DOWN_Y}m 아래로 내려오면 인정)</li>
      <li>돌을 다 쓰고도 깃발이 남아 있으면 실패 — <b>재도전 기회 ${CONFIG.rules.lives}번</b>을 모두 잃으면 게임 오버.</li>
      <li>점수: 무너뜨린 블록 +${CONFIG.rules.blockScore}, 깃발 +${CONFIG.rules.flagScore}, 클리어 +${fmt(CONFIG.rules.clearBonus)}, 남은 돌 하나당 +${CONFIG.rules.stoneBonus}</li>
      <li>궤적은 앞부분만 보입니다. 바람(↗ 표시)도 계산하세요. 스테이지 ${STAGES.length}개.</li>
    </ul>
    <div class="keys">
      <span><kbd>A</kbd><kbd>D</kbd> · <kbd>←</kbd><kbd>→</kbd></span><span>좌우 방향</span>
      <span><kbd>W</kbd><kbd>S</kbd> · <kbd>↑</kbd><kbd>↓</kbd></span><span>발사 각도</span>
      <span><kbd>Q</kbd><kbd>E</kbd> · 마우스 휠</span><span>힘 조절 (<kbd>Shift</kbd> 누르면 미세 조정)</span>
      <span>좌클릭 드래그</span><span>마우스로 조준 (방향·각도)</span>
      <span>우클릭 드래그</span><span>카메라 회전 (<kbd>V</kbd> 초기화) · <kbd>C</kbd> 성 보기</span>
      <span><kbd>Space</kbd></span><span>발사 / 비행 장면 건너뛰기</span>
      <span><kbd>R</kbd> · <kbd>P</kbd> · <kbd>M</kbd></span><span>재도전(기회 1 소모) · 일시정지 · 소리</span>
      <span><kbd>G</kbd> · <kbd>B</kbd></span><span>그래픽 품질(높음/낮음) · 디버그 보기</span>
    </div>
    <div class="small" style="margin-bottom:14px">최고 기록 ${fmt(G.best)}점</div>`,
  [{ label: '게임 시작 (Enter)', action: startGame }]);
}

function startGame() {
  G.score = 0;
  G.stageStartScore = 0;
  G.lives = CONFIG.rules.lives;
  // ?stage=N 은 검증용 바로가기(타이틀에서 시작할 때만 적용)
  const jump = G.mode === 'title' && params.get('stage') ? THREE.MathUtils.clamp(Number(params.get('stage')) - 1, 0, STAGES.length - 1) : 0;
  beginStage(jump);
}

function beginStage(i) {
  loadStage(i);
  G.stageStartScore = G.score;
  G.mode = 'play';
  hideCard();
  hud.classList.remove('hidden');
  const st = STAGES[i];
  toast(`스테이지 ${i + 1} · ${st.name}`, st.desc, 3.2);
  camSnap = true;
}

function stageCleared() {
  const R = CONFIG.rules;
  const stoneB = G.stones * R.stoneBonus;
  addScore(R.clearBonus + stoneB);
  const last = G.stageIndex === STAGES.length - 1;
  sfx.clear();
  if (last) {
    const lifeB = G.lives * R.lifeBonus;
    addScore(lifeB);
    const nb = saveBest();
    G.mode = 'victory';
    showCard(`
      <h2>모든 성을 함락했습니다!</h2>
      <div class="sub">왕국의 공성 기술자에게 영광을.</div>
      <table>
        <tr><td>마지막 스테이지 클리어 보너스</td><td>+${fmt(R.clearBonus)}</td></tr>
        <tr><td>남은 돌 ${G.stones}개</td><td>+${fmt(stoneB)}</td></tr>
        <tr><td>남은 재도전 기회 ${G.lives}번</td><td>+${fmt(lifeB)}</td></tr>
        <tr class="total"><td>최종 점수</td><td>${fmt(G.score)}</td></tr>
      </table>
      <div class="sub">${nb ? '🏆 새로운 최고 기록!' : `최고 기록 ${fmt(G.best)}점`}</div>`,
    [{ label: '다시 시작 (Enter)', action: startGame }, { label: '타이틀로', secondary: true, action: () => { loadStage(0); showTitle(); } }]);
    return;
  }
  saveBest();
  G.mode = 'clear';
  showCard(`
    <h2>스테이지 ${G.stageIndex + 1} 클리어!</h2>
    <div class="sub">${eulReul(STAGES[G.stageIndex].name)} 함락했습니다.</div>
    <table>
      <tr><td>무너뜨린 블록 ${G.stageBlocks}개</td><td>+${fmt(G.stageBlocks * R.blockScore)}</td></tr>
      <tr><td>떨어뜨린 깃발 ${G.stageFlags}개</td><td>+${fmt(G.stageFlags * R.flagScore)}</td></tr>
      <tr><td>클리어 보너스</td><td>+${fmt(R.clearBonus)}</td></tr>
      <tr><td>남은 돌 ${G.stones}개</td><td>+${fmt(stoneB)}</td></tr>
      <tr class="total"><td>현재 점수</td><td>${fmt(G.score)}</td></tr>
    </table>`,
  [{ label: '다음 스테이지 (Enter)', action: nextStage }]);
}
function nextStage() { beginStage(G.stageIndex + 1); }

function stageFailed(reason) {
  if (G.mode !== 'play') return;
  sfx.fail();
  if (G.lives > 0) {
    G.lives--;
    G.mode = 'fail';
    showCard(`
      <h2>공성 실패</h2>
      <div class="sub">${reason}</div>
      <div class="sub">남은 재도전 기회: <b class="lives">${'♥'.repeat(G.lives) || '없음'}</b></div>
      <div class="small" style="margin-bottom:14px">이 스테이지에서 얻은 점수는 사라지고 스테이지를 처음부터 다시 시작합니다.</div>`,
    [{ label: '다시 도전 (Enter)', action: retryStage }]);
  } else {
    G.mode = 'gameover';
    const nb = saveBest();
    showCard(`
      <h2>게임 오버</h2>
      <div class="sub">${reason}<br>재도전 기회를 모두 잃었습니다.</div>
      <table>
        <tr><td>도달한 스테이지</td><td>${G.stageIndex + 1} / ${STAGES.length}</td></tr>
        <tr class="total"><td>최종 점수</td><td>${fmt(G.score)}</td></tr>
      </table>
      <div class="sub">${nb ? '🏆 새로운 최고 기록!' : `최고 기록 ${fmt(G.best)}점`}</div>`,
    [{ label: '처음부터 다시 시작 (Enter)', action: startGame }, { label: '타이틀로', secondary: true, action: () => { loadStage(0); showTitle(); } }]);
  }
}
function retryStage() {
  G.score = G.stageStartScore;
  beginStage(G.stageIndex);
}
function pause() {
  G.mode = 'paused';
  showCard(`<h2>일시정지</h2><div class="sub">스테이지 ${G.stageIndex + 1} · ${STAGES[G.stageIndex].name}</div>`,
    [{ label: '계속하기 (P)', action: resume }, { label: '처음부터 다시', secondary: true, action: startGame }]);
}
function resume() { G.mode = 'play'; hideCard(); }

let toastTimer = 0;
const toastEl = document.getElementById('toast');
function toast(title, sub = '', dur = 1.6) {
  toastEl.innerHTML = `${title}${sub ? `<small>${sub}</small>` : ''}`;
  toastEl.style.opacity = 1;
  toastTimer = dur;
}

const fireBtn = document.getElementById('fireBtn');
fireBtn.addEventListener('click', () => { sfx.unlock(); fireBtn.blur(); if (canAim()) fire(); });

// ======================================================================= HUD
const el = (id) => document.getElementById(id);
const hudCache = {};
function setText(id, v) { if (hudCache[id] !== v) { hudCache[id] = v; el(id).innerHTML = v; } }
function updateHUD() {
  const st = STAGES[G.stageIndex];
  setText('stageName', `스테이지 ${G.stageIndex + 1}/${STAGES.length} · ${st.name}`);
  setText('score', fmt(G.score));
  setText('best', fmt(Math.max(G.best, G.score)));
  setText('stones', Array.from({ length: st.stones }, (_, i) => `<span class="${i < G.stones ? '' : 'used'}"></span>`).join(''));
  setText('flags', flags.map((f) => `<b class="${f.down ? 'down' : ''}" style="background:#${new THREE.Color(f.spec.color).getHexString()}"></b>`).join('') + ` ${flags.filter((f) => f.down).length}/${flags.length}`);
  setText('lives', '♥'.repeat(G.lives) + '<span style="opacity:.25">' + '♥'.repeat(CONFIG.rules.lives - G.lives) + '</span>');
  const yawTxt = Math.abs(G.yaw) < 0.5 ? '정면' : `${G.yaw > 0 ? '왼쪽' : '오른쪽'} ${Math.abs(G.yaw).toFixed(1)}°`;
  setText('yawVal', yawTxt);
  setText('pitchVal', `${G.pitch.toFixed(1)}°`);
  setText('powerVal', `${Math.round(G.power * 100)}% <span class="small">(${launchSpeed().toFixed(1)} m/s)</span>`);
  el('powerBar').style.width = `${(G.power * 100).toFixed(1)}%`;
  const [wx, wz] = st.wind;
  const ws = Math.hypot(wx, wz);
  setText('windVal', ws < 0.01 ? '없음' : `${ws.toFixed(1)}`);
  el('windArrow').style.transform = `rotate(${Math.atan2(wz, wx) * 180 / Math.PI}deg)`;
  el('windArrow').style.opacity = ws < 0.01 ? 0.25 : 1;
  fireBtn.disabled = !canAim() || G.stones <= 0;
}

// ======================================================================= 동기화 & 카메라
function syncMeshes() {
  for (const b of blocks) {
    b.mesh.position.copy(b.body.ipos);
    b.mesh.quaternion.copy(b.body.iquat);
  }
  for (const f of flags) {
    // 시각 원점 = 물리 원점 = 받침 중심
    f.vis.group.position.copy(f.body.ipos);
    f.vis.group.quaternion.copy(f.body.iquat);
  }
  for (const b of balls) {
    b.mesh.position.copy(b.body.ipos);
    b.mesh.quaternion.copy(b.body.iquat);
  }
}

function updateFlagsCloth(t) {
  const st = STAGES[G.stageIndex];
  const wx = st.wind[0] || 0.35, wz = st.wind[1] || 0.15; // 무풍이어도 산들바람
  const strength = Math.hypot(st.wind[0], st.wind[1]);
  for (const f of flags) {
    _q.copy(f.vis.group.quaternion).invert();
    _v.set(wx, 0, wz).applyQuaternion(_q);
    f.vis.update(t, Math.atan2(-_v.z, _v.x), strength);
  }
}

const camPos = new THREE.Vector3(30, 20, 30), camLook = new THREE.Vector3(0, 3, -40);
let camSnap = true;
function castleFocus(out) { return out.set(layout.center.x, Math.min(layout.height * 0.45, 5), layout.center.z); }
function updateCamera(dt) {
  const C = CONFIG.camera;
  const pos = _v.set(0, 0, 0), look = _v2.set(0, 0, 0);
  let rate = 4;
  const focus = castleFocus(new THREE.Vector3());
  if (G.mode === 'title') {
    G.titleT += dt * 0.08;
    pos.set(focus.x + Math.sin(G.titleT) * 26, 11, focus.z + Math.cos(G.titleT) * 26);
    look.copy(focus);
    rate = 2;
  } else if (G.shot === 'flight' && activeBall && !activeBall.impacted) {
    const p = activeBall.body.ipos, v = activeBall.body.vel;
    const h = Math.hypot(v.x, v.z) || 1;
    pos.set(p.x - (v.x / h) * 9 + 2.5, p.y + 3.2, p.z - (v.z / h) * 9);
    look.set(p.x + v.x * 0.25, p.y + v.y * 0.1, p.z + v.z * 0.25);
    rate = C.followRate;
  } else if (G.shot === 'flight' || G.shot === 'watch' || G.shot === 'final' || G.clearTimer >= 0 || G.mode === 'clear' || G.mode === 'fail' || G.mode === 'gameover' || G.mode === 'victory') {
    const side = activeBall && activeBall.body.pos.x < focus.x ? -1 : 1;
    pos.set(focus.x + side * 13, 8.5, focus.z + 19);
    look.copy(focus);
    rate = C.settleRate;
  } else if (G.camView === 'castle') {
    pos.set(focus.x + 9, 9, focus.z + 22);
    look.copy(focus);
  } else {
    const oy = THREE.MathUtils.degToRad(G.yaw) + G.camYawOff;
    const e = C.aimElev + G.camPitchOff;
    // 투석기 뒤 오른쪽 어깨 위 시점: 투석기와 성이 함께 보이도록
    pos.set(Math.sin(oy) * Math.cos(e) * C.aimDist + Math.cos(oy) * C.aimSide, 2.2 + Math.sin(e) * C.aimDist, Math.cos(oy) * Math.cos(e) * C.aimDist - Math.sin(oy) * C.aimSide);
    const y = THREE.MathUtils.degToRad(G.yaw);
    const far = Math.abs(layout.center.z) * 0.37;
    look.set(-Math.sin(y) * far + Math.cos(y) * 1.0, 0.5, -Math.cos(y) * far);
    rate = 5;
  }
  if (camSnap) { camPos.copy(pos); camLook.copy(look); camSnap = false; }
  const k = 1 - Math.exp(-rate * dt);
  camPos.lerp(pos, k);
  camLook.lerp(look, k);
  camera.position.copy(camPos);
  camera.lookAt(camLook);
  sky.position.copy(camera.position);
}

// 궤적 미리보기: 물리와 같은 중력+바람 가속을 해석적으로 적분 (충돌 무시), 앞부분만 표시
const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
function updatePreview() {
  const show = canAim() && G.stones > 0;
  previewDots.visible = show;
  if (!show) return;
  const p0 = releasePoint(new THREE.Vector3());
  const v0 = aimDir(new THREE.Vector3()).multiplyScalar(launchSpeed());
  const [wx, wz] = STAGES[G.stageIndex].wind;
  const g = -9.82;
  // 착지 시각(y = 0)
  const tLand = (-v0.y - Math.sqrt(v0.y * v0.y - 2 * g * p0.y)) / g;
  const frac = G.debug ? 1 : CONFIG.aim.previewFraction;
  for (let i = 0; i < PREVIEW_N; i++) {
    const u = (i + 1) / PREVIEW_N;
    const t = tLand * frac * u;
    _p.set(p0.x + v0.x * t + 0.5 * wx * t * t, p0.y + v0.y * t + 0.5 * g * t * t, p0.z + v0.z * t + 0.5 * wz * t * t);
    const s = G.debug ? 1 : 1 - u * 0.75;
    _s.set(s, s, s);
    _m.compose(_p, _q.identity(), _s);
    previewDots.setMatrixAt(i, _m);
  }
  previewDots.instanceMatrix.needsUpdate = true;
}

// ======================================================================= 디버그 뷰
function restoreMaterials() {
  for (const b of blocks) b.mesh.material = b.mesh.userData.mat;
  for (const b of balls) b.mesh.material = ballMat;
}
let fps = 60;
function updateDebug(dt) {
  if (!G.debug) return;
  for (const b of blocks) b.mesh.material = b.body.sleeping ? debugMats.sleep : debugMats.awake;
  for (const b of balls) b.mesh.material = debugMats.ball;
  fps = fps * 0.95 + (1 / Math.max(dt, 1e-3)) * 0.05;
  el('debug').textContent = [
    `[B] 디버그 — 주황: 깨어 있음 / 파랑: 수면`,
    `fps ${fps.toFixed(0)}  physics ${physics.stepMs.toFixed(2)} ms`,
    `bodies ${physics.dynamic.length}  awake ${physics.awakeCount()}  fast ${physics.fastCount}  settle ${physics.settleSteps}st/${physics.settleMs.toFixed(0)}ms`,
    `seed ${SEED}  quality ${quality.level} [G]`,
    `shot ${G.shot}  quiet ${G.quiet.toFixed(2)}  wind ${STAGES[G.stageIndex].wind.join(', ')}`,
    `flags y: ${flags.map((f) => f.body.pos.y.toFixed(2)).join(' / ')}  (판정 < ${FLAG_DOWN_Y})`,
    `draw calls ${renderer.info.render.calls}  tris ${(renderer.info.render.triangles / 1000).toFixed(0)}k`,
  ].join('\n');
}

// ======================================================================= 메인 루프
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (G.mode !== 'paused') {
    G.time += dt;
    physics.step(dt);
    if (G.mode === 'play') {
      updateAimInput(dt);
      updateShot(dt);
    }
    updateJudgement(dt);
    syncMeshes();
    updateFlagsCloth(G.time);
    updateDust(dt);
  }
  updatePreview();
  updateCamera(dt);
  updateDebug(dt);
  if (G.mode !== 'title') updateHUD();
  if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) toastEl.style.opacity = 0; }
  renderer.render(scene, camera);
}

applyQuality();
await initPhysics();
loadStage(0);
document.getElementById('loading').remove();
showTitle();
requestAnimationFrame(frame);

// 자동화 검증용 훅(게임 플레이에는 영향 없음)
window.__siege = { G, CONFIG, get physics() { return physics; }, get flags() { return flags; }, fire, startGame, beginStage, aimDir, releasePoint, launchSpeed };
