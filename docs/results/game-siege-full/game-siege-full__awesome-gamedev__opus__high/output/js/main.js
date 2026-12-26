// 노을 공성전 — three.js + Rapier 물리 퍼즐
import * as THREE from 'three';
import RAPIER from 'rapier';
import { STAGES, CANYON, BRIDGE_W } from './stages.js';
import { woodTextures, stoneTextures, glassTexture, grassTexture, rockTexture, flagTexture } from './textures.js';
import { FX } from './fx.js';
import * as SFX from './audio.js';

// ───────────────────────── 상수 ─────────────────────────
const DT = 1 / 60;                 // 고정 물리 간격
const GRAVITY = 9.81;
const MAX_PULL = 3.0;              // 끈 최대 거리 (m)
const MAX_YAW = THREE.MathUtils.degToRad(25);
const ELEV = THREE.MathUtils.degToRad(40);   // 투석기 발사 앙각 (고정)
const V_MAX = 22;                  // 끈 3m일 때 발사 속도 (m/s)
const MIN_POWER = 0.12;
const PULL_SCREEN = 0.25;          // 화면 높이의 25%를 끌면 끈 3m            // 이보다 약하면 발사 취소
const STILL_SPEED = 0.05;          // 정지 판정 속도 (m/s)
const STILL_TIME = 1.0;            // 정지 판정 시간 (s)
const SETTLE_TIMEOUT = 14;         // 안전장치: 이 시간 뒤 모든 물체를 강제로 잠재움
const EXPLOSION_R = 3.0;
const EXPLOSION_DV = 13;           // 폭발 중심에서의 속도 변화 (m/s)
const MAX_BODIES = 320;
const BREAK_GRACE = 0.5;           // 스테이지 시작 직후 파괴 판정 유예 (s)
const SLOWMO_TIME = 0.3, SLOWMO_SCALE = 0.25;
const PLANK_TOUGHNESS = 3;         // 밧줄로 묶인 다리 널판은 떨어지는 잔해에 잘 버틴다 (폭발은 밧줄을 끊음)

// 재질: 밀도는 기획서 그대로. strength = 부서지는 충격량 / 질량 (= 순간 속도 변화 m/s)
const MAT = {
  wood: { density: 0.6, strength: 7.0, score: 100, friction: 0.7, restitution: 0.05, label: '나무' },
  stone: { density: 2.4, strength: 24.0, score: 300, friction: 0.75, restitution: 0.02, label: '돌' },
  glass: { density: 2.5, strength: 2.6, score: 150, friction: 0.35, restitution: 0.05, label: '유리' },
};
const STONE_TYPES = ['normal', 'explosive', 'split'];
const STONE = {
  normal: { r: 0.36, density: 5.0, name: '보통 돌', ability: '무겁고 단단함' },
  explosive: { r: 0.34, density: 3.6, name: '폭발 돌', ability: '비행 중 클릭: 폭발' },
  split: { r: 0.32, density: 4.6, name: '분열 돌', ability: '비행 중 클릭: 셋으로' },
};

const params = new URLSearchParams(location.search);
const TEST = params.has('test');

// ───────────────────────── 렌더러 / 장면 ─────────────────────────
const canvas = document.getElementById('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const FOG_COLOR = new THREE.Color('#b77f86');
scene.fog = new THREE.Fog(FOG_COLOR, 70, 260);
const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 1200);
camera.position.set(0, 5.5, 10);

// 해 (낮게 깔린 주황 햇빛)
const SUN_DIR = new THREE.Vector3(-0.86, 0.26, -0.44).normalize();
const sun = new THREE.DirectionalLight('#ffb35c', 3.4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 1; sun.shadow.camera.far = 160;
sun.shadow.camera.left = -26; sun.shadow.camera.right = 26;
sun.shadow.camera.top = 26; sun.shadow.camera.bottom = -26;
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
sun.shadow.radius = 4;
const SUN_TARGET = new THREE.Vector3(0, 0, -15);
sun.target.position.copy(SUN_TARGET);
sun.position.copy(SUN_TARGET).addScaledVector(SUN_DIR, 70);
scene.add(sun, sun.target);
// 보라 그림자: 하늘/땅 반사광
const hemi = new THREE.HemisphereLight('#a58bc4', '#4b3a6b', 1.25);
scene.add(hemi);
// 역광 테두리
const rim = new THREE.DirectionalLight('#ff8f6a', 0.6);
rim.position.set(30, 18, -60);
scene.add(rim);

// 하늘 돔
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: {
    sunDir: { value: SUN_DIR },
    zenith: { value: new THREE.Color('#3a2a5e') },
    mid: { value: new THREE.Color('#a8587e') },
    horizon: { value: new THREE.Color('#ffb35c') },
    below: { value: new THREE.Color('#4b3a6b') },
  },
  vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }`,
  fragmentShader: `
    uniform vec3 sunDir, zenith, mid, horizon, below; varying vec3 vDir;
    void main(){
      vec3 d = normalize(vDir);
      float h = d.y;
      float s = max(dot(d, sunDir), 0.0);
      vec3 col = mix(horizon, mid, smoothstep(0.0, 0.18, h));
      col = mix(col, zenith, smoothstep(0.15, 0.7, h));
      col = mix(col, below, smoothstep(0.0, -0.12, h));
      col += vec3(1.0, 0.62, 0.3) * pow(s, 6.0) * 0.55 * (1.0 - smoothstep(0.0, 0.5, h));
      col += vec3(1.0, 0.85, 0.6) * pow(s, 900.0) * 3.0;
      col += vec3(1.0, 0.7, 0.4) * pow(s, 60.0) * 0.5;
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), skyMat);
sky.frustumCulled = false;
scene.add(sky);

// 반사용 환경맵 (하늘만 구워서)
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene();
envScene.add(new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), skyMat));
const envMap = pmrem.fromScene(envScene, 0.02).texture;
scene.environment = envMap;
scene.environmentIntensity = 0.45;

// ───────────────────────── 재질 ─────────────────────────
const woodT = woodTextures(), stoneT = stoneTextures();
const MATS = {
  wood: new THREE.MeshStandardMaterial({ map: woodT.map, bumpMap: woodT.bump, bumpScale: 1.2, roughness: 0.82, metalness: 0, color: '#ffffff' }),
  stone: new THREE.MeshStandardMaterial({ map: stoneT.map, bumpMap: stoneT.bump, bumpScale: 2.0, roughness: 0.92, metalness: 0, color: '#ffffff' }),
  glass: new THREE.MeshStandardMaterial({ map: glassTexture(), transparent: true, opacity: 0.6, roughness: 0.06, metalness: 0.15, envMapIntensity: 2.2, emissive: '#2b5670', emissiveIntensity: 0.35 }),
};
const catWood = new THREE.MeshStandardMaterial({ map: woodT.map, bumpMap: woodT.bump, bumpScale: 1, roughness: 0.8, color: '#c08a5a' });
const ironMat = new THREE.MeshStandardMaterial({ color: '#3b3640', roughness: 0.45, metalness: 0.7 });
const ropeMat = new THREE.MeshStandardMaterial({ color: '#d9c39a', roughness: 0.9 });

const geoCache = new Map();
// 면마다 실제 크기에 맞춘 UV (나뭇결은 긴 축 방향, 유리는 판마다 테두리 하나)
function boxGeo(w, h, d, mat) {
  const key = `${mat}:${w.toFixed(3)}:${h.toFixed(3)}:${d.toFixed(3)}`;
  if (geoCache.has(key)) return geoCache.get(key);
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  const axes = [['z', 'y'], ['z', 'y'], ['x', 'z'], ['x', 'z'], ['x', 'y'], ['x', 'y']];
  const longAxis = w >= h && w >= d ? 'x' : h >= d ? 'y' : 'z';
  const tile = mat === 'stone' ? 1.2 : 1.0;
  for (let f = 0; f < 6; f++) {
    let [du, dv] = dims[f];
    const swap = mat === 'wood' && axes[f][1] === longAxis;
    if (swap) [du, dv] = [dv, du];
    let su, sv;
    if (mat === 'glass') { su = Math.max(1, Math.round(du / 1.1)); sv = Math.max(1, Math.round(dv / 1.1)); }
    else { su = du / tile; sv = dv / tile; }
    for (let i = 0; i < 4; i++) {
      const idx = f * 4 + i;
      let u = uv.getX(idx), v = uv.getY(idx);
      if (swap) [u, v] = [v, u];
      uv.setXY(idx, u * su, v * sv);
    }
  }
  uv.needsUpdate = true;
  geoCache.set(key, g);
  return g;
}

// 돌 메시
function stoneMesh(type, r) {
  const grp = new THREE.Group();
  if (type === 'normal') {
    const g = new THREE.IcosahedronGeometry(r, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const s = 0.9 + ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * 0.18; p.setXYZ(i, p.getX(i) * s, p.getY(i) * s, p.getZ(i) * s); }
    g.computeVertexNormals();
    grp.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#8b8590', roughness: 0.9, flatShading: true })));
  } else if (type === 'explosive') {
    grp.add(new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), new THREE.MeshStandardMaterial({ color: '#2b2428', roughness: 0.5, metalness: 0.6 })));
    const band = new THREE.Mesh(new THREE.TorusGeometry(r * 1.0, r * 0.12, 8, 28), new THREE.MeshStandardMaterial({ color: '#ff7a2a', emissive: '#ff5a10', emissiveIntensity: 1.8 }));
    band.rotation.x = Math.PI / 2; grp.add(band);
    const band2 = band.clone(); band2.rotation.set(0, 0, 0); grp.add(band2);
    const fuse = new THREE.Mesh(new THREE.SphereGeometry(r * 0.22, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffe08a' }));
    fuse.position.set(0, r * 1.05, 0); fuse.name = 'fuse'; grp.add(fuse);
  } else {
    const m = new THREE.MeshStandardMaterial({ color: '#a7b4c6', roughness: 0.7, flatShading: true });
    for (let i = 0; i < 3; i++) {
      const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r * 0.62, 1), m);
      const a = i / 3 * Math.PI * 2;
      s.position.set(Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, 0);
      grp.add(s);
    }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.75, r * 0.08, 6, 20), new THREE.MeshStandardMaterial({ color: '#e9f2ff', emissive: '#7fb0ff', emissiveIntensity: 0.8 }));
    grp.add(ring);
  }
  grp.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
  return grp;
}

