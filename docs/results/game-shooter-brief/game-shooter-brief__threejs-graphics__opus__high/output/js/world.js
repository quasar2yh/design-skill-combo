import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { CONFIG } from './config.js';
import { mulberry32 } from './rng.js';

const A = CONFIG.arena;
export const TILE = A.tile;
export const HALF_W = (A.tile * A.cols) / 2; // 32
export const HALF_D = (A.tile * A.rows) / 2; // 24

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
function toTex(canvas, srgb) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// 하나의 그리기 규칙을 같은 시드로 세 번 실행해 색/거칠기/높이 채널이 같은 원인을 공유하게 한다.
// (홈은 어둡고 거칠고 낮다, 볼트는 밝고 높다, 긁힘은 밝고 매끈하다…)
function deckMaps(seed, grating) {
  const S = 512;
  const out = {};
  const PAL = {
    color: { base: '#5b636d', seam: '#121417', bevel: 'rgba(255,255,255,0.09)', shade: 'rgba(0,0,0,0.25)', bolt: '#9aa2ab', boltRing: '#1d2024', grate: '#0d0f12', slat: '#4a5058', grime: '52,42,32', mot: ['255,255,255', '0,0,0'], scratch: 'rgba(225,232,240,0.12)' },
    rough: { base: '#a0a0a0', seam: '#ffffff', bevel: 'rgba(0,0,0,0.15)', shade: 'rgba(0,0,0,0)', bolt: '#606060', boltRing: '#d0d0d0', grate: '#e8e8e8', slat: '#909090', grime: '255,255,255', mot: ['0,0,0', '255,255,255'], scratch: 'rgba(30,30,30,0.35)' },
    height: { base: '#8c8c8c', seam: '#000000', bevel: 'rgba(255,255,255,0.18)', shade: 'rgba(0,0,0,0.12)', bolt: '#ffffff', boltRing: '#6a6a6a', grate: '#101010', slat: '#a8a8a8', grime: '128,128,128', mot: ['128,128,128', '128,128,128'], scratch: 'rgba(70,70,70,0.3)' },
  };
  for (const mode of ['color', 'rough', 'height']) {
    const P = PAL[mode];
    const c = makeCanvas(S, S), g = c.getContext('2d');
    const r = mulberry32(seed);
    g.fillStyle = P.base;
    g.fillRect(0, 0, S, S);
    // 넓은 얼룩
    for (let i = 0; i < 50; i++) {
      const x = r() * S, y = r() * S, rad = 25 + r() * 90, a = 0.03 + r() * 0.06, v = r() > 0.5 ? 0 : 1;
      const grd = g.createRadialGradient(x, y, 0, x, y, rad);
      grd.addColorStop(0, `rgba(${P.mot[v]},${a})`);
      grd.addColorStop(1, `rgba(${P.mot[v]},0)`);
      g.fillStyle = grd;
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    // 미세 반점
    for (let i = 0; i < 5000; i++) {
      const x = r() * S, y = r() * S, v = r();
      g.fillStyle = v > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.05)';
      g.fillRect(x, y, 2, 2);
    }
    const h = S / 2;
    const panels = grating
      ? [[0, 0, h, h, 'plate'], [h, 0, h, h, 'grate'], [0, h, S, h, 'plate']]
      : [[0, 0, h, h, 'plate'], [h, 0, h, h, 'plate'], [0, h, h, h, 'plate'], [h, h, h, h, 'plate']];
    for (const [x, y, w, hh, kind] of panels) {
      if (kind === 'grate') {
        g.fillStyle = P.grate;
        g.fillRect(x + 26, y + 26, w - 52, hh - 52);
        for (let sx = x + 34; sx < x + w - 34; sx += 15) {
          g.fillStyle = P.slat;
          g.fillRect(sx, y + 30, 8, hh - 60);
        }
      }
      // 이음새 홈
      g.strokeStyle = P.seam;
      g.lineWidth = 6;
      g.strokeRect(x + 3, y + 3, w - 6, hh - 6);
      // 경사 하이라이트/그늘
      g.strokeStyle = P.bevel; g.lineWidth = 3;
      g.beginPath(); g.moveTo(x + 8, y + hh - 8); g.lineTo(x + 8, y + 8); g.lineTo(x + w - 8, y + 8); g.stroke();
      g.strokeStyle = P.shade;
      g.beginPath(); g.moveTo(x + w - 8, y + 8); g.lineTo(x + w - 8, y + hh - 8); g.lineTo(x + 8, y + hh - 8); g.stroke();
      // 볼트
      for (const [bx, by] of [[x + 20, y + 20], [x + w - 20, y + 20], [x + 20, y + hh - 20], [x + w - 20, y + hh - 20]]) {
        g.fillStyle = P.boltRing; g.beginPath(); g.arc(bx, by, 7, 0, Math.PI * 2); g.fill();
        g.fillStyle = P.bolt; g.beginPath(); g.arc(bx, by, 4.5, 0, Math.PI * 2); g.fill();
      }
      // 이음새를 따라 쌓인 때
      for (let k = 0; k < 8; k++) {
        const side = Math.floor(r() * 4), t = r();
        const gx = side < 2 ? x + t * w : side === 2 ? x + 6 : x + w - 6;
        const gy = side < 2 ? (side === 0 ? y + 6 : y + hh - 6) : y + t * hh;
        const rad = 14 + r() * 30, a = 0.12 + r() * 0.2;
        const grd = g.createRadialGradient(gx, gy, 0, gx, gy, rad);
        grd.addColorStop(0, `rgba(${P.grime},${a})`);
        grd.addColorStop(1, `rgba(${P.grime},0)`);
        g.fillStyle = grd;
        g.fillRect(gx - rad, gy - rad, rad * 2, rad * 2);
      }
    }
    // 긁힌 자국
    g.strokeStyle = P.scratch;
    for (let i = 0; i < 45; i++) {
      const x = r() * S, y = r() * S, a = r() * Math.PI, l = 15 + r() * 110;
      g.lineWidth = 0.8 + r() * 1.4;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    out[mode] = toTex(c, mode === 'color');
  }
  return out;
}

function hazardTexture() {
  const c = makeCanvas(256, 32), g = c.getContext('2d');
  g.fillStyle = '#d9a11c'; g.fillRect(0, 0, 256, 32);
  g.fillStyle = '#16171a';
  for (let x = -32; x < 288; x += 32) { g.beginPath(); g.moveTo(x, 32); g.lineTo(x + 16, 32); g.lineTo(x + 32, 0); g.lineTo(x + 16, 0); g.fill(); }
  const r = mulberry32(3);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(40,36,30,${0.15 + r() * 0.4})`; g.fillRect(r() * 256, r() * 32, 1 + r() * 5, 1 + r() * 3); }
  return toTex(c, true);
}

function wallTexture() {
  const c = makeCanvas(512, 288), g = c.getContext('2d');
  g.fillStyle = '#353b44'; g.fillRect(0, 0, 512, 288);
  for (let x = 0; x < 512; x += 64) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x, 0, 5, 288); g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(x + 5, 0, 2, 288); }
  g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(0, 70, 512, 6);
  g.fillStyle = '#d9a11c'; g.fillRect(0, 230, 512, 58);
  g.fillStyle = '#16171a';
  for (let x = -60; x < 560; x += 60) { g.beginPath(); g.moveTo(x, 288); g.lineTo(x + 30, 288); g.lineTo(x + 60, 230); g.lineTo(x + 30, 230); g.fill(); }
  const r = mulberry32(11);
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(20,16,12,${r() * 0.25})`; g.fillRect(r() * 512, r() * 288, 2 + r() * 8, 1 + r() * 4); }
  return toTex(c, true);
}

