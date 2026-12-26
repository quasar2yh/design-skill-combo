// 「새벽의 비상」 — 20초 실시간 3D 숏 시퀀스
import * as THREE from 'three';
import { G } from './materials.js';
import { Dragon, GROUND_Y } from './dragon.js';
import { buildTerrain, ridgeElevationFrom, RIDGE_Z } from './terrain.js';
import { makeCloudNoise } from './noise3d.js';
import { Pipeline, SKY_GLSL } from './post.js';
import { DURATION, SHOTS, shotAt, stateAt, makeState, cameraAt, dragonState, worldTime, sunDirAt } from './timeline.js';
import { lerp, clamp } from './util.js';

// ---------------- URL 파라미터 (디버그/품질) ----------------
const Q = new URLSearchParams(location.search);
const FREEZE = Q.has('t') ? parseFloat(Q.get('t')) : null;           // ?t=6.8 특정 시각 고정
const DEBUG = { clouds: 2, depth: 3, coc: 4, rays: 5 }[Q.get('debug')] || 0;
const CLAY = Q.get('debug') === 'clay';
const NOPOST = Q.get('debug') === 'nopost';
const SEED = parseInt(Q.get('seed') || '1', 10);
// 품질 단계 (메커니즘 기반): 내부 해상도 배율, 구름 레이마치 해상도/스텝, MSAA
const TIERS = {
  low: { scale: 0.67, cloud: 0.5, steps: 56, msaa: 2 },
  med: { scale: 0.8, cloud: 0.75, steps: 96, msaa: 4 },
  high: { scale: 1.0, cloud: 1.0, steps: 128, msaa: 4 },
};
const TIER_ORDER = ['low', 'med', 'high'];
const AUTO_Q = !Q.has('q');                                             // ?q=low|med|high 로 고정, 없으면 자동
let tierName = TIERS[Q.get('q')] ? Q.get('q') : 'high';

// ---------------- 렌더러 ----------------
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: Q.has('capture') });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;   // 최종 셰이더에서 직접 sRGB 변환
renderer.toneMapping = THREE.NoToneMapping;               // 톤 매핑은 최종 패스에서 한 번만 (ACES Filmic)
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.autoClear = false;
let tier = TIERS[tierName];

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.2, 4000);
camera.filmGauge = 36; // 35mm 풀프레임 가로 36mm 기준 → 16:9 화면에서 수평 화각 = 2·atan(18/f)

// ---------------- 조명 ----------------
const sun = new THREE.DirectionalLight(0xffffff, 0);           // 키 라이트 = 해
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 140 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.035;
scene.add(sun, sun.target);
const rim = new THREE.DirectionalLight(0xffffff, 1);           // 림 라이트 (비늘·뿔 윤곽)
scene.add(rim, rim.target);
const bounce = new THREE.DirectionalLight(0xffffff, 0.3);      // 구름바다 반사 보조광 (아래에서 위로)
scene.add(bounce, bounce.target);
const hemi = new THREE.HemisphereLight(0x8888ff, 0x444466, 1); // 하늘/구름 환경광
scene.add(hemi);

