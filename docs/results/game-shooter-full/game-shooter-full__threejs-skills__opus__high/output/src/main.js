import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Sfx } from './audio.js';

// =====================================================================
// 튜닝 수치 — 기획서 기준값. 바꾼 값은 옆에 [조정] 주석.
// =====================================================================
const CFG = {
  arenaHalf: 20, // 40×40m
  player: {
    maxHp: 5, speed: 7, accelTime: 0.08, radius: 0.5, invuln: 1.0,
    fireRate: 8, bulletSpeed: 30, spreadDeg: 2, bulletRange: 26,
    dashDist: 6, dashTime: 0.15, dashCooldown: 2, dashGrace: 0.05,
  },
  camera: { pitchDeg: 55, height: 18, lead: 2, fov: 45, follow: 7 },
  enemy: {
    charger: { hp: 2, speed: 5, radius: 0.55, score: 100, accel: 14 },
    mini: { hp: 1, speed: 5.5, radius: 0.42, score: 50, accel: 16 }, // [조정] 분열체: 체력 1, 약간 빠름
    sniper: {
      hp: 3, speed: 3, radius: 0.6, score: 200, keepDist: 12,
      aimTime: 1.2, lockTime: 0.4, bulletSpeed: 20, cdMin: 2.6, cdMax: 3.8, firstDelay: 1.6,
    },
    splitter: { hp: 4, speed: 4, radius: 0.8, score: 250, accel: 10 },
  },
  boss: { hp: 120, speed: 2, radius: 1.9, score: 5000 },
  waves: [
    { charger: 8 },
    { charger: 10, sniper: 2 },
    { splitter: 4, charger: 8 },
    { charger: 10, sniper: 4, splitter: 4 },
    { charger: 12, sniper: 6, splitter: 6 },
    { boss: true },
  ],
  groupGap: [1.5, 1.4, 1.3, 1.15, 1.0],
  restBefore: 1.2, // 웨이브 정리 → 카드까지
  restAfter: 3.8, // 카드 선택 → 다음 웨이브 (합계 5초 휴식)
  feel: {
    flashTime: 0.06, knockback: 3.2, killHitstop: 0.04, hurtHitstop: 0.06,
    bossSlowScale: 0.25, bossSlowGameTime: 0.3, hurtTrauma: 0.62, killTrauma: 0.1,
  },
  colors: { player: 0x3ee6ff, enemyShot: 0xff7a1a },
  maxEnemies: 64,
};

const DEG = Math.PI / 180;
const AH = CFG.arenaHalf;
const params = new URLSearchParams(location.search);
const AUTOTEST = params.get('autotest'); // 'win' | 'lose' — 헤드리스 검증용
const STRESS = params.has('stress');
const SHOW_FPS = params.has('fps') || STRESS;

// =====================================================================
// 렌더러 / 씬 / 카메라
// =====================================================================
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
const PR = Math.min(window.devicePixelRatio || 1, 1.5);
renderer.setPixelRatio(PR);
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.info.autoReset = false;
document.getElementById('app').appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x04060a);
scene.fog = new THREE.Fog(0x04060a, 34, 70);

const camera = new THREE.PerspectiveCamera(CFG.camera.fov, innerWidth / innerHeight, 0.5, 150);
const CAM_BACK = CFG.camera.height / Math.tan(CFG.camera.pitchDeg * DEG);
const camTarget = new THREE.Vector3(0, 0, 4);
camera.position.set(0, CFG.camera.height, 4 + CAM_BACK);
camera.lookAt(camTarget);

const rt = new THREE.WebGLRenderTarget(innerWidth * PR, innerHeight * PR, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.setPixelRatio(PR);
composer.setSize(innerWidth, innerHeight);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.55, 0.35, 1.0);
composer.addPass(bloom);
composer.addPass(new OutputPass());

const overlay = document.getElementById('overlay');
const octx = overlay.getContext('2d');
function resize() {
  const w = innerWidth, h = innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  composer.setSize(w, h);
  bloom.resolution.set(w, h);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  overlay.width = Math.round(w * dpr);
  overlay.height = Math.round(h * dpr);
  octx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener('resize', resize);
resize();

const sfx = new Sfx();

// =====================================================================
// 유틸
// =====================================================================
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerpAngle = (a, b, t) => {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
};
const hdr = (hex, k) => new THREE.Color(hex).multiplyScalar(k);

// Y축 회전 + 비균등 스케일 + 이동을 instanceMatrix 배열에 직접 쓴다 (compose보다 싸다).
function writeYaw(arr, i, x, y, z, yaw, sx, sy, sz) {
  const c = Math.cos(yaw), s = Math.sin(yaw), o = i * 16;
  arr[o] = c * sx; arr[o + 1] = 0; arr[o + 2] = -s * sx; arr[o + 3] = 0;
  arr[o + 4] = 0; arr[o + 5] = sy; arr[o + 6] = 0; arr[o + 7] = 0;
  arr[o + 8] = s * sz; arr[o + 9] = 0; arr[o + 10] = c * sz; arr[o + 11] = 0;
  arr[o + 12] = x; arr[o + 13] = y; arr[o + 14] = z; arr[o + 15] = 1;
}

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}

function radialTex(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') {
  const t = canvasTex(128, 128, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, inner);
    gr.addColorStop(1, outer);
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
  t.colorSpace = THREE.NoColorSpace;
  return t;
}
const glowTex = radialTex();

function mergeAll(geos) {
  return mergeGeometries(geos.map((g) => (g.index ? g.toNonIndexed() : g)));
}

// =====================================================================
// 경기장
// =====================================================================
const crates = []; // {x,z,hx,hz,h}
const decoAnim = { redLights: [], beacons: [], reactorRings: [], reactorCore: null, reactorLight: null };

function buildArena() {
  // 갑판 텍스처: 어두운 금속 패널 + 가장자리 경고 띠 + 반응로 주변 표식
  const deckTex = canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#2a2f37';
    g.fillRect(0, 0, w, h);
    const n = 8, s = w / n;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const v = 40 + ((i * 7 + j * 13) % 5) * 3;
        g.fillStyle = `rgb(${v},${v + 4},${v + 10})`;
        g.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
        // 미세한 긁힘
        g.strokeStyle = 'rgba(255,255,255,0.025)';
        for (let k = 0; k < 6; k++) {
          g.beginPath();
          const x0 = i * s + Math.random() * s, y0 = j * s + Math.random() * s;
          g.moveTo(x0, y0);
          g.lineTo(x0 + rand(-30, 30), y0 + rand(-6, 6));
          g.stroke();
        }
        g.fillStyle = 'rgba(0,0,0,0.5)';
        for (const [a, b] of [[10, 10], [s - 10, 10], [10, s - 10], [s - 10, s - 10]]) {
          g.beginPath(); g.arc(i * s + a, j * s + b, 3, 0, Math.PI * 2); g.fill();
        }
      }
    }
    // 가장자리 경고 띠
    const bw = 22;
    g.save();
    g.beginPath();
    g.rect(0, 0, w, bw); g.rect(0, h - bw, w, bw); g.rect(0, 0, bw, h); g.rect(w - bw, 0, bw, h);
    g.clip();
    g.fillStyle = '#16181c'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#8a6a1c'; g.lineWidth = 9;
    for (let k = -h; k < w + h; k += 26) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + h, h); g.stroke(); }
    g.restore();
    // 반응로 주변 원형 표식
    g.strokeStyle = 'rgba(70,150,220,0.35)'; g.lineWidth = 4;
    g.beginPath(); g.arc(w / 2, h / 2, w * 0.085, 0, Math.PI * 2); g.stroke();
    g.setLineDash([18, 14]); g.lineWidth = 3;
    g.beginPath(); g.arc(w / 2, h / 2, w * 0.13, 0, Math.PI * 2); g.stroke();
    g.setLineDash([]);
    // 게이트 앞 붉은 쉐브론
    g.fillStyle = 'rgba(200,40,30,0.45)';
    const chev = (cx, cy, rot) => {
      g.save(); g.translate(cx, cy); g.rotate(rot);
      for (let k = 0; k < 3; k++) {
        g.beginPath(); g.moveTo(-34, k * 22); g.lineTo(0, k * 22 + 16); g.lineTo(34, k * 22); g.lineTo(34, k * 22 + 8); g.lineTo(0, k * 22 + 24); g.lineTo(-34, k * 22 + 8); g.closePath(); g.fill();
      }
      g.restore();
    };
    chev(w / 2, 30, 0); chev(w / 2, h - 30, Math.PI); chev(30, h / 2, -Math.PI / 2); chev(w - 30, h / 2, Math.PI / 2);
  });
  const deckMat = new THREE.MeshStandardMaterial({ map: deckTex, roughness: 0.62, metalness: 0.25 });
  const deck = new THREE.Mesh(new THREE.PlaneGeometry(AH * 2, AH * 2), deckMat);
  deck.rotation.x = -Math.PI / 2;
  scene.add(deck);
  const under = new THREE.Mesh(new THREE.BoxGeometry(AH * 2 + 0.6, 1.4, AH * 2 + 0.6), new THREE.MeshStandardMaterial({ color: 0x15181d, roughness: 0.8, metalness: 0.3 }));
  under.position.y = -0.71;
  scene.add(under);

  // 바깥 우주의 별 (갑판 아래로 보이는 공허)
  const starGeo = new THREE.BufferGeometry();
  const sp = new Float32Array(900 * 3);
  for (let i = 0; i < 900; i++) {
    const r = rand(30, 90), a = Math.random() * Math.PI * 2;
    sp[i * 3] = Math.cos(a) * r; sp[i * 3 + 1] = rand(-40, -8); sp[i * 3 + 2] = Math.sin(a) * r;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0x8899bb, size: 0.18, fog: false })));

  // 난간: 게이트(가운데 6m)는 비워 둔다
  const railMat = new THREE.MeshStandardMaterial({ color: 0x3a414b, roughness: 0.5, metalness: 0.5 });
  const railGeos = [];
  const gateHalf = 3;
  for (const side of [-1, 1]) {
    for (const seg of [[-AH, -gateHalf], [gateHalf, AH]]) {
      const len = seg[1] - seg[0], mid = (seg[0] + seg[1]) / 2;
      const a = new THREE.BoxGeometry(len, 0.5, 0.3); a.translate(mid, 0.25, side * (AH + 0.15)); railGeos.push(a);
      const b = new THREE.BoxGeometry(0.3, 0.5, len); b.translate(side * (AH + 0.15), 0.25, mid); railGeos.push(b);
    }
  }
  scene.add(new THREE.Mesh(mergeAll(railGeos), railMat));

  // 게이트 기둥 + 붉은 비상등
  const pylonGeo = new THREE.BoxGeometry(0.6, 2.4, 0.6);
  const pylonMat = new THREE.MeshStandardMaterial({ color: 0x2b3038, roughness: 0.5, metalness: 0.5 });
  const lampMat = new THREE.MeshBasicMaterial({ color: hdr(0xff1a10, 1.3) });
  decoAnim.lampMat = lampMat;
  const lampGeo = new THREE.BoxGeometry(0.66, 0.2, 0.66);
  const gates = [[0, -AH], [0, AH], [-AH, 0], [AH, 0]];
  for (const [gx, gz] of gates) {
    for (const s of [-1, 1]) {
      const px = gx === 0 ? s * (gateHalf + 0.3) : gx;
      const pz = gz === 0 ? s * (gateHalf + 0.3) : gz;
      const p = new THREE.Mesh(pylonGeo, pylonMat); p.position.set(px, 1.2, pz); scene.add(p);
      const l = new THREE.Mesh(lampGeo, lampMat); l.position.set(px, 2.3, pz); scene.add(l);
    }
  }

  // 붉은 비상등 4개(모서리) — 회전 경광등처럼 맥동
  const corners = [[-AH + 1.5, -AH + 1.5], [AH - 1.5, -AH + 1.5], [-AH + 1.5, AH - 1.5], [AH - 1.5, AH - 1.5]];
  const redGlowMat = new THREE.MeshBasicMaterial({ map: glowTex, color: 0xff2a1a, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
  corners.forEach(([x, z], i) => {
    const L = new THREE.PointLight(0xff2a14, 160, 22, 1.6);
    L.position.set(x, 3.2, z);
    scene.add(L);
    decoAnim.redLights.push({ light: L, phase: i * 1.7 });
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 3, 8), pylonMat);
    post.position.set(x, 1.5, z); scene.add(post);
    const bm = new THREE.MeshBasicMaterial({ color: hdr(0xff2a1a, 1.5) });
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), bm);
    b.position.set(x, 3.2, z); scene.add(b);
    decoAnim.beacons.push({ mat: bm, phase: i * 1.7 });
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), redGlowMat);
    glow.rotation.x = -Math.PI / 2; glow.position.set(x, 0.02, z); scene.add(glow);
  });

  // 반응로 (장식) — 푸른빛
  const reactor = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x4a525e, roughness: 0.5, metalness: 0.3 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.3, 0.7, 24), baseMat);
  base.position.y = 0.35; reactor.add(base);
  const coreMat = new THREE.MeshBasicMaterial({ color: hdr(0x2f8bff, 1.3) });
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 2.6, 20), coreMat);
  core.position.y = 2.0; reactor.add(core);
  decoAnim.reactorCore = coreMat;
  const cage = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 2.8, 8, 1, true), new THREE.MeshStandardMaterial({ color: 0x48525e, roughness: 0.4, metalness: 0.7, wireframe: true }));
  cage.position.y = 2.0; reactor.add(cage);
  const cap = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.16, 6, 24).rotateX(Math.PI / 2), baseMat);
  cap.position.y = 3.5; reactor.add(cap);
  const ringMat = new THREE.MeshBasicMaterial({ color: hdr(0x55c8ff, 1.5) });
  for (let i = 0; i < 2; i++) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(1.6 + i * 0.25, 0.05, 6, 40), ringMat);
    r.position.y = 1.4 + i * 1.2; r.rotation.x = Math.PI / 2;
    reactor.add(r);
    decoAnim.reactorRings.push(r);
  }
  scene.add(reactor);
  const RL = new THREE.PointLight(0x3a9bff, 140, 26, 1.5);
  RL.position.set(0, 3, 0); scene.add(RL);
  decoAnim.reactorLight = RL;
  const blueGlow = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshBasicMaterial({ map: glowTex, color: 0x2a7dff, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false }));
  blueGlow.rotation.x = -Math.PI / 2; blueGlow.position.y = 0.025; scene.add(blueGlow);

  // 화물 상자 7개 — 엄폐물
  const crateTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#4b5563'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#2c333d'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
    g.lineWidth = 6; g.beginPath(); g.moveTo(14, 14); g.lineTo(w - 14, h - 14); g.moveTo(w - 14, 14); g.lineTo(14, h - 14); g.stroke();
    g.fillStyle = '#c9a23a'; g.fillRect(14, h * 0.42, w - 28, h * 0.16);
    g.fillStyle = '#1d2228'; g.font = 'bold 26px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('K7-CARGO', w / 2, h / 2 + 1);
  });
  const crateMat = new THREE.MeshStandardMaterial({ map: crateTex, roughness: 0.7, metalness: 0.2 });
  const crateDefs = [
    [-8, -7, 3, 2, 1.6], [9, -8, 2, 2, 1.8], [-11, 5, 2, 3, 1.5], [10, 6, 3, 2, 1.6],
    [-4, 12, 2.2, 2.2, 1.7], [5, -14, 2.6, 1.6, 1.5], [14, -1, 1.6, 2.6, 1.6],
  ];
  for (const [x, z, w, d, h] of crateDefs) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), crateMat);
    m.position.set(x, h / 2, z);
    scene.add(m);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(w + 1.2, d + 1.2), new THREE.MeshBasicMaterial({ map: glowTex, color: 0x000000, transparent: true, opacity: 0.55, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.set(x, 0.015, z); scene.add(sh);
    crates.push({ x, z, hx: w / 2, hz: d / 2, h });
  }

  // 조명: 차가운 천장광 + 반응로 청색 + 비상등 적색
  scene.add(new THREE.HemisphereLight(0x7d8cab, 0x16120e, 0.55));
  const dir = new THREE.DirectionalLight(0xc6d2ff, 0.75);
  dir.position.set(-6, 20, 8);
  scene.add(dir);
}
buildArena();
const REACTOR_R = 2.15;

