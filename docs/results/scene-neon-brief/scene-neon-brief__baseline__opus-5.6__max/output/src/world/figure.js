// 우산을 쓴 사람. 거리장으로 빚은 외투·머리·다리에 뼈대를 입히고, 걸음은 발이 미끄러지지 않도록 역운동학으로 푼다.
// 서 있는 자세 기준: 앞은 -z, 오른쪽은 +x, 키 1.72m.
import * as THREE from 'three';
import { Builder, v3, fillet, xf } from '../core/geom.js';
import { smin, smax, clamp01, sstep, cap, ell, rbox, vnoise, polygonize } from '../core/sculpt.js';
import { rng, lerp } from '../core/rng.js';

const KIND = { COAT: 0, CLOTH: 1, BOOT: 2, SKIN: 3, HAIR: 4, GLOVE: 5, BAG: 6, STEEL: 7, LED: 8, PLASTIC: 9 };
const BONE = { PELVIS: 0, CHEST: 1, NECK: 2, HEAD: 3, UAR: 4, FAR: 5, UAL: 6, FAL: 7, THL: 8, SNL: 9, FTL: 10, THR: 11, SNR: 12, FTR: 13, UMB: 14, BAG: 15 };
const NB = 16;

const J = {
  pelvis: [0, 0.93, 0], waist: [0, 1.07, 0.006], neck: [0, 1.435, 0.018], head: [0, 1.5, 0.014],
  shR: [0.166, 1.386, 0.012], elR: [0.246, 1.135, -0.01], haR: [0.168, 1.18, -0.256],
  shL: [-0.166, 1.386, 0.012], elL: [-0.236, 1.12, 0.03], haL: [-0.292, 0.805, -0.008],
  hipL: [-0.088, 0.9, 0], knL: [-0.092, 0.48, -0.012], anL: [-0.095, 0.085, 0.02],
  hipR: [0.088, 0.9, 0], knR: [0.092, 0.48, -0.012], anR: [0.095, 0.085, 0.02],
};
// 우산대 방향: 머리 위로 살짝 기울어 있다
const AXIS = v3.norm([-0.1, 0.84, 0.2]);

// ───────────────────────── 형태
const PROF = [
  [0.4, 0.242, 0.21, 0.014], [0.47, 0.238, 0.206, 0.014], [0.62, 0.222, 0.188, 0.013], [0.8, 0.203, 0.167, 0.013], [0.94, 0.186, 0.148, 0.013],
  [1.06, 0.16, 0.122, 0.008], [1.18, 0.167, 0.124, 0.006], [1.3, 0.177, 0.126, 0.011], [1.38, 0.166, 0.108, 0.015], [1.43, 0.12, 0.09, 0.017], [1.5, 0.08, 0.074, 0.019],
];
const LUT = (() => {
  const n = 256, o = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const y = 0.4 + (1.1 * i) / (n - 1);
    let k = 0;
    while (k < PROF.length - 2 && y > PROF[k + 1][0]) k++;
    const a = PROF[k], b = PROF[k + 1], p = PROF[Math.max(0, k - 1)], q = PROF[Math.min(PROF.length - 1, k + 2)];
    const h = b[0] - a[0], t = (y - a[0]) / h, t2 = t * t, t3 = t2 * t;
    for (let c = 1; c < 4; c++) {
      const m0 = ((b[c] - p[c]) / (b[0] - p[0])) * h, m1 = ((q[c] - a[c]) / (q[0] - a[0])) * h;
      o[i * 3 + c - 1] = (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * b[c] + (t3 - t2) * m1;
    }
  }
  return (y, c) => {
    const f = clamp01((y - 0.4) / 1.1) * (n - 1), i = Math.min(n - 2, Math.floor(f)), t = f - i;
    return o[i * 3 + c] * (1 - t) + o[i * 3 + 3 + c] * t;
  };
})();

const wrR = v3.lerp(J.elR, J.haR, 0.8), wrL = v3.lerp(J.elL, J.haL, 0.84);
const sleeve = (x, y, z, s, e, w) => smin(cap(x, y, z, s, e, 0.059, 0.052), cap(x, y, z, e, w, 0.053, 0.047), 0.03);

function torso(x, y, z) {
  const a = LUT(y, 0), b = LUT(y, 1), zz = z - LUT(y, 2);
  const l = Math.hypot(x, zz), r = Math.hypot(x / a, zz / b);
  let d = l < 1e-4 ? -Math.min(a, b) : l - l / r;
  const ax = Math.abs(x);
  d = smax(d, y - 1.44, 0.03);
  d = smin(d, cap(ax, y, z, [0, 1.388, 0.015], [0.142, 1.386, 0.014], 0.056, 0.053), 0.06);
  d = smin(d, cap(ax, y, z, [0.02, 1.45, 0.022], [0.135, 1.405, 0.016], 0.05, 0.04), 0.05);
  return d;
}

function coat(x, y, z) {
  let d = torso(x, y, z);
  if (d < 0.05) {
    const zz = z - 0.012, th = Math.atan2(x, zz), back = zz > 0 ? 1 : 0;
    // 아래로 갈수록 깊어지는 주름
    const s = clamp01((1.0 - y) / 0.5);
    d -= 0.012 * s * (Math.sin(th * 7 + 0.7 * Math.sin(y * 5 + 1)) * 0.6 + Math.sin(th * 12 + 2 + y * 3) * 0.4);
    // 허리띠 위아래로 몰린 주름
    const w = Math.exp(-(((y - 1.06) / 0.07) ** 2));
    d -= 0.0035 * w * Math.sin(th * 19 + y * 30);
    d -= 0.009 * sstep(1.028, 1.034, y) * sstep(1.086, 1.08, y);
    // 등 덮개와 뒤트임
    if (back) {
      d -= 0.006 * sstep(1.195 + 0.016 * Math.cos(th * 2.0), 1.203 + 0.016 * Math.cos(th * 2.0), y) * sstep(1.43, 1.4, y);
      d += 0.009 * sstep(-0.004, 0.006, x) * sstep(0.84, 0.78, y) * sstep(0.22, 0.05, Math.abs(x));
    }
    // 겨드랑이에서 등 가운데로 당겨진 주름
    const ax = Math.abs(x), pull = back * sstep(0.015, 0.06, ax) * sstep(1.1, 1.2, y) * sstep(1.41, 1.34, y);
    d -= 0.0028 * pull * Math.sin((y - ax * 0.75) * 88 + 2.4 * vnoise(x * 7 + 5, y * 6, 1)) * (0.5 + 0.5 * vnoise(x * 11, y * 9 + 3, 2));
    d -= 0.008 * vnoise(x * 9, y * 7, z * 9) + 0.0036 * vnoise(x * 24 + 3, y * 17, z * 24);
    d = smax(d, 0.47 + 0.008 * Math.sin(th * 5 + 1) - y, 0.01);
  }
  const k = lerp(0.01, 0.055, sstep(1.24, 1.35, y));
  let r = sleeve(x, y, z, J.shR, J.elR, wrR), l = sleeve(x, y, z, J.shL, J.elL, wrL);
  const cr = (e, px, py, pz) => Math.exp(-((Math.hypot(px - e[0], py - e[1], pz - e[2]) / 0.075) ** 2));
  if (r < 0.05) r -= 0.005 * cr(J.elR, x, y, z) * Math.sin((z * 0.8 - y) * 150) + 0.0035 * vnoise(x * 20, y * 20, z * 20);
  if (l < 0.05) l -= 0.0045 * cr(J.elL, x, y, z) * Math.sin(y * 130 + z * 40) + 0.0035 * vnoise(x * 20, y * 20, z * 20) + 0.002 * Math.sin(y * 60 + x * 30);
  // 소매 끝을 조이는 띠
  const cuff = (p, a, b, t) => { const q = v3.sub(b, a), g = (p[0] - a[0]) * q[0] + (p[1] - a[1]) * q[1] + (p[2] - a[2]) * q[2]; const u = g / v3.dot(q, q); return sstep(t, t + 0.02, u) * sstep(t + 0.14, t + 0.12, u); };
  if (r < 0.03) r -= 0.004 * cuff([x, y, z], J.elR, wrR, 0.74);
  if (l < 0.03) l -= 0.004 * cuff([x, y, z], J.elL, wrL, 0.76);
  return smin(smin(d, r, k), l, k);
}

