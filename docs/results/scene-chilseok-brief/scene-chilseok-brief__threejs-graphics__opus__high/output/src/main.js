// 칠석 — 오작교의 밤 (20초 반복 three.js 장면)
//
// 디버그 URL 파라미터
//   ?t=12.5      해당 시각에 고정 (결정론적 스틸)
//   ?debug=1     시간/FPS 표시
//   ?post=0      블룸·그레이드 없이 기본 렌더 (no-post baseline)
//   ?view=clay   회색 점토 머티리얼 (형태 점검), ?view=glow 새 발광 필드만
//   ?seed=7077   배치 난수 시드
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mulberry32, clamp, lerp, smoothstep, pulse, trapezoid, hermiteKeys, GLSL_NOISE } from './util.js';
import {
  makeSkyDome, makeSkyStars, makeBrightStar, makeMoon, makeRiver, makeRiverHaze, makeCloudBanks, makeEnvScene,
  MOON_DIR, ALTAIR_DIR, VEGA_DIR,
} from './heavens.js';
import { makeFlock, makeBridgeCurve } from './birds.js';
import { makeGyeonu, makeJiknyeo, makeOx, updateRibbons } from './figures.js';

const Q = new URLSearchParams(location.search);

/* ======================================================= 지각 역할별 파라미터 */
const P = {
  duration: 20,
  seed: parseInt(Q.get('seed') || '7077', 10),
  timeline: {
    fadeIn: [0.0, 0.7],
    fadeOut: [19.3, 20.0],
    bridgeDone: 8.35, // 양쪽에서 놓아 온 다리가 가운데서 이어지는 순간
    gyeonuWalk: [8.7, 15.35],
    jiknyeoWalk: [8.85, 15.45],
    meet: 16.0, // 두 손이 닿는 순간
  },
  bridge: { halfSpan: 6.5, endY: 0.9, rise: 2.0, rows: 4, rowSpacing: 0.44, step: 0.32, backHeight: 0.085, arriveStart: 1.6, arriveEnd: 8.15 },
  birds: { escorts: 110, size: 1.7, sheen: 0.35, rim: 0x101a40, glow: 0x6f8cff, deckGlow: 0.05 },
  river: { count: 72000, length: 260, halfWidth: 7.6, flow: 0.55, gain: 0.85, hazeGain: 0.5 },
  sky: { stars: 6500, starGain: 1.0, zenith: 0x010207, horizon: 0x0a1233, riverGlow: 0x5a70d8 },
  moon: { size: 15, intensity: 2.6, halo: 0.16 },
  clouds: { perSide: 120, top: 0x12122e, under: 0x4a4790, rim: 0x3a4690, warm: 0x8a5a3a },
  fog: { color: 0x070b20, density: 0.011 },
  light: { moon: 1.25, fill: 0.6, hemi: 0.9, meet: 0.55 },
  bloom: { strength: 0.72, radius: 0.55, threshold: 0.9 },
  grade: { exposure: 1.05, vignette: 0.42, grain: 0.028, paper: 0.045 },
  figures: {
    gyeonu: { skin: 0xd9b08c, jeogori: 0xe9e2d2, baji: 0xdcd4c0, vest: 0x40609a, belt: 0x7a4a2e, hair: 0x120e12, sandal: 0xb59a68 },
    jiknyeo: { skin: 0xe6c3a2, jeogori: 0xa9cf6e, chima: 0xc4243c, goreum: 0x8e1d4c, hair: 0x100c12, binyeo: 0xd8b25a, ribbon: 0xf1e6ff, ribbonGlow: 0x5a4c9a },
    ox: { hide: 0xa4692f },
  },
};

const VIEW = Q.get('view') || 'final';
const USE_POST = Q.get('post') !== '0';
const FREEZE = Q.has('t') ? parseFloat(Q.get('t')) : null;
const DEBUG = Q.get('debug') === '1';

/* ======================================================= 렌더러와 무대 */
const stage = document.getElementById('stage');
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = P.grade.exposure;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(P.fog.color, P.fog.density);
const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.05, 1200);

// 은하수 빛을 담은 환경맵 → 까마귀 깃의 윤기
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(makeEnvScene(P), 0.04).texture;

