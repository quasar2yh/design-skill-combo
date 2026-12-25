// 반응로 지킴이 — 3D 탑다운 슈터 (three.js)
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SFX } from './audio.js';
import { InstGroup, Particles, flashMaterial } from './fx.js';
import { ARENA, CRATES, REACTOR_R, GATES, buildWorld, makePlayer, makeBoss, enemyGeos, glowMat, radialTexture } from './world.js';

// =====================================================================
// 설정값 (기획서 1차 사양 기준, 조정한 값은 주석에 표시)
// =====================================================================
const CFG = {
  player: {
    hp: 5, speed: 7, accelTime: 0.08, radius: 0.45, hurtRadius: 0.36,
    fireRate: 8, bulletSpeed: 30, spreadDeg: 2, bulletLife: 0.8, bulletDmg: 1,
    dashDist: 6, dashTime: 0.15, dashCd: 2, hurtIframes: 1.0,
  },
  cam: { pitchDeg: 55, height: 18, lead: 2, follow: 7, fov: 45 },
  enemy: {
    charger: { hp: 2, speed: 5, radius: 0.5, score: 100, accel: 16, color: 0xff3a3a },
    mini: { hp: 1, speed: 5.5, radius: 0.36, score: 50, accel: 18, color: 0xff5a4a },
    sniper: { hp: 3, speed: 3, radius: 0.5, score: 250, accel: 10, color: 0xff3df0, range: 12, aimTime: 1.2, lockTime: 0.35, bulletSpeed: 22 },
    splitter: { hp: 4, speed: 4, radius: 0.66, score: 200, accel: 10, color: 0xffd23a },
  },
  boss: { hp: 240, speed: 2, radius: 1.75, score: 5000 }, // 기획 120 → 240: 강화 2–3개를 받은 상태에서 15초 만에 끝나 긴장감이 없었음
  restTime: 2.5,   // 웨이브 정리 후 휴식 → 강화 카드
  leadIn: 1.8,     // 카드 선택 후 첫 적 등장까지
  maxAlive: 48,
};

const WAVES = [
  { charger: 8 },
  { charger: 10, sniper: 2 },
  { splitter: 4, charger: 8 },
  { charger: 10, sniper: 4, splitter: 4 },
  { charger: 12, sniper: 6, splitter: 6 },
  { boss: 1 },
];
const BURST = [[2, 3, 1.6], [2, 3, 1.45], [3, 4, 1.35], [3, 4, 1.2], [3, 5, 1.05]];
const COMBAT_WAVES = WAVES.length - 1;

const STEP = 1 / 120;
const GUN_Y = 1.0;
const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const TEST = new URLSearchParams(location.search).has('test');

// =====================================================================
// 렌더러, 씬, 카메라
// =====================================================================
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
let pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);
renderer.setPixelRatio(pixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(CFG.cam.fov, window.innerWidth / window.innerHeight, 0.5, 400);
const CAM_BACK = CFG.cam.height / Math.tan(CFG.cam.pitchDeg * DEG);

const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.75, 0.4, 0.86);
composer.addPass(bloom);
composer.addPass(new OutputPass());

const world = buildWorld(scene);
const sfx = new SFX();

// 화면 오버레이(화면 밖 적 화살표, 조준점)
const overlay = document.getElementById('overlay');
const octx = overlay.getContext('2d');

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  camera.aspect = w / h;
  camera.fov = camera.aspect < 1 ? 62 : CFG.cam.fov;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(w, h, false);
  composer.setPixelRatio(pixelRatio);
  composer.setSize(w, h);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  overlay.width = w * dpr; overlay.height = h * dpr;
  octx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

// =====================================================================
// 모델과 인스턴스 그룹
// =====================================================================
const P3 = makePlayer();
scene.add(P3.root);
// 플레이어 위치·조준 방향을 알려 주는 바닥 링
const footRing = new THREE.Group();
{
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x3ee6ff).multiplyScalar(0.55), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.82, 0.9, 40).rotateX(-Math.PI / 2), m);
  const tri = new THREE.Shape(); tri.moveTo(0, 1.35); tri.lineTo(-0.2, 1.0); tri.lineTo(0.2, 1.0); tri.closePath();
  const arrow = new THREE.Mesh(new THREE.ShapeGeometry(tri).rotateX(Math.PI / 2), m);
  footRing.add(ring, arrow);
  footRing.position.y = 0.03;
  scene.add(footRing);
}
const BOSS3 = makeBoss();
scene.add(BOSS3.root);

const G = enemyGeos();
const bodyMat = (hex) => flashMaterial({ color: hex, roughness: 0.45, metalness: 0.55, flatShading: true });
const R = {
  chargerBody: new InstGroup(scene, G.chargerBody, bodyMat(0x8a7472), 120, { flash: true, shadow: true }),
  chargerEye: new InstGroup(scene, G.chargerEye, glowMat(0xff2a2a, 2.6), 120),
  sniperBody: new InstGroup(scene, G.sniperBody, bodyMat(0x7a6a80), 20, { flash: true, shadow: true }),
  sniperEye: new InstGroup(scene, G.sniperEye, glowMat(0xff3df0, 3.0), 20),
  splitterBody: new InstGroup(scene, G.splitterBody, bodyMat(0x8a8470), 20, { flash: true, shadow: true }),
  splitterEye: new InstGroup(scene, G.splitterEye, glowMat(0xffd23a, 2.8), 20),
};
// 탄: 내 탄 시안, 적 탄 주황
const pbGeo = new THREE.BoxGeometry(0.11, 0.11, 1.0); pbGeo.translate(0, 0, -0.25);
R.pBullet = new InstGroup(scene, pbGeo, glowMat(0x3ee6ff, 2.3), 420);
const pbGlowGeo = new THREE.PlaneGeometry(0.5, 1.6); pbGlowGeo.rotateX(-Math.PI / 2); pbGlowGeo.translate(0, 0, -0.35);
const softTex = radialTexture();
R.pBulletGlow = new InstGroup(scene, pbGlowGeo, new THREE.MeshBasicMaterial({ map: softTex, color: new THREE.Color(0x3ee6ff).multiplyScalar(0.7), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 420);
const ebGeo = new THREE.IcosahedronGeometry(0.2, 1);
R.eBullet = new InstGroup(scene, ebGeo, glowMat(0xff7a1a, 1.9), 420);
const ebHaloGeo = new THREE.PlaneGeometry(1.15, 1.15); ebHaloGeo.rotateX(-Math.PI / 2);
R.eBulletHalo = new InstGroup(scene, ebHaloGeo, new THREE.MeshBasicMaterial({ map: softTex, color: new THREE.Color(0xff7a1a).multiplyScalar(1.1), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 420);
R.eBulletHalo.mesh.renderOrder = 3;
// 저격 조준선
const laserGeo = new THREE.BoxGeometry(1, 1, 1); laserGeo.translate(0, 0, 0.5);
// 가산 혼합이면 푸른 바닥 위에서 분홍으로 보여서, 불투명 빨강으로 그리고 블룸으로 빛나게 한다
R.laser = new InstGroup(scene, laserGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 24, { color: true });
const dotGeo = new THREE.RingGeometry(0.25, 0.42, 20); dotGeo.rotateX(-Math.PI / 2);
R.laserDot = new InstGroup(scene, dotGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), 24, { color: true });

const sparks = new Particles(scene, 700, 'spark');
const debris = new Particles(scene, 220, 'debris');
const rings = new Particles(scene, 40, 'ring');

// 총구 섬광
const flashTex = radialTexture('rgba(220,255,255,1)', 'rgba(62,230,255,0)');
const muzzleMat = new THREE.MeshBasicMaterial({ map: flashTex, color: new THREE.Color(0xbff8ff).multiplyScalar(2.2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
const muzzleGeo = new THREE.PlaneGeometry(1, 1); muzzleGeo.rotateX(-Math.PI / 2);
const muzzleFx = [0, 1].map(() => { const m = new THREE.Mesh(muzzleGeo, muzzleMat); m.visible = false; m.renderOrder = 4; scene.add(m); return { mesh: m, t: 0 }; });
const muzzleLight = new THREE.PointLight(0x3ee6ff, 0, 7, 2);
scene.add(muzzleLight);

// 대시 잔상
const ghostMats = [];
const ghosts = [];
for (let i = 0; i < 6; i++) {
  const mat = new THREE.MeshBasicMaterial({ color: 0x3ee6ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  ghostMats.push(mat);
  const g = P3.root.clone(true);
  g.traverse(o => { if (o.isMesh) { o.material = mat; o.castShadow = false; } });
  g.visible = false;
  scene.add(g);
  ghosts.push({ g, mat, t: 0 });
}

// 보스 예고 표시
const tellRingMat = new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const tellRing = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 64).rotateX(-Math.PI / 2), tellRingMat);
tellRing.position.y = 0.04; tellRing.visible = false; scene.add(tellRing);
const laneTex = (() => {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 64, 0);
  gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.12, 'rgba(255,255,255,0.25)'); gr.addColorStop(0.88, 'rgba(255,255,255,0.25)'); gr.addColorStop(1, 'rgba(255,255,255,0.9)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
  g.fillStyle = 'rgba(255,255,255,0.6)';
  for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(14, i * 32 + 26); g.lineTo(32, i * 32 + 8); g.lineTo(50, i * 32 + 26); g.lineTo(50, i * 32 + 32); g.lineTo(32, i * 32 + 14); g.lineTo(14, i * 32 + 32); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const laneMat = new THREE.MeshBasicMaterial({ map: laneTex, color: 0xff2a3a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
const laneGeo = new THREE.PlaneGeometry(1, 1); laneGeo.rotateX(-Math.PI / 2); laneGeo.translate(0, 0, 0.5);
const lane = new THREE.Mesh(laneGeo, laneMat); lane.position.y = 0.05; lane.visible = false; scene.add(lane);
const portalMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff3a3a).multiplyScalar(2), transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const portals = [];
for (let i = 0; i < 6; i++) {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.75, 24).rotateX(-Math.PI / 2), portalMat);
  m.position.y = 0.06; m.visible = false; scene.add(m);
  portals.push({ mesh: m, x: 0, z: 0 });
}

// =====================================================================
// 게임 상태
// =====================================================================
const player = {
  x: 0, z: 6, vx: 0, vz: 0, hp: 5, maxHp: 5, iframes: 0, dashT: 0, dashCd: 0, dashDX: 0, dashDZ: 1,
  aimX: 0, aimZ: -1, aimYaw: Math.PI, moveYaw: Math.PI, fireCd: 0, gun: 0, alive: true, ghostT: 0,
};
const stats = { fireRate: 8, speedMul: 1, pierce: 0, dashCd: 2, multishot: 1 };
const upgLevels = {};

const ENEMY_MAX = 110;
const enemies = [];
for (let i = 0; i < ENEMY_MAX; i++) enemies.push({ on: false, id: i });
const pBullets = []; for (let i = 0; i < 420; i++) pBullets.push({ on: false });
const eBullets = []; for (let i = 0; i < 420; i++) eBullets.push({ on: false });

const boss = {
  on: false, x: 0, z: -12, y: 1.8, vx: 0, vz: 0, hp: 120, max: 120, state: 'intro', t: 0, flash: 0, phase2: false,
  yaw: 0, dirX: 0, dirZ: 1, travelled: 0, ringsLeft: 0, chargesLeft: 0, order: [], last: '', spin: 0, introT: 0, trailHp: 120,
};

const game = {
  phase: 'title', // title | wave | rest | upgrade | bossIntro | boss | outro | dying | result
  paused: false,
  wave: 0, queue: [], spawnT: 0, phaseT: 0,
  score: 0, kills: 0, shots: 0, hitsLanded: 0, playTime: 0,
  combo: 0, comboT: 0, waveHurt: false,
  hitstop: 0, timeScale: 1, slowT: 0, slowDur: 0, slowFrom: 1,
  trauma: 0, endT: 0, victory: false,
  bannerT: 0, hintT: 0, seenSniper: false, seenSplitter: false,
  fpsAcc: 0, fpsN: 0, fps: 60, slowFrames: 0,
};
let bestScore = 0;
try { bestScore = +localStorage.getItem('reactorKeeper.best') || 0; } catch (e) { /* 무시 */ }

// =====================================================================
// 입력
// =====================================================================
const keys = Object.create(null);
const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2, down: false, inside: false };
const touch = { active: false, moveId: null, aimId: null, mox: 0, moy: 0, mx: 0, my: 0, aox: 0, aoy: 0, ax: 0, ay: 0, aiming: false };
let usingTouch = false;

function anyInput() { sfx.unlock(); }

window.addEventListener('keydown', (e) => {
  anyInput();
  const c = e.code;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(c)) e.preventDefault();
  if (e.repeat) { keys[c] = true; return; }
  keys[c] = true;
  if (c === 'KeyM') { const m = sfx.toggleMute(); ui.muteTag.classList.toggle('hidden', !m); }
  if (game.phase === 'title' && (c === 'Enter' || c === 'NumpadEnter') && bootReady) { e.preventDefault(); startGame(); return; }
  if (game.phase === 'result' && (c === 'Enter' || c === 'NumpadEnter' || c === 'KeyR') && game.endT > 0.6) { e.preventDefault(); startGame(); return; }
  if (game.phase === 'upgrade') {
    const idx = { Digit1: 0, Digit2: 1, Digit3: 2, Numpad1: 0, Numpad2: 1, Numpad3: 2 }[c];
    if (idx !== undefined) pickUpgrade(idx);
    return;
  }
  if ((c === 'KeyP' || c === 'Escape') && isPlayable()) { setPaused(!game.paused); return; }
  if (c === 'Space' && !game.paused) tryDash();
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouse.down = false; if (isPlayable()) setPaused(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden && isPlayable()) setPaused(true); });

canvas.addEventListener('pointerdown', (e) => {
  anyInput();
  if (e.pointerType === 'mouse') {
    usingTouch = false; document.body.classList.remove('touch');
    if (e.button === 0) mouse.down = true;
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.inside = true;
  }
});
window.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; mouse.inside = true; }
});
window.addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse' && e.button === 0) mouse.down = false; });
document.addEventListener('mouseleave', () => { mouse.inside = false; });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

// 터치: 왼쪽 절반 이동 스틱, 오른쪽 절반 조준·자동 사격 스틱, 대시 버튼
const touchLayer = document.getElementById('touch');
const stickL = document.getElementById('stickL'), stickR = document.getElementById('stickR');
const dashBtn = document.getElementById('dashBtn');
const STICK_R = 56;
function enableTouchUI() {
  if (!usingTouch) { usingTouch = true; document.body.classList.add('touch'); }
  if (isPlayable() || game.phase === 'upgrade') touchLayer.classList.remove('hidden');
}
window.addEventListener('touchstart', () => { anyInput(); enableTouchUI(); }, { passive: true });
touchLayer.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse') {
    // 터치 UI가 켜진 상태에서 마우스를 쓰면 마우스 조작으로 돌아간다
    usingTouch = false; document.body.classList.remove('touch'); touchLayer.classList.add('hidden');
    if (e.button === 0) mouse.down = true;
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.inside = true;
    return;
  }
  anyInput();
  e.preventDefault();
  if (e.target.closest('#dashBtn')) { tryDash(); return; }
  if (e.target.closest('#pauseBtn')) { if (isPlayable()) setPaused(!game.paused); return; }
  const left = e.clientX < window.innerWidth * 0.45;
  if (left && touch.moveId === null) {
    touch.moveId = e.pointerId; touch.mox = e.clientX; touch.moy = e.clientY; touch.mx = 0; touch.my = 0;
    placeStick(stickL, e.clientX, e.clientY);
  } else if (!left && touch.aimId === null) {
    touch.aimId = e.pointerId; touch.aox = e.clientX; touch.aoy = e.clientY; touch.ax = 0; touch.ay = 0; touch.aiming = false;
    placeStick(stickR, e.clientX, e.clientY);
  }
  try { touchLayer.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
});
touchLayer.addEventListener('pointermove', (e) => {
  if (e.pointerId === touch.moveId) {
    const v = stickVec(e.clientX - touch.mox, e.clientY - touch.moy);
    touch.mx = v.x; touch.my = v.y; moveKnob(stickL, v);
  } else if (e.pointerId === touch.aimId) {
    const v = stickVec(e.clientX - touch.aox, e.clientY - touch.aoy);
    touch.ax = v.x; touch.ay = v.y; touch.aiming = Math.hypot(v.x, v.y) > 0.3; moveKnob(stickR, v);
  }
});
function endTouch(e) {
  if (e.pointerId === touch.moveId) { touch.moveId = null; touch.mx = touch.my = 0; resetStick(stickL); }
  if (e.pointerId === touch.aimId) { touch.aimId = null; touch.ax = touch.ay = 0; touch.aiming = false; resetStick(stickR); }
}
touchLayer.addEventListener('pointerup', endTouch);
touchLayer.addEventListener('pointercancel', endTouch);
function stickVec(dx, dy) { const d = Math.hypot(dx, dy); const k = d > STICK_R ? STICK_R / d : 1; return { x: dx * k / STICK_R, y: dy * k / STICK_R }; }
function placeStick(el, x, y) { el.style.left = (x - 66) + 'px'; el.style.top = (y - 66) + 'px'; el.style.bottom = 'auto'; el.style.right = 'auto'; }
function moveKnob(el, v) { el.firstElementChild.style.transform = `translate(${v.x * STICK_R}px, ${v.y * STICK_R}px)`; }
function resetStick(el) { el.style.left = el.style.top = el.style.right = el.style.bottom = ''; el.firstElementChild.style.transform = ''; }

