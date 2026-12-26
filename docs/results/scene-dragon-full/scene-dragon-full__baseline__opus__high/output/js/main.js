import * as THREE from 'three';
import { G } from './shaders.js';
import { Environment, SUN_AZ, ridgeElevationDeg, groundY } from './environment.js';
import { Dragon, SUN_RIGHT } from './dragon.js';
import { Post } from './post.js';
import {
  clamp, lerp, smoothstep, easeInOutSine, keyNum, makeColorKeys, keyColor, kelvinToColor,
} from './util.js';

const DEG = Math.PI / 180;
const UP = new THREE.Vector3(0, 1, 0);
const DURATION = 20;
const params = new URLSearchParams(location.search);
let FIXED_T = params.has('t') ? parseFloat(params.get('t')) : null;
const DEBUG = params.has('debug');

// ---------------------------------------------------------------------------
// 숏 리스트 (시간·렌즈는 콘티 값 그대로)
// ---------------------------------------------------------------------------
const SHOTS = [
  { n: 1, t0: 0, t1: 4, focal: 24, fstop: 8, cocScale: 1, flare: 0.25, name: '익스트림 와이드 · 눈높이' },
  { n: 2, t0: 4, t1: 8, focal: 85, fstop: 1.8, cocScale: 1, flare: 0.0, name: '익스트림 클로즈업 · 랙 포커스' },
  { n: 3, t0: 8, t1: 12, focal: 35, fstop: 2.0, cocScale: 2.5, flare: 1.0, name: '미디엄 와이드 · 로앵글' },
  { n: 4, t0: 12, t1: 16, focal: 28, fstop: 2.8, cocScale: 2.0, flare: 0.3, name: '와이드 · 크레인 업 · 0.4배속' },
  { n: 5, t0: 16, t1: 20, focal: 24, fstop: 11, cocScale: 1, flare: 0.55, name: '익스트림 와이드 · 고정' },
];
const shotAt = (t) => (t < 4 ? 0 : t < 8 ? 1 : t < 12 ? 2 : t < 16 ? 3 : 4);
/** 피사체 동작 시간: 숏 4(12–16초)는 0.4배속 */
export function actionTime(t) {
  if (t < 12) return t;
  if (t < 16) return 12 + 0.4 * (t - 12);
  return 13.6 + (t - 16);
}

// ---------------------------------------------------------------------------
// 컬러 스크립트
// ---------------------------------------------------------------------------
const ZEN = makeColorKeys([[0, '#12152f'], [4, '#1a1e43'], [8, '#2b2f5c'], [10, '#34417a'], [12, '#36589a'], [16, '#3a6cb4'], [20, '#3f7ccb']]);
const HOR = makeColorKeys([[0, '#2b2f5c'], [4, '#463f7a'], [8, '#6b5b95'], [10, '#b27f7a'], [12, '#e2a86e'], [16, '#e9b779'], [20, '#ebc38c']]);
const GLOW = makeColorKeys([[0, '#3c3466', 0.5], [5, '#6a4f86', 0.75], [8, '#ff9e4a', 0.5], [10, '#ff9e4a', 0.8], [12, '#ffd28a', 0.6], [20, '#ffd28a', 0.4]]);
const CSHADE = makeColorKeys([[0, '#23254a', 0.9], [8, '#463f75', 1.0], [10, '#6a5c84', 1.0], [12, '#8a88a8', 1.0], [20, '#8d99b8', 1.0]]);
const RIM_COL = makeColorKeys([[0, '#8f92ff'], [8, '#a796e8'], [9.6, '#ffb070'], [12, '#ffcf96'], [20, '#ffe0b8']]);
const EXPOSURE = [[0, 2.3], [4, 2.15], [8, 1.55], [10, 0.88], [12, 0.66], [16, 0.56], [20, 0.52]];
const FOG = [[0, 0.0013], [10, 0.0011], [12, 0.0007], [20, 0.00035]];
const SUN_I = [[0, 3.0], [12, 3.4], [20, 3.8]];
const HEMI_I = [[0, 4.2], [8, 3.6], [12, 2.4], [20, 2.2]];
const RIM_I = [[0, 2.2], [8, 2.4], [10, 2.6], [20, 1.8]];
const GOD = [[0, 0.3], [8, 0.5], [9.4, 0.9], [10.3, 1.7], [12, 1.15], [16, 0.85], [20, 0.75]];

