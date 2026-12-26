// 비 내리는 밤, 네온 뒷골목 — three.js r188, 20초 루프
import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const LOOP = 20;
const query = new URLSearchParams(location.search);
const FIXED_T = query.has("t") ? parseFloat(query.get("t")) : null; // 디버그용 정지 프레임

// ---------------------------------------------------------------- 유틸
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20871);
const rr = (a, b) => a + (b - a) * rand();
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const hash1 = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

const FONT_SIGN = '"Black Han Sans", "Noto Sans KR", "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
const FONT_BOLD = '900 {S}px "Noto Sans KR", "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';

// ---------------------------------------------------------------- 렌더러 / 스테이지 (16:9 고정)
const stage = document.getElementById("stage");
const titleEl = document.getElementById("title");

function stageSize() {
  let w = window.innerWidth, h = (w * 9) / 16;
  if (h > window.innerHeight) { h = window.innerHeight; w = (h * 16) / 9; }
  w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h));
  stage.style.width = w + "px"; stage.style.height = h + "px";
  stage.style.setProperty("--u", h / 100 + "px");
  return [w, h];
}
let [W, H] = stageSize();

const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
const PR = Math.min(window.devicePixelRatio || 1, 1.5);
renderer.setPixelRatio(PR);
renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.95;
stage.prepend(renderer.domElement);

const scene = new THREE.Scene();
const FOG_COLOR = new THREE.Color(0x0c0c1a);
const FOG_DENSITY = 0.0125;
scene.fog = new THREE.FogExp2(FOG_COLOR, FOG_DENSITY);

const camera = new THREE.PerspectiveCamera(47, 16 / 9, 0.1, 700);

// 커스텀 셰이더 공용 안개 유니폼
const fogUniforms = {
  uFogColor: { value: FOG_COLOR },
  uFogDensity: { value: FOG_DENSITY },
};
const FOG_GLSL = /* glsl */ `
  uniform vec3 uFogColor; uniform float uFogDensity;
  vec3 applyFog(vec3 c, float d){ float f = 1.0 - exp(-uFogDensity*uFogDensity*d*d); return mix(c, uFogColor, clamp(f,0.0,1.0)); }
  float fogKeep(float d){ return exp(-uFogDensity*uFogDensity*d*d); }
`;
const NOISE_GLSL = /* glsl */ `
  float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
  float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
  float fbm(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<5;i++){ v+=a*noise(p); p=p*2.03+17.1; a*=0.5; } return v; }
`;

// ---------------------------------------------------------------- 캔버스 텍스처
function canvasTex(c, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
function mkCanvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; }

// 건물 외벽(12m x 12m 타일, 3m 층고, 4x4 창)
function makeWallMap() {
  const S = 512, [c, g] = mkCanvas(S, S);
  g.fillStyle = "#2c2b31"; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 9000; i++) {
    const v = Math.floor(rr(20, 70));
    g.fillStyle = `rgba(${v},${v},${v + 4},${rr(0.05, 0.25)})`;
    g.fillRect(rr(0, S), rr(0, S), rr(1, 4), rr(1, 4));
  }
  // 얼룩
  for (let i = 0; i < 40; i++) {
    const x = rr(0, S), y = rr(0, S), r = rr(20, 90);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(10,10,14,${rr(0.15, 0.35)})`); gr.addColorStop(1, "rgba(10,10,14,0)");
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // 층 슬래브
  for (let r = 0; r < 4; r++) {
    g.fillStyle = "rgba(15,15,18,0.8)"; g.fillRect(0, r * 128 + 120, S, 8);
    g.fillStyle = "rgba(90,90,100,0.25)"; g.fillRect(0, r * 128 + 118, S, 2);
  }
  // 창문 (어두운 개구부 + 흘러내린 자국)
  for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) {
    const x = q * 128 + 34, y = r * 128 + 26;
    const gr = g.createLinearGradient(0, y + 70, 0, y + 128);
    gr.addColorStop(0, "rgba(0,0,0,0.45)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(x + rr(0, 10), y + 70, rr(8, 50), 58);
    g.fillStyle = "#4a4a52"; g.fillRect(x - 4, y - 4, 68, 80);
    g.fillStyle = "#0b0c10"; g.fillRect(x, y, 60, 72);
  }
  // 세로 빗물 자국
  for (let i = 0; i < 70; i++) {
    const x = rr(0, S), y = rr(0, S), h = rr(30, 200);
    g.fillStyle = `rgba(0,0,0,${rr(0.08, 0.2)})`; g.fillRect(x, y, rr(1, 3), h);
  }
  return canvasTex(c);
}
function makeWindowEmissive(seed) {
  const S = 512, [c, g] = mkCanvas(S, S);
  const r2 = mulberry32(seed);
  g.fillStyle = "#000"; g.fillRect(0, 0, S, S);
  const cols = ["#ffcf8a", "#ffb46a", "#9fd8ff", "#ff7ac8", "#c8ffef"];
  for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) {
    if (r2() > 0.3) continue;
    const x = q * 128 + 34, y = r * 128 + 26;
    const col = cols[Math.floor(r2() * cols.length)];
    const gr = g.createLinearGradient(0, y, 0, y + 72);
    gr.addColorStop(0, col); gr.addColorStop(1, "#201008");
    g.globalAlpha = 0.35 + r2() * 0.65; g.fillStyle = gr; g.fillRect(x, y, 60, 72);
    g.globalAlpha = 1;
    if (r2() < 0.6) { // 블라인드
      g.fillStyle = "rgba(0,0,0,0.55)";
      for (let k = 0; k < 72; k += 6) g.fillRect(x, y + k, 60, 2.5);
    }
    if (r2() < 0.4) { g.fillStyle = "rgba(0,0,0,0.85)"; g.fillRect(x, y, 60 * r2(), 72); } // 커튼
  }
  const t = canvasTex(c); return t;
}
// 1층 벽 (8m x 3.6m): 셔터, 타일, 포스터, 낙서
function makeBaseMap() {
  const [c, g] = mkCanvas(1024, 460);
  g.fillStyle = "#1d1c21"; g.fillRect(0, 0, 1024, 460);
  for (let y = 0; y < 460; y += 24) for (let x = 0; x < 1024; x += 24) {
    const v = Math.floor(rr(22, 40)); g.fillStyle = `rgb(${v},${v},${v + 3})`; g.fillRect(x + 1, y + 1, 22, 22);
  }
  // 셔터
  const sx = rr(80, 420), sw = rr(260, 380);
  g.fillStyle = "#3a3c42"; g.fillRect(sx, 90, sw, 370);
  for (let y = 90; y < 460; y += 10) { g.fillStyle = "rgba(0,0,0,0.45)"; g.fillRect(sx, y, sw, 3); }
  g.fillStyle = "#26272b"; g.fillRect(sx - 10, 70, sw + 20, 26);
  // 문
  const dx = sx + sw + rr(60, 200);
  g.fillStyle = "#141417"; g.fillRect(dx, 140, 130, 320);
  g.fillStyle = "#2a2a30"; g.fillRect(dx + 8, 148, 114, 312);
  g.fillStyle = "#7a7a80"; g.fillRect(dx + 100, 300, 10, 26);
  // 포스터
  const pcols = ["#7a2a4a", "#204a5c", "#6a5a20", "#3a2a5c", "#5c2020"];
  for (let i = 0; i < 9; i++) {
    const px = rr(0, 980), py = rr(110, 300), pw = rr(40, 80), ph = pw * 1.4;
    g.save(); g.translate(px, py); g.rotate(rr(-0.06, 0.06));
    g.fillStyle = pick(pcols); g.globalAlpha = 0.8; g.fillRect(0, 0, pw, ph);
    g.fillStyle = "rgba(230,220,200,0.5)";
    for (let k = 0; k < 4; k++) g.fillRect(6, 8 + k * 12, pw * rr(0.4, 0.8), 4);
    g.restore(); g.globalAlpha = 1;
  }
  // 낙서 (추상적인 선)
  for (let i = 0; i < 6; i++) {
    g.strokeStyle = pick(["#8a3a70", "#2a7a8a", "#a07a30", "#6a6aa0"]); g.globalAlpha = 0.55;
    g.lineWidth = rr(4, 10); g.lineCap = "round"; g.beginPath();
    let x = rr(0, 1000), y = rr(250, 420); g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += rr(-40, 70); y += rr(-50, 50); g.quadraticCurveTo(x + rr(-40, 40), y + rr(-40, 40), x, y); }
    g.stroke(); g.globalAlpha = 1;
  }
  // 바닥 쪽 그을음
  const gr = g.createLinearGradient(0, 330, 0, 460);
  gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,0.6)");
  g.fillStyle = gr; g.fillRect(0, 330, 1024, 130);
  return canvasTex(c);
}
function makeTowerEmissive(seed) {
  const [c, g] = mkCanvas(256, 512);
  const r2 = mulberry32(seed);
  g.fillStyle = "#000"; g.fillRect(0, 0, 256, 512);
  const cols = ["#ffd9a0", "#a8dcff", "#ffffff", "#ff9ad0"];
  for (let y = 0; y < 64; y++) {
    const rowLit = r2() < 0.25 ? 0.75 : 0.1;
    for (let x = 0; x < 32; x++) {
      if (r2() > rowLit) continue;
      g.globalAlpha = 0.3 + r2() * 0.7;
      g.fillStyle = cols[Math.floor(r2() * cols.length)];
      g.fillRect(x * 8 + 1, y * 8 + 2, 6, 5);
    }
  }
  return canvasTex(c);
}
function makeGlowTex() {
  const [c, g] = mkCanvas(128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,0.45)");
  gr.addColorStop(0.6, "rgba(255,255,255,0.1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function makeSmokeTex() {
  const [c, g] = mkCanvas(128, 128);
  for (let i = 0; i < 26; i++) {
    const x = 64 + rr(-26, 26), y = 64 + rr(-26, 26), r = rr(14, 40);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, "rgba(255,255,255,0.22)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// 네온 간판 텍스처
function lighten(hex, k) { return new THREE.Color(hex).lerp(new THREE.Color(0xffffff), k).getStyle(); }
function darken(hex, k) { return new THREE.Color(hex).multiplyScalar(k).getStyle(); }
function signTexture(spec) {
  const ppu = 170;
  const cw = Math.min(1024, Math.round(spec.w * ppu)), ch = Math.min(1024, Math.round(spec.h * ppu));
  const [c, g] = mkCanvas(cw, ch);
  const col = spec.color;
  const m = Math.min(cw, ch) * 0.07;
  const chars = [...spec.text];
  const vertical = spec.h > spec.w * 1.4 && spec.vertical !== false;
  g.textAlign = "center"; g.textBaseline = "middle";

  let size;
  if (vertical) size = Math.min(cw * 0.66, (ch * 0.84) / chars.length);
  else {
    g.font = `100px ${FONT_SIGN}`;
    const tw = g.measureText(spec.text).width || 100 * chars.length;
    size = Math.min(ch * 0.6, (100 * (cw - m * 4)) / tw);
  }
  g.font = `${Math.floor(size)}px ${FONT_SIGN}`;
  const drawText = () => {
    if (vertical) chars.forEach((ch_, i) => g.fillText(ch_, cw / 2, ch / 2 + (i - (chars.length - 1) / 2) * size * 1.04));
    else g.fillText(spec.text, cw / 2, ch / 2 + size * 0.04);
  };

  if (spec.style === "box") {
    const gr = g.createLinearGradient(0, 0, 0, ch);
    gr.addColorStop(0, lighten(col, 0.25)); gr.addColorStop(1, darken(col, 0.75));
    g.fillStyle = gr; g.fillRect(0, 0, cw, ch);
    g.strokeStyle = "rgba(0,0,0,0.55)"; g.lineWidth = m * 0.5; g.strokeRect(m * 0.6, m * 0.6, cw - m * 1.2, ch - m * 1.2);
    g.fillStyle = spec.ink || "#0d0c12"; drawText();
    // 오래된 라이트박스 얼룩
    for (let i = 0; i < 18; i++) { g.fillStyle = `rgba(0,0,0,${rr(0.03, 0.12)})`; g.fillRect(rr(0, cw), rr(0, ch), rr(5, 40), rr(5, 60)); }
  } else {
    g.fillStyle = "#07070b"; g.fillRect(0, 0, cw, ch);
    g.lineJoin = "round";
    // 네온 테두리
    g.shadowColor = col; g.shadowBlur = m * 1.2; g.strokeStyle = col; g.lineWidth = m * 0.32;
    g.strokeRect(m, m, cw - 2 * m, ch - 2 * m);
    g.shadowBlur = m * 0.3; g.strokeStyle = lighten(col, 0.6); g.lineWidth = m * 0.12;
    g.strokeRect(m, m, cw - 2 * m, ch - 2 * m);
    // 글자 (번짐 → 코어)
    g.shadowColor = col; g.shadowBlur = size * 0.35; g.fillStyle = col; drawText(); drawText();
    g.shadowBlur = size * 0.08; g.fillStyle = lighten(col, 0.65); drawText();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// ---------------------------------------------------------------- 환경 맵 (젖은 표면용 어두운 네온 반사)
{
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.BoxGeometry(40, 40, 40), new THREE.MeshBasicMaterial({ color: 0x07070c, side: THREE.BackSide })));
  const panels = [[0xff2a9d, [-12, 6, -10], 3], [0x19e8ff, [12, 4, -6], 3], [0xffa030, [-8, 10, 12], 2], [0x8a5cff, [10, 14, 10], 2], [0x2a3050, [0, 19, 0], 1]];
  for (const [col, p, k] of panels) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...p); m.lookAt(0, 0, 0); env.add(m);
  }
  scene.environment = pmrem.fromScene(env, 0.03).texture;
  scene.environmentIntensity = 0.35;
  pmrem.dispose();
}
scene.add(new THREE.HemisphereLight(0x25284a, 0x050508, 0.35));

// ---------------------------------------------------------------- 하늘
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(600, 32, 16),
  new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */ `varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */ `
      varying vec3 vDir; uniform float uTime;
      ${NOISE_GLSL}
      void main(){
        vec3 d = normalize(vDir);
        float h = d.y;
        vec3 top = vec3(0.004,0.005,0.014);
        vec3 hor = vec3(0.10,0.04,0.09);
        vec3 col = mix(hor, top, smoothstep(-0.05, 0.55, h));
        vec2 p = d.xz / max(h, 0.06) * 0.9 + vec2(uTime*0.015, uTime*0.04);
        float c = fbm(p);
        float c2 = fbm(p*2.3 + 4.0);
        float cloud = smoothstep(0.38, 0.85, c*0.7 + c2*0.4);
        vec3 lit = mix(vec3(0.16,0.06,0.13), vec3(0.05,0.06,0.11), smoothstep(0.05,0.7,h));
        col = mix(col, lit, cloud*0.85*smoothstep(-0.02,0.12,h));
        gl_FragColor = vec4(col,1.0);
      }`,
  }),
);
sky.frustumCulled = false; sky.renderOrder = -10;
scene.add(sky);

