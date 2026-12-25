import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { PARAMS, QUALITY, makeRng } from './params.js';
import { World } from './world.js';
import { Fox } from './fox.js';
import { Course } from './obstacles.js';
import { makeGlowMaterial, ParticlePool } from './fx.js';
import { Sfx } from './audio.js';

// ------------------------------------------------------------
// 설정: URL 파라미터 (?seed=123&q=high&debug=1&god=1&autostart=1)
// ------------------------------------------------------------
const url = new URLSearchParams(location.search);
const DEBUG = url.has('debug');
const GOD = DEBUG && url.has('god');
const qKey = url.get('q') || localStorage.getItem('foxSpiritQuality') || 'mid';
const QUAL = QUALITY[qKey] || QUALITY.mid;
const FIXED_SEED = url.has('seed') ? (parseInt(url.get('seed'), 10) >>> 0) : null;
const G = PARAMS.gameplay;

const $ = (id) => document.getElementById(id);
const ui = {
  hud: $('hud'), score: $('score'), flies: $('flies'), combo: $('combo'), dist: $('dist'),
  timer: $('timer'), speed: $('speed'), speedfill: $('speedfill'), lives: $('lives'), toast: $('toast'),
  start: $('start'), pause: $('pause'), over: $('over'), best: $('best'), debug: $('debug'),
};

// ------------------------------------------------------------
// 렌더러 / 씬
// ------------------------------------------------------------
const canvas = $('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QUAL.antialias, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, QUAL.pixelRatio));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = PARAMS.light.exposure;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = QUAL.shadows;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.info.autoReset = false;

const scene = new THREE.Scene();
const fog = new THREE.FogExp2(PARAMS.atmosphere.fogColor.clone(), PARAMS.atmosphere.fogDensity);
scene.fog = fog;
scene.background = PARAMS.atmosphere.fogColor.clone();

const camera = new THREE.PerspectiveCamera(PARAMS.camera.fovBase, window.innerWidth / window.innerHeight, 0.1, 600);

// 달빛 (하늘의 달 원반과 같은 방향)
const L = PARAMS.light;
const hemi = new THREE.HemisphereLight(L.hemiSky, L.hemiGround, L.hemiIntensity);
scene.add(hemi);
const moon = new THREE.DirectionalLight(L.moonColor, L.moonIntensity);
moon.castShadow = QUAL.shadows;
moon.shadow.mapSize.set(QUAL.shadowMap, QUAL.shadowMap);
const SH = 42;
Object.assign(moon.shadow.camera, { left: -SH, right: SH, top: SH, bottom: -SH, near: 1, far: 300 });
moon.shadow.bias = -0.0004;
moon.shadow.normalBias = 0.05;
scene.add(moon, moon.target);
// 그림자 텍셀 스냅용 광원 기준축
const lightFwd = L.moonDir.clone().negate();
const lightRight = new THREE.Vector3().crossVectors(lightFwd, new THREE.Vector3(0, 1, 0)).normalize();
const lightUp = new THREE.Vector3().crossVectors(lightRight, lightFwd).normalize();
const texel = (SH * 2) / QUAL.shadowMap;

// ------------------------------------------------------------
// 월드 구성
// ------------------------------------------------------------
let seed = FIXED_SEED ?? ((Math.random() * 1e9) >>> 0);
const worldRng = makeRng(FIXED_SEED ?? 20261225);
const world = new World(scene, QUAL, worldRng);
const glowMat = makeGlowMaterial();
world.attachGlow(glowMat);
const fox = new Fox();
scene.add(fox.root);
const course = new Course(scene, makeRng(seed), world.barkTexture, glowMat);
const wisps = new ParticlePool(260, glowMat);
const sparks = new ParticlePool(220, glowMat);
scene.add(wisps.points, sparks.points);
const sfx = new Sfx();
if (DEBUG && url.get('pattern')) course.forcePattern = url.get('pattern');

// 후처리 (블룸) — 끄면 후처리 없는 기본 이미지
let composer = null, bloomPass = null;
let bloomOn = QUAL.bloom;
function buildComposer() {
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight),
    PARAMS.post.bloomStrength, PARAMS.post.bloomRadius, PARAMS.post.bloomThreshold);
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());
}
buildComposer();