/* ======================================================= 하늘 (카메라 기준) */
const skyGroup = new THREE.Group();
scene.add(skyGroup);
const dome = makeSkyDome(P);
const stars = makeSkyStars(P);
const moon = makeMoon(P);
const altair = makeBrightStar(ALTAIR_DIR, 0xdfe8ff, 14);
const vega = makeBrightStar(VEGA_DIR, 0xcfe0ff, 15);
skyGroup.add(dome, stars, moon, altair, vega);

/* ======================================================= 은하수 강과 구름 둑 */
const river = makeRiver(P);
const haze = makeRiverHaze(P);
scene.add(river, haze);
const curve = makeBridgeCurve(P);
const clouds = makeCloudBanks(P, curve.L);
scene.add(clouds);

/* ======================================================= 빛 */
const hemi = new THREE.HemisphereLight(0x1a2552, 0x7d90ea, P.light.hemi); // 위: 밤하늘, 아래: 은하수
scene.add(hemi);
const moonLight = new THREE.DirectionalLight(0xc9d4ff, P.light.moon);
moonLight.position.copy(MOON_DIR).multiplyScalar(30);
scene.add(moonLight);
const fill = new THREE.DirectionalLight(0x8d9ad0, P.light.fill); // 카메라 쪽에서 오는 부드러운 별빛
fill.position.set(-20, 12, 6);
scene.add(fill);
const meetLight = new THREE.PointLight(0xffc98c, 0, 0, 2);
meetLight.position.set(-0.9, 3.45, 0);
scene.add(meetLight);

/* ======================================================= 새 무리와 인물 */
const flock = makeFlock(P, curve);
scene.add(flock.mesh);

const G = makeGyeonu(P);
const J = makeJiknyeo(P);
scene.add(G.root, J.root);
const ox = makeOx(P);
ox.root.position.set(-1.25, 0.86, -8.55);
ox.root.rotation.y = 0.75;
ox.root.scale.setScalar(1.0);
scene.add(ox.root);

/* ======================================================= 반짝임: 떠도는 별가루, 만남의 빛, 칠석비 */
function makeSparkSystem(N, seed, init, vertexBody, gain) {
  const rng = mulberry32(seed);
  const a = new Float32Array(N * 4), b = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) init(rng, a, b, i);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  geo.setAttribute('aA', new THREE.BufferAttribute(a, 4));
  geo.setAttribute('aB', new THREE.BufferAttribute(b, 4));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uScale: { value: 800 }, uGain: { value: gain }, uMeet: { value: P.timeline.meet } },
    vertexShader: /* glsl */ `
      attribute vec4 aA; attribute vec4 aB;
      uniform float uTime, uScale, uGain, uMeet;
      varying vec3 vC; varying float vStreak;
      void main(){
        vec3 p; float I; vec3 col; float size; float streak = 0.0;
        ${vertexBody}
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        float d = max(-mv.z, 0.05);
        float s = size * uScale / d;
        float sc = clamp(s, 1.5, 14.0);
        float energy = s < 1.5 ? s * s / 2.25 : 1.0;
        vC = col * I * energy * uGain * smoothstep(0.2, 0.8, d);
        vStreak = streak;
        gl_PointSize = sc;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vC; varying float vStreak;
      void main(){
        vec2 c = gl_PointCoord - .5;
        c.x *= mix(1.0, 3.5, vStreak);
        c.y *= mix(1.0, 0.45, vStreak);
        float a = exp(-dot(c, c) * 16.0);
        gl_FragColor = vec4(vC * a, 1.);
      }`,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  return pts;
}

// 떠도는 별가루 (항상)
const motes = makeSparkSystem(380, P.seed ^ 0x3311, (r, a, b, i) => {
  a.set([(r() - 0.5) * 26, 0.6 + r() * 8, (r() - 0.5) * 22, r() * 6.283], i * 4);
  b.set([0.2 + r() * 0.5, r(), 0.006 + r() * 0.01, r()], i * 4);
}, /* glsl */ `
  p = aA.xyz + vec3(sin(uTime * aB.x + aA.w) * 0.6, sin(uTime * aB.x * 0.7 + aA.w * 2.0) * 0.35 + uTime * 0.03, cos(uTime * aB.x * 0.8 + aA.w) * 0.6);
  I = (0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * (1.5 + aB.y * 2.5) + aA.w * 9.0), 4.0)) * (0.4 + aB.w);
  col = mix(vec3(0.75, 0.82, 1.0), vec3(1.0, 0.86, 0.6), aB.y);
  size = aB.z;
`, 1.1);

