// 부호 있는 거리장(SDF) 프리미티브와 surface-nets 메셔. 용 모델을 굽는 오프라인 도구에서만 쓴다.

export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const smin = (a, b, k) => { if (k <= 0) return Math.min(a, b); const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const smax = (a, b, k) => -smin(-a, -b, k);

export function sphere(c, r) {
  const [cx, cy, cz] = c;
  return (x, y, z) => Math.hypot(x - cx, y - cy, z - cz) - r;
}

export function roundCone(a, b, r1, r2) {
  const bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2];
  const l2 = bax * bax + bay * bay + baz * baz;
  const rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2;
  return (x, y, z) => {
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
  };
}

// 회전(rx, ry, rz: 라디안, ZYX 순서)된 타원체
export function ellipsoid(c, r, rot = [0, 0, 0]) {
  const [sx, sy, sz] = rot.map(Math.sin), [cx, cy, cz] = rot.map(Math.cos);
  // R = Rz * Ry * Rx, 역변환은 전치
  const m = [
    cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx,
    sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx,
    -sy, cy * sx, cy * cx,
  ];
  return (x, y, z) => {
    const px = x - c[0], py = y - c[1], pz = z - c[2];
    const lx = m[0] * px + m[3] * py + m[6] * pz;
    const ly = m[1] * px + m[4] * py + m[7] * pz;
    const lz = m[2] * px + m[5] * py + m[8] * pz;
    const ax = lx / r[0], ay = ly / r[1], az = lz / r[2];
    const k0 = Math.hypot(ax, ay, az);
    if (k0 < 1e-6) return -Math.min(r[0], r[1], r[2]);
    const k1 = Math.hypot(ax / r[0], ay / r[1], az / r[2]);
    return (k0 * (k0 - 1)) / k1;
  };
}

// 단조 3차 보간 표 (x 오름차순)
export function table(rows) {
  const n = rows.length, m = rows[0].length - 1;
  const xs = rows.map((r) => r[0]);
  const cols = [];
  for (let c = 0; c < m; c++) {
    const ys = rows.map((r) => r[c + 1]);
    const d = [], t = new Array(n).fill(0);
    for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
    t[0] = d[0]; t[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) t[i] = d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
    cols.push({ ys, t });
  }
  const out = new Array(m);
  return (x) => {
    let i = 0;
    if (x <= xs[0]) { for (let c = 0; c < m; c++) out[c] = cols[c].ys[0]; return out; }
    if (x >= xs[n - 1]) { for (let c = 0; c < m; c++) out[c] = cols[c].ys[n - 1]; return out; }
    while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], s = (x - xs[i]) / h, s2 = s * s, s3 = s2 * s;
    for (let c = 0; c < m; c++) {
      const { ys, t } = cols[c];
      out[c] = (2 * s3 - 3 * s2 + 1) * ys[i] + (s3 - 2 * s2 + s) * h * t[i] + (-2 * s3 + 3 * s2) * ys[i + 1] + (s3 - s2) * h * t[i + 1];
    }
    return out;
  };
}

// ---------------------------------------------------------------- 모델
// prim: { d: fn, k, op: 'add'|'sub'|'int', w: fn(p)->[[bone,w]...], tag }
export class Model {
  constructor(prims, { mirrored = true } = {}) { this.prims = prims; this.mirrored = mirrored; }
  eval(x, y, z, list = this.prims) {
    const ax = this.mirrored ? Math.abs(x) : x;
    let d = 1e9;
    for (let i = 0; i < list.length; i++) {
      const p = list[i], di = p.d(ax, y, z);
      if (p.op === 'sub') d = smax(d, -di, p.k);
      else if (p.op === 'int') d = smax(d, di, p.k);
      else d = smin(d, di, p.k);
    }
    return d;
  }
  grad(x, y, z, e, list) {
    const a = this.eval(x + e, y - e, z - e, list), b = this.eval(x - e, y - e, z + e, list);
    const c = this.eval(x - e, y + e, z - e, list), d = this.eval(x + e, y + e, z + e, list);
    const gx = a - b - c + d, gy = -a - b + c + d, gz = -a + b - c + d;
    const L = Math.hypot(gx, gy, gz) || 1;
    return [gx / L, gy / L, gz / L];
  }
}

