import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CONFIG } from './config.js';
import { mulberry32 } from './rng.js';
import { buildWorld, HALF_W, HALF_D } from './world.js';
import { SparkPool, RingPool, DebrisPool, ScorchPool, FlashLights } from './vfx.js';
import { DroneSystem, DRONE_TYPES } from './drones.js';
import { buildPlayer } from './player.js';
import { Sfx } from './audio.js';

const params = new URLSearchParams(location.search);
const $ = (id) => document.getElementById(id);
const FLY = CONFIG.arena.flyHeight;
const PC = CONFIG.player;

// ============================================================ 렌더러 / 장면
let qualityKey = params.get('quality') === 'low' ? 'low' : 'high';
let bloomOn = params.get('bloom') !== '0';
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = CONFIG.look.exposure;
renderer.info.autoReset = false;
$('app').appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x010204);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = CONFIG.look.envIntensity;

const camera = new THREE.PerspectiveCamera(CONFIG.camera.fov, innerWidth / innerHeight, 0.5, 1500);

const world = buildWorld(scene);
const fx = {
  sparks: new SparkPool(scene, CONFIG.fx.sparkPool),
  rings: new RingPool(scene, CONFIG.fx.ringPool),
  scorch: new ScorchPool(scene, CONFIG.fx.scorchPool),
  flashes: new FlashLights(scene, CONFIG.fx.flashLights),
};
fx.debris = new DebrisPool(scene, CONFIG.fx.debrisPool, world.isHole, fx.sparks);
const drones = new DroneSystem(scene);
const player = buildPlayer();
player.root.scale.setScalar(1.2);
scene.add(player.root);
const sfx = new Sfx();

let composer, bloomPass;
function buildPipeline() {
  const Q = CONFIG.quality[qualityKey];
  renderer.setPixelRatio(Math.min(devicePixelRatio, Q.pixelRatioMax));
  world.setShadowSize(Q.shadowMap);
  if (composer) composer.dispose();
  const pr = renderer.getPixelRatio();
  const rt = new THREE.WebGLRenderTarget(innerWidth * pr, innerHeight * pr, { type: THREE.HalfFloatType, samples: Q.msaa });
  composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  bloomPass = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), CONFIG.look.bloomStrength, CONFIG.look.bloomRadius, CONFIG.look.bloomThreshold);
  bloomPass.enabled = bloomOn;
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());
  composer.setPixelRatio(pr);
  composer.setSize(innerWidth, innerHeight);
}
buildPipeline();
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  composer.setSize(innerWidth, innerHeight);
});

// ============================================================ 탄환
class BulletPool {
  constructor(cap, geo, mat) {
    this.cap = cap;
    this.items = [];
    this.im = new THREE.InstancedMesh(geo, mat, cap);
    this.im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.im.frustumCulled = false;
    this.im.count = 0;
    scene.add(this.im);
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._p = new THREE.Vector3(); this._s = new THREE.Vector3(1, 1, 1); this._up = new THREE.Vector3(0, 1, 0);
  }
  spawn(b) { if (this.items.length < this.cap) this.items.push(b); }
  clear() { this.items.length = 0; }
  render(t) {
    let i = 0;
    for (const b of this.items) {
      this._q.setFromAxisAngle(this._up, Math.atan2(b.vx, b.vz));
      const s = b.scale || 1;
      const pulse = b.pulse ? 1 + 0.2 * Math.sin(t * 30 + b.x) : 1;
      this._m.compose(this._p.set(b.x, FLY, b.z), this._q, this._s.set(s * pulse, s * pulse, s * pulse));
      this.im.setMatrixAt(i++, this._m);
    }
    this.im.count = i;
    this.im.instanceMatrix.needsUpdate = true;
  }
}
const pbGeo = new THREE.CylinderGeometry(0.07, 0.07, 1.2, 6);
pbGeo.rotateX(Math.PI / 2);
const playerBullets = new BulletPool(400, pbGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3.2, 1.1) }));
const enemyBullets = new BulletPool(320, new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.6, 0.35, 2.8) }));

// ============================================================ 보급품
const PICKUPS = {
  weapon: { color: new THREE.Color(4, 1.8, 0.3), label: '무기 강화!' },
  repair: { color: new THREE.Color(0.5, 3.4, 0.8), label: '체력 +30' },
  core: { color: new THREE.Color(0.4, 2.4, 4), label: '코어 수리 +40' },
};
const pickupPool = [];
for (let i = 0; i < 10; i++) {
  const g = new THREE.Group();
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  gem.scale.y = 1.4;
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.7, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = -0.95;
  g.add(gem, ring);
  g.visible = false;
  scene.add(g);
  pickupPool.push({ g, gem, ring, active: false });
}
const pickups = [];

// ============================================================ 게임 상태
const EVENTS = [
  { t: 0.3, title: '방어 개시', sub: '3분 동안 반응로 코어를 지켜라', alarm: true },
  { t: 30, title: '경고: 사격 드론 출현', sub: '주황색 드론은 거리를 두고 사격합니다', burst: ['gunner', 3], alarm: true },
  { t: 60, title: '경고: 자폭 드론 접근', sub: '노란 드론은 코어로 돌진해 폭발합니다', burst: ['bomber', 4], alarm: true },
  { t: 90, title: '경고: 중장갑 드론 침공', sub: '느리지만 단단하며 코어를 포격합니다', burst: ['tank', 1], alarm: true },
  { t: 120, title: '엘리트 드론 출현', sub: '보라색 드론은 더 단단하고 빠릅니다', burst: ['gunner', 4, true], alarm: true },
  { t: 150, title: '최종 폭주!', sub: '30초만 더 버텨라', burst: ['scout', 14], alarm: true },
  { t: 170, title: '10초 남음', sub: '끝까지 버텨라' },
];
const PHASES = [[0, '1단계 · 정찰 떼'], [30, '2단계 · 사격 편대'], [60, '3단계 · 자폭 돌격'], [90, '4단계 · 중장갑 침공'], [120, '5단계 · 엘리트 폭주'], [150, '최종 단계 · 대폭주']];
const WEAPONS = [null,
  { shots: [[0, 0]], dmg: 1, interval: 0.11 },
  { shots: [[-0.16, 0], [0.16, 0]], dmg: 1, interval: 0.105 },
  { shots: [[0, 0], [-0.1, -0.08], [0.1, 0.08]], dmg: 1.1, interval: 0.1 },
  { shots: [[0, 0], [-0.12, -0.07], [0.12, 0.07], [-0.18, -0.15], [0.18, 0.15]], dmg: 1.2, interval: 0.095 },
];
const DEBUG_ON = params.has('debug');
const BOT = params.has('bot');
const GOD = params.has('god');

let rand = Math.random;            // 게임 규칙용 (스폰·드롭) — 실행 시드로 재설정
const vrand = mulberry32(4242);     // 순수 연출용 (파편·번개·배선 불꽃)
let runSeed = 0;
const G = {};
let state = 'title';
let fxTime = 0;
const BEST_KEY = 'orbital-deck-defense-best';
let best = 0;
try { best = +localStorage.getItem(BEST_KEY) || 0; } catch (e) { /* 저장소 사용 불가 */ }

