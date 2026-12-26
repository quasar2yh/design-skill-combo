// 골목 구성: 건물 매스, 처마·실외기·배관·비상계단, 가게 전면, 간판, 전선, 소품, 원경
import * as THREE from 'three';
import { Kit, Catenary, hash1 } from './util.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeSignTexture, makeHologramTexture, makeShutterTexture, makeGrilleTexture, makeVendingTexture, makeInteriorTexture } from './signs.js';
import { createBeamMaterial } from './materials.js';

export const ALLEY_HALF = 3.2;
const G0 = 3.8; // 1층 상가 높이 (파사드 셰이더와 동일)

export const SIGN_SPECS = [
  { text: '오락실', side: 1, z: -2.2, y: 8.2, w: 1.0, h: 3.0, color: '#ffcf2a', style: 'neon', light: 0.7 },
  { text: '라멘', side: -1, z: -3.6, y: 3.7, w: 0.75, h: 1.9, color: '#ff2d8f', style: 'neon', light: 1.0 },
  { text: '호텔 월광', side: 1, z: -6.8, y: 5.4, w: 0.95, h: 3.8, color: '#22e6ff', style: 'neon', light: 1.0 },
  { text: '전당포', side: -1, z: -10.4, y: 6.2, w: 0.85, h: 2.6, color: '#ffae2a', style: 'box', light: 0.8 },
  { text: '노래방', side: 1, z: -13.2, y: 3.5, w: 0.75, h: 2.2, color: '#ff4fd8', style: 'neon', light: 0.9, flicker: 'buzz' },
  { text: '24시 약국', side: -1, z: -16.8, y: 3.7, w: 0.85, h: 3.0, color: '#36ffb0', style: 'neon', light: 0.9, flicker: 'broken' },
  { text: '사이버 침술', side: 1, z: -21.5, y: 6.6, w: 0.9, h: 4.4, color: '#9a5bff', style: 'neon', light: 1.0 },
  { text: '만물상', side: -1, z: -25.0, y: 4.3, w: 0.8, h: 2.4, color: '#ff3a3a', style: 'box', light: 0.8 },
  { text: '제7구역', side: 1, z: -27.0, y: 16.5, w: 1.4, h: 5.6, color: '#ff2244', style: 'neon', light: 1.2 },
  { text: '전자', side: -1, z: -29.0, y: 6.4, w: 1.1, h: 3.0, color: '#22ffcc', style: 'box', light: 0 },
  { text: '기억 거래소', side: 1, z: -31.5, y: 4.8, w: 1.0, h: 4.2, color: '#25d8ff', style: 'neon', light: 1.0 },
  { text: '모텔', side: -1, z: -35, y: 7.6, w: 1.1, h: 2.6, color: '#ff2d8f', style: 'neon', light: 1.0, flicker: 'buzz' },
  { text: '수리점', side: 1, z: -40.5, y: 3.7, w: 0.75, h: 2.2, color: '#2ad0ff', style: 'box', light: 0 },
  { text: '국수', side: -1, z: -45, y: 3.5, w: 0.8, h: 1.9, color: '#ffb030', style: 'neon', light: 0 },
  { text: '여관', side: 1, z: -50, y: 6.0, w: 0.9, h: 2.4, color: '#ff4fae', style: 'neon', light: 0 },
  { text: '술집', side: -1, z: -53, y: 9.0, w: 0.9, h: 2.2, color: '#7a6bff', style: 'neon', light: 0 },
];
const FLAT_SIGNS = [
  { text: '만두', side: -1, z: -7.2, color: '#ffb347', len: 1.8 },
  { text: '세탁소', side: 1, z: -17.6, color: '#7fdcff', len: 2.2 },
  { text: '편의점', side: -1, z: -28.6, color: '#3dff9a', len: 2.4 },
  { text: '인력소개', side: 1, z: -36.4, color: '#ff6a8a', len: 2.6 },
  { text: '심야약방', side: -1, z: -48.5, color: '#9ad0ff', len: 2.4 },
];
const BANNER = { text: '심야식당', z: -19.6, y: 7.4, w: 3.3, h: 0.9, color: '#ff8a2a' };

