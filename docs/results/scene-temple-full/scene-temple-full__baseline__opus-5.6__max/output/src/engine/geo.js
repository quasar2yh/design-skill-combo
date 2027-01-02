import * as THREE from 'three';
import { rng } from './core.js';

/* 3D 펄린 노이즈(정점 변형용) */
const PERM = new Uint8Array(512);
{ const r = rng(7); const a = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } for (let i = 0; i < 512; i++) PERM[i] = a[i & 255]; }
const gradDot = (h, x, y, z) => { const u = (h & 8) ? y : x, v = (h & 12) === 0 ? y : ((h & 13) === 12 ? x : z); return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); };
const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
export function noise3(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); x -= X; y -= Y; z -= Z;
  const u = fade(x), v = fade(y), w = fade(z), P = PERM, xi = X & 255, yi = Y & 255, zi = Z & 255;
  const A = P[xi] + yi, AA = P[A & 255 | 0] + zi, AB = P[(A + 1) & 255] + zi, B = P[(xi + 1) & 255] + yi, BA = P[B & 255] + zi, BB = P[(B + 1) & 255] + zi;
  const g = (i, a, b, c) => gradDot(P[i & 255] & 15, a, b, c);
  const l = (a, b, k) => a + (b - a) * k;
  return l(l(l(g(AA, x, y, z), g(BA, x - 1, y, z), u), l(g(AB, x, y - 1, z), g(BB, x - 1, y - 1, z), u), v),
    l(l(g(AA + 1, x, y, z - 1), g(BA + 1, x - 1, y, z - 1), u), l(g(AB + 1, x, y - 1, z - 1), g(BB + 1, x - 1, y - 1, z - 1), u), v), w);
}
export const fbm3 = (x, y, z, o = 3) => { let a = 0.5, r = 0; for (let i = 0; i < o; i++) { r += a * noise3(x, y, z); x = x * 2.03 + 17.1; y = y * 2.03 + 3.7; z = z * 2.03 + 9.2; a *= 0.5; } return r; };

