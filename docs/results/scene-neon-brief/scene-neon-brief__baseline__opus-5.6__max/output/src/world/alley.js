// 골목의 고정된 물건들: 건물 외벽, 창, 실외기, 배관, 전봇대, 전선, 가게, 소품.
// DOM 없이 돌아가므로 빌드 때 조명 베이크에도 그대로 쓴다.
import { Builder, M, xf, catenary, fillet, v3 } from '../core/geom.js';
import { rng, lerp } from '../core/rng.js';
import { BUILDINGS, SIGNS, wallX } from './layout.js';

const STEEL = { m: M.METAL, c: [0.34, 0.35, 0.36], metal: 0.55, rough: 0.9 };
const BLACKM = { m: M.METAL, c: [0.06, 0.065, 0.07], metal: 0.4, rough: 0.9 };

// 창문 메시의 종류 번호 (gfx/materials.js 의 창 셰이더와 짝)
export const BRIDGE_Y = 5.9;
export const WIN = { DARK: 0, LIT: 1, SHOP: 2, VENDING: 3, LAMP: 5, BARBER: 6 };

export function buildAlley() {
  const B = new Builder(1 << 18); // 불투명 정적 메시
  const W = new Builder(1 << 12); // 창문(빛나는 것/어두운 유리)
  const lights = []; // 베이크용 광원
  const steam = []; // 김이 나는 자리
  const drips = []; // 물이 떨어지는 모서리 [x0, y, z0, x1, z1, 세기]
  const R = rng(20770);

  const glass = (pts, col, k, kind, seed) => {
    const w = v3.len(v3.sub(pts[1], pts[0])), h = v3.len(v3.sub(pts[3], pts[0]));
    W.quad(pts[0], pts[1], pts[2], pts[3], { c: col, glow: k, m: kind, metal: seed }, [[0, 0], [w, 0], [w, h], [0, h]]);
  };

  // ───────────────────────── 실외기
  // 돌출 간판과 몸이 겹치는 자리면 간판 옆으로 비켜 단다
  const besideSign = (s, z, y) => {
    const g = SIGNS.find((v) => v.s === s && v.kind !== 'wall' && Math.abs(v.z - z) < 0.6 && y < v.y + v.h && y + 0.6 > v.y);
    return g ? g.z + (z < g.z ? -0.62 : 0.62) : z;
  };
  function acUnit(x, y, z, s, o = {}) {
    const w = 0.84, h = 0.6, d = 0.32;
    const c = o.c || [0.5, 0.49, 0.45];
    const cx = x - s * (d / 2 + 0.08);
    B.cbox([cx, y + h / 2, z], [d / 2, h / 2, w / 2], { m: M.METAL, c, rough: 1.0, bevel: 0.025, uo: [R(), R()] });
    const fx = cx - s * (d / 2 + 0.004);
    const fz = z - 0.1;
    const ring = (r, t, col) => {
      const p = [];
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        p.push([fx - s * 0.006, y + h / 2 + Math.sin(a) * r, fz + Math.cos(a) * r]);
      }
      B.tube(p, t, 4, { ...BLACKM, c: col, closed: true });
    };
    B.cyl([fx + s * 0.03, y + h / 2, fz], [fx - s * 0.002, y + h / 2, fz], 0.235, 0.235, 20, { ...BLACKM, c: [0.015, 0.015, 0.016] });
    for (const r of [0.07, 0.13, 0.19, 0.245]) ring(r, 0.005, [0.16, 0.16, 0.16]);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI;
      B.tube([
        [fx - s * 0.008, y + h / 2 + Math.sin(a) * 0.245, fz + Math.cos(a) * 0.245],
        [fx - s * 0.008, y + h / 2 - Math.sin(a) * 0.245, fz - Math.cos(a) * 0.245],
      ], 0.005, 4, { ...BLACKM, c: [0.16, 0.16, 0.16] });
    }
    for (const k of [-0.3, 0.3]) {
      B.cbox([x - s * 0.2, y - 0.025, z + k], [0.22, 0.02, 0.02], STEEL);
      B.tube([[x, y - 0.3, z + k], [x - s * 0.36, y - 0.04, z + k]], 0.012, 4, STEEL);
    }
    const pz = z + w / 2 - 0.05;
    B.tube(fillet([[cx, y + 0.18, pz + 0.05], [cx, y + 0.1, pz + 0.16], [x - s * 0.05, y - 0.02, pz + 0.2], [x - s * 0.04, y + R.range(0.9, 1.6), pz + 0.22]], 0.1), 0.026, 6, { m: M.RUBBER, c: [0.42, 0.41, 0.37], rough: 1 });
    drips.push([cx - s * 0.12, y, z - 0.35, cx - s * 0.12, z + 0.35, 1]);
  }

  // ───────────────────────── 벽면 배관
  function pipe(s, x, z, y0, y1, r, c, o = {}) {
    const d = o.d || r + 0.05;
    const X = x - s * d;
    B.tube([[X, y0, z], [X, y1, z]], r, r > 0.04 ? 10 : 6, { m: M.METAL, c, rough: 0.8, metal: o.metal || 0.2, caps: false });
    for (let y = y0 + 0.5; y < y1; y += 1.5) {
      B.cbox([X + s * d * 0.5, y, z], [d * 0.5, 0.02, r + 0.015], STEEL);
      if (r > 0.04) B.cyl([X, y - 0.05, z], [X, y + 0.05, z], r * 1.18, r * 1.18, 10, { m: M.METAL, c, rough: 0.8, metal: 0.2 });
    }
  }

  // ───────────────────────── 건물 외벽
  function facade(s, b, bi) {
    const r = rng(900 + bi * 17 + (s > 0 ? 500 : 0));
    const X = (d) => s * (b.x - d); // d: 벽면에서 골목 쪽으로 나온 거리
    const bx = (z0, z1, y0, y1, d0, d1, o) => B.box(X(d0), y0, z0, X(d1), y1, z1, o);
    const wall = { m: b.m, c: b.c, rough: 1, skip: '' };
    const trim = { m: M.CONCRETE, c: v3.mul(b.c, 0.8), rough: 1 };
    const T = 0.2;
    const far = b.z0 < -28;
    const inner = s > 0 ? 'X' : 'x';

    const open = b.ground.filter((g) => g[0] !== 'plain').map((g) => ({ t: g[0], a: g[1], b: g[2] }));
    const recess = { noodle: 2.3, inn: 1.5 };
    const topH = { shutter: 2.75, door: 2.25, glass: 2.55, noodle: 2.62, inn: 2.5 };

    // 몸통: 1층은 파인 가게를 빼고, 2층부터 통째로
    bx(b.z0, b.z1, b.g, b.h, -T, -8, { ...wall, skip: inner });
    let cur = b.z0;
    const cuts = open.filter((o) => recess[o.t]).sort((p, q) => q.a - p.a);
    for (const c of cuts) {
      bx(cur, c.a, 0, b.g, -T, -8, { ...wall, skip: inner + 'Y' });
      cur = c.b;
    }
    bx(cur, b.z1, 0, b.g, -T, -8, { ...wall, skip: inner + 'Y' });

    // 1층 앞벽: 개구부 사이 기둥 + 인방
    const sorted = open.slice().sort((p, q) => q.a - p.a);
    let z = b.z0;
    const base = { ...wall, c: v3.mul(b.c, 0.72) };
    for (const o of sorted) {
      bx(z, o.a, 0, b.g, -T, 0, base);
      bx(o.a, o.b, topH[o.t], b.g, -T, 0, base);
      z = o.b;
    }
    bx(z, b.z1, 0, b.g, -T, 0, base);
    for (let i = 0, q = b.z0; i <= sorted.length; i++) {
      const e = i < sorted.length ? sorted[i].a : b.z1;
      if (q - e > 0.1) bx(q - 0.01, e + 0.01, 0, 0.32 + r() * 0.1, 0, 0.05, { m: M.CONCRETE, c: [0.2, 0.2, 0.2], rough: 0.9, bevel: 0.015 });
      if (i < sorted.length) q = sorted[i].b;
    }
    for (const o of sorted) groundUnit(s, b, o, X, bx, r);

    // 위층
    const floors = Math.max(1, Math.floor((b.h - b.g) / b.fh + 0.05));
    const len = b.z0 - b.z1;
    for (let f = 0; f < floors; f++) {
      const y0 = b.g + f * b.fh;
      const y1 = f === floors - 1 ? b.h : y0 + b.fh;
      const sill = y0 + (b.win === 'strip' ? 1.0 : 0.95), head = y0 + (b.win === 'strip' ? 2.4 : 2.35);
      bx(b.z0, b.z1, y0, sill, -T, 0, { ...wall, skip: inner });
      bx(b.z0, b.z1, head, y1, -T, 0, { ...wall, skip: inner });
      if (f === 0 || b.win === 'strip') bx(b.z0 - 0.02, b.z1 + 0.02, y0 - 0.06, y0 + 0.07, 0, 0.07, { ...trim, bevel: 0.012 });
      const ww = b.win === 'strip' ? 2.35 : lerp(1.35, 1.75, r());
      const n = Math.max(1, Math.floor((len - 0.8) / (ww + (b.win === 'strip' ? 0.35 : 1.15))));
      const pitch = len / n;
      let zc = b.z0;
      for (let i = 0; i < n; i++) {
        const c = b.z0 - pitch * (i + 0.5);
        const a = c + ww / 2, e = c - ww / 2;
        bx(zc, a, sill, head, -T, 0, { ...wall, skip: inner + 'yY' });
        zc = e;
        windowUnit(s, b, X, bx, a, e, sill, head, r, f, far);
        if (!far && r.chance(0.5)) acUnit(s * b.x, sill - 0.78, besideSign(s, c + r.range(-0.25, 0.25), sill - 0.78), s, { c: v3.mul([0.5, 0.48, 0.43], r.range(0.6, 1.05)) });
        else if (far && r.chance(0.4)) bx(c + 0.4, c - 0.4, sill - 0.75, sill - 0.18, 0.06, 0.38, { m: M.METAL, c: [0.4, 0.39, 0.36], bevel: 0.02 });
      }
      bx(zc, b.z1, sill, head, -T, 0, { ...wall, skip: inner + 'yY' });
    }

    // 옥상 난간
    const ph = 0.55;
    bx(b.z0, b.z1, b.h, b.h + ph, -0.22, 0.05, { ...wall, c: v3.mul(b.c, 0.9), bevel: 0.02 });
    bx(b.z0 - 0.03, b.z1 + 0.03, b.h + ph, b.h + ph + 0.06, -0.27, 0.1, { ...trim, bevel: 0.015 });
    bx(b.z0, b.z0 - 0.2, b.h, b.h + ph, -0.22, -8, { ...wall, c: v3.mul(b.c, 0.9) });
    drips.push([X(0.1), b.h + ph, b.z0, X(0.1), b.z1, 1]);

    // 세로 홈통, 가스관, 전선 다발
    pipe(s, b.x, b.z0 - 0.28, 0.2, b.h, 0.055, [0.28, 0.27, 0.25]);
    pipe(s, b.x, b.z1 + 0.35, 0.2, b.h, 0.055, [0.26, 0.27, 0.27]);
    if (!far) {
      const gz = b.z0 - 0.55;
      pipe(s, b.x, gz, 0.7, b.h - 1.2, 0.022, [0.75, 0.5, 0.08], { d: 0.05 });
      bx(gz + 0.02, gz - 0.24, 1.15, 1.5, 0.04, 0.2, { m: M.METAL, c: [0.45, 0.45, 0.42], bevel: 0.03 });
      const y = b.g - 0.18;
      for (let i = 0; i < 4; i++) {
        const pts = [];
        const n = Math.ceil(len / 1.1);
        for (let k = 0; k <= n; k++) {
          pts.push([
            X(0.05 + i * 0.018 + r() * 0.015),
            y + i * 0.035 - Math.abs(Math.sin(k * 2.1 + i)) * 0.05 - r() * 0.02,
            lerp(b.z0 - 0.2, b.z1 + 0.2, k / n),
          ]);
        }
        B.tube(pts, 0.011 + r() * 0.006, 5, { m: M.RUBBER, c: [0.03, 0.03, 0.035], rough: 0.8 });
      }
      const ez = lerp(b.z0, b.z1, 0.5);
      if (b.ground.every((g) => !(ez < g[1] + 0.3 && ez > g[2] - 0.3))) {
        bx(ez + 0.25, ez - 0.25, 1.35, 2.0, 0, 0.16, { ...STEEL, c: [0.32, 0.34, 0.33], bevel: 0.015 });
        bx(ez - 0.36, ez - 0.62, 1.55, 1.9, 0, 0.12, { ...STEEL, c: [0.4, 0.4, 0.38], bevel: 0.015 });
        pipe(s, b.x, ez + 0.1, 2.0, b.g - 0.1, 0.016, [0.3, 0.3, 0.3], { d: 0.05 });
      }
    }
    roof(s, b, X, bx, r, bi);
  }

  const pane = (s, X, d, y0, y1, a, e) => (s < 0
    ? [[X(d), y0, a], [X(d), y0, e], [X(d), y1, e], [X(d), y1, a]]
    : [[X(d), y0, e], [X(d), y0, a], [X(d), y1, a], [X(d), y1, e]]);

  function windowUnit(s, b, X, bx, a, e, y0, y1, r, f, far) {
    const fr = { ...STEEL, c: [0.3, 0.31, 0.32], metal: 0.4 };
    const w = a - e, h = y1 - y0;
    bx(a, a - 0.05, y0, y1, -0.15, -0.06, fr);
    bx(e + 0.05, e, y0, y1, -0.15, -0.06, fr);
    bx(a - 0.05, e + 0.05, y0, y0 + 0.05, -0.15, -0.06, fr);
    bx(a - 0.05, e + 0.05, y1 - 0.05, y1, -0.15, -0.06, fr);
    const mull = b.win === 'strip' ? 3 : 2;
    for (let i = 1; i < mull; i++) {
      const z = lerp(a, e, i / mull);
      bx(z + 0.025, z - 0.025, y0, y1, -0.14, -0.07, fr);
    }
    bx(a + 0.07, e - 0.07, y0 - 0.06, y0 + 0.006, -0.02, 0.09, { m: M.CONCRETE, c: v3.mul(b.c, 0.75), bevel: 0.012 });
    // 불 켜진 집은 드물다
    const lit = r.chance(b.z0 > -24 ? 0.2 : 0.3);
    const col = lit ? r.pick([[1, 0.62, 0.3], [1, 0.72, 0.45], [0.75, 0.9, 1], [1, 0.5, 0.22], [0.5, 0.8, 0.9]]) : [0.1, 0.12, 0.14];
    const k = lit ? r.range(0.25, 0.75) : 0;
    glass(pane(s, X, -0.12, y0, y1, a, e), col, k, lit ? WIN.LIT : WIN.DARK, r());
    if (lit) lights.push({ p: [X(0.05), (y0 + y1) / 2, (a + e) / 2], n: [-s, 0, 0], c: v3.mul(col, k * w * h * 0.5), r: 0.5 });
    // 2층 방범창
    if (f === 0 && !far && b.win === 'pair') {
      const nb = Math.round(w / 0.13);
      const o = { ...STEEL, c: [0.36, 0.36, 0.35] };
      for (let i = 0; i <= nb; i++) {
        const z = lerp(a - 0.03, e + 0.03, i / nb);
        bx(z + 0.008, z - 0.008, y0 - 0.02, y1 + 0.02, 0.03, 0.046, o);
      }
      for (const y of [y0 + 0.02, (y0 + y1) / 2, y1 - 0.02]) bx(a, e, y - 0.012, y + 0.012, 0.03, 0.05, o);
    }
  }

  // ───────────────────────── 1층 가게
  function groundUnit(s, b, o, X, bx, r) {
    const { t, a, b: e } = o;
    const w = a - e, mid = (a + e) / 2;
    const fr = { ...STEEL, c: [0.25, 0.26, 0.27], metal: 0.5 };
    if (t === 'shutter') {
      const c = r.pick([[0.34, 0.36, 0.38], [0.24, 0.33, 0.36], [0.4, 0.37, 0.32], [0.2, 0.24, 0.3]]);
      const n = Math.max(1, Math.round(w / 2.6));
      for (let i = 0; i < n; i++) {
        const z0 = lerp(a, e, i / n), z1 = lerp(a, e, (i + 1) / n);
        bx(z0, z1, 0.05, 2.75, -0.14, -0.1, { m: M.SHUTTER, c, metal: 0.35, rough: 0.9, uo: [r(), 0] });
        bx(z0, z0 - 0.06, 0, 2.75, -0.16, -0.02, fr);
        bx(z1 + 0.06, z1, 0, 2.75, -0.16, -0.02, fr);
        bx(z0, z1, 0.02, 0.1, -0.15, -0.05, fr);
      }
      bx(a + 0.05, e - 0.05, 2.6, 3.0, -0.02, 0.3, { m: M.METAL, c: v3.mul(c, 0.9), bevel: 0.03, rough: 0.9 });
      drips.push([X(0.3), 2.6, a, X(0.3), e, 1]);
    } else if (t === 'door') {
      bx(a, e, 0.06, 2.25, -0.15, -0.1, { m: M.METAL, c: [0.16, 0.23, 0.22], rough: 0.9, metal: 0.3 });
      bx(a, a - 0.06, 0, 2.25, -0.16, 0.0, fr);
      bx(e + 0.06, e, 0, 2.25, -0.16, 0.0, fr);
      bx(a, e, 2.19, 2.25, -0.16, 0, fr);
      bx(mid + 0.18, mid - 0.18, 1.35, 1.85, -0.1, -0.095, BLACKM);
      B.cyl([X(-0.1), 1.02, e + 0.16], [X(-0.03), 1.02, e + 0.16], 0.03, 0.03, 8, STEEL);
      bx(a + 0.1, e - 0.1, 0, 0.12, -0.02, 0.28, { m: M.CONCRETE, c: [0.3, 0.3, 0.3], bevel: 0.02 });
      const ly = 2.5, lx = X(0.14);
      B.tube([[X(0), ly, mid], [lx, ly + 0.02, mid]], 0.012, 5, BLACKM);
      B.cyl([lx, ly - 0.06, mid], [lx, ly + 0.05, mid], 0.1, 0.04, 12, { ...BLACKM, c: [0.05, 0.07, 0.07] });
      W.cbox([lx, ly - 0.07, mid], [0.045, 0.02, 0.045], { c: [1, 0.72, 0.42], glow: 1, m: WIN.LAMP });
      lights.push({ p: [lx, ly - 0.12, mid], n: [0, -1, 0], c: [1.6, 1.05, 0.55], r: 0.12 });
    } else if (t === 'glass') {
      const cols = [[1, 0.66, 0.36], [0.7, 0.9, 1], [0.95, 0.85, 0.7], [0.55, 0.95, 0.85]];
      const col = s < 0 ? cols[r.pick([0, 2])] : cols[r.pick([1, 3])];
      const k = r.range(0.3, 0.55);
      const n = Math.max(2, Math.round(w / 1.05));
      for (let i = 0; i < n; i++) {
        const z0 = lerp(a, e, i / n), z1 = lerp(a, e, (i + 1) / n);
        glass(pane(s, X, -0.13, 0.08, 2.5, z0, z1), col, k, WIN.SHOP, (i / n + r() * 0.1) % 1);
        bx(z0 + 0.025, z0 - 0.025, 0, 2.55, -0.16, -0.07, fr);
        bx(z0, z1, 0.0, 0.1, -0.16, -0.06, fr);
        bx(z0, z1, 0.95, 1.0, -0.16, -0.08, fr);
        bx(z0, z1, 2.1, 2.14, -0.16, -0.08, fr);
      }
      bx(e + 0.05, e, 0, 2.55, -0.16, -0.07, fr);
      bx(a, e, 2.48, 2.55, -0.16, -0.06, fr);
      for (const q of [0.28, 0.72]) lights.push({ p: [X(0.05), 1.5, lerp(a, e, q)], n: [-s, -0.1, 0], c: v3.mul(col, k * w * 1.1), r: 0.9 });
    } else if (t === 'noodle') noodleShop(s, a, e, X, bx);
    else if (t === 'inn') innDoor(s, a, e, X, bx);
  }

  // 국수집: 이 골목에서 유일하게 따뜻한 자리. 그런데 아무도 없다.
  function noodleShop(s, a, e, X, bx) {
    const D = -2.3, h = 2.62;
    const wood = { m: M.WOOD, c: [0.62, 0.4, 0.24], rough: 0.8 };
    const tile = { m: M.TILE, c: [0.85, 0.8, 0.68], rough: 0.8 };
    bx(a, e, 0, 0.06, D, 0.02, { m: M.TILE, c: [0.4, 0.36, 0.32], rough: 0.8 });
    bx(a, e, 0, h, D - 0.06, D, tile);
    // 옆벽과 천장은 건물 면과 겹치면 깜빡이므로 방 안쪽으로 조금 들인다
    bx(a, a - 0.03, 0, h, D, -0.01, tile);
    bx(e + 0.03, e, 0, h, D, -0.01, tile);
    bx(a, e, h - 0.03, h + 0.05, D, -0.01, { m: M.WOOD, c: [0.35, 0.24, 0.16] });
    // 바와 조리대
    bx(a - 0.35, e + 0.35, 0.06, 1.02, -0.72, -0.3, { m: M.WOOD, c: [0.4, 0.2, 0.1], rough: 0.9 });
    bx(a - 0.28, e + 0.28, 1.02, 1.08, -0.85, -0.12, { ...wood, bevel: 0.012 });
    bx(a - 0.4, e + 0.4, 0.06, 0.9, -2.2, -1.65, { ...STEEL, c: [0.5, 0.5, 0.5], bevel: 0.01 });
    for (const [dz, r0, hh] of [[1.0, 0.27, 0.42], [1.75, 0.22, 0.34], [3.2, 0.25, 0.3]]) {
      B.cyl([X(-1.92), 0.9, a - dz], [X(-1.92), 0.9 + hh, a - dz], r0, r0, 18, { ...STEEL, c: [0.55, 0.54, 0.52], rough: 0.6 });
      B.cyl([X(-1.92), 0.9 + hh, a - dz], [X(-1.92), 0.93 + hh, a - dz], r0 * 1.06, r0 * 1.06, 18, { ...STEEL, c: [0.6, 0.6, 0.58], rough: 0.5 });
    }
    steam.push({ p: [X(-1.7), 1.45, a - 1.1], w: 0.5, h: 1.5, k: 0.8, drift: [-s * 0.35, 0, 0.05] });
    steam.push({ p: [X(-0.4), 2.1, a - 1.5], w: 0.7, h: 2.0, k: 0.65, drift: [-s * 0.5, 0, 0.1] });
    // 선반, 그릇, 병
    for (const y of [1.55, 1.95]) {
      bx(a - 0.5, e + 0.5, y, y + 0.03, D, D + 0.28, wood);
      for (let z = a - 0.65; z > e + 0.6; z -= 0.17) {
        const q = R();
        if (q < 0.55) B.cyl([X(D + 0.14), y + 0.03, z], [X(D + 0.14), y + 0.1, z], 0.045, 0.075, 10, { m: M.METAL, c: R.pick([[0.8, 0.8, 0.75], [0.15, 0.2, 0.4], [0.5, 0.1, 0.07]]), rough: 0.35 });
        else if (q < 0.85) B.cyl([X(D + 0.14), y + 0.03, z], [X(D + 0.14), y + 0.27, z], 0.035, 0.028, 8, { m: M.METAL, c: R.pick([[0.05, 0.25, 0.1], [0.3, 0.13, 0.03], [0.4, 0.4, 0.38]]), rough: 0.25 });
      }
    }
    // 바 위: 젓가락 통, 양념통, 남겨진 그릇 하나
    for (const dz of [0.9, 2.4, 3.9]) {
      B.cyl([X(-0.3), 1.08, a - dz], [X(-0.3), 1.2, a - dz], 0.04, 0.045, 10, { m: M.WOOD, c: [0.3, 0.14, 0.07] });
      for (let i = 0; i < 6; i++) {
        B.tube([
          [X(-0.3 + (i % 3) * 0.012), 1.1, a - dz + (i - 3) * 0.006],
          [X(-0.31 + (i % 3) * 0.02), 1.31, a - dz + (i - 3) * 0.013],
        ], 0.003, 3, { m: M.WOOD, c: [0.8, 0.6, 0.35] });
      }
      B.cyl([X(-0.24), 1.08, a - dz - 0.12], [X(-0.24), 1.19, a - dz - 0.12], 0.027, 0.022, 8, { m: M.METAL, c: [0.55, 0.06, 0.03], rough: 0.4 });
    }
    B.lathe([[0.03, 0], [0.05, 0.005], [0.085, 0.05], [0.1, 0.085], [0.094, 0.085], [0.07, 0.04], [0.0, 0.03]], 18, { m: M.METAL, c: [0.75, 0.75, 0.7], rough: 0.3, xf: xf([X(-0.32), 1.08, a - 1.62]) });
    steam.push({ p: [X(-0.3), 1.25, a - 1.62], w: 0.16, h: 0.7, k: 0.5, drift: [-s * 0.05, 0, 0.02] });
    for (const [dz, rot] of [[0.95, 0.2], [1.72, -0.35], [2.7, 0.1], [3.55, 0.5]]) stool(X(0.32), a - dz, rot);
    // 갓등 줄
    for (const dz of [0.75, 1.9, 3.05, 4.2]) {
      const p = [X(-0.55), h - 0.42, a - dz];
      B.tube([[p[0], p[1] + 0.05, p[2]], [p[0], h, p[2]]], 0.006, 4, BLACKM);
      B.cyl([p[0], p[1] - 0.02, p[2]], [p[0], p[1] + 0.09, p[2]], 0.13, 0.035, 14, { ...BLACKM, c: [0.3, 0.05, 0.03], caps: false });
      W.lathe([[0.0, -0.05], [0.035, -0.035], [0.05, 0], [0.035, 0.03], [0.0, 0.05]], 10, { c: [1, 0.66, 0.32], glow: 1, m: WIN.LAMP, xf: xf([p[0], p[1] - 0.05, p[2]]) });
      lights.push({ p: [p[0], p[1] - 0.14, p[2]], n: null, c: [3.1, 1.75, 0.72], r: 0.16 });
    }
    // 차양: 대 사이에서 빗물 무게로 처진 천막 + 앞 늘어짐
    const ay0 = 2.62, ay1 = 2.28, ad = 1.25;
    const n = 14;
    const sag = (u, v) => Math.sin(Math.PI * u) * (0.055 * Math.abs(Math.sin(2 * Math.PI * v)) + 0.007 * Math.sin(v * 53 + u * 4) + 0.006 * Math.sin(v * 31 - u * 7));
    const tarp = (u, v) => [X(u * ad), lerp(ay0, ay1, u) - sag(u, v), lerp(a + 0.25, e - 0.25, v)];
    for (let i = 0; i < n; i++) {
      const z0 = lerp(a + 0.25, e - 0.25, i / n), z1 = lerp(a + 0.25, e - 0.25, (i + 1) / n);
      const c = i % 2 ? [0.42, 0.055, 0.04] : [0.5, 0.44, 0.34];
      const o = { m: M.RUBBER, c, rough: 1.0 };
      const P = (d, y, z) => [X(d), y, z];
      const quad = (p, q, u, v) => (s < 0 ? B.quad(p, q, u, v, o) : B.quad(q, p, v, u, o));
      B.sheet((u, v) => tarp(u, (i + v) / n), 6, 3, 0.012, [0, 1, 0], o);
      quad(P(ad, ay1 - 0.2, z0), P(ad, ay1 - 0.2, z1), P(ad, ay1, z1), P(ad, ay1, z0));
      quad(P(ad - 0.006, ay1, z0), P(ad - 0.006, ay1, z1), P(ad - 0.006, ay1 - 0.2, z1), P(ad - 0.006, ay1 - 0.2, z0));
    }
    for (const z of [a + 0.22, (a + e) / 2, e - 0.22]) B.tube([[X(0), ay0 - 0.35, z], [X(ad - 0.02), ay1 - 0.02, z]], 0.014, 5, STEEL);
    B.tube([[X(ad), ay1, a + 0.25], [X(ad), ay1, e - 0.25]], 0.016, 6, STEEL);
    drips.push([X(ad + 0.01), ay1 - 0.2, a + 0.25, X(ad + 0.01), e - 0.25, 2]);
    // 배기 덕트
    const dz = e + 0.1;
    B.tube(fillet([[X(-0.1), 2.9, dz + 0.5], [X(0.28), 2.9, dz + 0.5], [X(0.28), 9.2, dz + 0.5], [X(0.55), 9.6, dz + 0.5]], 0.3), 0.15, 12, { ...STEEL, c: [0.42, 0.42, 0.4], rough: 0.7 });
    steam.push({ p: [X(0.6), 9.6, dz + 0.5], w: 0.8, h: 2.4, k: 0.55, drift: [-s * 0.5, 0, -0.4] });
  }

  function stool(x, z, rot) {
    const m = xf([x, 0, z], rot);
    const o = { m: M.RUBBER, c: [0.55, 0.045, 0.03], rough: 0.55, xf: m };
    for (const i of [-1, 1]) for (const j of [-1, 1]) B.tube([[i * 0.16, 0, j * 0.16], [i * 0.11, 0.42, j * 0.11]], 0.018, 5, o);
    B.cbox([0, 0.44, 0], [0.15, 0.018, 0.15], { ...o, bevel: 0.015 });
    for (const q of [-1, 1]) {
      B.cbox([q * 0.135, 0.3, 0], [0.008, 0.025, 0.12], o);
      B.cbox([0, 0.3, q * 0.135], [0.12, 0.025, 0.008], o);
    }
  }

  // 여인숙 입구: 계단과 켜진 형광등 하나
  function innDoor(s, a, e, X, bx) {
    const D = -1.5, h = 2.5;
    const wall = { m: M.TILE, c: [0.35, 0.5, 0.5], rough: 0.8 };
    bx(a, e, 0, h, D - 0.06, D, wall);
    bx(a, a - 0.03, 0, h, D, -0.01, wall);
    bx(e + 0.03, e, 0, h, D, -0.01, wall);
    bx(a, e, h - 0.03, h + 0.05, D, -0.01, { m: M.CONCRETE, c: [0.4, 0.4, 0.4] });
    for (let i = 0; i < 4; i++) bx(a, e, 0, 0.16 * (i + 1), -0.1 - i * 0.3, D, { m: M.CONCRETE, c: [0.35, 0.35, 0.34], bevel: 0.015 });
    bx(a - 0.5, e + 0.5, 0.64, 2.4, D - 0.02, D + 0.03, { ...STEEL, c: [0.3, 0.2, 0.14] });
    glass(pane(s, X, D + 0.04, 0.75, 2.3, a - 0.6, e + 0.6), [1, 0.74, 0.46], 0.35, WIN.LIT, 0.31);
    B.tube([[X(-0.05), 0.95, a - 0.12], [X(D + 0.1), 1.55, a - 0.12]], 0.02, 6, STEEL);
    W.cbox([X(-0.7), h - 0.06, (a + e) / 2], [0.03, 0.02, 0.5], { c: [0.72, 0.95, 0.88], glow: 0.9, m: WIN.LAMP });
    for (const q of [0.3, -0.3]) lights.push({ p: [X(-0.7), h - 0.13, (a + e) / 2 + q], n: [0, -1, 0], c: [1.2, 1.7, 1.5], r: 0.2 });
    bx(a + 0.2, e - 0.2, 2.5, 2.58, 0, 0.75, { ...STEEL, c: [0.2, 0.25, 0.26], bevel: 0.015 });
    drips.push([X(0.76), 2.5, a + 0.2, X(0.76), e - 0.2, 2]);
  }

  // ───────────────────────── 옥상
  function roof(s, b, X, bx, r, bi) {
    const y = b.h;
    bx(b.z0 - 0.02, b.z1 + 0.02, y - 0.02, y + 0.02, -0.21, -8, { m: M.CONCRETE, c: [0.22, 0.27, 0.24], rough: 0.8 });
    const tank = (d, z, col) => {
      for (const i of [-0.5, 0.5]) for (const j of [-0.5, 0.5]) B.cbox([X(d) + i, y + 0.3, z + j], [0.04, 0.3, 0.04], STEEL);
      B.lathe([[0, 0], [0.72, 0], [0.76, 0.1], [0.76, 1.25], [0.7, 1.4], [0.3, 1.5], [0.28, 1.58], [0, 1.58]], 22, { m: M.METAL, c: col, rough: 0.7, xf: xf([X(d), y + 0.6, z]) });
    };
    if (b.hut) {
      const [a, e] = b.hut;
      bx(a, e, y, y + 2.5, -1.4, -4.6, { m: M.BRICK, c: [0.62, 0.55, 0.5] });
      bx(a + 0.2, e - 0.2, y + 2.5, y + 2.6, -1.1, -4.9, { m: M.METAL, c: [0.2, 0.3, 0.28], bevel: 0.02 });
      const wy = y + 1.0, z0 = lerp(a, e, 0.58), z1 = lerp(a, e, 0.88);
      const lit = bi === 1;
      glass(pane(s, X, -1.39, wy, wy + 1, z0, z1), [1, 0.6, 0.28], lit ? 0.55 : 0, lit ? WIN.LIT : WIN.DARK, 0.42);
      if (lit) lights.push({ p: [X(-1.25), wy + 0.5, (z0 + z1) / 2], n: [-s, 0, 0], c: [0.7, 0.42, 0.18], r: 0.5 });
      tank(-2.4, b.z1 + 1.1, [0.55, 0.42, 0.08]);
      B.tube(catenary([X(-0.6), y + 1.9, a + 1.1], [X(-0.6), y + 1.9, e + 0.2], 0.12), 0.006, 4, BLACKM);
    } else {
      tank(-1.6 - r(), lerp(b.z0, b.z1, 0.3 + r() * 0.4), r.pick([[0.1, 0.2, 0.36], [0.5, 0.4, 0.1], [0.4, 0.4, 0.4]]));
    }
    for (let i = 0; i < 2; i++) {
      const z = lerp(b.z0, b.z1, r.range(0.1, 0.9)), d = -0.7 - r() * 1.2;
      B.cyl([X(d), y, z], [X(d), y + 0.7, z], 0.1, 0.1, 10, STEEL);
      B.cyl([X(d), y + 0.7, z], [X(d), y + 0.9, z], 0.2, 0.08, 12, STEEL);
    }
    const az = lerp(b.z0, b.z1, r.range(0.2, 0.8)), ax = X(-0.5);
    B.tube([[ax, y, az], [ax, y + 2.6, az]], 0.018, 5, STEEL);
    for (let i = 0; i < 6; i++) B.tube([[ax - 0.45 + i * 0.03, y + 1.7 + i * 0.16, az], [ax + 0.45 - i * 0.03, y + 1.7 + i * 0.16, az]], 0.007, 4, STEEL);
  }

  // ───────────────────────── 전봇대
  const poles = [];
  function pole(x, z, h = 7.4) {
    B.tube([[x, 0, z], [x, h, z]], (t) => lerp(0.17, 0.11, t), 14, { m: M.CONCRETE, c: [0.5, 0.5, 0.48] });
    B.cyl([x, 0.25, z], [x, 1.55, z], 0.178, 0.17, 14, { m: M.RUBBER, c: [0.5, 0.34, 0.03], rough: 0.8 });
    for (const y of [0.45, 0.85, 1.25]) B.cyl([x, y, z], [x, y + 0.18, z], 0.181, 0.178, 14, { m: M.RUBBER, c: [0.02, 0.02, 0.02], rough: 0.8 });
    const s = Math.sign(x);
    for (const [y, l] of [[h - 0.5, 1.0], [h - 1.25, 0.85]]) {
      B.cbox([x - s * 0.15, y, z], [l, 0.05, 0.05], { ...STEEL, bevel: 0.008 });
      for (const q of [-0.85, -0.5, 0.5, 0.85]) {
        B.cyl([x - s * 0.15 + q * l, y + 0.05, z], [x - s * 0.15 + q * l, y + 0.2, z], 0.035, 0.025, 8, { m: M.METAL, c: [0.45, 0.42, 0.38], rough: 0.3 });
      }
    }
    const tx = x + s * 0.02, tz = z + 0.42;
    const grey = { m: M.METAL, c: [0.36, 0.38, 0.38], rough: 0.8 };
    B.cyl([tx, h - 3.0, tz], [tx, h - 2.05, tz], 0.24, 0.24, 18, grey);
    B.cyl([tx, h - 2.05, tz], [tx, h - 1.95, tz], 0.26, 0.2, 18, grey);
    for (const q of [-0.1, 0.1]) B.cyl([x + q, h - 1.95, tz], [x + q, h - 1.72, tz], 0.035, 0.025, 8, { m: M.METAL, c: [0.3, 0.1, 0.06], rough: 0.3 });
    B.cbox([x - s * 0.02, h - 4.0, z + 0.2], [0.17, 0.26, 0.1], { ...STEEL, c: [0.3, 0.31, 0.3], bevel: 0.01 });
    // 감아 둔 통신선 뭉치
    for (let k = 0; k < 4; k++) {
      const p = [];
      const rr = 0.2 + k * 0.022, cy = h - 3.5 - k * 0.02;
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        p.push([x - s * (0.16 + k * 0.012) + Math.sin(a * 2 + k) * 0.012, cy + Math.sin(a) * rr, z - 0.16 - Math.cos(a) * rr * 0.8]);
      }
      B.tube(p, 0.012, 5, { m: M.RUBBER, c: [0.03, 0.03, 0.03], closed: true });
    }
    poles.push({ x, z, h, s });
  }

  const cable = (a, b, sag, r = 0.012, n = 12) => B.tube(catenary(a, b, sag, n), r, 5, { m: M.RUBBER, c: [0.025, 0.025, 0.03], rough: 0.7, caps: false });

  // ───────────────────────── 길가 소품
  function trashBag(x, z, sc, c, seed) {
    const r = rng(seed);
    const sec = [];
    const n = 9;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const rr = i === n ? 0.03 : Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.9)), 0.62) * 0.3 * (1 - t * 0.35);
      const ring = [];
      for (let j = 0; j < 14; j++) {
        const a = (j / 14) * Math.PI * 2;
        const w = 1 + Math.sin(a * 5 + i * 0.9 + seed) * 0.05 + Math.sin(a * 9 - i * 1.7) * 0.04 + (r() - 0.5) * 0.05;
        ring.push([Math.cos(a) * rr * w, t * 0.52, -Math.sin(a) * rr * w]);
      }
      sec.push(ring);
    }
    B.loft(sec, { m: M.RUBBER, c, rough: 0.42, xf: xf([x, 0, z], r() * 6, 0, 0, sc) });
    B.cyl([x, 0.5 * sc, z], [x + 0.02, 0.62 * sc, z], 0.02, 0.05, 7, { m: M.RUBBER, c, rough: 0.45 });
  }

  function crate(x, y, z, rot, c) {
    const m = xf([x, y, z], rot);
    const o = { m: M.RUBBER, c, rough: 0.6, xf: m };
    const w = 0.21, d = 0.15, h = 0.28;
    B.cbox([0, 0.01, 0], [w, 0.01, d], o);
    for (const q of [-1, 1]) {
      for (const yy of [0.05, 0.15, 0.25]) {
        B.cbox([0, yy, q * d], [w, 0.028, 0.008], o);
        B.cbox([q * w, yy, 0], [0.008, 0.028, d], o);
      }
      for (const k of [-1, 1]) B.cbox([q * w, h / 2, k * d], [0.014, h / 2, 0.014], o);
    }
    const bottle = { m: M.METAL, c: [0.05, 0.13, 0.05], rough: 0.25, xf: m };
    for (const i of [-0.13, -0.045, 0.045, 0.13]) {
      for (const j of [-0.09, 0, 0.09]) {
        if (R() > 0.75) continue;
        B.cyl([i, 0.02, j], [i, 0.2, j], 0.031, 0.031, 7, bottle);
        B.cyl([i, 0.2, j], [i, 0.3, j], 0.028, 0.012, 7, bottle);
      }
    }
  }

  function cone(x, z, tilt = 0) {
    const m = xf([x, tilt > 1 ? 0.14 : 0, z], 0.4, 0, tilt);
    B.cbox([0, 0.015, 0], [0.18, 0.015, 0.18], { m: M.RUBBER, c: [0.05, 0.05, 0.05], xf: m, bevel: 0.008 });
    B.lathe([[0.125, 0.03], [0.095, 0.22], [0.09, 0.25]], 14, { m: M.RUBBER, c: [0.75, 0.14, 0.02], rough: 0.7, xf: m });
    B.lathe([[0.09, 0.25], [0.07, 0.4]], 14, { m: M.RUBBER, c: [0.8, 0.8, 0.78], rough: 0.6, xf: m });
    B.lathe([[0.07, 0.4], [0.025, 0.68], [0.0, 0.69]], 14, { m: M.RUBBER, c: [0.75, 0.14, 0.02], rough: 0.7, xf: m });
  }

  function bicycle(x, z, yaw, lean) {
    const m = xf([x, 0.34, z], yaw, 0, lean);
    const o = { ...STEEL, c: [0.14, 0.2, 0.22], rough: 0.6, xf: m };
    const wheel = (cx) => {
      const p = [], q = [];
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        p.push([0, Math.sin(a) * 0.32, cx + Math.cos(a) * 0.32]);
        q.push([0, Math.sin(a) * 0.29, cx + Math.cos(a) * 0.29]);
      }
      B.tube(p, 0.018, 6, { m: M.RUBBER, c: [0.02, 0.02, 0.02], closed: true, xf: m });
      B.tube(q, 0.008, 4, { ...o, c: [0.4, 0.4, 0.4], closed: true });
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI;
        B.tube([[0, Math.sin(a) * 0.29, cx + Math.cos(a) * 0.29], [0, -Math.sin(a) * 0.29, cx - Math.cos(a) * 0.29]], 0.0025, 3, { ...o, c: [0.45, 0.45, 0.45] });
      }
    };
    wheel(-0.52);
    wheel(0.52);
    const bb = [0, -0.04, 0.06], seat = [0, 0.46, 0.2], head = [0, 0.48, -0.36], rear = [0, 0, 0.52], front = [0, 0, -0.52];
    for (const [a, b, r] of [[bb, seat, 0.016], [bb, head, 0.019], [[0, 0.42, 0.185], head, 0.016], [bb, rear, 0.011], [[0, 0.4, 0.18], rear, 0.01], [[0, 0.56, -0.33], front, 0.015]]) B.tube([a, b], r, 6, o);
    B.tube([[0, 0.46, 0.2], [0, 0.55, 0.23]], 0.012, 5, o);
    B.cbox([0, 0.57, 0.24], [0.06, 0.02, 0.12], { m: M.RUBBER, c: [0.03, 0.03, 0.03], bevel: 0.015, xf: m });
    B.tube(fillet([[-0.26, 0.64, -0.2], [-0.2, 0.64, -0.34], [0.2, 0.64, -0.34], [0.26, 0.64, -0.2]], 0.06), 0.011, 5, o);
    B.tube([[0, 0.56, -0.33], [0, 0.64, -0.34]], 0.012, 5, o);
    const bo = { ...o, c: [0.3, 0.3, 0.3] };
    for (const y of [0.34, 0.44, 0.54]) B.tube([[-0.15, y, -0.42], [-0.15, y, -0.68], [0.15, y, -0.68], [0.15, y, -0.42]], 0.004, 3, { ...bo, closed: true });
    for (const px of [-0.15, -0.05, 0.05, 0.15]) for (const pz of [-0.42, -0.68]) B.tube([[px, 0.34, pz], [px, 0.54, pz]], 0.003, 3, bo);
    B.tube([[0, -0.04, 0.06], [0.06, -0.04, 0.06], [0.07, -0.2, 0.1]], 0.008, 4, o);
  }

  // 자판기: 사람 대신 골목을 지키는 불빛
  function vending(s, x, z, tint, warm) {
    const w = 1.02, h = 1.86, d = 0.74;
    const cx = x - s * (d / 2 + 0.04);
    B.cbox([cx, h / 2 + 0.06, z], [d / 2, h / 2, w / 2], { m: M.METAL, c: tint, bevel: 0.035, rough: 0.55 });
    B.cbox([cx, 0.03, z], [d / 2 - 0.05, 0.03, w / 2 - 0.05], BLACKM);
    const fx = cx - s * (d / 2 + 0.006);
    const X = () => fx;
    glass(pane(s, X, 0, 0.86, 1.84, z + 0.45, z - 0.45), warm ? [1, 0.86, 0.66] : [0.78, 0.93, 1], 0.85, WIN.VENDING, warm ? 0.3 : 0.7);
    B.cbox([fx - s * 0.005, 0.38, z + 0.05], [0.012, 0.09, 0.3], BLACKM);
    B.cbox([fx - s * 0.012, 0.72, z - 0.3], [0.02, 0.1, 0.09], { ...STEEL, bevel: 0.01 });
    const c = warm ? [2.6, 1.9, 1.2] : [1.7, 2.3, 2.6];
    lights.push({ p: [fx - s * 0.1, 1.45, z + 0.22], n: [-s, -0.15, 0], c: v3.mul(c, 0.9), r: 0.35 });
    lights.push({ p: [fx - s * 0.1, 1.15, z - 0.22], n: [-s, -0.15, 0], c: v3.mul(c, 0.9), r: 0.35 });
  }

  // ───────────────────────── 조립
  BUILDINGS.L.forEach((b, i) => facade(-1, b, i));
  BUILDINGS.R.forEach((b, i) => facade(1, b, i));

  // 골목 끝, 길 건너 담장(안개 속 실루엣)
  B.box(-9, 0, -66, 9, 3.4, -68, { m: M.CONCRETE, c: [0.3, 0.3, 0.32], rough: 1 });

  // 비행 차량이 y 7.2 위로 지나가므로 전봇대와 전선은 그 아래에 둔다
  pole(-2.25, -3.1, 7.4);
  pole(2.15, -13.4, 7.2);
  pole(-2.2, -24, 7.4);
  pole(2.2, -36, 7.4);

  const R2 = rng(77);
  const top = (p, k) => [p.x - p.s * 0.15 + [-0.85, -0.5, 0.5, 0.85][k], p.h - 0.45, p.z];
  const seq = [{ x: -2.3, z: 20, h: 7.5, s: -1 }, ...poles, { x: -2.2, z: -60, h: 7.5, s: -1 }];
  for (let i = 0; i < seq.length - 1; i++) {
    const a = seq[i], b = seq[i + 1];
    for (let k = 0; k < 4; k++) cable(top(a, k), top(b, k), R2.range(0.25, 0.6), 0.013, 14);
    for (let k = 0; k < 3; k++) cable([a.x, a.h - 1.9 - k * 0.14, a.z], [b.x, b.h - 2.0 - k * 0.12, b.z], R2.range(0.3, 0.9), 0.016, 14);
  }
  // 골목을 가로지르는 전선 (비행 차량이 지날 높이는 비워 둔다)
  for (let i = 0; i < 20; i++) {
    const z = 7 - i * 2.9 + R2.range(-0.6, 0.6);
    const y0 = R2.range(5.2, 6.7), y1 = y0 + R2.range(-0.7, 0.5);
    cable([-wallX(-1, z), y0, z], [wallX(1, z - 1), y1, z + R2.range(-1.8, 1.8)], R2.range(0.15, 0.55), R2.range(0.008, 0.017), 12);
  }
  for (let i = 0; i < 12; i++) {
    const z = 4 - i * 1.9;
    const p = poles[i % 2];
    const sd = i % 3 ? 1 : -1;
    cable([p.x, p.h - 1.7 + R2() * 0.5, p.z], [sd * wallX(sd, z), R2.range(4.2, 6.6), z], R2.range(0.15, 0.4), 0.009, 10);
  }

  // 육교 (골목을 가로지르는 통로). 전광판이 걸린다.
  {
    const z0 = -27.2, z1 = -29.0, y = BRIDGE_Y;
    const skin = { m: M.METAL, c: [0.2, 0.27, 0.28], rough: 0.9 };
    B.box(-3.2, y, z0, 3.2, y + 0.26, z1, { m: M.CONCRETE, c: [0.36, 0.37, 0.38] });
    B.box(-3.2, y + 0.26, z0, 3.2, y + 1.25, z0 - 0.07, skin);
    B.box(-3.2, y + 0.26, z1 + 0.07, 3.2, y + 1.25, z1, skin);
    B.box(-3.2, y + 1.25, z0 + 0.03, 3.2, y + 1.31, z0 - 0.1, STEEL);
    for (const z of [z0 - 0.4, z1 + 0.4]) B.cbox([0, y - 0.12, z], [3.2, 0.12, 0.08], STEEL);
    for (let x = -3; x <= 3; x += 1) B.cbox([x, y + 0.7, z0 + 0.02], [0.03, 0.6, 0.03], STEEL);
    for (const x of [-1.6, 1.6]) {
      W.cbox([x, y - 0.06, (z0 + z1) / 2], [0.5, 0.02, 0.03], { c: [0.75, 0.95, 0.9], glow: 0.55, m: WIN.LAMP });
      lights.push({ p: [x, y - 0.2, (z0 + z1) / 2], n: [0, -1, 0], c: [0.9, 1.25, 1.15], r: 0.3 });
    }
    B.box(-2.35, y - 0.02, z0 + 0.05, 2.35, y + 0.9, z0 + 0.2, { ...BLACKM, bevel: 0.02 });
    for (const x of [-1.2, 1.2]) lights.push({ p: [x, y + 0.44, z0 + 0.35], n: [0, -0.2, 1], c: [2.0, 0.5, 0.1], r: 0.6 });
    drips.push([-2.3, y - 0.02, z0 + 0.2, 2.3, z0 + 0.2, 1]);
  }
  for (const [y, r] of [[5.6, 0.16], [5.95, 0.11], [6.2, 0.08]]) B.tube([[-3.2, y, -41.5], [3.2, y, -41.5 - r]], r, 10, { ...STEEL, c: [0.3, 0.28, 0.26] });

  vending(1, wallX(1, -1.6), -1.75, [0.06, 0.16, 0.3], false);
  vending(1, wallX(1, -2.7), -2.82, [0.36, 0.05, 0.035], true);

  trashBag(-2.35, 0.25, 1.15, [0.035, 0.038, 0.045], 3);
  trashBag(-2.5, 0.78, 1.0, [0.2, 0.21, 0.2], 5);
  trashBag(-1.98, 0.62, 0.85, [0.035, 0.038, 0.045], 8);
  trashBag(-2.42, 0.5, 0.8, [0.16, 0.19, 0.2], 11);
  trashBag(2.3, -7.55, 0.95, [0.035, 0.038, 0.045], 13);
  crate(-2.45, 0, -2.3, 0.1, [0.04, 0.22, 0.1]);
  crate(-2.47, 0.29, -2.33, -0.06, [0.04, 0.22, 0.1]);
  crate(-2.43, 0.58, -2.28, 0.15, [0.35, 0.22, 0.03]);
  crate(-2.44, 0, -9.35, -0.1, [0.35, 0.22, 0.03]);
  crate(-2.46, 0.29, -9.33, 0.05, [0.04, 0.22, 0.1]);
  cone(2.1, 1.1);
  cone(1.95, -12.6, 0.02);
  cone(-1.95, -19.9, 1.35);
  bicycle(2.28, -5.4, 0.06, 0.16);
  bicycle(-2.2, -13.6, Math.PI - 0.1, -0.18);
  for (const [x, y, z, w, h, d, ry] of [[-2.4, 0.18, 3.4, 0.28, 0.18, 0.22, 0.2], [-2.45, 0.5, 3.35, 0.24, 0.14, 0.2, -0.15], [2.35, 0.2, -16.1, 0.3, 0.2, 0.25, 0.1], [2.4, 0.2, 3.0, 0.25, 0.2, 0.25, 0.4]]) {
    B.cbox([0, 0, 0], [w, h, d], { m: M.WOOD, c: [0.5, 0.36, 0.22], rough: 1.1, bevel: 0.008, xf: xf([x, y, z], ry) });
  }

  // 오른쪽 벽 배기 덕트
  {
    const x = wallX(1, 3);
    B.tube(fillet([[x, 2.9, 2.9], [x - 0.3, 2.9, 2.9], [x - 0.3, 6.3, 2.9], [x - 0.1, 6.6, 2.9]], 0.25), 0.13, 12, { ...STEEL, c: [0.38, 0.38, 0.36] });
  }
  steam.push({ p: [1.55, 0.02, -3.9], w: 0.9, h: 2.6, k: 0.5, drift: [-0.3, 0, 0.2] }); // 맨홀 김
  steam.push({ p: [-1.2, 0.02, -15.5], w: 1.0, h: 2.8, k: 0.9, drift: [0.3, 0, 0.2] });
  steam.push({ p: [1.1, 0.02, -26], w: 1.3, h: 3.4, k: 0.9, drift: [-0.3, 0, 0.1] });

  // 이발소 회전등
  {
    const x = wallX(1, -13) - 0.24, z = -12.75, y = 1.35;
    B.cyl([x, y - 0.08, z], [x, y, z], 0.07, 0.12, 14, STEEL);
    B.cyl([x, y + 0.75, z], [x, y + 0.86, z], 0.12, 0.05, 14, STEEL);
    B.cbox([x + 0.14, y + 0.38, z], [0.12, 0.03, 0.03], STEEL);
    W.cyl([x, y, z], [x, y + 0.75, z], 0.095, 0.095, 16, { c: [1, 1, 1], glow: 0.9, m: WIN.BARBER });
    lights.push({ p: [x - 0.12, y + 0.4, z + 0.1], n: null, c: [0.9, 0.55, 0.7], r: 0.2 });
  }

  return { B, W, lights, steam, drips, poles };
}
