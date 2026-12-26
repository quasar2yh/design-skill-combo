// 해 질 녘 평원: 하늘, 빛, 지형(평원 / 협곡), 원경 언덕, 풀, 나무
import * as THREE from 'three';
import { groundTexture, rockTexture } from './textures.js';
import { mulberry32 } from './sim.js';

// ── 아트 디렉션 파라미터 (지각 역할별로 묶음) ──
export const LOOK = {
  sun: { color: '#ffb35c', intensity: 4.6, dir: new THREE.Vector3(-0.72, 0.27, 0.64).normalize() },
  shadowTint: { sky: '#9a86cc', ground: '#4b3a6b', intensity: 1.6 },
  sky: { zenith: '#2a2350', mid: '#7b4f7a', horizon: '#ffb35c', antiHorizon: '#c98a8c', below: '#4b3a6b' },
  fog: { color: '#bf8583', near: 55, far: 250 },
  exposure: 1.12,
};

const SKY_VS = /* glsl */`
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * p;
  gl_Position.z = gl_Position.w; // 항상 가장 먼 곳
}`;
const SKY_FS = /* glsl */`
uniform vec3 uSun, uZenith, uMid, uHorizon, uAnti, uBelow;
varying vec3 vDir;
void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  float s = max(dot(d, uSun), 0.0);
  float az = dot(normalize(vec3(d.x, 0.0, d.z) + 1e-5), normalize(vec3(uSun.x, 0.0, uSun.z)));
  vec3 hor = mix(uAnti, uHorizon, smoothstep(-0.6, 0.9, az));
  vec3 col = mix(hor, uMid, smoothstep(0.02, 0.28, h));
  col = mix(col, uZenith, smoothstep(0.22, 0.85, h));
  col = mix(col, uBelow, smoothstep(0.0, -0.25, h));
  col += vec3(1.0, 0.55, 0.25) * pow(s, 5.0) * 0.55;
  col += vec3(1.0, 0.75, 0.45) * pow(s, 60.0) * 1.4;
  col += vec3(6.0, 4.2, 2.4) * smoothstep(0.99955, 0.9998, s);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function lin(hex) { return new THREE.Color(hex); } // Color()는 sRGB 16진수를 선형으로 변환해 저장

export function createSky() {
  const L = LOOK.sky;
  const mat = new THREE.ShaderMaterial({
    vertexShader: SKY_VS, fragmentShader: SKY_FS, side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      uSun: { value: LOOK.sun.dir.clone() },
      uZenith: { value: lin(L.zenith) }, uMid: { value: lin(L.mid) }, uHorizon: { value: lin(L.horizon) },
      uAnti: { value: lin(L.antiHorizon) }, uBelow: { value: lin(L.below) },
    },
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 24), mat);
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  return sky;
}

export function createLights(scene) {
  const sun = new THREE.DirectionalLight(LOOK.sun.color, LOOK.sun.intensity);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -26; sc.right = 26; sc.top = 22; sc.bottom = -22; sc.near = 1; sc.far = 160;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.035;
  sun.shadow.radius = 3;
  const target = new THREE.Object3D();
  target.position.set(0, 0, -15);
  scene.add(target);
  sun.target = target;
  sun.position.copy(target.position).addScaledVector(LOOK.sun.dir, 80);
  scene.add(sun);
  const hemi = new THREE.HemisphereLight(LOOK.shadowTint.sky, LOOK.shadowTint.ground, LOOK.shadowTint.intensity);
  scene.add(hemi);
  // 반대쪽에서 아주 약한 보라 반사광 — 그림자 면의 형태를 살린다
  const bounce = new THREE.DirectionalLight('#6d5aa0', 0.35);
  bounce.position.set(30, 10, -40);
  scene.add(bounce);
  return { sun, hemi, bounce, target };
}

/** 하늘 셰이더로 PMREM 환경맵을 만든다 (유리 반사용) */
export function createEnvironment(renderer) {
  const envScene = new THREE.Scene();
  envScene.add(createSky());
  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromScene(envScene, 0.02);
  pmrem.dispose();
  return rt.texture;
}

let groundTex = null, rockTex = null;

/** 지형 메시. 스테이지 지형 종류마다 새로 만든다. */
export function createTerrain(terrain) {
  groundTex ||= groundTexture();
  rockTex ||= rockTexture();
  const group = new THREE.Group();
  const gmat = new THREE.MeshStandardMaterial({ map: groundTex, roughness: 1, color: '#ffffff' });
  groundTex.repeat.set(60, 60);
  const rng = mulberry32(77);

  const plane = (x0, x1, z0, z1) => {
    const w = x1 - x0, d = z1 - z0;
    const geo = new THREE.PlaneGeometry(w, d, Math.ceil(w / 8), Math.ceil(d / 8));
    geo.rotateX(-Math.PI / 2);
    geo.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    // 텍스처 반복을 월드 단위로 (6m 당 1회)
    const uv = geo.attributes.uv, pos = geo.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 6, pos.getZ(i) / 6);
    // 원경은 살짝 기복을 준다 (플레이 영역 밖)
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const r = Math.hypot(x, (z + 15) * 0.8);
      if (r > 45) pos.setY(i, Math.sin(x * 0.05) * Math.cos(z * 0.04) * Math.min(3, (r - 45) * 0.05));
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, gmat);
    m.receiveShadow = true;
    group.add(m);
    return m;
  };

  let heightAt;
  if (terrain.type === 'canyon') {
    const { nearZ, farZ, floorY } = terrain;
    plane(-260, 260, nearZ, 260);
    plane(-260, 260, -260, farZ);
    const rmat = new THREE.MeshStandardMaterial({ map: rockTex, roughness: 0.95, color: '#c8b4b8' });
    rockTex.repeat.set(1, 1);
    const wall = (z, facing) => {
      const W = 240, H = -floorY + 1;
      const geo = new THREE.PlaneGeometry(W, H, 160, 12);
      const pos = geo.attributes.position, uv = geo.attributes.uv;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i);
        uv.setXY(i, x / 10, (y + H / 2) / 10);
        const jag = (Math.sin(x * 1.3) * 0.25 + Math.sin(x * 0.37 + 1.7) * 0.45 + (rng() - 0.5) * 0.25);
        const depthFade = Math.min(1, (H / 2 - y) / 1.5); // 위 가장자리는 땅과 맞닿게
        pos.setZ(i, jag * depthFade * 0.9 - 0.45 * depthFade);
      }
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, rmat);
      m.position.set(0, floorY + H / 2 - 1, z);
      if (facing < 0) m.rotation.y = Math.PI;
      m.receiveShadow = true;
      group.add(m);
    };
    wall(nearZ, -1);
    wall(farZ, 1);
    const fgeo = new THREE.PlaneGeometry(240, nearZ - farZ + 2, 60, 6);
    fgeo.rotateX(-Math.PI / 2);
    const fuv = fgeo.attributes.uv, fpos = fgeo.attributes.position;
    for (let i = 0; i < fuv.count; i++) { fuv.setXY(i, fpos.getX(i) / 8, fpos.getZ(i) / 8); fpos.setY(i, (rng() - 0.5) * 0.3); }
    fgeo.computeVertexNormals();
    const floor = new THREE.Mesh(fgeo, new THREE.MeshStandardMaterial({ map: rockTex, color: '#7a6070', roughness: 1 }));
    floor.position.set(0, floorY, (nearZ + farZ) / 2);
    floor.receiveShadow = true;
    group.add(floor);
    // 협곡 바닥 바위
    const bgeo = new THREE.DodecahedronGeometry(1, 0);
    for (let i = 0; i < 40; i++) {
      const b = new THREE.Mesh(bgeo, rmat);
      const s = 0.4 + rng() * 1.4;
      b.scale.set(s, s * 0.7, s);
      b.position.set((rng() - 0.5) * 120, floorY + s * 0.3, farZ + 1 + rng() * (nearZ - farZ - 2));
      if (Math.abs(b.position.x) < 4) b.position.x += 8 * Math.sign(b.position.x || 1);
      b.rotation.set(rng() * 3, rng() * 3, rng() * 3);
      b.receiveShadow = true;
      group.add(b);
    }
    heightAt = (x, z) => (z < nearZ && z > farZ ? floorY : 0);
  } else {
    plane(-260, 260, -260, 260);
    heightAt = () => 0;
  }
  return { group, heightAt };
}

/** 원경 언덕, 나무, 풀, 바위 — 스테이지 지형에 맞게 배치 */
export function createProps(terrain) {
  const group = new THREE.Group();
  const rng = mulberry32(1234);
  const inCanyon = (z) => terrain.type === 'canyon' && z < terrain.nearZ + 1.5 && z > terrain.farZ - 1.5;
  const blocked = (x, z) => (Math.abs(x) < 7 && z < 6 && z > -38) || inCanyon(z) || (Math.abs(x) < 3 && z > -2 && z < 4);

  // 원경 언덕: 낮고 넓은 보라빛 실루엣
  const hillMat = new THREE.MeshStandardMaterial({ color: '#6b5170', roughness: 1, flatShading: true });
  const hillGeo = new THREE.IcosahedronGeometry(1, 2);
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + rng() * 0.2;
    const r = 150 + rng() * 70;
    const h = new THREE.Mesh(hillGeo, hillMat);
    const s = 25 + rng() * 40;
    h.scale.set(s, 6 + rng() * 16, s * (0.7 + rng() * 0.6));
    h.position.set(Math.sin(a) * r, -2, -15 + Math.cos(a) * r);
    group.add(h);
  }

  // 나무 (중경)
  const trunkGeo = new THREE.CylinderGeometry(0.12, 0.2, 2.2, 6);
  trunkGeo.translate(0, 1.1, 0);
  const crownGeo = new THREE.IcosahedronGeometry(1.2, 1);
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#4a3326', roughness: 1 });
  const crownMat = new THREE.MeshStandardMaterial({ color: '#5d6a32', roughness: 1, flatShading: true });
  for (let i = 0; i < 46; i++) {
    let x, z;
    do { x = (rng() - 0.5) * 160; z = 20 - rng() * 120; } while (blocked(x, z) || Math.abs(x) < 14);
    const t = new THREE.Group();
    const tr = new THREE.Mesh(trunkGeo, trunkMat);
    const cr = new THREE.Mesh(crownGeo, crownMat);
    cr.position.y = 2.6;
    cr.scale.set(1, 1.15, 1);
    tr.castShadow = cr.castShadow = true;
    t.add(tr, cr);
    const s = 0.8 + rng() * 0.9;
    t.scale.setScalar(s);
    t.position.set(x, 0, z);
    group.add(t);
  }

  // 평원 바위
  const rockGeo = new THREE.DodecahedronGeometry(1, 0);
  const rockMat = new THREE.MeshStandardMaterial({ color: '#8d7f80', roughness: 1, flatShading: true });
  for (let i = 0; i < 40; i++) {
    let x, z;
    do { x = (rng() - 0.5) * 90; z = 15 - rng() * 80; } while (blocked(x, z));
    const r = new THREE.Mesh(rockGeo, rockMat);
    const s = 0.2 + rng() * 0.7;
    r.scale.set(s, s * 0.6, s * (0.7 + rng() * 0.5));
    r.position.set(x, s * 0.15, z);
    r.rotation.set(rng(), rng() * 6, rng());
    r.castShadow = true; r.receiveShadow = true;
    group.add(r);
  }

  // 풀 덤불 (인스턴싱 + 바람)
  const blade = new THREE.BufferGeometry();
  const verts = [], cols = [];
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI;
    const cx = Math.cos(a) * 0.2, cz = Math.sin(a) * 0.2;
    verts.push(-cx, 0, -cz, cx, 0, cz, 0, 1, 0);
    cols.push(0.36, 0.32, 0.12, 0.36, 0.32, 0.12, 0.95, 0.78, 0.4);
  }
  blade.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  blade.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  blade.computeVertexNormals();
  const grassMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const wind = { value: 0 };
  grassMat.onBeforeCompile = (sh) => {
    sh.uniforms.uWind = wind;
    sh.vertexShader = 'uniform float uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 wp = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
      float sway = sin(uWind * 1.7 + wp.x * 0.35 + wp.z * 0.21) * 0.18 + sin(uWind * 3.1 + wp.x) * 0.05;
      transformed.x += sway * position.y;`);
  };
  const N = 5000;
  const grass = new THREE.InstancedMesh(blade, grassMat, N);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  let n = 0;
  while (n < N) {
    const x = (rng() - 0.5) * 120, z = 30 - rng() * 110;
    if (blocked(x, z)) continue;
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rng() * Math.PI);
    const sc = 0.16 + rng() * 0.26;
    s.set(sc * 1.8, sc, sc * 1.8);
    p.set(x, 0, z);
    m.compose(p, q, s);
    grass.setMatrixAt(n++, m);
  }
  group.add(grass);
  return { group, wind };
}
