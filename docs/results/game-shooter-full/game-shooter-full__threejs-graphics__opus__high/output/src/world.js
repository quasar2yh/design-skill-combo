// 정거장 갑판: 절차적 캔버스 텍스처, 엄폐물, 반응로, 비상등/반응로 2색 조명.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { CONFIG } from './config.js';

const A = CONFIG.arena;

// 엄폐물(축 정렬 상자). hx/hz = 반폭. 시각 모델과 충돌 상자가 정확히 같다.
export const CRATES = [
  { x: -10, z: -8, hx: 1.6, hz: 1.1, h: 1.6, stack: true, tint: 0x46606a },
  { x: 9.5, z: -9.5, hx: 1.1, hz: 1.1, h: 1.6, tint: 0x4d5566 },
  { x: -13, z: 6, hx: 1.1, hz: 1.7, h: 1.6, tint: 0x55604a },
  { x: 12, z: 5.5, hx: 1.7, hz: 1.1, h: 1.6, stack: true, tint: 0x46606a },
  { x: -5, z: 12, hx: 1.1, hz: 1.1, h: 1.6, tint: 0x4d5566 },
  { x: 6, z: 12.5, hx: 1.6, hz: 1.1, h: 1.6, tint: 0x55604a },
  { x: -2, z: -13, hx: 1.7, hz: 1.0, h: 1.6, tint: 0x4d5566 },
];
export const REACTOR = { x: 0, z: 0, r: 2.75 };
// 적 등장 게이트(북·남·서·동), n = 바깥 방향 법선
export const GATES = [
  { nx: 0, nz: -1 }, { nx: 0, nz: 1 }, { nx: -1, nz: 0 }, { nx: 1, nz: 0 },
];

function hash2(x, z, s) {
  const h = Math.sin(x * 127.1 + z * 311.7 + s * 74.7) * 43758.5453;
  return h - Math.floor(h);
}
function vnoise(x, z, s) {
  const ix = Math.floor(x), iz = Math.floor(z);
  const fx = x - ix, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz, s), b = hash2(ix + 1, iz, s), c = hash2(ix, iz + 1, s), d = hash2(ix + 1, iz + 1, s);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}
