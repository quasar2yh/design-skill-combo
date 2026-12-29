// 모델링 키트: 모서리가 다듬어진 판금 부품을 삼각형으로 직접 써 내려갑니다.
// 넓은 면은 평평한 노멀을, 모따기 면은 양쪽 면의 노멀을 이어받아 적은 삼각형으로도 둥근 하이라이트가 생깁니다.
// 부품마다 색 · 거칠기 · 금속도 · 발광을 정점 속성으로 구워 넣어, 모델 하나가 드로우콜 하나로 끝납니다.

import * as THREE from 'three';

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _c = new THREE.Vector3();
const _ab = new THREE.Vector3();
const _ac = new THREE.Vector3();
const _n = new THREE.Vector3();
const _e = new THREE.Euler();
const _q = new THREE.Quaternion();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
const TAU = Math.PI * 2;

/** 부품 표면. glow > 0이면 스스로 빛나는 부품 */
export const paint = (hex, rough = 0.5, metal = 0.1, glow = 0) => ({
  color: new THREE.Color(hex),
  rough,
  metal,
  glow,
});

export class Kit {
  constructor() {
    this.pos = [];
    this.nor = [];
    this.col = [];
    this.srf = [];
    this.matrix = new THREE.Matrix4();
    this.normalMatrix = new THREE.Matrix3();
    this.paint = paint('#888888');
    this.shade = null; // (x,y,z) → 밝기 배율. 간이 차폐용
  }

  use(p) {
    this.paint = p;
    return this;
  }

  /** 이동 p, 회전 r(라디안, XYZ), 배율 s를 적용한 좌표계에서 fn을 실행 */
  at({ p = [0, 0, 0], r = [0, 0, 0], s = 1 }, fn) {
    const saved = this.matrix.clone();
    const local = new THREE.Matrix4().compose(
      _p.fromArray(p),
      _q.setFromEuler(_e.set(r[0], r[1], r[2])),
      Array.isArray(s) ? _s.fromArray(s) : _s.setScalar(s),
    );
    this.matrix.multiply(local);
    this.normalMatrix.getNormalMatrix(this.matrix);
    fn(this);
    this.matrix.copy(saved);
    this.normalMatrix.getNormalMatrix(this.matrix);
    return this;
  }

  /** 좌우 대칭 부품 */
  mirror(fn) {
    fn(this, 1);
    this.at({ s: [-1, 1, 1] }, () => fn(this, -1));
    return this;
  }

  /** 방향은 노멀에 맞춰 자동으로 뒤집으므로 감기 순서를 신경 쓰지 않아도 됩니다. */
  tri(a, b, c, na, nb, nc) {
    _a.fromArray(a).applyMatrix4(this.matrix);
    _b.fromArray(b).applyMatrix4(this.matrix);
    _c.fromArray(c).applyMatrix4(this.matrix);
    _ab.subVectors(_b, _a);
    _ac.subVectors(_c, _a);
    const face = _ab.cross(_ac);
    if (face.lengthSq() < 1e-16) return;
    const normals = [na, nb, nc].map((n) => _n.fromArray(n).applyMatrix3(this.normalMatrix).normalize().toArray());
    const sum =
      face.x * (normals[0][0] + normals[1][0] + normals[2][0]) +
      face.y * (normals[0][1] + normals[1][1] + normals[2][1]) +
      face.z * (normals[0][2] + normals[1][2] + normals[2][2]);
    const order = sum >= 0 ? [0, 1, 2] : [0, 2, 1];
    const verts = [_a, _b, _c];
    const { color, rough, metal, glow } = this.paint;
    for (const i of order) {
      const v = verts[i];
      const k = this.shade && !glow ? this.shade(v.x, v.y, v.z) : 1;
      this.pos.push(v.x, v.y, v.z);
      this.nor.push(normals[i][0], normals[i][1], normals[i][2]);
      this.col.push(color.r * k, color.g * k, color.b * k);
      this.srf.push(rough, metal, glow);
    }
  }

  quad(a, b, c, d, na, nb = na, nc = na, nd = na) {
    this.tri(a, b, c, na, nb, nc);
    this.tri(a, c, d, na, nc, nd);
  }

