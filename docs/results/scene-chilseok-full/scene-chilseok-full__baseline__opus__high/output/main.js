// 오작교 — 칠석 20초 실시간 장면 (three.js r170)
// 수묵 담채: 툰 셰이딩 + 먹선(인버티드 헐) + 한지 후처리. 모든 상태는 루프 시간 t(0–20초)의 함수.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

THREE.ColorManagement.enabled = false; // 색 값을 "그림 물감 값" 그대로 쓴다

// ───────────────────────── 기본 유틸 ─────────────────────────
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const DEG = Math.PI / 180;
let _seed = 20240807;
const rnd = () => { _seed = (_seed * 16807) % 2147483647; return (_seed - 1) / 2147483646; };
const gauss = () => { let u = 0; while (u === 0) u = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd()); };
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

const params = new URLSearchParams(location.search);
const FIXED_T = params.has('t') ? parseFloat(params.get('t')) : null;
const DEBUG = params.has('debug');

// ───────────────────────── 타임라인 (콘티) ─────────────────────────
const DUR = 20;
const SHOTS = [
  { id: 1, start: 0, end: 5, mm: 20 },
  { id: 2, start: 5, end: 10, mm: 35 },
  { id: 3, start: 10, end: 12, mm: 50 },
  { id: 4, start: 12, end: 14, mm: 50 },
  { id: 5, start: 14, end: 18, mm: 40 },
  { id: 6, start: 18, end: 20, mm: 24 },
];
const DISSOLVE = [4.7, 5.3]; // 숏1→2 디졸브, 중심 5.0초
const shotIdAt = (t) => { for (const s of SHOTS) if (t < s.end) return s.id; return 6; };

// 하늘 회전(회전수). 숏1에서 타임랩스로 빨라지고, 나머지 15초는 느리게 흘러 20초에 정확히 한 바퀴.
const SKY_B = 1 / 90;                      // 기본 4°/s
const SKY_P = (300 / 360 - 5 * SKY_B) / 2.5; // 숏1 동안 300°
function skyRev(t) {
  if (t < 5) return SKY_B * t + SKY_P * (t / 2 - (5 / (4 * Math.PI)) * Math.sin(2 * Math.PI * t / 5));
  return SKY_B * t + 2.5 * SKY_P;
}
// 구름 흐름(주기 단위). 숏1 동안 0.8주기, 나머지 0.2주기 → 20초에 정확히 1주기.
function cloudRev(t) {
  const b = 0.2 / 20;                                  // 기본 속도
  const p = (0.8 - 5 * b) / 2.5;                       // 숏1 가속분
  if (t < 5) return b * t + p * (t / 2 - (5 / (4 * Math.PI)) * Math.sin(2 * Math.PI * t / 5));
  return b * t + 2.5 * p;
}

// 다리(아치) 높이
const BR_L = 6.8;
const deckY = (x) => { const u = x / BR_L; return Math.abs(u) >= 1 ? 0 : 0.9 * (1 - u * u); };

// 걷기: 두 사람 모두 같은 함수(같은 박자). 0.5초마다 한 걸음 → 12초·14초 컷이 정확히 발 디딤에 떨어진다.
const WALK = { start: 5.4, v: 1.0, tA: 14.58, D: 0.8, step: 0.5 };
function walkDist(t) {
  if (t <= 10) return 0;
  if (t <= WALK.tA) return WALK.v * (t - 10);
  const tau = Math.min(t - WALK.tA, WALK.D);
  return WALK.v * (WALK.tA - 10) + WALK.v * tau - WALK.v * tau * tau / (2 * WALK.D);
}

// ───────────────────────── 렌더러 ─────────────────────────
const stage = document.getElementById('stage');
const hud = document.getElementById('hud');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
} catch (e) {
  document.getElementById('err').style.display = 'flex';
  throw e;
}
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.setClearColor(0x0b1022, 1);
stage.appendChild(renderer.domElement);
const mkRT = () => new THREE.WebGLRenderTarget(16, 16, { samples: 4, depthBuffer: true });
const rtA = mkRT(), rtB = mkRT();

const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.05, 4000);
camera.filmGauge = 36; // 풀프레임 36mm 가로 기준 → 16:9에서 세로 20.25mm
const scene = new THREE.Scene();

// ───────────────────────── 공용 유니폼 ─────────────────────────
const U = {
  uTime: { value: 0 },
  uRes: { value: new THREE.Vector2(1920, 1080) },
  uPx: { value: 1 },
  uOutlinePx: { value: 2.0 },
  uMoonDir: { value: V3(0.62, 0.62, 0.25).normalize() },
  uMoonCol: { value: V3(0.74, 0.84, 1.0) },
  uMoonInt: { value: 1 },
  uLanternPos: { value: V3(-5.9, 2.15, -1.15) },
  uLanternCol: { value: V3(1.0, 0.6, 0.28) },
  uLanternInt: { value: 1 },
  uAmbient: { value: V3(0.34, 0.37, 0.5) },
  uRim: { value: 0.5 },
  uFogCol: { value: V3(0.13, 0.17, 0.32) },
  uFogDen: { value: 0.0026 },
};

// ───────────────────────── GLSL 공통 ─────────────────────────
const NOISE = /* glsl */`
#define TAU20 0.3141592653
float hash13(vec3 p3){ p3 = fract(p3*0.1031); p3 += dot(p3, p3.zyx+31.32); return fract((p3.x+p3.y)*p3.z); }
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*0.1031); p3 += dot(p3, p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
float vnoise2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x), mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x), f.y); }
float vnoise3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(hash13(i),hash13(i+vec3(1,0,0)),f.x), mix(hash13(i+vec3(0,1,0)),hash13(i+vec3(1,1,0)),f.x), f.y),
             mix(mix(hash13(i+vec3(0,0,1)),hash13(i+vec3(1,0,1)),f.x), mix(hash13(i+vec3(0,1,1)),hash13(i+vec3(1,1,1)),f.x), f.y), f.z); }
float fbm2(vec2 p){ float s=0.0, a=0.5; for(int i=0;i<3;i++){ s+=a*vnoise2(p); p=p*2.03+vec2(17.1,9.3); a*=0.5; } return s/0.875; }
float fbm3(vec3 p){ float s=0.0, a=0.5; for(int i=0;i<3;i++){ s+=a*vnoise3(p); p=p*2.03+vec3(17.1,9.3,4.7); a*=0.5; } return s/0.875; }
`;
const LIGHT_UNI = /* glsl */`
uniform vec3 uMoonDir; uniform vec3 uMoonCol; uniform float uMoonInt;
uniform vec3 uLanternPos; uniform vec3 uLanternCol; uniform float uLanternInt;
uniform vec3 uAmbient; uniform float uRim; uniform vec3 uFogCol; uniform float uFogDen;
`;

// ───────────────────────── 툰 + 먹선 재질 ─────────────────────────
const TOON_VS = /* glsl */`
${NOISE}
uniform float uTime; uniform vec2 uRes; uniform float uOutlinePx;
uniform float uCloth; uniform vec4 uClothP; uniform vec3 uWindL; uniform float uGait;
varying vec3 vPosW; varying vec3 vNrmW;
#ifdef RIBBON
attribute float aU; attribute float aV;
uniform vec3 rA; uniform vec3 rDir; uniform vec3 rSide; uniform vec4 rP; // 길이, 폭, 위상, 진폭
varying float vRV;
vec3 ribbonP(float u){
  vec3 n = normalize(cross(rDir, rSide));
  float w1 = sin(uTime*6.0 - u*7.0 + rP.z);
  float w2 = sin(uTime*4.3 - u*4.5 + rP.z*1.7);
  vec3 p = rA + rDir*(u*rP.x) + vec3(0.0,-1.0,0.0)*u*u*rP.x*0.12;
  p += n * w1 * rP.w * u + rSide * w2 * rP.w * 0.6 * u;
  return p;
}
#endif
vec3 clothDeform(vec3 p){
  float w = clamp((uClothP.x - p.y)/uClothP.y, 0.0, 1.0);
  float w2 = w*w;
  float ang = atan(p.x, p.z);
  vec3 d = uWindL * w2 * uClothP.z * (0.75 + 0.25*sin(uTime*5.0 + p.y*5.0 + ang*2.0));
  vec2 rad = p.xz / max(length(p.xz), 1e-4);
  d.xz += rad * sin(ang*7.0 + uTime*6.0 - p.y*9.0) * uClothP.w * w2;
  d.x += cos(uGait*3.14159265) * 0.03 * w2;
  return p + d*uCloth;
}
void main(){
#ifdef RIBBON
  vec3 p = ribbonP(aU);
  vec3 pu = ribbonP(min(aU+0.02,1.0)) - ribbonP(max(aU-0.02,0.0));
  vec3 nrm = normalize(cross(pu, rSide));
  p += rSide * aV * rP.y * (1.0 - 0.35*aU);
  vRV = aV;
#else
  vec3 p = uCloth > 0.0 ? clothDeform(position) : position;
  vec3 nrm = normal;
#endif
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vPosW = wp.xyz;
  vNrmW = normalize(mat3(modelMatrix) * nrm);
  vec4 mv = viewMatrix * wp;
  gl_Position = projectionMatrix * mv;
#ifdef OUTLINE
  vec3 nV = mat3(viewMatrix) * vNrmW;
  vec2 dir = nV.xy; float l = length(dir); dir = l > 1e-4 ? dir / l : vec2(0.0);
  float wob = 0.5 + 1.0 * vnoise3(wp.xyz * 7.0);            // 붓의 굵기 변화
  float px = uOutlinePx * wob * clamp(6.0 / -mv.z, 0.4, 1.15);
  gl_Position.xy += dir * px * 2.0 / uRes * gl_Position.w;
  gl_Position.z += 0.0015 * gl_Position.w;
#endif
}`;
const TOON_FS = /* glsl */`
${NOISE}
${LIGHT_UNI}
uniform vec3 uColor; uniform float uFade; uniform float uEmissive; uniform float uSeed;
varying vec3 vPosW; varying vec3 vNrmW;
#ifdef RIBBON
varying float vRV;
#endif
float band(float d){ return smoothstep(-0.03, 0.06, d)*0.62 + smoothstep(0.42, 0.52, d)*0.38; }
void main(){
  if (uFade > 0.0) { float dn = fbm3(vPosW*4.0 + uSeed); if (dn < uFade*1.2 - 0.1) discard; }
  vec3 N = normalize(vNrmW); if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 lv = uLanternPos - vPosW; float ld = length(lv); lv /= ld;
  float dm = dot(N, uMoonDir), dl = dot(N, lv);
  float att = uLanternInt / (1.0 + ld*ld*0.12);
  vec3 lit = uMoonCol*uMoonInt*band(dm)*0.72 + uLanternCol*att*band(dl)*0.8;
  vec3 col = uColor * (uAmbient + lit);
  float fr = 1.0 - max(dot(N, V), 0.0);
  float rimM = smoothstep(0.52, 0.72, fr);
  float bm = clamp(dot(-V, uMoonDir)*0.5 + 0.5, 0.0, 1.0) * smoothstep(-0.35, 0.15, dm);
  float bl = clamp(dot(-V, lv)*0.5 + 0.5, 0.0, 1.0) * smoothstep(-0.35, 0.15, dl);
  col += uRim * rimM * (uMoonCol*uMoonInt*bm*0.55 + uLanternCol*min(att*2.5, 1.2)*bl*0.6);
  col *= 0.9 + 0.18*vnoise3(vPosW*22.0);          // 안료 입자
  col *= 0.93 + 0.12*vnoise3(vPosW*2.5 + uSeed);  // 번짐 얼룩
  col = mix(col, uColor*1.12, uEmissive);
#ifdef RIBBON
  col = mix(col, vec3(0.05,0.05,0.08), smoothstep(0.78, 0.97, abs(vRV)));
#endif
  float fd = length(cameraPosition - vPosW);
  col = mix(col, uFogCol, 1.0 - exp(-fd*uFogDen));
  gl_FragColor = vec4(col, 1.0);
}`;
const OUT_FS = /* glsl */`
${NOISE}
uniform float uFade; uniform float uSeed; uniform vec3 uFogCol; uniform float uFogDen;
varying vec3 vPosW;
void main(){
  if (uFade > 0.0) { float dn = fbm3(vPosW*4.0 + uSeed); if (dn < uFade*1.2 - 0.1) discard; }
  vec3 col = vec3(0.035, 0.035, 0.06);
  float fd = length(cameraPosition - vPosW);
  col = mix(col, uFogCol, 1.0 - exp(-fd*uFogDen*1.3));
  gl_FragColor = vec4(col, 1.0);
}`;

