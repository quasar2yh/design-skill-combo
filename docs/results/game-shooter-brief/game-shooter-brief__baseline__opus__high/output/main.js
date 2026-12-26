import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Sfx } from './audio.js';
import { Particles } from './particles.js';

// =====================================================================
//  상수 & 유틸
// =====================================================================
const GAME_TIME = 180;
const HW = 23, HD = 16;            // 이동 가능한 갑판 반폭 / 반깊이
const FLY_Y = 1.3;                 // 드론 비행 높이
const SHOT_Y = 1.15;               // 탄환 높이
const PLAYER_R = 0.5;
const PLAYER_SPEED = 8.5;
const DASH_SPEED = 27, DASH_TIME = 0.18, DASH_CD = 1.4;
const BULLET_SPEED = 40;
const EMP_RADIUS = 9.5;
const BEST_KEY = 'cdeck_best_v1';

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const angLerp = (a, b, t) => {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
};
const fmtTime = (s) => {
  s = Math.max(0, Math.ceil(s));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
};
const params = new URLSearchParams(location.search);

// =====================================================================
//  렌더러 / 씬 / 카메라 / 후처리
// =====================================================================
const canvas = document.getElementById('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
const PR = Math.min(window.devicePixelRatio || 1, 2);
renderer.setPixelRatio(PR);
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x02030a);

const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.5, 600);
camera.position.set(0, 22, 30);
camera.lookAt(0, 0, 0);
const CAM_OFFSET = new THREE.Vector3(0, 26.5, 13);
const camFocus = new THREE.Vector3(0, 0, 4);

const rt = new THREE.WebGLRenderTarget(innerWidth * PR, innerHeight * PR, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.setPixelRatio(PR);
composer.setSize(innerWidth, innerHeight);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.75, 0.45, 0.82);
composer.addPass(bloom);
composer.addPass(new OutputPass());

const particles = new Particles(scene, 3500);
function updateParticleScale() {
  const h = innerHeight * PR;
  particles.setScale(h / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))));
}
updateParticleScale();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  composer.setSize(innerWidth, innerHeight);
  updateParticleScale();
});

const sfx = new Sfx();

// =====================================================================
//  공용 재질 / 텍스처
// =====================================================================
function glow(hex, k = 2.5, opts = {}) {
  return new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), ...opts });
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return t;
}
function grime(g, w, h, n = 80) {
  for (let i = 0; i < n; i++) {
    g.strokeStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${Math.random() * 0.07})`;
    g.lineWidth = Math.random() * 2;
    g.beginPath();
    const x = Math.random() * w, y = Math.random() * h;
    g.moveTo(x, y);
    g.lineTo(x + rand(-40, 40), y + rand(-40, 40));
    g.stroke();
  }
  for (let i = 0; i < n / 6; i++) {
    const x = Math.random() * w, y = Math.random() * h, r = rand(10, 50);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(0,0,0,0.22)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

const MAT = {
  metal: new THREE.MeshStandardMaterial({ color: 0x7a8494, metalness: 0.7, roughness: 0.35 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x262c37, metalness: 0.6, roughness: 0.5 }),
  darker: new THREE.MeshStandardMaterial({ color: 0x15181f, metalness: 0.5, roughness: 0.6 }),
  rail: new THREE.MeshStandardMaterial({ color: 0xa3adbd, metalness: 0.85, roughness: 0.3 }),
  cyan: glow(0x2fd8ff, 2.4),
  cyanDim: glow(0x2fd8ff, 1.3),
  red: glow(0xff2a2a, 3),
  orange: glow(0xff7a1a, 2.6),
  magenta: glow(0xff2fd0, 2.6),
  yellow: glow(0xffc21a, 2.4),
  white: glow(0xffffff, 2.2),
};

// =====================================================================
//  환경: 우주 배경
// =====================================================================
function buildSpace() {
  const nebTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);
    const blobs = [
      [0.3, 0.35, 0.35, 'rgba(90,40,160,0.55)'],
      [0.7, 0.6, 0.4, 'rgba(20,80,170,0.5)'],
      [0.55, 0.25, 0.25, 'rgba(160,40,110,0.35)'],
      [0.2, 0.75, 0.3, 'rgba(20,130,150,0.35)'],
      [0.85, 0.2, 0.22, 'rgba(60,60,180,0.4)'],
    ];
    for (const [x, y, r, c] of blobs) {
      const gr = g.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * w);
      gr.addColorStop(0, c);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    }
  });
  const neb = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshBasicMaterial({ map: nebTex, depthWrite: false }));
  neb.rotation.x = -Math.PI / 2;
  neb.position.y = -190;
  scene.add(neb);

  const n = 2200;
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = rand(-320, 320);
    pos[i * 3 + 1] = rand(-180, -25);
    pos[i * 3 + 2] = rand(-320, 320);
    const k = rand(0.5, 1.6);
    const tint = Math.random();
    col[i * 3] = k * (tint < 0.2 ? 1.0 : 0.85);
    col[i * 3 + 1] = k * 0.9;
    col[i * 3 + 2] = k * (tint > 0.7 ? 1.2 : 1.0);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  sg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.1, vertexColors: true, sizeAttenuation: true, depthWrite: false }));
  scene.add(stars);

  // 행성
  const pTex = canvasTex(512, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#2a4f8a');
    gr.addColorStop(0.5, '#3f7fb8');
    gr.addColorStop(1, '#1d3566');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(${200 + rand(0, 55)},${220 + rand(0, 35)},255,${rand(0.05, 0.2)})`;
      g.fillRect(0, rand(0, h), w, rand(2, 12));
    }
  });
  const planet = new THREE.Mesh(new THREE.SphereGeometry(60, 48, 32), new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.9, metalness: 0 }));
  planet.position.set(95, -130, 70);
  scene.add(planet);
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(64, 48, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x3a8cff).multiplyScalar(0.6), transparent: true, opacity: 0.25, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  atmo.position.copy(planet.position);
  scene.add(atmo);

  // 떠다니는 잔해
  const debris = [];
  const dg = new THREE.BoxGeometry(1, 1, 1);
  for (let i = 0; i < 34; i++) {
    const m = new THREE.Mesh(dg, Math.random() < 0.5 ? MAT.dark : MAT.metal);
    const s = rand(0.4, 2.4);
    m.scale.set(s * rand(0.5, 1.6), s * rand(0.2, 0.6), s * rand(0.5, 1.6));
    let x, z;
    do {
      x = rand(-60, 60);
      z = rand(-45, 45);
    } while (Math.abs(x) < HW + 4 && Math.abs(z) < HD + 4);
    m.position.set(x, rand(-30, -4), z);
    m.rotation.set(rand(0, 6), rand(0, 6), rand(0, 6));
    m.userData.spin = new THREE.Vector3(rand(-0.3, 0.3), rand(-0.3, 0.3), rand(-0.3, 0.3));
    m.userData.drift = rand(-0.4, 0.4);
    scene.add(m);
    debris.push(m);
  }
  return { planet, debris };
}

// =====================================================================
//  환경: 갑판
// =====================================================================
const OBST = [];
const BREACH = [
  { x: -7.5, z: 6.5, r: 2.3 },
  { x: 8.5, z: -5.5, r: 1.9 },
  { x: 15.5, z: 3.5, r: 1.3 },
  { x: -15, z: -4, r: 1.2 },
];
const ambient = { alarms: [], strips: [], emitters: [], debris: [] };

function addObstacle(x, z, w, d, h, kind) {
  OBST.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2, h, kind });
}

