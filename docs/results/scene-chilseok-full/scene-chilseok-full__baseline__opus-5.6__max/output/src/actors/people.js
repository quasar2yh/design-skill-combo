import * as THREE from 'three';
import { Loft, limb, joint, add, mix3, norm3, cross3 } from './cloth.js';
import { Head } from './head.js';
import { curve1, clamp, lerp, smooth, TAU } from '../util.js';
import { STEP } from '../timeline.js';

// 몸 좌표: x 앞, y 위, z 오른손 쪽 (m)
const table = (rows) => { const x = curve1(rows.map((r) => [r[0], r[1]])), z = curve1(rows.map((r) => [r[0], r[2]])); return (y) => [x(y), z(y)]; };
const smax = (a, b, k) => { const h = clamp(0.5 + (0.5 * (a - b)) / k); return lerp(b, a, h) + k * h * (1 - h); };

// 띠·고름·댕기처럼 길고 납작한 천. twist(v)만큼 꼬이면 붓질처럼 굵어졌다 가늘어진다
function ribbon(loft, path, width, twist) {
  const n = loft.rows, pts = [], ws = [];
  for (let i = 0; i < n; i++) pts.push(path(i / (n - 1)));
  for (let i = 0; i < n; i++) {
    const v = i / (n - 1), a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], T = norm3([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    let w = width(v, pts[i], T);
    if (twist) {
      const q = cross3(T, w), th = twist(v), c = Math.cos(th), s = Math.sin(th);
      w = [w[0] * c + q[0] * s, w[1] * c + q[1] * s, w[2] * c + q[2] * s];
    }
    ws.push(w);
  }
  loft.shape((v, u, o, i) => { const e = (u - 0.5) * 2, p = pts[i], w = ws[i]; o[0] = p[0] + w[0] * e; o[1] = p[1] + w[1] * e; o[2] = p[2] + w[2] * e; });
}
const spline = (P, v) => {
  const n = P.length - 1, u = clamp(v, 0, 0.99999) * n, i = Math.floor(u), f = u - i;
  const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)];
  return [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f));
};

