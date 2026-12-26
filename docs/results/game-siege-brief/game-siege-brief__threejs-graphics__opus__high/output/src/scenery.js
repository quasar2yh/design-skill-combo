// 절차적 배경: 텍스처, 하늘, 지형, 숲, 투석기, 깃발. 모든 무작위는 시드 기반(결정적).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PLAY_BOUNDS } from './physics.js';

// ---------------------------------------------------------------- 난수 / 노이즈
export function createRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2(x, y, seed) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}

// 주기(period)를 지정하면 타일링되는 값 노이즈
function vnoise(x, y, seed, period = 0) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const w = (n) => (period ? ((n % period) + period) % period : n);
  const x0 = w(xi), x1 = w(xi + 1), y0 = w(yi), y1 = w(yi + 1);
  const a = hash2(x0, y0, seed), b = hash2(x1, y0, seed);
  const c = hash2(x0, y1, seed), d = hash2(x1, y1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x, y, seed, oct = 5, period = 0) {
  let s = 0, amp = 0.5, f = 1, norm = 0;
  for (let i = 0; i < oct; i++) {
    s += amp * vnoise(x * f, y * f, seed + i * 17, period ? period * f : 0);
    norm += amp;
    amp *= 0.5;
    f *= 2;
  }
  return s / norm;
}

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// ---------------------------------------------------------------- 텍스처
function heightCanvas(size, heightFn, colorFn, normalStrength) {
  const H = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) H[y * size + x] = heightFn(x / size, y / size);
  const mk = () => {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    return c;
  };
  const cc = mk(), nc = mk();
  const cctx = cc.getContext('2d'), nctx = nc.getContext('2d');
  const cimg = cctx.createImageData(size, size), nimg = nctx.createImageData(size, size);
  const at = (x, y) => H[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const [r, g, b] = colorFn(at(x, y), x / size, y / size);
      cimg.data[i] = r; cimg.data[i + 1] = g; cimg.data[i + 2] = b; cimg.data[i + 3] = 255;
      const dx = (at(x - 1, y) - at(x + 1, y)) * normalStrength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * normalStrength;
      const l = Math.hypot(dx, dy, 1);
      nimg.data[i] = (dx / l * 0.5 + 0.5) * 255;
      nimg.data[i + 1] = (dy / l * 0.5 + 0.5) * 255;
      nimg.data[i + 2] = (1 / l * 0.5 + 0.5) * 255;
      nimg.data[i + 3] = 255;
    }
  }
  cctx.putImageData(cimg, 0, 0);
  nctx.putImageData(nimg, 0, 0);
  const map = new THREE.CanvasTexture(cc);
  map.colorSpace = THREE.SRGBColorSpace;
  const normal = new THREE.CanvasTexture(nc);
  for (const t of [map, normal]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
  }
  return { map, normal };
}

