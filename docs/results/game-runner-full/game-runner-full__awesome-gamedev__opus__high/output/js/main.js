// main.js — 달빛 여우: three.js 3D 러너 (첫 플레이어블 빌드)
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Course, speedAt, TUNING, EMPTY, LOG, BRANCH, ROCK, DEPTH, mulberry32 } from './course.js';
import { Sound } from './audio.js';

// ───────────────────────── 기본 수치 ─────────────────────────
const CFG = {
  laneW: 2.5, laneTime: 0.15,
  jumpH: 1.6, jumpT: 0.6, jumpBuffer: 0.12,
  slideT: 0.7, fastFall: 22,
  lives: 3, invuln: 1.5,
  hitStop: 0.08, shakeT: 0.25, shakeAmp: 0.35,
  powerT: 5, powerWarn: 1,
  comboWindow: 1.0, fireScore: 10,
  camBack: 6, camHeight: 3, fovMin: 60, fovMax: 72,
  fogNear: 40, fogFar: 105, // 카메라 기준 거리
  attractSpeed: 7,
};
const JUMP_V = (4 * CFG.jumpH) / CFG.jumpT;          // 10.67 m/s
const GRAVITY = (8 * CFG.jumpH) / (CFG.jumpT ** 2);  // 35.6 m/s²
const FOX_HALF = 0.4;  // 판정 반길이(z)
const FOX_HALF_W = 0.3;
const STAND_H = 1.0, SLIDE_H = 0.48;

const COL = {
  navy: new THREE.Color(0x1b2a4a), shadow: new THREE.Color(0x0f1d1a),
  moon: new THREE.Color(0xcfe3ff), fire: new THREE.Color(0xffd86b),
};

const params = new URLSearchParams(location.search);
const DEBUG = params.has('debug');
let timeScale = DEBUG && params.get('ts') ? Number(params.get('ts')) : 1;
const BEST_KEY = 'moonfox.best.v1';
const isTouch = matchMedia('(hover: none)').matches;

const $ = (id) => document.getElementById(id);
const ui = {
  hud: $('hud'), score: $('score'), best: $('best'), lives: $('lives'), power: $('power'), powerTime: $('powerTime'),
  powerFill: $('powerFill'), combo: $('combo'), comboMul: $('comboMul'), comboCount: $('comboCount'), comboFill: $('comboFill'),
  hint: $('hint'), toast: $('toast'), speed: $('speed'), time: $('time'), sound: $('sound'), flash: $('flash'), powerTint: $('powerTint'),
  title: $('title'), titleBest: $('titleBest'), pause: $('pause'), gameover: $('gameover'),
  finalScore: $('finalScore'), finalBest: $('finalBest'), newRecord: $('newRecord'),
  stDist: $('stDist'), stFire: $('stFire'), stCombo: $('stCombo'), stTime: $('stTime'), restartHint: $('restartHint'),
};

// ───────────────────────── 렌더러 · 씬 ─────────────────────────
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
const PR = Math.min(window.devicePixelRatio || 1, 1.5);
renderer.setPixelRatio(PR);
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.05;
$('app').appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(COL.navy, CFG.fogNear, CFG.fogFar);
scene.background = COL.navy.clone();

const camera = new THREE.PerspectiveCamera(CFG.fovMin, innerWidth / innerHeight, 0.1, 700);

