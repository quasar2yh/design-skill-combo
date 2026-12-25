// 달빛 여우 — three.js r187 3D 러너
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// ---------------------------------------------------------------- 설정
const params = new URLSearchParams(location.search);
const MANUAL = params.has('manual');          // 테스트용: 자동 루프 대신 __game.advance()로 진행
const FIXED_SEED = params.has('seed') ? Number(params.get('seed')) : null;

const LANES = [-2.2, 0, 2.2];
const PATH_HALF = 4.3;
const JUMP_H = 1.65, JUMP_T = 0.62;
const GRAVITY = 8 * JUMP_H / (JUMP_T * JUMP_T);
const JUMP_V = 4 * JUMP_H / JUMP_T;
const SLIDE_T = 0.68;
const FOX_HALF_W = 0.28, FOX_HALF_L = 0.45;
const FOX_TOP = 1.05, FOX_TOP_SLIDE = 0.5;
const SPAWN_AHEAD = 150;
const MAX_HEARTS = 3;
const DASH_TIME = 4.0;
const DASH_PER_FLY = 0.045;
const NEAR_WINDOW = 0.3;  // 장애물 도달 0.3초 이내 회피 = 아슬아슬

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let rng = mulberry32(1);
const vr = Math.random; // 연출용 난수 (게임 규칙과 무관)
const rint = (n) => Math.floor(rng() * n);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const damp = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));

// ---------------------------------------------------------------- DOM
const $ = (id) => document.getElementById(id);
const ui = {
  hud: $('hud'), score: $('score'), fireflies: $('fireflies'), dist: $('dist'), speed: $('speed'),
  hearts: [...document.querySelectorAll('#hearts .flame')], combo: $('combo'), dash: $('dash'),
  dashFill: $('dash-fill'), dashLabel: $('dash-label'), hint: $('hint'), popups: $('popups'),
  title: $('title'), pause: $('pause'), over: $('over'), flash: $('flash'), dashfx: $('dashfx'), loading: $('loading'),
  bestTitle: $('best-title'), bestOver: $('best-over'), newRecord: $('new-record'),
  finalScore: $('final-score'), finalFireflies: $('final-fireflies'), finalDist: $('final-dist'),
  finalTime: $('final-time'), finalNear: $('final-near'), finalPerfect: $('final-perfect'),
};

// ---------------------------------------------------------------- 렌더러/씬
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
$('app').appendChild(renderer.domElement);

const FOG_COLOR = new THREE.Color(0x0b1433);
const scene = new THREE.Scene();
scene.background = FOG_COLOR.clone();
scene.fog = new THREE.FogExp2(FOG_COLOR, 0.018);

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 700);
camera.position.set(3, 1.6, -4);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.7, 0.45, 0.92);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// 조명
const hemi = new THREE.HemisphereLight(0x5a6fb8, 0x0c0f1e, 1.25);
scene.add(hemi);
const moonLight = new THREE.DirectionalLight(0xc6d6ff, 2.1);
moonLight.castShadow = true;
moonLight.shadow.mapSize.set(1024, 1024);
Object.assign(moonLight.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 110 });
moonLight.shadow.bias = -0.0015;
moonLight.shadow.normalBias = 0.03;
scene.add(moonLight, moonLight.target);

// ---------------------------------------------------------------- 텍스처
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const glowTex = canvasTex(64, 64, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  gr.addColorStop(0.6, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
const pathTex = canvasTex(128, 256, (g, w, h) => {
  g.fillStyle = '#5a4a44'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) {
    const v = 60 + Math.random() * 70;
    g.fillStyle = `rgba(${v + 20},${v + 5},${v - 5},${0.25 + Math.random() * 0.3})`;
    g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
  for (let i = 0; i < 40; i++) { // 자갈
    const x = Math.random() * w, y = Math.random() * h, r = 1.5 + Math.random() * 3;
    g.fillStyle = `rgba(150,150,165,${0.35 + Math.random() * 0.3})`;
    g.beginPath(); g.ellipse(x, y, r, r * 0.7, Math.random() * 3, 0, 7); g.fill();
  }
  // 바퀴자국처럼 살짝 밝은 두 줄 + 가장자리 풀
  const edge = g.createLinearGradient(0, 0, w, 0);
  edge.addColorStop(0, 'rgba(24,46,40,0.95)'); edge.addColorStop(0.12, 'rgba(30,50,44,0.0)');
  edge.addColorStop(0.88, 'rgba(30,50,44,0.0)'); edge.addColorStop(1, 'rgba(24,46,40,0.95)');
  g.fillStyle = edge; g.fillRect(0, 0, w, h);
});
pathTex.wrapS = pathTex.wrapT = THREE.RepeatWrapping;
pathTex.anisotropy = 4;
const grassTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#1d3a35'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5000; i++) {
    const v = Math.random();
    g.fillStyle = v > 0.5 ? `rgba(40,80,66,${Math.random() * 0.5})` : `rgba(10,22,24,${Math.random() * 0.5})`;
    g.fillRect(Math.random() * w, Math.random() * h, 1, 2 + Math.random() * 4);
  }
});
grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping;

// ---------------------------------------------------------------- 하늘/달/별
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(600, 32, 16),
  new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(0x03061a) }, mid: { value: new THREE.Color(0x10204e) }, bot: { value: FOG_COLOR.clone() } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 bot; varying vec3 vP; void main(){ float h = vP.y; vec3 c = h > 0.12 ? mix(mid, top, smoothstep(0.12, 0.7, h)) : mix(bot, mid, smoothstep(-0.05, 0.12, h)); gl_FragColor = vec4(c, 1.0); }',
  }),
);
sky.renderOrder = -10;
scene.add(sky);

const skyRig = new THREE.Group(); // 카메라를 따라다니는 원경
scene.add(skyRig);
const MOON_DIR = new THREE.Vector3(-0.32, 0.36, -1).normalize();
const moon = new THREE.Mesh(new THREE.CircleGeometry(22, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.52, 1.45), fog: false }));
moon.position.copy(MOON_DIR).multiplyScalar(480);
moon.lookAt(0, 0, 0);
skyRig.add(moon);
const moonHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0x7f9dff, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
moonHalo.scale.setScalar(190);
moonHalo.position.copy(moon.position).multiplyScalar(0.99);
skyRig.add(moonHalo);
{
  const n = 900, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const th = Math.random() * Math.PI * 2, y = 0.08 + Math.random() * 0.92, r = Math.sqrt(1 - y * y);
    pos.set([Math.cos(th) * r * 520, y * 520, Math.sin(th) * r * 520], i * 3);
    const b = 0.5 + Math.random() * 0.9; col.set([b * 0.9, b * 0.95, b * 1.1], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const stars = new THREE.Points(g, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, map: glowTex, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  skyRig.add(stars);
}

// ---------------------------------------------------------------- 땅
const GROUND_LEN = 260;
const path = new THREE.Mesh(new THREE.PlaneGeometry(PATH_HALF * 2 + 0.6, GROUND_LEN), new THREE.MeshStandardMaterial({ map: pathTex, roughness: 0.95 }));
path.rotation.x = -Math.PI / 2; path.receiveShadow = true;
pathTex.repeat.set(1, GROUND_LEN / 8);
scene.add(path);
const grass = new THREE.Mesh(new THREE.PlaneGeometry(200, GROUND_LEN), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 }));
grass.rotation.x = -Math.PI / 2; grass.position.y = -0.02; grass.receiveShadow = true;
grassTex.repeat.set(200 / 10, GROUND_LEN / 10);
scene.add(grass);

