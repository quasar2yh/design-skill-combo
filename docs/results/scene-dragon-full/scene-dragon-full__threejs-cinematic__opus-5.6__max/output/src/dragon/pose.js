// Pose solver: turns a small set of artistic controls into bone matrices and wing membranes.
// spine  = anchor frame + bend rates (rad/m) along the body, integrated outwards (length never changes)
// legs   = two-bone IK to planted feet, wings = per-bone slerp between folded and open with staggered timing
import { V, SPINE_Z, NS, NB, HEAD, JAW, I_CHEST, I_HIP, FORE, HIND, WING, side, mir, restOrigins, bodyAt } from './rig.js';

const { add, sub, mul, mad, dot, cross, len, norm, lerp } = V;
const REST = restOrigins();
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;

// ---------- rotations as [x,y,z] basis columns ----------
export const I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
export const mulM = (A, B) => B.map((c) => [A[0][0] * c[0] + A[1][0] * c[1] + A[2][0] * c[2], A[0][1] * c[0] + A[1][1] * c[1] + A[2][1] * c[2], A[0][2] * c[0] + A[1][2] * c[1] + A[2][2] * c[2]]);
export const app = (A, v) => [A[0][0] * v[0] + A[1][0] * v[1] + A[2][0] * v[2], A[0][1] * v[0] + A[1][1] * v[1] + A[2][1] * v[2], A[0][2] * v[0] + A[1][2] * v[1] + A[2][2] * v[2]];
export const tr = (A) => [[A[0][0], A[1][0], A[2][0]], [A[0][1], A[1][1], A[2][1]], [A[0][2], A[1][2], A[2][2]]];
export const axis = (k, a) => { const [x, y, z] = norm(k), c = Math.cos(a), s = Math.sin(a), t = 1 - c; return [[t * x * x + c, t * x * y + s * z, t * x * z - s * y], [t * x * y - s * z, t * y * y + c, t * y * z + s * x], [t * x * z + s * y, t * y * z - s * x, t * z * z + c]]; };
export const frame = (dir, up) => { const z = norm(dir); let x = cross(up, z); if (len(x) < 1e-5) x = cross([0, 0, 1], z); x = norm(x); return [x, cross(z, x), z]; };       // z = dir, y ~ up
export const euler = (yaw, pitch, roll) => mulM(mulM(axis([0, 1, 0], yaw), axis([1, 0, 0], -pitch)), axis([0, 0, 1], roll));   // +pitch = nose up
const toQ = (m) => { const [a, b, c] = m, t = a[0] + b[1] + c[2]; let q; if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [(b[2] - c[1]) / s, (c[0] - a[2]) / s, (a[1] - b[0]) / s, s / 4]; } else if (a[0] > b[1] && a[0] > c[2]) { const s = Math.sqrt(1 + a[0] - b[1] - c[2]) * 2; q = [s / 4, (b[0] + a[1]) / s, (c[0] + a[2]) / s, (b[2] - c[1]) / s]; } else if (b[1] > c[2]) { const s = Math.sqrt(1 + b[1] - a[0] - c[2]) * 2; q = [(b[0] + a[1]) / s, s / 4, (c[1] + b[2]) / s, (c[0] - a[2]) / s]; } else { const s = Math.sqrt(1 + c[2] - a[0] - b[1]) * 2; q = [(c[0] + a[2]) / s, (c[1] + b[2]) / s, s / 4, (a[1] - b[0]) / s]; } return q; };
const toM = ([x, y, z, w]) => [[1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w)], [2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w)], [2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)]];
export function slerpM(A, B, t) { const a = toQ(A); let b = toQ(B), d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; if (d < 0) { b = b.map((v) => -v); d = -d; }
  let s0, s1; if (d > .9995) { s0 = 1 - t; s1 = t; } else { const th = Math.acos(Math.min(d, 1)), s = Math.sin(th); s0 = Math.sin((1 - t) * th) / s; s1 = Math.sin(t * th) / s; }
  const q = a.map((v, i) => v * s0 + b[i] * s1), l = Math.hypot(...q); return toM(q.map((v) => v / l)); }

