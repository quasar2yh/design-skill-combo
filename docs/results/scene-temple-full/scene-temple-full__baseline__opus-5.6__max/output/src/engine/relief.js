import * as THREE from 'three';
import { rt, bakePass, later, rng, R } from './core.js';
import { NOISE } from './glsl.js';
import { heightToTex } from './bake.js';

/* ------------------------------------------------------------------ 그리기 도구 */
// 세 겹으로 그린다. A 큰 덩어리, B 그 위의 장식, C 파낸 선
export class Art {
  constructor(w, h) {
    this.w = w; this.h = h;
    [this.A, this.B, this.C] = [0, 1, 2].map(() => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round'; return x; });
  }
  each(f) { [this.A, this.B, this.C].forEach(f); }
}
const T2 = Math.PI * 2;
export const disc = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, T2); c.fill(); };
export const ring = (c, x, y, r, lw) => { c.lineWidth = lw; c.beginPath(); c.arc(x, y, r, 0, T2); c.stroke(); };
export const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
export const poly = (c, p) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.fill(); };
export const line = (c, p, lw) => { c.lineWidth = lw; c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); };
export const curve = (c, p, lw) => { c.lineWidth = lw; c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; const e = i === p.length - 2 ? b : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; c.quadraticCurveTo(a[0], a[1], e[0], e[1]); } c.stroke(); };
export const drop = (c, x, y, len, w, ang) => { c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(len * 0.3, -w * 0.5, len * 0.75, -w * 0.9, len, 0); c.bezierCurveTo(len * 0.75, w * 0.9, len * 0.3, w * 0.5, 0, 0); c.fill(); c.restore(); };
export const spiral = (c, x, y, r, turns, lw, a0 = 0, dir = 1) => { c.lineWidth = lw; c.beginPath(); const n = Math.ceil(turns * 26); for (let i = 0; i <= n; i++) { const k = i / n, a = a0 + dir * k * turns * T2, q = r * (1 - k * 0.86); const X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); };
export const fret = (c, x, y, w, h, n, lw) => { // 계단 무늬 띠
  const s = w / n; for (let i = 0; i < n; i++) { const a = x + i * s; line(c, [[a + s * 0.08, y + h * 0.92], [a + s * 0.08, y + h * 0.12], [a + s * 0.72, y + h * 0.12], [a + s * 0.72, y + h * 0.66], [a + s * 0.38, y + h * 0.66], [a + s * 0.38, y + h * 0.42]], lw); } };