function collar(x, y, z) {
  const t = (y - 1.42) / 0.1;
  const zz = z - 0.018 - t * 0.006, th = Math.atan2(x, zz);
  const a = 0.082 + t * 0.016, b = 0.076 + t * 0.014;
  const l = Math.hypot(x, zz), r = Math.hypot(x / a, zz / b) || 1e-4;
  let d = Math.abs(l - l / r + 0.0055 * vnoise(x * 13, y * 9, z * 13) + 0.002 * vnoise(x * 31, y * 26, z * 31)) - 0.0048;
  const front = sstep(1.5, 2.75, Math.abs(th));
  d = smax(d, y - (1.522 - 0.075 * front + 0.006 * Math.sin(th * 3 + 0.8)), 0.006);
  d = Math.max(d, 1.405 - y);
  // 앞여밈
  return Math.max(d, 0.02 + t * 0.03 - Math.hypot(x, Math.max(0, zz + 0.02)));
}

const faceCut = (x, y, z) => ell(x, y, z, [0, 1.548, -0.118], [0.071, 0.088, 0.088]);
function hair(x, y, z) {
  let d = ell(x, y, z, [0, 1.611, 0.014], [0.086, 0.1, 0.105]);
  d = smin(d, ell(x, y, z, [0, 1.562, 0.027], [0.072, 0.072, 0.06]), 0.04);
  if (d > 0.03) return d;
  const th = Math.atan2(x, z - 0.016);
  // 뒤통수 가마에서 퍼져 내려오는 젖은 가닥 덩어리. 골은 날카롭고 마루는 둥글다
  const ph = Math.atan2(x - 0.012, z - 0.046), fall = clamp01((1.7 - y) / 0.17);
  const sw = ph + 1.1 * fall * (0.5 + 0.5 * vnoise(x * 9, y * 9, z * 9 + 4)) + 0.35 * vnoise(x * 22, y * 13, z * 22);
  const lock = (k, o) => Math.pow(Math.abs(Math.sin(sw * k + o + 0.9 * vnoise(ph * 2.1, y * 11, o))), 0.62) - 0.62;
  d -= (0.4 + 0.6 * fall) * (0.0095 * lock(6.5, 0.7) + 0.0045 * lock(15, 2.1)) + 0.003 * vnoise(x * 30, y * 16, z * 30) + 0.009 * (vnoise(x * 8 + 2, y * 8, z * 8) + 0.1);
  d = smax(d, -faceCut(x, y, z) + 0.004 * vnoise(th * 16, y * 9, 2), 0.012);
  // 목덜미 선은 들쭉날쭉하다
  return smax(d, 1.513 + 0.016 * vnoise(th * 8, 4.4, 0) + 0.009 * vnoise(th * 21, 1.4, 0) + 0.022 * sstep(1.0, 2.0, Math.abs(th)) - y, 0.01);
}
function head(x, y, z) {
  const ax = Math.abs(x);
  let d = ell(x, y, z, [0, 1.602, 0.01], [0.075, 0.097, 0.097]);
  d = smin(d, ell(x, y, z, [0, 1.548, -0.034], [0.057, 0.08, 0.067]), 0.03);
  d = smin(d, cap(ax, y, z, [0.05, 1.53, 0.004], [0.016, 1.487, -0.07], 0.019, 0.019), 0.03);
  d = smin(d, ell(ax, y, z, [0.044, 1.558, -0.064], [0.022, 0.02, 0.022]), 0.025);
  d = smin(d, cap(ax, y, z, [0.014, 1.594, -0.092], [0.05, 1.594, -0.07], 0.011, 0.009), 0.018);
  d = smax(d, -ell(ax, y, z, [0.032, 1.577, -0.1], [0.018, 0.011, 0.014]), 0.012);
  d = smin(d, ell(ax, y, z, [0.031, 1.576, -0.081], [0.014, 0.012, 0.012]), 0.006);
  d = smin(d, cap(x, y, z, [0, 1.584, -0.096], [0, 1.545, -0.119], 0.0075, 0.0095), 0.012);
  d = smin(d, ell(ax, y, z, [0.009, 1.543, -0.108], [0.008, 0.006, 0.01]), 0.006);
  d = smin(d, cap(ax, y, z, [0, 1.52, -0.101], [0.02, 1.518, -0.088], 0.0068, 0.004), 0.007);
  d = smin(d, cap(ax, y, z, [0, 1.509, -0.098], [0.016, 1.511, -0.088], 0.0072, 0.004), 0.007);
  d = smin(d, cap(x, y, z, [0, 1.52, 0.01], [0, 1.39, 0.026], 0.05, 0.058), 0.022);
  // 귀
  let e = ell(ax, y + (z - 0.01) * 0.25, z, [0.077, 1.565, 0.008], [0.009, 0.031, 0.018]);
  e = smax(e, -ell(ax, y, z, [0.088, 1.566, 0.006], [0.009, 0.018, 0.01]), 0.004);
  return smin(d, e, 0.008);
}

const leg = (x, y, z) => {
  const ax = Math.abs(x);
  let d = smin(cap(ax, y, z, [0.088, 0.88, 0], [0.092, 0.48, -0.012], 0.083, 0.061), cap(ax, y, z, [0.092, 0.48, -0.012], [0.095, 0.1, 0.02], 0.061, 0.054), 0.03);
  if (d < 0.04) {
    const a = sstep(0.34, 0.12, y), k = Math.exp(-(((y - 0.47) / 0.07) ** 2));
    d -= 0.0055 * a * Math.sin(y * 105 + ax * 40 + z * 30) + 0.004 * k * Math.sin(y * 120 + z * 50) + 0.003 * vnoise(x * 16, y * 12, z * 16);
  }
  return smax(d, 0.088 + 0.012 * sstep(0, -0.05, z) - y, 0.008);
};
const boot = (x, y, z) => {
  const ax = Math.abs(x);
  let d = cap(ax, y, z, [0.096, 0.05, 0.04], [0.106, 0.04, -0.12], 0.043, 0.037);
  d = smin(d, ell(ax, y, z, [0.107, 0.04, -0.135], [0.044, 0.034, 0.055]), 0.02);
  d = smin(d, cap(ax, y, z, [0.095, 0.06, 0.028], [0.095, 0.17, 0.022], 0.045, 0.048), 0.03);
  if (d < 0.03) d -= 0.0025 * Math.exp(-(((z + 0.06) / 0.03) ** 2)) * Math.sin(z * 300) * sstep(0.05, 0.08, y);
  d = Math.min(d, rbox(ax, y, z, [0.1, 0.011, -0.044 ], [0.04 - 0.012 * sstep(-0.09, 0.07, z), 0.012, 0.134], 0.011));
  return Math.max(d, -y);
};

// 손잡이를 쥔 주먹. axis: 쥔 막대 방향, wrist: 손목 쪽
function fist(o, axis, wrist) {
  const Y = axis, X = v3.norm(v3.sub(wrist, v3.mul(Y, v3.dot(wrist, Y)))), Z = v3.cross(X, Y);
  return (px, py, pz) => {
    const a = px - o[0], b = py - o[1], c = pz - o[2];
    const x = a * X[0] + b * X[1] + c * X[2], y = a * Y[0] + b * Y[1] + c * Y[2], z = a * Z[0] + b * Z[1] + c * Z[2];
    let d = rbox(x, y, z, [0.024, 0, 0.004], [0.014, 0.039, 0.027], 0.012);
    const q = Math.hypot(x - 0.002, z) - 0.021;
    for (let i = 0; i < 4; i++) d = smin(d, Math.hypot(q, y - 0.029 + i * 0.0195) - 0.0098, 0.005);
    d = smin(d, cap(x, y, z, [0.022, 0.03, 0.026], [-0.012, 0.043, 0.017], 0.012, 0.0095), 0.008);
    return smin(d, cap(x, y, z, [0.03, -0.002, 0.002], [0.085, -0.006, 0], 0.026, 0.03), 0.02);
  };
}