function makeMat(color, o = {}) {
  const uniforms = {
    uTime: U.uTime, uRes: U.uRes, uOutlinePx: U.uOutlinePx,
    uMoonDir: U.uMoonDir, uMoonCol: U.uMoonCol, uMoonInt: U.uMoonInt,
    uLanternPos: U.uLanternPos, uLanternCol: U.uLanternCol, uLanternInt: U.uLanternInt,
    uAmbient: U.uAmbient, uRim: U.uRim, uFogCol: U.uFogCol, uFogDen: U.uFogDen,
    uColor: { value: new THREE.Color(color) },
    uFade: o.fade || { value: 0 },
    uEmissive: { value: o.emissive || 0 },
    uSeed: { value: rnd() * 20 },
    uCloth: { value: o.clothP ? 1 : 0 },
    uClothP: { value: o.clothP || new THREE.Vector4(0, 1, 0, 0) },
    uWindL: o.wind || { value: V3() },
    uGait: o.gait || { value: 0 },
  };
  let defines = {};
  if (o.ribbon) {
    Object.assign(uniforms, {
      rA: { value: o.ribbon.a }, rDir: { value: V3(0, -1, 0) }, rSide: { value: V3(1, 0, 0) },
      rP: { value: new THREE.Vector4(o.ribbon.len, o.ribbon.wid, rnd() * 6, o.ribbon.amp || 0.05) },
    });
    defines = { RIBBON: '' };
  }
  const mat = new THREE.ShaderMaterial({ uniforms, defines, vertexShader: TOON_VS, fragmentShader: TOON_FS,
    side: o.double ? THREE.DoubleSide : THREE.FrontSide });
  const out = o.ribbon ? null : new THREE.ShaderMaterial({ uniforms, defines: { OUTLINE: '' },
    vertexShader: TOON_VS, fragmentShader: OUT_FS, side: THREE.BackSide });
  return { mat, out, uniforms };
}