function resetRun() {
  runSeed = params.has('seed') ? (+params.get('seed') >>> 0) : ((Date.now() ^ (performance.now() * 1000)) >>> 0);
  rand = mulberry32(runSeed);
  drones.rand = rand;
  drones.clear();
  playerBullets.clear();
  enemyBullets.clear();
  for (const p of pickups) { p.g.visible = false; p.active = false; }
  pickups.length = 0;
  fx.debris.clear();
  fx.scorch.clear();
  Object.assign(G, {
    elapsed: +(params.get('t') || 0), score: 0, kills: 0, combo: 0, comboT: 0, maxCombo: 0,
    hp: PC.hp, coreHp: CONFIG.core.hp, emp: 0, weapon: 1, fireCd: 0, dashCd: 0, dashT: 0, dashX: 0, dashZ: 0,
    invuln: 0, x: 0, z: 9, vx: 0, vz: 0, yaw: Math.PI, spawnAcc: 0.5, eventIdx: 0, overT: 0, result: null,
    empWave: null, shake: 0, coreWarnT: -10, chipKills: [20, 60, 120, 200], chipIdx: 0, chipTimes: [40, 85, 128], chipTimeIdx: 0, alive: true, firing: false,
    hurtFlash: 0, coreFlash: 0, coreBy: {}, zapT: 1.1,
  });
  while (G.eventIdx < EVENTS.length && EVENTS[G.eventIdx].t < G.elapsed) G.eventIdx++;
  player.root.visible = true;
  world.core.setAlive(true);
  world.core.setHealth(1);
  camTarget.set(0, 0, 9);
}

// ============================================================ 입력
const keys = new Set();
const mouse = { x: 0, y: 0, nx: 0, ny: 0, down: false };
const aim = new THREE.Vector3(0, FLY, 0);
const aimPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -FLY);
const raycaster = new THREE.Raycaster();

addEventListener('keydown', (e) => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (e.repeat) { keys.add(e.code); return; }
  keys.add(e.code);
  sfx.init();
  if (state === 'title' && (e.code === 'Enter' || e.code === 'Space')) { startGame(); return; }
  else if (state === 'over' && G.overT > 1.0 && (e.code === 'KeyR' || e.code === 'Enter')) { startGame(); return; }
  else if (state === 'playing' && (e.code === 'KeyP' || e.code === 'Escape')) setPaused(true);
  else if (state === 'paused' && (e.code === 'KeyP' || e.code === 'Escape' || e.code === 'Enter')) setPaused(false);
  else if (state === 'paused' && e.code === 'KeyR') startGame();
  if (state === 'playing') {
    if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') tryDash();
    if (e.code === 'KeyE') tryEmp();
  }
  if (e.code === 'KeyM') { sfx.setMuted(!sfx.muted); toast(sfx.muted ? '소리 꺼짐' : '소리 켜짐'); }
  if (e.code === 'KeyB') { bloomOn = !bloomOn; bloomPass.enabled = bloomOn; toast(bloomOn ? '블룸 켜짐' : '블룸 꺼짐 (기본 화면)'); }
  if (e.code === 'KeyQ') { qualityKey = qualityKey === 'high' ? 'low' : 'high'; buildPipeline(); toast('그래픽 품질: ' + CONFIG.quality[qualityKey].label); }
  if (e.code === 'Backquote' || e.code === 'F2') { debugVisible = !debugVisible; $('debug').classList.toggle('hidden', !debugVisible); }
  if (debugVisible) {
    if (e.code === 'Digit1') toggleClay();
    if (e.code === 'Digit2') { world.debugGroup.visible = !world.debugGroup.visible; }
    if (e.code === 'Digit3') { fx.sparks.uniforms.uDebug.value = 1 - fx.sparks.uniforms.uDebug.value; }
    if (e.code === 'Digit4' && state === 'playing') { G.elapsed = Math.min(CONFIG.match.duration - 1, G.elapsed + 30); }
  }
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => { keys.clear(); mouse.down = false; if (state === 'playing') setPaused(true); });
addEventListener('mousemove', (e) => {
  mouse.x = e.clientX; mouse.y = e.clientY;
  mouse.nx = (e.clientX / innerWidth) * 2 - 1;
  mouse.ny = -(e.clientY / innerHeight) * 2 + 1;
  const ch = $('crosshair');
  ch.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
});
renderer.domElement.addEventListener('mousedown', (e) => {
  sfx.init();
  if (e.button === 0) mouse.down = true;
  if (e.button === 2 && state === 'playing') tryEmp();
});
addEventListener('mouseup', (e) => { if (e.button === 0) mouse.down = false; });
addEventListener('contextmenu', (e) => e.preventDefault());
$('startBtn').addEventListener('click', () => { sfx.init(); startGame(); });
$('restartBtn').addEventListener('click', () => { sfx.init(); startGame(); });
$('titleBtn').addEventListener('click', () => toTitle());
$('resumeBtn').addEventListener('click', () => setPaused(false));
$('pauseRestartBtn').addEventListener('click', () => startGame());

// ============================================================ 디버그 (클레이 뷰 등)
let debugVisible = DEBUG_ON;
$('debug').classList.toggle('hidden', !debugVisible);
let clayOn = false;
const clayMat = new THREE.MeshStandardMaterial({ color: 0xb8b8b8, roughness: 0.9, metalness: 0 });
const clayStore = new Map();
function toggleClay() {
  clayOn = !clayOn;
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (clayOn && o.material && o.material.isMeshStandardMaterial) { clayStore.set(o, o.material); o.material = clayMat; }
    else if (!clayOn && clayStore.has(o)) o.material = clayStore.get(o);
  });
  if (!clayOn) clayStore.clear();
  toast(clayOn ? '클레이 보기' : '일반 보기');
}

// ============================================================ HUD
const hud = {
  hpBar: $('hpBar'), hpText: $('hpText'), coreBar: $('coreBar'), coreText: $('coreText'), timer: $('timer'), phase: $('phase'), timeBar: $('timeBar'),
  score: $('score'), combo: $('combo'), kills: $('kills'), wpn: $('wpn'), dash: $('dash'), dashChip: $('dashChip'), empBar: $('empBar'), empText: $('empText'), empBox: $('empBox'),
  banner: $('banner'), vignette: $('vignette'), coreAlert: $('coreAlert'),
};
const hudCache = {};
function setText(el, key, v) { if (hudCache[key] !== v) { hudCache[key] = v; el.textContent = v; } }
function setStyle(el, key, prop, v) { if (hudCache[key] !== v) { hudCache[key] = v; el.style[prop] = v; } }
let bannerTimer = 0;
function banner(title, sub) {
  hud.banner.innerHTML = `<div class="b-title">${title}</div>${sub ? `<div class="b-sub">${sub}</div>` : ''}`;
  hud.banner.classList.remove('show');
  void hud.banner.offsetWidth;
  hud.banner.classList.add('show');
  bannerTimer = 3.2;
}
let toastTimer = 0;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); toastTimer = 1.4; }
const floatLayer = $('floaters');
function floater(x, y, z, text, cls) {
  const v = new THREE.Vector3(x, y, z).project(camera);
  const el = document.createElement('div');
  el.className = 'floater ' + (cls || '');
  el.textContent = text;
  el.style.left = ((v.x + 1) / 2) * innerWidth + 'px';
  el.style.top = ((1 - v.y) / 2) * innerHeight + 'px';
  floatLayer.appendChild(el);
  setTimeout(() => el.remove(), 900);
}
function fmtTime(s) { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }

