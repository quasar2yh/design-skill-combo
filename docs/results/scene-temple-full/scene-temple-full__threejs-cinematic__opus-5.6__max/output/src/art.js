// 이 신전만의 가상 문명 도상: 태양 얼굴, 공물을 바치는 행렬, 깃털 뱀, 새, 새김 글자.
// 같은 그림을 두 번 쓴다 — 부조(높이)와 벽화(채색). 문, 복도, 벽화, 보물이 하나의 이야기로 이어지게.
import { rng } from './core.js';
const TAU = Math.PI * 2;

export function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; }

/** 펜: 채움 캔버스와 선 캔버스를 동시에 다룬다. 채색 모드에서는 둘이 같은 캔버스다. */
export class Pen {
  constructor(fill, line, roles, lineCol = '#fff', lw = 0.012) { this.f = fill; this.l = line; this.r = roles; this.lc = lineCol; this.lw = lw; this.same = fill === line; }
  each(fn) { fn(this.f); if (!this.same) fn(this.l); }
  at(x, y, s, flip, fn, rot = 0) { this.each(c => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * flip, -s); }); fn(); this.each(c => c.restore()); }   // y up, unit scale
  shape(path, role, lw = this.lw) { if (role && this.r[role] !== undefined) { this.f.fillStyle = this.r[role]; this.f.fill(path); if (!this.same) { this.l.globalCompositeOperation = 'destination-out'; this.l.fill(path); this.l.globalCompositeOperation = 'source-over'; } } if (lw > 0) { this.l.strokeStyle = this.lc; this.l.lineWidth = lw; this.l.lineJoin = 'round'; this.l.lineCap = 'round'; this.l.stroke(path); } }
  line(path, lw = this.lw) { this.l.strokeStyle = this.lc; this.l.lineWidth = lw; this.l.lineCap = 'round'; this.l.lineJoin = 'round'; this.l.stroke(path); }
  thick(path, role, w, lw = this.lw) { // stroke with an outline
    this.l.lineCap = this.f.lineCap = 'round'; this.l.lineJoin = this.f.lineJoin = 'round';
    if (lw > 0) { this.l.strokeStyle = this.lc; this.l.lineWidth = w + lw * 2; this.l.stroke(path); }
    if (!this.same) { this.l.globalCompositeOperation = 'destination-out'; this.l.lineWidth = w; this.l.stroke(path); this.l.globalCompositeOperation = 'source-over'; }
    this.f.strokeStyle = this.r[role]; this.f.lineWidth = w; this.f.stroke(path);
  }
  dot(x, y, r, role, lw) { const p = new Path2D(); p.arc(x, y, r, 0, TAU); this.shape(p, role, lw); }
}
export const poly = (pts, close = true) => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); if (close) p.closePath(); return p; };
export function smooth(pts, close = true, k = 0.5) { // Catmull-Rom through the points
  const p = new Path2D(), n = pts.length, g = i => close ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]; p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (close ? n : n - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); p.bezierCurveTo(b[0] + (c[0] - a[0]) * k / 3, b[1] + (c[1] - a[1]) * k / 3, c[0] - (d[0] - b[0]) * k / 3, c[1] - (d[1] - b[1]) * k / 3, c[0], c[1]); }
  if (close) p.closePath(); return p;
}

