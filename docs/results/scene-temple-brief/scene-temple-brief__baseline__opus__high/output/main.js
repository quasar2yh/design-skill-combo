// 잊혀진 신전 — 밀림 입구에서 보물실까지 20초 원테이크
// 모든 지오메트리와 텍스처는 코드로 절차적 생성 (외부 에셋 없음)
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
const mergeVerticesSafe = g => { const m = mergeVertices(g); m.computeVertexNormals(); return m; };

const DURATION = 20;
const TAU = Math.PI * 2;
const qs = new URLSearchParams(location.search);
const FREEZE = qs.has('t') ? parseFloat(qs.get('t')) : null;

// ---------------------------------------------------------------- utils
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rand = mulberry32(20261226);
const R = (a, b) => a + (b - a) * rand();

function hash2(x, y, s) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296;
}
function vnoise(x, y, s, px, py) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  let x0 = xi, x1 = xi + 1, y0 = yi, y1 = yi + 1;
  if (px) { x0 = ((x0 % px) + px) % px; x1 = ((x1 % px) + px) % px; }
  if (py) { y0 = ((y0 % py) + py) % py; y1 = ((y1 % py) + py) % py; }
  const a = hash2(x0, y0, s), b = hash2(x1, y0, s), c = hash2(x0, y1, s), d = hash2(x1, y1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, s, oct, px = 0, py = px) {
  let sum = 0, amp = 0.5, f = 1, n = 0;
  for (let i = 0; i < oct; i++) { sum += amp * vnoise(x * f, y * f, s + i * 31, px * f, py * f); n += amp; amp *= 0.5; f *= 2; }
  return sum / n;
}
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function tex(c, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}

// ---------------------------------------------------------------- procedural textures
function genStone(o) {
  const { size = 512, rows = 6, cols = 3, base = [128, 112, 92], tone = 0.22, moss = 0, seed = 1, mortarDark = 0.42, stagger = true } = o;
  const cC = mkCanvas(size, size), bC = mkCanvas(size, size);
  const cx = cC.getContext('2d'), bx = bC.getContext('2d');
  const ci = cx.createImageData(size, size), bi = bx.createImageData(size, size);
  const rowH = size / rows, colW = size / cols;
  for (let y = 0; y < size; y++) {
    const row = Math.floor(y / rowH), fy = y - row * rowH;
    const off = stagger ? ((row % 2) * 0.5 + (hash2(row, 3, seed) - 0.5) * 0.3) * colW : 0;
    for (let x = 0; x < size; x++) {
      const xx = ((x + off) % size + size) % size;
      const col = Math.floor(xx / colW), fx = xx - col * colW;
      const u = x / size, v = y / size;
      const n = fbm(u * 6, v * 6, seed, 4, 6);
      const nf = fbm(u * 28, v * 28, seed + 7, 2, 28);
      const dE = Math.min(fx, colW - fx, fy, rowH - fy);
      const mw = 2 + n * 6;
      const m = clamp((dE - mw) / 3, 0, 1);
      const bev = clamp((dE - mw) / 14, 0, 1);
      const bt = (hash2(col, row, seed) - 0.5) * tone;
      let h = m * (0.5 + 0.3 * bev + 0.2 * n) + (nf - 0.5) * 0.12;
      const cn = fbm(u * 5, v * 5, seed + 13, 3, 5);
      const crack = hash2(col, row, seed + 5) > 0.55 ? clamp(1 - Math.abs(cn - 0.5) / 0.01, 0, 1) * m : 0;
      h -= crack * 0.35;
      let k = (0.78 + 0.4 * n) * (1 + bt) * (0.88 + 0.24 * nf);
      k *= lerp(mortarDark, 1, m); k *= 1 - crack * 0.5;
      let r = base[0] * k, g = base[1] * k, b = base[2] * k;
      if (moss > 0) {
        const mn = fbm(u * 4, v * 4, seed + 21, 4, 4);
        let ma = clamp((mn - 0.6 + moss * 0.32) * 5, 0, 1);
        ma = Math.max(ma, (1 - m) * clamp((mn - 0.35) * 4, 0, 1) * moss);
        ma *= 0.55 + 0.45 * nf;
        const mg = 0.7 + 0.6 * nf;
        r = lerp(r, 46 * mg, ma); g = lerp(g, 70 * mg, ma); b = lerp(b, 28 * mg, ma); h += ma * 0.06;
      }
      const i = (y * size + x) * 4;
      ci.data[i] = r; ci.data[i + 1] = g; ci.data[i + 2] = b; ci.data[i + 3] = 255;
      const hv = clamp(h, 0, 1) * 255; bi.data[i] = bi.data[i + 1] = bi.data[i + 2] = hv; bi.data[i + 3] = 255;
    }
  }
  cx.putImageData(ci, 0, 0); bx.putImageData(bi, 0, 0);
  return { cC, bC, cx, bx, size };
}

function glyphOps(seed, size, nx, ny) {
  const r = mulberry32(seed), ops = [];
  const cw = size / nx, ch = size / ny;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++)
    ops.push({ type: Math.floor(r() * 7), cx: (i + 0.5) * cw, cy: (j + 0.5) * ch, s: Math.min(cw, ch) * 0.32, rot: Math.floor(r() * 4) * Math.PI / 2 });
  return ops;
}
function drawGlyph(ctx, g) {
  const s = g.s;
  ctx.save(); ctx.translate(g.cx, g.cy); ctx.rotate(g.rot); ctx.beginPath();
  const circ = (x, y, r) => { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); };
  switch (g.type) {
    case 0: circ(0, 0, s); circ(0, 0, s * 0.6); circ(0, 0, s * 0.15); break;
    case 1: for (let a = 0; a < TAU * 2.6; a += 0.1) { const rr = s * a / (TAU * 2.6); const x = Math.cos(a) * rr, y = Math.sin(a) * rr; a === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } break;
    case 2: ctx.rect(-s, -s, 2 * s, 2 * s); ctx.rect(-s * 0.7, -s * 0.7, s * 1.4, s * 1.4); ctx.moveTo(-s * 0.4, 0); ctx.lineTo(s * 0.4, 0); ctx.moveTo(0, -s * 0.4); ctx.lineTo(0, s * 0.4); break;
    case 3: ctx.rect(-s * 0.8, -s, s * 1.6, s * 2); circ(-s * 0.35, -s * 0.3, s * 0.18); circ(s * 0.35, -s * 0.3, s * 0.18);
      ctx.moveTo(-s * 0.45, s * 0.45); ctx.lineTo(s * 0.45, s * 0.45);
      for (let k = -2; k <= 2; k++) { ctx.moveTo(k * s * 0.18, s * 0.45); ctx.lineTo(k * s * 0.18, s * 0.7); } break;
    case 4: ctx.moveTo(-s, s); ctx.lineTo(-s, -s); ctx.lineTo(s, -s); ctx.lineTo(s, s * 0.6); ctx.lineTo(-s * 0.45, s * 0.6);
      ctx.lineTo(-s * 0.45, -s * 0.45); ctx.lineTo(s * 0.45, -s * 0.45); ctx.lineTo(s * 0.45, s * 0.1); break;
    case 5: circ(0, 0, s * 0.42); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; ctx.moveTo(Math.cos(a) * s * 0.6, Math.sin(a) * s * 0.6); ctx.lineTo(Math.cos(a) * s, Math.sin(a) * s); } break;
    default: ctx.moveTo(-s, 0); for (let x = -s; x <= s * 0.7; x += s * 0.05) ctx.lineTo(x, Math.sin((x / s) * Math.PI * 2) * s * 0.35);
      circ(s * 0.82, Math.sin(0.7 * Math.PI * 2) * s * 0.35, s * 0.14);
  }
  ctx.stroke(); ctx.restore();
}
function carveGlyphs(st, seed, nx, ny) {
  const ops = glyphOps(seed, st.size, nx, ny);
  const lw = st.size / 75;
  for (const [ctx, col] of [[st.cx, 'rgba(26,18,10,0.72)'], [st.bx, 'rgb(18,18,18)']]) {
    ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = col;
    ops.forEach(g => drawGlyph(ctx, g));
  }
}
function carveEmblem(st) {
  const S = st.size, c = S / 2;
  for (const [ctx, col] of [[st.cx, 'rgba(26,18,10,0.75)'], [st.bx, 'rgb(15,15,15)']]) {
    ctx.strokeStyle = col; ctx.lineWidth = S / 60; ctx.lineCap = 'round';
    ctx.beginPath();
    for (const r of [0.36, 0.3, 0.12]) { ctx.moveTo(c + S * r, c); ctx.arc(c, c, S * r, 0, TAU); }
    for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; ctx.moveTo(c + Math.cos(a) * S * 0.14, c + Math.sin(a) * S * 0.14); ctx.lineTo(c + Math.cos(a) * S * 0.28, c + Math.sin(a) * S * 0.28); }
    ctx.rect(S * 0.07, S * 0.07, S * 0.86, S * 0.86);
    ctx.stroke();
    const ops = glyphOps(77, S, 6, 6).filter((g, i) => { const gx = i % 6, gy = Math.floor(i / 6); return gx === 0 || gx === 5 || gy === 0 || gy === 5; });
    ctx.lineWidth = S / 110; ops.forEach(g => { g.s *= 0.55; drawGlyph(ctx, g); });
  }
}

