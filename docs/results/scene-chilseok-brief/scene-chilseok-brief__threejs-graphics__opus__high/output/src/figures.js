// 견우(바지저고리·조끼·상투), 직녀(녹의홍상·쪽진머리·비녀·천의 자락), 황소
import * as THREE from 'three';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, ...o });

function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}
// 피벗에서 아래로 매달린 원뿔대
function limb(r0, r1, len, seg = 14) {
  const g = new THREE.CylinderGeometry(r0, r1, len, seg, 1);
  g.translate(0, -len / 2, 0);
  return g;
}

// 작은 눈과 눈썹, (직녀는) 연지 곤지
function addFace(head, r, dark, rouge = false) {
  const eyeG = new THREE.SphereGeometry(r * 0.09, 8, 6);
  for (const sx of [-1, 1]) {
    const e = mesh(eyeG, dark, sx * r * 0.34, r * 0.06, r * 0.93);
    e.scale.set(1.3, 0.8, 0.6);
    head.add(e);
    const brow = mesh(new THREE.BoxGeometry(r * 0.3, r * 0.05, r * 0.05), dark, sx * r * 0.35, r * 0.27, r * 0.9);
    brow.rotation.z = -sx * 0.12;
    head.add(brow);
    if (rouge) {
      const c = mesh(new THREE.SphereGeometry(r * 0.13, 8, 6), new THREE.MeshStandardMaterial({ color: 0xd0303a, roughness: 0.6 }), sx * r * 0.5, -r * 0.22, r * 0.84);
      c.scale.set(1, 1, 0.3);
      head.add(c);
    }
  }
}

function makeArm(side, mats, dims) {
  const shoulder = new THREE.Group();
  shoulder.position.set(side * dims.shoulderX, dims.shoulderY, 0);
  const upper = mesh(limb(dims.sleeve0, dims.sleeve1, dims.upper), mats.sleeve);
  const elbow = new THREE.Group();
  elbow.position.y = -dims.upper;
  const fore = mesh(limb(dims.sleeve1, dims.sleeve2, dims.fore), mats.sleeve);
  elbow.add(fore);
  if (mats.cuff) {
    const cuff = mesh(limb(dims.sleeve2 * 1.02, dims.sleeve2 * 1.05, 0.035), mats.cuff, 0, -dims.fore + 0.034, 0);
    elbow.add(cuff);
  }
  const hand = mesh(new THREE.SphereGeometry(dims.hand, 12, 8), mats.skin, 0, -dims.fore - dims.hand * 0.6, 0.004);
  hand.scale.set(0.85, 1.15, 0.9);
  elbow.add(hand);
  shoulder.add(upper, elbow);
  shoulder.userData = { elbow };
  return shoulder;
}

