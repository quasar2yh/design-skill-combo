// 배경 월드: 하늘/달/별, 안개, 조명, 길 조각 풀, 인스턴싱한 숲(나무/풀/돌/버섯), 떠다니는 반딧불.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CONFIG } from './config.js';
import { createRng } from './rng.js';
import { addRim, paint, paintBy, makePointsMaterial } from './materials.js';

const P = CONFIG.palette;
const FOG_COLOR = 0x22345a; // 남색 하늘의 지평선 쪽 안개
const TILE_LEN = 20;
const TILE_COUNT = 6;
const DECOR_BEHIND = 14;
const DECOR_WINDOW = 104; // dist-14 ~ dist+90

export class World {
  constructor(scene, worldGroup, renderer) {
    this.scene = scene;
    this.group = worldGroup;
    this.rng = createRng(777);
    scene.fog = new THREE.Fog(FOG_COLOR, CONFIG.fogNear, CONFIG.fogFar);
    scene.background = new THREE.Color(FOG_COLOR);

    this.buildSky();
    this.buildLights();
    this.buildGround(renderer);
    this.decor = [];
    this.buildForest();
    this.buildMotes();
  }

  // ---------------- 하늘 ----------------
  buildSky() {
    const sky = new THREE.Group();
    this.sky = sky;
    const geo = new THREE.SphereGeometry(400, 32, 16);
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uTop: { value: new THREE.Color(0x0c1530) },
        uMid: { value: new THREE.Color(P.night) },
        uHorizon: { value: new THREE.Color(FOG_COLOR) },
        uMoonDir: { value: new THREE.Vector3(-0.62, 0.5, -1).normalize() },
        uMoon: { value: new THREE.Color(P.moon) },
      },
      vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }`,
      fragmentShader: `
        uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHorizon; uniform vec3 uMoonDir; uniform vec3 uMoon;
        varying vec3 vDir;
        void main(){
          float h = vDir.y;
          vec3 c = mix(uHorizon, uMid, smoothstep(0.0, 0.18, h));
          c = mix(c, uTop, smoothstep(0.18, 0.75, h));
          float m = max(dot(normalize(vDir), uMoonDir), 0.0);
          c += uMoon * (pow(m, 18.0) * 0.18 + pow(m, 4.0) * 0.05);
          gl_FragColor = vec4(c, 1.0);
        }`,
    });
    const dome = new THREE.Mesh(geo, mat);
    dome.renderOrder = -10;
    dome.frustumCulled = false;
    sky.add(dome);

    // 달: HDR 원판(블룸)
    const moonDir = mat.uniforms.uMoonDir.value.clone();
    const moon = new THREE.Mesh(
      new THREE.CircleGeometry(14, 40),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(P.moon).multiplyScalar(1.7), fog: false, depthWrite: false }),
    );
    moon.position.copy(moonDir).multiplyScalar(330);
    moon.lookAt(0, 0, 0);
    moon.renderOrder = -9;
    sky.add(moon);

    // 별
    const n = 700;
    const pos = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    const size = new Float32Array(n);
    const alpha = new Float32Array(n);
    const r = createRng(99);
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const u = r.next() * Math.PI * 2;
      const v = 0.06 + Math.pow(r.next(), 0.7) * 0.94;
      const y = v;
      const rr = Math.sqrt(1 - y * y);
      pos[i * 3] = Math.cos(u) * rr * 340;
      pos[i * 3 + 1] = y * 340;
      pos[i * 3 + 2] = Math.sin(u) * rr * 340;
      c.set(r.chance(0.2) ? 0xffe9b8 : P.moon).multiplyScalar(0.6 + r.next() * 1.0);
      col.set([c.r, c.g, c.b], i * 3);
      size[i] = 0.5 + r.next() * 1.1;
      alpha[i] = 0.5 + r.next() * 0.5;
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    sg.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    sg.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    sg.setAttribute('aAlpha', new THREE.BufferAttribute(alpha, 1));
    this.starMat = makePointsMaterial({ additive: true, flicker: 0.5 });
    const stars = new THREE.Points(sg, this.starMat);
    stars.frustumCulled = false;
    stars.renderOrder = -8;
    sky.add(stars);
    this.scene.add(sky);
  }

  // ---------------- 조명 ----------------
  buildLights() {
    this.hemi = new THREE.HemisphereLight(0x5d78b0, P.shadow, 0.7);
    this.scene.add(this.hemi);

    // 달빛: 앞쪽 위에서 비춰 장애물 윗면/윤곽에 하이라이트, 그림자는 플레이어 쪽으로 드리운다.
    const moon = new THREE.DirectionalLight(P.moon, 2.4);
    moon.position.set(-6, 14, -16);
    moon.target.position.set(0, 0, -8);
    moon.castShadow = true;
    moon.shadow.mapSize.set(2048, 2048);
    const sc = moon.shadow.camera;
    sc.left = -14;
    sc.right = 14;
    sc.top = 22;
    sc.bottom = -22;
    sc.near = 1;
    sc.far = 60;
    moon.shadow.bias = -0.0006;
    moon.shadow.normalBias = 0.03;
    this.scene.add(moon, moon.target);
    this.moonLight = moon;

    // 카메라 쪽 보조광: 장애물 정면이 새까맣게 죽지 않게
    const fill = new THREE.DirectionalLight(0x7d93cc, 0.55);
    fill.position.set(2, 5, 10);
    this.scene.add(fill);
  }

  // ---------------- 길 조각 풀 ----------------
  buildGround(renderer) {
    const tex = new THREE.CanvasTexture(makeGroundCanvas());
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 1, metalness: 0 });
    const geo = new THREE.PlaneGeometry(40, TILE_LEN);
    geo.rotateX(-Math.PI / 2);
    this.tiles = [];
    for (let i = 0; i < TILE_COUNT; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.receiveShadow = true;
      m.userData.d = -TILE_LEN + i * TILE_LEN;
      m.position.z = -(m.userData.d + TILE_LEN / 2);
      this.group.add(m);
      this.tiles.push(m);
    }
    // 바깥 숲바닥(카메라를 따라오는 큰 평면, 안개로 녹아듦)
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0x0c1814, roughness: 1 }),
    );
    floor.position.y = -0.03;
    this.floor = floor;
    this.scene.add(floor);
  }

  // ---------------- 숲(인스턴싱) ----------------
  buildForest() {
    const pineGeo = makePineGeometry();
    const roundGeo = makeRoundTreeGeometry();
    const treeMat = addRim(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }), {
      strength: 0.1,
      power: 3.0,
    });
    const r = this.rng;
    // 띠: [최소 x, 최대 x, 평균 간격, 크기 범위]
    const bands = [
      { x0: 5.6, x1: 8.5, step: 5.2, s0: 0.9, s1: 1.25 },
      { x0: 8.5, x1: 15, step: 3.6, s0: 1.0, s1: 1.5 },
      { x0: 15, x1: 30, step: 2.6, s0: 1.2, s1: 1.9 },
    ];
    const pines = [];
    const rounds = [];
    for (const side of [-1, 1]) {
      for (const b of bands) {
        for (let d = -DECOR_BEHIND + r.next() * b.step; d < DECOR_WINDOW - DECOR_BEHIND; d += b.step * (0.6 + r.next() * 0.8)) {
          const item = { d, side, band: b };
          (r.chance(0.68) ? pines : rounds).push(item);
        }
      }
    }
    this.addDecor(pineGeo, treeMat, pines, (it, m) => {
      const b = it.band;
      const x = it.side * (b.x0 + r.next() * (b.x1 - b.x0));
      const s = b.s0 + r.next() * (b.s1 - b.s0);
      return compose(m, x, 0, -it.d, r.next() * Math.PI * 2, s * (0.9 + r.next() * 0.2), s * (0.85 + r.next() * 0.4));
    }, { castShadow: false });
    this.addDecor(roundGeo, treeMat, rounds, (it, m) => {
      const b = it.band;
      const x = it.side * (b.x0 + r.next() * (b.x1 - b.x0));
      const s = b.s0 + r.next() * (b.s1 - b.s0);
      return compose(m, x, 0, -it.d, r.next() * Math.PI * 2, s, s * (0.9 + r.next() * 0.3));
    }, { castShadow: false });

    // 길가 풀/고사리
    const fernGeo = makeFernGeometry();
    const fernMat = addRim(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true }), { strength: 0.3 });
    const ferns = [];
    for (let d = -DECOR_BEHIND; d < DECOR_WINDOW - DECOR_BEHIND; d += 0.9 + r.next() * 0.9) ferns.push({ d, side: r.chance(0.5) ? -1 : 1 });
    this.addDecor(fernGeo, fernMat, ferns, (it, m) => {
      const x = it.side * (4.35 + r.next() * 2.2);
      const s = 0.6 + r.next() * 0.7;
      return compose(m, x, 0, -it.d, r.next() * 6.28, s, s);
    });

    // 길가 돌
    const stoneGeo = paintBy(new THREE.IcosahedronGeometry(0.35, 0), (x, y) =>
      new THREE.Color(y > 0.12 ? 0x4c6b4a : 0x5d6678),
    );
    const stoneMat = addRim(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, flatShading: true }), { strength: 0.45 });
    const stones = [];
    for (let d = -DECOR_BEHIND; d < DECOR_WINDOW - DECOR_BEHIND; d += 2.2 + r.next() * 2.5) stones.push({ d, side: r.chance(0.5) ? -1 : 1 });
    this.addDecor(stoneGeo, stoneMat, stones, (it, m) => {
      const x = it.side * (4.2 + r.next() * 0.8);
      const s = 0.5 + r.next() * 0.9;
      return compose(m, x, 0.05, -it.d, r.next() * 6.28, s, s * 0.6);
    }, { castShadow: true });

    // 빛나는 버섯(달빛색, 은은한 블룸)
    const mushGeo = makeMushroomGeometry();
    const mushMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.6,
      emissive: new THREE.Color(0x8fc6ff),
      emissiveIntensity: 0.0,
    });
    mushMat.onBeforeCompile = (shader) => {
      // 버텍스 컬러의 알파 대신, 갓(위쪽) 부분만 발광
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying float vCap;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCap = step(0.18, position.y);');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vCap;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(0.55,0.85,1.6) * vCap * 1.1;');
    };
    const mush = [];
    for (let d = -DECOR_BEHIND; d < DECOR_WINDOW - DECOR_BEHIND; d += 3 + r.next() * 5) mush.push({ d, side: r.chance(0.5) ? -1 : 1 });
    this.addDecor(mushGeo, mushMat, mush, (it, m) => {
      const x = it.side * (4.6 + r.next() * 3.5);
      const s = 0.7 + r.next() * 0.8;
      return compose(m, x, 0, -it.d, r.next() * 6.28, s, s);
    });
  }

  addDecor(geometry, material, items, place, { castShadow = false } = {}) {
    const mesh = new THREE.InstancedMesh(geometry, material, items.length);
    mesh.frustumCulled = false; // 부모 그룹이 계속 움직이므로
    mesh.castShadow = castShadow;
    mesh.receiveShadow = false;
    const m = new THREE.Matrix4();
    items.forEach((it, i) => mesh.setMatrixAt(i, place(it, m)));
    mesh.instanceMatrix.needsUpdate = true;
    this.group.add(mesh);
    this.decor.push({ mesh, items, place, m });
  }

  // ---------------- 배경 반딧불(꺼져 가는 빛) ----------------
  buildMotes() {
    const n = 130;
    const r = createRng(4242);
    const pos = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    const size = new Float32Array(n);
    const alpha = new Float32Array(n);
    const c = new THREE.Color(P.firefly);
    for (let i = 0; i < n; i++) {
      const side = r.chance(0.5) ? -1 : 1;
      pos[i * 3] = side * (4.5 + r.next() * 18);
      pos[i * 3 + 1] = 0.4 + r.next() * 4.5;
      pos[i * 3 + 2] = -60 + r.next() * 68;
      const k = 0.8 + r.next() * 1.6;
      col.set([c.r * k, c.g * k, c.b * k], i * 3);
      size[i] = 0.18 + r.next() * 0.28;
      alpha[i] = 0.5 + r.next() * 0.5;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    g.setAttribute('aAlpha', new THREE.BufferAttribute(alpha, 1));
    this.moteMat = makePointsMaterial({ additive: true, flicker: 0.9 });
    this.motes = new THREE.Points(g, this.moteMat);
    this.motes.frustumCulled = false;
    this.scene.add(this.motes);
  }

  reset() {
    // 길 조각/장식을 처음 배치로 되돌림
    this.tiles.forEach((t, i) => {
      t.userData.d = -TILE_LEN + i * TILE_LEN;
      t.position.z = -(t.userData.d + TILE_LEN / 2);
    });
    for (const dec of this.decor) {
      let maxD = -Infinity;
      for (const it of dec.items) maxD = Math.max(maxD, it.d);
      // 이전 판에서 멀리 밀려난 아이템을 창 안으로 접어 넣는다
      for (let i = 0; i < dec.items.length; i++) {
        const it = dec.items[i];
        const span = DECOR_WINDOW;
        it.d = ((((it.d + DECOR_BEHIND) % span) + span) % span) - DECOR_BEHIND;
        dec.mesh.setMatrixAt(i, dec.place(it, dec.m));
      }
      dec.mesh.instanceMatrix.needsUpdate = true;
    }
  }

  /** dist: 달린 거리, moveDelta: 이번 프레임 이동량(배경 반딧불 흐름용) */
  update(dist, moveDelta, time, camera) {
    // 길 조각 재활용
    for (const t of this.tiles) {
      if (t.userData.d + TILE_LEN < dist - 16) {
        t.userData.d += TILE_LEN * TILE_COUNT;
        t.position.z = -(t.userData.d + TILE_LEN / 2);
      }
    }
    // 장식 재활용: 뒤로 지나간 인스턴스를 앞으로 옮긴다
    for (const dec of this.decor) {
      let dirty = false;
      for (let i = 0; i < dec.items.length; i++) {
        const it = dec.items[i];
        if (it.d < dist - DECOR_BEHIND) {
          it.d += DECOR_WINDOW;
          dec.mesh.setMatrixAt(i, dec.place(it, dec.m));
          dirty = true;
        }
      }
      if (dirty) dec.mesh.instanceMatrix.needsUpdate = true;
    }
    // 배경 반딧불은 카메라 공간 상자 안을 흐르며 순환
    const p = this.motes.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let z = p.getZ(i) + moveDelta;
      let y = p.getY(i) + Math.sin(time * 0.7 + i) * 0.004;
      if (z > 8) z -= 68;
      p.setXYZ(i, p.getX(i) + Math.cos(time * 0.5 + i * 1.7) * 0.004, y, z);
    }
    p.needsUpdate = true;
    this.moteMat.uniforms.uTime.value = time;
    this.starMat.uniforms.uTime.value = time;
    this.sky.position.copy(camera.position);
    this.floor.position.x = camera.position.x;
    this.floor.position.z = camera.position.z - 60;
  }

  setPointScale(scale) {
    this.moteMat.uniforms.uScale.value = scale;
    this.starMat.uniforms.uScale.value = scale;
  }
}

// ---------------- 헬퍼 ----------------
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
function compose(m, x, y, z, rotY, sxz, sy) {
  _e.set(0, rotY, 0);
  _q.setFromEuler(_e);
  _p.set(x, y, z);
  _s.set(sxz, sy, sxz);
  return m.compose(_p, _q, _s);
}

function makePineGeometry() {
  const parts = [];
  const trunk = new THREE.CylinderGeometry(0.14, 0.26, 2.2, 6);
  trunk.translate(0, 1.1, 0);
  parts.push(paint(trunk, 0x3a2a22));
  const tiers = [
    [1.7, 2.6, 1.6],
    [1.35, 2.2, 2.9],
    [0.95, 1.9, 4.0],
    [0.55, 1.5, 5.0],
  ];
  tiers.forEach(([rad, h, y], i) => {
    const cone = new THREE.ConeGeometry(rad, h, 7);
    cone.translate(0, y + h / 2 - 0.3, 0);
    const base = new THREE.Color(i % 2 ? 0x12291f : 0x173326);
    const tip = new THREE.Color(0x27503f);
    parts.push(
      paintBy(cone, (x, yy) => {
        const k = THREE.MathUtils.clamp((yy - y) / h, 0, 1);
        return base.clone().lerp(tip, k * 0.6);
      }),
    );
  });
  return mergeGeometries(parts);
}

function makeRoundTreeGeometry() {
  const parts = [];
  const trunk = new THREE.CylinderGeometry(0.16, 0.3, 2.8, 6);
  trunk.translate(0, 1.4, 0);
  parts.push(paint(trunk, 0x3b2c25));
  const blobs = [
    [0, 3.4, 0, 1.5],
    [0.8, 2.9, 0.3, 1.0],
    [-0.7, 3.0, -0.2, 1.1],
    [0.1, 4.3, 0.1, 1.0],
  ];
  for (const [x, y, z, r] of blobs) {
    const s = new THREE.IcosahedronGeometry(r, 1);
    s.translate(x, y, z);
    parts.push(paintBy(s, (px, py) => new THREE.Color(py > y + r * 0.3 ? 0x2c5a45 : 0x173328)));
  }
  return mergeGeometries(parts);
}

function makeFernGeometry() {
  const parts = [];
  for (let i = 0; i < 5; i++) {
    const blade = new THREE.ConeGeometry(0.12, 0.9, 4);
    blade.translate(0, 0.45, 0);
    blade.rotateZ(0.5 + (i % 2) * 0.2);
    blade.rotateY((i / 5) * Math.PI * 2);
    parts.push(paintBy(blade, (x, y) => new THREE.Color(y > 0.4 ? 0x4a7d4c : 0x234a35)));
  }
  return mergeGeometries(parts);
}

function makeMushroomGeometry() {
  const parts = [];
  const stem = new THREE.CylinderGeometry(0.04, 0.05, 0.2, 5);
  stem.translate(0, 0.1, 0);
  parts.push(paint(stem, 0xd9d6c8));
  const cap = new THREE.SphereGeometry(0.11, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2);
  cap.translate(0, 0.19, 0);
  parts.push(paint(cap, 0x9fd0ff));
  const stem2 = stem.clone();
  stem2.scale(0.7, 0.7, 0.7);
  stem2.translate(0.14, 0, 0.05);
  parts.push(paint(stem2, 0xd9d6c8));
  const cap2 = new THREE.SphereGeometry(0.08, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2);
  cap2.translate(0.14, 0.19 * 0.7 + 0.02, 0.05);
  parts.push(paint(cap2, 0x9fd0ff));
  return mergeGeometries(parts);
}

/** 1024×512 길 텍스처: 가운데 흙길(바퀴 자국 같은 세 줄 차선 흔적), 양옆 이끼 숲바닥. z방향으로 이음매 없음. */
function makeGroundCanvas() {
  const W = 1024;
  const H = 512;
  const ppm = W / 40; // m당 픽셀
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d');
  const r = createRng(31337);
  ctx.fillStyle = '#13251f';
  ctx.fillRect(0, 0, W, H);
  const dot = (x, y, rx, ry, color) => {
    ctx.fillStyle = color;
    for (const oy of [-H, 0, H]) {
      ctx.beginPath();
      ctx.ellipse(x, y + oy, rx, ry, r.next() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  for (let i = 0; i < 2600; i++) {
    dot(r.next() * W, r.next() * H, 2 + r.next() * 7, 1 + r.next() * 4, r.pick(['#1b3229', '#0f1d1a', '#22402f', '#2b3d2a', '#162a22']));
  }
  // 흙길: 주기 함수로 가장자리를 흔들어 z방향 이음매 제거
  const cx = W / 2;
  for (let y = 0; y < H; y++) {
    const a = (y / H) * Math.PI * 2;
    const e = Math.sin(a * 3) * 0.22 + Math.sin(a * 7 + 1.3) * 0.1 + Math.sin(a * 13 + 0.4) * 0.05;
    const hw = (4.25 + e) * ppm;
    const grad = ctx.createLinearGradient(cx - hw, 0, cx + hw, 0);
    grad.addColorStop(0, '#2b2a22');
    grad.addColorStop(0.07, '#4a4134');
    grad.addColorStop(0.5, '#544a3c');
    grad.addColorStop(0.93, '#4a4134');
    grad.addColorStop(1, '#2b2a22');
    ctx.fillStyle = grad;
    ctx.fillRect(cx - hw, y, hw * 2, 1);
  }
  // 차선 흔적(살짝 밝게 다져진 흙)
  for (const lx of [-2.5, 0, 2.5]) {
    const g = ctx.createLinearGradient(cx + (lx - 0.7) * ppm, 0, cx + (lx + 0.7) * ppm, 0);
    g.addColorStop(0, 'rgba(120,108,90,0)');
    g.addColorStop(0.5, 'rgba(126,114,96,0.22)');
    g.addColorStop(1, 'rgba(120,108,90,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx + (lx - 0.7) * ppm, 0, 1.4 * ppm, H);
  }
  // 자갈/흙 알갱이
  for (let i = 0; i < 1500; i++) {
    const x = cx + (r.next() * 2 - 1) * 4.0 * ppm;
    dot(x, r.next() * H, 0.8 + r.next() * 2.6, 0.6 + r.next() * 2, r.pick(['#665b4b', '#3a332a', '#6f6555', '#2f2a23', '#57534c']));
  }
  // 길로 번진 이끼
  for (let i = 0; i < 160; i++) {
    const side = r.chance(0.5) ? -1 : 1;
    dot(cx + side * (3.6 + r.next() * 0.9) * ppm, r.next() * H, 3 + r.next() * 8, 2 + r.next() * 4, r.pick(['#24402f', '#1b3229', '#2e4a33']));
  }
  return cv;
}
