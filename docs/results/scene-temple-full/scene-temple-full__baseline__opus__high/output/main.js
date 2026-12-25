// 잊힌 신전 — 20초 실시간 원테이크 (three.js r170)
// 모든 텍스처·지오메트리는 코드로 절차 생성한다. 외부 에셋 없음.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/* ============================================================
   0. 기본 설정
   ============================================================ */
const DUR = 20;
const QS = new URLSearchParams(location.search);
const FIXED_T = QS.has('t') ? parseFloat(QS.get('t')) : null;   // ?t=10.5 → 해당 시각에 정지(점검용)
const DEBUG = QS.has('debug');
const DBG_NOBEAM = QS.has('nobeam'), DBG_NOBLOOM = QS.has('nobloom'), DBG_NODOF = QS.has('nodof');                                   // ?debug → 시간·렌즈·FPS 표시
const D2R = Math.PI / 180;

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let rand = mulberry32(20240611);
const R = (a, b) => a + (b - a) * rand();
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// 렌즈: 36mm 폭 풀프레임 기준, 16:9 → 수직 시야각
const SENSOR_W = 0.036;
const vfovFromMM = (mm) => 2 * Math.atan((36 / (16 / 9) / 2) / mm) / D2R;
const mmFromVfov = (deg) => (36 / (16 / 9) / 2) / Math.tan(deg * D2R / 2);
const F24 = vfovFromMM(24), F28 = vfovFromMM(28), F35 = vfovFromMM(35), F85 = vfovFromMM(85);

// 돌리 줌: 6m 전진, 시야각 30°↔70°, 돌문 화면 크기 일정 → d·tan(fov/2) = K
const DOOR_Z = -15.0;
const TAN15 = Math.tan(15 * D2R), TAN35 = Math.tan(35 * D2R);
const DOLLY_D0 = 6 * TAN35 / (TAN35 - TAN15);   // 9.719m (8초 시점 돌문까지 거리)
const DOLLY_K = DOLLY_D0 * TAN15;               // 2.604
const WALK = 1.5;                               // m/s (걷는 속도) — 4~12초 동일
const zWalk = (t) => DOOR_Z + DOLLY_D0 - WALK * (t - 8);

// 보물/제단/벽화 배치
const HALL_C = V3(0, 0, -24);
const HALL_FLOOR = -2.4;
const TREASURE = V3(0, -1.02, -24);                 // 금빛 원반 중심 (초점·시선 목표)
const APPROACH = new THREE.Vector2(0.861, -0.509).normalize(); // 16~20초 접근 방향(xz)
const MURAL_DIST = 3.6;
const MURAL_C = V3(TREASURE.x + APPROACH.x * MURAL_DIST, -0.75, TREASURE.z + APPROACH.y * MURAL_DIST);
const camAlong = (dist, y) => [TREASURE.x - APPROACH.x * dist, y, TREASURE.z - APPROACH.y * dist];

/* ============================================================
   1. 렌더러 / 렌더 타깃
   ============================================================ */
const stage = document.getElementById('stage');
const errBox = document.getElementById('err');
window.addEventListener('error', (e) => { errBox.style.display = 'block'; errBox.textContent = '오류: ' + e.message; });

const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;          // 정적 장면 → 그림자 맵 1회만 계산
stage.appendChild(renderer.domElement);
const MAX_ANISO = renderer.capabilities.getMaxAnisotropy();

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(F24, 16 / 9, 0.05, 140);
camera.filmGauge = 36;

const sceneRT = new THREE.WebGLRenderTarget(16, 9, {
  type: THREE.HalfFloatType, samples: 4, depthBuffer: true,
  depthTexture: new THREE.DepthTexture(16, 9),
});

/* ============================================================
   2. GPU로 절차 텍스처 굽기 (사암 알베도/높이, 노멀)
   ============================================================ */
const NOISE_GLSL = /* glsl */`
float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*0.1031); p3 += dot(p3, p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
vec2 h22(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); p3 += dot(p3, p3.yzx+33.33); return fract((p3.xx+p3.yz)*p3.zy); }
float vn(vec2 p, float per){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
  float a=h12(mod(i,per)), b=h12(mod(i+vec2(1.,0.),per)), c=h12(mod(i+vec2(0.,1.),per)), d=h12(mod(i+vec2(1.,1.),per));
  return mix(mix(a,b,u.x),mix(c,d,u.x),u.y); }
float fbm(vec2 p, float per){ float s=0., a=.5; for(int i=0;i<6;i++){ s+=a*vn(p,per); p*=2.; per*=2.; a*=.5; } return s/0.984; }
float voroEdge(vec2 x, float per, out float id){
  vec2 n=floor(x), f=fract(x); vec2 mg=vec2(0.), mr=vec2(0.); float md=8.;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=vec2(float(i),float(j)); vec2 o=h22(mod(n+g,per)); vec2 r=g+o-f; float d=dot(r,r); if(d<md){md=d;mr=r;mg=g;} }
  id = h12(mod(n+mg,per)+7.1);
  md=8.;
  for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ vec2 g=mg+vec2(float(i),float(j)); vec2 o=h22(mod(n+g,per)); vec2 r=g+o-f;
    if(dot(mr-r,mr-r)>0.00001) md=min(md, dot(0.5*(mr+r), normalize(r-mr))); }
  return md; }
vec3 voro(vec2 x, float per){ vec2 n=floor(x), f=fract(x); float F1=8.; float id=0.;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=vec2(float(i),float(j)); vec2 o=h22(mod(n+g,per)); vec2 r=g+o-f; float d=dot(r,r); if(d<F1){F1=d; id=h12(mod(n+g,per)+3.3);} }
  return vec3(sqrt(F1), 0., id); }
`;
const BAKE_VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

const STONE_ALBEDO_FS = /* glsl */`
varying vec2 vUv; uniform float uCrack;
${NOISE_GLSL}
void main(){
  vec2 p = vUv;
  vec2 w = vec2(fbm(p*4., 4.), fbm(p*4.+vec2(5.2,1.3), 4.)) - 0.5;
  float grain = fbm(p*48., 48.);
  float fine = vn(p*192., 192.);
  float mott = fbm(p*3. + w*0.6, 3.);
  float id1; float e1 = voroEdge(p*3. + w*0.45, 3., id1);
  float id2; float e2 = voroEdge(p*9. + w*0.9, 9., id2);
  float cn = fbm(p*12.+vec2(3.1,7.7), 12.);
  float crack1 = (1.-smoothstep(0.0, 0.012 + 0.022*cn, e1)) * smoothstep(0.5, 0.66, cn + 0.1) * uCrack;
  float crack2 = (1.-smoothstep(0.0, 0.022, e2)) * smoothstep(0.6, 0.72, cn) * uCrack;
  vec3 pv = voro(p*26., 26.); float pit = (1.-smoothstep(0.05,0.22,pv.x)) * step(0.7, pv.z);
  float strata = 0.5+0.5*sin((p.y*7. + mott*0.6 + w.x*0.4)*6.2831853);
  float h = 0.62 + 0.22*(grain-0.5) + 0.07*(fine-0.5) + 0.25*(mott-0.5) + 0.05*strata;
  h += 0.06*smoothstep(0.0,0.2,e1);
  h -= 0.6*crack1 + 0.42*crack2 + 0.3*pit;
  h = clamp(h, 0., 1.);
  vec3 c1 = vec3(0.40,0.29,0.19), c2 = vec3(0.64,0.49,0.33), c3 = vec3(0.52,0.33,0.21);
  vec3 col = mix(c1, c2, smoothstep(0.25,0.75,mott + (grain-0.5)*0.5));
  col = mix(col, c3, strata*0.35);
  col *= 0.8 + 0.4*grain;
  col *= 0.94 + 0.12*fine;
  col = mix(col, col*vec3(0.9,0.94,0.84), id1*0.55);
  col *= mix(1.0, 0.3, max(crack1, crack2*0.8));
  col *= 1.0 - pit*0.55;
  gl_FragColor = vec4(col, h);
}`;
const STONE_NORMAL_FS = /* glsl */`
varying vec2 vUv; uniform sampler2D tH; uniform float uTexel; uniform float uK;
${NOISE_GLSL}
void main(){
  float l=texture2D(tH, vUv-vec2(uTexel,0.)).a, r=texture2D(tH, vUv+vec2(uTexel,0.)).a;
  float d=texture2D(tH, vUv-vec2(0.,uTexel)).a, u=texture2D(tH, vUv+vec2(0.,uTexel)).a;
  vec3 n = normalize(vec3((l-r)*uK, (d-u)*uK, 1.));
  float moss = fbm(vUv*5., 5.);
  gl_FragColor = vec4(n*0.5+0.5, moss);
}`;

function bake(rt, fs, uniforms = {}) {
  const mat = new THREE.ShaderMaterial({ vertexShader: BAKE_VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false });
  const q = new FullScreenQuad(mat);
  renderer.setRenderTarget(rt); q.render(renderer); renderer.setRenderTarget(null);
  q.dispose(); mat.dispose();
}
function texRT(size) {
  const rt = new THREE.WebGLRenderTarget(size, size, {
    wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false,
  });
  rt.texture.anisotropy = Math.min(8, MAX_ANISO);
  return rt;
}
const stoneA = texRT(1024), stoneN = texRT(1024), stoneA2 = texRT(1024), stoneN2 = texRT(1024);
bake(stoneA, STONE_ALBEDO_FS, { uCrack: { value: 1 } });
bake(stoneN, STONE_NORMAL_FS, { tH: { value: stoneA.texture }, uTexel: { value: 1 / 1024 }, uK: { value: 9.0 } });
bake(stoneA2, STONE_ALBEDO_FS, { uCrack: { value: 0.15 } });   // 부조용: 균열 적게
bake(stoneN2, STONE_NORMAL_FS, { tH: { value: stoneA2.texture }, uTexel: { value: 1 / 1024 }, uK: { value: 6.0 } });

/* ============================================================
   3. 재질
   ============================================================ */
const shared = {
  uTime: { value: 0 },
  uInteriorAmb: { value: new THREE.Color().setRGB(0.010, 0.008, 0.007) },
  uHallAmb: { value: new THREE.Color().setRGB(0, 0, 0) },
  uSkyAmb: { value: new THREE.Color().setRGB(0, 0, 0) },
};

// 삼면 투영(트라이플래너) 사암 재질: 이끼, 틈 어둡게, 실내 환경광 차단
function stoneMaterial(o = {}) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0 });
  const u = {
    tStoneA: { value: o.smooth ? stoneA2.texture : stoneA.texture }, tStoneN: { value: o.smooth ? stoneN2.texture : stoneN.texture },
    uTpScale: { value: o.scale ?? 0.42 }, uMoss: { value: o.moss ?? 0.6 },
    uMossCol: { value: new THREE.Color(o.mossCol ?? 0x3f5f1c) }, uTint: { value: new THREE.Color(o.tint ?? 0xffffff) },
    uNS: { value: o.ns ?? 1.0 }, uInteriorAmb: shared.uInteriorAmb, uHallAmb: shared.uHallAmb, uSkyAmb: shared.uSkyAmb,
  };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vTpPos;\nvarying vec3 vTpNrm;')
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
      { vec4 tp = vec4(transformed, 1.0); vec3 tn = objectNormal;
      #ifdef USE_INSTANCING
        tp = instanceMatrix * tp; tn = mat3(instanceMatrix) * tn;
      #endif
        tp = modelMatrix * tp; vTpPos = tp.xyz; vTpNrm = normalize(mat3(modelMatrix) * tn); }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
      varying vec3 vTpPos; varying vec3 vTpNrm;
      uniform sampler2D tStoneA; uniform sampler2D tStoneN; uniform float uTpScale; uniform float uMoss;
      uniform vec3 uMossCol; uniform vec3 uTint; uniform float uNS; uniform vec3 uInteriorAmb; uniform vec3 uHallAmb; uniform vec3 uSkyAmb;`)
      .replace('#include <map_fragment>', `
      vec3 tpN0 = normalize(vTpNrm);
      vec3 tpW = pow(abs(tpN0), vec3(5.0)); tpW /= (tpW.x + tpW.y + tpW.z);
      vec3 tpP = vTpPos * uTpScale;
      vec2 tpUVx = tpP.zy, tpUVy = tpP.xz + vec2(0.37, 0.11), tpUVz = tpP.xy + vec2(0.71, 0.53);
      vec4 tpA = texture2D(tStoneA, tpUVx) * tpW.x + texture2D(tStoneA, tpUVy) * tpW.y + texture2D(tStoneA, tpUVz) * tpW.z;
      vec4 tpL = texture2D(tStoneN, vTpPos.xz * 0.045 + vTpPos.y * 0.031);
      float tpH = tpA.a;
      float mn = tpL.a;
      float zone = max(smoothstep(-6.0, 1.0, vTpPos.z), 0.2);
      float hallD = length(vTpPos.xz - vec2(0.0, -24.0));
      zone = max(zone, (1.0 - smoothstep(1.5, 8.5, hallD)) * smoothstep(-15.5, -16.5, vTpPos.z) * 0.7);
      float mossV = (tpN0.y * 0.5 + 0.5) * 0.85 + (mn - 0.5) * 1.5 + (0.55 - tpH) * 0.7;
      float tpMoss = smoothstep(0.62, 0.9, mossV * mix(0.55, 1.2, zone) * uMoss * 1.25) * step(0.001, uMoss);
      vec3 tpCol = tpA.rgb * uTint * (0.82 + 0.36 * mn);
      tpCol = mix(tpCol, uMossCol * (0.5 + 0.8 * mn) * (0.65 + 0.7 * tpH), tpMoss);
      float tpCav = mix(0.28, 1.0, smoothstep(0.05, 0.5, tpH));
      diffuseColor.rgb *= tpCol * tpCav;
      float tpRough = mix(0.9 - 0.12 * tpH, 0.97, tpMoss);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = tpRough;')
      .replace('#include <normal_fragment_maps>', `{
        vec3 wn = tpN0;
        vec3 tnx = texture2D(tStoneN, tpUVx).xyz * 2.0 - 1.0; tnx.xy *= uNS;
        vec3 tny = texture2D(tStoneN, tpUVy).xyz * 2.0 - 1.0; tny.xy *= uNS;
        vec3 tnz = texture2D(tStoneN, tpUVz).xyz * 2.0 - 1.0; tnz.xy *= uNS;
        tnx = vec3(tnx.xy + wn.zy, abs(tnx.z) * wn.x);
        tny = vec3(tny.xy + wn.xz, abs(tny.z) * wn.y);
        tnz = vec3(tnz.xy + wn.xy, abs(tnz.z) * wn.z);
        vec3 wN = normalize(tnx.zyx * tpW.x + tny.xzy * tpW.y + tnz.xyz * tpW.z);
        normal = normalize((viewMatrix * vec4(wN, 0.0)).xyz);
      }`)
      .replace('#include <lights_fragment_end>', `
      { float tpAmb = smoothstep(-2.5, 0.8, vTpPos.z); irradiance = irradiance * tpAmb + uInteriorAmb * (1.0 - tpAmb);
        float hm = smoothstep(-15.6, -16.6, vTpPos.z);
        vec2 dd = vTpPos.xz - vec2(0.3, -24.2);
        irradiance += uHallAmb * hm * (0.65 + 0.35 * (1.0 - tpN0.y)) / (1.0 + dot(dd, dd) / 14.0);
        irradiance += uSkyAmb * hm * smoothstep(3.0, 12.5, vTpPos.y) * (0.5 + 0.5 * max(0.0, -tpN0.y)); }
      #include <lights_fragment_end>`);
  };
  m.customProgramCacheKey = () => 'temple-stone';
  return m;
}

const matStone = stoneMaterial({});
const matStoneDark = stoneMaterial({ tint: 0xb9a48c, moss: 0.35, smooth: true, ns: 0.6 });
const matRelief = stoneMaterial({ tint: 0xe0d2bd, moss: 0.45, smooth: true, ns: 0.55 });
const matGround = stoneMaterial({ tint: 0x6b5a45, moss: 1.6, scale: 0.6, mossCol: 0x3a4f19, ns: 1.4 });
const matBark = stoneMaterial({ tint: 0x5a4434, moss: 1.1, scale: 1.3, mossCol: 0x41591d, ns: 1.6 });
const matWood = new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.85 });
const matBronze = new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 0.5, metalness: 0.7 });