// ------------------------------------------------------------
// 게임 상태
// ------------------------------------------------------------
const state = {
  mode: 'menu',            // menu | playing | paused | dying | over
  t: 0, dist: 0, speed: 10, slowMul: 1,
  lane: 1, x: 0, prevX: 0, laneVel: 0,
  y: 0, vy: 0, air: false, slideT: 0, slideK: 0, fastFall: false,
  lives: G.lives, invuln: 0, hitFlash: 0, shake: 0,
  flies: 0, flyScore: 0, streak: 0, bestMult: 1,
  dyingT: 0, dawn: 0, victory: false,
  lastMult: 1, nextSpeedToast: 20,
};
let time = 0;
let best = parseInt(localStorage.getItem('foxSpiritBest') || '0', 10);
ui.best.textContent = best.toLocaleString('ko-KR');

function resetRun() {
  if (FIXED_SEED === null) seed = (Math.random() * 1e9) >>> 0;
  course.rng = makeRng(seed);
  Object.assign(state, {
    t: 0, dist: 0, speed: G.startSpeed, slowMul: 1, lane: 1, x: 0, prevX: 0, laneVel: 0,
    y: 0, vy: 0, air: false, slideT: 0, slideK: 0, fastFall: false,
    lives: G.lives, invuln: 0, hitFlash: 0, shake: 0, flies: 0, flyScore: 0, streak: 0, bestMult: 1,
    dyingT: 0, dawn: 0, victory: false, lastMult: 1, nextSpeedToast: 20,
  });
  world.reset(0);
  course.reset(0);
  wisps.clear(); sparks.clear();
  renderLives();
}

function startRun() {
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  sfx.ensure();
  resetRun();
  state.mode = 'playing';
  ui.start.classList.add('hidden'); ui.over.classList.add('hidden'); ui.pause.classList.add('hidden');
  ui.hud.classList.remove('hidden');
  toast('달려라, 여우 정령!', 1.6);
}

function renderLives() {
  ui.lives.innerHTML = '';
  for (let i = 0; i < G.lives; i++) {
    const d = document.createElement('div');
    d.className = 'flame' + (i < state.lives ? '' : ' off');
    ui.lives.appendChild(d);
  }
}

let toastTimer = 0;
function toast(msg, dur = 1.4) {
  ui.toast.textContent = msg; ui.toast.classList.add('show'); toastTimer = dur;
}

const fmtTime = (s) => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const multOf = (streak) => Math.min(G.maxCombo, 1 + Math.floor(streak / G.comboStep));
const totalScore = () => Math.floor(state.dist) + state.flyScore + (state.victory ? G.dawnBonus + state.lives * 500 : 0);

function endRun(victory) {
  state.mode = 'over';
  state.victory = victory;
  const score = totalScore();
  const isBest = score > best;
  if (isBest) { best = score; localStorage.setItem('foxSpiritBest', String(best)); }
  ui.best.textContent = best.toLocaleString('ko-KR');
  $('over-title').textContent = victory ? '새벽에 닿았어요!' : '정령의 불꽃이 꺼졌어요';
  $('over-sub').textContent = victory
    ? `밤새 달린 여우 정령이 숲 끝의 새벽빛에 닿았습니다. 새벽 보너스 +${G.dawnBonus.toLocaleString('ko-KR')}, 남은 불꽃 보너스 +${(state.lives * 500).toLocaleString('ko-KR')}`
    : '숲의 어둠이 정령을 붙잡았어요. 다시 달려볼까요?';
  $('r-score').textContent = score.toLocaleString('ko-KR');
  $('r-flies').textContent = `${state.flies}마리`;
  $('r-dist').textContent = `${Math.floor(state.dist).toLocaleString('ko-KR')} m`;
  $('r-time').textContent = fmtTime(state.t);
  $('r-combo').textContent = `×${state.bestMult}`;
  $('r-best').textContent = isBest ? '★ 새 최고 점수! ★' : `최고 점수: ${best.toLocaleString('ko-KR')}`;
  $('r-seed').textContent = `시드 ${seed}`;
  ui.over.classList.remove('hidden');
  if (victory) sfx.dawn(); else sfx.over();
}

function setPaused(p) {
  if (p && state.mode === 'playing') { state.mode = 'paused'; ui.pause.classList.remove('hidden'); }
  else if (!p && state.mode === 'paused') { state.mode = 'playing'; ui.pause.classList.add('hidden'); }
}