/* 태양 얼굴: 신전 전체를 꿰는 문양(상인방, 돌문, 벽화, 보물에 반복된다) */
export function sunFace(art, x, y, r, o = {}) {
  const { A, B, C } = art;
  disc(A, x, y, r);
  // 이마 띠, 눈, 코, 입
  const s = r;
  C.save(); C.translate(x, y);
  ring(C, 0, 0, s * 0.90, s * 0.035);
  C.restore();
  B.beginPath(); B.ellipse(x - s * 0.34, y - s * 0.10, s * 0.20, s * 0.115, -0.08, 0, T2); B.fill();
  B.beginPath(); B.ellipse(x + s * 0.34, y - s * 0.10, s * 0.20, s * 0.115, 0.08, 0, T2); B.fill();
  C.lineWidth = s * 0.035; C.beginPath(); C.moveTo(x - s * 0.53, y - s * 0.08); C.quadraticCurveTo(x - s * 0.34, y + s * 0.0, x - s * 0.15, y - s * 0.08); C.stroke();
  C.beginPath(); C.moveTo(x + s * 0.53, y - s * 0.08); C.quadraticCurveTo(x + s * 0.34, y + s * 0.0, x + s * 0.15, y - s * 0.08); C.stroke();
  curve(B, [[x - s * 0.58, y - s * 0.26], [x - s * 0.34, y - s * 0.40], [x - s * 0.10, y - s * 0.26]], s * 0.075);
  curve(B, [[x + s * 0.58, y - s * 0.26], [x + s * 0.34, y - s * 0.40], [x + s * 0.10, y - s * 0.26]], s * 0.075);
  poly(B, [[x - s * 0.055, y - s * 0.28], [x + s * 0.055, y - s * 0.28], [x + s * 0.15, y + s * 0.19], [x + s * 0.07, y + s * 0.24], [x - s * 0.07, y + s * 0.24], [x - s * 0.15, y + s * 0.19]]);
  B.beginPath(); B.ellipse(x, y + s * 0.46, s * 0.27, s * 0.10, 0, 0, T2); B.fill();
  line(C, [[x - s * 0.24, y + s * 0.46], [x + s * 0.24, y + s * 0.46]], s * 0.032);
  spiral(C, x - s * 0.52, y + s * 0.28, s * 0.13, 1.5, s * 0.03, 0, 1); spiral(C, x + s * 0.52, y + s * 0.28, s * 0.13, 1.5, s * 0.03, Math.PI, -1);
  disc(B, x, y - s * 0.62, s * 0.085); for (const k of [-1, 1]) { disc(B, x + k * s * 0.2, y - s * 0.59, s * 0.05); disc(B, x + k * s * 0.35, y - s * 0.53, s * 0.045); }
  if (o.rays) {
    const n = o.rays, r0 = r * 1.10, r1 = o.r1 || r * 1.75;
    for (let i = 0; i < n; i++) {
      const a = i / n * T2 - Math.PI / 2, wv = i % 2;
      if (wv) { // 물결 햇살
        A.lineWidth = r * 0.10; A.beginPath(); for (let k = 0; k <= 14; k++) { const q = r0 + (r1 * 0.94 - r0) * k / 14, b = a + Math.sin(k / 14 * 9.4) * 0.045; const X = x + Math.cos(b) * q, Y = y + Math.sin(b) * q; k ? A.lineTo(X, Y) : A.moveTo(X, Y); } A.stroke();
      } else {
        const w = T2 / n * 0.62; poly(A, [[x + Math.cos(a - w / 2) * r0, y + Math.sin(a - w / 2) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1], [x + Math.cos(a + w / 2) * r0, y + Math.sin(a + w / 2) * r0]]);
        line(C, [[x + Math.cos(a) * r0 * 1.06, y + Math.sin(a) * r0 * 1.06], [x + Math.cos(a) * r1 * 0.86, y + Math.sin(a) * r1 * 0.86]], r * 0.026);
      }
    }
  }
}

function glyph(art, x, y, s, r) { // 글자 벽돌 하나
  const { A, B, C } = art; rr(A, x, y, s, s, s * 0.22); const cx = x + s / 2, cy = y + s / 2, k = Math.floor(r() * 7);
  ring(C, cx, cy, s * 0.40, s * 0.02);
  if (k === 0) { disc(B, cx, cy, s * 0.2); ring(C, cx, cy, s * 0.12, s * 0.03); for (let i = 0; i < 8; i++) disc(B, cx + Math.cos(i / 8 * T2) * s * 0.33, cy + Math.sin(i / 8 * T2) * s * 0.33, s * 0.05); }
  else if (k === 1) { spiral(C, cx, cy, s * 0.3, 2, s * 0.06, r() * 6); }
  else if (k === 2) { for (let i = 0; i < 3; i++) rr(B, x + s * 0.18, y + s * (0.2 + i * 0.22), s * 0.64, s * 0.13, s * 0.06); disc(B, x + s * 0.3, y + s * 0.86, s * 0.05); disc(B, x + s * 0.5, y + s * 0.86, s * 0.05); disc(B, x + s * 0.7, y + s * 0.86, s * 0.05); }
  else if (k === 3) { B.beginPath(); B.ellipse(cx, cy - s * 0.04, s * 0.27, s * 0.2, 0, 0, T2); B.fill(); disc(C, cx + s * 0.06, cy - s * 0.05, s * 0.06); curve(C, [[x + s * 0.2, y + s * 0.78], [cx, y + s * 0.68], [x + s * 0.8, y + s * 0.78]], s * 0.05); }
  else if (k === 4) { poly(B, [[cx, y + s * 0.15], [x + s * 0.85, cy], [cx, y + s * 0.85], [x + s * 0.15, cy]]); disc(C, cx, cy, s * 0.10); }
  else if (k === 5) { for (let i = 0; i < 5; i++) drop(B, cx, y + s * 0.84, s * 0.62, s * 0.16, -Math.PI / 2 + (i - 2) * 0.36); }
  else { rr(B, x + s * 0.2, y + s * 0.2, s * 0.26, s * 0.6, s * 0.08); rr(B, x + s * 0.54, y + s * 0.2, s * 0.26, s * 0.27, s * 0.08); rr(B, x + s * 0.54, y + s * 0.53, s * 0.26, s * 0.27, s * 0.08); }
}

