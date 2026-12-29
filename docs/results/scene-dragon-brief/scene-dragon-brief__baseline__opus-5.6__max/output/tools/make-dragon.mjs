// 용 메시를 굽는다: SDF → surface nets → 가중치/AO/마스크 → 뿔·가시·발톱·이빨 → meshopt 압축
// 결과: assets/dragon.js
import { writePack } from './pack.mjs';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import { meshHalf, clamp, mix, smooth } from './sdf.mjs';
import { bodyModel, headModel, jawModel, bodyPrims, headPrims, loftAt, axialWeights, CLAWS, HEAD_AT as H, EYE_WORLD, EYE_R } from './dragon-model.mjs';
import { BONES, BONE, REST } from '../src/dragon/skeleton.js';

const t0 = Date.now();
const log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...a);
const NB = BONES.length;
const lerpArr = (r, t) => { const f = clamp(t, 0, 1) * (r.length - 1), i = Math.min(Math.floor(f), r.length - 2); return mix(r[i], r[i + 1], f - i); };
const QUALITY = Number(process.env.Q || 1);

// ---------------------------------------------------------------- 살 메시
const HEAD_SPLIT = 13.35;
const hBody = 0.088 / QUALITY, hHead = 0.031 / QUALITY;

function weightsFor(mesh, prims, sigma) {
  const n = mesh.pos.length / 3;
  const W = new Float32Array(n * NB);
  const pr = prims.filter((p) => p.op === 'add' && p.w);
  for (let i = 0; i < n; i++) {
    const p = [mesh.pos[i * 3], mesh.pos[i * 3 + 1], mesh.pos[i * 3 + 2]];
    let dmin = 1e9;
    const ds = pr.map((q) => { const d = q.d(p[0], p[1], p[2]); if (d < dmin) dmin = d; return d; });
    let sum = 0;
    ds.forEach((d, k) => {
      const w = Math.exp(-(d - dmin) / sigma);
      if (w < 0.004) return;
      for (const [b, bw] of pr[k].w(p)) { W[i * NB + b] += w * bw; sum += w * bw; }
    });
    for (let b = 0; b < NB; b++) W[i * NB + b] /= sum;
  }
  return W;
}
function smoothWeights(mesh, W, iters, lambda = 0.5) {
  const n = mesh.pos.length / 3;
  const nb = Array.from({ length: n }, () => new Set());
  for (let t = 0; t < mesh.tris.length; t += 3) {
    const [a, b, c] = [mesh.tris[t], mesh.tris[t + 1], mesh.tris[t + 2]];
    nb[a].add(b).add(c); nb[b].add(a).add(c); nb[c].add(a).add(b);
  }
  const adj = nb.map((s) => [...s]);
  let cur = W, tmp = new Float32Array(W.length);
  for (let it = 0; it < iters; it++) {
    for (let i = 0; i < n; i++) {
      const A = adj[i], k = 1 / (A.length || 1);
      for (let b = 0; b < NB; b++) {
        let s = 0;
        for (let j = 0; j < A.length; j++) s += cur[A[j] * NB + b];
        tmp[i * NB + b] = cur[i * NB + b] * (1 - lambda) + s * k * lambda;
      }
    }
    [cur, tmp] = [tmp, cur];
  }
  return cur;
}
function pack4(W, n) {
  const idx = new Uint8Array(n * 4), wt = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const e = [];
    for (let b = 0; b < NB; b++) { const w = W[i * NB + b]; if (w > 0.002) e.push([w, b]); }
    e.sort((a, b) => b[0] - a[0]);
    const top = e.slice(0, 4), s = top.reduce((a, x) => a + x[0], 0);
    let left = 255;
    top.forEach(([w, b], k) => { const q = k === top.length - 1 ? left : Math.min(left, Math.round((w / s) * 255)); idx[i * 4 + k] = b; wt[i * 4 + k] = q; left -= q; });
  }
  return { idx, wt };
}
function aoAt(evalFn, p, n, scale = 1) {
  let occ = 0, tot = 0;
  for (const [h, w] of [[0.06, 1], [0.16, 0.9], [0.36, 0.8], [0.75, 0.6], [1.5, 0.4]]) {
    const hh = h * scale;
    const d = evalFn(p[0] + n[0] * hh, p[1] + n[1] * hh, p[2] + n[2] * hh);
    occ += clamp((hh - d) / hh, 0, 1) * w; tot += w;
  }
  return clamp(1 - (occ / tot) * 1.25, 0, 1);
}