const smoothCache = new Map();
function outlineGeo(g) {
  if (!smoothCache.has(g)) {
    let c = g.clone();
    for (const k of Object.keys(c.attributes)) if (k !== 'position') c.deleteAttribute(k);
    c = mergeVertices(c, 1e-4);
    c.computeVertexNormals();
    smoothCache.set(g, c);
  }
  return smoothCache.get(g);
}
function addPart(parent, geo, m, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], outline = true) {
  const mesh = new THREE.Mesh(geo, m.mat);
  mesh.position.set(p[0], p[1], p[2]); mesh.rotation.set(r[0], r[1], r[2]); mesh.scale.set(s[0], s[1], s[2]);
  mesh.frustumCulled = false;
  if (outline && m.out) { const o = new THREE.Mesh(outlineGeo(geo), m.out); o.frustumCulled = false; mesh.add(o); }
  parent.add(mesh);
  return mesh;
}
const geoCache = {};
const SPH = new THREE.SphereGeometry(1, 22, 16);
const HALF_SPH = new THREE.SphereGeometry(1, 22, 10, 0, Math.PI * 2, 0, Math.PI * 0.55);
const cyl = (rt, rb, h, seg = 14, open = false) => {
  const k = [rt, rb, h, seg, open].join('_');
  return geoCache[k] || (geoCache[k] = new THREE.CylinderGeometry(rt, rb, h, seg, 1, open));
};
const lathe = (pts, seg = 28) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
function ribbonGeo(seg = 24) {
  const g = new THREE.BufferGeometry(); const pos = [], aU = [], aV = [], idx = [];
  for (let i = 0; i <= seg; i++) for (const v of [-1, 1]) { pos.push(0, 0, 0); aU.push(i / seg); aV.push(v); }
  for (let i = 0; i < seg; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aU', new THREE.Float32BufferAttribute(aU, 1));
  g.setAttribute('aV', new THREE.Float32BufferAttribute(aV, 1));
  g.setIndex(idx);
  return g;
}
const RIBBON_GEO = ribbonGeo();

// ───────────────────────── 인물 ─────────────────────────
function makeHead(parent, m, female) {
  const head = new THREE.Group(); head.position.set(0, 1.6, 0.0); parent.add(head);
  addPart(head, SPH, m.skin, [0, 0, 0], [0, 0, 0], [0.108, 0.125, 0.114]);
  addPart(head, HALF_SPH, m.hair, [0, 0.012, -0.006], [-0.3, 0, 0], [0.117, 0.13, 0.122]);
  addPart(head, SPH, m.hair, [-0.052, 0.014, 0.096], [0, -0.45, 0], [0.017, 0.009, 0.012], false);
  addPart(head, SPH, m.hair, [0.052, 0.014, 0.096], [0, 0.45, 0], [0.017, 0.009, 0.012], false);
  addPart(head, SPH, m.skin, [0, -0.02, 0.112], [0, 0, 0], [0.016, 0.022, 0.018], false);
  if (!female) {
    addPart(head, SPH, m.skin, [0.104, -0.01, 0], [0, 0, 0], [0.014, 0.026, 0.02], [1, 1, 1], false);
    addPart(head, SPH, m.skin, [-0.104, -0.01, 0], [0, 0, 0], [0.014, 0.026, 0.02], [1, 1, 1], false);
  } else {
    addPart(head, HALF_SPH, m.hair, [0, -0.005, -0.012], [-0.62, 0, 0], [0.119, 0.13, 0.124]); // 귀를 덮는 가르마 머리
  }
  if (female) {
    addPart(head, SPH, m.hair, [0, -0.035, -0.125], [0, 0, 0], [0.072, 0.058, 0.058]);       // 쪽머리
    addPart(head, cyl(0.007, 0.007, 0.24, 8), m.gold, [0, -0.03, -0.13], [0, 0, Math.PI / 2]); // 비녀
    addPart(head, SPH, m.red, [0.0, -0.005, 0.105], [0, 0, 0], [0.012, 0.006, 0.004], false); // 입술
  } else {
    addPart(head, SPH, m.hair, [0, 0.155, -0.01], [0, 0, 0], [0.036, 0.05, 0.036]);           // 상투
    addPart(head, cyl(0.119, 0.121, 0.035, 22, true), m.hairD, [0, 0.045, 0], [-0.08, 0, 0], [1, 1, 1]); // 망건
  }
  return head;
}
function makeArms(rig, body, m, sleeve, cuff, wide) {
  for (const s of [1, -1]) {
    const sh = new THREE.Group(); sh.position.set(s * 0.215, 1.37, 0); body.add(sh);
    addPart(sh, cyl(0.06, wide ? 0.085 : 0.072, 0.3), sleeve, [0, -0.15, 0]);
    const el = new THREE.Group(); el.position.set(0, -0.3, 0); sh.add(el);
    addPart(el, cyl(0.075, wide ? 0.1 : 0.085, 0.24), sleeve, [0, -0.11, 0]);
    if (cuff) addPart(el, cyl(0.1, 0.104, 0.05), cuff, [0, -0.215, 0]);
    addPart(el, SPH, m.skin, [0, -0.28, 0.005], [0, 0, 0], [0.038, 0.05, 0.04]);
    rig.shoulders.push(sh); rig.elbows.push(el);
  }
}
function addRibbon(rig, body, color, o) {
  const m = makeMat(color, { fade: rig.fade, double: true, ribbon: { a: o.a, len: o.len, wid: o.wid, amp: o.amp } });
  const mesh = new THREE.Mesh(RIBBON_GEO, m.mat); mesh.frustumCulled = false; body.add(mesh);
  rig.ribbons.push({ u: m.uniforms, droop: o.droop ?? 0.7, k: o.k ?? 1 });
}

function buildGyeonu() {
  const rig = { root: new THREE.Group(), body: new THREE.Group(), fade: { value: 0 }, gait: { value: 0 },
    wind: { value: V3() }, hips: [], knees: [], shoulders: [], elbows: [], ribbons: [], feet: [] };
  const O = { fade: rig.fade, gait: rig.gait, wind: rig.wind };
  const m = {
    jacket: makeMat('#c38f48', { ...O, clothP: new THREE.Vector4(1.0, 0.25, 0.05, 0.006) }),
    sleeve: makeMat('#c38f48', O),
    trousers: makeMat('#d7b47c', O),
    vest: makeMat('#2c5b9e', { ...O, double: true, clothP: new THREE.Vector4(1.18, 0.62, 0.16, 0.018) }),
    sash: makeMat('#1d3a72', O),
    skin: makeMat('#efd1ab', O), hair: makeMat('#141419', O), hairD: makeMat('#202028', { ...O, double: true }),
    straw: makeMat('#8a6a3c', O), white: makeMat('#ebe5d4', O),
  };
  rig.root.add(rig.body);
  for (const s of [1, -1]) {
    const hip = new THREE.Group(); hip.position.set(s * 0.1, 0.86, 0); rig.body.add(hip);
    addPart(hip, cyl(0.092, 0.082, 0.46), m.trousers, [0, -0.23, 0]);
    const knee = new THREE.Group(); knee.position.set(0, -0.45, 0); hip.add(knee);
    addPart(knee, cyl(0.078, 0.06, 0.3), m.trousers, [0, -0.13, 0]);
    addPart(knee, cyl(0.056, 0.05, 0.12), m.white, [0, -0.31, 0]);
    addPart(knee, SPH, m.straw, [0, -0.39, 0.045], [0, 0, 0], [0.055, 0.04, 0.12]);
    rig.hips.push(hip); rig.knees.push(knee);
  }
  addPart(rig.body, lathe([[0, 0.8], [0.2, 0.8], [0.205, 0.9], [0.19, 1.05], [0.18, 1.2], [0.185, 1.32], [0.15, 1.41], [0.07, 1.46], [0, 1.46]]), m.jacket);
  addPart(rig.body, lathe([[0.27, 0.6], [0.25, 0.78], [0.225, 0.96], [0.205, 1.15], [0.2, 1.3], [0.165, 1.4], [0.1, 1.445]]), m.vest);
  addPart(rig.body, new THREE.TorusGeometry(0.212, 0.03, 8, 28), m.sash, [0, 1.0, 0], [Math.PI / 2, 0, 0]);
  addPart(rig.body, cyl(0.048, 0.055, 0.12), m.skin, [0, 1.48, 0]);
  makeHead(rig.body, m, false);
  makeArms(rig, rig.body, m, m.sleeve, null, true);
  addRibbon(rig, rig.body, '#1d3a72', { a: V3(0.09, 1.0, -0.2), len: 0.5, wid: 0.045, amp: 0.05, droop: 0.9 });
  addRibbon(rig, rig.body, '#24467f', { a: V3(0.14, 0.99, -0.18), len: 0.42, wid: 0.04, amp: 0.05, droop: 0.9 });
  return rig;
}

function buildJiknyeo() {
  const rig = { root: new THREE.Group(), body: new THREE.Group(), fade: { value: 0 }, gait: { value: 0 },
    wind: { value: V3() }, hips: [], knees: [], shoulders: [], elbows: [], ribbons: [], feet: [] };
  const O = { fade: rig.fade, gait: rig.gait, wind: rig.wind };
  const m = {
    skirt: makeMat('#eab4bd', { ...O, clothP: new THREE.Vector4(1.12, 1.12, 0.15, 0.02) }),
    jeogori: makeMat('#f3efe6', O),
    sleeve: makeMat('#f3efe6', O),
    cuff: makeMat('#d98c9b', O),
    skin: makeMat('#f2d8b8', O), hair: makeMat('#121217', O), gold: makeMat('#d8a838', O),
    red: makeMat('#b8322b', O), white: makeMat('#f6f3ec', O),
  };
  rig.root.add(rig.body);
  for (const s of [1, -1]) {
    const f = addPart(rig.root, SPH, m.white, [s * 0.08, 0.03, 0.02], [0, 0, 0], [0.045, 0.035, 0.1]);
    rig.feet.push(f);
  }
  addPart(rig.body, lathe([[0.365, 0.0], [0.355, 0.05], [0.33, 0.2], [0.28, 0.5], [0.22, 0.8], [0.17, 1.05], [0.145, 1.22], [0.0, 1.26]]), m.skirt);
  addPart(rig.body, lathe([[0, 1.14], [0.17, 1.14], [0.177, 1.22], [0.172, 1.33], [0.14, 1.41], [0.06, 1.455], [0, 1.455]]), m.jeogori);
  addPart(rig.body, cyl(0.046, 0.052, 0.12), m.skin, [0, 1.48, 0]);
  makeHead(rig.body, m, true);
  makeArms(rig, rig.body, m, m.sleeve, m.cuff, true);
  addRibbon(rig, rig.body, '#b8322b', { a: V3(0.05, 1.28, 0.17), len: 0.36, wid: 0.028, amp: 0.035, droop: 1.0, k: 0.6 }); // 고름
  addRibbon(rig, rig.body, '#d8a838', { a: V3(0.11, 1.12, 0.15), len: 0.26, wid: 0.018, amp: 0.02, droop: 1.2, k: 0.4 }); // 노리개
  addRibbon(rig, rig.body, '#f4dfe4', { a: V3(0.2, 1.36, -0.03), len: 1.0, wid: 0.05, amp: 0.09, droop: 0.38, k: 1.5 }); // 피백
  addRibbon(rig, rig.body, '#efd3da', { a: V3(-0.2, 1.36, -0.03), len: 0.92, wid: 0.05, amp: 0.09, droop: 0.38, k: 1.5 });
  return rig;
}

function buildOx() {
  const fade = { value: 0 }; const O = { fade };
  const m = { body: makeMat('#9c6d3e', O), dark: makeMat('#3a2c22', O), horn: makeMat('#ece2c6', O),
    muzzle: makeMat('#d6b083', O), eye: makeMat('#111114', O) };
  const root = new THREE.Group();
  addPart(root, SPH, m.body, [0, 0.95, 0], [0, 0, 0], [0.36, 0.38, 0.74]);
  addPart(root, SPH, m.body, [0, 1.13, 0.42], [0, 0, 0], [0.3, 0.27, 0.32]);
  addPart(root, SPH, m.body, [0, 1.02, 0.72], [0.4, 0, 0], [0.21, 0.25, 0.3]);
  const head = new THREE.Group(); head.position.set(0, 1.06, 0.92); root.add(head);
  addPart(head, SPH, m.body, [0, 0, 0.05], [0.55, 0, 0], [0.165, 0.19, 0.27]);
  addPart(head, SPH, m.muzzle, [0, -0.17, 0.24], [0.4, 0, 0], [0.13, 0.1, 0.1]);
  addPart(head, SPH, m.eye, [0.13, 0.05, 0.1], [0, 0, 0], [0.022, 0.025, 0.02], false);
  addPart(head, SPH, m.eye, [-0.13, 0.05, 0.1], [0, 0, 0], [0.022, 0.025, 0.02], false);
  for (const s of [1, -1]) {
    addPart(head, cyl(0.018, 0.04, 0.24, 10), m.horn, [s * 0.15, 0.17, -0.06], [-0.3, 0, -s * 1.05]);
    addPart(head, SPH, m.body, [s * 0.18, 0.08, -0.06], [0, 0, s * 0.4], [0.085, 0.03, 0.05]);
  }
  const legs = [];
  for (const [x, z] of [[0.2, 0.48], [-0.2, 0.48], [0.2, -0.48], [-0.2, -0.48]]) {
    const g = new THREE.Group(); g.position.set(x, 0.7, z); root.add(g);
    addPart(g, cyl(0.075, 0.06, 0.62), m.body, [0, -0.31, 0]);
    addPart(g, cyl(0.065, 0.07, 0.07), m.dark, [0, -0.64, 0]);
    legs.push(g);
  }
  const tail = new THREE.Group(); tail.position.set(0, 1.12, -0.72); root.add(tail);
  addPart(tail, cyl(0.015, 0.012, 0.6, 8), m.body, [0, -0.3, -0.03], [0.1, 0, 0]);
  addPart(tail, SPH, m.dark, [0, -0.62, -0.06], [0, 0, 0], [0.04, 0.08, 0.04]);
  return { root, head, tail, fade };
}

function buildLoom() {
  const fade = { value: 0 }; const O = { fade };
  const m = { wood: makeMat('#4c3627', O), cloth: makeMat('#f2e8e2', O), pink: makeMat('#e7b0ba', O) };
  const root = new THREE.Group();
  for (const s of [1, -1]) {
    addPart(root, cyl(0.03, 0.035, 1.5), m.wood, [s * 0.45, 0.75, 0.2], [0.25, 0, 0]);
    addPart(root, cyl(0.03, 0.035, 0.9), m.wood, [s * 0.45, 0.42, -0.25], [0, 0, 0]);
    addPart(root, cyl(0.03, 0.03, 1.1), m.wood, [s * 0.45, 0.25, 0.0], [Math.PI / 2, 0, 0]);
  }
  addPart(root, cyl(0.035, 0.035, 1.0), m.wood, [0, 1.42, 0.37], [0, 0, Math.PI / 2]);
  addPart(root, cyl(0.05, 0.05, 0.92), m.cloth, [0, 0.62, -0.28], [0, 0, Math.PI / 2]);
  const cloth = addPart(root, new THREE.BoxGeometry(0.82, 0.8, 0.01), m.cloth, [0, 1.02, 0.08], [0.33, 0, 0]);
  addPart(root, new THREE.BoxGeometry(0.82, 0.06, 0.012), m.pink, [0, 0.82, 0.02], [0.33, 0, 0], [1, 1, 1], false);
  void cloth;
  addPart(root, new THREE.BoxGeometry(0.6, 0.05, 0.3), m.wood, [0, 0.45, -0.7]);
  return { root, fade };
}

function buildLantern() {
  const fade = { value: 0 }; const O = { fade };
  const m = { wood: makeMat('#3b2a20', O), red: makeMat('#c9392b', { ...O, emissive: 0.85 }),
    blue: makeMat('#2a4f9b', { ...O, emissive: 0.3 }), cord: makeMat('#1b1b20', O) };
  const root = new THREE.Group(); // 기둥 밑동 기준
  addPart(root, cyl(0.035, 0.05, 2.5), m.wood, [0, 1.25, 0]);
  addPart(root, cyl(0.025, 0.025, 0.46), m.wood, [0.2, 2.42, 0], [0, 0, Math.PI / 2]);
  addPart(root, cyl(0.006, 0.006, 0.2, 6), m.cord, [0.35, 2.31, 0], [0, 0, 0], [1, 1, 1], false);
  const lan = new THREE.Group(); lan.position.set(0.35, 2.06, 0); root.add(lan);
  addPart(lan, cyl(0.11, 0.11, 0.24, 16), m.red, [0, 0, 0]);
  addPart(lan, cyl(0.116, 0.116, 0.05, 16), m.blue, [0, 0.14, 0]);
  addPart(lan, cyl(0.116, 0.116, 0.04, 16), m.blue, [0, -0.135, 0]);
  addPart(lan, new THREE.ConeGeometry(0.03, 0.12, 8), m.red, [0, -0.22, 0], [Math.PI, 0, 0]);
  return { root, lan, fade };
}

// 아트: 견우 / 직녀 / 소 / 베틀 / 청사초롱
const gyeonu = buildGyeonu(); scene.add(gyeonu.root);
const jiknyeo = buildJiknyeo(); scene.add(jiknyeo.root);
const ox = buildOx(); scene.add(ox.root);
ox.root.position.set(-6.3, deckY(-6.3), -0.35); ox.root.rotation.y = Math.PI / 2;
const loom = buildLoom(); scene.add(loom.root);
loom.root.position.set(6.35, deckY(6.35), -0.5); loom.root.rotation.y = -Math.PI / 2;
const lantern = buildLantern(); scene.add(lantern.root);
lantern.root.position.set(-6.25, deckY(-6.25), -1.15);
scene.updateMatrixWorld(true);
lantern.lan.getWorldPosition(U.uLanternPos.value);

// 등불 번짐(가산 원)
const glowMat = new THREE.ShaderMaterial({
  uniforms: { uInt: { value: 1 }, uCol: { value: V3(1.0, 0.62, 0.3) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv*2.0-1.0; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `${NOISE} uniform float uInt; uniform vec3 uCol; varying vec2 vUv;
    void main(){ float r = length(vUv); float n = vnoise2(vUv*3.0+4.0);
      float a = exp(-r*r*7.0)*0.5 + exp(-r*r*40.0)*0.5; a *= 0.8 + 0.4*n; a *= 1.0 - smoothstep(0.85,1.0,r);
      gl_FragColor = vec4(uCol*a*uInt, 1.0); }`,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
});
const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), glowMat);
glow.position.copy(U.uLanternPos.value); glow.renderOrder = 6; glow.frustumCulled = false; scene.add(glow);

// ───────────────────────── 하늘 · 은하수 · 별 ─────────────────────────
const POLE = V3(0, Math.sin(37.5 * DEG), -Math.cos(37.5 * DEG)).normalize();
const BAND_N = V3(1, 0.15, 0).normalize();     // 기준 자세(12초)에서 은하수 띠의 법선 — 북쪽 지평선에서 북극성 곁을 지난다
const BAND_A = V3(0, 0, -1);
const BAND_B = new THREE.Vector3().crossVectors(BAND_N, BAND_A).normalize();
const skyAngle = (t) => -(skyRev(t) - skyRev(12)) * Math.PI * 2;

const skyU = { uSkyInv: { value: new THREE.Matrix3() }, uBandN: { value: BAND_N }, uBandA: { value: BAND_A }, uBandInt: { value: 1 } };
const skyMat = new THREE.ShaderMaterial({
  uniforms: skyU,
  vertexShader: `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: /* glsl */`
    ${NOISE}
    uniform mat3 uSkyInv; uniform vec3 uBandN; uniform vec3 uBandA; uniform float uBandInt;
    varying vec3 vDir;
    void main(){
      vec3 d = normalize(vDir);
      float el = d.y;
      vec3 zen = vec3(0.045,0.06,0.155), hor = vec3(0.15,0.19,0.345), below = vec3(0.07,0.09,0.18);
      vec3 col = mix(hor, zen, smoothstep(0.0, 0.8, el));
      col = mix(col, below, smoothstep(0.0, -0.2, el));
      float wash = fbm3(d*2.3);
      col *= 0.8 + 0.36*wash;                                    // 먹물 번짐 얼룩
      float stroke = fbm3(vec3(d.x*1.6, d.y*11.0, d.z*1.6) + 5.0); // 가로로 스친 붓질
      col *= 0.9 + 0.2*smoothstep(0.3, 0.75, stroke);
      vec3 s = uSkyInv * d;
      vec3 b2 = cross(uBandN, uBandA);
      vec3 q = vec3(dot(s,uBandA), dot(s,b2), dot(s,uBandN));
      float fb = fbm3(s*1.7);
      float bw = 0.2 + 0.1*fb;
      float bd = (q.z + 0.06*(fb-0.5)) / bw;
      float band = exp(-bd*bd);
      float blot = fbm3(s*4.5 + 3.0);                            // 담묵 번짐 덩어리
      float glow = band * smoothstep(0.42, 0.75, blot);
      vec3 bandCol = mix(vec3(0.36,0.46,0.78), vec3(0.8,0.78,0.7), smoothstep(0.55,0.85,blot));
      col += bandCol * glow * 0.22 * uBandInt * smoothstep(-0.06, 0.08, el);
      // 붓으로 흩뿌린 빛 알갱이(셀 단위 점)
      vec3 g = s * 140.0; vec3 gi = floor(g); vec3 gf = fract(g) - 0.5;
      float hr = hash13(gi);
      vec3 off = vec3(hash13(gi+1.7), hash13(gi+3.1), hash13(gi+5.3)) - 0.5;
      float dd = length(gf - off*0.6);
      float dens = band * 0.55 + 0.03;
      float dotA = step(1.0 - dens, hr) * (1.0 - smoothstep(0.05, 0.16 + 0.1*hash13(gi+9.0), dd));
      col += mix(vec3(0.75,0.82,1.0), vec3(1.0,0.92,0.75), hash13(gi+2.0)) * dotA * 0.55 * uBandInt * smoothstep(-0.02, 0.1, el);
      gl_FragColor = vec4(col, 1.0);
    }`,
  side: THREE.BackSide, depthWrite: false, depthTest: false,
});
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(1500, 64, 32), skyMat);
skyDome.renderOrder = -10; skyDome.frustumCulled = false; scene.add(skyDome);

const STAR_COLS = [[1, 0.98, 0.92], [1, 0.9, 0.68], [0.75, 0.88, 1.0], [1.0, 0.72, 0.62]];
function pickCol() { const r = rnd(); return r < 0.66 ? STAR_COLS[0] : r < 0.83 ? STAR_COLS[1] : r < 0.95 ? STAR_COLS[2] : STAR_COLS[3]; }
function bandDir(spread) {
  for (;;) {
    const ph = rnd() * Math.PI * 2;
    const clump = 0.5 + 0.5 * Math.sin(ph * 7 + 1.3) * Math.cos(ph * 3 + 0.4);
    if (rnd() > 0.35 + 0.65 * clump) continue;
    const off = gauss() * spread * (1 + 0.5 * Math.sin(ph * 3));
    return new THREE.Vector3().addScaledVector(BAND_A, Math.cos(ph)).addScaledVector(BAND_B, Math.sin(ph)).addScaledVector(BAND_N, off).normalize();
  }
}
function sphDir() { const z = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = Math.sqrt(1 - z * z); return V3(r * Math.cos(a), z, r * Math.sin(a)); }

const stars = [];
for (let i = 0; i < 12000; i++) {
  const inBand = rnd() < 0.66;
  const d = inBand ? bandDir(0.07) : sphDir();
  const r = rnd();
  stars.push({ d, size: 1.3 + 2.6 * Math.pow(r, 7) + (inBand ? 0.3 : 0), col: pickCol(), a: 0.55 + 0.45 * rnd(), seed: rnd() });
}
for (let i = 0; i < 900; i++) { // 붓으로 흩뿌린 큰 물방울
  const d = bandDir(0.06);
  stars.push({ d, size: 5 + 9 * rnd(), col: pickCol(), a: 0.1 + 0.16 * rnd(), seed: rnd(), splat: true });
}
stars.push({ d: POLE.clone(), size: 8.5, col: [1, 0.96, 0.85], a: 1.3, seed: 0.5 }); // 북극성

const starMat = new THREE.ShaderMaterial({
  uniforms: { uTime: U.uTime, uPx: U.uPx, uStarInt: { value: 1 } },
  vertexShader: /* glsl */`
    attribute float aSize; attribute vec3 aCol; attribute float aSeed;
    uniform float uTime; uniform float uPx;
    varying vec3 vCol; varying float vSeed; varying float vFade;
    void main(){
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * mv;
      float tw = 0.82 + 0.18*sin(uTime*TAU20*floor(4.0 + aSeed*12.0) + aSeed*40.0);
      gl_PointSize = aSize * uPx;
      vCol = aCol * tw; vSeed = aSeed;
      vec3 wd = normalize(mat3(modelMatrix) * position);
      vFade = smoothstep(-0.02, 0.1, wd.y);
    }`.replace('void main', '#define TAU20 0.3141592653\nvoid main'),
  fragmentShader: /* glsl */`
    ${NOISE}
    uniform float uStarInt;
    varying vec3 vCol; varying float vSeed; varying float vFade;
    void main(){
      vec2 p = gl_PointCoord*2.0 - 1.0;
      float a0 = vSeed*6.283; p = mat2(cos(a0), -sin(a0), sin(a0), cos(a0)) * p;
      float n = vnoise2(p*2.2 + vSeed*31.0);
      float r = length(p*vec2(1.0, 1.25)) + (n - 0.5)*0.6;
      float a = 1.0 - smoothstep(0.3, 0.85, r);
      float core = 1.0 - smoothstep(0.0, 0.32, length(p));
      vec3 c = vCol * (a*0.75 + core*0.55) * vFade * uStarInt;
      gl_FragColor = vec4(c, 1.0);
    }`,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
});
{
  const g = new THREE.BufferGeometry();
  const pos = [], sz = [], col = [], sd = [];
  for (const s of stars) { pos.push(s.d.x * 1000, s.d.y * 1000, s.d.z * 1000); sz.push(s.size); col.push(s.col[0] * s.a, s.col[1] * s.a, s.col[2] * s.a); sd.push(s.seed); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aSize', new THREE.Float32BufferAttribute(sz, 1));
  g.setAttribute('aCol', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('aSeed', new THREE.Float32BufferAttribute(sd, 1));
  var starPoints = new THREE.Points(g, starMat);
}
starPoints.frustumCulled = false; starPoints.renderOrder = -5;
const skyGroup = new THREE.Group(); skyGroup.add(starPoints); scene.add(skyGroup);

// 별 궤적(숏1 타임랩스) — 북극성 축으로 회전한 원호를 붓 자국 띠로 그린다
const trailU = { uPole: { value: POLE }, uAng: { value: 0 }, uTrail: { value: 0 }, uRes: U.uRes, uPx: U.uPx, uTrailInt: { value: 0.85 } };
const trailMesh = (() => {
  const cand = stars.filter((s) => !s.splat).sort((a, b) => b.size * b.a - a.size * a.a);
  const pick = cand.slice(0, 900).concat(cand.slice(900).filter(() => rnd() < 0.09));
  const M = 44;
  const aStar = [], aS = [], aSide = [], aSize = [], aCol = [], idx = [];
  let base = 0;
  for (const s of pick) {
    for (let k = 0; k <= M; k++) for (const sd of [-1, 1]) {
      aStar.push(s.d.x, s.d.y, s.d.z); aS.push(k / M); aSide.push(sd); aSize.push(Math.min(s.size, 3.2) * 0.75);
      aCol.push(s.col[0] * s.a, s.col[1] * s.a, s.col[2] * s.a);
    }
    for (let k = 0; k < M; k++) { const a = base + k * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    base += (M + 1) * 2;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(aStar, 3)); // 자리만(셰이더에서 계산)
  g.setAttribute('aStar', new THREE.Float32BufferAttribute(aStar, 3));
  g.setAttribute('aS', new THREE.Float32BufferAttribute(aS, 1));
  g.setAttribute('aSide', new THREE.Float32BufferAttribute(aSide, 1));
  g.setAttribute('aSize', new THREE.Float32BufferAttribute(aSize, 1));
  g.setAttribute('aCol', new THREE.Float32BufferAttribute(aCol, 3));
  g.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
    uniforms: trailU,
    vertexShader: /* glsl */`
      attribute vec3 aStar; attribute float aS; attribute float aSide; attribute float aSize; attribute vec3 aCol;
      uniform vec3 uPole; uniform float uAng; uniform float uTrail; uniform vec2 uRes; uniform float uPx;
      varying float vS; varying float vSide; varying vec3 vCol; varying float vFade;
      vec3 rotP(vec3 v, float a){ float c = cos(a), s = sin(a); return v*c + cross(uPole, v)*s + uPole*dot(uPole, v)*(1.0-c); }
      void main(){
        float ang = uAng + uTrail*(1.0 - aS);
        vec3 d = rotP(aStar, ang);
        vec3 d2 = rotP(aStar, ang - 0.004);
        vec4 c1 = projectionMatrix * viewMatrix * vec4(cameraPosition + d*1000.0, 1.0);
        vec4 c2 = projectionMatrix * viewMatrix * vec4(cameraPosition + d2*1000.0, 1.0);
        vec2 s1 = c1.xy / c1.w * uRes, s2 = c2.xy / c2.w * uRes;
        vec2 tg = s2 - s1; float l = length(tg);
        vec2 nn = l > 1e-5 ? vec2(-tg.y, tg.x) / l : vec2(0.0, 1.0);
        float wv = 0.6 + 0.8 * fract(sin(dot(aStar, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        if (c1.w > 0.05 && c2.w > 0.05) c1.xy += nn * aSide * aSize * wv * uPx * 0.5 * 2.0 / uRes * c1.w;
        gl_Position = c1;   // 카메라 뒤 정점은 하드웨어 클리핑에 맡긴다
        vS = aS; vSide = aSide; vCol = aCol;
        vFade = smoothstep(-0.02, 0.1, d.y) * step(0.05, c1.w);
      }`,
    fragmentShader: /* glsl */`
      ${NOISE}
      uniform float uTrailInt;
      varying float vS; varying float vSide; varying vec3 vCol; varying float vFade;
      void main(){
        float a = 1.0 - vSide*vSide;
        a *= pow(vS, 1.4);
        float dry = vnoise2(vec2(vS*55.0, vSide*1.2) + vCol.r*53.0 + vCol.b*17.0);
        a *= smoothstep(0.18, 0.6, dry) * (0.6 + 0.4*vnoise2(vec2(vS*9.0, 3.0) + vCol.g*29.0));  // 마른 붓 자국(끊기는 획)
        gl_FragColor = vec4(vCol * a * vFade * uTrailInt, 1.0);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = -6;
  return mesh;
})();
scene.add(trailMesh);

// ───────────────────────── 은하수 강(다리 아래로 흐르는 빛 알갱이) ─────────────────────────
const riverMat = new THREE.ShaderMaterial({
  uniforms: { uTime: U.uTime, uPx: U.uPx, uRes: U.uRes },
  vertexShader: /* glsl */`
    attribute vec4 aP; attribute vec3 aCol;
    uniform float uTime; uniform float uPx; uniform vec2 uRes;
    varying vec3 vCol; varying float vA; varying float vSeed;
    void main(){
      float u = fract(uTime/20.0*aP.y + aP.x);
      vec3 p = position; p.z += (u - 0.5)*7.0;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      float sz = aP.z * uRes.y * projectionMatrix[1][1] * 0.5 / max(-mv.z, 0.1);
      vA = sin(3.14159*u) * exp(-length(mv.xyz)*0.0045);
      if (sz < 1.6) { vA *= sz/1.6; sz = 1.6; }
      gl_PointSize = min(sz, 9.0*uPx);
      vCol = aCol; vSeed = aP.x;
    }`,
  fragmentShader: /* glsl */`
    ${NOISE}
    varying vec3 vCol; varying float vA; varying float vSeed;
    void main(){
      vec2 p = gl_PointCoord*2.0 - 1.0;
      float n = vnoise2(p*2.0 + vSeed*91.0);
      float r = length(p) + (n-0.5)*0.6;
      float a = 1.0 - smoothstep(0.25, 0.85, r);
      gl_FragColor = vec4(vCol * a * vA, 1.0);
    }`,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
});
{
  const N = 7000, pos = [], ap = [], col = [];
  for (let i = 0; i < N; i++) {
    const z = 40 - Math.pow(rnd(), 1.7) * 430;
    const w = 4.2 + 0.012 * Math.max(0, -z);
    pos.push(gauss() * w * 0.55 + Math.sin(z * 0.02) * 3, -2.0 + gauss() * 0.35, z);
    const c = pickCol(); const b = 0.45 + 0.55 * rnd();
    ap.push(rnd(), rnd() < 0.5 ? 1 : 2, 0.03 + 0.07 * Math.pow(rnd(), 3), 0);
    col.push(c[0] * b, c[1] * b, c[2] * b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aP', new THREE.Float32BufferAttribute(ap, 4));
  g.setAttribute('aCol', new THREE.Float32BufferAttribute(col, 3));
  const pts = new THREE.Points(g, riverMat); pts.frustumCulled = false; pts.renderOrder = 2; scene.add(pts);
}
const riverWash = new THREE.Mesh(new THREE.PlaneGeometry(22, 470, 1, 1), new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: /* glsl */`${NOISE}
    varying vec3 vW;
    void main(){
      float cx = vW.x - sin(vW.z*0.02)*3.0;
      float w = 4.0 + 0.012*max(0.0, -vW.z);
      float across = cx / w;
      float a = exp(-across*across*2.2);
      a *= 0.45 + 0.75*smoothstep(0.3, 0.8, fbm2(vec2(cx*0.5, vW.z*0.045)));
      a *= smoothstep(-440.0, -250.0, vW.z) * smoothstep(45.0, 20.0, vW.z);
      gl_FragColor = vec4(vec3(0.27, 0.38, 0.7) * a * 0.5, 1.0);
    }`,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
}));
riverWash.rotation.x = -Math.PI / 2; riverWash.position.set(0, -2.15, -195); riverWash.renderOrder = 1; riverWash.frustumCulled = false;
scene.add(riverWash);

// ───────────────────────── 구름(먹 번짐 빌보드) ─────────────────────────
const clouds = [];
function addCloud(layer, x, y, z, sx, sy, tone, alpha) { clouds.push({ layer, x, y, z, sx, sy, tone, alpha, seed: rnd() * 50 }); }
for (const side of [-1, 1]) { // 다리 머리 구름 둑
  for (let i = 0; i < 46; i++) {
    const x = side * (6.6 + Math.pow(rnd(), 0.8) * 9);
    addCloud(0, x, -0.55 - rnd() * 1.4 - Math.max(0, Math.abs(x) - 9) * 0.1, (rnd() - 0.5) * 9, 1.4 + rnd() * 2.2, 0.9 + rnd() * 1.1, 0.85 + rnd() * 0.15, 0.92);
  }
}
for (let i = 0; i < 16; i++) { // 은하수 강 아래 깊은 곳의 옅은 구름(강 가장자리 쪽)
  const sx = rnd() < 0.5 ? -1 : 1;
  addCloud(3, sx * (7 + rnd() * 12), -5.5 - rnd() * 1.5, (rnd() - 0.5) * 30, 3 + rnd() * 3, 1.0 + rnd() * 0.8, 0.5 + rnd() * 0.3, 0.5);
}
for (let i = 0; i < 40; i++) { // 먼 구름 둑(주기 800)
  const south = rnd() < 0.3;
  const cx = (rnd() - 0.5) * 800, cz = south ? 170 + rnd() * 200 : -(190 + rnd() * 230);
  const H = 8 + rnd() * 20;
  const n = 3 + Math.floor(rnd() * 4);
  for (let k = 0; k < n; k++) {
    const s = 14 + rnd() * 20;
    addCloud(1, cx + (rnd() - 0.5) * 60, -6 + rnd() * H, cz + (rnd() - 0.5) * 40, s * (1.2 + rnd() * 0.6), s * (0.5 + rnd() * 0.25), 0.7 + rnd() * 0.3, 0.92);
  }
}
for (let i = 0; i < 16; i++) addCloud(2, (rnd() - 0.5) * 500, 16 + rnd() * 14, -(150 + rnd() * 180), 36 + rnd() * 30, 4 + rnd() * 4, 0.55 + rnd() * 0.3, 0.4);

const NC = clouds.length;
const cloudGeo = new THREE.InstancedBufferGeometry();
{
  const base = new THREE.PlaneGeometry(2, 2);
  cloudGeo.index = base.index; cloudGeo.setAttribute('position', base.getAttribute('position')); cloudGeo.setAttribute('uv', base.getAttribute('uv'));
}
const cC = new THREE.InstancedBufferAttribute(new Float32Array(NC * 3), 3).setUsage(THREE.DynamicDrawUsage);
const cS = new THREE.InstancedBufferAttribute(new Float32Array(NC * 2), 2).setUsage(THREE.DynamicDrawUsage);
const cP = new THREE.InstancedBufferAttribute(new Float32Array(NC * 3), 3).setUsage(THREE.DynamicDrawUsage);
cloudGeo.setAttribute('iC', cC); cloudGeo.setAttribute('iS', cS); cloudGeo.setAttribute('iP', cP);
cloudGeo.instanceCount = NC;
const cloudMat = new THREE.ShaderMaterial({
  uniforms: { uFogCol: U.uFogCol, uFogDen: U.uFogDen, uMoonInt: U.uMoonInt, uLanternPos: U.uLanternPos, uLanternInt: U.uLanternInt },
  vertexShader: /* glsl */`
    attribute vec3 iC; attribute vec2 iS; attribute vec3 iP;
    varying vec2 vUv; varying vec3 vP; varying float vFog; varying float vWarm;
    uniform float uFogDen; uniform vec3 uLanternPos; uniform float uLanternInt;
    void main(){
      vec3 camR = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
      vec3 camU = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
      vec3 wp = iC + camR*position.x*iS.x + camU*position.y*iS.y;
      vUv = position.xy; vP = iP;
      float fd = length(wp - cameraPosition);
      vFog = 1.0 - exp(-fd*uFogDen*1.1);
      vWarm = uLanternInt * 0.35 / (1.0 + dot(wp-uLanternPos, wp-uLanternPos)*0.08);
      gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
    }`,
  fragmentShader: /* glsl */`
    ${NOISE}
    uniform vec3 uFogCol; uniform float uMoonInt;
    varying vec2 vUv; varying vec3 vP; varying float vFog; varying float vWarm;
    void main(){
      float seed = vP.x;
      vec2 uv = vUv;
      // 동양화 구름: 바닥은 평평하고 윗면은 뭉게뭉게(로브) 솟은 실루엣
      float lobes = fbm2(vec2(uv.x*2.1 + seed*3.1, seed*0.7));
      float bump = abs(sin(uv.x*(3.0 + fract(seed)*2.0) + seed)) * 0.18;
      float topY = 0.05 + 0.6*lobes + bump - 0.55*uv.x*uv.x;
      float botY = -0.5 + 0.1*vnoise2(vec2(uv.x*3.0, seed)) + 0.25*uv.x*uv.x;
      float sideD = 0.92 - abs(uv.x);
      float shape = min(min(topY - uv.y, uv.y - botY), sideD*0.7);
      float a = smoothstep(0.0, 0.035, shape);
      if (a < 0.01) discard;
      float n = fbm2(uv*1.7 + seed*7.1);
      float edge = 1.0 - smoothstep(0.012, 0.05, shape);          // 먹선처럼 진한 테두리
      float inner = topY - 0.2 - 0.18*fbm2(vec2(uv.x*2.6 + seed*5.0, 2.0));
      float line2 = (1.0 - smoothstep(0.004, 0.018, abs(uv.y - inner))) * step(botY + 0.08, uv.y) * smoothstep(0.03, 0.1, sideD);
      float pool = smoothstep(0.04, 0.08, shape) * (1.0 - smoothstep(0.08, 0.2, shape));
      float topL = smoothstep(botY, topY, uv.y + (n-0.5)*0.15);
      float tone = smoothstep(0.3, 0.36, topL)*0.5 + smoothstep(0.62, 0.68, topL)*0.5;  // 세 단계 담채
      vec3 dark = vec3(0.13, 0.16, 0.3), light = vec3(0.58, 0.63, 0.76)*(0.75+0.25*uMoonInt);
      vec3 col = mix(dark, light, tone * vP.y);
      col += vec3(1.0, 0.62, 0.3) * vWarm * tone;
      col = mix(col, vec3(0.09, 0.1, 0.19), pool*0.35);         // 가장자리에 먹이 고임
      col = mix(col, vec3(0.05, 0.055, 0.11), max(edge*0.75, line2*0.45));
      col *= 0.9 + 0.2*vnoise2(vUv*16.0 + seed);
      col = mix(col, uFogCol, vFog);
      gl_FragColor = vec4(col, a * vP.z);
    }`,
  transparent: true, depthWrite: false,
});
const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat); cloudMesh.frustumCulled = false; cloudMesh.renderOrder = 0;
scene.add(cloudMesh);
const cloudOrder = new Array(NC).fill(0).map((_, i) => i), cloudDepth = new Float32Array(NC), cloudCur = new Float32Array(NC * 4);
const _fwd = V3();
function updateClouds(t) {
  const cr = cloudRev(t);
  const off1 = cr * 800, off2 = cr * 500;
  camera.getWorldDirection(_fwd);
  for (let i = 0; i < NC; i++) {
    const c = clouds[i]; let x = c.x, y = c.y, z = c.z, a = c.alpha;
    if (c.layer === 1 || c.layer === 2) {
      const per = c.layer === 1 ? 800 : 500, off = c.layer === 1 ? off1 : off2;
      x = ((x + off + per * 0.5) % per + per) % per - per * 0.5;
      a *= 1 - smooth(0.78, 1.0, Math.abs(x) / (per * 0.5));
    } else {
      y += 0.08 * Math.sin(2 * Math.PI * 2 * t / DUR + c.seed);
      x += 0.12 * Math.sin(2 * Math.PI * t / DUR + c.seed * 1.7);
    }
    cloudCur[i * 4] = x; cloudCur[i * 4 + 1] = y; cloudCur[i * 4 + 2] = z; cloudCur[i * 4 + 3] = a;
    cloudDepth[i] = (x - camera.position.x) * _fwd.x + (y - camera.position.y) * _fwd.y + (z - camera.position.z) * _fwd.z;
  }
  cloudOrder.sort((p, q) => cloudDepth[q] - cloudDepth[p]);
  for (let k = 0; k < NC; k++) {
    const i = cloudOrder[k], c = clouds[i];
    cC.array[k * 3] = cloudCur[i * 4]; cC.array[k * 3 + 1] = cloudCur[i * 4 + 1]; cC.array[k * 3 + 2] = cloudCur[i * 4 + 2];
    cS.array[k * 2] = c.sx; cS.array[k * 2 + 1] = c.sy;
    cP.array[k * 3] = c.seed; cP.array[k * 3 + 1] = c.tone; cP.array[k * 3 + 2] = cloudCur[i * 4 + 3];
  }
  cC.needsUpdate = cS.needsUpdate = cP.needsUpdate = true;
}

// ───────────────────────── 까치 · 까마귀 (인스턴싱 + 보이드) ─────────────────────────
function makeBirdGeometry() {
  const P = [], AW = [], AWH = [], ATP = [], ATL = [];
  const tri = (...vs) => { for (const v of vs) { P.push(v[0], v[1], v[2]); AW.push(v[3] || 0); AWH.push(v[4] || 0); ATP.push(v[5] || 0); ATL.push(v[6] || 0); } };
  const N = [0, 0.01, 0.2], HT = [0, 0.05, 0.12], B = [0, 0.055, 0], T = [0, 0.015, -0.13], BL = [0, -0.05, 0.02, 0, 1], L = [-0.045, 0.005, 0.03], R = [0.045, 0.005, 0.03];
  tri(N, HT, L); tri(N, R, HT); tri(HT, B, L); tri(HT, R, B); tri(B, T, L); tri(B, R, T);
  tri(N, L, BL); tri(N, BL, R); tri(BL, L, T); tri(BL, T, R);
  for (const s of [-1, 1]) {
    const RF = [s * 0.03, 0.02, 0.07, 0.0], RB = [s * 0.03, 0.02, -0.04, 0.0];
    const MF = [s * 0.2, 0.02, 0.05, 0.55, 0.15], MB = [s * 0.2, 0.02, -0.08, 0.55, 0.3];
    const TF = [s * 0.36, 0.02, -0.06, 1.0, 1, 1], TB = [s * 0.3, 0.02, -0.12, 0.85, 0.5, 1];
    if (s > 0) { tri(RF, MF, RB); tri(RB, MF, MB); tri(MF, TF, MB); tri(MB, TF, TB); }
    else { tri(RF, RB, MF); tri(RB, MB, MF); tri(MF, MB, TF); tri(MB, TB, TF); }
  }
  const t0 = [-0.025, 0.015, -0.12], t1 = [0.025, 0.015, -0.12], t2 = [0.04, 0.02, -0.38, 0, 0, 0, 1], t3 = [-0.04, 0.02, -0.38, 0, 0, 0, 1];
  tri(t0, t1, t2); tri(t0, t2, t3);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('aW', new THREE.Float32BufferAttribute(AW, 1));
  g.setAttribute('aWhite', new THREE.Float32BufferAttribute(AWH, 1));
  g.setAttribute('aTip', new THREE.Float32BufferAttribute(ATP, 1));
  g.setAttribute('aTail', new THREE.Float32BufferAttribute(ATL, 1));
  g.computeVertexNormals();
  return g;
}

// 다리 모양 목표점(슬롯)
const slotList = [];
for (let L = 0; L < 4; L++) {
  const offx = (L % 2) * 0.125;
  for (let x = -6.7 + offx; x <= 6.7; x += 0.25) {
    let row = 0;
    for (let z = -0.98 + (L % 2) * 0.14; z <= 0.99; z += 0.28, row++) {
      slotList.push({ kind: 0, x: x + (rnd() - 0.5) * 0.06, y: deckY(x) - 0.08 - L * 0.1 + (rnd() - 0.5) * 0.03, z: z + (rnd() - 0.5) * 0.05, s: row % 2 ? 1 : -1 });
    }
  }
}
for (const side of [-1, 1]) for (let x = -6.6; x <= 6.6; x += 0.24) for (let r = 0; r < 3; r++) {
  slotList.push({ kind: 1, x: x + (rnd() - 0.5) * 0.08, y: deckY(x) + 0.06 + r * 0.14, z: side * 1.12 + (rnd() - 0.5) * 0.06, s: (r % 2 ? 1 : -1) });
}
for (const side of [-1, 1]) for (let x = -6.6; x <= 6.6; x += 0.3) {
  const top = deckY(x) - 0.5, bot = deckY(x) - 0.45 - 1.35 * (x / BR_L) ** 2;
  for (let y = top; y > bot; y -= 0.22) slotList.push({ kind: 2, x: x + (rnd() - 0.5) * 0.1, y, z: side * 0.98, s: rnd() < 0.5 ? 1 : -1 });
}
const NBR = slotList.length;
const NORB = 1000;
const NB = NBR + NORB;
const ORB_G = [
  { c: V3(0, 7, -15), R: 10, w: 0.34 }, { c: V3(-11, 9.5, -24), R: 8, w: -0.4 }, { c: V3(12, 6.5, -19), R: 9, w: 0.3 },
  { c: V3(0, 12, 6), R: 12, w: -0.25 }, { c: V3(-5, 5.5, 17), R: 9, w: 0.32 },
];
for (let i = 0; i < NORB; i++) {
  const g = Math.floor(rnd() * ORB_G.length);
  slotList.push({ kind: 3, g, ph: g * 1.3 + gauss() * 0.4, rr: ORB_G[g].R + gauss() * 0.9, yo: gauss() * 0.55 });
}

const B_slot = new Float32Array(NB * 3), B_sdir = new Float32Array(NB * 3);
const B_kind = new Uint8Array(NB), B_ps = new Float32Array(NB), B_le = new Float32Array(NB);
const B_type = new Float32Array(NB), B_scale = new Float32Array(NB), B_rnd = new Float32Array(NB), B_fs = new Float32Array(NB);
const B_ofs = new Float32Array(NB * 3), B_flap = new Float32Array(NB);
for (let i = 0; i < NB; i++) {
  const s = slotList[i]; B_kind[i] = s.kind; B_rnd[i] = rnd();
  B_type[i] = rnd() < 0.6 ? 0 : 1;
  B_scale[i] = (B_type[i] ? 0.48 : 0.44) * (0.92 + rnd() * 0.16);
  if (s.kind < 3) {
    B_slot[i * 3] = s.x; B_slot[i * 3 + 1] = s.y; B_slot[i * 3 + 2] = s.z;
    const j = (rnd() - 0.5) * 0.4; B_sdir[i * 3] = Math.cos(j) * s.s; B_sdir[i * 3 + 1] = 0.04; B_sdir[i * 3 + 2] = Math.sin(j);
    B_ps[i] = 7.2 + (8 - s.x) / 15 * 2 - 0.55 + rnd() * 0.15;
  } else {
    B_ps[i] = 8.35 + rnd() * 0.55;
  }
  B_le[i] = Math.min(B_ps[i] + 1.25, 9.92);
  B_ofs[i * 3] = gauss() * 3.2; B_ofs[i * 3 + 1] = gauss() * 1.3; B_ofs[i * 3 + 2] = gauss() * 2.4;
  B_fs[i] = 18.45 + rnd() * 0.95;
  B_flap[i] = rnd() * 6.28;
}
const _sp = { x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 1 };
function slotAt(i, t, o) {
  const k = B_kind[i];
  if (k < 3) {
    const h = 0.022 * Math.sin(t * (k === 1 ? 3.3 : 2.1) + B_rnd[i] * 20);
    o.x = B_slot[i * 3]; o.y = B_slot[i * 3 + 1] + h; o.z = B_slot[i * 3 + 2];
    o.dx = B_sdir[i * 3]; o.dy = B_sdir[i * 3 + 1]; o.dz = B_sdir[i * 3 + 2];
  } else {
    const s = slotList[i], G = ORB_G[s.g];
    const a = s.ph + G.w * t, yy = s.yo + 0.9 * Math.sin(a * 2 + s.g);
    o.x = G.c.x + s.rr * Math.cos(a); o.y = G.c.y + yy; o.z = G.c.z + s.rr * Math.sin(a);
    const sg = Math.sign(G.w);
    o.dx = -Math.sin(a) * sg; o.dy = 0.15 * Math.cos(a * 2 + s.g) * sg; o.dz = Math.cos(a) * sg;
  }
  return o;
}
// 무리 이끌이(리더) 경로
const LK_T = [4.7, 6.0, 7.2, 9.2, 10.4];
const LK_P = [[30, 12, -10], [16, 9, -4], [8, 3.2, 0], [-7.5, 2.2, 0], [-16, 6, -4]];
function leaderAt(t, out) {
  t = clamp(t, LK_T[0], LK_T[4] - 1e-4);
  let k = 0; while (t > LK_T[k + 1]) k++;
  const u = (t - LK_T[k]) / (LK_T[k + 1] - LK_T[k]);
  const p0 = LK_P[Math.max(k - 1, 0)], p1 = LK_P[k], p2 = LK_P[k + 1], p3 = LK_P[Math.min(k + 2, 4)];
  const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
  out.set(f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1]), f(p0[2], p1[2], p2[2], p3[2]));
  return out;
}

const SP = new Float32Array(NB * 3), SV = new Float32Array(NB * 3);
const GRID = 16384, CSZ = 1.3, INV = 1 / CSZ;
const cellStart = new Int32Array(GRID + 1), cellCnt = new Int32Array(GRID), cellFill = new Int32Array(GRID), sorted = new Int32Array(NB), cellOf = new Int32Array(NB);
const hcell = (x, y, z) => (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) & (GRID - 1);
let simMode = 0, simTime = -1; // 0 없음, 1 대형 짓기, 2 흩어짐
const LP = V3(), SL = { x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 0 };
function resetFormation() {
  leaderAt(4.7, LP);
  for (let i = 0; i < NB; i++) {
    SP[i * 3] = LP.x + gauss() * 5.5; SP[i * 3 + 1] = LP.y + gauss() * 1.8; SP[i * 3 + 2] = LP.z + gauss() * 3.5;
    SV[i * 3] = -9 + gauss(); SV[i * 3 + 1] = -0.4 + gauss() * 0.5; SV[i * 3 + 2] = 1.5 + gauss();
  }
  simMode = 1; simTime = 4.7;
}
function resetRelease() {
  for (let i = 0; i < NB; i++) {
    slotAt(i, 18, SL);
    SP[i * 3] = SL.x; SP[i * 3 + 1] = SL.y; SP[i * 3 + 2] = SL.z;
    if (B_kind[i] < 3) {
      const rx = SL.x, rz = SL.z * 3, l = Math.hypot(rx, rz) + 0.3, r = B_rnd[i];
      SV[i * 3] = rx / l * (1.5 + 3.5 * r) + gauss() * 1.2;
      SV[i * 3 + 1] = 2.2 + 3.5 * rnd();
      SV[i * 3 + 2] = rz / l * (1.5 + 3.5 * r) + gauss() * 1.2;
    } else {
      SV[i * 3] = SL.dx * 7; SV[i * 3 + 1] = 1.5; SV[i * 3 + 2] = SL.dz * 7;
    }
  }
  simMode = 2; simTime = 18;
}
function lockW(i, t) { return simMode === 1 ? smooth(B_ps[i] + 0.35, B_le[i], t) : 0; }
function buildGrid(active) {
  cellCnt.fill(0);
  for (let i = 0; i < NB; i++) {
    if (!active[i]) { cellOf[i] = -1; continue; }
    const h = hcell(Math.floor(SP[i * 3] * INV), Math.floor(SP[i * 3 + 1] * INV), Math.floor(SP[i * 3 + 2] * INV));
    cellOf[i] = h; cellCnt[h]++;
  }
  cellStart[0] = 0;
  for (let h = 0; h < GRID; h++) { cellStart[h + 1] = cellStart[h] + cellCnt[h]; cellFill[h] = cellStart[h]; }
  for (let i = 0; i < NB; i++) { const h = cellOf[i]; if (h >= 0) sorted[cellFill[h]++] = i; }
}
const ACTIVE = new Uint8Array(NB);
function simStep(t, dt) {
  const mode = simMode;
  for (let i = 0; i < NB; i++) ACTIVE[i] = mode === 1 ? (lockW(i, t) < 1 ? 1 : 0) : 1;
  buildGrid(ACTIVE);
  if (mode === 1) leaderAt(t, LP);
  for (let i = 0; i < NB; i++) {
    if (!ACTIVE[i]) continue;
    const ix = i * 3;
    const px = SP[ix], py = SP[ix + 1], pz = SP[ix + 2];
    let vx = SV[ix], vy = SV[ix + 1], vz = SV[ix + 2];
    let sx = 0, sy = 0, sz = 0, ax = 0, ay = 0, az = 0, cx = 0, cy = 0, cz = 0, cnt = 0;
    const gx = Math.floor(px * INV), gy = Math.floor(py * INV), gz = Math.floor(pz * INV);
    outer:
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) {
      const h = hcell(gx + a, gy + b, gz + c);
      for (let k = cellStart[h], e = cellStart[h + 1]; k < e; k++) {
        const j = sorted[k]; if (j === i) continue;
        const jx = j * 3, dx = SP[jx] - px, dy = SP[jx + 1] - py, dz = SP[jx + 2] - pz;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < 1.69) {
          cnt++; ax += SV[jx]; ay += SV[jx + 1]; az += SV[jx + 2]; cx += dx; cy += dy; cz += dz;
          if (d2 < 0.3 && d2 > 1e-6) { const inv = 1 / d2; sx -= dx * inv; sy -= dy * inv; sz -= dz * inv; }
          if (cnt >= 18) break outer;
        }
      }
    }
    let fx = 0, fy = 0, fz = 0;
    const wSep = 0.9, wAli = mode === 1 ? 1.6 : 0.6, wCoh = mode === 1 ? 0.8 : 0.15;
    if (cnt > 0) {
      fx += (ax / cnt - vx) * wAli + (cx / cnt) * wCoh; fy += (ay / cnt - vy) * wAli + (cy / cnt) * wCoh; fz += (az / cnt - vz) * wAli + (cz / cnt) * wCoh;
    }
    fx += sx * wSep; fy += sy * wSep; fz += sz * wSep;
    const r = B_rnd[i] * 6.28;
    fx += Math.sin(py * 0.35 + t * 1.3 + r) * 2.0; fy += Math.sin(pz * 0.4 + t * 1.1 + r) * 1.0; fz += Math.sin(px * 0.3 + t * 0.9) * 2.0;
    let minS = 3.5, maxS = 13;
    if (mode === 1) {
      const tx = LP.x + B_ofs[ix], ty = LP.y + B_ofs[ix + 1], tz = LP.z + B_ofs[ix + 2];
      fx += (tx - px) * 0.9; fy += (ty - py) * 1.2; fz += (tz - pz) * 0.9;
      const rx = px - LP.x, rz = pz - LP.z; fx += -rz * 0.35; fz += rx * 0.35;   // 말려 도는 군무
      const w = smooth(B_ps[i], B_ps[i] + 0.6, t);
      if (w > 0) {
        slotAt(i, t, SL);
        const ex = (SL.x - px) * 7 - vx * 3, ey = (SL.y - py) * 7 - vy * 3, ez = (SL.z - pz) * 7 - vz * 3;
        fx = lerp(fx, ex, w); fy = lerp(fy, ey, w); fz = lerp(fz, ez, w);
        minS = lerp(3.5, 0, w); maxS = lerp(13, 18, w);
      }
    } else {
      const l = Math.hypot(px, pz) + 0.5;
      fx += px / l * 1.2; fz += pz / l * 1.2; fy += 3.2;
      minS = 2; maxS = 11;
    }
    vx += fx * dt; vy += fy * dt; vz += fz * dt;
    const sp = Math.hypot(vx, vy, vz);
    if (sp > maxS) { const k = maxS / sp; vx *= k; vy *= k; vz *= k; } else if (sp < minS && sp > 1e-5) { const k = minS / sp; vx *= k; vy *= k; vz *= k; }
    SV[ix] = vx; SV[ix + 1] = vy; SV[ix + 2] = vz;
    SP[ix] = px + vx * dt; SP[ix + 1] = py + vy * dt; SP[ix + 2] = pz + vz * dt;
  }
}
function advanceSim(t, maxSteps) {
  const want = t < 4.7 ? 0 : t < 10 ? 1 : t < 18 ? 0 : 2;
  if (want === 0) { simMode = 0; return; }
  if (simMode !== want || t < simTime - 1e-6) { if (want === 1) resetFormation(); else resetRelease(); }
  const H = 1 / 60; let n = 0;
  while (simTime + H <= t + 1e-6 && n < maxSteps) { simStep(simTime + H, H); simTime += H; n++; }
  if (simTime + H <= t) simTime = t; // 너무 밀렸으면 건너뛴다
}