function buildDeck() {
  // 바닥 텍스처
  const deckTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#2f3540';
    g.fillRect(0, 0, w, h);
    const P = 128;
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const x = i * P, y = j * P;
        const v = Math.floor(58 + Math.random() * 14);
        g.fillStyle = `rgb(${v},${v + 5},${v + 13})`;
        g.fillRect(x + 3, y + 3, P - 6, P - 6);
        g.strokeStyle = 'rgba(255,255,255,0.07)';
        g.lineWidth = 2;
        g.strokeRect(x + 7, y + 7, P - 14, P - 14);
        if ((i + j) % 3 === 0) {
          g.fillStyle = 'rgba(0,0,0,0.2)';
          for (let a = 0; a < P - 24; a += 10) for (let b = 0; b < P - 24; b += 10) g.fillRect(x + 13 + a, y + 13 + b, 5, 2);
        }
        if ((i * 7 + j * 3) % 5 === 1) {
          g.fillStyle = 'rgba(0,0,0,0.5)';
          for (let k = 0; k < 6; k++) g.fillRect(x + 30, y + 28 + k * 12, P - 60, 5);
        }
        g.fillStyle = 'rgba(18,20,26,0.95)';
        for (const [a, b] of [[12, 12], [P - 12, 12], [12, P - 12], [P - 12, P - 12]]) {
          g.beginPath();
          g.arc(x + a, y + b, 3, 0, 7);
          g.fill();
        }
      }
    g.fillStyle = '#12151b';
    for (let k = 0; k <= 4; k++) {
      g.fillRect(k * P - 2, 0, 4, h);
      g.fillRect(0, k * P - 2, w, 4);
    }
    grime(g, w, h, 140);
  });
  const DW = HW * 2 + 2, DD = HD * 2 + 2;
  deckTex.wrapS = deckTex.wrapT = THREE.RepeatWrapping;
  deckTex.repeat.set(DW / 8, DD / 8);
  const topMat = new THREE.MeshStandardMaterial({ map: deckTex, metalness: 0.45, roughness: 0.72 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(DW, 1.4, DD), [MAT.darker, MAT.darker, topMat, MAT.darker, MAT.darker, MAT.darker]);
  deck.position.y = -0.7;
  deck.receiveShadow = true;
  scene.add(deck);

  // 갑판 하부 구조
  for (let i = -2; i <= 2; i++) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(DW - 6, 1.6, 1.6), MAT.dark);
    beam.position.set(0, -2.2, i * 6.5);
    scene.add(beam);
  }
  for (const sx of [-1, 1]) {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.8, 4, 12), MAT.dark);
    pod.position.set(sx * (HW - 4), -3.4, 0);
    scene.add(pod);
    const eng = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.2, 16), glow(0x5ab8ff, 2.5));
    eng.position.set(sx * (HW - 4), -5.45, 0);
    scene.add(eng);
  }
  // 측면 발광 띠
  const sideStripMat = glow(0x2fb8ff, 1.6);
  for (const sz of [-1, 1]) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(DW + 0.05, 0.12, 0.05), sideStripMat);
    s.position.set(0, -0.45, sz * (DD / 2 + 0.01));
    scene.add(s);
  }
  for (const sx of [-1, 1]) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, DD + 0.05), sideStripMat);
    s.position.set(sx * (DW / 2 + 0.01), -0.45, 0);
    scene.add(s);
  }

  // 경고 줄무늬 가장자리
  const hazTex = canvasTex(256, 32, (g, w, h) => {
    g.fillStyle = '#16161a';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#d9a91f';
    for (let x = -32; x < w + 32; x += 32) {
      g.beginPath();
      g.moveTo(x, h);
      g.lineTo(x + 16, h);
      g.lineTo(x + 32, 0);
      g.lineTo(x + 16, 0);
      g.fill();
    }
    grime(g, w, h, 30);
  });
  hazTex.wrapS = THREE.RepeatWrapping;
  const mkHaz = (len, x, z, rotY) => {
    const t = hazTex.clone();
    t.needsUpdate = true;
    t.repeat.set(len / 4, 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.5), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, metalness: 0.2 }));
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = rotY;
    m.position.set(x, 0.012, z);
    m.receiveShadow = true;
    scene.add(m);
  };
  mkHaz(DW, 0, -(HD + 0.75), 0);
  mkHaz(DW, 0, HD + 0.75, 0);
  mkHaz(DD - 1, -(HW + 0.75), 0, Math.PI / 2);
  mkHaz(DD - 1, HW + 0.75, 0, Math.PI / 2);

  // 난간 (인스턴스)
  const postGeo = new THREE.CylinderGeometry(0.08, 0.1, 1.05, 6).translate(0, 0.525, 0);
  const railGeo = new THREE.CylinderGeometry(0.05, 0.05, 1, 6).rotateZ(Math.PI / 2);
  const posts = [], rails = [];
  const ex = HW + 0.75, ez = HD + 0.75;
  const sides = [
    [-ex, -ez, ex, -ez],
    [ex, -ez, ex, ez],
    [ex, ez, -ex, ez],
    [-ex, ez, -ex, -ez],
  ];
  for (const [x0, z0, x1, z1] of sides) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const n = Math.round(len / 2.4);
    let prev = null;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = lerp(x0, x1, t), z = lerp(z0, z1, t);
      const broken = Math.random() < 0.1;
      posts.push({ x, z, tilt: broken ? rand(0.3, 0.9) : 0, ry: rand(0, 6) });
      if (prev && Math.random() > 0.14) rails.push({ x: (x + prev.x) / 2, z: (z + prev.z) / 2, len: Math.hypot(x - prev.x, z - prev.z), ang: Math.atan2(z - prev.z, x - prev.x) });
      prev = { x, z };
    }
  }
  const dummy = new THREE.Object3D();
  const postIM = new THREE.InstancedMesh(postGeo, MAT.rail, posts.length);
  posts.forEach((p, i) => {
    dummy.position.set(p.x, 0, p.z);
    dummy.rotation.set(p.tilt, p.ry, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    postIM.setMatrixAt(i, dummy.matrix);
  });
  postIM.castShadow = true;
  scene.add(postIM);
  const railIM = new THREE.InstancedMesh(railGeo, MAT.rail, rails.length * 2);
  rails.forEach((r, i) => {
    for (let k = 0; k < 2; k++) {
      dummy.position.set(r.x, k ? 1.0 : 0.55, r.z);
      dummy.rotation.set(0, -r.ang, 0);
      dummy.scale.set(r.len, 1, 1);
      dummy.updateMatrix();
      railIM.setMatrixAt(i * 2 + k, dummy.matrix);
    }
  });
  railIM.castShadow = true;
  scene.add(railIM);

  // 바닥 유도등
  const stripGeo = new THREE.BoxGeometry(1, 0.03, 0.14);
  const addStrip = (x, z, len, vertical, broken) => {
    const mat = glow(broken ? 0xff5a3a : 0x2fd8ff, 1.4);
    const m = new THREE.Mesh(stripGeo, mat);
    m.scale.x = len;
    m.position.set(x, 0.016, z);
    if (vertical) m.rotation.y = Math.PI / 2;
    scene.add(m);
    ambient.strips.push({ m, mat, base: mat.color.clone(), broken, ph: rand(0, 10) });
  };
  for (let x = -20; x <= 20; x += 5) {
    addStrip(x, -13.5, 3.6, false, Math.random() < 0.25);
    addStrip(x, 13.5, 3.6, false, Math.random() < 0.25);
  }
  for (let z = -9; z <= 9; z += 6) {
    addStrip(-20.5, z, 4, true, Math.random() < 0.3);
    addStrip(20.5, z, 4, true, Math.random() < 0.3);
  }
  // 중앙 표식 링
  const cRing = new THREE.Mesh(new THREE.RingGeometry(3.4, 3.6, 64), glow(0x2fd8ff, 1.1, { side: THREE.DoubleSide }));
  cRing.rotation.x = -Math.PI / 2;
  cRing.position.y = 0.015;
  scene.add(cRing);

  // 장애물: 화물 상자
  const crateTexA = canvasTex(256, 256, (g, w, h) => drawCrate(g, w, h, '#b8742c'));
  const crateTexB = canvasTex(256, 256, (g, w, h) => drawCrate(g, w, h, '#5b6b7d'));
  const crateMatA = new THREE.MeshStandardMaterial({ map: crateTexA, metalness: 0.35, roughness: 0.6 });
  const crateMatB = new THREE.MeshStandardMaterial({ map: crateTexB, metalness: 0.4, roughness: 0.55 });
  const crate = (x, z, s, h, mat, rot = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(s, h, s), mat);
    m.position.set(x, h / 2, z);
    m.rotation.y = rot;
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
    addObstacle(x, z, s, s, h, 'crate');
  };
  crate(-12, -6, 3, 2.2, crateMatA);
  crate(-9.4, -7.4, 1.9, 1.6, crateMatB);
  crate(12, 6, 3, 2.2, crateMatA);
  crate(9.4, 7.4, 1.9, 1.6, crateMatB);
  crate(19, 11, 2, 1.7, crateMatB);
  crate(-19, -11, 2, 1.7, crateMatA);
  crate(-19.5, 12, 1.6, 1.6, crateMatB);
  crate(19.5, -12, 1.6, 1.6, crateMatA);

  // 장애물: 부서진 격벽
  const wallTex = canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#3a414d';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(0,0,0,0.5)';
    g.lineWidth = 3;
    for (let x = 0; x < w; x += 64) g.strokeRect(x + 2, 2, 60, h - 4);
    g.fillStyle = 'rgba(0,0,0,0.35)';
    for (let x = 10; x < w; x += 64) for (let y = 20; y < h - 20; y += 14) g.fillRect(x, y, 44, 5);
    grime(g, w, h, 50);
  });
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, metalness: 0.55, roughness: 0.5 });
  const wall = (x, z, w, d, h) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    m.position.set(x, h / 2, z);
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
    const mat = glow(0xff3a3a, 2.2);
    const top = new THREE.Mesh(new THREE.BoxGeometry(w > d ? w - 0.4 : 0.15, 0.08, w > d ? 0.15 : d - 0.4), mat);
    top.position.set(x, h + 0.04, z);
    scene.add(top);
    ambient.strips.push({ m: top, mat, base: mat.color.clone(), broken: true, ph: rand(0, 10) });
    // 찢어진 모서리 조각
    for (let i = 0; i < 3; i++) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(rand(0.3, 0.7), rand(0.2, 0.6), rand(0.3, 0.7)), MAT.dark);
      c.position.set(x + rand(-w / 2, w / 2), rand(0.1, 0.3), z + (w > d ? (Math.random() < 0.5 ? -1 : 1) * (d / 2 + 0.3) : rand(-d / 2, d / 2)));
      if (w <= d) c.position.x = x + (Math.random() < 0.5 ? -1 : 1) * (w / 2 + 0.3);
      c.rotation.set(rand(0, 1), rand(0, 3), rand(0, 1));
      c.castShadow = true;
      scene.add(c);
    }
    ambient.emitters.push({ x: x + (w > d ? rand(-w / 3, w / 3) : 0), y: h, z: z + (w > d ? 0 : rand(-d / 3, d / 3)), rate: 0.6, color: [3, 1.4, 0.4] });
    addObstacle(x, z, w, d, h, 'wall');
  };
  wall(-4, -11, 6, 1.2, 1.8);
  wall(5, 11, 6, 1.2, 1.8);
  wall(-17, 6.5, 1.3, 4.5, 1.8);
  wall(17, -7, 1.3, 4.5, 1.8);

  // 장애물: 중앙 냉각 코어
  {
    const S = 2.6, H = 3.4;
    const core = new THREE.Mesh(new THREE.BoxGeometry(S, H, S), MAT.dark);
    core.position.set(0, H / 2, 0);
    core.castShadow = core.receiveShadow = true;
    scene.add(core);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(S + 0.3, 0.3, S + 0.3), MAT.metal);
    cap.position.set(0, H, 0);
    cap.castShadow = true;
    scene.add(cap);
    const base = new THREE.Mesh(new THREE.BoxGeometry(S + 0.4, 0.35, S + 0.4), MAT.metal);
    base.position.set(0, 0.17, 0);
    scene.add(base);
    const slitMat = glow(0x2fe0ff, 2.8);
    for (let f = 0; f < 4; f++) {
      for (let k = -1; k <= 1; k++) {
        const s = new THREE.Mesh(new THREE.BoxGeometry(0.12, H - 1, 0.05), slitMat);
        const a = (f * Math.PI) / 2;
        const off = k * 0.6;
        s.position.set(Math.sin(a) * (S / 2 + 0.01) + Math.cos(a) * off, H / 2, Math.cos(a) * (S / 2 + 0.01) - Math.sin(a) * off);
        s.rotation.y = a;
        scene.add(s);
      }
    }
    ambient.core = slitMat;
    ambient.coreBase = slitMat.color.clone();
    addObstacle(0, 0, S + 0.3, S + 0.3, H, 'core');
  }

  // 균열 (선체 파손 구멍)
  const holeTex = canvasTex(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, '#000003');
    gr.addColorStop(0.7, '#03050d');
    gr.addColorStop(0.92, '#1a0a05');
    gr.addColorStop(1, '#3a1406');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(200,220,255,${rand(0.2, 0.9)})`;
      const a = rand(0, 6.28), r = rand(0, w * 0.4);
      g.fillRect(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, 1.5, 1.5);
    }
  });
  const holeMat = new THREE.MeshBasicMaterial({ map: holeTex });
  const rimMat = glow(0xff6a1a, 2.2, { side: THREE.DoubleSide });
  for (const b of BREACH) {
    const seg = 26;
    const hg = new THREE.CircleGeometry(b.r, seg);
    const pa = hg.attributes.position;
    for (let i = 1; i < pa.count; i++) {
      const k = 1 + rand(-0.1, 0.08);
      pa.setXY(i, pa.getX(i) * k, pa.getY(i) * k);
    }
    const hole = new THREE.Mesh(hg, holeMat);
    hole.rotation.x = -Math.PI / 2;
    hole.position.set(b.x, 0.02, b.z);
    scene.add(hole);
    const rg = new THREE.RingGeometry(b.r * 0.9, b.r * 1.08, seg, 1);
    const ra = rg.attributes.position;
    for (let i = 0; i < ra.count; i++) {
      const k = 1 + rand(-0.06, 0.1);
      ra.setXY(i, ra.getX(i) * k, ra.getY(i) * k);
    }
    const rim = new THREE.Mesh(rg, rimMat);
    rim.rotation.x = -Math.PI / 2;
    rim.position.set(b.x, 0.025, b.z);
    scene.add(rim);
    // 휘어진 철판
    for (let i = 0; i < 5; i++) {
      const a = rand(0, Math.PI * 2);
      const p = new THREE.Mesh(new THREE.BoxGeometry(rand(0.5, 1.1), 0.08, rand(0.4, 0.8)), MAT.metal);
      p.position.set(b.x + Math.cos(a) * b.r * 1.05, 0.15, b.z + Math.sin(a) * b.r * 1.05);
      p.rotation.set(rand(-0.6, 0.6), -a, rand(0.3, 0.9) * (Math.random() < 0.5 ? -1 : 1));
      p.castShadow = true;
      scene.add(p);
    }
    ambient.emitters.push({ x: b.x, y: 0.1, z: b.z, r: b.r, rate: 1.5, color: [3.2, 1.2, 0.3] });
  }

  // 경보등
  for (const [x, z] of [[-HW - 0.75, -HD - 0.75], [HW + 0.75, -HD - 0.75], [-HW - 0.75, HD + 0.75], [HW + 0.75, HD + 0.75]]) {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 1.6, 10), MAT.dark);
    base.position.set(x, 0.8, z);
    base.castShadow = true;
    scene.add(base);
    const mat = glow(0xff2020, 3);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 10), mat);
    bulb.position.set(x, 1.75, z);
    scene.add(bulb);
    const light = new THREE.PointLight(0xff2a1a, 0, 0, 2);
    light.position.set(x * 0.93, 2.6, z * 0.9);
    scene.add(light);
    ambient.alarms.push({ mat, light, base: mat.color.clone() });
  }
}

function drawCrate(g, w, h, base) {
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(0,0,0,0.45)';
  g.lineWidth = 14;
  g.strokeRect(7, 7, w - 14, h - 14);
  g.lineWidth = 4;
  g.strokeStyle = 'rgba(0,0,0,0.28)';
  for (let i = 1; i < 4; i++) {
    g.beginPath();
    g.moveTo(20, i * 64);
    g.lineTo(w - 20, i * 64);
    g.stroke();
  }
  g.save();
  g.beginPath();
  g.rect(20, 176, w - 40, 40);
  g.clip();
  g.fillStyle = '#121214';
  g.fillRect(20, 176, w - 40, 40);
  g.fillStyle = '#f2c230';
  for (let x = -40; x < w; x += 28) {
    g.beginPath();
    g.moveTo(x, 216);
    g.lineTo(x + 14, 216);
    g.lineTo(x + 54, 176);
    g.lineTo(x + 40, 176);
    g.fill();
  }
  g.restore();
  g.fillStyle = 'rgba(15,15,20,0.85)';
  g.font = 'bold 40px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
  g.textAlign = 'center';
  g.fillText('화물-' + Math.floor(rand(10, 99)), w / 2, 112);
  grime(g, w, h, 60);
}

// 조명
const hemi = new THREE.HemisphereLight(0x9ab4ff, 0x1a1222, 0.75);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xe6eeff, 1.9);
sun.position.set(-14, 32, 12);
sun.target.position.set(0, 0, 0);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 30, bottom: -30, near: 1, far: 90 });
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
const rim = new THREE.DirectionalLight(0x6a4cff, 0.5);
rim.position.set(20, 10, -20);
scene.add(rim);

const space = buildSpace();
buildDeck();

// 폭발/섬광 조명 풀 (조명 개수를 고정해 셰이더 재컴파일 방지)
const flashLights = [];
for (let i = 0; i < 3; i++) {
  const l = new THREE.PointLight(0xff8a3a, 0, 0, 2);
  l.position.set(0, -50, 0);
  scene.add(l);
  flashLights.push({ l, t: 0, dur: 1, peak: 0 });
}
let flashIdx = 0;
function flashLight(x, y, z, color, peak, dur = 0.35) {
  const f = flashLights[flashIdx];
  flashIdx = (flashIdx + 1) % flashLights.length;
  f.l.color.setHex(color);
  f.l.position.set(x, y, z);
  f.peak = peak;
  f.t = dur;
  f.dur = dur;
}

// =====================================================================
//  플레이어
// =====================================================================
function makePlayer() {
  const g = new THREE.Group();
  const suit = new THREE.MeshStandardMaterial({ color: 0xdfe4ec, metalness: 0.25, roughness: 0.45 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2b313c, metalness: 0.6, roughness: 0.4 });
  const accent = new THREE.MeshStandardMaterial({ color: 0xff8a1f, metalness: 0.3, roughness: 0.5 });
  const body = new THREE.Group();
  g.add(body);
  const add = (geo, mat, x, y, z, parent = body) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    parent.add(m);
    return m;
  };
  const legGeo = new THREE.BoxGeometry(0.26, 0.62, 0.3);
  const hipL = new THREE.Group(), hipR = new THREE.Group();
  hipL.position.set(-0.19, 0.66, 0);
  hipR.position.set(0.19, 0.66, 0);
  body.add(hipL, hipR);
  add(legGeo, dark, 0, -0.31, 0, hipL);
  add(legGeo, dark, 0, -0.31, 0, hipR);
  add(new THREE.BoxGeometry(0.3, 0.14, 0.42), accent, 0, -0.6, 0.05, hipL);
  add(new THREE.BoxGeometry(0.3, 0.14, 0.42), accent, 0, -0.6, 0.05, hipR);
  add(new THREE.BoxGeometry(0.78, 0.7, 0.5), suit, 0, 1.02, 0);
  add(new THREE.BoxGeometry(0.5, 0.06, 0.02), MAT.cyan, 0, 1.14, 0.26);
  add(new THREE.BoxGeometry(0.3, 0.2, 0.42), accent, -0.5, 1.32, 0);
  add(new THREE.BoxGeometry(0.3, 0.2, 0.42), accent, 0.5, 1.32, 0);
  add(new THREE.BoxGeometry(0.62, 0.62, 0.3), dark, 0, 1.06, -0.38);
  add(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 8), MAT.cyan, -0.18, 1.06, -0.55);
  add(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 8), MAT.cyan, 0.18, 1.06, -0.55);
  add(new THREE.SphereGeometry(0.27, 16, 12), suit, 0, 1.6, 0);
  add(new THREE.BoxGeometry(0.42, 0.13, 0.14), MAT.cyan, 0, 1.62, 0.19);
  add(new THREE.BoxGeometry(0.18, 0.18, 0.55), suit, 0.44, 1.12, 0.22);
  const la = add(new THREE.BoxGeometry(0.18, 0.18, 0.55), suit, -0.22, 1.12, 0.36);
  la.rotation.y = 0.7;
  add(new THREE.BoxGeometry(0.17, 0.22, 1.05), dark, 0.36, 1.15, 0.62);
  add(new THREE.BoxGeometry(0.05, 0.05, 0.75), MAT.cyan, 0.36, 1.28, 0.62);
  const muzzle = new THREE.Object3D();
  muzzle.position.set(0.36, SHOT_Y, 1.2);
  g.add(muzzle);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.9, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x35e0ff).multiplyScalar(1.5), transparent: true, opacity: 0.6, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.03;
  g.add(ring);
  const muzzleLight = new THREE.PointLight(0x5ae4ff, 0, 0, 2);
  muzzleLight.position.set(0.36, SHOT_Y + 0.2, 1.4);
  g.add(muzzleLight);
  return { group: g, body, hipL, hipR, muzzle, ring, suit, muzzleLight };
}
const player = makePlayer();
scene.add(player.group);

// 레이저 조준선
const laserGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, 1)]);
const laserMat = new THREE.LineBasicMaterial({ color: new THREE.Color(0x4ae4ff).multiplyScalar(1.4), transparent: true, opacity: 0.28, depthWrite: false });
const laser = new THREE.Line(laserGeo, laserMat);
laser.frustumCulled = false;
laser.visible = false;
scene.add(laser);

// =====================================================================
//  드론
// =====================================================================
const GEO = {
  oct: new THREE.OctahedronGeometry(0.45, 0),
  eye: new THREE.SphereGeometry(0.13, 12, 8),
  ring: new THREE.TorusGeometry(0.62, 0.05, 6, 28),
  cone: new THREE.ConeGeometry(0.55, 1.6, 4).rotateX(Math.PI / 2),
  fin: new THREE.BoxGeometry(1.5, 0.08, 0.45),
  engine: new THREE.CylinderGeometry(0.18, 0.24, 0.3, 10).rotateX(Math.PI / 2),
  sphere: new THREE.SphereGeometry(0.6, 18, 12),
  barrel: new THREE.CylinderGeometry(0.1, 0.14, 0.8, 8).rotateX(Math.PI / 2),
  band: new THREE.TorusGeometry(0.66, 0.07, 8, 28),
  tip: new THREE.SphereGeometry(0.14, 10, 8),
  arm: new THREE.BoxGeometry(0.1, 0.1, 0.6),
  rotor: new THREE.CylinderGeometry(0.4, 0.4, 0.04, 16),
  rotorSmall: new THREE.CylinderGeometry(0.26, 0.26, 0.04, 12),
  tankHull: new THREE.BoxGeometry(1.7, 0.75, 1.7),
  tankTop: new THREE.BoxGeometry(1.1, 0.4, 1.1),
  tankEye: new THREE.BoxGeometry(0.9, 0.14, 0.06),
  bossCore: new THREE.IcosahedronGeometry(1.25, 1),
  bossTorus: new THREE.TorusGeometry(2.3, 0.3, 10, 48),
  bossTorus2: new THREE.TorusGeometry(1.75, 0.18, 8, 40),
  bossPlate: new THREE.BoxGeometry(0.9, 0.5, 1.2),
  tele: new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5),
};
const rotorMat = new THREE.MeshBasicMaterial({ color: 0xb0c4de, transparent: true, opacity: 0.35, depthWrite: false });

const DEF = {
  scout: { hp: 2, speed: 6.2, r: 0.6, pts: 100, dmg: 8, accel: 5, boom: 0.8, col: [3.2, 1.4, 0.35], hex: 0xff8a3a },
  charger: { hp: 5, speed: 4.2, r: 0.75, pts: 200, dmg: 18, accel: 4, boom: 1.0, col: [3.4, 0.6, 0.4], hex: 0xff4a3a },
  shooter: { hp: 6, speed: 3.8, r: 0.75, pts: 250, dmg: 10, accel: 3, boom: 1.0, col: [3, 0.7, 2.6], hex: 0xff4ad8 },
  tank: { hp: 20, speed: 2.3, r: 1.25, pts: 500, dmg: 25, accel: 2, boom: 1.7, col: [3.2, 2.4, 0.4], hex: 0xffc23a },
  boss: { hp: 220, speed: 2.1, r: 2.6, pts: 5000, dmg: 30, accel: 1.5, boom: 3.4, col: [3.4, 1.2, 0.6], hex: 0xff5a3a },
};

function makeDroneMesh(type) {
  const g = new THREE.Group();
  const parts = { spin: [] };
  const extra = [];
  let hull;
  const add = (geo, mat, x = 0, y = 0, z = 0, shadow = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = shadow;
    g.add(m);
    return m;
  };
  if (type === 'scout') {
    hull = new THREE.MeshStandardMaterial({ color: 0x9aa0aa, metalness: 0.6, roughness: 0.35 });
    add(GEO.oct, hull).scale.set(1, 0.6, 1.2);
    add(GEO.eye, MAT.red, 0, 0, 0.45, false);
    const r = add(GEO.ring, MAT.orange, 0, 0, 0, false);
    r.rotation.x = Math.PI / 2;
    parts.ring = r;
  } else if (type === 'charger') {
    hull = new THREE.MeshStandardMaterial({ color: 0x8a2a2a, metalness: 0.55, roughness: 0.35 });
    add(GEO.cone, hull);
    add(GEO.fin, MAT.dark, 0, 0, -0.3);
    add(GEO.engine, MAT.dark, 0, 0, -0.85);
    add(GEO.tip, MAT.orange, 0, 0, -1.0, false).scale.set(1.2, 1.2, 0.5);
    add(GEO.eye, MAT.red, 0, 0.15, 0.4, false);
    for (const sx of [-0.72, 0.72]) add(GEO.tip, MAT.red, sx, 0, -0.3, false).scale.setScalar(0.6);
    const teleMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff2a2a).multiplyScalar(1.8), transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending });
    extra.push(teleMat);
    const tele = new THREE.Mesh(GEO.tele, teleMat);
    tele.scale.set(1.3, 1, 11);
    tele.visible = false;
    g.add(tele);
    parts.tele = tele;
  } else if (type === 'shooter') {
    hull = new THREE.MeshStandardMaterial({ color: 0x5a4a78, metalness: 0.55, roughness: 0.3 });
    add(GEO.sphere, hull).scale.set(1, 0.75, 1);
    const b = add(GEO.band, MAT.magenta);
    b.rotation.x = Math.PI / 2;
    add(GEO.barrel, MAT.dark, 0, 0, 0.7);
    const tipMat = glow(0xff2fd0, 2.4);
    extra.push(tipMat);
    parts.tip = add(GEO.tip, tipMat, 0, 0, 1.12, false);
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (i * Math.PI) / 2;
      const arm = add(GEO.arm, MAT.dark, Math.sin(a) * 0.75, 0.1, Math.cos(a) * 0.75);
      arm.rotation.y = a;
      const r = add(GEO.rotorSmall, rotorMat, Math.sin(a) * 1.05, 0.2, Math.cos(a) * 1.05, false);
      parts.spin.push(r);
    }
  } else if (type === 'tank') {
    hull = new THREE.MeshStandardMaterial({ color: 0x7a6a3a, metalness: 0.6, roughness: 0.4 });
    add(GEO.tankHull, hull);
    add(GEO.tankTop, MAT.dark, 0, 0.5, -0.1);
    add(GEO.tankEye, MAT.yellow, 0, 0.1, 0.86, false);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const arm = add(GEO.arm, MAT.dark, sx * 0.95, 0.25, sz * 0.95);
      arm.rotation.y = Math.atan2(sx, sz);
      parts.spin.push(add(GEO.rotor, rotorMat, sx * 1.2, 0.35, sz * 1.2, false));
      add(GEO.tip, MAT.yellow, sx * 0.86, -0.1, sz * 0.86, false).scale.setScalar(0.7);
    }
  } else if (type === 'boss') {
    hull = new THREE.MeshStandardMaterial({ color: 0x3a3f4c, metalness: 0.7, roughness: 0.3 });
    const coreMat = glow(0xff2a2a, 2.6);
    extra.push(coreMat);
    parts.coreMat = coreMat;
    parts.core = add(GEO.bossCore, coreMat, 0, 0, 0, false);
    parts.t1 = add(GEO.bossTorus, hull);
    parts.t1.rotation.x = Math.PI / 2;
    parts.t2 = add(GEO.bossTorus2, MAT.orange, 0, 0, 0, false);
    parts.plates = new THREE.Group();
    g.add(parts.plates);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI * 2) / 6;
      const p = new THREE.Mesh(GEO.bossPlate, hull);
      p.position.set(Math.sin(a) * 2.3, 0, Math.cos(a) * 2.3);
      p.rotation.y = a;
      p.castShadow = true;
      parts.plates.add(p);
      const l = new THREE.Mesh(GEO.tip, MAT.red);
      l.position.set(Math.sin(a) * 2.75, 0, Math.cos(a) * 2.75);
      parts.plates.add(l);
    }
  }
  return { g, hull, parts, extra };
}

// =====================================================================
//  풀 / 엔티티 배열
// =====================================================================
class Pool {
  constructor(make) {
    this.make = make;
    this.free = [];
  }
  get() {
    const m = this.free.pop() || this.make();
    m.visible = true;
    return m;
  }
  put(m) {
    m.visible = false;
    this.free.push(m);
  }
}
const pbGeo = new THREE.BoxGeometry(0.13, 0.13, 0.8);
const pbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 2.6, 3.2) });
const pbOverMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.8, 0.5) });
const ebGeo = new THREE.SphereGeometry(0.22, 12, 8);
const ebMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.5, 2.6) });
const bbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 0.9, 0.3) });
const mkMesh = (geo, mat) => () => {
  const m = new THREE.Mesh(geo, mat);
  m.frustumCulled = false;
  scene.add(m);
  return m;
};
const pbPool = new Pool(mkMesh(pbGeo, pbMat));
const pbOverPool = new Pool(mkMesh(pbGeo, pbOverMat));
const ebPool = new Pool(mkMesh(ebGeo, ebMat));
const bbPool = new Pool(mkMesh(ebGeo, bbMat));

let drones = [];
let bullets = [];
let ebullets = [];
let pickups = [];
let timers = [];
let empRings = [];

// 그을음 자국
const scorchGeo = new THREE.CircleGeometry(1, 20);
const scorches = [];
for (let i = 0; i < 30; i++) {
  const m = new THREE.Mesh(scorchGeo, new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.022;
  m.visible = false;
  scene.add(m);
  scorches.push({ m, t: 0 });
}
let scorchIdx = 0;
function scorch(x, z, s) {
  if (Math.abs(x) > HW + 1 || Math.abs(z) > HD + 1) return;
  const sc = scorches[scorchIdx];
  scorchIdx = (scorchIdx + 1) % scorches.length;
  sc.m.position.x = x;
  sc.m.position.z = z;
  sc.m.scale.setScalar(s * rand(0.8, 1.2));
  sc.m.visible = true;
  sc.t = 10;
}

// =====================================================================
//  게임 상태
// =====================================================================
const G = {
  state: 'title',
  t: 0,
  score: 0,
  kills: 0,
  combo: 0,
  comboTimer: 0,
  maxCombo: 0,
  spawnTimer: 1,
  eventIdx: 0,
  stageName: '',
  stage: 1,
  boss: null,
  shake: 0,
  endT: 0,
  won: false,
  bonus: 0,
  lastSec: -1,
  best: Number(localStorage.getItem(BEST_KEY) || 0),
};
const P = {
  pos: new THREE.Vector3(0, 0, 5),
  vel: new THREE.Vector3(),
  kb: new THREE.Vector3(),
  dashDir: new THREE.Vector3(0, 0, -1),
  hp: 100,
  maxHp: 100,
  invuln: 0,
  dashT: 0,
  dashCd: 0,
  fireCd: 0,
  heat: 0,
  heatDelay: 0,
  overheated: false,
  emp: 1,
  empProg: 0,
  spreadT: 0,
  overT: 0,
  facing: Math.PI,
  walk: 0,
  alive: true,
};

// =====================================================================
//  입력
// =====================================================================
const keys = new Set();
const input = { firing: false, mx: innerWidth / 2, my: innerHeight / 2 };
const mouseNDC = new THREE.Vector2();
const aim = new THREE.Vector3(0, SHOT_Y, 0);
const raycaster = new THREE.Raycaster();
const aimPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -SHOT_Y);

addEventListener('keydown', (e) => {
  const c = e.code;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(c)) e.preventDefault();
  if (e.repeat) {
    keys.add(c);
    return;
  }
  keys.add(c);
  if (G.state === 'title' && (c === 'Enter' || c === 'NumpadEnter')) return startFromUI();
  if (G.state === 'over' && (c === 'Enter' || c === 'KeyR' || c === 'NumpadEnter')) return startFromUI();
  if (c === 'KeyM') {
    const m = sfx.toggleMute();
    el.muteInd.textContent = m ? '꺼짐 (M)' : '켜짐 (M)';
  }
  if (c === 'KeyP' || c === 'Escape') {
    if (G.state === 'playing') pauseGame(true);
    else if (G.state === 'paused') pauseGame(false);
  }
  if (G.state !== 'playing') return;
  if (c === 'Space' || c === 'ShiftLeft' || c === 'ShiftRight') tryDash();
  if (c === 'KeyE' || c === 'KeyQ') useEmp();
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('mousemove', (e) => {
  input.mx = e.clientX;
  input.my = e.clientY;
  el.cross.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
});
canvas.addEventListener('mousedown', (e) => {
  if (e.button === 0) input.firing = true;
  if (e.button === 2 && G.state === 'playing') useEmp();
});
addEventListener('mouseup', (e) => {
  if (e.button === 0) input.firing = false;
});
addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('blur', () => {
  keys.clear();
  input.firing = false;
  if (G.state === 'playing') pauseGame(true);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && G.state === 'playing') pauseGame(true);
});

// =====================================================================
//  DOM / HUD
// =====================================================================
const $ = (id) => document.getElementById(id);
const el = {
  hud: $('hud'), hpFill: $('hpFill'), hpBar: $('hpFill').parentElement, hpText: $('hpText'),
  heatFill: $('heatFill'), heatBar: $('heatFill').parentElement, heatState: $('heatState'),
  dashFill: $('dashFill'), dashBar: $('dashFill').parentElement, empPips: $('empPips'),
  timer: $('timer'), stage: $('stage'), bossWrap: $('bossWrap'), bossFill: $('bossFill'),
  score: $('score'), combo: $('combo'), kills: $('kills'), buffs: $('buffs'), muteInd: $('muteInd'),
  banner: $('banner'), bannerTitle: $('bannerTitle'), bannerSub: $('bannerSub'), pops: $('pops'),
  cross: $('crosshair'), hurt: $('hurt'), title: $('title'), pause: $('pause'), over: $('over'),
  startBtn: $('startBtn'), restartBtn: $('restartBtn'), resumeBtn: $('resumeBtn'), bestTitle: $('bestTitle'),
  overTitle: $('overTitle'), overSub: $('overSub'), overStats: $('overStats'), overEyebrow: $('overEyebrow'),
};
const pips = [];
for (let i = 0; i < 3; i++) {
  const p = document.createElement('div');
  p.className = 'pip';
  const f = document.createElement('div');
  p.appendChild(f);
  el.empPips.appendChild(p);
  pips.push({ p, f });
}
el.bestTitle.textContent = '최고 점수 ' + G.best.toLocaleString('ko-KR');
el.startBtn.addEventListener('click', startFromUI);
el.restartBtn.addEventListener('click', startFromUI);
el.resumeBtn.addEventListener('click', () => pauseGame(false));

const hudCache = {};
function setText(key, node, v) {
  if (hudCache[key] !== v) {
    hudCache[key] = v;
    node.textContent = v;
  }
}
function setHTML(key, node, v) {
  if (hudCache[key] !== v) {
    hudCache[key] = v;
    node.innerHTML = v;
  }
}
function setWidth(key, node, f) {
  const v = (clamp(f, 0, 1) * 100).toFixed(1) + '%';
  if (hudCache[key] !== v) {
    hudCache[key] = v;
    node.style.width = v;
  }
}
function setClass(node, cls, on) {
  if (node.classList.contains(cls) !== on) node.classList.toggle(cls, on);
}
const comboMult = () => Math.min(5, 1 + Math.floor(G.combo / 6));

function updateHUD() {
  setText('hp', el.hpText, String(Math.ceil(P.hp)));
  setWidth('hpw', el.hpFill, P.hp / P.maxHp);
  setClass(el.hpBar, 'low', P.hp <= 30);
  setWidth('heat', el.heatFill, P.overT > 0 ? 1 : P.heat);
  setClass(el.heatBar, 'hot', P.overheated);
  setClass(el.heatBar, 'cool', P.overT > 0);
  setText('heatS', el.heatState, P.overT > 0 ? '과충전' : P.overheated ? '과열! 냉각 중' : P.heat > 0.75 ? '위험' : '');
  setWidth('dash', el.dashFill, 1 - Math.max(0, P.dashCd) / DASH_CD);
  setClass(el.dashBar, 'ready', P.dashCd <= 0);
  for (let i = 0; i < 3; i++) {
    const f = i < P.emp ? 1 : i === P.emp ? P.empProg : 0;
    setWidth('pip' + i, pips[i].f, f);
    setClass(pips[i].p, 'full', i < P.emp);
  }
  const remain = GAME_TIME - G.t;
  setText('timer', el.timer, fmtTime(remain));
  setClass(el.timer, 'urgent', remain <= 10);
  setText('stage', el.stage, G.stageName);
  setText('score', el.score, G.score.toLocaleString('ko-KR'));
  setText('kills', el.kills, String(G.kills));
  setHTML('combo', el.combo, G.combo >= 2 ? `콤보 ${G.combo} · <span class="mult">x${comboMult()}</span>` : '');
  let b = '';
  if (P.spreadT > 0) b += `<div class="buff spread">확산탄 ${Math.ceil(P.spreadT)}초</div>`;
  if (P.overT > 0) b += `<div class="buff over">과충전 ${Math.ceil(P.overT)}초</div>`;
  setHTML('buffs', el.buffs, b);
  const bossOn = !!(G.boss && !G.boss.dead);
  setClass(el.bossWrap, 'hidden', !bossOn);
  if (bossOn) setWidth('boss', el.bossFill, G.boss.hp / G.boss.maxHp);
  setClass(el.cross, 'hot', P.overheated);
  el.hurt.style.opacity = String(Math.max(hurtFlash, P.hp <= 30 && G.state === 'playing' ? 0.25 + 0.15 * Math.sin(clockT * 6) : 0));
}

let bannerTO = 0;
function banner(title, sub, kind = '') {
  el.bannerTitle.textContent = title;
  el.bannerSub.textContent = sub || '';
  el.banner.className = '';
  void el.banner.offsetWidth;
  el.banner.className = 'show ' + kind;
  clearTimeout(bannerTO);
  bannerTO = setTimeout(() => (el.banner.className = ''), 2700);
}

// 떠오르는 점수 텍스트
const pops = [];
const popPool = [];
const projV = new THREE.Vector3();
function popText(x, y, z, text, cls = 'score') {
  if (pops.length > 28) {
    const old = pops.shift();
    old.node.remove();
    popPool.push(old.node);
  }
  const node = popPool.pop() || document.createElement('div');
  node.className = 'pop ' + cls;
  node.textContent = text;
  node.style.opacity = '1';
  el.pops.appendChild(node);
  pops.push({ node, x, y, z, life: 0.9 });
}
function updatePops(dt) {
  for (let i = pops.length - 1; i >= 0; i--) {
    const p = pops[i];
    p.life -= dt;
    p.y += dt * 1.6;
    if (p.life <= 0) {
      p.node.remove();
      popPool.push(p.node);
      pops.splice(i, 1);
      continue;
    }
    projV.set(p.x, p.y, p.z).project(camera);
    const sx = (projV.x * 0.5 + 0.5) * innerWidth;
    const sy = (-projV.y * 0.5 + 0.5) * innerHeight;
    p.node.style.transform = `translate(${sx}px, ${sy}px) translate(-50%, -50%)`;
    p.node.style.opacity = String(Math.min(1, p.life / 0.4));
  }
}
function clearPops() {
  for (const p of pops) {
    p.node.remove();
    popPool.push(p.node);
  }
  pops.length = 0;
}

let hurtFlash = 0;

// =====================================================================
//  충돌 도우미
// =====================================================================
function resolveObstacles(pos, r) {
  let hit = false;
  for (const o of OBST) {
    const cx = clamp(pos.x, o.minX, o.maxX), cz = clamp(pos.z, o.minZ, o.maxZ);
    const dx = pos.x - cx, dz = pos.z - cz;
    const d2 = dx * dx + dz * dz;
    if (d2 < r * r) {
      hit = true;
      if (d2 > 1e-8) {
        const d = Math.sqrt(d2);
        pos.x += (dx / d) * (r - d);
        pos.z += (dz / d) * (r - d);
      } else {
        const l = pos.x - o.minX, rr = o.maxX - pos.x, t = pos.z - o.minZ, b = o.maxZ - pos.z;
        const m = Math.min(l, rr, t, b);
        if (m === l) pos.x = o.minX - r;
        else if (m === rr) pos.x = o.maxX + r;
        else if (m === t) pos.z = o.minZ - r;
        else pos.z = o.maxZ + r;
      }
    }
  }
  return hit;
}
function resolvePlayer(pos) {
  resolveObstacles(pos, PLAYER_R);
  for (const b of BREACH) {
    const dx = pos.x - b.x, dz = pos.z - b.z;
    const d = Math.hypot(dx, dz);
    const rr = b.r * 0.92 + PLAYER_R;
    if (d < rr) {
      const k = d > 1e-5 ? 1 / d : 0;
      pos.x = b.x + (k ? dx * k : 1) * rr;
      pos.z = b.z + (k ? dz * k : 0) * rr;
    }
  }
  pos.x = clamp(pos.x, -HW, HW);
  pos.z = clamp(pos.z, -HD, HD);
}
function hitsObstacle(x, z, pad) {
  for (const o of OBST) if (x > o.minX - pad && x < o.maxX + pad && z > o.minZ - pad && z < o.maxZ + pad) return true;
  return false;
}
function segHit(ax, az, bx, bz, cx, cz, r) {
  const dx = bx - ax, dz = bz - az;
  const l2 = dx * dx + dz * dz;
  let t = l2 > 0 ? ((cx - ax) * dx + (cz - az) * dz) / l2 : 0;
  t = clamp(t, 0, 1);
  const px = ax + dx * t - cx, pz = az + dz * t - cz;
  return px * px + pz * pz < r * r;
}

// =====================================================================
//  이펙트
// =====================================================================
function explode(x, y, z, size = 1, col = [3.2, 1.4, 0.35], hex = 0xff8a3a, sound = true) {
  particles.emit(x, y, z, { count: Math.floor(26 * size), speed: 7 * size, color: col, size: 0.35 * Math.sqrt(size), life: 0.6, gravity: -4, drag: 2.2 });
  particles.emit(x, y, z, { count: Math.floor(10 * size), speed: 2.5 * size, color: [3, 2.6, 1.8], size: 0.9 * Math.sqrt(size), life: 0.22, gravity: 0, drag: 4 });
  particles.emit(x, y, z, { count: Math.floor(10 * size), speed: 10 * size, color: [2, 2, 2.2], size: 0.14, life: 0.9, gravity: -14, drag: 0.6, up: 0.6 });
  flashLight(x, y + 0.6, z, hex, 45 * size, 0.3 + 0.08 * size);
  scorch(x, z, 0.7 * size);
  G.shake = Math.min(1, G.shake + 0.14 * size);
  if (sound) sfx.explode(size);
}
function later(sec, fn) {
  timers.push({ t: sec, fn });
}

function spawnEmpRing(x, z, radius, color = 0x4ae4ff) {
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.2), transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const m = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 64), mat);
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.3, z);
  scene.add(m);
  empRings.push({ m, mat, t: 0, dur: 0.45, radius });
}

// =====================================================================
//  드론 생성 / 피해 / 파괴
// =====================================================================
function spawnDrone(type, x, z) {
  const def = DEF[type];
  const mesh = makeDroneMesh(type);
  const hpMul = type === 'boss' ? 1 : 1 + G.t / 150;
  const hp = Math.ceil(def.hp * hpMul);
  const d = {
    type, def, g: mesh.g, hull: mesh.hull, parts: mesh.parts, extra: mesh.extra,
    pos: new THREE.Vector3(x, 0, z), vel: new THREE.Vector3(),
    hp, maxHp: hp, speed: def.speed * rand(0.92, 1.08), r: def.r, pts: def.pts, dmg: def.dmg, accel: def.accel,
    age: 0, seed: rand(0, 10), flash: 0, face: Math.atan2(P.pos.x - x, P.pos.z - z),
    y: type === 'boss' ? 4.3 : FLY_Y, state: 'approach', timer: rand(0.8, 1.8), dir: new THREE.Vector3(),
    strafe: Math.random() < 0.5 ? 1 : -1, strafeT: rand(1, 3), fireT: rand(1.6, 2.6),
    ringT: 3, ringFlip: false, burstT: 5.5, burstN: 0, burstGap: 0, spawnT: 7, dead: false, contactCd: 0,
  };
  mesh.g.position.set(x, d.y, z);
  mesh.g.rotation.y = d.face;
  scene.add(mesh.g);
  drones.push(d);
  if (Math.abs(x) < HW + 6 && Math.abs(z) < HD + 6) particles.emit(x, d.y, z, { count: 12, speed: 4, color: [1.2, 0.5, 2.8], size: 0.4, life: 0.45, gravity: 0, drag: 3 });
  return d;
}

function damageDrone(d, dmg, kx, kz) {
  if (d.dead) return;
  d.hp -= dmg;
  d.flash = 0.07;
  const kb = { scout: 2.4, charger: 1.2, shooter: 1.5, tank: 0.35, boss: 0 }[d.type];
  if (!(d.type === 'charger' && d.state === 'dash')) {
    d.vel.x += kx * kb;
    d.vel.z += kz * kb;
  }
  sfx.hit();
  if (d.hp <= 0) killDrone(d, true);
}

function killDrone(d, scored = true, quiet = false) {
  if (d.dead) return;
  d.dead = true;
  scene.remove(d.g);
  d.hull.dispose();
  for (const m of d.extra) m.dispose();
  const def = d.def;
  explode(d.pos.x, d.g.position.y, d.pos.z, def.boom, def.col, def.hex, !quiet);
  if (d === G.boss) {
    G.boss = null;
    for (let i = 1; i <= 5; i++) later(i * 0.12, () => explode(d.pos.x + rand(-2.5, 2.5), 2, d.pos.z + rand(-2.5, 2.5), 1.4, def.col, def.hex));
    if (scored) {
      banner('하이브 모선 격파!', '+5,000점 보너스', 'good');
      for (let i = 0; i < 3; i++) spawnPickup(pickType(), d.pos.x + rand(-2, 2), d.pos.z + rand(-2, 2));
    }
  }
  if (!scored) return;
  G.kills++;
  G.combo++;
  G.comboTimer = 2.6;
  G.maxCombo = Math.max(G.maxCombo, G.combo);
  const mult = comboMult();
  const pts = d.pts * mult;
  G.score += pts;
  popText(d.pos.x, d.g.position.y + 0.8, d.pos.z, mult > 1 ? `+${pts} (x${mult})` : `+${pts}`, d.type === 'boss' || d.type === 'tank' ? 'big' : 'score');
  // EMP 충전
  if (P.emp < 3) {
    P.empProg += d.type === 'boss' ? 1 : d.type === 'tank' ? 0.16 : 0.045;
    while (P.empProg >= 1 && P.emp < 3) {
      P.empProg -= 1;
      P.emp++;
      popText(P.pos.x, 2.6, P.pos.z, 'EMP 충전!', 'buff');
    }
    if (P.emp >= 3) P.empProg = 0;
  }
  // 분열
  if (d.type === 'tank') {
    for (let i = 0; i < 2; i++) {
      const s = spawnDrone('scout', d.pos.x + rand(-0.8, 0.8), d.pos.z + rand(-0.8, 0.8));
      s.vel.set(rand(-6, 6), 0, rand(-6, 6));
    }
  }
  // 아이템
  const chance = { scout: 0.045, charger: 0.09, shooter: 0.14, tank: 0.45, boss: 0 }[d.type];
  if (pickups.length < 4 && Math.random() < chance) spawnPickup(pickType(), d.pos.x, d.pos.z);
}

// =====================================================================
//  아이템
// =====================================================================
const PICK = {
  repair: { hex: 0x45ff7a, name: '수리 키트' },
  spread: { hex: 0x3fd2ff, name: '확산탄' },
  over: { hex: 0xffa126, name: '과충전' },
};
const pickGeo = {
  bar: new THREE.BoxGeometry(0.6, 0.18, 0.18),
  tet: new THREE.TetrahedronGeometry(0.22),
  oct: new THREE.OctahedronGeometry(0.34),
  ring: new THREE.RingGeometry(0.62, 0.78, 32),
};
const pickMats = {};
for (const k in PICK) {
  pickMats[k] = {
    gem: glow(PICK[k].hex, 2.4),
    ring: new THREE.MeshBasicMaterial({ color: new THREE.Color(PICK[k].hex).multiplyScalar(1.6), transparent: true, opacity: 0.7, depthWrite: false }),
  };
}
function pickType() {
  const r = Math.random();
  const repairW = P.hp < 45 ? 0.6 : 0.34;
  if (r < repairW) return 'repair';
  return Math.random() < 0.5 ? 'spread' : 'over';
}
function spawnPickup(type, x, z) {
  x = clamp(x, -HW + 1, HW - 1);
  z = clamp(z, -HD + 1, HD - 1);
  const pos = new THREE.Vector3(x, 0, z);
  resolvePlayer(pos);
  const g = new THREE.Group();
  const gem = new THREE.Group();
  const m = pickMats[type];
  if (type === 'repair') {
    gem.add(new THREE.Mesh(pickGeo.bar, m.gem));
    const v = new THREE.Mesh(pickGeo.bar, m.gem);
    v.rotation.z = Math.PI / 2;
    gem.add(v);
  } else if (type === 'spread') {
    for (let i = -1; i <= 1; i++) {
      const t = new THREE.Mesh(pickGeo.tet, m.gem);
      t.position.set(i * 0.3, Math.abs(i) * -0.08, 0);
      gem.add(t);
    }
  } else {
    const o = new THREE.Mesh(pickGeo.oct, m.gem);
    o.scale.set(0.7, 1.4, 0.7);
    gem.add(o);
  }
  gem.position.y = 1;
  g.add(gem);
  const ring = new THREE.Mesh(pickGeo.ring, m.ring);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  g.add(ring);
  g.position.copy(pos);
  scene.add(g);
  pickups.push({ g, gem, ring, type, pos, life: 12, age: 0 });
}
function updatePickups(dt) {
  for (let i = pickups.length - 1; i >= 0; i--) {
    const p = pickups[i];
    p.life -= dt;
    p.age += dt;
    p.gem.rotation.y += dt * 2.2;
    p.gem.position.y = 1 + Math.sin(p.age * 3) * 0.15;
    p.ring.scale.setScalar(1 + Math.sin(p.age * 5) * 0.08);
    p.g.visible = p.life > 3 || Math.floor(p.life * 8) % 2 === 0;
    const dx = P.pos.x - p.pos.x, dz = P.pos.z - p.pos.z;
    const d = Math.hypot(dx, dz);
    if (P.alive && d < 3.2 && d > 0.01) {
      const pull = (1 - d / 3.2) * 9 * dt;
      p.pos.x += (dx / d) * pull;
      p.pos.z += (dz / d) * pull;
      p.g.position.copy(p.pos);
    }
    if (P.alive && G.state === 'playing' && d < 1.2) {
      applyPickup(p.type);
      scene.remove(p.g);
      pickups.splice(i, 1);
      continue;
    }
    if (p.life <= 0) {
      scene.remove(p.g);
      pickups.splice(i, 1);
    }
  }
}
function applyPickup(type) {
  sfx.pickup();
  const c = new THREE.Color(PICK[type].hex);
  particles.emit(P.pos.x, 1, P.pos.z, { count: 24, speed: 4, color: [c.r * 3, c.g * 3, c.b * 3], size: 0.3, life: 0.5, gravity: 2, drag: 2 });
  if (type === 'repair') {
    const amt = Math.min(30, P.maxHp - P.hp);
    P.hp = Math.min(P.maxHp, P.hp + 30);
    popText(P.pos.x, 2.4, P.pos.z, `+${Math.round(amt)} 체력`, 'heal');
  } else if (type === 'spread') {
    P.spreadT = 10;
    popText(P.pos.x, 2.4, P.pos.z, '확산탄!', 'buff');
  } else {
    P.overT = 8;
    P.heat = 0;
    P.overheated = false;
    popText(P.pos.x, 2.4, P.pos.z, '과충전!', 'over');
  }
}

// =====================================================================
//  스테이지 이벤트 & 스폰
// =====================================================================
const EVENTS = [
  { t: 0.3, fn: () => setStage(1, '1단계 경보', '정찰 드론 접근 중 — 3분만 버티세요!') },
  { t: 30, fn: () => { setStage(2, '2단계 경보', '돌격 드론 탐지 — 붉은 경고선을 피하세요'); surge('scout', 8); } },
  { t: 60, fn: () => { setStage(3, '3단계 경보', '사수 드론 탐지 — 엄폐물 뒤로 피하세요'); surge('scout', 10); } },
  { t: 90, fn: () => { setStage(4, '4단계 경보', '중장갑 드론 탐지 — 격파 시 분열합니다'); surge('charger', 4); } },
  { t: 120, fn: () => { setStage(5, '5단계 경보', '드론 떼 대규모 접근!'); surge('scout', 16); surge('charger', 3); } },
  { t: 150, fn: () => { setStage(6, '최종 경보', '하이브 모선 접근! 30초만 더 버티세요'); spawnBoss(); } },
  { t: 170, fn: () => banner('구조선 접근 중', '10초만 더!', 'info') },
];
function setStage(n, name, sub) {
  G.stage = n;
  G.stageName = name;
  banner(name, sub);
  sfx.alarm();
}
function runEvents() {
  while (G.eventIdx < EVENTS.length && G.t >= EVENTS[G.eventIdx].t) {
    EVENTS[G.eventIdx].fn();
    G.eventIdx++;
  }
}
function edgePoint(minDist = 11) {
  let best = null;
  for (let tries = 0; tries < 10; tries++) {
    const side = Math.floor(Math.random() * 4);
    const m = 3;
    let x, z;
    if (side === 0) { x = rand(-HW, HW); z = -HD - m; }
    else if (side === 1) { x = rand(-HW, HW); z = HD + m; }
    else if (side === 2) { x = -HW - m; z = rand(-HD, HD); }
    else { x = HW + m; z = rand(-HD, HD); }
    best = { x, z };
    if (Math.hypot(x - P.pos.x, z - P.pos.z) > minDist) return best;
  }
  return best;
}
function surge(type, n) {
  for (let i = 0; i < n; i++) {
    const p = edgePoint(12);
    later(i * 0.08, () => G.state === 'playing' && spawnDrone(type, p.x, p.z));
  }
}
function spawnBoss() {
  const b = spawnDrone('boss', 0, -HD - 7);
  G.boss = b;
}
function pickEnemyType(t) {
  const w = {
    scout: 1,
    charger: t >= 30 ? Math.min(0.55, 0.25 + (t - 30) / 120) : 0,
    shooter: t >= 60 ? Math.min(0.45, 0.2 + (t - 60) / 150) : 0,
    tank: t >= 90 ? Math.min(0.22, 0.1 + (t - 90) / 300) : 0,
  };
  let sum = 0;
  for (const k in w) sum += w[k];
  let r = Math.random() * sum;
  for (const k in w) {
    r -= w[k];
    if (r <= 0) return k;
  }
  return 'scout';
}
function updateSpawning(dt) {
  const p = G.t / GAME_TIME;
  G.spawnTimer -= dt;
  if (G.spawnTimer > 0) return;
  let interval = lerp(1.5, 0.42, p);
  if (G.boss) interval *= 1.5;
  G.spawnTimer = interval * rand(0.8, 1.2);
  const cap = 16 + Math.floor(p * 44);
  if (drones.length >= cap) return;
  const type = pickEnemyType(G.t);
  let n = 1;
  if (type === 'scout') n = 1 + Math.floor(Math.random() * (1.5 + p * 3.5));
  else if (type === 'charger') n = 1 + (Math.random() < p ? 1 : 0);
  else if (type === 'shooter') n = 1 + (p > 0.7 && Math.random() < 0.5 ? 1 : 0);
  const sp = edgePoint();
  for (let i = 0; i < n; i++) spawnDrone(type, sp.x + rand(-1.6, 1.6), sp.z + rand(-1.6, 1.6));
}

// =====================================================================
//  사격 / 대시 / EMP
// =====================================================================
const tmpV = new THREE.Vector3();
function fireEnemy(x, z, dx, dz, speed, boss = false) {
  const pool = boss ? bbPool : ebPool;
  const m = pool.get();
  m.position.set(x, SHOT_Y, z);
  m.scale.setScalar(boss ? 1.25 : 1);
  ebullets.push({ m, pool, x, z, vx: dx * speed, vz: dz * speed, life: 6, dmg: boss ? 8 : 9, age: 0 });
}
function updateFiring(dt) {
  P.fireCd -= dt;
  const over = P.overT > 0;
  const rate = over ? 15 : 9.5;
  if (input.firing && P.alive && !P.overheated && P.fireCd <= 0) {
    P.fireCd += 1 / rate;
    if (P.fireCd < 0) P.fireCd = 0;
    player.muzzle.getWorldPosition(tmpV);
    let dx = aim.x - tmpV.x, dz = aim.z - tmpV.z;
    let len = Math.hypot(dx, dz);
    if (len < 1.5 || Math.hypot(aim.x - P.pos.x, aim.z - P.pos.z) < 1.6) {
      dx = Math.sin(P.facing);
      dz = Math.cos(P.facing);
      len = 1;
    }
    const base = Math.atan2(dx / len, dz / len);
    const angs = P.spreadT > 0 ? [-0.17, 0, 0.17] : [0];
    for (const a0 of angs) {
      const a = base + a0 + rand(-0.025, 0.025);
      const m = (over ? pbOverPool : pbPool).get();
      const vx = Math.sin(a) * BULLET_SPEED, vz = Math.cos(a) * BULLET_SPEED;
      m.position.set(tmpV.x, SHOT_Y, tmpV.z);
      m.rotation.y = a;
      bullets.push({ m, pool: over ? pbOverPool : pbPool, x: tmpV.x, z: tmpV.z, vx, vz, life: 0.85, dmg: 1 });
    }
    particles.emit(tmpV.x, SHOT_Y, tmpV.z, { count: 3, speed: 6, color: over ? [3, 1.8, 0.5] : [0.8, 2.6, 3.2], size: 0.22, life: 0.12, gravity: 0, drag: 6, dir: [dx, dz], cone: 0.4 });
    player.muzzleLight.intensity = 14;
    if (!over) {
      P.heat += 0.018;
      if (P.heat >= 1) {
        P.heat = 1;
        P.overheated = true;
        sfx.overheat();
        popText(P.pos.x, 2.6, P.pos.z, '과열!', 'warn');
        particles.emit(tmpV.x, SHOT_Y + 0.2, tmpV.z, { count: 16, speed: 2, color: [1, 1, 1.1], size: 0.4, life: 0.8, gravity: 3, drag: 2 });
      }
    }
    P.heatDelay = 0.22;
    sfx.shoot(over);
  }
  if (P.fireCd < 0) P.fireCd = 0;
  if (P.heatDelay > 0) P.heatDelay -= dt;
  else {
    P.heat -= dt * (P.overheated ? 0.6 : 0.7);
    if (P.heat <= 0) {
      P.heat = 0;
      P.overheated = false;
    }
  }
  if (P.overheated && Math.random() < dt * 14) {
    player.muzzle.getWorldPosition(tmpV);
    particles.emit(tmpV.x, SHOT_Y + 0.1, tmpV.z, { count: 1, speed: 0.6, color: [0.7, 0.7, 0.8], size: 0.35, life: 0.7, gravity: 2.5, drag: 1 });
  }
}
function moveInput() {
  let mx = 0, mz = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) mz -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) mz += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
  const l = Math.hypot(mx, mz);
  return l > 0 ? [mx / l, mz / l] : [0, 0];
}
function tryDash() {
  if (!P.alive || P.dashCd > 0 || P.dashT > 0) return;
  const [mx, mz] = moveInput();
  if (mx || mz) P.dashDir.set(mx, 0, mz);
  else P.dashDir.set(Math.sin(P.facing), 0, Math.cos(P.facing));
  P.dashT = DASH_TIME;
  P.dashCd = DASH_CD;
  sfx.dash();
  particles.emit(P.pos.x, 0.5, P.pos.z, { count: 14, speed: 4, color: [0.6, 2, 3], size: 0.35, life: 0.35, gravity: 0, drag: 4 });
}
function useEmp() {
  if (!P.alive || P.emp < 1) {
    if (P.alive) popText(P.pos.x, 2.4, P.pos.z, 'EMP 충전 부족', 'warn');
    return;
  }
  P.emp--;
  sfx.emp();
  spawnEmpRing(P.pos.x, P.pos.z, EMP_RADIUS);
  later(0.08, () => spawnEmpRing(P.pos.x, P.pos.z, EMP_RADIUS * 0.7, 0xaaf4ff));
  flashLight(P.pos.x, 2, P.pos.z, 0x5ae4ff, 140, 0.5);
  G.shake = Math.min(1, G.shake + 0.5);
  particles.emit(P.pos.x, 0.6, P.pos.z, { count: 90, speed: 16, color: [0.8, 2.4, 3.4], size: 0.3, life: 0.5, gravity: 0, drag: 3, up: 0 });
  for (const d of drones) {
    if (d.dead) continue;
    const dx = d.pos.x - P.pos.x, dz = d.pos.z - P.pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < EMP_RADIUS + d.r) {
      const k = dist > 0.01 ? 1 / dist : 0;
      if (d.type !== 'boss') {
        d.vel.x += dx * k * 14;
        d.vel.z += dz * k * 14;
        if (d.type === 'charger') {
          d.state = 'recover';
          d.timer = 1.2;
          if (d.parts.tele) d.parts.tele.visible = false;
        }
      }
      damageDrone(d, d.type === 'boss' ? 20 : 30, dx * k, dz * k);
    }
  }
  for (let i = ebullets.length - 1; i >= 0; i--) {
    const b = ebullets[i];
    if (Math.hypot(b.x - P.pos.x, b.z - P.pos.z) < EMP_RADIUS + 1.5) {
      particles.emit(b.x, SHOT_Y, b.z, { count: 4, speed: 2, color: [0.8, 2.4, 3.4], size: 0.2, life: 0.3, gravity: 0 });
      b.pool.put(b.m);
      ebullets.splice(i, 1);
    }
  }
}

// =====================================================================
//  플레이어 갱신 / 피격
// =====================================================================
function hurtPlayer(dmg, kx, kz) {
  if (!P.alive || P.invuln > 0 || P.dashT > 0 || G.state !== 'playing') return false;
  P.hp -= dmg;
  P.invuln = 0.75;
  P.kb.x += kx * 9;
  P.kb.z += kz * 9;
  if (G.combo >= 6) popText(P.pos.x, 2.6, P.pos.z, '콤보 끊김', 'warn');
  G.combo = 0;
  G.comboTimer = 0;
  G.shake = Math.min(1, G.shake + 0.5);
  hurtFlash = 0.85;
  sfx.hurt();
  particles.emit(P.pos.x, 1.1, P.pos.z, { count: 18, speed: 5, color: [3.2, 0.5, 0.4], size: 0.25, life: 0.45, gravity: -6 });
  if (P.hp <= 0) {
    P.hp = 0;
    die();
  }
  return true;
}
function updatePlayer(dt, controllable = true) {
  const [mx, mz] = controllable ? moveInput() : [0, 0];
  P.dashCd -= dt;
  if (P.dashT > 0) {
    P.dashT -= dt;
    P.vel.set(P.dashDir.x * DASH_SPEED, 0, P.dashDir.z * DASH_SPEED);
    particles.emit(P.pos.x + rand(-0.2, 0.2), rand(0.4, 1.4), P.pos.z + rand(-0.2, 0.2), { count: 3, speed: 0.6, color: [0.5, 1.8, 3], size: 0.45, life: 0.3, gravity: 0, drag: 3 });
    if (P.dashT <= 0) P.vel.multiplyScalar(0.35);
  } else {
    const k = 1 - Math.exp(-dt * 14);
    P.vel.x += (mx * PLAYER_SPEED - P.vel.x) * k;
    P.vel.z += (mz * PLAYER_SPEED - P.vel.z) * k;
  }
  P.pos.x += (P.vel.x + P.kb.x) * dt;
  P.pos.z += (P.vel.z + P.kb.z) * dt;
  P.kb.multiplyScalar(Math.exp(-dt * 7));
  resolvePlayer(P.pos);
  P.invuln -= dt;
  if (P.spreadT > 0) P.spreadT -= dt;
  if (P.overT > 0) P.overT -= dt;

  // 조준
  const ax = aim.x - P.pos.x, az = aim.z - P.pos.z;
  if (ax * ax + az * az > 0.04) P.facing = angLerp(P.facing, Math.atan2(ax, az), 1 - Math.exp(-dt * 30));

  player.group.position.set(P.pos.x, 0, P.pos.z);
  player.group.rotation.y = P.facing;
  const spd = Math.hypot(P.vel.x, P.vel.z);
  P.walk += dt * spd * 1.5;
  const sw = Math.sin(P.walk) * 0.65 * Math.min(1, spd / PLAYER_SPEED);
  player.hipL.rotation.x = sw;
  player.hipR.rotation.x = -sw;
  player.body.position.y = Math.abs(Math.cos(P.walk)) * 0.05 * Math.min(1, spd / PLAYER_SPEED);
  player.body.visible = !(P.invuln > 0 && Math.floor(P.invuln * 22) % 2 === 0);
  player.suit.emissive.setRGB(P.invuln > 0.55 ? 1.2 : 0, 0, 0);
  player.ring.material.opacity = P.dashT > 0 ? 1 : 0.55;
  player.muzzleLight.intensity *= Math.exp(-dt * 25);

  // 조준선
  player.muzzle.getWorldPosition(tmpV);
  const pa = laserGeo.attributes.position;
  const lx = aim.x - tmpV.x, lz = aim.z - tmpV.z;
  const ll = Math.hypot(lx, lz);
  const L = Math.min(ll, 16);
  const ux = ll > 0.01 ? lx / ll : Math.sin(P.facing), uz = ll > 0.01 ? lz / ll : Math.cos(P.facing);
  pa.setXYZ(0, tmpV.x, SHOT_Y, tmpV.z);
  pa.setXYZ(1, tmpV.x + ux * L, SHOT_Y, tmpV.z + uz * L);
  pa.needsUpdate = true;
  laser.visible = P.alive && controllable;
  laserMat.opacity = P.overheated ? 0.08 : 0.26;
}

// =====================================================================
//  드론 갱신
// =====================================================================
function onDeck(p, m = 0) {
  return Math.abs(p.x) < HW - m && Math.abs(p.z) < HD - m;
}
function updateDrones(dt) {
  const sm = 1 + G.t / 360;
  const active = G.state === 'playing';
  for (const d of drones) {
    if (d.dead) continue;
    d.age += dt;
    d.flash -= dt;
    d.contactCd -= dt;
    const dx = P.pos.x - d.pos.x, dz = P.pos.z - d.pos.z;
    const dist = Math.hypot(dx, dz) || 0.001;
    const nx = dx / dist, nz = dz / dist;
    let tx = 0, tz = 0;
    let direct = false;
    let face = Math.atan2(nx, nz);
    let jitter = 0;

    if (d.type === 'scout') {
      const w = Math.sin(d.age * 2.6 + d.seed) * 0.55;
      tx = (nx - nz * w) * d.speed * sm;
      tz = (nz + nx * w) * d.speed * sm;
      face = Math.atan2(tx, tz);
      d.parts.ring.rotation.z += dt * 8;
    } else if (d.type === 'charger') {
      const tele = d.parts.tele;
      if (d.state === 'approach') {
        tx = nx * d.speed * sm;
        tz = nz * d.speed * sm;
        d.timer -= dt;
        if (d.timer <= 0 && dist < 9.5 && d.age > 1.2 && onDeck(d.pos, -1) && active) {
          d.state = 'windup';
          d.timer = 0.8;
          d.dir.set(nx, 0, nz);
          tele.visible = true;
          sfx.charge();
        }
      } else if (d.state === 'windup') {
        d.timer -= dt;
        if (d.timer > 0.28) d.dir.set(nx, 0, nz);
        face = Math.atan2(d.dir.x, d.dir.z);
        tele.material.opacity = 0.25 + 0.35 * (Math.sin(d.age * 40) * 0.5 + 0.5);
        tele.position.y = -d.g.position.y + 0.05;
        d.hull.emissive.setRGB(1.6 * (1 - d.timer / 0.8), 0.1, 0);
        jitter = 0.06;
        if (d.timer <= 0) {
          d.state = 'dash';
          d.timer = 0.55;
          tele.visible = false;
        }
      } else if (d.state === 'dash') {
        d.timer -= dt;
        direct = true;
        d.vel.set(d.dir.x * 21 * sm, 0, d.dir.z * 21 * sm);
        face = Math.atan2(d.dir.x, d.dir.z);
        if (Math.random() < 0.8) particles.emit(d.pos.x - d.dir.x * 0.9, d.y, d.pos.z - d.dir.z * 0.9, { count: 2, speed: 1, color: [3.2, 1, 0.3], size: 0.4, life: 0.25, gravity: 0, drag: 4 });
        if (d.timer <= 0) {
          d.state = 'recover';
          d.timer = 0.9;
        }
      } else {
        d.timer -= dt;
        tx = nx * 1.2;
        tz = nz * 1.2;
        if (d.timer <= 0) {
          d.state = 'approach';
          d.timer = rand(1.2, 2.2);
        }
      }
      if (d.state !== 'windup' && d.flash <= 0) d.hull.emissive.setRGB(0, 0, 0);
    } else if (d.type === 'shooter') {
      const radial = dist > 12 ? 1 : dist < 7.5 ? -1 : 0;
      d.strafeT -= dt;
      if (d.strafeT <= 0) {
        d.strafe *= -1;
        d.strafeT = rand(1.5, 3);
      }
      tx = (nx * radial - nz * d.strafe * 0.7) * d.speed * sm;
      tz = (nz * radial + nx * d.strafe * 0.7) * d.speed * sm;
      if (d.pos.x > HW - 1.5) tx -= 3;
      if (d.pos.x < -HW + 1.5) tx += 3;
      if (d.pos.z > HD - 1.5) tz -= 3;
      if (d.pos.z < -HD + 1.5) tz += 3;
      d.fireT -= dt;
      const charging = d.fireT < 0.5;
      d.parts.tip.scale.setScalar(charging ? 1 + (0.5 - d.fireT) * 3 : 1);
      if (d.fireT <= 0) {
        if (dist < 22 && onDeck(d.pos, -1.5) && active) {
          const n = G.t > 120 ? 3 : 1;
          const base = Math.atan2(nx, nz);
          for (let i = 0; i < n; i++) {
            const a = base + (i - (n - 1) / 2) * 0.24;
            fireEnemy(d.pos.x + nx * 1.1, d.pos.z + nz * 1.1, Math.sin(a), Math.cos(a), 9.5 + G.t / 60);
          }
          sfx.enemyShot(false);
        }
        d.fireT = rand(2.0, 2.8) / (1 + (G.t / GAME_TIME) * 0.6);
      }
      for (const r of d.parts.spin) r.rotation.y += dt * 30;
    } else if (d.type === 'tank') {
      tx = nx * d.speed * sm;
      tz = nz * d.speed * sm;
      for (const r of d.parts.spin) r.rotation.y += dt * 26;
    } else if (d.type === 'boss') {
      const want = dist > 10 ? 1 : dist < 6 ? -0.6 : 0;
      tx = (nx * want - nz * 0.55) * d.speed;
      tz = (nz * want + nx * 0.55) * d.speed;
      if (d.pos.x > HW - 3) tx -= 2;
      if (d.pos.x < -HW + 3) tx += 2;
      if (d.pos.z > HD - 3) tz -= 2;
      if (d.pos.z < -HD + 3 && d.age > 6) tz += 2;
      if (d.age < 6) {
        tx = nx * 3;
        tz = 4;
      }
      const inside = onDeck(d.pos, 1);
      if (inside && active) {
        d.ringT -= dt;
        if (d.ringT <= 0) {
          d.ringT = 2.8;
          const n = 16, off = d.ringFlip ? Math.PI / n : 0;
          d.ringFlip = !d.ringFlip;
          for (let i = 0; i < n; i++) {
            const a = off + (i * Math.PI * 2) / n;
            fireEnemy(d.pos.x + Math.sin(a) * 2.2, d.pos.z + Math.cos(a) * 2.2, Math.sin(a), Math.cos(a), 6.5, true);
          }
          sfx.enemyShot(true);
        }
        d.burstT -= dt;
        if (d.burstT <= 0) {
          d.burstT = 4.6;
          d.burstN = 5;
          d.burstGap = 0;
        }
        if (d.burstN > 0) {
          d.burstGap -= dt;
          if (d.burstGap <= 0) {
            d.burstGap = 0.14;
            d.burstN--;
            fireEnemy(d.pos.x + nx * 2.4, d.pos.z + nz * 2.4, nx, nz, 12, true);
            sfx.enemyShot(false);
          }
        }
        d.spawnT -= dt;
        if (d.spawnT <= 0) {
          d.spawnT = 6.5;
          for (let i = 0; i < 3; i++) {
            const s = spawnDrone('scout', d.pos.x + rand(-2, 2), d.pos.z + rand(-2, 2));
            s.vel.set(rand(-5, 5), 0, rand(-5, 5));
          }
        }
      }
      d.parts.t1.rotation.y += dt * 1.1;
      d.parts.t2.rotation.x += dt * 1.7;
      d.parts.t2.rotation.y += dt * 0.6;
      d.parts.plates.rotation.y -= dt * 0.7;
      const pulse = 2 + Math.sin(d.age * 6) * 0.8 + (d.ringT < 0.5 ? 1.5 : 0);
      d.parts.coreMat.color.setRGB(pulse * 1.2, pulse * 0.2, pulse * 0.15);
      face = d.g.rotation.y;
    }

    if (!direct) {
      const k = 1 - Math.exp(-dt * d.accel);
      d.vel.x += (tx - d.vel.x) * k;
      d.vel.z += (tz - d.vel.z) * k;
    }
    d.pos.x += d.vel.x * dt;
    d.pos.z += d.vel.z * dt;
    if (d.type !== 'boss') {
      const hitWall = resolveObstacles(d.pos, d.r);
      if (hitWall && d.type === 'charger' && d.state === 'dash') {
        d.state = 'recover';
        d.timer = 1.3;
        d.vel.multiplyScalar(-0.3);
        particles.emit(d.pos.x, d.y, d.pos.z, { count: 14, speed: 5, color: [3, 2, 1], size: 0.2, life: 0.4 });
        sfx.ricochet();
      }
    }

    // 플레이어 접촉
    if (P.alive && active && dist < d.r + PLAYER_R) {
      if (d.type === 'scout') {
        if (P.invuln <= 0 && P.dashT <= 0) {
          hurtPlayer(d.dmg, -nx, -nz);
          killDrone(d, false);
          continue;
        }
      } else if (d.contactCd <= 0) {
        if (hurtPlayer(d.dmg, -nx, -nz)) {
          d.contactCd = 0.8;
          if (d.type !== 'boss') d.vel.set(-nx * 7, 0, -nz * 7);
          if (d.type === 'charger') {
            d.state = 'recover';
            d.timer = 1;
          }
        }
      }
    }

    // 메시
    const bob = Math.sin(d.age * 3.2 + d.seed) * (d.type === 'boss' ? 0.3 : 0.12);
    d.g.position.set(d.pos.x + (jitter ? rand(-jitter, jitter) : 0), d.y + bob, d.pos.z + (jitter ? rand(-jitter, jitter) : 0));
    if (d.type !== 'boss') d.g.rotation.y = angLerp(d.g.rotation.y, face, 1 - Math.exp(-dt * 9));
    // 기울임
    const lean = clamp(Math.hypot(d.vel.x, d.vel.z) * 0.03, 0, 0.35);
    d.g.rotation.x = d.type === 'boss' ? 0 : lean;
    if (d.type !== 'charger' || d.state !== 'windup') {
      if (d.flash > 0) d.hull.emissive.setRGB(2.2, 2.2, 2.2);
      else if (d.type !== 'charger') d.hull.emissive.setRGB(0, 0, 0);
    }
  }

  // 분리 (드론끼리 겹치지 않게)
  const n = drones.length;
  for (let i = 0; i < n; i++) {
    const a = drones[i];
    if (a.dead || a.type === 'boss') continue;
    for (let j = i + 1; j < n; j++) {
      const b = drones[j];
      if (b.dead || b.type === 'boss') continue;
      const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z;
      const rr = a.r + b.r;
      const d2 = dx * dx + dz * dz;
      if (d2 < rr * rr && d2 > 1e-6) {
        const d = Math.sqrt(d2);
        const push = (rr - d) * 0.5;
        const ux = dx / d, uz = dz / d;
        const wa = a.type === 'tank' ? 0.25 : 1, wb = b.type === 'tank' ? 0.25 : 1;
        a.pos.x -= ux * push * wa;
        a.pos.z -= uz * push * wa;
        b.pos.x += ux * push * wb;
        b.pos.z += uz * push * wb;
      }
    }
  }
  drones = drones.filter((d) => !d.dead);
}

// =====================================================================
//  탄환 갱신
// =====================================================================
function updateBullets(dt) {
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    const ox = b.x, oz = b.z;
    b.x += b.vx * dt;
    b.z += b.vz * dt;
    b.life -= dt;
    let dead = b.life <= 0;
    if (!dead && hitsObstacle(b.x, b.z, 0.04)) {
      dead = true;
      particles.emit(b.x - b.vx * 0.01, SHOT_Y, b.z - b.vz * 0.01, { count: 5, speed: 4, color: [1.6, 2.6, 3], size: 0.15, life: 0.25, gravity: -8, dir: [-b.vx, -b.vz], cone: 1.2 });
      sfx.ricochet();
    }
    if (!dead) {
      for (const d of drones) {
        if (d.dead) continue;
        if (segHit(ox, oz, b.x, b.z, d.pos.x, d.pos.z, d.r + 0.18)) {
          const k = 1 / BULLET_SPEED;
          damageDrone(d, b.dmg, b.vx * k, b.vz * k);
          particles.emit(b.x, SHOT_Y + 0.15, b.z, { count: 5, speed: 5, color: d.def.col, size: 0.18, life: 0.25, gravity: -6, dir: [-b.vx, -b.vz], cone: 1.0 });
          dead = true;
          break;
        }
      }
    }
    if (dead) {
      b.pool.put(b.m);
      bullets[i] = bullets[bullets.length - 1];
      bullets.pop();
    } else {
      b.m.position.set(b.x, SHOT_Y, b.z);
    }
  }
}
function updateEnemyBullets(dt) {
  for (let i = ebullets.length - 1; i >= 0; i--) {
    const b = ebullets[i];
    b.x += b.vx * dt;
    b.z += b.vz * dt;
    b.life -= dt;
    b.age += dt;
    let dead = b.life <= 0 || Math.abs(b.x) > HW + 10 || Math.abs(b.z) > HD + 10;
    if (!dead && hitsObstacle(b.x, b.z, 0.15)) {
      dead = true;
      particles.emit(b.x, SHOT_Y, b.z, { count: 6, speed: 3, color: [3, 0.6, 2.4], size: 0.2, life: 0.3, gravity: -4 });
    }
    if (!dead && P.alive && G.state === 'playing' && P.dashT <= 0) {
      const dx = P.pos.x - b.x, dz = P.pos.z - b.z;
      if (dx * dx + dz * dz < 0.68 * 0.68) {
        const sp = Math.hypot(b.vx, b.vz) || 1;
        hurtPlayer(b.dmg, b.vx / sp, b.vz / sp);
        dead = true;
      }
    }
    if (dead) {
      b.pool.put(b.m);
      ebullets[i] = ebullets[ebullets.length - 1];
      ebullets.pop();
    } else {
      b.m.position.set(b.x, SHOT_Y, b.z);
      const s = (b.pool === bbPool ? 1.25 : 1) * (1 + Math.sin(b.age * 25) * 0.15);
      b.m.scale.setScalar(s);
    }
  }
}

// =====================================================================
//  공통 이펙트 / 주변 연출
// =====================================================================
function updateFx(dt) {
  for (let i = timers.length - 1; i >= 0; i--) {
    timers[i].t -= dt;
    if (timers[i].t <= 0) {
      const fn = timers[i].fn;
      timers.splice(i, 1);
      fn();
    }
  }
  for (let i = empRings.length - 1; i >= 0; i--) {
    const r = empRings[i];
    r.t += dt;
    const k = r.t / r.dur;
    r.m.scale.setScalar(0.5 + k * r.radius);
    r.mat.opacity = Math.max(0, 1 - k);
    if (k >= 1) {
      scene.remove(r.m);
      r.m.geometry.dispose();
      r.mat.dispose();
      empRings.splice(i, 1);
    }
  }
  for (const s of scorches) {
    if (s.t <= 0) continue;
    s.t -= dt;
    s.m.material.opacity = Math.min(0.55, s.t / 4);
    if (s.t <= 0) s.m.visible = false;
  }
  if (G.comboTimer > 0) {
    G.comboTimer -= dt;
    if (G.comboTimer <= 0) G.combo = 0;
  }
  hurtFlash = Math.max(0, hurtFlash - dt * 2.2);
}

function updateAmbient(dt, time) {
  const danger = G.state === 'title' ? 0.4 : 0.3 + Math.min(1, G.t / GAME_TIME) * 0.7;
  for (let i = 0; i < ambient.alarms.length; i++) {
    const a = ambient.alarms[i];
    const s = Math.max(0, Math.sin(time * (3 + danger * 3) + i * 1.6));
    a.light.intensity = s * s * 28 * danger;
    a.mat.color.copy(a.base).multiplyScalar(0.25 + s * 0.9);
  }
  for (const s of ambient.strips) {
    let k = 1;
    if (s.broken) {
      const f = Math.sin(time * 13 + s.ph) + Math.sin(time * 31 + s.ph * 3);
      k = f > 0.6 ? 1 : f > -0.4 ? 0.35 : 0.05;
    } else {
      k = 0.7 + 0.3 * Math.sin(time * 2 + s.ph);
    }
    s.mat.color.copy(s.base).multiplyScalar(k);
  }
  if (ambient.core) ambient.core.color.copy(ambient.coreBase).multiplyScalar(0.75 + 0.35 * Math.sin(time * 2.5));
  for (const e of ambient.emitters) {
    if (Math.random() < dt * e.rate * (0.6 + danger)) {
      let x = e.x, z = e.z;
      if (e.r) {
        const a = rand(0, Math.PI * 2);
        x += Math.cos(a) * e.r;
        z += Math.sin(a) * e.r;
      }
      particles.emit(x, e.y + 0.05, z, { count: Math.floor(rand(4, 10)), speed: 4, color: e.color, size: 0.14, life: 0.6, gravity: -12, drag: 0.8, up: 0.9 });
    }
  }
  for (const m of space.debris) {
    m.rotation.x += m.userData.spin.x * dt;
    m.rotation.y += m.userData.spin.y * dt;
    m.rotation.z += m.userData.spin.z * dt;
    m.position.y += Math.sin(time * 0.3 + m.userData.drift * 10) * 0.004;
  }
  space.planet.rotation.y += dt * 0.01;
  for (const f of flashLights) {
    if (f.t > 0) {
      f.t -= dt;
      const k = Math.max(0, f.t / f.dur);
      f.l.intensity = f.peak * k * k;
    } else f.l.intensity = 0;
  }
}

// =====================================================================
//  카메라
// =====================================================================
const camTarget = new THREE.Vector3();
function updateCamera(dt, time) {
  if (G.state === 'title') {
    const a = time * 0.07;
    camera.position.set(Math.sin(a) * 32, 21, Math.cos(a) * 32);
    camera.lookAt(0, -1, 0);
    return;
  }
  const lx = clamp((aim.x - P.pos.x) * 0.18, -3.5, 3.5);
  const lz = clamp((aim.z - P.pos.z) * 0.18, -2.5, 2.5);
  camTarget.set(P.pos.x + lx, 0, P.pos.z + lz);
  camFocus.lerp(camTarget, 1 - Math.exp(-dt * 6));
  tmpV.copy(camFocus).add(CAM_OFFSET);
  camera.position.lerp(tmpV, 1 - Math.exp(-dt * 7));
  G.shake = Math.max(0, G.shake - dt * 1.8);
  const s = G.shake * G.shake * 0.9;
  camera.position.x += rand(-s, s);
  camera.position.y += rand(-s, s) * 0.5;
  camera.position.z += rand(-s, s);
  camera.lookAt(camFocus.x, 0, camFocus.z - 0.5);
}
function updateAim() {
  mouseNDC.set((input.mx / innerWidth) * 2 - 1, -(input.my / innerHeight) * 2 + 1);
  raycaster.setFromCamera(mouseNDC, camera);
  raycaster.ray.intersectPlane(aimPlane, aim);
}

// =====================================================================
//  게임 흐름
// =====================================================================
function clearWorld() {
  for (const d of drones) {
    scene.remove(d.g);
    d.hull.dispose();
    for (const m of d.extra) m.dispose();
  }
  drones = [];
  for (const b of bullets) b.pool.put(b.m);
  bullets = [];
  for (const b of ebullets) b.pool.put(b.m);
  ebullets = [];
  for (const p of pickups) scene.remove(p.g);
  pickups = [];
  for (const r of empRings) {
    scene.remove(r.m);
    r.mat.dispose();
  }
  empRings = [];
  timers = [];
  for (const s of scorches) {
    s.t = 0;
    s.m.visible = false;
  }
  particles.clear();
  clearPops();
}
function resetGame() {
  clearWorld();
  Object.assign(G, { t: 0, score: 0, kills: 0, combo: 0, comboTimer: 0, maxCombo: 0, spawnTimer: 1.2, eventIdx: 0, stageName: '', stage: 1, boss: null, shake: 0, endT: 0, won: false, bonus: 0, lastSec: -1 });
  Object.assign(P, { hp: 100, invuln: 0, dashT: 0, dashCd: 0, fireCd: 0, heat: 0, heatDelay: 0, overheated: false, emp: 1, empProg: 0, spreadT: 0, overT: 0, facing: Math.PI, walk: 0, alive: true });
  P.pos.set(0, 0, 5);
  P.vel.set(0, 0, 0);
  P.kb.set(0, 0, 0);
  player.group.visible = true;
  hurtFlash = 0;
  for (const k in hudCache) delete hudCache[k];
}
function startFromUI() {
  if (G.state !== 'title' && G.state !== 'over') return;
  sfx.init();
  startGame();
}
function startGame() {
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  resetGame();
  G.state = 'playing';
  el.title.classList.add('hidden');
  el.over.classList.add('hidden');
  el.pause.classList.add('hidden');
  el.hud.classList.remove('hidden');
  el.cross.classList.remove('hidden');
  document.body.classList.add('playing');
  camFocus.set(P.pos.x, 0, P.pos.z);
  sfx.startMusic();
  if (params.has('t')) G.t = Number(params.get('t')) || 0;
}
function pauseGame(on) {
  if (on && G.state === 'playing') {
    G.state = 'paused';
    el.pause.classList.remove('hidden');
    document.body.classList.remove('playing');
    el.cross.classList.add('hidden');
    input.firing = false;
    sfx.setMusic(false);
  } else if (!on && G.state === 'paused') {
    G.state = 'playing';
    el.pause.classList.add('hidden');
    document.body.classList.add('playing');
    el.cross.classList.remove('hidden');
    sfx.setMusic(true);
    sfx.init();
  }
}
function die() {
  P.alive = false;
  G.state = 'dying';
  G.endT = 2.2;
  G.won = false;
  player.group.visible = false;
  laser.visible = false;
  explode(P.pos.x, 1, P.pos.z, 2.2, [0.8, 2.4, 3.4], 0x5ae4ff);
  later(0.25, () => explode(P.pos.x + 0.5, 1, P.pos.z - 0.4, 1.4, [3.2, 1.4, 0.35]));
  banner('요원 신호 소실', '갑판 방어선이 무너졌습니다');
  sfx.lose();
  sfx.setMusic(false);
}
function win() {
  G.state = 'winning';
  G.won = true;
  G.endT = 3.4;
  G.t = GAME_TIME;
  G.bonus = 3000 + Math.round(P.hp) * 30;
  G.score += G.bonus;
  banner('구조선 도킹 완료!', `갑판 방어 성공 — 생존 보너스 +${G.bonus.toLocaleString('ko-KR')}`, 'good');
  sfx.win();
  sfx.setMusic(false);
  for (const b of ebullets) b.pool.put(b.m);
  ebullets = [];
  const list = drones.slice().sort((a, b) => Math.hypot(a.pos.x - P.pos.x, a.pos.z - P.pos.z) - Math.hypot(b.pos.x - P.pos.x, b.pos.z - P.pos.z));
  list.forEach((d, i) => later(0.2 + i * 0.045, () => killDrone(d, false, i % 3 !== 0)));
  spawnEmpRing(P.pos.x, P.pos.z, 40, 0x6dffb8);
}
function showOver() {
  G.state = 'over';
  laser.visible = false;
  el.hud.classList.add('hidden');
  el.cross.classList.add('hidden');
  document.body.classList.remove('playing');
  const isNew = G.score > G.best;
  if (isNew) {
    G.best = G.score;
    try {
      localStorage.setItem(BEST_KEY, String(G.best));
    } catch (e) { /* 저장 불가 환경 무시 */ }
  }
  el.bestTitle.textContent = '최고 점수 ' + G.best.toLocaleString('ko-KR');
  el.overEyebrow.textContent = G.won ? '작전 보고 · 임무 성공' : '작전 보고 · 임무 실패';
  el.overTitle.textContent = G.won ? '생존 성공!' : '요원 신호 소실';
  el.overTitle.className = G.won ? 'win' : 'lose';
  el.overSub.textContent = G.won ? '구조선이 C-갑판에 도킹했습니다.' : `구조선 도착 ${fmtTime(GAME_TIME - G.t)} 전에 쓰러졌습니다.`;
  const fmt = (n) => n.toLocaleString('ko-KR');
  el.overStats.innerHTML = `
    <div class="k">생존 시간</div><div class="v">${fmtTime(G.t)} / 03:00</div>
    <div class="k">격추 수</div><div class="v">${fmt(G.kills)}대</div>
    <div class="k">최대 콤보</div><div class="v">${fmt(G.maxCombo)}</div>
    ${G.won ? `<div class="k">생존 보너스</div><div class="v">+${fmt(G.bonus)}</div>` : ''}
    <div class="k total">최종 점수</div><div class="v total hl">${fmt(G.score)}</div>
    <div class="k">최고 점수</div><div class="v">${fmt(G.best)}</div>
  ` + (isNew && G.score > 0 ? '<div style="grid-column:1/-1;text-align:center"><span class="newrec">★ 신기록 달성 ★</span></div>' : '');
  el.over.classList.remove('hidden');
}

// =====================================================================
//  메인 루프
// =====================================================================
let last = performance.now();
let clockT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - last) / 1000;
  last = now;
  if (dt > 0.05) dt = 0.05;
  if (dt < 0) dt = 0;
  const paused = G.state === 'paused';
  if (!paused) clockT += dt;

  updateAim();
  stepGame(dt);
  if (G.state !== 'title' && G.state !== 'over') updateHUD();
  if (!paused) {
    updateAmbient(dt, clockT);
    particles.update(dt);
    updatePops(dt);
    updateCamera(dt, clockT);
  }
  composer.render();
}

function stepGame(dt) {
  if (G.state === 'playing') {
    G.t += dt;
    runEvents();
    updatePlayer(dt);
    updateFiring(dt);
    updateSpawning(dt);
    updateDrones(dt);
    updateBullets(dt);
    updateEnemyBullets(dt);
    updatePickups(dt);
    updateFx(dt);
    sfx.intensity = Math.min(1, G.t / GAME_TIME);
    const remain = Math.ceil(GAME_TIME - G.t);
    if (remain <= 10 && remain !== G.lastSec && remain > 0) {
      G.lastSec = remain;
      sfx.beep(remain <= 3);
    }
    if (G.t >= GAME_TIME) win();
  } else if (G.state === 'dying' || G.state === 'winning') {
    if (G.state === 'winning') updatePlayer(dt, true);
    updateDrones(dt);
    updateBullets(dt);
    updateEnemyBullets(dt);
    updatePickups(dt);
    updateFx(dt);
    G.endT -= dt;
    if (G.endT <= 0) showOver();
  }
}

// 개발용 자동 시뮬레이션 (?sim=초) — 렌더링 없이 게임 로직을 빠르게 돌려 오류와 밸런스를 점검
function runSim(seconds) {
  const dt = 1 / 60;
  let maxDrones = 0, ang = 0, errors = '';
  startGame();
  try {
    for (let i = 0; i < seconds * 60 && G.state !== 'over'; i++) {
      // 간단한 봇: 가장 가까운 드론을 조준, 원을 그리며 이동, 가끔 대시/EMP
      let best = null, bd = 1e9;
      for (const d of drones) {
        const dd = Math.hypot(d.pos.x - P.pos.x, d.pos.z - P.pos.z);
        if (dd < bd) { bd = dd; best = d; }
      }
      if (best) aim.set(best.pos.x, SHOT_Y, best.pos.z);
      input.firing = true;
      ang += dt * 0.6;
      keys.clear();
      // 회피: 가까운 드론/탄환에서 멀어지고 중앙 쪽으로 약하게 끌림
      let rx = -P.pos.x * 0.02, rz = -P.pos.z * 0.03;
      for (const d of drones) {
        const dx = P.pos.x - d.pos.x, dz = P.pos.z - d.pos.z, dd = dx * dx + dz * dz;
        if (dd < 64) { rx += dx / dd; rz += dz / dd; }
      }
      for (const b of ebullets) {
        const dx = P.pos.x - b.x, dz = P.pos.z - b.z, dd = dx * dx + dz * dz;
        if (dd < 16) { rx += (dx / dd) * 1.5; rz += (dz / dd) * 1.5; }
      }
      for (const p of pickups) {
        const dx = p.pos.x - P.pos.x, dz = p.pos.z - P.pos.z, dd = Math.hypot(dx, dz) + 1;
        rx += (dx / dd) * 0.15; rz += (dz / dd) * 0.15;
      }
      if (rx > 0.02) keys.add('KeyD'); else if (rx < -0.02) keys.add('KeyA');
      if (rz > 0.02) keys.add('KeyS'); else if (rz < -0.02) keys.add('KeyW');
      if (params.has('god')) P.hp = 100;
      if (bd < 2.5 && G.state === 'playing') tryDash();
      if (drones.length > 25 && P.emp > 0 && G.state === 'playing') useEmp();
      stepGame(dt);
      particles.update(dt);
      maxDrones = Math.max(maxDrones, drones.length);
    }
  } catch (e) {
    errors = String(e && e.stack || e);
  }
  clearPops();
  camFocus.set(P.pos.x, 0, P.pos.z);
  camera.position.copy(camFocus).add(CAM_OFFSET);
  const res = { state: G.state, won: G.won, t: +G.t.toFixed(1), hp: P.hp, score: G.score, kills: G.kills, maxCombo: G.maxCombo, maxDrones, boss: !!G.boss, errors };
  document.documentElement.setAttribute('data-sim', JSON.stringify(res));
  console.log('SIM', JSON.stringify(res));
}

window.__gameReady = true;
window.__game = { G, P, get drones() { return drones; }, spawnDrone, startGame };
document.getElementById('loadErr').classList.add('hidden');
if (params.has('sim')) runSim(Number(params.get('sim')) || 200);
else if (params.has('auto')) startGame();
if (params.has('fire')) input.firing = true;
requestAnimationFrame(frame);