// ---- the sun face. Radius 1 = tips of the rays -----------------------------------------------------------
export function sun(pen, o = {}) {
  const n = o.rays ?? 16, L = pen.lw;
  for (let i = 0; i < n * 2; i++) {
    const a = (i + 0.5) / (n * 2) * TAU, w = i % 2, c = Math.cos(a), s = Math.sin(a), P = (r, t) => [c * r - s * t, s * r + c * t];
    if (!w) pen.shape(poly([P(0.66, -0.062), P(0.86, -0.045), P(1.0, 0), P(0.86, 0.045), P(0.66, 0.062)]), 'ray', L);
    else pen.shape(smooth([P(0.66, -0.034), P(0.74, -0.058), P(0.82, -0.008), P(0.91, -0.03), P(0.965, 0.012), P(0.9, 0.02), P(0.82, 0.048), P(0.74, 0.0), P(0.66, 0.034)]), 'ray2', L);
    if (!w) pen.line(poly([P(0.72, 0), P(0.93, 0)], false), L * 0.8);
  }
  pen.dot(0, 0, 0.70, 'ring', L * 1.2); pen.dot(0, 0, 0.64, 'band', L);
  for (let i = 0; i < 44; i++) { const a = i / 44 * TAU; pen.dot(Math.cos(a) * 0.67, Math.sin(a) * 0.67, 0.02, 'bead', L * 0.5); }
  const r = rng(o.seed ?? 5);
  for (let i = 0; i < 16; i++) { // carved signs in the band
    const a = (i + 0.5) / 16 * TAU, c = Math.cos(a), s = Math.sin(a), P = (q, t) => [c * q - s * t, s * q + c * t];
    pen.line(poly([[Math.cos(a + TAU / 32) * 0.475, Math.sin(a + TAU / 32) * 0.475], [Math.cos(a + TAU / 32) * 0.635, Math.sin(a + TAU / 32) * 0.635]], false), L);
    const k = Math.floor(r() * 4), m = P(0.555, 0);
    if (k === 0) { pen.dot(...m, 0.045, 'sign', L); pen.dot(...m, 0.018, 'sign2', L * 0.6); }
    else if (k === 1) { pen.shape(poly([P(0.60, -0.05), P(0.60, 0.05), P(0.575, 0.05), P(0.575, -0.05)]), 'sign', L * 0.7); pen.shape(poly([P(0.55, -0.05), P(0.55, 0.05), P(0.525, 0.05), P(0.525, -0.05)]), 'sign', L * 0.7); pen.dot(...P(0.50, 0), 0.014, 'sign', L * 0.5); }
    else if (k === 2) pen.shape(poly([P(0.61, 0), P(0.555, 0.05), P(0.50, 0), P(0.555, -0.05)]), 'sign', L);
    else { pen.dot(...P(0.58, -0.026), 0.02, 'sign', L * 0.6); pen.dot(...P(0.58, 0.026), 0.02, 'sign', L * 0.6); pen.shape(smooth([P(0.54, -0.05), P(0.50, 0), P(0.54, 0.05), P(0.525, 0)]), 'sign', L * 0.7); }
  }
  pen.dot(0, 0, 0.465, 'ring', L * 1.2); pen.dot(0, 0, 0.43, 'face', L);
  for (const s of [-1, 1]) { pen.dot(s * 0.425, -0.02, 0.078, 'ring', L); pen.dot(s * 0.425, -0.02, 0.04, 'gem', L * 0.8); }
  faceOf(pen, L);
}
function faceOf(pen, L) {
  const m = (pts, s) => pts.map(p => [p[0] * s, p[1]]);
  for (const s of [-1, 1]) {
    pen.shape(smooth(m([[0.035, 0.075], [0.12, 0.145], [0.24, 0.135], [0.335, 0.055], [0.25, 0.10], [0.13, 0.10]], s)), 'brow', L * 0.8);
    pen.shape(smooth(m([[0.065, 0.02], [0.155, 0.075], [0.275, 0.025], [0.17, -0.025]], s)), 'eye', L);
    pen.dot(s * 0.165, 0.022, 0.032, 'pupil', L * 0.7);
    pen.line(smooth(m([[0.06, 0.03], [0.155, 0.092], [0.285, 0.035]], s), false), L * 1.1);
    pen.dot(s * 0.25, -0.125, 0.045, 'cheek', L * 0.7);
  }
  pen.shape(smooth([[-0.03, 0.10], [0.03, 0.10], [0.045, -0.04], [0.082, -0.10], [0.045, -0.145], [0, -0.13], [-0.045, -0.145], [-0.082, -0.10], [-0.045, -0.04]]), 'nose', L);
  pen.shape(smooth([[-0.15, -0.225], [-0.06, -0.19], [0, -0.20], [0.06, -0.19], [0.15, -0.225], [0.07, -0.285], [0, -0.295], [-0.07, -0.285]]), 'lip', L);
  pen.line(smooth([[-0.145, -0.226], [0, -0.238], [0.145, -0.226]], false), L * 1.2);
  pen.shape(poly([[0, 0.335], [0.05, 0.265], [0, 0.195], [-0.05, 0.265]]), 'gem', L);
}

