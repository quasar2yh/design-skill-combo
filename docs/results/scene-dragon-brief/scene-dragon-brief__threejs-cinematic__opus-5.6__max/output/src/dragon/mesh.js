// Loads the baked sculpt (assets/dragon.bin) and turns it into geometry ready for texture-based skinning.
import * as THREE from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

export async function loadDragon(url) {
  await MeshoptDecoder.ready;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const buf = await res.arrayBuffer(), n = new DataView(buf).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), base = 4 + n;
  const part = ([o, l]) => new Uint8Array(buf, base + o, l);
  const nv = head.nv, raw = new Uint8Array(nv * head.stride);
  MeshoptDecoder.decodeGltfBuffer(raw, nv, head.stride, part(head.vertex), 'ATTRIBUTES');
  const i16 = new Int16Array(raw.buffer);
  const pos = new Float32Array(nv * 3), oct = new Int16Array(nv * 2), data = new Uint8Array(nv * 4), si = new Uint8Array(nv * 4), sw = new Uint8Array(nv * 4);
  for (let i = 0; i < nv; i++) {
    const o = i * 12, b = i * 24;
    pos[i * 3] = i16[o] * head.q; pos[i * 3 + 1] = i16[o + 1] * head.q; pos[i * 3 + 2] = i16[o + 2] * head.q;
    oct[i * 2] = i16[o + 4]; oct[i * 2 + 1] = i16[o + 5];
    for (let k = 0; k < 4; k++) { data[i * 4 + k] = raw[b + 12 + k]; si[i * 4 + k] = raw[b + 16 + k]; sw[i * 4 + k] = raw[b + 20 + k]; }
  }
  const attrs = {
    position: new THREE.BufferAttribute(pos, 3), aOct: new THREE.BufferAttribute(oct, 2, true),
    aData: new THREE.BufferAttribute(data, 4, true), aSI: new THREE.BufferAttribute(si, 4), aSW: new THREE.BufferAttribute(sw, 4, true),
  };
  const make = (d) => {
    const idx = new Uint32Array(d.n);
    MeshoptDecoder.decodeGltfBuffer(new Uint8Array(idx.buffer), d.n, 4, part(d.at), 'TRIANGLES');
    const g = new THREE.BufferGeometry(); for (const k in attrs) g.setAttribute(k, attrs[k]);
    g.setIndex(new THREE.BufferAttribute(idx, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); return g;
  };
  return { lod: head.index.map((l) => l.map(make)), eye: head.eye, nv }; // lod[0|1][head, body, growths]
}