class Person extends THREE.Group {
  constructor(W, kind, spec) {
    super();
    Object.assign(this, spec);
    this.W = W;
    this.head = new Head(W, kind);
    this.head.scale.setScalar(this.headScale);
    this.add(this.head);
  }
  part(rows, cols, ink, closed = true) { const l = new Loft(rows, cols, this.W.ink(ink), closed); this.add(l); return l; }
  hand(ink, k = 1) {
    // 엄지와 네 손가락으로 줄인 손. 손목이 원점, +x로 뻗는다. curl(0–1)만큼 손가락을 오므린다
    const g = new THREE.Group(), m = this.W.ink({ soft: 0.45, ...ink }), fingers = [];
    const blob = (rows, cols) => { const l = new Loft(rows, cols, m); g.add(l); return l; };
    blob(9, 12).shape((v, u, o) => { const a = v * Math.PI, b = u * TAU, s = Math.sin(a); o[0] = 0.040 - Math.cos(a) * 0.047; o[1] = s * Math.cos(b) * 0.0160; o[2] = s * Math.sin(b) * 0.0315; });
    for (let i = 0; i < 5; i++) fingers.push(blob(11, 8));
    g.scale.setScalar(k);
    g.curl = (c) => {
      if (g.at !== undefined && Math.abs(g.at - c) < 0.01) return;
      g.at = c;
      fingers.forEach((l, i) => {
        const thumb = i === 4, L = thumb ? 0.060 : 0.072 - Math.abs(i - 1.3) * 0.007, R = thumb ? 0.0100 : 0.0087, z0 = thumb ? -0.026 : (i - 1.5) * 0.0152, turn = thumb ? -0.55 + 0.25 * c : 0;
        l.shape((v, u, o) => {
          const w = v * L, th = (thumb ? 0.35 + 0.5 * c : 0.28 + 1.75 * c) * v, r = R * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, v - 0.80) / 0.20, 2))) * (v < 0.04 ? v / 0.04 : 1), b = u * TAU;
          // 구부러진 손가락: 호를 따라 굽는다
          const k2 = (thumb ? 0.35 + 0.5 * c : 0.28 + 1.75 * c) / L, x = Math.sin(k2 * w) / k2, y = -(1 - Math.cos(k2 * w)) / k2, nx = Math.sin(th), ny = Math.cos(th);
          const X = x + nx * Math.cos(b) * r, Z = Math.sin(b) * r;
          o[0] = (thumb ? 0.030 : 0.074) + X * Math.cos(turn) - Z * Math.sin(turn) * 0; o[1] = y + ny * Math.cos(b) * r; o[2] = z0 + Z + X * Math.sin(turn);
        });
      });
    };
    g.curl(0.18);
    this.add(g);
    return g;
  }

  // 걸음과 자세에서 관절 자리를 구한다
  bones(t, o) {
    const { walk } = o, B = {}, H = this.hip;
    const s = walk.s(t), go = B.go = walk.go(t), ph = B.ph = walk.phase(t), slope = o.slope || 0;
    const beat = Math.cos((TAU * t) / STEP);
    const bob = -0.011 * go - 0.015 * beat * go + 0.0035 * Math.sin(t * 2.1) * (1 - go);
    const sway = 0.012 * Math.sin(ph) * go, py = 0.11 * Math.cos(ph) * go, sy = -0.10 * Math.cos(ph) * go;
    const lean = (o.lean || 0) + 0.045 * go;
    B.spine = (y) => { const k = (y - H) / (this.sh - H); return [Math.tan(lean) * (y - H) * (0.6 + 0.4 * clamp(k)), y + bob, sway * (1 - 0.7 * clamp(k))]; };
    B.yaw = (y) => lerp(py, sy, clamp((y - H) / (this.sh - H)));
    B.slope = slope;
    for (const side of [1, -1]) {
      const c = B.spine(H), hj = [c[0] + side * this.hw * Math.sin(py), c[1], c[2] + side * this.hw * Math.cos(py)];
      const f = walk.foot(side, t), x = f.x - s, th = f.pitch;
      const piv = th >= 0 ? [-0.072, 0.034] : [0.085, -0.123], cs = Math.cos(th), sn = Math.sin(th);
      const ank = [x + piv[0] + cs * piv[1] - sn * 0.072, slope * x + f.lift + sn * piv[1] + cs * 0.072, side * this.fw];
      const knee = joint(hj, ank, this.thigh, this.shin, [1, 0, side * 0.08]);
      B[side] = { hip: hj, knee, ank, foot: f, x, th };
    }
    for (const side of [1, -1]) {
      const c = B.spine(this.sh), sw = this.sw, S = [c[0] + side * sw * Math.sin(sy), c[1], c[2] + side * sw * Math.cos(sy)];
      const A = -side * Math.cos(ph) * go * (o.swing ?? 1), th = 0.05 + A * (A > 0 ? 0.42 : 0.50), el = th + 0.24 + 0.24 * Math.max(0, A);
      const out = this.armOut;
      let E = add(S, [Math.sin(th) * this.ua, -Math.cos(th) * this.ua, side * out], 1);
      let P = add(E, [Math.sin(el) * this.fa, -Math.cos(el) * this.fa, side * out * 0.25], 1);
      const r = o.reach || 0;
      if (r > 0) { const goal = o.hands[side], P2 = mix3(P, goal, r); P2[1] += 0.05 * Math.sin(Math.PI * r); E = joint(S, P2, this.ua, this.fa, [-0.25, -1, side * 0.45]); P = P2; }
      B[side].sh = S; B[side].el = E; B[side].wr = P;
    }
    return B;
  }
  setHand(g, B, side, o) {
    const d = norm3([B[side].wr[0] - B[side].el[0], B[side].wr[1] - B[side].el[1], B[side].wr[2] - B[side].el[2]]);
    const r = smooth(0.5, 1, o.reach || 0), dir = norm3(mix3(d, o.palm?.[side] || d, r));
    const X = new THREE.Vector3(...dir), up = new THREE.Vector3(0, 1, 0);
    // 걸을 때는 손바닥이 안쪽을, 맞잡을 때는 위아래를 본다
    const Z0 = new THREE.Vector3(0, 0, 1).addScaledVector(X, -X.z).normalize();
    const Yin = new THREE.Vector3(0, 0, side).addScaledVector(X, -X.z * side).normalize();
    const Yflat = new THREE.Vector3().crossVectors(Z0, X).normalize().multiplyScalar(o.flip ? -1 : 1);
    const Y = Yin.lerp(Yflat, r).normalize(), Z = new THREE.Vector3().crossVectors(X, Y).normalize();
    Y.crossVectors(Z, X);
    g.matrixAutoUpdate = false;
    const k = g.scale.x;
    g.matrix.makeBasis(X.multiplyScalar(k), Y.multiplyScalar(k), Z.multiplyScalar(k * (side > 0 ? 1 : -1)));
    g.matrix.setPosition(...B[side].wr);
    g.curl(lerp(0.34, 0.62, r));
  }
  // 멀리서는 가는 띠가 점으로 부서지므로 감춘다
  trim(far, ...parts) { for (const p of parts.flat()) p.visible = !far; }
  setHead(B, t, o) {
    const c = B.spine(this.neckTop), h = this.head;
    h.position.set(c[0] + this.chinOut, c[1] + this.headUp, c[2]);
    h.rotation.set((o.tilt || 0) + 0.012 * Math.sin(B.ph) * B.go, (o.turn || 0) + 0.03 * Math.cos(B.ph) * B.go, -(o.nod || 0) - 0.02 * B.go * Math.cos((TAU * t) / STEP), 'YZX');
  }
  // 몸통 표면의 한 점
  torsoAt(B, y, a, off = 0) {
    const r = this.torso(y), c = B.spine(y), w = B.yaw(y), x = Math.cos(a) * (r[0] + off), z = Math.sin(a) * (r[1] + off);
    return [c[0] + x * Math.cos(w) + z * Math.sin(w), c[1], c[2] + z * Math.cos(w) - x * Math.sin(w)];
  }
  fillTorso(loft, B, y0, y1, off = 0, a0 = 0, a1 = TAU) {
    loft.shape((v, u, o) => { const a = lerp(a0, a1, u), y = lerp(y0, typeof y1 === 'function' ? y1(Math.abs(a > Math.PI ? a - TAU : a)) : y1, v), p = this.torsoAt(B, y, a, typeof off === 'function' ? off(v, u) : off); o[0] = p[0]; o[1] = p[1]; o[2] = p[2]; });
  }
  // 허벅지·정강이가 천을 밀어내는 너비
  press(B, y, dx, dz, pad) {
    let m = -1;
    for (const side of [1, -1]) {
      const L = B[side], k = y > L.knee[1] ? [L.hip, L.knee] : [L.knee, L.ank];
      const q = clamp((k[0][1] - y) / Math.max(1e-3, k[0][1] - k[1][1])), px = lerp(k[0][0], k[1][0], q), pz = lerp(k[0][2], k[1][2], q);
      m = Math.max(m, px * dx + pz * dz + pad);
    }
    return m;
  }
  collar(loft, B, pts, w, off) { // 깃: 몸통 표면을 따라 도는 띠. pts: [각도, 높이]
    const A = curve1(pts.map((p, i) => [i / (pts.length - 1), p[0]])), Y = curve1(pts.map((p, i) => [i / (pts.length - 1), p[1]]));
    loft.shape((v, u, o) => {
      const e = u - 0.5, a = A(v), y = Y(v), da = (A(Math.min(1, v + 0.02)) - A(Math.max(0, v - 0.02))), dy = (Y(Math.min(1, v + 0.02)) - Y(Math.max(0, v - 0.02)));
      const r = this.torso(y)[0], tl = Math.hypot(da * r, dy) || 1;
      const p = this.torsoAt(B, y + (da * r / tl) * e * w, a - (dy / tl) * e * w / r, off); o[0] = p[0]; o[1] = p[1]; o[2] = p[2];
    });
  }
}