// ---------------------------------------------------------------------------
const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NoToneMapping;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const cloudScene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.3, 20000);
camera.filmGauge = 36; // 35mm 풀프레임 가로 36mm 기준 시야각

const env = new Environment(scene, cloudScene, null);
const dragon = new Dragon(scene);
const post = new Post(renderer);

const sun = new THREE.DirectionalLight(0xffffff, 1);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 300 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.035;
scene.add(sun, sun.target);
const rim = new THREE.DirectionalLight(0xffffff, 1);
scene.add(rim, rim.target);
const hemi = new THREE.HemisphereLight(0xffffff, 0x000000, 1);
scene.add(hemi);

const RIDGE = ridgeElevationDeg();
const ELEV = [[0, RIDGE - 7.5], [8, RIDGE - 1.2], [9.5, RIDGE + 0.6], [12, RIDGE + 2.8], [20, RIDGE + 12]];
const sunDirAt = (t, out = new THREE.Vector3()) => {
  const e = keyNum(ELEV, t) * DEG;
  return out.set(SUN_AZ.x * Math.cos(e), Math.sin(e), SUN_AZ.z * Math.cos(e)).normalize();
};
const rotFlat = (deg) => SUN_AZ.clone().multiplyScalar(Math.cos(deg * DEG)).addScaledVector(SUN_RIGHT, Math.sin(deg * DEG)).normalize();