/* ------------------------------------------------------------------ 견우 */
export function makeGyeonu(P) {
  const C = P.figures.gyeonu;
  const mats = {
    skin: std(C.skin, { roughness: 0.6 }),
    jeogori: std(C.jeogori),
    baji: std(C.baji),
    vest: std(C.vest),
    belt: std(C.belt),
    hair: std(C.hair, { roughness: 0.5 }),
    sandal: std(C.sandal, { roughness: 0.95 }),
    sleeve: std(C.jeogori),
  };
  const root = new THREE.Group();
  const upperBody = new THREE.Group();
  upperBody.position.y = 0.46;
  root.add(upperBody);

  // 다리 (넉넉한 바지 + 행전 + 짚신)
  const legs = [];
  for (const side of [1, -1]) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.062, 0.47, 0);
    hip.add(mesh(limb(0.064, 0.056, 0.23), mats.baji));
    const knee = new THREE.Group();
    knee.position.y = -0.23;
    knee.add(mesh(limb(0.054, 0.034, 0.2), mats.baji));
    knee.add(mesh(limb(0.036, 0.033, 0.08), mats.jeogori, 0, -0.12, 0));
    const foot = mesh(new THREE.BoxGeometry(0.066, 0.035, 0.13), mats.sandal, 0, -0.222, 0.028);
    knee.add(foot);
    hip.add(knee);
    hip.userData = { knee };
    root.add(hip);
    legs.push(hip);
  }

  // 몸통 (저고리 위 쪽빛 조끼, 허리띠)
  upperBody.add(mesh(limb(0.11, 0.135, 0.34).translate(0, 0.34, 0), mats.jeogori, 0, -0.02, 0));
  upperBody.add(mesh(limb(0.117, 0.14, 0.27).translate(0, 0.27, 0), mats.vest, 0, 0.03, 0));
  upperBody.add(mesh(new THREE.CylinderGeometry(0.142, 0.142, 0.03, 18), mats.belt, 0, 0.04, 0));
  // 깃 (동정 느낌의 흰 선)
  const collar = mesh(new THREE.TorusGeometry(0.075, 0.012, 6, 18, Math.PI), mats.jeogori, 0, 0.31, 0.03);
  collar.rotation.set(-Math.PI / 2 + 0.5, 0, Math.PI);
  upperBody.add(collar);
  // 목, 머리, 머리카락, 망건, 상투
  upperBody.add(mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.07, 10), mats.skin, 0, 0.35, 0));
  const head = new THREE.Group();
  head.position.y = 0.43;
  head.add(mesh(new THREE.SphereGeometry(0.083, 20, 14), mats.skin));
  addFace(head, 0.083, mats.hair);
  head.add(mesh(new THREE.SphereGeometry(0.085, 20, 14), mats.hair, 0, 0.012, -0.016));
  head.add(mesh(new THREE.CylinderGeometry(0.087, 0.087, 0.022, 20), mats.hair, 0, 0.035, -0.004));
  head.add(mesh(new THREE.SphereGeometry(0.032, 12, 8), mats.hair, 0, 0.11, -0.01));
  head.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 6).rotateZ(Math.PI / 2), mats.belt, 0, 0.115, -0.01));
  upperBody.add(head);

  const dims = { shoulderX: 0.135, shoulderY: 0.3, sleeve0: 0.04, sleeve1: 0.052, sleeve2: 0.05, upper: 0.18, fore: 0.155, hand: 0.025 };
  const arms = [makeArm(1, mats, dims), makeArm(-1, mats, dims)];
  upperBody.add(...arms);

  root.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return { root, upperBody, head, legs, arms, armLen: dims.upper + dims.fore + 0.02, shoulderY: 0.46 + dims.shoulderY, scale: 1 };
}

