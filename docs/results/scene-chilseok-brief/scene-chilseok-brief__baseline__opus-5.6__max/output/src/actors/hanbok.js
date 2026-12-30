// 한복 인물을 짓는 공통 도구: 저고리 본, 깃·동정, 소매(배래), 고름, 머리와 얼굴, 손
import {
  Group, Mesh, Vector3, Matrix4, SphereGeometry, CylinderGeometry, TorusGeometry, SRGBColorSpace,
} from 'three';
import { paint, ink, DoubleSide } from '../core/paint.js';
import { Sheet, Bin } from '../core/geo.js';
import { meshSDF, ellipsoid, sphere, capsule, smin, smax } from '../core/sdf.js';
import { makeCanvas, canvasTexture } from '../core/textures.js';
import { lin, mix3, mul3, PIG } from '../core/palette.js';
import { TAU, clamp, lerp, smooth } from '../core/util.js';

export const INK = '#0b0d22';
export const V3 = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);

/** 표(행마다 숫자 배열)를 캣멀롬으로 잇는다 */
export function profile(table) {
  const n = table.length - 1, m = table[0].length, out = new Array(m);
  return (v) => {
    const x = clamp(v) * n, i = Math.min(n - 1, Math.floor(x)), t = x - i, t2 = t * t, t3 = t2 * t;
    const a = table[Math.max(0, i - 1)], b = table[i], c = table[i + 1], d = table[Math.min(n, i + 2)];
    for (let k = 0; k < m; k++)
      out[k] = 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
    return out;
  };
}

/** 메시 하나 + 먹선 껍질 */
export function drawn(geo, mat, line = {}) {
  const g = new Group();
  const m = new Mesh(geo, mat);
  m.frustumCulled = false;
  g.add(m);
  if (line) {
    const o = new Mesh(geo, ink({ color: line.color ?? INK, width: line.width ?? 0.0065, minPx: line.minPx ?? 0.6, maxPx: line.maxPx ?? 3.4 }));
    o.frustumCulled = false;
    g.add(o);
  }
  return g;
}

/* ── 금박 무늬 ── */
let goldTex = null;
export function goldPattern() {
  if (goldTex) return goldTex;
  const [c, x] = makeCanvas(1024, 256);
  x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 256);
  x.strokeStyle = '#fff'; x.fillStyle = '#fff'; x.lineCap = 'round'; x.lineJoin = 'round';
  x.fillRect(0, 10, 1024, 7); x.fillRect(0, 24, 1024, 2.5); x.fillRect(0, 239, 1024, 7); x.fillRect(0, 229, 1024, 2.5);
  const flower = (cx, cy, r) => {
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      x.beginPath(); x.ellipse(cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62, r * 0.36, r * 0.21, a, 0, TAU); x.fill();
    }
    x.fillStyle = '#000'; x.beginPath(); x.arc(cx, cy, r * 0.27, 0, TAU); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, cy, r * 0.17, 0, TAU); x.fill();
  };
  const leaf = (cx, cy, a, l) => {
    x.save(); x.translate(cx, cy); x.rotate(a);
    x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * 0.5, -l * 0.42, l, 0); x.quadraticCurveTo(l * 0.5, l * 0.42, 0, 0); x.fill();
    x.restore();
  };
  for (let i = 0; i < 4; i++) {
    const cx = 128 + i * 256, up = i % 2 ? 1 : -1;
    x.lineWidth = 6;
    x.beginPath();
    for (let k = 0; k <= 40; k++) {
      const u = k / 40, X = cx - 128 + u * 256, Y = 128 + up * 44 * Math.sin(u * TAU);
      k ? x.lineTo(X, Y) : x.moveTo(X, Y);
    }
    x.stroke();
    flower(cx, 128, 56);
    for (const s of [-1, 1]) {
      const bx = cx + s * 92, by = 128 + s * up * 40;
      leaf(bx, by, s * up * 1.0 + (s < 0 ? Math.PI : 0), 40);
      leaf(bx, by, -s * up * 1.3 + (s < 0 ? Math.PI : 0), 36);
      x.lineWidth = 5; x.beginPath(); x.arc(cx + s * 104, 128 - s * up * 44, 17, 0.4, 5.2); x.stroke();
    }
  }
  goldTex = canvasTexture(c, { repeat: true, aniso: 8 });
  return goldTex;
}

export const GOLD_GLSL = /* glsl */ `
  uniform sampler2D uGold;
  vec3 gilt(vec3 alb, float m, vec3 N, vec3 V, inout vec3 emi){
    float g = pow(clamp(dot(reflect(-V,N), uKeyDir)*0.5+0.5,0.0,1.0), 5.0);
    emi += vec3(0.95,0.62,0.22)*m*(0.10+0.75*g);
    return mix(alb, vec3(0.86,0.58,0.22), m);
  }`;

