// 비 내리는 밤 — 제7구역 뒷골목
// three.js r160, 20초 루프. 모든 에셋(텍스처·모델)은 코드로 절차 생성.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

const LOOP = 20;
const qs = new URLSearchParams(location.search);
const FIXED_T = qs.has('t') ? parseFloat(qs.get('t')) : null; // 디버그용: ?t=8 로 특정 시점 고정

const HALF = 3.2;          // 골목 반폭 (m)
const Z_FRONT = 18, Z_BACK = -64;
const FOG_DENSITY = 0.019;
const GROUND = { x0: -20, x1: 20, z0: -80, z1: 18 };

// ---------------------------------------------------------------- utils
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20891);
const R = (a, b) => a + (b - a) * rand();
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const hash1 = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
function hexToRgb(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function lighten(hex, a) { const c = hexToRgb(hex); return `rgb(${c.map(v => Math.round(v + (255 - v) * a)).join(',')})`; }

function makeNoise(seed) {
  const r = mulberry32(seed);
  const perm = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  const p = new Uint8Array(512); for (let i = 0; i < 512; i++) p[i] = perm[i & 255];
  const vals = new Float32Array(256); for (let i = 0; i < 256; i++) vals[i] = r();
  function n2(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const X = xi & 255, Y = yi & 255;
    const a = vals[p[p[X] + Y]], b = vals[p[p[X + 1] + Y]], c = vals[p[p[X] + Y + 1]], d = vals[p[p[X + 1] + Y + 1]];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, o = 4) { let s = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < o; i++) { s += a * n2(x * f, y * f); n += a; a *= 0.5; f *= 2.03; } return s / n; }
  return { n2, fbm };
}
const noise = makeNoise(77);

const FONT = {
  BH: '"Black Han Sans", "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif',
  DH: '"Do Hyeon", "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif',
};

// ---------------------------------------------------------------- 렌더러 / 스테이지
const stage = document.getElementById('stage');
const card = document.getElementById('card');
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
const PR = Math.min(window.devicePixelRatio || 1, 1.5);
renderer.setPixelRatio(PR);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const FOG_COLOR = new THREE.Color().setRGB(0.030, 0.024, 0.050);
scene.fog = new THREE.FogExp2(FOG_COLOR, FOG_DENSITY);
scene.background = FOG_COLOR.clone();

const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.05, 700);

// 캔버스에 한글을 그리기 전에 웹폰트를 먼저 받아 둔다 (실패/지연 시 시스템 글꼴로 대체)
{
  const all = '라멘호텔청운바고독전당포사이버의원노래방영업중출입금지약국만두24시환전기억수리여관심야식당제7구역편의점'
    + '당구장피시방부동산치킨국밥사진관전자상가세탁점집한의원고시원중고폰오락실양복점열쇠문신수선술집다방인력소이발안경'
    + '새로운기억,당신이식클리닉·3층음료뒷골목새벽2시47분비';
  try {
    await Promise.race([
      Promise.all([document.fonts.load('64px "Black Han Sans"', all), document.fonts.load('64px "Do Hyeon"', all)]),
      new Promise(r => setTimeout(r, 4000)),
    ]);
  } catch (e) { /* 무시 */ }
}

// ---------------------------------------------------------------- 재질 공용
const metalDark = new THREE.MeshStandardMaterial({ color: 0x1b1c20, roughness: 0.5, metalness: 0.6 });
const metalMid = new THREE.MeshStandardMaterial({ color: 0x3a3c42, roughness: 0.45, metalness: 0.5 });
const blackMat = new THREE.MeshStandardMaterial({ color: 0x050507, roughness: 0.6, metalness: 0.0 });
const cableMat = new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 0.4, metalness: 0.2 });
const hdr = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });

// ---------------------------------------------------------------- 텍스처: 건물 외벽
function facadeMaterial(seed, base, litChance) {
  const S = 1024, cols = 8, rows = 8, tw = S / cols, th = S / rows;
  const r = mulberry32(seed);
  const [cc, c] = mkCanvas(S, S), [ce, e] = mkCanvas(S, S), [cr, ro] = mkCanvas(S, S);
  c.fillStyle = `rgb(${base.join(',')})`; c.fillRect(0, 0, S, S);
  e.fillStyle = '#000'; e.fillRect(0, 0, S, S);
  ro.fillStyle = 'rgb(215,215,215)'; ro.fillRect(0, 0, S, S);
  for (let i = 0; i < 9000; i++) {
    const v = r() < 0.5 ? 0 : 255; c.fillStyle = `rgba(${v},${v},${v},${0.02 + r() * 0.05})`;
    const s = 1 + r() * 3; c.fillRect(r() * S, r() * S, s, s);
  }
  // 패널 이음새
  c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 2;
  for (let x = 0; x < S; x += tw / 2) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, S); c.stroke(); }
  // 빗물 얼룩
  for (let i = 0; i < 170; i++) {
    const x = r() * S, y = r() * S, w = 2 + r() * 12, h = 40 + r() * 300;
    const gr = c.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, 'rgba(0,0,0,0.38)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = gr; c.fillRect(x, y, w, h);
    ro.fillStyle = 'rgba(90,90,90,0.35)'; ro.fillRect(x, y, w, h);
  }
  const palette = [[255, 168, 90], [255, 205, 150], [140, 200, 255], [255, 90, 190], [110, 255, 210]];
  for (let ty = 0; ty < rows; ty++) for (let tx = 0; tx < cols; tx++) {
    const x = tx * tw, y = ty * th;
    c.fillStyle = 'rgba(0,0,0,0.4)'; c.fillRect(x, y + th - 10, tw, 7);
    c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(x, y + th - 12, tw, 2);
    for (let k = 0; k < 2; k++) {
      const ww = tw * 0.32, wh = th * 0.52, wx = x + tw * (0.11 + k * 0.47), wy = y + th * 0.18;
      c.fillStyle = '#121215'; c.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
      c.fillStyle = '#0a0d14'; c.fillRect(wx, wy, ww, wh);
      ro.fillStyle = 'rgb(28,28,28)'; ro.fillRect(wx, wy, ww, wh);
      if (r() < litChance) {
        const col = palette[r() < 0.6 ? 0 : Math.floor(r() * palette.length)];
        const br = 0.25 + r() * 0.6;
        const gr = e.createLinearGradient(0, wy, 0, wy + wh);
        gr.addColorStop(0, rgba(col, br * 0.55)); gr.addColorStop(1, rgba(col, br));
        e.fillStyle = gr; e.fillRect(wx, wy, ww, wh);
        if (r() < 0.5) { e.fillStyle = 'rgba(0,0,0,0.6)'; for (let b = 0; b < wh; b += 5) e.fillRect(wx, wy + b, ww, 2); }
        if (r() < 0.25) {
          e.fillStyle = 'rgba(0,0,0,0.85)'; e.beginPath();
          e.ellipse(wx + ww * 0.5, wy + wh * 0.5, ww * 0.12, wh * 0.13, 0, 0, Math.PI * 2); e.fill();
          e.fillRect(wx + ww * 0.28, wy + wh * 0.66, ww * 0.44, wh * 0.34);
        }
        c.fillStyle = rgba(col, 0.25); c.fillRect(wx, wy, ww, wh);
      }
      c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(wx, wy + wh + 4, ww, 22 * r());
    }
  }
  const mk = (cv, srgb) => {
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  return new THREE.MeshStandardMaterial({
    map: mk(cc, true), emissiveMap: mk(ce, true), emissive: 0xffffff, emissiveIntensity: 1.4,
    roughnessMap: mk(cr, false), roughness: 1, metalness: 0,
  });
}
const FACADE_TILE = { w: 32, h: 28 };

