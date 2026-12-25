// 달빛 여우 — 숲길 질주 (three.js 3D 러너)
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Sfx } from './audio.js';

// ───────────────────────── 기본 상수 / 규칙 ─────────────────────────
const LANE_W = 2.2;
const LANES = [-LANE_W, 0, LANE_W];
const SPAWN_Z = -125;          // 장애물이 생기는 위치 (앞쪽, -z)
const DESPAWN_Z = 14;          // 카메라 뒤로 지나간 물체 제거
const RUN_DURATION = 180;      // 3분 뒤 새벽 → 완주
const START_SPEED = 14;
const MAX_SPEED = 40;
const GRAVITY = 30;
const JUMP_V = 9.6;            // 최고 높이 ≈ 1.54, 체공 ≈ 0.64초
const LOG_TOP = 0.78;          // 쓰러진 나무 높이 (발이 이보다 높으면 통과)
const FOX_HALF_LEN = 0.7;
const FOX_HALF_W = 0.32;
const MAX_LIVES = 3;
const HEAL_EVERY = 40;         // 반딧불 40마리마다 꼬리 회복
const MAGNET_TIME = 8;

const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hdr = (hex, k) => new THREE.Color(hex).multiplyScalar(k);

// ───────────────────────── 렌더러 / 씬 ─────────────────────────
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.getElementById('app').appendChild(renderer.domElement);

const scene = new THREE.Scene();
const FOG_COLOR = new THREE.Color(0x101a40);
scene.fog = new THREE.FogExp2(FOG_COLOR.clone(), 0.0165);
scene.background = FOG_COLOR.clone();

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 700);
camera.position.set(4, 2.4, 6);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.6, 0.45, 0.92);
composer.addPass(bloom);
composer.addPass(new OutputPass());

window.addEventListener('resize', () => {
  const w = window.innerWidth, h = window.innerHeight;
  camera.aspect = w / h; camera.updateProjectionMatrix();
  renderer.setSize(w, h); composer.setSize(w, h); bloom.setSize(w, h);
});

// ───────────────────────── 캔버스 텍스처 ─────────────────────────
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const glowTex = canvasTex(128, 128, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.18, 'rgba(255,255,255,0.85)');
  gr.addColorStop(0.45, 'rgba(255,255,255,0.22)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
const shadowTex = canvasTex(64, 64, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, 'rgba(0,0,0,0.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
const grassTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#1b2a2a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) {
    const l = 10 + Math.random() * 22;
    g.fillStyle = `hsla(${150 + Math.random() * 40},${25 + Math.random() * 20}%,${l}%,${0.35 + Math.random() * 0.4})`;
    g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 2 + Math.random() * 5);
  }
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(10,16,24,${0.2 + Math.random() * 0.25})`;
    g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 6 + Math.random() * 18, 0, Math.PI * 2); g.fill();
  }
});
grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping;
const pathTex = canvasTex(256, 512, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  // 흙길 바탕
  const base = g.createLinearGradient(0, 0, w, 0);
  base.addColorStop(0, 'rgba(70,58,52,0)');
  base.addColorStop(0.07, 'rgba(78,66,60,0.85)');
  base.addColorStop(0.15, 'rgba(92,80,72,1)');
  base.addColorStop(0.85, 'rgba(92,80,72,1)');
  base.addColorStop(0.93, 'rgba(78,66,60,0.85)');
  base.addColorStop(1, 'rgba(70,58,52,0)');
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  // 레인 가운데 밟혀서 밝아진 자국
  for (const cx of [w * 0.2, w * 0.5, w * 0.8]) {
    const gr = g.createLinearGradient(cx - 26, 0, cx + 26, 0);
    gr.addColorStop(0, 'rgba(140,128,115,0)'); gr.addColorStop(0.5, 'rgba(150,138,122,0.35)'); gr.addColorStop(1, 'rgba(140,128,115,0)');
    g.fillStyle = gr; g.fillRect(cx - 26, 0, 52, h);
  }
  // 흙 알갱이
  for (let i = 0; i < 3500; i++) {
    const x = w * (0.08 + Math.random() * 0.84);
    const l = 20 + Math.random() * 30;
    g.fillStyle = `hsla(25,${10 + Math.random() * 15}%,${l}%,${0.25 + Math.random() * 0.4})`;
    g.fillRect(x, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
  // 작은 돌
  for (let i = 0; i < 46; i++) {
    const x = w * (0.1 + Math.random() * 0.8), y = Math.random() * h, r = 2 + Math.random() * 5;
    g.fillStyle = `rgba(${130 + Math.random() * 40},${130 + Math.random() * 40},${140 + Math.random() * 40},0.7)`;
    g.beginPath(); g.ellipse(x, y, r, r * 0.7, Math.random() * 3, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(20,16,14,0.4)';
    g.beginPath(); g.ellipse(x + 1, y + r * 0.6, r, r * 0.35, 0, 0, Math.PI * 2); g.fill();
  }
  // 가장자리 풀
  for (let i = 0; i < 500; i++) {
    const side = Math.random() < 0.5 ? Math.random() * 0.12 : 1 - Math.random() * 0.12;
    g.fillStyle = `hsla(${150 + Math.random() * 30},30%,${12 + Math.random() * 14}%,0.8)`;
    g.fillRect(side * w, Math.random() * h, 2, 4 + Math.random() * 6);
  }
});
pathTex.wrapS = THREE.ClampToEdgeWrapping; pathTex.wrapT = THREE.RepeatWrapping;

// ───────────────────────── 하늘 / 달 / 별 ─────────────────────────
const skyUniforms = {
  topC: { value: new THREE.Color(0x03061a) },
  midC: { value: new THREE.Color(0x1b2a66) },
  botC: { value: FOG_COLOR.clone() },
  dawn: { value: 0 },
};
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(500, 32, 16),
  new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyUniforms,
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 topC; uniform vec3 midC; uniform vec3 botC; uniform float dawn; varying vec3 vP;
      void main(){
        float h = vP.y;
        vec3 c = mix(botC, midC, smoothstep(-0.02, 0.18, h));
        c = mix(c, topC, smoothstep(0.18, 0.75, h));
        vec3 dawnC = vec3(1.0, 0.42, 0.28);
        c += dawnC * dawn * 0.55 * (1.0 - smoothstep(-0.05, 0.45, h));
        gl_FragColor = vec4(c, 1.0);
      }`,
  })
);
sky.renderOrder = -10;
scene.add(sky);

const MOON_POS = new THREE.Vector3(-55, 95, -380);
const moon = new THREE.Mesh(new THREE.SphereGeometry(16, 32, 16), new THREE.MeshBasicMaterial({ color: hdr(0xfff6dc, 1.9), fog: false }));
moon.position.copy(MOON_POS);
scene.add(moon);
const moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: hdr(0x9fb8ff, 0.9), fog: false, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
moonGlow.scale.set(170, 170, 1); moonGlow.position.copy(MOON_POS).multiplyScalar(0.99);
scene.add(moonGlow);

{
  const n = 1100, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const th = Math.random() * Math.PI * 2, y = 0.08 + Math.random() * 0.92, r = Math.sqrt(1 - y * y);
    pos.set([Math.cos(th) * r * 460, y * 460, Math.sin(th) * r * 460], i * 3);
    const b = 0.5 + Math.random() * 1.2;
    col.set([b * 0.9, b * 0.95, b * 1.1], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const stars = new THREE.Points(g, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, fog: false, transparent: true, opacity: 0.9, depthWrite: false }));
  stars.name = 'stars';
  scene.add(stars);
}

