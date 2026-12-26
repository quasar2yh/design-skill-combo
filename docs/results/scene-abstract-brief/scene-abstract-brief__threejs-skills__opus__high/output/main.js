// 무음의 박동 — 20초 루프 추상 모션 그래픽 (three.js r188)
// 모든 움직임은 루프 시간 t(0~20초)의 순수 함수입니다. 같은 t에서는 언제나 같은 화면이 나오므로
// 20초가 지나면 처음 장면으로 정확히 되돌아갑니다.
//
// 가상의 곡: 120 BPM, 4/4박, 10마디(= 20초)
//   0~4초   인트로     : 심장 박동 같은 약한 킥, 코어에서 입자들이 터져 나옴
//   4~8초   빌드업     : 4비트 킥 + 2·4박 스네어 + 하이햇, 카메라가 옆으로 돌아 들어감
//   8~12초  드롭       : 섬광, 충격파 링, 빠른 360도 오빗
//   12~16초 브레이크   : 하프타임, 사각 프레임 터널 비행
//   16~20초 아웃트로   : 스네어 롤 라이저, 모든 것이 코어로 빨려 들어가며 처음으로 연결

import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// ───────────────────────────── 기본 상수 · 유틸 ─────────────────────────────
const LOOP = 20;
const BEAT = 0.5; // 120 BPM
const BAR = BEAT * 4;
const TAU = Math.PI * 2;
const ASPECT = 16 / 9;

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, f) => a + (b - a) * f;
const smoothstep = (e0, e1, x) => {
  const k = clamp((x - e0) / (e1 - e0), 0, 1);
  return k * k * (3 - 2 * k);
};
const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
const easeInOutCubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOutBack = (x) => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261227);

// 구간별 선형 키 (주기 LOOP)
function piecewise(keys, t) {
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i];
    const [t1, v1] = keys[i + 1];
    if (t >= t0 && t <= t1) return lerp(v0, v1, (t - t0) / (t1 - t0 || 1));
  }
  return keys[keys.length - 1][1];
}

// ───────────────────────────── 들리지 않는 악보 ─────────────────────────────
const kicks = [], snares = [], hats = [], waves = [], flashes = [];
const add = (arr, time, v) => arr.push({ t: time, v });

// 킥
for (let b = 0; b < 8; b += 2) add(kicks, b * BEAT, 0.55); // 인트로: 1초 간격 심장 박동
for (let b = 8; b < 16; b++) add(kicks, b * BEAT, 0.8); // 빌드업: 4 on the floor
for (let b = 16; b < 24; b++) add(kicks, b * BEAT, 1.0); // 드롭
add(kicks, 4 * BAR + 3.5 * BEAT, 0.7); // 당김음
add(kicks, 5 * BAR + 3.5 * BEAT, 0.7);
add(kicks, 12, 0.95); add(kicks, 12.75, 0.5); add(kicks, 14, 0.95); add(kicks, 14.75, 0.6); // 하프타임
for (let b = 32; b < 36; b++) add(kicks, b * BEAT, 0.75); // 아웃트로
kicks.sort((a, b) => a.t - b.t);

// 스네어 / 클랩
for (let bar = 2; bar < 6; bar++) {
  const v = bar < 4 ? 0.6 : 1.0;
  add(snares, bar * BAR + BEAT, v);
  add(snares, bar * BAR + 3 * BEAT, v);
}
add(snares, 13, 0.9); add(snares, 15, 0.9);
add(snares, 16.5, 0.7); add(snares, 17.5, 0.7);
for (let x = 18; x < 19 - 1e-6; x += 0.25) add(snares, x, 0.35 + (x - 18) * 0.25); // 롤 8분
for (let x = 19; x < 19.9; x += 0.125) add(snares, x, 0.6 + (x - 19) * 0.45); // 롤 16분

// 하이햇
for (let x = 2.25; x < 4; x += 0.5) add(hats, x, 0.3);
for (let x = 4.25; x < 12; x += 0.5) add(hats, x, 0.55);
for (let x = 8.125; x < 12; x += 0.25) add(hats, x, 0.25);
for (let x = 16; x < 18; x += 0.125) add(hats, x, x % 0.5 === 0 ? 0.2 : 0.4);
hats.sort((a, b) => a.t - b.t);

// 충격파 링을 만드는 사건
add(waves, 0, 0.9);
for (const k of kicks) if (k.t >= 8 && k.t < 16) add(waves, k.t, k.v);
for (const s of snares) if (s.t >= 4 && s.t < 18) add(waves, s.t, s.v * 0.8);
add(waves, 16, 0.8);
waves.sort((a, b) => a.t - b.t);

