// 결 버즈 2 — 20초 제품 광고 장면 (three.js r170)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const DURATION = 20;
const params = new URLSearchParams(location.search);
const FIXED_T = params.has('t') ? parseFloat(params.get('t')) : null; // 디버그용 정지 프레임 (?t=12.5)

/* ------------------------------------------------------------------ 유틸 */
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const cubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const ease = (a, b, x) => cubic(clamp01((x - a) / (b - a)));
const easeOut = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return 1 - Math.pow(1 - t, 3); };

function rng(seed) { // mulberry32 — 매 실행 동일한 결과
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ 렌더러 */
const stage = document.getElementById('stage');
const canvas = document.getElementById('gl');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  document.getElementById('fallback').hidden = false;
  throw e;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.localClippingEnabled = true;

const BG = new THREE.Color(0x050506);
const scene = new THREE.Scene();
scene.background = BG;
scene.fog = new THREE.Fog(BG, 3.2, 9);

const camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.01, 60);

/* ------------------------------------------------------------------ 스튜디오 환경광 (소프트박스 반사) */
function buildEnvironment() {
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x000000);
  const panel = (w, h, color, k, pos) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide })
    );
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  panel(5.0, 0.7, 0xffffff, 5.0, [0, 5, 0.6]);      // 천장 롱 스트립
  panel(0.45, 5.0, 0xffe7c8, 7.0, [-4.2, 1.2, 1.2]); // 좌측 웜 스트립
  panel(0.35, 5.0, 0xdbe6ff, 5.0, [4.0, 1.0, -1.2]); // 우측 쿨 스트립
  panel(7.0, 1.4, 0xffffff, 1.0, [0, 1.2, -5]);     // 후면 디퓨저
  panel(2.2, 2.2, 0xfff3e2, 2.2, [2.6, 2.4, 3.6]);  // 정면 키 소프트박스
  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromScene(env, 0.035);
  pmrem.dispose();
  return rt.texture;
}
scene.environment = buildEnvironment();
scene.environmentIntensity = 0.7;

/* ------------------------------------------------------------------ 절차적 텍스처 */
function grainTexture(seed, size = 1024, base = 205, spread = 70, count = 1400) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = `rgb(${base},${base},${base})`;
  g.fillRect(0, 0, size, size);
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const v = Math.round(base + (r() - 0.5) * spread);
    g.globalAlpha = 0.25 + r() * 0.45;
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.fillRect(0, r() * size, size, 0.4 + r() * 1.6);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t; // 데이터 텍스처(거칠기)이므로 색공간 변환 없음
}

function radialTexture(stops) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(256, 256, 0, 256, 256, 256);
  stops.forEach(([o, col]) => grd.addColorStop(o, col));
  g.fillStyle = grd;
  g.fillRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ------------------------------------------------------------------ 재질 */
const M = {
  body: new THREE.MeshPhysicalMaterial({
    color: 0xeeeae3, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.05,
    sheen: 0.25, sheenColor: new THREE.Color(0xffffff), sheenRoughness: 0.5,
  }),
  cap: new THREE.MeshPhysicalMaterial({
    color: 0xd9c4a1, metalness: 1, roughness: 0.62, roughnessMap: grainTexture(7, 512, 160, 110, 900),
  }),
  gold: new THREE.MeshPhysicalMaterial({ color: 0xc9a165, metalness: 1, roughness: 0.16 }),
  tip: new THREE.MeshPhysicalMaterial({
    color: 0xc6c1b8, roughness: 0.78, sheen: 0.6, sheenColor: new THREE.Color(0xfff6ea), sheenRoughness: 0.8,
    side: THREE.DoubleSide,
  }),
  mesh: new THREE.MeshStandardMaterial({ color: 0x141414, metalness: 0.4, roughness: 0.55 }),
};