/** 깃 안쪽으로 보이는 목: 깃의 가운데 선보다 위는 모두 살빛이다 */
export const NECK_GLSL = /* glsl */ `
  float neck(vec2 uv){
    float a = abs(fract(uv.x + 0.5) - 0.5)*6.2831853;
    float c = a < 0.36 ? mix(0.475, 0.330, a/0.36) : a < 0.80 ? mix(0.330, 0.172, (a - 0.36)/0.44) : a < 1.45 ? mix(0.172, 0.085, (a - 0.80)/0.65) : mix(0.085, 0.055, clamp((a - 1.45)/0.75, 0.0, 1.0));
    return smoothstep(0.004, -0.004, uv.y - c);
  }`;

/* ── 저고리 몸판 ── */
export function torsoPoint(tab, exp = 2.3) {
  const p = profile(tab);
  return (th, v, off = 0, out = [0, 0, 0]) => {
    const [y, rx, rz, zc] = p(v);
    const c = Math.cos(th), s = Math.sin(th);
    const k = Math.pow(Math.pow(Math.abs(s), exp) + Math.pow(Math.abs(c), exp), -1 / exp);
    out[0] = s * k * (rx + off); out[1] = y; out[2] = zc + c * k * (rz + off);
    return out;
  };
}

/** 몸판 위를 따라가는 띠 (깃, 동정, 끈) — path: [[theta, v], ...] */
export function strapOn(surf, path, width, off, thick = 0.006, n = 40, widthAt = null, shift = 0) {
  const pr = profile(path);
  const s = new Sheet(5, n, {});
  const a = [0, 0, 0], b = [0, 0, 0], q = [0, 0, 0];
  const A = V3(), B = V3(), Q = V3(), T = V3(), N = V3(), W = V3();
  s.update((u, v, o) => {
    const e = 0.004;
    let [th, vv] = pr(v); surf(th, vv, off, q); Q.set(...q);
    [th, vv] = pr(Math.min(1, v + e)); surf(th, vv, off, a);
    [th, vv] = pr(Math.max(0, v - e)); surf(th, vv, off, b);
    T.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]).normalize();
    [th, vv] = pr(v);
    N.set(Math.sin(th), 0.12, Math.cos(th)).normalize();
    W.crossVectors(N, T).normalize(); N.crossVectors(T, W).normalize();
    const k0 = (u - 0.5) * 2, w = (widthAt ? widthAt(v) : 1) * width;
    const bulge = thick * (1 - k0 * k0 * k0 * k0), k = k0 + shift;
    o[0] = Q.x + W.x * k * w * 0.5 + N.x * bulge; o[1] = Q.y + W.y * k * w * 0.5 + N.y * bulge; o[2] = Q.z + W.z * k * w * 0.5 + N.z * bulge;
  });
  return s.geo;
}

/* ── 팔 ── */
const _d = V3(), _p = V3();
export function solveArm(S, H, l1, l2, pole, E, W) {
  _d.copy(H).sub(S);
  const D = _d.length() || 1e-4, L = Math.min(D, (l1 + l2) * 0.998);
  _d.multiplyScalar(1 / D);
  W.copy(S).addScaledVector(_d, L);
  const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  _p.copy(pole).addScaledVector(_d, -pole.dot(_d)).normalize();
  E.copy(S).addScaledVector(_d, a).addScaledVector(_p, h);
}