function genGround() {
  const S = 512, c = mkCanvas(S, S), x = c.getContext('2d'), img = x.createImageData(S, S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const u = i / S, v = j / S, n = fbm(u * 8, v * 8, 3, 5, 8), m = fbm(u * 3, v * 3, 9, 3, 3);
    const k = 0.6 + 0.6 * n, p = (j * S + i) * 4;
    img.data[p] = lerp(64, 44, m) * k; img.data[p + 1] = lerp(50, 56, m) * k; img.data[p + 2] = lerp(30, 26, m) * k; img.data[p + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const r = mulberry32(5);
  const cols = ['#5a3f22', '#6b4a26', '#4c3a1e', '#3f4a20', '#55602a', '#7a5a2e', '#2e3a18'];
  for (let k = 0; k < 1400; k++) {
    const px = r() * S, py = r() * S, len = 5 + r() * 12, rot = r() * TAU, col = cols[Math.floor(r() * cols.length)], a = 0.55 + r() * 0.4;
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
      const X = px + ox, Y = py + oy; if (X < -20 || X > S + 20 || Y < -20 || Y > S + 20) continue;
      x.save(); x.translate(X, Y); x.rotate(rot); x.globalAlpha = a; x.fillStyle = col;
      x.beginPath(); x.ellipse(0, 0, len, len * 0.38, 0, 0, TAU); x.fill(); x.restore();
    }
  }
  x.globalAlpha = 1; return c;
}
function genBark() {
  const S = 256, c = mkCanvas(S, S), x = c.getContext('2d'), img = x.createImageData(S, S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const u = i / S, v = j / S, n = fbm(u * 16, v * 2, 41, 4, 16, 2), m = fbm(u * 4, v * 4, 43, 3, 4);
    const k = 0.45 + 0.8 * n * n + 0.2 * m, p = (j * S + i) * 4;
    img.data[p] = 70 * k; img.data[p + 1] = 60 * k; img.data[p + 2] = 46 * k; img.data[p + 3] = 255;
  }
  x.putImageData(img, 0, 0); return c;
}
function genFrond(seed) {
  const w = 128, h = 256, c = mkCanvas(w, h), x = c.getContext('2d'), r = mulberry32(seed);
  const n = 17;
  for (let i = 0; i < n; i++) {
    const t = 0.05 + i / n * 0.9, yy = h * (1 - t), len = w * 0.46 * (1 - t * 0.72) * (0.9 + r() * 0.2);
    for (const side of [-1, 1]) {
      x.save(); x.translate(w / 2 + Math.sin(t * 3) * 3, yy); x.rotate(side * (1.2 - t * 0.35));
      const g = x.createLinearGradient(0, 0, 0, -len); g.addColorStop(0, '#2b5419'); g.addColorStop(1, '#719c3c');
      x.fillStyle = g; x.beginPath(); x.ellipse(0, -len / 2, len * 0.14 + 2, len / 2, 0, 0, TAU); x.fill(); x.restore();
    }
  }
  x.strokeStyle = '#3d5a22'; x.lineWidth = 3; x.beginPath(); x.moveTo(w / 2, h); x.quadraticCurveTo(w / 2 + 5, h / 2, w / 2, 4); x.stroke();
  return c;
}
function genBroad() {
  const w = 128, h = 256, c = mkCanvas(w, h), x = c.getContext('2d');
  x.beginPath(); x.moveTo(w / 2, h - 4);
  x.bezierCurveTo(w * 1.08, h * 0.72, w * 0.98, h * 0.16, w / 2, 3);
  x.bezierCurveTo(w * 0.02, h * 0.16, -w * 0.08, h * 0.72, w / 2, h - 4);
  const g = x.createLinearGradient(0, h, w, 0); g.addColorStop(0, '#1f4413'); g.addColorStop(0.6, '#3f7424'); g.addColorStop(1, '#5d8f33');
  x.fillStyle = g; x.fill();
  x.strokeStyle = 'rgba(160,200,110,0.45)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(w / 2, h - 4); x.lineTo(w / 2, 8); x.stroke();
  x.lineWidth = 1.2;
  for (let k = 0; k < 9; k++) {
    const y0 = h * (0.85 - k * 0.085);
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2, y0); x.quadraticCurveTo(w / 2 + s * w * 0.25, y0 - h * 0.04, w / 2 + s * w * 0.42, y0 - h * 0.1); x.stroke(); }
  }
  return c;
}
function genFlame() {
  const c = mkCanvas(64, 128), x = c.getContext('2d');
  x.save(); x.translate(32, 84); x.scale(1, 1.75);
  const g = x.createRadialGradient(0, 0, 0, 0, 0, 30);
  g.addColorStop(0, 'rgba(255,255,235,1)'); g.addColorStop(0.25, 'rgba(255,215,120,0.95)');
  g.addColorStop(0.55, 'rgba(255,110,30,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.beginPath(); x.arc(0, 0, 30, 0, TAU); x.fill(); x.restore(); return c;
}
function genGlow(soft = 2) {
  const S = 128, c = mkCanvas(S, S), x = c.getContext('2d'), img = x.createImageData(S, S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const d = Math.hypot(i - S / 2 + 0.5, j - S / 2 + 0.5) / (S / 2); const a = Math.pow(clamp(1 - d, 0, 1), soft);
    const p = (j * S + i) * 4; img.data[p] = img.data[p + 1] = img.data[p + 2] = 255; img.data[p + 3] = a * 255;
  }
  x.putImageData(img, 0, 0); return c;
}
function genStar() {
  const S = 128, c = mkCanvas(S, S), x = c.getContext('2d'), img = x.createImageData(S, S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const dx = Math.abs(i - S / 2 + 0.5) / (S / 2), dy = Math.abs(j - S / 2 + 0.5) / (S / 2);
    const d = Math.hypot(dx, dy);
    const core = Math.pow(clamp(1 - d * 3, 0, 1), 2);
    const rays = Math.pow(clamp(1 - dx, 0, 1), 3) * Math.pow(clamp(1 - dy * 22, 0, 1), 1) + Math.pow(clamp(1 - dy, 0, 1), 3) * Math.pow(clamp(1 - dx * 22, 0, 1), 1);
    const a = clamp(core + rays * 0.9 + Math.pow(clamp(1 - d, 0, 1), 6) * 0.3, 0, 1);
    const p = (j * S + i) * 4; img.data[p] = img.data[p + 1] = img.data[p + 2] = 255; img.data[p + 3] = a * 255;
  }
  x.putImageData(img, 0, 0); return c;
}
function genWeb() {
  const S = 256, c = mkCanvas(S, S), x = c.getContext('2d');
  x.strokeStyle = 'rgba(235,230,215,0.55)'; x.lineWidth = 1.1;
  const N = 9, angs = [];
  for (let k = 0; k < N; k++) angs.push((k / (N - 1)) * Math.PI / 2);
  x.beginPath(); angs.forEach(a => { x.moveTo(0, 0); x.lineTo(Math.cos(a) * S * 1.2, Math.sin(a) * S * 1.2); }); x.stroke();
  for (let r = 18; r < S * 1.05; r += 14 + r * 0.06) {
    x.beginPath();
    angs.forEach((a, k) => { const rr = r * (1 + 0.06 * Math.sin(k * 2.3 + r)); const X = Math.cos(a) * rr, Y = Math.sin(a) * rr; k ? x.quadraticCurveTo(Math.cos(a - 0.1) * rr * 0.93, Math.sin(a - 0.1) * rr * 0.93, X, Y) : x.moveTo(X, Y); });
    x.stroke();
  }
  return c;
}

// ---------------------------------------------------------------- renderer / stage
const stage = document.getElementById('stage');
const titleEl = document.getElementById('title');
const loadingEl = document.getElementById('loading');

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
} catch (e) {
  loadingEl.textContent = '이 브라우저에서는 WebGL을 사용할 수 없습니다.'; throw e;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.insertBefore(renderer.domElement, titleEl);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(52, 16 / 9, 0.05, 260);
const FOG_OUT = new THREE.Color(0x7f9677), FOG_IN = new THREE.Color(0x0b0806), FOG_ROOM = new THREE.Color(0x140d07);
scene.fog = new THREE.FogExp2(FOG_OUT.clone(), 0.02);
scene.background = scene.fog.color;

const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

// ---------------------------------------------------------------- build
function scaleUV(geo, su, sv = su, ou = 0, ov = 0) {
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su + ou, uv.getY(i) * sv + ov);
  uv.needsUpdate = true; return geo;
}
function boxGeo(w, h, d, tile) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  const ou = R(0, 1), ov = R(0, 1);
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] / tile + ou, uv.getY(k) * dims[f][1] / tile + ov); }
  return g;
}
function boxB(x0, x1, y0, y1, z0, z1, mat, tile = 3, parent = scene, cast = true) {
  const m = new THREE.Mesh(boxGeo(x1 - x0, y1 - y0, z1 - z0, tile * (mat.userData.tileMul || 1)), mat);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m;
}
// plane facing given direction: 'px','nx','py','ny','pz','nz'
function planeF(w, h, mat, tile, face, x, y, z, parent = scene) {
  const g = new THREE.PlaneGeometry(w, h); scaleUV(g, w / tile, h / tile, R(0, 1), R(0, 1));
  if (face === 'px') g.rotateY(Math.PI / 2); else if (face === 'nx') g.rotateY(-Math.PI / 2);
  else if (face === 'py') g.rotateX(-Math.PI / 2); else if (face === 'ny') g.rotateX(Math.PI / 2);
  else if (face === 'nz') g.rotateY(Math.PI);
  const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.receiveShadow = true; m.castShadow = true; parent.add(m); return m;
}