// 반쪽(x>=0)만 surface nets 로 추출. box = {min:[y..], max}
export function meshHalf(model, h, box, { keep = null, half = true, lip = 1.6 } = {}) {
  const B = 8;
  // x 노드는 +-h/2 에 놓아 대칭면 정점이 정확히 x=0 에 오게 한다
  const x0 = half ? -h / 2 : box.min[0];
  const org = [x0, box.min[1], box.min[2]];
  const nx = Math.ceil((box.max[0] - org[0]) / h / B) * B + 1;
  const ny = Math.ceil((box.max[1] - org[1]) / h / B) * B + 1;
  const nz = Math.ceil((box.max[2] - org[2]) / h / B) * B + 1;
  const vals = new Float32Array(nx * ny * nz).fill(1e3);
  const id = (i, j, k) => i + nx * (j + ny * k);
  const blocks = new Map();
  const R = Math.sqrt(3) * B * h * 0.5;
  let evals = 0;
  for (let bk = 0; bk < nz - 1; bk += B) for (let bj = 0; bj < ny - 1; bj += B) for (let bi = 0; bi < nx - 1; bi += B) {
    const cx = org[0] + (bi + B / 2) * h, cy = org[1] + (bj + B / 2) * h, cz = org[2] + (bk + B / 2) * h;
    const ax = model.mirrored ? Math.abs(cx) : cx;
    const dists = model.prims.map((p) => p.d(ax, cy, cz));
    const d = model.eval(cx, cy, cz);
    if (Math.abs(d) > R * lip + 0.05) {
      if (d < 0) for (let k = 0; k <= B; k++) for (let j = 0; j <= B; j++) for (let i = 0; i <= B; i++) { const q = id(bi + i, bj + j, bk + k); if (vals[q] === 1e3) vals[q] = d; }
      continue;
    }
    const act = model.prims.filter((p, i) => dists[i] - R * lip < Math.max(d, 0) + R * lip + p.k);
    blocks.set(`${bi},${bj},${bk}`, act);
    for (let k = 0; k <= B; k++) for (let j = 0; j <= B; j++) for (let i = 0; i <= B; i++) {
      const q = id(bi + i, bj + j, bk + k);
      vals[q] = model.eval(org[0] + (bi + i) * h, org[1] + (bj + j) * h, org[2] + (bk + k) * h, act);
      evals++;
    }
  }
  const vmap = new Map();
  const pos = [], nor = [], acts = [];
  const cellVert = (i, j, k) => {
    const key = id(i, j, k);
    const got = vmap.get(key);
    if (got !== undefined) return got;
    // 셀 모서리 교차점 평균
    let sx = 0, sy = 0, sz = 0, n = 0;
    const v = (a, b, c) => vals[id(i + a, j + b, k + c)];
    const edge = (a0, b0, c0, a1, b1, c1) => {
      const v0 = v(a0, b0, c0), v1 = v(a1, b1, c1);
      if ((v0 < 0) === (v1 < 0)) return;
      const t = v0 / (v0 - v1);
      sx += a0 + (a1 - a0) * t; sy += b0 + (b1 - b0) * t; sz += c0 + (c1 - c0) * t; n++;
    };
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { edge(0, a, b, 1, a, b); edge(a, 0, b, a, 1, b); edge(a, b, 0, a, b, 1); }
    let x = org[0] + (i + sx / n) * h, y = org[1] + (j + sy / n) * h, z = org[2] + (k + sz / n) * h;
    const act = blocks.get(`${Math.floor(i / B) * B},${Math.floor(j / B) * B},${Math.floor(k / B) * B}`) || model.prims;
    for (let it = 0; it < 3; it++) {
      const d = model.eval(x, y, z, act), g = model.grad(x, y, z, h * 0.3, act);
      const s = clamp(d, -h * 0.5, h * 0.5) * 0.8;
      x -= g[0] * s; y -= g[1] * s; z -= g[2] * s;
    }
    if (half && i === 0) x = 0;
    const g = model.grad(x, y, z, h * 0.45, act);
    if (half && i === 0) { g[0] = 0; const L = Math.hypot(g[1], g[2]) || 1; g[1] /= L; g[2] /= L; }
    const idx = pos.length / 3;
    pos.push(x, y, z); nor.push(g[0], g[1], g[2]); acts.push(act);
    vmap.set(key, idx);
    return idx;
  };
  const tris = [];
  const quad = (a, b, c, d, flip) => {
    // 짧은 대각선으로 나눈다
    const P = (i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
    const D = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
    const pa = P(a), pb = P(b), pc = P(c), pd = P(d);
    let t = D(pa, pc) < D(pb, pd) ? [a, b, c, a, c, d] : [a, b, d, b, c, d];
    if (flip) t = [t[0], t[2], t[1], t[3], t[5], t[4]];
    tris.push(...t);
  };
  for (const key of blocks.keys()) {
    const [bi, bj, bk] = key.split(',').map(Number);
    for (let k = bk; k < bk + B; k++) for (let j = bj; j < bj + B; j++) for (let i = bi; i < bi + B; i++) {
      const v0 = vals[id(i, j, k)], s0 = v0 < 0;
      if (keep && !keep(org[0] + i * h, org[1] + j * h, org[2] + k * h)) continue;
      if (j > 0 && k > 0 && i + 1 < nx) { const s1 = vals[id(i + 1, j, k)] < 0; if (s0 !== s1 && !(half && i === 0)) quad(cellVert(i, j - 1, k - 1), cellVert(i, j, k - 1), cellVert(i, j, k), cellVert(i, j - 1, k), !s0); }
      if (i > 0 && k > 0 && j + 1 < ny) { const s1 = vals[id(i, j + 1, k)] < 0; if (s0 !== s1) quad(cellVert(i - 1, j, k - 1), cellVert(i - 1, j, k), cellVert(i, j, k), cellVert(i, j, k - 1), !s0); }
      if (i > 0 && j > 0 && k + 1 < nz) { const s1 = vals[id(i, j, k + 1)] < 0; if (s0 !== s1) quad(cellVert(i - 1, j - 1, k), cellVert(i, j - 1, k), cellVert(i, j, k), cellVert(i - 1, j, k), !s0); }
    }
  }
  return { pos, nor, tris, acts, evals };
}
