// 반응로 사수 — 3D 탑다운 슈터 첫 플레이어블 빌드
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CONFIG as C, WAVES, QUALITY } from './config.js';
import { buildWorld, CRATES, REACTOR, GATES } from './world.js';
import { buildPlayer, chargerGeometry, sniperGeometry, splitterGeometry, buildBoss } from './models.js';
import { StreakLayer, LaneLayer, RingLayer, SparkSystem, DebrisSystem, makeFlashMaterial } from './fx.js';
import { Sfx } from './audio.js';

// ───────────────────────── 파라미터 / 시드 ─────────────────────────
const params = new URLSearchParams(location.search);
const isTouch = matchMedia('(pointer: coarse)').matches;
const qualityName = params.get('quality') || (isTouch ? 'low' : 'high');
const Q = QUALITY[qualityName] || QUALITY.high;
const urlSeed = params.has('seed') ? (parseInt(params.get('seed'), 10) | 0) : null;

function mulberry32(a) {
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
let seed = 1, rng = mulberry32(1), fxRng = mulberry32(2);
const rand = (a, b) => a + (b - a) * rng();
const frand = (a, b) => a + (b - a) * fxRng();
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
function lerpAngle(a, b, t) { let d = ((b - a + Math.PI) % (Math.PI * 2)); if (d < 0) d += Math.PI * 2; return a + (d - Math.PI) * t; }

// ───────────────────────── 렌더러 / 씬 ─────────────────────────
const canvas = document.getElementById('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
const PR = Math.min(window.devicePixelRatio || 1, Q.maxPixelRatio);
renderer.setPixelRatio(PR);
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x04060a);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.2;

const camera = new THREE.PerspectiveCamera(C.camera.baseFov, innerWidth / innerHeight, 0.5, 900);
const PITCH = THREE.MathUtils.degToRad(C.camera.pitchDeg);
const CAM_BACK = C.camera.height / Math.tan(PITCH);
const CAM_DIST = C.camera.height / Math.sin(PITCH);

const rt = new THREE.WebGLRenderTarget(innerWidth * PR, innerHeight * PR, { type: THREE.HalfFloatType, samples: Q.msaa });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), C.bloom.strength, C.bloom.radius, C.bloom.threshold);
bloomPass.enabled = Q.bloom;
composer.addPass(bloomPass);
composer.addPass(new OutputPass());
composer.setPixelRatio(PR);
composer.setSize(innerWidth, innerHeight);

// ───────────────────────── 색 ─────────────────────────
const COL = {
  pShot: new THREE.Color(C.colors.playerShot),
  eShot: new THREE.Color(C.colors.enemyShot),
  tele: new THREE.Color(C.colors.telegraph),
  white: new THREE.Color(1, 1, 1),
  hot: new THREE.Color(1.0, 0.55, 0.2),
  violet: new THREE.Color('#c45cff'),
  glow: {},
};
for (const k of Object.keys(C.enemies)) COL.glow[k] = new THREE.Color(C.enemies[k].glow);

// ───────────────────────── 월드 / 모델 / FX ─────────────────────────
const world = buildWorld(scene, Q, 7);
const pm = buildPlayer(COL.pShot);
scene.add(pm.root);

const ENEMY_CAP = 90;
const enemyHull = makeFlashMaterial({ color: 0x4a5059, metalness: 0.55, roughness: 0.42 }, { mode: 'attr', gain: 2.5 });
const enemyMeshes = {};
{
  const base = { charger: chargerGeometry(), sniper: sniperGeometry(), splitter: splitterGeometry() };
  for (const type of ['charger', 'mini', 'sniper', 'splitter']) {
    const geo = (type === 'mini' ? base.charger : base[type]).clone();
    const fl = new THREE.InstancedBufferAttribute(new Float32Array(ENEMY_CAP), 1);
    fl.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aFlash', fl);
    const glow = new THREE.MeshBasicMaterial({ color: COL.glow[type].clone().multiplyScalar(C.hdr.droneGlow) });
    const m = new THREE.InstancedMesh(geo, [enemyHull, glow], ENEMY_CAP);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.count = 0; m.frustumCulled = false; m.castShadow = true;
    scene.add(m);
    enemyMeshes[type] = m;
  }
}
const bossModel = buildBoss();
bossModel.group.visible = false;
scene.add(bossModel.group);

const pLayer = new StreakLayer(300, 21);
const eLayer = new StreakLayer(300, 23);
const sparks = new SparkSystem(1400);
const debris = new DebrisSystem(220);
const lanes = new LaneLayer(48);
const rings = new RingLayer(200);
scene.add(pLayer.mesh, eLayer.mesh, sparks.layer.mesh, lanes.mesh, rings.mesh, ...debris.meshes);

const muzzleLight = new THREE.PointLight(COL.pShot, 0, 7, 2);
const explLight = new THREE.PointLight(0xff8a3a, 0, 14, 2);
scene.add(muzzleLight, explLight);

const sfx = new Sfx();

// ───────────────────────── 상태 ─────────────────────────
const game = {};
const player = {};
const stats = {};
const enemies = [], enemyFree = [];
const pBullets = [], pFree = [];
const eBullets = [], eFree = [];
const timers = [];
const boss = { active: false, dying: false, state: 'off' };
let nextId = 1;
const debug = { overlay: params.has('debug'), collision: false, fpsAcc: 0, fpsN: 0, fps: 0, lastText: 0 };

function freshGame() {
  Object.assign(game, {
    mode: game.mode || 'title', phase: 'wave', wave: 0, time: 0, score: 0, kills: 0, shots: 0, hitShots: 0,
    queue: [], waveDef: null, spawnT: 0, restT: 0, introT: 0, endT: 0, endWin: false,
    hitstop: 0, lastHitstopAt: -1, slowmo: 0, trauma: 0, simTime: 0, visTime: game.visTime || 0, bannerT: 0,
    god: false, stress: false, tension: 0,
  });
  Object.assign(player, {
    x: 0, z: 6.5, vx: 0, vz: 0, hp: C.player.maxHp, aimX: 0, aimZ: -1, fireCd: 0, dashCd: 0, dashT: 0,
    dashDx: 0, dashDz: 1, invuln: 0, dashBuf: 0, recoil: 0, legYaw: Math.PI, alive: true, aimPx: 0, aimPz: 0, aimDist: 0,
  });
  Object.assign(stats, { speedMul: 1, fireMul: 1, pierce: 0, streams: 1, dashCooldown: C.player.dashCooldown, picks: {} });
}
freshGame();

// ───────────────────────── 충돌 ─────────────────────────
const A = C.arena;
const _n = { x: 0, z: 0 };
function resolveCircle(o, r, bounds = true) {
  let hit = false; let nx = 0, nz = 0;
  for (let i = 0; i < CRATES.length; i++) {
    const c = CRATES[i];
    const cx = clamp(o.x, c.x - c.hx, c.x + c.hx), cz = clamp(o.z, c.z - c.hz, c.z + c.hz);
    const dx = o.x - cx, dz = o.z - cz, d2 = dx * dx + dz * dz;
    if (d2 < r * r) {
      if (d2 > 1e-10) {
        const d = Math.sqrt(d2), push = r - d;
        o.x += dx / d * push; o.z += dz / d * push; nx += dx / d; nz += dz / d;
      } else {
        const px = c.hx - Math.abs(o.x - c.x) + r, pz = c.hz - Math.abs(o.z - c.z) + r;
        if (px < pz) { const s = Math.sign(o.x - c.x) || 1; o.x += s * px; nx += s; }
        else { const s = Math.sign(o.z - c.z) || 1; o.z += s * pz; nz += s; }
      }
      hit = true;
    }
  }
  {
    const dx = o.x - REACTOR.x, dz = o.z - REACTOR.z, rr = REACTOR.r + r, d2 = dx * dx + dz * dz;
    if (d2 < rr * rr) {
      const d = Math.sqrt(d2) || 1e-4;
      o.x = REACTOR.x + dx / d * rr; o.z = REACTOR.z + dz / d * rr; nx += dx / d; nz += dz / d; hit = true;
    }
  }
  if (bounds) {
    const lim = A.inner - r;
    if (o.x > lim) { o.x = lim; nx -= 1; hit = true; } else if (o.x < -lim) { o.x = -lim; nx += 1; hit = true; }
    if (o.z > lim) { o.z = lim; nz -= 1; hit = true; } else if (o.z < -lim) { o.z = -lim; nz += 1; hit = true; }
  }
  const l = Math.hypot(nx, nz) || 1; _n.x = nx / l; _n.z = nz / l;
  return hit;
}
function pointBlocked(x, z) {
  for (let i = 0; i < CRATES.length; i++) {
    const c = CRATES[i];
    if (Math.abs(x - c.x) < c.hx && Math.abs(z - c.z) < c.hz) return true;
  }
  const dx = x - REACTOR.x, dz = z - REACTOR.z;
  return dx * dx + dz * dz < REACTOR.r * REACTOR.r;
}
function outOfArena(x, z, m = 0.3) { return Math.abs(x) > A.inner + m || Math.abs(z) > A.inner + m; }
// 장애물까지의 광선 거리(엄폐물/반응로/벽). inflate = 이동체 반경
function rayDist(ox, oz, dx, dz, maxD, inflate = 0) {
  let t = maxD;
  const ix = 1 / (dx || 1e-9), iz = 1 / (dz || 1e-9);
  for (let i = 0; i < CRATES.length; i++) {
    const c = CRATES[i];
    const t1 = (c.x - c.hx - inflate - ox) * ix, t2 = (c.x + c.hx + inflate - ox) * ix;
    const t3 = (c.z - c.hz - inflate - oz) * iz, t4 = (c.z + c.hz + inflate - oz) * iz;
    const tn = Math.max(Math.min(t1, t2), Math.min(t3, t4));
    const tf = Math.min(Math.max(t1, t2), Math.max(t3, t4));
    if (tf >= 0 && tn <= tf) { const th = Math.max(tn, 0); if (th < t) t = th; }
  }
  {
    const R = REACTOR.r + inflate;
    const fx = ox - REACTOR.x, fz = oz - REACTOR.z;
    const b = fx * dx + fz * dz, cc = fx * fx + fz * fz - R * R;
    const disc = b * b - cc;
    if (disc >= 0) { const th = -b - Math.sqrt(disc); if (th >= 0 && th < t) t = th; else if (cc < 0) t = 0; }
  }
  const lim = A.inner - inflate;
  if (dx > 1e-6) t = Math.min(t, (lim - ox) / dx); else if (dx < -1e-6) t = Math.min(t, (-lim - ox) / dx);
  if (dz > 1e-6) t = Math.min(t, (lim - oz) / dz); else if (dz < -1e-6) t = Math.min(t, (-lim - oz) / dz);
  return Math.max(0, t);
}
function hasLOS(x0, z0, x1, z1) {
  const dx = x1 - x0, dz = z1 - z0, d = Math.hypot(dx, dz) || 1e-4;
  return rayDist(x0, z0, dx / d, dz / d, d) >= d - 0.4;
}
function segCircle(x0, z0, x1, z1, cx, cz, r) {
  const dx = x1 - x0, dz = z1 - z0, l2 = dx * dx + dz * dz;
  let t = l2 > 0 ? ((cx - x0) * dx + (cz - z0) * dz) / l2 : 0;
  t = clamp(t, 0, 1);
  const px = x0 + dx * t - cx, pz = z0 + dz * t - cz;
  return px * px + pz * pz <= r * r;
}