export function allSignText() {
  return SIGN_SPECS.map((s) => s.text).join('') + FLAT_SIGNS.map((s) => s.text).join('') + BANNER.text +
    '몽환제약잃어버린꿈다시팝니다음료품절제7구역새벽3시14분비는그치지않았다';
}

function hdr(hex, k) { return new THREE.Color(hex).multiplyScalar(k); }

function flicker(t, seed, type) {
  if (type === 'broken') {
    const step = Math.floor(t * 14);
    const h = hash1(step * 1.37 + seed);
    const burst = Math.sin(t * 0.9 + seed) > 0.25; // 루프 안에서 결정적
    return burst ? (h < 0.45 ? 0.05 : h < 0.6 ? 0.45 : 1.0) : 1.0;
  }
  if (type === 'buzz') {
    const h = hash1(Math.floor(t * 30) + seed * 7.0);
    return 0.86 + 0.14 * h;
  }
  return 1.0;
}

export function buildCity({ scene, rnd, facadeMat }) {
  const W = ALLEY_HALF;
  const kit = new Kit();
  const facadeGeos = [];
  const buildings = { '-1': [], '1': [] };
  const animated = []; // { mat, base, seed, type, light, lightBase }
  const lights = [];   // 비 조명 결합용 목록 { light, weight }

  const mats = {
    concrete: new THREE.MeshStandardMaterial({ color: 0x2a2a2d, roughness: 0.7 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x1b1d21, roughness: 0.42, metalness: 0.75 }),
    rust: new THREE.MeshStandardMaterial({ color: 0x3a2a22, roughness: 0.55, metalness: 0.5 }),
    cable: new THREE.MeshStandardMaterial({ color: 0x0b0b0d, roughness: 0.5, metalness: 0.3 }),
    ac: new THREE.MeshStandardMaterial({ map: makeGrilleTexture(), roughness: 0.5, metalness: 0.3 }),
    shutter: new THREE.MeshStandardMaterial({ map: makeShutterTexture(rnd), roughness: 0.4, metalness: 0.55 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x07080a, roughness: 0.3, metalness: 0.2 }),
    signBack: new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.35, metalness: 0.7 }),
    plastic: new THREE.MeshStandardMaterial({ color: 0x0a0b0d, roughness: 0.18, metalness: 0.0 }),
    dumpster: new THREE.MeshStandardMaterial({ color: 0x1d3328, roughness: 0.45, metalness: 0.5 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x3b2c20, roughness: 0.75 }),
    interior: new THREE.MeshBasicMaterial({ map: makeInteriorTexture(rnd, '#ffb070'), color: new THREE.Color(0.75, 0.75, 0.75) }),
    interiorCool: new THREE.MeshBasicMaterial({ map: makeInteriorTexture(rnd, '#9fdcff'), color: new THREE.Color(0.6, 0.6, 0.6) }),
    glass: new THREE.MeshStandardMaterial({ color: 0x0a0d10, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.55 }),
    bulb: new THREE.MeshBasicMaterial({ color: hdr(0xffb060, 6) }),
    beacon: new THREE.MeshBasicMaterial({ color: hdr(0xff2020, 8) }),
  };
  const neonMats = new Map();
  const neonKey = (hex) => {
    const k = 'neon:' + hex;
    if (!neonMats.has(k)) mats[k] = new THREE.MeshBasicMaterial({ color: hdr(hex, 6) });
    neonMats.set(k, true);
    return k;
  };
  function neonTube(points, hex, r = 0.022) {
    const path = new THREE.CurvePath();
    for (let i = 0; i < points.length - 1; i++) path.add(new THREE.LineCurve3(points[i], points[i + 1]));
    kit.add(neonKey(hex), new THREE.TubeGeometry(path, Math.max(8, points.length * 6), r, 6, false));
  }

  function addFacadeBox(sx, sy, sz, cx, cy, cz, fac) {
    const g = new THREE.BoxGeometry(sx, sy, sz);
    g.translate(cx, cy, cz);
    const n = g.getAttribute('position').count;
    const a = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) a.set(fac, i * 4);
    g.setAttribute('aFac', new THREE.BufferAttribute(a, 4));
    facadeGeos.push(g);
  }

  // ---------- 골목 양쪽 건물 ----------
  for (const side of [-1, 1]) {
    let z = 16;
    while (z > -58) {
      let w = 4.5 + rnd() * 7;
      if (z - w < -58 || z - w - 3 < -58) w = z + 58;
      const tall = rnd() < 0.25;
      const h = tall ? 34 + rnd() * 26 : 11 + rnd() * 20;
      const inset = rnd() < 0.5 ? 0 : 0.15 + rnd() * 0.45;
      const faceX = W + inset;
      const fh = 2.9 + rnd() * 0.7;
      const bw = 1.8 + rnd() * 1.4;
      const seed = Math.floor(rnd() * 1000) / 10;
      const depth = 14;
      addFacadeBox(depth, h, w, side * (faceX + depth / 2), h / 2, z - w / 2, [seed, h, fh, bw]);
      buildings[side].push({ z0: z, z1: z - w, faceX, h, fh, bw, seed, w });
      z -= w;
    }
  }
  const faceAt = (side, z) => {
    const b = buildings[side].find((bb) => z <= bb.z0 && z >= bb.z1);
    return b || buildings[side][buildings[side].length - 1];
  };
  // 외벽면에서 골목 쪽으로 off 만큼 나온 x
  const wx = (side, b, off) => side * (b.faceX - off);

  // ---------- 건물별 디테일 ----------
  for (const side of [-1, 1]) {
    for (const b of buildings[side]) {
      const floors = Math.max(1, Math.floor((b.h - 1.0 - G0) / b.fh));
      const zc = (b.z0 + b.z1) / 2;
      // 1층 상가 차양 (깊은 처마)
      kit.box('concrete', 0.55, 0.16, b.w - 0.1, wx(side, b, 0.27), G0 - 0.1, zc);
      // 층 처마
      if (rnd() < 0.55) {
        for (let k = 1; k <= floors; k++) kit.box('concrete', 0.18, 0.1, b.w, wx(side, b, 0.09), G0 + k * b.fh - 0.05, zc);
      }
      // 옥상 파라펫
      kit.box('concrete', 0.3, 0.6, b.w, wx(side, b, 0.15) + side * 0.0, b.h + 0.3, zc);
      // 창 베이 (셰이더와 같은 좌표계): fc.x = -side * z
      const sgn = -side;
      const uA = Math.min(sgn * b.z0, sgn * b.z1), uB = Math.max(sgn * b.z0, sgn * b.z1);
      for (let k = 0; k < floors; k++) {
        for (let i = Math.ceil(uA / b.bw); i < Math.floor(uB / b.bw); i++) {
          const zz = ((i + 0.5) * b.bw) * sgn;
          if (rnd() < 0.11) {
            const y = G0 + k * b.fh + 0.42;
            kit.box('ac', 0.48, 0.55, 0.82, wx(side, b, 0.26), y, zz);
            kit.box('metal', 0.5, 0.04, 0.05, wx(side, b, 0.25), y - 0.3, zz - 0.3);
            kit.box('metal', 0.5, 0.04, 0.05, wx(side, b, 0.25), y - 0.3, zz + 0.3);
          }
        }
      }
      // 배관
      const pipes = rnd() < 0.7 ? 1 + Math.floor(rnd() * 2) : 0;
      for (let p = 0; p < pipes; p++) {
        const zz = b.z1 + 0.3 + rnd() * (b.w - 0.6);
        const top = Math.min(b.h - 0.2, 6 + rnd() * (b.h - 6));
        const r = 0.05 + rnd() * 0.04;
        kit.add(rnd() < 0.5 ? 'metal' : 'rust', new THREE.CylinderGeometry(r, r, top, 8), [wx(side, b, 0.14), top / 2, zz]);
        for (let y = 1.5; y < top; y += 2.2) kit.box('metal', 0.16, 0.05, 0.05, wx(side, b, 0.07), y, zz);
      }
      // 비상계단
      if (rnd() < 0.35 && b.w > 5 && floors > 2) {
        const zz = b.z1 + b.w * (0.3 + rnd() * 0.4);
        const len = 2.6;
        for (let k = 1; k < floors; k++) {
          const y = G0 + k * b.fh - 0.12;
          kit.box('metal', 1.0, 0.05, len, wx(side, b, 0.5), y, zz);
          kit.box('metal', 0.04, 0.04, len, wx(side, b, 0.98), y + 0.95, zz);
          for (let s = 0; s <= 8; s++) kit.box('metal', 0.025, 0.95, 0.025, wx(side, b, 0.98), y + 0.47, zz - len / 2 + (s / 8) * len);
          if (k < floors - 1) {
            const ang = Math.atan2(b.fh, len * 0.8);
            kit.add('metal', new THREE.BoxGeometry(0.5, 0.05, Math.hypot(b.fh, len * 0.8)), [wx(side, b, 0.5), y + b.fh / 2, zz], [ang * (k % 2 ? 1 : -1), 0, 0]);
          }
        }
      }
      // 1층 전면: 셔터 / 불 켜진 문 / 어두운 문
      const fronts = b.w > 7 ? 2 : 1;
      for (let f = 0; f < fronts; f++) {
        const zz = b.z1 + (b.w * (f + 0.5)) / fronts;
        const kind = rnd();
        const fw = Math.min(2.6, b.w / fronts - 0.8);
        if (fw < 1) continue;
        if (kind < 0.4) {
          kit.add('shutter', new THREE.BoxGeometry(0.06, 2.8, fw), [wx(side, b, 0.03), 1.4, zz]);
          kit.box('metal', 0.25, 0.3, fw + 0.1, wx(side, b, 0.12), 2.95, zz);
        } else if (kind < 0.8) {
          // 돌출 문틀이 만드는 리세스 + 실내광 패널 + 유리
          kit.add(kind < 0.62 ? 'interior' : 'interiorCool', new THREE.PlaneGeometry(fw * 0.9, 2.2), [wx(side, b, 0.012), 1.2, zz], [0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]);
          kit.add('glass', new THREE.PlaneGeometry(fw, 2.5), [wx(side, b, 0.035), 1.25, zz], [0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]);
          kit.box('metal', 0.42, 0.1, fw + 0.16, wx(side, b, 0.21), 2.55, zz);
          kit.box('metal', 0.42, 2.6, 0.08, wx(side, b, 0.21), 1.3, zz - fw / 2 - 0.04);
          kit.box('metal', 0.42, 2.6, 0.08, wx(side, b, 0.21), 1.3, zz + fw / 2 + 0.04);
          if (rnd() < 0.6) {
            const hx = ['#ff2d8f', '#22e6ff', '#ffae2a', '#9a5bff'][Math.floor(rnd() * 4)];
            const x = wx(side, b, 0.06);
            neonTube([
              new THREE.Vector3(x, 0.3, zz - fw / 2 - 0.15), new THREE.Vector3(x, 2.75, zz - fw / 2 - 0.15),
              new THREE.Vector3(x, 2.75, zz + fw / 2 + 0.15), new THREE.Vector3(x, 0.3, zz + fw / 2 + 0.15),
            ], hx, 0.018);
          }
        } else {
          kit.box('dark', 0.1, 2.3, Math.min(1.1, fw), wx(side, b, 0.02), 1.15, zz);
        }
      }
      // 모서리 세로 네온 스트립
      if (rnd() < 0.22) {
        const hx = ['#ff2d8f', '#22e6ff', '#9a5bff'][Math.floor(rnd() * 3)];
        const zz = rnd() < 0.5 ? b.z0 - 0.1 : b.z1 + 0.1;
        const top = Math.min(b.h - 1, 8 + rnd() * 10);
        neonTube([new THREE.Vector3(wx(side, b, 0.05), G0 + 0.4, zz), new THREE.Vector3(wx(side, b, 0.05), top, zz)], hx, 0.03);
      }
      // 옥상 안테나 + 항공 장애등
      if (rnd() < 0.6) {
        const ax = wx(side, b, -1.5 - rnd() * 4), az = b.z1 + rnd() * b.w, ah = 2.5 + rnd() * 5;
        kit.add('metal', new THREE.CylinderGeometry(0.03, 0.05, ah, 6), [ax, b.h + ah / 2, az]);
        kit.add('beacon', new THREE.SphereGeometry(0.09, 8, 6), [ax, b.h + ah, az]);
        if (rnd() < 0.5) kit.add('rust', new THREE.CylinderGeometry(1.1, 1.1, 2.0, 16), [ax + side * 2.0, b.h + 1.0, az + 0.6]);
      }
    }
  }

  // ---------- 교차로 건너편 / 원경 ----------
  addFacadeBox(90, 48, 20, 0, 24, -82, [77.7, 48, 3.3, 2.4]);
  addFacadeBox(40, 30, 14, -W - 14 - 20, 15, -51, [12.3, 30, 3.1, 2.1]);
  addFacadeBox(40, 26, 14, W + 14 + 20, 13, -51, [45.1, 26, 3.4, 2.6]);
  for (let i = 0; i < 16; i++) {
    const x = (rnd() - 0.5) * 300;
    const zt = -120 - rnd() * 170;
    const ht = 70 + rnd() * 170;
    const wt = 16 + rnd() * 26;
    addFacadeBox(wt, ht, wt, x, ht / 2, zt, [rnd() * 100, ht, 3.6, 2.8]);
  }
  // 교차로 가로등 (나트륨)
  kit.add('metal', new THREE.CylinderGeometry(0.09, 0.12, 7, 8), [-6.5, 3.5, -61]);
  kit.box('metal', 2.4, 0.1, 0.1, -5.3, 6.9, -61);
  kit.box('metal', 0.6, 0.18, 0.3, -4.2, 6.8, -61);
  kit.add('bulb', new THREE.BoxGeometry(0.45, 0.04, 0.2), [-4.2, 6.69, -61]);

  // ---------- 간판 ----------
  const signGroup = new THREE.Group();
  for (const s of SIGN_SPECS) {
    const b = faceAt(s.side, s.z);
    s.y = Math.min(s.y, b.h - s.h / 2 - 0.4); // 지붕 위로 뜨지 않게
    const ratio = s.h / s.w;
    const px = ratio > 4 ? [Math.round(1024 / ratio), 1024] : [256, Math.round(256 * ratio)];
    const tex = makeSignTexture({ text: s.text, vertical: true, color: s.color, style: s.style, px });
    const level = s.style === 'box' ? 1.7 : 3.0;
    const mat = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(level, level, level) });
    const cx = wx(s.side, b, 0.28 + s.w / 2);
    kit.box('signBack', s.w + 0.06, s.h + 0.06, 0.2, cx, s.y, s.z);
    for (const dz of [-1, 1]) {
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(s.w * 0.97, s.h * 0.98), mat);
      pl.position.set(cx, s.y, s.z + dz * 0.102);
      if (dz < 0) pl.rotation.y = Math.PI;
      signGroup.add(pl);
    }
    // 브래킷
    for (const dy of [-s.h * 0.38, s.h * 0.38]) kit.box('metal', 0.3, 0.05, 0.05, wx(s.side, b, 0.15), s.y + dy, s.z);
    const entry = { mat, base: level, seed: s.z * 3.1, type: s.flicker || 'steady', light: null };
    if (s.light > 0) {
      const pl = new THREE.PointLight(s.color, 0, 15, 2);
      pl.position.set(cx - s.side * (s.w / 2 + 0.25), s.y - s.h * 0.15, s.z + 0.25);
      scene.add(pl);
      entry.light = pl;
      entry.lightBase = 5.5 * s.w * s.h * s.light;
      lights.push(pl);
    }
    animated.push(entry);
  }
  // 벽면 평판 라이트박스 (가게 위)
  for (const s of FLAT_SIGNS) {
    const b = faceAt(s.side, s.z);
    const tex = makeSignTexture({ text: s.text, vertical: false, color: s.color, style: 'box', px: [512, 128] });
    const mat = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.5, 1.5, 1.5) });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(s.len, s.len / 4), mat);
    pl.position.set(wx(s.side, b, 0.14), G0 + 0.45, s.z);
    pl.rotation.y = s.side > 0 ? -Math.PI / 2 : Math.PI / 2;
    signGroup.add(pl);
    kit.box('signBack', 0.1, s.len / 4 + 0.06, s.len + 0.06, wx(s.side, b, 0.06), G0 + 0.45, s.z);
    animated.push({ mat, base: 1.5, seed: s.z, type: 'steady', light: null });
  }
  // 골목을 가로지르는 현수 간판
  {
    const tex = makeSignTexture({ text: BANNER.text, vertical: false, color: BANNER.color, style: 'neon', px: [768, 210] });
    const mat = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(3.2, 3.2, 3.2) });
    kit.box('signBack', BANNER.w + 0.06, BANNER.h + 0.06, 0.12, 0.3, BANNER.y, BANNER.z);
    for (const dz of [-1, 1]) {
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(BANNER.w * 0.98, BANNER.h * 0.96), mat);
      pl.position.set(0.3, BANNER.y, BANNER.z + dz * 0.062);
      if (dz < 0) pl.rotation.y = Math.PI;
      signGroup.add(pl);
    }
    for (const dx of [-1.3, 1.3]) kit.add('cable', new THREE.CylinderGeometry(0.01, 0.01, 1.4, 4), [0.3 + dx, BANNER.y + 1.15, BANNER.z]);
    const pl = new THREE.PointLight(BANNER.color, 0, 14, 2);
    pl.position.set(0.3, BANNER.y - 0.8, BANNER.z + 0.3);
    scene.add(pl);
    lights.push(pl);
    animated.push({ mat, base: 3.2, seed: 9.9, type: 'buzz', light: pl, lightBase: 12 });
  }
  scene.add(signGroup);

  // ---------- 전선 + 전구 줄 ----------
  for (let i = 0; i < 30; i++) {
    const z = 10 - rnd() * 66;
    const dz = (rnd() - 0.5) * 6;
    const bl = faceAt(-1, z), br = faceAt(1, z + dz);
    const a = new THREE.Vector3(-bl.faceX + 0.05, rnd() < 0.6 ? 5.4 + rnd() * 3.0 : 13.2 + rnd() * 5, z); // 비행 통로(y 9~13) 비움
    const bb = new THREE.Vector3(br.faceX - 0.05, a.y + (rnd() - 0.5) * 1.2, z + dz);
    const cat = new Catenary(a, bb, 0.3 + rnd() * 1.0);
    kit.add('cable', new THREE.TubeGeometry(cat, 18, 0.012 + rnd() * 0.01, 4, false));
  }
  const bulbStrings = [];
  for (const z of [-11.5, -33.5]) {
    const bl = faceAt(-1, z), br = faceAt(1, z - 1.2);
    const a = new THREE.Vector3(-bl.faceX + 0.05, 6.2, z), bb = new THREE.Vector3(br.faceX - 0.05, 6.6, z - 1.2);
    const cat = new Catenary(a, bb, 0.8);
    kit.add('cable', new THREE.TubeGeometry(cat, 20, 0.01, 4, false));
    for (let s = 0.06; s < 0.96; s += 0.075) {
      const p = cat.getPoint(s);
      kit.add('bulb', new THREE.SphereGeometry(0.045, 8, 6), [p.x, p.y - 0.09, p.z]);
      kit.add('cable', new THREE.CylinderGeometry(0.004, 0.004, 0.08, 3), [p.x, p.y - 0.04, p.z]);
    }
    const mid = cat.getPoint(0.5);
    const pl = new THREE.PointLight(0xffa860, 7, 9, 2);
    pl.position.set(mid.x, mid.y - 0.3, mid.z);
    scene.add(pl);
    lights.push(pl);
    bulbStrings.push(pl);
  }
  // 골목을 따라 벽에 붙은 케이블 다발
  for (const side of [-1, 1]) for (let c = 0; c < 3; c++) {
    const y = 4.6 + c * 0.12 + (side > 0 ? 0.6 : 0);
    const pts = [];
    for (let z = 14; z > -58; z -= 3) { const b = faceAt(side, z); pts.push(new THREE.Vector3(side * (b.faceX - 0.6 - c * 0.05), y - 0.15 * Math.abs(Math.sin(z * 0.7)), z)); }
    kit.add('cable', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.018, 4, false));
  }

  // ---------- 지면 소품 ----------
  {
    const b = faceAt(-1, -5.8);
    const x = wx(-1, b, 0.75);
    kit.box('dumpster', 1.1, 1.15, 1.9, x, 0.62, -5.8);
    kit.add('dumpster', new THREE.BoxGeometry(1.2, 0.06, 2.0), [x + 0.1, 1.3, -5.8], [0, 0, -0.35]);
    for (const [dx, dz, s] of [[0.9, -4.5, 0.42], [1.25, -4.9, 0.33], [0.7, -7.3, 0.38]]) {
      let g = new THREE.IcosahedronGeometry(s, 3);
      g.deleteAttribute('uv'); g.deleteAttribute('normal');
      g = mergeVertices(g);
      const pos = g.getAttribute('position');
      for (let i = 0; i < pos.count; i++) { const k = 1 + 0.12 * Math.sin(pos.getX(i) * 9 + pos.getZ(i) * 7); pos.setXYZ(i, pos.getX(i) * k, pos.getY(i) * 0.7 * k, pos.getZ(i) * k); }
      g.computeVertexNormals();
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.getAttribute('position').count * 2), 2));
      kit.add('plastic', g, [x + dx, s * 0.62, dz]);
    }
  }
  {
    const b = faceAt(1, -15.6);
    const x = wx(1, b, 0.5);
    kit.box('wood', 0.8, 0.6, 0.8, x, 0.3, -15.6);
    kit.box('wood', 0.8, 0.6, 0.8, x - 0.1, 0.9, -15.4, 0.2);
    kit.box('wood', 0.7, 0.5, 0.7, x - 0.05, 0.25, -16.6, -0.3);
  }
  let vendLight;
  {
    const b = faceAt(1, -9.6);
    const x = wx(1, b, 0.45);
    kit.box('metal', 0.85, 1.9, 1.0, x, 0.95, -9.6);
    const vm = new THREE.MeshBasicMaterial({ map: makeVendingTexture(), color: new THREE.Color(1.3, 1.3, 1.3) });
    const front = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.7), vm);
    front.position.set(x - 0.43, 0.98, -9.6);
    front.rotation.y = -Math.PI / 2;
    signGroup.add(front);
    vendLight = new THREE.PointLight(0x9fd8ff, 3.5, 7, 2);
    vendLight.position.set(x - 1.0, 1.0, -9.6);
    scene.add(vendLight);
    lights.push(vendLight);
  }
  // 뒷문 형광등 (깜빡임) + 빛기둥
  let fluo, fluoMat, fluoBeam;
  {
    const z = -20.2;
    const b = faceAt(-1, z);
    kit.box('dark', 0.12, 2.3, 1.1, wx(-1, b, 0.02), 1.15, z);
    fluoMat = new THREE.MeshBasicMaterial({ color: hdr(0xdff4ff, 9) });
    const tube = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 1.2), fluoMat);
    tube.position.set(wx(-1, b, 0.15), 2.75, z);
    signGroup.add(tube);
    kit.box('metal', 0.18, 0.06, 1.3, wx(-1, b, 0.1), 2.8, z);
    fluo = new THREE.PointLight(0xcfeaff, 0, 9, 2);
    fluo.position.set(wx(-1, b, 0.45), 2.55, z);
    scene.add(fluo);
    lights.push(fluo);
    const bg = new THREE.CylinderGeometry(0.3, 1.5, 2.7, 24, 1, true);
    bg.translate(0, -1.35, 0);
    fluoBeam = new THREE.Mesh(bg, createBeamMaterial(0xcfeaff, 0.8));
    fluoBeam.position.set(wx(-1, b, 0.45), 2.72, z);
    fluoBeam.scale.set(0.7, 1, 1);
    signGroup.add(fluoBeam);
    // 매달린 문 위 처마
    kit.box('metal', 0.7, 0.05, 1.5, wx(-1, b, 0.35), 2.95, z);
  }
  // 나트륨 가로등 빛
  const sodium = new THREE.PointLight(0xff9a40, 40, 30, 2);
  sodium.position.set(-4.2, 6.3, -61);
  scene.add(sodium);
  lights.push(sodium);
  {
    const bg = new THREE.ConeGeometry(3.4, 6.6, 28, 1, true);
    bg.translate(0, -3.3, 0);
    const m = new THREE.Mesh(bg, createBeamMaterial(0xff9a40, 0.9));
    m.position.set(-4.2, 6.66, -61);
    signGroup.add(m);
  }

  // ---------- 홀로그램 광고 ----------
  const holoTex = makeHologramTexture();
  const holoU = { uTex: { value: holoTex }, uTime: { value: 0 } };
  const holoMat = new THREE.ShaderMaterial({
    uniforms: holoU,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTex; uniform float uTime; varying vec2 vUv;
      float h(float n){ return fract(sin(n * 91.345) * 47453.53); }
      void main(){
        float band = floor(vUv.y * 40.0);
        float gl = step(0.93, h(band + floor(uTime * 9.0) * 3.1));
        vec2 uv = vUv + vec2((h(band * 1.7 + floor(uTime * 9.0)) - 0.5) * 0.06 * gl, 0.0);
        vec3 c = texture2D(uTex, uv).rgb;
        float scan = 0.65 + 0.35 * sin(vUv.y * 900.0 - uTime * 12.566);
        float roll = 0.75 + 0.25 * smoothstep(0.0, 0.08, abs(fract(vUv.y - uTime * 0.1) - 0.5));
        vec3 tint = mix(vec3(0.3, 1.0, 1.0), vec3(1.0, 0.35, 0.85), 0.5 + 0.5 * sin(uTime * 0.314159 * 2.0));
        float edge = smoothstep(0.0, 0.04, vUv.x) * smoothstep(1.0, 0.96, vUv.x) * smoothstep(0.0, 0.03, vUv.y) * smoothstep(1.0, 0.97, vUv.y);
        vec3 col = (c * tint * 1.4 + tint * 0.035) * scan * roll * edge;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const holo = new THREE.Mesh(new THREE.PlaneGeometry(9, 18), holoMat);
  holo.position.set(2.0, 17, -71.6);
  signGroup.add(holo);
  const holoLight = new THREE.PointLight(0x50e0ff, 60, 34, 2);
  holoLight.position.set(2, 10, -68);
  scene.add(holoLight);
  lights.push(holoLight);

  // ---------- 병합 ----------
  const facadeGeo = mergeFacade(facadeGeos);
  const facade = new THREE.Mesh(facadeGeo, facadeMat);
  facade.receiveShadow = true;
  facade.castShadow = false;
  facade.name = 'facades';
  scene.add(facade);
  const kitGroup = kit.build(mats, { castShadow: new Set(['metal', 'cable', 'signBack', 'dumpster', 'wood', 'plastic', 'ac']) });
  scene.add(kitGroup);

  return {
    lights,
    faceAt,
    update(t) {
      for (const a of animated) {
        const f = flicker(t, a.seed, a.type);
        a.mat.color.setScalar(a.base * f);
        if (a.light) a.light.intensity = a.lightBase * f;
      }
      // 형광등: 가끔 꺼졌다 켜짐
      const ff = (() => {
        const s = Math.floor(t * 18);
        const on = !((t > 4.1 && t < 4.6) || (t > 13.2 && t < 13.35) || (t > 17.0 && t < 17.9));
        return on ? 1 : (hash1(s) < 0.5 ? 0.02 : 0.6);
      })();
      fluoMat.color.setRGB(8.5 * ff, 9.3 * ff, 10 * ff);
      fluo.intensity = 9 * ff;
      fluoBeam.material.uniforms.uStrength.value = 0.8 * ff;
      holoU.uTime.value = t;
      const blink = (t % 1.25) < 0.18 ? 8 : 0.3;
      mats.beacon.color.setRGB(blink, blink * 0.1, blink * 0.1);
    },
  };
}

function mergeFacade(geos) {
  // 모든 파사드 박스는 같은 속성 세트를 가지므로 직접 병합
  let vCount = 0, iCount = 0;
  for (const g of geos) { vCount += g.getAttribute('position').count; iCount += g.index.count; }
  const pos = new Float32Array(vCount * 3), nor = new Float32Array(vCount * 3), uv = new Float32Array(vCount * 2), fac = new Float32Array(vCount * 4);
  const idx = new Uint32Array(iCount);
  let vo = 0, io = 0;
  for (const g of geos) {
    const n = g.getAttribute('position').count;
    pos.set(g.getAttribute('position').array, vo * 3);
    nor.set(g.getAttribute('normal').array, vo * 3);
    uv.set(g.getAttribute('uv').array, vo * 2);
    fac.set(g.getAttribute('aFac').array, vo * 4);
    const gi = g.index.array;
    for (let i = 0; i < gi.length; i++) idx[io + i] = gi[i] + vo;
    vo += n; io += gi.length;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  out.setAttribute('aFac', new THREE.BufferAttribute(fac, 4));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  out.computeBoundingSphere();
  return out;
}
