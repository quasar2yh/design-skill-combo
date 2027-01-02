// 그리는 양 줄이기: 면 줄이기(낮은 화질 단계에서만)와 덩어리 나누기(화면 밖은 통째로 건너뛰기)
import * as THREE from 'three';
import { MeshoptSimplifier as S } from 'three/examples/jsm/libs/meshopt_simplifier.module.js';
import { CFG } from '../quality.js';

export const lodReady = () => (CFG.lod < 1 ? S.ready : null);
/** 정점은 그대로 두고 삼각형 번호만 줄인다. 법선과 구운 빛이 급하게 바뀌는 곳은 남긴다 */
export function lighten(g, ratio = CFG.lod, err = 0.02) {
  if (ratio >= 1 || !g.index) return g; const nv = g.attributes.position.count, P = new Float32Array(g.attributes.position.array), N = g.attributes.normal, B = g.attributes.aBake, M = g.attributes.aMat; const w = [0.25, 0.25, 0.25]; if (B) w.push(0.6, 0.4); if (M) w.push(0.5); const k = w.length, a = new Float32Array(nv * k);
  for (let i = 0; i < nv; i++) { a[i * k] = N.getX(i); a[i * k + 1] = N.getY(i); a[i * k + 2] = N.getZ(i); if (B) { a[i * k + 3] = B.getW(i); a[i * k + 4] = B.getZ(i); } if (M) a[i * k + k - 1] = M.getX(i); }
  const idx = new Uint32Array(g.index.array); const [o] = S.simplifyWithAttributes(idx, P, 3, a, k, w, null, Math.floor((idx.length * ratio) / 3) * 3, err, []); g.setIndex(new THREE.BufferAttribute(o, 1)); return g;
}
/** 삼각형을 key(x,y,z) 무리별 메시로 나눈다. 정점 버퍼는 함께 쓴다 */
export function splitMesh(m, key) {
  const g = m.geometry, I = g.index.array, P = g.attributes.position.array, bins = new Map(); for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3; const k = key((P[a] + P[b] + P[c]) / 3, (P[a + 1] + P[b + 1] + P[c + 1]) / 3, (P[a + 2] + P[b + 2] + P[c + 2]) / 3); let l = bins.get(k); if (!l) bins.set(k, (l = [])); l.push(I[t], I[t + 1], I[t + 2]); }
  const box = new THREE.Box3(), v = new THREE.Vector3(), out = []; for (const [k, l] of bins) { const q = new THREE.BufferGeometry(); for (const n in g.attributes) q.setAttribute(n, g.attributes[n]); q.setIndex(new THREE.BufferAttribute(new Uint32Array(l), 1)); box.makeEmpty(); for (const i of l) box.expandByPoint(v.fromArray(P, i * 3)); q.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); const e = new THREE.Mesh(q, m.material); e.name = m.name + k; e.renderOrder = m.renderOrder; out.push(e); } return out;
}
