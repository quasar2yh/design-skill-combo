import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import { CFG, PALETTE, OBST, laneX, speedAt } from './config.js';
import { Spawner } from './spawner.js';
import { Sfx } from './audio.js';
import { Fox } from './fox.js';
import { Particles } from './particles.js';
import { buildEnvironment, Scenery, ObstacleRenderer, PickupRenderer, AmbientFlies } from './world.js';

// ------------------------------------------------------------------ 상수
const GRAVITY = (8 * CFG.jumpHeight) / (CFG.jumpTime * CFG.jumpTime); // ≈35.6 m/s²
const JUMP_V = (4 * CFG.jumpHeight) / CFG.jumpTime;                   // ≈10.7 m/s
const PLAYER_HALF_W = 0.36;
const PLAYER_HALF_D = 0.35;
const STAND_H = 1.2;
const SLIDE_H = 0.62;
const SUBSTEP = 1 / 120;
const BEST_KEY = 'moonfox.best';

const $ = (id) => document.getElementById(id);

// ------------------------------------------------------------------ 렌더러
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
} catch (e) {
  $('error').classList.remove('hidden');
  $('error-msg').textContent = '이 브라우저에서 WebGL을 사용할 수 없어요.';
  throw e;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
$('game').appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(CFG.fovMin, window.innerWidth / window.innerHeight, 0.1, 400);
camera.position.set(0, CFG.camHeight, CFG.camBack);

const size = renderer.getDrawingBufferSize(new THREE.Vector2());
const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(size.x, size.y), 0.85, 0.55, 0.82); // 내부에서 1/2 해상도로 처리
composer.addPass(bloom);
composer.addPass(new OutputPass());

buildEnvironment(scene);
const scenery = new Scenery(scene);
const obstacleR = new ObstacleRenderer(scene);
const pickupR = new PickupRenderer(scene);
const ambient = new AmbientFlies(scene);
const fox = new Fox();
scene.add(fox.root);
scene.add(fox.shadow);
const sparks = new Particles(420, { additive: true, soft: 1.6 });
const dust = new Particles(260, { additive: false, soft: 1.2 });
scene.add(sparks.points, dust.points);

const sfx = new Sfx();
const spawner = new Spawner();
const spawnOut = { rows: [], flies: [], powers: [] };

const COL = {
  firefly: new THREE.Color(PALETTE.firefly).multiplyScalar(2.2),
  moon: new THREE.Color(PALETTE.moon).multiplyScalar(1.8),
  dust: new THREE.Color(0x8d8472),
  red: new THREE.Color(0xff5a3a).multiplyScalar(1.6),
  bark: new THREE.Color(0x9a7050),
  rock: new THREE.Color(0x8890a8),
  leaf: new THREE.Color(0x5fae80),
};

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h);
  composer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  updatePointScale();
}
function updatePointScale() {
  const h = renderer.getDrawingBufferSize(size).y;
  const s = h / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
  sparks.material.uniforms.uScale.value = s;
  dust.material.uniforms.uScale.value = s;
}
window.addEventListener('resize', resize);
updatePointScale();

// ------------------------------------------------------------------ 오브젝트 풀
const ROW_POOL = Array.from({ length: 48 }, () => ({ active: false, d: 0, cells: [null, null, null], broken: [false, false, false], full: null, depth: 0, seed: 0 }));
const FLY_POOL = Array.from({ length: 220 }, () => ({ alive: false, d: 0, lane: 0, y: 0 }));
const POWER_POOL = Array.from({ length: 2 }, () => ({ alive: false, d: 0, lane: 0, y: 0 }));
const rows = [];   // 활성 줄 (풀 객체 참조)
const flies = [];  // 활성 반딧불

function acquire(pool) {
  for (const o of pool) if (!o.active && !o.alive) return o;
  return null;
}

// ------------------------------------------------------------------ 상태
let mode = 'title'; // title | playing | paused | dying | over
let best = 0;
try { best = parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0; } catch (e) { best = 0; }

