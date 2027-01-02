// 절차적 지오메트리: 모서리가 깨진 돌덩이, 바위, 뿌리·덩굴 튜브
import * as THREE from 'three';
import { noise3 } from './core.js';

export class Geo {
  constructor() { this.p = []; this.n = []; this.a = []; this.i = []; this.nv = 0; }
  push(pos, nor, mat, idx) { // flat arrays; mat = vec4 per vertex (ao, tint, moss, wet)
    for (let k = 0; k < pos.length; k++) { this.p.push(pos[k]); this.n.push(nor[k]); }
    for (let k = 0; k < mat.length; k++) this.a.push(mat[k]);
    for (let k = 0; k < idx.length; k++) this.i.push(idx[k] + this.nv);
    this.nv += pos.length / 3;
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.n), 3));
    g.setAttribute('aMat', new THREE.BufferAttribute(new Float32Array(this.a), 4));
    g.setIndex(this.nv > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.i), 1) : new THREE.BufferAttribute(new Uint16Array(this.i), 1));
    this.p = this.n = this.a = this.i = null; return g;
  }
}

// welded surface grid of a box, cached per resolution
const tpl = new Map();
function template(nx, ny, nz) {
  const key = nx + ',' + ny + ',' + nz; if (tpl.has(key)) return tpl.get(key);
  const id = new Map(), v = [], q = [];
  const at = (i, j, k) => { const s = i + j * 64 + k * 4096; let r = id.get(s); if (r === undefined) { r = v.length; id.set(s, r); v.push([i, j, k]); } return r; };
  const quad = (a, b, c, d) => q.push(a, b, c, a, c, d);
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { quad(at(i, j, nz), at(i + 1, j, nz), at(i + 1, j + 1, nz), at(i, j + 1, nz)); quad(at(i + 1, j, 0), at(i, j, 0), at(i, j + 1, 0), at(i + 1, j + 1, 0)); }
  for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) { quad(at(nx, j, k + 1), at(nx, j, k), at(nx, j + 1, k), at(nx, j + 1, k + 1)); quad(at(0, j, k), at(0, j, k + 1), at(0, j + 1, k + 1), at(0, j + 1, k)); }
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { quad(at(i, ny, k + 1), at(i + 1, ny, k + 1), at(i + 1, ny, k), at(i, ny, k)); quad(at(i, 0, k), at(i + 1, 0, k), at(i + 1, 0, k + 1), at(i, 0, k + 1)); }
  const r = { v, q }; tpl.set(key, r); return r;
}
const axis = (L, b, n, extra) => { // 0, b, inner divisions, L-b, L   (+ optional depth line near the max end)
  const a = [0, b]; for (let i = 1; i < n; i++) a.push(b + (L - 2 * b) * i / n); if (extra && L - extra > b * 1.5 && L - extra < L - b * 1.3) { a.push(L - extra); a.sort((x, y) => x - y); } a.push(L - b, L); return a;
};

/** 돌덩이 하나: 둥글려진 모서리, 고르지 않은 면, 깨진 모퉁이.
 *  o.size [x,y,z], o.at [x,y,z] centre, o.rot THREE.Matrix3|null, o.front: +z face is the visible one (joints get dark)
 *  o.map(p) optional bend applied in metres after placement */
export function block(geo, r, o) {
  const [sx, sy, sz] = o.size, b = Math.min(o.bevel ?? 0.018, sx * 0.3, sy * 0.3, sz * 0.3), seg = o.seg ?? [2, 1, 1];
  const X = axis(sx, b, seg[0]), Y = axis(sy, b, seg[1]), Z = axis(sz, b, seg[2], o.front ? 0.055 : 0);
  const { v, q } = template(X.length - 1, Y.length - 1, Z.length - 1), n = v.length;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), mat = new Float32Array(n * 4);
  const jit = o.rough ?? 0.008, seed = r() * 90, chip = o.chip ?? 0.35;
  const corner = Array.from({ length: 8 }, () => (r() < chip ? (0.35 + r() * 0.9) * (o.chipSize ?? 0.05) : 0));
  const m = o.rot ? o.rot.elements : null, at = o.at, mt = o.mat ?? [1, 0.5, 0.3, 0];
  for (let k = 0; k < n; k++) {
    let x = X[v[k][0]], y = Y[v[k][1]], z = Z[v[k][2]];
    const cx = Math.min(sx - b, Math.max(b, x)), cy = Math.min(sy - b, Math.max(b, y)), cz = Math.min(sz - b, Math.max(b, z));
    let dx = x - cx, dy = y - cy, dz = z - cz; const l = Math.hypot(dx, dy, dz); if (l > 1e-6) { const s = b / l; x = cx + dx * s; y = cy + dy * s; z = cz + dz * s; }
    // chipped corners: vertices close to a corner are pulled inwards
    for (let c = 0; c < 8; c++) if (corner[c] > 0) {
      const ex = (c & 1) ? sx : 0, ey = (c & 2) ? sy : 0, ez = (c & 4) ? sz : 0, d = Math.hypot(x - ex, y - ey, z - ez), R = corner[c] * 2.6;
      if (d < R) { const f = (1 - d / R) * corner[c]; x += (sx * 0.5 - ex) / sx * 2 * f; y += (sy * 0.5 - ey) / sy * 2 * f; z += (sz * 0.5 - ez) / sz * 2 * f; }
    }
    const f = 3.1, nx = noise3(x * f + seed, y * f, z * f), ny = noise3(x * f, y * f + seed, z * f + 7), nz = noise3(x * f + 3, y * f + 9, z * f + seed);
    x += nx * jit * 1.6 - sx / 2; y += ny * jit * 1.6 - sy / 2; z += nz * jit * 2.2 - sz / 2;
    let ao = mt[0]; if (o.soffit && v[k][1] <= 1) ao *= 0.35 + 0.65 * Z[v[k][2]] / sz; else if (o.front) { const dep = sz / 2 - z; ao *= dep < b * 1.6 ? 1 : Math.max(0.06, Math.exp(-(dep - b) / 0.035)); }
    let px = x, py = y, pz = z; if (m) { px = m[0] * x + m[3] * y + m[6] * z; py = m[1] * x + m[4] * y + m[7] * z; pz = m[2] * x + m[5] * y + m[8] * z; }
    px += at[0]; py += at[1]; pz += at[2];
    if (o.map) { const w = o.map(px, py, pz); px = w[0]; py = w[1]; pz = w[2]; }
    pos[k * 3] = px; pos[k * 3 + 1] = py; pos[k * 3 + 2] = pz;
    mat[k * 4] = ao; mat[k * 4 + 1] = mt[1]; mat[k * 4 + 2] = mt[2]; mat[k * 4 + 3] = mt[3];
  }
  normals(pos, q, nor); geo.push(pos, nor, mat, q);
}
export function normals(pos, q, nor) {
  for (let t = 0; t < q.length; t += 3) {
    const a = q[t] * 3, b = q[t + 1] * 3, c = q[t + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const i of [a, b, c]) { nor[i] += nx; nor[i + 1] += ny; nor[i + 2] += nz; }
  }
  for (let i = 0; i < nor.length; i += 3) { const l = Math.hypot(nor[i], nor[i + 1], nor[i + 2]) || 1; nor[i] /= l; nor[i + 1] /= l; nor[i + 2] /= l; }
}