// ───────────────────────── 길찾기 플로 필드 ─────────────────────────
// 0.5m 격자에서 플레이어로부터 BFS 거리장을 0.15초마다 갱신. 직선 경로가 엄폐물에 막힌 적만 거리장 경사를 따른다.
const FF_RES = 0.5, FF_MIN = -A.inner, FF_N = Math.ceil((A.inner * 2) / FF_RES);
const ffBlocked = new Uint8Array(FF_N * FF_N), ffDist = new Int32Array(FF_N * FF_N), ffQueue = new Int32Array(FF_N * FF_N);
{
  const inf = 0.3;
  for (let j = 0; j < FF_N; j++) for (let i = 0; i < FF_N; i++) {
    const x = FF_MIN + (i + 0.5) * FF_RES, z = FF_MIN + (j + 0.5) * FF_RES;
    let b = Math.abs(x) > A.inner - 0.35 || Math.abs(z) > A.inner - 0.35 || Math.hypot(x - REACTOR.x, z - REACTOR.z) < REACTOR.r + inf;
    for (const c of CRATES) if (Math.abs(x - c.x) < c.hx + inf && Math.abs(z - c.z) < c.hz + inf) b = true;
    ffBlocked[j * FF_N + i] = b ? 1 : 0;
  }
}
let ffTimer = 0;
const _fd = { x: 0, z: 0 };
function ffCell(x, z) {
  const i = clamp(Math.floor((x - FF_MIN) / FF_RES), 0, FF_N - 1), j = clamp(Math.floor((z - FF_MIN) / FF_RES), 0, FF_N - 1);
  return j * FF_N + i;
}
function updateFlowField() {
  ffDist.fill(0x3fffffff);
  let start = ffCell(player.x, player.z);
  if (ffBlocked[start]) {
    const si = start % FF_N, sj = (start / FF_N) | 0;
    let found = -1;
    for (let r = 1; r <= 3 && found < 0; r++) for (let dj = -r; dj <= r && found < 0; dj++) for (let di = -r; di <= r; di++) {
      const i = si + di, j = sj + dj;
      if (i < 0 || j < 0 || i >= FF_N || j >= FF_N) continue;
      if (!ffBlocked[j * FF_N + i]) { found = j * FF_N + i; break; }
    }
    if (found >= 0) start = found;
  }
  let head = 0, tail = 0;
  ffDist[start] = 0; ffQueue[tail++] = start;
  while (head < tail) {
    const c = ffQueue[head++], ci = c % FF_N, nd = ffDist[c] + 1;
    if (ci > 0 && !ffBlocked[c - 1] && ffDist[c - 1] > nd) { ffDist[c - 1] = nd; ffQueue[tail++] = c - 1; }
    if (ci < FF_N - 1 && !ffBlocked[c + 1] && ffDist[c + 1] > nd) { ffDist[c + 1] = nd; ffQueue[tail++] = c + 1; }
    if (c >= FF_N && !ffBlocked[c - FF_N] && ffDist[c - FF_N] > nd) { ffDist[c - FF_N] = nd; ffQueue[tail++] = c - FF_N; }
    if (c < FF_N * (FF_N - 1) && !ffBlocked[c + FF_N] && ffDist[c + FF_N] > nd) { ffDist[c + FF_N] = nd; ffQueue[tail++] = c + FF_N; }
  }
}
function ffDir(x, z) {
  const c = ffCell(x, z), ci = c % FF_N, cj = (c / FF_N) | 0;
  let best = ffBlocked[c] ? 0x3fffffff : ffDist[c], bi = -1, bj = -1;
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
    if (!di && !dj) continue;
    const i = ci + di, j = cj + dj;
    if (i < 0 || j < 0 || i >= FF_N || j >= FF_N) continue;
    const n = j * FF_N + i;
    if (ffBlocked[n]) continue;
    if (di && dj && (ffBlocked[cj * FF_N + i] || ffBlocked[j * FF_N + ci])) continue;
    const v = ffDist[n] + (di && dj ? 0.4 : 0);
    if (v < best) { best = v; bi = i; bj = j; }
  }
  if (bi < 0) return false;
  const tx = FF_MIN + (bi + 0.5) * FF_RES - x, tz = FF_MIN + (bj + 0.5) * FF_RES - z, l = Math.hypot(tx, tz) || 1;
  _fd.x = tx / l; _fd.z = tz / l;
  return true;
}
// 플레이어 쪽으로 갈 방향: 직선이 트여 있으면 직선, 막혀 있으면 플로 필드
function seekDir(e, ux, uz, d) {
  if (rayDist(e.x, e.z, ux, uz, d, e.r * 0.8) >= d - 0.3) { _fd.x = ux; _fd.z = uz; return true; }
  if (ffDir(e.x, e.z)) return false;
  _fd.x = ux; _fd.z = uz; return true;
}

// ───────────────────────── FX 헬퍼 ─────────────────────────
function addTrauma(v) { game.trauma = Math.min(1, game.trauma + v); }
function hitstop() {
  if (game.simTime - game.lastHitstopAt < C.feel.hitstopMinGap) return;
  game.lastHitstopAt = game.simTime;
  game.hitstop = Math.max(game.hitstop, C.feel.hitstop);
}
function explode(x, y, z, color, size = 1) {
  const n = Math.round(16 * size);
  for (let i = 0; i < n; i++) {
    const a = frand(0, Math.PI * 2), up = frand(0.1, 0.9), sp = frand(4, 11) * Math.sqrt(size);
    const h = Math.sqrt(1 - up * up);
    sparks.emit(x, y, z, Math.cos(a) * h * sp, up * sp, Math.sin(a) * h * sp, frand(0.25, 0.6), frand(0.05, 0.09) * Math.sqrt(size), i % 3 ? COL.hot : color, 4, 3.2, 12, 0.035);
  }
  sparks.emit(x, y, z, 0, 0, 0, 0.14, 1.0 * size, color, 2.2, 0, 0, 0);
  sparks.emit(x, y, z, 0, 0, 0, 0.08, 0.6 * size, COL.white, 2.5, 0, 0, 0);
  const nd = Math.round(5 * size);
  for (let i = 0; i < nd; i++) {
    const a = frand(0, Math.PI * 2), sp = frand(2, 6) * Math.sqrt(size);
    debris.emit(x, y, z, Math.cos(a) * sp, frand(3, 8), Math.sin(a) * sp, frand(0.12, 0.24) * Math.sqrt(size), frand(1.2, 2.2), fxRng);
  }
  rings.spawn(x, 0.06, z, 0.3, 2.4 * size, 0.38, color, 2.0, 0.16, 0.25);
  explLight.position.set(x, 1.6, z);
  explLight.color.copy(color).lerp(COL.hot, 0.5);
  explLight.intensity = Math.max(explLight.intensity, 30 * size);
}
function hitSparks(x, z, dx, dz, color, n = 4) {
  for (let i = 0; i < n; i++) {
    const a = Math.atan2(-dx, -dz) + frand(-1.1, 1.1), sp = frand(3, 8);
    sparks.emit(x, 1.0, z, Math.sin(a) * sp, frand(0.5, 3), Math.cos(a) * sp, frand(0.12, 0.28), 0.045, color, 3.5, 4, 6, 0.03);
  }
}
const vignette = document.getElementById('vignette');
let vignetteV = 0;

// ───────────────────────── 탄 ─────────────────────────
function spawnPBullet(x, z, dx, dz) {
  if (pBullets.length >= 300) return;
  const b = pFree.pop() || { hits: [] };
  b.x = x; b.z = z; b.dx = dx; b.dz = dz; b.life = C.player.bulletLife; b.trav = 0; b.pierce = stats.pierce; b.hits.length = 0; b.hitAny = false;
  pBullets.push(b);
}
function spawnEBullet(x, z, vx, vz, big = false) {
  if (eBullets.length >= 300) return;
  const b = eFree.pop() || {};
  const sp = Math.hypot(vx, vz) || 1;
  b.x = x; b.z = z; b.vx = vx; b.vz = vz; b.dx = vx / sp; b.dz = vz / sp; b.life = C.enemyBullet.life; b.big = big;
  eBullets.push(b);
}
function removeAt(arr, i, free) { free.push(arr[i]); arr[i] = arr[arr.length - 1]; arr.pop(); }