// ───────────────────────── 조명 ─────────────────────────
const hemi = new THREE.HemisphereLight(0x5b72c8, 0x141a2a, 1.25);
scene.add(hemi);
const moonLight = new THREE.DirectionalLight(0xc4d4ff, 2.2);
moonLight.position.set(-18, 30, -40);
scene.add(moonLight);
const fillLight = new THREE.DirectionalLight(0x6a5aa8, 0.6);
fillLight.position.set(12, 8, 20);
scene.add(fillLight);

// ───────────────────────── 지면 ─────────────────────────
const GROUND_LEN = 320;
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(220, GROUND_LEN),
  new THREE.MeshStandardMaterial({ map: grassTex, color: 0xb8c4dc, roughness: 1 })
);
grassTex.repeat.set(28, GROUND_LEN / 8);
ground.rotation.x = -Math.PI / 2;
ground.position.z = -GROUND_LEN / 2 + 25;
scene.add(ground);

const PATH_W = 8.4;
const path = new THREE.Mesh(
  new THREE.PlaneGeometry(PATH_W, GROUND_LEN),
  new THREE.MeshStandardMaterial({ map: pathTex, transparent: true, depthWrite: false, roughness: 0.95, color: 0xd8d4e8 })
);
pathTex.repeat.set(1, GROUND_LEN / 10);
path.rotation.x = -Math.PI / 2;
path.position.set(0, 0.01, -GROUND_LEN / 2 + 25);
scene.add(path);

// ───────────────────────── 지오메트리 헬퍼 ─────────────────────────
function colorize(geo, hex) {
  const c = new THREE.Color(hex);
  const n = geo.attributes.position.count, arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return geo;
}
const ni = (g) => (g.index ? g.toNonIndexed() : g);
const UP = new THREE.Vector3(0, 1, 0);

// ───────────────────────── 숲 장식 (재활용되는 인스턴스) ─────────────────────────
const DECOR_FAR = -175, DECOR_NEAR = 18;
const DECOR_SPAN = DECOR_NEAR - DECOR_FAR;
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3(), tmpP = new THREE.Vector3(), tmpE = new THREE.Euler();

class Decor {
  constructor(geo, mat, count, placeFn) {
    this.mesh = new THREE.InstancedMesh(geo, mat, count);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.count = count; this.place = placeFn;
    this.items = [];
    for (let i = 0; i < count; i++) {
      const it = { x: 0, y: 0, z: rand(DECOR_FAR, DECOR_NEAR), s: 1, ry: 0, rx: 0, rz: 0 };
      placeFn(it, i, this);
      this.items.push(it);
    }
    scene.add(this.mesh);
    this.update(0);
  }
  update(dz) {
    for (let i = 0; i < this.count; i++) {
      const it = this.items[i];
      it.z += dz;
      if (it.z > DECOR_NEAR) { it.z -= DECOR_SPAN; this.place(it, i, this); }
      tmpP.set(it.x, it.y, it.z);
      tmpQ.setFromEuler(tmpE.set(it.rx, it.ry, it.rz));
      tmpS.set(it.s * (it.sx || 1), it.s * (it.sy || 1), it.s * (it.sx || 1));
      tmpM.compose(tmpP, tmpQ, tmpS);
      this.mesh.setMatrixAt(i, tmpM);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

function sideX(min, max, pow = 1.6) {
  const s = Math.random() < 0.5 ? -1 : 1;
  return s * (min + Math.pow(Math.random(), pow) * (max - min));
}

// 소나무
const pineGeo = (() => {
  const parts = [];
  const trunk = new THREE.CylinderGeometry(0.2, 0.32, 2.6, 6); trunk.translate(0, 1.3, 0); parts.push(colorize(trunk, 0x3a2a22));
  const tiers = [[2.1, 2.8, 2.5, 0x1d3a3a], [1.7, 2.5, 3.9, 0x204240], [1.25, 2.2, 5.2, 0x244a46], [0.75, 1.8, 6.4, 0x2a5450]];
  for (const [r, h, y, c] of tiers) { const g = new THREE.ConeGeometry(r, h, 7); g.translate(0, y, 0); parts.push(colorize(g, c)); }
  return mergeGeometries(parts);
})();
const trees = new Decor(pineGeo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9 }), 260, (it, i, d) => {
  it.x = sideX(6.2, 55, 1.7);
  it.s = rand(0.9, 1.9) * (Math.abs(it.x) > 20 ? 1.3 : 1);
  it.sy = rand(0.9, 1.3);
  it.ry = rand(0, Math.PI * 2); it.y = 0;
  const c = new THREE.Color().setHSL(rand(0.44, 0.55), rand(0.25, 0.45), rand(0.55, 0.85));
  d?.mesh?.setColorAt(i, c);
});
// Decor 생성자 안에서 mesh가 생기기 전에 place가 호출되므로 색을 한 번 더 지정
for (let i = 0; i < trees.count; i++) trees.mesh.setColorAt(i, new THREE.Color().setHSL(rand(0.44, 0.55), rand(0.25, 0.45), rand(0.55, 0.85)));

// 자작나무 (밝은 줄기 — 달빛에 반짝임)
const birchGeo = (() => {
  const trunk = new THREE.CylinderGeometry(0.12, 0.18, 6.5, 6); trunk.translate(0, 3.25, 0); colorize(trunk, 0xc9c6c0);
  const crown = new THREE.IcosahedronGeometry(1.5, 0); crown.translate(0, 6.6, 0); colorize(crown, 0x2f5a4c);
  const crown2 = new THREE.IcosahedronGeometry(1.1, 0); crown2.translate(0.6, 5.6, 0.3); colorize(crown2, 0x356452);
  return mergeGeometries([ni(trunk), crown, crown2]);
})();
const birches = new Decor(birchGeo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.85 }), 50, (it) => {
  it.x = sideX(5.6, 22, 1.4); it.s = rand(0.8, 1.2); it.ry = rand(0, 6.28); it.rz = rand(-0.06, 0.06);
});

// 풀 덤불
const fernGeo = (() => {
  const parts = [];
  for (let i = 0; i < 5; i++) {
    const g = new THREE.ConeGeometry(0.12, rand(0.6, 1.0), 4);
    g.translate(0, 0.35, 0); g.rotateZ(rand(-0.6, 0.6)); g.rotateY(i * 1.25);
    g.translate(rand(-0.2, 0.2), 0, rand(-0.2, 0.2));
    parts.push(colorize(g, pick([0x2d5a46, 0x24503e, 0x37624c])));
  }
  return mergeGeometries(parts);
})();
const ferns = new Decor(fernGeo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 }), 320, (it) => {
  it.x = sideX(4.0, 14, 2.2); it.s = rand(0.7, 1.6); it.ry = rand(0, 6.28);
});

// 바위
const rocks = new Decor(colorize(new THREE.DodecahedronGeometry(0.5, 0), 0x5d6478), new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9 }), 50, (it) => {
  it.x = sideX(4.4, 16, 2); it.s = rand(0.4, 1.3); it.sy = rand(0.5, 0.9); it.y = 0.1; it.ry = rand(0, 6.28); it.rx = rand(-0.3, 0.3);
});