const half = newAcc(), center = newAcc();
function newAcc() { return { pos: [], nor: [], idx: [], wt: [], m0: [], m1: [], tris: [] }; }
function pushMesh(acc, m, skin, masks) {
  const base = acc.pos.length / 3, n = m.pos.length / 3;
  for (const v of m.pos) acc.pos.push(v);
  for (const v of m.nor) acc.nor.push(v);
  for (let i = 0; i < n * 4; i++) { acc.idx.push(skin.idx[i]); acc.wt.push(skin.wt[i]); }
  for (let i = 0; i < n; i++) { const [a, b] = masks(i); acc.m0.push(...a.map((v) => clamp(Math.round(v * 255), 0, 255))); acc.m1.push(...b.map((v) => clamp(Math.round(v * 255), 0, 255))); }
  for (const t of m.tris) acc.tris.push(base + t);
}

// 몸통
log('body meshing, voxel', hBody);
const body = meshHalf(bodyModel, hBody, { min: [0, -0.2, -23.6], max: [13.0, 8.6, HEAD_SPLIT + 0.4] }, { keep: (x, y, z) => z < HEAD_SPLIT });
log('body verts', body.pos.length / 3, 'tris', body.tris.length / 3);
let Wb = weightsFor(body, bodyPrims.concat(headPrims), 0.16);
Wb = smoothWeights(body, Wb, 14);
log('body weights done');
const fullEval = (x, y, z) => Math.min(bodyModel.eval(x, y, z), jawModel.eval(x, y, z));
const limbBones = new Set(BONES.map((b, i) => (/^(arm|leg)/.test(b.name) ? i : -1)).filter((i) => i >= 0));
const wingBones = new Set(BONES.map((b, i) => (/^wing/.test(b.name) ? i : -1)).filter((i) => i >= 0));
pushMesh(half, body, pack4(Wb, body.pos.length / 3), (i) => {
  const p = [body.pos[i * 3], body.pos[i * 3 + 1], body.pos[i * 3 + 2]], n = [body.nor[i * 3], body.nor[i * 3 + 1], body.nor[i * 3 + 2]];
  let limb = 0, wing = 0;
  for (let b = 0; b < NB; b++) { const w = Wb[i * NB + b]; if (limbBones.has(b)) limb += w; if (wingBones.has(b)) wing += w; }
  const L = loftAt(clamp(p[2], -23.3, 14.6));
  const below = smooth(0.05, 0.55, (L.yc - p[1]) / L.bot);
  const inner = 1 - smooth(0.50, 0.74, Math.abs(p[0]) / L.w);
  const scute = below * inner * (1 - smooth(0.05, 0.5, limb)) * (1 - smooth(0.02, 0.2, wing)) * smooth(-22.5, -19, p[2]);
  const ao = aoAt((x, y, z) => bodyModel.eval(x, y, z, body.acts[i]), p, n);
  return [[0, scute, ao, smooth(11.4, 13.4, p[2])], [0, limb, wing, 0]];
});

// 머리
const head = meshHalf(headModel, hHead, { min: [0, 5.6, HEAD_SPLIT - 0.15], max: [1.6, 8.6, 18.8] }, { keep: (x, y, z) => z > HEAD_SPLIT - 0.06 });
log('head verts', head.pos.length / 3);
let Wh = weightsFor(head, headModel.prims, 0.10);
Wh = smoothWeights(head, Wh, 24);
pushMesh(half, head, pack4(Wh, head.pos.length / 3), (i) => {
  const p = [head.pos[i * 3], head.pos[i * 3 + 1], head.pos[i * 3 + 2]], n = [head.nor[i * 3], head.nor[i * 3 + 1], head.nor[i * 3 + 2]];
  const l = [p[0], p[1] - H([0, 0, 0])[1], p[2] - H([0, 0, 0])[2]];
  const L = loftAt(clamp(p[2], -23.3, 14.6));
  const below = smooth(0.05, 0.55, (L.yc - p[1]) / L.bot);
  const scute = below * (1 - smooth(0.50, 0.74, Math.abs(p[0]) / L.w)) * (1 - smooth(14.2, 14.7, p[2]));
  const flesh = smooth(-0.35, -0.8, n[1]) * smooth(0.9, 1.3, l[2]) * (1 - smooth(-0.10, -0.02, l[1])) * (1 - smooth(4.0, 4.15, l[2]));
  const ao = aoAt((x, y, z) => Math.min(headModel.eval(x, y, z, head.acts[i]), jawModel.eval(x, y, z)), p, n, 0.55);
  return [[0, scute, ao, smooth(11.4, 13.4, p[2])], [flesh, 0, 0, 0]];
});