// ------------------------------------------------------------
// 조작
// ------------------------------------------------------------
function act(a) {
  if (state.mode !== 'playing') return;
  if (a === 'left' && state.lane > 0) { state.lane--; sfx.lane(); }
  else if (a === 'right' && state.lane < 2) { state.lane++; sfx.lane(); }
  else if (a === 'jump') {
    if (!state.air) {
      state.air = true; state.vy = G.jumpVelocity; state.slideT = 0; sfx.jump();
    }
  } else if (a === 'slide') {
    if (state.air) { state.fastFall = true; state.vy = Math.min(state.vy, -14); state.slideT = G.slideTime; }
    else { state.slideT = G.slideTime; sfx.slide(); }
  }
}

const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', ArrowDown: 'slide', KeyS: 'slide',
};
window.addEventListener('keydown', (e) => {
  if (KEYMAP[e.code] || e.code === 'Space') e.preventDefault();
  if (state.mode === 'menu' && (e.code === 'Enter' || e.code === 'Space') && !e.repeat) { startRun(); return; }
  if (state.mode === 'over' && (e.code === 'Enter' || e.code === 'Space') && !e.repeat) { startRun(); return; }
  if (e.code === 'KeyP' || e.code === 'Escape') { setPaused(state.mode === 'playing'); return; }
  if (e.code === 'KeyM') { sfx.setMuted(!sfx.muted); toast(sfx.muted ? '소리 끔' : '소리 켬', 0.8); return; }
  if (DEBUG) debugKey(e.code);
  if (e.repeat) return;
  const a = KEYMAP[e.code];
  if (a) act(a);
});

let down = null;
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, b: e.button }; });
canvas.addEventListener('pointerup', (e) => {
  if (!down) return;
  const dx = e.clientX - down.x, dy = e.clientY - down.y;
  const b = down.b; down = null;
  if (state.mode !== 'playing') return;
  if (Math.hypot(dx, dy) > 40) {                   // 드래그 제스처
    if (Math.abs(dx) > Math.abs(dy)) act(dx < 0 ? 'left' : 'right');
    else act(dy < 0 ? 'jump' : 'slide');
    return;
  }
  if (b === 2) { act('slide'); return; }
  const w = window.innerWidth;
  if (e.clientX < w * 0.33) act('left');
  else if (e.clientX > w * 0.67) act('right');
  else act('jump');
});

$('btn-start').addEventListener('click', startRun);
$('btn-retry').addEventListener('click', startRun);
$('btn-resume').addEventListener('click', () => setPaused(false));
document.addEventListener('visibilitychange', () => { if (document.hidden) setPaused(true); });
window.addEventListener('blur', () => setPaused(true));

// 품질 버튼
document.querySelectorAll('.quality button').forEach((b) => {
  if (b.dataset.q === qKey) b.classList.add('on');
  b.addEventListener('click', () => {
    localStorage.setItem('foxSpiritQuality', b.dataset.q);
    if (b.dataset.q !== qKey) {
      const u = new URL(location.href); u.searchParams.delete('q'); u.searchParams.set('q', b.dataset.q);
      location.href = u.toString();
    }
  });
});

// ------------------------------------------------------------
// 디버그 모드 (?debug=1): B 블룸, H 충돌상자, K 클레이, F 안개, G 지면 마스크, T +30초
// ------------------------------------------------------------
const clayMat = new THREE.MeshStandardMaterial({ color: 0x9a9a9a, roughness: 0.9 });
let clay = false;
let inspectCam = false;
function debugKey(code) {
  if (code === 'KeyB') { bloomOn = !bloomOn; toast(bloomOn ? '블룸 켬' : '블룸 끔 (후처리 없음)', 0.8); }
  if (code === 'KeyH') course.setHitboxes(!course.showHitboxes);
  if (code === 'KeyK') { clay = !clay; scene.overrideMaterial = clay ? clayMat : null; }
  if (code === 'KeyF') { scene.fog = scene.fog ? null : fog; glowMat.uniforms.uFogOn.value = scene.fog ? 1 : 0; }
  if (code === 'KeyG') { const v = world.ground.material.userData.debugView; v.value = 1 - v.value; }
  if (code === 'KeyT' && state.mode === 'playing') state.t += 30;
  if (code === 'KeyV') inspectCam = !inspectCam;
  if (code === 'KeyN') world.mist.forEach((m) => (m.visible = !m.visible));
}
if (DEBUG) ui.debug.classList.remove('hidden');

// ------------------------------------------------------------
// 리사이즈
// ------------------------------------------------------------
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  composer.setSize(w, h);
  bloomPass.resolution.set(w, h);
}
window.addEventListener('resize', resize);