/** 배래가 둥근 소매. 어깨-팔꿈치-손목 점을 받아 매 프레임 다시 짠다 */
export class Sleeve {
  constructor({ color, cuff, r0 = 0.072, r1 = 0.046, sag = 0.08, cuffAt = 0.87, line = {}, fold = 1, open = 0.0 }) {
    this.sheet = new Sheet(29, 44, { wrapU: true });
    this.o = { r0, r1, sag, fold, open };
    this.mat = paint({
      color: '#ffffff', side: DoubleSide, rim: 0.55,
      uniforms: { uA: { value: V3(...lin(color)) }, uB: { value: V3(...lin(cuff ?? color)) }, uCut: { value: cuffAt } },
      fragHead: 'uniform vec3 uA, uB; uniform float uCut;',
      frag: /* glsl */ `
        float ce = smoothstep(uCut-0.004,uCut+0.004,vUv.y);
        alb = mix(uA, uB, ce);
        alb *= 1.0 - 0.45*exp(-sq((vUv.y-uCut)/0.006));
        if (!gl_FrontFacing) alb *= 0.30;
        ao = mix(0.62,1.0,smoothstep(0.0,0.16,vUv.y));
        float w = sin(vUv.y*34.0 + sin(vUv.x*6.2831)*2.2); alb *= 1.0 - 0.10*smoothstep(0.55,1.0,w)*smoothstep(0.25,0.55,vUv.y)*(1.0-ce);`,
    });
    this.group = drawn(this.sheet.geo, this.mat, line);
    this.C = V3(); this.T = V3(); this.D = V3(); this.B = V3();
  }
  /** S 어깨, E 팔꿈치, W 손목. 소매는 몸판 속에서 시작해 어깨선을 타고 내려온다 */
  update(S, E, W, down) {
    const { r0, r1, sag, fold, open } = this.o;
    const C = this.C, T = this.T, D = this.D, B = this.B;
    const e = 0.16, mx = (S.x + W.x) / 2, my = (S.y + W.y) / 2, mz = (S.z + W.z) / 2;                         // 팔꿈치 각을 눅여 배래를 둥글린다
    const P = [[S.x * 0.30, S.y + 0.006, S.z], [S.x, S.y, S.z], [lerp(E.x, mx, e), lerp(E.y, my, e), lerp(E.z, mz, e)], [W.x, W.y, W.z]];
    const K = [0, 0.17, 0.60, 1];
    const pt = (t, k) => {                                                    // 비균일 에르미트 곡선
      const i = t < K[1] ? 0 : t < K[2] ? 1 : 2, h = K[i + 1] - K[i], q = (t - K[i]) / h, q2 = q * q, q3 = q2 * q;
      const m = (j) => (j === 0 ? (P[1][k] - P[0][k]) / (K[1] - K[0]) : j === 3 ? (P[3][k] - P[2][k]) / (K[3] - K[2])
        : 0.5 * ((P[j][k] - P[j - 1][k]) / (K[j] - K[j - 1]) + (P[j + 1][k] - P[j][k]) / (K[j + 1] - K[j])));
      return (2 * q3 - 3 * q2 + 1) * P[i][k] + (q3 - 2 * q2 + q) * h * m(i) + (-2 * q3 + 3 * q2) * P[i + 1][k] + (q3 - q2) * h * m(i + 1);
    };
    let last = -1, rr = 0, sg = 0;
    this.sheet.update((u, v, o, i, j) => {
      if (j !== last) {
        last = j;
        const t = Math.min(1, v / 0.955), a = Math.max(0, t - 0.01), b = Math.min(1, t + 0.01);
        C.set(pt(t, 0), pt(t, 1), pt(t, 2));
        T.set(pt(b, 0) - pt(a, 0), pt(b, 1) - pt(a, 1), pt(b, 2) - pt(a, 2)).normalize();
        D.copy(down); D.z -= 0.42; D.x += 0.20 * Math.sign(S.x); D.addScaledVector(T, -D.dot(T)).normalize();
        B.crossVectors(T, D).normalize();
        const end = v > 0.955 ? (v - 0.955) / 0.045 : 0;                    // 끝단은 안으로 말려 들어간다
        rr = lerp(r0, r1, Math.pow(t, 0.9)) * (1 - 0.55 * end);
        sg = (sag * Math.pow(Math.sin(Math.PI * clamp((t - 0.10) * 1.03 + 0.03)), 1.15) + open * t * t) * (1 - 0.55 * end);
        if (end) C.addScaledVector(T, -0.03 * end);
      }
      const a = u * TAU, c = Math.cos(a), s = Math.sin(a);
      const wob = 1 + fold * 0.035 * Math.sin(v * 17 + a * 2) * Math.sin(v * Math.PI);
      const dn = s > 0 ? s * (rr + sg) : s * rr;
      const pinch = 1 - 0.34 * Math.max(0, s) * (sg / (sg + rr));            // 아래로 갈수록 납작해지는 소맷자락
      o[0] = C.x + B.x * c * rr * pinch * wob + D.x * dn * wob;
      o[1] = C.y + B.y * c * rr * pinch * wob + D.y * dn * wob;
      o[2] = C.z + B.z * c * rr * pinch * wob + D.z * dn * wob;
    });
  }
}

/* ── 손 ── */
export function handGeometry() {
  const f = (x, y, z) => {
    let d = ellipsoid(x, y, z, 0, 0, 0.034, 0.025, 0.0125, 0.036);
    d = smin(d, capsule(x, y, z, 0, 0, -0.05, 0, 0, 0.02, 0.0165, 0.017), 0.02);
    const fx = [-0.0185, -0.0065, 0.0058, 0.0170], fl = [0.096, 0.107, 0.104, 0.090];
    for (let i = 0; i < 4; i++) d = smin(d, capsule(x, y, z, fx[i], 0.001, 0.058, fx[i] * 1.06, -0.010, fl[i], 0.0078, 0.0062), 0.0055);
    d = smin(d, capsule(x, y, z, 0.021, -0.002, 0.018, 0.034, -0.010, 0.060, 0.0092, 0.0070), 0.012);
    return d;
  };
  return meshSDF(f, [-0.045, -0.03, -0.07], [0.055, 0.03, 0.122], 0.0052);
}

/* ── 얼굴 ── */
const SKIN_F = '#fbe4d1', SKIN_M = '#efcba8';
const FW = 768, FPX = 512, FX = 0.23, FY = 0.29, FY0 = -0.155;               // 768 자리로 그려 512 화소에 담는다
const toPx = (x, y) => [(x / FX + 0.5) * FW, (1 - (y - FY0) / FY) * FW];

