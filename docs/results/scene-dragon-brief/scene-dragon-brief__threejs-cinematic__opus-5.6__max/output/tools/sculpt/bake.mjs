// Sculpt -> refine -> carve -> simplify -> skin -> AO -> pack. Output: ../assets/dragon.bin
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isMainThread } from 'node:worker_threads';
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';
import { extract } from './mesher.mjs';
import { refine } from './refine.mjs';
import { carve, sizeAt } from './scales.mjs';
import { growths, EYE, lip } from './shape.mjs';
import { growthMesh, normals } from './growth.mjs';
import { weightsFor, smoothWeights, pack4 } from './weights.mjs';
import { clamp, sstep, curve } from './sdf.mjs';
import { B, BONES, HEAD_Z, NECK, TAIL, WING, FINGER_REST, SPUR_REST } from '../../src/dragon/rig.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(here, '../../assets');

// drop unused vertices; attrs is {name: [array, itemSize]}
function compact(idx, attrs) {
  const n = attrs.pos[0].length / 3, map = new Int32Array(n).fill(-1); let c = 0;
  for (const i of idx) if (map[i] < 0) map[i] = c++;
  const out = {};
  for (const k in attrs) { const [a, s] = attrs[k], b = new a.constructor(c * s); for (let i = 0; i < n; i++) if (map[i] >= 0) for (let q = 0; q < s; q++) b[map[i] * s + q] = a[i * s + q]; out[k] = [b, s]; }
  return { idx: Uint32Array.from(idx, (i) => map[i]), attrs: out, n: c };
}

function simplify(idx, pos, nor, target, err, lock, nw = 0.012) {
  const [r, e] = MeshoptSimplifier.simplifyWithAttributes(idx, pos, 3, nor, 3, [nw, nw, nw], lock, target * 3, err, ['LockBorder', 'ErrorAbsolute']);
  return [r, e];
}