const rt = new THREE.WebGLRenderTarget(innerWidth * PR, innerHeight * PR, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.setPixelRatio(PR);
composer.setSize(innerWidth, innerHeight);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.85, 0.55, 1.0);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ───────────────────────── 텍스처 (캔버스 생성) ─────────────────────────
function canvasTex(w, h, draw, repeat = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  t.anisotropy = 4;
  return t;
}
const rnd = Math.random;
function dots(g, w, h, n, colors, rmin, rmax) {
  for (let i = 0; i < n; i++) {
    const x = rnd() * w, y = rnd() * h, r = rmin + rnd() * (rmax - rmin);
    g.fillStyle = colors[Math.floor(rnd() * colors.length)];
    for (const oy of [-h, 0, h]) { g.beginPath(); g.ellipse(x, y + oy, r, r * 0.8, 0, 0, Math.PI * 2); g.fill(); }
  }
}
const pathTex = canvasTex(256, 512, (g, w, h) => {
  g.fillStyle = '#6d6656'; g.fillRect(0, 0, w, h);
  dots(g, w, h, 2600, ['#625b4c', '#77705f', '#5a5446', '#807866'], 1, 3);
  dots(g, w, h, 90, ['#9a937f', '#8a8473', '#a7a391'], 2, 5);
  // 차선 경계: 달빛 받은 자갈 줄 (x = ±1.25m, 길 폭 8.6m)
  for (const u of [0.5 - 1.25 / 8.6, 0.5 + 1.25 / 8.6]) {
    for (let y = 0; y < h; y += 9) {
      g.fillStyle = 'rgba(200,215,235,0.55)';
      g.beginPath(); g.ellipse(u * w + (rnd() - 0.5) * 3, y + rnd() * 4, 2.2, 1.6, 0, 0, Math.PI * 2); g.fill();
    }
  }
  // 바깥 차선 가장자리 밝은 바퀴자국 느낌
  for (const u of [0.5 - 3.75 / 8.6, 0.5 + 3.75 / 8.6]) {
    g.fillStyle = 'rgba(150,160,170,0.18)'; g.fillRect(u * w - 3, 0, 6, h);
  }
  // 가장자리는 풀숲으로 어둡게
  const gr = g.createLinearGradient(0, 0, w, 0);
  gr.addColorStop(0, 'rgba(15,29,26,1)'); gr.addColorStop(0.07, 'rgba(15,29,26,0.0)');
  gr.addColorStop(0.93, 'rgba(15,29,26,0.0)'); gr.addColorStop(1, 'rgba(15,29,26,1)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
pathTex.repeat.set(1, 20 / 17.2);
const grassTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#16291f'; g.fillRect(0, 0, w, h);
  dots(g, w, h, 1800, ['#12241b', '#1b3326', '#0f1d1a', '#203a2b'], 1, 4);
});
grassTex.repeat.set(30, 5);
const radialTex = canvasTex(128, 128, (g, w) => {
  const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
}, false);

// ───────────────────────── 하늘 · 빛 ─────────────────────────
const skyGroup = new THREE.Group();
scene.add(skyGroup);
const moonDir = new THREE.Vector3(-0.32, 0.38, -1).normalize();
{
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      uTop: { value: new THREE.Color(0x070d1c) }, uHorizon: { value: COL.navy.clone() },
      uMoonDir: { value: moonDir }, uGlow: { value: new THREE.Color(0x8fb0e0) },
    },
    vertexShader: `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 uTop; uniform vec3 uHorizon; uniform vec3 uMoonDir; uniform vec3 uGlow; varying vec3 vDir;
      void main(){ vec3 d = normalize(vDir); float h = clamp(d.y, 0.0, 1.0);
        vec3 c = mix(uHorizon, uTop, pow(h, 0.5));
        float m = max(dot(d, uMoonDir), 0.0);
        c += uGlow * (pow(m, 40.0) * 0.5 + pow(m, 6.0) * 0.12);
        gl_FragColor = vec4(c, 1.0); }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), skyMat);
  sky.renderOrder = -10;
  skyGroup.add(sky);

  const starGeo = new THREE.BufferGeometry();
  const sp = [];
  for (let i = 0; i < 700; i++) {
    const th = rnd() * Math.PI * 2, y = 0.08 + rnd() * 0.92, r = Math.sqrt(1 - y * y);
    sp.push(Math.cos(th) * r * 450, y * 450, Math.sin(th) * r * 450);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  skyGroup.add(new THREE.Points(starGeo, new THREE.PointsMaterial({
    color: 0xcfe3ff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.75, depthWrite: false,
  })));

  const moon = new THREE.Mesh(new THREE.SphereGeometry(16, 32, 16),
    new THREE.MeshBasicMaterial({ color: COL.moon.clone().multiplyScalar(2.2), fog: false }));
  moon.position.copy(moonDir).multiplyScalar(420);
  skyGroup.add(moon);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex, color: 0x9fbfff, transparent: true, opacity: 0.35,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  halo.scale.setScalar(150); halo.position.copy(moon.position).multiplyScalar(0.98);
  skyGroup.add(halo);
}
scene.add(new THREE.HemisphereLight(0x5f7fb8, 0x0f1d1a, 1.25));
const keyLight = new THREE.DirectionalLight(0xcfe3ff, 2.1);
keyLight.position.set(-5, 10, 9);
scene.add(keyLight);
const rimLight = new THREE.DirectionalLight(0x9fc0ff, 1.4);
rimLight.position.set(4, 6, -12);
scene.add(rimLight);

// ───────────────────────── 공용 헬퍼 ─────────────────────────
function merge(geos) {
  return mergeGeometries(geos.map((g) => (g.index ? g.toNonIndexed() : g)));
}
const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, flatShading: true, ...extra });
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _e = new THREE.Euler();
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
function compose(x, y, z, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0) {
  _e.set(rx, ry, 0); _q.setFromEuler(_e); _p.set(x, y, z); _s.set(sx, sy, sz);
  return _m.compose(_p, _q, _s);
}
function instanced(geo, mat, count) {
  const m = new THREE.InstancedMesh(geo, mat, count);
  m.frustumCulled = false;
  for (let i = 0; i < count; i++) m.setMatrixAt(i, ZERO);
  scene.add(m);
  return m;
}

// ───────────────────────── 숲길 조각 (오브젝트 풀) ─────────────────────────
const TILE_LEN = 20, NUM_TILES = 9;
const DECOR = { tree: 16, bush: 10, mush: 6, stone: 14, grass: 22 };
const pathMat = new THREE.MeshStandardMaterial({ map: pathTex, roughness: 1, color: 0xa3abba });
const groundMat = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 });
const pathGeo = new THREE.PlaneGeometry(8.6, TILE_LEN).rotateX(-Math.PI / 2);
const groundGeo = new THREE.PlaneGeometry(140, TILE_LEN).rotateX(-Math.PI / 2);

const trunkGeo = new THREE.CylinderGeometry(0.22, 0.4, 4.4, 6).translate(0, 2.2, 0);
const canopyGeo = merge([
  new THREE.ConeGeometry(2.3, 3.4, 7).translate(0, 4.2, 0),
  new THREE.ConeGeometry(1.85, 3.0, 7).translate(0, 5.8, 0),
  new THREE.ConeGeometry(1.3, 2.6, 7).translate(0, 7.3, 0),
]);
const bushGeo = merge([
  new THREE.IcosahedronGeometry(0.7, 0).translate(0, 0.45, 0),
  new THREE.IcosahedronGeometry(0.5, 0).translate(0.55, 0.35, 0.2),
  new THREE.IcosahedronGeometry(0.45, 0).translate(-0.5, 0.3, -0.15),
]);
const mushGeo = merge([
  new THREE.CylinderGeometry(0.05, 0.07, 0.25, 5).translate(0, 0.12, 0),
  new THREE.SphereGeometry(0.14, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 0.24, 0),
]);
const stoneGeo = new THREE.DodecahedronGeometry(0.25, 0);
const grassGeo = merge([
  new THREE.ConeGeometry(0.06, 0.55, 3).translate(0, 0.27, 0),
  new THREE.ConeGeometry(0.05, 0.45, 3).rotateZ(0.3).translate(0.1, 0.2, 0.03),
  new THREE.ConeGeometry(0.05, 0.4, 3).rotateZ(-0.35).translate(-0.1, 0.18, -0.02),
]);
const decor = {
  trunk: instanced(trunkGeo, std(0x2a2523), NUM_TILES * DECOR.tree),
  canopy: instanced(canopyGeo, std(0xffffff), NUM_TILES * DECOR.tree),
  bush: instanced(bushGeo, std(0x1c3a2c), NUM_TILES * DECOR.bush),
  mush: instanced(mushGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(0x9fdcff).multiplyScalar(1.6) }), NUM_TILES * DECOR.mush),
  stone: instanced(stoneGeo, std(0x6b7385), NUM_TILES * DECOR.stone),
  grass: instanced(grassGeo, std(0x2c5a3c), NUM_TILES * DECOR.grass),
};
const _c = new THREE.Color();
const tiles = [];
for (let i = 0; i < NUM_TILES; i++) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(pathGeo, pathMat));
  const gr = new THREE.Mesh(groundGeo, groundMat); gr.position.y = -0.03; g.add(gr);
  scene.add(g);
  tiles.push({ group: g, d0: 0, index: i });
}
function fillTile(tile) {
  const i = tile.index, d0 = tile.d0;
  tile.group.position.z = -(d0 + TILE_LEN / 2);
  const side = () => (rnd() < 0.5 ? -1 : 1);
  for (let k = 0; k < DECOR.tree; k++) {
    const s = side(), x = s * (7.6 + Math.pow(rnd(), 1.4) * 33), z = -(d0 + rnd() * TILE_LEN);
    const sc = 0.8 + rnd() * 0.8, ry = rnd() * 6;
    const id = i * DECOR.tree + k;
    decor.trunk.setMatrixAt(id, compose(x, 0, z, ry, sc));
    decor.canopy.setMatrixAt(id, compose(x, 0, z, ry, sc * (0.9 + rnd() * 0.25), sc, sc));
    _c.setHSL(0.42 + rnd() * 0.1, 0.35 + rnd() * 0.15, 0.1 + rnd() * 0.06);
    decor.canopy.setColorAt(id, _c);
  }
  for (let k = 0; k < DECOR.bush; k++) {
    const x = side() * (4.9 + rnd() * 6);
    decor.bush.setMatrixAt(i * DECOR.bush + k, compose(x, 0, -(d0 + rnd() * TILE_LEN), rnd() * 6, 0.6 + rnd() * 0.7));
  }
  for (let k = 0; k < DECOR.mush; k++) {
    const x = side() * (4.5 + rnd() * 2.5);
    decor.mush.setMatrixAt(i * DECOR.mush + k, compose(x, 0, -(d0 + rnd() * TILE_LEN), 0, 0.7 + rnd() * 0.8));
  }
  for (let k = 0; k < DECOR.stone; k++) {
    const x = side() * (4.25 + rnd() * 0.6);
    decor.stone.setMatrixAt(i * DECOR.stone + k, compose(x, 0.05, -(d0 + rnd() * TILE_LEN), rnd() * 6, 0.5 + rnd() * 0.9, 0.4 + rnd() * 0.5, 0.6 + rnd()));
  }
  for (let k = 0; k < DECOR.grass; k++) {
    const x = side() * (4.3 + rnd() * 9);
    decor.grass.setMatrixAt(i * DECOR.grass + k, compose(x, 0, -(d0 + rnd() * TILE_LEN), rnd() * 6, 0.8 + rnd() * 0.9));
  }
  for (const m of Object.values(decor)) m.instanceMatrix.needsUpdate = true;
  if (decor.canopy.instanceColor) decor.canopy.instanceColor.needsUpdate = true;
}
function layoutTiles(W) {
  tiles.forEach((t, k) => { t.d0 = Math.floor(W / TILE_LEN) * TILE_LEN - TILE_LEN + k * TILE_LEN; fillTile(t); });
}
function recycleTiles(W) {
  for (const t of tiles) {
    if (t.d0 + TILE_LEN < W - 14) { t.d0 += NUM_TILES * TILE_LEN; fillTile(t); }
  }
}

// ───────────────────────── 장애물 풀 (인스턴싱) ─────────────────────────
const hullMat = new THREE.MeshBasicMaterial({ color: 0xcfe3ff, side: THREE.BackSide });
class ObstaclePool {
  constructor(parts, cap) {
    this.parts = parts.map((p) => ({ mesh: instanced(p.geo, p.mat, cap), hull: p.hull || null }));
    this.free = [];
    for (let i = cap - 1; i >= 0; i--) this.free.push(i);
  }
  alloc(x, z, ry = 0, sx = 1, sy = 1, sz = 1) {
    const i = this.free.pop();
    if (i === undefined) return -1;
    for (const p of this.parts) {
      const h = p.hull;
      compose(x, 0, z, ry, sx * (h ? h[0] : 1), sy * (h ? h[1] : 1), sz * (h ? h[2] : 1));
      p.mesh.setMatrixAt(i, _m);
      p.mesh.instanceMatrix.needsUpdate = true;
    }
    return i;
  }
  release(i) {
    if (i < 0) return;
    for (const p of this.parts) { p.mesh.setMatrixAt(i, ZERO); p.mesh.instanceMatrix.needsUpdate = true; }
    this.free.push(i);
  }
}
function logGeo(len, r) { return new THREE.CylinderGeometry(r, r * 1.04, len, 12).rotateZ(Math.PI / 2).translate(0, r, 0); }
function logEnds(len, r) { return new THREE.CylinderGeometry(r * 0.8, r * 0.8, len + 0.04, 12).rotateZ(Math.PI / 2).translate(0, r, 0); }
const barkMat = std(0x5a4636), woodEndMat = std(0xc9a477), leafMat = std(0x2f6044), mossMat = std(0x3d6a3e), rockMat = std(0x707a8c);
const vineMat = std(0x37583f);
function branchGeo(len) {
  // 머리 높이에 걸린 가지: 줄기 + 잎 뭉치 (아래끝 ≈ 0.95m)
  const parts = [new THREE.CylinderGeometry(0.15, 0.2, len, 7).rotateZ(Math.PI / 2).translate(0, 1.5, 0)];
  const n = Math.round(len / 0.55);
  for (let i = 0; i < n; i++) {
    const x = -len / 2 + 0.3 + (i / (n - 1)) * (len - 0.6);
    const r = 0.26 + ((i * 37) % 7) / 50;
    parts.push(new THREE.IcosahedronGeometry(r, 0).translate(x, 1.3 + ((i * 13) % 5) / 40, ((i * 29) % 5 - 2) / 20));
  }
  return merge(parts);
}
function mossGeo(len) {
  // 아래로 늘어진 달빛 이끼 가닥: '위에 매달려 있다'는 신호
  const parts = [];
  const n = Math.round(len / 0.32);
  for (let i = 0; i < n; i++) {
    const x = -len / 2 + 0.2 + (i / (n - 1)) * (len - 0.4);
    const l = 0.3 + ((i * 17) % 5) / 18;
    parts.push(new THREE.ConeGeometry(0.05, l, 4).rotateX(Math.PI).translate(x, 1.2 - l / 2 + 0.12, ((i * 7) % 3 - 1) * 0.12));
  }
  return merge(parts);
}
function vineGeo(len) {
  return merge([
    new THREE.CylinderGeometry(0.07, 0.09, 7, 5).translate(-len / 2 + 0.08, 4.9, 0),
    new THREE.CylinderGeometry(0.07, 0.09, 7, 5).translate(len / 2 - 0.08, 4.9, 0),
  ]);
}
// 가지 밑 그림자: 몸통과 떨어져 있어 '떠 있다'는 걸 보여 준다
function shadowGeo(len) { return new THREE.PlaneGeometry(len, 1.3).rotateX(-Math.PI / 2).translate(0, 0.03, 0); }
const shadowMat = new THREE.MeshBasicMaterial({ map: radialTex, color: 0x000000, transparent: true, opacity: 0.6, depthWrite: false });
const hangMat = std(0xa9cbbb, { emissive: new THREE.Color(0x4f7a6a), emissiveIntensity: 0.6 });
const rockBody = new THREE.DodecahedronGeometry(1, 0).scale(1.05, 0.92, 0.78).translate(0, 0.88, 0);
const rockMoss = new THREE.DodecahedronGeometry(0.8, 0).scale(1.05, 0.32, 0.7).translate(0, 1.58, 0);
const HULL_LOG = [1.02, 1.13, 1.13], HULL_ROCK = [1.07, 1.06, 1.08], HULL_BR = [1.02, 1.06, 1.15];
const pools = {
  log: new ObstaclePool([
    { geo: logGeo(2.3, 0.43), mat: barkMat }, { geo: logEnds(2.3, 0.43), mat: woodEndMat }, { geo: logGeo(2.3, 0.43), mat: hullMat, hull: HULL_LOG },
  ], 24),
  log3: new ObstaclePool([
    { geo: logGeo(7.9, 0.45), mat: barkMat }, { geo: logEnds(7.9, 0.45), mat: woodEndMat }, { geo: logGeo(7.9, 0.45), mat: hullMat, hull: HULL_LOG },
  ], 12),
  branch: new ObstaclePool([
    { geo: branchGeo(2.5), mat: leafMat }, { geo: vineGeo(2.5), mat: vineMat }, { geo: mossGeo(2.5), mat: hangMat },
    { geo: shadowGeo(2.5), mat: shadowMat }, { geo: branchGeo(2.5), mat: hullMat, hull: HULL_BR },
  ], 24),
  branch3: new ObstaclePool([
    { geo: branchGeo(7.9), mat: leafMat }, { geo: vineGeo(7.9), mat: vineMat }, { geo: mossGeo(7.9), mat: hangMat },
    { geo: shadowGeo(7.9), mat: shadowMat }, { geo: branchGeo(7.9), mat: hullMat, hull: HULL_BR },
  ], 12),
  rock: new ObstaclePool([
    { geo: rockBody, mat: rockMat }, { geo: rockMoss, mat: mossMat }, { geo: rockBody, mat: hullMat, hull: HULL_ROCK },
  ], 40),
};

// ───────────────────────── 빛나는 점 (반딧불 후광 · 주변 반딧불) ─────────────────────────
const pointUniforms = [];
function glowPoints(count, color, { drift = 0, additive = true } = {}) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(count), 1).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('aBright', new THREE.BufferAttribute(new Float32Array(count), 1).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('aColor', new THREE.BufferAttribute(new Float32Array(count * 3).fill(1), 3).setUsage(THREE.DynamicDrawUsage));
  const ph = new Float32Array(count); for (let i = 0; i < count; i++) ph[i] = rnd();
  geo.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
  const uniforms = {
    uTime: { value: 0 }, uScale: { value: 500 }, uColor: { value: color.clone() },
    uFogNear: { value: CFG.fogNear * 0.7 }, uFogFar: { value: CFG.fogFar }, uDrift: { value: drift },
    uFlicker: { value: drift > 0 ? 1 : 0.35 },
  };
  pointUniforms.push(uniforms);
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, fog: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    vertexShader: `
      uniform float uTime, uScale, uFogNear, uFogFar, uDrift, uFlicker;
      attribute float aSize, aBright, aPhase; attribute vec3 aColor;
      varying float vA; varying vec3 vC;
      void main(){
        vec3 p = position;
        p.x += sin(uTime*0.7 + aPhase*19.0) * uDrift;
        p.y += sin(uTime*0.9 + aPhase*31.0) * uDrift * 0.6;
        p.z += cos(uTime*0.5 + aPhase*23.0) * uDrift;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float depth = max(-mv.z, 0.1);
        float fl = 1.0 - uFlicker * (0.5 + 0.5 * sin(uTime * (1.7 + aPhase * 2.5) + aPhase * 40.0));
        vA = aBright * fl * (1.0 - 0.92 * smoothstep(uFogNear, uFogFar, depth));
        vC = aColor;
        gl_PointSize = aSize * uScale / depth;
      }`,
    fragmentShader: `
      uniform vec3 uColor; varying float vA; varying vec3 vC;
      void main(){
        float d = length(gl_PointCoord - 0.5) * 2.0;
        float a = exp(-d * d * 4.0) * 0.55 + smoothstep(0.32, 0.0, d);
        a *= vA;
        if (a < 0.004) discard;
        gl_FragColor = vec4(uColor * vC, a);
      }`,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  scene.add(pts);
  return pts;
}

// 주변을 떠다니는 반딧불(배경)
const AMBIENT = 180;
const ambient = glowPoints(AMBIENT, COL.fire.clone().multiplyScalar(1.6), { drift: 0.7 });
const ambientD = new Float32Array(AMBIENT);
function placeAmbient(i, W, anywhere) {
  const pos = ambient.geometry.attributes.position;
  const s = rnd() < 0.5 ? -1 : 1;
  const d = anywhere ? W - 10 + rnd() * 120 : W + 80 + rnd() * 40;
  ambientD[i] = d;
  pos.setXYZ(i, s * (4.5 + Math.pow(rnd(), 1.5) * 22), 0.4 + rnd() * 3.8, -d);
  ambient.geometry.attributes.aSize.setX(i, 0.22 + rnd() * 0.3);
  ambient.geometry.attributes.aBright.setX(i, 0.5 + rnd() * 0.6);
}
function initAmbient(W) {
  for (let i = 0; i < AMBIENT; i++) placeAmbient(i, W, true);
  for (const k of ['position', 'aSize', 'aBright']) ambient.geometry.attributes[k].needsUpdate = true;
}
function updateAmbient(W) {
  let dirty = false;
  for (let i = 0; i < AMBIENT; i++) if (ambientD[i] < W - 10) { placeAmbient(i, W, false); dirty = true; }
  if (dirty) for (const k of ['position', 'aSize', 'aBright']) ambient.geometry.attributes[k].needsUpdate = true;
}

// 수집용 반딧불: 인스턴싱한 심 + 후광 점
const FF_CAP = 220;
const ffCore = instanced(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: COL.fire.clone().multiplyScalar(4) }), FF_CAP);
const ffHalo = glowPoints(FF_CAP, COL.fire.clone().multiplyScalar(2.2));
const ffFree = []; for (let i = FF_CAP - 1; i >= 0; i--) ffFree.push(i);

// 달의 가호 구슬
const orb = new THREE.Group();
{
  orb.add(new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 14), new THREE.MeshBasicMaterial({ color: COL.moon.clone().multiplyScalar(3) })));
  const ringMat = new THREE.MeshBasicMaterial({ color: COL.moon.clone().multiplyScalar(1.8) });
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.035, 6, 40), ringMat);
  const r2 = r1.clone(); r2.rotation.x = Math.PI / 2;
  orb.add(r1, r2);
  const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex, color: 0xcfe3ff, transparent: true, opacity: 0.8,
    blending: THREE.AdditiveBlending, depthWrite: false }));
  h.scale.setScalar(2.6); orb.add(h);
  orb.visible = false;
  scene.add(orb);
}

// ───────────────────────── 파티클 ─────────────────────────
class Particles {
  constructor(cap, color, additive) {
    this.cap = cap;
    this.pts = glowPoints(cap, color, { additive });
    this.pts.material.uniforms.uFlicker.value = 0;
    this.v = new Float32Array(cap * 3);
    this.life = new Float32Array(cap); this.max = new Float32Array(cap); this.size0 = new Float32Array(cap);
    this.grav = new Float32Array(cap); this.bright = new Float32Array(cap);
    this.next = 0; this.live = 0;
  }
  emit(x, y, z, vx, vy, vz, life, size, r = 1, g = 1, b = 1, grav = 0, bright = 1) {
    const i = this.next; this.next = (this.next + 1) % this.cap;
    const a = this.pts.geometry.attributes;
    a.position.setXYZ(i, x, y, z); a.aColor.setXYZ(i, r, g, b);
    this.v[i * 3] = vx; this.v[i * 3 + 1] = vy; this.v[i * 3 + 2] = vz;
    this.life[i] = life; this.max[i] = life; this.size0[i] = size; this.grav[i] = grav; this.bright[i] = bright;
    this.live = Math.max(this.live, 1);
  }
  update(dt) {
    const a = this.pts.geometry.attributes, P = a.position.array;
    let any = false;
    for (let i = 0; i < this.cap; i++) {
      if (this.life[i] <= 0) { if (a.aBright.array[i] !== 0) { a.aBright.array[i] = 0; any = true; } continue; }
      any = true;
      this.life[i] -= dt;
      const k = Math.max(0, this.life[i] / this.max[i]);
      this.v[i * 3 + 1] -= this.grav[i] * dt;
      const drag = Math.exp(-2.5 * dt);
      this.v[i * 3] *= drag; this.v[i * 3 + 2] *= drag;
      P[i * 3] += this.v[i * 3] * dt; P[i * 3 + 1] = Math.max(0.02, P[i * 3 + 1] + this.v[i * 3 + 1] * dt); P[i * 3 + 2] += this.v[i * 3 + 2] * dt;
      a.aSize.array[i] = this.size0[i] * (0.4 + 0.6 * k);
      a.aBright.array[i] = this.bright[i] * k;
    }
    if (any) { a.position.needsUpdate = a.aSize.needsUpdate = a.aBright.needsUpdate = a.aColor.needsUpdate = true; }
  }
  clear() { this.life.fill(0); }
}
const glow = new Particles(360, new THREE.Color(1, 1, 1).multiplyScalar(2.2), true);
const dust = new Particles(260, new THREE.Color(0.55, 0.5, 0.44), false);

function burstFirefly(x, y, z) {
  for (let i = 0; i < 10; i++) {
    const a = rnd() * Math.PI * 2, u = rnd() * 2 - 1, s = 1.5 + rnd() * 2.5, r = Math.sqrt(1 - u * u);
    glow.emit(x, y, z, Math.cos(a) * r * s, u * s + 1, Math.sin(a) * r * s, 0.35 + rnd() * 0.3, 0.16 + rnd() * 0.12,
      1.0, 0.85, 0.42, -1.5, 1);
  }
}
function burstDust(x, z, n, spread = 1, up = 1.4) {
  for (let i = 0; i < n; i++) {
    dust.emit(x + (rnd() - 0.5) * 0.6, 0.08, z + (rnd() - 0.5) * 0.5, (rnd() - 0.5) * 3 * spread, 0.4 + rnd() * up, (rnd() * 0.5) * 2,
      0.35 + rnd() * 0.35, 0.35 + rnd() * 0.35, 1, 1, 1, 3, 0.8);
  }
}
function burstBreak(x, y, z, cell) {
  const wood = cell === ROCK ? [0.75, 0.8, 0.9] : cell === BRANCH ? [0.4, 0.75, 0.45] : [0.8, 0.6, 0.4];
  for (let i = 0; i < 18; i++) {
    dust.emit(x + (rnd() - 0.5) * 1.6, y + rnd() * 0.6, z, (rnd() - 0.5) * 6, 1 + rnd() * 4, -rnd() * 3,
      0.5 + rnd() * 0.4, 0.25 + rnd() * 0.25, wood[0] * 1.6, wood[1] * 1.6, wood[2] * 1.6, 9, 1);
  }
  for (let i = 0; i < 14; i++) {
    glow.emit(x + (rnd() - 0.5) * 1.4, y + rnd() * 0.8, z, (rnd() - 0.5) * 5, rnd() * 4, (rnd() - 0.5) * 4,
      0.4 + rnd() * 0.3, 0.15 + rnd() * 0.1, 0.8, 0.9, 1.0, 2, 0.9);
  }
}

// ───────────────────────── 여우 ─────────────────────────
const fox = { root: new THREE.Group(), pose: new THREE.Group(), legs: [], tail: new THREE.Group() };
const furMat = std(0xc3cfe4, { emissive: 0x000000, flatShading: false, roughness: 0.75 });
const darkMat = std(0x27324a, { flatShading: false });
const legMat = std(0x9aa7c2, { flatShading: false });
const creamMat = std(0xfff3df, { flatShading: false, emissive: 0x000000 });
const tailMat = std(0xe8f0ff, { emissive: new THREE.Color(0x8fb4ff), emissiveIntensity: 0.22, flatShading: false });
const tipMat = new THREE.MeshBasicMaterial({ color: COL.moon.clone().multiplyScalar(2.0) });
const eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xbfe8ff).multiplyScalar(2.2) });
{
  const { root, pose } = fox;
  root.add(pose);
  const sph = (r, sx, sy, sz, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); pose.add(m); return m; };
  sph(1, 0.3, 0.3, 0.56, furMat, 0, 0.6, 0);
  sph(1, 0.22, 0.24, 0.34, creamMat, 0, 0.53, -0.28);
  const head = new THREE.Group(); head.position.set(0, 0.9, -0.52); pose.add(head); fox.head = head;
  const hs = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), furMat); hs.scale.set(1, 0.9, 1.05); head.add(hs);
  const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), creamMat); cheek.position.set(0, -0.08, -0.1); cheek.scale.set(1.05, 0.7, 1); head.add(cheek);
  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.38, 10).rotateX(-Math.PI / 2), furMat); snout.position.set(0, -0.06, -0.33); head.add(snout);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), darkMat); nose.position.set(0, -0.05, -0.52); head.add(nose);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), eyeMat); eye.position.set(s * 0.11, 0.04, -0.21); head.add(eye);
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 6), furMat); ear.position.set(s * 0.13, 0.27, 0.02); ear.rotation.z = -s * 0.25; head.add(ear);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.12, 6), darkMat); tip.position.set(s * 0.165, 0.39, 0.02); tip.rotation.z = -s * 0.25; head.add(tip);
  }
  const legGeo = new THREE.CylinderGeometry(0.06, 0.045, 0.42, 6).translate(0, -0.21, 0);
  const pawGeo = new THREE.SphereGeometry(0.065, 6, 5).translate(0, -0.42, -0.02);
  for (const [x, z] of [[-0.15, -0.33], [0.15, -0.33], [-0.15, 0.33], [0.15, 0.33]]) {
    const g = new THREE.Group(); g.position.set(x, 0.44, z);
    g.add(new THREE.Mesh(legGeo, legMat), new THREE.Mesh(pawGeo, darkMat));
    pose.add(g); fox.legs.push(g);
  }
  const tail = fox.tail; tail.position.set(0, 0.66, 0.48); pose.add(tail);
  const t1 = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), tailMat); t1.scale.set(0.15, 0.15, 0.46); t1.position.set(0, 0, 0.42); tail.add(t1);
  const t2 = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), tipMat); t2.scale.set(0.11, 0.11, 0.17); t2.position.set(0, 0, 0.86); tail.add(t2);
  // 꼬리 빛이 땅에 번지는 무늬 (점광원 대신: 몸이 하얗게 날아가지 않게)
  fox.groundGlow = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 4).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: radialTex, color: 0x9fc0ff, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(fox.groundGlow);

  // 달의 가호 오라 (프레넬)
  fox.aura = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: COL.moon.clone().multiplyScalar(1.6) }, uAlpha: { value: 1 } },
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uAlpha; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 2.2); gl_FragColor = vec4(uColor, f * uAlpha); }`,
  }));
  fox.aura.scale.set(0.85, 0.85, 1.2); fox.aura.position.set(0, 0.62, 0); fox.aura.visible = false;
  root.add(fox.aura);

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.7).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: radialTex, color: 0x000000, transparent: true, opacity: 0.55, depthWrite: false }));
  shadow.position.y = 0.02; scene.add(shadow); fox.shadow = shadow;
  scene.add(root);
}