// ---------------------------------------------------------------------------
// 카메라 앵커 (각 숏의 구도는 용의 실제 자세에서 계산)
// ---------------------------------------------------------------------------
const A = {};
{
  // 숏 1/5
  A.dir1 = rotFlat(24);
  A.fwd1 = rotFlat(18);
  A.T1 = new THREE.Vector3(0, 1.6, 0);
  // 숏 2 — 6.5초 전후의 머리
  dragon.update(5.5, 5.5);
  const hb = dragon.headBasis();
  const eL = dragon.eyeWorld(-1), eR = dragon.eyeWorld(1);
  const out = new THREE.Vector3(hb.pos.x, 0, hb.pos.z).normalize();
  const side = new THREE.Vector3().subVectors(eL, hb.pos).dot(out) > new THREE.Vector3().subVectors(eR, hb.pos).dot(out) ? -1 : 1;
  A.eyeSide = side;
  A.eye = side < 0 ? eL : eR;
  const off = hb.x.clone().multiplyScalar(side * 0.8).addScaledVector(hb.z, 0.45).addScaledVector(UP, -0.26).normalize();
  A.cam2 = A.eye.clone().addScaledVector(off, 1.75);
  A.fwd2 = A.eye.clone().sub(A.cam2).normalize();
  const right2 = new THREE.Vector3().crossVectors(A.fwd2, UP).normalize();
  const up2 = new THREE.Vector3().crossVectors(right2, A.fwd2);
  A.focusEye = A.eye.clone().sub(A.cam2).dot(A.fwd2);
  {
    // 서리 낀 바위: 화면 왼쪽 아래 전경. 실제 표면까지 거리를 레이캐스트로 재서 초점을 맞춘다.
    const halfW = Math.tan(Math.atan(18 / 85)), halfH = halfW * 9 / 16;
    const dist = 1.0;
    const pc = A.cam2.clone().addScaledVector(A.fwd2, dist).addScaledVector(right2, -halfW * dist * 0.86);
    const gy = groundY(pc.x, pc.z);
    const topPt = A.cam2.clone().addScaledVector(A.fwd2, dist).addScaledVector(up2, -halfH * dist * 0.42);
    const hh = Math.max(0.12, (topPt.y - gy) / 0.95);
    env.frostRock.position.set(pc.x, gy - 0.04, pc.z);
    env.frostRock.scale.set(0.16, hh, 0.15);
    env.frostRock.rotation.set(0.05, 0.7, -0.05);
    env.frostRock.updateMatrixWorld(true);
    const rc = new THREE.Raycaster();
    const cam = new THREE.PerspectiveCamera(); cam.filmGauge = 36; cam.aspect = 16 / 9; cam.setFocalLength(85);
    cam.position.copy(A.cam2); cam.lookAt(A.eye); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    // 바위 윗머리(화면에서 가장 눈에 띄는 부분)를 여러 점 샘플해 평균 거리에 초점
    const hits = [];
    for (let nx = -1; nx <= -0.3; nx += 0.05) {
      for (let ny = 0; ny >= -1; ny -= 0.02) {
        rc.setFromCamera(new THREE.Vector2(nx, ny), cam);
        const hit = rc.intersectObject(env.frostRock, false)[0];
        if (hit) { hits.push(hit.point.clone()); break; } // 열마다 위 실루엣 바로 아래 첫 점
      }
    }
    A.rockPt = hits.length ? hits.reduce((s, p) => s.add(p), new THREE.Vector3()).multiplyScalar(1 / hits.length) : pc;
    A.focusRock = A.rockPt.clone().sub(A.cam2).dot(A.fwd2);
  }

  // 숏 3 — 고개를 든 머리, 해가 머리 뒤에
  dragon.update(10.8, 10.8);
  const hb3 = dragon.headBasis();
  A.head3 = hb3.pos.clone().addScaledVector(hb3.z, 1.2);
  const s3 = sunDirAt(10.6);
  A.cam3 = A.head3.clone().addScaledVector(s3, -27);
  A.fwd3 = A.head3.clone().addScaledVector(UP, -1.6).sub(A.cam3).normalize();
  A.right3 = new THREE.Vector3().crossVectors(A.fwd3, UP).normalize();
  A.focus3 = A.head3.clone().sub(A.cam3).dot(A.fwd3);

  // 숏 4 — 상체를 세우고 날개를 편 자세
  dragon.update(15.9, actionTime(15.9));
  A.chest4 = dragon.chest.clone();
  A.dir4 = rotFlat(-18);
  A.look4 = A.chest4.clone().addScaledVector(UP, 2.2);
}

function setLens(focal, near) {
  camera.aspect = 16 / 9;
  camera.near = near;
  camera.far = 20000;
  camera.setFocalLength(focal);
}
function lookFrom(pos, fwd, roll = 0) {
  camera.position.copy(pos);
  camera.up.copy(UP);
  camera.lookAt(pos.x + fwd.x, pos.y + fwd.y, pos.z + fwd.z);
  if (roll) camera.rotateZ(roll);
}
function yawPitch(baseFwd, yawDeg, pitchDeg) {
  const f = baseFwd.clone().setY(0).normalize();
  f.applyAxisAngle(UP, -yawDeg * DEG);
  const right = new THREE.Vector3().crossVectors(f, UP).normalize();
  return f.applyAxisAngle(right, pitchDeg * DEG).normalize();
}
const shotPose1 = (u) => {
  const pos = A.T1.clone().addScaledVector(A.dir1, -lerp(62, 53, u));
  pos.y = 3.4;
  return { pos, fwd: yawPitch(A.fwd1, 0, lerp(-3.2, -0.6, u)) };
};
const wob = (t, s) => Math.sin(t * 1.7 + s) * 0.55 + Math.sin(t * 3.1 + s * 2.3) * 0.3 + Math.sin(t * 5.3 + s * 4.1) * 0.15;

