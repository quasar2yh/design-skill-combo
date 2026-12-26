// 달빛 여우 — 메인 루프, 상태 기계, 입력, 카메라, HUD
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import { CFG, JUMP_V0, GRAVITY, laneX, speedAt } from './config.js';
import { makeRng } from './rng.js';
import { Spawner } from './spawner.js';
import { PALETTE, Particles, glowTexture } from './gfx.js';
import { World } from './world.js';
import { Obstacles } from './obstacles.js';
import { Fox } from './fox.js';
import { Sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const DEBUG = params.has('debug');
const FIXED_SEED = params.has('seed') ? (parseInt(params.get('seed'), 10) >>> 0) : null;
const QUALITY = params.get('q') === 'low' ? 'low' : 'high';

// ── 렌더러 ────────────────────────────────────────────────
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  $('loading').classList.add('hidden');
  $('error').classList.remove('hidden');
  throw e;
}
let pixelRatioCap = QUALITY === 'low' ? 1 : 2;
renderer.setPixelRatio(Math.min(window.devicePixelRatio, pixelRatioCap));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = QUALITY !== 'low';
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
$('app').appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(CFG.cam.fovMin, window.innerWidth / window.innerHeight, 0.1, 500);
camera.position.set(0, CFG.cam.height, CFG.cam.back);

// ── 후처리: HDR 장면 → 블룸(문턱값은 일반 표면보다 위) → 톤매핑/sRGB 출력 ──
const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: QUALITY === 'low' ? 0 : 4 });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.7, 0.55, 0.92);
composer.addPass(bloom);
composer.addPass(new OutputPass());
let bloomOn = true;

// ── 월드 · 캐릭터 · 효과 ─────────────────────────────────
const world = new World(scene, renderer);
const obstacles = new Obstacles(scene);
const fox = new Fox(scene);
const sfx = new Sfx();
const glow = new Particles(420, true);    // 반딧불 · 달빛 파편 (가산, HDR)
const dust = new Particles(220, false);   // 흙먼지
scene.add(glow.points, dust.points);

// 반딧불: 코어(불투명, 안개 적용) + 헤일로(가산, 수동 안개) 인스턴싱
const FF_CAP = 260;
const ffCoreMat = new THREE.MeshBasicMaterial({ color: PALETTE.firefly.clone().multiplyScalar(3.5) });
const ffCore = new THREE.InstancedMesh(new THREE.SphereGeometry(0.085, 8, 6), ffCoreMat, FF_CAP);
const ffHaloMat = new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
const ffHalo = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.62, 0.62), ffHaloMat, FF_CAP);
ffHalo.setColorAt(0, new THREE.Color(1, 1, 1));
for (const m of [ffCore, ffHalo]) { m.frustumCulled = false; m.count = 0; scene.add(m); }
ffHalo.renderOrder = 4;

// 달의 가호 오브
const puGroup = new THREE.Group();
const puCoreMat = new THREE.MeshBasicMaterial({ color: PALETTE.moon.clone().multiplyScalar(2.4) });
const puCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 2), puCoreMat);
const puRingMat = new THREE.MeshBasicMaterial({ color: PALETTE.moon.clone().multiplyScalar(1.4) });
const puRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.035, 8, 48), puRingMat);
const puRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.03, 8, 48), puRingMat);
const puHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: PALETTE.moon, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.6, fog: false }));
puHalo.scale.setScalar(2.6);
puGroup.add(puCore, puRing1, puRing2, puHalo);
puGroup.visible = false;
scene.add(puGroup);

// 디버그: 판정 상자
const hbMat = new THREE.MeshBasicMaterial({ color: 0xff3366, wireframe: true, fog: false });
const hitboxes = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), hbMat, 64);
hitboxes.frustumCulled = false; hitboxes.count = 0; hitboxes.visible = false;
scene.add(hitboxes);

// ── 상태 ──────────────────────────────────────────────────
let best = 0;
try { best = parseInt(localStorage.getItem('moonfox.best') || '0', 10) || 0; } catch (e) { best = 0; }

