import * as THREE from 'three';
import { unzlibSync } from 'three/addons/libs/fflate.module.js';
import { CASE } from './shape.js';

// read product.bin (written by tools/build-mesh.mjs): differences, split into bytes, deflated
export function unpack(file) {
  const raw = unzlibSync(file), hl = new DataView(raw.buffer, raw.byteOffset).getUint32(0, true), out = {};
  let at = 4 + hl;
  for (const p of JSON.parse(new TextDecoder().decode(raw.subarray(4, at))).parts) {
    const { n, t, lo, hi } = p, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), ao = new Float32Array(n), q = new Uint16Array(n * 6), idx = new Uint16Array(t);
    for (let c = 0; c < 6; c++, at += n * 2) for (let i = 0, v = 0; i < n; i++) q[i * 6 + c] = v = (v + raw[at + i] + (raw[at + n + i] << 8)) & 65535;
    for (let i = 0, v = 0; i < t; i++) { const z = raw[at + i] | (raw[at + t + i] << 8); idx[i] = v = (v + ((z >> 1) ^ -(z & 1))) & 65535; }
    at += t * 2;
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 3; k++) pos[i * 3 + k] = lo[k] + (q[i * 6 + k] / 65535) * (hi[k] - lo[k]);
      ao[i] = q[i * 6 + 3] / 65535;
      let x = ((q[i * 6 + 4] << 16) >> 16) / 32767, y = ((q[i * 6 + 5] << 16) >> 16) / 32767;
      const z = 1 - Math.abs(x) - Math.abs(y), f = Math.max(-z, 0);
      x += x >= 0 ? -f : f; y += y >= 0 ? -f : f;
      const l = Math.hypot(x, y, z) || 1;
      nor[i * 3] = x / l; nor[i * 3 + 1] = y / l; nor[i * 3 + 2] = z / l;
    }
    const g = (out[p.name] = new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('ao', new THREE.BufferAttribute(ao, 1));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.boundingBox = new THREE.Box3(new THREE.Vector3(...lo), new THREE.Vector3(...hi));
  }
  return out;
}

const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o; };

// A bud. The left one is the mirrored right one; `hand` un-mirrors the engraved glyph.
export function makeBud(geo, mats, hand) {
  const root = new THREE.Group(), body = new THREE.Group();
  root.add(body); body.scale.x = hand;
  const own = {};
  for (const n of ['blade', 'stone', 'bezel', 'body', 'tip', 'grille', 'pins']) {
    const m = mats[n].clone();
    for (const k of Object.keys(mats[n].uniforms)) m.uniforms[k] = mats[n].uniforms[k]; // share, then override below
    m.uniforms.uHand = { value: hand }; m.uniforms.uSeat = { value: 0 };
    own[n] = mesh(geo[n], m); body.add(own[n]);
  }
  root.userData = {
    parts: own,
    setSeated(k) { for (const o of Object.values(own)) o.material.uniforms.uSeat.value = k; const v = k < 0.5; own.tip.visible = own.grille.visible = own.pins.visible = v; },
  };
  return root;
}

export function makeCase(geo, mats) {
  const root = new THREE.Group(), lid = new THREE.Group();
  const tray = mesh(geo.tray, mats.tray);
  root.add(mesh(geo.bowl, mats.bowl), tray);
  lid.add(mesh(geo.lid, mats.lid), mesh(geo.lidStone, mats.lidStone), mesh(geo.lidBezel, mats.lidBezel));
  const hinge = new THREE.Group();
  hinge.position.set(0, CASE.hingeY, CASE.hingeZ); lid.position.set(0, -CASE.hingeY, -CASE.hingeZ);
  hinge.add(lid); root.add(hinge);
  root.userData = { hinge, open(a) { hinge.rotation.x = -a; tray.visible = a > 0.002; } };
  return root;
}
