// Skin weights: groups compete by distance to their own clay, bones inside a group blend along the chain.
import { BONES, B, NECK, TAIL, HEAD_Z, LEG, WING, FINGER_REST, SPUR_REST, profile } from '../../src/dragon/rig.js';
import { clamp, sstep } from './sdf.mjs';

// axial chain as intervals along z
const AX = [];
{
  const list = [...TAIL].reverse().map((b, i, a) => ({ b, z0: i === 0 ? -15.4 : BONES[a[i - 1]].p[2], z1: BONES[b].p[2] }));
  // tail bone k spans from its own joint towards the next (more negative) joint
  const t = TAIL.map((b, i) => ({ b, z1: BONES[b].p[2], z0: i < TAIL.length - 1 ? BONES[TAIL[i + 1]].p[2] : -15.0 })).reverse();
  AX.push(...t);
  const f = [B.pelvis, B.spine1, B.spine2, B.spine3, B.chest, ...NECK, B.head];
  f.forEach((b, i) => { const z0 = b === B.pelvis ? BONES[TAIL[0]].p[2] : BONES[b].p[2]; const z1 = i < f.length - 1 ? BONES[f[i + 1]].p[2] : HEAD_Z + 3; AX.push({ b, z0, z1 }); });
}
const mids = AX.map((a) => (a.b === B.head ? HEAD_Z + 0.30 : (a.z0 + a.z1) / 2));
function axialW(z, out, w) {
  let i = 0; while (i < mids.length - 1 && z > mids[i + 1]) i++;
  if (z <= mids[0]) { out[AX[0].b] = (out[AX[0].b] || 0) + w; return; }
  if (i >= mids.length - 1) { out[AX[AX.length - 1].b] = (out[AX[AX.length - 1].b] || 0) + w; return; }
  const u = sstep(0, 1, (z - mids[i]) / (mids[i + 1] - mids[i]));
  out[AX[i].b] = (out[AX[i].b] || 0) + w * (1 - u); out[AX[i + 1].b] = (out[AX[i + 1].b] || 0) + w * u;
}
const seg = (p, a, b) => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], q = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], l2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2;
  const t0 = (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / l2, t = clamp(t0, 0, 1);
  return { t: t0, d: Math.hypot(q[0] - d[0] * t, q[1] - d[1] * t, q[2] - d[2] * t), l: Math.sqrt(l2) };
};
// chain: joints[], radius[], bones[] -> distance to clay and per-bone weights
function chainW(p, J, R, bones, soft) {
  let best = 1e9, s = 0, acc = 0, L = [], dist = 1e9;
  for (let i = 0; i < J.length - 1; i++) {
    const q = seg(p, J[i], J[i + 1]), r = R[i] + (R[i + 1] - R[i]) * clamp(q.t, 0, 1), d = q.d - r;
    if (d < best) { best = d; s = acc + clamp(q.t, 0, 1) * q.l; dist = d; }
    L.push(acc); acc += q.l;
  }
  L.push(acc);
  const w = new Array(bones.length).fill(0);
  let rest = 1;
  for (let i = bones.length - 1; i > 0; i--) { const h = soft * Math.min(L[i] - L[i - 1], (L[i + 1] ?? acc) - L[i]); const u = sstep(L[i] - h, L[i] + h, s); const k = rest * u; w[i] = k; rest -= k; }
  w[0] = rest;
  return { d: dist, w };
}
const mir = (p, s) => [p[0] * s, p[1], p[2]];