// ───────────────────────── 적 ─────────────────────────
function spawnEnemy(type, x, z, opts) {
  const def = C.enemies[type];
  const e = enemyFree.pop() || {};
  e.id = nextId++; e.type = type; e.x = x; e.z = z; e.y = 1.0; e.vx = 0; e.vz = 0; e.kx = 0; e.kz = 0;
  e.hp = def.hp; e.r = def.radius; e.speed = def.speed; e.scale = def.scale; e.flash = 0; e.spawnT = 0;
  e.entering = false; e.enx = 0; e.enz = 0; e.yaw = 0; e.side = rng() < 0.5 ? -1 : 1; e.sideT = rand(1.5, 3);
  e.state = 'move'; e.t = 0; e.cd = 0; e.aimDx = 0; e.aimDz = 1; e.stun = 0; e.bob = rng() * 6.28; e.dead = false;
  if (type === 'sniper') e.cd = rand(def.firstDelay[0], def.firstDelay[1]);
  if (opts) Object.assign(e, opts);
  enemies.push(e);
  return e;
}
function spawnAtGate(type, g) {
  const G = GATES[g];
  const lat = rand(-1.4, 1.4), out = A.spawnRadius + rand(0, 1.8);
  const x = G.nx * out + (-G.nz) * lat, z = G.nz * out + G.nx * lat;
  const e = spawnEnemy(type, x, z, { entering: true, enx: -G.nx, enz: -G.nz });
  e.yaw = Math.atan2(-G.nx, -G.nz);
  world.gateLamps[g].flash = 1.2;
  return e;
}
const _v3 = new THREE.Vector3();
function pickGate() {
  let best = 0, bestS = -1e9;
  for (let g = 0; g < 4; g++) {
    const G = GATES[g];
    const gx = G.nx * 19, gz = G.nz * 19;
    _v3.set(gx, 1, gz).project(camera);
    const off = Math.abs(_v3.x) > 1.05 || Math.abs(_v3.y) > 1.05 || _v3.z > 1;
    const s = (off ? 100 : 0) + Math.hypot(gx - player.x, gz - player.z) + rng() * 10;
    if (s > bestS) { bestS = s; best = g; }
  }
  return best;
}
function killEnemy(e, byPlayer) {
  if (e.dead) return;
  e.dead = true;
  const def = C.enemies[e.type];
  if (byPlayer) { game.score += def.score; game.kills++; hitstop(); }
  const size = e.type === 'splitter' ? 1.3 : e.type === 'mini' ? 0.7 : 1;
  explode(e.x, 1.0, e.z, COL.glow[e.type], size);
  addTrauma(C.feel.shakeKill);
  sfx.kill(e.type === 'splitter');
  if (e.type === 'splitter') {
    const fx = Math.sin(e.yaw), fz = Math.cos(e.yaw);
    for (const s of [-1, 1]) {
      const px = fz * s, pz = -fx * s;
      const m = spawnEnemy('mini', e.x + px * 0.55, e.z + pz * 0.55, { stun: def.splitStun, kx: px * 6, kz: pz * 6 });
      m.yaw = e.yaw;
      resolveCircle(m, m.r);
    }
  }
}
function hitEnemy(e, b) {
  e.hp -= 1;
  e.flash = C.feel.hitFlash;
  e.kx += b.dx * C.feel.knockback; e.kz += b.dz * C.feel.knockback;
  if (!b.hitAny) { b.hitAny = true; game.hitShots++; }
  hitSparks(b.x, b.z, b.dx, b.dz, COL.pShot, 4);
  sfx.hit();
  if (e.hp <= 0) killEnemy(e, true);
}

function updateEnemies(dt) {
  const n = enemies.length;
  // 분리(겹침 해소)
  for (let i = 0; i < n; i++) {
    const a = enemies[i];
    if (a.dead) continue;
    for (let j = i + 1; j < n; j++) {
      const b = enemies[j];
      if (b.dead) continue;
      const dx = b.x - a.x, dz = b.z - a.z, rr = a.r + b.r + 0.12, d2 = dx * dx + dz * dz;
      if (d2 < rr * rr && d2 > 1e-8) {
        const d = Math.sqrt(d2), push = (rr - d) * 0.5, ux = dx / d, uz = dz / d;
        a.x -= ux * push; a.z -= uz * push; b.x += ux * push; b.z += uz * push;
      }
    }
  }
  const S = C.enemies.sniper;
  const kdecay = Math.exp(-10 * dt);
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (e.dead) continue;
    e.flash = Math.max(0, e.flash - dt);
    e.spawnT += dt; e.bob += dt * 3;
    e.kx *= kdecay; e.kz *= kdecay;
    const dx = player.x - e.x, dz = player.z - e.z, d = Math.hypot(dx, dz) || 1e-4, ux = dx / d, uz = dz / d;
    if (e.entering) {
      const sp = Math.max(e.speed, 4);
      e.vx = e.enx * sp; e.vz = e.enz * sp;
      e.x += (e.vx + e.kx) * dt; e.z += (e.vz + e.kz) * dt;
      const outward = -(e.x * e.enx + e.z * e.enz);
      if (outward < A.inner - e.r - 0.3) e.entering = false;
      e.yaw = Math.atan2(e.vx, e.vz);
      continue;
    }
    let tvx = 0, tvz = 0;
    if (e.stun > 0) {
      e.stun -= dt;
    } else if (e.type === 'sniper') {
      if (e.state === 'move') {
        if (seekDir(e, ux, uz, d)) {
          const radial = clamp((d - S.keepDist) / 2, -1, 1);
          const st = e.side * e.speed * 0.55;
          tvx = ux * radial * e.speed - uz * st; tvz = uz * radial * e.speed + ux * st;
        } else { // 시야가 막히면 돌아서 접근
          tvx = _fd.x * e.speed; tvz = _fd.z * e.speed;
        }
        e.sideT -= dt; if (e.sideT <= 0) { e.side *= -1; e.sideT = rand(1.5, 3); }
        e.cd -= dt;
        if (e.cd <= 0 && player.alive && d < 22 && Math.abs(e.x) < A.inner - 0.6 && Math.abs(e.z) < A.inner - 0.6
            && hasLOS(e.x, e.z, player.x, player.z)) {
          e.state = 'aim'; e.t = 0; e.aimDx = ux; e.aimDz = uz; e.locked = false;
          sfx.sniperAim();
        }
      } else {
        e.t += dt;
        if (e.t < S.aimTime - S.lockTime) { e.aimDx = ux; e.aimDz = uz; }
        else if (!e.locked) { e.locked = true; }
        if (e.t >= S.aimTime) {
          const mx = e.x + e.aimDx * 1.22, mz = e.z + e.aimDz * 1.22;
          spawnEBullet(mx, mz, e.aimDx * S.shotSpeed, e.aimDz * S.shotSpeed);
          hitSparks(mx, mz, -e.aimDx, -e.aimDz, COL.eShot, 5);
          e.kx -= e.aimDx * 2.5; e.kz -= e.aimDz * 2.5;
          e.state = 'move'; e.cd = rand(S.cooldown[0], S.cooldown[1]);
          sfx.sniperShot();
        }
      }
    } else {
      seekDir(e, ux, uz, d);
      tvx = _fd.x * e.speed; tvz = _fd.z * e.speed;
    }
    const steer = 1 - Math.exp(-(e.type === 'sniper' ? 6 : 9) * dt);
    e.vx += (tvx - e.vx) * steer; e.vz += (tvz - e.vz) * steer;
    e.x += (e.vx + e.kx) * dt; e.z += (e.vz + e.kz) * dt;
    if (resolveCircle(e, e.r)) {
      // 엄폐물에 막히면 옆으로 미끄러지며 돌아간다
      const tx = -_n.z * e.side, tz = _n.x * e.side;
      e.x += tx * e.speed * 0.35 * dt; e.z += tz * e.speed * 0.35 * dt;
    }
    const targetYaw = e.type === 'sniper' ? Math.atan2(e.state === 'aim' ? e.aimDx : ux, e.state === 'aim' ? e.aimDz : uz)
      : (Math.hypot(e.vx, e.vz) > 0.3 ? Math.atan2(e.vx, e.vz) : e.yaw);
    e.yaw = lerpAngle(e.yaw, targetYaw, 1 - Math.exp(-12 * dt));
    // 접촉 피해
    if (player.alive) {
      const rr = e.r + C.player.radius;
      if (d < rr && player.dashT <= 0) {
        if (damagePlayer(e.x, e.z)) {
          if (e.type === 'charger' || e.type === 'mini') killEnemy(e, false);
          else { e.kx -= ux * 9; e.kz -= uz * 9; }
        } else {
          const push = rr - d; e.x -= ux * push; e.z -= uz * push;
        }
      }
    }
  }
}

