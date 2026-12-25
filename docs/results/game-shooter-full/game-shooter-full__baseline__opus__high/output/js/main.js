// 반응로 방위전 — 3D 탑다운 슈터 1차 플레이어블 빌드
// three.js r160 (CDN 버전 고정), 빌드 도구 없음.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { sfx, unlock as unlockAudio, setMuted, isMuted } from './audio.js';

window.__gameBooted = true;
const DEBUG = new URLSearchParams(location.search).has('debug');

// =====================================================================
// 설정값 (기획서 수치 + 조정값은 주석에 표시)
// =====================================================================
const CFG = {
  arena: 20,            // 40×40m → 반경 20
  bound: 19.55,         // 벽 안쪽 이동 한계
  reactorR: 2.3,
  player: {
    hp: 5, radius: 0.45, hurtRadius: 0.36,
    speed: 7, accelTime: 0.08,
    fireRate: 8, bulletSpeed: 30, spreadDeg: 2, bulletLife: 1.1,
    dashDist: 6, dashTime: 0.15, dashCd: 2, dashBuffer: 0.12,
    invuln: 1.0,
    multiSpreadDeg: 7,
  },
  cam: { pitchDeg: 55, height: 18, lead: 2, follow: 7, fov: 45 },
  enemy: {
    rusher:   { hp: 2, speed: 5,   radius: 0.55, accel: 13, knock: 3.2, score: 100 },
    mini:     { hp: 1, speed: 5.6, radius: 0.4,  accel: 15, knock: 3.6, score: 50 },
    sniper:   { hp: 3, speed: 3,   radius: 0.55, accel: 8,  knock: 2.0, score: 200,
                keep: 12, track: 0.85, lock: 0.35, cdMin: 2.0, cdMax: 3.2, shotSpeed: 24, range: 21 },
    splitter: { hp: 4, speed: 4,   radius: 0.75, accel: 9,  knock: 1.6, score: 150 },
  },
  boss: { hp: 120, speed: 2, radius: 1.9, score: 5000 },
  waves: [
    { rusher: 8 },
    { rusher: 10, sniper: 2 },
    { splitter: 4, rusher: 8 },
    { rusher: 10, sniper: 4, splitter: 4 },
    { rusher: 12, sniper: 6, splitter: 6 },
  ],
  spawn: [ // [간격(초), 한 번에 나오는 수]
    [1.25, 2], [1.1, 2], [1.1, 3], [0.95, 3], [0.85, 3],
  ],
  maxAlive: 48,
  clearBeat: 1.0,       // 웨이브 정리 후 카드가 뜨기까지
  restAfterPick: 4.0,   // 카드 선택 후 다음 웨이브까지 (합계 약 5초 휴식)
  hitFlash: 0.06,
  hitstopKill: 0.04,
};

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
function segCircle(ax, az, bx, bz, cx, cz, r) {
  const dx = bx - ax, dz = bz - az;
  const l2 = dx * dx + dz * dz;
  let t = l2 > 0 ? ((cx - ax) * dx + (cz - az) * dz) / l2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const px = ax + dx * t - cx, pz = az + dz * t - cz;
  return px * px + pz * pz <= r * r;
}
function angLerp(a, b, t) {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return a + d * t;
}

const COL = {
  pBullet: new THREE.Color('#3ee6ff'),
  eBullet: new THREE.Color('#ff7a1a'),
  rusher: new THREE.Color('#e8433a'),
  sniper: new THREE.Color('#a45cff'),
  splitter: new THREE.Color('#8fd63a'),
  boss: new THREE.Color('#ff2d6a'),
  reactor: new THREE.Color('#2f6bff'),
  alarm: new THREE.Color('#ff2028'),
  aimLine: new THREE.Color('#ff1e3c'),
};

// =====================================================================
// 렌더러 · 씬 · 카메라 · 포스트
// =====================================================================
const IS_COARSE = matchMedia('(pointer: coarse)').matches;
const canvas = document.getElementById('game');
const overlay = document.getElementById('overlay');
const octx = overlay.getContext('2d');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
const DPR = Math.min(window.devicePixelRatio || 1, IS_COARSE ? 1.5 : 1.75);
renderer.setPixelRatio(DPR);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05070a);
scene.fog = new THREE.Fog(0x05070a, 36, 75);

const camera = new THREE.PerspectiveCamera(CFG.cam.fov, 1, 0.5, 160);
const CAM_BACK = CFG.cam.height / Math.tan(CFG.cam.pitchDeg * DEG); // ≈12.6m

const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: IS_COARSE ? 0 : 4 });
const composer = new EffectComposer(renderer, rt);
composer.setPixelRatio(DPR);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.8, 0.45, 0.82);
composer.addPass(bloom);
composer.addPass(new OutputPass());

let VW = 1, VH = 1;
function resize() {
  VW = window.innerWidth; VH = window.innerHeight;
  renderer.setSize(VW, VH, false);
  composer.setSize(VW, VH);
  camera.aspect = VW / VH;
  // 세로 화면에서는 가로 시야가 너무 좁아지지 않게 FOV를 넓힌다
  const v = CFG.cam.fov * DEG;
  const hf = 2 * Math.atan(Math.tan(v / 2) * camera.aspect);
  const minH = 60 * DEG;
  camera.fov = hf < minH ? Math.min(85, 2 * Math.atan(Math.tan(minH / 2) / camera.aspect) / DEG) : CFG.cam.fov;
  camera.updateProjectionMatrix();
  overlay.width = Math.round(VW * DPR); overlay.height = Math.round(VH * DPR);
}
window.addEventListener('resize', resize);
resize();

// =====================================================================
// 캔버스 텍스처
// =====================================================================
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const floorTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#2a3036'; g.fillRect(0, 0, w, h);
  const img = g.getImageData(0, 0, w, h); const d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 12; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(img, 0, 0);
  // 서브 패널 4장
  for (let py = 0; py < 2; py++) for (let px = 0; px < 2; px++) {
    const x = px * 256, y = py * 256;
    if ((px + py) % 2 === 0) { // 체커 판
      g.fillStyle = 'rgba(255,255,255,0.025)';
      for (let yy = 12; yy < 250; yy += 18) for (let xx = 12; xx < 250; xx += 18) {
        g.save(); g.translate(x + xx, y + yy); g.rotate(((xx + yy) / 18) % 2 ? 0.8 : -0.8);
        g.fillRect(-5, -1.5, 10, 3); g.restore();
      }
    }
    g.strokeStyle = '#161a1e'; g.lineWidth = 4; g.strokeRect(x + 2, y + 2, 252, 252);
    g.strokeStyle = 'rgba(255,255,255,0.06)'; g.lineWidth = 1; g.strokeRect(x + 5, y + 5, 246, 246);
    g.fillStyle = '#4a525b';
    for (const [rx, ry] of [[12, 12], [244, 12], [12, 244], [244, 244]]) { g.beginPath(); g.arc(x + rx, y + ry, 3, 0, TAU); g.fill(); }
  }
  g.strokeStyle = '#111417'; g.lineWidth = 7; g.strokeRect(0, 0, w, h);
  // 긁힘
  g.strokeStyle = 'rgba(255,255,255,0.035)'; g.lineWidth = 1;
  for (let i = 0; i < 26; i++) { const x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rand(-40, 40), y + rand(-10, 10)); g.stroke(); }
});
floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
floorTex.repeat.set(10, 10);

const crateTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#4b5561'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#3a434d'; g.fillRect(18, 18, w - 36, h - 36);
  g.strokeStyle = '#262c33'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
  g.strokeStyle = '#5b6672'; g.lineWidth = 8;
  g.beginPath(); g.moveTo(18, 18); g.lineTo(w - 18, h - 18); g.moveTo(w - 18, 18); g.lineTo(18, h - 18); g.stroke();
  g.fillStyle = '#c8d2dc'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(210,220,230,0.55)'; g.fillText('K-7', w / 2, h / 2);
  // 붉은 경고 띠
  g.fillStyle = '#7a2228'; g.fillRect(0, h - 22, w, 14);
  g.fillStyle = '#2a1416';
  for (let x = -20; x < w; x += 28) { g.beginPath(); g.moveTo(x, h - 8); g.lineTo(x + 14, h - 22); g.lineTo(x + 24, h - 22); g.lineTo(x + 10, h - 8); g.fill(); }
});

const radialTex = canvasTex(128, 128, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}, false);

const shadowTex = canvasTex(64, 64, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, 'rgba(0,0,0,0.75)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.4)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}, false);

const lineTex = canvasTex(64, 8, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, 0);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.35)');
  gr.addColorStop(0.5, 'rgba(255,255,255,1)'); gr.addColorStop(0.7, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}, false);

const laneTex = canvasTex(64, 64, (g, w, h) => {
  g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,1)'; g.fillRect(0, 0, 5, h); g.fillRect(w - 5, 0, 5, h);
  g.fillStyle = 'rgba(255,255,255,0.55)';
  for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(10, y + 28); g.lineTo(w / 2, y + 6); g.lineTo(w - 10, y + 28); g.lineTo(w - 10, y + 32); g.lineTo(w / 2, y + 12); g.lineTo(10, y + 32); g.fill(); }
}, false);
laneTex.wrapT = THREE.RepeatWrapping;

const flashTex = canvasTex(128, 128, (g, w, h) => {
  g.translate(w / 2, h / 2);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, w / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 4); g.beginPath(); g.ellipse(0, 0, w / 2, w / 12, 0, 0, TAU); g.fill(); }
  g.beginPath(); g.arc(0, 0, w / 5, 0, TAU); g.fill();
}, false);

const hazardTex = canvasTex(256, 64, (g, w, h) => {
  g.fillStyle = '#1a1416'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#7c1e24';
  for (let x = -h; x < w + h; x += 40) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + h, 0); g.lineTo(x + h + 20, 0); g.lineTo(x + 20, h); g.fill(); }
});

// =====================================================================
// 조명 — 비상등(붉은빛) vs 반응로(푸른빛)
// =====================================================================
scene.add(new THREE.HemisphereLight(0x9aa8bb, 0x15181d, 1.15));
const sun = new THREE.DirectionalLight(0xc8d6ff, 0.75);
sun.position.set(6, 20, 10);
scene.add(sun);

const reactorLight = new THREE.PointLight(COL.reactor, 110, 30, 1.7);
reactorLight.position.set(0, 3.2, 0);
scene.add(reactorLight);

const alarmLights = [];
for (const [x, z] of [[-18.5, -18.5], [18.5, -18.5], [-18.5, 18.5], [18.5, 18.5]]) {
  const l = new THREE.PointLight(COL.alarm, 60, 22, 1.6);
  l.position.set(x, 3.0, z);
  scene.add(l);
  alarmLights.push(l);
}
const muzzleLight = new THREE.PointLight(COL.pBullet, 0, 7, 2);
scene.add(muzzleLight);

// =====================================================================
// 경기장
// =====================================================================
const stdMat = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.6, metalness: 0.35 }, o));

{ // 갑판
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), stdMat({ map: floorTex, color: 0xffffff, roughness: 0.72, metalness: 0.3 }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  // 바깥 선체
  const outer = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), stdMat({ color: 0x0d1013, roughness: 0.9, metalness: 0.2 }));
  outer.rotation.x = -Math.PI / 2; outer.position.y = -0.6;
  scene.add(outer);
  // 반응로 주변 푸른 링 표식
  const ringM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x2f6bff).multiplyScalar(1.4), transparent: true, opacity: 0.6, depthWrite: false });
  for (const [r0, r1] of [[3.0, 3.15], [3.6, 3.68]]) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 64), ringM);
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.015; scene.add(ring);
  }
  // 반응로 쪽으로 이어지는 바닥 유도선 (푸른빛)
  const guideM = new THREE.MeshBasicMaterial({ color: 0x1d3f9a, transparent: true, opacity: 0.55, depthWrite: false });
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2;
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 11), guideM);
    gl.rotation.x = -Math.PI / 2; gl.rotation.z = a;
    gl.position.set(Math.sin(a) * 9.5, 0.012, Math.cos(a) * 9.5);
    scene.add(gl);
  }
}

