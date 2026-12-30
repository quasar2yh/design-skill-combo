// 실행할 때 직접 그려 쓰는 텍스처: 노이즈, 물결 세필, 한지 결
import {
  CanvasTexture, DataTexture, RGBAFormat, UnsignedByteType, RepeatWrapping, LinearFilter,
  LinearMipmapLinearFilter, NoColorSpace, ClampToEdgeWrapping,
} from 'three';
import { fbmTile, rng, TAU, clamp } from './util.js';

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

export function canvasTexture(c, { repeat = false, aniso = 4, colorSpace = NoColorSpace, flipY = true } = {}) {
  const t = new CanvasTexture(c);
  t.colorSpace = colorSpace;
  t.wrapS = t.wrapT = repeat ? RepeatWrapping : ClampToEdgeWrapping;
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = aniso;
  t.flipY = flipY;
  t.needsUpdate = true;
  return t;
}

/** R: 큰 번짐, G: 잔 번짐, B: 결(ridge), A: 흰 잡음 */
export function noiseTexture(size = 256) {
  const d = new Uint8Array(size * size * 4);
  const r = rng(11);
  for (let j = 0, q = 0; j < size; j++)
    for (let i = 0; i < size; i++, q += 4) {
      const x = i / size, y = j / size;
      const a = fbmTile(x, y, 4, 5, 1.7);
      const b = fbmTile(x, y, 12, 4, 33.1);
      const c = 1 - Math.abs(fbmTile(x, y, 6, 4, 71.3)) * 2.6;
      d[q] = clamp(0.5 + a * 0.95) * 255;
      d[q + 1] = clamp(0.5 + b * 0.95) * 255;
      d[q + 2] = clamp(c) * 255;
      d[q + 3] = r() * 255;
    }
  const t = new DataTexture(d, size, size, RGBAFormat, UnsignedByteType);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

/** 흐르는 물결을 붓으로 그은 타일. R: 세필, G: 넓은 붓질, B: 별 부스러기 */
export function flowTexture(size = 1024) {
  const [c, x] = makeCanvas(size, size);
  x.fillStyle = '#000';
  x.fillRect(0, 0, size, size);
  x.globalCompositeOperation = 'lighter';
  x.lineCap = 'round';
  const r = rng(77);
  // 세로 위치별 굽이를 주기 함수로 고정해 타일이 이어지게 한다
  const bend = (u, v) =>
    0.018 * Math.sin(TAU * (u + v * 2) + 1.3) + 0.011 * Math.sin(TAU * (u * 2 - v * 3) + 4.1) + 0.006 * Math.sin(TAU * (u * 3 + v * 5) + 0.4);
  const stroke = (u0, v0, L, w, a, ch) => {
    const n = Math.max(10, Math.floor(L * 60));
    for (let i = 0; i < n; i++) {
      const s0 = i / n, s1 = (i + 1.15) / n;
      const p = Math.sin(Math.PI * Math.min(1, (s0 + s1) / 2));
      const press = Math.pow(p, 0.7);
      x.lineWidth = Math.max(0.4, w * (0.25 + 0.75 * press));
      const al = a * press;
      x.strokeStyle = ch === 0 ? `rgba(255,0,0,${al})` : `rgba(0,255,0,${al})`;
      for (const ox of [0, -1])
        for (const oy of [-1, 0, 1]) {
          x.beginPath();
          x.moveTo((u0 + s0 * L + ox) * size, (v0 + bend(u0 + s0 * L, v0) + oy) * size);
          x.lineTo((u0 + s1 * L + ox) * size, (v0 + bend(u0 + s1 * L, v0) + oy) * size);
          x.stroke();
        }
    }
  };
  for (let i = 0; i < 46; i++) stroke(r(), r(), r.range(0.35, 0.9), r.range(14, 46), r.range(0.05, 0.16), 1);
  for (let i = 0; i < 150; i++) stroke(r(), r(), r.range(0.2, 0.85), r.range(1.0, 3.6), r.range(0.25, 0.95), 0);
  for (let i = 0; i < 2600; i++) {
    const s = Math.pow(r(), 6) * 3.4 + 0.55;
    x.fillStyle = `rgba(0,0,255,${r.range(0.35, 1)})`;
    x.beginPath();
    x.arc(r() * size, r() * size, s, 0, TAU);
    x.fill();
  }
  return canvasTexture(c, { repeat: true, aniso: 8 });
}

/** 한지: 닥나무 섬유가 비치는 결 */
export function hanjiTexture(size = 1024) {
  const [c, x] = makeCanvas(size, size);
  const img = x.createImageData(size, size);
  const r = rng(5);
  const N = 256;
  const base = new Float32Array(N * N);
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) base[i + j * N] = fbmTile(i / N, j / N, 9, 4, 13) * 46 + fbmTile(i / N, j / N, 3, 3, 55) * 22;
  for (let j = 0, q = 0; j < size; j++)
    for (let i = 0; i < size; i++, q += 4) {
      const b = base[((i * N) / size | 0) + ((j * N) / size | 0) * N];
      const v = 128 + b + (r() - 0.5) * 20;
      img.data[q] = img.data[q + 1] = img.data[q + 2] = v;
      img.data[q + 3] = 255;
    }
  x.putImageData(img, 0, 0);
  x.lineCap = 'round';
  for (let i = 0; i < 620; i++) {
    const light = r() < 0.62;
    x.strokeStyle = light ? `rgba(255,255,255,${r.range(0.05, 0.26)})` : `rgba(0,0,0,${r.range(0.05, 0.2)})`;
    x.lineWidth = r.range(0.5, 1.9);
    let a = r() * TAU, px = r() * size, py = r() * size;
    const n = Math.floor(r.range(6, 26)), curl = r.range(-0.16, 0.16);
    const pts = [[px, py]];
    for (let k = 0; k < n; k++) {
      a += curl + (r() - 0.5) * 0.3;
      px += Math.cos(a) * 9; py += Math.sin(a) * 9;
      pts.push([px, py]);
    }
    for (const ox of [-size, 0, size])
      for (const oy of [-size, 0, size]) {
        x.beginPath();
        pts.forEach(([X, Y], k) => (k ? x.lineTo(X + ox, Y + oy) : x.moveTo(X + ox, Y + oy)));
        x.stroke();
      }
  }
  return canvasTexture(c, { repeat: true, aniso: 1 });
}
