// 타일링 3D 노이즈 텍스처 (구름 볼륨용, CPU 생성, 시드 고정)
// R: 펄린-워리 (기본 형태), G: 워리 fbm (디테일 침식)
import * as THREE from 'three';
import { rng } from './util.js';

export function makeCloudNoise(size = 64, seed = 7) {
  const rand = rng(seed);
  // 주기 P 의 타일링 그래디언트 노이즈
  const grads = [];
  const makeGrad = (P) => {
    const g = new Float32Array(P * P * P * 3);
    for (let i = 0; i < P * P * P; i++) {
      let x, y, z, l;
      do { x = rand() * 2 - 1; y = rand() * 2 - 1; z = rand() * 2 - 1; l = x * x + y * y + z * z; } while (l > 1 || l < 1e-3);
      l = Math.sqrt(l); g[i * 3] = x / l; g[i * 3 + 1] = y / l; g[i * 3 + 2] = z / l;
    }
    return g;
  };
  const perlin = (x, y, z, P, g) => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const xf = x - xi, yf = y - yi, zf = z - zi;
    const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
    const u = fade(xf), v = fade(yf), w = fade(zf);
    let res = 0;
    const vals = [];
    for (let dz = 0; dz < 2; dz++) for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
      const ix = ((xi + dx) % P + P) % P, iy = ((yi + dy) % P + P) % P, iz = ((zi + dz) % P + P) % P;
      const k = (ix + iy * P + iz * P * P) * 3;
      vals.push(g[k] * (xf - dx) + g[k + 1] * (yf - dy) + g[k + 2] * (zf - dz));
    }
    const l = (a, b, t) => a + (b - a) * t;
    res = l(l(l(vals[0], vals[1], u), l(vals[2], vals[3], u), v), l(l(vals[4], vals[5], u), l(vals[6], vals[7], u), v), w);
    return res;
  };
  const makePts = (P) => { const p = new Float32Array(P * P * P * 3); for (let i = 0; i < p.length; i++) p[i] = rand(); return p; };
  const worley = (x, y, z, P, pts) => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    let best = 9;
    for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const cx = xi + dx, cy = yi + dy, cz = zi + dz;
      const ix = ((cx % P) + P) % P, iy = ((cy % P) + P) % P, iz = ((cz % P) + P) % P;
      const k = (ix + iy * P + iz * P * P) * 3;
      const px = cx + pts[k] - x, py = cy + pts[k + 1] - y, pz = cz + pts[k + 2] - z;
      const d = px * px + py * py + pz * pz;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  };
  const PP = [4, 8, 16];
  const pg = PP.map(makeGrad);
  const WP = [4, 8, 16, 32];
  const wp = WP.map(makePts);
  const data = new Uint8Array(size * size * size * 2);
  for (let z = 0; z < size; z++) for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const fx = x / size, fy = y / size, fz = z / size;
    // 펄린 fbm
    let pf = 0, a = 1, n = 0;
    for (let o = 0; o < 3; o++) { pf += a * perlin(fx * PP[o], fy * PP[o], fz * PP[o], PP[o], pg[o]); n += a; a *= 0.5; }
    pf = pf / n * 0.5 + 0.5; // 0..1
    pf = Math.min(1, Math.max(0, (pf - 0.5) * 1.6 + 0.5));
    // 워리 (뭉게 형태)
    const w0 = 1 - Math.min(1, worley(fx * WP[0], fy * WP[0], fz * WP[0], WP[0], wp[0]) * 1.1);
    const w1 = 1 - Math.min(1, worley(fx * WP[1], fy * WP[1], fz * WP[1], WP[1], wp[1]) * 1.1);
    const w2 = 1 - Math.min(1, worley(fx * WP[2], fy * WP[2], fz * WP[2], WP[2], wp[2]) * 1.1);
    const w3 = 1 - Math.min(1, worley(fx * WP[3], fy * WP[3], fz * WP[3], WP[3], wp[3]) * 1.1);
    const wf = w0 * 0.625 + w1 * 0.25 + w2 * 0.125;
    // 펄린-워리 리맵
    const pw = Math.min(1, Math.max(0, (pf - (1 - wf)) / (1 - (1 - wf) + 1e-4) * 0.5 + pf * 0.5));
    const det = w1 * 0.5 + w2 * 0.3 + w3 * 0.2;
    const i = (x + y * size + z * size * size) * 2;
    data[i] = Math.round(pw * 255);
    data[i + 1] = Math.round(det * 255);
  }
  const tex = new THREE.Data3DTexture(data, size, size, size);
  tex.format = THREE.RGFormat;
  tex.type = THREE.UnsignedByteType;
  tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter;
  tex.wrapS = tex.wrapT = tex.wrapR = THREE.RepeatWrapping;
  tex.unpackAlignment = 1;
  tex.needsUpdate = true;
  return tex;
}