const run = {};
const player = {};
const cam = { x: 0, y: CFG.camHeight, fov: CFG.fovMin };
let time = 0;         // 실제 경과(연출용)
let overAt = 0;       // 게임 오버 화면이 뜬 시각
let frameDz = 0;      // 이번 프레임에 세계가 흘러온 거리
let attractD = 0;

function resetRun() {
  Object.assign(run, {
    t: 0, D: 0, speed: CFG.startSpeed, lives: CFG.lives,
    invuln: 0, power: 0, powerWarned: false,
    chain: 0, maxChain: 0, lastCollect: -99, flyPts: 0, flyCount: 0,
    hitstop: 0, shake: 0, shakeAmp: 0, flash: 0, dieT: 0, newBest: false,
  });
  Object.assign(player, {
    lane: 1, x: 0, fromX: 0, toX: 0, laneT: 1,
    y: 0, vy: 0, air: false, slideT: 0, slideQueued: false, jumpBuf: -99,
    spin: 0, dustT: 0,
  });
  for (const r of ROW_POOL) r.active = false;
  for (const f of FLY_POOL) f.alive = false;
  for (const p of POWER_POOL) p.alive = false;
  rows.length = 0; flies.length = 0;
  spawner.reset();
  scenery.reset();
  sparks.clear(); dust.clear();
  fox.root.rotation.set(0, 0, 0);
  fox.root.position.set(0, 0, 0);
  fox.root.visible = true;
  fox.setFlash(0);
  fox.impulse(1);
  fox.aura.material.opacity = 0;
  cam.x = 0; cam.y = CFG.camHeight; cam.fov = CFG.fovMin;
  hudCache.clear();
}

// ------------------------------------------------------------------ 화면 전환
function show(id, on) { $(id).classList.toggle('hidden', !on); }

function toTitle() {
  mode = 'title';
  resetRun();
  show('screen-title', true); show('screen-pause', false); show('screen-over', false); show('hud', false);
  $('title-best').textContent = best.toLocaleString('ko-KR');
}

function startGame() {
  resetRun();
  mode = 'playing';
  show('screen-title', false); show('screen-over', false); show('screen-pause', false); show('hud', true);
  renderHud(true);
  sfx.click();
}

function setPaused(p) {
  if (p && mode === 'playing') { mode = 'paused'; show('screen-pause', true); }
  else if (!p && mode === 'paused') { mode = 'playing'; show('screen-pause', false); }
}

function gameOver() {
  mode = 'over';
  overAt = time;
  const score = currentScore();
  run.newBest = score > best;
  if (run.newBest) {
    best = score;
    try { localStorage.setItem(BEST_KEY, String(best)); } catch (e) { /* 저장 불가 */ }
    sfx.record();
  }
  $('over-score').textContent = score.toLocaleString('ko-KR');
  $('over-best').textContent = best.toLocaleString('ko-KR');
  $('over-dist').textContent = `${Math.floor(run.D).toLocaleString('ko-KR')}m`;
  $('over-flies').textContent = `${run.flyCount}개`;
  $('over-time').textContent = `${Math.floor(run.t / 60)}분 ${Math.floor(run.t % 60)}초`;
  $('over-combo').textContent = `${run.maxChain}연속`;
  show('over-record', run.newBest);
  show('screen-over', true);
  show('hud', false);
}

function currentScore() {
  return Math.floor(run.D * CFG.pointsPerMeter) + run.flyPts;
}

// ------------------------------------------------------------------ 플레이어 동작
function changeLane(dir) {
  const target = Math.max(0, Math.min(2, player.lane + dir));
  if (target === player.lane) return;
  player.lane = target;
  player.fromX = player.x;
  player.toX = laneX(target);
  player.laneT = 0;
  sfx.lane();
}

function doJump() {
  player.slideT = 0;
  player.slideQueued = false;
  player.air = true;
  player.vy = JUMP_V;
  player.jumpBuf = -99;
  fox.impulse(1.32);
  sfx.jump();
  puff(8, 0.6);
}