// ---------------------------------------------------------------- 골목 건물
const wallMap = makeWallMap();
const baseMap = makeBaseMap();
const winEmissive = [makeWindowEmissive(11), makeWindowEmissive(23), makeWindowEmissive(37)];
const buildings = []; // {side, z0, z1, face, h}
const staticGeoms = new Map(); // material -> geometries (병합용)
function addStatic(mat, geom) { if (!staticGeoms.has(mat)) staticGeoms.set(mat, []); staticGeoms.get(mat).push(geom); }

const metalMat = new THREE.MeshStandardMaterial({ color: 0x3a3d44, metalness: 0.7, roughness: 0.45 });
const darkMetal = new THREE.MeshStandardMaterial({ color: 0x15161a, metalness: 0.6, roughness: 0.5 });
const rustMat = new THREE.MeshStandardMaterial({ color: 0x3b2c26, metalness: 0.5, roughness: 0.7 });
const cableMat = new THREE.MeshStandardMaterial({ color: 0x060607, metalness: 0.3, roughness: 0.6 });

function buildSide(side) {
  let z = 16;
  while (z > -64) {
    const d = rr(6, 13);
    const inset = rr(0, 0.55);
    const face = 4 + inset;
    const h = rr(14, 28) + Math.max(0, -z) * 0.28;
    const depth = 12;
    const repX = d / 12, repY = h / 12;
    const map = wallMap.clone(); map.repeat.set(repX, repY); map.offset.set(rand(), 0);
    const em = pick(winEmissive).clone(); em.repeat.copy(map.repeat); em.offset.copy(map.offset);
    const tint = new THREE.Color().setHSL(rr(0.55, 0.75), rr(0.02, 0.1), rr(0.5, 0.75));
    const mat = new THREE.MeshStandardMaterial({ map, color: tint, emissiveMap: em, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.62, metalness: 0.15, bumpMap: map, bumpScale: 1.5 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(depth, h, d), mat);
    box.position.set(side * (face + depth / 2), h / 2, z - d / 2);
    scene.add(box);
    // 1층 상점 뒷면
    const bmap = baseMap.clone(); bmap.repeat.set(d / 8, 1); bmap.offset.set(rand(), 0);
    const bmat = new THREE.MeshStandardMaterial({ map: bmap, roughness: 0.45, metalness: 0.2, bumpMap: bmap, bumpScale: 1 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.6, d), bmat);
    base.position.set(side * (face - 0.1), 1.8, z - d / 2);
    scene.add(base);
    // 처마 / 차양
    if (rand() < 0.55) {
      const aw = new THREE.BoxGeometry(0.9, 0.08, d * rr(0.3, 0.7));
      aw.rotateZ(side * 0.18); aw.translate(side * (face - 0.45), 3.75, z - d * rr(0.3, 0.7));
      addStatic(rand() < 0.5 ? rustMat : darkMetal, aw);
    }
    buildings.push({ side, z0: z, z1: z - d, face, h });
    // 옥상 안테나
    if (rand() < 0.6) {
      const ah = rr(2, 6);
      const ant = new THREE.CylinderGeometry(0.04, 0.06, ah, 6);
      const ax = side * (face + rr(1, 4)), az = z - rr(1, d - 1);
      ant.translate(ax, h + ah / 2, az); addStatic(darkMetal, ant);
      antennaTips.push(new THREE.Vector3(ax, h + ah, az));
    }
    if (rand() < 0.35) { // 물탱크
      const tg = new THREE.CylinderGeometry(1.1, 1.1, 2, 12);
      tg.translate(side * (face + rr(2.5, 6)), h + 1.6, z - d / 2); addStatic(rustMat, tg);
      const leg = new THREE.BoxGeometry(2, 0.6, 2); leg.translate(side * (face + 4), h + 0.3, z - d / 2); addStatic(darkMetal, leg);
    }
    z -= d;
  }
}
const antennaTips = [];
buildSide(-1); buildSide(1);

function wallFace(side, z) {
  for (const b of buildings) if (b.side === side && z <= b.z0 && z >= b.z1) return b.face;
  return 4.2;
}

// ---------------------------------------------------------------- 네온 간판
const signs = [];
const realLights = [];
const glowTex = makeGlowTex();
const P = { pink: 0xff3fa4, cyan: 0x2ef2ff, amber: 0xffae2b, red: 0xff3344, green: 0x33ff8a, violet: 0xa35cff, ice: 0xbfe6ff, warm: 0xfff0d8, yellow: 0xffe14a };

const SIGN_SPECS = [
  // 세로 돌출 간판
  { side: 1, z: 6.0, y: 6.2, w: 0.95, h: 2.4, text: "호프", color: P.amber, style: "neon" },
  { side: -1, z: 1.2, y: 5.4, w: 0.95, h: 2.5, text: "라멘", color: P.pink, style: "neon", light: 11 },
  { side: 1, z: -3.0, y: 4.6, w: 0.95, h: 3.1, text: "노래방", color: P.cyan, style: "neon", light: 12, mode: "flicker" },
  { side: 1, z: -6.5, y: 9.6, w: 1.0, h: 2.6, text: "모텔", color: P.violet, style: "neon" },
  { side: -1, z: -9.0, y: 7.6, w: 1.05, h: 3.1, text: "전당포", color: P.yellow, style: "box" },
  { side: -1, z: -12.5, y: 11.8, w: 1.1, h: 4.0, text: "중고의체", color: P.cyan, style: "neon" },
  { side: 1, z: -14.6, y: 5.0, w: 0.95, h: 2.5, text: "여관", color: P.red, style: "neon", light: 14, mode: "broken" },
  { side: -1, z: -19.0, y: 4.6, w: 0.95, h: 2.4, text: "약국", color: P.green, style: "neon" },
  { side: 1, z: -24.0, y: 8.2, w: 1.0, h: 3.1, text: "수리점", color: P.violet, style: "neon", light: 12 },
  { side: -1, z: -29.0, y: 6.0, w: 0.95, h: 2.4, text: "국밥", color: P.warm, style: "box", ink: "#7a1010" },
  { side: 1, z: -36.0, y: 5.2, w: 0.95, h: 3.1, text: "당구장", color: P.cyan, style: "neon" },
  { side: -1, z: -41.0, y: 9.0, w: 1.0, h: 3.1, text: "만화방", color: P.pink, style: "neon", light: 10 },
  { side: 1, z: -47.0, y: 6.6, w: 0.95, h: 2.4, text: "사주", color: P.red, style: "neon", mode: "flicker" },
  { side: -1, z: -53.0, y: 5.2, w: 0.95, h: 2.4, text: "24시", color: P.ice, style: "neon" },
  { side: 1, z: -55.5, y: 10.5, w: 1.1, h: 3.8, text: "전자상가", color: P.amber, style: "neon" },
  // 벽면 간판
  { side: 1, z: -0.8, y: 2.75, w: 3.0, h: 0.75, text: "심야식당", color: P.warm, style: "box", flat: true, light: 7 },
  { side: -1, z: -6.0, y: 2.7, w: 3.6, h: 0.72, text: "사이보그 의원", color: P.cyan, style: "neon", flat: true, light: 9 },
  { side: 1, z: -11.2, y: 2.45, w: 0.95, h: 0.38, text: "비상구", color: P.green, style: "box", flat: true, ink: "#eafff0" },
  { side: -1, z: 3.2, y: 2.5, w: 1.6, h: 0.5, text: "출입금지", color: P.red, style: "box", flat: true, ink: "#fff0f0" },
  { side: -1, z: -25.0, y: 3.0, w: 3.4, h: 0.75, text: "뒷골목 야시장", color: P.pink, style: "neon", flat: true },
  { side: 1, z: -40.0, y: 2.9, w: 3.0, h: 0.7, text: "의체 수리", color: P.violet, style: "neon", flat: true },
  // 골목을 가로지르는 문 간판
  { gate: true, z: -33.0, y: 10.6, w: 6.4, h: 1.15, text: "청운 야시장", color: P.pink, style: "neon", light: 16 },
];

for (const s of SIGN_SPECS) {
  const tex = signTexture(s);
  const base = s.style === "box" ? 0.85 : 1.55;
  const mat = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color().setScalar(base) });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), mat);
  const center = new THREE.Vector3();
  let glowScale = [s.w * 2.6, s.h * 1.7];
  if (s.gate) {
    face.position.set(0, s.y, s.z + 0.11);
    const hous = new THREE.BoxGeometry(s.w + 0.2, s.h + 0.2, 0.2); hous.translate(0, s.y, s.z); addStatic(darkMetal, hous);
    for (const sx of [-1, 1]) { // 매다는 케이블
      const c = new THREE.CylinderGeometry(0.015, 0.015, 3.2, 4); c.rotateZ(sx * 0.95); c.translate(sx * (s.w / 2 + 0.6), s.y + 1.4, s.z); addStatic(cableMat, c);
    }
    center.set(0, s.y, s.z + 0.4);
    glowScale = [s.w * 1.8, s.h * 3.2];
  } else if (s.flat) {
    const fx = wallFace(s.side, s.z) - (s.y < 3.7 ? 0.24 : 0.02);
    face.position.set(s.side * (fx - 0.07), s.y, s.z);
    face.rotation.y = s.side < 0 ? Math.PI / 2 : -Math.PI / 2;
    const hous = new THREE.BoxGeometry(0.1, s.h + 0.12, s.w + 0.12); hous.translate(s.side * (fx - 0.03), s.y, s.z); addStatic(darkMetal, hous);
    center.set(s.side * (fx - 0.5), s.y, s.z);
    glowScale = [s.w * 1.6, s.h * 2.6];
  } else {
    const fx = wallFace(s.side, s.z);
    const cx = s.side * (fx - 0.22 - s.w / 2);
    face.position.set(cx, s.y, s.z + 0.095);
    const hous = new THREE.BoxGeometry(s.w + 0.08, s.h + 0.08, 0.18); hous.translate(cx, s.y, s.z); addStatic(darkMetal, hous);
    for (const dy of [-s.h * 0.35, s.h * 0.35]) {
      const arm = new THREE.BoxGeometry(0.3, 0.05, 0.05); arm.translate(s.side * (fx - 0.12), s.y + dy, s.z); addStatic(metalMat, arm);
    }
    center.set(cx, s.y, s.z + 0.3);
  }
  scene.add(face);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: s.color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: s.style === "box" ? 0.07 : 0.14 }));
  glow.position.copy(center); glow.scale.set(glowScale[0], glowScale[1], 1);
  scene.add(glow);
  let light = null;
  if (s.light) {
    light = new THREE.PointLight(s.color, s.light, 0, 2);
    light.position.copy(center);
    if (!s.gate) light.position.x -= s.side * 0.5; else light.position.y -= 0.6;
    scene.add(light); realLights.push(light);
  }
  signs.push({ s, mat, glow, light, base, center, seed: signs.length * 7.31 + 1, level: 1 });
}