function buildWorld() {
  // ---------- textures & materials
  const sExt = genStone({ rows: 6, cols: 3, base: [134, 126, 106], moss: 0.85, seed: 11 });
  const sInt = genStone({ rows: 6, cols: 3, base: [120, 100, 76], moss: 0.12, seed: 23 });
  const sFloor = genStone({ rows: 4, cols: 4, base: [104, 90, 72], seed: 37, tone: 0.3 });
  const sGlyph = genStone({ rows: 2, cols: 1, base: [126, 106, 80], seed: 51, moss: 0.08 }); carveGlyphs(sGlyph, 9, 6, 4);
  const sDoor = genStone({ size: 512, rows: 1, cols: 1, base: [122, 104, 80], seed: 63, stagger: false }); carveEmblem(sDoor);

  const stoneMat = (s, bs = 3, extra = {}) => new THREE.MeshStandardMaterial({ map: tex(s.cC), bumpMap: tex(s.bC, false), bumpScale: bs, roughness: 0.93, metalness: 0, ...extra });
  const M = {};
  M.ext = stoneMat(sExt, 3.5); M.ext.userData.tileMul = 1.6;
  M.int = stoneMat(sInt, 3); M.int.userData.tileMul = 1.25;
  M.floor = stoneMat(sFloor, 2.5);
  M.glyph = stoneMat(sGlyph, 5);
  M.door = stoneMat(sDoor, 5);
  M.dark = new THREE.MeshStandardMaterial({ color: 0x050403, roughness: 1 });
  const groundTex = tex(genGround());
  M.ground = new THREE.MeshStandardMaterial({ map: groundTex, roughness: 1 });
  M.bark = new THREE.MeshStandardMaterial({ map: tex(genBark()), roughness: 0.95 });
  M.canopy = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
  M.vine = new THREE.MeshStandardMaterial({ color: 0x3c5a24, roughness: 0.8 });
  M.root = new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 0.9 });
  M.fern = new THREE.MeshStandardMaterial({ map: tex(genFrond(3)), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.75 });
  M.broad = new THREE.MeshStandardMaterial({ map: tex(genBroad()), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.6 });
  M.gold = new THREE.MeshStandardMaterial({ color: 0xf2b54a, metalness: 1, roughness: 0.3, envMap: envTex, envMapIntensity: 0.32 });
  M.goldHeap = new THREE.MeshStandardMaterial({ color: 0xb98228, metalness: 1, roughness: 0.55, envMap: envTex, envMapIntensity: 0.2 });
  M.wood = new THREE.MeshStandardMaterial({ color: 0x45291a, roughness: 0.8, side: THREE.DoubleSide });
  M.bronze = new THREE.MeshStandardMaterial({ color: 0x7a5530, metalness: 0.7, roughness: 0.45, envMap: envTex, envMapIntensity: 0.2 });
  M.web = new THREE.MeshStandardMaterial({ map: tex(genWeb()), transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide, roughness: 1 });

  const T = {};
  T.flame = tex(genFlame()); T.glow = tex(genGlow(2.2)); T.star = tex(genStar()); T.dust = tex(genGlow(1.5));

  const W = { M, T, torches: [], glints: [], fx: {} };

  // ---------- lights
  const sun = new THREE.DirectionalLight(0xfff0d0, 3.2);
  sun.position.set(26, 42, 26); sun.target.position.set(0, 0, 6);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 1, far: 140 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(0xcfe2c4, 0x2b3a1a, 1.4);
  scene.add(hemi);
  const amb = new THREE.AmbientLight(0x6b4a2c, 0.25);
  scene.add(amb);
  W.sun = sun; W.hemi = hemi; W.amb = amb;

  // ---------- ground
  const groundH = (x, z) => {
    let h = (fbm(x * 0.035 + 50, z * 0.035 + 50, 5, 4) - 0.5) * 3.2 + (fbm(x * 0.16 + 9, z * 0.16 + 9, 9, 2) - 0.5) * 0.5;
    const dPath = Math.max(0, Math.abs(x) - 3.5);
    const fPath = (z > -2 && z < 48) ? smooth(0, 10, dPath) : 1;
    const dx = Math.max(0, Math.abs(x) - 16), dz = Math.max(0, z - 9, -34 - z);
    const fTemple = smooth(0, 8, Math.hypot(dx, dz));
    h *= Math.min(fPath, fTemple);
    const inside = Math.min(13 - Math.abs(x), -2.6 - z, z + 62);
    if (inside > 0) h = lerp(h, -12, smooth(0, 1.2, inside));
    return h;
  };
  W.groundH = groundH;
  {
    const g = new THREE.PlaneGeometry(240, 240, 180, 180); g.rotateX(-Math.PI / 2); g.translate(0, 0, -10);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, groundH(p.getX(i), p.getZ(i)));
    g.computeVertexNormals(); scaleUV(g, 60);
    const m = new THREE.Mesh(g, M.ground); m.receiveShadow = true; scene.add(m);
  }

  // ---------- temple exterior
  for (let i = 0; i < 6; i++) { const hw = 5.2 - 0.15 * i; boxB(-hw, hw, -0.5, 0.25 * (i + 1), 0, 8 - 1.1 * i, M.ext, 3); }
  boxB(-14, -1.6, -0.5, 9, -1.2, 0, M.ext);  boxB(1.6, 14, -0.5, 9, -1.2, 0, M.ext);
  boxB(-1.6, 1.6, 5.7, 9, -1.2, 0, M.ext);   boxB(-1.6, 1.6, -0.5, 1.5, -1.2, 0, M.ext);
  boxB(-3.3, 3.3, 5.6, 6.5, -0.2, 1.3, M.ext); // lintel
  for (const s of [-1, 1]) {
    boxB(s * 2.2, s * 3.0, 1.5, 5.6, 0.2, 1.0, M.ext);
    boxB(s * 2.05, s * 3.15, 1.5, 1.8, 0.05, 1.15, M.ext);
    boxB(s * 2.05, s * 3.15, 5.35, 5.6, 0.05, 1.15, M.ext);
    boxB(s * 3.4, s * 14.4, 3.8, 4.2, -1.2, 0.3, M.ext);
  }
  boxB(-14.4, 14.4, 8.8, 9.4, -1.6, 0.45, M.ext);
  boxB(-14, -2.6, -0.5, 7, -30, -1.2, M.ext); boxB(2.6, 14, -0.5, 7, -30, -1.2, M.ext);
  boxB(-2.6, 2.6, 6.3, 7, -30, -1.2, M.ext);
  boxB(-10.5, 10.5, 7, 12, -27, -4, M.ext); boxB(-10.9, 10.9, 11.7, 12.2, -27.4, -3.6, M.ext);
  boxB(-7, 7, 12, 16, -23, -7, M.ext); boxB(-7.4, 7.4, 15.7, 16.2, -23.4, -6.6, M.ext);
  boxB(-3.6, 3.6, 16, 20, -18, -11.5, M.ext); boxB(-1, 1, 16.2, 18.6, -11.6, -11.4, M.dark, 3, scene, false);
  boxB(-2.6, 2.6, 20, 21.2, -17, -12.5, M.ext);
  // carved mask above the door
  boxB(-2.9, 2.9, 8.1, 8.65, 0, 0.45, M.ext);
  for (const s of [-1, 1]) {
    boxB(s * 0.6, s * 2.2, 7.3, 8.0, 0, 0.35, M.ext);
    boxB(s * 0.9, s * 1.9, 7.45, 7.85, 0.3, 0.4, M.dark, 3, scene, false);
    const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.3, 18), M.ext);
    spool.rotation.x = Math.PI / 2; spool.position.set(s * 2.75, 7.55, 0.15); spool.castShadow = spool.receiveShadow = true; scene.add(spool);
  }
  boxB(-0.35, 0.35, 6.9, 7.9, 0, 0.6, M.ext);
  boxB(-1.5, 1.5, 6.52, 6.98, 0, 0.4, M.ext);
  boxB(-1.22, 1.22, 6.6, 6.88, 0.36, 0.42, M.dark, 3, scene, false);
  for (let k = -4; k <= 4; k++) boxB(k * 0.26 - 0.08, k * 0.26 + 0.08, 6.62, 6.86, 0.36, 0.45, M.ext, 1);

  // fallen blocks / path slabs / broken pillars
  for (let i = 0; i < 18; i++) {
    const s = rand() < 0.5 ? -1 : 1, x = s * R(4.5, 15), z = R(1, 16), w = R(0.6, 1.6), h = R(0.4, 0.9), d = R(0.6, 1.4);
    const m = boxB(-w / 2, w / 2, -h / 2, h / 2, -d / 2, d / 2, M.ext, 2);
    m.position.set(x, groundH(x, z) + h * 0.25, z); m.rotation.set(R(-0.3, 0.3), R(0, TAU), R(-0.3, 0.3));
  }
  for (let z = 8.6; z < 26; z += R(0.8, 1.3)) {
    const x = R(-1.6, 1.6), w = R(0.7, 1.2), d = R(0.5, 0.9);
    const m = boxB(-w / 2, w / 2, -0.08, 0.08, -d / 2, d / 2, M.ext, 2, scene, false);
    m.position.set(x, 0.01, z); m.rotation.y = R(-0.4, 0.4);
  }
  for (const [x, z, h, tilt] of [[-4.4, 13, 3.6, 0.0], [4.8, 17.5, 2.4, 0.12], [-5.2, 21.5, 1.6, -0.1], [4.3, 10.5, 4.2, 0.0]]) {
    const g = new THREE.Group(); g.position.set(x, groundH(x, z), z); g.rotation.z = tilt; g.rotation.y = R(0, 1); scene.add(g);
    boxB(-0.45, 0.45, 0, h, -0.45, 0.45, M.ext, 3, g);
    boxB(-0.6, 0.6, 0, 0.35, -0.6, 0.6, M.ext, 3, g);
  }

  // ---------- trees & canopy
  {
    const trunks = [], blobs = [];
    let tries = 0;
    while (trunks.length < 95 && tries < 5000) {
      tries++;
      const x = R(-62, 62), z = R(-75, 56);
      if (Math.abs(x) < 14.5 && z < 11 && z > -64) continue;
      if (Math.abs(x) < 4.2 && z > 0) continue;
      if (Math.abs(x) < 18 && z < 9.5 && z > -34) continue;
      if (trunks.some(t => Math.hypot(t.x - x, t.z - z) < 3.2)) continue;
      const near = Math.abs(x) < 12 && z > 8;
      if (!near && rand() < 0.35) continue;
      trunks.push({ x, z, r: R(0.35, 0.95), h: R(13, 24), lean: R(-0.06, 0.06), ry: R(0, TAU) });
    }
    const tg = new THREE.CylinderGeometry(0.62, 1, 1, 12, 8, true); tg.translate(0, 0.5, 0); scaleUV(tg, 2, 6);
    { const p = tg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)); const fl = 1 + 1.1 * Math.pow(Math.max(0, 1 - y / 0.12), 2) * (0.6 + 0.4 * Math.sin(a * 5)); p.setX(i, p.getX(i) * fl); p.setZ(i, p.getZ(i) * fl); } tg.computeVertexNormals(); }
    const im = new THREE.InstancedMesh(tg, M.bark, trunks.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    trunks.forEach((t, i) => {
      e.set(t.lean, t.ry, t.lean * 0.7); q.setFromEuler(e);
      m4.compose(new THREE.Vector3(t.x, groundH(t.x, t.z) - 0.3, t.z), q, new THREE.Vector3(t.r, t.h, t.r));
      im.setMatrixAt(i, m4);
      const nb = 2 + Math.floor(rand() * 3);
      for (let k = 0; k < nb; k++) blobs.push({ x: t.x + R(-3.5, 3.5), y: t.h + R(-3, 2), z: t.z + R(-3.5, 3.5), s: R(3, 6.5) });
      // buttress roots
    });
    im.castShadow = true; im.receiveShadow = true; scene.add(im);
    const bg = new THREE.IcosahedronGeometry(1, 3);
    { const p = bg.attributes.position, v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = fbm(v.x * 1.7 + 5, v.y * 1.7 + v.z * 1.3 + 5, 77, 3); v.multiplyScalar(0.72 + n * 0.6); p.setXYZ(i, v.x, v.y, v.z); }
      bg.deleteAttribute('normal'); bg.deleteAttribute('uv'); }
    const bgm = mergeVerticesSafe(bg);
    const bm = new THREE.InstancedMesh(bgm, M.canopy, blobs.length);
    const col = new THREE.Color();
    blobs.forEach((b, i) => {
      e.set(R(0, TAU), R(0, TAU), R(0, TAU)); q.setFromEuler(e);
      m4.compose(new THREE.Vector3(b.x, b.y, b.z), q, new THREE.Vector3(b.s, b.s * R(0.55, 0.8), b.s));
      bm.setMatrixAt(i, m4); col.setHSL(R(0.23, 0.3), R(0.4, 0.6), R(0.07, 0.13)); bm.setColorAt(i, col);
    });
    bm.castShadow = true; bm.receiveShadow = true; scene.add(bm);
    // hanging lianas
    const vg = [];
    for (let i = 0; i < 46; i++) {
      const t = trunks[Math.floor(rand() * trunks.length)];
      let x, z;
      if (i < 22) { x = R(-6, 6) * (rand() < 0.5 ? -1 : 1); z = R(4, 34); if (Math.abs(x) < 2.2) x = Math.sign(x || 1) * R(2.2, 5); }
      else { x = t.x + R(-3, 3); z = t.z + R(-3, 3); }
      const top = R(14, 19), bot = R(2.5, 9), pts = [];
      for (let k = 0; k <= 6; k++) { const s = k / 6; pts.push(new THREE.Vector3(x + Math.sin(s * 3 + i) * 0.4 * s, lerp(top, bot, s), z + Math.cos(s * 2 + i) * 0.4 * s)); }
      vg.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, R(0.025, 0.06), 5, false));
    }
    // vines draped on the facade
    for (let i = 0; i < 26; i++) {
      const x = R(-13.5, 13.5), bot = Math.abs(x) < 2.8 ? R(7.2, 8.4) : R(2, 7.5), pts = [];
      for (let k = 0; k <= 6; k++) { const s = k / 6; pts.push(new THREE.Vector3(x + Math.sin(s * 4 + i) * 0.25, lerp(9.45, bot, s), 0.5 + 0.08 * Math.sin(s * 9 + i))); }
      vg.unshift(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(x, 9.45, -0.8), ...pts]), 18, R(0.03, 0.07), 5, false));
    }
    const vm = new THREE.Mesh(mergeGeometries(vg), M.vine); vm.castShadow = true; vm.receiveShadow = true; scene.add(vm);
  }

  // ---------- plants (instanced)
  {
    const frond = (L, Wd, lean, droop) => {
      const g = new THREE.PlaneGeometry(Wd, L, 1, 6); g.translate(0, L / 2, 0);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), s = p.getY(i) / L; let up = 0, out = 0; const N = 12;
        for (let k = 0; k < N; k++) { const ss = (k + 0.5) / N * s, a = lean + droop * ss; up += Math.cos(a) * L * s / N; out += Math.sin(a) * L * s / N; }
        p.setXYZ(i, x, up, out);
      }
      g.computeVertexNormals(); return g;
    };
    const plantGeo = (n, L, Wd, lean, droop) => {
      const gs = [];
      for (let i = 0; i < n; i++) { const g = frond(L * R(0.8, 1.15), Wd, lean + R(-0.2, 0.2), droop + R(-0.3, 0.3)); g.rotateY(i / n * TAU + R(-0.3, 0.3)); gs.push(g); }
      return mergeGeometries(gs);
    };
    const fernGeo = plantGeo(7, 1.2, 0.55, 0.55, 1.1);
    const broadGeo = plantGeo(5, 1.1, 0.62, 0.35, 0.9);
    const spots = { fern: [], broad: [] };
    const pathX = z => z > 15.5 ? 1 + (z - 15.5) * 0.2 : Math.max(0, (z - 7) / 8.5);
    const ok = (x, z) => {
      if (z > -1 && z < 48 && Math.abs(x - pathX(z)) < 1.9) return false;
      if (Math.abs(x) < 15.5 && z < 9 && z > -34) return z > 0.3 && Math.abs(x) > 5.6;
      if (Math.abs(x) < 14 && z < -34 && z > -64) return false;
      return true;
    };
    for (let i = 0; i < 2600 && (spots.fern.length < 760 || spots.broad.length < 330); i++) {
      let x, z;
      if (rand() < 0.55) { x = (rand() < 0.5 ? -1 : 1) * R(1.5, 9); z = R(1, 46); } else { x = R(-40, 40); z = R(-40, 46); }
      if (!ok(x, z)) continue;
      const which = rand() < 0.7 ? 'fern' : 'broad';
      if (spots[which].length < (which === 'fern' ? 760 : 330)) spots[which].push([x, z, R(0.8, 2.0)]);
    }
    // foreground clumps for the opening push-in
    spots.broad.push([6.0, 30.6, 1.5], [1.9, 30.0, 1.25], [5.4, 25.5, 1.6], [0.2, 24.0, 1.3], [-1.2, 19, 1.5], [3.4, 19.5, 1.3]);
    spots.fern.push([6.3, 28.4, 1.4], [2.2, 27.4, 1.2], [0.5, 21.2, 1.3], [3.2, 14, 1.4], [-1.9, 11, 1.5], [2.6, 9.2, 1.3]);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
    for (const [key, geo, mat] of [['fern', fernGeo, M.fern], ['broad', broadGeo, M.broad]]) {
      const arr = spots[key], im = new THREE.InstancedMesh(geo, mat, arr.length);
      arr.forEach(([x, z, s], i) => {
        e.set(R(-0.1, 0.1), R(0, TAU), R(-0.1, 0.1)); q.setFromEuler(e);
        m4.compose(new THREE.Vector3(x, groundH(x, z) - 0.05, z), q, new THREE.Vector3(s, s * R(0.85, 1.2), s));
        im.setMatrixAt(i, m4); col.setHSL(R(0.2, 0.3), R(0.35, 0.6), R(0.38, 0.62)); im.setColorAt(i, col);
      });
      im.castShadow = true; im.receiveShadow = true; scene.add(im);
    }
  }

  // ---------- outdoor light shafts & pollen
  W.beamsOut = [];
  {
    const sunDir = sun.position.clone().sub(sun.target.position).normalize();
    for (const [x, z, r] of [[-3.5, 25, 1.4], [3.8, 19, 1.1], [-1.5, 13, 1.7], [5.5, 30, 1.0], [-6, 18, 1.3], [1.5, 34, 1.2]]) {
      const mat = beamMaterial(new THREE.Color(1.0, 0.95, 0.78), 0.11);
      const g = new THREE.CylinderGeometry(r * 0.5, r, 30, 24, 1, true);
      const m = new THREE.Mesh(g, mat);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), sunDir);
      m.position.set(x, 0, z).addScaledVector(sunDir, 15);
      m.renderOrder = 5; scene.add(m); W.beamsOut.push(mat);
    }
    W.pollen = motes(700, () => new THREE.Vector3(R(-9, 9), R(0.3, 9), R(-1, 36)), new THREE.Color(1.0, 0.92, 0.6), 0.035, 0.5);
  }

  // ---------- corridor (z 0 .. -34)
  const CW = 2.2;
  planeF(4.4, 22.8, M.floor, 2.2, 'py', 0, 1.5, -12.6);
  planeF(32.8, 9.5, M.int, 3, 'px', -CW, 1.25, -17.6);
  planeF(32.8, 9.5, M.int, 3, 'nx', CW, 1.25, -17.6);
  planeF(4.4, 22.8, M.int, 3, 'ny', 0, 6, -12.6);
  { // sloped ceiling over the stairs
    const m = planeF(4.4, 10.6, M.int, 3, 'ny', 0, 4.25, -29); m.rotation.x = -0.336;
  }
  for (let i = 0; i < 10; i++) boxB(-CW, CW, -3, 1.5 - 0.4 * (i + 1), -24 - 0.8 * (i + 1), -24 - 0.8 * i, M.floor, 2.2);
  boxB(-CW, CW, -3, -2.5, -34.4, -32, M.floor, 2.2);
  for (let z = -2.2; z > -23.5; z -= 3) boxB(-CW, CW, 5.62, 6, z - 0.2, z + 0.2, M.int, 2);
  for (const z of [-3, -7, -11, -15, -19, -23]) for (const s of [-1, 1]) {
    boxB(s * CW, s * 1.82, 1.5, 6, z - 0.32, z + 0.32, M.int, 2);
    boxB(s * CW, s * 1.7, 5.3, 5.62, z - 0.42, z + 0.42, M.int, 2);
    boxB(s * CW, s * 1.72, 1.5, 1.85, z - 0.42, z + 0.42, M.int, 2);
  }
  for (const z of [-5, -9, -13, -17, -21]) for (const s of [-1, 1]) {
    const g = new THREE.PlaneGeometry(2.9, 2.5); g.rotateY(s < 0 ? Math.PI / 2 : -Math.PI / 2);
    const u0 = R(0, 1); scaleUV(g, 1, 1, u0, 0);
    const m = new THREE.Mesh(g, M.glyph); m.position.set(s * (CW - 0.015), 3.55, z); m.receiveShadow = true; scene.add(m);
  }
  // rubble on corridor floor
  for (let i = 0; i < 26; i++) {
    const s = rand() < 0.5 ? -1 : 1, x = s * R(1.2, 2.1), z = R(-23, -2), w = R(0.08, 0.35);
    const m = boxB(-w / 2, w / 2, -w / 2, w / 2, -w / 2, w / 2, M.int, 1); m.position.set(x, 1.5 + w * 0.3, z); m.rotation.set(R(0, 3), R(0, 3), R(0, 3));
  }
  // hanging roots near entrance & over stairs
  {
    const rg = [];
    for (let i = 0; i < 34; i++) {
      const x = R(-2.0, 2.0), z = i < 26 ? R(-1.6, -10) : R(-12, -21), len = Math.abs(x) < 0.9 ? R(0.4, 1.6) : R(0.8, 2.6), pts = [];
      for (let k = 0; k <= 5; k++) { const s = k / 5; pts.push(new THREE.Vector3(x + Math.sin(s * 5 + i) * 0.12, 6 - len * s, z + Math.cos(s * 4 + i) * 0.12)); }
      rg.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, R(0.012, 0.035) , 4, false));
    }
    const m = new THREE.Mesh(mergeGeometries(rg), M.root); m.castShadow = true; scene.add(m);
  }
  // cobwebs in the corners
  for (const [s, z, y] of [[-1, -12.2, 6], [1, -16.6, 6], [-1, -20.4, 6], [1, -8.4, 6], [-1, -26.5, 4.9]]) {
    const g = new THREE.PlaneGeometry(1.5, 1.5); g.translate(0.75, -0.75, 0);
    const m = new THREE.Mesh(g, M.web);
    m.position.set(s * (CW - 0.02), y - 0.02, z);
    m.rotation.y = R(-0.35, 0.35);
    if (s > 0) m.scale.x = -1;
    scene.add(m);
  }

  // torches
  for (const [s, z, y] of [[-1, -7, 4.2], [1, -11, 4.2], [-1, -15, 4.2], [1, -19, 4.2], [-1, -27.6, 1.75]]) {
    const wallX = s * (z > -24 ? 1.82 : CW);
    addTorch(W, new THREE.Vector3(wallX - s * 0.38, y + 0.3, z), wallX, s, y, 7.5);
  }

  // ---------- door wall & raised stone door (z ≈ -34)
  {
    const sh = new THREE.Shape();
    sh.moveTo(-10, -2.5); sh.lineTo(-2, -2.5); sh.lineTo(-2, 1.5); sh.lineTo(2, 1.5); sh.lineTo(2, -2.5); sh.lineTo(10, -2.5); sh.lineTo(10, 8.5); sh.lineTo(-10, 8.5); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.8, bevelEnabled: false }); scaleUV(g, 1 / 3);
    const m = new THREE.Mesh(g, M.int); m.position.z = -34.4; m.castShadow = m.receiveShadow = true; scene.add(m);
    const door = boxB(-2.1, 2.1, -0.9, 3.3, -34.25, -33.75, M.door, 4.2);
    // door frame on corridor side
    boxB(-2.2, -1.9, -2.5, 1.5, -33.65, -33.45, M.int, 2); boxB(1.9, 2.2, -2.5, 1.5, -33.65, -33.45, M.int, 2);
    W.door = door;
    // light spilling under the door
    const spill = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.4), glowPlaneMaterial(new THREE.Color(1.0, 0.62, 0.25), 0.5, 'floor'));
    spill.rotation.x = -Math.PI / 2; spill.position.set(0, -2.48, -32.6); spill.renderOrder = 6; scene.add(spill);
    const gap = new THREE.Mesh(new THREE.PlaneGeometry(4, 1.6), glowPlaneMaterial(new THREE.Color(1.0, 0.7, 0.32), 0.45, 'gap'));
    gap.position.set(0, -1.7, -33.7); gap.renderOrder = 6; scene.add(gap);
    W.fx.spill = spill; W.fx.gap = gap;
    const gl = new THREE.PointLight(0xffa04a, 14, 14, 2); gl.position.set(0, -1.9, -35.6); scene.add(gl); W.doorLight = gl;
  }

  // ---------- treasure chamber (x -10..10, z -34.4..-56, y -2.5..8.5)
  const CZ = -45.2, IZ = -46;
  planeF(20, 21.6, M.floor, 2.4, 'py', 0, -2.5, CZ);
  planeF(21.6, 11, M.int, 3, 'px', -10, 3, CZ);
  planeF(21.6, 11, M.int, 3, 'nx', 10, 3, CZ);
  planeF(20, 11, M.int, 3, 'pz', 0, 3, -56);
  {
    const sh = new THREE.Shape(); sh.moveTo(-10, -10.8); sh.lineTo(10, -10.8); sh.lineTo(10, 10.8); sh.lineTo(-10, 10.8); sh.closePath();
    const hole = new THREE.Path(); hole.absarc(0, IZ - CZ, 1.8, 0, TAU, true); sh.holes.push(hole);
    const g = new THREE.ShapeGeometry(sh, 32); g.rotateX(Math.PI / 2); scaleUV(g, 1 / 3);
    const m = new THREE.Mesh(g, M.int); m.position.set(0, 8.5, CZ); m.castShadow = true; m.receiveShadow = true; scene.add(m);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.22, 8, 40), M.int); rim.rotation.x = Math.PI / 2; rim.position.set(0, 8.45, IZ); rim.castShadow = true; scene.add(rim);
    // hole shaft walls
    const sg = new THREE.CylinderGeometry(1.8, 1.8, 6, 32, 1, true); scaleUV(sg, 4, 2);
    const shaft = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ map: M.int.map, bumpMap: M.int.bumpMap, bumpScale: 3, roughness: 0.95, side: THREE.BackSide }));
    shaft.position.set(0, 11.5, IZ); scene.add(shaft);
    // vines dangling through the hole
    const vg = [];
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * TAU + R(-0.2, 0.2), r = R(1.4, 1.75), x = Math.cos(a) * r, z = IZ + Math.sin(a) * r, len = R(0.8, 3.6), pts = [];
      for (let k = 0; k <= 5; k++) { const s = k / 5; pts.push(new THREE.Vector3(x * (1 - 0.15 * s), 9.4 - len * s, z)); }
      vg.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, R(0.02, 0.045), 5, false));
    }
    const vm = new THREE.Mesh(mergeGeometries(vg), M.vine); vm.castShadow = true; scene.add(vm);
  }
  // wall glyph bands and base trim
  for (const s of [-1, 1]) {
    const g = new THREE.PlaneGeometry(21.6, 2.2); g.rotateY(s < 0 ? Math.PI / 2 : -Math.PI / 2); scaleUV(g, 21.6 / 3.2, 1, R(0, 1));
    const m = new THREE.Mesh(g, M.glyph); m.position.set(s * 9.98, 3.6, CZ); m.receiveShadow = true; scene.add(m);
    boxB(s * 10, s * 9.7, -2.5, -2.0, -55.9, -34.5, M.int, 2);
    boxB(s * 10, s * 9.75, 2.3, 2.5, -55.9, -34.5, M.int, 2);
    boxB(s * 10, s * 9.75, 4.7, 4.9, -55.9, -34.5, M.int, 2);
  }
  {
    const g = new THREE.PlaneGeometry(20, 2.2); scaleUV(g, 20 / 3.2, 1, R(0, 1));
    const m = new THREE.Mesh(g, M.glyph); m.position.set(0, 3.6, -55.98); m.receiveShadow = true; scene.add(m);
  }
  // columns
  {
    const cg = new THREE.CylinderGeometry(0.55, 0.62, 11, 18); scaleUV(cg, 1.2, 3.6);
    for (const z of [-38.5, -43.5, -48.5, -53.2]) for (const s of [-1, 1]) {
      const c = new THREE.Mesh(cg, M.int); c.position.set(s * 6.6, 3, z); c.castShadow = c.receiveShadow = true; scene.add(c);
      boxB(s * 6.6 - 0.8, s * 6.6 + 0.8, -2.5, -2.1, z - 0.8, z + 0.8, M.int, 2);
      boxB(s * 6.6 - 0.85, s * 6.6 + 0.85, 7.9, 8.5, z - 0.85, z + 0.85, M.int, 2);
    }
  }
  // giant mask on back wall
  {
    const zf = -56;
    boxB(-3.6, 3.6, 5.8, 6.5, zf, zf + 0.6, M.int, 2);
    for (const s of [-1, 1]) {
      boxB(s * 0.7, s * 2.9, 4.7, 5.6, zf, zf + 0.5, M.int, 2);
      boxB(s * 1.1, s * 2.5, 4.9, 5.4, zf + 0.45, zf + 0.55, M.dark, 2, scene, false);
      boxB(s * 3.3, s * 4.2, 3.6, 5.6, zf, zf + 0.5, M.int, 2);
    }
    boxB(-0.45, 0.45, 3.6, 5.6, zf, zf + 0.8, M.int, 2);
    boxB(-2.2, 2.2, 2.5, 3.3, zf, zf + 0.55, M.int, 2);
    boxB(-1.8, 1.8, 2.65, 3.15, zf + 0.5, zf + 0.6, M.dark, 2, scene, false);
  }
  // braziers
  for (const [x, z, it] of [[-4.4, -41.6, 13], [4.4, -41.6, 13], [-7.6, -54.2, 9], [7.6, -54.2, 9]]) {
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.22, 1.1, 10), M.bronze); stand.position.set(x, -1.95, z); stand.castShadow = true; scene.add(stand);
    const bowl = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0.05, 0), new THREE.Vector2(0.35, 0.05), new THREE.Vector2(0.55, 0.25), new THREE.Vector2(0.6, 0.38), new THREE.Vector2(0.55, 0.4)], 20), M.bronze);
    bowl.position.set(x, -1.45, z); bowl.castShadow = true; scene.add(bowl);
    addTorch(W, new THREE.Vector3(x, -0.85, z), null, 0, 0, it, 2.0);
  }
  // pedestal
  boxB(-1.7, 1.7, -2.5, -2.0, IZ - 1.7, IZ + 1.7, M.int, 2);
  boxB(-1.25, 1.25, -2.0, -1.5, IZ - 1.25, IZ + 1.25, M.int, 2);
  boxB(-0.85, 0.85, -1.5, -0.9, IZ - 0.85, IZ + 0.85, M.glyph, 1.7);

  buildIdol(W, new THREE.Vector3(0, -0.9, IZ));
  buildTreasure(W, IZ);

  // god ray through the ceiling hole
  {
    const spot = new THREE.SpotLight(0xfff0d2, 1500, 45, 0.185, 0.65, 2);
    spot.position.set(0, 18, IZ); spot.target.position.set(0, -2.5, IZ);
    spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.camera.near = 4; spot.shadow.camera.far = 30; spot.shadow.bias = -0.0003;
    scene.add(spot, spot.target); W.spot = spot;
    const mat = beamMaterial(new THREE.Color(1.0, 0.86, 0.6), 0.32);
    const g = new THREE.CylinderGeometry(1.72, 3.75, 11, 40, 1, true);
    const beam = new THREE.Mesh(g, mat); beam.position.set(0, 3, IZ); beam.renderOrder = 5; scene.add(beam); W.beamIn = mat;
    const fill = new THREE.PointLight(0xffd7a0, 1.6, 10, 2); fill.position.set(0, 2.5, IZ + 2.8); scene.add(fill); W.idolFill = fill;
  }
  // motes inside
  W.motesIn = motes(1500, () => rand() < 0.35 ? new THREE.Vector3(R(-2, 2), R(1.5, 6), R(-1.5, -33)) : (rand() < 0.5 ? new THREE.Vector3(R(-9, 9), R(-2.4, 8), R(-35, -55)) : new THREE.Vector3(R(-2.6, 2.6), R(-2.4, 8.4), IZ + R(-2.6, 2.6))), new THREE.Color(1.0, 0.8, 0.52), 0.022, 0.35, true);

  // falling dust & pebbles for the rumble beat
  {
    const N = 320, pos = new Float32Array(N * 3), seeds = [];
    for (let i = 0; i < N; i++) seeds.push({ x: R(-2, 2), z: R(-15.5, -11), d: R(0, 0.9), v: R(0.4, 1.2), dx: R(-0.2, 0.2) });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ map: T.dust, color: 0x5a4c3a, size: 0.11, transparent: true, depthWrite: false, opacity: 0 });
    const pts = new THREE.Points(g, mat); pts.frustumCulled = false; scene.add(pts);
    const peb = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.035, 0), M.int, 40);
    const pseeds = []; for (let i = 0; i < 40; i++) pseeds.push({ x: R(-1.6, 1.6), z: R(-14.5, -11.5), d: R(0, 0.7), s: R(0.5, 1.6), r: R(0, 6) });
    peb.frustumCulled = false; scene.add(peb);
    W.fx.dust = { pts, mat, seeds, pos, peb, pseeds };
  }
  return W;
}