export function weightsFor(p, part, kind) {
  const out = {}, side = p[0] >= 0 ? 'L' : 'R', q = [Math.abs(p[0]), p[1], p[2]], zl = p[2] - HEAD_Z;
  if (part === 'jaw') { const k = sstep(0.02, 0.50, zl); out[B.jaw] = k; out[B.head] = 1 - k; return out; }
  if (part === 'head') {
    axialW(p[2], out, 1);
    const k = 0.55 * sstep(0.00, -0.30, p[1]) * sstep(0.80, 0.45, zl) * sstep(-0.05, 0.25, zl);
    if (k > 0) { for (const b in out) out[b] *= 1 - k; out[B.jaw] = (out[B.jaw] || 0) + k; }
    return out;
  }
  // body
  const pr = profile(p[2], []), yy = p[1] - pr[0], h = yy > 0 ? pr[2] : pr[3];
  const k0 = Math.hypot(q[0] / pr[1], yy / h), dAx = (k0 - 1) * Math.min(pr[1], h);
  const F = LEG.fore, H = LEG.hind;
  const cand = [
    [dAx, null],
    [chainW(q, [[0.95, -0.36, 4.44], F.b, F.c, F.d, F.e], [0.50, 0.33, 0.20, 0.17, 0.10], [B['armA' + side], B['armB' + side], B['hand' + side], B['toeF' + side]], 0.32), ['armA', 'armB', 'hand', 'toeF'], 0.17],
    [chainW(q, [[0.84, -0.34, 0.18], H.b, H.c, H.d, H.e], [0.72, 0.40, 0.19, 0.18, 0.12], [B['legA' + side], B['legB' + side], B['foot' + side], B['toeH' + side]], 0.32), ['legA', 'legB', 'foot', 'toeH'], 0.20],
  ];
  const S = [WING.S[0] + 0.12, WING.S[1] + 0.02, WING.S[2]];
  const wing = chainW(q, [S, WING.E, WING.W], [0.40, 0.22, 0.15], [B['hum' + side], B['fore' + side]], 0.22);
  const wk = {};
  wk[B['hum' + side]] = wing.w[0]; wk[B['fore' + side]] = wing.w[1];
  // wrist, thumb, finger roots, spur
  const dW = Math.hypot(q[0] - WING.W[0], q[1] - WING.W[1], q[2] - WING.W[2]);
  const past = seg(q, WING.E, WING.W);
  const wrist = sstep(0.955, 1.02, past.t);
  if (wrist > 0) { for (const b in wk) wk[b] *= 1 - wrist; wk[B['wrist' + side]] = wrist; }
  let bestF = 1e9, fi = -1, ft = 0;
  WING.fingers.forEach((f, i) => { const j = FINGER_REST.L[i], s = seg(q, j[0], j[1]); const d = s.d - 0.10; if (s.t > 0 && d < bestF) { bestF = d; fi = i; ft = s.t * s.l; } });
  let dw = Math.min(wing.d, dW - 0.2);
  if (fi >= 0 && bestF < 0.12) { const k = sstep(0.10, 0.45, ft) * sstep(0.12, 0.02, bestF); for (const b in wk) wk[b] *= 1 - k; wk[B[`f${fi}a${side}`]] = (wk[B[`f${fi}a${side}`]] || 0) + k; dw = Math.min(dw, bestF); }
  const sp = seg(q, SPUR_REST.L[0], SPUR_REST.L[1]);
  if (sp.t > 0) { const k = sstep(0.15, 0.55, sp.t * sp.l) * sstep(0.16, 0.04, sp.d - 0.12); if (k > 0) { for (const b in wk) wk[b] *= 1 - k; wk[B['spur' + side]] = (wk[B['spur' + side]] || 0) + k; dw = Math.min(dw, sp.d - 0.12); } }
  const thumb = seg(q, [7.71, 1.96, 5.51], [8.05, 2.11, 6.35]);
  if (thumb.t > 0 && thumb.t < 1.2 && thumb.d < 0.25) dw = Math.min(dw, thumb.d - 0.12);
  // competition
  const E = (d, k) => Math.exp(-Math.max(d, 0) / k);
  let a = E(dAx, 0.15), f = E(cand[1][0].d, cand[1][2]) * sstep(2.6, 3.3, q[2]) * sstep(0.35, -0.1, p[1]), hh = E(cand[2][0].d, cand[2][2]) * sstep(2.9, 2.2, q[2]) * sstep(0.55, 0.0, p[1]), w = E(dw, 0.15) * (q[0] > 0.45 ? 1 : 0);
  // near the body core the limbs never own everything
  const pw = 2.2; a = a ** pw; f = f ** pw; hh = hh ** pw; w = w ** pw;
  const sum = a + f + hh + w || 1;
  axialW(p[2], out, a / sum);
  const put = (c, m) => c[0].w.forEach((v, i) => { const b = B[c[1][i] + side]; out[b] = (out[b] || 0) + v * m; });
  put(cand[1], f / sum); put(cand[2], hh / sum);
  for (const b in wk) out[b] = (out[b] || 0) + wk[b] * (w / sum);
  return out;
}

// Laplacian smoothing of the weight maps over the mesh, then keep the four strongest
export function smoothWeights(W, idx, n, rounds, lock) {
  const adj = Array.from({ length: n }, () => new Set());
  for (let i = 0; i < idx.length; i += 3) for (let e = 0; e < 3; e++) { const a = idx[i + e], b = idx[i + ((e + 1) % 3)]; adj[a].add(b); adj[b].add(a); }
  for (let r = 0; r < rounds; r++) {
    const N = new Array(n);
    for (let i = 0; i < n; i++) {
      if (lock && lock(i)) { N[i] = W[i]; continue; }
      const o = {}, A = adj[i], k = 0.5 / (A.size || 1);
      for (const b in W[i]) o[b] = W[i][b] * 0.5;
      for (const j of A) for (const b in W[j]) o[b] = (o[b] || 0) + W[j][b] * k;
      N[i] = o;
    }
    W = N;
  }
  return W;
}
export function pack4(W, idxOut, wOut, o) {
  const e = Object.entries(W).sort((a, b) => b[1] - a[1]).slice(0, 4);
  let s = 0; for (const [, w] of e) s += w;
  let rem = 255;
  e.forEach(([b, w], i) => { const q = i === e.length - 1 ? rem : Math.min(rem, Math.round((w / s) * 255)); idxOut[o + i] = +b; wOut[o + i] = q; rem -= q; });
  if (rem > 0) wOut[o] += rem;
}
