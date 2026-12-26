// Stepped jungle temple. Massing is a set of solid tiers; the portal, corbel-vaulted corridor,
// descending stair, landing, treasure chamber, corbel vault and skylight shaft are voids cut
// through every layer (full-thickness reveals, no backing wall left inside an opening).
import * as THREE from 'three';
import { B, carve, boxesToGeometry, boxGeo, merge } from './geom.js';

export const LAYOUT = {
  floorCorr: 2.0,
  corrEnd: -16,
  stairSteps: 16,
  tread: 0.5,
  rise: 0.3,
  roomFloor: -2.8,
  room: B([-9, -2.8, -44], [9, 4.2, -26]),
  idol: new THREE.Vector3(0, 0.0, -36),
  shaftTop: new THREE.Vector3(-2.64, 7.88, -33.52),
};

export function templeSolids() {
  return [
    B([-17, 0, -48], [17, 2, 3]),     // T0 platform
    B([-15, 2, -46], [15, 8, 0]),     // T1 (portal face at z = 0)
    B([-12, 8, -42], [12, 13, -5]),   // T2
    B([-9, 13, -37], [9, 17, -10]),   // T3
    B([-5, 17, -31], [5, 21, -15]),   // T4 shrine
    B([-17, -8, -48], [17, 0, -12]),  // bedrock below the rear
  ];
}

export function templeVoids() {
  const v = [];
  // portal + corridor with a three-course corbel vault (stepped arch also reads on the façade)
  v.push(B([-1.8, 2, -16.01], [1.8, 6.2, 0.6]));
  v.push(B([-1.3, 6.2, -16.01], [1.3, 6.8, 0.6]));
  v.push(B([-0.8, 6.8, -16.01], [0.8, 7.3, 0.6]));
  // descending stair: one void per tread gives real treads, risers and a stepped ceiling
  for (let i = 0; i < LAYOUT.stairSteps; i++) {
    const z0 = LAYOUT.corrEnd - LAYOUT.tread * i;
    const z1 = z0 - LAYOUT.tread;
    const fl = LAYOUT.floorCorr - LAYOUT.rise * (i + 1);
    v.push(B([-1.6, fl, z1], [1.6, fl + 4.4, z0 + 0.001]));
  }
  // landing / chamber doorway
  v.push(B([-1.6, -2.8, -26.3], [1.6, 1.6, -23.5]));
  // chamber + corbel vault + skylight shaft (aligned with the sun vector toward the idol)
  v.push(LAYOUT.room);
  v.push(B([-7.5, 4.2, -42.5], [7.5, 5.2, -27.5]));
  v.push(B([-5.5, 5.2, -41], [5.5, 6.1, -29]));
  v.push(B([-3.5, 6.1, -39.5], [3.5, 6.9, -30.5]));
  v.push(B([-3.44, 6.85, -34.32], [-1.84, 7.9, -32.72]));
  // shrine doorway recess on top
  v.push(B([-1.0, 17, -15.6], [1.0, 19.6, -14.4]));
  return v;
}

export function stairFloorAt(z) {
  if (z > LAYOUT.corrEnd) return LAYOUT.floorCorr;
  const i = Math.ceil((LAYOUT.corrEnd - z) / LAYOUT.tread - 1e-6);
  if (i > LAYOUT.stairSteps) return LAYOUT.roomFloor;
  return LAYOUT.floorCorr - LAYOUT.rise * Math.max(1, i);
}

