// Small modelling kit for the two figures: grid surfaces rebuilt every frame, heads, hands, shoes, IK, footsteps.
import * as THREE from 'three';
import { clamp, mix, smooth } from './world.js';

export const V3 = THREE.Vector3;
export const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

export class Grid {
  constructor(nu, nv, mat, o = {}) {
    this.nu = nu; this.nv = nv; this.closed = !!o.closed; this.s = o.flip ? -1 : 1; const W = nu + 1, n = W * (nv + 1);
    this.P = new Float32Array(n * 3); this.N = new Float32Array(n * 3); this.C = new Float32Array(n * 3).fill(1);
    const uv = new Float32Array(n * 2), I = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = j * W + i; uv[k * 2] = i / nu; uv[k * 2 + 1] = j / nv; }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; o.flip ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c); }
    const g = this.g = new THREE.BufferGeometry(); g.setIndex(I);
    g.setAttribute('position', new THREE.BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.N, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.C, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    if (!o.static) for (const k of ['position', 'normal', 'color']) g.attributes[k].setUsage(THREE.DynamicDrawUsage);
    this.uv = uv; this.mesh = new THREE.Mesh(g, mat); this.mesh.castShadow = o.cast ?? true; this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.o = [0, 0, 0, 1];
  }
  fill(fn) {
    const { nu, nv, P, C, o } = this; let k = 0;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, k += 3) { o[3] = 1; fn(i / nu, j / nv, o, i, j); P[k] = o[0]; P[k + 1] = o[1]; P[k + 2] = o[2]; C[k] = C[k + 1] = C[k + 2] = o[3]; }
    return this.finish();
  }
  finish() {
    const { nu, nv, P, N, closed, s } = this, W = nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const i0 = i > 0 ? i - 1 : closed ? nu - 1 : 0, i1 = i < nu ? i + 1 : closed ? 1 : nu, j0 = j > 0 ? j - 1 : 0, j1 = j < nv ? j + 1 : nv;
      const a = (j * W + i0) * 3, b = (j * W + i1) * 3, c = (j0 * W + i) * 3, d = (j1 * W + i) * 3, k = (j * W + i) * 3;
      const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[d] - P[c], vy = P[d + 1] - P[c + 1], vz = P[d + 2] - P[c + 2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = s / (Math.hypot(nx, ny, nz) || 1); N[k] = nx * l; N[k + 1] = ny * l; N[k + 2] = nz * l;
    }
    const A = this.g.attributes; A.position.needsUpdate = A.normal.needsUpdate = A.color.needsUpdate = true; return this;
  }
}

// Catmull-Rom through rows of numbers, t in 0..1
export function rows(R, t) {
  const n = R.length - 1, x = clamp(t) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, a = R[Math.max(0, i - 1)], b = R[i], c = R[i + 1], d = R[Math.min(n, i + 2)];
  return b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f));
}
export function pw(pts, x) { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, b] = pts[i - 1], [c, d] = pts[i], t = (x - a) / (c - a); return b + (d - b) * t * t * (3 - 2 * t); } return pts[pts.length - 1][1]; }

const D1 = v3(), D2 = v3();
export function ik(S, W, l1, l2, pole, E) { // two-bone elbow/knee, W is pulled into reach
  D1.copy(W).sub(S); let d = D1.length() || 1e-4; D1.multiplyScalar(1 / d); const m = (l1 + l2) * .995; if (d > m) { d = m; W.copy(S).addScaledVector(D1, d); }
  d = Math.max(d, Math.abs(l1 - l2) + .02); const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  D2.copy(pole).addScaledVector(D1, -pole.dot(D1)); if (D2.lengthSq() < 1e-6) D2.set(0, -1, 0); D2.normalize(); return E.copy(S).addScaledVector(D1, a).addScaledVector(D2, h);
}