const G = {};   // 게임 상태
const P = {};   // 플레이어 상태
let rng, spawner;
let state = 'title';
let fireflies = [], ffPool = [];
let powerups = [];
let godMode = false;

function resetRun() {
  const seed = FIXED_SEED ?? ((Math.random() * 2 ** 32) >>> 0);
  rng = makeRng(seed);
  spawner = new Spawner(rng);
  Object.assign(G, {
    seed, t: 0, dist: 0, speed: CFG.speedStart, lives: CFG.lives,
    bonus: 0, chain: 0, lastCollectT: -99, mul: 1, ffCount: 0,
    invuln: 0, power: 0, grace: 0, hitstop: 0, shake: 0, flash: 0,
    dieT: 0, overLock: 0, newRecord: false, startBest: best, finalScore: null, finalDist: null,
  });
  Object.assign(P, {
    lane: 1, x: 0, fromX: 0, toX: 0, laneT: 1, lean: 0,
    y: 0, vy: 0, air: false, slide: 0, fastFall: false, slideQueued: false, jumpBufT: -99,
  });
  obstacles.clear();
  while (fireflies.length) ffPool.push(fireflies.pop());
  powerups.length = 0;
  glow.clear(); dust.clear();
  fox.reset();
  camState.x = 0; camState.y = 0; camState.fov = CFG.cam.fovMin;
  hudCache = {};
  renderLives(true);
}

// ── 입력 ──────────────────────────────────────────────────
function moveLane(dir) {
  if (state !== 'playing') return;
  const target = Math.max(0, Math.min(2, P.lane + dir));
  if (target === P.lane) { sfx.bump(); camState.kick = dir * 0.12; return; }
  P.lane = target; P.fromX = P.x; P.toX = laneX(target); P.laneT = 0;
  sfx.lane();
}
function doJump() {
  P.vy = JUMP_V0; P.air = true; P.slide = 0; P.fastFall = false; P.slideQueued = false; P.jumpBufT = -99;
  fox.onJump(); sfx.jump();
  for (let i = 0; i < 6; i++) dust.emit(P.x + (rng() - 0.5) * 0.5, 0.05, 0.2, (rng() - 0.5) * 1.5, 0.6 + rng(), 1 + rng() * 2, 0.4, 0.35, 0.28, 0.24, 0.2, { gravity: 2, drag: 3, anchored: true });
}
function jump() {
  if (state !== 'playing') return;
  if (!P.air) doJump();
  else P.jumpBufT = G.t;          // 착지 전 120ms 안이면 착지 순간 실행
}
function slide() {
  if (state !== 'playing') return;
  if (P.air) {                     // 공중: 급강하 후 슬라이드
    P.fastFall = true; P.vy = Math.min(P.vy, -CFG.fastFallSpeed); P.slideQueued = true; P.jumpBufT = -99;
  } else {
    if (P.slide <= 0) sfx.slide();
    P.slide = CFG.slideTime;
  }
}

function togglePause() {
  if (state === 'playing') { state = 'paused'; show('pause'); }
  else if (state === 'paused') { state = 'playing'; show('play'); }
}

function startGame() {
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  sfx.unlock();
  resetRun();
  state = 'playing';
  show('play');
  sfx.start();
}

function primaryAction() {
  if (state === 'title') startGame();
  else if (state === 'over' && G.overLock <= 0) startGame();
}

window.addEventListener('keydown', (e) => {
  sfx.unlock();
  const k = e.code;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(k)) e.preventDefault();
  if (k === 'KeyM') { setMuted(sfx.toggleMute()); return; }
  if (DEBUG && debugKey(k)) return;
  if (e.repeat) return;
  if (state === 'title') { if (k === 'Space' || k === 'Enter') primaryAction(); return; }
  if (state === 'over') { if (k === 'Space' || k === 'Enter' || k === 'KeyR') primaryAction(); return; }
  if (k === 'KeyP' || k === 'Escape') { togglePause(); return; }
  if (state !== 'playing') return;
  switch (k) {
    case 'ArrowLeft': case 'KeyA': moveLane(-1); break;
    case 'ArrowRight': case 'KeyD': moveLane(1); break;
    case 'ArrowUp': case 'KeyW': case 'Space': jump(); break;
    case 'ArrowDown': case 'KeyS': slide(); break;
  }
});

