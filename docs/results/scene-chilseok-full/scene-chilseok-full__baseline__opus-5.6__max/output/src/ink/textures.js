import * as THREE from 'three';
import { rng, TAU } from '../util.js';

// 이어 붙는 그래디언트 노이즈
function perlinTile(size, period, seed) {
  const r = rng(seed);
  const gx = new Float32Array(period * period), gy = new Float32Array(period * period);
  for (let i = 0; i < gx.length; i++) { const a = r() * TAU; gx[i] = Math.cos(a); gy[i] = Math.sin(a); }
  const out = new Float32Array(size * size);
  const k = period / size;
  for (let y = 0; y < size; y++) {
    const fy = y * k, y0 = Math.floor(fy), ty = fy - y0, y1 = (y0 + 1) % period;
    const sy = ty * ty * ty * (ty * (ty * 6 - 15) + 10);
    for (let x = 0; x < size; x++) {
      const fx = x * k, x0 = Math.floor(fx), tx = fx - x0, x1 = (x0 + 1) % period;
      const sx = tx * tx * tx * (tx * (tx * 6 - 15) + 10);
      const a = y0 * period + x0, b = y0 * period + x1, c = y1 * period + x0, d = y1 * period + x1;
      const n0 = gx[a] * tx + gy[a] * ty, n1 = gx[b] * (tx - 1) + gy[b] * ty;
      const n2 = gx[c] * tx + gy[c] * (ty - 1), n3 = gx[d] * (tx - 1) + gy[d] * (ty - 1);
      const u = n0 + (n1 - n0) * sx, v = n2 + (n3 - n2) * sx;
      out[y * size + x] = u + (v - u) * sy;
    }
  }
  return out;
}

function fbm(size, base, octaves, seed, gain = 0.5, shape = (v) => v) {
  const acc = new Float32Array(size * size);
  let amp = 1, p = base;
  for (let o = 0; o < octaves; o++) {
    const n = perlinTile(size, p, seed + o * 17);
    for (let i = 0; i < acc.length; i++) acc[i] += amp * shape(n[i]);
    amp *= gain; p *= 2;
  }
  let lo = Infinity, hi = -Infinity;
  for (const v of acc) { if (v < lo) lo = v; if (v > hi) hi = v; }
  for (let i = 0; i < acc.length; i++) acc[i] = (acc[i] - lo) / (hi - lo);
  return acc;
}

// R: 큰 번짐, G: 잔결, B: 물자국 같은 골, A: 낱알
export function makeNoise(size = 512) {
  const r = fbm(size, 4, 6, 11), g = fbm(size, 16, 4, 71, 0.6);
  const b = fbm(size, 5, 5, 131, 0.55, (v) => 1 - Math.abs(v) * 2.4);
  const rand = rng(5);
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    data[i * 4] = r[i] * 255; data[i * 4 + 1] = g[i] * 255; data[i * 4 + 2] = b[i] * 255; data[i * 4 + 3] = rand() * 255;
  }
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

