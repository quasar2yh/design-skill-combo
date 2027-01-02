// 정적 지오메트리를 한 덩어리로 쌓는 빌더. DOM 의존이 없어 Node 베이크 도구와 함께 쓴다.

// 재질 레이어 번호 (gfx/textures.js 의 굽기 순서와 같다)
export const M = {
  CONCRETE: 0,
  TILE: 1,
  BRICK: 2,
  SHUTTER: 3,
  METAL: 4,
  RUBBER: 5,
  WOOD: 6,
  ASPHALT: 7,
};

// 레이어별 텍스처 한 장이 덮는 크기 (m)
export const TILE_M = [3.2, 1.2, 1.64, 1.4, 1.6, 1.2, 1.2, 2.4];

export const v3 = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a) => Math.hypot(a[0], a[1], a[2]),
  norm: (a) => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};

// 3x4 변환 (열 우선: x축, y축, z축, 이동)
export function xf(pos = [0, 0, 0], yaw = 0, pitch = 0, roll = 0, scale = 1) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cx = Math.cos(pitch), sx = Math.sin(pitch);
  const cz = Math.cos(roll), sz = Math.sin(roll);
  // R = Ry * Rx * Rz
  const r = [
    cy * cz + sy * sx * sz, cx * sz, -sy * cz + cy * sx * sz,
    -cy * sz + sy * sx * cz, cx * cz, sy * sz + cy * sx * cz,
    sy * cx, -sx, cy * cx,
  ];
  return [...r.map((v) => v * scale), ...pos];
}
export const xfPoint = (m, p) => [
  m[0] * p[0] + m[3] * p[1] + m[6] * p[2] + m[9],
  m[1] * p[0] + m[4] * p[1] + m[7] * p[2] + m[10],
  m[2] * p[0] + m[5] * p[1] + m[8] * p[2] + m[11],
];
export const xfDir = (m, p) => v3.norm([
  m[0] * p[0] + m[3] * p[1] + m[6] * p[2],
  m[1] * p[0] + m[4] * p[1] + m[7] * p[2],
  m[2] * p[0] + m[5] * p[1] + m[8] * p[2],
]);

// 형태의 세밀함. 그래픽카드 없이 CPU 로 그릴 때는 둥근 면의 분할을 줄인다
let detail = 1;
export const setDetail = (k) => { detail = k; };
const segs = (n, min) => (detail < 1 ? Math.max(Math.min(n, min), Math.round(n * detail)) : n);

const grow = (arr, n) => {
  const b = new arr.constructor(n);
  b.set(arr);
  return b;
};

export class Builder {
  constructor(cap = 1 << 16) {
    this.cap = cap;
    this.icap = cap * 2;
    this.nv = 0;
    this.ni = 0;
    this.P = new Float32Array(cap * 3);
    this.N = new Int8Array(cap * 4);
    this.U = new Float32Array(cap * 2);
    this.C = new Uint8Array(cap * 4);
    this.D = new Uint8Array(cap * 4);
    this.I = new Uint32Array(this.icap);
    this.o = null;
  }

  _need(v, i) {
    if (this.nv + v > this.cap) {
      this.cap = Math.max(this.cap * 2, this.nv + v);
      this.P = grow(this.P, this.cap * 3);
      this.N = grow(this.N, this.cap * 4);
      this.U = grow(this.U, this.cap * 2);
      this.C = grow(this.C, this.cap * 4);
      this.D = grow(this.D, this.cap * 4);
    }
    if (this.ni + i > this.icap) {
      this.icap = Math.max(this.icap * 2, this.ni + i);
      this.I = grow(this.I, this.icap);
    }
  }