// ---------------------------------------------------------------- 숲 (인스턴싱)
const TREE_N = 120, TREE_SPAN = 230;
const trunkMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.38, 1, 6), new THREE.MeshStandardMaterial({ color: 0x3a2c30, roughness: 1, flatShading: true }), TREE_N);
const canopyGeo = (() => {
  const parts = [];
  [[0, 2.0, 1.9], [1.5, 1.6, 1.5], [2.8, 1.2, 1.05]].forEach(([y, r, h]) => {
    const c = new THREE.ConeGeometry(r, h * 1.6, 7); c.translate(0, y + h * 0.8, 0); parts.push(c.toNonIndexed());
  });
  return mergeGeometries(parts);
})();
const canopyMesh = new THREE.InstancedMesh(canopyGeo, new THREE.MeshStandardMaterial({ color: 0x1f4842, roughness: 0.9, flatShading: true }), TREE_N);
trunkMesh.castShadow = canopyMesh.castShadow = true;
trunkMesh.frustumCulled = canopyMesh.frustumCulled = false; // 인스턴스가 계속 이동하므로 경계구 컬링 끔
canopyMesh.receiveShadow = true;
scene.add(trunkMesh, canopyMesh);
const trees = [];
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3(), tmpP = new THREE.Vector3(), tmpE = new THREE.Euler();
function placeTree(i, z) {
  const side = i % 2 ? 1 : -1;
  const t = trees[i] || (trees[i] = {});
  t.z = z; t.x = side * (5.6 + Math.pow(vr(), 1.6) * 26); t.s = 0.8 + vr() * 0.9; t.h = 2.2 + vr() * 1.8; t.r = vr() * 6;
  tmpQ.setFromEuler(tmpE.set(0, t.r, 0));
  tmpM.compose(tmpP.set(t.x, t.h * t.s * 0.5, z), tmpQ, tmpS.set(t.s, t.h * t.s, t.s));
  trunkMesh.setMatrixAt(i, tmpM);
  tmpM.compose(tmpP.set(t.x, t.h * t.s * 0.75, z), tmpQ, tmpS.set(t.s * 1.1, t.s * 1.15, t.s * 1.1));
  canopyMesh.setMatrixAt(i, tmpM);
  trunkMesh.instanceMatrix.needsUpdate = canopyMesh.instanceMatrix.needsUpdate = true;
}
for (let i = 0; i < TREE_N; i++) placeTree(i, 20 - (i / TREE_N) * TREE_SPAN - vr() * 2);

// 빛나는 버섯 (길가)
const MUSH_N = 70;
const mushGeoStem = new THREE.CylinderGeometry(0.03, 0.045, 0.22, 5); mushGeoStem.translate(0, 0.11, 0);
const mushGeoCap = new THREE.SphereGeometry(0.11, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2); mushGeoCap.translate(0, 0.2, 0);
const mushStem = new THREE.InstancedMesh(mushGeoStem, new THREE.MeshStandardMaterial({ color: 0x9aa6c8 }), MUSH_N);
const mushCap = new THREE.InstancedMesh(mushGeoCap, new THREE.MeshBasicMaterial({ color: 0xffffff }), MUSH_N);
mushStem.frustumCulled = mushCap.frustumCulled = false;
scene.add(mushStem, mushCap);
const mushes = [];
const MUSH_COLORS = [new THREE.Color(0.5, 1.6, 2.2), new THREE.Color(1.4, 0.7, 2.2), new THREE.Color(0.6, 2.0, 1.4)];
function placeMush(i, z) {
  const m = mushes[i] || (mushes[i] = {});
  const side = vr() < 0.5 ? -1 : 1;
  m.z = z; m.x = side * (4.55 + vr() * 1.6); const s = 0.7 + vr() * 1.3;
  tmpM.compose(tmpP.set(m.x, 0, z), tmpQ.identity(), tmpS.set(s, s, s));
  mushStem.setMatrixAt(i, tmpM); mushCap.setMatrixAt(i, tmpM);
  mushCap.setColorAt(i, MUSH_COLORS[(vr() * 3) | 0]);
  mushStem.instanceMatrix.needsUpdate = mushCap.instanceMatrix.needsUpdate = true;
  if (mushCap.instanceColor) mushCap.instanceColor.needsUpdate = true;
}
for (let i = 0; i < MUSH_N; i++) placeMush(i, 10 - vr() * TREE_SPAN);

// 떠다니는 숲속 반딧불 (배경)
const MOTE_N = 220;
const motePos = new Float32Array(MOTE_N * 3);
const moteData = [];
for (let i = 0; i < MOTE_N; i++) {
  const side = vr() < 0.5 ? -1 : 1;
  moteData.push({ x: side * (4.8 + vr() * 18), y: 0.4 + vr() * 3.5, z: 10 - vr() * 200, p: vr() * 10 });
}
const moteGeo = new THREE.BufferGeometry();
moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3).setUsage(THREE.DynamicDrawUsage));
const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({ size: 0.28, map: glowTex, color: new THREE.Color(1.3, 1.6, 0.5), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
motes.frustumCulled = false;
scene.add(motes);

// ---------------------------------------------------------------- 파티클
const PMAX = 900;
const pPos = new Float32Array(PMAX * 3), pCol = new Float32Array(PMAX * 3);
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3).setUsage(THREE.DynamicDrawUsage));
pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3).setUsage(THREE.DynamicDrawUsage));
const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.24, map: glowTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
particles.frustumCulled = false;
scene.add(particles);
const parts = Array.from({ length: PMAX }, () => ({ life: 0, max: 1, x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, r: 0, g: 0, b: 0, grav: 0 }));
let pIdx = 0;
function emit(x, y, z, vx, vy, vz, life, r, g, b, grav = 0) {
  const p = parts[pIdx]; pIdx = (pIdx + 1) % PMAX;
  Object.assign(p, { x, y, z, vx, vy, vz, life, max: life, r, g, b, grav });
}
function burst(x, y, z, n, speed, life, r, g, b, grav = 0) {
  for (let i = 0; i < n; i++) {
    const th = vr() * Math.PI * 2, ph = Math.acos(2 * vr() - 1), s = speed * (0.4 + vr() * 0.6);
    emit(x, y, z, Math.sin(ph) * Math.cos(th) * s, Math.cos(ph) * s, Math.sin(ph) * Math.sin(th) * s, life * (0.6 + vr() * 0.6), r, g, b, grav);
  }
}
function updateParticles(dt) {
  for (let i = 0; i < PMAX; i++) {
    const p = parts[i];
    if (p.life > 0) {
      p.life -= dt;
      const k = Math.max(0, p.life / p.max);
      p.vx *= 0.96; p.vy = p.vy * 0.96 - p.grav * dt; p.vz *= 0.96;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      pPos[i * 3] = p.x; pPos[i * 3 + 1] = p.y; pPos[i * 3 + 2] = p.z;
      pCol[i * 3] = p.r * k; pCol[i * 3 + 1] = p.g * k; pCol[i * 3 + 2] = p.b * k;
    } else if (pCol[i * 3] !== 0 || pCol[i * 3 + 1] !== 0 || pCol[i * 3 + 2] !== 0) {
      pCol[i * 3] = pCol[i * 3 + 1] = pCol[i * 3 + 2] = 0;
    }
  }
  pGeo.attributes.position.needsUpdate = true;
  pGeo.attributes.color.needsUpdate = true;
}

// ---------------------------------------------------------------- 여우 정령
const fox = (() => {
  const root = new THREE.Group();
  const rig = new THREE.Group(); root.add(rig);
  const fur = new THREE.MeshStandardMaterial({ color: 0xdfe8ff, emissive: 0x3358d8, emissiveIntensity: 0.22, roughness: 0.6 });
  const white = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x9fc0ff, emissiveIntensity: 0.3, roughness: 0.5 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1a1f3a, roughness: 0.4 });
  const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 1.7, 2.4) });
  const add = (parent, geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; parent.add(m); return m;
  };
  const sph = new THREE.SphereGeometry(0.5, 20, 14);
  const body = add(rig, sph, fur, 0, 0.55, 0, 0.62, 0.56, 1.3);
  add(rig, sph, white, 0, 0.5, -0.42, 0.48, 0.5, 0.5);
  const head = new THREE.Group(); head.position.set(0, 0.84, -0.62); rig.add(head);
  add(head, sph, fur, 0, 0, 0, 0.56, 0.5, 0.56);
  add(head, sph, white, 0, -0.08, -0.12, 0.42, 0.3, 0.4);
  const snout = add(head, new THREE.ConeGeometry(0.13, 0.36, 12), white, 0, -0.07, -0.33); snout.rotation.x = -Math.PI / 2;
  add(head, new THREE.SphereGeometry(0.04, 8, 6), dark, 0, -0.06, -0.5);
  const earGeo = new THREE.ConeGeometry(0.1, 0.32, 8);
  [-1, 1].forEach((s) => {
    const e = add(head, earGeo, fur, s * 0.14, 0.28, 0.02); e.rotation.z = -s * 0.28;
    const ie = add(head, new THREE.ConeGeometry(0.05, 0.2, 6), glow, s * 0.135, 0.25, -0.02); ie.rotation.z = -s * 0.28;
    add(head, new THREE.SphereGeometry(0.035, 8, 6), glow, s * 0.11, 0.05, -0.24);
  });
  const legGeo = new THREE.CylinderGeometry(0.06, 0.045, 0.46, 6); legGeo.translate(0, -0.23, 0);
  const legs = [];
  [[-0.17, -0.42, 0], [0.17, -0.42, 0.35], [-0.17, 0.42, Math.PI], [0.17, 0.42, Math.PI + 0.35]].forEach(([x, z, ph]) => {
    const pivot = new THREE.Group(); pivot.position.set(x, 0.48, z); rig.add(pivot);
    add(pivot, legGeo, fur, 0, 0, 0);
    add(pivot, new THREE.SphereGeometry(0.065, 8, 6), white, 0, -0.46, -0.02);
    legs.push({ pivot, ph });
  });
  const tail = new THREE.Group(); tail.position.set(0, 0.68, 0.62); rig.add(tail);
  const segs = [];
  const prof = [0.13, 0.19, 0.24, 0.25, 0.22, 0.16];
  let parent = tail;
  prof.forEach((r, i) => {
    const g = new THREE.Group(); g.position.set(0, i === 0 ? 0 : 0.08, i === 0 ? 0 : 0.22); parent.add(g);
    add(g, sph, i >= 4 ? white : fur, 0, 0, 0, r * 2, r * 2, r * 2.6);
    segs.push(g); parent = g;
  });
  const tip = add(parent, new THREE.SphereGeometry(0.13, 12, 8), glow, 0, 0.05, 0.2);
  const light = new THREE.PointLight(0x9fd0ff, 16, 13, 1.4);
  light.position.set(0, 2.7, -1.8); root.add(light);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0x6fa8ff, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
  halo.scale.setScalar(2.6); halo.position.set(0, 0.7, 0); root.add(halo);
  scene.add(root);
  return { root, rig, body, head, legs, tail, segs, tip, light, halo, fur, phase: 0 };
})();