// ------------------------------------------------------------------ footsteps locked to the deck
export class Walk {
  constructor(t0, t1, xf, s0 = .34, s1 = .92, vTop = 3.0, psi0 = 0) {
    const N = this.N = 900; this.t0 = t0; this.t1 = t1; this.X = new Float32Array(N + 1); this.V = new Float32Array(N + 1); this.S = new Float32Array(N + 1); const dt = this.dt = (t1 - t0) / N; let s = psi0;
    for (let i = 0; i <= N; i++) { const t = t0 + dt * i; this.X[i] = xf(t); const v = Math.abs(xf(t + .004) - xf(t - .004)) / .008; this.V[i] = v; if (i) s += v * dt / (2 * mix(s0, s1, clamp(v / vTop))); this.S[i] = s; }
  }
  g(A, T) { const f = clamp((T - this.t0) / this.dt, 0, this.N), i = Math.min(this.N - 1, Math.floor(f)); return A[i] + (A[i + 1] - A[i]) * (f - i); }
  x(T) { return this.g(this.X, T); } v(T) { return this.g(this.V, T); } psi(T) { return this.g(this.S, T); }
  xAt(s) { const S = this.S, N = this.N; if (s <= S[0]) { const k = (S[1] - S[0]) || 1e-6; return this.X[0] + (s - S[0]) * (this.X[1] - this.X[0]) / Math.max(k, 1e-5); } if (s >= S[N]) return this.X[N]; let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; S[m] <= s ? a = m : b = m; } return mix(this.X[a], this.X[b], (s - S[a]) / (S[b] - S[a] || 1)); }
  foot(side, T, lift) { // side 0 left, 1 right -> world x, lift, pitch, press
    const v = this.v(T), st = mix(.58, .44, clamp(v / 3)), c = this.psi(T) - side * .5, k = Math.floor(c), f = c - k, P = (q) => this.xAt(q + side * .5 + st * .5);
    if (f < st) { const e = f / st; return { x: P(k), y: 0, pitch: .5 * smooth(.72, 1, e) * clamp(v), press: smooth(0, .12, e) * (1 - smooth(.8, 1, e)), roll: e }; }
    const s = (f - st) / (1 - st), m = s * s * (3 - 2 * s), k2 = clamp(v / .8); return { x: mix(P(k), P(k + 1), m), y: lift * Math.pow(Math.sin(Math.PI * Math.pow(s, .8)), 1.1) * k2, pitch: (.95 * (1 - smooth(0, .55, s)) - .38 * smooth(.5, .95, s)) * k2, press: 0, roll: 0 };
  }
}

// ------------------------------------------------------------------ head
const HEAD = [ // y, half width, front, back
  [-.104, .014, .018, .016], [-.097, .024, .045, .026], [-.087, .0345, .0665, .038], [-.073, .0450, .0785, .050], [-.056, .0540, .0815, .060], [-.038, .0610, .0830, .069], [-.018, .0668, .0835, .077], [.002, .0708, .0832, .083], [.022, .0730, .0850, .0875], [.042, .0732, .0855, .089], [.061, .0700, .0808, .086], [.079, .0615, .0705, .077], [.094, .0480, .0550, .062], [.105, .0310, .0360, .042], [.1115, .0130, .0155, .019], [.113, .0001, .0001, .0001]];
export function headPoint(s, phi, t, out, off = 0) { // s: shape {w,jaw}, phi 0 = front, + = left
  let [y, w, f, b] = rows(HEAD, t); w = Math.max(w, 1e-4) * s.w * (1 + s.jaw * smooth(-.02, -.075, y)); const sn = Math.sin(phi), cs = Math.cos(phi), e = cs > 0 ? .86 : .98;
  let x = Math.sign(sn) * Math.pow(Math.abs(sn), e) * w, z = cs > 0 ? Math.pow(cs, e) * f : -Math.pow(-cs, e) * b; const g = (dx, dy, sx, sy) => Math.exp(-dx * dx / (sx * sx) - dy * dy / (sy * sy));
  if (cs > 0) {
    const nose = y > -.0185 ? smooth(.020, -.0185, y) : smooth(-.0300, -.0190, y), nw = mix(.0062, .0098, smooth(.012, -.018, y));
    z += s.nose * .0165 * nose * Math.exp(-Math.pow(Math.abs(x) / nw, 2.0)); z += .0036 * g(x, y + .0375, .015, .0050) + .0040 * g(x, y + .0462, .0125, .0052) - .0022 * g(x, y + .0415, .016, .0016);
    for (const q of [-1, 1]) z += -.0062 * g(x - q * .0285, y - .0065, .0155, .0098) + .0026 * g(x - q * .040, y + .021, .018, .016) + .0020 * g(x - q * .027, y - .0225, .020, .0062) + .0014 * g(x - q * .0285, y - .0045, .0095, .0052);
    z += .0035 * g(x, y + .074, .016, .012);
  }
  const l = Math.hypot(x, y * .8, z) || 1; out[0] = x + x / l * off; out[1] = y + y * .8 / l * off; out[2] = z + z / l * off; return out;
}
export function headGrid(s, mat) {
  const G = new Grid(72, 60, mat, { closed: true, static: true }); G.fill((u, v, o) => { const phi = (u - .5) * Math.PI * 2; headPoint(s, phi, v, o); o[3] = 1; });
  for (let k = 0; k < G.uv.length / 2; k++) { const x = G.P[k * 3], y = G.P[k * 3 + 1], z = G.P[k * 3 + 2]; const back = smooth(.012, -.02, z); G.uv[k * 2] = mix(.5 + x / .18, x < 0 ? .03 : .97, back); G.uv[k * 2 + 1] = .5 + (y + .005) / .18; }
  // close the seam normals
  return G;
}
export function hairGrid(s, mat, line, thick, uvf) { // the hairline itself is cut per pixel from aD, the height above the line
  const G = new Grid(144, 104, mat, { closed: true, static: true }), dd = [], L = (a) => { let t = 0; for (let k = -3; k <= 3; k++) t += pw(line, Math.abs(a + k * .035)); return t / 7; };
  G.fill((u, v, o) => { const phi = (u - .5) * Math.PI * 2; headPoint(s, phi, v, o); const y = o[1], a = Math.abs(phi), d = y - L(a); dd.push(d);
    headPoint(s, phi, v, o, d < -.004 ? mix(-.006, .0010, smooth(-.014, -.004, d)) : mix(.0010, thick(a, y, o), smooth(-.002, .024, d))); o[3] = 1; });
  for (let k = 0; k < G.uv.length / 2; k++) { const r = uvf(G.P[k * 3], G.P[k * 3 + 1], G.P[k * 3 + 2]); G.uv[k * 2] = r[0]; G.uv[k * 2 + 1] = r[1]; }
  G.g.setAttribute('aD', new THREE.Float32BufferAttribute(dd, 1)); return G;
}