function setCamera(si, t) {
  const sh = SHOTS[si];
  const u = easeInOutSine((t - sh.t0) / (sh.t1 - sh.t0));
  let focus = 50;
  if (si === 0) {
    setLens(24, 0.3);
    const p = shotPose1(u);
    lookFrom(p.pos, p.fwd);
    focus = A.T1.clone().sub(p.pos).dot(p.fwd);
  } else if (si === 1) {
    setLens(85, 0.03);
    // 고정 + 아주 미세한 흔들림
    const f = A.fwd2.clone();
    const r = new THREE.Vector3().crossVectors(f, UP).normalize();
    const up = new THREE.Vector3().crossVectors(r, f);
    f.addScaledVector(r, wob(t, 1) * 0.0011).addScaledVector(up, wob(t, 4) * 0.0009).normalize();
    const pos = A.cam2.clone().addScaledVector(up, wob(t, 7) * 0.0006);
    lookFrom(pos, f, wob(t, 9) * 0.0008);
    // 랙 포커스: 서리 바위 → 눈 (디옵터 공간 보간)
    const k = easeInOutSine((t - 4.75) / 1.35);
    focus = 1 / lerp(1 / A.focusRock, 1 / A.focusEye, k);
  } else if (si === 2) {
    setLens(35, 0.3);
    const pos = A.cam3.clone().addScaledVector(A.right3, lerp(1.0, -1.0, u)); // 왼쪽으로 트럭
    lookFrom(pos, A.fwd3);
    focus = A.focus3;
  } else if (si === 3) {
    setLens(28, 0.3);
    const pos = A.chest4.clone().addScaledVector(A.dir4, -30);
    pos.y = lerp(A.chest4.y - 10.5, A.chest4.y + 0.8, u); // 크레인 업
    const fwd = A.look4.clone().sub(pos).normalize();
    lookFrom(pos, fwd);
    focus = A.chest4.clone().sub(pos).dot(fwd);
  } else {
    setLens(24, 0.3);
    const p = shotPose1(0);
    let roll = 0;
    if (t >= 18.5) {
      // 날갯짓 충격파: 짧고 감쇠하는 흔들림
      const k = Math.exp(-(t - 18.5) * 5.5) * smoothstep(18.5, 18.54, t);
      const w = (t - 18.5) * 2 * Math.PI;
      const right = new THREE.Vector3().crossVectors(p.fwd, UP).normalize();
      p.fwd.addScaledVector(UP, Math.sin(w * 9.0) * 0.011 * k).addScaledVector(right, Math.sin(w * 7.0 + 1) * 0.008 * k).normalize();
      p.pos.addScaledVector(UP, Math.sin(w * 11 + 2) * 0.12 * k);
      roll = Math.sin(w * 6 + 0.5) * 0.005 * k;
    }
    lookFrom(p.pos, p.fwd, roll);
    focus = A.T1.clone().sub(p.pos).dot(p.fwd);
  }
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  return focus;
}