// ---------------------------------------------------------------- 장애물 지오메트리
function ni(g) { return g.index ? g.toNonIndexed() : g; }
const barkMat = new THREE.MeshStandardMaterial({ color: 0x6b4a3a, roughness: 0.95, flatShading: true });
const thornMat = new THREE.MeshStandardMaterial({ color: 0x3a2346, roughness: 0.7, flatShading: true, emissive: 0x2a0a22, emissiveIntensity: 0.6 });
const berryMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.35, 0.5) });
const shroomMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 2.0, 2.6) });

function makeThornGeos(seed) {
  const r = mulberry32(seed);
  const body = [], berries = [];
  const blobs = [[0, 0.8, 0, 0.78], [-0.38, 0.5, 0.15, 0.5], [0.4, 0.55, -0.1, 0.52], [0.05, 1.35, 0.05, 0.45]];
  blobs.forEach(([x, y, z, s]) => {
    const g = new THREE.IcosahedronGeometry(s, 0); g.scale(1, 0.95, 0.85); g.rotateY(r() * 3); g.translate(x, y, z); body.push(ni(g));
  });
  const up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), dir = new THREE.Vector3();
  for (let i = 0; i < 26; i++) {
    dir.set(r() * 2 - 1, r() * 1.4 - 0.2, r() * 2 - 1).normalize();
    const c = new THREE.ConeGeometry(0.055, 0.42, 4);
    q.setFromUnitVectors(up, dir); c.applyQuaternion(q);
    const b = blobs[i % blobs.length];
    c.translate(b[0] + dir.x * b[3] * 0.95, b[1] + dir.y * b[3] * 0.95, b[2] + dir.z * b[3] * 0.95);
    body.push(ni(c));
  }
  for (let i = 0; i < 9; i++) {
    dir.set(r() * 2 - 1, r() * 1.2, r() * 2 - 1).normalize();
    const b = blobs[i % blobs.length];
    const s = new THREE.SphereGeometry(0.075, 6, 4); s.translate(b[0] + dir.x * b[3], b[1] + dir.y * b[3], b[2] + dir.z * b[3]); berries.push(ni(s));
  }
  return { body: mergeGeometries(body), berries: mergeGeometries(berries) };
}
const THORN_GEOS = [makeThornGeos(11), makeThornGeos(23), makeThornGeos(47)];

const logCache = new Map();
function makeLogGeos(len, high) {
  const key = len + (high ? 'h' : 'l');
  if (logCache.has(key)) return logCache.get(key);
  const r = mulberry32(Math.round(len * 100) + (high ? 7 : 0));
  const bark = [], shrooms = [];
  const radius = high ? 0.34 : 0.36;
  const t = new THREE.CylinderGeometry(radius, radius * 1.08, len, 11, 1); t.rotateZ(Math.PI / 2); bark.push(ni(t));
  for (let i = 0; i < Math.max(2, len / 1.6); i++) { // 부러진 가지
    const b = new THREE.CylinderGeometry(0.05, 0.09, 0.5 + r() * 0.3, 5);
    b.rotateZ((r() - 0.5) * 1.6); b.rotateX(-0.4 - r() * 0.5);
    b.translate((r() - 0.5) * (len - 0.6), radius * 0.8, -0.1 + r() * 0.2); bark.push(ni(b));
  }
  for (let i = 0; i < Math.max(3, len * 1.3); i++) { // 빛나는 버섯 → 밤에도 잘 보이게
    const x = (r() - 0.5) * (len - 0.4);
    const ang = -0.3 + r() * 2.2; // 위쪽 ~ 앞쪽
    const s = new THREE.SphereGeometry(0.06 + r() * 0.05, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2);
    s.translate(x, Math.cos(ang) * radius, Math.sin(ang) * radius); shrooms.push(ni(s));
  }
  if (high) { // 받침 그루터기 (길 밖)
    [-1, 1].forEach((s) => {
      const p = new THREE.CylinderGeometry(0.3, 0.38, 1.35, 8); p.translate(s * (len / 2 - 0.2), -0.6, 0.25); bark.push(ni(p));
    });
  }
  const res = { bark: mergeGeometries(bark), shrooms: mergeGeometries(shrooms) };
  logCache.set(key, res);
  return res;
}

