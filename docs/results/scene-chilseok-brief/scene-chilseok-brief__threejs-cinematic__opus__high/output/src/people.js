// Gyeonu (the cowherd) and Jiknyeo (the weaver) in hanbok, built from primitives.
// Local space: feet at origin, facing +z.
import * as THREE from 'three';
import { lover, deckY, clamp, sstep } from './util.js';
import { glowTexture } from './sky.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, ...o });
const silk = (color, sheenColor, o = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.55, sheen: 1, sheenRoughness: 0.35, sheenColor, ...o });

function cyl(rt, rb, h, mat, seg = 20) {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg, 1, false);
  g.translate(0, -h / 2, 0); // hangs down from its pivot
  return new THREE.Mesh(g, mat);
}
function sph(r, mat, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), mat);
  m.scale.set(sx, sy, sz);
  return m;
}
function box(w, h, d, mat) {
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
}

function buildArm(side, sleeveMat, cuffMat, skinMat, wide) {
  const shoulder = new THREE.Group();
  const upper = cyl(0.058, 0.07, 0.3, sleeveMat);
  shoulder.add(upper);
  const elbow = new THREE.Group();
  elbow.position.y = -0.29;
  shoulder.add(elbow);
  // hanbok sleeve: widening toward the cuff with a soft curved underside (baerae)
  const fore = cyl(0.07, wide, 0.25, sleeveMat);
  fore.scale.z = 0.85;
  elbow.add(fore);
  const cuff = cyl(wide * 1.01, wide * 1.02, 0.045, cuffMat);
  cuff.position.y = -0.22;
  cuff.scale.z = 0.85;
  elbow.add(cuff);
  const hand = sph(0.036, skinMat, 0.85, 1.2, 0.8);
  hand.position.y = -0.29;
  elbow.add(hand);
  return { shoulder, elbow, hand };
}

function headWithHair(skin, hairMat, female) {
  const head = new THREE.Group();
  const face = sph(0.1, skin, 0.92, 1.08, 0.98);
  head.add(face);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.104, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
  hair.rotation.x = -0.35;
  hair.position.set(0, 0.008, -0.008);
  hair.scale.set(0.95, 1.08, 1.02);
  head.add(hair);
  // ears
  for (const s of [-1, 1]) {
    const ear = sph(0.018, skin, 0.5, 1, 0.8);
    ear.position.set(s * 0.09, -0.005, -0.005);
    head.add(ear);
  }
  // nose hint and closed eyes (fine dark brush strokes)
  const nose = sph(0.014, skin, 0.8, 1.2, 1);
  nose.position.set(0, -0.012, 0.097);
  head.add(nose);
  const lash = new THREE.MeshBasicMaterial({ color: 0x1a1210 });
  for (const s of [-1, 1]) {
    const e = box(0.03, 0.005, 0.004, lash);
    e.position.set(s * 0.036, 0.012, 0.093);
    e.rotation.z = s * -0.12;
    head.add(e);
  }
  const lip = box(0.026, 0.006, 0.004, new THREE.MeshStandardMaterial({ color: female ? 0xa8343c : 0x8a4b42, roughness: 0.6 }));
  lip.position.set(0, -0.05, 0.088);
  head.add(lip);
  if (female) {
    // jjokmeori: low bun at the nape with a gold binyeo, and a hair ornament
    const bun = sph(0.055, hairMat, 1.15, 0.85, 0.9);
    bun.position.set(0, -0.055, -0.1);
    head.add(bun);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.24, 8), std(0xd8b25a, { metalness: 0.8, roughness: 0.3, emissive: 0x3a2a08 }));
    pin.rotation.z = Math.PI / 2;
    pin.position.set(0, -0.055, -0.11);
    head.add(pin);
    const orn = sph(0.016, std(0xe4c26a, { metalness: 0.7, roughness: 0.3, emissive: 0x5a3a10 }));
    orn.position.set(0.05, 0.075, 0.03);
    head.add(orn);
    const part = box(0.004, 0.003, 0.12, new THREE.MeshBasicMaterial({ color: 0x000000 }));
    part.position.set(0, 0.104, 0.0);
    part.rotation.x = 0.3;
    head.add(part);
  } else {
    // sangtu topknot and manggeon headband
    const knot = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.036, 0.07, 14), hairMat);
    knot.position.set(0, 0.115, -0.01);
    head.add(knot);
    const cap = sph(0.031, hairMat);
    cap.position.set(0, 0.15, -0.01);
    head.add(cap);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.1, 6), std(0x9b8a6a));
    pin.rotation.z = Math.PI / 2;
    pin.position.set(0, 0.13, -0.01);
    head.add(pin);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 6, 32), std(0x0d0d10));
    band.rotation.x = Math.PI / 2 + 0.3;
    band.position.set(0, 0.035, -0.005);
    head.add(band);
  }
  return head;
}

