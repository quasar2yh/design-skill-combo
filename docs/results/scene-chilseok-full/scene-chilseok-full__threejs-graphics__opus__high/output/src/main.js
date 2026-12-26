// 칠석 — 오작교 위의 재회 (20초 실시간 루프)
import * as THREE from 'three';
import { shared } from './toon.js';
import { SHOTS, DISSOLVE, LOOP, shotIndexAt, skyState, smooth, lerp, easeInOut, BRIDGE } from './timeline.js';
import { createSky } from './sky.js';
import { createWorld } from './world.js';
import { createBirds, createBridgeBody } from './birds.js';
import { createCharacters } from './characters.js';
import { createCompositor, makeTarget, DEBUG_MODES, DEBUG_LABELS } from './post.js';

THREE.ColorManagement.enabled = false; // 모든 색은 화면 기준 값으로 직접 칠한다(담채 팔레트 그대로)

const params = new URLSearchParams(location.search);
const QUALITY = params.get('q') === 'low' ? { dpr: 1.0, samples: 0 } : { dpr: Math.min(window.devicePixelRatio || 1, 1.5), samples: 4 };

// ── 렌더러 · 16:9 화면 ──
const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.setClearColor(0x0a0f22, 1);
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const sky = createSky(scene);
sky.bake(renderer);
const world = createWorld(scene);
const birds = createBirds(scene);
const bridgeBody = createBridgeBody(scene);
const people = createCharacters(scene);
const comp = createCompositor();

const camA = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 4000);
const camB = camA.clone();
for (const c of [camA, camB]) c.filmGauge = 36; // 36mm 폭 풀프레임을 16:9로 사용

let rtA, rtB, W = 0, H = 0;
function resize() {
  const vw = window.innerWidth, vh = window.innerHeight;
  let cw = vw, ch = Math.round((vw * 9) / 16);
  if (ch > vh) { ch = vh; cw = Math.round((vh * 16) / 9); }
  stage.style.width = cw + 'px'; stage.style.height = ch + 'px';
  renderer.setPixelRatio(QUALITY.dpr);
  renderer.setSize(cw, ch, true);
  W = Math.round(cw * QUALITY.dpr); H = Math.round(ch * QUALITY.dpr);
  if (rtA) { rtA.dispose(); rtB.dispose(); }
  rtA = makeTarget(W, H, QUALITY.samples);
  rtB = makeTarget(W, H, QUALITY.samples);
  comp.uniforms.uRes.value.set(W, H);
  comp.bake(renderer, W, H);
}
window.addEventListener('resize', resize);
resize();

// ── 숏별 조명 프리셋(지각 역할별로 묶음) ──
const LOOKS = {
  1: { moonI: 1.0, lanternI: 0.6, rimI: 0.25, rim: 0xe6edff, moon: 0xc4d2f5, fogNear: 150, fogFar: 1300 },
  2: { moonI: 1.0, lanternI: 1.2, rimI: 0.30, rim: 0xe6edff, moon: 0xc4d2f5, fogNear: 70, fogFar: 750 },
  3: { moonI: 0.6, lanternI: 1.5, rimI: 0.32, rim: 0xffd3a0, moon: 0xb8c4e8, fogNear: 30, fogFar: 420 },
  4: { moonI: 1.3, lanternI: 0.0, rimI: 0.45, rim: 0xdfe9ff, moon: 0xc9dcff, fogNear: 30, fogFar: 420 },
  5: { moonI: 1.0, lanternI: 0.9, rimI: 0.9, rim: 0xeef2ff, moon: 0xc4d2f5, fogNear: 30, fogFar: 420 },
  6: { moonI: 1.0, lanternI: 1.0, rimI: 0.35, rim: 0xe6edff, moon: 0xc4d2f5, fogNear: 70, fogFar: 750 },
};
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
function applyLook(id, t) {
  let a = LOOKS[id], k = 0, b = null;
  if (id === 6) { b = LOOKS[1]; k = smooth(19.0, 20.0, t); } // 숏1의 색으로 모여든다
  const mix = (key) => (b ? lerp(a[key], b[key], k) : a[key]);
  shared.uMoonI.value = mix('moonI');
  shared.uLanternI.value = mix('lanternI');
  shared.uRimI.value = mix('rimI');
  shared.uFogNear.value = mix('fogNear');
  shared.uFogFar.value = mix('fogFar');
  shared.uRimCol.value.copy(_c1.setHex(a.rim)).lerp(_c2.setHex(b ? b.rim : a.rim), k);
  shared.uMoonCol.value.copy(_c1.setHex(a.moon)).lerp(_c2.setHex(b ? b.moon : a.moon), k);
}