// 터치 스와이프
let touch0 = null;
window.addEventListener('touchstart', (e) => {
  sfx.unlock();
  if (e.target.closest('button')) return;
  const t = e.changedTouches[0];
  touch0 = { x: t.clientX, y: t.clientY, time: performance.now(), done: false };
}, { passive: true });
window.addEventListener('touchmove', (e) => {
  if (!touch0 || touch0.done || state !== 'playing') return;
  const t = e.changedTouches[0];
  const dx = t.clientX - touch0.x, dy = t.clientY - touch0.y;
  if (Math.hypot(dx, dy) < 28) return;
  touch0.done = true;              // 손가락을 떼기 전에 바로 반응
  if (Math.abs(dx) > Math.abs(dy)) moveLane(dx > 0 ? 1 : -1);
  else if (dy < 0) jump(); else slide();
}, { passive: true });
window.addEventListener('touchend', (e) => {
  if (!touch0) return;
  const was = touch0; touch0 = null;
  if (e.target.closest && e.target.closest('button')) return;
  if (!was.done && (state === 'title' || state === 'over')) primaryAction();
}, { passive: true });

window.addEventListener('pointerdown', (e) => {
  sfx.unlock();
  if (e.pointerType === 'touch') return;
  if (e.target.closest('button')) return;
  if (state === 'title' || state === 'over') primaryAction();
});
$('btn-start').addEventListener('click', (e) => { e.stopPropagation(); if (state === 'title') startGame(); });
$('btn-restart').addEventListener('click', (e) => { e.stopPropagation(); if (state === 'over') startGame(); });
$('btn-resume').addEventListener('click', (e) => { e.stopPropagation(); if (state === 'paused') togglePause(); });
$('btn-pause').addEventListener('click', (e) => { e.stopPropagation(); sfx.unlock(); togglePause(); e.currentTarget.blur(); });
$('btn-mute').addEventListener('click', (e) => { e.stopPropagation(); sfx.unlock(); setMuted(sfx.toggleMute()); e.currentTarget.blur(); });
function setMuted(m) { $('btn-mute').classList.toggle('off', m); }
setMuted(sfx.muted);

// 창이 가려지면 자동 일시정지
document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'playing') togglePause(); });
window.addEventListener('blur', () => { if (state === 'playing') togglePause(); });

// ── 화면 전환 ─────────────────────────────────────────────
function show(which) {
  $('screen-title').classList.toggle('hidden', which !== 'title');
  $('screen-pause').classList.toggle('hidden', which !== 'pause');
  $('screen-over').classList.toggle('hidden', which !== 'over');
  $('hud').classList.toggle('hidden', which === 'title');
  if (which === 'title') $('title-best').textContent = best.toLocaleString('ko-KR');
}

// ── HUD ───────────────────────────────────────────────────
let hudCache = {};
const HEART = `<svg viewBox="0 0 24 24"><path fill="#ffd86b" d="M12 21s-7.5-4.6-9.6-9.2C.9 8.3 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.3 2.4.7-1.2 2.2-2.4 4.3-2.4 3.7 0 5.8 3.8 4.3 7.3C19.5 16.4 12 21 12 21z"/></svg>`;
function renderLives(rebuild) {
  const el = $('hud-lives');
  if (rebuild || el.children.length !== CFG.lives) el.innerHTML = HEART.repeat(CFG.lives);
  [...el.children].forEach((s, i) => s.classList.toggle('lost', i >= G.lives));
}
function setText(id, v) { if (hudCache[id] !== v) { hudCache[id] = v; $(id).textContent = v; } }
function score() { return G.finalScore ?? (Math.floor(G.dist * CFG.distScore) + G.bonus); }