// ---------------------------------------------------------------------------
const tmpC = new THREE.Color();
const sunDir = new THREE.Vector3();
const transTint = new THREE.Color().setRGB(1.0, 0.36, 0.15);
function applyState(t) {
  const a = actionTime(t);
  G.uTime.value = t;
  G.uTimeA.value = a;
  keyColor(ZEN, t, G.uZenith.value);
  keyColor(HOR, t, G.uHorizon.value);
  keyColor(GLOW, t, G.uGlow.value);
  keyColor(CSHADE, t, G.uCloudShade.value);
  G.uCloudLit.value.setRGB(1, 1, 1);
  sunDirAt(t, sunDir);
  G.uSunDir.value.copy(sunDir);
  // 키 라이트 색온도 약 2,500K → 4,500K
  const kel = 2500 + 2000 * easeInOutSine(t / DURATION);
  kelvinToColor(kel, G.uSunColor.value);
  const elevDeg = keyNum(ELEV, t);
  const vis = smoothstep(RIDGE - 0.5, RIDGE + 0.7, elevDeg);
  G.uSunVis.value = vis;
  G.uSunI.value = lerp(0.14, keyNum(SUN_I, t), vis);
  G.uFogDensity.value = keyNum(FOG, t);
  env.sky.material.uniforms.uSunDiskI.value = 45;
  env.sky.material.uniforms.uStarI.value = 1 - smoothstep(7, 9, t);

  dragon.update(t, a);
  const si = shotAt(t);
  env.frostRock.visible = si === 1; // 숏 2 전경 세트
  const focus = setCamera(si, t);
  env.update(t, a, camera);
  dragon.setSunView(camera);

  // 조명
  const target = si === 4 ? dragon.chest : (si === 1 ? A.eye : new THREE.Vector3(0, 2, 0));
  sun.color.copy(G.uSunColor.value);
  sun.intensity = G.uSunI.value;
  const st = si === 4 ? dragon.root.clone().setY(Math.max(dragon.root.y, 2)) : new THREE.Vector3(0, 2, 0);
  sun.target.position.copy(st);
  sun.position.copy(st).addScaledVector(sunDir, 150);
  sun.target.updateMatrixWorld();
  // 림: 카메라 반대편 뒤쪽 위에서
  const fwd = camera.getWorldDirection(new THREE.Vector3());
  keyColor(RIM_COL, t, rim.color);
  rim.intensity = keyNum(RIM_I, t) * (si === 1 ? 3.0 : 1.0);
  rim.target.position.copy(target);
  rim.position.copy(target).addScaledVector(fwd, 60).addScaledVector(UP, si === 1 ? 55 : 38);
  rim.target.updateMatrixWorld();
  // 보조광: 하늘 + 구름바다 반사
  hemi.color.copy(G.uZenith.value).lerp(G.uHorizon.value, 0.6);
  hemi.groundColor.copy(G.uCloudShade.value).multiplyScalar(0.9).add(tmpC.copy(G.uSunColor.value).multiplyScalar(0.12 * G.uSunI.value * 0.3));
  hemi.intensity = keyNum(HEMI_I, t) * (si === 1 ? 1.8 : 1.0);
  dragon.eyeMat.uniforms.uHemiSky.value.copy(hemi.color).multiplyScalar(hemi.intensity * 0.35);
  dragon.eyeMat.uniforms.uHemiGround.value.copy(hemi.groundColor).multiplyScalar(hemi.intensity * 0.35);
  dragon.shared.uTransCol.value.copy(G.uSunColor.value).multiply(transTint).multiplyScalar(G.uSunI.value * 0.42 + 0.04);

  // 후처리 파라미터
  const sh = SHOTS[si];
  const sp = camera.position.clone().addScaledVector(sunDir, 10000).project(camera);
  const sunFacing = smoothstep(0.1, 0.8, fwd.dot(sunDir));
  const inFront = sp.z < 1 ? 1 : 0;
  const sunUv = new THREE.Vector2(sp.x * 0.5 + 0.5, sp.y * 0.5 + 0.5);
  const onScreen = smoothstep(-0.08, 0.02, sunUv.x) * smoothstep(1.08, 0.98, sunUv.x) * smoothstep(-0.08, 0.02, sunUv.y) * smoothstep(1.08, 0.98, sunUv.y);
  return {
    t,
    exposure: keyNum(EXPOSURE, t),
    near: camera.near, far: camera.far,
    dof: { focus, focal: sh.focal, fstop: sh.fstop, cocScale: sh.cocScale },
    sunUv,
    god: keyNum(GOD, t) * sunFacing * inFront,
    godCol: G.uSunColor.value.clone(),
    godThresh: 0.55,
    flare: sh.flare * inFront * onScreen * sunFacing * (0.3 + 0.7 * vis),
    sunCol: G.uSunColor.value.clone(),
    bloom: 0.2,
    time: t,
    mixK: 0,
    shot: sh,
  };
}