// 아래턱
const jaw = meshHalf(jawModel, hHead, { min: [0, 5.6, 14.2], max: [1.4, 7.0, 18.6] });
log('jaw verts', jaw.pos.length / 3);
{
  const n = jaw.pos.length / 3;
  const sk = { idx: new Uint8Array(n * 4), wt: new Uint8Array(n * 4) };
  for (let i = 0; i < n; i++) { sk.idx[i * 4] = BONE.jaw; sk.wt[i * 4] = 255; }
  pushMesh(half, jaw, sk, (i) => {
    const p = [jaw.pos[i * 3], jaw.pos[i * 3 + 1], jaw.pos[i * 3 + 2]], nn = [jaw.nor[i * 3], jaw.nor[i * 3 + 1], jaw.nor[i * 3 + 2]];
    const l = [p[0], p[1] - H([0, 0, 0])[1], p[2] - H([0, 0, 0])[2]];
    const lipW = lerpArr([0.84, 0.76, 0.62, 0.50, 0.42, 0.35, 0.22], (l[2] - 0.6) / 3.4) - 0.07;
    const flesh = smooth(-0.2, 0.3, nn[1]) * (1 - smooth(lipW - 0.03, lipW + 0.02, Math.abs(l[0]))) * smooth(0.6, 0.9, l[2]) * smooth(-0.62, -0.5, l[1]);
    const under = smooth(-0.2, -0.7, nn[1]);
    const ao = aoAt((x, y, z) => Math.min(headModel.eval(x, y, z), jawModel.eval(x, y, z)), p, nn, 0.55);
    return [[0, under * 0.6, ao, 1], [flesh, 0, 0, 0]];
  });
}
const softEnd = { half: half.pos.length / 3, tris: half.tris.length };

// ---------------------------------------------------------------- 단단한 부품
const V = {
  add: (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
};
function catmull(pts, t) {
  const n = pts.length - 1, f = clamp(t, 0, 1) * n, i = Math.min(Math.floor(f), n - 1), u = f - i;
  const g = (k) => (k < 0 ? V.sub(V.add(pts[0], pts[0]), pts[1]) : k > n ? V.sub(V.add(pts[n], pts[n]), pts[n - 1]) : pts[k]);
  const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
  return [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u));
}