function signLevel(t, seed, mode) {
  if (mode === "broken") {
    const k = hash1(Math.floor(t * 13) + seed * 31);
    const hum = 0.9 + 0.1 * Math.sin(t * 90 + seed);
    if (k < 0.22) return 0.05;
    if (k < 0.32) return 0.45 * hum;
    return hum;
  }
  if (mode === "flicker") {
    const burst = Math.sin(t * 0.9 + seed * 3) > 0.82;
    const k = hash1(Math.floor(t * 18) + seed * 17);
    return burst && k < 0.55 ? 0.12 : 1.0;
  }
  return 0.97 + 0.03 * Math.sin(t * 60 + seed);
}

// ---------------------------------------------------------------- 골목 소품
// 실외기
for (let i = 0; i < 26; i++) {
  const side = rand() < 0.5 ? -1 : 1;
  const z = rr(-58, 10), y = rr(4.2, 16);
  if (signs.some((g) => g.s.side === side && Math.abs(g.s.z - z) < 1.6 && Math.abs(g.s.y - y) < g.s.h / 2 + 0.9)) continue;
  const f = wallFace(side, z);
  const ac = new THREE.BoxGeometry(0.55, 0.62, 0.9); ac.translate(side * (f - 0.28), y, z); addStatic(metalMat, ac);
  const fan = new THREE.CylinderGeometry(0.22, 0.22, 0.02, 16); fan.rotateZ(Math.PI / 2); fan.translate(side * (f - 0.565), y, z); addStatic(darkMetal, fan);
  const br = new THREE.BoxGeometry(0.6, 0.04, 0.04); br.translate(side * (f - 0.3), y - 0.33, z - 0.35); addStatic(rustMat, br);
}
// 배관
for (let i = 0; i < 12; i++) {
  const side = rand() < 0.5 ? -1 : 1;
  const z = rr(-60, 12), f = wallFace(side, z), h = rr(8, 24), r = rr(0.05, 0.12);
  const p = new THREE.CylinderGeometry(r, r, h, 8); p.translate(side * (f - r - 0.04), h / 2, z); addStatic(rand() < 0.5 ? metalMat : rustMat, p);
}
// 비상계단 (오른쪽 건물)
for (const fz of [-9.5, -44]) {
  const side = 1, f = wallFace(side, fz);
  for (const ly of [4.6, 8.0, 11.4, 14.8]) {
    const plat = new THREE.BoxGeometry(1.2, 0.06, 3.0); plat.translate(side * (f - 0.6), ly, fz); addStatic(darkMetal, plat);
    const rail = new THREE.BoxGeometry(0.04, 0.04, 3.0); rail.translate(side * (f - 1.18), ly + 0.95, fz); addStatic(darkMetal, rail);
    for (let k = 0; k <= 6; k++) { const post = new THREE.BoxGeometry(0.03, 0.95, 0.03); post.translate(side * (f - 1.18), ly + 0.47, fz - 1.5 + k * 0.5); addStatic(darkMetal, post); }
    const stair = new THREE.BoxGeometry(0.7, 0.05, 3.9); stair.rotateX(-0.95); stair.translate(side * (f - 0.4), ly + 1.7, fz + 0.1); if (ly < 14) addStatic(darkMetal, stair);
  }
}
// 전선 (골목을 가로지르는 처진 케이블)
const festoonPts = [];
{
  const geoms = [];
  for (let i = 0; i < 16; i++) {
    const z = rr(-60, 12), y = rr(6.5, 19), sag = rr(0.4, 1.6), dz = rr(-2, 2);
    const a = new THREE.Vector3(-wallFace(-1, z), y, z), b = new THREE.Vector3(wallFace(1, z + dz), y + rr(-1.5, 1.5), z + dz);
    const mid = a.clone().lerp(b, 0.5); mid.y -= sag;
    const curve = new THREE.QuadraticBezierCurve3(a, mid.clone().setY(mid.y - sag), b);
    geoms.push(new THREE.TubeGeometry(curve, 24, rr(0.012, 0.03), 4, false));
    if (i % 5 === 1) for (let k = 1; k < 18; k++) festoonPts.push(curve.getPoint(k / 18));
  }
  scene.add(new THREE.Mesh(mergeGeometries(geoms), cableMat));
}
{ // 전구 줄
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), festoonPts.length);
  const m4 = new THREE.Matrix4(), col = new THREE.Color();
  festoonPts.forEach((p, i) => {
    m4.makeTranslation(p.x, p.y - 0.08, p.z); bulbs.setMatrixAt(i, m4);
    col.set(pick([0xffc070, 0xff70b0, 0x80e0ff, 0xffd090])).multiplyScalar(i % 3 === 0 ? 0.4 : 4); bulbs.setColorAt(i, col);
  });
  scene.add(bulbs);
}
// 바닥 소품
function propBox(w, h, d, x, y, z, mat, ry = 0) { const g = new THREE.BoxGeometry(w, h, d); g.rotateY(ry); g.translate(x, y, z); addStatic(mat, g); }
const dumpMat = new THREE.MeshStandardMaterial({ color: 0x1f3a32, metalness: 0.4, roughness: 0.5 });
propBox(1.1, 1.25, 2.0, -wallFace(-1, -8) + 0.75, 0.68, -8.2, dumpMat);
propBox(1.2, 0.08, 2.1, -wallFace(-1, -8) + 0.75, 1.34, -8.2, darkMetal, 0.0);
propBox(1.0, 1.1, 1.8, wallFace(1, -27) - 0.7, 0.6, -27.5, dumpMat, 0.05);
const bagMat = new THREE.MeshStandardMaterial({ color: 0x0b0b0e, metalness: 0.1, roughness: 0.25 });
for (const [bx, bz, n] of [[3.2, -4.6, 5], [-3.3, -21.5, 6], [3.1, -31, 4], [-3.4, 4.5, 3]]) {
  for (let k = 0; k < n; k++) {
    const g = new THREE.SphereGeometry(rr(0.28, 0.42), 10, 8); g.scale(1, rr(0.65, 0.85), rr(0.9, 1.2));
    g.translate(bx + rr(-0.35, 0.35) * Math.sign(-bx), rr(0.22, 0.3) + (k > 3 ? 0.35 : 0), bz + rr(-0.8, 0.8)); addStatic(bagMat, g);
  }
}
const crateMat = new THREE.MeshStandardMaterial({ color: 0x2a2418, roughness: 0.8 });
for (const [cx, cz] of [[-3.3, -14.5], [-3.25, -15.3], [3.3, -19.8], [-3.35, -36.5]]) {
  for (let k = 0; k < 2 + Math.floor(rand() * 2); k++) propBox(0.6, 0.45, 0.6, cx, 0.23 + k * 0.46, cz, k % 2 ? crateMat : rustMat, rr(-0.3, 0.3));
}
// 하수구 덮개 (김이 나오는 곳)
const VENT = new THREE.Vector3(-1.6, 0, -11.5);
propBox(0.9, 0.03, 0.6, VENT.x, 0.015, VENT.z, darkMetal);

