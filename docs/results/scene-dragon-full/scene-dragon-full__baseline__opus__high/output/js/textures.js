import * as THREE from 'three';
import { clamp, smoothstep, lerp, fbm2, vnoise2, rng } from './util.js';

function hashRC(r, c, s = 0) {
  let h = Math.imul(r | 0, 73856093) ^ Math.imul(c | 0, 19349663) ^ Math.imul(s | 0, 83492791);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}

function dataTex(data, w, h, srgb) {
  const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

function heightToNormal(height, W, H, strength, out) {
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const xl = (x - 1 + W) % W, xr = (x + 1) % W, yu = (y - 1 + H) % H, yd = (y + 1) % H;
      const dx = (height[y * W + xr] - height[y * W + xl]) * strength;
      const dy = (height[yd * W + x] - height[yu * W + x]) * strength;
      let nx = -dx, ny = -dy, nz = 1;
      const l = Math.hypot(nx, ny, nz);
      nx /= l; ny /= l; nz /= l;
      const i = (y * W + x) * 4;
      out[i] = (nx * 0.5 + 0.5) * 255;
      out[i + 1] = (ny * 0.5 + 0.5) * 255;
      out[i + 2] = (nz * 0.5 + 0.5) * 255;
      out[i + 3] = 255;
    }
  }
}

/**
 * 용 비늘 텍스처. u(가로) = 몸 길이 방향(머리→꼬리), v(세로) = 둘레(0 = 등, 0.5 = 배).
 * 한 타일에 길이 방향 8줄, 둘레 16개 비늘 → 월드에서 정사각 비늘.
 */
export function makeScaleTextures(W = 512, H = 512, withBelly = true) {
  const rowsU = 8, colsV = 16;
  const su = W / rowsU, sv = H / colsV;
  const height = new Float32Array(W * H);
  const col = new Uint8Array(W * H * 4);
  const rough = new Uint8Array(W * H * 4);
  const nrm = new Uint8Array(W * H * 4);
  const tipLen = 0.42;
  for (let y = 0; y < H; y++) {
    const v = y / H;
    const bellyD = Math.abs(v - 0.5);
    const belly = withBelly ? smoothstep(0.155, 0.12, bellyD) : 0;
    const dorsal = withBelly ? Math.max(smoothstep(0.06, 0.0, v), smoothstep(0.94, 1.0, v)) : 0;
    for (let x = 0; x < W; x++) {
      const row = Math.floor(x / su);
      const lx = (x - row * su) / su;
      const off = (row % 2) * 0.5;
      const cyv = y / sv + off;
      const ci = Math.floor(cyv);
      const ly = cyv - ci - 0.5;
      const prow = (row - 1 + rowsU) % rowsU;
      const poff = (prow % 2) * 0.5;
      const pcy = y / sv + poff;
      const pci = Math.floor(pcy);
      const ply = pcy - pci - 0.5;
      const ext = tipLen * (1 - Math.pow(2 * ply, 2));
      let p, lu, sid;
      if (lx < ext) { p = (lx + 1) / (1 + tipLen); lu = ply; sid = hashRC(prow, pci % colsV); }
      else { p = lx / (1 + tipLen); lu = ly; sid = hashRC(row, ci % colsV); }
      const au = Math.abs(lu) * 2;
      let hs = (0.15 + 0.85 * Math.pow(p, 0.75)) * (1 - 0.4 * Math.pow(au, 3));
      hs += 0.07 * Math.exp(-(lu * lu) / 0.008) * p; // 용골(가운데 능선)
      const micro = fbm2(x / 8, y / 8, 3, 5, W / 8) - 0.5;
      hs += micro * 0.05;
      // 배 비늘판
      const pl = (x % (su / 2)) / (su / 2);
      let hb = 0.25 + 0.75 * Math.pow(pl, 0.6);
      hb *= 1 - 0.25 * Math.pow(smoothstep(0.08, 0.155, bellyD), 2);
      hb += micro * 0.04;
      const h = lerp(hs, hb, belly);
      height[y * W + x] = h;

      // 색 (sRGB 0..1)
      const rnd = 0.82 + 0.36 * sid;
      let r = 0.2 * rnd, g = 0.26 * rnd, b = 0.25 * rnd;
      const edge = smoothstep(0.72, 1.0, p) * 0.6;
      r = lerp(r, 0.58, edge); g = lerp(g, 0.48, edge); b = lerp(b, 0.3, edge);
      const shade = 0.75 + 0.25 * p;
      r *= shade; g *= shade; b *= shade;
      // 등줄기: 더 어둡고 청동빛
      r = lerp(r, r * 0.7 + 0.05, dorsal); g = lerp(g, g * 0.65 + 0.03, dorsal); b = lerp(b, b * 0.6, dorsal);
      // 배
      const seam = smoothstep(0.0, 0.1, pl) * smoothstep(1.0, 0.9, pl);
      const br = (0.62 + 0.06 * micro * 10) * (0.55 + 0.45 * seam);
      r = lerp(r, br * 1.0, belly); g = lerp(g, br * 0.84, belly); b = lerp(b, br * 0.6, belly);
      const i = (y * W + x) * 4;
      col[i] = clamp(r) * 255; col[i + 1] = clamp(g) * 255; col[i + 2] = clamp(b) * 255; col[i + 3] = 255;
      const ro = lerp(0.34 + 0.18 * (1 - p) + micro * 0.3, 0.62, belly);
      rough[i] = 255; rough[i + 1] = clamp(ro) * 255; rough[i + 2] = 0; rough[i + 3] = 255;
    }
  }
  heightToNormal(height, W, H, 9.0, nrm);
  return {
    map: dataTex(col, W, H, true),
    normalMap: dataTex(nrm, W, H, false),
    roughnessMap: dataTex(rough, W, H, false),
  };
}