/* ------------------------------------------------------------------ 이어폰 */
function makeBud() {
  const bud = new THREE.Group();

  const head = new THREE.Group();
  const HR = 0.08, HS = [0.78, 0.87, 1.2]; // 납작한 달걀형 헤드
  head.scale.set(...HS);
  head.rotation.x = -0.12;
  bud.add(head);

  const shell = new THREE.Mesh(new THREE.SphereGeometry(HR, 128, 80), M.body);
  head.add(shell);

  // 바깥면 터치 캡 — 동심원 '결' 헤어라인 메탈
  const capTheta = 0.58;
  const capGeo = new THREE.SphereGeometry(HR * 1.008, 128, 20, 0, Math.PI * 2, 0, capTheta);
  capGeo.rotateZ(-Math.PI / 2);
  head.add(new THREE.Mesh(capGeo, M.cap));

  const ring = new THREE.Mesh(new THREE.TorusGeometry(HR * Math.sin(capTheta), 0.0026, 12, 160), M.gold);
  ring.rotation.y = Math.PI / 2;
  ring.position.x = HR * Math.cos(capTheta) + 0.0008;
  head.add(ring);

  // 노즐 + 실리콘 이어팁 (안쪽·뒤쪽 방향)
  const dir = new THREE.Vector3(-1, 0.06, -0.42).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);

  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.04, 0.05, 64), M.body);
  nozzle.quaternion.copy(q);
  nozzle.position.copy(dir).multiplyScalar(0.07);
  bud.add(nozzle);

  const profCurve = new THREE.SplineCurve([
    [0.016, 0.0], [0.034, 0.002], [0.048, 0.01], [0.054, 0.024],
    [0.05, 0.038], [0.038, 0.05], [0.024, 0.056], [0.0145, 0.0555],
  ].map(([x, y]) => new THREE.Vector2(x, y)));
  const tip = new THREE.Mesh(new THREE.LatheGeometry(profCurve.getPoints(48), 128), M.tip);
  tip.quaternion.copy(q);
  tip.position.copy(dir).multiplyScalar(0.087);
  bud.add(tip);

  const bore = new THREE.Mesh(new THREE.CircleGeometry(0.0148, 32), M.mesh);
  bore.quaternion.copy(q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)));
  bore.position.copy(dir).multiplyScalar(0.087 + 0.05);
  bud.add(bore);

  // 스템
  const stem = new THREE.Group();
  stem.position.set(0.012, -0.045, 0.014);
  stem.rotation.set(-0.06, 0, 0.1);
  bud.add(stem);

  const stemLen = 0.16;
  const capsule = new THREE.Mesh(new THREE.CapsuleGeometry(0.0245, stemLen, 16, 64), M.body);
  capsule.position.y = -0.105;
  stem.add(capsule);

  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.0251, 0.0251, 0.006, 64, 1, true), M.gold);
  band.position.y = -0.105 - stemLen / 2 + 0.014;
  stem.add(band);

  const mic = new THREE.Mesh(new THREE.SphereGeometry(0.009, 24, 16), M.mesh);
  mic.position.y = -0.105 - stemLen / 2 - 0.0175;
  stem.add(mic);

  bud.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return bud;
}

const BUD_SCALE = 0.95;
const budR = makeBud();
budR.scale.setScalar(BUD_SCALE);
const budL = makeBud();
budL.scale.set(-BUD_SCALE, BUD_SCALE, BUD_SCALE); // 좌우 대칭
scene.add(budR, budL);

/* ------------------------------------------------------------------ 충전 케이스 (하나의 라운드 박스를 클리핑으로 분할) */
const CASE = { w: 0.62, h: 0.44, d: 0.26, r: 0.11, seam: 0.3 };
const caseGroup = new THREE.Group();
scene.add(caseGroup);

const caseGeo = new RoundedBoxGeometry(CASE.w, CASE.h, CASE.d, 10, CASE.r);
const caseMatBase = new THREE.MeshPhysicalMaterial({
  color: 0xd9d3c8, roughness: 0.55, roughnessMap: grainTexture(21), clearcoat: 0.55, clearcoatRoughness: 0.22,
  clipShadows: true,
});
const caseMatLid = caseMatBase.clone();
caseMatLid.roughnessMap = caseMatBase.roughnessMap;

const seamLocal = CASE.seam - CASE.h / 2; // 박스 로컬 좌표의 이음매 높이
const GAP = 0.0014;
const planeBaseLocal = new THREE.Plane(new THREE.Vector3(0, -1, 0), seamLocal - GAP);
const planeLidLocal = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(seamLocal + GAP));
const planeBase = planeBaseLocal.clone();
const planeLid = planeLidLocal.clone();
caseMatBase.clippingPlanes = [planeBase];
caseMatLid.clippingPlanes = [planeLid];

