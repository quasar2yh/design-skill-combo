// 절차적 캔버스 텍스처 — 재질은 색뿐 아니라 무늬(나뭇결 / 돌 줄눈 / 납틀 격자 + 반사 줄)로 구분된다.
import * as THREE from 'three';
import { mulberry32 } from './sim.js';

function makeNoise(seed) {
  const rng = mulberry32(seed);
  const P = 256;
  const g = new Float32Array(P * P);
  for (let i = 0; i < g.length; i++) g[i] = rng();
  const wrap = (i, p) => ((i % p) + p) % p;
  const at = (x, y) => g[((y & (P - 1)) * P) + (x & (P - 1))];
  const sm = (t) => t * t * (3 - 2 * t);
  // px, py: 격자 주기 → 텍스처가 이음매 없이 반복된다
  const n = (x, y, px = 256, py = 256) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = sm(x - xi), yf = sm(y - yi);
    const x0 = wrap(xi, px), x1 = wrap(xi + 1, px), y0 = wrap(yi, py), y1 = wrap(yi + 1, py);
    const a = at(x0, y0), b = at(x1, y0), c = at(x0, y1), d = at(x1, y1);
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  };
  // 입력이 u*K, v*L 꼴이면 주기 K, L로 감싸 타일링된다
  const fbm = (x, y, oct = 4, px = 256, py = 256) => {
    let s = 0, amp = 0.5, f = 1;
    for (let o = 0; o < oct; o++) { s += amp * n(x * f, y * f, Math.round(px * f), Math.round(py * f)); amp *= 0.5; f *= 2; }
    return s;
  };
  return { n, fbm, rng };
}

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

