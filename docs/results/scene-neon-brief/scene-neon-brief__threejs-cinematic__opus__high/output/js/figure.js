// A lone figure in a long coat under a clear umbrella with a glowing shaft.
import * as THREE from 'three';
import { std, basic } from './util.js';

export function buildFigure(scene, at = new THREE.Vector3(2.2, 0, -41.9), yaw = 0.35) {
  const g = new THREE.Group(); g.position.copy(at); g.rotation.y = yaw; scene.add(g);
  const coatM = std({ color: 0x14161a, roughness: 0.55, metalness: 0.0 }, 'coat');
  const skinM = std({ color: 0x6b4a3c, roughness: 0.6 }, 'skin');
  const hairM = std({ color: 0x050505, roughness: 0.4 }, 'hair');
  const shoeM = std({ color: 0x060606, roughness: 0.2, metalness: 0.3 }, 'shoe');
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
  for (const x of [-0.095, 0.095]) {
    add(new THREE.CylinderGeometry(0.062, 0.058, 0.82, 10), coatM, x, 0.43, 0);
    add(new THREE.BoxGeometry(0.1, 0.07, 0.25), shoeM, x, 0.035, -0.04);
  }
  const prof = [[0.0, 0.5], [0.29, 0.52], [0.27, 0.8], [0.235, 1.1], [0.215, 1.3], [0.235, 1.42], [0.2, 1.47], [0.1, 1.51], [0.075, 1.53], [0.0, 1.53]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  const coat = add(new THREE.LatheGeometry(prof, 24), coatM, 0, 0, 0); coat.scale.set(1, 1, 0.72);
  const collar = add(new THREE.CylinderGeometry(0.1, 0.15, 0.14, 16, 1, true), coatM, 0, 1.53, 0); collar.material.side = THREE.DoubleSide;
  add(new THREE.CylinderGeometry(0.045, 0.05, 0.1, 10), skinM, 0, 1.56, 0);
  const head = add(new THREE.SphereGeometry(0.1, 20, 14), skinM, 0, 1.665, -0.01); head.scale.set(0.92, 1.12, 1.0);
  const hair = add(new THREE.SphereGeometry(0.106, 20, 14, 0, Math.PI * 2, 0, 1.75), hairM, 0, 1.68, 0.012); hair.rotation.x = -0.35;
  head.rotation.x = 0.18;
  // arms
  const limb = (a, b, r) => {
    const d = b.clone().sub(a); const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, d.length(), 4, 10), coatM);
    m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(m); return m;
  };
  const handR = new THREE.Vector3(0.12, 1.18, -0.26);
  limb(new THREE.Vector3(0.21, 1.42, 0), new THREE.Vector3(0.2, 1.17, -0.08), 0.058);
  limb(new THREE.Vector3(0.2, 1.17, -0.08), handR, 0.05);
  const handL = new THREE.Vector3(-0.24, 0.86, -0.04);
  limb(new THREE.Vector3(-0.22, 1.42, 0), new THREE.Vector3(-0.25, 1.12, 0.0), 0.058);
  limb(new THREE.Vector3(-0.25, 1.12, 0.0), handL, 0.05);
  // umbrella
  const apex = new THREE.Vector3(0.04, 2.12, -0.1);
  const shaftD = apex.clone().sub(handR);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, shaftD.length(), 8), basic({ color: new THREE.Color(0.5, 3.6, 4.5) }, 'signb'));
  shaft.position.copy(handR).add(apex).multiplyScalar(0.5); shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), shaftD.clone().normalize()); g.add(shaft);
  const canopyM = std({ color: 0xcfe3ea, roughness: 0.08, metalness: 0.0, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }, 'canopy');
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.66, 32, 10, 0, Math.PI * 2, 0, 0.92), canopyM);
  canopy.position.copy(apex).add(new THREE.Vector3(0, -0.66, 0)); canopy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), shaftD.clone().normalize());
  canopy.position.copy(apex).addScaledVector(shaftD.clone().normalize(), -0.66); g.add(canopy);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.66 * Math.sin(0.92), 0.006, 6, 48), basic({ color: new THREE.Color(0.25, 1.2, 1.5) }, 'signb'));
  rim.position.copy(apex).addScaledVector(shaftD.clone().normalize(), -0.66 + 0.66 * Math.cos(0.92));
  rim.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), shaftD.clone().normalize()); g.add(rim);
  // cigarette ember
  const ember = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 4), basic({ color: new THREE.Color(20, 5, 1) }, 'signb'));
  ember.position.copy(handL).add(new THREE.Vector3(0, -0.02, -0.06)); g.add(ember);

  const headW = new THREE.Vector3();
  const shaftEm = { pos: new THREE.Vector3(), col: [0.12, 0.8, 1.0], power: 3.5, f: 1, flick: 'none', tag: 'figure' };
  return {
    group: g, head: headW, emitters: [shaftEm],
    update(T) {
      const br = Math.sin(T * 1.5);
      coat.scale.y = 1 + br * 0.004;
      head.position.y = 1.665 + br * 0.003;
      g.updateMatrixWorld(true);
      head.getWorldPosition(headW);
      shaft.getWorldPosition(shaftEm.pos);
      ember.material.color.setRGB(14 + 8 * Math.sin(T * 0.9), 3.5 + 2 * Math.sin(T * 0.9), 0.7);
    },
  };
}