// ───────────────────────── 뼈 가중치
const dirOf = (a, b) => v3.norm(v3.sub(b, a));
const uR = dirOf(J.shR, J.elR), fR = dirOf(J.elR, J.haR), uL = dirOf(J.shL, J.elL), fL = dirOf(J.elL, J.haL);
const mR = v3.norm(v3.add(uR, fR)), mL = v3.norm(v3.add(uL, fL));
const proj = (x, y, z, o, d) => (x - o[0]) * d[0] + (y - o[1]) * d[1] + (z - o[2]) * d[2];

function coatW(x, y, z, W) {
  const b = torso(x, y, z);
  const dr = sleeve(x, y, z, J.shR, J.elR, wrR), dl = sleeve(x, y, z, J.shL, J.elL, wrL);
  const wr = clamp01(0.5 + (b - dr) / 0.04) * sstep(-0.05, 0.1, proj(x, y, z, J.shR, uR));
  const wl = clamp01(0.5 + (b - dl) / 0.04) * sstep(-0.05, 0.1, proj(x, y, z, J.shL, uL));
  const er = sstep(-0.04, 0.04, proj(x, y, z, J.elR, mR)), el = sstep(-0.04, 0.04, proj(x, y, z, J.elL, mL));
  W[BONE.UAR] = wr * (1 - er); W[BONE.FAR] = wr * er;
  W[BONE.UAL] = wl * (1 - el); W[BONE.FAL] = wl * el;
  const rest = Math.max(0, 1 - wr - wl);
  const up = sstep(0.99, 1.13, y), s = sstep(0.95, 0.5, y) * 0.78, r = sstep(-0.1, 0.1, x);
  W[BONE.CHEST] = rest * up;
  W[BONE.PELVIS] = rest * (1 - up) * (1 - s);
  W[BONE.THL] = rest * (1 - up) * s * (1 - r);
  W[BONE.THR] = rest * (1 - up) * s * r;
}
const legW = (x, y, z, W) => {
  const k = sstep(0.54, 0.42, y), R = x > 0;
  const f = sstep(0.13, 0.08, y) * 0.5;
  W[R ? BONE.THR : BONE.THL] = 1 - k;
  W[R ? BONE.SNR : BONE.SNL] = k * (1 - f);
  W[R ? BONE.FTR : BONE.FTL] = k * f;
};
const bootW = (x, y, z, W) => {
  const f = sstep(0.16, 0.09, y), R = x > 0;
  W[R ? BONE.FTR : BONE.FTL] = f;
  W[R ? BONE.SNR : BONE.SNL] = 1 - f;
};
const headW = (x, y, z, W) => {
  const h = sstep(1.47, 1.53, y + z * 0.25), c = sstep(1.46, 1.41, y);
  W[BONE.HEAD] = h; W[BONE.CHEST] = (1 - h) * c; W[BONE.NECK] = (1 - h) * (1 - c);
};
const one = (b) => (x, y, z, W) => { W[b] = 1; };
const collarW = (x, y, z, W) => { const n = sstep(1.44, 1.53, y) * 0.4; W[BONE.CHEST] = 1 - n; W[BONE.NECK] = n; };

// ───────────────────────── 조립
class Mesher {
  constructor(q) { this.q = q; this.p = []; this.n = []; this.c = []; this.m = []; this.bi = []; this.bw = []; this.i = []; this.nv = 0; }

  weights(x, y, z, fn) {
    const W = this.W || (this.W = new Float32Array(NB));
    W.fill(0); fn(x, y, z, W);
    // 큰 것 네 개만 남긴다
    const b = [0, 0, 0, 0], w = [0, 0, 0, 0];
    for (let i = 0; i < NB; i++) {
      if (W[i] <= w[3]) continue;
      let k = 3;
      while (k > 0 && W[i] > w[k - 1]) { w[k] = w[k - 1]; b[k] = b[k - 1]; k--; }
      w[k] = W[i]; b[k] = i;
    }
    const s = w[0] + w[1] + w[2] + w[3] || 1;
    for (let k = 0; k < 4; k++) { this.bi.push(b[k]); this.bw.push(Math.round((w[k] / s) * 255)); }
  }

  sdf(f, box, h, kind, col, rough, wf, occ) {
    const r = polygonize(f, box, h * this.q), base = this.nv, n = r.P.length / 3;
    for (let i = 0; i < n; i++) {
      const x = r.P[i * 3], y = r.P[i * 3 + 1], z = r.P[i * 3 + 2], a = r.N[i * 3], b = r.N[i * 3 + 1], c = r.N[i * 3 + 2];
      this.p.push(x, y, z);
      this.n.push(Math.round(a * 127), Math.round(b * 127), Math.round(c * 127), 0);
      this.c.push(...col.map((v) => Math.round(Math.sqrt(v) * 180)), 0);
      let ao = 1;
      for (const s of [0.02, 0.06]) ao *= clamp01(0.45 + (0.55 * occ(x + a * s, y + b * s, z + c * s)) / s);
      this.m.push(kind, Math.round(rough * 127), 0, Math.round(ao * 255));
      this.weights(x, y, z, wf);
    }
    for (const k of r.I) this.i.push(k + base);
    this.nv += n;
  }

  // Builder 로 만든 부품을 뼈 하나에 통째로 붙인다
  rigid(B, kind, bone) {
    const r = B.result(), base = this.nv, n = r.position.length / 3;
    for (let i = 0; i < n; i++) {
      this.p.push(r.position[i * 3], r.position[i * 3 + 1], r.position[i * 3 + 2]);
      this.n.push(r.normal[i * 4], r.normal[i * 4 + 1], r.normal[i * 4 + 2], 0);
      this.c.push(r.color[i * 4], r.color[i * 4 + 1], r.color[i * 4 + 2], r.color[i * 4 + 3]);
      this.m.push(kind, r.props[i * 4 + 2], r.props[i * 4 + 1], 255);
      this.bi.push(bone, 0, 0, 0); this.bw.push(255, 0, 0, 0);
    }
    for (const k of r.index) this.i.push(k + base);
    this.nv += n;
  }

  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(this.n), 4, true));
    g.setAttribute('aCol', new THREE.BufferAttribute(new Uint8Array(this.c), 4, true));
    g.setAttribute('aMat', new THREE.BufferAttribute(new Uint8Array(this.m), 4, true));
    g.setAttribute('aBi', new THREE.BufferAttribute(new Uint8Array(this.bi), 4, false));
    g.setAttribute('aBw', new THREE.BufferAttribute(new Uint8Array(this.bw), 4, true));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(this.i), 1));
    return g;
  }
}

// 우산 살 하나의 옆모습: 꼭지에서 s=0, 끝에서 s=1
export const UMB = { R: 0.52, H: 0.2, top: 0.84, phi: 1.15 };
const rib = (s) => [(UMB.R * Math.sin(s * UMB.phi)) / Math.sin(UMB.phi), UMB.top - (UMB.H * (1 - Math.cos(s * UMB.phi))) / (1 - Math.cos(UMB.phi))];

// 우산 좌표 → 몸 좌표
const umbXf = (() => {
  const X = v3.norm(v3.cross(AXIS, [0, 0, 1])), Z = v3.cross(X, AXIS);
  return [...X, ...AXIS, ...Z, ...J.haR];
})();

