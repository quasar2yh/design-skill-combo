// 거리장(SDF)으로 빚은 형태를 삼각형으로 바꾼다. 인물을 외부 모델 없이 만들기 위한 도구.

export const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
export const smax = (a, b, k) => -smin(-a, -b, k);
export const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const sstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// 굵기가 변하는 캡슐
export function cap(x, y, z, a, b, r0, r1) {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2];
  const px = x - a[0], py = y - a[1], pz = z - a[2];
  const t = clamp01((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz));
  return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (r0 + (r1 - r0) * t);
}
export function ell(x, y, z, c, r) {
  const px = x - c[0], py = y - c[1], pz = z - c[2];
  const k0 = Math.hypot(px / r[0], py / r[1], pz / r[2]);
  const k1 = Math.hypot(px / (r[0] * r[0]), py / (r[1] * r[1]), pz / (r[2] * r[2]));
  return k1 < 1e-9 ? -Math.min(r[0], r[1], r[2]) : (k0 * (k0 - 1)) / k1;
}
export function rbox(x, y, z, c, h, r) {
  const qx = Math.abs(x - c[0]) - h[0] + r, qy = Math.abs(y - c[1]) - h[1] + r, qz = Math.abs(z - c[2]) - h[2] + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
}

const h3 = (x, y, z) => {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 0x5bd1e995);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
// 값 잡음 (-1..1)
export function vnoise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  let u = x - i, v = y - j, w = z - k;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const l = (a, b, t) => a + (b - a) * t;
  return 2 * l(
    l(l(h3(i, j, k), h3(i + 1, j, k), u), l(h3(i, j + 1, k), h3(i + 1, j + 1, k), u), v),
    l(l(h3(i, j, k + 1), h3(i + 1, j, k + 1), u), l(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), u), v), w) - 1;
}

// 표면 그물(surface nets). f 는 거리장, box 는 [x0,y0,z0,x1,y1,z1], h 는 격자 간격
export function polygonize(f, box, h) {
  const nx = Math.ceil((box[3] - box[0]) / h) + 1, ny = Math.ceil((box[4] - box[1]) / h) + 1, nz = Math.ceil((box[5] - box[2]) / h) + 1;
  const D = new Float32Array(nx * ny * nz);
  const at = (i, j, k) => (k * ny + j) * nx + i;
  const S = 4, reach = h * S * 0.5 * 1.7321 * 1.45 + h;
  // 표면에서 먼 덩어리는 건너뛴다
  for (let k = 0; k < nz; k += S) for (let j = 0; j < ny; j += S) for (let i = 0; i < nx; i += S) {
    const cx = box[0] + (i + S * 0.5 - 0.5) * h, cy = box[1] + (j + S * 0.5 - 0.5) * h, cz = box[2] + (k + S * 0.5 - 0.5) * h;
    const c = f(cx, cy, cz), far = Math.abs(c) > reach;
    for (let kk = k; kk < Math.min(nz, k + S); kk++) for (let jj = j; jj < Math.min(ny, j + S); jj++) for (let ii = i; ii < Math.min(nx, i + S); ii++) {
      D[at(ii, jj, kk)] = far ? (c > 0 ? 1 : -1) : f(box[0] + ii * h, box[1] + jj * h, box[2] + kk * h);
    }
  }
  const P = [], N = [], I = [];
  const V = new Int32Array(nx * ny * nz).fill(-1);
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const c = new Float32Array(8);
  const e = h * 0.4;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const b = at(i, j, k);
    let m = 0;
    for (let q = 0; q < 8; q++) {
      c[q] = D[b + (q & 1) + ((q >> 1) & 1) * nx + (q >> 2) * nx * ny];
      if (c[q] < 0) m |= 1 << q;
    }
    if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, n = 0;
    for (const [a, d] of E) {
      if ((c[a] < 0) === (c[d] < 0)) continue;
      const t = c[a] / (c[a] - c[d]);
      const ax = a & 1, ay = (a >> 1) & 1, az = a >> 2;
      x += ax + ((d & 1) - ax) * t; y += ay + (((d >> 1) & 1) - ay) * t; z += az + ((d >> 2) - az) * t;
      n++;
    }
    x = box[0] + (i + x / n) * h; y = box[1] + (j + y / n) * h; z = box[2] + (k + z / n) * h;
    // 기울기를 따라 표면 위로 끌어당긴다
    const d0 = f(x, y, z);
    const gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e);
    const g2 = gx * gx + gy * gy + gz * gz;
    if (g2 > 1e-12) { const s = Math.max(-0.6 * h, Math.min(0.6 * h, d0)) / Math.sqrt(g2); x -= gx * s; y -= gy * s; z -= gz * s; }
    V[b] = P.length / 3;
    P.push(x, y, z);
    const l = Math.sqrt(g2) || 1;
    N.push(gx / l, gy / l, gz / l);
  }
  const quad = (a, b, d, g, flip) => { if (a < 0 || b < 0 || d < 0 || g < 0) return; if (flip) I.push(a, d, b, a, g, d); else I.push(a, b, d, a, d, g); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const b = at(i, j, k), s = D[b] < 0;
    if (s !== D[b + 1] < 0) quad(V[b - nx - nx * ny], V[b - nx * ny], V[b], V[b - nx], !s);
    if (s !== D[b + nx] < 0) quad(V[b - 1 - nx * ny], V[b - 1], V[b], V[b - nx * ny], !s);
    if (s !== D[b + nx * ny] < 0) quad(V[b - 1 - nx], V[b - nx], V[b], V[b - 1], !s);
  }
  return { P, N, I };
}
