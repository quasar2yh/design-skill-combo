// 게임 흐름 · 입력 · 카메라 · HUD
import * as THREE from 'three';
import { Sim, DT, initPhysics, STONES, STONE_ORDER, MAX_PULL, launchOrigin, launchVector, EXPLOSION_RADIUS } from './sim.js';
import { STAGES, stressStage } from './stages.js';
import { World3D } from './render.js';
import { Sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const STORE_KEY = 'dusk-siege-progress-v1';
const YAW_LIMIT = 25;
const ELEV_MIN = 30, ELEV_MAX = 65, ELEV_DEFAULT = 45;
const SLOWMO_SCALE = 0.25, SLOWMO_TIME = 0.3;

// ---------- 저장 ----------
function loadProgress() {
  try {
    const p = JSON.parse(localStorage.getItem(STORE_KEY));
    if (p && p.stars) return p;
  } catch (e) { /* noop */ }
  return { stars: {}, best: {} };
}
function saveProgress(p) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(p)); } catch (e) { /* noop */ }
}

// ---------- 상태 ----------
const G = {
  screen: 'loading',
  progress: loadProgress(),
  stageIdx: 0,
  sim: null,
  world: null,
  sfx: new Sfx(),
  selected: 'normal',
  elev: ELEV_DEFAULT,
  yaw: 0,
  pull: 0,
  dragging: false,
  dragStart: { x: 0, y: 0 },
  mouse: { x: 0, y: 0 },
  orbiting: false,
  acc: 0,
  slowmo: 0,
  shake: 0,
  paused: false,
  resultShown: false,
  camMode: 'aim',
  cam: { yaw: 0, pitch: 0.42, zoom: 0 },
  camPos: new THREE.Vector3(0, 9, 14),
  camLook: new THREE.Vector3(0, 2, -10),
  watchFocus: new THREE.Vector3(),
  lastCreak: 0,
  shotCount: 0,
  titleT: 0,
};

// ---------- 시작 ----------
async function boot() {
  try {
    await initPhysics();
  } catch (e) {
    $('loading').querySelector('p').textContent = '물리 엔진을 불러오지 못했습니다. 인터넷 연결을 확인하고 새로고침해 주세요.';
    console.warn(e);
    return;
  }
  G.world = new World3D($('app'));
  bindUI();
  bindInput();
  const params = new URLSearchParams(location.search);
  if (params.has('fps') || params.has('stress')) {
    G.fpsEl = document.createElement('div');
    G.fpsEl.style.cssText = 'position:fixed;right:10px;bottom:24px;z-index:30;font:12px monospace;background:rgba(0,0,0,.5);padding:3px 6px;border-radius:4px;pointer-events:none';
    document.body.appendChild(G.fpsEl);
  }
  if (params.has('stress')) {
    // 성능 검증: 블록 150개 시험장으로 바로 시작
    STAGES.push(stressStage());
    startStage(STAGES.length - 1);
  } else {
    loadStage(0, true);
    showScreen('title');
  }
  requestAnimationFrame(loop);
}

function showScreen(name) {
  G.screen = name;
  for (const id of ['loading', 'title', 'select', 'pause', 'result']) $(id).classList.toggle('show', id === name);
  $('hud').classList.toggle('hidden', !(name === 'play' || name === 'pause' || name === 'result'));
  if (name === 'select') renderStageCards();
}

function bindUI() {
  const click = (id, fn) => $(id).addEventListener('click', () => { G.sfx.ensure(); G.sfx.select(); fn(); });
  click('btn-start', () => showScreen('select'));
  click('btn-back-title', () => showScreen('title'));
  click('btn-reset', () => { G.progress = { stars: {}, best: {} }; saveProgress(G.progress); renderStageCards(); });
  click('btn-resume', () => togglePause(false));
  click('btn-pause-retry', () => { togglePause(false); restart(); });
  click('btn-pause-select', () => { G.paused = false; showScreen('select'); });
  click('btn-retry', () => restart());
  click('btn-next', () => { if (G.stageIdx < STAGES.length - 1) startStage(G.stageIdx + 1); });
  click('btn-res-select', () => showScreen('select'));
}

function isUnlocked(i) {
  return i === 0 || (G.progress.stars[STAGES[i - 1].id] || 0) > 0;
}