// ------------------------------------------------------------
// 메인 루프
// ------------------------------------------------------------
const tmp = new THREE.Vector3();
const camPos = new THREE.Vector3(0, 3, 6);
const camLook = new THREE.Vector3();
const wispCol = new THREE.Color(0.7, 1.1, 2.2);
const tipCol = new THREE.Color(0.9, 1.1, 1.6);
const flyCol = new THREE.Color(2.2, 2.4, 0.7);
const hitCol = new THREE.Color(2.4, 0.5, 0.6);
let wispAcc = 0;
let lastHud = '';

function updatePlayer(dt) {
  const s = state;
  // 레인 이동: 지수 감쇠 (프레임레이트 독립)
  const tx = G.lanes[s.lane];
  s.prevX = s.x;
  s.x += (tx - s.x) * (1 - Math.exp(-dt / (G.laneSwitchTime * 0.33)));
  s.laneVel = (s.x - s.prevX) / Math.max(dt, 1e-4);
  // 점프 / 중력
  if (s.air) {
    s.vy -= G.gravity * dt;
    s.y += s.vy * dt;
    if (s.y <= 0) {
      s.y = 0; s.vy = 0; s.air = false;
      if (s.fastFall) { s.fastFall = false; sfx.slide(); } else s.slideT = Math.min(s.slideT, 0);
      for (let i = 0; i < 8; i++) sparks.spawn(s.x + (Math.random() - 0.5) * 0.6, 0.05, -s.dist + (Math.random() - 0.3) * 0.8,
        (Math.random() - 0.5) * 2, Math.random() * 1.5, Math.random() * 2, 0.5, 0.12, wispCol, 3);
    }
  }
  if (!s.air && s.slideT > 0) s.slideT -= dt;
  const slideTarget = (!s.air && s.slideT > 0) || s.fastFall ? 1 : 0;
  s.slideK += (slideTarget - s.slideK) * (1 - Math.exp(-dt * 22));
}

function foxBox() {
  const s = state, z = -s.dist;
  const sliding = !s.air && s.slideT > 0;
  return { x0: s.x - 0.3, x1: s.x + 0.3, y0: s.y + 0.08, y1: s.y + (sliding ? 0.66 : 1.3), z0: z - 0.85, z1: z + 0.45 };
}

function onHit(o) {
  const s = state;
  if (s.invuln > 0 || GOD) return;
  s.lives--; s.invuln = G.invulnTime; s.hitFlash = 1; s.shake = 1;
  s.slowMul = G.hitSlowdown; s.streak = 0;
  renderLives(); sfx.hit();
  const z = -s.dist;
  for (let i = 0; i < 36; i++) {
    sparks.spawn(s.x, 0.6 + s.y, z - 0.5, (Math.random() - 0.5) * 7, Math.random() * 5, (Math.random() - 0.5) * 7,
      0.5 + Math.random() * 0.5, 0.18, i % 2 ? hitCol : wispCol, 2.5, 4);
  }
  const names = { logFull: '통나무에 걸렸어요!', logShort: '통나무에 걸렸어요!', arch: '머리를 부딪혔어요!', bush: '가시에 찔렸어요!' };
  if (s.lives <= 0) { s.mode = 'dying'; s.dyingT = 0; toast('불꽃이 꺼진다…', 1.2); }
  else toast(`${names[o.type]}  남은 불꽃 ${s.lives}`, 1.1);
}