function taper(x, pts, w0, w1, w2, color) {
  // 붓 획: 시작-가운데-끝 굵기가 다른 베지어
  const [p0, p1, p2, p3] = pts.map(([a, b]) => toPx(a, b));
  const n = 40;
  const at = (t) => {
    const q = 1 - t;
    return [q * q * q * p0[0] + 3 * q * q * t * p1[0] + 3 * q * t * t * p2[0] + t * t * t * p3[0], q * q * q * p0[1] + 3 * q * q * t * p1[1] + 3 * q * t * t * p2[1] + t * t * t * p3[1]];
  };
  x.fillStyle = color;
  const L = [], R = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, [a, b] = at(t), [c, d] = at(Math.min(1, t + 0.01)), [e, f] = at(Math.max(0, t - 0.01));
    const dx = c - e, dy = d - f, l = Math.hypot(dx, dy) || 1;
    const w = (t < 0.5 ? lerp(w0, w1, smooth(0, 0.5, t)) : lerp(w1, w2, smooth(0.5, 1, t))) * 0.5 * (FW / 768);
    L.push([a - (dy / l) * w, b + (dx / l) * w]); R.push([a + (dy / l) * w, b - (dx / l) * w]);
  }
  x.beginPath();
  L.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
  R.reverse().forEach((p) => x.lineTo(...p));
  x.closePath(); x.fill();
}