// ------------------------------------------------------------------ hand: +Z fingers, +Y back of the hand, thumb on +X (mirrored for the right hand)
export class Hand {
  constructor(mat, size, mir) {
    this.sz = size; this.mir = mir; this.group = new THREE.Group(); this.palm = new Grid(14, 9, mat, { closed: true }); this.fing = []; for (let i = 0; i < 5; i++) this.fing.push(new Grid(8, 10, mat, { closed: true }));
    this.group.add(this.palm.mesh, ...this.fing.map(f => f.mesh)); this.key = '';
  }
  set(curl, spread = 0, thumb = .4) {
    const key = curl.toFixed(3) + spread.toFixed(3) + thumb.toFixed(3); if (key === this.key) return; this.key = key; const S = this.sz, m = this.mir, fl = m < 0;
    const ring = [[-.030, .0185, .0150, 0], [-.006, .0195, .0150, 0], [.014, .0255, .0155, 0], [.036, .0325, .0150, -.0006], [.056, .0350, .0135, -.0006], [.074, .0345, .0115, 0], [.084, .0310, .0090, 0]];
    this.palm.fill((u, v, o) => { const [z, rx, ry, y] = rows(ring, v), a = u * Math.PI * 2; o[0] = m * Math.cos(a) * rx * S; o[1] = (Math.sin(a) * ry + y - .010 * curl * smooth(.5, 1, v)) * S; o[2] = z * S; o[3] = 1; }); if (!this.fixed) { this.fixed = true; }
    const F = [[.0245, .060, .0086, 1.0], [.0082, .067, .0089, 0], [-.0082, .062, .0085, -.7], [-.0235, .049, .0076, -1.6]];
    for (let i = 0; i < 4; i++) { const [bx, L, r, sp] = F[i], seg = [.42, .32, .26], a0 = curl * (.55 + i * .06), pts = [[bx, -.006 * curl, .072]], ang = [a0, a0 + curl * .85, a0 + curl * 1.45]; let p = pts[0]; const yaw = sp * spread * .16; for (let k = 0; k < 3; k++) { const l = L * seg[k]; p = [p[0] + Math.sin(yaw) * l * Math.cos(ang[k]), p[1] - Math.sin(ang[k]) * l, p[2] + Math.cos(ang[k]) * l * Math.cos(yaw)]; pts.push(p); } this.tube(this.fing[i], pts, r); }
    { const r = .0098, a = thumb, p0 = [.018, -.004, .014], p1 = [p0[0] + .022 * Math.cos(a * .6), p0[1] - .012 - .010 * a, p0[2] + .022], p2 = [p1[0] + .010 * (1 - a), p1[1] - .010 * a, p1[2] + .024], p3 = [p2[0] + .002 - .008 * a, p2[1] - .008 * a, p2[2] + .018]; this.tube(this.fing[4], [p0, p1, p2, p3], r); }
  }
  tube(G, pts, r) { const S = this.sz, m = this.mir, a = v3(), t = v3(), n = v3(), b = v3(); G.fill((u, v, o) => { const q = rows(pts, v), q2 = rows(pts, Math.min(1, v + .02)), q0 = rows(pts, Math.max(0, v - .02)); t.set(q2[0] - q0[0], q2[1] - q0[1], q2[2] - q0[2]).normalize(); b.set(1, 0, 0).addScaledVector(t, -t.x).normalize(); n.crossVectors(t, b); const k = u * Math.PI * 2, e = v > .84 ? Math.sqrt(Math.max(.03, 1 - Math.pow((v - .84) / .16, 2))) : 1, rr = r * mix(1.04, .84, v) * e; a.set(q[0], q[1], q[2]).addScaledVector(b, Math.cos(k) * rr).addScaledVector(n, Math.sin(k) * rr); o[0] = a.x * S * m; o[1] = a.y * S; o[2] = a.z * S; o[3] = 1; }); }
}