const birdGeo = new THREE.InstancedBufferGeometry();
{
  const base = makeBirdGeometry();
  for (const k of Object.keys(base.attributes)) birdGeo.setAttribute(k, base.getAttribute(k));
}
const iPosS = new THREE.InstancedBufferAttribute(new Float32Array(NB * 4), 4).setUsage(THREE.DynamicDrawUsage);
const iDir = new THREE.InstancedBufferAttribute(new Float32Array(NB * 3), 3).setUsage(THREE.DynamicDrawUsage);
const iAnim = new THREE.InstancedBufferAttribute(new Float32Array(NB * 4), 4).setUsage(THREE.DynamicDrawUsage);
birdGeo.setAttribute('iPosS', iPosS); birdGeo.setAttribute('iDir', iDir); birdGeo.setAttribute('iAnim', iAnim);
birdGeo.instanceCount = NB;
const BIRD_VS = /* glsl */`
  attribute float aW; attribute float aWhite; attribute float aTip; attribute float aTail;
  attribute vec4 iPosS; attribute vec3 iDir; attribute vec4 iAnim;
  uniform vec3 uMoonDir; uniform float uMoonInt; uniform vec2 uRes; uniform float uOutlinePx; uniform float uFogDen;
  varying vec3 vCol; varying float vFog;
  void main(){
    float vis = iAnim.z;
    if (vis < 0.01) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
    vec3 p = position; vec3 n = normal;
    float crow = iAnim.w;
    if (aTail > 0.5 && crow > 0.5) p.z = -0.12 + (p.z + 0.12)*0.45;
    float fl = sin(iAnim.x);
    if (aW > 0.0) {
      float s = sign(p.x); float a = fl * iAnim.y * (0.75 + 0.35*aW);
      float rx = abs(p.x) - 0.03; float ca = cos(a), sa = sin(a);
      p.x = s*(0.03 + rx*ca); p.y = p.y + rx*sa;
      n = normalize(vec3(-s*sa, ca, 0.0));
    }
    vec3 f = normalize(iDir + vec3(0.0, 1e-4, 0.0));
    vec3 r = normalize(cross(vec3(0.0, 1.0, 0.0), f) + vec3(1e-5, 0.0, 0.0));
    vec3 u = cross(f, r);
    float sc = iPosS.w * (0.35 + 0.65*vis);
    vec3 wp = iPosS.xyz + (r*p.x + u*p.y + f*p.z) * sc;
    vec3 wn = normalize(r*n.x + u*n.y + f*n.z);
    vec4 mv = viewMatrix * vec4(wp, 1.0);
    gl_Position = projectionMatrix * mv;
#ifdef OUTLINE
    vec4 cc = projectionMatrix * viewMatrix * vec4(iPosS.xyz, 1.0);
    vec2 d = (gl_Position.xy/gl_Position.w - cc.xy/cc.w) * uRes;
    float l = length(d); d = l > 1e-3 ? d/l : vec2(0.0);
    float px = uOutlinePx * 0.6 * clamp(7.0 / -mv.z, 0.3, 1.0);
    gl_Position.xy += d * px * 2.0 / uRes * gl_Position.w;
    gl_Position.z += 0.003 * gl_Position.w;
    vCol = vec3(0.03, 0.03, 0.05);
#else
    vec3 black = mix(vec3(0.075, 0.08, 0.105), vec3(0.06, 0.075, 0.13), crow);
    float wh = aWhite * (1.0 - crow);
    vec3 base = mix(black, vec3(0.9, 0.9, 0.86), wh);
    float lit = 0.62 + 0.45 * smoothstep(-0.1, 0.3, abs(dot(wn, uMoonDir))) * uMoonInt;
    vec3 col = base * lit;
    float g = aTip * smoothstep(0.5, 1.0, fl);                 // 날갯짓 꼭대기에서 날개 끝 흰 반사
    col = mix(col, vec3(0.95, 0.97, 1.0), g * 0.85);
    vCol = col;
#endif
    vFog = 1.0 - exp(-length(wp - cameraPosition) * uFogDen);
  }`;