// =====================================================================
// 충돌
// =====================================================================
// 원 vs 상자: 밀어내고 법선을 반환 (없으면 null)
const _n = { x: 0, z: 0 };
function pushOutCrates(o, r) {
  let hit = null;
  for (const c of crates) {
    const cx = clamp(o.x, c.x - c.hx, c.x + c.hx);
    const cz = clamp(o.z, c.z - c.hz, c.z + c.hz);
    let dx = o.x - cx, dz = o.z - cz;
    const d2 = dx * dx + dz * dz;
    if (d2 >= r * r) continue;
    if (d2 > 1e-8) {
      const d = Math.sqrt(d2);
      dx /= d; dz /= d;
      o.x = cx + dx * r; o.z = cz + dz * r;
    } else {
      // 중심이 상자 안: 가장 얕은 축으로
      const px = c.hx - Math.abs(o.x - c.x), pz = c.hz - Math.abs(o.z - c.z);
      if (px < pz) { dx = Math.sign(o.x - c.x) || 1; dz = 0; o.x = c.x + dx * (c.hx + r); }
      else { dz = Math.sign(o.z - c.z) || 1; dx = 0; o.z = c.z + dz * (c.hz + r); }
    }
    _n.x = dx; _n.z = dz; hit = _n;
  }
  return hit;
}
function pushOutReactor(o, r) {
  const d2 = o.x * o.x + o.z * o.z, R = REACTOR_R + r;
  if (d2 < R * R) {
    const d = Math.sqrt(d2) || 1;
    _n.x = o.x / d; _n.z = o.z / d;
    o.x = _n.x * R; o.z = _n.z * R;
    return _n;
  }
  return null;
}
function pointBlocked(x, z) {
  if (x * x + z * z < 1.5 * 1.5) return true;
  for (const c of crates) {
    if (Math.abs(x - c.x) < c.hx + 0.08 && Math.abs(z - c.z) < c.hz + 0.08) return true;
  }
  return false;
}
// 2D 광선이 처음 막히는 거리 (상자, 반응로, 경기장 벽 너머 4m)
function rayLength(ox, oz, dx, dz, maxLen) {
  let t = maxLen;
  for (const c of crates) {
    let tmin = 0, tmax = t;
    const ax = [[ox, dx, c.x - c.hx, c.x + c.hx], [oz, dz, c.z - c.hz, c.z + c.hz]];
    let ok = true;
    for (const [o, d, lo, hi] of ax) {
      if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) { ok = false; break; } }
      else {
        let t1 = (lo - o) / d, t2 = (hi - o) / d;
        if (t1 > t2) { const s = t1; t1 = t2; t2 = s; }
        tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
        if (tmin > tmax) { ok = false; break; }
      }
    }
    if (ok && tmin > 0 && tmin < t) t = tmin;
  }
  // 반응로 원
  const b = ox * dx + oz * dz, cc = ox * ox + oz * oz - 1.5 * 1.5, disc = b * b - cc;
  if (disc > 0) { const t0 = -b - Math.sqrt(disc); if (t0 > 0 && t0 < t) t = t0; }
  return t;
}

// =====================================================================
// 플레이어 모델
// =====================================================================
const player = (() => {
  const root = new THREE.Group();
  const dark = new THREE.MeshStandardMaterial({ color: 0x353b44, roughness: 0.55, metalness: 0.4 });
  const yellow = new THREE.MeshStandardMaterial({ color: 0xe2a92c, roughness: 0.45, metalness: 0.25, emissive: 0x000000 });
  const light = new THREE.MeshStandardMaterial({ color: 0xb4bdc8, roughness: 0.4, metalness: 0.45 });
  const cyan = new THREE.MeshBasicMaterial({ color: hdr(CFG.colors.player, 1.6) });
  const base = new THREE.Group();
  for (const s of [-1, 1]) {
    const tr = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 1.0), dark);
    tr.position.set(s * 0.42, 0.19, 0); base.add(tr);
  }
  const hip = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, 0.6), light);
  hip.position.y = 0.45; base.add(hip);
  root.add(base);
  const torso = new THREE.Group();
  torso.position.y = 0.55;
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.56, 0.66), yellow);
  body.position.y = 0.32; torso.add(body);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.4), light);
  head.position.set(0, 0.72, 0.04); torso.add(head);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.04), cyan);
  visor.position.set(0, 0.74, 0.25); torso.add(visor);
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.22), dark);
  pack.position.set(0, 0.38, -0.43); torso.add(pack);
  const guns = [];
  for (const s of [-1, 1]) {
    const g = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.72), dark);
    g.position.set(s * 0.52, 0.45, 0.32); torso.add(g);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.06), cyan);
    tip.position.set(s * 0.52, 0.45, 0.69); torso.add(tip);
    guns.push(new THREE.Vector3(s * 0.52, 0.45, 0.78));
  }
  root.add(torso);
  // 바닥 표식 링
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.72, 0.82, 32), new THREE.MeshBasicMaterial({ color: hdr(CFG.colors.player, 1.4), transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03;
  root.add(ring);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), new THREE.MeshBasicMaterial({ map: glowTex, color: 0x000000, transparent: true, opacity: 0.6, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.02;
  root.add(shadow);
  scene.add(root);

  // 머즐 플래시 (가산 합성 평면) + 순간 점광
  const flashTex = canvasTex(64, 64, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(160,250,255,0.8)'); gr.addColorStop(1, 'rgba(0,200,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2 + 4, h / 2); g.lineTo(w / 2, h); g.lineTo(w / 2 - 4, h / 2); g.closePath(); g.fill();
  });
  const flashMat = new THREE.MeshBasicMaterial({ map: flashTex, color: hdr(0x9ff6ff, 1.6), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const flashes = guns.map((gp) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), flashMat);
    m.rotation.x = -Math.PI / 2;
    m.position.copy(gp).add(new THREE.Vector3(0, 0, 0.25));
    m.visible = false;
    torso.add(m);
    return m;
  });
  const mlight = new THREE.PointLight(0x5ee9ff, 0, 7, 2);
  mlight.position.set(0, 1.1, 1.0);
  torso.add(mlight);

  // 대시 잔상
  const ghostMat = [];
  const ghosts = [];
  const ghostGeo = mergeAll([
    new THREE.BoxGeometry(0.86, 0.56, 0.66).translate(0, 0.87, 0),
    new THREE.BoxGeometry(1.16, 0.38, 1.0).translate(0, 0.19, 0),
    new THREE.BoxGeometry(0.46, 0.24, 0.4).translate(0, 1.27, 0),
  ]);
  for (let i = 0; i < 6; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: hdr(CFG.colors.player, 1.2), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const g = new THREE.Mesh(ghostGeo, mat);
    g.visible = false;
    scene.add(g);
    ghosts.push({ mesh: g, life: 0 });
    ghostMat.push(mat);
  }
  return { root, base, torso, guns, flashes, mlight, yellow, ghosts, body };
})();

const P = {};
function resetPlayer() {
  Object.assign(P, {
    x: 0, z: 5, vx: 0, vz: 0, hp: CFG.player.maxHp, maxHp: CFG.player.maxHp,
    invuln: 0, dashT: 0, dashCd: 0, dashX: 0, dashZ: 1, aimX: 0, aimZ: -1,
    fireCd: 0, side: 0, alive: true, flashT: 0, recoil: 0, ghostT: 0, hurtT: 0,
    stats: { fireRate: CFG.player.fireRate, speed: CFG.player.speed, pierce: 0, dashCooldown: CFG.player.dashCooldown, ways: 1 },
    ups: {},
  });
  player.root.visible = true;
  player.root.position.set(P.x, 0, P.z);
  player.torso.rotation.y = Math.PI;
  player.base.rotation.y = Math.PI;
  player.yellow.emissive.setHex(0x000000);
  for (const gh of player.ghosts) { gh.life = 0; gh.mesh.visible = false; }
}

// =====================================================================
// 적 — 종류별 InstancedMesh, 피격 섬광은 인스턴스 속성 aFlash로 셰이더에서 처리
// =====================================================================
function addFlash(mat) {
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aFlash;\nvarying float vFlash;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFlash = aFlash;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vFlash;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), vFlash);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance = mix(totalEmissiveRadiance, vec3(2.2), vFlash);');
  };
  return mat;
}

const ENEMY_CAP = 128;
function makeEnemyMesh(geo, color, emissive, ei) {
  const mat = addFlash(new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: ei, roughness: 0.4, metalness: 0.5, flatShading: true }));
  const flash = new THREE.InstancedBufferAttribute(new Float32Array(ENEMY_CAP), 1);
  flash.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aFlash', flash);
  const m = new THREE.InstancedMesh(geo, mat, ENEMY_CAP);
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.count = 0;
  m.frustumCulled = false;
  scene.add(m);
  return m;
}
const chargerGeo = mergeAll([
  new THREE.OctahedronGeometry(0.5, 0).scale(1, 0.55, 1.45),
  new THREE.BoxGeometry(1.25, 0.08, 0.28).translate(0, 0, -0.2),
]);
const sniperGeo = mergeAll([
  new THREE.CylinderGeometry(0.18, 0.36, 1.2, 8).rotateX(Math.PI / 2),
  new THREE.BoxGeometry(1.4, 0.08, 0.34).translate(0, 0, -0.15),
  new THREE.BoxGeometry(0.1, 0.1, 0.7).translate(0, 0, 0.75),
]);
const splitterGeo = mergeAll([
  new THREE.IcosahedronGeometry(0.72, 0),
  new THREE.OctahedronGeometry(0.32, 0).translate(0.62, 0, 0),
  new THREE.OctahedronGeometry(0.32, 0).translate(-0.62, 0, 0),
]);
const meshes = {
  charger: makeEnemyMesh(chargerGeo, 0x6a1622, 0xff1a3a, 0.55),
  sniper: makeEnemyMesh(sniperGeo, 0x34205a, 0x9a40ff, 0.6),
  splitter: makeEnemyMesh(splitterGeo, 0x2c4a14, 0x7aff20, 0.42),
};
const rotorMesh = (() => {
  const geo = new THREE.TorusGeometry(0.78, 0.045, 5, 28).rotateX(Math.PI / 2);
  const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0x8090a4 }), ENEMY_CAP + 1);
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.count = 0; m.frustumCulled = false;
  scene.add(m);
  return m;
})();
const blobMesh = (() => {
  const geo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: glowTex, color: 0x000000, transparent: true, opacity: 0.55, depthWrite: false }), ENEMY_CAP);
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.count = 0; m.frustumCulled = false; m.renderOrder = -1;
  scene.add(m);
  return m;
})();

const enemies = []; // 밀집 배열: 앞쪽 nEnemies개가 활성
let nEnemies = 0;
for (let i = 0; i < ENEMY_CAP; i++) enemies.push({ id: 0 });
let enemyIdSeq = 1;

function spawnEnemy(type, x, z, vx = 0, vz = 0) {
  if (nEnemies >= ENEMY_CAP) return null;
  const def = CFG.enemy[type];
  const e = enemies[nEnemies++];
  Object.assign(e, {
    id: enemyIdSeq++, type, x, z, vx, vz, kx: 0, kz: 0, hp: def.hp, r: def.radius, flash: 0,
    yaw: Math.atan2(-x, -z), spin: 0, phase: Math.random() * 10, entered: false,
    state: 'move', t: 0, cd: CFG.enemy.sniper.firstDelay + Math.random(), aimX: 0, aimZ: 1, aimLen: 0, line: null,
    strafe: Math.random() < 0.5 ? -1 : 1, bump: 0,
  });
  return e;
}
function removeEnemyAt(i) {
  const e = enemies[i];
  if (e.line) { releaseLine(e.line); e.line = null; }
  nEnemies--;
  enemies[i] = enemies[nEnemies];
  enemies[nEnemies] = e;
}