function pressJump() {
  if (player.air) { player.jumpBuf = run.t; player.slideQueued = false; return; } // 착지 전 입력 버퍼 (마지막 입력 우선)
  doJump();
}

function startSlide() {
  player.slideT = CFG.slideTime;
  fox.impulse(0.78);
  sfx.slide();
  puff(6, 0.5);
}

function pressSlide() {
  if (player.air) {
    // 공중: 빠르게 내려온 뒤 슬라이드
    player.vy = Math.min(player.vy, -CFG.fastFallSpeed);
    player.slideQueued = true;
    player.jumpBuf = -99;
    return;
  }
  startSlide();
}

function land() {
  player.air = false;
  player.y = 0; player.vy = 0;
  fox.impulse(0.68);
  sfx.land();
  puff(14, 1);
  if (player.slideQueued) { player.slideQueued = false; startSlide(); return; }
  if (run.t - player.jumpBuf <= CFG.jumpBuffer) doJump();
}

// ------------------------------------------------------------------ 이펙트
function puff(n, k) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = (1.2 + Math.random() * 2.2) * k;
    dust.emit(player.x + Math.cos(a) * 0.25, 0.08, Math.sin(a) * 0.3 + 0.1,
      Math.cos(a) * s, 0.6 + Math.random() * 1.2 * k, Math.sin(a) * s * 0.6 + 1.5,
      { color: COL.dust, size: 0.5 + Math.random() * 0.4, life: 0.45 + Math.random() * 0.3, gravity: 2.5, drag: 3.5 });
  }
}

function burst(x, y, z, n, color, speed = 3, size = 0.22, life = 0.5) {
  for (let i = 0; i < n; i++) {
    const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2;
    const r = Math.sqrt(1 - u * u);
    const s = speed * (0.4 + Math.random() * 0.8);
    sparks.emit(x, y, z, Math.cos(a) * r * s, u * s + 0.6, Math.sin(a) * r * s,
      { color, size: size * (0.6 + Math.random() * 0.8), life: life * (0.6 + Math.random() * 0.7), gravity: 1.2, drag: 2.5 });
  }
}

function shake(t, amp) {
  run.shakeAmp = run.shake > 0 ? Math.max(run.shakeAmp, amp) : amp;
  run.shake = Math.max(run.shake, t);
}

