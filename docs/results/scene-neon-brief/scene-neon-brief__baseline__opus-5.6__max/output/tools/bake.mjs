// 조명 베이크: 간판/창/등의 빛을 골목 공간 격자에 미리 계산한다.
// 직접광(그림자 포함) + 2회 반사. 결과는 방향성 있는 조도(SH L1) 볼륨.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';

const here = fileURLToPath(import.meta.url);
const root = path.resolve(path.dirname(here), '..');

// JSON import 를 Node 에서 그대로 쓰기 위한 준비
const { buildScene } = await import('./scene-data.mjs');
const { VOL, encL } = await import('../src/core/volume.js');
const { nx, ny, nz, min, max } = VOL;
const CELLS = nx * ny * nz;
const d = [(max[0] - min[0]) / nx, (max[1] - min[1]) / ny, (max[2] - min[2]) / nz];
const CH = 13; // L0 rgb, L1 xyz*rgb, sky

const ALB = [0.34, 0.42, 0.2, 0.34, 0.36, 0.34, 0.4, 0.25, 0.4];

function makeWorld() {
  const { B, lights } = buildScene();
  const r = B.result();
  // 바닥판 추가
  const base = r.position.length / 3;
  const pos = new Float32Array(r.position.length + 12);
  pos.set(r.position);
  pos.set([-30, 0, 40, 30, 0, 40, 30, 0, -90, -30, 0, -90], r.position.length);
  const idx = new Uint32Array(r.index.length + 6);
  idx.set(r.index);
  idx.set([base, base + 1, base + 2, base, base + 2, base + 3], r.index.length);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  const bvh = new MeshBVH(g, { indirect: true });
  const albedo = (tri, out) => {
    const v = idx[tri * 3];
    if (v >= base) { out[0] = 0.16; out[1] = 0.17; out[2] = 0.18; return; }
    const a = ALB[r.props[v * 4]] ?? 0.3;
    for (let k = 0; k < 3; k++) out[k] = a * Math.pow(r.color[v * 4 + k] / 180, 2);
  };
  return { bvh, lights, albedo };
}

const cellPos = (i, out) => {
  const x = i % nx, y = Math.floor(i / nx) % ny, z = Math.floor(i / (nx * ny));
  return out.set(min[0] + (x + 0.5) * d[0], min[1] + (y + 0.5) * d[1], min[2] + (z + 0.5) * d[2]);
};

function sampleVol(V, p, n, out) {
  // 삼선형 보간 + SH 복원 (법선 n 쪽 조도)
  const fx = Math.min(nx - 1.001, Math.max(0, (p.x - min[0]) / d[0] - 0.5));
  const fy = Math.min(ny - 1.001, Math.max(0, (p.y - min[1]) / d[1] - 0.5));
  const fz = Math.min(nz - 1.001, Math.max(0, (p.z - min[2]) / d[2] - 0.5));
  const x = Math.floor(fx), y = Math.floor(fy), z = Math.floor(fz);
  const a = fx - x, b = fy - y, c = fz - z;
  const acc = sampleVol.acc; acc.fill(0);
  let wt = 0;
  for (let q = 0; q < 8; q++) {
    const i = q & 1, j = (q >> 1) & 1, k = q >> 2;
    const w = (i ? a : 1 - a) * (j ? b : 1 - b) * (k ? c : 1 - c);
    const o = ((z + k) * ny + (y + j)) * nx + (x + i);
    if (sampleVol.valid && !sampleVol.valid[o]) continue;
    wt += w;
    for (let h = 0; h < 12; h++) acc[h] += V[o * CH + h] * w;
  }
  const s = wt > 0.01 ? 1 / wt : 0;
  for (let k = 0; k < 3; k++) {
    const l0 = acc[k];
    const dt = acc[3 + k] * n.x + acc[6 + k] * n.y + acc[9 + k] * n.z;
    out[k] = Math.max(0, 0.25 * l0 + 0.5 * dt) * s;
  }
}
sampleVol.acc = new Float64Array(12);