// 중심선을 따라 단면을 쓸어 만든 관. flat: side 방향 납작함
function tube(acc, pts, radii, { sides = 10, segs = 14, flat = 1, side = [1, 0, 0], skin, m0 = [1, 0, 1, 0], m1 = [0, 0, 0, 0], ridge = 0, ridges = 0, tip = true, taperMask = true }) {
  const base = acc.pos.length / 3;
  const rings = [];
  for (let s = 0; s <= segs; s++) {
    const t = s / segs, c = catmull(pts, t);
    const T = V.norm(V.sub(catmull(pts, t + 0.01), catmull(pts, t - 0.01)));
    let S = V.norm(V.sub(side, [T[0] * V.dot(side, T), T[1] * V.dot(side, T), T[2] * V.dot(side, T)]));
    const U = V.cross(T, S);
    let r = lerpArr(radii, t);
    if (ridge) r *= 1 + ridge * Math.sin(t * ridges * Math.PI * 2) * (1 - t);
    rings.push({ c, S, U, r, t });
  }
  const pos = [], nor = [];
  rings.forEach((R, s) => {
    for (let k = 0; k < sides; k++) {
      const a = (k / sides) * Math.PI * 2, cs = Math.cos(a), sn = Math.sin(a);
      pos.push(V.add(V.add(R.c, R.S, cs * R.r * flat), R.U, sn * R.r));
      const dr = s < segs ? (rings[s + 1].r - R.r) : (R.r - rings[s - 1].r);
      const dl = Math.hypot(...V.sub(rings[Math.min(s + 1, segs)].c, rings[Math.max(s - 1, 0)].c)) / (s === 0 || s === segs ? 1 : 2);
      const T = V.cross(R.S, R.U);
      let N = V.add([R.S[0] * cs / flat, R.S[1] * cs / flat, R.S[2] * cs / flat], R.U, sn);
      N = V.norm(N); N = V.norm(V.add(N, T, -dr / (dl || 1)));
      nor.push(N);
    }
  });
  const w = skin;
  pos.forEach((p, i) => {
    const t = rings[Math.floor(i / sides)].t;
    acc.pos.push(...p); acc.nor.push(...nor[i]);
    const sk = typeof w === 'function' ? w(t, p) : w;
    const id = [0, 0, 0, 0], wt = [0, 0, 0, 0]; let left = 255;
    sk.slice(0, 4).forEach(([b, v], k, arr) => { const q = k === arr.length - 1 ? left : Math.round(v * 255); id[k] = b; wt[k] = q; left -= q; });
    acc.idx.push(...id); acc.wt.push(...wt);
    acc.m0.push(Math.round(m0[0] * 255), Math.round(m0[1] * 255), Math.round(m0[2] * 255 * (m0[0] > 0.5 ? 0.35 + 0.65 * smooth(0.02, 0.22, t) : 1)), Math.round(m0[3] * 255));
    acc.m1.push(Math.round(m1[0] * 255), Math.round(m1[1] * 255), Math.round(m1[2] * 255), taperMask ? Math.round(t * 255) : 0);
  });
  // 감김 방향: 바깥쪽을 향하도록 S,U,T 의 손잡이에 맞춘다
  for (let s = 0; s < segs; s++) for (let k = 0; k < sides; k++) {
    const a = base + s * sides + k, b = base + s * sides + ((k + 1) % sides), c = a + sides, d = b + sides;
    acc.tris.push(a, b, d, a, d, c);
  }
  if (tip) { // 끝을 닫는다
    const R = rings[segs], T = V.cross(R.S, R.U);
    acc.pos.push(...R.c); acc.nor.push(...T);
    const n = acc.pos.length / 3 - 1, l = (n - 1) * 4;
    for (let k = 0; k < 4; k++) { acc.idx.push(acc.idx[l + k]); acc.wt.push(acc.wt[l + k]); acc.m0.push(acc.m0[l + k]); acc.m1.push(acc.m1[l + k]); }
    for (let k = 0; k < sides; k++) acc.tris.push(base + segs * sides + k, base + segs * sides + ((k + 1) % sides), n);
  }
}
const onHead = [[BONE.head, 1]], onJaw = [[BONE.jaw, 1]];
const horn = (acc, pts, r, skin, o = {}) => tube(acc, pts, r, { skin, ...o });