const BIRD_FS = `uniform vec3 uFogCol; varying vec3 vCol; varying float vFog; void main(){ gl_FragColor = vec4(mix(vCol, uFogCol, vFog), 1.0); }`;
const birdUni = { uMoonDir: U.uMoonDir, uMoonInt: U.uMoonInt, uRes: U.uRes, uOutlinePx: U.uOutlinePx, uFogDen: U.uFogDen, uFogCol: U.uFogCol };
const birdMesh = new THREE.Mesh(birdGeo, new THREE.ShaderMaterial({ uniforms: birdUni, vertexShader: BIRD_VS, fragmentShader: BIRD_FS, side: THREE.DoubleSide }));
const birdOut = new THREE.Mesh(birdGeo, new THREE.ShaderMaterial({ uniforms: birdUni, defines: { OUTLINE: '' }, vertexShader: BIRD_VS, fragmentShader: BIRD_FS, side: THREE.DoubleSide }));
birdMesh.frustumCulled = birdOut.frustumCulled = false;
scene.add(birdOut); scene.add(birdMesh);

let lastBirdT = -1;
function updateBirds(t, dt) {
  advanceSim(t, FIXED_T !== null ? 800 : 4);
  const P = iPosS.array, D = iDir.array, A = iAnim.array;
  const visible = t >= 4.7;
  for (let i = 0; i < NB; i++) {
    let x, y, z, dx, dy, dz, vis = visible ? 1 : 0, w = 1, flying = 0;
    if (t < 4.7) { x = y = z = 0; dx = 0; dy = 0; dz = 1; }
    else if (t < 10) {
      w = lockW(i, t); slotAt(i, t, SL);
      const sx = SP[i * 3], sy = SP[i * 3 + 1], sz = SP[i * 3 + 2];
      x = lerp(sx, SL.x, w); y = lerp(sy, SL.y, w); z = lerp(sz, SL.z, w);
      const vl = Math.hypot(SV[i * 3], SV[i * 3 + 1], SV[i * 3 + 2]) + 1e-5;
      dx = lerp(SV[i * 3] / vl, SL.dx, w); dy = lerp(SV[i * 3 + 1] / vl, SL.dy, w); dz = lerp(SV[i * 3 + 2] / vl, SL.dz, w);
      flying = 1 - w;
    } else if (t < 18) {
      slotAt(i, t, SL); x = SL.x; y = SL.y; z = SL.z; dx = SL.dx; dy = SL.dy; dz = SL.dz;
    } else {
      x = SP[i * 3]; y = SP[i * 3 + 1]; z = SP[i * 3 + 2];
      const vl = Math.hypot(SV[i * 3], SV[i * 3 + 1], SV[i * 3 + 2]) + 1e-5;
      dx = SV[i * 3] / vl; dy = clamp(SV[i * 3 + 1] / vl, -0.6, 0.6); dz = SV[i * 3 + 2] / vl;
      flying = smooth(18, 18.3, t);
      vis = 1 - smooth(B_fs[i], B_fs[i] + 0.45, t);
    }
    const k = B_kind[i];
    const lockAmp = k === 0 ? 0.28 : k === 1 ? 0.75 : k === 2 ? 0.55 : 0.85;
    const lockFreq = k === 0 ? 9 : k === 1 ? 17 : k === 2 ? 13 : 14;
    const amp = lerp(lockAmp, 0.95, flying), freq = lerp(lockFreq, 15 + B_rnd[i] * 4, flying);
    B_flap[i] += freq * (FIXED_T !== null ? 0 : dt);
    const ph = FIXED_T !== null ? B_flap[i] + freq * t : B_flap[i];
    P[i * 4] = x; P[i * 4 + 1] = y; P[i * 4 + 2] = z; P[i * 4 + 3] = B_scale[i];
    D[i * 3] = dx; D[i * 3 + 1] = dy; D[i * 3 + 2] = dz;
    A[i * 4] = ph; A[i * 4 + 1] = amp; A[i * 4 + 2] = vis; A[i * 4 + 3] = B_type[i];
  }
  iPosS.needsUpdate = iDir.needsUpdate = iAnim.needsUpdate = true;
  lastBirdT = t;
}