function makeGyeonu() {
  const skin = std(0xd9b08c, { roughness: 0.7 });
  const hairM = std(0x0b0b0e, { roughness: 0.5 });
  const jeogori = silk(0xd8d4c4, new THREE.Color(0.7, 0.75, 0.9));
  const baji = std(0xb9b6a6);
  const vest = silk(0x26365e, new THREE.Color(0.3, 0.45, 0.8));
  const sash = std(0x5a2a3a);
  const white = std(0xf2efe6);
  const shoe = std(0x2a211c);

  const root = new THREE.Group();
  const hips = new THREE.Group();
  hips.position.y = 0.88;
  root.add(hips);
  const legs = [];
  for (const s of [-1, 1]) {
    const thigh = new THREE.Group();
    thigh.position.x = s * 0.092;
    hips.add(thigh);
    thigh.add(cyl(0.115, 0.095, 0.44, baji));
    const knee = new THREE.Group();
    knee.position.y = -0.42;
    thigh.add(knee);
    knee.add(cyl(0.095, 0.06, 0.37, baji));
    const tie = cyl(0.05, 0.05, 0.03, white);
    tie.position.y = -0.34;
    knee.add(tie);
    const foot = box(0.085, 0.06, 0.22, shoe);
    foot.position.set(0, -0.42, 0.045);
    knee.add(foot);
    const toe = sph(0.03, shoe, 1, 0.8, 1.2);
    toe.position.set(0, -0.415, 0.16);
    knee.add(toe);
    legs.push({ thigh, knee });
  }
  const torso = new THREE.Group();
  hips.add(torso);
  const body = cyl(0.165, 0.205, 0.6, jeogori);
  body.position.y = 0.58;
  body.scale.z = 0.72;
  torso.add(body);
  const bv = cyl(0.172, 0.2, 0.38, vest);
  bv.position.y = 0.54;
  bv.scale.z = 0.76;
  torso.add(bv);
  const belt = cyl(0.207, 0.207, 0.05, sash);
  belt.position.y = 0.17;
  belt.scale.z = 0.76;
  torso.add(belt);
  // crossed collar with the white dongjeong
  for (const s of [-1, 1]) {
    const c = box(0.032, 0.21, 0.012, white);
    c.position.set(s * 0.04, 0.47, 0.128);
    c.rotation.z = s * 0.62;
    torso.add(c);
  }
  const goreum = box(0.03, 0.2, 0.008, std(0x6b3040));
  goreum.position.set(0.05, 0.3, 0.14);
  goreum.rotation.z = 0.12;
  torso.add(goreum);
  const neck = cyl(0.045, 0.05, 0.08, skin);
  neck.position.y = 0.66;
  torso.add(neck);
  const head = headWithHair(skin, hairM, false);
  head.position.y = 0.72;
  torso.add(head);
  const arms = [];
  for (const s of [-1, 1]) {
    const a = buildArm(s, jeogori, white, skin, 0.1);
    a.shoulder.position.set(s * 0.2, 0.53, 0);
    torso.add(a.shoulder);
    arms.push(a);
  }
  return { root, hips, torso, head, legs, arms, female: false };
}