function updateHud() {
  const hpF = Math.max(0, G.hp) / PC.hp, cF = Math.max(0, G.coreHp) / CONFIG.core.hp;
  setStyle(hud.hpBar, 'hpw', 'width', (hpF * 100).toFixed(1) + '%');
  setText(hud.hpText, 'hpt', String(Math.ceil(Math.max(0, G.hp))));
  setStyle(hud.coreBar, 'cw', 'width', (cF * 100).toFixed(1) + '%');
  setText(hud.coreText, 'ct', Math.ceil(cF * 100) + '%');
  hud.coreBar.classList.toggle('danger', cF < 0.35);
  hud.hpBar.classList.toggle('danger', hpF < 0.35);
  const rem = CONFIG.match.duration - G.elapsed;
  setText(hud.timer, 'tm', fmtTime(rem));
  hud.timer.classList.toggle('urgent', rem <= 10);
  setStyle(hud.timeBar, 'tb', 'width', ((G.elapsed / CONFIG.match.duration) * 100).toFixed(1) + '%');
  let ph = PHASES[0][1];
  for (const [t, n] of PHASES) if (G.elapsed >= t) ph = n;
  setText(hud.phase, 'ph', ph);
  setText(hud.score, 'sc', G.score.toLocaleString('ko-KR'));
  setText(hud.kills, 'kl', `처치 ${G.kills}`);
  const mult = comboMult();
  setText(hud.combo, 'cb', G.combo >= 3 ? `${G.combo} 연속 · 점수 ×${mult.toFixed(1)}` : '');
  setText(hud.wpn, 'wp', G.weapon >= 4 ? 'Lv.4 (최대)' : `Lv.${G.weapon}`);
  setText(hud.dash, 'ds', G.dashCd <= 0 ? '준비' : G.dashCd.toFixed(1) + '초');
  hud.dashChip.classList.toggle('ready', G.dashCd <= 0);
  setStyle(hud.empBar, 'eb', 'width', G.emp.toFixed(0) + '%');
  setText(hud.empText, 'et', G.emp >= 100 ? '준비 완료 — 우클릭/E' : `${Math.floor(G.emp)}%`);
  hud.empBox.classList.toggle('ready', G.emp >= 100);
  G.hurtFlash = Math.max(0, G.hurtFlash - 0.05);
  const lowHp = hpF < 0.3 ? 0.25 + 0.15 * Math.sin(fxTime * 6) : 0;
  setStyle(hud.vignette, 'vg', 'opacity', Math.min(1, G.hurtFlash + lowHp).toFixed(2));
  G.coreFlash = Math.max(0, G.coreFlash - 0.03);
  setStyle(hud.coreAlert, 'ca', 'opacity', G.coreFlash.toFixed(2));
}
function comboMult() { return 1 + Math.min(3, Math.floor(G.combo / 8) * 0.5); }

// ============================================================ 상태 전환
function show(id, on) { $(id).classList.toggle('hidden', !on); }
function startGame() {
  resetRun();
  state = 'playing';
  show('title', false); show('over', false); show('pause', false); show('hud', true);
  document.body.classList.add('playing');
  mouse.down = false;
  sfx.init();
}
function toTitle() {
  state = 'title';
  resetRun();
  show('over', false); show('pause', false); show('hud', false); show('title', true);
  document.body.classList.remove('playing');
  $('bestTitle').textContent = best.toLocaleString('ko-KR');
}
function setPaused(p) {
  if (p && state === 'playing') { state = 'paused'; show('pause', true); document.body.classList.remove('playing'); }
  else if (!p && state === 'paused') { state = 'playing'; show('pause', false); document.body.classList.add('playing'); }
}
function endGame(result) {
  if (state !== 'playing') return;
  state = 'over';
  G.result = result;
  G.overT = 0;
  mouse.down = false;
  document.body.classList.remove('playing');
  if (result === 'win') {
    const bonus = 5000 + Math.round((G.coreHp / CONFIG.core.hp) * 3000) + Math.round(Math.max(0, G.hp) * 20);
    G.bonus = bonus;
    G.score += bonus;
    // 남은 드론들은 연쇄 폭발
    drones.drones.forEach((d, i) => { d.dieAt = fxTime + 0.2 + i * 0.03 + rand() * 0.3; });
    enemyBullets.clear();
    sfx.win();
    banner('방어 성공!', '드론 제어 신호가 차단되었습니다');
  } else {
    G.bonus = 0;
    sfx.lose();
  }
  const newBest = G.score > best;
  if (newBest) { best = G.score; try { localStorage.setItem(BEST_KEY, String(best)); } catch (e) { /* 무시 */ } }
  const titles = { win: ['방어 성공!', '3분 동안 코어를 지켜 냈습니다. 정거장이 안정을 되찾았습니다.'], core: ['코어 파괴', '반응로 코어가 무너졌습니다. 갑판이 정전되었습니다.'], player: ['방어 요원 쓰러짐', '드론 떼에 둘러싸여 방어선이 무너졌습니다.'] };
  $('overTitle').textContent = titles[result][0];
  $('overTitle').className = result === 'win' ? 'win' : 'lose';
  $('overReason').textContent = titles[result][1];
  $('stScore').textContent = G.score.toLocaleString('ko-KR');
  $('stKills').textContent = String(G.kills);
  $('stTime').textContent = fmtTime(Math.min(CONFIG.match.duration, G.elapsed));
  $('stCombo').textContent = String(G.maxCombo);
  $('stBonus').textContent = G.bonus ? '+' + G.bonus.toLocaleString('ko-KR') : '—';
  $('stBest').textContent = best.toLocaleString('ko-KR');
  $('newBest').classList.toggle('hidden', !newBest);
}

// ============================================================ 전투 동작
function tryDash() {
  if (G.dashCd > 0 || !G.alive) return;
  let dx = 0, dz = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) dz -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) dz += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) dx -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) dx += 1;
  if (!dx && !dz) { dx = Math.sin(G.yaw); dz = Math.cos(G.yaw); }
  const l = Math.hypot(dx, dz);
  G.dashX = dx / l; G.dashZ = dz / l;
  G.dashT = PC.dashTime;
  G.dashCd = PC.dashCooldown;
  G.invuln = Math.max(G.invuln, PC.dashTime + 0.12);
  sfx.dash();
  fx.rings.ring(G.x, 0.05, G.z, 1.6, 0.35, 0.12, [0.4, 1.6, 3]);
}