function stoneIcons(stones) {
  return STONE_ORDER.filter((k) => stones[k] > 0)
    .map((k) => `<span><svg><use href="#ico-${k}"/></svg> ${STONES[k].name} ×${stones[k]}</span>`).join('');
}

function renderStageCards() {
  const box = $('stage-cards');
  box.innerHTML = '';
  STAGES.forEach((st, i) => {
    const unlocked = isUnlocked(i);
    const stars = G.progress.stars[st.id] || 0;
    const best = G.progress.best[st.id];
    const el = document.createElement('button');
    el.className = 'card' + (unlocked ? '' : ' locked');
    el.innerHTML = `
      <div class="num">스테이지 ${st.id}</div>
      <div class="name">${st.name}</div>
      <div class="desc">${st.desc}</div>
      <div class="stones-line">${stoneIcons(st.stones)}</div>
      <div class="card-stars">${[1, 2, 3].map((k) => `<svg class="${k <= stars ? 'on' : ''}"><use href="#ico-star"/></svg>`).join('')}</div>
      ${best ? `<div class="stones-line">최고 점수 ${best.toLocaleString()}</div>` : ''}
      ${unlocked ? '' : '<div class="lock">🔒 앞 스테이지를 깨면 열림</div>'}`;
    if (unlocked) el.addEventListener('click', () => { G.sfx.ensure(); G.sfx.select(); startStage(i); });
    else el.disabled = false;
    box.appendChild(el);
  });
}

// ---------- 스테이지 ----------
function loadStage(i, backdrop = false) {
  if (G.sim) G.sim.dispose();
  G.stageIdx = i;
  const stage = STAGES[i];
  const sim = new Sim(stage);
  G.sim = sim;
  G.world.setStage(stage, sim);
  G.acc = 0;
  G.slowmo = 0;
  G.shake = 0;
  G.yaw = 0;
  G.pull = 0;
  G.elev = ELEV_DEFAULT;
  G.dragging = false;
  G.resultShown = false;
  G.shotCount = 0;
  G.camMode = 'aim';
  G.cam = { yaw: 0, pitch: 0.42, zoom: 0 };
  G.world.catapult.setYaw(0);
  G.selected = STONE_ORDER.find((k) => sim.stones[k] > 0) || 'normal';
  G.world.catapult.setStoneType(G.selected, true);
  G.world.setTrajectory([]);
  bindSimEvents(sim);
  if (!backdrop) {
    const c = aimCamera();
    G.camPos.copy(c.pos);
    G.camLook.copy(c.look);
  }
  updateHUD();
}

function startStage(i) {
  loadStage(i);
  showScreen('play');
  const st = STAGES[i];
  toast(`스테이지 ${st.id} · ${st.name}`);
  setTimeout(() => { if (G.sim && G.sim.stage === st && G.shotCount === 0) toast(st.hint, true); }, 1600);
}

function restart() {
  if (G.screen === 'title' || G.screen === 'select' || G.screen === 'loading') return;
  startStage(G.stageIdx);
}

function bindSimEvents(sim) {
  const W = G.world;
  sim.on('add', (ent) => W.addEntity(ent));
  sim.on('remove', ({ ent }) => W.removeEntity(ent));
  sim.on('break', (e) => {
    W.breakFx(e);
    G.sfx.shatter(e.mat);
    if (e.ent.kind === 'block' || e.ent.kind === 'plank') popup(e.pos, `+${e.ent.points}`, e.mat);
    updateHUD();
  });
  sim.on('impact', (e) => {
    const s = Math.min(1, e.J / 3);
    const mat = e.proj ? (e.otherMat === 'proj' ? e.mat : e.otherMat) : (e.mat === 'ground' ? e.otherMat : e.mat);
    G.sfx.impact(mat === 'ground' ? 'ground' : mat, s);
    if (e.mat === 'ground' || e.otherMat === 'ground') { if (e.J > 0.6) W.landingDust(e.pos, e.J, 'ground'); }
    // 큰 충돌에만 짧은 화면 흔들림
    if (e.J > 4.5) addShake(Math.min(0.5, 0.12 + e.J * 0.025));
  });
  sim.on('explode', (e) => {
    W.explosionFx(e.pos, e.radius);
    G.sfx.explosion();
    addShake(0.75);
  });
  sim.on('split', (e) => { W.splitFx(e.pos); G.sfx.split(); });
  sim.on('firstImpact', () => {
    G.slowmo = SLOWMO_TIME;
    if (G.camMode === 'follow') enterWatch(sim.currentProjectiles[0]);
  });
  sim.on('flagDown', (e) => {
    W.flagDown(e.index);
    G.sfx.flagDown();
    const left = sim.flagsRemaining();
    toast(left > 0 ? `깃발이 쓰러졌다! (남은 깃발 ${left})` : '모든 깃발이 쓰러졌다!');
    updateHUD();
  });
  sim.on('cableSnap', (e) => {
    W.snapCable(e.cable.side);
    addShake(0.35);
    G.sfx.shatter('wood');
    toast('다리 케이블이 끊어졌다!', true);
  });
  sim.on('settled', () => onSettled());
}

