// Offline product modelling -> src/product.bin   (npm run mesh; everything is generated here, no external 3D assets)
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { B, C, nE, nD, bladePoint, body, shellPoint, tray, wall, hostBlade, hostLid } from './sdf-product.mjs';
import { polygonize, normalsFromSdf, lathe, grid } from './mesher.mjs';

const OUT = new URL('../src/', import.meta.url);
const log = (...a) => console.log(...a), parts = {};
const add = (name, fn) => { const t = performance.now(); const r = (parts[name] = fn()); log(name.padEnd(10), `v ${r.pos.length / 3}`.padEnd(10), `t ${r.idx.length / 3}`.padEnd(10), `${((performance.now() - t) / 1000).toFixed(1)}s`); };
const range = (n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const rows = (...list) => list.flatMap(([name, n, f]) => range(n, f).slice(name === list[0][0] ? 0 : 1).map((v) => [name, v]));
const sdfPart = (f, min, max, h) => { const m = polygonize(f, min, max, h); return { pos: m.pos, idx: m.idx, nor: normalsFromSdf(f, m.pos) }; };

/* ---------- bud ---------- */
add('blade', () => grid(216, rows(['face', 9, (v) => Math.pow(v, 0.8)], ['fillet', 11], ['side', 2], ['back', 5], ['under', 1]), (s, [r, v]) => bladePoint(s, r, v), { pole: [0, 0, 1] }));
add('body', () => sdfPart(body, [-8.6, -22.1, -18.6], [9.6, 15.1, 1.1], 0.4));

// profile [radius, height] laid on a host surface: stones and their bezels
const laid = (host, prof, seg, pole) => grid(seg, prof, (s, [r, h]) => host(r * Math.cos(s * Math.PI * 2), r * Math.sin(s * Math.PI * 2), h), { pole });
const stone = (R, dome, edge, lift, deep) => {
  const p = range(9).map((k) => { const r = k * (R - edge); return [r, lift + dome * (1 - (r / R) ** 2)]; }), y0 = p.at(-1)[1], sl = Math.atan((2 * dome * (R - edge)) / (R * R));
  for (let i = 1; i <= 8; i++) { const a = sl + (i / 8) * (Math.PI / 2 - sl); p.push([R - edge + ((Math.sin(a) - Math.sin(sl)) / (1 - Math.sin(sl))) * edge, y0 - (Math.cos(sl) - Math.cos(a)) * edge]); }
  p.push([R, -deep]); return p;
};
const bezel = (r0, r1, h, e) => { // a half-round ring that dives into the host surface on its outer side
  const q = range(7), w = r1 - r0 - e, out = [[r0, -0.02]];
  for (const a of q) out.push([r0 + e * (1 - Math.cos((a * Math.PI) / 2)), h - e + e * Math.sin((a * Math.PI) / 2)]);
  for (const a of range(11).slice(1)) out.push([r0 + e + w * Math.sin((a * Math.PI) / 2), (h + 0.1) * Math.cos((a * Math.PI) / 2) - 0.1]);
  return out;
};
add('stone', () => laid(hostBlade, stone(B.stoneR, 0.1, 0.22, 0.05, 0.3), 112, [0, 0, 1]));
add('bezel', () => laid(hostBlade, bezel(B.stoneR + B.stoneGap, B.stoneR + B.stoneGap + 0.55, 0.2, 0.12), 144, null));
add('lidStone', () => laid(hostLid, stone(C.stoneR, 0.12, 0.28, 0.07, 0.35), 128, [0, 1, 0]));
add('lidBezel', () => laid(hostLid, bezel(C.stoneR + C.stoneGap, C.stoneR + C.stoneGap + 0.75, 0.27, 0.16), 176, null));

// a lathe (axis +Y) put on a point with a given axis
function place(mesh, p, axis) {
  const m = new THREE.Matrix4(), Y = new THREE.Vector3(...axis).normalize(), ref = Math.abs(Y.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
  const X = new THREE.Vector3().crossVectors(ref, Y).normalize(), Z = new THREE.Vector3().crossVectors(X, Y).normalize();
  m.makeBasis(X, Y, Z); m.setPosition(...p);
  const v = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(m);
  for (let i = 0; i < mesh.pos.length; i += 3) { v.fromArray(mesh.pos, i).applyMatrix4(m).toArray(mesh.pos, i); v.fromArray(mesh.nor, i).applyMatrix3(nm).normalize().toArray(mesh.nor, i); }
  return mesh;
}
const along = (k) => nE.map((v, i) => v + nD[i] * k);
// silicone tip: closed profile (mouth -> lip -> dome -> skirt -> inner side -> sleeve)
const tipProfile = [[2.05, 1.75], [2.35, 2.35], [3.0, 2.5], [3.95, 2.02], [4.85, 1.0], [5.55, -0.45], [5.98, -2.05], [6.12, -3.6], [5.98, -4.75], [5.68, -4.98], [5.5, -4.6], [5.5, -3.3], [5.1, -1.5], [4.3, -0.15], [3.55, 0.1], [3.2, -0.6], [3.12, -2.2], [3.12, -4.0], [2.9, -4.15], [2.6, -3.9], [2.2, -2.0], [2.05, 0.2]];
add('tip', () => place(lathe(tipProfile, { seg: 88, sub: 3, closed: true, sx: 1.07, sz: 0.95 }), along(0.9), nD));
add('grille', () => place(lathe([[0, 0.16], [0.6, 0.145], [1.2, 0.1], [1.7, 0.03], [1.78, 0.0], [1.8, 0.14], [1.95, 0.22], [2.12, 0.14], [2.14, -0.2]], { seg: 64, sub: 2 }), along(0.95), nD));
add('pins', () => {
  const pin = (y) => place(lathe([[0, 0.14], [0.3, 0.12], [0.55, 0.06], [0.68, 0.0], [0.76, -0.08], [0.8, -0.2], [0.8, -0.35]], { seg: 36, sub: 2 }), [0, y, -3.75 - 0.05], [0, 0, -1]), a = pin(-13.4), b = pin(-16.6);
  const cat = (x, y, o = 0) => { const r = new x.constructor(x.length + y.length); r.set(x); y.forEach((v, i) => { r[x.length + i] = v + o; }); return r; };
  return { pos: cat(a.pos, b.pos), nor: cat(a.nor, b.nor), idx: cat(a.idx, b.idx, a.pos.length / 3) };
});

/* ---------- case ---------- */
add('lid', () => grid(200, rows(['dome', 24], ['outer', 7], ['flat', 1], ['inner', 6], ['wall', 1], ['cave', 14]), (s, [r, v]) => shellPoint(s, 1, r, v), { pole: [0, 1, 0], poleEnd: [0, -1, 0] }));
add('bowl', () => grid(200, rows(['dome', 24], ['outer', 7], ['flat', 1], ['inner', 6], ['wall', 1]), (s, [r, v]) => shellPoint(s, -1, r, v), { pole: [0, -1, 0] }));
add('tray', () => { // only what can be seen from above: the deck and the inside of the beds
  const m = sdfPart(tray, [-31, -15, -25], [31, -1.1, 25], 0.62), keep = [];
  for (let i = 0; i < m.idx.length; i += 3) { const [a, b, c] = m.idx.subarray(i, i + 3), y = (m.pos[a * 3 + 1] + m.pos[b * 3 + 1] + m.pos[c * 3 + 1]) / 3, x = m.pos[a * 3], z = m.pos[a * 3 + 2]; if (y > -14.2 && (y > C.deckY - 0.3 || wall(x, z, C.wall) < -0.7)) keep.push(a, b, c); }
  const map = new Map(), pos = [], nor = [], idx = keep.map((v) => { let k = map.get(v); if (k === undefined) { k = map.size; map.set(v, k); for (let j = 0; j < 3; j++) { pos.push(m.pos[v * 3 + j]); nor.push(m.nor[v * 3 + j]); } } return k; });
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), idx: new Uint32Array(idx) };
});