// ───────────────────────── 투석기 ─────────────────────────
const catapult = new THREE.Group();
scene.add(catapult);
const catBody = new THREE.Group();
catapult.add(catBody);
const ARM_PIVOT = new THREE.Vector3(0, 0.95, 0.4);
const ARM_LEN = 3.0;
const BUCKET_LOCAL = new THREE.Vector3(0, ARM_LEN, -0.3);
const ARM_REST = THREE.MathUtils.degToRad(66);
const ARM_PULL = THREE.MathUtils.degToRad(24);
const arm = new THREE.Group();
const bucketStone = new THREE.Group();
let tensionCord, torsionL, torsionR, grabProxy, pullRope;
(function buildCatapult() {
  const add = (geo, mat, x, y, z, parent = catBody) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  for (const sx of [-1, 1]) add(boxGeo(0.24, 0.26, 3.4, 'wood'), catWood, sx * 0.78, 0.55, 0.3);
  for (const z of [-1.2, 0.4, 1.8]) add(boxGeo(1.8, 0.2, 0.22, 'wood'), catWood, 0, 0.6, z);
  const wheelGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.16, 20);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const sx of [-1, 1]) for (const z of [-0.8, 1.4]) {
    const w = add(wheelGeo, catWood, sx * 0.98, 0.48, z);
    const hub = add(new THREE.CylinderGeometry(0.12, 0.12, 0.2, 10).rotateZ(Math.PI / 2), ironMat, sx * 1.0, 0.48, z);
    w.receiveShadow = false; hub.castShadow = false;
  }
  // 앞쪽 A자 기둥 + 멈춤대
  for (const sx of [-1, 1]) {
    const post = add(boxGeo(0.18, 1.9, 0.18, 'wood'), catWood, sx * 0.62, 1.55, -0.35);
    post.rotation.x = -0.12;
    const brace = add(boxGeo(0.14, 1.5, 0.14, 'wood'), catWood, sx * 0.62, 1.2, 0.35);
    brace.rotation.x = 0.55;
  }
  add(boxGeo(1.4, 0.2, 0.22, 'wood'), catWood, 0, 2.45, -0.5);
  add(new THREE.BoxGeometry(0.5, 0.16, 0.12), new THREE.MeshStandardMaterial({ color: '#6a4a3a', roughness: 1 }), 0, 2.45, -0.36);
  // 비틀림 밧줄 다발
  const torGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.32, 16).rotateZ(Math.PI / 2);
  torsionL = add(torGeo, ropeMat.clone(), -0.36, ARM_PIVOT.y, ARM_PIVOT.z);
  torsionR = add(torGeo, torsionL.material, 0.36, ARM_PIVOT.y, ARM_PIVOT.z);
  add(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 8).rotateZ(Math.PI / 2), ironMat, 0, ARM_PIVOT.y, ARM_PIVOT.z);
  // 뒤쪽 권양기
  add(new THREE.CylinderGeometry(0.16, 0.16, 1.3, 12).rotateZ(Math.PI / 2), catWood, 0, 0.82, 1.85);
  for (const sx of [-1, 1]) add(new THREE.BoxGeometry(0.5, 0.06, 0.06), ironMat, sx * 0.72, 0.82, 1.85).rotation.z = 0.8;
  // 팔
  arm.position.copy(ARM_PIVOT);
  catBody.add(arm);
  add(boxGeo(0.17, ARM_LEN + 0.2, 0.17, 'wood'), catWood, 0, ARM_LEN / 2, 0, arm);
  for (const y of [0.9, 1.8, 2.5]) add(new THREE.BoxGeometry(0.2, 0.06, 0.2), ironMat, 0, y, 0, arm);
  // 바구니 (열린 쪽이 팔의 -z 방향)
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.28, 16, 1, true), catWood);
  cup.material = catWood.clone(); cup.material.side = THREE.DoubleSide;
  cup.rotation.x = -Math.PI / 2; cup.position.set(0, ARM_LEN, -0.2); cup.castShadow = true;
  arm.add(cup);
  add(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 16).rotateX(Math.PI / 2), catWood, 0, ARM_LEN, -0.07, arm);
  bucketStone.position.copy(BUCKET_LOCAL);
  arm.add(bucketStone);
  // 잡기 판정용 보이지 않는 구
  grabProxy = new THREE.Mesh(new THREE.SphereGeometry(1.0, 12, 8), new THREE.MeshBasicMaterial({ visible: false }));
  grabProxy.position.set(0, ARM_LEN - 0.3, -0.2);
  arm.add(grabProxy);
  // 장력 끈 (팔 → 권양기)
  tensionCord = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 8, 1), new THREE.MeshStandardMaterial({ color: '#e8d2a8', roughness: 0.8, emissive: '#000000' }));
  tensionCord.castShadow = true;
  catBody.add(tensionCord);
  // 당김 밧줄 (바구니 → 손)
  pullRope = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 6, 1), new THREE.MeshStandardMaterial({ color: '#f0dcb4', roughness: 0.8, emissive: '#000000' }));
  pullRope.visible = false;
  scene.add(pullRope);
})();

const armState = { theta: ARM_REST, omega: 0, mode: 'ready', reloadT: 0, kick: 0, kickV: 0 };
function cordBetween(mesh, a, b, radius) {
  const d = new THREE.Vector3().subVectors(b, a);
  const len = d.length();
  mesh.position.copy(a).addScaledVector(d, 0.5);
  mesh.scale.set(radius, len, radius);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
}

// 조준 궤적 점선
const DOTS = 16;
const dotMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff3d6', transparent: true, opacity: 0.9, depthWrite: false }), DOTS);
dotMesh.count = 0; dotMesh.frustumCulled = false;
scene.add(dotMesh);
// 바구니 위의 안내 고리
const grabRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.72, 40), new THREE.MeshBasicMaterial({ color: '#ffd08a', transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthTest: false }));
grabRing.renderOrder = 5;
scene.add(grabRing);

// ───────────────────────── 지형 장식 ─────────────────────────
const grassTex = grassTexture(); grassTex.repeat.set(70, 70);
const rockTex = rockTexture();
const groundMat = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1, color: '#e6c99a' });
const rockMat = new THREE.MeshStandardMaterial({ map: rockTex, roughness: 0.95 });
let terrainGroup = null;

function makeHills(group, kind) {
  const gap = z => kind === 'canyon' && z < CANYON.near + 0.6 && z > CANYON.far - 0.6; // 협곡 위에 떠 있지 않게
  const hillMat = new THREE.MeshStandardMaterial({ color: '#6c4f74', roughness: 1, flatShading: true });
  const r = mulberry(4);
  for (let i = 0; i < 26; i++) {
    const a = -Math.PI * 0.95 + r() * Math.PI * 1.9;
    const dist = 200 + r() * 160;
    const g = new THREE.SphereGeometry(40 + r() * 50, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2);
    const m = new THREE.Mesh(g, hillMat);
    m.scale.set(1.6 + r(), 0.07 + r() * 0.12, 1);
    m.position.set(Math.sin(a) * dist, -1, -Math.cos(a) * dist - 20);
    group.add(m);
  }
  // 나무 (낮은 원뿔)
  const treeGeo = new THREE.ConeGeometry(1.4, 5, 7); treeGeo.translate(0, 3.4, 0);
  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.25, 1.2, 6); trunkGeo.translate(0, 0.6, 0);
  const treeMat = new THREE.MeshStandardMaterial({ color: '#4d3b4f', roughness: 1, flatShading: true });
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#4a3226', roughness: 1 });
  const N = 60;
  const trees = new THREE.InstancedMesh(treeGeo, treeMat, N), trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, N);
  const mtx = new THREE.Matrix4();
  let k = 0;
  while (k < N) {
    const x = (r() - 0.5) * 200, z = 30 - r() * 170;
    if (Math.abs(x) < 16 && z > -45) continue;
    if (Math.abs(x) < 7 || gap(z)) continue;
    const s = 0.7 + r() * 0.9;
    mtx.compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion(), new THREE.Vector3(s, s * (0.8 + r() * 0.5), s));
    trees.setMatrixAt(k, mtx); trunks.setMatrixAt(k, mtx); k++;
  }
  trees.castShadow = true; trunks.castShadow = true;
  group.add(trees, trunks);
  // 풀 포기
  const tuftGeo = new THREE.ConeGeometry(0.035, 0.2, 3); tuftGeo.translate(0, 0.1, 0);
  const tufts = new THREE.InstancedMesh(tuftGeo, new THREE.MeshStandardMaterial({ color: '#8f7a44', roughness: 1 }), 260);
  for (let i = 0; i < 260; i++) {
    const x = (r() - 0.5) * 50, z = 14 - r() * 70;
    if (gap(z)) { tufts.setMatrixAt(i, mtx.makeScale(0, 0, 0)); continue; }
    mtx.compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler((r() - 0.5) * 0.5, r() * 3, (r() - 0.5) * 0.5)), new THREE.Vector3(1, 0.6 + r(), 1));
    tufts.setMatrixAt(i, mtx);
  }
  group.add(tufts);
  // 바위
  const rockGeo = new THREE.DodecahedronGeometry(0.6, 0);
  const rocks = new THREE.InstancedMesh(rockGeo, new THREE.MeshStandardMaterial({ color: '#8a7a80', roughness: 1, flatShading: true }), 30);
  for (let i = 0; i < 30; i++) {
    const x = (r() - 0.5) * 70, z = 10 - r() * 80;
    if (Math.abs(x) < 5 || gap(z)) { rocks.setMatrixAt(i, mtx.makeScale(0, 0, 0)); continue; }
    mtx.compose(new THREE.Vector3(x, 0.1, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 3, r() * 3, 0)), new THREE.Vector3(0.5 + r(), 0.4 + r() * 0.6, 0.5 + r()));
    rocks.setMatrixAt(i, mtx);
  }
  rocks.castShadow = true; rocks.receiveShadow = true;
  group.add(rocks);
}

function buildTerrainVisual(kind) {
  if (terrainGroup) { scene.remove(terrainGroup); terrainGroup.traverse(o => { if (o.geometry && !o.userData.keep) o.geometry.dispose(); }); }
  terrainGroup = new THREE.Group();
  if (kind === 'plain') {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), groundMat);
    g.rotation.x = -Math.PI / 2; g.receiveShadow = true;
    terrainGroup.add(g);
  } else {
    const nearLen = 400, farLen = 400;
    const near = new THREE.Mesh(new THREE.PlaneGeometry(700, nearLen), groundMat);
    near.rotation.x = -Math.PI / 2; near.position.set(0, 0, CANYON.near + nearLen / 2); near.receiveShadow = true;
    const far = new THREE.Mesh(new THREE.PlaneGeometry(700, farLen), groundMat);
    far.rotation.x = -Math.PI / 2; far.position.set(0, 0, CANYON.far - farLen / 2); far.receiveShadow = true;
    const depth = -CANYON.floor;
    const cliffGeo = new THREE.PlaneGeometry(700, depth + 0.5);
    const uv = cliffGeo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 700 / 8, uv.getY(i) * depth / 8);
    const nearCliff = new THREE.Mesh(cliffGeo, rockMat);
    nearCliff.position.set(0, CANYON.floor / 2, CANYON.near); nearCliff.rotation.y = Math.PI; nearCliff.receiveShadow = true;
    const farCliff = new THREE.Mesh(cliffGeo, rockMat);
    farCliff.position.set(0, CANYON.floor / 2, CANYON.far); farCliff.receiveShadow = true;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(700, CANYON.near - CANYON.far), new THREE.MeshStandardMaterial({ color: '#6b5260', roughness: 1, map: rockTex }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, CANYON.floor, (CANYON.near + CANYON.far) / 2); floor.receiveShadow = true;
    const river = new THREE.Mesh(new THREE.PlaneGeometry(700, 3.2), new THREE.MeshStandardMaterial({ color: '#5a6fa0', roughness: 0.15, metalness: 0.3, envMapIntensity: 1.5 }));
    river.rotation.x = -Math.PI / 2; river.position.set(0, CANYON.floor + 0.03, (CANYON.near + CANYON.far) / 2 - 1.5);
    terrainGroup.add(near, far, nearCliff, farCliff, floor, river);
    // 다리 기둥 + 주 밧줄
    const postMat = catWood;
    for (const z of [CANYON.near + 0.5, CANYON.far - 0.5]) for (const sx of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 3.4, 10), postMat);
      p.position.set(sx * (BRIDGE_W / 2 + 0.35), 1.7, z); p.castShadow = true;
      terrainGroup.add(p);
    }
    for (const sx of [-1, 1]) {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const z = (CANYON.near + 0.5) + (CANYON.far - 0.5 - CANYON.near - 0.5) * t;
        pts.push(new THREE.Vector3(sx * (BRIDGE_W / 2 + 0.1), 3.3 - Math.sin(t * Math.PI) * 2.3, z));
      }
      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.05, 6), ropeMat);
      tube.castShadow = true;
      terrainGroup.add(tube);
    }
  }
  makeHills(terrainGroup, kind);
  scene.add(terrainGroup);
}