// 화면 섬광
add(flashes, 0, 0.55); add(flashes, 8, 1.0); add(flashes, 12, 0.3); add(flashes, 16, 0.25);

// 감쇠 엔벨로프 (루프 경계를 넘어 이어짐)
function ageOf(e, t) {
  let age = t - e.t;
  if (age < 0) age += LOOP;
  return age;
}
function env(arr, t, decay) {
  let m = 0;
  for (const e of arr) {
    const age = ageOf(e, t);
    if (age < 4) m = Math.max(m, e.v * Math.exp(-age * decay));
  }
  return m;
}
// 사건마다 0→1로 부드럽게 증가하는 누적 카운터 (계단식 회전용)
function stepCount(arr, t, dur, ease = easeInOutCubic) {
  let c = 0;
  for (const e of arr) {
    if (e.t <= t) c += ease(clamp((t - e.t) / dur, 0, 1));
  }
  return c;
}

// ───────────────────────────── 색 팔레트 (선형 RGB) ─────────────────────────────
const C = {
  cyan: [0.1, 0.75, 1.0],
  violet: [0.38, 0.2, 1.0],
  magenta: [1.0, 0.1, 0.45],
  amber: [1.0, 0.42, 0.06],
  blue: [0.12, 0.28, 1.0],
  mint: [0.15, 1.0, 0.65],
};
const paletteKeys = [
  [0, C.cyan, C.violet],
  [3.6, C.cyan, C.violet],
  [4.4, C.cyan, C.magenta],
  [7.9, C.cyan, C.magenta],
  [8.0, C.magenta, C.amber],
  [11.8, C.magenta, C.amber],
  [12.5, C.blue, C.amber],
  [15.5, C.blue, C.mint],
  [16.5, C.mint, C.magenta],
  [19.0, C.cyan, C.violet],
  [20, C.cyan, C.violet],
];
const colA = new THREE.Color(), colB = new THREE.Color();
function paletteAt(t) {
  for (let i = 0; i < paletteKeys.length - 1; i++) {
    const [t0, a0, b0] = paletteKeys[i];
    const [t1, a1, b1] = paletteKeys[i + 1];
    if (t >= t0 && t <= t1) {
      const f = smoothstep(0, 1, (t - t0) / (t1 - t0));
      colA.setRGB(lerp(a0[0], a1[0], f), lerp(a0[1], a1[1], f), lerp(a0[2], a1[2], f));
      colB.setRGB(lerp(b0[0], b1[0], f), lerp(b0[1], b1[1], f), lerp(b0[2], b1[2], f));
      return;
    }
  }
}

// ───────────────────────────── 렌더러 · 장면 ─────────────────────────────
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);

const BG = new THREE.Color(0x05060d);
const scene = new THREE.Scene();
scene.background = BG;
scene.fog = new THREE.FogExp2(BG, 0.028);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.2;

const camera = new THREE.PerspectiveCamera(40, ASPECT, 0.1, 200);

// 조명
const coreLight = new THREE.PointLight(0xffffff, 40, 0, 2);
scene.add(coreLight);
const orbitLights = [0, 1, 2].map(() => {
  const l = new THREE.PointLight(0xffffff, 60, 0, 2);
  scene.add(l);
  return l;
});
scene.add(new THREE.HemisphereLight(0x6070ff, 0x100510, 0.15));

// ───────────────────────────── 코어 ─────────────────────────────
const core = new THREE.Group();
scene.add(core);

const coreMat = new THREE.ShaderMaterial({
  uniforms: {
    uPhase: { value: 0 },
    uAmp: { value: 0.1 },
    uGlow: { value: 1 },
    uColA: { value: new THREE.Color() },
    uColB: { value: new THREE.Color() },
  },
  vertexShader: /* glsl */ `
    uniform float uPhase;
    uniform float uAmp;
    varying vec3 vN;
    varying vec3 vView;
    varying float vD;
    void main() {
      vec3 p = position;
      float d = sin(p.x * 3.5 + uPhase * 6.0) * sin(p.y * 4.0 + uPhase * 5.0) * sin(p.z * 3.0 - uPhase * 7.0);
      d += 0.5 * sin(p.y * 9.0 - uPhase * 12.0) * sin(p.x * 7.0 + uPhase * 9.0);
      vD = d;
      p += normal * d * uAmp;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      vN = normalize(normalMatrix * normal);
      vView = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 uColA;
    uniform vec3 uColB;
    uniform float uGlow;
    varying vec3 vN;
    varying vec3 vView;
    varying float vD;
    void main() {
      float f = pow(1.0 - abs(dot(normalize(vN), normalize(vView))), 2.2);
      vec3 col = mix(uColA * 0.2, uColB * 1.4, f);
      col += uColA * smoothstep(0.2, 1.0, vD) * 0.8;
      col += vec3(1.0) * pow(f, 6.0) * 0.8;
      gl_FragColor = vec4(col * uGlow, 1.0);
    }
  `,
});
const coreMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 24), coreMat);
coreMesh.frustumCulled = false;
core.add(coreMesh);