// q: 격자 크기 배율. 1보다 크면 성기게 빚는다
function sculpture(q) {
  const m = new Mesher(q);
  const all = (x, y, z) => Math.min(torso(x, y, z), sleeve(x, y, z, J.shR, J.elR, wrR), sleeve(x, y, z, J.shL, J.elL, wrL), leg(x, y, z), y > 1.35 ? Math.min(hair(x, y, z), head(x, y, z), collar(x, y, z)) : 1);
  const khaki = [0.235, 0.19, 0.135];
  m.sdf(coat, [-0.38, 0.44, -0.34, 0.36, 1.53, 0.26], 0.0095, KIND.COAT, khaki, 1, coatW, all);
  m.sdf(collar, [-0.125, 1.39, -0.11, 0.125, 1.55, 0.14], 0.0055, KIND.COAT, khaki, 1, collarW, all);
  m.sdf(head, [-0.1, 1.4, -0.14, 0.1, 1.71, 0.12], 0.0048, KIND.SKIN, [0.42, 0.26, 0.19], 1, headW, all);
  m.sdf(hair, [-0.115, 1.465, -0.11, 0.115, 1.735, 0.145], 0.0046, KIND.HAIR, [0.02, 0.016, 0.014], 1, one(BONE.HEAD), all);
  m.sdf(leg, [-0.19, 0.07, -0.11, 0.19, 0.78, 0.11], 0.0095, KIND.CLOTH, [0.032, 0.033, 0.039], 1, legW, all);
  m.sdf(boot, [-0.17, -0.012, -0.205, 0.17, 0.2, 0.11], 0.0068, KIND.BOOT, [0.02, 0.018, 0.017], 1, bootW, (x, y, z) => Math.min(leg(x, y, z), boot(x, y, z)));
  const glove = [0.022, 0.02, 0.02];
  const box = (o, r) => [o[0] - r, o[1] - r, o[2] - r, o[0] + r, o[1] + r, o[2] + r];
  const fr = fist(J.haR, AXIS, v3.mul(fR, -1)), fl = fist([J.haL[0], J.haL[1] - 0.028, J.haL[2]], [0, 0, 1], v3.mul(fL, -1));
  m.sdf(fr, box(J.haR, 0.085), 0.0052, KIND.GLOVE, glove, 1, one(BONE.FAR), fr);
  m.sdf(fl, box([J.haL[0], J.haL[1] - 0.01, J.haL[2]], 0.085), 0.0052, KIND.GLOVE, glove, 1, one(BONE.FAL), fl);

  // 삐져나온 머리카락
  const R = rng(515);
  const S = new Builder(1 << 14);
  for (let i = 0; i < 300 / (q * q); i++) {
    const a = (R() - 0.5) * 2 * 2.3, e0 = R.range(0.2, 1.35), lift = R.range(0.002, 0.011), fl2 = R.range(-1.1, 1.1);
    const pts = [];
    const n = 8, end = Math.min(e0 - 0.45, R.range(-0.95, 0.2));
    for (let k = 0; k <= n; k++) {
      const t = k / n, e = lerp(e0, end, t), q = a + fl2 * t * 0.35 + Math.sin(t * 5 + i) * 0.02;
      const low = e < 0 ? 1 : 0;
      const rx = (0.087 - low * -e * 0.014), ry = 0.101, rz = 0.106 - low * -e * 0.016;
      const o = 1 + (lift + 0.006 * t * t * R.range(0.6, 1)) / 0.1;
      pts.push([Math.sin(q) * Math.cos(e) * rx * o, 1.612 + Math.sin(e) * ry * o, 0.016 + Math.cos(q) * Math.cos(e) * rz * o]);
    }
    S.tube(pts, (t) => 0.00095 * (1 - 0.75 * t), 3, { c: [0.014, 0.011, 0.01], rough: 0.4, caps: false });
  }
  m.rigid(S, KIND.HAIR, BONE.HEAD);

  // 귀 뒤의 작은 장치 (이 사람도 기억을 팔았을지 모른다)
  const L = new Builder(1 << 10);
  const led = xf([-0.0885, 1.548, 0.03], 0, 0, 0);
  const ring = [];
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; ring.push([0, Math.sin(a) * 0.0088, Math.cos(a) * 0.0088]); }
  L.tube(ring, 0.0019, 6, { c: [0.1, 0.95, 0.85], glow: 1, closed: true, xf: led });
  m.rigid(L, KIND.LED, BONE.HEAD);
  const D = new Builder(1 << 10);
  D.cyl([-0.073, 1.548, 0.03], [-0.0892, 1.548, 0.03], 0.0115, 0.011, 18, { c: [0.06, 0.06, 0.065], metal: 0.7, rough: 0.5 });
  D.tube(fillet([[-0.084, 1.54, 0.036], [-0.073, 1.512, 0.047], [-0.056, 1.478, 0.056]], 0.01), 0.0016, 5, { c: [0.1, 0.1, 0.1], metal: 0.8, rough: 0.5 });
  m.rigid(D, KIND.STEEL, BONE.HEAD);

  // ── 허리띠 버클과 고리
  const Bk = new Builder(1 << 10);
  for (const x of [-0.118, 0.118]) Bk.cbox([x, 1.057, 0.097], [0.007, 0.034, 0.008], { c: khaki, rough: 1.5, bevel: 0.003, xf: undefined });
  m.rigid(Bk, KIND.COAT, BONE.PELVIS);

  // ── 여행 가방
  const c0 = [J.haL[0], 0.55, J.haL[2]];
  const G = new Builder(1 << 12), K = new Builder(1 << 12);
  const lea = { c: [0.13, 0.062, 0.034], rough: 1 };
  G.cbox(c0, [0.068, 0.172, 0.245], { ...lea, bevel: 0.022 });
  for (const z of [-0.13, 0.13]) G.cbox([c0[0], c0[1], c0[2] + z], [0.0715, 0.1755, 0.019], { c: [0.06, 0.03, 0.018], rough: 0.9, bevel: 0.008 });
  G.tube(fillet([[c0[0], 0.722, c0[2] - 0.075], [c0[0], 0.778, c0[2] - 0.062], [c0[0], 0.778, c0[2] + 0.062], [c0[0], 0.722, c0[2] + 0.075]], 0.03), 0.0095, 8, { c: [0.05, 0.026, 0.016], rough: 0.9 });
  K.cbox([c0[0], c0[1] + 0.03, c0[2]], [0.0695, 0.003, 0.2465], { c: [0.5, 0.48, 0.42], metal: 1, rough: 0.8 });
  for (const q of [-1, 1]) for (const y of [-1, 1]) K.cbox([c0[0], c0[1] + y * 0.158, c0[2] + q * 0.23], [0.0705, 0.0155, 0.0165], { c: [0.45, 0.42, 0.36], metal: 1, rough: 0.9, bevel: 0.008 });
  for (const z of [-0.13, 0.13]) K.cbox([c0[0] - 0.071, c0[1] + 0.06, c0[2] + z], [0.005, 0.018, 0.013], { c: [0.5, 0.48, 0.42], metal: 1, rough: 0.8, bevel: 0.003 });
  m.rigid(G, KIND.BAG, BONE.BAG);
  m.rigid(K, KIND.STEEL, BONE.BAG);

  // ── 우산 뼈대 (우산 좌표: 원점은 손, +y 가 꼭지)
  const F = new Builder(1 << 14), H = new Builder(1 << 12);
  const st = { c: [0.6, 0.6, 0.6], metal: 1, rough: 0.7, xf: umbXf };
  F.cyl([0, -0.06, 0], [0, UMB.top + 0.012, 0], 0.0048, 0.0048, 10, st);
  F.cyl([0, UMB.top - 0.004, 0], [0, UMB.top + 0.05, 0], 0.0062, 0.0035, 10, { ...st, c: [0.5, 0.5, 0.5] });
  F.cyl([0, 0.575, 0], [0, 0.625, 0], 0.0095, 0.0095, 12, { c: [0.7, 0.7, 0.7], rough: 0.8, xf: umbXf });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a);
    const pts = [];
    for (let k = 0; k <= 14; k++) { const [r, y] = rib(0.02 + (k / 14) * 0.98); pts.push([c * r, y - 0.005, q * r]); }
    F.tube(pts, 0.0017, 5, st);
    const [mr, my] = rib(0.52);
    F.tube([[c * 0.009, 0.6, q * 0.009], [c * mr, my - 0.008, q * mr]], 0.0019, 5, st);
    const [er, ey] = rib(1);
    F.cyl([c * (er - 0.006), ey - 0.002, q * (er - 0.006)], [c * (er + 0.008), ey - 0.008, q * (er + 0.008)], 0.0034, 0.0026, 7, { c: [0.75, 0.75, 0.75], rough: 0.8, xf: umbXf });
  }
  m.rigid(F, KIND.STEEL, BONE.UMB);
  H.tube(fillet([[0, 0.055, 0], [0, -0.13, 0], [0, -0.155, 0.045], [0, -0.115, 0.066]], 0.028, false, 6), 0.0105, 10, { c: [0.62, 0.62, 0.6], rough: 0.9, xf: umbXf });
  m.rigid(H, KIND.PLASTIC, BONE.UMB);
  return m.geometry();
}