// ---------------------------------------------------------------- helpers: torches, beams, motes
const FLAME_SPRITES = [];
function addTorch(W, p, wallX, side, y, intensity, scale = 1) {
  const { M, T } = W;
  if (wallX !== null) {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 6), M.bronze);
    br.position.set(wallX - side * 0.2, y + 0.02, p.z); br.rotation.z = side * 0.9; scene.add(br);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.06, 0.2, 10), M.bronze);
    cup.position.set(p.x, y + 0.2, p.z); scene.add(cup);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.3, 0.2), M.bronze); plate.position.set(wallX - side * 0.02, y, p.z); scene.add(plate);
  }
  const mk = (map, color, sx, sy, op = 1) => {
    const m = new THREE.SpriteMaterial({ map, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: op });
    const s = new THREE.Sprite(m); s.scale.set(sx * scale, sy * scale, 1); s.position.copy(p); scene.add(s); return s;
  };
  const halo = mk(T.glow, new THREE.Color(0.9, 0.36, 0.1), 1.9, 1.9, 0.32);
  const flame = mk(T.flame, new THREE.Color(2.6, 1.25, 0.42), 0.34, 0.62);
  const core = mk(T.flame, new THREE.Color(3.2, 2.3, 1.2), 0.15, 0.3);
  flame.position.y += 0.08 * scale; core.position.y += 0.02 * scale;
  const light = new THREE.PointLight(0xff9a45, intensity, 16, 2);
  light.position.copy(p).add(new THREE.Vector3(-side * 0.15, 0.1, 0));
  scene.add(light);
  W.torches.push({ light, halo, flame, core, base: intensity, seed: R(0, 100), scale, p: p.clone() });
}