// 반딧불 (수집용)
const flyCoreGeo = new THREE.SphereGeometry(0.09, 8, 6);
const flyCoreMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 3.0, 0.9) });
const flyHaloMat = new THREE.SpriteMaterial({ map: glowTex, color: 0xd8ff6a, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
const flyPool = [];
function getFlyMesh() {
  let g = flyPool.pop();
  if (!g) {
    g = new THREE.Group();
    g.add(new THREE.Mesh(flyCoreGeo, flyCoreMat));
    const h = new THREE.Sprite(flyHaloMat); h.scale.setScalar(0.95); g.add(h);
  }
  g.visible = true; scene.add(g); return g;
}

// ---------------------------------------------------------------- 오디오 (WebAudio 합성)
const sfx = (() => {
  let ctx = null, master = null, musicBus = null, sfxBus = null, musicFilter = null, noiseBuf = null;
  let muted = localStorage.getItem('moonfox_muted') === '1';
  let nextBeat = 0, beat = 0, timer = null;
  const PENTA = [0, 3, 5, 7, 10];
  const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
  const CHORDS = [[45, 52, 60, 64], [41, 48, 57, 60], [48, 55, 64, 67], [43, 50, 59, 62]];
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.7;
    master.connect(comp); comp.connect(ctx.destination);
    musicFilter = ctx.createBiquadFilter(); musicFilter.type = 'lowpass'; musicFilter.frequency.value = 900;
    musicBus = ctx.createGain(); musicBus.gain.value = 0.32; musicFilter.connect(musicBus); musicBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.9; sfxBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    nextBeat = ctx.currentTime + 0.1;
    timer = setInterval(schedule, 60);
  }
  function tone(freq, dur, { type = 'sine', vol = 0.3, at = 0, attack = 0.005, slide = 0, dest = null } = {}) {
    if (!ctx) return;
    const t = ctx.currentTime + at;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || sfxBus); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, { vol = 0.3, freq = 1200, q = 1, type = 'bandpass', at = 0, sweep = 0 } = {}) {
    if (!ctx) return;
    const t = ctx.currentTime + at;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(sfxBus); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  let musicOn = false, intensity = 0;
  function schedule() {
    if (!ctx || !musicOn) { if (ctx) nextBeat = Math.max(nextBeat, ctx.currentTime + 0.05); return; }
    const spb = 0.5 - intensity * 0.08;
    if (nextBeat < ctx.currentTime - 0.1) nextBeat = ctx.currentTime + 0.05; // 타이머 지연 시 몰아치기 방지
    while (nextBeat < ctx.currentTime + 0.25) {
      const chord = CHORDS[Math.floor(beat / 8) % 4];
      const at = nextBeat - ctx.currentTime;
      if (beat % 8 === 0) { // 패드
        chord.forEach((n, i) => {
          [-6, 6].forEach((det) => {
            const o = ctx.createOscillator(), g = ctx.createGain(); const t = nextBeat;
            o.type = i === 0 ? 'triangle' : 'sawtooth'; o.frequency.value = midi(n); o.detune.value = det;
            g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(i === 0 ? 0.12 : 0.035, t + 0.8);
            g.gain.linearRampToValueAtTime(0.0001, t + spb * 8 + 0.4);
            o.connect(g); g.connect(musicFilter); o.start(t); o.stop(t + spb * 8 + 0.5);
          });
        });
      }
      if (beat % 2 === 0) tone(midi(chord[0] - 12), 0.35, { vol: 0.16 + intensity * 0.08, at, dest: musicFilter });
      if (Math.random() < 0.45 + intensity * 0.35) { // 반짝이는 벨
        const n = 69 + PENTA[(Math.random() * 5) | 0] + (Math.random() < 0.3 ? 12 : 0);
        tone(midi(n), 0.9, { vol: 0.05, at, dest: musicBus });
        tone(midi(n + 12), 0.5, { vol: 0.015, at: at + 0.01, dest: musicBus, type: 'triangle' });
      }
      if (intensity > 0.3) noise(0.05, { vol: 0.05 * intensity, freq: 7000, q: 0.8, at: at + spb * 0.5, type: 'highpass' });
      nextBeat += spb; beat++;
    }
  }
  return {
    init,
    get muted() { return muted; },
    toggleMute() { muted = !muted; localStorage.setItem('moonfox_muted', muted ? '1' : '0'); if (master) master.gain.value = muted ? 0 : 0.7; return muted; },
    music(on) { musicOn = on; },
    setIntensity(v) { intensity = v; if (musicFilter && ctx) musicFilter.frequency.setTargetAtTime(900 + v * 2600, ctx.currentTime, 0.5); },
    suspend() { if (ctx && ctx.state === 'running') ctx.suspend(); },
    resume() { if (ctx && ctx.state === 'suspended') ctx.resume(); },
    firefly(combo) {
      const n = 76 + PENTA[combo % 5] + 12 * Math.min(2, Math.floor(combo / 5) % 3);
      tone(midi(n), 0.28, { vol: 0.16 }); tone(midi(n + 7), 0.2, { vol: 0.05, at: 0.03, type: 'triangle' });
    },
    jump() { noise(0.2, { vol: 0.18, freq: 500, sweep: 2600, q: 1.5 }); tone(260, 0.18, { vol: 0.08, slide: 560, type: 'triangle' }); },
    land() { noise(0.08, { vol: 0.12, freq: 400, type: 'lowpass' }); },
    slide() { noise(0.35, { vol: 0.2, freq: 1800, sweep: 500, q: 0.7 }); },
    lane() { noise(0.09, { vol: 0.1, freq: 1400, sweep: 2400, q: 2 }); },
    hit() {
      tone(140, 0.45, { vol: 0.5, slide: 45, type: 'sine' }); noise(0.35, { vol: 0.45, freq: 900, sweep: 120, type: 'lowpass' });
      tone(midi(58), 0.5, { vol: 0.08, type: 'sawtooth', at: 0.02, slide: midi(46) });
    },
    near() { tone(midi(88), 0.25, { vol: 0.12 }); tone(midi(93), 0.35, { vol: 0.12, at: 0.07 }); noise(0.25, { vol: 0.12, freq: 3000, sweep: 6000, q: 1 }); },
    dash() { tone(220, 0.7, { vol: 0.2, slide: 880, type: 'sawtooth' }); [0, 4, 7, 12, 16].forEach((s, i) => tone(midi(72 + s), 0.5, { vol: 0.1, at: i * 0.05 })); noise(0.7, { vol: 0.2, freq: 800, sweep: 8000, q: 0.6 }); },
    creak() { tone(70, 0.9, { vol: 0.12, slide: 48, type: 'sawtooth', attack: 0.1 }); noise(0.8, { vol: 0.12, freq: 300, sweep: 900, q: 4 }); },
    thud() { tone(90, 0.5, { vol: 0.5, slide: 32 }); noise(0.4, { vol: 0.4, freq: 600, sweep: 80, type: 'lowpass' }); },
    smash() { noise(0.25, { vol: 0.3, freq: 2400, sweep: 300, q: 0.8 }); tone(midi(84), 0.3, { vol: 0.08 }); },
    perfect() { [0, 4, 7, 11, 14].forEach((s, i) => tone(midi(84 + s), 0.35, { vol: 0.09, at: i * 0.045 })); },
    ready() { tone(midi(79), 0.3, { vol: 0.12 }); tone(midi(86), 0.4, { vol: 0.12, at: 0.09 }); },
    start() { [0, 3, 7, 12].forEach((s, i) => tone(midi(69 + s), 0.5, { vol: 0.13, at: i * 0.08 })); },
    over() { [12, 7, 3, 0, -5].forEach((s, i) => tone(midi(69 + s), 0.7, { vol: 0.14, at: i * 0.16, type: 'triangle' })); },
  };
})();

// ---------------------------------------------------------------- 게임 상태
const G = {
  state: 'title', // title | playing | paused | over
  time: 0, dist: 0, speed: 0, score: 0, bonus: 0, fireflies: 0, nearMisses: 0, perfects: 0,
  lane: 1, x: 0, y: 0, vy: 0, airborne: false, slideT: 0, slideQueued: false, jumpBuffer: 0,
  hearts: MAX_HEARTS, invuln: 0, penalty: 0, combo: 0, comboTimer: 0,
  gauge: 0, dashT: 0, shake: 0, overT: 0, camBlend: 0, seed: 0,
};
let obstacles = [], flies = [];
let nextRowZ = 0, lastKind = '', introQueue = [];
let groupId = 0; const groups = new Map(); // 반딧불 묶음: 시작한 줄을 끝까지 모으면 '완벽!'
const hintsShown = new Set();
let animT = 0;
let best = Number(localStorage.getItem('moonfox_best') || 0);

const foxZ = () => -G.dist;
const diff = () => clamp(G.time / 150, 0, 1);
// 0~150초: 12 → 약 37 m/s, 이후에도 천천히 계속 빨라짐 (숙련자도 3분 전후에 한계)
const baseSpeed = (t) => 12 + 27 * (1 - Math.exp(-t / 85)) + Math.min(12, Math.max(0, t - 150) * 0.1);

// ---------------------------------------------------------------- 패턴 생성
function addThorn(lane, z) {
  const geos = THORN_GEOS[rint(3)];
  const g = new THREE.Group();
  const b = new THREE.Mesh(geos.body, thornMat); b.castShadow = true;
  g.add(b, new THREE.Mesh(geos.berries, berryMat));
  g.position.set(LANES[lane], 0, z); g.rotation.y = rng() * 6; g.scale.setScalar(1.0);
  scene.add(g);
  obstacles.push({ kind: 'thorn', mesh: g, z, lanes: [lane], xmin: LANES[lane] - 0.78, xmax: LANES[lane] + 0.78, vmin: 0, vmax: 1.75, depth: 1.3 });
}
function addLog(a, b, z, high = false, falling = false) {
  const full = a === 0 && b === 2;
  const xmin = full ? -PATH_HALF - 0.9 : LANES[a] - 1.05, xmax = full ? PATH_HALF + 0.9 : LANES[b] + 1.05;
  const len = +(xmax - xmin).toFixed(2);
  const geos = makeLogGeos(high ? PATH_HALF * 2 + 2.4 : len, high);
  const g = new THREE.Group();
  const bk = new THREE.Mesh(geos.bark, barkMat); bk.castShadow = true; bk.receiveShadow = true;
  g.add(bk, new THREE.Mesh(geos.shrooms, shroomMat));
  if (falling && full && !high) { // 길가에 서 있다가 다가가면 쓰러지는 나무
    const side = rng() < 0.5 ? -1 : 1, up = -side * Math.PI / 2;
    const box = new THREE.Group(); box.position.set(0, 0, z);
    const pivot = new THREE.Group(); pivot.position.set(side * len / 2, 0.36, 0); pivot.rotation.z = up;
    g.position.set(-side * len / 2, 0, 0); pivot.add(g);
    const stump = new THREE.Mesh(stumpGeo, barkMat); stump.position.set(side * len / 2, 0.35, 0); stump.castShadow = true;
    box.add(pivot, stump); scene.add(box);
    obstacles.push({ kind: 'log', mesh: box, z, lanes: [0, 1, 2], xmin, xmax, vmin: 0, vmax: 0.72, depth: 0.75, fall: { t: -1, pivot, up } });
    return;
  }
  const y = high ? 1.17 : 0.36;
  g.position.set(high ? 0 : (xmin + xmax) / 2, y, z);
  g.rotation.y = (rng() - 0.5) * (high ? 0.06 : 0.12);
  scene.add(g);
  if (high) obstacles.push({ kind: 'high', mesh: g, z, lanes: [0, 1, 2], xmin: -PATH_HALF - 1, xmax: PATH_HALF + 1, vmin: 0.83, vmax: 1.55, depth: 0.7 });
  else obstacles.push({ kind: 'log', mesh: g, z, lanes: [a, b].filter((v, i, arr) => arr.indexOf(v) === i).concat(a === 0 && b === 2 ? [1] : []), xmin, xmax, vmin: 0, vmax: 0.72, depth: 0.75 });
}
const stumpGeo = new THREE.CylinderGeometry(0.42, 0.55, 0.7, 9);
function addFly(x, y, z) {
  const m = getFlyMesh();
  m.position.set(x, y, z);
  let grp = groups.get(groupId); if (!grp) { grp = { total: 0, got: 0, broken: false }; groups.set(groupId, grp); }
  grp.total++;
  flies.push({ mesh: m, x, y, z, baseY: y, ph: vr() * 6, taken: false, missed: false, grp });
}
function flyLine(lane, z0, z1, y = 0.8, n = 6) {
  for (let i = 0; i < n; i++) { const k = n === 1 ? 0 : i / (n - 1); addFly(LANES[lane], y, z0 + (z1 - z0) * k); }
}
function flyArc(lane, zc, half = 6.5, n = 7) {
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), dz = -half + 2 * half * k;
    addFly(LANES[lane], 0.8 + 1.15 * Math.max(0, 1 - (dz / half) ** 2), zc - dz);
  }
}
function others(lane) { return [0, 1, 2].filter((l) => l !== lane); }
function pick(arr) { return arr[rint(arr.length)]; }