// ───────────────────────── 보스 ─────────────────────────
const PATTERNS = ['ring', 'charge', 'summon'];
function spawnBoss() {
  // 플레이어와 시야가 트이고 9~13m 떨어진 지점에 강하 → 반응로 뒤에 숨어 등장하지 않게
  let best = [0, -12], bs = -1e9;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    for (const r of [9, 13]) {
      const x = Math.sin(a) * r, z = Math.cos(a) * r;
      const probe = { x, z };
      if (resolveCircle(probe, C.boss.radius + 0.2)) continue;
      const d = Math.hypot(x - player.x, z - player.z);
      const s = (hasLOS(player.x, player.z, x, z) ? 100 : 0) - Math.abs(d - 11) * 3 - (z > player.z + 2 ? 20 : 0) + rng();
      if (s > bs) { bs = s; best = [x, z]; }
    }
  }
  Object.assign(boss, {
    active: true, dying: false, x: best[0], z: best[1], y: 14, hp: C.boss.hp, max: C.boss.hp, state: 'enter', t: 0,
    pi: 0, phase2: false, flash: 0, vx: 0, vz: 0, cdx: 0, cdz: 1, chargeLen: 0, travel: 0, chargesLeft: 0,
    volleys: 0, volleyT: 0, ringOff: 0, spin: 0, teleDur: 0, open: 0,
  });
  bossModel.group.visible = true;
}
function bossP() { return boss.phase2 ? C.boss.p2 : C.boss.p1; }
function bossToIdle() { boss.state = 'idle'; boss.t = 0; }
function bossStartCharge(tele) {
  boss.state = 'chargeTele'; boss.t = 0; boss.teleDur = tele;
  const dx = player.x - boss.x, dz = player.z - boss.z, d = Math.hypot(dx, dz) || 1;
  boss.cdx = dx / d; boss.cdz = dz / d;
  boss.chargeLen = Math.max(0, rayDist(boss.x, boss.z, boss.cdx, boss.cdz, 40, C.boss.radius) - 0.05);
  sfx.bossTele();
}
function bossNextPattern() {
  const P = bossP();
  const p = PATTERNS[boss.pi++ % PATTERNS.length];
  boss.t = 0;
  if (p === 'ring') { boss.state = 'ringTele'; sfx.bossTele(); }
  else if (p === 'charge') { boss.chargesLeft = P.charges; bossStartCharge(P.chargeTele); }
  else { boss.state = 'summonTele'; sfx.summon(); for (const g of world.gateLamps) g.flash = P.summonTele + 0.6; }
}
function bossFireRing(P) {
  const N = P.ringCount;
  const off = boss.ringOff; boss.ringOff += Math.PI / N;
  for (let k = 0; k < N; k++) {
    const a = off + (k / N) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
    spawnEBullet(boss.x + s * 1.6, boss.z + c * 1.6, s * P.ringSpeed, c * P.ringSpeed, true);
  }
  rings.spawn(boss.x, 1.0, boss.z, 1.2, 3.2, 0.25, COL.eShot, 2.5, 0.2);
  sfx.bossRing();
}
function updateBoss(dt) {
  if (!boss.active) return;
  const B = C.boss, P = bossP();
  boss.flash = Math.max(0, boss.flash - dt);
  boss.t += dt;
  const dx = player.x - boss.x, dz = player.z - boss.z, d = Math.hypot(dx, dz) || 1e-4, ux = dx / d, uz = dz / d;
  boss.spin += dt * (boss.phase2 ? 2.0 : 0.9) * (boss.state === 'ringTele' ? 3.5 : 1);
  switch (boss.state) {
    case 'enter': {
      const k = Math.min(1, boss.t / 2.0);
      boss.y = 14 + (B.hover - 14) * (1 - Math.pow(1 - k, 3));
      if (k >= 1) {
        boss.y = B.hover; bossToIdle();
        addTrauma(0.4); sfx.bossSlam();
        rings.spawn(boss.x, 0.06, boss.z, 0.5, 8, 0.7, COL.tele, 2.5, 0.1, 0.2);
      }
      break;
    }
    case 'idle': {
      const want = d > 5 ? B.speed : 0;
      const k = Math.min(1, 4 * dt);
      boss.vx += (ux * want - boss.vx) * k; boss.vz += (uz * want - boss.vz) * k;
      boss.x += boss.vx * dt; boss.z += boss.vz * dt;
      resolveCircle(boss, B.radius);
      if (boss.t >= P.gap) bossNextPattern();
      break;
    }
    case 'ringTele':
      if (boss.t >= P.ringTele) { boss.state = 'ring'; boss.t = 0; boss.volleys = P.volleys; boss.volleyT = 0; }
      break;
    case 'ring':
      boss.volleyT -= dt;
      if (boss.volleyT <= 0) {
        if (boss.volleys > 0) { bossFireRing(P); boss.volleys--; boss.volleyT = P.volleyGap; }
        else bossToIdle();
      }
      break;
    case 'chargeTele':
      if (boss.t >= boss.teleDur) { boss.state = 'charge'; boss.t = 0; boss.travel = 0; sfx.dash(); }
      break;
    case 'charge': {
      const step = P.chargeSpeed * dt;
      boss.x += boss.cdx * step; boss.z += boss.cdz * step; boss.travel += step;
      const hit = resolveCircle(boss, B.radius);
      if (fxRng() < 0.8) sparks.emit(boss.x - boss.cdx * 1.2, 0.3, boss.z - boss.cdz * 1.2, frand(-2, 2), frand(1, 3), frand(-2, 2), 0.3, 0.08, COL.glow.charger, 3, 3, 6);
      if ((hit && boss.travel > 0.4) || boss.travel >= boss.chargeLen || boss.t > 2.2) {
        addTrauma(0.3); sfx.bossSlam();
        rings.spawn(boss.x, 0.06, boss.z, 0.6, 4.5, 0.45, COL.tele, 2.2, 0.14, 0.2);
        boss.chargesLeft--;
        if (boss.chargesLeft > 0) bossStartCharge(P.chargeTele * 0.75);
        else bossToIdle();
      }
      break;
    }
    case 'summonTele':
      if (boss.t >= P.summonTele) {
        for (let i = 0; i < P.summonCount; i++) { if (enemies.length < C.flow.aliveCap) spawnAtGate('charger', pickGate()); }
        rings.spawn(boss.x, 0.06, boss.z, 1, 6, 0.5, COL.violet, 2, 0.12);
        bossToIdle();
      }
      break;
  }
  // 접촉
  if (player.alive && boss.state !== 'enter' && player.dashT <= 0) {
    const rr = B.radius + C.player.radius;
    if (d < rr) {
      if (damagePlayer(boss.x, boss.z)) { player.vx = ux * 16; player.vz = uz * 16; }
      player.x = boss.x + ux * rr; player.z = boss.z + uz * rr;
      resolveCircle(player, C.player.radius);
    }
  }
}
function bossExposed() { return boss.state === 'idle'; }
function hitBoss(b) {
  const exposed = bossExposed();
  boss.hp = Math.max(0, boss.hp - (exposed ? 1 : C.boss.armorMul));
  boss.flash = C.feel.hitFlash;
  if (!b.hitAny) { b.hitAny = true; game.hitShots++; }
  hitSparks(b.x, b.z, b.dx, b.dz, exposed ? COL.pShot : COL.white, exposed ? 4 : 2);
  sfx.hit();
  if (!boss.phase2 && boss.hp <= C.boss.hp * 0.5) {
    boss.phase2 = true;
    showBanner('과부하', '관제 코어의 패턴이 빨라진다', 2.0, true);
    rings.spawn(boss.x, 0.06, boss.z, 1, 12, 0.8, COL.tele, 3, 0.08, 0.2);
    addTrauma(0.35); sfx.alarm();
  }
  if (boss.hp <= 0) bossDie();
}
function bossDie() {
  boss.active = false; boss.dying = true;
  game.score += C.boss.score; game.kills++;
  game.slowmo = C.feel.bossSlowmoGame;
  addTrauma(0.8);
  explode(boss.x, 1.4, boss.z, COL.tele, 2.6);
  sfx.kill(true);
  for (let i = 0; i < 7; i++) {
    timers.push({ t: 0.08 + i * 0.09, fn: () => { explode(boss.x + frand(-1.5, 1.5), frand(0.6, 2.2), boss.z + frand(-1.5, 1.5), i % 2 ? COL.eShot : COL.tele, frand(1, 1.6)); sfx.kill(i % 2 === 0); } });
  }
  timers.push({ t: 0.75, fn: () => { boss.dying = false; bossModel.group.visible = false; explode(boss.x, 1.2, boss.z, COL.white, 3); addTrauma(0.6); } });
  // 남은 적과 적 탄 정리
  for (const e of enemies) if (!e.dead) killEnemy(e, false);
  for (const b of eBullets) sparks.emit(b.x, 1, b.z, 0, 0, 0, 0.2, 0.3, COL.eShot, 2, 0, 0);
  while (eBullets.length) eFree.push(eBullets.pop());
  game.phase = 'ending'; game.endT = 2.6; game.endWin = true;
  game.score += player.hp * 1000 + Math.max(0, Math.round((240 - game.time) * 20));
}

// ───────────────────────── 플레이어 ─────────────────────────
function damagePlayer() {
  if (!player.alive || player.invuln > 0 || player.dashT > 0 || game.phase === 'ending' || game.god) return false;
  player.hp -= 1;
  player.invuln = C.player.invulnOnHit;
  addTrauma(C.feel.shakeHurt);
  vignetteV = 1;
  sfx.hurt();
  hitSparks(player.x, player.z, 0, 0, COL.tele, 10);
  hpEl.classList.remove('hurt'); void hpEl.offsetWidth; hpEl.classList.add('hurt');
  if (player.hp <= 0) killPlayer();
  return true;
}
function killPlayer() {
  player.alive = false; player.hp = 0;
  explode(player.x, 1, player.z, COL.pShot, 2.2);
  explode(player.x, 1.2, player.z, COL.hot, 1.4);
  game.slowmo = 0.3;
  addTrauma(0.9);
  game.phase = 'ending'; game.endT = 2.0; game.endWin = false;
}
const ray = new THREE.Raycaster();
const aimPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.0);
const _ndc = new THREE.Vector2(), _hit = new THREE.Vector3();

function updateAim() {
  if (touch.aimMag > 0.2) {
    player.aimX = touch.aim.x / touch.aimMag; player.aimZ = touch.aim.y / touch.aimMag; player.aimDist = 0;
    return;
  }
  if (!input.mouseValid || touch.used) return;
  _ndc.set(input.mx / innerWidth * 2 - 1, -(input.my / innerHeight) * 2 + 1);
  ray.setFromCamera(_ndc, camera);
  if (ray.ray.intersectPlane(aimPlane, _hit)) {
    const dx = _hit.x - player.x, dz = _hit.z - player.z, l = Math.hypot(dx, dz);
    player.aimPx = _hit.x; player.aimPz = _hit.z; player.aimDist = l;
    if (l > 0.35) { player.aimX = dx / l; player.aimZ = dz / l; }
  }
}
function shoot() {
  const P = C.player;
  const yaw = Math.atan2(player.aimX, player.aimZ), c = Math.cos(yaw), s = Math.sin(yaw);
  const ml = pm.muzzleLocal;
  const mx = player.x + ml.x * c + ml.z * s, mz = player.z - ml.x * s + ml.z * c;
  let bdx = player.aimX, bdz = player.aimZ;
  if (player.aimDist > 2.4) {
    const dx = player.aimPx - mx, dz = player.aimPz - mz, l = Math.hypot(dx, dz);
    if (l > 0.5) { bdx = dx / l; bdz = dz / l; }
  }
  const base = Math.atan2(bdx, bdz);
  const n = stats.streams, gap = THREE.MathUtils.degToRad(P.streamGapDeg), spr = THREE.MathUtils.degToRad(P.spreadDeg);
  for (let k = 0; k < n; k++) {
    const a = base + (k - (n - 1) / 2) * gap + (rng() * 2 - 1) * spr;
    spawnPBullet(mx, mz, Math.sin(a), Math.cos(a));
  }
  game.shots += n;
  sparks.emit(mx, 1.0, mz, 0, 0, 0, 0.055, 0.42, COL.pShot, 2.6, 0, 0, 0);
  sparks.emit(mx + bdx * 0.25, 1.0, mz + bdz * 0.25, bdx * 9, 0, bdz * 9, 0.05, 0.12, COL.white, 3, 20, 0, 0.03);
  muzzleLight.position.set(mx, 1.3, mz); muzzleLight.intensity = 7;
  player.recoil = 1;
  sfx.shoot();
}
function updatePlayer(dt) {
  const P = C.player;
  if (!player.alive) { player.vx = player.vz = 0; return; }
  player.invuln = Math.max(0, player.invuln - dt);
  player.dashCd = Math.max(0, player.dashCd - dt);
  player.dashBuf = Math.max(0, player.dashBuf - dt);
  let ix = touch.move.x, iz = touch.move.y;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1;
  if (keys.has('KeyW') || keys.has('ArrowUp')) iz -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) iz += 1;
  const il = Math.hypot(ix, iz);
  if (il > 1) { ix /= il; iz /= il; }
  updateAim();
  const maxS = P.speed * stats.speedMul;
  if (player.dashBuf > 0 && player.dashCd <= 0 && player.dashT <= 0) {
    player.dashBuf = 0;
    let dx = ix, dz = iz;
    if (il < 0.2) { dx = player.aimX; dz = player.aimZ; }
    const l = Math.hypot(dx, dz) || 1;
    player.dashDx = dx / l; player.dashDz = dz / l;
    player.dashT = P.dashTime; player.dashCd = stats.dashCooldown;
    rings.spawn(player.x, 0.06, player.z, 0.4, 2.2, 0.3, COL.pShot, 1.6, 0.18);
    sfx.dash();
  }
  if (player.dashT > 0) {
    const sp = P.dashDist / P.dashTime;
    player.vx = player.dashDx * sp; player.vz = player.dashDz * sp;
    player.dashT -= dt;
    sparks.emit(player.x, 0.85, player.z, 0, 0, 0, 0.22, 0.6, COL.pShot, 0.9, 0, 0, 0);
    if (player.dashT <= 0) { player.vx = player.dashDx * maxS; player.vz = player.dashDz * maxS; }
  } else {
    const tx = ix * maxS, tz = iz * maxS;
    const rate = (il > 0.01 ? maxS / P.accelTime : maxS / P.decelTime) * dt;
    const dvx = tx - player.vx, dvz = tz - player.vz, dl = Math.hypot(dvx, dvz);
    if (dl <= rate) { player.vx = tx; player.vz = tz; } else { player.vx += dvx / dl * rate; player.vz += dvz / dl * rate; }
  }
  const steps = player.dashT > 0 ? 4 : 1;
  for (let s = 0; s < steps; s++) {
    player.x += player.vx * dt / steps; player.z += player.vz * dt / steps;
    resolveCircle(player, P.radius);
  }
  const firing = input.fire || touch.aimMag > 0.35;
  const interval = 1 / (P.fireRate * stats.fireMul);
  player.fireCd -= dt;
  if (firing) {
    let guard = 0;
    while (player.fireCd <= 0 && guard++ < 4) { shoot(); player.fireCd += interval; }
  } else if (player.fireCd < 0) player.fireCd = 0;
}