// 만남의 빛: 맞잡은 손에서 피어오르는 금빛 + 터지는 빛
const blossom = makeSparkSystem(520, P.seed ^ 0x77aa, (r, a, b, i) => {
  const burst = i < 140 ? 1 : 0;
  a.set([r() * 6.283, burst ? 0.05 * r() : 0.3 + r() * 3.6, 0.25 + r() * 0.6, burst], i * 4);
  b.set([r(), r(), 0.012 + r() * 0.02, r() < 0.5 ? -1 : 1], i * 4);
}, /* glsl */ `
  float tb = uMeet + aA.y;
  float age = uTime - tb;
  float life = aA.w > 0.5 ? 1.8 : 2.6;
  float alive = step(0.0, age) * (1.0 - smoothstep(life * 0.55, life, age));
  vec3 origin = vec3(0.0, 3.52, aB.w * 0.0);
  if (aA.w > 0.5) {
    // 터짐: 구면으로 퍼지며 감속
    float th = aA.x, ph = acos(2.0 * aB.x - 1.0);
    vec3 dir = vec3(sin(ph) * cos(th), cos(ph) * 0.7 + 0.25, sin(ph) * sin(th));
    float rr = (1.0 - exp(-age * 2.4)) * aA.z * 2.2;
    p = origin + dir * rr + vec3(0.0, -0.05 * age * age, 0.0);
  } else {
    // 피어오름: 나선을 그리며 위로
    float rad = 0.12 + age * 0.22 * aA.z;
    p = origin + vec3(cos(aA.x + age * 1.6) * rad * 1.3, age * (0.32 + aA.z * 0.4), sin(aA.x + age * 1.6) * rad);
  }
  I = alive * smoothstep(0.0, 0.15, age) * (1.4 + 1.2 * aB.y) * (0.75 + 0.25 * sin(uTime * 13.0 + aA.x * 20.0));
  col = mix(vec3(1.0, 0.78, 0.45), vec3(1.0, 0.95, 0.85), aB.y);
  size = aB.z;
`, 1.0);

// 칠석비: 견우와 직녀의 기쁨의 눈물이 은빛 빗방울로
const tears = makeSparkSystem(420, P.seed ^ 0x5ea5, (r, a, b, i) => {
  a.set([(r() - 0.5) * 18, 2.0 + r() * 9.0, (r() - 0.5) * 16, r()], i * 4);
  b.set([3.2 + r() * 1.6, r(), 0.012 + r() * 0.012, r()], i * 4);
}, /* glsl */ `
  float start = uMeet + 0.6 + aA.w * 1.4;
  float age = uTime - start;
  float H = 9.5;
  float fall = mod(max(age, 0.0) * aB.x + aA.y, H);
  p = vec3(aA.x, 11.0 - fall, aA.z);
  I = step(0.0, age) * smoothstep(0.0, 0.6, age) * smoothstep(0.0, 0.8, fall) * smoothstep(H, H - 1.5, fall) * (0.5 + 0.9 * aB.y);
  col = vec3(0.72, 0.82, 1.0);
  size = aB.z;
  streak = 1.0;
`, 0.9);
scene.add(motes, blossom, tears);
const sparkSystems = [motes, blossom, tears];

/* ======================================================= 카메라 연출
   하나의 끊김 없는 크레인 쇼트: 높은 하늘의 전경 → 새들이 다리를 잇는 강가 → 걸어가는 견우를 따라
   → 다리 한가운데 두 사람의 옆모습 → 하늘로 물러나며 마무리 */
const CAM = [
  { t: 0.0, p: [-34, 15, -15], q: [0, 1.6, -1.2], f: [40] },
  { t: 4.5, p: [-24, 8.6, -11.5], q: [0, 2.1, -1.8], f: [38] },
  { t: 8.4, p: [-13.0, 5.4, -6.2], q: [0, 2.2, -3.0], f: [36] },
  { t: 12.0, p: [-8.6, 5.0, -4.6], q: [0, 2.8, -1.6], f: [35] },
  { t: 15.2, p: [-6.0, 4.55, 0.45], q: [0, 3.35, 0], f: [33] },
  { t: 17.3, p: [-3.95, 4.05, 0.25], q: [0, 3.45, 0], f: [32] },
  { t: 20.0, p: [-7.8, 6.8, 3.0], q: [0, 3.8, 0], f: [38] },
];
const camPos = new THREE.Vector3(), camTgt = new THREE.Vector3(), camFov = new THREE.Vector3();
function updateCamera(t) {
  hermiteKeys(CAM, t, 'p', camPos);
  hermiteKeys(CAM, t, 'q', camTgt);
  const fovV = { fromArray: (a) => { camFov.x = a[0]; return camFov; } };
  hermiteKeys(CAM, t, 'f', fovV);
  camera.position.copy(camPos);
  camera.lookAt(camTgt);
  if (camera.fov !== camFov.x) {
    camera.fov = camFov.x;
    camera.updateProjectionMatrix();
  }
}