// 벽(게이트 4곳 열림)
const GATE_HALF = 2.5;
const wallMat = stdMat({ color: 0x343b44, roughness: 0.55, metalness: 0.5 });
const stripMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff2030).multiplyScalar(0.55) });
const gates = [
  { name: 'N', ox: 0, oz: -23.5, ix: 0, iz: -18.6, lat: [1, 0] },
  { name: 'S', ox: 0, oz: 23.5, ix: 0, iz: 18.6, lat: [1, 0] },
  { name: 'W', ox: -23.5, oz: 0, ix: -18.6, iz: 0, lat: [0, 1] },
  { name: 'E', ox: 23.5, oz: 0, ix: 18.6, iz: 0, lat: [0, 1] },
];
{
  const segLen = CFG.arena - GATE_HALF + 0.3;
  const segGeo = new THREE.BoxGeometry(segLen, 1.0, 0.6);
  const stripGeo = new THREE.BoxGeometry(segLen, 0.06, 0.18);
  for (const side of [-1, 1]) for (const half of [-1, 1]) {
    const c = half * (GATE_HALF + segLen / 2);
    // 남북 벽
    let w = new THREE.Mesh(segGeo, wallMat); w.position.set(c, 0.5, side * (CFG.arena + 0.3)); scene.add(w);
    let s = new THREE.Mesh(stripGeo, stripMat); s.position.set(c, 1.03, side * (CFG.arena + 0.05)); scene.add(s);
    // 동서 벽
    w = new THREE.Mesh(segGeo, wallMat); w.rotation.y = Math.PI / 2; w.position.set(side * (CFG.arena + 0.3), 0.5, c); scene.add(w);
    s = new THREE.Mesh(stripGeo, stripMat); s.rotation.y = Math.PI / 2; s.position.set(side * (CFG.arena + 0.05), 1.03, c); scene.add(s);
  }
  // 게이트: 경고 띠와 램프
  const hzGeo = new THREE.PlaneGeometry(GATE_HALF * 2, 1.6);
  const hzMat = stdMat({ map: hazardTex, roughness: 0.8, metalness: 0.1 });
  const lampGeo = new THREE.BoxGeometry(0.5, 0.5, 0.5);
  for (const g of gates) {
    const hz = new THREE.Mesh(hzGeo, hzMat);
    hz.rotation.x = -Math.PI / 2;
    if (g.lat[0] === 0) hz.rotation.z = Math.PI / 2;
    hz.position.set(g.ix * 1.04, 0.01, g.iz * 1.04);
    scene.add(hz);
    g.lamps = [];
    g.flash = 0;
    for (const sgn of [-1, 1]) {
      const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff2a2a) });
      const lamp = new THREE.Mesh(lampGeo, m);
      const ex = g.lat[0] * sgn * (GATE_HALF + 0.25), ez = g.lat[1] * sgn * (GATE_HALF + 0.25);
      lamp.position.set((g.ix ? Math.sign(g.ix) * (CFG.arena + 0.3) : 0) + ex, 1.25, (g.iz ? Math.sign(g.iz) * (CFG.arena + 0.3) : 0) + ez);
      scene.add(lamp);
      g.lamps.push(m);
    }
  }
  // 모서리 회전 비상등 기둥
  const poleGeo = new THREE.CylinderGeometry(0.18, 0.25, 2.6, 8);
  const bulbGeo = new THREE.SphereGeometry(0.35, 12, 8);
  for (const l of alarmLights) {
    const pole = new THREE.Mesh(poleGeo, wallMat); pole.position.set(l.position.x, 1.3, l.position.z); scene.add(pole);
    const bulbM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff2028).multiplyScalar(2) });
    const bulb = new THREE.Mesh(bulbGeo, bulbM); bulb.position.set(l.position.x, 2.75, l.position.z); scene.add(bulb);
    l.userData.bulb = bulbM;
  }
  // 바깥 설비 덩어리(분위기용)
  const mGeo = new THREE.BoxGeometry(1, 1, 1);
  const mMat = stdMat({ color: 0x1b2026, roughness: 0.8 });
  for (let i = 0; i < 26; i++) {
    const side = i % 4;
    const t = rand(-26, 26);
    if (Math.abs(t) < 5) continue;
    const off = rand(22.5, 28);
    const b = new THREE.Mesh(mGeo, mMat);
    const sx = rand(1.5, 4), sy = rand(0.6, 2.4), sz = rand(1.5, 4);
    b.scale.set(sx, sy, sz);
    const x = side < 2 ? t : (side === 2 ? -off : off);
    const z = side < 2 ? (side === 0 ? -off : off) : t;
    b.position.set(x, sy / 2 - 0.6, z);
    scene.add(b);
  }
  // 별
  const starGeo = new THREE.BufferGeometry();
  const sp = new Float32Array(900 * 3);
  for (let i = 0; i < 900; i++) {
    const a = Math.random() * TAU, r = rand(45, 120);
    sp[i * 3] = Math.cos(a) * r; sp[i * 3 + 1] = rand(-40, -8); sp[i * 3 + 2] = Math.sin(a) * r - 30;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0x9fb4d0, size: 0.35, sizeAttenuation: true, fog: false })));
}

// 화물 상자(엄폐물) 7개
const crates = [];
{
  const crateMat = stdMat({ map: crateTex, roughness: 0.55, metalness: 0.4 });
  const defs = [
    [-8, -7, 3.2, 2.0], [9, -9, 2.2, 2.2], [12.5, 3.5, 2.0, 3.2], [-12.5, 5, 2.4, 2.4],
    [-4.5, 11, 3.2, 1.8], [7.5, 11.5, 2.2, 2.2], [-14.5, -14, 2.0, 2.0],
  ];
  for (const [x, z, w, d] of defs) {
    const h = 1.7;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), crateMat);
    m.position.set(x, h / 2, z); m.rotation.y = 0;
    scene.add(m);
    if (Math.random() < 0.6) {
      const t = new THREE.Mesh(new THREE.BoxGeometry(w * 0.55, 0.9, d * 0.55), crateMat);
      t.position.set(x + rand(-0.2, 0.2) * w, h + 0.45, z + rand(-0.2, 0.2) * d); t.rotation.y = rand(-0.25, 0.25);
      scene.add(t);
    }
    crates.push({ x, z, hw: w / 2, hd: d / 2 });
  }
}

// 반응로(장식)
const reactor = new THREE.Group();
{
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.6, 0.7, 24), stdMat({ color: 0x2c333b, metalness: 0.6, roughness: 0.4 }));
  base.position.y = 0.35; reactor.add(base);
  const coreMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x3a7bff).multiplyScalar(1.6) });
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 2.8, 20), coreMat);
  core.position.y = 2.0; reactor.add(core);
  reactor.userData.coreMat = coreMat;
  const pillarGeo = new THREE.BoxGeometry(0.35, 3.2, 0.35);
  const pMat = stdMat({ color: 0x3b444e, metalness: 0.6, roughness: 0.4 });
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4;
    const p = new THREE.Mesh(pillarGeo, pMat); p.position.set(Math.cos(a) * 1.55, 2.1, Math.sin(a) * 1.55); reactor.add(p);
  }
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.4, 0.4, 24), pMat); cap.position.y = 3.7; reactor.add(cap);
  const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x5a9bff).multiplyScalar(1.3) });
  reactor.userData.rings = [];
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(1.25 + i * 0.05, 0.05, 6, 40), ringMat);
    r.position.y = 1.1 + i * 0.9; r.rotation.x = Math.PI / 2;
    reactor.add(r); reactor.userData.rings.push(r);
  }
}
reactor.scale.set(1, 0.62, 1); // 높이를 낮춰 뒤쪽의 적/보스를 가리지 않게
scene.add(reactor);

// 충돌 처리
function resolveCircle(o, r, bounds) {
  let hit = false;
  for (let i = 0; i < crates.length; i++) {
    const c = crates[i];
    const nx = clamp(o.x, c.x - c.hw, c.x + c.hw), nz = clamp(o.z, c.z - c.hd, c.z + c.hd);
    const dx = o.x - nx, dz = o.z - nz;
    const d2 = dx * dx + dz * dz;
    if (d2 < r * r) {
      if (d2 > 1e-8) { const d = Math.sqrt(d2); o.x = nx + dx / d * r; o.z = nz + dz / d * r; }
      else {
        const px = c.hw - Math.abs(o.x - c.x) + r, pz = c.hd - Math.abs(o.z - c.z) + r;
        if (px < pz) o.x += (o.x >= c.x ? 1 : -1) * px; else o.z += (o.z >= c.z ? 1 : -1) * pz;
      }
      hit = true;
    }
  }
  const rr = CFG.reactorR + r, d2 = o.x * o.x + o.z * o.z;
  if (d2 < rr * rr) { const d = Math.sqrt(d2) || 0.001; o.x = o.x / d * rr; o.z = o.z / d * rr; hit = true; }
  if (bounds) {
    const b = CFG.arena - 0.45 - r * 0.5;
    if (o.x < -b) { o.x = -b; hit = true; } else if (o.x > b) { o.x = b; hit = true; }
    if (o.z < -b) { o.z = -b; hit = true; } else if (o.z > b) { o.z = b; hit = true; }
  }
  return hit;
}
function pointBlocked(x, z) {
  for (let i = 0; i < crates.length; i++) {
    const c = crates[i];
    if (x > c.x - c.hw && x < c.x + c.hw && z > c.z - c.hd && z < c.z + c.hd) return true;
  }
  return x * x + z * z < CFG.reactorR * CFG.reactorR;
}
// 앞쪽 탐침이 장애물에 막히면 장애물 중심 반대쪽으로 방향을 틀어 미끄러져 돌아간다
const steerOut = { x: 0, z: 0 };
function steerAround(x, z, dx, dz, r) {
  steerOut.x = dx; steerOut.z = dz;
  const probe = r + 1.4;
  const px = x + dx * probe, pz = z + dz * probe;
  let cx = 0, cz = 0, blocked = false;
  if (px * px + pz * pz < (CFG.reactorR + r) * (CFG.reactorR + r)) { blocked = true; cx = 0; cz = 0; }
  else {
    for (let i = 0; i < crates.length; i++) {
      const c = crates[i];
      if (px > c.x - c.hw - r && px < c.x + c.hw + r && pz > c.z - c.hd - r && pz < c.z + c.hd + r) { blocked = true; cx = c.x; cz = c.z; break; }
    }
  }
  if (!blocked) return steerOut;
  const ox = cx - x, oz = cz - z;
  const side = (dx * oz - dz * ox) > 0 ? -1 : 1; // 장애물이 왼쪽이면 오른쪽으로
  const tx = -dz * side, tz = dx * side;
  const nx = dx * 0.35 + tx, nz = dz * 0.35 + tz, l = Math.hypot(nx, nz) || 1;
  steerOut.x = nx / l; steerOut.z = nz / l;
  return steerOut;
}
function rayLength(x, z, dx, dz, maxLen) {
  const step = 0.25;
  for (let d = 0.6; d < maxLen; d += step) {
    const px = x + dx * d, pz = z + dz * d;
    if (pointBlocked(px, pz) || Math.abs(px) > CFG.arena || Math.abs(pz) > CFG.arena) return d;
  }
  return maxLen;
}

// =====================================================================
// 인스턴싱 도우미
// =====================================================================
function makeInst(geo, mat, cap) {
  const m = new THREE.InstancedMesh(geo, mat, cap);
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.frustumCulled = false;
  const a = m.instanceMatrix.array;
  a.fill(0);
  scene.add(m);
  return m;
}
// Y축 회전 + 비균등 스케일 행렬을 바로 기록 (할당 없음)
function setM(mesh, i, x, y, z, rotY, sx, sy, sz) {
  const e = mesh.instanceMatrix.array, o = i * 16;
  const c = Math.cos(rotY), s = Math.sin(rotY);
  e[o] = c * sx; e[o + 1] = 0; e[o + 2] = -s * sx; e[o + 3] = 0;
  e[o + 4] = 0; e[o + 5] = sy; e[o + 6] = 0; e[o + 7] = 0;
  e[o + 8] = s * sz; e[o + 9] = 0; e[o + 10] = c * sz; e[o + 11] = 0;
  e[o + 12] = x; e[o + 13] = y; e[o + 14] = z; e[o + 15] = 1;
}
function zeroM(mesh, i) { mesh.instanceMatrix.array.fill(0, i * 16, i * 16 + 16); }
function initColors(mesh, cap) {
  mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3);
  mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
}
function setC(mesh, i, r, g, b) { const a = mesh.instanceColor.array; a[i * 3] = r; a[i * 3 + 1] = g; a[i * 3 + 2] = b; }

// 명중 시 하얀 번쩍임: 인스턴스별 aFlash 값으로 셰이더에서 흰색과 섞는다
function flashPatch(mat) {
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = 'attribute float aFlash;\nvarying float vFlash;\n' +
      sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vFlash = aFlash;');
    sh.fragmentShader = 'varying float vFlash;\n' +
      sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(2.2), vFlash);');
  };
  mat.customProgramCacheKey = () => 'flash';
  return mat;
}
function withFlash(geo, cap) {
  const g = geo.clone();
  const attr = new THREE.InstancedBufferAttribute(new Float32Array(cap), 1);
  attr.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('aFlash', attr);
  return g;
}

// =====================================================================
// 적 형상
// =====================================================================
const ni = (g) => (g.index ? g.toNonIndexed() : g);
function rusherGeo() {
  const body = new THREE.OctahedronGeometry(0.55, 0); body.scale(0.85, 0.55, 1.35);
  const fin = new THREE.BoxGeometry(1.5, 0.08, 0.38); fin.translate(0, 0, -0.25);
  const tail = new THREE.BoxGeometry(0.12, 0.38, 0.5); tail.translate(0, 0.2, -0.5);
  return mergeGeometries([ni(body), ni(fin), ni(tail)]);
}
function sniperGeo() {
  const body = new THREE.CylinderGeometry(0.3, 0.48, 0.55, 6); body.rotateX(Math.PI / 2);
  const barrel = new THREE.BoxGeometry(0.14, 0.14, 1.3); barrel.translate(0, 0, 0.75);
  const top = new THREE.BoxGeometry(0.7, 0.12, 0.3); top.translate(0, 0.25, -0.1);
  const legL = new THREE.BoxGeometry(0.1, 0.1, 0.8); legL.rotateY(0.7); legL.translate(0.45, -0.1, -0.1);
  const legR = new THREE.BoxGeometry(0.1, 0.1, 0.8); legR.rotateY(-0.7); legR.translate(-0.45, -0.1, -0.1);
  return mergeGeometries([ni(body), ni(barrel), ni(top), ni(legL), ni(legR)]);
}
function splitterGeo() {
  const parts = [ni(new THREE.IcosahedronGeometry(0.62, 0))];
  for (let i = 0; i < 6; i++) {
    const s = new THREE.TetrahedronGeometry(0.28, 0);
    const a = i / 6 * TAU;
    s.translate(Math.cos(a) * 0.62, (i % 2 ? 0.15 : -0.15), Math.sin(a) * 0.62);
    parts.push(ni(s));
  }
  return mergeGeometries(parts);
}

const ENEMY_CAP = 110;
const bodyDefs = {
  rusher: { geo: rusherGeo(), color: COL.rusher, cap: 100 },
  sniper: { geo: sniperGeo(), color: COL.sniper, cap: 24 },
  splitter: { geo: splitterGeo(), color: COL.splitter, cap: 30 },
};
const bodyMeshes = {};
for (const k in bodyDefs) {
  const d = bodyDefs[k];
  const mat = flashPatch(stdMat({ color: d.color, roughness: 0.4, metalness: 0.35, emissive: d.color.clone().multiplyScalar(0.35), flatShading: true }));
  const mesh = makeInst(withFlash(d.geo, d.cap), mat, d.cap);
  mesh.userData.free = []; for (let i = d.cap - 1; i >= 0; i--) mesh.userData.free.push(i);
  bodyMeshes[k] = mesh;
}
const accentMesh = makeInst(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), ENEMY_CAP);
initColors(accentMesh, ENEMY_CAP);
const shadowMesh = makeInst(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
  new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, color: 0xffffff }), ENEMY_CAP + 2);

