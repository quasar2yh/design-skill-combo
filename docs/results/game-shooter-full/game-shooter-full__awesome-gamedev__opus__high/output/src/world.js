// 경기장, 조명, 모델 생성
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const ARENA = 20; // 반경(40×40m)
export const GATE_HALF = 3; // 출입구 폭의 절반

// 엄폐물 화물 상자 (x, z, 가로 절반, 세로 절반, 높이)
export const CRATES = [
  { x: -9, z: -7, hw: 1.5, hd: 1.0, h: 1.6 },
  { x: 8, z: -9.5, hw: 1.1, hd: 1.1, h: 2.2 },
  { x: 11.5, z: 5, hw: 1.0, hd: 1.75, h: 1.6 },
  { x: -11, z: 7, hw: 1.25, hd: 1.25, h: 2.0 },
  { x: 2, z: 12.5, hw: 2.0, hd: 0.8, h: 1.5 },
  { x: -3.5, z: -14, hw: 1.1, hd: 1.1, h: 1.6 },
  { x: 15, z: -14.5, hw: 1.0, hd: 1.0, h: 1.8 },
  { x: -15.5, z: -14.5, hw: 0.9, hd: 1.4, h: 1.5 },
];
export const REACTOR_R = 2.3;

export const GATES = [
  { x: 0, z: -(ARENA + 3), nx: 0, nz: 1 },
  { x: 0, z: ARENA + 3, nx: 0, nz: -1 },
  { x: -(ARENA + 3), z: 0, nx: 1, nz: 0 },
  { x: ARENA + 3, z: 0, nx: -1, nz: 0 },
];

function nonIdx(g) { return g.index ? g.toNonIndexed() : g; }
export function merge(list) {
  const geos = list.map(nonIdx);
  for (const g of geos) { if (g.attributes.uv === undefined) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); }
  return mergeGeometries(geos, false);
}
function at(g, x, y, z) { g.translate(x, y, z); return g; }

export function glowMat(hex, k = 2.5, extra = {}) {
  return new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), ...extra });
}