/* ------------------------------------------------------------------ 직녀 */
export function makeJiknyeo(P) {
  const C = P.figures.jiknyeo;
  const mats = {
    skin: std(C.skin, { roughness: 0.6 }),
    jeogori: std(C.jeogori, { roughness: 0.65, emissive: new THREE.Color(C.jeogori), emissiveIntensity: 0.05 }),
    chima: std(C.chima, { roughness: 0.7, emissive: new THREE.Color(C.chima), emissiveIntensity: 0.06 }),
    goreum: std(C.goreum, { roughness: 0.5 }),
    hair: std(C.hair, { roughness: 0.45 }),
    binyeo: std(C.binyeo, { roughness: 0.3, metalness: 0.9 }),
    sleeve: std(C.jeogori, { roughness: 0.65, emissive: new THREE.Color(C.jeogori), emissiveIntensity: 0.05 }),
    cuff: std(C.goreum, { roughness: 0.5 }),
  };
  const root = new THREE.Group();
  const upperBody = new THREE.Group();
  upperBody.position.y = 0.5;
  root.add(upperBody);

  // 치마: 가슴께에서 종 모양으로 퍼지며 주름이 진다
  const prof = [
    [0.001, 0.0], [0.085, 0.0], [0.098, -0.06], [0.118, -0.16], [0.15, -0.3], [0.19, -0.45], [0.23, -0.6], [0.255, -0.69], [0.262, -0.72],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const skirtGeo = new THREE.LatheGeometry(prof, 64);
  {
    const pa = skirtGeo.attributes.position;
    for (let i = 0; i < pa.count; i++) {
      const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i);
      const a = Math.atan2(z, x);
      const depth = Math.min(1, -y / 0.72);
      const k = 1 + 0.045 * depth * Math.sin(a * 22) + 0.02 * depth * Math.sin(a * 7 + 1.3);
      pa.setXYZ(i, x * k, y, z * k);
    }
    skirtGeo.computeVertexNormals();
  }
  const skirt = new THREE.Group();
  skirt.position.y = 0.72;
  const skirtMesh = mesh(skirtGeo, mats.chima);
  skirtMesh.material.side = THREE.DoubleSide;
  skirt.add(skirtMesh);
  root.add(skirt);

  // 저고리 (짧은 연두 저고리, 자주 고름)
  upperBody.add(mesh(limb(0.083, 0.102, 0.14).translate(0, 0.14, 0), mats.jeogori, 0, 0.17, 0));
  const collar = mesh(new THREE.TorusGeometry(0.066, 0.01, 6, 18, Math.PI), mats.goreum, 0, 0.3, 0.028);
  collar.rotation.set(-Math.PI / 2 + 0.55, 0, Math.PI);
  upperBody.add(collar);
  for (const [dx, len, rot] of [[0.012, 0.15, 0.12], [-0.006, 0.12, -0.05]]) {
    const g = new THREE.BoxGeometry(0.022, len, 0.006);
    g.translate(0, -len / 2, 0);
    const rib = mesh(g, mats.goreum, dx, 0.24, 0.1);
    rib.rotation.set(-0.12, 0, rot);
    upperBody.add(rib);
  }
  upperBody.add(mesh(new THREE.CylinderGeometry(0.027, 0.031, 0.06, 10), mats.skin, 0, 0.335, 0));
  // 머리: 쪽진머리 + 금비녀
  const head = new THREE.Group();
  head.position.y = 0.41;
  head.add(mesh(new THREE.SphereGeometry(0.076, 20, 14), mats.skin));
  addFace(head, 0.076, mats.hair, true);
  head.add(mesh(new THREE.SphereGeometry(0.078, 20, 14), mats.hair, 0, 0.01, -0.016));
  const bun = mesh(new THREE.SphereGeometry(0.04, 14, 10), mats.hair, 0, -0.03, -0.085);
  bun.scale.set(1.25, 0.9, 0.85);
  head.add(bun);
  head.add(mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.17, 8).rotateZ(Math.PI / 2), mats.binyeo, 0, -0.03, -0.09));
  for (const sx of [-1, 1]) head.add(mesh(new THREE.SphereGeometry(0.01, 8, 6), mats.binyeo, sx * 0.085, -0.03, -0.09));
  upperBody.add(head);

  const dims = { shoulderX: 0.112, shoulderY: 0.3, sleeve0: 0.034, sleeve1: 0.045, sleeve2: 0.043, upper: 0.17, fore: 0.15, hand: 0.022 };
  const arms = [makeArm(1, mats, dims), makeArm(-1, mats, dims)];
  upperBody.add(...arms);

  // 천의 자락(피백): 어깨에서 뒤로 흘러 날리는 두 갈래 비단 띠
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: C.ribbon, roughness: 0.45, side: THREE.DoubleSide, transparent: true, opacity: 0.82,
    emissive: new THREE.Color(C.ribbonGlow), emissiveIntensity: 0.5, depthWrite: false,
  });
  const RS = 28;
  const ribbons = [];
  for (const side of [1, -1]) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((RS + 1) * 2 * 3), 3));
    const idx = [];
    for (let i = 0; i < RS; i++) {
      const a = i * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
    g.setIndex(idx);
    const m = new THREE.Mesh(g, ribbonMat);
    m.frustumCulled = false;
    m.renderOrder = 3;
    root.add(m);
    ribbons.push({ mesh: m, side });
  }

  root.traverse((o) => { if (o.isMesh && !o.material.transparent) o.castShadow = true; });
  root.scale.setScalar(0.94);
  return { root, upperBody, head, skirt, arms, ribbons, RS, armLen: (dims.upper + dims.fore + 0.02) * 0.94, shoulderY: (0.5 + dims.shoulderY) * 0.94, scale: 0.94 };
}