function makePattern(kind, z) {
  let extra = 0;
  groupId++;
  switch (kind) {
    case 'thorn1': { const a = rint(3); addThorn(a, z); flyLine(pick(others(a)), z + 9, z - 3, 0.8, 6); break; }
    case 'thorn2': {
      const f = rint(3); others(f).forEach((l) => addThorn(l, z)); flyLine(f, z + 7, z - 5, 0.8, 6); break;
    }
    case 'logFull': { addLog(0, 2, z, false, diff() > 0.3 && rng() < 0.45); flyArc(rint(3), z); break; }
    case 'logPart': {
      const left = rng() < 0.5; const a = left ? 0 : 1, b = left ? 1 : 2; addLog(a, b, z);
      flyArc(pick([a, b]), z); break;
    }
    case 'high': { addLog(0, 2, z, true); flyLine(rint(3), z + 5, z - 5, 0.38, 5); break; }
    case 'mixed': {
      const a = rint(3); addThorn(a, z);
      const o = others(a);
      if (o[1] - o[0] === 1) addLog(o[0], o[1], z); else { addLog(o[0], o[0], z); addLog(o[1], o[1], z); }
      flyArc(pick(o), z); break;
    }
    case 'highThorn': {
      addLog(0, 2, z, true); const a = rint(3); addThorn(a, z - 9);
      flyLine(pick(others(a)), z + 3, z - 12, 0.38, 6); extra = 9; break;
    }
    case 'thornLog': { // 가시덤불 → 곧바로 전체 통나무
      const a = rint(3); addThorn(a, z); addLog(0, 2, z - 10); flyArc(pick(others(a)), z - 10); extra = 10; break;
    }
    case 'breath': default: {
      const n = 10, start = rint(3); let lane = start, dir = rng() < 0.5 ? 1 : -1;
      for (let i = 0; i < n; i++) {
        if (i > 0 && i % 3 === 0) { if (lane + dir < 0 || lane + dir > 2) dir = -dir; lane += dir; }
        addFly(LANES[lane], 0.8, z - i * 2.4);
      }
      extra = 12; break;
    }
  }
  lastKind = kind;
  return extra;
}
function spawnRow(z) {
  if (introQueue.length) return makePattern(introQueue.shift(), z);
  const d = diff();
  const opts = [['thorn1', 3 - d], ['logFull', 2], ['high', 1.4 + d], ['breath', Math.max(0.35, 1.3 - d * 1.2)]];
  if (d > 0.1) opts.push(['thorn2', 1 + 2.4 * d]);
  if (d > 0.18) opts.push(['logPart', 1.4]);
  if (d > 0.3) opts.push(['mixed', 2.4 * d]);
  if (d > 0.45) opts.push(['highThorn', 1.8 * d]);
  if (d > 0.55) opts.push(['thornLog', 1.6 * d]);
  const pool = opts.filter(([k]) => k !== lastKind);
  let total = pool.reduce((s, o) => s + o[1], 0), r = rng() * total;
  for (const [k, w] of pool) { r -= w; if (r <= 0) return makePattern(k, z); }
  return makePattern(pool[0][0], z);
}
function rowGap() {
  const d = diff();
  const late = clamp((G.time - 150) / 60, 0, 1);
  const react = 1.45 - 0.6 * d - 0.13 * late;  // 줄 사이 시간 간격 (초)
  return Math.max(13, G.speed * react);
}

// ---------------------------------------------------------------- 진행
function clearWorld() {
  obstacles.forEach((o) => scene.remove(o.mesh));
  flies.forEach((f) => { scene.remove(f.mesh); flyPool.push(f.mesh); });
  obstacles = []; flies = []; groups.clear();
}
function startGame() {
  sfx.init();
  clearWorld();
  G.seed = FIXED_SEED ?? ((Math.random() * 1e9) | 0);
  rng = mulberry32(G.seed);
  Object.assign(G, {
    state: 'playing', time: 0, speed: baseSpeed(0), score: 0, bonus: 0, fireflies: 0, nearMisses: 0, perfects: 0,
    lane: 1, x: G.x, y: 0, vy: 0, airborne: false, slideT: 0, slideQueued: false, jumpBuffer: 0,
    hearts: MAX_HEARTS, invuln: 0, penalty: 0, combo: 0, comboTimer: 0, gauge: 0, dashT: 0, shake: 0, overT: 0,
  });
  G.startDist = G.dist;
  nextRowZ = foxZ() - 42;
  lastKind = '';
  introQueue = ['breath', 'thorn1', 'logFull', 'high'];
  fox.root.visible = true; fox.root.scale.setScalar(1);
  ui.title.classList.add('hidden'); ui.over.classList.add('hidden'); ui.pause.classList.add('hidden');
  ui.hud.classList.remove('hidden');
  ui.hearts.forEach((h) => h.classList.remove('lost'));
  sfx.start(); sfx.music(true);
  hideHint();
}
function gameOver() {
  G.state = 'over'; G.overT = 0;
  const finalScore = Math.floor(G.score);
  const isRecord = finalScore > best;
  if (isRecord) { best = finalScore; localStorage.setItem('moonfox_best', String(best)); }
  ui.finalScore.textContent = finalScore.toLocaleString('ko-KR');
  ui.finalFireflies.textContent = G.fireflies;
  ui.finalDist.textContent = Math.floor(G.dist - G.startDist).toLocaleString('ko-KR');
  const s = Math.floor(G.time); ui.finalTime.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  ui.finalNear.textContent = G.nearMisses;
  ui.finalPerfect.textContent = G.perfects;
  ui.newRecord.classList.toggle('hidden', !isRecord);
  ui.bestOver.textContent = `최고 기록 ${best.toLocaleString('ko-KR')}점`;
  sfx.over(); sfx.music(false);
  hideHint();
  // 여우가 빛 조각으로 흩어짐
  const p = fox.root.position;
  burst(p.x, p.y + 0.7, p.z, 120, 5, 1.6, 1.2, 1.8, 3.0, -0.5);
}
function setPaused(on) {
  if (on && G.state === 'playing') { G.state = 'paused'; ui.pause.classList.remove('hidden'); sfx.suspend(); }
  else if (!on && G.state === 'paused') { G.state = 'playing'; ui.pause.classList.add('hidden'); sfx.resume(); lastFrame = performance.now(); }
}

