import * as THREE from 'three';
import { rng, rt, R as RR, U } from '../engine/core.js';
import { Mesh3, M4, fbm3, rubbleGeo } from '../engine/geo.js';
import { stoneMat, barkMat, sunCasterMat, reliefMat, reliefGeo } from '../engine/materials.js';
import { PANEL } from '../engine/relief.js';
import { SET, HALL_CUES, MURAL_CUES, TREASURE } from '../timeline.js';

const { x: CX, z: CZ, R, floor: F } = SET.hall, rad = Math.PI / 180;
export const pol = (deg, r, y) => [CX + r * Math.sin(deg * rad), y, CZ + r * Math.cos(deg * rad)];
const FACE = 60, MURAL = 240;
// 빛은 보물의 앞쪽 위에서 비스듬히 내려온다
export const BEAM_DIR = new THREE.Vector3(Math.sin(FACE * rad) * 0.27, 1, Math.cos(FACE * rad) * 0.27).normalize();
export const BEAM_R = 1.45;
export const ALTAR_TONE = [0.80, 0.65, 0.48]; // 제단과 단은 더 짙은 사암이다. 센 빛에서도 하얗게 뜨지 않고 금이 먼저 보인다
const cyl = (r0, y = 0) => (u, v, d) => { const a = u / r0, r = r0 - d; return [CX + r * Math.sin(a), y + v, CZ + r * Math.cos(a)]; };
const cylOut = (r0, y = 0) => (u, v, d) => { const a = u / r0, r = r0 + d; return [CX + r * Math.sin(a), y + v, CZ + r * Math.cos(a)]; };
const norm = d => ((d % 360) + 540) % 360 - 180;

function column(m, h, r, seed, broken) { // 원점에 서 있는 기둥. broken이면 위가 깨져 있다
  const q = rng(seed); m.block([0, 0.11, 0], [r * 2.7, 0.24, r * 2.7], { rnd: q, res: 0.3, r: 0.04, skip: 'y', front: 2, aoK: 3 });
  const prof = [[r * 1.28, 0.22], [r * 1.34, 0.30], [r * 1.26, 0.40], [r * 1.06, 0.44]]; m.lathe(prof, { seg: 28, rough: 0.02, seed: seed * 3, sub: 2, aux: () => [0.9, 0.4, 0.05, 0] });
  let y = 0.44; const top = broken ? h * broken : h - 0.5; let k = 0;
  while (y < top - 0.05) {
    let dh = Math.min(top - y, q.r(0.62, 0.95)); if (top - y - dh < 0.3) dh = top - y; const a0 = q() * 0.05, ox = q.r(-0.014, 0.014), oz = q.r(-0.014, 0.014), last = broken && y + dh >= top - 0.01, e = 0.03, tn = q();
    const rr = y2 => r * (1 - 0.10 * (y2 / h)); const pr = [[rr(y) - 0.05, y], [rr(y) - e * 0.5, y + 0.012], [rr(y), y + e + 0.01]]; const ns = Math.max(2, Math.round(dh / 0.16)); for (let i = 1; i < ns; i++) pr.push([rr(y + dh * i / ns), y + dh * i / ns]); pr.push([rr(y + dh), y + dh - e - 0.01], [rr(y + dh) - e * 0.5, y + dh - 0.012], [rr(y + dh) - 0.05, y + dh]); if (last) pr.push([rr(y + dh) * 0.55, y + dh + 0.03], [0, y + dh + 0.05]);
    const yb = y, yt = y + dh, tilt = [q.r(-0.5, 0.5), q.r(-0.5, 0.5)];
    m.lathe(pr, { seg: 40, flute: [16, 0.055], rough: 0.022, seed: seed * 7 + k, post: (x, yy, z) => { if (last) { const c = yt - 0.42 + tilt[0] * x + tilt[1] * z + fbm3(x * 4 + seed, 1, z * 4, 3) * 0.5; if (yy > c) yy = c; } const c = Math.cos(a0), s = Math.sin(a0); return [x * c - z * s + ox, yy, x * s + z * c + oz]; }, aux: (u, v, p) => [Math.min(1, 0.22 + Math.min(Math.abs(p[1] - yb), last ? 9 : Math.abs(p[1] - yt)) * 22), tn, 0.02, last && p[1] > yt - 0.6 ? 0.5 : 0] });
    y += dh; k++;
  }
  if (!broken) { m.lathe([[r * 0.93, h - 0.5], [r * 1.02, h - 0.46], [r * 0.95, h - 0.42], [r * 1.0, h - 0.36], [r * 1.34, h - 0.16]], { seg: 32, sub: 2, rough: 0.015, seed: seed * 5 }); m.block([0, h - 0.08, 0], [r * 2.8, 0.17, r * 2.8], { rnd: q, res: 0.3, r: 0.03, front: 2, aoK: 2 }); }
}