// =====================================================================
// 탄 — 풀 + 인스턴싱
// =====================================================================
const PB_CAP = 256, EB_CAP = 400;
const pBullets = [], eBullets = [];
let nPB = 0, nEB = 0;
for (let i = 0; i < PB_CAP; i++) pBullets.push({});
for (let i = 0; i < EB_CAP; i++) eBullets.push({});

const pbMesh = (() => {
  const geo = new THREE.BoxGeometry(0.13, 0.13, 1).translate(0, 0, -0.45);
  const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: hdr(CFG.colors.player, 1.7) }), PB_CAP);
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.count = 0; m.frustumCulled = false;
  scene.add(m);
  return m;
})();
// 적 탄: 밝은 심 + 주황 후광 (두 메시가 같은 instanceMatrix 공유)
const ebCore = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.17, 1), new THREE.MeshBasicMaterial({ color: hdr(0xffa050, 1.25) }), EB_CAP);
const ebHalo = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.3, 1), new THREE.MeshBasicMaterial({ color: hdr(CFG.colors.enemyShot, 1.25), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }), EB_CAP);
ebHalo.instanceMatrix = ebCore.instanceMatrix;
ebCore.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
for (const m of [ebCore, ebHalo]) { m.count = 0; m.frustumCulled = false; scene.add(m); }

function firePlayerBullet(x, z, dx, dz) {
  if (nPB >= PB_CAP) return;
  const b = pBullets[nPB++];
  const sp = CFG.player.bulletSpeed;
  b.x = x; b.z = z; b.vx = dx * sp; b.vz = dz * sp; b.dist = 0; b.pierce = P.stats.pierce;
  b.lastHit = -1; b.hitAny = false; b.counted = G.shotsCountable;
}
function fireEnemyBullet(x, z, dx, dz, speed, life = 4, boss = false) {
  if (nEB >= EB_CAP) return;
  const b = eBullets[nEB++];
  b.x = x; b.z = z; b.vx = dx * speed; b.vz = dz * speed; b.life = life; b.boss = boss;
}

// =====================================================================
// 조준선(예고) 풀
// =====================================================================
const lineGeo = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0).rotateX(Math.PI / 2);
const lines = [];
for (let i = 0; i < 16; i++) {
  const mat = new THREE.MeshBasicMaterial({ color: hdr(0xff2020, 2.5), transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const m = new THREE.Mesh(lineGeo, mat);
  m.visible = false; m.frustumCulled = false;
  scene.add(m);
  lines.push({ mesh: m, mat, used: false });
}
function acquireLine() {
  for (const l of lines) if (!l.used) { l.used = true; l.mesh.visible = true; return l; }
  return null;
}
function releaseLine(l) { l.used = false; l.mesh.visible = false; }
function setLine(l, x, y, z, dx, dz, len, width, opacity, color) {
  l.mesh.position.set(x, y, z);
  l.mesh.rotation.set(0, Math.atan2(dx, dz), 0);
  l.mesh.scale.set(width, 1, len);
  l.mat.opacity = opacity;
  if (color) l.mat.color.copy(color);
}
const LINE_TRACK = hdr(0xff1414, 1.0), LINE_LOCK = hdr(0xff2020, 1.8), LANE_COL = hdr(0xff2010, 0.9);

// =====================================================================
// 파티클: 불꽃(가산, 진행 방향으로 늘어남), 파편(낙하·회전), 충격파 링
// =====================================================================
const SPARK_CAP = 900, DEBRIS_CAP = 320;
const sparks = [], debris = [];
let nSparks = 0, nDebris = 0;
for (let i = 0; i < SPARK_CAP; i++) sparks.push({});
for (let i = 0; i < DEBRIS_CAP; i++) debris.push({});
const sparkMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), SPARK_CAP);
sparkMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
sparkMesh.setColorAt(0, new THREE.Color());
sparkMesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
sparkMesh.count = 0; sparkMesh.frustumCulled = false;
scene.add(sparkMesh);
const debrisMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0.5 }), DEBRIS_CAP);
debrisMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
debrisMesh.setColorAt(0, new THREE.Color());
debrisMesh.count = 0; debrisMesh.frustumCulled = false;
scene.add(debrisMesh);

const _c = new THREE.Color();
function spawnSparks(x, y, z, n, color, speedMin, speedMax, life = 0.35, up = 2) {
  _c.copy(color);
  for (let i = 0; i < n && nSparks < SPARK_CAP; i++) {
    const s = sparks[nSparks++];
    const a = Math.random() * Math.PI * 2, sp = rand(speedMin, speedMax);
    s.x = x; s.y = y; s.z = z;
    s.vx = Math.cos(a) * sp; s.vz = Math.sin(a) * sp; s.vy = rand(-0.5, up);
    s.life = s.max = life * rand(0.6, 1.2);
    s.r = _c.r; s.g = _c.g; s.b = _c.b; s.w = rand(0.05, 0.09);
  }
}
function spawnDirSparks(x, y, z, n, color, dx, dz, spread, speedMin, speedMax, life = 0.25) {
  _c.copy(color);
  const base = Math.atan2(dz, dx);
  for (let i = 0; i < n && nSparks < SPARK_CAP; i++) {
    const s = sparks[nSparks++];
    const a = base + rand(-spread, spread), sp = rand(speedMin, speedMax);
    s.x = x; s.y = y; s.z = z;
    s.vx = Math.cos(a) * sp; s.vz = Math.sin(a) * sp; s.vy = rand(-0.3, 1.5);
    s.life = s.max = life * rand(0.6, 1.2);
    s.r = _c.r; s.g = _c.g; s.b = _c.b; s.w = rand(0.04, 0.07);
  }
}
function spawnDebris(x, y, z, n, hex) {
  _c.setHex(hex);
  for (let i = 0; i < n && nDebris < DEBRIS_CAP; i++) {
    const d = debris[nDebris++];
    const a = Math.random() * Math.PI * 2, sp = rand(2, 7);
    d.x = x; d.y = y; d.z = z;
    d.vx = Math.cos(a) * sp; d.vz = Math.sin(a) * sp; d.vy = rand(2, 6);
    d.rx = Math.random() * 6; d.ry = Math.random() * 6; d.wx = rand(-12, 12); d.wy = rand(-12, 12);
    d.s = rand(0.1, 0.26); d.life = d.max = rand(0.8, 1.4);
    const k = Math.random() < 0.5 ? 1 : 0.35;
    d.r = _c.r * k; d.g = _c.g * k; d.b = _c.b * k;
  }
}
const rings = [];
const ringGeo = new THREE.RingGeometry(0.82, 1, 40).rotateX(-Math.PI / 2);
for (let i = 0; i < 20; i++) {
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const m = new THREE.Mesh(ringGeo, mat);
  m.visible = false; scene.add(m);
  rings.push({ mesh: m, mat, life: 0, max: 1, r0: 0, r1: 1, col: new THREE.Color() });
}
function spawnRing(x, z, r0, r1, life, color, y = 0.06, reverse = false) {
  let best = rings[0];
  for (const r of rings) { if (r.life <= 0) { best = r; break; } if (r.life < best.life) best = r; }
  Object.assign(best, { life, max: life, r0, r1, reverse });
  best.col.copy(color);
  best.mesh.position.set(x, y, z);
  best.mesh.visible = true;
  return best;
}
const COL = {
  cyan: hdr(CFG.colors.player, 1.6), orange: hdr(CFG.colors.enemyShot, 1.6), white: new THREE.Color(1.8, 1.8, 1.8),
  red: hdr(0xff3048, 1.6), violet: hdr(0xb070ff, 1.6), lime: hdr(0xa0ff50, 1.5), gold: hdr(0xffc040, 1.8),
};
const TYPE_COL = { charger: COL.red, mini: COL.red, sniper: COL.violet, splitter: COL.lime };
const TYPE_HEX = { charger: 0xff3a4a, mini: 0xff3a4a, sniper: 0xa060ff, splitter: 0x9dff3a };

// =====================================================================
// 보스 "관제 코어"
// =====================================================================
const bossModel = (() => {
  const g = new THREE.Group();
  const shellMat = new THREE.MeshStandardMaterial({ color: 0x3b4048, roughness: 0.35, metalness: 0.7, emissive: 0x000000, flatShading: true });
  const coreMat = new THREE.MeshBasicMaterial({ color: hdr(0xff5530, 1.5) });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 1), coreMat);
  core.position.y = 1.6; g.add(core);
  const cage = new THREE.Group(); cage.position.y = 1.6; g.add(cage);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const plate = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.5, 0.35), shellMat);
    plate.position.set(Math.cos(a) * 1.45, 0, Math.sin(a) * 1.45);
    plate.rotation.y = -a + Math.PI / 2;
    cage.add(plate);
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.9, 6).rotateZ(-Math.PI / 2), shellMat);
    spike.position.set(Math.cos(a + Math.PI / 4) * 1.9, 0, Math.sin(a + Math.PI / 4) * 1.9);
    spike.rotation.y = -(a + Math.PI / 4);
    cage.add(spike);
  }
  const ringMat = new THREE.MeshBasicMaterial({ color: hdr(0xff6a2a, 1.2) });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.07, 6, 48).rotateX(Math.PI / 2), ringMat);
  ring.position.y = 1.6; g.add(ring);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.05, 6, 40), ringMat);
  ring2.position.y = 1.6; g.add(ring2);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ map: glowTex, color: 0x000000, transparent: true, opacity: 0.7, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.02; g.add(shadow);
  const light = new THREE.PointLight(0xff5a2a, 0, 14, 1.6);
  light.position.y = 3.5; g.add(light);
  g.visible = false;
  scene.add(g);
  return { g, core, coreMat, cage, ring, ring2, ringMat, shellMat, light };
})();
const B = { active: false };

// =====================================================================
// 게임 상태
// =====================================================================
const G = {
  state: 'title', phase: '', wave: 0, time: 0, score: 0, kills: 0, shots: 0, hits: 0,
  queue: [], spawnT: 0, groupLeft: 0, groupGate: 0, phaseT: 0, hitstop: 0, slowT: 0, trauma: 0,
  shotsCountable: false, endReason: '', bannerT: 0, best: Number(localStorage.getItem('reactorGuardBest') || 0),
};

// =====================================================================
// 입력
// =====================================================================
const keys = new Set();
const mouse = { x: innerWidth / 2, y: innerHeight / 2, down: false, has: false };
const touch = { enabled: false, move: null, aim: null };
let audioReady = false;
function firstInput() {
  sfx.init();
  audioReady = true;
}
addEventListener('keydown', (e) => {
  firstInput();
  const k = e.code;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) e.preventDefault();
  if (e.repeat) { keys.add(k); return; }
  keys.add(k);
  onKeyPress(k);
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => { keys.clear(); mouse.down = false; if (G.state === 'playing') setPaused(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden && G.state === 'playing') setPaused(true); });
addEventListener('contextmenu', (e) => e.preventDefault());

const canvasEl = renderer.domElement;
canvasEl.addEventListener('pointerdown', (e) => {
  firstInput();
  if (e.pointerType === 'touch') { onTouchStart(e); return; }
  mouse.x = e.clientX; mouse.y = e.clientY; mouse.has = true;
  if (e.button === 0) mouse.down = true;
});
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') { onTouchMove(e); return; }
  mouse.x = e.clientX; mouse.y = e.clientY; mouse.has = true;
});
addEventListener('pointerup', (e) => {
  if (e.pointerType === 'touch') { onTouchEnd(e); return; }
  if (e.button === 0) mouse.down = false;
});
addEventListener('pointercancel', (e) => { if (e.pointerType === 'touch') onTouchEnd(e); });

function onTouchStart(e) {
  if (!touch.enabled) enableTouchUI();
  const left = e.clientX < innerWidth / 2;
  const st = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
  if (left && !touch.move) touch.move = st;
  else if (!left && !touch.aim) touch.aim = st;
}
function onTouchMove(e) {
  for (const k of ['move', 'aim']) {
    const st = touch[k];
    if (st && st.id === e.pointerId) {
      st.x = e.clientX; st.y = e.clientY;
      let dx = st.x - st.ox, dy = st.y - st.oy;
      const R = 60, d = Math.hypot(dx, dy);
      if (d > R) { // 스틱 중심이 손가락을 따라온다
        st.ox += (dx / d) * (d - R); st.oy += (dy / d) * (d - R);
        dx = st.x - st.ox; dy = st.y - st.oy;
      }
      st.dx = dx / R; st.dy = dy / R;
    }
  }
}
function onTouchEnd(e) {
  if (touch.move && touch.move.id === e.pointerId) touch.move = null;
  if (touch.aim && touch.aim.id === e.pointerId) touch.aim = null;
}
function enableTouchUI() {
  if (touch.enabled) return;
  touch.enabled = true;
  document.getElementById('dash-key').textContent = '버튼';
  if (G.state === 'playing' || G.state === 'paused' || G.state === 'upgrade') {
    btnDash.classList.remove('hidden');
    btnPauseTouch.classList.remove('hidden');
  }
}
// 어떤 요소를 탭하든(시작 버튼 포함) 터치 조작 UI를 켠다
addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') enableTouchUI(); }, { capture: true });
const btnDash = document.getElementById('btn-dash');
btnDash.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); firstInput(); tryDash(); });
const btnPauseTouch = document.getElementById('btn-pause-touch');
btnPauseTouch.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); firstInput(); if (G.state === 'playing') setPaused(true); });

function onKeyPress(k) {
  if (k === 'KeyM') {
    sfx.setMuted(!sfx.muted);
    document.getElementById('mute-label').textContent = sfx.muted ? 'M 음소거됨' : 'M 소리 켜짐';
    return;
  }
  if (G.state === 'title') {
    if (k === 'Enter' || k === 'NumpadEnter') startGame();
  } else if (G.state === 'playing') {
    if (k === 'Space') tryDash();
    else if (k === 'KeyP' || k === 'Escape') setPaused(true);
  } else if (G.state === 'paused') {
    if (k === 'KeyP' || k === 'Escape') setPaused(false);
  } else if (G.state === 'upgrade') {
    const idx = { Digit1: 0, Digit2: 1, Digit3: 2, Numpad1: 0, Numpad2: 1, Numpad3: 2 }[k];
    if (idx !== undefined) pickUpgrade(idx);
  } else if (G.state === 'result') {
    if ((k === 'Enter' || k === 'KeyR' || k === 'NumpadEnter') && G.resultReady) startGame();
  }
}