function popup(text, cls = '') {
  const el = document.createElement('div');
  el.className = 'popup ' + cls; el.textContent = text;
  while (ui.popups.children.length >= 3) ui.popups.firstChild.remove();
  [...ui.popups.children].forEach((c) => { c.style.marginTop = `${(parseFloat(c.style.marginTop) || 0) - 30}px`; });
  ui.popups.appendChild(el);
  setTimeout(() => el.remove(), 950);
}
let hintTimer = 0;
function showHint(html, dur = 2.2) { ui.hint.innerHTML = html; ui.hint.classList.add('on'); hintTimer = dur; }
function hideHint() { ui.hint.classList.remove('on'); hintTimer = 0; }

// 행동
function act(action) {
  if (G.state !== 'playing') return;
  const prevLane = G.lane;
  switch (action) {
    case 'left': case 'right': {
      const nl = clamp(G.lane + (action === 'left' ? -1 : 1), 0, 2);
      if (nl === G.lane) return;
      G.lane = nl; sfx.lane();
      markNear((o) => o.lanes.includes(prevLane) && !o.lanes.includes(nl));
      break;
    }
    case 'jump':
      if (!G.airborne) doJump();
      else G.jumpBuffer = 0.16;
      break;
    case 'slide':
      if (G.airborne) { G.vy = Math.min(G.vy, -15); G.slideQueued = true; }
      else startSlide();
      break;
    case 'dash':
      if (G.gauge >= 1 && G.dashT <= 0) {
        G.dashT = DASH_TIME; G.gauge = 0; sfx.dash(); G.shake = Math.max(G.shake, 0.25);
        ui.dashfx.classList.add('on');
        const p = fox.root.position; burst(p.x, p.y + 0.6, p.z, 60, 6, 0.8, 1.2, 2.2, 3.0);
      }
      break;
  }
}
function doJump() {
  G.airborne = true; G.vy = JUMP_V; G.slideT = 0; G.jumpBuffer = 0; sfx.jump();
  markNear((o) => o.kind === 'log' && o.lanes.includes(G.lane));
}
function startSlide() {
  if (G.slideT <= 0) sfx.slide();
  G.slideT = SLIDE_T; G.slideQueued = false;
  markNear((o) => o.kind === 'high');
}
// 장애물에 닿기 직전(0.38초 이내) 피했다면 "아슬아슬" 후보로 표시
function markNear(pred) {
  const fz = foxZ();
  for (const o of obstacles) {
    if (o.hit || o.passed) continue;
    const ahead = fz - o.z;
    if (ahead > 0 && ahead / Math.max(1, G.speed) < NEAR_WINDOW && pred(o)) o.near = true;
  }
}

function foxBox() {
  const top = G.y + (G.slideT > 0 ? FOX_TOP_SLIDE : FOX_TOP);
  return { x0: G.x - FOX_HALF_W, x1: G.x + FOX_HALF_W, y0: G.y, y1: top };
}
function overlaps(o, fz, box) {
  if (Math.abs(o.z - fz) > o.depth / 2 + FOX_HALF_L) return false;
  if (box.x1 <= o.xmin || box.x0 >= o.xmax) return false;
  return box.y0 < o.vmax && box.y1 > o.vmin;
}

function hitFox(o) {
  o.hit = true;
  G.hearts--; G.invuln = 1.6; G.penalty = 0.32; G.combo = 0; G.comboTimer = 0; G.shake = 0.7;
  sfx.hit();
  ui.flash.classList.add('on'); setTimeout(() => ui.flash.classList.remove('on'), 60);
  const p = fox.root.position;
  burst(p.x, p.y + 0.6, p.z, 40, 4, 0.7, 3.0, 0.6, 0.9, 3);
  ui.hearts.forEach((h, i) => h.classList.toggle('lost', i >= G.hearts));
  popup('꼬리불이 꺼졌어요!', 'bad');
  if (G.hearts <= 0) gameOver();
}
function smash(o) {
  o.hit = true; o.smashed = true;
  scene.remove(o.mesh);
  const c = o.kind === 'thorn' ? [2.4, 0.6, 1.6] : [0.8, 2.0, 2.6];
  burst((o.xmin + o.xmax) / 2, 0.8, o.z, 45, 7, 0.8, c[0], c[1], c[2], 2);
  G.bonus += 30; sfx.smash(); popup('분쇄! +30', 'smash');
}

function updatePlay(dt) {
  G.time += dt;
  const d = diff();
  G.penalty = Math.max(0, G.penalty - dt * 0.25);
  const dashing = G.dashT > 0;
  const target = baseSpeed(G.time) * (1 - G.penalty) * (dashing ? 1.4 : 1);
  G.speed = damp(G.speed, target, 3, dt);
  G.dist += G.speed * dt;
  G.score = (G.dist - G.startDist) + G.bonus;
  sfx.setIntensity(d);

  // 수평 이동
  G.x = damp(G.x, LANES[G.lane], 16, dt);
  // 수직 이동
  if (G.airborne) {
    G.vy -= GRAVITY * dt; G.y += G.vy * dt;
    if (G.y <= 0) {
      G.y = 0; G.vy = 0; G.airborne = false; sfx.land();
      const p = fox.root.position; burst(p.x, 0.05, p.z, 8, 1.5, 0.4, 0.6, 0.9, 1.4);
      if (G.slideQueued) startSlide();
      else if (G.jumpBuffer > 0) doJump();
    }
  }
  G.jumpBuffer = Math.max(0, G.jumpBuffer - dt);
  G.slideT = Math.max(0, G.slideT - dt);
  G.invuln = Math.max(0, G.invuln - dt);
  if (G.dashT > 0) {
    G.dashT -= dt;
    if (G.dashT <= 0) { ui.dashfx.classList.remove('on'); popup('질주 종료', 'ff'); G.invuln = Math.max(G.invuln, 0.6); }
  }
  G.comboTimer -= dt;
  if (G.comboTimer <= 0 && G.combo > 0) G.combo = 0;

  // 생성
  const fz = foxZ();
  while (nextRowZ > fz - SPAWN_AHEAD) {
    const extra = spawnRow(nextRowZ);
    nextRowZ -= rowGap() + extra;
  }

  // 충돌
  const box = foxBox();
  for (const o of obstacles) {
    if (o.fall && o.fall.t < 1) {
      const tta = (fz - o.z) / Math.max(1, G.speed);
      if (o.fall.t < 0 && tta < 2.5) { o.fall.t = 0; sfx.creak(); }
      if (o.fall.t >= 0) {
        o.fall.t = Math.min(1, o.fall.t + dt / 0.75);
        const e = o.fall.t * o.fall.t;
        o.fall.pivot.rotation.z = o.fall.up * (1 - e);
        if (o.fall.t >= 1) {
          sfx.thud(); G.shake = Math.max(G.shake, 0.3);
          for (let i = 0; i < 24; i++) emit(o.xmin + vr() * (o.xmax - o.xmin), 0.15, o.z + (vr() - 0.5), (vr() - 0.5) * 2, 0.5 + vr() * 1.5, (vr() - 0.5) * 2, 0.8, 0.5, 0.55, 0.7, 1.5);
        }
      }
    }
    if (o.hit) continue;
    if (dashing && Math.abs(o.z - fz) < o.depth / 2 + 3 && box.x1 > o.xmin - 0.4 && box.x0 < o.xmax + 0.4) { smash(o); continue; }
    if (G.invuln <= 0 && overlaps(o, fz, box)) { hitFox(o); if (G.state !== 'playing') return; continue; }
    if (!o.passed && o.z > fz + o.depth / 2 + FOX_HALF_L) {
      o.passed = true;
      if (o.near) {
        G.nearMisses++; const pts = 100 * mult(); G.bonus += pts;
        popup(`아슬아슬! +${pts}`, 'near'); sfx.near();
        const p = fox.root.position; burst(p.x, p.y + 0.6, p.z + 0.5, 24, 3.5, 0.6, 0.8, 2.4, 3.0);
      }
    }
  }
  // 반딧불 수집
  const cy = G.y + (G.slideT > 0 ? 0.3 : 0.6);
  for (const f of flies) {
    if (f.taken) continue;
    if (dashing && f.z < fz + 1 && f.z > fz - 16) { // 질주 중 끌어당기기
      f.x = damp(f.x, G.x, 6, dt); f.baseY = damp(f.baseY, cy, 6, dt); f.z = damp(f.z, fz, 3, dt);
    }
    if (Math.abs(f.z - fz) < 0.95 && Math.abs(f.x - G.x) < 0.9 && Math.abs(f.y - cy) < 0.9) collect(f);
    else if (!f.missed && f.z > fz + 1.0) {
      f.missed = true;
      if (f.grp.got > 0 && !f.grp.broken) { f.grp.broken = true; if (G.combo >= 3) popup('연속 끊김', 'bad small'); G.combo = 0; }
    }
  }
  // 정리
  obstacles = obstacles.filter((o) => {
    if (o.z > fz + 14) { scene.remove(o.mesh); return false; }
    return true;
  });
  flies = flies.filter((f) => {
    if (f.taken || f.z > fz + 6) { scene.remove(f.mesh); flyPool.push(f.mesh); return false; }
    return true;
  });

  // 처음 만나는 장애물 안내
  {
    for (const o of obstacles) {
      const ahead = fz - o.z, key = o.fall ? 'fall' : o.kind;
      if (o.hit || ahead < 0 || ahead / G.speed > (o.fall ? 2.6 : 1.7) || hintsShown.has(key)) continue;
      hintsShown.add(key);
      if (key === 'fall') showHint('나무가 쓰러져요! <kbd>Space</kbd> 준비');
      else if (o.kind === 'thorn') showHint('가시덤불! <kbd>←</kbd><kbd>→</kbd> 로 피하세요');
      else if (o.kind === 'log') showHint('쓰러진 나무! <kbd>Space</kbd> 로 뛰어넘기');
      else if (o.kind === 'high') showHint('높은 나무! <kbd>↓</kbd> 로 미끄러져 통과');
      break;
    }
  }
  if (G.gauge >= 1 && !hintsShown.has('dash')) { hintsShown.add('dash'); showHint('정령 질주 준비! <kbd>Shift</kbd> 를 누르세요', 2.6); sfx.ready(); }
}
const mult = () => 1 + Math.min(4, Math.floor(G.combo / 8));
function collect(f) {
  f.taken = true;
  G.combo++; G.comboTimer = 4; G.fireflies++;
  const pts = 10 * mult() * (G.dashT > 0 ? 2 : 1);
  G.bonus += pts;
  if (G.dashT <= 0) {
    const before = G.gauge;
    G.gauge = Math.min(1, G.gauge + DASH_PER_FLY);
    if (before < 1 && G.gauge >= 1 && hintsShown.has('dash')) sfx.ready();
  }
  sfx.firefly(G.combo);
  burst(f.mesh.position.x, f.mesh.position.y, f.mesh.position.z, 10, 2.2, 0.45, 2.0, 2.6, 0.7);
  if (G.combo % 8 === 0 && G.combo <= 32) popup(`배율 ×${mult()}`, 'ff');
  f.grp.got++;
  if (f.grp.got === f.grp.total && !f.grp.broken && f.grp.total >= 5) {
    const pb = 50 * mult(); G.bonus += pb; G.perfects++; popup(`완벽! +${pb}`, 'perfect'); sfx.perfect();
  }
  if (!hintsShown.has('fly')) { hintsShown.add('fly'); showHint('반딧불을 모으면 <b>정령 질주</b> 게이지가 차요', 2.4); }
}

