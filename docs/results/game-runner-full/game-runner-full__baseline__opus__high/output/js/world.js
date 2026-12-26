// 배경 · 길 조각(풀) · 장애물/반딧불 인스턴싱 렌더러
import * as THREE from 'three';
import { CFG, PALETTE, OBST, laneX } from './config.js';

const tmpM = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();
const tmpP = new THREE.Vector3();
const tmpS = new THREE.Vector3();
const tmpC = new THREE.Color();
const ID_Q = new THREE.Quaternion();

function rand(a, b) { return a + Math.random() * (b - a); }

function hdr(hex, k) { return new THREE.Color(hex).multiplyScalar(k); }

// ---------------------------------------------------------------- 하늘 · 조명
export function buildEnvironment(scene) {
  scene.background = new THREE.Color(PALETTE.night);
  scene.fog = new THREE.Fog(PALETTE.night, CFG.fogNear, CFG.fogFar);

  scene.add(new THREE.HemisphereLight(0x5c78b8, PALETTE.forest, 1.15));
  const moonLight = new THREE.DirectionalLight(PALETTE.moon, 1.9);
  moonLight.position.set(-6, 14, -12);
  scene.add(moonLight);
  const fill = new THREE.DirectionalLight(0x7890d0, 0.7);
  fill.position.set(4, 6, 12);
  scene.add(fill);

  // 달
  const moon = new THREE.Mesh(
    new THREE.CircleGeometry(9, 40),
    new THREE.MeshBasicMaterial({ color: hdr(PALETTE.moon, 2.2), fog: false })
  );
  moon.position.set(-38, 48, -175);
  moon.lookAt(0, 3, 6);
  scene.add(moon);
  const halo = new THREE.Mesh(
    new THREE.CircleGeometry(26, 40),
    new THREE.MeshBasicMaterial({ map: radialTexture(), color: hdr(PALETTE.moon, 0.35), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })
  );
  halo.position.copy(moon.position).add(new THREE.Vector3(0, 0, 1));
  halo.lookAt(0, 3, 6);
  scene.add(halo);

  // 별
  const n = 500, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const th = Math.random() * Math.PI - Math.PI; // 앞쪽 반구
    const ph = rand(0.08, 1.2);
    const r = 190;
    pos[i * 3] = Math.cos(th) * Math.cos(ph) * r;
    pos[i * 3 + 1] = Math.sin(ph) * r;
    pos[i * 3 + 2] = Math.sin(th) * Math.cos(ph) * r;
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xbcd0ff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 }));
  scene.add(stars);
  return { moonLight };
}

let _radial = null;
export function radialTexture() {
  if (_radial) return _radial;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.25, 'rgba(255,255,255,0.45)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  _radial = new THREE.CanvasTexture(c);
  return _radial;
}