// =====================================================================
// 탄 (오브젝트 풀 + 인스턴싱)
// =====================================================================
const P_BULLET_CAP = 320, E_BULLET_CAP = 360;
const boxGeo = new THREE.BoxGeometry(1, 1, 1);
const pbCore = makeInst(boxGeo, new THREE.MeshBasicMaterial({ color: COL.pBullet.clone().multiplyScalar(3.2) }), P_BULLET_CAP);
const pbGlow = makeInst(boxGeo, new THREE.MeshBasicMaterial({ color: COL.pBullet.clone().multiplyScalar(1.2), transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }), P_BULLET_CAP);
const sphGeo = new THREE.IcosahedronGeometry(1, 1);
const ebCore = makeInst(sphGeo, new THREE.MeshBasicMaterial({ color: COL.eBullet.clone().multiplyScalar(1.8) }), E_BULLET_CAP);
const ebGlow = makeInst(sphGeo, new THREE.MeshBasicMaterial({ color: COL.eBullet.clone().multiplyScalar(1.0), transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false }), E_BULLET_CAP);

const pBullets = [];
for (let i = 0; i < P_BULLET_CAP; i++) pBullets.push({ on: false, i, x: 0, z: 0, vx: 0, vz: 0, life: 0, pierce: 0, hits: [], hitAny: false });
const eBullets = [];
for (let i = 0; i < E_BULLET_CAP; i++) eBullets.push({ on: false, i, x: 0, z: 0, vx: 0, vz: 0, life: 0, r: 0.22, len: 1 });
let pbCursor = 0, ebCursor = 0;

function firePBullet(x, z, ang, pierce) {
  for (let n = 0; n < P_BULLET_CAP; n++) {
    const b = pBullets[(pbCursor + n) % P_BULLET_CAP];
    if (b.on) continue;
    pbCursor = (b.i + 1) % P_BULLET_CAP;
    b.on = true; b.x = x; b.z = z;
    b.vx = Math.sin(ang) * CFG.player.bulletSpeed; b.vz = Math.cos(ang) * CFG.player.bulletSpeed;
    b.life = CFG.player.bulletLife; b.pierce = pierce; b.hits.length = 0; b.hitAny = false; b.age = 0;
    return b;
  }
  return null;
}
function fireEBullet(x, z, vx, vz, r = 0.22, life = 4) {
  for (let n = 0; n < E_BULLET_CAP; n++) {
    const b = eBullets[(ebCursor + n) % E_BULLET_CAP];
    if (b.on) continue;
    ebCursor = (b.i + 1) % E_BULLET_CAP;
    b.on = true; b.x = x; b.z = z; b.vx = vx; b.vz = vz; b.life = life; b.r = r;
    const sp = Math.hypot(vx, vz);
    b.len = 1 + sp * 0.07;
    return b;
  }
  return null;
}
function killPBullet(b) { b.on = false; zeroM(pbCore, b.i); zeroM(pbGlow, b.i); }
function killEBullet(b) { b.on = false; zeroM(ebCore, b.i); zeroM(ebGlow, b.i); }

// =====================================================================
// 파티클 (불꽃/파편) — 링 버퍼
// =====================================================================
const SPARK_CAP = 900, DEBRIS_CAP = 260;
const sparkMesh = makeInst(boxGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), SPARK_CAP);
initColors(sparkMesh, SPARK_CAP);
const debrisMesh = makeInst(new THREE.TetrahedronGeometry(1, 0), stdMat({ color: 0xffffff, roughness: 0.5, metalness: 0.5, flatShading: true }), DEBRIS_CAP);
initColors(debrisMesh, DEBRIS_CAP);
const sparks = []; for (let i = 0; i < SPARK_CAP; i++) sparks.push({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0, max: 1, size: 0.1, drag: 3, grav: 6 });
const debris = []; for (let i = 0; i < DEBRIS_CAP; i++) debris.push({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0, max: 1, size: 0.1, rx: 0, ry: 0, wx: 0, wy: 0 });
let sparkCur = 0, debrisCur = 0;
let sparkColorDirty = false, debrisColorDirty = false;

function spark(x, y, z, vx, vy, vz, life, size, col, k = 1, drag = 3, grav = 6) {
  const i = sparkCur; sparkCur = (sparkCur + 1) % SPARK_CAP;
  const p = sparks[i];
  p.on = true; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.life = life; p.max = life; p.size = size; p.drag = drag; p.grav = grav;
  setC(sparkMesh, i, col.r * k, col.g * k, col.b * k); sparkColorDirty = true;
}
function chunk(x, y, z, vx, vy, vz, life, size, col) {
  const i = debrisCur; debrisCur = (debrisCur + 1) % DEBRIS_CAP;
  const p = debris[i];
  p.on = true; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.life = life; p.max = life; p.size = size;
  p.rx = rand(0, TAU); p.ry = rand(0, TAU); p.wx = rand(-12, 12); p.wy = rand(-12, 12);
  setC(debrisMesh, i, col.r, col.g, col.b); debrisColorDirty = true;
}
const SPARK_HOT = new THREE.Color('#fff1c4');
const WHITE = new THREE.Color(1, 1, 1);
function burstSparks(x, y, z, n, col, speed, life, size, k = 2.2) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, s = speed * rand(0.35, 1);
    spark(x, y, z, Math.cos(a) * s, rand(0.5, 1.8) * speed * 0.35, Math.sin(a) * s, life * rand(0.6, 1.1), size * rand(0.7, 1.2), col, k);
  }
}
function explode(x, z, col, scale = 1) {
  burstSparks(x, 1, z, Math.round(16 * scale), SPARK_HOT, 9 * Math.sqrt(scale), 0.45, 0.12 * Math.sqrt(scale), 2.6);
  burstSparks(x, 1, z, Math.round(10 * scale), col, 6 * Math.sqrt(scale), 0.6, 0.14 * Math.sqrt(scale), 1.8);
  const n = Math.round(7 * scale);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, s = rand(2, 6) * Math.sqrt(scale);
    chunk(x, 1, z, Math.cos(a) * s, rand(3, 7), Math.sin(a) * s, rand(0.9, 1.5), rand(0.1, 0.2) * Math.sqrt(scale), col);
  }
  ringFx(x, z, col, 0.3, 2.2 * Math.sqrt(scale), 0.35, 1.5);
}

// 링 이펙트(충격파/경고 표식) 풀
const ringGeo = new THREE.RingGeometry(0.86, 1, 48).rotateX(-Math.PI / 2);
const rings = [];
for (let i = 0; i < 20; i++) {
  const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  m.visible = false; m.position.y = 0.05; scene.add(m);
  rings.push({ m, on: false, t: 0, life: 1, r0: 0, r1: 1, k: 1, follow: null });
}
let ringCur = 0;
function ringFx(x, z, col, r0, r1, life, k = 1.5, follow = null) {
  const r = rings[ringCur]; ringCur = (ringCur + 1) % rings.length;
  r.on = true; r.t = 0; r.life = life; r.r0 = r0; r.r1 = r1; r.follow = follow;
  r.m.position.set(x, 0.06, z); r.m.material.color.copy(col).multiplyScalar(k); r.m.visible = true;
  return r;
}

// 조준선/돌진 경로 예고 풀
const teleGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5);
const teles = [];
for (let i = 0; i < 14; i++) {
  const m = new THREE.Mesh(teleGeo, new THREE.MeshBasicMaterial({ map: lineTex, color: COL.aimLine.clone().multiplyScalar(2.2), transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }));
  m.visible = false; m.position.y = 0.9; scene.add(m);
  teles.push({ m, on: false });
}
function getTele(lane = false) {
  for (const t of teles) if (!t.on) {
    t.on = true; t.m.visible = true;
    t.m.material.map = lane ? laneTex : lineTex;
    t.m.material.needsUpdate = true;
    return t;
  }
  return null;
}
function freeTele(t) { if (t) { t.on = false; t.m.visible = false; } }
function setTele(t, x, z, ang, len, width, opacity, y = 0.9) {
  t.m.position.set(x, y, z); t.m.rotation.set(0, ang, 0); t.m.scale.set(width, 1, len);
  t.m.material.opacity = opacity;
}

// =====================================================================
// 플레이어 로봇
// =====================================================================
const player = {
  x: 0, z: 5, vx: 0, vz: 0, hp: 5, maxHp: 5,
  aim: Math.PI, aimX: 0, aimZ: -1, legYaw: Math.PI,
  fireCd: 0, dashT: 0, dashCdT: 0, dashDirX: 0, dashDirZ: 0, dashBuf: 0,
  invuln: 0, alive: true, recoil: 0, muzzle: 0,
  // 강화
  fireMul: 1, moveMul: 1, pierce: 0, ways: 1, dashCd: CFG.player.dashCd,
};
const robot = new THREE.Group();
const robotMats = [];
{
  const bodyM = stdMat({ color: 0xeef3f8, roughness: 0.35, metalness: 0.2, emissive: new THREE.Color(0x4a6070) }); robotMats.push(bodyM);
  const darkM = stdMat({ color: 0x3a434d, roughness: 0.5, metalness: 0.6 }); robotMats.push(darkM);
  const glowM = new THREE.MeshBasicMaterial({ color: COL.pBullet.clone().multiplyScalar(2.2) });
  const legs = new THREE.Group();
  const hover = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.58, 0.32, 16), darkM); hover.position.y = 0.32; legs.add(hover);
  for (const s of [-1, 1]) {
    const tr = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.3, 0.95), darkM); tr.position.set(s * 0.48, 0.22, 0); legs.add(tr);
  }
  const thr = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 16), glowM); thr.position.y = 0.15; legs.add(thr);
  robot.add(legs);
  robot.userData.legs = legs;

  const upper = new THREE.Group(); upper.position.y = 0.72;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.7), bodyM); torso.position.y = 0.2; upper.add(torso);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.26, 0.4), bodyM); head.position.set(-0.08, 0.56, 0.02); upper.add(head);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.05), glowM); visor.position.set(-0.08, 0.58, 0.23); upper.add(visor);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.38, 0.22), darkM); back.position.set(0, 0.25, -0.44); upper.add(back);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.05), glowM); stripe.position.set(0, 0.42, -0.56); upper.add(stripe);
  const gun = new THREE.Group(); gun.position.set(0.36, 0.25, 0.25);
  const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.95), darkM); barrel.position.z = 0.35; gun.add(barrel);
  const tip = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.08), glowM); tip.position.z = 0.84; gun.add(tip);
  upper.add(gun);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.4), bodyM); arm.position.set(-0.52, 0.2, 0.15); upper.add(arm);
  const flash = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ map: flashTex, color: COL.pBullet.clone().multiplyScalar(3), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  flash.rotation.x = -Math.PI / 2; flash.position.set(0, 0, 1.05); flash.visible = false; gun.add(flash);
  robot.add(upper);
  robot.userData.upper = upper; robot.userData.gun = gun; robot.userData.flash = flash;
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  sh.position.y = 0.02; robot.add(sh);
  // 발밑 시안 링: 적이 몰려도 내 위치를 잃지 않게
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.78, 0.9, 40).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: COL.pBullet.clone().multiplyScalar(1.6), transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }));
  ring.position.y = 0.04; robot.add(ring);
  robot.userData.ring = ring;
  robot.scale.setScalar(1.2);
}
scene.add(robot);
const MUZZLE_LOCAL = new THREE.Vector3(0.43, 1.16, 1.35); // 로봇 기준 총구 위치(조준 방향 기준, 1.2배 스케일 반영)

// =====================================================================
// 보스 "관제 코어"
// =====================================================================
const bossObj = new THREE.Group();
const bossParts = {};
{
  const armorM = stdMat({ color: 0x3a3f4c, roughness: 0.35, metalness: 0.65, emissive: new THREE.Color(0x000000) });
  const coreM = new THREE.MeshBasicMaterial({ color: COL.boss.clone().multiplyScalar(1.4) });
  const ringM = new THREE.MeshBasicMaterial({ color: COL.boss.clone().multiplyScalar(1.4) });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.85, 1), coreM); core.position.y = 1.6; bossObj.add(core);
  const shell = new THREE.Group(); shell.position.y = 1.6; bossObj.add(shell);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2;
    const plate = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.5, 0.35), armorM);
    plate.position.set(Math.cos(a) * 1.35, 0, Math.sin(a) * 1.35); plate.rotation.y = -a + Math.PI / 2;
    shell.add(plate);
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.7, 6), armorM);
    spike.rotation.z = -Math.PI / 2; spike.position.set(Math.cos(a) * 1.75, 0, Math.sin(a) * 1.75); spike.rotation.y = -a;
    shell.add(spike);
  }
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.07, 6, 48), ringM); r1.rotation.x = Math.PI / 2; r1.position.y = 1.6; bossObj.add(r1);
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.05, 6, 40), ringM); r2.position.y = 1.6; bossObj.add(r2);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.6, 0.4, 8), armorM); base.position.y = 0.45; bossObj.add(base);
  const eye = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(2.5) }));
  eye.position.set(0, 1.6, 0.9); bossObj.add(eye);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(5, 5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  sh.position.y = 0.03; bossObj.add(sh);
  Object.assign(bossParts, { armorM, coreM, ringM, core, shell, r1, r2 });
}
bossObj.visible = false;
scene.add(bossObj);
const bossLight = new THREE.PointLight(COL.boss, 0, 14, 1.8);
scene.add(bossLight);

const boss = { on: false, x: 0, z: -24, vx: 0, vz: 0, hp: 120, max: 120, state: 'enter', t: 0, phase2: false, flash: 0, last: '',
  aimX: 0, aimZ: 1, tele: null, volleys: 0, volleyT: 0, chargeLeft: 0, summonSpots: [], spin: 0, yaw: 0, tilt: 0, dead: false };

// =====================================================================
// 적 풀
// =====================================================================
const enemies = [];
for (let i = 0; i < ENEMY_CAP; i++) enemies.push({ on: false, i, type: 'rusher', slot: -1, hp: 1, x: 0, z: 0, vx: 0, vz: 0, r: 0.5, yaw: 0,
  flash: 0, stun: 0, entered: false, gate: null, state: 'move', t: 0, cd: 0, aimX: 0, aimZ: 1, tele: null, locked: false, bob: 0, strafe: 1, scale: 1, spawnT: 0 });
let enemyAlive = 0;