// 빛나는 버섯
const mushGeo = (() => {
  const stem = new THREE.CylinderGeometry(0.05, 0.07, 0.3, 6); stem.translate(0, 0.15, 0); colorize(stem, 0x8fd8ff);
  const cap = new THREE.SphereGeometry(0.17, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2); cap.scale(1, 0.6, 1); cap.translate(0, 0.3, 0); colorize(cap, 0xffffff);
  const s2 = stem.clone(); s2.scale(0.7, 0.7, 0.7); s2.translate(0.2, 0, 0.1);
  const c2 = cap.clone(); c2.scale(0.7, 0.7, 0.7); c2.translate(0.2, 0, 0.1);
  return mergeGeometries([stem, cap, s2, c2]);
})();
const mushMat = new THREE.MeshBasicMaterial({ vertexColors: true });
const mushrooms = new Decor(mushGeo, mushMat, 90, (it) => {
  it.x = sideX(4.7, 10, 2.0); it.s = rand(0.8, 1.5); it.ry = rand(0, 6.28);
});
for (let i = 0; i < mushrooms.count; i++) mushrooms.mesh.setColorAt(i, hdr(pick([0x5fe6ff, 0x7aa8ff, 0xb08cff, 0x60ffd0]), rand(0.9, 1.5)));

const decors = [trees, birches, ferns, rocks, mushrooms];

// 숲속을 떠도는 배경 반딧불
const AMB_N = 220;
const ambPos = new Float32Array(AMB_N * 3);
const ambData = [];
function placeAmb(d, z) {
  d.x = sideX(3.5, 30, 1.5); d.y = rand(0.4, 5); d.z = z; d.ph = rand(0, 6.28); d.sp = rand(0.5, 1.4);
}
for (let i = 0; i < AMB_N; i++) { const d = {}; placeAmb(d, rand(DECOR_FAR, DECOR_NEAR)); ambData.push(d); }
const ambGeo = new THREE.BufferGeometry();
ambGeo.setAttribute('position', new THREE.BufferAttribute(ambPos, 3));
const ambPoints = new THREE.Points(ambGeo, new THREE.PointsMaterial({
  map: glowTex, color: hdr(0xd8ff7a, 1.5), size: 0.38, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
}));
ambPoints.frustumCulled = false;
scene.add(ambPoints);
function updateAmbient(dz, t) {
  for (let i = 0; i < AMB_N; i++) {
    const d = ambData[i];
    d.z += dz;
    if (d.z > DECOR_NEAR) placeAmb(d, d.z - DECOR_SPAN);
    ambPos[i * 3] = d.x + Math.sin(t * d.sp + d.ph) * 0.6;
    ambPos[i * 3 + 1] = d.y + Math.sin(t * d.sp * 1.3 + d.ph * 2) * 0.4;
    ambPos[i * 3 + 2] = d.z + Math.cos(t * d.sp * 0.7 + d.ph) * 0.6;
  }
  ambGeo.attributes.position.needsUpdate = true;
  ambPoints.material.opacity = 0.75 + Math.sin(t * 3) * 0.1;
}

// ───────────────────────── 여우 정령 ─────────────────────────
const furMat = new THREE.MeshStandardMaterial({ color: 0xffa860, emissive: 0xff6a1e, emissiveIntensity: 0.28, roughness: 0.55 });
const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfff4e8, emissive: 0xffe4c8, emissiveIntensity: 0.22, roughness: 0.6 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x2a1a16, roughness: 0.7 });
const tipMat = new THREE.MeshBasicMaterial({ color: hdr(0xfff0d8, 1.35) });
const eyeMat = new THREE.MeshBasicMaterial({ color: hdr(0x7af0ff, 2.2) });
const furMats = [furMat, whiteMat, darkMat];

const fox = new THREE.Group();
const foxBody = new THREE.Group();
fox.add(foxBody);
scene.add(fox);
const legs = [];
const tails = [];
{
  const sph = (r, mat, sx, sy, sz, x, y, z, parent = foxBody) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat);
    m.scale.set(sx, sy, sz); m.position.set(x, y, z); parent.add(m); return m;
  };
  sph(0.5, furMat, 0.7, 0.64, 1.45, 0, 0.82, 0.02);            // 몸통
  sph(0.36, whiteMat, 0.78, 0.9, 0.8, 0, 0.74, -0.5);           // 가슴털
  const head = new THREE.Group(); head.position.set(0, 1.16, -0.74); foxBody.add(head);
  foxBody.userData.head = head;
  sph(0.33, furMat, 1.05, 0.9, 1.0, 0, 0, 0, head);
  sph(0.2, whiteMat, 1.0, 0.7, 0.9, -0.17, -0.1, -0.12, head);  // 볼털
  sph(0.2, whiteMat, 1.0, 0.7, 0.9, 0.17, -0.1, -0.12, head);
  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 14), whiteMat);
  snout.rotation.x = -Math.PI / 2; snout.position.set(0, -0.08, -0.4); head.add(snout);
  sph(0.055, darkMat, 1, 0.8, 1, 0, -0.06, -0.65, head);         // 코
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.4, 10), furMat);
    ear.position.set(s * 0.17, 0.33, 0.03); ear.rotation.set(-0.1, 0, -s * 0.28); head.add(ear);
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.26, 8), darkMat);
    inner.position.set(0, -0.04, -0.05); ear.add(inner);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 8), darkMat);
    tip.position.set(0, 0.15, 0); ear.add(tip);
    sph(0.048, eyeMat, 1.3, 0.8, 0.6, s * 0.14, 0.05, -0.27, head);
  }
  // 다리 (엉덩이/어깨 기준 회전)
  const legGeo = new THREE.CylinderGeometry(0.075, 0.06, 0.62, 8); legGeo.translate(0, -0.31, 0);
  const pawGeo = new THREE.SphereGeometry(0.085, 10, 8);
  for (const [x, z, front] of [[-0.2, -0.42, 1], [0.2, -0.42, 1], [-0.2, 0.46, 0], [0.2, 0.46, 0]]) {
    const pivot = new THREE.Group(); pivot.position.set(x, 0.64, z); foxBody.add(pivot);
    const leg = new THREE.Mesh(legGeo, furMat); pivot.add(leg);
    const paw = new THREE.Mesh(pawGeo, darkMat); paw.position.y = -0.62; paw.scale.set(1, 0.7, 1.3); pivot.add(paw);
    legs.push({ pivot, front, side: x > 0 ? 1 : 0 });
  }
  // 꼬리 3개 = 목숨
  const tailGeo = new THREE.SphereGeometry(0.3, 16, 12);
  for (let i = 0; i < 3; i++) {
    const pivot = new THREE.Group(); pivot.position.set(0, 0.95, 0.66); foxBody.add(pivot);
    const seg1 = new THREE.Mesh(tailGeo, furMat); seg1.scale.set(0.8, 0.8, 1.7); seg1.position.set(0, 0, 0.45); pivot.add(seg1);
    const seg2 = new THREE.Mesh(tailGeo, furMat); seg2.scale.set(0.95, 0.95, 1.4); seg2.position.set(0, 0.06, 0.95); pivot.add(seg2);
    const tip = new THREE.Mesh(tailGeo, tipMat); tip.scale.set(0.7, 0.7, 0.9); tip.position.set(0, 0.1, 1.32); pivot.add(tip);
    const baseY = (i - 1) * 0.55;
    tails.push({ pivot, tip, baseY, alive: true, grow: 1 });
  }
}
const foxLight = new THREE.PointLight(0xffa868, 9, 10, 1.6);
foxLight.position.set(0, 1.4, -0.4);
fox.add(foxLight);
const foxAura = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: hdr(0xff9a50, 0.16), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
foxAura.scale.set(4.2, 3.2, 1); foxAura.position.set(0, 1.0, 0.3);
fox.add(foxAura);
const foxShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.6), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
foxShadow.rotation.x = -Math.PI / 2; foxShadow.position.y = 0.03;
scene.add(foxShadow);

