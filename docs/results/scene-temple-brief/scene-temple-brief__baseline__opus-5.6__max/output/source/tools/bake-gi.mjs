// 간접광 굽기: 회랑·보물실 안 격자점마다 경로 추적으로 광원 묶음별 1차 구면조화를 구한다 → ../assets/gi.bin
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Matrix4,
  PlaneGeometry,
  Quaternion,
  Ray,
  SphereGeometry,
  Vector3,
} from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { buildCorridor, buildSlab } from '../src/build-corridor.js';
import { ALTAR, buildChamber, buildHeap } from '../src/build-chamber.js';
import { BEAM_TILT, L } from '../src/layout.js';
import { rng } from '../src/math.js';

const FY = L.floorY,
  C = L.ch,
  I0 = L.isl,
  FAR = L.torchFar;
const VOL = [
  {
    name: 'cor',
    n: [13, 15, 57],
    min: [-2.4, -2.1, -26.6],
    size: [4.8, 5.6, 28.0],
    groups: ['pair0', 'pair1', 'pair2', 'pair3', 'day'],
    rays: 640,
  },
  { name: 'ch', n: [18, 13, 18], min: [-9.5, -2.05, -46.0], size: [19, 12.2, 19.3], groups: ['beamStone', 'beamGold', 'door'], rays: 1400 },
];

function world() {
  const P = [],
    I = [],
    M = [];
  const mat = (g, m, id) => {
    const p = g.attributes.position,
      ix = g.index,
      b = P.length / 3,
      v = new Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      if (m) v.applyMatrix4(m);
      P.push(v.x, v.y, v.z);
    }
    const n = ix ? ix.count : p.count;
    for (let i = 0; i < n; i += 3) {
      I.push(b + (ix ? ix.getX(i) : i), b + (ix ? ix.getX(i + 1) : i + 1), b + (ix ? ix.getX(i + 2) : i + 2));
      M.push(id);
    }
  };
  const co = buildCorridor(),
    ch = buildChamber(),
    q = new Quaternion(),
    up = new Vector3(0, 1, 0),
    T = (x, y, z, sx = 1, sy = 1, sz = 1, a = 0) =>
      new Matrix4().compose(new Vector3(x, y, z), q.setFromAxisAngle(up, a), new Vector3(sx, sy, sz));
  mat(co.wall, null, 0);
  mat(co.floor, null, 1);
  mat(ch.wall, null, 0);
  mat(ch.floor, null, 0);
  mat(ch.altar, null, 1);
  mat(buildHeap(), null, 2);
  mat(buildSlab(), T(0, FY + 2.6, L.slabZ - L.slabT / 2), 0);
  const quad = new PlaneGeometry(1, 1);
  for (const p of co.panels) mat(quad, T(...p.p, p.w, p.h, 1, p.s ? (-p.s * Math.PI) / 2 : 0), 0);
  for (const z of L.nicheZ) for (const s of [-1, 1]) mat(new BoxGeometry(0.55, 2.1, 0.7), T(s * (L.halfW + 0.24), FY + 0.3 + 1.1, z), 0);
  mat(new SphereGeometry(1, 24, 16), T(I0.x, FY + ALTAR.y + 0.85, I0.z + 0.1, 0.55, 0.85, 0.35), 2);
  mat(quad, T(I0.x, FY + ALTAR.y + 1.35, I0.z - 0.42, 3, 3, 1), 2);
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3));
  g.setIndex(new BufferAttribute(new Uint32Array(I), 1));
  return { g, M: new Uint8Array(M) };
}
const ALB = [0.33, 0.24, 0.62];