// ---------------------------------------------------------------------------
let pB = null;
function cacheLoopStart() {
  pB = applyState(0);
  post.renderState(scene, cloudScene, camera, env.puffs.material, 'B', pB.exposure);
  post.bCached = true;
}

// 동적 해상도: 프레임이 꾸준히 느리면 내부 해상도를 단계적으로 낮춰 60fps 유지
const SCALES = [1, 0.85, 0.72, 0.62, 0.52];
let scaleIdx = params.has('scale') ? -1 : 0;
let manualScale = params.has('scale') ? clamp(parseFloat(params.get('scale')), 0.3, 1) : 1;
function resize() {
  const ww = window.innerWidth, wh = window.innerHeight;
  let w = ww, h = Math.round(ww * 9 / 16);
  if (h > wh) { h = wh; w = Math.round(wh * 16 / 9); }
  const s = scaleIdx < 0 ? manualScale : SCALES[scaleIdx];
  const pr = Math.min(window.devicePixelRatio || 1, 1920 / w, 2) * s;
  renderer.setPixelRatio(pr);
  renderer.setSize(w, h);
  const bw = Math.floor(w * pr), bh = Math.floor(h * pr);
  post.setSize(bw, bh);
  cacheLoopStart();
}
window.addEventListener('resize', resize);
resize();

const hud = document.getElementById('hud');
if (DEBUG) hud.style.display = 'block';
let t0 = null;
let frames = 0, fpsT = performance.now(), fps = 0;

function renderAt(t) {
  if (!post.bCached) cacheLoopStart();
  const p = applyState(t);
  post.renderState(scene, cloudScene, camera, env.puffs.material, 'A', p.exposure);
  if (t >= DURATION - 0.5) {
    // 마지막 0.5초: 숏 1의 구도·색으로 디졸브
    const k = easeInOutSine((t - (DURATION - 0.5)) / 0.5);
    p.mixK = k;
    p.dof.focus = lerp(p.dof.focus, pB.dof.focus, k);
    p.dof.fstop = lerp(p.dof.fstop, pB.dof.fstop, k);
    p.sunUv.lerp(pB.sunUv, k);
    p.god = lerp(p.god, pB.god, k);
    p.godCol.lerp(pB.godCol, k);
    p.flare = lerp(p.flare, pB.flare, k);
    p.sunCol.lerp(pB.sunCol, k);
  }
  post.finish(p);
  return p;
}

let lastNow = null, slowAcc = 0, slowN = 0, warm = 0;
function frame(now) {
  requestAnimationFrame(frame);
  if (t0 === null) t0 = now;
  const t = FIXED_T !== null ? FIXED_T : ((now - t0) / 1000) % DURATION;
  const p = renderAt(t);
  frames++;
  if (now - fpsT > 500) { fps = (frames * 1000) / (now - fpsT); frames = 0; fpsT = now; }
  if (lastNow !== null && scaleIdx >= 0 && !document.hidden) {
    const dt = now - lastNow;
    warm += dt;
    if (warm > 2500 && dt < 250) {
      slowAcc += dt; slowN++;
      if (slowN >= 90) {
        const avg = slowAcc / slowN;
        if (avg > 18.2 && scaleIdx < SCALES.length - 1) { scaleIdx++; resize(); warm = 1500; }
        slowAcc = 0; slowN = 0;
      }
    }
  }
  lastNow = now;
  if (DEBUG) hud.textContent = `숏 ${p.shot.n} · ${p.shot.name} · ${t.toFixed(2)}초 · ${p.shot.focal}mm f/${p.shot.fstop} · ${fps.toFixed(0)}fps · 해상도 ${post.w}×${post.h}`;
}
requestAnimationFrame(frame);

// 테스트용 훅
window.__dragonScene = { A, post, renderer, renderAt, SHOTS, getRes: () => [post.w, post.h], actionTime, getFps: () => fps, ridge: RIDGE, setFixed: (v) => { FIXED_T = v; } };