function onSettled() {
  const sim = G.sim;
  if (sim.flagsRemaining() === 0 || sim.stonesRemaining() === 0) {
    // 결과 (정지 판정 이후에만)
    setTimeout(() => showResult(), 500);
    G.camMode = 'watch';
    return;
  }
  G.camMode = 'aim';
  G.world.catapult.reload();
  if (sim.stones[G.selected] <= 0) G.selected = STONE_ORDER.find((k) => sim.stones[k] > 0);
  G.world.catapult.setStoneType(G.selected, false);
  updateHUD();
}

function showResult() {
  if (G.resultShown || !G.sim) return;
  G.resultShown = true;
  const sim = G.sim;
  const r = sim.result();
  const st = sim.stage;
  if (r.cleared) {
    const prevStars = G.progress.stars[st.id] || 0;
    G.progress.stars[st.id] = Math.max(prevStars, r.stars);
    G.progress.best[st.id] = Math.max(G.progress.best[st.id] || 0, r.total);
    saveProgress(G.progress);
    G.sfx.win();
  } else G.sfx.lose();
  $('res-title').textContent = r.cleared ? '요새 함락!' : '공성 실패';
  $('res-stars').innerHTML = [1, 2, 3].map((k) => `<svg class="${k <= r.stars ? 'on' : ''}"><use href="#ico-star"/></svg>`).join('');
  $('res-blocks').textContent = r.blockScore.toLocaleString();
  $('res-bonus').textContent = r.cleared ? `${r.left} × 1,000 = ${r.bonus.toLocaleString()}` : '—';
  $('res-total').textContent = r.total.toLocaleString();
  const [, s2, s3] = st.stars;
  $('res-note').textContent = r.cleared
    ? `별 기준 — ★ 함락 · ★★ ${s2.toLocaleString()}점 · ★★★ ${s3.toLocaleString()}점`
    : `남은 깃발 ${sim.flagsRemaining()}개. 구조의 약점을 다시 살펴보세요.`;
  const hasNext = G.stageIdx < STAGES.length - 1;
  $('btn-next').style.display = r.cleared && hasNext ? '' : 'none';
  $('btn-next').textContent = '다음 스테이지';
  showScreen('result');
}

function togglePause(on) {
  if (on === undefined) on = !G.paused;
  if (G.screen !== 'play' && G.screen !== 'pause') return;
  G.paused = on;
  showScreen(on ? 'pause' : 'play');
}

// ---------- HUD ----------
function updateHUD() {
  const sim = G.sim;
  if (!sim) return;
  const st = sim.stage;
  $('hud-stage-name').textContent = `스테이지 ${st.id} · ${st.name}`;
  $('hud-stage-desc').textContent = st.desc;
  $('hud-score').textContent = sim.score.toLocaleString();
  $('hud-flags').innerHTML = sim.flags.map((f) => `<svg class="${f.down ? 'down' : ''}"><use href="#ico-flag"/></svg>`).join('');
  const box = $('hud-stones');
  box.innerHTML = '';
  STONE_ORDER.forEach((k, i) => {
    if (!(k in st.stones) || st.stones[k] <= 0) return;
    const n = sim.stones[k];
    const el = document.createElement('button');
    el.className = 'stone-slot' + (G.selected === k ? ' sel' : '') + (n <= 0 ? ' empty' : '');
    el.innerHTML = `<span class="key">${i + 1}</span><span class="count">${n}</span><svg><use href="#ico-${k}"/></svg><div class="sname">${STONES[k].name}</div>`;
    el.addEventListener('mousedown', (ev) => { ev.stopPropagation(); selectStone(k); });
    box.appendChild(el);
  });
}