// ───────────────────────── 게임 상태 ─────────────────────────
const sound = new Sound();
let best = 0;
try { best = Number(localStorage.getItem(BEST_KEY)) || 0; } catch { best = 0; }

const G = {
  state: 'title', W: 0, runStart: 0, t: 0, speed: CFG.attractSpeed,
  score: 0, fireScore: 0, fireCount: 0, lives: CFG.lives, invuln: 0, power: 0,
  chain: 0, sinceCollect: 99, bestChain: 0, hitstop: 0, shake: 0, screenFlash: 0,
  nextOrbAt: 0, orbOut: false, speedLevel: 0, dyingT: 0, goTime: 0, newRecord: false, hits: 0,
  seed: 1, course: null,
};
const P = {
  lane: 1, x: 0, fromX: 0, toX: 0, laneT: 1, y: 0, vy: 0, grounded: true, slide: 0, jumpBuf: 0, slideQueued: false,
  sy: 1, sv: 0, phase: 0, bump: 0, bumpDir: 0, flash: 0, lean: 0, runDust: 0,
};
const rows = [];
const pickups = [];
const hintsShown = new Set();
let hintTimer = 0, toastTimer = 0;

function clearWorld() {
  for (const r of rows) releaseRow(r);
  rows.length = 0;
  for (const p of pickups) releasePickup(p);
  pickups.length = 0;
  orb.visible = false;
  glow.clear(); dust.clear();
}