function toTex(c, srgb = true, repeat = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** 나뭇결: 결 방향 = 텍스처 u. 널빤지 이음매 + 옹이 */
export function woodTextures(seed = 7, base = [156, 102, 56]) {
  const S = 512;
  const { fbm, rng } = makeNoise(seed);
  const c = canvas(S, S), b = canvas(S, S);
  const cx = c.getContext('2d'), bx = b.getContext('2d');
  const img = cx.createImageData(S, S), bimg = bx.createImageData(S, S);
  const boardH = 128;
  const knots = [];
  for (let i = 0; i < 5; i++) knots.push([rng() * S, rng() * S, 6 + rng() * 10]);
  const boardTone = [];
  for (let i = 0; i < S / boardH; i++) boardTone.push(0.85 + rng() * 0.3);
  for (let y = 0; y < S; y++) {
    const board = Math.floor(y / boardH);
    const yb = y % boardH;
    for (let x = 0; x < S; x++) {
      // 주기 S로 감싸지는 노이즈(가로 방향으로 길게 늘임)
      const u = x / S, v = y / S;
      let warp = fbm(u * 4 + board * 7.1, v * 24, 4, 4, 24) * 14;
      for (const [kx, ky, kr] of knots) {
        const dx = (x - kx) * 0.35, dy = y - ky;
        const d2 = dx * dx + dy * dy;
        warp += (kr * kr * 9) / (d2 + kr * kr) * Math.sign(dy || 1);
      }
      const ring = (y + warp) / 7.0;
      const f = ring - Math.floor(ring);
      const line = Math.pow(Math.sin(f * Math.PI), 6); // 결 선
      const fine = fbm(u * 64, v * 4, 2, 64, 4);
      let tone = boardTone[board] * (0.78 + 0.22 * fine) * (1 - 0.32 * line);
      // 널빤지 이음매
      const seam = yb < 3 || yb > boardH - 3 ? 0.45 : 1;
      tone *= seam;
      const i = (y * S + x) * 4;
      img.data[i] = clamp(base[0] * tone, 0, 255);
      img.data[i + 1] = clamp(base[1] * tone, 0, 255);
      img.data[i + 2] = clamp(base[2] * tone * 0.95, 0, 255);
      img.data[i + 3] = 255;
      const h = clamp(255 * (0.6 + 0.4 * (1 - line)) * (seam < 1 ? 0.2 : 1) * (0.9 + 0.1 * fine), 0, 255);
      bimg.data[i] = bimg.data[i + 1] = bimg.data[i + 2] = h;
      bimg.data[i + 3] = 255;
    }
  }
  cx.putImageData(img, 0, 0);
  bx.putImageData(bimg, 0, 0);
  return { map: toTex(c), bump: toTex(b, false), worldSize: 1.6 };
}

/** 돌: 엇갈린 마름돌 + 굵은 줄눈 + 반점 */
export function stoneTextures(seed = 11, base = [150, 152, 162]) {
  const S = 512;
  const { fbm, rng } = makeNoise(seed);
  const c = canvas(S, S), b = canvas(S, S);
  const cx = c.getContext('2d'), bx = b.getContext('2d');
  const img = cx.createImageData(S, S), bimg = bx.createImageData(S, S);
  const rowH = 128, mortar = 7;
  // 각 행의 블록 경계
  const rows = [];
  for (let r = 0; r < S / rowH; r++) {
    const cuts = [];
    let x = r % 2 ? -rng() * 80 : 0;
    while (x < S) { cuts.push(x); x += 150 + rng() * 110; }
    cuts.push(S);
    const tints = cuts.map(() => [0.86 + rng() * 0.22, (rng() - 0.5) * 0.08]);
    rows.push({ cuts, tints });
  }
  for (let y = 0; y < S; y++) {
    const r = Math.floor(y / rowH), yr = y % rowH;
    const row = rows[r];
    for (let x = 0; x < S; x++) {
      let k = 0;
      while (k < row.cuts.length - 1 && x >= row.cuts[k + 1]) k++;
      const x0 = row.cuts[k], x1 = row.cuts[k + 1];
      const ex = Math.min(x - x0, x1 - x, x + S - x1 < mortar ? 0 : 1e9);
      const ey = Math.min(yr, rowH - yr);
      const e = Math.min(ex, ey);
      const u = x / S, v = y / S;
      const speck = fbm(u * 48, v * 48, 3, 48, 48);
      const big = fbm(u * 6 + r, v * 6, 3, 6, 6);
      const i = (y * S + x) * 4;
      let tone, h;
      if (e < mortar) {
        tone = 0.42 + speck * 0.12; // 줄눈(어두운 보라 회색)
        img.data[i] = 96 * tone / 0.5; img.data[i + 1] = 88 * tone / 0.5; img.data[i + 2] = 104 * tone / 0.5;
        h = 30;
      } else {
        const [t, warm] = row.tints[k];
        const bevel = clamp((e - mortar) / 8, 0, 1);
        tone = t * (0.72 + 0.28 * big) * (0.85 + 0.25 * speck) * (0.8 + 0.2 * bevel);
        img.data[i] = clamp(base[0] * tone * (1 + warm), 0, 255);
        img.data[i + 1] = clamp(base[1] * tone, 0, 255);
        img.data[i + 2] = clamp(base[2] * tone * (1 - warm), 0, 255);
        h = 150 + 90 * bevel * (0.7 + 0.3 * speck);
      }
      img.data[i + 3] = 255;
      bimg.data[i] = bimg.data[i + 1] = bimg.data[i + 2] = h;
      bimg.data[i + 3] = 255;
    }
  }
  cx.putImageData(img, 0, 0);
  bx.putImageData(bimg, 0, 0);
  return { map: toTex(c), bump: toTex(b, false), worldSize: 2.0 };
}

/** 수정 창: 마름모 납틀 격자(map) + 사선 반사 줄(emissiveMap) */
export function glassTextures() {
  const S = 512;
  const c = canvas(S, S), e = canvas(S, S);
  const cx = c.getContext('2d'), ex = e.getContext('2d');
  const grd = cx.createLinearGradient(0, 0, S, S);
  grd.addColorStop(0, '#e6f4ff');
  grd.addColorStop(0.5, '#c9dcff');
  grd.addColorStop(1, '#efe4ff');
  cx.fillStyle = grd;
  cx.fillRect(0, 0, S, S);
  // 납틀
  cx.strokeStyle = '#2b2a3a';
  cx.lineWidth = 9;
  const step = 128;
  for (let k = -S; k <= 2 * S; k += step) {
    cx.beginPath(); cx.moveTo(k, 0); cx.lineTo(k + S, S); cx.stroke();
    cx.beginPath(); cx.moveTo(k, S); cx.lineTo(k + S, 0); cx.stroke();
  }
  cx.lineWidth = 3;
  cx.strokeStyle = '#8890b0';
  for (let k = -S; k <= 2 * S; k += step) {
    cx.beginPath(); cx.moveTo(k + 4, 0); cx.lineTo(k + S + 4, S); cx.stroke();
  }
  // 반사 줄
  ex.fillStyle = '#000';
  ex.fillRect(0, 0, S, S);
  ex.save();
  ex.translate(S / 2, S / 2);
  ex.rotate(-Math.PI / 4);
  for (const [off, w, a] of [[-150, 26, 0.9], [-110, 8, 0.6], [40, 40, 0.55], [95, 10, 0.8], [190, 18, 0.5]]) {
    const g = ex.createLinearGradient(off - w, 0, off + w, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, `rgba(255,248,235,${a})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ex.fillStyle = g;
    ex.fillRect(off - w, -S, w * 2, S * 2);
  }
  ex.restore();
  // 납틀 위엔 반사 없음
  ex.strokeStyle = '#000';
  ex.lineWidth = 9;
  for (let k = -S; k <= 2 * S; k += step) {
    ex.beginPath(); ex.moveTo(k, 0); ex.lineTo(k + S, S); ex.stroke();
    ex.beginPath(); ex.moveTo(k, S); ex.lineTo(k + S, 0); ex.stroke();
  }
  return { map: toTex(c), glint: toTex(e), worldSize: 1.2 };
}

/** 평원 흙/풀 */
export function groundTexture(seed = 5) {
  const S = 512;
  const { fbm, rng } = makeNoise(seed);
  const c = canvas(S, S);
  const cx = c.getContext('2d');
  const img = cx.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S;
    const m = fbm(u * 6, v * 6, 4, 6, 6);
    const f = fbm(u * 60, v * 60, 2, 60, 60);
    const grass = clamp((m - 0.38) * 3, 0, 1);
    const r = (1 - grass) * 158 + grass * 128;
    const g = (1 - grass) * 146 + grass * 142;
    const b = (1 - grass) * 104 + grass * 78;
    const t = 0.78 + 0.32 * f;
    const i = (y * S + x) * 4;
    img.data[i] = clamp(r * t, 0, 255); img.data[i + 1] = clamp(g * t, 0, 255); img.data[i + 2] = clamp(b * t, 0, 255); img.data[i + 3] = 255;
  }
  cx.putImageData(img, 0, 0);
  // 풀잎 획
  cx.globalAlpha = 0.25;
  for (let i = 0; i < 2600; i++) {
    const x = rng() * S, y = rng() * S, l = 3 + rng() * 6;
    cx.strokeStyle = rng() < 0.5 ? '#c8b060' : '#6e7436';
    cx.lineWidth = 1;
    cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + (rng() - 0.5) * 3, y - l); cx.stroke();
  }
  cx.globalAlpha = 1;
  return toTex(c);
}

/** 협곡 바위: 수평 지층 */
export function rockTexture(seed = 9) {
  const S = 512;
  const { fbm } = makeNoise(seed);
  const c = canvas(S, S);
  const cx = c.getContext('2d');
  const img = cx.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S;
    const w = fbm(u * 3, v * 3, 3, 3, 3);
    const band = Math.sin((v * 18 + w * 4.5) * Math.PI) * 0.6 + Math.sin((v * 46 + w * 6) * Math.PI) * 0.4;
    const f = fbm(u * 40, v * 40, 3, 40, 40);
    const t = 0.62 + 0.1 * band + 0.34 * f;
    const i = (y * S + x) * 4;
    img.data[i] = clamp(132 * t, 0, 255); img.data[i + 1] = clamp(106 * t, 0, 255); img.data[i + 2] = clamp(108 * t, 0, 255); img.data[i + 3] = 255;
  }
  cx.putImageData(img, 0, 0);
  return toTex(c);
}

/** 투석용 돌 표면: 종류별 (보통 / 폭발 / 분열) */
export function projectileTexture(kind) {
  const S = 256;
  const { fbm } = makeNoise(kind === 'bomb' ? 21 : kind === 'split' ? 22 : 23);
  const c = canvas(S, S / 2);
  const cx = c.getContext('2d');
  const img = cx.createImageData(S, S / 2);
  for (let y = 0; y < S / 2; y++) for (let x = 0; x < S; x++) {
    const f = fbm(x / 25.6, y / 25.6, 4, 10, 5);
    const i = (y * S + x) * 4;
    let r, g, b;
    if (kind === 'bomb') { r = 52 + 40 * f; g = 46 + 34 * f; b = 50 + 34 * f; }
    else if (kind === 'split') { r = 120 + 70 * f; g = 118 + 66 * f; b = 128 + 66 * f; }
    else { r = 128 + 80 * f; g = 120 + 72 * f; b = 108 + 66 * f; }
    img.data[i] = r; img.data[i + 1] = g; img.data[i + 2] = b; img.data[i + 3] = 255;
  }
  cx.putImageData(img, 0, 0);
  const e = canvas(S, S / 2);
  const ex = e.getContext('2d');
  ex.fillStyle = '#000';
  ex.fillRect(0, 0, S, S / 2);
  if (kind === 'bomb') {
    // 적도 띠 + 점
    cx.fillStyle = '#2a2224';
    cx.fillRect(0, S / 4 - 10, S, 20);
    ex.fillStyle = '#ff7a20';
    ex.fillRect(0, S / 4 - 4, S, 8);
    for (let k = 0; k < 8; k++) { ex.beginPath(); ex.arc(k * 32 + 16, S / 4 - 30, 5, 0, Math.PI * 2); ex.fill(); }
  } else if (kind === 'split') {
    // 세 갈래 금
    for (const ctx of [cx, ex]) {
      ctx.strokeStyle = ctx === cx ? '#1c1c26' : '#7ef0ff';
      ctx.lineWidth = ctx === cx ? 6 : 3;
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        let x = (k * S) / 3 + 10, y = 0;
        ctx.moveTo(x, y);
        while (y < S / 2) { y += 12; x += Math.sin(y * 0.4 + k) * 7; ctx.lineTo(x, y); }
        ctx.stroke();
      }
    }
  }
  return { map: toTex(c), emissive: toTex(e) };
}

export function flagTexture() {
  const c = canvas(256, 160);
  const cx = c.getContext('2d');
  cx.fillStyle = '#c42b45';
  cx.fillRect(0, 0, 256, 160);
  cx.fillStyle = '#8f1a33';
  for (let i = 0; i < 256; i += 32) cx.fillRect(i, 0, 4, 160);
  cx.fillStyle = '#f3c25a';
  cx.beginPath(); cx.arc(118, 80, 38, 0, Math.PI * 2); cx.fill();
  cx.fillStyle = '#c42b45';
  cx.beginPath(); cx.moveTo(118, 52); cx.lineTo(140, 98); cx.lineTo(96, 98); cx.closePath(); cx.fill();
  return toTex(c, true, false);
}

export function softDotTexture() {
  const c = canvas(64, 64);
  const cx = c.getContext('2d');
  const g = cx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.4, 'rgba(255,255,255,0.55)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  cx.fillStyle = g;
  cx.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  return t;
}
