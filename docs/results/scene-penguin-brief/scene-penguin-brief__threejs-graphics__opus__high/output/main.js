// 배고픈 꼬마 펭귄 — 20초 루프 코미디 애니메이션 (three.js r170)
// 모든 움직임은 루프 시간 t(0~20초)의 순수 함수입니다. 같은 t → 항상 같은 화면.
//
// URL 파라미터 (디버그/검증용)
//   ?t=8.4        그 시각에서 정지
//   ?debug=1      HUD + 단축키 (Space 일시정지, ←/→ 0.1초, Shift+←/→ 1초, C 클레이, O 외곽선,
//                 M 물 필드 디버그, V 자유 카메라, 1~9/0 샷 점프)
//   ?clay=1       클레이(단색) 셰이딩으로 형태만 확인
//   ?q=low        저사양 품질 단계 (그림자 맵/픽셀 비율/눈송이 수 축소)
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ---------------------------------------------------------------------------
// 파라미터 (지각적 역할별로 묶음)
// ---------------------------------------------------------------------------
const Q = new URLSearchParams(location.search);
const LOW = Q.get('q') === 'low';
const CONFIG = {
  seed: 20261227,
  duration: 20,
  quality: {
    pixelRatio: LOW ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    shadowMap: LOW ? 1024 : 2048,
    snowflakes: LOW ? 260 : 650,
  },
  look: {                         // 만화 톤
    outlineWidth: 0.0026,         // 화면 거리 비례 외곽선 두께
    outlineColor: 0x1b2238,
    toonSteps: [0.5, 0.78, 1.0],  // 셀 셰이딩 단계
    exposure: 1.0,
  },
  palette: {
    penguin: 0x2c3a5e, belly: 0xfffaf0, beak: 0xffa233, cheek: 0xff8fab, eye: 0x141a2b,
    fishTop: 0x3c8fe8, fishBelly: 0xeef6ff, fishFin: 0xffc23f, lips: 0xff7aa2,
    snow: 0xf6fbff, snowShade: 0xd7e9f8, ice: 0x9ed9f2, water: 0x2784c4, waterLight: 0x52b6e6,
    foam: 0xf2fbff, holeWater: 0x135a8c, skyTop: 0x4fa3ee, skyHorizon: 0xd2efff, star: 0xffd23f,
  },
  light: { sun: 2.5, hemi: 1.25, fill: 0.7, sunPos: [-7, 13, 9] },
  world: {
    floeRadius: 12.5, floeBevel: 0.18,
    hole: { x: 1.5, z: -2.2, r: 1.0 },
    waterY: -0.35,
    mound: { x: 7.6, z: 0.15, r: 1.1, sy: 0.7 },
    fogNear: 35, fogFar: 160,
  },
};

const T_LOOP = CONFIG.duration;
const TAU = Math.PI * 2;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------------------
// 수학/이징 도우미
// ---------------------------------------------------------------------------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const sm = (k) => k * k * (3 - 2 * k);
const smr = (t, a, b) => sm(seg(t, a, b));
const eOut = (k, p = 2) => 1 - Math.pow(1 - k, p);
const arc = (k) => 4 * k * (1 - k);
const eBack = (k) => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
// 감쇠 진동: tau<0이면 0 (사건 이전엔 영향 없음)
const spring = (tau, f = 18, d = 7) => (tau < 0 ? 0 : Math.exp(-d * tau) * Math.cos(f * tau));
const pulse = (t, a, b) => (t >= a && t <= b ? arc(seg(t, a, b)) : 0);
function hash(a, b, c) {
  let h = (Math.imul(a + 1, 73856093) ^ Math.imul(b + 7, 19349663) ^ Math.imul(c + 13, 83492791) ^ CONFIG.seed) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 2246822507) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------------------
// 렌더러 / 스테이지 (16:9 레터박스)
// ---------------------------------------------------------------------------
const stage = document.getElementById('stage');
const fxLayer = document.getElementById('fx');
const fadeEl = document.getElementById('fade');
const hud = document.getElementById('hud');

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: Q.has('t') });
} catch (e) {
  document.getElementById('err').style.display = 'block';
  throw e;
}
renderer.setPixelRatio(CONFIG.quality.pixelRatio);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = CONFIG.look.exposure;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.prepend(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 600);

function resize() {
  const W = window.innerWidth, H = window.innerHeight;
  let w = W, h = Math.round(W * 9 / 16);
  if (h > H) { h = H; w = Math.round(H * 16 / 9); }
  stage.style.width = w + 'px';
  stage.style.height = h + 'px';
  stage.style.setProperty('--u', (w / 1280).toFixed(4) + 'px');
  renderer.setSize(w, h, false);
  camera.aspect = 16 / 9;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

// ---------------------------------------------------------------------------
// 재질: 셀 셰이딩 + 객체공간 마스크 + 역방향 헐 외곽선
// ---------------------------------------------------------------------------
const GRAD = (() => {
  const s = CONFIG.look.toonSteps;
  const data = new Uint8Array(s.map((v) => Math.round(v * 255)));
  const tex = new THREE.DataTexture(data, s.length, 1, THREE.RedFormat);
  tex.minFilter = tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
})();

const ALL_TOON = [];
const AASTEP = `
float aastep(float edge, float x){ float w = max(fwidth(x) * 0.8, 1e-4); return smoothstep(edge - w, edge + w, x); }
`;
// mask: GLSL 식, p = 객체공간 위치, n = 객체공간 법선. 결과 0→colorA, 1→colorB
function toon(color, opts = {}) {
  const m = new THREE.MeshToonMaterial({ color, gradientMap: GRAD, ...(opts.params || {}) });
  if (opts.mask) {
    const colB = new THREE.Color(opts.colorB);
    m.userData.colorB = colB;
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uColorB = { value: colB };
      sh.uniforms.uClay = CLAY_UNIFORM;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vObjP;\nvarying vec3 vObjN;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObjP = position; vObjN = normal;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vObjP;\nvarying vec3 vObjN;\nuniform vec3 uColorB;\nuniform float uClay;\n' + AASTEP)
        .replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 p = vObjP; vec3 n = normalize(vObjN);
          float mask = clamp(${opts.mask}, 0.0, 1.0);
          diffuseColor.rgb = mix(diffuseColor.rgb, uColorB, mask * (1.0 - uClay)); }`);
    };
    m.customProgramCacheKey = () => 'mask:' + opts.mask;
  }
  m.userData.baseColor = m.color.clone();
  ALL_TOON.push(m);
  return m;
}
const CLAY_UNIFORM = { value: 0 };
const CLAY_COLOR = new THREE.Color(0xb9bec8);
function setClay(on) {
  CLAY_UNIFORM.value = on ? 1 : 0;
  for (const m of ALL_TOON) m.color.copy(on ? CLAY_COLOR : m.userData.baseColor);
}

const OUTLINE_MAT = new THREE.ShaderMaterial({
  uniforms: { uW: { value: CONFIG.look.outlineWidth }, uColor: { value: new THREE.Color(CONFIG.look.outlineColor) } },
  vertexShader: `
    uniform float uW;
    void main(){
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vec3 n = normalize(normalMatrix * normal);
      float w = uW * clamp(-mv.z, 1.6, 16.0);
      mv.xyz += n * w;
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `
    uniform vec3 uColor;
    void main(){
      gl_FragColor = vec4(uColor, 1.0);
      #include <colorspace_fragment>
    }`,
  side: THREE.BackSide,
});
function outline(mesh, scale = 1) {
  const o = new THREE.Mesh(mesh.geometry, scale === 1 ? OUTLINE_MAT : outlineScaled(scale));
  o.userData.isOutline = true;
  mesh.add(o);
  return mesh;
}
const _olCache = new Map();
function outlineScaled(s) {
  if (!_olCache.has(s)) {
    const m = OUTLINE_MAT.clone();
    m.uniforms.uW = { value: CONFIG.look.outlineWidth * s };
    m.uniforms.uColor = OUTLINE_MAT.uniforms.uColor;
    _olCache.set(s, m);
  }
  return _olCache.get(s);
}
function setOutlineWidthAll(on) {
  OUTLINE_MAT.visible = on;
  for (const m of _olCache.values()) m.visible = on;
}

const P = CONFIG.palette;
const MAT = {
  penguinBody: toon(P.penguin, {
    colorB: P.belly,
    mask: '(1.0 - aastep(1.0, length(vec2(p.x / 0.40, (p.y - 0.50) / 0.58)))) * aastep(0.02, p.z)',
  }),
  penguinHead: toon(P.penguin, {
    colorB: P.belly,
    mask: `(1.0 - aastep(0.0, min(min(length(p.xy - vec2(0.152, 0.045)), length(p.xy - vec2(-0.152, 0.045))) - 0.185,
            max(abs(p.x) - 0.29, p.y + 0.03)))) * aastep(0.1, p.z)`,
  }),
  dark: toon(P.penguin),
  beak: toon(P.beak),
  cheek: toon(P.cheek),
  eye: new THREE.MeshBasicMaterial({ color: P.eye }),
  white: new THREE.MeshBasicMaterial({ color: 0xffffff }),
  fish: toon(P.fishTop, {
    colorB: P.fishBelly,
    mask: '1.0 - aastep(-0.012, p.y + 0.02 * sin(p.x * 26.0))',
  }),
  fin: toon(P.fishFin, { params: { side: THREE.DoubleSide } }),
  lips: toon(P.lips),
  fishEye: toon(0xffffff),
  snow: toon(P.snow),
  ice: toon(P.ice),
  floeTop: toon(P.snow, {
    colorB: P.snowShade,
    mask: `max(
      0.22 * aastep(1.35, sin(p.x * 1.3 + 0.7) + sin(p.z * 1.7 + p.x * 0.6) + sin((p.x - p.z) * 0.9 + 2.0)),
      1.0 - aastep(${(CONFIG.world.hole.r + 0.38).toFixed(2)}, length(p.xz - vec2(${CONFIG.world.hole.x.toFixed(2)}, ${CONFIG.world.hole.z.toFixed(2)}))))`,
  }),
  berg: toon(0xf3faff),       // 비인덱스 지오메트리 → 면 법선 = 각진 빙산
  bergBlue: toon(0xa9def6),
  cloud: toon(0xffffff, { params: { fog: true } }),
  star: toon(P.star, { params: { emissive: new THREE.Color(0x553d00) } }),
  dropSnow: toon(0xffffff),
  dropWater: toon(0x8fdcff, { params: { emissive: new THREE.Color(0x0f3550) } }),
};

// ---------------------------------------------------------------------------
// 조명
// ---------------------------------------------------------------------------
const hemi = new THREE.HemisphereLight(0xe4f4ff, 0x9fc4e0, CONFIG.light.hemi);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff4e0, CONFIG.light.sun);
sun.position.set(...CONFIG.light.sunPos).add(V3(1, 0, -1));
sun.target.position.set(1, 0, -1);
sun.castShadow = true;
sun.shadow.mapSize.set(CONFIG.quality.shadowMap, CONFIG.quality.shadowMap);
Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 10, bottom: -10, near: 1, far: 40 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.04;
sun.shadow.radius = 3;
scene.add(sun, sun.target);
// 역방향 샷(구멍 건너편)에서도 얼굴이 읽히도록 약한 반대편 보조광 (그림자 없음)
const fill = new THREE.DirectionalLight(0xcfe6ff, CONFIG.light.fill);
fill.position.set(5, 6, -9);
scene.add(fill);