function updateHud() {
  const sc = score();
  setText('hud-score', sc.toLocaleString('ko-KR'));
  const shownBest = Math.max(best, sc);
  setText('hud-best', shownBest.toLocaleString('ko-KR'));
  const isNew = G.startBest > 0 && sc > G.startBest;
  if (hudCache.newRec !== isNew) { hudCache.newRec = isNew; $('hud-new').classList.toggle('hidden', !isNew); }
  const comboOn = G.chain >= 2 && G.t - G.lastCollectT <= CFG.comboWindow;
  if (hudCache.comboOn !== comboOn) { hudCache.comboOn = comboOn; $('hud-combo').classList.toggle('hidden', !comboOn); }
  if (comboOn && hudCache.mul !== G.mul) {
    hudCache.mul = G.mul;
    const el = $('hud-combo');
    el.innerHTML = `콤보 <b>×${G.mul}</b>`;
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
  }
  if (!comboOn) hudCache.mul = 0;
  const pOn = G.power > 0;
  if (hudCache.pOn !== pOn) { hudCache.pOn = pOn; $('hud-power').classList.toggle('hidden', !pOn); }
  if (pOn) {
    setText('hud-power-t', G.power.toFixed(1));
    $('hud-power-fill').style.width = `${(G.power / CFG.powerDuration) * 100}%`;
    const ending = G.power <= CFG.powerBlink;
    if (hudCache.pEnd !== ending) { hudCache.pEnd = ending; $('hud-power').classList.toggle('ending', ending); }
  }
}

// ── 게임 진행 ─────────────────────────────────────────────
function spawnAhead() {
  const o = spawner.generate({ t: G.t, dist: G.dist });
  for (const row of o.rows) obstacles.addRow(row, rng);
  for (const f of o.fireflies) {
    const e = ffPool.pop() || {};
    e.s = f.s; e.x = f.x; e.y = f.y; e.ph = rng() * 6.28; e.alive = true;
    fireflies.push(e);
  }
  for (const p of o.powerups) powerups.push({ s: p.s, x: p.x, y: p.y, alive: true });
}

function burst(x, y, z, n, color, power = 1) {
  for (let i = 0; i < n; i++) {
    const a = rng() * Math.PI * 2, u = rng() * 2 - 1, r = Math.sqrt(1 - u * u);
    const sp = (1.5 + rng() * 2.5) * power;
    glow.emit(x, y, z, Math.cos(a) * r * sp, u * sp + 1, Math.sin(a) * r * sp + 1.5, 0.35 + rng() * 0.35, 0.16 + rng() * 0.12,
      color.r * 4, color.g * 4, color.b * 4, { drag: 2.5, gravity: -0.5 });
  }
}

function collectFirefly(f) {
  f.alive = false;
  G.chain = G.t - G.lastCollectT <= CFG.comboWindow ? G.chain + 1 : 1;
  G.lastCollectT = G.t;
  G.mul = Math.min(CFG.comboMax, G.chain);
  G.bonus += CFG.fireflyScore * G.mul;
  G.ffCount++;
  sfx.collect(G.chain);
  fox.onCollect();
  burst(f.x, f.y, -(f.s - G.dist), 9, PALETTE.firefly);
}

function hitObstacle(o) {
  o.hit = true;
  if (G.power > 0) {                 // 달의 가호: 장애물을 부수며 통과
    o.smash = 0.001;
    sfx.smash();
    burst(o.x, 1, -(o.s - G.dist), 16, PALETTE.moon, 1.5);
    G.shake = Math.max(G.shake, 0.1);
    return;
  }
  if (G.invuln > 0 || G.grace > 0 || godMode) return;
  G.lives--;
  G.invuln = CFG.hitInvuln;
  G.hitstop = CFG.hitStop;
  G.shake = CFG.shakeTime;
  G.flash = CFG.flashTime;
  G.chain = 0;
  sfx.hit();
  renderLives();
  const el = $('hud-lives'); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
  burst(P.x, 0.8, 0, 10, new THREE.Color(1, 0.3, 0.2), 1.2);
  if (G.lives <= 0) die();
}