// ---- walking figure in profile, height 1 (feet at 0), facing +x ------------------------------------------
export function figure(pen, o = {}) {
  const L = pen.lw, r = rng(o.seed ?? 1), plumes = o.plumes ?? 7;
  // back cloth and tail feathers
  pen.shape(smooth([[-0.07, 0.47], [-0.16, 0.36], [-0.25, 0.14], [-0.21, 0.10], [-0.13, 0.22], [-0.05, 0.36]]), 'plume2', L);
  pen.line(smooth([[-0.09, 0.42], [-0.155, 0.28], [-0.215, 0.14]], false), L * 0.8);
  // legs
  pen.shape(smooth([[-0.07, 0.42], [-0.115, 0.24], [-0.185, 0.07], [-0.20, 0.0], [-0.07, 0.0], [-0.075, 0.035], [-0.13, 0.055], [-0.055, 0.24], [0.02, 0.40]], true, 0.35), 'skin2', L);
  pen.shape(smooth([[-0.02, 0.42], [0.045, 0.24], [0.035, 0.06], [0.03, 0.0], [0.19, 0.0], [0.175, 0.035], [0.105, 0.055], [0.125, 0.24], [0.085, 0.42]], true, 0.35), 'skin', L);
  for (const [x, y] of [[0.08, 0.085], [-0.155, 0.085]]) pen.shape(poly([[x - 0.045, y - 0.014], [x + 0.045, y - 0.014], [x + 0.045, y + 0.018], [x - 0.045, y + 0.018]]), 'gold', L * 0.7);
  // kilt
  pen.shape(poly([[-0.09, 0.47], [0.09, 0.47], [0.15, 0.29], [0.02, 0.255], [-0.125, 0.29]]), 'cloth', L);
  for (let i = 1; i < 5; i++) { const t = i / 5; pen.line(poly([[-0.09 + 0.18 * t, 0.455], [-0.125 + 0.275 * t, 0.30 - 0.03 * Math.sin(t * 3.14)]], false), L * 0.7); }
  pen.shape(poly([[0.015, 0.46], [0.07, 0.46], [0.085, 0.20], [0.045, 0.17], [0.01, 0.20]]), 'cloth2', L);
  pen.shape(poly([[-0.097, 0.452], [0.1, 0.452], [0.098, 0.492], [-0.095, 0.492]]), 'gold', L);
  // far arm
  const hand = o.hand ?? [0.27, 0.68];
  pen.thick(smooth([[0.03, 0.655], [0.125, 0.565], [hand[0] - 0.01, hand[1] - 0.05]], false, 0.6), 'skin2', 0.042, L);
  // torso
  pen.shape(smooth([[-0.085, 0.485], [0.08, 0.485], [0.092, 0.58], [0.118, 0.665], [0.055, 0.705], [-0.06, 0.705], [-0.122, 0.665], [-0.095, 0.58]], true, 0.4), 'skin', L);
  // near arm
  pen.thick(smooth([[-0.075, 0.655], [-0.015, 0.545], [0.11, 0.53], [hand[0], hand[1]]], false, 0.6), 'skin', 0.046, L);
  pen.thick(poly([[hand[0] - 0.055, hand[1] - 0.05], [hand[0] - 0.035, hand[1] - 0.033]], false), 'gold', 0.05, L * 0.7);
  // collar
  pen.shape(smooth([[-0.105, 0.68], [0, 0.60], [0.105, 0.68], [0.045, 0.725], [-0.04, 0.725]]), 'gold', L);
  pen.line(smooth([[-0.075, 0.69], [0, 0.63], [0.075, 0.69]], false), L * 0.8);
  // plumes
  for (let i = 0; i < plumes; i++) {
    const t = i / (plumes - 1), a = (52 + 118 * t) * Math.PI / 180, len = (0.30 + 0.09 * Math.sin(t * 3.1)) * (o.big ?? 1), bx = -0.02 - 0.035 * t, by = 0.868 - 0.02 * t, c = Math.cos(a), s = Math.sin(a), d = 0.10 + 0.14 * t, P = (q, w) => [bx + c * q - s * w - d * q * q * 1.4, by + s * q + c * w - d * q * q * 2.2];
    pen.shape(smooth([P(0, -0.008), P(len * 0.5, -0.028), P(len * 0.88, -0.036), P(len, 0), P(len * 0.88, 0.036), P(len * 0.5, 0.028), P(0, 0.008)]), ['plume1', 'plume2', 'plume3'][i % 3], L * 0.9);
    pen.line(smooth([P(0.03, 0), P(len * 0.5, 0), P(len * 0.9, 0)], false), L * 0.6);
  }
  // head
  pen.shape(smooth([[-0.035, 0.70], [-0.045, 0.745], [-0.075, 0.80], [-0.06, 0.862], [0.0, 0.888], [0.05, 0.868], [0.068, 0.83], [0.112, 0.786], [0.078, 0.772], [0.088, 0.757], [0.078, 0.745], [0.068, 0.722], [0.03, 0.718], [0.03, 0.70]], true, 0.42), 'skin', L);
  pen.shape(poly([[-0.085, 0.826], [0.07, 0.85], [0.06, 0.892], [-0.085, 0.872]]), 'gold', L);
  pen.shape(smooth([[0.018, 0.812], [0.042, 0.823], [0.06, 0.81], [0.04, 0.802]]), 'eye', L * 0.6);
  pen.dot(-0.022, 0.785, 0.026, 'gem', L * 0.8);
  // offering
  const k = o.offer ?? 'disc', [hx, hy] = hand;
  if (k === 'disc') { pen.dot(hx + 0.02, hy + 0.085, 0.072, 'gold', L); pen.dot(hx + 0.02, hy + 0.085, 0.036, 'plume1', L * 0.8); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; pen.line(poly([[hx + 0.02 + Math.cos(a) * 0.085, hy + 0.085 + Math.sin(a) * 0.085], [hx + 0.02 + Math.cos(a) * 0.11, hy + 0.085 + Math.sin(a) * 0.11]], false), L * 1.3); } }
  else if (k === 'bowl') { pen.shape(smooth([[hx - 0.07, hy + 0.045], [hx + 0.10, hy + 0.045], [hx + 0.06, hy - 0.005], [hx + 0.015, hy - 0.018], [hx - 0.03, hy - 0.005]], true, 0.4), 'gold', L); for (let i = 0; i < 4; i++) pen.dot(hx - 0.04 + i * 0.037, hy + 0.062 + (i % 2) * 0.012, 0.022, i % 2 ? 'plume1' : 'gem', L * 0.7); }
  else { pen.thick(poly([[hx + 0.01, 0.02], [hx + 0.01, 1.06]], false), 'wood', 0.02, L * 0.8); pen.dot(hx + 0.01, 1.10, 0.06, 'gold', L); pen.dot(hx + 0.01, 1.10, 0.028, 'gem', L * 0.7); for (const s of [-1, 1]) pen.shape(smooth([[hx + 0.01, 1.03], [hx + 0.01 + s * 0.08, 0.98], [hx + 0.01 + s * 0.06, 0.88], [hx + 0.01 + s * 0.035, 0.96]]), 'plume2', L * 0.8); }
}