function cableY(z) {
  const t = (z - (CANYON.near + 0.5)) / ((CANYON.far - 0.5) - (CANYON.near + 0.5));
  return 3.3 - Math.sin(Math.max(0, Math.min(1, t)) * Math.PI) * 2.3;
}

function groundAt(x, z) {
  if (stage && stage.terrain === 'canyon' && z < CANYON.near && z > CANYON.far) return CANYON.floor;
  return 0;
}

// ───────────────────────── 유틸 ─────────────────────────
function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let rand = mulberry(1);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = THREE.MathUtils.clamp;
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

// ───────────────────────── 게임 상태 ─────────────────────────
let world = null, eventQueue = null;
let entities = [];
const byCollider = new Map();
const groundHandles = new Set();
let stage = null, stageIndex = 0;
let simTime = 0, shotTime = 0;
let mode = 'menu'; // menu | aim | flight | result
let score = 0;
let stones = { normal: 0, explosive: 0, split: 0 };
let selected = 'normal';
let flags = [];
let shotsFired = 0;
let pendingLaunch = null;
let activeProj = null;
let firstImpactDone = false;
let outcome = null;
let entityId = 0;
let hangerLines = null;
let settleForced = false;
let settleHoldUntil = 0; // 폭발·분열 직후 최소 관찰 시간
const fx = new FX(scene, envMap);
fx.groundAt = (x, z) => groundAt(x, z);
const flagTex = flagTexture();

function makeFlag() {
  const grp = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.5, 6), ironMat);
  pole.position.y = 0.75; pole.castShadow = true;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshStandardMaterial({ color: '#f2c14e', metalness: 0.8, roughness: 0.3 }));
  knob.position.y = 1.52;
  const clothGeo = new THREE.PlaneGeometry(0.9, 0.55, 10, 4);
  clothGeo.translate(0.45, 0, 0);
  const cloth = new THREE.Mesh(clothGeo, new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.9 }));
  cloth.position.set(0.035, 1.18, 0); cloth.castShadow = true;
  cloth.userData.base = Float32Array.from(clothGeo.attributes.position.array);
  grp.add(pole, knob, cloth);
  grp.userData.cloth = cloth;
  return grp;
}

function physicsMaterialOf(e) { return MAT[e.mat]; }

function addEntity(e) {
  e.id = ++entityId;
  e.prevP = e.curP.clone(); e.prevQ = e.curQ.clone();
  e.still = 0; e.hit = 0; e.lastSound = -1;
  entities.push(e);
  byCollider.set(e.col.handle, e);
  return e;
}

function removeEntity(e) {
  const i = entities.indexOf(e);
  if (i >= 0) entities.splice(i, 1);
  byCollider.delete(e.col.handle);
  world.removeRigidBody(e.rb);
  if (e.mesh) { scene.remove(e.mesh); }
  e.removed = true;
  if (e === activeProj) activeProj = null;
}

function createBlockBody(e, fixed, pos, quat, lin, ang) {
  const [w, h, d] = e.size;
  const desc = (fixed ? RAPIER.RigidBodyDesc.fixed() : RAPIER.RigidBodyDesc.dynamic())
    .setTranslation(pos.x, pos.y, pos.z)
    .setRotation({ x: quat.x, y: quat.y, z: quat.z, w: quat.w });
  if (!fixed) {
    desc.setLinearDamping(e.kind === 'frag' ? 0.12 : 0.03).setAngularDamping(e.kind === 'frag' ? 0.5 : 0.15).setCanSleep(true);
    if (lin) desc.setLinvel(lin.x, lin.y, lin.z);
    if (ang) desc.setAngvel({ x: ang.x, y: ang.y, z: ang.z });
  }
  const rb = world.createRigidBody(desc);
  const pm = physicsMaterialOf(e);
  const mass = w * h * d * pm.density;
  let ev = RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS;
  if (e.flag) ev |= RAPIER.ActiveEvents.COLLISION_EVENTS;
  const cd = RAPIER.ColliderDesc.cuboid(w / 2, h / 2, d / 2)
    .setDensity(pm.density).setFriction(pm.friction).setRestitution(pm.restitution)
    .setActiveEvents(ev)
    .setContactForceEventThreshold(Math.max(0.04, mass * 1.2) / DT);
  const col = world.createCollider(cd, rb);
  e.rb = rb; e.col = col; e.mass = mass; e.fixed = fixed;
}

function spawnBlock(def) {
  const [w, h, d] = def.s;
  const mesh = new THREE.Mesh(boxGeo(w, h, d, def.m), MATS[def.m]);
  mesh.castShadow = true; mesh.receiveShadow = true;
  const pos = V(...def.p);
  const quat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, def.ry || 0, 0));
  mesh.position.copy(pos); mesh.quaternion.copy(quat);
  scene.add(mesh);
  const e = { kind: 'block', mat: def.m, size: [w, h, d], mesh, original: true, breakable: true, plank: !!def.plank, flag: null, curP: pos.clone(), curQ: quat.clone() };
  if (def.flag) {
    const f = { carrier: e, fallen: false, group: makeFlag(), index: flags.length };
    f.group.position.set(0, h / 2, 0);
    mesh.add(f.group);
    e.flag = f;
    flags.push(f);
  }
  createBlockBody(e, !!def.plank, pos, quat);
  return addEntity(e);
}

function spawnFragment(mat, size, pos, quat, lin, ang) {
  const mesh = new THREE.Mesh(boxGeo(size[0], size[1], size[2], mat), MATS[mat]);
  mesh.castShadow = true; mesh.receiveShadow = true;
  mesh.position.copy(pos); mesh.quaternion.copy(quat);
  scene.add(mesh);
  const e = { kind: 'frag', mat, size, mesh, original: false, breakable: false, flag: null, curP: pos.clone(), curQ: quat.clone(), born: simTime };
  createBlockBody(e, false, pos, quat, lin, ang);
  return addEntity(e);
}

function spawnProjectile(type, r, pos, vel, parentUsed) {
  const st = STONE[type];
  const mesh = stoneMesh(type, r);
  mesh.position.copy(pos);
  scene.add(mesh);
  const desc = RAPIER.RigidBodyDesc.dynamic().setTranslation(pos.x, pos.y, pos.z).setLinvel(vel.x, vel.y, vel.z)
    .setCcdEnabled(true).setLinearDamping(0).setAngularDamping(0.2).setCanSleep(true)
    .setAngvel({ x: -vel.z * 0.3, y: 0, z: vel.x * 0.3 });
  const rb = world.createRigidBody(desc);
  const cd = RAPIER.ColliderDesc.ball(r).setDensity(st.density).setFriction(0.6).setRestitution(0.12)
    .setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS | RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS)
    .setContactForceEventThreshold(0.3 / DT);
  const col = world.createCollider(cd, rb);
  const e = { kind: 'proj', type, r, mesh, rb, col, mass: rb.mass(), breakable: false, used: !!parentUsed, firstHit: false, curP: pos.clone(), curQ: new THREE.Quaternion(), born: simTime, flag: null };
  return addEntity(e);
}

function addStaticBox(hx, hy, hz, x, y, z, friction = 0.9) {
  const rb = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(x, y, z));
  const col = world.createCollider(RAPIER.ColliderDesc.cuboid(hx, hy, hz).setFriction(friction).setRestitution(0.05), rb);
  groundHandles.add(col.handle);
  return col;
}

// ───────────────────────── 스테이지 ─────────────────────────
function loadStage(i) {
  stageIndex = i;
  stage = STAGES[i];
  // 이전 상태 정리
  for (const e of entities) if (e.mesh) scene.remove(e.mesh);
  entities = []; byCollider.clear(); groundHandles.clear();
  if (world) { world.free(); world = null; }
  if (eventQueue) { eventQueue.free(); eventQueue = null; }
  fx.clear();
  clearPops();
  world = new RAPIER.World({ x: 0, y: -GRAVITY, z: 0 });
  world.timestep = DT;
  world.numSolverIterations = 8;
  eventQueue = new RAPIER.EventQueue(true);
  rand = mulberry(1000 + i);
  simTime = 0; shotTime = 0; score = 0; shotsFired = 0; outcome = null;
  pendingLaunch = null; activeProj = null; firstImpactDone = false; settleForced = false;
  flags = [];
  stones = { ...stage.stones };
  selected = STONE_TYPES.find(t => stones[t] > 0);
  // 지형 물리
  if (stage.terrain === 'plain') {
    addStaticBox(400, 1, 400, 0, -1, 0);
  } else {
    const nearLen = 200, farLen = 200;
    addStaticBox(400, 15, nearLen / 2, 0, -15, CANYON.near + nearLen / 2);
    addStaticBox(400, 15, farLen / 2, 0, -15, CANYON.far - farLen / 2);
    addStaticBox(400, 5, (CANYON.near - CANYON.far) / 2, 0, CANYON.floor - 5, (CANYON.near + CANYON.far) / 2);
    for (const z of [CANYON.near + 0.5, CANYON.far - 0.5]) for (const sx of [-1, 1]) addStaticBox(0.2, 1.7, 0.2, sx * (BRIDGE_W / 2 + 0.35), 1.7, z, 0.5);
  }
  buildTerrainVisual(stage.terrain);
  for (const def of stage.build()) spawnBlock(def);
  if (stage.terrain === 'canyon') buildHangers();
  // 투석기 초기화
  armState.theta = ARM_REST; armState.omega = 0; armState.mode = 'ready';
  aim.power = 0; aim.yaw = 0; aim.dragging = false;
  setBucketStone(selected);
  catapult.rotation.y = 0;
  camState.yaw = 0; camState.pitch = 0.22; camState.zoom = 0;
  camState.mode = 'aim';
  hideResult();
  updateHUD();
}