function frame(art, w, h) { const { A, B, C } = art; const t = w * 0.045; A.lineWidth = t; A.strokeRect(t * 0.9, t * 0.9, w - t * 1.8, h - t * 1.8); C.lineWidth = w * 0.006; C.strokeRect(t * 0.9, t * 0.9, w - t * 1.8, h - t * 1.8); }

/* 공물을 들고 안쪽으로 걸어가는 사람 */
function bearer(art, X, Y, S, o = {}) {
  const { A, B, C } = art; const P = (x, y) => [X + x * S, Y + y * S];
  const L = (c, pts, lw) => line(c, pts.map(p => P(...p)), lw * S);
  // 깃털 머리장식
  for (let i = 0; i < 8; i++) { const a = -Math.PI * (0.42 + i * 0.105), l = (0.27 - Math.abs(i - 3) * 0.012) * S; drop(A, ...P(-0.01, -0.76), l, 0.075 * S, a); const q = P(-0.01, -0.76); line(C, [[q[0] + Math.cos(a) * l * 0.3, q[1] + Math.sin(a) * l * 0.3], [q[0] + Math.cos(a) * l * 0.9, q[1] + Math.sin(a) * l * 0.9]], 0.008 * S); }
  // 다리와 발
  L(A, [[-0.05, -0.32], [-0.10, -0.17], [-0.17, -0.03]], 0.085); L(A, [[0.04, -0.32], [0.13, -0.19], [0.11, -0.03]], 0.09);
  L(A, [[-0.17, -0.022], [-0.08, -0.018]], 0.045); L(A, [[0.11, -0.022], [0.21, -0.018]], 0.045);
  // 몸통과 허리천
  poly(A, [P(-0.13, -0.60), P(0.10, -0.60), P(0.075, -0.33), P(-0.085, -0.33)]); poly(A, [P(-0.11, -0.36), P(0.10, -0.36), P(0.15, -0.20), P(-0.15, -0.19)]);
  poly(B, [P(0.02, -0.35), P(0.10, -0.35), P(0.13, -0.10), P(0.06, -0.09)]); for (let i = 0; i < 3; i++) L(C, [[0.045 + i * 0.01, -0.28 + i * 0.06], [0.115 + i * 0.005, -0.285 + i * 0.06]], 0.011);
  L(B, [[-0.10, -0.355], [0.09, -0.355]], 0.042); for (let i = 0; i < 4; i++) L(C, [[-0.11 + i * 0.03, -0.30], [-0.135 + i * 0.03, -0.20]], 0.009);
  // 팔
  L(A, [[-0.09, -0.56], [-0.12, -0.42], [0.04, -0.40]], 0.062); L(A, [[0.07, -0.56], [0.19, -0.44], [0.27, -0.55]], 0.066);
  L(B, [[0.235, -0.49], [0.262, -0.515]], 0.078); L(B, [[-0.02, -0.41], [0.005, -0.405]], 0.072);
  // 목걸이
  for (let i = 0; i < 7; i++) { const a = Math.PI * (0.08 + i * 0.14); disc(B, ...P(-0.01 + Math.cos(a) * 0.095, -0.60 + Math.sin(a) * 0.075), 0.017 * S); }
  // 머리: 옆얼굴
  L(A, [[-0.01, -0.62], [0.0, -0.68]], 0.075);
  A.beginPath(); A.ellipse(...P(0.0, -0.73), 0.088 * S, 0.085 * S, 0, 0, T2); A.fill();
  poly(A, [P(0.05, -0.80), P(0.135, -0.715), P(0.095, -0.70), P(0.105, -0.67), P(0.05, -0.645)]);
  L(B, [[-0.085, -0.785], [0.075, -0.80]], 0.038); disc(B, ...P(-0.035, -0.715), 0.033 * S); disc(C, ...P(-0.035, -0.715), 0.012 * S);
  L(C, [[0.035, -0.735], [0.072, -0.735]], 0.014); L(C, [[0.06, -0.682], [0.10, -0.684]], 0.009);
  // 공물
  const q = P(0.33, -0.64);
  if (o.item === 'bowl') { A.beginPath(); A.arc(q[0], q[1], 0.10 * S, 0, Math.PI); A.fill(); L(B, [[0.22, -0.645], [0.44, -0.645]], 0.03); for (let i = 0; i < 5; i++) drop(A, q[0] + (i - 2) * 0.028 * S, q[1] - 0.01 * S, (0.16 - Math.abs(i - 2) * 0.025) * S, 0.05 * S, -Math.PI / 2 + (i - 2) * 0.17); }
  else { disc(A, q[0], q[1], 0.075 * S); for (let i = 0; i < 12; i++) { const a = i / 12 * T2; drop(A, q[0] + Math.cos(a) * 0.085 * S, q[1] + Math.sin(a) * 0.085 * S, 0.05 * S, 0.03 * S, a); } ring(C, q[0], q[1], 0.045 * S, 0.012 * S); disc(B, q[0], q[1], 0.022 * S); }
}