function die() {
  state = 'dying';
  G.dieT = 0;
  G.invuln = 0;
  sfx.gameOver();
  const sc = score();
  G.finalScore = sc; G.finalDist = G.dist;          // 쓰러지는 연출 동안 점수가 더 오르지 않게 고정
  G.newRecord = sc > best;
  if (G.newRecord) {
    best = sc;
    try { localStorage.setItem('moonfox.best', String(best)); } catch (e) { /* 저장 불가 환경 */ }
    sfx.record();
  }
}

function showGameOver() {
  state = 'over';
  G.overLock = 0.5;     // 연타로 바로 재시작되는 것 방지
  $('over-score').textContent = score().toLocaleString('ko-KR');
  $('over-best').textContent = best.toLocaleString('ko-KR');
  $('over-new').classList.toggle('hidden', !G.newRecord);
  $('over-dist').textContent = `${Math.floor(G.finalDist ?? G.dist).toLocaleString('ko-KR')}m`;
  $('over-ff').textContent = `${G.ffCount}개`;
  $('over-time').textContent = `${Math.floor(G.t / 60)}분 ${Math.floor(G.t % 60)}초`;
  show('over');
}

function land() {
  P.air = false; P.y = 0;
  const hard = P.fastFall ? 1.2 : 1;
  P.vy = 0; P.fastFall = false;
  fox.onLand(hard);
  sfx.land();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    dust.emit(P.x + Math.cos(a) * 0.3, 0.06, Math.sin(a) * 0.3, Math.cos(a) * (1.2 + rng()), 0.4 + rng() * 0.8, Math.sin(a) * 1.2 + 1.5, 0.45 + rng() * 0.2, 0.42 + rng() * 0.2,
      0.3, 0.25, 0.2, { gravity: 1.5, drag: 3.5, anchored: true });
  }
  if (P.slideQueued) { P.slideQueued = false; P.slide = CFG.slideTime; sfx.slide(); }
  else if (G.t - P.jumpBufT <= CFG.jumpBuffer) doJump();
}

// 한 시뮬레이션 단계 (≤ 1/120초)
function step(dt) {
  G.t += dt;
  G.speed = speedAt(G.t);
  // 생성은 적분 전에 (배치기의 속도 상한 계산과 같은 순서 — tests/fairness.test.mjs 참고)
  spawnAhead();
  const ds = G.speed * dt;
  G.dist += ds;

  // 차선 이동 (ease-out)
  if (P.laneT < 1) {
    P.laneT = Math.min(1, P.laneT + dt / CFG.laneChangeTime);
    const e = 1 - Math.pow(1 - P.laneT, 3);
    P.x = P.fromX + (P.toX - P.fromX) * e;
  } else P.x = P.toX;

  // 점프 / 급강하
  if (P.air) {
    P.vy -= GRAVITY * (P.fastFall ? CFG.fastFallGravityMul : 1) * dt;
    P.y += P.vy * dt;
    if (P.y <= 0) land();
  }
  if (P.slide > 0) P.slide = Math.max(0, P.slide - dt);

  // 타이머
  G.invuln = Math.max(0, G.invuln - dt);
  G.grace = Math.max(0, G.grace - dt);
  if (G.power > 0) {
    G.power -= dt;
    if (G.power <= 0) { G.power = 0; G.grace = CFG.powerEndGrace; sfx.powerEnd(); }
  }
  if (G.chain > 0 && G.t - G.lastCollectT > CFG.comboWindow) { G.chain = 0; G.mul = 1; }

  // 충돌 판정 (축 정렬 상자)
  const pc = CFG.player;
  const ph = P.slide > 0 && !P.air ? pc.slideHeight : pc.height;
  for (const o of obstacles.active) {
    if (o.hit) continue;
    const z = -(o.s - G.dist);
    if (Math.abs(z) > o.hd + pc.halfZ) continue;
    if (Math.abs(o.x - P.x) > o.hx + pc.halfX) continue;
    if (P.y + ph <= o.y0 || P.y >= o.y1) continue;
    hitObstacle(o);
    if (state !== 'playing') return;
  }
  // 반딧불
  for (const f of fireflies) {
    if (!f.alive) continue;
    const z = -(f.s - G.dist);
    if (z < -1.2 || z > 1.2) continue;
    if (Math.abs(z) < 0.75 && Math.abs(f.x - P.x) < 0.85 && f.y > P.y - 0.35 && f.y < P.y + ph + 0.45) collectFirefly(f);
  }
  // 파워업
  for (const p of powerups) {
    if (!p.alive) continue;
    const z = -(p.s - G.dist);
    if (Math.abs(z) < 0.9 && Math.abs(p.x - P.x) < 1.0 && p.y > P.y - 0.6 && p.y < P.y + ph + 0.8) {
      p.alive = false;
      G.power = CFG.powerDuration;
      sfx.power();
      burst(p.x, p.y, z, 24, PALETTE.moon, 1.6);
    }
  }
}