// ───────────────────────── 파티클 ─────────────────────────
const PARTICLE_N = 220;
const particles = [];
for (let i = 0; i < PARTICLE_N; i++) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  s.visible = false; scene.add(s);
  particles.push({ s, life: 0, max: 1, vx: 0, vy: 0, vz: 0, size: 1, grav: 0, world: true });
}
let pIdx = 0;
function emit(x, y, z, opt) {
  const p = particles[pIdx]; pIdx = (pIdx + 1) % PARTICLE_N;
  p.s.visible = true; p.s.position.set(x, y, z);
  p.s.material.color.copy(opt.color);
  p.life = p.max = opt.life ?? 0.8;
  p.vx = opt.vx ?? 0; p.vy = opt.vy ?? 0; p.vz = opt.vz ?? 0;
  p.size = opt.size ?? 0.5; p.grav = opt.grav ?? 0; p.world = opt.world ?? true;
  p.s.scale.setScalar(p.size);
}
function burst(x, y, z, n, color, speed = 4, size = 0.45, life = 0.7, grav = 0) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, b = Math.random() * Math.PI - Math.PI / 2;
    const v = speed * rand(0.4, 1);
    emit(x, y, z, { color, vx: Math.cos(a) * Math.cos(b) * v, vy: Math.sin(b) * v + speed * 0.3, vz: Math.sin(a) * Math.cos(b) * v, size: size * rand(0.6, 1.3), life: life * rand(0.6, 1.2), grav });
  }
}
function updateParticles(dt, dz) {
  for (const p of particles) {
    if (p.life <= 0) continue;
    p.life -= dt;
    if (p.life <= 0) { p.s.visible = false; continue; }
    p.vy -= p.grav * dt;
    p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.s.position.z += p.vz * dt + (p.world ? dz : 0);
    const k = p.life / p.max;
    p.s.material.opacity = Math.min(1, k * 1.6);
    p.s.scale.setScalar(p.size * (0.4 + 0.6 * k));
  }
}
const C_FLY = hdr(0xe6ff8a, 1.8), C_TRAIL = hdr(0xffb070, 1.0), C_TRAIL2 = hdr(0xfff0e0, 0.9), C_HIT = hdr(0xff4a70, 2.2), C_ORB = hdr(0x9fd0ff, 2.6), C_LEAF = new THREE.Color(0x3a6a4a);

// ───────────────────────── 장애물 ─────────────────────────
const barkMat = new THREE.MeshStandardMaterial({ color: 0x6a4a36, roughness: 0.95, flatShading: true });
const ringMat = new THREE.MeshStandardMaterial({ color: 0xc8a070, roughness: 0.8, emissive: 0x2a1808, emissiveIntensity: 0.4 });
const mossMat = new THREE.MeshStandardMaterial({ color: 0x4a7a4a, roughness: 1, flatShading: true });
const thornMat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.8 });
const berryMat = new THREE.MeshBasicMaterial({ color: hdr(0xff3a7a, 2.6) });
const logMushMat = new THREE.MeshBasicMaterial({ vertexColors: true, color: hdr(0x7ae4ff, 1.4) });

function buildLog(lanes) {
  const len = lanes * LANE_W + (lanes === 3 ? 1.6 : -0.2);
  const g = new THREE.Group();
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.42, len, 11, 1), [barkMat, ringMat, ringMat]);
  cyl.rotation.z = Math.PI / 2; cyl.position.y = 0.4; cyl.rotation.x = rand(0, 3);
  g.add(cyl);
  const n = Math.max(2, lanes * 2);
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(rand(0.18, 0.3), 6, 4), mossMat);
    m.scale.set(1.6, 0.45, 1.1); m.position.set(rand(-len / 2 + 0.3, len / 2 - 0.3), 0.78, rand(-0.12, 0.12)); g.add(m);
  }
  for (let i = 0; i < lanes; i++) {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, rand(0.5, 0.9), 5), barkMat);
    br.position.set(rand(-len / 2 + 0.4, len / 2 - 0.4), 0.9, rand(-0.1, 0.1)); br.rotation.set(rand(-0.5, 0.5), 0, rand(-0.8, 0.8));
    g.add(br);
  }
  // 나무 위 작은 빛 버섯 (어둠 속 위치 표시)
  for (let i = 0; i < lanes + 1; i++) {
    const mm = new THREE.Mesh(mushGeo, logMushMat); mm.scale.setScalar(0.7);
    mm.position.set(rand(-len / 2 + 0.3, len / 2 - 0.3), 0.7, rand(-0.25, 0.25)); g.add(mm);
  }
  g.userData.len = len;
  return g;
}
const thornGeos = [];
const berryGeos = [];
for (let v = 0; v < 3; v++) {
  const parts = [], bparts = [];
  const blobs = randi(5, 7);
  const centers = [];
  for (let i = 0; i < blobs; i++) {
    const r = rand(0.36, 0.55), a = rand(0, 6.28), d = rand(0, 0.45);
    const c = new THREE.Vector3(Math.cos(a) * d, rand(0.45, 1.25), Math.sin(a) * d * 0.7);
    const g = new THREE.IcosahedronGeometry(r, 1); g.translate(c.x, c.y, c.z);
    parts.push(colorize(g, pick([0x2a2440, 0x32284a, 0x24303a])));
    centers.push([c, r]);
  }
  const ctr = new THREE.Vector3(0, 0.85, 0);
  for (let i = 0; i < 70; i++) {
    const dir = new THREE.Vector3(rand(-1, 1), rand(-0.3, 1), rand(-1, 1)).normalize();
    const base = ctr.clone().add(dir.clone().multiply(new THREE.Vector3(0.85, 0.9, 0.75)));
    const cone = new THREE.ConeGeometry(0.05, rand(0.28, 0.45), 4);
    cone.translate(0, 0.15, 0);
    cone.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, dir));
    cone.translate(base.x, base.y, base.z);
    parts.push(colorize(ni(cone), pick([0x8a3048, 0x6e2440, 0xa84060])));
  }
  for (let i = 0; i < 10; i++) {
    const [c, r] = pick(centers);
    const dir = new THREE.Vector3(rand(-1, 1), rand(-0.2, 1), rand(-1, 1)).normalize();
    const b = new THREE.IcosahedronGeometry(0.07, 0); const p = c.clone().addScaledVector(dir, r * 0.95);
    b.translate(p.x, p.y, p.z); bparts.push(b);
  }
  thornGeos.push(mergeGeometries(parts));
  berryGeos.push(mergeGeometries(bparts));
}
function buildThorn() {
  const v = randi(0, 2);
  const g = new THREE.Group();
  const bush = new THREE.Mesh(thornGeos[v], thornMat);
  const berries = new THREE.Mesh(berryGeos[v], berryMat);
  g.add(bush, berries);
  const warn = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: hdr(0xff3070, 0.35), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  warn.scale.set(3, 2.6, 1); warn.position.y = 0.9; g.add(warn);
  g.rotation.y = rand(0, 6.28);
  const s = rand(0.95, 1.1); g.scale.set(s, rand(1.0, 1.12), s);
  return g;
}