// ---------- wing: rest frames and folded frames (chest space, +x side) ----------
const L = { hu: len(sub(WING.E, WING.S)), ra: len(sub(WING.W, WING.E)), dg: WING.digits.map((J) => [0, 1, 2].map((k) => len(sub(J[k + 1], J[k])))) };
const dirR = { hu: norm(sub(WING.E, WING.S)), ra: norm(sub(WING.W, WING.E)), dg: WING.digits.map((J) => [0, 1, 2].map((k) => norm(sub(J[k + 1], J[k])))) };
const NUP = [0, 1, 0];
const F0 = { hu: frame(dirR.hu, NUP), ra: frame(dirR.ra, NUP), dg: dirR.dg.map((a) => a.map((d) => frame(d, NUP))) };
const rel = (dir, up, f0) => mulM(frame(dir, up), tr(f0));                              // rotation that carries the rest frame onto (dir, up)
export const FOLD = {                                                                    // wings laid along the flanks, wrist above the shoulder
  hu: rel([.42, .36, -.83], [.8, .5, .3], F0.hu), ra: rel([-.02, .05, .99], [.94, .30, 0], F0.ra),
  dg: [[[.05, -.10, -.99], [-.04, -.15, -.98], [-.08, -.22, -.97]], [[.08, -.17, -.98], [-.02, -.22, -.97], [-.08, -.30, -.95]], [[.10, -.25, -.96], [.0, -.30, -.95], [-.07, -.38, -.92]], [[.12, -.34, -.93], [.02, -.39, -.92], [-.05, -.46, -.88]]]
    .map((a, i) => a.map((d, k) => rel(d, [.95, .30, 0], F0.dg[i][k]))),
};

// two-bone IK: returns the middle joint
function ik(a, t, l1, l2, pole) { let d = sub(t, a), D = len(d); const m = l1 + l2 - .01; if (D > m) { t = mad(a, d, m / D); d = sub(t, a); D = m; } D = Math.max(D, Math.abs(l1 - l2) + .02); const n = norm(d), x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(l1 * l1 - x * x, 0)); let p = sub(pole, mul(n, dot(pole, n))); p = norm(p); return [add(mad(a, n, x), mul(p, h)), t]; }