/** e: { open 0..1 눈뜸, smile 0..1, sad 0..1, gx, gy 시선, blush, tear } */
export function paintFace(x, sex, e) {
  const F = sex === 'f';
  x.fillStyle = F ? SKIN_F : SKIN_M;
  x.fillRect(0, 0, FW, FW);
  const inkc = '#17111f', ex = F ? 0.0372 : 0.0385, ey = F ? -0.0085 : -0.0045, ew = F ? 0.0218 : 0.0205;
  // 연지
  for (const s of [-1, 1]) {
    const [cx, cy] = toPx(s * (F ? 0.049 : 0.051), -0.049);
    const r = (F ? 0.030 : 0.027) / FX * FW;
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    const a = (F ? 0.50 : 0.24) * (0.8 + 0.5 * (e.blush ?? 0));
    g.addColorStop(0, `rgba(222,84,84,${a})`); g.addColorStop(0.55, `rgba(226,96,92,${a * 0.5})`); g.addColorStop(1, 'rgba(230,110,100,0)');
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill();
  }
  const open = e.open, smile = e.smile ?? 0, sad = e.sad ?? 0;
  for (const s of [-1, 1]) {
    const X = (v) => s * v;
    // 눈썹: 초승달처럼 가늘게
    const by = ey + (F ? 0.0305 : 0.0275) + smile * 0.003, inner = sad * 0.0055;
    if (F) taper(x, [[X(ex - 0.0190), by - 0.0035 + inner], [X(ex - 0.006), by + 0.0050 + inner * 0.4], [X(ex + 0.010), by + 0.0048], [X(ex + 0.0235), by - 0.0060 - sad * 0.002]], 2.5, 6.4, 1.2, 'rgba(30,22,34,0.88)');
    else taper(x, [[X(ex - 0.0215), by - 0.0020 + inner], [X(ex - 0.006), by + 0.0048 + inner * 0.4], [X(ex + 0.010), by + 0.0058], [X(ex + 0.0255), by - 0.0035 - sad * 0.002]], 5, 12.5, 2.2, 'rgba(24,18,28,0.94)');
    if (open > 0.12) {
      const h = (F ? 0.0102 : 0.0084) * open, lidDrop = 0;
      const L = [X(ex - ew), ey - 0.0012], R = [X(ex + ew), ey + 0.0026 - sad * 0.0016];
      const top1 = [X(ex - ew * 0.45), ey + h * 1.42 - lidDrop], top2 = [X(ex + ew * 0.42), ey + h * 1.55 - lidDrop];
      const bot1 = [X(ex - ew * 0.42), ey - h * (0.86 - smile * 0.45)], bot2 = [X(ex + ew * 0.48), ey - h * (0.80 - smile * 0.45)];
      x.save();
      x.beginPath();
      x.moveTo(...toPx(...L)); x.bezierCurveTo(...toPx(...top1), ...toPx(...top2), ...toPx(...R));
      x.bezierCurveTo(...toPx(...bot2), ...toPx(...bot1), ...toPx(...L)); x.closePath();
      x.fillStyle = '#fbf3e6'; x.fill();
      x.clip();
      const ix = X(ex) + (e.gx ?? 0) * 0.0058, iy = ey + 0.0012 + (e.gy ?? 0) * 0.0038, ir = F ? 0.0108 : 0.0092;
      const [px, py] = toPx(ix, iy), pr = (ir / FX) * FW;
      const g = x.createRadialGradient(px, py + pr * 0.3, pr * 0.1, px, py, pr);
      g.addColorStop(0, '#5a3524'); g.addColorStop(0.55, '#2c1814'); g.addColorStop(1, '#120b12');
      x.fillStyle = g; x.beginPath(); x.arc(px, py, pr, 0, TAU); x.fill();
      x.fillStyle = '#0a0710'; x.beginPath(); x.arc(px, py, pr * 0.48, 0, TAU); x.fill();
      x.fillStyle = 'rgba(255,252,240,0.96)'; x.beginPath(); x.arc(px + pr * 0.34, py - pr * 0.40, pr * 0.24, 0, TAU); x.fill();
      x.fillStyle = 'rgba(200,220,255,0.60)'; x.beginPath(); x.arc(px - pr * 0.36, py + pr * 0.36, pr * 0.15, 0, TAU); x.fill();
      // 윗눈꺼풀 그늘
      taper(x, [[L[0], L[1] + 0.001], [top1[0], top1[1] - 0.001], [top2[0], top2[1] - 0.001], [R[0], R[1]]], 6, 12, 5, 'rgba(40,24,40,0.38)');
      x.restore();
      taper(x, [[L[0] - s * 0.001, L[1] - 0.0004], top1, top2, [R[0] + s * (F ? 0.0050 : 0.0026), R[1] + (F ? 0.0022 : 0.0008)]], 3.4, F ? 9.0 : 7.6, 1.6, inkc);
      taper(x, [[X(ex + ew * 0.95), ey + 0.001], [X(ex + ew * 0.4), bot2[1] - 0.0004], [X(ex - ew * 0.2), bot1[1] - 0.0004], [X(ex - ew * 0.6), bot1[1] + 0.001]], 2.4, 2.4, 0.8, 'rgba(70,36,44,0.70)');
      if (F) taper(x, [[X(ex - ew * 0.75), ey + h * 1.25 + 0.0052], [X(ex - ew * 0.2), ey + h * 1.9 + 0.0056], [X(ex + ew * 0.5), ey + h * 1.9 + 0.0050], [X(ex + ew * 1.05), ey + 0.0085]], 0.8, 2.0, 0.8, 'rgba(120,62,62,0.50)');
      if (F) { // 눈꼬리 붉은 분
        const [cx, cy] = toPx(X(ex + ew * 1.05), ey + 0.004), r = 0.012 / FX * FW, q = x.createRadialGradient(cx, cy, 0, cx, cy, r);
        q.addColorStop(0, 'rgba(206,64,70,0.34)'); q.addColorStop(1, 'rgba(206,64,70,0)'); x.fillStyle = q; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill();
      }
    } else {
      // 감은 눈: 웃으면 위로, 슬프면 아래로 휜 한 획
      const k = lerp(-1, 1, smile), d = 0.0072;
      taper(x, [[X(ex - ew), ey - 0.001 - k * 0.0028], [X(ex - ew * 0.4), ey - 0.001 + k * d], [X(ex + ew * 0.4), ey - 0.001 + k * d * 1.05], [X(ex + ew * 1.12), ey - 0.0015 - k * 0.0036]], 3, F ? 7.8 : 7.4, 2.2, inkc);
      if (F) for (const q of [0.80, 1.02]) taper(x, [[X(ex + ew * q), ey - 0.0012 - k * 0.0018], [X(ex + ew * (q + 0.10)), ey - 0.0028], [X(ex + ew * (q + 0.18)), ey - 0.0040], [X(ex + ew * (q + 0.26)), ey - 0.0046]], 2.6, 2.0, 0.6, inkc);
    }
    if (e.tear) {
      const [cx, cy] = toPx(X(ex + 0.004), ey - 0.0125 - 0.026 * e.tear);
      x.fillStyle = 'rgba(235,246,255,0.92)'; x.beginPath(); x.ellipse(cx, cy, 5.2, 8.4, 0, 0, TAU); x.fill();
      x.fillStyle = 'rgba(255,255,255,1)'; x.beginPath(); x.arc(cx - 1.5, cy - 2.5, 1.9, 0, TAU); x.fill();
    }
  }
  // 코: 콧방울 그늘만
  taper(x, [[-0.0082, -0.0405], [-0.0042, -0.0442], [0.0042, -0.0442], [0.0082, -0.0405]], 1.0, 3.4, 1.0, 'rgba(158,86,66,0.55)');
  // 입술
  const my = F ? -0.0725 : -0.0755, mw = (F ? 0.0145 : 0.0180) * (1 + smile * 0.20), up = smile * 0.0042 - sad * 0.0022;
  const lipU = F ? '#c5303a' : '#b5605a', lipL = F ? '#d4464c' : '#c0746a';
  x.fillStyle = lipU;
  x.beginPath();
  x.moveTo(...toPx(-mw, my + up)); x.quadraticCurveTo(...toPx(-mw * 0.45, my + 0.0062), ...toPx(0, my + 0.0036)); x.quadraticCurveTo(...toPx(mw * 0.45, my + 0.0062), ...toPx(mw, my + up));
  x.quadraticCurveTo(...toPx(0, my - 0.0022 - smile * 0.0025), ...toPx(-mw, my + up)); x.fill();
  x.fillStyle = lipL;
  x.beginPath();
  x.moveTo(...toPx(-mw * 0.86, my + up * 0.7)); x.quadraticCurveTo(...toPx(0, my - 0.0022 - smile * 0.0025), ...toPx(mw * 0.86, my + up * 0.7));
  x.quadraticCurveTo(...toPx(0, my - 0.0150 - smile * 0.0010), ...toPx(-mw * 0.86, my + up * 0.7)); x.fill();
  taper(x, [[-mw * 1.08, my + up * 1.1], [-mw * 0.4, my - 0.0004 - smile * 0.0020], [mw * 0.4, my - 0.0004 - smile * 0.0020], [mw * 1.08, my + up * 1.1]], 2.0, 3.0, 2.0, 'rgba(92,20,30,0.85)');
  x.fillStyle = 'rgba(255,214,206,0.50)';
  { const [cx, cy] = toPx(0.003, my - 0.0060); x.beginPath(); x.ellipse(cx, cy, 7, 2.2, 0, 0, TAU); x.fill(); }
}