function selectStone(k) {
  const sim = G.sim;
  if (!sim || !(sim.stones[k] > 0) || G.dragging) return;
  if (G.selected !== k) G.sfx.select();
  G.selected = k;
  const cat = G.world.catapult;
  cat.setStoneType(k, cat.state === 'loaded');
  updateHUD();
}

function toast(text, small = false) {
  const el = document.createElement('div');
  el.className = 'toast' + (small ? ' small' : '');
  el.textContent = text;
  $('toasts').appendChild(el);
  while ($('toasts').children.length > 3) $('toasts').firstChild.remove();
  setTimeout(() => el.remove(), 2700);
}

const _pv = new THREE.Vector3();
function popup(pos, text, mat) {
  const box = $('popups');
  if (box.children.length > 14) return;
  _pv.set(pos.x, pos.y + 0.4, pos.z).project(G.world.camera);
  if (_pv.z > 1) return;
  const el = document.createElement('div');
  el.className = 'pop ' + mat;
  el.textContent = text;
  el.style.left = ((_pv.x + 1) / 2) * window.innerWidth + 'px';
  el.style.top = ((1 - _pv.y) / 2) * window.innerHeight + 'px';
  box.appendChild(el);
  setTimeout(() => el.remove(), 1150);
}

function setStatus(text) {
  if (text === G.lastStatus) return;
  G.lastStatus = text;
  const el = $('hud-status');
  if (text) { el.textContent = text; el.classList.add('show'); } else el.classList.remove('show');
}

// ---------- 입력 ----------
function ndcOf(x, y) {
  return new THREE.Vector2((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
}

function canAim() {
  return G.screen === 'play' && !G.paused && G.sim && G.sim.phase === 'ready' && G.camMode === 'aim'
    && G.world.catapult.state === 'loaded' && G.sim.stones[G.selected] > 0;
}

function nearCatapult(x, y) {
  if (G.world.pickCatapult(ndcOf(x, y))) return true;
  const p = G.world.catapult.bucketWorld(new THREE.Vector3()).project(G.world.camera);
  const sx = ((p.x + 1) / 2) * window.innerWidth, sy = ((1 - p.y) / 2) * window.innerHeight;
  return Math.hypot(sx - x, sy - y) < 90;
}

function bindInput() {
  const cv = G.world.canvas;
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('mousedown', (e) => {
    G.sfx.ensure();
    if (G.screen !== 'play' || G.paused) return;
    if (e.button === 2) { G.orbiting = true; G.mouse.x = e.clientX; G.mouse.y = e.clientY; return; }
    if (e.button !== 0) return;
    if (G.sim.phase === 'active') {
      // 비행 중 클릭: 특수 능력
      if (G.sim.activateAbility()) { /* 효과는 이벤트로 */ }
      return;
    }
    if (canAim() && nearCatapult(e.clientX, e.clientY)) {
      G.dragging = true;
      G.dragStart.x = e.clientX; G.dragStart.y = e.clientY;
      G.pull = 0;
      document.body.classList.add('grabbing');
    }
  });
  window.addEventListener('mousemove', (e) => {
    if (G.orbiting) {
      const dx = e.clientX - G.mouse.x, dy = e.clientY - G.mouse.y;
      G.cam.yaw = THREE.MathUtils.clamp(G.cam.yaw - dx * 0.005, -1.25, 1.25);
      G.cam.pitch = THREE.MathUtils.clamp(G.cam.pitch + dy * 0.004, 0.12, 1.15);
    }
    G.mouse.x = e.clientX; G.mouse.y = e.clientY;
    if (G.dragging) updateDrag(e.clientX, e.clientY);
    else if (G.screen === 'play') document.body.classList.toggle('grab', canAim() && nearCatapult(e.clientX, e.clientY));
  });
  window.addEventListener('mouseup', (e) => {
    if (e.button === 2) G.orbiting = false;
    if (e.button === 0 && G.dragging) {
      G.dragging = false;
      document.body.classList.remove('grabbing');
      if (G.pull >= 0.25 && canAim()) fire();
      else { G.pull = 0; G.world.catapult.setPull(0); G.world.setTrajectory([]); $('hud-aim').classList.remove('show'); }
    }
  });
  cv.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (G.screen !== 'play') return;
    G.cam.zoom = THREE.MathUtils.clamp(G.cam.zoom - e.deltaY * 0.0012, 0, 1);
  }, { passive: false });
  window.addEventListener('keydown', (e) => {
    G.sfx.ensure();
    if (e.code === 'Escape') {
      if (G.screen === 'play' || G.screen === 'pause') togglePause();
      return;
    }
    if (e.code === 'KeyR') { if (G.screen === 'play' || G.screen === 'result' || G.screen === 'pause') { G.paused = false; restart(); } return; }
    if (G.screen === 'result' && e.code === 'Enter') { if ($('btn-next').style.display !== 'none') $('btn-next').click(); return; }
    if (G.screen !== 'play' || G.paused) return;
    if (e.code === 'Digit1' || e.code === 'Numpad1') selectStone('normal');
    if (e.code === 'Digit2' || e.code === 'Numpad2') selectStone('explosive');
    if (e.code === 'Digit3' || e.code === 'Numpad3') selectStone('split');
    if (e.code === 'KeyW' || e.code === 'ArrowUp') { G.elev = Math.min(ELEV_MAX, G.elev + 1); e.preventDefault(); refreshAim(); }
    if (e.code === 'KeyS' || e.code === 'ArrowDown') { G.elev = Math.max(ELEV_MIN, G.elev - 1); e.preventDefault(); refreshAim(); }
    if (e.code === 'Space') {
      e.preventDefault();
      if (G.camMode === 'follow') enterWatch(null);
    }
  });
  window.addEventListener('blur', () => { G.orbiting = false; });
}

