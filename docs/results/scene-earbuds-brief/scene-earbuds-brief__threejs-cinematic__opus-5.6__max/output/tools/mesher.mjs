// Small SDF toolbox, sparse surface-nets mesher, lathe and loft helpers (offline only).

/* ---------- SDF helpers ---------- */
// quartic smooth minimum: curvature-continuous blends, no kink in the reflections
export function smin(a, b, k) {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * h * (4 - h) * k * (1 / 16);
}
export const smax = (a, b, k) => -smin(-a, -b, k);
// intersection with a "squircle" fillet of radius r (p > 2 => curvature starts from zero)
export function rmax(a, b, r, p = 2.5) {
  const u = Math.max(r + a, 0), v = Math.max(r + b, 0);
  return Math.min(Math.max(a, b), -r) + Math.pow(Math.pow(u, p) + Math.pow(v, p), 1 / p);
}
export function ellipsoid(x, y, z, a, b, c) {
  const k0 = Math.hypot(x / a, y / b, z / c), k1 = Math.hypot(x / (a * a), y / (b * b), z / (c * c));
  return k1 < 1e-9 ? -Math.min(a, b, c) : (k0 * (k0 - 1)) / k1;
}
// capsule with two radii, axis along -y from the big end
export function unevenCapsule(x, y, r1, r2, h) {
  x = Math.abs(x);
  const b = (r1 - r2) / h, a = Math.sqrt(1 - b * b), k = -b * x + a * y;
  if (k < 0) return Math.hypot(x, y) - r1;
  if (k > a * h) return Math.hypot(x, y - h) - r2;
  return x * a + y * b - r1;
}
export function roundCone(p, a, b, r1, r2) {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2];
  const l2 = bx * bx + by * by + bz * bz, rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2;
  const px = p[0] - a[0], py = p[1] - a[1], pz = p[2] - a[2];
  const y = px * bx + py * by + pz * bz, z = y - l2;
  const qx = px * l2 - bx * y, qy = py * l2 - by * y, qz = pz * l2 - bz * y;
  const x2 = qx * qx + qy * qy + qz * qz, y2 = y * y * l2, z2 = z * z * l2;
  const k = Math.sign(rr) * rr * rr * x2;
  if (Math.sign(z) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - r2;
  if (Math.sign(y) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - r1;
  return (Math.sqrt(x2 * a2 * il2) + y * rr) * il2 - r1;
}

/* ---------- mesher ---------- */
export function gradient(f, x, y, z, e = 0.01) {
  return [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)].map((v) => v / (2 * e));
}

