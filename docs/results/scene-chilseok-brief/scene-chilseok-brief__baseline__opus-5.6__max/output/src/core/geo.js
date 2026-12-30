// 형상 도우미: 여러 조각을 한 메시로 합치고, 매 프레임 다시 짜는 천(곡면)을 만든다
import { BufferGeometry, BufferAttribute, DynamicDrawUsage, Vector3 } from 'three';

/** 임의 속성을 가진 조각을 모으는 통. attrs: { position:3, normal:3, ... } */
export class Bin {
  constructor(attrs) {
    this.attrs = attrs;
    this.data = {};
    for (const k in attrs) this.data[k] = [];
    this.index = [];
  }
  get count() { return this.data.position.length / 3; }
  vert(o) {
    for (const k in this.attrs) {
      const v = o[k];
      const n = this.attrs[k];
      if (n === 1) this.data[k].push(v ?? 0);
      else for (let i = 0; i < n; i++) this.data[k].push(v ? v[i] : 0);
    }
    return this.count - 1;
  }
  tri(a, b, c) { this.index.push(a, b, c); }
  quad(a, b, c, d) { this.index.push(a, b, c, a, c, d); }
  /** three.js 지오메트리를 통째로 넣는다 */
  add(geo, matrix, extra) {
    const p = geo.attributes.position, n = geo.attributes.normal, u = geo.attributes.uv, c = geo.attributes.color;
    const base = this.count;
    const v = new Vector3(), w = new Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); w.fromBufferAttribute(n, i);
      if (matrix) { v.applyMatrix4(matrix); w.transformDirection(matrix); }
      const o = { position: [v.x, v.y, v.z], normal: [w.x, w.y, w.z], uv: u ? [u.getX(i), u.getY(i)] : [0, 0] };
      if (c) o.color = [c.getX(i), c.getY(i), c.getZ(i)];
      const ex = typeof extra === 'function' ? extra(o) : extra;
      this.vert({ ...o, ...ex });
    }
    if (geo.index) for (let i = 0; i < geo.index.count; i++) this.index.push(base + geo.index.getX(i));
    else for (let i = 0; i < p.count; i++) this.index.push(base + i);
    return this;
  }
  build() {
    const g = new BufferGeometry();
    for (const k in this.attrs) g.setAttribute(k, new BufferAttribute(Float32Array.from(this.data[k]), this.attrs[k]));
    g.setIndex(this.index);
    return g;
  }
}

/**
 * (u,v) → 점 함수로 짜는 곡면. update()를 부르면 위치와 법선을 다시 계산한다.
 * wrapU: u 방향으로 둥글게 이어진 통인지
 */
export class Sheet {
  constructor(nu, nv, { wrapU = false, flip = false } = {}) {
    this.nu = nu; this.nv = nv; this.wrapU = wrapU; this.flip = flip ? -1 : 1;
    const n = nu * nv;
    this.P = new Float32Array(n * 3);
    this.N = new Float32Array(n * 3);
    const uv = new Float32Array(n * 2);
    const idx = [];
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        uv[(j * nu + i) * 2] = i / (nu - 1);
        uv[(j * nu + i) * 2 + 1] = j / (nv - 1);
        if (i < nu - 1 && j < nv - 1) {
          const a = j * nu + i, b = a + 1, c = a + nu, d = c + 1;
          if (flip) idx.push(a, b, c, b, d, c);
          else idx.push(a, c, b, b, c, d);
        }
      }
    this.geo = new BufferGeometry();
    this.geo.setAttribute('position', new BufferAttribute(this.P, 3).setUsage(DynamicDrawUsage));
    this.geo.setAttribute('normal', new BufferAttribute(this.N, 3).setUsage(DynamicDrawUsage));
    this.geo.setAttribute('uv', new BufferAttribute(uv, 2));
    this.geo.setIndex(idx);
    this.tmp = [0, 0, 0];
  }
  update(fn) {
    const { nu, nv, P, N, wrapU, flip, tmp } = this;
    for (let j = 0, q = 0; j < nv; j++)
      for (let i = 0; i < nu; i++, q += 3) {
        fn(i / (nu - 1), j / (nv - 1), tmp, i, j);
        P[q] = tmp[0]; P[q + 1] = tmp[1]; P[q + 2] = tmp[2];
      }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const i0 = wrapU ? (i === 0 ? nu - 2 : i - 1) : Math.max(0, i - 1);
        const i1 = wrapU ? (i === nu - 1 ? 1 : i + 1) : Math.min(nu - 1, i + 1);
        const j0 = Math.max(0, j - 1), j1 = Math.min(nv - 1, j + 1);
        const a = (j * nu + i0) * 3, b = (j * nu + i1) * 3, c = (j0 * nu + i) * 3, d = (j1 * nu + i) * 3;
        const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2];
        const vx = P[d] - P[c], vy = P[d + 1] - P[c + 1], vz = P[d + 2] - P[c + 2];
        let nx = vy * uz - vz * uy, ny = vz * ux - vx * uz, nz = vx * uy - vy * ux;
        const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        const q = (j * nu + i) * 3;
        N[q] = (nx / l) * flip; N[q + 1] = (ny / l) * flip; N[q + 2] = (nz / l) * flip;
      }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.normal.needsUpdate = true;
  }
}