function buildHangers() {
  if (hangerLines) { scene.remove(hangerLines); hangerLines.geometry.dispose(); }
  const pts = [];
  for (const e of entities) {
    if (!e.plank || !e.fixed) continue;
    for (const sx of [-1, 1]) {
      pts.push(sx * (BRIDGE_W / 2 + 0.1), cableY(e.curP.z), e.curP.z, sx * (BRIDGE_W / 2 - 0.1), 0, e.curP.z);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  hangerLines = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#d9c39a' }));
  scene.add(hangerLines);
}
function clearHangers() { if (hangerLines) { scene.remove(hangerLines); hangerLines.geometry.dispose(); hangerLines = null; } }

function setBucketStone(type) {
  bucketStone.clear();
  if (!type) return;
  const m = stoneMesh(type, STONE[type].r);
  bucketStone.add(m);
}

function remainingStones() { return stones.normal + stones.explosive + stones.split; }
function flagsLeft() { return flags.filter(f => !f.fallen).length; }

// ───────────────────────── 발사 ─────────────────────────
const aim = { dragging: false, power: 0, yaw: 0, startX: 0, startY: 0, lastTick: 0 };

function releasePoint(yaw) {
  const local = BUCKET_LOCAL.clone().add(ARM_PIVOT); // 팔이 수직일 때 바구니 위치
  local.y += 0.05;
  return local.applyAxisAngle(V(0, 1, 0), -yaw);
}
function launchVelocity(power, yaw) {
  const s = V_MAX * power;
  return V(Math.cos(ELEV) * Math.sin(yaw) * s, Math.sin(ELEV) * s, -Math.cos(ELEV) * Math.cos(yaw) * s);
}

function fire(power, yaw, type, autoAbilityAt = null) {
  if (mode !== 'aim' || !type || stones[type] <= 0) return false;
  stones[type]--;
  shotsFired++;
  mode = 'flight';
  shotTime = 0;
  firstImpactDone = false;
  settleForced = false;
  pendingLaunch = { t: simTime + 0.06, power, yaw, type, autoAbilityAt };
  armState.mode = 'fire';
  armState.omega = -14 - power * 16;
  armState.kickV = 1.2 + power * 1.5;
  catapult.rotation.y = -yaw;
  SFX.launch(power);
  camState.lastYaw = yaw;
  updateHUD();
  hint('');
  return true;
}

function doLaunch(p) {
  const pos = releasePoint(p.yaw);
  const vel = launchVelocity(p.power, p.yaw);
  bucketStone.clear();
  const e = spawnProjectile(p.type, STONE[p.type].r, pos, vel);
  e.autoAbilityAt = p.autoAbilityAt;
  activeProj = e;
  camState.mode = 'follow';
  camState.followTarget = e;
  camState.launchDir = V(Math.sin(p.yaw), 0, -Math.cos(p.yaw));
  SFX.whoosh(vel.length());
  if (e.type !== 'normal') hint(e.type === 'explosive' ? '날아가는 동안 클릭하면 폭발!' : '날아가는 동안 클릭하면 셋으로 갈라짐!');
}

function useAbility() {
  const e = activeProj;
  if (!e || e.removed || e.used) return false;
  if (e.type === 'explosive') {
    e.used = true;
    const p = e.curP.clone();
    removeEntity(e);
    explode(p);
    hint('');
    return true;
  }
  if (e.type === 'split' && !e.firstHit) {
    e.used = true;
    const p = e.curP.clone();
    const lv = e.rb.linvel();
    const v = V(lv.x, lv.y, lv.z);
    removeEntity(e);
    const r = 0.22;
    const side = V(-v.z, 0, v.x).normalize();
    const kids = [];
    for (let k = -1; k <= 1; k++) {
      const nv = v.clone().applyAxisAngle(V(0, 1, 0), -k * 0.16);
      nv.y += k === 0 ? 1.2 : -0.6;
      const np = p.clone().addScaledVector(side, k * 0.45);
      const kid = spawnProjectile('normal', r, np, nv, true);
      kid.splitChild = true;
      kids.push(kid);
    }
    activeProj = kids[1];
    camState.followTarget = kids[1];
    settleHoldUntil = simTime + 1.0;
    fx.splitPuff(p);
    SFX.splitSound(0);
    hint('');
    return true;
  }
  return false;
}

function explode(p) {
  settleHoldUntil = simTime + 1.2;
  fx.explosion(p);
  SFX.explosion(panOf(p));
  addTrauma(0.75);
  if (!firstImpactDone) { firstImpactDone = true; triggerSlowmo(); camState.mode = 'watch'; camState.watchPoint = p.clone(); }
  const releaseList = [];
  for (const e of entities.slice()) {
    if (e.kind === 'proj' && e.removed) continue;
    const half = e.size ? Math.min(e.size[0], e.size[1], e.size[2]) * 0.5 : e.r;
    const dist = Math.max(0, e.curP.distanceTo(p) - half);
    if (dist >= EXPLOSION_R) continue;
    const f = 1 - dist / EXPLOSION_R;
    const dv = EXPLOSION_DV * f;
    if (e.fixed) { releaseList.push([e, dv]); continue; }
    const dir = e.curP.clone().sub(p); dir.y += 0.35; dir.normalize();
    const m = e.rb.mass();
    e.rb.applyImpulse({ x: dir.x * m * dv, y: dir.y * m * dv, z: dir.z * m * dv }, true);
    e.rb.applyTorqueImpulse({ x: (rand() - 0.5) * m * dv * 0.2, y: (rand() - 0.5) * m * dv * 0.2, z: (rand() - 0.5) * m * dv * 0.2 }, true);
    if (e.breakable) e.hit += m * dv;
  }
  for (const [e, dv] of releaseList) {
    releasePlank(e);
    const dir = e.curP.clone().sub(p); dir.y += 0.2; dir.normalize();
    e.rb.applyImpulse({ x: dir.x * e.mass * dv * 0.5, y: dir.y * e.mass * dv * 0.5, z: dir.z * e.mass * dv * 0.5 }, true);
    e.hit += e.mass * dv;
  }
  // 폭발 범위 안의 잠든 물체 깨우기
  for (const e of entities) if (!e.fixed && e.curP.distanceTo(p) < EXPLOSION_R * 2) e.rb.wakeUp();
}

// 다리 널판: 밧줄이 끊기면 고정 → 동적 강체로 바꾼다
function releasePlank(e) {
  if (!e.fixed || e.removed) return;
  byCollider.delete(e.col.handle);
  world.removeRigidBody(e.rb);
  createBlockBody(e, false, e.curP, e.curQ, V(0, -0.5, 0), V((rand() - 0.5) * 0.6, 0, (rand() - 0.5) * 0.6));
  byCollider.set(e.col.handle, e);
  e.still = 0;
  // 주변 널판의 매듭도 깨운다
  for (const o of entities) if (!o.fixed && o.curP.distanceTo(e.curP) < 6) o.rb.wakeUp();
  rebuildHangers();
}
function rebuildHangers() {
  if (stage.terrain !== 'canyon') return;
  buildHangers();
}

// ───────────────────────── 파괴 ─────────────────────────
function breakEntity(e) {
  if (e.removed || e.broken) return;
  e.broken = true;
  const pos = e.curP.clone(), quat = e.curQ.clone();
  let lin = V(), ang = V();
  if (!e.fixed) { const l = e.rb.linvel(), a = e.rb.angvel(); lin.set(l.x, l.y, l.z); ang.set(a.x, a.y, a.z); }
  const flag = e.flag;
  if (flag) e.mesh.remove(flag.group);
  const wasPlank = e.plank && e.fixed;
  removeEntity(e);
  if (e.original) {
    const pts = MAT[e.mat].score;
    score += pts;
    addScorePop(pos, pts);
    updateScoreHUD();
  }
  const vol = Math.cbrt(e.size[0] * e.size[1] * e.size[2]);
  fx.breakBurst(e.mat, pos, lin, vol);
  SFX.breakSound(e.mat, panOf(pos), camera.position.distanceTo(pos));
  if (e.mat === 'stone' || vol > 0.8) addTrauma(0.18);
  // 조각
  const frags = [];
  if (e.mat !== 'glass') {
    const n = e.mat === 'wood' ? 2 + Math.floor(rand() * 3) : 2;
    const s = e.size;
    const ax = s[0] >= s[1] && s[0] >= s[2] ? 0 : s[1] >= s[2] ? 1 : 2;
    const L = s[ax];
    for (let k = 0; k < n; k++) {
      const size = s.map((v, i) => (i === ax ? L / n - 0.012 : v * (e.mat === 'wood' ? 0.9 : 0.95)));
      if (Math.max(...size) < 0.12) continue;
      const off = V(); off.setComponent(ax, -L / 2 + (k + 0.5) * (L / n));
      const wp = off.clone().applyQuaternion(quat).add(pos);
      const tangential = ang.clone().cross(off.clone().applyQuaternion(quat));
      const v = lin.clone().add(tangential).add(V((rand() - 0.5) * 1.2, rand() * 0.8, (rand() - 0.5) * 1.2));
      const fq = quat.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler((rand() - 0.5) * 0.15, (rand() - 0.5) * 0.15, (rand() - 0.5) * 0.15)));
      frags.push(spawnFragment(e.mat, size, wp, fq, v, ang.clone().add(V((rand() - 0.5) * 3, (rand() - 0.5) * 3, (rand() - 0.5) * 3))));
    }
  }
  if (flag && !flag.fallen) {
    if (frags.length) {
      // 가장 높은 조각이 깃발을 이어받는다
      let best = frags[0];
      for (const f of frags) if (f.curP.y > best.curP.y) best = f;
      attachFlag(flag, best);
    } else {
      flagFall(flag, pos);
    }
  } else if (flag && flag.fallen) {
    if (frags.length) attachFlag(flag, frags[0]);
  }
  if (wasPlank) rebuildHangers();
  enforceBodyBudget();
}

function attachFlag(flag, e) {
  flag.carrier = e;
  e.flag = flag;
  flag.group.position.set(0, e.size[1] / 2, 0);
  e.mesh.add(flag.group);
  // 충돌 시작 이벤트를 받기 위해 콜라이더 이벤트 갱신
  e.col.setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS | RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS);
}

function flagFall(flag, where) {
  if (flag.fallen) return;
  flag.fallen = true;
  const cloth = flag.group.userData.cloth;
  cloth.material = cloth.material.clone();
  cloth.material.color.set('#7a7480');
  toast(flagsLeft() === 0 ? '모든 깃발이 떨어졌다!' : '깃발이 떨어졌다!');
  SFX.flagDown();
  if (where) popScore(where, '깃발!', true);
  updateHUD();
}

function enforceBodyBudget() {
  if (entities.length <= MAX_BODIES) return;
  const frags = entities.filter(e => e.kind === 'frag' && !e.flag).sort((a, b) => a.born - b.born);
  while (entities.length > MAX_BODIES && frags.length) {
    const f = frags.shift();
    fx.dustPuff(f.curP, 3, 0xc9a27a, 0.4, 0.6);
    removeEntity(f);
  }
}