// ───────────────────────── 탄 갱신 ─────────────────────────
function updateBullets(dt) {
  const P = C.player;
  const sp = P.bulletSpeed;
  for (let i = pBullets.length - 1; i >= 0; i--) {
    const b = pBullets[i];
    b.life -= dt;
    const x0 = b.x, z0 = b.z, x1 = x0 + b.dx * sp * dt, z1 = z0 + b.dz * sp * dt;
    let dead = false;
    for (let j = 0; j < enemies.length && !dead; j++) {
      const e = enemies[j];
      if (e.dead || b.hits.includes(e.id)) continue;
      if (segCircle(x0, z0, x1, z1, e.x, e.z, e.r + P.bulletRadius)) {
        b.x = e.x - b.dx * e.r; b.z = e.z - b.dz * e.r;
        hitEnemy(e, b);
        if (b.pierce > 0) { b.pierce--; b.hits.push(e.id); } else dead = true;
      }
    }
    if (!dead && boss.active && segCircle(x0, z0, x1, z1, boss.x, boss.z, C.boss.radius + P.bulletRadius)) {
      b.x = boss.x - b.dx * C.boss.radius; b.z = boss.z - b.dz * C.boss.radius;
      hitBoss(b); dead = true;
    }
    if (!dead) {
      b.x = x1; b.z = z1; b.trav += sp * dt;
      const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
      if (pointBlocked(mx, mz) || pointBlocked(x1, z1) || outOfArena(x1, z1, 0.1)) {
        dead = true;
        hitSparks(x1, z1, b.dx, b.dz, COL.pShot, 2);
      } else if (b.life <= 0) dead = true;
    }
    if (dead) removeAt(pBullets, i, pFree);
  }
  const hr = C.player.radius - 0.07 + C.enemyBullet.radius; // 약간 관대한 피격 판정
  for (let i = eBullets.length - 1; i >= 0; i--) {
    const b = eBullets[i];
    b.life -= dt;
    const x1 = b.x + b.vx * dt, z1 = b.z + b.vz * dt;
    let dead = false;
    if (player.alive && segCircle(b.x, b.z, x1, z1, player.x, player.z, hr) && damagePlayer()) dead = true;
    if (!dead) {
      b.x = x1; b.z = z1;
      if (pointBlocked(x1, z1) || outOfArena(x1, z1, 0.1)) { dead = true; hitSparks(x1, z1, b.dx, b.dz, COL.eShot, 3); }
      else if (b.life <= 0) dead = true;
    }
    if (dead) removeAt(eBullets, i, eFree);
  }
}

// ───────────────────────── 웨이브 흐름 ─────────────────────────
const TYPE_NAME = { charger: '돌진', sniper: '저격', splitter: '분열' };
function buildQueue(W) {
  const q = [];
  for (const t of ['charger', 'sniper', 'splitter']) for (let i = 0; i < (W[t] || 0); i++) q.push(t);
  for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; }
  // 첫 묶음은 돌진 드론으로 시작해 리듬을 잡는다
  const firstC = q.indexOf('charger');
  if (firstC > 0) { [q[0], q[firstC]] = [q[firstC], q[0]]; }
  return q;
}
function startWave(i) {
  game.wave = i;
  const W = WAVES[i];
  if (W.boss) {
    game.phase = 'bossIntro'; game.introT = C.flow.bossIntro;
    showBanner('경고', '관제 코어 접근 중 — 패턴 사이 빈틈을 노려라', 2.6, true);
    sfx.alarm();
    return;
  }
  game.phase = 'wave'; game.waveDef = W; game.queue = buildQueue(W); game.spawnT = C.flow.waveStartDelay;
  const sub = ['charger', 'sniper', 'splitter'].filter((t) => W[t]).map((t) => `${TYPE_NAME[t]} ${W[t]}`).join(' · ');
  showBanner(`웨이브 ${i + 1}`, sub, 2.0);
  sfx.waveStart();
}
function aliveCount() { let n = 0; for (const e of enemies) if (!e.dead) n++; return n; }
function updateFlow(dt) {
  switch (game.phase) {
    case 'wave': {
      game.spawnT -= dt;
      if (game.spawnT <= 0 && game.queue.length) {
        if (aliveCount() < C.flow.aliveCap) {
          const g = pickGate();
          const k = Math.min(game.waveDef.burst, game.queue.length, C.flow.aliveCap - aliveCount());
          for (let i = 0; i < k; i++) spawnAtGate(game.queue.shift(), g);
          game.spawnT = game.waveDef.interval;
        } else game.spawnT = 0.3;
      }
      if (!game.queue.length && aliveCount() === 0) {
        const bonus = 300 * (game.wave + 1);
        game.score += bonus;
        game.phase = 'rest'; game.restT = C.flow.restTime;
        showBanner('웨이브 정리', `보너스 +${bonus}`, C.flow.restTime);
        sfx.waveClear();
      }
      break;
    }
    case 'rest':
      game.restT -= dt;
      bannerSub.textContent = `강화 선택까지 ${Math.max(1, Math.ceil(game.restT))}초`;
      game.bannerT = Math.max(game.bannerT, 0.3);
      if (game.restT <= 0) openUpgrade();
      break;
    case 'bossIntro':
      game.introT -= dt;
      if (game.introT <= 0) { spawnBoss(); game.phase = 'boss'; }
      break;
    case 'boss':
      break;
    case 'ending':
      game.endT -= dt;
      if (game.endT <= 0) showResults(game.endWin);
      break;
  }
}

// ───────────────────────── 강화 ─────────────────────────
const UPGRADES = [
  { id: 'rapid', ico: '≫', name: '연사 강화', desc: '연사 속도 +20%',
    diff: () => `${(C.player.fireRate * stats.fireMul).toFixed(1)} → ${(C.player.fireRate * stats.fireMul * 1.2).toFixed(1)} 발/초`,
    apply: () => { stats.fireMul *= 1.2; } },
  { id: 'speed', ico: '➤', name: '구동계 튜닝', desc: '이동 속도 +10%',
    diff: () => `${(C.player.speed * stats.speedMul).toFixed(1)} → ${(C.player.speed * stats.speedMul * 1.1).toFixed(1)} m/s`,
    apply: () => { stats.speedMul *= 1.1; } },
  { id: 'pierce', ico: '⇶', name: '관통탄', desc: '탄이 적을 1회 더 관통',
    diff: () => `관통 ${stats.pierce} → ${stats.pierce + 1}회`,
    apply: () => { stats.pierce += 1; } },
  { id: 'heal', ico: '✚', name: '긴급 수리', desc: '체력 2 회복',
    avail: () => player.hp < C.player.maxHp,
    diff: () => `체력 ${player.hp} → ${Math.min(C.player.maxHp, player.hp + 2)}`,
    apply: () => { player.hp = Math.min(C.player.maxHp, player.hp + 2); } },
  { id: 'dash', ico: '⟲', name: '대시 냉각', desc: '대시 재사용 -0.5초',
    avail: () => stats.dashCooldown > 0.75,
    diff: () => `${stats.dashCooldown.toFixed(1)} → ${Math.max(0.5, stats.dashCooldown - 0.5).toFixed(1)}초`,
    apply: () => { stats.dashCooldown = Math.max(0.5, stats.dashCooldown - 0.5); } },
  { id: 'twin', ico: '⋔', name: '분할 사격', desc: '탄 2갈래',
    avail: () => stats.streams < 4,
    diff: () => `${stats.streams} → ${stats.streams + 1}갈래`,
    apply: () => { stats.streams += 1; } },
];
let currentOptions = [];
const cardsEl = document.getElementById('cards');
function openUpgrade() {
  const pool = UPGRADES.filter((u) => !u.avail || u.avail());
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  currentOptions = pool.slice(0, 3);
  cardsEl.innerHTML = '';
  currentOptions.forEach((u, i) => {
    const b = document.createElement('button');
    b.className = 'card';
    const lv = stats.picks[u.id] || 0;
    const desc = u.id === 'twin' && stats.streams > 1 ? `탄 ${stats.streams + 1}갈래` : u.desc;
    b.innerHTML = `<span class="key">${i + 1}</span><div class="ico">${u.ico}</div><div class="nm">${u.name}</div><div class="ds">${desc}</div><div class="df">${u.diff()}</div><div class="lv">${lv ? `보유 ${lv}단계` : '신규'}</div>`;
    b.addEventListener('click', () => pickUpgrade(i));
    cardsEl.appendChild(b);
  });
  document.getElementById('up-sub').textContent = `웨이브 ${game.wave + 1} 정리 완료 · 다음: ${WAVES[game.wave + 1].boss ? '보스 — 관제 코어' : `웨이브 ${game.wave + 2}`}`;
  game.mode = 'upgrade';
  input.fire = false;
  game.bannerT = 0; banner.classList.remove('show');
  showScreen('upgrade');
}
function pickUpgrade(i) {
  if (game.mode !== 'upgrade' || !currentOptions[i]) return;
  const u = currentOptions[i];
  u.apply();
  stats.picks[u.id] = (stats.picks[u.id] || 0) + 1;
  sfx.upgrade();
  renderOwned();
  game.mode = 'play';
  showScreen(null);
  startWave(game.wave + 1);
}
const ownedEl = document.getElementById('upgrades-owned');
function renderOwned() {
  ownedEl.innerHTML = '';
  for (const u of UPGRADES) {
    const n = stats.picks[u.id];
    if (!n) continue;
    const s = document.createElement('span');
    s.textContent = `${u.name}${n > 1 ? ' ×' + n : ''}`;
    ownedEl.appendChild(s);
  }
}