function beamMaterial(color, opacity) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: color }, uOpacity: { value: opacity }, uTime: { value: 0 } },
    vertexShader: `varying vec3 vN; varying vec3 vV; varying vec2 vUv;
      void main(){ vUv=uv; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vV=-mv.xyz; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uOpacity; uniform float uTime; varying vec3 vN; varying vec3 vV; varying vec2 vUv;
      void main(){
        float f = abs(dot(normalize(vN), normalize(vV)));
        f = pow(f, 2.2);
        float h = vUv.y;
        float streak = 0.65 + 0.35*sin(vUv.x*47.0 + uTime*0.35)*sin(vUv.x*19.0 - uTime*0.21 + h*3.0);
        float a = f * streak * uOpacity * smoothstep(0.0, 0.12, h) * (0.35 + 0.65*h) * smoothstep(1.0, 0.94, h);
        gl_FragColor = vec4(uColor*a, a);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
}
function glowPlaneMaterial(color, opacity, mode) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: color }, uOpacity: { value: opacity }, uTime: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 uColor; uniform float uOpacity; uniform float uTime; varying vec2 vUv;
      void main(){
        float sx = smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x);
        ${mode === 'floor' ? 'float a = pow(vUv.y, 2.6) * sx;' : 'float a = smoothstep(0.0,0.5,vUv.y)*smoothstep(1.0,0.6,vUv.y)*sx*0.6;'}
        a *= uOpacity * (0.92 + 0.08*sin(uTime*7.0));
        gl_FragColor = vec4(uColor*a, a);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
}
const MOTE_MATS = [];
function motes(n, gen, color, size, opacity, beamBoost = false) {
  const pos = new Float32Array(n * 3), seed = new Float32Array(n);
  for (let i = 0; i < n; i++) { const p = gen(); pos.set([p.x, p.y, p.z], i * 3); seed[i] = rand(); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uScale: { value: 500 }, uSize: { value: size }, uColor: { value: color }, uOpacity: { value: opacity }, uBeam: { value: beamBoost ? 1 : 0 } },
    vertexShader: `attribute float aSeed; uniform float uTime, uScale, uSize, uBeam; varying float vA;
      void main(){
        vec3 p = position; float s = aSeed*6.2831;
        p.x += sin(uTime*0.23 + s)*0.35 + sin(uTime*0.11 + s*3.0)*0.2;
        p.y += sin(uTime*0.17 + s*1.7)*0.3 - fract(uTime*0.01 + aSeed)*0.0;
        p.z += cos(uTime*0.19 + s*2.3)*0.35;
        vec4 mv = modelViewMatrix*vec4(p,1.0);
        gl_Position = projectionMatrix*mv;
        float d = -mv.z;
        gl_PointSize = uSize*(0.5+aSeed)*uScale/max(d,0.1);
        vA = (0.45+0.55*sin(uTime*1.1 + s*3.0)) * smoothstep(0.25, 1.2, d);
        if (uBeam > 0.5) { float r = length(p.xz - vec2(0.0, -46.0)); float inB = smoothstep(3.2, 1.6, r - (p.y+2.5)*0.0); vA *= mix(0.2, 3.0, inB); }
      }`,
    fragmentShader: `uniform vec3 uColor; uniform float uOpacity; varying float vA;
      void main(){ float d = length(gl_PointCoord-0.5); float a = smoothstep(0.5, 0.0, d)*vA*uOpacity; gl_FragColor = vec4(uColor*a, a); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const p = new THREE.Points(g, mat); p.frustumCulled = false; scene.add(p);
  MOTE_MATS.push(mat); return mat;
}