// ---------------------------------------------------------------------------
// 하늘 / 바다 / 빙판
// ---------------------------------------------------------------------------
const FOG_COLOR = new THREE.Color(P.skyHorizon);
scene.fog = new THREE.Fog(FOG_COLOR, CONFIG.world.fogNear, CONFIG.world.fogFar);

const sky = new THREE.Mesh(
  new THREE.SphereGeometry(400, 32, 16),
  new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { uTop: { value: new THREE.Color(P.skyTop) }, uHor: { value: new THREE.Color(P.skyHorizon) } },
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      uniform vec3 uTop; uniform vec3 uHor; varying vec3 vD;
      void main(){
        float h = clamp(vD.y, 0.0, 1.0);
        vec3 c = mix(uHor, uTop, pow(smoothstep(0.0, 0.55, h), 0.8));
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
);
sky.renderOrder = -10;
scene.add(sky);

const W = CONFIG.world;
// 빙판 윤곽 (JS와 GLSL에서 같은 식 사용)
const floeR = (a) => W.floeRadius * (1 + 0.05 * Math.sin(3 * a + 1.3) + 0.035 * Math.sin(5 * a + 0.4) + 0.02 * Math.sin(9 * a + 2.1));

const waterMat = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 }, uDebug: { value: 0 },
    uDeep: { value: new THREE.Color(P.water) }, uLight: { value: new THREE.Color(P.waterLight) },
    uFoam: { value: new THREE.Color(P.foam) }, uHoleCol: { value: new THREE.Color(P.holeWater) },
    uFogColor: { value: FOG_COLOR }, uFogNear: { value: W.fogNear }, uFogFar: { value: W.fogFar },
    uHole: { value: new THREE.Vector3(W.hole.x, W.hole.z, W.hole.r - W.floeBevel) },
    uSplash: { value: new THREE.Vector4(16.55, 17.3, 18.45, -99) },
    uFloeR: { value: W.floeRadius }, uBevel: { value: W.floeBevel },
  },
  vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `
    uniform float uTime; uniform float uDebug;
    uniform vec3 uDeep; uniform vec3 uLight; uniform vec3 uFoam; uniform vec3 uHoleCol; uniform vec3 uFogColor;
    uniform float uFogNear; uniform float uFogFar; uniform vec3 uHole; uniform vec4 uSplash; uniform float uFloeR; uniform float uBevel;
    varying vec3 vW;
    float floeR(float a){ return uFloeR * (1.0 + 0.05*sin(3.0*a+1.3) + 0.035*sin(5.0*a+0.4) + 0.02*sin(9.0*a+2.1)); }
    void main(){
      vec2 p = vW.xz;
      float a = atan(-p.y, p.x);
      float d = length(p) - floeR(a) - uBevel;            // 빙판 가장자리까지 거리 (근사)
      // 루프 안전: 모든 시간 주파수는 2π/20의 정수배
      float w1 = sin(p.x * 0.42 + uTime * 0.9425 + sin(p.y * 0.3 + 1.0) * 2.0);
      float w2 = sin(p.y * 0.55 - uTime * 0.6283 + p.x * 0.15);
      float band = smoothstep(1.2, 1.3, w1 + w2);
      vec3 col = mix(uDeep, uLight, band * 0.6);
      float fw = 0.32 + 0.12 * sin(a * 7.0 + uTime * 0.9425);
      float foam = (1.0 - smoothstep(fw - 0.04, fw + 0.04, d)) * step(-0.6, d);
      col = mix(col, uFoam, foam);
      // 얼음 구멍 안쪽 물 + 파문
      vec2 hp = p - uHole.xy; float hd = length(hp);
      float inHole = 1.0 - smoothstep(uHole.z + 0.15, uHole.z + 0.3, hd);
      vec3 hc = mix(uHoleCol * 1.45, uHoleCol, smoothstep(0.0, uHole.z, hd));
      float ring = 0.0;
      for (int i = 0; i < 4; i++) {
        float te = uTime - uSplash[i];
        if (te > 0.0 && te < 2.5) {
          float amp = exp(-te * 1.4);
          ring = max(ring, amp * (1.0 - smoothstep(0.025, 0.06, abs(hd - (0.12 + te * 0.75)))));
          ring = max(ring, amp * 0.7 * (1.0 - smoothstep(0.02, 0.05, abs(hd - (0.05 + te * 0.45)))));
        }
      }
      ring = max(ring, 0.35 * (1.0 - smoothstep(0.02, 0.05, abs(hd - uHole.z * (0.55 + 0.08 * sin(uTime * 1.885))))));
      hc = mix(hc, uFoam, ring * 0.85);
      col = mix(col, hc, inHole);
      if (uDebug > 0.5) {               // 필드 디버그: 가장자리 거리 등고선 + 구멍 마스크
        col = vec3(fract(d * 0.5), foam, inHole);
      }
      float fd = length(vW - cameraPosition);
      col = mix(col, uFogColor, smoothstep(uFogNear, uFogFar, fd));
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
});
const water = new THREE.Mesh(new THREE.PlaneGeometry(800, 800).rotateX(-Math.PI / 2), waterMat);
water.position.y = W.waterY;
scene.add(water);

// 빙판: 실제 구멍이 뚫린 돌출 형상 (윗면 y=0)
const floe = (() => {
  const shape = new THREE.Shape();
  const N = 120;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * TAU, r = floeR(a);
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y);
  }
  const hole = new THREE.Path();
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * TAU, r = W.hole.r * (1 + 0.04 * Math.sin(4 * a + 0.5));
    const x = W.hole.x + Math.cos(a) * r, y = -W.hole.z + Math.sin(a) * r;
    i === 0 ? hole.moveTo(x, y) : hole.lineTo(x, y);
  }
  shape.holes.push(hole);
  const depth = 1.2, bt = 0.15;
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bt, bevelSize: W.floeBevel, bevelSegments: 4, curveSegments: 4 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, -(depth + bt), 0);
  const m = new THREE.Mesh(g, [MAT.floeTop, MAT.ice]);
  m.receiveShadow = true;
  return m;
})();
scene.add(floe);

// 눈 둔덕 (펭귄이 머리를 박는 주인공 둔덕 + 장식)
function mound(x, z, r, sy, rot = 0) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 24), MAT.snow);
  m.position.set(x, 0, z);
  m.scale.y = sy;
  m.rotation.y = rot;
  m.castShadow = m.receiveShadow = true;
  outline(m);
  scene.add(m);
  return m;
}
const bigMound = mound(W.mound.x, W.mound.z, W.mound.r, W.mound.sy);
mound(8.7, -0.9, 0.6, 0.6);
mound(-6.5, -4.2, 1.3, 0.5);
mound(-5.4, -3.6, 0.6, 0.6);
mound(4.6, -6.5, 1.6, 0.45);
mound(-10.5, 1.5, 0.9, 0.5);

// 얼음 덩어리 & 먼 빙산 (낮은 폴리곤 플랫 셰이딩)
function iceRock(seed, w, h, flatTop) {
  const r = rng(seed);
  const g = new THREE.IcosahedronGeometry(1, 1);
  const pos = g.attributes.position;
  const jit = new Map();
  for (let i = 0; i < pos.count; i++) {
    const key = `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`;
    if (!jit.has(key)) jit.set(key, 0.82 + r() * 0.3);
    const s = jit.get(key);
    let y = pos.getY(i) * s;
    if (flatTop) y = Math.min(y, flatTop);
    pos.setXYZ(i, pos.getX(i) * s * w, Math.max(y, -0.6) * h, pos.getZ(i) * s * w);
  }
  g.computeVertexNormals();
  return g;
}
const R0 = rng(CONFIG.seed);
for (let i = 0; i < 8; i++) {
  const phi = (0.08 + 0.84 * (i / 7)) * Math.PI + (R0() - 0.5) * 0.15;
  const rad = 38 + R0() * 40;
  const berg = new THREE.Mesh(iceRock(100 + i, 3 + R0() * 6, 2 + R0() * 4, 0.55 + R0() * 0.3), i % 3 === 1 ? MAT.bergBlue : MAT.berg);
  berg.position.set(Math.cos(phi) * rad, W.waterY, -Math.sin(phi) * rad);
  berg.rotation.y = R0() * TAU;
  scene.add(berg);
}
for (const [x, z, s] of [[-7.5, -1.8, 0.45], [3.6, -4.4, 0.35], [-2.5, -5.8, 0.5], [10.2, -2.6, 0.55], [-11, -3, 0.6], [0.2, -3.4, 0.22]]) {
  const c = new THREE.Mesh(iceRock(Math.round(x * 100 + z), s, s * 0.9), MAT.bergBlue);
  c.position.set(x, s * 0.35, z);
  c.castShadow = c.receiveShadow = true;
  scene.add(c);
}
// 구름
const clouds = [];
for (let i = 0; i < 6; i++) {
  const g = new THREE.Group();
  const n = 4 + Math.floor(R0() * 3);
  for (let j = 0; j < n; j++) {
    const s = 3 + R0() * 4;
    const b = new THREE.Mesh(new THREE.SphereGeometry(s, 20, 14), MAT.cloud);
    b.position.set((j - n / 2) * 4.2 + R0() * 2, R0() * 2.2, R0() * 2);
    b.scale.y = 0.75;
    g.add(b);
  }
  g.position.set(-90 + i * 36 + R0() * 10, 22 + R0() * 14, -120 - R0() * 30);
  g.userData.x0 = g.position.x;
  g.userData.ph = R0() * TAU;
  scene.add(g);
  clouds.push(g);
}

// ---------------------------------------------------------------------------
// 펭귄 리그
// ---------------------------------------------------------------------------
function sphereMesh(mat, sx, sy, sz, seg = 28) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, seg, Math.round(seg * 0.66)), mat);
  m.scale.set(sx, sy, sz);
  return m;
}
class Spiral extends THREE.Curve {
  getPoint(u, target = new THREE.Vector3()) {
    const a = u * Math.PI * 4.2, r = 0.008 + 0.058 * u;
    return target.set(Math.cos(a) * r, Math.sin(a) * r, 0);
  }
}
const HEAD_R = 0.46;
function onHead(x, y) { return V3(x, y, Math.sqrt(HEAD_R * HEAD_R - x * x - y * y)).normalize(); }

function buildEye(side) {
  const g = new THREE.Group();
  const n = onHead(0.152 * side, 0.045);
  g.position.copy(n).multiplyScalar(HEAD_R - 0.012);
  g.quaternion.setFromUnitVectors(V3(0, 0, 1), n);
  const scaler = new THREE.Group();
  g.add(scaler);
  const open = new THREE.Group();
  const ball = sphereMesh(MAT.eye, 0.07, 0.095, 0.045, 24);
  open.add(ball);
  const hl = sphereMesh(MAT.white, 0.024, 0.028, 0.012, 12);
  hl.position.set(0.02 * side, 0.034, 0.038);
  const hl2 = sphereMesh(MAT.white, 0.011, 0.011, 0.008, 10);
  hl2.position.set(-0.02 * side, -0.032, 0.04);
  open.add(hl, hl2);
  scaler.add(open);
  const happy = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.014, 8, 20, Math.PI), MAT.eye);
  happy.position.set(0, -0.025, 0.03);
  scaler.add(happy);
  const shut = new THREE.Group();
  for (const s of [1, -1]) {
    const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.06, 4, 8), MAT.eye);
    const dx = 0.06 * side, dy = -0.03 * s;     // ">" 또는 "<"
    c.position.set(0, 0.016 * s, 0.03);
    c.rotation.z = Math.atan2(dy, dx) - Math.PI / 2;
    shut.add(c);
  }
  scaler.add(shut);
  const sad = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.013, 8, 20, Math.PI), MAT.eye);
  sad.rotation.z = Math.PI;                    // "∪" 처진 눈
  sad.position.set(0, 0.02, 0.03);
  scaler.add(sad);
  const dizzy = new THREE.Mesh(new THREE.TubeGeometry(new Spiral(), 64, 0.011, 6, false), MAT.eye);
  dizzy.position.z = 0.03;
  dizzy.scale.x = side;
  scaler.add(dizzy);
  return { g, scaler, open, happy, shut, sad, dizzy };
}

function buildPenguin() {
  const root = new THREE.Group(), lift = new THREE.Group(), squash = new THREE.Group();
  const spin = new THREE.Group(), content = new THREE.Group();
  root.add(lift); lift.add(squash); squash.add(spin); spin.add(content);
  spin.position.y = 0.65; content.position.y = -0.65;

  // 몸통: 아래가 통통한 달걀 회전체
  const pts = [];
  for (let i = 0; i <= 40; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / 40, s = Math.sin(a), c = Math.cos(a);
    pts.push(new THREE.Vector2(Math.max(1e-3, 0.56 * c * (1 - 0.12 * s)), 0.55 + 0.55 * s));
  }
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), MAT.penguinBody);
  content.add(outline(body));

  const head = new THREE.Group();
  head.position.set(0, 1.07, 0);
  head.rotation.order = 'YXZ';
  content.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(HEAD_R, 48, 32), MAT.penguinHead);
  head.add(outline(skull));

  // 부리 (위/아래, 아래는 입 벌리기 피벗)
  const upperG = new THREE.ConeGeometry(0.088, 0.2, 20, 1, true).translate(0, 0.1, 0).rotateX(Math.PI / 2);
  upperG.scale(1, 0.75, 1);
  const upper = new THREE.Mesh(upperG, MAT.beak);
  upper.position.set(0, -0.035, 0.405);
  head.add(outline(upper));
  const jaw = new THREE.Group();
  jaw.position.set(0, -0.075, 0.39);
  const lowerG = new THREE.ConeGeometry(0.065, 0.15, 16, 1, true).translate(0, 0.075, 0).rotateX(Math.PI / 2);
  lowerG.scale(1, 0.55, 1);
  const lower = new THREE.Mesh(lowerG, MAT.beak);
  jaw.add(outline(lower));
  head.add(jaw);

  // 볼터치
  for (const s of [1, -1]) {
    const n = onHead(0.265 * s, -0.085);
    const c = sphereMesh(MAT.cheek, 0.068, 0.042, 0.02, 16);
    c.position.copy(n).multiplyScalar(HEAD_R - 0.004);
    c.quaternion.setFromUnitVectors(V3(0, 0, 1), n);
    head.add(c);
  }
  const eyes = { L: buildEye(1), R: buildEye(-1) };
  head.add(eyes.L.g, eyes.R.g);

  // 머리 깃털 3가닥
  for (const [x, rz, h] of [[0, 0, 0.17], [0.06, -0.45, 0.12], [-0.06, 0.45, 0.12]]) {
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.035, h, 10).translate(0, h / 2, 0), MAT.dark);
    tuft.position.set(x, HEAD_R - 0.03, 0.02);
    tuft.rotation.set(-0.35, 0, rz);
    head.add(outline(tuft));
  }
  // 눈 뭉치 모자 (둔덕에서 빠져나온 뒤)
  const snowCap = sphereMesh(MAT.snow, 0.3, 0.17, 0.3, 24);
  snowCap.position.set(0.02, HEAD_R - 0.04, -0.02);
  head.add(outline(snowCap));

  // 어지러운 별
  const starShape = new THREE.Shape();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI / 2 + (i / 10) * TAU, r = i % 2 ? 0.045 : 0.1;
    i === 0 ? starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r) : starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const starGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 2 }).center();
  const stars = new THREE.Group();
  stars.position.set(0, 0.66, 0);
  for (let i = 0; i < 3; i++) stars.add(new THREE.Mesh(starGeo, MAT.star));
  head.add(stars);

  // 날개 (어깨 피벗)
  function flipper(side) {
    const g = new THREE.Group();
    g.position.set(0.46 * side, 0.82, -0.02);
    const m = sphereMesh(MAT.dark, 0.075, 0.31, 0.15, 24);
    m.position.set(0.035 * side, -0.27, 0);
    m.rotation.z = 0.12 * side;
    g.add(outline(m));
    content.add(g);
    return g;
  }
  const fl = flipper(1), fr = flipper(-1);
  // 발
  function foot(side) {
    const g = new THREE.Group();
    g.position.set(0.19 * side, 0.05, 0.08);
    const m = sphereMesh(MAT.beak, 0.12, 0.045, 0.19, 20);
    m.position.set(0, -0.005, 0.12);
    m.rotation.y = 0.18 * side;
    g.add(outline(m));
    content.add(g);
    return g;
  }
  const footL = foot(1), footR = foot(-1);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 14).translate(0, 0.11, 0), MAT.dark);
  tail.position.set(0, 0.16, -0.46);
  tail.rotation.x = -2.1;
  content.add(outline(tail));

  // 앵커 (말풍선/파티클/생선 잡기 위치)
  const headTop = new THREE.Object3D(); headTop.position.set(0, 0.62, 0); head.add(headTop);
  const face = new THREE.Object3D(); face.position.set(0, -0.02, 0.5); head.add(face);
  const belly = new THREE.Object3D(); belly.position.set(0.25, 0.55, 0.55); content.add(belly);
  const hold = new THREE.Object3D(); hold.position.set(0, 0.56, 0.68); content.add(hold);
  const feet = new THREE.Object3D(); feet.position.set(0, 0.04, 0.15); content.add(feet);

  root.traverse((o) => { if (o.isMesh && !o.userData.isOutline) { o.castShadow = true; } });
  scene.add(root);
  return { root, lift, squash, spin, content, head, jaw, eyes, fl, fr, footL, footR, snowCap, stars, headTop, face, belly, hold, feet };
}
const PG = buildPenguin();

// ---------------------------------------------------------------------------
// 생선 리그 (앞/뒤 두 마디 + 꼬리지느러미)
// ---------------------------------------------------------------------------
function buildFish() {
  const root = new THREE.Group(), yawG = new THREE.Group(), pitchG = new THREE.Group(), rollG = new THREE.Group();
  const model = new THREE.Group();
  root.add(yawG); yawG.add(pitchG); pitchG.add(rollG); rollG.add(model);
  const L = 0.75;
  const prof = (u) => 0.165 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(u, 0.8) * 0.92)), 0.8);
  function piece(u0, u1) {
    const pts = [];
    // 회전체 윤곽은 y가 증가하는 순서여야 면이 바깥을 향함
    if (u0 > 0) pts.push(new THREE.Vector2(1e-3, u0 * L));
    for (let i = 0; i <= 18; i++) { const u = lerp(u0, u1, i / 18); pts.push(new THREE.Vector2(Math.max(prof(u), 1e-3), u * L)); }
    pts.push(new THREE.Vector2(1e-3, u1 * L));
    const g = new THREE.LatheGeometry(pts, 28);
    g.rotateZ(Math.PI / 2);   // 코 = +x, 꼬리 = -x
    g.translate(L / 2, 0, 0);
    g.scale(1, 1.1, 0.6);
    return g;
  }
  const front = new THREE.Mesh(piece(0, 0.52), MAT.fish);
  model.add(outline(front, 0.8));
  const back = new THREE.Group();
  model.add(back);
  const backM = new THREE.Mesh(piece(0.48, 1), MAT.fish);
  back.add(outline(backM, 0.8));
  const ts = new THREE.Shape();
  ts.moveTo(0.03, 0);
  ts.quadraticCurveTo(-0.08, 0.06, -0.21, 0.19);
  ts.quadraticCurveTo(-0.13, 0.0, -0.21, -0.19);
  ts.quadraticCurveTo(-0.08, -0.06, 0.03, 0);
  const tailFin = new THREE.Mesh(new THREE.ShapeGeometry(ts, 8), MAT.fin);
  tailFin.position.x = -0.36;
  back.add(tailFin);
  const ds = new THREE.Shape();
  ds.moveTo(-0.13, 0); ds.quadraticCurveTo(-0.05, 0.16, 0.1, 0.0); ds.lineTo(-0.13, 0);
  const dorsal = new THREE.Mesh(new THREE.ShapeGeometry(ds, 8), MAT.fin);
  dorsal.position.set(0.03, 0.16, 0);
  model.add(dorsal);
  for (const s of [1, -1]) {
    const ps = new THREE.Shape();
    ps.moveTo(0, 0); ps.quadraticCurveTo(-0.06, 0.05, -0.12, 0.02); ps.quadraticCurveTo(-0.07, -0.03, 0, 0);
    const pf = new THREE.Mesh(new THREE.ShapeGeometry(ps, 6), MAT.fin);
    pf.position.set(0.12, -0.05, 0.075 * s);
    pf.rotation.set(0, 0.5 * s, -0.4);
    model.add(pf);
  }
  const eyes = [];
  for (const s of [1, -1]) {
    const g = new THREE.Group();
    g.position.set(0.235, 0.045, 0.066 * s);
    const w = sphereMesh(MAT.fishEye, 0.046, 0.05, 0.03, 18);
    g.add(outline(w, 0.7));
    const pu = sphereMesh(MAT.eye, 0.025, 0.03, 0.015, 14);
    pu.position.set(0.006, 0.002, 0.025 * s);
    const h = sphereMesh(MAT.white, 0.008, 0.009, 0.004, 8);
    h.position.set(0.016, 0.014, 0.036 * s);
    g.add(pu, h);
    model.add(g);
    eyes.push(g);
  }
  const lips = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.013, 8, 18), MAT.lips);
  lips.position.set(0.37, -0.01, 0);
  lips.rotation.y = Math.PI / 2;
  model.add(lips);
  const tongue = sphereMesh(MAT.lips, 0.05, 0.016, 0.03, 14);
  tongue.position.set(0.39, -0.03, 0);
  model.add(tongue);
  const mouth = new THREE.Object3D(); mouth.position.set(0.42, 0, 0); model.add(mouth);
  root.traverse((o) => { if (o.isMesh && !o.userData.isOutline) o.castShadow = true; });
  scene.add(root);
  return { root, yawG, pitchG, rollG, back, eyes, lips, tongue, mouth };
}
const FG = buildFish();

// ---------------------------------------------------------------------------
// 펭귄 연기 (t → 자세)
// ---------------------------------------------------------------------------
const HALF_PI = Math.PI / 2;
function basePose() {
  return {
    x: 0, z: 0, yaw: HALF_PI, y: 0, sq: 1, pitch: 0, roll: 0,
    hy: 0, hp: 0, hr: 0,
    fl: { r: 0.15, f: 0, s: 1 }, fr: { r: 0.15, f: 0, s: 1 },
    footL: { l: 0, a: 0 }, footR: { l: 0, a: 0 },
    eyes: 'open', eyeS: 1, eyeY: 1, mouth: 0, snowCap: 0, stars: 0,
  };
}
function waddle(S, ph, amp = 1, lift = 0.12) {
  const s = Math.sin(ph * Math.PI);
  S.roll += 0.13 * s * amp;
  S.y += 0.05 * Math.abs(s) * amp;
  S.footL.l = Math.max(0, s) * lift * amp;
  S.footR.l = Math.max(0, -s) * lift * amp;
  S.footL.a = -Math.max(0, s) * 0.35 * amp;
  S.footR.a = -Math.max(0, -s) * 0.35 * amp;
  S.fl.r += 0.22 + 0.18 * s * amp;
  S.fr.r += 0.22 - 0.18 * s * amp;
}
const setFlippers = (S, r, f, s = 1) => { S.fl.r = S.fr.r = r; S.fl.f = S.fr.f = f; S.fl.s = S.fr.s = s; };
const mixFlippers = (S, r, f, k) => {
  S.fl.r = lerp(S.fl.r, r, k); S.fr.r = lerp(S.fr.r, r, k);
  S.fl.f = lerp(S.fl.f, f, k); S.fr.f = lerp(S.fr.f, f, k);
};
const SLIDE = { x0: 0.9, v0: 3.0, a: 0.6667, t0: 8.5, t1: 10.6 };
const slideX = (t) => { const u = t - SLIDE.t0; return SLIDE.x0 + SLIDE.v0 * u - 0.5 * SLIDE.a * u * u; };
const BLINKS = [1.55, 3.05, 5.02, 7.0, 14.0, 17.22, 18.35, 19.55];

function penguinState(t) {
  const S = basePose();
  if (t < 3.0) {
    // ① 신나게 뒤뚱뒤뚱 입장
    const k = seg(t, 0, 2.75);
    const d = 4.5 * (1 - Math.pow(1 - k, 1.45));
    S.x = -8 + d;
    const amp = 1 - smr(t, 2.35, 2.8);
    waddle(S, d / 0.27, amp);
    S.hp = -0.04 + 0.05 * Math.sin(t * TAU * 2.2) * amp;
    S.hr = 0.08 * Math.sin(t * TAU * 1.1) * amp;
    S.sq = 1 - 0.06 * spring(t - 2.75, 16, 6);
  } else if (t < 5.0) {
    // ② 생선 발견 → 깜짝 점프 → 꼬르륵
    S.x = -3.5;
    S.sq = 1 - 0.14 * smr(t, 3.12, 3.35);
    if (t >= 3.35) {
      const k = seg(t, 3.35, 3.78);
      if (k < 1) { S.y = 0.42 * arc(k); S.sq = lerp(1.18, 1.0, k); }
      else S.sq = 1 - 0.18 * spring(t - 3.78, 17, 6);
    }
    const startle = smr(t, 3.33, 3.43) * (1 - smr(t, 3.85, 4.05));
    setFlippers(S, 0.15 + 1.2 * startle, 0);
    S.eyeS = 1 + 0.45 * smr(t, 3.3, 3.4) - 0.25 * smr(t, 3.9, 4.1);
    S.mouth = 0.75 * startle;
    S.hp = -0.18 * startle;
    const rum = smr(t, 3.98, 4.1) * (1 - smr(t, 4.68, 4.85));
    S.sq += 0.04 * Math.sin(t * TAU * 13) * rum;
    S.roll += 0.035 * Math.sin(t * TAU * 8) * rum;
    S.hp = lerp(S.hp, 0.4, rum);
    mixFlippers(S, -0.15, 0.75, rum);
    const up = smr(t, 4.72, 4.92);
    S.hp = lerp(S.hp, -0.1, up);
    S.mouth = Math.max(S.mouth, 0.35 * up);
    S.eyeS = lerp(S.eyeS, 1.25, up);
    S.hr = 0.12 * up * Math.sin(t * TAU * 1.5);
  } else if (t < 8.0) {
    // ③ 살금살금 … 얼음! … 웅크리고 엉덩이 씰룩
    const steps = [[5.15, 5.65, -3.5, -2.95, 1], [5.65, 6.15, -2.95, -2.4, -1], [6.15, 7.1, -2.4, -1.8, 1, true], [7.1, 7.45, -1.8, -1.2, -1]];
    let x = -3.5, lift = 0, side = 1;
    for (const s of steps) {
      if (t >= s[1]) x = s[3];
      if (t >= s[0] && t < s[1]) {
        let tau;
        if (s[5]) tau = t < 6.25 ? 0.4 * seg(t, 6.15, 6.25) : t < 6.85 ? 0.4 : 0.4 + 0.6 * seg(t, 6.85, 7.1);
        else tau = seg(t, s[0], s[1]);
        x = lerp(s[2], s[3], sm(tau));
        lift = Math.sin(Math.PI * tau);
        side = s[4];
      }
    }
    S.x = x;
    S.y = 0.07 * lift;
    const ft = side > 0 ? S.footL : S.footR;
    ft.l = 0.22 * lift; ft.a = 0.45 * lift;
    S.roll = 0.09 * lift * side;
    const enter = smr(t, 5.0, 5.2);
    S.pitch = 0.28 * enter;
    S.hp = -0.2 * enter;
    setFlippers(S, lerp(0.15, 0.62, enter), lerp(0, -0.65, enter));
    S.fl.r += 0.06 * Math.sin(t * TAU * 2); S.fr.r -= 0.06 * Math.sin(t * TAU * 2);
    const fr = smr(t, 6.25, 6.31) * (1 - smr(t, 6.76, 6.86));
    S.eyeS = 1 + 0.45 * fr;
    S.roll += 0.02 * Math.sin(t * TAU * 18) * fr;
    S.mouth = 0.25 * fr;
    S.hy = -0.18 * fr * Math.sin((t - 6.25) * TAU * 1.6);
    const c = smr(t, 7.45, 7.75);
    S.sq = lerp(1, 0.8, c);
    S.pitch = lerp(S.pitch, 0.45, c);
    S.hp = lerp(S.hp, -0.38, c);
    mixFlippers(S, 0.45, -1.15, c);
    S.roll += 0.15 * Math.sin((t - 7.55) * TAU * 5) * smr(t, 7.55, 7.65) * (1 - smr(t, 7.88, 7.98));
    S.eyeY = lerp(1, 0.62, c);
  } else if (t < 8.5) {
    // ④ 슈퍼맨 다이빙!
    const k = seg(t, 8.0, 8.5);
    S.x = lerp(-1.2, SLIDE.x0, Math.pow(k, 0.9));
    S.y = 0.6 * arc(k) - 0.1 * k;
    S.pitch = lerp(0.45, HALF_PI, sm(clamp(k * 1.7)));
    S.sq = k < 0.15 ? lerp(0.8, 1.25, k / 0.15) : lerp(1.25, 1.05, (k - 0.15) / 0.85);
    const a = sm(clamp(k * 3));
    setFlippers(S, lerp(0.45, 2.75, a), lerp(-1.15, 0, a), lerp(1, 1.15, a));
    S.footL.a = S.footR.a = 0.6 * a;
    S.eyeS = 1.25; S.eyeY = lerp(0.62, 1, a); S.mouth = 0.6 * a; S.hp = lerp(-0.38, -0.6, a);
  } else if (t < 10.6) {
    // ⑤ 배로 쭈욱 미끄러지며 뱅글뱅글
    const u = t - SLIDE.t0;
    S.x = slideX(t);
    S.pitch = HALF_PI;
    S.y = -0.1 + 0.07 * Math.abs(Math.sin(u * 18)) * Math.exp(-u * 7);
    S.sq = 1 - 0.16 * spring(u, 20, 7);
    S.yaw = HALF_PI + TAU * sm(seg(t, 8.85, 10.3));
    S.fl.r = 1.7 + 0.7 * Math.sin(t * TAU * 4); S.fr.r = 1.7 + 0.7 * Math.sin(t * TAU * 4 + Math.PI);
    S.fl.s = S.fr.s = 1.1;
    S.footL.a = 0.5 * Math.sin(t * TAU * 5); S.footR.a = -0.5 * Math.sin(t * TAU * 5);
    S.hp = -0.6; S.eyeS = 1.15 + 0.5 * smr(t, 10.25, 10.4); S.mouth = 0.45 + 0.5 * smr(t, 10.25, 10.4);
  } else if (t < 11.95) {
    // ⑥ 눈 둔덕에 머리 콕! 발버둥
    // 머리는 둔덕 속, 몸은 거의 거꾸로 — 발이 하늘을 향해 버둥버둥
    const k = eOut(seg(t, 10.6, 10.75), 2);
    S.x = lerp(slideX(10.6), 7.13, k);
    S.pitch = lerp(HALF_PI, 2.7, k) + 0.06 * Math.sin(t * TAU * 4) * seg(t, 10.75, 10.9);
    S.y = lerp(-0.1, 0.01, k);
    S.sq = 1 - 0.2 * Math.sin(Math.PI * seg(t, 10.6, 10.8));
    const kick = smr(t, 10.75, 10.9);
    S.footL.a = 0.95 * Math.sin(t * TAU * 4.2) * kick; S.footR.a = -0.95 * Math.sin(t * TAU * 4.2) * kick;
    S.footL.l = 0.08 * kick * Math.max(0, Math.sin(t * TAU * 4.2));
    S.footR.l = 0.08 * kick * Math.max(0, -Math.sin(t * TAU * 4.2));
    S.fl.r = 0.9 + 0.75 * Math.sin(t * TAU * 3.5) * kick; S.fr.r = 0.9 + 0.75 * Math.sin(t * TAU * 3.5 + 1.0) * kick;
    S.roll = 0.12 * Math.sin(t * TAU * 2.5) * kick;
    S.eyes = 'shut';
  } else if (t < 12.45) {
    // ⑦ 쏙! 빠져나와 뒤로 휘청
    S.snowCap = smr(t, 11.95, 12.0);
    if (t < 12.05) {
      const k = seg(t, 11.95, 12.05);
      S.x = lerp(7.13, 6.95, k); S.pitch = 2.7; S.y = lerp(0.01, 0.08, k); S.sq = lerp(1, 1.2, k);
    } else {
      const k = seg(t, 12.05, 12.45);
      S.x = lerp(6.95, 5.9, k);
      S.y = lerp(0.08, 0, k) + 0.6 * arc(k);
      S.pitch = 2.7 * Math.pow(1 - k, 2) - 0.35 * Math.sin(Math.PI * k);
      S.sq = lerp(1.2, 1, k);
      S.yaw = lerp(HALF_PI, 0, sm(k));   // 공중에서 빙글 돌아 관객 쪽을 보며 착지
    }
    S.fl.r = 1.3 + 0.4 * Math.sin(t * TAU * 6); S.fr.r = 1.3 - 0.4 * Math.sin(t * TAU * 6);
    S.footL.a = S.footR.a = 0.4;
    S.eyes = 'shut'; S.mouth = 0.6;
  } else if (t < 13.45) {
    // ⑧ 빙글빙글 어질어질 → 도리도리 → 휙 돌아서기
    S.x = 5.9; S.yaw = 0;
    S.snowCap = 1 - smr(t, 13.05, 13.12);
    S.sq = 1 - 0.22 * spring(t - 12.45, 17, 6);
    const dz = (1 - smr(t, 12.95, 13.02));
    const w = t * TAU * 1.8;
    S.hr = 0.2 * Math.sin(w) * dz; S.hp = 0.12 * Math.cos(w) * dz;
    S.roll = 0.1 * Math.sin(w + 1) * dz;
    S.stars = smr(t, 12.4, 12.55) * (1 - smr(t, 13.0, 13.12));
    S.eyes = t < 13.0 ? 'dizzy' : t < 13.25 ? 'shut' : 'open';
    S.mouth = 0.3 * dz;
    setFlippers(S, 0.35 + 0.25 * Math.sin(w + 2) * dz, 0);
    const shake = smr(t, 13.0, 13.04) * (1 - smr(t, 13.2, 13.25));
    S.hy = 0.45 * Math.sin((t - 13.0) * TAU * 7) * shake;
    const turn = smr(t, 13.25, 13.45);
    S.yaw = lerp(0, -HALF_PI, turn);
    S.sq -= 0.1 * Math.sin(Math.PI * turn);
    if (t > 13.25) { S.eyeY = 0.75; mixFlippers(S, 0.5, -0.9, turn); S.pitch = 0.15 * turn; }
  } else if (t < 14.2) {
    // ⑨ 다다다다 전력질주
    const k = seg(t, 13.45, 14.2);
    const ke = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    S.x = lerp(5.9, 2.15, ke);
    S.yaw = -HALF_PI;
    waddle(S, (5.9 - S.x) / 0.21, 1.15 * (1 - smr(t, 14.05, 14.2)), 0.16);
    S.pitch = 0.32 * (1 - smr(t, 14.0, 14.15)) - 0.15 * smr(t, 14.05, 14.15);
    setFlippers(S, 0.5, -0.95);
    S.eyeY = 0.75;
  } else if (t < 15.3) {
    // ⑩ 잡았다! 꼬옥 안고 신나서 폴짝
    S.x = 2.15; S.yaw = -HALF_PI;
    const g = smr(t, 14.2, 14.38);
    S.pitch = lerp(-0.15, 0.5, g);
    S.hp = 0.3 * g;
    setFlippers(S, lerp(0.5, -0.22, g), lerp(-0.95, 1.25, g));
    const h = smr(t, 14.42, 14.58);
    S.pitch = lerp(S.pitch, -0.08, h);
    S.hp = lerp(S.hp, -0.05, h);
    S.y = 0.16 * pulse(t, 14.6, 14.85) + 0.16 * pulse(t, 14.9, 15.15);
    S.sq = 1 - 0.12 * spring(t - 14.85, 20, 8) - 0.12 * spring(t - 15.15, 20, 8) + 0.06 * (pulse(t, 14.6, 14.85) + pulse(t, 14.9, 15.15));
    S.eyes = t > 14.52 && t < 15.18 ? 'happy' : 'open';
    S.mouth = 0.5 * h * (1 - smr(t, 15.15, 15.25));
    const wig = smr(t, 15.0, 15.1);
    S.fl.f += 0.18 * Math.sin(t * TAU * 9) * wig; S.fr.f += 0.18 * Math.sin(t * TAU * 9 + 1) * wig;
    S.eyeS = 1 + 0.25 * smr(t, 15.18, 15.28);
  } else if (t < 16.0) {
    // ⑪ 미끄덩! 어? 어어?! (머리로 통, 날개로 툭)
    const a = smr(t, 15.3, 15.72), b = smr(t, 15.72, 16.0);
    S.x = lerp(lerp(2.15, 1.95, a), 1.85, b);
    S.z = lerp(lerp(0, -0.3, a), -0.5, b);
    S.yaw = lerp(-HALF_PI, -Math.PI, smr(t, 15.35, 16.0));
    waddle(S, (a + b) * 4, 0.6);
    const open = smr(t, 15.3, 15.4);
    setFlippers(S, lerp(-0.22, 1.2, open), lerp(1.25, 0.3, open));
    mixFlippers(S, 2.2, 0.2, smr(t, 15.45, 15.6));
    S.fl.r += 0.6 * pulse(t, 15.88, 16.0); S.fr.r += 0.6 * pulse(t, 15.88, 16.0);
    S.hp = -0.45 * smr(t, 15.32, 15.45);
    S.sq = 1 - 0.24 * spring(t - 15.72, 22, 6);
    S.y += -0.04 * pulse(t, 15.72, 15.85);
    S.eyes = t > 15.72 && t < 15.86 ? 'shut' : 'open';
    S.eyeS = 1.35; S.mouth = 0.7;
  } else if (t < 16.45) {
    // ⑫ 구멍으로 와락!
    const k = smr(t, 16.0, 16.45);
    S.x = lerp(1.85, 1.65, k); S.z = lerp(-0.5, -0.95, k); S.yaw = -Math.PI;
    S.pitch = 0.55 * k;
    setFlippers(S, lerp(2.2, 0.3, k), lerp(0.2, 1.4, k));
    S.footR.l = 0.15 * k; S.footR.a = -0.3 * k;
    S.hp = -0.2; S.eyeS = 1.4; S.mouth = 0.8;
    S.y = 0.1 * arc(k);
  } else if (t < 17.2) {
    // ⑬ 구멍 가장자리에서 팔 휘휘 (빠질 뻔!)
    S.x = 1.65; S.z = -0.95; S.yaw = -Math.PI;
    const tt = t - 16.45;
    const rec = smr(t, 16.95, 17.2);
    S.pitch = lerp(0.5 + 0.14 * Math.sin(tt * TAU * 2.6), 0.04, rec);
    S.roll = 0.06 * Math.sin(tt * TAU * 1.7) * (1 - rec);
    S.y = 0.03 * (1 - rec);
    const A = TAU * 3 * smr(t, 16.45, 17.15);
    setFlippers(S, lerp(1.0, 0.15, rec), -A);
    S.footR.l = 0.15 * (1 - smr(t, 16.45, 16.6)); S.footR.a = -0.3 * (1 - smr(t, 16.45, 16.6));
    S.footL.a = 0.3 * Math.sin(tt * TAU * 3) * (1 - rec);
    S.eyeS = lerp(1.45, 1, rec); S.mouth = lerp(0.9, 0.1, rec);
    S.sq = 1 - 0.06 * Math.sin(Math.PI * rec);
  } else if (t < 18.7) {
    // ⑭ 생선이 쏙… 퓨웃! 물벼락
    S.x = 1.65; S.z = -0.95; S.yaw = -Math.PI;
    S.y = 0.12 * pulse(t, 17.32, 17.52);
    S.eyeS = 1 + 0.35 * smr(t, 17.3, 17.38) - 0.15 * smr(t, 17.5, 17.6);
    const lean = smr(t, 17.5, 17.68);
    S.pitch = 0.22 * lean; S.hp = 0.15 * lean; S.mouth = 0.25 * lean;
    setFlippers(S, 0.15, 0.3 * lean);
    const hit = smr(t, 17.72, 17.8);
    const rel = smr(t, 18.0, 18.3);
    S.hp = lerp(S.hp, -0.55, hit * (1 - rel));
    S.pitch = lerp(S.pitch, -0.12, hit * (1 - rel)) + 0.0;
    S.z += 0.1 * hit;
    mixFlippers(S, 1.1, 0, hit * (1 - smr(t, 17.95, 18.15)));
    S.mouth = lerp(S.mouth, 0.8, hit * (1 - rel));
    if (t > 17.73 && t < 18.0) S.eyes = 'shut';
    if (t >= 18.0) { S.eyeS = 0.82; S.mouth = 0.3; S.fl.r = S.fr.r = lerp(S.fl.r, 0.06, rel); S.roll = 0.015 * Math.sin(t * TAU * 6); }
    S.sq = 1 + 0.08 * Math.sin(Math.PI * seg(t, 17.72, 17.85)) - 0.08 * spring(t - 17.85, 18, 7);
  } else {
    // ⑮ 털썩… 꼬르륵…
    S.x = 1.65; S.z = -0.85; S.yaw = -Math.PI;
    const sit = smr(t, 18.72, 18.88);
    S.y = -0.06 * sit;
    S.pitch = -0.22 * sit;
    S.sq = 1 - 0.18 * spring(t - 18.88, 16, 5) + 0.02 * Math.sin((t - 19) * TAU * 0.8);
    S.footL.a = S.footR.a = -0.65 * sit;
    S.footL.l = S.footR.l = 0.04 * sit;
    setFlippers(S, 0.05, 0.15 * sit);
    S.hp = 0.45 * smr(t, 18.95, 19.25);
    S.eyes = t > 18.85 ? 'sad' : 'open';
    S.eyeS = 0.85;
    const rum = smr(t, 19.25, 19.35) * (1 - smr(t, 19.75, 19.85));
    S.sq += 0.04 * Math.sin(t * TAU * 13) * rum;
    S.roll = 0.03 * Math.sin(t * TAU * 8) * rum;
    S.hr = -0.15 * smr(t, 19.0, 19.3);
  }
  // 눈 깜빡임
  let blink = 0;
  for (const b of BLINKS) blink = Math.max(blink, 1 - Math.abs(t - b) / 0.075);
  S.blink = clamp(blink);
  return S;
}

const _e = new THREE.Euler();
function applyPenguin(S, t) {
  PG.root.position.set(S.x, 0, S.z);
  PG.root.rotation.y = S.yaw;
  PG.lift.position.y = S.y;
  const s = S.sq, w = 1 / Math.sqrt(s);
  PG.squash.scale.set(w, s, w);
  PG.spin.rotation.set(S.pitch, 0, S.roll);
  PG.head.rotation.set(S.hp, S.hy, S.hr);
  PG.jaw.rotation.x = S.mouth * 0.65;
  PG.fl.rotation.set(-S.fl.f, 0, S.fl.r); PG.fl.scale.y = S.fl.s;
  PG.fr.rotation.set(-S.fr.f, 0, -S.fr.r); PG.fr.scale.y = S.fr.s;
  PG.footL.position.y = 0.05 + S.footL.l; PG.footL.rotation.x = S.footL.a;
  PG.footR.position.y = 0.05 + S.footR.l; PG.footR.rotation.x = S.footR.a;
  for (const k of ['L', 'R']) {
    const E = PG.eyes[k];
    E.open.visible = S.eyes === 'open';
    E.happy.visible = S.eyes === 'happy';
    E.shut.visible = S.eyes === 'shut';
    E.sad.visible = S.eyes === 'sad';
    E.dizzy.visible = S.eyes === 'dizzy';
    E.scaler.scale.set(S.eyeS, S.eyeS * S.eyeY, 1);
    E.open.scale.y = Math.max(0.08, 1 - S.blink);
    E.dizzy.rotation.z = -t * 9 * (k === 'L' ? 1 : -1);
  }
  const cap = S.snowCap;
  PG.snowCap.visible = cap > 0.01;
  PG.snowCap.scale.set(0.3 * cap, 0.17 * cap, 0.3 * cap);
  PG.stars.visible = S.stars > 0.01;
  PG.stars.children.forEach((st, i) => {
    const a = t * TAU * 1.4 + (i * TAU) / 3;
    st.position.set(Math.cos(a) * 0.48, 0.06 * Math.sin(a * 2), Math.sin(a) * 0.48);
    st.rotation.set(0.3, -a, t * 5);
    st.scale.setScalar(S.stars);
  });
}
function penguinAnchorAt(t, obj) {
  applyPenguin(penguinState(t), t);
  PG.root.updateMatrixWorld(true);
  return obj.getWorldPosition(V3());
}

// ---------------------------------------------------------------------------
// 생선 연기
// ---------------------------------------------------------------------------
const FISH_HOME = { x: 1.5, y: 0.1, z: 0, yaw: 0.35, pitch: 0, roll: HALF_PI };   // 옆으로 누워 등(파란색)이 카메라 쪽
const FLOPS = [1.0, 2.3, 4.35, 6.25, 11.4, 12.9];
const HOLE_P = V3(W.hole.x, W.waterY, W.hole.z);
let FUMBLE = null; // 초기화 시 펭귄 앵커로 계산
function arcPath(a, b, h, k) { return V3().lerpVectors(a, b, k).add(V3(0, h * arc(k), 0)); }

function fishState(t, holdPos) {
  const F = { ...FISH_HOME, bend: 0.12 * Math.sin(t * TAU * 1.5), mouth: 0.5 + 0.5 * Math.sin(t * TAU * 1.25), wink: 0, tongue: 0, vis: true, pos: null };
  if (t < 8.15 || (t >= 9.4 && t < 14.2)) {
    for (const tf of FLOPS) {
      const k = (t - tf) / 0.42;
      if (k >= 0 && k <= 1) {
        F.y += 0.3 * arc(k);
        F.roll += 0.6 * Math.sin(Math.PI * k);
        F.pitch += 0.3 * Math.sin(TAU * k);
        F.yaw += 0.25 * Math.sin(Math.PI * k);
        F.bend = 0.75 * Math.sin(k * TAU * 3);
      }
    }
    if (t >= 9.4) F.y += 0.12 * pulse(t, 9.4, 9.65);
  } else if (t < 9.4) {
    // 휙! 공중제비로 다이빙 회피
    const k = seg(t, 8.15, 9.4);
    F.x = 1.5 - 0.15 * Math.sin(Math.PI * k);
    F.y = 0.1 + 2.3 * arc(k);
    F.roll = HALF_PI + TAU * sm(k);
    F.pitch = TAU * sm(k);
    F.bend = 0.8 * Math.sin(k * TAU * 4);
  } else if (t < 15.3) {
    // 펭귄 품 안
    const k = smr(t, 14.2, 14.42);
    const home = V3(FISH_HOME.x, FISH_HOME.y, FISH_HOME.z);
    F.pos = home.lerp(holdPos, k);
    F.roll = lerp(HALF_PI, 0, k);
    F.yaw = lerp(0.35, -HALF_PI, k);
    const wig = smr(t, 15.0, 15.1);
    F.bend = 0.15 * Math.sin(t * 8) + 0.9 * Math.sin(t * TAU * 6) * wig;
    F.pitch = 0.25 * Math.sin(t * TAU * 6 + 1) * wig;
  } else if (t < 16.55) {
    // 미끄덩 저글링 → 구멍으로
    const f = FUMBLE;
    if (t < 15.72) F.pos = arcPath(f.k0, f.k1, 1.0, seg(t, 15.3, 15.72));
    else if (t < 16.0) F.pos = arcPath(f.k1, f.k2, 0.6, seg(t, 15.72, 16.0));
    else F.pos = arcPath(f.k2, HOLE_P.clone().add(V3(0, -0.2, 0)), 0.7, seg(t, 16.0, 16.55));
    const u = t - 15.3;
    F.yaw = -HALF_PI + u * 2.0;
    F.pitch = u * 9;
    F.roll = u * 6;
    F.bend = 0.8 * Math.sin(t * TAU * 5);
  } else if (t < 17.3) {
    F.vis = false;
  } else if (t < 18.65) {
    // 쏙 나와서 퓨웃! → 윙크 & 메롱 → 풍덩
    F.x = W.hole.x; F.z = W.hole.z; F.yaw = -HALF_PI; F.roll = 0;
    F.y = lerp(-0.9, 0.0, eOut(seg(t, 17.3, 17.48), 3)) + 0.03 * Math.sin(t * TAU * 2);
    F.pitch = lerp(1.35, 0.73, smr(t, 17.42, 17.62));
    F.bend = 0.2 * Math.sin(t * TAU * 2.5);
    F.mouth = t < 17.6 ? 0.4 : t < 17.7 ? 0.0 : t < 17.97 ? 1.0 : 0.3;
    F.wink = pulse(t, 17.98, 18.22) > 0 ? 1 : 0;
    F.tongue = smr(t, 18.0, 18.06) * (1 - smr(t, 18.2, 18.26));
    if (t > 18.25) {
      const k = seg(t, 18.25, 18.65);
      F.y = 0.25 * arc(Math.min(1, k * 1.6)) - 1.1 * Math.pow(k, 2);
      F.pitch = lerp(0.73, -1.5, sm(k));
      F.bend = 1.0 * Math.sin(k * TAU * 2);
      F.z = W.hole.z - 0.25 * k;
    }
  } else {
    F.vis = false;
  }
  return F;
}
function applyFish(F) {
  FG.root.visible = F.vis;
  if (F.pos) FG.root.position.copy(F.pos); else FG.root.position.set(F.x, F.y, F.z);
  FG.yawG.rotation.y = F.yaw;
  FG.pitchG.rotation.z = F.pitch;
  FG.rollG.rotation.x = F.roll;
  FG.back.rotation.y = F.bend;
  FG.lips.scale.setScalar(0.6 + 0.6 * F.mouth);
  FG.eyes[0].scale.y = F.wink ? 0.12 : 1;
  FG.tongue.visible = F.tongue > 0.01;
  FG.tongue.scale.set(0.05 * (0.3 + F.tongue), 0.016, 0.03);
  FG.tongue.position.x = 0.37 + 0.04 * F.tongue;
}
function fishAnchorAt(t, obj) {
  const hold = penguinAnchorAt(t, PG.hold);
  applyFish(fishState(t, hold));
  FG.root.updateMatrixWorld(true);
  return obj.getWorldPosition(V3());
}

// 저글링 경유점: 그 순간 펭귄의 실제 머리/날개 위치에서 계산 (접촉이 어긋나지 않게)
FUMBLE = {
  k0: penguinAnchorAt(15.3, PG.hold),
  k1: penguinAnchorAt(15.72, PG.headTop).add(V3(0, -0.02, 0)),
  k2: penguinAnchorAt(16.0, PG.head).add(V3(0.1, 0.62, -0.55)),
};

// ---------------------------------------------------------------------------
// 파티클 (눈가루 / 물방울) — 결정적 버스트 테이블
// ---------------------------------------------------------------------------
const BURSTS = [];
function burst(t, type, o, n, spd, opts = {}) { BURSTS.push({ t, type, o, n, spd, up: 1.2, life: 0.8, size: 0.06, bias: V3(), dur: 0, ...opts, id: BURSTS.length }); }
burst(3.78, 'snow', penguinAnchorAt(3.78, PG.feet), 10, 1.3, { size: 0.05 });
burst(8.5, 'snow', V3(1.2, 0.05, 0), 20, 2.2, { size: 0.07, bias: V3(1.2, 0, 0) });
for (let tt = 8.6; tt < 10.5; tt += 0.11) burst(tt, 'snow', V3(slideX(tt) - 0.3, 0.05, 0), 3, 1.0, { size: 0.045, life: 0.5, bias: V3(-0.6, 0.2, 0) });
burst(10.6, 'snow', V3(6.6, 0.5, 0.05), 44, 3.2, { size: 0.085, life: 1.1, bias: V3(-0.6, 0.9, 0) });
burst(11.98, 'snow', V3(6.75, 0.6, 0.05), 26, 2.3, { size: 0.07, life: 0.9, bias: V3(-0.5, 0.6, 0) });
burst(12.45, 'snow', penguinAnchorAt(12.45, PG.feet), 10, 1.2, { size: 0.05 });
burst(13.08, 'snow', penguinAnchorAt(13.08, PG.headTop), 16, 2.0, { size: 0.06, bias: V3(0, 0.5, 0) });
burst(9.4, 'snow', V3(1.5, 0.05, 0), 8, 1.0, { size: 0.04 });
for (const tt of [13.55, 13.72, 13.88, 14.02]) burst(tt, 'snow', penguinAnchorAt(tt, PG.feet), 6, 1.1, { size: 0.05, bias: V3(1.2, 0, 0), life: 0.6 });
burst(14.14, 'snow', penguinAnchorAt(14.14, PG.feet), 12, 1.6, { size: 0.055, bias: V3(-1, 0, 0) });
burst(16.55, 'water', HOLE_P.clone().add(V3(0, 0.02, 0)), 48, 3.1, { size: 0.075, life: 1.3, bias: V3(0, 1.8, 0) });
burst(17.3, 'water', HOLE_P.clone().add(V3(0, 0.02, 0)), 16, 1.6, { size: 0.05, life: 0.8, bias: V3(0, 1.4, 0) });
const JET_A = fishAnchorAt(17.8, FG.mouth), JET_B = penguinAnchorAt(17.76, PG.face);
burst(17.68, 'jet', JET_A, 30, 0, { size: 0.05, dur: 0.26, life: 0.15, b: JET_B });
burst(17.85, 'water', JET_B.clone(), 20, 1.7, { size: 0.045, life: 0.8, bias: V3(0, 0.6, 0.8) });
burst(18.0, 'drip', penguinAnchorAt(18.2, PG.face).add(V3(0, -0.05, 0)), 9, 0, { size: 0.035, dur: 0.65, life: 0.5 });
burst(18.45, 'water', HOLE_P.clone().add(V3(0, 0.02, 0)), 26, 2.3, { size: 0.06, life: 1.1, bias: V3(0, 1.6, 0) });

const MAX_P = 320;
const dropGeo = new THREE.SphereGeometry(1, 10, 8);
const snowDrops = new THREE.InstancedMesh(dropGeo, MAT.dropSnow, MAX_P);
const waterDrops = new THREE.InstancedMesh(dropGeo, MAT.dropWater, MAX_P);
for (const m of [snowDrops, waterDrops]) { m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); }
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = V3(), _s = V3();
const G = -9.0;
function updateParticles(t) {
  let ns = 0, nw = 0;
  for (const b of BURSTS) {
    if (t < b.t - 0.01 || t > b.t + b.dur + b.life + 0.6) continue;
    for (let i = 0; i < b.n; i++) {
      const r1 = hash(b.id, i, 1), r2 = hash(b.id, i, 2), r3 = hash(b.id, i, 3), r4 = hash(b.id, i, 4);
      const te = b.t + b.dur * (b.type === 'jet' || b.type === 'drip' ? i / b.n : 0);
      const life = b.life * (0.7 + 0.5 * r4);
      const tau = t - te;
      if (tau < 0 || tau > life) continue;
      let size = b.size * (0.6 + 0.7 * r3) * (1 - sm(seg(tau, life * 0.7, life)));
      if (b.type === 'jet') {
        const k = tau / life;
        _p.lerpVectors(b.o, b.b, k).add(V3((r1 - 0.5) * 0.04, 0.12 * arc(k) + (r2 - 0.5) * 0.04, 0));
        size = b.size * (0.8 + 0.4 * r3);
      } else if (b.type === 'drip') {
        _p.copy(b.o).add(V3((r1 - 0.5) * 0.25, 0.5 * G * tau * tau, (r2 - 0.5) * 0.15));
      } else {
        const th = r1 * TAU, cy = 0.25 + 0.75 * r2;
        const v = V3(Math.cos(th) * Math.sqrt(1 - cy * cy), cy * b.up, Math.sin(th) * Math.sqrt(1 - cy * cy)).add(b.bias).normalize().multiplyScalar(b.spd * (0.45 + 0.55 * r3));
        _p.copy(b.o).addScaledVector(v, tau);
        _p.y += 0.5 * G * tau * tau;
        if (b.type === 'snow' && _p.y < 0.02) _p.y = 0.02;
      }
      if (b.type !== 'snow' && _p.y < W.waterY - 0.02) continue;
      _s.setScalar(Math.max(size, 1e-4));
      _m4.compose(_p, _q, _s);
      if (b.type === 'snow') { if (ns < MAX_P) snowDrops.setMatrixAt(ns++, _m4); }
      else if (nw < MAX_P) waterDrops.setMatrixAt(nw++, _m4);
    }
  }
  snowDrops.count = ns; waterDrops.count = nw;
  snowDrops.instanceMatrix.needsUpdate = waterDrops.instanceMatrix.needsUpdate = true;
}

// 내리는 눈 (주기 20초에 정확히 맞춘 낙하 속도 → 루프 이음매 없음)
const SNOW_BOX = { x0: -16, x1: 16, y: 11, z0: -9, z1: 13 };
const flakes = (() => {
  const n = CONFIG.quality.snowflakes, r = rng(CONFIG.seed + 7);
  const pos = new Float32Array(n * 3), data = [];
  for (let i = 0; i < n; i++) data.push({ x: lerp(SNOW_BOX.x0, SNOW_BOX.x1, r()), y: r() * SNOW_BOX.y, z: lerp(SNOW_BOX.z0, SNOW_BOX.z1, r()), k: 1 + Math.floor(r() * 2), m: 1 + Math.floor(r() * 3), ph: r() * TAU });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), grd = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.55, 'rgba(255,255,255,0.95)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = grd; x.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.PointsMaterial({ size: 0.09, map: tex, transparent: true, depthWrite: false, color: 0xffffff });
  const pts = new THREE.Points(g, mat);
  pts.frustumCulled = false;
  scene.add(pts);
  return { pts, data, pos };
})();
function updateSnow(t) {
  const { data, pos } = flakes, H = SNOW_BOX.y;
  for (let i = 0; i < data.length; i++) {
    const d = data[i];
    let y = (d.y - (d.k * H / T_LOOP) * t) % H; if (y < 0) y += H;
    pos[i * 3] = d.x + 0.35 * Math.sin((TAU * d.m * t) / T_LOOP + d.ph);
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = d.z + 0.25 * Math.cos((TAU * d.m * t) / T_LOOP + d.ph);
  }
  flakes.pts.geometry.attributes.position.needsUpdate = true;
}

// ---------------------------------------------------------------------------
// 카메라 연출 (샷 리스트 + 사건 기반 흔들림)
// ---------------------------------------------------------------------------
const L3 = (a, b, k) => V3(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));
const SHOTS = [
  { name: '① 설정 와이드', t0: 0, t1: 3.0, fov: 40, f: (t, k) => [L3([-3.2, 3.4, 13.5], [-2.2, 2.9, 11.8], k), L3([-2.2, 0.75, 0], [-1.6, 0.75, 0], k)] },
  { name: '② 발견 클로즈업', t0: 3.0, t1: 5.0, fov: 34, f: (t, k) => [L3([-0.75, 1.55, 4.4], [-1.15, 1.45, 3.7], k), L3([-3.25, 0.95, 0], [-3.3, 1.0, 0], k)], zoom: [[3.35, -4]] },
  { name: '③ 살금살금 사이드', t0: 5.0, t1: 8.0, fov: 40, f: (t, k) => [L3([-1.3, 1.45, 7.0], [-0.6, 1.35, 6.3], k), L3([-1.0, 0.65, 0], [-0.4, 0.65, 0], k)] },
  { name: '④ 다이빙 로우앵글', t0: 8.0, t1: 9.35, fov: 44, f: (t, k) => [L3([-0.3, 0.42, 4.7], [0.1, 0.42, 4.5], k), L3([0.6, 0.95, 0], [0.9, 0.85, 0], k)] },
  { name: '⑤ 미끄럼 트래킹', t0: 9.35, t1: 11.0, fov: 40, f: (t) => { const px = clamp(slideX(Math.min(t, 10.6)), 2, 5.8); return [V3(px + 0.4, 1.5, 5.8), V3(px + 1.3, 0.55, 0)]; } },
  { name: '⑥ 둔덕 미디엄', t0: 11.0, t1: 13.2, fov: 38, f: (t, k) => [L3([6.1, 1.4, 5.3], [6.0, 1.3, 4.5], k), L3([6.85, 0.75, 0], [6.15, 0.8, 0], k)] },
  { name: '⑦ 질주 와이드', t0: 13.2, t1: 14.25, fov: 40, f: (t, k) => [L3([4.8, 2.3, 8.6], [4.2, 2.2, 8.2], k), L3([3.8, 0.85, -0.3], [3.1, 0.85, -0.3], k)] },
  { name: '⑧ 잡았다! 정면', t0: 14.25, t1: 15.3, fov: 36, f: (t, k) => [L3([-0.35, 1.25, 2.6], [-0.15, 1.2, 2.35], k), V3(1.95, 0.8, 0)] },
  // 구멍 건너편(-z)에서 펭귄 정면을 잡음 — 구멍이 전경
  { name: '⑨ 저글링 역방향', t0: 15.3, t1: 17.2, fov: 42, f: (t, k) => [L3([-0.4, 2.5, -6.2], [0.0, 2.2, -5.6], k), L3([1.8, 0.9, -0.7], [1.65, 0.65, -1.3], k)] },
  { name: '⑩ 물벼락 투샷', t0: 17.2, t1: 18.7, fov: 40, f: (t, k) => [L3([4.6, 1.15, -1.5], [4.35, 1.1, -1.55], k), V3(1.58, 0.8, -1.62)] },
  { name: '⑪ 엔딩 풀백', t0: 18.7, t1: 20.0, fov: 40, f: (t, k) => [L3([1.3, 1.1, -3.9], [0.2, 4.2, -9.0], k), L3([1.65, 0.6, -1.0], [1.6, 0.4, -1.4], k)] },
];
const SHAKES = [[3.78, 0.025], [8.5, 0.05], [10.6, 0.16], [12.45, 0.04], [15.72, 0.03], [16.55, 0.05], [17.75, 0.03], [18.88, 0.03]];
let currentShot = SHOTS[0];
function updateCamera(t) {
  const shot = SHOTS.find((s) => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  currentShot = shot;
  const k = sm(seg(t, shot.t0, shot.t1));
  const [pos, look] = shot.f(t, k);
  let amp = 0;
  for (const [ts, a] of SHAKES) if (t >= ts) amp += a * Math.exp(-(t - ts) * 9);
  pos.add(V3(Math.sin(t * 91) * amp, Math.sin(t * 77 + 1) * amp, 0));
  look.add(V3(Math.sin(t * 83 + 2) * amp * 0.5, Math.sin(t * 69) * amp * 0.5, 0));
  let fov = shot.fov;
  for (const [tz, d] of shot.zoom || []) fov += d * eBack(seg(t, tz, tz + 0.25)) * (t >= tz ? 1 : 0);
  camera.fov = fov;
  camera.position.copy(pos);
  camera.lookAt(look);
  camera.updateProjectionMatrix();
}

// ---------------------------------------------------------------------------
// 화면 글자 (한국어 말풍선 / 의성어)
// ---------------------------------------------------------------------------
const MOUND_TOP = V3(W.mound.x - 0.4, W.mound.r * W.mound.sy + 0.35, W.mound.z);
const fishAnchor = () => FG.root.getWorldPosition(V3()).add(V3(0, 0.4, 0));
const headAnchor = (dy = 0) => () => PG.headTop.getWorldPosition(V3()).add(V3(0, dy, 0));
const TEXTS = [
  { t0: 0.25, t1: 2.85, html: '<div class="t1">배고픈 꼬마 펭귄</div><div class="t2">~ 생선 대작전 ~</div>', cls: 'title', screen: [0.5, 0.2] },
  { t0: 3.35, t1: 4.3, html: '!', cls: 'shout', a: headAnchor(0.05) },
  { t0: 4.05, t1: 4.9, html: '꼬르륵~', cls: 'bubble small', a: () => PG.belly.getWorldPosition(V3()).add(V3(0.2, 0.05, 0.4)) },
  { t0: 5.2, t1: 6.2, html: '살금… 살금…', cls: 'bubble small', a: headAnchor(0.05) },
  { t0: 6.27, t1: 6.85, html: '헉!', cls: 'shout small yellow', a: headAnchor(0.05) },
  { t0: 8.18, t1: 8.95, html: '휙!', cls: 'shout blue', a: fishAnchor },
  { t0: 10.6, t1: 11.25, html: '퍽!', cls: 'shout', a: () => MOUND_TOP.clone().add(V3(0, 0.25, 0)) },
  { t0: 11.2, t1: 11.95, html: '읍읍!!', cls: 'bubble small', a: () => MOUND_TOP.clone() },
  { t0: 14.55, t1: 15.25, html: '잡았다!', cls: 'bubble', a: headAnchor(0.08) },
  { t0: 15.35, t1: 16.2, html: '어? 어어?!', cls: 'bubble', a: headAnchor(0.15) },
  { t0: 16.5, t1: 17.05, html: '으아앗!', cls: 'shout small yellow', a: headAnchor(0.1) },
  { t0: 16.55, t1: 17.2, html: '풍덩!', cls: 'shout blue', a: () => HOLE_P.clone().add(V3(0, 0.9, -0.3)) },
  { t0: 17.7, t1: 18.05, html: '퓨웃!', cls: 'shout small blue', a: () => FG.mouth.getWorldPosition(V3()).add(V3(0, 0.35, -0.2)) },
  { t0: 18.02, t1: 18.55, html: '메롱~', cls: 'bubble small', a: fishAnchor },
  { t0: 19.15, t1: 19.95, html: '꼬르륵…', cls: 'bubble small', a: () => PG.headTop.getWorldPosition(V3()).add(V3(-0.85, -0.25, 0)) },
];
for (const T of TEXTS) {
  const el = document.createElement('div');
  el.className = 'tx ' + T.cls;
  el.innerHTML = T.html;
  fxLayer.appendChild(el);
  T.el = el;
}
function updateTexts(t) {
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const T of TEXTS) {
    const on = t >= T.t0 && t <= T.t1;
    if (!on) { T.el.style.opacity = '0'; continue; }
    const kin = seg(t, T.t0, T.t0 + 0.24), kout = seg(t, T.t1 - 0.16, T.t1);
    const sc = Math.max(0, eBack(kin)) * (1 - 0.3 * kout);
    let x, y;
    if (T.screen) { x = T.screen[0] * w; y = T.screen[1] * h; }
    else {
      const p = T.a().clone().project(camera);   // project()는 벡터를 덮어쓰므로 복사본 사용
      if (p.z > 1) { T.el.style.opacity = '0'; continue; }
      x = (p.x * 0.5 + 0.5) * w; y = (-p.y * 0.5 + 0.5) * h;
    }
    const rot = (T.cls.includes('shout') ? -6 : 0) + 3 * Math.sin(t * 7 + T.t0);
    const ty = T.screen ? '-50%' : '-100%';
    T.el.style.opacity = String(1 - kout);
    T.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, ${ty}) scale(${sc.toFixed(3)}) rotate(${rot.toFixed(2)}deg)`;
  }
}