function pathTexture() {
  const W = 256, H = 256;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#4b4233'; g.fillRect(0, 0, W, H);
  // 차선마다 밟혀서 밝아진 흙길
  [0.2024, 0.5, 0.7976].forEach((u) => {
    const x = u * W;
    const gr = g.createLinearGradient(x - 30, 0, x + 30, 0);
    gr.addColorStop(0, 'rgba(120,110,90,0)');
    gr.addColorStop(0.5, 'rgba(130,120,98,0.55)');
    gr.addColorStop(1, 'rgba(120,110,90,0)');
    g.fillStyle = gr; g.fillRect(x - 30, 0, 60, H);
  });
  // 가장자리 어둡게
  const eg = g.createLinearGradient(0, 0, W, 0);
  eg.addColorStop(0, 'rgba(15,29,26,0.9)'); eg.addColorStop(0.08, 'rgba(15,29,26,0)');
  eg.addColorStop(0.92, 'rgba(15,29,26,0)'); eg.addColorStop(1, 'rgba(15,29,26,0.9)');
  g.fillStyle = eg; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 900; i++) {
    const l = Math.random() < 0.5 ? 'rgba(20,18,14,0.5)' : 'rgba(150,140,120,0.35)';
    g.fillStyle = l;
    const s = Math.random() * 2.5 + 0.5;
    g.fillRect(Math.random() * W, Math.random() * H, s, s);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function groundTexture() {
  const W = 128;
  const c = document.createElement('canvas'); c.width = c.height = W;
  const g = c.getContext('2d');
  g.fillStyle = '#16302a'; g.fillRect(0, 0, W, W);
  for (let i = 0; i < 700; i++) {
    g.fillStyle = Math.random() < 0.5 ? 'rgba(8,18,16,0.6)' : 'rgba(40,80,64,0.4)';
    g.fillRect(Math.random() * W, Math.random() * W, 2, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------------------------------------------------------------- 숲길 조각 (재사용 풀)
const CHUNK_LEN = 32;
const CHUNK_COUNT = 4;
const TREES_PER_SIDE = 9;

export class Scenery {
  constructor(scene) {
    this.group = new THREE.Group();
    scene.add(this.group);
    const pathMat = new THREE.MeshStandardMaterial({ map: pathTexture(), roughness: 1 });
    pathMat.map.repeat.set(1, CHUNK_LEN / 8);
    const gTex = groundTexture(); gTex.repeat.set(5, 8);
    const groundMat = new THREE.MeshStandardMaterial({ map: gTex, roughness: 1 });
    const pathGeo = new THREE.PlaneGeometry(8.6, CHUNK_LEN).rotateX(-Math.PI / 2);
    // 길 양옆 숲 바닥 (길과 겹치지 않게 분리해 먼 거리 z-fighting 방지)
    const groundGeo = new THREE.PlaneGeometry(34, CHUNK_LEN).rotateX(-Math.PI / 2);

    this.trunkGeo = new THREE.CylinderGeometry(0.22, 0.34, 1, 6).translate(0, 0.5, 0);
    this.foliageGeo = new THREE.ConeGeometry(1, 1, 7).translate(0, 0.5, 0);
    this.bushGeo = new THREE.IcosahedronGeometry(1, 0);
    this.stoneGeo = new THREE.DodecahedronGeometry(1, 0);
    this.mushGeo = new THREE.SphereGeometry(1, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2);
    this.trunkMat = new THREE.MeshStandardMaterial({ color: 0x3a2a22, roughness: 1, flatShading: true });
    this.foliageMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: true });
    this.bushMat = new THREE.MeshStandardMaterial({ color: 0x1a3d33, roughness: 1, flatShading: true });
    this.stoneMat = new THREE.MeshStandardMaterial({ color: 0x8a96b0, roughness: 0.8, flatShading: true });
    this.mushMat = new THREE.MeshBasicMaterial({ color: hdr(0x8fe8ff, 1.6) });

    this.chunks = [];
    for (let i = 0; i < CHUNK_COUNT; i++) {
      const g = new THREE.Group();
      const path = new THREE.Mesh(pathGeo, pathMat);
      path.position.y = 0.001;
      g.add(path);
      for (const side of [-1, 1]) {
        const ground = new THREE.Mesh(groundGeo, groundMat);
        ground.position.x = side * (4.3 + 17);
        g.add(ground);
      }
      const trunks = new THREE.InstancedMesh(this.trunkGeo, this.trunkMat, TREES_PER_SIDE * 2);
      const foliage = new THREE.InstancedMesh(this.foliageGeo, this.foliageMat, TREES_PER_SIDE * 2 * 3);
      const bushes = new THREE.InstancedMesh(this.bushGeo, this.bushMat, 14);
      const stones = new THREE.InstancedMesh(this.stoneGeo, this.stoneMat, 22);
      const mush = new THREE.InstancedMesh(this.mushGeo, this.mushMat, 8);
      [trunks, foliage, bushes, stones, mush].forEach((m) => { g.add(m); });
      const ch = { group: g, trunks, foliage, bushes, stones, mush };
      this.randomize(ch);
      g.position.z = -i * CHUNK_LEN + CHUNK_LEN / 2 - 4;
      this.group.add(g);
      this.chunks.push(ch);
    }
    this.initialZ = this.chunks.map((c) => c.group.position.z);
  }

  randomize(ch) {
    let fi = 0;
    for (let s = 0; s < 2; s++) {
      const side = s === 0 ? -1 : 1;
      for (let i = 0; i < TREES_PER_SIDE; i++) {
        const k = s * TREES_PER_SIDE + i;
        const x = side * (6.4 + Math.pow(Math.random(), 0.8) * 18);
        const z = (i + Math.random()) / TREES_PER_SIDE * CHUNK_LEN - CHUNK_LEN / 2;
        const sc = rand(0.85, 1.6);
        const th = rand(2.2, 3.4) * sc;
        tmpM.compose(tmpP.set(x, 0, z), ID_Q, tmpS.set(sc, th, sc));
        ch.trunks.setMatrixAt(k, tmpM);
        for (let j = 0; j < 3; j++) {
          const r = (2.0 - j * 0.5) * sc;
          const h = (3.4 - j * 0.6) * sc;
          const y = th * 0.7 + j * 1.5 * sc;
          tmpQ.setFromAxisAngle(tmpP.set(0, 1, 0), Math.random() * 6);
          tmpM.compose(tmpP.set(x, y, z), tmpQ, tmpS.set(r, h, r));
          ch.foliage.setMatrixAt(fi, tmpM);
          tmpC.setHSL(0.44 + rand(-0.04, 0.04), 0.42, rand(0.17, 0.27), THREE.SRGBColorSpace);
          ch.foliage.setColorAt(fi, tmpC);
          fi++;
        }
      }
    }
    for (let i = 0; i < 14; i++) {
      const side = i % 2 ? 1 : -1;
      const sc = rand(0.5, 1.1);
      tmpM.compose(tmpP.set(side * rand(5.0, 7.5), sc * 0.3, rand(-CHUNK_LEN / 2, CHUNK_LEN / 2)), ID_Q, tmpS.set(sc * 1.3, sc * 0.8, sc));
      ch.bushes.setMatrixAt(i, tmpM);
    }
    for (let i = 0; i < 22; i++) {
      const side = i % 2 ? 1 : -1;
      const sc = rand(0.12, 0.28);
      tmpQ.setFromAxisAngle(tmpP.set(0, 1, 0), Math.random() * 6);
      tmpM.compose(tmpP.set(side * rand(4.25, 4.6), sc * 0.4, (i >> 1) / 11 * CHUNK_LEN - CHUNK_LEN / 2 + rand(0, 2)), tmpQ, tmpS.set(sc * 1.3, sc, sc));
      ch.stones.setMatrixAt(i, tmpM);
    }
    for (let i = 0; i < 8; i++) {
      const side = i % 2 ? 1 : -1;
      const sc = rand(0.08, 0.16);
      tmpM.compose(tmpP.set(side * rand(4.7, 8), 0.02, rand(-CHUNK_LEN / 2, CHUNK_LEN / 2)), ID_Q, tmpS.set(sc, sc * 0.7, sc));
      ch.mush.setMatrixAt(i, tmpM);
    }
    [ch.trunks, ch.foliage, ch.bushes, ch.stones, ch.mush].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.computeBoundingSphere();
    });
  }

  update(dz) {
    for (const ch of this.chunks) {
      ch.group.position.z += dz;
      if (ch.group.position.z - CHUNK_LEN / 2 > 12) {
        ch.group.position.z -= CHUNK_LEN * CHUNK_COUNT;
        this.randomize(ch);
      }
    }
  }

  reset() {
    this.chunks.forEach((c, i) => { c.group.position.z = this.initialZ[i]; });
  }
}