export function createTextures(seed) {
  // 석재: 저주파 덩어리 + 균열 + 미세 반점
  const stone = heightCanvas(256, (u, v) => {
    const base = fbm(u * 6, v * 6, seed + 1, 5, 6);
    const crackN = vnoise(u * 5, v * 5, seed + 9, 5);
    const crack = smooth(0.0, 0.035, Math.abs(crackN - 0.5));
    return base * 0.8 + 0.2 * crack - (1 - crack) * 0.25;
  }, (h, u, v) => {
    const speck = hash2(Math.floor(u * 256), Math.floor(v * 256), seed + 3);
    const k = 150 + h * 95 + (speck - 0.5) * 22;
    return [k, k * 0.97, k * 0.92];
  }, 3.0);

  // 목재: 결 방향(u)으로 늘어난 줄무늬 + 옹이
  const wood = heightCanvas(256, (u, v) => {
    const warp = fbm(u * 2, v * 4, seed + 21, 3, 2) * 1.6;
    const ring = Math.sin((v * 22 + warp * 6) * Math.PI) * 0.5 + 0.5;
    return ring * 0.55 + fbm(u * 24, v * 3, seed + 23, 3, 3) * 0.45;
  }, (h) => [118 + h * 70, 80 + h * 46, 46 + h * 26], 2.0);

  // 풀 디테일(정점 색에 곱해지는 회색 변조)
  const grass = heightCanvas(256, (u, v) => fbm(u * 16, v * 16, seed + 31, 4, 16), (h, u, v) => {
    const blade = hash2(Math.floor(u * 256), Math.floor(v * 256), seed + 33);
    const k = 175 + h * 70 + (blade - 0.5) * 36;
    return [k, k, k];
  }, 1.5);

  // 먼지 스프라이트
  const dc = document.createElement('canvas');
  dc.width = dc.height = 64;
  const dctx = dc.getContext('2d');
  const g = dctx.createRadialGradient(32, 32, 2, 32, 32, 31);
  g.addColorStop(0, 'rgba(255,255,255,0.9)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.35)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  dctx.fillStyle = g;
  dctx.fillRect(0, 0, 64, 64);
  const dust = new THREE.CanvasTexture(dc);
  dust.colorSpace = THREE.SRGBColorSpace;

  return { stone, wood, grass, dust };
}

// 법선 기준 박스 투영 UV(월드 스케일 텍셀 밀도 유지). 긴 축을 u로 둬서 나뭇결이 길이 방향을 따른다.
export function applyBoxUV(geo, scale = 0.7, ou = 0, ov = 0) {
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  const dims = [bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z];
  const pos = geo.attributes.position, nor = geo.attributes.normal;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const p = [pos.getX(i), pos.getY(i), pos.getZ(i)];
    const n = [Math.abs(nor.getX(i)), Math.abs(nor.getY(i)), Math.abs(nor.getZ(i))];
    const ax = n[0] > n[1] && n[0] > n[2] ? 0 : n[1] > n[2] ? 1 : 2;
    let a = (ax + 1) % 3, b = (ax + 2) % 3;
    if (dims[b] > dims[a]) [a, b] = [b, a];
    uv[i * 2] = p[a] * scale + ou;
    uv[i * 2 + 1] = p[b] * scale + ov;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

// ---------------------------------------------------------------- 하늘
export function createSky(sunDir, zenith, horizon) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      sunDir: { value: sunDir.clone() },
      zenith: { value: zenith.clone() },
      horizon: { value: horizon.clone() },
      sunColor: { value: new THREE.Color(1.0, 0.86, 0.66) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = position;
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = p.xyww;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 sunDir, zenith, horizon, sunColor;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float h = d.y;
        vec3 col = mix(horizon, zenith, pow(clamp(h, 0.0, 1.0), 0.55));
        col = mix(col, horizon * 0.85, smoothstep(0.0, -0.25, h));
        float s = max(dot(d, normalize(sunDir)), 0.0);
        col += sunColor * (pow(s, 900.0) * 30.0 + pow(s, 12.0) * 0.35 + pow(s, 3.0) * 0.08);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 16), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  return mesh;
}

// ---------------------------------------------------------------- 지형
export function createTerrain(seed, textures) {
  const B = PLAY_BOUNDS;
  // 물리 바닥(y=0)과 정확히 일치하는 평지 + 경계 밖으로 솟는 구릉
  const heightAt = (x, z) => {
    const dx = Math.max(0, Math.abs(x) - B.x);
    const dz = Math.max(0, -z + B.zMin, z - B.zMax);
    const d = Math.hypot(dx, dz);
    if (d <= 0) return 0;
    const m = smooth(0, 120, d);
    const n = fbm(x * 0.0045 + 50, z * 0.0045 + 50, seed + 101, 5);
    const ridge = 1 - Math.abs(fbm(x * 0.002, z * 0.002, seed + 151, 3) * 2 - 1);
    return m * m * (6 + n * 70 + ridge * 40 * m);
  };

  const size = 1400, seg = 240;
  const geo = new THREE.PlaneGeometry(size, size, seg, seg);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const cA = new THREE.Color(0x56732f), cB = new THREE.Color(0x7d8f3e), cDirt = new THREE.Color(0x7d6a4c);
  const cTrod = new THREE.Color(0x6f6a45), cHigh = new THREE.Color(0x3f5a2a), cRock = new THREE.Color(0x7c7a72);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const y = heightAt(x, z);
    pos.setY(i, y);
    const n = fbm(x * 0.03, z * 0.03, seed + 201, 4);
    c.copy(cA).lerp(cB, smooth(0.35, 0.7, n));
    // 투석기 → 성으로 이어지는 흙길
    const pathW = 2.6 + fbm(z * 0.05, 3.3, seed + 211, 3) * 2.5;
    const pathX = (fbm(z * 0.02, 1.7, seed + 213, 2) - 0.5) * 6;
    const onPath = (1 - smooth(pathW * 0.6, pathW, Math.abs(x - pathX))) * smooth(12, 4, z) * smooth(-70, -24, z);
    c.lerp(cDirt, onPath * 0.85);
    // 성 주변의 짓밟힌 땅, 투석기 진지
    const camp = 1 - smooth(5, 12 + n * 5, Math.hypot(x, z));
    const siege = (1 - smooth(16 + n * 8, 28 + n * 8, Math.abs(x))) * smooth(-75, -68, z) * smooth(-28, -36, z);
    c.lerp(cTrod, Math.max(camp, siege) * 0.8);
    // 고도와 경사
    c.lerp(cHigh, smooth(5, 50, y) * 0.6);
    const slope = Math.abs(heightAt(x + 4, z) - heightAt(x - 4, z)) + Math.abs(heightAt(x, z + 4) - heightAt(x, z - 4));
    c.lerp(cRock, smooth(4.5, 9, slope) * 0.7);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 6, pos.getZ(i) / 6);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, map: textures.grass.map, normalMap: textures.grass.normal, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 1, metalness: 0 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return { mesh, heightAt };
}

