import * as THREE from 'three';
import { Loft } from './cloth.js';
import { curve1, TAU, smooth, lerp } from '../util.js';

// 얼굴의 높이별 단면. f: 앞 깊이, b: 뒤 깊이, w: 반폭 (m, 원점은 눈높이의 머리 중심)
const shapeOf = (soft) => ({
  // 턱선이 귀 쪽으로 올라가도록 아래턱 높이에서는 뒤 끝(b)이 앞으로 나와 있다
  f: curve1([[-0.120, 0.046], [-0.110, 0.0625], [-0.092, 0.0715], [-0.062, 0.0752], [-0.025, 0.0775], [0.010, 0.0790], [0.045, 0.0810], [0.075, 0.0740], [0.100, 0.0560], [0.116, 0.0330], [0.124, 0.006]]),
  b: curve1([[-0.120, -0.040], [-0.110, -0.028], [-0.094, -0.004], [-0.074, 0.030], [-0.050, 0.060], [-0.020, 0.084], [0.020, 0.096], [0.060, 0.096], [0.090, 0.078], [0.112, 0.046], [0.124, 0.006]]),
  w: curve1([[-0.120, 0.010], [-0.110, 0.0255 - 0.0035 * soft], [-0.092, 0.0420 - 0.0055 * soft], [-0.062, 0.0560 - 0.0035 * soft], [-0.030, 0.0655 - 0.001 * soft], [0.000, 0.0705], [0.030, 0.0722], [0.060, 0.0708], [0.085, 0.0610], [0.108, 0.0390], [0.124, 0.006]]),
  soft,
});
const G = (x, c, s) => Math.exp(-(((x - c) / s) ** 2));
function skin(S, y, a, off = 0) {
  const ca = Math.cos(a), sa = Math.sin(a), e = 0.92;
  const cx = Math.sign(ca) * Math.pow(Math.abs(ca), e), cz = Math.sign(sa) * Math.pow(Math.abs(sa), e);
  const z = cz * (S.w(y) + off);
  const f = S.f(y), b = S.b(y);
  let x = (f - b) * 0.5 + cx * ((f + b) * 0.5 + off);
  if (ca > 0 && !off) {
    const k = 1 - 0.28 * S.soft;
    x += (0.0185 * k * G(y, -0.024, 0.0125) + 0.0120 * k * G(y, -0.006, 0.020)) * G(z, 0, 0.0105 - 0.001 * S.soft);      // 코
    x += 0.0050 * G(y, -0.0515, 0.0052) * G(z, 0, 0.014) + 0.0052 * G(y, -0.0620, 0.0055) * G(z, 0, 0.012);               // 입술
    x -= 0.0052 * G(y, 0.008, 0.016) * (G(z, 0.030, 0.016) + G(z, -0.030, 0.016));                                        // 눈두덩
    x += 0.0050 * G(y, -0.094, 0.014) * G(z, 0, 0.020);                                                                   // 턱
  }
  return [x, y, z];
}

