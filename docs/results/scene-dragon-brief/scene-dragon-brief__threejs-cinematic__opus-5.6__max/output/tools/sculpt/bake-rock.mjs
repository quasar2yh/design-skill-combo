// Summit rock -> ../../assets/summit.bin
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isMainThread } from 'node:worker_threads';
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';
import { extract } from './mesher.mjs';
import { refine } from './refine.mjs';
import { normals } from './growth.mjs';
import { snowAmount, rockField, macro } from './rock.mjs';
import { clamp, sstep } from './sdf.mjs';

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../assets');
async function main() {
  await MeshoptSimplifier.ready; await MeshoptEncoder.ready;
  const T0 = Date.now(), log = (...a) => console.log(((Date.now() - T0) / 1000).toFixed(1) + 's', ...a);
  const m = await extract('rockField', [-78, -98, -78], [78, 20, 78], 0.42); m.fieldName = 'rockField';
  log('base', m.pos.length / 3);
  await refine(m, (x, y, z) => { const r = Math.hypot(x, z); const k = z > 0 ? 0.6 : 1; return clamp(0.16 + (Math.max(r - 15, 0) * 0.026 + Math.max(-y - 5, 0) * 0.030) * k, 0.16, 1.2); }, 2);
  normals(m.pos, m.idx, m.nor); log('refined', m.pos.length / 3);
  const n = m.pos.length / 3;
  // near the ledge keep more, down the cliffs less
  const lockFar = new Uint8Array(n), lockNear = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const near = Math.hypot(m.pos[i * 3], m.pos[i * 3 + 2]) < 17 && m.pos[i * 3 + 1] > -5; lockNear[i] = near ? 1 : 0; lockFar[i] = near ? 0 : 1; }
  let nearT = 0; for (let i = 0; i < m.idx.length; i += 3) if (lockNear[m.idx[i]]) nearT++;
  let [idx, e] = MeshoptSimplifier.simplifyWithAttributes(m.idx, m.pos, 3, m.nor, 3, [0.10, 0.10, 0.10], lockNear, (150000 + nearT) * 3, 0.5, ['LockBorder', 'ErrorAbsolute']); log('far', idx.length / 3, e);
  [idx, e] = MeshoptSimplifier.simplifyWithAttributes(idx, m.pos, 3, m.nor, 3, [0.05, 0.05, 0.05], lockFar, 204000 * 3, 0.06, ['LockBorder', 'ErrorAbsolute']); log('near', idx.length / 3, e);
  const map = new Int32Array(n).fill(-1); let c = 0; for (const i of idx) if (map[i] < 0) map[i] = c++;
  const pos = new Float32Array(c * 3), nor = new Float32Array(c * 3), d = new Float32Array(c * 4);
  for (let i = 0; i < n; i++) if (map[i] >= 0) for (let k = 0; k < 3; k++) { pos[map[i] * 3 + k] = m.pos[i * 3 + k]; nor[map[i] * 3 + k] = m.nor[i * 3 + k]; }
  const I = Uint32Array.from(idx, (i) => map[i]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(I.slice(), 1));
  const bvh = new MeshBVH(g), ray = new THREE.Ray(), NR = 80;
  const dirs = Array.from({ length: NR }, (_, i) => { const u = (i + 0.5) / NR, r = Math.sqrt(u), a = i * 2.399963; return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - u)]; });
  for (let i = 0; i < c; i++) {
    const N = new THREE.Vector3(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]), t = Math.abs(N.y) < 0.9 ? new THREE.Vector3(0, 1, 0).cross(N).normalize() : new THREE.Vector3(1, 0, 0).cross(N).normalize(), b = N.clone().cross(t);
    let occ = 0, cav = 0; ray.origin.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]).addScaledVector(N, 0.04);
    for (const q of dirs) { ray.direction.set(0, 0, 0).addScaledVector(t, q[0]).addScaledVector(b, q[1]).addScaledVector(N, q[2]); const h = bvh.raycastFirst(ray, THREE.DoubleSide, 0, 14); if (h) { occ += 1 - (h.distance / 14) ** 0.6; if (h.distance < 1.2) cav += 1 - h.distance / 1.2; } }
    d[i * 4] = 1 - occ / NR; d[i * 4 + 1] = snowAmount(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); d[i * 4 + 2] = 1 - cav / NR; d[i * 4 + 3] = 0;
  }
  log('ao', c);
  // height of the ledge for feet, belly and debris
  const HN = 96, HS = 15.5, hf = new Int16Array(HN * HN); for (let j = 0; j < HN; j++) for (let i = 0; i < HN; i++) { const x = (i / (HN - 1) * 2 - 1) * HS, z = (j / (HN - 1) * 2 - 1) * HS; ray.origin.set(x, 22, z); ray.direction.set(0, -1, 0); const h = bvh.raycastFirst(ray, THREE.DoubleSide, 0, 200); hf[j * HN + i] = Math.round(clamp(h ? h.point.y : -60, -60, 60) * 500); }
  const lod = MeshoptSimplifier.simplifyWithAttributes(I, pos, 3, nor, 3, [0.3, 0.3, 0.3], null, Math.floor(I.length * 0.15 / 3) * 3, 1.5, ['ErrorAbsolute'])[0]; log('lod', lod.length / 3);
  const [remap] = MeshoptEncoder.reorderMesh(I, true, true); // renumbers I
  const inv = remap, Q = 125 / 32767, V = new ArrayBuffer(c * 16), i16 = new Int16Array(V), u8 = new Uint8Array(V), sg = (v) => (v >= 0 ? 1 : -1);
  for (let i = 0; i < c; i++) { const r = inv[i], o = r * 8, b = r * 16; for (let k = 0; k < 3; k++) i16[o + k] = Math.round(pos[i * 3 + k] / Q); i16[o + 3] = 0; let x = nor[i * 3], y = nor[i * 3 + 1], z = nor[i * 3 + 2]; const l = Math.abs(x) + Math.abs(y) + Math.abs(z); x /= l; y /= l; z /= l; if (z < 0) { const t = (1 - Math.abs(y)) * sg(x); y = (1 - Math.abs(x)) * sg(y); x = t; } i16[o + 4] = Math.round(x * 511) * 64; i16[o + 5] = Math.round(y * 511) * 64; for (let k = 0; k < 4; k++) u8[b + 12 + k] = Math.round(clamp(d[i * 4 + k], 0, 1) * 255); }
  const L = Uint32Array.from(lod, (i) => inv[i]);
  const ch = [], push = (u) => { const o = ch.reduce((s, q) => s + q.length, 0); ch.push(u); return [o, u.length]; }, head = { q: Q, nv: c, stride: 16, hn: HN, hs: HS };
  head.vertex = push(MeshoptEncoder.encodeGltfBuffer(new Uint8Array(V), c, 16, 'ATTRIBUTES')); head.index = [I, L].map((t) => ({ n: t.length, at: push(MeshoptEncoder.encodeGltfBuffer(new Uint8Array(t.buffer), t.length, 4, 'TRIANGLES')) }));
  head.height = push(MeshoptEncoder.encodeGltfBuffer(new Uint8Array(new Int32Array(Array.from(hf)).buffer), hf.length, 4, 'ATTRIBUTES'));
  const js = Buffer.from(JSON.stringify(head)), pad = Buffer.alloc((4 - ((js.length + 4) % 4)) % 4, 32), len = Buffer.alloc(4); len.writeUInt32LE(js.length + pad.length);
  const f = Buffer.concat([len, js, pad, ...ch.map((q) => Buffer.from(q))]); fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, 'summit.bin'), f); log('wrote', (f.length / 1024).toFixed(0), 'KB, vertices', c);
  if (process.argv[2]) { const P = m; fs.writeFileSync(process.argv[2] + '/rock.raw', Buffer.concat([new Uint32Array([c, 0].map((v, i) => (i ? idx.length : v))), pos, nor, Uint32Array.from(idx, (i) => map[i])].map((a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength)))); }
}
if (isMainThread) main();
