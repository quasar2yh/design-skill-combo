// 용 조각(SDF) → 스킨 메시 → src/assets/dragon.bin
// 실행: node tools/bake-dragon.mjs [--fast]
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { BONES, BONE, SPINE_CHAIN, LEGS, WING, HEAD_Z, TAIL_N } from '../src/dragon/rig.js';
import { surfaceNets, smoothstep, clamp } from './sdf-lib.mjs';
import { body, torsoOnly, limbsOnly, armOnly, headUpper, headLower, whole } from './dragon-sdf.mjs';

const fast = process.argv.includes('--fast');
const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, '../src/assets/dragon.bin');

function half(mesh) {
  // x>=0 쪽만 남긴다(런타임에서 거울 복제). 가운데 정점은 x=0으로 맞춘다.
  const { pos, nrm, idx } = mesh, map = new Int32Array(pos.length / 3).fill(-1);
  const P = [], N = [], I = [];
  for (let v = 0; v < map.length; v++) {
    const x = pos[v * 3];
    if (x < -1e-4) continue;
    map[v] = P.length / 3;
    const mid = Math.abs(x) < 2e-3;
    let nx = nrm[v * 3], ny = nrm[v * 3 + 1], nz = nrm[v * 3 + 2];
    if (mid) { nx = 0; const l = Math.hypot(ny, nz) || 1; ny /= l; nz /= l; }
    P.push(mid ? 0 : x, pos[v * 3 + 1], pos[v * 3 + 2]); N.push(nx, ny, nz);
  }
  for (let t = 0; t < idx.length; t += 3) {
    const a = map[idx[t]], b = map[idx[t + 1]], c = map[idx[t + 2]];
    if (a >= 0 && b >= 0 && c >= 0) I.push(a, b, c);
  }
  // 인덱스 순서대로 정점 재배열 → 델타 압축이 잘 된다
  const order = new Int32Array(P.length / 3).fill(-1); let n = 0;
  for (let i = 0; i < I.length; i++) { if (order[I[i]] < 0) order[I[i]] = n++; I[i] = order[I[i]]; }
  const P2 = new Float32Array(n * 3), N2 = new Float32Array(n * 3);
  for (let v = 0; v < order.length; v++) if (order[v] >= 0) for (let c = 0; c < 3; c++) { P2[order[v] * 3 + c] = P[v * 3 + c]; N2[order[v] * 3 + c] = N[v * 3 + c]; }
  return { pos: P2, nrm: N2, idx: new Uint32Array(I) };
}

const segD = (p, a, b) => {
  const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ap = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
  const t = clamp((ap[0] * ab[0] + ap[1] * ab[1] + ap[2] * ab[2]) / (ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2), 0, 1);
  return Math.hypot(ap[0] - ab[0] * t, ap[1] - ab[1] * t, ap[2] - ab[2] * t);
};

// 등뼈 구간표
const SEG = SPINE_CHAIN.map((name) => ({ b: BONE[name] }));
{
  const z = (n) => BONES[BONE[n]].pos[2];
  // 꼬리뼈 k는 [z_k - 간격, z_k], 골반은 [tail0, spine1], 나머지는 [z_k, z_{k+1}]
  const cuts = [-1e3];
  for (let i = TAIL_N - 1; i > 0; i--) cuts.push(z('tail' + i));
  cuts.push(z('tail0'));
  for (let i = SPINE_CHAIN.indexOf('pelvis') + 1; i < SPINE_CHAIN.length; i++) cuts.push(z(SPINE_CHAIN[i]));
  cuts.push(1e3);
  SEG.forEach((s, i) => { s.a = cuts[i]; s.z = cuts[i + 1]; });
}
function spineWeights(z, W) {
  const edge = (c, w) => (c < -900 ? 1 : c > 900 ? 0 : smoothstep(-w, w, z - c));
  for (let i = 0; i < SEG.length; i++) {
    const s = SEG[i];
    const w = edge(s.a, 0.62) - edge(s.z, 0.62);
    if (w > 1e-4) W.set(s.b, (W.get(s.b) || 0) + w);
  }
}
function chainWeights(p, segs, W, f) {
  let sum = 0; const ws = segs.map(([b, a, c, r]) => { const d = Math.max(segD(p, a, c) / r, 0.2); const w = 1 / Math.pow(d, 5); sum += w; return [b, w]; });
  for (const [b, w] of ws) W.set(b, (W.get(b) || 0) + (f * w) / sum);
}
const F = LEGS.front, H = LEGS.hind, ext = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const CH = {
  front: [[BONE.lf_upper, F.hip, F.knee, 0.45], [BONE.lf_lower, F.knee, F.ankle, 0.3], [BONE.lf_foot, F.ankle, ext(F.ankle, F.toe, 1.6), 0.25]],
  hind: [[BONE.lh_upper, H.hip, H.knee, 0.6], [BONE.lh_lower, H.knee, H.ankle, 0.34], [BONE.lh_foot, H.ankle, ext(H.ankle, H.toe, 1.6), 0.26]],
  arm: [[BONE.lw_hum, WING.root, WING.elbow, 0.38], [BONE.lw_fore, WING.elbow, WING.wrist, 0.24], [BONE.lw_hand, WING.wrist, ext(WING.elbow, WING.wrist, 1.2), 0.24]],
};