/* ======================================================= 인물 연기 */
const footY = (z) => curve.deckTop(z);

function poseWalker(F, t, dir, z0, z1, walkT, approach, meetT, isJ) {
  const w = trapezoid(t, walkT[0], walkT[1], 0.7);
  let z = lerp(z0, z1, w.s);
  const dist = Math.abs(z1 - z0) * w.s;
  const speedN = w.v * (walkT[1] - walkT[0] - 0.7); // 0..1
  // 만난 뒤 한 걸음 더 다가선다
  const ap = smoothstep(approach[0], approach[1], t);
  z += dir * ap * approach[2];
  const stride = isJ ? 0.5 : 0.62;
  const phase = ((dist + ap * approach[2]) / stride) * Math.PI * 2;
  const walkAmp = clamp(speedN, 0, 1) + 0.6 * ap * (1 - ap) * 4 * 0.25;
  F.root.position.set(0, footY(z) + 0.012 * (1 - Math.cos(2 * phase)) * walkAmp, z);
  F.root.rotation.y = dir > 0 ? 0 : Math.PI;

  // 팔: 걸을 때 흔들고, 만남 직전 앞으로 뻗어 맞잡는다
  const half = Math.abs(z) - 0.005;
  const reachA = Math.asin(clamp(half / F.armLen, 0.05, 0.98));
  const reach = smoothstep(meetT - 1.1, meetT, t);
  F.arms.forEach((arm, k) => {
    const sg = k === 0 ? 1 : -1;
    const swing = 0.38 * Math.sin(phase + (k === 0 ? 0 : Math.PI)) * walkAmp;
    const idle = isJ ? -0.22 : -0.06;
    const base = lerp(idle + swing, -reachA, reach);
    arm.rotation.x = base;
    arm.rotation.z = sg * lerp(isJ ? 0.18 : 0.1, 0.06, reach);
    arm.userData.elbow.rotation.x = lerp(isJ ? -0.55 : -0.18 - 0.2 * walkAmp, -0.12, reach);
  });
  if (isJ) {
    // 대기 중에는 두 손을 모아 기다린다
    const wait = 1 - smoothstep(walkT[0] - 0.4, walkT[0] + 0.3, t);
    F.arms.forEach((arm, k) => {
      const sg = k === 0 ? 1 : -1;
      arm.rotation.x = lerp(arm.rotation.x, -0.45, wait);
      arm.rotation.z = lerp(arm.rotation.z, -sg * 0.28, wait);
      arm.userData.elbow.rotation.x = lerp(arm.userData.elbow.rotation.x, -0.9, wait);
    });
  }
  // 다리 (견우)
  if (F.legs) {
    F.legs.forEach((hip, k) => {
      const ph = phase + (k === 0 ? 0 : Math.PI);
      hip.rotation.x = -0.42 * Math.sin(ph) * walkAmp;
      hip.userData.knee.rotation.x = 0.7 * Math.max(0, Math.sin(ph + 1.25)) * walkAmp;
    });
  }
  // 치마 자락 (직녀)
  if (F.skirt) {
    F.skirt.rotation.x = 0.07 * walkAmp + 0.025 * Math.sin(2 * phase) * walkAmp;
    F.skirt.rotation.z = 0.025 * Math.sin(phase) * walkAmp;
  }
  // 상체: 걸을 때 살짝 앞으로, 만난 뒤 서로에게 기댄다
  const lean = 0.05 * walkAmp + 0.09 * smoothstep(meetT + 0.4, meetT + 2.2, t);
  F.upperBody.rotation.x = lean;
  F.upperBody.rotation.z = 0.02 * Math.sin(phase) * walkAmp;
  // 고개: 기다릴 때 하늘(다리)을 올려다보고, 만나서는 서로를 본다
  const lookUp = (1 - smoothstep(walkT[0] - 1.5, walkT[0], t)) * (0.25 + 0.05 * Math.sin(t * 0.7));
  const lookAt = smoothstep(meetT - 0.5, meetT + 0.8, t);
  F.head.rotation.x = -lookUp + (isJ ? -0.18 : 0.12) * lookAt;
  F.head.rotation.z = (isJ ? 0.12 : -0.06) * lookAt;
  return { speedN, z };
}