// ───────────────────────── 물리 한 스텝 ─────────────────────────
const _q = new THREE.Quaternion(), _v = new THREE.Vector3();
let lastSteps = 0, physMs = 0, physMaxMs = 0, frameMaxMs = 0;

function lowestY(e) {
  if (!e.size) return e.curP.y - e.r;
  const m = new THREE.Matrix4().makeRotationFromQuaternion(e.curQ).elements;
  const [hx, hy, hz] = [e.size[0] / 2, e.size[1] / 2, e.size[2] / 2];
  // 회전 행렬의 y 행 (column-major: m[1], m[5], m[9])
  return e.curP.y - (Math.abs(m[1]) * hx + Math.abs(m[5]) * hy + Math.abs(m[9]) * hz);
}

function physicsStep() {
  const t0 = performance.now();
  for (const e of entities) { e.prevP.copy(e.curP); e.prevQ.copy(e.curQ); }
  if (pendingLaunch && simTime >= pendingLaunch.t) { const p = pendingLaunch; pendingLaunch = null; doLaunch(p); }
  world.step(eventQueue);
  simTime += DT;
  for (const e of entities) {
    if (e.fixed) continue;
    const t = e.rb.translation(), r = e.rb.rotation();
    e.curP.set(t.x, t.y, t.z); e.curQ.set(r.x, r.y, r.z, r.w);
  }
  eventQueue.drainCollisionEvents((h1, h2, started) => { if (started) onCollisionStart(h1, h2); });
  eventQueue.drainContactForceEvents(ev => onContactForce(ev.collider1(), ev.collider2(), ev.totalForceMagnitude()));
  // 파괴 판정
  if (simTime > BREAK_GRACE) {
    const breaks = [];
    for (const e of entities) {
      if (e.breakable && e.hit > MAT[e.mat].strength * (e.plank ? PLANK_TOUGHNESS : 1) * e.mass) breaks.push(e);
      e.hit = 0;
    }
    for (const e of breaks) breakEntity(e);
  } else for (const e of entities) e.hit = 0;
  // 깃발: 땅에 닿았는지 (충돌 이벤트 + 기하 판정 보조)
  for (const f of flags) {
    if (f.fallen) continue;
    const c = f.carrier;
    if (!c || c.removed) { flagFall(f, c ? c.curP : null); continue; }
    if (lowestY(c) < groundAt(c.curP.x, c.curP.z) + 0.1 || c.curP.y < CANYON.floor - 3) flagFall(f, c.curP);
  }
  // 경계 밖 제거 + 정지/잠재우기
  for (const e of entities.slice()) {
    if (e.fixed) continue;
    if (e.curP.y < -40 || Math.abs(e.curP.x) > 150 || e.curP.z < -200 || e.curP.z > 60) { removeEntity(e); continue; }
    const l = e.rb.linvel(), a = e.rb.angvel();
    const sp = Math.hypot(l.x, l.y, l.z), av = Math.hypot(a.x, a.y, a.z);
    if (e.rb.isSleeping() || (sp < STILL_SPEED && av < 0.12)) {
      e.still += DT;
      if (e.still >= STILL_TIME && !e.rb.isSleeping()) e.rb.sleep();
    } else e.still = 0;
  }
  // 투석 판정
  if (mode === 'flight' && !pendingLaunch) {
    shotTime += DT;
    if (activeProj && !activeProj.removed && activeProj.autoAbilityAt != null && shotTime >= activeProj.autoAbilityAt) {
      activeProj.autoAbilityAt = null; useAbility();
    }
    let allStill = true;
    for (const e of entities) {
      if (e.fixed) continue;
      if (!(e.rb.isSleeping() || e.still >= STILL_TIME)) { allStill = false; break; }
    }
    if (shotTime > 0.8 && simTime >= settleHoldUntil && allStill) onSettled();
    else if (shotTime > SETTLE_TIMEOUT && !settleForced) {
      settleForced = true;
      for (const e of entities) if (!e.fixed) { e.rb.setLinvel({ x: 0, y: 0, z: 0 }, false); e.rb.setAngvel({ x: 0, y: 0, z: 0 }, false); e.rb.sleep(); }
    }
  }
  const pt = performance.now() - t0;
  physMs = physMs * 0.95 + pt * 0.05; physMaxMs = Math.max(physMaxMs * 0.995, pt);
}

function onCollisionStart(h1, h2) {
  const e1 = byCollider.get(h1), e2 = byCollider.get(h2);
  const g1 = groundHandles.has(h1), g2 = groundHandles.has(h2);
  for (const [e, other, og] of [[e1, e2, g2], [e2, e1, g1]]) {
    if (!e) continue;
    if (e.flag && !e.flag.fallen && og) flagFall(e.flag, e.curP);
    if (e.kind === 'proj' && !e.firstHit) {
      e.firstHit = true;
      e.rb.setLinearDamping(1.1); e.rb.setAngularDamping(4.0); // 땅을 굴러다니며 판정을 늦추지 않게
      const lv = e.rb.linvel(); const sp = Math.hypot(lv.x, lv.y, lv.z);
      if (!firstImpactDone) {
        firstImpactDone = true;
        if (other && !og) triggerSlowmo();
        camState.mode = 'watch';
        camState.watchPoint = e.curP.clone();
      }
      if (sp > 9) addTrauma(other && !og ? 0.35 : 0.2);
      if (og) fx.dustPuff(e.curP, 10, 0xb89a72, 0.6, 2.0);
      if (e === activeProj && e.type === 'explosive' && !e.used) hint('지금 클릭해도 폭발!');
    }
  }
}

function onContactForce(h1, h2, force) {
  const J = force * DT;
  const e1 = byCollider.get(h1), e2 = byCollider.get(h2);
  if (e1 && e1.breakable) e1.hit += J;
  if (e2 && e2.breakable) e2.hit += J;
  // 소리: 더 높은 음색의 재질 우선
  const pick = (a, b) => {
    const rank = { glass: 3, wood: 2, stone: 1 };
    const ra = a && a.mat ? rank[a.mat] : 0, rb = b && b.mat ? rank[b.mat] : 0;
    return ra >= rb ? a : b;
  };
  const e = pick(e1, e2);
  const src = e || e1 || e2;
  if (!src || simTime - (src.lastSound ?? -1) < 0.09 || simTime < BREAK_GRACE) return;
  src.lastSound = simTime;
  const m = Math.max(0.05, Math.min(e1 ? e1.mass : 9, e2 ? e2.mass : 9));
  const k = clamp(Math.log10(1 + (J / m) * 1.2) / 1.3, 0.05, 1);
  if (k < 0.12 || TEST_SILENT) return;
  SFX.impact(e && e.mat ? e.mat : 'ground', k, panOf(src.curP), camera.position.distanceTo(src.curP));
  // 무거운 돌 블록끼리의 큰 충돌만 흔들림
  if (J > 14) addTrauma(Math.min(0.3, J / 80));
  if (J > 1.5 && (groundHandles.has(h1) || groundHandles.has(h2))) fx.dustPuff(src.curP.clone().setY(groundAt(src.curP.x, src.curP.z) + 0.1), 3, 0xb89a72, 0.5, 1.0);
}
let TEST_SILENT = false;

function onSettled() {
  if (mode !== 'flight') return;
  activeProj = null;
  hint('');
  const left = flagsLeft();
  if (left === 0) {
    const bonus = remainingStones() * 1000;
    outcome = { win: true, blockScore: score, bonus, total: score + bonus };
    outcome.stars = 1 + (outcome.total >= stage.stars[1] ? 1 : 0) + (outcome.total >= stage.stars[2] ? 1 : 0);
    saveResult(stageIndex, outcome);
    mode = 'result';
    camState.mode = 'aim';
    if (!TEST_SILENT) setTimeout(() => showResult(), 700);
  } else if (remainingStones() === 0) {
    outcome = { win: false, blockScore: score, bonus: 0, total: score, stars: 0, flagsLeft: left };
    mode = 'result';
    camState.mode = 'aim';
    if (!TEST_SILENT) setTimeout(() => showResult(), 700);
  } else {
    mode = 'aim';
    camState.mode = 'aim';
    if (stones[selected] <= 0) selected = STONE_TYPES.find(t => stones[t] > 0);
    armState.mode = 'reload'; armState.reloadT = 0;
    setBucketStone(selected);
    bucketStone.visible = false;
  }
  updateHUD();
}

// ───────────────────────── 슬로모션 / 흔들림 ─────────────────────────
let timeScale = 1, slowT = 0, trauma = 0, shakeTime = 0;
function triggerSlowmo() { if (!TEST_SILENT) slowT = SLOWMO_TIME; }
function addTrauma(a) { trauma = Math.min(1, trauma + a); }

// ───────────────────────── 카메라 ─────────────────────────
const camState = { mode: 'aim', yaw: 0, pitch: 0.17, zoom: 0, followTarget: null, watchPoint: V(), launchDir: V(0, 0, -1), lastYaw: 0, look: V(0, 2.4, -8), pos: V(0, 5.5, 10), titleT: 0 };
const AIM_PIVOT = V(0, 1.4, -10), AIM_DIST = 23, ZOOM_DIST = 10;

function aimCameraTarget(outPos, outLook) {
  const focus = V(...stage.focus);
  const pivot = AIM_PIVOT.clone().lerp(focus, camState.zoom);
  const dist = THREE.MathUtils.lerp(AIM_DIST, ZOOM_DIST, camState.zoom);
  const cp = Math.cos(camState.pitch);
  outPos.set(pivot.x + Math.sin(camState.yaw) * cp * dist, pivot.y + Math.sin(camState.pitch) * dist, pivot.z + Math.cos(camState.yaw) * cp * dist);
  outLook.copy(pivot);
}

function actionCentroid() {
  const c = V(); let w = 0;
  for (const e of entities) {
    if (e.fixed || e.rb.isSleeping()) continue;
    const l = e.rb.linvel(); const sp = Math.hypot(l.x, l.y, l.z);
    if (sp < 0.4) continue;
    const k = Math.min(sp, 6) * (e.mass || 0.5);
    c.addScaledVector(e.curP, k); w += k;
  }
  return w > 0 ? c.divideScalar(w) : null;
}