export function buildHall(root, torches, rocks, arts) {
  const g = new THREE.Group(); root.add(g);
  const mat = stoneMat(-0.13, 0.22, 0.75, F), casters = [];
  const addMesh = (m, o = {}) => { const k = new THREE.Mesh(m.build(), o.mat || mat); g.add(k); if (o.cast) { torches.caster(k, { zone: 'h' }); } if (o.sun) casters.push(k); return k; };

  /* 벽: 60도씩 나누어 보이는 조각만 그린다. 벽화와 부조판, 문 자리는 비워 둔다 */
  const r = rng(303), L = R * rad, PW = 1.88, PH = PW * PANEL.h / PANEL.w, PY = 0.94, map = cyl(R, F), plate = reliefGeo(PW, PH, 44, 48);
  const slots = []; for (let d = 30; d < 360; d += 30) if (Math.abs(norm(d - MURAL)) > 24) slots.push(d);
  const at = (deg, hw) => [-360, 0, 360].map(o => [(deg + o) * L - hw, (deg + o) * L + hw]);
  const rest = (list, a, b) => { let out = [[a, b]]; for (const [p, q] of list) out = out.flatMap(([x, y]) => (q <= x || p >= y ? [[x, y]] : [[x, Math.min(y, p)], [Math.max(x, q), y]].filter(([s, e]) => e - s > 0.06))); return out; };
  const noMid = [...at(MURAL, 3.10), ...slots.flatMap(d => at(d, PW / 2 + 0.13))], noTop = at(0, 1.25);
  for (let s = 0; s < 6; s++) {
    const m = new Mesh3(), a0 = (-30 + s * 60) * L, a1 = a0 + 60 * L, o = { rnd: r, h: [0.40, 0.62], w: [0.7, 1.45], res: 0.3, b: 0.042, D: 0.2, push: 0.04, breakage: 0.38 };
    m.bricks(a0, a1, 0, 0.80, (p, q, d) => map(p, q, d + 0.07), { ...o, h: [0.38, 0.42], w: [0.9, 1.5], moss: 0.04 });
    for (const [x, y] of rest(noMid, a0, a1)) m.bricks(x, y, 0.80, 3.93, map, { ...o, w: [0.45, 1.1] });
    for (const d of slots) if (d * L >= a0 - 1e-6 && d * L < a1 - 1e-6 || (d - 360) * L >= a0 - 1e-6 && (d - 360) * L < a1 - 1e-6) { // 부조판 둘레의 돌 틀
      const c = d * L > a1 - 1e-6 ? (d - 360) * L : d * L, h = PW / 2, f = (x0, x1, y0, y1, k = 0.06) => m.face(x0 + 0.006, x1 - 0.006, y0 + 0.006, y1 - 0.006, (p, q, e) => map(p, q, e + k), { rnd: r, b: 0.026, D: 0.16, res: 0.2, push: 0.012, breakage: 0.5 });
      f(c - h - 0.13, c + h + 0.13, 0.80, PY); f(c - h - 0.13, c + 0.2, PY + PH, PY + PH + 0.17, 0.09); f(c + 0.2, c + h + 0.13, PY + PH, PY + PH + 0.17, 0.08);
      for (const k of [-1, 1]) for (let i = 0; i < 4; i++) f(c + k * (h + 0.065) - 0.065, c + k * (h + 0.065) + 0.065, PY + PH * i / 4, PY + PH * (i + 1) / 4);
      m.bricks(c - h - 0.13, c + h + 0.13, PY + PH + 0.17, 3.93, map, { ...o, h: [0.36, 0.5], w: [0.6, 1.1] });
      const k = new THREE.Mesh(plate, reliefMat(arts[(d / 30 + 1) % 4], [PW, PH], PANEL.depth * 1.5, -0.14, 0.10, { floorY: F, pig: 0.9 })); k.position.set(...pol(d, R + 0.035, F + PY + PH / 2)); k.rotation.y = d * rad + Math.PI; g.add(k);
    }
    for (const [x, y] of rest(noTop, a0, a1)) m.bricks(x, y, 4.17, 7.3, map, { ...o, h: [0.46, 0.66], w: [0.85, 1.5] });
    { let u = a0; while (u < a1 - 0.02) { let w = Math.min(a1 - u, r.r(0.75, 1.25)); if (a1 - u - w < 0.4) w = a1 - u; const d = norm((u + w / 2) / L); if (Math.abs(d) > 11) m.face(u + 0.007, u + w - 0.007, 3.93, 4.17, (p, q, e) => map(p, q, e + 0.13), { rnd: r, b: 0.03, D: 0.26, res: 0.22, push: 0.012, breakage: 0.55 }); u += w; } } // 벽을 한 바퀴 도는 돌림띠
    addMesh(m);
  }
  { // 문 둘레와 벽화 둘레
    const m = new Mesh3();
    for (const s of [-1, 1]) for (let y = 0; y < 3.0; y += 0.6) m.block([s * 1.06, y + 0.3, CZ + R + 0.06], [0.38, 0.585, 0.5], { rnd: r, res: 0.2, front: -3, aoK: 5 });
    m.block([0, 2.78, CZ + R + 0.03], [2.6, 0.46, 0.55], { rnd: r, res: 0.22, front: -3, aoK: 5, breakage: 1 });
    const c = MURAL * L, hw = 3.05; let u = c - hw - 0.1; while (u < c + hw) { const w = Math.min(r.r(0.7, 1.2), c + hw + 0.1 - u); for (const [a, b] of [[0.58, 0.8]]) m.face(u + 0.008, u + w - 0.008, a, b, (p, q, d) => map(p, q, d + 0.14), { rnd: r, b: 0.03, D: 0.22, res: 0.2 }); u += w; }
    for (const s of [-1, 1]) for (let y = 0.8; y < 3.9; y += 0.52) m.face(c + s * hw - 0.13, c + s * hw + 0.13, y + 0.008, Math.min(y + 0.52, 3.93) - 0.008, (p, q, d) => map(p, q, d + 0.08), { rnd: r, b: 0.03, D: 0.2, res: 0.2 });
    addMesh(m);
  }
  { const m = new Mesh3(); m.grid(72, 1, (u, v) => { const p = cyl(R + 0.16, F)(u * 2 * Math.PI * (R + 0.16), v * 7.3, 0); return p; }, { aux: () => [0.03, 0.5, 0, 0] }); m.idx = m.idx.filter((_, i) => { const t = Math.floor(i / 6) % 72; return t > 2 && t < 69; }); addMesh(m, { mat: stoneMat(-0.3, 0.2, 0, F, false, { side: THREE.DoubleSide }) }); }

  /* 바닥: 동심원 포장 */
  {
    const m = new Mesh3(), q = rng(911); const rings = [2.62, 3.35, 4.15, 5.0, 5.95, 6.95, 8.15];
    for (let i = 0; i < rings.length - 1; i++) { const a = rings[i], b = rings[i + 1], n = Math.round((a + b) * Math.PI / r.r(0.95, 1.25)); for (let k = 0; k < n; k++) { const A = (k + i * 0.37) / n * 360, B2 = (k + 1 + i * 0.37) / n * 360, mid = (a + b) / 2, lm = mid * rad, sunk = r() < 0.02; // 드물게 한 장이 내려앉아 있다
      m.face(A * lm + 0.012, B2 * lm - 0.012, a + 0.012, b - 0.012, (u, v, d) => pol(u / lm, v, F + d - (sunk ? 0.055 : 0)), { rnd: sunk ? q : r, b: 0.028, D: sunk ? 0.05 : 0.11, res: 0.28, push: 0.022, moss: sunk ? 0.16 : 0.02 }); } }
    m.grid(48, 1, (u, v) => pol(u * 360, 2.4 + v * 6, F - 0.09), { aux: () => [0.06, 0.5, 0.15, 0] });
    addMesh(m);
  }
  /* 제단 단 */
  {
    const m = new Mesh3(); const st = [[2.66, 0.22], [2.08, 0.44], [1.52, 0.66]];
    st.forEach(([q, h], i) => { const n = [18, 14, 10][i], inner = [2.0, 1.45, 0][i]; for (let k = 0; k < n; k++) { const A = (k + i * 0.3) / n * 360, B2 = A + 360 / n, lq = q * rad; m.face(A * lq + 0.01, B2 * lq - 0.01, h - 0.215, h - 0.055, cylOut(q, F), { rnd: r, b: 0.03, D: 0.12, res: 0.22, push: 0.012 }); const mid = (q + inner) / 2 * rad; m.face(A * mid + 0.01, B2 * mid - 0.01, inner, q + 0.025, (u, v, d) => pol(u / mid, v, F + h + d), { rnd: r, b: 0.03, D: 0.12, res: 0.24, push: 0.008 }); } });
    addMesh(m, { sun: true, cast: true, mat: stoneMat(-0.13, 0.22, 0.75, F, false, { tone: ALTAR_TONE }) });
  }

  /* 기둥 고리: 12개 가운데 벽화 앞 두 개는 밑동만 남았다 */
  const cols = {}; const colGeo = (key, h, b) => cols[key] || (cols[key] = (() => { const m = new Mesh3(); column(m, h, 0.40, key.length * 7 + (b ? b * 50 : 1) + key.charCodeAt(0), b); return m.build(); })());
  const CH = 6.1, plan = { 225: 0.17, 255: 0.13, 105: 0.62, 165: 0.42, 15: 0.27 };
  for (let d = 15; d < 360; d += 30) { const b = plan[d]; const geo = b ? colGeo('b' + d, CH, b) : colGeo(d % 60 === 15 ? 'a' : 'cc', CH); const k = new THREE.Mesh(geo, mat); k.position.set(...pol(d, 6.2, F)); k.rotation.y = d * rad; k.updateMatrix(); g.add(k); torches.caster(k, { zone: 'h' }); casters.push(k); }
  { // 기둥 위 들보와 회랑 천장
    const m = new Mesh3(); for (let d = 0; d < 360; d += 15) { const dd = norm(d + 7.5); if ((d + 7.5 > 218 && d + 7.5 < 262) || (d + 7.5 > 158 && d + 7.5 < 172) || (d + 7.5 > 98 && d + 7.5 < 112) || d < 45 || d >= 345) continue; void dd; const u0 = d * 6.2 * rad, u1 = (d + 15) * 6.2 * rad, y = F + CH; m.block([(u0 + u1) / 2, y + 0.30, 0], [u1 - u0 - 0.02, 0.6, 0.72], { rnd: r, res: 0.3, r: 0.035, front: -2, aoK: 1.2, map: (x, yy, z) => pol(x / 6.2 / rad, 6.2 + z, yy) }); }
    for (let i = 0; i < 2; i++) { const a = 5.9 + i * 1.05, b = a + 1.05; const n = 26; for (let k = 0; k < n; k++) { const A = (k + i * 0.5) / n * 360, mid = (a + b) / 2 * rad; if (r() < 0.06) continue; m.face(A * mid + 0.012, (A + 360 / n) * mid - 0.012, a + 0.01, b - 0.01, (u, v, d) => pol(u / mid, v, F + CH + 0.66 - d), { rnd: r, b: 0.035, D: 0.2, res: 0.35, push: 0.03 }); } }
    addMesh(m, { cast: true });
  }
  /* 돔: 안쪽으로 내쌓은 고리. 빛줄기가 지나는 자리는 무너져 뚫려 있다 */
  {
    const m = new Mesh3(), y0 = F + CH + 0.62, N = 10, hole = (p, k) => { const t = (p[1] - TREASURE[1]) / BEAM_DIR.y, hx = p[0] - TREASURE[0] - BEAM_DIR.x * t, hz = p[2] - TREASURE[2] - BEAM_DIR.z * t; return Math.hypot(hx, hz) < k; };
    const P = i => { const a = i / N * 1.30; return [6.15 * Math.cos(a) + 0.0, y0 + 4.9 * Math.sin(a)]; };
    for (let i = 0; i < N; i++) { const [ra, ya] = P(i), [rb, yb] = P(i + 1), n = Math.max(7, Math.round(ra * 6.283 / r.r(0.95, 1.2)));
      for (let k = 0; k < n; k++) { const A = (k + (i % 2) * 0.5) / n * 360, B2 = A + 360 / n, c = pol((A + B2) / 2, (ra + rb) / 2, (ya + yb) / 2); if (hole(c, 1.62 + r() * 0.35)) continue; const near = hole(c, 2.5), sag = near ? r.r(0, 0.12) : 0;
        m.block([0, 0, 0], [1, 1, 1].map((_, q) => [(B2 - A) * rad * ra - 0.02, yb - ya + 0.06, 0.55][q]), { rnd: r, res: 0.3, r: 0.045, chip: 0.09, skip: 'Z', front: -3, aoK: 3.2, breakage: near ? 1 : 0.3, breakSize: near ? 2 : 1, rot: M4(0, 0, 0, near ? r.r(-0.08, 0.08) : 0, 0, near ? r.r(-0.08, 0.08) : 0), map: (x, y, z) => { const q = pol((A + B2) / 2 + x / ra / rad, (ra + rb) / 2 + 0.22 + z, (ya + yb) / 2 + y - sag); return q; } }); } }
    addMesh(m, { sun: false });
    // 돔 바깥의 어둠(구멍은 비워 둔다)
    const s = new Mesh3(); s.grid(48, 14, (u, v) => { const [q, y] = P(v * N); return pol(u * 360, q + 0.62, y + 0.25); }, { aux: () => [0.02, 0.5, 0, 0] }); const gg = s.build(); const ix = Array.from(gg.index.array), pp = gg.attributes.position.array, keep = []; for (let i = 0; i < ix.length; i += 3) { const q = [0, 1, 2].map(k => (pp[ix[i] * 3 + k] + pp[ix[i + 1] * 3 + k] + pp[ix[i + 2] * 3 + k]) / 3); if (!hole(q, 1.9)) keep.push(ix[i], ix[i + 1], ix[i + 2]); } gg.setIndex(keep); g.add(new THREE.Mesh(gg, stoneMat(-0.3, 0.2, 0, F, false, { side: THREE.DoubleSide })));
  }
  /* 양쪽 계단과 참 */
  {
    const m = new Mesh3(), ri = 6.78, ro = 8.0, n = 20, a0 = 9.5, da = 2.75, rise = -F / (n + 1);
    for (const s of [-1, 1]) {
      for (let i = 0; i < n; i++) { const A = s * (a0 + i * da), y = -rise * (i + 1), mid = (ri + ro) / 2; m.block([0, 0, 0], [da * rad * mid + 0.05, 0.42, ro - ri], { rnd: r, res: 0.3, r: 0.03, skip: 'yZ', front: 2, aoK: 5, breakage: 0.5, breakSize: 1.6, map: (x, yy, z) => pol(A + s * da / 2 + x / mid / rad, mid + z, y - 0.21 + yy) }); }
      // 안쪽 옆벽
      const map = (u, v, d) => pol(s * u / ri / rad, ri + 0.05 - d, F + v); m.bricks(a0 * ri * rad, (a0 + n * da) * ri * rad, 0, 4.2, map, { rnd: r, h: [0.38, 0.5], w: [0.6, 1.0], res: 0.28, b: 0.03, D: 0.14, skip: (u, v, w, h) => v + h * 0.5 > -F - rise * ((u / ri / rad - a0) / da + 1) - 0.1 });
    }
    m.block([0, -0.14, CZ + 7.35], [3.0, 0.28, 1.95], { rnd: r, res: 0.3, r: 0.04, front: 2, aoK: 4, breakage: 1, breakSize: 2 });
    for (const x of [-0.78, 0.78]) m.block([x, -2.25, CZ + 7.2], [1.3, 3.95, 1.3], { rnd: r, res: 0.4, r: 0.05, front: -3, aoK: 3 });
    m.bricks(-1.45, 1.45, 0, 3.95, (u, v, d) => [u, F + v, CZ + 6.5 - d], { rnd: r, h: [0.4, 0.55], w: [0.6, 1.0], res: 0.28, b: 0.03, D: 0.14 });
    addMesh(m, { cast: false });
  }
  /* 쓰러진 기둥 토막 */
  {
    const m = new Mesh3(), src = new Mesh3(); column(src, 6.1, 0.38, 77, 0.45); const a = src.build(); const p = pol(212, 5.1, F + 0.36); m.add(a, M4(p[0], p[1], p[2], 1.53, 2.1, 0.0)); const p2 = pol(272, 4.55, F + 0.34); const s2 = new Mesh3(); column(s2, 6.1, 0.37, 79, 0.26); m.add(s2.build(), M4(p2[0], p2[1], p2[2], 1.50, -0.5, 0.0)); addMesh(m, { cast: true, sun: true });
  }
  /* 돌무더기 */
  {
    const list = []; const q = rng(55); const pile = (d, rr, n, sp, sz) => { for (let i = 0; i < n; i++) { const e = Math.pow(q(), 0.7) * sp, a = q() * 6.283, s = sz * (0.25 + Math.pow(q(), 2.2)); const c = pol(d, rr, 0); list.push([c[0] + Math.cos(a) * e, F + s * 0.35 + Math.max(0, (1 - e / sp)) * sz * 0.35, c[2] + Math.sin(a) * e, s]); } };
    pile(225, 6.3, 34, 1.3, 0.42); pile(256, 6.2, 34, 1.3, 0.42); pile(165, 6.0, 22, 1.2, 0.4); pile(105, 6.1, 18, 1.1, 0.35); pile(15, 6.1, 30, 1.3, 0.42); pile(240, 4.6, 16, 1.4, 0.24); pile(60, 3.6, 16, 2.0, 0.16); pile(300, 4.2, 16, 2.0, 0.2); pile(20, 4.5, 14, 2.0, 0.16);
    for (let i = 0; i < 120; i++) { const d = q() * 360, rr = 2.9 + q() * 4; const c = pol(d, rr, 0); const s = 0.03 + 0.09 * q() * q(); list.push([c[0], F + s * 0.3, c[2], s]); }
    rocks(g, list, mat, torches, 'h', 11);
  }
  /* 구멍에서 늘어진 뿌리 */
  const bark = barkMat(-0.02, { color: [0.15, 0.12, 0.085] });
  {
    const m = new Mesh3(), q = rng(81); const top = 9.0;
    for (let i = 0; i < 30; i++) { const a = q() * 6.283, t = (q.r(5.3, 6.9) - TREASURE[1]) / BEAM_DIR.y, rr = 1.45 + q() * 0.45, c = [TREASURE[0] + BEAM_DIR.x * t + Math.cos(a) * rr, TREASURE[1] + BEAM_DIR.y * t, TREASURE[2] + BEAM_DIR.z * t + Math.sin(a) * rr]; const len = q.r(0.8, 3.6), n = 14, pts = []; for (let k = 0; k <= n; k++) { const f = k / n; pts.push([c[0] + (fbm3(i * 3.1, f * 2.2, 1, 2)) * 0.55 * f - Math.cos(a) * 0.5 * (1 - f) * -1 * (f < 0.15 ? 1 - f / 0.15 : 0), c[1] + 0.5 - f * (len + 0.5), c[2] + fbm3(i * 3.1, f * 2.2, 9, 2) * 0.55 * f]); } m.tube(pts, f => (0.030 * q.r(0.4, 1.0) + 0.004) * (1 - f * 0.75), { seg: 5, tone: i / 30, flex: f => f * f * 0.9 }); }
    void top; const k = new THREE.Mesh(m.build(), bark); g.add(k);
  }

  /* 횃불: 카메라가 들어서는 순서대로 */
  [195, 135, 285, 315, 75, 345].forEach((d, i) => { const p = pol(d, 6.2 - 0.40 - 0.24, F + 2.55); const ax = [-Math.sin(d * rad), -Math.cos(d * rad)]; torches.add({ group: g, p, axis: ax, cue: HALL_CUES[i], power: 1.5, scale: 1.25, seed: 50 + i * 3.3 }); });
  // 벽화 앞 밑동 위의 불그릇
  const bowl = new Mesh3(); bowl.lathe([[0.0, 0.0], [0.10, 0.0], [0.11, 0.03], [0.06, 0.07], [0.07, 0.10], [0.17, 0.16], [0.215, 0.25], [0.20, 0.255], [0.15, 0.18], [0, 0.15]], { seg: 24, sub: 2, rough: 0.012 }); const bg = bowl.build();
  const tops = { 225: F + CH * 0.17 - 0.24, 255: F + CH * 0.13 - 0.22 };
  [225, 255].forEach((d, i) => { const p = pol(d, 6.05, tops[d]); const k = new THREE.Mesh(bg, mat); k.position.set(...p); k.scale.setScalar(0.9); g.add(k); torches.add({ group: g, p: [p[0], p[1] + 0.20, p[2]], axis: [-Math.sin(d * rad), -Math.cos(d * rad)], cue: MURAL_CUES[i], power: 1.9, scale: 0.85, bowl: true, seed: 80 + i * 5 }); });

  /* 빛기둥의 정적 그림자(한 번만 그린다) */
  const sh = new THREE.DepthTexture(1024, 1024, THREE.UnsignedIntType); sh.compareFunction = THREE.LessEqualCompare; sh.minFilter = sh.magFilter = THREE.LinearFilter;
  const srt = new THREE.WebGLRenderTarget(1024, 1024, { depthTexture: sh }); const lc = new THREE.OrthographicCamera(-2.2, 2.2, 2.2, -2.2, 0.5, 14);
  const T = new THREE.Vector3(...TREASURE); lc.position.copy(T).addScaledVector(BEAM_DIR, 8); lc.up.set(0, 0, 1); lc.lookAt(T); lc.updateMatrixWorld(true); lc.updateProjectionMatrix();
  const smat = new THREE.Matrix4().makeScale(0.5, 0.5, 0.5).setPosition(0.5, 0.5, 0.5).multiply(lc.projectionMatrix).multiply(lc.matrixWorldInverse);
  const api = { group: g, casters, mat, bark, sun: { tex: sh, mat: smat },
    bakeSun() { const sc = new THREE.Scene(), cm = sunCasterMat(); g.updateMatrixWorld(true); for (const c of casters) { const k = new THREE.Mesh(c.geometry, cm); k.matrixAutoUpdate = false; k.matrix.copy(c.matrixWorld); k.matrixWorld.copy(c.matrixWorld); k.frustumCulled = false; sc.add(k); } sc.matrixWorldAutoUpdate = false; RR.gl.setRenderTarget(srt); RR.gl.clear(true, true, false); RR.gl.render(sc, lc); },
    // 고보 좌표: 빛에 수직인 평면
    gobo() { const X = new THREE.Vector3(1, 0, 0).addScaledVector(BEAM_DIR, -BEAM_DIR.x).normalize(), Y = new THREE.Vector3().crossVectors(BEAM_DIR, X), k = 1 / (2 * BEAM_R / 0.66); return { x: [X.x * k, X.y * k, X.z * k, 0.5 - T.dot(X) * k], y: [Y.x * k, Y.y * k, Y.z * k, 0.5 - T.dot(Y) * k] }; } };
  void U; void rt; return api;
}

/* 돌덩이 네 종류를 인스턴스로 뿌린다 */
export function makeRocks() {
  const geos = [1, 2, 3, 4].map(i => rubbleGeo(i, i < 3 ? 4 : 3));
  return (group, list, mat, torches, zone, seed) => { const q = rng(seed); const by = [[], [], [], []]; list.forEach((l, i) => by[i % 4].push(l)); by.forEach((b, i) => { if (!b.length) return; const m = new THREE.InstancedMesh(geos[i], mat, b.length); b.forEach((l, k) => m.setMatrixAt(k, M4(l[0], l[1], l[2], q.r(-0.4, 0.4), q() * 6.283, q.r(-0.4, 0.4), l[3] * q.r(0.8, 1.3), l[3] * q.r(0.55, 0.95), l[3] * q.r(0.8, 1.3)))); m.computeBoundingSphere(); group.add(m); if (zone) torches.caster(m, { zone }); }); };
}