function bodySkin(p) {
  const W = new Map();
  const dt = torsoOnly(...p), dl = limbsOnly(...p), da = armOnly(...p);
  const fl = smoothstep(-0.3, 0.42, dt - dl), fa = smoothstep(-0.28, 0.5, dt - da);
  const f = Math.max(fl, fa);
  const S = new Map(); spineWeights(p[2], S);
  for (const [b, w] of S) W.set(b, w * (1 - f));
  if (f > 1e-4) {
    if (fa > fl) chainWeights(p, CH.arm, W, f);
    else chainWeights(p, p[2] > -0.4 ? CH.front : CH.hind, W, f);
  }
  return { W, limb: f };
}

function finish(name, mesh, skin, sdf, off = 0) {
  const n = mesh.pos.length / 3;
  const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
  for (let v = 0; v < n * 3; v++) { min[v % 3] = Math.min(min[v % 3], mesh.pos[v]); max[v % 3] = Math.max(max[v % 3], mesh.pos[v]); }
  const pos = new Uint16Array(n * 3), nrm = new Int8Array(n * 2), si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4), ex = new Uint8Array(n * 2);
  for (let v = 0; v < n; v++) {
    const p = [mesh.pos[v * 3], mesh.pos[v * 3 + 1], mesh.pos[v * 3 + 2]], N = [mesh.nrm[v * 3], mesh.nrm[v * 3 + 1], mesh.nrm[v * 3 + 2]];
    for (let c = 0; c < 3; c++) pos[v * 3 + c] = Math.round(((p[c] - min[c]) / (max[c] - min[c])) * 65535);
    // 팔면체 법선
    const s = Math.abs(N[0]) + Math.abs(N[1]) + Math.abs(N[2]); let ox = N[0] / s, oy = N[1] / s;
    if (N[2] < 0) { const a = (1 - Math.abs(oy)) * (ox >= 0 ? 1 : -1), b = (1 - Math.abs(ox)) * (oy >= 0 ? 1 : -1); ox = a; oy = b; }
    nrm[v * 2] = Math.round(clamp(ox, -1, 1) * 127); nrm[v * 2 + 1] = Math.round(clamp(oy, -1, 1) * 127);
    const { W, limb } = skin(p);
    const top = [...W].sort((a, b) => b[1] - a[1]).slice(0, 4); let sum = 0; top.forEach((t) => (sum += t[1]));
    let acc = 0;
    top.forEach((t, i) => { si[v * 4 + i] = t[0]; const q = Math.round((t[1] / sum) * 255); sw[v * 4 + i] = q; acc += q; });
    sw[v * 4] += 255 - acc;
    // 주변광 차폐: 법선 방향으로 거리장을 따라가며 얼마나 막혔는지
    let occ = 0, wsum = 0;
    for (let i = 1; i <= 6; i++) {
      const h = 0.05 * Math.pow(1.75, i); const w = 1 / (1 + i * 0.35);
      const d = sdf(p[0] + N[0] * h, p[1] + N[1] * h, p[2] + N[2] * h + off);
      occ += w * clamp(1 - d / h, 0, 1); wsum += w;
    }
    ex[v * 2] = Math.round(255 * clamp(1 - 1.15 * (occ / wsum), 0, 1));
    ex[v * 2 + 1] = Math.round(255 * limb);
  }
  const bytes = []; let prev = 0;
  for (const i of mesh.idx) { let d = i - prev; prev = i; d = d >= 0 ? d * 2 : -d * 2 - 1; while (d > 127) { bytes.push((d & 127) | 128); d >>>= 7; } bytes.push(d); }
  console.log(name, 'verts', n, 'tris', mesh.idx.length / 3);
  return { name, n, tri: mesh.idx.length / 3, min, max, data: { pos, nrm, si, sw, ex, idx: new Uint8Array(bytes) } };
}

const t0 = Date.now();
const hb = fast ? 0.12 : 0.075, hh = fast ? 0.05 : 0.026;
const grid = (h, k) => -h / 2 - h * k;
const rigid = (b) => () => ({ W: new Map([[b, 1]]), limb: 0 });

const mBody = half(surfaceNets(body, [grid(hb, 3), -4.6, -21.6], [8.4, 3.1, 12.75], hb));
console.log('body', Date.now() - t0, 'ms');
const mUp = half(surfaceNets(headUpper, [grid(hh, 3), -0.85, -0.95], [1.15, 1.2, 3.7], hh));
const mLo = half(surfaceNets(headLower, [grid(hh, 3), -1.0, -0.4], [0.9, 0.2, 3.5], hh));
console.log('head', Date.now() - t0, 'ms');

const meshes = [
  finish('body', mBody, bodySkin, whole),
  finish('head', mUp, rigid(BONE.head), whole, HEAD_Z),
  finish('jaw', mLo, rigid(BONE.jaw), whole, HEAD_Z),
];

const chunks = []; let off = 0;
const head = meshes.map(({ name, n, tri, min, max, data }) => {
  const o = { name, n, tri, min, max, at: {} };
  for (const [k, a] of Object.entries(data)) {
    // 채널별로 나누고 델타를 취하면 gzip이 잘 먹는다
    const u8 = new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
    while (off % 4) { chunks.push(Buffer.from([0])); off++; }
    o.at[k] = [off, a.byteLength]; chunks.push(Buffer.from(u8)); off += a.byteLength;
  }
  return o;
});
const js = Buffer.from(JSON.stringify(head)); const pad = Buffer.alloc((4 - ((js.length + 4) % 4)) % 4, 32);
const len = Buffer.alloc(4); len.writeUInt32LE(js.length + pad.length);
const raw = Buffer.concat([len, js, pad, ...chunks]);
const gz = zlib.gzipSync(raw, { level: 9 });
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, gz);
console.log('raw', raw.length, 'gz', gz.length, 'time', Date.now() - t0, 'ms');