  /** 모서리를 c만큼 깎은 상자(중심 기준) */
  box(w, h, d, c = 0.02) {
    const H = [w / 2, h / 2, d / 2];
    c = Math.min(c, H[0] * 0.9, H[1] * 0.9, H[2] * 0.9);
    const axis = (i, s) => {
      const n = [0, 0, 0];
      n[i] = s;
      return n;
    };
    const P = (i, vi, j, vj, k, vk) => {
      const v = [0, 0, 0];
      v[i] = vi;
      v[j] = vj;
      v[k] = vk;
      return v;
    };
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3;
      const k = (i + 2) % 3;
      const jj = H[j] - c;
      const kk = H[k] - c;
      for (const s of [-1, 1]) {
        const n = axis(i, s);
        const x = s * H[i];
        this.quad(P(i, x, j, -jj, k, -kk), P(i, x, j, jj, k, -kk), P(i, x, j, jj, k, kk), P(i, x, j, -jj, k, kk), n);
      }
      // i축과 나란한 모서리 4개
      for (const sj of [-1, 1]) {
        for (const sk of [-1, 1]) {
          const nj = axis(j, sj);
          const nk = axis(k, sk);
          const L = H[i] - c;
          const p1 = (x) => P(i, x, j, sj * H[j], k, sk * (H[k] - c));
          const p2 = (x) => P(i, x, j, sj * (H[j] - c), k, sk * H[k]);
          this.quad(p1(-L), p1(L), p2(L), p2(-L), nj, nj, nk, nk);
        }
      }
    }
    for (const sx of [-1, 1])
      for (const sy of [-1, 1])
        for (const sz of [-1, 1])
          this.tri(
            [sx * H[0], sy * (H[1] - c), sz * (H[2] - c)],
            [sx * (H[0] - c), sy * H[1], sz * (H[2] - c)],
            [sx * (H[0] - c), sy * (H[1] - c), sz * H[2]],
            axis(0, sx),
            axis(1, sy),
            axis(2, sz),
          );
    return this;
  }

  /**
   * 위에서 본 윤곽(poly: [[x,z],…])을 y0→y1로 뽑은 판. 윗모서리를 c만큼 깎고, taper만큼 위로 갈수록 좁아집니다.
   * smooth가 참이면 옆면을 매끈하게 잇습니다(둥근 윤곽용).
   */
  prism(poly, y0, y1, { c = 0.02, taper = 0, smooth = false, bottom = true, crease = 0.6 } = {}) {
    let pts = poly.map((p) => new THREE.Vector2(p[0], p[1]));
    if (THREE.ShapeUtils.area(pts) < 0) pts = pts.reverse();
    const n = pts.length;
    const h = y1 - y0;
    c = Math.min(c, h * 0.45);
    const edgeN = pts.map((p, i) => {
      const q = pts[(i + 1) % n];
      const dx = q.x - p.x;
      const dy = q.y - p.y;
      const l = Math.hypot(dx, dy) || 1;
      return [dy / l, -dx / l];
    });
    const offset = (d) =>
      pts.map((p, i) => {
        const a = edgeN[(i + n - 1) % n];
        const b = edgeN[i];
        const mx = a[0] + b[0];
        const my = a[1] + b[1];
        const k = d / Math.max(0.25, 1 + a[0] * b[0] + a[1] * b[1]);
        return [p.x - mx * k, p.y - my * k];
      });
    const base = offset(0);
    const upper = offset(taper);
    const inner = offset(taper + c);
    const chamferBottom = bottom ? c : 0;
    const lowIn = offset(chamferBottom);
    const slope = taper / Math.max(h, 1e-4);
    const sideN = (i, end) => {
      const e = edgeN[i];
      let nx = e[0];
      let nz = e[1];
      if (smooth) {
        const o = end ? edgeN[(i + 1) % n] : edgeN[(i + n - 1) % n];
        if (e[0] * o[0] + e[1] * o[1] > Math.cos(crease)) {
          nx += o[0];
          nz += o[1];
          const l = Math.hypot(nx, nz) || 1;
          nx /= l;
          nz /= l;
        }
      }
      return [nx, slope, nz];
    };
    const UPN = [0, 1, 0];
    const DN = [0, -1, 0];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const na = sideN(i, false);
      const nb = sideN(i, true);
      const yb = y0 + chamferBottom;
      const yt = y1 - c;
      this.quad([base[i][0], yb, base[i][1]], [base[j][0], yb, base[j][1]], [upper[j][0], yt, upper[j][1]], [upper[i][0], yt, upper[i][1]], na, nb, nb, na);
      if (c > 0) this.quad([upper[i][0], yt, upper[i][1]], [upper[j][0], yt, upper[j][1]], [inner[j][0], y1, inner[j][1]], [inner[i][0], y1, inner[i][1]], na, nb, UPN, UPN);
      if (chamferBottom) this.quad([base[i][0], yb, base[i][1]], [base[j][0], yb, base[j][1]], [lowIn[j][0], y0, lowIn[j][1]], [lowIn[i][0], y0, lowIn[i][1]], na, nb, DN, DN);
    }
    const cap = (ring, y, normal) => {
      const v2 = ring.map((p) => new THREE.Vector2(p[0], p[1]));
      for (const t of THREE.ShapeUtils.triangulateShape(v2, []))
        this.tri([ring[t[0]][0], y, ring[t[0]][1]], [ring[t[1]][0], y, ring[t[1]][1]], [ring[t[2]][0], y, ring[t[2]][1]], normal, normal, normal);
    };
    cap(inner, y1, UPN);
    if (bottom) cap(lowIn, y0, DN);
    return this;
  }

  /**
   * 회전체. profile: [[r,y],…]을 아래 중심 → 바깥 → 위 순서(반시계)로 적습니다.
   * length < 2π이면 부채꼴이 되고 양 끝을 막습니다.
   */
  lathe(profile, seg = 24, { start = 0, length = TAU, crease = 0.7, closed = false } = {}) {
    const pts = closed ? [...profile, profile[0]] : profile;
    const m = pts.length;
    const segN = [];
    for (let i = 0; i < m - 1; i++) {
      const dr = pts[i + 1][0] - pts[i][0];
      const dy = pts[i + 1][1] - pts[i][1];
      const l = Math.hypot(dr, dy) || 1;
      segN.push([dy / l, -dr / l]);
    }
    const blend = (i, k) => {
      // i번 구간의 시작(k=0)·끝(k=1) 노멀
      const n = segN[i];
      let j = k ? i + 1 : i - 1;
      if (closed) j = (j + segN.length) % segN.length;
      const o = segN[j];
      if (!o || n[0] * o[0] + n[1] * o[1] < Math.cos(crease)) return n;
      const x = n[0] + o[0];
      const y = n[1] + o[1];
      const l = Math.hypot(x, y) || 1;
      return [x / l, y / l];
    };
    const full = Math.abs(length - TAU) < 1e-6;
    for (let s = 0; s < seg; s++) {
      const a0 = start + (s / seg) * length;
      const a1 = start + ((s + 1) / seg) * length;
      const s0 = Math.sin(a0);
      const c0 = Math.cos(a0);
      const s1 = Math.sin(a1);
      const c1 = Math.cos(a1);
      for (let i = 0; i < m - 1; i++) {
        const [r0, y0] = pts[i];
        const [r1, y1] = pts[i + 1];
        const nA = blend(i, 0);
        const nB = blend(i, 1);
        const A0 = [r0 * s0, y0, r0 * c0];
        const A1 = [r0 * s1, y0, r0 * c1];
        const B0 = [r1 * s0, y1, r1 * c0];
        const B1 = [r1 * s1, y1, r1 * c1];
        const n00 = [nA[0] * s0, nA[1], nA[0] * c0];
        const n01 = [nA[0] * s1, nA[1], nA[0] * c1];
        const n10 = [nB[0] * s0, nB[1], nB[0] * c0];
        const n11 = [nB[0] * s1, nB[1], nB[0] * c1];
        if (r0 > 1e-6) this.tri(A0, A1, B1, n00, n01, n11);
        if (r1 > 1e-6) this.tri(A0, B1, B0, n00, n11, n10);
        else if (r0 <= 1e-6) continue;
      }
    }
    if (!full && closed) {
      const ring = profile.map((p) => new THREE.Vector2(p[0], p[1]));
      const tris = THREE.ShapeUtils.triangulateShape(ring, []);
      for (const end of [0, 1]) {
        const a = start + end * length;
        const s = Math.sin(a);
        const c = Math.cos(a);
        const nn = end ? [c, 0, -s] : [-c, 0, s];
        const v = (i) => [profile[i][0] * s, profile[i][1], profile[i][0] * c];
        for (const t of tris) this.tri(v(t[0]), v(t[1]), v(t[2]), nn, nn, nn);
      }
    }
    return this;
  }

  /** 모따기한 원기둥(Y축) */
  cyl(r, y0, y1, seg = 20, c = 0.02, rTop = r) {
    c = Math.min(c, (y1 - y0) * 0.45, r * 0.5, rTop * 0.5 || r);
    return this.lathe(
      [
        [0, y0],
        [r - c, y0],
        [r, y0 + c],
        [rTop, y1 - c],
        [Math.max(rTop - c, 0), y1],
        [0, y1],
      ],
      seg,
      { crease: 0.95 },
    );
  }

  /** 속이 빈 고리(Y축) */
  ring(rIn, rOut, y0, y1, seg = 32, c = 0.02, arc = {}) {
    c = Math.min(c, (y1 - y0) * 0.45, (rOut - rIn) * 0.45);
    return this.lathe(
      [
        [rIn + c, y0],
        [rOut - c, y0],
        [rOut, y0 + c],
        [rOut, y1 - c],
        [rOut - c, y1],
        [rIn + c, y1],
        [rIn, y1 - c],
        [rIn, y0 + c],
      ],
      seg,
      { closed: true, crease: 0.95, ...arc },
    );
  }

  sphere(r, seg = 24, rings = 12, { from = 0, to = Math.PI, squash = 1 } = {}) {
    const pts = [];
    for (let i = 0; i <= rings; i++) {
      const a = Math.PI - (from + ((to - from) * i) / rings);
      pts.push([Math.max(0, Math.sin(a) * r), Math.cos(a) * r * squash]);
    }
    return this.lathe(pts, seg, { crease: 1.2 });
  }

  /** 점들을 부드럽게 잇는 관(호스 · 케이블 · 손잡이) */
  tube(points, r, seg = 8, steps = 16, closed = false) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), closed);
    const frames = curve.computeFrenetFrames(steps, closed);
    const P = curve.getPoints(steps);
    const at = (i, j) => {
      const a = (j / seg) * TAU;
      const N = frames.normals[i];
      const B = frames.binormals[i];
      const nx = Math.cos(a) * N.x + Math.sin(a) * B.x;
      const ny = Math.cos(a) * N.y + Math.sin(a) * B.y;
      const nz = Math.cos(a) * N.z + Math.sin(a) * B.z;
      return [[P[i].x + nx * r, P[i].y + ny * r, P[i].z + nz * r], [nx, ny, nz]];
    };
    for (let i = 0; i < steps; i++)
      for (let j = 0; j < seg; j++) {
        const [a, na] = at(i, j);
        const [b, nb] = at(i + 1, j);
        const [c, nc] = at(i + 1, j + 1);
        const [d, nd] = at(i, j + 1);
        this.quad(a, b, c, d, na, nb, nc, nd);
      }
    return this;
  }

  get triangles() {
    return this.pos.length / 9;
  }

  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('aSurf', new THREE.Float32BufferAttribute(this.srf, 3));
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  }
}

/** 둥근 모서리 사각형 윤곽 */
export function roundRect(w, d, r, steps = 3) {
  const out = [];
  const corners = [
    [w / 2 - r, d / 2 - r, 0],
    [-w / 2 + r, d / 2 - r, 1],
    [-w / 2 + r, -d / 2 + r, 2],
    [w / 2 - r, -d / 2 + r, 3],
  ];
  for (const [cx, cz, q] of corners)
    for (let i = 0; i <= steps; i++) {
      const a = ((q + i / steps) * Math.PI) / 2;
      out.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
    }
  return out;
}

/** 양 끝이 반원인 긴 윤곽(무한궤도) */
export function stadium(length, height, steps = 8) {
  const r = height / 2;
  const half = length / 2 - r;
  const out = [];
  for (let i = 0; i <= steps; i++) {
    const a = -Math.PI / 2 + (i / steps) * Math.PI;
    out.push([half + Math.cos(a) * r, Math.sin(a) * r]);
  }
  for (let i = 0; i <= steps; i++) {
    const a = Math.PI / 2 + (i / steps) * Math.PI;
    out.push([-half + Math.cos(a) * r, Math.sin(a) * r]);
  }
  return out;
}