export function solve(P) {
  const R = new Array(NB), T = new Array(NB), Sc = new Array(NS);
  // ---- spine
  const iA = P.anchor ?? I_CHEST, rate = (k, z) => { const K = P[k]; if (!K) return 0; if (z <= K[0][0]) return K[0][1]; const n = K.length; if (z >= K[n - 1][0]) return K[n - 1][1]; let i = 0; while (z > K[i + 1][0]) i++; const u = (z - K[i][0]) / (K[i + 1][0] - K[i][0]); const w = u * u * (3 - 2 * u); return K[i][1] + (K[i + 1][1] - K[i][1]) * w; };
  R[iA] = P.basis; T[iA] = P.pos;
  for (let i = iA; i < NS - 1; i++) { const h = SPINE_Z[i + 1] - SPINE_Z[i], z = (SPINE_Z[i + 1] + SPINE_Z[i]) / 2, half = euler(rate('yaw', z) * h / 2, rate('pitch', z) * h / 2, rate('roll', z) * h / 2), mid = mulM(R[i], half); T[i + 1] = mad(T[i], mid[2], h); R[i + 1] = mulM(mid, half); }
  for (let i = iA; i > 0; i--) { const h = SPINE_Z[i] - SPINE_Z[i - 1], z = (SPINE_Z[i] + SPINE_Z[i - 1]) / 2, half = euler(-rate('yaw', z) * h / 2, -rate('pitch', z) * h / 2, -rate('roll', z) * h / 2), mid = mulM(R[i], half); T[i - 1] = mad(T[i], mid[2], -h); R[i - 1] = mulM(mid, half); }
  // ---- parts of the body that lie on the ground are lowered/raised onto it, tangents rebuilt
  if (P.rest) {
    const y = T.slice(0, NS).map((t, i) => { const w = P.rest(SPINE_Z[i]), g = P.ground(t[0], t[2]) + bodyAt(SPINE_Z[i])[3] * .90 + (P.lift ? P.lift(SPINE_Z[i]) : 0); return t[1] + (g - t[1]) * w; });
    for (let i = 0; i < NS; i++) { const a = Math.max(i - 1, 0), b = Math.min(i + 1, NS - 1), w = P.rest(SPINE_Z[i]); T[i] = [T[i][0], y[i], T[i][2]]; if (w > .001) { const d = sub([T[b][0], y[b], T[b][2]], [T[a][0], y[a], T[a][2]]); const f = frame(d, R[i][1]); R[i] = slerpM(R[i], f, w); } }
  }
  // ---- breathing swells the rib cage
  for (let i = 0; i < NS; i++) { const z = SPINE_Z[i], w = Math.exp(-(((z - .9) / 2.9) ** 2)), b = (P.breath || 0) * w; Sc[i] = [1 + b * .85, 1 + b * 1.15, 1]; if (P.rest) T[i] = mad(T[i], [0, 1, 0], b * bodyAt(z)[3] * P.rest(z)); }

  // ---- head and jaw
  const neckEnd = NS - 1; let hb = R[neckEnd];
  if (P.look) { const f = frame(P.look, P.lookUp || [0, 1, 0]); hb = slerpM(hb, f, P.lookW ?? 1); }
  if (P.headRot) hb = mulM(hb, euler(...P.headRot));
  R[HEAD] = hb; T[HEAD] = T[neckEnd];
  // the last neck joints share the turn so the head does not kink
  for (const [i, w] of [[neckEnd, .55], [neckEnd - 1, .28], [neckEnd - 2, .12]]) R[i] = slerpM(R[i], hb, w);
  const jr = sub(REST[JAW], REST[HEAD]); R[JAW] = mulM(hb, axis([1, 0, 0], (P.jaw || 0))); T[JAW] = add(T[HEAD], app(hb, jr));

  // ---- a point given in the body's rest space, carried by the spine
  const onSpine = (p) => { const z = p[2]; let i = 0; while (i < NS - 2 && z > SPINE_Z[i + 1]) i++; const t = clamp((z - SPINE_Z[i]) / (SPINE_Z[i + 1] - SPINE_Z[i])); const f = (k) => add(T[k], app(R[k], [p[0] * Sc[k][0], p[1] * Sc[k][1], z - SPINE_Z[k]])); return lerp(f(i), f(i + 1), t); };
  const J = { fore: [], hind: [], wing: [] };
  const chest = R[I_CHEST], hip = R[I_HIP + 1];
  for (let s = 0; s < 2; s++) {
    const b = side(s), sg = s ? -1 : 1, mx = (v) => [v[0] * sg, v[1], v[2]];
    // forelegs
    { const q = P.fore[s], a = onSpine(mir(FORE.sh, s)), l1 = len(sub(FORE.el, FORE.sh)), l2 = len(sub(FORE.wr, FORE.el)); const hf = frame(q.fwd, q.up || [0, 1, 0]);
      const wr = add(q.foot, app(hf, mir(sub(FORE.wr, FORE.ball), s))), [el, w2] = ik(a, wr, l1, l2, q.pole);
      const bone = (from, to, r0, r1, pole, pole0) => mulM(frame(sub(to, from), pole), tr(frame(sub(mir(r1, s), mir(r0, s)), pole0)));
      R[b.ua] = bone(a, el, FORE.sh, FORE.el, q.pole, [0, 0, -1]); T[b.ua] = a; R[b.fa] = bone(el, w2, FORE.el, FORE.wr, q.pole, [0, 0, -1]); T[b.fa] = el; R[b.ha] = hf; T[b.ha] = w2; J.fore.push({ a, el, wr: w2 }); }
    // hind legs
    { const q = P.hind[s], a = onSpine(mir(HIND.hi, s)), l1 = len(sub(HIND.kn, HIND.hi)), l2 = len(sub(HIND.an, HIND.kn)), l3 = len(sub(HIND.ball, HIND.an)); const ff = frame(q.fwd, q.up || [0, 1, 0]);
      const md = norm(app(ff, q.meta || [0, .84, -.54])), an = mad(q.foot, md, l3), [kn, a2] = ik(a, an, l1, l2, q.pole);
      const bone = (from, to, r0, r1, pole, pole0) => mulM(frame(sub(to, from), pole), tr(frame(sub(mir(r1, s), mir(r0, s)), pole0)));
      R[b.th] = bone(a, kn, HIND.hi, HIND.kn, q.pole, [0, 0, 1]); T[b.th] = a; R[b.sh] = bone(kn, a2, HIND.kn, HIND.an, q.pole, [0, 0, 1]); T[b.sh] = kn;
      const ball = a2 === an ? q.foot : mad(a2, md, -l3); R[b.mt] = bone(a2, ball, HIND.an, HIND.ball, app(ff, [0, 0, -1]), [0, 0, -1]); T[b.mt] = a2; R[b.ft] = ff; T[b.ft] = ball; J.hind.push({ a, kn, an: a2, ball }); }
    // wings: every bone has its own share of the unfolding (shoulder first, fingers last)
    { const w = P.wing[s], root = onSpine(mir(WING.S, s)), C = mulM(chest, w.root ? euler(0, w.root, 0) : I3);
      const mirR = (m) => s ? [[m[0][0], -m[0][1], -m[0][2]], [-m[1][0], m[1][1], m[1][2]], [-m[2][0], m[2][1], m[2][2]]] : m;
      const flap = (a, sw, tw) => mulM(mulM(axis([0, 0, 1], a), axis([0, 1, 0], -sw)), axis([1, 0, 0], tw));  // raise, sweep forward, twist (in chest space, +x wing)
      const G = {};
      G.hu = slerpM(FOLD.hu, flap(w.raise[0], w.sweep[0], w.twist[0]), clamp(w.open[0], -.2, 1.3)); G.ra = slerpM(FOLD.ra, flap(w.raise[1], w.sweep[1], w.twist[1]), clamp(w.open[1], -.2, 1.3));
      G.dg = FOLD.dg.map((a, i) => a.map((f, k) => slerpM(f, mulM(flap(w.raise[2], w.sweep[2], w.twist[2]), axis([0, 0, 1], -(w.curl || 0) * (k + .4) * .5)), clamp(w.open[2] - (i * .02 - .03), -.2, 1.3))));
      const place = (m) => mulM(C, mirR(m)); const D = (m, d) => app(m, mx(d));
      R[b.hu] = place(G.hu); T[b.hu] = root; const E = mad(root, D(R[b.hu], dirR.hu), L.hu); R[b.ra] = place(G.ra); T[b.ra] = E; const W = mad(E, D(R[b.ra], dirR.ra), L.ra);
      R[b.tb] = slerpM(R[b.ra], place(G.dg[0][0]), .35); T[b.tb] = W; const tips = [];
      for (let i = 0; i < 4; i++) { let p = W; const j = [W]; for (let k = 0; k < 3; k++) { const m = place(G.dg[i][k]); R[b.dg(i, k)] = m; T[b.dg(i, k)] = p; p = mad(p, D(m, dirR.dg[i][k]), L.dg[i][k]); j.push(p); } tips.push(j); }
      J.wing.push({ S: root, E, W, digits: tips, flank: WING.flank.map((f) => onSpine(mir(f, s))), front: onSpine(mir([.95, .95, 4.6], s)), up: chest[1], open: w.open, belly: w.belly || 0 }); }
  }
  return { R, T, Sc, J, onSpine };
}