// 1층 셔터/가게 텍스처 (8m x 3.8m)
function shopMaterial(seed) {
  const W = 1024, H = 486, r = mulberry32(seed);
  const [cc, c] = mkCanvas(W, H), [cr, ro] = mkCanvas(W, H);
  c.fillStyle = '#3c3a3a'; c.fillRect(0, 0, W, H);
  ro.fillStyle = 'rgb(190,190,190)'; ro.fillRect(0, 0, W, H);
  let x = 0;
  while (x < W) {
    const w = 90 + r() * 220, kind = r();
    if (kind < 0.5) { // 셔터
      c.fillStyle = '#4b4d52'; c.fillRect(x + 6, 40, w - 12, H - 40);
      for (let y = 40; y < H; y += 9) { c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(x + 6, y, w - 12, 3); c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(x + 6, y + 3, w - 12, 1); }
      ro.fillStyle = 'rgb(120,120,120)'; ro.fillRect(x + 6, 40, w - 12, H - 40);
      // 낙서
      for (let k = 0; k < 4; k++) {
        c.strokeStyle = rgba(pick([[255, 60, 160], [80, 220, 255], [255, 220, 80], [240, 240, 240]]), 0.35 + r() * 0.3);
        c.lineWidth = 3 + r() * 5; c.beginPath();
        let px = x + 20 + r() * (w - 40), py = H * (0.5 + r() * 0.35); c.moveTo(px, py);
        for (let s = 0; s < 6; s++) { px += (r() - 0.3) * 40; py += (r() - 0.5) * 40; c.quadraticCurveTo(px + 15, py - 20, px, py); }
        c.stroke();
      }
    } else if (kind < 0.75) { // 문
      c.fillStyle = '#141416'; c.fillRect(x + w * 0.3, 70, w * 0.4, H - 70);
      c.fillStyle = '#26262a'; c.fillRect(x + w * 0.3 + 8, 78, w * 0.4 - 16, H - 78);
      c.fillStyle = '#777'; c.fillRect(x + w * 0.62, H * 0.6, 6, 20);
    } else { // 벽돌
      for (let y = 0; y < H; y += 18) for (let bx = x + ((y / 18) % 2) * 18; bx < x + w; bx += 36) {
        const v = 40 + r() * 25; c.fillStyle = `rgb(${v + 14},${v},${v - 4})`; c.fillRect(bx, y, 34, 16);
      }
    }
    x += w;
  }
  for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(0,0,0,${r() * 0.15})`; c.fillRect(r() * W, r() * H, 2, 2); }
  const gr = c.createLinearGradient(0, H * 0.75, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.6)');
  c.fillStyle = gr; c.fillRect(0, 0, W, H);
  const map = new THREE.CanvasTexture(cc); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.anisotropy = 8;
  const rough = new THREE.CanvasTexture(cr); rough.wrapS = rough.wrapT = THREE.RepeatWrapping;
  return new THREE.MeshStandardMaterial({ map, roughnessMap: rough, roughness: 1, metalness: 0.15 });
}

function boxUV(geo, w, h, d, tw, th, ou = 0, ov = 0) {
  const uv = geo.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) {
    const i = f * 4 + v;
    uv.setXY(i, uv.getX(i) * dims[f][0] / tw + ou, uv.getY(i) * dims[f][1] / th + ov);
  }
  uv.needsUpdate = true;
  return geo;
}

// ---------------------------------------------------------------- 하늘 & 원경
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false,
  uniforms: { uTime: { value: 0 } },
  vertexShader: /* glsl */`varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: /* glsl */`
    uniform float uTime; varying vec3 vDir;
    float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hs(i),hs(i+vec2(1,0)),f.x), mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x), f.y); }
    float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*vn(p); p*=2.03; a*=.5; } return s; }
    void main(){
      vec3 d = normalize(vDir); float h = d.y;
      vec3 hor = vec3(0.085,0.040,0.080), top = vec3(0.004,0.006,0.018);
      vec3 col = mix(hor, top, smoothstep(-0.02, 0.5, h));
      vec2 cp = d.xz / (max(h, 0.03) + 0.15);
      float n = fbm(cp*0.8 + vec2(uTime*0.010, uTime*0.004));
      float cl = smoothstep(0.38, 0.85, n);
      col += vec3(0.10,0.045,0.085) * cl * (1.0 - smoothstep(0.0, 0.75, h)) * 1.2;
      col += vec3(0.015,0.02,0.045) * cl * smoothstep(0.25, 0.9, h);
      gl_FragColor = vec4(col, 1.0);
    }`,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), skyMat);
sky.renderOrder = -10; sky.frustumCulled = false;
scene.add(sky);

// 원경 스카이라인 (매트 페인팅 실린더)
function skylineTexture() {
  const W = 4096, H = 640, r = mulberry32(991);
  const [cv, c] = mkCanvas(W, H);
  c.clearRect(0, 0, W, H);
  for (let layer = 0; layer < 3; layer++) {
    let x = 0;
    const base = [[22, 14, 30], [14, 10, 22], [7, 6, 13]][layer];
    while (x < W) {
      const w = 40 + r() * 140, h = H * (0.25 + r() * (0.45 + layer * 0.12)) * (layer === 2 ? 0.8 : 1);
      const top = H - h;
      c.fillStyle = `rgb(${base.join(',')})`; c.fillRect(x, top, w, h);
      if (r() < 0.25) { c.fillRect(x + w * 0.3, top - h * 0.15, w * 0.4, h * 0.15); c.fillRect(x + w * 0.48, top - h * 0.3, 3, h * 0.15); }
      // 창문 점
      const dens = 0.12 + r() * 0.2;
      for (let yy = top + 6; yy < H - 4; yy += 7) for (let xx = x + 4; xx < x + w - 4; xx += 6) {
        if (r() < dens * (layer === 2 ? 0.6 : 1)) {
          const warm = r() < 0.7;
          c.fillStyle = warm ? `rgba(255,${150 + r() * 60},${80 + r() * 40},${0.25 + r() * 0.5})` : `rgba(150,${200 + r() * 50},255,${0.25 + r() * 0.5})`;
          c.fillRect(xx, yy, 2.5, 3);
        }
      }
      if (r() < 0.3) { c.fillStyle = 'rgba(255,40,40,0.9)'; c.fillRect(x + w * 0.5 - 2, top - 3, 4, 4); }
      if (r() < 0.12) { // 원경 광고판
        const cols = ['#ff3fb4', '#33e6ff', '#ffb02e', '#7d5bff'];
        c.fillStyle = pick(cols); c.globalAlpha = 0.55;
        c.fillRect(x + w * 0.15, top + h * (0.1 + r() * 0.3), w * 0.7, 18 + r() * 30); c.globalAlpha = 1;
      }
      x += w + r() * 12;
    }
  }
  // 아래쪽 연무
  const g = c.createLinearGradient(0, H * 0.5, 0, H);
  g.addColorStop(0, 'rgba(60,30,60,0)'); g.addColorStop(1, 'rgba(70,35,65,0.85)');
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.x = 2;
  return t;
}
const skyline = new THREE.Mesh(
  new THREE.CylinderGeometry(260, 260, 210, 64, 1, true),
  new THREE.MeshBasicMaterial({ map: skylineTexture(), transparent: true, side: THREE.BackSide, fog: false, depthWrite: false, color: new THREE.Color(1.3, 1.3, 1.4) })
);
skyline.position.y = 80; skyline.renderOrder = -9;
scene.add(skyline);

// ---------------------------------------------------------------- 건물
const facades = [
  facadeMaterial(11, [92, 86, 84], 0.16),
  facadeMaterial(23, [70, 74, 82], 0.2),
  facadeMaterial(37, [98, 80, 72], 0.13),
];
const shops = [shopMaterial(5), shopMaterial(9)];
const segments = { '-1': [], '1': [] };
const wallGroup = new THREE.Group(); scene.add(wallGroup);
const blinkers = []; // 옥상 항공장애등

function buildSide(side) {
  let z = Z_FRONT;
  while (z > Z_BACK) {
    let len = R(5, 11); let z1 = Math.max(Z_BACK, z - len); len = z - z1;
    const h = R(13, 36), sb = rand() < 0.35 ? R(0.2, 0.7) : 0, depth = 14;
    const geo = boxUV(new THREE.BoxGeometry(depth, h, len), depth, h, len, FACADE_TILE.w, FACADE_TILE.h,
      Math.floor(rand() * 8) / 8, Math.floor(rand() * 8) / 8);
    const m = new THREE.Mesh(geo, pick(facades));
    const fx = side * (HALF + sb);
    m.position.set(fx + side * depth / 2, h / 2, (z + z1) / 2);
    wallGroup.add(m);
    // 1층 가게
    const gf = new THREE.Mesh(boxUV(new THREE.BoxGeometry(0.3, 3.8, len), 0.3, 3.8, len, 8, 3.8, rand(), 0), pick(shops));
    gf.position.set(fx, 1.9, (z + z1) / 2); wallGroup.add(gf);
    // 1층 차양
    if (rand() < 0.4) {
      const aw = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, len * 0.6), metalMid);
      aw.position.set(fx - side * 0.45, 3.95, (z + z1) / 2); aw.rotation.z = side * 0.12; wallGroup.add(aw);
    }
    // 옥상
    const par = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.9, len), metalDark);
    par.position.set(fx + side * 0.17, h + 0.45, (z + z1) / 2); wallGroup.add(par);
    if (rand() < 0.35) {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 2.2, 14), metalDark);
      tank.position.set(fx + side * 3.5, h + 1.1 + 1.2, (z + z1) / 2 + R(-1, 1)); wallGroup.add(tank);
      const legs = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 1.6), metalDark);
      legs.position.set(tank.position.x, h + 0.6, tank.position.z); wallGroup.add(legs);
    }
    if (rand() < 0.45) {
      const ah = R(3, 8);
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, ah, 5), metalDark);
      ant.position.set(fx + side * R(1, 4), h + ah / 2, (z + z1) / 2); wallGroup.add(ant);
      const bl = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), hdr(6, 0.3, 0.2));
      bl.position.set(ant.position.x, h + ah + 0.1, ant.position.z); wallGroup.add(bl);
      blinkers.push({ mesh: bl, phase: rand() });
    }
    segments[side].push({ z0: z, z1, h, sb, fx });
    // 벽 소품
    addWallProps(side, fx, z, z1, h);
    z = z1;
  }
}

function faceX(side, z) {
  for (const s of segments[side]) if (z <= s.z0 && z > s.z1) return s.fx;
  return side * HALF;
}

