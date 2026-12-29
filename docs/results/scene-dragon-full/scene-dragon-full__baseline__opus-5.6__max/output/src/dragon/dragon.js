import * as THREE from 'three';
import { coarser, loadDragonGeometry } from './mesh-data.js';
import { buildKeratin } from './keratin.js';
import { Rig } from './skeleton.js';
import { Wings } from './wings.js';
import { BONE, HEAD_Z } from './rig.js';
import { addScaleCoord } from './materials.js';

export async function createDragon(bytes, mats, light = false) {
  const geo = await loadDragonGeometry(bytes);
  geo.head.translate(0, 0, HEAD_Z); geo.jaw.translate(0, 0, HEAD_Z);
  for (const k of ['body', 'head', 'jaw']) addScaleCoord(geo[k]);
  if (light) { geo.body = coarser(geo.body, 0.17); geo.head = coarser(geo.head, 0.06); geo.jaw = coarser(geo.jaw, 0.06); }
  const rig = new Rig(), wings = new Wings(), group = new THREE.Group();
  group.matrixAutoUpdate = false;
  const skinned = (g, m) => {
    const o = new THREE.SkinnedMesh(g, m); o.bind(rig.skeleton, new THREE.Matrix4());
    o.frustumCulled = false; o.castShadow = o.receiveShadow = true; group.add(o); return o;
  };
  const plain = (g, m) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.castShadow = o.receiveShadow = true; group.add(o); return o; };
  const parts = {
    body: skinned(geo.body, mats.skin), head: skinned(geo.head, mats.skinHead || mats.skin), jaw: skinned(geo.jaw, mats.skinHead || mats.skin),
    keratin: skinned(buildKeratin(light), mats.horn),
    membrane: plain(wings.membrane, mats.membrane), fingers: plain(wings.fingers, mats.finger),
  };
  // 눈
  const eyes = [1, -1].map((s) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 20), mats.eye); e.matrixAutoUpdate = false; e.frustumCulled = false; group.add(e); return e; });
  const m = new THREE.Matrix4(), base = [1, -1].map((s) => new THREE.Matrix4().makeRotationY(s * 1.25).setPosition(0.5 * s, 0.395, HEAD_Z + 1.17));
  return {
    group, rig, wings, parts, eyes,
    update(pose, { breath = 0, lift = 0, time = 0, flutter = 1, feet = null, full = true } = {}) {
      rig.solve(pose, breath, lift); if (feet) rig.plant(feet); if (!full) return; // 뼈 위치만 필요할 때
      wings.update(rig, pose, time, flutter);
      const h = rig.bones[BONE.head].matrixWorld;
      eyes.forEach((e, i) => { e.matrix.copy(h).multiply(m.copy(rig.inverses[BONE.head])).multiply(base[i]); e.matrixWorldNeedsUpdate = true; });
    },
  };
}