// bone matrices as 3 RGBA texels per bone (rows of a 3x4 matrix), bind pose removed
export function writeBones(S, out) {
  for (let i = 0; i < NB; i++) {
    let m = S.R[i]; const t = S.T[i], o = REST[i]; if (i < NS && S.Sc[i][0] !== 1) { const c = S.Sc[i]; m = [mul(m[0], c[0]), mul(m[1], c[1]), m[2]]; }
    const p = i * 12; for (let r = 0; r < 3; r++) { out[p + r * 4] = m[0][r]; out[p + r * 4 + 1] = m[1][r]; out[p + r * 4 + 2] = m[2][r]; out[p + r * 4 + 3] = t[r] - (m[0][r] * o[0] + m[1][r] * o[1] + m[2][r] * o[2]); }
  }
}

// ---------- membranes ----------
export const PU = 14, PV = 22, PANELS = 5;                       // grid per panel
export const MEMB_VERTS = 2 * PANELS * (PU + 1) * (PV + 1);
const crv = (J, t) => { const n = J.length - 1, u = clamp(t) * n, i = Math.min(Math.floor(u), n - 1), f = u - i, p0 = J[Math.max(i - 1, 0)], p1 = J[i], p2 = J[i + 1], p3 = J[Math.min(i + 2, n)]; const g = (a, b, c, d) => .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); return [g(p0[0], p1[0], p2[0], p3[0]), g(p0[1], p1[1], p2[1], p3[1]), g(p0[2], p1[2], p2[2], p3[2])]; };
const digitT = L.dg.map((a) => { const s = a[0] + a[1] + a[2]; return [0, a[0] / s, (a[0] + a[1]) / s, 1]; });
const onDigit = (J, i, t) => { const k = digitT[i]; let n = 0; while (n < 2 && t > k[n + 1]) n++; return crv(J, (n + (t - k[n]) / (k[n + 1] - k[n])) / 3); };
const restW = (() => { const w = []; for (let i = 0; i < 3; i++) w.push(len(sub(WING.digits[i][3], WING.digits[i + 1][3]))); return w; })();