// ---------------------------------------------------------------- idol & treasure
function buildIdol(W, base) {
  const { M } = W;
  const g = new THREE.Group(); g.position.copy(base); scene.add(g);
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz);
    m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
  };
  const gold = M.gold, dark = M.dark;
  const bx = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  // seated base: crossed legs, knees, plinth
  add(bx(0.95, 0.08, 0.7), gold, 0, 0.04, 0);
  add(bx(0.84, 0.2, 0.58), gold, 0, 0.18, 0.02);
  for (const s of [-1, 1]) {
    add(new THREE.SphereGeometry(0.14, 20, 12), gold, s * 0.27, 0.27, 0.2, 0, 0, 0, 1.15, 0.75, 1.0);
    // arms: shoulder -> elbow -> hand resting on knee
    const arm = new THREE.CatmullRomCurve3([new THREE.Vector3(s * 0.31, 0.72, -0.02), new THREE.Vector3(s * 0.38, 0.52, 0.06), new THREE.Vector3(s * 0.31, 0.36, 0.2), new THREE.Vector3(s * 0.25, 0.33, 0.27)]);
    add(new THREE.TubeGeometry(arm, 16, 0.062, 10, false), gold, 0, 0, 0);
    add(bx(0.13, 0.07, 0.12), gold, s * 0.24, 0.33, 0.3);
    // ear spools
    add(new THREE.CylinderGeometry(0.085, 0.085, 0.05, 20), gold, s * 0.255, 1.0, 0.0, 0, 0, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.04, 0.04, 0.06, 12), dark, s * 0.27, 1.0, 0.0, 0, 0, Math.PI / 2);
  }
  // torso (faceted), collar, chest plate
  add(new THREE.CylinderGeometry(0.25, 0.33, 0.5, 8), gold, 0, 0.5, 0, 0, Math.PI / 8, 0, 1, 1, 0.72);
  add(bx(0.7, 0.1, 0.3), gold, 0, 0.74, -0.01);
  add(new THREE.TorusGeometry(0.17, 0.035, 8, 24), gold, 0, 0.74, 0.04, Math.PI / 2 - 0.35, 0, 0, 1.2, 1, 1);
  add(bx(0.28, 0.16, 0.04), gold, 0, 0.56, 0.22);
  add(new THREE.CylinderGeometry(0.11, 0.13, 0.12, 12), gold, 0, 0.8, 0);
  // head: broad, flat-faced
  add(bx(0.44, 0.38, 0.32), gold, 0, 1.0, 0);
  add(bx(0.5, 0.07, 0.1), gold, 0, 1.11, 0.15);                  // heavy brow
  for (const s of [-1, 1]) add(bx(0.13, 0.07, 0.03), dark, s * 0.1, 1.045, 0.155); // eye sockets
  add(bx(0.09, 0.13, 0.09), gold, 0, 0.98, 0.18);                 // nose
  add(bx(0.3, 0.05, 0.02), dark, 0, 0.88, 0.162);                 // mouth
  add(bx(0.36, 0.035, 0.05), gold, 0, 0.91, 0.16);                // upper lip
  for (const s of [-1, 1]) add(new THREE.ConeGeometry(0.018, 0.06, 6), gold, s * 0.085, 0.875, 0.17, Math.PI); // fangs
  // headdress
  add(bx(0.52, 0.09, 0.36), gold, 0, 1.23, 0);
  add(new THREE.CylinderGeometry(0.56, 0.56, 0.04, 36, 1, false, -Math.PI / 2, Math.PI), gold, 0, 1.24, -0.15, -Math.PI / 2, 0, 0);
  add(new THREE.CylinderGeometry(0.4, 0.4, 0.05, 30, 1, false, -Math.PI / 2, Math.PI), gold, 0, 1.24, -0.11, -Math.PI / 2, 0, 0);
  for (let k = 0; k < 11; k++) {
    const a = -Math.PI / 2 + (k + 0.5) / 11 * Math.PI;
    add(bx(0.045, 0.2, 0.05), gold, Math.sin(a) * 0.6, 1.24 + Math.cos(a) * 0.6, -0.14, 0, 0, -a);
  }
  add(bx(0.14, 0.14, 0.06), gold, 0, 1.34, 0.17, 0, 0, Math.PI / 4);
  // gem eyes & offering orb
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0xff2030, emissive: 0xff1020, emissiveIntensity: 0.6, roughness: 0.05, metalness: 0.1, envMap: envTex, envMapIntensity: 1.5, flatShading: true });
  for (const s of [-1, 1]) add(new THREE.OctahedronGeometry(0.03, 0), eyeMat, s * 0.1, 1.045, 0.172, 0, 0, 0, 1.4, 0.8, 0.6);
  const orbMat = new THREE.MeshStandardMaterial({ color: 0x1a9a60, emissive: 0x10ff70, emissiveIntensity: 0.12, roughness: 0.05, metalness: 0.1, envMap: envTex, envMapIntensity: 1.2 });
  add(new THREE.IcosahedronGeometry(0.075, 2), orbMat, 0, 0.36, 0.3);
  W.eyeMat = eyeMat; W.orbMat = orbMat;
  W.eyeGlints = [-1, 1].map(s => {
    const m = new THREE.SpriteMaterial({ map: W.T.star, color: new THREE.Color(3, 1.2, 1.0), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
    const sp = new THREE.Sprite(m); sp.position.set(base.x + s * 0.1, base.y + 1.045, base.z + 0.2); sp.scale.setScalar(0.001); scene.add(sp); return sp;
  });
}

function buildTreasure(W, IZ) {
  const { M } = W;
  const FY = -2.5;
  const coins = [];
  const up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e = new THREE.Euler(), m4 = new THREE.Matrix4();
  const addCoin = (p, n, parentMatrix) => {
    q.setFromUnitVectors(up, n);
    q2.setFromAxisAngle(up, R(0, TAU)); q.multiply(q2);
    e.set(R(-0.45, 0.45), 0, R(-0.45, 0.45)); q2.setFromEuler(e); q.multiply(q2);
    m4.compose(p, q, new THREE.Vector3().setScalar(R(0.85, 1.15)));
    if (parentMatrix) m4.premultiply(parentMatrix);
    coins.push(m4.clone());
  };
  const hemi = new THREE.SphereGeometry(1, 28, 12, 0, TAU, 0, Math.PI / 2);
  const heapTops = [];
  const heap = (cx, cz, Rx, H, baseY, { Rz = Rx, parent = scene, parentMatrix = null, density = 230 } = {}) => {
    const core = new THREE.Mesh(hemi, M.goldHeap); core.scale.set(Rx * 0.97, H * 0.95, Rz * 0.97); core.position.set(cx, baseY, cz);
    core.receiveShadow = true; core.castShadow = true; parent.add(core);
    const n = Math.round(Rx * Rz * density);
    for (let i = 0; i < n; i++) {
      const a = R(0, TAU), rr = Math.sqrt(rand()) * 1.03, lx = Math.cos(a) * rr, lz = Math.sin(a) * rr, hh = Math.sqrt(Math.max(0, 1 - rr * rr));
      const p = new THREE.Vector3(cx + lx * Rx, baseY + H * hh + 0.008, cz + lz * Rz);
      const n3 = new THREE.Vector3(lx / Rx, hh / H, lz / Rz).normalize().lerp(up, 0.35).normalize();
      addCoin(p, n3, parentMatrix);
      if (!parentMatrix && rr < 0.7 && rand() < 0.05) heapTops.push(p.clone());
    }
  };
  for (const [cx, cz, r, h] of [[-2.6, -47.6, 1.6, 0.7], [2.8, -47.2, 1.8, 0.85], [-1.5, -49.9, 1.4, 0.55], [1.8, -50.3, 1.5, 0.62], [-6.0, -52.6, 2.3, 1.1],
    [5.8, -53.0, 2.5, 1.25], [-5.4, -41.2, 1.3, 0.45], [6.1, -42.4, 1.5, 0.55], [0, -53.6, 2.0, 0.85], [1.6, -44.1, 0.8, 0.26], [-1.4, -43.9, 0.7, 0.22], [-3.0, -45.0, 0.9, 0.3], [3.4, -44.6, 1.0, 0.34]])
    heap(cx, cz, r, h, FY);
  // scattered loose coins
  for (let i = 0; i < 380; i++) {
    const a = R(0, TAU), r = R(1.6, 8), x = Math.cos(a) * r, z = IZ + Math.sin(a) * r * 1.1;
    if (z > -35 || Math.abs(x) > 9.5 || z < -55.5) continue;
    addCoin(new THREE.Vector3(x, FY + 0.01, z), up.clone(), null);
  }
  // chests
  const chest = (x, z, ry) => {
    const g = new THREE.Group(); g.position.set(x, FY, z); g.rotation.y = ry; scene.add(g);
    boxB(-0.6, 0.6, 0, 0.6, -0.4, 0.4, M.wood, 1, g);
    for (const s of [-1, 1]) { boxB(s * 0.5, s * 0.63, -0.01, 0.62, -0.42, 0.42, M.gold, 1, g); boxB(-0.62, 0.62, 0.52, 0.62, s * 0.36, s * 0.42, M.gold, 1, g); }
    const pivot = new THREE.Group(); pivot.position.set(0, 0.6, -0.4); g.add(pivot);
    const lg = new THREE.CylinderGeometry(0.4, 0.4, 1.2, 18, 1, false, 0, Math.PI); lg.rotateZ(Math.PI / 2);
    const lid = new THREE.Mesh(lg, M.wood); lid.position.set(0, 0, 0.4); lid.castShadow = true; pivot.add(lid);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.415, 0.415, 0.1, 18, 1, true, 0, Math.PI).rotateZ(Math.PI / 2), M.gold);
    for (const s of [-0.45, 0.45]) { const b = band.clone(); b.position.set(s, 0, 0.4); pivot.add(b); }
    pivot.rotation.x = -1.95;
    g.updateMatrixWorld(true);
    heap(0, 0, 0.56, 0.26, 0.5, { Rz: 0.37, parent: g, parentMatrix: g.matrixWorld, density: 380 });
  };
  chest(-3.9, -44.2, 0.55); chest(4.3, -49.6, -0.6); chest(-3.3, -51.6, 0.25);
  const coinGeo = new THREE.CylinderGeometry(0.062, 0.062, 0.014, 12);
  const coinMesh = new THREE.InstancedMesh(coinGeo, M.gold, coins.length);
  coins.forEach((m, i) => coinMesh.setMatrixAt(i, m));
  coinMesh.receiveShadow = true; scene.add(coinMesh);
  // vases & goblets
  const vaseGeo = new THREE.LatheGeometry([[0, 0], [0.12, 0], [0.17, 0.06], [0.23, 0.2], [0.21, 0.36], [0.11, 0.46], [0.08, 0.53], [0.13, 0.61], [0.12, 0.63]].map(([r, y]) => new THREE.Vector2(r, y)), 26);
  const gobGeo = new THREE.LatheGeometry([[0, 0], [0.1, 0], [0.1, 0.02], [0.025, 0.05], [0.025, 0.16], [0.11, 0.22], [0.13, 0.32], [0.12, 0.32]].map(([r, y]) => new THREE.Vector2(r, y)), 22);
  M.goldDS = M.gold.clone(); M.goldDS.side = THREE.DoubleSide;
  for (const [x, z, s, tip, geo] of [[-4.7, -47.4, 1.2, 0, vaseGeo], [4.9, -45.4, 1.0, 0, vaseGeo], [-1.0, -52.1, 1.3, 0, vaseGeo], [3.6, -52.4, 1.1, 1.4, vaseGeo], [-7.6, -46.4, 1.5, 0, vaseGeo], [7.6, -48.2, 1.4, 0, vaseGeo],
    [1.1, -43.0, 1.0, 0, gobGeo], [-0.9, -43.2, 1.0, 1.5, gobGeo], [2.2, -45.6, 1.1, 0, gobGeo], [-2.1, -46.0, 1.0, 0, gobGeo], [5.2, -43.6, 1.2, 0, gobGeo]]) {
    const m = new THREE.Mesh(geo, M.goldDS); m.scale.setScalar(s);
    m.position.set(x, -2.5 + (tip ? 0.18 * s : 0), z); m.rotation.set(0, R(0, TAU), tip); m.rotateZ(0);
    m.castShadow = true; m.receiveShadow = true; scene.add(m);
  }
  // gems
  const gemGeo = new THREE.OctahedronGeometry(0.07, 0);
  for (const c of [0xff1840, 0x18ff78, 0x2a6bff, 0xb44dff]) {
    const mat = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.45, roughness: 0.06, metalness: 0.2, envMap: envTex, envMapIntensity: 1.4, flatShading: true });
    const n = 16, im = new THREE.InstancedMesh(gemGeo, mat, n);
    for (let i = 0; i < n; i++) {
      const p = heapTops[Math.floor(rand() * heapTops.length)].clone().add(new THREE.Vector3(R(-0.1, 0.1), 0.03, R(-0.1, 0.1)));
      e.set(R(0, 3), R(0, 3), R(0, 3)); q.setFromEuler(e); m4.compose(p, q, new THREE.Vector3(1, R(1, 1.5), 1).multiplyScalar(R(0.8, 1.5)));
      im.setMatrixAt(i, m4);
    }
    scene.add(im);
  }
  // glints
  for (let i = 0; i < 60; i++) {
    const p = heapTops[Math.floor(rand() * heapTops.length)];
    const m = new THREE.SpriteMaterial({ map: W.T.star, color: new THREE.Color(2.4, 2.0, 1.3), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
    const s = new THREE.Sprite(m); s.position.copy(p).add(new THREE.Vector3(0, 0.03, 0)); scene.add(s);
    W.glints.push({ s, ph: R(0, TAU), w: R(1.2, 2.6), size: R(0.18, 0.34) });
  }
}

// ---------------------------------------------------------------- camera choreography
const KEYS = [
  [0.0, [4.2, 1.15, 32.0], [1.2, 2.6, 0]],
  [2.0, [2.7, 1.5, 24.5], [0.4, 3.8, 0]],
  [4.0, [1.0, 2.1, 15.5], [0, 5.8, 0]],
  [5.7, [0.25, 2.9, 7.2], [0, 3.8, -4]],
  [7.1, [0, 3.1, 0.6], [0, 3.1, -10]],
  [8.7, [0.3, 3.1, -5.2], [-2.2, 3.3, -9.5]],
  [10.2, [0.1, 3.05, -9.6], [0.9, 3.3, -18]],
  [11.3, [0, 2.95, -11.4], [0.3, 5.3, -15]],
  [12.6, [0, 3.05, -15.4], [0, 2.5, -26]],
  [14.0, [0, 2.95, -21.8], [0, -0.2, -33]],
  [15.3, [0, 0.85, -28.3], [0, -1.6, -36]],
  [16.3, [0, -1.45, -33.1], [0, -1.3, -40]],
  [17.3, [0.25, -1.2, -36.6], [0, 0.2, -46]],
  [18.6, [1.6, -0.15, -40.8], [0, 0.2, -46]],
  [20.0, [0.8, 0.22, -42.95], [0, -0.1, -46]],
].map(([t, p, q]) => ({ t, p: new THREE.Vector3(...p), q: new THREE.Vector3(...q) }));
for (const f of ['p', 'q']) KEYS.forEach((k, i) => {
  const v = new THREE.Vector3();
  if (i === 0) v.subVectors(KEYS[1][f], k[f]).divideScalar(KEYS[1].t - k.t);
  else if (i === KEYS.length - 1) v.subVectors(k[f], KEYS[i - 1][f]).divideScalar(k.t - KEYS[i - 1].t).multiplyScalar(0.4);
  else v.subVectors(KEYS[i + 1][f], KEYS[i - 1][f]).divideScalar(KEYS[i + 1].t - KEYS[i - 1].t);
  k['m' + f] = v;
});
function hermite(t, f, out) {
  let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1].t) i++;
  const a = KEYS[i], b = KEYS[i + 1], h = b.t - a.t, s = clamp((t - a.t) / h, 0, 1);
  const s2 = s * s, s3 = s2 * s;
  return out.copy(a[f]).multiplyScalar(2 * s3 - 3 * s2 + 1).addScaledVector(a['m' + f], (s3 - 2 * s2 + s) * h)
    .addScaledVector(b[f], -2 * s3 + 3 * s2).addScaledVector(b['m' + f], (s3 - s2) * h);
}
function track(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) if (t <= keys[i + 1][0]) { const s = smooth(keys[i][0], keys[i + 1][0], t); return lerp(keys[i][1], keys[i + 1][1], s); }
  return keys[keys.length - 1][1];
}
const FOV = [[0, 52], [4, 47], [7.1, 56], [11.3, 60], [14, 54], [16.3, 63], [17.3, 54], [20, 37]];
const ROLL = [[0, 0], [2, 0.015], [4, -0.01], [7, 0], [9, 0.012], [10.6, 0.035], [11.6, -0.02], [13, 0], [15.3, -0.012], [16.3, 0.05], [17.5, -0.015], [20, 0]];
const SHAKE = [[0, 0.03], [7, 0.026], [10.4, 0.026], [10.6, 0.1], [11.9, 0.03], [16.5, 0.03], [17.5, 0.012], [20, 0.004]];