// ───────────────────────── 비(눈물) ─────────────────────────
const NR = 4200;
const rainGeo = new THREE.InstancedBufferGeometry();
rainGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0], 3));
rainGeo.setAttribute('aQ', new THREE.Float32BufferAttribute([0, -1, 1, -1, 0, 1, 1, 1], 2));
rainGeo.setIndex([0, 1, 2, 2, 1, 3]);
{
  const a = new Float32Array(NR * 4);
  for (let i = 0; i < NR; i++) { a[i * 4] = (rnd() - 0.5) * 28; a[i * 4 + 1] = rnd() * 12; a[i * 4 + 2] = -10 + rnd() * 22; a[i * 4 + 3] = rnd(); }
  rainGeo.setAttribute('iDrop', new THREE.InstancedBufferAttribute(a, 4));
}
rainGeo.instanceCount = NR;
const rainU = { uTime: U.uTime, uRes: U.uRes, uPx: U.uPx, uRainAmt: { value: 0 }, uLanternPos: U.uLanternPos, uLanternInt: U.uLanternInt, uMoonInt: U.uMoonInt };
const rainMesh = new THREE.Mesh(rainGeo, new THREE.ShaderMaterial({
  uniforms: rainU,
  vertexShader: /* glsl */`
    attribute vec2 aQ; attribute vec4 iDrop;
    uniform float uTime; uniform vec2 uRes; uniform float uPx; uniform float uRainAmt; uniform vec3 uLanternPos; uniform float uLanternInt; uniform float uMoonInt;
    varying vec2 vQ; varying vec3 vC;
    float h1(float n){ return fract(sin(n)*43758.5453); }
    void main(){
      if (iDrop.w > uRainAmt * 0.8) { gl_Position = vec4(2.0,2.0,2.0,1.0); return; }
      float sp = 10.0 + iDrop.w*3.0;
      float y = mod(iDrop.y - sp*uTime, 12.0) - 1.6;
      vec3 dirv = normalize(vec3(0.12, -1.0, 0.05));
      vec3 head = vec3(iDrop.x + y*0.12, y, iDrop.z);
      vec3 tail = head - dirv * 0.5;
      vec4 ch = projectionMatrix*viewMatrix*vec4(head,1.0), ct = projectionMatrix*viewMatrix*vec4(tail,1.0);
      if (ch.w < 0.1 || ct.w < 0.1) { gl_Position = vec4(2.0,2.0,2.0,1.0); return; }
      vec2 d = (ch.xy/ch.w - ct.xy/ct.w) * uRes; float l = length(d);
      vec2 n = l > 1e-3 ? vec2(-d.y, d.x)/l : vec2(1.0, 0.0);
      vec4 c = mix(ch, ct, aQ.x);
      c.xy += n * aQ.y * 1.1 * max(uPx, 0.8) * 2.0 / uRes * c.w;
      gl_Position = c;
      vQ = aQ;
      float warm = smoothstep(1.5, -3.0, head.x);
      float lam = uLanternInt * 1.2 / (1.0 + dot(head-uLanternPos, head-uLanternPos)*0.15);
      float glint = pow(h1(floor(uTime*9.0) + iDrop.w*311.0), 10.0);   // 빛이 맺혔다 사라지는 물방울
      vec3 cool = vec3(0.62, 0.74, 1.0) * (0.35 + 0.25*uMoonInt), hot = vec3(1.0, 0.7, 0.38);
      vC = (mix(cool, hot*0.65, warm*0.6) * (0.5 + 2.2*glint) + hot*lam) * 0.7;
      vC *= uRainAmt > 0.0 ? clamp(uRainAmt*1.5, 0.0, 1.0) : 0.0;
      vC *= exp(-length(head - cameraPosition)*0.07);
    }`,
  fragmentShader: `varying vec2 vQ; varying vec3 vC; void main(){ float a = (1.0 - vQ.y*vQ.y) * mix(1.0, 0.15, vQ.x); gl_FragColor = vec4(vC*a*0.9, 1.0); }`,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
}));
rainMesh.frustumCulled = false; rainMesh.renderOrder = 5; scene.add(rainMesh);

