// 결 버즈 2 — procedural product geometry.
// Units: 1 scene unit = 1 cm. Y up. Case front faces +Z.
// Every visible part is a modelled surface (loft / superellipsoid shell / revolve),
// not an arrangement of primitives. Mating parts share datums from the contracts below.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const TAU = Math.PI * 2;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const spow = (x, p) => Math.sign(x) * Math.pow(Math.abs(x), p);
// ───────────────────────────── dimension contracts ─────────────────────────────
export const BUD = {
  R: 0.95,            // head radius (x / y)
  zScale: 0.92,       // head depth squash
  L: 2.55,            // stem length below head centre
  stemX: -0.30,       // stem axis offset (outer side, away from nozzle)
  stemA: [0.29, 0.325], // stem half-width  bottom → top
  stemB: [0.25, 0.285], // stem half-depth  bottom → top
  stemN: 2.25,        // stem superellipse exponent
  rb: 0.22,           // bottom end rounding
  neckK: 0.30,        // head/stem fillet width (smooth-union radius)
  goldY: -2.12,       // gold tip datum (local y)
  groove: 0.014, grooveW: 0.022,
  nozzleDir: new THREE.Vector3(0.80, 0.50, -0.25).normalize(),
  nozzleOffset: 0.80, // along nozzleDir from head centre
  grille: { dir: new THREE.Vector3(-0.80, 0.45, 0.20).normalize(), r: new THREE.Vector2(0.34, 0.16), depth: 0.016 },
  rings: 300, cols: 168,
};
{
  const g = BUD.grille;
  const ref = Math.abs(g.dir.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  g.t1 = new THREE.Vector3().crossVectors(ref, g.dir).normalize();
  g.t2 = new THREE.Vector3().crossVectors(g.dir, g.t1).normalize();
}

export const CASE = {
  A: 3.1, B: 2.3, C: 1.3,   // superellipsoid half extents (x, y, z); bottom pole at y = 0
  rExp: 2.4, tExp: 3.4,     // top-view / front-view exponents
  splitRel: 1.0,            // split plane height above centre
  gap: 0.012,               // half reveal gap
  wall: 0.11, chamfer: 0.022,
  lidDepth: 0.30, deckDepth: 0.11,
  cupR: 1.02, cupDepth: 1.6, budX: 1.42,
  cols: 160, baseRows: 110, lidRows: 70,
};
CASE.splitY = CASE.B + CASE.splitRel;
CASE.baseTopY = CASE.splitY - CASE.gap;
CASE.lidBottomY = CASE.splitY + CASE.gap;
CASE.deckY = CASE.baseTopY - CASE.deckDepth;
CASE.seatY = CASE.deckY - 0.35; // bud head centre when seated

export const PEDESTAL = { R: 3.9, H: 0.42, bevel: 0.06 };

// ───────────────────────────── mesh helpers ─────────────────────────────
// rings: array of arrays of Vector3 (length = cols, or 1 for a pole). Wrap-indexed, no seam duplicates.
function ringsToGeometry(rings) {
  const pos = [];
  const starts = [];
  for (const ring of rings) { starts.push(pos.length / 3); for (const p of ring) pos.push(p.x, p.y, p.z); }
  const idx = [];
  for (let i = 0; i < rings.length - 1; i++) {
    const A = rings[i], B = rings[i + 1], sa = starts[i], sb = starts[i + 1];
    if (A.length === 1 && B.length > 1) {
      const n = B.length; for (let j = 0; j < n; j++) idx.push(sa, sb + j, sb + (j + 1) % n);
    } else if (A.length > 1 && B.length === 1) {
      const n = A.length; for (let j = 0; j < n; j++) idx.push(sa + j, sb, sa + (j + 1) % n);
    } else {
      const n = A.length;
      for (let j = 0; j < n; j++) {
        const a = sa + j, b = sa + (j + 1) % n, c = sb + (j + 1) % n, d = sb + j;
        idx.push(a, d, b, b, d, c);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

// Orient faces so Σ area·n·hint > 0. For closed shells pass hint = (c) => c - centre (divergence test).
function orient(g, hint) {
  const p = g.attributes.position, ix = g.index.array;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), m = new THREE.Vector3();
  let s = 0;
  for (let i = 0; i < ix.length; i += 3) {
    a.fromBufferAttribute(p, ix[i]); b.fromBufferAttribute(p, ix[i + 1]); c.fromBufferAttribute(p, ix[i + 2]);
    m.copy(a).add(b).add(c).multiplyScalar(1 / 3);
    n.subVectors(b, a).cross(c.clone().sub(a));
    s += n.dot(hint(m));
  }
  if (s < 0) { for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.index.needsUpdate = true; }
  return g;
}

function finalize(g, hint, weld = false) {
  g.deleteAttribute('normal'); g.deleteAttribute('uv');
  if (weld) {
    g = mergeVertices(g, 1e-5);
    // drop triangles collapsed by welding (lathe poles on the axis)
    const ix = g.index.array, keep = [];
    for (let i = 0; i < ix.length; i += 3) { const a = ix[i], b = ix[i + 1], c = ix[i + 2]; if (a !== b && b !== c && a !== c) keep.push(a, b, c); }
    g.setIndex(keep);
  }
  orient(g, hint);
  g.computeVertexNormals();
  g.computeBoundingSphere(); g.computeBoundingBox();
  return g;
}

// resample a dense monotone parameter list by (weighted) arc length
function arcResample(samples, count, weightFn = () => 1) {
  // samples: [{t, p:[x,y]}]
  const acc = [0];
  for (let i = 1; i < samples.length; i++) {
    const [x0, y0] = samples[i - 1].p, [x1, y1] = samples[i].p;
    const w = 0.5 * (weightFn(samples[i - 1].t) + weightFn(samples[i].t));
    acc.push(acc[i - 1] + Math.hypot(x1 - x0, y1 - y0) * w);
  }
  const total = acc[acc.length - 1];
  const out = []; let k = 0;
  for (let i = 0; i < count; i++) {
    const target = total * i / (count - 1);
    while (k < acc.length - 2 && acc[k + 1] < target) k++;
    const f = (target - acc[k]) / Math.max(1e-12, acc[k + 1] - acc[k]);
    out.push(lerp(samples[k].t, samples[k + 1].t, clamp(f, 0, 1)));
  }
  return out;
}

// ───────────────────────────── earbud ─────────────────────────────
export function grilleE(d) { // d: unit direction from head centre
  const g = BUD.grille; const dg = d.dot(g.dir);
  if (dg <= 0.05) return 99;
  const u = d.dot(g.t1) / dg / g.r.x, v = d.dot(g.t2) / dg / g.r.y;
  return Math.hypot(u, v);
}

// Implicit body: smooth union of the head ellipsoid and a tapered superellipse stem with a rounded
// end, so the neck is a true fillet in every direction. Groove and grille recess are signed offsets.
function smin(a, b, k) { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return lerp(b, a, h) - k * h * (1 - h); }
const _d = new THREE.Vector3();
export function budSDF(x, y, z) {
  const { R, zScale, L, stemX, stemA, stemB, stemN, rb, goldY, groove, grooveW } = BUD;
  // head (ellipsoid, first-order distance)
  const hx = x / R, hy = y / R, hz = z / (R * zScale);
  const head = (Math.hypot(hx, hy, hz) - 1) * R * zScale;
  // stem
  const tl = clamp((y + L) / (L - 0.3), 0, 1);
  const a = lerp(stemA[0], stemA[1], tl) - rb * 0.5, b = lerp(stemB[0], stemB[1], tl) - rb * 0.5;
  const sx = Math.abs(x - stemX) / a, sz = Math.abs(z) / b;
  const d2 = (Math.pow(Math.pow(sx, stemN) + Math.pow(sz, stemN), 1 / stemN) - 1) * Math.min(a, b);
  const dy = Math.max((-L + rb * 0.5) - y, y - (-0.25));
  const stem = Math.hypot(Math.max(d2, 0), Math.max(dy, 0)) + Math.min(Math.max(d2, dy), 0) - rb * 0.5;
  let d = smin(head, stem, BUD.neckK);
  d += groove * Math.exp(-(((y - goldY) / grooveW) ** 2));
  if (y > -0.7) { // grille recess (direct topology, smooth ramp; shader owns the crisp edge)
    _d.set(x, y, z).normalize();
    const e = grilleE(_d);
    d += BUD.grille.depth * (1 - smoothstep(0.7, 1.05, e));
  }
  return d;
}
function rayRoot(cx, y, dx, dz, rMax = 1.6) {
  if (budSDF(cx, y, 0) >= 0) return 0;
  let lo = 0, hi = rMax;
  for (let it = 0; it < 44; it++) { const m = 0.5 * (lo + hi); if (budSDF(cx + dx * m, y, dz * m) < 0) lo = m; else hi = m; }
  return 0.5 * (lo + hi);
}
const sliceCentre = (y) => BUD.stemX * (1 - smoothstep(-1.05, -0.45, y));

function buildBudBody() {
  const { R, L, rings, cols } = BUD;
  // exact pole heights from the implicit surface
  let top = R, bot = -L;
  { let lo = 0, hi = R + 0.2; for (let i = 0; i < 50; i++) { const m = 0.5 * (lo + hi); if (budSDF(0, m, 0) < 0) lo = m; else hi = m; } top = lo; }
  { let lo = -L - 0.2, hi = -L + 0.5; for (let i = 0; i < 50; i++) { const m = 0.5 * (lo + hi); if (budSDF(BUD.stemX, m, 0) < 0) hi = m; else lo = m; } bot = hi; }
  const dense = [];
  const N = 2400;
  for (let i = 0; i <= N; i++) {
    const y = lerp(top, bot, i / N);
    const c = sliceCentre(y);
    const r = 0.5 * (rayRoot(c, y, 1, 0) + rayRoot(c, y, -1, 0));
    dense.push({ t: y, p: [r, y] });
  }
  const ys = arcResample(dense, rings, (y) => 1 + 2.0 * Math.exp(-(((y - BUD.goldY) / 0.07) ** 2)));
  const out = [];
  for (let i = 0; i < ys.length; i++) {
    const y = ys[i];
    if (i === 0) { out.push([new THREE.Vector3(0, top, 0)]); continue; }
    if (i === ys.length - 1) { out.push([new THREE.Vector3(BUD.stemX, bot, 0)]); continue; }
    const c = sliceCentre(y);
    const ring = [];
    for (let j = 0; j < cols; j++) {
      const th = TAU * j / cols, dx = Math.cos(th), dz = Math.sin(th);
      const r = rayRoot(c, y, dx, dz);
      ring.push(new THREE.Vector3(c + dx * r, y, dz * r));
    }
    out.push(ring);
  }
  const g = ringsToGeometry(out);
  const c = new THREE.Vector3(BUD.stemX * 0.4, -0.5, 0);
  return finalize(g, (m) => m.clone().sub(c));
}

function lathe(points, segments, hint, weld = true) {
  const g = new THREE.LatheGeometry(points.map(([r, h]) => new THREE.Vector2(r, h)), segments);
  return finalize(g, hint, weld);
}

function buildNozzle() {
  const prof = [[0, -0.30], [0.30, -0.30], [0.30, 0.40], [0.295, 0.44], [0.275, 0.465], [0.245, 0.472], [0.225, 0.466], [0.22, 0.45], [0, 0.45]];
  return lathe(prof, 72, (m) => m.clone().sub(new THREE.Vector3(0, 0.08, 0)));
}
function buildNozzleMesh() {
  const g = new THREE.CircleGeometry(0.221, 48);
  g.rotateX(-Math.PI / 2); g.translate(0, 0.452, 0);
  return finalize(g, () => new THREE.Vector3(0, 1, 0));
}
function buildEarTip() {
  // closed silicone section (outer dome → rolled lip → inner skirt → sleeve on the nozzle), revolved
  const prof = [
    [0.240, 0.520], [0.300, 0.526], [0.380, 0.512], [0.450, 0.472], [0.505, 0.410], [0.540, 0.330], [0.555, 0.240],
    [0.553, 0.160], [0.541, 0.105], [0.522, 0.078], [0.503, 0.082], [0.500, 0.130], [0.493, 0.220], [0.465, 0.310],
    [0.420, 0.380], [0.362, 0.420], [0.332, 0.428], [0.322, 0.400], [0.322, 0.160], [0.315, 0.140], [0.303, 0.146],
    [0.302, 0.460], [0.282, 0.500], [0.240, 0.520],
  ];
  const g = new THREE.LatheGeometry(prof.map(([r, h]) => new THREE.Vector2(r, h)), 80);
  return finalize(g, (m) => { // closed torus-like section: outward from the section's core ring
    const rr = Math.hypot(m.x, m.z) || 1; const core = new THREE.Vector3(m.x / rr * 0.42, 0.32, m.z / rr * 0.42);
    return m.clone().sub(core);
  }, true);
}

let _budGeo = null;
export function budGeometries() {
  if (!_budGeo) _budGeo = { body: buildBudBody(), nozzle: buildNozzle(), mesh: buildNozzleMesh(), tip: buildEarTip() };
  return _budGeo;
}

export function buildBud(mats, mirrored, name) {
  const geo = budGeometries();
  const root = new THREE.Group(); root.name = name;
  const inner = new THREE.Group(); // mirror lives here so the root quaternion stays a pure rotation
  if (mirrored) inner.scale.x = -1;
  root.add(inner);
  const body = new THREE.Mesh(geo.body, mats.budBody); body.name = `${name}:body`;
  const nozzleFrame = new THREE.Group();
  nozzleFrame.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), BUD.nozzleDir);
  nozzleFrame.position.copy(BUD.nozzleDir).multiplyScalar(BUD.nozzleOffset);
  const nozzle = new THREE.Mesh(geo.nozzle, mats.budPlain); nozzle.name = `${name}:nozzle`;
  const mesh = new THREE.Mesh(geo.mesh, mats.nozzleMesh); mesh.name = `${name}:nozzle-mesh`;
  const tip = new THREE.Mesh(geo.tip, mats.silicone); tip.name = `${name}:eartip`;
  nozzleFrame.add(nozzle, mesh, tip);
  inner.add(body, nozzleFrame);
  root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return root;
}

// ───────────────────────────── charging case ─────────────────────────────
function caseColumns() {
  const { rExp, cols } = CASE;
  const dense = [];
  for (let i = 0; i <= 4000; i++) {
    const u = TAU * i / 4000;
    dense.push({ t: u, p: [CASE.A * spow(Math.cos(u), 2 / rExp), CASE.C * spow(Math.sin(u), 2 / rExp)] });
  }
  const us = arcResample(dense, cols + 1).slice(0, cols);
  return us.map((u) => [spow(Math.cos(u), 2 / rExp), spow(Math.sin(u), 2 / rExp)]);
}
const yRelOfV = (v) => CASE.B * spow(Math.sin(v), 2 / CASE.tExp);
const sOfV = (v) => Math.pow(Math.max(0, Math.cos(v)), 2 / CASE.tExp);
const vOfYRel = (yr) => Math.asin(clamp(spow(yr / CASE.B, CASE.tExp / 2), -1, 1));

function contourAt(cu, s, y) { return cu.map(([cx, cz]) => new THREE.Vector3(CASE.A * s * cx, y, CASE.C * s * cz)); }
function offsetContour(ring, d) { // inward offset along 2D normals (convex contour)
  const n = ring.length;
  return ring.map((p, j) => {
    const a = ring[(j - 1 + n) % n], b = ring[(j + 1) % n];
    const tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1;
    const nx = tz / l, nz = -tx / l; // outward for CCW-in-(x,z) contour; sign fixed below
    const sgn = (nx * p.x + nz * p.z) >= 0 ? 1 : -1;
    return new THREE.Vector3(p.x - sgn * nx * d, p.y, p.z - sgn * nz * d);
  });
}
function shellRows(v0, v1, count) {
  const dense = [];
  for (let i = 0; i <= 3000; i++) { const v = lerp(v0, v1, i / 3000); dense.push({ t: v, p: [CASE.A * sOfV(v), yRelOfV(v)] }); }
  return arcResample(dense, count);
}

export function buildCase(mats) {
  const { B, gap, wall, chamfer, lidDepth, cupR, cupDepth, budX, baseRows, lidRows } = CASE;
  const cu = caseColumns();
  const centre = new THREE.Vector3(0, B, 0);
  const outward = (m) => m.clone().sub(centre);
  const up = () => new THREE.Vector3(0, 1, 0), down = () => new THREE.Vector3(0, -1, 0);
  const inward = (m) => new THREE.Vector3(-m.x, 0, -m.z);

  const group = new THREE.Group(); group.name = 'case';
  const base = new THREE.Group(); base.name = 'case:base';
  const lidPivot = new THREE.Group(); lidPivot.name = 'case:lid-pivot';
  group.add(base, lidPivot);

  // ── base outer shell: bottom pole → (baseTop − chamfer)
  const yTopB = CASE.baseTopY, yOB = yTopB - chamfer;
  const vB0 = -Math.PI / 2, vB1 = vOfYRel(yOB - B);
  const rowsB = shellRows(vB0, vB1, baseRows);
  const ringsB = rowsB.map((v, i) => i === 0 ? [new THREE.Vector3(0, 0, 0)] : contourAt(cu, sOfV(v), B + yRelOfV(v)));
  const baseOuter = finalize(ringsToGeometry(ringsB), outward);
  const edgeB = ringsB[ringsB.length - 1];
  const edgeBTop = edgeB.map((p) => new THREE.Vector3(p.x, yTopB, p.z));
  const chB = offsetContour(edgeBTop, chamfer);
  const wallB = offsetContour(edgeBTop, wall);
  const baseRim = finalize(ringsToGeometry([edgeB, chB, wallB]), up);
  const wallBDeck = wallB.map((p) => new THREE.Vector3(p.x, CASE.deckY, p.z));
  const baseInner = finalize(ringsToGeometry([wallB, wallBDeck]), inward);
  // deck with two real apertures
  const shape = new THREE.Shape(wallBDeck.map((p) => new THREE.Vector2(p.x, -p.z)));
  const holeSeg = 72;
  for (const sx of [-budX, budX]) {
    const pts = [];
    for (let k = 0; k < holeSeg; k++) { const ph = TAU * k / holeSeg; pts.push(new THREE.Vector2(sx + cupR * Math.sin(ph), -(cupR * Math.cos(ph)))); }
    shape.holes.push(new THREE.Path(pts));
  }
  const deckG = new THREE.ShapeGeometry(shape); deckG.rotateX(-Math.PI / 2); deckG.translate(0, CASE.deckY, 0);
  const deck = finalize(deckG, up);
  const cupProf = []; for (let i = 0; i <= 24; i++) { const ph = (i / 24) * Math.PI / 2; cupProf.push([cupR * Math.cos(ph), -cupDepth * Math.sin(ph)]); }
  const cupG = lathe(cupProf, holeSeg, (m) => new THREE.Vector3(-m.x, -m.y, -m.z)); // normals face into the bowl
  const addMesh = (parent, geo, mat, name) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  addMesh(base, baseOuter, mats.caseShell, 'case:base-outer');
  addMesh(base, baseRim, mats.caseShell, 'case:base-rim');
  addMesh(base, baseInner, mats.caseInterior, 'case:base-inner-wall');
  addMesh(base, deck, mats.caseInterior, 'case:deck');
  for (const sx of [-budX, budX]) { const c = addMesh(base, cupG, mats.caseInterior, `case:cup${sx < 0 ? 'L' : 'R'}`); c.position.set(sx, CASE.deckY, 0); }

  // LED window on the front face, at shell centre height
  const ledY = B + 0.05;
  const ledZ = CASE.C * sOfV(vOfYRel(0.05)) * 1.0;
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.06, 24, 12), mats.led);
  led.scale.set(1, 1, 0.25); led.position.set(0, ledY, ledZ - 0.008); led.name = 'case:led';
  base.add(led);

  // ── lid shell: (lidBottom + chamfer) → top pole, then rim, inner wall and underside
  const yBotL = CASE.lidBottomY, yOL = yBotL + chamfer;
  const vL0 = vOfYRel(yOL - B), vL1 = Math.PI / 2;
  const rowsL = shellRows(vL0, vL1, lidRows);
  const ringsL = rowsL.map((v, i) => i === rowsL.length - 1 ? [new THREE.Vector3(0, 2 * B, 0)] : contourAt(cu, sOfV(v), B + yRelOfV(v)));
  const lidOuter = finalize(ringsToGeometry(ringsL), outward);
  const edgeL = ringsL[0];
  const edgeLBot = edgeL.map((p) => new THREE.Vector3(p.x, yBotL, p.z));
  const chL = offsetContour(edgeLBot, chamfer), wallL = offsetContour(edgeLBot, wall);
  const lidRim = finalize(ringsToGeometry([edgeL, chL, wallL]), down);
  const wallLTop = wallL.map((p) => new THREE.Vector3(p.x, yBotL + lidDepth, p.z));
  const lidInner = finalize(ringsToGeometry([wallL, wallLTop]), inward);
  const lidCap = finalize(ringsToGeometry([wallLTop, [new THREE.Vector3(0, yBotL + lidDepth, 0)]]), down);

  const hingeZ = -CASE.C * sOfV(vOfYRel(CASE.splitRel)) + 0.02;
  lidPivot.position.set(0, CASE.splitY, hingeZ);
  const lid = new THREE.Group(); lid.name = 'case:lid'; lid.position.set(0, -CASE.splitY, -hingeZ);
  lidPivot.add(lid);
  addMesh(lid, lidOuter, mats.caseShell, 'case:lid-outer');
  addMesh(lid, lidRim, mats.caseShell, 'case:lid-rim');
  addMesh(lid, lidInner, mats.caseInterior, 'case:lid-inner-wall');
  addMesh(lid, lidCap, mats.caseInterior, 'case:lid-underside');
  // hinge knuckle: champagne barrel spanning the back reveal, seated half in base and lid
  const hinge = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 1.1, 6, 24), mats.hinge);
  hinge.rotation.z = Math.PI / 2; hinge.position.set(0, CASE.splitY, hingeZ + 0.035); hinge.name = 'case:hinge';
  group.add(hinge);

  return { group, base, lidPivot, led };
}