// ---------- 텍스처 ----------
function deckTexture() {
  const S = 512;
  const c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = '#2b3037'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 6000; i++) {
    const v = 30 + Math.random() * 40 | 0;
    g.fillStyle = `rgba(${v},${v + 3},${v + 8},0.10)`;
    g.fillRect(Math.random() * S, Math.random() * S, 2, 2);
  }
  // 패널 4장(각 2m)
  const P = S / 2;
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const x = i * P, y = j * P;
    const tone = (i + j) % 2 ? '#2f343c' : '#292e35';
    g.fillStyle = tone; g.fillRect(x + 4, y + 4, P - 8, P - 8);
    if ((i + j) % 2 === 0) {
      // 미끄럼 방지 무늬
      g.strokeStyle = 'rgba(255,255,255,0.035)'; g.lineWidth = 3;
      for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) {
        const cx = x + 18 + a * 23, cy = y + 18 + b * 23;
        g.beginPath();
        if ((a + b) % 2) { g.moveTo(cx - 6, cy - 3); g.lineTo(cx + 6, cy + 3); }
        else { g.moveTo(cx - 6, cy + 3); g.lineTo(cx + 6, cy - 3); }
        g.stroke();
      }
    }
    g.strokeStyle = '#15181d'; g.lineWidth = 6; g.strokeRect(x + 3, y + 3, P - 6, P - 6);
    g.strokeStyle = 'rgba(160,175,190,0.10)'; g.lineWidth = 2; g.strokeRect(x + 8, y + 8, P - 16, P - 16);
    g.fillStyle = '#3d444d';
    for (const [bx, by] of [[14, 14], [P - 14, 14], [14, P - 14], [P - 14, P - 14]]) {
      g.beginPath(); g.arc(x + bx, y + by, 4, 0, Math.PI * 2); g.fill();
    }
  }
  // 긁힌 자국
  g.strokeStyle = 'rgba(200,210,220,0.05)'; g.lineWidth = 1;
  for (let i = 0; i < 40; i++) {
    const x = Math.random() * S, y = Math.random() * S, a = Math.random() * Math.PI, l = 10 + Math.random() * 40;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(10, 10);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function crateTexture(label) {
  const S = 256;
  const c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = '#56616f'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.08})`; g.fillRect(Math.random() * S, Math.random() * S, 3, 3); }
  g.strokeStyle = '#353e49'; g.lineWidth = 18; g.strokeRect(9, 9, S - 18, S - 18);
  g.strokeStyle = '#4c5866'; g.lineWidth = 3; g.strokeRect(20, 20, S - 40, S - 40);
  g.strokeStyle = '#2c343e'; g.lineWidth = 10;
  g.beginPath(); g.moveTo(22, 22); g.lineTo(S - 22, S - 22); g.moveTo(S - 22, 22); g.lineTo(22, S - 22); g.stroke();
  g.fillStyle = 'rgba(225,232,240,0.75)'; g.font = 'bold 34px monospace'; g.textAlign = 'center';
  g.fillText(label, S / 2, S / 2 + 12);
  g.fillStyle = '#c8cdd2'; g.fillRect(28, S - 46, 40, 14);
  g.fillStyle = '#20262d'; for (let i = 0; i < 4; i++) g.fillRect(30 + i * 10, S - 44, 5, 10);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function hazardTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 32;
  const g = c.getContext('2d');
  g.fillStyle = '#1b1e22'; g.fillRect(0, 0, 256, 32);
  g.fillStyle = '#8a2a2a';
  for (let i = -2; i < 18; i++) { g.beginPath(); g.moveTo(i * 16, 32); g.lineTo(i * 16 + 8, 32); g.lineTo(i * 16 + 24, 0); g.lineTo(i * 16 + 16, 0); g.fill(); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function radialTexture(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, inner); gr.addColorStop(0.25, inner); gr.addColorStop(1, outer);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------- 경기장 ----------
export function buildWorld(scene) {
  const out = { anim: [], gateLights: [], strips: [], beacons: [] };

  scene.background = new THREE.Color(0x04060a);

  // 조명: 낮은 앰비언트 + 차가운 키 라이트, 중앙 푸른 반응로, 가장자리 붉은 비상등
  scene.add(new THREE.HemisphereLight(0x8a9ab8, 0x0c0f14, 0.8));
  const key = new THREE.DirectionalLight(0xd6e0ff, 1.15);
  key.position.set(9, 26, 12);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  const sc = key.shadow.camera;
  sc.left = -26; sc.right = 26; sc.top = 26; sc.bottom = -26; sc.near = 1; sc.far = 70;
  key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  scene.add(key);

  const reactorLight = new THREE.PointLight(0x2f86ff, 90, 26, 1.6);
  reactorLight.position.set(0, 1.5, 0); // 덮개 아래(코어 안)에 두어 덮개가 하얗게 타지 않게
  scene.add(reactorLight);
  out.reactorLight = reactorLight;

  for (const gt of GATES) {
    const l = new THREE.PointLight(0xff1a24, 70, 20, 1.6);
    l.position.set(gt.x * 0.86, 2.6, gt.z * 0.86);
    scene.add(l);
    out.gateLights.push(l);
  }

  // 갑판
  const deckTex = deckTexture();
  const deck = new THREE.Mesh(new THREE.PlaneGeometry(ARENA * 2, ARENA * 2),
    new THREE.MeshStandardMaterial({ map: deckTex, roughness: 0.62, metalness: 0.35, color: 0xffffff }));
  deck.rotation.x = -Math.PI / 2;
  deck.receiveShadow = true;
  scene.add(deck);

  // 갑판 바깥 구조물(두께감)
  const rim = new THREE.Mesh(new THREE.BoxGeometry(ARENA * 2 + 3, 2.5, ARENA * 2 + 3),
    new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.8, metalness: 0.4 }));
  rim.position.y = -1.27;
  rim.receiveShadow = true;
  scene.add(rim);
  const under = new THREE.Mesh(new THREE.CylinderGeometry(10, 4, 14, 8),
    new THREE.MeshStandardMaterial({ color: 0x14181e, roughness: 0.9, metalness: 0.3 }));
  under.position.y = -9.5; scene.add(under);

  // 바닥 표시: 반응로 주변 경고 링, 출입구에서 중앙으로 향하는 유도선
  const hz = hazardTexture();
  hz.repeat.set(24, 1);
  const ring = new THREE.Mesh(new THREE.RingGeometry(3.0, 3.45, 64, 1),
    new THREE.MeshStandardMaterial({ map: hz, roughness: 0.7, metalness: 0.2, transparent: true, opacity: 0.9 }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.012; ring.receiveShadow = true;
  scene.add(ring);
  const laneMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x2f86ff).multiplyScalar(0.25), transparent: true, opacity: 0.6, depthWrite: false });
  for (const gt of GATES) {
    for (let k = 0; k < 6; k++) {
      const d = ARENA - 2 - k * 2.4;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 1.1), laneMat);
      m.rotation.x = -Math.PI / 2;
      if (gt.nx !== 0) m.rotation.z = Math.PI / 2;
      m.position.set(-gt.nx * d, 0.01, -gt.nz * d);
      scene.add(m);
    }
  }

  // 난간(출입구 4곳은 비어 있음) + 붉은 비상 조명 띠
  const railMat = new THREE.MeshStandardMaterial({ color: 0x3a424c, roughness: 0.55, metalness: 0.6 });
  const stripMat = glowMat(0xff2030, 1.6);
  const segLen = ARENA - GATE_HALF;
  const segs = [];
  for (const side of [-1, 1]) {
    for (const half of [-1, 1]) {
      const c = half * (GATE_HALF + segLen / 2);
      segs.push({ x: c, z: side * (ARENA + 0.35), w: segLen, d: 0.5 });
      segs.push({ x: side * (ARENA + 0.35), z: c, w: 0.5, d: segLen });
    }
  }
  for (const s of segs) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(s.w, 0.9, s.d), railMat);
    m.position.set(s.x, 0.45, s.z); m.castShadow = true; m.receiveShadow = true;
    scene.add(m);
    const st = new THREE.Mesh(new THREE.BoxGeometry(s.w > 1 ? s.w : 0.14, 0.07, s.d > 1 ? s.d : 0.14), stripMat);
    st.position.set(s.x, 0.94, s.z);
    scene.add(st);
  }
  // 모서리 기둥
  const postGeo = new THREE.BoxGeometry(1.2, 2.2, 1.2);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const p = new THREE.Mesh(postGeo, railMat);
    p.position.set(sx * (ARENA + 0.4), 1.1, sz * (ARENA + 0.4)); p.castShadow = true;
    scene.add(p);
  }
  // 출입구: 경고 줄무늬 바닥과 회전 경광등
  const hz2 = hazardTexture(); hz2.repeat.set(3, 1);
  const gateFloorMat = new THREE.MeshStandardMaterial({ map: hz2, roughness: 0.7, metalness: 0.2 });
  const beaconMat = glowMat(0xff2030, 3);
  const beaconGeo = new THREE.CylinderGeometry(0.18, 0.22, 0.32, 10);
  for (const gt of GATES) {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(GATE_HALF * 2, 0.7), gateFloorMat);
    g.rotation.x = -Math.PI / 2;
    if (gt.nx !== 0) g.rotation.z = Math.PI / 2;
    g.position.set(-gt.nx * (ARENA - 0.4), 0.013, -gt.nz * (ARENA - 0.4));
    g.receiveShadow = true;
    scene.add(g);
    for (const s of [-1, 1]) {
      const px = gt.nx !== 0 ? -gt.nx * (ARENA + 0.35) : s * GATE_HALF;
      const pz = gt.nz !== 0 ? -gt.nz * (ARENA + 0.35) : s * GATE_HALF;
      const b = new THREE.Mesh(beaconGeo, beaconMat);
      b.position.set(px, 1.12, pz);
      scene.add(b);
      out.beacons.push(b);
    }
  }

  // 화물 상자
  const labels = ['K7-01', 'K7-02', 'FUEL', 'K7-04', 'CARGO', 'K7-06', 'O2', 'K7-08'];
  CRATES.forEach((c, i) => {
    const tex = crateTexture(labels[i % labels.length]);
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, metalness: 0.3 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(c.hw * 2, c.h, c.hd * 2), mat);
    m.position.set(c.x, c.h / 2, c.z);
    m.castShadow = true; m.receiveShadow = true;
    scene.add(m);
    // 위쪽 모서리 테두리
    const lip = new THREE.Mesh(new THREE.BoxGeometry(c.hw * 2 + 0.08, 0.08, c.hd * 2 + 0.08),
      new THREE.MeshStandardMaterial({ color: 0x5a6674, roughness: 0.5, metalness: 0.6 }));
    lip.position.set(c.x, c.h, c.z);
    scene.add(lip);
  });

  // 반응로
  const reactor = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x4a5360, roughness: 0.45, metalness: 0.7 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x23282f, roughness: 0.6, metalness: 0.6 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(REACTOR_R, REACTOR_R + 0.3, 0.7, 24), metal);
  base.position.y = 0.35; base.castShadow = true; base.receiveShadow = true; reactor.add(base);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.8, 0.5, 20), dark);
  collar.position.y = 0.95; reactor.add(collar);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 2.6, 24, 1, true), glowMat(0x3a9dff, 1.25, { side: THREE.DoubleSide }));
  core.position.y = 2.2; reactor.add(core);
  const coreIn = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 2.7, 12), glowMat(0x9fd8ff, 1.55));
  coreIn.position.y = 2.2; reactor.add(coreIn);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.9, 0.35, 20), metal);
  cap.position.y = 3.6; cap.castShadow = true; reactor.add(cap);
  for (let i = 0; i < 4; i++) {
    const a = i / 4 * Math.PI * 2 + Math.PI / 4;
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.6, 0.22), dark);
    pil.position.set(Math.cos(a) * 1.15, 2.2, Math.sin(a) * 1.15); pil.castShadow = true;
    reactor.add(pil);
  }
  const ringMat = new THREE.MeshStandardMaterial({ color: 0x5b6878, roughness: 0.35, metalness: 0.8, emissive: 0x0a3a80, emissiveIntensity: 0.6 });
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.08, 8, 48), ringMat);
  r1.position.y = 2.0; r1.rotation.x = Math.PI / 2; reactor.add(r1);
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.06, 8, 48), ringMat);
  r2.position.y = 2.8; r2.rotation.x = Math.PI / 2; reactor.add(r2);
  reactor.scale.set(1, 0.62, 1); // 낮게 눌러 뒤쪽 적·보스를 가리지 않게
  scene.add(reactor);
  out.reactor = { group: reactor, core, coreIn, r1, r2 };

  // 우주 배경: 별과 행성
  const N = 1400;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const a = Math.random() * Math.PI * 2, r = 30 + Math.random() * 160;
    pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = -25 - Math.random() * 90; pos[i * 3 + 2] = Math.sin(a) * r - 30;
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0x9fb4d8, size: 0.5, sizeAttenuation: true })));
  const planet = new THREE.Mesh(new THREE.SphereGeometry(70, 48, 32),
    new THREE.MeshStandardMaterial({ color: 0x1b3a66, roughness: 1, metalness: 0, emissive: 0x050c18 }));
  planet.position.set(-70, -120, -150);
  scene.add(planet);

  return out;
}

// ---------- 플레이어 로봇 ----------
export function makePlayer() {
  const root = new THREE.Group();
  const lower = new THREE.Group();
  const upper = new THREE.Group();
  root.add(lower); root.add(upper);
  const white = new THREE.MeshStandardMaterial({ color: 0xd8dfe7, roughness: 0.45, metalness: 0.35 });
  const grey = new THREE.MeshStandardMaterial({ color: 0x59626d, roughness: 0.5, metalness: 0.6 });
  const darkM = new THREE.MeshStandardMaterial({ color: 0x2c3138, roughness: 0.7, metalness: 0.5 });
  const cyan = glowMat(0x3ee6ff, 2.2);
  const add = (grp, geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; grp.add(m); return m; };

  add(lower, new THREE.CylinderGeometry(0.42, 0.5, 0.3, 12), darkM, 0, 0.3, 0);
  add(lower, new THREE.BoxGeometry(0.22, 0.28, 0.95), grey, 0.4, 0.16, 0);
  add(lower, new THREE.BoxGeometry(0.22, 0.28, 0.95), grey, -0.4, 0.16, 0);
  const glow = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.035, 6, 28), cyan);
  glow.rotation.x = Math.PI / 2; glow.position.y = 0.06; lower.add(glow);

  upper.position.y = 0.45;
  add(upper, new THREE.BoxGeometry(0.78, 0.5, 0.55), white, 0, 0.38, 0);
  add(upper, new THREE.BoxGeometry(0.5, 0.26, 0.06), grey, 0, 0.36, 0.29);
  add(upper, new THREE.BoxGeometry(0.42, 0.26, 0.38), white, 0, 0.78, 0.02);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.05), cyan); visor.position.set(0, 0.8, 0.21); upper.add(visor);
  add(upper, new THREE.BoxGeometry(0.5, 0.42, 0.25), darkM, 0, 0.45, -0.36);
  const vent = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.02), cyan); vent.position.set(0, 0.5, -0.49); upper.add(vent);
  const muzzles = [];
  for (const s of [-1, 1]) {
    add(upper, new THREE.BoxGeometry(0.22, 0.26, 0.32), grey, s * 0.5, 0.5, 0);
    add(upper, new THREE.BoxGeometry(0.13, 0.13, 0.62), darkM, s * 0.5, 0.55, 0.36);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.05), cyan); tip.position.set(s * 0.5, 0.55, 0.68); upper.add(tip);
    muzzles.push(new THREE.Vector3(s * 0.5, 0.55, 0.75));
  }
  add(upper, new THREE.CylinderGeometry(0.015, 0.015, 0.4), grey, -0.14, 1.1, -0.1);
  const tipL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), glowMat(0x9effa0, 2)); tipL.position.set(-0.14, 1.32, -0.1); upper.add(tipL);
  return { root, lower, upper, muzzles, antenna: tipL };
}

// ---------- 적 지오메트리 ----------
export function enemyGeos() {
  // 돌진 드론: 납작한 사각뿔
  const cone = new THREE.ConeGeometry(0.46, 1.1, 4, 1); cone.rotateY(Math.PI / 4); cone.rotateX(Math.PI / 2); cone.scale(1, 0.55, 1);
  const fin = at(new THREE.BoxGeometry(1.15, 0.05, 0.32), 0, 0, -0.22);
  const chargerBody = merge([cone, fin]);
  const chargerEye = merge([
    at(new THREE.BoxGeometry(0.3, 0.1, 0.24), 0, 0.17, 0.05),
    at(new THREE.BoxGeometry(0.3, 0.08, 0.06), 0, 0, -0.56),
    at(new THREE.BoxGeometry(0.08, 0.06, 0.2), 0.55, 0.03, -0.22),
    at(new THREE.BoxGeometry(0.08, 0.06, 0.2), -0.55, 0.03, -0.22),
  ]);
  // 저격 드론: 육각 몸통 + 긴 총열
  const sniperBody = merge([
    new THREE.CylinderGeometry(0.3, 0.44, 0.5, 6),
    at(new THREE.ConeGeometry(0.3, 0.3, 6), 0, 0.4, 0),
    at(new THREE.BoxGeometry(0.1, 0.1, 1.15), 0, 0, 0.6),
    at(new THREE.BoxGeometry(0.9, 0.08, 0.18), 0, -0.05, -0.1),
  ]);
  const sniperEye = merge([
    at(new THREE.SphereGeometry(0.1, 8, 6), 0, 0, 1.2),
    at(new THREE.TorusGeometry(0.4, 0.035, 6, 18).rotateX(Math.PI / 2), 0, -0.1, 0),
    at(new THREE.BoxGeometry(0.16, 0.06, 0.06), 0, 0.12, 0.33),
  ]);
  // 분열 드론: 두꺼운 팔면체 + 노란 균열 띠
  const oct = new THREE.OctahedronGeometry(0.72, 0); oct.scale(1, 0.75, 1);
  const splitterBody = merge([oct, at(new THREE.BoxGeometry(0.2, 0.2, 0.2), 0, 0.6, 0)]);
  const splitterEye = merge([
    new THREE.TorusGeometry(0.56, 0.06, 6, 20).rotateX(Math.PI / 2),
    at(new THREE.OctahedronGeometry(0.24, 0), 0, 0, 0.48),
  ]);
  return { chargerBody, chargerEye, sniperBody, sniperEye, splitterBody, splitterEye };
}

// ---------- 보스 "관제 코어" ----------
export function makeBoss() {
  const root = new THREE.Group();
  const mats = [];
  const mk = (hex, r = 0.45, m = 0.7) => { const mt = new THREE.MeshStandardMaterial({ color: hex, roughness: r, metalness: m, emissive: 0x000000, flatShading: true }); mats.push(mt); return mt; };
  const shell = mk(0x5f6874), darkM = mk(0x2a2f36, 0.6), plate = mk(0x7d8794, 0.4);
  const coreG = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25, 1), darkM); coreG.castShadow = true; root.add(coreG);
  const eyeMat = glowMat(0xff5a1a, 2.6);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 14), eyeMat); eye.position.z = 0.95; root.add(eye);
  const shield = new THREE.Group(); root.add(shield);
  for (let i = 0; i < 4; i++) {
    const a = i / 4 * Math.PI * 2 + Math.PI / 4;
    const p = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.3, 0.3), i % 2 ? shell : plate);
    p.position.set(Math.cos(a) * 1.45, 0, Math.sin(a) * 1.45);
    p.lookAt(0, 0, 0); p.castShadow = true;
    shield.add(p);
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.05), glowMat(0xff3a20, 2.2));
    l.position.set(0, 0.3, -0.18); p.add(l);
  }
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.1, 8, 40), shell); ringA.rotation.x = Math.PI / 2; ringA.castShadow = true; root.add(ringA);
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.06, 6, 40), glowMat(0xff6a20, 1.4)); ringB.rotation.x = Math.PI / 2 + 0.3; root.add(ringB);
  const thr = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 0.5, 8), darkM); thr.position.y = -1.3; root.add(thr);
  const thrGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.2, 0.2, 8), glowMat(0xff7a1a, 2)); thrGlow.position.y = -1.6; root.add(thrGlow);
  root.visible = false;
  return { root, mats, eye, eyeMat, shield, ringA, ringB };
}