// ── 견우: 황토색 저고리와 바지, 청색 쾌자 ──────────────────
export class Gyeonwoo extends Person {
  constructor(W) {
    super(W, 'him', {
      hip: 0.90, hw: 0.088, fw: 0.082, thigh: 0.425, shin: 0.425, sh: 1.392, sw: 0.176, ua: 0.275, fa: 0.245, armOut: 0.055, neckTop: 1.488, headUp: 0.116, chinOut: 0.020, headScale: 1.13,
      torso: table([[0.78, 0.132, 0.170], [0.90, 0.120, 0.160], [1.01, 0.113, 0.152], [1.12, 0.119, 0.160], [1.24, 0.128, 0.174], [1.33, 0.124, 0.182], [1.39, 0.108, 0.174], [1.435, 0.080, 0.124], [1.465, 0.060, 0.072], [1.53, 0.050, 0.054]]),
    });
    const ochre = [0.800, 0.580, 0.290], ochreDeep = [0.690, 0.460, 0.210], blue = [0.215, 0.375, 0.600], navy = [0.130, 0.235, 0.430], white = [0.945, 0.915, 0.835], skin = [0.905, 0.745, 0.610];
    this.legs = [1, -1].map(() => this.part(15, 14, { color: [0.870, 0.735, 0.500], to: [0.790, 0.610, 0.350], fold: [7, 0.55, 0.15, 0.98], crease: 0.4 }));
    this.socks = [1, -1].map(() => this.part(5, 10, { color: white, crease: 0.2 }));
    this.feet = [1, -1].map(() => { const l = this.part(12, 12, { color: [0.700, 0.560, 0.340], to: [0.60, 0.46, 0.26], crease: 0.3 }); this.shoe(l); return l; });
    this.neck = this.part(9, 24, { color: skin, crease: 0, rim: 0.5, soft: 0.55 });
    this.coat = this.part(16, 28, { color: ochreDeep, to: ochre, crease: 0.4 });
    this.sleeves = [1, -1].map(() => this.part(22, 18, { color: ochre, to: ochreDeep, grad: [0.2, 1.0, 0.4, 0], fold: [8, 0.7, 0.25, 0.98], crease: 0.45, trim: white, trimAt: [0.955, 1.01, 0, 0] }));
    this.hands = [1, -1].map(() => this.hand({ color: skin, crease: 0.15 }, 1.14));
    // 쾌자 몸판(앞이 트였다)과 네 폭으로 갈라진 자락
    this.vest = this.part(16, 30, { color: navy, to: blue, grad: [0, 0.9, 0.4, 0], crease: 0.4, trim: [0.10, 0.155, 0.285], trimAt: [0, 0, 0, 0.014] }, false);
    const flap = { color: blue, to: navy, grad: [0.25, 1.05, 0.5, 0], fold: [6, 0.75, 0.05, 1.0], crease: 0.35 };
    this.flaps = [[0.13, 1.46], [1.62, 3.06], [3.22, 4.66], [4.82, 6.15]].map((a) => { const l = this.part(13, 9, flap, false); l.a = a; return l; });
    this.sash = this.part(6, 28, { color: white, to: [0.86, 0.80, 0.66], fold: [9, 0.4, 0, 1], crease: 0.3 });
    this.tails = [0, 1].map(() => this.part(15, 2, { thin: true, color: white, to: [0.88, 0.82, 0.70], crease: 0.1 }, false));
    this.collarR = this.part(20, 2, { thin: true, color: [0.58, 0.37, 0.16], crease: 0 }, false); this.collarL = this.part(20, 2, { thin: true, color: [0.58, 0.37, 0.16], crease: 0 }, false);
    this.rimR = this.part(20, 2, { thin: true, color: white, crease: 0 }, false); this.rimL = this.part(20, 2, { thin: true, color: white, crease: 0 }, false);
    this.bandTails = [0, 1].map(() => this.part(13, 2, { thin: true, color: [0.20, 0.36, 0.58], to: [0.14, 0.26, 0.46], crease: 0 }, false));
  }
  shoe(l) { // 짚신: 발목이 원점
    const top = curve1([[0, 0.030], [0.2, 0.044], [0.45, 0.046], [0.7, 0.034], [0.9, 0.026], [1, 0.010]]), wid = curve1([[0, 0.014], [0.15, 0.031], [0.4, 0.032], [0.7, 0.042], [0.9, 0.034], [1, 0.008]]);
    l.shape((v, u, o) => { const a = u * TAU, c = Math.cos(a), s = Math.sin(a); o[0] = lerp(-0.050, 0.205, v) * 0.95; o[1] = -0.070 + (c > 0 ? top(v) * c : 0) + 0.002; o[2] = s * wid(v); });
  }
  update(t, o) {
    const B = this.B = this.bones(t, o), wind = o.wind ?? 0.25, T = t * (o.airy ?? 1);
    this.fillTorso(this.coat, B, 0.80, (a) => lerp(1.372, 1.474, smooth(0.0, 0.85, a)), (v, u) => 0.002 + 0.012 * smooth(0.35, 0, v));
    this.fillTorso(this.neck, B, 1.335, 1.545, -0.0035);
    this.fillTorso(this.vest, B, 0.985, 1.462, (v, u) => 0.0175 + 0.003 * Math.sin(u * 40 + v * 7) * (1 - v), 0.30, TAU - 0.30);
    this.fillTorso(this.sash, B, 1.000, 1.062, (v) => 0.021 + 0.006 * Math.sin(v * Math.PI));
    const A = [[Math.PI, 1.468], [2.2, 1.462], [1.25, 1.452], [0.55, 1.385], [0.05, 1.270], [-0.35, 1.170]], m = (s) => A.map(([a, y]) => [a * s, y]);
    // 왼섶이 오른섶 위로 여며진다: 밑에 깔린 깃은 만나는 자리에서 끝난다
    const up = (L) => L.map(([a, y]) => [a * 0.985, y + 0.013]), under = (L) => [...L.slice(0, 4), [0.10, 1.285]].map(([a, y], i) => (i < 4 ? [a, y] : [-0.10, y]));
    this.collar(this.collarR, B, under(m(-1)), 0.040, 0.0075); this.collar(this.collarL, B, m(1), 0.040, 0.0095);
    this.collar(this.rimR, B, under(up(m(-1))), 0.016, 0.0100); this.collar(this.rimL, B, up(m(1)).slice(0, 5), 0.016, 0.0120);
    [1, -1].forEach((side, i) => {
      const L = B[side];
      limb(this.legs[i], add(L.hip, [0, 0.03, 0]), L.knee, add(L.ank, [-0.004, 0.030, 0]), [0, 0, 1], (v) => {
        const r = lerp(0.092, 0.104, smooth(0, 0.3, v)) * lerp(1, 0.90, smooth(0.4, 0.62, v)) * lerp(1, 0.52, smooth(0.72, 1, v)) + 0.005 * Math.sin(v * 15 + side);
        return [r, r * 0.94, 0.012 * Math.sin(v * Math.PI), 0];
      });
      limb(this.socks[i], add(L.ank, [-0.004, 0.050, 0]), add(L.ank, [0, 0.01, 0]), add(L.ank, [0.006, -0.030, 0]), [0, 0, 1], (v) => [0.048 - 0.006 * v, 0.043 - 0.004 * v, 0]);
      const F = this.feet[i]; F.position.set(...L.ank); F.rotation.z = L.th + Math.atan(B.slope);
      const lag = -B.go * 0.05 * Math.sin(B.ph) * side;
      limb(this.sleeves[i], add(L.sh, [0.002, 0.026, -side * 0.040]), L.el, L.wr, [0, 0, 1], (v) => {
        const r = (lerp(0.086, 0.088, v) - 0.004 * Math.sin(v * Math.PI)) * Math.sqrt(1 - Math.pow(1 - clamp(v / 0.17), 2));
        return [r * lerp(1, 0.86, v), r * lerp(0.90, 0.62, v), 0.052 * Math.pow(v, 1.5) + 0.02 * Math.sin(v * Math.PI), lag * v * 0.6];
      });
      this.setHand(this.hands[i], B, side, o);
    });
    this.trim(o.far, this.tails, this.collarR, this.collarL, this.rimR, this.rimL, this.bandTails);
    const waist = B.spine(1.01);
    for (const f of this.flaps) {
      const [a0, a1] = f.a, mid = (a0 + a1) / 2, back = Math.cos(mid) < 0;
      f.shape((v, u, q) => {
        const slit = 0.16 * (1 - smooth(0.12, 0.55, v)), a = lerp(a0 - slit, a1 + slit, u), y = 1.012 - 0.475 * v, dx = Math.cos(a), dz = Math.sin(a), rx = lerp(0.128, 0.150, smooth(0, 0.3, v)) + 0.048 * v, rz = lerp(0.166, 0.196, smooth(0, 0.3, v)) + 0.040 * v;
        const base = 1 / Math.hypot(dx / rx, dz / rz), R = smax(base, this.press(B, y, dx, dz, 0.100 + 0.022 * v), 0.045);
        const e = Math.abs(u - 0.5) * 2;
        // 걸음에 밀리고 바람에 나부끼는 자락
        const wave = Math.sin(v * 5.2 - T * 8.5 + a * 2.1) * (0.010 + 0.030 * wind) * v + Math.sin(v * 3.1 - T * 5.3 + a * 5) * 0.012 * v * B.go;
        const drag = -(0.055 * B.go + 0.16 * wind) * v * v * (back ? 1 : 0.55) ;
        const r = R + wave + 0.010 * v * e * e;
        q[0] = waist[0] + dx * r + drag; q[1] = y + (B.spine(1.0)[1] - 1.0) + 0.030 * wind * v * (back ? 1 : 0.2) + 0.010 * Math.sin(a * 7 + 1) * v; q[2] = waist[2] + dz * r + 0.012 * Math.sin(T * 4.1 + v * 3) * v * wind;
      });
    }
    this.tails.forEach((l, i) => {
      const p0 = this.torsoAt(B, 1.03, 0.62 + i * 0.16, 0.030);
      ribbon(l, (v) => [p0[0] + 0.030 * v - 0.11 * wind * v * v + 0.035 * Math.sin(B.ph + i - v * 1.5) * v * B.go + 0.02 * wind * Math.sin(v * 6 - T * 7 + i * 2) * v, p0[1] - (0.34 - i * 0.07) * v, p0[2] + 0.030 * v + i * 0.016 + 0.016 * Math.sin(v * 5 - T * 6 + i) * v], (v) => [0.008, 0.004, 0.019 * (1 + 0.25 * v)]);
    });
    this.setHead(B, t, o);
    this.head.updateMatrix();
    const knot = new THREE.Vector3(-0.098, 0.002, 0.0).applyMatrix4(this.head.matrix);
    this.bandTails.forEach((l, i) => ribbon(l, (v) => [knot.x - 0.012 - (0.07 + 0.19 * (wind + 0.3 * B.go)) * v + 0.01 * Math.sin(v * 7 - T * 8 + i * 2.2), knot.y - (0.19 - 0.10 * wind) * v + 0.016 * Math.sin(v * 8 - T * 9 + i * 2) * v, knot.z + (i - 0.5) * 0.030 * (1 + v) + 0.020 * Math.sin(v * 6 - T * 7.3 + i) * v], (v) => [0.003, 0.0085 * (1 - 0.1 * v), 0.006]));
    return B;
  }
}