if (!isMainThread) {
  const { shDirect, shOut, shValid, job } = workerData;
  const world = makeWorld();
  const direct = new Float32Array(shDirect), out = new Float32Array(shOut), valid = new Uint8Array(shValid);
  const ray = new THREE.Ray();
  const p = new THREE.Vector3(), q = new THREE.Vector3(), n = new THREE.Vector3();
  const dirs = [];
  const ND = 64;
  for (let i = 0; i < ND; i++) {
    const y = 1 - (2 * (i + 0.5)) / ND, r = Math.sqrt(1 - y * y), a = i * 2.399963;
    dirs.push([r * Math.cos(a), y, r * Math.sin(a)]);
  }
  parentPort.on('message', (msg) => {
    if (msg.type === 'direct') {
      for (let c = msg.a; c < msg.b; c++) {
        cellPos(c, p);
        // 유효성: 여러 방향으로 쏴서 뒷면을 많이 보면 물체 속
        let back = 0, sky = 0;
        for (let i = 0; i < ND; i++) {
          const v = dirs[i];
          ray.origin.copy(p); ray.direction.set(v[0], v[1], v[2]);
          const h = world.bvh.raycastFirst(ray, THREE.DoubleSide);
          if (!h) { if (v[1] > 0) sky++; continue; }
          if (h.face.normal.dot(ray.direction) > 0) back++;
        }
        valid[c] = back < ND * 0.22 ? 1 : 0;
        const o = c * CH;
        direct[o + 12] = sky / (ND / 2);
        if (!valid[c]) continue;
        for (const L of world.lights) {
          q.set(L.p[0] - p.x, L.p[1] - p.y, L.p[2] - p.z);
          const dist2 = q.lengthSq(), dist = Math.sqrt(dist2);
          let e = 1;
          if (L.n) {
            const l = Math.hypot(...L.n);
            const cs = -(q.x * L.n[0] + q.y * L.n[1] + q.z * L.n[2]) / (dist * l);
            if (cs <= 0) continue;
            e = 0.25 + 0.75 * cs;
            e *= Math.min(1, cs * 6);
          }
          e /= dist2 + L.r * L.r;
          const lum = (L.c[0] + L.c[1] + L.c[2]) * e;
          if (lum < 0.0012) continue;
          ray.origin.copy(p); ray.direction.copy(q).divideScalar(dist);
          const h = world.bvh.raycastFirst(ray, THREE.DoubleSide, 0, Math.max(0.01, dist - 0.14));
          if (h) continue;
          for (let k = 0; k < 3; k++) {
            const E = L.c[k] * e;
            direct[o + k] += E;
            direct[o + 3 + k] += E * ray.direction.x;
            direct[o + 6 + k] += E * ray.direction.y;
            direct[o + 9 + k] += E * ray.direction.z;
          }
        }
      }
    } else if (msg.type === 'bounce') {
      const src = new Float32Array(msg.src), dst = new Float32Array(msg.dst);
      const irr = [0, 0, 0], alb = [0, 0, 0];
      sampleVol.valid = valid;
      for (let c = msg.a; c < msg.b; c++) {
        const o = c * CH;
        for (let k = 0; k < 12; k++) dst[o + k] = 0;
        if (!valid[c]) continue;
        cellPos(c, p);
        const rot = ((c * 0.61803) % 1) * Math.PI * 2, cr = Math.cos(rot), sr = Math.sin(rot);
        const dw = (4 * Math.PI) / ND;
        for (let i = 0; i < ND; i++) {
          const v = dirs[i];
          const dx = v[0] * cr - v[2] * sr, dz = v[0] * sr + v[2] * cr;
          ray.origin.copy(p); ray.direction.set(dx, v[1], dz);
          const h = world.bvh.raycastFirst(ray, THREE.DoubleSide);
          if (!h) continue;
          n.copy(h.face.normal);
          if (n.dot(ray.direction) > 0) n.negate();
          q.copy(h.point).addScaledVector(n, 0.22);
          sampleVol(src, q, n, irr);
          world.albedo(h.faceIndex, alb);
          for (let k = 0; k < 3; k++) {
            const E = ((irr[k] * alb[k]) / Math.PI) * dw;
            dst[o + k] += E;
            dst[o + 3 + k] += E * dx;
            dst[o + 6 + k] += E * v[1];
            dst[o + 9 + k] += E * dz;
          }
        }
      }
    }
    parentPort.postMessage('done');
  });
  parentPort.postMessage('ready');
} else {
  const t0 = Date.now();
  const nW = Math.max(2, Math.min(18, os.cpus().length - 2));
  const sh = () => new SharedArrayBuffer(CELLS * CH * 4);
  const A = sh(), B1 = sh(), B2 = sh();
  const shValid = new SharedArrayBuffer(CELLS);
  const workers = Array.from({ length: nW }, () => new Worker(here, { workerData: { shDirect: A, shOut: B1, shValid } }));
  await Promise.all(workers.map((w) => new Promise((r) => w.once('message', r))));
  const run = (mk) => {
    const step = nx * ny; // z 한 장 단위
    let next = 0;
    return Promise.all(workers.map((w) => new Promise((res) => {
      const go = () => {
        if (next >= CELLS) { w.removeListener('message', go); res(); return; }
        const a = next; next += step;
        w.postMessage(mk(a, Math.min(CELLS, a + step)));
      };
      w.on('message', go); go();
    })));
  };
  await run((a, b) => ({ type: 'direct', a, b }));
  console.log(`직접광 ${(Date.now() - t0) / 1000}s`);
  await run((a, b) => ({ type: 'bounce', a, b, src: A, dst: B1 }));
  await run((a, b) => ({ type: 'bounce', a, b, src: B1, dst: B2 }));
  console.log(`반사광 ${(Date.now() - t0) / 1000}s`);
  workers.forEach((w) => w.terminate());

  const D = new Float32Array(A), E1 = new Float32Array(B1), E2 = new Float32Array(B2), valid = new Uint8Array(shValid);
  const V = new Float32Array(CELLS * CH);
  for (let i = 0; i < V.length; i++) V[i] = i % CH === 12 ? D[i] : D[i] + E1[i] + E2[i] * 1.35;
  // 물체 속 칸은 이웃 값으로 채운다
  const ok = Uint8Array.from(valid);
  for (let it = 0; it < 4; it++) {
    const prev = Uint8Array.from(ok);
    for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
      const c = (z * ny + y) * nx + x;
      if (prev[c]) continue;
      let w = 0; const acc = new Float64Array(CH);
      for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const X = x + dx, Y = y + dy, Z = z + dz;
        if (X < 0 || Y < 0 || Z < 0 || X >= nx || Y >= ny || Z >= nz) continue;
        const o = (Z * ny + Y) * nx + X;
        if (!prev[o]) continue;
        const k = 1 / (Math.abs(dx) + Math.abs(dy) + Math.abs(dz));
        w += k;
        for (let h = 0; h < CH; h++) acc[h] += V[o * CH + h] * k;
      }
      if (w > 0) { for (let h = 0; h < CH; h++) V[c * CH + h] = acc[h] / w; ok[c] = 1; }
    }
  }
  // 약한 평활 (격자 얼룩 제거)
  const G = new Float32Array(V.length);
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const c = (z * ny + y) * nx + x;
    let w = 0; const acc = new Float64Array(CH);
    for (const [dx, dy, dz, k] of [[0, 0, 0, 4], [1, 0, 0, 1], [-1, 0, 0, 1], [0, 1, 0, 1], [0, -1, 0, 1], [0, 0, 1, 1], [0, 0, -1, 1]]) {
      const X = x + dx, Y = y + dy, Z = z + dz;
      if (X < 0 || Y < 0 || Z < 0 || X >= nx || Y >= ny || Z >= nz) continue;
      const o = (Z * ny + Y) * nx + X;
      w += k;
      for (let h = 0; h < CH; h++) acc[h] += V[o * CH + h] * k;
    }
    for (let h = 0; h < CH; h++) G[c * CH + h] = acc[h] / w;
  }
  // 부호화: 평면별로 나눠 압축이 잘 되게
  const out = new Uint8Array(CELLS * CH);
  let mx = 0, avg = 0;
  for (let c = 0; c < CELLS; c++) {
    for (let k = 0; k < 3; k++) {
      const l0 = Math.max(1e-6, G[c * CH + k]);
      mx = Math.max(mx, l0); avg += l0;
      out[k * CELLS + c] = encL(l0);
      for (let a = 0; a < 3; a++) out[(3 + a * 3 + k) * CELLS + c] = Math.max(0, Math.min(255, Math.round((G[c * CH + 3 + a * 3 + k] / l0) * 127 + 128)));
    }
    out[12 * CELLS + c] = Math.round(Math.min(1, G[c * CH + 12]) * 255);
  }
  // x 방향 차분
  const delta = new Uint8Array(out.length);
  for (let i = 0; i < out.length; i++) delta[i] = (out[i] - (i % nx ? out[i - 1] : i >= nx ? out[i - nx] : 0)) & 255;
  const gz = zlib.gzipSync(delta, { level: 9 });
  fs.writeFileSync(path.join(root, 'src/data/light.bin'), gz);
  console.log(`볼륨 ${nx}x${ny}x${nz}, 최대 ${mx.toFixed(1)}, 평균 ${(avg / CELLS / 3).toFixed(3)}, ${(gz.length / 1024).toFixed(0)} KB, 총 ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}