const pools = { thorn: [], log1: [], log2: [], log3: [] };
const obstacles = [];
function spawnObstacle(type, laneIdxs, z) {
  const key = type === 'thorn' ? 'thorn' : 'log' + laneIdxs.length;
  let mesh = pools[key].pop();
  if (!mesh) { mesh = type === 'thorn' ? buildThorn() : buildLog(laneIdxs.length); scene.add(mesh); }
  mesh.visible = true;
  const cx = laneIdxs.reduce((s, l) => s + LANES[l], 0) / laneIdxs.length;
  mesh.position.set(cx, 0, z);
  if (type !== 'thorn') mesh.rotation.y = rand(-0.05, 0.05);
  const halfX = type === 'thorn' ? 0.95 : mesh.userData.len / 2;
  const halfZ = type === 'thorn' ? 0.75 : 0.42;
  obstacles.push({ type, key, mesh, z, x: cx, halfX, halfZ, hit: false });
}

// ───────────────────────── 반딧불 / 달빛 구슬 ─────────────────────────
const flyPool = [];
const fireflies = [];
function spawnFly(x, y, z) {
  let s = flyPool.pop();
  if (!s) {
    s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: C_FLY, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: hdr(0xfff8d0, 1.6), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    core.scale.setScalar(0.3); s.add(core);
    scene.add(s);
  }
  s.visible = true; s.scale.setScalar(0.7);
  fireflies.push({ s, x, y, z, ph: rand(0, 6.28), pulled: false });
}
let orb = null;
const orbGroup = new THREE.Group();
{
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 14), new THREE.MeshBasicMaterial({ color: hdr(0xe8f4ff, 2.6) }));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.04, 8, 40), new THREE.MeshBasicMaterial({ color: hdr(0x8fc8ff, 2.4) }));
  const ring2 = ring.clone(); ring2.rotation.x = Math.PI / 2;
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: hdr(0x7ab8ff, 1.2), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  glow.scale.setScalar(2.6);
  orbGroup.add(core, ring, ring2, glow);
  orbGroup.userData.rings = [ring, ring2];
  orbGroup.visible = false;
  scene.add(orbGroup);
}

// ───────────────────────── 게임 상태 ─────────────────────────
const G = {
  state: 'title', time: 0, speed: 0, distance: 0, score: 0, flyScore: 0, flies: 0, chain: 0, mult: 1, maxMult: 1,
  lives: MAX_LIVES, healCounter: 0, invuln: 0, slow: 1, magnet: 0, nextRow: 40, lastFreeLane: 1, shake: 0,
  lane: 1, x: 0, y: 0, vy: 0, grounded: true, jumpBuf: 0, fastFall: false, runPhase: 0, overTimer: 0, dead: false,
  deathReason: '', won: false, best: 0, t: 0, worldSpeed: 9, tumble: 0,
};
try { G.best = parseInt(localStorage.getItem('moonfox-best') || '0', 10) || 0; } catch (e) { /* 저장소 사용 불가 */ }

// ───────────────────────── 패턴 생성 ─────────────────────────
function spawnRow(z) {
  const p = clamp(G.time / RUN_DURATION, 0, 1);
  const w = [
    ['thorn1', 0.32 - p * 0.12],
    ['thorn2', 0.14 + p * 0.16],
    ['log1', 0.18],
    ['log2', 0.1 + p * 0.04],
    ['log3', 0.1 + p * 0.06],
    ['mix', 0.04 + p * 0.16],
  ];
  let r = Math.random() * w.reduce((s, a) => s + a[1], 0), kind = 'thorn1';
  for (const [k, v] of w) { if ((r -= v) <= 0) { kind = k; break; } }

  const all = [0, 1, 2];
  let thornLanes = [], logLanes = [];
  if (kind === 'thorn1') thornLanes = [randi(0, 2)];
  else if (kind === 'thorn2') {
    // 직전 열의 빈 길에서 너무 멀지 않게 (2칸 연속 강제 이동 완화)
    let free = randi(0, 2);
    if (Math.abs(free - G.lastFreeLane) === 2 && Math.random() < 0.6) free = 1;
    thornLanes = all.filter((l) => l !== free);
  } else if (kind === 'log1') logLanes = [randi(0, 2)];
  else if (kind === 'log2') { const s = randi(0, 1); logLanes = [s, s + 1]; }
  else if (kind === 'log3') logLanes = [0, 1, 2];
  else if (kind === 'mix') {
    const t = randi(0, 2); thornLanes = [t];
    const rest = all.filter((l) => l !== t);
    if (Math.abs(rest[0] - rest[1]) === 1) logLanes = [rest];
    else logLanes = [[rest[0]], [rest[1]]];
  }

  for (const l of thornLanes) spawnObstacle('thorn', [l], z + rand(-0.4, 0.4));
  if (kind === 'mix') for (const ls of logLanes) spawnObstacle('log', ls, z);
  else if (logLanes.length) spawnObstacle('log', logLanes, z);

  const flatLogs = kind === 'mix' ? logLanes.flat() : logLanes;
  const free = all.filter((l) => !thornLanes.includes(l) && !flatLogs.includes(l));
  G.lastFreeLane = free.length ? pick(free) : pick(flatLogs.length ? flatLogs : [1]);

  // 반딧불 배치
  if (flatLogs.length && (free.length === 0 || Math.random() < 0.6)) {
    // 점프 궤적을 따라 나무 위에 아치 모양
    const lane = pick(flatLogs);
    const half = 0.32 * Math.max(G.speed, START_SPEED) * 0.95;
    for (let k = -3; k <= 3; k++) {
      const u = k / 3;
      spawnFly(LANES[lane], 0.85 + 1.35 * (1 - u * u), z - u * half);
    }
  } else if (free.length) {
    const lane = pick(free);
    for (let k = 0; k < 5; k++) spawnFly(LANES[lane], 0.85, z + 3 + k * 2.3);
  }
  // 다음 열 사이의 여유 공간에 지그재그 반딧불
  if (Math.random() < 0.35) {
    const a = randi(0, 2), b = clamp(a + pick([-1, 1]), 0, 2);
    for (let k = 0; k < 6; k++) {
      const u = k / 5;
      spawnFly(THREE.MathUtils.lerp(LANES[a], LANES[b], clamp((u - 0.3) / 0.4, 0, 1)), 0.85, z - 7 - k * 2.2);
    }
  }
  // 달빛 구슬
  if (!orb && G.magnet <= 0 && G.time > 18 && Math.random() < 0.075) {
    const lane = free.length ? pick(free) : pick(flatLogs);
    // 빈 길이 있으면 그 길 위, 전부 나무면 점프 정점 높이
    orb = free.length ? { x: LANES[lane], y: 1.0, z: z - 6 } : { x: LANES[lane], y: 2.1, z };
    orbGroup.visible = true;
  }
}
function rowGap() {
  const p = clamp(G.time / RUN_DURATION, 0, 1);
  return Math.max(17, G.speed * 0.72) + rand(0, 9) * (1 - p * 0.45);
}