function meshKey(type) { return type === 'mini' ? 'rusher' : type; }
function spawnEnemy(type, x, z, entered, gate) {
  let e = null;
  for (const c of enemies) if (!c.on) { e = c; break; }
  if (!e) return null;
  const mesh = bodyMeshes[meshKey(type)];
  const slot = mesh.userData.free.pop();
  if (slot === undefined) return null;
  const d = CFG.enemy[type];
  Object.assign(e, { on: true, type, slot, hp: d.hp, x, z, vx: 0, vz: 0, r: d.radius, flash: 0, stun: 0, entered, gate,
    state: 'move', t: 0, cd: rand(1.0, 2.0), tele: null, locked: false, bob: Math.random() * TAU, strafe: Math.random() < 0.5 ? -1 : 1,
    scale: type === 'mini' ? 0.62 : 1, spawnT: 0 });
  e.yaw = Math.atan2(player.x - x, player.z - z);
  const col = type === 'sniper' ? COL.sniper : type === 'splitter' ? COL.splitter : COL.rusher;
  const k = 3.2;
  setC(accentMesh, e.i, col.r * k + 0.25, col.g * k + 0.25, col.b * k + 0.25);
  accentMesh.instanceColor.needsUpdate = true;
  enemyAlive++;
  return e;
}
function removeEnemy(e) {
  if (!e.on) return;
  e.on = false;
  const mesh = bodyMeshes[meshKey(e.type)];
  zeroM(mesh, e.slot); mesh.geometry.attributes.aFlash.array[e.slot] = 0;
  mesh.userData.free.push(e.slot);
  zeroM(accentMesh, e.i); zeroM(shadowMesh, e.i);
  freeTele(e.tele); e.tele = null;
  enemyAlive--;
}

// =====================================================================
// 게임 상태
// =====================================================================
const G = {
  state: 'title',   // title | play | upgrade | paused | result
  phase: 'wave',    // wave | clear | rest | boss | dead | won
  wave: 0, queue: [], spawnT: 0, phaseT: 0,
  score: 0, kills: 0, shots: 0, hitShots: 0, time: 0,
  hitstop: 0, slowT: 0, timeScale: 1, trauma: 0, lastHitstop: 0,
  upgradesTaken: {}, upgradeOpts: [], upLock: 0, endT: 0, won: false, god: false,
};
let best = 0;
try { best = parseInt(localStorage.getItem('reactorDefenseBest') || '0', 10) || 0; } catch (_) { /* 저장소 없음 */ }

// =====================================================================
// 입력
// =====================================================================
const keys = new Set();
const mouse = { x: 0, y: 0, ndcX: 0, ndcY: 0, down: false, has: false };
const touch = { on: false, move: { id: -1, ox: 0, oy: 0, x: 0, y: 0 }, aim: { id: -1, ox: 0, oy: 0, x: 0, y: 0 } };
const STICK_R = 60;

function anyInput() { unlockAudio(); }
window.addEventListener('keydown', (ev) => {
  anyInput();
  const c = ev.code;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(c)) ev.preventDefault();
  if (ev.repeat) { keys.add(c); return; }
  keys.add(c);
  if (c === 'KeyM') toggleMute();
  if (G.state === 'title' && (c === 'Enter' || c === 'Space')) { startGame(); return; }
  if (G.state === 'result' && (c === 'Enter' || c === 'KeyR')) { startGame(); return; }
  if (c === 'KeyP' || c === 'Escape') { if (G.state === 'play') pauseGame(); else if (G.state === 'paused') resumeGame(); return; }
  if (G.state === 'upgrade' && (c === 'Digit1' || c === 'Digit2' || c === 'Digit3' || c === 'Numpad1' || c === 'Numpad2' || c === 'Numpad3')) {
    pickUpgrade(parseInt(c.slice(-1), 10) - 1);
    return;
  }
  if (c === 'Space' && G.state === 'play') player.dashBuf = CFG.player.dashBuffer;
});
window.addEventListener('keyup', (ev) => keys.delete(ev.code));
window.addEventListener('blur', () => { keys.clear(); mouse.down = false; if (G.state === 'play') pauseGame(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && G.state === 'play') pauseGame(); });
window.addEventListener('contextmenu', (ev) => ev.preventDefault());

function setTouchMode(on) {
  if (touch.on === on) return;
  touch.on = on;
  document.body.classList.toggle('touch', on);
}
window.addEventListener('pointermove', (ev) => {
  if (ev.pointerType === 'mouse') {
    mouse.x = ev.clientX; mouse.y = ev.clientY; mouse.has = true;
    if (touch.on && Math.abs(ev.movementX) + Math.abs(ev.movementY) > 2) setTouchMode(false);
  }
  if (ev.pointerType === 'touch') {
    for (const s of [touch.move, touch.aim]) if (s.id === ev.pointerId) { s.x = ev.clientX; s.y = ev.clientY; }
  }
});
canvas.addEventListener('pointerdown', (ev) => {
  anyInput();
  if (ev.pointerType === 'touch') {
    setTouchMode(true);
    const s = ev.clientX < VW * 0.5 ? touch.move : touch.aim;
    if (s.id === -1) { s.id = ev.pointerId; s.ox = s.x = ev.clientX; s.oy = s.y = ev.clientY; }
    return;
  }
  mouse.x = ev.clientX; mouse.y = ev.clientY; mouse.has = true;
  if (ev.button === 0) mouse.down = true;
  if (ev.button === 2 && G.state === 'play') player.dashBuf = CFG.player.dashBuffer; // 보조: 우클릭 대시
});
function endPointer(ev) {
  if (ev.pointerType === 'touch') {
    for (const s of [touch.move, touch.aim]) if (s.id === ev.pointerId) s.id = -1;
    return;
  }
  if (ev.button === 0) mouse.down = false;
}
window.addEventListener('pointerup', endPointer);
window.addEventListener('pointercancel', endPointer);
document.getElementById('btnDash').addEventListener('pointerdown', (ev) => { ev.preventDefault(); anyInput(); if (G.state === 'play') player.dashBuf = CFG.player.dashBuffer; });
document.getElementById('btnPause').addEventListener('pointerdown', (ev) => { ev.preventDefault(); if (G.state === 'play') pauseGame(); });

function stickVec(s) {
  if (s.id === -1) return [0, 0, 0];
  let dx = s.x - s.ox, dy = s.y - s.oy;
  const d = Math.hypot(dx, dy);
  if (d > STICK_R) { // 스틱이 손가락을 따라오게
    s.ox += dx / d * (d - STICK_R); s.oy += dy / d * (d - STICK_R);
    dx = s.x - s.ox; dy = s.y - s.oy;
  }
  const m = Math.min(1, Math.hypot(dx, dy) / STICK_R);
  return [dx / STICK_R, dy / STICK_R, m];
}

// =====================================================================
// HUD / 화면
// =====================================================================
const $ = (id) => document.getElementById(id);
const ui = {
  hud: $('hud'), hp: $('hp'), wave: $('wave'), remain: $('remain'), score: $('score'), bossbar: $('bossbar'), bossfill: $('bossfill'),
  dash: $('dash'), dashRing: $('dashRing'), btnDash: $('btnDash'), banner: $('banner'), sub: $('subbanner'), perks: $('perks'), mute: $('muteTag'),
  vignette: $('vignette'), title: $('title'), upgrade: $('upgrade'), cards: $('cards'), upKicker: $('upKicker'), pause: $('pause'), result: $('result'),
};
$('loading').classList.add('hidden');
const hpPips = [];
for (let i = 0; i < 5; i++) { const p = document.createElement('div'); p.className = 'pip'; ui.hp.appendChild(p); hpPips.push(p); }
const hudCache = {};
function setText(el, key, v) { if (hudCache[key] !== v) { hudCache[key] = v; el.textContent = v; } }
let bannerT = 0, subT = 0;
function banner(text, dur = 1.6, warn = false) {
  ui.banner.textContent = text; ui.banner.classList.add('show'); ui.banner.classList.toggle('warn', warn); bannerT = dur;
}
function subBanner(text, dur = 1.2) { ui.sub.textContent = text; ui.sub.classList.add('show'); subT = dur; }
function updateBestLabels() {
  const t = best > 0 ? `최고 점수 ${best.toLocaleString('ko-KR')}` : '';
  $('bestTitle').textContent = t; $('bestRes').textContent = t;
}
updateBestLabels();
function toggleMute() { setMuted(!isMuted()); ui.mute.textContent = isMuted() ? 'M 음소거됨' : 'M 소리 켜짐'; }

$('btnStart').addEventListener('click', () => { anyInput(); startGame(); });
$('btnRestart').addEventListener('click', () => { anyInput(); startGame(); });
$('btnResume').addEventListener('click', () => resumeGame());
$('btnRestartP').addEventListener('click', () => { startGame(); });

function show(el, on) { el.classList.toggle('hidden', !on); }

// =====================================================================
// 강화
// =====================================================================
const UPGRADES = [
  { id: 'rate', icon: '≫', name: '연사 강화', desc: () => `연사 속도 +20%<br>${(CFG.player.fireRate * player.fireMul).toFixed(1)} → ${(CFG.player.fireRate * player.fireMul * 1.2).toFixed(1)}발/초`,
    can: () => true, apply: () => { player.fireMul *= 1.2; } },
  { id: 'move', icon: '➤', name: '추진기 출력', desc: () => `이동 속도 +10%<br>${(CFG.player.speed * player.moveMul).toFixed(1)} → ${(CFG.player.speed * player.moveMul * 1.1).toFixed(1)}m/s`,
    can: () => true, apply: () => { player.moveMul *= 1.1; } },
  { id: 'pierce', icon: '⇶', name: '관통탄', desc: () => `탄이 적을 1회 더 관통<br>현재 관통 ${player.pierce}회 → ${player.pierce + 1}회`,
    can: () => true, apply: () => { player.pierce += 1; } },
  { id: 'heal', icon: '✚', name: '긴급 수리', desc: () => `체력 2 회복<br>${player.hp} → ${Math.min(player.maxHp, player.hp + 2)} / ${player.maxHp}`,
    can: () => player.hp < player.maxHp, apply: () => { player.hp = Math.min(player.maxHp, player.hp + 2); } },
  { id: 'dash', icon: '↯', name: '대시 냉각', desc: () => `대시 재사용 -0.5초<br>${player.dashCd.toFixed(1)}초 → ${Math.max(0.5, player.dashCd - 0.5).toFixed(1)}초`,
    can: () => player.dashCd > 0.51, apply: () => { player.dashCd = Math.max(0.5, player.dashCd - 0.5); } },
  { id: 'multi', icon: '⋔', name: () => (player.ways === 1 ? '탄 2갈래' : '탄 +1갈래'), desc: () => `한 번에 ${player.ways + 1}갈래로 발사<br>현재 ${player.ways}갈래`,
    can: () => player.ways < 4, apply: () => { player.ways += 1; } },
];
const UP_NAMES = { rate: '연사', move: '이동', pierce: '관통', heal: '수리', dash: '대시', multi: '갈래' };

function openUpgrade() {
  G.state = 'upgrade';
  mouse.down = false;
  let pool = UPGRADES.filter((u) => u.can());
  shuffle(pool);
  if (pool.length < 3) pool = pool.concat(shuffle(UPGRADES.filter((u) => !pool.includes(u)))).slice(0, 3);
  G.upgradeOpts = pool.slice(0, 3);
  ui.upKicker.textContent = `웨이브 ${G.wave + 1} 정리 완료`;
  ui.cards.innerHTML = '';
  G.upgradeOpts.forEach((u, i) => {
    const c = document.createElement('div');
    c.className = 'card';
    const nm = typeof u.name === 'function' ? u.name() : u.name;
    const lv = G.upgradesTaken[u.id] || 0;
    c.innerHTML = `<div class="key">[${i + 1}]</div><div class="icon">${u.icon}</div><div class="name">${nm}</div><div class="desc">${u.desc()}</div>` +
      `<div class="lvl">${u.id === 'heal' ? '즉시 적용' : (lv ? `보유 ${lv}단계` : '신규')}</div>`;
    c.addEventListener('click', () => pickUpgrade(i));
    ui.cards.appendChild(c);
  });
  G.upLock = 0.3;
  show(ui.upgrade, true);
}
function pickUpgrade(i) {
  if (G.state !== 'upgrade' || G.upLock > 0) return;
  const u = G.upgradeOpts[i];
  if (!u) return;
  u.apply();
  G.upgradesTaken[u.id] = (G.upgradesTaken[u.id] || 0) + 1;
  sfx.pick();
  show(ui.upgrade, false);
  refreshPerks();
  G.state = 'play';
  G.phase = 'rest';
  G.phaseT = CFG.restAfterPick;
  lastT = performance.now();
}
function refreshPerks() {
  ui.perks.innerHTML = '';
  for (const id in G.upgradesTaken) {
    if (id === 'heal') continue;
    const d = document.createElement('div'); d.className = 'perk';
    d.textContent = `${UP_NAMES[id]} ×${G.upgradesTaken[id]}`;
    ui.perks.appendChild(d);
  }
}

