// Bakes the set of shot 2: the side of the dragon's face as a height map (seen along x) and the frosted rock in the foreground.
// usage: node tools/bake/closeup.mjs
import fs from 'node:fs';
import path from 'node:path';
import { Sculpt, surfaceNets, smin, clamp, sstep, mix, noise3, fbm3, facet3, eul } from './sdf.mjs';
import { head } from './dragon.mjs';
import { writePack } from './pack.mjs';
const t0 = Date.now(), log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...a);

// ---------- face: the same skull as the flying dragon, without its sculpted lids (shot 2 has moving ones)
const face = new Sculpt(head.base); face.p = head.p.filter((_, i) => i !== 11 && i !== 12);
face.tube([[.56, .62, 1.86], [.66, .735, 1.62], [.715, .775, 1.40], [.70, .735, 1.16], [.64, .63, 1.00]], [.030, .042, .050, .046, .034], .05);        // heavy fold hanging from the brow over the upper lid
face.tube([[.60, .40, 1.86], [.69, .315, 1.62], [.715, .27, 1.42], [.70, .30, 1.18], [.64, .40, 1.00]], [.028, .036, .042, .038, .030], .05);         // bag under the lower lid
face.tube([[.60, .245, 1.98], [.735, .20, 1.60], [.77, .20, 1.30], [.77, .27, 1.02]], [.030, .040, .046, .040], .06);
face.tube([[.60, .56, 1.02], [.70, .55, .84], [.78, .50, .62]], [.05, .05, .04], .06);                                                               // crease running back from the outer corner
const Z0 = .46, Z1 = 2.54, Y0 = -.10, Y1 = 1.06, NZ = 392, NY = 219, X = new Float32Array(NZ * NY);
for (let j = 0; j < NY; j++) for (let i = 0; i < NZ; i++) { const z = mix(Z0, Z1, i / (NZ - 1)), y = mix(Y0, Y1, j / (NY - 1)); let x = 1.30, hit = false; for (let k = 0; k < 160; k++) { const d = face.eval(x, y, z); if (d < .0006) { hit = true; break; } x -= Math.max(d * .7, .0012); if (x < 0) break; } X[i + j * NZ] = hit ? x : -.2; }
// close the socket: the shot has its own eye and lids, so the skin only has to lead up to them - a fold under the brow, a bag below, a low ridge towards the tear duct
{ const [EX, EY, EZ] = [.515, .53, 1.46], RL = .229, U = X.slice(), at = (i, j) => [mix(Z0, Z1, i / (NZ - 1)), mix(Y0, Y1, j / (NY - 1))], el = (z, y, f, b, u, d) => Math.hypot((z - EZ) / (z > EZ ? f : b), (y - EY) / (y > EY ? u : d));
  const cells = []; for (let j = 2; j < NY - 2; j++) for (let i = 2; i < NZ - 2; i++) { const [z, y] = at(i, j); if (el(z, y, .54, .37, .20, .215) < 1) { cells.push(i + j * NZ); U[i + j * NZ] = .72; } }
  for (let n = 0; n < 900; n++) for (const k of cells) U[k] += 1.86 * ((U[k - 1] + U[k + 1] + U[k - NZ] + U[k + NZ]) / 4 - U[k]);                                  // a membrane stretched over the hole
  const smax = (a, b, k) => -smin(-a, -b, k); for (let j = 0; j < NY; j++) for (let i = 0; i < NZ; i++) { const k = i + j * NZ, [z, y] = at(i, j), dz = z - EZ, dy = y - EY; let x = U[k]; if (x < 0) continue; const r = el(z, y, .215, .215, .168, .176); if (r > 2.6) { X[k] = x; continue; }
    const c = Math.abs(dz) / (Math.hypot(dz, dy) + 1e-6), W = mix(y > EY ? 1.42 : 1.62, z > EZ ? 1.95 : 1.60, c * c), dome = EX + Math.sqrt(Math.max(RL * RL - dz * dz - dy * dy, 0)), t = sstep(.96, W, r); x = mix(Math.min(dome, .70) - .036, x, t);
    const q = 1 - (dz / (z > EZ ? .40 : .33)) ** 2 - (dy / .165) ** 2; if (q > 0) x = smax(x, EX + .157 * Math.sqrt(q), .03); X[k] = x; }
  const B = X.slice(), G = [.06, .24, .40, .24, .06]; for (let n = 0; n < 2; n++) { for (const dir of [1, NZ]) { const A = X.slice(); for (let j = 2; j < NY - 2; j++) for (let i = 2; i < NZ - 2; i++) { const k = i + j * NZ, [z, y] = at(i, j), w = sstep(3.2, 2.2, el(z, y, .215, .215, .168, .176)); if (w <= 0 || A[k] < 0) continue; let s = 0; for (let g = -2; g <= 2; g++) s += G[g + 2] * (A[k + g * dir] < 0 ? A[k] : A[k + g * dir]); X[k] = mix(A[k], s, w); } } } }
log('face map', NZ, NY);