function cleanup() {
  obstacles.despawn(G.dist, CFG.despawnBehind);
  for (let i = fireflies.length - 1; i >= 0; i--) {
    const f = fireflies[i];
    if (!f.alive || f.s < G.dist - CFG.despawnBehind) { ffPool.push(f); fireflies.splice(i, 1); }
  }
  for (let i = powerups.length - 1; i >= 0; i--) {
    const p = powerups[i];
    if (!p.alive || p.s < G.dist - CFG.despawnBehind) powerups.splice(i, 1);
  }
}

// ── 그리기 동기화 ─────────────────────────────────────────
const m4 = new THREE.Matrix4(), qI = new THREE.Quaternion(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3(), col = new THREE.Color();
function fogFade(z) {
  const d = Math.hypot(camera.position.z - z, camera.position.y - 1);
  return 1 - THREE.MathUtils.smoothstep(d, CFG.fogNear, CFG.fogFar);
}
function syncFireflies(time) {
  let n = 0;
  for (const f of fireflies) {
    if (!f.alive) continue;
    const z = -(f.s - G.dist);
    if (z < -CFG.fogFar - 4 || n >= FF_CAP) continue;
    const bob = Math.sin(time * 3 + f.ph) * 0.08;
    const flick = 0.65 + 0.35 * Math.sin(time * 7.3 + f.ph * 3) * Math.sin(time * 2.1 + f.ph); // 꺼져 가는 듯한 깜빡임
    v3.set(f.x + Math.sin(time * 1.7 + f.ph) * 0.05, f.y + bob, z);
    s3.setScalar(0.85 + 0.3 * flick);
    m4.compose(v3, qI, s3); ffCore.setMatrixAt(n, m4);
    s3.setScalar(0.7 + 0.5 * flick);
    m4.compose(v3, qI, s3); ffHalo.setMatrixAt(n, m4);
    const k = 0.45 * flick * fogFade(z);
    col.setRGB(PALETTE.firefly.r * k, PALETTE.firefly.g * k, PALETTE.firefly.b * k);
    ffHalo.setColorAt(n, col);
    n++;
  }
  ffCore.count = n; ffHalo.count = n;
  ffCore.instanceMatrix.needsUpdate = true; ffHalo.instanceMatrix.needsUpdate = true;
  if (ffHalo.instanceColor) ffHalo.instanceColor.needsUpdate = true;
}
function syncPowerup(time) {
  const p = powerups.find((q) => q.alive && -(q.s - G.dist) > -CFG.fogFar);
  puGroup.visible = !!p;
  if (!p) return;
  const z = -(p.s - G.dist);
  puGroup.position.set(p.x, p.y + Math.sin(time * 3) * 0.12, z);
  puRing1.rotation.set(time * 1.6, time * 0.9, 0);
  puRing2.rotation.set(-time * 1.2, 0, time * 1.4);
  puHalo.material.opacity = (0.45 + 0.15 * Math.sin(time * 5)) * fogFade(z);
}
function syncHitboxes() {
  if (!hitboxes.visible) return;
  let n = 0;
  const pc = CFG.player;
  const ph = P.slide > 0 && !P.air ? pc.slideHeight : pc.height;
  const put = (x, y0, y1, z, hx, hd) => {
    v3.set(x, (y0 + y1) / 2, z); s3.set(hx * 2, y1 - y0, hd * 2);
    m4.compose(v3, qI, s3); hitboxes.setMatrixAt(n++, m4);
  };
  put(P.x, P.y, P.y + ph, 0, pc.halfX, pc.halfZ);
  for (const o of obstacles.active) { const z = -(o.s - G.dist); if (z > -60 && n < 64) put(o.x, o.y0, o.y1, z, o.hx, o.hd); }
  hitboxes.count = n; hitboxes.instanceMatrix.needsUpdate = true;
}

// ── 카메라 (뒤 6m · 높이 3m · FOV 60→72, 차선은 감쇠 추적) ──
const camState = { x: 0, y: 0, fov: CFG.cam.fovMin, kick: 0 };
const lookTarget = new THREE.Vector3();
function updateCamera(dt, time) {
  const c = CFG.cam;
  camState.x += (P.x - camState.x) * (1 - Math.exp(-c.followRate * dt));
  camState.y += (P.y * 0.35 - camState.y) * (1 - Math.exp(-6 * dt));
  camState.kick *= Math.exp(-14 * dt);
  const sp01 = THREE.MathUtils.clamp((G.speed - CFG.speedStart) / (CFG.speedMax - CFG.speedStart), 0, 1);
  const fovT = c.fovMin + (c.fovMax - c.fovMin) * sp01 + (G.power > 0 ? 2 : 0);
  camState.fov += (fovT - camState.fov) * (1 - Math.exp(-3 * dt));
  if (Math.abs(camera.fov - camState.fov) > 0.01) { camera.fov = camState.fov; camera.updateProjectionMatrix(); updatePointScale(); }

  let sx = 0, sy = 0;
  if (G.shake > 0) {
    const a = CFG.shakeAmp * (G.shake / CFG.shakeTime);
    sx = (Math.sin(time * 91) + Math.sin(time * 57)) * 0.5 * a;
    sy = (Math.sin(time * 77 + 1) + Math.sin(time * 43)) * 0.5 * a;
  }
  camera.position.set(camState.x + sx + camState.kick, c.height + camState.y + sy, c.back);
  lookTarget.set(camState.x * 0.9 + camState.kick * 0.5, c.lookHeight + camState.y * 0.6, -c.lookAhead);
  camera.lookAt(lookTarget);
  camera.rotateZ(-(P.x - camState.x) * 0.025);   // 차선 이동 시 아주 살짝 기울임
}

// ── 크기 대응 ─────────────────────────────────────────────
function updatePointScale() {
  const h = renderer.domElement.height;
  const s = h / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
  glow.mat.uniforms.uScale.value = s; dust.mat.uniforms.uScale.value = s; world.setPointScale(s);
}
function onResize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, pixelRatioCap));
  renderer.setSize(w, h);
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  updatePointScale();
}
window.addEventListener('resize', onResize);
onResize();

