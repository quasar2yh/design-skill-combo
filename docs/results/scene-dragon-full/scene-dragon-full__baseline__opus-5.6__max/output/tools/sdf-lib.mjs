// 거리장(SDF) 기본 도형과 Surface Nets 메셔. 용을 "조각"해서 메시로 굽는 데 쓴다.

export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
export const mix = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const smax = (a, b, k) => -smin(-a, -b, k);

export function ellipsoid(x, y, z, cx, cy, cz, rx, ry, rz) {
  x -= cx; y -= cy; z -= cz;
  const ax = x / rx, ay = y / ry, az = z / rz;
  const k0 = Math.sqrt(ax * ax + ay * ay + az * az);
  const bx = ax / rx, by = ay / ry, bz = az / rz;
  const k1 = Math.sqrt(bx * bx + by * by + bz * bz);
  return k1 < 1e-9 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
}

// 두 점을 잇는 축을 따라 늘어난 타원체(근육 덩어리)
export function muscle(x, y, z, a, b, r, over = 1.12) {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, mz = (a[2] + b[2]) / 2;
  let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
  const L = Math.sqrt(ux * ux + uy * uy + uz * uz);
  ux /= L; uy /= L; uz /= L;
  const A = (L / 2) * over;
  const px = x - mx, py = y - my, pz = z - mz;
  const t = px * ux + py * uy + pz * uz;
  const d2 = Math.max(px * px + py * py + pz * pz - t * t, 0);
  const k0 = Math.sqrt((t * t) / (A * A) + d2 / (r * r));
  const k1 = Math.sqrt((t * t) / (A * A * A * A) + d2 / (r * r * r * r));
  return k1 < 1e-9 ? -Math.min(A, r) : (k0 * (k0 - 1)) / k1;
}

// 굵기가 변하는 캡슐
export function roundCone(x, y, z, a, b, r1, r2) {
  const bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2];
  const l2 = bax * bax + bay * bay + baz * baz;
  const rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2;
  const pax = x - a[0], pay = y - a[1], paz = z - a[2];
  const yy = pax * bax + pay * bay + paz * baz;
  const zz = yy - l2;
  const qx = pax * l2 - bax * yy, qy = pay * l2 - bay * yy, qz = paz * l2 - baz * yy;
  const x2 = qx * qx + qy * qy + qz * qz;
  const y2 = yy * yy * l2, z2 = zz * zz * l2;
  const k = Math.sign(rr) * rr * rr * x2;
  if (Math.sign(zz) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - r2;
  if (Math.sign(yy) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - r1;
  return (Math.sqrt(x2 * a2 * il2) + yy * rr) * il2 - r1;
}

// 단면표로 만든 관(목, 몸통, 꼬리, 주둥이). exp는 초타원 지수(2=타원, 클수록 각짐)
export function loft(x, y, z, sample, tmp, z0, z1, exp = 2) {
  const zc = clamp(z, z0, z1);
  sample(zc, tmp);
  const dy = y - tmp[0], rx = tmp[1], ry = dy >= 0 ? tmp[2] : tmp[3];
  const L = Math.sqrt(x * x + dy * dy);
  let q;
  if (exp === 2) q = Math.sqrt((x / rx) * (x / rx) + (dy / ry) * (dy / ry));
  else q = Math.pow(Math.pow(Math.abs(x) / rx, exp) + Math.pow(Math.abs(dy) / ry, exp), 1 / exp);
  let d = q < 1e-4 ? -Math.min(rx, ry) : L * (1 - 1 / q);
  if (z !== zc) { const e = z - zc; d = d > 0 ? Math.sqrt(d * d + e * e) : Math.max(d, Math.abs(e)); }
  return d;
}

// ---- 노이즈(결정적) ----
function h3(i, j, k) {
  let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function vnoise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  let u = x - i, v = y - j, w = z - k;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const L = (a, b, t) => a + (b - a) * t;
  return L(
    L(L(h3(i, j, k), h3(i + 1, j, k), u), L(h3(i, j + 1, k), h3(i + 1, j + 1, k), u), v),
    L(L(h3(i, j, k + 1), h3(i + 1, j, k + 1), u), L(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), u), v), w);
}