function makeJiknyeo() {
  const skin = std(0xeccab0, { roughness: 0.65 });
  const hairM = std(0x09080b, { roughness: 0.45 });
  const jeogori = silk(0x9cc59a, new THREE.Color(0.85, 1.0, 0.85)); // green jacket
  const chimaM = silk(0x9e1c34, new THREE.Color(1.0, 0.55, 0.65), { side: THREE.DoubleSide }); // red skirt
  const cuffM = silk(0x6a2a6a, new THREE.Color(0.9, 0.6, 1.0));
  const white = std(0xf6f2ea);
  const root = new THREE.Group();
  const hips = new THREE.Group();
  hips.position.y = 0.8;
  root.add(hips);
  // chima: a pleated bell from high on the chest to the floor
  const prof = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24; // 0 top, 1 hem
    const r = 0.15 + 0.27 * Math.pow(t, 1.35) + 0.03 * Math.sin(t * Math.PI);
    prof.push(new THREE.Vector2(r, 1.28 - t * 1.27));
  }
  prof.reverse();
  const cg = new THREE.LatheGeometry(prof, 72);
  const pa = cg.attributes.position;
  for (let i = 0; i < pa.count; i++) {
    const x = pa.getX(i), z = pa.getZ(i), y = pa.getY(i);
    const a = Math.atan2(z, x);
    const k = 1 + 0.035 * Math.sin(a * 26) * (0.3 + (1.28 - y));
    pa.setX(i, x * k);
    pa.setZ(i, z * k * 0.92);
  }
  cg.computeVertexNormals();
  cg.translate(0, -1.28, 0);
  const chima = new THREE.Group();
  chima.position.y = 1.28 - 0.8;
  hips.add(chima);
  chima.add(new THREE.Mesh(cg, chimaM));
  const torso = new THREE.Group();
  hips.add(torso);
  // short jeogori over the chest
  const jg = cyl(0.15, 0.175, 0.25, jeogori);
  jg.position.y = 0.66;
  jg.scale.z = 0.74;
  torso.add(jg);
  for (const s of [-1, 1]) {
    const c = box(0.028, 0.17, 0.01, white);
    c.position.set(s * 0.035, 0.6, 0.116);
    c.rotation.z = s * 0.62;
    torso.add(c);
  }
  // long red-purple goreum ribbons
  for (const [dx, len, rz] of [[0.045, 0.36, 0.06], [0.07, 0.3, -0.05]]) {
    const g = box(0.04, len, 0.007, cuffM);
    g.position.set(dx, 0.47 - len / 2 + 0.06, 0.135);
    g.rotation.z = rz;
    torso.add(g);
  }
  const knot = sph(0.025, cuffM, 1.3, 0.8, 0.6);
  knot.position.set(0.055, 0.5, 0.13);
  torso.add(knot);
  const neck = cyl(0.04, 0.045, 0.08, skin);
  neck.position.y = 0.74;
  torso.add(neck);
  const head = headWithHair(skin, hairM, true);
  head.position.y = 0.79;
  head.scale.setScalar(0.96);
  torso.add(head);
  const arms = [];
  for (const s of [-1, 1]) {
    const a = buildArm(s, jeogori, cuffM, skin, 0.105);
    a.shoulder.position.set(s * 0.185, 0.63, 0);
    a.shoulder.scale.setScalar(0.93);
    torso.add(a.shoulder);
    arms.push(a);
  }
  // pibaek: the floating celestial scarf
  const M = 64;
  const rg = new THREE.BufferGeometry();
  const rpos = new Float32Array((M + 1) * 2 * 3);
  const idx = [];
  for (let i = 0; i < M; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  rg.setIndex(idx);
  rg.setAttribute('position', new THREE.BufferAttribute(rpos, 3));
  const ribbonM = new THREE.MeshStandardMaterial({
    color: 0xf3d6e0, emissive: 0x5a3046, roughness: 0.6, side: THREE.DoubleSide, transparent: true, opacity: 0.82,
  });
  const ribbon = new THREE.Mesh(rg, ribbonM);
  ribbon.frustumCulled = false;
  root.add(ribbon);
  const ctrl = Array.from({ length: 7 }, () => new THREE.Vector3());
  const curve = new THREE.CatmullRomCurve3(ctrl, false, 'centripetal');
  return { root, hips, torso, head, chima, arms, female: true, ribbon, ctrl, curve, M };
}