// =====================================================================
// 흐름
// =====================================================================
function clearWorld() {
  for (const e of enemies) if (e.on) removeEnemy(e);
  for (const b of pBullets) if (b.on) killPBullet(b);
  for (const b of eBullets) if (b.on) killEBullet(b);
  for (let i = 0; i < SPARK_CAP; i++) { sparks[i].on = false; zeroM(sparkMesh, i); }
  for (let i = 0; i < DEBRIS_CAP; i++) { debris[i].on = false; zeroM(debrisMesh, i); }
  for (const r of rings) { r.on = false; r.m.visible = false; }
  for (const t of teles) freeTele(t);
  boss.on = false; boss.dead = false; boss.tele = null; bossObj.visible = false; bossLight.intensity = 0;
  enemyAlive = 0;
}
function startGame() {
  clearWorld();
  Object.assign(player, { x: 0, z: 5.5, vx: 0, vz: 0, hp: CFG.player.hp, maxHp: CFG.player.hp, aim: Math.PI, aimX: 0, aimZ: -1, legYaw: Math.PI,
    fireCd: 0, dashT: 0, dashCdT: 0, dashBuf: 0, invuln: 0, alive: true, recoil: 0, muzzle: 0,
    fireMul: 1, moveMul: 1, pierce: 0, ways: 1, dashCd: CFG.player.dashCd });
  robot.visible = true;
  Object.assign(G, { state: 'play', phase: 'rest', wave: 0, queue: [], spawnT: 0, phaseT: 1.6, score: 0, kills: 0, shots: 0, hitShots: 0, time: 0,
    hitstop: 0, slowT: 0, timeScale: 1, trauma: 0, lastHitstop: -1, upgradesTaken: {}, upgradeOpts: [], endT: 0, won: false, bossBooms: 0 });
  G.nextIsFirst = true;
  refreshPerks();
  show(ui.title, false); show(ui.result, false); show(ui.pause, false); show(ui.upgrade, false); show(ui.hud, true);
  show(ui.bossbar, false); ui.bossfill.classList.remove('enraged');
  camTarget.set(player.x, 0, player.z - CFG.cam.lead);
  for (const k in hudCache) delete hudCache[k];
  banner('반응로를 지켜라', 1.5);
  subBanner('드론 떼 접근 중', 1.5);
  mouse.down = false;
  lastT = performance.now();
}
function pauseGame() {
  if (G.state !== 'play') return;
  G.state = 'paused'; show(ui.pause, true); mouse.down = false;
}
function resumeGame() {
  if (G.state !== 'paused') return;
  G.state = 'play'; show(ui.pause, false); lastT = performance.now();
}
function beginWave(i) {
  G.wave = i; G.phase = 'wave';
  const def = CFG.waves[i];
  const q = [];
  for (const k in def) for (let n = 0; n < def[k]; n++) q.push(k);
  shuffle(q);
  // 첫 묶음은 돌진 드론으로 시작해 웨이브의 리듬을 잡는다
  const lead = [];
  for (let n = 0; n < 3; n++) { const k = q.indexOf('rusher'); if (k < 0) break; lead.push(q.splice(k, 1)[0]); }
  G.queue = lead.concat(q);
  G.spawnT = 0.8;
  banner(`웨이브 ${i + 1}`, 1.4);
  subBanner(waveHint(i), 1.8);
  sfx.waveStart();
}
function waveHint(i) {
  return ['돌진 드론 — 거리를 두고 쏴라', '저격 드론 — 붉은 조준선이 고정되면 대시!', '분열 드론 — 몰리기 전에 처치하라', '전 기종 혼성 편대', '최대 규모 편대 — 버텨라'][i] || '';
}
function beginBoss() {
  G.phase = 'boss'; G.wave = 5;
  Object.assign(boss, { on: true, x: 0, z: -25, vx: 0, vz: 0, hp: CFG.boss.hp, max: CFG.boss.hp, state: 'enter', t: 0, phase2: false, flash: 0,
    last: '', tele: null, volleys: 0, chargeLeft: 0, summonSpots: [], spin: 0, yaw: 0, tilt: 0, dead: false, cycle: 0 });
  bossObj.visible = true;
  bossParts.coreM.color.copy(COL.boss).multiplyScalar(1.4);
  show(ui.bossbar, true); ui.bossfill.style.width = '100%';
  banner('경고: 관제 코어 접근', 2.2, true);
  subBanner('패턴 사이의 빈틈을 노려라', 2.2);
  sfx.alarm();
  gates[0].flash = 2;
}
function waveCleared() {
  G.phase = 'clear'; G.phaseT = CFG.clearBeat;
  G.score += 250 * (G.wave + 1);
  for (const b of eBullets) if (b.on) { burstSparks(b.x, 1, b.z, 3, COL.eBullet, 3, 0.3, 0.08); killEBullet(b); }
  banner('웨이브 클리어', 1.0);
  subBanner(`보너스 +${250 * (G.wave + 1)}`, 1.0);
}
function endGame(won) {
  G.state = 'result';
  mouse.down = false;
  const acc = G.shots ? Math.round(G.hitShots / G.shots * 100) : 0;
  const m = Math.floor(G.time / 60), s = Math.floor(G.time % 60);
  $('resKicker').textContent = won ? '작전 성공' : '작전 실패';
  $('resTitle').textContent = won ? '승리 — 반응로 사수' : '게임 오버';
  $('resLead').textContent = won ? '관제 코어가 무력화되고 정거장의 통제권을 되찾았다.' : '정비 로봇이 파괴되었다. 반응로가 드론 떼에 노출됐다.';
  $('sTime').textContent = `${m}:${String(s).padStart(2, '0')}`;
  $('sKills').textContent = String(G.kills);
  $('sAcc').textContent = `${acc}%`;
  $('sWave').textContent = G.wave >= 5 ? '보스' : `${G.wave + 1} / 5`;
  $('sScore').textContent = G.score.toLocaleString('ko-KR');
  if (G.score > best) { best = G.score; try { localStorage.setItem('reactorDefenseBest', String(best)); } catch (_) { /* 무시 */ } }
  updateBestLabels();
  if (G.score >= best && G.score > 0) $('bestRes').textContent = `최고 점수 갱신! ${best.toLocaleString('ko-KR')}`;
  show(ui.hud, false); show(ui.result, true);
  if (won) sfx.victory(); else sfx.defeat();
}

// =====================================================================
// 피해 처리
// =====================================================================
function addTrauma(v) { G.trauma = Math.min(1, G.trauma + v); }
function hitstop(t) {
  if (G.time - G.lastHitstop < 0.09) return; // 연속 처치 때 끊김이 쌓이지 않게
  G.lastHitstop = G.time;
  G.hitstop = Math.max(G.hitstop, t);
}
function damageEnemy(e, dmg, dx, dz, hx, hz) {
  e.hp -= dmg;
  e.flash = CFG.hitFlash;
  const kb = CFG.enemy[e.type].knock;
  e.vx += dx * kb; e.vz += dz * kb;
  burstSparks(hx, 1, hz, 4, WHITE, 5, 0.18, 0.07, 2.5);
  sfx.hit();
  if (e.hp <= 0) killEnemy(e, dx, dz);
}
function killEnemy(e, dx = 0, dz = 0, silent = false) {
  const col = e.type === 'sniper' ? COL.sniper : e.type === 'splitter' ? COL.splitter : COL.rusher;
  explode(e.x, e.z, col, e.type === 'mini' ? 0.6 : e.type === 'splitter' ? 1.3 : 1);
  G.kills++;
  G.score += CFG.enemy[e.type].score;
  if (!silent) { addTrauma(0.16); hitstop(CFG.hitstopKill); sfx.kill(false); }
  const x = e.x, z = e.z;
  removeEnemy(e);
  if (e.type === 'splitter' && !silent) {
    // 탄 방향의 좌우로 갈라진다
    let px = -dz, pz = dx;
    if (Math.abs(px) + Math.abs(pz) < 0.01) { const a = Math.random() * TAU; px = Math.cos(a); pz = Math.sin(a); }
    for (const s of [-1, 1]) {
      const m = spawnEnemy('mini', x + px * s * 0.6, z + pz * s * 0.6, true, null);
      if (m) { m.vx = px * s * 7; m.vz = pz * s * 7; m.stun = 0.25; }
    }
  }
}
function hurtPlayer(srcX, srcZ) {
  if (!player.alive || player.invuln > 0 || player.dashT > 0 || G.god) return false;
  player.hp -= 1;
  player.invuln = CFG.player.invuln;
  addTrauma(0.62);
  sfx.hurt();
  ui.vignette.style.opacity = '1';
  ui.hp.classList.add('hurt'); setTimeout(() => ui.hp.classList.remove('hurt'), 120);
  burstSparks(player.x, 1, player.z, 14, COL.alarm, 6, 0.35, 0.1, 2);
  const dx = player.x - srcX, dz = player.z - srcZ, d = Math.hypot(dx, dz) || 1;
  player.vx += dx / d * 6; player.vz += dz / d * 6;
  if (player.hp <= 0) killPlayer();
  return true;
}
function killPlayer() {
  player.alive = false; player.hp = 0;
  robot.visible = false;
  explode(player.x, player.z, COL.pBullet, 2.2);
  explode(player.x, player.z, WHITE, 1.2);
  addTrauma(1);
  G.phase = 'dead'; G.endT = 1.8; G.slowT = 0.8;
  sfx.kill(true);
  banner('기체 파괴', 1.8, true);
}

// =====================================================================
// 업데이트: 플레이어
// =====================================================================
const raycaster = new THREE.Raycaster();
const aimPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.0);
const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector2();

function updatePlayer(dt) {
  const P = player;
  if (!P.alive) return;
  // 입력
  let ix = 0, iz = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) iz -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) iz += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1;
  let fire = mouse.down;
  if (touch.on) {
    const [mx, my, mm] = stickVec(touch.move);
    if (mm > 0.12) { ix += mx; iz += my; }
    const [ax, ay, am] = stickVec(touch.aim);
    if (am > 0.2) { P.aim = Math.atan2(ax, ay); fire = am > 0.35; }
  } else if (mouse.has) {
    tmpV2.set((mouse.x / VW) * 2 - 1, -(mouse.y / VH) * 2 + 1);
    raycaster.setFromCamera(tmpV2, camera);
    if (raycaster.ray.intersectPlane(aimPlane, tmpV)) {
      const dx = tmpV.x - P.x, dz = tmpV.z - P.z;
      if (dx * dx + dz * dz > 0.25) P.aim = Math.atan2(dx, dz);
    }
  }
  if (G.bot) { // 디버그 전용 자동 조준(?debug)
    let bd = 1e9, tx = 0, tz = 0;
    for (const e of enemies) if (e.on && e.entered) { const d = Math.hypot(e.x - P.x, e.z - P.z); if (d < bd) { bd = d; tx = e.x; tz = e.z; } }
    if (boss.on && !boss.dead) { const d = Math.hypot(boss.x - P.x, boss.z - P.z); if (d < bd) { bd = d; tx = boss.x; tz = boss.z; } }
    if (bd < 1e9) { P.aim = Math.atan2(tx - P.x, tz - P.z); fire = true; }
    const a = Math.atan2(P.x, P.z) + 0.6; // 경기장을 크게 돌며 이동
    ix = Math.sin(a) * 9 - P.x; iz = Math.cos(a) * 9 - P.z;
  }
  P.aimX = Math.sin(P.aim); P.aimZ = Math.cos(P.aim);
  const il = Math.hypot(ix, iz);
  if (il > 1) { ix /= il; iz /= il; }

  // 대시
  P.dashCdT = Math.max(0, P.dashCdT - dt);
  P.dashBuf = Math.max(0, P.dashBuf - dt);
  if (P.dashBuf > 0 && P.dashCdT <= 0 && P.dashT <= 0) {
    P.dashBuf = 0;
    let dx = ix, dz = iz;
    if (Math.hypot(dx, dz) < 0.2) { dx = P.aimX; dz = P.aimZ; }
    const d = Math.hypot(dx, dz); dx /= d; dz /= d;
    P.dashDirX = dx; P.dashDirZ = dz; P.dashT = CFG.player.dashTime; P.dashCdT = P.dashCd;
    sfx.dash();
    ringFx(P.x, P.z, COL.pBullet, 0.4, 1.8, 0.25, 2);
  }
  const speed = CFG.player.speed * P.moveMul;
  if (P.dashT > 0) {
    P.dashT -= dt;
    const ds = CFG.player.dashDist / CFG.player.dashTime;
    P.vx = P.dashDirX * ds; P.vz = P.dashDirZ * ds;
    for (let i = 0; i < 3; i++) spark(P.x + rand(-0.3, 0.3), rand(0.4, 1.4), P.z + rand(-0.3, 0.3), -P.vx * 0.05, 0, -P.vz * 0.05, 0.25, 0.16, COL.pBullet, 1.6, 6, 0);
    if (P.dashT <= 0) { P.vx = P.dashDirX * speed; P.vz = P.dashDirZ * speed; }
  } else {
    const tx = ix * speed, tz = iz * speed;
    const dvx = tx - P.vx, dvz = tz - P.vz;
    const dl = Math.hypot(dvx, dvz);
    const maxStep = speed / CFG.player.accelTime * dt;
    if (dl <= maxStep) { P.vx = tx; P.vz = tz; } else { P.vx += dvx / dl * maxStep; P.vz += dvz / dl * maxStep; }
  }
  P.x += P.vx * dt; P.z += P.vz * dt;
  resolveCircle(P, CFG.player.radius, true);

  // 사격
  const interval = 1 / (CFG.player.fireRate * P.fireMul);
  P.fireCd -= dt;
  if (fire && G.phase !== 'dead') {
    while (P.fireCd <= 0) { shoot(); P.fireCd += interval; }
  } else if (P.fireCd < 0) P.fireCd = 0;

  P.invuln = Math.max(0, P.invuln - dt);
  P.recoil = Math.max(0, P.recoil - dt * 8);
  P.muzzle = Math.max(0, P.muzzle - dt);
  const mv = Math.hypot(P.vx, P.vz);
  if (mv > 0.5) P.legYaw = angLerp(P.legYaw, Math.atan2(P.vx, P.vz), 1 - Math.exp(-dt * 14));
}

function shoot() {
  const P = player;
  const c = Math.cos(P.aim), s = Math.sin(P.aim);
  // 총구 월드 위치 (조준 방향 기준 회전)
  const mx = P.x + MUZZLE_LOCAL.x * c + MUZZLE_LOCAL.z * s;
  const mz = P.z - MUZZLE_LOCAL.x * s + MUZZLE_LOCAL.z * c;
  const n = P.ways;
  for (let i = 0; i < n; i++) {
    const off = (i - (n - 1) / 2) * CFG.player.multiSpreadDeg * DEG;
    const ang = P.aim + off + rand(-CFG.player.spreadDeg, CFG.player.spreadDeg) * DEG;
    // 총구가 벽/상자 안이면 몸 중심에서 발사
    const ok = !pointBlocked(mx, mz);
    if (firePBullet(ok ? mx : P.x, ok ? mz : P.z, ang, P.pierce)) G.shots++;
  }
  P.recoil = 1; P.muzzle = 0.045;
  sfx.shoot();
}