function hit() {
  run.lives -= 1;
  run.hitstop = CFG.hitStop;
  run.shake = CFG.shakeTime; run.shakeAmp = CFG.shakeAmp;
  run.flash = 1;
  run.chain = 0;
  sfx.hit();
  burst(player.x, 0.8, -0.3, 26, COL.red, 4.5, 0.26, 0.5);
  const lifeEls = $('hud-lives').children;
  const el = lifeEls[run.lives];
  if (el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  if (run.lives <= 0) {
    mode = 'dying';
    run.dieT = 0;
    sfx.gameOver();
    return;
  }
  run.invuln = CFG.hitInvuln;
}

function smash(row, lane) {
  const type = row.full || row.cells[lane];
  const col = type === 'rock' ? COL.rock : type === 'log' ? COL.bark : COL.leaf;
  const x = row.full ? player.x : laneX(lane);
  const y = type === 'branch' ? 1.4 : 0.6;
  burst(x, y, -0.4, 14, col, 5, 0.3, 0.55);
  burst(x, y, -0.4, 12, COL.moon, 4, 0.2, 0.5);
  if (row.full) row.broken.fill(true); else row.broken[lane] = true;
  shake(0.12, 0.12);
  sfx.lane();
}

function collectFly(f) {
  f.alive = false;
  if (run.t - run.lastCollect <= CFG.comboWindow) run.chain += 1; else run.chain = 1;
  run.lastCollect = run.t;
  run.maxChain = Math.max(run.maxChain, run.chain);
  const mult = comboMult();
  run.flyPts += CFG.fireflyPoints * mult;
  run.flyCount += 1;
  sfx.collect(run.chain);
  burst(laneX(f.lane), f.y, -0.2, 9 + mult * 2, COL.firefly, 2.2, 0.2, 0.45);
  hudBumpCombo = true;
}

function comboMult() {
  if (run.chain >= CFG.comboX3At) return 3;
  if (run.chain >= CFG.comboX2At) return 2;
  return 1;
}

function collectPower(p) {
  p.alive = false;
  run.power = CFG.powerDuration;
  run.powerWarned = false;
  sfx.power();
  burst(player.x, 1.0, -0.2, 40, COL.moon, 5.5, 0.28, 0.7);
  shake(0.1, 0.08);
}

// ------------------------------------------------------------------ 시뮬레이션
function spawnStep() {
  spawner.update(run.D, run.t, run.speed, spawnOut);
  for (const r of spawnOut.rows) {
    const o = acquire(ROW_POOL);
    if (!o) break;
    o.active = true; o.d = r.d; o.full = r.full; o.depth = r.depth;
    o.cells[0] = r.cells[0]; o.cells[1] = r.cells[1]; o.cells[2] = r.cells[2];
    o.broken.fill(false);
    o.seed = Math.floor(r.d * 13) % 997;
    rows.push(o);
  }
  for (const f of spawnOut.flies) {
    const o = acquire(FLY_POOL);
    if (!o) break;
    o.alive = true; o.d = f.d; o.lane = f.lane; o.y = f.y;
    flies.push(o);
  }
  for (const p of spawnOut.powers) {
    const o = acquire(POWER_POOL);
    if (!o) break;
    o.alive = true; o.d = p.d; o.lane = p.lane; o.y = p.y;
  }
}

function recycle() {
  for (let i = rows.length - 1; i >= 0; i--) {
    if (rows[i].d < run.D - 12) { rows[i].active = false; rows.splice(i, 1); }
  }
  for (let i = flies.length - 1; i >= 0; i--) {
    const f = flies[i];
    if (!f.alive || f.d < run.D - 6) { f.alive = false; flies.splice(i, 1); }
  }
  for (const p of POWER_POOL) if (p.alive && p.d < run.D - 6) p.alive = false;
}

function stepPlayer(dt) {
  // 차선 이동 (ease-out)
  if (player.laneT < 1) {
    player.laneT = Math.min(1, player.laneT + dt / CFG.laneMoveTime);
    const e = 1 - Math.pow(1 - player.laneT, 3);
    player.x = player.fromX + (player.toX - player.fromX) * e;
  }
  // 수직
  if (player.air) {
    player.vy -= GRAVITY * dt;
    player.y += player.vy * dt;
    if (player.y <= 0) land();
  }
  if (player.slideT > 0) {
    player.slideT -= dt;
    player.dustT -= dt;
    if (player.dustT <= 0) { player.dustT = 0.06; puff(1, 0.5); }
  }
}

function collide() {
  const sliding = player.slideT > 0 && !player.air;
  const y0 = player.y + 0.05;
  const y1 = player.y + (sliding ? SLIDE_H : STAND_H);
  for (const r of rows) {
    const z = -(r.d - run.D);
    if (Math.abs(z) > r.depth / 2 + PLAYER_HALF_D) continue;
    for (let l = 0; l < 3; l++) {
      const c = r.cells[l];
      if (!c || r.broken[l]) continue;
      const o = OBST[c];
      if (Math.abs(z) > o.depth / 2 + PLAYER_HALF_D) continue;
      const hw = c === 'rock' ? 0.95 : 1.25;
      if (Math.abs(player.x - laneX(l)) > hw + PLAYER_HALF_W) continue;
      if (y1 <= o.yMin || y0 >= o.yMax) continue;
      if (run.power > 0) { smash(r, l); continue; }
      if (run.invuln > 0) continue;
      hit();
      return;
    }
  }
  // 반딧불
  for (const f of flies) {
    if (!f.alive) continue;
    const z = -(f.d - run.D);
    if (z < -0.9 || z > 0.9) continue;
    if (Math.abs(player.x - laneX(f.lane)) > 1.0) continue;
    if (f.y < y0 - 0.35 || f.y > y1 + 0.6) continue;
    collectFly(f);
  }
  for (const p of POWER_POOL) {
    if (!p.alive) continue;
    const z = -(p.d - run.D);
    if (Math.abs(z) > 1.0 || Math.abs(player.x - laneX(p.lane)) > 1.1) continue;
    if (p.y < y0 - 0.6 || p.y > y1 + 0.9) continue;
    collectPower(p);
  }
}

function stepPlaying(dt) {
  let left = dt;
  while (left > 1e-6 && mode === 'playing') {
    const h = Math.min(SUBSTEP, left);
    left -= h;
    run.t += h;
    run.speed = speedAt(run.t);
    const dz = run.speed * h;
    run.D += dz;
    frameDz += dz;
    stepPlayer(h);
    collide();
    if (run.invuln > 0) run.invuln = Math.max(0, run.invuln - h);
    if (run.power > 0) {
      run.power = Math.max(0, run.power - h);
      if (run.power === 0) sfx.powerEnd();
    }
    if (run.chain > 0 && run.t - run.lastCollect > CFG.comboWindow) run.chain = 0;
  }
  spawnStep();
  recycle();
}

function stepDying(dt) {
  run.dieT += dt;
  run.speed *= Math.exp(-dt * 3.2);
  const dz = run.speed * dt;
  run.D += dz; frameDz += dz;
  // 넘어지며 구르기
  if (player.air) { player.vy -= GRAVITY * dt; player.y = Math.max(0, player.y + player.vy * dt); if (player.y === 0) player.air = false; }
  player.slideT = 0;
  if (player.laneT < 1) {
    player.laneT = Math.min(1, player.laneT + dt / CFG.laneMoveTime);
    const e = 1 - Math.pow(1 - player.laneT, 3);
    player.x = player.fromX + (player.toX - player.fromX) * e;
  }
  fox.root.rotation.z = Math.min(Math.PI / 2, fox.root.rotation.z + dt * 6);
  if (run.dieT > 1.15) gameOver();
}

// ------------------------------------------------------------------ 연출 · 카메라
function updateVisuals(dt, simDt) {
  // 여우
  fox.root.position.x = player.x;
  fox.root.position.y = player.y;
  const lean = (player.toX - player.x);
  if (mode !== 'dying' && mode !== 'over') {
    fox.root.rotation.y = THREE.MathUtils.clamp(-lean * 0.22, -0.45, 0.45);
    fox.root.rotation.z = THREE.MathUtils.clamp(-lean * 0.08, -0.2, 0.2);
  }
  const speedForAnim = mode === 'title' ? 8 : mode === 'over' ? 0 : run.speed;
  if (simDt > 0 || mode === 'title') {
    fox.update(simDt, {
      speed: speedForAnim, airborne: player.air, sliding: player.slideT > 0 && !player.air,
      vy: player.vy, y: player.y,
    });
  }
  // 깜빡임: 피격 무적
  const blinkHit = run.invuln > 0 && run.power <= 0;
  fox.root.visible = !blinkHit || Math.floor(time * 16) % 2 === 0;
  // 가호 오라 (끝나기 1초 전부터 깜빡임)
  let aura = 0;
  if (run.power > 0) {
    aura = 0.55 + 0.12 * Math.sin(time * 10);
    if (run.power < CFG.powerWarn) aura = Math.floor(time * 12) % 2 === 0 ? 0.6 : 0.05;
  }
  fox.aura.material.opacity = aura;
  fox.glowMat.emissiveIntensity = 1.1 + (run.power > 0 ? 1.0 : 0);
  // 붉은 번쩍임
  if (run.flash > 0) run.flash = Math.max(0, run.flash - dt / 0.3);
  fox.setFlash(run.flash);

  // 세계 흐름
  scenery.update(frameDz);
  ambient.update(frameDz, time);
  sparks.update(dt, frameDz * 0.3); // 빛 입자는 여우 곁에 머물다 천천히 뒤로 흘러감
  dust.update(dt, frameDz);
  obstacleR.draw(rows, run.D, time);
  pickupR.draw(flies, POWER_POOL, run.D, time, camera);
  frameDz = 0;

  // 카메라: 차선 이동은 감쇠로 살짝 늦게
  const k = 1 - Math.exp(-dt * CFG.camLaneDamp);
  cam.x += (player.x - cam.x) * k;
  cam.y += (CFG.camHeight + player.y * 0.35 - cam.y) * (1 - Math.exp(-dt * 6));
  const sp = mode === 'title' ? CFG.startSpeed : run.speed;
  const targetFov = CFG.fovMin + (CFG.fovMax - CFG.fovMin) * THREE.MathUtils.clamp((sp - CFG.startSpeed) / (CFG.maxSpeed - CFG.startSpeed), 0, 1);
  cam.fov += (targetFov - cam.fov) * (1 - Math.exp(-dt * 3));
  if (Math.abs(camera.fov - cam.fov) > 0.01) {
    camera.fov = cam.fov;
    camera.updateProjectionMatrix();
    updatePointScale();
  }
  let sx = 0, sy = 0;
  if (run.shake > 0) {
    run.shake = Math.max(0, run.shake - dt);
    const a = run.shakeAmp * (run.shake / CFG.shakeTime);
    sx = (Math.random() * 2 - 1) * a;
    sy = (Math.random() * 2 - 1) * a;
  }
  camera.position.set(cam.x + sx, cam.y + sy, CFG.camBack);
  camera.lookAt(cam.x * 0.92 + sx * 0.5, 1.05 + player.y * 0.2, -9);
}

// ------------------------------------------------------------------ HUD
const hudCache = new Map();
let hudBumpCombo = false;
function setText(id, v) {
  if (hudCache.get(id) === v) return;
  hudCache.set(id, v);
  $(id).textContent = v;
}
function setClass(id, cls, on) {
  const key = id + '.' + cls;
  if (hudCache.get(key) === on) return;
  hudCache.set(key, on);
  $(id).classList.toggle(cls, on);
}

function renderHud(force) {
  if (force) {
    const box = $('hud-lives');
    box.innerHTML = '';
    for (let i = 0; i < CFG.lives; i++) { const s = document.createElement('div'); s.className = 'life'; box.appendChild(s); }
  }
  const score = currentScore();
  setText('hud-score', score.toLocaleString('ko-KR'));
  const shownBest = Math.max(best, score);
  setText('hud-best', shownBest.toLocaleString('ko-KR'));
  setClass('hud-best', 'beaten', score > best && best > 0);
  const lifeEls = $('hud-lives').children;
  for (let i = 0; i < lifeEls.length; i++) {
    const lost = i >= run.lives;
    if (lifeEls[i].classList.contains('lost') !== lost) lifeEls[i].classList.toggle('lost', lost);
  }
  const comboOn = run.chain >= 2;
  setClass('hud-combo', 'on', comboOn);
  if (comboOn) {
    setText('hud-combo-mult', `×${comboMult()}`);
    setText('hud-combo-count', `콤보 ${run.chain}`);
  }
  if (hudBumpCombo && comboOn) {
    const el = $('hud-combo');
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  }
  hudBumpCombo = false;
  setClass('hud-power', 'on', run.power > 0);
  setClass('hud-power', 'warn', run.power > 0 && run.power < CFG.powerWarn);
  if (run.power > 0) {
    setText('hud-power-time', run.power.toFixed(1));
    $('hud-power-fill').style.width = `${(run.power / CFG.powerDuration) * 100}%`;
  }
  setText('hud-mute', sfx.muted ? '꺼짐' : '켜짐');
}

// ------------------------------------------------------------------ 입력
const KEYS = {
  left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'],
  jump: ['Space', 'ArrowUp', 'KeyW'], slide: ['ArrowDown', 'KeyS'],
  pause: ['KeyP', 'Escape'], mute: ['KeyM'], restart: ['KeyR'],
};
const is = (code, k) => KEYS[k].includes(code);

window.addEventListener('keydown', (e) => {
  const c = e.code;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(c)) e.preventDefault();
  sfx.unlock();
  if (is(c, 'mute') && !e.repeat) { sfx.toggleMute(); renderHud(); return; }
  if (e.repeat) return;
  switch (mode) {
    case 'title':
      if (is(c, 'jump') || c === 'Enter') startGame();
      break;
    case 'playing':
      if (is(c, 'pause')) setPaused(true);
      else if (is(c, 'left')) changeLane(-1);
      else if (is(c, 'right')) changeLane(1);
      else if (is(c, 'jump')) pressJump();
      else if (is(c, 'slide')) pressSlide();
      break;
    case 'paused':
      if (is(c, 'pause')) setPaused(false);
      break;
    case 'over':
      if ((is(c, 'restart') || is(c, 'jump') || c === 'Enter') && time - overAt > 0.45) startGame();
      break;
  }
});

