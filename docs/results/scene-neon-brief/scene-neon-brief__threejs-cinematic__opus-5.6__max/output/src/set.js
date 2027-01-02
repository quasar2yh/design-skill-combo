// The alley: twelve buildings, a noodle bar, a tangled utility pole and ten years of clutter.
// World: x across (walls at +-3), y up, the alley runs along -z and ends at a railing at z = -30.

import { Geo, M, cable } from './geo.js';
import { Faces, buildSigns, STEEL, DARK, RUBBER, WALL } from './signs.js';
import { paintWindows, paintPosters, paintVending, paintMenu, regionGain } from './atlas.js';
import { rng } from './util.js';

// texture layers
export const L = { FLAT: 0, TILE: 1, BRICK: 2, CONCRETE: 3, STUCCO: 4, SHUTTER: 5, RUST: 6, CLOTH: 7 };
const END = -30;

const GLASS = M(0x0b0f12, L.FLAT, 0.07, 0, { g: 0.25 });
const ALU = M(0x8a8d8e, L.FLAT, 0.36, 0.7, { g: 0.55 });
const BROWN = M(0x3a2a20, L.FLAT, 0.4, 0.4, { g: 0.5 });
const CONC = M(0x77756f, L.CONCRETE, 0.62, 0, { g: 0.7 });
const PVC = M(0x8d8b82, L.FLAT, 0.42, 0, { g: 0.7 });
const GASPIPE = M(0xa58a3c, L.FLAT, 0.42, 0.1, { g: 0.55 });
const DUCT = M(0x7f868a, L.RUST, 0.34, 0.8, { g: 0.5 });
const ACBODY = M(0xa9a89c, L.FLAT, 0.45, 0.05, { g: 0.8 });
const BLACK = M(0x050506, L.FLAT, 0.85, 0, { g: 0.1 });

const BUILDINGS = [
  { side: -1, a: 18, b: 7.2, fl: 4, l: L.BRICK, c: 0x8a5644, front: [['shutter', 0.4, 3.4], ['shutter', 3.9, 7.0], ['door', 7.6, 8.7]], seed: 1 },
  { side: -1, a: 7.2, b: 0.2, fl: 5, l: L.TILE, c: 0xa9a790, front: [['shutter', 0.5, 3.5], ['door', 4.0, 5.0], ['shutter', 5.3, 6.7]], seed: 22 },
  { side: -1, a: 0.2, b: -7.2, fl: 5, l: L.STUCCO, c: 0x74837d, front: [['wall', 0.2, 1.9], ['vend', 2.0, 4.0], ['inn', 4.4, 6.2]], seed: 3 },
  { side: -1, a: -7.2, b: -14.2, fl: 6, l: L.CONCRETE, c: 0x85878a, front: [['shutter', 0.5, 3.5], ['wall', 3.7, 4.5], ['glass', 4.6, 6.7]], seed: 14 },
  { side: -1, a: -14.2, b: -21, fl: 5, l: L.TILE, c: 0x8fa295, front: [['glass', 0.5, 3.6], ['door', 4.2, 5.2]], seed: 5 },
  { side: -1, a: -21, b: -30, fl: 6, l: L.BRICK, c: 0x6a463c, front: [['shutter', 0.6, 3.6], ['shutter', 4.0, 7.0], ['door', 7.6, 8.5]], seed: 6 },

  { side: 1, a: 18, b: 6, fl: 5, l: L.CONCRETE, c: 0x7f7a75, front: [['shutter', 0.6, 3.8], ['door', 4.6, 5.6], ['shutter', 6.2, 9.4]], seed: 7 },
  { side: 1, a: 6, b: -1.2, fl: 4, l: L.BRICK, c: 0x94503c, front: [['shutter', 0.3, 3.2], ['door', 3.5, 4.4], ['glass', 4.7, 6.8]], seed: 8 },
  { side: 1, a: -1.2, b: -7.4, fl: 6, l: L.TILE, c: 0x877a72, front: [['door', 0.5, 1.5], ['shutter', 1.8, 4.6], ['stair', 4.9, 6.0]], seed: 29 },
  { side: 1, a: -7.4, b: -13.6, fl: 4, l: L.STUCCO, c: 0x8f7a62, front: [['noodle', 0.9, 4.9]], seed: 10 },
  { side: 1, a: -13.6, b: -20.6, fl: 6, l: L.TILE, c: 0x9a877c, front: [['shutter', 0.5, 3.3], ['door', 3.8, 4.8], ['glass', 5.0, 6.7]], seed: 11 },
  { side: 1, a: -20.6, b: -30, fl: 5, l: L.CONCRETE, c: 0x77706a, front: [['shutter', 0.5, 3.5], ['shutter', 4.0, 7.0], ['door', 7.6, 8.6]], seed: 12 },
];

const H0 = 3.45, FH = 2.85;

