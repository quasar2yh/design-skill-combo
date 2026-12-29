// Adaptive edge splitting + re-projection on the field (worker threads).
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import os from 'node:os';
import { Field } from './sdf.mjs';
import * as body from './shape.mjs';
import * as rock from './rock.mjs';
const shape = { ...body, ...rock };

if (!isMainThread) {
  const F = shape[workerData.field]();
  parentPort.on('message', (m) => {
    if (!m) process.exit(0);
    const P = m.pos, N = new Float32Array(P.length), E = m.eps;
    for (let i = 0; i < P.length; i += 3) {
      let x = P[i], y = P[i + 1], z = P[i + 2], gx = 0, gy = 1, gz = 0;
      for (let it = 0; it < 3; it++) {
        const d = F.d(x, y, z);
        gx = F.d(x + E, y, z) - F.d(x - E, y, z); gy = F.d(x, y + E, z) - F.d(x, y - E, z); gz = F.d(x, y, z + E) - F.d(x, y, z - E);
        const l = Math.hypot(gx, gy, gz) || 1, g = l / (2 * E); gx /= l; gy /= l; gz /= l;
        if (it === 2) break;
        const s = Math.max(Math.min(d / Math.max(g, 0.4), m.lim), -m.lim); x -= gx * s; y -= gy * s; z -= gz * s;
      }
      P[i] = x; P[i + 1] = y; P[i + 2] = z; N[i] = gx; N[i + 1] = gy; N[i + 2] = gz;
    }
    parentPort.postMessage({ id: m.id, pos: P, nor: N });
  });
}

export async function project(field, pos, eps = 0.002, lim = 0.004) {
  const n = pos.length / 3, CH = 4000, nor = new Float32Array(pos.length), jobs = [];
  for (let i = 0; i < n; i += CH) jobs.push(i);
  await Promise.all(Array.from({ length: Math.min(os.cpus().length - 2, 16) }, () => new Promise((ok, bad) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { field } });
    const next = () => { const i = jobs.pop(); if (i === undefined) { w.postMessage(null); ok(); } else w.postMessage({ id: i, pos: pos.slice(i * 3, Math.min(n, i + CH) * 3), eps, lim }); };
    w.on('message', (m) => { pos.set(m.pos, m.id * 3); nor.set(m.nor, m.id * 3); next(); });
    w.on('error', bad); next();
  })));
  return nor;
}

// split every edge longer than target(x,y,z); pattern refinement keeps the mesh watertight
export async function refine(mesh, target, rounds = 4) {
  let pos = Array.from(mesh.pos), idx = Array.from(mesh.idx);
  for (let r = 0; r < rounds; r++) {
    const n = pos.length / 3, mid = new Map();
    const tl = new Float32Array(n);
    for (let i = 0; i < n; i++) tl[i] = target(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
    const ek = (a, b) => (a < b ? a * n + b : b * n + a);
    const want = (a, b) => Math.hypot(pos[a * 3] - pos[b * 3], pos[a * 3 + 1] - pos[b * 3 + 1], pos[a * 3 + 2] - pos[b * 3 + 2]) > 1.4 * Math.min(tl[a], tl[b]);
    let cnt = 0;
    for (let i = 0; i < idx.length; i += 3) for (let e = 0; e < 3; e++) {
      const a = idx[i + e], b = idx[i + ((e + 1) % 3)];
      if (a < b || true) { const k = ek(a, b); if (!mid.has(k) && want(a, b)) { mid.set(k, pos.length / 3); pos.push((pos[a * 3] + pos[b * 3]) / 2, (pos[a * 3 + 1] + pos[b * 3 + 1]) / 2, (pos[a * 3 + 2] + pos[b * 3 + 2]) / 2); cnt++; } }
    }
    if (!cnt) break;
    const out = [];
    const D = (a, b) => Math.hypot(pos[a * 3] - pos[b * 3], pos[a * 3 + 1] - pos[b * 3 + 1], pos[a * 3 + 2] - pos[b * 3 + 2]);
    for (let i = 0; i < idx.length; i += 3) {
      const v = [idx[i], idx[i + 1], idx[i + 2]], m = [mid.get(ek(v[0], v[1])), mid.get(ek(v[1], v[2])), mid.get(ek(v[2], v[0]))];
      const c = m.filter((q) => q !== undefined).length;
      if (c === 0) out.push(...v);
      else if (c === 3) out.push(v[0], m[0], m[2], m[0], v[1], m[1], m[2], m[1], v[2], m[0], m[1], m[2]);
      else if (c === 1) { const e = m.findIndex((q) => q !== undefined), a = v[e], b = v[(e + 1) % 3], d = v[(e + 2) % 3], q = m[e]; out.push(a, q, d, q, b, d); }
      else { // two split edges: rotate so the unsplit edge is v2->v0 ... e0,e1 split
        const u = m.findIndex((q) => q === undefined), a = v[(u + 1) % 3], b = v[(u + 2) % 3], d = v[u], p = m[(u + 1) % 3], q = m[(u + 2) % 3];
        // edges: a-b split at p, b-d split at q, d-a whole
        out.push(p, b, q);
        if (D(a, q) < D(d, p)) out.push(a, p, q, a, q, d); else out.push(a, p, d, p, q, d);
      }
    }
    idx = out;
    mesh.pos = new Float32Array(pos);
    mesh.nor = await project(mesh.fieldName, mesh.pos, 0.002, 0.005);
    pos = Array.from(mesh.pos);
  }
  mesh.pos = new Float32Array(pos); mesh.idx = new Uint32Array(idx);
  return mesh;
}