// ---------------------------------------------------------------- 장애물 인스턴싱
// 본체 + 달빛 테두리(뒷면 확대 헐). 테두리는 본체와 instanceMatrix를 공유한다.
class Kind {
  constructor(scene, geo, mat, max, outlineScale, outlineMat) {
    this.mesh = new THREE.InstancedMesh(geo, mat, max);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    scene.add(this.mesh);
    if (outlineScale) {
      const og = geo.clone();
      og.scale(outlineScale[0], outlineScale[1], outlineScale[2]);
      this.outline = new THREE.InstancedMesh(og, outlineMat, max);
      this.outline.instanceMatrix = this.mesh.instanceMatrix;
      this.outline.frustumCulled = false;
      this.outline.count = 0;
      scene.add(this.outline);
    }
    this.max = max;
    this.n = 0;
  }
  begin() { this.n = 0; }
  push(x, y, z, sx = 1, sy = 1, sz = 1, q = ID_Q) {
    if (this.n >= this.max) return;
    tmpM.compose(tmpP.set(x, y, z), q, tmpS.set(sx, sy, sz));
    this.mesh.setMatrixAt(this.n++, tmpM);
  }
  end() {
    this.mesh.count = this.n;
    if (this.outline) this.outline.count = this.n;
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

const LOG_LEN = 2.3;
const FULL_LEN = 7.9;

export class ObstacleRenderer {
  constructor(scene) {
    const rim = new THREE.MeshBasicMaterial({ color: hdr(PALETTE.moon, 0.62), side: THREE.BackSide });
    const rimSoft = new THREE.MeshBasicMaterial({ color: hdr(PALETTE.moon, 0.45), side: THREE.BackSide });

    const logGeo = new THREE.CylinderGeometry(0.37, 0.37, LOG_LEN, 12, 1).rotateZ(Math.PI / 2);
    const logMat = new THREE.MeshStandardMaterial({ color: 0x7a5236, roughness: 0.9, flatShading: true });
    const capGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.02, 12).rotateZ(Math.PI / 2);
    const capMat = new THREE.MeshStandardMaterial({ color: 0xc9a77a, roughness: 0.8, emissive: 0x3a2a18, emissiveIntensity: 0.5 });
    const mossGeo = new THREE.SphereGeometry(1, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2);
    const mossMat = new THREE.MeshStandardMaterial({ color: 0x5f9a5a, roughness: 1, flatShading: true, emissive: 0x16301a, emissiveIntensity: 0.6 });

    const branchGeo = new THREE.CylinderGeometry(0.17, 0.2, 1, 7).rotateZ(Math.PI / 2);
    const branchMat = new THREE.MeshStandardMaterial({ color: 0x6a4a34, roughness: 0.9, flatShading: true });
    const leafGeo = new THREE.IcosahedronGeometry(0.3, 0);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x3f8a66, roughness: 0.8, flatShading: true, emissive: 0x0f2a20, emissiveIntensity: 0.7 });
    const vineGeo = new THREE.CylinderGeometry(0.035, 0.035, 1, 4).translate(0, 0.5, 0);
    const vineMat = new THREE.MeshStandardMaterial({ color: 0x2f5a40, roughness: 1 });