// ── 직녀: 흰 저고리, 연분홍 치마, 바람에 나부끼는 띠와 날개옷 자락 ──
export class Jiknyeo extends Person {
  constructor(W) {
    super(W, 'her', {
      hip: 0.84, hw: 0.078, fw: 0.060, thigh: 0.395, shin: 0.395, sh: 1.288, sw: 0.146, ua: 0.255, fa: 0.228, armOut: 0.060, neckTop: 1.378, headUp: 0.108, chinOut: 0.016, headScale: 1.10,
      torso: table([[0.95, 0.108, 0.134], [1.03, 0.104, 0.128], [1.09, 0.108, 0.132], [1.17, 0.117, 0.141], [1.24, 0.110, 0.149], [1.290, 0.092, 0.144], [1.328, 0.068, 0.103], [1.353, 0.049, 0.060], [1.42, 0.041, 0.044]]),
    });
    const white = [0.965, 0.945, 0.915], pink = [0.955, 0.800, 0.790], deep = [0.885, 0.610, 0.620], rose = [0.760, 0.290, 0.320], skin = [0.965, 0.865, 0.790];
    this.skirt = this.part(26, 76, { color: [0.980, 0.905, 0.885], to: deep, grad: [0.18, 1.12, 0.35, 0], fold: [26, 0.80, 0.04, 1.0], crease: 0.30 });
    this.under = this.part(7, 40, { color: white, crease: 0.2 });
    this.shoes = [1, -1].map(() => { const l = this.part(10, 12, { color: [0.80, 0.33, 0.34], to: white, grad: [0.5, 0.6, 0, 0], crease: 0.2 }); this.shoe(l); return l; });
    this.neck = this.part(9, 24, { color: skin, crease: 0, rim: 0.5, soft: 0.55 });
    this.coat = this.part(14, 28, { color: white, crease: 0.4, fold: [10, 0.25, 0.1, 0.8] });
    this.belt = this.part(6, 30, { color: rose, to: [0.86, 0.42, 0.42], fold: [8, 0.4, 0, 1], crease: 0.2 });
    this.sleeves = [1, -1].map(() => this.part(26, 20, { color: white, to: [0.975, 0.910, 0.895], grad: [0.3, 1, 0.3, 0], fold: [8, 0.75, 0.22, 0.90], crease: 0.4, trim: [0.930, 0.660, 0.670], trimAt: [0.90, 1.01, 0, 0] }));
    this.hands = [1, -1].map(() => this.hand({ color: skin, crease: 0.15 }, 1.02));
    this.collarR = this.part(20, 2, { thin: true, color: [0.93, 0.66, 0.67], crease: 0 }, false); this.collarL = this.part(20, 2, { thin: true, color: [0.93, 0.66, 0.67], crease: 0 }, false);
    this.rimR = this.part(20, 2, { thin: true, color: [0.99, 0.98, 0.95], crease: 0 }, false); this.rimL = this.part(20, 2, { thin: true, color: [0.99, 0.98, 0.95], crease: 0 }, false);
    this.goreum = [0, 1].map(() => this.part(20, 2, { thin: true, color: rose, to: [0.90, 0.50, 0.52], crease: 0 }, false));
    this.knot = this.part(8, 10, { color: rose, crease: 0.1 });
    this.sashes = [0, 1].map(() => this.part(26, 3, { thin: true, color: [0.86, 0.42, 0.43], to: [0.95, 0.72, 0.71], crease: 0.1 }, false));
    this.scarf = this.part(110, 3, { thin: true, color: [0.985, 0.930, 0.905], to: [0.965, 0.800, 0.800], grad: [-0.2, 1.2, 0.9, 0], fold: [2, 0.5, 0, 1], crease: 0 }, false);
    this.plait = this.part(18, 12, { thin: true, color: [0.075, 0.080, 0.112], to: [0.10, 0.11, 0.155], fold: [6, 0.8, 0, 0.95], crease: 0.3, sheen: 0.10 });
    this.ribbonHair = [0, 1].map(() => this.part(13, 2, { thin: true, color: [0.74, 0.20, 0.22], crease: 0 }, false));
  }
  shoe(l) {
    const top = curve1([[0, 0.026], [0.25, 0.038], [0.5, 0.036], [0.75, 0.030], [0.95, 0.030], [1, 0.022]]), wid = curve1([[0, 0.012], [0.2, 0.026], [0.45, 0.027], [0.7, 0.032], [0.9, 0.018], [1, 0.005]]);
    l.shape((v, u, o) => { const a = u * TAU, c = Math.cos(a), s = Math.sin(a); o[0] = lerp(-0.045, 0.170, v); o[1] = -0.069 + (c > 0 ? top(v) * c : 0) + 0.020 * Math.pow(v, 6); o[2] = s * wid(v); });
  }
  update(t, o) {
    const B = this.B = this.bones(t, o), wind = o.wind ?? 0.3, T = t * (o.airy ?? 1), gust = wind * (0.82 + 0.18 * Math.sin(T * 2.3) + 0.10 * Math.sin(T * 5.1));
    const base = table([[0, 0.114, 0.138], [0.12, 0.134, 0.156], [0.30, 0.182, 0.200], [0.55, 0.238, 0.252], [0.80, 0.292, 0.300], [1, 0.326, 0.330]]);
    const top = 1.105, hem = 0.030, dy = B.spine(1.0)[1] - 1.0;
    // 치마: 다리가 앞뒤로 밀고, 주름이 지고, 바람이 뒷자락을 끈다
    this.skirt.shape((v, u, q) => {
      const a = u * TAU, dx = Math.cos(a), dz = Math.sin(a), y = lerp(top, hem, v), b = base(v), c = B.spine(Math.max(y, 0.84));
      const el = 1 / Math.hypot(dx / b[0], dz / b[1]), legs = y < 0.80 ? this.press(B, y, dx, dz, 0.085 + 0.075 * v) : 0;
      let R = smax(el, legs, 0.07);
      const pleat = Math.cos(a * 19 + 1.3 * Math.sin(a * 3 + 1) + 0.5 * Math.sin(v * 4 + a * 2));
      R += pleat * (0.003 + 0.016 * v * v) + 0.012 * v * Math.sin(a * 5 - T * 3.1);
      const lee = 0.5 - 0.5 * dx; // 바람이 빠지는 뒤쪽
      const flow = Math.sin(v * 4.6 - T * 7.0 + a * 2.0) * 0.040 * gust * v * v * (0.35 + lee) + Math.sin(v * 7.5 - T * 10 + a * 5) * 0.012 * gust * v * v;
      R += flow;
      const trail = -(0.05 * B.go + 0.34 * gust) * Math.pow(v, 2.1) * (0.10 + 0.95 * lee);
      q[0] = c[0] * (1 - 0.6 * v) + dx * R + trail; q[1] = y + dy * (1 - v) + (0.10 * gust * lee * lee + 0.012 * (0.5 + 0.5 * pleat)) * v * v * v + B.slope * (dx * R + trail) * v; q[2] = c[2] * (1 - v) + dz * R + 0.03 * gust * v * v * Math.sin(T * 3.7 + v * 2);
    });
    this.under.shape((v, u, q) => {
      const a = u * TAU, dx = Math.cos(a), dz = Math.sin(a), y = lerp(0.30, 0.055, v), R = Math.max(0.15, this.press(B, y, dx, dz, 0.075 + 0.03 * v)) + 0.006 * Math.cos(a * 15);
      q[0] = dx * R - 0.10 * gust * v * (0.5 - 0.5 * dx); q[1] = y + B.slope * dx * R; q[2] = dz * R;
    });
    this.fillTorso(this.coat, B, 1.075, (a) => lerp(1.272, 1.360, smooth(0.0, 0.85, a)), (v, u) => 0.006 + 0.010 * smooth(0.25, 0, v));
    this.fillTorso(this.neck, B, 1.235, 1.425, -0.0015);
    this.fillTorso(this.belt, B, 1.070, 1.118, (v) => 0.013 + 0.007 * Math.sin(v * Math.PI));
    const A = [[Math.PI, 1.358], [2.2, 1.353], [1.2, 1.340], [0.55, 1.290], [0.08, 1.215], [-0.30, 1.140]], m = (s) => A.map(([a, y]) => [a * s, y]);
    const up = (L) => L.map(([a, y]) => [a * 0.985, y + 0.011]), under = (L) => [...L.slice(0, 4), [-0.12, 1.232]];
    this.collar(this.collarR, B, under(m(-1)), 0.034, 0.0100); this.collar(this.collarL, B, m(1), 0.034, 0.0120);
    this.collar(this.rimR, B, under(up(m(-1))), 0.014, 0.0125); this.collar(this.rimL, B, up(m(1)).slice(0, 5), 0.014, 0.0145);
    [1, -1].forEach((side, i) => {
      const L = B[side], F = this.shoes[i];
      F.position.set(...L.ank); F.rotation.z = L.th + Math.atan(B.slope);
      const r0 = smooth(0, 1, o.reach || 0);
      limb(this.sleeves[i], add(L.sh, [0.002, 0.024, -side * 0.036]), L.el, add(L.wr, [0, 0, 0]), [0, 0, 1], (v) => {
        const open = smooth(0.25, 1, v), flut = Math.sin(v * 5 - T * 8 + side) * 0.05 * gust * open, cap = Math.sqrt(1 - Math.pow(1 - clamp(v / 0.16), 2));
        return [lerp(0.071, 0.064, v) * cap, lerp(0.068, 0.044, v) * cap, 0.030 * v + lerp(0.235, 0.17, r0) * open * open, -(0.02 * B.go + 0.30 * gust) * open * open * (1 - 0.4 * r0) + flut];
      });
      this.setHand(this.hands[i], B, side, o);
    });
    this.trim(o.far, this.goreum, this.knot, this.ribbonHair, this.collarR, this.collarL, this.rimR, this.rimL);
    // 고름
    const k0 = this.torsoAt(B, 1.165, -0.14, 0.020);
    this.knot.shape((v, u, q) => { const a = v * Math.PI, b = u * TAU, s = Math.sin(a); q[0] = k0[0] + 0.004 + s * Math.cos(b) * 0.014; q[1] = k0[1] - Math.cos(a) * 0.017; q[2] = k0[2] + s * Math.sin(b) * 0.021; });
    this.goreum.forEach((l, i) => {
      const Ln = i ? 0.50 : 0.62;
      ribbon(l, (v) => [k0[0] + 0.02 + 0.13 * Math.sin(v * 1.9) - 0.44 * gust * v * v + 0.040 * gust * Math.sin(v * 7 - T * 9 + i * 1.7) * v, k0[1] - Ln * v * (1 - 0.30 * gust * v) + 0.03 * gust * Math.sin(v * 6 - T * 8 + i) * v, k0[2] + (i - 0.5) * 0.055 * (0.4 + v) + 0.035 * Math.sin(v * 5 - T * 6.4 + i * 2) * v * (0.25 + gust)], (v) => [0, 0, 0.018 + 0.006 * v], (v) => 1.1 * v * Math.sin(v * 5 - T * 4 + i * 2) + 0.5 * gust * v);
    });
    // 허리띠 뒷자락: 뒤로 길게 나부낀다
    this.sashes.forEach((l, i) => {
      const s = i ? -1 : 1, p0 = this.torsoAt(B, 1.09, Math.PI + s * 0.22, 0.022), Ln = 1.05 + 0.22 * i;
      ribbon(l, (v) => { const w = clamp(0.16 + gust * 1.05), e = Math.pow(v, 1.15);
        return [p0[0] - Ln * (0.05 + w * 0.92) * e - 0.06 * Math.sin(v * 3), p0[1] - Ln * (1 - w) * 0.86 * e - 0.20 * w * v * v + (0.03 + 0.10 * gust) * Math.sin(v * 8.0 - T * 8.2 + i * 1.9) * v, p0[2] + s * 0.05 * v + (0.02 + 0.085 * gust) * Math.sin(v * 6.3 - T * 6.9 + i * 2.6) * v]; },
      (v) => [0, 0.026 * (0.8 + 0.5 * v) * smooth(1.03, 0.9, v) + 0.003, 0], (v) => 0.85 * Math.sin(v * 7.5 - T * 3.6 + i * 2));
    });
    // 날개옷 자락: 두 팔에 걸쳐 머리 뒤로 둥글게 부풀고, 양 끝은 바람을 타고 길게 흐른다
    const eR = mix3(B[1].el, B[1].wr, 0.30), eL = mix3(B[-1].el, B[-1].wr, 0.30), W = clamp(gust * 1.15), L3 = (a, b) => mix3(a, b, W);
    const tail = (e, s, k, ph) => [e[0] - 0.04 - (0.10 + 1.02 * W) * k, e[1] + 0.02 - (1 - 0.82 * W) * 0.70 * k + (0.05 + 0.17 * W) * Math.sin(k * 4.6 - T * 5.6 + ph) * k, e[2] + s * (0.07 + 0.10 * k) + (0.03 + 0.12 * W) * Math.sin(k * 3.7 - T * 4.7 + ph * 2) * k];
    const arch = (s, ph) => [L3([-0.20, 0.95, s * 0.245], [-0.23, 1.12 + 0.02 * Math.sin(T * 3.6 + ph), s * 0.32]), L3([-0.285, 0.80, s * 0.165], [-0.53 - 0.03 * s, 1.34 + 0.03 * Math.sin(T * 3.1 + ph), s * 0.33])];
    const R1 = arch(1, 0), L1 = arch(-1, 2);
    const P = [tail(eR, 1, 1.45, 0), tail(eR, 1, 1.12, 0), tail(eR, 1, 0.78, 0), tail(eR, 1, 0.42, 0), tail(eR, 1, 0.12, 0), add(eR, [0.02, 0.046, 0.046]), R1[0], R1[1],
      L3([-0.315, 0.745, 0], [-0.46, 1.74 + 0.05 * Math.sin(T * 2.7 + 1), 0]),
      L1[1], L1[0], add(eL, [0.02, 0.046, -0.046]), tail(eL, -1, 0.12, 2.1), tail(eL, -1, 0.42, 2.1), tail(eL, -1, 0.78, 2.1), tail(eL, -1, 1.12, 2.1), tail(eL, -1, 1.45, 2.1)];
    ribbon(this.scarf, (v) => spline(P, v), (v, p, D) => {
      const m = Math.abs(v - 0.5) * 2, h = lerp(0.050, 0.040, m) * smooth(1.02, 0.86, m) + 0.004, k = smooth(0.34, 0.16, m) * W;
      // 등 뒤의 고리는 넓은 면이 몸을 향하고, 팔을 지나 흐르는 자락은 세로로 선다
      const hoop = norm3(cross3(D, norm3([p[0] + 0.02, 0.5 * (p[1] - 1.25), p[2]]))), s = hoop[1] < 0 || (hoop[1] === 0 && hoop[0] < 0) ? -1 : 1;
      const w = norm3([hoop[0] * s * k, lerp(1, hoop[1] * s, k), hoop[2] * s * k]); return [w[0] * h, w[1] * h, w[2] * h];
    }, (v) => { const m = Math.abs(v - 0.5) * 2; return (0.15 + 0.65 * m) * Math.sin(v * 21 - T * 2.6) + 0.30 * (1 - m); });
    this.setHead(B, t, o);
    this.head.updateMatrix();
    // 등 뒤로 늘어뜨린 머리와 붉은 댕기
    const n = new THREE.Vector3(-0.072, -0.052, 0).applyMatrix4(this.head.matrix), back = B.spine(1.2)[0];
    const R = curve1([[0, 0.046], [0.15, 0.050], [0.45, 0.038], [0.74, 0.024], [0.80, 0.018], [0.92, 0.022], [1, 0.004]]);
    const hair = (v) => [lerp(n.x, back - 0.150, smooth(0, 0.35, v)) - (0.05 * B.go + 0.46 * gust) * v * v + 0.018 * Math.sin(v * 5 - T * 6) * v * (0.3 + gust), n.y - 0.66 * v * (1 - 0.30 * gust * v), n.z + 0.024 * Math.sin(v * 4 - T * 4.4) * v + 0.010 * Math.sin(B.ph) * v * B.go];
    const ring = []; for (let i = 0; i < 18; i++) ring.push([hair(i / 17), R(i / 17)]);
    this.plait.shape((v, u, q, i) => { const [p, r] = ring[i], a = u * TAU; q[0] = p[0] + Math.cos(a) * r * 0.66; q[1] = p[1] + Math.cos(a) * r * 0.35 * gust; q[2] = p[2] + Math.sin(a) * r; });
    const tie = hair(0.78);
    this.ribbonHair.forEach((l, i) => ribbon(l, (v) => [tie[0] - 0.018 - (0.03 + 0.32 * gust) * v, tie[1] - 0.24 * v * (1 - 0.6 * gust) + 0.03 * gust * Math.sin(v * 7 - T * 9 + i * 2) * v, tie[2] + (i - 0.5) * 0.045 * (0.3 + v) + 0.02 * Math.sin(v * 6 - T * 7 + i) * v], (v) => [0.004, 0.006, 0.014 + 0.004 * v]));
    return B;
  }
}