// ---- feathered serpent along a point list (units of the current frame) -----------------------------------
export function serpent(pen, pts, w, L = pen.lw) {
  const body = smooth(pts, false, 1), n = pts.length, ang = Math.atan2(pts[n - 1][1] - pts[n - 2][1], pts[n - 1][0] - pts[n - 2][0]);
  pen.thick(body, 'snake', w, L);
  for (let i = 1; i < n * 7; i++) { // scales across the body
    const t = i / (n * 7) * (n - 1), a = Math.floor(t), f = t - a, q = pts[a], e = pts[Math.min(n - 1, a + 1)], x = q[0] + (e[0] - q[0]) * f, y = q[1] + (e[1] - q[1]) * f; if (i % 2) pen.dot(x, y, w * 0.17, 'snake2', L * 0.5);
  }
  const [hx, hy] = pts[n - 1], c = Math.cos(ang), s = Math.sin(ang), P = (a, b) => [hx + c * a * w - s * b * w, hy + s * a * w + c * b * w];
  for (let i = 0; i < 6; i++) { const t = -0.5 + i * 0.2; pen.shape(smooth([P(-0.3, 0.3 + i * 0.05), P(-1.2 - i * 0.12, 0.9 + t), P(-1.5 - i * 0.1, 1.25 + t * 1.1), P(-0.9, 1.0 + t)]), ['plume1', 'plume2', 'plume3'][i % 3], L * 0.7); }
  pen.shape(smooth([P(-0.5, -0.62), P(0.2, -0.6), P(1.2, -0.75), P(1.55, -0.5), P(1.0, -0.15), P(0.5, 0.0), P(1.1, 0.22), P(1.75, 0.35), P(1.7, 0.75), P(1.15, 0.95), P(0.3, 0.9), P(-0.5, 0.62)], true, 0.5), 'snake', L);
  pen.dot(...P(0.45, 0.5), w * 0.19, 'eye', L * 0.8); pen.dot(...P(0.48, 0.5), w * 0.08, 'pupil', L * 0.4);
  for (const q of [[1.35, 0.3], [1.05, 0.22]]) pen.shape(poly([P(q[0] - 0.1, q[1]), P(q[0] + 0.1, q[1] + 0.02), P(q[0] + 0.02, q[1] - 0.28)]), 'eye', L * 0.5);
  pen.line(smooth([P(0.7, 0.02), P(1.6, 0.0), P(2.1, -0.15), P(2.3, 0.05)], false), L * 1.4);
}