function updateDrag(x, y) {
  const dx = x - G.dragStart.x, dy = y - G.dragStart.y;
  const len = Math.hypot(dx, dy);
  const scale = Math.max(170, window.innerHeight * 0.28);
  // 위로 끌면(앞으로 밀면) 힘이 줄어듦
  const back = dy > -len * 0.3 ? len : 0;
  G.pull = THREE.MathUtils.clamp((back / scale) * MAX_PULL, 0, MAX_PULL);
  // 새총처럼: 오른쪽 뒤로 당기면 왼쪽으로 날아감
  const dragYaw = len > 8 ? THREE.MathUtils.radToDeg(Math.atan2(dx, Math.max(dy, 4))) : 0;
  const camYaw = THREE.MathUtils.radToDeg(G.cam.yaw);
  G.yaw = THREE.MathUtils.clamp(camYaw + dragYaw, -YAW_LIMIT, YAW_LIMIT);
  refreshAim();
  const now = performance.now();
  if (now - G.lastCreak > 120 && G.pull > 0.2) { G.lastCreak = now; G.sfx.creak(G.pull / MAX_PULL); }
}

function refreshAim() {
  const cat = G.world.catapult;
  cat.setYaw(G.yaw);
  cat.setPull(G.dragging ? G.pull : 0);
  const el = $('hud-aim');
  if (G.dragging || G.camMode === 'aim') {
    const pct = Math.round((G.pull / MAX_PULL) * 100);
    const dir = Math.abs(G.yaw) < 0.5 ? '정면' : (G.yaw > 0 ? `왼쪽 ${G.yaw.toFixed(0)}°` : `오른쪽 ${(-G.yaw).toFixed(0)}°`);
    const html = `힘 <span class="bar"><i style="width:${pct}%"></i></span>${pct}% · 방향 ${dir} · 발사각 ${G.elev}°`;
    if (html !== G.lastAimHtml) { el.innerHTML = html; G.lastAimHtml = html; }
    el.classList.toggle('show', G.screen === 'play' && G.camMode === 'aim');
  } else el.classList.remove('show');
  if (G.dragging) G.world.setTrajectory(previewPoints());
}