export function polygonize(f, min, max, h, { lip = 1.25, newton = 5 } = {}) {
  const n = [0, 1, 2].map((i) => Math.ceil((max[i] - min[i]) / h));
  const B = 8, [nx, ny, nz] = n;
  const key = (i, j, k) => i + nx * (j + ny * k);
  const cells = new Map(); // cell -> [vertex index, corner mask]
  const verts = [];
  const half = B * h * 0.5, R = half * Math.sqrt(3) * lip + h;
  const S = B + 1, val = new Float64Array(S * S * S);
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let bz = 0; bz < nz; bz += B) for (let by = 0; by < ny; by += B) for (let bx = 0; bx < nx; bx += B) {
    const ox = min[0] + bx * h, oy = min[1] + by * h, oz = min[2] + bz * h;
    if (Math.abs(f(ox + half, oy + half, oz + half)) > R) continue;
    let q = 0, neg = 0;
    for (let k = 0; k < S; k++) for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const v = f(ox + i * h, oy + j * h, oz + k * h);
      val[q++] = v; if (v < 0) neg++;
    }
    if (neg === 0 || neg === q) continue;
    for (let k = 0; k < B; k++) for (let j = 0; j < B; j++) for (let i = 0; i < B; i++) {
      const c = [];
      let mask = 0;
      for (let t = 0; t < 8; t++) {
        const v = val[(i + (t & 1)) + S * ((j + ((t >> 1) & 1)) + S * (k + (t >> 2)))];
        c.push(v); if (v < 0) mask |= 1 << t;
      }
      if (mask === 0 || mask === 255) continue;
      let sx = 0, sy = 0, sz = 0, m = 0;
      for (const [a, b] of E) {
        if (((mask >> a) & 1) === ((mask >> b) & 1)) continue;
        const t = c[a] / (c[a] - c[b]);
        sx += (a & 1) + t * ((b & 1) - (a & 1));
        sy += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1));
        sz += (a >> 2) + t * ((b >> 2) - (a >> 2));
        m++;
      }
      let x = ox + (i + sx / m) * h, y = oy + (j + sy / m) * h, z = oz + (k + sz / m) * h;
      const x0 = x, y0 = y, z0 = z;
      for (let t = 0; t < newton; t++) {
        const d = f(x, y, z), g = gradient(f, x, y, z, h * 0.15), l = g[0] * g[0] + g[1] * g[1] + g[2] * g[2];
        if (l < 1e-8) break;
        const s = Math.max(-h * 0.5, Math.min(h * 0.5, d / l));
        x -= g[0] * s; y -= g[1] * s; z -= g[2] * s;
      }
      if (Math.hypot(x - x0, y - y0, z - z0) > h * 1.2) { x = x0; y = y0; z = z0; }
      cells.set(key(bx + i, by + j, bz + k), [verts.length / 3, mask]);
      verts.push(x, y, z);
    }
  }
  const idx = [];
  const P = (i) => [verts[i * 3], verts[i * 3 + 1], verts[i * 3 + 2]];
  const d2 = (a, b) => { const p = P(a), q = P(b); return (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; };
  const quad = (a, b, c, d, flip) => {
    if (flip) [b, d] = [d, b];
    if (d2(a, c) <= d2(b, d)) idx.push(a, b, c, a, c, d); else idx.push(a, b, d, b, c, d);
  };
  for (const [kk, [v, mask]] of cells) {
    const i = kk % nx, j = Math.floor(kk / nx) % ny, k = Math.floor(kk / (nx * ny));
    const s0 = mask & 1;
    const g = (a, b, c) => cells.get(key(a, b, c))?.[0];
    if (j > 0 && k > 0 && s0 !== ((mask >> 1) & 1)) { const a = g(i, j - 1, k - 1), b = g(i, j, k - 1), d = g(i, j - 1, k); if (a !== undefined && b !== undefined && d !== undefined) quad(a, b, v, d, !s0); }
    if (i > 0 && k > 0 && s0 !== ((mask >> 2) & 1)) { const a = g(i - 1, j, k - 1), b = g(i - 1, j, k), d = g(i, j, k - 1); if (a !== undefined && b !== undefined && d !== undefined) quad(a, b, v, d, !s0); }
    if (i > 0 && j > 0 && s0 !== ((mask >> 4) & 1)) { const a = g(i - 1, j - 1, k), b = g(i, j - 1, k), d = g(i - 1, j, k); if (a !== undefined && b !== undefined && d !== undefined) quad(a, b, v, d, !s0); }
  }
  return { pos: new Float32Array(verts), idx: new Uint32Array(idx) };
}

export function normalsFromSdf(f, pos, e = 0.012) {
  const n = new Float32Array(pos.length);
  for (let i = 0; i < pos.length; i += 3) {
    const g = gradient(f, pos[i], pos[i + 1], pos[i + 2], e), l = Math.hypot(...g) || 1;
    n[i] = g[0] / l; n[i + 1] = g[1] / l; n[i + 2] = g[2] / l;
  }
  return n;
}

