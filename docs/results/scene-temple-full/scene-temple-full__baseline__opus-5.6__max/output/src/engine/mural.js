import { rng } from './core.js';
import { disc, line, curve, drop, spiral, fret, rr } from './relief.js';

// 벽화: 태양을 향해 공물을 들고 모여드는 행렬. 가운데 태양은 마지막에 보물과 겹친다
const P = { ink: '#21150f', red: '#8f2c1b', skin: '#9a4a2a', skin2: '#7c3520', ochre: '#cf8f2e', gold: '#e8b548', blue: '#2b7f8c', deep: '#123f4f', teal: '#3f9b8c', green: '#3e7a4a', bone: '#ead9b4', pink: '#c9674a' };
const T2 = Math.PI * 2;
export const MURAL = { w: 3584, h: 1920, sunY: 0.535, W: 5.84, H: 3.13 };

export function paintMural() {
  const W = MURAL.w, H = MURAL.h;
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d'); };
  const c = mk(), g = mk(), r = rng(12);            // c 색, g 금박 자리
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  for (const x of [c, g]) { x.lineCap = x.lineJoin = 'round'; }
  const m = H / MURAL.H;                            // 1m 당 픽셀
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#0e3342'); sky.addColorStop(0.35, '#1d5f6c'); sky.addColorStop(0.72, '#3c8a82'); sky.addColorStop(0.86, '#a9783a'); sky.addColorStop(1, '#6e2a19');
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  const cx = W / 2, cy = H * MURAL.sunY;
  const shape = (col, path, lw = 7, ink = P.ink) => { c.fillStyle = col; c.beginPath(); path(c); c.fill(); if (lw) { c.strokeStyle = ink; c.lineWidth = lw; c.stroke(); } };
  const polyPath = p => x => { p.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.closePath(); };
  const limb = (pts, lw, col) => { c.strokeStyle = P.ink; line(c, pts, lw + 13); c.strokeStyle = col; line(c, pts, lw); };
  const both = f => { for (const k of [-1, 1]) f(k); };

  // 태양의 후광과 햇살
  for (const [q, col] of [[1.50, '#1b5a68'], [1.44, '#2f8088'], [1.34, '#184c59']]) { c.fillStyle = col; disc(c, cx, cy, q * m); }
  for (let i = 0; i < 48; i++) { const a = i / 48 * T2; c.fillStyle = i % 2 ? P.bone : P.ochre; disc(c, cx + Math.cos(a) * 1.39 * m, cy + Math.sin(a) * 1.39 * m, 0.022 * m); }
  for (let i = 0; i < 32; i++) {
    const a = i / 32 * T2 - Math.PI / 2, k = i % 2, r0 = 0.66 * m, r1 = (k ? 1.16 : 1.30) * m;
    if (k) {
      const pts = [];
      for (let j = 0; j <= 18; j++) { const q = r0 + (r1 - r0) * j / 18, b = a + Math.sin(j / 18 * 10.5) * 0.030; pts.push([cx + Math.cos(b) * q, cy + Math.sin(b) * q]); }
      c.strokeStyle = P.ink; line(c, pts, 0.075 * m); c.strokeStyle = i % 4 === 1 ? P.red : P.pink; line(c, pts, 0.050 * m);
    } else {
      const w = 0.072, tri = polyPath([[cx + Math.cos(a - w) * r0, cy + Math.sin(a - w) * r0], [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1], [cx + Math.cos(a + w) * r0, cy + Math.sin(a + w) * r0]]);
      shape(P.gold, tri, 8); g.fillStyle = '#fff'; g.beginPath(); tri(g); g.fill();
      c.strokeStyle = P.red; line(c, [[cx + Math.cos(a) * r0 * 1.05, cy + Math.sin(a) * r0 * 1.05], [cx + Math.cos(a) * r1 * 0.84, cy + Math.sin(a) * r1 * 0.84]], 7);
    }
  }
  // 태양 얼굴
  c.fillStyle = P.ink; disc(c, cx, cy, 0.655 * m); c.fillStyle = P.red; disc(c, cx, cy, 0.64 * m);
  c.fillStyle = P.bone; for (let i = 0; i < 36; i++) { const a = i / 36 * T2; disc(c, cx + Math.cos(a) * 0.595 * m, cy + Math.sin(a) * 0.595 * m, 0.020 * m); }
  c.fillStyle = P.ink; disc(c, cx, cy, 0.545 * m); c.fillStyle = P.gold; disc(c, cx, cy, 0.53 * m); g.fillStyle = '#fff'; disc(g, cx, cy, 0.53 * m);
  const s = 0.53 * m;
  both(k => {
    shape(P.bone, x => x.ellipse(cx + k * s * 0.36, cy - s * 0.10, s * 0.20, s * 0.11, 0, 0, T2), 9);
    c.fillStyle = P.ink; disc(c, cx + k * s * 0.36, cy - s * 0.10, s * 0.075);
    c.strokeStyle = P.ink; curve(c, [[cx + k * s * 0.64, cy - s * 0.26], [cx + k * s * 0.36, cy - s * 0.42], [cx + k * s * 0.10, cy - s * 0.24]], 16);
    c.strokeStyle = P.red; spiral(c, cx + k * s * 0.56, cy + s * 0.28, s * 0.15, 1.6, 13, k > 0 ? Math.PI : 0, k > 0 ? -1 : 1);
  });
  c.strokeStyle = P.ink; curve(c, [[cx - s * 0.06, cy - s * 0.22], [cx - s * 0.07, cy], [cx - s * 0.16, cy + s * 0.18], [cx, cy + s * 0.22], [cx + s * 0.16, cy + s * 0.18]], 12);
  shape(P.red, x => x.ellipse(cx, cy + s * 0.47, s * 0.27, s * 0.085, 0, 0, T2), 9);
  c.strokeStyle = P.ink; line(c, [[cx - s * 0.25, cy + s * 0.47], [cx + s * 0.25, cy + s * 0.47]], 8);
  c.fillStyle = P.blue; disc(c, cx, cy - s * 0.66, s * 0.095);
  both(k => { c.fillStyle = P.red; disc(c, cx + k * s * 0.22, cy - s * 0.62, s * 0.055); c.fillStyle = P.blue; disc(c, cx + k * s * 0.38, cy - s * 0.54, s * 0.045); });

  // 땅과 물결
  const gy = H * 0.865;
  c.fillStyle = '#7a3a1e'; c.fillRect(0, gy, W, H - gy); c.strokeStyle = P.ink; line(c, [[0, gy], [W, gy]], 10);
  c.fillStyle = P.deep; c.fillRect(0, H * 0.895, W, H * 0.055);
  for (let i = 0; i < 46; i++) { c.strokeStyle = i % 2 ? P.teal : P.bone; spiral(c, (i + 0.5) * W / 46, H * 0.923, H * 0.021, 1.3, 7, Math.PI, 1); }

  // 공물을 든 사람. k=1 이면 오른쪽을 본다
  const bearer = (X, Y, S, k, o) => {
    const q = (x, y) => [X + k * x * S, Y + y * S], Q = a => a.map(p => q(...p));
    const feather = (x, y, len, w, a, col) => {
      const p = q(x, y), A = k > 0 ? a : Math.PI - a;
      c.fillStyle = P.ink; drop(c, ...p, (len + 0.016) * S, (w + 0.020) * S, A); c.fillStyle = col; drop(c, ...p, len * S, w * S, A);
      const e = f => [p[0] + Math.cos(A) * len * S * f, p[1] + Math.sin(A) * len * S * f];
      c.strokeStyle = P.ink; line(c, [e(0.15), e(0.92)], 4); c.fillStyle = P.gold; disc(c, ...e(0.80), w * S * 0.24);
    };
    for (let i = 0; i < 9; i++) feather(-0.02, -0.77, 0.34 - Math.abs(i - 3) * 0.016, 0.060, -Math.PI * (0.40 + i * 0.088), [P.green, P.teal, P.blue][i % 3]);
    for (let i = 0; i < 6; i++) feather(-0.02, -0.77, 0.19, 0.052, -Math.PI * (0.46 + i * 0.11), [P.red, P.ochre][i % 2]);
    shape(o.cape, polyPath(Q([[-0.10, -0.60], [-0.04, -0.60], [-0.06, -0.36], [-0.10, -0.06], [-0.26, -0.05], [-0.20, -0.34]])), 8);
    for (let i = 0; i < 4; i++) { c.strokeStyle = P.bone; line(c, Q([[-0.125 - i * 0.012, -0.46 + i * 0.105], [-0.075 - i * 0.004, -0.455 + i * 0.105]]), 9); }
    limb(Q([[-0.04, -0.33], [-0.09, -0.17], [-0.15, -0.035]]), 0.072 * S, o.skin2); limb(Q([[-0.15, -0.022], [-0.07, -0.018]]), 0.032 * S, o.skin2);
    limb(Q([[0.04, -0.33], [0.13, -0.18], [0.11, -0.035]]), 0.078 * S, o.skin); limb(Q([[0.11, -0.022], [0.20, -0.018]]), 0.034 * S, o.skin);
    c.strokeStyle = P.gold; line(c, Q([[0.080, -0.075], [0.148, -0.078]]), 15);
    limb(Q([[-0.07, -0.56], [-0.07, -0.43], [0.10, -0.42]]), 0.050 * S, o.skin2);
    shape(o.skin, polyPath(Q([[-0.12, -0.605], [0.10, -0.605], [0.078, -0.34], [-0.085, -0.34]])), 8);
    shape(o.cloth, polyPath(Q([[-0.105, -0.37], [0.10, -0.37], [0.155, -0.20], [-0.14, -0.19]])), 8);
    shape(P.bone, polyPath(Q([[0.02, -0.36], [0.10, -0.36], [0.135, -0.095], [0.065, -0.085]])), 7);
    for (let i = 0; i < 4; i++) { c.fillStyle = [P.red, P.blue][i % 2]; const e = q(0.066 + i * 0.011, -0.31 + i * 0.056); rr(c, e[0] - 0.024 * S, e[1] - 0.011 * S, 0.048 * S, 0.022 * S, 4); }
    const belt = Q([[-0.10, -0.362], [0.095, -0.362]]);
    c.strokeStyle = P.ink; line(c, belt, 0.046 * S); c.strokeStyle = P.gold; line(c, belt, 0.030 * S); g.strokeStyle = '#fff'; line(g, belt, 0.030 * S);
    const it = q(0.34, -0.645);
    if (o.item === 'bowl') {
      for (let i = 0; i < 5; i++) { const fx = it[0] + (i - 2) * 0.026 * S, a = -Math.PI / 2 + (i - 2) * 0.16, l = 0.17 - Math.abs(i - 2) * 0.03; c.fillStyle = P.ink; drop(c, fx, it[1], (l + 0.015) * S, 0.060 * S, a); c.fillStyle = i % 2 ? P.ochre : P.red; drop(c, fx, it[1], l * S, 0.045 * S, a); }
      shape(P.teal, x => { x.arc(it[0], it[1], 0.095 * S, 0, Math.PI); x.closePath(); }, 8); c.strokeStyle = P.bone; line(c, [[it[0] - 0.06 * S, it[1] + 0.035 * S], [it[0] + 0.06 * S, it[1] + 0.035 * S]], 8);
    } else if (o.item === 'maize') {
      for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i - 1) * 0.34; c.fillStyle = P.ink; drop(c, it[0], it[1] + 0.05 * S, 0.235 * S, 0.085 * S, a); c.fillStyle = i === 1 ? P.gold : P.green; drop(c, it[0], it[1] + 0.05 * S, 0.22 * S, 0.068 * S, a); }
    } else {
      for (let i = 0; i < 12; i++) { const a = i / 12 * T2, x = it[0] + Math.cos(a) * 0.072 * S, y = it[1] + Math.sin(a) * 0.072 * S; c.fillStyle = P.ink; drop(c, x, y, 0.066 * S, 0.045 * S, a); c.fillStyle = P.gold; drop(c, x, y, 0.055 * S, 0.030 * S, a); }
      c.fillStyle = P.ink; disc(c, ...it, 0.078 * S); c.fillStyle = P.gold; disc(c, ...it, 0.068 * S); g.fillStyle = '#fff'; disc(g, ...it, 0.068 * S); c.fillStyle = P.red; disc(c, ...it, 0.030 * S);
    }
    limb(Q([[0.07, -0.565], [0.18, -0.44], [0.285, -0.575]]), 0.056 * S, o.skin); c.strokeStyle = P.blue; line(c, Q([[0.235, -0.53], [0.262, -0.49]]), 20);
    limb(Q([[-0.008, -0.63], [0.0, -0.68]]), 0.06 * S, o.skin);
    shape(o.skin, polyPath(Q([[-0.075, -0.79], [0.055, -0.805], [0.128, -0.715], [0.092, -0.70], [0.100, -0.672], [0.060, -0.648], [-0.030, -0.655], [-0.082, -0.70]])), 8);
    const ey = q(0.050, -0.735); c.fillStyle = P.bone; c.beginPath(); c.ellipse(ey[0], ey[1], 0.022 * S, 0.011 * S, 0, 0, T2); c.fill(); c.fillStyle = P.ink; disc(c, ey[0] + k * 0.006 * S, ey[1], 0.009 * S);
    c.strokeStyle = P.ink; line(c, Q([[0.060, -0.682], [0.094, -0.684]]), 6); c.strokeStyle = P.red; line(c, Q([[0.030, -0.706], [0.070, -0.700]]), 8);
    const band = Q([[-0.085, -0.79], [0.068, -0.805]]); c.strokeStyle = P.ink; line(c, band, 0.052 * S); c.strokeStyle = P.gold; line(c, band, 0.035 * S);
    for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? P.red : P.blue; disc(c, ...q(-0.065 + i * 0.04, -0.793 - i * 0.004), 0.011 * S); }
    for (const [col, e] of [[P.ink, 0.036], [P.teal, 0.028], [P.bone, 0.012]]) { c.fillStyle = col; disc(c, ...q(-0.035, -0.712), e * S); }
    for (let i = 0; i < 8; i++) { const a = Math.PI * (0.05 + i * 0.128), e = q(-0.008 + Math.cos(a) * 0.098, -0.605 + Math.sin(a) * 0.072); c.fillStyle = P.ink; disc(c, ...e, 0.0205 * S); c.fillStyle = i % 2 ? P.teal : P.gold; disc(c, ...e, 0.0155 * S); }
  };
  const looks = [{ skin: P.skin, skin2: P.skin2, cloth: P.red, cape: P.blue, item: 'sun' }, { skin: '#8a3d22', skin2: '#6f2d1a', cloth: P.teal, cape: P.red, item: 'bowl' }, { skin: P.skin, skin2: P.skin2, cloth: P.ochre, cape: P.green, item: 'maize' }];
  both(k => [[1.93, 0], [2.55, 1]].forEach(([x, i]) => bearer(cx - k * x * m, gy - 4, 1.72 * m * (i ? 0.97 : 1), k, looks[(i + (k > 0 ? 0 : 1)) % 3])));

  // 밤하늘: 별과 달의 위상
  for (let i = 0; i < 90; i++) { const x = r() * W, y = H * (0.085 + r() * 0.22), z = 5 + r() * 11; if (Math.hypot(x - cx, y - cy) < 1.56 * m) continue; c.fillStyle = r() < 0.5 ? P.bone : P.gold; for (let k = 0; k < 4; k++) drop(c, x, y, z * 2, z * 0.8, k * Math.PI / 2); }
  both(k => { for (let i = 0; i < 4; i++) { const x = cx + k * (1.42 + i * 0.40) * m, y = H * (0.165 - i * 0.012), q = 0.088 * m; c.fillStyle = P.ink; disc(c, x, y, q + 7); c.fillStyle = P.bone; disc(c, x, y, q); c.fillStyle = '#123844'; if (i) disc(c, x + k * q * (1.25 - i * 0.42), y, q); } });
  // 테두리: 계단 무늬
  for (const [y, h] of [[0, 0.062], [0.952, 0.048]]) { c.fillStyle = P.red; c.fillRect(0, y * H, W, h * H); c.strokeStyle = P.bone; fret(c, 0, y * H + 0.008 * H, W, h * H - 0.016 * H, 44, 9); c.strokeStyle = P.ink; const e = y * H + (y ? 0 : h * H); line(c, [[0, e], [W, e]], 10); }
  return { color: c.canvas, gold: g.canvas };
}