function tick(dt) {
  time += dt;
  const s = state;
  const playing = s.mode === 'playing';
  const dying = s.mode === 'dying';
  const menu = s.mode === 'menu' || s.mode === 'over';

  if (playing) {
    s.t += dt;
    s.slowMul += (1 - s.slowMul) * (1 - Math.exp(-dt * 0.9));
    const base = Math.min(G.maxSpeed, G.startSpeed + G.accel * s.t);
    s.speed = base * s.slowMul;
    if (s.speed * 3.6 > s.nextSpeedToast * 3.6 && base > s.nextSpeedToast) {
      toast('숲이 빨라진다!', 1.0); sfx.level(); s.nextSpeedToast += 7;
    }
    s.dawn = THREE.MathUtils.smoothstep(s.t, G.runDuration - 30, G.runDuration) * 0.7;
    if (s.t >= G.runDuration - 30 && s.t - dt < G.runDuration - 30) toast('동쪽 하늘이 밝아져요… 조금만 더!', 2.0);
  } else if (dying) {
    s.dyingT += dt;
    s.speed *= Math.exp(-dt * 3.5);
    if (s.dyingT > 1.1) endRun(false);
  } else if (menu) {
    s.speed = s.mode === 'menu' ? 9 : s.speed * Math.exp(-dt * 2);
  }
  if (s.mode !== 'paused') {
    s.dist += s.speed * dt;
    updatePlayer(dt);
  }
  const fz = -s.dist;

  if (playing) {
    const diff = Math.min(s.t / G.runDuration, 1);
    const gapTime = THREE.MathUtils.lerp(G.gapTimeStart, G.gapTimeEnd, diff);
    course.update(dt, time, fz, s.speed, diff, gapTime);
    // 충돌
    if (s.invuln > 0) s.invuln -= dt;
    const hit = course.collide(foxBox());
    if (hit) onHit(hit);
    // 반딧불 수집 (여우 몸 중심 기준)
    const sliding = !s.air && s.slideT > 0;
    course.collect(s.x, s.y + (sliding ? 0.45 : 0.85), fz - 0.2, (f) => {
      s.streak++; s.flies++;
      const m = multOf(s.streak);
      s.flyScore += G.fireflyPoints * m;
      s.bestMult = Math.max(s.bestMult, m);
      if (m > s.lastMult) toast(`반딧불 연속! ×${m}`, 1.0);
      s.lastMult = m;
      sfx.collect(s.streak % 12);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        sparks.spawn(f.x, f.y, f.z, Math.cos(a) * 2.6, Math.sin(a) * 2.6, -s.speed * 0.5, 0.45, 0.16, flyCol, 4);
      }
    });
    if (course.countMissed(fz) > 0 && s.streak > 0) { s.streak = 0; s.lastMult = 1; }
    if (s.t >= G.runDuration) { s.dawn = 1; endRun(true); }
  } else if (s.mode !== 'paused') {
    course.update(dt, time, fz, s.speed, 0, 99);
  }
  if (s.mode === 'over' && s.victory) s.dawn = Math.min(1, s.dawn + dt * 0.3);
  s.hitFlash = Math.max(0, s.hitFlash - dt * 3);
  s.shake = Math.max(0, s.shake - dt * 2.5);

  // 여우
  fox.root.position.set(s.x, s.y, fz);
  fox.root.visible = !(s.invuln > 0 && Math.floor(s.invuln * 14) % 2 === 0) || s.mode !== 'playing';
  if (s.mode !== 'paused') {
    fox.animate(dt, { speed: Math.max(s.speed, s.mode === 'over' ? 2 : 0), airborne: s.air, vy: s.vy, slideK: s.slideK,
      laneVel: s.laneVel, time, hitFlash: s.hitFlash });
    // 정령의 잔광
    wispAcc += dt * (s.mode === 'dying' ? 140 : 70);
    while (wispAcc > 1) {
      wispAcc -= 1;
      if (Math.random() < 0.55) {
        const p = fox.tailTip;
        wisps.spawn(p.x + (Math.random() - 0.5) * 0.25, p.y + (Math.random() - 0.5) * 0.25, p.z + (Math.random() - 0.5) * 0.25,
          (Math.random() - 0.5) * 0.6, 0.4 + Math.random() * 0.6, (Math.random() - 0.5) * 0.6, 0.7 + Math.random() * 0.5, 0.1, tipCol, 1.2);
      } else {
        fox.randomBodyPoint(Math.random, tmp);
        wisps.spawn(tmp.x, tmp.y, tmp.z, (Math.random() - 0.5) * 0.5, 0.3 + Math.random() * 0.5, (Math.random() - 0.5) * 0.5,
          0.5 + Math.random() * 0.4, 0.1, wispCol, 1.2);
      }
    }
    wisps.update(dt); sparks.update(dt);
  }

  world.update(dt, fz, time, camera);
  world.sky.material.uniforms.uDawn.value = s.dawn;
  hemi.intensity = L.hemiIntensity * (1 + s.dawn * 0.8);
  fog.color.copy(PARAMS.atmosphere.fogColor).lerp(new THREE.Color(0x2a3550), s.dawn * 0.5);
  world.sky.material.uniforms.uFog.value.copy(fog.color);
  scene.background.copy(fog.color);

  // 카메라: 측면은 부분 추종, 속도에 따라 화각 확대
  const C = PARAMS.camera;
  const sf = THREE.MathUtils.clamp((s.speed - G.startSpeed) / (G.maxSpeed - G.startSpeed), 0, 1);
  const targetFov = THREE.MathUtils.lerp(C.fovBase, C.fovFast, sf);
  camera.fov += (targetFov - camera.fov) * (1 - Math.exp(-dt * 3));
  camera.updateProjectionMatrix();
  const k = 1 - Math.exp(-dt * 8);
  tmp.set(s.x * C.lateralFollow, C.offset.y + s.y * 0.35 - s.slideK * 0.35, fz + C.offset.z - sf * 0.8);
  camPos.lerp(tmp, k);
  camPos.z = fz + C.offset.z - sf * 0.8;              // 전진축은 지연 없이 고정 (흔들림 방지)
  camera.position.copy(camPos);
  if (s.shake > 0) {
    const a = s.shake * s.shake * C.shake;
    camera.position.x += (Math.random() - 0.5) * a; camera.position.y += (Math.random() - 0.5) * a;
  }
  camLook.set(s.x * 0.8, C.lookHeight + s.y * 0.3, fz - C.lookAhead);
  camera.lookAt(camLook);
  if (inspectCam) {   // 디버그: 여우 측면 관찰 카메라
    camera.position.set(s.x + 3.2, 1.4 + s.y, fz - 1.2);
    camera.lookAt(s.x, 0.8 + s.y, fz + 0.2);
  }

  // 그림자 카메라: 플레이어 앞쪽을 덮고 텍셀 격자에 스냅 (이동 시 그림자 지글거림 방지)
  tmp.set(0, 0, fz - 22);
  const tx = tmp.dot(lightRight), ty = tmp.dot(lightUp);
  tmp.addScaledVector(lightRight, Math.round(tx / texel) * texel - tx).addScaledVector(lightUp, Math.round(ty / texel) * texel - ty);
  moon.target.position.copy(tmp);
  moon.position.copy(tmp).addScaledVector(L.moonDir, 140);

  glowMat.uniforms.uScale.value = renderer.domElement.height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));

  // HUD
  if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) ui.toast.classList.remove('show'); }
  if (s.mode === 'playing' || s.mode === 'dying') {
    const mult = multOf(s.streak);
    const hud = `${totalScore()}|${s.flies}|${mult}|${Math.floor(s.dist)}|${Math.ceil(G.runDuration - s.t)}|${Math.round(s.speed * 3.6)}`;
    if (hud !== lastHud) {
      lastHud = hud;
      ui.score.textContent = totalScore().toLocaleString('ko-KR');
      ui.flies.textContent = s.flies;
      ui.combo.textContent = mult > 1 ? `×${mult}` : '';
      ui.dist.textContent = Math.floor(s.dist).toLocaleString('ko-KR');
      ui.timer.textContent = fmtTime(G.runDuration - s.t);
      ui.speed.textContent = Math.round(s.speed * 3.6);
      ui.speedfill.style.width = `${(sf * 100).toFixed(1)}%`;
    }
  }
}