// ---------------------------------------------------------------- post-processing
let composer, bloom, finalPass;
function setupPost() {
  const rt = new THREE.WebGLRenderTarget(16, 9, { type: THREE.HalfFloatType, samples: 4 });
  composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  bloom = new UnrealBloomPass(new THREE.Vector2(1280, 720), 0.45, 0.55, 0.9);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  finalPass = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uFade: { value: 1 }, uRes: { value: new THREE.Vector2(1280, 720) } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime, uFade; uniform vec2 uRes; varying vec2 vUv;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
      void main(){
        vec2 d = vUv - 0.5;
        vec3 c;
        c.r = texture2D(tDiffuse, vUv - d*0.0035).r;
        c.g = texture2D(tDiffuse, vUv).g;
        c.b = texture2D(tDiffuse, vUv + d*0.0035).b;
        float v = 1.0 - smoothstep(0.32, 0.9, length(d*vec2(1.0, 0.82))*1.12);
        c *= mix(0.32, 1.0, v);
        float g = hash(floor(vUv*uRes) + fract(uTime*7.31)*91.7) - 0.5;
        c += g * 0.045 * (1.0 - dot(c, vec3(0.3)) * 0.6);
        c *= uFade;
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  composer.addPass(finalPass);
}

function resize() {
  const Wd = window.innerWidth, Ht = window.innerHeight;
  let w = Wd, h = Math.round(Wd * 9 / 16);
  if (h > Ht) { h = Ht; w = Math.round(Ht * 16 / 9); }
  stage.style.width = w + 'px'; stage.style.height = h + 'px';
  stage.style.setProperty('--w', w + 'px');
  renderer.setSize(w, h);
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.setSize(w, h);
  finalPass.uniforms.uRes.value.set(w * renderer.getPixelRatio(), h * renderer.getPixelRatio());
}

// ---------------------------------------------------------------- per-frame update
const camPos = new THREE.Vector3(), camTgt = new THREE.Vector3(), shakeV = new THREE.Vector3();
let W;
function update(t, absT) {
  hermite(t, 'p', camPos); hermite(t, 'q', camTgt);
  const amp = track(SHAKE, t);
  const rum = smooth(10.4, 10.6, t) * (1 - smooth(11.2, 12.3, t));
  shakeV.set(
    Math.sin(t * 1.3) * 0.6 + Math.sin(t * 2.9 + 1) * 0.3 + Math.sin(t * 7.1 + 2) * 0.1,
    Math.sin(t * 1.7 + 0.5) * 0.6 + Math.sin(t * 3.7 + 2) * 0.3 + Math.sin(t * 8.3) * 0.1,
    Math.sin(t * 1.1 + 2.2) * 0.5).multiplyScalar(amp);
  shakeV.x += rum * 0.05 * (Math.sin(t * 37) + Math.sin(t * 53 + 1)) * 0.5;
  shakeV.y += rum * 0.05 * (Math.sin(t * 41 + 2) + Math.sin(t * 61)) * 0.5;
  camera.position.copy(camPos).add(shakeV);
  camTgt.addScaledVector(shakeV, 1.6);
  camera.lookAt(camTgt);
  camera.rotateZ(track(ROLL, t) + rum * 0.01 * Math.sin(t * 29));
  camera.fov = track(FOV, t); camera.updateProjectionMatrix();

  // exterior → interior blend
  const z = camera.position.z;
  const out = smooth(-5, 4, z);
  const room = smooth(-33, -37.5, z);
  W.sun.intensity = 3.2 * out; W.hemi.intensity = 1.4 * out;
  W.amb.intensity = lerp(0.35, 0.22, room);
  scene.fog.color.copy(FOG_OUT).lerp(FOG_IN, 1 - out).lerp(FOG_ROOM, room);
  scene.fog.density = lerp(0.02, 0.05, 1 - out) - room * 0.022;
  renderer.toneMappingExposure = lerp(1.0, 1.3, 1 - out) - room * 0.12;
  W.beamsOut.forEach(m => { m.uniforms.uOpacity.value = 0.11 * out; m.uniforms.uTime.value = absT; });
  W.pollen.uniforms.uOpacity.value = 0.5 * out;

  // torches flicker (+ dip during rumble)
  const dip = 1 - 0.55 * rum * (0.5 + 0.5 * Math.sin(absT * 31));
  for (const tc of W.torches) {
    const s = tc.seed, T = absT;
    const f = 0.82 + 0.1 * Math.sin(T * 11.3 + s) + 0.06 * Math.sin(T * 23.7 + s * 2.1) + 0.04 * Math.sin(T * 47.1 + s * 3.3);
    const k = f * (tc.light.position.z < -34 ? 1 : dip);
    tc.light.intensity = tc.base * k;
    const sc = tc.scale;
    tc.flame.scale.set(0.34 * sc * (0.9 + 0.12 * Math.sin(T * 17 + s)), 0.62 * sc * k * (0.9 + 0.15 * Math.sin(T * 13 + s * 1.3)), 1);
    tc.core.scale.set(0.15 * sc, 0.3 * sc * k, 1);
    tc.flame.position.x = tc.p.x + Math.sin(T * 9 + s) * 0.015 * sc;
    tc.halo.material.opacity = 0.3 * k;
  }
  W.doorLight.intensity = 14 * (0.9 + 0.1 * Math.sin(absT * 5.3));
  W.fx.spill.material.uniforms.uTime.value = absT;
  W.fx.gap.material.uniforms.uTime.value = absT;
  W.fx.gap.material.uniforms.uOpacity.value = 0.45 * smooth(-33.55, -32.6, z);

  // treasure room reveal
  const reveal = smooth(16.0, 18.2, t);
  W.spot.intensity = 1500 * (0.8 + 0.2 * reveal);
  W.beamIn.uniforms.uTime.value = absT;
  W.beamIn.uniforms.uOpacity.value = 0.3 * (0.75 + 0.25 * reveal);
  const eyes = smooth(18.7, 19.5, t);
  W.eyeMat.emissiveIntensity = 0.6 + 5 * eyes;
  W.orbMat.emissiveIntensity = 0.12 + 0.08 * Math.sin(absT * 1.7);
  W.eyeGlints.forEach((g, i) => { const k = smooth(18.9, 19.35, t) * (1 - smooth(19.45, 19.95, t) * 0.5); g.scale.setScalar(0.001 + k * (0.3 + 0.03 * Math.sin(absT * 9 + i))); g.material.rotation = absT * 0.4; });
  for (const gl of W.glints) {
    const v = Math.pow(Math.max(0, Math.sin(absT * gl.w + gl.ph)), 14);
    gl.s.scale.setScalar(0.001 + v * gl.size); gl.s.material.rotation = gl.ph;
  }

  // rumble: falling dust and pebbles
  const D = W.fx.dust, tau0 = t - 10.45;
  D.mat.opacity = tau0 > 0 ? 0.85 * (1 - smooth(1.6, 3.2, tau0)) : 0;
  for (let i = 0; i < D.seeds.length; i++) {
    const sd = D.seeds[i], tt = Math.max(0, tau0 - sd.d);
    const y = tau0 > sd.d ? 6 - sd.v * tt - 0.6 * tt * tt : 6.5;
    D.pos[i * 3] = sd.x + sd.dx * tt; D.pos[i * 3 + 1] = Math.max(1.52, y); D.pos[i * 3 + 2] = sd.z;
  }
  D.pts.geometry.attributes.position.needsUpdate = true;
  const pm = new THREE.Matrix4(), pq = new THREE.Quaternion(), pe = new THREE.Euler(), pp = new THREE.Vector3(), ps = new THREE.Vector3();
  D.pseeds.forEach((sd, i) => {
    const tt = Math.max(0, tau0 - sd.d);
    const y = tau0 > sd.d ? Math.max(1.53, 5.95 - 4.9 * tt * tt) : 6.3;
    pp.set(sd.x, y, sd.z); pe.set(sd.r + tt * 5, sd.r, 0); pq.setFromEuler(pe); ps.setScalar(sd.s);
    pm.compose(pp, pq, ps); D.peb.setMatrixAt(i, pm);
  });
  D.peb.instanceMatrix.needsUpdate = true;

  for (const m of MOTE_MATS) { m.uniforms.uTime.value = absT; m.uniforms.uScale.value = renderer.domElement.height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)); }

  // title & fades
  titleEl.style.opacity = (smooth(0.9, 1.9, t) * (1 - smooth(3.7, 4.7, t))).toFixed(3);
  finalPass.uniforms.uFade.value = smooth(0, 0.8, t) * (1 - smooth(19.45, 20, t));
  finalPass.uniforms.uTime.value = absT;
}

// ---------------------------------------------------------------- boot
function boot() {
  W = buildWorld();
  setupPost();
  resize();
  window.addEventListener('resize', resize);
  update(FREEZE ?? 0.01, 0);
  renderer.compile(scene, camera);
  loadingEl.remove();
  const start = performance.now();
  renderer.setAnimationLoop(() => {
    const absT = (performance.now() - start) / 1000;
    const t = FREEZE ?? (absT % DURATION);
    update(t, FREEZE ?? absT);
    composer.render();
  });
}
setTimeout(boot, 30);