// ---------------------------------------------------------------- 연출 업데이트
const camPos = new THREE.Vector3(3, 1.6, -4), camLook = new THREE.Vector3();
const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3();
function updateVisuals(dt) {
  animT += dt;
  const fz = foxZ();
  const playing = G.state === 'playing' || G.state === 'over';
  // 여우
  const sliding = G.slideT > 0 && G.state === 'playing';
  fox.root.position.set(G.x, G.y, fz);
  const lean = LANES[G.lane] - G.x;
  fox.root.rotation.y = G.state === 'title' ? 0 : -lean * 0.22;
  fox.root.rotation.z = -lean * 0.08;
  const runSpeed = G.state === 'title' ? 7 : Math.max(G.speed, 0);
  fox.phase += dt * (6 + runSpeed * 0.42);
  const ph = fox.phase;
  if (G.airborne) {
    fox.legs.forEach((l, i) => { l.pivot.rotation.x = i < 2 ? -0.9 : 0.9; });
    fox.rig.rotation.x = clamp(-G.vy * 0.03, -0.35, 0.35);
    fox.rig.position.y = 0; fox.rig.scale.set(1, 1, 1);
  } else if (sliding) {
    fox.legs.forEach((l, i) => { l.pivot.rotation.x = i < 2 ? -1.3 : 1.3; });
    fox.rig.rotation.x = 0.05; fox.rig.position.y = -0.22; fox.rig.scale.set(1.12, 0.62, 1.15);
  } else {
    fox.legs.forEach((l) => { l.pivot.rotation.x = Math.sin(ph + l.ph) * 0.95; });
    fox.rig.position.y = Math.abs(Math.sin(ph)) * 0.07;
    fox.rig.rotation.x = Math.sin(ph * 2) * 0.03;
    fox.rig.scale.set(1, 1, 1);
  }
  fox.head.rotation.x = Math.sin(ph * 2 + 0.6) * 0.05;
  fox.tail.rotation.x = 0.35 + Math.sin(ph) * 0.12;
  fox.tail.rotation.y = Math.sin(animT * 2.4) * 0.25 + lean * 0.3;
  fox.segs.forEach((s, i) => { s.rotation.y = Math.sin(animT * 3 - i * 0.6) * 0.12; s.rotation.x = -0.12 + Math.sin(ph - i * 0.5) * 0.05; });
  const dashing = G.dashT > 0 && G.state === 'playing';
  fox.fur.emissiveIntensity = dashing ? 0.6 + Math.sin(animT * 20) * 0.15 : 0.22;
  fox.light.intensity = dashing ? 26 : 16;
  fox.halo.material.opacity = dashing ? 0.3 : 0.14 + Math.sin(animT * 3) * 0.03;
  if (G.state === 'playing') fox.root.visible = G.invuln > 0 && !dashing ? Math.floor(animT * 14) % 2 === 0 : true;
  if (G.state === 'over') fox.root.visible = G.overT < 0.15;
  // 꼬리 빛 자취
  if (fox.root.visible) {
    fox.tip.getWorldPosition(tmpV);
    const n = dashing ? 2 : 1;
    for (let i = 0; i < n; i++) {
      emit(tmpV.x + (vr() - 0.5) * 0.15, tmpV.y + (vr() - 0.5) * 0.15, tmpV.z, (vr() - 0.5) * 0.4, 0.2 + vr() * 0.3, -G.speed * 0.8,
        dashing ? 0.6 : 0.45, dashing ? 0.6 : 0.35, dashing ? 1.1 : 0.7, dashing ? 1.6 : 1.3);
    }
    if (dashing) { const sx = (vr() < 0.5 ? -1 : 1) * (1.8 + vr() * 3); emit(G.x + sx, 0.3 + vr() * 2.6, fz - 12 - vr() * 10, 0, 0, 30, 0.5, 0.45, 0.75, 1.1); } // 속도선 (화면 가장자리)
  }

  // 반딧불 흔들림
  for (const f of flies) {
    f.y = f.baseY + Math.sin(animT * 3 + f.ph) * 0.08;
    f.mesh.position.set(f.x, f.y, f.z);
    const s = 0.85 + Math.sin(animT * 7 + f.ph) * 0.15; f.mesh.children[1].scale.setScalar(s);
  }
  // 장애물 가시 깜빡임
  berryMat.color.setRGB(2.2 + Math.sin(animT * 5) * 0.5, 0.3, 0.45);

  // 카메라
  if (G.state === 'title') G.camBlend = 0;
  else G.camBlend = Math.min(1, G.camBlend + dt * 1.2);
  const cb = G.camBlend * G.camBlend * (3 - 2 * G.camBlend);
  const orbit = animT * 0.15;
  const titlePos = tmpV.set(G.x + Math.sin(orbit) * 1.5 + 2.6, 1.3, fz - 4.2 + Math.cos(orbit) * 0.6);
  const wide = camera.aspect > 1.3 ? 1 : 0; // 넓은 화면: 패널은 왼쪽, 여우는 오른쪽
  const titleLook = tmpV2.set(G.x - 0.3 + wide * 1.7, 0.8, fz + 0.2 + wide * 1.05);
  const runPos = new THREE.Vector3(G.x * 0.6, 2.55 + G.y * 0.35, fz + 5.4);
  const runLook = new THREE.Vector3(G.x * 0.72, 1.0 + G.y * 0.3, fz - 8);
  if (G.state === 'over') { runPos.y += Math.min(G.overT, 2) * 0.8; runPos.z += Math.min(G.overT, 2) * 1.2; }
  const wantPos = titlePos.lerp(runPos, cb), wantLook = titleLook.lerp(runLook, cb);
  if (G.state === 'title' || G.camBlend < 1) { camPos.copy(wantPos); } else { camPos.x = damp(camPos.x, wantPos.x, 8, dt); camPos.y = damp(camPos.y, wantPos.y, 8, dt); camPos.z = wantPos.z; }
  camLook.copy(wantLook);
  camera.position.copy(camPos);
  G.shake = Math.max(0, G.shake - dt * 1.6);
  if (G.shake > 0) {
    const s = G.shake * G.shake * 0.35;
    camera.position.x += (vr() - 0.5) * s; camera.position.y += (vr() - 0.5) * s;
  }
  camera.lookAt(camLook);
  const wantFov = (playing ? 60 + (G.speed - 12) * 0.38 : 50) + (dashing ? 8 : 0);
  camera.fov = damp(camera.fov, wantFov, 3, dt); camera.updateProjectionMatrix();

  // 원경·조명이 카메라를 따라감
  skyRig.position.copy(camera.position); sky.position.copy(camera.position);
  moonLight.position.set(G.x - 18, 34, fz - 40);
  moonLight.target.position.set(G.x * 0.5, 0, fz - 6);
  // 땅 스크롤
  const gz = fz - GROUND_LEN / 2 + 30;
  path.position.z = grass.position.z = gz;
  pathTex.offset.y = -gz * (GROUND_LEN / 8) / GROUND_LEN;
  grassTex.offset.y = -gz * (GROUND_LEN / 10) / GROUND_LEN;
  // 나무 재배치
  const behind = camera.position.z + 12;
  for (let i = 0; i < TREE_N; i++) if (trees[i].z > behind) placeTree(i, trees[i].z - TREE_SPAN);
  for (let i = 0; i < MUSH_N; i++) if (mushes[i].z > behind) placeMush(i, mushes[i].z - TREE_SPAN);
  for (let i = 0; i < MOTE_N; i++) {
    const m = moteData[i];
    if (m.z > behind) m.z -= 200;
    motePos[i * 3] = m.x + Math.sin(animT * 0.7 + m.p) * 0.6;
    motePos[i * 3 + 1] = m.y + Math.sin(animT * 1.1 + m.p * 2) * 0.4;
    motePos[i * 3 + 2] = m.z;
  }
  moteGeo.attributes.position.needsUpdate = true;
  updateParticles(dt);
}