const acGeo = new THREE.BoxGeometry(0.6, 0.6, 0.95);
const acMat = new THREE.MeshStandardMaterial({ color: 0x5b5e62, roughness: 0.55, metalness: 0.4 });
const fanGeo = new THREE.CircleGeometry(0.22, 16);
function addWallProps(side, fx, z0, z1, h) {
  const len = z0 - z1;
  // 실외기
  const nAC = Math.floor(R(1, 5));
  for (let i = 0; i < nAC; i++) {
    const y = R(4.8, Math.min(h - 2, 18)), z = R(z1 + 0.8, z0 - 0.8);
    const ac = new THREE.Mesh(acGeo, acMat); ac.position.set(fx - side * 0.3, y, z); wallGroup.add(ac);
    const fan = new THREE.Mesh(fanGeo, blackMat); fan.position.set(fx - side * 0.605, y, z); fan.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; wallGroup.add(fan);
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.04, 0.04), metalDark); br.position.set(fx - side * 0.3, y - 0.32, z); wallGroup.add(br);
  }
  // 배관
  if (rand() < 0.7) {
    const n = rand() < 0.5 ? 1 : 2, z = R(z1 + 0.4, z0 - 0.4);
    for (let i = 0; i < n; i++) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, h, 8), metalMid);
      p.position.set(fx - side * 0.12, h / 2, z + i * 0.22); wallGroup.add(p);
    }
  }
  // 비상계단
  if (rand() < 0.3 && len > 5) {
    const zc = (z0 + z1) / 2, L = Math.min(3.2, len - 1);
    for (let y = 7.0; y < h - 2; y += 3.5) {
      const pl = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, L), metalDark); pl.position.set(fx - side * 0.55, y, zc); wallGroup.add(pl);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, L), metalDark); rail.position.set(fx - side * 1.08, y + 0.95, zc); wallGroup.add(rail);
      for (let k = 0; k <= 4; k++) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.95, 0.03), metalDark);
        post.position.set(fx - side * 1.08, y + 0.47, zc - L / 2 + k * L / 4); wallGroup.add(post);
      }
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05, 4.2), metalDark);
      st.position.set(fx - side * 0.45, y - 1.75, zc); st.rotation.x = Math.atan2(3.5, L) * (rand() < 0.5 ? 1 : -1) * 0.9; wallGroup.add(st);
    }
  }
}

buildSide(-1); buildSide(1);

// 골목 끝 건너편 건물
{
  const w = 90, h = 34, d = 12;
  const geo = boxUV(new THREE.BoxGeometry(w, h, d), w, h, d, FACADE_TILE.w, FACADE_TILE.h, 0.25, 0.5);
  const m = new THREE.Mesh(geo, facades[1]); m.position.set(0, h / 2, -76 - d / 2); scene.add(m);
  const gf = new THREE.Mesh(boxUV(new THREE.BoxGeometry(w, 3.8, 0.3), w, 3.8, 0.3, 8, 3.8), shops[0]);
  gf.position.set(0, 1.9, -76); scene.add(gf);
  const tall = new THREE.Mesh(boxUV(new THREE.BoxGeometry(14, 70, 14), 14, 70, 14, FACADE_TILE.w, FACADE_TILE.h, 0.5, 0), facades[0]);
  tall.position.set(-18, 35, -90); scene.add(tall);
  const tall2 = new THREE.Mesh(boxUV(new THREE.BoxGeometry(16, 56, 14), 16, 56, 14, FACADE_TILE.w, FACADE_TILE.h, 0.125, 0.25), facades[2]);
  tall2.position.set(16, 28, -92); scene.add(tall2);
}

// 골목을 가로지르는 구름다리
{
  const z = -31, y = 13.5;
  const br = new THREE.Mesh(new THREE.BoxGeometry(HALF * 2 + 1.5, 2.6, 3.2), metalDark); br.position.set(0, y, z); scene.add(br);
  const win = new THREE.Mesh(new THREE.BoxGeometry(HALF * 2 + 1.4, 0.7, 3.25), hdr(0.32, 0.17, 0.08)); win.position.set(0, y + 0.2, z); scene.add(win);
  for (let i = -9; i <= 9; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.75, 3.3), blackMat); m.position.set(i * 0.38, y + 0.2, z); scene.add(m); }
}

// 전선
{
  for (let i = 0; i < 22; i++) {
    const z = R(-58, 12), dz = R(-2, 2);
    const ya = R(5.5, 15), yb = ya + R(-2, 2), sag = R(0.3, 1.4);
    const xa = faceX(-1, z), xb = faceX(1, z + dz);
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(xa, ya, z), new THREE.Vector3(0, (ya + yb) / 2 - sag * 2, z + dz / 2), new THREE.Vector3(xb, yb, z + dz));
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, R(0.012, 0.03), 4, false), cableMat);
    scene.add(tube);
  }
}

// ---------------------------------------------------------------- 바닥 (젖은 아스팔트 + 반사)
function groundTextures() {
  const W = 512, H = 1256; // 40m x 98m
  const [cm, cmx] = mkCanvas(W, H), [cr, crx] = mkCanvas(W, H), [cp, cpx] = mkCanvas(W, H);
  const im = cmx.createImageData(W, H), ir = crx.createImageData(W, H), ip = cpx.createImageData(W, H);
  const r = mulberry32(4242);
  for (let j = 0; j < H; j++) {
    const z = GROUND.z0 + (j + 0.5) / H * (GROUND.z1 - GROUND.z0);
    for (let i = 0; i < W; i++) {
      const x = GROUND.x0 + (i + 0.5) / W * (GROUND.x1 - GROUND.x0);
      let n = noise.fbm(x * 0.32 + 11, z * 0.32 - 5, 4);
      n += 0.12 * Math.exp(-x * x / 1.2);               // 가운데 배수로
      n += 0.1 * smooth(2.6, 3.2, Math.abs(x)) * (z > -64 ? 1 : 0); // 벽 밑 고임
      const pm = smooth(0.5, 0.6, n);
      const sp = r();
      const gn = noise.n2(x * 6, z * 6);
      let base = 34 + gn * 18 + (sp < 0.05 ? 25 : 0) - (sp > 0.97 ? 14 : 0);
      base = base * (1 - 0.6 * pm);
      const k = (j * W + i) * 4;
      im.data[k] = base * 0.95; im.data[k + 1] = base * 0.95; im.data[k + 2] = base * 1.05; im.data[k + 3] = 255;
      const rough = (0.72 - 0.5 * pm + gn * 0.08) * 255;
      ir.data[k] = rough; ir.data[k + 1] = rough; ir.data[k + 2] = rough; ir.data[k + 3] = 255;
      ip.data[k] = pm * 255; ip.data[k + 1] = pm * 255; ip.data[k + 2] = pm * 255; ip.data[k + 3] = 255;
    }
  }
  cmx.putImageData(im, 0, 0); crx.putImageData(ir, 0, 0); cpx.putImageData(ip, 0, 0);
  // 균열 & 맨홀
  cmx.strokeStyle = 'rgba(0,0,0,0.5)'; cmx.lineWidth = 1;
  for (let i = 0; i < 90; i++) {
    let x = r() * W, y = r() * H; cmx.beginPath(); cmx.moveTo(x, y);
    for (let s = 0; s < 8; s++) { x += (r() - 0.5) * 14; y += (r() - 0.5) * 14; cmx.lineTo(x, y); } cmx.stroke();
  }
  const toPx = (x, z) => [(x - GROUND.x0) / (GROUND.x1 - GROUND.x0) * W, (z - GROUND.z0) / (GROUND.z1 - GROUND.z0) * H];
  for (const [mx, mz] of [[-0.8, -9], [1.1, -27], [0.2, -48]]) {
    const [px, py] = toPx(mx, mz);
    cmx.fillStyle = '#16161a'; cmx.beginPath(); cmx.arc(px, py, 9, 0, Math.PI * 2); cmx.fill();
    cmx.strokeStyle = '#2c2c30'; cmx.lineWidth = 1; for (let k = -6; k <= 6; k += 3) { cmx.beginPath(); cmx.moveTo(px - 7, py + k); cmx.lineTo(px + 7, py + k); cmx.stroke(); }
  }
  const map = new THREE.CanvasTexture(cm); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const rough = new THREE.CanvasTexture(cr); rough.anisotropy = 8;
  const pud = new THREE.CanvasTexture(cp);
  return { map, rough, pud };
}
const gtex = groundTextures();
const GW = GROUND.x1 - GROUND.x0, GD = GROUND.z1 - GROUND.z0;
const groundGeo = new THREE.PlaneGeometry(GW, GD);
const ground = new THREE.Mesh(groundGeo, new THREE.MeshStandardMaterial({
  map: gtex.map, roughnessMap: gtex.rough, roughness: 1, metalness: 0.0,
}));
ground.rotation.x = -Math.PI / 2;
ground.position.set((GROUND.x0 + GROUND.x1) / 2, 0, (GROUND.z0 + GROUND.z1) / 2);
scene.add(ground);