// ---- bird with open wings, span 2 ------------------------------------------------------------------------
export function bird(pen) {
  const L = pen.lw;
  for (const s of [-1, 1]) for (let i = 8; i >= 0; i--) {
    const t = i / 8, a = (18 - 62 * t) * Math.PI / 180, len = 0.92 - 0.42 * t, bx = 0.10, by = 0.10, c = Math.cos(a), q = Math.sin(a), P = (r, w) => [s * (bx + c * r - q * w), by + q * r + c * w];
    pen.shape(smooth([P(0.05, -0.03), P(len * 0.6, -0.055), P(len * 0.95, -0.04), P(len, 0), P(len * 0.95, 0.045), P(len * 0.6, 0.05), P(0.05, 0.03)]), ['plume1', 'plume2', 'plume3'][i % 3], L);
    pen.line(poly([P(0.25, 0), P(len * 0.92, 0)], false), L * 0.6);
  }
  for (let i = -2; i <= 2; i++) { const a = -Math.PI / 2 + i * 0.2, c = Math.cos(a), q = Math.sin(a), P = (r, w) => [c * r - q * w, q * r + c * w]; pen.shape(smooth([P(0.1, -0.03), P(0.55, -0.05), P(0.72, 0), P(0.55, 0.05), P(0.1, 0.03)]), i % 2 ? 'plume2' : 'plume1', L); }
  pen.shape(smooth([[-0.13, 0.12], [-0.10, -0.16], [0, -0.28], [0.10, -0.16], [0.13, 0.12], [0.07, 0.24], [-0.07, 0.24]]), 'gold', L);
  for (let j = 0; j < 4; j++) for (let i = -1; i <= 1; i++) pen.line(smooth([[i * 0.06 - 0.03, 0.10 - j * 0.085], [i * 0.06, 0.065 - j * 0.085], [i * 0.06 + 0.03, 0.10 - j * 0.085]], false), L * 0.6);
  pen.shape(smooth([[-0.07, 0.22], [-0.085, 0.34], [-0.02, 0.42], [0.07, 0.39], [0.10, 0.33], [0.24, 0.285], [0.10, 0.275], [0.07, 0.22]]), 'skin', L); pen.dot(0.025, 0.345, 0.022, 'eye', L * 0.7);
}

// ---- square glyph: rounded cartouche with random parts, unit box centred on 0 ----------------------------
export function glyph(pen, r) {
  const L = pen.lw * 2.2, rr = (x, y, w, h, q) => { const p = new Path2D(); p.roundRect(x, y, w, h, q); return p; };
  const t = Math.floor(r() * 6);
  if (t === 0) { pen.shape(rr(-0.44, -0.44, 0.88, 0.88, 0.22), 'sign', L); pen.dot(-0.06, 0.05, 0.22, 'sign2', L); pen.dot(-0.06, 0.05, 0.09, 'sign', L); pen.line(smooth([[0.26, 0.3], [0.32, 0], [0.24, -0.3]], false), L); for (let i = 0; i < 3; i++) pen.dot(-0.28 + i * 0.2, -0.32, 0.055, 'sign2', L * 0.6); }
  else if (t === 1) { for (let i = 0; i < 2; i++) pen.shape(rr(-0.44, -0.42 + i * 0.25, 0.88, 0.18, 0.08), 'sign', L); for (let i = 0; i < 3; i++) pen.dot(-0.28 + i * 0.28, 0.27, 0.12, 'sign', L); }
  else if (t === 2) { pen.shape(rr(-0.44, -0.44, 0.88, 0.88, 0.3), 'sign', L); pen.shape(smooth([[-0.3, 0.1], [-0.05, 0.3], [0.25, 0.15], [0.3, -0.05], [0.12, -0.02], [0.18, -0.25], [-0.15, -0.32], [-0.3, -0.12]]), 'sign2', L); pen.dot(0.02, 0.1, 0.06, 'sign', L * 0.7); }
  else if (t === 3) { const q = []; for (let i = 0; i < 26; i++) { const a = i * 0.5, d = 0.05 + i * 0.0155; q.push([Math.cos(a) * d, Math.sin(a) * d]); } pen.dot(0, 0, 0.46, 'sign', L); pen.line(smooth(q, false), L * 1.3); }
  else if (t === 4) { pen.shape(rr(-0.44, -0.05, 0.42, 0.49, 0.12), 'sign', L); pen.shape(rr(0.03, -0.05, 0.42, 0.49, 0.12), 'sign', L); pen.shape(rr(-0.44, -0.44, 0.88, 0.33, 0.14), 'sign2', L); pen.dot(-0.23, 0.2, 0.09, 'sign2', L); pen.line(poly([[0.13, 0.05], [0.13, 0.33], [0.35, 0.33], [0.35, 0.05]], false), L); pen.dot(-0.2, -0.28, 0.06, 'sign', L * 0.7); pen.dot(0.1, -0.28, 0.06, 'sign', L * 0.7); }
  else { pen.shape(poly([[0, 0.46], [0.46, 0], [0, -0.46], [-0.46, 0]]), 'sign', L); pen.shape(poly([[0, 0.24], [0.24, 0], [0, -0.24], [-0.24, 0]]), 'sign2', L); pen.dot(0, 0, 0.08, 'sign', L); }
}