// ───────────────────────── 인물 연기 ─────────────────────────
const _q1 = new THREE.Quaternion(), _qx = new THREE.Quaternion(), _qw = new THREE.Quaternion(), _e = new THREE.Euler();
const DOWN = V3(0, -1, 0), XAX = V3(1, 0, 0), UP = V3(0, 1, 0);
const _D = V3(), _S = V3(), _T = V3();
function ik(S, T, a, b, outQ) {
  _D.subVectors(T, S); const d = clamp(_D.length(), 0.05, a + b - 0.005);
  const alpha = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const bend = Math.PI - Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1));
  _q1.setFromUnitVectors(DOWN, _D.normalize()); _qx.setFromAxisAngle(XAX, alpha);
  outQ.copy(_q1).multiply(_qx);
  return bend;
}
const WIND_W = V3(0.32, 0.04, 0.28);
const _w = V3(), _side = V3(), _st = V3();
function poseWalker(rig, t, sign) {
  const d = walkDist(t);
  const sp = clamp((walkDist(t + 0.02) - walkDist(t - 0.02)) / 0.04 / WALK.v, 0, 1);
  const x = sign * (-WALK.start + d);
  rig.root.position.set(x, deckY(x), 0);
  const yaw = sign > 0 ? Math.PI / 2 : -Math.PI / 2;
  rig.root.rotation.y = yaw;
  const ph = d / WALK.step;
  rig.gait.value = ph;
  const c = Math.cos(Math.PI * ph), s = Math.sin(Math.PI * ph);
  const amp = 0.4 * sp;
  const hold = smooth(15.0, 15.9, t);
  const breath = Math.sin(t * 2.2 + sign) * 0.006;
  rig.body.position.y = 0.028 * sp * (Math.abs(s) - 0.6) + breath;
  rig.body.rotation.y = 0.06 * c * sp;
  rig.body.rotation.x = 0.03 * sp + 0.05 * hold;
  if (rig.hips.length) {
    rig.hips[0].rotation.x = -amp * c; rig.hips[1].rotation.x = amp * c;
    rig.knees[0].rotation.x = Math.max(0, -s) * 0.75 * sp + 0.04;
    rig.knees[1].rotation.x = Math.max(0, s) * 0.75 * sp + 0.04;
  }
  if (rig.feet.length) {
    rig.feet[0].position.z = 0.03 + 0.11 * c * sp; rig.feet[0].position.y = 0.03 + Math.max(0, -s) * 0.03 * sp;
    rig.feet[1].position.z = 0.03 - 0.11 * c * sp; rig.feet[1].position.y = 0.03 + Math.max(0, s) * 0.03 * sp;
  }
  for (let k = 0; k < 2; k++) {
    const sh = rig.shoulders[k], el = rig.elbows[k], sx = k === 0 ? 1 : -1;
    const swing = (k === 0 ? 1 : -1) * amp * 0.7 * c;
    _e.set(swing, 0, sx * 0.09 + (1 - sp) * sx * 0.03); _qw.setFromEuler(_e);
    if (hold > 0) {
      _S.copy(sh.position); _T.set(sx * 0.07, 1.03, 0.39);
      const bend = ik(_S, _T, 0.3, 0.28, _q1);
      sh.quaternion.slerpQuaternions(_qw, _q1, hold);
      el.rotation.x = lerp(-0.22, -bend, hold);
    } else { sh.quaternion.copy(_qw); el.rotation.x = -0.22 - 0.1 * sp * Math.max(0, swing * 3); }
  }
  // 바람 + 걸음에 의한 상대 바람 → 몸 좌표계
  const vel = sp * WALK.v * sign;
  _w.set(WIND_W.x - vel * 0.9, WIND_W.y, WIND_W.z);
  _w.x += 0.12 * Math.sin(t * 1.7 + sign); _w.z += 0.1 * Math.sin(t * 2.3);
  _w.applyAxisAngle(UP, -yaw - rig.body.rotation.y);
  rig.wind.value.copy(_w);
  const flow = clamp(_w.length(), 0, 1.3);
  for (const r of rig.ribbons) {
    _st.copy(_w).multiplyScalar(r.k * flow).add(V3(0, -r.droop, 0)).normalize();
    r.u.rDir.value.copy(_st);
    _side.crossVectors(_st, XAX); if (_side.lengthSq() < 0.04) _side.set(0, 1, 0); _side.normalize(); // 옆에서 볼 때 띠의 넓은 면이 보이도록
    r.u.rSide.value.copy(_side);
  }
  rig.head = rig.head || rig.body.children.find((o) => o.isGroup && Math.abs(o.position.y - 1.6) < 1e-3);
  if (rig.head) { rig.head.rotation.x = 0.12 * hold - 0.03 * sp; rig.head.rotation.z = sign * 0.06 * hold; rig.head.rotation.y = -sign * 0.32 * sp * (1 - hold); }
}