let last = performance.now();
let fpsAcc = 0, fpsN = 0, fps = 0;
let first = true;
function frame(now) {
  const dt = Math.min((now - last) / 1000, 1 / 20);
  last = now;
  renderer.info.reset();
  tick(dt);
  if (bloomOn) composer.render(); else renderer.render(scene, camera);
  if (first) { first = false; const ld = $('loading'); ld.style.opacity = '0'; setTimeout(() => ld.remove(), 700); }
  if (DEBUG) {
    fpsAcc += dt; fpsN++;
    if (fpsAcc > 0.5) { fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; }
    const i = renderer.info.render;
    ui.debug.textContent = `FPS ${fps.toFixed(0)}  draw ${i.calls}  tri ${(i.triangles / 1000).toFixed(0)}k\n` +
      `seed ${seed}  q=${qKey}  t=${state.t.toFixed(1)}  v=${state.speed.toFixed(1)}m/s\n` +
      `B 블룸:${bloomOn ? 'on' : 'off'}  H 충돌상자  K 클레이:${clay ? 'on' : 'off'}  F 안개:${scene.fog ? 'on' : 'off'}  G 지면마스크  N 지면안개  V 관찰카메라  T +30초`;
  }
  requestAnimationFrame(frame);
}

resetRun();
state.mode = 'menu';
if (url.has('autostart')) startRun();
requestAnimationFrame(frame);
window.__game = { state, scene, renderer, camera, startRun, act };
