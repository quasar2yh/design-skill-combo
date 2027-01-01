// SDF 조각용 수학 도구 + 메셔(surface nets) + 압축 저장기
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';

export const { abs, min, max, hypot, sqrt, sin, cos, atan2, floor, PI, exp, sign } = Math;
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// ---------------------------------------------------------------- primitives
export const smin = (a, b, k) => {
  const h = max(k - abs(a - b), 0) / k;
  return min(a, b) - h * h * k * 0.25;
};
export const smax = (a, b, k) => {
  const h = max(k - abs(a - b), 0) / k;
  return max(a, b) + h * h * k * 0.25;
};
export const sph = (x, y, z, r) => sqrt(x * x + y * y + z * z) - r;
export const ell = (x, y, z, a, b, c) => {
  const px = x / a,
    py = y / b,
    pz = z / c;
  const k0 = sqrt(px * px + py * py + pz * pz);
  if (k0 < 1e-6) return -min(a, b, c);
  const qx = px / a,
    qy = py / b,
    qz = pz / c;
  return (k0 * (k0 - 1)) / sqrt(qx * qx + qy * qy + qz * qz);
};
export const box = (x, y, z, a, b, c, r = 0) => {
  const qx = abs(x) - a + r,
    qy = abs(y) - b + r,
    qz = abs(z) - c + r;
  const ox = max(qx, 0),
    oy = max(qy, 0),
    oz = max(qz, 0);
  return sqrt(ox * ox + oy * oy + oz * oz) + min(max(qx, qy, qz), 0) - r;
};
export const box2 = (x, y, a, b, r = 0) => {
  const qx = abs(x) - a + r,
    qy = abs(y) - b + r;
  const ox = max(qx, 0),
    oy = max(qy, 0);
  return sqrt(ox * ox + oy * oy) + min(max(qx, qy), 0) - r;
};
export const cap = (x, y, z, ax, ay, az, bx, by, bz, ra, rb = ra) => {
  const dx = bx - ax,
    dy = by - ay,
    dz = bz - az;
  const px = x - ax,
    py = y - ay,
    pz = z - az;
  const h = clamp((px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz));
  return hypot(px - dx * h, py - dy * h, pz - dz * h) - mix(ra, rb, h);
};
/** z축 방향 원판 */
export const discZ = (x, y, z, r, h, rd = 0) => {
  const dx = hypot(x, y) - r + rd,
    dz = abs(z) - h + rd;
  return min(max(dx, dz), 0) + hypot(max(dx, 0), max(dz, 0)) - rd;
};
/** y축 방향 원판 */
export const discY = (x, y, z, r, h, rd = 0) => discZ(x, z, y, r, h, rd);
export const torZ = (x, y, z, R, r) => hypot(hypot(x, y) - R, z) - r;
export const torY = (x, y, z, R, r) => hypot(hypot(x, z) - R, y) - r;

// ---------------------------------------------------------------- noise
const H = (x, y, z) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 0x5bd1e995);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};
export const hash3 = H;
export const vnoise = (x, y, z) => {
  const ix = floor(x),
    iy = floor(y),
    iz = floor(z);
  let fx = x - ix,
    fy = y - iy,
    fz = z - iz;
  fx = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
  fy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  fz = fz * fz * fz * (fz * (fz * 6 - 15) + 10);
  const a = mix(mix(H(ix, iy, iz), H(ix + 1, iy, iz), fx), mix(H(ix, iy + 1, iz), H(ix + 1, iy + 1, iz), fx), fy);
  const b = mix(mix(H(ix, iy, iz + 1), H(ix + 1, iy, iz + 1), fx), mix(H(ix, iy + 1, iz + 1), H(ix + 1, iy + 1, iz + 1), fx), fy);
  return mix(a, b, fz) * 2 - 1;
};
export const fbm = (x, y, z, o = 4) => {
  let s = 0,
    a = 0.5;
  for (let i = 0; i < o; i++) {
    s += a * vnoise(x, y, z);
    x = x * 2.03 + 11.3;
    y = y * 2.03 + 5.7;
    z = z * 2.03 + 3.1;
    a *= 0.5;
  }
  return s;
};

