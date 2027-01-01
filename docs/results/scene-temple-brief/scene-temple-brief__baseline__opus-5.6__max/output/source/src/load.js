// 구워 둔 조각(sculpt.bin)을 풀어 BufferGeometry 로 만든다.
import { BufferAttribute, BufferGeometry, Box3, Sphere, Vector3 } from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

export async function unpackSculpt(buffer) {
  await MeshoptDecoder.ready;
  const dv = new DataView(buffer),
    jl = dv.getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, jl)));
  const base = 4 + jl,
    out = {};
  for (const m of head) {
    const vb = new Uint8Array(m.n * 16),
      ib = new Uint8Array(m.i * 4);
    MeshoptDecoder.decodeVertexBuffer(vb, m.n, 16, new Uint8Array(buffer, base + m.vo, m.vl));
    MeshoptDecoder.decodeIndexBuffer(ib, m.i, 4, new Uint8Array(buffer, base + m.io, m.il));
    const u16 = new Uint16Array(vb.buffer),
      i16 = new Int16Array(vb.buffer);
    const pos = new Float32Array(m.n * 3),
      nor = new Float32Array(m.n * 3),
      aux = new Uint8Array(m.n * 4),
      mat = new Uint8Array(m.n * 4);
    for (let i = 0; i < m.n; i++) {
      for (let c = 0; c < 3; c++) pos[i * 3 + c] = m.lo[c] + (u16[i * 8 + c] / 65535) * m.size[c];
      aux[i * 4] = vb[i * 16 + 6];
      aux[i * 4 + 1] = vb[i * 16 + 7];
      let u = i16[i * 8 + 4] / 32752,
        v = i16[i * 8 + 5] / 32752;
      const z = 1 - Math.abs(u) - Math.abs(v);
      if (z < 0) {
        const a = (1 - Math.abs(v)) * (u >= 0 ? 1 : -1);
        v = (1 - Math.abs(u)) * (v >= 0 ? 1 : -1);
        u = a;
      }
      const l = Math.hypot(u, v, z) || 1;
      nor[i * 3] = u / l;
      nor[i * 3 + 1] = v / l;
      nor[i * 3 + 2] = z / l;
      for (let c = 0; c < 4; c++) mat[i * 4 + c] = vb[i * 16 + 12 + c];
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('normal', new BufferAttribute(nor, 3));
    g.setAttribute('aAux', new BufferAttribute(aux, 4, true)); // x: 차폐, y: 곡률
    g.setAttribute('aMat', new BufferAttribute(mat, 4, true)); // 옥·흑요석·조개·산호
    g.setIndex(new BufferAttribute(new Uint32Array(ib.buffer), 1));
    g.boundingBox = new Box3(new Vector3(...m.lo), new Vector3(m.lo[0] + m.size[0], m.lo[1] + m.size[1], m.lo[2] + m.size[2]));
    g.boundingSphere = g.boundingBox.getBoundingSphere(new Sphere());
    out[m.name] = g;
  }
  return out;
}