function tryEmp() {
  if (G.emp < 100 || !G.alive) { if (G.alive) toast('EMP 충전 중…'); return; }
  G.emp = 0;
  G.empWave = { x: G.x, z: G.z, r: 0, hit: new Set() };
  fx.rings.ring(G.x, 0.08, G.z, CONFIG.emp.radius, CONFIG.emp.radius / CONFIG.emp.speed + 0.25, 0.05, [0.6, 2.4, 5]);
  fx.rings.ring(G.x, 0.1, G.z, CONFIG.emp.radius * 0.7, 0.6, 0.15, [1.5, 2.5, 4]);
  fx.sparks.burst(G.x, 1.2, G.z, 80, { speed: [10, 22], up: 0.05, life: [0.3, 0.7], size: [0.05, 0.1], color: [1.2, 3, 5], drag: 3 });
  fx.flashes.flash(G.x, 2, G.z, 160, 0x66ccff);
  G.shake = Math.min(1, G.shake + 0.5);
  sfx.emp();
}

function addScore(n) { G.score += Math.round(n); }

function explode(x, y, z, size, color, debrisColor) {
  const n = Math.round(26 * size + 8);
  fx.sparks.burst(x, y, z, n, { speed: [4 * size + 2, 11 * size + 4], up: 0.35, life: [0.35, 0.9], size: [0.05, 0.11], color, drag: 2.6 });
  fx.sparks.burst(x, y, z, Math.round(10 * size), { speed: [1, 4], up: 0.8, life: [0.8, 1.6], size: [0.08, 0.16], color: [color[0] * 0.5, color[1] * 0.4, color[2] * 0.4], drag: 1.2 });
  fx.rings.ring(x, 0.06, z, 1.7 * size + 0.8, 0.45, 0.09, [color[0] * 0.32, color[1] * 0.32, color[2] * 0.32]);
  fx.rings.ring(x, 0.07, z, 3.2 * size + 1, 0.7, 0.05, [color[0] * 0.12, color[1] * 0.12, color[2] * 0.12]);
  const nd = Math.round(3 + 3 * size);
  for (let i = 0; i < nd; i++) {
    const a = vrand() * Math.PI * 2, s = 2 + vrand() * 6 * Math.sqrt(size);
    fx.debris.spawn(x, y, z, Math.cos(a) * s, 3 + vrand() * 7, Math.sin(a) * s, 0.12 + vrand() * 0.22 * size, vrand() < 0.5 ? debrisColor : [0.55, 0.58, 0.62]);
  }
  fx.flashes.flash(x, y + 0.6, z, 70 * size + 30);
  if (!world.isHole(x, z)) fx.scorch.add(x, z, 1.4 + size * 1.6, vrand() * 6.28);
  const camD = Math.hypot(x - camTarget.x, z - camTarget.z);
  if (camD < 26) G.shake = Math.min(1, G.shake + 0.08 * size);
  sfx.boom(size);
}

function droneDeathFx(d) {
  const sz = { scout: 0.8, gunner: 1.1, bomber: 1.5, tank: 2.4 }[d.type];
  const col = d.elite ? [3.5, 1.0, 4.5] : [4.5, 1.8, 0.45];
  explode(d.x, d.y, d.z, sz, col, d.elite ? [0.5, 0.12, 0.85] : d.T.paint);
}

function killDrone(d, byPlayer) {
  if (d.dead) return;
  drones.kill(d);
  droneDeathFx(d);
  if (d.type === 'bomber') bomberBlast(d, byPlayer);
  if (!byPlayer) return;
  G.kills++;
  G.combo++;
  G.comboT = 2.6;
  G.maxCombo = Math.max(G.maxCombo, G.combo);
  const pts = d.T.score * (d.elite ? 1.5 : 1) * comboMult();
  addScore(pts);
  floater(d.x, d.y + 1, d.z, '+' + Math.round(pts), d.type === 'tank' ? 'big' : '');
  G.emp = Math.min(100, G.emp + d.T.empGain);
  // 보급품
  if (G.chipIdx < G.chipKills.length && G.kills >= G.chipKills[G.chipIdx] && G.weapon < 4) { G.chipIdx++; spawnPickup('weapon', d.x, d.z); }
  else if (d.type === 'tank') spawnPickup(G.weapon < 4 ? 'weapon' : (G.coreHp < CONFIG.core.hp * 0.7 ? 'core' : 'repair'), d.x, d.z);
  else if (rand() < 0.045) {
    const r = rand();
    spawnPickup(r < 0.45 ? 'repair' : r < 0.85 ? 'core' : (G.weapon < 4 ? 'weapon' : 'repair'), d.x, d.z);
  }
}

function bomberBlast(d, byPlayer) {
  const B = d.T.blast;
  fx.rings.ring(d.x, 0.08, d.z, B.radius, 0.4, 0.12, [5, 2, 0.4]);
  for (const o of drones.drones) {
    if (o.dead || o === d) continue;
    if (Math.hypot(o.x - d.x, o.z - d.z) < B.radius) { o.hp -= B.drone; o.flash = 1; if (o.hp <= 0) killDrone(o, byPlayer); }
  }
  if (!byPlayer) {
    if (Math.hypot(G.x - d.x, G.z - d.z) < B.radius) damagePlayer(B.player);
    if (Math.hypot(d.x, d.z) < B.radius + CONFIG.core.radius) damageCore(B.core, d.x, d.z, 'bomber');
  }
}

function damagePlayer(n) {
  if (!G.alive || G.invuln > 0 || state !== 'playing') return;
  if (GOD) n = 0;
  G.hp -= n;
  G.invuln = PC.invulnAfterHit;
  G.hurtFlash = 0.8;
  G.shake = Math.min(1, G.shake + 0.35);
  G.combo = 0;
  sfx.hurt();
  fx.sparks.burst(G.x, 1.2, G.z, 20, { speed: [3, 8], life: [0.2, 0.5], color: [1, 2.5, 4], size: [0.04, 0.08] });
  if (G.hp <= 0) {
    G.alive = false;
    player.root.visible = false;
    explode(G.x, 1, G.z, 2, [1.5, 2.8, 5], [0.85, 0.87, 0.9]);
    endGame('player');
  }
}

function damageCore(n, fromX, fromZ, src = '?') {
  if (state !== 'playing') return;
  G.coreBy[src] = (G.coreBy[src] || 0) + n;
  G.coreHp -= n;
  G.coreFlash = 1;
  sfx.coreHit();
  const a = Math.atan2(fromZ, fromX);
  const px = Math.cos(a) * 1.6, pz = Math.sin(a) * 1.6;
  fx.sparks.burst(px, 2.2, pz, 18, { dir: [Math.cos(a), 0.5, Math.sin(a)], spread: 0.7, speed: [3, 9], life: [0.3, 0.7], color: [1, 3, 5], size: [0.04, 0.08] });
  if (fxTime - G.coreWarnT > 4) { G.coreWarnT = fxTime; toast('코어가 공격받고 있습니다!'); }
  world.core.setHealth(Math.max(0, G.coreHp) / CONFIG.core.hp);
  if (G.coreHp <= 0) {
    world.core.setAlive(false);
    for (let i = 0; i < 5; i++) explode((rand() - 0.5) * 3, 1 + rand() * 3, (rand() - 0.5) * 3, 2.5, [1.5, 3.5, 5], [0.4, 0.45, 0.5]);
    fx.rings.ring(0, 0.1, 0, 14, 1.2, 0.06, [2, 4, 6]);
    G.shake = 1;
    endGame('core');
  }
}