// ── 숏별 카메라(렌즈 mm는 콘티 값) ──
const DEG = Math.PI / 180;
const P1 = new THREE.Vector3(0, 14, 27);
const PITCH1 = 24 * DEG;
const _t = new THREE.Vector3(), _cen = new THREE.Vector3();
function placeCamera(cam, id, t) {
  let focal = SHOTS[id - 1].focal;
  const pos = cam.position;
  switch (id) {
    case 1: // 고정, 북쪽 하늘(북극성)을 올려다봄
      pos.copy(P1);
      _t.set(0, Math.sin(PITCH1), -Math.cos(PITCH1)).add(P1);
      break;
    case 2: { // 새 떼를 따라 왼쪽으로 느린 아크
      const u = (t - 5) / 5;
      const th = lerp(16, -10, 0.25 * u + 0.75 * easeInOut(u)) * DEG;
      pos.set(46 * Math.sin(th), 11 - 1.5 * u, 46 * Math.cos(th));
      _t.set(lerp(14, -1, easeInOut(u)), lerp(8, 2.6, easeInOut(u)), lerp(-6, -1, u));
      if (birds.mesh.visible) { birds.centroid(_cen); _t.lerp(_cen, 0.3 * (1 - smooth(0.7, 1.0, u))); }
      break;
    }
    case 3: pos.set(-15.55, 1.85, 4.6); _t.set(-15.55, 1.45, 0); break;
    case 4: pos.set(13.88, 2.2, 4.6); _t.set(13.88, 1.8, 0); break;
    case 5: { // 4초에 한 바퀴
      const th = (2 * Math.PI * (t - 14)) / 4;
      const y0 = BRIDGE.H;
      // 한 사람의 등 뒤를 지날 때는 살짝 높아져 두 얼굴이 함께 보이게
      const s2 = Math.sin(th) ** 2;
      pos.set(3.5 * Math.sin(th), y0 + 1.8 + 0.4 * s2, 3.5 * Math.cos(th));
      _t.set(0, y0 + 1.05, 0);
      break;
    }
    case 6: { // 크레인 업 → 숏1 구도로 수렴(처음 0.3초는 흩어지는 다리를 보여 주고 상승)
      const u = Math.min(1, (t - 18) / 2);
      const e = easeInOut((u - 0.12) / 0.88);
      const e2 = easeInOut((u - 0.22) / 0.78);
      pos.set(0, lerp(3.2, P1.y, e), P1.z);
      const p0 = Math.atan2(2.3 - 3.2, 27);
      const pitch = lerp(p0, PITCH1, e2);
      _t.set(0, Math.sin(pitch), -Math.cos(pitch)).add(pos);
      focal = lerp(24, 20, smooth(19.0, 20.0, t)); // 이음새: 마지막 1초 동안 숏1의 20mm로 맞춤
      break;
    }
  }
  cam.up.set(0, 1, 0);
  cam.lookAt(_t);
  cam.setFocalLength(focal);
  cam.updateMatrixWorld();
  return focal;
}

// ── 시간 ──
const freezeT = params.has('t') ? parseFloat(params.get('t')) : null;
let paused = freezeT !== null, playT = freezeT ?? 0, lastNow = null;
let debugIdx = Math.max(0, DEBUG_MODES.indexOf(params.get('debug') || 'final'));
const hud = document.getElementById('hud');
let showHud = params.get('hud') === '1';

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') { paused = !paused; e.preventDefault(); }
  else if (e.key === 'ArrowRight') playT = (playT + 0.5) % LOOP;
  else if (e.key === 'ArrowLeft') playT = (playT - 0.5 + LOOP) % LOOP;
  else if (e.key >= '1' && e.key <= '6') playT = SHOTS[+e.key - 1].start + 0.001;
  else if (e.key === 'd' || e.key === 'D') debugIdx = (debugIdx + 1) % DEBUG_MODES.length;
  else if (e.key === 'h' || e.key === 'H') showHud = !showHud;
});