// =====================================================================
// UI
// =====================================================================
const $ = (id) => document.getElementById(id);
const ui = {
  hud: $('hud'), hpCells: $('hpCells'), waveLabel: $('waveLabel'), enemyLeft: $('enemyLeft'), score: $('score'), combo: $('combo'),
  bossBar: $('bossBar'), bossFill: document.querySelector('#bossBar .fill'), bossTrail: document.querySelector('#bossBar .trail'), bossPhase: $('bossPhase'),
  dashArc: $('dashArc'), dashArcT: $('dashArcT'), dashGauge: $('dashGauge'), upgList: $('upgList'), muteTag: $('muteTag'),
  banner: $('banner'), bannerBig: document.querySelector('#banner .big'), bannerSub: document.querySelector('#banner .sub'), hint: $('hint'),
  vignette: $('vignette'), lowhp: $('lowhp'),
  scrTitle: $('scrTitle'), scrUpgrade: $('scrUpgrade'), scrPause: $('scrPause'), scrResult: $('scrResult'), cards: $('cards'), upgKicker: $('upgKicker'),
};
const ARC_LEN = 2 * Math.PI * 27, ARC_LEN_T = 2 * Math.PI * 28;
ui.dashArc.style.strokeDasharray = ARC_LEN; ui.dashArcT.style.strokeDasharray = ARC_LEN_T;
ui.muteTag.classList.toggle('hidden', !sfx.muted);

$('btnStart').addEventListener('click', () => { anyInput(); if (bootReady) startGame(); });
$('btnRestart').addEventListener('click', () => { anyInput(); startGame(); });
$('btnResume').addEventListener('click', () => setPaused(false));
$('btnRestartP').addEventListener('click', () => { setPaused(false); startGame(); });

function showBanner(big, sub = '', cls = '', dur = 2) {
  ui.bannerBig.textContent = big; ui.bannerSub.textContent = sub;
  ui.banner.className = 'show ' + cls; game.bannerT = dur;
}
function showHint(html, dur = 4) { ui.hint.innerHTML = html; ui.hint.classList.add('show'); game.hintT = dur; }

let lastHp = -1, lastScore = -1, lastLeft = -1, lastWaveTxt = '';
function buildHpCells() {
  ui.hpCells.innerHTML = '';
  for (let i = 0; i < player.maxHp; i++) ui.hpCells.appendChild(document.createElement('i'));
  lastHp = -1;
}
function updateHud() {
  if (player.hp !== lastHp) {
    const cells = ui.hpCells.children;
    for (let i = 0; i < cells.length; i++) {
      const on = i < player.hp;
      if (!on && cells[i].classList.contains('on')) { cells[i].classList.add('lost'); }
      cells[i].classList.toggle('on', on);
      if (on) cells[i].classList.remove('lost');
    }
    ui.hpCells.classList.toggle('low', player.hp <= 2);
    lastHp = player.hp;
  }
  if (game.score !== lastScore) { ui.score.textContent = Math.floor(game.score).toLocaleString('ko-KR'); lastScore = game.score; }
  const mult = comboMult();
  ui.combo.textContent = game.combo >= 3 ? `연속 처치 ${game.combo} · ×${mult.toFixed(2)}` : '';
  let waveTxt;
  if (WAVES[game.wave] && WAVES[game.wave].boss) waveTxt = '최종 · 관제 코어';
  else waveTxt = `웨이브 ${game.wave + 1} / ${COMBAT_WAVES}`;
  if (waveTxt !== lastWaveTxt) { ui.waveLabel.textContent = waveTxt; lastWaveTxt = waveTxt; }
  const left = remainingEnemies();
  if (left !== lastLeft) {
    ui.enemyLeft.innerHTML = (WAVES[game.wave] && WAVES[game.wave].boss) ? `호위 드론 <b>${left}</b>` : `남은 적 <b>${left}</b>`;
    lastLeft = left;
  }
  // 대시 게이지
  const cdFrac = player.dashCd > 0 ? 1 - player.dashCd / stats.dashCd : 1;
  ui.dashArc.style.strokeDashoffset = ARC_LEN * (1 - cdFrac);
  ui.dashArcT.style.strokeDashoffset = ARC_LEN_T * (1 - cdFrac);
  ui.dashGauge.classList.toggle('cooling', cdFrac < 1);
  dashBtn.style.opacity = cdFrac < 1 ? 0.55 : 1;
  // 보스 체력
  if (boss.on) {
    const f = Math.max(0, boss.hp / boss.max);
    ui.bossFill.style.width = (f * 100) + '%';
    ui.bossTrail.style.width = (f * 100) + '%';
    ui.bossPhase.textContent = boss.phase2 ? '· 과부하' : '';
  }
  // 저체력 경고
  ui.lowhp.style.opacity = player.hp <= 2 && player.alive && isPlayable() ? (0.55 + 0.45 * Math.sin(performance.now() / 180)) * (player.hp === 1 ? 1 : 0.6) : 0;
}

function remainingEnemies() {
  let n = game.queue.length;
  for (const e of enemies) if (e.on && !e.dying) n++;
  return n;
}

// =====================================================================
// 강화
// =====================================================================
const ICONS = {
  rate: '<svg viewBox="0 0 64 64"><path d="M36 4 14 36h14l-4 24 22-34H32z" fill="#3ee6ff"/></svg>',
  speed: '<svg viewBox="0 0 64 64"><path d="M8 20h26M4 32h30M10 44h24" stroke="#9fe9f8" stroke-width="5" stroke-linecap="round"/><path d="M38 14l20 18-20 18z" fill="#3ee6ff"/></svg>',
  pierce: '<svg viewBox="0 0 64 64"><rect x="26" y="10" width="8" height="44" rx="3" fill="#5b6878"/><path d="M4 32h48" stroke="#3ee6ff" stroke-width="6" stroke-linecap="round"/><path d="M48 22l12 10-12 10z" fill="#3ee6ff"/></svg>',
  heal: '<svg viewBox="0 0 64 64"><rect x="24" y="8" width="16" height="48" rx="4" fill="#5cf29a"/><rect x="8" y="24" width="48" height="16" rx="4" fill="#5cf29a"/></svg>',
  dash: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="none" stroke="#24313c" stroke-width="6"/><path d="M32 8a24 24 0 1 1-24 24" fill="none" stroke="#3ee6ff" stroke-width="6" stroke-linecap="round"/><path d="M26 22l14 10-14 10z" fill="#e6eef5"/></svg>',
  multi: '<svg viewBox="0 0 64 64"><path d="M10 40 54 20M10 40l44 8" stroke="#3ee6ff" stroke-width="6" stroke-linecap="round"/><circle cx="10" cy="40" r="6" fill="#e6eef5"/></svg>',
};
const UPGRADES = [
  { id: 'rate', name: '과열 방지 회로', desc: '연사 속도 +20%', flavor: '초당 발사 수가 늘어 몰려오는 적을 더 빨리 갈라 냅니다.', can: () => true, apply: () => { stats.fireRate *= 1.2; } },
  { id: 'speed', name: '구동부 윤활', desc: '이동 속도 +10%', flavor: '돌진 드론과 거리를 벌리기 쉬워집니다.', can: () => true, apply: () => { stats.speedMul += 0.1; } },
  { id: 'pierce', name: '관통 탄두', desc: '탄이 적 1기를 더 관통', flavor: '일렬로 늘어선 적을 한 번에 꿰뚫습니다.', can: () => stats.pierce < 3, apply: () => { stats.pierce += 1; } },
  { id: 'heal', name: '긴급 수리', desc: '체력 2 회복', flavor: '정비 로봇다운 응급 처치. 최대 체력을 넘지 않습니다.', can: () => player.hp < player.maxHp, apply: () => { player.hp = Math.min(player.maxHp, player.hp + 2); } },
  { id: 'dash', name: '추진기 냉각', desc: '대시 재사용 -0.5초', flavor: '저격 예고를 더 자주 피해 갈 수 있습니다.', can: () => stats.dashCd > 0.75, apply: () => { stats.dashCd = Math.max(0.5, stats.dashCd - 0.5); } },
  { id: 'multi', name: '분기 총열', desc: '탄 2갈래', flavor: '한 번에 탄이 한 갈래 더 나갑니다. 겹치면 3갈래.', can: () => stats.multishot < 4, apply: () => { stats.multishot += 1; } },
];
let offered = [];
let upgradeLock = 0;