export function buildSet(A) {
  const geo = new Geo(260000);
  const faces = new Faces();
  const sign = buildSigns(geo, faces, A);
  const emit = sign.emit, tops = sign.tops;
  const wins = paintWindows(A), posters = paintPosters(A), vend = paintVending(A), menu = paintMenu(A);
  const noren = A.alloc('noren', 260, 90);
  A.paint(noren, (g, w, h) => {
    g.fillStyle = '#7a1a10'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2dcb4';
    ['국', '수', '만', '두'].forEach((c, i) => A.glyph(g, 'dok', c, 12 + i * 65, 18, 42, 48, 0.5));
    g.fillStyle = '#2a0805'; for (let i = 1; i < 4; i++) g.fillRect(i * 65 - 2, 12, 4, h);
  });
  const wet = []; // extra drip points [x,y,z]
  const plumes = []; // steam sources for the volumetric pass

  for (const b of BUILDINGS) building(b);
  pole();
  cables();
  clutter();
  railing();
  return { geo, faces, emit, tops, wet, plumes, triangles: geo.triangles };

  // -------------------------------------------------------------------------------------------
  function building(s) {
    const R = rng(s.seed * 7919);
    const W = s.a - s.b, H = H0 + (s.fl - 1) * FH;
    const left = s.side < 0;
    const wall = M(s.c, s.l, s.l === L.TILE ? 0.3 : 0.62, 0, { g: 0.62, s: 1 });
    const trim = M(s.l === L.BRICK ? 0x6e6a62 : 0x5f625f, L.CONCRETE, 0.6, 0, { g: 0.8 });
    const P = (x, y, z) => (left ? [-WALL + z, y, s.a - x] : [WALL - z, y, s.b + x]);
    const ux = [0, 0, left ? -1 : 1], uy = [0, 1, 0];
    const rx = (x) => (left ? x : W - x); // give front lists in the same near-to-far order on both sides
    geo.push(left ? -WALL : WALL, 0, left ? s.a : s.b, left ? Math.PI / 2 : -Math.PI / 2);

    // ----- openings -----
    const open = [];
    const fronts = s.front.map(([k, a, b]) => { const p = rx(a), q = rx(b); return { k, x0: Math.min(p, q), x1: Math.max(p, q) }; });
    for (const f of fronts) {
      const h = { shutter: 2.45, door: 2.2, inn: 2.35, glass: 2.4, stair: 2.35, noodle: 2.5 }[f.k];
      if (h) open.push({ x0: f.x0, x1: f.x1, y0: 0, y1: h, d: f.k === 'noodle' || f.k === 'stair' ? 0 : 0.18, f });
    }
    const n = Math.max(2, Math.round(W / 2.35)), bw = W / n;
    const ribbon = s.seed % 4 === 1;
    for (let fl = 1; fl < s.fl; fl++) for (let i = 0; i < n; i++) {
      const y = H0 + (fl - 1) * FH;
      const ww = ribbon ? bw - 0.24 : 1.15 + 0.35 * R(), wh = ribbon ? 1.5 : 1.2 + 0.2 * R(), cx = (i + 0.5) * bw;
      if (R() < 0.08) continue;
      open.push({ x0: cx - ww / 2, x1: cx + ww / 2, y0: y + 0.88, y1: y + 0.88 + wh, d: 0.13, win: true, fl, i, cx });
    }

    // ----- wall skin with holes -----
    const xs = [...new Set([0, W, ...open.flatMap((o) => [o.x0, o.x1])])].sort((p, q) => p - q);
    const ys = [...new Set([0, H, ...open.flatMap((o) => [o.y0, o.y1])])].sort((p, q) => p - q);
    for (let j = 0; j < ys.length - 1; j++) {
      let run = -1;
      for (let i = 0; i < xs.length; i++) {
        const mx = i < xs.length - 1 ? (xs[i] + xs[i + 1]) / 2 : -1, my = (ys[j] + ys[j + 1]) / 2;
        const hole = i === xs.length - 1 || open.some((o) => mx > o.x0 && mx < o.x1 && my > o.y0 && my < o.y1);
        if (!hole && run < 0) run = i;
        if (hole && run >= 0) { geo.quad([xs[run], ys[j], 0], [xs[i], ys[j], 0], [xs[i], ys[j + 1], 0], [xs[run], ys[j + 1], 0], wall); run = -1; }
      }
    }
    // body behind the skin (keeps light from leaking through the block), returns and parapet
    geo.quad([0, 0, -4], [0, 0, 0], [0, H, 0], [0, H, -4], wall);
    geo.quad([W, 0, 0], [W, 0, -4], [W, H, -4], [W, H, 0], wall);
    geo.quad([0, H, 0], [W, H, 0], [W, H, -4], [0, H, -4], CONC);
    geo.box(W / 2, H + 0.3, -0.1, W, 0.6, 0.2, wall);
    geo.box(W / 2, H + 0.63, -0.08, W + 0.06, 0.08, 0.34, trim, { ch: 0.015 });
    for (let fl = 1; fl < s.fl; fl++) if (!ribbon || fl % 2) geo.box(W / 2, H0 + (fl - 1) * FH + 0.12, 0.03, W, 0.16, 0.1, trim, { skip: '-z' });
    geo.box(0.11, H / 2, 0.02, 0.22, H, 0.12, trim, { skip: '-z' });

    // ----- openings dressing -----
    for (const o of open) {
      const d = o.d, mt = trim;
      if (d) {
        geo.quad([o.x0, o.y0, 0], [o.x0, o.y0, -d], [o.x0, o.y1, -d], [o.x0, o.y1, 0], mt);
        geo.quad([o.x1, o.y0, -d], [o.x1, o.y0, 0], [o.x1, o.y1, 0], [o.x1, o.y1, -d], mt);
        geo.quad([o.x0, o.y1, -d], [o.x1, o.y1, -d], [o.x1, o.y1, 0], [o.x0, o.y1, 0], mt);
        if (o.y0 > 0) geo.quad([o.x0, o.y0, 0], [o.x1, o.y0, 0], [o.x1, o.y0, -d], [o.x0, o.y0, -d], mt);
      }
      if (o.win) windowUnit(o, R, P, ux, uy, s);
      else front(o, R, P, ux, uy, s);
    }

    // ----- pipes, conduits, ducts -----
    const px = R() < 0.5 ? 0.45 : W - 0.45;
    downpipe(px, H, R);
    if (W > 6.5) downpipe(W * (0.45 + 0.1 * R()), H, R);
    gas(W, R);
    if (s.fl >= 5) {
      const dx = W * (R() < 0.5 ? 0.3 : 0.68) + 0.1;
      const y0 = 3.2 + R() * 0.6;
      geo.box(dx, (y0 + H + 1) / 2, 0.24, 0.44, H + 1 - y0, 0.36, DUCT, { ch: 0.02 });
      for (let y = y0 + 0.5; y < H + 0.8; y += 1.15) geo.box(dx, y, 0.24, 0.5, 0.05, 0.42, DUCT);
      geo.box(dx, y0 - 0.16, 0.34, 0.52, 0.34, 0.56, DUCT, { ch: 0.03 });
    }
    // bundled cables clipped under the first floor band
    for (let k = 0; k < 5; k++) {
      const y = H0 - 0.02 - k * 0.035 - R() * 0.03, pts = [];
      const nseg = Math.round(W / 0.9);
      for (let i = 0; i <= nseg; i++) pts.push([(i / nseg) * W, y - (i % 2 ? 0.05 + R() * 0.09 : 0), 0.13 + k * 0.012]);
      geo.tube(smoothLine(pts, 3), 0.008 + R() * 0.008, 4, RUBBER, { caps: false });
    }
    for (let k = 0; k < 3; k++) {
      const x = R() * W, y0 = H0 - 0.1, y1 = H0 + R() * (H - H0);
      geo.tube(smoothLine([[x, y0, 0.13], [x + 0.1 * (R() - 0.5), (y0 + y1) / 2, 0.06], [x + 0.3 * (R() - 0.5), y1, 0.05]], 5), 0.009, 4, RUBBER, { caps: false });
    }
    // junction boxes and a camera that still watches
    for (let k = 0; k < 3; k++) { const x = 0.5 + R() * (W - 1), y = 3.3 + R() * 2.2; geo.box(x, y, 0.07, 0.22 + R() * 0.2, 0.28 + R() * 0.2, 0.14, R() < 0.5 ? STEEL : ACBODY, { ch: 0.012 }); }

    // ----- grafted capsule rooms: the city growing on the old block -----
    if (s.fl >= 5 && s.a < 8) {
      const k = 1 + (s.seed % 2);
      for (let i = 0; i < k; i++) capsule((i + 0.5 + 0.25 * R()) * (W / k), H0 + FH * (s.fl - 2.2 + i * 1.05) + 0.2, R, P, ux, uy);
    }

    // ----- roof -----
    if (R() < 0.8) {
      const x = W * (0.3 + 0.4 * R()), c = R() < 0.5 ? 0x2f5f86 : 0x8f8a3a;
      geo.lathe(x, H + 0.5, -1.5, [[0.8, 0], [0.86, 0.1], [0.86, 1.1], [0.7, 1.45], [0.2, 1.62], [0, 1.64]], 18, M(c, 0, 0.5, 0, { g: 0.7 }));
      for (const q of [-0.55, 0.55]) geo.box(x + q, H + 0.25, -1.0, 0.07, 0.6, 0.07, STEEL);
    }
    for (let k = 0; k < 3; k++) {
      const x = R() * W, h = 1.2 + R() * 2.6;
      geo.cyl([x, H + 0.5, -0.5], [x, H + 0.5 + h, -0.5], 0.015, 0.01, 4, STEEL);
      for (let j = 0; j < 4; j++) geo.cyl([x - 0.35 + j * 0.05, H + 0.4 + h - j * 0.13, -0.5], [x + 0.35 - j * 0.05, H + 0.4 + h - j * 0.13, -0.5], 0.007, 0.007, 3, STEEL, { caps: false });
    }
    geo.pop();
  }

  function windowUnit(o, R, P, ux, uy, s) {
    const w = o.x1 - o.x0, h = o.y1 - o.y0, cx = (o.x0 + o.x1) / 2, cy = (o.y0 + o.y1) / 2, z = -o.d + 0.03;
    const fr = s.seed % 3 === 0 ? BROWN : ALU, t = 0.045;
    geo.box(cx, o.y0 + t / 2, z + 0.02, w, t, 0.07, fr, { skip: '-z' }); geo.box(cx, o.y1 - t / 2, z + 0.02, w, t, 0.07, fr, { skip: '-z' });
    geo.box(o.x0 + t / 2, cy, z + 0.02, t, h, 0.07, fr, { skip: '-z' }); geo.box(o.x1 - t / 2, cy, z + 0.02, t, h, 0.07, fr, { skip: '-z' });
    geo.box(cx + 0.02, cy, z + 0.03, 0.06, h, 0.05, fr, { skip: '-z' });
    geo.box(cx, o.y0 - 0.03, 0.05, w + 0.14, 0.05, 0.16, CONC, { skip: '-z' }); // sill
    const q = R();
    const lit = q < 0.17;
    if (lit) {
      const k = R.int(0, wins.length - 1), r = wins[k], gain = 0.5 + 0.9 * R();
      const c = P(cx, cy, z);
      faces.quad(c, ux, uy, w, h, r, { type: 2, gain, param: R() });
      const nrm = ux[2] < 0 ? 1 : -1;
      emit.push({ c: [c[0] + nrm * 0.16, c[1], c[2]], ux, uy, w: w * 0.9, h: h * 0.9, rgb: regionGain(A, r, gain) });
    } else if (q > 0.93) {
      geo.box(cx, cy, z + 0.03, w * 0.98, h * 0.96, 0.03, M(0x54473a, L.RUST, 0.75, 0, { g: 0.9 }));
    } else geo.quad([o.x0, o.y0, z], [o.x1, o.y0, z], [o.x1, o.y1, z], [o.x0, o.y1, z], GLASS);

    if (o.fl <= 2 && R() < 0.34) { // burglar bars
      const bz = 0.1;
      for (let i = 0; i <= 10; i++) geo.box(o.x0 + (i / 10) * w, cy, bz, 0.013, h + 0.1, 0.013, ALU);
      for (const y of [o.y0 - 0.04, cy, o.y1 + 0.04]) geo.box(cx, y, bz, w + 0.04, 0.02, 0.02, ALU);
      for (const x of [o.x0, o.x1]) for (const y of [o.y0 - 0.04, o.y1 + 0.04]) geo.box(x, y, bz / 2, 0.02, 0.02, bz, ALU);
    }
    if (R() < 0.42) acUnit(cx + (R() - 0.5) * 0.5, o.y0 - 0.52, 0.06, R);
    if (R() < 0.3) { // small awning
      const y = o.y1 + 0.16, c = R.pick([0x2f4a46, 0x5a2a22, 0x3a4450]);
      const m = M(c, L.CLOTH, 0.45, 0, { g: 0.7 });
      geo.quad([o.x0 - 0.1, y - 0.2, 0.55], [o.x1 + 0.1, y - 0.2, 0.55], [o.x1 + 0.1, y + 0.1, 0.02], [o.x0 - 0.1, y + 0.1, 0.02], m);
      geo.quad([o.x0 - 0.1, y - 0.28, 0.55], [o.x1 + 0.1, y - 0.28, 0.55], [o.x1 + 0.1, y - 0.2, 0.55], [o.x0 - 0.1, y - 0.2, 0.55], m);
      geo.quad([o.x1 + 0.1, y - 0.21, 0.55], [o.x0 - 0.1, y - 0.21, 0.55], [o.x0 - 0.1, y + 0.09, 0.02], [o.x1 + 0.1, y + 0.09, 0.02], m);
    }
  }

  function acUnit(x, y, z, R) {
    const w = 0.82, h = 0.56, d = 0.3;
    geo.box(x, y, z + d / 2, w, h, d, ACBODY, { ch: 0.02 });
    const fx = x - 0.12, fz = z + d + 0.002;
    geo.cyl([fx, y, fz - 0.004], [fx, y, fz + 0.002], 0.215, 0.215, 20, BLACK, { cap0: false });
    for (const r of [0.215, 0.15, 0.085]) geo.tube(circ(fx, y, fz + 0.014, r, 18), 0.005, 4, STEEL, { closed: true });
    for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; geo.cyl([fx - Math.cos(a) * 0.215, y - Math.sin(a) * 0.215, fz + 0.016], [fx + Math.cos(a) * 0.215, y + Math.sin(a) * 0.215, fz + 0.016], 0.004, 0.004, 3, STEEL, { caps: false }); }
    for (let i = 0; i < 5; i++) geo.box(x + 0.27, y - 0.16 + i * 0.07, fz, 0.16, 0.02, 0.008, STEEL);
    for (const q of [-0.3, 0.3]) { geo.box(x + q, y - h / 2 - 0.02, z + d / 2, 0.035, 0.035, d + 0.1, STEEL); geo.cyl([x + q, y - h / 2 - 0.02, z + d], [x + q, y - h / 2 - 0.3, z - 0.03], 0.012, 0.012, 4, STEEL, { caps: false }); }
    geo.tube(smoothLine([[x + 0.4, y - 0.1, z + 0.1], [x + 0.52, y - 0.06, z + 0.06], [x + 0.56, y + 0.3, z - 0.02], [x + 0.5, y + 0.75, z - 0.04]], 4), 0.018, 5, M(0xb9b6aa, L.CLOTH, 0.6, 0, { g: 0.8 }), { caps: false });
    wet.push([x, y - h / 2, z + d]);
  }

  function downpipe(x, H, R) {
    const r = 0.05 + R() * 0.02, z = r + 0.05;
    geo.cyl([x, 0.25, z], [x, H + 0.1, z], r, r, 9, PVC, { caps: false });
    geo.tube(smoothLine([[x, 0.3, z], [x, 0.16, z + 0.02], [x + 0.02, 0.1, z + 0.18]], 4), r, 9, PVC);
    for (let y = 0.8; y < H; y += 1.9) geo.cyl([x, y, z], [x, y + 0.07, z], r + 0.012, r + 0.012, 9, STEEL);
  }

  function gas(W, R) {
    const y = 2.95 + R() * 0.2, z = 0.09;
    geo.cyl([0.3, y, z], [W - 0.3, y, z], 0.02, 0.02, 6, GASPIPE, { caps: false });
    for (let k = 0; k < 3; k++) {
      const x = 0.6 + R() * (W - 1.2);
      geo.cyl([x, y, z], [x, y + 2 + R() * 6, z], 0.017, 0.017, 6, GASPIPE, { caps: false });
      if (k < 2) { geo.cyl([x + 0.35, y, z], [x + 0.35, 1.5, z], 0.017, 0.017, 6, GASPIPE, { caps: false }); geo.box(x + 0.35, 1.55, 0.12, 0.2, 0.24, 0.16, M(0xb7b4a8, 0, 0.4, 0.1, { g: 0.7 }), { ch: 0.02 }); }
    }
  }

  function capsule(x, y, R, P, ux, uy) {
    const w = 2.1, h = 2.15, d = 1.05, body = M(0xa7aaa6, L.RUST, 0.36, 0.35, { g: 0.72 });
    geo.box(x, y, d / 2, w, h, d, body, { ch: 0.16 });
    geo.box(x, y - h / 2 - 0.05, d / 2, w * 0.7, 0.12, d * 0.8, DARK);
    for (const q of [-1, 1]) for (const k of [0.25, 0.75]) geo.box(x + q * w * 0.5, y + (k - 0.5) * h, d * 0.5, 0.05, 0.08, d * 0.7, STEEL);
    geo.cyl([x - 0.15, y + 0.12, d - 0.02], [x - 0.15, y + 0.12, d + 0.06], 0.62, 0.58, 30, DARK, { cap0: false, cap1: false });
    geo.tube(circ(x - 0.15, y + 0.12, d + 0.05, 0.6, 30), 0.03, 6, ALU, { closed: true });
    const lit = R() < 0.5, c = P(x - 0.15, y + 0.12, d + 0.012);
    if (lit) {
      const r = wins[R.pick([0, 3, 5])];
      faces.disc(c, ux, uy, 0.57, r, { type: 2, gain: 1.1 });
      const nrm = ux[2] < 0 ? 1 : -1;
      emit.push({ c: [c[0] + nrm * 0.1, c[1], c[2]], ux, uy, w: 0.95, h: 0.95, rgb: regionGain(A, r, 1.1) });
    } else geo.cyl([x - 0.15, y + 0.12, d], [x - 0.15, y + 0.12, d + 0.012], 0.57, 0.57, 30, GLASS, { cap0: false });
    geo.tube(smoothLine([[x + w * 0.38, y - h * 0.5, d * 0.6], [x + w * 0.42, y - h * 0.9, d * 0.5], [x + w * 0.3, y - h * 1.3, 0.1]], 5), 0.045, 7, RUBBER);
    geo.tube(smoothLine([[x + w * 0.28, y - h * 0.5, d * 0.5], [x + w * 0.3, y - h * 0.8, d * 0.4], [x + w * 0.1, y - h * 1.2, 0.08]], 5), 0.03, 6, RUBBER);
    wet.push([x - w * 0.4, y - h / 2, d], [x + w * 0.35, y - h / 2, d]);
  }

  // ----- ground floor fronts -----
  function front(o, R, P, ux, uy, s) {
    const f = o.f, w = o.x1 - o.x0, h = o.y1, cx = (o.x0 + o.x1) / 2, z = -o.d;
    const nrm = ux[2] < 0 ? 1 : -1;
    if (f.k === 'shutter') {
      const c = R.pick([0x6f7c78, 0x7b6a58, 0x5d6b78, 0x86837a]);
      geo.quad([o.x0, 0.05, z + 0.02], [o.x1, 0.05, z + 0.02], [o.x1, h - 0.26, z + 0.02], [o.x0, h - 0.26, z + 0.02], M(c, L.SHUTTER, 0.4, 0.5, { g: 0.8 }));
      geo.box(cx, 0.06, z + 0.05, w, 0.1, 0.06, STEEL, { ch: 0.01 });
      geo.box(cx, h - 0.14, 0.02, w + 0.06, 0.3, 0.3, M(c, L.RUST, 0.45, 0.5, { g: 0.8 }), { ch: 0.02 });
      for (const q of [o.x0 + 0.03, o.x1 - 0.03]) geo.box(q, h / 2, z + 0.06, 0.06, h, 0.09, STEEL);
      geo.box(cx, 0.24, z + 0.09, 0.22, 0.05, 0.05, ALU, { ch: 0.01 });
      for (let i = 0; i < 2; i++) if (R() < 0.75) { const r = R.pick(posters), k = 0.0031, px = o.x0 + 0.4 + R() * (w - 0.8); faces.quad(P(px, 1.2 + R() * 0.7, z + 0.032), ux, uy, r.w * k, r.h * k, r, { type: 3 }); }
    } else if (f.k === 'door') {
      const c = R.pick([0x3e5b55, 0x54483c, 0x5b3530]);
      geo.box(cx, h / 2, z + 0.02, w - 0.08, h - 0.05, 0.05, M(c, L.RUST, 0.42, 0.4, { g: 0.75 }), { ch: 0.01 });
      for (const q of [0.26, 0.66]) geo.box(cx, h * q, z + 0.05, w * 0.62, h * 0.28, 0.02, M(c, L.RUST, 0.42, 0.4, { g: 0.9 }), { ch: 0.008 });
      geo.cyl([cx + w * 0.34, 1.02, z + 0.05], [cx + w * 0.34, 1.02, z + 0.11], 0.03, 0.035, 10, ALU);
      geo.box(cx, 0.06, 0.16, w + 0.3, 0.14, 0.42, CONC, { ch: 0.02 });
      // caged lamp over the door
      const on = R() < 0.7, ly = h + 0.3;
      geo.cyl([cx, ly, 0.02], [cx, ly, 0.14], 0.05, 0.05, 8, STEEL);
      geo.lathe(cx, ly - 0.13, 0.17, [[0, 0], [0.04, 0.01], [0.052, 0.05], [0.045, 0.1], [0.03, 0.13]], 10, on ? M(0xffb060, 0, 0.3, 0, { e: 0.42, g: 0 }) : GLASS);
      for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.283; geo.tube([[cx + Math.cos(a) * 0.05, ly, 0.17 + Math.sin(a) * 0.05], [cx + Math.cos(a) * 0.072, ly - 0.07, 0.17 + Math.sin(a) * 0.072], [cx, ly - 0.16, 0.17]], 0.004, 3, STEEL, { caps: false }); }
      if (on) { const c0 = P(cx, ly - 0.2, 0.18); emit.push({ c: c0, ux: [1, 0, 0], uy: [0, 0, 1], w: 0.16, h: 0.16, rgb: [7, 3.3, 1.0] }, { c: P(cx, ly - 0.07, 0.27), ux, uy, w: 0.13, h: 0.13, rgb: [6, 2.8, 0.9] }); }
      if (R() < 0.8) { const r = posters[R.int(0, 2)], k = 0.0026; faces.quad(P(o.x0 - 0.35, 1.5 + R() * 0.25, 0.006), ux, uy, r.w * k, r.h * k, r, { type: 3 }); }
    } else if (f.k === 'glass') {
      geo.quad([o.x0, 0.5, z + 0.03], [o.x1, 0.5, z + 0.03], [o.x1, h, z + 0.03], [o.x0, h, z + 0.03], GLASS);
      geo.box(cx, 0.25, z + 0.05, w, 0.5, 0.08, M(0x4c524f, L.TILE, 0.3, 0, { g: 0.7 }));
      const nn = Math.max(2, Math.round(w / 0.9));
      for (let i = 0; i <= nn; i++) geo.box(o.x0 + (i / nn) * w, h / 2, z + 0.05, 0.05, h, 0.07, ALU);
      for (const y of [0.5, 2.0, h - 0.03]) geo.box(cx, y, z + 0.05, w, 0.05, 0.07, ALU);
      if (R() < 0.9) { const r = posters[2], k = 0.0034; faces.quad(P(o.x0 + w * 0.3, 1.45, z + 0.036), ux, uy, r.w * k, r.h * k, r, { type: 3 }); }
    } else if (f.k === 'stair') {
      // a stair going up into the dark
      for (let i = 0; i < 9; i++) geo.box(cx, 0.1 + i * 0.19, -0.14 - i * 0.28, w, 0.2, 0.28, CONC);
      geo.quad([o.x0, 0, 0], [o.x0, 0, -2.6], [o.x0, h, -2.6], [o.x0, h, 0], M(0x5d5a52, L.TILE, 0.3, 0, { g: 0.9 }));
      geo.quad([o.x1, 0, -2.6], [o.x1, 0, 0], [o.x1, h, 0], [o.x1, h, -2.6], M(0x5d5a52, L.TILE, 0.3, 0, { g: 0.9 }));
      geo.quad([o.x0, h, -2.6], [o.x1, h, -2.6], [o.x1, h, 0], [o.x0, h, 0], CONC);
      geo.quad([o.x0, 0, -2.6], [o.x1, 0, -2.6], [o.x1, h, -2.6], [o.x0, h, -2.6], BLACK);
      const c0 = P(cx, h - 0.06, -0.9);
      faces.quad(c0, [1, 0, 0], [0, 0, 1], 0.5, 0.08, wins[4], { type: 2, gain: 4, flick: 7 });
      emit.push({ c: [c0[0], c0[1] - 0.02, c0[2]], ux: [1, 0, 0], uy: [0, 0, 1], w: 0.5, h: 0.12, rgb: [2.2, 3.0, 2.5] });
    } else if (f.k === 'inn') {
      // the inn: frosted lit door, nobody at the desk
      const r = wins[0];
      for (const q of [0.25, 0.75]) {
        const x = o.x0 + w * q, c = P(x, 1.2, z + 0.03);
        faces.quad(c, ux, uy, w * 0.44, 2.0, r, { type: 2, gain: 0.85, param: 0.3 });
      }
      emit.push({ c: P(cx, 1.2, 0.03), ux, uy, w: w * 0.85, h: 1.9, rgb: regionGain(A, r, 0.85) });
      for (const q of [0, 0.5, 1]) geo.box(o.x0 + w * q, h / 2, z + 0.06, 0.07, h, 0.08, BROWN);
      for (const y of [0.12, 2.24]) geo.box(cx, y, z + 0.06, w, 0.08, 0.08, BROWN);
      for (const q of [0.45, 0.55]) geo.cyl([o.x0 + w * q, 0.85, z + 0.13], [o.x0 + w * q, 1.55, z + 0.13], 0.014, 0.014, 6, ALU);
      geo.box(cx, 0.08, 0.3, w + 0.5, 0.16, 0.7, CONC, { ch: 0.02 });
      geo.box(cx, h + 0.12, 0.35, w + 0.6, 0.09, 0.8, M(0x3c4644, L.CONCRETE, 0.5, 0, { g: 0.8 }), { ch: 0.015 });
      wet.push([o.x0 - 0.2, h + 0.07, 0.75], [cx, h + 0.07, 0.75], [o.x1 + 0.2, h + 0.07, 0.75]);
    } else if (f.k === 'noodle') noodleBar(o, R, P, ux, uy);
    if (f.k === 'vend' || f.k === 'wall') return;
  }

  function noodleBar(o, R, P, ux, uy) {
    const w = o.x1 - o.x0, cx = (o.x0 + o.x1) / 2, h = o.y1, D = 2.5;
    const wood = M(0x6a4428, L.FLAT, 0.5, 0, { g: 0.6 }), warm = M(0xa98a62, L.STUCCO, 0.6, 0, { g: 0.6 });
    geo.quad([o.x0, 0, 0], [o.x0, 0, -D], [o.x0, h, -D], [o.x0, h, 0], warm);
    geo.quad([o.x1, 0, -D], [o.x1, 0, 0], [o.x1, h, 0], [o.x1, h, -D], warm);
    geo.quad([o.x0, h, -D], [o.x1, h, -D], [o.x1, h, 0], [o.x0, h, 0], warm);
    geo.quad([o.x0, 0.06, 0], [o.x1, 0.06, 0], [o.x1, 0.06, -D], [o.x0, 0.06, -D], CONC);
    geo.quad([o.x0, 0, -D], [o.x1, 0, -D], [o.x1, h, -D], [o.x0, h, -D], warm);
    faces.quad(P(cx, 1.55, -D + 0.03), ux, uy, w * 0.94, 1.6, menu, { type: 0, gain: 1.1 });
    emit.push({ c: P(cx, 1.5, -D + 0.1), ux, uy, w: w * 0.9, h: 1.4, rgb: regionGain(A, menu, 1.1) });
    geo.box(cx, 0.5, -0.45, w - 0.1, 0.92, 0.5, wood, { ch: 0.015 }); geo.box(cx, 0.99, -0.42, w, 0.06, 0.66, M(0x8a5c34, 0, 0.35, 0, { g: 0.4 }), { ch: 0.012 });
    for (let i = 0; i < 4; i++) {
      const x = o.x0 + 0.5 + i * (w - 1) / 3;
      // enamel lamps
      geo.cyl([x, h, -0.55], [x, 1.98, -0.55], 0.006, 0.006, 3, RUBBER, { caps: false });
      geo.lathe(x, 1.8, -0.55, [[0.17, 0], [0.1, 0.1], [0.04, 0.17], [0, 0.19]], 14, M(0x6c1d12, 0, 0.3, 0.2, { g: 0.3 }));
      geo.lathe(x, 1.77, -0.55, [[0, 0], [0.05, 0.015], [0.06, 0.05], [0.03, 0.09]], 10, M(0xffc27a, 0, 0.3, 0, { e: 0.8, g: 0 }));
      emit.push({ c: P(x, 1.775, -0.55), ux: [1, 0, 0], uy: [0, 0, 1], w: 0.26, h: 0.26, rgb: [15, 7.6, 2.7] });
      // empty stools
      geo.cyl([x + 0.1, 0.42, 0.32], [x + 0.1, 0.48, 0.32], 0.16, 0.17, 14, M(0xa8281c, 0, 0.35, 0, { g: 0.4 }));
      for (let k = 0; k < 4; k++) { const a = k * 1.57 + 0.78; geo.cyl([x + 0.1 + Math.cos(a) * 0.17, 0, 0.32 + Math.sin(a) * 0.17], [x + 0.1 + Math.cos(a) * 0.11, 0.43, 0.32 + Math.sin(a) * 0.11], 0.012, 0.012, 5, STEEL); }
    }
    // stock pot, bowls, bottles
    geo.lathe(o.x0 + w * 0.3, 1.02, -0.62, [[0.0, 0], [0.24, 0], [0.25, 0.3], [0.27, 0.32], [0.24, 0.32], [0.23, 0.26], [0, 0.26]], 18, ALU);
    for (let i = 0; i < 6; i++) geo.lathe(o.x0 + w * 0.55 + i * 0.16, 1.02, -0.5 - (i % 2) * 0.14, [[0.0, 0], [0.035, 0], [0.075, 0.07], [0.07, 0.07], [0.03, 0.01]], 10, M(0xcfd2cc, 0, 0.2, 0, { g: 0.2 }));
    // printed curtain and tarpaulin awning
    faces.quad(P(cx, h - 0.27, 0.02), ux, uy, w * 0.98, 0.5, noren, { type: 3, param: 0.5 });
    const tarp = M(0xb4551c, L.CLOTH, 0.42, 0, { g: 0.5, e: 0.006 });
    const y = h + 0.1;
    for (const sgn of [1, -1]) {
      const q = [[o.x0 - 0.25, y - 0.18, 1.0], [o.x1 + 0.25, y - 0.18, 1.0], [o.x1 + 0.25, y + 0.14, 0.02], [o.x0 - 0.25, y + 0.14, 0.02]];
      if (sgn > 0) geo.quad(...q, tarp); else geo.quad(...q.map(([a, b, c]) => [a, b - 0.012, c]).reverse(), tarp);
    }
    for (let i = 0; i < 9; i++) { const x = o.x0 - 0.25 + (i + 0.5) * (w + 0.5) / 9; geo.box(x, y - 0.25, 1.0, (w + 0.5) / 9 - 0.02, 0.14, 0.006, i % 2 ? tarp : M(0xc9b48c, L.CLOTH, 0.5, 0, { g: 0.6 })); }
    for (const x of [o.x0 - 0.2, o.x1 + 0.2]) geo.cyl([x, y - 0.18, 0.98], [x, y - 0.5, 0.02], 0.012, 0.012, 4, STEEL);
    for (let i = 0; i < 7; i++) wet.push([o.x0 - 0.2 + i * (w + 0.4) / 6, y - 0.32, 1.0]);
    const p = P(o.x0 + w * 0.3, 1.4, -0.5), v = P(o.x0 + w * 0.3, 2.4, 0.75);
    plumes.push({ p, v, r: 0.3, k: 1.0 });
    // exhaust hood outside
    geo.box(o.x0 + 0.6, h + 0.75, 0.3, 0.5, 0.5, 0.6, DUCT, { ch: 0.03 });
    geo.cyl([o.x0 + 0.6, h + 0.9, 0.3], [o.x0 + 0.6, h + 5.4, 0.22], 0.15, 0.15, 12, DUCT);
    for (let i = 0; i < 5; i++) geo.cyl([o.x0 + 0.6, h + 1.3 + i, 0.27], [o.x0 + 0.6, h + 1.38 + i, 0.27], 0.17, 0.17, 12, STEEL);
  }

  // -------------------------------------------------------------------------------------------
  function pole() {
    const x = 2.42, z = -6.75, H = 9.6;
    geo.cyl([x, 0, z], [x, H, z], 0.17, 0.115, 14, M(0x85827a, L.CONCRETE, 0.55, 0, { g: 0.7 }));
    for (let i = 0; i < 7; i++) geo.cyl([x, 0.45 + i * 0.2, z], [x, 0.65 + i * 0.2, z], 0.178, 0.177, 14, M(i % 2 ? 0x14130f : 0xa67f10, 0, 0.45, 0, { g: 0.7 }), { caps: false });
    const r = posters[1]; faces.quad([x - 0.02, 2.2, z + 0.178], [1, 0, 0], [0, 1, 0], 0.26, 0.36, r, { type: 3 });
    faces.quad([x, 2.66, z + 0.18], [1, 0, 0], [0, 1, 0], 0.27, 0.2, posters[3], { type: 3 });
    for (let i = 0; i < 9; i++) geo.cyl([x, 2.9 + i * 0.62, z + (i % 2 ? 0.14 : -0.14)], [x, 2.9 + i * 0.62, z + (i % 2 ? 0.34 : -0.34)], 0.012, 0.012, 5, STEEL);
    for (const y of [9.1, 8.2]) {
      geo.box(x - 0.25, y, z, 1.7, 0.09, 0.09, STEEL);
      for (let i = 0; i < 4; i++) geo.lathe(x - 0.95 + i * 0.47, y + 0.045, z, [[0.02, 0], [0.05, 0.03], [0.03, 0.06], [0.055, 0.09], [0.03, 0.12], [0.02, 0.17]], 8, M(0x8f8a80, 0, 0.2, 0, { g: 0.3 }));
    }
    for (const [dx, dz] of [[-0.42, 0.1], [0.02, 0.45]]) { // transformers
      geo.lathe(x + dx, 6.9, z + dz, [[0.0, 0], [0.22, 0.02], [0.25, 0.08], [0.25, 0.72], [0.22, 0.8], [0.1, 0.84], [0, 0.86]], 16, M(0x6d7272, L.RUST, 0.42, 0.5, { g: 0.7 }));
      for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; geo.box(x + dx + Math.cos(a) * 0.27, 7.26, z + dz + Math.sin(a) * 0.27, 0.05, 0.5, 0.05, STEEL); }
      geo.lathe(x + dx, 7.74, z + dz, [[0.04, 0], [0.06, 0.04], [0.03, 0.08], [0.05, 0.12], [0.02, 0.2]], 8, M(0x6a3324, 0, 0.15, 0, { g: 0.2 }));
    }
    geo.box(x - 0.1, 5.6, z + 0.26, 0.5, 0.7, 0.26, ACBODY, { ch: 0.02 }); geo.box(x + 0.05, 4.5, z + 0.24, 0.34, 0.44, 0.2, STEEL, { ch: 0.015 });
    // cable coils
    const R = rng(311);
    for (let k = 0; k < 9; k++) {
      const c = [x - 0.14 - R() * 0.16, 5.0 + R() * 3.0, z + 0.2 + R() * 0.14], rr = 0.16 + R() * 0.2, pts = [];
      for (let i = 0; i < 34; i++) { const a = i * 0.39; pts.push([c[0] + Math.cos(a) * rr * (0.9 + 0.1 * Math.sin(i)), c[1] + Math.sin(a) * rr * 1.15, c[2] + i * 0.002 + 0.02 * Math.sin(i * 1.7)]); }
      geo.tube(pts, 0.008, 4, RUBBER, { caps: false });
    }
  }

  function cables() {
    const R = rng(808), px = 2.35, pz = -6.75;
    const run = (a, b, s, r, n = 18) => geo.tube(cable(a, b, s, n), r, 5, RUBBER, { caps: false });
    // fans of wire from the pole to both walls and down the alley
    for (let i = 0; i < 16; i++) { const up = i % 2; run([px - R() * 0.5, up ? 9.5 + R() * 0.4 : 5.2 + R() * 0.8, pz], [-3, up ? 10.4 + R() * 3.2 : 4.3 + R() * 1.4, pz + (R() - 0.5) * (up ? 22 : 13)], up ? 0.2 : 0.2 + R() * 0.3, 0.008 + R() * 0.011); }
    for (let i = 0; i < 12; i++) run([px - R() * 0.5, 7.8 + R() * 1.4, pz], [3 - R() * 0.5, 7.2 + R() * 3.4, (i % 2 ? 9 : -29) + R() * 4], 0.5 + R() * 0.8, 0.008 + R() * 0.01, 24);
    for (let i = 0; i < 20; i++) { const z = 9 - R() * 38, up = i % 3, y = up ? 10.2 + R() * 4.5 : 4.9 + R() * 0.9; if (!up && z > 1) continue; run([-3, y, z], [3, y + (R() - 0.5) * (up ? 1.4 : 0.6), z + (R() - 0.5) * 6], up ? 0.15 + R() * 0.5 : 0.2 + R() * 0.3, 0.007 + R() * 0.012); }
    // one thick retrofit conduit crossing high up
    for (const [z, y] of [[-12.6, 10.6], [3.4, 11.4]]) {
      geo.cyl([-3, y, z], [3, y + 0.15, z], 0.2, 0.2, 12, DUCT, { caps: false });
      for (let i = 0; i < 7; i++) geo.cyl([-2.8 + i * 0.93, y + 0.02 * i, z], [-2.72 + i * 0.93, y + 0.02 * i, z], 0.235, 0.235, 12, STEEL);
      geo.cyl([-3, y - 0.34, z + 0.1], [3, y - 0.2, z + 0.1], 0.07, 0.07, 8, STEEL, { caps: false });
    }
  }

  function clutter() {
    const R = rng(5150);
    // LPG cylinders
    for (const [x, z] of [[-2.72, -0.45], [-2.7, -0.92], [2.7, -14.1], [2.72, 5.3], [-2.72, -15.9]]) {
      geo.lathe(x, 0.02, z, [[0.14, 0], [0.155, 0.03], [0.155, 0.95], [0.12, 1.06], [0.05, 1.12], [0.045, 1.18]], 16, M(0x7d8288, L.RUST, 0.4, 0.35, { g: 0.7 }));
      geo.tube(circ3(x, 1.16, z, 0.11, 14), 0.012, 5, STEEL, { closed: true });
      geo.tube(smoothLine([[x, 1.2, z], [x, 1.45, z], [x + Math.sign(x) * 0.25, 1.5, z]], 4), 0.012, 5, M(0xa4481a, 0, 0.4, 0), { caps: false });
    }
    // plastic crates
    const crate = (x, y, z, ry, c) => {
      geo.push(x, y, z, ry);
      const m = M(c, 0, 0.42, 0, { g: 0.6 }), w = 0.46, d = 0.34, h = 0.28, t = 0.018;
      geo.box(0, 0.02, 0, w, 0.03, d, m);
      for (const s of [-1, 1]) {
        for (const y2 of [0.05, 0.15, 0.25]) { geo.box(0, y2, (s * d) / 2, w, 0.05, t, m); geo.box((s * w) / 2, y2, 0, t, 0.05, d, m); }
        for (const q of [-0.45, -0.15, 0.15, 0.45]) geo.box(q * w, h / 2, (s * d) / 2, 0.03, h, t * 1.4, m);
        for (const q of [-0.42, 0, 0.42]) geo.box((s * w) / 2, h / 2, q * d, t * 1.4, h, 0.03, m);
      }
      geo.pop();
    };
    const G = 0x1c6a45, B = 0x1d4f8c, O = 0xa8431a;
    for (const [x, z, n, ry] of [[2.55, -7.95, 4, 0.1], [2.1, -8.1, 2, -0.3], [2.62, 1.9, 3, 0.05], [-2.6, -8.9, 4, 0.06], [-2.55, -9.45, 2, 0.4], [2.6, -21.2, 3, 0], [-2.58, 5.9, 3, 0.1]]) for (let i = 0; i < n; i++) crate(x + (R() - 0.5) * 0.04, i * 0.285, z + (R() - 0.5) * 0.04, ry + (R() - 0.5) * 0.12, R.pick([G, G, B, O]));
    // rubbish bags
    const bag = (x, z, s) => {
      const prof = []; for (let i = 0; i <= 9; i++) { const t = i / 9; prof.push([s * (0.32 * Math.sin(Math.min(1, t * 1.12) * Math.PI * 0.94 + 0.12) + 0.02) * (1 + 0.12 * Math.sin(i * 2.3 + x * 9)), s * t * 0.62]); }
      geo.push(x, 0, z, R() * 6, (R() - 0.5) * 0.3, (R() - 0.5) * 0.3); geo.lathe(0, 0, 0, prof, 13, M(R() < 0.3 ? 0x8a8f8a : 0x0d0f12, L.CLOTH, 0.22, 0, { g: 0.2 })); geo.pop();
    };
    for (const [x, z] of [[-2.5, 1.2], [-2.2, 1.55], [-2.62, 1.75], [2.5, -5.9], [2.2, -5.6], [2.64, -5.4], [-2.55, -13.4], [-2.2, -13.7], [2.5, -20.3], [2.3, -24.4], [-2.5, -22.6]]) bag(x, z, 0.8 + R() * 0.5);
    // vending machines
    for (const [z, k] of [[-2.15, 1], [-3.05, 0.0]]) {
      const x = -2.62;
      geo.box(x, 0.98, z, 0.72, 1.86, 0.82, M(k ? 0xb7c4c6 : 0x9a2a20, L.FLAT, 0.34, 0.2, { g: 0.6 }), { ch: 0.02 });
      if (k) {
        faces.quad([x + 0.364, 1.0, z], [0, 0, -1], [0, 1, 0], 0.76, 1.76, vend, { gain: 1.7 });
        emit.push({ c: [x + 0.4, 1.25, z], ux: [0, 0, -1], uy: [0, 1, 0], w: 0.74, h: 1.2, rgb: regionGain(A, vend, 1.7).map((v) => v * 1.25) });
      } else geo.quad([x + 0.364, 0.15, z + 0.38], [x + 0.364, 0.15, z - 0.38], [x + 0.364, 1.85, z - 0.38], [x + 0.364, 1.85, z + 0.38], GLASS);
    }
    // ground AC units and ducts
    geo.push(-3, 0, -10.9, Math.PI / 2); acUnit(0, 0.5, 0.08, R); acUnit(0, 1.16, 0.08, R); geo.pop();
    geo.push(3, 0, 0.9, -Math.PI / 2); acUnit(0, 0.45, 0.08, R); geo.pop();
    geo.push(3, 0, -16.9, -Math.PI / 2); acUnit(0, 0.5, 0.08, R); acUnit(0.95, 0.5, 0.08, R); geo.pop();
    // folded plastic chairs, cone, bucket, umbrella nobody took
    for (const [x, z, c] of [[1.95, 4.1, 0xa8401c], [-1.95, -6.9, 0xa8401c]]) { geo.lathe(x, 0.0, z, [[0.19, 0], [0.19, 0.03], [0.12, 0.04], [0.03, 0.62], [0, 0.64]], 14, M(c, 0, 0.4, 0, { g: 0.6 })); geo.lathe(x, 0.0, z, [[0.098, 0.2], [0.072, 0.34]], 14, M(0xd0cec4, 0, 0.3, 0, { g: 0.5 })); }
    geo.lathe(-2.3, 0, -6.55, [[0.12, 0], [0.15, 0.28], [0.16, 0.29], [0.14, 0.28], [0.11, 0.05], [0, 0.05]], 14, M(0x2b5d8c, 0, 0.35, 0, { g: 0.5 }));
    // stone bollards at the end
    for (const x of [-1.5, 0, 1.5]) geo.lathe(x, 0, END + 1.2, [[0.11, 0], [0.11, 0.72], [0.08, 0.8], [0, 0.82]], 14, CONC);
    // a parked delivery robot, hazard light still breathing
    geo.push(-2.15, 0, 3.0, 0.5);
    geo.box(0, 0.42, 0, 0.5, 0.5, 0.66, M(0xb9bdb8, 0, 0.3, 0.1, { g: 0.6 }), { ch: 0.06 }); geo.box(0, 0.7, 0, 0.44, 0.07, 0.6, DARK, { ch: 0.02 });
    for (const sx of [-1, 1]) for (const q of [-0.22, 0, 0.22]) geo.cyl([sx * 0.22, 0.12, q], [sx * 0.3, 0.12, q], 0.115, 0.115, 14, RUBBER);
    geo.cyl([0.18, 0.74, -0.24], [0.18, 1.15, -0.24], 0.008, 0.008, 4, STEEL);
    geo.pop();
    plumes.push({ p: [-1.25, 0.0, -2.9], v: [-0.75, 3.4, -4.2], r: 0.36, k: 1.5 }, { p: [1.3, 0.0, -19.5], v: [1.6, 3.4, -20.6], r: 0.4, k: 1.0 }, { p: [-2.6, 3.0, -12.5], v: [-1.4, 4.6, -13.6], r: 0.28, k: 0.8 });
  }

  function railing() {
    for (let i = 0; i <= 14; i++) geo.cyl([-3.2 + i * 0.457, 0, END], [-3.2 + i * 0.457, 1.08, END], 0.016, 0.016, 5, STEEL);
    for (const y of [1.08, 0.56, 0.1]) geo.cyl([-3.3, y, END], [3.3, y, END], 0.026, 0.026, 7, STEEL);
    geo.box(0, -0.4, END - 0.2, 8, 0.9, 0.4, CONC);
  }

  function circ(cx, cy, z, r, n) { return Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * 6.2832) * r, cy + Math.sin((i / n) * 6.2832) * r, z]); }
  function circ3(cx, y, cz, r, n) { return Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * 6.2832) * r, y, cz + Math.sin((i / n) * 6.2832) * r]); }
}

// Catmull-Rom through a few control points.
export function smoothLine(p, sub = 4) {
  const out = [], n = p.length;
  for (let i = 0; i < n - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(n - 1, i + 2)];
    for (let k = 0; k < sub; k++) {
      const t = k / sub, t2 = t * t, t3 = t2 * t;
      out.push([0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
    }
  }
  out.push(p[n - 1]);
  return out;
}
