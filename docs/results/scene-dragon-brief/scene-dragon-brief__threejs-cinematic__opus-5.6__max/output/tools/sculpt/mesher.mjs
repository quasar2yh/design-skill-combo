// Sparse surface nets over a Field, sampled in blocks by worker threads.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import os from 'node:os';
import { Field } from './sdf.mjs';
import * as body from './shape.mjs';
import * as rock from './rock.mjs';
const shape = { ...body, ...rock };

const BLK = 16;

if (!isMainThread) {
  const { field, min, h, dims, clipZ } = workerData;
  const F = shape[field]();
  const N1 = BLK + 1, S = new Float32Array(N1 * N1 * N1);
  const EV = F.custom ? (sub, x, y, z) => F.d(x, y, z) : Field.eval;
  const E = h * 0.35;
  parentPort.on('message', (blocks) => {
    if (!blocks) { process.exit(0); }
    const cells = [], pos = [], nor = [], edges = [];
    for (const [bx, by, bz] of blocks) {
      const x0 = min[0] + bx * BLK * h, y0 = min[1] + by * BLK * h, z0 = min[2] + bz * BLK * h, hb = (BLK * h) / 2;
      const cx = x0 + hb, cy = y0 + hb, cz = z0 + hb, rad = hb * 1.7321;
      const sub = F.custom ? null : F.subset(Math.abs(cx), cy, cz, rad + h);
      const dc = EV(sub, cx, cy, cz);
      if (Math.abs(dc) > rad * 2.0 + h * 2) continue;
      for (let k = 0, q = 0; k < N1; k++) for (let j = 0; j < N1; j++) for (let i = 0; i < N1; i++, q++) S[q] = EV(sub, x0 + i * h, y0 + j * h, z0 + k * h);
      const at = (i, j, k) => S[i + N1 * (j + N1 * k)];
      for (let k = 0; k < BLK; k++) for (let j = 0; j < BLK; j++) for (let i = 0; i < BLK; i++) {
        const gx = bx * BLK + i, gy = by * BLK + j, gz = bz * BLK + k;
        const s0 = at(i, j, k);
        // edges owned by this cell corner
        if (s0 < 0 !== at(i + 1, j, k) < 0) edges.push(gx, gy, gz, 0, s0 < 0 ? 1 : 0);
        if (s0 < 0 !== at(i, j + 1, k) < 0) edges.push(gx, gy, gz, 1, s0 < 0 ? 1 : 0);
        if (s0 < 0 !== at(i, j, k + 1) < 0) edges.push(gx, gy, gz, 2, s0 < 0 ? 1 : 0);
        // vertex
        let n = 0, vx = 0, vy = 0, vz = 0;
        for (let e = 0; e < 12; e++) {
          const [a, b] = EDG[e];
          const sa = at(i + a[0], j + a[1], k + a[2]), sb = at(i + b[0], j + b[1], k + b[2]);
          if (sa < 0 === sb < 0) continue;
          const t = sa / (sa - sb);
          vx += a[0] + (b[0] - a[0]) * t; vy += a[1] + (b[1] - a[1]) * t; vz += a[2] + (b[2] - a[2]) * t; n++;
        }
        if (!n) continue;
        let px = x0 + (i + vx / n) * h, py = y0 + (j + vy / n) * h, pz = z0 + (k + vz / n) * h, gxn = 0, gyn = 1, gzn = 0;
        for (let it = 0; it < 3; it++) {
          const d = EV(sub, px, py, pz);
          gxn = EV(sub, px + E, py, pz) - EV(sub, px - E, py, pz);
          gyn = EV(sub, px, py + E, pz) - EV(sub, px, py - E, pz);
          gzn = EV(sub, px, py, pz + E) - EV(sub, px, py, pz - E);
          const l = Math.hypot(gxn, gyn, gzn) || 1, g = l / (2 * E);
          gxn /= l; gyn /= l; gzn /= l;
          if (it === 2) break;
          const st = Math.max(Math.min(d / Math.max(g, 0.4), h * 0.6), -h * 0.6);
          px -= gxn * st; py -= gyn * st; pz -= gzn * st;
        }
        cells.push(gx + dims[0] * (gy + dims[1] * gz)); pos.push(px, py, pz); nor.push(gxn, gyn, gzn);
      }
    }
    parentPort.postMessage({ cells: new Float64Array(cells), pos: new Float32Array(pos), nor: new Float32Array(nor), edges: new Int32Array(edges) });
  });
}