// 정적 지오메트리 병합
for (const [mat, list] of staticGeoms) scene.add(new THREE.Mesh(mergeGeometries(list), mat));

// 옥상 항공 경고등
const beaconMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff2020).multiplyScalar(6) });
{
  const g = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 8, 6), beaconMat, antennaTips.length);
  antennaTips.forEach((p, i) => g.setMatrixAt(i, new THREE.Matrix4().makeTranslation(p.x, p.y, p.z)));
  scene.add(g);
}

// ---------------------------------------------------------------- 고독한 인물 (투명 우산)
const figure = new THREE.Group();
{
  const coat = new THREE.MeshStandardMaterial({ color: 0x101014, roughness: 0.4, metalness: 0.1 });
  const skin = new THREE.MeshStandardMaterial({ color: 0x2a201c, roughness: 0.6 });
  const legGeo = new THREE.CylinderGeometry(0.07, 0.06, 0.62, 8);
  for (const lx of [-0.09, 0.09]) { const l = new THREE.Mesh(legGeo, coat); l.position.set(lx, 0.31, 0); figure.add(l); }
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.31, 1.05, 14), coat); body.position.y = 1.05; figure.add(body);
  const sh = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), coat); sh.scale.set(1.15, 0.55, 0.85); sh.position.y = 1.56; figure.add(sh);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.12, 8), skin); neck.position.y = 1.66; figure.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 10), skin); head.position.y = 1.79; figure.add(head);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.16, 12, 1, true), coat); collar.position.y = 1.64; figure.add(collar);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.55, 8), coat); arm.position.set(0.17, 1.4, -0.08); arm.rotation.x = -0.5; arm.rotation.z = 0.15; figure.add(arm);
  const umb = new THREE.Group();
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.66, 0.3, 16, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xbfd0e0, transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.0, side: THREE.DoubleSide, depthWrite: false }));
  canopy.position.y = 0.15; umb.add(canopy);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.008, 6, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x2ef2ff).multiplyScalar(1.6) }));
  rim.rotation.x = Math.PI / 2; umb.add(rim);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.9, 6), metalMat); shaft.position.y = -0.3; umb.add(shaft);
  umb.position.set(0.12, 2.12, -0.05); umb.rotation.z = -0.08;
  figure.add(umb);
  figure.userData.umb = umb;
}
figure.position.set(1.15, 0, -16.2);
figure.rotation.y = 0.15; // 카메라를 등지고 골목 끝을 바라본다
scene.add(figure);

