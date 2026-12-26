// Treasure chamber dressing: golden idol on the pedestal, coin heaps (solid gold body + real
// instanced coins resting on the heap surface), chests, ingots, goblets, gems, crown
// and six bronze braziers. All metal uses the interior radiance probe (PMREM) as reflection.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LAYOUT } from './temple.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

function lathe(profile, seg = 32) {
  return new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), seg);
}

function idolGeometry() {
  const parts = [];
  const add = (g, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1]) => {
    const m = new THREE.Matrix4().compose(V(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), V(...scl));
    g.applyMatrix4(m);
    parts.push(g.index ? g.toNonIndexed() : g);
  };
  const strip = (g) => { g.deleteAttribute('uv'); return g; };
  // plinth
  add(strip(new RoundedBoxGeometry(0.72, 0.16, 0.56, 3, 0.025)), [0, 0.08, 0]);
  add(strip(new RoundedBoxGeometry(0.62, 0.06, 0.48, 2, 0.015)), [0, 0.19, 0]);
  // seated body (lathe torso)
  add(strip(lathe([[0.0, 0.2], [0.25, 0.21], [0.26, 0.3], [0.22, 0.4], [0.25, 0.5], [0.29, 0.57], [0.27, 0.61], [0.12, 0.65], [0.08, 0.7], [0.0, 0.71]], 28)), [0, 0, -0.02], [0, 0, 0], [1.08, 1, 0.7]);
  // belt and loincloth panel
  add(strip(new THREE.TorusGeometry(0.235, 0.022, 8, 32)), [0, 0.4, -0.02], [Math.PI / 2, 0, 0], [1.08, 0.7, 1]);
  add(strip(new RoundedBoxGeometry(0.16, 0.2, 0.03, 2, 0.01)), [0, 0.3, 0.2]);
  // crossed legs
  add(strip(new THREE.CapsuleGeometry(0.075, 0.34, 6, 12)), [0, 0.27, 0.13], [0, 0, Math.PI / 2 - 0.25]);
  add(strip(new THREE.CapsuleGeometry(0.075, 0.34, 6, 12)), [0, 0.27, 0.16], [0, 0, -Math.PI / 2 + 0.25]);
  // arms resting on knees
  for (const s of [-1, 1]) {
    add(strip(new THREE.CapsuleGeometry(0.05, 0.22, 6, 10)), [s * 0.24, 0.47, 0.03], [0.35, 0, s * 0.25]);
    add(strip(new THREE.CapsuleGeometry(0.045, 0.2, 6, 10)), [s * 0.2, 0.34, 0.16], [1.25, 0, s * -0.3]);
    add(strip(new THREE.SphereGeometry(0.05, 12, 8)), [s * 0.16, 0.31, 0.26]);
  }
  // pectoral collar
  add(strip(new THREE.TorusGeometry(0.17, 0.028, 8, 28, Math.PI)), [0, 0.6, 0.06], [Math.PI / 2 + 0.5, 0, Math.PI]);
  // head
  add(strip(new RoundedBoxGeometry(0.3, 0.32, 0.27, 4, 0.06)), [0, 0.82, 0.0]);           // block head (mask-like)
  add(strip(new RoundedBoxGeometry(0.22, 0.08, 0.06, 2, 0.02)), [0, 0.705, 0.115]);        // jaw
  add(strip(new RoundedBoxGeometry(0.06, 0.1, 0.06, 2, 0.02)), [0, 0.8, 0.15]);            // nose
  add(strip(new RoundedBoxGeometry(0.15, 0.025, 0.03, 2, 0.01)), [0, 0.735, 0.15]);        // lips
  add(strip(new RoundedBoxGeometry(0.26, 0.035, 0.05, 2, 0.012)), [0, 0.87, 0.135]);       // brow ridge
  for (const s of [-1, 1]) {
    add(strip(new RoundedBoxGeometry(0.075, 0.05, 0.03, 2, 0.012)), [s * 0.065, 0.83, 0.13]); // eye sockets
    add(strip(new THREE.TorusGeometry(0.055, 0.02, 8, 18)), [s * 0.165, 0.8, 0.0], [0, Math.PI / 2, 0]); // ear spools
    add(strip(new RoundedBoxGeometry(0.05, 0.2, 0.08, 2, 0.02)), [s * 0.165, 0.68, 0.0]);   // ear flaps
  }
  // headdress band + feather fan
  add(strip(new RoundedBoxGeometry(0.34, 0.07, 0.3, 2, 0.02)), [0, 0.98, 0.0]);           // headband
  for (let i = 0; i < 11; i++) {
    const a = -1.25 + (2.5 * i) / 10;
    const f = new RoundedBoxGeometry(0.075, 0.46, 0.022, 2, 0.01);
    f.translate(0, 0.23, 0);
    const m = new THREE.Matrix4().makeRotationZ(-a);
    f.applyMatrix4(m);
    f.applyMatrix4(new THREE.Matrix4().makeRotationX(-0.25));
    f.translate(0, 0.98, -0.12);
    strip(f);
    parts.push(f.index ? f.toNonIndexed() : f);
  }
  add(strip(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 24)), [0, 0.99, 0.155], [Math.PI / 2, 0, 0]); // forehead disc
  return mergeGeometries(parts);
}

