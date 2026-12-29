// Turns the growth list (horns, spikes, claws, teeth, dorsal blades) into geometry.
import { curve } from './sdf.mjs';
const V = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); },
};
const h1 = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

export function sweep(g, id) {
  const seg = g.seg ?? 12, rad = g.rad ?? 10, pw = g.pow ?? 0.8, sq = g.squash ?? 1;
  const P = curve(g.pts, seg), pos = [], uv = [], idx = [];
  // reference side vector for a stable frame
  let side = g.sideVec ?? [1, 0, 0];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, a = P[Math.max(i - 1, 0)], b = P[Math.min(i + 1, seg)], T = V.norm(V.sub(b, a));
    side = V.norm(V.sub(side, T.map((c) => c * V.dot(side, T))));
    const bi = V.cross(T, side);
    let r = g.r0 * Math.pow(Math.max(1 - t, 0), pw);
    if (g.kind === 'horn') {
      const n = g.ridges ?? 8, ph = t * n, saw = ph - Math.floor(ph);
      r *= 1 + 0.085 * (1 - t) * (1 - Math.abs(saw * 2 - 1) ** 0.7) + 0.03 * Math.sin(ph * 2.1 + id);
    }
    if (g.kind === 'tooth') r *= 1.0;
    for (let k = 0; k <= rad; k++) {
      const an = (k / rad) * Math.PI * 2, c = Math.cos(an) * sq, s = Math.sin(an);
      const rr = r * (1 + (g.kind === 'horn' ? 0.05 * Math.sin(an * 3 + id) * (1 - t) : 0));
      pos.push(P[i][0] + (side[0] * c + bi[0] * s) * rr, P[i][1] + (side[1] * c + bi[1] * s) * rr, P[i][2] + (side[2] * c + bi[2] * s) * rr);
      uv.push(t, k / rad);
    }
  }
  const w = rad + 1;
  for (let i = 0; i < seg; i++) for (let k = 0; k < rad; k++) {
    const a = i * w + k, b = a + 1, c = a + w, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  return { pos, uv, idx };
}

export function growthMesh(list) {
  const pos = [], uv = [], idx = [], kind = [], owner = [], K = { horn: 0, claw: 1, tooth: 2, blade: 3, scute: 4 };
  list.forEach((g0, id) => {
    let g = g0;
    if (g.kind === 'blade') {
      const { z, y, h, l } = g, j = (h1(id) - 0.5) * 0.05;
      g = { ...g, pts: [[j * 0.2, y - 0.12, z + 0.04 * h], [j * 0.6, y + h * 0.38, z - h * 0.10], [j, y + h * 0.78, z - h * 0.34], [j, y + h * 1.02, z - h * 0.72]], r0: l * 0.52, squash: 0.36, seg: 9, rad: 10, pow: 0.72, sideVec: [1, 0, 0] };
    }
    if (g.kind === 'scute') {
      // low keeled cone lying back along the body
      const { p, n, h } = g, at = (u, b) => [p[0] + n[0] * u, p[1] + n[1] * u, p[2] - b];
      g = { ...g, pts: [at(-0.06, -h * 0.35), at(h * 0.34, h * 0.05), at(h * 0.56, h * 0.62), at(h * 0.52, h * 1.10)], r0: h * 0.52, squash: 0.78, seg: 6, rad: 8, pow: 0.62, sideVec: [n[1], -n[0], 0] };
    }
    const m = sweep(g, id), o = pos.length / 3;
    for (const v of m.pos) pos.push(v);
    for (const v of m.uv) uv.push(v);
    for (const v of m.idx) idx.push(v + o);
    for (let i = 0; i < m.uv.length / 2; i++) { kind.push(K[g.kind]); owner.push(id); }
  });
  const P = new Float32Array(pos), I = new Uint32Array(idx), N = new Float32Array(P.length);
  normals(P, I, N);
  // weld normals across the wrap seam
  const key = new Map();
  for (let i = 0; i < P.length / 3; i++) { const k = `${owner[i]}|${P[i * 3].toFixed(5)}|${P[i * 3 + 1].toFixed(5)}|${P[i * 3 + 2].toFixed(5)}`; if (!key.has(k)) key.set(k, []); key.get(k).push(i); }
  for (const g of key.values()) if (g.length > 1) { const s = [0, 0, 0]; for (const i of g) for (let a = 0; a < 3; a++) s[a] += N[i * 3 + a]; const n = V.norm(s); for (const i of g) for (let a = 0; a < 3; a++) N[i * 3 + a] = n[a]; }
  return { pos: P, nor: N, idx: I, uv: new Float32Array(uv), kind, owner };
}

export function normals(P, I, N) {
  N.fill(0);
  for (let i = 0; i < I.length; i += 3) {
    const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const q of [a, b, c]) { N[q] += nx; N[q + 1] += ny; N[q + 2] += nz; }
  }
  for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
}