const WetShader = {
  name: 'WetReflector',
  uniforms: {
    color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
    tPuddle: { value: gtex.pud }, uTime: { value: 0 }, uFogDensity: { value: FOG_DENSITY },
    uRect: { value: new THREE.Vector4(GROUND.x0, GROUND.z1, GW, GD) },
  },
  vertexShader: /* glsl */`
    uniform mat4 textureMatrix;
    varying vec4 vUv; varying vec3 vWorld;
    void main(){
      vUv = textureMatrix * vec4(position, 1.0);
      vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: /* glsl */`
    uniform vec3 color; uniform sampler2D tDiffuse; uniform sampler2D tPuddle;
    uniform float uTime; uniform float uFogDensity; uniform vec4 uRect;
    varying vec4 vUv; varying vec3 vWorld;
    vec2 hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(.1031,.1030,.0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
    float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    // 빗방울 파문: 주기가 20초에 정수 배로 맞춰져 루프가 이어짐
    vec2 ripples(vec2 p, float t){
      vec2 g = vec2(0.0);
      for (int L = 0; L < 2; L++){
        float sc = L == 0 ? 2.3 : 3.9;
        vec2 q = p * sc + float(L) * 17.3;
        vec2 cell = floor(q);
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++){
          vec2 c = cell + vec2(float(i), float(j));
          vec2 h = hash22(c);
          float k = floor(10.0 + h.y * 16.0);
          float ph = fract(t * k / 20.0 + h.x);
          vec2 center = c + 0.15 + 0.7 * hash22(c + 3.7);
          vec2 dv = q - center; float d = length(dv);
          float x = d - ph * 0.95;
          float env = smoothstep(0.16, 0.0, abs(x)) * (1.0 - ph) * (1.0 - ph);
          g += (dv / max(d, 1e-3)) * sin(x * 38.0) * env;
        }
      }
      return g;
    }
    void main(){
      vec2 puv = vec2((vWorld.x - uRect.x) / uRect.z, (uRect.y - vWorld.z) / uRect.w);
      float pm = texture2D(tPuddle, puv).r;
      vec2 rg = ripples(vWorld.xz, uTime);
      vec2 uv = vUv.xy / vUv.w;
      float rough = mix(1.0, 0.16, pm);
      uv += rg * 0.010 * (0.35 + 0.65 * pm);
      vec2 nq = vWorld.xz * 9.0; vec2 ni = floor(nq), nf = fract(nq); nf = nf*nf*(3.0-2.0*nf); float n = mix(mix(hash12(ni), hash12(ni+vec2(1,0)), nf.x), mix(hash12(ni+vec2(0,1)), hash12(ni+vec2(1,1)), nf.x), nf.y);
      uv.x += (n - 0.5) * 0.007 * rough;
      vec3 acc = vec3(0.0); float ws = 0.0;
      for (int i = 0; i < 11; i++){
        float fi = float(i) - 5.0; float w = exp(-fi * fi * 0.12);
        acc += texture2D(tDiffuse, uv + vec2(fi * 0.0008 * rough, fi * 0.0095 * rough)).rgb * w; ws += w;
      }
      vec3 refl = acc / ws;
      vec3 V = normalize(cameraPosition - vWorld);
      float fres = 0.22 + 0.78 * pow(1.0 - clamp(V.y, 0.0, 1.0), 3.0);
      float strength = mix(0.28, 1.0, pm) * fres;
      float dist = length(cameraPosition - vWorld);
      float fog = exp(-uFogDensity * uFogDensity * dist * dist);
      gl_FragColor = vec4(refl * strength * fog * color, 1.0);
    }`,
};
const reflector = new Reflector(new THREE.PlaneGeometry(GW, GD), {
  shader: WetShader, textureWidth: 1024, textureHeight: 576, clipBias: 0.003, color: 0xffffff, multisample: 0,
});
reflector.rotation.x = -Math.PI / 2;
reflector.position.set(ground.position.x, 0.006, ground.position.z);
reflector.material.transparent = true;
reflector.material.blending = THREE.AdditiveBlending;
reflector.material.depthWrite = false;
reflector.material.polygonOffset = true;
reflector.material.polygonOffsetFactor = -1;
reflector.material.polygonOffsetUnits = -4;
reflector.renderOrder = 1;
scene.add(reflector);

// ---------------------------------------------------------------- 네온 간판
const glowTex = (() => {
  const [c, g] = mkCanvas(128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
})();

function neonText(g, str, x, y, size, col, font, style) {
  g.font = `${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (style === 'tube') {
    g.shadowColor = col; g.shadowBlur = size * 0.35; g.strokeStyle = col; g.lineWidth = size * 0.085; g.strokeText(str, x, y);
    g.shadowBlur = size * 0.12; g.strokeText(str, x, y);
    g.shadowBlur = 0; g.strokeStyle = lighten(col, 0.6); g.lineWidth = size * 0.03; g.strokeText(str, x, y);
  } else if (style === 'box') {
    g.shadowBlur = 0; g.fillStyle = '#0b0a10'; g.fillText(str, x, y);
  } else {
    g.shadowColor = col; g.shadowBlur = size * 0.3; g.fillStyle = col; g.fillText(str, x, y);
    g.shadowBlur = size * 0.08; g.fillText(str, x, y);
    g.shadowBlur = 0; g.fillStyle = lighten(col, 0.4); g.fillText(str, x, y);
  }
}

function signTexture(d) {
  const ppm = 190;
  const W = Math.min(1024, Math.round(d.w * ppm)), H = Math.min(1024, Math.round(d.h * ppm));
  const [cv, g] = mkCanvas(W, H);
  const col = d.color, font = FONT[d.font] || FONT.BH;
  if (d.style === 'box') {
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, lighten(col, 0.45)); gr.addColorStop(0.5, col); gr.addColorStop(1, lighten(col, 0.2));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(0,0,0,0.08)'; for (let i = 0; i < 40; i++) g.fillRect(Math.random() * W, Math.random() * H, 6, 30);
    g.strokeStyle = 'rgba(10,10,15,0.9)'; g.lineWidth = Math.min(W, H) * 0.05; g.strokeRect(0, 0, W, H);
  } else {
    g.fillStyle = '#08070b'; g.fillRect(0, 0, W, H);
    const ins = Math.min(W, H) * 0.07;
    g.shadowColor = col; g.shadowBlur = ins * 0.8; g.strokeStyle = col; g.lineWidth = ins * 0.28;
    g.strokeRect(ins, ins, W - ins * 2, H - ins * 2);
    g.shadowBlur = 0; g.strokeStyle = lighten(col, 0.55); g.lineWidth = ins * 0.1; g.strokeRect(ins, ins, W - ins * 2, H - ins * 2);
  }
  const vertical = H > W * 1.3;
  if (vertical) {
    let top = H * 0.08, bottom = H * 0.92;
    if (d.top) {
      const s = W * 0.3;
      neonText(g, d.top, W / 2, top + s * 0.7, s, d.topColor || lighten(col, 0.2), FONT.DH, d.style === 'box' ? 'box' : 'fill');
      top += s * 1.5;
    }
    if (d.cross) {
      const s = W * 0.44, cx = W / 2, cy = top + s * 0.62;
      g.fillStyle = d.style === 'box' ? '#ffffff' : col;
      g.fillRect(cx - s * 0.16, cy - s * 0.5, s * 0.32, s); g.fillRect(cx - s * 0.5, cy - s * 0.16, s, s * 0.32);
      top += s * 1.35;
    }
    const chars = [...d.text.replace(/\s/g, '')];
    const step = (bottom - top) / chars.length;
    const size = Math.min(W * 0.7, step * 0.9);
    chars.forEach((ch, i) => neonText(g, ch, W / 2, top + step * (i + 0.5), size, col, font, d.style));
  } else {
    const lines = d.text.split('\n');
    const lh = H * 0.8 / lines.length;
    lines.forEach((ln, i) => {
      g.font = `100px ${font}`;
      const mw = g.measureText(ln).width || 100;
      const size = Math.min(lh * 0.78, (W * 0.84) / mw * 100);
      neonText(g, ln, W / 2, H * 0.1 + lh * (i + 0.5) + size * 0.04, size, col, font, d.style);
    });
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

const signs = [];
function addSign(d, seedIndex) {
  const tex = signTexture(d);
  const base = (d.style === 'box' ? 0.95 : 1.55) * (d.bright || 1);
  const mat = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color().setScalar(base) });
  const g = new THREE.Group();
  const fx = d.k === 'front' ? 0 : faceX(d.side, d.z) - (d.y - d.h / 2 < 3.9 ? d.side * 0.15 : 0);
  let lightPos;
  if (d.k === 'blade') {
    const back = new THREE.Mesh(new THREE.BoxGeometry(d.w + 0.1, d.h + 0.1, 0.16), metalDark); g.add(back);
    const pg = new THREE.PlaneGeometry(d.w, d.h);
    const f = new THREE.Mesh(pg, mat); f.position.z = 0.082; g.add(f);
    const b = new THREE.Mesh(pg, mat); b.position.z = -0.082; b.rotation.y = Math.PI; g.add(b);
    for (const yy of [d.h * 0.35, -d.h * 0.35]) {
      const br = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.05), metalDark);
      br.position.set(d.side * (d.w / 2 + 0.18), yy, 0); g.add(br);
    }
    g.position.set(fx - d.side * (0.32 + d.w / 2), d.y, d.z);
    lightPos = new THREE.Vector3(g.position.x, d.y, d.z + 0.25);
  } else if (d.k === 'flat') {
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.1, d.h + 0.08, d.w + 0.08), metalDark);
    back.position.x = -d.side * 0.05; g.add(back);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(d.w, d.h), mat);
    p.rotation.y = d.side < 0 ? Math.PI / 2 : -Math.PI / 2; p.position.x = -d.side * 0.103; g.add(p);
    g.position.set(fx, d.y, d.z);
    lightPos = new THREE.Vector3(fx - d.side * 0.8, d.y, d.z);
  } else { // 'front' : +z 방향을 바라보는 판 (골목 끝 건물)
    const back = new THREE.Mesh(new THREE.BoxGeometry(d.w + 0.1, d.h + 0.1, 0.12), metalDark); g.add(back);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(d.w, d.h), mat); p.position.z = 0.062; g.add(p);
    g.position.set(d.x, d.y, d.z);
    lightPos = new THREE.Vector3(d.x, d.y, d.z + 1.5);
  }
  scene.add(g);
  let light = null, sprite = null;
  const colObj = new THREE.Color(d.color);
  if (d.light) {
    light = new THREE.PointLight(colObj, d.light * 0.55, 11, 2);
    light.position.copy(lightPos); scene.add(light);
  }
  if (d.glow !== 0) {
    sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color: colObj.clone(), transparent: true, opacity: 0.11 * (d.glow || 1),
      blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    const s = Math.max(d.w, d.h) * 1.9;
    sprite.scale.set(s, s, 1); sprite.position.copy(lightPos); scene.add(sprite);
  }
  signs.push({ d, mat, base, light, lightBase: (d.light || 0) * 0.55, sprite, spriteBase: sprite ? sprite.material.opacity : 0, seed: seedIndex * 13.37 });
}