// ---------------------------------------------------------------- mesher
/** sdf 의 영점면을 격자 간격 h 로 메시화한다. */
export function surfaceNets(sdf, [x0, y0, z0, x1, y1, z1], h, slack = 1.7) {
  const nx = Math.ceil((x1 - x0) / h) + 1,
    ny = Math.ceil((y1 - y0) / h) + 1,
    nz = Math.ceil((z1 - z0) / h) + 1;
  const val = new Float32Array(nx * ny * nz);
  const B = 6,
    rad = (sqrt(3) / 2) * (B + 1) * h * slack;
  const at = (i, j, k) => i + nx * (j + ny * k);
  const active = [];
  for (let bk = 0; bk < nz; bk += B)
    for (let bj = 0; bj < ny; bj += B)
      for (let bi = 0; bi < nx; bi += B) {
        const c = sdf(x0 + (bi + B / 2) * h, y0 + (bj + B / 2) * h, z0 + (bk + B / 2) * h);
        const far = abs(c) > rad;
        if (!far) active.push(bi, bj, bk);
        for (let k = bk; k < min(bk + B, nz); k++)
          for (let j = bj; j < min(bj + B, ny); j++)
            for (let i = bi; i < min(bi + B, nx); i++) val[at(i, j, k)] = far ? c : sdf(x0 + i * h, y0 + j * h, z0 + k * h);
      }
  const vid = new Int32Array(nx * ny * nz).fill(-1);
  const pos = [],
    idx = [];
  const C = [
    [0, 0, 0],
    [1, 0, 0],
    [0, 1, 0],
    [1, 1, 0],
    [0, 0, 1],
    [1, 0, 1],
    [0, 1, 1],
    [1, 1, 1],
  ];
  const E = [
    [0, 1],
    [2, 3],
    [4, 5],
    [6, 7],
    [0, 2],
    [1, 3],
    [4, 6],
    [5, 7],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
  ];
  const v = new Float64Array(8);
  const eachActive = (fn) => {
    for (let a = 0; a < active.length; a += 3)
      for (let k = max(active[a + 2] - 1, 0); k < min(active[a + 2] + B, nz - 1); k++)
        for (let j = max(active[a + 1] - 1, 0); j < min(active[a + 1] + B, ny - 1); j++)
          for (let i = max(active[a] - 1, 0); i < min(active[a] + B, nx - 1); i++) fn(i, j, k);
  };
  eachActive((i, j, k) => {
    const id = at(i, j, k);
    if (vid[id] >= 0) return;
    let m = 0;
    for (let c = 0; c < 8; c++) {
      v[c] = val[at(i + C[c][0], j + C[c][1], k + C[c][2])];
      if (v[c] < 0) m |= 1 << c;
    }
    if (m === 0 || m === 255) return;
    let sx = 0,
      sy = 0,
      sz = 0,
      n = 0;
    for (const [a, b] of E) {
      if (v[a] < 0 === v[b] < 0) continue;
      const t = v[a] / (v[a] - v[b]);
      sx += mix(C[a][0], C[b][0], t);
      sy += mix(C[a][1], C[b][1], t);
      sz += mix(C[a][2], C[b][2], t);
      n++;
    }
    vid[id] = pos.length / 3;
    pos.push(x0 + (i + sx / n) * h, y0 + (j + sy / n) * h, z0 + (k + sz / n) * h);
  });
  const done = new Uint8Array(nx * ny * nz);
  eachActive((i, j, k) => {
    const id = at(i, j, k);
    if (done[id]) return;
    done[id] = 1;
    if (i < 1 || j < 1 || k < 1) return;
    const s = val[id] < 0;
    const quad = (a, b, c, d, flip) => {
      if (a < 0 || b < 0 || c < 0 || d < 0) return;
      if (flip) idx.push(a, c, b, a, d, c);
      else idx.push(a, b, c, a, c, d);
    };
    if (s !== val[at(i + 1, j, k)] < 0) quad(vid[at(i, j - 1, k - 1)], vid[at(i, j, k - 1)], vid[at(i, j, k)], vid[at(i, j - 1, k)], !s);
    if (s !== val[at(i, j + 1, k)] < 0) quad(vid[at(i - 1, j, k - 1)], vid[at(i - 1, j, k)], vid[at(i, j, k)], vid[at(i, j, k - 1)], !s);
    if (s !== val[at(i, j, k + 1)] < 0) quad(vid[at(i - 1, j - 1, k)], vid[at(i, j - 1, k)], vid[at(i, j, k)], vid[at(i - 1, j, k)], !s);
  });
  return { pos: new Float32Array(pos), idx: new Uint32Array(idx) };
}