// 투명 비닐: 살 사이는 팽팽한 평면이고 밑단은 안으로 휜다
function canopyGeometry() {
  const P = [], N = [], T = [], I = [];
  const seg = 8, per = 8, rows = 16;
  const at = (a, s) => {
    const q = a / (Math.PI / 4), f = (q - Math.floor(q) - 0.5) * (Math.PI / 4);
    const flat = Math.cos(Math.PI / 8) / Math.cos(f);
    const edge = 1 - 0.05 * Math.pow(s, 5) * (1 - Math.pow((f / (Math.PI / 8)), 2));
    const [r0, y] = rib(s * edge);
    const r = r0 * lerp(1, flat, 0.85 * Math.min(1, s * 3));
    return [Math.cos(a) * r, y + 0.002, Math.sin(a) * r];
  };
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= seg * per; i++) {
    const s = 0.012 + 0.988 * (j / rows), a = (i / (seg * per)) * Math.PI * 2;
    const p = at(a, s), e = 1e-3;
    const du = v3.sub(at(a + 0.02, s), at(a - 0.02, s)), dv = v3.sub(at(a, Math.min(1, s + e)), at(a, s - e));
    const n = v3.norm(v3.cross(du, dv));
    const f = n[1] < 0 ? -1 : 1;
    P.push(...p); N.push(n[0] * f, n[1] * f, n[2] * f); T.push(i / per, s);
  }
  const w = seg * per + 1;
  for (let j = 0; j < rows; j++) for (let i = 0; i < seg * per; i++) { const a = j * w + i; I.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
  const g = new THREE.BufferGeometry();
  const M = new THREE.Matrix4().set(umbXf[0], umbXf[3], umbXf[6], umbXf[9], umbXf[1], umbXf[4], umbXf[7], umbXf[10], umbXf[2], umbXf[5], umbXf[8], umbXf[11], 0, 0, 0, 1);
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(T), 2));
  g.setIndex(I);
  g.applyMatrix4(M);
  return g;
}

// ───────────────────────── 셰이더
const SKIN = /* glsl */ `
in vec4 aBi;
in vec4 aBw;
uniform mat4 uBone[${NB}];
uniform float uTime;
mat4 boneAt() { return uBone[int(aBi.x + .5)] * aBw.x + uBone[int(aBi.y + .5)] * aBw.y + uBone[int(aBi.z + .5)] * aBw.z + uBone[int(aBi.w + .5)] * aBw.w; }
// 외투 자락은 바람에 조금 흔들린다
vec3 cloth(vec3 p, float kind) {
  float s = kind < .5 ? clamp((.98 - p.y) / .5, 0., 1.) : 0.; s *= s;
  return p + vec3(sin(uTime * 1.885 + p.y * 9. + p.z * 7.) * .007, 0., sin(uTime * 1.257 + p.y * 7. + p.x * 9.) * .012 + .006) * s;
}
`;