// =====================================================================
// 업데이트: 탄
// =====================================================================
function updatePBullets(dt) {
  for (let k = 0; k < P_BULLET_CAP; k++) {
    const b = pBullets[k];
    if (!b.on) continue;
    const ax = b.x, az = b.z;
    b.x += b.vx * dt; b.z += b.vz * dt; b.life -= dt; b.age += dt;
    if (b.life <= 0 || Math.abs(b.x) > CFG.arena + 1 || Math.abs(b.z) > CFG.arena + 1) { killPBullet(b); continue; }
    if (pointBlocked(b.x, b.z)) {
      burstSparks(b.x - b.vx * 0.01, 1, b.z - b.vz * 0.01, 3, COL.pBullet, 4, 0.18, 0.06, 2.5);
      killPBullet(b); continue;
    }
    const dl = Math.hypot(b.vx, b.vz), dx = b.vx / dl, dz = b.vz / dl;
    let dead = false;
    for (let j = 0; j < ENEMY_CAP && !dead; j++) {
      const e = enemies[j];
      if (!e.on) continue;
      const r = e.r * e.scale + 0.14;
      if (Math.abs(e.x - b.x) > r + 1 || Math.abs(e.z - b.z) > r + 1) continue;
      if (!segCircle(ax, az, b.x, b.z, e.x, e.z, r)) continue;
      if (b.hits.includes(e.i)) continue;
      if (!b.hitAny) { b.hitAny = true; G.hitShots++; }
      damageEnemy(e, 1, dx, dz, b.x, b.z);
      if (b.pierce > 0) { b.pierce--; b.hits.push(e.i); } else dead = true;
    }
    if (!dead && boss.on && !boss.dead && segCircle(ax, az, b.x, b.z, boss.x, boss.z, CFG.boss.radius + 0.14) && !b.hits.includes(-1)) {
      if (!b.hitAny) { b.hitAny = true; G.hitShots++; }
      damageBoss(1, b.x, b.z);
      if (b.pierce > 0) { b.pierce--; b.hits.push(-1); } else dead = true;
    }
    if (dead) { killPBullet(b); continue; }
    // 렌더: 머리 위치에서 뒤쪽으로 꼬리(탄 궤적)
    const len = Math.min(1.3, 0.35 + b.age * 14);
    const yaw = Math.atan2(b.vx, b.vz);
    setM(pbCore, k, b.x - dx * len * 0.5, 1.0, b.z - dz * len * 0.5, yaw, 0.11, 0.11, len);
    setM(pbGlow, k, b.x - dx * len * 0.45, 1.0, b.z - dz * len * 0.45, yaw, 0.3, 0.3, len + 0.2);
  }
  pbCore.instanceMatrix.needsUpdate = true; pbGlow.instanceMatrix.needsUpdate = true;
}
function updateEBullets(dt) {
  const P = player;
  for (let k = 0; k < E_BULLET_CAP; k++) {
    const b = eBullets[k];
    if (!b.on) continue;
    const ax = b.x, az = b.z;
    b.x += b.vx * dt; b.z += b.vz * dt; b.life -= dt;
    if (b.life <= 0 || Math.abs(b.x) > CFG.arena + 1 || Math.abs(b.z) > CFG.arena + 1) { killEBullet(b); continue; }
    if (pointBlocked(b.x, b.z)) { burstSparks(b.x, 1, b.z, 4, COL.eBullet, 4, 0.2, 0.07); killEBullet(b); continue; }
    if (P.alive && segCircle(ax, az, b.x, b.z, P.x, P.z, CFG.player.hurtRadius + b.r * 0.8)) {
      if (hurtPlayer(b.x - b.vx, b.z - b.vz)) { killEBullet(b); continue; }
    }
    const yaw = Math.atan2(b.vx, b.vz);
    setM(ebCore, k, b.x, 1.0, b.z, yaw, b.r, b.r, b.r * b.len);
    setM(ebGlow, k, b.x - b.vx * 0.01, 1.0, b.z - b.vz * 0.01, yaw, b.r * 1.6, b.r * 1.6, b.r * 1.6 * b.len);
  }
  ebCore.instanceMatrix.needsUpdate = true; ebGlow.instanceMatrix.needsUpdate = true;
}

// =====================================================================
// 업데이트: 적
// =====================================================================
const projV = new THREE.Vector3();
function onScreen(x, z, margin = 1.0) {
  projV.set(x, 1, z).project(camera);
  return projV.z < 1 && Math.abs(projV.x) < margin && Math.abs(projV.y) < margin;
}
function pickGate() {
  const off = gates.filter((g) => !onScreen(g.ox, g.oz, 1.08) && !onScreen(g.ix, g.iz, 1.0));
  if (off.length) return off[(Math.random() * off.length) | 0];
  let bestG = gates[0], bd = -1;
  for (const g of gates) { const d = Math.hypot(g.ix - player.x, g.iz - player.z); if (d > bd) { bd = d; bestG = g; } }
  return bestG;
}
function spawnGroup(n) {
  const g = pickGate();
  g.flash = 1;
  for (let i = 0; i < n && G.queue.length; i++) {
    if (enemyAlive >= CFG.maxAlive) break;
    const type = G.queue.shift();
    const lat = rand(-1.6, 1.6), back = i * 1.2;
    const dirx = Math.sign(g.ox) || 0, dirz = Math.sign(g.oz) || 0;
    spawnEnemy(type, g.ox + g.lat[0] * lat + dirx * back, g.oz + g.lat[1] * lat + dirz * back, false, g);
  }
}

function updateEnemies(dt) {
  const P = player;
  for (let j = 0; j < ENEMY_CAP; j++) {
    const e = enemies[j];
    if (!e.on) continue;
    const d = CFG.enemy[e.type];
    e.flash -= dt; e.stun -= dt; e.bob += dt * 3; e.spawnT += dt;
    let tx = P.x, tz = P.z;
    if (!e.entered) {
      tx = e.gate.ix + (e.gate.lat[0] ? clamp(e.x, -2, 2) : 0);
      tz = e.gate.iz + (e.gate.lat[1] ? clamp(e.z, -2, 2) : 0);
      if (Math.abs(e.x) < CFG.arena - 1.2 && Math.abs(e.z) < CFG.arena - 1.2) e.entered = true;
    }
    let dx = tx - e.x, dz = tz - e.z;
    const dist = Math.hypot(dx, dz) || 0.001;
    dx /= dist; dz /= dist;
    const pdx = P.x - e.x, pdz = P.z - e.z, pdist = Math.hypot(pdx, pdz) || 0.001;
    let wantX = 0, wantZ = 0, spd = d.speed;

    if (e.type === 'sniper' && e.entered) {
      const S = CFG.enemy.sniper;
      if (e.state === 'move') {
        e.cd -= dt;
        if (pdist > S.keep + 1.5) { wantX = pdx / pdist; wantZ = pdz / pdist; }
        else if (pdist < S.keep - 1.5) { wantX = -pdx / pdist; wantZ = -pdz / pdist; }
        else { wantX = -pdz / pdist * e.strafe * 0.6; wantZ = pdx / pdist * e.strafe * 0.6; }
        if (e.cd <= 0 && pdist < S.range && P.alive && G.phase !== 'clear') {
          e.state = 'aim'; e.t = 0; e.locked = false; e.tele = getTele(false);
          if (!e.tele) { e.state = 'move'; e.cd = 0.5; }
        }
        if (Math.random() < dt * 0.25) e.strafe *= -1;
        e.yaw = angLerp(e.yaw, Math.atan2(pdx, pdz), 1 - Math.exp(-dt * 6));
      } else if (e.state === 'aim') {
        e.t += dt;
        spd = 0;
        if (e.t < S.track) { e.aimX = pdx / pdist; e.aimZ = pdz / pdist; }
        else if (!e.locked) { e.locked = true; sfx.aimLock(); }
        e.yaw = Math.atan2(e.aimX, e.aimZ);
        const mx = e.x + e.aimX * 0.9, mz = e.z + e.aimZ * 0.9;
        const len = rayLength(mx, mz, e.aimX, e.aimZ, 34);
        if (e.tele) {
          const flick = 0.55 + 0.25 * Math.sin(e.t * 40);
          const prog = Math.min(1, e.t / S.track);
          if (!e.locked) setTele(e.tele, mx, mz, e.yaw, len, 0.16 + prog * 0.16, 0.3 + prog * 0.4 * flick);
          else setTele(e.tele, mx, mz, e.yaw, len, 0.6, (Math.sin(e.t * 60) > 0 ? 1 : 0.7));
        }
        if (e.t >= S.track + S.lock) {
          fireEBullet(mx, mz, e.aimX * S.shotSpeed, e.aimZ * S.shotSpeed, 0.24, 2.5);
          sfx.enemyShot();
          burstSparks(mx, 1, mz, 6, COL.eBullet, 4, 0.2, 0.08);
          e.vx -= e.aimX * 3; e.vz -= e.aimZ * 3;
          freeTele(e.tele); e.tele = null;
          e.state = 'move'; e.cd = rand(S.cdMin, S.cdMax);
        }
      }
    } else if (e.type === 'sniper') {
      wantX = dx; wantZ = dz;
      e.yaw = angLerp(e.yaw, Math.atan2(dx, dz), 1 - Math.exp(-dt * 6));
    } else {
      wantX = dx; wantZ = dz;
      if (e.type === 'splitter') { // 좌우로 흔들리며 접근
        const w = Math.sin(e.bob * 0.9) * 0.45;
        wantX += -dz * w; wantZ += dx * w;
      }
    }

    if (e.entered && (wantX || wantZ)) {
      const wl = Math.hypot(wantX, wantZ);
      const s = steerAround(e.x, e.z, wantX / wl, wantZ / wl, e.r * e.scale);
      wantX = s.x * Math.min(1, wl); wantZ = s.z * Math.min(1, wl);
    }
    // 조향
    if (e.stun > 0) {
      const f = Math.exp(-dt * 5); e.vx *= f; e.vz *= f;
    } else {
      const wl = Math.hypot(wantX, wantZ);
      const tvx = wl > 0 ? wantX / Math.max(1, wl) * spd : 0, tvz = wl > 0 ? wantZ / Math.max(1, wl) * spd : 0;
      const dvx = tvx - e.vx, dvz = tvz - e.vz, dl = Math.hypot(dvx, dvz);
      const step = d.accel * dt;
      if (dl <= step) { e.vx = tvx; e.vz = tvz; } else { e.vx += dvx / dl * step; e.vz += dvz / dl * step; }
    }
    e.x += e.vx * dt; e.z += e.vz * dt;
    if (e.entered) resolveCircle(e, e.r * e.scale, true);
    if (e.type !== 'sniper') {
      const sp = Math.hypot(e.vx, e.vz);
      if (sp > 0.3) e.yaw = angLerp(e.yaw, Math.atan2(e.vx, e.vz), 1 - Math.exp(-dt * 10));
    }

    // 플레이어와 충돌
    if (P.alive && P.dashT <= 0) {
      const rr = e.r * e.scale + CFG.player.radius * 0.85;
      const cx = P.x - e.x, cz = P.z - e.z, cd2 = cx * cx + cz * cz;
      if (cd2 < rr * rr) {
        const cdist = Math.sqrt(cd2) || 0.001;
        hurtPlayer(e.x, e.z);
        e.vx = -cx / cdist * 8; e.vz = -cz / cdist * 8; e.stun = 0.45;
      }
    }
  }
  // 서로 밀어내기
  for (let a = 0; a < ENEMY_CAP; a++) {
    const A = enemies[a];
    if (!A.on) continue;
    for (let b = a + 1; b < ENEMY_CAP; b++) {
      const B = enemies[b];
      if (!B.on) continue;
      const dx = B.x - A.x, dz = B.z - A.z;
      const rr = (A.r * A.scale + B.r * B.scale) * 0.95;
      if (Math.abs(dx) > rr || Math.abs(dz) > rr) continue;
      const d2 = dx * dx + dz * dz;
      if (d2 < rr * rr && d2 > 1e-6) {
        const d = Math.sqrt(d2), push = (rr - d) * 0.5;
        const nx = dx / d, nz = dz / d;
        A.x -= nx * push; A.z -= nz * push; B.x += nx * push; B.z += nz * push;
      }
    }
    if (boss.on && !boss.dead) {
      const dx = A.x - boss.x, dz = A.z - boss.z, rr = A.r * A.scale + CFG.boss.radius;
      const d2 = dx * dx + dz * dz;
      if (d2 < rr * rr && d2 > 1e-6) { const d = Math.sqrt(d2); A.x = boss.x + dx / d * rr; A.z = boss.z + dz / d * rr; }
    }
  }
}

function renderEnemies(t) {
  for (const k in bodyMeshes) bodyMeshes[k].geometry.attributes.aFlash.needsUpdate = true;
  for (let j = 0; j < ENEMY_CAP; j++) {
    const e = enemies[j];
    if (!e.on) continue;
    const mesh = bodyMeshes[meshKey(e.type)];
    const pop = Math.min(1, e.spawnT * 4);
    const s = e.scale * (0.6 + 0.4 * pop) * (e.flash > 0 ? 1.12 : 1);
    const y = (e.type === 'splitter' ? 1.0 : 0.95) + Math.sin(e.bob) * 0.12;
    let sy = s, sz = s;
    if (e.type === 'sniper' && e.state === 'aim' && e.locked) { sz = s * 1.08; sy = s * 0.92; }
    let yaw = e.yaw;
    if (e.type === 'splitter') yaw += t * 1.5;
    setM(mesh, e.slot, e.x, y, e.z, yaw, s, sy, sz);
    mesh.geometry.attributes.aFlash.array[e.slot] = e.flash > 0 ? 1 : 0;
    // 눈(발광부)
    const fz = e.type === 'sniper' ? 0.35 : e.type === 'splitter' ? 0 : 0.55;
    const fy = e.type === 'splitter' ? 0 : 0.12;
    let as = (e.type === 'splitter' ? 0.3 : 0.13) * e.scale;
    if (e.type === 'sniper' && e.state === 'aim') as *= 1.4 + Math.sin(e.t * 30) * 0.3;
    setM(accentMesh, e.i, e.x + Math.sin(e.yaw) * fz * e.scale, y + fy * e.scale, e.z + Math.cos(e.yaw) * fz * e.scale, 0, as, as, as);
    if (e.type === 'sniper') {
      if (e.state === 'aim') setC(accentMesh, e.i, 4, 0.3, 0.4); else setC(accentMesh, e.i, COL.sniper.r * 3.2 + 0.25, COL.sniper.g * 3.2 + 0.25, COL.sniper.b * 3.2 + 0.25);
      accentMesh.instanceColor.needsUpdate = true;
    }
    const ss = e.r * e.scale * 2.6;
    setM(shadowMesh, e.i, e.x, 0.025, e.z, 0, ss, 1, ss);
  }
  for (const k in bodyMeshes) bodyMeshes[k].instanceMatrix.needsUpdate = true;
  accentMesh.instanceMatrix.needsUpdate = true;
  shadowMesh.instanceMatrix.needsUpdate = true;
}