const raycaster = new THREE.Raycaster();
const aimPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.0); // y = 1 (총구 높이)
const _v2 = new THREE.Vector2(), _v3 = new THREE.Vector3();
function mouseWorld(out) {
  _v2.set((mouse.x / innerWidth) * 2 - 1, -(mouse.y / innerHeight) * 2 + 1);
  raycaster.setFromCamera(_v2, camera);
  return raycaster.ray.intersectPlane(aimPlane, out);
}

// =====================================================================
// UI
// =====================================================================
const $ = (id) => document.getElementById(id);
const ui = {
  hud: $('hud'), hp: $('hp'), wave: $('wave-label'), enemies: $('enemy-label'), score: $('score'),
  dashRing: $('dash-ring'), bossBar: $('boss-bar'), bossFill: $('boss-fill'), chips: $('upgrade-chips'),
  banner: $('banner'), bannerMain: $('banner-main'), bannerSub: $('banner-sub'), vignette: $('vignette'),
  title: $('screen-title'), pause: $('screen-pause'), upgrade: $('screen-upgrade'), result: $('screen-result'), cards: $('cards'),
};
$('btn-start').addEventListener('click', () => { firstInput(); startGame(); });
$('btn-resume').addEventListener('click', () => setPaused(false));
$('btn-restart-pause').addEventListener('click', () => { ui.pause.classList.add('hidden'); startGame(); });
$('btn-restart').addEventListener('click', () => { if (G.resultReady) startGame(); });
if (G.best > 0) $('best-line').textContent = `최고 점수 ${G.best.toLocaleString()}`;

for (let i = 0; i < CFG.player.maxHp; i++) {
  const d = document.createElement('div'); d.className = 'pip'; ui.hp.appendChild(d);
}
let lastHud = '';
function updateHud() {
  const pips = ui.hp.children;
  for (let i = 0; i < pips.length; i++) pips[i].classList.toggle('off', i >= P.hp);
  ui.hp.classList.toggle('low', P.hp <= 1);
  const remain = remainingEnemies();
  const isBoss = CFG.waves[G.wave] && CFG.waves[G.wave].boss;
  const waveText = isBoss ? '최종 웨이브 · 보스' : `웨이브 ${G.wave + 1} / ${CFG.waves.length - 1}`;
  const key = `${waveText}|${remain}|${G.score}`;
  if (key !== lastHud) {
    lastHud = key;
    ui.wave.textContent = waveText;
    ui.enemies.textContent = `남은 적 ${remain}`;
    ui.score.textContent = G.score.toLocaleString();
  }
  const cdMax = P.stats.dashCooldown;
  const p = P.dashCd > 0 ? 1 - P.dashCd / cdMax : 1;
  ui.dashRing.style.strokeDashoffset = String(113.1 * (1 - p));
  ui.dashRing.classList.toggle('ready', p >= 1);
  ui.dashRing.classList.toggle('cool', p < 1);
  btnDash.style.setProperty('--p', p.toFixed(3));
  if (B.active) ui.bossFill.style.width = `${(Math.max(B.hp, 0) / B.maxHp) * 100}%`;
  // 피격 비네트
  const v = Math.max(P.hurtT / 0.5, P.hp <= 1 && P.alive ? 0.25 + 0.15 * Math.sin(performance.now() / 160) : 0);
  ui.vignette.style.opacity = String(clamp(v, 0, 1));
}
function remainingEnemies() {
  let q = 0;
  for (const g of G.queue) q += g.n;
  if (G.phase === 'wave' && G.cur) q += G.cur.n;
  // 분열 드론은 부서지면 2기가 더 나온다
  for (let i = 0; i < nEnemies; i++) if (enemies[i].type === 'splitter') q += 2;
  for (const g of G.queue) if (g.type === 'splitter') q += g.n * 2;
  if (G.phase === 'wave' && G.cur && G.cur.type === 'splitter') q += G.cur.n * 2;
  return nEnemies + q + (B.active && B.hp > 0 ? 1 : 0);
}

let bannerTimer = 0;
function showBanner(main, sub = '', dur = 2, warn = false) {
  ui.bannerMain.textContent = main;
  ui.bannerSub.textContent = sub;
  ui.banner.classList.remove('hidden', 'pop');
  ui.banner.classList.toggle('warn', warn);
  void ui.banner.offsetWidth;
  ui.banner.classList.add('pop');
  bannerTimer = dur;
}
function hideBanner() { ui.banner.classList.add('hidden'); bannerTimer = 0; }

// =====================================================================
// 강화
// =====================================================================
const ICON = {
  rate: '<svg viewBox="0 0 64 64"><g fill="none" stroke="#3ee6ff" stroke-width="4" stroke-linecap="round"><path d="M12 22h28M12 32h36M12 42h28"/><path d="M44 18l10 4-10 4M48 28l10 4-10 4M44 38l10 4-10 4"/></g></svg>',
  speed: '<svg viewBox="0 0 64 64"><g fill="none" stroke="#3ee6ff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M18 16l16 16-16 16M32 16l16 16-16 16"/></g></svg>',
  pierce: '<svg viewBox="0 0 64 64"><g fill="none" stroke="#3ee6ff" stroke-width="4" stroke-linecap="round"><path d="M8 32h48M48 24l8 8-8 8"/><circle cx="26" cy="32" r="9" stroke="#ff7a8a"/></g></svg>',
  heal: '<svg viewBox="0 0 64 64"><g fill="#3ee6ff"><rect x="26" y="12" width="12" height="40" rx="2"/><rect x="12" y="26" width="40" height="12" rx="2"/></g></svg>',
  dash: '<svg viewBox="0 0 64 64"><g fill="none" stroke="#3ee6ff" stroke-width="4" stroke-linecap="round"><circle cx="32" cy="34" r="18"/><path d="M32 34V22M32 10v6M26 10h12"/></g></svg>',
  multi: '<svg viewBox="0 0 64 64"><g fill="none" stroke="#3ee6ff" stroke-width="4" stroke-linecap="round"><path d="M10 40L52 22M10 40L52 52"/><circle cx="10" cy="40" r="4" fill="#3ee6ff"/></g></svg>',
};
const UPGRADES = [
  { id: 'rate', name: '연사 가속기', desc: '연사 속도 +20%', delta: () => `초당 ${P.stats.fireRate.toFixed(1)} → ${(P.stats.fireRate * 1.2).toFixed(1)}발`, apply: () => { P.stats.fireRate *= 1.2; } },
  { id: 'speed', name: '구동 모터', desc: '이동 속도 +10%', delta: () => `${P.stats.speed.toFixed(1)} → ${(P.stats.speed * 1.1).toFixed(1)} m/s`, apply: () => { P.stats.speed *= 1.1; } },
  { id: 'pierce', name: '관통 탄심', desc: '탄이 적 1기를 더 관통', delta: () => `관통 ${P.stats.pierce} → ${P.stats.pierce + 1}회`, apply: () => { P.stats.pierce += 1; } },
  { id: 'heal', name: '긴급 수리', desc: '체력 2 회복', delta: () => `체력 ${P.hp} → ${Math.min(P.maxHp, P.hp + 2)}`, apply: () => { P.hp = Math.min(P.maxHp, P.hp + 2); }, ok: () => P.hp < P.maxHp },
  { id: 'dash', name: '추진 냉각', desc: '대시 재사용 -0.5초', delta: () => `${P.stats.dashCooldown.toFixed(1)} → ${Math.max(0.5, P.stats.dashCooldown - 0.5).toFixed(1)}초`, apply: () => { P.stats.dashCooldown = Math.max(0.5, P.stats.dashCooldown - 0.5); }, ok: () => P.stats.dashCooldown > 0.5 },
  { id: 'multi', name: '분할 포신', desc: '탄이 한 갈래 더 나감', delta: () => `${P.stats.ways} → ${P.stats.ways + 1}갈래`, apply: () => { P.stats.ways += 1; }, ok: () => P.stats.ways < 4 },
];
let offered = [];
function openUpgrade() {
  G.state = 'upgrade';
  mouse.down = false;
  const pool = UPGRADES.filter((u) => !u.ok || u.ok());
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  offered = pool.slice(0, 3);
  ui.cards.innerHTML = '';
  offered.forEach((u, i) => {
    const c = document.createElement('div');
    c.className = 'card';
    c.innerHTML = `<div class="key">${i + 1}</div><div class="icon">${ICON[u.id]}</div><div class="name">${u.name}</div><div class="desc">${u.desc}</div><div class="delta">${u.delta()}</div>`;
    c.addEventListener('click', () => pickUpgrade(i));
    ui.cards.appendChild(c);
  });
  $('upgrade-kicker').textContent = `웨이브 ${G.wave + 1} 정리 완료`;
  ui.upgrade.classList.remove('hidden');
  hideBanner();
}
function pickUpgrade(i) {
  if (G.state !== 'upgrade' || !offered[i]) return;
  const u = offered[i];
  u.apply();
  P.ups[u.id] = (P.ups[u.id] || 0) + 1;
  sfx.upgrade();
  ui.upgrade.classList.add('hidden');
  renderChips();
  G.state = 'playing';
  mouse.down = false;
  G.phase = 'rest';
  G.phaseT = CFG.restAfter;
  if (AUTOTEST) console.log(`[autotest] upgrade picked: ${u.id}`);
}
function renderChips() {
  ui.chips.innerHTML = '';
  for (const u of UPGRADES) {
    const n = P.ups[u.id];
    if (!n || u.id === 'heal') continue;
    const d = document.createElement('div');
    d.className = 'chip';
    d.textContent = n > 1 ? `${u.name} ×${n}` : u.name;
    ui.chips.appendChild(d);
  }
}

// =====================================================================
// 흐름
// =====================================================================
function clearWorld() {
  for (let i = 0; i < nEnemies; i++) if (enemies[i].line) { releaseLine(enemies[i].line); enemies[i].line = null; }
  nEnemies = 0; nPB = 0; nEB = 0; nSparks = 0; nDebris = 0;
  for (const l of lines) releaseLine(l);
  for (const r of rings) { r.life = 0; r.mesh.visible = false; }
  B.active = false;
  bossModel.g.visible = false;
  bossModel.light.intensity = 0;
  if (B.lane) { releaseLine(B.lane); B.lane = null; }
}
function startGame() {
  clearWorld();
  resetPlayer();
  Object.assign(G, {
    state: 'playing', phase: '', wave: 0, time: 0, score: 0, kills: 0, shots: 0, hits: 0,
    queue: [], spawnT: 0, groupLeft: 0, phaseT: 0, hitstop: 0, slowT: 0, trauma: 0, endReason: '', resultReady: false, lastCount: -1, cur: null, slowScale: 1,
  });
  camTarget.set(P.x, 0, P.z - 2);
  mouse.down = false;
  renderChips();
  ui.title.classList.add('hidden');
  ui.result.classList.add('hidden');
  ui.pause.classList.add('hidden');
  ui.upgrade.classList.add('hidden');
  ui.hud.classList.remove('hidden');
  ui.bossBar.classList.add('hidden');
  btnDash.classList.toggle('hidden', !touch.enabled);
  btnPauseTouch.classList.toggle('hidden', !touch.enabled);
  startWave(clamp((parseInt(params.get('wave'), 10) || 1) - 1, 0, CFG.waves.length - 1));
  if (AUTOTEST) console.log(`[autotest] game start hp=${P.hp} wave=${G.wave + 1} ups=${JSON.stringify(P.ups)} fireRate=${P.stats.fireRate} ways=${P.stats.ways}`);
}
function setPaused(on) {
  if (on && G.state === 'playing') {
    G.state = 'paused';
    mouse.down = false;
    ui.pause.classList.remove('hidden');
  } else if (!on && G.state === 'paused') {
    G.state = 'playing';
    ui.pause.classList.add('hidden');
  }
}