export function buildHead(sex) {
  const F = sex === 'f';
  const g = new Group();
  const fy = F ? 0.0905 : 0.0965, jaw = F ? 0.0775 : 0.0815;
  const skull = (x, y, z) => {
    let d = ellipsoid(x, y, z, 0, 0.030, -0.014, 0.098, 0.106, 0.108);
    d = smin(d, ellipsoid(x, y, z, 0, -0.038, 0.014, jaw, fy, 0.084), 0.05);
    d = smin(d, sphere(Math.abs(x), y, z, 0.034, -0.044, 0.048, F ? 0.041 : 0.039), 0.04);
    d = smin(d, sphere(x, y, z, 0, F ? -0.1055 : -0.1130, 0.052, F ? 0.0225 : 0.028), 0.05);
    return d;
  };
  const head = (x, y, z) => {
    let d = skull(x, y, z);
    // 눈자리는 살짝 들이고 코·입술은 살짝 돋운다
    d = smax(d, -sphere(Math.abs(x), y, z, 0.040, -0.003, 0.124, 0.0265), 0.035);
    d = smin(d, capsule(x, y, z, 0, 0.006, 0.090, 0, -0.0345, F ? 0.1090 : 0.1115, 0.0058, F ? 0.0086 : 0.0104), 0.022);
    d = smin(d, sphere(Math.abs(x), y, z, 0.0085, -0.038, 0.0985, 0.0058), 0.012);
    d = smin(d, ellipsoid(x, y, z, 0, F ? -0.0745 : -0.0775, 0.0875, 0.017, 0.0115, 0.0100), 0.020);
    d = smin(d, ellipsoid(Math.abs(x), y, z, 0.0965, -0.022, -0.010, 0.0095, 0.029, 0.018), 0.012);
    d = smin(d, capsule(x, y, z, 0, -0.080, -0.020, 0, -0.190, -0.029, F ? 0.040 : 0.048, F ? 0.036 : 0.043), 0.035);
    return d;
  };
  const skin = lin(F ? SKIN_F : SKIN_M), warm = lin(F ? '#f0b49c' : '#dc9a76');
  const geo = meshSDF(head, [-0.12, -0.235, -0.135], [0.12, 0.148, 0.135], 0.0076, (x, y, z, nx, ny) => {
    const under = clamp((-y - 0.110) * 16) * clamp((0.075 - z) * 12 + 0.2);
    const ear = clamp((Math.abs(x) - 0.092) * 60) * 0.5;
    return mul3(mix3(skin, warm, clamp(under * 0.55 + ear)), 1 - under * 0.36);
  });
  const [cv, cx] = makeCanvas(FPX, FPX);
  cx.scale(FPX / FW, FPX / FW);
  const tex = canvasTexture(cv, { colorSpace: SRGBColorSpace, aniso: 8 });
  const mat = paint({
    vcol: true, rim: 0.34, wash: 0.32, uniforms: { uFace: { value: tex } },
    vertHead: 'varying vec3 vS;', vert: 'vS = mat3(modelMatrix) * vec3(p.x, (p.y + 0.020) * 0.55, p.z + 0.030);',
    fragHead: 'uniform sampler2D uFace; varying vec3 vS;',
    frag: /* glsl */ `
      vec2 q = vec2(vO.x/${FX.toFixed(3)}+0.5, (vO.y-(${FY0.toFixed(3)}))/${FY.toFixed(3)});
      vec2 e2 = (q-vec2(0.5,0.53))/vec2(0.40,0.46);
      float fa = smoothstep(1.0,0.82,length(e2))*smoothstep(0.012,0.040,vO.z);
      N = normalize(mix(N, normalize(vS), 0.62*fa));                        // 얼굴 음영은 둥글게 눅여 코 밑이 얼룩지지 않게 한다
      alb = mix(alb, texture2D(uFace, q).rgb*mix(vec3(1.0),vC/vec3(${(F ? lin(SKIN_F) : lin(SKIN_M)).map((v) => v.toFixed(4)).join()}),0.6), fa);`,
  });
  g.add(drawn(geo, mat, { width: 0.0042, color: '#2a1420', maxPx: 2.6 }));

  /* 머리카락 */
  const hairMat = (cx0, cy0, cz0, axisUp) => paint({
    color: '#ffffff', rim: 0.45, wash: 0.25,
    frag: /* glsl */ `
      vec3 h = vO - vec3(${cx0.toFixed(3)},${cy0.toFixed(3)},${cz0.toFixed(3)});
      float ang = ${axisUp ? 'atan(h.x,h.z)' : 'atan(h.y,abs(h.x))'};
      float rr = length(h);
      float st = texture2D(uNoise, vec2(ang*2.3, rr*0.9)).g*0.6 + texture2D(uNoise, vec2(ang*7.1, rr*1.3+0.4)).r*0.4;
      float ln = smoothstep(0.50,0.68,st);
      alb = mix(vec3(0.0085,0.0080,0.0170), vec3(0.040,0.040,0.085), ln);
      float sh = pow(clamp(1.0-abs(dot(normalize(cross(N,vec3(1.0,0.0,0.0))), normalize(V+uKeyDir))),0.0,1.0),6.0);
      emi += vec3(0.16,0.20,0.36)*sh*(0.20+0.8*ln)*0.40;`,
  });
  const faceCut = (x, y, z, rx, ry, cy) => {
    const e = Math.sqrt((x / rx) ** 2 + ((y - cy) / ry) ** 2) - 1;
    return Math.max(e * Math.min(rx, ry), 0.010 - z - Math.max(0, -0.03 - y) * 0.25);
  };
  if (F) {
    const hair = (x, y, z) => {
      const ax = Math.abs(x);
      let d = skull(x, y, z) - 0.0115;
      d = smin(d, ellipsoid(ax, y, z, 0.050, 0.048, -0.008, 0.060, 0.080, 0.088), 0.03);
      d += 0.0075 * Math.exp(-((x / 0.0042) ** 2)) * clamp((y - 0.02) * 20) * clamp((z + 0.06) * 14);
      d = smax(d, -faceCut(x, y, z, 0.0825, 0.105, -0.046), 0.013);
      d = smax(d, -(y + 0.092 - Math.max(0, z + 0.02) * 0.55), 0.016);
      d = smax(d, -ellipsoid(ax, y, z, 0.112, -0.050, 0.004, 0.026, 0.042, 0.032), 0.010);
      let b = ellipsoid(x, y, z, 0, -0.066, -0.130, 0.054, 0.037, 0.036);
      b = smin(b, ellipsoid(x, y, z, 0, -0.040, -0.108, 0.040, 0.030, 0.030), 0.03);
      return smin(d, b, 0.016);
    };
    g.add(drawn(meshSDF(hair, [-0.135, -0.13, -0.19], [0.135, 0.165, 0.13], 0.0086), hairMat(0, -0.066, -0.130, false), { width: 0.004, color: '#05060f' }));
    const gold = paint({ color: '#e8b455', rim: 1.1, wash: 0.2, frag: 'emi += vec3(0.55,0.34,0.10)*pow(clamp(dot(reflect(-V,N),uKeyDir),0.0,1.0),4.0) + vec3(0.05,0.03,0.008);' });
    const jade = paint({ color: '#69c2a4', rim: 1.0, wash: 0.2 });
    const red = paint({ color: '#b3202e', rim: 0.5, wash: 0.4 });
    const bar = new Mesh(new CylinderGeometry(0.0058, 0.0050, 0.205, 10), gold);
    bar.rotation.z = Math.PI / 2 + 0.05; bar.position.set(0, -0.064, -0.146); g.add(bar);
    for (const s of [-1, 1]) {
      const b = new Mesh(new SphereGeometry(s > 0 ? 0.0145 : 0.0088, 14, 10), s > 0 ? jade : gold);
      b.position.set(s * 0.104, -0.064 + s * 0.005, -0.146); g.add(b);
    }
    const tie = new Mesh(new TorusGeometry(0.036, 0.0085, 8, 26), red);
    tie.scale.set(1.25, 0.9, 1); tie.position.set(0, -0.052, -0.110); tie.rotation.x = 0.2; g.add(tie);
    // 떨잠: 이마 위 금꽃
    const bin = new Bin({ position: 3, normal: 3, uv: 2 });
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      bin.add(new SphereGeometry(0.0072, 8, 6), new Matrix4().makeTranslation(Math.cos(a) * 0.0125, Math.sin(a) * 0.0125, 0).multiply(new Matrix4().makeScale(1, 1, 0.55)));
    }
    const fl = new Group();
    fl.add(new Mesh(bin.build(), gold), new Mesh(new SphereGeometry(0.0078, 10, 8), paint({ color: '#d1303a', rim: 1 })));
    fl.position.set(0, 0.139, 0.050); fl.rotation.x = -0.85; g.add(fl);
    for (const s of [-1, 1]) {
      const p = new Mesh(new SphereGeometry(0.0068, 10, 8), s > 0 ? jade : jade);
      p.position.set(s * 0.024, 0.138, 0.040); g.add(p);
    }
  } else {
    const hair = (x, y, z) => {
      const ax = Math.abs(x);
      let d = skull(x, y, z) - 0.0085;
      d = smax(d, -faceCut(x, y, z, 0.0850, 0.118, -0.050), 0.012);
      d = smax(d, -(y + 0.088 - Math.max(0, z + 0.03) * 0.8), 0.014);
      d = smax(d, -ellipsoid(ax, y, z, 0.112, -0.034, -0.002, 0.026, 0.044, 0.034), 0.010);
      let k = capsule(x, y, z, 0, 0.128, -0.030, 0, 0.158, -0.034, 0.0215, 0.0180);
      k = smin(k, ellipsoid(x, y, z, 0, 0.183, -0.037, 0.0265, 0.0250, 0.0250), 0.010);
      return smin(d, k, 0.022);
    };
    g.add(drawn(meshSDF(hair, [-0.125, -0.11, -0.145], [0.125, 0.225, 0.125], 0.0084), hairMat(0, 0.150, -0.032, true), { width: 0.004, color: '#05060f' }));
    // 흰 무명 머리띠
    const band = new Sheet(41, 5, { wrapU: true });
    band.update((u, v, o) => {
      const a = u * TAU, s = Math.sin(a), c = Math.cos(a);
      const y = lerp(0.066, 0.034, v) + 0.010 * c;
      const q = [0, 0, 0];
      let lo = 0.05, hi = 0.16;
      for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; skull(s * m, y, c * m - 0.01) < 0 ? (lo = m) : (hi = m); }
      const r = lo + 0.0095 + 0.0035 * Math.sin(v * Math.PI);
      o[0] = s * r; o[1] = y; o[2] = c * r - 0.01;
    });
    g.add(drawn(band.geo, paint({ color: PIG.so, side: DoubleSide, rim: 0.4, frag: 'alb *= 1.0-0.18*smoothstep(0.7,1.0,sin(vUv.y*18.0+sin(vUv.x*40.0)));' }), { width: 0.0035 }));
    const tie = new Mesh(new TorusGeometry(0.0205, 0.0052, 8, 20), paint({ color: '#e9dcc0', rim: 0.4 }));
    tie.rotation.x = Math.PI / 2 - 0.1; tie.position.set(0, 0.160, -0.035); g.add(tie);
  }

  let key = '';
  return {
    group: g,
    setFace(e) {
      const k = [e.open, e.smile, e.sad, e.gx, e.gy, e.blush, e.tear].map((v) => Math.round((v ?? 0) * 24)).join();
      if (k === key) return;
      key = k;
      paintFace(cx, sex, e);
      tex.needsUpdate = true;
    },
  };
}

