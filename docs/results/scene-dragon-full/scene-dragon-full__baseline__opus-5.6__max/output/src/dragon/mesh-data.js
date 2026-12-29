// 구운 메시(.bin = gzip) 해제 → BufferGeometry. 용은 반쪽만 저장돼 있어 거울 복제한다.
import * as THREE from 'three';
import { BONES, BONE } from './rig.js';

async function gunzip(u8) {
  if (u8[0] !== 0x1f || u8[1] !== 0x8b) return u8; // 서버가 이미 풀어 준 경우
  const ds = new DecompressionStream('gzip');
  return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(ds)).arrayBuffer());
}

const MIRROR_BONE = BONES.map((b) => {
  const c = b.name[0], r = b.name.slice(1);
  if (/^[lr][fhw]_/.test(b.name)) return BONE[(c === 'l' ? 'r' : 'l') + r];
  return BONE[b.name];
});

function decodeNormal(nrm, v, out, o) {
  let ox = nrm[v * 2] / 127, oy = nrm[v * 2 + 1] / 127; const oz = 1 - Math.abs(ox) - Math.abs(oy);
  if (oz < 0) { const a = (1 - Math.abs(oy)) * (ox >= 0 ? 1 : -1), b = (1 - Math.abs(ox)) * (oy >= 0 ? 1 : -1); ox = a; oy = b; }
  const l = Math.hypot(ox, oy, oz) || 1;
  out[o] = ox / l; out[o + 1] = oy / l; out[o + 2] = oz / l;
}

export async function decodeMeshes(bytes, { mirror = false } = {}) {
  const raw = await gunzip(bytes);
  const dv = new DataView(raw.buffer, raw.byteOffset, raw.byteLength), hl = dv.getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(raw.subarray(4, 4 + hl))), base = 4 + hl, out = {};
  for (const m of head) {
    const get = (k, T) => { const e = m.at[k]; return e ? new T(raw.slice(base + e[0], base + e[0] + e[1]).buffer) : null; };
    const pos = get('pos', Uint16Array), nrm = get('nrm', Int8Array), si = get('si', Uint8Array), sw = get('sw', Uint8Array), ex = get('ex', Uint8Array), ao = get('ao', Uint8Array), ib = get('idx', Uint8Array);
    const n = m.n, k = mirror ? 2 : 1, P = new Float32Array(n * k * 3), N = new Float32Array(n * k * 3);
    for (let v = 0; v < n; v++) {
      for (let c = 0; c < 3; c++) P[v * 3 + c] = m.min[c] + (pos[v * 3 + c] / 65535) * (m.max[c] - m.min[c]);
      decodeNormal(nrm, v, N, v * 3);
      if (mirror) for (const A of [P, N]) { A[(v + n) * 3] = -A[v * 3]; A[(v + n) * 3 + 1] = A[v * 3 + 1]; A[(v + n) * 3 + 2] = A[v * 3 + 2]; }
    }
    const T = m.tri * 3, I = new Uint32Array(T * k);
    let q = 0, prev = 0;
    for (let i = 0; i < T; i++) {
      let d = 0, s = 0, b; do { b = ib[q++]; d |= (b & 127) << s; s += 7; } while (b & 128);
      d = d & 1 ? -((d + 1) >>> 1) : d >>> 1; prev += d; I[i] = prev;
    }
    if (mirror) for (let i = 0; i < T; i += 3) { I[T + i] = I[i] + n; I[T + i + 1] = I[i + 2] + n; I[T + i + 2] = I[i + 1] + n; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    if (ao) g.setAttribute('aAO', new THREE.BufferAttribute(ao, 1, true));
    if (si) {
      const SI = new Uint8Array(n * k * 4), SW = new Uint8Array(n * k * 4), EX = new Uint8Array(n * k * 2);
      SI.set(si); SW.set(sw); EX.set(ex);
      if (mirror) { for (let i = 0; i < n * 4; i++) { SI[n * 4 + i] = MIRROR_BONE[si[i]]; SW[n * 4 + i] = sw[i]; } EX.set(ex, n * 2); }
      g.setAttribute('skinIndex', new THREE.BufferAttribute(SI, 4));
      g.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4, true));
      g.setAttribute('aExtra', new THREE.BufferAttribute(EX, 2, true));
    }
    g.setIndex(new THREE.BufferAttribute(I, 1));
    out[m.name] = g;
  }
  return out;
}