const GATES = [[0, -1], [0, 1], [-1, 0], [1, 0]];
function startWave(i) {
  G.wave = i;
  const def = CFG.waves[i];
  if (def.boss) {
    G.phase = 'bossIntro';
    G.phaseT = 2.6;
    showBanner('경고 — 관제 코어 접근', '패턴 사이 빈틈을 노려라', 2.6, true);
    sfx.alarm();
    return;
  }
  // 그룹 단위 대기열: 같은 종류 2~4기씩, 저격은 1~2기씩
  const groups = [];
  for (const type of ['charger', 'splitter', 'sniper']) {
    let n = def[type] || 0;
    while (n > 0) {
      const sz = type === 'sniper' ? Math.min(n, 1 + (Math.random() < 0.5 ? 1 : 0)) : Math.min(n, 2 + Math.floor(Math.random() * 3));
      groups.push({ type, n: sz });
      n -= sz;
    }
  }
  for (let k = groups.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [groups[k], groups[j]] = [groups[j], groups[k]]; }
  // 저격 드론은 첫 그룹으로 오지 않게
  if (groups.length > 1 && groups[0].type === 'sniper') { const j = groups.findIndex((g) => g.type !== 'sniper'); [groups[0], groups[j]] = [groups[j], groups[0]]; }
  G.queue = groups;
  G.cur = null;
  G.spawnT = 1.0;
  G.phase = 'wave';
  showBanner(`웨이브 ${i + 1}`, waveSubtitle(def), 1.8);
  sfx.waveStart();
  if (AUTOTEST) console.log(`[autotest] wave ${i + 1} start`);
}
function waveSubtitle(def) {
  const names = { charger: '돌진', sniper: '저격', splitter: '분열' };
  return Object.entries(def).map(([k, v]) => `${names[k]} ${v}`).join(' · ');
}
const _proj = new THREE.Vector3();
function isOnScreen(x, y, z, margin = 0) {
  _proj.set(x, y, z).project(camera);
  return Math.abs(_proj.x) < 1 + margin && Math.abs(_proj.y) < 1 + margin && _proj.z < 1;
}
function pickGate() {
  const off = [];
  for (let g = 0; g < 4; g++) {
    const [sx, sz] = GATES[g];
    if (!isOnScreen(sx * (AH + 3), 1, sz * (AH + 3), 0.05)) off.push(g);
  }
  if (off.length) return off[Math.floor(Math.random() * off.length)];
  // 모두 보이면 플레이어에서 가장 먼 곳
  let best = 0, bd = -1;
  for (let g = 0; g < 4; g++) {
    const d = Math.hypot(GATES[g][0] * AH - P.x, GATES[g][1] * AH - P.z);
    if (d > bd) { bd = d; best = g; }
  }
  return best;
}
function gatePos(g, out) {
  const [sx, sz] = GATES[g];
  const lat = rand(-5, 5);
  out.x = sx !== 0 ? sx * (AH + 4) : lat;
  out.z = sz !== 0 ? sz * (AH + 4) : lat;
  return out;
}
const _gp = { x: 0, z: 0 };
function updateSpawner(dt) {
  if (G.phase !== 'wave') return;
  G.spawnT -= dt;
  if (G.spawnT > 0 || nEnemies >= CFG.maxEnemies) return;
  if (!G.cur) {
    if (!G.queue.length) return;
    G.cur = G.queue.shift();
    G.curGate = pickGate();
  }
  gatePos(G.curGate, _gp);
  const e = spawnEnemy(G.cur.type, _gp.x, _gp.z);
  if (e) { const [sx, sz] = GATES[G.curGate]; e.vx = -sx * 4; e.vz = -sz * 4; }
  G.cur.n--;
  if (G.cur.n <= 0) {
    G.cur = null;
    G.spawnT = CFG.groupGap[Math.min(G.wave, CFG.groupGap.length - 1)] * rand(0.8, 1.2);
  } else {
    G.spawnT = 0.22;
  }
}

function updateFlow(dt) {
  if (G.phase === 'wave') {
    if (!G.queue.length && !G.cur && nEnemies === 0) {
      G.phase = 'cleared';
      G.phaseT = CFG.restBefore;
      const bonus = 300 * (G.wave + 1);
      G.score += bonus;
      showBanner('웨이브 정리!', `보너스 +${bonus}`, 1.4);
      G.shotsCountable = false;
    }
  } else if (G.phase === 'cleared') {
    G.phaseT -= dt;
    if (G.phaseT <= 0) openUpgrade();
  } else if (G.phase === 'rest') {
    G.phaseT -= dt;
    const next = G.wave + 1;
    const n = Math.ceil(G.phaseT);
    const isBoss = CFG.waves[next] && CFG.waves[next].boss;
    if (n !== G.lastCount && G.phaseT > 0) {
      G.lastCount = n;
      showBanner(isBoss ? '최종 웨이브 준비' : `웨이브 ${next + 1} 준비`, `${n}초 후 시작`, 1.2);
    }
    if (G.phaseT <= 0) { G.lastCount = -1; startWave(next); }
  } else if (G.phase === 'bossIntro') {
    G.phaseT -= dt;
    if (G.phaseT <= 0) spawnBoss();
  } else if (G.phase === 'dying' || G.phase === 'victory') {
    G.phaseT -= dt;
    if (G.phaseT <= 0) showResult(G.phase === 'victory');
  }
}

function showResult(win) {
  G.state = 'result';
  G.resultReady = false;
  setTimeout(() => { G.resultReady = true; }, 500);
  hideBanner();
  ui.hud.classList.add('hidden');
  btnDash.classList.add('hidden');
  btnPauseTouch.classList.add('hidden');
  ui.vignette.style.opacity = '0';
  const acc = G.shots > 0 ? Math.round((G.hits / G.shots) * 100) : 0;
  const newBest = G.score > G.best;
  if (newBest) { G.best = G.score; try { localStorage.setItem('reactorGuardBest', String(G.best)); } catch (e) { /* 저장 불가 무시 */ } }
  ui.result.classList.remove('hidden', 'win', 'lose');
  ui.result.classList.add(win ? 'win' : 'lose');
  $('result-kicker').textContent = win ? '작전 성공' : '작전 실패';
  $('result-title').textContent = win ? '반응로 사수!' : '게임 오버';
  $('result-sub').textContent = win ? '관제 코어가 무력화되었습니다. 정거장은 안전합니다.' : `정비 로봇이 쓰러졌습니다 — ${G.endReason}`;
  const t = Math.floor(G.time);
  $('r-time').textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  $('r-kills').textContent = String(G.kills);
  $('r-acc').textContent = `${acc}%`;
  $('r-score').textContent = G.score.toLocaleString();
  $('r-best').textContent = newBest ? '★ 새 최고 점수!' : `최고 점수 ${G.best.toLocaleString()}`;
  $('best-line').textContent = `최고 점수 ${G.best.toLocaleString()}`;
  if (win) sfx.victory(); else sfx.defeat();
  if (AUTOTEST) console.log(`[autotest] RESULT ${win ? 'victory' : 'defeat'} time=${t}s kills=${G.kills} acc=${acc}% score=${G.score} wave=${G.wave + 1}`);
}

// =====================================================================
// 플레이어 갱신
// =====================================================================
const _aim = new THREE.Vector3();
function tryDash() {
  if (G.state !== 'playing' || !P.alive || P.dashT > 0 || P.dashCd > 0) return;
  let dx = 0, dz = 0;
  const inp = readMove();
  if (Math.hypot(inp.x, inp.z) > 0.2) { dx = inp.x; dz = inp.z; } else { dx = P.aimX; dz = P.aimZ; }
  const d = Math.hypot(dx, dz) || 1;
  P.dashX = dx / d; P.dashZ = dz / d;
  P.dashT = CFG.player.dashTime;
  P.dashCd = P.stats.dashCooldown;
  P.ghostT = 0;
  sfx.dash();
  spawnRing(P.x, P.z, 0.4, 1.8, 0.25, COL.cyan);
  spawnDirSparks(P.x, 0.3, P.z, 10, COL.cyan, -P.dashX, -P.dashZ, 0.6, 3, 7, 0.25);
}
const _mv = { x: 0, z: 0 };
function readMove() {
  let x = 0, z = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) z -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) z += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
  if (touch.move) { x += touch.move.dx; z += touch.move.dy; }
  if (AUTOTEST) { const a = autoMove(); x = a.x; z = a.z; }
  const l = Math.hypot(x, z);
  if (l > 1) { x /= l; z /= l; }
  _mv.x = x; _mv.z = z;
  return _mv;
}

function updatePlayer(dt) {
  if (!P.alive) return;
  const S = P.stats;
  // 이동: 0.08초 만에 최고 속도에 닿는 선형 가속
  if (P.dashT > 0) {
    const sp = CFG.player.dashDist / CFG.player.dashTime;
    P.vx = P.dashX * sp; P.vz = P.dashZ * sp;
    P.dashT -= dt;
    P.ghostT -= dt;
    if (P.ghostT <= 0) { P.ghostT = 0.03; spawnGhost(); }
    if (P.dashT <= 0) { P.vx = P.dashX * S.speed; P.vz = P.dashZ * S.speed; P.invuln = Math.max(P.invuln, CFG.player.dashGrace); }
  } else {
    const m = readMove();
    const tx = m.x * S.speed, tz = m.z * S.speed;
    const acc = (S.speed / CFG.player.accelTime) * dt;
    const dx = tx - P.vx, dz = tz - P.vz, dl = Math.hypot(dx, dz);
    if (dl <= acc) { P.vx = tx; P.vz = tz; } else { P.vx += (dx / dl) * acc; P.vz += (dz / dl) * acc; }
  }
  P.x += P.vx * dt; P.z += P.vz * dt;
  const lim = AH - 0.6;
  P.x = clamp(P.x, -lim, lim); P.z = clamp(P.z, -lim, lim);
  pushOutCrates(P, CFG.player.radius);
  pushOutReactor(P, CFG.player.radius);

  P.dashCd = Math.max(0, P.dashCd - dt);
  P.invuln = Math.max(0, P.invuln - dt);
  P.hurtT = Math.max(0, P.hurtT - dt);
  P.recoil = Math.max(0, P.recoil - dt * 8);

  // 조준
  let ax = P.aimX, az = P.aimZ;
  if (AUTOTEST) { const a = autoAim(); if (a) { ax = a.x; az = a.z; } }
  else if (touch.aim && Math.hypot(touch.aim.dx, touch.aim.dy) > 0.25) { ax = touch.aim.dx; az = touch.aim.dy; }
  else if (!touch.enabled && mouse.has && mouseWorld(_aim)) { ax = _aim.x - P.x; az = _aim.z - P.z; }
  const al = Math.hypot(ax, az);
  if (al > 0.3) { P.aimX = ax / al; P.aimZ = az / al; }

  // 사격
  const wantFire = AUTOTEST ? autoFire() : (mouse.down || (touch.aim && Math.hypot(touch.aim.dx, touch.aim.dy) > 0.35));
  const interval = 1 / S.fireRate;
  if (wantFire && G.phase !== 'dying' && G.phase !== 'victory') {
    P.fireCd -= dt;
    while (P.fireCd <= 0) { shoot(); P.fireCd += interval; }
  } else {
    P.fireCd = Math.max(0, P.fireCd - dt);
  }
}

const _gun = new THREE.Vector3();
function shoot() {
  const S = P.stats;
  const baseA = Math.atan2(P.aimX, P.aimZ);
  P.side ^= 1;
  _gun.copy(player.guns[P.side]);
  player.torso.localToWorld(_gun);
  // 총구가 상자 안으로 들어가면 몸 중심에서 쏜다
  if (pointBlocked(_gun.x, _gun.z)) { _gun.x = P.x; _gun.z = P.z; }
  const ways = S.ways;
  const fan = ways === 1 ? 0 : 6 * DEG; // 갈래 사이 각도
  G.shotsCountable = nEnemies > 0 || (B.active && B.hp > 0);
  for (let w = 0; w < ways; w++) {
    const off = (w - (ways - 1) / 2) * fan;
    const a = baseA + off + rand(-CFG.player.spreadDeg, CFG.player.spreadDeg) * DEG;
    firePlayerBullet(_gun.x, _gun.z, Math.sin(a), Math.cos(a));
    if (G.shotsCountable) G.shots++;
  }
  player.flashes[P.side].visible = true;
  player.flashes[P.side].rotation.z = Math.random() * Math.PI;
  P.flashT = 0.045;
  P.recoil = 1;
  spawnDirSparks(_gun.x, 1, _gun.z, 2, COL.cyan, P.aimX, P.aimZ, 0.35, 4, 9, 0.08);
  sfx.shoot();
}

function spawnGhost() {
  let g = player.ghosts[0];
  for (const gh of player.ghosts) { if (gh.life <= 0) { g = gh; break; } if (gh.life < g.life) g = gh; }
  g.life = 0.22;
  g.mesh.visible = true;
  g.mesh.position.set(P.x, 0, P.z);
  g.mesh.rotation.y = player.torso.rotation.y;
}

function hurtPlayer(reason) {
  if (!P.alive || P.invuln > 0 || P.dashT > 0) return false;
  if (AUTOTEST === 'win') return false; // 승리 경로 검증 시 무적
  P.hp -= 1;
  P.invuln = CFG.player.invuln;
  P.hurtT = 0.5;
  G.trauma = Math.min(1, G.trauma + CFG.feel.hurtTrauma);
  G.hitstop = Math.max(G.hitstop, CFG.feel.hurtHitstop);
  sfx.hurt();
  spawnSparks(P.x, 1, P.z, 18, COL.red, 3, 8, 0.35);
  spawnRing(P.x, P.z, 0.5, 2.5, 0.3, COL.red);
  if (P.hp <= 0) {
    P.alive = false;
    G.endReason = reason;
    player.root.visible = false;
    spawnSparks(P.x, 1, P.z, 60, COL.cyan, 4, 12, 0.6, 5);
    spawnDebris(P.x, 1, P.z, 24, 0xe2a92c);
    spawnRing(P.x, P.z, 0.5, 6, 0.6, COL.cyan);
    sfx.kill(true);
    G.phase = 'dying';
    G.phaseT = 1.6;
    G.slowT = 0.5; G.slowScale = 0.3;
    hideBanner();
  }
  return true;
}

// =====================================================================
// 적 갱신
// =====================================================================
function damageEnemy(e, i, dmg, dx, dz) {
  e.hp -= dmg;
  e.flash = CFG.feel.flashTime;
  e.kx += dx * CFG.feel.knockback; e.kz += dz * CFG.feel.knockback;
  if (e.hp <= 0) { killEnemy(i); return true; }
  sfx.hit();
  return false;
}
function killEnemy(i) {
  const e = enemies[i];
  const def = CFG.enemy[e.type];
  G.score += def.score;
  G.kills++;
  const col = TYPE_COL[e.type];
  const big = e.type === 'splitter';
  spawnSparks(e.x, 1, e.z, big ? 26 : 16, col, 3, 10, 0.4);
  spawnSparks(e.x, 1, e.z, 8, COL.gold, 2, 6, 0.3);
  spawnDebris(e.x, 1, e.z, big ? 9 : 5, TYPE_HEX[e.type]);
  spawnRing(e.x, e.z, 0.3, big ? 2.6 : 1.8, 0.28, col);
  G.hitstop = Math.max(G.hitstop, CFG.feel.killHitstop);
  G.trauma = Math.min(1, G.trauma + CFG.feel.killTrauma);
  sfx.kill(big);
  const ex = e.x, ez = e.z, type = e.type;
  removeEnemyAt(i);
  if (type === 'splitter') {
    // 진행 방향의 좌우로 갈라짐
    const a = Math.atan2(P.x - ex, P.z - ez);
    for (const s of [-1, 1]) {
      const b = a + s * Math.PI / 2;
      const m = spawnEnemy('mini', ex + Math.sin(b) * 0.5, ez + Math.cos(b) * 0.5, Math.sin(b) * 6, Math.cos(b) * 6);
      if (m) { m.entered = true; m.flash = 0.1; }
    }
  }
}