// ---------------------------------------------------------------------------
// 루프 / 디버그
// ---------------------------------------------------------------------------
const DEBUG = Q.get('debug') === '1';
let fixedT = Q.has('t') ? clamp(parseFloat(Q.get('t')) || 0, 0, T_LOOP - 1e-3) : null;
let paused = fixedT !== null, freeCam = false, waterDebug = false, clay = Q.get('clay') === '1', outlines = true;
setClay(clay);
let controls = null;
let tShown = fixedT ?? 0;
const t0 = performance.now();
let pauseOffset = 0, pauseStart = 0;

function frame(t) {
  applyPenguin(penguinState(t), t);
  PG.root.updateMatrixWorld(true);
  applyFish(fishState(t, PG.hold.getWorldPosition(V3())));
  bigMound.scale.y = W.mound.sy * (1 - 0.14 * spring(t - 10.6, 22, 5) - 0.08 * spring(t - 11.97, 22, 6));
  bigMound.scale.x = bigMound.scale.z = 1 + 0.05 * spring(t - 10.6, 22, 5);
  for (const c of clouds) c.position.x = c.userData.x0 + 2.5 * Math.sin((TAU * t) / T_LOOP + c.userData.ph);
  waterMat.uniforms.uTime.value = t;
  updateParticles(t);
  updateSnow(t);
  if (!freeCam) updateCamera(t);
  else controls.update();
  scene.updateMatrixWorld();
  updateTexts(t);
  const fade = Math.max(1 - smr(t, 0.0, 0.45), smr(t, 19.5, 20.0));
  fadeEl.style.opacity = fade.toFixed(3);
  renderer.render(scene, camera);
  if (DEBUG) {
    hud.textContent = `t = ${t.toFixed(2)} / ${T_LOOP}s   샷: ${currentShot.name}${paused ? '  [일시정지]' : ''}
seed ${CONFIG.seed}  clay:${clay ? 'on' : 'off'}  outline:${outlines ? 'on' : 'off'}  water-field:${waterDebug ? 'on' : 'off'}  cam:${freeCam ? 'free' : 'shot'}
Space 일시정지 · ←/→ ±0.1s · Shift ±1s · C 클레이 · O 외곽선 · M 물 필드 · V 자유카메라 · 1-9,0 샷 점프`;
  }
}