// ───────────────────────── DOM / HUD ─────────────────────────
const $ = (id) => document.getElementById(id);
const ui = {
  hud: $('hud'), score: $('score'), flies: $('flies'), mult: $('mult'), magnet: $('magnet'), magnetT: $('magnetT'),
  dawnText: $('dawnText'), dawnFill: $('dawnFill'), dawnMoon: $('dawnMoon'), tails: [...$('tails').children],
  dist: $('dist'), speed: $('speed'), toast: $('toast'), hint: $('hint'), flash: $('flash'),
  start: $('start'), pause: $('pause'), over: $('over'), bestStart: $('bestStart'),
};
ui.bestStart.textContent = `최고 기록 ${G.best.toLocaleString('ko-KR')}`;
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let toastTimer = 0;
function toast(msg, dur = 1.4) { ui.toast.textContent = msg; ui.toast.classList.add('show'); toastTimer = dur; }
const last = {};
function setText(el, key, v) { if (last[key] !== v) { last[key] = v; el.textContent = v; } }
function updateHud() {
  setText(ui.score, 'score', G.score.toLocaleString('ko-KR'));
  setText(ui.flies, 'flies', String(G.flies));
  setText(ui.mult, 'mult', `×${G.mult}`);
  ui.mult.classList.toggle('hot', G.mult >= 3);
  const remain = Math.max(0, RUN_DURATION - G.time);
  setText(ui.dawnText, 'dawn', remain > 0 ? `새벽까지 ${fmtTime(Math.ceil(remain))}` : '새벽!');
  const pc = clamp(G.time / RUN_DURATION, 0, 1) * 100;
  ui.dawnFill.style.width = pc + '%'; ui.dawnMoon.style.left = pc + '%';
  setText(ui.dist, 'dist', `${Math.floor(G.distance).toLocaleString('ko-KR')} m`);
  setText(ui.speed, 'speed', `속도 ${Math.round(G.speed * 3.6)} km/h`);
  ui.tails.forEach((el, i) => el.classList.toggle('lost', i >= G.lives));
  ui.magnet.classList.toggle('hidden', G.magnet <= 0);
  if (G.magnet > 0) setText(ui.magnetT, 'mag', Math.ceil(G.magnet) + '초');
}
function flashHit() { ui.flash.classList.add('on'); requestAnimationFrame(() => requestAnimationFrame(() => ui.flash.classList.remove('on'))); }

// ───────────────────────── 게임 흐름 ─────────────────────────
function clearWorld() {
  for (const o of obstacles) { o.mesh.visible = false; pools[o.key].push(o.mesh); }
  obstacles.length = 0;
  for (const f of fireflies) { f.s.visible = false; flyPool.push(f.s); }
  fireflies.length = 0;
  orb = null; orbGroup.visible = false;
}
function resetRun() {
  clearWorld();
  Object.assign(G, {
    time: 0, speed: START_SPEED, distance: 0, score: 0, flyScore: 0, flies: 0, chain: 0, mult: 1, maxMult: 1,
    lives: MAX_LIVES, healCounter: 0, invuln: 0, slow: 1, magnet: 0, nextRow: 45, lastFreeLane: 1, shake: 0,
    lane: 1, x: 0, y: 0, vy: 0, grounded: true, jumpBuf: 0, fastFall: false, overTimer: 0, dead: false,
    deathReason: '', won: false, tumble: 0,
  });
  tails.forEach((t) => { t.alive = true; t.grow = 1; t.pivot.visible = true; t.pivot.scale.setScalar(1); });
  fox.rotation.set(0, 0, 0); fox.visible = true;
  skyUniforms.dawn.value = 0;
  // 첫 화면 반딧불 안내선
  for (let k = 0; k < 6; k++) spawnFly(0, 0.85, -14 - k * 2.4);
}
function startGame() {
  Sfx.init(); Sfx.resume();
  resetRun();
  G.state = 'playing';
  ui.start.classList.add('hidden'); ui.over.classList.add('hidden'); ui.pause.classList.add('hidden');
  ui.hud.classList.remove('hidden');
  ui.hint.classList.remove('hidden'); ui.hint.style.opacity = '1';
  setTimeout(() => { ui.hint.style.opacity = '0'; }, 5000);
  setTimeout(() => { if (ui.hint.style.opacity === '0') ui.hint.classList.add('hidden'); }, 6200);
  toast('달려라, 여우야!', 1.6);
  Sfx.start();
}
function setPaused(p) {
  if (p && G.state === 'playing') { G.state = 'paused'; ui.pause.classList.remove('hidden'); Sfx.suspendAmbient(true); }
  else if (!p && G.state === 'paused') { G.state = 'playing'; ui.pause.classList.add('hidden'); Sfx.suspendAmbient(false); }
}
function endGame(won, reason = '') {
  if (G.state !== 'playing') return;
  G.state = 'over'; G.won = won; G.deathReason = reason; G.overTimer = won ? 1.6 : 1.3;
  if (won) {
    const bonus = 3000 + G.lives * 1000;
    G.flyScore += bonus; G.dawnBonus = bonus;
    G.score = Math.floor(G.distance) + G.flyScore;
    toast(`새벽이 밝았어요! 보너스 +${bonus.toLocaleString('ko-KR')}`, 2.5);
    Sfx.win();
  } else {
    Sfx.gameOver();
  }
}
function showOver() {
  const newRec = G.score > G.best;
  if (newRec) { G.best = G.score; try { localStorage.setItem('moonfox-best', String(G.best)); } catch (e) { /* 무시 */ } }
  $('overKicker').textContent = G.won ? 'DAWN REACHED' : 'GAME OVER';
  $('overTitle').textContent = G.won ? '새벽이 밝았어요!' : '정령의 빛이 흩어졌어요';
  $('overReason').textContent = G.won
    ? `여우 정령이 밤새 숲길을 지켜냈어요. 새벽 보너스 +${(G.dawnBonus || 0).toLocaleString('ko-KR')} (남은 꼬리 ${G.lives}개)`
    : G.deathReason;
  $('newRecord').classList.toggle('hidden', !newRec);
  $('oScore').textContent = G.score.toLocaleString('ko-KR');
  $('oBest').textContent = G.best.toLocaleString('ko-KR');
  $('oFlies').textContent = `${G.flies}마리`;
  $('oDist').textContent = `${Math.floor(G.distance).toLocaleString('ko-KR')} m`;
  $('oTime').textContent = fmtTime(G.time);
  $('oMult').textContent = `×${G.maxMult}`;
  ui.bestStart.textContent = `최고 기록 ${G.best.toLocaleString('ko-KR')}`;
  ui.over.classList.remove('hidden');
  ui.toast.classList.remove('show'); toastTimer = 0;
}

function hitPlayer(o) {
  if (G.invuln > 0 || G.state !== 'playing') return;
  G.lives -= 1; G.chain = 0; G.mult = 1;
  G.invuln = 1.7; G.slow = 0.5; G.shake = 0.55;
  flashHit(); Sfx.hit();
  const t = [...tails].reverse().find((tt) => tt.alive);
  if (t) {
    t.alive = false;
    t.tip.getWorldPosition(tmpP);
    burst(tmpP.x, tmpP.y, tmpP.z, 26, C_TRAIL, 5, 0.6, 0.9, 4);
  }
  burst(G.x, 0.9, -0.6, 16, o.type === 'thorn' ? C_HIT : C_LEAF, 5, 0.5, 0.6, 8);
  if (G.lives <= 0) {
    endGame(false, o.type === 'thorn' ? '가시덤불에 찔려 꼬리를 모두 잃었어요.' : '쓰러진 나무에 걸려 꼬리를 모두 잃었어요.');
  } else {
    toast(o.type === 'thorn' ? '앗, 가시덤불!' : '쿵! 쓰러진 나무', 1.0);
  }
}
function collectFly(f) {
  G.flies += 1; G.chain += 1; G.healCounter += 1;
  G.mult = Math.min(5, 1 + Math.floor(G.chain / 10));
  G.maxMult = Math.max(G.maxMult, G.mult);
  G.flyScore += 10 * G.mult;
  Sfx.pickup(G.chain);
  burst(f.s.position.x, f.s.position.y, f.s.position.z, 7, C_FLY, 3, 0.35, 0.45);
  ui.score.classList.add('pop'); setTimeout(() => ui.score.classList.remove('pop'), 110);
  if (G.chain > 0 && G.chain % 10 === 0 && G.mult <= 5) toast(`연속 ${G.chain}! 배율 ×${G.mult}`, 1.0);
  if (G.healCounter >= HEAL_EVERY) {
    G.healCounter = 0;
    if (G.lives < MAX_LIVES) {
      const t = tails.find((tt) => !tt.alive);
      if (t) { t.alive = true; t.grow = 0; t.pivot.visible = true; }
      G.lives += 1; Sfx.heal(); toast('꼬리가 다시 돋아났어요!', 1.5);
    }
  }
}