function startRun() {
  if (G.state !== 'title' && G.state !== 'gameover') return;
  sound.unlock();
  clearWorld();
  G.seed = params.get('seed') ? Number(params.get('seed')) : (Math.random() * 1e9) >>> 0;
  G.course = new Course(G.seed, G.W);
  Object.assign(G, {
    state: 'playing', runStart: G.W, t: 0, score: 0, fireScore: 0, fireCount: 0, lives: CFG.lives, invuln: 0, power: 0,
    chain: 0, sinceCollect: 99, bestChain: 0, hitstop: 0, shake: 0, screenFlash: 0, orbOut: false,
    nextOrbAt: 20 + Math.random() * 10, speedLevel: 0, dyingT: 0, goTime: 0, newRecord: false, hits: 0,
  });
  Object.assign(P, { lane: 1, laneT: 1, fromX: P.x, toX: 0, y: 0, vy: 0, grounded: true, slide: 0, jumpBuf: 0, slideQueued: false, flash: 0 });
  P.laneT = 0; // 현재 x에서 가운데로 부드럽게
  fox.pose.rotation.set(0, 0, 0);
  fox.root.visible = true;
  ui.title.classList.add('hidden');
  ui.gameover.classList.add('hidden');
  ui.pause.classList.add('hidden');
  ui.hud.classList.remove('hidden');
  ui.restartBtn?.blur();
  renderLives();
  sound.start();
  sound.setMusicLevel(0.55);
}