function spawnPickup(kind, x, z) {
  const slot = pickupPool.find((p) => !p.active);
  if (!slot) return;
  slot.active = true;
  slot.kind = kind;
  slot.x = Math.max(-HALF_W + 1.5, Math.min(HALF_W - 1.5, x));
  slot.z = Math.max(-HALF_D + 1.5, Math.min(HALF_D - 1.5, z));
  if (world.isHole(slot.x, slot.z)) { slot.x *= 0.85; slot.z *= 0.85; }
  slot.life = 13;
  slot.g.visible = true;
  slot.gem.material.color.copy(PICKUPS[kind].color);
  slot.ring.material.color.copy(PICKUPS[kind].color).multiplyScalar(0.4);
  pickups.push(slot);
}

function collect(p) {
  p.active = false;
  p.g.visible = false;
  sfx.pickup();
  if (p.kind === 'weapon') G.weapon = Math.min(4, G.weapon + 1);
  if (p.kind === 'repair') G.hp = Math.min(PC.hp, G.hp + 30);
  if (p.kind === 'core') { G.coreHp = Math.min(CONFIG.core.hp, G.coreHp + 40); world.core.setHealth(G.coreHp / CONFIG.core.hp); }
  floater(p.x, 2, p.z, PICKUPS[p.kind].label, 'pick');
  fx.rings.ring(p.x, 0.06, p.z, 2, 0.4, 0.1, [PICKUPS[p.kind].color.r * 0.5, PICKUPS[p.kind].color.g * 0.5, PICKUPS[p.kind].color.b * 0.5]);
  addScore(50);
}

// ============================================================ 생성 감독
function spawnGroup(forceType, n, elite) {
  const t = G.elapsed;
  const D = CONFIG.director;
  let type = forceType;
  if (!type) {
    const w = {
      scout: 1,
      gunner: t > 25 ? Math.min(0.55, (t - 25) / 50) : 0,
      bomber: t > 55 ? Math.min(0.4, (t - 55) / 60) : 0,
      tank: t > 85 ? 0.05 + (t - 85) / 1200 : 0,
    };
    let sum = 0;
    for (const k in w) sum += w[k];
    let r = rand() * sum;
    for (const k in w) { r -= w[k]; if (r <= 0) { type = k; break; } }
    type = type || 'scout';
  }
  if (type === 'tank' && drones.counts.tank >= (t < 120 ? 2 : 4)) type = 'gunner'; // 중장갑 동시 수 제한
  const count = n || (type === 'scout' ? 1 + Math.floor(rand() * (t > 60 ? 4 : 3)) : type === 'tank' ? 1 : 1 + Math.floor(rand() * 2));
  // 플레이어와 너무 가까운 스폰 지점은 피한다
  const pts = world.spawnPoints.filter((p) => Math.hypot((p.inner ? p.inner.x : p.x) - G.x, (p.inner ? p.inner.z : p.z) - G.z) > 9);
  const sp = pts[Math.floor(rand() * pts.length)] || world.spawnPoints[0];
  const isElite = elite || (t >= D.eliteFrom && rand() < D.eliteChance);
  const hpMul = 1 + t * D.hpGrowthPerSec;
  // 편대 단위로 목표를 정한다. 코어를 노리는 정찰 편대는 조금 느려 요격할 틈을 준다.
  let target = 'player';
  if (type === 'bomber' || type === 'tank') target = 'core';
  else if (type === 'scout') target = rand() < 0.25 ? 'core' : 'player';
  const speedMul = type === 'scout' && target === 'core' ? 0.78 : 1;
  for (let i = 0; i < count; i++) {
    const delay = i * 0.22;
    let d;
    if (sp.kind === 'hole' && type !== 'tank') {
      const ox = (rand() - 0.5) * 1.6, oz = (rand() - 0.5) * 1.6;
      d = drones.spawn(type, { x: sp.x + ox, y: -7, z: sp.z + oz, ex: sp.x + ox, ez: sp.z + oz, from: 'hole', enterDur: 1.2, delay, hpMul, speedMul, elite: isElite, target });
      if (d && i === 0) fx.rings.ring(sp.x, 0.05, sp.z, 2.4, 0.9, 0.08, [3, 0.4, 0.2]);
    } else {
      const b = sp.kind === 'breach' ? sp : world.breachPoints[Math.floor(rand() * world.breachPoints.length)];
      const side = (rand() - 0.5) * 2.2;
      const tx = -(b.inner.z - b.z), tz = (b.inner.x - b.x);
      const tl = Math.hypot(tx, tz) || 1;
      d = drones.spawn(type, { x: b.outer.x + (tx / tl) * side, y: FLY + 2.5, z: b.outer.z + (tz / tl) * side, ex: b.inner.x + (tx / tl) * side, ez: b.inner.z + (tz / tl) * side, from: 'breach', enterDur: type === 'tank' ? 2.4 : 1.2, delay, hpMul, speedMul, elite: isElite, target });
      if (d && i === 0) fx.rings.ring(b.inner.x, 0.05, b.inner.z, 2.2, 0.8, 0.08, [3, 0.4, 0.2]);
    }
  }
}

function director(dt) {
  const t = G.elapsed, D = CONFIG.director;
  while (G.eventIdx < EVENTS.length && t >= EVENTS[G.eventIdx].t) {
    const ev = EVENTS[G.eventIdx++];
    banner(ev.title, ev.sub);
    if (ev.alarm) sfx.alarm();
    if (ev.burst) spawnGroup(ev.burst[0], ev.burst[1], ev.burst[2]);
  }
  // 무기 성장이 난이도를 따라가도록, 정해진 시각까지 무기 레벨이 뒤처지면 보급 칩을 투하한다.
  if (G.chipTimeIdx < G.chipTimes.length && t >= G.chipTimes[G.chipTimeIdx]) {
    G.chipTimeIdx++;
    if (G.weapon < G.chipTimeIdx + 1) {
      for (let k = 0; k < 8; k++) {
        const a = rand() * Math.PI * 2, r = 3.5 + rand() * 2;
        const x = G.x + Math.cos(a) * r, z = G.z + Math.sin(a) * r;
        if (!world.isHole(x, z) && Math.hypot(x, z) > 4) { spawnPickup('weapon', x, z); toast('보급 투하: 무기 강화 칩'); break; }
      }
    }
  }
  let rate = D.baseRate + t * D.rateGrowth;
  if (t >= 150) rate *= D.finalBoost;
  const cap = D.baseCap + t * D.capGrowth;
  G.spawnAcc += rate * dt;
  while (G.spawnAcc >= 1) {
    G.spawnAcc -= 1;
    if (drones.drones.length < cap) spawnGroup();
  }
}