const shellMat = new THREE.LineBasicMaterial({
  color: 0xffffff, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false,
});
const shell = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.75, 1)), shellMat);
core.add(shell);

// 자이로스코프 링 3개: 킥·스네어·하이햇에 각각 반응
const gyro = new THREE.Group();
core.add(gyro);
const gyroRings = [
  { R: 2.2, tube: 0.035, base: new THREE.Euler(Math.PI / 2, 0, 0), axis: new THREE.Vector3(1, 0, 0) },
  { R: 2.65, tube: 0.025, base: new THREE.Euler(0.3, 0.6, 0), axis: new THREE.Vector3(0, 1, 0) },
  { R: 3.1, tube: 0.018, base: new THREE.Euler(-0.5, 0, 0.9), axis: new THREE.Vector3(1, 1, 0).normalize() },
].map((d) => {
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(d.R, d.tube, 12, 200), mat);
  gyro.add(mesh);
  return { ...d, mesh, mat, qBase: new THREE.Quaternion().setFromEuler(d.base) };
});

// ───────────────────────────── 떠다니는 도형 ─────────────────────────────
const dummy = new THREE.Object3D();
const tmpColor = new THREE.Color();
const tmpQ = new THREE.Quaternion();
const WHITE = new THREE.Color(1, 1, 1);

function makeOrbiters(count) {
  const arr = [];
  for (let i = 0; i < count; i++) {
    arr.push({
      r: lerp(4.2, 10.5, Math.pow(rand(), 0.8)),
      theta: rand() * TAU,
      elev: (rand() - 0.5) * 1.3,
      k: [1, -1, 2, 1, -1][Math.floor(rand() * 5)], // 루프당 정수 바퀴 → 이음매 없음
      bob: rand() * TAU,
      size: lerp(0.12, 0.42, Math.pow(rand(), 2)),
      axis: new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize(),
      spinK: Math.floor(rand() * 3) + 1,
      mix: rand(),
      group: Math.floor(rand() * 4),
    });
  }
  return arr;
}

const SOLID_N = 190;
const solidData = makeOrbiters(SOLID_N);
const solid = new THREE.InstancedMesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.7, roughness: 0.22 }),
  SOLID_N,
);
for (let i = 0; i < SOLID_N; i++) {
  const g = lerp(0.2, 0.6, rand());
  solid.setColorAt(i, tmpColor.setRGB(g, g, g * 1.08));
}
solid.frustumCulled = false;
scene.add(solid);

const GLOW_N = 70;
const glowData = makeOrbiters(GLOW_N);
const glow = new THREE.InstancedMesh(
  new THREE.OctahedronGeometry(0.75, 0),
  new THREE.MeshBasicMaterial({ color: 0xffffff }),
  GLOW_N,
);
for (let i = 0; i < GLOW_N; i++) glow.setColorAt(i, tmpColor.set(0xffffff));
glow.frustumCulled = false;
scene.add(glow);

// ───────────────────────────── 원형 이퀄라이저 바 ─────────────────────────────
const FLOOR_Y = -2.2;
const BAR_N = 128;
const BAR_R = 6.6;
const barGeo = new THREE.BoxGeometry(0.13, 1, 0.13);
barGeo.translate(0, 0.5, 0);
const bars = new THREE.InstancedMesh(barGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }), BAR_N);
const barData = [];
for (let i = 0; i < BAR_N; i++) {
  const ang = (i / BAR_N) * TAU;
  barData.push({
    ang,
    f: 0.5 - 0.5 * Math.cos(ang), // 정면(+z)이 저음, 뒤쪽이 고음
    k1: 3 + Math.floor(rand() * 10),
    k2: 11 + Math.floor(rand() * 14),
    p1: rand() * TAU,
    p2: rand() * TAU,
  });
  bars.setColorAt(i, tmpColor.set(0xffffff));
}
bars.frustumCulled = false;
scene.add(bars);