// ---------------------------------------------------------------- 젖은 바닥 (평면 반사 + 웅덩이 + 빗방울 파문)
const NL = 28;
const groundLP = Array.from({ length: NL }, () => new THREE.Vector3(0, -50, 0));
const groundLC = Array.from({ length: NL }, () => new THREE.Vector3(0, 0, 0));
const GroundShader = {
  name: "WetGround",
  uniforms: {
    color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
    uTime: { value: 0 },
    uLP: { value: groundLP }, uLC: { value: groundLC },
    uSpotP: { value: new THREE.Vector3(0, 0, -30) }, uSpotC: { value: new THREE.Vector3() }, uSpotR: { value: 3 },
    uFogColor: { value: FOG_COLOR }, uFogDensity: { value: FOG_DENSITY },
  },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 vUv; varying vec3 vW; varying float vD;
    void main(){
      vUv = textureMatrix * vec4(position,1.0);
      vec4 wp = modelMatrix * vec4(position,1.0);
      vW = wp.xyz;
      vec4 mv = viewMatrix * wp; vD = -mv.z;
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */ `
    #define NL ${NL}
    uniform vec3 color; uniform sampler2D tDiffuse; uniform float uTime;
    uniform vec3 uLP[NL]; uniform vec3 uLC[NL];
    uniform vec3 uSpotP; uniform vec3 uSpotC; uniform float uSpotR;
    varying vec4 vUv; varying vec3 vW; varying float vD;
    ${FOG_GLSL}
    ${NOISE_GLSL}
    vec2 ripples(vec2 p, float t){
      vec2 acc = vec2(0.0);
      vec2 cell = floor(p);
      for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){
        vec2 c = cell + vec2(float(i), float(j));
        float h = hash(c);
        float ph = t*(0.8 + h*0.7) + h*13.0;
        float life = fract(ph), cyc = floor(ph);
        vec2 ctr = c + vec2(hash(c + cyc*1.7), hash(c + cyc*3.1 + 5.0));
        vec2 d = p - ctr; float r = length(d);
        float w = r - life*0.85;
        float ring = sin(w*30.0) * exp(-w*w*110.0) * (1.0-life)*(1.0-life);
        acc += d/(r+1e-3) * ring;
      }
      return acc;
    }
    void main(){
      vec2 xz = vW.xz;
      float n1 = fbm(xz*0.33 + vec2(3.1,1.7));
      float gutter = smoothstep(1.3, 0.0, abs(vW.x + 0.2 + sin(vW.z*0.21)*0.5));
      float puddle = smoothstep(0.50, 0.57, n1 + gutter*0.1);
      float grain = noise(xz*38.0)*0.5 + noise(xz*7.0)*0.5;
      vec2 rp = ripples(xz*2.3, uTime) + ripples(xz*3.7 + 11.0, uTime*1.13)*0.6;
      vec3 V = normalize(cameraPosition - vW);
      float fres = 0.04 + 0.96*pow(1.0 - clamp(V.y,0.0,1.0), 5.0);
      float rough = mix(1.0, 0.1, puddle);
      vec2 wob = (vec2(noise(xz*6.0), noise(xz*6.0 + 9.0)) - 0.5) * 0.022 * rough + rp * mix(0.004, 0.012, puddle);
      vec3 refl = vec3(0.0); float tot = 0.0;
      for(int k=0;k<7;k++){
        float fk = float(k)/6.0 - 0.5;
        vec4 uv = vUv;
        uv.xy += (wob + vec2(0.0, fk*0.085*rough)) * uv.w;
        float wk = 1.0 - abs(fk)*1.2;
        refl += texture2DProj(tDiffuse, uv).rgb * wk; tot += wk;
      }
      refl /= tot;
      float reflAmt = mix(0.32, 0.92, puddle) * mix(0.55, 1.0, fres);
      vec3 albedo = vec3(0.05,0.05,0.056) * (0.5 + 0.9*grain) * mix(1.0, 0.3, puddle);
      // 맨홀/배수 라인 같은 디테일: 콘크리트 줄눈
      float seam = smoothstep(0.03, 0.0, abs(fract(vW.z*0.25)-0.5)) * (1.0-puddle);
      albedo *= 1.0 - seam*0.5;
      vec3 diff = vec3(0.03,0.032,0.05);
      for(int i=0;i<NL;i++){
        vec3 L = uLP[i] - vW; float d2 = dot(L,L);
        diff += uLC[i] * (L.y*inversesqrt(d2)) / (d2 + 1.0);
      }
      float sd = length(vW.xz - uSpotP.xz);
      vec3 spot = uSpotC * smoothstep(uSpotR, uSpotR*0.35, sd);
      diff += spot;
      vec3 col = albedo*diff + refl*reflAmt + spot*0.02*puddle;
      gl_FragColor = vec4(applyFog(col, vD), 1.0);
    }`,
};
const GROUND_SCALE = 0.5;
const ground = new Reflector(new THREE.PlaneGeometry(9.4, 84), {
  shader: GroundShader,
  textureWidth: W * PR * GROUND_SCALE, textureHeight: H * PR * GROUND_SCALE,
  clipBias: 0.003, multisample: 0,
});
ground.rotation.x = -Math.PI / 2;
ground.position.set(0, 0, -26);
scene.add(ground);
const gU = ground.material.uniforms;
// 골목 밖 큰길 바닥
{
  const street = new THREE.Mesh(new THREE.PlaneGeometry(400, 160), new THREE.MeshStandardMaterial({ color: 0x0a0a0d, roughness: 0.15, metalness: 0.5 }));
  street.rotation.x = -Math.PI / 2; street.position.set(0, -0.02, -140); scene.add(street);
}

// ---------------------------------------------------------------- 먼 도시 (골목 끝)
{
  const tEm = [makeTowerEmissive(5), makeTowerEmissive(9), makeTowerEmissive(13)];
  const towerTips = [];
  const placed = [[2, -84, 16, 120, 14]]; // 광고판이 붙은 타워
  while (placed.length < 46) {
    const x = rr(-90, 90), z = rr(-80, -230);
    if (Math.abs(x) < 16 && z > -110) continue; // 광고판 시야 확보
    placed.push([x, z, rr(10, 26), rr(40, 170), rr(10, 22)]);
  }
  for (const [x, z, w, h, d] of placed) {
    const em = pick(tEm).clone(); em.repeat.set(w / 14, h / 28);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: 0x0c0d12, roughness: 0.4, metalness: 0.6, emissiveMap: em, emissive: 0xffffff, emissiveIntensity: 1.0 }));
    m.position.set(x, h / 2, z); scene.add(m);
    towerTips.push(new THREE.Vector3(x, h + 0.5, z));
  }
  const g = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 8, 6), beaconMat, towerTips.length);
  towerTips.forEach((p, i) => g.setMatrixAt(i, new THREE.Matrix4().makeTranslation(p.x, p.y, p.z)));
  scene.add(g);
}
// 홀로그램 광고판
const billboardU = { uTime: { value: 0 }, uMap: { value: null }, ...fogUniforms };
{
  const [c, g] = mkCanvas(512, 900);
  g.fillStyle = "#000"; g.fillRect(0, 0, 512, 900);
  g.textAlign = "center"; g.textBaseline = "middle";
  g.shadowColor = "#fff"; g.shadowBlur = 20; g.fillStyle = "#fff";
  g.font = `150px ${FONT_SIGN}`;
  ["오", "리", "온"].forEach((ch, i) => g.fillText(ch, 256, 170 + i * 165));
  g.shadowBlur = 8; g.font = FONT_BOLD.replace("{S}", "46");
  g.fillText("생명공학", 256, 690);
  g.font = FONT_BOLD.replace("{S}", "34"); g.globalAlpha = 0.8;
  g.fillText("새 삶을 드립니다", 256, 770);
  g.globalAlpha = 1; g.lineWidth = 6; g.strokeStyle = "#fff"; g.strokeRect(24, 24, 464, 852);
  billboardU.uMap.value = new THREE.CanvasTexture(c);
  const bb = new THREE.Mesh(new THREE.PlaneGeometry(9, 15.8), new THREE.ShaderMaterial({
    uniforms: billboardU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `varying vec2 vUv; varying float vD; void main(){ vUv = uv; vec4 mv = modelViewMatrix*vec4(position,1.0); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap; uniform float uTime; varying vec2 vUv; varying float vD;
      ${FOG_GLSL}
      float h1(float n){ return fract(sin(n*91.7)*43758.5453); }
      void main(){
        vec2 uv = vUv;
        float gl = step(0.93, h1(floor(uTime*8.0))) * (h1(floor(uv.y*30.0) + floor(uTime*20.0)) - 0.5) * 0.08;
        uv.x += gl;
        float m = texture2D(uMap, uv).r;
        vec3 a = vec3(1.0,0.25,0.75), b = vec3(0.2,0.85,1.0);
        vec3 col = mix(a, b, 0.5 + 0.5*sin(uTime*0.55 + uv.y*2.5));
        float scan = 0.7 + 0.3*sin(uv.y*520.0 - uTime*12.0);
        float bg = 0.07 + 0.05*sin(uv.y*40.0 + uTime*2.0);
        vec3 c = col * (m*3.5 + bg) * scan;
        c *= 0.85 + 0.15*step(0.1, h1(floor(uTime*24.0)));
        gl_FragColor = vec4(c * fogKeep(vD) * 1.6, 1.0);
      }`,
  }));
  bb.position.set(1.2, 28, -76.8);
  scene.add(bb);
}
// 골목 끝 큰길의 빛 번짐
const streetGlowMat = new THREE.MeshBasicMaterial({ map: glowTex, color: new THREE.Color(0xff6a3a).multiplyScalar(0.55), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
{
  const p = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), streetGlowMat); p.position.set(0, 2, -66); scene.add(p);
}
const passers = [0xfff2dd, 0xff3030, 0xfff2dd].map((c) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(c).multiplyScalar(2.5), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
  s.scale.set(5, 1.6, 1); scene.add(s); return s;
});

