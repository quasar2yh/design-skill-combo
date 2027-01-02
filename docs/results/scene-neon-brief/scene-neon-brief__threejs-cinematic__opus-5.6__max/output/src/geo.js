// Geometry builder: everything static in the alley is pushed into a few big merged buffers.
//
// Attributes per vertex
//   position  f32x3
//   normal    i8x4 (normalised)
//   uv        f32x2   metres for tiling layers
//   color     u8x4    sRGB tint, a = grime (0 clean .. 1 filthy)
//   mat       u8x4    texture layer, roughness, metalness, emission

import * as THREE from 'three';

const _v = new THREE.Vector3();
const _n = new THREE.Vector3();

class Grow {
  constructor(Type, n) {
    this.Type = Type;
    this.a = new Type(n);
    this.n = 0;
  }
  need(k) {
    if (this.n + k <= this.a.length) return;
    const b = new this.Type(Math.max(this.a.length * 2, this.n + k));
    b.set(this.a);
    this.a = b;
  }
  done() {
    return this.a.slice(0, this.n);
  }
}

// Surface description. l: texture layer, r: roughness, m: metalness, e: emission strength / 255 * 16
export const M = (c, l = 0, r = 0.7, m = 0, o = {}) => ({ c, l, r, m, g: 0.3, e: 0, s: 1, ...o });

export class Geo {
  constructor(cap = 60000) {
    this.p = new Grow(Float32Array, cap * 3);
    this.n = new Grow(Int8Array, cap * 4);
    this.t = new Grow(Float32Array, cap * 2);
    this.c = new Grow(Uint8Array, cap * 4);
    this.m = new Grow(Uint8Array, cap * 4);
    this.i = new Grow(Uint32Array, cap * 6);
    this.vc = 0;
    this.stack = [new THREE.Matrix4()];
    this.nm = [new THREE.Matrix3()];
  }

