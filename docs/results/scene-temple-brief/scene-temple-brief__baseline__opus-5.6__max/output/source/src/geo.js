// 정점 쌓기 도구: 닳은 석재 블록, 뿌리 관, 높이판 등. (브라우저·node 공용)
import { BufferAttribute, BufferGeometry, Vector3 } from 'three';
import { clamp, fbm3, mix, noise3, smooth, TAU } from './math.js';

class Buf {
  constructor(T, n = 1 << 15) {
    this.a = new T(n);
    this.n = 0;
  }
  need(k) {
    if (this.n + k > this.a.length) {
      const b = new this.a.constructor(Math.max(this.a.length * 2, this.n + k));
      b.set(this.a);
      this.a = b;
    }
  }
  cut() {
    return this.a.slice(0, this.n);
  }
}
const axis = (h, r, seg, fine) => {
  const a = fine ? [-h, -h + r * 0.45, -h + r] : [-h, -h + r],
    len = 2 * (h - r),
    n = Math.max(1, Math.round(len / seg));
  for (let i = 1; i < n; i++) a.push(-h + r + (len * i) / n);
  if (fine) a.push(h - r, h - r * 0.45, h);
  else a.push(h - r, h);
  return a;
};

export class Mesher {
  constructor() {
    this.P = new Buf(Float32Array);
    this.N = new Buf(Float32Array);
    this.A = new Buf(Uint8Array);
    this.UV = new Buf(Float32Array);
    this.I = new Buf(Uint32Array);
  }
  get count() {
    return this.P.n / 3;
  }
  vert(x, y, z, nx, ny, nz, ao = 1, curv = 0.5, rnd = 0, w = 0, u = 0, v = 0) {
    const { P, N, A, UV } = this;
    P.need(3);
    N.need(3);
    A.need(4);
    UV.need(2);
    P.a[P.n++] = x;
    P.a[P.n++] = y;
    P.a[P.n++] = z;
    N.a[N.n++] = nx;
    N.a[N.n++] = ny;
    N.a[N.n++] = nz;
    A.a[A.n++] = clamp(ao) * 255;
    A.a[A.n++] = clamp(curv) * 255;
    A.a[A.n++] = clamp(rnd) * 255;
    A.a[A.n++] = clamp(w) * 255;
    UV.a[UV.n++] = u;
    UV.a[UV.n++] = v;
    return P.n / 3 - 1;
  }
  tri(a, b, c) {
    const I = this.I;
    I.need(3);
    I.a[I.n++] = a;
    I.a[I.n++] = b;
    I.a[I.n++] = c;
  }