// ── 프레임 ──
let frames = 0, fpsT = performance.now(), fps = 0;
const perf = { cuts: [], shot: {}, lastShot: null, lastNow: null };
window.__perf = perf;
function renderShot(cam, id, t, rt) {
  applyLook(id, t);
  sky.update(skyState(t), cam, H);
  renderer.setRenderTarget(rt);
  renderer.clear();
  renderer.render(scene, cam);
}

function frame(now) {
  if (lastNow === null) lastNow = now;
  const dt = Math.min(0.1, (now - lastNow) / 1000);
  lastNow = now;
  if (!paused) playT = (playT + dt) % LOOP;
  const t = playT;

  const st = skyState(t);
  shared.uTime.value = t;
  shared.uMoonDir.value.copy(sky.moonDirAt(st.theta, new THREE.Vector3()));
  shared.uClay.value = DEBUG_MODES[debugIdx] === 'clay' ? 1 : 0;
  world.update(t, st);
  birds.update(t);
  bridgeBody.update(t);
  people.update(t);

  const si = shotIndexAt(t);
  const id = SHOTS[si].id;
  const inDissolve = t >= DISSOLVE.start && t < DISSOLVE.end;
  const mixK = inDissolve ? smooth(DISSOLVE.start, DISSOLVE.end, t) : 0;

  const focalA = placeCamera(camA, inDissolve ? 1 : id, t);
  renderShot(camA, inDissolve ? 1 : id, t, rtA);
  if (inDissolve) { placeCamera(camB, 2, t); renderShot(camB, 2, t, rtB); }

  const U = comp.uniforms;
  U.tA.value = rtA.texture; U.dA.value = rtA.depthTexture; U.uNearA.value = camA.near; U.uFarA.value = camA.far;
  U.tB.value = rtB.texture; U.dB.value = rtB.depthTexture; U.uNearB.value = camB.near; U.uFarB.value = camB.far;
  U.uMix.value = mixK;
  const mode = DEBUG_MODES[debugIdx];
  U.uDebug.value = { final: 0, nopost: 1, edges: 2, depth: 3, paper: 4, clay: 0 }[mode];
  comp.render(renderer);

  // 검증용 기록: 숏이 바뀐 시각과 숏별 프레임 시간
  if (id !== perf.lastShot) { perf.cuts.push([id, +t.toFixed(3)]); if (perf.cuts.length > 40) perf.cuts.shift(); perf.lastShot = id; }
  const ft = now - (perf.lastNow ?? now); perf.lastNow = now;
  const ps = (perf.shot[id] ||= { n: 0, sum: 0, worst: 0 }); ps.n++; ps.sum += ft; ps.worst = Math.max(ps.worst, ft);
  frames++;
  if (now - fpsT > 500) { fps = (frames * 1000) / (now - fpsT); frames = 0; fpsT = now; }
  if (showHud) {
    hud.style.display = 'block';
    hud.textContent = `숏 ${id}/6 · ${SHOTS[si].name} · ${t.toFixed(2)}초 · ${(inDissolve ? 20 : focalA).toFixed(0)}mm${inDissolve ? '→35mm 디졸브' : ''} · ${fps.toFixed(0)}fps · 새 ${birds.count}마리 · 보기: ${DEBUG_LABELS[mode]}${paused ? ' · 일시정지' : ''}`;
  } else hud.style.display = 'none';

  window.__chilseok = { t, shot: id, fps, steps: birds.stats.steps, ready: true, info: renderer.info.render.calls + ' calls / ' + renderer.info.render.triangles + ' tris' };
  window.__dbg = { scene, renderer, sky };
  requestAnimationFrame(frame);
}
// 재생 중 첫 등장 순간(새 떼·인물·비)에 셰이더 컴파일로 프레임이 끊기지 않도록 시작 전에 모두 컴파일
scene.traverse((o) => { o.visible = true; });
placeCamera(camA, 1, 0);
renderer.compile(scene, camA);
for (const rt of [rtA, rtB]) { renderer.setRenderTarget(rt); renderer.render(scene, camA); }
renderer.setRenderTarget(null);
document.getElementById('loading')?.remove();
requestAnimationFrame(frame);
