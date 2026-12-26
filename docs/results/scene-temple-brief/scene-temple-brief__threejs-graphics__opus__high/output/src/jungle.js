// Jungle: terrain hole-cut under the temple, flagstone causeway, buttressed canopy trees
// (trunk → scaffold → sub-branch → leaf clusters), lianas, strangler-fig roots over the
// tiers, façade vines with leaves, ferns, broadleaf understory, palms and the sky dome.
// The canopy is pruned along the authored sun shafts so shafts, shadow gaps and sun pools agree.
import * as THREE from 'three';
import { RNG, fbm2, smooth } from './rng.js';
import { taperTube, smoothCurve, leafGeometry, frondGeometry, placeMatrix, merge } from './geom.js';
import { PARAMS } from './config.js';
import { G } from './materials.js';

const FOOT = { x0: -16.6, x1: 16.6, z0: -47.6, z1: 2.6 };

export function groundHeight(x, z) {
  let h = (fbm2(x * 0.035, z * 0.035, 3) - 0.5) * 3.2 + (fbm2(x * 0.16, z * 0.16, 9) - 0.5) * 0.6;
  // causeway and clearing in front of the temple are flattened
  const path = (1 - smooth(2.6, 6.0, Math.abs(x))) * smooth(-2, 6, z);
  const near = (1 - smooth(0, 9, Math.max(0, Math.abs(x) - 17))) * (1 - smooth(3, 14, z));
  const flat = Math.max(path, near);
  return h * (1 - flat) + 0.06 * flat + (near > 0.5 ? 0.1 : 0);
}

function inFootprint(x, z, m = 0) {
  return x > FOOT.x0 - m && x < FOOT.x1 + m && z > FOOT.z0 - m && z < FOOT.z1 + m;
}

function sunShaftHit(p, shafts, extra) {
  const S = PARAMS.sun.dir;
  for (const s of shafts) {
    const dx = p.x - s.p[0], dy = p.y - s.p[1], dz = p.z - s.p[2];
    const t = dx * S[0] + dy * S[1] + dz * S[2];
    if (t < 0) continue;
    const px = dx - S[0] * t, py = dy - S[1] * t, pz = dz - S[2] * t;
    if (px * px + py * py + pz * pz < (s.r + extra) ** 2) return true;
  }
  return false;
}

function blocked(p, solids, m = 0.25) {
  for (const b of solids) {
    if (p.x > b.min.x - m && p.x < b.max.x + m && p.y > b.min.y - m && p.y < b.max.y + m && p.z > b.min.z - m && p.z < b.max.z + m) return true;
  }
  return false;
}

