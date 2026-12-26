// Neon signs: canvas-drawn Korean signage on blade signs and wall boards, each one an emitter for the light pool.
import * as THREE from 'three';
import { basic, std, rng, cssColor, hash1 } from './util.js';
import { Z_START, Z_END, Z_FAR } from './world.js';

export const TEXT_V = ['여관', '노래방', '약국', '전당포', '국수', '수리', '만화방', '기억상점', '의안', '24시', '술집', '당구장',
  '모텔', '사주', '환전', '부품', '인공신장', '해장국', '다방', '침술', '세탁', '신경수리', '중고칩', '사진관', '만두', '목욕탕'];
export const TEXT_H = ['심야식당', '의체 수리', '무지개 바', '기억 매입', '편의점', '네온 세탁소', '24시 국밥', '데이터 정비',
  'PC방', '라멘', '노래연습장', 'HOTEL', 'BAR', '꿈 수리합니다', '여인숙', '복권'];
export const TEXT_BIG = ['호텔 은하', '클럽 무한', '새 몸, 새 삶', '구름 위의 집'];

const PAL = [
  [1.0, 0.10, 0.50],  // magenta
  [0.10, 0.80, 1.00], // cyan
  [1.0, 0.16, 0.10],  // red
  [1.0, 0.45, 0.07],  // amber
  [0.50, 0.22, 1.00], // violet
  [0.20, 1.00, 0.45], // green
  [0.80, 0.88, 1.00], // cold white
];
const PAL_W = [5, 5, 4, 2, 2, 1, 1];
function pick(R) { let s = 0; const n = PAL_W.reduce((a, b) => a + b); const r = R() * n; for (let i = 0; i < PAL.length; i++) { s += PAL_W[i]; if (r < s) return PAL[i]; } return PAL[0]; }