// ───────────────────────── 촬영(숏별 카메라 · 조명) ─────────────────────────
const MOON_DIR = U.uMoonDir.value.clone();
const MOON_SHOT4 = V3(-0.35, 0.62, 0.7).normalize(); // 숏4: 직녀 얼굴 앞쪽 위에서 떨어지는 달빛(촬영용 치팅)
const SHOT1_POS = V3(0, 9, 15);
const SHOT1_DIR = V3(0, Math.sin(24 * DEG), -Math.cos(24 * DEG));
const _look = V3(), _pos = V3(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion();
function setLights(moon, lan, rim, amb) {
  U.uMoonInt.value = moon; U.uLanternInt.value = lan; U.uRim.value = rim; U.uAmbient.value.set(amb[0], amb[1], amb[2]);
}
function applyShot(id, t) {
  const flick = 1 + 0.05 * Math.sin(t * 11.3) + 0.03 * Math.sin(t * 23.1);
  const lanFade = 1 - smooth(18.4, 19.3, t);
  let grade = [1, 1, 1], mm = 50;
  trailMesh.visible = false; skyU.uBandInt.value = 1;
  U.uMoonDir.value.copy(MOON_DIR);
  if (id === 1) {
    camera.position.copy(SHOT1_POS); camera.lookAt(_look.copy(SHOT1_POS).add(SHOT1_DIR)); mm = 20;
    setLights(0.9, 0.5 * lanFade, 0.3, [0.34, 0.37, 0.5]);
    trailMesh.visible = true;
    trailU.uTrail.value = Math.min((skyRev(Math.min(t, 5.3)) - skyRev(0)) * Math.PI * 2, 250 * DEG);
  } else if (id === 2) {
    const u = (t - 5) / 5;
    const th = lerp(32, -6, u) * DEG, R = lerp(25, 21, u), y = lerp(7.5, 2.6, smooth(0, 1, u));
    camera.position.set(R * Math.sin(th), y, R * Math.cos(th));
    leaderAt(t - 0.25, _look);
    _look.lerp(V3(0, 0.9, 0), 0.35 + 0.65 * smooth(7.8, 9.8, t));
    camera.lookAt(_look); mm = 35;
    setLights(1.0, 0.9 * flick, 0.35, [0.34, 0.37, 0.5]);
    grade = [0.99, 1.0, 1.03];
  } else if (id === 3 || id === 4) {
    // 숏3은 견우의 10–12초 구간(-5.4→-3.4), 숏4는 직녀의 12–14초 구간(3.4→1.4)을 같은 크기로 잡는다
    const cx = id === 3 ? -4.4 : 2.4, cy = deckY(cx) + 0.85;
    camera.position.set(cx, cy, 4.2); camera.lookAt(cx, cy + 4.2 * Math.tan(3 * DEG), 0); mm = 50;
    if (id === 3) { setLights(0.35, 2.3 * flick, 0.75, [0.42, 0.34, 0.3]); grade = [1.08, 1.0, 0.86]; }
    else { setLights(1.05, 0.15, 0.95, [0.3, 0.35, 0.52]); grade = [0.9, 0.98, 1.1]; U.uMoonDir.value.copy(MOON_SHOT4); }
  } else if (id === 5) {
    const th = (t - 14) / 4 * Math.PI * 2;
    camera.position.set(4.4 * Math.sin(th), 2.0, 4.4 * Math.cos(th));
    camera.lookAt(0, 1.78, 0); mm = 40;
    setLights(1.0, 2.0 * flick, 1.15, [0.31, 0.32, 0.46]);
    grade = [1.02, 0.99, 1.0];
  } else {
    const s = smooth(18, 20, t);
    const s2 = s * s * (3 - 2 * s) * 0.5 + s * 0.5;
    camera.position.set(0, 1.7, 13.5); camera.lookAt(0, 1.2, 0); _qa.copy(camera.quaternion);
    camera.position.copy(SHOT1_POS); camera.lookAt(_look.copy(SHOT1_POS).add(SHOT1_DIR)); _qb.copy(camera.quaternion);
    _pos.set(0, lerp(1.7, SHOT1_POS.y, s2), lerp(13.5, SHOT1_POS.z, s2));
    camera.position.copy(_pos); camera.quaternion.slerpQuaternions(_qa, _qb, s2);
    mm = lerp(24, 20, smooth(19.2, 20, t)); // 루프 이음새: 마지막 0.8초 동안 숏1 렌즈(20mm)로 합류
    setLights(0.9, 2.0 * flick * lanFade, 0.8 * lanFade + 0.3, [0.33, 0.35, 0.49]);
    const g = smooth(18.5, 20, t); grade = [lerp(1.01, 1, g), 1, 1];
  }
  camera.setFocalLength(mm);
  camera.updateMatrixWorld();
  glow.quaternion.copy(camera.quaternion);
  glowMat.uniforms.uInt.value = U.uLanternInt.value * 0.55 * (id === 1 ? 0 : 1) + 0.0;
  skyDome.position.copy(camera.position);
  skyGroup.position.copy(camera.position);
  updateClouds(t);
  return grade;
}

// ───────────────────────── 한지 · 수묵 후처리 ─────────────────────────
const postMat = new THREE.ShaderMaterial({
  uniforms: { tA: { value: rtA.texture }, tB: { value: rtB.texture }, tPaper: { value: null }, uMix: { value: 0 }, uGA: { value: V3(1, 1, 1) }, uGB: { value: V3(1, 1, 1) }, uRes: U.uRes },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: /* glsl */`
    ${NOISE}
    uniform sampler2D tA; uniform sampler2D tB; uniform sampler2D tPaper; uniform float uMix; uniform vec3 uGA; uniform vec3 uGB; uniform vec2 uRes;
    varying vec2 vUv;
    void main(){
      float s = uRes.y / 1080.0;
      vec2 px = vUv * uRes / s;
      vec2 wob = vec2(vnoise2(px*0.012), vnoise2(px*0.012 + 31.7)) - 0.5;
      vec2 uv = vUv + wob * 2.4 * s / uRes;                          // 손으로 그린 듯한 미세 일렁임(고정)
      vec3 c = texture2D(tA, uv).rgb * uGA;
      if (uMix > 0.001) c = mix(c, texture2D(tB, uv).rgb * uGB, uMix);
      // 먹 번짐: 주변보다 어두운 곳은 살짝 더 진하게
      vec3 bl = (texture2D(tA, uv + vec2(2.5,0.0)*s/uRes).rgb + texture2D(tA, uv - vec2(2.5,0.0)*s/uRes).rgb
               + texture2D(tA, uv + vec2(0.0,2.5)*s/uRes).rgb + texture2D(tA, uv - vec2(0.0,2.5)*s/uRes).rgb) * 0.25 * uGA;
      if (uMix > 0.001) {
        vec3 bb = (texture2D(tB, uv + vec2(2.5,0.0)*s/uRes).rgb + texture2D(tB, uv - vec2(2.5,0.0)*s/uRes).rgb
                 + texture2D(tB, uv + vec2(0.0,2.5)*s/uRes).rgb + texture2D(tB, uv - vec2(0.0,2.5)*s/uRes).rgb) * 0.25 * uGB;
        bl = mix(bl, bb, uMix);
      }
      float lc = dot(c, vec3(0.3,0.59,0.11)), lb = dot(bl, vec3(0.3,0.59,0.11));
      c *= 1.0 - clamp((lb - lc) * 1.6, 0.0, 0.35);
      // 한지(미리 구워 둔 텍스처): R 흡수 얼룩, G 섬유·티끌, B 입자, A 중간 얼룩
      vec4 pp = texture2D(tPaper, vUv);
      float low = pp.r;
      vec3 paper = vec3(0.97, 0.93, 0.84);
      c *= 0.84 + 0.26 * low + 0.06 * pp.a;
      c = mix(c, c * paper, 0.3);
      c += paper * pp.g * 0.04;
      c += paper * 0.02;
      c += (pp.b - 0.5) * 0.03;
      vec2 cuv = (vUv - 0.5) * vec2(1.0, 0.8);
      float vg = smoothstep(0.32, 0.78, length(cuv) + (low - 0.5) * 0.14);
      c *= 1.0 - 0.45 * vg;
      float l = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(vec3(l), c, 0.9);
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
    }`,
  depthTest: false, depthWrite: false,
});
const postScene = new THREE.Scene();
// 한지 텍스처 굽기(화면 크기마다 한 번)
const paperRT = new THREE.WebGLRenderTarget(16, 16, { depthBuffer: false });
postMat.uniforms.tPaper.value = paperRT.texture;
const paperMat = new THREE.ShaderMaterial({
  uniforms: { uRes: U.uRes },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: /* glsl */`
    ${NOISE}
    uniform vec2 uRes; varying vec2 vUv;
    void main(){
      float s = uRes.y / 1080.0;
      vec2 px = vUv * uRes / s;
      float low = fbm2(px * 0.0032);
      float mid = vnoise2(px * 0.045);
      // 닥나무 섬유: 휘어진 짧은 올(도메인 왜곡) — 곧은 선이 비처럼 보이지 않게
      vec2 wq = px + 60.0 * vec2(fbm2(px * 0.006), fbm2(px * 0.006 + 7.3));
      float fib = 0.0;
      for (int i = 0; i < 3; i++) {
        float a = float(i) * 2.1 + 0.5;
        vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * wq + float(i) * 57.0;
        float n = vnoise2(vec2(q.x * 0.045, q.y * 0.35));
        float mask = smoothstep(0.62, 0.85, vnoise2(q * 0.02 + 11.0));
        fib += smoothstep(0.8, 0.95, n) * mask;
      }
      float grain = hash12(floor(px));
      float fleck = smoothstep(0.9925, 1.0, hash12(floor(px / 3.0) + 7.0));
      gl_FragColor = vec4(low, clamp(fib * 0.75 + fleck, 0.0, 1.0), grain, mid);
    }`,
  depthTest: false, depthWrite: false,
});
const paperScene = new THREE.Scene();
{ const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), paperMat); q.frustumCulled = false; paperScene.add(q); }
const postQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat); postQuad.frustumCulled = false; postScene.add(postQuad);
const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

// ───────────────────────── 크기 ─────────────────────────
function resize() {
  const ww = window.innerWidth, wh = window.innerHeight;
  let w = ww, h = Math.round(ww * 9 / 16);
  if (h > wh) { h = wh; w = Math.round(wh * 16 / 9); }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let pw = Math.round(w * dpr), ph = Math.round(h * dpr);
  const maxW = 2560; if (pw > maxW) { ph = Math.round(ph * maxW / pw); pw = maxW; }
  renderer.setPixelRatio(1); renderer.setSize(pw, ph, false);
  stage.style.width = w + 'px'; stage.style.height = h + 'px';
  rtA.setSize(pw, ph); rtB.setSize(pw, ph);
  U.uRes.value.set(pw, ph);
  U.uPx.value = ph / 1080;
  U.uOutlinePx.value = 3.0 * ph / 1080;
  paperRT.setSize(pw, ph);
  renderer.setRenderTarget(paperRT); renderer.render(paperScene, postCam); renderer.setRenderTarget(null);
}
window.addEventListener('resize', resize);
resize();

// ───────────────────────── 세계 갱신 + 메인 루프 ─────────────────────────
function updateWorld(t, dt) {
  U.uTime.value = t;
  poseWalker(gyeonu, t, 1);
  poseWalker(jiknyeo, t, -1);
  const fade = smooth(18.35, 19.35, t);
  gyeonu.fade.value = jiknyeo.fade.value = fade;
  ox.fade.value = loom.fade.value = lantern.fade.value = smooth(18.5, 19.5, t);
  ox.head.rotation.x = 0.08 * Math.sin(t * 1.3) - 0.05; ox.head.rotation.y = 0.15 * smooth(10, 13, t) * Math.sin(t * 0.7);
  ox.tail.rotation.z = 0.3 * Math.sin(t * 3.1); ox.tail.rotation.x = 0.1 * Math.sin(t * 2.3);
  rainU.uRainAmt.value = smooth(16.0, 16.9, t) * (1 - smooth(19.0, 19.9, t));
  rainMesh.visible = rainU.uRainAmt.value > 0.001;
  const ang = skyAngle(t);
  skyGroup.quaternion.setFromAxisAngle(POLE, ang);
  trailU.uAng.value = ang;
  skyU.uSkyInv.value.setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(skyGroup.quaternion.clone().invert()));
  updateBirds(t, dt);
}

function renderShot(id, t, rt) {
  const g = applyShot(id, t);
  renderer.setRenderTarget(rt);
  renderer.render(scene, camera);
  return g;
}

let elapsed = 0, last = performance.now(), fpsAcc = 0, fpsN = 0, fpsShow = 0;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - last) / 1000; last = now;
  if (!(dt > 0) || dt > 0.1) dt = 1 / 60;
  elapsed += dt;
  const t = FIXED_T !== null ? FIXED_T : elapsed % DUR;
  updateWorld(t, dt);
  let mix = 0, gA, gB = [1, 1, 1];
  if (t >= DISSOLVE[0] && t < DISSOLVE[1]) {
    gA = renderShot(1, t, rtA);
    gB = renderShot(2, t, rtB);
    mix = smooth(DISSOLVE[0], DISSOLVE[1], t);
  } else {
    gA = renderShot(shotIdAt(t), t, rtA);
  }
  postMat.uniforms.uMix.value = mix;
  postMat.uniforms.uGA.value.set(gA[0], gA[1], gA[2]);
  postMat.uniforms.uGB.value.set(gB[0], gB[1], gB[2]);
  renderer.setRenderTarget(null);
  renderer.render(postScene, postCam);
  if (DEBUG) {
    fpsAcc += dt; fpsN++;
    if (fpsAcc > 0.5) { fpsShow = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; }
    hud.style.display = 'block';
    hud.textContent = `숏 ${shotIdAt(t)} · ${t.toFixed(2)}초 · ${fpsShow.toFixed(0)} fps`;
  }
  window.__chilseok = { t, shot: shotIdAt(t), ready: true };
  if (DEBUG) window.__dbg = { rainMesh, rainU, renderer, camera };
}
requestAnimationFrame(frame);