// ---------------------------------------------------------------- 비행 차량
function beamMaterial(color, strength) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uStrength: { value: strength }, ...fogUniforms },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `varying float vL; varying vec3 vN; varying vec3 vV; varying float vD;
      void main(){ vL = uv.y; vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: /* glsl */ `uniform vec3 uColor; uniform float uStrength; varying float vL; varying vec3 vN; varying vec3 vV; varying float vD;
      ${FOG_GLSL}
      void main(){ float e = pow(abs(dot(normalize(vN), normalize(vV))), 1.6); float a = e * pow(vL, 1.8) * uStrength;
        gl_FragColor = vec4(uColor * a * fogKeep(vD*0.7), 1.0); }`,
  });
}
function makeCraft({ accent, patrol = false }) {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: patrol ? 0x202228 : 0x2a2c33, metalness: 0.85, roughness: 0.3 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x0a1018, metalness: 0.9, roughness: 0.08, emissive: accent, emissiveIntensity: 0.12 });
  const W_ = patrol ? 2.3 : 1.6, L_ = patrol ? 1.2 : 1.0;
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 2.6, 6, 16), bodyMat);
  body.rotation.x = Math.PI / 2; body.scale.set(W_, L_, patrol ? 0.7 : 0.55); g.add(body);
  const can = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 10), glass);
  can.scale.set(W_ * 0.62, 0.42, 1.5); can.position.set(0, 0.2, -0.55); g.add(can);
  const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(accent).multiplyScalar(5) });
  for (const sx of [-1, 1]) {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 1.5, 14), bodyMat);
    pod.rotation.x = Math.PI / 2; pod.position.set(sx * (W_ * 0.5 + 0.3), -0.05, 0.7); g.add(pod);
    const ring = new THREE.Mesh(new THREE.CircleGeometry(0.27, 16), ringMat);
    ring.position.set(sx * (W_ * 0.5 + 0.3), -0.05, 1.46); g.add(ring);
  }
  const under = new THREE.Mesh(new THREE.BoxGeometry(W_ * 0.5, 0.03, 2.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(accent).multiplyScalar(0.9) })); under.position.y = -0.3; g.add(under);
  const tail = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff1a2a).multiplyScalar(8) });
  for (const sx of [-1, 1]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.07, 0.04), tail); t.position.set(sx * 0.5, 0.05, 1.85 * L_); g.add(t); }
  const head = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xeaf4ff).multiplyScalar(10) });
  for (const sx of [-1, 1]) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.04), head); h.position.set(sx * 0.42, -0.06, -1.85 * L_); g.add(h); }
  const navR = new THREE.MeshBasicMaterial({ color: new THREE.Color(patrol ? 0xff2020 : 0xff2020).multiplyScalar(8) });
  const navB = new THREE.MeshBasicMaterial({ color: new THREE.Color(patrol ? 0x2050ff : 0x20ff60).multiplyScalar(8) });
  const nr = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), navR); nr.position.set(-(W_ * 0.5 + 0.3), 0.25, 0.2); g.add(nr);
  const nb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), navB); nb.position.set(W_ * 0.5 + 0.3, 0.25, 0.2); g.add(nb);
  if (patrol) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.15), navR); bar.position.set(-0.5, 0.42, 0.4); g.add(bar);
    const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.15), navB); bar2.position.set(0.5, 0.42, 0.4); g.add(bar2);
  }
  // 헤드라이트 빛줄기
  const bg = new THREE.ConeGeometry(2.6, 20, 24, 1, true); bg.translate(0, -10, 0); bg.rotateX(Math.PI / 2);
  const beam = new THREE.Mesh(bg, beamMaterial(0xcfe4ff, patrol ? 0.0 : 0.07));
  beam.position.set(0, -0.06, -1.9 * L_); beam.rotation.x = -0.14; g.add(beam);
  return { group: g, navR, navB, navRBase: navR.color.clone(), navBBase: navB.color.clone() };
}

const carA = makeCraft({ accent: 0x2ef2ff });
const carB = makeCraft({ accent: 0xff3fa4 });
const carC = makeCraft({ accent: 0xffae2b });
const patrol = makeCraft({ accent: 0x4060ff, patrol: true });
patrol.group.scale.setScalar(1.25);
for (const c of [carA, carB, carC, patrol]) scene.add(c.group);
const carALight = new THREE.PointLight(0x7fe8ff, 0, 0, 2); scene.add(carALight); realLights.push(carALight);
const patrolStrobe = new THREE.PointLight(0xff2a2a, 0, 0, 2); scene.add(patrolStrobe);
const search = new THREE.SpotLight(0xe8f0ff, 0, 0, 0.2, 0.55, 2);
scene.add(search); scene.add(search.target);
const searchBeam = new THREE.Mesh((() => { const g = new THREE.ConeGeometry(1, 1, 32, 1, true); g.translate(0, -0.5, 0); return g; })(), beamMaterial(0xdde8ff, 0.5));
searchBeam.frustumCulled = false;
scene.add(searchBeam);

const HIDE = new THREE.Vector3(0, -200, 0);
function placeCraft(c, pos, yaw, bank = 0, pitch = 0) {
  c.group.position.copy(pos);
  c.group.rotation.set(pitch, yaw, bank, "YXZ");
}
function blink(c, t, rate = 1.3, off = 0) {
  const on = (t * rate + off) % 1 < 0.15;
  c.navR.color.copy(c.navRBase).multiplyScalar(on ? 1 : 0.08);
  c.navB.color.copy(c.navBBase).multiplyScalar(((t * rate + off + 0.5) % 1) < 0.15 ? 1 : 0.08);
}
const _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _off = new THREE.Vector3(), _dir = new THREE.Vector3(), _vel = new THREE.Vector3(), _down = new THREE.Vector3(0, -1, 0), _q = new THREE.Quaternion();
const PATROL_KEYS = [
  [9.0, [-40, 60, -110]], [13.0, [0.6, 23.5, -32]], [16.0, [0.2, 23.0, -31]], [18.0, [1.2, 24.5, -33]], [20.0, [30, 46, -62]],
];
function patrolPos(t, out) {
  if (t <= PATROL_KEYS[0][0]) return out.copy(HIDE);
  for (let i = 0; i < PATROL_KEYS.length - 1; i++) {
    const [t0, a] = PATROL_KEYS[i], [t1, b] = PATROL_KEYS[i + 1];
    if (t <= t1) {
      const u = (t - t0) / (t1 - t0);
      const e = i === 0 ? 1 - Math.pow(1 - u, 2.4) : i === PATROL_KEYS.length - 2 ? u * u : u * u * (3 - 2 * u);
      return out.set(lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e));
    }
  }
  return out.set(...PATROL_KEYS[PATROL_KEYS.length - 1][1]);
}

function updateVehicles(t) {
  // A: 카메라 머리 위로 골목을 따라 지나가는 차량
  if (t > 3.6 && t < 13) {
    const s = t - 3.6;
    _v.set(0.6 + Math.sin(s * 0.6) * 0.5, 13.0 - s * 0.25, 30 - s * 19.5);
    placeCraft(carA, _v, 0, Math.sin(s * 0.6 + 1) * 0.08, -0.05);
    carALight.position.set(_v.x, _v.y - 1.2, _v.z);
    carALight.intensity = 90;
  } else { placeCraft(carA, HIDE, 0); carALight.position.copy(HIDE); carALight.intensity = 0; }
  blink(carA, t, 1.4);
  // B, C: 높은 곳에서 골목 위를 가로지르는 차량
  if (t < 7) { _v.set(-80 + t * 24, 34, -40); placeCraft(carB, _v, -Math.PI / 2, 0.06); } else placeCraft(carB, HIDE, 0);
  blink(carB, t, 1.1, 0.3);
  if (t > 11.5) { _v.set(80 - (t - 11.5) * 22, 40, -52); placeCraft(carC, _v, Math.PI / 2, -0.05); } else placeCraft(carC, HIDE, 0);
  blink(carC, t, 1.2, 0.6);
  // 순찰기 + 탐조등
  patrolPos(t, _v);
  patrolPos(Math.min(t + 0.1, 20), _v2);
  const vel = _vel.copy(_v2).sub(_v);
  const yaw = vel.lengthSq() > 1e-4 ? Math.atan2(-vel.x, -vel.z) : 0;
  const hover = t > 12 && t < 18.5 ? 1 : 0;
  const yawHover = lerp(yaw, 0.15, smooth(12, 13.5, t) * (1 - smooth(17.5, 18.8, t)));
  _v.y += Math.sin(t * 1.6) * 0.15 * hover;
  placeCraft(patrol, _v, t > 9 ? yawHover : 0, Math.sin(t * 1.1) * 0.04, 0.05);
  const strobeOn = (t * 2.2) % 1 < 0.12 || ((t * 2.2) % 1 > 0.25 && (t * 2.2) % 1 < 0.33);
  patrol.navR.color.copy(patrol.navRBase).multiplyScalar(strobeOn ? 1 : 0.05);
  patrol.navB.color.copy(patrol.navBBase).multiplyScalar(((t * 2.2 + 0.5) % 1) < 0.12 ? 1 : 0.05);
  patrolStrobe.position.set(_v.x, _v.y + 1, _v.z);
  patrolStrobe.intensity = t > 9 ? (strobeOn ? 140 : 0) : 0;
  patrolStrobe.color.set(strobeOn ? 0xff2a2a : 0x2a4aff);

  // 탐조등: 골목 바닥을 훑다가 인물 쪽으로
  const on = smooth(12.6, 13.6, t) * (1 - smooth(18.0, 18.9, t));
  const sweep = smooth(13.5, 18.0, t);
  const tz = lerp(-36, -16.6, sweep) + Math.sin(t * 1.7) * 1.4 * (1 - sweep * 0.7);
  const tx = Math.sin(t * 1.3) * 1.8 * (1 - sweep) + 1.15 * sweep;
  const origin = _v3.copy(_v).add(_off.set(0, -0.9, -1.2));
  search.position.copy(origin);
  search.target.position.set(tx, 0, tz);
  search.intensity = on * 2600;
  const dir = _dir.copy(search.target.position).sub(origin);
  const len = dir.length();
  searchBeam.position.copy(origin);
  _q.setFromUnitVectors(_down, dir.normalize());
  searchBeam.quaternion.copy(_q);
  const rad = Math.tan(0.2) * len * 0.85;
  searchBeam.scale.set(rad, len, rad);
  searchBeam.material.uniforms.uStrength.value = on * 0.38;
  searchBeam.visible = on > 0.001;
  gU.uSpotP.value.set(tx, 0, tz);
  gU.uSpotC.value.set(1.0, 1.05, 1.15).multiplyScalar(on * 2.2);
  gU.uSpotR.value = rad * 0.9;
  return { origin, target: search.target.position, rad, on };
}

// ---------------------------------------------------------------- 비
const rainU = {
  uTime: { value: 0 }, uCam: { value: new THREE.Vector3() },
  uBeamA: { value: new THREE.Vector3() }, uBeamB: { value: new THREE.Vector3() }, uBeamR: { value: 1 }, uBeamOn: { value: 0 },
  uCarP: { value: new THREE.Vector3() }, uCarOn: { value: 0 },
};
{
  const N = 14000;
  const seeds = new Float32Array(N * 2 * 4), ends = new Float32Array(N * 2), pos = new Float32Array(N * 2 * 3);
  for (let i = 0; i < N; i++) {
    const s = [Math.random(), Math.random(), Math.random(), Math.random()];
    for (let e = 0; e < 2; e++) { seeds.set(s, (i * 2 + e) * 4); ends[i * 2 + e] = e; }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
  g.setAttribute("aEnd", new THREE.BufferAttribute(ends, 1));
  const rain = new THREE.LineSegments(g, new THREE.ShaderMaterial({
    uniforms: rainU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec4 aSeed; attribute float aEnd;
      uniform float uTime; uniform vec3 uCam;
      uniform vec3 uBeamA, uBeamB; uniform float uBeamR, uBeamOn;
      uniform vec3 uCarP; uniform float uCarOn;
      varying float vA; varying vec3 vC;
      void main(){
        float speed = 17.0 + aSeed.w*8.0;
        float HH = 34.0;
        float y = mod(aSeed.y*HH - uTime*speed, HH) - 1.0;
        float z0 = aSeed.z*62.0;
        float z = uCam.z + 6.0 - mod(uCam.z + 6.0 - z0, 62.0);
        float x = (aSeed.x - 0.5) * 9.4;
        float len = 0.38 + aSeed.w*0.4;
        vec3 p = vec3(x, y, z) + aEnd*vec3(0.05, -len, 0.02);
        vec4 mv = viewMatrix * vec4(p,1.0);
        gl_Position = projectionMatrix * mv;
        float d = -mv.z;
        float a = (0.09 + 0.14*aSeed.w) * exp(-d*0.03) * (1.0 - aEnd*0.8) * smoothstep(0.3, 1.2, d);
        vec3 c = mix(vec3(0.75,0.55,0.9), vec3(0.5,0.8,1.0), smoothstep(-3.0, 3.0, x)) * 0.8;
        // 탐조등 빛기둥 안의 빗줄기
        vec3 ab = uBeamB - uBeamA; float h = clamp(dot(p - uBeamA, ab)/dot(ab,ab), 0.0, 1.0);
        float r = length(p - (uBeamA + ab*h));
        float inBeam = smoothstep(uBeamR*h + 0.2, uBeamR*h*0.4, r) * uBeamOn;
        c += vec3(2.2,2.3,2.6) * inBeam; a += inBeam*0.35;
        // 지나가는 차량 조명
        float dc = length(p - uCarP);
        c += vec3(0.8,1.6,2.0) * uCarOn * smoothstep(9.0, 1.5, dc);
        vA = a; vC = c;
      }`,
    fragmentShader: /* glsl */ `varying float vA; varying vec3 vC; void main(){ gl_FragColor = vec4(vC, vA); }`,
  }));
  rain.frustumCulled = false;
  scene.add(rain);
}
// 바닥 물튀김
const splashU = { uTime: { value: 0 }, uCamZ: { value: 0 }, uScale: { value: 500 } };
{
  const N = 700;
  const seeds = new Float32Array(N * 3), pos = new Float32Array(N * 3);
  for (let i = 0; i < N * 3; i++) seeds[i] = Math.random();
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 3));
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: splashU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec3 aSeed; uniform float uTime, uCamZ, uScale; varying float vA;
      void main(){
        float ph = uTime*(1.6 + aSeed.z) + aSeed.x*10.0;
        float cyc = floor(ph), life = fract(ph);
        float h1 = fract(sin(cyc*12.9898 + aSeed.y*78.233)*43758.5453);
        float h2 = fract(sin(cyc*39.346 + aSeed.x*11.135)*24634.6345);
        vec3 p = vec3((h1-0.5)*8.4, 0.02, uCamZ + 1.0 - h2*36.0);
        vec4 mv = viewMatrix * vec4(p,1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (0.03 + life*0.16) * uScale / max(-mv.z, 0.5);
        vA = (1.0-life)*(1.0-life) * exp(-(-mv.z)*0.05);
      }`,
    fragmentShader: /* glsl */ `varying float vA;
      void main(){ vec2 c = gl_PointCoord - 0.5; c.y *= 4.0; float d = length(c);
        float ring = smoothstep(0.5,0.42,d) * smoothstep(0.28,0.4,d);
        if (ring < 0.01) discard;
        gl_FragColor = vec4(vec3(0.7,0.75,0.95), ring*vA*0.3); }`,
  }));
  pts.frustumCulled = false;
  scene.add(pts);
}
// 하수구 김
const smokeTex = makeSmokeTex();
const steam = [];
for (let i = 0; i < 26; i++) {
  const m = new THREE.SpriteMaterial({ map: smokeTex, color: 0x9a8ab8, transparent: true, depthWrite: false, opacity: 0 });
  const s = new THREE.Sprite(m); scene.add(s);
  steam.push({ s, m, off: i / 26, rot: rr(0, 6.28), sx: rr(-0.3, 0.3) });
}
function updateSteam(t) {
  for (const p of steam) {
    const life = (t * 0.16 + p.off) % 1;
    p.s.position.set(VENT.x + p.sx + life * 1.4 + Math.sin(t * 0.7 + p.rot) * 0.2, 0.1 + life * 5.0, VENT.z + Math.sin(p.rot + life * 3) * 0.4);
    const sc = 0.8 + life * 3.2; p.s.scale.set(sc, sc, 1);
    p.m.rotation = p.rot + life * 0.8;
    p.m.opacity = Math.sin(life * Math.PI) * 0.13;
  }
}

// ---------------------------------------------------------------- 배경 비행 차량 흐름 (먼 하늘)
const trafficU = { uTime: { value: 0 }, uScale: { value: 500 }, ...fogUniforms };
{
  const N = 420;
  const a = new Float32Array(N * 4), pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const lane = Math.floor(Math.random() * 7);
    a[i * 4] = Math.random() * 400 - 200;                // x0
    a[i * 4 + 1] = 32 + lane * 9 + Math.random() * 1.5;  // y
    a[i * 4 + 2] = -95 - lane * 18 - Math.random() * 4;  // z
    a[i * 4 + 3] = lane % 2 ? 1 : -1;                    // 방향
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("aL", new THREE.BufferAttribute(a, 4));
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: trafficU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `attribute vec4 aL; uniform float uTime, uScale; varying vec3 vC; varying float vD;
      void main(){
        float x = mod(aL.x + aL.w*uTime*(14.0 + fract(aL.x)*6.0) + 200.0, 400.0) - 200.0;
        vec4 mv = viewMatrix * vec4(x, aL.y, aL.z, 1.0);
        gl_Position = projectionMatrix * mv; vD = -mv.z;
        gl_PointSize = 0.9 * uScale / vD;
        vC = aL.w > 0.0 ? vec3(3.0,2.8,2.4) : vec3(3.0,0.35,0.3);
      }`,
    fragmentShader: /* glsl */ `varying vec3 vC; varying float vD; ${FOG_GLSL}
      void main(){ float d = length(gl_PointCoord-0.5); float a = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(vC * a * fogKeep(vD) * 1.8, 1.0); }`,
  }));
  pts.frustumCulled = false;
  scene.add(pts);
}

// ---------------------------------------------------------------- 카메라 연출
// [시간, 위치, 시선]
const CAM_KEYS = [
  [0.0, [-0.75, 1.15, 9.6], [0.0, 2.5, -20]],
  [3.0, [-0.6, 1.2, 7.9], [0.1, 3.2, -20]],
  [5.0, [-0.4, 1.3, 6.4], [0.2, 7.5, -12]],
  [7.0, [-0.2, 1.4, 5.0], [0.3, 9.5, -18]],
  [9.5, [0.0, 1.5, 3.4], [0.35, 6.0, -30]],
  [12.5, [0.25, 1.6, 1.2], [0.4, 11.5, -30]],
  [15.5, [0.45, 1.68, -0.9], [0.8, 4.6, -24]],
  [20.0, [0.65, 1.75, -3.8], [1.05, 2.2, -18]],
];
const _p = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
function catmull(keys, idx, t, out) {
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(keys.length - 1, i + 2)];
  const u = clamp01((t - k1[0]) / (k2[0] - k1[0]));
  _p[0].fromArray(k0[idx]); _p[1].fromArray(k1[idx]); _p[2].fromArray(k2[idx]); _p[3].fromArray(k3[idx]);
  const u2 = u * u, u3 = u2 * u;
  for (const c of ["x", "y", "z"]) {
    const p0 = _p[0][c], p1 = _p[1][c], p2 = _p[2][c], p3 = _p[3][c];
    out[c] = 0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 + (-p0 + 3 * p1 - 3 * p2 + p3) * u3);
  }
  return out;
}
const camTarget = new THREE.Vector3();
function updateCamera(t) {
  catmull(CAM_KEYS, 1, t, camera.position);
  catmull(CAM_KEYS, 2, t, camTarget);
  // 핸드헬드 느낌의 미세한 흔들림
  camera.position.x += Math.sin(t * 1.1) * 0.012 + Math.sin(t * 2.7 + 1.0) * 0.005;
  camera.position.y += Math.sin(t * 1.5 + 2.0) * 0.01 + Math.sin(t * 3.3) * 0.004;
  camTarget.x += Math.sin(t * 0.8 + 0.5) * 0.06;
  camTarget.y += Math.sin(t * 1.2 + 1.3) * 0.05;
  camera.lookAt(camTarget);
  camera.rotateZ(Math.sin(t * 0.45) * 0.008);
}

// ---------------------------------------------------------------- 후처리
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W * PR, H * PR, { type: THREE.HalfFloatType, samples: 4 }));
composer.setPixelRatio(PR);
composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.7, 0.55, 0.82);
composer.addPass(bloom);
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uFade: { value: 1 }, uRes: { value: new THREE.Vector2(W * PR, H * PR) } },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uTime, uFade; uniform vec2 uRes; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
    void main(){
      vec2 c = vUv - 0.5;
      float r2 = dot(c,c);
      vec2 off = c * r2 * 0.018;
      vec3 col;
      col.r = texture2D(tDiffuse, vUv + off).r;
      col.g = texture2D(tDiffuse, vUv).g;
      col.b = texture2D(tDiffuse, vUv - off).b;
      float l = dot(col, vec3(0.2126,0.7152,0.0722));
      // 그림자는 청록, 밝은 곳은 따뜻하게
      col *= mix(vec3(0.82,0.95,1.15), vec3(1.06,0.98,0.94), smoothstep(0.0, 0.8, l));
      col += vec3(0.0025,0.004,0.008);
      float vig = smoothstep(0.95, 0.25, length(c*vec2(1.0,0.9)));
      col *= mix(0.35, 1.0, vig);
      float n = h(vUv*uRes + fract(uTime*7.31)*500.0) - 0.5;
      col *= 1.0 + n*0.14;
      col += n*0.0025;
      gl_FragColor = vec4(max(col, 0.0) * uFade, 1.0);
    }`,
});
composer.addPass(grade);
composer.addPass(new OutputPass());

