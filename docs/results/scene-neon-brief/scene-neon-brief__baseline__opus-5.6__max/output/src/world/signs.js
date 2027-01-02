// 간판의 입체 부분: 틀, 네온관, 아크릴 면, 전광판, 전단지. DOM 없이 돌아간다.
// 면에 칠할 그림은 atlas.js 가 같은 슬롯 정보를 받아 그린다.
import { Builder, M, xf, fillet, v3, catenary } from '../core/geom.js';
import { syllable, ICON } from '../core/hangul.js';
import { contours } from '../core/glyphs.js';
import { rng, lerp } from '../core/rng.js';
import { SIGNS, COL, BUILDINGS, wallX, POSTERS, BILLBOARD } from './layout.js';

export const ATLAS_W = 4096;
export const ATLAS_H = 2048;
export const M_ATLAS = 8; // 정적 셰이더에서 "아틀라스를 반사색으로" 쓰라는 층 번호

const STEEL = { m: M.METAL, c: [0.3, 0.31, 0.32], metal: 0.55, rough: 0.9 };
const FRAME = { m: M.METAL, c: [0.09, 0.095, 0.1], metal: 0.45, rough: 0.9 };

// 간판 평면 위의 네온 획. 원점은 간판 중심, x 오른쪽, y 위.
export function signStrokes(s) {
  const out = [];
  const put = (st, cx, cy, size, col, rad, part) => {
    for (const k of st) {
      let p = k.p.map(([x, y]) => [cx + (x - 0.5) * size, cy - (y - 0.5) * size, 0]);
      if (!k.round) p = fillet(p, size * 0.075, k.closed, 3);
      out.push({ p, closed: !!k.closed, col, rad, part });
    }
  };
  const ic = COL[s.ic || s.c], tc = COL[s.c];
  if (!s.text) {
    put(ICON[s.icon](), 0, 0, Math.min(s.w, s.h) * 0.74, ic, 0.012, 1);
    return out;
  }
  const rows = s.rows ? s.text.split('/') : null;
  if (rows) {
    const ch = (s.h * 0.86) / rows.length;
    rows.forEach((t, j) => {
      const n = t.length, cw = (s.w * 0.84) / n, size = Math.min(cw * 0.9, ch * 0.86);
      [...t].forEach((c, i) => put(syllable(c), (i - (n - 1) / 2) * cw, ((rows.length - 1) / 2 - j) * ch, size, j ? COL.green : COL.ice, 0.011, j + 1));
    });
    return out;
  }
  const n = s.text.length;
  const ih = s.icon ? s.w * 0.86 : 0;
  const room = s.h - ih - 0.2;
  const ch = room / n;
  const size = Math.min(s.w * 0.74, ch * 0.9);
  let y = s.h / 2 - 0.1;
  if (s.icon) {
    put(ICON[s.icon](), 0, y - ih / 2, s.w * 0.66, ic, 0.012, 2);
    y -= ih;
  }
  [...s.text].forEach((c, i) => {
    const cy = y - ch * (i + 0.5);
    if (s.stroke) put(syllable(c), 0, cy, size, tc, 0.0145, 1);
    else {
      const cs = contours(s.font, c, 3);
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      for (const q of cs) for (const [a, b] of q) { x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
      const k = size / Math.max(x1 - x0, y1 - y0);
      for (const q of cs) {
        const p = q.map(([a, b]) => [(a - (x0 + x1) / 2) * k, cy + (b - (y0 + y1) / 2) * k, 0]);
        out.push({ p: fillet(p, size * 0.03, true, 1), closed: true, col: tc, rad: 0.0085, part: 1, contour: true });
      }
    }
  });
  return out;
}

function pack(slots) {
  // 선반 채우기: 큰 것부터
  const order = slots.slice().sort((a, b) => b.ph - a.ph);
  let x = 0, y = 0, row = 0;
  const pad = 6;
  for (const s of order) {
    if (x + s.pw + pad > ATLAS_W) { x = 0; y += row + pad; row = 0; }
    s.x = x + 2; s.y = y + 2;
    x += s.pw + pad;
    row = Math.max(row, s.ph);
  }
  const used = y + row;
  if (used > ATLAS_H) throw new Error(`아틀라스 초과 ${used}`);
  for (const s of slots) {
    s.uv = [(s.x + 1) / ATLAS_W, 1 - (s.y + s.ph - 1) / ATLAS_H, (s.x + s.pw - 1) / ATLAS_W, 1 - (s.y + 1) / ATLAS_H];
  }
  return used;
}

export function buildSigns(B) {
  const F = new Builder(1 << 10); // 빛나는 면
  const N = new Builder(1 << 17); // 네온관
  const lights = [];
  const slots = [];
  const drips = [];
  const R = rng(4242);

  const density = (z) => (z > -9 ? 250 : z > -16 ? 190 : z > -28 ? 130 : 84);
  const slot = (kind, ref, w, h, d) => {
    const s = { kind, ref, w, h, pw: Math.max(8, Math.round(w * d)), ph: Math.max(8, Math.round(h * d)), d };
    slots.push(s);
    return s;
  };

  // 슬롯을 먼저 모두 정하고 나서 면을 만든다 (UV 가 필요해서)
  const jobs = [];
  const face = (sl, pts, idx, k, o = {}) => jobs.push(() => {
    const [u0, v0, u1, v1] = sl.uv;
    const b = o.target || F;
    b.quad(pts[0], pts[1], pts[2], pts[3], o.target ? o.mat : { c: [1, 1, 1], m: idx, metal: 0, glow: Math.min(1, k / 2), rough: o.kind || 0 }, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
  });

  SIGNS.forEach((s, idx) => {
    s.idx = idx;
    const wx = wallX(s.s, s.z);
    const col = COL[s.c];
    const near = s.z > -20;
    if (s.kind === 'wall') {
      // 벽면 가로 간판: 골목 안쪽(∓x)을 본다
      const x = s.s * wx, d = 0.16;
      const y0 = s.y, y1 = s.y + s.h, z0 = s.z + s.w / 2, z1 = s.z - s.w / 2;
      const xf0 = x - s.s * d;
      B.box(x, y0, z0, xf0, y1, z1, { ...FRAME, bevel: 0.012 });
      const q = s.s < 0
        ? [[xf0 + 0.003, y0 + 0.03, z0 - 0.03], [xf0 + 0.003, y0 + 0.03, z1 + 0.03], [xf0 + 0.003, y1 - 0.03, z1 + 0.03], [xf0 + 0.003, y1 - 0.03, z0 - 0.03]]
        : [[xf0 - 0.003, y0 + 0.03, z1 + 0.03], [xf0 - 0.003, y0 + 0.03, z0 - 0.03], [xf0 - 0.003, y1 - 0.03, z0 - 0.03], [xf0 - 0.003, y1 - 0.03, z1 + 0.03]];
      const sl = slot('box', s, s.w, s.h, 190);
      face(sl, q, idx, s.k);
      const n = Math.round(s.w / 0.9);
      for (let i = 0; i < n; i++) lights.push({ p: [xf0 - s.s * 0.05, (y0 + y1) / 2, lerp(z0, z1, (i + 0.5) / n)], n: [-s.s, -0.1, 0], c: v3.mul(col, (1.5 * s.k * s.w * s.h) / n), r: 0.45, sign: idx });
      return;
    }
    // 벽에서 튀어나온 간판: ±z 를 본다
    const gap = 0.16;
    const cx = s.s * (wx - gap - s.w / 2), cy = s.y + s.h / 2;
    const yaw = (R() - 0.5) * 0.07;
    const m = xf([cx, cy, s.z], yaw);
    const neon = s.kind === 'neon';
    const d = neon ? 0.035 : 0.11;
    const hw = s.w / 2, hh = s.h / 2;
    s.pos = [cx, cy, s.z];

    if (neon) {
      B.cbox([0, 0, 0], [hw, hh, d], { ...FRAME, xf: m, bevel: 0.01 });
      // 가장자리 앵글
      for (const q of [-1, 1]) {
        B.cbox([q * hw, 0, 0], [0.016, hh + 0.015, d + 0.022], { ...STEEL, c: [0.16, 0.16, 0.17], xf: m });
        B.cbox([0, q * hh, 0], [hw, 0.016, d + 0.022], { ...STEEL, c: [0.16, 0.16, 0.17], xf: m });
      }
      if (near) {
        // 네온 변압기 상자
        B.cbox([s.s * (hw + 0.07), -hh + 0.22, 0], [0.06, 0.14, 0.055], { ...STEEL, c: [0.36, 0.36, 0.34], xf: m, bevel: 0.008 });
      }
    } else {
      B.cbox([0, 0, 0], [hw, hh, d], { m: M.METAL, c: [0.16, 0.165, 0.17], metal: 0.3, rough: 0.8, xf: m, bevel: 0.02 });
      for (const q of [-1, 1]) {
        B.cbox([q * (hw - 0.01), 0, 0], [0.022, hh + 0.005, d + 0.012], { ...STEEL, c: [0.24, 0.24, 0.25], xf: m, bevel: 0.006 });
        B.cbox([0, q * (hh - 0.01), 0], [hw, 0.022, d + 0.012], { ...STEEL, c: [0.24, 0.24, 0.25], xf: m, bevel: 0.006 });
      }
    }
    // 벽 고정대 + 당김줄 + 전원선
    for (const q of [-0.72, 0.72]) {
      const a = xfp(m, [s.s * hw, q * hh, 0]);
      const w = [s.s * wx, cy + q * hh, s.z];
      B.cbox([(a[0] + w[0]) / 2, w[1], s.z], [Math.abs(a[0] - w[0]) / 2 + 0.03, 0.022, 0.022], STEEL);
      B.cbox([w[0] - s.s * 0.01, w[1], s.z], [0.012, 0.07, 0.07], STEEL);
    }
    if (near && s.h > 1.5) {
      B.tube([xfp(m, [-s.s * hw * 0.5, hh, 0]), [s.s * wx, cy + hh + 0.7, s.z]], 0.006, 4, STEEL);
      B.tube(catenary(xfp(m, [s.s * hw, -hh + 0.2, 0]), [s.s * wx, cy - hh + 0.1, s.z - 0.35], 0.14, 8), 0.011, 5, { m: M.RUBBER, c: [0.03, 0.03, 0.03] });
    }
    drips.push([cx - hw, s.y - 0.01, s.z, cx + hw, s.z, 1]);

    const sl = slot(neon ? 'plate' : 'box', s, s.w, s.h, density(s.z) * (neon ? 0.55 : 1));
    const e = d + 0.003;
    const P = (x, y, z) => xfp(m, [x, y, z]);
    const iw = hw - 0.018, ih = hh - 0.018;
    face(sl, [P(-iw, -ih, e), P(iw, -ih, e), P(iw, ih, e), P(-iw, ih, e)], idx, s.k, { kind: neon ? 1 : 0 });
    face(sl, [P(iw, -ih, -e), P(-iw, -ih, -e), P(-iw, ih, -e), P(iw, ih, -e)], idx, s.k, { kind: neon ? 1 : 0 });

    if (neon) {
      const seg = s.z > -14 ? 7 : s.z > -30 ? 5 : 4;
      const strokes = signStrokes(s);
      for (const sgn of [1, -1]) {
        if (sgn < 0 && s.z < -12) continue; // 먼 간판의 뒷면은 카메라가 볼 일이 없다
        const mm = xf([cx, cy, s.z], yaw + (sgn < 0 ? Math.PI : 0));
        for (const k of strokes) {
          const pts = k.p.map(([x, y]) => [x, y, d + 0.05]);
          const o = { c: k.col, m: idx, metal: k.part / 8, glow: Math.min(1, s.k / 2), rough: 0, closed: k.closed, xf: mm };
          if (!k.closed) {
            // 관 끝이 판 속으로 꺾여 들어간다
            const a = pts[0].slice(), b = pts[pts.length - 1].slice();
            a[2] = d; b[2] = d;
            pts.unshift(a); pts.push(b);
          }
          N.tube(pts, k.rad, seg, o);
        }
      }
    }
    // 베이크용 광원: 세로로 나눠 앞뒤 양쪽
    const n = Math.max(1, Math.round(s.h / 0.75));
    const glyphs = (s.text ? s.text.replace('/', '').length : 0) + (s.icon ? 1 : 0);
    const flux = neon ? 2.5 * glyphs * s.k * Math.min(1, s.w * s.w * 1.2) : 1.25 * s.k * s.w * s.h;
    for (let i = 0; i < n; i++) {
      const y = s.y + (s.h * (i + 0.5)) / n;
      for (const q of [1, -1]) lights.push({ p: [cx, y, s.z + q * (d + 0.12)], n: [0, 0, q], c: v3.mul(col, flux / n), r: 0.3, sign: idx });
    }
  });

  // ── 옥상 대형 광고판 (오른쪽 R4 지붕)
  {
    const y0 = 8.3, h = 2.7, w = 5.0, x0 = 2.95, z = -22.2;
    const cx = x0 + w / 2;
    B.cbox([cx, y0 + h / 2, z], [w / 2, h / 2, 0.14], { ...FRAME, bevel: 0.02 });
    for (const q of [-0.45, -0.15, 0.15, 0.45]) {
      B.cbox([cx + q * w, 7.8, z - 0.2], [0.05, 0.9, 0.05], STEEL);
      B.tube([[cx + q * w, 7.3, z - 1.5], [cx + q * w, y0 + h * 0.8, z - 0.15]], 0.03, 5, STEEL);
    }
    const sl = slot('billboard', { text: BILLBOARD }, w, h, 120);
    face(sl, [[x0, y0, z + 0.143], [x0 + w, y0, z + 0.143], [x0 + w, y0 + h, z + 0.143], [x0, y0 + h, z + 0.143]], 60, 1.15);
    for (const q of [0.2, 0.5, 0.8]) lights.push({ p: [x0 + w * q, y0 + h / 2, z + 0.3], n: [0, 0, 1], c: [0.5, 1.7, 2.0], r: 0.9, sign: 60 });
  }

  // ── 전단지와 낙서 (반사색으로만 보인다)
  const posterSlots = POSTERS.map((p, i) => slot('poster', { ...p, i }, p.k === 'spray' ? 1.4 : 0.42, p.k === 'spray' ? 0.9 : 0.594, p.k === 'spray' ? 120 : 260));
  const poster = (side, z, y, i, sc = 1, rot = 0, off = 0.006, wx = null) => {
    const sl = posterSlots[i];
    const x = side * ((wx || wallX(side, z)) - off);
    const hw = (sl.w * sc) / 2, hh = (sl.h * sc) / 2;
    const c = Math.cos(rot), n = Math.sin(rot);
    // 벽을 바라볼 때의 오른쪽 방향: 왼쪽 벽(-1)은 -z, 오른쪽 벽은 +z
    const q = ([a, b]) => [x, y + a * n + b * c, z + (side < 0 ? -1 : 1) * (a * c - b * n)];
    face(sl, [q([-hw, -hh]), q([hw, -hh]), q([hw, hh]), q([-hw, hh])], 0, 0, { target: B, mat: { m: M_ATLAS, c: [1, 1, 1], rough: 1.1 } });
  };
  const SH = 0.098; // 셔터는 벽면보다 안쪽
  poster(-1, 4.3, 1.45, 0, 1.15, -0.06, -SH);
  poster(-1, 3.05, 1.6, 1, 1.25, 0.03, -SH);
  poster(-1, -0.7, 1.5, 3, 1.3, -0.04, -SH);
  poster(-1, -1.65, 1.35, 1, 1.1, 0.05, -SH);
  poster(1, 1.5, 1.5, 0, 1.1, 0.05, -SH);
  poster(1, 0.1, 1.55, 4, 1.0, -0.03, -SH);
  poster(1, -11.2, 1.5, 2, 1.1, 0.02);
  poster(1, -11.75, 1.45, 5, 0.9, -0.08);
  poster(1, -11.3, 2.15, 5, 0.9, 0.05);
  poster(-1, -12.4, 1.55, 2, 1.15, -0.03);
  poster(-1, -12.9, 1.45, 5, 1.0, 0.07);
  poster(-1, -14.5, 1.5, 0, 1.3, 0.04, -SH);
  poster(1, -18, 1.45, 3, 1.5, 0.0, -SH);
  poster(-1, -2.3, 1.6, 5, 0.9, 0.04);

  const used = pack(slots);
  jobs.forEach((j) => j());
  return { F, N, lights, slots, drips, used, BUILDINGS };
}

const xfp = (m, p) => [
  m[0] * p[0] + m[3] * p[1] + m[6] * p[2] + m[9],
  m[1] * p[0] + m[4] * p[1] + m[7] * p[2] + m[10],
  m[2] * p[0] + m[5] * p[1] + m[8] * p[2] + m[11],
];