const tv = new THREE.Vector3(), tn = new THREE.Vector3(), side = new THREE.Vector3(), cp = new THREE.Vector3();

function pose(P, st, T) {
  const { phase: ph, speed: s, reach: k, embrace: e } = st;
  const f = P.female;
  // body bob and sway
  P.hips.position.y = (f ? 0.8 : 0.88) - (f ? 0.012 : 0.022) * s * Math.cos(2 * ph) + 0.004 * Math.sin(T * 1.7);
  P.hips.rotation.y = 0.06 * s * Math.sin(ph);
  P.torso.rotation.x = 0.05 * s + 0.1 * e + 0.01 * Math.sin(T * 1.3);
  P.torso.rotation.y = -0.05 * s * Math.sin(ph);
  P.head.rotation.x = -0.06 * k + 0.1 * e;
  P.head.rotation.z = (f ? 0.16 : -0.06) * e;
  P.head.rotation.y = (f ? -0.1 : 0.06) * e;
  if (!f) {
    const [L, R] = P.legs;
    const sw = 0.44 * s;
    L.thigh.rotation.x = -sw * Math.sin(ph);
    R.thigh.rotation.x = sw * Math.sin(ph);
    L.knee.rotation.x = s * (0.08 + 0.55 * Math.max(0, Math.sin(ph + 1.25)));
    R.knee.rotation.x = s * (0.08 + 0.55 * Math.max(0, Math.sin(ph + 1.25 + Math.PI)));
  } else {
    P.chima.rotation.x = 0.07 * s;
    P.chima.rotation.z = 0.025 * s * Math.sin(ph);
    P.chima.scale.y = 1;
  }
  const armSw = (f ? 0.2 : 0.36) * s;
  P.arms.forEach((a, i) => {
    const sgn = i === 0 ? -1 : 1; // arm on the -x side (the right arm when facing +z) or +x side
    const swing = (i === 0 ? 1 : -1) * armSw * Math.sin(ph);
    // rest pose hangs slightly out from the body
    const restZ = sgn * (f ? 0.07 : 0.1);
    a.shoulder.rotation.x = THREE.MathUtils.lerp(swing, -1.0 - 0.12 * e, k);
    a.shoulder.rotation.z = THREE.MathUtils.lerp(restZ, -sgn * 0.2, k);
    a.elbow.rotation.x = THREE.MathUtils.lerp(-0.22 - 0.2 * s, -0.55 - 0.25 * e, k);
  });
  if (P.ribbon) updateRibbon(P, s, T);
}

function updateRibbon(P, s, T) {
  P.root.updateMatrixWorld(true);
  const C = P.ctrl;
  const handPos = (a, out) => {
    a.elbow.localToWorld(out.set(0, -0.14, 0));
    return P.root.worldToLocal(out);
  };
  const trail = 0.22 * s + 0.06;
  const fl = (k, a) => a * Math.sin(T * 4.2 - k * 1.3) + a * 0.5 * Math.sin(T * 7.1 - k * 2.1);
  handPos(P.arms[0], C[1]);
  handPos(P.arms[1], C[5]);
  C[0].set(C[1].x + 0.05, C[1].y - 0.42, C[1].z - 0.12 - trail * 1.3 + fl(0, 0.05));
  C[6].set(C[5].x - 0.05, C[5].y - 0.42, C[5].z - 0.12 - trail * 1.3 + fl(6, 0.05));
  C[2].set(0.26, 1.4 + fl(2, 0.015), -0.14 - trail * 0.5);
  C[4].set(-0.26, 1.4 + fl(4, 0.015), -0.14 - trail * 0.5);
  C[3].set(fl(3, 0.03), 1.18 + fl(3.5, 0.03), -0.3 - trail * 1.6 + fl(3, 0.04));
  C[0].y += fl(0.5, 0.04);
  C[6].y += fl(5.5, 0.04);
  const arr = P.ribbon.geometry.attributes.position.array;
  for (let i = 0; i <= P.M; i++) {
    const u = i / P.M;
    P.curve.getPoint(u, cp);
    P.curve.getTangent(u, tv);
    tn.set(0.25, 0.35, 1).normalize();
    side.crossVectors(tv, tn).normalize();
    const w = 0.05 * (0.7 + 0.3 * Math.sin(u * Math.PI));
    arr[i * 6] = cp.x + side.x * w;
    arr[i * 6 + 1] = cp.y + side.y * w;
    arr[i * 6 + 2] = cp.z + side.z * w;
    arr[i * 6 + 3] = cp.x - side.x * w;
    arr[i * 6 + 4] = cp.y - side.y * w;
    arr[i * 6 + 5] = cp.z - side.z * w;
  }
  P.ribbon.geometry.attributes.position.needsUpdate = true;
  P.ribbon.geometry.computeVertexNormals();
}