function drawSign(text, vertical, w, h, col, style, R) {
  const ppm = 150;
  const W = Math.min(1024, Math.max(64, Math.round(w * ppm))), H = Math.min(1024, Math.max(64, Math.round(h * ppm)));
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  const font = style === 'box' ? '"Black Han Sans", "Malgun Gothic", sans-serif' : '"Do Hyeon", "Malgun Gothic", sans-serif';
  const chars = vertical ? [...text.replace(/ /g, '')] : [text];
  const dead = style === 'neon' && R() < 0.22 ? Math.floor(R() * chars.length) : -1;
  if (style === 'box') {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, cssColor(col, 0.85)); g.addColorStop(1, cssColor(col, 0.55));
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,0.10)'; c.fillRect(0, 0, W, H * 0.08);
    c.strokeStyle = '#0b0b0e'; c.lineWidth = Math.min(W, H) * 0.06; c.strokeRect(0, 0, W, H);
  } else {
    c.fillStyle = '#060608'; c.fillRect(0, 0, W, H);
    // grime on the backing board
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(30,30,36,${0.2 + R() * 0.3})`; c.fillRect(R() * W, R() * H, 2 + R() * 10, 2 + R() * 30); }
  }
  const pad = Math.min(W, H) * 0.12;
  const n = chars.length;
  const fs = vertical ? Math.min((W - pad * 2) * 0.95, (H - pad * 2) / n * 0.92) : Math.min((H - pad * 2) * 0.9, (W - pad * 2) / Math.max(1, text.length * 0.62));
  c.font = `${Math.round(fs)}px ${font}`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  const pos = (i) => vertical ? [W / 2, pad + (H - pad * 2) * (i + 0.5) / n] : [W / 2, H / 2];
  const glow = cssColor(col, 1), core = cssColor([col[0] * 0.45 + 0.55, col[1] * 0.45 + 0.55, col[2] * 0.45 + 0.55]);
  if (style === 'box') {
    c.fillStyle = R() < 0.5 ? '#0d0d12' : '#ffffff';
    chars.forEach((ch, i) => { const [x, y] = pos(i); c.fillText(ch, x, y); });
  } else {
    // neon tube border
    c.save(); c.shadowColor = glow; c.shadowBlur = fs * 0.35; c.strokeStyle = glow; c.lineWidth = Math.max(3, fs * 0.05);
    const b = pad * 0.45; c.beginPath(); c.roundRect(b, b, W - b * 2, H - b * 2, fs * 0.2); c.stroke();
    c.shadowBlur = 0; c.strokeStyle = core; c.lineWidth = Math.max(1.5, fs * 0.02); c.stroke(); c.restore();
    chars.forEach((ch, i) => {
      const [x, y] = pos(i);
      if (i === dead) { c.fillStyle = '#26262c'; c.fillText(ch, x, y); return; }
      c.save(); c.shadowColor = glow; c.shadowBlur = fs * 0.45; c.fillStyle = glow; c.fillText(ch, x, y); c.fillText(ch, x, y); c.restore();
      c.save(); c.shadowColor = glow; c.shadowBlur = fs * 0.12; c.fillStyle = core; c.fillText(ch, x, y); c.restore();
    });
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

// flicker modes, pure functions of trailer time T
export function flicker(mode, T, s) {
  if (mode === 'buzz') {
    const k = Math.floor(T * 30); const h = hash1(k * 1.37 + s * 91.3);
    const burst = Math.sin(T * 1.7 + s * 10.0) + Math.sin(T * 0.63 + s * 3.0) > 0.6;
    return burst ? (h < 0.35 ? 0.05 + h * 0.5 : 1.0) : (h < 0.03 ? 0.3 : 1.0);
  }
  if (mode === 'dying') { const k = Math.floor(T * 20); const h = hash1(k * 2.1 + s * 7.7); return h < 0.18 ? 0.1 : (h < 0.3 ? 0.6 : 1); }
  if (mode === 'pulse') return 0.72 + 0.28 * Math.sin(T * 2.2 + s * 6.0);
  if (mode === 'chase') return 0.8 + 0.2 * Math.sin(T * 6.0 + s);
  return 1;
}

export function buildSigns(scene, world) {
  const R = rng(4242);
  const G = new THREE.Group(); scene.add(G);
  const signs = [];
  const frameMat = std({ color: 0x15161a, roughness: 0.5, metalness: 0.5 }, 'dark');
  const bracketGeo = new THREE.BoxGeometry(1, 1, 1);
  let iv = 0, ih = 0;

  const make = (o) => {
    const col = o.col || pick(R);
    const style = o.style || (R() < 0.72 ? 'neon' : 'box');
    const tex = drawSign(o.text, o.vertical, o.w, o.h, col, style, R);
    const k = o.k || (style === 'box' ? 2.4 + R() * 1.2 : 4.0 + R() * 2.5);
    const mat = basic({ map: tex, color: new THREE.Color(k, k, k) }, 'signb');
    const mode = o.mode || (R() < 0.1 ? 'buzz' : (R() < 0.1 ? 'pulse' : 'none'));
    let mesh;
    if (o.kind === 'blade') {
      // perpendicular to the wall, readable from both ends of the alley
      mesh = new THREE.Mesh(new THREE.BoxGeometry(o.w, o.h, 0.14), [frameMat, frameMat, frameMat, frameMat, mat, mat]);
      mesh.position.set(o.x, o.y, o.z);
      const a = -o.s;
      for (const yy of [o.y + o.h * 0.35, o.y - o.h * 0.35]) {
        const br = new THREE.Mesh(bracketGeo, frameMat);
        const len = Math.abs(o.x - o.wallX) - o.w / 2;
        br.scale.set(len, 0.05, 0.05); br.position.set(o.wallX + a * len / 2, yy, o.z); G.add(br);
      }
    } else {
      mesh = new THREE.Mesh(new THREE.PlaneGeometry(o.w, o.h), mat);
      mesh.position.set(o.x, o.y, o.z);
      mesh.rotation.y = o.ry;
      const back = new THREE.Mesh(new THREE.BoxGeometry(o.w + 0.1, o.h + 0.1, 0.08), frameMat);
      back.position.copy(mesh.position); back.rotation.y = o.ry; back.translateZ(-0.05); G.add(back);
    }
    G.add(mesh);
    const area = o.w * o.h;
    const power = (o.power || 1) * area * (style === 'box' ? 11 : 9) * (k / 4.5);
    const e = { pos: o.lightPos, col, power, f: 1, flick: mode, seed: R() * 100, mat, k, mesh, tag: o.tag };
    signs.push(e); world.emitters.push(e);
    return e;
  };

  // --- signs along both walls
  for (const s of [-1, 1]) {
    let z = Z_START - 3 - R() * 3;
    while (z > Z_END + 2) {
      const g = world.segAt(s, z);
      if (!g) { z -= 1; continue; }
      let y = 2.7 + R() * 1.6;
      const nStack = 1 + (R() < 0.55 ? 1 : 0) + (R() < 0.25 ? 1 : 0);
      for (let k = 0; k < nStack; k++) {
        const blade = R() < 0.62;
        const a = -s;
        if (blade) {
          const w = 0.55 + R() * 0.55, text = TEXT_V[(iv++ * 7 + 3) % TEXT_V.length];
          const h = Math.max(1.4, [...text].length * (w * 0.95) + 0.25 + R() * 0.6);
          if (y < g.y0 && y + h > g.y0 - 0.3) y = g.y0 + 0.4;
          if (y + h > g.H - 1) break;
          const fx = world.facadeX(g, y + h / 2), off = 0.28 + w / 2;
          make({ kind: 'blade', vertical: true, text, w, h, s, wallX: fx, x: fx + a * off, y: y + h / 2, z,
            lightPos: new THREE.Vector3(fx + a * off, y + h / 2, z) });
          y += h + 0.5 + R() * 2.2;
        } else {
          const text = TEXT_H[(ih++ * 5 + 1) % TEXT_H.length];
          const h = 0.55 + R() * 0.5, w = Math.min(4.2, Math.max(1.2, text.length * h * 0.78 + 0.3));
          if (z - w / 2 < g.z1 + 0.2 || z + w / 2 > g.z0 - 0.2) { y += 1.0; continue; }
          if (y < g.y0 && y + h > g.y0 - 0.3) y = g.y0 + 0.4;
          if (y + h > g.H - 1) break;
          const fx = world.facadeX(g, y + h / 2);
          make({ kind: 'wall', vertical: false, text, w, h, s, x: fx + a * 0.1, y: y + h / 2, z, ry: a > 0 ? Math.PI / 2 : -Math.PI / 2,
            lightPos: new THREE.Vector3(fx + a * 0.7, y + h / 2, z) });
          y += h + 0.6 + R() * 2.4;
        }
      }
      z -= 2.3 + R() * 3.0;
    }
  }

  // --- the sign above the lone figure: red, buzzing
  {
    const g = world.segAt(1, -41.2), fx = world.facadeX(g, 4), w = 0.8, h = 2.6;
    make({ kind: 'blade', vertical: true, text: '여인숙', w, h, s: 1, wallX: fx, x: fx - (0.28 + w / 2), y: 3.0 + h / 2, z: -41.2,
      col: [1.0, 0.13, 0.22], style: 'neon', k: 6, mode: 'buzz', tag: 'figure', power: 1.0,
      lightPos: new THREE.Vector3(fx - (0.28 + w / 2), 3.0 + h / 2, -41.2) });
    const g2 = world.segAt(-1, -44), fx2 = world.facadeX(g2, 3);
    make({ kind: 'wall', vertical: false, text: '꿈 수리합니다', w: 3.2, h: 0.7, s: -1, x: fx2 + 0.1, y: 3.6, z: -44, ry: Math.PI / 2,
      col: [0.1, 0.8, 1.0], style: 'neon', k: 5, mode: 'none', tag: 'figure2', lightPos: new THREE.Vector3(fx2 + 0.8, 3.6, -44) });
  }
  // --- big signs facing down the alley on the far side of the cross street
  const zf = Z_FAR - 0.02;
  make({ kind: 'wall', vertical: true, text: TEXT_BIG[0], w: 2.2, h: 9.5, s: 0, x: -5.5, y: 13, z: zf, ry: 0, col: [1.0, 0.15, 0.25], style: 'neon', k: 6, power: 0.5, lightPos: new THREE.Vector3(-5.5, 13, zf + 1.5) });
  make({ kind: 'wall', vertical: false, text: TEXT_BIG[1], w: 9, h: 2.4, s: 0, x: 6, y: 21, z: zf, ry: 0, col: [0.1, 0.8, 1.0], style: 'neon', k: 6, power: 0.4, lightPos: new THREE.Vector3(6, 21, zf + 1.5) });
  make({ kind: 'wall', vertical: false, text: '24', w: 3, h: 3, s: 0, x: 1.5, y: 8, z: zf, ry: 0, col: [1.0, 0.45, 0.07], style: 'box', k: 3, power: 0.5, lightPos: new THREE.Vector3(1.5, 8, zf + 1.5) });
  make({ kind: 'wall', vertical: false, text: '라멘 · 국수', w: 6.5, h: 1.6, s: 0, x: -2, y: 3.4, z: zf, ry: 0, col: [1.0, 0.85, 0.6], style: 'box', k: 3.0, power: 0.6, lightPos: new THREE.Vector3(-2, 3.4, zf + 2) });
  // --- giant holographic adverts on the mega towers
  make({ kind: 'wall', vertical: true, text: TEXT_BIG[2], w: 16, h: 70, s: 0, x: -40, y: 120, z: -250, ry: 0, col: [0.1, 0.8, 1.0], style: 'neon', k: 7, power: 0, mode: 'pulse', lightPos: new THREE.Vector3(-40, 120, -245) });
  make({ kind: 'wall', vertical: true, text: TEXT_BIG[3], w: 14, h: 64, s: 0, x: 75, y: 95, z: -330, ry: -0.2, col: [1.0, 0.1, 0.5], style: 'neon', k: 7, power: 0, lightPos: new THREE.Vector3(75, 95, -325) });
  make({ kind: 'wall', vertical: false, text: 'NEO 서울', w: 60, h: 14, s: 0, x: 10, y: 190, z: -420, ry: 0, col: [1.0, 0.45, 0.07], style: 'neon', k: 6, power: 0, lightPos: new THREE.Vector3(10, 190, -415) });

  return signs;
}