export function writeMembranes(S, pos, nor, time) {
  let v = 0;
  for (let s = 0; s < 2; s++) {
    const w = S.J.wing[s], sg = s ? -1 : 1, open = clamp(w.open[2]), G = [];
    for (let p = 0; p < PANELS; p++) {
      const start = v;
      for (let i = 0; i <= PU; i++) for (let j = 0; j <= PV; j++) {
        const a = i / PU, b = j / PV; let q;
        if (p < 3) {                                             // between two fingers: ruled, with a scooped trailing edge
          const hang = 4 * a * (1 - a), t = b * (1 - .20 * hang * open - .05 * hang), A = onDigit(w.digits[p], p, t), B = onDigit(w.digits[p + 1], p + 1, t); q = lerp(A, B, a);
          const width = len(sub(A, B)), slack = clamp(1 - width / (restW[p] * Math.max(t, .05) + .01)), flut = Math.sin(time * 5.2 + p * 1.7 + b * 6 + s) * .035 * b * (1 - .5 * open);
          const amt = hang * Math.pow(t, .8) * (w.belly * 1.5 * (.5 + .5 * width / restW[p]) + flut) - hang * t * slack * .55; q = mad(q, w.up, amt);
        } else if (p === 3) {                                    // last finger to the flank: Coons patch
          const arm = (x) => x < .56 ? lerp(w.W, w.E, x / .56) : lerp(w.E, w.S, (x - .56) / .44), tip = onDigit(w.digits[3], 3, .985), hipP = w.flank[3];
          const hang = 4 * a * (1 - a), edge = (x) => { const m = lerp(tip, hipP, x), c = lerp(w.E, w.flank[1], x); return lerp(m, c, .26 * Math.sin(Math.PI * x) * (.35 + .65 * open)); };
          const lf = onDigit(w.digits[3], 3, b * .985), rt = b < .08 ? lerp(w.S, w.flank[0], b / .08) : crv(w.flank, (b - .08) / .92);
          const ru = lerp(lf, rt, a), rv = lerp(arm(a), edge(a), b), bl = lerp(lerp(w.W, w.S, a), lerp(tip, hipP, a), b); q = sub(add(ru, rv), bl);
          q = mad(q, w.up, hang * Math.sin(Math.PI * Math.min(b * 1.05, 1)) * (w.belly * 1.9 + Math.sin(time * 4.4 + b * 5) * .03) - hang * Math.sin(Math.PI * b) * (1 - open) * .7);
        } else {                                                 // in front of the arm: shoulder - elbow - wrist
          const arm = b < .4 ? lerp(w.S, w.E, b / .4) : lerp(w.E, w.W, (b - .4) / .6), fr = lerp(w.front, w.W, b), lead = lerp(fr, arm, .16 * Math.sin(Math.PI * b) + (1 - open) * .55); q = lerp(arm, lead, a);
          q = mad(q, w.up, 4 * a * (1 - a) * Math.sin(Math.PI * b) * w.belly * .8);
        }
        pos[v * 3] = q[0]; pos[v * 3 + 1] = q[1]; pos[v * 3 + 2] = q[2]; v++;
      }
      // normals from the grid
      const C = PV + 1; for (let i = 0; i <= PU; i++) for (let j = 0; j <= PV; j++) { const c = start + i * C + j, a = start + Math.max(i - 1, 0) * C + j, b = start + Math.min(i + 1, PU) * C + j, d = start + i * C + Math.max(j - 1, 0), e = start + i * C + Math.min(j + 1, PV);
        let ux = pos[b * 3] - pos[a * 3], uy = pos[b * 3 + 1] - pos[a * 3 + 1], uz = pos[b * 3 + 2] - pos[a * 3 + 2], wx = pos[e * 3] - pos[d * 3], wy = pos[e * 3 + 1] - pos[d * 3 + 1], wz = pos[e * 3 + 2] - pos[d * 3 + 2];
        let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = (Math.hypot(nx, ny, nz) || 1) * (p === 4 ? -sg : sg); nor[c * 3] = nx / l; nor[c * 3 + 1] = ny / l; nor[c * 3 + 2] = nz / l; }
    }
  }
}
export function membraneTopology() {
  const uv = new Float32Array(MEMB_VERTS * 4), idx = []; let v = 0;
  for (let s = 0; s < 2; s++) for (let p = 0; p < PANELS; p++) { const o = v; for (let i = 0; i <= PU; i++) for (let j = 0; j <= PV; j++) { uv.set([i / PU, j / PV, p, s], v * 4); v++; }
    for (let i = 0; i < PU; i++) for (let j = 0; j < PV; j++) { const a = o + i * (PV + 1) + j, b = a + PV + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } }
  return { uv, idx: new Uint32Array(idx) };
}