// ───────────────────────────── 바닥: 킥에 반응하는 파문 그리드 ─────────────────────────────
const RIPPLES = 8;
const floorMat = new THREE.ShaderMaterial({
  uniforms: {
    uAges: { value: new Array(RIPPLES).fill(100) },
    uVels: { value: new Array(RIPPLES).fill(0) },
    uColA: { value: new THREE.Color() },
    uColB: { value: new THREE.Color() },
    uBg: { value: BG.clone() },
    uEnergy: { value: 0 },
    uScroll: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec3 vWorld;
    void main() {
      vec4 w = modelMatrix * vec4(position, 1.0);
      vWorld = w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w;
    }
  `,
  fragmentShader: /* glsl */ `
    #define RIPPLES ${RIPPLES}
    uniform float uAges[RIPPLES];
    uniform float uVels[RIPPLES];
    uniform vec3 uColA;
    uniform vec3 uColB;
    uniform vec3 uBg;
    uniform float uEnergy;
    uniform float uScroll;
    varying vec3 vWorld;
    void main() {
      vec2 p = vWorld.xz;
      float d = length(p);
      vec2 gp = (p + vec2(0.0, uScroll)) * 0.5;
      vec2 g = abs(fract(gp - 0.5) - 0.5) / fwidth(gp);
      float line = 1.0 - min(min(g.x, g.y), 1.0);
      float ripple = 0.0;
      for (int i = 0; i < RIPPLES; i++) {
        float a = uAges[i];
        float r = a * 10.0;
        float w = 0.3 + a * 0.6;
        float x = (d - r) / w;
        ripple += uVels[i] * exp(-x * x) * exp(-a * 1.4);
      }
      float fade = exp(-d * 0.055);
      vec3 col = uBg;
      col += uColA * line * (0.05 + uEnergy * 0.05 + ripple * 1.6) * fade;
      col += uColB * ripple * 0.18 * fade;
      col += uColA * exp(-d * 0.45) * 0.25 * (0.3 + uEnergy);
      gl_FragColor = vec4(col, 1.0);
    }
  `,
});
const floor = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), floorMat);
floor.rotation.x = -Math.PI / 2;
floor.position.y = FLOOR_Y;
scene.add(floor);

// ───────────────────────────── 충격파 링 ─────────────────────────────
const WAVE_POOL = 12;
const waveGeo = new THREE.TorusGeometry(1, 0.012, 6, 160);
const wavePool = [];
for (let i = 0; i < WAVE_POOL; i++) {
  const mat = new THREE.MeshBasicMaterial({
    color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
  });
  const mesh = new THREE.Mesh(waveGeo, mat);
  mesh.visible = false;
  scene.add(mesh);
  wavePool.push(mesh);
}
// 사건마다 고정된 기울기
const waveTilt = waves.map((w, i) => {
  if (i === 0) return new THREE.Euler(Math.PI / 2, 0, 0);
  return new THREE.Euler(Math.PI / 2 + (rand() - 0.5) * 1.6, (rand() - 0.5) * 1.2, rand() * TAU);
});

// ───────────────────────────── 터널 프레임 ─────────────────────────────
const FRAME_N = 30;
const FRAME_GAP = 2.6;
const FRAME_SPAN = FRAME_N * FRAME_GAP;
const frameGeo = new THREE.TorusGeometry(3.0, 0.045, 4, 4);
frameGeo.rotateZ(Math.PI / 4);
const frames = new THREE.InstancedMesh(
  frameGeo,
  // 가산 혼합: 어두워진 프레임은 완전히 투명해져 카메라 앞을 가리지 않음
  new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }),
  FRAME_N,
);
for (let i = 0; i < FRAME_N; i++) frames.setColorAt(i, tmpColor.set(0xffffff));
frames.frustumCulled = false;
scene.add(frames);

// ───────────────────────────── 입자 ─────────────────────────────
const P_N = 3200;
const pPos = new Float32Array(P_N * 3);
const pSeed = new Float32Array(P_N);
for (let i = 0; i < P_N; i++) {
  const u = rand() * 2 - 1;
  const th = rand() * TAU;
  const r = lerp(9, 45, Math.pow(rand(), 0.7));
  const s = Math.sqrt(1 - u * u);
  pPos[i * 3] = Math.cos(th) * s * r;
  pPos[i * 3 + 1] = u * r * 0.7;
  pPos[i * 3 + 2] = Math.sin(th) * s * r;
  pSeed[i] = rand();
}
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
pGeo.setAttribute("aSeed", new THREE.BufferAttribute(pSeed, 1));
const pMat = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  uniforms: {
    uPhase: { value: 0 },
    uSpread: { value: 1 },
    uPulse: { value: 0 },
    uPx: { value: 1 },
    uColA: { value: new THREE.Color() },
    uColB: { value: new THREE.Color() },
  },
  vertexShader: /* glsl */ `
    attribute float aSeed;
    uniform float uPhase;
    uniform float uSpread;
    uniform float uPulse;
    uniform float uPx;
    varying float vB;
    varying float vSeed;
    void main() {
      vec3 p = position * uSpread;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      float tw = 0.5 + 0.5 * sin(6.2831853 * (uPhase * floor(2.0 + aSeed * 8.0)) + aSeed * 40.0);
      float hit = step(0.6, fract(aSeed * 13.7)) * uPulse;
      vB = 0.25 + tw * 0.6 + hit * 2.0;
      vSeed = aSeed;
      gl_PointSize = (1.0 + aSeed * 2.2) * (1.0 + hit * 0.8) * uPx * (60.0 / -mv.z);
      gl_Position = projectionMatrix * mv;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 uColA;
    uniform vec3 uColB;
    varying float vB;
    varying float vSeed;
    void main() {
      float d = length(gl_PointCoord - 0.5);
      float a = smoothstep(0.5, 0.0, d);
      vec3 col = mix(uColA, mix(uColB, vec3(1.0), 0.4), step(0.5, vSeed));
      gl_FragColor = vec4(col * vB * a, a);
    }
  `,
});
const particles = new THREE.Points(pGeo, pMat);
particles.frustumCulled = false;
scene.add(particles);

// ───────────────────────────── 후처리 ─────────────────────────────
const composer = new EffectComposer(
  renderer,
  new THREE.WebGLRenderTarget(16, 9, { type: THREE.HalfFloatType, samples: 4 }),
);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1600, 900), 0.5, 0.45, 0.5);
composer.addPass(bloom);

const finalPass = new ShaderPass({
  uniforms: {
    tDiffuse: { value: null },
    uAberr: { value: 0 },
    uFlash: { value: 0 },
    uSeed: { value: 0 },
    uVignette: { value: 0.75 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uAberr;
    uniform float uFlash;
    uniform float uSeed;
    uniform float uVignette;
    varying vec2 vUv;
    void main() {
      vec2 c = vUv - 0.5;
      c.x *= 1.7777778;
      float d = length(c);
      vec2 off = (vUv - 0.5) * uAberr * d;
      vec3 col;
      col.r = texture2D(tDiffuse, vUv + off).r;
      col.g = texture2D(tDiffuse, vUv).g;
      col.b = texture2D(tDiffuse, vUv - off).b;
      col *= 1.0 + uFlash * 2.0;
      col += uFlash * vec3(1.0, 0.96, 0.92) * (exp(-d * d * 6.0) * 0.9 + 0.04);
      col *= 1.0 - smoothstep(0.45, 1.1, d) * uVignette;
      float n = fract(sin(dot(vUv * (1.0 + uSeed), vec2(12.9898, 78.233))) * 43758.5453);
      col += (n - 0.5) * 0.012;
      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }
  `,
});
composer.addPass(finalPass);
composer.addPass(new OutputPass());

// ───────────────────────────── 16:9 맞춤 ─────────────────────────────
function fit() {
  const W = window.innerWidth, H = window.innerHeight;
  let w = W, h = Math.round(W / ASPECT);
  if (h > H) { h = H; w = Math.round(H * ASPECT); }
  renderer.setSize(w, h);
  composer.setSize(w, h);
  camera.aspect = ASPECT;
  camera.updateProjectionMatrix();
  pMat.uniforms.uPx.value = renderer.getPixelRatio() * (h / 900);
}
fit();
window.addEventListener("resize", fit);

// ───────────────────────────── 카메라 경로 (1초 간격 키, 주기적 Catmull-Rom) ─────────────────────────────
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const camPosKeys = [
  V(0, 1.0, 16), V(-1.2, 1.3, 15), V(-3, 1.8, 13.5), V(-5, 2.6, 11.5), // 0-3 인트로
  V(-7, 3.4, 9), V(-8.5, 3.0, 5), V(-7.5, 2.0, 1.5), V(-4, 1.0, 4.6), // 4-7 빌드업
  V(0, 0.4, 5.6), V(6.2, 1.6, 2.2), V(0.5, 3.2, -7.2), V(-7, 1.8, 0.5), // 8-11 드롭 오빗
  V(0, 0.15, 10.5), V(0.3, 0.0, 9.0), V(-0.3, -0.2, 7.6), V(0.2, 0.2, 6.4), // 12-15 터널
  V(0.9, 0.7, 5.8), V(3, 1.5, 7.8), V(4, 2.2, 10.5), V(2.5, 1.6, 13.8), // 16-19 아웃트로
];
const camTgtKeys = [
  V(0, 0, 0), V(0, 0, 0), V(0, 0.1, 0), V(0, 0.2, 0),
  V(0, 0.3, 0), V(0, 0, 0), V(0, -0.2, 0), V(0, 0, 0),
  V(0, 0.2, 0), V(0, 0, 0), V(0, -0.3, 0), V(0, 0, 0),
  V(0, 0, -4), V(0, 0, -6), V(0, 0, -6), V(0, 0, -4),
  V(0, 0.2, 0), V(0, 0.3, 0), V(0, 0.2, 0), V(0, 0, 0),
];
function catmullPeriodic(keys, t, out) {
  const n = keys.length;
  const u = (t / LOOP) * n;
  const i = Math.floor(u);
  const f = u - i;
  const p0 = keys[(i - 1 + n) % n], p1 = keys[i % n], p2 = keys[(i + 1) % n], p3 = keys[(i + 2) % n];
  const f2 = f * f, f3 = f2 * f;
  for (const c of ["x", "y", "z"]) {
    out[c] = 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * f + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * f2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * f3);
  }
  return out;
}
const camPos = new THREE.Vector3(), camTgt = new THREE.Vector3();

// ───────────────────────────── 시간 ─────────────────────────────
const params = new URLSearchParams(location.search);
const startOffset = parseFloat(params.get("t") || "0") || 0;
const freeze = params.has("freeze");
const timer = new THREE.Timer();
timer.connect(document);

const energyKeys = [[0, 0.25], [3.9, 0.4], [4, 0.5], [7.9, 0.75], [8, 1], [11.8, 1], [12.3, 0.5], [15.9, 0.55], [16, 0.65], [19.9, 0.95], [20, 0.25]];

// ───────────────────────────── 프레임 갱신 ─────────────────────────────
function update(t) {
  const phase = t / LOOP;
  paletteAt(t);
  catmullPeriodic(camPosKeys, t, camPos);

  const kick = env(kicks, t, 7);
  const kickLong = env(kicks, t, 3);
  const snare = env(snares, t, 9);
  const hat = env(hats, t, 22);
  const flash = env(flashes, t, 5);
  const energy = piecewise(energyKeys, t);
  const drop = smoothstep(7.95, 8.05, t) * (1 - smoothstep(11.7, 12.3, t));
  const tunnel = smoothstep(11.3, 12.3, t) * (1 - smoothstep(15.5, 16.8, t));
  const riser = smoothstep(16, 19.95, t);
  // 빅뱅(0~3초) → 붕괴(18.8~19.95초): 루프의 시작과 끝이 같은 상태(모두 코어 안)
  const spread = easeOutCubic(smoothstep(0, 3.2, t)) * (1 - smoothstep(18.6, 19.95, t) ** 1.5);

  // ── 코어
  const coreScale = (1 + kick * 0.16 + snare * 0.05) * lerp(1, 0.5, tunnel) * (1 + riser * 0.25);
  core.scale.setScalar(coreScale);
  core.position.y = Math.sin(TAU * phase * 2) * 0.12;
  coreMat.uniforms.uPhase.value = phase * TAU;
  coreMat.uniforms.uAmp.value = 0.05 + kick * 0.16 + riser * 0.12;
  coreMat.uniforms.uGlow.value = 0.7 + kick * 0.35 + riser * 0.6 + flash * 0.5;
  coreMat.uniforms.uColA.value.copy(colA);
  coreMat.uniforms.uColB.value.copy(colB);

  shell.rotation.set(phase * TAU * -1, phase * TAU * 2, 0);
  shell.scale.setScalar(1 + kickLong * 0.08 + hat * 0.04);
  shellMat.color.copy(colB).lerp(WHITE, 0.35);
  shellMat.opacity = 0.25 + hat * 0.6 + kick * 0.3;

  gyro.rotation.y = phase * TAU;
  const steps = [
    Math.PI * stepCount(kicks, t, 0.32, easeOutBack),
    Math.PI * stepCount(snares, t, 0.4),
    phase * TAU * 3 + stepCount(hats, t, 0.12) * 0.25,
  ];
  gyroRings.forEach((g, i) => {
    tmpQ.setFromAxisAngle(g.axis, steps[i]);
    g.mesh.quaternion.copy(g.qBase).multiply(tmpQ);
    const pulse = i === 0 ? kick : i === 1 ? snare : hat;
    const bright = 0.9 + pulse * 1.6 + flash;
    g.mat.color.copy(i === 1 ? colB : colA).multiplyScalar(bright);
    g.mesh.scale.setScalar(1 + pulse * 0.06);
  });

  // ── 조명
  coreLight.color.copy(colA);
  coreLight.intensity = 20 + kick * 60 + flash * 60;
  orbitLights.forEach((l, i) => {
    const a = phase * TAU * (i === 1 ? -2 : 1) + (i * TAU) / 3;
    l.position.set(Math.cos(a) * 7, Math.sin(phase * TAU * 2 + i) * 3 + 1, Math.sin(a) * 7);
    l.color.copy(i === 0 ? colA : i === 1 ? colB : tmpColor.setRGB(1, 1, 1));
    const p = i === 0 ? kick : i === 1 ? snare : hat;
    l.intensity = (25 + p * 80) * (0.5 + energy * 0.6);
  });

  // ── 떠다니는 도형
  const snareSteps = stepCount(snares, t, 0.35);
  const kickSteps = stepCount(kicks, t, 0.3);
  const pushOut = 1 + kick * 0.1 * (0.4 + drop);
  const orbitWarp = phase * TAU;
  function placeOrbiter(d, i, scaleMul) {
    const rr = lerp(0.4, d.r, spread) * pushOut * (1 + tunnel * 0.25);
    const a = d.theta + orbitWarp * d.k;
    const el = d.elev + Math.sin(orbitWarp * 2 + d.bob) * 0.12;
    dummy.position.set(Math.cos(a) * Math.cos(el) * rr, Math.sin(el) * rr * 0.8, Math.sin(a) * Math.cos(el) * rr);
    // 그룹별로 박자에 맞춰 계단식 회전 (스네어마다 90도, 킥마다 45도)
    const stepAng = (d.group % 2 === 0 ? snareSteps : kickSteps * 0.5) * (Math.PI / 2);
    dummy.quaternion.setFromAxisAngle(d.axis, stepAng + orbitWarp * d.spinK);
    const groupHit = d.group === 0 ? kick : d.group === 1 ? snare : d.group === 2 ? hat : kickLong * 0.5;
    const s = d.size * scaleMul * (1 + groupHit * 0.5 * energy) * smoothstep(0, 0.25, spread);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    return groupHit;
  }
  for (let i = 0; i < SOLID_N; i++) {
    placeOrbiter(solidData[i], i, 1);
    solid.setMatrixAt(i, dummy.matrix);
  }
  solid.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < GLOW_N; i++) {
    const d = glowData[i];
    const hit = placeOrbiter(d, i, 0.6);
    glow.setMatrixAt(i, dummy.matrix);
    tmpColor.copy(colA).lerp(colB, d.mix).multiplyScalar(1.0 + hit * 1.6 + flash + riser * 0.8);
    glow.setColorAt(i, tmpColor);
  }
  glow.instanceMatrix.needsUpdate = true;
  glow.instanceColor.needsUpdate = true;

  // ── 이퀄라이저 바
  const barVis = 1 - tunnel * 0.75;
  for (let i = 0; i < BAR_N; i++) {
    const b = barData[i];
    const f = b.f;
    const low = (1 - f) * (1 - f);
    const mid = Math.exp(-Math.pow((f - 0.5) / 0.17, 2));
    const high = f * f;
    let h = 0.04 + kick * low * 2.8 + snare * mid * 2.1 + hat * high * 1.7;
    h += (0.5 + 0.5 * Math.sin(TAU * phase * b.k1 + b.p1)) * 0.45 * energy;
    h += (0.5 + 0.5 * Math.sin(TAU * phase * b.k2 + b.p2)) * 0.25 * energy;
    h *= 0.35 + energy * 0.75;
    h = clamp(h * barVis, 0.02, 3.4);
    dummy.position.set(Math.sin(b.ang) * BAR_R, FLOOR_Y, Math.cos(b.ang) * BAR_R);
    dummy.rotation.set(0, b.ang, 0);
    dummy.scale.set(1, h, 1);
    dummy.updateMatrix();
    bars.setMatrixAt(i, dummy.matrix);
    tmpColor.copy(colA).lerp(colB, f).multiplyScalar(0.25 + h * 0.45);
    bars.setColorAt(i, tmpColor);
  }
  bars.instanceMatrix.needsUpdate = true;
  bars.instanceColor.needsUpdate = true;

  // ── 바닥 파문
  const ages = floorMat.uniforms.uAges.value;
  const vels = floorMat.uniforms.uVels.value;
  let ri = 0;
  for (let i = kicks.length - 1; i >= 0 && ri < RIPPLES; i--) {
    const a = ageOf(kicks[i], t);
    if (a < 3) { ages[ri] = a; vels[ri] = kicks[i].v; ri++; }
  }
  for (; ri < RIPPLES; ri++) { ages[ri] = 100; vels[ri] = 0; }
  floorMat.uniforms.uColA.value.copy(colA);
  floorMat.uniforms.uColB.value.copy(colB);
  floorMat.uniforms.uEnergy.value = energy;
  floorMat.uniforms.uScroll.value = -tunnel * t * 6; // 터널 구간에서 바닥이 흘러감

  // ── 충격파 링
  let wi = 0;
  for (let i = 0; i < waves.length && wi < WAVE_POOL; i++) {
    const w = waves[i];
    const age = ageOf(w, t);
    if (age > 1.6) continue;
    const m = wavePool[wi++];
    m.visible = true;
    const k = easeOutCubic(clamp(age / 1.6, 0, 1));
    m.scale.setScalar(1.5 + k * 8.5);
    m.rotation.copy(waveTilt[i]);
    m.position.copy(core.position);
    const fade = Math.pow(1 - age / 1.6, 3);
    m.material.opacity = 1;
    m.material.color.copy(i % 2 ? colB : colA).lerp(tmpColor.setRGB(1, 1, 1), 0.3).multiplyScalar(w.v * fade * 2.2);
  }
  for (; wi < WAVE_POOL; wi++) wavePool[wi].visible = false;

  // ── 터널
  frames.visible = tunnel > 0.001;
  if (frames.visible) {
    const travel = (t - 11.3) * 9; // 프레임이 카메라 쪽으로 흘러옴
    for (let i = 0; i < FRAME_N; i++) {
      let z = ((i * FRAME_GAP + travel) % FRAME_SPAN) - FRAME_SPAN + 16;
      dummy.position.set(0, 0, z);
      dummy.rotation.set(0, 0, i * 0.11 + phase * TAU * 0.5 + stepCount(snares, t, 0.3) * (Math.PI / 4));
      const grow = smoothstep(0, 1, tunnel * 1.6 - (Math.abs(z) / 60) * 0.6);
      dummy.scale.setScalar(Math.max(0.0001, grow) * (1 + kick * 0.05));
      dummy.updateMatrix();
      frames.setMatrixAt(i, dummy.matrix);
      // 스네어마다 앞쪽에서 뒤쪽으로 빛이 달려감
      const chase = Math.exp(-Math.pow(((i + Math.floor(t / BEAT) * 3) % 10) - 0, 2) * 0.6);
      // 멀리서는 서서히 나타나고, 카메라 바로 앞에서는 사라져 화면을 가리지 않음
      const distFade = smoothstep(-60, -20, z) * smoothstep(1.2, 4.5, camPos.z - z);
      const bright = (0.6 + chase * snare * 5 + kick * 1.5) * distFade;
      tmpColor.copy(i % 2 ? colA : colB).multiplyScalar(bright);
      frames.setColorAt(i, tmpColor);
    }
    frames.instanceMatrix.needsUpdate = true;
    frames.instanceColor.needsUpdate = true;
  }

  // ── 입자
  particles.rotation.y = phase * TAU * 0.5 * 2; // 루프당 1바퀴
  particles.rotation.x = Math.sin(phase * TAU) * 0.1;
  pMat.uniforms.uPhase.value = phase;
  pMat.uniforms.uSpread.value = lerp(0.03, 1, spread) * (1 + kick * 0.015);
  pMat.uniforms.uPulse.value = hat + snare * 0.5;
  pMat.uniforms.uColA.value.copy(colA);
  pMat.uniforms.uColB.value.copy(colB);

  // ── 카메라
  catmullPeriodic(camPosKeys, t, camPos);
  catmullPeriodic(camTgtKeys, t, camTgt);
  const shakeAmp = kick * 0.05 * energy + snare * 0.02;
  camPos.x += Math.sin(t * 91.7) * shakeAmp;
  camPos.y += Math.sin(t * 73.3 + 1.2) * shakeAmp;
  camera.position.copy(camPos);
  camera.lookAt(camTgt);
  const roll = drop * Math.sin(((t - 8) / 4) * TAU) * 0.16 + tunnel * Math.sin(((t - 12) / 4) * Math.PI) * 0.35;
  camera.rotateZ(roll);
  camera.fov = lerp(40, 50, drop) + tunnel * 16 - kick * 1.6 - riser * 4 * (1 - tunnel);
  camera.updateProjectionMatrix();

  // ── 후처리
  bloom.strength = 0.45 + energy * 0.2 + kick * 0.15 + flash * 0.5;
  bloom.radius = 0.45 + riser * 0.15;
  finalPass.uniforms.uAberr.value = 0.004 + kick * 0.012 * energy + flash * 0.025;
  finalPass.uniforms.uFlash.value = flash * 0.4;
  finalPass.uniforms.uSeed.value = (t * 7.31) % 13;
}

renderer.setAnimationLoop((timestamp) => {
  timer.update(timestamp);
  const elapsed = freeze ? startOffset : timer.getElapsed() + startOffset;
  const t = ((elapsed % LOOP) + LOOP) % LOOP;
  update(t);
  composer.render();
});
