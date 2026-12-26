// Geometry writers: axis-aligned solid-minus-void masonry, tapered branch/root tubes with
// parallel-transport frames, shaped leaves and fronds.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const B = (min, max) => ({ min: [...min], max: [...max] });

function overlaps(a, v, eps = 1e-6) {
  for (let i = 0; i < 3; i++) if (!(a.min[i] < v.max[i] - eps && a.max[i] > v.min[i] + eps)) return false;
  return true;
}

// a − v as up to six disjoint boxes (real reveals; through-openings cut every layer).
export function subtractBox(a, v) {
  if (!overlaps(a, v)) return [a];
  const out = [];
  const cur = B(a.min, a.max);
  for (let ax = 0; ax < 3; ax++) {
    if (v.min[ax] > cur.min[ax]) { const b = B(cur.min, cur.max); b.max[ax] = v.min[ax]; out.push(b); cur.min[ax] = v.min[ax]; }
    if (v.max[ax] < cur.max[ax]) { const b = B(cur.min, cur.max); b.min[ax] = v.max[ax]; out.push(b); cur.max[ax] = v.max[ax]; }
  }
  return out;
}

export function carve(solids, voids) {
  let list = solids;
  for (const v of voids) {
    const next = [];
    for (const s of list) next.push(...subtractBox(s, v));
    list = next;
  }
  return list.filter((b) => b.max[0] - b.min[0] > 1e-4 && b.max[1] - b.min[1] > 1e-4 && b.max[2] - b.min[2] > 1e-4);
}

export function boxGeo(b) {
  const g = new THREE.BoxGeometry(b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]);
  g.translate((b.max[0] + b.min[0]) / 2, (b.max[1] + b.min[1]) / 2, (b.max[2] + b.min[2]) / 2);
  return g;
}

export function boxesToGeometry(boxes) {
  return mergeGeometries(boxes.map(boxGeo));
}

export function merge(geos) {
  const clean = geos.filter(Boolean).map((g) => (g.index ? g : g));
  return mergeGeometries(clean);
}

const _up = new THREE.Vector3(0, 1, 0);

/**
 * Tapered tube along a polyline. Rings are oriented with parallel transport
 * (or with an up hint for vertical buttress fins), seam duplicated for UVs.
 * Optional per-vertex attributes: aSway (0 at attachment → 1 at free end).
 */
export function taperTube(pts, radii, { radial = 8, squash = 1, upHint = false, sway = null, phase = 0 } = {}) {
  const n = pts.length;
  const T = [], N = [], Bn = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    T.push(new THREE.Vector3().subVectors(b, a).normalize());
  }
  if (upHint) {
    for (let i = 0; i < n; i++) {
      const b = _up.clone().addScaledVector(T[i], -T[i].dot(_up));
      if (b.lengthSq() < 1e-6) b.set(1, 0, 0);
      b.normalize();
      Bn.push(b);
      N.push(new THREE.Vector3().crossVectors(b, T[i]).normalize());
    }
  } else {
    const t0 = T[0];
    const axis = Math.abs(t0.x) < 0.6 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
    let nn = new THREE.Vector3().crossVectors(t0, axis).normalize();
    let bb = new THREE.Vector3().crossVectors(t0, nn).normalize();
    N.push(nn); Bn.push(bb);
    for (let i = 1; i < n; i++) {
      nn = new THREE.Vector3().crossVectors(Bn[i - 1], T[i]);
      if (nn.lengthSq() < 1e-8) nn.copy(N[i - 1]);
      nn.normalize();
      bb = new THREE.Vector3().crossVectors(T[i], nn).normalize();
      N.push(nn); Bn.push(bb);
    }
  }
  const pos = [], nor = [], uv = [], idx = [], sw = [], ph = [];
  let len = 0;
  for (let i = 0; i < n; i++) {
    if (i > 0) len += pts[i].distanceTo(pts[i - 1]);
    const r = radii[i];
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const c = Math.cos(a), s = Math.sin(a);
      const o = N[i].clone().multiplyScalar(c * r).addScaledVector(Bn[i], s * r * squash);
      const p = pts[i].clone().add(o);
      const nm = N[i].clone().multiplyScalar(c * squash).addScaledVector(Bn[i], s).normalize();
      pos.push(p.x, p.y, p.z); nor.push(nm.x, nm.y, nm.z); uv.push(j / radial, len);
      if (sway) { sw.push(sway[i]); ph.push(phase); }
    }
  }
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j, b = (i + 1) * (radial + 1) + j, c = a + 1, d = b + 1;
      idx.push(a, c, b, c, d, b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  if (sway) {
    g.setAttribute('aSway', new THREE.Float32BufferAttribute(sw, 1));
    g.setAttribute('aPhase', new THREE.Float32BufferAttribute(ph, 1));
  }
  g.setIndex(idx);
  return g;
}