// 궤적: 앞부분 1/3만 점선으로
function previewPoints() {
  const st = G.sim.stage;
  const o = launchOrigin(st.catapult, G.yaw);
  const v = launchVector(G.yaw, G.elev, G.pull);
  const pts = [];
  let total = 0;
  let prev = { ...o };
  const path = [{ ...o, s: 0 }];
  const dt = 1 / 120;
  for (let t = dt; t < 8; t += dt) {
    const p = { x: o.x + v.x * t, y: o.y + v.y * t - 0.5 * 9.82 * t * t, z: o.z + v.z * t };
    total += Math.hypot(p.x - prev.x, p.y - prev.y, p.z - prev.z);
    path.push({ ...p, s: total });
    prev = p;
    if (p.y < 0) break;
  }
  const limit = total / 3;
  const spacing = 0.55;
  let next = 0.6;
  for (const p of path) {
    if (p.s > limit) break;
    if (p.s >= next) { pts.push(p); next += spacing; }
  }
  return pts;
}

function fire() {
  const sim = G.sim;
  const type = G.selected;
  const p = sim.fire(type, G.yaw, G.elev, G.pull);
  if (!p) return;
  G.shotCount++;
  const power = G.pull / MAX_PULL;
  G.world.catapult.release(power);
  G.world.catapult.setPull(0);
  G.world.launchFx();
  G.world.setTrajectory([]);
  G.sfx.launch(power);
  addShake(0.08 + power * 0.08);
  $('hud-aim').classList.remove('show');
  G.pull = 0;
  G.camMode = 'follow';
  G.followVel = new THREE.Vector3();
  if (type !== 'normal') setTimeout(() => { if (G.sim === sim && sim.phase === 'active') toast(type === 'explosive' ? '지금 클릭하면 폭발!' : '지금 클릭하면 분열!', true); }, 350);
  if (sim.stones[type] <= 0) {
    const nxt = STONE_ORDER.find((k) => sim.stones[k] > 0);
    if (nxt) G.selected = nxt;
  }
  updateHUD();
}

function addShake(a) { G.shake = Math.min(1, Math.max(G.shake, a)); }

// ---------- 카메라 ----------
function aimCamera() {
  const st = G.sim.stage;
  const c = st.catapult;
  const pivot = new THREE.Vector3(c.x, c.y + 0.45, c.z - 4);
  const dist = 20 - G.cam.zoom * 5;
  const { yaw, pitch } = G.cam;
  const pos = new THREE.Vector3(
    pivot.x + Math.sin(yaw) * Math.cos(pitch) * dist,
    pivot.y + Math.sin(pitch) * dist,
    pivot.z + Math.cos(yaw) * Math.cos(pitch) * dist);
  const look = pivot.clone();
  // 확대하면 시선이 요새 쪽으로
  look.lerp(new THREE.Vector3(st.focus[0], st.focus[1], st.focus[2]), G.cam.zoom * 0.55);
  return { pos, look, fov: 52 - G.cam.zoom * 22 };
}

function enterWatch(proj) {
  const st = G.sim.stage;
  const f = new THREE.Vector3(st.focus[0], st.focus[1], st.focus[2]);
  if (proj && G.sim.entities.has(proj.id)) {
    const t = proj.body.translation();
    f.lerp(new THREE.Vector3(t.x, Math.max(t.y, 0.5), t.z), 0.5);
  }
  G.watchFocus.copy(f);
  G.camMode = 'watch';
}

