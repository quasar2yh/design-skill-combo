// 보물 더미의 바탕 지형: 제단 앞과 양옆으로 쏟아져 물가까지 흘러내린 금더미
import * as THREE from 'three';
import { L } from '../layout.js';
import { fbm, clamp, sstep } from '../lib/rng.js';
const I = L.isl;
export function stepY(r) { return r < I.R - 1.08 ? I.top : r < I.R - 0.55 ? -1.10 : r < I.R ? -1.34 : -2.3; }
export function heapH(x, z) { // 섬 좌표의 금더미 높이(월드 y)
  const dx = x - I.x, dz = z - I.z; const g = (cx, cz, h, r, e = 1) => { const a = (dx - cx) / (r * e), b = (dz - cz) / r; return h * Math.exp(-(a * a + b * b) * 1.1); };
  let h = I.top - 0.22 + g(-1.30, 0.55, 0.78, 0.92) + g(1.34, 0.42, 0.70, 0.95) + g(-0.55, 1.35, 0.44, 0.85, 1.3) + g(0.75, 1.40, 0.40, 0.90, 1.2) + g(-1.9, -0.5, 0.6, 0.9) + g(1.95, -0.6, 0.62, 0.95) + g(0, -1.3, 0.5, 1.1, 1.6);
  h += 0.10 * fbm(x * 1.9, 2.2, z * 1.9, 3); const r = Math.hypot(dx, dz);
  h -= sstep(1.95, 3.6, r) * 1.15 + sstep(3.0, 4.3, r) * 0.9; return h;
}
export function heapGeometry() {
  const N = 96, M = 42, R = 4.3; const p = [], idx = [];
  for (let j = 0; j <= M; j++) for (let i = 0; i < N; i++) { const r = (j / M) * R, a = (i / N) * Math.PI * 2; const x = I.x + Math.cos(a) * r, z = I.z + Math.sin(a) * r; p.push(x, heapH(x, z), z); }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N, c = a + N, d = b + N; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