const SIGN_DEFS = [
  { k: 'blade', side: -1, z: -3.6, y: 5.0, w: 0.95, h: 2.6, text: '라멘', color: '#ff2448', font: 'BH', style: 'fill', light: 30, mode: 'steady' },
  { k: 'blade', side: 1, z: -8.6, y: 7.4, w: 1.15, h: 4.2, text: '호텔', top: '청운', color: '#22e4ff', font: 'DH', style: 'tube', light: 38, mode: 'steady' },
  { k: 'flat', side: -1, z: -7.6, y: 3.35, w: 2.6, h: 0.78, text: '바 · 고독', color: '#ff36d2', font: 'DH', style: 'tube', light: 16, mode: 'flicker' },
  { k: 'blade', side: -1, z: -13.2, y: 6.6, w: 1.0, h: 3.4, text: '전당포', color: '#ffa21f', font: 'BH', style: 'fill', light: 26, mode: 'steady' },
  { k: 'flat', side: 1, z: -13.8, y: 3.45, w: 3.0, h: 0.75, text: '사이버 의원', color: '#5ffff0', font: 'BH', style: 'box', light: 14, mode: 'steady' },
  { k: 'blade', side: 1, z: -18.6, y: 5.6, w: 1.0, h: 3.4, text: '노래방', color: '#ff2fa8', font: 'DH', style: 'tube', light: 28, mode: 'buzz' },
  { k: 'flat', side: -1, z: -20.8, y: 2.75, w: 1.3, h: 0.5, text: '영업중', color: '#38ff74', font: 'DH', style: 'tube', light: 0, mode: 'blink' },
  { k: 'flat', side: 1, z: -23.6, y: 2.6, w: 1.5, h: 0.45, text: '출입금지', color: '#ff2a2a', font: 'BH', style: 'fill', light: 0, mode: 'steady' },
  { k: 'blade', side: -1, z: -26.2, y: 5.4, w: 0.95, h: 2.9, text: '약국', cross: true, color: '#2dff8a', font: 'BH', style: 'box', light: 22, mode: 'steady' },
  { k: 'blade', side: 1, z: -29.2, y: 6.6, w: 1.05, h: 3.6, text: '만두', top: '24시', color: '#ffd93a', font: 'BH', style: 'fill', light: 24, mode: 'steady' },
  { k: 'flat', side: -1, z: -31.6, y: 3.3, w: 1.7, h: 0.7, text: '환전', color: '#ff8c2a', font: 'BH', style: 'fill', light: 0, mode: 'dying' },
  { k: 'blade', side: -1, z: -35.0, y: 7.2, w: 1.05, h: 4.0, text: '기억수리', color: '#4f7bff', font: 'DH', style: 'tube', light: 26, mode: 'steady' },
  { k: 'blade', side: 1, z: -40.5, y: 4.8, w: 1.0, h: 2.8, text: '여관', color: '#ff5fd0', font: 'DH', style: 'tube', light: 30, mode: 'flicker' },
  { k: 'flat', side: 1, z: -45.0, y: 3.3, w: 2.2, h: 0.6, text: '심야 식당', color: '#ffb347', font: 'DH', style: 'tube', light: 0, mode: 'steady' },
  // 골목 끝 건물
  { k: 'front', x: -9.5, y: 14, z: -75.9, w: 2.2, h: 10, text: '제7구역', color: '#ff3fb4', font: 'BH', style: 'fill', light: 0, mode: 'steady', bright: 1.6, glow: 1.6 },
  { k: 'front', x: 4.5, y: 2.9, z: -75.8, w: 3.4, h: 0.9, text: '편의점', color: '#8fd8ff', font: 'BH', style: 'box', light: 0, mode: 'steady', bright: 1.3 },
];
const FILLER_WORDS = ['당구장', '피시방', '부동산', '치킨', '국밥', '사진관', '전자상가', '세탁', '점집', '한의원', '고시원', '중고폰', '오락실', '양복점', '열쇠', '문신', '수선', '술집', '다방', '인력소', '이발', '안경'];
const PALETTE = ['#ff2a6d', '#05d9e8', '#ff9a1f', '#d1f7ff', '#ff4fd8', '#7cff4f', '#ffe14a', '#6a5cff', '#ff3b3b'];
{
  let z = 4;
  let side = 1;
  while (z > -58) {
    const h = R(2.2, 4.2);
    SIGN_DEFS.push({
      k: 'blade', side, z: z + R(-0.6, 0.6), y: R(10.4, 18.5), w: R(0.8, 1.15), h,
      text: pick(FILLER_WORDS), color: pick(PALETTE), font: rand() < 0.5 ? 'BH' : 'DH',
      style: rand() < 0.45 ? 'tube' : (rand() < 0.8 ? 'fill' : 'box'),
      light: 0, mode: rand() < 0.12 ? 'dead' : pick(['steady', 'steady', 'steady', 'flicker', 'dying']), glow: 0.7,
    });
    side = -side; z -= R(1.8, 3.6);
  }
  // 골목 깊은 곳의 낮은 간판
  for (let i = 0; i < 6; i++) {
    const s = i % 2 ? 1 : -1;
    SIGN_DEFS.push({ k: 'blade', side: s, z: -48 - i * 2.4, y: R(5, 7.5), w: 0.9, h: R(2.2, 3), text: pick(FILLER_WORDS), color: pick(PALETTE), font: 'BH', style: pick(['fill', 'tube']), light: 0, mode: 'steady' });
  }
}

// 대형 홀로그램 광고판 (골목 끝)
const billboard = (() => {
  const W = 1024, H = 384;
  const [cv, g] = mkCanvas(W, H);
  const gr = g.createLinearGradient(0, 0, W, H);
  gr.addColorStop(0, '#0a1a3a'); gr.addColorStop(0.5, '#25105a'); gr.addColorStop(1, '#5a0f4a');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // 추상적인 얼굴 실루엣
  g.strokeStyle = 'rgba(120,240,255,0.55)'; g.lineWidth = 3;
  for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(820, 190, 40 + i * 9, 60 + i * 11, 0, 0, Math.PI * 2); g.globalAlpha = 0.6 - i * 0.04; g.stroke(); }
  g.globalAlpha = 1;
  g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(800, 170, 7, 0, Math.PI * 2); g.fill();
  neonText(g, '새로운 기억,', 360, 120, 92, '#8ff6ff', FONT.BH, 'fill');
  neonText(g, '새로운 당신', 360, 225, 92, '#ff8ff0', FONT.BH, 'fill');
  g.font = `34px ${FONT.DH}`; g.fillStyle = '#d9e6ff'; g.textAlign = 'center'; g.fillText('기억 이식 클리닉 · 제7구역 3층', 360, 312);
  g.fillStyle = 'rgba(0,0,0,0.28)'; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 2);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color().setScalar(1.5) });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(16, 6), mat);
  m.position.set(3.5, 20, -75.85); scene.add(m);
  const fr = new THREE.Mesh(new THREE.BoxGeometry(16.4, 6.4, 0.2), metalDark); fr.position.set(3.5, 20, -76); scene.add(fr);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0x8a5cff, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false }));
  sp.scale.set(30, 16, 1); sp.position.set(3.5, 20, -74); scene.add(sp);
  return { mat, mesh: m };
})();

// ---------------------------------------------------------------- 기타 조명/소품
const hemi = new THREE.HemisphereLight(0x3a3a66, 0x0a0608, 0.6); scene.add(hemi);
const moon = new THREE.DirectionalLight(0x6070a0, 0.25); moon.position.set(-3, 20, 6); scene.add(moon);

// 뒷문 백열등 (따뜻한 빛)
const doorLamp = (() => {
  const z = -10.4, fx = faceX(-1, z) + 0.15;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), hdr(8, 4.5, 1.8)); bulb.position.set(fx + 0.35, 2.95, z); scene.add(bulb);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.15, 12, 1, true), metalDark); shade.position.set(fx + 0.35, 3.05, z); scene.add(shade);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.03, 0.03), metalDark); arm.position.set(fx + 0.17, 3.12, z); scene.add(arm);
  const l = new THREE.PointLight(0xffa050, 9, 9, 2); l.position.set(fx + 0.4, 2.8, z); scene.add(l);
  return { l };
})();
// 형광등 (깜빡임)
const tube = (() => {
  const z = -33.4, fx = faceX(1, z) - 0.15;
  const mat = hdr(5, 6, 6.5);
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.1), mat); m.position.set(fx - 0.12, 3.0, z); scene.add(m);
  const l = new THREE.PointLight(0xcfe8ff, 12, 9, 2); l.position.set(fx - 0.5, 2.9, z); scene.add(l);
  return { mat, l };
})();

// 자판기
{
  const z = -21.8, fx = faceX(1, z) - 0.15;
  const [cv, g] = mkCanvas(256, 512);
  g.fillStyle = '#0c1a2a'; g.fillRect(0, 0, 256, 512);
  g.fillStyle = '#d6f3ff'; g.fillRect(16, 16, 224, 70);
  g.font = `52px ${FONT.BH}`; g.fillStyle = '#0a2a4a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('음료', 128, 54);
  const cols = ['#ff3355', '#33ddff', '#ffcc33', '#66ff99', '#ff66cc', '#ffffff'];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) { g.fillStyle = cols[(r * 5 + c * 2) % cols.length]; g.fillRect(28 + c * 42, 110 + r * 62, 26, 46); }
  g.fillStyle = '#05080c'; g.fillRect(30, 430, 196, 56);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.9, 0.95), metalMid); body.position.set(fx - 0.45, 0.95, z); scene.add(body);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.7), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color().setScalar(0.9) }));
  front.rotation.y = -Math.PI / 2; front.position.set(fx - 0.86, 1.0, z); scene.add(front);
}