/* 늘어나는 정점 버퍼. aux = (틈 어둠, 난수, 이끼 편향, 색 편향) */
export class Mesh3 {
  constructor() { this.cap = 4096; this.n = 0; this.p = new Float32Array(this.cap * 3); this.nn = new Float32Array(this.cap * 3); this.uv = new Float32Array(this.cap * 2); this.a = new Float32Array(this.cap * 4); this.idx = []; }
  grow(k) { while (this.n + k > this.cap) { this.cap *= 2; for (const [f, s] of [['p', 3], ['nn', 3], ['uv', 2], ['a', 4]]) { const b = new Float32Array(this.cap * s); b.set(this[f]); this[f] = b; } } }
  v(x, y, z, u, v, a0, a1, a2, a3) { const i = this.n; if (i + 1 > this.cap) this.grow(1); this.p[i * 3] = x; this.p[i * 3 + 1] = y; this.p[i * 3 + 2] = z; this.uv[i * 2] = u; this.uv[i * 2 + 1] = v; const q = i * 4; this.a[q] = a0; this.a[q + 1] = a1; this.a[q + 2] = a2; this.a[q + 3] = a3; this.n++; return i; }
  // [from, to) 정점의 노멀을 삼각형에서 누적. weld가 있으면 같은 자리의 정점을 합친다
  normals(i0, v0, weld) {
    const { p, nn, idx } = this;
    for (let i = v0 * 3; i < this.n * 3; i++) nn[i] = 0;
    for (let i = i0; i < idx.length; i += 3) {
      const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3;
      const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      for (const q of [a, b, c]) { nn[q] += x; nn[q + 1] += y; nn[q + 2] += z; }
    }
    if (weld) for (const g of weld.values()) { if (g.length < 2) continue; let x = 0, y = 0, z = 0; for (const q of g) { x += nn[q * 3]; y += nn[q * 3 + 1]; z += nn[q * 3 + 2]; } for (const q of g) { nn[q * 3] = x; nn[q * 3 + 1] = y; nn[q * 3 + 2] = z; } }
    for (let i = v0; i < this.n; i++) { const q = i * 3, l = Math.hypot(nn[q], nn[q + 1], nn[q + 2]) || 1; nn[q] /= l; nn[q + 1] /= l; nn[q + 2] /= l; }
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.p.slice(0, this.n * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nn.slice(0, this.n * 3), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(this.uv.slice(0, this.n * 2), 2));
    g.setAttribute('aux', new THREE.BufferAttribute(this.a.slice(0, this.n * 4), 4));
    g.setIndex(this.n > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.idx), 1) : new THREE.BufferAttribute(new Uint16Array(this.idx), 1));
    g.computeBoundingSphere();
    return g;
  }

  /* 풍화된 돌 블록
     c 중심, s 크기, o: rot(Matrix4), map(함수), skip('xXyYzZ' 중 생략할 면, 대문자가 +), res 격자, r 모서리, bump, chip, front(깊이 기준 축), seed */
  block(c, s, o = {}) {
    const rnd = o.rnd || rng((o.seed || 1) + this.n * 0.37);
    const res = o.res || 0.12, r = Math.min(o.r ?? 0.03, Math.min(...s) * 0.45), bump = o.bump ?? 0.012, chip = o.chip ?? 0.05;
    const h = [s[0] / 2, s[1] / 2, s[2] / 2], skip = o.skip || '', sd = rnd() * 400, ou = rnd() * 7, ov = rnd() * 7, tone = rnd();
    const i0 = this.idx.length, v0 = this.n, weld = new Map();
    // 깨진 모서리: 임의의 평면으로 한 귀퉁이를 잘라낸다
    const cuts = []; const nc = rnd() < (o.breakage ?? 0.3) ? 1 + (rnd() < 0.3) : 0;
    for (let k = 0; k < nc; k++) { const n = [rnd.sign() * rnd.r(0.5, 1), rnd.sign() * rnd.r(0.5, 1), rnd.sign() * rnd.r(0.3, 1)]; const l = Math.hypot(...n); n.forEach((_, i) => n[i] /= l); cuts.push([n, Math.abs(n[0]) * h[0] + Math.abs(n[1]) * h[1] + Math.abs(n[2]) * h[2] - rnd.r(0.03, 0.10) * Math.min(2, (o.breakSize || 1))]); }
    const axes = [[0, 1, 2, 1], [0, 1, 2, -1], [1, 2, 0, 1], [1, 2, 0, -1], [2, 0, 1, 1], [2, 0, 1, -1]]; // u,v,n,sign
    const code = 'ZzXxYy';
    const list = hh => { const inner = Math.max(1, Math.round((2 * hh - 2 * r) / res)); const a = [-hh, -hh + r * 0.35]; for (let i = 0; i <= inner; i++) a.push(-hh + r + (2 * hh - 2 * r) * i / inner); a.push(hh - r * 0.35, hh); return a; };
    const q = [0, 0, 0], d = [0, 0, 0], out = [0, 0, 0];
    for (let f = 0; f < 6; f++) {
      if (skip.includes(code[f])) continue;
      const [U, V, N, S] = axes[f], lu = list(h[U]), lv = list(h[V]), nu = lu.length, nv = lv.length, base = this.n;
      this.grow(nu * nv);
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
        q[U] = lu[i]; q[V] = lv[j]; q[N] = S * h[N];
        const key = (Math.round((q[0] + h[0]) * 2000) * 20011 + Math.round((q[1] + h[1]) * 2000)) * 20011 + Math.round((q[2] + h[2]) * 2000);
        const edge = i === 0 || j === 0 || i === nu - 1 || j === nv - 1;
        let L = 0; for (let k = 0; k < 3; k++) { const cl = Math.min(h[k] - r, Math.max(-(h[k] - r), q[k])); d[k] = q[k] - cl; out[k] = cl; L += d[k] * d[k]; }
        L = Math.sqrt(L) || 1; d[0] /= L; d[1] /= L; d[2] /= L;
        const e = 1 - Math.max(Math.abs(d[0]), Math.abs(d[1]), Math.abs(d[2]));
        const X = out[0] + d[0] * r, Y = out[1] + d[1] * r, Z = out[2] + d[2] * r;
        const n1 = fbm3(X * 3.1 + sd, Y * 3.1, Z * 3.1, 3), n2 = fbm3(X * 11 + sd, Y * 11 + 5, Z * 11, 2);
        let disp = bump * (n1 * 1.6 + n2 * 0.5) - e * chip * (0.25 + Math.max(0, n2 * 1.9 + n1 * 1.2));
        let px = X + d[0] * disp, py = Y + d[1] * disp, pz = Z + d[2] * disp, cutK = 0;
        for (const [n, w] of cuts) { const m = px * n[0] + py * n[1] + pz * n[2] - w + n2 * 0.03; if (m > 0) { px -= n[0] * m; py -= n[1] * m; pz -= n[2] * m; cutK = 1; } }
        let ao = 1;
        if (o.front !== undefined) { const ax = Math.abs(o.front) - 1, sg = Math.sign(o.front); const dep = h[ax] - sg * [px, py, pz][ax]; ao = Math.exp(-Math.max(0, dep - r * 0.35) * (o.aoK ?? 30)) * 0.96 + 0.04; }
        if (o.ground !== undefined) ao *= 0.35 + 0.65 * Math.min(1, Math.max(0, (py + h[1]) / o.ground));
        if (o.rot) { const m = o.rot.elements; const x = px, y = py, z = pz; px = m[0] * x + m[4] * y + m[8] * z; py = m[1] * x + m[5] * y + m[9] * z; pz = m[2] * x + m[6] * y + m[10] * z; }
        px += c[0]; py += c[1]; pz += c[2];
        if (o.map) { const w = o.map(px, py, pz); px = w[0]; py = w[1]; pz = w[2]; }
        const id = this.v(px, py, pz, (N === 0 ? lv[j] : lu[i]) + ou, (N === 0 ? lu[i] : lv[j]) + ov, ao, tone, (o.moss || 0), cutK);
        if (edge) { const g = weld.get(key); if (g) g.push(id); else weld.set(key, [id]); }
      }
      const flip = (S > 0) !== !!o.mirror;
      for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) { const a = base + j * nu + i, b = a + 1, k = a + nu, l = k + 1; if (flip) this.idx.push(a, b, l, a, l, k); else this.idx.push(a, l, b, a, k, l); }
    }
    this.normals(i0, v0, weld);
    return this;
  }

  /* 벽돌 앞면 한 장: 가장자리가 접혀 들어가 깊은 틈이 된다. map(u,v,d) 에서 d는 벽 밖으로 나온 정도 */
  face(u0, u1, v0, v1, map, o = {}) {
    const r = o.rnd, b = o.b ?? 0.035, D = o.D ?? 0.16, res = o.res || 0.22, sd = r() * 400, ou = r() * 7, ov = r() * 7, tone = r(), push = (o.push ?? 0.03) * (r() - 0.5) * 2, bump = o.bump ?? 0.016;
    const list = (a, e) => { const n = Math.max(1, Math.round((e - a - 2 * b) / res)), p = [[a, -D, 0.04], [a, -b, 0.38], [a + b * 0.35, -b * 0.35, 0.8]]; for (let i = 0; i <= n; i++) p.push([a + b + (e - a - 2 * b) * i / n, 0, 1]); p.push([e - b * 0.35, -b * 0.35, 0.8], [e, -b, 0.38], [e, -D, 0.04]); return p; };
    const U = list(u0, u1), V = list(v0, v1), i0 = this.idx.length, base = this.n, w = U.length;
    const tiltU = (r() - 0.5) * 0.02, tiltV = (r() - 0.5) * 0.02, cu = (u0 + u1) / 2, cv = (v0 + v1) / 2;
    const broken = r() < (o.breakage ?? 0.25) ? [r() < 0.5 ? u0 : u1, r() < 0.5 ? v0 : v1, r.r(0.12, 0.3)] : null;
    this.grow(U.length * V.length);
    const side = (x, d, c) => (x < c ? x + d : x - d); // 접힌 옆면의 질감 좌표는 깊이만큼 바깥으로 이어진다
    for (const [v, dv, av] of V) for (const [u, du, au] of U) {
      let d = Math.min(du, dv); const p0 = map(u, v, 0), n1 = fbm3(p0[0] * 2.3 + sd, p0[1] * 2.3, p0[2] * 2.3, 3), n2 = fbm3(p0[0] * 9 + sd, p0[1] * 9, p0[2] * 9, 2); let cut = 0;
      const rim = d < 0 ? 1 : 0; d += push + (u - cu) * tiltU + (v - cv) * tiltV + bump * (n1 * 2 + n2 * 0.7) - rim * b * 1.4 * Math.max(0, n2 * 2 + n1);
      if (broken) { const q = Math.hypot(u - broken[0], v - broken[1]) + n2 * 0.1; if (q < broken[2]) { const k = (1 - q / broken[2]) * 0.14; d -= k; cut = Math.min(1, k * 14); } }
      const p = map(u + n2 * 0.012 * rim, v + n1 * 0.02 * rim, d); this.v(p[0], p[1], p[2], side(u, du, cu) + ou, side(v, dv, cv) + ov, Math.min(au, av), tone, o.moss || 0, cut);
    }
    const q0 = map(cu, cv, 0), qu = map(cu + 0.01, cv, 0), qv = map(cu, cv + 0.01, 0), qd = map(cu, cv, 0.01); const a = [0, 1, 2].map(k => qu[k] - q0[k]), c = [0, 1, 2].map(k => qv[k] - q0[k]), e = [0, 1, 2].map(k => qd[k] - q0[k]);
    const det = (a[1] * c[2] - a[2] * c[1]) * e[0] + (a[2] * c[0] - a[0] * c[2]) * e[1] + (a[0] * c[1] - a[1] * c[0]) * e[2];
    for (let j = 0; j < V.length - 1; j++) for (let i = 0; i < w - 1; i++) { const k = base + j * w + i, l = k + 1, m = k + w, n = m + 1; if (det > 0) this.idx.push(k, l, n, k, n, m); else this.idx.push(k, n, l, k, m, n); }
    this.normals(i0, base, null);
  }
  /* 벽돌 쌓기: 단 높이와 폭을 흐트러뜨리며 면을 채운다 */
  bricks(u0, u1, v0, v1, map, o) {
    const r = o.rnd, g = o.gap ?? 0.018; let v = v0, row = 0;
    while (v < v1 - 0.03) { let h = r.r(...o.h); if (v + h > v1 - o.h[0] * 0.6) h = v1 - v; let u = u0; if (o.wrap) u += r() * 0.0; let first = true;
      while (u < u1 - 0.03) { let w = r.r(...o.w) * (first && row % 2 ? 0.6 : 1); first = false; if (u + w > u1 - o.w[0] * 0.55) w = u1 - u; const skip = o.skip && o.skip(u + w / 2, v + h / 2, w, h, u, v); if (!skip) this.face(u + g / 2, u + w - g / 2, v + g / 2, v + h - g / 2, o.warp ? o.warp(u + w / 2, v + h / 2, map, r) : map, o); u += w; }
      v += h; row++; }
  }

  /* 격자 면: f(u,v) → [x,y,z], 선택적으로 uv와 aux */
  grid(nu, nv, f, o = {}) {
    const i0 = this.idx.length, v0 = this.n; this.grow((nu + 1) * (nv + 1));
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, p = f(u, v); const t = o.uv ? o.uv(u, v, p) : [u, v]; const a = o.aux ? o.aux(u, v, p) : [1, 0.5, 0, 0]; this.v(p[0], p[1], p[2], t[0], t[1], a[0], a[1], a[2], a[3]); }
    const w = nu + 1;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = v0 + j * w + i, b = a + 1, k = a + w, l = k + 1; if (o.flip) this.idx.push(a, l, b, a, k, l); else this.idx.push(a, b, l, a, l, k); }
    this.normals(i0, v0, null);
    if (o.wrapU) for (let j = 0; j <= nv; j++) { const a = (v0 + j * w) * 3, b = a + nu * 3, n = this.nn; for (let k = 0; k < 3; k++) n[a + k] = n[b + k] = (n[a + k] + n[b + k]) / 2; for (const q of [a, b]) { const l = Math.hypot(n[q], n[q + 1], n[q + 2]) || 1; n[q] /= l; n[q + 1] /= l; n[q + 2] /= l; } }
    return this;
  }

  /* 회전체(기둥, 잔, 그릇): prof = [[r,y],...] */
  lathe(prof, o = {}) {
    const seg = o.seg || 24, c = o.c || [0, 0, 0], sub = o.sub || 1; const pts = [];
    for (let i = 0; i < prof.length - 1; i++) for (let k = 0; k < sub; k++) pts.push([prof[i][0] + (prof[i + 1][0] - prof[i][0]) * k / sub, prof[i][1] + (prof[i + 1][1] - prof[i][1]) * k / sub]);
    pts.push(prof[prof.length - 1]);
    const n = pts.length - 1, rough = o.rough || 0, sd = o.seed || 0; let L = [0]; for (let i = 1; i <= n; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const tone = o.tone ?? 0.5;
    return this.grid(seg, n, (u, v) => {
      const i = Math.round(v * n), [r, y] = pts[i], a = -u * Math.PI * 2; let rr = r;
      if (o.flute) rr *= 1 - o.flute[1] * Math.pow(Math.abs(Math.cos(a * o.flute[0] / 2)), 1.5) * (o.fluteMask ? o.fluteMask(y) : 1);
      let x = Math.cos(a) * rr, z = Math.sin(a) * rr, yy = y;
      if (rough) { const d = fbm3(x * 4 + sd, y * 4, z * 4, 3) * rough; const s = 1 + d / Math.max(0.05, rr); x *= s; z *= s; yy += d * 0.3; }
      if (o.post) { const p = o.post(x, yy, z); x = p[0]; yy = p[1]; z = p[2]; }
      return [x + c[0], yy + c[1], z + c[2]];
    }, { wrapU: true, uv: (u, v) => [u * Math.max(0.2, pts[0][0]) * 6.283, L[Math.round(v * n)]], aux: (u, v, p) => o.aux ? o.aux(u, v, p) : [1, tone, o.moss || 0, 0] });
  }

  /* 곡선을 따라가는 관(뿌리, 덩굴, 줄기) */
  tube(pts, rad, o = {}) {
    const n = pts.length, seg = o.seg || 7; const T = new THREE.Vector3(), N = new THREE.Vector3(0.123, 0.3, 0.9), B = new THREE.Vector3(), P = i => pts[Math.max(0, Math.min(n - 1, i))];
    const i0 = this.idx.length, v0 = this.n; let len = 0; this.grow(n * (seg + 1)); const sd = o.seed || 0, tone = o.tone ?? 0.5;
    for (let i = 0; i < n; i++) {
      const a = P(i - 1), b = P(i + 1), c = P(i); T.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
      N.addScaledVector(T, -N.dot(T)); if (N.lengthSq() < 1e-6) N.set(T.y, T.z, T.x).addScaledVector(T, -T.dot(new THREE.Vector3(T.y, T.z, T.x))); N.normalize(); B.crossVectors(T, N);
      if (i) len += Math.hypot(c[0] - P(i - 1)[0], c[1] - P(i - 1)[1], c[2] - P(i - 1)[2]);
      const r = typeof rad === 'function' ? rad(i / (n - 1), i) : rad;
      for (let j = 0; j <= seg; j++) {
        const t = (j % seg) / seg * Math.PI * 2, cs = Math.cos(t), sn = Math.sin(t); let rr = r;
        if (o.rough) rr *= 1 + o.rough * 2 * fbm3(c[0] * 6 + cs + sd, c[1] * 6 + sn, c[2] * 6, 2);
        const fl = o.flat || 1; // 벽에 붙은 뿌리를 살짝 납작하게
        this.v(c[0] + (N.x * cs + B.x * sn) * rr, c[1] + (N.y * cs + B.y * sn) * rr, c[2] + (N.z * cs + B.z * sn) * rr * fl, j / seg * Math.max(0.1, r * 6.28), len, o.ao ? o.ao(i / (n - 1), c, N.z * cs + B.z * sn) : 1, tone, o.moss || 0, o.flex ? o.flex(i / (n - 1)) : 0);
      }
    }
    const w = seg + 1; for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = v0 + i * w + j, b = a + 1, k = a + w, l = k + 1; this.idx.push(a, l, k, a, b, l); }
    this.normals(i0, v0, null);
    for (let i = 0; i < n; i++) { const a = (v0 + i * w) * 3, b = a + seg * 3, q = this.nn; for (let k = 0; k < 3; k++) q[a + k] = q[b + k] = (q[a + k] + q[b + k]) / 2; }
    return this;
  }

  /* 다른 지오메트리를 변환해 합친다 */
  add(g, m, o = {}) {
    const p = g.attributes.position.array, nn = g.attributes.normal.array, uv = g.attributes.uv.array, a = g.attributes.aux.array, n = p.length / 3, base = this.n, e = m.elements; this.grow(n);
    const det = m.determinant() < 0;
    for (let i = 0; i < n; i++) {
      const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], u = nn[i * 3], v = nn[i * 3 + 1], w = nn[i * 3 + 2];
      const id = this.v(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14], uv[i * 2] + (o.uo || 0), uv[i * 2 + 1] + (o.vo || 0), a[i * 4], a[i * 4 + 1], a[i * 4 + 2] + (o.moss || 0), a[i * 4 + 3]);
      let nx = e[0] * u + e[4] * v + e[8] * w, ny = e[1] * u + e[5] * v + e[9] * w, nz = e[2] * u + e[6] * v + e[10] * w; const l = Math.hypot(nx, ny, nz) || 1; this.nn[id * 3] = nx / l; this.nn[id * 3 + 1] = ny / l; this.nn[id * 3 + 2] = nz / l;
    }
    const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) this.idx.push(base + ix[i], base + ix[i + (det ? 2 : 1)], base + ix[i + (det ? 1 : 2)]);
    return this;
  }
}