// ---- Surface Nets ----
export function surfaceNets(fn, min, max, h, { refine = 3, eps = h * 0.35, lip = 1.6 } = {}) {
  const nx = Math.ceil((max[0] - min[0]) / h) + 1, ny = Math.ceil((max[1] - min[1]) / h) + 1, nz = Math.ceil((max[2] - min[2]) / h) + 1;
  const grid = new Float32Array(nx * ny * nz).fill(1e3);
  const at = (i, j, k) => i + nx * (j + ny * k);
  const B = 6, half = (B * h) / 2, rad = half * Math.sqrt(3) * lip + h;
  let evals = 0;
  for (let k0 = 0; k0 < nz; k0 += B) for (let j0 = 0; j0 < ny; j0 += B) for (let i0 = 0; i0 < nx; i0 += B) {
    const c = fn(min[0] + i0 * h + half, min[1] + j0 * h + half, min[2] + k0 * h + half);
    evals++;
    const i1 = Math.min(i0 + B, nx), j1 = Math.min(j0 + B, ny), k1 = Math.min(k0 + B, nz);
    if (Math.abs(c) > rad) {
      for (let k = k0; k < k1; k++) for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) grid[at(i, j, k)] = c;
    } else {
      for (let k = k0; k < k1; k++) for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { grid[at(i, j, k)] = fn(min[0] + i * h, min[1] + j * h, min[2] + k * h); evals++; }
    }
  }
  const vid = new Int32Array(nx * ny * nz).fill(-1);
  const pos = [];
  const corner = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let mask = 0;
    for (let c = 0; c < 8; c++) { const v = grid[at(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))]; corner[c] = v; if (v < 0) mask |= 1 << c; }
    if (mask === 0 || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (let a = 0; a < 8; a++) for (let ax = 0; ax < 3; ax++) {
      const b = a | (1 << ax);
      if (b === a) continue;
      const va = corner[a], vb = corner[b];
      if (va < 0 === vb < 0) continue;
      const t = va / (va - vb);
      sx += (a & 1) + (ax === 0 ? t : 0); sy += ((a >> 1) & 1) + (ax === 1 ? t : 0); sz += (a >> 2) + (ax === 2 ? t : 0); n++;
    }
    vid[at(i, j, k)] = pos.length / 3;
    pos.push(min[0] + (i + sx / n) * h, min[1] + (j + sy / n) * h, min[2] + (k + sz / n) * h);
  }
  const idx = [];
  const quad = (a, b, c, d, flip) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (flip) { const t = b; b = d; d = t; }
    const dd = (p, q) => { const x = pos[p * 3] - pos[q * 3], y = pos[p * 3 + 1] - pos[q * 3 + 1], z = pos[p * 3 + 2] - pos[q * 3 + 2]; return x * x + y * y + z * z; };
    if (dd(a, c) <= dd(b, d)) idx.push(a, b, c, a, c, d); else idx.push(a, b, d, b, c, d);
  };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const v = grid[at(i, j, k)] < 0;
    if (v !== grid[at(i + 1, j, k)] < 0) quad(vid[at(i, j - 1, k - 1)], vid[at(i, j, k - 1)], vid[at(i, j, k)], vid[at(i, j - 1, k)], !v);
    if (v !== grid[at(i, j + 1, k)] < 0) quad(vid[at(i - 1, j, k - 1)], vid[at(i - 1, j, k)], vid[at(i, j, k)], vid[at(i, j, k - 1)], !v);
    if (v !== grid[at(i, j, k + 1)] < 0) quad(vid[at(i - 1, j - 1, k)], vid[at(i, j - 1, k)], vid[at(i, j, k)], vid[at(i - 1, j, k)], !v);
  }
  const P = new Float32Array(pos), N = new Float32Array(pos.length);
  for (let v = 0; v < P.length; v += 3) {
    let x = P[v], y = P[v + 1], z = P[v + 2], gx = 0, gy = 0, gz = 0;
    for (let it = 0; it <= refine; it++) {
      const d = fn(x, y, z);
      gx = (fn(x + eps, y, z) - fn(x - eps, y, z)) / (2 * eps);
      gy = (fn(x, y + eps, z) - fn(x, y - eps, z)) / (2 * eps);
      gz = (fn(x, y, z + eps) - fn(x, y, z - eps)) / (2 * eps);
      const g2 = gx * gx + gy * gy + gz * gz;
      if (it === refine || g2 < 1e-6) break;
      const s = clamp((d / g2) * 0.9, -h * 0.4, h * 0.4);
      x -= gx * s; y -= gy * s; z -= gz * s;
    }
    // 격자 셀에서 너무 멀어지면 원래 위치 유지
    if (Math.abs(x - P[v]) + Math.abs(y - P[v + 1]) + Math.abs(z - P[v + 2]) < h * 1.5) { P[v] = x; P[v + 1] = y; P[v + 2] = z; }
    const l = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1;
    N[v] = gx / l; N[v + 1] = gy / l; N[v + 2] = gz / l;
  }
  return { pos: P, nrm: N, idx: new Uint32Array(idx), evals };
}
