// 석재 블록/튜브 메시 빌더. 결과는 하나의 큰 버퍼로 합쳐진다.
import * as THREE from 'three';
import { rng, noise3, clamp } from './rng.js';

export const UVH = 4; // uvh 속성의 정규화 단위(m)

export class Builder {
  constructor(cap = 1 << 15) {
    this.cap = cap; this.icap = cap * 4; this.nv = 0; this.ni = 0;
    this.pos = new Float32Array(cap * 3); this.nrm = new Int8Array(cap * 4); this.tan = new Int8Array(cap * 4);
    this.uvh = new Int16Array(cap * 4); this.sd = new Uint8Array(cap * 4); this.idx = new Uint32Array(this.icap);
  }
  grow(n, m) {
    if (this.nv + n > this.cap) {
      while (this.nv + n > this.cap) this.cap *= 2;
      for (const [k, s, T] of [['pos', 3, Float32Array], ['nrm', 4, Int8Array], ['tan', 4, Int8Array], ['uvh', 4, Int16Array], ['sd', 4, Uint8Array]]) {
        const a = new T(this.cap * s); a.set(this[k]); this[k] = a;
      }
    }
    if (this.ni + m > this.icap) { while (this.ni + m > this.icap) this.icap *= 2; const a = new Uint32Array(this.icap); a.set(this.idx); this.idx = a; }
  }
  vert(x, y, z, nx, ny, nz, tx, ty, tz, u, v, hu, hv, s0, s1, s2, s3) {
    const i = this.nv++; const p = i * 3, q = i * 4;
    this.pos[p] = x; this.pos[p + 1] = y; this.pos[p + 2] = z;
    this.nrm[q] = Math.round(nx * 127); this.nrm[q + 1] = Math.round(ny * 127); this.nrm[q + 2] = Math.round(nz * 127);
    this.tan[q] = Math.round(tx * 127); this.tan[q + 1] = Math.round(ty * 127); this.tan[q + 2] = Math.round(tz * 127);
    const k = 32767 / UVH;
    this.uvh[q] = clamp(u * k, -32767, 32767); this.uvh[q + 1] = clamp(v * k, -32767, 32767); this.uvh[q + 2] = hu * k; this.uvh[q + 3] = hv * k;
    this.sd[q] = s0 * 255; this.sd[q + 1] = s1 * 255; this.sd[q + 2] = s2 * 255; this.sd[q + 3] = s3 * 255;
    return i;
  }
  /**
   * 모서리가 둥글고 표면이 울퉁불퉁한 돌 블록.
   * c: 중심, h: 반치수, B: 3x3 기저(열벡터 9개: X,Y,Z축), o: {r, amp, seed, skip(비트: +x1 -x2 +y4 -y8 +z16 -z32), chips, skew, cell, wear}
   */
  block(c, h, B, o = {}) {
    const { r: r0 = 0.03, amp = 0.012, seed = 1, skip = 0, chips = 1, skew = 0.012, cell = 0.42, wear = 0.5, flag = 0, taper = 0 } = o;
    const R = rng(seed * 7919 + 13);
    const r = Math.min(r0, h[0] * 0.45, h[1] * 0.45, h[2] * 0.45);
    const s0 = R(), s1 = R(), off = [R() * 50, R() * 50, R() * 50];
    const sk = []; for (let i = 0; i < 24; i++) sk.push((R() * 2 - 1) * skew);
    const ch = []; for (let i = 0; i < chips; i++) ch.push([R.sign() * h[0], R.sign() * h[1], R.sign() * h[2], R.range(0.06, 0.2) * Math.min(1, Math.min(h[0], h[1], h[2]) * 4)]);
    const X = [B[0], B[1], B[2]], Y = [B[3], B[4], B[5]], Z = [B[6], B[7], B[8]];
    const axes = [[1, 2, 0], [2, 0, 1], [0, 1, 2]]; // 면 법선축별 (u,v,n)
    const F = [[0, 1, 1], [0, -1, 2], [1, 1, 4], [1, -1, 8], [2, 1, 16], [2, -1, 32]];
    const loops = (hh) => {
      const n = Math.max(1, Math.round((hh * 2) / cell)); const a = [-1, -(1 - r / hh)];
      for (let i = 1; i < n; i++) a.push(-1 + (2 * i) / n);
      a.push(1 - r / hh, 1); return a;
    };
    const P = [0, 0, 0], I = [0, 0, 0], D = [0, 0, 0];
    for (const [ax, sg, bit] of F) {
      if (skip & bit) continue;
      const [ua, va] = ax === 0 ? [2, 1] : ax === 1 ? [0, 2] : [0, 1];
      const lu = loops(h[ua]), lv = loops(h[va]); const nu = lu.length, nvv = lv.length;
      this.grow(nu * nvv, (nu - 1) * (nvv - 1) * 6);
      const base = this.nv;
      for (let j = 0; j < nvv; j++) for (let i = 0; i < nu; i++) {
        P[ua] = lu[i] * h[ua]; P[va] = lv[j] * h[va]; P[ax] = sg * h[ax];
        let L = 0;
        for (let k = 0; k < 3; k++) { I[k] = clamp(P[k], -(h[k] - r), h[k] - r); D[k] = P[k] - I[k]; L += D[k] * D[k]; }
        L = Math.sqrt(L) || 1; D[0] /= L; D[1] /= L; D[2] /= L;
        let x = I[0] + D[0] * r, y = I[1] + D[1] * r, z = I[2] + D[2] * r;
        // 비뚤어짐(모서리 8개 이동의 삼선형 보간)
        const a = (x / h[0] + 1) * 0.5, b = (y / h[1] + 1) * 0.5, g = (z / h[2] + 1) * 0.5;
        let dx = 0, dy = 0, dz = 0;
        for (let q = 0; q < 8; q++) { const w = (q & 1 ? a : 1 - a) * (q & 2 ? b : 1 - b) * (q & 4 ? g : 1 - g); dx += w * sk[q * 3]; dy += w * sk[q * 3 + 1]; dz += w * sk[q * 3 + 2]; }
        // 표면 요철
        const f1 = 2.1, px = x * f1 + off[0], py = y * f1 + off[1], pz = z * f1 + off[2];
        const nf = (X1, Y1, Z1) => noise3(X1, Y1, Z1) + 0.45 * noise3(X1 * 2.7 + 9, Y1 * 2.7, Z1 * 2.7);
        const n0 = nf(px, py, pz), e = 0.12;
        const gx = (nf(px + e, py, pz) - n0) / e * f1, gy = (nf(px, py + e, pz) - n0) / e * f1, gz = (nf(px, py, pz + e) - n0) / e * f1;
        const dn = gx * D[0] + gy * D[1] + gz * D[2];
        let nx = D[0] - amp * (gx - D[0] * dn), ny = D[1] - amp * (gy - D[1] * dn), nz = D[2] - amp * (gz - D[2] * dn);
        x += dx + D[0] * amp * n0; y += dy + D[1] * amp * n0; z += dz + D[2] * amp * n0;
        if (taper) z *= 1 + taper * (x / h[0] + 1) * 0.5; // 바깥쪽이 넓은 쐐기돌
        // 깨진 모서리
        for (const k of ch) { const ex = x - k[0], ey = y - k[1], ez = z - k[2]; const q = Math.sqrt(ex * ex + ey * ey + ez * ez);
          if (q < k[3]) { const t = (k[3] - q) * 0.75, m = Math.sqrt(k[0] * k[0] + k[1] * k[1] + k[2] * k[2]); const cx = -k[0] / m, cy = -k[1] / m, cz = -k[2] / m;
            x += cx * t; y += cy * t; z += cz * t; nx -= cx * 0.6; ny -= cy * 0.6; nz -= cz * 0.6; } }
        const nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        const wx = c[0] + X[0] * x + Y[0] * y + Z[0] * z, wy = c[1] + X[1] * x + Y[1] * y + Z[1] * z, wz = c[2] + X[2] * x + Y[2] * y + Z[2] * z;
        const T = ua === 0 ? X : ua === 1 ? Y : Z;
        this.vert(wx, wy, wz, X[0] * nx + Y[0] * ny + Z[0] * nz, X[1] * nx + Y[1] * ny + Z[1] * nz, X[2] * nx + Y[2] * ny + Z[2] * nz,
          T[0], T[1], T[2], P[ua], P[va], h[ua], h[va], s0, s1, wear, flag); this.tan[(this.nv - 1) * 4 + 3] = (ax === 2 ? sg : -sg) * 127;
      }
      // 감는 방향: u x v 가 법선과 같은 방향이면 그대로
      const pos = (ua === 2 && va === 1 ? -1 : ua === 0 && va === 2 ? -1 : 1) * sg > 0;
      for (let j = 0; j < nvv - 1; j++) for (let i = 0; i < nu - 1; i++) {
        const p0 = base + j * nu + i, p1 = p0 + 1, p2 = p0 + nu, p3 = p2 + 1; const q = this.idx; let n = this.ni;
        if (pos) { q[n++] = p0; q[n++] = p1; q[n++] = p3; q[n++] = p0; q[n++] = p3; q[n++] = p2; }
        else { q[n++] = p0; q[n++] = p3; q[n++] = p1; q[n++] = p0; q[n++] = p2; q[n++] = p3; }
        this.ni = n;
      }
    }
  }
  geometry() {
    const g = new THREE.BufferGeometry(); const n = this.nv;
    g.setAttribute('position', new THREE.BufferAttribute(this.pos.slice(0, n * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nrm.slice(0, n * 4), 4, true));
    g.setAttribute('aTan', new THREE.BufferAttribute(this.tan.slice(0, n * 4), 4, true));
    g.setAttribute('aUVH', new THREE.BufferAttribute(this.uvh.slice(0, n * 4), 4, true));
    g.setAttribute('aSeed', new THREE.BufferAttribute(this.sd.slice(0, n * 4), 4, true));
    g.setIndex(new THREE.BufferAttribute(this.idx.slice(0, this.ni), 1));
    return g;
  }
}
export const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
// y축 회전 기저 + 약간의 기울임
export function yaw(a, tx = 0, tz = 0) {
  const c = Math.cos(a), s = Math.sin(a);
  const X = [c, 0, -s], Z = [s, 0, c];
  // 작은 기울임: X축으로 tx, Z축으로 tz
  const Y = [0, 1, 0]; const y = [Y[0] + X[0] * tz + Z[0] * tx, 1, Y[2] + X[2] * tz + Z[2] * tx];
  const L = Math.hypot(...y); y[0] /= L; y[1] /= L; y[2] /= L;
  const d = X[0] * y[0] + X[1] * y[1] + X[2] * y[2]; const x = [X[0] - y[0] * d, X[1] - y[1] * d, X[2] - y[2] * d]; const l = Math.hypot(...x); x[0] /= l; x[1] /= l; x[2] /= l;
  const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  return [...x, ...y, ...z];
}

/** 곡선을 따라가는 튜브(뿌리, 덩굴, 나무줄기). pts: [x,y,z,r][] */
export class TubeBuilder {
  constructor() { this.p = []; this.n = []; this.u = []; this.i = []; }
  tube(pts, sides = 8, o = {}) {
    const { lump = 0.12, seed = 1, cap = false, flutes = 0 } = o; const N = pts.length; if (N < 2) return;
    const base = this.p.length / 3; let len = 0;
    // 병렬 이동 프레임
    let px = 1, py = 0, pz = 0;
    for (let i = 0; i < N; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], c = pts[i];
      let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2]; const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
      if (i === 0) { if (Math.abs(tx) > 0.8) { px = 0; pz = 1; } }
      const d = px * tx + py * ty + pz * tz; px -= d * tx; py -= d * ty; pz -= d * tz; const pl = Math.hypot(px, py, pz) || 1; px /= pl; py /= pl; pz /= pl;
      const qx = ty * pz - tz * py, qy = tz * px - tx * pz, qz = tx * py - ty * px;
      if (i > 0) len += Math.hypot(c[0] - pts[i - 1][0], c[1] - pts[i - 1][1], c[2] - pts[i - 1][2]);
      for (let k = 0; k <= sides; k++) {
        const an = (k % sides) / sides * Math.PI * 2, ca = Math.cos(an), sa = Math.sin(an);
        const nx = px * ca + qx * sa, ny = py * ca + qy * sa, nz = pz * ca + qz * sa;
        const fl = flutes ? 1 + 0.16 * Math.sin(an * flutes + seed) * Math.min(1, c[3] * 3) : 1;
        const rr = c[3] * fl * (1 + lump * noise3(nx * 1.7 + seed * 3.1, ny * 1.7 + len * 1.3, nz * 1.7 + len * 0.9));
        this.p.push(c[0] + nx * rr, c[1] + ny * rr, c[2] + nz * rr); this.n.push(nx, ny, nz); this.u.push(k / sides * Math.max(1, Math.round(c[3] * 14)), len, c[3], seed % 7);
      }
    }
    for (let i = 0; i < N - 1; i++) for (let k = 0; k < sides; k++) { const a = base + i * (sides + 1) + k, b = a + sides + 1; this.i.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('aTube', new THREE.Float32BufferAttribute(this.u, 4)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(this.i), 1)); return g;
  }
}
// 캣멀롬 보간으로 점을 촘촘하게
export function resample(pts, n) {
  const out = []; const N = pts.length;
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1)) * (N - 1), k = Math.min(N - 2, Math.floor(t)), f = t - k;
    const a = pts[Math.max(0, k - 1)], b = pts[k], c = pts[k + 1], d = pts[Math.min(N - 1, k + 2)]; const r = [];
    for (let j = 0; j < 4; j++) r.push(0.5 * (2 * b[j] + (-a[j] + c[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * f * f * f));
    out.push(r);
  }
  return out;
}