const grad = (sdf, x, y, z, e, out) => {
  const a = sdf(x + e, y - e, z - e),
    b = sdf(x - e, y - e, z + e),
    c = sdf(x - e, y + e, z - e),
    d = sdf(x + e, y + e, z + e);
  out[0] = (a - b - c + d) / (4 * e);
  out[1] = (-a - b + c + d) / (4 * e);
  out[2] = (-a + b - c + d) / (4 * e);
  return (a + b + c + d) / 4;
};

/** 메시화 → 표면 투영 → 단순화 → 법선/차폐/곡률/재질 계산 */
export async function build(name, sdf, bounds, h, { target, mat = () => 0, slack, aoScale = 1, err = 0.004, nEps = 0.6, snap = 3 }) {
  await MeshoptSimplifier.ready;
  const t0 = performance.now();
  const m = surfaceNets(sdf, bounds, h, slack);
  const n = m.pos.length / 3,
    g = [0, 0, 0];
  const nor = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    let x = m.pos[i * 3],
      y = m.pos[i * 3 + 1],
      z = m.pos[i * 3 + 2];
    for (let it = 0; it < snap; it++) {
      const d = sdf(x, y, z);
      grad(sdf, x, y, z, h * 0.35, g);
      const l = max(g[0] * g[0] + g[1] * g[1] + g[2] * g[2], 0.2),
        s = clamp(d, -h * 0.5, h * 0.5) / l;
      x -= g[0] * s;
      y -= g[1] * s;
      z -= g[2] * s;
    }
    grad(sdf, x, y, z, h * nEps, g);
    const l = hypot(...g) || 1;
    m.pos[i * 3] = x;
    m.pos[i * 3 + 1] = y;
    m.pos[i * 3 + 2] = z;
    nor[i * 3] = g[0] / l;
    nor[i * 3 + 1] = g[1] / l;
    nor[i * 3 + 2] = g[2] / l;
  }
  let idx = m.idx;
  if (target && idx.length / 3 > target) {
    // 법선과 재질 번호를 속성으로 넘겨 모서리와 상감 경계를 지킨다
    const at = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      at.set(nor.subarray(i * 3, i * 3 + 3), i * 4);
      at[i * 4 + 3] = mat(m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]);
    }
    [idx] = MeshoptSimplifier.simplifyWithAttributes(idx, m.pos, 3, at, 4, [0.4, 0.4, 0.4, 1.5], null, target * 3, err, []);
  }
  const [remap, count] = MeshoptSimplifier.compactMesh(idx);
  const P = new Float32Array(count * 3),
    N = new Float32Array(count * 3);
  for (let i = 0; i < n; i++) {
    const r = remap[i];
    if (r === 0xffffffff) continue;
    for (let c = 0; c < 3; c++) {
      P[r * 3 + c] = m.pos[i * 3 + c];
      N[r * 3 + c] = nor[i * 3 + c];
    }
  }
  // 차폐(AO)와 곡률
  const A = new Uint8Array(count),
    K = new Uint8Array(count),
    M = new Uint8Array(count);
  const dirs = [];
  for (let i = 0; i < 14; i++) {
    const t = (i + 0.5) / 14,
      ph = i * 2.39996;
    const s = sqrt(1 - t * t);
    dirs.push([s * cos(ph), s * sin(ph), t]);
  }
  for (let i = 0; i < count; i++) {
    const x = P[i * 3],
      y = P[i * 3 + 1],
      z = P[i * 3 + 2],
      nx = N[i * 3],
      ny = N[i * 3 + 1],
      nz = N[i * 3 + 2];
    const up = abs(ny) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    let tx = up[1] * nz - up[2] * ny,
      ty = up[2] * nx - up[0] * nz,
      tz = up[0] * ny - up[1] * nx;
    const tl = hypot(tx, ty, tz);
    tx /= tl;
    ty /= tl;
    tz /= tl;
    const bx = ny * tz - nz * ty,
      by = nz * tx - nx * tz,
      bz = nx * ty - ny * tx;
    let occ = 0;
    for (const [a, b, c] of dirs) {
      const dx = tx * a + bx * b + nx * c,
        dy = ty * a + by * b + ny * c,
        dz = tz * a + bz * b + nz * c;
      let vis = 1;
      for (const s of [0.06, 0.16, 0.36, 0.75]) {
        const q = s * aoScale;
        vis = min(vis, clamp((sdf(x + dx * q, y + dy * q, z + dz * q) / (q * max(c, 0.25))) * 1.1 + 0.05));
      }
      occ += vis * (0.35 + c);
    }
    A[i] = clamp(occ / (14 * 0.85)) * 255;
    const e = h * 2.2;
    const lap =
      sdf(x + tx * e, y + ty * e, z + tz * e) +
      sdf(x - tx * e, y - ty * e, z - tz * e) +
      sdf(x + bx * e, y + by * e, z + bz * e) +
      sdf(x - bx * e, y - by * e, z - bz * e);
    K[i] = clamp(0.5 + (lap / (4 * e)) * 1.4) * 255;
    M[i] = mat(x, y, z);
  }
  console.log(`  ${name}: ${n} → ${count} 정점, ${idx.length / 3} 삼각형, ${((performance.now() - t0) / 1000).toFixed(1)}s`);
  return { name, P, N, A, K, M, idx };
}