const caseBase = new THREE.Mesh(caseGeo, caseMatBase);
caseBase.position.y = CASE.h / 2;
caseGroup.add(caseBase);

const lidPivot = new THREE.Group();
lidPivot.position.set(0, CASE.seam, -CASE.d / 2 + 0.012);
caseGroup.add(lidPivot);
const caseLid = new THREE.Mesh(caseGeo, caseMatLid);
caseLid.position.set(0, CASE.h / 2 - CASE.seam, CASE.d / 2 - 0.012);
lidPivot.add(caseLid);

function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
function plateGeometry(w, d, r) {
  const g = new THREE.ShapeGeometry(roundedRectShape(w, d, r), 24);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, (p.getY(i) + d / 2) / d);
  return g;
}
function plateTexture(kind) {
  const W = 1240, H = 520;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#1b1a1c'); bg.addColorStop(1, '#111012');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  if (kind === 'base') {
    [-1, 1].forEach((s) => {
      const cx = W / 2 + s * 380, cy = H / 2 + 10;
      const grd = g.createRadialGradient(cx, cy, 10, cx, cy, 150);
      grd.addColorStop(0, '#020202'); grd.addColorStop(0.75, '#080808'); grd.addColorStop(1, '#1d1c1e');
      g.fillStyle = grd;
      g.beginPath(); g.ellipse(cx, cy, 150, 120, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(201,161,101,0.55)'; g.lineWidth = 3;
      g.beginPath(); g.ellipse(cx, cy, 152, 122, 0, 0, Math.PI * 2); g.stroke();
    });
  } else {
    g.fillStyle = 'rgba(201,161,101,0.5)';
    g.font = '200 110px "Pretendard Variable", "Malgun Gothic", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('결', W / 2, H / 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const inset = 0.004;
const plateGeo = plateGeometry(CASE.w - inset * 2, CASE.d - inset * 2, CASE.r - inset);
const basePlate = new THREE.Mesh(plateGeo, new THREE.MeshStandardMaterial({ map: plateTexture('base'), roughness: 0.7 }));
basePlate.rotation.x = -Math.PI / 2;
basePlate.position.y = seamLocal - GAP - 0.0005;
caseBase.add(basePlate);
const lidPlateMat = new THREE.MeshStandardMaterial({ map: plateTexture('lid'), roughness: 0.42, metalness: 0.2 });
const lidPlate = new THREE.Mesh(plateGeo, lidPlateMat);
lidPlate.rotation.x = Math.PI / 2;
lidPlate.position.y = seamLocal + GAP + 0.0005;
caseLid.add(lidPlate);
// 폰트 로딩 후 각인 다시 그리기
document.fonts?.ready.then(() => { lidPlateMat.map.dispose(); lidPlateMat.map = plateTexture('lid'); lidPlateMat.needsUpdate = true; });

const ledMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff) });
const led = new THREE.Mesh(new THREE.CircleGeometry(0.0045, 24), ledMat);
led.position.set(0, 0.2, CASE.d / 2 + 0.0008);
caseGroup.add(led);

caseBase.castShadow = caseLid.castShadow = true;
caseBase.receiveShadow = caseLid.receiveShadow = true;

/* ------------------------------------------------------------------ 받침대 · 바닥 · 배경 */
const pedestal = new THREE.Mesh(
  new THREE.CylinderGeometry(0.82, 0.84, 0.07, 128),
  new THREE.MeshPhysicalMaterial({ color: 0x0a0a0b, roughness: 0.55, clearcoat: 0.7, clearcoatRoughness: 0.35, envMapIntensity: 0.14 })
);
pedestal.position.y = -0.035;
pedestal.receiveShadow = true;
scene.add(pedestal);

const pedRing = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.0022, 12, 256), M.gold);
pedRing.rotation.x = Math.PI / 2;
scene.add(pedRing);

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(40, 40),
  new THREE.MeshBasicMaterial({ color: 0x040405, depthWrite: false })
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.07;
floor.renderOrder = -1; // 깊이를 쓰지 않아 배경 헤일로가 지평선에서 끊기지 않음
scene.add(floor);

const haloMat = new THREE.MeshBasicMaterial({
  map: radialTexture([[0, 'rgba(255,226,186,0.55)'], [0.35, 'rgba(160,128,96,0.18)'], [1, 'rgba(0,0,0,0)']]),
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0,
});
const halo = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), haloMat);
halo.position.set(0.1, 0.9, -3.2);
scene.add(halo);