export function buildJungle(mats, rngRoot, ctx) {
  const group = new THREE.Group();
  group.name = 'jungle';
  const density = ctx.density;
  const shafts = PARAMS.shafts.list;
  const camPts = ctx.cameraSamples; // Vector3[] along the exterior path
  const nearCam = (p, r) => camPts.some((c) => c.distanceToSquared(p) < r * r);

  // ------------------------------------------------------------------ terrain
  {
    const size = 160, seg = 200;
    const g = new THREE.PlaneGeometry(size, size, seg, seg);
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0, 0);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      pos.setY(i, groundHeight(x, z));
    }
    // drop triangles hidden under the temple base (no terrain plane inside the chambers)
    const idx = g.index.array, keep = [];
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i], b = idx[i + 1], c = idx[i + 2];
      const cx = (pos.getX(a) + pos.getX(b) + pos.getX(c)) / 3, cz = (pos.getZ(a) + pos.getZ(b) + pos.getZ(c)) / 3;
      if (!inFootprint(cx, cz)) keep.push(a, b, c);
    }
    g.setIndex(keep);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, mats.ground);
    m.receiveShadow = true; m.castShadow = false; m.name = 'terrain';
    group.add(m);
  }

  // ------------------------------------------------------------------ causeway flagstones
  {
    const rng = rngRoot.fork(11);
    const slabs = [];
    for (let z = 7.6; z < 36; z += 0.62) {
      for (let x = -1.6; x < 1.6; x += 0.8) {
        if (rng.next() < 0.13 + smooth(20, 36, z) * 0.45) continue; // broken / missing slabs, sparser far away
        slabs.push({ x: x + 0.4 + rng.range(-0.05, 0.05), z: z + 0.31 + rng.range(-0.04, 0.04), w: rng.range(0.66, 0.77), d: rng.range(0.5, 0.59), tilt: rng.range(-0.05, 0.05), tilt2: rng.range(-0.05, 0.05), yaw: rng.range(-0.06, 0.06), h: rng.range(-0.04, 0.03) });
      }
    }
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.22, 1), mats.stone, slabs.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    slabs.forEach((s, i) => {
      q.setFromEuler(new THREE.Euler(s.tilt, s.yaw, s.tilt2));
      m4.compose(new THREE.Vector3(s.x, groundHeight(s.x, s.z) + s.h, s.z), q, new THREE.Vector3(s.w, 1, s.d));
      mesh.setMatrixAt(i, m4);
    });
    mesh.castShadow = mesh.receiveShadow = true; mesh.name = 'causeway';
    group.add(mesh);
  }

  // ------------------------------------------------------------------ trees
  const barkGeos = [];
  const leafMats = [];   // {m: Matrix4, c: Color}
  const branchAnchors = [];
  const leafG = leafGeometry({ segs: 6, width: 0.34, fold: 0.25, droop: 0.22 });
  const rngT = rngRoot.fork(23);

  const treeSpots = [
    { x: -4.6, z: 26.5, H: 27, r: 0.95 }, { x: 5.2, z: 18.0, H: 25, r: 0.85 }, { x: -6.0, z: 12.0, H: 29, r: 1.05 },
    { x: 7.5, z: 31.0, H: 24, r: 0.8 }, { x: -9.5, z: 33.0, H: 28, r: 0.9 }, { x: 10.5, z: 11.0, H: 30, r: 1.1 },
  ];
  // seeded Poisson-ish fill
  let tries = 0;
  while (treeSpots.length < Math.round(52 * Math.max(0.7, density)) && tries++ < 4000) {
    const x = rngT.range(-62, 62), z = rngT.range(-58, 66);
    if (Math.abs(x) < 5.2 && z > -4) continue;                 // causeway corridor
    if (Math.abs(x) < 20 && z > -3 && z < 9.5) continue;        // clearing before the façade
    if (inFootprint(x, z, 3.0)) continue;
    if (treeSpots.some((t) => (t.x - x) ** 2 + (t.z - z) ** 2 < 6.2 ** 2)) continue;
    treeSpots.push({ x, z, H: rngT.range(21, 32), r: rngT.range(0.55, 1.05) });
  }

  const addLeafCluster = (center, radius, count, scaleRange, colorFn, minY = 2.5) => {
    for (let k = 0; k < count; k++) {
      const a = rngT.range(0, Math.PI * 2);
      const rr = radius * Math.sqrt(rngT.next());
      const p = new THREE.Vector3(center.x + Math.cos(a) * rr, center.y + rngT.range(-0.45, 0.55) * radius * 0.55, center.z + Math.sin(a) * rr);
      if (p.y < minY) continue;
      if (sunShaftHit(p, shafts, 0.7)) continue;
      if (blocked(p, ctx.solids, 0.3)) continue;
      if (nearCam(p, 0.9)) continue;
      const out = new THREE.Vector3(p.x - center.x, 0, p.z - center.z);
      if (out.lengthSq() < 1e-4) out.set(Math.cos(a), 0, Math.sin(a));
      out.normalize();
      out.y = rngT.range(-0.35, 0.25);
      const s = rngT.range(scaleRange[0], scaleRange[1]);
      const m = placeMatrix(p, out, new THREE.Vector3(0, 1, 0), rngT.range(-0.5, 0.5), s);
      leafMats.push({ m, c: colorFn() });
    }
  };
  const canopyColor = () => new THREE.Color().setHSL(rngT.range(0.22, 0.31), rngT.range(0.55, 0.8), rngT.range(0.07, 0.15), THREE.SRGBColorSpace);

  for (const T of treeSpots) {
    const base = new THREE.Vector3(T.x, groundHeight(T.x, T.z), T.z);
    const H = T.H, r0 = T.r;
    const lean = new THREE.Vector3(rngT.range(-1, 1), 0, rngT.range(-1, 1)).multiplyScalar(0.035 * H);
    const trunkPts = [], trunkR = [];
    const NS = 14;
    for (let i = 0; i <= NS; i++) {
      const s = i / NS;
      const p = base.clone().add(new THREE.Vector3(0, -0.6 + (H + 0.6) * s * 0.92, 0)).addScaledVector(lean, s * s);
      p.x += (fbm2(s * 3, T.x, 5) - 0.5) * 0.9 * s; p.z += (fbm2(s * 3, T.z, 6) - 0.5) * 0.9 * s;
      trunkPts.push(p);
      const flare = 1 + 0.75 * Math.exp(-Math.max(0, p.y - base.y) / 1.1);
      trunkR.push(r0 * (1 - 0.72 * s) * flare);
    }
    barkGeos.push(taperTube(trunkPts, trunkR, { radial: 12 }));
    const trunkAt = (s) => { const f = s * NS, i = Math.min(NS - 1, Math.floor(f)); return trunkPts[i].clone().lerp(trunkPts[i + 1], f - i); };
    const trunkRAt = (s) => r0 * (1 - 0.72 * s);

    // buttress roots: plank fins (vertical major axis) diving into the soil
    const nR = rngT.int(4, 6);
    for (let k = 0; k < nR; k++) {
      const az = k * 2.39996 + rngT.range(-0.35, 0.35);
      const d = new THREE.Vector3(Math.cos(az), 0, Math.sin(az));
      const hS = rngT.range(1.4, 3.0) * Math.min(1.2, r0 + 0.3);
      const reach = r0 + rngT.range(1.3, 2.6);
      const ctrl = [
        base.clone().add(new THREE.Vector3(0, hS, 0)).addScaledVector(d, r0 * 0.35),
        base.clone().add(new THREE.Vector3(0, hS * 0.45, 0)).addScaledVector(d, r0 + 0.35),
        base.clone().add(new THREE.Vector3(0, 0.12, 0)).addScaledVector(d, reach * 0.8),
        base.clone().add(new THREE.Vector3(0, -0.35, 0)).addScaledVector(d, reach + 0.3),
      ];
      ctrl.forEach((c) => { c.y = Math.min(c.y, groundHeight(c.x, c.z) + (c === ctrl[0] ? hS : c === ctrl[1] ? hS * 0.45 : 0.05)); });
      const pts = smoothCurve(ctrl, 9);
      const radii = pts.map((_, i) => r0 * 0.32 * (1 - i / 9) + 0.04);
      barkGeos.push(taperTube(pts, radii, { radial: 8, squash: 2.6, upHint: true }));
    }

    // scaffold limbs → sub-branches → leaf clusters
    const nB = rngT.int(4, 6);
    const tips = [];
    for (let b = 0; b < nB; b++) {
      const hf = rngT.range(0.62, 0.9);
      const p0 = trunkAt(hf);
      const az = b * 2.39996 + rngT.range(-0.4, 0.4) + T.x;
      const el = rngT.range(0.32, 0.7);
      const L = rngT.range(0.24, 0.36) * H;
      const dir = new THREE.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el));
      const pts = [];
      for (let i = 0; i <= 7; i++) {
        const s = i / 7;
        pts.push(p0.clone().addScaledVector(dir, L * s).add(new THREE.Vector3(0, L * (0.12 * s - 0.16 * s * s), 0)));
      }
      const rb = trunkRAt(hf) * 0.55;
      barkGeos.push(taperTube(pts, pts.map((_, i) => rb * (1 - 0.8 * (i / 7)) + 0.02), { radial: 7 }));
      tips.push(pts[7]);
      branchAnchors.push(pts[4], pts[6]);
      for (let c = 0; c < 2; c++) {
        const s0 = rngT.range(0.45, 0.8);
        const q0 = pts[Math.round(s0 * 7)];
        const d2 = dir.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), rngT.sign() * rngT.range(0.5, 1.1));
        d2.y += 0.25; d2.normalize();
        const L2 = L * rngT.range(0.35, 0.5);
        const pts2 = [];
        for (let i = 0; i <= 4; i++) { const s = i / 4; pts2.push(q0.clone().addScaledVector(d2, L2 * s).add(new THREE.Vector3(0, -L2 * 0.12 * s * s, 0))); }
        barkGeos.push(taperTube(pts2, pts2.map((_, i) => rb * 0.45 * (1 - 0.75 * i / 4) + 0.015), { radial: 5 }));
        tips.push(pts2[4]);
        branchAnchors.push(pts2[2]);
      }
    }
    tips.push(trunkPts[NS]);
    const nLeaf = Math.round(46 * density);
    for (const tp of tips) addLeafCluster(tp, rngT.range(1.9, 2.8), nLeaf, [0.75, 1.25], canopyColor, 9);
  }

  // ------------------------------------------------------------------ palms & understory
  const frondMats = [], fernMats = [];
  const rngU = rngRoot.fork(37);
  const palmSpots = [[-3.4, 20.5], [3.7, 24.8], [4.0, 12.6], [-3.9, 8.4], [13.5, 5.5], [-13, 6.2], [-8, 22], [9, 26], [-17, 12]];
  for (const [x, z] of palmSpots) {
    const base = new THREE.Vector3(x, groundHeight(x, z), z);
    const H = rngU.range(3.2, 5.5);
    const bend = new THREE.Vector3(rngU.range(-0.6, 0.6), 0, rngU.range(-0.6, 0.6));
    const pts = [];
    for (let i = 0; i <= 8; i++) { const s = i / 8; pts.push(base.clone().add(new THREE.Vector3(0, -0.3 + (H + 0.3) * s, 0)).addScaledVector(bend, s * s)); }
    barkGeos.push(taperTube(pts, pts.map((_, i) => 0.16 * (1 - 0.35 * i / 8) * (i === 0 ? 1.4 : 1)), { radial: 9 }));
    const crown = pts[8];
    const nF = rngU.int(14, 20);
    for (let k = 0; k < nF; k++) {
      const az = k * 2.39996 + rngU.range(-0.2, 0.2);
      const el = rngU.range(-0.25, 0.75);
      const d = new THREE.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el));
      const p = crown.clone();
      if (nearCam(p.clone().addScaledVector(d, 1.5), 1.4)) continue;
      const m = placeMatrix(p, d, new THREE.Vector3(0, 1, 0), rngU.range(-0.2, 0.2), rngU.range(2.2, 3.1));
      frondMats.push({ m, c: new THREE.Color().setHSL(rngU.range(0.2, 0.27), 0.6, rngU.range(0.1, 0.17), THREE.SRGBColorSpace) });
    }
  }

  // fern rosettes along the causeway, around trunks, at the temple foot and on tier ledges
  const fernSpots = [];
  for (let i = 0; i < Math.round(300 * density); i++) {
    const z = rngU.range(5.5, 40);
    const x = rngU.sign() * rngU.range(2.15, 9);
    fernSpots.push([x, groundHeight(x, z), z]);
  }
  for (let i = 0; i < Math.round(160 * density); i++) {
    const x = rngU.range(-40, 40), z = rngU.range(-5, 55);
    if (inFootprint(x, z, 0.5) || (Math.abs(x) < 2.2 && z > 2)) continue;
    if (z > 2.8 && z < 8 && Math.abs(x) < 5.2) continue; // front stair
    fernSpots.push([x, groundHeight(x, z), z]);
  }
  for (let i = 0; i < 30; i++) {
    const x = rngU.sign() * rngU.range(5.5, 16.2), z = rngU.range(3.3, 6.5);
    fernSpots.push([x, groundHeight(x, z), z]);
  }
  for (let i = 0; i < 22; i++) {
    const x = rngU.sign() * rngU.range(4, 14.5);
    fernSpots.push(i % 2 ? [x, 8.4, rngU.range(-4.2, -1.0)] : [x * 0.8, 13.3, rngU.range(-9.3, -5.6)]);
  }
  for (const [x, y, z] of fernSpots) {
    const n = rngU.int(6, 10);
    const sc = rngU.range(0.65, 1.35);
    for (let k = 0; k < n; k++) {
      const az = k * 2.39996 + rngU.range(0, 6.28);
      const el = rngU.range(0.1, 0.55);
      const d = new THREE.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el) * 0.4, Math.sin(az) * Math.cos(el));
      const p = new THREE.Vector3(x, y - 0.02, z);
      if (nearCam(p.clone().addScaledVector(d, 0.8 * sc).add(new THREE.Vector3(0, 0.5 * sc, 0)), 0.85)) continue;
      const m = placeMatrix(p, d, new THREE.Vector3(0, 1, 0), rngU.range(-0.25, 0.25), sc * rngU.range(0.8, 1.15));
      fernMats.push({ m, c: new THREE.Color().setHSL(rngU.range(0.2, 0.3), rngU.range(0.5, 0.75), rngU.range(0.09, 0.18), THREE.SRGBColorSpace) });
    }
  }

  // broadleaf (elephant-ear) clumps: petioles + big leaves
  const stemGeos = [];
  const bigLeafMats = [];
  for (let i = 0; i < Math.round(70 * density); i++) {
    let x = rngU.sign() * rngU.range(2.6, 12), z = rngU.range(6, 42);
    if (i % 3 === 0) { x = rngU.range(-30, 30); z = rngU.range(-2, 50); if (inFootprint(x, z, 1) || Math.abs(x) < 3) continue; }
    if (z > 2.8 && z < 8.2 && Math.abs(x) < 5.5) continue;
    const base = new THREE.Vector3(x, groundHeight(x, z), z);
    const n = rngU.int(3, 6);
    for (let k = 0; k < n; k++) {
      const az = rngU.range(0, 6.28);
      const h = rngU.range(0.5, 1.3);
      const d = new THREE.Vector3(Math.cos(az), 0, Math.sin(az));
      const top = base.clone().add(new THREE.Vector3(0, h, 0)).addScaledVector(d, h * 0.35);
      if (nearCam(top, 1.1)) continue;
      const pts = smoothCurve([base.clone().add(new THREE.Vector3(0, -0.05, 0)), base.clone().add(new THREE.Vector3(0, h * 0.6, 0)).addScaledVector(d, h * 0.1), top], 6);
      stemGeos.push(taperTube(pts, pts.map((_, j) => 0.022 - j * 0.002), { radial: 5 }));
      const ld = d.clone(); ld.y = rngU.range(-0.5, 0.15);
      const m = placeMatrix(top, ld, new THREE.Vector3(0, 1, 0), rngU.range(-0.3, 0.3), rngU.range(0.7, 1.25));
      bigLeafMats.push({ m, c: new THREE.Color().setHSL(rngU.range(0.24, 0.3), rngU.range(0.5, 0.7), rngU.range(0.12, 0.2), THREE.SRGBColorSpace) });
    }
  }

  // ------------------------------------------------------------------ lianas (swaying, no shadow)
  const lianaGeos = [];
  const rngL = rngRoot.fork(51);
  for (let i = 0; i < Math.round(90 * density); i++) {
    const a = rngL.pick(branchAnchors);
    if (!a || a.y < 10) continue;
    const hang = rngL.next() < 0.6;
    let pts, sway;
    if (hang) {
      const endY = Math.max(groundHeight(a.x, a.z) + rngL.range(0.4, 3.5), 0.4);
      const drift = new THREE.Vector3(rngL.range(-1, 1), 0, rngL.range(-1, 1));
      pts = [];
      for (let k = 0; k <= 14; k++) { const s = k / 14; pts.push(a.clone().lerp(new THREE.Vector3(a.x, endY, a.z), s).addScaledVector(drift, Math.sin(s * Math.PI) * 0.8)); }
      sway = pts.map((_, k) => k / 14);
    } else {
      const b = rngL.pick(branchAnchors);
      if (!b || a.distanceTo(b) > 16 || a.distanceTo(b) < 4) continue;
      const sag = a.distanceTo(b) * rngL.range(0.3, 0.6);
      pts = [];
      for (let k = 0; k <= 16; k++) { const s = k / 16; const p = a.clone().lerp(b, s); p.y -= sag * 4 * s * (1 - s); pts.push(p); }
      sway = pts.map((_, k) => Math.sin((k / 16) * Math.PI) * 0.6);
    }
    if (pts.some((p) => nearCam(p, 1.1) || blocked(p, ctx.solids, 0.2) || sunShaftHit(p, shafts, -0.3))) continue;
    lianaGeos.push(taperTube(pts, pts.map(() => rngL.range(0.025, 0.06)), { radial: 5, sway, phase: rngL.range(0, 6.28) }));
  }

  // strangler-fig roots poured over the left tiers (surface-following, offset by radius)
  const rootGeos = [];
  for (let k = 0; k < 9; k++) {
    const x = -11.8 + k * 0.45 + rngL.range(-0.15, 0.15);
    const r = rngL.range(0.07, 0.2);
    const xt = x * 0.84;
    const ctrl = [
      new THREE.Vector3(xt, 13 + r, -7.5),
      new THREE.Vector3(xt + 0.1, 13.3 + r, -4.6 + r),
      new THREE.Vector3(x * 0.95, 10.5, -4.85 + r),
      new THREE.Vector3(x, 8 + r, -4.6 + r),
      new THREE.Vector3(x - 0.2, 8.4 + r, 0.55 + r),
      new THREE.Vector3(x - 0.3, 6.5, 0.55 + r * 0.7),
      new THREE.Vector3(x - 0.2 + rngL.range(-0.4, 0.4), 2 + r, 0.2 + r),
      new THREE.Vector3(x + rngL.range(-0.5, 0.5), 2 + r, 3 + r),
      new THREE.Vector3(x + rngL.range(-0.6, 0.6), 0.3, 3 + r + 0.6),
      new THREE.Vector3(x + rngL.range(-0.8, 0.8), -0.4, 4.6),
    ];
    const pts = smoothCurve(ctrl, 40);
    rootGeos.push(taperTube(pts, pts.map((_, i) => r * (1.15 - 0.4 * i / 40)), { radial: 7 }));
  }

  // façade vines from the cornices (static, carrying small leaves)
  const vineGeos = [];
  const vineLeafMats = [];
  const vineStarts = [];
  for (let i = 0; i < 34; i++) {
    let x = rngL.sign() * rngL.range(3.0, 15.0);
    if (Math.abs(x) < 3.0) continue;
    vineStarts.push({ x, y: 8.05, z: 0.62, len: rngL.range(1.8, 5.6) });
  }
  for (let i = 0; i < 18; i++) vineStarts.push({ x: rngL.range(-11.5, 11.5), y: 12.75, z: -4.52, len: rngL.range(1.2, 3.6) });
  for (let i = 0; i < 10; i++) vineStarts.push({ x: rngL.range(-8.8, 8.8), y: 16.75, z: -9.52, len: rngL.range(1.0, 3.0) });
  for (const v of vineStarts) {
    const pts = [];
    const n = 10;
    for (let k = 0; k <= n; k++) {
      const s = k / n;
      pts.push(new THREE.Vector3(v.x + Math.sin(s * 3 + v.x) * 0.12, v.y - v.len * s, v.z + 0.04 + 0.08 * Math.sin(s * Math.PI)));
    }
    vineGeos.push(taperTube(pts, pts.map(() => 0.018), { radial: 4 }));
    for (let k = 1; k <= Math.floor(v.len / 0.16); k++) {
      const s = (k * 0.16) / v.len;
      const p = pts[0].clone().lerp(pts[n], s);
      p.x += Math.sin(s * 3 + v.x) * 0.12 + (k % 2 ? 0.03 : -0.03);
      p.z += 0.07;
      const dir = new THREE.Vector3(k % 2 ? 0.7 : -0.7, -0.6, rngL.range(0.2, 0.6));
      const m = placeMatrix(p, dir, new THREE.Vector3(0, 0, 1), rngL.range(-0.4, 0.4), rngL.range(0.13, 0.22));
      vineLeafMats.push({ m, c: new THREE.Color().setHSL(rngL.range(0.22, 0.3), 0.6, rngL.range(0.1, 0.18), THREE.SRGBColorSpace) });
    }
  }

  // ------------------------------------------------------------------ emit meshes
  const barkMesh = new THREE.Mesh(merge([...barkGeos, ...rootGeos]), mats.bark);
  barkMesh.castShadow = barkMesh.receiveShadow = true; barkMesh.name = 'wood';
  group.add(barkMesh);

  const lianaMesh = new THREE.Mesh(merge(lianaGeos), mats.liana);
  lianaMesh.receiveShadow = true; lianaMesh.name = 'lianas';
  group.add(lianaMesh);

  const vineMesh = new THREE.Mesh(merge([...vineGeos, ...stemGeos]), mats.stem);
  vineMesh.castShadow = vineMesh.receiveShadow = true; vineMesh.name = 'vines-stems';
  group.add(vineMesh);

  const instanced = (geo, mat, list, name, cast = true) => {
    const im = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach((l, i) => { im.setMatrixAt(i, l.m); im.setColorAt(i, l.c); });
    im.castShadow = cast; im.receiveShadow = true; im.name = name;
    group.add(im);
    return im;
  };
  instanced(leafG, mats.leaf, leafMats, 'canopy-leaves');
  instanced(leafGeometry({ segs: 7, width: 0.42, fold: 0.15, droop: 0.3, tip: 0.7 }), mats.leaf, bigLeafMats, 'broadleaf');
  instanced(leafGeometry({ segs: 4, width: 0.4, fold: 0.1, droop: 0.1 }), mats.leaf, vineLeafMats, 'vine-leaves');
  instanced(frondGeometry({ length: 1.3, pairs: 14, leaflet: 0.3 }), mats.leaf, frondMats, 'palm-fronds');
  instanced(frondGeometry({ length: 0.95, pairs: 13, leaflet: 0.2, rise: 1.1, droop: 1.25, rachis: 0.006 }), mats.leaf, fernMats, 'ferns');

  // ------------------------------------------------------------------ baked canopy density
  const W = 128, Hh = 136;
  const grid = new Float32Array(W * Hh);
  const tmp = new THREE.Vector3();
  for (const l of leafMats) {
    tmp.setFromMatrixPosition(l.m);
    if (tmp.y < 8) continue;
    const gx = Math.floor(tmp.x + 64), gz = Math.floor(tmp.z + 64);
    if (gx >= 0 && gx < W && gz >= 0 && gz < Hh) grid[gz * W + gx] += 1;
  }
  const blur = (src) => {
    const dst = new Float32Array(src.length);
    for (let z = 0; z < Hh; z++) for (let x = 0; x < W; x++) {
      let s = 0, c = 0;
      for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
        const xx = x + dx, zz = z + dz;
        if (xx < 0 || zz < 0 || xx >= W || zz >= Hh) continue;
        s += src[zz * W + xx]; c++;
      }
      dst[z * W + x] = s / c;
    }
    return dst;
  };
  const bl = blur(blur(grid));
  const data = new Uint8Array(W * Hh);
  for (let i = 0; i < bl.length; i++) data[i] = Math.round(255 * (1 - Math.exp(-bl[i] * 0.28)));
  const tex = new THREE.DataTexture(data, W, Hh, THREE.RedFormat, THREE.UnsignedByteType);
  tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
  G.uCanopyTex.value = tex;

  // ------------------------------------------------------------------ sky dome (sun aureole on the shared sun vector)
  const sky = new THREE.Mesh(new THREE.SphereGeometry(320, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uSunDir: G.uSunDir, uHorizon: { value: new THREE.Vector3(...PARAMS.sky.horizon) }, uZenith: { value: new THREE.Vector3(...PARAMS.sky.zenith) }, uSunColor: G.uSunColor },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }',
    fragmentShader: `uniform vec3 uSunDir, uHorizon, uZenith, uSunColor; varying vec3 vD;
      void main(){ vec3 d = normalize(vD); float h = clamp(d.y, 0.0, 1.0);
        vec3 c = mix(uHorizon, uZenith, pow(h, 0.6));
        float mu = max(dot(d, uSunDir), 0.0);
        c += uSunColor * (pow(mu, 12.0) * 1.6 + pow(mu, 400.0) * 40.0);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  sky.renderOrder = -10; sky.frustumCulled = false; sky.name = 'sky';
  group.add(sky);

  const stats = {
    trees: treeSpots.length, canopyLeaves: leafMats.length, ferns: fernMats.length, palmFronds: frondMats.length,
    broadleaves: bigLeafMats.length, lianas: lianaGeos.length, vineLeaves: vineLeafMats.length,
  };
  return { group, stats, sky };
}