// ---------------------------------------------------------------- HUD
let hudCache = {};
function setText(el, key, v) { if (hudCache[key] !== v) { hudCache[key] = v; el.textContent = v; } }
function updateHUD(dt) {
  if (G.state !== 'playing' && G.state !== 'paused') return;
  setText(ui.score, 'score', Math.floor(G.score).toLocaleString('ko-KR'));
  setText(ui.fireflies, 'ff', String(G.fireflies));
  setText(ui.dist, 'dist', Math.floor(G.dist - G.startDist).toLocaleString('ko-KR'));
  setText(ui.speed, 'spd', `${Math.round(G.speed * 3.6)} km/h`);
  const comboOn = G.combo >= 3;
  ui.combo.classList.toggle('on', comboOn);
  if (comboOn) { const html = `반딧불 연속 <b>${G.combo}</b> · 배율 ×${mult()}`; if (hudCache.combo !== html) { hudCache.combo = html; ui.combo.innerHTML = html; } }
  const dashing = G.dashT > 0;
  const pct = dashing ? (G.dashT / DASH_TIME) * 100 : G.gauge * 100;
  ui.dashFill.style.width = `${pct.toFixed(1)}%`;
  ui.dash.classList.toggle('ready', !dashing && G.gauge >= 1);
  ui.dash.classList.toggle('active', dashing);
  setText(ui.dashLabel, 'dl', dashing ? '정령 질주 중! 장애물을 부숴요' : G.gauge >= 1 ? '정령 질주 준비! Shift / E' : '정령 질주 · 반딧불을 모으세요');
  if (hintTimer > 0) { hintTimer -= dt; if (hintTimer <= 0) hideHint(); }
}

// ---------------------------------------------------------------- 루프
const STEP = 1 / 60;
function tick(dt) {
  if (G.state === 'playing') updatePlay(dt);
  else if (G.state === 'title') G.dist += 7 * dt;
  else if (G.state === 'over') { G.overT += dt; G.speed = damp(G.speed, 0, 2.5, dt); G.dist += G.speed * dt; }
  if (G.state !== 'paused') updateVisuals(dt);
  updateHUD(dt);
  if (G.state === 'over' && G.overT > 1.1 && ui.over.classList.contains('hidden')) {
    ui.hud.classList.add('hidden'); ui.over.classList.remove('hidden');
    ui.dashfx.classList.remove('on');
    $('restart-btn').focus({ preventScroll: true });
  }
}
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000); lastFrame = now;
  tick(dt);
  composer.render();
}
function onResize() {
  const w = window.innerWidth, h = window.innerHeight;
  camera.aspect = w / h; camera.updateProjectionMatrix();
  renderer.setSize(w, h); composer.setSize(w, h); bloom.setSize(w, h);
}
window.addEventListener('resize', onResize);

// ---------------------------------------------------------------- 입력
const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', ArrowDown: 'slide', KeyS: 'slide',
  ShiftLeft: 'dash', ShiftRight: 'dash', KeyE: 'dash',
};
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyM') { const m = sfx.toggleMute(); popup(m ? '소리 끔' : '소리 켬'); return; }
  if (G.state === 'title' || (G.state === 'over' && G.overT > 1.4)) {
    if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); if (!e.repeat) startGame(); }
    return;
  }
  if (e.code === 'KeyP' || e.code === 'Escape') { setPaused(G.state === 'playing'); return; }
  if (G.state === 'paused' && (e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); setPaused(false); return; }
  const a = KEYMAP[e.code];
  if (a) { e.preventDefault(); if (!e.repeat) act(a); }
});
const canvas = renderer.domElement;
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('pointerdown', (e) => {
  if (G.state !== 'playing') return;
  e.preventDefault();
  if (e.button === 2) return act('slide');
  if (e.button === 1) return act('dash');
  const w = window.innerWidth;
  if (e.clientX < w / 3) act('left');
  else if (e.clientX > (w * 2) / 3) act('right');
  else act('jump');
});
canvas.addEventListener('auxclick', (e) => e.preventDefault());
ui.dash.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); act('dash'); });
$('start-btn').addEventListener('click', () => { if (G.state === 'title') startGame(); });
$('restart-btn').addEventListener('click', () => { if (G.overT > 1.4) startGame(); });
$('resume-btn').addEventListener('click', () => setPaused(false));
ui.pause.addEventListener('pointerdown', (e) => { if (e.target === ui.pause) setPaused(false); });
document.addEventListener('visibilitychange', () => { if (document.hidden) setPaused(true); });
window.addEventListener('blur', () => setPaused(true));

// ---------------------------------------------------------------- 시작
ui.bestTitle.textContent = best > 0 ? `최고 기록 ${best.toLocaleString('ko-KR')}점` : '';
ui.loading.remove();
ui.title.classList.remove('hidden');
window.__gameReady = true;
clearTimeout(window.__bootTimer);
$('start-btn').focus({ preventScroll: true });
if (!MANUAL) renderer.setAnimationLoop(frame);
else composer.render();

// 자동 테스트용 훅 (게임 플레이에는 영향 없음)
window.__game = {
  get G() { return G; },
  start: startGame,
  act,
  advance(ms, render = true) { const n = Math.round(ms / 1000 / STEP); for (let i = 0; i < n; i++) tick(STEP); if (render) composer.render(); },
  render() { composer.render(); },
  snapshot() {
    const fz = foxZ();
    return {
      state: G.state, time: +G.time.toFixed(2), speed: +G.speed.toFixed(2), score: Math.floor(G.score), hearts: G.hearts,
      fireflies: G.fireflies, lane: G.lane, x: +G.x.toFixed(2), y: +G.y.toFixed(2), sliding: G.slideT > 0, airborne: G.airborne,
      gauge: +G.gauge.toFixed(2), dashT: +G.dashT.toFixed(2), near: G.nearMisses, perfects: G.perfects, combo: G.combo, invuln: +G.invuln.toFixed(2),
      obstacles: obstacles.filter((o) => !o.hit && !o.passed).map((o) => ({ kind: o.kind, ahead: +(fz - o.z).toFixed(2), lanes: o.lanes, fall: o.fall ? +o.fall.t.toFixed(2) : undefined })),
      flies: flies.filter((f) => !f.taken).map((f) => ({ ahead: +(fz - f.z).toFixed(2), x: +f.x.toFixed(2), y: +f.y.toFixed(2) })),
    };
  },
};