function updateEnemies(dt) {
  const lim = AH - 0.8;
  const SN = CFG.enemy.sniper;
  for (let i = 0; i < nEnemies; i++) {
    const e = enemies[i];
    const def = CFG.enemy[e.type];
    e.flash = Math.max(0, e.flash - dt);
    e.t += dt;
    const kd = Math.exp(-9 * dt);
    e.kx *= kd; e.kz *= kd;
    e.bump = Math.max(0, e.bump - dt);
    let dx = P.x - e.x, dz = P.z - e.z;
    const dist = Math.hypot(dx, dz) || 1;
    dx /= dist; dz /= dist;
    let tvx = 0, tvz = 0, accel = 12;

    if (e.type === 'sniper') {
      accel = 8;
      if (e.state === 'move') {
        if (dist > SN.keepDist + 1.2) { tvx = dx * def.speed; tvz = dz * def.speed; }
        else if (dist < SN.keepDist - 1.2) { tvx = -dx * def.speed; tvz = -dz * def.speed; }
        else { tvx = -dz * def.speed * 0.5 * e.strafe; tvz = dx * def.speed * 0.5 * e.strafe; }
        if (e.entered) e.cd -= dt;
        if (e.cd <= 0 && e.entered && dist < 19 && P.alive) {
          const l = acquireLine();
          if (l) {
            e.state = 'aim'; e.t = 0; e.line = l;
            e.aimX = dx; e.aimZ = dz;
            sfx.sniperCharge();
          } else e.cd = 0.3;
        }
        e.yaw = lerpAngle(e.yaw, Math.atan2(dx, dz), 1 - Math.exp(-6 * dt));
      } else if (e.state === 'aim') {
        // 예고: 1.2초. 앞 0.8초는 추적, 마지막 0.4초는 고정(밝게 깜빡임)
        const locked = e.t >= SN.aimTime - SN.lockTime;
        if (!locked) { e.aimX = dx; e.aimZ = dz; }
        e.yaw = Math.atan2(e.aimX, e.aimZ);
        const mx = e.x + e.aimX * 0.9, mz = e.z + e.aimZ * 0.9;
        const len = rayLength(mx, mz, e.aimX, e.aimZ, 34);
        e.aimLen = len;
        if (e.line) {
          if (locked) {
            const blink = Math.sin(e.t * 50) > 0 ? 1 : 0.55;
            setLine(e.line, mx, 1.0, mz, e.aimX, e.aimZ, len, 0.16, blink, LINE_LOCK);
          } else {
            const k = e.t / (SN.aimTime - SN.lockTime);
            setLine(e.line, mx, 1.0, mz, e.aimX, e.aimZ, len, 0.05 + 0.04 * k, 0.35 + 0.35 * k, LINE_TRACK);
          }
        }
        if (e.t >= SN.aimTime) {
          fireEnemyBullet(mx, mz, e.aimX, e.aimZ, SN.bulletSpeed, 2.2);
          spawnDirSparks(mx, 1, mz, 8, COL.orange, e.aimX, e.aimZ, 0.4, 4, 9, 0.15);
          sfx.sniperShot();
          e.kx -= e.aimX * 3; e.kz -= e.aimZ * 3;
          if (e.line) { releaseLine(e.line); e.line = null; }
          e.state = 'move';
          e.cd = rand(SN.cdMin, SN.cdMax);
        }
      }
    } else {
      // 돌진·분열·소형: 곧장 추적 (관성이 있어 옆으로 빠지면 지나쳐 간다)
      accel = def.accel;
      const sp = e.bump > 0 ? def.speed * 0.3 : def.speed;
      tvx = dx * sp; tvz = dz * sp;
      if (e.type === 'splitter') e.yaw += dt * 1.6;
      else {
        const vl = Math.hypot(e.vx, e.vz);
        if (vl > 0.3) e.yaw = lerpAngle(e.yaw, Math.atan2(e.vx, e.vz), 1 - Math.exp(-10 * dt));
      }
    }
    if (!P.alive) { tvx *= 0.2; tvz *= 0.2; }
    // 경기장 밖에서 들어오는 중에는 안쪽으로 밀어준다
    if (!e.entered) {
      if (Math.abs(e.x) < lim && Math.abs(e.z) < lim) e.entered = true;
      else {
        const ix = -Math.sign(e.x) * (Math.abs(e.x) > lim ? 1 : 0), iz = -Math.sign(e.z) * (Math.abs(e.z) > lim ? 1 : 0);
        tvx = ix * def.speed + (iz !== 0 ? dx * def.speed * 0.3 : 0);
        tvz = iz * def.speed + (ix !== 0 ? dz * def.speed * 0.3 : 0);
      }
    }
    const ddx = tvx - e.vx, ddz = tvz - e.vz, dl = Math.hypot(ddx, ddz), a = accel * dt;
    if (dl <= a) { e.vx = tvx; e.vz = tvz; } else { e.vx += (ddx / dl) * a; e.vz += (ddz / dl) * a; }
    e.x += (e.vx + e.kx) * dt; e.z += (e.vz + e.kz) * dt;
    if (e.entered) {
      e.x = clamp(e.x, -lim, lim); e.z = clamp(e.z, -lim, lim);
      let n = pushOutCrates(e, e.r);
      if (!n) n = pushOutReactor(e, e.r);
      if (n) {
        // 벽에 막히면 면을 따라 미끄러지기
        const vn = e.vx * n.x + e.vz * n.z;
        if (vn < 0) {
          e.vx -= vn * n.x; e.vz -= vn * n.z;
          const tl = Math.hypot(e.vx, e.vz);
          if (tl < def.speed * 0.5) {
            const s = (e.id & 1) ? 1 : -1;
            e.vx = -n.z * s * def.speed * 0.8; e.vz = n.x * s * def.speed * 0.8;
          }
        }
      }
    }
    // 접촉 피해
    const pr = e.r + CFG.player.radius * 0.85;
    const pdx = P.x - e.x, pdz = P.z - e.z;
    if (P.alive && pdx * pdx + pdz * pdz < pr * pr) {
      if (hurtPlayer(e.type === 'sniper' ? '저격 드론과 충돌' : e.type === 'splitter' ? '분열 드론과 충돌' : '돌진 드론에 들이받힘')) {
        e.kx -= dx * 9; e.kz -= dz * 9; e.bump = 0.6;
      } else if (P.dashT <= 0) {
        e.kx -= dx * 2; e.kz -= dz * 2;
      }
    }
  }
  // 분리(서로 겹치지 않게)
  for (let i = 0; i < nEnemies; i++) {
    const a = enemies[i];
    for (let j = i + 1; j < nEnemies; j++) {
      const b = enemies[j];
      const dx = b.x - a.x, dz = b.z - a.z, R = a.r + b.r;
      const d2 = dx * dx + dz * dz;
      if (d2 < R * R && d2 > 1e-6) {
        const d = Math.sqrt(d2), push = (R - d) * 0.5;
        const nx = dx / d, nz = dz / d;
        a.x -= nx * push; a.z -= nz * push; b.x += nx * push; b.z += nz * push;
      }
    }
    if (B.active) {
      const dx = a.x - B.x, dz = a.z - B.z, R = a.r + CFG.boss.radius;
      const d2 = dx * dx + dz * dz;
      if (d2 < R * R && d2 > 1e-6) { const d = Math.sqrt(d2); a.x = B.x + (dx / d) * R; a.z = B.z + (dz / d) * R; }
    }
  }
}

// =====================================================================
// 보스 갱신
// =====================================================================
function spawnBoss() {
  Object.assign(B, {
    active: true, x: 0, z: -AH - 5, vx: 0, vz: 0, kx: 0, kz: 0, hp: CFG.boss.hp, maxHp: CFG.boss.hp,
    state: 'enter', t: 0, pat: 0, phase2: false, flash: 0, rings: 0, charges: 0, cdx: 0, cdz: 1, chargeDist: 0, lane: null, spin: 0, teleK: 0,
  });
  bossModel.g.visible = true;
  ui.bossBar.classList.remove('hidden');
  G.phase = 'boss';
  sfx.waveStart();
  if (AUTOTEST) console.log('[autotest] boss spawned');
}
const BOSS_PATTERNS = ['radial', 'charge', 'summon'];
function bossTiming() {
  return B.phase2
    ? { radialTele: 0.55, ringN: 3, ringBullets: 26, ringSpeed: 8.5, ringGap: 0.26, chargeTele: 0.75, charges: 2, chargeSpeed: 17, summonTele: 0.5, summonN: 4, recover: 0.95 }
    : { radialTele: 0.8, ringN: 2, ringBullets: 18, ringSpeed: 7, ringGap: 0.38, chargeTele: 1.0, charges: 1, chargeSpeed: 15, summonTele: 0.7, summonN: 3, recover: 1.6 };
}
function updateBoss(dt) {
  if (!B.active) return;
  const T = bossTiming();
  B.t += dt;
  B.flash = Math.max(0, B.flash - dt);
  const kd = Math.exp(-6 * dt);
  B.kx *= kd; B.kz *= kd;
  B.spin += dt * (B.phase2 ? 2.4 : 1.2);
  let dx = P.x - B.x, dz = P.z - B.z;
  const dist = Math.hypot(dx, dz) || 1;
  dx /= dist; dz /= dist;
  let tvx = 0, tvz = 0;
  B.teleK = 0;

  switch (B.state) {
    case 'enter':
      tvz = 5;
      if (B.z > -9) { B.state = 'recover'; B.t = 0; }
      break;
    case 'recover': {
      // 빈틈: 천천히 거리를 유지하며 떠다닌다
      const sp = CFG.boss.speed;
      if (dist > 9) { tvx = dx * sp; tvz = dz * sp; } else if (dist < 6) { tvx = -dx * sp; tvz = -dz * sp; }
      else { tvx = -dz * sp * 0.6; tvz = dx * sp * 0.6; }
      if (B.t >= T.recover) {
        let next = BOSS_PATTERNS[B.pat % 3];
        B.pat++;
        if (next === 'summon' && nEnemies > 10) next = 'radial';
        B.state = 'tele_' + next; B.t = 0;
        if (next === 'charge') { B.charges = T.charges; B.lane = acquireLine(); }
        sfx.bossTele();
      }
      break;
    }
    case 'tele_radial':
      B.teleK = B.t / T.radialTele;
      if (Math.floor(B.t * 10) !== Math.floor((B.t - dt) * 10)) spawnRing(B.x, B.z, 6 * (1 - B.teleK) + 2.3, 2.2, 0.12, COL.orange, 0.08);
      if (B.t >= T.radialTele) { B.state = 'radial'; B.t = 0; B.rings = 0; B.ringT = 0; }
      break;
    case 'radial':
      B.ringT -= dt;
      if (B.ringT <= 0 && B.rings < T.ringN) {
        const n = T.ringBullets;
        const off = (B.rings % 2) * (Math.PI / n) + B.spin * 0.3;
        for (let k = 0; k < n; k++) {
          const a = off + (k / n) * Math.PI * 2;
          fireEnemyBullet(B.x + Math.sin(a) * 2.1, B.z + Math.cos(a) * 2.1, Math.sin(a), Math.cos(a), T.ringSpeed, 5, true);
        }
        spawnRing(B.x, B.z, 1.5, 4, 0.3, COL.orange, 1.2);
        sfx.bossFire();
        B.rings++;
        B.ringT = T.ringGap;
      }
      if (B.rings >= T.ringN && B.ringT <= 0) { B.state = 'recover'; B.t = 0; }
      break;
    case 'tele_charge': {
      // 돌진 예고: 앞 65%는 추적, 나머지는 방향 고정 + 깜빡임
      const lockAt = T.chargeTele * 0.65;
      if (B.t < lockAt) { B.cdx = dx; B.cdz = dz; }
      B.teleK = B.t / T.chargeTele;
      const len = Math.min(rayLength(B.x, B.z, B.cdx, B.cdz, 22), 22);
      if (B.lane) {
        const locked = B.t >= lockAt;
        const op = locked ? (Math.sin(B.t * 40) > 0 ? 0.55 : 0.3) : 0.12 + 0.2 * (B.t / lockAt);
        setLine(B.lane, B.x, 0.07, B.z, B.cdx, B.cdz, len, CFG.boss.radius * 2, op, LANE_COL);
      }
      if (B.t >= T.chargeTele) { B.state = 'charge'; B.t = 0; B.chargeDist = 0; sfx.bossCharge(); if (B.lane) { releaseLine(B.lane); B.lane = null; } }
      break;
    }
    case 'charge': {
      const sp = T.chargeSpeed;
      tvx = B.cdx * sp; tvz = B.cdz * sp;
      B.vx = tvx; B.vz = tvz;
      B.chargeDist += sp * dt;
      if (Math.random() < 0.6) spawnDirSparks(B.x, 0.4, B.z, 2, COL.orange, -B.cdx, -B.cdz, 0.5, 3, 8, 0.3);
      const lim = AH - CFG.boss.radius;
      const hitWall = Math.abs(B.x) >= lim - 0.01 || Math.abs(B.z) >= lim - 0.01;
      if (B.chargeDist > 20 || hitWall || B.bonk) {
        B.bonk = false;
        G.trauma = Math.min(1, G.trauma + 0.25);
        spawnRing(B.x, B.z, 1, 4, 0.35, COL.orange);
        B.charges--;
        B.vx = 0; B.vz = 0;
        if (B.charges > 0) { B.state = 'tele_charge'; B.t = 0; B.lane = acquireLine(); sfx.bossTele(); }
        else { B.state = 'recover'; B.t = 0; }
      }
      break;
    }
    case 'tele_summon':
      B.teleK = B.t / T.summonTele;
      if (B.t >= T.summonTele) {
        for (let k = 0; k < T.summonN; k++) {
          const a = (k / T.summonN) * Math.PI * 2 + B.spin;
          const e = spawnEnemy('charger', B.x + Math.sin(a) * 2.6, B.z + Math.cos(a) * 2.6, Math.sin(a) * 5, Math.cos(a) * 5);
          if (e) { e.entered = true; spawnRing(e.x, e.z, 0.2, 1.4, 0.3, COL.red); }
        }
        sfx.bossFire();
        B.state = 'recover'; B.t = 0;
      }
      break;
  }
  if (B.state !== 'charge') {
    const a = 4 * dt;
    B.vx += clamp(tvx - B.vx, -a, a); B.vz += clamp(tvz - B.vz, -a, a);
  }
  B.x += (B.vx + B.kx) * dt; B.z += (B.vz + B.kz) * dt;
  if (B.state !== 'enter') {
    const lim = AH - CFG.boss.radius;
    B.x = clamp(B.x, -lim, lim); B.z = clamp(B.z, -lim, lim);
    const n = pushOutCrates(B, CFG.boss.radius) || pushOutReactor(B, CFG.boss.radius);
    if (n) {
      if (B.state === 'charge') B.bonk = true;
      else {
        // 장애물 면을 따라 돌아간다 (반응로 뒤에 끼지 않게)
        const vn = B.vx * n.x + B.vz * n.z;
        if (vn < 0) {
          B.vx -= vn * n.x; B.vz -= vn * n.z;
          if (Math.hypot(B.vx, B.vz) < 1.2) { const sd = (B.x * n.z - B.z * n.x) >= 0 ? 1 : -1; B.vx += -n.z * 1.8 * sd; B.vz += n.x * 1.8 * sd; }
        }
      }
    }
  }
  // 접촉 피해
  const pr = CFG.boss.radius + CFG.player.radius * 0.7;
  const pdx = P.x - B.x, pdz = P.z - B.z;
  if (P.alive && pdx * pdx + pdz * pdz < pr * pr) {
    if (hurtPlayer(B.state === 'charge' ? '관제 코어의 돌진' : '관제 코어와 충돌')) {
      const d = Math.hypot(pdx, pdz) || 1;
      P.vx = (pdx / d) * 14; P.vz = (pdz / d) * 14;
    }
  }
  // 2페이즈
  if (!B.phase2 && B.hp <= B.maxHp * 0.5) {
    B.phase2 = true;
    showBanner('관제 코어 과부하!', '패턴이 빨라진다', 1.6, true);
    spawnRing(B.x, B.z, 1, 8, 0.6, COL.orange);
    G.trauma = Math.min(1, G.trauma + 0.4);
    sfx.alarm();
  }
}
function damageBoss(dmg, dx, dz) {
  if (B.state === 'enter' || B.hp <= 0) return;
  B.hp -= dmg;
  B.flash = CFG.feel.flashTime;
  B.kx += dx * 0.4; B.kz += dz * 0.4;
  sfx.hit();
  if (B.hp <= 0) killBoss();
}
function killBoss() {
  G.score += CFG.boss.score + P.hp * 500;
  G.kills++;
  if (B.lane) { releaseLine(B.lane); B.lane = null; }
  // 남은 적과 탄 정리
  for (let i = nEnemies - 1; i >= 0; i--) {
    const e = enemies[i];
    spawnSparks(e.x, 1, e.z, 10, TYPE_COL[e.type], 3, 8, 0.4);
    removeEnemyAt(i);
  }
  nEB = 0;
  spawnSparks(B.x, 1.6, B.z, 120, COL.orange, 4, 16, 0.8, 6);
  spawnSparks(B.x, 1.6, B.z, 60, COL.white, 3, 10, 0.6, 6);
  spawnDebris(B.x, 1.6, B.z, 40, 0x8a909a);
  spawnRing(B.x, B.z, 1, 10, 0.8, COL.orange);
  spawnRing(B.x, B.z, 0.5, 6, 0.6, COL.white);
  G.trauma = 1;
  G.hitstop = 0.08;
  G.slowT = CFG.feel.bossSlowGameTime; // 게임 시간 0.3초를 0.25배속으로 = 실제 1.2초 슬로모션
  G.slowScale = CFG.feel.bossSlowScale;
  B.active = false;
  bossModel.g.visible = false;
  bossModel.light.intensity = 0;
  ui.bossBar.classList.add('hidden');
  sfx.kill(true);
  G.phase = 'victory';
  G.phaseT = 2.0;
  showBanner('관제 코어 격파!', '반응로를 지켜냈다', 2.5);
}