/* ------------------------------------------------------------------ 조명 */
const key = new THREE.SpotLight(0xfff1df, 40, 0, 0.42, 0.75, 2);
key.position.set(0.55, 3.3, 1.35);
key.target.position.set(0, 0.42, 0);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.bias = -0.00015;
key.shadow.normalBias = 0.015;
key.shadow.radius = 6;
key.shadow.camera.near = 1;
key.shadow.camera.far = 6;
scene.add(key, key.target);

const rimWarm = new THREE.DirectionalLight(0xffd6a3, 2.6);
rimWarm.position.set(-2.2, 1.6, -2.4);
const rimCool = new THREE.DirectionalLight(0xcfdfff, 2.2);
rimCool.position.set(2.6, 1.3, -2.0);
const fill = new THREE.DirectionalLight(0xfff6ea, 0.25);
fill.position.set(-1, 0.6, 3);
scene.add(rimWarm, rimCool, fill);

/* ------------------------------------------------------------------ 볼류메트릭 빛기둥 */
const beam = (() => {
  const from = key.position.clone();
  const to = new THREE.Vector3(0, -0.05, 0);
  const len = from.distanceTo(to);
  const geo = new THREE.ConeGeometry(Math.tan(0.36) * len, len, 96, 1, true);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uOpacity: { value: 0 }, uColor: { value: new THREE.Color(0xffe8c8) } },
    vertexShader: /* glsl */`
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vV = normalize(-mv.xyz);
        vN = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform float uOpacity; uniform vec3 uColor;
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){
        float f = pow(abs(dot(normalize(vN), normalize(vV))), 2.2);
        float a = f * smoothstep(0.0, 0.45, vUv.y) * smoothstep(1.0, 0.7, vUv.y);
        gl_FragColor = vec4(uColor * a * uOpacity, 1.0);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const m = new THREE.Mesh(geo, mat);
  m.position.copy(from).add(to).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), from.clone().sub(to).normalize());
  m.renderOrder = 2;
  scene.add(m);
  return m;
})();

/* ------------------------------------------------------------------ 떠다니는 먼지 입자 */
const dust = (() => {
  const N = 340, r = rng(99);
  const pos = new Float32Array(N * 3), rnd = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const a = r() * Math.PI * 2, rad = Math.sqrt(r()) * 1.35;
    pos.set([Math.cos(a) * rad, r() * 1.7, Math.sin(a) * rad * 0.9 + 0.15], i * 3);
    rnd.set([r(), r(), r(), r()], i * 4);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aRand', new THREE.BufferAttribute(rnd, 4));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uScale: { value: 4 }, uOpacity: { value: 0 } },
    vertexShader: /* glsl */`
      uniform float uTime; uniform float uScale;
      attribute vec4 aRand; varying float vA;
      void main(){
        vec3 p = position;
        float range = 1.7;
        float y = mod(p.y + uTime * (0.012 + 0.022 * aRand.x), range);
        p.y = y - 0.05;
        p.x += sin(uTime * (0.18 + 0.3 * aRand.y) + aRand.z * 6.2831) * 0.05;
        p.z += cos(uTime * (0.14 + 0.22 * aRand.x) + aRand.w * 6.2831) * 0.05;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uScale * (0.5 + aRand.w) / max(-mv.z, 0.05);
        vA = smoothstep(0.0, 0.25, y) * smoothstep(range, range - 0.35, y) * (0.25 + 0.75 * aRand.y);
      }`,
    fragmentShader: /* glsl */`
      uniform float uOpacity; varying float vA;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(vec3(1.0, 0.92, 0.8) * a * vA * uOpacity, 1.0);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.renderOrder = 3;
  scene.add(pts);
  return pts;
})();