function coinHeapBody(R, H, rng) {
  const g = lathe([[0, H], [R * 0.25, H * 0.93], [R * 0.5, H * 0.72], [R * 0.75, H * 0.4], [R * 0.92, H * 0.12], [R * 1.02, -0.02], [R * 0.9, -0.05]], 40);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = p.getY(i);
    const n = Math.sin(x * 7.1 + z * 3.3) * 0.5 + Math.sin(z * 8.7 - x * 2.1) * 0.5;
    if (y > 0.01) p.setY(i, y + n * 0.03 * Math.min(1, y / H * 3));
  }
  g.computeVertexNormals();
  return g;
}

const heapSurface = (R, H, r) => (r >= R ? 0 : H * Math.pow(1 - r / R, 1.25) * (r < R * 0.25 ? 1 : 1));

export function buildTreasure(mats, rng, envMap) {
  const group = new THREE.Group();
  group.name = 'treasure';
  const gold = mats.gold, goldPile = mats.goldPile;
  const F = LAYOUT.roomFloor;

  // ---- idol on the pedestal (pedestal top at y = -0.5)
  const idol = new THREE.Mesh(idolGeometry(), gold);
  idol.position.set(0, -0.5, -36);
  idol.castShadow = idol.receiveShadow = true; idol.name = 'idol';
  group.add(idol);
  const eyes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.026, 14, 10), mats.emerald, 2);
  [-1, 1].forEach((s, i) => eyes.setMatrixAt(i, new THREE.Matrix4().makeTranslation(s * 0.065, -0.5 + 0.83, -36 + 0.148)));
  group.add(eyes);
  const ruby = new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), mats.ruby);
  ruby.position.set(0, -0.5 + 0.99, -36 + 0.172); ruby.scale.set(1, 1.2, 0.6);
  group.add(ruby);

  // ---- heaps (centre, radius, height, base y)
  const heaps = [
    [-2.2, F, -31.9, 1.25, 0.62], [2.5, F, -32.3, 1.5, 0.78], [-3.7, F, -36.6, 1.35, 0.85], [3.8, F, -37.2, 1.6, 0.95],
    [0.2, F, -40.4, 2.2, 1.15], [-1.9, -2.0, -34.0, 0.55, 0.26], [1.6, F, -32.6, 0.8, 0.5], [5.6, F, -33.5, 0.9, 0.4],
    [-6.2, F, -42.4, 1.0, 0.45],
  ];
  const coins = [];
  const gems = [];
  const bodies = [];
  for (const [x, y, z, R, H] of heaps) {
    const g = coinHeapBody(R, H, rng);
    g.translate(x, y, z);
    bodies.push(g);
    const n = Math.round(R * R * 950);
    for (let i = 0; i < n; i++) {
      const a = rng.range(0, Math.PI * 2);
      const r = R * 1.02 * Math.sqrt(rng.next());
      const hy = heapSurface(R, H, r);
      const slope = H * 1.25 / R * Math.pow(Math.max(0, 1 - r / R), 0.25);
      const nrm = V(Math.cos(a) * slope, 1, Math.sin(a) * slope).normalize();
      coins.push({ p: V(x + Math.cos(a) * r, y + hy + 0.004, z + Math.sin(a) * r), n: nrm });
    }
    for (let i = 0; i < Math.round(R * 5); i++) {
      const a = rng.range(0, Math.PI * 2), r = R * 0.85 * Math.sqrt(rng.next());
      gems.push(V(x + Math.cos(a) * r, y + heapSurface(R, H, r) + 0.02, z + Math.sin(a) * r));
    }
  }
  // scattered coins on the dais treads and floor (spill)
  for (let i = 0; i < 900; i++) {
    const a = rng.range(0, Math.PI * 2), r = rng.range(0.55, 5.2);
    const x = Math.cos(a) * r, z = -36 + Math.sin(a) * r;
    let y = F;
    if (Math.abs(x) < 1.6 && z > -37.6 && z < -34.4) y = -1.6;
    else if (Math.abs(x) < 2.3 && z > -38.3 && z < -33.7) y = -2.0;
    else if (Math.abs(x) < 3 && z > -39 && z < -33) y = -2.4;
    if (Math.abs(x) < 0.55 && Math.abs(z + 36) < 0.55) continue;
    coins.push({ p: V(x, y + 0.003, z), n: V(rng.range(-0.08, 0.08), 1, rng.range(-0.08, 0.08)).normalize() });
  }
  const heapMesh = new THREE.Mesh(mergeGeometries(bodies), goldPile);
  heapMesh.castShadow = heapMesh.receiveShadow = true; heapMesh.name = 'coin-heaps';
  group.add(heapMesh);

  const coinGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.006, 10, 1);
  const coinMesh = new THREE.InstancedMesh(coinGeo, gold, coins.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V(0, 1, 0);
  coins.forEach((c, i) => {
    const tilt = V(rng.range(-0.45, 0.45), 0, rng.range(-0.45, 0.45));
    const n = c.n.clone().add(tilt).normalize();
    q.setFromUnitVectors(up, n);
    q.multiply(new THREE.Quaternion().setFromAxisAngle(up, rng.range(0, 6.28)));
    m4.compose(c.p, q, V(1, 1, 1));
    coinMesh.setMatrixAt(i, m4);
  });
  coinMesh.castShadow = true; coinMesh.receiveShadow = true; coinMesh.name = 'coins';
  group.add(coinMesh);

  // gems
  const gemGeo = new THREE.OctahedronGeometry(0.026, 0);
  const gemSets = [mats.ruby, mats.emerald, mats.sapphire];
  gemSets.forEach((mat, k) => {
    const list = gems.filter((_, i) => i % 3 === k);
    const im = new THREE.InstancedMesh(gemGeo, mat, list.length);
    list.forEach((p, i) => {
      q.setFromEuler(new THREE.Euler(rng.range(0, 3), rng.range(0, 3), 0));
      m4.compose(p, q, V(1, rng.range(0.8, 1.4), 1).multiplyScalar(rng.range(0.7, 1.4)));
      im.setMatrixAt(i, m4);
    });
    group.add(im);
  });

  // ---- chests (wood with gold straps; lids hinged open, overflowing)
  const chest = (x, z, yaw, lidOpen) => {
    const c = new THREE.Group();
    const body = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.55, 0.66, 2, 0.03), mats.wood);
    body.position.y = 0.275; c.add(body);
    for (const sx of [-0.38, 0, 0.38]) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.565, 0.675), gold);
      band.position.set(sx, 0.2825, 0); c.add(band);
    }
    const fill = new THREE.Mesh(coinHeapBody(0.5, 0.22, rng), goldPile);
    fill.scale.set(1.05, 1, 0.62); fill.position.y = 0.5; c.add(fill);
    const lid = new THREE.Group();
    const lidMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 1.1, 18, 1, false, 0, Math.PI), mats.wood);
    lidMesh.rotation.z = Math.PI / 2; lidMesh.rotation.y = 0; lidMesh.position.z = 0.33;
    lid.add(lidMesh);
    lid.position.set(0, 0.55, -0.33);
    lid.rotation.x = -lidOpen;
    c.add(lid);
    c.position.set(x, F, z); c.rotation.y = yaw;
    c.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
    group.add(c);
  };
  chest(-3.9, -32.6, 0.5, 1.9);
  chest(2.9, -41.4, -0.6, 2.1);
  chest(6.5, -38.1, -1.4, 1.7);

  // ---- ingot stack
  const ingot = new RoundedBoxGeometry(0.26, 0.075, 0.12, 2, 0.015);
  const ingots = [];
  for (let layer = 0; layer < 4; layer++) {
    for (let i = 0; i < 4 - layer; i++) for (let j = 0; j < 2; j++) {
      ingots.push(V(4.0 + (i - (3 - layer) / 2) * 0.28, F + 0.0375 + layer * 0.075, -34.6 + j * 0.14 + (layer % 2) * 0.0));
    }
  }
  const ingMesh = new THREE.InstancedMesh(ingot, gold, ingots.length);
  ingots.forEach((p, i) => { q.setFromAxisAngle(up, 0.35); m4.compose(p, q, V(1, 1, 1)); ingMesh.setMatrixAt(i, m4); });
  ingMesh.castShadow = ingMesh.receiveShadow = true;
  group.add(ingMesh);

  // ---- goblets, crown, shield
  const gobletG = lathe([[0, 0], [0.07, 0.0], [0.075, 0.012], [0.02, 0.03], [0.015, 0.12], [0.03, 0.14], [0.065, 0.17], [0.075, 0.25], [0.068, 0.25], [0.058, 0.18], [0.0, 0.16]], 24);
  const goblets = [[-1.0, -1.6, -35.0, 0], [1.1, -1.6, -36.9, 0], [-2.0, -2.0, -37.6, 0], [1.9, -2.4, -33.5, 1.4], [-0.8, F + 0.02, -31.0, 1.5]];
  for (const [x, y, z, tip] of goblets) {
    const g = new THREE.Mesh(gobletG, gold);
    g.position.set(x, y, z); g.rotation.set(tip, rng.range(0, 6), 0);
    if (tip) g.position.y += 0.07;
    g.castShadow = g.receiveShadow = true; group.add(g);
  }
  const crown = new THREE.Group();
  crown.add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.15, 0.09, 28, 1, true), gold));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 8), gold);
    sp.position.set(Math.cos(a) * 0.155, 0.1, Math.sin(a) * 0.155); crown.add(sp);
    const gm = new THREE.Mesh(gemGeo, i % 2 ? mats.ruby : mats.sapphire);
    gm.position.set(Math.cos(a) * 0.165, 0.0, Math.sin(a) * 0.165); gm.scale.setScalar(0.6); crown.add(gm);
  }
  crown.position.set(0.3, F + 1.12, -40.4); crown.rotation.set(0.15, 0.4, -0.1);
  crown.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  group.add(crown);

  // ---- braziers: stone column, bronze bowl with coals
  const brazierPos = [[-4.6, -31.2], [4.6, -31.2], [-5.4, -36.0], [5.4, -36.0], [-4.6, -40.8], [4.6, -40.8]];
  const bowl = lathe([[0.0, 0.0], [0.12, 0.0], [0.18, 0.06], [0.42, 0.22], [0.47, 0.32], [0.43, 0.32], [0.38, 0.25], [0.0, 0.2]], 28);
  const braziers = [];
  for (const [x, z] of brazierPos) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.24, 0.95, 14), mats.fine);
    col.position.set(x, F + 0.475, z);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.16, 16), mats.fine);
    foot.position.set(x, F + 0.08, z);
    const b = new THREE.Mesh(bowl, mats.bronze);
    b.position.set(x, F + 0.95, z);
    const coal = new THREE.Mesh(new THREE.CircleGeometry(0.38, 20), mats.coal.clone());
    coal.rotation.x = -Math.PI / 2; coal.position.set(x, F + 0.95 + 0.27, z);
    for (const o of [col, foot, b]) { o.castShadow = o.receiveShadow = true; group.add(o); }
    group.add(coal);
    braziers.push({ pos: V(x, F + 0.95 + 0.3, z), coal });
  }

  const stats = { coins: coins.length, gems: gems.length, heaps: heaps.length };
  return { group, braziers, stats, idol };
}