// ============================================================ 플레이어 / 충돌
function resolvePlayer() {
  const r = PC.radius;
  for (const c of world.circles) {
    const dx = G.x - c.x, dz = G.z - c.z, rr = c.r + r;
    const d2 = dx * dx + dz * dz;
    if (d2 < rr * rr) { const d = Math.sqrt(d2) || 0.01; G.x = c.x + (dx / d) * rr; G.z = c.z + (dz / d) * rr; }
  }
  { const rr = CONFIG.core.radius + r, d = Math.hypot(G.x, G.z); if (d < rr) { G.x = (G.x / (d || 1)) * rr; G.z = (G.z / (d || 1)) * rr; } }
  for (const b of world.holeBoxes) {
    const cx = Math.max(b.minX, Math.min(b.maxX, G.x)), cz = Math.max(b.minZ, Math.min(b.maxZ, G.z));
    const dx = G.x - cx, dz = G.z - cz, d2 = dx * dx + dz * dz;
    if (d2 < r * r) {
      if (d2 > 1e-8) { const d = Math.sqrt(d2); G.x = cx + (dx / d) * r; G.z = cz + (dz / d) * r; }
      else {
        const pen = [G.x - b.minX, b.maxX - G.x, G.z - b.minZ, b.maxZ - G.z];
        const m = pen.indexOf(Math.min(...pen));
        if (m === 0) G.x = b.minX - r; else if (m === 1) G.x = b.maxX + r; else if (m === 2) G.z = b.minZ - r; else G.z = b.maxZ + r;
      }
    }
  }
  const lx = HALF_W - 0.9, lz = HALF_D - 0.9;
  G.x = Math.max(-lx, Math.min(lx, G.x));
  G.z = Math.max(-lz, Math.min(lz, G.z));
}

function nearestDrone() {
  let best = null, bd = 1e9;
  for (const d of drones.drones) {
    if (d.dead || d.state !== 'active') continue;
    const dd = Math.hypot(d.x - G.x, d.z - G.z);
    if (dd < bd) { bd = dd; best = d; }
  }
  return best;
}

function updatePlayer(dt) {
  let ix = 0, iz = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) iz -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) iz += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1;
  if (BOT) { const a = G.elapsed * 0.5; const tx = Math.cos(a) * 10, tz = Math.sin(a) * 8 + 2; ix = tx - G.x; iz = tz - G.z; }
  const il = Math.hypot(ix, iz);
  if (il > 1) { ix /= il; iz /= il; }
  const k = Math.min(1, dt * 14);
  G.vx += (ix * PC.speed - G.vx) * k;
  G.vz += (iz * PC.speed - G.vz) * k;
  if (G.dashT > 0) {
    G.dashT -= dt;
    const ds = PC.dashDistance / PC.dashTime;
    G.vx = G.dashX * ds; G.vz = G.dashZ * ds;
    fx.sparks.burst(G.x, 0.9, G.z, 4, { speed: [0.5, 2], life: [0.2, 0.4], size: [0.06, 0.1], color: [0.6, 2, 4], drag: 4 });
    if (G.dashT <= 0) { G.vx *= 0.35; G.vz *= 0.35; }
  }
  G.x += G.vx * dt;
  G.z += G.vz * dt;
  resolvePlayer();
  G.dashCd = Math.max(0, G.dashCd - dt);
  G.invuln = Math.max(0, G.invuln - dt);

  // 조준
  raycaster.setFromCamera({ x: mouse.nx, y: mouse.ny }, camera);
  if (!raycaster.ray.intersectPlane(aimPlane, aim)) aim.set(G.x + Math.sin(G.yaw), FLY, G.z + Math.cos(G.yaw));
  if (BOT) {
    const n = nearestDrone(); if (n) aim.set(n.x, FLY, n.z);
    if (G.emp >= 100 && drones.drones.filter((d) => !d.dead && Math.hypot(d.x - G.x, d.z - G.z) < 11).length >= 6) tryEmp();
  }
  const ax = aim.x - G.x, az = aim.z - G.z;
  if (Math.hypot(ax, az) > 0.3) {
    const want = Math.atan2(ax, az);
    let dy = want - G.yaw;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    G.yaw += dy * Math.min(1, dt * 22);
  }

  // 사격
  const W = WEAPONS[G.weapon];
  G.fireCd -= dt;
  G.firing = (mouse.down || BOT) && G.alive;
  if (G.firing && G.fireCd <= 0) {
    G.fireCd = W.interval;
    const sy = Math.sin(G.yaw), cy = Math.cos(G.yaw);
    const mx = G.x + cy * 0.36 + sy * 1.5, mz = G.z - sy * 0.36 + cy * 1.5;
    for (const [off, ang] of W.shots) {
      const a = G.yaw + ang + (rand() - 0.5) * 0.03;
      const bx = mx + cy * off, bz = mz - sy * off;
      playerBullets.spawn({ x: bx, z: bz, vx: Math.sin(a) * PC.bulletSpeed, vz: Math.cos(a) * PC.bulletSpeed, life: PC.bulletLife, dmg: W.dmg });
    }
    fx.sparks.burst(mx, FLY, mz, 3, { dir: [sy, 0.1, cy], spread: 0.35, speed: [4, 9], life: [0.06, 0.14], size: [0.05, 0.09], color: [5, 3, 1], drag: 6 });
    sfx.shot();
  }

  // 모델 반영
  player.root.position.set(G.x, 0, G.z);
  player.root.rotation.y = G.yaw;
  const sp01 = Math.min(1, Math.hypot(G.vx, G.vz) / PC.speed);
  player.animate(fxTime, sp01, G.firing, dt);
  const showShield = G.invuln > 0 && G.alive;
  player.shield.visible = showShield;
  player.shieldMat.uniforms.uA.value = showShield ? (G.dashT > 0 ? 1.2 : 0.5 + 0.5 * Math.sin(fxTime * 30)) : 0;
  player.body.visible = !(G.invuln > 0 && G.dashT <= 0 && Math.sin(fxTime * 40) > 0.6);
  player.laser.scale.z = Math.max(0.4, Math.min(25, (Math.hypot(ax, az) - 1.6) / 1.2));
}