// 큰 뿔 두 쌍과 뺨 가시
horn(half, [H([0.45, 0.92, 0.55]), H([0.58, 1.27, -0.25]), H([0.80, 1.50, -1.15]), H([1.04, 1.55, -2.10]), H([1.10, 1.86, -3.05])], [0.17, 0.245, 0.185, 0.115, 0.010], onHead, { sides: 16, segs: 44, ridge: 0.045, ridges: 17 });
horn(half, [H([0.86, 0.50, 0.34]), H([1.08, 0.64, -0.26]), H([1.34, 0.64, -0.92]), H([1.46, 0.80, -1.58])], [0.10, 0.138, 0.085, 0.007], onHead, { sides: 12, segs: 26, ridge: 0.045, ridges: 11 });
horn(half, [H([0.95, 0.00, 0.24]), H([1.16, 0.00, -0.20]), H([1.34, -0.06, -0.66]), H([1.42, -0.02, -1.08])], [0.08, 0.102, 0.055, 0.005], onHead, { sides: 10, segs: 16 });
horn(half, [H([0.70, 1.02, 1.12]), H([0.80, 1.22, 0.84]), H([0.91, 1.31, 0.46])], [0.115, 0.072, 0.005], onHead, { sides: 9, segs: 10 });
horn(half, [H([0.665, 0.985, 1.52]), H([0.735, 1.10, 1.34]), H([0.80, 1.15, 1.09])], [0.080, 0.047, 0.004], onHead, { sides: 8, segs: 8 });
horn(half, [H([0.70, 0.92, 0.50]), H([0.90, 1.03, 0.08]), H([1.10, 1.06, -0.46])], [0.115, 0.078, 0.005], onHead, { sides: 9, segs: 10 });
// 광대 뒤 잔가시
horn(half, [H([0.97, 0.27, 0.95]), H([1.09, 0.33, 0.66]), H([1.17, 0.34, 0.34])], [0.075, 0.045, 0.004], onHead, { sides: 8, segs: 8 });
// 턱 가시
horn(half, [H([0.66, -0.70, 0.78]), H([0.86, -0.88, 0.34]), H([0.98, -0.96, -0.18])], [0.125, 0.078, 0.005], onJaw, { sides: 9, segs: 12 });
horn(half, [H([0.55, -0.76, 1.32]), H([0.67, -0.92, 1.02]), H([0.75, -1.00, 0.66])], [0.092, 0.053, 0.004], onJaw, { sides: 8, segs: 9 });
horn(half, [H([0.40, -0.68, 1.92]), H([0.48, -0.82, 1.70]), H([0.54, -0.89, 1.42])], [0.066, 0.038, 0.004], onJaw, { sides: 7, segs: 8 });
horn(half, [H([0.10, -0.55, 3.80]), H([0.135, -0.76, 3.68]), H([0.15, -0.93, 3.42])], [0.066, 0.040, 0.004], onJaw, { sides: 8, segs: 9 });
horn(half, [H([0.14, -0.52, 3.32]), H([0.18, -0.67, 3.20]), H([0.20, -0.77, 2.98])], [0.050, 0.030, 0.003], onJaw, { sides: 7, segs: 7 });
// 코 가시
horn(center, [H([0, 0.42, 3.60]), H([0, 0.63, 3.49]), H([0, 0.76, 3.26])], [0.115, 0.068, 0.005], onHead, { sides: 8, segs: 9, flat: 0.5 });
horn(center, [H([0, 0.46, 3.20]), H([0, 0.62, 3.10]), H([0, 0.71, 2.91])], [0.085, 0.048, 0.004], onHead, { sides: 8, segs: 8, flat: 0.5 });
horn(center, [H([0, 0.54, 2.82]), H([0, 0.68, 2.72]), H([0, 0.75, 2.56])], [0.070, 0.040, 0.004], onHead, { sides: 8, segs: 8, flat: 0.5 });

// 이빨
const lipX = (z) => lerpArr([0.80, 0.71, 0.60, 0.505, 0.44, 0.395, 0.32, 0.17], (z - 1.3) / 2.85);
[[4.10, 0.17, 0.048], [3.88, 0.34, 0.072], [3.62, 0.20, 0.052], [3.36, 0.16, 0.046], [3.10, 0.25, 0.060], [2.84, 0.16, 0.046], [2.58, 0.20, 0.052], [2.32, 0.15, 0.044], [2.06, 0.17, 0.046], [1.82, 0.13, 0.040], [1.60, 0.11, 0.036]].forEach(([z, L, r]) => {
  const x = lipX(z) - 0.035, y = lerpArr([-0.14, -0.10, -0.075, -0.08, -0.12, -0.16, -0.20], (z - 1.3) / 2.85);
  horn(half, [H([x, y + 0.05, z]), H([x + 0.025, y - L * 0.55, z + 0.01]), H([x + 0.005, y - L, z - 0.05])], [r, r * 0.72, 0.004], onHead, { sides: 7, segs: 6, m0: [0.5, 0, 1, 1], m1: [0, 0, 0, 0], taperMask: true });
  // m1.g=1 & m0.r=0 은 쉐이더에서 이빨로 해석하지 않도록 별도 표식 사용
});
[[3.78, 0.24, 0.058], [3.50, 0.15, 0.044], [3.22, 0.19, 0.050], [2.96, 0.14, 0.042], [2.70, 0.16, 0.044], [2.44, 0.13, 0.040], [2.18, 0.14, 0.040], [1.92, 0.11, 0.036]].forEach(([z, L, r]) => {
  const x = lerpArr([0.66, 0.56, 0.45, 0.385, 0.33, 0.24], (z - 1.6) / 2.4) - 0.045, y = -0.27;
  horn(half, [H([x, y - 0.05, z]), H([x + 0.02, y + L * 0.55, z]), H([x, y + L, z - 0.04])], [r, r * 0.72, 0.004], onJaw, { sides: 7, segs: 6, m0: [0.5, 0, 1, 1], m1: [0, 0, 0, 0], taperMask: true });
});
const toothRange = half.pos.length / 3;