// ---- height art: silhouettes get a rounded, pillow-like edge from a distance transform -------------------
function edt1(f, n, d, v, z) { let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20; for (let q = 1; q < n; q++) { let s; do { const p = v[k]; s = ((f[q] + q * q) - (f[p] + p * p)) / (2 * q - 2 * p); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; } }
export function insideDistance(mask, w, h) {
  const g = new Float32Array(w * h), m = Math.max(w, h), f = new Float32Array(m), d = new Float32Array(m), v = new Int32Array(m), z = new Float32Array(m + 1);
  for (let i = 0; i < g.length; i++) g[i] = mask[i] ? 1e9 : 0;
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = g[y * w + x]; edt1(f, h, d, v, z); for (let y = 0; y < h; y++) g[y * w + x] = d[y]; }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = g[y * w + x]; edt1(f, w, d, v, z); for (let x = 0; x < w; x++) g[y * w + x] = Math.sqrt(d[x]); }
  return g;
}
/** 부조용 캔버스를 그려 0..255 높이 배열로 바꾼다. R = height, G = mask */
export function heightArt(w, h, draw, pillow = 10) {
  const [cf, f] = canvas(w, h), [cl, l] = canvas(w, h);
  const g = v => `rgb(${v},${v},${v})`;
  const roles = { ray: g(190), ray2: g(150), ring: g(215), band: g(120), bead: g(245), sign: g(185), sign2: g(235), face: g(165), brow: g(225), eye: g(215), pupil: g(140), cheek: g(200), nose: g(255), lip: g(228), gem: g(250), skin: g(190), skin2: g(150), cloth: g(165), cloth2: g(215), gold: g(232), plume1: g(200), plume2: g(165), plume3: g(225), wood: g(180), snake: g(195), snake2: g(240) };
  f.filter = 'none'; draw(new Pen(f, l, roles, '#fff', 0.016));
  // soften the level steps
  const [cb, b] = canvas(w, h); b.filter = `blur(${Math.max(1, pillow * 0.16)}px)`; b.drawImage(cf, 0, 0);
  const F = f.getImageData(0, 0, w, h).data, B = b.getImageData(0, 0, w, h).data, Ln = l.getImageData(0, 0, w, h).data;
  const mask = new Uint8Array(w * h); for (let i = 0; i < mask.length; i++) mask[i] = F[i * 4 + 3] > 127 ? 1 : 0;
  const D = insideDistance(mask, w, h), out = new Uint8Array(w * h * 4);
  for (let i = 0; i < mask.length; i++) {
    const t = Math.min(1, D[i] / pillow), pil = Math.sqrt(1 - (1 - t) * (1 - t)), lev = B[i * 4] / 255, ln = Ln[i * 4 + 3] / 255 * (mask[i] ? 1 : 0);
    out[i * 4] = Math.max(0, Math.min(255, 255 * (pil * (0.34 + 0.66 * lev) * (1 - 0.42 * ln)))); out[i * 4 + 1] = mask[i] * 255; out[i * 4 + 3] = 255;
  }
  return { data: out, w, h };
}