function updateBullets(dt) {
  // 플레이어 탄
  const pb = playerBullets.items;
  for (let i = pb.length - 1; i >= 0; i--) {
    const b = pb[i];
    b.life -= dt;
    const steps = 2; // 고속 탄의 터널링 방지
    let hit = false;
    for (let s = 0; s < steps && !hit; s++) {
      b.x += (b.vx * dt) / steps;
      b.z += (b.vz * dt) / steps;
      for (const d of drones.drones) {
        if (d.dead || d.y < 0.2) continue;
        const rr = d.T.radius + 0.2;
        const dx = d.x - b.x, dz = d.z - b.z;
        if (dx * dx + dz * dz < rr * rr) {
          d.hp -= b.dmg;
          d.flash = 1;
          const l = Math.hypot(b.vx, b.vz);
          fx.sparks.burst(b.x, FLY, b.z, 6, { dir: [-b.vx / l, 0.3, -b.vz / l], spread: 0.8, speed: [3, 9], life: [0.12, 0.35], size: [0.04, 0.07], color: [5, 2.5, 0.8], drag: 4 });
          sfx.hit();
          if (d.hp <= 0) killDrone(d, true);
          hit = true;
          break;
        }
      }
      if (!hit) for (const c of world.circles) {
        if (!c.bullets) continue;
        const dx = c.x - b.x, dz = c.z - b.z;
        if (dx * dx + dz * dz < c.r * c.r) {
          const nx = -dx, nz = -dz, l = Math.hypot(nx, nz) || 1;
          fx.sparks.burst(b.x, FLY, b.z, 5, { dir: [nx / l, 0.4, nz / l], spread: 0.7, speed: [2, 7], life: [0.1, 0.3], size: [0.03, 0.06], color: [4, 2.5, 1], drag: 4 });
          hit = true; break;
        }
      }
      if (!hit && Math.hypot(b.x, b.z) < 1.4) hit = true; // 코어 기둥
    }
    if (hit || b.life <= 0 || Math.abs(b.x) > HALF_W + 6 || Math.abs(b.z) > HALF_D + 6) pb.splice(i, 1);
  }
  // 적 탄
  const eb = enemyBullets.items;
  for (let i = eb.length - 1; i >= 0; i--) {
    const b = eb[i];
    b.life -= dt;
    b.x += b.vx * dt;
    b.z += b.vz * dt;
    let hit = false;
    if (G.alive && Math.hypot(b.x - G.x, b.z - G.z) < PC.radius + 0.25) {
      if (G.invuln <= 0) { damagePlayer(b.dmg); hit = true; }
    }
    // 코어 보호막은 플레이어를 노린 유탄을 흡수한다. 코어를 직접 겨냥한 중장갑 포격만 피해를 준다.
    if (!hit && Math.hypot(b.x, b.z) < CONFIG.core.radius) { if (b.coreDmg > 0) damageCore(b.coreDmg, b.x, b.z, 'tank'); hit = true; }
    if (!hit) for (const c of world.circles) {
      if (!c.bullets) continue;
      if (Math.hypot(c.x - b.x, c.z - b.z) < c.r + 0.2) { hit = true; break; }
    }
    if (G.empWave && Math.hypot(b.x - G.empWave.x, b.z - G.empWave.z) < G.empWave.r) hit = true;
    if (hit) fx.sparks.burst(b.x, FLY, b.z, 8, { speed: [2, 6], life: [0.15, 0.4], size: [0.05, 0.08], color: [3.5, 0.4, 3], drag: 4 });
    if (hit || b.life <= 0 || Math.abs(b.x) > HALF_W + 6 || Math.abs(b.z) > HALF_D + 6) eb.splice(i, 1);
  }
}

function enemyFire(d, dx, dz) {
  const F = d.T.fire;
  let tx = dx, tz = dz;
  let toCore = false;
  if (d.type === 'tank' && d.target === 'core' && Math.hypot(G.x - d.x, G.z - d.z) > 9) { const l = Math.hypot(d.x, d.z) || 1; tx = -d.x / l; tz = -d.z / l; toCore = true; }
  const n = d.type === 'tank' ? F.spread : d.elite ? 2 : 1;
  const base = Math.atan2(tx, tz);
  const sy = Math.sin(d.yaw), cy = Math.cos(d.yaw);
  const ox = d.x + sy * (d.T.radius + 0.25), oz = d.z + cy * (d.T.radius + 0.25);
  for (let i = 0; i < n; i++) {
    const a = base + (n > 1 ? (i - (n - 1) / 2) * 0.16 : 0) + (rand() - 0.5) * 0.06;
    const spd = F.speed * (d.elite ? 1.2 : 1) * (d.elite && d.type === 'gunner' ? 1 - i * 0.15 : 1);
    enemyBullets.spawn({ x: ox, z: oz, vx: Math.sin(a) * spd, vz: Math.cos(a) * spd, life: 3.2, dmg: F.dmg, coreDmg: toCore ? (F.coreDmg ?? F.dmg) : 0, pulse: true, scale: d.type === 'tank' ? 1.4 : 1 });
  }
  fx.sparks.burst(ox, FLY, oz, 5, { dir: [sy, 0.2, cy], spread: 0.5, speed: [3, 7], life: [0.1, 0.25], size: [0.05, 0.08], color: [3.5, 0.4, 3], drag: 5 });
  sfx.enemyShot();
}

const droneCtx = {
  dt: 0, speedMul: 1, player: { x: 0, z: 0, alive: true }, circles: world.circles,
  fire: enemyFire,
  contact(d, what) {
    const C = d.T.contact;
    killDrone(d, false);
    if (what === 'player') damagePlayer(C.player); else damageCore(C.core, d.x, d.z, 'scout');
  },
  detonate(d) { killDrone(d, false); },
};

function updatePickups(dt) {
  for (let i = pickups.length - 1; i >= 0; i--) {
    const p = pickups[i];
    p.life -= dt;
    const dx = G.x - p.x, dz = G.z - p.z, d = Math.hypot(dx, dz);
    if (d < 4 && G.alive) { p.x += (dx / d) * dt * 10; p.z += (dz / d) * dt * 10; }
    p.g.position.set(p.x, 1.0 + Math.sin(fxTime * 3 + i) * 0.15, p.z);
    p.gem.rotation.y = fxTime * 2.5;
    p.g.visible = p.life > 3 || Math.sin(fxTime * 18) > 0;
    if (d < 1.2 && G.alive) { collect(p); pickups.splice(i, 1); continue; }
    if (p.life <= 0) { p.active = false; p.g.visible = false; pickups.splice(i, 1); }
  }
}

function updateEmp(dt) {
  const w = G.empWave;
  if (!w) return;
  w.r += CONFIG.emp.speed * dt;
  for (const d of drones.drones) {
    if (d.dead || w.hit.has(d.id)) continue;
    if (Math.hypot(d.x - w.x, d.z - w.z) < w.r) {
      w.hit.add(d.id);
      d.hp -= CONFIG.emp.damage;
      d.flash = 1;
      d.stun = CONFIG.emp.stun;
      d.arm = -1;
      fx.sparks.burst(d.x, d.y, d.z, 6, { speed: [2, 5], life: [0.2, 0.5], size: [0.03, 0.06], color: [1, 3, 5] });
      if (d.hp <= 0) killDrone(d, true);
    }
  }
  if (w.r > CONFIG.emp.radius) G.empWave = null;
}

// ============================================================ 카메라
const camTarget = new THREE.Vector3(0, 0, 9);
const camWant = new THREE.Vector3();
function updateCamera(dt) {
  const C = CONFIG.camera;
  if (state === 'title') {
    const a = fxTime * 0.08;
    camera.position.set(Math.sin(a) * 30, 24, Math.cos(a) * 30);
    camera.lookAt(0, 0, 0);
    return;
  }
  let lx = (aim.x - G.x) * C.lead, lz = (aim.z - G.z) * C.lead;
  const ll = Math.hypot(lx, lz);
  if (ll > C.maxLead) { lx *= C.maxLead / ll; lz *= C.maxLead / ll; }
  camWant.set(G.x + lx, 0, G.z + lz);
  camWant.x = Math.max(-HALF_W + 12, Math.min(HALF_W - 12, camWant.x));
  camWant.z = Math.max(-HALF_D + 6, Math.min(HALF_D - 2, camWant.z));
  camTarget.lerp(camWant, 1 - Math.exp(-C.follow * dt));
  G.shake = Math.max(0, (G.shake || 0) - dt * 1.8);
  const s = (G.shake || 0) ** 2 * 0.9;
  const t = fxTime * 37;
  const sx = s * (Math.sin(t) * 0.6 + Math.sin(t * 2.3) * 0.4), sz = s * (Math.cos(t * 1.3) * 0.6 + Math.sin(t * 3.1) * 0.4);
  camera.position.set(camTarget.x + sx, C.height, camTarget.z + C.back + sz);
  camera.lookAt(camTarget.x + sx * 0.5, 0, camTarget.z + sz * 0.5);
}