// ---------------------------------------------------------------- packer
const octEnc = (x, y, z) => {
  const s = abs(x) + abs(y) + abs(z);
  let u = x / s,
    v = y / s;
  if (z < 0) {
    const a = (1 - abs(v)) * (u >= 0 ? 1 : -1),
      b = (1 - abs(u)) * (v >= 0 ? 1 : -1);
    u = a;
    v = b;
  }
  return [u, v];
};
/** 여러 메시를 하나의 압축 바이너리로 묶는다 (meshopt 코덱). */
export async function pack(meshes) {
  await MeshoptEncoder.ready;
  const head = [],
    chunks = [];
  let off = 0;
  const push = (u8) => {
    const o = off;
    chunks.push(u8);
    off += u8.length;
    const pad = (4 - (off % 4)) % 4;
    if (pad) {
      chunks.push(new Uint8Array(pad));
      off += pad;
    }
    return [o, u8.length];
  };
  for (const m of meshes) {
    const n = m.P.length / 3,
      lo = [1e9, 1e9, 1e9],
      hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < n * 3; i++) {
      lo[i % 3] = min(lo[i % 3], m.P[i]);
      hi[i % 3] = max(hi[i % 3], m.P[i]);
    }
    const [remap] = MeshoptEncoder.reorderMesh(m.idx, true, true);
    const S = 16,
      vb = new Uint8Array(n * S),
      dv = new DataView(vb.buffer);
    for (let i = 0; i < n; i++) {
      const o = remap[i] * S;
      for (let c = 0; c < 3; c++) dv.setUint16(o + c * 2, Math.round(((m.P[i * 3 + c] - lo[c]) / (hi[c] - lo[c])) * 65535), true);
      vb[o + 6] = m.A[i];
      vb[o + 7] = m.K[i];
      const [u, v] = octEnc(m.N[i * 3], m.N[i * 3 + 1], m.N[i * 3 + 2]);
      dv.setInt16(o + 8, Math.round(u * 2047) * 16, true);
      dv.setInt16(o + 10, Math.round(v * 2047) * 16, true);
      if (m.M[i]) vb[o + 11 + m.M[i]] = 255; // 재질 1~4 는 각자 채널로 (경계 보간용)
    }
    const [vo, vl] = push(MeshoptEncoder.encodeVertexBuffer(vb, n, S));
    const [io, il] = push(
      MeshoptEncoder.encodeIndexBuffer(new Uint8Array(m.idx.buffer, m.idx.byteOffset, m.idx.byteLength), m.idx.length, 4),
    );
    head.push({ name: m.name, n, i: m.idx.length, lo, size: hi.map((h, c) => h - lo[c]), vo, vl, io, il });
  }
  const json = new TextEncoder().encode(JSON.stringify(head));
  const jl = Math.ceil(json.length / 4) * 4;
  const out = new Uint8Array(4 + jl + off).fill(32);
  new DataView(out.buffer).setUint32(0, jl, true);
  out.set(json, 4);
  let p = 4 + jl;
  for (const c of chunks) {
    out.set(c, p);
    p += c.length;
  }
  return out;
}