// ───────────────────────── 화면 / HUD ─────────────────────────
const screens = {
  title: document.getElementById('screen-title'),
  upgrade: document.getElementById('screen-upgrade'),
  pause: document.getElementById('screen-pause'),
  result: document.getElementById('screen-result'),
};
const hudEl = document.getElementById('hud');
const hpEl = document.getElementById('hp');
const scoreEl = document.getElementById('score-v');
const waveEl = document.getElementById('wave');
const remainEl = document.getElementById('remain');
const bossBarEl = document.getElementById('bossbar');
const bossFillEl = document.getElementById('bossfill');
const bossNameEl = bossBarEl.querySelector('.name');
const dashEl = document.getElementById('dash');
const dashRing = document.getElementById('dashring');
const DASH_C = 2 * Math.PI * 27;
dashRing.setAttribute('stroke-dasharray', DASH_C.toFixed(2));
const banner = document.getElementById('banner');
const bannerBig = banner.querySelector('.big');
const bannerSub = banner.querySelector('.sub');
const crosshair = document.getElementById('crosshair');
const touchEl = document.getElementById('touch');
const btnDash = document.getElementById('btnDash');
const muteEl = document.getElementById('mute-ind');
const debugEl = document.getElementById('debug');
for (let i = 0; i < C.player.maxHp; i++) { const p = document.createElement('div'); p.className = 'pip'; hpEl.appendChild(p); }
if (isTouch) { document.body.classList.add('touch'); document.getElementById('controls-desktop').classList.add('hidden'); document.getElementById('controls-touch').classList.remove('hidden'); }

function showScreen(name) {
  for (const k in screens) screens[k].classList.toggle('hidden', k !== name);
  const playing = name === null && game.mode === 'play';
  hudEl.classList.toggle('hidden', game.mode === 'title' || game.mode === 'result');
  document.body.classList.toggle('playing', playing);
  crosshair.classList.toggle('hidden', !playing || isTouch);
  touchEl.classList.toggle('hidden', !(isTouch && playing));
}
function showBanner(big, sub, dur, warn = false) {
  bannerBig.textContent = big; bannerSub.textContent = sub;
  banner.classList.toggle('warn', warn);
  banner.classList.add('show');
  game.bannerT = dur;
}
const hudCache = {};
function setText(el, key, v) { if (hudCache[key] !== v) { hudCache[key] = v; el.textContent = v; } }
function updateHUD(realDt) {
  if (game.mode !== 'paused' && game.mode !== 'upgrade' && game.bannerT > 0) {
    game.bannerT -= realDt;
    if (game.bannerT <= 0) banner.classList.remove('show');
  }
  if (hudCache.hp !== player.hp) {
    hudCache.hp = player.hp;
    [...hpEl.children].forEach((p, i) => p.classList.toggle('off', i >= player.hp));
  }
  setText(scoreEl, 'score', game.score.toLocaleString('ko-KR'));
  const isBoss = WAVES[game.wave] && WAVES[game.wave].boss;
  setText(waveEl, 'wave', isBoss ? '최종 — 관제 코어' : `웨이브 ${game.wave + 1} / ${WAVES.length - 1}`);
  const remain = game.queue.length + aliveCount() + (boss.active ? 1 : 0);
  setText(remainEl, 'remain', game.phase === 'rest' ? '정리 완료' : `남은 적 ${remain}`);
  const showBoss = boss.active || game.phase === 'bossIntro' || boss.dying;
  if (hudCache.bossVis !== showBoss) { hudCache.bossVis = showBoss; bossBarEl.classList.toggle('hidden', !showBoss); }
  if (showBoss) {
    const lab = !boss.active ? '관제 코어' : bossExposed() ? '관제 코어 — 코어 노출! 지금 공격' : `관제 코어 — 장갑 닫힘 (피해 ${Math.round(C.boss.armorMul * 100)}%)`;
    setText(bossNameEl, 'bossName', lab);
    bossBarEl.classList.toggle('exposed', boss.active && bossExposed());
    const f = boss.active ? boss.hp / boss.max : (boss.dying ? 0 : 1);
    const w = (f * 100).toFixed(1) + '%';
    if (hudCache.bossW !== w) { hudCache.bossW = w; bossFillEl.style.width = w; }
  }
  const frac = stats.dashCooldown > 0 ? 1 - player.dashCd / stats.dashCooldown : 1;
  const off = (DASH_C * (1 - frac)).toFixed(1);
  if (hudCache.dash !== off) {
    hudCache.dash = off;
    dashRing.setAttribute('stroke-dashoffset', off);
    dashEl.classList.toggle('ready', player.dashCd <= 0);
    btnDash.classList.toggle('cool', player.dashCd > 0);
    btnDash.style.background = player.dashCd > 0 ? `conic-gradient(rgba(62,230,255,.45) ${frac * 360}deg, rgba(10,30,40,.55) 0)` : '';
  }
  if (game.mode === 'play') vignetteV = Math.max(0, vignetteV - realDt * 2.2);
  const vo = (vignetteV * 0.9 + (player.alive && player.hp === 1 ? 0.25 + 0.1 * Math.sin(game.visTime * 6) : 0)).toFixed(2);
  if (hudCache.vig !== vo) { hudCache.vig = vo; vignette.style.opacity = vo; }
}
function fmtTime(t) { const s = Math.floor(t); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
function showResults(win) {
  game.mode = 'result';
  input.fire = false;
  const t = document.getElementById('res-title');
  t.textContent = win ? '임무 성공' : '로봇 파괴됨';
  t.className = win ? 'win' : 'lose';
  document.getElementById('res-sub').textContent = win ? '관제 코어를 격파하고 반응로를 지켜냈다.' : '반응로 방어선이 무너졌다. 다시 출격하자.';
  document.getElementById('r-time').textContent = fmtTime(game.time);
  document.getElementById('r-kills').textContent = String(game.kills);
  document.getElementById('r-acc').textContent = game.shots ? `${Math.round(game.hitShots / game.shots * 100)}%` : '0%';
  const isBoss = WAVES[game.wave] && WAVES[game.wave].boss;
  document.getElementById('r-wave').textContent = isBoss ? '보스' : `${game.wave + 1}`;
  document.getElementById('r-score').textContent = game.score.toLocaleString('ko-KR');
  banner.classList.remove('show');
  showScreen('result');
  if (win) sfx.win(); else sfx.lose();
}

// ───────────────────────── 오프스크린 화살표 ─────────────────────────
const arrowCanvas = document.getElementById('arrows');
const actx = arrowCanvas.getContext('2d');
function sizeArrows() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  arrowCanvas.width = Math.round(innerWidth * dpr); arrowCanvas.height = Math.round(innerHeight * dpr);
  actx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
sizeArrows();
const ARROW_COL = { charger: '#ff4d6a', mini: '#ff8096', sniper: '#ff3344', splitter: '#c070ff', boss: '#ff2a3c' };
function drawArrow(x, z, type, aiming, isBoss) {
  _v3.set(x, 1, z).project(camera);
  let sx = _v3.x, sy = _v3.y;
  const behind = _v3.z > 1;
  if (!behind && Math.abs(sx) <= 1 && Math.abs(sy) <= 1) return;
  if (behind) { sx = -sx; sy = -sy; }
  const W = innerWidth, H = innerHeight, m = 30;
  const dx = sx * W / 2, dy = -sy * H / 2;
  const t = Math.min((W / 2 - m) / Math.max(Math.abs(dx), 1e-6), (H / 2 - m) / Math.max(Math.abs(dy), 1e-6));
  const ax = W / 2 + dx * t, ay = H / 2 + dy * t, ang = Math.atan2(dy, dx);
  const dist = Math.hypot(x - player.x, z - player.z);
  const pulse = aiming ? 0.6 + 0.4 * Math.sin(game.visTime * 30) : 1;
  const size = isBoss ? 22 : aiming ? 16 : 11;
  actx.save();
  actx.translate(ax, ay); actx.rotate(ang);
  actx.globalAlpha = clamp(1.25 - dist / 34, 0.45, 1) * pulse;
  actx.fillStyle = ARROW_COL[type];
  actx.shadowColor = ARROW_COL[type]; actx.shadowBlur = 10;
  actx.beginPath(); actx.moveTo(size, 0); actx.lineTo(-size * 0.7, size * 0.75); actx.lineTo(-size * 0.35, 0); actx.lineTo(-size * 0.7, -size * 0.75); actx.closePath(); actx.fill();
  actx.restore();
}
function drawArrows() {
  actx.clearRect(0, 0, innerWidth, innerHeight);
  if (game.mode !== 'play' && game.mode !== 'paused') return;
  for (const e of enemies) if (!e.dead) drawArrow(e.x, e.z, e.type, e.type === 'sniper' && e.state === 'aim', false);
  if (boss.active) drawArrow(boss.x, boss.z, 'boss', boss.state === 'chargeTele', true);
}

// ───────────────────────── 시각 갱신 ─────────────────────────
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
const camT = new THREE.Vector3(0, 0, 0);
function snapCamera() {
  camT.set(player.x + player.aimX * C.camera.lead, 0, player.z + player.aimZ * C.camera.lead);
}
function updateFov() {
  const aspect = innerWidth / innerHeight;
  camera.aspect = aspect;
  const hNeeded = 2 * Math.atan(C.camera.minHorizontalSpan / 2 / CAM_DIST);
  const vForH = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(hNeeded / 2) / aspect));
  camera.fov = Math.min(80, Math.max(C.camera.baseFov, vForH));
  camera.updateProjectionMatrix();
}
updateFov();