// ───────────────────────── 입력 ─────────────────────────
const keys = {};
function moveLane(d) {
  if (G.state !== 'playing') return;
  const nl = clamp(G.lane + d, 0, 2);
  if (nl !== G.lane) { G.lane = nl; Sfx.swish(); }
}
function jump() { if (G.state === 'playing') G.jumpBuf = 0.14; }
window.addEventListener('keydown', (e) => {
  const k = e.code;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) e.preventDefault();
  if (k === 'KeyM') { Sfx.init(); Sfx.toggleMute(); toast(Sfx.muted ? '소리 끔' : '소리 켬', 0.8); return; }
  if (G.state === 'title') { if (k === 'Space' || k === 'Enter') startGame(); return; }
  if (G.state === 'over') {
    if (G.overTimer <= 0 && (k === 'Space' || k === 'Enter' || k === 'KeyR') && !e.repeat) startGame();
    return;
  }
  if (k === 'KeyP' || k === 'Escape') { setPaused(G.state === 'playing'); return; }
  if (G.state === 'paused') { if (k === 'Space' || k === 'Enter') setPaused(false); return; }
  if (e.repeat && (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'KeyA' || k === 'KeyD')) return;
  if (k === 'ArrowLeft' || k === 'KeyA') moveLane(-1);
  else if (k === 'ArrowRight' || k === 'KeyD') moveLane(1);
  else if (k === 'Space' || k === 'ArrowUp' || k === 'KeyW') jump();
  else if (k === 'ArrowDown' || k === 'KeyS') G.fastFall = true;
  keys[k] = true;
});
window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
  if (e.code === 'ArrowDown' || e.code === 'KeyS') G.fastFall = false;
});
const canvas = renderer.domElement;
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('pointerdown', (e) => {
  if (G.state !== 'playing') return;
  if (e.button === 2 || e.button === 1) { jump(); return; }
  const fx = e.clientX / window.innerWidth;
  if (fx < 0.36) moveLane(-1);
  else if (fx > 0.64) moveLane(1);
  else jump();
});
$('startBtn').addEventListener('click', startGame);
$('retryBtn').addEventListener('click', () => { if (G.overTimer <= 0) startGame(); });
$('resumeBtn').addEventListener('click', () => setPaused(false));
document.addEventListener('visibilitychange', () => { if (document.hidden) setPaused(true); });
window.addEventListener('blur', () => setPaused(true));

// ───────────────────────── 업데이트 ─────────────────────────
function moveWorld(dz, dt) {
  for (const d of decors) d.update(dz);
  updateAmbient(dz, G.t);
  grassTex.offset.y += dz / 8;
  pathTex.offset.y += dz / 10;
  grassTex.offset.y %= 1; pathTex.offset.y %= 1;
}

function updatePlaying(dt) {
  G.time += dt;
  const p = clamp(G.time / RUN_DURATION, 0, 1);
  G.slow = Math.min(1, G.slow + dt * 0.6);
  G.speed = (START_SPEED + (MAX_SPEED - START_SPEED) * p) * G.slow;
  const dz = G.speed * dt;
  G.distance += dz;
  moveWorld(dz, dt);

  // 새 장애물 열
  if (G.distance >= G.nextRow) {
    spawnRow(SPAWN_Z + (G.distance - G.nextRow));
    G.nextRow += rowGap();
  }

  // 여우 이동
  const tx = LANES[G.lane];
  G.x += (tx - G.x) * Math.min(1, dt * 13);
  if (G.jumpBuf > 0) {
    G.jumpBuf -= dt;
    if (G.grounded) { G.vy = JUMP_V; G.grounded = false; G.jumpBuf = 0; Sfx.jump(); }
  }
  if (!G.grounded) {
    G.vy -= GRAVITY * dt * (G.fastFall ? 2.8 : 1);
    G.y += G.vy * dt;
    if (G.y <= 0) {
      G.y = 0; G.vy = 0; G.grounded = true;
      burst(G.x, 0.1, 0.2, 5, C_TRAIL2, 1.5, 0.3, 0.35);
    }
  }

  // 장애물 이동 + 충돌 (프레임 사이 통과 판정 포함)
  for (let i = obstacles.length - 1; i >= 0; i--) {
    const o = obstacles[i];
    const prevZ = o.z;
    o.z += dz; o.mesh.position.z = o.z;
    if (!o.hit) {
      const zOverlap = (o.z + o.halfZ > -FOX_HALF_LEN) && (prevZ - o.halfZ < FOX_HALF_LEN);
      const xOverlap = Math.abs(G.x - o.x) < o.halfX + FOX_HALF_W - 0.15;
      const yOverlap = o.type === 'thorn' ? true : G.y < LOG_TOP - 0.05;
      if (zOverlap && xOverlap && yOverlap) { o.hit = true; hitPlayer(o); }
    }
    if (o.z > DESPAWN_Z) { o.mesh.visible = false; pools[o.key].push(o.mesh); obstacles.splice(i, 1); }
  }

  // 반딧불
  const fy = G.y + 0.85;
  for (let i = fireflies.length - 1; i >= 0; i--) {
    const f = fireflies[i];
    const prevZ = f.z;
    f.z += dz;
    if (G.magnet > 0 && f.z > -22 && f.z < 2) {
      f.pulled = true;
      const k = Math.min(1, dt * 7);
      f.x += (G.x - f.x) * k; f.y += (fy - f.y) * k; f.z += (0 - f.z) * k * 0.6;
    }
    const bob = f.pulled ? 0 : Math.sin(G.t * 3 + f.ph) * 0.12;
    f.s.position.set(f.x, f.y + bob, f.z);
    f.s.material.opacity = 0.75 + Math.sin(G.t * 9 + f.ph) * 0.25;
    const cz = clamp(0, Math.min(prevZ, f.z), Math.max(prevZ, f.z));
    const dx = f.x - G.x, dy = f.y + bob - fy, dzz = cz;
    if (dx * dx + dy * dy + dzz * dzz < 1.25 * 1.25) {
      collectFly(f); f.s.visible = false; flyPool.push(f.s); fireflies.splice(i, 1); continue;
    }
    if (f.z > DESPAWN_Z) { f.s.visible = false; flyPool.push(f.s); fireflies.splice(i, 1); }
  }

  // 달빛 구슬
  if (orb) {
    const prevZ = orb.z; orb.z += dz;
    orbGroup.position.set(orb.x, orb.y + Math.sin(G.t * 2.5) * 0.15, orb.z);
    orbGroup.userData.rings[0].rotation.y += dt * 2; orbGroup.userData.rings[1].rotation.z += dt * 2.6;
    const cz = clamp(0, Math.min(prevZ, orb.z), Math.max(prevZ, orb.z));
    const dx = orb.x - G.x, dy = orbGroup.position.y - fy;
    if (dx * dx + dy * dy + cz * cz < 1.5 * 1.5) {
      G.magnet = MAGNET_TIME; G.flyScore += 50 * G.mult;
      burst(orb.x, orbGroup.position.y, orb.z, 30, C_ORB, 5, 0.5, 0.8);
      Sfx.orb(); toast('달빛 끌림! 반딧불이 모여들어요', 1.6);
      orb = null; orbGroup.visible = false;
    } else if (orb.z > DESPAWN_Z) { orb = null; orbGroup.visible = false; }
  }

  G.invuln = Math.max(0, G.invuln - dt);
  G.magnet = Math.max(0, G.magnet - dt);
  G.score = Math.floor(G.distance) + G.flyScore;

  // 새벽이 다가옴
  skyUniforms.dawn.value = clamp((G.time - (RUN_DURATION - 40)) / 40, 0, 1);
  if (G.time >= RUN_DURATION) endGame(true);
}