function pauseGame() {
  if (G.state !== 'playing') return;
  G.state = 'paused';
  ui.pause.classList.remove('hidden');
  sound.setMusicLevel(0.15, 0.2);
}
function resumeGame() {
  if (G.state !== 'paused') return;
  G.state = 'playing';
  ui.pause.classList.add('hidden');
  sound.setMusicLevel(0.55, 0.3);
  lastTime = performance.now();
}

function die() {
  G.state = 'dying';
  G.dyingT = 0;
  sound.gameOver();
  sound.setMusicLevel(0.18, 0.8);
}
function showGameOver() {
  G.state = 'gameover';
  G.goTime = 0;
  G.score = Math.floor(G.W - G.runStart) + G.fireScore;
  const score = G.score;
  G.newRecord = score > best;
  if (G.newRecord) { best = score; try { localStorage.setItem(BEST_KEY, String(best)); } catch { /* 저장 불가 환경 */ } }
  ui.finalScore.textContent = score.toLocaleString('ko-KR');
  ui.finalBest.textContent = best.toLocaleString('ko-KR');
  ui.newRecord.classList.toggle('on', G.newRecord);
  ui.stDist.textContent = `${Math.floor(G.W - G.runStart).toLocaleString('ko-KR')}m`;
  ui.stFire.textContent = String(G.fireCount);
  ui.stCombo.textContent = `${G.bestChain}연속`;
  ui.stTime.textContent = fmtTime(G.t);
  ui.restartHint.style.opacity = 0.2;
  ui.gameover.classList.remove('hidden');
  ui.hud.classList.add('hidden');
  ui.titleBest.textContent = best.toLocaleString('ko-KR');
}

// ───────────────────────── 줄 · 픽업 생성/해제 ─────────────────────────
const laneX = (l) => (l - 1) * CFG.laneW;
function spawnRow(row) {
  const z = -row.dist;
  row.handles = [null, null, null];
  row.broken = [false, false, false];
  if (row.full) {
    const pool = row.full === LOG ? pools.log3 : pools.branch3;
    const h = { pool, idx: pool.alloc(0, z, (rnd() - 0.5) * 0.03), x: 0 };
    row.handles = [h, h, h];
  } else {
    for (let l = 0; l < 3; l++) {
      const c = row.cells[l];
      if (c === EMPTY) continue;
      let h;
      if (c === LOG) h = { pool: pools.log, idx: pools.log.alloc(laneX(l), z, (rnd() - 0.5) * 0.12) };
      else if (c === BRANCH) h = { pool: pools.branch, idx: pools.branch.alloc(laneX(l), z, (rnd() - 0.5) * 0.08) };
      else {
        const s = 0.95 + rnd() * 0.12;
        h = { pool: pools.rock, idx: pools.rock.alloc(laneX(l), z, rnd() * Math.PI * 2, s, 0.95 + rnd() * 0.15, s) };
      }
      h.x = laneX(l);
      row.handles[l] = h;
    }
  }
  rows.push(row);
}
function releaseRow(row) {
  const seen = new Set();
  for (const h of row.handles) if (h && !seen.has(h)) { seen.add(h); if (!h.released) { h.pool.release(h.idx); h.released = true; } }
}
function breakCell(row, lane) {
  const h = row.handles[lane];
  if (!h || h.released) return;
  h.pool.release(h.idx); h.released = true;
  const cell = row.cells[lane];
  if (row.full) { row.broken = [true, true, true]; burstBreak(P.x, 0.6, -row.dist, cell); burstBreak(P.x + (rnd() - 0.5) * 4, 0.6, -row.dist, cell); }
  else { row.broken[lane] = true; burstBreak(h.x, cell === BRANCH ? 1.1 : 0.6, -row.dist, cell); }
}
function spawnPickup(pk) {
  pk.alive = true;
  if (pk.type === 'orb') {
    pk.idx = -1; orb.visible = true; G.orbOut = true;
    orb.position.set(laneX(pk.lane), pk.y, -pk.dist);
  } else {
    const i = ffFree.pop();
    if (i === undefined) return;
    pk.idx = i; pk.phase = rnd() * 6.28;
    ffHalo.geometry.attributes.aSize.setX(i, 0.75);
    ffHalo.geometry.attributes.aBright.setX(i, 1);
    ffHalo.geometry.attributes.aSize.needsUpdate = ffHalo.geometry.attributes.aBright.needsUpdate = true;
  }
  pickups.push(pk);
}
function releasePickup(pk) {
  if (pk.type === 'orb') { orb.visible = false; G.orbOut = false; pk.alive = false; return; }
  if (pk.idx >= 0) {
    ffCore.setMatrixAt(pk.idx, ZERO); ffCore.instanceMatrix.needsUpdate = true;
    ffHalo.geometry.attributes.aBright.setX(pk.idx, 0); ffHalo.geometry.attributes.aBright.needsUpdate = true;
    ffFree.push(pk.idx); pk.idx = -1;
  }
  pk.alive = false;
}