export function shoeGrid(mat, L, W, H, curl) { // heel at -0.3 L, toe up
  const G = new Grid(20, 18, mat, { closed: true, static: true }); return G.fill((u, v, o) => { const a = u * Math.PI * 2, z = (v - .3) * L, w = W * .5 * Math.pow(Math.sin(Math.PI * clamp(v * .955 + .012)), .48) * mix(.92, 1.06, smooth(.2, .7, v)) * (1 - .45 * smooth(.82, 1, v)), h = H * mix(1.0, .50, smooth(.25, .85, v)) * Math.pow(clamp(v * 9 + .01), .5) * (1 - .55 * smooth(.92, 1, v)), up = curl * Math.pow(smooth(.66, 1, v), 1.6); o[0] = Math.cos(a) * w; o[1] = up + Math.max(Math.sin(a), -.10) * h + .008; o[2] = z; o[3] = mix(.75, 1, smooth(-.2, .5, Math.sin(a))); });
}

// Kkotsin: low-sided silk shoe with an upturned toe, white piping and sole; beoseon: the padded white sock inside it.
export function kkotsin(silk, white, L = .228) {
  const g = new THREE.Group(), W = (v) => .039 * pw([[0, .02], [.02, .34], [.07, .62], [.20, .80], [.42, .84], [.62, .98], [.74, 1], [.85, .84], [.94, .50], [.985, .20], [1, .03]], v);
  const H = (v) => pw([[0, .050], [.10, .052], [.34, .037], [.58, .035], [.72, .043], [.84, .036], [.94, .020], [1, .006]], v), rim = (v) => mix(1.78, 3.1416, smooth(.58, .735, v)), up = (v) => .036 * Math.pow(smooth(.74, 1, v), 1.5) + .004;
  const at = (v, ph, o, k = 1, dy = 0) => { const h = H(v) / (1 - Math.cos(rim(v))), s = Math.sin(ph); o[0] = Math.sign(s) * Math.pow(Math.abs(s), .72) * W(v) * k; o[1] = up(v) + h * (1 - Math.cos(ph)) * smooth(.25, 1.1, Math.abs(ph)) + dy; o[2] = (v - .29) * L * (k > 1 ? 1.012 : 1); return o; };
  const a = new Grid(26, 40, silk, { static: true }); a.fill((u, v, o) => { at(v, (u * 2 - 1) * rim(v), o); o[3] = mix(.72, 1, smooth(0, .5, Math.abs(u * 2 - 1))); });
  const s = new Grid(12, 40, white, { static: true }); s.fill((u, v, o) => at(v, (u * 2 - 1) * 1.02, o, 1.035, -.0045));
  const p = [], t = [0, 0, 0, 1]; for (const v of [.70, .62, .50, .36, .22, .10, .03]) { at(v, rim(v), t); p.push(v3(t[0], t[1], t[2])); } at(0, rim(0), t); p.push(v3(0, t[1], t[2])); for (const v of [.03, .10, .22, .36, .50, .62, .70]) { at(v, -rim(v), t); p.push(v3(t[0], t[1], t[2])); }
  const pipe = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, true), 72, .0026, 6, true), white); pipe.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(pipe.geometry.attributes.position.count * 3).fill(1), 3));
  const F = [[.190, -.016, .034, .036], [.140, -.016, .034, .037], [.100, -.012, .035, .041], [.070, .000, .036, .044], [.052, .026, .036, .036], [.041, .060, .036, .027], [.032, .092, .033, .021], [.030, .120, .024, .015], [.034, .138, .008, .006]], C = v3(), C2 = v3(), d = v3(), n = v3(); // y, z, half width, half thickness
  const b = new Grid(18, 26, white, { closed: true, static: true }); b.fill((u, v, o) => { const r = rows(F, v), q = rows(F, Math.min(1, v + .03)), q0 = rows(F, Math.max(0, v - .03)); C.set(0, r[0], r[1]); d.set(0, q[0] - q0[0], q[1] - q0[1]).normalize(); n.set(0, d.z, -d.y); const a2 = u * Math.PI * 2; C2.copy(C).addScaledVector(n, Math.sin(a2) * r[3]); o[0] = Math.cos(a2) * r[2]; o[1] = C2.y; o[2] = C2.z; });
  g.add(a.mesh, s.mesh, pipe, b.mesh); return g;
}