    const rockGeo = new THREE.DodecahedronGeometry(1, 0);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x6d7690, roughness: 0.85, flatShading: true });

    this.log = new Kind(scene, logGeo, logMat, 40, [1.025, 1.18, 1.18], rim);
    this.logCap = new Kind(scene, capGeo, capMat, 80);
    this.branch = new Kind(scene, branchGeo, branchMat, 40, [1.0, 1.35, 1.35], rim);
    this.leaf = new Kind(scene, leafGeo, leafMat, 200, [1.16, 1.16, 1.16], rimSoft);
    this.vine = new Kind(scene, vineGeo, vineMat, 80);
    this.rock = new Kind(scene, rockGeo, rockMat, 60, [1.09, 1.09, 1.09], rim);
    this.moss = new Kind(scene, mossGeo, mossMat, 60);
    this.kinds = [this.log, this.logCap, this.branch, this.leaf, this.vine, this.rock, this.moss];
    this.q = new THREE.Quaternion();
  }

  // rows: 활성 줄 목록, D: 달린 거리
  draw(rows, D, time) {
    for (const k of this.kinds) k.begin();
    for (const r of rows) {
      const z = -(r.d - D);
      if (z > 14 || z < -CFG.spawnAhead - 10) continue;
      if (r.full) {
        if (r.broken[0]) continue;
        if (r.full === 'log') this.drawLog(0, z, FULL_LEN / LOG_LEN, r.seed);
        else this.drawBranch(0, z, FULL_LEN + 0.6, r.seed);
        continue;
      }
      for (let l = 0; l < 3; l++) {
        const c = r.cells[l];
        if (!c || r.broken[l]) continue;
        const x = laneX(l);
        if (c === 'log') this.drawLog(x, z, 1, r.seed + l);
        else if (c === 'branch') this.drawBranch(x, z, LOG_LEN, r.seed + l);
        else this.drawRock(x, z, r.seed + l);
      }
    }
    for (const k of this.kinds) k.end();
  }

  drawLog(x, z, sx, seed) {
    const y = 0.36;
    this.log.push(x, y, z, sx, 1, 1);
    const half = (LOG_LEN * sx) / 2;
    this.logCap.push(x - half - 0.005, y, z);
    this.logCap.push(x + half + 0.005, y, z);
    const ms = 0.32 + (seed % 3) * 0.05;
    this.moss.push(x + ((seed * 37) % 10 - 5) * 0.08 * sx, y + 0.3, z, ms * 1.6, ms * 0.5, ms);
  }

  drawBranch(x, z, len, seed) {
    const y = 1.5;
    this.branch.push(x, y, z, len, 1, 1);
    const n = Math.max(3, Math.round(len / 0.8));
    for (let i = 0; i < n; i++) {
      const fx = x - len / 2 + (i + 0.5) * (len / n);
      const wob = Math.sin(seed * 3.1 + i * 1.7);
      const s = 0.95 + 0.25 * wob;
      this.leaf.push(fx, 1.3 + 0.06 * wob, z + 0.05 * wob, s * 1.1, s * 0.85, s);
    }
    const vx = len / 2 - 0.25;
    this.vine.push(x - vx, y, z, 1, 6, 1);
    this.vine.push(x + vx, y, z, 1, 6, 1);
  }

  drawRock(x, z, seed) {
    this.q.setFromAxisAngle(tmpP.set(0, 1, 0), (seed * 0.77) % 6.28);
    this.rock.push(x, 0.72, z, 1.0, 0.92, 0.72, this.q);
    this.moss.push(x, 1.38, z, 0.62, 0.22, 0.45);
  }

  setVisible(v) {
    for (const k of this.kinds) { k.mesh.visible = v; if (k.outline) k.outline.visible = v; }
  }
}

