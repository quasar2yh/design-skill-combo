// Dynamic swept tube: Catmull-Rom spine, per-ring frames (from supplied up
// vectors or projection transport), shape callback for cross-sections.
import * as THREE from 'three';

const tmp = new THREE.Vector3();

function catmull(p0, p1, p2, p3, t, out) {
  const t2 = t * t, t3 = t2 * t;
  out.x = 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
  out.y = 0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
  out.z = 0.5 * (2 * p1.z + (-p0.z + p2.z) * t + (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * t2 + (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * t3);
  return out;
}
function catmull1(a, b, c, d, t) {
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
}

export class Tube {
  constructor(nCtrl, sps, radial, material, opts = {}) {
    this.nCtrl = nCtrl; this.sps = sps; this.radial = radial;
    this.M = (nCtrl - 1) * sps + 1;
    this.shape = opts.shape || null;
    this.uvTile = opts.uvTile || 1.0;
    const nv = this.M * (radial + 1);
    this.pos = new Float32Array(nv * 3);
    this.uv = new Float32Array(nv * 2);
    this.surf = new Float32Array(nv * 2);
    const idx = [];
    for (let k = 0; k < this.M - 1; k++)
      for (let j = 0; j < radial; j++) {
        const a = k * (radial + 1) + j, b = a + 1, c = a + radial + 1, d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('uv', new THREE.BufferAttribute(this.uv, 2).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('surf', new THREE.BufferAttribute(this.surf, 2));
    g.setIndex(idx);
    this.geometry = g;
    this.mesh = new THREE.Mesh(g, material);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    // exposed ring data
    this.centers = Array.from({ length: this.M }, () => new THREE.Vector3());
    this.ups = Array.from({ length: this.M }, () => new THREE.Vector3());
    this.rights = Array.from({ length: this.M }, () => new THREE.Vector3());
    this.tangents = Array.from({ length: this.M }, () => new THREE.Vector3());
    this.radii = new Float32Array(this.M);
    this.arc = new Float32Array(this.M);
    this._pad = [new THREE.Vector3(), new THREE.Vector3()];
  }

  update(P, R, U = null, upHint = null) {
    const n = P.length, M = this.M, sps = this.sps;
    const first = this._pad[0].copy(P[0]).multiplyScalar(2).sub(P[1]);
    const last = this._pad[1].copy(P[n - 1]).multiplyScalar(2).sub(P[n - 2]);
    const get = (i) => (i < 0 ? first : i >= n ? last : P[i]);
    const getR = (i) => (i < 0 ? 2 * R[0] - R[1] : i >= n ? 2 * R[n - 1] - R[n - 2] : R[i]);
    for (let k = 0; k < M; k++) {
      let i = Math.floor(k / sps), f = (k % sps) / sps;
      if (i >= n - 1) { i = n - 2; f = 1; }
      catmull(get(i - 1), get(i), get(i + 1), get(i + 2), f, this.centers[k]);
      this.radii[k] = Math.max(0.004, catmull1(getR(i - 1), getR(i), getR(i + 1), getR(i + 2), f));
      if (U) this.ups[k].copy(U[i]).lerp(U[i + 1], f);
    }
    for (let k = 0; k < M; k++) {
      const a = this.centers[Math.max(0, k - 1)], b = this.centers[Math.min(M - 1, k + 1)];
      this.tangents[k].subVectors(b, a).normalize();
      this.arc[k] = k === 0 ? 0 : this.arc[k - 1] + this.centers[k].distanceTo(this.centers[k - 1]);
    }
    // frames
    for (let k = 0; k < M; k++) {
      const T = this.tangents[k], up = this.ups[k];
      if (!U) {
        if (k === 0) up.copy(upHint || tmp.set(0, 1, 0));
        else up.copy(this.ups[k - 1]);
      }
      up.addScaledVector(T, -up.dot(T));
      if (up.lengthSq() < 1e-8) up.set(T.y, -T.x, 0);
      up.normalize();
      this.rights[k].crossVectors(up, T).normalize();
    }
    const rad = this.radial, pos = this.pos, uv = this.uv, surf = this.surf;
    let o = 0, q = 0;
    const sh = { x: 0, y: 0, r: 1 };
    for (let k = 0; k < M; k++) {
      const C = this.centers[k], up = this.ups[k], rt = this.rights[k], r = this.radii[k];
      const circ = 2 * Math.PI * r;
      const along = k / (M - 1);
      for (let j = 0; j <= rad; j++) {
        const a = (j / rad) * Math.PI * 2;
        sh.x = Math.sin(a); sh.y = -Math.cos(a); sh.r = 1;
        if (this.shape) this.shape(sh, a, along, k);
        const ox = sh.x * r * sh.r, oy = sh.y * r * sh.r;
        pos[o++] = C.x + rt.x * ox + up.x * oy;
        pos[o++] = C.y + rt.y * ox + up.y * oy;
        pos[o++] = C.z + rt.z * ox + up.z * oy;
        uv[q] = (j / rad) * circ / this.uvTile; surf[q++] = j / rad;
        uv[q] = this.arc[k] / this.uvTile; surf[q++] = along;
      }
    }
    const g = this.geometry;
    g.attributes.position.needsUpdate = true;
    g.attributes.uv.needsUpdate = true;
    g.attributes.surf.needsUpdate = true;
    g.computeVertexNormals();
    // weld seam normals
    const nrm = g.attributes.normal.array;
    for (let k = 0; k < M; k++) {
      const a = k * (rad + 1) * 3, b = (k * (rad + 1) + rad) * 3;
      for (let c = 0; c < 3; c++) { const v = (nrm[a + c] + nrm[b + c]) * 0.5; nrm[a + c] = v; nrm[b + c] = v; }
    }
  }
}

// Static loft along +Z for head/jaw parts. sections: [{z,w,h,cy}], shapeFn(sx,sy,a,z) -> radial scale
export function loftGeometry(sections, { radial = 32, samples = 48, n = 2.6, shapeFn = null, uvTile = 0.6, capFront = true, capBack = true } = {}) {
  const S = sections;
  const key = (i) => S[Math.max(0, Math.min(S.length - 1, i))];
  const zs = S.map((s) => s.z);
  const z0 = zs[0], z1 = zs[zs.length - 1];
  const sample = (z) => {
    let i = 0;
    while (i < S.length - 2 && z > S[i + 1].z) i++;
    const f = (z - S[i].z) / (S[i + 1].z - S[i].z);
    const r = {};
    for (const k of ['w', 'h', 'cy']) r[k] = catmull1(key(i - 1)[k], key(i)[k], key(i + 1)[k], key(i + 2)[k], f);
    return r;
  };
  const pos = [], uv = [], surf = [], idx = [];
  const sp = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
  for (let k = 0; k <= samples; k++) {
    const t = k / samples;
    const z = z0 + (z1 - z0) * t;
    const s = sample(z);
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const sx = Math.sin(a), sy = -Math.cos(a);
      let x = s.w * sp(sx, 2 / n), y = s.h * sp(sy, 2 / n);
      let m = 1;
      if (shapeFn) m = shapeFn(sx, sy, a, z, s);
      pos.push(x * m, s.cy + y * m, z);
      uv.push((j / radial) * 2 * Math.PI * s.w / uvTile, z / uvTile);
      surf.push(j / radial, t);
    }
  }
  for (let k = 0; k < samples; k++)
    for (let j = 0; j < radial; j++) {
      const a = k * (radial + 1) + j, b = a + 1, c = a + radial + 1, d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
  const addCap = (k, flip) => {
    const s = sample(k === 0 ? z0 : z1);
    const ci = pos.length / 3;
    pos.push(0, s.cy, k === 0 ? z0 : z1); uv.push(0, 0); surf.push(0.5, k === 0 ? 0 : 1);
    const base = k * (radial + 1);
    for (let j = 0; j < radial; j++) {
      if (flip) idx.push(ci, base + j, base + j + 1); else idx.push(ci, base + j + 1, base + j);
    }
  };
  if (capBack) addCap(0, false);
  if (capFront) addCap(samples, true);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('surf', new THREE.Float32BufferAttribute(surf, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const nrm = g.attributes.normal.array;
  for (let k = 0; k <= samples; k++) {
    const a = k * (radial + 1) * 3, b = (k * (radial + 1) + radial) * 3;
    for (let c = 0; c < 3; c++) { const v = (nrm[a + c] + nrm[b + c]) * 0.5; nrm[a + c] = v; nrm[b + c] = v; }
  }
  return g;
}