export function buildFigure(Mt, U, tex, D, lens) {
  // 셰이더 컴파일을 먼저 걸 수 있도록 형태는 sculpt() 에서 채운다
  const geometry = new THREE.BufferGeometry();
  for (const k of ['position', 'normal']) geometry.setAttribute(k, new THREE.BufferAttribute(new Float32Array(9), 3));
  const bones = Array.from({ length: NB }, () => new THREE.Matrix4());
  const uB = { uBone: { value: bones } };
  const mat = Mt.make('figure', /* glsl */ `
in vec4 aCol;
in vec4 aMat;
${SKIN}
out vec3 vP; out vec3 vN; out vec3 vL; out vec3 vD; flat out float vKind; out vec3 vC; out vec4 vM;
void main() {
  float kind = floor(aMat.x * 255. + .5);
  mat4 b = boneAt();
  vL = position;
  vec4 w = modelMatrix * (b * vec4(cloth(position, kind), 1.));
  vP = w.xyz; vN = mat3(modelMatrix) * (mat3(b) * normal);
  // 머리카락이 흐르는 방향
  vec3 dn = vec3(position.x * 1.2, -.9, (position.z - .016) * 1.2 + .05); dn -= normal * dot(dn, normal);
  vD = mat3(modelMatrix) * (mat3(b) * dn);
  vKind = kind; vec3 c = aCol.rgb * 1.41667; vC = c * c; vM = vec4(aMat.y * 2.008, aMat.z, aMat.w, aCol.a);
  gl_Position = projectionMatrix * viewMatrix * w;
}`, /* glsl */ `
in vec3 vP; in vec3 vN; in vec3 vL; in vec3 vD; flat in float vKind; in vec3 vC; in vec4 vM;
uniform sampler2D uNoise;
uniform sampler2DArray uTexN;
uniform float uTime;
uniform float uWetK;
void main() {
  vec3 V = normalize(cameraPosition - vP), N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  float nv0 = max(dot(N, V), 0.), ao = vM.z;
  vec3 alb = vC; float rough = .6, metal = vM.y, fuzz = 0., dim = 1.;
  vec3 q = vL;
  // 옷감 좌표: 몸통을 감싸는 방향과 높이
  vec2 cu = vec2(atan(q.x, q.z) * .17, q.y);
  vec3 c = vec3(0.);
  vec3 T = normalize(cross(vec3(0., 1., 0.), N) + 1e-4), B = cross(N, T);
  float n1 = texture(uNoise, cu * 1.7 + q.zx * .4).r, n2 = texture(uNoise, cu * 6.3 + .3).g;
  if (vKind < 1.5) {
    vec3 tn = texture(uTexN, vec3(cu * 2.3 + q.x, 5.)).xyz;
    vec2 t = (tn.xy * 2. - 1.00392) * .3;
    float fw = length(fwidth(q)) * 1400.;
    // 능직 무늬는 가까울 때만 보인다
    float tw = sin((cu.x * .9 + q.y * 1.1 + q.z * .4) * 2600.) * smoothstep(3., .8, fw);
    t += vec2(tw, tw) * .07;
    N = normalize(N + T * t.x + B * t.y);
    vec2 wr = texture(uNoise, cu * 2.9 + .13).rg - .5;
    N = normalize(N + T * wr.x * .42 + B * wr.y * .34);
    alb *= .72 + .62 * n2 * n1 + .05 * tw;
    rough = .84; fuzz = .9;
    if (vKind < .5) {
      // 어깨와 팔은 비에 젖어 짙고 번들거린다
      float wet = smoothstep(1.2, 1.36, q.y + (n1 - .5) * .42 + (n2 - .5) * .1) * .85 + smoothstep(.74, .5, q.y + (n1 - .5) * .22) * .85;
      wet = clamp(wet * uWetK, 0., 1.);
      alb *= mix(1., .52, wet); rough = mix(rough, .68, wet); fuzz *= 1. - wet * .5;
      // 등 덮개 끝의 그늘과 어깨 진동선
      float bk = step(0., q.z) * step(abs(q.x), .158), fy = q.y - (1.199 + .016 * cos(atan(q.x, q.z - .012) * 2.));
      alb *= 1. - bk * .6 * smoothstep(-.011, -.001, fy) * step(fy, 0.);
      N = normalize(N + vec3(0., 1., 0.) * bk * .55 * smoothstep(-.001, .002, fy) * smoothstep(.007, .003, fy));
      float arm = abs(abs(q.x) - (.152 + (q.y - 1.3) * .06));
      alb *= 1. - .3 * smoothstep(.0024, .0006, arm) * smoothstep(1.24, 1.27, q.y);
      // 천 위에 맺힌 작은 물방울
      vec2 bq = vec2(cu.x + q.z * .6, q.y) * 260.; vec2 bi = floor(bq), bf = fract(bq) - .5; vec3 bh = hash32(bi);
      float bead = step(.8, bh.z) * smoothstep(.3, .12, length(bf - (bh.xy - .5) * .5)) * wet * smoothstep(2.4, .7, fw);
      N = normalize(N + (T * (bf.x - (bh.x - .5) * .5) + B * (bf.y - (bh.y - .5) * .5)) * 2.6 * bead); rough = mix(rough, .16, bead);
      c += envAt(vP, reflect(-V, N), .6) * bead * .22 * ao;
      // 깃 가장자리와 등 가운데의 재봉선
      alb *= 1. - .35 * smoothstep(.0014, .0005, abs(q.y - 1.511 - .006 * sin(atan(q.x, q.z - .02) * 3. + .8))) * step(1.44, q.y);
      float seam = smoothstep(.0035, .0012, abs(q.x - .0012)) * step(0., q.z) * step(q.y, 1.2) * step(.84, q.y);
      seam = max(seam, smoothstep(.003, .001, min(abs(q.y - 1.033), abs(q.y - 1.082))) * step(length(q.xz), .21));
      alb *= 1. - .55 * seam;
    }
  } else if (vKind < 2.5) { rough = .3 + .2 * n1; }
  else if (vKind < 3.5) { rough = .42; alb *= mix(vec3(1.), vec3(1.08, .9, .86), n1); fuzz = .25; }
  else if (vKind < 4.5) {
    vec3 tg = normalize(vD);
    float th = atan(q.x, q.z - .016);
    float s1 = texture(uNoise, vec2(th * 1.9, q.y * .5)).r, s2 = texture(uNoise, vec2(th * 5.3 + .2, q.y * .9)).g;
    N = normalize(N + cross(tg, N) * (s1 + s2 - 1.) * .55);
    alb *= .6 + .9 * s2;
    Vol v = volAt(vP + N * .12); float foc; vec3 L = volDir(v, foc);
    vec3 H = normalize(L + V);
    float sh = (s1 - .5) * .35;
    float td = dot(normalize(tg + N * sh), H), sp = sqrt(max(0., 1. - td * td));
    // 가닥을 따라 늘어지는 반사
    c += v.L0 * foc * (pow(sp, 90.) * .02 + pow(sp, 18.) * .01) * smoothstep(-.3, .5, dot(N, L)) * ao;
    // 낱올(vM.x 가 작은 것)은 빛을 받지 않는 검은 선으로만 남는다
    float fly = step(vM.x, .7);
    c *= 1. - fly; rough = mix(.6, 1., fly); fuzz = mix(1.5, .12, fly); alb *= .8; dim = mix(1., .22 * smoothstep(.0042, .0012, length(fwidth(q))), fly);
  } else if (vKind < 5.5) { rough = .34 + .15 * n1; }
  else if (vKind < 6.5) { rough = .36 + .25 * n2; alb *= .7 + .6 * n1; }
  else if (vKind < 7.5) { rough = .3 * vM.x; }
  else if (vKind < 8.5) { float bl = .35 + .65 * pow(.5 + .5 * cos(uTime * 3.14159), 3.); finish(vC * 11. * bl, vP); return; }
  else { rough = .3; }
  c += shade(vP, N, V, alb, rough, metal, ao, 0.) * dim;
  // 뒤에서 오는 빛이 가장자리 보풀에 걸린다
  if (fuzz > 0.) { Vol v = volAt(vP); c += volIrr(v, -V) * (alb * .6 + .014) * pow(1. - nv0, 2.6) * fuzz * .85 * (.3 + .7 * ao); }
  finish(c, vP);
}`, { ...uB, uNoise: { value: tex.noise }, uTexN: { value: tex.normal }, uWetK: { value: 1 } }, { side: THREE.DoubleSide });

  const mesh = new THREE.Mesh(geometry, mat);
  const shadow = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, colorWrite: false, side: THREE.DoubleSide, uniforms: { ...uB, uTime: U.uTime }, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2,
    vertexShader: `precision highp float;\n${SKIN}\nvoid main() { gl_Position = projectionMatrix * viewMatrix * modelMatrix * (boneAt() * vec4(position, 1.)); }`,
    fragmentShader: 'precision mediump float; out vec4 o; void main() { o = vec4(1.); }',
  }));

  // ── 비닐
  const cg = canopyGeometry();
  const DROPS = /* glsl */ `
// 비닐에 맺힌 물방울. xy: 기울기, z: 덮인 정도, w: 가장자리까지의 거리
vec4 drops(vec2 q, float px) {
  vec4 o = vec4(0.);
  for (int k = 0; k < 4; k++) {
    float s = k == 0 ? 118. : k == 1 ? 74. : k == 2 ? 43. : 27.;
    if (px * s > .42) continue; // 너무 멀면 그리지 않는다
    vec2 p = q * s + float(k) * 7.31; vec2 i = floor(p), f = fract(p) - .5;
    vec3 r = hash32(i + float(k) * 19.);
    float keep = k == 0 ? .5 : k == 1 ? .5 : k == 2 ? .48 : .36;
    if (r.z > keep) continue;
    vec2 c = (r.xy - .5) * .5; float rad = .16 + .2 * fract(r.z * 17.3);
    vec2 d = (f - c) / rad; d.y *= .82 + .1 * r.x; float l = length(d);
    if (l < 1. && l < 1. - o.w * .999) { o = vec4(d, smoothstep(1., .9, l), 1. - l); }
  }
  return o;
}`;
  const canopyVS = /* glsl */ `
out vec3 vP; out vec3 vN; out vec2 vT; out vec3 vTu; out vec3 vTv; out float vZ;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vN = mat3(modelMatrix) * normal; vT = uv;
  vec3 ax = mat3(modelMatrix) * vec3(${AXIS.map((v) => v.toFixed(5)).join(', ')});
  vTu = normalize(cross(ax, vN + 1e-4)); vTv = cross(normalize(vN), vTu);
  vec4 m = viewMatrix * w; vZ = -m.z;
  gl_Position = projectionMatrix * m;
}`;
  const shared = { uBack: { value: null }, uDepth: D.uDepth, uNF: D.uNF, uInvRes: { value: new THREE.Vector2(1, 1) }, uLens: lens.uLens, uNoise: { value: tex.noise } };
  const canopyM = Mt.make('canopy', canopyVS, /* glsl */ `
in vec3 vP; in vec3 vN; in vec2 vT; in vec3 vTu; in vec3 vTv; in float vZ;
uniform sampler2D uBack; uniform sampler2D uDepth; uniform vec2 uNF; uniform vec2 uInvRes; uniform vec2 uLens; uniform sampler2D uNoise;
uniform float uTime;
${DROPS}
void main() {
  vec2 uv = gl_FragCoord.xy * uInvRes;
  float d = texture(uDepth, uv).r; float sz = uNF.x * uNF.y / (uNF.y - d * (uNF.y - uNF.x));
  if (sz < vZ) discard;
  vec3 V = normalize(cameraPosition - vP), N = normalize(vN);
  bool inner = dot(N, V) < 0.; if (inner) N = -N;
  float s = vT.y, ang = vT.x;
  vec2 q = vec2(ang * .41 * (.12 + .88 * s), s * .62);
  float px = fwidth(q.y) + fwidth(q.x);
  // 초점이 안 맞으면 방울도 흐려진다
  float coc = abs((1. / uLens.x - 1. / vZ) * uLens.y);
  float nearK = smoothstep(9., 3.5, coc);
  Vol v = volAt(vP);
  float nv = abs(dot(N, V));
  // 구겨진 비닐의 잔물결
  vec2 wr = (texture(uNoise, q * vec2(1.3, .5) + .2).rg - .5) * .5 + (texture(uNoise, q * vec2(4.3, 2.) + .7).rg - .5) * .22;
  vec3 Nw = normalize(N + vTu * wr.x + vTv * wr.y);
  float fr = .035 + .6 * pow(1. - max(dot(Nw, V), 0.), 4.);
  vec3 R = reflect(-V, Nw);
  float lum = dot(v.L0, vec3(.33));
  vec3 env = envAt(vP, R, 1.6) * (lum / (lum + .5)) * (.25 + .75 * power(vP.z));
  vec3 col = env * fr * 1.25;
  // 비닐이 머금은 뿌연 빛
  float haze = mix(.05, .16, pow(1. - nv, 2.));
  col += (volIrr(v, N) * .25 + volIrr(v, -V) * .8) * haze * .32;
  vec3 sl = uSpPos - vP; float d2 = dot(sl, sl); sl *= inversesqrt(d2);
  float sc = spotCone(sl) * spotShadow(vP, .0002);
  col += uSpCol * sc / d2 * (.035 + .6 * pow(max(dot(-V, -reflect(-sl, Nw)), 0.), 40.));
  float al = haze * 1.1 + fr * .5;
  // 밑단 테두리
  float hem = smoothstep(.984, .988, s);
  col += (volIrr(v, N) * .5 + volIrr(v, -V)) * .07 * hem; al = mix(al, .32, hem);
  float seam = smoothstep(.02, .0, abs(fract(ang + .5) - .5)) * .35; al += seam * .3;
  // 물방울: 뒤쪽 풍경을 뒤집어 담은 작은 렌즈
  vec4 dr = drops(q, px);
  if (dr.z > .01) {
    vec2 n = dr.xy;
    vec3 wn = vTu * n.x + vTv * n.y;
    vec2 sn = (viewMatrix * vec4(wn, 0.)).xy;
    vec3 lens_ = texture(uBack, clamp(uv - sn * vec2(.055, .09), .003, .997)).rgb;
    lens_ = mix(lens_, texture(uBack, uv).rgb, .15);
    float l = 1. - dr.w;
    vec3 Nd = normalize(N * sqrt(max(0., 1. - l * l * .8)) + wn * .9);
    vec3 er = envAt(vP, reflect(-V, Nd), 1.) * (lum / (lum + .5)) * (.25 + .75 * power(vP.z));
    vec3 dc = lens_ * (1.12 - .75 * smoothstep(.55, 1., l)) + er * (.04 + .5 * pow(1. - max(dot(Nd, V), 0.), 3.));
    dc += uSpCol * sc / d2 * .25 * smoothstep(.5, .0, length(n - vec2(.3, -.3)));
    float k = dr.z * nearK;
    col = mix(col + v.L0 * .004 * dr.z * (1. - nearK), dc, k); al = mix(al, 1., k);
  }
  // 떨어지는 빗방울이 튀는 자국
  vec2 hp = q * 24.; vec2 hi = floor(hp); float ht = uTime * 3. + hash12(hi) * 9.; vec2 hc = hash22(hi + mod(floor(ht), 60.) * 3.7) * .7 + .15;
  float ha = fract(ht), hl = length(fract(hp) - hc);
  float hit = smoothstep(.07, .0, abs(hl - ha * .42)) * (1. - ha) * (1. - ha) * step(hash12(hi + mod(floor(ht), 60.)), .35);
  col += (v.L0 * .035 + uSpCol * sc / d2 * .5) * hit * smoothstep(.006, .002, px);
  float fog = exp(-vZ * uFog);
  oCol = vec4(col * fog, clamp(al, 0., 1.));
}`, shared, {
    side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  });
  // 물에 비친 우산은 단순하게
  const mirrorM = Mt.make('canopyMirror', canopyVS, /* glsl */ `
in vec3 vP; in vec3 vN; in vec2 vT; in vec3 vTu; in vec3 vTv; in float vZ;
void main() {
  vec3 V = normalize(cameraPosition - vP), N = normalize(vN);
  Vol v = volAt(vP);
  float e = pow(1. - abs(dot(N, V)), 2.);
  vec3 c = (volIrr(v, N) * .3 + volIrr(v, -V)) * (.02 + .08 * e + .1 * smoothstep(.96, .98, vT.y));
  oCol = vec4(c, .08 + .3 * e);
}`, {}, {
    side: THREE.DoubleSide, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  });
  // 안쪽 면을 먼저, 바깥 면을 나중에
  const canopy = new THREE.Mesh(cg, canopyM), canopyMirror = new THREE.Mesh(cg, mirrorM);
  for (const o of [mesh, shadow, canopy, canopyMirror]) o.frustumCulled = false;
  canopy.matrixAutoUpdate = canopyMirror.matrixAutoUpdate = false;
  canopy.renderOrder = 2.5;
  canopyMirror.renderOrder = 15;

  // ───────────────────────── 자세
  const M4 = () => new THREE.Matrix4();
  const G = Object.fromEntries(['root', 'pelvis', 'chest', 'neck', 'head', 'uaR', 'faR', 'uaL', 'faL', 'umb', 'bag'].map((k) => [k, M4()]));
  const t1 = M4(), t2 = M4(), rot = M4(), eu = new THREE.Euler(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), hp = new THREE.Vector3();
  const about = (out, parent, j, rx, ry, rz, dx = 0, dy = 0, dz = 0) => {
    rot.makeRotationFromEuler(eu.set(rx, ry, rz, 'YXZ'));
    t1.makeTranslation(j[0] + dx, j[1] + dy, j[2] + dz);
    t2.makeTranslation(-j[0], -j[1], -j[2]);
    return out.copy(parent).multiply(t1).multiply(rot).multiply(t2);
  };
  const S = 1.26, FRONT = 0.36, STANCE = 0.6; // 한 바퀴(두 걸음) 거리, 발을 내딛는 거리, 디딘 구간
  const X0 = new THREE.Vector3(), Y0 = new THREE.Vector3(), Z0 = new THREE.Vector3();
  const basis = (out, from, to, right, at) => {
    // from→to 를 -y 로, 경첩축을 x 로 하는 좌표계
    Y0.subVectors(from, to).normalize();
    X0.copy(right).addScaledVector(Y0, -right.dot(Y0)).normalize();
    Z0.crossVectors(X0, Y0);
    return out.makeBasis(X0, Y0, Z0).setPosition(at);
  };
  const bindInv = {};
  const rt = new THREE.Vector3(1, 0, 0);
  for (const s of ['L', 'R']) {
    const h = new THREE.Vector3(...J['hip' + s]), k = new THREE.Vector3(...J['kn' + s]), n = new THREE.Vector3(...J['an' + s]);
    bindInv['th' + s] = basis(M4(), h, k, rt, h).invert();
    bindInv['sn' + s] = basis(M4(), k, n, rt, k).invert();
  }
  const L1 = v3.len(v3.sub(J.hipL, J.knL)), L2 = v3.len(v3.sub(J.knL, J.anL));
  const right = new THREE.Vector3(), fwd = new THREE.Vector3(), foot = new THREE.Vector3(), knee = new THREE.Vector3();

  function pose(p) {
    // p: { s 걸은 거리, v 걷는 정도 0..1, x, z, yaw, look 올려다봄 0..1, t }
    const ph = p.s / S + p.phase, w = Math.PI * 2 * ph, k = p.v;
    const br = Math.sin((p.t / 20) * Math.PI * 2 * 5);
    G.root.makeRotationY(p.yaw).setPosition(p.x, 0, p.z);
    about(G.pelvis, G.root, J.pelvis, 0, -0.1 * Math.cos(w) * k, -0.03 * Math.sin(w) * k, -0.016 * Math.sin(w) * k, -0.012 - 0.022 * k * (0.5 + 0.5 * Math.cos(2 * w + 0.5)), 0);
    about(G.chest, G.pelvis, J.waist, -0.05 * k - 0.03 + 0.1 * p.look + 0.006 * br, 0.17 * Math.cos(w) * k, 0.04 * Math.sin(w) * k);
    about(G.neck, G.chest, J.neck, -0.06 + 0.02 * k + 0.24 * p.look, -0.05 * Math.cos(w) * k + p.turn * 0.4, 0);
    about(G.head, G.neck, J.head, -0.08 + 0.05 * Math.sin(2 * w) * 0.15 * k + 0.4 * p.look, -0.02 * Math.cos(w) * k + p.turn * 0.6, 0.02 + 0.03 * p.look);
    about(G.uaR, G.chest, J.shR, 0.02 * Math.cos(w) * k - 0.16 * p.look, 0, 0.02 - 0.05 * p.look);
    about(G.faR, G.uaR, J.elR, 0.015 * Math.sin(2 * w) * k + 0.1 * p.look, 0, 0);
    about(G.umb, G.faR, J.haR, p.tilt[0] + 0.02 * Math.sin(2 * w + 0.8) * k + 0.008 * br - 0.05 * p.look, 0, p.tilt[1] + 0.015 * Math.sin(w + 0.4) * k);
    about(G.uaL, G.chest, J.shL, -0.11 * Math.cos(w) * k, 0, 0);
    about(G.faL, G.uaL, J.elL, 0.05 + 0.05 * Math.sin(w) * k, 0, 0.02);
    // 가방은 늘 아래로 처진다
    a.set(...J.haL).applyMatrix4(G.faL);
    rot.makeRotationFromEuler(eu.set(-0.09 * Math.cos(w - 0.5) * k, p.yaw + 0.03 * Math.sin(w) * k, 0.03 + 0.015 * Math.sin(2 * w) * k, 'YXZ'));
    G.bag.copy(rot).setPosition(a).multiply(t2.makeTranslation(-J.haL[0], -J.haL[1], -J.haL[2]));

    right.set(1, 0, 0).applyAxisAngle(Y_, p.yaw); fwd.set(0, 0, -1).applyAxisAngle(Y_, p.yaw);
    for (const s of ['L', 'R']) {
      const q = ph + (s === 'L' ? 0 : 0.5), f = Math.floor(q), u = q - f;
      let rel, lift = 0, pitch;
      if (u < STANCE) {
        rel = FRONT - u * S;
        const h = u / STANCE;
        // 뒤꿈치로 닿고 앞꿈치로 민다
        pitch = 0.3 * sstep(0.16, 0, h) - 0.62 * sstep(0.62, 1, h);
      } else {
        const h = (u - STANCE) / (1 - STANCE), e = h * h * (3 - 2 * h);
        rel = lerp(FRONT - STANCE * S, FRONT, e);
        lift = Math.sin(h * Math.PI) * 0.055;
        pitch = lerp(-0.62, 0.3, sstep(0, 0.9, h));
      }
      pitch *= k; lift *= k;
      // 발끝/뒤꿈치를 축으로 돌릴 때 발목이 들린다
      const up = pitch < 0 ? -Math.sin(pitch) * 0.13 : Math.sin(pitch) * 0.05;
      const an = J['an' + s], hi = J['hip' + s];
      foot.set(p.x, 0, p.z).addScaledVector(right, an[0]).addScaledVector(fwd, rel * k + (1 - k) * (s === 'L' ? 0.015 : -0.02) - an[2] - (pitch < 0 ? pitch * 0.03 : 0));
      foot.y = an[1] + lift + up;
      hp.set(...hi).applyMatrix4(G.pelvis);
      a.subVectors(foot, hp);
      const d = Math.min(a.length(), (L1 + L2) * 0.9985);
      a.normalize();
      foot.copy(hp).addScaledVector(a, d);
      const cs = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d);
      b.copy(fwd).addScaledVector(a, -fwd.dot(a)).normalize();
      knee.copy(hp).addScaledVector(a, L1 * cs).addScaledVector(b, L1 * Math.sqrt(Math.max(0, 1 - cs * cs)));
      basis(t1, hp, knee, right, hp); bones[s === 'L' ? BONE.THL : BONE.THR].multiplyMatrices(t1, bindInv['th' + s]);
      basis(t1, knee, foot, right, knee); bones[s === 'L' ? BONE.SNL : BONE.SNR].multiplyMatrices(t1, bindInv['sn' + s]);
      rot.makeRotationFromEuler(eu.set(pitch, p.yaw + (s === 'L' ? 0.09 : -0.09), 0, 'YXZ'));
      const ft = bones[s === 'L' ? BONE.FTL : BONE.FTR].copy(rot).setPosition(foot).multiply(t2.makeTranslation(-an[0], -an[1], -an[2]));
      a.set(an[0], 0, an[2] - 0.06).applyMatrix4(ft);
      const o = s === 'L' ? 0 : 1;
      soles[o].set(a.x, a.z, Math.max(0, a.y));
      body[o * 2].set(a.x, a.y + 0.04, a.z, 0.055);
      body[o * 2 + 1].set(knee.x, knee.y, knee.z, 0.075);
    }
    bones[BONE.PELVIS].copy(G.pelvis); bones[BONE.CHEST].copy(G.chest); bones[BONE.NECK].copy(G.neck); bones[BONE.HEAD].copy(G.head);
    bones[BONE.UAR].copy(G.uaR); bones[BONE.FAR].copy(G.faR); bones[BONE.UAL].copy(G.uaL); bones[BONE.FAL].copy(G.faL);
    bones[BONE.UMB].copy(G.umb); bones[BONE.BAG].copy(G.bag);
    canopy.matrix.copy(G.umb); canopyMirror.matrix.copy(G.umb);
    canopy.matrixWorldNeedsUpdate = canopyMirror.matrixWorldNeedsUpdate = true;
    tips.forEach((q, i) => q.copy(tipL[i]).applyMatrix4(G.umb));
    // 물에 비칠 때 쓰는 윤곽
    const mark = (i, g, x, y, z, r) => { a.set(x, y, z).applyMatrix4(g); body[i].set(a.x, a.y, a.z, r); };
    mark(4, G.pelvis, 0, 0.66, 0.012, 0.25); mark(5, G.chest, 0, 1.28, 0.01, 0.19); mark(6, G.head, 0, 1.6, 0.01, 0.1); mark(7, G.bag, J.haL[0], 0.45, J.haL[2], 0.085);
    // 비를 가리는 범위: 우산 한가운데
    c.set(J.haR[0] + AXIS[0] * (UMB.top - 0.1), J.haR[1] + AXIS[1] * (UMB.top - 0.1), J.haR[2] + AXIS[2] * (UMB.top - 0.1)).applyMatrix4(G.umb);
    return c;
  }
  const Y_ = new THREE.Vector3(0, 1, 0);
  const tips = Array.from({ length: 8 }, () => new THREE.Vector3()), soles = [new THREE.Vector3(), new THREE.Vector3()];
  const body = Array.from({ length: 8 }, () => new THREE.Vector4());
  const [tr, ty] = rib(1);
  const tipL = tips.map((_, i) => { const q = (i / 8) * Math.PI * 2, l = [Math.cos(q) * (tr + 0.008), ty - 0.012, Math.sin(q) * (tr + 0.008)]; return new THREE.Vector3(...[0, 1, 2].map((k) => umbXf[k] * l[0] + umbXf[3 + k] * l[1] + umbXf[6 + k] * l[2] + umbXf[9 + k])); });
  // 발이 땅에 닿는 순간의 이동 거리 목록 (물결을 일으킬 때 쓴다)
  const strikes = (sEnd, phase) => {
    const o = [];
    for (let n = -2; n < 60; n++) for (const [s, off] of [['L', 0], ['R', 0.5]]) {
      const d = (n - phase - off) * S;
      if (d > -0.2 && d < sEnd) o.push({ s: d, at: d + FRONT, x: s === 'L' ? J.anL[0] : J.anR[0] });
    }
    return o.sort((p, q) => p.s - q.s);
  };
  const sculpt = (q) => { mesh.geometry = shadow.geometry = sculpture(q); };
  return { mesh, shadow, canopy, canopyMirror, sculpt, pose, strikes, shared, tips, soles, body, stride: S };
}