/** 바위용 타일 노멀 맵 */
export function makeRockNormal(W = 256) {
  const H = W;
  const height = new Float32Array(W * H);
  const P = 16;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W * P, v = y / H * P;
    let h = fbm2(u, v, 5, 3, P);
    h += 0.4 * Math.abs(fbm2(u * 2, v * 2, 3, 9, P * 2) - 0.5);
    height[y * W + x] = h;
  }
  const nrm = new Uint8Array(W * H * 4);
  heightToNormal(height, W, H, 6.0, nrm);
  return dataTex(nrm, W, H, false);
}

/** 구름 퍼프 아틀라스 2×2. A = 불투명도, R = 두께 */
export function makePuffAtlas(S = 512) {
  const data = new Uint8Array(S * S * 4);
  const C = S / 2;
  const rand = rng(1234);
  for (let cell = 0; cell < 4; cell++) {
    const ox = (cell % 2) * C, oy = Math.floor(cell / 2) * C;
    const blobs = [];
    const nb = 6 + Math.floor(rand() * 4);
    for (let k = 0; k < nb; k++) {
      blobs.push([(rand() - 0.5) * 0.55, (rand() - 0.5) * 0.3 + 0.02, 0.16 + rand() * 0.16]);
    }
    for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) {
      const px = x / C - 0.5, py = 0.5 - y / C; // py 위쪽 +
      let d = 0;
      for (const [bx, by, br] of blobs) {
        const dx = px - bx, dy = py - by;
        d += Math.exp(-(dx * dx + dy * dy) / (br * br));
      }
      d *= smoothstep(-0.36, -0.12, py); // 평평한 아랫면
      const n = fbm2(x / 22 + cell * 9, y / 22, 5, 77 + cell);
      const n2 = fbm2(x / 9 + cell * 5, y / 9, 4, 91 + cell);
      const dens = d * (0.3 + 1.0 * n) - (n2 - 0.5) * 0.35;
      const edge = smoothstep(0.5, 0.4, Math.max(Math.abs(px), Math.abs(py)));
      const a = Math.pow(smoothstep(0.28, 1.1, dens), 1.3) * edge;
      const i = ((oy + y) * S + (ox + x)) * 4;
      data[i] = clamp(dens / 1.8) * 255;
      data[i + 1] = clamp(n) * 255;
      data[i + 2] = 0;
      data[i + 3] = clamp(a) * 255;
    }
  }
  const t = new THREE.DataTexture(data, S, S, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

/** 서리 낀 바위: 알베도 + 노멀 */
export function makeFrostTextures(W = 512) {
  const H = W;
  const col = new Uint8Array(W * H * 4);
  const height = new Float32Array(W * H);
  const rand = rng(99);
  const frost = new Float32Array(W * H);
  // 결정 바늘
  for (let k = 0; k < 2600; k++) {
    const x0 = rand() * W, y0 = rand() * H;
    const ang = rand() * Math.PI * 2;
    const len = 2 + rand() * 9;
    const br = 0.5 + rand() * 0.5;
    for (let s = 0; s <= len; s += 0.5) {
      const x = Math.floor(x0 + Math.cos(ang) * s + W) % W;
      const y = Math.floor(y0 + Math.sin(ang) * s + H) % H;
      frost[y * W + x] = Math.max(frost[y * W + x], br * (1 - s / (len + 1) * 0.5));
    }
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W * 8, v = y / H * 8;
    const n = fbm2(u, v, 5, 21, 8);
    const cover = smoothstep(0.38, 0.62, fbm2(u * 0.7, v * 0.7, 4, 51, 8 * 0.7)) * 0.8 + 0.2;
    const speck = vnoise2(x * 0.9, y * 0.9, 61, 0);
    const f = clamp(frost[y * W + x] * cover + smoothstep(0.82, 0.98, speck) * cover * 0.8);
    height[y * W + x] = n * 0.6 + f * 0.6;
    const rock = 0.09 + 0.12 * n;
    const r = lerp(rock * 1.05, 0.86, f), g = lerp(rock, 0.9, f), b = lerp(rock * 0.95, 0.98, f);
    const i = (y * W + x) * 4;
    col[i] = clamp(r) * 255; col[i + 1] = clamp(g) * 255; col[i + 2] = clamp(b) * 255; col[i + 3] = 255;
  }
  const nrm = new Uint8Array(W * H * 4);
  heightToNormal(height, W, H, 5.0, nrm);
  return { map: dataTex(col, W, H, true), normalMap: dataTex(nrm, W, H, false) };
}