function showUpgrade() {
  game.phase = 'upgrade';
  const pool = UPGRADES.filter(u => u.can());
  const pick = [];
  while (pick.length < 3 && pool.length) pick.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  if (pick.length < 3) { const rest = UPGRADES.filter(u => !pick.includes(u)); while (pick.length < 3) pick.push(rest.shift()); }
  offered = pick;
  ui.upgKicker.textContent = `웨이브 ${game.wave + 1} 정리 완료`;
  ui.cards.innerHTML = '';
  pick.forEach((u, i) => {
    const lv = upgLevels[u.id] || 0;
    const desc = u.id === 'multi' ? `탄 ${stats.multishot + 1}갈래` : u.desc;
    const el = document.createElement('button');
    el.className = 'card';
    el.innerHTML = `<div class="key">${i + 1}</div><div class="icon">${ICONS[u.id]}</div><div class="nm">${u.name}</div><div class="ds">${desc}</div><div class="fl">${u.flavor}</div><div class="lv">${lv ? '현재 ' + lv + '단계 → ' + (lv + 1) + '단계' : '새 모듈'}</div>`;
    el.addEventListener('click', () => pickUpgrade(i));
    el.addEventListener('pointerenter', () => sfx.uiMove());
    ui.cards.appendChild(el);
  });
  ui.scrUpgrade.classList.remove('hidden');
  upgradeLock = 0.35;
  mouse.down = false;
}

function pickUpgrade(i) {
  if (game.phase !== 'upgrade' || upgradeLock > 0) return;
  const u = offered[i];
  if (!u) return;
  u.apply();
  upgLevels[u.id] = (upgLevels[u.id] || 0) + 1;
  sfx.pick();
  ui.cards.children[i].classList.add('picked');
  game.phase = 'switching';
  renderUpgList();
  setTimeout(() => {
    ui.scrUpgrade.classList.add('hidden');
    beginWave(game.wave + 1);
  }, 260);
}
function renderUpgList() {
  ui.upgList.innerHTML = '';
  for (const u of UPGRADES) {
    const lv = upgLevels[u.id];
    if (!lv || u.id === 'heal') continue;
    const s = document.createElement('span');
    s.textContent = `${u.name}${lv > 1 ? ' ×' + lv : ''}`;
    ui.upgList.appendChild(s);
  }
}

// =====================================================================
// 흐름 제어
// =====================================================================
function isPlayable() { return ['wave', 'rest', 'bossIntro', 'boss'].includes(game.phase); }

function setPaused(p) {
  if (p && !isPlayable()) return;
  game.paused = p;
  ui.scrPause.classList.toggle('hidden', !p);
  if (p) { mouse.down = false; }
}

function resetAll() {
  for (const e of enemies) e.on = false;
  for (const b of pBullets) b.on = false;
  for (const b of eBullets) b.on = false;
  sparks.clear(); debris.clear(); rings.clear();
  Object.assign(player, {
    x: 0, z: 6, vx: 0, vz: 0, hp: CFG.player.hp, maxHp: CFG.player.hp, iframes: 0, dashT: 0, dashCd: 0,
    aimX: 0, aimZ: -1, aimYaw: Math.PI, moveYaw: Math.PI, fireCd: 0, gun: 0, alive: true, ghostT: 0,
  });
  Object.assign(stats, { fireRate: CFG.player.fireRate, speedMul: 1, pierce: 0, dashCd: CFG.player.dashCd, multishot: 1 });
  for (const k in upgLevels) delete upgLevels[k];
  Object.assign(game, {
    wave: 0, queue: [], spawnT: 0, phaseT: 0, score: 0, kills: 0, shots: 0, hitsLanded: 0, playTime: 0,
    combo: 0, comboT: 0, waveHurt: false, hitstop: 0, timeScale: 1, slowT: 0, trauma: 0, endT: 0, victory: false,
    seenSniper: false, seenSplitter: false, paused: false, lastCause: 'charger', pendingHint: null,
  });
  ui.hint.classList.remove('show'); game.hintT = 0;
  boss.on = false; BOSS3.root.visible = false;
  tellRing.visible = false; lane.visible = false; for (const p of portals) p.mesh.visible = false;
  P3.root.visible = true;
  for (const g of ghosts) g.g.visible = false;
  ui.bossBar.classList.add('hidden');
  document.body.classList.remove('boss');
  buildHpCells();
  renderUpgList();
  lastScore = -1; lastLeft = -1; lastWaveTxt = '';
  camFocus.set(player.x, 0, player.z);
}

function startGame() {
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  resetAll();
  ui.scrTitle.classList.add('hidden');
  ui.scrResult.classList.add('hidden');
  ui.scrPause.classList.add('hidden');
  ui.scrUpgrade.classList.add('hidden');
  ui.hud.classList.remove('hidden');
  if (usingTouch) touchLayer.classList.remove('hidden');
  beginWave(0);
  showHint('<kbd>WASD</kbd> 이동 · 마우스 조준 · <kbd>왼쪽 클릭</kbd> 누르고 사격 · <kbd>SPACE</kbd> 대시', 6);
  if (usingTouch) showHint('왼쪽 스틱 이동 · 오른쪽 스틱 조준하면 자동 사격 · 대시 버튼', 6);
}

function beginWave(i) {
  game.wave = i;
  game.waveHurt = false;
  const def = WAVES[i];
  if (def.boss) {
    game.phase = 'bossIntro';
    game.phaseT = 2.6;
    spawnBoss();
    showBanner('경고: 관제 코어 접근', '원형 탄막 · 돌진 · 드론 소환. 패턴 사이 빈틈을 노려라', 'warn', 3);
    sfx.bossRoar();
    return;
  }
  game.phase = 'wave';
  const q = [];
  for (const [t, n] of Object.entries(def)) for (let k = 0; k < n; k++) q.push(t);
  for (let k = q.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [q[k], q[j]] = [q[j], q[k]]; }
  // 첫 묶음은 돌진 드론으로 시작해 상황을 읽을 시간을 준다
  const firstCh = q.indexOf('charger');
  if (firstCh > 0) { [q[0], q[firstCh]] = [q[firstCh], q[0]]; }
  game.queue = q;
  game.spawnT = CFG.leadIn;
  const types = Object.keys(def).map(t => ({ charger: '돌진', sniper: '저격', splitter: '분열' }[t] + ' ' + def[t])).join(' · ');
  showBanner(`웨이브 ${i + 1}`, types, '', 2.2);
  sfx.waveStart();
}

function waveCleared() {
  const bonus = 300 * (game.wave + 1) + (game.waveHurt ? 0 : 500);
  game.score += bonus;
  showBanner('웨이브 정리!', `+${bonus}${game.waveHurt ? '' : ' (무피해 보너스 포함)'}`, 'good', 2.2);
  sfx.waveClear();
  clearEnemyBullets();
  game.phase = 'rest';
  game.phaseT = CFG.restTime;
}

function clearEnemyBullets() {
  for (const b of eBullets) if (b.on) { b.on = false; burst(b.x, GUN_Y, b.z, ORANGE, 3, 4, 0.25); }
}

function endGame(victory) {
  game.victory = victory;
  game.phase = victory ? 'outro' : 'dying';
  game.endT = 0;
}

