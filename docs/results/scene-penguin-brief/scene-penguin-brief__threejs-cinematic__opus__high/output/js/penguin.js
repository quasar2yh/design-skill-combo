// Chibi penguin chick: hierarchy of simple toon shapes with a pose API.
// root (position, yaw) → lean (pitch/roll about the feet) → squash (scale about the feet) → parts
import * as THREE from 'three';
import { toon, part, ellipsoid } from './util.js';

const C = {
  body: '#3a4a72', belly: '#fff9ef', beak: '#ff9a2e', feet: '#ff9a2e',
  cheek: '#ff8fa8', eye: '#141a2c', tuft: '#3a4a72', sweat: '#8fd8ff',
};

export function createPenguin() {
  const root = new THREE.Group();
  const lean = new THREE.Group(); root.add(lean);
  const squash = new THREE.Group(); lean.add(squash);

  // body + belly
  const bodyMesh = part(ellipsoid(0.52, 0.56, 0.48), toon(C.body));
  bodyMesh.position.set(0, 0.55, 0); squash.add(bodyMesh);
  const belly = part(ellipsoid(0.4, 0.43, 0.3), toon(C.belly), { outline: false });
  belly.position.set(0, 0.47, 0.205); squash.add(belly);

  // head
  const head = new THREE.Group(); head.position.set(0, 0.9, 0); squash.add(head);
  const skull = part(ellipsoid(0.45, 0.43, 0.43), toon(C.body)); skull.position.set(0, 0.22, 0); head.add(skull);
  const face = new THREE.Group(); face.position.set(0, 0.22, 0); head.add(face);
  for (const s of [-1, 1]) {   // heart-shaped white mask
    const m = part(ellipsoid(0.21, 0.25, 0.17), toon(C.belly), { outline: false });
    m.position.set(0.12 * s, -0.04, 0.265); m.rotation.z = -0.25 * s; m.rotation.y = 0.28 * s; face.add(m);
  }
  const eyes = [], arcs = [], cheeks = [];
  const eyeMat = toon(C.eye), white = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  for (const s of [-1, 1]) {
    const eg = new THREE.Group(); eg.position.set(0.125 * s, 0.0, 0.425); face.add(eg);
    const e = new THREE.Mesh(ellipsoid(0.068, 0.092, 0.04), eyeMat); eg.add(e);
    const h1 = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), white); h1.position.set(0.022, 0.035, 0.03); e.add(h1);
    const h2 = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), white); h2.position.set(-0.022, -0.03, 0.033); e.add(h2);
    // closed / happy eye arc (^)
    const a = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.013, 6, 16, Math.PI), eyeMat);
    a.position.set(0, -0.02, 0.025); a.visible = false; eg.add(a);
    eyes.push({ g: eg, e, s }); arcs.push(a);
    const ch = new THREE.Mesh(ellipsoid(0.075, 0.045, 0.03), new THREE.MeshBasicMaterial({ color: C.cheek, transparent: true, opacity: 0.8 }));
    ch.position.set(0.235 * s, -0.115, 0.37); ch.rotation.y = 0.5 * s; face.add(ch); cheeks.push(ch);
  }
  // beak (upper + lower jaw) and mouth
  const beakMat = toon(C.beak);
  const upper = part(ellipsoid(0.085, 0.045, 0.1, 32, 20), beakMat);
  upper.position.set(0, -0.065, 0.44); upper.rotation.x = 0.12; face.add(upper);
  const jaw = new THREE.Group(); jaw.position.set(0, -0.085, 0.41); face.add(jaw);
  const lower = part(ellipsoid(0.07, 0.03, 0.08, 32, 20), beakMat);
  lower.position.set(0, -0.012, 0.035); jaw.add(lower);
  const mouth = new THREE.Mesh(ellipsoid(0.06, 0.045, 0.04), toon('#b8324a'));
  mouth.position.set(0, -0.095, 0.43); face.add(mouth);
  // tuft of fluff on top
  for (let i = 0; i < 3; i++) {
    const t = part(new THREE.ConeGeometry(0.045, 0.16, 10), toon(C.tuft));
    t.position.set((i - 1) * 0.06, 0.64, 0.02 - Math.abs(i - 1) * 0.02); t.rotation.z = (1 - i) * 0.5; t.rotation.x = -0.2;
    head.add(t);
  }
  // sweat drop + tear drops
  const dropGeo = new THREE.SphereGeometry(0.05, 14, 10);
  dropGeo.translate(0, 0, 0);
  const dropTip = new THREE.ConeGeometry(0.043, 0.08, 14); dropTip.translate(0, 0.055, 0);
  const sweat = new THREE.Group();
  sweat.add(part(dropGeo, toon(C.sweat)), part(dropTip, toon(C.sweat)));
  sweat.position.set(0.42, 0.45, 0.12); sweat.visible = false; head.add(sweat);
  const tears = [];
  for (const s of [-1, 1]) {
    const tg = new THREE.Group();
    tg.add(part(dropGeo, toon(C.sweat)), part(dropTip, toon(C.sweat)));
    tg.scale.setScalar(0.55); tg.position.set(0.16 * s, 0.13, 0.45); tg.visible = false; head.add(tg); tears.push(tg);
  }

  // flippers (pivot at the shoulder)
  const flippers = [];
  for (const s of [-1, 1]) {
    const f = new THREE.Group(); f.position.set(0.46 * s, 0.78, 0); squash.add(f);
    const m = part(ellipsoid(0.075, 0.3, 0.15), toon(C.body)); m.position.set(0.04 * s, -0.25, 0); m.rotation.z = 0.12 * s;
    f.add(m); flippers.push({ g: f, s });
  }
  // feet (pivot at the heel)
  const feet = [];
  for (const s of [-1, 1]) {
    const f = new THREE.Group(); f.position.set(0.18 * s, 0.03, 0.02); squash.add(f);
    const m = part(ellipsoid(0.14, 0.055, 0.2), toon(C.feet)); m.position.set(0, 0, 0.16); m.rotation.y = 0.18 * s;
    f.add(m); feet.push({ g: f, s });
  }
  // anchors used by the choreography
  const backAnchor = new THREE.Object3D(); backAnchor.position.set(0, 0.55, -0.48); squash.add(backAnchor);
  const headTop = new THREE.Object3D(); headTop.position.set(0, 0.68, 0); head.add(headTop);
  const beakTip = new THREE.Object3D(); beakTip.position.set(0, -0.08, 0.6); face.add(beakTip);
  const bellyPt = new THREE.Object3D(); bellyPt.position.set(0, 0.42, 0.5); squash.add(bellyPt);

  root.traverse((o) => { if (o.isMesh && o.material === white) o.castShadow = false; });

  function apply(P) {
    root.visible = P.visible !== false;
    root.position.set(P.x, P.y, P.z);
    root.rotation.set(0, P.yaw, 0);
    lean.rotation.set(P.pitch, 0, P.roll, 'YXZ');
    const sq = P.sq, sxz = 1 / Math.sqrt(sq);
    squash.scale.set(sxz * (P.wide || 1), sq, sxz * (P.thick || 1));
    head.rotation.set(P.headPitch, P.headYaw, P.headRoll, 'YXZ');
    head.position.y = 0.9 + (P.headBob || 0);
    for (const f of flippers) {
      const left = f.s > 0;
      f.g.rotation.set(left ? P.flLx : P.flRx, 0, (left ? P.flL : P.flR) * f.s, 'XYZ');
    }
    for (const f of feet) {
      const left = f.s > 0;
      f.g.position.y = 0.03 + (left ? P.footL : P.footR);
      f.g.rotation.x = left ? P.footLp : P.footRp;
    }
    const lid = P.lid, closed = lid > 0.82;
    for (const e of eyes) {
      e.g.scale.setScalar(P.eye);
      e.g.position.x = 0.125 * e.s + P.pupX;
      e.g.position.y = P.pupY;
      e.e.visible = !closed;
      e.e.scale.y = Math.max(0.12, 1 - lid);
    }
    for (const a of arcs) { a.visible = closed; a.rotation.z = P.sadArc ? Math.PI : 0; a.position.y = P.sadArc ? 0.02 : -0.02; }
    jaw.rotation.x = P.beak * 0.75;
    mouth.visible = P.beak > 0.05; mouth.scale.set(1, 0.4 + P.beak * 1.4, 1);
    for (const c of cheeks) c.scale.setScalar(1 + (P.blush || 0) * 0.5);
    sweat.visible = (P.sweat || 0) > 0.01; sweat.scale.setScalar(Math.max(0.01, P.sweat || 0));
    sweat.position.y = 0.45 - (P.sweatSlide || 0) * 0.15;
    for (const tg of tears) {
      tg.visible = (P.tear || 0) > 0.01;
      tg.scale.setScalar(0.55 * Math.max(0.01, P.tear || 0));
      tg.position.y = 0.11 - (P.tearSlide || 0) * 0.12;
    }
  }

  return { root, apply, anchors: { backAnchor, headTop, beakTip, bellyPt, head } };
}

export function basePose() {
  return {
    visible: true, x: 0, y: 0, z: 0, yaw: 1.25, pitch: 0, roll: 0, sq: 1, wide: 1,
    headPitch: 0, headYaw: 0, headRoll: 0, headBob: 0,
    flL: 0.16, flR: 0.16, flLx: 0, flRx: 0,
    footL: 0, footR: 0, footLp: 0, footRp: 0,
    eye: 1, lid: 0, pupX: 0, pupY: 0, beak: 0, blush: 0,
    sweat: 0, sweatSlide: 0, tear: 0, tearSlide: 0, sadArc: false,
  };
}