const ico = new Map();
function icosphere(d) {
  if (ico.has(d)) return ico.get(d);
  const g = new THREE.IcosahedronGeometry(1, d), p = g.attributes.position, id = new Map(), v = [], q = [];
  for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(x => Math.round(x * 1e4)).join(); let r = id.get(k); if (r === undefined) { r = v.length / 3; id.set(k, r); v.push(p.getX(i), p.getY(i), p.getZ(i)); } q.push(r); }
  const o = { v: new Float32Array(v), q }; ico.set(d, o); return o;
}
/** 부서진 돌 조각 */
export function rock(geo, r, o) {
  const { v, q } = icosphere(o.detail ?? 3), n = v.length / 3, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), mat = new Float32Array(n * 4), sd = r() * 50, mt = o.mat ?? [1, 0.5, 0.3, 0];
  const planes = Array.from({ length: 7 }, () => { const a = r() * 6.283, z = r() * 2 - 1, s = Math.sqrt(1 - z * z); return [s * Math.cos(a), z, s * Math.sin(a), 0.62 + r() * 0.3]; });
  const m = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(r() * 6, r() * 6, r() * 6))).elements;
  for (let k = 0; k < n; k++) {
    let x = v[k * 3], y = v[k * 3 + 1], z = v[k * 3 + 2];
    let s = 1; for (const [a, b, c, d] of planes) { const t = x * a + y * b + z * c; if (t > 1e-3) s = Math.min(s, d / t); }   // cut by planes: faceted, angular
    s *= 1 + 0.10 * noise3(x * 2.2 + sd, y * 2.2, z * 2.2) + 0.05 * noise3(x * 5 + sd, y * 5, z * 5);
    x *= s * o.size[0]; y *= s * o.size[1]; z *= s * o.size[2];
    pos[k * 3] = m[0] * x + m[3] * y + m[6] * z + o.at[0]; pos[k * 3 + 1] = m[1] * x + m[4] * y + m[7] * z + o.at[1]; pos[k * 3 + 2] = m[2] * x + m[5] * y + m[8] * z + o.at[2];
    mat.set(mt, k * 4);
  }
  normals(pos, q, nor); geo.push(pos, nor, mat, q);
}

/** 점 목록을 따라가는 튜브(뿌리, 덩굴). pts: [[x,y,z,radius], ...] */
export function tube(geo, pts, o = {}) {
  const sides = o.sides ?? 7, n = pts.length, pos = new Float32Array(n * sides * 3), nor = new Float32Array(n * sides * 3), mat = new Float32Array(n * sides * 4), q = [], mt = o.mat ?? [1, 0.5, 0.3, 0];
  let N = new THREE.Vector3(0, 0, 1), T = new THREE.Vector3(), B = new THREE.Vector3(), sd = o.seed ?? 0, tw = o.twist ?? 0;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; T.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    N.addScaledVector(T, -N.dot(T)); if (N.lengthSq() < 1e-6) N.set(1, 0, 0).addScaledVector(T, -T.x); N.normalize(); B.crossVectors(T, N);
    for (let s = 0; s < sides; s++) {
      const w = s / sides * 6.28318 + i * tw, c = Math.cos(w), e = Math.sin(w), lump = 1 + (o.lump ?? 0.2) * noise3(c * 1.3 + sd, e * 1.3, i * 0.45 + sd), R = pts[i][3] * lump, k = i * sides + s;
      pos[k * 3] = pts[i][0] + (N.x * c + B.x * e) * R; pos[k * 3 + 1] = pts[i][1] + (N.y * c + B.y * e) * R; pos[k * 3 + 2] = pts[i][2] + (N.z * c + B.z * e) * R; mat.set(mt, k * 4);
      if (i < n - 1) { const s1 = (s + 1) % sides, A = k, Bq = i * sides + s1, C = (i + 1) * sides + s1, D = (i + 1) * sides + s; q.push(A, Bq, C, A, C, D); }
    }
  }
  normals(pos, q, nor); geo.push(pos, nor, mat, q);
}