// ---------------------------------------------------------------- 반딧불 · 파워업
export class PickupRenderer {
  constructor(scene) {
    this.core = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.1, 8, 6),
      new THREE.MeshBasicMaterial({ color: hdr(PALETTE.firefly, 2.4) }),
      220
    );
    this.core.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.core.frustumCulled = false;
    this.core.count = 0;
    scene.add(this.core);

    this.wing = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.2, 8, 6),
      new THREE.MeshBasicMaterial({ color: hdr(PALETTE.firefly, 0.3), transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false }),
      220
    );
    this.wing.instanceMatrix = this.core.instanceMatrix;
    this.wing.frustumCulled = false;
    this.wing.count = 0;
    scene.add(this.wing);

    // 달의 가호 (풀 2개)
    this.powers = [];
    for (let i = 0; i < 2; i++) {
      const g = new THREE.Group();
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), new THREE.MeshBasicMaterial({ color: hdr(PALETTE.moon, 2.6) }));
      const shade = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), new THREE.MeshBasicMaterial({ color: 0x1b2a4a }));
      shade.position.set(0.15, 0.07, 0.14); // 카메라 쪽을 가려 초승달 모양
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.035, 6, 32), new THREE.MeshBasicMaterial({ color: hdr(PALETTE.moon, 1.8) }));
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: radialTexture(), color: hdr(PALETTE.moon, 0.6), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      g.add(orb, shade, ring, glow);
      g.userData = { ring, glow, shade };
      g.visible = false;
      scene.add(g);
      this.powers.push(g);
    }
    this.tmpQ = new THREE.Quaternion();
  }

  draw(flies, powers, D, time, camera) {
    let n = 0;
    for (const f of flies) {
      if (!f.alive) continue;
      const z = -(f.d - D);
      if (z > 6 || z < -CFG.spawnAhead - 6) continue;
      const bob = Math.sin(time * 4 + f.d * 0.7) * 0.08;
      const pulse = 0.85 + 0.25 * Math.sin(time * 9 + f.d);
      tmpM.compose(tmpP.set(laneX(f.lane) + Math.sin(time * 2.3 + f.d) * 0.06, f.y + bob, z), ID_Q, tmpS.set(pulse, pulse, pulse));
      this.core.setMatrixAt(n++, tmpM);
      if (n >= 220) break;
    }
    this.core.count = this.wing.count = n;
    this.core.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < this.powers.length; i++) {
      const g = this.powers[i];
      const p = powers[i];
      if (!p || !p.alive) { g.visible = false; continue; }
      g.visible = true;
      g.position.set(laneX(p.lane), p.y + Math.sin(time * 3) * 0.12, -(p.d - D));
      g.userData.ring.rotation.set(time * 1.8, time * 1.1, 0);
      g.userData.glow.quaternion.copy(camera.quaternion);
      const s = 1 + Math.sin(time * 6) * 0.08;
      g.userData.glow.scale.set(s, s, s);
    }
  }
}