// ───────────────────────── 입력 ─────────────────────────
function moveLane(dir) {
  const target = P.lane + dir;
  if (target < 0 || target > 2) {
    P.bump = 0.14; P.bumpDir = dir; sound.bump();
    return;
  }
  P.lane = target; P.fromX = P.x; P.toX = laneX(target); P.laneT = 0;
  sound.lane();
}
function doJump() {
  P.vy = JUMP_V; P.grounded = false; P.slide = 0; P.slideQueued = false; P.jumpBuf = 0;
  P.sy = 0.78; P.sv = 7;
  sound.jump();
  burstDust(P.x, -G.W, 5, 0.7, 0.8);
}
function pressJump() {
  if (P.grounded) doJump();
  else { P.jumpBuf = CFG.jumpBuffer; P.slideQueued = false; }
}
function pressSlide() {
  if (P.grounded) startSlide();
  else { P.vy = Math.min(P.vy, -CFG.fastFall); P.slideQueued = true; P.jumpBuf = 0; }
}
function startSlide() {
  P.slide = CFG.slideT; P.slideQueued = false;
  sound.slide();
  burstDust(P.x, -G.W, 6, 0.9, 0.6);
}

const GAME_KEYS = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
addEventListener('keydown', (e) => {
  const k = e.code;
  if (GAME_KEYS.has(k)) e.preventDefault();
  sound.unlock();
  if (k === 'KeyM') { if (!e.repeat) toggleMute(); return; }
  if (G.state === 'title') { if (!e.repeat && (k === 'Space' || k === 'Enter')) startRun(); return; }
  if (G.state === 'gameover') {
    if (!e.repeat && (k === 'Space' || k === 'KeyR' || k === 'Enter') && G.goTime > 0.6) startRun();
    return;
  }
  if (G.state === 'paused') { if (!e.repeat && (k === 'KeyP' || k === 'Escape')) resumeGame(); return; }
  if (G.state !== 'playing') return;
  if (k === 'KeyP' || k === 'Escape') { if (!e.repeat) pauseGame(); return; }
  if (e.repeat) return;
  if (k === 'ArrowLeft' || k === 'KeyA') moveLane(-1);
  else if (k === 'ArrowRight' || k === 'KeyD') moveLane(1);
  else if (k === 'Space' || k === 'ArrowUp' || k === 'KeyW') pressJump();
  else if (k === 'ArrowDown' || k === 'KeyS') pressSlide();
});
ui.title.addEventListener('pointerdown', (e) => { e.preventDefault(); startRun(); });
ui.restartBtn = $('restartBtn');
ui.restartBtn.addEventListener('click', () => { if (G.goTime > 0.3) startRun(); });
$('resumeBtn').addEventListener('click', () => resumeGame());
addEventListener('blur', () => pauseGame());
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });

// 휴대폰 스와이프
let touch = null;
addEventListener('touchstart', (e) => {
  sound.unlock();
  const t = e.changedTouches[0]; touch = { x: t.clientX, y: t.clientY, done: false };
}, { passive: true });
addEventListener('touchmove', (e) => {
  if (!touch || touch.done || G.state !== 'playing') return;
  const t = e.changedTouches[0], dx = t.clientX - touch.x, dy = t.clientY - touch.y;
  if (Math.hypot(dx, dy) < 28) return;
  touch.done = true;
  if (Math.abs(dx) > Math.abs(dy)) moveLane(dx > 0 ? 1 : -1);
  else if (dy < 0) pressJump(); else pressSlide();
}, { passive: true });
addEventListener('touchend', () => { touch = null; }, { passive: true });

function toggleMute() {
  sound.setMuted(!sound.muted);
  ui.sound.textContent = sound.muted ? '소리 끔' : '소리 켬';
}

// ───────────────────────── 시뮬레이션 ─────────────────────────
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

function stepPlayer(h) {
  // 차선 이동 (0.15초 ease-out)
  if (P.laneT < 1) {
    P.laneT = Math.min(1, P.laneT + h / CFG.laneTime);
    P.x = P.fromX + (P.toX - P.fromX) * easeOut(P.laneT);
  } else P.x = P.toX;
  // 점프/낙하
  if (!P.grounded) {
    P.y += P.vy * h - 0.5 * GRAVITY * h * h;
    P.vy -= GRAVITY * h;
    if (P.jumpBuf > 0) P.jumpBuf -= h;
    if (P.y <= 0) {
      P.y = 0; P.grounded = true;
      const hard = Math.min(1, -P.vy / 14);
      P.vy = 0;
      P.sy = 1 - 0.28 * hard; P.sv = -1;
      sound.land();
      burstDust(P.x, -G.W, 10, 1.2, 1.2);
      if (P.jumpBuf > 0) doJump();
      else if (P.slideQueued) startSlide();
    }
  }
  if (P.slide > 0) P.slide = Math.max(0, P.slide - h);
}

function stepCollisions() {
  const W = G.W;
  const height = P.slide > 0 ? SLIDE_H : STAND_H;
  for (const row of rows) {
    const half = row.depth / 2;
    if (row.dist - half > W + FOX_HALF) break;
    if (row.dist + half < W - FOX_HALF) continue;
    for (let l = 0; l < 3; l++) {
      const c = row.cells[l];
      if (c === EMPTY || row.broken[l]) continue;
      const cx = row.full ? laneX(l) : row.handles[l].x;
      const hw = row.full ? 1.25 : c === LOG ? 1.05 : c === BRANCH ? 1.1 : 0.95;
      if (Math.abs(P.x - cx) > hw + FOX_HALF_W) continue;
      if (Math.abs(W - row.dist) > DEPTH[c] / 2 + FOX_HALF) continue;
      let hit = false;
      if (c === LOG) hit = P.y < 0.72;
      else if (c === BRANCH) hit = P.y + height > 0.9;
      else hit = P.y < 1.85;
      if (hit) { onCollide(row, l, c); return; }
    }
  }
}

function onCollide(row, lane, cell) {
  if (G.power > 0) {
    breakCell(row, lane);
    sound.smash();
    G.shake = Math.max(G.shake, 0.12);
    return;
  }
  if (G.invuln > 0) return;
  G.lives--;
  G.hits++;
  G.invuln = CFG.invuln;
  G.hitstop = CFG.hitStop;
  G.shake = CFG.shakeT;
  G.screenFlash = 1;
  P.flash = 1;
  G.chain = 0; G.sinceCollect = 99;
  breakCell(row, lane);
  sound.hit();
  renderLives();
  if (G.lives <= 0) die();
}

function stepPickups() {
  const W = G.W;
  const cy = P.y + (P.slide > 0 ? 0.28 : 0.55);
  for (const pk of pickups) {
    if (!pk.alive) continue;
    if (pk.dist > W + 1.2) break;
    if (Math.abs(pk.dist - W) > 1.0) continue;
    const r = pk.type === 'orb' ? 1.1 : 0.9;
    if (Math.abs(P.x - laneX(pk.lane)) > r || Math.abs(pk.y - cy) > r) continue;
    collect(pk);
  }
}

function collect(pk) {
  const x = laneX(pk.lane), z = -pk.dist;
  if (pk.type === 'orb') {
    G.power = CFG.powerT;
    sound.power();
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      glow.emit(x, pk.y, z, Math.cos(a) * 5, Math.sin(a) * 5 * 0.6 + 1, Math.sin(a) * 2, 0.6, 0.3, 0.8, 0.9, 1.0, 0, 1);
    }
    showToast('달의 가호! 5초 동안 무적');
    releasePickup(pk);
    G.nextOrbAt = G.t + 20 + Math.random() * 10;
    return;
  }
  G.chain = G.sinceCollect <= CFG.comboWindow ? G.chain + 1 : 1;
  G.sinceCollect = 0;
  G.bestChain = Math.max(G.bestChain, G.chain);
  const mul = Math.min(3, G.chain);
  G.fireScore += CFG.fireScore * mul;
  G.fireCount++;
  sound.collect(G.chain);
  burstFirefly(x, pk.y, z);
  releasePickup(pk);
  if (G.chain >= 2) { ui.comboMul.classList.remove('pop'); void ui.comboMul.offsetWidth; ui.comboMul.classList.add('pop'); }
}