// lathe around +Y from a closed or open profile of [r, h] points (Catmull-Rom resampled)
export function lathe(points, { seg = 96, sub = 6, closed = false, sx = 1, sz = 1 } = {}) {
  const pts = [], N = points.length, at = (i) => closed ? points[(i + N) % N] : points[Math.max(0, Math.min(N - 1, i))];
  const end = closed ? N : N - 1;
  for (let i = 0; i < end; i++) for (let s = 0; s < sub; s++) {
    const t = s / sub, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    pts.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)));
  }
  if (!closed) pts.push(at(N - 1)); else pts.push(pts[0].slice());
  const M = pts.length, pos = [], nor = [], idx = [];
  for (let i = 0; i < M; i++) {
    const a = closed && i === 0 ? pts[M - 2] : pts[Math.max(0, i - 1)], b = closed && i === M - 1 ? pts[1] : pts[Math.min(M - 1, i + 1)];
    let tr = b[0] - a[0], th = b[1] - a[1]; const l = Math.hypot(tr, th) || 1; tr /= l; th /= l;
    for (let j = 0; j <= seg; j++) {
      const w = (j / seg) * Math.PI * 2, c = Math.cos(w), s = Math.sin(w), r = Math.max(pts[i][0], 0);
      pos.push(r * c * sx, pts[i][1], r * s * sz);
      // the profile runs outward from the axis, so (-th, tr) points out of the solid
      let nx = (-th * c) / sx, ny = tr, nz = (-th * s) / sz;
      if (pts[i][0] < 1e-6) { nx = nz = 0; ny = ny >= 0 ? 1 : -1; } // pole: exactly along the axis
      const q = Math.hypot(nx, ny, nz) || 1;
      nor.push(nx / q, ny / q, nz / q);
    }
  }
  const W = seg + 1;
  for (let i = 0; i < M - 1; i++) for (let j = 0; j < seg; j++) {
    const a = i * W + j, b = a + 1, c = a + W, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), idx: new Uint32Array(idx) };
}

// loft: `cols` columns closed around, one row per entry of `rowList`; point(s, row) -> [x, y, z]
export function grid(cols, rowList, point, { pole = null, poleEnd = null } = {}) {
  const R = rowList.length, pos = [], nor = [], idx = [], e = 1e-3, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const P = rowList.map((r) => Array.from({ length: cols + 1 }, (_, j) => point((j % cols) / cols, r)));
  const same = (a, b) => Math.hypot(...sub(a, b)) < 1e-7;
  for (let i = 0; i < R; i++) for (let j = 0; j <= cols; j++) {
    const s = (j % cols) / cols, p = P[i][j], ds = sub(point(s + e, rowList[i]), point(s - e, rowList[i]));
    let up = i; while (up > 0 && same(P[up][j], p)) up--; let dn = i; while (dn < R - 1 && same(P[dn][j], p)) dn++;
    // central difference across the rows, weighted so uneven row spacing does not tilt the normal
    const a = i > 0 ? sub(p, P[i - 1][j]) : null, b = i < R - 1 ? sub(P[i + 1][j], p) : null, la = a ? Math.hypot(...a) : 0, lb = b ? Math.hypot(...b) : 0;
    let t = !a || la < 1e-7 ? b : !b || lb < 1e-7 ? a : [0, 1, 2].map((k) => (a[k] / la) * lb + (b[k] / lb) * la);
    let n = [ds[1] * t[2] - ds[2] * t[1], ds[2] * t[0] - ds[0] * t[2], ds[0] * t[1] - ds[1] * t[0]], l = Math.hypot(...n);
    if (i === 0 && pole) { n = pole.slice(); l = 1; } else if (i === R - 1 && poleEnd) { n = poleEnd.slice(); l = 1; }
    pos.push(...p); nor.push(n[0] / (l || 1), n[1] / (l || 1), n[2] / (l || 1));
  }
  // one sign for the whole loft (poles already point outward)
  const W = cols + 1;
  if (pole) { const o = [nor[W * 3], nor[W * 3 + 1], nor[W * 3 + 2]], d = o[0] * pole[0] + o[1] * pole[1] + o[2] * pole[2]; if (d < 0) for (let i = W * 3; i < (R - (poleEnd ? 1 : 0)) * W * 3; i++) nor[i] = -nor[i]; }
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < cols; j++) {
    const a = i * W + j, b = a + 1, c = a + W, d = c + 1;
    if (!same(P[i][j], P[i][j + 1])) idx.push(a, c, b);
    if (!same(P[i + 1][j], P[i + 1][j + 1])) idx.push(b, c, d);
  }
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), idx: new Uint32Array(idx) };
}
