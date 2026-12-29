// assets/peak.js → 주봉/먼 봉우리 지오메트리와 지면 높이 함수
import { BufferGeometry, BufferAttribute } from 'three';
import { loadPack } from './pack.js';
import { clamp } from './util.js';

function polarIndex(rings, segs) {
  const idx = [];
  const at = (k, s) => 1 + k * segs + ((s % segs) + segs) % segs;
  for (let s = 0; s < segs; s++) idx.push(0, at(0, s + 1), at(0, s));
  for (let k = 0; k < rings - 1; k++) for (let s = 0; s < segs; s++) {
    if (k % 2 === 0) idx.push(at(k, s), at(k, s + 1), at(k + 1, s), at(k, s + 1), at(k + 1, s + 1), at(k + 1, s));
    else idx.push(at(k, s), at(k + 1, s + 1), at(k + 1, s), at(k, s), at(k, s + 1), at(k + 1, s + 1));
  }
  return new Uint32Array(idx);
}

function freeMesh(pack, p) {
  const raw = pack.vertices(p.v, p.n, 16);
  const dv = new DataView(raw.buffer), pos = new Float32Array(p.n * 3), nor = new Int8Array(p.n * 4), m = new Uint8Array(p.n * 4);
  for (let i = 0; i < p.n; i++) {
    for (let k = 0; k < 3; k++) { pos[i * 3 + k] = p.min[k] + (dv.getUint16(i * 16 + k * 2, true) / 65535) * (p.max[k] - p.min[k]); nor[i * 4 + k] = dv.getInt8(i * 16 + 12 + k); }
    for (let k = 0; k < 4; k++) m[i * 4 + k] = raw[i * 16 + 8 + k];
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('normal', new BufferAttribute(nor, 4, true));
  g.setAttribute('aMask', new BufferAttribute(m, 4, true));
  g.setIndex(new BufferAttribute(pack.indices(p.i, p.indices), 1));
  return g;
}

export async function loadTerrain() {
  const pack = await loadPack('peak'), info = pack.info;
  const geos = {};
  for (const [name, p] of Object.entries(info.parts)) {
    if (p.i) { geos[name] = freeMesh(pack, p); continue; }
    const raw = pack.vertices(p.v, p.n, 12);
    const dv = new DataView(raw.buffer), pos = new Float32Array(p.n * 3), m = new Uint8Array(p.n * 4);
    for (let i = 0; i < p.n; i++) {
      for (let k = 0; k < 3; k++) pos[i * 3 + k] = p.min[k] + (dv.getUint16(i * 12 + k * 2, true) / 65535) * (p.max[k] - p.min[k]);
      for (let k = 0; k < 4; k++) m[i * 4 + k] = raw[i * 12 + 8 + k];
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('aMask', new BufferAttribute(m, 4, true)); // AO, 눈, 완경사
    g.setIndex(new BufferAttribute(polarIndex(p.rings, p.segs), 1));
    g.computeVertexNormals();
    geos[name] = g;
  }
  const { n, half, v } = info.ground;
  const G = new Int16Array(pack.vertices(v, Math.floor((n * n) / 2), 4).buffer), step = (half * 2) / (n - 1);
  const ground = (x, z) => {
    const fx = clamp((x + half) / step, 0, n - 1.001), fz = clamp((z + half) / step, 0, n - 2.001), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, w = fz - j;
    const a = G[j * n + i], b = G[j * n + i + 1], c = G[(j + 1) * n + i], d = G[(j + 1) * n + i + 1];
    return ((a * (1 - u) + b * u) * (1 - w) + (c * (1 - u) + d * u) * w) / 256;
  };
  return { summit: geos.summit, skirt: geos.skirt, far: [geos.far0, geos.far1, geos.far2], ground };
}