// 쓰레기통, 상자, 봉투
{
  const dumpMat = new THREE.MeshStandardMaterial({ color: 0x1f3a2e, roughness: 0.4, metalness: 0.5 });
  const bagMat = new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 0.22, metalness: 0.1 });
  const boxMat = new THREE.MeshStandardMaterial({ color: 0x4a3b2c, roughness: 0.9 });
  const place = [[-1, -5.5], [1, -16.5], [-1, -24], [1, -36.8], [-1, -42], [1, -51]];
  for (const [s, z] of place) {
    const fx = faceX(s, z) - s * 0.15;
    const d = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.15, 1.8), dumpMat); d.position.set(fx - s * 0.6, 0.6, z); scene.add(d);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.06, 1.85), dumpMat); lid.position.set(fx - s * 0.62, 1.22, z); lid.rotation.z = s * 0.08; scene.add(lid);
    for (let i = 0; i < 4; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(R(0.25, 0.4), 10, 8), bagMat);
      b.scale.y = 0.75; b.position.set(fx - s * R(0.3, 1.5), 0.22, z + R(1.1, 2.0) * (rand() < 0.5 ? 1 : -1)); scene.add(b);
    }
    if (rand() < 0.7) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, 0.5), boxMat); c.position.set(fx - s * 0.4, 0.23, z - 1.6); c.rotation.y = R(0, 1); scene.add(c);
    }
  }
}

// 증기 (환풍구)
const steam = (() => {
  const [c, g] = mkCanvas(128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.15)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  const list = [];
  const sources = [[faceX(-1, -16.8) + 0.4, -16.8], [faceX(1, -38.2) - 0.5, -38.2]];
  sources.forEach(([x, z], si) => {
    const grate = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.03, 0.7), metalDark); grate.position.set(x, 0.015, z); scene.add(grate);
    for (let i = 0; i < 16; i++) {
      const m = new THREE.SpriteMaterial({ map: tex, color: 0x9a9ab4, transparent: true, opacity: 0, depthWrite: false });
      const s = new THREE.Sprite(m); scene.add(s);
      list.push({ s, x, z, off: i / 16 + si * 0.37, drift: R(-0.4, 0.4) });
    }
  });
  return list;
})();

// ---------------------------------------------------------------- 인물 (우산을 쓴 사람)
const figure = (() => {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: 0x07070a, roughness: 0.5, metalness: 0.1 });
  const legG = new THREE.CapsuleGeometry(0.075, 0.72, 4, 8);
  const l1 = new THREE.Mesh(legG, m); l1.position.set(-0.1, 0.44, 0); g.add(l1);
  const l2 = new THREE.Mesh(legG, m); l2.position.set(0.1, 0.44, 0.05); g.add(l2);
  const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.33, 1.05, 16), m); coat.position.y = 1.02; g.add(coat);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.32, 4, 12), m); torso.position.y = 1.36; torso.scale.set(1.05, 1, 0.72); g.add(torso);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.17, 0.16, 12), m); collar.position.y = 1.58; g.add(collar);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 10), m); head.position.set(0, 1.7, -0.02); g.add(head);
  const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.42, 4, 8), m); arm.position.set(0.2, 1.38, -0.12); arm.rotation.x = 0.9; g.add(arm);
  const umb = new THREE.Group(); umb.position.set(0.12, 0, -0.18); g.add(umb);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.95, 6), hdr(0.6, 2.6, 3.2)); shaft.position.y = 1.72; umb.add(shaft);
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.66, 28, 8, 0, Math.PI * 2, 0, 1.05),
    new THREE.MeshStandardMaterial({ color: 0x0a0a10, roughness: 0.25, metalness: 0.2, side: THREE.DoubleSide }));
  canopy.position.y = 1.58; canopy.scale.y = 0.85; umb.add(canopy);
  const rimR = 0.66 * Math.sin(1.05), rimY = 1.58 + 0.66 * Math.cos(1.05) * 0.85;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(rimR, 0.009, 6, 64), hdr(0.8, 4.5, 6)); rim.rotation.x = Math.PI / 2; rim.position.y = rimY; umb.add(rim);
  g.position.set(0.95, 0, -37.4);
  g.rotation.y = 0.25;
  scene.add(g);
  return { g, umb, head };
})();

// ---------------------------------------------------------------- 비행 차량
function makeVehicle(kind) {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-2.5, 0.25); s.lineTo(2.2, 0.2); s.quadraticCurveTo(2.75, 0.3, 2.55, 0.55); s.lineTo(1.1, 0.78);
  s.quadraticCurveTo(0.4, 1.25, -0.6, 1.22); s.lineTo(-2.3, 1.0); s.quadraticCurveTo(-2.65, 0.7, -2.5, 0.25);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 1.8, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 2, curveSegments: 8 });
  geo.translate(0, 0, -0.9); geo.rotateY(Math.PI / 2);
  const bodyMat = new THREE.MeshStandardMaterial({ color: kind === 'patrol' ? 0x22252c : 0x15161b, roughness: 0.35, metalness: 0.7 });
  g.add(new THREE.Mesh(geo, bodyMat));
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.16, 1.3), hdr(0.06, 0.22, 0.28)); cabin.position.set(0, 0.98, 0.1); g.add(cabin);
  const head = hdr(7, 7, 6.2);
  for (const sx of [-0.62, 0.62]) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.06), head); h.position.set(sx, 0.43, -2.6); g.add(h); }
  const tail = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.07, 0.06), hdr(7, 0.35, 0.45)); tail.position.set(0, 0.62, 2.6); g.add(tail);
  const stripCol = kind === 'patrol' ? hdr(3, 3, 3.2) : hdr(0.3, 2.6, 3.2);
  for (const sx of [-1.02, 1.02]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 4.2), stripCol); st.position.set(sx, 0.42, 0); g.add(st); }
  const thrMat = hdr(1.2, 2.4, 6);
  const thrGeo = new THREE.CylinderGeometry(0.3, 0.34, 0.14, 18);
  const discGeo = new THREE.CircleGeometry(0.27, 18);
  for (const sx of [-0.78, 0.78]) for (const sz of [-1.5, 1.5]) {
    const t = new THREE.Mesh(thrGeo, metalDark); t.position.set(sx, 0.12, sz); g.add(t);
    const dsc = new THREE.Mesh(discGeo, thrMat); dsc.rotation.x = Math.PI / 2; dsc.position.set(sx, 0.04, sz); g.add(dsc);
  }
  let bar = null;
  if (kind === 'patrol') {
    const red = hdr(9, 0.4, 0.4), blue = hdr(0.4, 1.2, 9);
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.18), red); r.position.set(-0.3, 1.33, -0.4); g.add(r);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.18), blue); b.position.set(0.3, 1.33, -0.4); g.add(b);
    const r2 = r.clone(); r2.position.set(-0.6, 0.15, 0); r2.scale.set(0.6, 1, 0.6); g.add(r2);
    const b2 = b.clone(); b2.position.set(0.6, 0.15, 0); b2.scale.set(0.6, 1, 0.6); g.add(b2);
    bar = { red, blue };
  }
  g.scale.setScalar(1.15);
  scene.add(g);
  return { g, thrMat, bar };
}

