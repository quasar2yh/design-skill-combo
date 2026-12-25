// 20초 원테이크: 밀림 입구 → 횃불 복도 → 돌리 줌 → 원형 홀 → 보물 클로즈업 → 흰빛 → (반복)
import * as THREE from 'three';
import { buildWorld, NT, NB } from './world.js';
import { Post } from './post.js';
import { evalShot, makeShotState, DURATION, SHOT_INFO } from './shot.js';
import { SENSOR_H, SUN_DIR, DOOR, DOOR_HALF } from './layout.js';
import { clamp, lerp, smoothstep, smoother } from './util.js';

const qs = new URLSearchParams(location.search);
// 품질 단계: DOF 최대 반경/샘플 간격, MSAA, 렌더 폭 상한 (기능을 끄지 않고 해상도·샘플만 조절)
const QUALITY = {
  low: { msaa: 2, dofMax: 18, dofStep: 1.4, maxW: 1280 },
  high: { msaa: 4, dofMax: 28, dofStep: 1.0, maxW: 1920 },
  ultra: { msaa: 4, dofMax: 36, dofStep: 0.85, maxW: 2560 },
}[qs.get('q') || 'high'] || { msaa: 4, dofMax: 28, dofStep: 1.0, maxW: 1920 };

// 지각 역할별 파라미터 묶음
const PARAMS = {
  light: { torch: 5.2, hallSun: 4, bounce: 1.1, spill: 3.0, glint: 0.12, sun: 6.5, hemiJungle: 0.75, hemiInterior: 0.03 },
  atmosphere: {
    fogJungle: new THREE.Color(0.17, 0.23, 0.19), fogInterior: new THREE.Color(0.004, 0.0035, 0.003),
    densityJungle: 0.034, densityInterior: 0.028, mistCol: new THREE.Color(0.34, 0.42, 0.33), beamGain: 1.0,
  },
  flame: { flicker: 1.0, tensionBoost: 1.7, lean: 0.12 },
};

const stage = document.getElementById('stage');
const loading = document.getElementById('loading');
const hud = document.getElementById('hud');
const setStatus = (s) => { loading.querySelector('.msg').textContent = s; };

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  if (!renderer.capabilities.isWebGL2) throw new Error('WebGL2');
} catch (e) {
  setStatus('이 브라우저에서는 WebGL2를 사용할 수 없어 장면을 재생할 수 없습니다.');
  throw e;
}
renderer.toneMapping = THREE.NoToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(44, 16 / 9, 0.05, 140);
const V = () => new THREE.Vector3();
const U = {
  uTime: { value: 0 }, uCamPos: { value: V() }, uSunDir: { value: SUN_DIR.clone() }, uLeafTrans: { value: new THREE.Color() },
  uLean: { value: V() }, uFogCol: { value: PARAMS.atmosphere.fogJungle.clone() },
  uTorchP: { value: Array.from({ length: NT }, V) }, uTorchI: { value: new Float32Array(NT) },
  uTorchF: { value: Array.from({ length: NT }, V) }, uTorchIgn: { value: new Float32Array(NT) },
  uBA: { value: Array.from({ length: NB }, V) }, uBU: { value: Array.from({ length: NB }, () => new THREE.Vector3(0, 1, 0)) },
  uBR: { value: Array.from({ length: NB }, () => new THREE.Vector4()) }, uBC: { value: Array.from({ length: NB }, () => new THREE.Vector4()) },
  uFocal: { value: 24 }, uN: { value: 2 }, uFocus: { value: 5 }, uResY: { value: 1080 }, uSensorH: { value: SENSOR_H },
  uProjScale: { value: 1000 }, uMaxCoc: { value: 20 }, uDustAmt: { value: new THREE.Vector3(1, 1, 1) }, tMoss: null,
};
scene.fog = new THREE.FogExp2(0x000000, 0.04);
scene.fog.color = U.uFogCol.value;

const post = new Post(renderer, U, QUALITY);
const S = makeShotState();
let W = null;

// 동적 해상도: 평균 프레임 시간이 60fps 예산을 넘으면 렌더 배율을 단계적으로 낮추고, 여유가 생기면 되돌린다
const dyn = { scale: 1, acc: 0, n: 0, last: 0, prev: 0, enabled: !qs.has('fixed') };
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  const pr = clamp(Math.min(window.devicePixelRatio || 1, QUALITY.maxW / Math.max(w, 1)) * dyn.scale, 0.4, 2);
  renderer.setPixelRatio(pr);
  renderer.setSize(w, h, false);
  renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%';
  const rw = Math.max(16, Math.round(w * pr)), rh = Math.max(9, Math.round(h * pr));
  post.setSize(rw, rh);
}
window.addEventListener('resize', resize);