if (isMainThread) {
  const nT = Math.max(2, availableParallelism() - 2),
    self = fileURLToPath(import.meta.url),
    heads = [],
    chunks = [],
    t0 = performance.now();
  for (let vi = 0; vi < VOL.length; vi++) {
    const V = VOL[vi],
      N = V.n[0] * V.n[1] * V.n[2],
      G = V.groups.length,
      acc = new Float32Array(N * G * 4),
      bad = new Float32Array(N);
    await Promise.all(
      Array.from(
        { length: nT },
        (_, k) =>
          new Promise((ok, no) => {
            const w = new Worker(self, { workerData: { vi, k, nT } });
            w.on('message', (m) => {
              for (let j = 0; j < m.id.length; j++) {
                acc.set(m.sh.subarray(j * G * 4, (j + 1) * G * 4), m.id[j] * G * 4);
                bad[m.id[j]] = m.bad[j];
              }
              ok();
            });
            w.on('error', no);
          }),
      ),
    );
    // 벽 속 격자점은 이웃 값으로 메운다
    let valid = Array.from(bad, (b) => b < 0.3);
    const [nx, ny, nz] = V.n;
    console.log(V.name, N, '유효', valid.filter(Boolean).length, ((performance.now() - t0) / 1000).toFixed(1) + 's');
    for (let it = 0; it < 12; it++) {
      const nv = valid.slice();
      for (let z = 0; z < nz; z++)
        for (let y = 0; y < ny; y++)
          for (let x = 0; x < nx; x++) {
            const i = x + nx * (y + ny * z);
            if (valid[i]) continue;
            const s = new Float32Array(G * 4);
            let w = 0;
            for (let c = -1; c <= 1; c++)
              for (let b = -1; b <= 1; b++)
                for (let a = -1; a <= 1; a++) {
                  const X = x + a,
                    Y = y + b,
                    Z = z + c;
                  if (X < 0 || Y < 0 || Z < 0 || X >= nx || Y >= ny || Z >= nz) continue;
                  const j = X + nx * (Y + ny * Z);
                  if (!valid[j]) continue;
                  const k = 1 / (Math.abs(a) + Math.abs(b) + Math.abs(c));
                  w += k;
                  for (let e = 0; e < G * 4; e++) s[e] += acc[j * G * 4 + e] * k;
                }
            if (w) {
              for (let e = 0; e < G * 4; e++) acc[i * G * 4 + e] = s[e] / w;
              nv[i] = true;
            }
          }
      valid = nv;
    }
    const out = new Uint8Array(N * G * 4),
      scale = [];
    for (let g = 0; g < G; g++) {
      const all = [];
      for (let i = 0; i < N; i++) all.push(acc[(i * G + g) * 4 + 3]);
      all.sort((a, b) => a - b);
      const mx = all[Math.floor(all.length * 0.999)] || 1e-6;
      scale.push(mx);
      for (let i = 0; i < N; i++) {
        const o = (i * G + g) * 4,
          l = Math.max(acc[o + 3], 1e-9),
          q = (g * N + i) * 4;
        out[q + 3] = Math.min(255, Math.round(Math.sqrt(l / mx) * 255));
        for (let c = 0; c < 3; c++) out[q + c] = Math.round(128 + 127 * Math.max(-1, Math.min(1, acc[o + c] / l / 2)));
      }
    }
    console.log('  최댓값', scale.map((s) => s.toFixed(3)).join(' '));
    heads.push({ name: V.name, n: V.n, min: V.min, size: V.size, groups: V.groups, scale });
    chunks.push(out);
  }
  const js = new TextEncoder().encode(JSON.stringify(heads)),
    jl = Math.ceil(js.length / 4) * 4,
    tot = chunks.reduce((a, c) => a + c.length, 0),
    f = new Uint8Array(4 + jl + tot).fill(32);
  new DataView(f.buffer).setUint32(0, jl, true);
  f.set(js, 4);
  let o = 4 + jl;
  for (const c of chunks) {
    f.set(c, o);
    o += c.length;
  }
  const file = fileURLToPath(new URL('../../assets/gi.bin', import.meta.url));
  writeFileSync(file, f);
  console.log(file, (f.length / 1024).toFixed(0) + ' KB', ((performance.now() - t0) / 1000).toFixed(1) + 's');
} else {
  const { vi, k, nT } = workerData,
    V = VOL[vi],
    G = V.groups.length,
    { g, M } = world(),
    bvh = new MeshBVH(g, { maxLeafTris: 6 }),
    R = rng(1000 + k),
    pos = g.attributes.position.array,
    idx = g.index.array; // BVH 가 index 를 재배열하므로 재질은 아래에서 다시 맞춘다
  // 재배열된 삼각형 → 재질: 정점 번호로 찾는다
  const vm = new Uint8Array(pos.length / 3);
  {
    const { g: g0 } = { g: world().g };
    const a = g0.index.array;
    for (let t = 0; t < a.length; t += 3) vm[a[t]] = vm[a[t + 1]] = vm[a[t + 2]] = M[t / 3];
  }
  const ray = new Ray(),
    N3 = new Vector3(),
    A = new Vector3(),
    B = new Vector3(),
    D = new Vector3();
  const torches = [];
  for (let i = 0; i < 8; i++) torches.push([(i & 1 ? 1 : -1) * L.torchX, L.torchY + 0.16, L.torchZ[i >> 1], i >> 1]);
  const bd = new Vector3(BEAM_TILT[0], 1, BEAM_TILT[1]).normalize(),
    oc = [C.x, FY + C.top, C.z];
  const shadow = (x, y, z, dx, dy, dz, far) => {
    ray.origin.set(x, y, z);
    ray.direction.set(dx, dy, dz);
    return bvh.raycastFirst(ray, DoubleSide, 1e-3, far) !== null;
  };
  const out = new Float32Array(G);
  const direct = (x, y, z, n, m, thr) => {
    // 지점이 받는 직접광을 묶음별로 누적
    const a = ALB[m] * thr;
    if (V.name === 'cor') {
      for (const [lx, ly, lz, p] of torches) {
        const dx = lx - x,
          dy = ly - y,
          dz = lz - z,
          d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > FAR * FAR) continue;
        const d = Math.sqrt(d2),
          nl = (n.x * dx + n.y * dy + n.z * dz) / d;
        if (nl <= 0) continue;
        if (shadow(x + n.x * 0.004, y + n.y * 0.004, z + n.z * 0.004, dx / d, dy / d, dz / d, d - 0.12)) continue;
        const w = 1 - d2 / (FAR * FAR);
        out[p] += (a * nl * w * w) / (d2 + 0.55);
      }
    } else {
      const nl = n.dot(bd);
      if (nl > 0) {
        const t = (oc[1] - y) / bd.y;
        if (
          t > 0 &&
          Math.hypot(x + bd.x * t - oc[0], z + bd.z * t - oc[2]) < C.oculus &&
          !shadow(x + n.x * 0.004, y + n.y * 0.004, z + n.z * 0.004, bd.x, bd.y, bd.z, t - 0.9)
        )
          out[m === 2 ? 1 : 0] += a * nl;
      }
      for (let i = 6; i < 8; i++) {
        const [lx, ly, lz] = torches[i],
          dx = lx - x,
          dy = ly - y,
          dz = lz - z,
          d = Math.hypot(dx, dy, dz),
          nl2 = (n.x * dx + n.y * dy + n.z * dz) / d;
        if (nl2 > 0 && !shadow(x + n.x * 0.004, y + n.y * 0.004, z + n.z * 0.004, dx / d, dy / d, dz / d, d - 0.12))
          out[2] += (a * nl2 * 1.6) / (d * d + 0.55);
      }
    }
  };
  const id = [],
    bads = [],
    SH = [],
    [nx, ny, nz] = V.n,
    NR = V.rays;
  for (let i = k; i < nx * ny * nz; i += nT) {
    const ix = i % nx,
      iy = Math.floor(i / nx) % ny,
      iz = Math.floor(i / nx / ny),
      px = V.min[0] + (V.size[0] * ix) / (nx - 1),
      py = V.min[1] + (V.size[1] * iy) / (ny - 1),
      pz = V.min[2] + (V.size[2] * iz) / (nz - 1);
    const sh = new Float32Array(G * 4);
    let bad = 0;
    const ph0 = R() * 6.283;
    for (let r = 0; r < NR; r++) {
      const zc = 1 - (2 * (r + R())) / NR,
        s = Math.sqrt(1 - zc * zc),
        ph = ph0 + r * 2.399963,
        wx = Math.cos(ph) * s,
        wy = zc,
        wz = Math.sin(ph) * s;
      let x = px,
        y = py,
        z = pz,
        thr = 1;
      D.set(wx, wy, wz);
      out.fill(0);
      for (let b = 0; b < 5; b++) {
        ray.origin.set(x, y, z);
        ray.direction.copy(D);
        const h = bvh.raycastFirst(ray, DoubleSide, 1e-4, 80);
        if (!h) {
          if (V.name === 'cor') {
            const ez = z + D.z * 6;
            if (ez > -1 || z > -0.4) out[4] += thr;
            else if (b === 0) bad++;
          } else if (b === 0) bad += D.y > 0.7 ? 0 : 1;
          break;
        }
        const f = h.faceIndex * 3,
          ia = idx[f],
          ib = idx[f + 1],
          ic = idx[f + 2];
        A.set(pos[ib * 3] - pos[ia * 3], pos[ib * 3 + 1] - pos[ia * 3 + 1], pos[ib * 3 + 2] - pos[ia * 3 + 2]);
        B.set(pos[ic * 3] - pos[ia * 3], pos[ic * 3 + 1] - pos[ia * 3 + 1], pos[ic * 3 + 2] - pos[ia * 3 + 2]);
        N3.crossVectors(A, B).normalize();
        if (N3.dot(D) > 0) {
          if (b === 0) bad++;
          N3.negate();
        }
        x = h.point.x;
        y = h.point.y;
        z = h.point.z;
        const m = vm[ia];
        direct(x, y, z, N3, m, thr);
        thr *= ALB[m];
        if (thr < 0.02) break;
        const u1 = R(),
          u2 = R() * 6.2832,
          cz = 1 - 2 * u1,
          cs = Math.sqrt(1 - cz * cz);
        D.set(N3.x + cs * Math.cos(u2), N3.y + cz, N3.z + cs * Math.sin(u2)).normalize();
        x += N3.x * 0.003;
        y += N3.y * 0.003;
        z += N3.z * 0.003;
      }
      for (let gi = 0; gi < G; gi++) {
        const l = out[gi] / NR;
        sh[gi * 4] += 2 * l * wx;
        sh[gi * 4 + 1] += 2 * l * wy;
        sh[gi * 4 + 2] += 2 * l * wz;
        sh[gi * 4 + 3] += l;
      }
    }
    id.push(i);
    bads.push(bad / NR);
    SH.push(...sh);
  }
  parentPort.postMessage({ id, bad: bads, sh: new Float32Array(SH) });
}