export function buildTemple(mats, rng) {
  const group = new THREE.Group();
  group.name = 'temple';
  const voids = templeVoids();
  const pieces = carve(templeSolids(), voids);

  const massing = new THREE.Mesh(boxesToGeometry(pieces), mats.stone);
  massing.castShadow = massing.receiveShadow = true;
  massing.name = 'temple-massing';
  group.add(massing);

  const stone = [], carved = [], fine = [];

  // ---- exterior: front stair, cheek walls, jambs, frieze, panels, cornices, roof comb
  for (let k = 0; k < 9; k++) {
    const top = 1.8 - 0.2 * k;
    stone.push(B([-4, -0.6, 3 + 0.5 * k], [4, top, 3.5 + 0.5 * k]));
    stone.push(B([4, -0.6, 3 + 0.5 * k], [4.9, top + 0.45, 3.5 + 0.5 * k]));
    stone.push(B([-4.9, -0.6, 3 + 0.5 * k], [-4, top + 0.45, 3.5 + 0.5 * k]));
  }
  fine.push(B([1.8, 2, 0], [2.7, 6.2, 0.4]), B([-2.7, 2, 0], [-1.8, 6.2, 0.4]));
  carved.push(B([-8, 7.35, 0], [8, 8.0, 0.3]));
  carved.push(B([3.2, 2.6, 0], [7.8, 6.6, 0.18]), B([-7.8, 2.6, 0], [-3.2, 6.6, 0.18]));
  carved.push(B([9.0, 3.0, 0], [13.6, 6.6, 0.14]), B([-13.6, 3.0, 0], [-9.0, 6.6, 0.14]));
  stone.push(B([-15.4, 8.0, -0.3], [15.4, 8.4, 0.55]));
  stone.push(B([-12.3, 12.7, -5.0], [12.3, 13.3, -4.6]));
  stone.push(B([-9.3, 16.7, -10.0], [9.3, 17.3, -9.6]));
  stone.push(B([-5.3, 20.7, -15.0], [5.3, 21.3, -14.6]));
  carved.push(B([-11.2, 9.0, -5.0], [11.2, 12.2, -4.85]));
  carved.push(B([-8.2, 13.8, -10.0], [8.2, 16.2, -9.85]));
  carved.push(B([-3.6, 21, -24.0], [3.6, 24.2, -22.8]));
  // ---- corridor: pilasters + stone cross-beams + glyph panels
  for (let i = 0; i < 5; i++) {
    const zc = -2.5 - 3 * i;
    fine.push(B([1.5, 2, zc - 0.3], [1.8, 5.9, zc + 0.3]), B([-1.8, 2, zc - 0.3], [-1.5, 5.9, zc + 0.3]));
    stone.push(B([-1.8, 5.9, zc - 0.35], [1.8, 6.2, zc + 0.35]));
    if (i < 4) {
      const za = zc - 0.55, zb = zc - 2.45;
      carved.push(B([1.72, 3.0, zb], [1.8, 5.2, za]), B([-1.8, 3.0, zb], [-1.72, 5.2, za]));
    }
  }
  // ---- chamber: doorway frame, engaged piers, dais, pedestal, back relief
  fine.push(B([1.6, -2.8, -26.4], [2.4, 1.6, -26.0]), B([-2.4, -2.8, -26.4], [-1.6, 1.6, -26.0]));
  carved.push(B([-2.4, 1.6, -26.4], [2.4, 2.4, -26.0]));
  for (const zc of [-28.6, -32.4, -36.2, -40.0]) {
    fine.push(B([8, -2.8, zc - 0.5], [9, 4.2, zc + 0.5]), B([-9, -2.8, zc - 0.5], [-8, 4.2, zc + 0.5]));
    carved.push(B([7.9, 3.2, zc - 0.55], [8.0, 4.0, zc + 0.55]), B([-8.0, 3.2, zc - 0.55], [-7.9, 4.0, zc + 0.55]));
  }
  carved.push(B([-4, -2.8, -44], [4, 3.6, -43.7]));
  stone.push(B([-4.4, -2.8, -44], [-4.0, 4.0, -43.5]), B([4.0, -2.8, -44], [4.4, 4.0, -43.5]), B([-4.4, 3.6, -44], [4.4, 4.0, -43.5]));
  stone.push(B([-3, -2.8, -39], [3, -2.4, -33]));
  stone.push(B([-2.3, -2.4, -38.3], [2.3, -2.0, -33.7]));
  stone.push(B([-1.6, -2.0, -37.6], [1.6, -1.6, -34.4]));
  fine.push(B([-0.5, -1.6, -36.5], [0.5, -1.45, -35.5]));
  carved.push(B([-0.4, -1.45, -36.4], [0.4, -0.62, -35.6]));
  fine.push(B([-0.5, -0.62, -36.5], [0.5, -0.5, -35.5]));

  const addMerged = (boxes, mat, name) => {
    const m = new THREE.Mesh(boxesToGeometry(boxes), mat);
    m.castShadow = m.receiveShadow = true; m.name = name;
    group.add(m);
  };
  addMerged(stone, mats.stone, 'temple-stone');
  addMerged(carved, mats.carved, 'temple-carved');
  addMerged(fine, mats.fine, 'temple-fine');

  // skylight: daylight seen up the shaft (emissive panel facing down)
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1) }));
  sky.rotation.x = Math.PI / 2;
  sky.position.set(-2.64, 7.89, -33.52);
  sky.material.color.setRGB(14, 12.5, 10);
  sky.name = 'skylight';
  group.add(sky);

  // ---- rubble (fallen blocks + chips), seated into floors
  const rub = [];
  const addRub = (x, y, z, s, sy = 0.6) => rub.push({ x, y, z, s, sy, rx: rng.range(0, 6.28), ry: rng.range(0, 6.28) });
  for (let i = 0; i < 26; i++) { const sd = rng.sign(); addRub(sd * rng.range(1.1, 1.65), 2.0, rng.range(-15.5, -0.8), rng.range(0.06, 0.2)); }
  for (let i = 0; i < 40; i++) { const a = rng.range(0, 6.28), r = rng.range(5.5, 8.6); addRub(Math.cos(a) * r, -2.8, -35 + Math.sin(a) * r * 0.95, rng.range(0.08, 0.3)); }
  for (let i = 0; i < 22; i++) { addRub(rng.sign() * rng.range(5, 16), rng.range(0.0, 0.3), rng.range(3.2, 9), rng.range(0.25, 0.8)); }
  for (let i = 0; i < 10; i++) { addRub(rng.sign() * rng.range(2.4, 4.5), rng.range(0.05, 0.2), rng.range(8, 30), rng.range(0.3, 0.7)); }
  const rg = new THREE.DodecahedronGeometry(1, 0);
  const rubMesh = new THREE.InstancedMesh(rg, mats.stone, rub.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  rub.forEach((r, i) => {
    e.set(r.rx, r.ry, 0); q.setFromEuler(e);
    m4.compose(new THREE.Vector3(r.x, r.y + r.s * r.sy * 0.55, r.z), q, new THREE.Vector3(r.s * 1.3, r.s * r.sy, r.s));
    rubMesh.setMatrixAt(i, m4);
  });
  rubMesh.castShadow = rubMesh.receiveShadow = true;
  rubMesh.name = 'rubble';
  group.add(rubMesh);

  // obstacle boxes for vegetation clearance
  const solids = [...templeSolids(), ...stone, ...carved, ...fine].map((b) => new THREE.Box3(new THREE.Vector3(...b.min), new THREE.Vector3(...b.max)));
  const stats = { massingBoxes: pieces.length, applied: stone.length + carved.length + fine.length };
  return { group, voids, solids, stats };
}

export function insideVoid(p, voids, margin = 0.15) {
  for (const v of voids) {
    if (p[0] > v.min[0] + margin && p[0] < v.max[0] - margin && p[1] > v.min[1] + margin && p[1] < v.max[1] - margin && p[2] > v.min[2] + margin && p[2] < v.max[2] - margin) return true;
  }
  return false;
}

export { boxGeo, merge };