// =====================================================================
// 업데이트: 보스
// =====================================================================
function damageBoss(dmg, hx, hz) {
  if (boss.state === 'enter' && boss.z < -CFG.arena + 1) return;
  boss.hp -= dmg;
  boss.flash = CFG.hitFlash;
  burstSparks(hx, 1.2, hz, 4, WHITE, 5, 0.18, 0.07, 2.5);
  sfx.hit();
  if (!boss.phase2 && boss.hp <= boss.max * 0.5) {
    boss.phase2 = true;
    banner('관제 코어 과부하', 1.6, true);
    subBanner('패턴이 빨라진다!', 1.6);
    addTrauma(0.35);
    ringFx(boss.x, boss.z, COL.boss, 1, 9, 0.7, 2.5);
    bossParts.coreM.color.set('#ff1a3a').multiplyScalar(1.7);
    ui.bossfill.classList.add('enraged');
    sfx.alarm();
  }
  if (boss.hp <= 0) killBoss();
}
function killBoss() {
  boss.dead = true; boss.hp = 0;
  freeTele(boss.tele); boss.tele = null;
  G.score += CFG.boss.score + player.hp * 1000;
  G.kills++;
  G.slowT = 1.2; // 실제 1.2초 × 0.25배속 = 게임 시간 0.3초 슬로모션
  addTrauma(1);
  sfx.kill(true);
  explode(boss.x, boss.z, COL.boss, 3);
  explode(boss.x, boss.z, WHITE, 1.5);
  ringFx(boss.x, boss.z, COL.boss, 1, 14, 1.2, 3);
  for (const e of enemies) if (e.on) killEnemy(e, 0, 0, true);
  for (const b of eBullets) if (b.on) killEBullet(b);
  G.phase = 'won'; G.endT = 2.6; G.won = true;
  G.bossBooms = 6; G.bossBoomT = 0.2;
  banner('관제 코어 격파', 2.4);
  subBanner(`보너스 +${(CFG.boss.score + player.hp * 1000).toLocaleString('ko-KR')}`, 2.4);
}
function bossNextPattern() {
  const opts = ['ring', 'charge', 'summon'];
  let next;
  if (!boss.phase2) next = opts[boss.cycle++ % 3];
  else { const c = opts.filter((o) => o !== boss.last); next = c[(Math.random() * c.length) | 0]; }
  // 소환이 너무 잦지 않게
  if (next === 'summon' && enemyAlive >= 8) next = 'ring';
  boss.last = next;
  return next;
}
function updateBoss(dt) {
  if (!boss.on || boss.dead) return;
  const B = boss, P = player, p2 = B.phase2;
  const tf = p2 ? 0.72 : 1; // 2페이즈 예고·간격 단축
  B.t += dt; B.flash -= dt; B.spin += dt * (p2 ? 2.2 : 1.2);
  const pdx = P.x - B.x, pdz = P.z - B.z, pd = Math.hypot(pdx, pdz) || 0.001;
  let mvx = 0, mvz = 0;
  switch (B.state) {
    case 'enter':
      mvz = 4.5;
      if (B.z >= -11) { B.state = 'idle'; B.t = 0; B.gap = 1.0; }
      break;
    case 'idle': {
      if (pd > 5) {
        const s = steerAround(B.x, B.z, pdx / pd, pdz / pd, CFG.boss.radius);
        mvx = s.x * CFG.boss.speed; mvz = s.z * CFG.boss.speed;
      }
      if (B.t >= B.gap) {
        const n = bossNextPattern();
        B.t = 0;
        if (n === 'ring') { B.state = 'ringTele'; sfx.charge(); ringFx(B.x, B.z, COL.eBullet, 5, 2.0, 0.8 * tf, 1.8, B); }
        else if (n === 'charge') { B.state = 'chargeTele'; B.tele = getTele(true); sfx.charge(); }
        else {
          B.state = 'summonTele'; B.summonSpots.length = 0;
          const cnt = p2 ? 4 : 3;
          for (let i = 0; i < cnt; i++) {
            const a = Math.atan2(pdx, pdz) + Math.PI + (i - (cnt - 1) / 2) * 0.9;
            const o = { x: clamp(B.x + Math.sin(a) * 3.4, -18, 18), z: clamp(B.z + Math.cos(a) * 3.4, -18, 18) };
            resolveCircle(o, 0.6, true);
            B.summonSpots.push(o);
            ringFx(o.x, o.z, COL.sniper, 1.4, 0.3, 0.8 * tf, 2.2);
          }
          sfx.charge();
        }
      }
      break;
    }
    case 'ringTele':
      if (B.t >= 0.8 * tf) { B.state = 'ring'; B.t = 0; B.volleys = p2 ? 4 : 3; B.volleyT = 0; B.ringOff = Math.random() * TAU; }
      break;
    case 'ring':
      B.volleyT -= dt;
      if (B.volleyT <= 0 && B.volleys > 0) {
        const n = p2 ? 22 : 18, sp = p2 ? 8.5 : 7;
        const off = B.ringOff + (B.volleys % 2) * (Math.PI / n);
        for (let i = 0; i < n; i++) {
          const a = off + i / n * TAU;
          fireEBullet(B.x + Math.sin(a) * 1.9, B.z + Math.cos(a) * 1.9, Math.sin(a) * sp, Math.cos(a) * sp, 0.22, 5);
        }
        sfx.enemyShot();
        B.volleys--; B.volleyT = p2 ? 0.32 : 0.42;
        ringFx(B.x, B.z, COL.eBullet, 1.5, 3, 0.3, 2);
      }
      if (B.volleys <= 0 && B.volleyT <= 0) { B.state = 'recover'; B.t = 0; B.rec = 0.5; }
      break;
    case 'chargeTele': {
      const track = 0.6 * tf, lock = 0.4 * tf;
      if (B.t < track) { B.aimX = pdx / pd; B.aimZ = pdz / pd; }
      else if (!B.locked) { B.locked = true; sfx.aimLock(); }
      const len = Math.min(17, rayLength(B.x, B.z, B.aimX, B.aimZ, 17) + 1);
      B.yaw = Math.atan2(B.aimX, B.aimZ);
      if (B.tele) {
        const prog = Math.min(1, B.t / track);
        setTele(B.tele, B.x, B.z, B.yaw, len, CFG.boss.radius * 2, B.locked ? (Math.sin(B.t * 50) > 0 ? 0.75 : 0.5) : 0.15 + 0.25 * prog, 0.08);
        B.tele.m.material.map.offset.y = -B.t * 2;
      }
      B.chargeLen = len;
      if (B.t >= track + lock) {
        freeTele(B.tele); B.tele = null; B.locked = false;
        B.state = 'charge'; B.t = 0; B.chargeLeft = len;
      }
      break;
    }
    case 'charge': {
      const sp = p2 ? 19 : 16;
      mvx = B.aimX * sp; mvz = B.aimZ * sp;
      B.chargeLeft -= sp * dt;
      spark(B.x - B.aimX * 1.5 + rand(-0.6, 0.6), 0.5, B.z - B.aimZ * 1.5 + rand(-0.6, 0.6), -B.aimX * 3, 1, -B.aimZ * 3, 0.3, 0.14, COL.boss, 2);
      if (B.chargeLeft <= 0) { B.state = 'stunned'; B.t = 0; B.rec = p2 ? 0.75 : 1.1; }
      break;
    }
    case 'summonTele':
      if (B.t >= 0.8 * tf) {
        B.summonSpots.forEach((o, i) => {
          const type = p2 && i === B.summonSpots.length - 1 ? 'splitter' : 'rusher';
          const e = spawnEnemy(type, o.x, o.z, true, null);
          if (e) burstSparks(o.x, 1, o.z, 10, COL.sniper, 4, 0.3, 0.1);
        });
        B.state = 'recover'; B.t = 0; B.rec = 0.6;
      }
      break;
    case 'recover':
    case 'stunned':
      if (B.t >= B.rec) { B.state = 'idle'; B.t = 0; B.gap = (p2 ? 0.8 : 1.4); }
      break;
  }
  B.x += mvx * dt; B.z += mvz * dt;
  if (B.state !== 'enter') {
    const px = B.x, pz = B.z;
    const hit = resolveCircle(B, CFG.boss.radius, true);
    if (hit && B.state === 'charge') {
      const moved = Math.hypot(B.x - px, B.z - pz);
      if (moved > 0.05) { // 상자/벽에 부딪혀 멈춤 → 빈틈
        B.state = 'stunned'; B.t = 0; B.rec = p2 ? 0.9 : 1.3;
        addTrauma(0.35); sfx.thud();
        burstSparks(B.x + B.aimX * 1.8, 1, B.z + B.aimZ * 1.8, 18, WHITE, 7, 0.4, 0.12);
      }
    }
  }
  // 접촉 피해
  if (P.alive) {
    const rr = CFG.boss.radius + CFG.player.radius * 0.8;
    if (pd < rr) {
      if (hurtPlayer(B.x, B.z)) { /* 피해 */ }
      const nx = pdx / pd, nz = pdz / pd;
      P.x = B.x + nx * rr; P.z = B.z + nz * rr;
      if (P.dashT <= 0) { P.vx += nx * 4; P.vz += nz * 4; }
    }
  }
}
function renderBoss(rdt, t) {
  if (!boss.on) return;
  const B = boss;
  if (B.dead) {
    bossObj.visible = false; bossLight.intensity = 0;
    return;
  }
  bossObj.position.set(B.x, Math.sin(t * 2) * 0.12, B.z);
  if (B.state !== 'chargeTele' && B.state !== 'charge') B.yaw = angLerp(B.yaw, Math.atan2(player.x - B.x, player.z - B.z), 1 - Math.exp(-rdt * 3));
  bossObj.rotation.y = B.yaw;
  const tilt = B.state === 'charge' ? 0.25 : B.state === 'stunned' ? -0.12 : 0;
  B.tilt = lerp(B.tilt, tilt, 1 - Math.exp(-rdt * 10));
  bossObj.rotation.x = B.tilt;
  bossParts.shell.rotation.y = B.spin;
  bossParts.r1.rotation.z = B.spin * 0.7;
  bossParts.r2.rotation.y = -B.spin * 1.3;
  let pulse = 1;
  if (B.state === 'ringTele') pulse = 1 + B.t * 0.55;
  if (B.state === 'summonTele') pulse = 1 + Math.sin(B.t * 30) * 0.15;
  if (B.state === 'stunned') pulse = 0.7;
  bossParts.core.scale.setScalar(pulse);
  const fk = B.flash > 0 ? 0.9 : 0;
  bossParts.armorM.emissive.setRGB(fk, fk, fk);
  const stunFlick = B.state === 'stunned' ? (Math.sin(t * 25) > 0 ? 0.4 : 1) : 1;
  bossLight.position.set(B.x, 2.5, B.z);
  bossLight.intensity = (B.state === 'ringTele' ? 45 : 22) * stunFlick;
  bossLight.color.copy(B.state === 'ringTele' ? COL.eBullet : B.state === 'summonTele' ? COL.sniper : COL.boss);
  ui.bossfill.style.width = `${Math.max(0, B.hp / B.max * 100)}%`;
}

// =====================================================================
// 업데이트: 파티클 / 링
// =====================================================================
const dummy = new THREE.Object3D();
function updateParticles(dt) {
  for (let i = 0; i < SPARK_CAP; i++) {
    const p = sparks[i];
    if (!p.on) continue;
    p.life -= dt;
    if (p.life <= 0) { p.on = false; zeroM(sparkMesh, i); continue; }
    const f = Math.exp(-p.drag * dt);
    p.vx *= f; p.vz *= f; p.vy = p.vy * f - p.grav * dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (p.y < 0.05) { p.y = 0.05; p.vy = Math.abs(p.vy) * 0.3; }
    const s = p.size * (p.life / p.max);
    const sp = Math.hypot(p.vx, p.vz);
    setM(sparkMesh, i, p.x, p.y, p.z, Math.atan2(p.vx, p.vz), s, s, s * (1 + sp * 0.12));
  }
  sparkMesh.instanceMatrix.needsUpdate = true;
  if (sparkColorDirty) { sparkMesh.instanceColor.needsUpdate = true; sparkColorDirty = false; }
  for (let i = 0; i < DEBRIS_CAP; i++) {
    const p = debris[i];
    if (!p.on) continue;
    p.life -= dt;
    if (p.life <= 0) { p.on = false; zeroM(debrisMesh, i); continue; }
    p.vy -= 18 * dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (p.y < p.size) { p.y = p.size; p.vy = Math.abs(p.vy) * 0.35; p.vx *= 0.6; p.vz *= 0.6; p.wx *= 0.6; p.wy *= 0.6; }
    p.rx += p.wx * dt; p.ry += p.wy * dt;
    const s = p.size * Math.min(1, p.life / 0.3);
    dummy.position.set(p.x, p.y, p.z); dummy.rotation.set(p.rx, p.ry, 0); dummy.scale.setScalar(s);
    dummy.updateMatrix();
    debrisMesh.setMatrixAt(i, dummy.matrix);
  }
  debrisMesh.instanceMatrix.needsUpdate = true;
  if (debrisColorDirty) { debrisMesh.instanceColor.needsUpdate = true; debrisColorDirty = false; }
  for (const r of rings) {
    if (!r.on) continue;
    r.t += dt;
    const k = r.t / r.life;
    if (k >= 1) { r.on = false; r.m.visible = false; continue; }
    if (r.follow) r.m.position.set(r.follow.x, 0.06, r.follow.z);
    const e = 1 - Math.pow(1 - k, 2);
    const s = lerp(r.r0, r.r1, e);
    r.m.scale.set(s, 1, s);
    r.m.material.opacity = r.r1 < r.r0 ? 0.35 + 0.65 * k : 1 - k;
  }
}

