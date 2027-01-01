// 부호 거리 함수로 빚은 덩어리를 표면 그물(surface nets)로 떠낸다. z 대칭 형태만 다룬다
export const ellipsoid = (c, r) => (x, y, z) => {
  const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k0 = Math.sqrt(a * a + b * b + d * d);
  const e = (x - c[0]) / (r[0] * r[0]), f = (y - c[1]) / (r[1] * r[1]), g = (z - c[2]) / (r[2] * r[2]), k1 = Math.sqrt(e * e + f * f + g * g);
  return k1 < 1e-6 ? -Math.min(r[0], r[1], r[2]) : (k0 * (k0 - 1)) / k1;
};
export const cone = (a, b, r1, r2) => { // 양 끝 굵기가 다른 둥근 막대
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], L2 = bx * bx + by * by + bz * bz;
  return (x, y, z) => {
    const px = x - a[0], py = y - a[1], pz = z - a[2];
    let h = (px * bx + py * by + pz * bz) / L2; h = h < 0 ? 0 : h > 1 ? 1 : h;
    return Math.hypot(px - bx * h, py - by * h, pz - bz * h) - (r1 + (r2 - r1) * h);
  };
};
export const blend = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };

export function netMesh(f, lo, hi, s) {
  const nx = Math.ceil((hi[0] - lo[0]) / s) + 1, ny = Math.ceil((hi[1] - lo[1]) / s) + 1, half = Math.ceil(hi[2] / s) + 1, nz = half * 2 + 1;
  const z0 = -half * s, V = new Float32Array(nx * ny * nz), at = (i, j, k) => (k * ny + j) * nx + i;
  for (let k = half; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const v = f(lo[0] + i * s, lo[1] + j * s, z0 + k * s);
    V[at(i, j, k)] = v; V[at(i, j, 2 * half - k)] = v;
  }
  const P = [], idx = [], map = new Int32Array(nx * ny * nz).fill(-1);
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const c = new Float64Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0;
    for (let q = 0; q < 8; q++) { c[q] = V[at(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]; if (c[q] < 0) m |= 1 << q; }
    if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, n = 0;
    for (const [a, b] of E) {
      if ((c[a] < 0) === (c[b] < 0)) continue;
      const t = c[a] / (c[a] - c[b]);
      x += (a & 1) + t * ((b & 1) - (a & 1)); y += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1)); z += (a >> 2) + t * ((b >> 2) - (a >> 2)); n++;
    }
    map[at(i, j, k)] = P.length / 3;
    P.push(lo[0] + (i + x / n) * s, lo[1] + (j + y / n) * s, z0 + (k + z / n) * s);
  }
  const quad = (a, b, c2, d, flip) => { if (a < 0 || b < 0 || c2 < 0 || d < 0) return; if (flip) idx.push(a, c2, b, b, c2, d); else idx.push(a, b, c2, c2, b, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const v = V[at(i, j, k)] < 0;
    if (v !== V[at(i + 1, j, k)] < 0) quad(map[at(i, j - 1, k - 1)], map[at(i, j, k - 1)], map[at(i, j - 1, k)], map[at(i, j, k)], !v);
    if (v !== V[at(i, j + 1, k)] < 0) quad(map[at(i - 1, j, k - 1)], map[at(i, j, k - 1)], map[at(i - 1, j, k)], map[at(i, j, k)], v);
    if (v !== V[at(i, j, k + 1)] < 0) quad(map[at(i - 1, j - 1, k)], map[at(i, j - 1, k)], map[at(i - 1, j, k)], map[at(i, j, k)], !v);
  }
  const N = new Float32Array(P.length), e = s * 0.6;
  for (let i = 0; i < P.length; i += 3) {
    const x = P[i], y = P[i + 1], z = P[i + 2];
    const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), d = f(x, y, z + e) - f(x, y, z - e), l = Math.hypot(a, b, d) || 1;
    N[i] = a / l; N[i + 1] = b / l; N[i + 2] = d / l;
  }
  return { position: new Float32Array(P), normal: N, index: idx };
}