// 볼류메트릭 빛기둥 (원뿔)
function makeBeam(len, radius, color) {
  const geo = new THREE.CylinderGeometry(0.12, radius, len, 32, 1, true);
  geo.translate(0, -len / 2, 0); geo.rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uColor: { value: new THREE.Color(color) }, uInt: { value: 0 } },
    vertexShader: /* glsl */`
      varying vec3 vN; varying vec3 vV; varying float vT;
      void main(){ vT = uv.y; vec4 mv = modelViewMatrix * vec4(position,1.0); vV = -mv.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`
      uniform vec3 uColor; uniform float uInt; varying vec3 vN; varying vec3 vV; varying float vT;
      void main(){ float f = abs(dot(normalize(vN), normalize(vV))); float a = pow(f, 1.6) * pow(vT, 1.8) * uInt; gl_FragColor = vec4(uColor * a, a); }`,
  });
  const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; scene.add(m);
  return m;
}

const hero = makeVehicle('hero'); hero.g.scale.setScalar(1.4);
const heroSpot = new THREE.SpotLight(0xd6e8ff, 0, 0, 0.42, 0.7, 2);
scene.add(heroSpot); scene.add(heroSpot.target);
const heroBeam = makeBeam(16, 5.2, 0xbfd8ff);
const patrol = makeVehicle('patrol');
const patrolSpot = new THREE.SpotLight(0xe8f0ff, 0, 0, 0.24, 0.6, 2);
scene.add(patrolSpot); scene.add(patrolSpot.target);
const patrolBeam = makeBeam(34, 4.6, 0xd8e6ff);

// 원경 교통 (인스턴스)
const traffic = (() => {
  const lanes = [];
  for (const [z, y, dir, n, k] of [[-86, 24, 1, 8, 1], [-95, 31, -1, 9, 1], [-110, 40, 1, 10, 2], [-128, 50, -1, 10, 1], [-150, 34, 1, 12, 2], [-170, 58, -1, 10, 1]])
    lanes.push({ axis: 'x', z, y, dir, n, k, L: 300 });
  for (const [x, y, dir, n, k] of [[-1.2, 46, -1, 6, 2], [1.6, 54, 1, 6, 1], [0.3, 64, -1, 5, 2]])
    lanes.push({ axis: 'z', x, y, dir, n, k, L: 340 });
  const total = lanes.reduce((s, l) => s + l.n, 0);
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), total);
  const cars = []; let idx = 0;
  const cols = [[5, 4.2, 3], [5, 0.3, 0.3], [5, 2.4, 0.6], [0.6, 3.5, 5]];
  for (const l of lanes) for (let i = 0; i < l.n; i++) {
    const c = pick(cols); mesh.setColorAt(idx, new THREE.Color(c[0], c[1], c[2]));
    cars.push({ l, off: i / l.n + R(-0.03, 0.03), idx: idx++ });
  }
  mesh.frustumCulled = false; scene.add(mesh);
  return { mesh, cars };
})();

// ---------------------------------------------------------------- 비 & 물보라
const rainUniforms = {
  uTime: { value: 0 }, uCamZ: { value: 0 },
  uCarPos: { value: new THREE.Vector3() }, uCarDir: { value: new THREE.Vector3(0, -1, 0) }, uCarOn: { value: 0 },
  uCar2Pos: { value: new THREE.Vector3() }, uCar2Dir: { value: new THREE.Vector3(0, -1, 0) }, uCar2On: { value: 0 },
};
const rain = (() => {
  const N = 16000;
  const pos = new Float32Array(N * 6), data = new Float32Array(N * 8), end = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) {
    const x = R(-HALF + 0.05, HALF - 0.05), y = R(0, 24), z = R(0, 32), k = Math.floor(R(8, 13));
    for (let e = 0; e < 2; e++) { data.set([x, y, z, k], (i * 2 + e) * 4); end[i * 2 + e] = e; }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aData', new THREE.BufferAttribute(data, 4));
  geo.setAttribute('aEnd', new THREE.BufferAttribute(end, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: rainUniforms,
    vertexShader: /* glsl */`
      uniform float uTime, uCamZ, uCarOn, uCar2On; uniform vec3 uCarPos, uCarDir, uCar2Pos, uCar2Dir;
      attribute vec4 aData; attribute float aEnd;
      varying float vA; varying float vL;
      float cone(vec3 p, vec3 o, vec3 d, float w){
        vec3 tp = p - o; float al = dot(tp, d); float pr = length(tp - d * al);
        return step(0.0, al) * smoothstep(al * w + 0.4, al * w * 0.5, pr) * exp(-al * 0.05);
      }
      void main(){
        float H = 24.0;
        float speed = H * aData.w / 20.0;
        float y = mod(aData.y - speed * uTime, H) - 0.5;
        float span = 32.0;
        float z = uCamZ + 4.0 - mod(uCamZ + 4.0 - aData.z, span);
        vec3 p = vec3(aData.x + y * 0.05, y, z);
        vec3 dir = normalize(vec3(0.05, 1.0, 0.0));
        p += dir * speed * 0.03 * aEnd;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float dist = -mv.z;
        vA = (1.0 - aEnd) * smoothstep(0.25, 1.2, dist) * exp(-dist * 0.045);
        vL = uCarOn * cone(p, uCarPos, uCarDir, 0.42) + uCar2On * cone(p, uCar2Pos, uCar2Dir, 0.25);
      }`,
    fragmentShader: /* glsl */`
      varying float vA; varying float vL;
      void main(){ vec3 c = vec3(0.55, 0.62, 0.82) * (0.55 + vL * 3.0); gl_FragColor = vec4(c, vA * 0.36); }`,
  });
  const m = new THREE.LineSegments(geo, mat); m.frustumCulled = false; scene.add(m);
  return m;
})();
const splashes = (() => {
  const N = 2200;
  const pos = new Float32Array(N * 3), data = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) data.set([R(-HALF + 0.1, HALF - 0.1), R(0, 24), rand(), Math.floor(R(14, 30))], i * 4);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aData', new THREE.BufferAttribute(data, 4));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: rainUniforms.uTime, uCamZ: rainUniforms.uCamZ, uPR: { value: PR } },
    vertexShader: /* glsl */`
      uniform float uTime, uCamZ, uPR; attribute vec4 aData; varying float vA;
      void main(){
        float z = uCamZ + 2.0 - mod(uCamZ + 2.0 - aData.y, 24.0);
        float ph = fract(uTime * aData.w / 20.0 + aData.z);
        float life = ph / 0.07; float vis = step(ph, 0.07);
        vec3 p = vec3(aData.x, 0.015 + 0.09 * sin(min(life, 1.0) * 3.14159), z);
        vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
        gl_PointSize = vis * clamp(7.0 / -mv.z, 1.0, 4.0) * uPR;
        vA = vis * (1.0 - life) * exp(-(-mv.z) * 0.06);
      }`,
    fragmentShader: /* glsl */`varying float vA; void main(){ vec2 c = gl_PointCoord - 0.5; float a = smoothstep(0.5, 0.1, length(c)) * vA; gl_FragColor = vec4(vec3(0.7,0.75,0.9), a * 0.8); }`,
  });
  const m = new THREE.Points(geo, mat); m.frustumCulled = false; scene.add(m);
  return m;
})();

// ---------------------------------------------------------------- 포스트 프로세싱
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1280, 720), 0.75, 0.55, 0.95);
composer.addPass(bloom);
composer.addPass(new OutputPass());
const finalPass = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uFade: { value: 1 }, uRes: { value: new THREE.Vector2(1280, 720) } },
  vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform float uTime, uFade; uniform vec2 uRes; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec2 c = vUv - 0.5; float r2 = dot(c, c);
      vec2 off = c * r2 * 0.018;
      vec3 col = vec3(texture2D(tDiffuse, vUv - off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv + off).b);
      float vig = smoothstep(0.9, 0.2, length(c * vec2(1.0, 1.25)));
      col *= mix(0.4, 1.0, vig);
      float l = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(col * vec3(0.9, 1.0, 1.1), col, smoothstep(0.0, 0.45, l));
      col += vec3(0.003, 0.006, 0.012);
      col += (h(vUv * uRes + fract(uTime * 7.31) * 113.0) - 0.5) * 0.04;
      gl_FragColor = vec4(col * uFade, 1.0);
    }`,
});
composer.addPass(finalPass);

// ---------------------------------------------------------------- 리사이즈 (16:9 고정)
function resize() {
  const vw = window.innerWidth, vh = window.innerHeight;
  let w = vw, h = Math.round(vw * 9 / 16);
  if (h > vh) { h = vh; w = Math.round(vh * 16 / 9); }
  stage.style.width = w + 'px'; stage.style.height = h + 'px';
  stage.style.setProperty('--u', (h / 100) + 'px');
  renderer.setSize(w, h, false);
  composer.setSize(w, h);
  bloom.setSize(w * PR, h * PR);
  finalPass.uniforms.uRes.value.set(w * PR, h * PR);
  reflector.getRenderTarget().setSize(Math.round(w * PR * 0.6), Math.round(h * PR * 0.6));
  camera.aspect = 16 / 9; camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);

// ---------------------------------------------------------------- 카메라 연출
// 0~6초: 바닥 가까이 낮게, 물웅덩이 위 네온 반사
// 6~11초: 머리 위로 비행차가 지나가고 카메라가 올려다봄
// 11~20초: 다시 내려와 골목 끝, 우산 쓴 인물 쪽으로 천천히 전진 (순찰선이 골목 끝을 비춤)
const camPos = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0.95, 0.30, 9.5),
  new THREE.Vector3(0.75, 0.42, 6.6),
  new THREE.Vector3(0.40, 0.85, 3.4),
  new THREE.Vector3(0.05, 1.35, 0.0),
  new THREE.Vector3(-0.20, 1.55, -3.4),
  new THREE.Vector3(-0.35, 1.62, -7.0),
  new THREE.Vector3(-0.15, 1.62, -11.0),
  new THREE.Vector3(0.25, 1.56, -16.8),
  new THREE.Vector3(0.55, 1.50, -21.8),
], false, 'centripetal');
const camLook = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0.0, 0.9, -8),
  new THREE.Vector3(-0.1, 1.3, -10),
  new THREE.Vector3(0.0, 3.2, -12),
  new THREE.Vector3(0.0, 9.6, -4.5),
  new THREE.Vector3(0.0, 8.0, -26),
  new THREE.Vector3(0.1, 4.6, -40),
  new THREE.Vector3(0.3, 2.9, -42),
  new THREE.Vector3(0.6, 1.9, -39),
  new THREE.Vector3(0.85, 1.6, -37.4),
], false, 'centripetal');
const _p = new THREE.Vector3(), _l = new THREE.Vector3();

function updateCamera(t) {
  const u = t / LOOP;
  camPos.getPoint(u, _p); camLook.getPoint(u, _l);
  // 미세한 핸드헬드 흔들림 (루프 주기에 맞춘 사인 합)
  const w = (k) => Math.sin(2 * Math.PI * k * u);
  _p.x += 0.012 * w(7) + 0.006 * w(13); _p.y += 0.01 * w(9) + 0.004 * w(17);
  _l.x += 0.05 * w(5); _l.y += 0.04 * w(6);
  camera.position.copy(_p); camera.lookAt(_l);
  camera.rotateZ(0.012 * w(3) - 0.01);
  const fov = 40 - 6 * smooth(13, 20, t);
  if (Math.abs(camera.fov - fov) > 1e-4) { camera.fov = fov; camera.updateProjectionMatrix(); }
}

