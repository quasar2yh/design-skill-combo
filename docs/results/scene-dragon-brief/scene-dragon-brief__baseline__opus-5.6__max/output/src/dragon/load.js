// assets/dragon.js 를 풀어 하나의 스키닝 지오메트리로 만든다 (왼쪽 반 + 거울상 + 중앙 부품).
import { BufferGeometry, BufferAttribute } from 'three';
import { loadPack } from '../pack.js';
import { MIRROR } from './skeleton.js';

export async function loadDragonGeometry() {
  const pack = await loadPack('dragon'), info = pack.info, parts = {};
  for (const [name, p] of Object.entries(info.parts)) parts[name] = { ...p, v: pack.vertices(p.chunks[0], p.verts, 24), t: pack.vertices(p.chunks[1], p.verts, 4), ix: pack.indices(p.chunks[2], p.indices) };
  const { half, center } = parts;
  const n = half.verts * 2 + center.verts;
  const pos = new Float32Array(n * 3), nor = new Int8Array(n * 4);
  const idx = new Uint8Array(n * 4), wt = new Uint8Array(n * 4), m0 = new Uint8Array(n * 4), m1 = new Uint8Array(n * 4);
  const index = new Uint32Array(half.indices * 2 + center.indices);
  const put = (p, at, mirror) => {
    const dv = new DataView(p.v.buffer);
    const s = [0, 1, 2].map((k) => (p.max[k] - p.min[k]) / 65535);
    for (let i = 0; i < p.verts; i++) {
      const o = i * 24, q = at + i, f = mirror ? -1 : 1;
      pos[q * 3] = f * (p.min[0] + dv.getUint16(o, true) * s[0]);
      pos[q * 3 + 1] = p.min[1] + dv.getUint16(o + 2, true) * s[1];
      pos[q * 3 + 2] = p.min[2] + dv.getUint16(o + 4, true) * s[2];
      nor[q * 4] = f * dv.getInt8(o + 8); nor[q * 4 + 1] = dv.getInt8(o + 9); nor[q * 4 + 2] = dv.getInt8(o + 10);
      for (let k = 0; k < 4; k++) {
        const b = p.v[o + 12 + k];
        idx[q * 4 + k] = mirror ? MIRROR[b] : b;
        wt[q * 4 + k] = p.v[o + 16 + k];
        m0[q * 4 + k] = p.v[o + 20 + k];
      }
      m1[q * 4] = p.v[o + 6]; m1[q * 4 + 1] = p.v[o + 7]; m1[q * 4 + 2] = p.v[o + 11]; m1[q * 4 + 3] = p.t[i * 4];
    }
  };
  put(half, 0, false); put(half, half.verts, true); put(center, half.verts * 2, false);
  index.set(half.ix, 0);
  for (let i = 0; i < half.indices; i += 3) {
    index[half.indices + i] = half.ix[i] + half.verts;
    index[half.indices + i + 1] = half.ix[i + 2] + half.verts;
    index[half.indices + i + 2] = half.ix[i + 1] + half.verts;
  }
  for (let i = 0; i < center.indices; i++) index[half.indices * 2 + i] = center.ix[i] + half.verts * 2;
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('normal', new BufferAttribute(nor, 4, true));
  g.setAttribute('skinIndex', new BufferAttribute(idx, 4));
  g.setAttribute('skinWeight', new BufferAttribute(wt, 4, true));
  g.setAttribute('aMask0', new BufferAttribute(m0, 4, true)); // 뿔, 배비늘, AO, 머리
  g.setAttribute('aMask1', new BufferAttribute(m1, 4, true)); // 입속살, 다리, 날개, 뿔 끝
  g.setIndex(new BufferAttribute(index, 1));
  return { geometry: g, info };
}