function pointScale() { return (H * PR) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))); }
function onResize() {
  [W, H] = stageSize();
  camera.aspect = W / H; camera.updateProjectionMatrix();
  renderer.setSize(W, H, false);
  composer.setSize(W, H);
  ground.getRenderTarget().setSize(Math.round(W * PR * GROUND_SCALE), Math.round(H * PR * GROUND_SCALE));
  grade.uniforms.uRes.value.set(W * PR, H * PR);
  splashU.uScale.value = trafficU.uScale.value = pointScale();
}
window.addEventListener("resize", onResize);

// ---------------------------------------------------------------- 프레임 업데이트
function update(t) {
  sky.position.copy(camera.position);
  sky.material.uniforms.uTime.value = t;
  gU.uTime.value = t;
  billboardU.uTime.value = t;
  rainU.uTime.value = t;
  splashU.uTime.value = t;
  trafficU.uTime.value = t;
  grade.uniforms.uTime.value = t;

  updateCamera(t);
  rainU.uCam.value.copy(camera.position);
  splashU.uCamZ.value = camera.position.z;

  // 간판 깜빡임
  let li = 0;
  for (const sg of signs) {
    const lv = signLevel(t, sg.seed, sg.s.mode);
    sg.mat.color.setScalar(sg.base * lv);
    sg.glow.material.opacity = (sg.s.style === "box" ? 0.07 : 0.14) * lv;
    if (sg.light) sg.light.intensity = sg.s.light * lv;
    if (li < NL - 2) {
      groundLP[li].copy(sg.center);
      const c = sg.col || (sg.col = new THREE.Color(sg.s.color));
      const k = (sg.s.light ? sg.s.light : 5) * lv * (sg.s.style === "box" ? 0.6 : 1);
      groundLC[li].set(c.r * k, c.g * k, c.b * k);
      li++;
    }
  }
  const beam = updateVehicles(t);
  groundLP[NL - 2].copy(carALight.position); groundLC[NL - 2].set(0.5, 0.9, 1.0).multiplyScalar(carALight.intensity * 0.6);
  groundLP[NL - 1].copy(patrolStrobe.position); groundLC[NL - 1].set(patrolStrobe.color.r, patrolStrobe.color.g, patrolStrobe.color.b).multiplyScalar(patrolStrobe.intensity * 0.5);

  rainU.uBeamA.value.copy(beam.origin); rainU.uBeamB.value.copy(beam.target);
  rainU.uBeamR.value = beam.rad; rainU.uBeamOn.value = beam.on;
  rainU.uCarP.value.copy(carA.group.position); rainU.uCarOn.value = carALight.intensity > 0 ? 1 : 0;

  // 큰길을 지나가는 차 불빛
  passers.forEach((s, i) => {
    const sp = [16, -22, 11][i], ph = [0, 7, 13][i];
    const x = ((t + ph) * sp) % 80; s.position.set(sp > 0 ? x - 40 : 40 + x, 0.9, -68 - i * 2);
  });
  streetGlowMat.color.setRGB(1.0, 0.42, 0.25).multiplyScalar(0.5 + 0.06 * Math.sin(t * 2.3));

  beaconMat.color.setRGB(1, 0.12, 0.12).multiplyScalar(Math.sin(t * 3.0) > 0.4 ? 6 : 0.3);
  const umb = figure.userData.umb; umb.rotation.z = -0.08 + Math.sin(t * 0.9) * 0.025; umb.rotation.x = Math.sin(t * 0.7) * 0.02;
  updateSteam(t);

  // 페이드 인/아웃과 제목
  grade.uniforms.uFade.value = smooth(0, 1.0, t) * (1 - smooth(19.0, 20.0, t));
  titleEl.style.opacity = (smooth(1.2, 2.6, t) * (1 - smooth(5.4, 6.6, t))).toFixed(3);
}