function simulate(dt) {
  const n = Math.max(1, Math.ceil(dt / (1 / 240)));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    G.t += h;
    G.speed = Math.min(speedAt(G.t), CFG.attractSpeed + G.t * 14);
    G.W += G.speed * h;
    stepPlayer(h);
    if (G.state === 'playing') stepCollisions();
    if (G.state !== 'playing') return;
    stepPickups();
    if (G.invuln > 0) G.invuln = Math.max(0, G.invuln - h);
    if (G.power > 0) { G.power = Math.max(0, G.power - h); if (G.power === 0) sound.powerEnd(); }
    G.sinceCollect += h;
    if (G.sinceCollect > CFG.comboWindow && G.chain) G.chain = 0;
    if (G.hitstop > 0) return; // 부딪힌 순간 남은 서브스텝은 멈춘다
  }
}

function updateCourse() {
  const W = G.W;
  // 구슬이 nextOrbAt 무렵 여우 앞에 도착하도록 미리 배치 요청
  if (!G.orbOut && !G.course.wantOrb && G.t >= G.nextOrbAt - TUNING.spawnAhead / Math.max(1, G.speed)) G.course.wantOrb = true;
  const out = G.course.update(G.t, W);
  for (const r of out.rows) spawnRow(r);
  for (const pk of out.pickups) spawnPickup(pk);
  if (out.pickups.length || out.rows.length) pickups.sort((a, b) => a.dist - b.dist);
  // 지나간 것 회수
  while (rows.length && rows[0].dist + rows[0].depth / 2 < W - 12) releaseRow(rows.shift());
  for (let i = pickups.length - 1; i >= 0; i--) {
    const pk = pickups[i];
    if (!pk.alive) { pickups.splice(i, 1); continue; }
    if (pk.dist < W - 8) {
      if (pk.type === 'orb') G.nextOrbAt = G.t + 20 + Math.random() * 10;
      releasePickup(pk); pickups.splice(i, 1);
    }
  }
  // 속도 단계 알림
  const level = Math.floor(G.t / TUNING.stepInterval);
  if (level > G.speedLevel) {
    G.speedLevel = level;
    if (speedAt(G.t - 0.01) < TUNING.maxSpeed) {
      const v = Math.min(TUNING.maxSpeed, TUNING.startSpeed * Math.pow(1 + TUNING.speedStep, level));
      showToast(v >= TUNING.maxSpeed ? `최고 속도! ${v.toFixed(1)} m/s` : `숲길이 빨라져요 · ${v.toFixed(1)} m/s`);
      sound.speedUp();
    }
  }
  // 처음 보는 장애물 안내
  if (hintTimer <= 0) {
    const look = G.speed * 1.9;
    for (const r of rows) {
      const ahead = r.dist - W;
      if (ahead < 0) continue;
      if (ahead > look) break;
      for (const c of r.cells) if (c !== EMPTY && !hintsShown.has(c)) { showHint(c); break; }
      if (hintTimer > 0) break;
    }
    if (hintTimer <= 0 && !hintsShown.has('orb')) {
      const o = pickups.find((p) => p.type === 'orb' && p.alive && p.dist - W < look && p.dist > W);
      if (o) showHint('orb');
    }
  }
}

const HINTS = isTouch
  ? { [LOG]: '통나무 → 위로 스와이프해 점프!', [BRANCH]: '낮은 가지 → 아래로 스와이프해 슬라이드!', [ROCK]: '바위 → 옆으로 스와이프!', orb: '달빛 구슬을 먹으면 5초 무적!' }
  : { [LOG]: '통나무 → 점프! (스페이스 · ↑ · W)', [BRANCH]: '낮은 가지 → 슬라이드! (↓ · S)', [ROCK]: '바위 → 옆 차선으로! (← → · A D)', orb: '달빛 구슬을 먹으면 5초 무적!' };
function showHint(key) {
  hintsShown.add(key);
  ui.hint.textContent = HINTS[key];
  ui.hint.classList.add('on');
  hintTimer = 1.8;
}
function showToast(text) {
  ui.toast.textContent = text;
  ui.toast.classList.add('on');
  toastTimer = 1.6;
}

// ───────────────────────── 화면 갱신 ─────────────────────────
const HEART = '<svg viewBox="0 0 24 24"><path fill="#cfe3ff" d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 5.3 3.2 1.7-2 3.2-3.2 5.3-3.2 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"/></svg>';
function renderLives() {
  ui.lives.innerHTML = '';
  for (let i = 0; i < CFG.lives; i++) {
    const s = document.createElement('span'); s.innerHTML = HEART;
    if (i >= G.lives) s.firstChild.classList.add('lost');
    ui.lives.appendChild(s.firstChild);
  }
}
const fmtTime = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const last = {};
function setText(el, key, v) { if (last[key] !== v) { last[key] = v; el.textContent = v; } }
function updateHud(dt) {
  if (G.state === 'playing' || G.state === 'paused' || G.state === 'dying') {
    G.score = Math.floor(G.W - G.runStart) + G.fireScore;
    setText(ui.score, 'score', G.score.toLocaleString('ko-KR'));
    const beating = G.score > best && best > 0;
    setText(ui.best, 'best', `최고 ${Math.max(best, G.score).toLocaleString('ko-KR')}${beating ? ' · 새 기록 중!' : ''}`);
    ui.best.classList.toggle('beating', beating);
    setText(ui.speed, 'speed', `${G.speed.toFixed(1)} m/s`);
    setText(ui.time, 'time', fmtTime(G.t));
    const comboOn = G.chain >= 2;
    ui.combo.classList.toggle('on', comboOn);
    if (comboOn) {
      setText(ui.comboMul, 'mul', `×${Math.min(3, G.chain)}`);
      setText(ui.comboCount, 'chain', `콤보 ${G.chain}연속`);
      ui.comboFill.style.width = `${Math.max(0, 1 - G.sinceCollect / CFG.comboWindow) * 100}%`;
    }
    ui.power.classList.toggle('on', G.power > 0);
    ui.power.classList.toggle('ending', G.power > 0 && G.power <= CFG.powerWarn);
    if (G.power > 0) {
      setText(ui.powerTime, 'pt', G.power.toFixed(1));
      ui.powerFill.style.width = `${(G.power / CFG.powerT) * 100}%`;
    }
    ui.powerTint.style.opacity = G.power > 0 ? (G.power <= CFG.powerWarn && Math.floor(G.power * 8) % 2 ? 0.2 : 1) : 0;
  }
  if (hintTimer > 0) { hintTimer -= dt; if (hintTimer <= 0) ui.hint.classList.remove('on'); }
  if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) ui.toast.classList.remove('on'); }
  if (G.state === 'gameover') ui.restartHint.style.opacity = G.goTime > 0.6 ? 1 : 0.2;
  ui.flash.style.opacity = G.screenFlash;
}