// ---------------------------------------------------------------- 애니메이션
function flicker(mode, t, seed) {
  switch (mode) {
    case 'flicker': {
      const h = hash1(Math.floor(t * 14) + seed * 7.1);
      return h > 0.94 ? 0.12 : h > 0.89 ? 0.55 : 1 - 0.04 * Math.sin(t * 90);
    }
    case 'buzz': {
      const w = (t + seed) % 5;
      if (w < 0.9) return hash1(Math.floor(t * 28) + seed) > 0.45 ? 1 : 0.08;
      return 1;
    }
    case 'blink': return Math.floor(t * 1.0 + seed) % 2 === 0 ? 1 : 0.06;
    case 'dying': { const h = hash1(Math.floor(t * 9) + seed * 3.3); return h > 0.55 ? 0.08 + 0.2 * h : 0.65 + 0.35 * hash1(Math.floor(t * 40) + seed); }
    case 'dead': return 0.05;
    default: return 1 - 0.025 * Math.sin(t * 60 + seed);
  }
}

const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3();
const dummy = new THREE.Object3D();
function update(t) {
  updateCamera(t);
  skyMat.uniforms.uTime.value = t;
  sky.position.copy(camera.position);
  skyline.position.x = camera.position.x; skyline.position.z = camera.position.z;
  reflector.material.uniforms.uTime.value = t;
  rainUniforms.uTime.value = t;
  rainUniforms.uCamZ.value = camera.position.z;

  for (const s of signs) {
    const f = flicker(s.d.mode, t, s.seed);
    s.mat.color.setScalar(s.base * f);
    if (s.light) s.light.intensity = s.lightBase * f;
    if (s.sprite) s.sprite.material.opacity = s.spriteBase * f;
  }
  billboard.mat.color.setScalar(1.4 + 0.2 * Math.sin(t * 2 * Math.PI / 2.5) - (hash1(Math.floor(t * 12)) > 0.96 ? 0.9 : 0));
  billboard.mesh.position.x = 3.5 + (hash1(Math.floor(t * 12) + 5) > 0.97 ? 0.15 : 0);
  for (const b of blinkers) b.mesh.visible = ((t / 2 + b.phase) % 1) < 0.18;
  const tf = flicker('flicker', t * 0.8, 91); tube.mat.color.setRGB(5 * tf, 6 * tf, 6.5 * tf); tube.l.intensity = 12 * tf;
  doorLamp.l.intensity = 9 * (1 - 0.03 * Math.sin(t * 37));

  // 증기
  for (const p of steam) {
    const ph = (t / 4 + p.off) % 1;
    p.s.position.set(p.x + p.drift * ph + 0.3 * Math.sin(ph * 6 + p.off * 9), 0.1 + ph * 3.2, p.z + 0.4 * Math.sin(ph * 4 + p.off * 5));
    const sc = 0.5 + ph * 2.4; p.s.scale.set(sc, sc, 1);
    p.s.material.opacity = 0.16 * Math.sin(Math.PI * ph);
  }

  // 인물: 아주 미세한 움직임
  figure.umb.rotation.z = 0.03 * Math.sin(2 * Math.PI * t / 5);
  figure.umb.rotation.x = 0.02 * Math.sin(2 * Math.PI * t / 4);
  figure.head.rotation.y = 0.15 * smooth(14, 17, t);

  // 주인공 비행차: 카메라 뒤에서 머리 위를 지나 골목 깊숙이
  {
    const u = (t - 6.2) / 7.2;
    const on = u > 0 && u < 1;
    hero.g.visible = on;
    if (on) {
      const z = 34 - u * 125;
      const y = 12.6 - 1.6 * u;
      const x = 0.5 * Math.sin(u * 3.2);
      hero.g.position.set(x, y, z);
      hero.g.rotation.set(-0.05, 0.04 * Math.cos(u * 3.2), 0.07 * Math.sin(u * 6.0));
      tmpV.set(x, y - 0.1, z - 1.2);
      tmpV2.set(x + 0.4 * Math.sin(u * 9), 0, z - 11);
      heroSpot.position.copy(tmpV); heroSpot.target.position.copy(tmpV2); heroSpot.target.updateMatrixWorld();
      heroSpot.intensity = 800 * smooth(0, 0.06, u) * (1 - smooth(0.9, 1, u));
      heroBeam.position.copy(tmpV); heroBeam.lookAt(tmpV2);
      heroBeam.material.uniforms.uInt.value = 0.38 * smooth(0, 0.06, u) * (1 - smooth(0.9, 1, u));
      rainUniforms.uCarPos.value.copy(tmpV); rainUniforms.uCarDir.value.subVectors(tmpV2, tmpV).normalize();
      rainUniforms.uCarOn.value = heroSpot.intensity / 800;
      hero.thrMat.color.setRGB(1.2, 2.4, 6).multiplyScalar(0.85 + 0.15 * Math.sin(t * 50));
    } else {
      heroSpot.intensity = 0; heroBeam.material.uniforms.uInt.value = 0; rainUniforms.uCarOn.value = 0;
    }
  }
  // 순찰선: 골목 끝에 떠서 서치라이트로 훑음
  {
    const on = t > 11.5;
    patrol.g.visible = on;
    if (on) {
      let x, y, z;
      if (t < 14.5) { const a = (t - 11.5) / 3; x = -48 + 48 * (1 - Math.pow(1 - a, 3)); z = -68; y = 11.5; }
      else if (t < 18) { const a = smooth(14.3, 16.8, t); x = 0.3 * Math.sin((t - 14.5) * 1.3); z = -68 + 7.5 * a; y = 11.5 - 1.0 * a; }
      else { const a = (t - 18) / 2; x = 0.3 * Math.sin((t - 14.5) * 1.3); z = -60.5 - 5 * a * a; y = 10.5 + 24 * a * a; }
      y += 0.18 * Math.sin(t * 1.6);
      patrol.g.position.set(x, y, z);
      const turn = smooth(13.4, 15.6, t);
      patrol.g.rotation.set(0.05 - 0.25 * smooth(18, 19.5, t), -Math.PI / 2 - turn * Math.PI / 2, 0.06 * Math.sin(t) * (1 - turn) + 0.02 * Math.sin(t * 1.3));
      const blink = Math.floor(t * 5) % 2 === 0;
      patrol.bar.red.color.setRGB(blink ? 9 : 0.3, 0.2, 0.2);
      patrol.bar.blue.color.setRGB(0.2, 0.5, blink ? 0.4 : 9);
      tmpV.set(x, y - 0.25, z + 1.6);
      tmpV2.set(0.9 + 1.4 * Math.sin(t * 0.9), 0, -45 + 3.5 * Math.sin(t * 0.7));
      const k = smooth(14.0, 15.2, t) * (1 - smooth(18.5, 19.3, t));
      patrolSpot.position.copy(tmpV); patrolSpot.target.position.copy(tmpV2); patrolSpot.target.updateMatrixWorld();
      patrolSpot.intensity = 700 * k;
      patrolBeam.position.copy(tmpV); patrolBeam.lookAt(tmpV2);
      patrolBeam.material.uniforms.uInt.value = 0.45 * k;
      rainUniforms.uCar2Pos.value.copy(tmpV); rainUniforms.uCar2Dir.value.subVectors(tmpV2, tmpV).normalize();
      rainUniforms.uCar2On.value = k;
    } else {
      patrolSpot.intensity = 0; patrolBeam.material.uniforms.uInt.value = 0; rainUniforms.uCar2On.value = 0;
    }
  }

  // 원경 교통
  for (const c of traffic.cars) {
    const l = c.l;
    const ph = (c.off + l.dir * l.k * t / LOOP) % 1; const pp = ph < 0 ? ph + 1 : ph;
    const s = (pp - 0.5) * l.L;
    if (l.axis === 'x') { dummy.position.set(s, l.y, l.z); dummy.scale.set(2.2, 0.45, 0.6); }
    else { dummy.position.set(l.x, l.y, s - 60); dummy.scale.set(0.6, 0.45, 2.2); }
    dummy.updateMatrix(); traffic.mesh.setMatrixAt(c.idx, dummy.matrix);
  }
  traffic.mesh.instanceMatrix.needsUpdate = true;

  // 페이드 & 자막
  const fade = smooth(0, 0.9, t) * (1 - smooth(19.1, 20, t));
  finalPass.uniforms.uFade.value = fade;
  finalPass.uniforms.uTime.value = t;
  card.style.opacity = (smooth(1.4, 2.6, t) * (1 - smooth(5.2, 6.4, t))).toFixed(3);
  card.style.transform = `translateY(${(1 - smooth(1.4, 3.0, t)) * 8}px)`;
}

// ---------------------------------------------------------------- 시작
let t0 = 0;
function frame(now) {
  // rAF 타임스탬프가 t0보다 약간 이를 수 있으므로 음수 방지
  const t = FIXED_T !== null ? clamp(FIXED_T, 0, LOOP - 1e-3) : (Math.max(0, now - t0) / 1000) % LOOP;
  update(t);
  composer.render();
  requestAnimationFrame(frame);
}

function start() {
  SIGN_DEFS.forEach((d, i) => addSign(d, i));
  resize();
  document.getElementById('loading').remove();
  // 셰이더 미리 컴파일 후 시작 시각 기록 → 첫 프레임부터 0초
  update(0); renderer.compile(scene, camera); composer.render();
  t0 = performance.now();
  requestAnimationFrame(frame);
}
start();