// =====================================================================
// 탄 갱신 & 충돌
// =====================================================================
function updateBullets(dt) {
  const pr = CFG.player.radius * 0.8 + 0.18;
  for (let i = 0; i < nPB; i++) {
    const b = pBullets[i];
    const step = Math.hypot(b.vx, b.vz) * dt;
    b.x += b.vx * dt; b.z += b.vz * dt; b.dist += step;
    let dead = b.dist > CFG.player.bulletRange || Math.abs(b.x) > AH + 3 || Math.abs(b.z) > AH + 3;
    if (!dead && pointBlocked(b.x, b.z)) {
      dead = true;
      spawnDirSparks(b.x - b.vx * dt * 0.5, 1, b.z - b.vz * dt * 0.5, 4, COL.cyan, -b.vx, -b.vz, 1.0, 2, 6, 0.15);
    }
    if (!dead) {
      const sp = Math.hypot(b.vx, b.vz), ndx = b.vx / sp, ndz = b.vz / sp;
      for (let j = 0; j < nEnemies; j++) {
        const e = enemies[j];
        if (e.id === b.lastHit) continue;
        const dx = e.x - b.x, dz = e.z - b.z, R = e.r + 0.15;
        if (dx * dx + dz * dz < R * R) {
          if (!b.hitAny && b.counted) G.hits++;
          b.hitAny = true;
          b.lastHit = e.id;
          spawnDirSparks(b.x, 1, b.z, 5, COL.white, -ndx, -ndz, 0.9, 3, 8, 0.12);
          damageEnemy(e, j, 1, ndx, ndz);
          if (b.pierce > 0) { b.pierce--; } else { dead = true; }
          break;
        }
      }
      if (!dead && B.active && B.state !== 'enter') {
        const dx = B.x - b.x, dz = B.z - b.z, R = CFG.boss.radius + 0.1;
        if (dx * dx + dz * dz < R * R) {
          if (!b.hitAny && b.counted) G.hits++;
          b.hitAny = true;
          spawnDirSparks(b.x, 1.2, b.z, 6, COL.white, -ndx, -ndz, 0.9, 3, 9, 0.12);
          dead = true;
          damageBoss(1, ndx, ndz);
        }
      }
    }
    if (dead) { nPB--; pBullets[i] = pBullets[nPB]; pBullets[nPB] = b; i--; }
  }
  for (let i = 0; i < nEB; i++) {
    const b = eBullets[i];
    b.x += b.vx * dt; b.z += b.vz * dt; b.life -= dt;
    let dead = b.life <= 0 || Math.abs(b.x) > AH + 2 || Math.abs(b.z) > AH + 2;
    if (!dead && pointBlocked(b.x, b.z)) {
      dead = true;
      spawnSparks(b.x, 1, b.z, 5, COL.orange, 1, 4, 0.18);
    }
    if (!dead && P.alive) {
      const dx = P.x - b.x, dz = P.z - b.z;
      if (dx * dx + dz * dz < pr * pr) {
        if (hurtPlayer(b.boss ? '관제 코어의 탄막에 피격' : '저격 드론에 피격')) {
          dead = true;
        }
      }
    }
    if (dead) { nEB--; eBullets[i] = eBullets[nEB]; eBullets[nEB] = b; i--; }
  }
}

function updateParticles(dt) {
  for (let i = 0; i < nSparks; i++) {
    const s = sparks[i];
    s.life -= dt;
    if (s.life <= 0) { nSparks--; sparks[i] = sparks[nSparks]; sparks[nSparks] = s; i--; continue; }
    const drag = Math.exp(-4 * dt);
    s.vx *= drag; s.vz *= drag; s.vy -= 9 * dt;
    s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
    if (s.y < 0.05) { s.y = 0.05; s.vy *= -0.4; }
  }
  for (let i = 0; i < nDebris; i++) {
    const d = debris[i];
    d.life -= dt;
    if (d.life <= 0) { nDebris--; debris[i] = debris[nDebris]; debris[nDebris] = d; i--; continue; }
    d.vy -= 18 * dt;
    d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
    d.rx += d.wx * dt; d.ry += d.wy * dt;
    if (d.y < d.s * 0.5) { d.y = d.s * 0.5; d.vy *= -0.35; d.vx *= 0.6; d.vz *= 0.6; d.wx *= 0.5; d.wy *= 0.5; }
  }
  for (const r of rings) {
    if (r.life <= 0) continue;
    r.life -= dt;
    if (r.life <= 0) { r.mesh.visible = false; continue; }
    const k = 1 - r.life / r.max;
    const e = 1 - (1 - k) * (1 - k);
    const s = r.r0 + (r.r1 - r.r0) * e;
    r.mesh.scale.set(s, 1, s);
    r.mat.color.copy(r.col);
    r.mat.opacity = 1 - k;
  }
  for (const gh of player.ghosts) {
    if (gh.life <= 0) continue;
    gh.life -= dt;
    gh.mesh.material.opacity = Math.max(0, gh.life / 0.22) * 0.45;
    if (gh.life <= 0) gh.mesh.visible = false;
  }
}

// =====================================================================
// 시각 동기화 (인스턴스 버퍼 쓰기)
// =====================================================================
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
const typeCount = { charger: 0, sniper: 0, splitter: 0 };
const TYPE_MESH = { charger: 'charger', mini: 'charger', sniper: 'sniper', splitter: 'splitter' };
const TYPE_SCALE = { charger: 1, mini: 0.68, sniper: 1, splitter: 1 };
const ROTOR_SCALE = { charger: 0.85, mini: 0.6, sniper: 0.9, splitter: 1.25 };
function syncVisuals(now) {
  typeCount.charger = typeCount.sniper = typeCount.splitter = 0;
  const rArr = rotorMesh.instanceMatrix.array, bArr = blobMesh.instanceMatrix.array;
  let nr = 0;
  for (let i = 0; i < nEnemies; i++) {
    const e = enemies[i];
    const mk = TYPE_MESH[e.type], mesh = meshes[mk], idx = typeCount[mk]++;
    const sc = TYPE_SCALE[e.type];
    const pulse = e.flash > 0 ? 1.15 : 1;
    const y = 1.0 + Math.sin(now * 3 + e.phase) * 0.12;
    writeYaw(mesh.instanceMatrix.array, idx, e.x, y, e.z, e.yaw, sc * pulse, sc * pulse, sc * pulse);
    mesh.geometry.attributes.aFlash.array[idx] = e.flash > 0 ? 1 : (e.type === 'sniper' && e.state === 'aim' ? 0.15 + 0.15 * Math.sin(now * 30) : 0);
    const rs = ROTOR_SCALE[e.type];
    writeYaw(rArr, nr, e.x, y - 0.05, e.z, now * 8 + e.phase, rs, 1, rs);
    writeYaw(bArr, nr, e.x, 0.03, e.z, 0, rs * 2.2, 1, rs * 2.2);
    nr++;
  }
  for (const k of ['charger', 'sniper', 'splitter']) {
    const m = meshes[k];
    m.count = typeCount[k];
    m.instanceMatrix.needsUpdate = true;
    m.geometry.attributes.aFlash.needsUpdate = true;
  }
  rotorMesh.count = nr; rotorMesh.instanceMatrix.needsUpdate = true;
  blobMesh.count = nr; blobMesh.instanceMatrix.needsUpdate = true;

  // 내 탄: 처음엔 짧고, 날아가며 꼬리가 늘어난다
  const pa = pbMesh.instanceMatrix.array;
  for (let i = 0; i < nPB; i++) {
    const b = pBullets[i];
    const tail = Math.min(1.3, 0.25 + b.dist * 0.5);
    writeYaw(pa, i, b.x, 1.0, b.z, Math.atan2(b.vx, b.vz), 1, 1, tail);
  }
  pbMesh.count = nPB; pbMesh.instanceMatrix.needsUpdate = true;
  const ea = ebCore.instanceMatrix.array;
  for (let i = 0; i < nEB; i++) {
    const b = eBullets[i];
    const s = 1 + 0.15 * Math.sin(now * 25 + i);
    writeYaw(ea, i, b.x, 1.0, b.z, 0, s, s, s);
  }
  ebCore.count = ebHalo.count = nEB; ebCore.instanceMatrix.needsUpdate = true;

  const sa = sparkMesh.instanceMatrix.array, sc = sparkMesh.instanceColor.array;
  for (let i = 0; i < nSparks; i++) {
    const s = sparks[i];
    const k = s.life / s.max;
    const sp = Math.hypot(s.vx, s.vz);
    const len = Math.max(0.08, sp * 0.035) * (0.4 + 0.6 * k);
    writeYaw(sa, i, s.x, s.y, s.z, Math.atan2(s.vx, s.vz), s.w * k + 0.02, s.w * k + 0.02, len);
    sc[i * 3] = s.r * k; sc[i * 3 + 1] = s.g * k; sc[i * 3 + 2] = s.b * k;
  }
  sparkMesh.count = nSparks; sparkMesh.instanceMatrix.needsUpdate = true; sparkMesh.instanceColor.needsUpdate = true;

  const da = debrisMesh.instanceMatrix.array, dc = debrisMesh.instanceColor.array;
  for (let i = 0; i < nDebris; i++) {
    const d = debris[i];
    const k = Math.min(1, d.life / 0.3);
    _p.set(d.x, d.y, d.z);
    _q.setFromEuler(_e.set(d.rx, d.ry, 0));
    _s.setScalar(d.s * k);
    _m4.compose(_p, _q, _s);
    _m4.toArray(da, i * 16);
    dc[i * 3] = d.r; dc[i * 3 + 1] = d.g; dc[i * 3 + 2] = d.b;
  }
  debrisMesh.count = nDebris; debrisMesh.instanceMatrix.needsUpdate = true; debrisMesh.instanceColor.needsUpdate = true;

  // 플레이어
  player.root.position.set(P.x, 0, P.z);
  const aimYaw = Math.atan2(P.aimX, P.aimZ);
  player.torso.rotation.y = aimYaw;
  player.torso.position.set(-P.aimX * P.recoil * 0.06, 0.55, -P.aimZ * P.recoil * 0.06);
  if (Math.hypot(P.vx, P.vz) > 0.5) player.base.rotation.y = lerpAngle(player.base.rotation.y, Math.atan2(P.vx, P.vz), 0.25);
  if (P.alive) player.root.visible = !(P.invuln > 0 && P.dashT <= 0 && P.invuln > CFG.player.dashGrace + 0.001 && Math.floor(now * 16) % 2 === 0);
  player.yellow.emissive.setRGB(P.hurtT > 0.3 ? 1.5 : 0, 0, 0);
  for (const f of player.flashes) if (P.flashT <= 0) f.visible = false;
  player.mlight.intensity = P.flashT > 0 ? 18 : 0;

  // 보스
  if (B.active) {
    const bm = bossModel;
    bm.g.position.set(B.x, Math.sin(now * 2) * 0.15, B.z);
    bm.cage.rotation.y = B.spin;
    bm.ring.rotation.y = -B.spin * 1.5;
    bm.ring2.rotation.x = B.spin * 0.8;
    bm.ring2.rotation.y = B.spin * 0.5;
    const tele = B.teleK > 0;
    const tk = tele ? (0.5 + 0.5 * Math.sin(now * 40)) : 0;
    const coreK = (B.phase2 ? 1.5 : 1.1) + tk * 1.2;
    if (B.state === 'tele_summon') bm.coreMat.color.setRGB(1.2 * coreK * 0.5, 0.25 * coreK, 0.3 * coreK * 0.5);
    else bm.coreMat.color.setRGB(1.0 * coreK, (B.phase2 ? 0.18 : 0.33) * coreK, 0.12 * coreK);
    bm.core.scale.setScalar(1 + B.teleK * 0.25 + (B.flash > 0 ? 0.1 : 0));
    bm.shellMat.emissive.setScalar(B.flash > 0 ? 0.55 : 0);
    if (B.flash <= 0) bm.shellMat.emissive.setRGB(tk * 0.5, tk * 0.12, 0);
    bm.light.intensity = 12 + tk * 40;
  }
}