  // ---- transform stack ----
  push(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) {
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')),
      new THREE.Vector3(s, s, s),
    );
    return this.pushM(m);
  }
  pushM(m) {
    const top = new THREE.Matrix4().multiplyMatrices(this.stack[this.stack.length - 1], m);
    this.stack.push(top);
    this.nm.push(new THREE.Matrix3().getNormalMatrix(top));
    return this;
  }
  pop() {
    this.stack.pop();
    this.nm.pop();
    return this;
  }

  vert(x, y, z, nx, ny, nz, u, v, m) {
    const P = this.p, N = this.n, T = this.t, C = this.c, A = this.m;
    P.need(3); N.need(4); T.need(2); C.need(4); A.need(4);
    _v.set(x, y, z).applyMatrix4(this.stack[this.stack.length - 1]);
    _n.set(nx, ny, nz).applyMatrix3(this.nm[this.nm.length - 1]).normalize();
    P.a[P.n++] = _v.x; P.a[P.n++] = _v.y; P.a[P.n++] = _v.z;
    N.a[N.n++] = Math.round(_n.x * 127); N.a[N.n++] = Math.round(_n.y * 127);
    N.a[N.n++] = Math.round(_n.z * 127); N.a[N.n++] = 0;
    T.a[T.n++] = u; T.a[T.n++] = v;
    const c = m.c;
    C.a[C.n++] = (c >> 16) & 255; C.a[C.n++] = (c >> 8) & 255; C.a[C.n++] = c & 255;
    C.a[C.n++] = Math.round(Math.min(1, m.g) * 255);
    A.a[A.n++] = m.l; A.a[A.n++] = Math.round(m.r * 255); A.a[A.n++] = Math.round(m.m * 255);
    A.a[A.n++] = Math.round(Math.min(1, m.e) * 255);
    return this.vc++;
  }
  tri(a, b, c) {
    this.i.need(3);
    const I = this.i;
    I.a[I.n++] = a; I.a[I.n++] = b; I.a[I.n++] = c;
  }

  // Planar quad a,b,c,d counter-clockwise. uv in metres from the edge lengths unless given.
  quad(a, b, c, d, m, uv) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    let t = uv;
    if (!t) {
      const s = m.s || 1;
      const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
      const f = ax >= ay && ax >= az ? (q) => [q[2] * s, q[1] * s]
        : ay >= az ? (q) => [q[0] * s, q[2] * s] : (q) => [q[0] * s, q[1] * s];
      t = [f(a), f(b), f(c), f(d)];
    }
    const i0 = this.vert(a[0], a[1], a[2], nx, ny, nz, t[0][0], t[0][1], m);
    this.vert(b[0], b[1], b[2], nx, ny, nz, t[1][0], t[1][1], m);
    this.vert(c[0], c[1], c[2], nx, ny, nz, t[2][0], t[2][1], m);
    this.vert(d[0], d[1], d[2], nx, ny, nz, t[3][0], t[3][1], m);
    this.tri(i0, i0 + 1, i0 + 2);
    this.tri(i0, i0 + 2, i0 + 3);
  }

  // Axis aligned box by centre and size. skip: string of faces to leave out, e.g. '-y+x'.
  box(cx, cy, cz, sx, sy, sz, m, o = {}) {
    const x0 = cx - sx / 2, x1 = cx + sx / 2, y0 = cy - sy / 2, y1 = cy + sy / 2, z0 = cz - sz / 2, z1 = cz + sz / 2;
    const k = o.skip || '';
    const c = Math.min(o.ch || 0, sx * 0.49, sy * 0.49, sz * 0.49);
    if (!c) {
      if (!k.includes('+x')) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], m);
      if (!k.includes('-x')) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], m);
      if (!k.includes('+y')) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], m);
      if (!k.includes('-y')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], m);
      if (!k.includes('+z')) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], m);
      if (!k.includes('-z')) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], m);
      return;
    }
    // Chamfered: 6 inset faces, 12 bevels, 8 corners. Smooth-ish normals catch a neon line on every edge.
    const X0 = x0 + c, X1 = x1 - c, Y0 = y0 + c, Y1 = y1 - c, Z0 = z0 + c, Z1 = z1 - c;
    if (!k.includes('+x')) this.quad([x1, Y0, Z1], [x1, Y0, Z0], [x1, Y1, Z0], [x1, Y1, Z1], m);
    if (!k.includes('-x')) this.quad([x0, Y0, Z0], [x0, Y0, Z1], [x0, Y1, Z1], [x0, Y1, Z0], m);
    if (!k.includes('+y')) this.quad([X0, y1, Z1], [X1, y1, Z1], [X1, y1, Z0], [X0, y1, Z0], m);
    if (!k.includes('-y')) this.quad([X0, y0, Z0], [X1, y0, Z0], [X1, y0, Z1], [X0, y0, Z1], m);
    if (!k.includes('+z')) this.quad([X0, Y0, z1], [X1, Y0, z1], [X1, Y1, z1], [X0, Y1, z1], m);
    if (!k.includes('-z')) this.quad([X1, Y0, z0], [X0, Y0, z0], [X0, Y1, z0], [X1, Y1, z0], m);
    // vertical edges
    this.quad([X1, Y0, z1], [x1, Y0, Z1], [x1, Y1, Z1], [X1, Y1, z1], m);
    this.quad([x0, Y0, Z1], [X0, Y0, z1], [X0, Y1, z1], [x0, Y1, Z1], m);
    this.quad([x1, Y0, Z0], [X1, Y0, z0], [X1, Y1, z0], [x1, Y1, Z0], m);
    this.quad([X0, Y0, z0], [x0, Y0, Z0], [x0, Y1, Z0], [X0, Y1, z0], m);
    // top edges
    this.quad([X0, Y1, z1], [X1, Y1, z1], [X1, y1, Z1], [X0, y1, Z1], m);
    this.quad([X1, Y1, z0], [X0, Y1, z0], [X0, y1, Z0], [X1, y1, Z0], m);
    this.quad([x1, Y1, Z1], [x1, Y1, Z0], [X1, y1, Z0], [X1, y1, Z1], m);
    this.quad([x0, Y1, Z0], [x0, Y1, Z1], [X0, y1, Z1], [X0, y1, Z0], m);
    // bottom edges
    this.quad([X1, Y0, z1], [X0, Y0, z1], [X0, y0, Z1], [X1, y0, Z1], m);
    this.quad([X0, Y0, z0], [X1, Y0, z0], [X1, y0, Z0], [X0, y0, Z0], m);
    this.quad([x1, Y0, Z0], [x1, Y0, Z1], [X1, y0, Z1], [X1, y0, Z0], m);
    this.quad([x0, Y0, Z1], [x0, Y0, Z0], [X0, y0, Z0], [X0, y0, Z1], m);
  }

  // Cylinder / cone between two points.
  cyl(a, b, r0, r1, seg, m, o = {}) {
    const ax = b[0] - a[0], ay = b[1] - a[1], az = b[2] - a[2];
    const L = Math.hypot(ax, ay, az) || 1e-6;
    const d = [ax / L, ay / L, az / L];
    const up = Math.abs(d[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0];
    let u = [up[1] * d[2] - up[2] * d[1], up[2] * d[0] - up[0] * d[2], up[0] * d[1] - up[1] * d[0]];
    const ul = Math.hypot(...u);
    u = u.map((q) => q / ul);
    const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
    const base = this.vc;
    const sl = (r0 - r1) / L;
    for (let i = 0; i <= seg; i++) {
      const t = (i / seg) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
      const nx = u[0] * c + w[0] * s, ny = u[1] * c + w[1] * s, nz = u[2] * c + w[2] * s;
      const mx = nx + d[0] * sl, my = ny + d[1] * sl, mz = nz + d[2] * sl;
      const uu = (i / seg) * Math.PI * 2 * Math.max(r0, r1) * (m.s || 1);
      this.vert(a[0] + nx * r0, a[1] + ny * r0, a[2] + nz * r0, mx, my, mz, uu, 0, m);
      this.vert(b[0] + nx * r1, b[1] + ny * r1, b[2] + nz * r1, mx, my, mz, uu, L * (m.s || 1), m);
    }
    for (let i = 0; i < seg; i++) {
      const k = base + i * 2;
      this.tri(k, k + 3, k + 1);
      this.tri(k, k + 2, k + 3);
    }
    const cap = (c0, r, sgn) => {
      if (r < 1e-5) return;
      const ci = this.vert(c0[0], c0[1], c0[2], d[0] * sgn, d[1] * sgn, d[2] * sgn, 0, 0, m);
      for (let i = 0; i <= seg; i++) {
        const t = (i / seg) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
        this.vert(c0[0] + (u[0] * c + w[0] * s) * r, c0[1] + (u[1] * c + w[1] * s) * r, c0[2] + (u[2] * c + w[2] * s) * r,
          d[0] * sgn, d[1] * sgn, d[2] * sgn, c * r, s * r, m);
      }
      for (let i = 0; i < seg; i++) {
        if (sgn > 0) this.tri(ci, ci + 1 + i, ci + 2 + i);
        else this.tri(ci, ci + 2 + i, ci + 1 + i);
      }
    };
    if (o.cap0 !== false && o.caps !== false) cap(a, r0, -1);
    if (o.cap1 !== false && o.caps !== false) cap(b, r1, 1);
  }

  // Round tube swept along points (parallel-transport frame).
  tube(pts, r, seg, m, o = {}) {
    const n = pts.length;
    if (n < 2) return;
    const closed = !!o.closed;
    const tan = (i) => {
      const a = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1;
      return [d[0] / l, d[1] / l, d[2] / l];
    };
    let t0 = tan(0);
    let ref = Math.abs(t0[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    let u = norm(cross(ref, t0));
    const base = this.vc;
    const rings = closed ? n + 1 : n;
    let len = 0;
    for (let j = 0; j < rings; j++) {
      const i = j % n;
      const t = tan(i);
      const k = u[0] * t[0] + u[1] * t[1] + u[2] * t[2];
      u = norm([u[0] - t[0] * k, u[1] - t[1] * k, u[2] - t[2] * k]);
      const w = cross(t, u);
      if (j > 0) { const q = pts[(j - 1) % n]; len += Math.hypot(pts[i][0] - q[0], pts[i][1] - q[1], pts[i][2] - q[2]); }
      const rr = typeof r === 'function' ? r(j / (rings - 1)) : r;
      for (let s = 0; s <= seg; s++) {
        const a = (s / seg) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a);
        const nx = u[0] * c + w[0] * q, ny = u[1] * c + w[1] * q, nz = u[2] * c + w[2] * q;
        this.vert(pts[i][0] + nx * rr, pts[i][1] + ny * rr, pts[i][2] + nz * rr, nx, ny, nz, (s / seg) * 6.283 * rr, len, m);
      }
    }
    for (let j = 0; j < rings - 1; j++) for (let s = 0; s < seg; s++) {
      const a = base + j * (seg + 1) + s, b = a + seg + 1;
      this.tri(a, a + 1, b + 1);
      this.tri(a, b + 1, b);
    }
    if (!closed && o.caps !== false) {
      for (const e of [0, 1]) {
        const i = e ? n - 1 : 0, t = tan(i), sg = e ? 1 : -1;
        const row = base + (e ? (rings - 1) * (seg + 1) : 0);
        const c = this.vert(pts[i][0], pts[i][1], pts[i][2], t[0] * sg, t[1] * sg, t[2] * sg, 0, 0, m);
        for (let s = 0; s < seg; s++) if (e) this.tri(c, row + s, row + s + 1); else this.tri(c, row + s + 1, row + s);
      }
    }
  }

  // Surface of revolution round +y through (cx,cz). profile: [[r,y],...] bottom to top.
  lathe(cx, cy, cz, prof, seg, m, o = {}) {
    const base = this.vc, n = prof.length, arc = o.arc || Math.PI * 2, a0 = o.a0 || 0;
    for (let j = 0; j < n; j++) {
      const p = prof[j], q = prof[Math.min(n - 1, j + 1)], o0 = prof[Math.max(0, j - 1)];
      const dr = q[0] - o0[0], dy = q[1] - o0[1], l = Math.hypot(dr, dy) || 1;
      for (let i = 0; i <= seg; i++) {
        const a = a0 + (i / seg) * arc, c = Math.cos(a), s = Math.sin(a);
        this.vert(cx + c * p[0], cy + p[1], cz + s * p[0], (c * dy) / l, -dr / l, (s * dy) / l, (i / seg) * arc * 0.5, p[1], m);
      }
    }
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < seg; i++) {
      const a = base + j * (seg + 1) + i, b = a + seg + 1;
      this.tri(a, b + 1, a + 1);
      this.tri(a, b, b + 1);
    }
  }

  // Extrude a THREE.Shape: front face at z = d, back at 0. Optionally only sides (front drawn by another mesh).
  extrude(shape, d, m, o = {}) {
    const pts = shape.extractPoints(o.curve || 6);
    const contours = [pts.shape, ...pts.holes];
    if (THREE.ShapeUtils.isClockWise(pts.shape)) pts.shape.reverse();
    pts.holes.forEach((h) => { if (!THREE.ShapeUtils.isClockWise(h)) h.reverse(); });
    if (o.front !== false) {
      const faces = THREE.ShapeUtils.triangulateShape(pts.shape, pts.holes);
      const all = pts.shape.concat(...pts.holes);
      const b0 = this.vc;
      all.forEach((q) => this.vert(q.x, q.y, d, 0, 0, 1, q.x, q.y, o.fm || m));
      faces.forEach((f) => this.tri(b0 + f[0], b0 + f[1], b0 + f[2]));
    }
    for (const c of contours) {
      const n = c.length;
      for (let i = 0; i < n; i++) {
        const a = c[i], b = c[(i + 1) % n];
        if (Math.hypot(b.x - a.x, b.y - a.y) < 1e-5) continue;
        this.quad([a.x, a.y, 0], [b.x, b.y, 0], [b.x, b.y, d], [a.x, a.y, d], m);
      }
    }
  }

  // ---- output ----
  geometry(from = 0, idx = null) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.p.done(), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.n.done(), 4, true));
    g.setAttribute('uv', new THREE.BufferAttribute(this.t.done(), 2));
    g.setAttribute('color', new THREE.BufferAttribute(this.c.done(), 4, true));
    g.setAttribute('mat', new THREE.BufferAttribute(this.m.done(), 4, false));
    g.setIndex(new THREE.BufferAttribute(idx || this.i.done(), 1));
    return g;
  }

  // Split into chunks by triangle centroid so the alley can be culled and drawn front to back.
  chunks(key) {
    const I = this.i.a, P = this.p.a, nT = this.i.n / 3;
    const map = new Map();
    for (let t = 0; t < nT; t++) {
      const a = I[t * 3], b = I[t * 3 + 1], c = I[t * 3 + 2];
      const x = (P[a * 3] + P[b * 3] + P[c * 3]) / 3, y = (P[a * 3 + 1] + P[b * 3 + 1] + P[c * 3 + 1]) / 3, z = (P[a * 3 + 2] + P[b * 3 + 2] + P[c * 3 + 2]) / 3;
      const k = key(x, y, z);
      let l = map.get(k);
      if (!l) map.set(k, (l = []));
      l.push(a, b, c);
    }
    const out = [];
    for (const [k, l] of map) {
      const re = new Map();
      const idx = new Uint32Array(l.length);
      const src = [];
      for (let i = 0; i < l.length; i++) {
        let v = re.get(l[i]);
        if (v === undefined) { v = src.length; re.set(l[i], v); src.push(l[i]); }
        idx[i] = v;
      }
      const g = new THREE.BufferGeometry();
      const take = (arr, k2, T) => {
        const o = new T(src.length * k2);
        for (let i = 0; i < src.length; i++) for (let j = 0; j < k2; j++) o[i * k2 + j] = arr[src[i] * k2 + j];
        return o;
      };
      g.setAttribute('position', new THREE.BufferAttribute(take(this.p.a, 3, Float32Array), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(take(this.n.a, 4, Int8Array), 4, true));
      g.setAttribute('uv', new THREE.BufferAttribute(take(this.t.a, 2, Float32Array), 2));
      g.setAttribute('color', new THREE.BufferAttribute(take(this.c.a, 4, Uint8Array), 4, true));
      g.setAttribute('mat', new THREE.BufferAttribute(take(this.m.a, 4, Uint8Array), 4, false));
      g.setIndex(new THREE.BufferAttribute(src.length < 65536 ? new Uint16Array(idx) : idx, 1));
      g.computeBoundingSphere();
      g.computeBoundingBox();
      out.push({ key: k, geometry: g });
    }
    return out;
  }
  get triangles() { return this.i.n / 3; }
}

// Catenary-like hanging cable between two points.
export function cable(a, b, sag, n = 14) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]);
  }
  return out;
}

// Round the corners of a polyline. pts: [[x,y],...] -> denser list.
export function fillet(pts, r, n = 4, closed = false) {
  const out = [];
  const N = pts.length;
  for (let i = 0; i < N; i++) {
    const p = pts[i];
    if (!closed && (i === 0 || i === N - 1)) { out.push(p); continue; }
    const a = pts[(i - 1 + N) % N], b = pts[(i + 1) % N];
    const ax = a[0] - p[0], ay = a[1] - p[1], bx = b[0] - p[0], by = b[1] - p[1];
    const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
    const k = Math.min(r, la * 0.48, lb * 0.48);
    const s = [p[0] + (ax / la) * k, p[1] + (ay / la) * k], e = [p[0] + (bx / lb) * k, p[1] + (by / lb) * k];
    for (let j = 0; j <= n; j++) {
      const t = j / n, u = 1 - t;
      out.push([u * u * s[0] + 2 * u * t * p[0] + t * t * e[0], u * u * s[1] + 2 * u * t * p[1] + t * t * e[1]]);
    }
  }
  return out;
}