function loop() {
  let t;
  if (paused) t = tShown;
  else {
    t = (((performance.now() - t0 - pauseOffset) / 1000) % T_LOOP + T_LOOP) % T_LOOP;
    tShown = t;
  }
  frame(t);
}
renderer.setAnimationLoop(loop);

if (DEBUG) {
  hud.style.display = 'block';
  window.addEventListener('keydown', (e) => {
    const now = performance.now();
    const setT = (nt) => {
      tShown = ((nt % T_LOOP) + T_LOOP) % T_LOOP;
      pauseOffset = now - t0 - tShown * 1000;
      if (paused) pauseStart = now;
    };
    if (e.code === 'Space') {
      paused = !paused;
      if (!paused) setT(tShown);
      e.preventDefault();
    } else if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') {
      const d = (e.shiftKey ? 1 : 0.1) * (e.code === 'ArrowRight' ? 1 : -1);
      setT(tShown + d);
    } else if (e.code === 'KeyC') { clay = !clay; setClay(clay); }
    else if (e.code === 'KeyO') { outlines = !outlines; setOutlineWidthAll(outlines); }
    else if (e.code === 'KeyM') { waterDebug = !waterDebug; waterMat.uniforms.uDebug.value = waterDebug ? 1 : 0; }
    else if (e.code === 'KeyV') {
      freeCam = !freeCam;
      if (freeCam && !controls) { controls = new OrbitControls(camera, renderer.domElement); controls.target.set(1, 0.6, -0.5); }
      if (controls) controls.enabled = freeCam;
      stage.style.pointerEvents = freeCam ? 'auto' : '';
    } else if (/^Digit\d$/.test(e.code)) {
      const i = (parseInt(e.code.slice(5)) + 9) % 10;
      if (SHOTS[i]) setT(SHOTS[i].t0 + 0.01);
    }
  });
}
// 검증용 훅
window.__scene = { setTime: (t) => { paused = true; tShown = t; frame(t); }, shots: SHOTS, config: CONFIG };