// ───────────────────────────── pedestal ─────────────────────────────
export function buildPedestal(mats) {
  const { R, H, bevel } = PEDESTAL;
  const arc = (cx, cy, r, a0, a1, n) => { const o = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return o; };
  const topProf = [[0, 0], [R * 0.5, 0], ...arc(R - bevel, -bevel, bevel, Math.PI / 2, Math.PI * 0.25, 5)];
  const ringProf = [...arc(R - bevel, -bevel, bevel, Math.PI * 0.25, 0, 5), [R, -H * 0.5], ...arc(R - bevel, -H + bevel, bevel, 0, -Math.PI / 2, 6), [0, -H]];
  const g = new THREE.Group(); g.name = 'pedestal';
  const top = new THREE.Mesh(lathe(topProf, 160, () => new THREE.Vector3(0, 1, 0)), mats.pedestalTop);
  const side = new THREE.Mesh(lathe(ringProf, 160, (m) => new THREE.Vector3(m.x, 0, m.z)), mats.pedestalSide);
  top.name = 'pedestal:top'; side.name = 'pedestal:band';
  for (const m of [top, side]) { m.castShadow = true; m.receiveShadow = true; g.add(m); }
  return g;
}

// ───────────────────────────── geometry audit (console) ─────────────────────────────
// Topology gate for the closed shells: open / non-manifold edge counts and signed volume.
export function auditClosed(geo) {
  const ix = geo.index.array, p = geo.attributes.position;
  const edges = new Map();
  for (let i = 0; i < ix.length; i += 3) for (let e = 0; e < 3; e++) {
    const a = ix[i + e], b = ix[i + (e + 1) % 3]; const k = a < b ? `${a}_${b}` : `${b}_${a}`;
    edges.set(k, (edges.get(k) || 0) + 1);
  }
  let open = 0, nonManifold = 0; for (const c of edges.values()) { if (c === 1) open++; else if (c > 2) nonManifold++; }
  let vol = 0; const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < ix.length; i += 3) { a.fromBufferAttribute(p, ix[i]); b.fromBufferAttribute(p, ix[i + 1]); c.fromBufferAttribute(p, ix[i + 2]); vol += a.dot(b.clone().cross(c)) / 6; }
  return { triangles: ix.length / 3, open, nonManifold, volume: +vol.toFixed(4) };
}