  // m: 레이어, c: 색(선형), metal 0..1, rough 배율 0..2, glow 0..1
  _vert(x, y, z, nx, ny, nz, u, v, o) {
    const i = this.nv++;
    const M0 = o.xf;
    if (M0) {
      const p = xfPoint(M0, [x, y, z]);
      const n = xfDir(M0, [nx, ny, nz]);
      x = p[0]; y = p[1]; z = p[2];
      nx = n[0]; ny = n[1]; nz = n[2];
    }
    this.P[i * 3] = x; this.P[i * 3 + 1] = y; this.P[i * 3 + 2] = z;
    this.N[i * 4] = Math.round(nx * 127); this.N[i * 4 + 1] = Math.round(ny * 127); this.N[i * 4 + 2] = Math.round(nz * 127);
    this.U[i * 2] = u; this.U[i * 2 + 1] = v;
    const c = o.c || WHITE;
    for (let k = 0; k < 3; k++) this.C[i * 4 + k] = Math.min(255, Math.round(Math.sqrt(Math.max(0, c[k])) * 180));
    this.C[i * 4 + 3] = Math.round((o.glow || 0) * 255);
    this.D[i * 4] = o.m || 0;
    this.D[i * 4 + 1] = Math.round((o.metal || 0) * 255);
    this.D[i * 4 + 2] = Math.min(255, Math.round((o.rough === undefined ? 1 : o.rough) * 127));
    this.D[i * 4 + 3] = Math.round((o.bump === undefined ? 1 : o.bump) * 127);
    return i;
  }

  tri(a, b, c) {
    this.I[this.ni++] = a; this.I[this.ni++] = b; this.I[this.ni++] = c;
  }

  // 네 점 a,b,c,d (반시계) 사각형
  quad(a, b, c, d, o, uv) {
    this._need(4, 6);
    const n = v3.norm(v3.cross(v3.sub(b, a), v3.sub(d, a)));
    const s = 1 / TILE_M[o.m || 0];
    const w = v3.len(v3.sub(b, a)) * s, h = v3.len(v3.sub(d, a)) * s;
    const q = uv || [[0, 0], [w, 0], [w, h], [0, h]];
    const i = this.nv;
    [a, b, c, d].forEach((p, k) => this._vert(p[0], p[1], p[2], n[0], n[1], n[2], q[k][0], q[k][1], o));
    this.tri(i, i + 1, i + 2); this.tri(i, i + 2, i + 3);
  }