// 정적 환경맵 (반사 형태만, 색은 매 프레임 uEnvTint 로) — 해 원반 제거한 하늘
{
  const envScene = new THREE.Scene();
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec3 vD; void main(){ vec3 d = normalize(vD);
      float up = smoothstep(-0.05, 0.6, d.y);
      float band = exp(-abs(d.y - 0.05) * 9.0) * (0.5 + 0.5 * max(0.0, -d.z));
      vec3 c = mix(vec3(0.55), vec3(0.8), up) + band * 0.9;
      c = mix(c, vec3(0.6), smoothstep(0.0, -0.2, d.y));
      gl_FragColor = vec4(c, 1.0); }`,
  });
  envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), m));
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(envScene, 0.02).texture;
  pm.dispose();
}

// ---------------- 월드 ----------------
const terrain = buildTerrain(scene, { seed: SEED });
const dragon = new Dragon();
scene.add(dragon.group);
const noiseTex = makeCloudNoise(64, 7 + SEED);
const pipeline = new Pipeline(renderer, noiseTex, { cloudScale: tier.cloud, msaa: tier.msaa });
if (CLAY) G.uClay.value = 1;
if (Q.get('debug') === 'around') G.uClay.value = 2;

// ---------------- 앵커 계산 (결정적) ----------------
const anchors = {};
anchors.ridgeElevOrigin = ridgeElevationFrom(new THREE.Vector3(0, 1, 0), terrain.ridgeHeight);
{
  // 능선 정점 (해 방위) — 구름 셰이더 해 가시성용
  let best = -1e9;
  for (let z = RIDGE_Z - 60; z < RIDGE_Z + 60; z += 2) best = Math.max(best, terrain.ridgeHeight(-Math.tan(7 * Math.PI / 180) * z, z));
  anchors.ridgeH = best;
}
function poseAt(tau) { const d = dragonState(tau); dragon.update(d.pose, tau, d.breath); dragon.setEye(d.eyeOpen); return d; }
{
  // 숏 2: 잠든 용의 바깥쪽 눈
  poseAt(5.5);
  const center = new THREE.Vector3(); for (let s = 0.35; s <= 1; s += 0.05) center.add(dragon.spinePoint(s)); center.multiplyScalar(1 / 14);
  let best = null;
  for (const e of dragon.eyes) {
    const w = e.group.getWorldPosition(new THREE.Vector3());
    const gz = new THREE.Vector3(0, 0, 1).applyQuaternion(e.group.getWorldQuaternion(new THREE.Quaternion()));
    const score = gz.y * 2 + w.clone().sub(center).setY(0).normalize().dot(gz.clone().setY(0).normalize());
    if (!best || score > best.score) best = { w, gz, score };
  }
  const eye = best.w, gz = best.gz;
  const hf = new THREE.Vector3(0, 0, 1).transformDirection(dragon.headMatrix);
  const dir = gz.clone().setY(0).normalize().multiplyScalar(0.85).addScaledVector(hf.clone().setY(0).normalize(), 0.45).normalize();
  const cam2 = eye.clone().addScaledVector(dir, 0.78); cam2.y = eye.y + 0.1;
  anchors.eye2 = eye.clone(); anchors.cam2 = cam2; anchors.eyeDist = cam2.distanceTo(eye) - 0.085; // 각막 앞면에 초점
  // 서리 바위: 카메라와 눈 사이 지면에 반쯤 묻힌 바위, 둥근 윗면이 화면 아래 1/3 을 가로지름
  const fwd = eye.clone().sub(cam2).normalize();
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
  const P = cam2.clone().addScaledVector(fwd, 0.4).addScaledVector(right, -0.06);
  const losY = cam2.y + fwd.y * 0.4;
  const topY = losY - 0.034;
  const rs = 0.24;
  const rock = terrain.frostRock;
  rock.geometry.computeBoundingBox();
  rock.scale.set(rs * 1.6, rs, rs * 0.9);
  rock.position.set(P.x, topY - rock.geometry.boundingBox.max.y * rs, P.z);
  rock.lookAt(cam2.x, rock.position.y, cam2.z);
  rock.updateMatrixWorld(true);
  // 초점 거리: 화면 하단 1/4 지점에서 바위까지 레이캐스트
  const tmpCam = new THREE.PerspectiveCamera(); tmpCam.filmGauge = 36; tmpCam.aspect = 16 / 9; tmpCam.setFocalLength(85);
  tmpCam.position.copy(cam2); tmpCam.lookAt(eye); tmpCam.updateMatrixWorld();
  const rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(0, -0.8), tmpCam);
  const hit = rc.intersectObject(rock, false)[0];
  anchors.rockDist = hit ? hit.distance : 0.45;
  if (Q.has('verbose')) console.log('rock hit', !!hit, anchors.rockDist, 'eyeDist', anchors.eyeDist, 'ridgeElev', anchors.ridgeElevOrigin);
}
{
  // 숏 3: 고개를 든 머리 뒤로 해가 오르도록 카메라를 해 반대편 아래에 둔다
  poseAt(10.6);
  const H = dragon.headPoint(0, 0.05, 0.2);
  const chest = dragon.chestPoint();
  const sd = sunDirAt(19.2);
  const D = 13.0;
  const cam3 = H.clone().addScaledVector(sd, -D);
  const tgt3 = H.clone().lerp(chest, 0.5);
  anchors.cam3 = cam3; anchors.tgt3 = tgt3; anchors.head3Dist = D;
  const f = tgt3.clone().sub(cam3).normalize();
  anchors.right3 = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize();
}

// ---------------- 크기 (16:9 레터박스) ----------------
function resize() {
  const ww = window.innerWidth, wh = window.innerHeight;
  let w = ww, h = Math.round(ww * 9 / 16);
  if (h > wh) { h = wh; w = Math.round(wh * 16 / 9); }
  canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  let rw = Math.round(w * dpr * tier.scale), rh = Math.round(rw * 9 / 16);
  if (rw > 1920 * tier.scale) { rw = Math.round(1920 * tier.scale); rh = Math.round(rw * 9 / 16); }
  if (Q.has('w')) { rw = parseInt(Q.get('w'), 10); rh = Math.round(rw * 9 / 16); }
  renderer.setPixelRatio(1);
  renderer.setSize(rw, rh, false);
  pipeline.setSize(rw, rh);
  camera.aspect = 16 / 9; camera.updateProjectionMatrix();
  loopFrameValid = false;
}
let loopFrameValid = false;
window.addEventListener('resize', resize);
resize();

// ---------------- 상태 적용 ----------------
const stA = makeState(), stB = makeState();
stA.ridgeH = stB.ridgeH = anchors.ridgeH; stA.ridgeZ = stB.ridgeZ = RIDGE_Z;
const _v = new THREE.Vector3(), _w = new THREE.Vector3();
const DEG = Math.PI / 180;

function applyState(st) {
  st.debug = DEBUG; st.noPost = NOPOST; st.quality.steps = tier.steps;
  const d = st.dragon;
  dragon.update(d.pose, st.tau, d.breath);
  dragon.setEye(d.eyeOpen);
  G.uPupil.value = d.pupil; G.uEyeGlow.value = d.eyeGlow; G.uEyeOpen.value = d.eyeOpen;
  // 카메라
  cameraAt(st.t, anchors, st.cam);
  camera.position.copy(st.cam.pos);
  camera.up.set(0, 1, 0);
  camera.lookAt(st.cam.target);
  camera.rotateY(st.cam.shakeYaw * DEG); camera.rotateX(st.cam.shakePitch * DEG); camera.rotateZ(st.cam.roll * DEG);
  if (Q.get('cam') === 'top') { camera.position.set(0.5, 16, 0.6); camera.up.set(0, 0, -1); camera.lookAt(0.5, 0, 0.5); st.cam.focal = 24; }
  if (Q.get('cam') && Q.get('cam').startsWith('o')) { const a = parseFloat(Q.get('cam').slice(1)) * DEG; camera.position.set(0.5 + Math.sin(a) * 7, 4.5, 0.5 + Math.cos(a) * 7); camera.up.set(0, 1, 0); camera.lookAt(0.5, 0.6, 0.5); st.cam.focal = 30; }
  if (Q.get('cam') === 'side') { camera.position.set(14, 3, 0.5); camera.up.set(0, 1, 0); camera.lookAt(0, 1.5, 0.5); st.cam.focal = 35; }
  camera.near = st.cam.shot === 2 ? 0.03 : 0.15;
  camera.setFocalLength(st.cam.focal);   // updateProjectionMatrix 포함
  camera.updateMatrixWorld();
  // 해 (키 라이트)
  const subj = dragon.chestPoint(_v);
  sun.target.position.copy(subj);
  sun.position.copy(subj).addScaledVector(st.sun.dir, 70);
  sun.color.copy(st.sun.color);
  sun.intensity = st.sun.intensity;
  // 림: 카메라에서 본 피사체 뒤쪽 위
  const rimDir = _w.copy(subj).sub(camera.position).setY(0).normalize().multiplyScalar(1).add(new THREE.Vector3(0, 0.55, 0)).normalize();
  rim.target.position.copy(subj); rim.position.copy(subj).addScaledVector(rimDir, 30);
  rim.color.copy(st.rim.color); rim.intensity = 1.6;
  // 구름바다 반사 보조광 (아래에서)
  bounce.target.position.copy(subj); bounce.position.copy(subj).add(new THREE.Vector3(0.2, -1, 0.1).multiplyScalar(30));
  bounce.color.copy(st.bounce); bounce.intensity = 1.0;
  hemi.color.copy(st.hemi.sky); hemi.groundColor.copy(st.hemi.ground); hemi.intensity = 1.25;
  // 셰이더 전역값 (뷰 공간)
  const vm = camera.matrixWorldInverse;
  G.uRimDirV.value.copy(rimDir).transformDirection(vm);
  G.uSunDirV.value.copy(st.sun.dir).transformDirection(vm);
  G.uSunRad.value.copy(st.sun.color).multiplyScalar(st.sun.intensity);
  G.uRimColor.value.copy(st.rim.color).multiplyScalar(0.6);
  G.uEnvTint.value.copy(st.envTint);
  G.uFrost.value = lerp(1.0, 0.3, clamp((st.t - 9) / 6, 0, 1));
  // 파이프라인 하늘 유니폼
  const S = pipeline.sky;
  S.uSunDir.value.copy(st.sun.dir); S.uZenith.value.copy(st.sky.zenith); S.uHorSun.value.copy(st.sky.horSun);
  S.uHorAnti.value.copy(st.sky.horAnti); S.uGlow.value.copy(st.sky.glow); S.uSunDisc.value.copy(st.sky.sunDisc);
  // 그림자 프러스텀은 용을 따라감
  sun.shadow.camera.updateProjectionMatrix();
}

// ---------------- HUD (선택, H 키 / ?hud) ----------------
const hud = document.getElementById('hud');
let hudOn = Q.has('hud');
hud.style.display = hudOn ? 'block' : 'none';
window.addEventListener('keydown', (e) => { if (e.key === 'h' || e.key === 'H') { hudOn = !hudOn; hud.style.display = hudOn ? 'block' : 'none'; } });
let fpsAcc = 0, fpsN = 0, fps = 0;

// ---------------- 루프 ----------------
let t0 = null;   // 첫 프레임(셰이더 컴파일 후)에서 0초 시작
let last = performance.now();
window.__scene = { stA, anchors, pipeline, renderer, camera, dragon };
function frame(now) {
  requestAnimationFrame(frame);
  const dt = (now - last) / 1000; last = now;
  fpsAcc += dt; fpsN++; if (fpsAcc > 0.5) { fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; }
  autoQuality(dt);
  const warm = t0 === null;   // 첫 프레임: t=0 으로 렌더(셰이더 컴파일) 후 시계 시작
  let t = FREEZE != null ? FREEZE : warm ? 0 : ((now - t0) / 1000) % DURATION;
  if (window.__forceT != null) t = window.__forceT;
  // 마지막 0.5초: 숏 1 첫 프레임(t=0)과 디졸브 → 20초=0초 이음새가 이어짐.
  // t=0 프레임은 결정적이므로 한 번 렌더해 캐시한다(디졸브 중 이중 렌더 비용 제거).
  if (!loopFrameValid) {
    stateAt(0, anchors, stB); applyState(stB);
    pipeline.render(scene, camera, stB, pipeline.rtOutB);
    loopFrameValid = true;
  }
  const mixW = t > 19.5 ? smoothMix((t - 19.5) / 0.5) : 0;
  stateAt(t, anchors, stA); applyState(stA);
  pipeline.render(scene, camera, stA, null, mixW > 0 ? pipeline.rtOutB.texture : null, mixW);
  if (warm) t0 = performance.now();
  if (hudOn) {
    const sh = shotAt(t);
    hud.textContent = `숏 ${sh.id} · ${sh.name}\n시간 ${t.toFixed(2)}초 / 월드 ${stA.tau.toFixed(2)}초\n렌즈 ${sh.focal}mm  f/${sh.fnum}  초점 ${stA.cam.focus.toFixed(2)}m\n해 고도 ${stA.sun.elev.toFixed(1)}°  ${Math.round(stA.sun.kelvin)}K\n${fps.toFixed(0)} fps · ${renderer.domElement.width}×${renderer.domElement.height} · 품질 ${tierName}`;
  }
}
// 자동 품질: 2초 평균 프레임 시간이 18.5ms 를 넘으면 한 단계 낮춤 (탭 비활성 등 큰 dt 는 무시)
let aqT = 0, aqN = 0, aqWarm = 0;
function autoQuality(dt) {
  if (!AUTO_Q || dt > 0.25) return;
  aqWarm += dt; if (aqWarm < 3) return;
  aqT += dt; aqN++;
  if (aqT > 2) {
    const ms = aqT / aqN * 1000;
    const i = TIER_ORDER.indexOf(tierName);
    if (ms > 18.5 && i > 0) { tierName = TIER_ORDER[i - 1]; tier = TIERS[tierName]; pipeline.cloudScale = tier.cloud; pipeline.msaa = tier.msaa; resize(); aqWarm = 0; }
    aqT = 0; aqN = 0;
  }
}
function smoothMix(x) { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }
requestAnimationFrame(frame);