const C = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
const EDG = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]].map(([a, b]) => [C[a], C[b]]);

export async function extract(field, min, max, h) {
  const dims = [0, 1, 2].map((a) => Math.ceil((max[a] - min[a]) / h / BLK) * BLK + 1);
  const nb = dims.map((d) => (d - 1) / BLK);
  const F = shape[field]();
  const list = [];
  // coarse pass: keep blocks whose centre is close enough to the surface
  const hb = (BLK * h) / 2, rad = hb * 1.7321;
  for (let z = 0; z < nb[2]; z++) for (let y = 0; y < nb[1]; y++) for (let x = 0; x < nb[0]; x++) {
    const cx = min[0] + x * BLK * h + hb, cy = min[1] + y * BLK * h + hb, cz = min[2] + z * BLK * h + hb;
    if (Math.abs(F.d(cx, cy, cz)) < rad * 2.2 + h) list.push([x, y, z]);
  }
  const nW = Math.min(os.cpus().length - 2, 16), jobs = [];
  const CH = 24;
  for (let i = 0; i < list.length; i += CH) jobs.push(list.slice(i, i + CH));
  const res = [];
  await Promise.all(Array.from({ length: nW }, () => new Promise((ok, bad) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { field, min, h, dims } });
    const next = () => { const j = jobs.pop(); if (j) w.postMessage(j); else { w.postMessage(null); ok(); } };
    w.on('message', (m) => { res.push(m); next(); });
    w.on('error', bad);
    next();
  })));
  let nv = 0; for (const r of res) nv += r.cells.length;
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), map = new Map();
  let o = 0;
  for (const r of res) { pos.set(r.pos, o * 3); nor.set(r.nor, o * 3); for (let i = 0; i < r.cells.length; i++) map.set(r.cells[i], o + i); o += r.cells.length; }
  const idx = [];
  const key = (x, y, z) => x + dims[0] * (y + dims[1] * z);
  for (const r of res) for (let i = 0; i < r.edges.length; i += 5) {
    const x = r.edges[i], y = r.edges[i + 1], z = r.edges[i + 2], ax = r.edges[i + 3], s = r.edges[i + 4];
    let a, b, c, d;
    if (ax === 0) { a = key(x, y - 1, z - 1); b = key(x, y, z - 1); c = key(x, y, z); d = key(x, y - 1, z); }
    else if (ax === 1) { a = key(x - 1, y, z - 1); b = key(x - 1, y, z); c = key(x, y, z); d = key(x, y, z - 1); }
    else { a = key(x - 1, y - 1, z); b = key(x, y - 1, z); c = key(x, y, z); d = key(x - 1, y, z); }
    a = map.get(a); b = map.get(b); c = map.get(c); d = map.get(d);
    if (a === undefined || b === undefined || c === undefined || d === undefined) continue;
    // split along the shorter diagonal
    const D = (p, q) => (pos[p * 3] - pos[q * 3]) ** 2 + (pos[p * 3 + 1] - pos[q * 3 + 1]) ** 2 + (pos[p * 3 + 2] - pos[q * 3 + 2]) ** 2;
    if (D(a, c) < D(b, d)) { if (s) idx.push(a, b, c, a, c, d); else idx.push(a, c, b, a, d, c); }
    else if (s) idx.push(a, b, d, b, c, d); else idx.push(a, d, b, b, d, c);
  }
  return { pos, nor, idx: new Uint32Array(idx), field: F };
}