  // 휘어진 얇은 천. f(u, v) 가 윗면의 점을 주고, up 쪽이 겉면이다. 두께 t 만큼 아래에 안감을 댄다.
  sheet(f, nu, nv, t, up, o) {
    const s = 1 / TILE_M[o.m || 0], h = 1e-3;
    const wu = v3.len(v3.sub(f(1, 0.5), f(0, 0.5))) * s, wv = v3.len(v3.sub(f(0.5, 1), f(0.5, 0))) * s;
    for (const side of [1, -1]) {
      this._need((nu + 1) * (nv + 1), nu * nv * 6);
      const base = this.nv;
      let flip = false;
      for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
        const u = i / nu, v = j / nv, p = f(u, v);
        let n = v3.norm(v3.cross(v3.sub(f(u + h, v), f(u - h, v)), v3.sub(f(u, v + h), f(u, v - h))));
        const d = v3.dot(n, up);
        flip = d * side < 0;
        if (flip) n = v3.mul(n, -1);
        const q = side > 0 ? p : v3.sub(p, v3.mul(up, t));
        this._vert(q[0], q[1], q[2], n[0], n[1], n[2], v * wv, u * wu, o);
      }
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
        const k = base + i * (nv + 1) + j;
        if (flip) { this.tri(k, k + 1, k + nv + 1); this.tri(k + 1, k + nv + 2, k + nv + 1); } else { this.tri(k, k + nv + 1, k + 1); this.tri(k + 1, k + nv + 1, k + nv + 2); }
      }
    }
  }

  // 축 정렬 상자. bevel 이 있으면 모서리를 부드럽게 깎는다.
  box(x0, y0, z0, x1, y1, z1, o = {}) {
    if (x0 > x1) [x0, x1] = [x1, x0];
    if (y0 > y1) [y0, y1] = [y1, y0];
    if (z0 > z1) [z0, z1] = [z1, z0];
    const s = 1 / TILE_M[o.m || 0];
    const b = detail < 1 ? 0 : Math.min(o.bevel || 0, (x1 - x0) * 0.45, (y1 - y0) * 0.45, (z1 - z0) * 0.45);
    const ou = o.uo ? o.uo[0] : 0, ov = o.uo ? o.uo[1] : 0;
    const skip = o.skip || '';
    const X = [x0, x1], Y = [y0, y1], Z = [z0, z1];
    this._need(24, 132);
    const base = this.nv;
    const id = {};
    // 면: [축, 방향]
    for (let ax = 0; ax < 3; ax++) {
      for (let d = 0; d < 2; d++) {
        for (let i = 0; i < 2; i++) {
          for (let j = 0; j < 2; j++) {
            let px, py, pz, n, u, v;
            const sg = (k, e) => (k ? -e : e);
            if (ax === 0) {
              px = X[d]; py = Y[i] + sg(i, b); pz = Z[j] + sg(j, b);
              n = [d ? 1 : -1, 0, 0]; u = pz * s; v = py * s;
              id[`0${d}${i}${j}`] = this._vert(px, py, pz, n[0], n[1], n[2], u + ou, v + ov, o);
            } else if (ax === 1) {
              px = X[i] + sg(i, b); py = Y[d]; pz = Z[j] + sg(j, b);
              n = [0, d ? 1 : -1, 0]; u = px * s; v = pz * s;
              id[`1${i}${d}${j}`] = this._vert(px, py, pz, n[0], n[1], n[2], u + ou, v + ov, o);
            } else {
              px = X[i] + sg(i, b); py = Y[j] + sg(j, b); pz = Z[d];
              n = [0, 0, d ? 1 : -1]; u = px * s; v = py * s;
              id[`2${i}${j}${d}`] = this._vert(px, py, pz, n[0], n[1], n[2], u + ou, v + ov, o);
            }
          }
        }
      }
    }
    const q = (a, b2, c, d, f) => {
      if (f) { this.tri(a, c, b2); this.tri(a, d, c); } else { this.tri(a, b2, c); this.tri(a, c, d); }
    };
    // X 면: id 0 d i(y) j(z)
    if (!skip.includes('x')) q(id['0000'], id['0001'], id['0011'], id['0010'], false);
    if (!skip.includes('X')) q(id['0100'], id['0101'], id['0111'], id['0110'], true);
    if (!skip.includes('y')) q(id['1000'], id['1100'], id['1101'], id['1001'], false);
    if (!skip.includes('Y')) q(id['1010'], id['1110'], id['1111'], id['1011'], true);
    if (!skip.includes('z')) q(id['2000'], id['2100'], id['2110'], id['2010'], true);
    if (!skip.includes('Z')) q(id['2001'], id['2101'], id['2111'], id['2011'], false);
    if (b > 0) {
      // 모서리 12개: 두 면의 같은 꼭짓점을 잇는다
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
        // x 방향 모서리 (y=i, z=j): 1 x i j  와 2 x i j
        q(id[`10${i}${j}`], id[`11${i}${j}`], id[`21${i}${j}`], id[`20${i}${j}`], (i ^ j) === 0);
        // y 방향 모서리 (x=i, z=j): 0 i y j  와 2 i y j
        q(id[`0${i}0${j}`], id[`0${i}1${j}`], id[`2${i}1${j}`], id[`2${i}0${j}`], (i ^ j) === 1);
        // z 방향 모서리 (x=i, y=j): 0 i j z  와 1 i j z
        q(id[`0${i}${j}0`], id[`0${i}${j}1`], id[`1${i}${j}1`], id[`1${i}${j}0`], (i ^ j) === 0);
      }
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) {
        const a = id[`0${i}${j}${k}`], bb = id[`1${i}${j}${k}`], c = id[`2${i}${j}${k}`];
        if ((i + j + k) % 2 === 1) this.tri(a, bb, c); else this.tri(a, c, bb);
      }
    }
    return base;
  }

  // 중심/반크기 + 변환 상자
  cbox(c, h, o = {}) {
    return this.box(c[0] - h[0], c[1] - h[1], c[2] - h[2], c[0] + h[0], c[1] + h[1], c[2] + h[2], o);
  }

  // 점열을 따라가는 관
  tube(pts, r, seg = 8, o = {}) {
    const n = pts.length;
    if (n < 2) return;
    seg = segs(seg, 3);
    const closed = !!o.closed;
    const rings = closed ? n + 1 : n;
    this._need(rings * (seg + 1) + 2 * (seg + 1), rings * seg * 6 + seg * 6);
    const s = 1 / TILE_M[o.m || 0];
    let t0 = null, nrm = null, len = 0;
    const base = this.nv;
    const rad = typeof r === 'function' ? r : () => r;
    let firstN = null, firstB = null, firstT = null;
    for (let i = 0; i < rings; i++) {
      const k = i % n;
      const p = pts[k];
      const a = pts[closed ? (k - 1 + n) % n : Math.max(0, k - 1)];
      const b = pts[closed ? (k + 1) % n : Math.min(n - 1, k + 1)];
      const t = v3.norm(v3.sub(b, a));
      if (!nrm) {
        const up = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
        nrm = v3.norm(v3.cross(up, t));
      } else {
        // 평행 이동 프레임
        const d = v3.dot(nrm, t);
        nrm = v3.norm(v3.sub(nrm, v3.mul(t, d)));
        len += v3.len(v3.sub(p, pts[(k - 1 + n) % n]));
      }
      const bn = v3.cross(t, nrm);
      if (i === 0) { firstN = nrm; firstB = bn; firstT = t; }
      t0 = t;
      const R = rad(rings > 1 ? i / (rings - 1) : 0);
      for (let j = 0; j <= seg; j++) {
        const an = (j / seg) * Math.PI * 2;
        const c = Math.cos(an), q = Math.sin(an);
        const nx = nrm[0] * c + bn[0] * q, ny = nrm[1] * c + bn[1] * q, nz = nrm[2] * c + bn[2] * q;
        this._vert(p[0] + nx * R, p[1] + ny * R, p[2] + nz * R, nx, ny, nz, (j / seg) * Math.PI * 2 * R * s, len * s, o);
      }
    }
    for (let i = 0; i < rings - 1; i++) for (let j = 0; j < seg; j++) {
      const a = base + i * (seg + 1) + j, b = a + seg + 1;
      this.tri(a, a + 1, b); this.tri(a + 1, b + 1, b);
    }
    if (!closed && o.caps !== false) {
      const cap = (p, nn, bb, t, R, flip) => {
        const c0 = this.nv;
        for (let j = 0; j <= seg; j++) {
          const an = (j / seg) * Math.PI * 2;
          const c = Math.cos(an), q = Math.sin(an);
          this._vert(p[0] + (nn[0] * c + bb[0] * q) * R, p[1] + (nn[1] * c + bb[1] * q) * R, p[2] + (nn[2] * c + bb[2] * q) * R, t[0], t[1], t[2], c * R * s, q * R * s, o);
        }
        for (let j = 1; j < seg - 1; j++) flip ? this.tri(c0, c0 + j + 1, c0 + j) : this.tri(c0, c0 + j, c0 + j + 1);
      };
      cap(pts[0], firstN, firstB, v3.mul(firstT, -1), rad(0), true);
      cap(pts[n - 1], nrm, v3.cross(t0, nrm), t0, rad(1), false);
    }
  }

  cyl(a, b, r0, r1 = r0, seg = 12, o = {}) {
    this.tube([a, b], (t) => r0 + (r1 - r0) * t, seg, o);
  }

  // y축 회전체. prof: [[r, y], ...] 아래에서 위로
  lathe(prof, seg = 16, o = {}) {
    const n = prof.length;
    seg = segs(seg, 7);
    this._need(n * (seg + 1), (n - 1) * seg * 6);
    const s = 1 / TILE_M[o.m || 0];
    const base = this.nv;
    let len = 0;
    for (let i = 0; i < n; i++) {
      const a = prof[Math.max(0, i - 1)], b = prof[Math.min(n - 1, i + 1)];
      const dr = b[0] - a[0], dy = b[1] - a[1];
      const l = Math.hypot(dr, dy) || 1;
      const nr = dy / l, ny = -dr / l;
      if (i) len += Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1]);
      for (let j = 0; j <= seg; j++) {
        const an = (j / seg) * Math.PI * 2;
        const c = Math.cos(an), q = Math.sin(an);
        this._vert(prof[i][0] * c, prof[i][1], prof[i][0] * q, nr * c, ny, nr * q, an * 0.5 * s, len * s, o);
      }
    }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) {
      const a = base + i * (seg + 1) + j, b = a + seg + 1;
      this.tri(a, b, a + 1); this.tri(a + 1, b, b + 1);
    }
  }

  // 단면(lathe 처럼 닫힌 점열)들을 이어 붙인 곡면. sections: [[ [x,y,z]...], ...] 같은 개수
  loft(sections, o = {}) {
    const ns = sections.length, np = sections[0].length;
    const closed = o.closed !== false;
    const cols = closed ? np + 1 : np;
    this._need(ns * cols, ns * cols * 6);
    const s = 1 / TILE_M[o.m || 0];
    const base = this.nv;
    const at = (i, j) => sections[Math.max(0, Math.min(ns - 1, i))][closed ? (j + np) % np : Math.max(0, Math.min(np - 1, j))];
    for (let i = 0; i < ns; i++) {
      let vl = 0;
      for (let j = 0; j < cols; j++) {
        const p = at(i, j);
        const du = v3.sub(at(i, j + 1), at(i, j - 1));
        const dv = v3.sub(at(i + 1, j), at(i - 1, j));
        let n = v3.norm(v3.cross(du, dv));
        if (o.flip) n = v3.mul(n, -1);
        if (j) vl += v3.len(v3.sub(p, at(i, j - 1)));
        this._vert(p[0], p[1], p[2], n[0], n[1], n[2], vl * s, p[2] * s, o);
      }
    }
    for (let i = 0; i < ns - 1; i++) for (let j = 0; j < cols - 1; j++) {
      const a = base + i * cols + j, b = a + cols;
      if (o.flip) { this.tri(a, b, a + 1); this.tri(a + 1, b, b + 1); } else { this.tri(a, a + 1, b); this.tri(a + 1, b + 1, b); }
    }
  }

  result() {
    return {
      position: this.P.slice(0, this.nv * 3),
      normal: this.N.slice(0, this.nv * 4),
      uv: this.U.slice(0, this.nv * 2),
      color: this.C.slice(0, this.nv * 4),
      props: this.D.slice(0, this.nv * 4),
      index: this.I.slice(0, this.ni),
      tris: this.ni / 3,
    };
  }
}

const WHITE = [1, 1, 1];

// 늘어진 전선
export function catenary(a, b, sag, n = 12) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p = v3.lerp(a, b, t);
    p[1] -= sag * 4 * t * (1 - t);
    out.push(p);
  }
  return out;
}

// 꺾인 선의 모서리를 둥글린다
export function fillet(pts, r, closed = false, seg = 4) {
  const n = pts.length;
  if (n < 3) return pts.map((p) => p.slice());
  seg = segs(seg, 1);
  const out = [];
  for (let i = 0; i < n; i++) {
    const end = !closed && (i === 0 || i === n - 1);
    if (end) { out.push(pts[i].slice()); continue; }
    const p = pts[i], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
    const da = v3.sub(a, p), db = v3.sub(b, p);
    const la = v3.len(da), lb = v3.len(db);
    const q = Math.min(r, la * 0.48, lb * 0.48);
    const p0 = v3.add(p, v3.mul(da, q / la)), p1 = v3.add(p, v3.mul(db, q / lb));
    for (let k = 0; k <= seg; k++) {
      const t = k / seg;
      const u = v3.lerp(p0, p, t), w = v3.lerp(p, p1, t);
      out.push(v3.lerp(u, w, t));
    }
  }
  return out;
}