// 한지: 닥섬유 올과 발 자국. R: 어두운 올, G: 밝은 올, B: 종이결
export function makeHanji(size = 1024) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d', { willReadFrequently: true });
  const r = rng(77);
  g.fillStyle = '#000'; g.fillRect(0, 0, size, size);
  g.globalCompositeOperation = 'lighter';
  g.lineCap = 'round';
  const fiber = (n, len0, len1, w0, w1, color, a0, a1, bend) => {
    for (let i = 0; i < n; i++) {
      const x = r() * size, y = r() * size, a = r() * TAU, L = len0 + (len1 - len0) * r() * r();
      const k = (r() - 0.5) * bend, k2 = (r() - 0.5) * bend;
      g.lineWidth = w0 + (w1 - w0) * r();
      g.strokeStyle = color; g.globalAlpha = a0 + (a1 - a0) * r();
      const dx = Math.cos(a) * L, dy = Math.sin(a) * L;
      for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) {
        const X = x + ox * size, Y = y + oy * size;
        if (X < -L || X > size + L || Y < -L || Y > size + L) continue;
        g.beginPath(); g.moveTo(X, Y);
        g.bezierCurveTo(X + dx * 0.33 - dy * k, Y + dy * 0.33 + dx * k, X + dx * 0.66 + dy * k2, Y + dy * 0.66 - dx * k2, X + dx, Y + dy);
        g.stroke();
      }
    }
  };
  fiber(420, 30, 120, 0.7, 1.8, '#f00', 0.08, 0.30, 0.55);
  fiber(2600, 10, 44, 0.5, 1.3, '#f00', 0.10, 0.30, 0.7);
  fiber(300, 40, 150, 0.7, 2.2, '#0f0', 0.10, 0.36, 0.5);
  fiber(3200, 10, 52, 0.5, 1.4, '#0f0', 0.10, 0.36, 0.7);
  const img = g.getImageData(0, 0, size, size), d = img.data;
  const grain = fbm(size, 64, 3, 311, 0.8), cloud = fbm(size, 6, 4, 411, 0.6);
  for (let i = 0; i < size * size; i++) {
    const y = (i / size) | 0;
    const laid = 0.5 + 0.5 * Math.sin((y / size) * TAU * 128); // 발 자국
    d[i * 4 + 2] = 255 * (grain[i] * 0.55 + cloud[i] * 0.33 + laid * 0.07 + r() * 0.05);
    d[i * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(new Uint8Array(d.buffer), size, size, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

// 붓끝에서 튄 물감 방울 모음(4×4칸). R: 덮임, G: 두께 얼룩
export function makeSplats(tile = 64) {
  const n = 4, size = tile * n, data = new Uint8Array(size * size * 4), r = rng(909);
  for (let k = 0; k < n * n; k++) {
    const blobs = [];
    const ring = (cx, cy, rad, rough) => {
      const h = []; for (let i = 0; i < 6; i++) h.push([rough * (r() - 0.5) * 2 / (i * 0.7 + 1), r() * TAU]);
      blobs.push({ cx, cy, rad, h });
    };
    if (k < 8) ring(0, 0, 0.66, 0.06 + 0.035 * k);
    else if (k < 12) {
      ring(0.05, 0, 0.50, 0.16);
      for (let i = 0; i < k - 6; i++) { const a = r() * TAU, d = 0.62 + 0.22 * r(); ring(Math.cos(a) * d, Math.sin(a) * d, 0.05 + 0.08 * r(), 0.1); }
    } else if (k < 14) { ring(0.28, 0, 0.40, 0.14); ring(-0.08, 0, 0.26, 0.1); ring(-0.38, 0, 0.14, 0.1); ring(-0.62, 0, 0.07, 0.05); }
    const ox = (k % n) * tile, oy = ((k / n) | 0) * tile;
    const nx = r() * 9, ny = r() * 9;
    for (let y = 0; y < tile; y++) for (let x = 0; x < tile; x++) {
      const px = ((x + 0.5) / tile * 2 - 1) * 1.12, py = ((y + 0.5) / tile * 2 - 1) * 1.12;
      let sd = -1;
      for (const b of blobs) {
        const dx = px - b.cx, dy = py - b.cy, a = Math.atan2(dy, dx);
        let rad = b.rad; for (let i = 0; i < 6; i++) rad += b.rad * b.h[i][0] * Math.cos((i + 2) * a + b.h[i][1]);
        sd = Math.max(sd, rad - Math.hypot(dx, dy));
      }
      if (k === 14) { // 북극성: 붓으로 짧게 그은 여덟 획
        const a = Math.atan2(py, px), d = Math.hypot(px, py), q = Math.abs(((a / (TAU / 8)) % 1 + 1.5) % 1 - 0.5) * (TAU / 8);
        const long = Math.round(((a + TAU) / (TAU / 8))) % 2 === 0;
        const L = long ? 0.96 : 0.56;
        sd = Math.max(0.25 - d, (1 - d / L) * (long ? 0.085 : 0.06) + 0.012 - Math.sin(q) * d);
      }
      if (k === 15) { const e = Math.hypot(px, py); sd = 0.7 - e; }
      const edge = k === 15 ? 0.7 : 0.045;
      const cov = Math.max(0, Math.min(1, sd / edge + 0.5));
      const mott = 0.5 + 0.25 * Math.sin(px * 7 + nx) * Math.cos(py * 6 + ny) + 0.25 * Math.sin((px + py) * 11 + ny);
      const i = ((oy + y) * size + ox + x) * 4;
      data[i] = cov * 255; data[i + 1] = mott * 255; data[i + 2] = 0; data[i + 3] = 255;
    }
  }
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}