// winding must agree with the shading normals
for (const [name, m] of Object.entries(parts)) {
  let s = 0; const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < m.idx.length; i += 3) { a.fromArray(m.pos, m.idx[i] * 3); b.fromArray(m.pos, m.idx[i + 1] * 3).sub(a); c.fromArray(m.pos, m.idx[i + 2] * 3).sub(a); n.fromArray(m.nor, m.idx[i] * 3); s += Math.sign(b.cross(c).dot(n)); }
  if (s < 0) for (let i = 0; i < m.idx.length; i += 3) { const t = m.idx[i + 1]; m.idx[i + 1] = m.idx[i + 2]; m.idx[i + 2] = t; }
  log(name.padEnd(10), 'facing', (Math.abs(s) / (m.idx.length / 3)).toFixed(3));
}

/* ---------- ambient occlusion ---------- */
function soup(list) {
  const p = [], v = new THREE.Vector3();
  for (const [m, M] of list) for (const i of m.idx) { v.fromArray(m.pos, i * 3); if (M) v.applyMatrix4(M); p.push(v.x, v.y, v.z); }
  return new MeshBVH(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)));
}
function bake(m, bvh, { rays = 224, far = 16 } = {}) {
  const ao = new Float32Array(m.pos.length / 3), ray = new THREE.Ray(), N = new THREE.Vector3(), T = new THREE.Vector3(), W = new THREE.Vector3(), P = new THREE.Vector3();
  for (let i = 0; i < ao.length; i++) {
    N.fromArray(m.nor, i * 3); P.fromArray(m.pos, i * 3);
    T.set(Math.abs(N.x) < 0.8 ? 1 : 0, Math.abs(N.x) < 0.8 ? 0 : 1, 0).cross(N).normalize(); W.crossVectors(N, T);
    let s = 0;
    for (let k = 0; k < rays; k++) {
      const u = (k + 0.5) / rays, a = k * 2.399963, r = Math.sqrt(u), c = Math.sqrt(1 - u);
      ray.direction.set(0, 0, 0).addScaledVector(T, r * Math.cos(a)).addScaledVector(W, r * Math.sin(a)).addScaledVector(N, c);
      ray.origin.copy(P).addScaledVector(N, 0.05);
      const h = bvh.raycastFirst(ray, THREE.DoubleSide, 0, far);
      s += h ? Math.pow(h.distance / far, 0.8) : 1;
    }
    ao[i] = s / rays;
  }
  m.ao = ao;
}
const t0 = performance.now(), bud = ['blade', 'stone', 'bezel', 'body', 'tip', 'grille', 'pins'], budBvh = soup(bud.map((n) => [parts[n]]));
for (const n of bud) bake(parts[n], budBvh);
const inCase = (s) => new THREE.Matrix4().makeBasis(new THREE.Vector3(s, 0, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0)).setPosition(s * C.budX, C.budY, C.budZ);
const lidBvh = soup(['lid', 'lidStone', 'lidBezel'].map((n) => [parts[n]]));
for (const n of ['lid', 'lidStone', 'lidBezel']) bake(parts[n], lidBvh);
const baseBvh = soup([[parts.bowl], [parts.tray], ...['blade', 'body'].flatMap((n) => [[parts[n], inCase(1)], [parts[n], inCase(-1)]])]);
bake(parts.bowl, baseBvh); bake(parts.tray, baseBvh);
log('ao', ((performance.now() - t0) / 1000).toFixed(1) + 's');