// 천의 자락 갱신 (인물 로컬 좌표, 앞이 +z)
export function updateRibbons(J, t, speed, lift) {
  const { RS } = J;
  for (const r of J.ribbons) {
    const pa = r.mesh.geometry.attributes.position;
    const sd = r.side;
    for (let i = 0; i <= RS; i++) {
      const s = i / RS;
      const trail = 0.22 + 0.35 * speed + 0.12 * lift;
      const wave = Math.sin(s * 7.0 - t * (3.2 + speed * 2) + sd * 1.3) * s;
      const wave2 = Math.sin(s * 3.1 - t * 1.7 + sd) * s;
      const x = sd * (0.1 + 0.05 * s + 0.08 * s * s) + 0.035 * wave2;
      const y = 0.79 - s * (0.52 - 0.3 * lift - 0.1 * speed) - s * s * (0.16 - 0.14 * lift) + 0.04 * wave;
      const z = -0.04 - s * trail - s * s * 0.1 * speed + 0.03 * wave2;
      const w = 0.026 + 0.018 * Math.sin(Math.PI * s);
      const tw = 0.5 * wave;
      pa.setXYZ(i * 2, x - w * Math.cos(tw) * 0.25, y + w * 0.9, z + w * Math.sin(tw));
      pa.setXYZ(i * 2 + 1, x + w * Math.cos(tw) * 0.25, y - w * 0.9, z - w * Math.sin(tw));
    }
    pa.needsUpdate = true;
    r.mesh.geometry.computeVertexNormals();
  }
}

/* ------------------------------------------------------------------ 황소 (한우) */
export function makeOx(P) {
  const hide = std(P.figures.ox.hide, { roughness: 0.75 });
  const dark = std(0x2a1a10, { roughness: 0.7 });
  const horn = std(0xd9cdb0, { roughness: 0.4 });
  const muzzleM = std(0x6e4a32, { roughness: 0.6 });
  const g = new THREE.Group();
  const body = mesh(new THREE.CapsuleGeometry(0.16, 0.36, 8, 16).rotateX(Math.PI / 2), hide, 0, 0.42, 0);
  body.scale.set(1.0, 1.08, 1.0);
  g.add(body);
  g.add(mesh(new THREE.SphereGeometry(0.15, 14, 10), hide, 0, 0.5, 0.18)); // 어깨 봉우리
  const legs = [];
  for (const [x, z] of [[0.085, 0.22], [-0.085, 0.22], [0.085, -0.2], [-0.085, -0.2]]) {
    const leg = new THREE.Group();
    leg.position.set(x, 0.36, z);
    leg.add(mesh(limb(0.045, 0.034, 0.33), hide));
    leg.add(mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.035, 10), dark, 0, -0.33, 0));
    g.add(leg);
    legs.push(leg);
  }
  const headG = new THREE.Group();
  headG.position.set(0, 0.52, 0.36);
  const skull = mesh(new THREE.SphereGeometry(0.1, 16, 12), hide, 0, 0, 0.06);
  skull.scale.set(0.85, 0.9, 1.25);
  headG.add(skull);
  const muz = mesh(new THREE.SphereGeometry(0.065, 14, 10), muzzleM, 0, -0.05, 0.17);
  muz.scale.set(1.0, 0.8, 0.9);
  headG.add(muz);
  for (const sx of [-1, 1]) {
    const h = mesh(new THREE.ConeGeometry(0.016, 0.1, 8), horn, sx * 0.075, 0.07, 0.02);
    h.rotation.set(0.3, 0, -sx * 1.0);
    headG.add(h);
    const ear = mesh(new THREE.SphereGeometry(0.03, 10, 8), hide, sx * 0.1, 0.02, 0.0);
    ear.scale.set(1.4, 0.5, 0.8);
    headG.add(ear);
  }
  headG.rotation.x = 0.35;
  g.add(headG);
  const tail = new THREE.Group();
  tail.position.set(0, 0.5, -0.33);
  tail.add(mesh(limb(0.012, 0.01, 0.3), hide));
  tail.add(mesh(new THREE.SphereGeometry(0.025, 8, 6), dark, 0, -0.3, 0));
  tail.rotation.x = 0.25;
  g.add(tail);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return { root: g, head: headG, tail };
}