// 혀
horn(center, [H([0, -0.50, 1.0]), H([0, -0.40, 1.8]), H([0, -0.36, 2.7]), H([0, -0.34, 3.35])], [0.20, 0.17, 0.13, 0.03], onJaw, { sides: 10, segs: 14, flat: 1.5, m0: [0, 0, 0.75, 1], m1: [1, 0, 0, 0], taperMask: false });

// 발톱, 며느리발톱, 팔꿈치 가시
for (const c of CLAWS) {
  const d = V.norm(c.dir), L = c.len;
  const p0 = V.add(c.at, d, -0.10), p1 = V.add(c.at, d, L * 0.38), p2 = V.add(c.at, d, L * 0.76), p3 = V.add(c.at, d, L);
  horn(half, [p0, [p1[0], p1[1] + 0.06 * L, p1[2]], [p2[0], p2[1] - 0.07 * L, p2[2]], [p3[0], p3[1] - 0.22 * L, p3[2]]], [c.r * 1.05, c.r * 0.95, c.r * 0.55, 0.006], [[BONE[c.bone], 1]], { sides: 8, segs: 10, side: [d[2], 0, -d[0]], flat: 0.8 });
}
horn(half, [[1.98, 3.06, 1.72], [2.04, 3.28, 1.18], [2.10, 3.44, 0.62]], [0.20, 0.12, 0.008], [[BONE.armL0, 0.5], [BONE.armL1, 0.5]], { sides: 8, segs: 10 });
horn(half, [[2.05, 1.66, -4.14], [2.08, 1.86, -4.62], [2.10, 1.96, -5.06]], [0.16, 0.09, 0.006], [[BONE.legL2, 1]], { sides: 8, segs: 9 });

// 날개: 손목 갈고리, 팔꿈치 돌기, 손가락 뼈
horn(half, [[12.35, 7.55, 3.50], [12.95, 7.70, 4.22], [13.70, 7.60, 4.62], [14.35, 7.22, 4.58]], [0.21, 0.17, 0.10, 0.008], [[BONE.wingL1, 1]], { sides: 10, segs: 16 });
horn(half, [[12.05, 7.60, 3.52], [12.10, 7.82, 4.10], [12.35, 7.86, 4.60]], [0.13, 0.08, 0.006], [[BONE.wingL1, 1]], { sides: 8, segs: 9 });
horn(half, [[6.05, 7.50, 0.02], [5.85, 7.66, -0.55], [5.45, 7.70, -1.12]], [0.20, 0.12, 0.008], [[BONE.wingL0, 0.5], [BONE.wingL1, 0.5]], { sides: 8, segs: 10 });
REST.wing.fingers.forEach((f, k) => {
  const b = [0, 1, 2].map((j) => BONE[`wingLf${k}${j}`]);
  const J = [BONES[b[0]].head, BONES[b[0]].tail, BONES[b[1]].tail, BONES[b[2]].tail];
  const [s0, s1] = [REST.wing.split[0], REST.wing.split[0] + REST.wing.split[1]];
  const at = (t) => (t < s0 ? V.add(J[0], V.sub(J[1], J[0]), t / s0) : t < s1 ? V.add(J[1], V.sub(J[2], J[1]), (t - s0) / (s1 - s0)) : V.add(J[2], V.sub(J[3], J[2]), (t - s1) / (1 - s1)));
  const N = 30, pts = Array.from({ length: N + 1 }, (_, i) => at(i / N));
  const r0 = [0.215, 0.20, 0.185, 0.17][k];
  const rad = pts.map((_, i) => { const t = i / N; const kn = Math.exp(-(((t - s0) / 0.022) ** 2)) * 0.45 + Math.exp(-(((t - s1) / 0.020) ** 2)) * 0.5; return mix(r0, 0.035, Math.pow(t, 0.75)) * (1 + kn); });
  tube(half, pts, rad, {
    sides: 8, segs: N, skin: (t) => {
      const B = 0.035;
      if (t < s0 - B) return [[b[0], 1]];
      if (t < s0 + B) { const w = (t - s0 + B) / (2 * B); return [[b[0], 1 - w], [b[1], w]]; }
      if (t < s1 - B) return [[b[1], 1]];
      if (t < s1 + B) { const w = (t - s1 + B) / (2 * B); return [[b[1], 1 - w], [b[2], w]]; }
      return [[b[2], 1]];
    }, m0: [0, 0, 0.95, 0], m1: [0, 0, 1, 0], taperMask: false,
  });
  // 날개 끝 발톱
  const e = J[3], d = V.norm(V.sub(J[3], J[2]));
  horn(half, [V.add(e, d, -0.12), V.add(e, d, 0.30), V.add(V.add(e, d, 0.62), [0, -0.10, 0])], [0.06, 0.045, 0.004], [[b[2], 1]], { sides: 6, segs: 6 });
});