// =====================================================================
// 카메라
// =====================================================================
const camTarget = new THREE.Vector3(0, 0, 0);
const camDesired = new THREE.Vector3();
function updateCamera(rdt, t, override = null) {
  const P = player;
  if (override) camDesired.copy(override);
  else camDesired.set(P.x + P.aimX * CFG.cam.lead, 0, P.z + P.aimZ * CFG.cam.lead);
  camTarget.lerp(camDesired, 1 - Math.exp(-rdt * CFG.cam.follow));
  G.trauma = Math.max(0, G.trauma - rdt * 1.7);
  const sh = G.trauma * G.trauma;
  const ox = (Math.sin(t * 47.3) + Math.sin(t * 23.1) * 0.5) * sh * 0.9;
  const oz = (Math.sin(t * 41.7 + 1.3) + Math.sin(t * 19.9) * 0.5) * sh * 0.9;
  camera.position.set(camTarget.x + ox, CFG.cam.height, camTarget.z + CAM_BACK + oz);
  camera.lookAt(camTarget.x + ox * 0.6, 0, camTarget.z + oz * 0.6);
  camera.rotateZ(Math.sin(t * 37.1) * sh * 0.035);
}

// =====================================================================
// 화면 밖 적 표시 · 가상 스틱
// =====================================================================
const arrowCol = { rusher: '#ff5a50', mini: '#ff5a50', sniper: '#b46bff', splitter: '#9be03a' };
function drawArrow(x, y, ang, size, color, alpha) {
  octx.save();
  octx.translate(x, y); octx.rotate(ang);
  octx.globalAlpha = alpha;
  octx.fillStyle = color;
  octx.shadowColor = color; octx.shadowBlur = 8 * DPR;
  octx.beginPath();
  octx.moveTo(size, 0); octx.lineTo(-size * 0.7, size * 0.75); octx.lineTo(-size * 0.35, 0); octx.lineTo(-size * 0.7, -size * 0.75);
  octx.closePath(); octx.fill();
  octx.restore();
}
function edgeIndicator(x, z, color, size, alpha) {
  projV.set(x, 1, z).project(camera);
  let nx = projV.x, ny = projV.y;
  if (projV.z > 1) { nx = -nx; ny = -ny; }
  if (projV.z <= 1 && Math.abs(nx) <= 0.98 && Math.abs(ny) <= 0.98) return;
  const W = overlay.width, H = overlay.height;
  const cx = W / 2, cy = H / 2;
  const dx = nx * cx, dy = -ny * cy;
  const m = 26 * DPR;
  const k = Math.min((cx - m) / Math.max(1e-3, Math.abs(dx)), (cy - m) / Math.max(1e-3, Math.abs(dy)));
  drawArrow(cx + dx * k, cy + dy * k, Math.atan2(dy, dx), size * DPR, color, alpha);
}
function drawOverlay(t) {
  octx.clearRect(0, 0, overlay.width, overlay.height);
  if (G.state !== 'play' && G.state !== 'paused' && G.state !== 'upgrade') return;
  for (let j = 0; j < ENEMY_CAP; j++) {
    const e = enemies[j];
    if (!e.on) continue;
    const d = Math.hypot(e.x - player.x, e.z - player.z);
    const aiming = e.type === 'sniper' && e.state === 'aim';
    const size = aiming ? 15 + Math.sin(t * 30) * 3 : e.type === 'mini' ? 7 : 10;
    edgeIndicator(e.x, e.z, aiming ? '#ff2a40' : arrowCol[e.type], size, clamp(1.25 - d / 40, 0.45, 1));
  }
  if (boss.on && !boss.dead) edgeIndicator(boss.x, boss.z, '#ff2d6a', 20, 1);
  if (touch.on && G.state === 'play') {
    for (const [s, col] of [[touch.move, '#3ee6ff'], [touch.aim, '#ffffff']]) {
      if (s.id === -1) continue;
      octx.globalAlpha = 0.35; octx.strokeStyle = col; octx.lineWidth = 3 * DPR;
      octx.beginPath(); octx.arc(s.ox * DPR, s.oy * DPR, STICK_R * DPR, 0, TAU); octx.stroke();
      octx.globalAlpha = 0.6; octx.fillStyle = col;
      const dx = s.x - s.ox, dy = s.y - s.oy, d = Math.hypot(dx, dy), k = d > STICK_R ? STICK_R / d : 1;
      octx.beginPath(); octx.arc((s.ox + dx * k) * DPR, (s.oy + dy * k) * DPR, 24 * DPR, 0, TAU); octx.fill();
    }
    octx.globalAlpha = 1;
  }
}

// =====================================================================
// HUD 갱신
// =====================================================================
const DASH_C = 2 * Math.PI * 27;
function updateHUD() {
  const P = player;
  for (let i = 0; i < 5; i++) {
    const off = i >= P.hp;
    if (hudCache['hp' + i] !== off) { hudCache['hp' + i] = off; hpPips[i].classList.toggle('off', off); }
  }
  const waveTxt = G.phase === 'boss' || G.wave >= 5 ? '최종 — 관제 코어' : `웨이브 ${G.wave + 1} / 5`;
  setText(ui.wave, 'wave', waveTxt);
  let remain = enemyAlive + (G.phase === 'wave' ? G.queue.length : 0) + (boss.on && !boss.dead ? 1 : 0);
  if (G.phase === 'rest' || G.phase === 'clear') remain = 0;
  setText(ui.remain, 'remain', G.phase === 'rest' ? `다음 웨이브까지 ${Math.ceil(G.phaseT)}초` : `남은 적 ${remain}`);
  setText(ui.score, 'score', G.score.toLocaleString('ko-KR'));
  const prog = P.dashCdT <= 0 ? 1 : 1 - P.dashCdT / P.dashCd;
  const off = (DASH_C * (1 - prog)).toFixed(1);
  if (hudCache.dash !== off) { hudCache.dash = off; ui.dashRing.style.strokeDashoffset = off; }
  const ready = P.dashCdT <= 0;
  if (hudCache.dashReady !== ready) {
    hudCache.dashReady = ready;
    ui.dash.classList.toggle('ready', ready); ui.dash.classList.toggle('cool', !ready); ui.btnDash.classList.toggle('cool', !ready);
  }
}

// =====================================================================
// 메인 루프
// =====================================================================
let lastT = performance.now();
let clock = 0;
const titleCam = new THREE.Vector3();
function update(dt, rdt) {
  G.upLock = Math.max(0, G.upLock - rdt);
  if (G.phase !== 'dead' && G.phase !== 'won') G.time += dt;
  updatePlayer(dt);

  // 웨이브 흐름
  if (G.phase === 'rest') {
    G.phaseT -= dt;
    if (G.phaseT <= 0) {
      const next = G.nextIsFirst ? 0 : G.wave + 1;
      G.nextIsFirst = false;
      if (next < CFG.waves.length) beginWave(next); else beginBoss();
    }
  } else if (G.phase === 'wave') {
    G.spawnT -= dt;
    if (G.spawnT <= 0 && G.queue.length) {
      const [iv, n] = CFG.spawn[G.wave];
      if (enemyAlive < CFG.maxAlive) spawnGroup(n + (G.wave >= 4 && Math.random() < 0.4 ? 1 : 0));
      G.spawnT = iv * rand(0.85, 1.15);
    }
    if (!G.queue.length && enemyAlive === 0) waveCleared();
  } else if (G.phase === 'clear') {
    G.phaseT -= rdt;
    if (G.phaseT <= 0) openUpgrade();
  } else if (G.phase === 'dead' || G.phase === 'won') {
    G.endT -= rdt;
    if (G.phase === 'won' && G.bossBooms > 0) {
      G.bossBoomT -= rdt;
      if (G.bossBoomT <= 0) {
        G.bossBooms--; G.bossBoomT = 0.22;
        explode(boss.x + rand(-2.5, 2.5), boss.z + rand(-2.5, 2.5), Math.random() < 0.5 ? COL.boss : WHITE, 1.6);
        addTrauma(0.3); sfx.kill(true);
      }
    }
    if (G.endT <= 0) { endGame(G.phase === 'won'); return; }
  }

  updateEnemies(dt);
  updateBoss(dt);
  updatePBullets(dt);
  updateEBullets(dt);
  updateParticles(dt);
}

function animateScene(rdt, t, simT) {
  // 비상등 점멸과 반응로 맥동
  for (let i = 0; i < alarmLights.length; i++) {
    const l = alarmLights[i];
    const k = 0.5 + 0.5 * Math.sin(t * 3.2 + i * 1.6);
    l.intensity = 25 + 55 * k * k;
    l.userData.bulb.color.setRGB(0.6 + 2.2 * k, 0.05 + 0.1 * k, 0.08 + 0.1 * k);
  }
  const rp = 0.85 + 0.15 * Math.sin(t * 2.1);
  reactorLight.intensity = 110 * rp;
  reactor.userData.coreMat.color.setRGB(0.25 * rp * 1.1, 0.5 * rp * 1.1, 1.0 * rp * 1.25);
  reactor.userData.rings.forEach((r, i) => { r.rotation.z = t * (0.6 + i * 0.35) * (i % 2 ? -1 : 1); r.position.y = 1.1 + i * 0.9 + Math.sin(t * 1.5 + i) * 0.15; });
  for (const g of gates) {
    g.flash = Math.max(0, g.flash - rdt * 1.2);
    const on = g.flash > 0 ? (Math.sin(t * 22) > 0 ? 3 : 0.4) : 0.7 + 0.3 * Math.sin(t * 3);
    for (const m of g.lamps) m.color.setRGB(on, on * 0.08, on * 0.08);
  }
  // 로봇
  const P = player;
  robot.position.set(P.x, 0, P.z);
  robot.userData.legs.rotation.y = P.legYaw;
  robot.userData.upper.rotation.y = P.aim;
  robot.userData.gun.position.z = 0.25 - P.recoil * 0.12;
  robot.userData.upper.position.y = 0.72 + Math.sin(t * 6) * 0.03;
  if (P.alive) robot.visible = P.invuln > 0 ? Math.floor(t * 16) % 2 === 0 : true;
  const fl = robot.userData.flash;
  fl.visible = P.muzzle > 0;
  if (fl.visible) { fl.rotation.z = Math.random() * TAU; fl.scale.setScalar(rand(0.8, 1.25)); }
  const c = Math.cos(P.aim), s = Math.sin(P.aim);
  muzzleLight.position.set(P.x + MUZZLE_LOCAL.x * c + MUZZLE_LOCAL.z * s, 1.2, P.z - MUZZLE_LOCAL.x * s + MUZZLE_LOCAL.z * c);
  muzzleLight.intensity = P.muzzle > 0 ? 18 : 0;
  // 피격 비네트 서서히 사라짐
  const vo = parseFloat(ui.vignette.style.opacity || '0');
  const target = P.alive && P.hp === 1 ? 0.35 + 0.15 * Math.sin(t * 5) : 0;
  ui.vignette.style.opacity = String(Math.max(target, vo - rdt * 2.2).toFixed(3));
}

function frame(now) {
  requestAnimationFrame(frame);
  let rdt = (now - lastT) / 1000;
  lastT = now;
  if (!(rdt > 0)) rdt = 0;
  rdt = Math.min(rdt, 0.05);
  clock += rdt;

  if (G.state === 'play') {
    if (G.slowT > 0) { G.slowT -= rdt; G.timeScale = 0.25; } else G.timeScale = 1;
    let dt = rdt * G.timeScale;
    if (G.hitstop > 0) { G.hitstop -= rdt; dt = 0; }
    update(dt, rdt);
    if (bannerT > 0) { bannerT -= rdt; if (bannerT <= 0) ui.banner.classList.remove('show'); }
    if (subT > 0) { subT -= rdt; if (subT <= 0) ui.sub.classList.remove('show'); }
    updateHUD();
  } else if (G.state === 'upgrade') {
    G.upLock = Math.max(0, G.upLock - rdt);
  }
  if (G.state === 'title') {
    // 타이틀: 경기장을 천천히 둘러본다
    titleCam.set(Math.sin(clock * 0.15) * 5, 0, Math.cos(clock * 0.15) * 4);
    updateCamera(rdt, clock, titleCam);
  } else if (G.state === 'play') updateCamera(rdt, clock);
  const running = G.state === 'play' || G.state === 'title';
  renderEnemies(clock);
  renderBoss(running ? rdt : 0, clock);
  if (running) animateScene(rdt, clock);
  composer.render();
  drawOverlay(clock);
}

// 초기 상태: 타이틀
robot.position.set(0, 0, 5.5);
updateCamera(0.016, 0);
requestAnimationFrame((t) => { lastT = t; frame(t); });

// 디버그 훅 (?debug 일 때만)
if (DEBUG) {
  window.__dbg = {
    G, player, boss, enemies,
    god(on = true) { G.god = on; },
    bot(on = true) { G.bot = on; },
    killAll() { for (const e of enemies) if (e.on) killEnemy(e, 1, 0, true); G.queue.length = 0; },
    toWave(i) { clearWorld(); G.nextIsFirst = false; G.wave = i - 1; G.phase = 'rest'; G.phaseT = 0.1; },
    pick(i) { pickUpgrade(i); },
    hitBoss(n) { for (let i = 0; i < n && boss.on && !boss.dead; i++) damageBoss(1, boss.x, boss.z); },
    alive() { return enemyAlive; },
    stress() { // 적 60기 + 적 탄 300발 동시 존재 성능 확인
      const types = ['rusher', 'sniper', 'splitter'];
      for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; spawnEnemy(types[i % 3], Math.cos(a) * 15, Math.sin(a) * 15, true, null); }
      for (let i = 0; i < 300; i++) { const a = i / 300 * TAU * 3; fireEBullet(Math.cos(a) * 3, Math.sin(a) * 3, Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0.22, 30); }
      return { enemies: enemyAlive, bullets: eBullets.filter((b) => b.on).length };
    },
    counts() { return { enemies: enemyAlive, eb: eBullets.filter((b) => b.on).length, pb: pBullets.filter((b) => b.on).length }; },
  };
}
