// 무대: 장면 그래프, 조명, 공용 재질을 한곳에 모은다
import * as THREE from 'three';
import { prepareTextures } from '../env/textures.js';
import { createSky } from '../env/sky.js';
import { createTerrain } from '../env/terrain.js';
import { decodeMeshes } from '../dragon/mesh-data.js';
import { createDragon } from '../dragon/dragon.js';
import { dragonMaterials } from '../dragon/materials.js';
import { atmo } from './look.js';
import { createEyeSet, prepareSkin } from './eyeset.js';
import { Particles } from '../env/particles.js';

// step: 화면이 멈춘 듯 보이지 않게 준비 단계마다 숨을 돌리는 함수
export async function createStage(renderer, assets, quality, step = async () => {}) {
  const buildTextures = prepareTextures(renderer, quality), skin = prepareSkin(renderer); await step();
  const geoReady = decodeMeshes(assets.rock);
  const tex = buildTextures(); await step();
  const scene = new THREE.Scene(); scene.matrixAutoUpdate = false;
  const sky = createSky(tex); scene.add(sky.group);
  const [rocks, dragon] = await Promise.all([geoReady, createDragon(assets.dragon, dragonMaterials(tex), quality.light)]); await step();
  const terrain = createTerrain(rocks, tex, quality.light); scene.add(terrain); scene.add(dragon.group);
  const particles = new Particles(tex); scene.add(particles.group);

  // 키(해), 림, 구름바다 반사광
  const sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.mapSize.set(quality.shadow, quality.shadow);
  const rim = new THREE.DirectionalLight(0xffffff, 1), hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1);
  scene.add(sun, sun.target, rim, rim.target, hemi);

  const c = new THREE.Vector3();
  function light({ focus = c.set(0, 2, 0), radius = 24, key = 1, rimDir = [0.4, 0.5, -1], rimCol = null, rimAmt = 0, fill = 1, bias = -0.0006 }) {
    const k = atmo.uKeyCol.value, d = atmo.uKeyDir.value;
    sun.color.setRGB(k.x, k.y, k.z); sun.intensity = key;
    sun.target.position.copy(focus); sun.position.copy(focus).addScaledVector(d, 70);
    const s = sun.shadow.camera; if (s.right !== radius) { s.left = s.bottom = -radius; s.right = s.top = radius; s.near = 1; s.far = 150; s.updateProjectionMatrix(); }
    sun.shadow.normalBias = 0.045; sun.shadow.bias = bias;
    rim.target.position.copy(focus); rim.position.copy(focus).add(new THREE.Vector3(...rimDir).normalize().multiplyScalar(50)); rim.color.setRGB(...(rimCol || [1, 1, 1])); rim.intensity = rimAmt;
    const z = atmo.uZenith.value, m = atmo.uMid.value, a = atmo.uCloudShade.value, b = atmo.uCloudLit.value, P = Math.PI * fill;
    hemi.color.setRGB((z.x + m.x) * 0.5, (z.y + m.y) * 0.5, (z.z + m.z) * 0.5); hemi.groundColor.setRGB(a.x * 0.72 + b.x * 0.16, a.y * 0.72 + b.y * 0.16, a.z * 0.72 + b.z * 0.16); hemi.intensity = P;
  }
  await step();
  const eye = createEyeSet(renderer, tex, rocks, sky, skin, quality.eye);
  return { tex, scene, sky, terrain, dragon, sun, rim, hemi, light, eye, particles };
}