// 등줄기 가시: 머리 뒤에서 꼬리 끝까지
{
  let z = H([0, 0, 0.55])[2];
  let i = 0;
  const size = (zz) => lerpArr([0.16, 0.24, 0.40, 0.56, 0.68, 0.80, 0.98, 1.06, 0.92, 0.76, 0.62, 0.50, 0.36], (zz + 22.0) / 36.6 );
  const sz = (zz) => {
    if (zz > 13.2) return mix(0.62, 0.34, smooth(13.2, 14.6, zz));
    if (zz > 4) return mix(1.05, 0.62, smooth(4, 13.2, zz));
    if (zz > -5) return mix(0.88, 1.05, smooth(-5, 4, zz));
    return mix(0.20, 0.88, smooth(-22, -5, zz));
  };
  while (z > -22.2) {
    const s = sz(z) * (i % 2 ? 0.86 : 1.06);
    let y;
    { // 표면 높이를 SDF 로 찾는다
      let lo = 5.4, hi = 9.2;
      for (let q = 0; q < 22; q++) { const m = (lo + hi) / 2; if (bodyModel.eval(0, m, z) < 0) lo = m; else hi = m; }
      y = lo;
    }
    const w = axialWeights([0, y, z]);
    horn(center, [[0, y - 0.10 * s, z + 0.10 * s], [0, y + 0.42 * s, z - 0.10 * s], [0, y + 0.80 * s, z - 0.46 * s], [0, y + 1.02 * s, z - 0.98 * s]], [0.36 * s, 0.27 * s, 0.13 * s, 0.006], w, { sides: 8, segs: 10, flat: 0.34 });
    // 양옆 보조 가시
    if (z < 12.6 && z > -17 && i % 2 === 0) {
      const L = loftAt(z), xo = L.w * 0.46;
      let lo = L.yc, hi = 9.2;
      for (let q = 0; q < 22; q++) { const m = (lo + hi) / 2; if (bodyModel.eval(xo, m, z) < 0) lo = m; else hi = m; }
      const q = s * 0.50;
      horn(half, [[xo, lo - 0.10 * q, z + 0.1 * q], [xo + 0.14 * q, lo + 0.40 * q, z - 0.12 * q], [xo + 0.26 * q, lo + 0.68 * q, z - 0.62 * q], [xo + 0.30 * q, lo + 0.76 * q, z - 1.15 * q]], [0.34 * q, 0.25 * q, 0.12 * q, 0.005], w, { sides: 7, segs: 7, flat: 0.5 });
    }
    z -= s * 0.72; i++;
  }
}
// 꼬리 끝: 납작하고 넓은 창날과 뿌리 쪽의 짧은 미늘
{
  const w = [[BONE.tail13, 1]];
  horn(center, [[0, 5.50, -22.0], [0, 5.52, -23.0], [0, 5.55, -24.1], [0, 5.60, -26.0]], [0.075, 0.140, 0.092, 0.004], w, { sides: 14, segs: 22, flat: 4.8 });
  horn(half, [[0.16, 5.51, -21.9], [0.50, 5.55, -22.4], [0.78, 5.62, -23.3]], [0.085, 0.060, 0.005], w, { sides: 8, segs: 9, flat: 1.7 });
  horn(center, [[0, 5.54, -22.2], [0, 5.80, -22.7], [0, 5.92, -23.6]], [0.11, 0.07, 0.005], w, { sides: 8, segs: 9, flat: 0.45 });
}
log('hard parts; half verts', half.pos.length / 3, 'center verts', center.pos.length / 3);