export const PANEL = { w: 1.42, h: 1.58, depth: 0.055, px: 832, py: 926 };
export function panelArt(kind) {
  const W = PANEL.px, H = PANEL.py, a = new Art(W, H), { A, B, C } = a, r = rng(41 + kind * 13);
  frame(a, W, H);
  if (kind === 0 || kind === 1) {
    rr(A, W * 0.08, H * 0.885, W * 0.84, H * 0.045, 6); for (let i = 0; i < 14; i++) disc(B, W * (0.12 + i * 0.0585), H * 0.907, W * 0.014);
    bearer(a, W * (kind ? 0.42 : 0.40), H * 0.885, H * 0.80, { item: kind ? 'bowl' : 'sun' });
    for (let i = 0; i < 3; i++) glyph(a, W * 0.785, H * (0.50 + i * 0.125), W * 0.125, r);
    if (!kind) for (let i = 0; i < 2; i++) glyph(a, W * 0.085, H * (0.10 + i * 0.125), W * 0.125, r);
  } else if (kind === 2) { // 깃털 뱀
    const p = []; for (let i = 0; i <= 60; i++) { const k = i / 60; p.push([W * (0.5 + 0.30 * Math.sin(k * 8.4 + 0.5) * (1 - 0.15 * k)), H * (0.90 - 0.64 * k)]); }
    curve(A, p, W * 0.135); for (let i = 2; i < 58; i += 2) { const a0 = p[i], b = p[i + 1], dx = b[0] - a0[0], dy = b[1] - a0[1], l = Math.hypot(dx, dy), nx = -dy / l * W * 0.052, ny = dx / l * W * 0.052; line(C, [[a0[0] + nx, a0[1] + ny], [a0[0] + dx / l * W * 0.03, a0[1] + dy / l * W * 0.03], [a0[0] - nx, a0[1] - ny]], W * 0.009); }
    const e = p[60]; A.beginPath(); A.ellipse(e[0] + W * 0.02, e[1] - H * 0.02, W * 0.13, H * 0.075, -0.15, 0, T2); A.fill(); poly(A, [[e[0] + W * 0.05, e[1] - H * 0.085], [e[0] + W * 0.24, e[1] - H * 0.06], [e[0] + W * 0.21, e[1] - H * 0.01], [e[0] + W * 0.05, e[1]]]); poly(A, [[e[0] + W * 0.02, e[1] + H * 0.03], [e[0] + W * 0.19, e[1] + H * 0.03], [e[0] + W * 0.05, e[1] + H * 0.06]]);
    disc(B, e[0] + W * 0.04, e[1] - H * 0.035, W * 0.03); disc(C, e[0] + W * 0.045, e[1] - H * 0.035, W * 0.012); for (let i = 0; i < 6; i++) drop(A, e[0] - W * 0.06, e[1] - H * 0.02, W * 0.19, W * 0.055, -Math.PI * (0.55 + i * 0.11));
    for (let i = 0; i < 4; i++) { glyph(a, W * 0.085 + (i % 2) * W * 0.70, H * (0.16 + Math.floor(i / 2) * 0.58), W * 0.12, r); }
    for (let i = 0; i < 12; i++) { const k = p[8 + i * 4], s = i % 2 ? 1 : -1; spiral(A, k[0] + s * W * 0.155, k[1], W * 0.045, 1.2, W * 0.018, s > 0 ? Math.PI : 0, s); }
  } else { // 태양력 바퀴
    sunFace(a, W / 2, H / 2, W * 0.155, { rays: 16, r1: W * 0.30 }); ring(A, W / 2, H / 2, W * 0.325, W * 0.03);
    for (let i = 0; i < 16; i++) { const t = i / 16 * T2; const s = W * 0.088, x = W / 2 + Math.cos(t) * W * 0.392, y = H / 2 + Math.sin(t) * W * 0.392; glyph(a, x - s / 2, y - s / 2, s, r); }
    fret(A, W * 0.08, H * 0.055, W * 0.84, H * 0.042, 9, W * 0.012); fret(A, W * 0.08, H * 0.905, W * 0.84, H * 0.042, 9, W * 0.012);
  }
  return a;
}