function updateFigures(t) {
  const T = P.timeline;
  poseWalker(G, t, 1, -7.6, -0.31, T.gyeonuWalk, [T.meet + 0.4, T.meet + 1.9, 0.105], T.meet, false);
  const jr = poseWalker(J, t, -1, 7.6, 0.29, T.jiknyeoWalk, [T.meet + 0.4, T.meet + 1.9, 0.095], T.meet, true);
  const lift = smoothstep(T.meet - 0.3, T.meet + 1.5, t);
  updateRibbons(J, t, clamp(jr.speedN, 0, 1), lift);
  // 소: 꼬리와 고개만 느긋하게
  ox.tail.rotation.z = 0.25 * Math.sin(t * 1.7);
  ox.head.rotation.x = 0.35 + 0.06 * Math.sin(t * 0.6);
  ox.head.rotation.y = 0.15 * Math.sin(t * 0.33);
}

/* ======================================================= 후처리 */
let composer = null, bloomPass = null, gradePass = null;
const GradeShader = {
  uniforms: {
    tDiffuse: { value: null }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) },
    uVig: { value: P.grade.vignette }, uGrain: { value: P.grade.grain }, uPaper: { value: P.grade.paper },
  },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uTime, uVig, uGrain, uPaper; uniform vec2 uRes; varying vec2 vUv;
    ${GLSL_NOISE}
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
      // 어둠은 쪽빛으로, 밝음은 한지빛으로 (장면 기준 선형값에서)
      c *= mix(vec3(0.9, 0.95, 1.1), vec3(1.06, 1.0, 0.9), smoothstep(0.02, 1.2, lum));
      vec2 q = vUv - .5; q.x *= uRes.x / uRes.y;
      c *= 1.0 - uVig * smoothstep(0.3, 1.05, length(q) * 1.15);
      // 한지 결: 화면에 고정된 정적 섬유 무늬 (시간에 따라 흔들리지 않음)
      vec2 pu = vUv * vec2(uRes.x / uRes.y, 1.0);
      float fiber = fbm(pu * vec2(90.0, 260.0)) * 0.6 + fbm(pu * vec2(300.0, 60.0)) * 0.4;
      c *= 1.0 + uPaper * (fiber - 0.5);
      // 필름 입자: 24fps 로 갱신
      float fr = floor(uTime * 24.0);
      float g = hash12(vUv * uRes + fr * 17.31) - 0.5;
      c += uGrain * g * (lum * 0.8 + 0.01);
      gl_FragColor = vec4(max(c, 0.0), 1.0);
    }`,
};
if (USE_POST) {
  const rt = new THREE.WebGLRenderTarget(16, 9, { type: THREE.HalfFloatType, samples: 4 });
  composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  bloomPass = new UnrealBloomPass(new THREE.Vector2(16, 9), P.bloom.strength, P.bloom.radius, P.bloom.threshold);
  composer.addPass(bloomPass);
  gradePass = new ShaderPass(GradeShader);
  composer.addPass(gradePass);
  composer.addPass(new OutputPass());
}

/* ======================================================= 점검 모드 */
if (VIEW === 'clay') {
  const clay = new THREE.MeshStandardMaterial({ color: 0x9a9a9a, roughness: 0.9 });
  scene.overrideMaterial = clay;
  river.visible = haze.visible = false;
  sparkSystems.forEach((s) => (s.visible = false));
  skyGroup.visible = false;
  scene.background = new THREE.Color(0x30343c);
  hemi.intensity = 1.5;
}
if (VIEW === 'glow') {
  flock.mesh.material.color = new THREE.Color(0, 0, 0);
  [G.root, J.root, ox.root, clouds].forEach((o) => (o.visible = false));
}

/* ======================================================= 크기 맞춤 (16:9 레터박스) */
let W = 16, H = 9;
function resize() {
  const vw = window.innerWidth, vh = window.innerHeight;
  W = Math.floor(Math.min(vw, (vh * 16) / 9));
  H = Math.floor((W * 9) / 16);
  stage.style.width = W + 'px';
  stage.style.height = H + 'px';
  stage.style.fontSize = H / 100 + 'px';
  renderer.setSize(W, H, false);
  camera.aspect = 16 / 9;
  camera.updateProjectionMatrix();
  if (composer) {
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(W, H);
  }
}
window.addEventListener('resize', resize);
resize();

/* ======================================================= 자막·페이드 */
const elTitle = document.getElementById('title');
const elEnding = document.getElementById('ending');
const elFade = document.getElementById('fade');
const hud = document.getElementById('hud');
if (DEBUG) hud.style.display = 'block';

function updateOverlay(t) {
  const T = P.timeline;
  const fade = smoothstep(T.fadeIn[0], T.fadeIn[1], t) * (1 - smoothstep(T.fadeOut[0], T.fadeOut[1], t));
  elFade.style.opacity = (1 - fade).toFixed(3);
  const a = smoothstep(0.9, 2.4, t) * (1 - smoothstep(5.6, 6.9, t));
  elTitle.style.opacity = a.toFixed(3);
  elTitle.style.transform = `translateY(${((1 - smoothstep(0.9, 3.0, t)) * 1.2).toFixed(3)}em)`;
  const b = smoothstep(16.9, 18.1, t) * (1 - smoothstep(18.9, 19.5, t));
  elEnding.style.opacity = b.toFixed(3);
  elEnding.style.transform = `translateY(${((1 - smoothstep(16.9, 18.6, t)) * 1.0).toFixed(3)}em)`;
}

/* ======================================================= 프레임 */
function setTime(t) {
  const T = P.timeline;
  updateCamera(t);
  skyGroup.position.copy(camera.position);
  // 하늘의 빌보드는 카메라를 바라본다
  for (const o of [moon, altair, vega]) o.quaternion.copy(camera.quaternion);

  const pxScale = (renderer.getPixelRatio() * H) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
  river.material.uniforms.uTime.value = t;
  river.material.uniforms.uScale.value = pxScale;
  haze.material.uniforms.uTime.value = t;
  stars.material.uniforms.uTime.value = t;
  stars.material.uniforms.uPx.value = renderer.getPixelRatio();
  for (const s of sparkSystems) {
    s.material.uniforms.uTime.value = t;
    s.material.uniforms.uScale.value = pxScale;
  }
  for (const u of clouds.userData.uniforms) u.uTime.value = t;

  // 두 별: 다리가 이어지고 두 사람이 만날 때 밝아진다
  const starBoost = 1 + 0.35 * smoothstep(T.bridgeDone - 0.5, T.bridgeDone + 1, t) + 1.1 * smoothstep(T.meet - 0.3, T.meet + 1.2, t);
  altair.material.uniforms.uI.value = starBoost * (0.95 + 0.05 * Math.sin(t * 3.1));
  vega.material.uniforms.uI.value = starBoost * (0.95 + 0.05 * Math.sin(t * 2.7 + 1));

  meetLight.intensity = P.light.meet * (smoothstep(T.meet - 0.4, T.meet + 0.6, t) + 0.8 * pulse(t - T.meet - 0.15, 0.35)) * (0.92 + 0.08 * Math.sin(t * 5.0));

  updateFigures(t);
  flock.update(t, camera.position, T.meet);
  gradePass && (gradePass.uniforms.uTime.value = t, gradePass.uniforms.uRes.value.set(W, H));
  updateOverlay(t);
}

let t0 = null;
let frames = 0, fpsT = performance.now(), fps = 0;
function frame(now) {
  if (t0 === null) t0 = now;
  const t = FREEZE !== null ? FREEZE : ((now - t0) / 1000) % P.duration;
  setTime(t);
  if (composer) composer.render();
  else renderer.render(scene, camera);
  if (DEBUG) {
    frames++;
    if (now - fpsT > 500) { fps = (frames * 1000) / (now - fpsT); frames = 0; fpsT = now; }
    hud.textContent = `t=${t.toFixed(2)}s  fps=${fps.toFixed(0)}  birds=${flock.birds.length}  view=${VIEW}  post=${USE_POST}`;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__chilseok = { P, setTime, scene, camera };