// ============================================================ 메인 루프
// 코어 방어 장치: 일정 주기로 코어에 가장 가까운 드론에 전격을 쏜다 (점수 없음).
const ZAP = { interval: 1.1, range: 7.5, damage: 2.6 };
function coreDefense(dt) {
  G.zapT = (G.zapT ?? ZAP.interval) - dt;
  if (G.zapT > 0 || G.coreHp <= 0) return;
  let tgt = null, bd = ZAP.range;
  for (const d of drones.drones) {
    if (d.dead || d.state !== 'active') continue;
    const dd = Math.hypot(d.x, d.z) - d.T.radius;
    if (dd < bd) { bd = dd; tgt = d; }
  }
  if (!tgt) { G.zapT = 0.15; return; }
  G.zapT = ZAP.interval;
  // 번개: 꺾인 선분을 따라 짧게 머무는 불꽃을 깐다
  const sx = 0, sy = 4.0, sz = 0, ex = tgt.x, ey = tgt.y, ez = tgt.z;
  const segs = 9;
  let px = sx, py = sy, pz = sz;
  for (let i = 1; i <= segs; i++) {
    const k = i / segs, j = i < segs ? 0.45 : 0, rand = vrand;
    const nx = sx + (ex - sx) * k + (rand() - 0.5) * j, ny = sy + (ey - sy) * k + (rand() - 0.5) * j, nz = sz + (ez - sz) * k + (rand() - 0.5) * j;
    for (let s = 0; s < 4; s++) {
      const u = s / 4;
      fx.sparks.emit(px + (nx - px) * u, py + (ny - py) * u, pz + (nz - pz) * u, 0, 0.3, 0, 0.16, 0.07, 1, 1.2, 3.2, 6);
    }
    px = nx; py = ny; pz = nz;
  }
  fx.sparks.burst(ex, ey, ez, 10, { speed: [2, 6], life: [0.15, 0.4], size: [0.04, 0.07], color: [1, 3, 5] });
  tgt.hp -= ZAP.damage;
  tgt.flash = 1;
  sfx.hit();
  if (tgt.hp <= 0) killDrone(tgt, false);
}

function updatePlaying(dt) {
  G.elapsed += dt;
  if (G.elapsed >= CONFIG.match.duration) { G.elapsed = CONFIG.match.duration; endGame('win'); return; }
  director(dt);
  updatePlayer(dt);
  droneCtx.dt = dt;
  droneCtx.speedMul = 1 + G.elapsed * CONFIG.director.speedGrowthPerSec;
  droneCtx.player.x = G.x; droneCtx.player.z = G.z; droneCtx.player.alive = G.alive;
  drones.update(droneCtx);
  updateBullets(dt);
  updateEmp(dt);
  coreDefense(dt);
  updatePickups(dt);
  drones.compact();
  if (G.comboT > 0) { G.comboT -= dt; if (G.comboT <= 0) G.combo = 0; }
}

function updateOver(dt) {
  G.overT += dt;
  // 승리 시 남은 드론 연쇄 폭발
  for (const d of drones.drones) if (!d.dead && d.dieAt > 0 && fxTime >= d.dieAt) { drones.kill(d); droneDeathFx(d); }
  drones.compact();
  droneCtx.dt = dt * 0.3;
  droneCtx.player.alive = false;
  if (G.result !== 'win') drones.update(droneCtx);
  for (const b of playerBullets.items) { b.x += b.vx * dt; b.z += b.vz * dt; b.life -= dt; }
  playerBullets.items = playerBullets.items.filter((b) => b.life > 0);
  if (G.alive) { player.animate(fxTime, 0, false, dt); player.shield.visible = false; player.body.visible = true; }
  if (G.overT > 1.6 && $('over').classList.contains('hidden')) { show('over', true); show('hud', false); }
  updateHud();
}

let last = performance.now();
let fpsAcc = 0, fpsN = 0, fps = 0, dbgT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const rawDt = (now - last) / 1000;
  last = now;
  const dt = Math.min(0.05, Math.max(0, rawDt));
  if (state !== 'paused') fxTime += dt;
  if (state === 'playing') { updatePlaying(dt); updateHud(); }
  else if (state === 'over') updateOver(dt);
  else if (state === 'title') { player.root.position.set(G.x, 0, G.z); player.root.rotation.y = Math.PI; player.animate(fxTime, 0, false, dt); }

  if (state !== 'paused') {
    world.update(fxTime, dt, fx, vrand);
    fx.debris.update(dt);
  }
  fx.sparks.update(fxTime);
  fx.rings.update(fxTime);
  fx.flashes.update(fxTime);
  drones.render(fxTime);
  playerBullets.render(fxTime);
  enemyBullets.render(fxTime);
  updateCamera(dt);
  renderer.info.reset();
  composer.render();

  if (bannerTimer > 0) { bannerTimer -= dt; if (bannerTimer <= 0) hud.banner.classList.remove('show'); }
  if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) $('toast').classList.remove('show'); }
  fpsAcc += rawDt; fpsN++;
  if (fpsAcc > 0.5) { fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; }
  dbgT -= dt;
  if (debugVisible && dbgT <= 0) {
    dbgT = 0.25;
    const c = drones.counts;
    $('debug').innerHTML = [
      `FPS ${fps.toFixed(0)} · 품질 ${CONFIG.quality[qualityKey].label} · 블룸 ${bloomOn ? '켬' : '끔'}`,
      `시드 ${runSeed} · 경과 ${(G.elapsed || 0).toFixed(1)}초`,
      `드론 ${drones.drones.length} (정찰 ${c.scout} / 사격 ${c.gunner} / 자폭 ${c.bomber} / 중장갑 ${c.tank})`,
      `탄 ${playerBullets.items.length} / 적탄 ${enemyBullets.items.length} · 불꽃 풀 ${fx.sparks.liveEstimate()}/${fx.sparks.cap}`,
      `드로우콜 ${renderer.info.render.calls} · 삼각형 ${(renderer.info.render.triangles / 1000).toFixed(0)}k`,
      `<span class="dim">[1] 클레이 ${clayOn ? '●' : '○'}  [2] 충돌체/스폰 ${world.debugGroup.visible ? '●' : '○'}  [3] 불꽃 오버드로 ${fx.sparks.uniforms.uDebug.value ? '●' : '○'}  [4] +30초  [B] 블룸  [Q] 품질</span>`,
    ].join('<br>');
  }
}

resetRun();
$('bestTitle').textContent = best.toLocaleString('ko-KR');
$('loading').classList.add('hidden');
if (params.has('autostart')) startGame();
requestAnimationFrame(frame);
window.__game = { G, get state() { return state; }, drones, fx, startGame, endGame };