// ---------------------------------------------------------------------------
// 조명 연기: 모든 값은 시간 t 하나에서 결정된다 (결정적 재생)
// ---------------------------------------------------------------------------
const _v = new THREE.Vector3();
const postParams = { debug: Number(qs.get('debug') || 0), mist: 1, mistCol: new THREE.Color(), exposure: 1, white: 0, bloom: 0.5, vignette: 0.3, grade: 0 };

function update(t) {
  evalShot(t, S);
  U.uTime.value = t;
  camera.position.copy(S.pos);
  camera.up.set(0, 1, 0);
  camera.lookAt(S.target);
  const hand = 0.0022 * S.rumble;
  camera.rotateX(Math.sin(t * 1.7) * 0.0006 + Math.sin(t * 31.0) * hand);
  camera.rotateY(Math.sin(t * 1.3 + 1.0) * 0.0006 + Math.sin(t * 27.0 + 2.0) * hand * 0.8);
  camera.rotateZ(Math.sin(t * 0.9) * 0.0012);
  camera.fov = S.fov;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  U.uCamPos.value.copy(S.pos);
  U.uFocal.value = S.focal; U.uN.value = S.N; U.uFocus.value = S.focus;
  U.uProjScale.value = U.uResY.value / (2 * Math.tan(S.fov * Math.PI / 360));

  const A = PARAMS.atmosphere, Lp = PARAMS.light;
  U.uFogCol.value.copy(A.fogJungle).lerp(A.fogInterior, S.interior);
  scene.fog.density = lerp(A.densityJungle, A.densityInterior, S.interior);
  U.uLeafTrans.value.setRGB(0.3, 0.42, 0.1).multiplyScalar(S.sun);
  postParams.mist = S.sun; postParams.mistCol.copy(A.mistCol);

  const L = W.L;
  L.sun.intensity = Lp.sun * S.sun;
  L.sun.shadow.autoUpdate = S.sun > 0.001;
  L.hemi.intensity = lerp(Lp.hemiJungle, Lp.hemiInterior, S.interior);
  L.spot.intensity = Lp.hallSun;
  L.spot.shadow.autoUpdate = t > 10.4;
  L.bounce.intensity = Lp.bounce;
  L.spill.intensity = Lp.spill * S.door * (1 - 0.7 * smoother((t - 13.5) / 1.5));
  L.glint.intensity = Lp.glint * S.wonder;

  // 문: 10.9초부터 옆 벽 속으로 미끄러져 열림 (틈으로 차가운 빛)
  for (const d of W.doorLeaves) d.grp.position.x = d.sg * S.door * (DOOR.halfW + 0.02);

  // 횃불: 큐 시각에 점화(짧은 플레어) → 깜빡임. 8–12초는 긴장(흔들림↑, 문 쪽으로 기울어짐)
  const F = PARAMS.flame;
  U.uLean.value.set(Math.sin(t * 0.7) * 0.02, 0, -(0.03 + F.lean * S.tension + 0.1 * S.door * (1 - smoother((t - 13) / 2))));
  W.torches.forEach((T, i) => {
    const dt = t - T.cue;
    const ign = dt <= 0 ? 0 : smoothstep(0, 0.35, dt);
    const flare = dt > 0 ? Math.exp(-Math.max(0, dt - 0.12) * 5.0) * 0.9 * ign : 0;
    const amp = F.flicker * (1 + F.tensionBoost * S.tension * (T.corridor ? 1 : 0.3));
    const s = T.seed;
    const fl = 1 + amp * (0.1 * Math.sin(t * 11.3 + s) + 0.07 * Math.sin(t * 17.9 + s * 1.7) + 0.05 * Math.sin(t * 29.1 + s * 2.3) + 0.04 * Math.sin(t * 5.1 + s * 3.1));
    const I = Lp.torch * ign * (1 + flare) * fl;
    T.light.intensity = I;
    _v.set(Math.sin(t * 7.1 + s) * 0.03, Math.sin(t * 9.3 + s * 2) * 0.02, Math.cos(t * 8.2 + s * 3) * 0.03).multiplyScalar(amp);
    T.light.position.copy(T.base).add(_v).addScaledVector(U.uLean.value, 0.4);
    if (T.light.castShadow) T.light.shadow.autoUpdate = ign > 0 && t < 13.9;
    W.aIgn.array[i] = ign * (1 + flare * 0.6) * (0.92 + 0.08 * fl);
    U.uTorchP.value[i].copy(T.light.position); U.uTorchI.value[i] = I * 0.012;
    U.uTorchF.value[i].copy(T.flame); U.uTorchIgn.value[i] = ign;
  });
  W.aIgn.needsUpdate = true;

  // 빛기둥 (밀림 4개는 태양과 함께 사라지고, 홀의 빛기둥은 상시)
  W.beams.forEach((b, i) => {
    U.uBA.value[i].copy(b.A); U.uBU.value[i].copy(b.U); U.uBR.value[i].set(b.R0, b.k, b.s0, b.s1);
    const k = b.base * A.beamGain * (b.kind === 'jungle' ? S.sun : 1 + 0.35 * S.wonder);
    U.uBC.value[i].set(b.col.r * k, b.col.g * k, b.col.b * k, b.g);
  });
  U.uDustAmt.value.set(S.sun, t > 3.5 && t < 14.5 ? 1 : 0, t > 10.5 ? 1 + 0.8 * S.wonder : 0);

  postParams.exposure = S.exposure; postParams.white = S.white; postParams.bloom = S.bloom;
  postParams.vignette = S.vignette; postParams.grade = S.grade;
}