// 스와이프 (터치 · 마우스 드래그)
const swipe = { id: null, x: 0, y: 0, fired: false };
const SWIPE_PX = 28;
renderer.domElement.addEventListener('pointerdown', (e) => {
  sfx.unlock();
  swipe.id = e.pointerId; swipe.x = e.clientX; swipe.y = e.clientY; swipe.fired = false;
});
window.addEventListener('pointermove', (e) => {
  if (swipe.id !== e.pointerId || swipe.fired || mode !== 'playing') return;
  const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_PX) return;
  swipe.fired = true;
  if (Math.abs(dx) > Math.abs(dy)) changeLane(dx > 0 ? 1 : -1);
  else if (dy < 0) pressJump();
  else pressSlide();
});
window.addEventListener('pointerup', (e) => { if (swipe.id === e.pointerId) swipe.id = null; });
window.addEventListener('pointercancel', () => { swipe.id = null; });

$('screen-title').addEventListener('pointerup', () => { sfx.unlock(); if (mode === 'title') startGame(); });
$('btn-restart').addEventListener('click', (e) => { e.currentTarget.blur(); sfx.unlock(); if (mode === 'over') startGame(); });
$('btn-resume').addEventListener('click', (e) => { e.currentTarget.blur(); setPaused(false); });
$('btn-quit').addEventListener('click', (e) => { e.currentTarget.blur(); toTitle(); });
$('btn-pause').addEventListener('click', (e) => { e.currentTarget.blur(); setPaused(true); });
$('btn-pause').addEventListener('pointerdown', (e) => e.stopPropagation());
window.addEventListener('blur', () => setPaused(true));
document.addEventListener('visibilitychange', () => { if (document.hidden) setPaused(true); });
window.addEventListener('contextmenu', (e) => e.preventDefault());