export const loadDragonGeometry = (bytes) => decodeMeshes(bytes, { mirror: true });

// 가까운 꼭짓점을 한 점으로 모아 삼각형 수를 줄인다. 꼭짓점 버퍼는 그대로 나눠 쓰고 번호표만 새로 만든다
export function coarser(g, cell) {
  const p = g.attributes.position.array, I = g.index.array, n = p.length / 3, first = new Map(), to = new Uint32Array(n), out = [];
  for (let v = 0; v < n; v++) { const k = (Math.round(p[v * 3] / cell) + 2048) * 16777216 + (Math.round(p[v * 3 + 1] / cell) + 2048) * 4096 + Math.round(p[v * 3 + 2] / cell) + 2048, f = first.get(k); if (f === undefined) { first.set(k, v); to[v] = v; } else to[v] = f; }
  for (let i = 0; i < I.length; i += 3) { const a = to[I[i]], b = to[I[i + 1]], c = to[I[i + 2]]; if (a !== b && b !== c && c !== a) out.push(a, b, c); }
  const r = new THREE.BufferGeometry(); for (const k in g.attributes) r.setAttribute(k, g.attributes[k]); r.setIndex(new THREE.BufferAttribute(new Uint32Array(out), 1)); return r;
}

// 각진 모서리에서 법선을 갈라 면은 평평하게, 완만한 굽이는 매끄럽게 잇는다. 줄인 메시의 긴 삼각형을 타고 빛이 옆면까지 번지지 않게 한다
// 둥글게 이어진 원래 법선은 aSoft에 남겨, 눈이 모서리에서 물러나는 정도를 정할 때 쓴다
export function creased(g, deg) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, AO = g.attributes.aAO.array, I = g.index.array, T = I.length / 3, lim = Math.cos((deg * Math.PI) / 180);
  const F = new Float32Array(T * 3), W = new Float32Array(T), head = new Int32Array(P.length / 3).fill(-1), next = new Int32Array(T * 3);
  for (let t = 0; t < T; t++) {
    const a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1e-9; F[t * 3] = x / l; F[t * 3 + 1] = y / l; F[t * 3 + 2] = z / l; W[t] = l;
    for (let k = 0; k < 3; k++) { const v = I[t * 3 + k]; next[t * 3 + k] = head[v]; head[v] = t * 3 + k; }
  }
  const pos = [], nrm = [], soft = [], ao = [], idx = new Uint32Array(T * 3), made = Array.from(head, () => []);
  for (let i = 0; i < T * 3; i++) {
    const t = (i / 3) | 0, v = I[i], fx = F[t * 3], fy = F[t * 3 + 1], fz = F[t * 3 + 2]; let x = 0, y = 0, z = 0;
    for (let j = head[v]; j >= 0; j = next[j]) { const u = ((j / 3) | 0) * 3; if (F[u] * fx + F[u + 1] * fy + F[u + 2] * fz >= lim) { const w = W[u / 3]; x += F[u] * w; y += F[u + 1] * w; z += F[u + 2] * w; } }
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    let q = made[v].find((o) => nrm[o * 3] * x + nrm[o * 3 + 1] * y + nrm[o * 3 + 2] * z > 0.999);
    if (q === undefined) { q = ao.length; made[v].push(q); pos.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); nrm.push(x, y, z); soft.push(N[v * 3] * 127, N[v * 3 + 1] * 127, N[v * 3 + 2] * 127, 0); ao.push(AO[v]); }
    idx[i] = q;
  }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); r.setAttribute('aSoft', new THREE.BufferAttribute(Int8Array.from(soft, Math.round), 4, true)); r.setAttribute('aAO', new THREE.BufferAttribute(new Uint8Array(ao), 1, true)); r.setIndex(new THREE.BufferAttribute(idx, 1)); return r;
}