function crateTexture() {
  const c = makeCanvas(256, 256), g = c.getContext('2d');
  g.fillStyle = '#6f5a2e'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#2a2214'; g.lineWidth = 10; g.strokeRect(8, 8, 240, 240);
  g.lineWidth = 8; g.beginPath(); g.moveTo(14, 14); g.lineTo(242, 242); g.moveTo(242, 14); g.lineTo(14, 242); g.stroke();
  g.fillStyle = '#d8d2c0'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.fillText('C-07', 128, 140);
  const r = mulberry32(21);
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.2})`; g.fillRect(r() * 256, r() * 256, 2 + r() * 6, 2 + r() * 6); }
  return toTex(c, true);
}

function planetTexture() {
  const W = 512, H = 256;
  const c = makeCanvas(W, H), g = c.getContext('2d');
  const img = g.createImageData(W, H);
  const R = mulberry32(42);
  const P = new Float32Array(512);
  for (let i = 0; i < 512; i++) P[i] = R();
  const hash = (x, y) => P[((x & 255) + ((y & 255) * 57)) & 511];
  const vnoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c2 = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c2 - a) * v + (a - b - c2 + d) * u * v;
  };
  const fbm = (x, y) => { let s = 0, a = 0.5, f = 1; for (let o = 0; o < 5; o++) { s += a * vnoise(x * f, y * f); f *= 2; a *= 0.5; } return s; };
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const u = (x / W) * 16, v = (y / H) * 8;
      const land = fbm(u + 3.1, v + 1.7);
      const cloud = fbm(u * 1.6 + fbm(u, v) * 3, v * 2.2 + 9);
      let r, gg, b;
      if (land > 0.53) { const t = (land - 0.53) * 4; r = 90 + t * 60; gg = 92 + t * 30; b = 60 + t * 10; }
      else { const t = land / 0.53; r = 10 + t * 18; gg = 34 + t * 40; b = 70 + t * 70; }
      const cl = Math.max(0, (cloud - 0.5) * 3.2);
      r += (235 - r) * Math.min(1, cl); gg += (240 - gg) * Math.min(1, cl); b += (245 - b) * Math.min(1, cl);
      const i = (y * W + x) * 4;
      img.data[i] = r; img.data[i + 1] = gg; img.data[i + 2] = b; img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return toTex(c, true);
}

function floorTextTexture(text, sub) {
  const c = makeCanvas(1024, 160), g = c.getContext('2d');
  g.clearRect(0, 0, 1024, 160);
  g.fillStyle = 'rgba(220,226,232,0.55)';
  g.font = 'bold 84px "Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif';
  g.textAlign = 'center';
  g.fillText(text, 512, 92);
  g.font = 'bold 34px sans-serif';
  g.fillText(sub, 512, 145);
  return toTex(c, true);
}

export function buildWorld(scene) {
  const rng = mulberry32(CONFIG.worldSeed);
  const root = new THREE.Group();
  scene.add(root);
  const T = TILE, COLS = A.cols, ROWS = A.rows;
  const cellX = (c) => -HALF_W + T / 2 + c * T;
  const cellZ = (r) => -HALF_D + T / 2 + r * T;

  // ---------- 조명: 단일 투광등(그림자) + 약한 반구광 + 실용 광원(코어/경광등) ----------
  const hemi = new THREE.HemisphereLight(0x8ea6cc, 0x241c16, 0.4);
  root.add(hemi);
  const sun = new THREE.DirectionalLight(0xe4ecff, 1.55);
  sun.position.set(16, 40, 10);
  sun.target.position.set(0, 0, 0);
  sun.castShadow = true;
  const sc = sun.shadow.camera;
  sc.left = -42; sc.right = 42; sc.top = 34; sc.bottom = -34; sc.near = 5; sc.far = 90;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.04;
  root.add(sun, sun.target);

  // ---------- 갑판 타일 ----------
  const holeCells = [[3, 2], [4, 2], [12, 2], [2, 9], [13, 9], [9, 10]];
  const holeSet = new Set(holeCells.map(([c, r]) => c + ',' + r));
  const isHoleCell = (c, r) => holeSet.has(c + ',' + r);
  const isHole = (x, z) => {
    const c = Math.floor((x + HALF_W) / T), r = Math.floor((z + HALF_D) / T);
    if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return true;
    return isHoleCell(c, r);
  };
  const nearHole = (c, r) => isHoleCell(c - 1, r) || isHoleCell(c + 1, r) || isHoleCell(c, r - 1) || isHoleCell(c, r + 1);

  const tileGeo = new RoundedBoxGeometry(T - 0.07, 0.4, T - 0.07, 2, 0.05);
  const deckMats = [0, 1].map((v) => {
    const mp = deckMaps(101 + v * 7, v === 1);
    return new THREE.MeshStandardMaterial({ map: mp.color, roughnessMap: mp.rough, bumpMap: mp.height, bumpScale: 2.2, metalness: 0.55, roughness: 1.0 });
  });
  const cells = [[], []];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    if (isHoleCell(c, r)) continue;
    cells[rng() < 0.72 ? 0 : 1].push([c, r]);
  }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3(1, 1, 1), col = new THREE.Color();
  cells.forEach((list, vi) => {
    const im = new THREE.InstancedMesh(tileGeo, deckMats[vi], list.length);
    list.forEach(([c, r], i) => {
      const damaged = !nearHole(c, r) && rng() < 0.07 && !(c >= 6 && c <= 9 && r >= 4 && r <= 7);
      e.set(damaged ? (rng() - 0.5) * 0.07 : 0, Math.floor(rng() * 4) * (Math.PI / 2), damaged ? (rng() - 0.5) * 0.07 : 0);
      q.setFromEuler(e);
      m4.compose(v3.set(cellX(c), -0.2 + (damaged ? 0.05 : 0), cellZ(r)), q, s3);
      im.setMatrixAt(i, m4);
      const k = 0.82 + rng() * 0.25;
      col.setRGB(k * (0.97 + rng() * 0.05), k, k * (0.98 + rng() * 0.06));
      im.setColorAt(i, col);
    });
    im.receiveShadow = true;
    root.add(im);
  });

  // 데칼 공용 재질
  const hazTex = hazardTexture();
  const decalMat = (map, extra = {}) => new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.7, metalness: 0.2, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, depthWrite: false, ...extra });
  const hazMat = decalMat(hazTex);

  // ---------- 구멍: 아래 보강재, 꺾인 파편, 늘어진 케이블, 경고 테두리 ----------
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x2b3036, metalness: 0.8, roughness: 0.5 });
  const plateMat = deckMats[0];
  const cableMat = new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.8 });
  const sparkEmitters = [];
  for (const [c, r] of holeCells) {
    const x = cellX(c), z = cellZ(r);
    const beamA = new THREE.Mesh(new THREE.BoxGeometry(T + 0.4, 0.5, 0.35), darkMetal);
    beamA.position.set(x, -1.1, z + (rng() - 0.5) * 1.5);
    const beamB = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.5, T + 0.4), darkMetal);
    beamB.position.set(x + (rng() - 0.5) * 1.5, -1.7, z);
    root.add(beamA, beamB);
    const edges = [[0, -1], [0, 1], [-1, 0], [1, 0]];
    for (const [dc, dr] of edges) {
      if (isHoleCell(c + dc, r + dr)) continue;
      const ex = x + dc * T * 0.5, ez = z + dr * T * 0.5;
      // 경고 테두리 (이웃 타일 위)
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(T - 0.1, 0.42), hazMat);
      strip.rotation.x = -Math.PI / 2;
      if (dc !== 0) strip.rotation.z = Math.PI / 2;
      strip.position.set(ex + dc * 0.3, 0.003, ez + dr * 0.3);
      root.add(strip);
      // 안쪽으로 꺾여 들어간 파편 판
      if (rng() < 0.75) {
        const w = 1.0 + rng() * 1.6, len = 0.8 + rng() * 0.9;
        const frag = new THREE.Mesh(new THREE.BoxGeometry(dc ? len : w, 0.1, dc ? w : len), plateMat);
        const along = (rng() - 0.5) * (T - w - 0.2);
        frag.position.set(ex - dc * len * 0.42 + (dc ? 0 : along), -0.32, ez - dr * len * 0.42 + (dr ? 0 : along));
        const ang = 0.5 + rng() * 0.5;
        if (dc) frag.rotation.z = dc * ang; else frag.rotation.x = -dr * ang;
        frag.castShadow = true;
        root.add(frag);
      }
    }
    // 늘어진 케이블 2개
    for (let k = 0; k < 2; k++) {
      const sx = x + (rng() - 0.5) * 2.8, sz = z - T * 0.5 + 0.1;
      const endY = -2.4 - rng() * 2.5;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx, -0.05, sz),
        new THREE.Vector3(sx + (rng() - 0.5) * 0.8, -0.9, sz + 0.7 + rng() * 0.6),
        new THREE.Vector3(sx + (rng() - 0.5) * 1.2, endY, sz + 1.3 + rng() * 1.2),
      ]);
      const cab = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.06, 6), cableMat);
      root.add(cab);
      if (k === 0) { const p = curve.getPoint(1); sparkEmitters.push({ x: p.x, y: p.y, z: p.z, dir: [0, -0.3, 1], next: rng() * 3, kind: 'cable' }); }
    }
  }

  // ---------- 외벽과 파손 구간(드론 침입로) ----------
  const H = A.wallHeight;
  const wallTex = wallTexture();
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, metalness: 0.55, roughness: 0.6 });
  const stripMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const breachDefs = { n: [4, 11], s: [3, 12], w: [6], e: [5] };
  const wallSlots = [];
  for (let i = 0; i < COLS; i++) { wallSlots.push({ side: 'n', i, x: cellX(i), z: -HALF_D - 0.4, rot: 0, nx: 0, nz: 1 }); wallSlots.push({ side: 's', i, x: cellX(i), z: HALF_D + 0.4, rot: Math.PI, nx: 0, nz: -1 }); }
  for (let i = 0; i < ROWS; i++) { wallSlots.push({ side: 'w', i, x: -HALF_W - 0.4, z: cellZ(i), rot: Math.PI / 2, nx: 1, nz: 0 }); wallSlots.push({ side: 'e', i, x: HALF_W + 0.4, z: cellZ(i), rot: -Math.PI / 2, nx: -1, nz: 0 }); }
  const solid = wallSlots.filter((w) => !breachDefs[w.side].includes(w.i));
  const breaches = wallSlots.filter((w) => breachDefs[w.side].includes(w.i));
  const wallIM = new THREE.InstancedMesh(new THREE.BoxGeometry(T, H, 0.8), wallMat, solid.length);
  const stripIM = new THREE.InstancedMesh(new THREE.BoxGeometry(3.3, 0.1, 0.05), stripMat, solid.length);
  const stripBase = [];
  solid.forEach((w, i) => {
    q.setFromEuler(e.set(0, w.rot, 0));
    m4.compose(v3.set(w.x, H / 2, w.z), q, s3);
    wallIM.setMatrixAt(i, m4);
    m4.compose(v3.set(w.x + w.nx * 0.43, H - 0.35, w.z + w.nz * 0.43), q, s3);
    stripIM.setMatrixAt(i, m4);
    const broken = rng() < 0.18;
    stripBase.push({ broken, phase: rng() * 100 });
    stripIM.setColorAt(i, col.setRGB(1.6, 2.2, 2.6));
  });
  wallIM.castShadow = true; wallIM.receiveShadow = true;
  root.add(wallIM, stripIM);
  // 모서리 기둥
  const cornerGeo = new THREE.BoxGeometry(1.8, H + 0.6, 1.8);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const cp = new THREE.Mesh(cornerGeo, wallMat);
    cp.position.set(sx * (HALF_W + 0.4), (H + 0.6) / 2, sz * (HALF_D + 0.4));
    cp.castShadow = true;
    root.add(cp);
  }
  // 파손 구간: 찢긴 벽 조각, 바닥 잔해, 경광등
  const beaconMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 0.3, 0.15) });
  const beacons = [];
  const breachPoints = [];
  for (const b of breaches) {
    const tx = -b.nz, tz = b.nx; // 벽을 따라가는 방향
    for (const sgn of [-1, 1]) {
      const hgt = 0.7 + rng() * 1.1;
      const stub = new THREE.Mesh(new THREE.BoxGeometry(0.9 + rng() * 0.5, hgt, 0.8), wallMat);
      stub.position.set(b.x + tx * sgn * 1.55, hgt / 2, b.z + tz * sgn * 1.55);
      stub.rotation.set((rng() - 0.5) * 0.25, b.rot + (rng() - 0.5) * 0.3, (rng() - 0.5) * 0.25);
      stub.castShadow = true;
      root.add(stub);
    }
    for (let k = 0; k < 4; k++) {
      const s = 0.25 + rng() * 0.45;
      const rub = new THREE.Mesh(new THREE.BoxGeometry(s * 1.6, s * 0.5, s), wallMat);
      rub.position.set(b.x + tx * (rng() - 0.5) * 3 + b.nx * (0.5 + rng() * 2), s * 0.2, b.z + tz * (rng() - 0.5) * 3 + b.nz * (0.5 + rng() * 2));
      rub.rotation.set(rng(), rng() * 6, rng() * 0.5);
      rub.castShadow = true;
      root.add(rub);
    }
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), beaconMat.clone());
    beacon.position.set(b.x + tx * 2.2, H + 0.25, b.z + tz * 2.2);
    root.add(beacon);
    beacons.push({ mesh: beacon, phase: rng() * 6 });
    // 바닥에 침입로 경고 띠
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(T - 0.3, 0.42), hazMat);
    strip.rotation.x = -Math.PI / 2;
    strip.rotation.z = b.rot;
    strip.position.set(b.x + b.nx * 1.1, 0.003, b.z + b.nz * 1.1);
    root.add(strip);
    sparkEmitters.push({ x: b.x + tx * 1.5, y: 1.4, z: b.z + tz * 1.5, dir: [b.nx, 0.4, b.nz], next: rng() * 3, kind: 'breach' });
    breachPoints.push({ kind: 'breach', outer: { x: b.x - b.nx * 9, z: b.z - b.nz * 9 }, inner: { x: b.x + b.nx * 3.5, z: b.z + b.nz * 3.5 }, x: b.x, z: b.z });
  }

  // 경광등 2개는 실제 조명으로 (나머지는 방출 재질만)
  const redLights = [];
  for (const i of [0, 3]) {
    const L = new THREE.PointLight(0xff2a14, 0, 16, 2);
    L.position.copy(beacons[i].mesh.position).add(new THREE.Vector3(0, -0.6, 0));
    root.add(L);
    redLights.push({ L, phase: beacons[i].phase });
  }

  // ---------- 정거장 외곽 구조물 (가장자리 너머) ----------
  const trussMat = new THREE.MeshStandardMaterial({ color: 0x4b525b, metalness: 0.8, roughness: 0.45 });
  const trussGeo = new THREE.BoxGeometry(0.4, 0.4, 1);
  const trusses = [];
  for (let x = -28; x <= 28; x += 8) for (const sz of [-1, 1]) trusses.push([x, sz * (HALF_D + 7), 0, 12, -1.2]);
  for (let z = -16; z <= 16; z += 8) for (const sx of [-1, 1]) trusses.push([sx * (HALF_W + 7), z, Math.PI / 2, 12, -1.2]);
  for (const sz of [-1, 1]) trusses.push([0, sz * (HALF_D + 12), Math.PI / 2, 2 * HALF_W + 24, -1.2]);
  for (const sx of [-1, 1]) trusses.push([sx * (HALF_W + 12), 0, 0, 2 * HALF_D + 24, -1.2]);
  const trussIM = new THREE.InstancedMesh(trussGeo, trussMat, trusses.length);
  trusses.forEach(([x, z, ry, len, y], i) => {
    q.setFromEuler(e.set(0, ry, 0));
    m4.compose(v3.set(x, y, z), q, s3.set(1, 1, len));
    trussIM.setMatrixAt(i, m4);
  });
  s3.set(1, 1, 1);
  trussIM.castShadow = true;
  root.add(trussIM);
  // 데크 테두리 슬래브 (벽 아래)
  for (const [x, z, w, d] of [[0, -HALF_D - 0.4, 2 * HALF_W + 3, 2.4], [0, HALF_D + 0.4, 2 * HALF_W + 3, 2.4], [-HALF_W - 0.4, 0, 2.4, 2 * HALF_D], [HALF_W + 0.4, 0, 2.4, 2 * HALF_D]]) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 1.4, d), trussMat);
    slab.position.set(x, -0.75, z);
    root.add(slab);
  }
  // 태양광 패널
  const panelC = makeCanvas(256, 256), pg = panelC.getContext('2d');
  pg.fillStyle = '#0b1a33'; pg.fillRect(0, 0, 256, 256);
  pg.strokeStyle = '#7c8fa8'; pg.lineWidth = 2;
  for (let i = 0; i <= 256; i += 32) { pg.beginPath(); pg.moveTo(i, 0); pg.lineTo(i, 256); pg.moveTo(0, i); pg.lineTo(256, i); pg.stroke(); }
  const panelTex = toTex(panelC, true);
  panelTex.repeat.set(4, 8);
  const panelMat = new THREE.MeshStandardMaterial({ map: panelTex, metalness: 0.6, roughness: 0.25 });
  for (const sx of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(16, 0.2, 40), panelMat);
    p.position.set(sx * (HALF_W + 22), -3, 0);
    p.rotation.z = sx * 0.12;
    root.add(p);
  }

  // ---------- 구조 기둥 (총알/드론/플레이어 모두 차단) ----------
  const circles = [];
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x5a636d, metalness: 0.7, roughness: 0.4 });
  const bandMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(4.0, 2.2, 0.6) });
  const pillarPos = [[-12, -8], [12, -8], [-12, 8], [12, 8]];
  pillarPos.forEach(([x, z], i) => {
    const g = new THREE.Group();
    const broken = i === 1;
    const hgt = broken ? 2.5 : 3.4;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.4, 0.3, 24), pillarMat);
    base.position.y = 0.15;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, hgt, 24), pillarMat);
    shaft.position.y = hgt / 2;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.14, 24, 1, true), bandMat);
    band.position.y = 1.7;
    g.add(base, shaft, band);
    if (!broken) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.0, 0.35, 24), pillarMat);
      cap.position.y = hgt + 0.17;
      g.add(cap);
    } else {
      const shard = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.9, 0.5, 7), pillarMat);
      shard.position.set(0.2, hgt + 0.1, 0);
      shard.rotation.z = 0.5;
      g.add(shard);
      sparkEmitters.push({ x: x, y: hgt + 0.3, z: z, dir: [0.3, 1, 0.2], next: 1, kind: 'pillar' });
    }
    g.traverse((o) => { if (o.isMesh && o.material !== bandMat) { o.castShadow = true; o.receiveShadow = true; } });
    g.position.set(x, 0, z);
    root.add(g);
    circles.push({ x, z, r: 1.05, bullets: true, drones: true });
  });

  // ---------- 화물 상자 (플레이어만 막음, 드론과 총알은 위로 지나감) ----------
  const crateMat = new THREE.MeshStandardMaterial({ map: crateTexture(), metalness: 0.3, roughness: 0.7 });
  const crateGeo = new RoundedBoxGeometry(1.6, 1.0, 1.6, 2, 0.06);
  for (const [x, z] of [[-22, -6], [-20.2, -6.6], [21, 4], [22.7, 3.3], [6, -15], [-7, 13], [-26, 10], [26, -12], [-4, -17]]) {
    const cr = new THREE.Mesh(crateGeo, crateMat);
    cr.position.set(x, 0.5, z);
    cr.rotation.y = rng() * Math.PI;
    cr.castShadow = true; cr.receiveShadow = true;
    root.add(cr);
    circles.push({ x, z, r: 1.05, bullets: false, drones: false });
  }

  // ---------- 바닥 표기 ----------
  const label = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.4), decalMat(floorTextTexture('반응로 구역', 'DECK C · SECTOR 07')));
  label.rotation.x = -Math.PI / 2;
  label.position.set(0, 0.004, 6.2);
  root.add(label);
  // 코어 주변 경고 링 (방사형 줄무늬)
  const ringC = makeCanvas(512, 512), rg = ringC.getContext('2d');
  for (let i = 0; i < 48; i++) {
    rg.fillStyle = i % 2 ? '#16171a' : '#d9a11c';
    rg.beginPath(); rg.moveTo(256, 256); rg.arc(256, 256, 256, (i / 48) * Math.PI * 2, ((i + 1) / 48) * Math.PI * 2); rg.fill();
  }
  const ring = new THREE.Mesh(new THREE.RingGeometry(3.9, 4.5, 96), decalMat(toTex(ringC, true)));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.004;
  root.add(ring);

  // ---------- 반응로 코어 ----------
  const core = new THREE.Group();
  const cbase = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.4, 0.6, 40), pillarMat);
  cbase.position.y = 0.3;
  cbase.castShadow = true; cbase.receiveShadow = true;
  const cbase2 = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.5, 0.5, 40), darkMetal);
  cbase2.position.y = 0.85;
  cbase2.castShadow = true;
  const coreColor = new THREE.Color(0.45, 2.3, 3.3);
  const columnMat = new THREE.MeshBasicMaterial({ color: coreColor.clone() });
  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 3.4, 32), columnMat);
  column.position.y = 2.6;
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x9fdcff, transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.1, depthWrite: false });
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 3.6, 40, 1, true), glassMat);
  glass.position.y = 2.7;
  // 위가 뚫린 고리형 상단 프레임: 탑다운 시점에서도 발광 기둥의 윗면이 보이게 한다.
  const cap = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.22, 10, 40), pillarMat);
  cap.rotation.x = Math.PI / 2;
  cap.position.y = 4.55;
  cap.castShadow = true;
  core.add(cbase, cbase2, column, glass, cap);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.6, 0.16), darkMetal);
    bar.position.set(Math.cos(a) * 1.45, 2.75, Math.sin(a) * 1.45);
    bar.castShadow = true;
    core.add(bar);
  }
  const ringMat = new THREE.MeshBasicMaterial({ color: coreColor.clone().multiplyScalar(0.8) });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.07, 8, 64), ringMat);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.05, 8, 64), ringMat);
  ring1.position.y = 2.8; ring2.position.y = 2.2;
  core.add(ring1, ring2);
  const floorGlow = new THREE.Mesh(new THREE.RingGeometry(3.45, 3.75, 96), new THREE.MeshBasicMaterial({ color: coreColor.clone().multiplyScalar(0.5), side: THREE.DoubleSide }));
  floorGlow.rotation.x = -Math.PI / 2;
  floorGlow.position.y = 0.006;
  core.add(floorGlow);
  const coreLight = new THREE.PointLight(0x55ccff, 60, 22, 2);
  coreLight.position.y = 3.2;
  core.add(coreLight);
  root.add(core);
  const coreState = { hpFrac: 1, alive: true };
  const cTmp = new THREE.Color();
  const cDanger = new THREE.Color(5, 0.5, 0.25);

  // ---------- 우주 배경: 별, 행성, 대기 ----------
  const starGeo = new THREE.BufferGeometry();
  const N = 3500, pos = new Float32Array(N * 3), scol = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const u = rng() * 2 - 1, th = rng() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    pos.set([Math.cos(th) * s * 700, u * 700, Math.sin(th) * s * 700], i * 3);
    const b = 0.35 + rng() * 0.65, warm = rng();
    scol.set([b * (0.85 + warm * 0.15), b * 0.9, b * (1.0 - warm * 0.2)], i * 3);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(scol, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, depthWrite: false }));
  root.add(stars);
  const planet = new THREE.Mesh(new THREE.SphereGeometry(170, 64, 32), new THREE.MeshStandardMaterial({ map: planetTexture(), roughness: 0.9, metalness: 0 }));
  planet.position.set(70, -290, -30);
  root.add(planet);
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(178, 64, 32), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float f = 1.0 - abs(dot(vN, vV)); float a = pow(f, 4.0); gl_FragColor = vec4(vec3(0.25,0.55,1.2)*a*1.3, 1.0); }',
  }));
  atmo.position.copy(planet.position);
  root.add(atmo);

  // ---------- 디버그: 충돌체/스폰 지점 오버레이 ----------
  const debugGroup = new THREE.Group();
  debugGroup.visible = false;
  const lineMat = new THREE.LineBasicMaterial({ color: 0x00ff88 });
  const circleLine = (x, z, r, mat = lineMat) => {
    const pts = [];
    for (let i = 0; i <= 32; i++) { const a = (i / 32) * Math.PI * 2; pts.push(new THREE.Vector3(x + Math.cos(a) * r, 1.3, z + Math.sin(a) * r)); }
    return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat);
  };
  for (const c of circles) debugGroup.add(circleLine(c.x, c.z, c.r));
  debugGroup.add(circleLine(0, 0, CONFIG.core.radius, new THREE.LineBasicMaterial({ color: 0x00ccff })));
  const spawnMat = new THREE.LineBasicMaterial({ color: 0xff3355 });
  for (const b of breachPoints) { debugGroup.add(circleLine(b.inner.x, b.inner.z, 0.8, spawnMat)); debugGroup.add(circleLine(b.outer.x, b.outer.z, 0.5, spawnMat)); }
  const holePoints = holeCells.map(([c, r]) => ({ kind: 'hole', x: cellX(c), z: cellZ(r) }));
  for (const h of holePoints) debugGroup.add(circleLine(h.x, h.z, 1.6, spawnMat));
  root.add(debugGroup);

  const holeBoxes = holeCells.map(([c, r]) => ({ minX: cellX(c) - T / 2 + 0.15, maxX: cellX(c) + T / 2 - 0.15, minZ: cellZ(r) - T / 2 + 0.15, maxZ: cellZ(r) + T / 2 - 0.15 }));

  return {
    root, sun, isHole, circles, holeBoxes, debugGroup,
    spawnPoints: [...breachPoints, ...holePoints],
    breachPoints, holePoints,
    core: {
      group: core,
      setHealth(f) { coreState.hpFrac = f; },
      setAlive(a) { coreState.alive = a; },
    },
    setShadowSize(n) {
      sun.shadow.mapSize.set(n, n);
      if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    },
    update(t, dt, fx, rand) {
      // 코어: 체력이 떨어질수록 청록 → 적색, 불안정하게 깜빡임
      const f = coreState.alive ? coreState.hpFrac : 0;
      const danger = 1 - f;
      const flick = coreState.alive ? (danger > 0.6 ? 0.75 + 0.25 * Math.sin(t * 23) * Math.sin(t * 7.1) : 1) : 0.03;
      cTmp.copy(coreColor).lerp(cDanger, danger * danger).multiplyScalar(flick * (0.9 + 0.1 * Math.sin(t * 3)));
      columnMat.color.copy(cTmp);
      ringMat.color.copy(cTmp).multiplyScalar(0.8);
      floorGlow.material.color.copy(cTmp).multiplyScalar(0.45);
      coreLight.color.setRGB(cTmp.r, cTmp.g, cTmp.b).multiplyScalar(1 / Math.max(cTmp.r, cTmp.g, cTmp.b, 0.001));
      coreLight.intensity = 60 * flick;
      ring1.rotation.x = Math.PI / 2 + Math.sin(t * 0.7) * 0.35; ring1.rotation.z = t * 0.9;
      ring2.rotation.x = Math.PI / 2 + Math.cos(t * 0.6) * 0.3; ring2.rotation.y = -t * 0.7;
      // 경광등
      for (const b of beacons) { const k = Math.max(0, Math.sin(t * 4 + b.phase)); b.mesh.material.color.setRGB(0.3 + 5 * k, 0.15 + 0.3 * k, 0.1); }
      for (const r of redLights) r.L.intensity = 30 * Math.max(0, Math.sin(t * 4 + r.phase)) ** 2;
      // 고장 난 조명띠 깜빡임
      for (let i = 0; i < stripBase.length; i++) {
        const s = stripBase[i];
        if (!s.broken) continue;
        const on = Math.sin(t * 13 + s.phase) * Math.sin(t * 3.7 + s.phase * 2) > 0.1 ? 1 : 0.05;
        stripIM.setColorAt(i, col.setRGB(1.6 * on, 2.2 * on, 2.6 * on));
      }
      stripIM.instanceColor.needsUpdate = true;
      planet.rotation.y = t * 0.004;
      // 끊어진 배선에서 튀는 불꽃
      if (fx) for (const em of sparkEmitters) {
        if (t >= em.next) {
          em.next = t + 0.5 + rand() * 2.8;
          fx.sparks.burst(em.x, em.y, em.z, 10 + Math.floor(rand() * 14), { dir: em.dir, spread: 0.9, speed: [2, 7], life: [0.3, 0.9], size: [0.03, 0.06], color: [4, 2.2, 0.7], drag: 1.5 });
        }
      }
    },
  };
}