// ---------------------------------------------------------------- 숲과 바위
export function createForest(seed, heightAt, count = 700) {
  const rng = createRng(seed + 404);
  const group = new THREE.Group();
  const pineFol = mergeGeometries([
    new THREE.ConeGeometry(1.6, 3.2, 7).translate(0, 2.6, 0),
    new THREE.ConeGeometry(1.25, 2.6, 7).translate(0, 4.0, 0),
    new THREE.ConeGeometry(0.85, 2.0, 7).translate(0, 5.2, 0),
  ]);
  const roundFol = new THREE.IcosahedronGeometry(1.9, 1).translate(0, 3.6, 0);
  {
    const p = roundFol.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const s = 1 + (hash2(Math.round(p.getX(i) * 10), Math.round(p.getY(i) * 10 + p.getZ(i) * 7), seed) - 0.5) * 0.3;
      p.setXYZ(i, p.getX(i) * s, 3.6 + (p.getY(i) - 3.6) * s * 0.85, p.getZ(i) * s);
    }
    roundFol.computeVertexNormals();
  }
  const trunk = new THREE.CylinderGeometry(0.18, 0.28, 2.2, 6).translate(0, 1.1, 0);
  const folMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, flatShading: true });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5b4330, roughness: 1 });
  const pines = new THREE.InstancedMesh(pineFol, folMat, count);
  const rounds = new THREE.InstancedMesh(roundFol, folMat, count);
  const trunks = new THREE.InstancedMesh(trunk, trunkMat, count * 2);
  let np = 0, nr = 0, nt = 0;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  const col = new THREE.Color();
  const B = PLAY_BOUNDS;
  let tries = 0;
  while (np + nr < count && tries++ < count * 20) {
    const a = rng() * Math.PI * 2, r = 30 + Math.pow(rng(), 0.7) * 480;
    const x = Math.sin(a) * r, z = -40 + Math.cos(a) * r;
    // 사선(射線)과 성 주변은 비워 둔다
    // 사격 원뿔(±35°)과 성 주변에는 나무를 두지 않는다(돌이 시각적으로 관통하지 않도록)
    if (z < 25 && Math.abs(x) < 14 + Math.max(0, -z) * 0.75) continue;
    if (Math.abs(x) < 45 && z > -90 && z < -20) continue;
    const inside = Math.abs(x) < B.x && z > B.zMin && z < B.zMax;
    if (inside && rng() < 0.4) continue;
    const y = heightAt(x, z);
    if (y > 60) continue;
    const sc = 0.75 + rng() * 0.7;
    q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, rng() * 6.28);
    s.set(sc, sc * (0.85 + rng() * 0.35), sc);
    p.set(x, y - 0.1, z);
    m.compose(p, q, s);
    const pine = rng() < 0.6;
    if (pine) {
      pines.setMatrixAt(np, m);
      col.setHSL(0.27 + rng() * 0.05, 0.42, 0.2 + rng() * 0.07);
      pines.setColorAt(np++, col);
    } else {
      rounds.setMatrixAt(nr, m);
      col.setHSL(0.2 + rng() * 0.08, 0.45, 0.27 + rng() * 0.08);
      rounds.setColorAt(nr++, col);
    }
    trunks.setMatrixAt(nt++, m);
  }
  pines.count = np; rounds.count = nr; trunks.count = nt;
  for (const im of [pines, rounds, trunks]) {
    im.castShadow = true;
    im.receiveShadow = true;
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    group.add(im);
  }

  // 바위
  const rockGeo = new THREE.DodecahedronGeometry(1, 0);
  const rocks = new THREE.InstancedMesh(rockGeo, new THREE.MeshStandardMaterial({ color: 0x8a867c, roughness: 0.95, flatShading: true }), 160);
  let nk = 0;
  for (let i = 0; i < 400 && nk < 160; i++) {
    const x = (rng() - 0.5) * 220, z = 40 - rng() * 220;
    if (Math.abs(x) < 14 && z > -100 && z < 14) continue;
    if (Math.abs(x) < 30 && z > -80 && z < -25) continue;
    const sc = 0.25 + Math.pow(rng(), 3) * 1.6;
    q.setFromEuler(new THREE.Euler(rng() * 3, rng() * 3, rng() * 3));
    s.set(sc * (1 + rng() * 0.6), sc * 0.6, sc);
    p.set(x, heightAt(x, z) + sc * 0.15, z);
    m.compose(p, q, s);
    rocks.setMatrixAt(nk++, m);
  }
  rocks.count = nk;
  rocks.castShadow = rocks.receiveShadow = true;
  group.add(rocks);
  return group;
}