function renderVisuals(realDt, dt) {
  const frozen = game.mode === 'paused' || game.mode === 'upgrade';
  const visDt = frozen ? 0 : (game.mode === 'play' ? dt : realDt);
  game.visTime += visDt;
  const T = game.visTime;
  game.tension = boss.active && boss.phase2 ? 1 : 0;
  world.update(T, visDt, game.tension);
  lanes.material.uniforms.uTime.value = T;

  // 플레이어
  pm.root.position.set(player.x, player.dashT > 0 ? 0.08 : 0, player.z);
  const spd = Math.hypot(player.vx, player.vz);
  if (spd > 0.5) player.legYaw = lerpAngle(player.legYaw, Math.atan2(player.vx, player.vz), 1 - Math.exp(-14 * visDt));
  pm.lower.rotation.y = player.legYaw;
  pm.upper.rotation.y = Math.atan2(player.aimX, player.aimZ);
  player.recoil = Math.max(0, player.recoil - visDt * 14);
  pm.gun.position.z = pm.gunBaseZ - 0.1 * player.recoil;
  pm.root.visible = player.alive && !(player.invuln > 0 && Math.floor(player.invuln * 18) % 2 === 0) && game.mode !== 'title';

  // 적 인스턴스
  for (const k in enemyMeshes) enemyMeshes[k].count = 0;
  for (const e of enemies) {
    if (e.dead) continue;
    const mesh = enemyMeshes[e.type];
    const i = mesh.count++;
    const grow = Math.min(1, e.spawnT / 0.25);
    const sp = Math.hypot(e.vx, e.vz);
    _e.set(0.18 * Math.min(1, sp / 5), e.yaw, 0, 'YXZ');
    _q.setFromEuler(_e);
    _p.set(e.x, e.y + Math.sin(e.bob) * 0.08, e.z);
    _s.setScalar(e.scale * (0.4 + 0.6 * grow));
    _m4.compose(_p, _q, _s);
    mesh.setMatrixAt(i, _m4);
    mesh.geometry.attributes.aFlash.array[i] = e.flash > 0 ? 1 : 0;
  }
  for (const k in enemyMeshes) {
    const m = enemyMeshes[k];
    m.instanceMatrix.needsUpdate = true;
    m.geometry.attributes.aFlash.needsUpdate = true;
  }

  // 보스
  if (boss.active || boss.dying) {
    const g = bossModel.group;
    const shake = boss.state === 'chargeTele' ? 0.06 : 0;
    g.position.set(boss.x + (shake ? frand(-shake, shake) : 0), boss.y + Math.sin(T * 2) * 0.1, boss.z);
    bossModel.shell.rotation.y = boss.spin;
    g.rotation.y = boss.state === 'chargeTele' || boss.state === 'charge' ? Math.atan2(boss.cdx, boss.cdz) : g.rotation.y;
    let glow = boss.phase2 ? 2.6 : 1.8;
    if (boss.state === 'ringTele') glow += 2.5 * (boss.t / bossP().ringTele);
    if (boss.state === 'summonTele') glow += 2 * Math.abs(Math.sin(T * 14));
    bossModel.coreMat.color.copy(bossModel.coreColor).multiplyScalar(glow);
    // 빈틈(idle)에는 장갑판이 벌어져 코어가 드러난다
    const openT = boss.active && bossExposed() ? 1 : 0;
    boss.open = (boss.open || 0) + (openT - (boss.open || 0)) * (1 - Math.exp(-10 * visDt));
    for (const pl of bossModel.plates) { pl.plate.position.z = 1.2 + boss.open * 0.38; pl.light.position.z = 1.37 + boss.open * 0.38; }
    if (openT) glow += 1.2;
    const cs = (1 + 0.06 * Math.sin(T * (boss.phase2 ? 10 : 5))) * (1 + 0.12 * boss.open);
    bossModel.coreMesh.scale.setScalar(cs);
    bossModel.hullMat.userData.flash.value = boss.flash > 0 ? 1 : 0;
  }

  // 탄
  pLayer.begin();
  const pc = COL.pShot, pI = C.hdr.playerShot;
  for (const b of pBullets) {
    const tr = Math.min(b.trav, 1.3);
    pLayer.push(b.x, 1.0, b.z, -b.dx * tr, 0, -b.dz * tr, pc.r * pI, pc.g * pI, pc.b * pI, 0.12);
  }
  pLayer.end();
  eLayer.begin();
  const ec = COL.eShot, eI = C.hdr.enemyShot;
  for (const b of eBullets) {
    const tr = b.big ? 0.35 : 0.9;
    eLayer.push(b.x, 1.0, b.z, -b.dx * tr, 0, -b.dz * tr, ec.r * eI, ec.g * eI, ec.b * eI, b.big ? 0.27 : 0.22);
  }
  eLayer.end();

  // 예고선
  lanes.begin();
  const S = C.enemies.sniper, tc = COL.tele;
  for (const e of enemies) {
    if (e.dead || e.type !== 'sniper' || e.state !== 'aim') continue;
    const mx = e.x + e.aimDx * 1.22, mz = e.z + e.aimDz * 1.22;
    const len = rayDist(mx, mz, e.aimDx, e.aimDz, 45);
    lanes.push(mx, 1.0, mz, e.aimDx, e.aimDz, len, 0.55, e.t / S.aimTime, tc.r, tc.g, tc.b, C.hdr.telegraph);
  }
  if (boss.active && boss.state === 'chargeTele') {
    lanes.push(boss.x, 0.07, boss.z, boss.cdx, boss.cdz, boss.chargeLen + C.boss.radius, C.boss.radius * 2 + 0.3,
      boss.t / boss.teleDur, tc.r, tc.g, tc.b, 1.3);
  }
  lanes.end();

  // 링
  rings.update(visDt);
  rings.begin();
  rings.pushLive();
  if (player.alive && game.mode !== 'title') {
    rings.push(player.x, 0.05, player.z, 0.85, pc.r, pc.g, pc.b, player.dashCd <= 0 ? 0.7 : 0.3, 0.1, 0.0);
  }
  if (boss.active && boss.state === 'ringTele') {
    const k = boss.t / bossP().ringTele;
    rings.push(boss.x, 1.0, boss.z, 6 - 4.2 * k, ec.r, ec.g, ec.b, 1.0 + 2.5 * k, 0.07);
  }
  if (boss.active && boss.state === 'summonTele') {
    const k = (boss.t * 2) % 1;
    rings.push(boss.x, 0.06, boss.z, 1.5 + 4 * k, COL.violet.r, COL.violet.g, COL.violet.b, 2 * (1 - k), 0.1);
  }
  if (debug.collision) {
    for (const e of enemies) if (!e.dead) rings.push(e.x, 1.02, e.z, e.r, 0, 1, 0.5, 1.5, 0.08);
    rings.push(player.x, 1.02, player.z, C.player.radius, 0, 1, 0.5, 1.5, 0.08);
    rings.push(REACTOR.x, 0.1, REACTOR.z, REACTOR.r, 0, 1, 0.5, 1.5, 0.03);
    if (boss.active) rings.push(boss.x, 1.02, boss.z, C.boss.radius, 0, 1, 0.5, 1.5, 0.05);
  }
  rings.end();

  if (visDt > 0) { sparks.update(visDt); debris.update(visDt); }
  sparks.render();
  debris.render();
  muzzleLight.intensity *= Math.exp(-45 * (visDt || 0));
  explLight.intensity *= Math.exp(-9 * (visDt || 0));

  // 카메라
  if (game.mode === 'title') {
    const a = T * 0.07;
    camT.set(Math.sin(a) * 4, 0, Math.cos(a) * 4 - 2);
    camera.position.set(camT.x + Math.sin(a) * CAM_BACK, C.camera.height, camT.z + Math.cos(a) * CAM_BACK);
    camera.lookAt(camT);
  } else {
    const camDt = frozen ? 0 : realDt;
    const tx = player.x + player.aimX * C.camera.lead, tz = player.z + player.aimZ * C.camera.lead;
    const k = 1 - Math.exp(-C.camera.followRate * camDt);
    camT.x += (tx - camT.x) * k; camT.z += (tz - camT.z) * k;
    game.trauma = Math.max(0, game.trauma - C.feel.shakeDecay * camDt);
    const sh = game.trauma * game.trauma * C.feel.shakeMax;
    const t = performance.now() / 1000;
    const ox = sh * (Math.sin(t * 47.3) * 0.6 + Math.sin(t * 91.7) * 0.4);
    const oz = sh * (Math.sin(t * 53.1 + 1.3) * 0.6 + Math.sin(t * 83.9) * 0.4);
    camera.position.set(camT.x + ox, C.camera.height, camT.z + CAM_BACK + oz);
    camera.lookAt(camT.x + ox, 0, camT.z + oz);
    camera.rotateZ(sh * 0.04 * Math.sin(t * 61.7));
  }
  camera.updateMatrixWorld();
}

// ───────────────────────── 입력 ─────────────────────────
const keys = new Set();
const input = { mx: innerWidth / 2, my: innerHeight / 2, mouseValid: false, fire: false };
const touch = { used: false, move: { x: 0, y: 0 }, aim: { x: 0, y: 0 }, aimMag: 0, lId: null, rId: null, lo: { x: 0, y: 0 }, ro: { x: 0, y: 0 } };

function queueDash() { if (game.mode === 'play') player.dashBuf = C.player.dashBuffer; }
function togglePause() {
  if (game.mode === 'play') { game.mode = 'paused'; input.fire = false; showScreen('pause'); }
  else if (game.mode === 'paused') { game.mode = 'play'; showScreen(null); }
}
function toggleMute() {
  sfx.setMuted(!sfx.muted);
  muteEl.textContent = sfx.muted ? '음소거 · M' : '소리 켜짐 · M';
}
function startGame() {
  sfx.init();
  resetGame();
  game.mode = 'play';
  showScreen(null);
  startWave(0);
}
function resetGame() {
  seed = urlSeed !== null ? urlSeed : (Math.random() * 0x7fffffff) | 0;
  rng = mulberry32(seed); fxRng = mulberry32(seed ^ 0x5bd1e995);
  freshGame();
  while (enemies.length) enemyFree.push(enemies.pop());
  while (pBullets.length) pFree.push(pBullets.pop());
  while (eBullets.length) eFree.push(eBullets.pop());
  sparks.clear(); debris.clear(); rings.clear(); timers.length = 0;
  boss.active = false; boss.dying = false; boss.state = 'off';
  bossModel.group.visible = false;
  keys.clear(); input.fire = false;
  vignetteV = 0; muzzleLight.intensity = 0; explLight.intensity = 0;
  for (const k in hudCache) delete hudCache[k];
  renderOwned();
  banner.classList.remove('show');
  snapCamera();
}