/* 깨진 돌덩이: 공 모양을 평면 여러 개로 깎는다 */
export function rubbleGeo(seed, sub = 5) {
  const r = rng(seed * 31 + 5), m = new Mesh3(), planes = [];
  for (let i = 0; i < 9; i++) { const a = r() * 6.283, z = r() * 2 - 1, q = Math.sqrt(1 - z * z); planes.push([Math.cos(a) * q, z, Math.sin(a) * q, r.r(0.52, 0.86)]); }
  const n = sub * 2; const weld = new Map(); const ax = [[0, 1, 2, 1], [0, 1, 2, -1], [1, 2, 0, 1], [1, 2, 0, -1], [2, 0, 1, 1], [2, 0, 1, -1]];
  for (const [U, V, N, S] of ax) { const base = m.n; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const q = [0, 0, 0]; q[U] = i / n * 2 - 1; q[V] = j / n * 2 - 1; q[N] = S; const key = Math.round(q[0] * 999) * 4e6 + Math.round(q[1] * 999) * 2001 + Math.round(q[2] * 999); const l = Math.hypot(...q); let k = 1; const d = q.map(x => x / l); for (const p of planes) { const t = d[0] * p[0] + d[1] * p[1] + d[2] * p[2]; if (t > 0) k = Math.min(k, p[3] / t); } k *= 1 + 0.16 * fbm3(d[0] * 2.5 + seed * 7, d[1] * 2.5, d[2] * 2.5, 3); const y = d[1] * k; const id = m.v(d[0] * k, y, d[2] * k, q[U] * 0.5 + seed, q[V] * 0.5, 0.35 + 0.65 * Math.min(1, Math.max(0, (y + 0.75) / 0.7)), 0.5, 0, 0.35); const g = weld.get(key); if (g) g.push(id); else weld.set(key, [id]); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = base + j * (n + 1) + i, b = a + 1, k = a + n + 1, l = k + 1; if (S > 0) m.idx.push(a, b, l, a, l, k); else m.idx.push(a, l, b, a, k, l); } }
  m.normals(0, 0, weld);
  return m.build();
}

export const M4 = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));