// ---------------------------------------------------------------- 단순화 + 압축
await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
function finish(acc, name, simplify) {
  let idx = new Uint32Array(acc.tris);
  const n = acc.pos.length / 3;
  const pos = new Float32Array(acc.pos);
  if (simplify) {
    const nor = new Float32Array(acc.nor);
    const [out, err] = MeshoptSimplifier.simplifyWithAttributes(idx, pos, 3, nor, 3, [0.22, 0.22, 0.22], null, Math.floor(idx.length / 3 * simplify.ratio) * 3, simplify.error, ['LockBorder']);
    log(name, 'simplified', idx.length / 3, '→', out.length / 3, 'err', err.toFixed(5));
    idx = out;
  }
  const [remap, unique] = MeshoptEncoder.reorderMesh(idx.slice ? idx : new Uint32Array(idx), true, true);
  // reorderMesh 는 idx 를 제자리에서 새 번호로 바꾼다
  const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
  for (let i = 0; i < n; i++) if (remap[i] !== 0xffffffff) for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], pos[i * 3 + k]); max[k] = Math.max(max[k], pos[i * 3 + k]); }
  const stride = 24, buf = new ArrayBuffer(unique * stride), dv = new DataView(buf);
  for (let i = 0; i < n; i++) {
    const r = remap[i]; if (r === 0xffffffff) continue;
    const o = r * stride;
    for (let k = 0; k < 3; k++) dv.setUint16(o + k * 2, Math.round(((pos[i * 3 + k] - min[k]) / (max[k] - min[k])) * 65535), true);
    for (let k = 0; k < 3; k++) dv.setInt8(o + 8 + k, Math.round(clamp(acc.nor[i * 3 + k], -1, 1) * 127));
    for (let k = 0; k < 4; k++) { dv.setUint8(o + 12 + k, acc.idx[i * 4 + k]); dv.setUint8(o + 16 + k, acc.wt[i * 4 + k]); }
    dv.setUint8(o + 6, acc.m1[i * 4]); dv.setUint8(o + 7, acc.m1[i * 4 + 1]); dv.setUint8(o + 11, acc.m1[i * 4 + 2]);
    for (let k = 0; k < 4; k++) dv.setUint8(o + 20 + k, acc.m0[i * 4 + k]);
  }
  // 정점 24바이트: pos u16x3 | m1.rg | nor i8x3 | m1.b | bone u8x4 | weight u8x4 | m0 u8x4   (m1.a 는 아래에서 별도 스트림)
  const tip = new Uint8Array(unique * 4);
  for (let i = 0; i < n; i++) if (remap[i] !== 0xffffffff) tip[remap[i] * 4] = acc.m1[i * 4 + 3];
  const vb = MeshoptEncoder.encodeVertexBuffer(new Uint8Array(buf), unique, stride);
  const tb = MeshoptEncoder.encodeVertexBuffer(tip, unique, 4);
  const ib = MeshoptEncoder.encodeIndexBuffer(new Uint8Array(new Uint32Array(idx).buffer), idx.length, 4);
  log(name, 'verts', unique, 'tris', idx.length / 3, 'bytes', vb.length, tb.length, ib.length);
  return { verts: unique, indices: idx.length, min, max, chunks: [vb, tb, ib] };
}
const parts = { half: finish(half, 'half', { ratio: Number(process.env.RATIO || 0.62), error: 0.004 }), center: finish(center, 'center', null) };
const header = { eye: EYE_WORLD, eyeR: EYE_R, parts: {} };
const bins = []; let off = 0;
for (const [k, p] of Object.entries(parts)) {
  header.parts[k] = { verts: p.verts, indices: p.indices, min: p.min, max: p.max, chunks: p.chunks.map((c) => { const r = [off, c.length]; bins.push(c); off += c.length; return r; }) };
}
log(writePack('dragon', header, bins));