function showResult() {
  game.phase = 'result';
  game.endT = 0;
  touchLayer.classList.add('hidden');
  ui.hud.classList.add('hidden');
  ui.bossBar.classList.add('hidden');
  const v = game.victory;
  $('resKicker').textContent = v ? '반응로 안정 · 임무 완수' : '통신 두절 · 정비 로봇 파괴';
  $('resTitle').textContent = v ? '승리' : '게임 오버';
  const TIPS = {
    charger: '돌진 드론은 로봇보다 느립니다. 뒤로 빠지며 쏘고, 몰리면 대시로 빠져나가세요.',
    mini: '분열 드론은 부서질 때 작은 드론 2기를 뿌립니다. 멀리서 먼저 처치하세요.',
    splitter: '분열 드론은 부서질 때 작은 드론 2기를 뿌립니다. 멀리서 먼저 처치하세요.',
    sniper: '붉은 조준선이 깜빡이면 곧 발사됩니다. 선 밖으로 비켜서거나 대시로 피하세요. 상자 뒤도 안전합니다.',
    bossShot: '원형 탄막은 탄 사이 틈이 있습니다. 코어의 눈이 부풀면 틈 쪽으로 움직이세요.',
    bossRam: '붉은 화살표 길이 보이면 돌진이 옵니다. 길 옆으로 비키면 코어가 잠시 멈춥니다 — 그때가 공격 기회.',
  };
  $('resSub').textContent = v ? '관제 코어를 무너뜨리고 정거장을 지켜 냈습니다.' : (TIPS[game.lastCause] || TIPS.charger);
  ui.scrResult.classList.toggle('lose', !v);
  const t = game.playTime;
  $('rTime').textContent = `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  $('rKills').textContent = game.kills;
  $('rAcc').textContent = game.shots ? Math.round(game.hitsLanded / game.shots * 100) + '%' : '0%';
  $('rWave').textContent = WAVES[game.wave].boss ? (v ? '보스 격파' : '보스전') : `웨이브 ${game.wave + 1}`;
  const sc = Math.floor(game.score);
  $('rScore').textContent = sc.toLocaleString('ko-KR');
  let bestTxt;
  if (sc > bestScore) { bestScore = sc; bestTxt = '새 최고 기록!'; try { localStorage.setItem('reactorKeeper.best', String(sc)); } catch (e) { /* 무시 */ } }
  else bestTxt = bestScore > 0 ? `최고 기록 ${bestScore.toLocaleString('ko-KR')}` : '';
  $('rBest').textContent = bestTxt;
  ui.scrResult.classList.remove('hidden');
}

// =====================================================================
// 생성
// =====================================================================
const _v3 = new THREE.Vector3();
function onScreen(x, z, margin = 1.0, y = 1) {
  _v3.set(x, y, z).project(camera);
  return Math.abs(_v3.x) <= margin && Math.abs(_v3.y) <= margin && _v3.z < 1;
}

function pickGate() {
  const off = GATES.filter(g => !onScreen(g.x, g.z, 1.08) );
  const list = off.length ? off : GATES.slice().sort((a, b) => Math.hypot(b.x - player.x, b.z - player.z) - Math.hypot(a.x - player.x, a.z - player.z)).slice(0, 1);
  return list[Math.floor(Math.random() * list.length)];
}

function allocEnemy() {
  for (const e of enemies) if (!e.on) return e;
  return null;
}
function aliveCount() { let n = 0; for (const e of enemies) if (e.on) n++; return n; }

function spawnEnemy(type, x, z, opts = {}) {
  const e = allocEnemy();
  if (!e) return null;
  const c = CFG.enemy[type];
  Object.assign(e, {
    on: true, dying: false, type, x, z, vx: opts.vx || 0, vz: opts.vz || 0, kx: 0, kz: 0, hp: c.hp, radius: c.radius, t: 0, flash: 0,
    stun: 0, state: 'move', st: rand(0.8, 1.8), aimDX: 0, aimDZ: 1, strafe: Math.random() < 0.5 ? -1 : 1, yaw: 0, tilt: 0,
    inside: !!opts.inside, spawnPop: opts.pop ? 0 : 1, weave: rand(0, TAU), lockSnd: false,
  });
  e.yaw = Math.atan2(player.x - x, player.z - z);
  if (type === 'sniper' && !game.seenSniper) {
    game.seenSniper = true;
    game.pendingHint = { t: 0.9, dur: 6, html: usingTouch ? '<b>붉은 조준선</b> = 저격 예고. 선이 깜빡이면 곧 발사 — 선 밖으로 비켜서거나 대시 버튼' : '<b>붉은 조준선</b> = 저격 예고. 선이 깜빡이면 곧 발사 — 선 밖으로 비켜서거나 <kbd>SPACE</kbd> 대시' };
  }
  if (type === 'splitter' && !game.seenSplitter) {
    game.seenSplitter = true;
    game.pendingHint = { t: 0.9, dur: 5, html: '노란 <b style="color:#ffd23a">분열 드론</b>은 부서지면 작은 드론 2기로 갈라집니다. 몰리기 전에 처치!' };
  }
  return e;
}

function updateSpawner(dt) {
  if (!game.queue.length) return;
  game.spawnT -= dt;
  if (game.spawnT > 0) return;
  if (aliveCount() >= CFG.maxAlive) { game.spawnT = 0.3; return; }
  const [mn, mx, gap] = BURST[Math.min(game.wave, BURST.length - 1)];
  const n = Math.min(randi(mn, mx), game.queue.length);
  // 웨이브 3부터는 절반 확률로 두 출입구에서 동시에 들어와 협공한다
  const g1 = pickGate();
  let g2 = g1;
  if (game.wave >= 2 && n >= 3 && Math.random() < 0.55) {
    const others = GATES.filter(g => g !== g1 && !onScreen(g.x, g.z, 1.08));
    if (others.length) g2 = others[Math.floor(Math.random() * others.length)];
  }
  const split = g2 !== g1 ? Math.ceil(n / 2) : n;
  for (let k = 0; k < n; k++) {
    const gate = k < split ? g1 : g2;
    const kk = k < split ? k : k - split, nn = k < split ? split : n - split;
    const type = game.queue.shift();
    const off = rand(-1.5, 1.5) + (kk - (nn - 1) / 2) * 1.3;
    const x = gate.x + (gate.nx === 0 ? off : 0) - gate.nx * kk * 0.8;
    const z = gate.z + (gate.nz === 0 ? off : 0) - gate.nz * kk * 0.8;
    spawnEnemy(type, x, z, { vx: gate.nx * 4, vz: gate.nz * 4 });
  }
  game.spawnT = gap * rand(0.85, 1.15);
}

function spawnBoss() {
  Object.assign(boss, {
    on: true, x: 0, z: -(ARENA + 4), y: 1.9, vx: 0, vz: 0, hp: CFG.boss.hp, max: CFG.boss.hp, state: 'intro', t: 0, flash: 0, phase2: false,
    yaw: 0, dirX: 0, dirZ: 1, travelled: 0, ringsLeft: 0, chargesLeft: 0, order: [], last: '', spin: 0, introT: 0,
  });
  BOSS3.root.visible = true;
  ui.bossBar.classList.remove('hidden');
  document.body.classList.add('boss');
}

// =====================================================================
// 전투 보조
// =====================================================================
const ORANGE = new THREE.Color(0xff7a1a).multiplyScalar(3);
const CYAN = new THREE.Color(0x3ee6ff).multiplyScalar(3);
const WHITE = new THREE.Color(3, 3, 3);
const _col = new THREE.Color();
const typeColor = {};
for (const t in CFG.enemy) typeColor[t] = new THREE.Color(CFG.enemy[t].color).multiplyScalar(3);

function burst(x, y, z, color, n, speed, life, up = 1.5) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, s = speed * rand(0.4, 1);
    sparks.spawn(x, y, z, Math.cos(a) * s, rand(0.2, up) * s * 0.5, Math.sin(a) * s, life * rand(0.6, 1.2), rand(0.7, 1.2), color, 9, 3);
  }
}
function addTrauma(t) { game.trauma = Math.min(1, game.trauma + t); }
function panOf(x) { _v3.set(x, 1, player.z).project(camera); return clamp(_v3.x * 0.7, -0.8, 0.8); }
function comboMult() { return 1 + Math.min(game.combo, 20) * 0.05; }

function addScore(base) { game.score += base * comboMult(); }

function hurtPlayer(srcX, srcZ, cause = 'charger') {
  if (!player.alive || player.iframes > 0 || player.dashT > 0) return false;
  if (TEST && window.__god) return false;
  game.lastCause = cause;
  player.hp -= 1;
  player.iframes = CFG.player.hurtIframes;
  game.waveHurt = true;
  game.combo = 0;
  addTrauma(0.65);
  game.hitstop = Math.max(game.hitstop, 0.07);
  sfx.hurt();
  ui.vignette.style.transition = 'none'; ui.vignette.style.opacity = '1';
  requestAnimationFrame(() => { ui.vignette.style.transition = 'opacity 0.6s'; ui.vignette.style.opacity = '0'; });
  const dx = player.x - srcX, dz = player.z - srcZ, d = Math.hypot(dx, dz) || 1;
  player.vx += dx / d * 9; player.vz += dz / d * 9;
  burst(player.x, 1, player.z, WHITE, 14, 8, 0.4);
  burst(player.x, 1, player.z, CYAN, 10, 6, 0.5);
  if (player.hp <= 0) {
    player.alive = false;
    P3.root.visible = false;
    burst(player.x, 1, player.z, CYAN, 50, 12, 0.9);
    for (let i = 0; i < 16; i++) debris.spawn(player.x, 1, player.z, rand(-6, 6), rand(3, 8), rand(-6, 6), 2.4, rand(1, 1.8), null, 20, 0.5);
    rings.spawn(player.x, 0.08, player.z, 0, 0, 0, 0.7, 0.5, CYAN, 0, 0, 18);
    sfx.kill(0, true);
    sfx.defeat();
    addTrauma(1);
    game.slowFrom = 0.2; game.slowDur = 1.0; game.slowT = 1.0;
    endGame(false);
  }
  return true;
}

function killEnemy(e, byPlayer = true) {
  e.on = false;
  const col = typeColor[e.type];
  const big = e.type === 'splitter';
  burst(e.x, 1, e.z, col, big ? 22 : 14, big ? 11 : 9, 0.5);
  burst(e.x, 1, e.z, WHITE, 6, 7, 0.25);
  const nd = e.type === 'mini' ? 3 : big ? 8 : 5;
  for (let i = 0; i < nd; i++) debris.spawn(e.x, 1, e.z, rand(-4, 4) + e.vx * 0.3, rand(2, 6), rand(-4, 4) + e.vz * 0.3, rand(1.2, 2), rand(0.7, 1.3), null, 18, 0.6);
  rings.spawn(e.x, 0.07, e.z, 0, 0, 0, 0.35, 0.4, col, 0, 0, big ? 13 : 9);
  if (!byPlayer) return;
  game.kills++;
  game.combo++;
  game.comboT = 2.2;
  addScore(CFG.enemy[e.type].score);
  game.hitstop = Math.max(game.hitstop, 0.04);
  addTrauma(0.07);
  sfx.kill(panOf(e.x), big);
  if (e.type === 'splitter') {
    // 작은 돌진 드론 2기로 분열
    const px = -(player.z - e.z), pz = player.x - e.x, pd = Math.hypot(px, pz) || 1;
    for (const s of [-1, 1]) {
      const m = spawnEnemy('mini', e.x + px / pd * s * 0.5, e.z + pz / pd * s * 0.5, { vx: px / pd * s * 7, vz: pz / pd * s * 7, inside: e.inside, pop: true });
      if (m) m.stun = 0.35;
    }
  }
}

function hitEnemy(e, b) {
  e.hp -= b.dmg;
  e.flash = 0.06;
  const kb = e.type === 'splitter' ? 1.8 : e.type === 'sniper' ? 2.2 : 3.2;
  e.kx += b.dx * kb; e.kz += b.dz * kb;
  burst(b.x, GUN_Y, b.z, CYAN, 4, 6, 0.18);
  sfx.hit(panOf(e.x));
  if (e.hp <= 0) killEnemy(e, true);
}

// 원 vs 상자 밀어내기
function pushOutBoxes(o, r) {
  let hit = false;
  for (const c of CRATES) {
    const cx = clamp(o.x, c.x - c.hw, c.x + c.hw), cz = clamp(o.z, c.z - c.hd, c.z + c.hd);
    let dx = o.x - cx, dz = o.z - cz;
    const d2 = dx * dx + dz * dz;
    if (d2 < r * r) {
      hit = true;
      if (d2 > 1e-8) { const d = Math.sqrt(d2), k = (r - d) / d; o.x += dx * k; o.z += dz * k; }
      else {
        const ox = (c.hw - Math.abs(o.x - c.x)), oz = (c.hd - Math.abs(o.z - c.z));
        if (ox < oz) o.x += Math.sign(o.x - c.x || 1) * (ox + r); else o.z += Math.sign(o.z - c.z || 1) * (oz + r);
      }
    }
  }
  const dx = o.x, dz = o.z, d = Math.hypot(dx, dz), rr = REACTOR_R + r;
  if (d < rr) { hit = true; if (d > 1e-5) { o.x = dx / d * rr; o.z = dz / d * rr; } else o.z = rr; }
  return hit;
}
function pointBlocked(x, z, pad = 0) {
  for (const c of CRATES) if (Math.abs(x - c.x) < c.hw + pad && Math.abs(z - c.z) < c.hd + pad) return true;
  return x * x + z * z < (REACTOR_R + pad) * (REACTOR_R + pad);
}
// 광선이 상자·반응로·경기장 끝에 닿는 거리
function rayDist(x, z, dx, dz, max = 60) {
  let tMin = max;
  for (const c of CRATES) {
    const inv = (v) => (Math.abs(v) < 1e-9 ? 1e9 : 1 / v);
    const ix = inv(dx), iz = inv(dz);
    let t1 = (c.x - c.hw - x) * ix, t2 = (c.x + c.hw - x) * ix;
    let t3 = (c.z - c.hd - z) * iz, t4 = (c.z + c.hd - z) * iz;
    const tn = Math.max(Math.min(t1, t2), Math.min(t3, t4));
    const tf = Math.min(Math.max(t1, t2), Math.max(t3, t4));
    if (tf >= 0 && tn <= tf && tn > 0 && tn < tMin) tMin = tn;
  }
  // 반응로
  const b = x * dx + z * dz, cc = x * x + z * z - REACTOR_R * REACTOR_R, disc = b * b - cc;
  if (disc > 0) { const t = -b - Math.sqrt(disc); if (t > 0 && t < tMin) tMin = t; }
  // 경기장 경계
  const E = ARENA + 0.5;
  if (dx > 1e-6) tMin = Math.min(tMin, (E - x) / dx); else if (dx < -1e-6) tMin = Math.min(tMin, (-E - x) / dx);
  if (dz > 1e-6) tMin = Math.min(tMin, (E - z) / dz); else if (dz < -1e-6) tMin = Math.min(tMin, (-E - z) / dz);
  return Math.max(0, tMin);
}

// =====================================================================
// 플레이어
// =====================================================================
const raycaster = new THREE.Raycaster();
const aimPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -GUN_Y);
const _ndc = new THREE.Vector2();
const _hit = new THREE.Vector3();
const aimPoint = new THREE.Vector3(0, GUN_Y, -5);

function readMove() {
  let x = 0, z = 0;
  if (keys.KeyA || keys.ArrowLeft) x -= 1;
  if (keys.KeyD || keys.ArrowRight) x += 1;
  if (keys.KeyW || keys.ArrowUp) z -= 1;
  if (keys.KeyS || keys.ArrowDown) z += 1;
  if (usingTouch && touch.moveId !== null) { x = touch.mx; z = touch.my; }
  const l = Math.hypot(x, z);
  if (l > 1) { x /= l; z /= l; }
  if (l < 0.12) { x = 0; z = 0; }
  return { x, z };
}

function updateAim() {
  if (usingTouch) {
    if (touch.aiming) { const l = Math.hypot(touch.ax, touch.ay); player.aimX = touch.ax / l; player.aimZ = touch.ay / l; }
    else {
      const m = readMove();
      if (m.x || m.z) { const l = Math.hypot(m.x, m.z); player.aimX = m.x / l; player.aimZ = m.z / l; }
    }
    aimPoint.set(player.x + player.aimX * 6, GUN_Y, player.z + player.aimZ * 6);
    return;
  }
  _ndc.set(mouse.x / window.innerWidth * 2 - 1, -(mouse.y / window.innerHeight) * 2 + 1);
  raycaster.setFromCamera(_ndc, camera);
  if (raycaster.ray.intersectPlane(aimPlane, _hit)) {
    aimPoint.copy(_hit);
    const dx = _hit.x - player.x, dz = _hit.z - player.z, d = Math.hypot(dx, dz);
    if (d > 0.4) { player.aimX = dx / d; player.aimZ = dz / d; }
  }
}

function tryDash() {
  if (!isPlayable() || !player.alive || player.dashCd > 0 || player.dashT > 0) return;
  const m = readMove();
  let dx = m.x, dz = m.z;
  if (!dx && !dz) { dx = player.aimX; dz = player.aimZ; }
  const l = Math.hypot(dx, dz) || 1;
  player.dashDX = dx / l; player.dashDZ = dz / l;
  player.dashT = CFG.player.dashTime;
  player.dashCd = stats.dashCd;
  player.ghostT = 0;
  sfx.dash();
  rings.spawn(player.x, 0.06, player.z, 0, 0, 0, 0.3, 0.5, CYAN, 0, 0, 7);
}

function updatePlayer(dt) {
  if (!player.alive) return;
  if (player.iframes > 0) player.iframes -= dt;
  if (player.dashCd > 0) { player.dashCd -= dt; if (player.dashCd <= 0) { player.dashCd = 0; sfx.dashReady(); ui.dashGauge.classList.remove('ready'); void ui.dashGauge.offsetWidth; ui.dashGauge.classList.add('ready'); } }
  const maxSp = CFG.player.speed * stats.speedMul;
  if (player.dashT > 0) {
    const sp = CFG.player.dashDist / CFG.player.dashTime;
    player.x += player.dashDX * sp * dt; player.z += player.dashDZ * sp * dt;
    player.dashT -= dt;
    player.ghostT -= dt;
    if (player.ghostT <= 0) { spawnGhost(); player.ghostT = 0.03; }
    if (player.dashT <= 0) { player.vx = player.dashDX * maxSp; player.vz = player.dashDZ * maxSp; }
  } else {
    const m = readMove();
    const tx = m.x * maxSp, tz = m.z * maxSp;
    const acc = maxSp / CFG.player.accelTime;
    let dx = tx - player.vx, dz = tz - player.vz;
    const dl = Math.hypot(dx, dz), step = acc * dt;
    if (dl <= step) { player.vx = tx; player.vz = tz; } else { player.vx += dx / dl * step; player.vz += dz / dl * step; }
    player.x += player.vx * dt; player.z += player.vz * dt;
  }
  if (pushOutBoxes(player, CFG.player.radius) && player.dashT > 0) { /* 상자에 막히면 미끄러지듯 */ }
  const L = ARENA - CFG.player.radius;
  player.x = clamp(player.x, -L, L); player.z = clamp(player.z, -L, L);

  // 사격
  if (player.fireCd > 0) player.fireCd -= dt;
  const wantFire = usingTouch ? touch.aiming : mouse.down;
  if (wantFire && player.fireCd <= 0 && (game.phase === 'wave' || game.phase === 'boss' || game.phase === 'rest' || game.phase === 'bossIntro')) {
    fire();
    player.fireCd += 1 / stats.fireRate;
    if (player.fireCd < 0) player.fireCd = 0;
  }
}

function fire() {
  const gun = player.gun; player.gun ^= 1;
  const yaw = Math.atan2(player.aimX, player.aimZ);
  const local = P3.muzzles[gun];
  const cs = Math.cos(yaw), sn = Math.sin(yaw);
  const mx = player.x + local.x * cs + local.z * sn;
  const mz = player.z - local.x * sn + local.z * cs;
  const n = stats.multishot;
  for (let k = 0; k < n; k++) {
    const off = (k - (n - 1) / 2) * 7 * DEG + rand(-1, 1) * CFG.player.spreadDeg * DEG;
    const a = yaw + off;
    const dx = Math.sin(a), dz = Math.cos(a);
    const b = pBullets.find(q => !q.on);
    if (!b) break;
    Object.assign(b, { on: true, x: mx, z: mz, px: mx, pz: mz, dx, dz, life: CFG.player.bulletLife, pierce: stats.pierce, dmg: CFG.player.bulletDmg, last: -1, hit: false, yaw: a });
    game.shots++;
  }
  const f = muzzleFx[gun]; f.t = 0.05; f.mesh.position.set(mx + player.aimX * 0.15, GUN_Y, mz + player.aimZ * 0.15);
  f.mesh.rotation.y = yaw; f.mesh.scale.set(rand(0.7, 1.0), 1, rand(1.0, 1.5));
  muzzleLight.position.set(mx, GUN_Y + 0.3, mz); muzzleLight.intensity = 14;
  player.vx -= player.aimX * 0.6; player.vz -= player.aimZ * 0.6; // 아주 약한 반동
  sfx.shoot(0);
}

function spawnGhost() {
  const g = ghosts.find(q => q.t <= 0) || ghosts[0];
  g.t = 0.22;
  g.g.position.copy(P3.root.position);
  g.g.children[0].rotation.y = P3.lower.rotation.y;
  g.g.children[1].rotation.y = P3.upper.rotation.y;
  g.g.visible = true;
}

// =====================================================================
// 적
// =====================================================================
function steerAroundObstacles(e, dx, dz) {
  // 앞쪽에 상자·반응로가 있으면 옆으로 비켜 가게 한다
  const look = 1.8;
  const lx = e.x + dx * look, lz = e.z + dz * look;
  const pad = e.radius + 0.25;
  for (const c of CRATES) {
    if (Math.abs(lx - c.x) < c.hw + pad && Math.abs(lz - c.z) < c.hd + pad) {
      const rx = e.x - c.x, rz = e.z - c.z;
      const side = (dx * rz - dz * rx) > 0 ? 1 : -1;
      const tx = -dz * side, tz = dx * side;
      const nx = dx * 0.35 + tx, nz = dz * 0.35 + tz, l = Math.hypot(nx, nz);
      return [nx / l, nz / l];
    }
  }
  if (lx * lx + lz * lz < (REACTOR_R + pad) ** 2) {
    const side = (dx * e.z - dz * e.x) > 0 ? 1 : -1;
    const tx = -dz * side, tz = dx * side;
    const nx = dx * 0.35 + tx, nz = dz * 0.35 + tz, l = Math.hypot(nx, nz);
    return [nx / l, nz / l];
  }
  return [dx, dz];
}

function updateEnemies(dt) {
  const px = player.x, pz = player.z;
  for (const e of enemies) {
    if (!e.on) continue;
    const c = CFG.enemy[e.type];
    e.t += dt;
    if (e.flash > 0) e.flash -= dt;
    if (e.spawnPop < 1) e.spawnPop = Math.min(1, e.spawnPop + dt * 3);
    const kd = Math.exp(-10 * dt);
    e.x += e.kx * dt; e.z += e.kz * dt; e.kx *= kd; e.kz *= kd;
    const dx = px - e.x, dz = pz - e.z, dist = Math.hypot(dx, dz) || 1e-4;
    const ux = dx / dist, uz = dz / dist;
    let tx = 0, tz = 0, faceYaw = Math.atan2(ux, uz);
    if (e.stun > 0) e.stun -= dt;
    if (!player.alive) {
      // 로봇이 파괴되면 흩어진다
      tx = -ux * c.speed * 0.4; tz = -uz * c.speed * 0.4;
    } else if (e.type === 'sniper') {
      if (e.state === 'move') {
        let radial = clamp((dist - c.range) / 2, -1, 1);
        tx = ux * radial + (-uz) * e.strafe * 0.7;
        tz = uz * radial + ux * e.strafe * 0.7;
        const l = Math.hypot(tx, tz) || 1; tx = tx / l * c.speed; tz = tz / l * c.speed;
        e.st -= dt;
        if (Math.random() < dt * 0.3) e.strafe *= -1;
        // 화면 안에 있을 때만 조준 시작(예고 없이 맞는 공격 방지)
        if (e.st <= 0 && e.inside && onScreen(e.x, e.z, 0.9) && dist < 22) {
          e.state = 'aim'; e.st = c.aimTime; e.lockSnd = false;
          e.aimDX = ux; e.aimDZ = uz;
          sfx.sniperAim(panOf(e.x));
        }
      } else if (e.state === 'aim') {
        tx = 0; tz = 0;
        e.st -= dt;
        if (e.st > c.lockTime) { e.aimDX = ux; e.aimDZ = uz; }
        else if (!e.lockSnd) { e.lockSnd = true; sfx.sniperLock(panOf(e.x)); }
        faceYaw = Math.atan2(e.aimDX, e.aimDZ);
        if (e.st <= 0) {
          const mx = e.x + e.aimDX * 1.2, mz = e.z + e.aimDZ * 1.2;
          spawnEBullet(mx, mz, e.aimDX * c.bulletSpeed, e.aimDZ * c.bulletSpeed, 0.24, 'sniper');
          sfx.sniperShot(panOf(e.x));
          e.kx -= e.aimDX * 4; e.kz -= e.aimDZ * 4;
          burst(mx, GUN_Y, mz, ORANGE, 6, 5, 0.2);
          e.state = 'move'; e.st = rand(1.8, 2.8);
        }
      }
    } else {
      if (e.stun <= 0 && e.inside) {
        let ddx = ux, ddz = uz;
        if (e.type === 'mini') { const w = Math.sin(e.t * 5 + e.weave) * 0.35; ddx = ux - uz * w; ddz = uz + ux * w; const l = Math.hypot(ddx, ddz); ddx /= l; ddz /= l; }
        [ddx, ddz] = steerAroundObstacles(e, ddx, ddz);
        tx = ddx * c.speed; tz = ddz * c.speed;
      } else if (!e.inside) {
        tx = ux * c.speed; tz = uz * c.speed;
      }
      if (Math.hypot(e.vx, e.vz) > 0.5) faceYaw = Math.atan2(e.vx, e.vz);
    }
    // 진입 중(경기장 밖)일 때는 안쪽으로 곧장 들어온다
    if (!e.inside) {
      const ix = -Math.sign(e.x) * (Math.abs(e.x) > ARENA - 1 ? 1 : 0), iz = -Math.sign(e.z) * (Math.abs(e.z) > ARENA - 1 ? 1 : 0);
      const l = Math.hypot(ix, iz) || 1;
      tx = ix / l * Math.max(c.speed, 4); tz = iz / l * Math.max(c.speed, 4);
      if (Math.abs(e.x) < ARENA - 1.2 && Math.abs(e.z) < ARENA - 1.2) e.inside = true;
    }
    const acc = c.accel * dt;
    let ddx = tx - e.vx, ddz = tz - e.vz; const dl = Math.hypot(ddx, ddz);
    if (dl <= acc) { e.vx = tx; e.vz = tz; } else { e.vx += ddx / dl * acc; e.vz += ddz / dl * acc; }
    e.x += e.vx * dt; e.z += e.vz * dt;
    if (e.inside) {
      pushOutBoxes(e, e.radius);
      const L = ARENA - e.radius;
      e.x = clamp(e.x, -L, L); e.z = clamp(e.z, -L, L);
    }
    e.yaw += angDiff(e.yaw, faceYaw) * Math.min(1, dt * 10);
    // 충돌 피해
    // 막 생겨난(분열·소환) 드론은 등장 연출 동안 충돌 피해가 없다
    if (player.alive && e.spawnPop >= 1 && dist < e.radius + CFG.player.hurtRadius) {
      if (hurtPlayer(e.x, e.z, e.type)) {
        e.kx -= ux * 9; e.kz -= uz * 9; e.stun = 0.5;
      }
    }
  }
  // 서로 겹치지 않게 밀어내기
  for (let i = 0; i < ENEMY_MAX; i++) {
    const a = enemies[i]; if (!a.on) continue;
    for (let j = i + 1; j < ENEMY_MAX; j++) {
      const b = enemies[j]; if (!b.on) continue;
      const dx = b.x - a.x, dz = b.z - a.z, r = a.radius + b.radius + 0.1;
      const d2 = dx * dx + dz * dz;
      if (d2 < r * r && d2 > 1e-6) {
        const d = Math.sqrt(d2), k = (r - d) / d * 0.5;
        a.x -= dx * k; a.z -= dz * k; b.x += dx * k; b.z += dz * k;
      }
    }
    if (boss.on) {
      const dx = a.x - boss.x, dz = a.z - boss.z, r = a.radius + CFG.boss.radius, d2 = dx * dx + dz * dz;
      if (d2 < r * r && d2 > 1e-6) { const d = Math.sqrt(d2), k = (r - d) / d; a.x += dx * k; a.z += dz * k; }
    }
  }
}

function spawnEBullet(x, z, vx, vz, r, src) {
  const b = eBullets.find(q => !q.on);
  if (!b) return;
  Object.assign(b, { on: true, x, z, vx, vz, r, life: 4, src, t: 0 });
}

// =====================================================================
// 보스 "관제 코어"
// =====================================================================
function bossNextPattern() {
  if (!boss.order.length) {
    const o = ['barrage', 'charge', 'summon'];
    for (let k = o.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [o[k], o[j]] = [o[j], o[k]]; }
    if (o[0] === boss.last) o.push(o.shift());
    boss.order = o;
  }
  const p = boss.order.shift();
  boss.last = p;
  const p2 = boss.phase2;
  if (p === 'barrage') { boss.state = 'barrageTell'; boss.t = p2 ? 0.6 : 0.85; sfx.bossTell(); }
  else if (p === 'charge') { boss.chargesLeft = p2 ? 2 : 1; startChargeTell(); }
  else {
    // 소환은 호위 드론이 너무 많으면 탄막으로 대체
    let minions = 0; for (const e of enemies) if (e.on) minions++;
    if (minions >= 10) { boss.state = 'barrageTell'; boss.t = p2 ? 0.6 : 0.85; sfx.bossTell(); return; }
    boss.state = 'summonTell'; boss.t = 0.9;
    const n = p2 ? 5 : 3;
    for (let i = 0; i < portals.length; i++) {
      const pt = portals[i];
      if (i < n) {
        let tries = 0, x, z;
        do {
          const a = rand(0, TAU), r = rand(3.5, 5.5);
          x = clamp(boss.x + Math.cos(a) * r, -ARENA + 1.5, ARENA - 1.5); z = clamp(boss.z + Math.sin(a) * r, -ARENA + 1.5, ARENA - 1.5);
          tries++;
        } while ((pointBlocked(x, z, 0.8) || Math.hypot(x - player.x, z - player.z) < 4) && tries < 20);
        pt.x = x; pt.z = z; pt.mesh.visible = true; pt.mesh.position.set(x, 0.06, z);
      } else pt.mesh.visible = false;
    }
    sfx.summon();
  }
}
function startChargeTell() {
  boss.state = 'chargeTell';
  boss.t = boss.phase2 ? 0.7 : 0.95;
  const dx = player.x - boss.x, dz = player.z - boss.z, d = Math.hypot(dx, dz) || 1;
  boss.dirX = dx / d; boss.dirZ = dz / d;
  boss.chargeLen = Math.min(rayDistBoss(boss.x, boss.z, boss.dirX, boss.dirZ), 24);
  sfx.bossChargeTell();
}
function rayDistBoss(x, z, dx, dz) {
  // 보스 반경만큼 여유를 두고 장애물까지 거리
  let best = rayDist(x, z, dx, dz, 30);
  for (const s of [-1, 1]) {
    const ox = -dz * s * (CFG.boss.radius * 0.8), oz = dx * s * (CFG.boss.radius * 0.8);
    best = Math.min(best, rayDist(x + ox, z + oz, dx, dz, 30));
  }
  return Math.max(0, best - CFG.boss.radius);
}

function updateBoss(dt) {
  if (!boss.on) return;
  boss.spin += dt * (boss.phase2 ? 2.2 : 1.2);
  boss.flash -= dt;
  const p2 = boss.phase2;
  const dx = player.x - boss.x, dz = player.z - boss.z, dist = Math.hypot(dx, dz) || 1;
  let faceYaw = Math.atan2(dx, dz);
  boss.t -= dt;
  switch (boss.state) {
    case 'intro': {
      boss.introT += dt;
      boss.z = lerp(-(ARENA + 4), -11, Math.min(1, boss.introT / 2.4) ** 0.6);
      if (game.phase === 'boss') { boss.state = 'idle'; boss.t = 1.0; }
      break;
    }
    case 'idle': {
      if (dist > 4.5) { boss.vx = dx / dist * CFG.boss.speed; boss.vz = dz / dist * CFG.boss.speed; }
      else { boss.vx *= 0.9; boss.vz *= 0.9; }
      boss.x += boss.vx * dt; boss.z += boss.vz * dt;
      if (boss.t <= 0) bossNextPattern();
      break;
    }
    case 'barrageTell': {
      if (boss.t <= 0) { boss.state = 'barrage'; boss.ringsLeft = p2 ? 3 : 2; boss.t = 0; boss.ringOff = rand(0, TAU); }
      break;
    }
    case 'barrage': {
      if (boss.t <= 0) {
        const n = p2 ? 26 : 18, sp = p2 ? 9.5 : 8;
        for (let i = 0; i < n; i++) {
          const a = boss.ringOff + i / n * TAU;
          spawnEBullet(boss.x + Math.sin(a) * 1.9, boss.z + Math.cos(a) * 1.9, Math.sin(a) * sp, Math.cos(a) * sp, 0.24, 'boss');
        }
        boss.ringOff += Math.PI / n;
        sfx.bossBarrage();
        addTrauma(0.12);
        boss.ringsLeft--;
        boss.t = p2 ? 0.38 : 0.5;
        if (boss.ringsLeft <= 0) { boss.state = 'idle'; boss.t = p2 ? 1.0 : 1.7; }
      }
      break;
    }
    case 'chargeTell': {
      faceYaw = Math.atan2(boss.dirX, boss.dirZ);
      if (boss.t <= 0) { boss.state = 'charge'; boss.travelled = 0; sfx.bossCharge(); }
      break;
    }
    case 'charge': {
      faceYaw = Math.atan2(boss.dirX, boss.dirZ);
      const sp = p2 ? 19 : 16;
      const step = sp * dt;
      boss.x += boss.dirX * step; boss.z += boss.dirZ * step; boss.travelled += step;
      if (Math.random() < dt * 40) sparks.spawn(boss.x - boss.dirX * 1.5 + rand(-1, 1), 0.2, boss.z - boss.dirZ * 1.5 + rand(-1, 1), -boss.dirX * 4, 2, -boss.dirZ * 4, 0.4, 1.2, ORANGE, 6, 2);
      if (boss.travelled >= boss.chargeLen) {
        boss.state = 'recover'; boss.t = p2 ? 0.55 : 0.85;
        addTrauma(0.3); sfx.bossSlam();
        rings.spawn(boss.x, 0.08, boss.z, 0, 0, 0, 0.5, 1, ORANGE, 0, 0, 14);
        burst(boss.x + boss.dirX * 1.5, 0.6, boss.z + boss.dirZ * 1.5, ORANGE, 18, 9, 0.4);
      }
      break;
    }
    case 'recover': {
      faceYaw = boss.yaw;
      if (boss.t <= 0) {
        boss.chargesLeft--;
        if (boss.chargesLeft > 0) startChargeTell();
        else { boss.state = 'idle'; boss.t = p2 ? 0.9 : 1.5; }
      }
      break;
    }
    case 'summonTell': {
      if (Math.random() < dt * 30) {
        const pt = portals[Math.floor(Math.random() * (p2 ? 5 : 3))];
        sparks.spawn(pt.x + rand(-0.5, 0.5), 0.1, pt.z + rand(-0.5, 0.5), 0, rand(3, 6), 0, 0.4, 1, typeColor.charger, 0, 1);
      }
      if (boss.t <= 0) {
        const n = p2 ? 5 : 3;
        for (let i = 0; i < n; i++) {
          const pt = portals[i];
          const e = spawnEnemy('charger', pt.x, pt.z, { inside: true, pop: true });
          if (e) e.stun = 0.25;
          rings.spawn(pt.x, 0.08, pt.z, 0, 0, 0, 0.35, 0.4, typeColor.charger, 0, 0, 8);
          pt.mesh.visible = false;
        }
        boss.state = 'idle'; boss.t = p2 ? 1.1 : 1.8;
      }
      break;
    }
    case 'enrage': {
      if (Math.random() < dt * 60) burst(boss.x, boss.y, boss.z, ORANGE, 1, 10, 0.5);
      if (boss.t <= 0) { boss.state = 'idle'; boss.t = 0.6; }
      break;
    }
    case 'dead': break;
  }
  if (boss.state !== 'intro' && boss.state !== 'dead') {
    const o = { x: boss.x, z: boss.z };
    const hit = pushOutBoxes(o, CFG.boss.radius);
    boss.x = o.x; boss.z = o.z;
    const L = ARENA - CFG.boss.radius;
    boss.x = clamp(boss.x, -L, L); boss.z = clamp(boss.z, -L, L);
    if (hit && boss.state === 'charge') boss.travelled = boss.chargeLen; // 상자에 부딪히면 정지
  }
  boss.yaw += angDiff(boss.yaw, faceYaw) * Math.min(1, dt * (boss.state === 'charge' ? 2 : 5));
  // 충돌 피해
  if (boss.state !== 'intro' && boss.state !== 'dead' && player.alive && dist < CFG.boss.radius + CFG.player.hurtRadius) {
    if (hurtPlayer(boss.x, boss.z, 'bossRam')) { player.vx += dx / dist * 8; player.vz += dz / dist * 8; }
  }
}

function hitBoss(b) {
  if (boss.state === 'dead') return;
  boss.hp -= b.dmg;
  // 계속 맞아도 눈(패턴 예고)이 보이도록 번쩍임 간격을 둔다
  if (boss.flash < -0.07) boss.flash = 0.06;
  burst(b.x, GUN_Y, b.z, CYAN, 3, 6, 0.18);
  sfx.hit(panOf(boss.x));
  game.score += 10;
  if (!boss.phase2 && boss.hp <= boss.max / 2) {
    boss.phase2 = true;
    boss.state = 'enrage'; boss.t = 1.2; boss.order = [];
    tellRing.visible = false; lane.visible = false; for (const p of portals) p.mesh.visible = false;
    showBanner('관제 코어 과부하', '패턴이 빨라진다!', 'warn', 2);
    sfx.bossRoar(); addTrauma(0.4);
    rings.spawn(boss.x, 0.08, boss.z, 0, 0, 0, 0.8, 1, ORANGE, 0, 0, 20);
  }
  if (boss.hp <= 0) bossDefeated();
}

function bossDefeated() {
  boss.hp = 0;
  boss.state = 'dead';
  tellRing.visible = false; lane.visible = false; for (const p of portals) p.mesh.visible = false;
  game.kills++;
  addScore(CFG.boss.score);
  const hpBonus = player.hp * 1000;
  const timeBonus = Math.max(0, Math.round((240 - game.playTime) * 20));
  game.score += hpBonus + timeBonus;
  game.resultBonus = { hpBonus, timeBonus };
  // 보스 처치: 슬로모션
  game.slowFrom = 0.15; game.slowDur = 0.9; game.slowT = 0.9;
  game.hitstop = 0.08;
  addTrauma(1);
  sfx.kill(0, true);
  for (const e of enemies) if (e.on) killEnemy(e, false);
  clearEnemyBullets();
  game.bossBoomT = 0;
  endGame(true);
}

// =====================================================================
// 탄
// =====================================================================
function segCircle(x0, z0, x1, z1, cx, cz, r) {
  const dx = x1 - x0, dz = z1 - z0;
  const fx = x0 - cx, fz = z0 - cz;
  const l2 = dx * dx + dz * dz;
  let t = l2 > 0 ? -(fx * dx + fz * dz) / l2 : 0;
  t = clamp(t, 0, 1);
  const qx = fx + dx * t, qz = fz + dz * t;
  return qx * qx + qz * qz <= r * r;
}

function updateBullets(dt) {
  const sp = CFG.player.bulletSpeed;
  for (const b of pBullets) {
    if (!b.on) continue;
    b.px = b.x; b.pz = b.z;
    b.x += b.dx * sp * dt; b.z += b.dz * sp * dt;
    b.life -= dt;
    if (b.life <= 0 || Math.abs(b.x) > ARENA + 1 || Math.abs(b.z) > ARENA + 1) { b.on = false; continue; }
    if (pointBlocked(b.x, b.z, 0.05)) {
      b.on = false;
      burst(b.x - b.dx * 0.2, GUN_Y, b.z - b.dz * 0.2, CYAN, 3, 5, 0.15);
      sfx.crateHit(panOf(b.x));
      continue;
    }
    for (const e of enemies) {
      if (!e.on || e.id === b.last) continue;
      if (segCircle(b.px, b.pz, b.x, b.z, e.x, e.z, e.radius + 0.12)) {
        if (!b.hit) { b.hit = true; game.hitsLanded++; }
        hitEnemy(e, b);
        b.last = e.id;
        if (b.pierce > 0) { b.pierce--; } else { b.on = false; break; }
      }
    }
    if (b.on && boss.on && boss.state !== 'dead' && boss.state !== 'intro' && b.last !== -2) {
      if (segCircle(b.px, b.pz, b.x, b.z, boss.x, boss.z, CFG.boss.radius)) {
        if (!b.hit) { b.hit = true; game.hitsLanded++; }
        hitBoss(b);
        b.last = -2;
        if (b.pierce > 0) b.pierce--; else b.on = false;
      }
    }
  }
  for (const b of eBullets) {
    if (!b.on) continue;
    const ox = b.x, oz = b.z;
    b.x += b.vx * dt; b.z += b.vz * dt; b.life -= dt; b.t += dt;
    if (b.life <= 0 || Math.abs(b.x) > ARENA + 2 || Math.abs(b.z) > ARENA + 2) { b.on = false; continue; }
    if (pointBlocked(b.x, b.z, 0.05)) { b.on = false; burst(b.x, GUN_Y, b.z, ORANGE, 4, 4, 0.2); continue; }
    if (player.alive && segCircle(ox, oz, b.x, b.z, player.x, player.z, CFG.player.hurtRadius + b.r * 0.6)) {
      if (player.iframes <= 0 && player.dashT <= 0) { if (hurtPlayer(ox, oz, b.src === 'sniper' ? 'sniper' : 'bossShot')) b.on = false; }
    }
  }
}

// =====================================================================
// 시뮬레이션 한 스텝
// =====================================================================
function simStep(dt) {
  const ph = game.phase;
  if (ph === 'wave' || ph === 'rest' || ph === 'bossIntro' || ph === 'boss') game.playTime += dt;
  if (game.comboT > 0) { game.comboT -= dt; if (game.comboT <= 0) game.combo = 0; }
  updatePlayer(dt);
  updateEnemies(dt);
  updateBoss(dt);
  updateBullets(dt);
  if (ph === 'wave') {
    updateSpawner(dt);
    if (!game.queue.length && remainingEnemies() === 0) waveCleared();
  } else if (ph === 'rest') {
    game.phaseT -= dt;
    if (game.phaseT <= 0) showUpgrade();
  } else if (ph === 'bossIntro') {
    game.phaseT -= dt;
    if (game.phaseT <= 0) game.phase = 'boss';
  }
}

// =====================================================================
// 렌더링 갱신
// =====================================================================
const camFocus = new THREE.Vector3(0, 0, 6);
const _q = new THREE.Quaternion();
let shakeT = 0;
const _tmpC = new THREE.Color();

function updateCamera(rdt) {
  let tx = player.x, tz = player.z;
  if (game.phase === 'title') { tx = 0; tz = 3; }
  else if (player.alive) { tx += player.aimX * CFG.cam.lead; tz += player.aimZ * CFG.cam.lead; }
  if (boss.on && boss.state !== 'dead' && player.alive && (game.phase === 'boss' || game.phase === 'bossIntro')) {
    const bx = boss.x - player.x, bz = boss.z - player.z, bd = Math.hypot(bx, bz) || 1;
    const pull = Math.min(bd * 0.3, 5);
    tx += bx / bd * pull; tz += bz / bd * pull;
  }
  if (game.phase === 'outro' && boss.on) { tx = lerp(player.x, boss.x, 0.5); tz = lerp(player.z, boss.z, 0.5); }
  const k = 1 - Math.exp(-CFG.cam.follow * rdt);
  camFocus.x += (tx - camFocus.x) * k; camFocus.z += (tz - camFocus.z) * k;
  shakeT += rdt;
  game.trauma = Math.max(0, game.trauma - rdt * 1.6);
  const s = game.trauma * game.trauma;
  const ox = s * 0.7 * (Math.sin(shakeT * 41) * 0.6 + Math.sin(shakeT * 67 + 1.3) * 0.4);
  const oz = s * 0.7 * (Math.sin(shakeT * 37 + 2.1) * 0.6 + Math.sin(shakeT * 59 + 0.4) * 0.4);
  let fx = camFocus.x, fz = camFocus.z;
  if (game.phase === 'title') { const t = performance.now() / 1000; fx += Math.sin(t * 0.2) * 3; }
  camera.position.set(fx + ox, CFG.cam.height, fz + CAM_BACK + oz);
  camera.lookAt(fx + ox, 0, fz + oz);
  camera.rotateZ(s * 0.04 * Math.sin(shakeT * 29));
}

function renderEntities(rdt, sdt, now) {
  const t = now / 1000;
  // 플레이어
  P3.root.position.set(player.x, 0, player.z);
  footRing.position.set(player.x, 0.03, player.z);
  footRing.rotation.y = Math.atan2(player.aimX, player.aimZ);
  footRing.visible = player.alive && game.phase !== 'title';
  const sp = Math.hypot(player.vx, player.vz);
  if (sp > 0.5) player.moveYaw += angDiff(player.moveYaw, Math.atan2(player.vx, player.vz)) * Math.min(1, rdt * 14);
  P3.lower.rotation.y = player.moveYaw;
  P3.upper.rotation.y = Math.atan2(player.aimX, player.aimZ);
  P3.upper.position.y = 0.45 + Math.sin(t * 6) * 0.015 * (sp > 0.5 ? 2 : 1);
  P3.upper.rotation.z = clamp(-(player.vx * Math.cos(P3.upper.rotation.y) - player.vz * Math.sin(P3.upper.rotation.y)) * 0.012, -0.1, 0.1);
  const blink = player.iframes > 0 && player.dashT <= 0 && Math.floor(player.iframes * 16) % 2 === 0;
  P3.root.visible = player.alive && !blink;
  P3.antenna.visible = Math.floor(t * 2) % 2 === 0;

  for (const g of ghosts) {
    if (g.t > 0) { g.t -= rdt; g.mat.opacity = Math.max(0, g.t / 0.22) * 0.45; if (g.t <= 0) g.g.visible = false; }
  }
  for (const f of muzzleFx) { f.t -= rdt; f.mesh.visible = f.t > 0; }
  muzzleLight.intensity = Math.max(0, muzzleLight.intensity - rdt * 300);

  // 적
  R.chargerBody.begin(); R.chargerEye.begin(); R.sniperBody.begin(); R.sniperEye.begin(); R.splitterBody.begin(); R.splitterEye.begin();
  R.laser.begin(); R.laserDot.begin();
  for (const e of enemies) {
    if (!e.on) continue;
    let s = e.type === 'mini' ? 0.66 : 1;
    s *= 0.4 + 0.6 * e.spawnPop;
    if (e.flash > 0) s *= 1.12;
    const hover = (e.inside ? 1.0 : 1.0 + Math.min(2, (Math.max(Math.abs(e.x), Math.abs(e.z)) - ARENA + 1) * 0.6)) + Math.sin(t * 3 + e.id) * 0.08;
    const fwd = e.vx * Math.sin(e.yaw) + e.vz * Math.cos(e.yaw);
    const tilt = clamp(fwd * 0.05, -0.3, 0.3);
    const fl = e.flash > 0 ? 1 : 0;
    if (e.type === 'charger' || e.type === 'mini') {
      R.chargerBody.push(e.x, hover, e.z, e.yaw, tilt, 0, s, s, s, fl);
      R.chargerEye.push(e.x, hover, e.z, e.yaw, tilt, 0, s, s, s);
    } else if (e.type === 'sniper') {
      R.sniperBody.push(e.x, hover + 0.1, e.z, e.yaw, 0, 0, s, s, s, fl);
      R.sniperEye.push(e.x, hover + 0.1, e.z, e.yaw, 0, 0, s, s, s);
      if (e.state === 'aim' && player.alive) {
        const c = CFG.enemy.sniper;
        const locked = e.st <= c.lockTime;
        const prog = 1 - e.st / c.aimTime;
        const ox = e.x + e.aimDX * 1.2, oz = e.z + e.aimDZ * 1.2;
        const len = rayDist(ox, oz, e.aimDX, e.aimDZ, 40);
        const yaw = Math.atan2(e.aimDX, e.aimDZ);
        let inten, w;
        if (locked) { const bl = Math.floor(now / 55) % 2; inten = bl ? 2.2 : 0.9; w = 0.2; }
        else { inten = 0.3 + prog * 0.6 + Math.sin(now / 60) * 0.06; w = 0.05 + prog * 0.06; }
        _tmpC.setRGB(1, 0.03, 0.06).multiplyScalar(inten);
        R.laser.push(ox, GUN_Y, oz, yaw, 0, 0, w, w, len, 0, _tmpC);
        // 조준 끝 표시(로봇 위치 근처 원)
        const pd = Math.min(len, Math.hypot(player.x - ox, player.z - oz));
        _tmpC.setRGB(1, 0.04, 0.08).multiplyScalar(inten * 0.9);
        const rs = locked ? 1.1 : 1.6 - prog * 0.6;
        R.laserDot.push(ox + e.aimDX * pd, 0.06, oz + e.aimDZ * pd, 0, 0, 0, rs, 1, rs, 0, _tmpC);
      }
    } else {
      const spin = e.t * 2;
      R.splitterBody.push(e.x, hover + 0.15, e.z, spin, 0, 0, s, s, s, fl);
      R.splitterEye.push(e.x, hover + 0.15, e.z, spin, 0, 0, s, s * (1 + Math.sin(t * 8 + e.id) * 0.1), s);
    }
  }
  R.chargerBody.end(); R.chargerEye.end(); R.sniperBody.end(); R.sniperEye.end(); R.splitterBody.end(); R.splitterEye.end();
  R.laser.end(); R.laserDot.end();

  // 탄
  R.pBullet.begin(); R.pBulletGlow.begin();
  for (const b of pBullets) {
    if (!b.on) continue;
    const age = CFG.player.bulletLife - b.life;
    const stretch = Math.min(1, 0.35 + age * 12);
    R.pBullet.push(b.x, GUN_Y, b.z, b.yaw, 0, 0, 1, 1, stretch, 0);
    R.pBulletGlow.push(b.x, GUN_Y - 0.02, b.z, b.yaw, 0, 0, 1, 1, stretch, 0);
  }
  R.pBullet.end(); R.pBulletGlow.end();
  R.eBullet.begin(); R.eBulletHalo.begin();
  for (const b of eBullets) {
    if (!b.on) continue;
    const pulse = 1 + Math.sin(t * 20 + b.x) * 0.12;
    const sc = b.src === 'sniper' ? 1.25 : 1;
    if (b.src === 'sniper') {
      const yaw = Math.atan2(b.vx, b.vz);
      R.eBullet.push(b.x, GUN_Y, b.z, yaw, 0, 0, sc, sc, 2.6, 0);
    } else R.eBullet.push(b.x, GUN_Y, b.z, 0, 0, 0, sc, sc, sc, 0);
    R.eBulletHalo.push(b.x, GUN_Y - 0.05, b.z, 0, 0, 0, pulse * sc, 1, pulse * sc, 0);
  }
  R.eBullet.end(); R.eBulletHalo.end();

  sparks.update(sdt); debris.update(sdt); rings.update(sdt);
  sparks.render(); debris.render(); rings.render();

  // 보스
  if (boss.on) {
    const B = BOSS3;
    const by = boss.y + Math.sin(t * 1.6) * 0.12 + (boss.state === 'intro' ? Math.max(0, 1 - boss.introT / 2.4) * 6 : 0);
    B.root.position.set(boss.x, by, boss.z);
    B.root.rotation.y = boss.yaw;
    B.shield.rotation.y = boss.spin;
    B.ringA.rotation.z = boss.spin * 0.6;
    B.ringB.rotation.z = -boss.spin * 1.1;
    let eyeK = boss.phase2 ? 3.4 : 2.6;
    let eyeS = 1;
    tellRing.visible = false; lane.visible = false;
    if (boss.state === 'barrageTell') {
      const dur = boss.phase2 ? 0.6 : 0.85;
      const p = 1 - Math.max(0, boss.t) / dur;
      eyeS = 1 + p * 0.6; eyeK = 3 + p * 3;
      tellRing.visible = true;
      tellRing.position.set(boss.x, 0.05, boss.z);
      const rs = lerp(6, 2.2, p);
      tellRing.scale.set(rs, 1, rs);
      tellRingMat.opacity = 0.3 + p * 0.7;
      tellRingMat.color.setRGB(1, 0.48, 0.1).multiplyScalar(1.5 + p * 1.5);
    } else if (boss.state === 'chargeTell') {
      lane.visible = true;
      lane.position.set(boss.x, 0.05, boss.z);
      lane.rotation.y = Math.atan2(boss.dirX, boss.dirZ);
      lane.scale.set(CFG.boss.radius * 2, 1, boss.chargeLen + CFG.boss.radius);
      laneTex.offset.y = -t * 2.5;
      laneTex.repeat.y = (boss.chargeLen + CFG.boss.radius) / 4;
      laneMat.opacity = 0.45 + 0.45 * (Math.floor(now / 90) % 2);
      eyeK = 4;
    } else if (boss.state === 'recover') {
      eyeK = 0.6; eyeS = 0.8;
    } else if (boss.state === 'summonTell') {
      for (const pt of portals) if (pt.mesh.visible) { const s2 = 1 + Math.sin(now / 70) * 0.15 + (0.9 - boss.t) * 0.6; pt.mesh.scale.set(s2, 1, s2); pt.mesh.rotation.y = t * 3; }
    } else if (boss.state === 'enrage') {
      eyeK = 5 + Math.sin(now / 40) * 2;
      B.root.position.x += rand(-0.08, 0.08); B.root.position.z += rand(-0.08, 0.08);
    }
    B.eye.scale.setScalar(eyeS);
    B.eyeMat.color.setRGB(1, boss.phase2 ? 0.22 : 0.35, 0.1).multiplyScalar(eyeK);
    const fl = boss.flash > 0 ? 0.45 : 0;
    for (const m of B.mats) m.emissive.setRGB(fl, fl, fl);
    if (boss.state === 'dead') {
      game.bossBoomT = (game.bossBoomT || 0) + sdt;
      if (Math.random() < sdt * 25) {
        const a = rand(0, TAU);
        burst(boss.x + Math.cos(a) * 1.2, by + rand(-1, 1), boss.z + Math.sin(a) * 1.2, Math.random() < 0.5 ? ORANGE : WHITE, 10, 10, 0.5);
        sfx.kill(0, false);
      }
      B.root.rotation.z = Math.sin(now / 30) * 0.05;
    }
  }

  // 갑판 연출: 반응로 맥동, 비상등 회전
  const r = world.reactor;
  r.r1.rotation.z = t * 0.8; r.r2.rotation.z = -t * 1.3;
  const pulse = 0.8 + Math.sin(t * 2.2) * 0.2;
  r.core.material.color.setRGB(0.23, 0.62, 1).multiplyScalar(1.0 * pulse + 0.3);
  world.reactorLight.intensity = 80 + Math.sin(t * 2.2) * 15;
  world.gateLights.forEach((l, i) => { l.intensity = 45 + 35 * Math.max(0, Math.sin(t * 3 + i * 1.6)); });
  world.beacons.forEach((b, i) => { b.rotation.y = t * 6 + i; b.material.color.setRGB(1, 0.12, 0.18).multiplyScalar(1.6 + 1.8 * Math.max(0, Math.sin(t * 6 + i))); });
}

// 화면 밖 적 화살표 + 조준점
const _p = new THREE.Vector3();
function drawOverlay() {
  const w = window.innerWidth, h = window.innerHeight;
  octx.clearRect(0, 0, w, h);
  if (!isPlayable() && game.phase !== 'dying' && game.phase !== 'outro') return;
  const cx = w / 2, cy = h / 2;
  const mTop = 78, mSide = 26, mBot = usingTouch ? 26 : 26;
  const drawArrow = (x, z, color, size, flashOn) => {
    _p.set(x, 1, z).project(camera);
    if (Math.abs(_p.x) <= 1 && Math.abs(_p.y) <= 1) return;
    let sx = _p.x * cx, sy = -_p.y * cy;
    const ang = Math.atan2(sy, sx);
    const hx = cx - mSide, hyTop = cy - mTop, hyBot = cy - mBot;
    const hy = sy < 0 ? hyTop : hyBot;
    const k = Math.min(hx / Math.abs(sx || 1e-6), hy / Math.abs(sy || 1e-6));
    sx *= k; sy *= k;
    const ax = cx + sx, ay = cy + sy;
    const d = Math.hypot(x - player.x, z - player.z);
    octx.save();
    octx.translate(ax, ay); octx.rotate(ang);
    octx.globalAlpha = clamp(1.25 - d / 30, 0.4, 1);
    octx.fillStyle = color;
    octx.shadowColor = color; octx.shadowBlur = flashOn ? 16 : 6;
    octx.beginPath(); octx.moveTo(size, 0); octx.lineTo(-size * 0.7, size * 0.75); octx.lineTo(-size * 0.35, 0); octx.lineTo(-size * 0.7, -size * 0.75); octx.closePath(); octx.fill();
    octx.restore();
  };
  for (const e of enemies) {
    if (!e.on) continue;
    const aiming = e.type === 'sniper' && e.state === 'aim';
    const col = aiming ? (Math.floor(performance.now() / 80) % 2 ? '#ffffff' : '#ff2f45') : ({ charger: '#ff5050', mini: '#ff7060', sniper: '#ff5af2', splitter: '#ffd23a' }[e.type]);
    drawArrow(e.x, e.z, col, e.type === 'mini' ? 8 : 11, aiming);
  }
  if (boss.on && boss.state !== 'dead') drawArrow(boss.x, boss.z, '#ff8a2a', 20, true);
  // 조준점
  if (!usingTouch && mouse.inside && player.alive) {
    const x = mouse.x, y = mouse.y;
    octx.strokeStyle = '#3ee6ff'; octx.lineWidth = 2; octx.shadowColor = '#3ee6ff'; octx.shadowBlur = 6;
    const rr = mouse.down ? 9 : 11;
    octx.beginPath(); octx.arc(x, y, rr, 0, TAU); octx.stroke();
    octx.beginPath();
    octx.moveTo(x - rr - 6, y); octx.lineTo(x - rr + 2, y);
    octx.moveTo(x + rr - 2, y); octx.lineTo(x + rr + 6, y);
    octx.moveTo(x, y - rr - 6); octx.lineTo(x, y - rr + 2);
    octx.moveTo(x, y + rr - 2); octx.lineTo(x, y + rr + 6);
    octx.stroke();
    octx.fillStyle = '#ffffff'; octx.fillRect(x - 1, y - 1, 2, 2);
    octx.shadowBlur = 0;
  }
}

// =====================================================================
// 메인 루프
// =====================================================================
let last = performance.now();
let acc = 0;
let bootReady = false;

function frame(now) {
  let rdt = Math.min(0.1, (now - last) / 1000);
  last = now;
  // 성능: 느리면 해상도를 낮춘다
  game.fpsAcc += rdt; game.fpsN++;
  if (game.fpsAcc >= 1) {
    game.fps = game.fpsN / game.fpsAcc; game.fpsAcc = 0; game.fpsN = 0;
    if (game.fps < 45 && pixelRatio > 1) { game.slowFrames++; if (game.slowFrames >= 2) { pixelRatio = Math.max(1, pixelRatio - 0.25); resize(); game.slowFrames = 0; } }
    else game.slowFrames = 0;
  }
  if (upgradeLock > 0) upgradeLock -= rdt;
  let sdt = 0;
  const simPhase = ['wave', 'rest', 'bossIntro', 'boss', 'outro', 'dying'].includes(game.phase);
  if (simPhase && !game.paused) {
    // 슬로모션 (실시간 기준)
    if (game.slowT > 0) {
      game.slowT -= rdt;
      const p = 1 - Math.max(0, game.slowT) / game.slowDur;
      game.timeScale = lerp(game.slowFrom, 1, p * p);
    } else game.timeScale = 1;
    if (game.hitstop > 0) { game.hitstop -= rdt; }
    else {
      acc += rdt * game.timeScale;
      let steps = 0;
      while (acc >= STEP && steps < 12) { simStep(STEP); acc -= STEP; sdt += STEP; steps++; }
      if (steps >= 12) acc = 0;
    }
    if (game.phase === 'outro' || game.phase === 'dying') {
      game.endT += rdt;
      if (game.phase === 'outro' && game.endT > 0.9 && boss.on && BOSS3.root.visible) {
        BOSS3.root.visible = false;
        burst(boss.x, boss.y, boss.z, ORANGE, 80, 16, 1.0);
        burst(boss.x, boss.y, boss.z, WHITE, 40, 12, 0.6);
        for (let i = 0; i < 26; i++) debris.spawn(boss.x, boss.y, boss.z, rand(-9, 9), rand(4, 12), rand(-9, 9), 2.6, rand(1.5, 2.6), null, 20, 0.4);
        rings.spawn(boss.x, 0.1, boss.z, 0, 0, 0, 0.9, 1, ORANGE, 0, 0, 30);
        addTrauma(1); sfx.kill(0, true); sfx.victory();
        showBanner('관제 코어 격파', '반응로 안정화', 'good', 2.5);
      }
      if (game.endT > (game.phase === 'outro' ? 3.0 : 2.0)) showResult();
    }
  } else if (game.phase === 'result') game.endT += rdt;

  if (!game.paused) {
    updateAim();
    updateCamera(rdt);
  }
  renderEntities(rdt, sdt, now);
  if (game.bannerT > 0) { game.bannerT -= rdt; if (game.bannerT <= 0) ui.banner.classList.remove('show'); }
  if (game.pendingHint && isPlayable() && !game.paused) {
    game.pendingHint.t -= rdt;
    if (game.pendingHint.t <= 0) { showHint(game.pendingHint.html, game.pendingHint.dur); game.pendingHint = null; }
  }
  if (game.hintT > 0 && !game.paused) { game.hintT -= rdt; if (game.hintT <= 0) ui.hint.classList.remove('show'); }
  if (game.phase !== 'title') updateHud();
  drawOverlay();
  canvas.style.cursor = (isPlayable() && !game.paused) ? 'none' : 'default';
  composer.render(rdt);
}

// 셰이더를 미리 컴파일해 첫 전투의 끊김을 줄인다
function warmup() {
  const e1 = spawnEnemy('charger', 0, 0, { inside: true }), e2 = spawnEnemy('sniper', 2, 0, { inside: true }), e3 = spawnEnemy('splitter', 4, 0, { inside: true });
  pBullets[0].on = true; Object.assign(pBullets[0], { x: 0, z: 0, dx: 0, dz: 1, yaw: 0, life: 0.5 });
  eBullets[0].on = true; Object.assign(eBullets[0], { x: 0, z: 0, vx: 0, vz: 1, src: 'boss', r: 0.2, life: 1, t: 0 });
  e2.state = 'aim'; e2.st = 0.5;
  burst(0, 1, 0, CYAN, 2, 1, 0.1); debris.spawn(0, 1, 0, 0, 0, 0, 0.1, 1, null); rings.spawn(0, 0.1, 0, 0, 0, 0, 0.1, 1, CYAN);
  BOSS3.root.visible = true; tellRing.visible = true; lane.visible = true; for (const g of ghosts) g.g.visible = true; for (const f of muzzleFx) f.mesh.visible = true;
  renderEntities(0.016, 0.0, performance.now());
  try { renderer.compile(scene, camera); } catch (err) { /* 무시 */ }
  composer.render(0.016);
  for (const e of [e1, e2, e3]) e.on = false;
  pBullets[0].on = false; eBullets[0].on = false;
  BOSS3.root.visible = false; tellRing.visible = false; lane.visible = false; for (const g of ghosts) g.g.visible = false;
  sparks.clear(); debris.clear(); rings.clear();
}

warmup();
renderer.setAnimationLoop(frame);
bootReady = true;
window.__bootOk = true;
const btnStart = $('btnStart');
btnStart.disabled = false; btnStart.textContent = '시작하기 (Enter)';
$('bestTitle').textContent = bestScore ? `최고 기록 ${bestScore.toLocaleString('ko-KR')}` : '';

// 테스트 전용 훅 (?test 일 때만)
if (TEST) {
  window.__game = {
    get state() {
      return {
        phase: game.phase, paused: game.paused, wave: game.wave, hp: player.hp, alive: player.alive, score: Math.floor(game.score),
        kills: game.kills, shots: game.shots, hits: game.hitsLanded, playTime: game.playTime, queue: game.queue.length, left: remainingEnemies(),
        enemies: enemies.filter(e => e.on).map(e => ({ type: e.type, x: e.x, z: e.z, state: e.state, inside: e.inside })),
        eBullets: eBullets.filter(b => b.on).length, pBullets: pBullets.filter(b => b.on).length,
        player: { x: player.x, z: player.z, dashCd: player.dashCd, iframes: player.iframes },
        boss: boss.on ? { x: boss.x, z: boss.z, hp: boss.hp, state: boss.state, phase2: boss.phase2 } : null,
        stats: { ...stats }, upg: { ...upgLevels }, fps: game.fps, pixelRatio,
      };
    },
    project(x, z, y = 1) { _p.set(x, y, z).project(camera); return { x: (_p.x + 1) / 2 * window.innerWidth, y: (1 - _p.y) / 2 * window.innerHeight }; },
    skipToWave(n) { for (const e of enemies) e.on = false; game.queue = []; beginWave(n); },
    killAll() { for (const e of enemies) if (e.on) killEnemy(e, true); game.queue = []; },
    damageBoss(n) { if (boss.on) { boss.hp = Math.max(1, boss.hp - n); if (boss.hp <= boss.max / 2 && !boss.phase2) hitBoss({ dmg: 0, x: boss.x, z: boss.z }); } },
    stress() {
      for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; spawnEnemy(['charger', 'sniper', 'splitter'][i % 3], Math.cos(a) * 14, Math.sin(a) * 14, { inside: true }); }
      for (let i = 0; i < 300; i++) { const a = i / 300 * TAU; spawnEBullet(Math.cos(a) * 8, Math.sin(a) * 8, Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.24, 'boss'); }
    },
    god(v) { window.__god = v; },
  };
}