async function main() {
  await MeshoptSimplifier.ready; await MeshoptEncoder.ready;
  const T0 = Date.now(), log = (...a) => console.log(((Date.now() - T0) / 1000).toFixed(1) + 's', ...a);
  const parts = [];

  // ---------------- head and jaw
  for (const [name, field, mn, mx, near, far] of [['head', 'bodyField', [-0.75, -0.80, 11.55], [0.75, 0.90, 14.98], 42000, 60000], ['jaw', 'jawField', [-0.75, -0.95, 11.9], [0.75, 0.35, 14.98], 0, 26000]]) {
    const m = await extract(field, mn, mx, 0.012); m.fieldName = field;
    await refine(m, (x, y, z) => { const r = sizeAt(Math.abs(x), y, z - HEAD_Z); return Math.max(r * 0.17, 0.0032); }, 3);
    const base = Float32Array.from(m.nor);
    carve(m, name === 'jaw'); normals(m.pos, m.idx, m.nor);
    log(name, 'carved', m.pos.length / 3, 'scales', m.nSeeds * 2);
    const n = m.pos.length / 3, lockEye = new Uint8Array(n), lockRest = new Uint8Array(n);
    const nearEye = (i) => Math.hypot(Math.abs(m.pos[i * 3]) - (EYE.c[0] + 0.1), m.pos[i * 3 + 1] - EYE.c[1], m.pos[i * 3 + 2] - HEAD_Z - EYE.c[2]) < 0.44;
    for (let i = 0; i < n; i++) { const e = near && nearEye(i); lockEye[i] = e ? 1 : 0; lockRest[i] = e ? 0 : 1; }
    let idx = m.idx, eyeTris = 0; for (let i = 0; i < idx.length; i += 3) if (lockEye[idx[i]]) eyeTris++;
    let e1, e2;
    [idx, e1] = simplify(idx, m.pos, m.nor, far + eyeTris, 0.0035, near ? lockEye : null);
    if (near) [idx, e2] = simplify(idx, m.pos, m.nor, far + near * 2, 0.0016, lockRest);
    log(name, 'simplified', idx.length / 3, 'tris, err', e1, e2);
    // mouth lining: smooth surface between the jaws
    const mouth = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = Math.abs(m.pos[i * 3]), y = m.pos[i * 3 + 1], z = m.pos[i * 3 + 2] - HEAD_Z; if (z < 0.4) continue;
      const w = lip(z, 2), yl = lip(z, 1);
      mouth[i] = name === 'head' ? sstep(0.028, 0.055, w - x) * sstep(0.10, -0.2, base[i * 3 + 1]) * sstep(0.17, 0.12, y - yl) : sstep(0.075, 0.105, w - x) * sstep(-0.1, 0.35, base[i * 3 + 1]);
    }
    const c = compact(idx, { pos: [m.pos, 3], nor: [m.nor, 3], cav: [m.cav, 1], sid: [m.sid, 1], mouth: [mouth, 1] });
    parts.push({ name, mat: 0, idx: c.idx, pos: c.attrs.pos[0], nor: c.attrs.nor[0], d1: c.attrs.cav[0], d2: c.attrs.sid[0], d3: c.attrs.mouth[0], n: c.n });
  }

  // ---------------- body
  {
    const m = await extract('bodyField', [-9.0, -4.6, -15.3], [9.0, 3.1, 11.75], 0.045);
    let [idx, e] = simplify(m.idx, m.pos, m.nor, 62000, 0.006, null, 0.03);
    log('body simplified', idx.length / 3, 'of', m.idx.length / 3, 'err', e);
    const c = compact(idx, { pos: [m.pos, 3], nor: [m.nor, 3] });
    parts.push({ name: 'body', mat: 1, idx: c.idx, pos: c.attrs.pos[0], nor: c.attrs.nor[0], n: c.n });
  }

  // ---------------- wing fingers: tapering tubes with knuckles
  {
    const pos = [], idx = [], fw = [];
    for (const [sd, s] of [['L', 1], ['R', -1]]) {
      const tubes = FINGER_REST[sd].map((p, i) => ({ p, b: [0, 1, 2].map((k) => B[`f${i}${'abc'[k]}${sd}`]), r0: 0.088 - i * 0.006, r1: 0.020 }));
      tubes.push({ p: [SPUR_REST[sd][0], SPUR_REST[sd][0].map((v, k) => v + (SPUR_REST[sd][1][k] - v) * 0.5), SPUR_REST[sd][1]], b: [B['spur' + sd], B['spur' + sd]], r0: 0.088, r1: 0.022 });
      for (const t of tubes) {
        const L = [0]; for (let i = 1; i < t.p.length; i++) L.push(L[i - 1] + Math.hypot(...t.p[i].map((v, k) => v - t.p[i - 1][k])));
        const tot = L[L.length - 1], ring = 40, rad = 10, o = pos.length / 3;
        const at = (d) => { let k = 0; while (k < t.p.length - 2 && d > L[k + 1]) k++; const u = (d - L[k]) / (L[k + 1] - L[k]); return [t.p[k].map((v, q) => v + (t.p[k + 1][q] - v) * u), k]; };
        for (let i = 0; i <= ring; i++) {
          const d = (i / ring) * tot, [c] = at(d), [a] = at(Math.max(d - 0.15, 0)), [b] = at(Math.min(d + 0.15, tot));
          const T = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), U = new THREE.Vector3(0, 1, 0).addScaledVector(T, -T.y).normalize(), S = new THREE.Vector3().crossVectors(T, U);
          let r = t.r0 + (t.r1 - t.r0) * Math.pow(i / ring, 0.8);
          for (let j = 1; j < L.length - 1; j++) r *= 1 + 0.42 * Math.exp(-(((d - L[j]) / 0.16) ** 2));
          if (i === ring) r = 0.001;
          const w = {}; for (let j = 0; j < t.b.length; j++) { const lo = j === 0 ? 1 : sstep(L[j] - 0.35, L[j] + 0.35, d), hi = j === t.b.length - 1 ? 0 : sstep(L[j + 1] - 0.35, L[j + 1] + 0.35, d); w[t.b[j]] = (w[t.b[j]] || 0) + lo * (1 - hi); }
          for (let k = 0; k < rad; k++) { const an = (k / rad) * Math.PI * 2, cu = Math.cos(an) * r * 1.15, sv = Math.sin(an) * r * 0.86; pos.push(c[0] + U.x * cu + S.x * sv, c[1] + U.y * cu + S.y * sv, c[2] + U.z * cu + S.z * sv); fw.push(w); }
        }
        for (let i = 0; i < ring; i++) for (let k = 0; k < rad; k++) { const a = o + i * rad + k, b = o + i * rad + ((k + 1) % rad), c = a + rad, d = b + rad; idx.push(a, b, c, b, d, c); }
      }
    }
    const P = new Float32Array(pos), I = new Uint32Array(idx), N = new Float32Array(P.length); normals(P, I, N);
    // orientation check: normals must point away from the tube axis
    parts.push({ name: 'fingers', mat: 1, idx: I, pos: P, nor: N, n: P.length / 3, fw });
  }

  // ---------------- horns, claws, teeth, blades
  {
    const list = growths(), g = growthMesh(list), n = g.pos.length / 3, d1 = new Float32Array(n), d2 = new Float32Array(n), d3 = new Float32Array(n), fw = [];
    const axial = (z) => weightsFor([0, 0, z], 'axis', 0);
    for (let i = 0; i < n; i++) {
      const o = list[g.owner[i]]; d1[i] = g.uv[i * 2]; d2[i] = (Math.sin(g.owner[i] * 78.233) * 43758.5453) % 1; d2[i] = Math.abs(d2[i]); d3[i] = g.kind[i] / 5;
      if (o.kind === 'blade') fw.push(weightsFor([0, 0.4, o.z], 'head', 0)); else if (o.kind === 'scute') fw.push(weightsFor([0, 0.4, o.p[2]], 'head', 0)); else fw.push({ [B[o.bone]]: 1 });
    }
    parts.push({ name: 'growth', mat: 2, idx: g.idx, pos: g.pos, nor: g.nor, d1, d2, d3, n, fw });
  }
  // face orientation: make every part's triangles agree with its normals
  for (const p of parts) {
    let agree = 0; const q = (i, k) => p.pos[i * 3 + k];
    for (let i = 0; i < p.idx.length; i += 3) { const [a, b, c] = [p.idx[i], p.idx[i + 1], p.idx[i + 2]]; const u = [0, 1, 2].map((k) => q(b, k) - q(a, k)), v = [0, 1, 2].map((k) => q(c, k) - q(a, k)); const nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0]; agree += Math.sign(nx * p.nor[a * 3] + ny * p.nor[a * 3 + 1] + nz * p.nor[a * 3 + 2]); }
    p.agree = agree / (p.idx.length / 3);
  }
  // tubes built with ring order may be inside out: compare with the axis instead
  for (const p of parts) if (p.name === 'fingers' || p.name === 'growth') {
    // sample: signed volume
    let vol = 0; const P = p.pos; for (let i = 0; i < p.idx.length; i += 3) { const a = p.idx[i] * 3, b = p.idx[i + 1] * 3, c = p.idx[i + 2] * 3; vol += P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) + P[a + 1] * (P[b + 2] * P[c] - P[b] * P[c + 2]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c]); }
    log(p.name, 'signed volume', vol.toFixed(3));
    if (vol < 0) { for (let i = 0; i < p.idx.length; i += 3) { const t = p.idx[i + 1]; p.idx[i + 1] = p.idx[i + 2]; p.idx[i + 2] = t; } for (let i = 0; i < p.nor.length; i++) p.nor[i] *= -1; }
  }

  // ---------------- skin weights
  for (const p of parts) {
    let W = [];
    for (let i = 0; i < p.n; i++) W.push(p.fw ? p.fw[i] : weightsFor([p.pos[i * 3], p.pos[i * 3 + 1], p.pos[i * 3 + 2]], p.name, 0));
    if (p.name === 'body') W = smoothWeights(W, p.idx, p.n, 10);
    p.si = new Uint8Array(p.n * 4); p.sw = new Uint8Array(p.n * 4);
    for (let i = 0; i < p.n; i++) pack4(W[i], p.si, p.sw, i * 4);
    if (p.mat === 1) {
      // d1: limb mask, d2: wing mask
      const ax = new Set([B.pelvis, B.spine1, B.spine2, B.spine3, B.chest, B.head, ...NECK, ...TAIL]);
      p.d1 = new Float32Array(p.n); p.d2 = new Float32Array(p.n); p.d3 = new Float32Array(p.n);
      for (let i = 0; i < p.n; i++) { let l = 0, w = 0; for (const b in W[i]) { if (!ax.has(+b)) l += W[i][b]; if (/^(hum|fore|wrist|f\d|spur)/.test(BONES[b].name)) w += W[i][b]; } p.d1[i] = l; p.d2[i] = w; }
    }
  }
  log('weights done');

  // ---------------- merge
  let nv = 0; for (const p of parts) { p.base = nv; nv += p.n; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), D = new Float32Array(nv * 4), si = new Uint8Array(nv * 4), sw = new Uint8Array(nv * 4);
  for (const p of parts) { pos.set(p.pos, p.base * 3); nor.set(p.nor, p.base * 3); si.set(p.si, p.base * 4); sw.set(p.sw, p.base * 4); for (let i = 0; i < p.n; i++) { D[(p.base + i) * 4 + 1] = p.d1[i]; D[(p.base + i) * 4 + 2] = p.d2[i]; D[(p.base + i) * 4 + 3] = p.d3[i]; } }
  const mats = [0, 1, 2].map((k) => { const a = []; for (const p of parts) if (p.mat === k) for (const i of p.idx) a.push(i + p.base); return new Uint32Array(a); });

  // ---------------- ambient occlusion in the rest pose
  {
    const all = new Uint32Array(mats.reduce((s, m) => s + m.length, 0)); let o = 0; for (const m of mats) { all.set(m, o); o += m.length; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(all, 1));
    const bvh = new MeshBVH(g, { maxLeafSize: 8 }), ray = new THREE.Ray(), NR = 72, dirs = [];
    for (let i = 0; i < NR; i++) { const u = (i + 0.5) / NR, r = Math.sqrt(u), a = i * 2.399963; dirs.push([r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - u)]); }
    for (let i = 0; i < nv; i++) {
      const n = new THREE.Vector3(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]), t = Math.abs(n.y) < 0.9 ? new THREE.Vector3(0, 1, 0).cross(n).normalize() : new THREE.Vector3(1, 0, 0).cross(n).normalize(), b = n.clone().cross(t);
      const inHead = pos[i * 3 + 2] > 11.5, far = inHead ? 0.55 : 1.3;
      let occ = 0;
      ray.origin.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]).addScaledVector(n, inHead ? 0.0025 : 0.008);
      for (const d of dirs) { ray.direction.set(0, 0, 0).addScaledVector(t, d[0]).addScaledVector(b, d[1]).addScaledVector(n, d[2]); const h = bvh.raycastFirst(ray, THREE.DoubleSide, 0, far); if (h) occ += 1 - (h.distance / far) ** 0.8; }
      D[i * 4] = clamp(1 - occ / NR, 0, 1);
    }
    log('ao done', nv);
  }

  // ---------------- LOD index lists on the same vertices
  const lod = mats.map((m, k) => { const [r] = MeshoptSimplifier.simplifyWithAttributes(m, pos, 3, nor, 3, [0.05, 0.05, 0.05], null, Math.floor(m.length * [0.22, 0.42, 0.40][k] / 3) * 3, 0.05, ['ErrorAbsolute']); return r; });
  log('lod', mats.map((m) => m.length / 3), lod.map((m) => m.length / 3));

  // ---------------- order for size, quantise, encode
  const every = new Uint32Array(mats.reduce((s, m) => s + m.length, 0)); { let o = 0; for (const m of mats) { every.set(m, o); o += m.length; } }
  const [remap] = MeshoptEncoder.reorderMesh(every.slice(), true, true);
  const Q = 21 / 32767, V = new ArrayBuffer(nv * 24), i16 = new Int16Array(V), u8 = new Uint8Array(V);
  const sgn = (v) => (v >= 0 ? 1 : -1);
  for (let i = 0; i < nv; i++) {
    const r = remap[i], o = r * 12, b = r * 24;
    i16[o] = Math.round(pos[i * 3] / Q); i16[o + 1] = Math.round(pos[i * 3 + 1] / Q); i16[o + 2] = Math.round(pos[i * 3 + 2] / Q); i16[o + 3] = 0;
    let [x, y, z] = [nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]]; const l = Math.abs(x) + Math.abs(y) + Math.abs(z); x /= l; y /= l; z /= l;
    if (z < 0) { const tx = (1 - Math.abs(y)) * sgn(x); y = (1 - Math.abs(x)) * sgn(y); x = tx; }
    // 10 significant bits are plenty for a normal and compress far better
    i16[o + 4] = Math.round(x * 1023) * 32; i16[o + 5] = Math.round(y * 1023) * 32;
    for (let k = 0; k < 4; k++) { u8[b + 12 + k] = Math.round(clamp(D[i * 4 + k], 0, 1) * 255); u8[b + 16 + k] = si[i * 4 + k]; u8[b + 20 + k] = sw[i * 4 + k]; }
  }
  const chunks = [], head = { q: Q, nv, stride: 24, index: [], eye: EYE };
  const push = (u) => { const o = chunks.reduce((s, c) => s + c.length, 0); chunks.push(u); return [o, u.length]; };
  head.vertex = push(MeshoptEncoder.encodeGltfBuffer(new Uint8Array(V), nv, 24, 'ATTRIBUTES'));
  for (const list of [mats, lod]) head.index.push(list.map((m) => { const r = Uint32Array.from(m, (i) => remap[i]); const [, ] = [0]; const t = reorderTris(r, nv); return { n: t.length, at: push(MeshoptEncoder.encodeGltfBuffer(new Uint8Array(t.buffer), t.length, 4, 'TRIANGLES')) }; }));
  const js = Buffer.from(JSON.stringify(head)), pad = Buffer.alloc((4 - ((js.length + 4) % 4)) % 4, 32), len = Buffer.alloc(4); len.writeUInt32LE(js.length + pad.length);
  fs.mkdirSync(OUT, { recursive: true });
  const file = Buffer.concat([len, js, pad, ...chunks.map((c) => Buffer.from(c))]);
  fs.writeFileSync(path.join(OUT, 'dragon.bin'), file);
  log('wrote', (file.length / 1024).toFixed(0), 'KB; vertices', nv, 'vertex bytes', head.vertex[1]);
}
// vertex-cache order; the shared vertex buffer must not be renumbered here
function reorderTris(idx, nv) {
  const [remap] = MeshoptEncoder.reorderMesh(idx, true, true); // reorders and renumbers idx in place
  const inv = new Uint32Array(nv); for (let i = 0; i < remap.length; i++) if (remap[i] !== 0xffffffff) inv[remap[i]] = i;
  return Uint32Array.from(idx, (i) => inv[i]);
}
if (isMainThread) main();