addEventListener('keydown', (e) => {
  sfx.init();
  const code = e.code;
  if (code === 'Space' || code.startsWith('Arrow')) e.preventDefault();
  if (e.repeat) return;
  keys.add(code);
  switch (code) {
    case 'Space': queueDash(); break;
    case 'KeyP': case 'Escape': togglePause(); break;
    case 'KeyM': toggleMute(); break;
    case 'Digit1': case 'Numpad1': pickUpgrade(0); break;
    case 'Digit2': case 'Numpad2': pickUpgrade(1); break;
    case 'Digit3': case 'Numpad3': pickUpgrade(2); break;
    case 'Enter': case 'NumpadEnter':
      if (game.mode === 'title' || game.mode === 'result') startGame();
      break;
    case 'KeyR': if (game.mode === 'result') startGame(); break;
    case 'F3': case 'Backquote': e.preventDefault(); debug.overlay = !debug.overlay; break;
    case 'KeyB': if (debug.overlay) bloomPass.enabled = !bloomPass.enabled; break;
    case 'KeyV': if (debug.overlay) { debug.collision = !debug.collision; world.debugGroup.visible = debug.collision; } break;
    case 'KeyT': if (debug.overlay && game.mode === 'play') stressTest(); break;
  }
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => { keys.clear(); input.fire = false; if (game.mode === 'play') togglePause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && game.mode === 'play') togglePause(); });
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  input.mx = e.clientX; input.my = e.clientY; input.mouseValid = true;
  crosshair.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
});
canvas.addEventListener('pointerdown', (e) => {
  sfx.init();
  if (e.pointerType !== 'mouse') return;
  input.mx = e.clientX; input.my = e.clientY; input.mouseValid = true;
  if (game.mode !== 'play') return;
  if (e.button === 0) input.fire = true;
  if (e.button === 2) queueDash();
});
addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse' && e.button === 0) input.fire = false; });
addEventListener('contextmenu', (e) => e.preventDefault());

// 휴대폰 가상 스틱
const stickL = document.getElementById('stickL'), stickR = document.getElementById('stickR');
const STICK_R = 55;
function setStick(el, ox, oy, dx, dy) {
  el.style.left = ox + 'px'; el.style.top = oy + 'px';
  el.firstElementChild.style.transform = `translate(${dx}px, ${dy}px)`;
}
touchEl.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse') return;
  sfx.init(); touch.used = true;
  if (e.target !== touchEl && !e.target.classList.contains('touch-hint')) return;
  touchEl.setPointerCapture?.(e.pointerId);
  if (e.clientX < innerWidth / 2 && touch.lId === null) {
    touch.lId = e.pointerId; touch.lo.x = e.clientX; touch.lo.y = e.clientY;
    stickL.classList.add('on'); setStick(stickL, e.clientX, e.clientY, 0, 0);
  } else if (e.clientX >= innerWidth / 2 && touch.rId === null) {
    touch.rId = e.pointerId; touch.ro.x = e.clientX; touch.ro.y = e.clientY;
    stickR.classList.add('on'); setStick(stickR, e.clientX, e.clientY, 0, 0);
  }
  e.preventDefault();
});
touchEl.addEventListener('pointermove', (e) => {
  const isL = e.pointerId === touch.lId, isR = e.pointerId === touch.rId;
  if (!isL && !isR) return;
  const o = isL ? touch.lo : touch.ro;
  let dx = e.clientX - o.x, dy = e.clientY - o.y;
  const l = Math.hypot(dx, dy);
  if (l > STICK_R) { dx *= STICK_R / l; dy *= STICK_R / l; }
  if (isL) { touch.move.x = dx / STICK_R; touch.move.y = dy / STICK_R; setStick(stickL, o.x, o.y, dx, dy); }
  else { touch.aim.x = dx / STICK_R; touch.aim.y = dy / STICK_R; touch.aimMag = Math.hypot(touch.aim.x, touch.aim.y); setStick(stickR, o.x, o.y, dx, dy); }
});
function endTouch(e) {
  if (e.pointerId === touch.lId) { touch.lId = null; touch.move.x = touch.move.y = 0; stickL.classList.remove('on'); }
  if (e.pointerId === touch.rId) { touch.rId = null; touch.aim.x = touch.aim.y = 0; touch.aimMag = 0; stickR.classList.remove('on'); }
}
touchEl.addEventListener('pointerup', endTouch);
touchEl.addEventListener('pointercancel', endTouch);
btnDash.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); queueDash(); });
document.getElementById('btnPause').addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); togglePause(); });

function onBtn(id, fn) {
  document.getElementById(id).addEventListener('click', (e) => { e.currentTarget.blur(); sfx.init(); sfx.click(); fn(); });
}
onBtn('btn-start', startGame);
onBtn('btn-restart', startGame);
onBtn('btn-resume', togglePause);
onBtn('btn-restart-p', startGame);

addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  composer.setSize(innerWidth, innerHeight);
  updateFov();
  sizeArrows();
});

// ───────────────────────── 디버그 / 스트레스 ─────────────────────────
function stressTest() {
  game.god = true; game.stress = true;
  const types = ['charger', 'sniper', 'splitter', 'mini'];
  while (aliveCount() < 60) {
    const a = rng() * Math.PI * 2, r = rand(6, 17);
    spawnEnemy(types[aliveCount() % 4], Math.cos(a) * r, Math.sin(a) * r);
  }
}
function updateStress() {
  if (!game.stress) return;
  while (eBullets.length < 300) {
    const a = rng() * Math.PI * 2, r = rand(3, 18);
    spawnEBullet(Math.cos(a) * r, Math.sin(a) * r, Math.cos(a + 1.6) * 3, Math.sin(a + 1.6) * 3);
  }
}
function updateDebug(realDt) {
  debug.fpsAcc += realDt; debug.fpsN++;
  if (debug.fpsAcc >= 0.5) { debug.fps = debug.fpsN / debug.fpsAcc; debug.fpsAcc = 0; debug.fpsN = 0; }
  debugEl.classList.toggle('hidden', !debug.overlay);
  if (!debug.overlay) return;
  const now = performance.now();
  if (now - debug.lastText < 250) return;
  debug.lastText = now;
  const info = renderer.info.render;
  debugEl.textContent =
    `FPS ${debug.fps.toFixed(0)}  품질 ${qualityName}  시드 ${seed}\n` +
    `적 ${aliveCount()}  내 탄 ${pBullets.length}  적 탄 ${eBullets.length}\n` +
    `불꽃 ${sparks.live.length}  파편 ${debris.live.length}  링 ${rings.live.length}\n` +
    `드로우콜 ${info.calls}  삼각형 ${(info.triangles / 1000).toFixed(0)}k\n` +
    `블룸 ${bloomPass.enabled ? '켬' : '끔'} (B)  충돌 표시 ${debug.collision ? '켬' : '끔'} (V)  스트레스 (T)\n` +
    `단계 ${game.mode}/${game.phase}  보스 ${boss.active ? boss.state + ' ' + boss.hp : '-'}`;
}

// ───────────────────────── 메인 루프 ─────────────────────────
let last = performance.now();
function step(dt) {
  game.simTime += dt;
  if (game.phase !== 'ending' || !game.endWin) game.time += player.alive ? dt : 0;
  for (let i = timers.length - 1; i >= 0; i--) {
    timers[i].t -= dt;
    if (timers[i].t <= 0) { const f = timers[i].fn; timers.splice(i, 1); f(); }
  }
  updatePlayer(dt);
  ffTimer -= dt;
  if (ffTimer <= 0) { ffTimer = 0.15; updateFlowField(); }
  updateFlow(dt);
  if (game.mode !== 'play') return; // 강화 화면/결과 화면으로 넘어간 프레임
  updateEnemies(dt);
  updateBoss(dt);
  updateStress();
  updateBullets(dt);
  for (let i = enemies.length - 1; i >= 0; i--) if (enemies[i].dead) removeAt(enemies, i, enemyFree);
}
function frame(now) {
  requestAnimationFrame(frame);
  const realDt = Math.min((now - last) / 1000, 0.05);
  last = now;
  let dt = 0;
  if (game.mode === 'play') {
    dt = realDt;
    if (game.hitstop > 0) { game.hitstop -= realDt; dt = 0; }
    else if (game.slowmo > 0) { dt = realDt * C.feel.bossSlowmoScale; game.slowmo -= dt; }
    if (dt > 0) step(dt);
  }
  renderVisuals(realDt, dt);
  updateHUD(realDt);
  drawArrows();
  updateDebug(realDt);
  renderer.info.reset();
  composer.render();
}
renderer.info.autoReset = false;

// 자동 테스트/디버깅용 훅
window.__game = {
  get state() {
    return { mode: game.mode, phase: game.phase, wave: game.wave, hp: player.hp, score: game.score, kills: game.kills,
      shots: game.shots, hits: game.hitShots, enemies: aliveCount(), queue: game.queue.length, pBullets: pBullets.length,
      eBullets: eBullets.length, boss: boss.active ? { hp: boss.hp, state: boss.state, phase2: boss.phase2 } : null,
      stats: { ...stats, picks: { ...stats.picks } }, time: game.time, fps: debug.fps, seed, calls: renderer.info.render.calls };
  },
  start: startGame,
  pick: pickUpgrade,
  god(v = true) { game.god = v; },
  killAll() { for (const e of enemies) if (!e.dead) killEnemy(e, true); game.queue.length = 0; },
  damageBoss(n) { for (let i = 0; i < n && boss.active; i++) hitBoss({ x: boss.x, z: boss.z, dx: 0, dz: 1, hitAny: true }); },
  hurt(n = 1) { for (let i = 0; i < n; i++) { player.invuln = 0; damagePlayer(); } },
  stress: stressTest,
  setAim(x, z) { input.mouseValid = false; player.aimX = x; player.aimZ = z; },
  aimNearest() {
    let best = null, bd = 1e9;
    for (const e of enemies) {
      if (e.dead || e.entering) continue;
      const d = Math.hypot(e.x - player.x, e.z - player.z);
      if (d < bd && hasLOS(player.x, player.z, e.x, e.z)) { bd = d; best = e; }
    }
    if (boss.active && boss.state !== 'enter') { const d = Math.hypot(boss.x - player.x, boss.z - player.z); if (d < bd) { bd = d; best = boss; } }
    input.mouseValid = false;
    if (best) { const dx = best.x - player.x, dz = best.z - player.z, l = Math.hypot(dx, dz) || 1; player.aimX = dx / l; player.aimZ = dz / l; }
    return !!best;
  },
  spawn(type, x, z) { spawnEnemy(type, x, z); },
  sniperAiming() { return enemies.some((e) => !e.dead && e.type === 'sniper' && e.state === 'aim' && e.t > 0.6); },
  bossState() { return boss.active ? boss.state : null; },
  fire(v) { input.fire = v; },
  bloom(v) { bloomPass.enabled = v; },
  debug(v) { debug.overlay = v; },
};

resetGame();
showScreen('title');
requestAnimationFrame(frame);