function updateOver(dt) {
  // 서서히 멈춤
  G.speed = Math.max(0, G.speed - dt * (G.won ? 12 : 30));
  const dz = G.speed * dt;
  moveWorld(dz, dt);
  for (const o of obstacles) { o.z += dz; o.mesh.position.z = o.z; }
  for (const f of fireflies) { f.z += dz; f.s.position.set(f.x, f.y + Math.sin(G.t * 3 + f.ph) * 0.12, f.z); }
  if (orb) { orb.z += dz; orbGroup.position.z = orb.z; }
  if (!G.grounded) {
    G.vy -= GRAVITY * dt; G.y += G.vy * dt;
    if (G.y <= 0) { G.y = 0; G.vy = 0; G.grounded = true; }
  }
  if (!G.won) G.tumble = Math.min(1, G.tumble + dt * 2.2);
  if (G.won) skyUniforms.dawn.value = Math.min(1.6, skyUniforms.dawn.value + dt * 0.4);
  if (G.overTimer > 0) { G.overTimer -= dt; if (G.overTimer <= 0) showOver(); }
}

let trailAcc = 0;
function animateFox(dt) {
  const running = G.state === 'title' || G.state === 'playing' || (G.state === 'over' && G.speed > 1 && G.won);
  const spd = G.state === 'title' ? G.worldSpeed : G.speed;
  G.runPhase += dt * (4 + spd * 0.42);
  const ph = G.runPhase;
  const air = !G.grounded;

  fox.position.set(G.x, G.y, 0);
  const lean = (LANES[G.lane] - G.x);
  fox.rotation.z = G.state === 'over' && !G.won ? G.tumble * 1.4 : lean * 0.09;
  fox.rotation.y = lean * 0.12;
  foxBody.position.y = air ? 0 : Math.abs(Math.sin(ph)) * 0.08;
  foxBody.rotation.x = air ? -clamp(G.vy * 0.03, -0.25, 0.25) : Math.sin(ph * 2) * 0.03;
  const head = foxBody.userData.head;
  head.rotation.x = Math.sin(ph * 2) * 0.05 + (air ? 0.1 : 0);
  for (const L of legs) {
    let a;
    if (air) a = L.front ? -1.0 : 0.9;
    else if (!running) a = 0;
    else a = Math.sin(ph + (L.front ? 0 : Math.PI * 0.75) + L.side * 0.35) * 0.95;
    L.pivot.rotation.x += (a - L.pivot.rotation.x) * Math.min(1, dt * 22);
  }
  tails.forEach((t, i) => {
    if (!t.alive) {
      t.pivot.scale.multiplyScalar(Math.max(0, 1 - dt * 10));
      if (t.pivot.scale.x < 0.02) t.pivot.visible = false;
      return;
    }
    t.grow = Math.min(1, t.grow + dt * 2.5);
    t.pivot.scale.setScalar(t.grow * 0.85);
    t.pivot.rotation.y = t.baseY + Math.sin(ph * 0.5 + i * 1.3) * 0.16;
    t.pivot.rotation.x = -0.7 + Math.sin(ph + i) * 0.08 - (air ? 0.2 : 0);
  });
  // 피격 무적 깜빡임
  fox.visible = !(G.invuln > 0 && Math.floor(G.invuln * 14) % 2 === 0);
  foxLight.intensity = 8 + Math.sin(G.t * 5) * 1.2;
  foxShadow.position.set(G.x, 0.03, 0.05);
  const sh = 1 / (1 + G.y * 0.6);
  foxShadow.scale.set(sh, sh, sh); foxShadow.material.opacity = sh;

  // 정령 꼬리빛 잔상
  if (running && fox.visible) {
    trailAcc += dt * (9 + spd * 0.25);
    while (trailAcc > 1) {
      trailAcc -= 1;
      const t = pick(tails.filter((tt) => tt.alive)) || null;
      if (t) {
        t.tip.getWorldPosition(tmpP);
        emit(tmpP.x + rand(-0.15, 0.15), tmpP.y + rand(-0.15, 0.15), tmpP.z, {
          color: Math.random() < 0.5 ? C_TRAIL : C_TRAIL2, vx: rand(-0.3, 0.3), vy: rand(0.2, 0.9), vz: rand(-0.5, 0.5), size: rand(0.14, 0.3), life: rand(0.3, 0.6),
        });
      }
    }
  }
}

const camTarget = new THREE.Vector3(), lookTarget = new THREE.Vector3(), lookCur = new THREE.Vector3(0, 1, -6);
function updateCamera(dt) {
  if (G.state === 'title') {
    const a = G.t * 0.18;
    camTarget.set(Math.sin(a) * 4.2 + 1.5, 1.7 + Math.sin(a * 0.7) * 0.3, 4.6 + Math.cos(a) * 0.8);
    lookTarget.set(0, 1.0, -1.5);
  } else {
    camTarget.set(G.x * 0.55, 3.7 + G.y * 0.3, 7.6);
    lookTarget.set(G.x * 0.75, 0.9 + G.y * 0.3, -8);
  }
  const k = Math.min(1, dt * (G.state === 'title' ? 2 : 5));
  camera.position.lerp(camTarget, k);
  lookCur.lerp(lookTarget, k);
  if (G.shake > 0) {
    G.shake = Math.max(0, G.shake - dt * 1.4);
    const s = G.shake * 0.5;
    camera.position.x += rand(-s, s); camera.position.y += rand(-s, s);
  }
  camera.lookAt(lookCur);
  const fov = G.state === 'playing' ? 60 + (G.speed - START_SPEED) * 0.32 : 60;
  camera.fov += (fov - camera.fov) * Math.min(1, dt * 3);
  camera.updateProjectionMatrix();
  sky.position.copy(camera.position);
}

// ───────────────────────── 메인 루프 ─────────────────────────
const clock = new THREE.Clock();
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05);
  G.t += dt;
  let dz = 0;
  if (G.state === 'title') {
    dz = G.worldSpeed * dt;
    moveWorld(dz, dt);
    G.x += (0 - G.x) * Math.min(1, dt * 5);
  } else if (G.state === 'playing') {
    const before = G.distance;
    updatePlaying(dt);
    dz = G.distance - before;
  } else if (G.state === 'over') {
    dz = G.speed * dt;
    updateOver(dt);
  }
  if (G.state !== 'paused') {
    animateFox(dt);
    updateParticles(dt, dz);
    updateCamera(dt);
  }
  if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) ui.toast.classList.remove('show'); }
  if (G.state === 'playing' || G.state === 'over') updateHud();
  Sfx.tick(dt, G.state === 'playing');
  composer.render();
  requestAnimationFrame(frame);
}
$('loading').remove();
requestAnimationFrame(frame);

// 디버그/자동 테스트용 핸들 (게임 진행에는 영향 없음)
window.__moonfox = { G, startGame, obstacles, fireflies };