// ---------------------------------------------------------------- 시작
async function waitFonts() {
  const txt = SIGN_SPECS.map((s) => s.text).join("") + "오리온생명공학새삶을드립니다제7구역뒷골목새벽시분비는그치지않는다0123456789·";
  try {
    await Promise.race([
      Promise.allSettled([
        document.fonts.load(`100px "Black Han Sans"`, txt),
        document.fonts.load(`900 100px "Noto Sans KR"`, txt),
        document.fonts.load(`300 100px "Noto Sans KR"`, txt),
      ]),
      new Promise((r) => setTimeout(r, 3500)),
    ]);
  } catch (e) { /* 시스템 폰트로 대체 */ }
}

// 폰트를 기다린 뒤 간판 텍스처를 다시 그린다 (모듈 평가 시점엔 폰트가 없을 수 있음)
await waitFonts();
for (const sg of signs) { const old = sg.mat.map; sg.mat.map = signTexture(sg.s); old.dispose(); }
{
  // 광고판 다시 그리기
  const [c, g] = mkCanvas(512, 900);
  g.fillStyle = "#000"; g.fillRect(0, 0, 512, 900);
  g.textAlign = "center"; g.textBaseline = "middle";
  g.shadowColor = "#fff"; g.shadowBlur = 20; g.fillStyle = "#fff";
  g.font = `150px ${FONT_SIGN}`;
  ["오", "리", "온"].forEach((ch, i) => g.fillText(ch, 256, 170 + i * 165));
  g.shadowBlur = 8; g.font = FONT_BOLD.replace("{S}", "46"); g.fillText("생명공학", 256, 690);
  g.font = FONT_BOLD.replace("{S}", "34"); g.globalAlpha = 0.8; g.fillText("새 삶을 드립니다", 256, 770);
  g.globalAlpha = 1; g.lineWidth = 6; g.strokeStyle = "#fff"; g.strokeRect(24, 24, 464, 852);
  billboardU.uMap.value.dispose(); billboardU.uMap.value = new THREE.CanvasTexture(c);
}

onResize();
update(FIXED_T ?? 0);
renderer.compile(scene, camera);
document.getElementById("loading")?.remove();

const timer = new THREE.Timer();
timer.connect(document);
renderer.setAnimationLoop(() => {
  timer.update();
  const t = FIXED_T ?? timer.getElapsed() % LOOP;
  update(t);
  composer.render();
});