export function smoothCurve(points, samples) {
  const c = new THREE.CatmullRomCurve3(points, false, 'centripetal');
  return c.getSpacedPoints(samples - 1);
}

/**
 * Broad tropical leaf: base at origin, blade along +Z, upper surface +Y.
 * Five columns give a midrib V-fold; the blade droops along its length.
 */
export function leafGeometry({ segs = 7, width = 0.36, fold = 0.22, droop = 0.28, tip = 0.8 } = {}) {
  const cols = [-1, -0.5, 0, 0.5, 1];
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    let w = width * Math.pow(Math.sin(Math.PI * Math.pow(u, tip)), 0.85);
    w = Math.max(w, i === 0 ? 0.012 : 0.004);
    const y = -droop * u * u;
    for (const c of cols) {
      const x = c * w;
      const yy = y - fold * Math.abs(c) * w * 0.9 + (Math.abs(c) === 1 ? -0.01 : 0);
      pos.push(x, yy, u);
      uv.push(u, (c + 1) / 2);
    }
  }
  const C = cols.length;
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < C - 1; j++) {
      const a = i * C + j, b = (i + 1) * C + j, c = a + 1, d = b + 1;
      idx.push(a, b, c, c, b, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/**
 * Pinnate frond (fern / palm): curved rachis with discrete paired leaflets.
 * Base at origin, rachis rises along +Z/+Y and arches down under its own weight.
 */
export function frondGeometry({ length = 1.4, pairs = 14, leaflet = 0.32, rise = 0.9, droop = 1.1, rachis = 0.012 } = {}) {
  const steps = 12;
  const spine = [];
  for (let i = 0; i <= steps; i++) {
    const s = i / steps;
    spine.push(new THREE.Vector3(0, length * (rise * s - droop * s * s * 0.75), length * s));
  }
  const tube = taperTube(spine, spine.map((_, i) => rachis * (1 - (0.85 * i) / steps)), { radial: 4 });
  const curve = new THREE.CatmullRomCurve3(spine);
  const pos = [], uv = [], idx = [];
  let base = 0;
  for (let k = 0; k < pairs; k++) {
    const s = 0.12 + (0.86 * (k + 0.5)) / pairs;
    const p = curve.getPointAt(s);
    const t = curve.getTangentAt(s);
    const L = leaflet * Math.pow(Math.sin(Math.PI * Math.min(1, s * 1.05)), 0.7) * (1.0 - 0.25 * s);
    const W = L * 0.16;
    for (const side of [-1, 1]) {
      // leaflet direction: sideways, swept toward the tip, sagging slightly
      const side3 = new THREE.Vector3(side, 0, 0);
      const dir = side3.clone().multiplyScalar(0.85).addScaledVector(t, 0.5).add(new THREE.Vector3(0, -0.18, 0)).normalize();
      const nrm = new THREE.Vector3().crossVectors(dir, t).multiplyScalar(side).normalize();
      if (nrm.y < 0) nrm.negate();
      const wdir = new THREE.Vector3().crossVectors(nrm, dir).normalize();
      // 3 segments along leaflet, 3 columns across
      for (let i = 0; i <= 3; i++) {
        const u = i / 3;
        const w = W * Math.sin(Math.PI * Math.min(0.98, 0.12 + u * 0.88));
        const c = p.clone().addScaledVector(dir, L * u).addScaledVector(nrm, -0.12 * L * u * u);
        for (const cc of [-1, 0, 1]) {
          const q = c.clone().addScaledVector(wdir, cc * w).addScaledVector(nrm, -Math.abs(cc) * w * 0.25);
          pos.push(q.x, q.y, q.z);
          uv.push(u, (cc + 1) / 2);
        }
      }
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 2; j++) {
          const a = base + i * 3 + j, b = base + (i + 1) * 3 + j, c = a + 1, d = b + 1;
          idx.push(a, b, c, c, b, d);
        }
      }
      base += 12;
    }
  }
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  lg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  lg.setIndex(idx);
  lg.computeVertexNormals();
  return mergeGeometries([tube, lg]);
}

export function placeMatrix(pos, zAxis, upGuess, roll, scale, out = new THREE.Matrix4()) {
  const z = zAxis.clone().normalize();
  const y = upGuess.clone().addScaledVector(z, -upGuess.dot(z));
  if (y.lengthSq() < 1e-6) y.set(1, 0, 0);
  y.normalize();
  if (roll) y.applyAxisAngle(z, roll);
  const x = new THREE.Vector3().crossVectors(y, z).normalize();
  out.makeBasis(x.multiplyScalar(scale), y.multiplyScalar(scale), z.multiplyScalar(scale));
  out.setPosition(pos);
  return out;
}