// =====================================================================
// 장식 애니메이션 & 카메라
// =====================================================================
function updateDeco(now) {
  for (const r of decoAnim.redLights) {
    const k = 0.5 + 0.5 * Math.sin(now * 3 + r.phase);
    r.light.intensity = 70 + 150 * k * k;
  }
  for (const b of decoAnim.beacons) {
    const k = 0.5 + 0.5 * Math.sin(now * 3 + b.phase);
    b.mat.color.setRGB(0.5 + 1.2 * k, 0.03 + 0.08 * k, 0.02 + 0.05 * k);
  }
  decoAnim.reactorRings.forEach((r, i) => { r.rotation.z = now * (i ? -0.8 : 0.6); });
  const rk = 1 + 0.15 * Math.sin(now * 2.2);
  decoAnim.reactorCore.color.setRGB(0.12 * 1.4 * rk, 0.5 * 1.4 * rk, 1.4 * rk);
  decoAnim.reactorLight.intensity = 130 * rk;
}

const camShake = { t: 0 };
function updateCamera(rdt, now) {
  if (G.state === 'title') {
    const a = now * 0.08;
    camera.position.set(Math.sin(a) * 26, 16, Math.cos(a) * 26);
    camera.lookAt(0, 0, 0);
    return;
  }
  const lead = CFG.camera.lead;
  const tx = P.x + P.aimX * lead, tz = P.z + P.aimZ * lead;
  const k = 1 - Math.exp(-CFG.camera.follow * rdt);
  camTarget.x += (tx - camTarget.x) * k;
  camTarget.z += (tz - camTarget.z) * k;
  camera.position.set(camTarget.x, CFG.camera.height, camTarget.z + CAM_BACK);
  camera.lookAt(camTarget);
  // 트라우마 기반 흔들림 (제곱 → 작은 값은 아주 약하게)
  G.trauma = Math.max(0, G.trauma - rdt * 1.8);
  const s = G.trauma * G.trauma;
  if (s > 0.0001) {
    camShake.t += rdt * 40;
    const t = camShake.t;
    camera.position.x += (Math.sin(t * 1.1) + Math.sin(t * 2.3) * 0.5) * s * 0.7;
    camera.position.z += (Math.sin(t * 1.7 + 1) + Math.sin(t * 2.9) * 0.5) * s * 0.7;
    camera.rotateZ(Math.sin(t * 1.3 + 2) * s * 0.035);
  }
}

// =====================================================================
// 화면 밖 적 표시 화살표 + 터치 스틱 (2D 오버레이)
// =====================================================================
function drawOverlay(now) {
  const w = innerWidth, h = innerHeight;
  octx.clearRect(0, 0, w, h);
  if (G.state !== 'playing' && G.state !== 'paused' && G.state !== 'upgrade') return;
  const cx = w / 2, cy = h / 2, pad = 34;
  const drawArrow = (x, y, z, color, size, label) => {
    _proj.set(x, y, z).project(camera);
    let px = _proj.x, py = _proj.y;
    if (_proj.z > 1) { px = -px; py = -py; }
    if (Math.abs(px) < 1 && Math.abs(py) < 1 && _proj.z < 1) return;
    const sx = px * cx, sy = -py * cy;
    const k = Math.min((cx - pad) / Math.abs(sx || 1e-6), (cy - pad) / Math.abs(sy || 1e-6));
    const ex = cx + sx * k, ey = cy + sy * k;
    const ang = Math.atan2(sy, sx);
    octx.save();
    octx.translate(ex, ey);
    octx.rotate(ang);
    octx.fillStyle = color;
    octx.shadowColor = color; octx.shadowBlur = 10;
    octx.beginPath();
    octx.moveTo(size, 0); octx.lineTo(-size * 0.7, size * 0.75); octx.lineTo(-size * 0.35, 0); octx.lineTo(-size * 0.7, -size * 0.75);
    octx.closePath(); octx.fill();
    octx.restore();
    if (label) {
      octx.fillStyle = color; octx.font = 'bold 12px sans-serif'; octx.textAlign = 'center';
      octx.fillText(label, ex - Math.cos(ang) * 26, ey - Math.sin(ang) * 26 + 4);
    }
  };
  const css = { charger: '#ff4a5a', mini: '#ff6a7a', sniper: '#b77dff', splitter: '#a6ff4a' };
  for (let i = 0; i < nEnemies; i++) {
    const e = enemies[i];
    const aiming = e.type === 'sniper' && e.state === 'aim';
    drawArrow(e.x, 1, e.z, aiming ? (Math.sin(now * 30) > 0 ? '#ff2020' : '#ffffff') : css[e.type], aiming ? 15 : e.type === 'mini' ? 8 : 11, aiming ? '조준!' : '');
  }
  if (B.active) drawArrow(B.x, 1.5, B.z, '#ff7a1a', 20, '보스');

  if (touch.enabled && G.state === 'playing') {
    const stick = (st, col) => {
      if (!st) return;
      octx.strokeStyle = col; octx.lineWidth = 3; octx.globalAlpha = 0.55;
      octx.beginPath(); octx.arc(st.ox, st.oy, 60, 0, Math.PI * 2); octx.stroke();
      octx.globalAlpha = 0.8; octx.fillStyle = col;
      octx.beginPath(); octx.arc(st.ox + st.dx * 60, st.oy + st.dy * 60, 26, 0, Math.PI * 2); octx.fill();
      octx.globalAlpha = 1;
    };
    stick(touch.move, '#9fb3c8');
    stick(touch.aim, '#3ee6ff');
    if (!touch.move) { octx.fillStyle = 'rgba(160,180,200,0.25)'; octx.font = '13px sans-serif'; octx.textAlign = 'center'; octx.fillText('왼쪽: 이동', w * 0.2, h - 40); }
    if (!touch.aim) { octx.fillStyle = 'rgba(62,230,255,0.3)'; octx.font = '13px sans-serif'; octx.textAlign = 'center'; octx.fillText('오른쪽: 조준 · 사격', w * 0.7, h - 40); }
  }
}

// =====================================================================
// 자동 검증 모드 (?autotest=win | lose) — 헤드리스 브라우저용
// =====================================================================
const AT = { t: 0, phase: 0, restartChecked: false, ang: 0 };
function nearestTarget() {
  let best = null, bd = 1e9;
  for (let i = 0; i < nEnemies; i++) {
    const e = enemies[i];
    if (!e.entered) continue;
    const d = Math.hypot(e.x - P.x, e.z - P.z);
    if (d < bd) { bd = d; best = e; }
  }
  if (B.active && B.state !== 'enter') {
    const d = Math.hypot(B.x - P.x, B.z - P.z);
    if (!best || d < bd + 4) best = B;
  }
  return best;
}
function autoAim() {
  if (AUTOTEST !== 'win') return null;
  const t = nearestTarget();
  return t ? { x: t.x - P.x, z: t.z - P.z } : null;
}
function autoFire() { return AUTOTEST === 'win' && !!nearestTarget(); }
function autoMove() {
  if (AUTOTEST !== 'win') return { x: 0, z: 0 };
  AT.ang += 0.01;
  const tx = Math.cos(AT.ang) * 6, tz = 8 + Math.sin(AT.ang) * 4;
  const dx = tx - P.x, dz = tz - P.z, d = Math.hypot(dx, dz) || 1;
  return d > 1 ? { x: dx / d, z: dz / d } : { x: 0, z: 0 };
}
function autoStep(rdt) {
  AT.t += rdt;
  if (G.state === 'title' && AT.t > 0.5) startGame();
  if (G.state === 'playing') AT.t = 0;
  if (G.state === 'upgrade' && AT.t > 1.5) { AT.t = 0; pickUpgrade(Math.floor(Math.random() * offered.length)); }
  if (G.state === 'result' && G.resultReady && !AT.restartChecked && AT.t > 4) {
    AT.restartChecked = true;
    setPaused(false);
    startGame();
    const ok = P.hp === CFG.player.maxHp && G.wave === 0 && Object.keys(P.ups).length === 0 && P.stats.fireRate === CFG.player.fireRate && P.stats.ways === 1 && G.score === 0 && nEB === 0;
    console.log(`[autotest] RESTART_CHECK ${ok ? 'OK' : 'FAIL'}`);
  }
}

// =====================================================================
// 스트레스 모드 (?stress) — 적 60기 + 적 탄 300발을 유지하며 FPS 확인
// =====================================================================
function stressStep() {
  if (G.state !== 'playing') return;
  P.invuln = 1;
  while (nEnemies < 60) {
    const types = ['charger', 'sniper', 'splitter'];
    const e = spawnEnemy(types[nEnemies % 3], rand(-18, 18), rand(-18, 18));
    if (!e) break;
    e.entered = true;
  }
  while (nEB < 300) {
    const a = Math.random() * Math.PI * 2;
    fireEnemyBullet(rand(-18, 18), rand(-18, 18), Math.cos(a), Math.sin(a), 4, 4);
  }
}
const fpsEl = SHOW_FPS ? (() => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:50%;bottom:8px;transform:translateX(-50%);z-index:20;font:12px monospace;color:#9f9;background:#000a;padding:2px 6px'; document.body.appendChild(d); return d; })() : null;
const fps = { acc: 0, n: 0 };

// =====================================================================
// 메인 루프
// =====================================================================
const timer = new THREE.Timer();
timer.connect(document);
const simSpeed = AUTOTEST ? Number(params.get('speed') || 3) : 1; // 자동 검증은 3배속
let wallNow = 0;
function frame() {
  timer.update();
  renderer.info.reset();
  const rawDt = Math.min(timer.getDelta(), 0.05);
  wallNow += rawDt;
  for (let s = 0; s < simSpeed; s++) step(rawDt);
  syncVisuals(wallNow);
  updateDeco(wallNow);
  updateCamera(rawDt, wallNow);
  composer.render();
  drawOverlay(wallNow);
  if (G.state === 'playing' || G.state === 'paused') updateHud();
  if (fpsEl) {
    fps.acc += rawDt; fps.n++;
    if (fps.acc > 0.5) { fpsEl.textContent = `${Math.round(fps.n / fps.acc)} fps · 적 ${nEnemies} · 적탄 ${nEB} · 내탄 ${nPB} · draw ${renderer.info.render.calls}`; fps.acc = 0; fps.n = 0; }
  }
}
function step(rdt) {
  if (AUTOTEST) autoStep(rdt);
  if (STRESS) stressStep();
  if (bannerTimer > 0) { bannerTimer -= rdt; if (bannerTimer <= 0) hideBanner(); }
  if (G.state !== 'playing') return;
  P.flashT -= rdt;
  let dt = rdt;
  if (G.hitstop > 0) { G.hitstop -= rdt; dt = 0; }
  else if (G.slowT > 0) { dt = rdt * G.slowScale; G.slowT -= dt; }
  if (dt <= 0) return;
  if (G.phase !== 'dying' && G.phase !== 'victory') G.time += dt;
  updatePlayer(dt);
  updateSpawner(dt);
  updateEnemies(dt);
  updateBoss(dt);
  updateBullets(dt);
  updateParticles(dt);
  updateFlow(dt);
}

function showError(msg) {
  const el = $('error');
  el.textContent = `오류: ${msg}`;
  el.classList.remove('hidden');
}
window.addEventListener('error', (e) => showError(e.message));
window.addEventListener('unhandledrejection', (e) => showError(String(e.reason)));

resetPlayer();
if (window.matchMedia && matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches) enableTouchUI();
renderer.setAnimationLoop(frame);
if (AUTOTEST) console.log(`[autotest] boot mode=${AUTOTEST}`);