// ---------- rock: the tip of a slab reaching into the lower corner of the frame (units: metres)
const R1 = eul([12, 20, -18]), R = (x, y, z) => [R1[0] * x + R1[1] * y + R1[2] * z, R1[3] * x + R1[4] * y + R1[5] * z, R1[6] * x + R1[7] * y + R1[8] * z];
const body = new Sculpt(() => 9); body.p = [];
const slab = (c, r, rot, k) => { const M = eul(rot); return (x, y, z) => { const px = x - c[0], py = y - c[1], pz = z - c[2], a = M[0] * px + M[3] * py + M[6] * pz, b = M[1] * px + M[4] * py + M[7] * pz, d = M[2] * px + M[5] * py + M[8] * pz, qx = Math.abs(a) - r[0], qy = Math.abs(b) - r[1], qz = Math.abs(d) - r[2]; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - k; }; };
const S = [slab([-.17, -.16, 0], [.15, .115, .10], [8, 14, -24], .012), slab([-.03, -.215, .025], [.13, .075, .085], [-6, -18, 11], .012), slab([-.30, -.12, -.03], [.08, .15, .08], [4, 30, -10], .012), slab([.10, -.262, -.01], [.09, .055, .07], [10, 24, -7], .01)];
const rock = (x, y, z) => { let d = 9; for (const f of S) d = smin(d, f(x, y, z), .02); if (d > .06) return d; const [a, b, c] = R(x + noise3(x * 9, y * 9, z * 9) * .012, y, z);
  const c1 = facet3(a / .105, b / .060, c / .10, .9); d -= c1[1] * .036 - sstep(.07, 0, c1[0]) * .010; const c2 = facet3(a / .036 + 5, b / .021, c / .034, .9); d -= c2[1] * .0125 - sstep(.08, 0, c2[0]) * .0035; const c3 = facet3(a / .0125 + 2, b / .0085 + 3, c / .0125, .9); d -= c3[1] * .0036; return d - fbm3(x * 60, y * 60, z * 60, 3) * .0018; };
const { MeshoptSimplifier: simp, MeshoptEncoder: enc } = await import(pathOf('meshoptimizer')); await simp.ready; await enc.ready;
let m = surfaceNets(rock, [-.48, -.37, -.20], [.30, .12, .26], .0036, { lip: 2.4 }); log('rock', m.stats);
{ const I = []; for (let i = 0; i < m.idx.length; i += 3) { let n = 0, y = -1; for (let k = 0; k < 3; k++) { const v = m.idx[i + k]; n = Math.max(n, m.nor[v * 3 + 2] + .5 * m.nor[v * 3 + 1]); y = Math.max(y, m.pos[v * 3 + 1]); } if (n > -.35 && y > -.36) I.push(m.idx[i], m.idx[i + 1], m.idx[i + 2]); } m.idx = new Uint32Array(I); }      // the far side never faces the lens
const [ix, e] = simp.simplifyWithAttributes(m.idx, m.pos, 3, m.nor, 3, [.5, .5, .5], null, Math.floor(m.idx.length * .17 / 3) * 3, .02, ['LockBorder']); const map = new Int32Array(m.pos.length / 3).fill(-1), P = [], N = [], idx = new Uint32Array(ix.length); let n = 0;
for (let i = 0; i < ix.length; i++) { const v = ix[i]; if (map[v] < 0) { map[v] = n++; for (let k = 0; k < 3; k++) { P.push(m.pos[v * 3 + k]); N.push(m.nor[v * 3 + k]); } } idx[i] = map[v]; }
const a = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const p = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], q = [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]]; let o = 0, w = 0; for (const [r, k] of [[.004, 1], [.012, 1], [.03, 1], [.07, .7]]) { o += k * clamp((r - rock(p[0] + q[0] * r, p[1] + q[1] * r, p[2] + q[2] * r)) / r, 0, 1); w += k; }
  const lap = (h) => (rock(p[0] + h, p[1], p[2]) + rock(p[0] - h, p[1], p[2]) + rock(p[0], p[1] + h, p[2]) + rock(p[0], p[1] - h, p[2]) + rock(p[0], p[1], p[2] + h) + rock(p[0], p[1], p[2] - h) - 6 * rock(...p)) / (h * h); a[i * 4] = Math.round(clamp(1 - o / w * 1.05, 0, 1) * 255); a[i * 4 + 1] = Math.round(clamp(.5 + lap(.005) * .0011 + lap(.014) * .003, 0, 1) * 255); a[i * 4 + 2] = 0; a[i * 4 + 3] = 255; }
log(' ->', idx.length / 3, 'tris', e.toFixed(5));
const [remap, uniq] = enc.reorderMesh(idx, true, true), re = (A, k) => { const B = new A.constructor(uniq * k); for (let i = 0; i < n; i++) if (remap[i] !== 0xffffffff) for (let j = 0; j < k; j++) B[remap[i] * k + j] = A[i * k + j]; return B; };
const out = writePack({ kind: 'closeup', nv: uniq, ni: idx.length, face: { z0: Z0, z1: Z1, y0: Y0, y1: Y1, nz: NZ, ny: NY } }, { faceX: { data: X, n: 1, q: 16 }, pos: { data: re(Float32Array.from(P), 3), n: 3, q: 16 }, nor: { data: re(Float32Array.from(N), 3), n: 3, oct: true }, a: { data: re(a, 4), n: 4 }, idx: { data: idx, index: true } });
fs.writeFileSync(new URL('../../assets/closeup.bin', import.meta.url), out); log('assets/closeup.bin', (out.length / 1024).toFixed(0) + ' KB', uniq, 'verts');
function pathOf(k) { const b = process.env.BAKE_MODULES; return b ? 'file:///' + path.resolve(b, k, 'index.js').replace(/\\/g, '/') : k; }