/* ---------- pack ----------
   per vertex six 16-bit values (position in the part's box, AO, octahedral normal), per corner one index;
   both stored as differences, split into low and high bytes, then deflated. Read back in src/product.js. */
const head = { parts: [] }, chunks = [];
for (const [name, m] of Object.entries(parts)) {
  const n = m.pos.length / 3, t = m.idx.length, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  if (n > 65535) throw new Error(name + ' has too many vertices');
  for (let i = 0; i < m.pos.length; i++) { lo[i % 3] = Math.min(lo[i % 3], m.pos[i]); hi[i % 3] = Math.max(hi[i % 3], m.pos[i]); }
  const q = new Uint16Array(n * 6);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) q[i * 6 + k] = Math.round(((m.pos[i * 3 + k] - lo[k]) / (hi[k] - lo[k])) * 65535);
    q[i * 6 + 3] = Math.round(Math.min(1, m.ao[i]) * 65535);
    let [x, y, z] = [m.nor[i * 3], m.nor[i * 3 + 1], m.nor[i * 3 + 2]]; const s = Math.abs(x) + Math.abs(y) + Math.abs(z); x /= s; y /= s; z /= s;
    if (z < 0) { const ox = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1), oy = (1 - Math.abs(x)) * (y >= 0 ? 1 : -1); x = ox; y = oy; }
    q[i * 6 + 4] = Math.round(x * 32767) & 65535; q[i * 6 + 5] = Math.round(y * 32767) & 65535;
  }
  const out = new Uint8Array(n * 12 + t * 2);
  for (let c = 0; c < 6; c++) { let p = 0; for (let i = 0; i < n; i++) { const v = q[i * 6 + c], d = (v - p) & 65535; p = v; out[c * n * 2 + i] = d & 255; out[c * n * 2 + n + i] = d >> 8; } }
  { let p = 0; for (let i = 0; i < t; i++) { const d = (m.idx[i] - p) << 16 >> 16, z = ((d << 1) ^ (d >> 15)) & 65535; p = m.idx[i]; out[n * 12 + i] = z & 255; out[n * 12 + t + i] = z >> 8; } }
  head.parts.push({ name, n, t, lo: lo.map((x) => +x.toFixed(5)), hi: hi.map((x) => +x.toFixed(5)) }); chunks.push(Buffer.from(out));
}
const json = Buffer.from(JSON.stringify(head)), len = Buffer.alloc(4); len.writeUInt32LE(json.length);
const file = deflateSync(Buffer.concat([len, json, ...chunks]), { level: 9 });
writeFileSync(new URL('product.bin', OUT), file);
log(`product.bin ${(file.length / 1024).toFixed(0)} KB, ${Object.values(parts).reduce((s, m) => s + m.idx.length / 3, 0)} triangles`);