  /**
   * 모서리가 닳은 석재 블록.
   * o.front: 드러난 면의 방향 [x,y,z] (줄눈 안쪽 차폐 계산), o.skip: 생략할 면 비트(-x,+x,-y,+y,-z,+z)
   */
  block(cx, cy, cz, sx, sy, sz, o = {}) {
    const hx = sx / 2,
      hy = sy / 2,
      hz = sz / 2,
      r = Math.min(o.r ?? 0.035, hx * 0.49, hy * 0.49, hz * 0.49),
      seg = o.seg ?? 0.32,
      fine = o.fine ?? true;
    const rnd = o.rnd ?? 0.5,
      amp = o.amp ?? 0.012,
      chip = o.chip ?? 0.05,
      skip = o.skip ?? 0,
      moss = o.moss ?? 0,
      f = o.front,
      B = o.basis;
    const [ax, ay, az] = B
      ? B
      : [
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1],
        ];
    const ys = o.yaw ?? 0,
      ps = o.pitch ?? 0,
      rs = o.roll ?? 0,
      cyw = Math.cos(ys),
      syw = Math.sin(ys),
      cp = Math.cos(ps),
      sp = Math.sin(ps),
      cr = Math.cos(rs),
      sr = Math.sin(rs);
    const H = [hx, hy, hz],
      ax3 = [axis(hx, r, seg, fine), axis(hy, r, seg, fine), axis(hz, r, seg, fine)];
    const fd = f ? Math.abs(f[0]) * hx + Math.abs(f[1]) * hy + Math.abs(f[2]) * hz : 0;
    for (let face = 0; face < 6; face++) {
      if (skip & (1 << face)) continue;
      const a = face >> 1,
        s = face & 1 ? 1 : -1,
        b = (a + 1) % 3,
        c = (a + 2) % 3,
        ub = ax3[b],
        uc = ax3[c],
        start = this.count,
        q = [0, 0, 0];
      for (let j = 0; j < uc.length; j++)
        for (let i = 0; i < ub.length; i++) {
          q[a] = s * H[a];
          q[b] = ub[i];
          q[c] = uc[j];
          const ix = clamp(q[0], -hx + r, hx - r),
            iy = clamp(q[1], -hy + r, hy - r),
            iz = clamp(q[2], -hz + r, hz - r);
          let nx = q[0] - ix,
            ny = q[1] - iy,
            nz = q[2] - iz;
          const l = Math.hypot(nx, ny, nz) || 1;
          nx /= l;
          ny /= l;
          nz /= l;
          let px = ix + nx * r,
            py = iy + ny * r,
            pz = iz + nz * r;
          const e = clamp((1 - Math.max(Math.abs(nx), Math.abs(ny), Math.abs(nz))) / 0.29),
            kx = px + cx * 3.1 + rnd * 37,
            ky = py + cy * 2.7 + rnd * 11,
            kz = pz + cz * 3.3;
          // 큰 울퉁불퉁함 + 모서리 깨짐
          const n0 = noise3(kx * 2.6, ky * 2.6, kz * 2.6) * amp + noise3(kx * 7, ky * 7, kz * 7) * amp * 0.35,
            ch = e * chip * Math.max(0, noise3(kx * 3.7 + 9, ky * 3.7, kz * 3.7) - 0.05);
          const g = 0.09,
            gx = noise3((kx + g) * 2.6, ky * 2.6, kz * 2.6) * amp - noise3(kx * 2.6, ky * 2.6, kz * 2.6) * amp,
            gy = noise3(kx * 2.6, (ky + g) * 2.6, kz * 2.6) * amp - noise3(kx * 2.6, ky * 2.6, kz * 2.6) * amp,
            gz = noise3(kx * 2.6, ky * 2.6, (kz + g) * 2.6) * amp - noise3(kx * 2.6, ky * 2.6, kz * 2.6) * amp;
          px += nx * (n0 - ch);
          py += ny * (n0 - ch);
          pz += nz * (n0 - ch);
          nx -= gx / g;
          ny -= gy / g;
          nz -= gz / g;
          let ao = 1;
          if (f) {
            const d = fd - (px * f[0] + py * f[1] + pz * f[2]);
            ao = clamp(Math.exp(-Math.max(0, d - r * 0.35) * 9));
          }
          // 회전(roll z → pitch x → yaw y) 후 기저 변환
          const rot = (x, y, z) => {
            let X = x * cr - y * sr,
              Y = x * sr + y * cr,
              Z = z;
            let y2 = Y * cp - Z * sp;
            Z = Y * sp + Z * cp;
            Y = y2;
            const x2 = X * cyw + Z * syw;
            Z = -X * syw + Z * cyw;
            X = x2;
            return [X * ax[0] + Y * ay[0] + Z * az[0], X * ax[1] + Y * ay[1] + Z * az[1], X * ax[2] + Y * ay[2] + Z * az[2]];
          };
          const p = rot(px, py, pz),
            m = rot(nx, ny, nz),
            ml = Math.hypot(...m);
          this.vert(cx + p[0], cy + p[1], cz + p[2], m[0] / ml, m[1] / ml, m[2] / ml, ao, 0.5 + 0.4 * e, rnd, moss);
        }
      const w = ub.length;
      for (let j = 0; j < uc.length - 1; j++)
        for (let i = 0; i < w - 1; i++) {
          const k = start + j * w + i;
          if (s > 0) {
            this.tri(k, k + 1, k + w + 1);
            this.tri(k, k + w + 1, k + w);
          } else {
            this.tri(k, k + w + 1, k + 1);
            this.tri(k, k + w, k + w + 1);
          }
        }
    }
    return this;
  }

  /** 점들을 따라가는 관(뿌리·덩굴·줄기). pts: [x,y,z,r] 배열 */
  tube(pts, { sides = 8, rnd = 0.5, lump = 0.12, lobes = 0, uvU = 1, uvV = 0.5, ao = null, cap = false, flat = 1, curv = 0.5 } = {}) {
    const n = pts.length,
      T = new Vector3(),
      N = new Vector3(),
      B = new Vector3(),
      pT = new Vector3(),
      ax = new Vector3();
    let len = 0;
    const start = this.count;
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)],
        b = pts[Math.min(n - 1, i + 1)],
        p = pts[i];
      T.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
      if (i === 0) {
        N.set(Math.abs(T.y) < 0.9 ? 0 : 1, Math.abs(T.y) < 0.9 ? 1 : 0, 0)
          .cross(T)
          .normalize();
      } else {
        ax.crossVectors(pT, T);
        const s = ax.length();
        if (s > 1e-6) {
          ax.divideScalar(s);
          N.applyAxisAngle(ax, Math.asin(clamp(s, -1, 1)));
        }
        N.addScaledVector(T, -N.dot(T)).normalize();
      }
      B.crossVectors(T, N);
      pT.copy(T);
      if (i) len += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]);
      const dr = (b[3] - a[3]) / (Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1);
      for (let j = 0; j <= sides; j++) {
        const th = (j / sides) * TAU,
          c = Math.cos(th),
          s = Math.sin(th);
        let r = p[3] * (1 + lump * noise3(c * 1.1 + rnd * 50, s * 1.1, len * (0.6 / Math.max(p[3], 0.04)) + rnd * 9));
        if (lobes) r *= 1 + 0.16 * Math.cos(th * lobes + rnd * 9 + len * 0.5);
        const nx = N.x * c + B.x * s * flat,
          ny = N.y * c + B.y * s * flat,
          nz = N.z * c + B.z * s * flat;
        const qx = nx - T.x * dr,
          qy = ny - T.y * dr,
          qz = nz - T.z * dr,
          l = Math.hypot(qx, qy, qz) || 1;
        this.vert(
          p[0] + nx * r,
          p[1] + ny * r,
          p[2] + nz * r,
          qx / l,
          qy / l,
          qz / l,
          ao ? ao(i / (n - 1), p) : 1,
          curv,
          rnd,
          0,
          (j / sides) * uvU,
          len * uvV,
        );
      }
    }
    const w = sides + 1;
    for (let i = 0; i < n - 1; i++)
      for (let j = 0; j < sides; j++) {
        const k = start + i * w + j;
        this.tri(k, k + 1, k + w + 1);
        this.tri(k, k + w + 1, k + w);
      }
    if (cap) {
      const e = pts[n - 1],
        c = this.vert(e[0], e[1], e[2], T.x, T.y, T.z, 1, 0.5, rnd);
      for (let j = 0; j < sides; j++) this.tri(start + (n - 1) * w + j, start + (n - 1) * w + j + 1, c);
    }
    return this;
  }

  /** 함수 f(u,v)→[x,y,z] 로 정의된 판 */
  sheet(nu, nv, f, aux = () => [1, 0.5, 0.5, 0], flip = false) {
    const start = this.count,
      pos = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pos.push(f(i / nu, j / nv));
    const at = (i, j) => pos[clamp(j, 0, nv) * (nu + 1) + clamp(i, 0, nu)],
      sg = flip ? -1 : 1;
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const a = at(i - 1, j),
          b = at(i + 1, j),
          c = at(i, j - 1),
          d = at(i, j + 1),
          ux = b[0] - a[0],
          uy = b[1] - a[1],
          uz = b[2] - a[2],
          vx = d[0] - c[0],
          vy = d[1] - c[1],
          vz = d[2] - c[2];
        let nx = uy * vz - uz * vy,
          ny = uz * vx - ux * vz,
          nz = ux * vy - uy * vx;
        const l = (Math.hypot(nx, ny, nz) || 1) * sg,
          p = at(i, j),
          x = aux(i / nu, j / nv, p);
        this.vert(p[0], p[1], p[2], nx / l, ny / l, nz / l, x[0], x[1], x[2], x[3], i / nu, j / nv);
      }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const k = start + j * (nu + 1) + i,
          w = nu + 1;
        if (flip) {
          this.tri(k, k + w + 1, k + 1);
          this.tri(k, k + w, k + w + 1);
        } else {
          this.tri(k, k + 1, k + w + 1);
          this.tri(k, k + w + 1, k + w);
        }
      }
    return this;
  }

  geometry({ uv = false } = {}) {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(this.P.cut(), 3));
    g.setAttribute('normal', new BufferAttribute(this.N.cut(), 3));
    g.setAttribute('aAux', new BufferAttribute(this.A.cut(), 4, true));
    if (uv) g.setAttribute('uv', new BufferAttribute(this.UV.cut(), 2));
    g.setIndex(new BufferAttribute(this.I.cut(), 1));
    g.computeBoundingSphere();
    return g;
  }
}

/** 부드러운 곡선 표본 (centripetal 이 아닌 단순 Catmull-Rom). keys: [x,y,z,r] */
export function spline(keys, per = 8) {
  const out = [],
    n = keys.length;
  for (let i = 0; i < n - 1; i++) {
    const a = keys[Math.max(0, i - 1)],
      b = keys[i],
      c = keys[i + 1],
      d = keys[Math.min(n - 1, i + 2)];
    for (let k = 0; k < per; k++) {
      const t = k / per,
        t2 = t * t,
        t3 = t2 * t;
      out.push(
        [0, 1, 2, 3].map(
          (j) =>
            0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3),
        ),
      );
      if (out[out.length - 1][3] < 0.002) out[out.length - 1][3] = 0.002;
    }
  }
  out.push(keys[n - 1].slice());
  return out;
}
export { clamp, fbm3, mix, noise3, smooth, TAU };