/** 얇은 끈·자락. path(s, out)로 가운데 선을, wdir(s, out)로 폭 방향을 준다 */
export class Ribbon {
  constructor({ n = 20, width = 0.045, color = PIG.jaju, color2 = null, gold = 0, goldRep = 3, alpha = 1, edge = 0.5, across = 3, glow = 0 }) {
    this.sheet = new Sheet(across, n, {});
    this.w = width;
    this.mat = paint({
      color: '#ffffff', side: DoubleSide, transparent: alpha < 1, depthWrite: alpha >= 1, rim: 0.5, wash: 0.5,
      uniforms: { uA: { value: V3(...lin(color)) }, uB: { value: V3(...lin(color2 ?? color)) }, uGold: { value: goldPattern() }, uAl: { value: alpha } },
      fragHead: 'uniform vec3 uA, uB; uniform float uAl;' + GOLD_GLSL,
      frag: /* glsl */ `
        alb = mix(uA, uB, vUv.y);
        float ed = smoothstep(0.90,0.985,abs(vUv.x*2.0-1.0));
        ${gold ? `float gm = texture2D(uGold, vec2(vUv.y*${goldRep.toFixed(1)}, vUv.x)).r*${gold.toFixed(2)}; alb = gilt(alb, gm, N, V, emi);` : ''}
        ${alpha < 1
          ? 'float fold = 0.55+0.45*sin(vUv.x*9.0+vUv.y*14.0); alpha = uAl*(0.55+0.45*fold)*smoothstep(0.0,0.10,vUv.y)*smoothstep(0.0,0.10,1.0-vUv.y); alpha = mix(alpha, min(1.0,uAl*1.9), ed); emi += alb*' + glow.toFixed(2) + '; alb = mix(alb, vec3(0.95,0.76,0.42), ed*0.7);'
          : `alb *= 1.0-${edge.toFixed(2)}*ed;`}
      `,
    });
    this.mesh = new Mesh(this.sheet.geo, this.mat);
    this.mesh.frustumCulled = false;
    if (alpha < 1) this.mesh.renderOrder = 30;
    this.c = [0, 0, 0]; this.d = [0, 0, 0];
  }
  update(path, wdir, widthAt = null) {
    let last = -1, w = 0;
    const { c, d } = this;
    this.sheet.update((u, v, o, i, j) => {
      if (j !== last) { last = j; path(v, c); wdir(v, d); w = this.w * (widthAt ? widthAt(v) : 1); }
      const k = (u - 0.5) * w;
      o[0] = c[0] + d[0] * k; o[1] = c[1] + d[1] * k; o[2] = c[2] + d[2] * k;
    });
  }
}