function fbm(x, z, s) {
  return vnoise(x, z, s) * 0.55 + vnoise(x * 2.1, z * 2.1, s + 1) * 0.3 + vnoise(x * 4.3, z * 4.3, s + 2) * 0.15;
}
function mulberry(a) {
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

function canvasTexture(size, draw, srgb = true, w = size, h = size) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

// 4m × 4m 갑판 타일 (128px/m). 색/거칠기 맵을 같은 시드로 두 번 그려 형상을 일치시킨다.
function drawDeck(g, S0, seed, mode) {
  g.scale(S0 / 512, S0 / 512);
  const S = 512;
  const rnd = mulberry(seed);
  const col = mode === 'color';
  g.fillStyle = col ? '#3a3e44' : '#9a9a9a';
  g.fillRect(0, 0, S, S);
  // 8m 타일 = 2m 패널 4×4 (64px/m). 패널 종류를 시드로 섞어 반복 주기를 8m로 늘린다.
  const P = S / 4;
  for (let py = 0; py < 4; py++) for (let px = 0; px < 4; px++) {
    const x0 = px * P, y0 = py * P;
    const v = (rnd() - 0.5) * 10;
    const kr = rnd();
    const kind = kr < 0.55 ? 0 : kr < 0.8 ? 1 : kr < 0.9 ? 2 : 3;
    const dark = kind === 3 ? -7 : 0;
    if (col) { const l = 58 + v + dark; g.fillStyle = `rgb(${l},${l + 3},${l + 8})`; }
    else { const l = 150 + v * 3 + dark * 4; g.fillStyle = `rgb(${l},${l},${l})`; }
    g.fillRect(x0 + 2, y0 + 2, P - 4, P - 4);
    if (kind === 1) { // 미끄럼 방지 체크판
      g.strokeStyle = col ? 'rgba(120,128,138,0.22)' : 'rgba(80,80,80,0.5)';
      g.lineWidth = 2;
      for (let yy = y0 + 9; yy < y0 + P - 6; yy += 11) for (let xx = x0 + 9; xx < x0 + P - 6; xx += 11) {
        const o = ((yy / 11) | 0) % 2 ? 3 : -3;
        g.beginPath(); g.moveTo(xx - 3, yy + o * 0.5); g.lineTo(xx + 3, yy - o * 0.5); g.stroke();
      }
    } else if (kind === 2) { // 환기 그릴
      g.fillStyle = col ? 'rgba(20,22,26,0.75)' : '#d0d0d0';
      for (let i = 0; i < 5; i++) g.fillRect(x0 + 28, y0 + 34 + i * 13, P - 56, 6);
    }
    // 베벨
    g.fillStyle = col ? 'rgba(255,255,255,0.06)' : 'rgba(40,40,40,0.5)';
    g.fillRect(x0 + 2, y0 + 2, P - 4, 2); g.fillRect(x0 + 2, y0 + 2, 2, P - 4);
    g.fillStyle = col ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.3)';
    g.fillRect(x0 + 2, y0 + P - 4, P - 4, 2); g.fillRect(x0 + P - 4, y0 + 2, 2, P - 4);
    // 볼트
    g.fillStyle = col ? '#26292d' : '#606060';
    for (const [bx, by] of [[9, 9], [P - 9, 9], [9, P - 9], [P - 9, P - 9]]) {
      g.beginPath(); g.arc(x0 + bx, y0 + by, 2.5, 0, Math.PI * 2); g.fill();
    }
  }
  // 이음매
  g.fillStyle = col ? '#16181b' : '#f0f0f0';
  for (let i = 0; i < 4; i++) { g.fillRect(0, i * P - 1, S, 3); g.fillRect(i * P - 1, 0, 3, S); }
  // 긁힘과 얼룩
  for (let i = 0; i < 260; i++) {
    const x = rnd() * S, y = rnd() * S, l = 6 + rnd() * 30, a = rnd() * Math.PI;
    g.strokeStyle = col ? `rgba(160,168,178,${0.04 + rnd() * 0.07})` : `rgba(60,60,60,${0.2 + rnd() * 0.3})`;
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  for (let i = 0; i < 40; i++) {
    const x = rnd() * S, y = rnd() * S, r = 8 + rnd() * 40;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, col ? 'rgba(10,10,12,0.18)' : 'rgba(255,255,255,0.15)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

function crateTexture() {
  return canvasTexture(256, (g, S) => {
    const rnd = mulberry(77);
    g.fillStyle = '#b9bec4'; g.fillRect(0, 0, S, S);
    for (let x = 22; x < S - 16; x += 24) {
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x, 16, 5, S - 32);
      g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(x + 5, 16, 4, S - 32);
    }
    g.strokeStyle = '#6d737a'; g.lineWidth = 14; g.strokeRect(7, 7, S - 14, S - 14);
    g.fillStyle = '#4a4f55';
    for (const [x, y] of [[0, 0], [S - 26, 0], [0, S - 26], [S - 26, S - 26]]) g.fillRect(x, y, 26, 26);
    g.fillStyle = 'rgba(235,238,240,0.85)'; g.fillRect(S * 0.3, S * 0.4, S * 0.4, S * 0.18);
    g.fillStyle = '#2a2d31';
    for (let i = 0; i < 4; i++) g.fillRect(S * 0.33, S * 0.43 + i * 9, S * (0.1 + rnd() * 0.22), 4);
    for (let i = 0; i < 120; i++) {
      g.fillStyle = `rgba(40,30,20,${rnd() * 0.12})`;
      g.fillRect(rnd() * S, rnd() * S, 2 + rnd() * 8, 1 + rnd() * 3);
    }
  });
}

function radialTexture() {
  const t = canvasTexture(128, (g, S) => {
    const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.35, 'rgba(255,255,255,0.45)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
  }, false);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

export function buildWorld(scene, quality, seed = 1) {
  const root = new THREE.Group();
  scene.add(root);
  const emergency = new THREE.Color(CONFIG.colors.emergency);
  const reactorCol = new THREE.Color(CONFIG.colors.reactor);

  // ── 갑판 ──
  const map = canvasTexture(1024, (g, S) => drawDeck(g, S, 3, 'color'));
  const rough = canvasTexture(1024, (g, S) => drawDeck(g, S, 3, 'rough'), false);
  map.repeat.set(5, 5); rough.repeat.set(5, 5);
  const deckGeo = new THREE.PlaneGeometry(A.half * 2, A.half * 2, 80, 80);
  deckGeo.rotateX(-Math.PI / 2);
  const pos = deckGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    let c = 0.8 + (fbm(x * 0.18, z * 0.18, seed) - 0.5) * 0.45;
    c *= 1 - 0.22 * THREE.MathUtils.smoothstep(Math.max(Math.abs(x), Math.abs(z)), 15, 20);
    const lane = Math.min(Math.abs(Math.hypot(x, z) - 9), 3) / 3; // 반응로 둘레 통행로 마모
    c *= 0.94 + 0.06 * lane;
    colors[i * 3] = c; colors[i * 3 + 1] = c; colors[i * 3 + 2] = c * 1.02;
  }
  deckGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const deckMat = new THREE.MeshStandardMaterial({ map, roughnessMap: rough, roughness: 0.95, metalness: 0.5, vertexColors: true });
  const deck = new THREE.Mesh(deckGeo, deckMat);
  deck.receiveShadow = true;
  root.add(deck);

  // 바깥 구조물 (벽 너머)
  const outerMat = new THREE.MeshStandardMaterial({ map: map.clone(), color: 0x4a4f57, roughness: 0.8, metalness: 0.4 });
  outerMat.map.repeat.set(8, 8); outerMat.map.needsUpdate = true;
  const outer = new THREE.Mesh(new THREE.PlaneGeometry(64, 64).rotateX(-Math.PI / 2), outerMat);
  outer.position.y = -0.04; outer.receiveShadow = true;
  root.add(outer);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(64, 3, 64), new THREE.MeshStandardMaterial({ color: 0x15171b, metalness: 0.5, roughness: 0.7 }));
  slab.position.y = -1.56;
  root.add(slab);

  // 경계 위험 표시 띠
  const hazard = canvasTexture(256, (g, W, H) => {
    g.fillStyle = '#17181a'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#6b5a22';
    for (let x = -H; x < W + H; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 16, 0); g.lineTo(x + 16 + H, H); g.lineTo(x + H, H); g.fill(); }
  }, true, 256, 32);
  const hazMat = new THREE.MeshStandardMaterial({ map: hazard, roughness: 0.8, metalness: 0.2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const bandW = 0.55;
  const segLen = A.half - A.gateHalf;
  for (const gt of GATES) {
    for (const s of [-1, 1]) {
      const geo = new THREE.PlaneGeometry(segLen, bandW).rotateX(-Math.PI / 2);
      hazMat.map.repeat.set(segLen / 1.6, 1);
      const m = new THREE.Mesh(geo, hazMat);
      const along = s * (A.gateHalf + segLen / 2);
      const off = A.inner - bandW / 2;
      if (gt.nz !== 0) { m.position.set(along, 0.003, gt.nz * off); }
      else { m.position.set(gt.nx * off, 0.003, along); m.rotation.y = Math.PI / 2; }
      m.receiveShadow = true;
      root.add(m);
    }
  }

  // ── 벽, 게이트, 비상등 ──
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x2a2e34, metalness: 0.6, roughness: 0.45 });
  const stripMat = new THREE.MeshBasicMaterial({ color: emergency.clone().multiplyScalar(CONFIG.hdr.emergencyStrip) });
  const gateLampMat = new THREE.MeshBasicMaterial({ color: emergency.clone().multiplyScalar(3) });
  const gateLamps = [];
  const wallH = 1.1, wallT = 0.6;
  for (const gt of GATES) {
    for (const s of [-1, 1]) {
      const len = A.half + 0.6 - A.gateHalf;
      const along = s * (A.gateHalf + len / 2);
      const off = A.inner + wallT / 2;
      const w = new THREE.Mesh(new THREE.BoxGeometry(len, wallH, wallT), wallMat);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(len - 0.4, 0.06, 0.06), stripMat);
      if (gt.nz !== 0) { w.position.set(along, wallH / 2, gt.nz * off); strip.position.set(along, wallH - 0.12, gt.nz * (A.inner - 0.02)); }
      else { w.position.set(gt.nx * off, wallH / 2, along); w.rotation.y = Math.PI / 2; strip.position.set(gt.nx * (A.inner - 0.02), wallH - 0.12, along); strip.rotation.y = Math.PI / 2; }
      w.castShadow = true; w.receiveShadow = true;
      root.add(w, strip);
    }
    // 게이트 기둥 + 경고등
    const lampSet = [];
    for (const s of [-1, 1]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.4, 0.8), wallMat);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.5), gateLampMat.clone());
      const along = s * (A.gateHalf + 0.35);
      const off = A.inner + 0.3;
      if (gt.nz !== 0) { pillar.position.set(along, 1.2, gt.nz * off); lamp.position.set(along, 2.5, gt.nz * off); }
      else { pillar.position.set(gt.nx * off, 1.2, along); lamp.position.set(gt.nx * off, 2.5, along); }
      pillar.castShadow = true;
      root.add(pillar, lamp);
      lampSet.push(lamp);
    }
    gateLamps.push({ lamps: lampSet, flash: 0 });
    // 게이트 바닥 화살표
    const chev = canvasTexture(128, (g, S) => {
      g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
      g.strokeStyle = '#fff'; g.lineWidth = 12; g.lineJoin = 'miter';
      for (let i = 0; i < 2; i++) { const y = 30 + i * 46; g.beginPath(); g.moveTo(22, y + 26); g.lineTo(64, y); g.lineTo(106, y + 26); g.stroke(); }
    }, false);
    const chevMat = new THREE.MeshBasicMaterial({ map: chev, color: emergency.clone().multiplyScalar(0.55), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const cm = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6).rotateX(-Math.PI / 2), chevMat);
    cm.position.set(gt.nx * (A.inner - 1.6), 0.02, gt.nz * (A.inner - 1.6));
    cm.rotation.y = Math.atan2(gt.nx, gt.nz); // 화살표가 안쪽을 가리키도록
    root.add(cm);
  }

  // 바깥 파이프
  const pipeMat = new THREE.MeshStandardMaterial({ color: 0x3a3f47, metalness: 0.7, roughness: 0.35 });
  for (const gt of GATES) for (const s of [-1, 1]) {
    const len = 17.5;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, len, 10), pipeMat);
    const along = s * (A.gateHalf + 1 + len / 2);
    if (gt.nz !== 0) { p.rotation.z = Math.PI / 2; p.position.set(along, 0.3, gt.nz * 21.3); }
    else { p.rotation.x = Math.PI / 2; p.position.set(gt.nx * 21.3, 0.3, along); }
    root.add(p);
  }

  // ── 조명: 비상등(붉은빛, 모서리) vs 반응로(푸른빛, 중앙) ──
  const hemi = new THREE.HemisphereLight(0x7f8ea8, 0x0c0d10, 0.45);
  root.add(hemi);
  const key = new THREE.DirectionalLight(0xc8d4ff, 0.55);
  key.position.set(-9, 26, 10);
  key.target.position.set(0, 0, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(quality.shadowMap, quality.shadowMap);
  const sc = key.shadow.camera;
  sc.left = -25; sc.right = 25; sc.top = 25; sc.bottom = -25; sc.near = 5; sc.far = 60;
  key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  root.add(key, key.target);

  const beacons = [];
  const beaconMat = new THREE.MeshBasicMaterial({ color: emergency.clone().multiplyScalar(4) });
  const radial = radialTexture();
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const x = sx * 18.6, z = sz * 18.6;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 3.0, 10), wallMat);
    pole.position.set(x, 1.5, z); pole.castShadow = true;
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.36, 12), beaconMat.clone());
    lamp.position.set(x, 3.15, z);
    const light = new THREE.PointLight(emergency, 70, 0, 2);
    light.position.set(x, 3.4, z);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(13, 13).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: radial, color: emergency.clone().multiplyScalar(0.22), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    pool.position.set(x * 0.92, 0.015, z * 0.92);
    root.add(pole, lamp, light, pool);
    beacons.push({ light, lamp, pool, phase: (sx + sz * 2) * 0.9 });
  }

  // ── 반응로 ──
  const reactor = new THREE.Group();
  root.add(reactor);
  const metal = new THREE.MeshStandardMaterial({ color: 0x353a42, metalness: 0.7, roughness: 0.35 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(REACTOR.r - 0.1, REACTOR.r + 0.15, 0.5, 48), metal);
  base.position.y = 0.25; base.castShadow = true; base.receiveShadow = true;
  reactor.add(base);
  const coreMat = new THREE.MeshBasicMaterial({ color: reactorCol.clone().multiplyScalar(CONFIG.hdr.reactorCore) });
  // 낮고 넓게: 55° 시점에서 뒤쪽(북쪽) 전투를 가리지 않도록 전체 높이 ≈ 2.3m
  const innerMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.45, 0.7, 1.0).multiplyScalar(2.0) });
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.5, 32, 1, true), coreMat);
  core.position.y = 1.2;
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 1.6, 16), innerMat);
  inner.position.y = 1.2;
  reactor.add(core, inner);
  const pylonGlow = new THREE.MeshBasicMaterial({ color: reactorCol.clone().multiplyScalar(1.6) });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const p = new THREE.Mesh(new RoundedBoxGeometry(0.38, 1.5, 0.55, 2, 0.06), metal);
    p.position.set(Math.sin(a) * 2.05, 1.2, Math.cos(a) * 2.05); p.rotation.y = a; p.castShadow = true;
    const gl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.0, 0.04), pylonGlow);
    gl.position.set(Math.sin(a) * 2.32, 1.2, Math.cos(a) * 2.32); gl.rotation.y = a;
    reactor.add(p, gl);
  }
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.35, 0.32, 32), metal);
  cap.position.y = 2.1; cap.castShadow = true;
  reactor.add(cap);
  const rings = [];
  const ringMat = new THREE.MeshBasicMaterial({ color: reactorCol.clone().multiplyScalar(1.8) });
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.05, 6, 48), ringMat);
    r.rotation.x = Math.PI / 2; r.position.y = 0.75 + i * 0.45;
    reactor.add(r); rings.push(r);
  }
  const reactorLight = new THREE.PointLight(reactorCol, 150, 0, 2);
  reactorLight.position.set(0, 2.7, 0);
  root.add(reactorLight);
  const reactorPool = new THREE.Mesh(new THREE.PlaneGeometry(18, 18).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: radial, color: reactorCol.clone().multiplyScalar(0.3), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  reactorPool.position.y = 0.012;
  root.add(reactorPool);

  // ── 엄폐물 ──
  const crateMap = crateTexture();
  for (const c of CRATES) {
    const mat = new THREE.MeshStandardMaterial({ map: crateMap, color: c.tint, metalness: 0.45, roughness: 0.55 });
    const m = new THREE.Mesh(new RoundedBoxGeometry(c.hx * 2, c.h, c.hz * 2, 3, 0.08), mat);
    m.position.set(c.x, c.h / 2, c.z);
    m.castShadow = true; m.receiveShadow = true;
    root.add(m);
    if (c.stack) {
      const top = new THREE.Mesh(new RoundedBoxGeometry(c.hx * 1.3, 0.9, c.hz * 1.3, 3, 0.07), mat);
      top.position.set(c.x - c.hx * 0.25, c.h + 0.45, c.z + c.hz * 0.2);
      top.rotation.y = 0.12;
      top.castShadow = true; top.receiveShadow = true;
      root.add(top);
    }
  }

  // ── 별 ──
  const starGeo = new THREE.BufferGeometry();
  const N = quality.stars;
  const sp = new Float32Array(N * 3), scol = new Float32Array(N * 3);
  const rs = mulberry(seed + 9);
  for (let i = 0; i < N; i++) {
    const u = rs() * 2 - 1, th = rs() * Math.PI * 2, r = 320;
    const s = Math.sqrt(1 - u * u);
    sp[i * 3] = Math.cos(th) * s * r; sp[i * 3 + 1] = u * r - 60; sp[i * 3 + 2] = Math.sin(th) * s * r;
    const b = 0.4 + rs() * 0.9, warm = rs();
    scol[i * 3] = b * (0.8 + warm * 0.2); scol[i * 3 + 1] = b * 0.88; scol[i * 3 + 2] = b * (1.0 - warm * 0.15);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(scol, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, depthWrite: false }));
  root.add(stars);

  // ── 디버그: 충돌 상자 ──
  const debugGroup = new THREE.Group();
  debugGroup.visible = false;
  for (const c of CRATES) {
    const b = new THREE.Box3(new THREE.Vector3(c.x - c.hx, 0, c.z - c.hz), new THREE.Vector3(c.x + c.hx, c.h, c.z + c.hz));
    debugGroup.add(new THREE.Box3Helper(b, 0x00ff88));
  }
  root.add(debugGroup);

  let pulse = 1;
  function update(t, dt, tension) {
    // 비상등: 느린 맥동 + 위상 차. tension(보스 2페이즈)일 때 더 빠르고 강하게.
    const rate = 1.6 + tension * 2.2;
    for (const b of beacons) {
      const s = 0.55 + 0.45 * Math.pow(0.5 + 0.5 * Math.sin(t * rate + b.phase), 2);
      b.light.intensity = 40 + 60 * s;
      b.lamp.material.color.copy(emergency).multiplyScalar(1.5 + 3.5 * s);
      b.pool.material.color.copy(emergency).multiplyScalar(0.1 + 0.18 * s);
    }
    pulse = 0.85 + 0.15 * Math.sin(t * 2.3);
    reactorLight.intensity = 140 * pulse;
    coreMat.color.copy(reactorCol).multiplyScalar(CONFIG.hdr.reactorCore * pulse);
    for (let i = 0; i < rings.length; i++) {
      rings[i].position.y = 0.75 + i * 0.45 + Math.sin(t * 1.4 + i * 2.1) * 0.08;
      rings[i].rotation.z = t * (0.5 + i * 0.3);
    }
    inner.rotation.y = t * 2;
    for (const g of gateLamps) {
      g.flash = Math.max(0, g.flash - dt);
      const on = g.flash > 0 ? (Math.sin(t * 30) > 0 ? 6 : 1.2) : 1.2;
      for (const l of g.lamps) l.material.color.copy(emergency).multiplyScalar(on);
    }
  }

  return { root, update, gateLamps, debugGroup, beacons };
}