// ---------------------------------------------------------------- 투석기 (오나거형)
export const CATAPULT = { pivot: new THREE.Vector3(0, 1.05, 0.9), armLen: 3.0, bucketOff: 0.5, rest: THREE.MathUtils.degToRad(8), stop: THREE.MathUtils.degToRad(97) };

export function createCatapult(textures) {
  const wood = new THREE.MeshStandardMaterial({ map: textures.wood.map, normalMap: textures.wood.normal, color: 0xb08866, roughness: 0.85 });
  const darkWood = new THREE.MeshStandardMaterial({ map: textures.wood.map, normalMap: textures.wood.normal, color: 0x7a5a40, roughness: 0.9 });
  const iron = new THREE.MeshStandardMaterial({ color: 0x3a3836, roughness: 0.55, metalness: 0.8 });
  const rope = new THREE.MeshStandardMaterial({ color: 0x9c8460, roughness: 1 });
  const group = new THREE.Group();
  const add = (geo, mat, x, y, z, parent = group) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const beam = (sx, sy, sz, mat = wood) => applyBoxUV(new THREE.BoxGeometry(sx, sy, sz), 0.8);

  for (const sx of [-0.78, 0.78]) {
    add(beam(0.28, 0.32, 5.0), wood, sx, 0.85, 0.2);
    // 앞 기둥(정지대 지지)
    const post = add(beam(0.24, 2.3, 0.26), wood, sx, 1.95, 0.55);
    post.rotation.x = -0.08;
    const brace = add(beam(0.18, 0.18, 2.2), darkWood, sx, 1.6, -0.3);
    brace.rotation.x = -0.95;
    const brace2 = add(beam(0.18, 0.18, 2.0), darkWood, sx, 1.65, 1.35);
    brace2.rotation.x = 0.85;
  }
  for (const z of [-2.1, -0.6, 2.4]) add(beam(1.85, 0.24, 0.26), darkWood, 0, 0.85, z);
  // 정지대 + 가죽 완충재
  add(beam(1.9, 0.28, 0.3), wood, 0, 3.0, 0.48);
  add(new THREE.CylinderGeometry(0.2, 0.2, 0.9, 10).rotateZ(Math.PI / 2), rope, 0, 2.96, 0.68);
  // 바퀴
  const wheelGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.18, 18).rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.26, 10).rotateZ(Math.PI / 2);
  for (const sx of [-1.0, 1.0]) for (const z of [-1.5, 1.7]) {
    add(wheelGeo, darkWood, sx, 0.62, z);
    add(hubGeo, iron, sx * 1.02, 0.62, z);
  }
  // 비틀림 밧줄(스케인)
  add(new THREE.CylinderGeometry(0.3, 0.3, 1.3, 14).rotateZ(Math.PI / 2), rope, CATAPULT.pivot.x, CATAPULT.pivot.y, CATAPULT.pivot.z);
  for (const sx of [-0.78, 0.78]) add(new THREE.CylinderGeometry(0.36, 0.36, 0.1, 14).rotateZ(Math.PI / 2), iron, sx * 0.86, CATAPULT.pivot.y, CATAPULT.pivot.z);

  // 회전팔 (피벗에서 +Z, 회전은 X축 기준)
  const arm = new THREE.Group();
  arm.position.copy(CATAPULT.pivot);
  group.add(arm);
  const L = CATAPULT.armLen;
  add(beam(0.22, 0.22, L).translate(0, 0, L / 2), wood, 0, 0, 0, arm);
  for (const t of [0.3, 0.55, 0.8]) add(new THREE.BoxGeometry(0.26, 0.26, 0.06), iron, 0, 0, L * t, arm);
  const cup = new THREE.SphereGeometry(0.66, 18, 8, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.42);
  const cupMesh = add(cup, darkWood, 0, 0.42, L, arm);
  cupMesh.material = darkWood.clone();
  cupMesh.material.side = THREE.DoubleSide;
  // 버킷 기준점(돌 중심)
  const bucket = new THREE.Object3D();
  bucket.position.set(0, CATAPULT.bucketOff, L);
  arm.add(bucket);

  const setArm = (alpha) => { arm.rotation.x = -alpha; };
  setArm(CATAPULT.rest);

  // 팔 각도 α에서의 버킷 위치(투석기 로컬) → 실제 발사 지점
  const o = CATAPULT.bucketOff;
  const releaseLocal = (alpha, out) => out.set(0, CATAPULT.pivot.y + Math.sin(alpha) * L + o * Math.cos(alpha), CATAPULT.pivot.z + Math.cos(alpha) * L - o * Math.sin(alpha));

  return { group, arm, bucket, setArm, releaseLocal };
}