/* 돌문: 두 짝이 닫히면 하나의 태양이 된다 */
export const DOOR = { w: 1.7, h: 2.5, depth: 0.075, px: 1360, py: 2000 };
export function doorArt() {
  const W = DOOR.px, H = DOOR.py, a = new Art(W, H), { A, B, C } = a, r = rng(97);
  const cx = W / 2, cy = H * 0.43;
  A.lineWidth = W * 0.05; A.strokeRect(W * 0.03, W * 0.03, W * 0.94, H - W * 0.06);
  for (let i = 0; i < 21; i++) { const y = H * (0.045 + i * 0.0455); disc(B, W * 0.032, y, W * 0.013); disc(B, W * 0.968, y, W * 0.013); }
  sunFace(a, cx, cy, W * 0.205, { rays: 24, r1: W * 0.372 });
  ring(A, cx, cy, W * 0.395, W * 0.018); ring(A, cx, cy, W * 0.462, W * 0.012);
  for (let i = 0; i < 28; i++) { const t = (i + 0.5) / 28 * T2; disc(A, cx + Math.cos(t) * W * 0.428, cy + Math.sin(t) * W * 0.428, W * 0.022); disc(C, cx + Math.cos(t) * W * 0.428, cy + Math.sin(t) * W * 0.428, W * 0.007); }
  // 위: 초승달과 별, 아래: 마주 보는 뱀과 물결
  for (const s of [-1, 1]) { const x = cx + s * W * 0.335, y = H * 0.095; A.beginPath(); A.arc(x, y, W * 0.062, 0, T2); A.fill(); A.save(); A.fillStyle = '#000'; disc(A, x - s * W * 0.028, y - W * 0.014, W * 0.05); A.restore(); A.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { const q = [x - s * W * (0.10 + i * 0.065), y + W * (i % 2 ? 0.03 : -0.015)]; for (let k = 0; k < 4; k++) drop(A, q[0], q[1], W * 0.026, W * 0.014, k * Math.PI / 2); } }
  for (const s of [-1, 1]) {
    const p = []; for (let i = 0; i <= 40; i++) { const k = i / 40; p.push([cx + s * W * (0.42 - 0.34 * k), H * (0.815 + 0.032 * Math.sin(k * 11))]); }
    curve(A, p, W * 0.055); for (let i = 1; i < 38; i += 2) { const q = p[i]; line(C, [[q[0], q[1] - W * 0.02], [q[0] - s * W * 0.012, q[1]], [q[0], q[1] + W * 0.02]], W * 0.005); }
    const e = p[40]; A.beginPath(); A.ellipse(e[0] + s * W * 0.005, e[1] - H * 0.012, W * 0.052, W * 0.042, 0, 0, T2); A.fill(); disc(B, e[0], e[1] - H * 0.018, W * 0.014); disc(C, e[0], e[1] - H * 0.018, W * 0.006); for (let i = 0; i < 5; i++) drop(A, e[0] + s * W * 0.03, e[1] - H * 0.014, W * 0.075, W * 0.022, (s > 0 ? 0 : Math.PI) - s * (0.25 + i * 0.3));
  }
  for (let i = 0; i < 8; i++) glyph(a, W * (0.085 + i * 0.1055), H * 0.715, W * 0.09, r);
  fret(A, W * 0.085, H * 0.875, W * 0.83, H * 0.042, 12, W * 0.011); rr(A, W * 0.085, H * 0.93, W * 0.83, H * 0.022, 6); for (let i = 0; i < 24; i++) disc(C, W * (0.105 + i * 0.0343), H * 0.941, W * 0.006);
  return a;
}