// ---------------------------------------------------------------- 숲의 떠다니는 반딧불 (분위기)
export class AmbientFlies {
  constructor(scene) {
    this.n = 140;
    const pos = new Float32Array(this.n * 3);
    this.seed = new Float32Array(this.n);
    for (let i = 0; i < this.n; i++) {
      const side = Math.random() < 0.5 ? -1 : 1;
      pos[i * 3] = side * rand(4.5, 20);
      pos[i * 3 + 1] = rand(0.3, 5);
      pos[i * 3 + 2] = rand(-90, 10);
      this.seed[i] = Math.random() * 100;
    }
    this.base = pos.slice();
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.points = new THREE.Points(g, new THREE.PointsMaterial({
      map: radialTexture(), color: hdr(PALETTE.firefly, 1.8), size: 0.35, transparent: true,
      depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9,
    }));
    this.points.frustumCulled = false;
    scene.add(this.points);
  }
  update(dz, time) {
    const p = this.points.geometry.attributes.position.array;
    for (let i = 0; i < this.n; i++) {
      this.base[i * 3 + 2] += dz;
      if (this.base[i * 3 + 2] > 10) this.base[i * 3 + 2] -= 100;
      const s = this.seed[i];
      p[i * 3] = this.base[i * 3] + Math.sin(time * 0.7 + s) * 0.6;
      p[i * 3 + 1] = this.base[i * 3 + 1] + Math.sin(time * 1.1 + s * 2) * 0.4;
      p[i * 3 + 2] = this.base[i * 3 + 2] + Math.cos(time * 0.5 + s) * 0.6;
    }
    this.points.geometry.attributes.position.needsUpdate = true;
  }
}

export { OBST };