// 나뭇잎 아틀라스(캔버스) — 왼쪽: 넓은 잎, 오른쪽: 고사리
function makeLeafAtlas() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const g = c.getContext('2d');
  const rnd = mulberry32(77);
  // 넓은 잎
  g.save(); g.translate(256, 0);
  const hw = (y) => 236 * Math.pow(Math.max(0, Math.sin(Math.PI * (1004 - y) / 984)), 0.72);
  const outline = () => { g.beginPath(); g.moveTo(0, 1004); for (let y = 1004; y >= 20; y -= 8) g.lineTo(-hw(y), y); for (let y = 20; y <= 1004; y += 8) g.lineTo(hw(y), y); g.closePath(); };
  outline();
  const gr = g.createLinearGradient(0, 1004, 0, 20);
  gr.addColorStop(0, '#2a4616'); gr.addColorStop(0.5, '#3f6c21'); gr.addColorStop(1, '#5d8c2e');
  g.fillStyle = gr; g.fill();
  g.save(); outline(); g.clip();
  for (let i = 0; i < 380; i++) { g.fillStyle = `rgba(${20 + rnd() * 50 | 0},${45 + rnd() * 60 | 0},${10 + rnd() * 25 | 0},0.16)`; g.beginPath(); g.ellipse((rnd() - 0.5) * 480, rnd() * 1000, 8 + rnd() * 40, 4 + rnd() * 18, rnd() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(175,205,115,0.33)'; g.lineWidth = 3;
  for (let i = 0; i < 17; i++) { const y = 985 - i * 56; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(s * hw(y) * 0.55, y - 34, s * hw(y - 85) * 1.02, y - 100); g.stroke(); } }
  for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(120,95,40,0.35)'; g.beginPath(); g.ellipse((rnd() - 0.5) * 300, 200 + rnd() * 700, 10 + rnd() * 26, 6 + rnd() * 14, rnd() * 3, 0, 7); g.fill(); }
  g.lineWidth = 16; g.strokeStyle = 'rgba(14,28,7,0.6)'; outline(); g.stroke();
  g.restore();
  g.strokeStyle = '#a3bd6c'; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 1004); g.lineTo(0, 30); g.stroke();
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 4; i++) { const y = 250 + rnd() * 600, s = rnd() < 0.5 ? -1 : 1; const ex = s * hw(y) * 1.1; g.beginPath(); g.moveTo(ex, y - 6); g.lineTo(s * (18 + rnd() * 50), y - 30 - rnd() * 30); g.lineTo(ex, y + 10); g.closePath(); g.fill(); }
  g.restore(); g.globalCompositeOperation = 'source-over';
  // 고사리
  g.save(); g.translate(768, 0);
  g.strokeStyle = '#4d6a22'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 1010); g.quadraticCurveTo(14, 500, 6, 24); g.stroke();
  for (let y = 990; y > 40; y -= 22) {
    const L = 225 * Math.pow(Math.sin(Math.PI * (1010 - y) / 985), 0.8); const xr = 14 * (1 - Math.pow((y - 500) / 500, 2));
    for (const s of [1, -1]) {
      g.save(); g.translate(xr, y); g.rotate(s === 1 ? -0.38 : Math.PI + 0.38);
      g.fillStyle = `rgb(${46 + rnd() * 25 | 0},${88 + rnd() * 40 | 0},${24 + rnd() * 15 | 0})`;
      g.beginPath(); g.ellipse(L / 2, 0, L / 2, 8 + L * 0.035, 0, 0, 7); g.fill(); g.restore();
    }
  }
  g.restore();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = Math.min(8, MAX_ANISO);
  return tex;
}
const leafTex = makeLeafAtlas();
function leafMaterial(emissive = 0.12) {
  const m = new THREE.MeshStandardMaterial({ map: leafTex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.62, metalness: 0,
    emissiveMap: leafTex, emissive: new THREE.Color().setRGB(0.5 * emissive, 0.8 * emissive, 0.25 * emissive) });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = shared.uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 lip = instanceMatrix[3].xyz;
      #else
        vec3 lip = modelMatrix[3].xyz;
      #endif
      float lsw = sin(uTime*1.1 + lip.x*0.7 + lip.z*0.5)*0.6 + sin(uTime*2.3 + lip.y*1.3 + lip.x)*0.4;
      transformed.z += lsw * 0.035 * position.y * position.y;`);
  };
  m.customProgramCacheKey = () => 'leaf-sway';
  return m;
}
const matLeaf = leafMaterial(0.14);
const matVine = new THREE.MeshStandardMaterial({ color: 0x24321a, roughness: 0.8 });

// 금 / 보석 (환경 맵 반사)
function makeGoldEnv() {
  const envScene = new THREE.Scene();
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec3 vDir; void main(){ vec3 d = normalize(vDir); vec3 c = vec3(0.014,0.010,0.007);
      c += vec3(7.0,7.6,8.6)*pow(max(d.y,0.),46.);
      c += vec3(0.22,0.24,0.28)*pow(max(d.y,0.),4.);
      for(int i=0;i<7;i++){ float a=float(i)*0.8976+0.4; vec3 td=normalize(vec3(sin(a),0.08+0.1*sin(a*3.),cos(a))); c += vec3(3.2,1.35,0.38)*pow(max(dot(d,td),0.),70.); }
      c += vec3(0.10,0.06,0.025)*smoothstep(0.1,-0.6,d.y);
      gl_FragColor = vec4(c,1.); }`,
  });
  envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 64, 32), mat));
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(envScene, 0, 0.1, 100).texture;
  pm.dispose();
  return tex;
}
const goldEnv = makeGoldEnv();
const matGold = new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(1.0, 0.70, 0.30), metalness: 1, roughness: 0.2,
  envMap: goldEnv, envMapIntensity: 1.3, normalMap: stoneN.texture, normalScale: new THREE.Vector2(0.12, 0.12) });
const matGoldPolish = new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(1.0, 0.74, 0.34), metalness: 1, roughness: 0.1, envMap: goldEnv, envMapIntensity: 1.5 });
const matRuby = new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(0.55, 0.01, 0.03), roughness: 0.06, metalness: 0.1, envMap: goldEnv, envMapIntensity: 1.6, emissive: new THREE.Color().setRGB(0.25, 0.0, 0.01) });
const matJade = new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(0.02, 0.32, 0.24), roughness: 0.08, metalness: 0.05, envMap: goldEnv, envMapIntensity: 1.4, emissive: new THREE.Color().setRGB(0.0, 0.05, 0.035) });

/* ============================================================
   4. 부조(릴리프) 높이 맵 — 캔버스로 그리고 평면 메시를 변위
   ============================================================ */