const _tp = V(), _tl = V();
function updateCamera(dt) {
  const m = camState.mode;
  let kPos = 3, kLook = 4;
  if (mode === 'menu') {
    camState.titleT += dt;
    const f = V(...stage.focus);
    const a = Math.sin(camState.titleT * 0.08) * 0.6;
    _tp.set(f.x + Math.sin(a) * 22, f.y + 6, f.z + Math.cos(a) * 22);
    _tl.copy(f);
    kPos = 1.5; kLook = 1.5;
  } else if (m === 'follow' && camState.followTarget && !camState.followTarget.removed) {
    const e = camState.followTarget;
    const d = camState.launchDir;
    const side = V(-d.z, 0, d.x);
    _tp.copy(e.curP).addScaledVector(d, -7.5).addScaledVector(side, 2.6); _tp.y += 2.6;
    _tl.copy(e.curP).addScaledVector(d, 4);
    kPos = 4.5; kLook = 8;
  } else if (m === 'watch' || (m === 'follow')) {
    const c = actionCentroid();
    if (c) camState.watchPoint.lerp(c, 1 - Math.exp(-1.2 * dt));
    const d = camState.launchDir;
    const side = V(-d.z, 0, d.x);
    _tl.copy(camState.watchPoint);
    // 붕괴를 내려다보는 높은 3/4 시점 (협곡 안으로 파고들지 않게 지면 위 6m 이상 유지)
    _tp.copy(camState.watchPoint).addScaledVector(d, -14).addScaledVector(side, 7);
    _tp.y = Math.max(_tl.y + 6, 6);
    if (stage.terrain === 'canyon') _tp.z = Math.max(_tp.z, CANYON.near + 4);
    kPos = 1.6; kLook = 2.5;
  } else {
    aimCameraTarget(_tp, _tl);
    kPos = 3; kLook = 3.5;
  }
  camState.pos.x = damp(camState.pos.x, _tp.x, kPos, dt);
  camState.pos.y = damp(camState.pos.y, _tp.y, kPos, dt);
  camState.pos.z = damp(camState.pos.z, _tp.z, kPos, dt);
  camState.look.x = damp(camState.look.x, _tl.x, kLook, dt);
  camState.look.y = damp(camState.look.y, _tl.y, kLook, dt);
  camState.look.z = damp(camState.look.z, _tl.z, kLook, dt);
  camera.position.copy(camState.pos);
  camera.lookAt(camState.look);
  // 화면 흔들림 (트라우마²)
  if (trauma > 0) {
    shakeTime += dt;
    const s = trauma * trauma;
    camera.rotation.z += Math.sin(shakeTime * 47) * 0.02 * s;
    camera.position.x += (Math.sin(shakeTime * 61) + Math.sin(shakeTime * 23)) * 0.18 * s;
    camera.position.y += (Math.sin(shakeTime * 53 + 1) + Math.sin(shakeTime * 31)) * 0.15 * s;
    camera.updateMatrixWorld();
    trauma = Math.max(0, trauma - dt * 2.2);
  }
}

// ───────────────────────── 렌더링 동기화 ─────────────────────────
function syncMeshes(alpha) {
  for (const e of entities) {
    if (!e.mesh) continue;
    if (e.fixed) { e.mesh.position.copy(e.curP); e.mesh.quaternion.copy(e.curQ); continue; }
    e.mesh.position.lerpVectors(e.prevP, e.curP, alpha);
    e.mesh.quaternion.slerpQuaternions(e.prevQ, e.curQ, alpha);
  }
}

let clothT = 0;
function updateFlags(dt) {
  clothT += dt;
  for (const f of flags) {
    const cloth = f.group.userData.cloth;
    const pos = cloth.geometry.attributes.position, base = cloth.userData.base;
    const amp = f.fallen ? 0.02 : 0.08;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3];
      pos.setZ(i, Math.sin(x * 6 - clothT * 5 + f.index) * amp * x);
      pos.setY(i, base[i * 3 + 1] - (f.fallen ? x * 0.25 : 0));
    }
    pos.needsUpdate = true;
  }
}

function updateCatapult(dt) {
  const st = armState;
  if (st.mode === 'ready') {
    const target = ARM_REST + (aim.dragging ? ARM_PULL * aim.power : 0);
    st.theta = damp(st.theta, target, 18, dt);
    catapult.rotation.y = damp(catapult.rotation.y, aim.dragging ? -aim.yaw : catapult.rotation.y, 12, dt);
  } else if (st.mode === 'fire') {
    // 스프링으로 앞으로 튕긴 뒤 멈춤대에 부딪혀 되튐
    const k = 260, c = 7;
    const sub = 4;
    for (let i = 0; i < sub; i++) {
      const h = dt / sub;
      st.omega += (-k * (st.theta - 0) - c * st.omega) * h;
      st.theta += st.omega * h;
      const stop = THREE.MathUtils.degToRad(-14);
      if (st.theta < stop) { st.theta = stop; st.omega = -st.omega * 0.35; }
    }
  } else if (st.mode === 'reload') {
    st.reloadT += dt;
    const k = Math.min(1, st.reloadT / 0.8);
    const e = k * k * (3 - 2 * k);
    st.theta = THREE.MathUtils.lerp(st.theta, ARM_REST, e * 0.25 + 0.02);
    catapult.rotation.y = damp(catapult.rotation.y, 0, 3, dt);
    if (k >= 1) { st.mode = 'ready'; st.theta = ARM_REST; bucketStone.visible = true; SFX.ratchet(0.2); }
  }
  // 몸체 반동
  st.kickV += (-60 * st.kick - 6 * st.kickV) * dt;
  st.kick += st.kickV * dt;
  catBody.rotation.x = st.kick * 0.05;
  catBody.position.y = Math.max(0, st.kick * 0.04);
  arm.rotation.x = st.theta;
  // 장력 표현: 끈 색과 굵기, 떨림
  const tension = aim.dragging ? aim.power : st.mode === 'ready' ? 0.15 : 0;
  const tcol = new THREE.Color('#e8d2a8').lerp(new THREE.Color('#ff4a2a'), tension);
  tensionCord.material.color.copy(tcol);
  tensionCord.material.emissive.setRGB(tension * 0.5, tension * 0.12, 0);
  torsionL.material.color.copy(new THREE.Color('#d9c39a').lerp(new THREE.Color('#ff7040'), tension * 0.8));
  const tw = 1 + tension * 0.12;
  torsionL.scale.set(1, tw, tw); torsionR.scale.set(1, tw, tw);
  const a = arm.localToWorld(V(0, 1.6, 0.1));
  const b = catBody.localToWorld(V(0, 0.95, 1.85));
  const jitter = tension > 0.5 ? (Math.sin(performance.now() * 0.09) * 0.012 * tension) : 0;
  a.x += jitter;
  const la = catBody.worldToLocal(a.clone()), lb = catBody.worldToLocal(b.clone());
  if (st.mode === 'fire' || st.mode === 'reload' && st.reloadT < 0.4) tensionCord.visible = false;
  else { tensionCord.visible = true; cordBetween(tensionCord, la, lb, 0.03 + tension * 0.025 - (tension > 0 ? 0.01 : 0)); }
  // 당김 밧줄 (바구니에서 뒤쪽으로)
  if (aim.dragging && aim.power > 0.02) {
    pullRope.visible = true;
    const bp = bucketStone.getWorldPosition(V());
    const back = V(Math.sin(aim.yaw), 0, -Math.cos(aim.yaw)).multiplyScalar(-aim.power * MAX_PULL * 0.6);
    const hand = bp.clone().add(back); hand.y = Math.max(0.3, bp.y - aim.power * 1.2);
    cordBetween(pullRope, bp, hand, 0.025);
    pullRope.material.color.copy(tcol);
    pullRope.material.emissive.setRGB(tension * 0.4, tension * 0.1, 0);
  } else pullRope.visible = false;
  // 폭발 돌 심지 깜빡임
  bucketStone.traverse(o => { if (o.name === 'fuse') o.scale.setScalar(0.8 + Math.sin(performance.now() * 0.03) * 0.3); });
  if (activeProj && activeProj.mesh) activeProj.mesh.traverse(o => { if (o.name === 'fuse') o.scale.setScalar(0.8 + Math.sin(performance.now() * 0.05) * 0.5); });
  // 안내 고리
  const showRing = mode === 'aim' && st.mode === 'ready' && !aim.dragging && selected;
  grabRing.visible = !!showRing;
  if (showRing) {
    grabRing.position.copy(bucketStone.getWorldPosition(V()));
    grabRing.lookAt(camera.position);
    const s = 1 + Math.sin(performance.now() * 0.005) * 0.12;
    grabRing.scale.setScalar(s);
    grabRing.material.opacity = shotsFired === 0 ? 0.85 : 0.35;
  }
}

function updateTrajectory() {
  if (!(aim.dragging && aim.power >= MIN_POWER && mode === 'aim')) { dotMesh.count = 0; return; }
  const p0 = releasePoint(aim.yaw), v = launchVelocity(aim.power, aim.yaw);
  const h0 = p0.y;
  const T = (v.y + Math.sqrt(v.y * v.y + 2 * GRAVITY * h0)) / GRAVITY;
  const Tshow = T / 3; // 앞부분 1/3만 공개
  const m = new THREE.Matrix4();
  for (let i = 0; i < DOTS; i++) {
    const t = (i + 1) / DOTS * Tshow;
    const p = V(p0.x + v.x * t, p0.y + v.y * t - 0.5 * GRAVITY * t * t, p0.z + v.z * t);
    const s = 1 - i / DOTS * 0.6;
    m.compose(p, new THREE.Quaternion(), V(s, s, s));
    dotMesh.setMatrixAt(i, m);
  }
  dotMesh.count = DOTS;
  dotMesh.instanceMatrix.needsUpdate = true;
}

// ───────────────────────── 입력 ─────────────────────────
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
let rightDrag = null;
let audioReady = false;

function ensureAudio() { if (!audioReady) { SFX.initAudio(); audioReady = true; } }

function bucketScreen() {
  const p = bucketStone.getWorldPosition(V()).project(camera);
  return { x: (p.x + 1) / 2 * window.innerWidth, y: (1 - p.y) / 2 * window.innerHeight, behind: p.z > 1 };
}

canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => {
  ensureAudio();
  if (e.button === 2) { rightDrag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); return; }
  if (e.button !== 0) return;
  if (mode === 'flight') { useAbility(); return; }
  if (mode !== 'aim' || armState.mode !== 'ready' || !selected) return;
  ndc.set(e.clientX / window.innerWidth * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const hit = raycaster.intersectObject(catapult, true).length > 0;
  const bs = bucketScreen();
  const near = !bs.behind && Math.hypot(bs.x - e.clientX, bs.y - e.clientY) < Math.max(90, window.innerHeight * 0.1);
  if (hit || near) {
    aim.dragging = true; aim.startX = e.clientX; aim.startY = e.clientY; aim.power = 0; aim.yaw = 0; aim.lastTick = 0;
    canvas.setPointerCapture(e.pointerId);
    SFX.creakStart();
    hint('');
    if (camState.zoom > 0.25) camState.zoom = 0;
  } else {
    if (camState.zoom > 0.25) { camState.zoom = 0; hint('투석기가 보이도록 시점을 되돌렸어요. 팔(바구니)을 잡고 끌어 보세요.', 2500); }
    else hint('투석기 팔 끝의 바구니를 잡고 뒤로 끌어 당기세요.', 2200);
  }
});
canvas.addEventListener('pointermove', e => {
  if (rightDrag) {
    const dx = e.clientX - rightDrag.x, dy = e.clientY - rightDrag.y;
    rightDrag.x = e.clientX; rightDrag.y = e.clientY;
    camState.yaw = clamp(camState.yaw - dx * 0.005, -0.75, 0.75);
    camState.pitch = clamp(camState.pitch + dy * 0.004, 0.04, 0.85);
    return;
  }
  if (!aim.dragging) return;
  updateAimFromPointer(e.clientX, e.clientY);
});
function updateAimFromPointer(cx, cy) {
  // 화면 드래그를 카메라 기준 수평면 벡터로 바꾼 뒤 투석기 기준 당김으로 해석
  const pxPerM = window.innerHeight * PULL_SCREEN / MAX_PULL;
  const dx = (cx - aim.startX) / pxPerM, dy = (cy - aim.startY) / pxPerM;
  const fwd = V(); camera.getWorldDirection(fwd); fwd.y = 0; fwd.normalize();
  const right = V(-fwd.z, 0, fwd.x);
  const pull = V().addScaledVector(right, dx).addScaledVector(fwd, -dy); // 아래로 끌기 = 카메라 쪽 = 뒤로
  const dir = pull.clone().multiplyScalar(-1); // 발사 방향은 당긴 반대
  const len = pull.length();
  let yaw = Math.atan2(dir.x, -dir.z);
  let power = clamp(len / MAX_PULL, 0, 1);
  if (Math.abs(yaw) > Math.PI / 2) { power = 0; yaw = 0; }
  yaw = clamp(yaw, -MAX_YAW, MAX_YAW);
  const prev = aim.power;
  aim.power = power; aim.yaw = yaw;
  const tick = Math.floor(power * 10);
  if (tick !== aim.lastTick) { if (tick > aim.lastTick) SFX.ratchet(power); aim.lastTick = tick; }
  SFX.creakUpdate(power, Math.abs(power - prev) * 30);
  showAimInfo(cx, cy);
}
function endDrag(e) {
  if (rightDrag && (!e || e.button === 2 || e.type === 'pointercancel')) { rightDrag = null; }
  if (!aim.dragging) return;
  if (e && e.button === 2) return;
  aim.dragging = false;
  SFX.creakStop();
  aimInfoEl.style.display = 'none';
  if (aim.power >= MIN_POWER) fire(aim.power, aim.yaw, selected);
  else hint('조금 더 길게 끌어 당겨야 발사돼요.', 1500);
}
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  if (mode === 'menu') return;
  camState.zoom = clamp(camState.zoom - Math.sign(e.deltaY) * 0.12, 0, 1);
}, { passive: false });

window.addEventListener('keydown', e => {
  if (e.repeat) return;
  ensureAudio();
  const k = e.key.toLowerCase();
  if (k === 'm') { toggleMute(); return; }
  if (mode === 'menu') return;
  if (k === 'escape') { goSelect(); return; }
  if (k === 'r') { SFX.uiClick(); restartStage(); return; }
  if (mode === 'result') return;
  if (['1', '2', '3'].includes(k)) { selectStone(STONE_TYPES[+k - 1]); return; }
  if (k === ' ') {
    e.preventDefault();
    if (mode === 'flight' && camState.mode !== 'aim') { camState.mode = 'aim'; hint('따라가기를 건너뛰었어요. 모두 멈추면 판정합니다.', 1800); }
  }
});

function selectStone(t) {
  if (mode !== 'aim' || aim.dragging) return;
  if (!t || stones[t] <= 0) { hint('그 돌은 남아 있지 않아요.', 1200); return; }
  if (selected === t) return;
  selected = t;
  SFX.uiClick();
  if (armState.mode === 'ready') setBucketStone(t);
  updateHUD();
}

// ───────────────────────── UI ─────────────────────────
const $ = id => document.getElementById(id);
const aimInfoEl = $('aimInfo'), toastEl = $('toast'), hintEl = $('hint');
const SAVE_KEY = 'sunset-siege-v1';
function loadSave() {
  try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || { best: {}, unlocked: 1 }; } catch (e) { return { best: {}, unlocked: 1 }; }
}
let save = loadSave();
function saveResult(i, out) {
  if (!out.win) return;
  const id = STAGES[i].id;
  const prev = save.best[id] || { stars: 0, score: 0 };
  save.best[id] = { stars: Math.max(prev.stars, out.stars), score: Math.max(prev.score, out.total) };
  save.unlocked = Math.max(save.unlocked, Math.min(STAGES.length, i + 2));
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* 저장 불가 환경 */ }
}

const ICON = {
  normal: `<svg viewBox="0 0 48 48"><circle cx="24" cy="25" r="16" fill="#8b8590" stroke="#2b2430" stroke-width="2.5"/><path d="M16 20l6 3-2 6M28 14l2 7 6 2" stroke="#4a4450" stroke-width="2" fill="none"/></svg>`,
  explosive: `<svg viewBox="0 0 48 48"><circle cx="22" cy="27" r="15" fill="#2b2428" stroke="#ff7a2a" stroke-width="2.5"/><path d="M7 27h30M22 12v30" stroke="#ff7a2a" stroke-width="2.5"/><path d="M32 15l5-6" stroke="#c9b48a" stroke-width="3"/><path d="M39 4l1.5 3.5L44 8l-3.5 1.5L39 13l-1.5-3.5L34 8l3.5-1.5z" fill="#ffd34e"/></svg>`,
  split: `<svg viewBox="0 0 48 48"><circle cx="24" cy="14" r="9" fill="#a7b4c6" stroke="#2b2430" stroke-width="2.5"/><circle cx="13" cy="32" r="9" fill="#a7b4c6" stroke="#2b2430" stroke-width="2.5"/><circle cx="35" cy="32" r="9" fill="#a7b4c6" stroke="#2b2430" stroke-width="2.5"/></svg>`,
};
const FLAG_ICON = (down) => `<svg viewBox="0 0 26 30" class="${down ? 'down' : ''}"><rect x="3" y="2" width="2.5" height="27" fill="#d8cfc0"/><path d="M5.5 3h17l-4 6 4 6h-17z" fill="${down ? '#7a7480' : '#c22a4a'}" stroke="#f2c14e" stroke-width="1.2"/>${down ? '<path d="M2 26L24 4" stroke="#fff" stroke-width="2.4"/>' : ''}</svg>`;

function updateHUD() {
  if (!stage) return;
  $('stageName').innerHTML = `${stage.id} · ${stage.name}<small>${stage.desc}</small>`;
  $('score').innerHTML = `${score.toLocaleString('ko-KR')}<small>점수</small>`;
  const fl = $('flags');
  fl.innerHTML = `<span>남은 깃발 ${flagsLeft()}</span>` + flags.map(f => FLAG_ICON(f.fallen)).join('');
  const bar = $('stonebar');
  bar.innerHTML = '';
  STONE_TYPES.forEach((t, i) => {
    if (stage.stones[t] <= 0) return;
    const d = document.createElement('div');
    d.className = 'slot' + (selected === t && stones[t] > 0 ? ' sel' : '') + (stones[t] <= 0 ? ' empty' : '');
    d.innerHTML = `<span class="key">${i + 1}</span><span class="cnt">×${stones[t]}</span>${ICON[t]}<div class="nm">${STONE[t].name}</div><div class="ab">${STONE[t].ability}</div>`;
    d.addEventListener('click', () => { ensureAudio(); selectStone(t); });
    bar.appendChild(d);
  });
}

function showAimInfo(cx, cy) {
  aimInfoEl.style.display = 'block';
  aimInfoEl.style.left = (cx + 22) + 'px';
  aimInfoEl.style.top = (cy - 10) + 'px';
  const deg = THREE.MathUtils.radToDeg(aim.yaw);
  const dir = Math.abs(deg) < 0.5 ? '정면' : (deg > 0 ? `오른쪽 ${deg.toFixed(0)}°` : `왼쪽 ${(-deg).toFixed(0)}°`);
  const weak = aim.power < MIN_POWER ? ' (약함)' : '';
  aimInfoEl.innerHTML = `힘 ${(aim.power * 100).toFixed(0)}% · ${(aim.power * MAX_PULL).toFixed(1)}m${weak}<br>방향 ${dir}<div class="bar"><i style="width:${aim.power * 100}%"></i></div>`;
}

let toastTimer = 0, hintTimer = 0;
function toast(msg) {
  if (TEST_SILENT) return;
  toastEl.textContent = msg; toastEl.style.opacity = 1;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { toastEl.style.opacity = 0; }, 1600);
}
function hint(msg, ms = 0) {
  clearTimeout(hintTimer);
  if (!msg) { hintEl.style.opacity = 0; return; }
  hintEl.textContent = msg; hintEl.style.opacity = 1;
  if (ms) hintTimer = setTimeout(() => { hintEl.style.opacity = 0; }, ms);
}