/* ------------------------------------------------------------------ 후처리 */
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1280, 720), 0.32, 0.55, 0.92);
composer.addPass(bloom);
composer.addPass(new OutputPass());
const finish = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uAspect: { value: 16 / 9 } },
  vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform float uTime; uniform float uAspect; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      vec2 d = (vUv - 0.5) * vec2(uAspect, 1.0);
      float v = smoothstep(1.15, 0.35, length(d));
      c.rgb *= mix(0.42, 1.0, v);
      float n = hash(vUv * 1000.0 + fract(uTime * 7.31) * 100.0);
      c.rgb += (n - 0.5) * 0.022;
      gl_FragColor = c;
    }`,
});
composer.addPass(finish);

/* ------------------------------------------------------------------ 크기 */
let stageW = 1280;
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  if (!w || !h) return;
  stageW = w;
  const pr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(pr);
  renderer.setSize(w, h, false);
  composer.setPixelRatio(pr);
  composer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  dust.material.uniforms.uScale.value = h * pr * 0.0042;
}
new ResizeObserver(resize).observe(stage);
resize();

/* ------------------------------------------------------------------ 카메라 연출 (4개의 샷을 부드럽게 블렌딩) */
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const HERO_Y = 0.8;
const shots = [
  // A. 매크로 — 오른쪽 이어폰 클로즈업, 빛이 표면을 쓸고 지나감
  (t) => {
    const u = easeOut(0, 6, t);
    return { p: V(lerp(0.7, 0.47, u), lerp(0.93, 0.84, u), lerp(0.3, 0.6, u)), q: V(lerp(0.22, 0.16, u), HERO_Y - 0.03, 0.0), f: lerp(27, 25, u) };
  },
  // B. 페어 오빗 — 두 이어폰이 대칭으로 회전
  (t) => {
    const u = clamp01((t - 4) / 7.5);
    const a = lerp(0.72, -0.42, u);
    const rad = lerp(1.12, 1.0, u);
    return { p: V(Math.sin(a) * rad - 0.12, lerp(0.95, 0.86, u), Math.cos(a) * rad), q: V(-0.17, HERO_Y - 0.06, 0), f: 30 };
  },
  // C. 크레인 — 뒤로 물러나며 케이스 공개
  (t) => {
    const u = ease(9.2, 15.5, t);
    return { p: V(lerp(0.9, 0.62, u), lerp(1.2, 0.68, u), lerp(1.55, 2.05, u)), q: V(lerp(0.36, 0.43, u), lerp(0.5, 0.45, u), 0), f: 30 };
  },
  // D. 히어로 — 제품을 오른쪽에 두고 천천히 밀어 들어감
  (t) => {
    const u = clamp01((t - 13.5) / 6.5);
    return { p: V(lerp(-0.06, -0.14, u), lerp(0.64, 0.6, u), lerp(2.3, 2.02, u)), q: V(-0.43, 0.46, 0), f: 30 };
  },
];
const blends = [[4.0, 6.0], [9.3, 11.3], [13.6, 15.4]];
const camP = new THREE.Vector3(), camQ = new THREE.Vector3();
function updateCamera(t) {
  let s = shots[0](t);
  camP.copy(s.p); camQ.copy(s.q); let fov = s.f;
  for (let i = 0; i < blends.length; i++) {
    const w = smooth(blends[i][0], blends[i][1], t);
    if (w <= 0) continue;
    const n = shots[i + 1](t);
    camP.lerp(n.p, w); camQ.lerp(n.q, w); fov = lerp(fov, n.f, w);
  }
  camera.position.copy(camP);
  camera.lookAt(camQ);
  if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
}

/* ------------------------------------------------------------------ 오브젝트 연출 */
const TAU = Math.PI * 2;
function updateObjects(t) {
  // 회전: 공개 → 대칭 스핀 1바퀴 → 히어로 각도
  const rot = -1.35 + 1.1 * easeOut(0, 5.5, t) + TAU * ease(4.6, 10.8, t) - 1.0 * ease(10.6, 15.2, t) + 0.05 * Math.max(0, t - 15);
  const sway = 0.06 * Math.sin(t * 0.9);
  const sep = lerp(0.2, 0.175, ease(10, 15, t));
  const glide = 1 - ease(2.5, 7.5, t); // 왼쪽 이어폰은 화면 위쪽 밖에서 내려옴

  budR.position.set(sep, HERO_Y + 0.012 * Math.sin(t * 1.25), 0.03);
  budR.rotation.set(0.04 * Math.sin(t * 0.7), rot, sway);
  budL.position.set(-sep - 0.3 * glide, HERO_Y + 0.012 * Math.sin(t * 1.25 + 1.7) + 0.55 * glide, 0.03 + 0.2 * glide);
  budL.rotation.set(0.04 * Math.sin(t * 0.7 + 1.0), -rot, -sway);

  // 케이스 뚜껑 열림
  lidPivot.rotation.x = -1.88 * ease(10.7, 12.9, t);
  const ledOn = smooth(10.4, 10.9, t) * (0.65 + 0.35 * Math.cos((t - 10.9) * 2.4));
  ledMat.color.setRGB(1, 0.93, 0.82).multiplyScalar(0.08 + ledOn * 2.2);
  caseGroup.rotation.y = lerp(0.18, -0.12, ease(9, 20, t));
}

function updateLights(t) {
  const reveal = smooth(0.2, 3.5, t);
  key.intensity = 30 * lerp(0.08, 1, smooth(3, 7.5, t)) * (1 + 0.15 * smooth(14, 17, t));
  rimWarm.intensity = 2.8 * reveal;
  rimCool.intensity = 2.3 * smooth(0.8, 4.5, t);
  fill.intensity = 0.25 * smooth(4, 9, t);
  scene.environmentIntensity = lerp(0.35, 0.75, smooth(1, 8, t));
  scene.environmentRotation.y = -1.5 + 1.9 * ease(0, 7, t) + 0.035 * t;
  beam.material.uniforms.uOpacity.value = 0.05 * smooth(5, 10, t) + 0.03 * smooth(13, 17, t);
  dust.material.uniforms.uOpacity.value = 0.55 * smooth(0.5, 3, t);
  dust.material.uniforms.uTime.value = t;
  haloMat.opacity = 0.55 * smooth(9, 16, t);
}

function updateClipping() {
  scene.updateMatrixWorld();
  planeBase.copy(planeBaseLocal).applyMatrix4(caseBase.matrixWorld);
  planeLid.copy(planeLidLocal).applyMatrix4(caseLid.matrixWorld);
}

/* ------------------------------------------------------------------ 화면 문구 */
const reveals = [...document.querySelectorAll('.rv')].map((el) => ({ el, a: +el.dataset.in, b: +el.dataset.out, kind: 'rv' }));
document.querySelectorAll('.title').forEach((h) => {
  const a = +h.dataset.in, b = +h.dataset.out, st = +h.dataset.stagger;
  const chars = [...h.textContent];
  h.textContent = '';
  chars.forEach((ch, i) => {
    const s = document.createElement('span');
    if (ch === ' ') { s.className = 'sp'; s.innerHTML = '&nbsp;'; } else s.textContent = ch;
    h.appendChild(s);
    reveals.push({ el: s, a: a + i * st, b: b - (chars.length - 1 - i) * 0.03, kind: 'char' });
  });
});
document.querySelectorAll('.hair').forEach((el) => reveals.push({ el, a: +el.dataset.in, b: +el.dataset.out, kind: 'hair' }));
const fadeEl = document.getElementById('fade');

function updateText(t) {
  const u = stageW / 100;
  for (const r of reveals) {
    const dIn = r.kind === 'char' ? 1.1 : 1.0;
    const i = easeOut(r.a, r.a + dIn, t);
    const o = 1 - smooth(r.b - 0.7, r.b, t);
    const v = i * o;
    const s = r.el.style;
    s.opacity = v.toFixed(3);
    s.visibility = v < 0.002 ? 'hidden' : 'visible';
    if (r.kind === 'hair') {
      s.transform = `scaleX(${(i * (0.4 + 0.6 * o)).toFixed(4)})`;
      continue;
    }
    const dy = r.kind === 'char' ? 0.35 : 0.6;
    s.transform = `translate3d(0, ${((1 - i) * dy - (1 - o) * 0.25).toFixed(4)}em, 0)`;
    s.filter = v > 0.995 ? 'none' : `blur(${((1 - v) * 0.9 * u).toFixed(2)}px)`;
  }
  fadeEl.style.opacity = Math.max(1 - smooth(0.05, 1.3, t), smooth(19.25, 19.95, t)).toFixed(3);
}

/* ------------------------------------------------------------------ 루프 */
let start = null;
function frame(now) {
  if (start === null) start = now;
  const t = FIXED_T !== null ? FIXED_T : ((now - start) / 1000) % DURATION;
  updateCamera(t);
  updateObjects(t);
  updateLights(t);
  updateClipping();
  updateText(t);
  finish.uniforms.uTime.value = t;
  composer.render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__scene = { scene, camera, renderer };
