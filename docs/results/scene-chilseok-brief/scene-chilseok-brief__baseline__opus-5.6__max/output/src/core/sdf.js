// 부호 거리 함수로 빚은 덩어리를 매끈한 메시로 바꾸는 도구 (surface nets)
import { BufferGeometry, BufferAttribute } from 'three';

export const len3 = (x, y, z) => Math.sqrt(x * x + y * y + z * z);

export const sphere = (x, y, z, cx, cy, cz, r) => len3(x - cx, y - cy, z - cz) - r;

/** 타원체 (근사 거리) */
export function ellipsoid(x, y, z, cx, cy, cz, rx, ry, rz) {
  const px = x - cx, py = y - cy, pz = z - cz;
  const k0 = len3(px / rx, py / ry, pz / rz);
  const k1 = len3(px / (rx * rx), py / (ry * ry), pz / (rz * rz));
  return k1 < 1e-9 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
}

/** 두 끝의 굵기가 다른 캡슐 */
export function capsule(x, y, z, ax, ay, az, bx, by, bz, ra, rb = ra) {
  const pax = x - ax, pay = y - ay, paz = z - az;
  const bax = bx - ax, bay = by - ay, baz = bz - az;
  let h = (pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz);
  h = h < 0 ? 0 : h > 1 ? 1 : h;
  return len3(pax - bax * h, pay - bay * h, paz - baz * h) - (ra + (rb - ra) * h);
}

export function box(x, y, z, cx, cy, cz, hx, hy, hz, r = 0) {
  const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r, qz = Math.abs(z - cz) - hz + r;
  return len3(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
}

/** 부드러운 합·차 */
export function smin(a, b, k) {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}
export const smax = (a, b, k) => -smin(-a, -b, k);

/**
 * @param f      (x,y,z) => 거리
 * @param lo,hi  경계 상자
 * @param cell   격자 크기
 * @param paint  (x,y,z,nx,ny,nz) => [r,g,b(, a)]  꼭짓점 색 (선형 공간)
 */
export function meshSDF(f, lo, hi, cell, paint) {
  const nx = Math.ceil((hi[0] - lo[0]) / cell) + 1;
  const ny = Math.ceil((hi[1] - lo[1]) / cell) + 1;
  const nz = Math.ceil((hi[2] - lo[2]) / cell) + 1;
  const g = new Float32Array(nx * ny * nz);
  const at = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0, q = 0; k < nz; k++) {
    const z = lo[2] + k * cell;
    for (let j = 0; j < ny; j++) {
      const y = lo[1] + j * cell;
      for (let i = 0; i < nx; i++, q++) g[q] = f(lo[0] + i * cell, y, z);
    }
  }
  const vid = new Int32Array(nx * ny * nz).fill(-1);
  const pos = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const c = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        let mask = 0;
        for (let n = 0; n < 8; n++) {
          c[n] = g[at(i + (n & 1), j + ((n >> 1) & 1), k + ((n >> 2) & 1))];
          if (c[n] < 0) mask |= 1 << n;
        }
        if (mask === 0 || mask === 255) continue;
        let sx = 0, sy = 0, sz = 0, cnt = 0;
        for (const [a, b] of E) {
          const da = c[a], db = c[b];
          if (da < 0 === db < 0) continue;
          const t = da / (da - db);
          sx += (a & 1) + ((b & 1) - (a & 1)) * t;
          sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t;
          sz += ((a >> 2) & 1) + (((b >> 2) & 1) - ((a >> 2) & 1)) * t;
          cnt++;
        }
        vid[at(i, j, k)] = pos.length / 3;
        pos.push(lo[0] + (i + sx / cnt) * cell, lo[1] + (j + sy / cnt) * cell, lo[2] + (k + sz / cnt) * cell);
      }
  const idx = [];
  const quad = (a, b, d, e, flip) => {
    if (a < 0 || b < 0 || d < 0 || e < 0) return;
    if (flip) idx.push(a, d, b, a, e, d);
    else idx.push(a, b, d, a, d, e);
  };
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const s = g[at(i, j, k)] < 0;
        if (s !== g[at(i + 1, j, k)] < 0)
          quad(vid[at(i, j - 1, k - 1)], vid[at(i, j, k - 1)], vid[at(i, j, k)], vid[at(i, j - 1, k)], !s);
        if (s !== g[at(i, j + 1, k)] < 0)
          quad(vid[at(i - 1, j, k - 1)], vid[at(i - 1, j, k)], vid[at(i, j, k)], vid[at(i, j, k - 1)], !s);
        if (s !== g[at(i, j, k + 1)] < 0)
          quad(vid[at(i - 1, j - 1, k)], vid[at(i, j - 1, k)], vid[at(i, j, k)], vid[at(i - 1, j, k)], !s);
      }
  const n = pos.length / 3;
  const P = Float32Array.from(pos), N = new Float32Array(n * 3), C = new Float32Array(n * 3);
  const h = cell * 0.35;
  for (let v = 0; v < n; v++) {
    let x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2];
    let gx = 0, gy = 0, gz = 0;
    for (let it = 0; it < 2; it++) {
      gx = f(x + h, y, z) - f(x - h, y, z);
      gy = f(x, y + h, z) - f(x, y - h, z);
      gz = f(x, y, z + h) - f(x, y, z - h);
      const l = len3(gx, gy, gz) || 1;
      gx /= l; gy /= l; gz /= l;
      if (it === 0) {
        const d = Math.max(-cell, Math.min(cell, f(x, y, z)));
        x -= gx * d; y -= gy * d; z -= gz * d;
      }
    }
    P[v * 3] = x; P[v * 3 + 1] = y; P[v * 3 + 2] = z;
    N[v * 3] = gx; N[v * 3 + 1] = gy; N[v * 3 + 2] = gz;
    const col = paint ? paint(x, y, z, gx, gy, gz) : [1, 1, 1];
    C[v * 3] = col[0]; C[v * 3 + 1] = col[1]; C[v * 3 + 2] = col[2];
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(P, 3));
  geo.setAttribute('normal', new BufferAttribute(N, 3));
  geo.setAttribute('color', new BufferAttribute(C, 3));
  geo.setIndex(idx);
  return geo;
}