let animT = 0;
const camState = { x: 0, y: CFG.camHeight };
function updateFox(dt, simDt) {
  const W = G.W;
  // 몸 찌그러짐 스프링
  const sliding = P.slide > 0;
  const target = sliding ? 0.56 : (!P.grounded && P.vy > 2 ? 1.07 : 1);
  const acc = 300 * (target - P.sy) - 16 * P.sv;
  P.sv += acc * simDt; P.sy += P.sv * simDt;
  const sy = Math.max(0.45, Math.min(1.35, P.sy));
  if (sliding) fox.pose.scale.set(1.08, sy, 1.25);
  else { const sx = Math.min(1.25, 1 / Math.sqrt(sy)); fox.pose.scale.set(sx, sy, sx); }

  if (P.bump > 0) P.bump = Math.max(0, P.bump - simDt);
  const bumpX = P.bump > 0 ? Math.sin((P.bump / 0.14) * Math.PI) * 0.18 * P.bumpDir : 0;
  fox.root.position.set(P.x + bumpX, P.y, -W);
  // 기울기: 차선 이동 방향으로
  const vx = P.laneT < 1 ? (P.toX - P.fromX) : 0;
  P.lean += ((-vx * 0.09) - P.lean) * (1 - Math.exp(-14 * simDt));
  fox.root.rotation.z = P.lean;
  fox.root.rotation.y = -P.lean * 1.4;

  // 다리·꼬리 애니메이션
  if (G.state !== 'dying' && G.state !== 'gameover') {
    P.phase += simDt * G.speed * 1.15;
    const ph = P.phase;
    if (!P.grounded) {
      fox.legs[0].rotation.x = fox.legs[1].rotation.x = -0.9;
      fox.legs[2].rotation.x = fox.legs[3].rotation.x = 0.9;
    } else if (sliding) {
      fox.legs[0].rotation.x = fox.legs[1].rotation.x = -1.3;
      fox.legs[2].rotation.x = fox.legs[3].rotation.x = 1.3;
    } else {
      fox.legs[0].rotation.x = Math.sin(ph) * 0.9;
      fox.legs[1].rotation.x = Math.sin(ph + 0.5) * 0.9;
      fox.legs[2].rotation.x = Math.sin(ph + Math.PI) * 0.9;
      fox.legs[3].rotation.x = Math.sin(ph + Math.PI + 0.5) * 0.9;
    }
    const bob = P.grounded && !sliding ? Math.abs(Math.sin(ph)) * 0.06 : 0;
    fox.pose.position.y = bob;
    fox.pose.rotation.x = P.grounded ? Math.sin(ph * 2) * 0.03 : -Math.max(-0.3, Math.min(0.3, P.vy * 0.025));
    fox.tail.rotation.x = -0.22 + Math.sin(ph * 0.5) * 0.12 + (P.grounded ? 0 : 0.25);
    fox.tail.rotation.y = Math.sin(ph * 0.5 + 1) * 0.25;
    fox.head.rotation.x = sliding ? 0.25 : 0;
  }
  // 반짝임: 붉은 피격 섬광
  P.flash = Math.max(0, P.flash - simDt * 3.2);
  furMat.emissive.setRGB(P.flash * 1.4, P.flash * 0.1, P.flash * 0.08);
  creamMat.emissive.setRGB(P.flash * 1.2, P.flash * 0.08, P.flash * 0.06);
  // 무적 깜빡임
  fox.root.visible = G.state === 'playing' && G.invuln > 0 && G.power <= 0 ? Math.floor(G.invuln * 14) % 2 === 0 : true;
  // 달의 가호 오라
  const powered = G.power > 0;
  fox.aura.visible = powered && (G.power > CFG.powerWarn || Math.floor(G.power * 10) % 2 === 0);
  if (powered) fox.aura.material.uniforms.uAlpha.value = 0.9 + Math.sin(animT * 10) * 0.2;
  // 꼬리 빛: 콤보가 이어질수록 조금 더 밝게
  const glowK = 1 + Math.min(G.chain, 10) * 0.04 + (powered ? 0.4 : 0);
  tipMat.color.copy(COL.moon).multiplyScalar(2.0 * glowK);
  fox.groundGlow.material.opacity = 0.16 + 0.06 * glowK;
  // 그림자
  fox.shadow.position.set(P.x, 0.02, -W + 0.05);
  fox.groundGlow.position.set(P.x, 0.025, -W + 0.9);
  const sh = Math.max(0.35, 1 - P.y * 0.35);
  fox.shadow.scale.set(sh, 1, sh);
  fox.shadow.material.opacity = 0.55 * sh;
  // 달리는 흙먼지 · 슬라이드 먼지
  if (G.state === 'playing' && P.grounded) {
    P.runDust -= simDt;
    if (P.runDust <= 0) {
      P.runDust = sliding ? 0.03 : 0.14;
      dust.emit(P.x + (rnd() - 0.5) * 0.4, 0.06, -W + 0.4, (rnd() - 0.5) * 1.2, 0.3 + rnd() * 0.6, 1 + rnd(), 0.4, sliding ? 0.45 : 0.28, 1, 1, 1, 2, sliding ? 0.8 : 0.45);
    }
  }
}

function updatePickupVisuals() {
  let dirty = false;
  const a = ffHalo.geometry.attributes;
  for (const pk of pickups) {
    if (!pk.alive) continue;
    const x = laneX(pk.lane), z = -pk.dist;
    if (pk.type === 'orb') {
      orb.position.set(x, pk.y + Math.sin(animT * 3) * 0.12, z);
      orb.children[1].rotation.y += 0.04; orb.children[2].rotation.x += 0.03;
      continue;
    }
    if (pk.idx < 0) continue;
    const y = pk.y + Math.sin(animT * 3 + pk.phase) * 0.07;
    _m.makeScale(1, 1, 1).setPosition(x, y, z);
    ffCore.setMatrixAt(pk.idx, _m);
    a.position.setXYZ(pk.idx, x, y, z);
    dirty = true;
  }
  if (dirty) { ffCore.instanceMatrix.needsUpdate = true; a.position.needsUpdate = true; }
}

function updateCamera(dt) {
  const W = G.W;
  camState.x += (P.x - camState.x) * (1 - Math.exp(-6 * dt));
  const ty = CFG.camHeight + P.y * 0.3;
  camState.y += (ty - camState.y) * (1 - Math.exp(-8 * dt));
  let cx = camState.x * 0.8, cy = camState.y, cz = -W + CFG.camBack;
  if (G.shake > 0) {
    const k = Math.pow(G.shake / CFG.shakeT, 2) * CFG.shakeAmp;
    cx += (rnd() - 0.5) * 2 * k; cy += (rnd() - 0.5) * 2 * k * 0.7;
  }
  camera.position.set(cx, cy, cz);
  camera.lookAt(camState.x * 0.55, 1.0 + P.y * 0.2, -W - 9);
  const sp = G.state === 'title' ? TUNING.startSpeed : G.speed;
  const fov = CFG.fovMin + (CFG.fovMax - CFG.fovMin) * Math.max(0, Math.min(1, (sp - TUNING.startSpeed) / (TUNING.maxSpeed - TUNING.startSpeed)));
  if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); updatePointScale(); }
  skyGroup.position.set(camera.position.x, 0, camera.position.z);
}

function updatePointScale() {
  const h = renderer.domElement.height;
  const s = h / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
  for (const u of pointUniforms) u.uScale.value = s;
}

function onResize() {
  const w = innerWidth, h = innerHeight;
  camera.aspect = w / h; camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  composer.setSize(w, h);
  updatePointScale();
}
addEventListener('resize', onResize);

// ───────────────────────── 메인 루프 ─────────────────────────
let lastTime = performance.now();
let fpsAcc = 0, fpsN = 0, fps = 60;
function frame() {
  const now = performance.now();
  const raw = Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;
  fpsAcc += raw; fpsN++; if (fpsAcc > 0.5) { fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; }
  const dt = Math.min(raw, 1 / 20) * timeScale;
  let simDt = 0;

  if (G.state === 'playing') {
    if (G.hitstop > 0) { G.hitstop -= dt; simDt = 0; }
    else { simDt = dt; simulate(dt); if (G.state === 'playing') updateCourse(); }
  } else if (G.state === 'title') {
    simDt = dt;
    G.speed = CFG.attractSpeed;
    G.W += G.speed * dt;
    P.x += (0 - P.x) * (1 - Math.exp(-5 * dt)); P.toX = P.x;
  } else if (G.state === 'dying') {
    simDt = dt;
    G.dyingT += dt;
    const k = Math.max(0, 1 - G.dyingT / 0.9);
    G.W += G.speed * k * k * dt;
    if (!P.grounded) stepPlayer(dt);
    fox.pose.rotation.z = Math.min(1.45, fox.pose.rotation.z + dt * 5);
    fox.pose.position.y = Math.max(-0.12, fox.pose.position.y - dt);
    if (G.dyingT > 1.15) showGameOver();
  } else if (G.state === 'gameover') {
    simDt = dt;
    G.goTime += dt;
  }

  if (G.state !== 'paused') {
    animT += simDt;
    for (const u of pointUniforms) u.uTime.value = animT;
    if (G.shake > 0) G.shake = Math.max(0, G.shake - dt);
    G.screenFlash = Math.max(0, G.screenFlash - dt * 3);
    updateFox(dt, simDt);
    updatePickupVisuals();
    glow.update(simDt); dust.update(simDt);
    recycleTiles(G.W);
    updateAmbient(G.W);
    updateCamera(dt);
  }
  updateHud(dt);
  composer.render();
}

// ───────────────────────── 시작 ─────────────────────────
layoutTiles(0);
initAmbient(0);
onResize();
ui.titleBest.textContent = best.toLocaleString('ko-KR');
ui.best.textContent = `최고 ${best.toLocaleString('ko-KR')}`;
renderLives();
renderer.setAnimationLoop(frame);

if (DEBUG) {
  window.__game = {
    G, P, rows, pickups, CFG,
    get fps() { return fps; },
    setTimeScale(v) { timeScale = v; },
    calls() { return renderer.info.render.calls; },
  };
}
