// 압축 메시/베이크 데이터 로더
import * as THREE from 'three';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
export async function fetchBin(url, onP) {
  const fail = (m) => Object.assign(new Error(`${url} ${m}`), { name: 'FileError' }); let r; try { r = await fetch(url); } catch (e) { throw fail(e.message); } if (!r.ok) throw fail(r.status);
  let b = new Uint8Array(await r.arrayBuffer()); if (b[0] === 0x1f && b[1] === 0x8b) b = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); onP?.(); return b;
}
/** 삼각형으로 이어진, 번호가 더 작은 이웃 목록(베이크 값 예측용) */
export function lowerNeighbours(idx, nv) {
  const start = new Uint32Array(nv + 1); for (let t = 0; t < idx.length; t += 3) { const a = idx[t], b = idx[t + 1], c = idx[t + 2]; start[a < b ? b : a]++; start[b < c ? c : b]++; start[a < c ? c : a]++; }
  let s = 0; for (let v = 0; v <= nv; v++) { const k = start[v]; start[v] = s; s += k; } const at = start.slice(), list = new Uint32Array(s); const put = (u, v) => { if (u < v) list[at[v]++] = u; else list[at[u]++] = v; };
  for (let t = 0; t < idx.length; t += 3) { const a = idx[t], b = idx[t + 1], c = idx[t + 2]; put(a, b); put(b, c); put(a, c); } return { start, list };
}
/** 잔차 평면(pl, 전체 N정점 중 off부터) → 정점당 RGBA8 */
export function decodeBake(pl, off, idx, nv) {
  const N = pl.length / 4, q = new Uint8Array(nv * 4), { start, list } = lowerNeighbours(idx, nv);
  for (let v = 0; v < nv; v++) { const a = start[v], b = start[v + 1]; let s0 = 0, s1 = 0, s2 = 0, s3 = 0; for (let k = a; k < b; k++) { const u = list[k] * 4; s0 += q[u]; s1 += q[u + 1]; s2 += q[u + 2]; s3 += q[u + 3]; } const n = b - a, o = v * 4, i = off + v;
    if (n) { s0 = Math.round(s0 / n); s1 = Math.round(s1 / n); s2 = Math.round(s2 / n); s3 = Math.round(s3 / n); } else if (v) { s0 = q[o - 4]; s1 = q[o - 3]; s2 = q[o - 2]; s3 = q[o - 1]; }
    q[o] = (pl[i] + s0) & 255; q[o + 1] = (pl[N + i] + s1) & 255; q[o + 2] = (pl[2 * N + i] + s2) & 255; q[o + 3] = (pl[3 * N + i] + s3) & 255; }
  for (let i = 0; i < q.length; i++) q[i] = Math.round(q[i] * 255 / 127); return q;
}
export async function decodeSculpts(u8) {
  await MeshoptDecoder.ready; const dv = new DataView(u8.buffer, u8.byteOffset); const hl = dv.getUint32(0, true); const head = JSON.parse(new TextDecoder().decode(u8.subarray(4, 4 + hl))); const base = 4 + hl; const out = {};
  for (const [n, m] of Object.entries(head)) {
    const v = new Uint8Array(m.nv * 12); MeshoptDecoder.decodeVertexBuffer(v, m.nv, 12, u8.subarray(base + m.v[0], base + m.v[0] + m.v[1]));
    const ib = new Uint8Array(m.ni * 4); MeshoptDecoder.decodeIndexBuffer(ib, m.ni, 4, u8.subarray(base + m.i[0], base + m.i[0] + m.i[1]));
    const u = new Uint16Array(v.buffer), s = new Int8Array(v.buffer); const pos = new Float32Array(m.nv * 3), nrm = new Int8Array(m.nv * 4), mat = new Uint8Array(m.nv);
    for (let i = 0; i < m.nv; i++) {
      pos[i * 3] = u[i * 6] * m.sc + m.mn[0]; pos[i * 3 + 1] = u[i * 6 + 1] * m.sc + m.mn[1]; pos[i * 3 + 2] = u[i * 6 + 2] * m.sc + m.mn[2];
      let x = s[i * 12 + 6] / 127, y = s[i * 12 + 7] / 127; const z = 1 - Math.abs(x) - Math.abs(y); const t = Math.max(-z, 0); x += x >= 0 ? -t : t; y += y >= 0 ? -t : t; const l = Math.hypot(x, y, z) || 1;
      nrm[i * 4] = Math.round((x / l) * 127); nrm[i * 4 + 1] = Math.round((y / l) * 127); nrm[i * 4 + 2] = Math.round((z / l) * 127); mat[i] = v[i * 12 + 8];
    }
    out[n] = { nv: m.nv, pos, nrm, mat, idx: new Uint32Array(ib.buffer) };
  }
  return out;
}
export function sculptGeometry(s) { // 인스턴스마다 베이크가 달라 지오메트리 껍데기는 따로, 버퍼는 공유
  const g = new THREE.BufferGeometry(); s.a ||= { p: new THREE.BufferAttribute(s.pos, 3), n: new THREE.BufferAttribute(s.nrm, 4, true), m: new THREE.BufferAttribute(Float32Array.from(s.mat, (v) => v / 40), 1), i: new THREE.BufferAttribute(s.idx, 1) };
  g.setAttribute('position', s.a.p); g.setAttribute('normal', s.a.n); g.setAttribute('aMat', s.a.m); g.setIndex(s.a.i); return g;
}