/* 상인방과 제단 띠 */
export function friezeArt(W, H, seed, sun) {
  const a = new Art(W, H), { A, B } = a, r = rng(seed); const s = H * 0.74, n = Math.floor((W / 2 - (sun ? H * 0.95 : 0)) / (s * 1.13));
  rr(A, 0, H * 0.02, W, H * 0.065, 3); rr(A, 0, H * 0.915, W, H * 0.065, 3);
  for (const d of [-1, 1]) for (let i = 0; i < n; i++) { const c = W / 2 + d * ((sun ? H * 0.95 : 0) + s * 1.13 * (i + 0.5)); glyph(a, c - s / 2, H / 2 - s / 2, s, r); }
  if (sun) sunFace(a, W / 2, H / 2, H * 0.24, { rays: 16, r1: H * 0.43 });
  for (let i = 0; i < Math.floor(W / (H * 0.11)); i++) { disc(B, (i + 0.5) * H * 0.11, H * 0.052, H * 0.022); disc(B, (i + 0.5) * H * 0.11, H * 0.948, H * 0.022); }
  return a;
}

/* ------------------------------------------------------------------ 그림 → 거리장 → 높이 */
const INIT = `uniform sampler2D tM; void main(){ float m=texture(tM,v).r; gl_FragColor=m<.5?vec4(v,0.,1.):vec4(-9.,-9.,0.,1.); }`;
const JUMP = `uniform sampler2D tJ; uniform vec2 st,asp; void main(){ vec4 b=texture(tJ,v); float bd=b.x<-1.?1e9:dot((b.xy-v)*asp,(b.xy-v)*asp); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec4 c=textureLod(tJ,v+vec2(x,y)*st,0.); if(c.x<-1.) continue; vec2 d=(c.xy-v)*asp; float q=dot(d,d); if(q<bd){bd=q;b=c;} } gl_FragColor=b; }`;
function field(ctx, w, h) { // 안쪽 픽셀에서 가장 가까운 바깥까지의 거리(px)
  const tex = new THREE.CanvasTexture(ctx.canvas); tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
  const o = { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
  const a = rt(w, h, o), b = rt(w, h, o), steps = []; for (let s = Math.pow(2, Math.ceil(Math.log2(Math.max(w, h) / 2))); s >= 1; s /= 2) steps.push(s);
  const p = bakePass(INIT, { tM: { value: tex } }), j = bakePass(JUMP, { tJ: { value: null }, st: { value: new THREE.Vector2() }, asp: { value: new THREE.Vector2(w, h) } });
  const last = steps.length % 2 ? b : a; // 두 장을 번갈아 쓰므로 마지막 장은 미리 정해진다
  later(() => { p.run(a); let x = a, y = b; for (const s of steps) { j.u.tJ.value = x.texture; j.u.st.value.set(s / w, s / h); j.run(y); [x, y] = [y, x]; } y.dispose(); tex.dispose(); });
  return last;
}
export function bakeRelief(art, size, depth, o = {}) {
  const { w, h } = art, px = size[0] / w;
  const fa = field(art.A, w, h), fb = field(art.B, w, h);
  const tc = new THREE.CanvasTexture(art.C.canvas); tc.generateMipmaps = true; tc.minFilter = THREE.LinearMipmapLinearFilter;
  const tex = heightToTex(w, h, NOISE + `
    uniform sampler2D fA,fB,tC; uniform vec2 asp,rr_; uniform float seed,ero; uniform vec2 rep;
    float dst(sampler2D t, vec2 q){ vec4 c=texture(t,q); return c.x<-1.?0.:length((c.xy-q)*asp); }
    float bev(float x){ x=clamp(x,0.,1.); return sqrt(1.-(1.-x)*(1.-x)); }
    float H(vec2 q){ float a=bev(dst(fA,q)/rr_.x), b=bev(dst(fB,q)/rr_.y); return .10+.56*a*(.86+.14*a)+.30*b; }
    void main(){
      vec2 e=1./asp; float h=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++) h+=H(v+vec2(x,y)*e*1.1); h/=9.;
      h-=.24*smoothstep(.15,.8,textureLod(tC,v,1.2).r);
      vec2 u=v*rep;
      // 세월: 떨어져 나간 자리, 물에 씻긴 자리, 금
      float lo=fbm(u,vec2(3.),4,seed), md=fbm(u,vec2(9.),4,seed+5.), hi=fbm(u,vec2(48.),3,seed+9.);
      float cap=.66+ero*(.55*lo+.20*md)+.30; h=min(h,cap+.05*md)-.0*hi;
      float worn=smoothstep(.12,.42,lo*ero+.10*md); h=mix(h,.16+.34*h+.07*md,worn*.75);
      vec3 c=worley(u+.05*vec2(md,lo),vec2(3.),seed+3.); h-=.20*(1.-smoothstep(0.,.022,c.y-c.x))*smoothstep(.02,.25,fbm(u,vec2(2.),3,seed+21.));
      h+=.045*md+.022*hi;
      gl_FragColor=vec4(clamp(h,0.,1.),clamp(.55+.45*(h-.15)*2.2+.1*md,0.,1.),0.,1.);
    }`, { fA: { value: fa.texture }, fB: { value: fb.texture }, tC: { value: tc }, asp: { value: new THREE.Vector2(w, h) }, rr_: { value: new THREE.Vector2((o.ra || 0.022) / px, (o.rb || 0.012) / px) }, seed: { value: o.seed || 1 }, ero: { value: o.ero ?? 1 }, rep: { value: new THREE.Vector2(Math.max(1, Math.round(size[0] / 1.4)), Math.max(1, Math.round(size[1] / 1.4))) } },
    depth / (2 * px), { wrap: THREE.ClampToEdgeWrapping });
  later(() => { fa.dispose(); fb.dispose(); tc.dispose(); art.each(c => { c.canvas.width = c.canvas.height = 1; }); });
  return tex;
}