// 붓으로 그리는 이목구비. 정면에서 투영한다
const BOX = [-0.09, -0.125, 0.18, 0.18], RES = 512;
function paintFace(kind, closed = false) {
  const c = document.createElement('canvas'); c.width = c.height = RES;
  const g = c.getContext('2d');
  const X = (z) => (z - BOX[0]) / BOX[2] * RES, Y = (y) => RES - (y - BOX[1]) / BOX[3] * RES, M = RES / BOX[2];
  const stroke = (pts, w, color, alpha = 1) => { // 굵기가 변하는 붓질: pts는 [z, y, 굵기 비율]
    g.fillStyle = color; g.globalAlpha = alpha;
    const n = 46;
    for (let i = 0; i <= n; i++) {
      const u = i / n * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(u)), f = u - k;
      const p0 = pts[Math.max(0, k - 1)], p1 = pts[k], p2 = pts[k + 1], p3 = pts[Math.min(pts.length - 1, k + 2)];
      const q = (j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * f + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * f * f + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * f * f * f);
      g.beginPath(); g.arc(X(q(0)), Y(q(1)), Math.max(0.35, w * M * 0.5 * q(2)), 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
  };
  const blot = (z, y, r, color, a) => {
    const t = g.createRadialGradient(X(z), Y(y), 0, X(z), Y(y), r * M);
    t.addColorStop(0, color.replace('A', a)); t.addColorStop(0.55, color.replace('A', a * 0.55)); t.addColorStop(1, color.replace('A', 0));
    g.fillStyle = t; g.fillRect(X(z) - r * M, Y(y) - r * M, 2 * r * M, 2 * r * M);
  };
  const her = kind === 'her', ink = '#14141c';
  for (const s of [-1, 1]) {
    blot(s * 0.040, -0.030, 0.027, her ? 'rgba(226,120,112,A)' : 'rgba(196,104,72,A)', her ? 0.50 : 0.30);
    blot(s * 0.032, 0.010, 0.022, 'rgba(170,92,80,A)', her ? 0.20 : 0.16);
    // 눈썹: 그리움으로 안쪽이 살짝 들린다
    if (her) stroke([[s * 0.0155, 0.0315, 0.25], [s * 0.026, 0.0365, 1], [s * 0.038, 0.0355, 0.9], [s * 0.050, 0.0275, 0.15]], 0.0036, ink, 0.85);
    else stroke([[s * 0.0135, 0.0325, 0.7], [s * 0.024, 0.0365, 1.1], [s * 0.039, 0.0355, 0.9], [s * 0.052, 0.0265, 0.2]], 0.0060, ink, 0.92);
    const ey = 0.0060, H = her ? 1.06 : 0.92, e = s * 0.0345; // 눈은 조금 바깥에 두어 옆얼굴에서도 읽히게 한다
    if (!closed) {
      g.fillStyle = 'rgba(250,246,238,.95)'; g.beginPath(); g.ellipse(X(e), Y(ey - 0.0006), 0.0128 * M, 0.0060 * M * H, 0, 0, TAU); g.fill();
      g.fillStyle = ink; g.beginPath(); g.ellipse(X(e - s * 0.0006), Y(ey + 0.0002), 0.0064 * M, 0.0071 * M * H, 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(X(e + 0.0018), Y(ey + 0.0030), 0.0014 * M, 0, TAU); g.fill();
      stroke([[e - s * 0.0150, ey - 0.0026, 0.5], [e - s * 0.0085, ey + 0.0046, 1.0], [e + s * 0.0010, ey + 0.0072, 1.3], [e + s * 0.0110, ey + 0.0040, 1.35], [e + s * 0.0190, ey + (her ? 0.0044 : 0.0004), 0.3]], 0.0040, ink);
      stroke([[e - s * 0.0080, ey - 0.0060, 0.2], [e + s * 0.0010, ey - 0.0076, 0.8], [e + s * 0.0110, ey - 0.0044, 0.2]], 0.0018, ink, 0.55);
      stroke([[e - s * 0.0120, ey + 0.0098, 0.2], [e, ey + 0.0132, 0.8], [e + s * 0.0130, ey + 0.0088, 0.2]], 0.0015, ink, 0.45);
    } else {
      stroke([[e - s * 0.0145, ey + 0.0006, 0.4], [e - s * 0.0070, ey - 0.0044, 1.0], [e + s * 0.0010, ey - 0.0060, 1.25], [e + s * 0.0110, ey - 0.0036, 1.05], [e + s * 0.0190, ey + 0.0016, 0.25]], 0.0042, ink);
      stroke([[e - s * 0.0120, ey + 0.0076, 0.2], [e, ey + 0.0098, 0.7], [e + s * 0.0130, ey + 0.0062, 0.2]], 0.0015, ink, 0.4);
    }
    stroke([[s * 0.0086, -0.0290, 0.3], [s * 0.0080, -0.0322, 1], [s * 0.0046, -0.0330, 0.4]], 0.0016, '#8a5346', 0.55);
  }
  const lip = her ? '#b23a3c' : '#a8594a', w = her ? 0.0120 : 0.0155;
  g.fillStyle = lip; g.globalAlpha = her ? 0.95 : 0.7;
  g.beginPath(); g.moveTo(X(-w), Y(-0.0560));
  g.quadraticCurveTo(X(-w * 0.45), Y(-0.0485), X(0), Y(-0.0520)); g.quadraticCurveTo(X(w * 0.45), Y(-0.0485), X(w), Y(-0.0560));
  g.quadraticCurveTo(X(0), Y(her ? -0.0700 : -0.0670), X(-w), Y(-0.0560)); g.fill(); g.globalAlpha = 1;
  stroke([[-w * 1.12, -0.0552, 0.3], [-w * 0.4, -0.0566, 1], [0, -0.0558, 0.8], [w * 0.4, -0.0566, 1], [w * 1.12, -0.0552, 0.3]], 0.0015, '#4a1c20', 0.9);
  if (her) { g.fillStyle = '#b8383a'; g.beginPath(); g.ellipse(X(0), Y(0.0475), 0.0034 * M, 0.0050 * M, 0, 0, TAU); g.fill(); } // 곤지
  const t = new THREE.CanvasTexture(c);
  t.premultiplyAlpha = true; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.colorSpace = THREE.NoColorSpace;
  return t;
}

export class Head extends THREE.Group {
  constructor(W, kind) {
    super();
    const her = kind === 'her', S = shapeOf(her ? 1 : 0);
    this.open = paintFace(kind); this.shut = paintFace(kind, true);
    const tone = her ? [0.965, 0.865, 0.790] : [0.905, 0.745, 0.610];
    this.skinMat = W.ink({ color: tone, face: this.open, faceBox: BOX, crease: 0, rim: 0.8, soft: 0.72 });
    const head = new Loft(44, 56, this.skinMat);
    head.shape((v, u, o) => { const y = -0.120 + 0.244 * (0.5 - 0.5 * Math.cos(v * Math.PI)); const p = skin(S, y, u * TAU); o[0] = p[0]; o[1] = p[1]; o[2] = p[2]; });
    this.add(head);
    const hairMat = W.ink({ color: [0.070, 0.074, 0.105], to: [0.115, 0.125, 0.170], grad: [0.1, 0.9, 0.3, 0], crease: 0.2, sheen: 0.10, fold: [34, 0.9, 0.0, 1.0], pale: true });
    this.hairMat = hairMat;

    // 머리카락: 이마선에서 정수리까지
    const line = her
      ? curve1([[0, 0.074], [0.35, 0.068], [0.85, 0.050], [1.20, 0.026], [1.45, -0.012], [1.75, -0.050], [2.2, -0.078], [Math.PI, -0.088]])
      : curve1([[0, 0.066], [0.45, 0.061], [0.90, 0.044], [1.15, 0.016], [1.34, -0.020], [1.48, -0.012], [1.66, 0.002], [1.95, -0.014], [2.4, -0.038], [Math.PI, -0.052]]);
    const vol = her ? curve1([[0, 0.006], [0.8, 0.013], [1.5, 0.018], [2.4, 0.016], [Math.PI, 0.016]]) : curve1([[0, 0.006], [1.4, 0.007], [Math.PI, 0.010]]);
    const hair = new Loft(20, 48, hairMat);
    hair.shape((v, u, o) => {
      const a = u * TAU, A = Math.abs(a > Math.PI ? a - TAU : a), y0 = line(A), y = lerp(y0, 0.1245, Math.sin(v * Math.PI / 2));
      const part = her ? 0.006 * G(Math.sin(a), 0, 0.10) * (Math.cos(a) > 0 ? 1 : 0) * smooth(0, 0.3, v) * (1 - v) : 0; // 가르마
      const p = skin(S, y, a, vol(A) * smooth(-0.02, 0.22, v) * (1 - 0.35 * v) + 0.0025 - part);
      o[0] = p[0]; o[1] = p[1] + 0.004 * v + 0.006 * smooth(0.8, 1, v); o[2] = p[2];
    });
    this.add(hair);

    const ball = (mat, x, y, z, rx, ry, rz, rows = 9, cols = 12) => {
      const m = new Loft(rows, cols, mat);
      m.shape((v, u, o) => { const a = v * Math.PI, b = u * TAU; o[0] = Math.sin(a) * Math.cos(b) * rx; o[1] = -Math.cos(a) * ry; o[2] = Math.sin(a) * Math.sin(b) * rz; });
      m.position.set(x, y, z); this.add(m); return m;
    };
    this.ball = ball;
    if (!her) {
      const earMat = W.ink({ color: tone, crease: 0, soft: 0.6 });
      for (const s of [-1, 1]) ball(earMat, -0.006, -0.010, s * 0.0735, 0.013, 0.022, 0.0075).rotation.z = 0.15;
      // 상투와 청색 머리띠
      const knot = new Loft(12, 16, hairMat), r = curve1([[0, 0.030], [0.16, 0.0185], [0.34, 0.0165], [0.62, 0.0250], [0.85, 0.0215], [1, 0.002]]);
      knot.shape((v, u, o) => { const a = u * TAU, q = r(v); o[0] = Math.cos(a) * q - 0.012 - v * 0.010; o[1] = 0.120 + v * 0.066; o[2] = Math.sin(a) * q; });
      this.add(knot);
      const band = new Loft(5, 44, W.ink({ color: [0.20, 0.36, 0.58], crease: 0.2 }));
      band.shape((v, u, o) => {
        const a = u * TAU, back = 0.5 - 0.5 * Math.cos(a), y = lerp(0.050, -0.008, back) + (v - 0.5) * 0.024;
        const p = skin(S, y, a, 0.0115 + 0.003 * Math.sin(v * Math.PI)); o[0] = p[0]; o[1] = p[1]; o[2] = p[2];
      });
      this.add(band);
      const tie = new Loft(6, 12, W.ink({ color: [0.92, 0.88, 0.78] }));
      tie.shape((v, u, o) => { const a = u * TAU, q = 0.0205 + 0.002 * Math.sin(v * Math.PI); o[0] = Math.cos(a) * q - 0.0145; o[1] = 0.131 + v * 0.011; o[2] = Math.sin(a) * q; });
      this.add(tie);
    } else {
      const gold = W.ink({ color: [0.90, 0.70, 0.30], to: [0.98, 0.84, 0.50], crease: 0.2 }), red = W.ink({ color: [0.72, 0.20, 0.20], crease: 0.2 });
      // 하늘로 솟은 두 고리 머리
      for (const s of [-1, 1]) {
        const ring = new Loft(34, 10, hairMat);
        ring.shape((v, u, o) => {
          const p = v * TAU, a = u * TAU, R = 0.0135 + 0.0035 * Math.sin(p * 0.5) ** 2;
          const cy = -Math.cos(p), cz = Math.sin(p), px = -0.020 - 0.012 * (1 + cy), py = 0.166 + cy * 0.053;
          const qx = Math.sin(a) * R, qz = cz * 0.030 + cz * Math.cos(a) * R, tw = s * 0.72, ct = Math.cos(tw), st = Math.sin(tw);
          o[0] = px + qx * ct + qz * st; o[1] = py + cy * Math.cos(a) * R; o[2] = s * (0.034 + 0.016 * (1 + cy)) - qx * st + qz * ct;
        });
        this.add(ring);
        ball(gold, -0.018, 0.121, s * 0.030, 0.019, 0.009, 0.019);
      }
      ball(hairMat, -0.060, 0.090, 0, 0.040, 0.036, 0.046);
      ball(gold, 0.030, 0.126, 0, 0.007, 0.010, 0.016); ball(red, 0.036, 0.127, 0, 0.005, 0.005, 0.005);
      // 비녀
      const pin = new Loft(5, 8, gold); pin.shape((v, u, o) => { const a = u * TAU, r = 0.0036; o[0] = -0.062 + Math.cos(a) * r; o[1] = 0.108 + Math.sin(a) * r; o[2] = (v - 0.5) * 0.17; });
      this.add(pin);
      for (const s of [-1, 1]) { ball(gold, -0.062, 0.108, s * 0.088, 0.008, 0.008, 0.008); ball(red, -0.062, 0.094, s * 0.088, 0.0042, 0.0070, 0.0042); }
    }
  }
  blink(on) { this.skinMat.uniforms.tFace.value = on ? this.shut : this.open; }
}