// ── 디버그 (?debug=1) ─────────────────────────────────────
// 1: 블룸 끄기(후처리 없는 기준 화면)  2: 판정 상자  3: 무적  4: +30초 앞당기기
function debugKey(k) {
  if (k === 'Digit1') { bloomOn = !bloomOn; return true; }
  if (k === 'Digit2') { hitboxes.visible = !hitboxes.visible; return true; }
  if (k === 'Digit3') { godMode = !godMode; return true; }
  if (k === 'Digit4' && state === 'playing') { G.t += 30; return true; }
  return false;
}
if (DEBUG) $('debug').classList.remove('hidden');
let fpsAcc = 0, fpsN = 0, fps = 60, lowFpsTime = 0;

// ── 메인 루프 ─────────────────────────────────────────────
const clock = new THREE.Clock();
let time = 0;
function frame() {
  requestAnimationFrame(frame);
  const rawDt = Math.min(clock.getDelta(), 0.05);
  time += rawDt;

  fpsAcc += rawDt; fpsN++;
  if (fpsAcc >= 0.5) {
    fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0;
    // 품질 단계: 고해상도에서 프레임이 계속 부족하면 픽셀 비율을 1로 낮춘다
    if (state === 'playing' && fps < 48 && pixelRatioCap > 1) { lowFpsTime += 0.5; if (lowFpsTime >= 3) { pixelRatioCap = 1; onResize(); } }
    else lowFpsTime = 0;
  }

  let scroll = 0;
  let simDt = 0;
  if (state === 'playing') {
    if (G.hitstop > 0) {
      G.hitstop -= rawDt;          // 히트스톱: 세계 정지, 화면 흔들림만 진행
    } else {
      simDt = rawDt;
      const d0 = G.dist;
      let left = rawDt;
      while (left > 1e-6 && state === 'playing') { const h = Math.min(left, 1 / 120); step(h); left -= h; }
      scroll = G.dist - d0;
      cleanup();
    }
    G.shake = Math.max(0, G.shake - rawDt);
    G.flash = Math.max(0, G.flash - rawDt);
  } else if (state === 'dying') {
    G.dieT += rawDt;
    const v = G.speed * Math.max(0, 1 - G.dieT / 0.9);
    scroll = v * rawDt; G.dist += scroll; simDt = rawDt;
    G.shake = Math.max(0, G.shake - rawDt);
    G.flash = Math.max(0, G.flash - rawDt);
    if (P.air) { P.vy -= GRAVITY * rawDt; P.y = Math.max(0, P.y + P.vy * rawDt); if (P.y <= 0) P.air = false; }
    if (G.dieT > 1.3) showGameOver();
  } else if (state === 'title') {
    scroll = 7 * rawDt; simDt = rawDt;   // 시작 화면: 천천히 달리는 배경
    G.speed = 7;
  } else if (state === 'over') {
    G.overLock -= rawDt;
  }

  world.update(rawDt, scroll, camera.position);
  glow.update(rawDt, scroll);
  dust.update(rawDt, scroll);
  obstacles.sync(G.dist);
  syncFireflies(time);
  syncPowerup(time);
  syncHitboxes();

  // 플레이어 비주얼
  const vxLane = P.laneT < 1 ? (P.toX - P.fromX) : 0;
  P.lean += ((vxLane !== 0 ? Math.sign(vxLane) * 0.25 : 0) - P.lean) * (1 - Math.exp(-16 * rawDt));
  const powerBlink = G.power > 0 && G.power <= CFG.powerBlink && Math.floor(time * 12) % 2 === 0;
  fox.update({
    dt: state === 'paused' || state === 'over' ? 0 : rawDt,
    speed: state === 'title' ? 7 : (state === 'dying' ? G.speed * Math.max(0, 1 - G.dieT / 0.9) : G.speed),
    x: P.x, y: P.y, vy: P.vy, air: P.air, slide: P.slide > 0 && !P.air, time, lean: P.lean,
    flash: G.flash > 0 ? G.flash / CFG.flashTime : 0,
    blinkHidden: state === 'playing' && G.invuln > 0 && Math.floor(time * 14) % 2 === 0,
    aura: G.power > 0 && !powerBlink, auraAlpha: G.power > 0 ? Math.min(1, G.power * 3) : 0,
    dying: state === 'dying' || state === 'over',
  });
  void simDt;

  updateCamera(rawDt, time);
  if (state !== 'title') updateHud();

  if (bloomOn) composer.render(); else renderer.render(scene, camera);

  if (DEBUG) {
    $('debug').textContent =
      `fps ${fps.toFixed(0)} · 시드 ${G.seed} · ${state}\n` +
      `t ${G.t?.toFixed(1)}s · 속도 ${G.speed?.toFixed(1)}m/s · fov ${camera.fov.toFixed(1)}\n` +
      `장애물 ${obstacles.active.length} · 반딧불 ${fireflies.length} · 줄 ${spawner?.rowsMade ?? 0}\n` +
      `[1] 블룸 ${bloomOn ? '켬' : '끔'} [2] 판정상자 [3] 무적 ${godMode ? '켬' : '끔'} [4] +30초`;
  }
}

// 시작
resetRun();
G.speed = 7;
state = 'title';
show('title');
$('loading').classList.add('hidden');
requestAnimationFrame(frame);

// 자동 검증용 훅 (콘솔에서 상태 확인)
window.__moonfox = { G, P, get state() { return state; }, startGame, obstacles, get fireflies() { return fireflies; } };
