// 밀림 바닥: 길 쪽은 낮고 양옆으로 둔덕이 올라간다
import * as THREE from 'three';
import { fbm, noise3, sstep, mix } from '../lib/rng.js';
export function groundH(x, z) {
  const ax = Math.abs(x); const side = sstep(1.7, 4.6, ax); let h = -0.16 + side * (0.30 + 0.34 * fbm(x * 0.32 + 7, 0, z * 0.32, 3)) + sstep(5, 12, ax) * 0.9;
  h += 0.10 * fbm(x * 1.3, 3.1, z * 1.3, 3) * (0.35 + 0.65 * side) + 0.028 * noise3(x * 5.1, 1.7, z * 5.1);
  return h;
}
export function groundGeometry() {
  const NX = 110, NZ = 90, X = 17, Z0 = -2.2, Z1 = 19; const p = new Float32Array((NX + 1) * (NZ + 1) * 3), idx = [];
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const u = (i / NX) * 2 - 1; const x = X * Math.sign(u) * Math.pow(Math.abs(u), 1.5), z = mix(Z0, Z1, j / NZ); const k = (j * (NX + 1) + i) * 3; p[k] = x; p[k + 1] = groundH(x, z); p[k + 2] = z; }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