// ---------------------------------------------------------------- 깃발 비주얼
export function createFlagVisual(color, textures) {
  const group = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ map: textures.wood.map, color: 0x6a4b33, roughness: 0.9 });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x3b2c20, roughness: 0.7 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9a93a, roughness: 0.35, metalness: 1 });
  const base = new THREE.Mesh(applyBoxUV(new THREE.BoxGeometry(0.6, 0.24, 0.6), 1), baseMat);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.5, 8).translate(0, 0.12 + 1.25, 0), poleMat);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8).translate(0, 2.66, 0), gold);
  for (const m of [base, pole, knob]) { m.castShadow = true; m.receiveShadow = true; group.add(m); }
  const W = 1.25, H = 0.8;
  const clothGeo = new THREE.PlaneGeometry(W, H, 14, 7).translate(W / 2, 0, 0);
  const clothMat = new THREE.MeshStandardMaterial({ color, roughness: 0.85, side: THREE.DoubleSide, emissive: color, emissiveIntensity: 0.08 });
  const cloth = new THREE.Mesh(clothGeo, clothMat);
  cloth.castShadow = true;
  const holder = new THREE.Group();
  holder.position.set(0, 2.15, 0);
  holder.add(cloth);
  group.add(holder);
  const rest = clothGeo.attributes.position.array.slice();
  const phase = (color % 97) * 0.13; // 결정적 위상

  // 바람 방향(깃대 로컬 XZ 각도)과 세기로 펄럭임
  const update = (t, localAngle, strength) => {
    holder.rotation.y = localAngle;
    const p = clothGeo.attributes.position;
    const amp = 0.06 + strength * 0.05;
    for (let i = 0; i < p.count; i++) {
      const x = rest[i * 3], y = rest[i * 3 + 1];
      const u = x / W;
      p.setZ(i, Math.sin(x * 4.2 - t * (5 + strength * 2) + phase) * amp * u + Math.sin(y * 3 + t * 3.1) * 0.02 * u);
      p.setY(i, y - u * u * 0.12 / (1 + strength));
    }
    p.needsUpdate = true;
    clothGeo.computeVertexNormals();
  };
  return { group, update, clothMat };
}