const _tmpV = new THREE.Vector3();
function updateCamera(dt) {
  const W = G.world;
  const cam = W.camera;
  let desiredPos, desiredLook, fov = 52, k = 4;
  if (G.screen === 'title' || G.screen === 'select' || G.screen === 'loading') {
    // 배경: 요새 주위를 천천히 도는 카메라
    G.titleT += dt;
    const st = G.sim.stage;
    const f = new THREE.Vector3(st.focus[0], st.focus[1] + 1, st.focus[2]);
    const a = G.titleT * 0.06 + 0.4;
    desiredPos = new THREE.Vector3(f.x + Math.sin(a) * 26, 9, f.z + Math.cos(a) * 26);
    desiredLook = f;
    k = 1.5;
  } else if (G.camMode === 'aim') {
    const c = aimCamera();
    desiredPos = c.pos; desiredLook = c.look; fov = c.fov; k = 3.2;
  } else if (G.camMode === 'follow') {
    const projs = G.sim.currentProjectiles.filter((p) => G.sim.entities.has(p.id));
    if (projs.length) {
      const p = new THREE.Vector3();
      const v = new THREE.Vector3();
      for (const pr of projs) {
        const rec = W.meshes.get(pr.id);
        if (rec) p.add(rec.mesh.position);
        const lv = pr.body.linvel();
        v.add(_tmpV.set(lv.x, 0, lv.z));
      }
      p.multiplyScalar(1 / projs.length);
      // 땅에 먼저 떨어지면 잠시 뒤 관찰 시점으로
      if (projs.every((pr) => pr.impacted)) {
        G.groundHitT = (G.groundHitT || 0) + dt;
        if (G.groundHitT > 0.7) { G.groundHitT = 0; enterWatch(projs[0]); }
      } else G.groundHitT = 0;
      if (v.lengthSq() < 0.01) v.set(0, 0, -1);
      v.normalize();
      desiredPos = p.clone().addScaledVector(v, -8).add(new THREE.Vector3(1.6, 2.8, 0));
      desiredLook = p.clone().addScaledVector(v, 4);
      k = 5;
    } else {
      enterWatch(null);
      return updateCamera(dt);
    }
  } else {
    // 붕괴 관찰
    const f = G.watchFocus;
    desiredPos = new THREE.Vector3(f.x + 11, f.y + 6.5, f.z + 13);
    desiredLook = f.clone();
    k = 2.2;
  }
  const a = 1 - Math.exp(-k * dt);
  G.camPos.lerp(desiredPos, a);
  G.camLook.lerp(desiredLook, a);
  cam.fov += (fov - cam.fov) * a;
  cam.updateProjectionMatrix();
  cam.position.copy(G.camPos);
  // 화면 흔들림
  if (G.shake > 0.001) {
    const s = G.shake * G.shake * 0.6;
    cam.position.x += (Math.random() - 0.5) * s;
    cam.position.y += (Math.random() - 0.5) * s;
    cam.position.z += (Math.random() - 0.5) * s * 0.5;
    G.shake *= Math.exp(-dt * 7);
  }
  cam.lookAt(G.camLook);
}

// ---------- 메인 루프 ----------
let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dtReal = Math.min(0.05, (now - last) / 1000);
  last = now;
  const W = G.world;
  const sim = G.sim;
  let gameDt = dtReal;
  if ((G.screen === 'play' || G.screen === 'result') && !G.paused && sim) {
    let scale = 1;
    if (G.slowmo > 0) { scale = SLOWMO_SCALE; G.slowmo -= dtReal; }
    gameDt = dtReal * scale;
    G.acc += gameDt;
    let steps = 0;
    while (G.acc >= DT && steps < 4) {
      sim.step();
      W.afterStep();
      G.acc -= DT;
      steps++;
    }
    if (steps >= 4) G.acc = 0;
    W.syncMeshes(G.acc / DT);
    // 상태 표시
    if (G.screen === 'play') {
      if (sim.phase === 'active') {
        const ab = sim.currentProjectiles.find((p) => sim.entities.has(p.id) && !p.abilityUsed && (p.stoneType === 'explosive' || (p.stoneType === 'split' && !p.impacted)));
        if (ab) setStatus(ab.stoneType === 'explosive' ? '클릭: 폭발 (반경 3m)' : '클릭: 셋으로 분열');
        else if (G.camMode === 'follow') setStatus('Space: 따라가기 건너뛰기');
        else setStatus('구조물이 멈추기를 기다리는 중…');
      } else if (G.camMode === 'aim' && W.catapult.state === 'loaded') {
        setStatus(G.dragging ? '놓으면 발사!' : '투석기를 끌어 당겼다 놓으세요');
      } else setStatus('');
    }
  } else if (G.screen === 'pause') {
    gameDt = 0;
  } else if (sim) {
    W.syncMeshes(1);
  }
  if (G.screen !== 'play') setStatus('');
  if (G.screen === 'play' && G.camMode === 'aim' && !G.dragging) refreshAim();
  W.update(gameDt);
  updateCamera(dtReal);
  W.render();
  if (G.fpsEl) {
    G.fpsN = (G.fpsN || 0) + 1;
    G.fpsT = (G.fpsT || 0) + (now - (G.fpsLast || now));
    G.fpsLast = now;
    if (G.fpsT > 500) {
      G.fpsEl.textContent = `${Math.round((G.fpsN * 1000) / G.fpsT)} fps · 물체 ${sim ? sim.entities.size : 0}`;
      G.fpsN = 0; G.fpsT = 0;
    }
  }
}

// 디버그/자동 테스트용 핸들
window.__siege = G;

boot();