// ---------------------------------------------------------------------------
let paused = qs.has('pause');
let tOffset = clamp(Number(qs.get('t') || 0), 0, DURATION);
let t0 = 0, tNow = tOffset;
const clay = new THREE.MeshStandardMaterial({ color: 0xb8b2a8, roughness: 0.9 });
const fps = { n: 0, last: performance.now(), v: 0 };
const DEBUG_NAMES = ['최종', '후처리 없음(기준)', 'DOF 끔', '착란원(CoC) 필드', '깊이', '클레이', '빛기둥만'];

function frame(now) {
  requestAnimationFrame(frame);
  if (!paused) tNow = ((now - t0) / 1000 + tOffset) % DURATION;
  update(tNow);
  scene.overrideMaterial = postParams.debug === 5 ? clay : null;
  post.render(scene, camera, postParams);
  fps.n++;
  if (dyn.enabled && dyn.prev) {
    dyn.acc += now - dyn.prev; dyn.n++;
    if (now - dyn.last > 2000 && dyn.n > 40) {
      const avg = dyn.acc / dyn.n;
      if (avg > 18.5 && dyn.scale > 0.6) { dyn.scale = Math.max(0.6, dyn.scale * 0.85); resize(); }
      else if (avg < 12.5 && dyn.scale < 1) { dyn.scale = Math.min(1, dyn.scale / 0.85); resize(); }
      dyn.last = now; dyn.acc = 0; dyn.n = 0;
    }
  }
  dyn.prev = now;
  if (now - fps.last > 500) { fps.v = fps.n * 1000 / (now - fps.last); fps.n = 0; fps.last = now; }
  if (!hud.hidden) {
    const sec = SHOT_INFO.find((s) => tNow >= s.t0 && tNow < s.t1) || SHOT_INFO[4];
    const doorPx = DOOR.h / (2 * S.dDoor * Math.tan(S.fov * Math.PI / 360));
    hud.textContent = `${tNow.toFixed(2)}초 · ${sec.name}\n렌즈 ${S.focal.toFixed(1)}mm (수직 화각 ${S.fov.toFixed(1)}°) · f/${S.N.toFixed(1)} · 초점 ${S.focus.toFixed(2)}m\n` +
      `돌문 화면 높이 ${(doorPx * 100).toFixed(1)}% · 보기: ${DEBUG_NAMES[postParams.debug]} · ${fps.v.toFixed(0)}fps · 렌더 배율 ${dyn.scale.toFixed(2)}`;
  }
}

window.addEventListener('keydown', (e) => {
  if (e.key === ' ') { if (paused) { tOffset = tNow; t0 = performance.now(); } paused = !paused; e.preventDefault(); }
  else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    tNow = (tNow + (e.key === 'ArrowRight' ? 0.25 : -0.25) + DURATION) % DURATION; tOffset = tNow; t0 = performance.now();
  } else if (e.key === 'h' || e.key === 'H') hud.hidden = !hud.hidden;
  else if (/^[0-6]$/.test(e.key)) postParams.debug = Number(e.key);
});

// 테스트·검수용 훅
window.__temple = {
  setTime(t) { paused = true; tNow = clamp(t, 0, DURATION - 1e-4); },
  play() { tOffset = tNow; t0 = performance.now(); paused = false; },
  setDebug(d) { postParams.debug = d; },
  shot: (t) => { const s = makeShotState(); evalShot(t, s); return { pos: s.pos.toArray(), fov: s.fov, focal: s.focal, dDoor: s.dDoor, focus: s.focus, N: s.N, doorScreenFrac: DOOR.h / (2 * s.dDoor * Math.tan(s.fov * Math.PI / 360)) }; },
  fps: () => fps.v,
  renderScale: () => dyn.scale,
  ready: false,
};

(async function init() {
  resize();
  W = await buildWorld(renderer, scene, U, setStatus);
  setStatus('셰이더를 준비하는 중…');
  await new Promise((r) => setTimeout(r, 0));
  update(17); renderer.compile(scene, camera);
  for (const tw of [17.0, 0.5, 5.0, 9.0, 12.6, 14.2]) { update(tw); post.render(scene, camera, postParams); }
  loading.classList.add('done');
  setTimeout(() => loading.remove(), 900);
  if (qs.has('hud')) hud.hidden = false;
  t0 = performance.now();
  window.__temple.ready = true;
  requestAnimationFrame(frame);
})();
