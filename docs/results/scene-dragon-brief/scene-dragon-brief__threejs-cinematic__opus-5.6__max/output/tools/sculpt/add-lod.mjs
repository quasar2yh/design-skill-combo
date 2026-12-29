// Adds a middle level of detail to both baked files (used by the software-rendering tier). Run after bake.mjs and bake-rock.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../assets');
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);

function open(file) {
  const b = fs.readFileSync(path.join(OUT, file)), n = b.readUInt32LE(0), head = JSON.parse(b.subarray(4, 4 + n)), base = 4 + n, part = ([o, l]) => new Uint8Array(b.buffer, b.byteOffset + base + o, l).slice();
  const raw = new Uint8Array(head.nv * head.stride); MeshoptDecoder.decodeGltfBuffer(raw, head.nv, head.stride, part(head.vertex), 'ATTRIBUTES');
  const i16 = new Int16Array(raw.buffer), w = head.stride / 2, pos = new Float32Array(head.nv * 3), nor = new Float32Array(head.nv * 3);
  for (let i = 0; i < head.nv; i++) {
    for (let k = 0; k < 3; k++) pos[i * 3 + k] = i16[i * w + k] * head.q;
    let x = i16[i * w + 4] / 32767, y = i16[i * w + 5] / 32767; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const t = (1 - Math.abs(y)) * Math.sign(x || 1); y = (1 - Math.abs(x)) * Math.sign(y || 1); x = t; } const l = Math.hypot(x, y, z); nor.set([x / l, y / l, z / l], i * 3);
  }
  const index = (d) => { const t = new Uint32Array(d.n); MeshoptDecoder.decodeGltfBuffer(new Uint8Array(t.buffer), d.n, 4, part(d.at), 'TRIANGLES'); return t; };
  return { b, head, base, pos, nor, index, body: b.subarray(base) };
}
function save(file, f, extra, put) {
  let at = f.body.length; const add = []; const push = (t) => { const e = Buffer.from(MeshoptEncoder.encodeGltfBuffer(new Uint8Array(t.buffer), t.length, 4, 'TRIANGLES')), r = { n: t.length, at: [at, e.length] }; at += e.length; add.push(e); return r; };
  put(f.head, extra.map(push)); const js = Buffer.from(JSON.stringify(f.head)), pad = Buffer.alloc((4 - ((js.length + 4) % 4)) % 4, 32), len = Buffer.alloc(4); len.writeUInt32LE(js.length + pad.length);
  const out = Buffer.concat([len, js, pad, f.body, ...add]); fs.writeFileSync(path.join(OUT, file), out); console.log(file, extra.map((t) => t.length / 3), 'triangles,', (out.length / 1024).toFixed(0), 'KB');
}
const less = (f, t, share, nw, err) => { const [r] = MeshoptSimplifier.simplifyWithAttributes(t, f.pos, 3, f.nor, 3, [nw, nw, nw], null, Math.floor(t.length * share / 3) * 3, err, ['ErrorAbsolute']); return Uint32Array.from(r); };

{ const f = open('summit.bin'); if (f.head.index.length < 3) save('summit.bin', f, [less(f, f.index(f.head.index[0]), 0.40, 0.2, 1.0)], (h, [m]) => h.index.push(m)); else console.log('summit.bin already has a middle level'); }
{ const f = open('dragon.bin'); if (f.head.index.length < 3) save('dragon.bin', f, [less(f, f.index(f.head.index[0][0]), 0.55, 0.05, 0.03)], (h, [m]) => h.index.push([m])); else console.log('dragon.bin already has a middle level'); }