const pops = [];
// 짧은 시간에 가까이서 부서진 블록 점수는 하나의 팝업으로 합친다
function addScorePop(pos, pts) {
  if (TEST_SILENT) return;
  const now = performance.now();
  for (let i = pops.length - 1; i >= 0; i--) {
    const o = pops[i];
    if (o.sum != null && now - o.born < 450 && o.p.distanceTo(pos) < 3.5) {
      o.sum += pts; o.el.textContent = `+${o.sum}`; o.t = Math.min(o.t, 0.15);
      o.el.style.fontSize = Math.min(34, 18 + o.sum / 120) + 'px';
      return;
    }
  }
  popScore(pos, `+${pts}`);
  pops[pops.length - 1].sum = pts;
}
function updateScoreHUD() {
  const el = $('score');
  el.innerHTML = `${score.toLocaleString('ko-KR')}<small>점수</small>`;
  el.animate([{ transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 220 });
}
function popScore(pos, text, big) {
  if (TEST_SILENT) return;
  if (pops.length > 30) { const o = pops.shift(); o.el.remove(); }
  const el = document.createElement('div');
  el.className = 'pop'; el.textContent = text;
  if (big) { el.style.fontSize = '26px'; el.style.color = '#ffd34e'; }
  document.body.appendChild(el);
  pops.push({ el, p: pos.clone(), t: 0, born: performance.now() });
}
function updatePops(dt) {
  for (let i = pops.length - 1; i >= 0; i--) {
    const o = pops[i];
    o.t += dt;
    if (o.t > 1.1) { o.el.remove(); pops.splice(i, 1); continue; }
    const p = o.p.clone(); p.y += 0.6 + o.t * 1.2;
    p.project(camera);
    if (p.z > 1) { o.el.style.display = 'none'; continue; }
    o.el.style.display = 'block';
    // HUD(위 점수판, 아래 돌 칸)와 겹치지 않게 화면 가운데 띠 안으로
    o.el.style.left = clamp((p.x + 1) / 2 * window.innerWidth, 80, window.innerWidth - 80) + 'px';
    o.el.style.top = clamp((1 - p.y) / 2 * window.innerHeight, 120, window.innerHeight - 150) + 'px';
    o.el.style.opacity = String(Math.min(1, (1.1 - o.t) * 3));
  }
}
function clearPops() { for (const o of pops) o.el.remove(); pops.length = 0; }

function showScreen(id) {
  for (const s of ['title', 'select', 'result']) $(s).classList.toggle('on', s === id);
  $('hud').classList.toggle('on', id === null || id === 'result');
}

function buildCards() {
  const wrap = $('cards');
  wrap.innerHTML = '';
  STAGES.forEach((s, i) => {
    const locked = i + 1 > save.unlocked;
    const best = save.best[s.id];
    const stars = best ? best.stars : 0;
    const d = document.createElement('div');
    d.className = 'card' + (locked ? ' locked' : '');
    const ammo = STONE_TYPES.filter(t => s.stones[t] > 0).map(t => `<span style="display:inline-flex;align-items:center;gap:2px"><span style="width:22px;height:22px;display:inline-block">${ICON[t]}</span>×${s.stones[t]}</span>`).join('');
    d.innerHTML = `${locked ? '<span class="lock">🔒 잠김</span>' : ''}<div class="num">스테이지 ${s.id}</div><h3>${s.name}</h3><p>${s.desc}</p>
      <div class="ammo">${ammo}</div>
      <div class="stars">${[0, 1, 2].map(k => `<span class="${k < stars ? 'star-on' : 'star-off'}">★</span>`).join('')}</div>
      <div class="best">${best ? `최고 ${best.score.toLocaleString('ko-KR')}점` : (locked ? '앞 스테이지를 깨면 열려요' : '아직 기록 없음')}</div>`;
    if (!locked) d.addEventListener('click', () => { SFX.uiClick(); startStage(i); });
    wrap.appendChild(d);
  });
}

function goTitle() { mode = 'menu'; showScreen('title'); }
function goSelect() {
  mode = 'menu';
  aim.dragging = false; SFX.creakStop(); aimInfoEl.style.display = 'none';
  buildCards();
  showScreen('select');
  hint('');
}
function startStage(i) {
  loadStage(i);
  mode = 'aim';
  showScreen(null);
  // 카메라를 바로 조준 시점 근처로
  aimCameraTarget(_tp, _tl);
  camState.pos.copy(_tp).add(V(0, 3, 6)); camState.look.copy(_tl);
  if (i === 0) hint('투석기 팔 끝의 바구니를 잡고 아래(뒤)로 끌었다 놓으세요.', 6000);
  else hint(stage.desc, 4500);
}
function restartStage() { startStage(stageIndex); }

function hideResult() { $('result').classList.remove('on'); }
function showResult() {
  if (!outcome) return;
  const o = outcome;
  $('resTitle').textContent = o.win ? '요새 함락!' : '공성 실패';
  $('resTitle').style.color = o.win ? '#ffd34e' : '#ff9a8a';
  $('resSub').textContent = o.win ? `${stage.id} · ${stage.name}` : `돌을 모두 썼지만 깃발 ${o.flagsLeft}개가 아직 서 있어요.`;
  const stars = $('resStars').children;
  for (let k = 0; k < 3; k++) {
    stars[k].className = k < o.stars ? 'star-on' : 'star-off';
    stars[k].classList.remove('show');
    setTimeout(() => { stars[k].classList.add('show'); if (k < o.stars) SFX.starSound(k); }, 250 + k * 280);
  }
  $('resTable').innerHTML = `<tr><td>블록 파괴</td><td>${o.blockScore.toLocaleString('ko-KR')}</td></tr>
    <tr><td>남은 돌 보너스 (${o.win ? remainingStones() : 0}개 × 1,000)</td><td>${o.bonus.toLocaleString('ko-KR')}</td></tr>
    <tr class="total"><td>합계</td><td>${o.total.toLocaleString('ko-KR')}</td></tr>`;
  $('resCrit').textContent = `★ 모든 깃발 떨어뜨리기 · ★★ ${stage.stars[1].toLocaleString('ko-KR')}점 · ★★★ ${stage.stars[2].toLocaleString('ko-KR')}점`;
  const hasNext = stageIndex + 1 < STAGES.length;
  $('btnNext').style.display = o.win && hasNext ? '' : 'none';
  showScreen('result');
  if (o.win) SFX.winFanfare(); else SFX.loseSound();
}

function toggleMute() {
  SFX.setMuted(!SFX.isMuted());
  $('btnMute').textContent = SFX.isMuted() ? '소리 끔' : '소리 켬';
}

$('btnStart').addEventListener('click', () => { ensureAudio(); SFX.uiClick(); goSelect(); });
$('btnBackTitle').addEventListener('click', () => { SFX.uiClick(); goTitle(); });
$('btnRetry').addEventListener('click', () => { SFX.uiClick(); restartStage(); });
$('btnNext').addEventListener('click', () => { SFX.uiClick(); startStage(Math.min(STAGES.length - 1, stageIndex + 1)); });
$('btnSelect').addEventListener('click', () => { SFX.uiClick(); goSelect(); });
$('btnMenu').addEventListener('click', () => { SFX.uiClick(); goSelect(); });
$('btnMute').addEventListener('click', () => { ensureAudio(); toggleMute(); });

function panOf(p) {
  const s = p.clone().project(camera);
  return clamp(s.x, -1, 1) * 0.8;
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  fx.setPixelScale(window.innerHeight);
});
fx.setPixelScale(window.innerHeight);

// ───────────────────────── 메인 루프 ─────────────────────────
let acc = 0, lastT = performance.now(), fpsAvg = 60, paused = false;
function frame(now) {
  let dt = (now - lastT) / 1000; lastT = now;
  frameMaxMs = Math.max(frameMaxMs * 0.99, dt * 1000);
  dt = Math.min(dt, 0.1);
  fpsAvg = fpsAvg * 0.95 + (1 / Math.max(dt, 1e-4)) * 0.05;
  // 슬로모션 (실시간 기준 0.3초)
  if (slowT > 0) { slowT -= dt; timeScale = SLOWMO_SCALE; }
  else timeScale = damp(timeScale, 1, 10, dt);
  if (world && mode !== 'menu' && !paused) {
    acc += dt * timeScale;
    let n = 0;
    while (acc >= DT && n < 5) { physicsStep(); acc -= DT; n++; }
    if (n === 5) acc = 0;
    lastSteps = n;
  }
  const alpha = clamp(acc / DT, 0, 1);
  syncMeshes(alpha);
  updateCatapult(dt);
  updateTrajectory();
  updateFlags(dt);
  fx.update(dt * (slowT > 0 ? 0.4 : 1));
  if (stage) updateCamera(dt);
  updatePops(dt);
  renderer.render(scene, camera);
}

// ───────────────────────── 시작 ─────────────────────────
async function boot() {
  try {
    // rapier3d-compat 0.19.3의 내장 초기화가 라이브러리 내부에서 남기는 사용 중단 경고 한 줄만 걸러낸다
    const warn = console.warn;
    console.warn = (...a) => { if (!(typeof a[0] === 'string' && a[0].startsWith('using deprecated parameters for the initialization'))) warn(...a); };
    try { await RAPIER.init(); } finally { console.warn = warn; }
  } catch (err) {
    $('err').textContent = '물리 엔진을 불러오지 못했어요. 인터넷 연결(CDN)을 확인해 주세요. ' + err;
    throw err;
  }
  loadStage(0);
  mode = 'menu';
  fx.warmup();
  renderer.compile(scene, camera);
  renderer.render(scene, camera);
  fx.clear();
  $('loading').classList.remove('on');
  showScreen('title');
  renderer.setAnimationLoop(frame);
}
boot();

// ───────────────────────── 테스트용 훅 ─────────────────────────
window.__siege = {
  get ready() { return !!world; },
  state() {
    return {
      mode, stage: stageIndex, score, flagsLeft: flagsLeft(), flags: flags.length, stones: { ...stones }, selected, outcome,
      bodies: entities.length, dynamicAwake: entities.filter(e => !e.fixed && !e.rb.isSleeping()).length, simTime, shotTime,
      fps: fpsAvg, physMs, physMax: physMaxMs, frameMax: frameMaxMs, camMode: camState.mode, armMode: armState.mode, aim: { ...aim }, shotsFired,
      resultVisible: $('result').classList.contains('on'), drawCalls: renderer.info.render.calls,
    };
  },
  start(i) { startStage(i); },
  fire(power, yawDeg, type, abilityAt = null) { if (type) selected = type; return fire(power, THREE.MathUtils.degToRad(yawDeg), selected, abilityAt); },
  ability() { return useAbility(); },
  simulate(sec) { const n = Math.round(sec / DT); for (let i = 0; i < n; i++) { physicsStep(); if (mode !== 'flight' && !pendingLaunch && shotTime > 0 && i > 5) {} } return this.state(); },
  runUntilSettled(maxSec = 20) { const n = Math.round(maxSec / DT); for (let i = 0; i < n && (mode === 'flight' || pendingLaunch); i++) physicsStep(); return this.state(); },
  silent(v) { TEST_SILENT = v; },
  // 성능 점검: 조각 n개를 위에서 떨어뜨려 전부 깨어 있는 최악 상황 만들기
  rain(n = 150) {
    for (let i = 0; i < n; i++) {
      const m = ['wood', 'stone'][i % 2];
      const size = [0.3 + rand() * 0.5, 0.2 + rand() * 0.3, 0.3 + rand() * 0.5];
      const p = V((rand() - 0.5) * 11, 4 + rand() * 6, -24 - rand() * 6);
      spawnFragment(m, size, p, new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * 3, rand() * 3, rand() * 3)), V((rand() - 0.5) * 2, -2, (rand() - 0.5) * 2), V());
    }
    mode = 'flight'; shotTime = 0;
    return entities.length;
  },
  forceAim() { hideResult(); mode = 'aim'; armState.mode = 'ready'; showScreen(null); },
  pause(v) { paused = v; },
  blocks() { return entities.filter(e => e.kind === 'block').map(e => ({ m: e.mat, p: e.curP.toArray().map(v => +v.toFixed(3)), fixed: !!e.fixed })); },
  bucketScreen() { return bucketScreen(); },
  awake() { return entities.filter(e => !e.fixed && !e.rb.isSleeping() && e.still < STILL_TIME).map(e => { const l = e.rb.linvel(), a = e.rb.angvel(); return `${e.kind}:${e.mat || e.type} y=${e.curP.y.toFixed(2)} v=${Math.hypot(l.x, l.y, l.z).toFixed(3)} w=${Math.hypot(a.x, a.y, a.z).toFixed(3)}`; }); },
  stress(n = 150) {
    // 성능 점검: 블록 n개 탑 숲
    loadStage(0);
    for (const e of entities.slice()) { if (e.mesh) scene.remove(e.mesh); removeEntity(e); }
    flags = [];
    const mats = ['wood', 'stone', 'glass'];
    let k = 0;
    for (let gx = -3; gx <= 3 && k < n; gx++) for (let gz = 0; gz < 4 && k < n; gz++) {
      let y = 0;
      for (let lv = 0; lv < 6 && k < n; lv++, k++) {
        const m = mats[(gx + gz + lv + 9) % 3];
        y = (() => { const def = { m, s: [0.9, 0.5, 0.9], p: [gx * 1.6, y + 0.254, -24 - gz * 1.6] }; spawnBlock(def); return y + 0.504; })();
      }
    }
    stones = { normal: 9, explosive: 9, split: 9 };
    mode = 'aim'; showScreen(null);
    return entities.length;
  },
};