export function createLovers(U) {
  const group = new THREE.Group();
  const G = makeGyeonu();
  const J = makeJiknyeo();
  J.root.scale.setScalar(0.96);
  G.root.rotation.y = Math.PI / 2;
  J.root.rotation.y = -Math.PI / 2;
  group.add(G.root, J.root);
  for (const P of [G, J]) P.root.traverse((o) => { if (o.isMesh) { o.castShadow = false; } });

  // faint celestial aura so they read in the wide shots
  const glowTex = glowTexture(128);
  const auras = [G, J].map((P, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color: i ? new THREE.Color(1.0, 0.7, 0.8) : new THREE.Color(0.75, 0.85, 1.0),
      blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.5,
    }));
    s.position.y = 1.0;
    s.scale.set(2.4, 3.0, 1);
    P.root.add(s);
    return s;
  });

  // the warm light that blooms where their hands meet
  const meetLight = new THREE.PointLight(0xffc27a, 0, 0, 2);
  group.add(meetLight);
  const meetGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, color: new THREE.Color(1.0, 0.75, 0.45), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0,
  }));
  group.add(meetGlow);
  // each lover carries a soft key light of their own
  const keyG = new THREE.PointLight(0xaec4ff, 1.4, 0, 2);
  const keyJ = new THREE.PointLight(0xffc6d6, 1.4, 0, 2);
  group.add(keyG, keyJ);

  return {
    group, G, J,
    update(T, shotAura = 1) {
      const L = lover(T);
      const xG = -L.ax, xJ = L.ax;
      G.root.position.set(xG, deckY(xG), 0);
      J.root.position.set(xJ, deckY(xJ), 0);
      const reach = sstep(15.0, 15.75, T);
      const embrace = sstep(16.5, 17.5, T);
      const meet = sstep(15.45, 16.4, T);
      pose(G, { phase: (L.dist / 1.45) * Math.PI * 2, speed: clamp(L.speed, 0, 1.2) * (1 - reach * 0.85), reach, embrace }, T);
      pose(J, { phase: (L.dist / 1.2) * Math.PI * 2 + 1.0, speed: clamp(L.speed, 0, 1.2) * (1 - reach * 0.85), reach, embrace }, T);
      auras.forEach((a) => (a.material.opacity = 0.28 * shotAura));
      const y = deckY(0) + 1.12;
      meetLight.position.set(0, y, 0.12);
      meetLight.intensity = 2.2 * meet * (1 + 0.08 * Math.sin(T * 5.0));
      meetGlow.position.set(0, y, 0.1);
      const g = meet * (0.75 + 0.25 * Math.sin(T * 3.3));
      meetGlow.material.opacity = 0.55 * g;
      meetGlow.scale.setScalar(0.9 + 1.4 * meet);
      keyG.position.set(xG + 1.0, deckY(xG) + 1.9, 1.4);
      keyJ.position.set(xJ - 1.0, deckY(xJ) + 1.9, 1.4);
      U.uMeet.value = meet;
      return meet;
    },
  };
}