// ------------------------------------------------------------------ 루프
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  time += dt;
  let simDt = 0;

  if (mode === 'playing') {
    if (run.hitstop > 0) {
      run.hitstop -= dt; // 히트스톱: 시뮬레이션 정지, 연출만 진행
    } else {
      simDt = dt;
      stepPlaying(dt);
    }
    renderHud();
  } else if (mode === 'dying') {
    if (run.hitstop > 0) run.hitstop -= dt;
    else { simDt = dt; stepDying(dt); }
  } else if (mode === 'title') {
    // 시작 화면 뒤로 숲길이 천천히 흐른다
    simDt = dt;
    const dz = 8 * dt;
    attractD += dz; frameDz += dz;
  } else if (mode === 'over') {
    simDt = 0;
  }

  updateVisuals(mode === 'paused' ? 0 : dt, simDt);
  composer.render();
}

// 디버그 · 자동 테스트용 훅 (게임 진행에는 영향 없음)
window.__moonfox = {
  get mode() { return mode; },
  get run() { return run; },
  get player() { return player; },
  get rows() { return rows; },
  get flies() { return flies; },
  start: () => startGame(),
  toTitle,
  forceGameOver: () => { if (mode === 'playing') { run.lives = 1; run.invuln = 0; run.power = 0; hit(); } },
};

toTitle();
requestAnimationFrame(frame);