function canvas2d(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function boxBlur(a, w, h, r) {
  const o = new Float32Array(a.length);
  for (let y = 0; y < h; y++) { let s = 0; for (let x = -r; x <= r; x++) s += a[y * w + clamp(x, 0, w - 1)]; for (let x = 0; x < w; x++) { o[y * w + x] = s / (2 * r + 1); s += a[y * w + clamp(x + r + 1, 0, w - 1)] - a[y * w + clamp(x - r, 0, w - 1)]; } }
  const o2 = new Float32Array(a.length);
  for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += o[clamp(y, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { o2[y * w + x] = s / (2 * r + 1); s += o[clamp(y + r + 1, 0, h - 1) * w + x] - o[clamp(y - r, 0, h - 1) * w + x]; } }
  return o2;
}
function heightData(c, blur = 2) {
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  let a = new Float32Array(c.width * c.height);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4] / 255;
  a = boxBlur(a, c.width, c.height, blur); a = boxBlur(a, c.width, c.height, Math.max(1, blur - 1));
  return { a, w: c.width, h: c.height };
}
function reliefGeometry(w, h, sw, shh, hd, depth) {
  const g = new THREE.PlaneGeometry(w, h, sw, shh);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const u = uv.getX(i), v = uv.getY(i);
    const fx = u * (hd.w - 1), fy = (1 - v) * (hd.h - 1);
    const x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(x0 + 1, hd.w - 1), y1 = Math.min(y0 + 1, hd.h - 1);
    const tx = fx - x0, ty = fy - y0;
    const a = hd.a;
    const hv = lerp(lerp(a[y0 * hd.w + x0], a[y0 * hd.w + x1], tx), lerp(a[y1 * hd.w + x0], a[y1 * hd.w + x1], tx), ty);
    p.setZ(i, hv * depth);
  }
  g.computeVertexNormals();
  return g;
}
// 상형문자 패널
function drawGlyphPanel(g, W, H, rnd) {
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#fff'; g.lineWidth = 12; g.strokeRect(10, 10, W - 20, H - 20);
  g.lineWidth = 4; g.strokeStyle = '#bbb'; g.strokeRect(26, 26, W - 52, H - 52);
  const cols = 2, rows = 3, cw = (W - 70) / cols, ch = (H - 70) / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = 35 + c * cw, y = 35 + r * ch, cx = x + cw / 2, cy = y + ch / 2, s = Math.min(cw, ch) * 0.4;
    g.fillStyle = '#d0d0d0'; g.beginPath(); g.roundRect(x + 6, y + 6, cw - 12, ch - 12, 18); g.fill();
    g.fillStyle = '#383838'; g.strokeStyle = '#383838'; g.lineWidth = 7;
    const k = (rnd() * 6) | 0;
    if (k === 0) { // 얼굴
      g.beginPath(); g.arc(cx, cy, s * 0.9, 0, 7); g.lineWidth = 8; g.stroke();
      g.beginPath(); g.arc(cx - s * 0.35, cy - s * 0.2, s * 0.16, 0, 7); g.arc(cx + s * 0.35, cy - s * 0.2, s * 0.16, 0, 7); g.fill();
      g.fillRect(cx - s * 0.4, cy + s * 0.3, s * 0.8, s * 0.14);
    } else if (k === 1) { // 소용돌이
      g.beginPath(); for (let a = 0; a < 15; a += 0.15) { const rr = s * 0.08 * a; g.lineTo(cx + Math.cos(a) * rr * 0.9, cy + Math.sin(a) * rr * 0.9); } g.lineWidth = 8; g.stroke();
    } else if (k === 2) { // 계단 무늬
      g.lineWidth = 9; g.beginPath(); let px = cx - s, py = cy + s * 0.7; g.moveTo(px, py);
      for (let i = 0; i < 4; i++) { py -= s * 0.35; g.lineTo(px, py); px += s * 0.5; g.lineTo(px, py); } g.stroke();
      g.beginPath(); g.arc(cx + s * 0.55, cy + s * 0.45, s * 0.2, 0, 7); g.fill();
    } else if (k === 3) { // 동심원
      for (let i = 3; i > 0; i--) { g.beginPath(); g.arc(cx, cy, s * 0.3 * i, 0, 7); g.lineWidth = 6; g.stroke(); }
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.arc(cx + Math.cos(a) * s * 1.05, cy + Math.sin(a) * s * 1.05, s * 0.08, 0, 7); g.fill(); }
    } else if (k === 4) { // 뱀
      g.lineWidth = 14; g.beginPath(); for (let i = 0; i <= 40; i++) { const xx = cx - s + i / 40 * 2 * s; g.lineTo(xx, cy + Math.sin(i / 40 * Math.PI * 3) * s * 0.4); } g.stroke();
      g.beginPath(); g.arc(cx + s, cy, s * 0.22, 0, 7); g.fill();
    } else { // 사람 형상
      g.beginPath(); g.arc(cx, cy - s * 0.55, s * 0.25, 0, 7); g.fill();
      g.fillRect(cx - s * 0.3, cy - s * 0.25, s * 0.6, s * 0.75);
      g.fillRect(cx - s * 0.75, cy - s * 0.2, s * 0.45, s * 0.12); g.fillRect(cx + s * 0.3, cy - s * 0.45, s * 0.12, s * 0.4);
      for (let i = 0; i < 5; i++) { g.save(); g.translate(cx, cy - s * 0.7); g.rotate(-0.9 + i * 0.45); g.fillRect(-4, -s * 0.6, 8, s * 0.4); g.restore(); }
    }
  }
  // 풍화 손상
  g.fillStyle = '#000';
  for (let i = 0; i < 26; i++) { g.globalAlpha = 0.35 + rnd() * 0.5; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 4 + rnd() * 22, 3 + rnd() * 12, rnd() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
}
function drawFigurePanel(g, W, H, rnd, flip) {
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#fff'; g.lineWidth = 12; g.strokeRect(10, 10, W - 20, H - 20);
  g.save(); if (flip) { g.translate(W, 0); g.scale(-1, 1); }
  const cx = W * 0.45, base = H * 0.88;
  g.fillStyle = '#cfcfcf';
  for (let i = 0; i < 7; i++) { g.save(); g.translate(cx, H * 0.3); g.rotate(-1.3 + i * 0.32); g.beginPath(); g.ellipse(0, -H * 0.13, 13, H * 0.12, 0, 0, 7); g.fill(); g.restore(); }
  g.fillStyle = '#e8e8e8';
  g.beginPath(); g.arc(cx, H * 0.32, W * 0.12, 0, 7); g.fill();
  g.beginPath(); g.moveTo(cx + W * 0.1, H * 0.3); g.lineTo(cx + W * 0.2, H * 0.34); g.lineTo(cx + W * 0.1, H * 0.37); g.fill();
  g.beginPath(); g.moveTo(cx - W * 0.14, H * 0.42); g.lineTo(cx + W * 0.14, H * 0.42); g.lineTo(cx + W * 0.2, H * 0.68); g.lineTo(cx - W * 0.2, H * 0.68); g.fill();
  g.fillRect(cx - W * 0.16, H * 0.68, W * 0.1, base - H * 0.68); g.fillRect(cx + W * 0.05, H * 0.68, W * 0.1, base - H * 0.68);
  g.save(); g.translate(cx + W * 0.1, H * 0.46); g.rotate(-0.9); g.fillRect(0, -10, W * 0.3, 20); g.restore();
  const dx = cx + W * 0.33, dy = H * 0.22;
  g.beginPath(); g.arc(dx, dy, W * 0.11, 0, 7); g.fill();
  g.fillStyle = '#7a7a7a'; g.beginPath(); g.arc(dx, dy, W * 0.06, 0, 7); g.fill();
  g.fillStyle = '#d8d8d8'; for (let i = 0; i < 12; i++) { g.save(); g.translate(dx, dy); g.rotate(i * Math.PI / 6); g.fillRect(-4, W * 0.12, 8, W * 0.06); g.restore(); }
  g.fillStyle = '#505050'; g.beginPath(); g.arc(cx + W * 0.04, H * 0.31, 6, 0, 7); g.fill();
  g.restore();
  g.fillStyle = '#000';
  for (let i = 0; i < 20; i++) { g.globalAlpha = 0.3 + rnd() * 0.5; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 4 + rnd() * 18, 3 + rnd() * 10, rnd() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
}
function drawSunLeaf(g, W, H, right) {
  g.fillStyle = '#1a1a1a'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#fff'; g.lineWidth = 14; g.strokeRect(9, 9, W - 18, H - 18);
  const cx = right ? 0 : W, cy = H * 0.42, Rr = W * 0.78;
  g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip();
  g.fillStyle = '#d8d8d8'; for (let i = 0; i < 24; i++) { g.save(); g.translate(cx, cy); g.rotate(i * Math.PI / 12); g.beginPath(); g.moveTo(-14, Rr * 0.8); g.lineTo(0, Rr * 1.12); g.lineTo(14, Rr * 0.8); g.fill(); g.restore(); }
  g.beginPath(); g.arc(cx, cy, Rr * 0.8, 0, 7); g.fillStyle = '#c8c8c8'; g.fill();
  g.beginPath(); g.arc(cx, cy, Rr * 0.62, 0, 7); g.fillStyle = '#6a6a6a'; g.fill();
  g.beginPath(); g.arc(cx, cy, Rr * 0.5, 0, 7); g.fillStyle = '#e0e0e0'; g.fill();
  g.beginPath(); g.arc(cx, cy, Rr * 0.2, 0, 7); g.fillStyle = '#5a5a5a'; g.fill();
  g.restore();
  g.fillStyle = '#cfcfcf';
  for (let i = 0; i < 6; i++) { const y = H * 0.78 + i * 0; g.fillRect(30 + i * (W - 60) / 6, H * 0.8, (W - 60) / 6 - 12, 30); g.fillRect(30 + i * (W - 60) / 6, H * 0.86 + (i % 2) * 22, (W - 60) / 12, 24); }
}
function drawLintel(g, W, H, rnd) {
  g.fillStyle = '#111'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#fff'; g.lineWidth = 10; g.strokeRect(8, 8, W - 16, H - 16);
  const n = 9; const cw = (W - 40) / n;
  for (let i = 0; i < n; i++) {
    const x = 20 + i * cw;
    g.fillStyle = i === (n >> 1) ? '#f0f0f0' : '#c8c8c8';
    if (i === (n >> 1)) { g.beginPath(); g.arc(x + cw / 2, H / 2, H * 0.36, 0, 7); g.fill(); g.fillStyle = '#444'; g.beginPath(); g.arc(x + cw / 2, H / 2, H * 0.16, 0, 7); g.fill(); }
    else { g.beginPath(); g.roundRect(x + 8, H * 0.2, cw - 16, H * 0.6, 10); g.fill(); g.fillStyle = '#4a4a4a'; g.lineWidth = 6; g.strokeStyle = '#4a4a4a';
      g.beginPath(); g.moveTo(x + 18, H * 0.65); g.lineTo(x + 18, H * 0.42); g.lineTo(x + cw / 2, H * 0.42); g.lineTo(x + cw / 2, H * 0.3); g.lineTo(x + cw - 18, H * 0.3); g.stroke(); }
  }
  g.fillStyle = '#000'; for (let i = 0; i < 18; i++) { g.globalAlpha = 0.4; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 5 + rnd() * 20, 3 + rnd() * 9, rnd() * 3, 0, 7); g.fill(); } g.globalAlpha = 1;
}
function reliefMesh(w, h, cw, chh, draw, depth, seg = 64, mat = matRelief) {
  const [c, g] = canvas2d(cw, chh); draw(g, cw, chh);
  const hd = heightData(c, 2);
  const sw = Math.round(seg * Math.max(1, w / h)), sh = Math.round(seg * Math.max(1, h / w));
  const m = new THREE.Mesh(reliefGeometry(w, h, sw, sh, hd, depth), mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

/* ============================================================
   5. 블록 지오메트리 (인스턴싱)
   ============================================================ */
const blockList = [];
function addBlock(x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0, tint = 1) { blockList.push([x, y, z, sx, sy, sz, ry, rx, rz, tint]); }
function fillRun(a, b, minL, maxL, cb) {
  let p = a, first = true;
  while (b - p > 0.04) {
    let L = first ? R(minL * 0.4, maxL) : R(minL, maxL); first = false;
    if (b - p - L < minL * 0.6) L = b - p;
    cb(p, p + L); p += L;
  }
}
function subtract(iv, holes) {
  let out = [iv];
  for (const [h0, h1] of holes) {
    const nx = [];
    for (const [a, b] of out) { if (h1 <= a || h0 >= b) { nx.push([a, b]); continue; } if (h0 > a) nx.push([a, h0]); if (h1 < b) nx.push([h1, b]); }
    out = nx;
  }
  return out;
}
const GAP = 0.028;
// xy 평면 벽 (정면 z = zf, 뒤로 depth)
function wallXY(x0, x1, y0, y1, zf, depth, ch, openings = [], tint = 1) {
  for (let y = y0; y < y1 - 0.01; y += ch) {
    const h = Math.min(ch, y1 - y);
    const holes = openings.filter(o => y < o.y1 - 0.01 && y + h > o.y0 + 0.01).map(o => [o.x0, o.x1]);
    for (const [a, b] of subtract([x0, x1], holes)) fillRun(a, b, 0.7, 1.6, (p, q) => {
      const tt = tint * R(0.8, 1.12);
      addBlock((p + q) / 2, y + h / 2, zf - depth / 2 + R(-0.025, 0.025), q - p - GAP, h - GAP, depth, R(-0.012, 0.012), R(-0.006, 0.006), R(-0.008, 0.008), tt);
    });
  }
}
// zy 평면 벽 (안쪽 면 x = side*xin, 바깥으로 depth)
function wallZY(side, xin, z0, z1, y0, y1, ch, holesFn = () => [], tint = 1) {
  for (let y = y0; y < y1 - 0.01; y += ch) {
    const h = Math.min(ch, y1 - y);
    for (const [a, b] of subtract([z0, z1], holesFn(y, y + h))) fillRun(a, b, 0.7, 1.5, (p, q) => {
      const tt = tint * R(0.8, 1.12);
      addBlock(side * (xin + 0.3) + side * R(-0.02, 0.03), y + h / 2, (p + q) / 2, 0.6, h - GAP, q - p - GAP, R(-0.012, 0.012), R(-0.006, 0.006), R(-0.006, 0.006), tt);
    });
  }
}

/* ---------- 5a. 정면 파사드 (z = 0) ---------- */
const ENT_W = 1.6, ENT_H = 4.2;
wallXY(-8.5, 8.5, 0, 7.0, 0, 0.8, 0.58, [{ x0: -ENT_W, x1: ENT_W, y0: 0, y1: ENT_H + 0.9 }, { x0: -2.6, x1: 2.6, y0: 0, y1: 4.6 }]);
// 입구 양옆 기둥 (사각)
for (const s of [-1, 1]) {
  for (let y = 0; y < 4.6; y += 0.575) addBlock(s * 2.1, y + 0.2875, 0.05, 1.0 - GAP, 0.575 - GAP, 0.9, R(-0.02, 0.02), 0, 0, R(0.85, 1.05));
  addBlock(s * 2.1, 4.75, 0.12, 1.25, 0.3, 1.05, 0, 0, 0, 0.9);
}
// 인방(상인방) 블록 — 부조 붙임
addBlock(0, ENT_H + 0.45, -0.2, 3.2, 0.9 - GAP, 1.2, 0, 0, 0, 0.95);
addBlock(0, 5.4, -0.3, 6.0, 0.4, 1.2, 0, 0, 0, 0.9);
// 상층(뒤로 물러선 단)
wallXY(-6.5, 6.5, 7.0, 10.0, -1.4, 1.0, 0.6, [], 0.92);
wallXY(-3.2, 3.2, 10.0, 11.4, -2.6, 1.0, 0.7, [], 0.9);
addBlock(0, 7.1, -0.75, 17.5, 0.25, 1.6, 0, 0, 0, 0.8);   // 처마
addBlock(0, 10.1, -2.0, 13.4, 0.22, 1.4, 0, 0, 0, 0.8);
// 입구 통로 (z 0 → -0.8)
for (const s of [-1, 1]) wallZY(s, ENT_W, -0.82, 0.0, 0, ENT_H, 0.6);
// 무너진 파사드 블록 / 쓰러진 기둥
addBlock(3.4, 0.28, 1.6, 1.1, 0.56, 0.7, 0.5, 0.05, 0.12, 0.9);
addBlock(-3.1, 0.22, 2.3, 0.9, 0.45, 0.7, -0.3, 0.0, -0.08, 0.85);
addBlock(-4.4, 0.3, 0.9, 1.3, 0.6, 0.8, 0.2, 0, 0.1, 0.85);
addBlock(2.6, 0.2, 3.6, 0.7, 0.4, 0.6, 0.9, 0.1, 0, 0.9);

/* ---------- 5b. 복도 (x ±2, z -0.8 → -15) ---------- */
const COR_X = 2.0;
const TORCH_Z = [-1.9, -3.5, -5.1, -6.7, -8.3, -9.9, -11.5, -13.1];
const TORCH_SIDE = [-1, 1, -1, 1, -1, 1, -1, 1];
const PANELS = []; // {side, z}
TORCH_Z.forEach((z, i) => PANELS.push({ side: -TORCH_SIDE[i], z }));
for (const s of [-1, 1]) {
  wallZY(s, COR_X, -15.0, -0.8, 0, 4.5, 0.5, (y0, y1) => (y0 < 2.5 - 0.01 && y1 > 1.0 + 0.01)
    ? PANELS.filter(p => p.side === s).map(p => [p.z - 0.62, p.z + 0.62]) : []);
  // 패널 뒤 받침
  for (const p of PANELS.filter(p => p.side === s)) addBlock(s * (COR_X + 0.42), 1.75, p.z, 0.45, 1.5, 1.24, 0, 0, 0, 0.7);
  // 내쌓기(코벨) 천장
  const steps = [[4.5, 4.95, 1.68], [4.95, 5.4, 1.32], [5.4, 5.85, 0.96]];
  for (const [y0, y1, xi] of steps) fillRun(-15.0, -0.8, 0.8, 1.6, (p, q) => addBlock(s * (xi + (1.1 + COR_X - xi) / 2), (y0 + y1) / 2, (p + q) / 2, 1.1 + (COR_X - xi), y1 - y0 - GAP, q - p - GAP, R(-0.01, 0.01), 0, 0, R(0.75, 1.0)));
}
fillRun(-15.0, -0.8, 0.6, 1.0, (p, q) => addBlock(0, 6.05, (p + q) / 2, 2.4, 0.4, q - p - GAP, 0, 0, 0, R(0.7, 0.95)));
addBlock(0, 6.6, -7.9, 8.0, 0.7, 15.0, 0, 0, 0, 0.6);
addBlock(0, -0.45, -8.1, 7.2, 0.5, 16.6, 0, 0, 0, 0.3);              // 바닥 아래 막음                // 지붕(햇빛 차단)
for (const s of [-1, 1]) addBlock(s * 3.2, 3.2, -7.9, 0.8, 6.4, 15.0, 0, 0, 0, 0.5);
// 바닥 판석
for (let z = -0.8; z > -15.0; z -= 1.0) {
  const off = (Math.round(-z) % 2) * 0.5;
  fillRun(-COR_X, COR_X, 0.8, 1.3, (p, q) => addBlock((p + q) / 2, -0.1 + R(-0.012, 0.004), z - 0.5, q - p - GAP, 0.2, 1.0 - GAP, R(-0.02, 0.02), R(-0.01, 0.01), R(-0.01, 0.01), R(0.6, 0.85)));
  void off;
}
fillRun(-ENT_W, ENT_W, 0.8, 1.2, (p, q) => addBlock((p + q) / 2, -0.1, -0.4, q - p - GAP, 0.2, 0.8 - GAP, 0, 0, 0, 0.75));
// 끝벽(돌문 벽) z -15 → -15.9
const DOOR_W = 1.4, DOOR_H = 4.2;
wallXY(-COR_X - 0.6, COR_X + 0.6, 0, 6.3, DOOR_Z, 0.9, 0.5, [{ x0: -DOOR_W, x1: DOOR_W, y0: 0, y1: DOOR_H + 0.75 }]);
addBlock(0, DOOR_H + 0.4, DOOR_Z - 0.4, 3.4, 0.8 - GAP, 1.0, 0, 0, 0, 0.95);  // 문 인방
for (const s of [-1, 1]) addBlock(s * 1.62, DOOR_H / 2, DOOR_Z + 0.02, 0.45, DOOR_H, 0.6, 0, 0, 0, 0.9); // 문설주
// 통로 바닥 / 통로 벽 (z -15 → -16.3)
fillRun(-DOOR_W, DOOR_W, 0.7, 1.1, (p, q) => addBlock((p + q) / 2, -0.1, -15.65, q - p - GAP, 0.2, 1.3, 0, 0, 0, 0.7));
for (const s of [-1, 1]) addBlock(s * (DOOR_W + 0.35), DOOR_H / 2, -15.75, 0.7, DOOR_H, 1.4, 0, 0, 0, 0.8);
// 복도 잔해
for (let i = 0; i < 14; i++) { const s = rand() < 0.5 ? -1 : 1; addBlock(s * R(1.3, 1.85), R(0.05, 0.12), R(-14, -1.2), R(0.15, 0.45), R(0.1, 0.25), R(0.15, 0.45), R(0, 3), R(-0.3, 0.3), R(-0.3, 0.3), R(0.6, 0.9)); }

/* ---------- 5c. 원형 홀 ---------- */
const polar = (r, phi, y) => [HALL_C.x + r * Math.sin(phi), y, HALL_C.z + r * Math.cos(phi)];
// 안쪽 바닥
for (let gx = -5.3; gx <= 5.3; gx += 0.96) for (let gz = -5.3; gz <= 5.3; gz += 0.96) {
  if (Math.hypot(gx, gz) > 5.15) continue;
  addBlock(HALL_C.x + gx, HALL_FLOOR - 0.12 + R(-0.015, 0.005), HALL_C.z + gz, 0.96 - GAP, 0.24, 0.96 - GAP, R(-0.03, 0.03), R(-0.01, 0.01), R(-0.01, 0.01), R(0.55, 0.8));
}
// 동심원 계단 (r 5 → 8.35, 높이 -2.4 → 0)
for (let k = 0; k < 6; k++) {
  const rIn = 5 + 0.5 * k, rOut = k === 5 ? 8.4 : rIn + 0.52, rm = (rIn + rOut) / 2, top = HALL_FLOOR + 0.4 * (k + 1);
  const N = Math.round(2 * Math.PI * rm / 0.95); const off = rand();
  for (let i = 0; i < N; i++) {
    const phi = (i + off) / N * Math.PI * 2;
    let drop = 0, tilt = 0; if (rand() < 0.06) { drop = R(0.04, 0.16); tilt = R(-0.08, 0.08); }
    const hgt = top - (HALL_FLOOR - 0.2);
    const [x, , z] = polar(rm, phi, 0);
    addBlock(x, (HALL_FLOOR - 0.2) + hgt / 2 - drop, z, 2 * Math.PI * rm / N - GAP, hgt, rOut - rIn - GAP * 0.5, phi, tilt, tilt * 0.5, R(0.65, 1.0));
  }
}
// 원형 벽 (r 8.35 → 8.95, y 0 → 7)
const HALL_WALL_R = 8.35;
for (let c = 0; c < 12; c++) {
  const y0 = c * 0.58, rm = HALL_WALL_R + 0.3; const N = Math.round(2 * Math.PI * rm / 1.15); const off = (c % 2) * 0.5;
  for (let i = 0; i < N; i++) {
    const phi = (i + off) / N * Math.PI * 2; const a = ((phi + Math.PI) % (2 * Math.PI)) - Math.PI;
    if (Math.abs(a) < 0.27 && y0 < 6.2) continue;
    const [x, , z] = polar(rm + R(-0.02, 0.03), phi, 0);
    addBlock(x, y0 + 0.29, z, 2 * Math.PI * rm / N - GAP, 0.58 - GAP, 0.6, phi + R(-0.01, 0.01), 0, 0, R(0.7, 1.05));
  }
}
// 코벨 돔 (y 7 → 13, 오큘러스 반경 ≈1.15)
for (let k = 0; k < 13; k++) {
  const rin = HALL_WALL_R - 0.6 * k, rm = rin + 0.8, y = 7 + 0.46 * k; const N = Math.max(8, Math.round(2 * Math.PI * rm / 1.2)); const off = rand();
  for (let i = 0; i < N; i++) { const phi = (i + off) / N * Math.PI * 2; const [x, , z] = polar(rm, phi, 0); addBlock(x, y + 0.23, z, 2 * Math.PI * rm / N - GAP + 0.02, 0.46 - GAP, 1.6, phi, 0, 0, R(0.6, 0.95)); }
}
// 제단
const altarYaw = Math.atan2(-APPROACH.x, -APPROACH.y);
{
  const ca = Math.cos(altarYaw), sa = Math.sin(altarYaw);
  const at = (lx, lz) => [HALL_C.x + lx * ca + lz * sa, HALL_C.z - lx * sa + lz * ca];
  let [x, z] = at(0, 0);
  addBlock(x, HALL_FLOOR + 0.125, z, 1.9, 0.25, 1.6, altarYaw, 0, 0, 0.85);
  addBlock(x, HALL_FLOOR + 0.25 + 0.315, z, 1.3, 0.63, 1.0, altarYaw, 0, 0, 0.95);
  addBlock(x, HALL_FLOOR + 0.88 + 0.06, z, 1.55, 0.12, 1.18, altarYaw, 0, 0, 1.0);
  for (const s of [-1, 1]) { [x, z] = at(s * 0.72, 0.52); addBlock(x, HALL_FLOOR + 0.5, z, 0.22, 0.75, 0.22, altarYaw, 0, 0, 0.9); }
}
// 벽화 비석(스텔레)
const muralYaw = Math.atan2(-APPROACH.x, -APPROACH.y);
{
  addBlock(MURAL_C.x + APPROACH.x * 0.3, HALL_FLOOR + 1.75, MURAL_C.z + APPROACH.y * 0.3, 4.0, 3.5, 0.5, muralYaw, 0, 0, 0.85);
  addBlock(MURAL_C.x + APPROACH.x * 0.3, HALL_FLOOR + 3.62, MURAL_C.z + APPROACH.y * 0.3, 4.3, 0.26, 0.7, muralYaw, 0, 0, 0.8);
}
// 무너진 돌 조각들 (계단 위)
for (let i = 0; i < 40; i++) {
  const phi = R(-2.3, -1.5), r = R(5.2, 8.0); const k = clamp(Math.floor((r - 5) / 0.5), 0, 5); const top = HALL_FLOOR + 0.4 * (k + 1);
  const [x, , z] = polar(r, phi, 0); const s = R(0.12, 0.4);
  addBlock(x, top + s * 0.35, z, s * R(0.8, 1.6), s * R(0.6, 1), s * R(0.8, 1.4), R(0, 3), R(-0.4, 0.4), R(-0.4, 0.4), R(0.6, 0.9));
}

const blockGeo = new RoundedBoxGeometry(1, 1, 1, 1, 0.06);
function buildInstanced(list, geo, mat) {
  const m = new THREE.InstancedMesh(geo, mat, list.length);
  const o = new THREE.Object3D(); const col = new THREE.Color();
  list.forEach((b, i) => {
    o.position.set(b[0], b[1], b[2]); o.rotation.set(b[7], b[6], b[8]); o.scale.set(b[3], b[4], b[5]); o.updateMatrix();
    m.setMatrixAt(i, o.matrix); const tt = b[9]; col.setRGB(tt * R(0.97, 1.04), tt, tt * R(0.93, 1.0)); m.setColorAt(i, col);
  });
  m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  m.castShadow = true; m.receiveShadow = true; m.computeBoundingSphere();
  return m;
}

/* ---------- 5d. 기둥 (원형 드럼 적층, 일부 붕괴) ---------- */
{
  const drums = [];
  const pil = [0.55, -0.55, 1.2, -1.2, 1.85, -1.85, 2.5, -2.5, Math.PI];
  for (const phi of pil) {
    const broken = Math.abs(phi + 1.85) < 0.01 ? 3 : Math.abs(phi - 2.5) < 0.01 ? 6 : 10;
    const [x, , z] = polar(7.85, phi, 0);
    for (let i = 0; i < broken; i++) drums.push([x + R(-0.03, 0.03), 0.33 + i * 0.66, z + R(-0.03, 0.03), 0.42, 0.64, 0.42, R(0, 6), R(-0.015, 0.015), R(-0.015, 0.015), R(0.75, 1.0)]);
    if (broken === 10) addBlock(x, 6.8, z, 1.05, 0.36, 1.05, phi, 0, 0, 0.85);
  }
  // 쓰러진 기둥 (계단 위로 넘어짐)
  const phi0 = -1.85;
  for (let i = 0; i < 6; i++) {
    const r = 7.3 - i * 0.62; const k = clamp(Math.floor((r - 5) / 0.5), 0, 5); const top = HALL_FLOOR + 0.4 * (k + 1);
    const [x, , z] = polar(r, phi0 + R(-0.05, 0.05), 0);
    drums.push([x, top + 0.4, z, 0.42, 0.62, 0.42, 0, Math.PI / 2 + R(-0.2, 0.2), phi0 + R(-0.3, 0.3), R(0.7, 0.9)]);
  }
  // 파사드 앞 쓰러진 기둥
  for (let i = 0; i < 3; i++) drums.push([2.4 + i * 0.66, 0.38, 2.6 + i * 0.12, 0.4, 0.62, 0.4, 0, R(-0.1, 0.1), Math.PI / 2 + R(-0.1, 0.1), 0.85]);
  const drumGeo = new THREE.CylinderGeometry(1, 1, 1, 22, 2);
  const dl = drums.map(d => [d[0], d[1], d[2], d[3], d[4], d[3], d[6], d[7], d[8], d[9]]);
  // rotation order: [x,y,z,sx,sy,sz,ry,rx,rz,tint]
  scene.add(buildInstanced(dl, drumGeo, matStone));
}

/* ---------- 5e. 부조 패널 ---------- */
rand = mulberry32(99);
{
  PANELS.forEach((p, i) => {
    const fig = i % 3 === 1;
    const m = reliefMesh(1.2, 1.46, 240, 292, (g, W, H) => fig ? drawFigurePanel(g, W, H, rand, p.side > 0) : drawGlyphPanel(g, W, H, rand), 0.1, 80);
    m.position.set(p.side * (COR_X + 0.16), 1.75, p.z); m.rotation.y = -p.side * Math.PI / 2;
    scene.add(m);
  });
  // 정면 인방 부조
  const lin = reliefMesh(3.1, 0.82, 620, 164, (g, W, H) => drawLintel(g, W, H, rand), 0.06, 40);
  lin.position.set(0, ENT_H + 0.45, 0.41); scene.add(lin);
  // 돌문 인방 부조
  const lin2 = reliefMesh(2.9, 0.7, 580, 140, (g, W, H) => drawLintel(g, W, H, rand), 0.05, 36);
  lin2.position.set(0, DOOR_H + 0.4, DOOR_Z + 0.11); scene.add(lin2);
}

/* ---------- 5f. 돌문 (안쪽으로 열림) ---------- */
const doorLeaves = [];
{
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(s * DOOR_W, 0, DOOR_Z - 0.18); scene.add(pivot);
    const body = new THREE.Mesh(new RoundedBoxGeometry(DOOR_W - 0.012, DOOR_H - 0.02, 0.3, 1, 0.03), matStoneDark);
    body.position.set(-s * DOOR_W / 2, DOOR_H / 2, 0); body.receiveShadow = true; pivot.add(body);
    const rel = reliefMesh(DOOR_W - 0.06, DOOR_H - 0.08, 280, 840, (g, W, H) => drawSunLeaf(g, W, H, s > 0), 0.1, 80, matStoneDark);
    rel.castShadow = false; rel.position.set(-s * DOOR_W / 2, DOOR_H / 2, 0.151); pivot.add(rel);
    doorLeaves.push({ pivot, s });
  }
}
// 문틈 빛
const crackMat = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0, 0, 0), toneMapped: false, fog: false });
const crack = new THREE.Mesh(new THREE.PlaneGeometry(0.05, DOOR_H - 0.1), crackMat);
crack.position.set(0, DOOR_H / 2, DOOR_Z - 0.4); scene.add(crack);

/* ---------- 5g. 벽화 ---------- */
function makeMural() {
  const W = 1024, H = 784; const rnd = mulberry32(4242);
  const [c, g] = canvas2d(W, H); const [hc, hg] = canvas2d(W, H);
  g.fillStyle = '#a88a5c'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${90 + rnd() * 80 | 0},${70 + rnd() * 60 | 0},${40 + rnd() * 40 | 0},${0.05 + rnd() * 0.12})`; g.beginPath(); g.arc(rnd() * W, rnd() * H, 2 + rnd() * 26, 0, 7); g.fill(); }
  hg.fillStyle = '#808080'; hg.fillRect(0, 0, W, H);
  const both = (f) => { f(g, false); f(hg, true); };
  // 테두리 계단무늬
  both((ctx, ht) => { ctx.fillStyle = ht ? '#c8c8c8' : '#5c2416'; ctx.fillRect(0, 0, W, 44); ctx.fillRect(0, H - 44, W, 44); ctx.fillRect(0, 0, 44, H); ctx.fillRect(W - 44, 0, 44, H); });
  g.fillStyle = '#1b130c'; for (let x = 0; x < W; x += 44) { g.fillRect(x + 6, 10, 18, 12); g.fillRect(x + 18, 22, 18, 12); g.fillRect(x + 6, H - 34, 18, 12); g.fillRect(x + 18, H - 22, 18, 12); }
  // 중앙 태양 원반 (보물과 같은 문양)
  const cx = W / 2, cy = 300, Rr = 150;
  both((ctx, ht) => {
    ctx.fillStyle = ht ? '#e0e0e0' : '#c08a2a';
    for (let i = 0; i < 24; i++) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(i * Math.PI / 12); ctx.beginPath(); ctx.moveTo(-14, Rr * 0.95); ctx.lineTo(0, Rr * (i % 2 ? 1.25 : 1.4)); ctx.lineTo(14, Rr * 0.95); ctx.fill(); ctx.restore(); }
    ctx.beginPath(); ctx.arc(cx, cy, Rr, 0, 7); ctx.fill();
    ctx.fillStyle = ht ? '#9a9a9a' : '#8a5a1a'; ctx.beginPath(); ctx.arc(cx, cy, Rr * 0.72, 0, 7); ctx.fill();
    ctx.fillStyle = ht ? '#e8e8e8' : '#d9a23a'; ctx.beginPath(); ctx.arc(cx, cy, Rr * 0.58, 0, 7); ctx.fill();
    ctx.fillStyle = ht ? '#a0a0a0' : '#8c1a14'; ctx.beginPath(); ctx.arc(cx, cy, Rr * 0.16, 0, 7); ctx.fill();
  });
  // 빛줄기(그림 속 천장 빛)
  g.fillStyle = 'rgba(235,225,190,0.35)'; g.beginPath(); g.moveTo(cx - 40, 44); g.lineTo(cx + 40, 44); g.lineTo(cx + 120, 560); g.lineTo(cx - 120, 560); g.fill();
  // 제단
  both((ctx, ht) => { ctx.fillStyle = ht ? '#bdbdbd' : '#6b4a2c'; ctx.fillRect(cx - 120, 480, 240, 40); ctx.fillRect(cx - 90, 520, 180, 120); ctx.fillRect(cx - 150, 640, 300, 40); });
  // 경배하는 인물들
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const fx = cx + s * (250 + i * 105), fy = 640 - (i === 0 ? 0 : 0);
    both((ctx, ht) => {
      ctx.save(); ctx.translate(fx, fy); ctx.scale(-s, 1);
      ctx.fillStyle = ht ? '#d0d0d0' : '#8a3a20';
      ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(30, 0); ctx.lineTo(20, -120); ctx.lineTo(-20, -130); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -160, 30, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(14, -110); ctx.rotate(-0.8); ctx.fillRect(0, -9, 90, 18); ctx.restore();
      ctx.fillStyle = ht ? '#e0e0e0' : '#2f7d74';
      for (let k = 0; k < 6; k++) { ctx.save(); ctx.translate(-6, -185); ctx.rotate(-1.4 + k * 0.28); ctx.beginPath(); ctx.ellipse(0, -36, 8, 34, 0, 0, 7); ctx.fill(); ctx.restore(); }
      ctx.fillStyle = ht ? '#909090' : '#e8d8b0'; ctx.fillRect(-30, -60, 56, 10);
      if (!ht) { ctx.fillStyle = '#1a120a'; ctx.beginPath(); ctx.arc(14, -165, 5, 0, 7); ctx.fill(); }
      ctx.restore();
    });
  }
  // 상단 글리프 띠
  for (let i = 0; i < 12; i++) both((ctx, ht) => { ctx.fillStyle = ht ? '#b8b8b8' : (i % 2 ? '#2f6f68' : '#7a3420'); ctx.beginPath(); ctx.roundRect(70 + i * 74, 62, 56, 46, 8); ctx.fill(); });
  // 윤곽선(파인 선)
  g.strokeStyle = 'rgba(25,15,8,0.8)'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, Rr, 0, 7); g.stroke(); g.beginPath(); g.arc(cx, cy, Rr * 0.72, 0, 7); g.stroke();
  hg.strokeStyle = '#303030'; hg.lineWidth = 6; hg.beginPath(); hg.arc(cx, cy, Rr, 0, 7); hg.stroke(); hg.beginPath(); hg.arc(cx, cy, Rr * 0.72, 0, 7); hg.stroke();
  // 박락(페인트가 떨어져 나간 자리)과 금
  for (let i = 0; i < 90; i++) {
    const x = rnd() * W, y = rnd() * H, rx = 6 + rnd() * 46, ry = 4 + rnd() * 28, a = rnd() * 3;
    g.fillStyle = `rgba(${120 + rnd() * 40 | 0},${100 + rnd() * 30 | 0},${70 + rnd() * 25 | 0},0.85)`; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill();
    hg.fillStyle = '#5a5a5a'; hg.beginPath(); hg.ellipse(x, y, rx, ry, a, 0, 7); hg.fill();
  }
  g.strokeStyle = 'rgba(20,12,6,0.75)'; hg.strokeStyle = '#202020';
  for (let i = 0; i < 9; i++) {
    let x = rnd() * W, y = rnd() * H; g.lineWidth = hg.lineWidth = 2 + rnd() * 3; g.beginPath(); hg.beginPath(); g.moveTo(x, y); hg.moveTo(x, y);
    for (let k = 0; k < 14; k++) { x += (rnd() - 0.5) * 70; y += rnd() * 40; g.lineTo(x, y); hg.lineTo(x, y); } g.stroke(); hg.stroke();
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = Math.min(8, MAX_ANISO);
  const hd = heightData(hc, 2);
  const geo = reliefGeometry(3.4, 2.6, 170, 130, hd, 0.035);
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88, metalness: 0 }));
  mesh.receiveShadow = true;
  return mesh;
}
{
  const mural = makeMural();
  mural.position.set(MURAL_C.x + APPROACH.x * 0.04, MURAL_C.y, MURAL_C.z + APPROACH.y * 0.04);
  mural.rotation.y = muralYaw;
  scene.add(mural);
}

/* ============================================================
   6. 보물
   ============================================================ */
const glintPoints = [];
{
  const g = new THREE.Group();
  g.position.set(TREASURE.x, HALL_FLOOR + 1.0, TREASURE.z);
  g.rotation.y = altarYaw;
  scene.add(g);
  const discY = TREASURE.y - (HALL_FLOOR + 1.0);   // 0.38
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.setScalar(s); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  // 받침
  add(new THREE.LatheGeometry([new THREE.Vector2(0.0, 0), new THREE.Vector2(0.13, 0), new THREE.Vector2(0.13, 0.025), new THREE.Vector2(0.07, 0.05), new THREE.Vector2(0.045, 0.12), new THREE.Vector2(0.06, 0.17), new THREE.Vector2(0.09, 0.19), new THREE.Vector2(0.0, 0.2)], 40), matGold, 0, 0, 0);
  // 원반
  add(new THREE.CylinderGeometry(0.17, 0.17, 0.035, 64), matGold, 0, discY, 0, Math.PI / 2);
  add(new THREE.TorusGeometry(0.172, 0.014, 14, 80), matGoldPolish, 0, discY, 0.0);
  add(new THREE.TorusGeometry(0.118, 0.009, 12, 64), matGoldPolish, 0, discY, 0.02);
  add(new THREE.TorusGeometry(0.075, 0.007, 12, 48), matGoldPolish, 0, discY, 0.024);
  add(new THREE.SphereGeometry(0.052, 32, 20), matGoldPolish, 0, discY, 0.018).scale.set(1, 1, 0.45);
  add(new THREE.SphereGeometry(0.024, 24, 16), matRuby, 0, discY, 0.04);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; add(new THREE.SphereGeometry(0.0105, 16, 10), matJade, Math.cos(a) * 0.097, discY + Math.sin(a) * 0.097, 0.026); }
  const ray = new THREE.ConeGeometry(0.016, 1, 4);
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * Math.PI * 2, L = i % 2 ? 0.05 : 0.085, r0 = 0.18 + L / 2;
    add(ray, matGold, Math.cos(a) * r0, discY + Math.sin(a) * r0, 0, 0, 0, a - Math.PI / 2).scale.set(1, L, 0.5);
  }
  // 성배
  add(new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(0.055, 0), new THREE.Vector2(0.05, 0.012), new THREE.Vector2(0.014, 0.03), new THREE.Vector2(0.011, 0.1), new THREE.Vector2(0.02, 0.115), new THREE.Vector2(0.055, 0.14), new THREE.Vector2(0.065, 0.2), new THREE.Vector2(0.062, 0.205), new THREE.Vector2(0.05, 0.15), new THREE.Vector2(0.0, 0.13)], 40), matGoldPolish, -0.36, 0, 0.12, 0, 0, 0.0);
  add(new THREE.SphereGeometry(0.012, 12, 8), matRuby, -0.36 + 0.0, 0.17, 0.12 + 0.06);
  // 가면 (기울여 놓임)
  const mask = add(new THREE.SphereGeometry(0.075, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), matGold, 0.34, 0.03, 0.12, -1.25, 0.4, 0);
  mask.scale.set(1, 1.35, 0.55);
  // 동전
  const coinGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.0035, 18);
  const coins = new THREE.InstancedMesh(coinGeo, matGoldPolish, 160); const o = new THREE.Object3D(); const cr = mulberry32(5);
  for (let i = 0; i < 160; i++) {
    const heap = i < 70 ? [0.2, 0.18] : i < 120 ? [-0.2, 0.25] : [0.02, 0.32];
    const rr = Math.sqrt(cr()) * 0.12, aa = cr() * 6.28; const x = heap[0] + Math.cos(aa) * rr, z = heap[1] + Math.sin(aa) * rr * 0.8;
    const hgt = Math.max(0, 0.05 - rr * 0.4) * cr();
    o.position.set(x, 0.002 + hgt, z); o.rotation.set((cr() - 0.5) * 0.7 * (hgt > 0.005 ? 1 : 0.2), cr() * 6, (cr() - 0.5) * 0.7 * (hgt > 0.005 ? 1 : 0.2)); o.updateMatrix(); coins.setMatrixAt(i, o.matrix);
  }
  coins.castShadow = true; coins.receiveShadow = true; g.add(coins);
  // 목걸이 구슬
  const bead = new THREE.InstancedMesh(new THREE.SphereGeometry(0.009, 10, 8), matGoldPolish, 70);
  for (let i = 0; i < 70; i++) { const u = i / 69; o.position.set(-0.5 + u * 0.45, 0.009, 0.32 - Math.sin(u * Math.PI) * 0.18); o.rotation.set(0, 0, 0); o.updateMatrix(); bead.setMatrixAt(i, o.matrix); }
  g.add(bead);
  // 반짝임 지점
  g.updateMatrixWorld(true);
  const local = [[0, discY + 0.172, 0.01], [0.15, discY + 0.09, 0.012], [-0.12, discY - 0.12, 0.014], [0, discY, 0.064], [0.06, discY + 0.05, 0.03],
    [-0.36, 0.205, 0.12 + 0.06], [-0.3, 0.2, 0.1], [0.2, 0.06, 0.2], [-0.18, 0.05, 0.28], [0.34, 0.08, 0.16], [-0.17, discY + 0.2, 0.0], [0.24, discY - 0.08, 0.0]];
  for (const l of local) glintPoints.push(g.localToWorld(V3(l[0], l[1], l[2])));
}

/* ============================================================
   7. 밀림
   ============================================================ */
rand = mulberry32(31337);
const SUN_DIR = V3(-0.28, 0.84, 0.47).normalize();
const JUNGLE_BEAMS = [
  { o: V3(1.5, 0, 2.7), r: 0.55 }, { o: V3(-2.1, 0, 4.3), r: 0.42 }, { o: V3(0.35, 0, 0.95), r: 0.42 }, { o: V3(3.3, 0, 6.6), r: 0.7 },
];
const distToBeam = (p, b) => { const v = p.clone().sub(b.o); const h = v.dot(SUN_DIR); return v.sub(SUN_DIR.clone().multiplyScalar(h)).length(); };
// 지면
{
  const g = new THREE.PlaneGeometry(70, 52, 140, 104); g.rotateX(-Math.PI / 2); g.translate(0, 0, 24.5);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    let h = Math.sin(x * 0.7 + Math.sin(z * 0.3) * 2) * 0.12 + Math.sin(z * 0.9 + x * 0.2) * 0.1 + Math.sin(x * 2.3 + z * 1.7) * 0.04;
    h += sstep(4, 14, Math.hypot(x, z - 6)) * 0.6 * Math.sin(x * 0.25 + z * 0.17);
    h *= sstep(0.5, 3.0, Math.abs(x) + Math.max(0, z - 7) * 0.2) * 0.7 + 0.3;
    if (z < 1.2) h = Math.min(h, -0.03) * sstep(-1.5, 1.2, z);
    p.setY(i, h - 0.02);
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, matGround); m.receiveShadow = true; scene.add(m);
}
// 나무
{
  const geos = [];
  for (let i = 0; i < 22; i++) {
    let x, z, tries = 0;
    do { x = R(-17, 17); z = R(0.5, 24); tries++; } while (tries < 50 && ((Math.abs(x) < 2.8 && z < 9) || (z < 2.2 && Math.abs(x) < 9.5)));
    if (i === 0) { x = -3.3; z = 3.0; } if (i === 1) { x = 3.9; z = 4.8; } if (i === 2) { x = -5.6; z = 6.5; }
    const r = R(0.32, 0.75) * (i < 3 ? 1.25 : 1);
    const t = new THREE.CylinderGeometry(r * 0.8, r * 1.15, 22, 14, 8); t.translate(0, 11, 0);
    const p = t.attributes.position;
    for (let k = 0; k < p.count; k++) { const yy = p.getY(k); const ang = Math.atan2(p.getZ(k), p.getX(k)); const f = 1 + 0.12 * Math.sin(ang * 5 + yy * 0.4) + (yy < 1.5 ? (1.5 - yy) * 0.35 * Math.max(0, Math.cos(ang * 4)) : 0); p.setX(k, p.getX(k) * f); p.setZ(k, p.getZ(k) * f); }
    t.computeVertexNormals(); t.rotateY(R(0, 6)); t.translate(x, -0.1, z); geos.push(t);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + R(-0.4, 0.4); const b = new THREE.BoxGeometry(r * 2.2, r * 1.6, 0.12); b.translate(r * 1.1, r * 0.6, 0); b.rotateZ(-0.35); b.rotateY(a); b.translate(x, 0, z); geos.push(b.toNonIndexed ? b : b); }
  }
  const merged = mergeGeometries(geos.map(g => g.index ? g.toNonIndexed() : g));
  merged.computeVertexNormals();
  const m = new THREE.Mesh(merged, matBark); m.castShadow = true; m.receiveShadow = true; scene.add(m);
}
// 잎 지오메트리
function leafGeo(w, h, atlas, bend, fold, sx = 2, sy = 6, centered = false) {
  const g = new THREE.PlaneGeometry(w, h, sx, sy); g.translate(0, h / 2, 0);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), yn = y / h; p.setZ(i, -bend * yn * yn * h + fold * Math.abs(x) / w * h * 0.3); uv.setX(i, uv.getX(i) * 0.5 + atlas * 0.5); }
  if (centered) g.translate(0, -h / 2, 0);
  g.computeVertexNormals();
  return g;
}
function scatterLeaves(geo, mat, n, place) {
  const im = new THREE.InstancedMesh(geo, mat, n); const o = new THREE.Object3D(); let k = 0;
  for (let i = 0; i < n * 4 && k < n; i++) { if (!place(o)) continue; o.updateMatrix(); im.setMatrixAt(k++, o.matrix); }
  im.count = k; im.castShadow = true; im.receiveShadow = true; im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); scene.add(im); return im;
}
const pathX = (z) => z > 4.5 ? 0.62 - (5.6 - z) * 0.25 : clamp(0.36 - (4.55 - z) * 0.22, -0.05, 0.4);
// 캐노피 (빛기둥 자리는 비워 둠 → 실제 그림자 구멍)
scatterLeaves(leafGeo(1.0, 1.9, 0, 0.35, 0.3), matLeaf, 1700, (o) => {
  const x = R(-19, 19), y = R(6.5, 14.5), z = R(-3, 25); const p = V3(x, y, z);
  if (JUNGLE_BEAMS.some(b => distToBeam(p, b) < b.r + 0.9)) return false;
  if (z < 0.5 && y < 11.5 && Math.abs(x) < 9) return false;
  o.position.copy(p); o.rotation.set(-Math.PI / 2 + R(-0.7, 0.7), R(0, 6.28), R(-0.6, 0.6)); o.scale.setScalar(R(0.8, 1.7)); return true;
});
// 중층 잎 / 덤불
scatterLeaves(leafGeo(0.55, 1.1, 0, 0.5, 0.35), matLeaf, 700, (o) => {
  const x = R(-12, 12), z = R(0.6, 16), y = R(0.0, 3.4);
  if (Math.abs(x - pathX(z)) < 1.05 && z < 7) return false;
  if (Math.abs(x) < 1.9 && z < 1.4) return false;
  o.position.set(x, y < 1.2 ? 0 : y, z); o.rotation.set(R(-0.9, 0.5), R(0, 6.28), R(-0.6, 0.6)); o.scale.setScalar(R(0.6, 1.4)); return true;
});
scatterLeaves(leafGeo(0.5, 1.2, 1, 0.6, 0.1), matLeaf, 900, (o) => {
  const x = R(-12, 12), z = R(-0.2, 15);
  if (Math.abs(x - pathX(z)) < 0.85 && z < 7) return false;
  if (Math.abs(x) < 1.7 && z < 1.0) return false;
  o.position.set(x, 0, z); o.rotation.set(R(-1.2, -0.3), R(0, 6.28), 0); o.scale.setScalar(R(0.5, 1.3)); return true;
});
// 파사드 위 덩굴 잎
scatterLeaves(leafGeo(0.3, 0.55, 0, 0.3, 0.3), matLeaf, 500, (o) => {
  const x = R(-8, 8), y = R(0.3, 9.5);
  if (Math.abs(x) < ENT_W + 0.2 && y < ENT_H + 0.2) return false;
  const z = y > 7 ? -1.35 : 0.06;
  if (rand() > 0.55 + (y < 2 ? 0.3 : 0) + (Math.abs(x) > 3 ? 0.2 : 0)) return false;
  o.position.set(x, y, z + R(0, 0.12)); o.rotation.set(R(-0.6, 0.4), R(-0.6, 0.6), R(0, 6.28)); o.scale.setScalar(R(0.6, 1.3)); return true;
});
// 카메라를 스치는 큰 전경 잎들 (0~4초)
{
  const heroes = [
    [0.95, 1.12, 4.95, -0.15, 0.35, -0.6, 1.25, 0], [-0.32, 2.02, 3.95, 0.25, -0.3, 2.8, 1.1, 0], [0.58, 1.58, 3.0, 0.1, -0.7, 1.35, 1.15, 0],
    [-0.6, 1.0, 2.2, -0.2, 0.5, -1.9, 1.2, 0], [0.42, 2.08, 1.55, 0.3, 0.2, 3.5, 1.0, 0], [-0.8, 1.55, 1.15, 0, 0.8, -1.2, 1.1, 1],
    [1.25, 0.85, 4.7, -0.5, -0.4, -0.3, 1.4, 0], [-0.7, 0.6, 4.6, -0.6, 0.6, 0.4, 1.3, 1],
  ];
  const geoA = leafGeo(0.62, 1.25, 0, 0.28, 0.45, 6, 12, true), geoB = leafGeo(0.5, 1.2, 1, 0.3, 0.1, 6, 12, true);
  for (const h of heroes) { const m = new THREE.Mesh(h[7] ? geoB : geoA, matLeaf); m.position.set(h[0], h[1], h[2]); m.rotation.set(h[3], h[4], h[5]); m.scale.setScalar(h[6]); m.castShadow = true; m.receiveShadow = true; scene.add(m); }
}
// 덩굴 (입구에 드리운 커튼 + 나무 사이 + 오큘러스)
const vineGeos = []; const vineLeafPts = [];
function vine(p0, p1, sag, r, leaves = 10) {
  const ph = rand() * 6.28, amp = R(0.05, 0.16), fq = R(1.5, 3.5);
  const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; const p = p0.clone().lerp(p1, u); p.y -= Math.sin(u * Math.PI) * sag;
    p.x += Math.sin(u * fq * Math.PI + ph) * amp * u; p.z += Math.cos(u * fq * 1.3 * Math.PI + ph) * amp * 0.6 * u; pts.push(p); }
  const curve = new THREE.CatmullRomCurve3(pts); vineGeos.push(new THREE.TubeGeometry(curve, 24, r, 5, false));
  for (let i = 0; i < leaves; i++) vineLeafPts.push(curve.getPoint(rand()));
}
for (const x of [-1.48, -1.22, -0.92, 0.9, 1.2, 1.46]) vine(V3(x, ENT_H + 0.05, 0.42), V3(x + R(-0.25, 0.25), R(0.9, 2.6), 0.4 + R(-0.05, 0.15)), 0, R(0.007, 0.015), 22);
for (let i = 0; i < 5; i++) { const a = V3(R(-1.5, -0.6), R(3.9, 4.2), 0.45), b = V3(R(0.6, 1.5), R(3.9, 4.2), 0.45); vine(a, b, R(0.15, 0.45), R(0.008, 0.014), 10); }
for (let i = 0; i < 14; i++) { const x = (rand() < 0.5 ? -1 : 1) * R(2.4, 9); vine(V3(x, R(7.5, 12), R(-1.3, 0.2)), V3(x + R(-0.4, 0.4), R(0.5, 4), 0.25 + R(0, 0.3)), 0, R(0.012, 0.03), 12); }
const nearPath = (p) => p.z > -0.5 && p.z < 7.5 && Math.abs(p.x - 0.3) < 1.6;
for (let i = 0, n = 0; i < 80 && n < 18; i++) { const a = V3(R(-12, 12), R(9, 13), R(1, 16)); const b = V3(a.x + R(-2, 2), R(1.5, 6), a.z + R(-1, 1));
  if (nearPath(a) || nearPath(b) || nearPath(a.clone().lerp(b, 0.5))) continue; vine(a, b, R(0.2, 1.2), R(0.012, 0.03), 10); n++; }
for (let i = 0; i < 6; i++) { const sx = rand() < 0.5 ? -1 : 1; const x = sx * R(1.9, 6); vine(V3(x, 6.8, 0.15), V3(x + R(-0.6, 0.6), 0.1, 0.3), -0.1, R(0.015, 0.03), 8); }   // 파사드 타고 내려오는 뿌리
for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; vine(V3(HALL_C.x + Math.cos(a) * 1.25, 13.0, HALL_C.z + Math.sin(a) * 1.25), V3(HALL_C.x + Math.cos(a) * R(0.6, 1.2), R(5.5, 9.5), HALL_C.z + Math.sin(a) * R(0.6, 1.2)), 0, R(0.012, 0.02), 9); }
for (let i = 0; i < 6; i++) { const phi = R(-1.9, -0.2); const [x, , z] = polar(8.2, phi, 0); const [x2, , z2] = polar(R(5.6, 6.6), phi + R(-0.2, 0.2), 0); vine(V3(x, R(1, 4), z), V3(x2, HALL_FLOOR + 0.8, z2), -0.3, 0.03, 4); }
{
  const m = new THREE.Mesh(mergeGeometries(vineGeos), matVine); m.castShadow = true; m.receiveShadow = true; scene.add(m);
  const lg = leafGeo(0.11, 0.2, 0, 0.2, 0.4);
  const im = new THREE.InstancedMesh(lg, matLeaf, vineLeafPts.length); const o = new THREE.Object3D();
  vineLeafPts.forEach((p, i) => { o.position.copy(p); o.rotation.set(R(-1.5, 1.5), R(0, 6.28), R(-1.5, 1.5)); o.scale.setScalar(R(0.7, 1.5)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.castShadow = true; im.receiveShadow = true; scene.add(im);
}

/* ============================================================
   8. 조명
   ============================================================ */
const sun = new THREE.DirectionalLight(new THREE.Color().setRGB(1.0, 0.9, 0.72), 3.2);
sun.target.position.set(0, 0, 4); sun.position.copy(sun.target.position).addScaledVector(SUN_DIR, 40);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 });
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(new THREE.Color().setRGB(0.42, 0.56, 0.42), new THREE.Color().setRGB(0.12, 0.09, 0.05), 0.55);
scene.add(hemi);

// 홀 천장 빛기둥
const SHAFT_TOP = V3(0, 13.4, -24), SHAFT_BOT = V3(0.32, HALL_FLOOR, -24.22);
const shaft = new THREE.SpotLight(new THREE.Color().setRGB(0.82, 0.9, 1.0), 0, 0, 0.075, 0.45, 2);
shaft.position.copy(SHAFT_TOP); shaft.target.position.copy(SHAFT_BOT);
shaft.castShadow = true; shaft.shadow.mapSize.set(1024, 1024); shaft.shadow.camera.near = 4; shaft.shadow.camera.far = 22; shaft.shadow.bias = -0.0003;
scene.add(shaft, shaft.target);
const skyDisc = new THREE.Mesh(new THREE.CircleGeometry(1.7, 40), new THREE.MeshBasicMaterial({ color: 0x000000, toneMapped: false, fog: false }));
skyDisc.position.set(0, 13.7, -24); skyDisc.rotation.x = Math.PI / 2; scene.add(skyDisc);

// 문 너머에서 새어 나오는 빛
const doorSpill = new THREE.SpotLight(new THREE.Color().setRGB(0.7, 0.82, 1.0), 0, 0, 0.5, 0.7, 2);
doorSpill.position.set(0, 2.8, -19.5); doorSpill.target.position.set(0, 0.2, -10); scene.add(doorSpill, doorSpill.target);

// 보물 조명
const treasureLight = new THREE.PointLight(new THREE.Color().setRGB(1.0, 0.78, 0.45), 0, 0, 2);
treasureLight.position.set(TREASURE.x - APPROACH.x * 0.7, TREASURE.y + 0.35, TREASURE.z - APPROACH.y * 0.7); scene.add(treasureLight);

// 횃불 셰이더
const FLAME_VS = /* glsl */`
uniform float uSize; varying vec2 vUv;
void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(0.,0.,0.,1.); mv.xy += (uv - 0.5) * uSize; gl_Position = projectionMatrix * mv; }`;
const FLAME_FS = /* glsl */`
uniform float uTime, uSeed, uBright, uScale, uFlick, uHalo; varying vec2 vUv;
float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x), mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x), f.y); }
void main(){
  vec2 p = vUv - vec2(0.5, 0.3);
  float s = max(uScale, 0.001);
  vec2 q = p / (0.55 * s);
  float t = uTime * 3.2 + uSeed * 17.0;
  float nx = n2(vec2(q.x * 3.0, q.y * 4.0 - t * 1.8)) - 0.5;
  float nn = n2(vec2(q.x * 7.0 + 3.0, q.y * 8.0 - t * 2.6)) - 0.5;
  q.x += (nx * 0.42 + nn * 0.15) * q.y + sin(t * 1.3 + q.y * 3.0) * 0.07 * q.y * uFlick;
  float y = q.y;
  float w = 0.24 * pow(clamp(1.0 - y, 0.0, 1.0), 0.75) * smoothstep(-0.14, 0.1, y);
  float d = abs(q.x) / max(w, 1e-3);
  float body = (1.0 - smoothstep(0.5, 1.0, d)) * (1.0 - smoothstep(0.7, 1.0, y + nx * 0.35));
  float core = (1.0 - smoothstep(0.0, 0.65, d)) * (1.0 - smoothstep(0.05, 0.5, y));
  vec3 cA = vec3(1.0, 0.82, 0.5), cB = vec3(1.0, 0.38, 0.09), cC = vec3(0.6, 0.12, 0.03);
  vec3 col = mix(mix(cC, cB, smoothstep(0.0, 0.6, 1.0 - y)), cA, core) * body * (2.2 + 4.0 * core);
  float r = length(vUv - vec2(0.5, 0.42));
  float halo = exp(-r * r * 22.0) * uHalo;
  gl_FragColor = vec4((col + cB * halo * 0.35) * uBright, 1.0);
}`;
const flameBase = new THREE.ShaderMaterial({ vertexShader: FLAME_VS, fragmentShader: FLAME_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uTime: shared.uTime, uSeed: { value: 0 }, uBright: { value: 0 }, uScale: { value: 1 }, uFlick: { value: 1 }, uHalo: { value: 1 }, uSize: { value: 1 } } });
const flameGeo = new THREE.PlaneGeometry(1, 1);

const torches = [];
const sparkSrc = [];
function addTorch(pos, lightPos, t0, opt = {}) {
  const mat = flameBase.clone(); mat.uniforms.uTime = shared.uTime;
  mat.uniforms.uSeed.value = rand(); mat.uniforms.uSize.value = opt.size ?? 0.7;
  const flame = new THREE.Mesh(flameGeo, mat); flame.position.copy(pos); flame.frustumCulled = false; flame.renderOrder = 5; scene.add(flame);
  const light = new THREE.PointLight(new THREE.Color().setRGB(1.0, 0.52, 0.2), 0, opt.range ?? 0, 2);
  light.position.copy(lightPos); scene.add(light);
  const tc = { pos, lightPos: lightPos.clone(), t0, flame, mat, light, base: opt.intensity ?? 6, seed: rand() * 100, fade: opt.fade };
  torches.push(tc); sparkSrc.push(tc);
  return tc;
}
const torchGeoStick = new THREE.CylinderGeometry(0.03, 0.022, 0.5, 8);
const sticks = [];
// 복도 횃불 8개 — 4.0초부터 0.5초 간격
TORCH_Z.forEach((z, i) => {
  const s = TORCH_SIDE[i];
  addBlock(s * (COR_X - 0.08), 1.95, z, 0.2, 0.16, 0.26, 0, 0, 0, 0.8);
  sticks.push({ p: V3(s * (COR_X - 0.16), 2.12, z), rz: s * 0.45 });
  addTorch(V3(s * (COR_X - 0.27), 2.42, z), V3(s * (COR_X - 0.55), 2.5, z), 4.0 + i * 0.5, { intensity: 1.5, range: 9, fade: [13.6, 14.6] });
});
// 돌문 앞 화로 2개 — 8.0초 (돌리 줌 시작 신호)
const braziers = [];
for (const s of [-1, 1]) braziers.push({ p: V3(s * 1.66, 0, DOOR_Z + 1.0), t0: 8.0, int: 2.2, fade: [13.6, 14.6] });
// 홀 횃불 4개 — 문이 열리는 박자에 맞춰 차례로
const HALL_TORCH_PHI = [-2.18, 2.18, -0.88, 0.88], HALL_TORCH_T = [12.7, 13.2, 13.7, 14.2];
HALL_TORCH_PHI.forEach((phi, i) => {
  const [x, , z] = polar(HALL_WALL_R - 0.1, phi, 0);
  const [fx, , fz] = polar(HALL_WALL_R - 0.36, phi, 0);
  const [lx, , lz] = polar(HALL_WALL_R - 0.75, phi, 0);
  addBlock(x, 1.6, z, 0.26, 0.16, 0.2, phi, 0, 0, 0.8);
  sticks.push({ p: V3((x + fx) / 2, 1.78, (z + fz) / 2), rz: 0, ry: phi, rx: -0.45 });
  addTorch(V3(fx, 2.08, fz), V3(lx, 2.2, lz), HALL_TORCH_T[i], { intensity: 2.6, range: 14 });
});
// 벽화 양옆 화로 2개
{
  const tx = -APPROACH.y, tz = APPROACH.x; // 접선
  for (const [s, t0] of [[-1, 14.9], [1, 15.4]]) braziers.push({ p: V3(MURAL_C.x - APPROACH.x * 0.5 + s * tx * 2.35, HALL_FLOOR, MURAL_C.z - APPROACH.y * 0.5 + s * tz * 2.35), t0, int: 1.8 });
}
{
  const bowl = new THREE.LatheGeometry([new THREE.Vector2(0.0, 0), new THREE.Vector2(0.12, 0.0), new THREE.Vector2(0.3, 0.12), new THREE.Vector2(0.34, 0.22), new THREE.Vector2(0.3, 0.22), new THREE.Vector2(0.1, 0.06), new THREE.Vector2(0, 0.06)], 28);
  for (const b of braziers) {
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.95, 14), matStone); ped.position.copy(b.p).add(V3(0, 0.475, 0)); ped.castShadow = ped.receiveShadow = true; scene.add(ped);
    const bw = new THREE.Mesh(bowl, matBronze); bw.position.copy(b.p).add(V3(0, 0.95, 0)); bw.receiveShadow = true; scene.add(bw);
    addTorch(b.p.clone().add(V3(0, 1.32, 0)), b.p.clone().add(V3(0, 1.75, 0)), b.t0, { size: 1.25, intensity: b.int, range: 12, fade: b.fade });
  }
}
{
  const im = new THREE.InstancedMesh(torchGeoStick, matWood, sticks.length); const o = new THREE.Object3D();
  sticks.forEach((s, i) => { o.position.copy(s.p); o.rotation.set(s.rx ?? 0, s.ry ?? 0, s.rz ?? 0); o.scale.setScalar(1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  scene.add(im);
}

scene.add(buildInstanced(blockList, blockGeo, matStone));   // 모든 블록(횃불 받침 포함) 한 번에

/* ============================================================
   9. 입자 (먼지, 불씨, 반짝임, 안개)
   ============================================================ */
const MAXB = 5;
const beamU = {
  uBO: { value: Array.from({ length: MAXB }, () => V3(0, 0, 0)) },
  uBA: { value: Array.from({ length: MAXB }, () => V3(0, 1, 0)) },
  uBLR: { value: Array.from({ length: MAXB }, () => new THREE.Vector2(1, 1)) },
  uBC: { value: Array.from({ length: MAXB }, () => V3(0, 0, 0)) },
};
const pxScale = { value: 800 };
const DUST_VS = /* glsl */`
attribute float aSeed; uniform float uTime, uPx, uBright; uniform vec3 uBase;
uniform vec3 uBO[${MAXB}]; uniform vec3 uBA[${MAXB}]; uniform vec2 uBLR[${MAXB}]; uniform vec3 uBC[${MAXB}];
uniform vec3 uBoxMin, uBoxMax;
varying vec3 vCol;
void main(){
  vec3 sz = uBoxMax - uBoxMin;
  vec3 p = position;
  p.y = uBoxMin.y + mod(p.y - uBoxMin.y - uTime * (0.03 + 0.04 * fract(aSeed * 3.1)), sz.y);
  p += vec3(sin(uTime * 0.21 * (1.0 + aSeed) + aSeed * 40.0), sin(uTime * 0.17 + aSeed * 17.0) * 0.5, cos(uTime * 0.19 * (1.0 + aSeed) + aSeed * 23.0)) * 0.22;
  vec3 L = uBase;
  for (int i = 0; i < ${MAXB}; i++){
    vec3 C = uBC[i]; if (C.r + C.g + C.b <= 0.0) continue;
    vec3 oc = p - uBO[i]; float h = dot(oc, uBA[i]); vec3 pr = oc - h * uBA[i]; float r = length(pr) / uBLR[i].y;
    L += C * exp(-r * r * 2.2) * step(0.0, h) * step(h, uBLR[i].x) * 2.2;
  }
  float tw = 0.6 + 0.4 * sin(uTime * (1.5 + aSeed * 3.0) + aSeed * 50.0);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float wsz = 0.0035 + 0.006 * fract(aSeed * 7.3);
  float ps = wsz * uPx / max(-mv.z, 0.05);
  gl_PointSize = clamp(ps, 1.2, 22.0);
  float nearFade = smoothstep(0.25, 0.9, -mv.z);
  vCol = L * tw * uBright * nearFade * min(1.0, ps / 1.2) * (1.5 / max(1.0, ps * 0.35));
}`;
const DUST_FS = /* glsl */`varying vec3 vCol; void main(){ vec2 d = gl_PointCoord - 0.5; float a = smoothstep(0.5, 0.0, length(d)); gl_FragColor = vec4(vCol * a, 1.0); }`;
function dustField(n, min, max, base, bright) {
  const pos = new Float32Array(n * 3), seed = new Float32Array(n);
  for (let i = 0; i < n; i++) { pos[i * 3] = R(min.x, max.x); pos[i * 3 + 1] = R(min.y, max.y); pos[i * 3 + 2] = R(min.z, max.z); seed[i] = rand(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const m = new THREE.ShaderMaterial({ vertexShader: DUST_VS, fragmentShader: DUST_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: shared.uTime, uPx: pxScale, uBright: { value: bright }, uBase: { value: base }, uBoxMin: { value: min }, uBoxMax: { value: max }, ...beamU } });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; scene.add(pts); return m;
}
const hallDust = dustField(5000, V3(-7, HALL_FLOOR, -31), V3(7, 12, -17), new THREE.Color().setRGB(0.02, 0.016, 0.012), 1.0);
const jungleDust = dustField(1600, V3(-4, 0, -0.5), V3(4.5, 5, 7.5), new THREE.Color().setRGB(0.05, 0.06, 0.04), 1.0);
const corridorDust = dustField(900, V3(-1.9, 0.1, -14.8), V3(1.9, 4.4, -1), new THREE.Color().setRGB(0.05, 0.03, 0.015), 0.0);

// 불씨(점화 순간 터지고 이후 피어오름)
const SPARK_VS = /* glsl */`
attribute vec3 aOrigin; attribute vec3 aVel; attribute vec2 aT; uniform float uTime, uPx; varying float vA;
void main(){
  float age = uTime - aT.x;
  vec3 p = aOrigin; float a = 0.0;
  if (age > 0.0) {
    if (aT.y < 0.5) { float dt = age; float life = 0.45 + aVel.y * 0.25; p += aVel * dt * vec3(1.6, 1.0, 1.6) + vec3(0.0, -2.2, 0.0) * dt * dt; a = (1.0 - smoothstep(0.0, life, dt)) * 1.6; }
    else { float life = 1.6; float dt = mod(age + aT.y * 7.0, life); p += vec3(sin(dt * 3.0 + aT.y * 30.0) * 0.06, dt * (0.35 + aVel.y * 0.3), cos(dt * 2.0 + aT.y * 20.0) * 0.06); a = (1.0 - dt / life) * smoothstep(0.0, 0.1, dt) * step(0.4, age) * 0.8; }
  }
  vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(0.012 * uPx / max(-mv.z, 0.1), 1.0, 10.0); vA = a;
}`;
const SPARK_FS = /* glsl */`varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(1.0, 0.55, 0.18) * 6.0 * vA * smoothstep(0.5, 0.0, d), 1.0); }`;
{
  const per = 28, n = sparkSrc.length * per;
  const o = new Float32Array(n * 3), v = new Float32Array(n * 3), tt = new Float32Array(n * 2);
  sparkSrc.forEach((s, i) => { for (let k = 0; k < per; k++) { const j = i * per + k; o.set([s.pos.x, s.pos.y + 0.05, s.pos.z], j * 3); const a = rand() * 6.28; const sp = R(0.3, 1.4); v.set([Math.cos(a) * sp * 0.6, R(0.6, 2.2), Math.sin(a) * sp * 0.6], j * 3); tt.set([s.t0, k < per * 0.6 ? rand() * 0.49 : 0.5 + rand() * 0.5], j * 2); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(o, 3)); g.setAttribute('aOrigin', new THREE.BufferAttribute(o, 3)); g.setAttribute('aVel', new THREE.BufferAttribute(v, 3)); g.setAttribute('aT', new THREE.BufferAttribute(tt, 2));
  const m = new THREE.ShaderMaterial({ vertexShader: SPARK_VS, fragmentShader: SPARK_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: shared.uTime, uPx: pxScale } });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; scene.add(pts);
}
// 돌문이 열릴 때 떨어지는 돌가루
const DEBRIS_VS = /* glsl */`
attribute vec4 aR; uniform float uTime, uPx, uT0; varying float vA;
void main(){
  float age = uTime - uT0 - aR.w * 1.2; vec3 p = position; float a = 0.0;
  if (age > 0.0) { p.y -= 0.5 * 9.0 * age * age * (0.5 + aR.y * 0.5); p.x += (aR.x - 0.5) * age * 0.4; p.z += 0.25 * age; a = step(0.0, p.y) * (1.0 - smoothstep(1.2, 2.0, age)); }
  vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(0.01 * uPx / max(-mv.z, 0.1), 1.0, 6.0); vA = a;
}`;
const debrisMat = new THREE.ShaderMaterial({ vertexShader: DEBRIS_VS, fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord-0.5); gl_FragColor = vec4(vec3(0.9,0.6,0.35)*0.5*vA*smoothstep(0.5,0.,d), 1.0); }`,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: shared.uTime, uPx: pxScale, uT0: { value: 11.7 } } });
{
  const n = 500, p = new Float32Array(n * 3), r = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { p.set([R(-DOOR_W, DOOR_W), DOOR_H + R(-0.02, 0.05), DOOR_Z + R(0.0, 0.25)], i * 3); r.set([rand(), rand(), rand(), rand()], i * 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aR', new THREE.BufferAttribute(r, 4));
  const pts = new THREE.Points(g, debrisMat); pts.frustumCulled = false; scene.add(pts);
}
// 보물 반짝임
const GLINT_VS = /* glsl */`
attribute float aPh; uniform float uTime, uPx, uEnv; varying float vA;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float tw = pow(max(0.0, sin(uTime * (1.7 + aPh * 1.3) + aPh * 40.0)), 14.0);
  vA = tw * uEnv; gl_PointSize = clamp(0.09 * uPx / max(-mv.z, 0.1), 2.0, 90.0) * (0.5 + 0.5 * tw); }`;
const GLINT_FS = /* glsl */`varying float vA; void main(){ vec2 d = gl_PointCoord - 0.5; float r = length(d);
  float star = exp(-abs(d.x) * 60.0) * exp(-abs(d.y) * 5.0) + exp(-abs(d.y) * 60.0) * exp(-abs(d.x) * 5.0);
  float core = exp(-r * r * 400.0);
  gl_FragColor = vec4(vec3(1.0, 0.9, 0.7) * (star * 1.5 + core * 3.0) * vA * smoothstep(0.5, 0.3, r), 1.0); }`;
const glintMat = new THREE.ShaderMaterial({ vertexShader: GLINT_VS, fragmentShader: GLINT_FS, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
  uniforms: { uTime: shared.uTime, uPx: pxScale, uEnv: { value: 0 } } });
{
  const p = new Float32Array(glintPoints.length * 3), ph = new Float32Array(glintPoints.length);
  glintPoints.forEach((v, i) => { p.set([v.x, v.y, v.z], i * 3); ph[i] = rand(); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aPh', new THREE.BufferAttribute(ph, 1));
  const pts = new THREE.Points(g, glintMat); pts.frustumCulled = false; pts.renderOrder = 10; scene.add(pts);
}
// 안개 판(빌보드)
const MIST_VS = `uniform vec2 uSize; varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(0.,0.,0.,1.); mv.xy += (uv - 0.5) * uSize; gl_Position = projectionMatrix * mv; }`;
const MIST_FS = /* glsl */`uniform float uTime, uOpacity, uSeed; uniform vec3 uColor; varying vec2 vUv;
float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x), mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x), f.y); }
float fb(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*n2(p); p*=2.03; a*=.5; } return s; }
void main(){ vec2 p = vUv * vec2(3.0, 1.5) + vec2(uTime * 0.04 + uSeed * 10.0, uSeed * 3.0);
  float n = fb(p + fb(p * 1.3 - uTime * 0.02));
  float e = smoothstep(0.0, 0.3, vUv.x) * smoothstep(1.0, 0.7, vUv.x) * smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.5, vUv.y);
  float a = e * smoothstep(0.3, 0.8, n) * uOpacity; gl_FragColor = vec4(uColor, a); }`;
const mists = [];
function addMist(pos, w, h, color, op) {
  const m = new THREE.ShaderMaterial({ vertexShader: MIST_VS, fragmentShader: MIST_FS, transparent: true, depthWrite: false,
    uniforms: { uTime: shared.uTime, uSize: { value: new THREE.Vector2(w, h) }, uOpacity: { value: op }, uSeed: { value: rand() }, uColor: { value: color } } });
  const mesh = new THREE.Mesh(flameGeo, m); mesh.position.copy(pos); mesh.renderOrder = 3; scene.add(mesh); mists.push({ m, op }); return m;
}
const jungleMistCol = new THREE.Color().setRGB(0.3, 0.37, 0.3);
for (let i = 0; i < 9; i++) addMist(V3(R(-6, 6), R(0.4, 1.6), R(1.5, 12)), R(5, 9), R(1.8, 3), jungleMistCol, R(0.1, 0.2));
const hallMistCol = new THREE.Color().setRGB(0.1, 0.11, 0.13);
for (let i = 0; i < 6; i++) { const a = R(0, 6.28), r = R(1.5, 4.5); addMist(V3(HALL_C.x + Math.sin(a) * r, HALL_FLOOR + 0.5, HALL_C.z + Math.cos(a) * r), R(3, 5), 1.4, hallMistCol, R(0.18, 0.3)); }

/* ============================================================
   10. 후처리 (빛기둥 레이마칭 + 피사계 심도 + 블룸 + 그레이딩)
   ============================================================ */
const ATMOS_FS = /* glsl */`
#include <packing>
uniform sampler2D tColor; uniform sampler2D tDepth;
uniform float uNear, uFar, uTime, uFocus, uCocScale, uMaxCoc;
uniform mat4 uInvProj, uCamWorld; uniform vec3 uCamPos;
uniform vec3 uBO[${MAXB}]; uniform vec3 uBA[${MAXB}]; uniform vec2 uBLR[${MAXB}]; uniform vec3 uBC[${MAXB}];
varying vec2 vUv;
float hash13(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float noise3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash13(i), hash13(i + vec3(1,0,0)), f.x), mix(hash13(i + vec3(0,1,0)), hash13(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash13(i + vec3(0,0,1)), hash13(i + vec3(1,0,1)), f.x), mix(hash13(i + vec3(0,1,1)), hash13(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main(){
  vec4 col = texture2D(tColor, vUv);
  float depth = texture2D(tDepth, vUv).x;
  float viewZ = perspectiveDepthToViewZ(depth, uNear, uFar);
  vec4 v = uInvProj * vec4(vUv * 2.0 - 1.0, 1.0, 1.0); vec3 rdV = normalize(v.xyz / v.w);
  float sceneDist = viewZ / rdV.z;
  vec3 rd = normalize((uCamWorld * vec4(rdV, 0.0)).xyz);
  float jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  vec3 acc = vec3(0.0);
  for (int i = 0; i < ${MAXB}; i++){
    vec3 C = uBC[i]; if (C.r + C.g + C.b <= 0.0) continue;
    vec3 A = uBA[i]; float L = uBLR[i].x, Rr = uBLR[i].y;
    vec3 oc = uCamPos - uBO[i];
    float ocA = dot(oc, A), rdA = dot(rd, A);
    vec3 op = oc - ocA * A, dp = rd - rdA * A;
    float a = dot(dp, dp), b = dot(op, dp), c = dot(op, op) - Rr * Rr;
    float disc = b * b - a * c; if (disc <= 0.0 || a < 1e-6) continue;
    float s = sqrt(disc); float t0 = (-b - s) / a, t1 = (-b + s) / a;
    if (abs(rdA) > 1e-5) { float h0 = -ocA / rdA, h1 = (L - ocA) / rdA; t0 = max(t0, min(h0, h1)); t1 = min(t1, max(h0, h1)); }
    else if (ocA < 0.0 || ocA > L) continue;
    t0 = max(t0, 0.0); t1 = min(t1, sceneDist);
    if (t1 <= t0) continue;
    float dt = (t1 - t0) / 12.0; float sum = 0.0;
    for (int k = 0; k < 12; k++){
      float tt = t0 + (float(k) + jit) * dt;
      vec3 p = oc + rd * tt;
      float h = dot(p, A); float r = length(p - h * A) / Rr;
      float radial = exp(-r * r * 2.6) * (1.0 - smoothstep(0.75, 1.0, r));
      float hn = h / L;
      float along = smoothstep(0.0, 0.05, hn) * (1.0 - smoothstep(0.7, 1.0, hn));
      float n = noise3(p * 1.6 + vec3(0.0, -uTime * 0.22, uTime * 0.08)) * 0.65 + noise3(p * 4.1 - uTime * 0.13) * 0.35;
      sum += radial * along * (0.25 + 1.2 * n);
    }
    acc += C * sum * dt;
  }
  col.rgb += acc;
  float D = -viewZ;
  float coc = clamp(uCocScale * (D - uFocus) / max(D, 1e-3), -uMaxCoc, uMaxCoc);
  gl_FragColor = vec4(col.rgb, coc);
}`;
class AtmosPass extends Pass {
  constructor() {
    super();
    this.uniforms = {
      tColor: { value: null }, tDepth: { value: null }, uNear: { value: camera.near }, uFar: { value: camera.far }, uTime: shared.uTime,
      uFocus: { value: 5 }, uCocScale: { value: 0 }, uMaxCoc: { value: 12 },
      uInvProj: { value: new THREE.Matrix4() }, uCamWorld: { value: new THREE.Matrix4() }, uCamPos: { value: new THREE.Vector3() }, ...beamU,
    };
    this.material = new THREE.ShaderMaterial({ uniforms: this.uniforms, vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`, fragmentShader: ATMOS_FS, depthTest: false, depthWrite: false });
    this.fsQuad = new FullScreenQuad(this.material);
  }
  render(renderer, writeBuffer) {
    this.uniforms.tColor.value = sceneRT.texture; this.uniforms.tDepth.value = sceneRT.depthTexture;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); this.fsQuad.render(renderer);
  }
}
const DofShader = {
  uniforms: { tCoc: { value: null }, uTexel: { value: new THREE.Vector2(1, 1) }, uMaxR: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: /* glsl */`
  uniform sampler2D tCoc; uniform vec2 uTexel; uniform float uMaxR; varying vec2 vUv;
  void main(){
    vec4 c = texture2D(tCoc, vUv);
    if (uMaxR < 0.6) { gl_FragColor = vec4(c.rgb, 1.0); return; }
    float cc = abs(c.a);
    vec3 acc = c.rgb; float tot = 1.0;
    float rot = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
    for (int i = 0; i < 48; i++){
      float fi = float(i) + 0.5;
      float r = sqrt(fi / 48.0) * uMaxR;
      float ang = fi * 2.39996323 + rot;
      vec4 s = texture2D(tCoc, vUv + vec2(cos(ang), sin(ang)) * r * uTexel);
      float sc = abs(s.a);
      if (s.a > c.a) sc = min(sc, cc * 2.0);
      float m = smoothstep(r - 0.8, r + 0.8, sc);
      acc += mix(acc / tot, s.rgb, m); tot += 1.0;
    }
    gl_FragColor = vec4(acc / tot, 1.0);
  }`,
};
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uExposure: { value: 1 }, uSat: { value: 1 }, uTint: { value: new THREE.Color(1, 1, 1) }, uLift: { value: new THREE.Color(0, 0, 0) } },
  vertexShader: DofShader.vertexShader,
  fragmentShader: /* glsl */`uniform sampler2D tDiffuse; uniform float uExposure, uSat; uniform vec3 uTint, uLift; varying vec2 vUv;
  void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb * uExposure; float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, uSat) * uTint; c += uLift; gl_FragColor = vec4(max(c, 0.0), 1.0); }`,
};
const FinalShader = {
  uniforms: { tDiffuse: { value: null }, uWhite: { value: 0 }, uTime: shared.uTime, uRes: { value: new THREE.Vector2(1, 1) }, uVig: { value: 0.35 } },
  vertexShader: DofShader.vertexShader,
  fragmentShader: /* glsl */`uniform sampler2D tDiffuse; uniform float uWhite, uTime, uVig; uniform vec2 uRes; varying vec2 vUv;
  float h(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; vec2 q = (vUv - 0.5) * vec2(1.0, 0.75);
    c *= 1.0 - uVig * smoothstep(0.1, 0.62, length(q));
    c += (h(vUv * uRes + fract(uTime * 13.7) * 100.0) - 0.5) * 0.028 * (1.0 - uWhite);
    c = mix(c, vec3(1.0, 0.985, 0.95), uWhite);
    gl_FragColor = vec4(c, 1.0); }`,
};
const composer = new EffectComposer(renderer);
const atmosPass = new AtmosPass();
const dofPass = new ShaderPass(DofShader, 'tCoc');
const bloomPass = new UnrealBloomPass(new THREE.Vector2(256, 144), 0.6, 0.55, 1.0);
const gradePass = new ShaderPass(GradeShader);
const outputPass = new OutputPass();
const finalPass = new ShaderPass(FinalShader);
[dofPass, gradePass, finalPass].forEach(p => { p.material.depthTest = false; p.material.depthWrite = false; });
composer.addPass(atmosPass); composer.addPass(dofPass); composer.addPass(bloomPass); composer.addPass(gradePass); composer.addPass(outputPass); composer.addPass(finalPass);

let RW = 16, RH = 9;
function layout() {
  const W = window.innerWidth, H = window.innerHeight;
  let w = W, h = Math.round(W * 9 / 16); if (h > H) { h = H; w = Math.round(H * 16 / 9); }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let iw = Math.round(w * dpr), ih = Math.round(h * dpr);
  if (iw > 1920) { ih = Math.round(ih * 1920 / iw); iw = 1920; }
  RW = iw; RH = ih;
  renderer.setSize(iw, ih, false);
  renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px';
  sceneRT.setSize(iw, ih);
  composer.setSize(iw, ih);
  dofPass.uniforms.uTexel.value.set(1 / iw, 1 / ih);
  finalPass.uniforms.uRes.value.set(iw, ih);
}
window.addEventListener('resize', layout);
layout();

/* ============================================================
   11. 타임라인 (카메라 스플라인, 렌즈, 조명 큐)
   ============================================================ */
// 키: [t, x, y, z, 'z'(접선 0)] — 시간 기반 3차 에르미트(캣멀-롬) 스플라인, 위치·속도 연속
function hermite(keys, t) {
  const n = keys.length; let i = 0;
  while (i < n - 2 && t > keys[i + 1][0]) i++;
  const k1 = keys[i], k2 = keys[i + 1];
  const h = k2[0] - k1[0]; const s = clamp((t - k1[0]) / h, 0, 1);
  const dim = k1.length >= 4 && typeof k1[3] === 'number' ? 3 : 1;
  const tan = (j) => {
    const k = keys[j]; if (k[dim + 1] === 'z') return new Array(dim).fill(0);
    const a = keys[Math.max(j - 1, 0)], b = keys[Math.min(j + 1, n - 1)];
    const dt = b[0] - a[0]; const out = []; for (let d = 1; d <= dim; d++) out.push((b[d] - a[d]) / dt); return out;
  };
  const m1 = tan(i), m2 = tan(i + 1);
  const s2 = s * s, s3 = s2 * s; const h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s, h01 = -2 * s3 + 3 * s2, h11 = s3 - s2;
  const out = []; for (let d = 1; d <= dim; d++) out.push(h00 * k1[d] + h10 * h * m1[d - 1] + h01 * k2[d] + h11 * h * m2[d - 1]);
  return out;
}
const CAM_KEYS = [
  [0, 0.62, 1.45, 5.62], [1, 0.36, 1.49, 4.55], [2, 0.12, 1.52, 3.45], [3, -0.04, 1.55, 2.15],
  ...[4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(t => [t, 0, 1.55, zWalk(t)]),
  [14, -0.6, 1.2, -16.6], [15, -3.2, 0.2, -18.4],
  [16, ...camAlong(4.9, -0.75)], [17, ...camAlong(3.7, -0.92)], [18, ...camAlong(2.75, -1.02)], [19, ...camAlong(2.05, -1.06)], [20, ...camAlong(1.5, -1.08)],
];
const DOOR_CENTER = [0, DOOR_H / 2, DOOR_Z];
const T3 = [TREASURE.x, TREASURE.y, TREASURE.z];
const LOOK_KEYS = [
  [0, 0.25, 2.45, -3], [2, 0.1, 2.15, -4], [3.5, 0, 1.95, -6], [5, 0, 1.95, -12], [6.5, 0, 2.05, -15],
  [8, ...DOOR_CENTER, 'z'], [10, ...DOOR_CENTER, 'z'], [12, ...DOOR_CENTER, 'z'],
  [13, 0, 2.7, -20], [13.9, 0.15, 3.3, -24], [15, 0.15, -0.25, -24], [16, ...T3, 'z'], [20, ...T3, 'z'],
];
const ROLL_KEYS = [[0, 0], [2, 0.012], [4, 0], [8, 0, 'z'], [12, 0, 'z'], [13.5, 0], [14.6, -0.04], [15.6, -0.02], [16.6, 0], [20, 0]];
function skey(keys, t) { // 구간별 smoothstep 보간 (스칼라)
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) { const [t0, v0] = keys[i], [t1, v1] = keys[i + 1]; if (t <= t1) return lerp(v0, v1, sstep(t0, t1, t)); }
  return keys[keys.length - 1][1];
}
const hn = (t, f, p) => Math.sin(t * f + p) * 0.5 + Math.sin(t * f * 2.13 + p * 1.7) * 0.3 + Math.sin(t * f * 4.7 + p * 0.3) * 0.2;
const flick = (t, s) => 0.5 * Math.sin(t * 11.3 + s) + 0.3 * Math.sin(t * 17.9 + s * 2.1) + 0.2 * Math.sin(t * 29.7 + s * 3.7);

const lens = { fov: F24, mm: 24, focus: 5, N: 2 };
const _look = new THREE.Vector3(), _v = new THREE.Vector3();
function fovAt(t, camZ) {
  const dDoor = Math.max(0.4, camZ - DOOR_Z);
  const fD = Math.min(100, 2 * Math.atan(DOLLY_K / dDoor) / D2R);
  if (t < 7.2) return lerp(F24, F28, sstep(3.6, 4.4, t));
  if (t < 8) return lerp(F28, fD, sstep(7.2, 8, t));
  if (t <= 12) return fD;
  if (t < 13.2) return lerp(fD, F35, sstep(12, 13.2, t));
  return lerp(F35, F85, sstep(15.7, 16.6, t));
}
const dioMix = (a, b, w) => 1 / lerp(1 / a, 1 / b, w);
function updateCamera(t) {
  const p = hermite(CAM_KEYS, t), l = hermite(LOOK_KEYS, t), roll = hermite(ROLL_KEYS, t)[0];
  const A = skey([[0, 1], [3.6, 1], [4.6, 0.7], [7.3, 0.7], [8, 0], [12, 0], [12.8, 0.5], [16, 0.4], [20, 0.25]], t);
  const bob = (t > 4 && t < 8) ? Math.sin(t * Math.PI * 2 * 1.8) * 0.008 * A : 0;
  camera.position.set(p[0] + A * 0.012 * hn(t, 1.1, 0), p[1] + A * 0.01 * hn(t, 1.7, 2) + bob, p[2] + A * 0.006 * hn(t, 0.9, 4));
  _look.set(l[0], l[1], l[2]);
  camera.up.set(0, 1, 0); camera.lookAt(_look);
  camera.rotateY(A * 0.004 * hn(t, 0.7, 1)); camera.rotateX(A * 0.0035 * hn(t, 0.9, 5)); camera.rotateZ(roll + A * 0.003 * hn(t, 0.6, 3));
  camera.fov = fovAt(t, p[2]); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  lens.fov = camera.fov; lens.mm = mmFromVfov(camera.fov);
  // 초점
  const dLook = camera.position.distanceTo(_look);
  let S = dLook;
  if (t < 4.6) S = dioMix(Math.max(1.5, camera.position.distanceTo(_v.set(0, 1.9, -0.2))), dLook, sstep(3.3, 4.6, t));
  if (t >= 15.8) {
    const dT = camera.position.distanceTo(TREASURE), dM = camera.position.distanceTo(MURAL_C);
    const rack = sstep(17.05, 17.85, t) * (1 - sstep(18.35, 19.1, t));
    S = dioMix(dLook, dioMix(dT, dM, rack), sstep(15.8, 16.3, t));
  }
  lens.focus = S;
  lens.N = skey([[0, 1.6], [3.4, 1.6], [4.6, 3.5], [7.5, 3.5], [8, 4], [12, 4], [13, 2.8], [15.7, 2.8], [16.6, 1.4], [20, 1.4]], t);
  const art = skey([[0, 1.5], [3.6, 1.5], [4.6, 1.0], [20, 1.0]], t);
  const f = lens.mm / 1000;
  const K = f * f / (lens.N * Math.max(S - f, 0.02));
  const scale = 0.5 * K / SENSOR_W * RW * art;
  const cap = 15 * RH / 1080;
  atmosPass.uniforms.uFocus.value = S; atmosPass.uniforms.uCocScale.value = scale; atmosPass.uniforms.uMaxCoc.value = cap;
  dofPass.uniforms.uMaxR.value = DBG_NODOF ? 0 : Math.min(cap, scale * Math.max(1, (S - 0.25) / 0.25));
}

const fogColor = new THREE.Color(); const bg = new THREE.Color();
scene.fog = new THREE.FogExp2(0x000000, 0.04);
const C = (r, g, b) => new THREE.Color().setRGB(r, g, b);
const FOG_J = C(0.2, 0.26, 0.2), FOG_C = C(0.010, 0.0075, 0.005), FOG_H = C(0.006, 0.008, 0.012);
const TINT_J = C(0.93, 1.04, 0.9), TINT_C = C(1.06, 0.98, 0.88), TINT_H = C(0.96, 0.98, 1.05), TINT_T = C(1.06, 1.0, 0.9);
const _c1 = new THREE.Color();

function updateWorld(t) {
  shared.uTime.value = t;
  // 안개/배경
  const wC = sstep(2.6, 4.8, t), wH = sstep(12.6, 14.2, t);
  fogColor.copy(FOG_J).lerp(FOG_C, wC).lerp(FOG_H, wH);
  scene.fog.color.copy(fogColor); scene.fog.density = lerp(lerp(0.032, 0.035, wC), 0.022, wH);
  bg.copy(fogColor); scene.background = bg;
  // 해 / 하늘빛
  const sunK = 1 - sstep(9, 11, t);
  sun.intensity = 3.4 * sunK; hemi.intensity = 0.48 * sunK;
  // 밀림 빛기둥 (나뭇잎 흔들림에 따라 일렁임)
  JUNGLE_BEAMS.forEach((b, i) => {
    beamU.uBO.value[i].copy(b.o); beamU.uBA.value[i].copy(SUN_DIR); beamU.uBLR.value[i].set(15, b.r);
    const k = (0.55 + 0.25 * Math.sin(t * 0.9 + i * 2.1) + 0.1 * Math.sin(t * 2.3 + i)) * sunK * (1 - sstep(5, 7, t)) * 0.7 * (DBG_NOBEAM ? 0 : 1);
    beamU.uBC.value[i].set(0.9 * k * 0.55, 0.85 * k * 0.55, 0.62 * k * 0.55);
  });
  // 실내: 슬롯 3=문틈 빛, 4=천장 빛기둥 (밀림 빛기둥이 꺼진 뒤 사용)
  const doorOpen = sstep(11.75, 13.15, t);
  const shaftOn = sstep(12.15, 13.6, t);
  if (t > 7) {
    beamU.uBO.value[3].set(0, 2.2, -18.0); beamU.uBA.value[3].set(0, -0.12, 1).normalize(); beamU.uBLR.value[3].set(7.5, 1.35);
    const dk = doorOpen * (1 - sstep(12.9, 13.6, t)) * 0.035;
    beamU.uBC.value[3].set(0.75 * dk, 0.85 * dk, 1.0 * dk);
    beamU.uBO.value[4].copy(SHAFT_BOT); beamU.uBA.value[4].copy(SHAFT_TOP).sub(SHAFT_BOT).normalize(); beamU.uBLR.value[4].set(SHAFT_TOP.distanceTo(SHAFT_BOT), 1.0);
    const sk = shaftOn * (0.11 + 0.012 * Math.sin(t * 0.7)) * (1 + 0.25 * sstep(16, 19.5, t)) * (DBG_NOBEAM ? 0 : 1);
    beamU.uBC.value[4].set(0.78 * sk, 0.86 * sk, 1.0 * sk);
  } else { beamU.uBC.value[4].set(0, 0, 0); }
  shaft.intensity = 650 * shaftOn;
  shared.uHallAmb.value.setRGB(0.55 * shaftOn, 0.6 * shaftOn, 0.7 * shaftOn);
  shared.uSkyAmb.value.setRGB(0.12 * shaftOn, 0.15 * shaftOn, 0.2 * shaftOn);
  skyDisc.material.color.setRGB(9 * shaftOn, 9.6 * shaftOn, 10.5 * shaftOn);
  doorSpill.intensity = 45 * doorOpen * (1 - sstep(13.6, 14.6, t)) + 1.2 * sstep(10.6, 11.7, t) * (1 - doorOpen);
  // 문 열림 + 문틈 빛
  const ang = doorOpen * 96 * D2R; const shake = (t > 10.8 && t < 11.9) ? Math.sin(t * 90) * 0.0025 * sstep(10.8, 11.3, t) : 0;
  doorLeaves.forEach(({ pivot, s }) => { pivot.rotation.y = -s * ang; pivot.position.x = s * DOOR_W + shake; });
  const ck = sstep(10.5, 11.6, t) * (1 - sstep(12.0, 12.6, t)) * (0.85 + 0.15 * Math.sin(t * 23));
  crackMat.color.setRGB(5 * ck, 5.6 * ck, 6.4 * ck); crack.visible = doorOpen < 0.25;
  // 횃불
  const tension = sstep(8, 9, t) * (1 - sstep(12, 13, t));
  for (const tc of torches) {
    const age = t - tc.t0;
    const on = age < 0 ? 0 : sstep(0, 0.3, age);
    const flash = age < 0 ? 0 : Math.exp(-age * 5.5);
    const famp = 0.1 + 0.22 * tension;
    const fl = 1 + famp * flick(t * (1 + 0.6 * tension), tc.seed) + 0.05 * flick(t * 2.7, tc.seed * 1.7);
    const fade = tc.fade ? 1 - sstep(tc.fade[0], tc.fade[1], t) : 1;
    tc.light.intensity = tc.base * (on * fl + flash * 1.4) * fade;
    tc.light.position.set(tc.lightPos.x + 0.035 * flick(t * 0.8, tc.seed + 3), tc.lightPos.y + 0.03 * flick(t * 0.9, tc.seed + 5), tc.lightPos.z + 0.035 * flick(t * 0.7, tc.seed + 9));
    tc.mat.uniforms.uScale.value = Math.pow(on, 0.6) * (1 + flash * 0.5) * (0.92 + 0.08 * fl);
    tc.mat.uniforms.uBright.value = (on + flash * 1.2) * (0.9 + 0.1 * fl) * 0.45;
    tc.mat.uniforms.uFlick.value = 1 + 2.5 * tension;
    tc.flame.visible = on > 0.001 || flash > 0.01;
  }
  debrisMat.uniforms.uT0.value = 11.7;
  // 보물
  const tre = sstep(15.4, 17.0, t) * (1 + 1.8 * sstep(18.8, 20, t));
  treasureLight.intensity = 0.45 * tre;
  glintMat.uniforms.uEnv.value = sstep(15.8, 16.8, t) * (1 + 2 * sstep(19.0, 19.8, t));
  // 먼지 밝기
  corridorDust.uniforms.uBright.value = sstep(4.2, 5.5, t) * 0.6;
  corridorDust.uniforms.uBase.value.setRGB(0.25 * sstep(4, 6, t), 0.12, 0.04);
  jungleDust.uniforms.uBright.value = 1 - sstep(4.5, 6, t);
  hallDust.uniforms.uBright.value = sstep(11.5, 13, t);
  for (const ms of mists) ms.m.uniforms.uOpacity.value = ms.op;
  // 후처리
  bloomPass.strength = DBG_NOBLOOM ? 0 : skey([[0, 2.2], [0.9, 0.35], [3.8, 0.35], [4.2, 0.55], [7.8, 0.5], [12, 0.55], [13.5, 0.6], [16, 0.6], [19.0, 0.75], [20, 2.6]], t);
  bloomPass.radius = skey([[0, 0.9], [1, 0.55], [19, 0.6], [20, 0.95]], t);
  gradePass.uniforms.uExposure.value = skey([[0, 2.2], [0.9, 1.05], [2.6, 1.1], [3.8, 1.3], [4.6, 1.25], [8, 1.15], [12, 1.15], [13.5, 1.3], [16, 1.25], [19.2, 1.3], [20, 3.2]], t);
  _c1.copy(TINT_J).lerp(TINT_C, sstep(4, 5.5, t)).lerp(TINT_H, sstep(12.5, 14, t)).lerp(TINT_T, sstep(16, 18, t));
  gradePass.uniforms.uTint.value.copy(_c1);
  gradePass.uniforms.uSat.value = skey([[0, 1.0], [4, 1.0], [6, 0.92], [12, 0.92], [14, 0.95], [17, 1.08], [20, 1.08]], t);
  gradePass.uniforms.uLift.value.setRGB(0.0015, 0.002, 0.003);
  finalPass.uniforms.uTime.value = t;
  finalPass.uniforms.uWhite.value = Math.max(sstep(19.5, 19.9, t), 1 - sstep(0.06, 0.9, t));
  finalPass.uniforms.uVig.value = skey([[0, 0.3], [4, 0.4], [12, 0.45], [16, 0.5], [20, 0.4]], t);
}

/* ============================================================
   12. 루프
   ============================================================ */
const hud = document.getElementById('hud'); if (DEBUG) hud.style.display = 'block';
let t0 = 0, frames = 0, fpsT = performance.now(), fps = 0;
function frame() {
  const now = performance.now();
  const t = FIXED_T !== null ? FIXED_T : ((now - t0) / 1000) % DUR;
  updateCamera(t);
  updateWorld(t);
  atmosPass.uniforms.uInvProj.value.copy(camera.projectionMatrixInverse);
  atmosPass.uniforms.uCamWorld.value.copy(camera.matrixWorld);
  atmosPass.uniforms.uCamPos.value.copy(camera.position);
  pxScale.value = RH / (2 * Math.tan(camera.fov * D2R / 2));
  renderer.setRenderTarget(sceneRT); renderer.render(scene, camera);
  composer.render();
  frames++;
  if (now - fpsT > 500) { fps = frames * 1000 / (now - fpsT); frames = 0; fpsT = now; }
  if (DEBUG) hud.textContent = `시간 ${t.toFixed(2)}초\n렌즈 ${lens.mm.toFixed(1)}mm · 시야각 ${lens.fov.toFixed(1)}°\n초점 ${lens.focus.toFixed(2)}m · f/${lens.N.toFixed(1)}\n해상도 ${RW}×${RH} · ${fps.toFixed(0)} fps`;
  window.__state = { t, fov: lens.fov, mm: lens.mm, focus: lens.focus, fps, cam: camera.position.toArray() };
}
// 셰이더 미리 컴파일 후 시작 (첫 재생에서 끊김 방지)
updateCamera(0); updateWorld(0);
renderer.shadowMap.needsUpdate = true;
renderer.compile(scene, camera);
renderer.setRenderTarget(sceneRT); renderer.render(scene, camera); composer.render();
for (const tt of [6, 14, 18]) { updateCamera(tt); updateWorld(tt); renderer.setRenderTarget(sceneRT); renderer.render(scene, camera); }
const loading = document.getElementById('loading'); loading.style.opacity = '0'; setTimeout(() => loading.remove(), 700);
t0 = performance.now();
window.__ready = true;
renderer.setAnimationLoop(frame);
