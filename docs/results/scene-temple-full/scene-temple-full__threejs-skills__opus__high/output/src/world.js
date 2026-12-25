// 장면 구성: 밀림, 신전 정면, 돌 복도, 돌문, 원형 홀, 제단과 보물
import * as THREE from "three";
import {
  Builder, mat4, chippedBlock, rubble, drumGeo, reliefPanel, leafGeometry, leafMatrix,
} from "./geometry.js";
import { rng, fbm3 } from "./noise.js";
import { makeReliefHeight, makeMuralTexture, makeLeafTexture } from "./textures.js";
import {
  makeStoneMaterial, makeLeafMaterial, makeShaftMaterial, makeDustMaterial, makeMistMaterial, makeSparkleMaterial,
} from "./materials.js";
import { LAYOUT, MURAL_THETA, camPos, TREASURE_POS } from "./timeline.js";
import { makeTorch, makeBrazier } from "./torch.js";

const D2R = THREE.MathUtils.degToRad;

// 카메라 경로 샘플 (근접 오브젝트가 렌즈를 뚫지 않도록 검사용)
const PATH = [];
for (let t = 0; t <= 20; t += 0.04) PATH.push(camPos(t));
function pathDist(p) {
  let best = 1e9;
  for (let i = 0; i < PATH.length; i++) {
    const d = PATH[i].distanceToSquared(p);
    if (d < best) best = d;
  }
  return Math.sqrt(best);
}

export function buildWorld(scene, sets, envMap) {
  const groups = {
    jungle: new THREE.Group(),
    corridor: new THREE.Group(),
    hall: new THREE.Group(),
  };
  for (const g of Object.values(groups)) scene.add(g);

  const M = {
    facade: makeStoneMaterial(sets.blocks, { moss: 0.95, color: 0xe8e2d2, normalStrength: 1.2 }),
    facadeRock: makeStoneMaterial(sets.rock, { moss: 1.0, color: 0xe0dccb, normalStrength: 1.2 }),
    corridor: makeStoneMaterial(sets.blocks, { moss: 0.4, color: 0xf0e2c8, normalStrength: 1.25 }),
    corridorRock: makeStoneMaterial(sets.rock, { moss: 0.35, color: 0xf2e4ca, normalStrength: 1.3 }),
    floor: makeStoneMaterial(sets.blocks, { moss: 0.35, mossColor: 0x2f461b, color: 0xd8ccb4, normalStrength: 1.0 }),
    hall: makeStoneMaterial(sets.blocks, { moss: 0.12, mossColor: 0x2c4219, color: 0xe6d8bf, normalStrength: 1.25, side: THREE.BackSide }),
    hallFront: makeStoneMaterial(sets.blocks, { moss: 0.12, mossColor: 0x2c4219, color: 0xe6d8bf, normalStrength: 1.2 }),
    hallRock: makeStoneMaterial(sets.rock, { moss: 0.0, mossColor: 0x2c4219, color: 0xead9bd, normalStrength: 1.3 }),
    soil: makeStoneMaterial(sets.soil, { moss: 0.55, color: 0xffffff, normalStrength: 1.1, mossColor: 0x34501d }),
    door: makeStoneMaterial(sets.rock, { moss: 0.15, color: 0xf2e6d0, normalStrength: 0.55, cavity: 0.5 }),
    bark: makeStoneMaterial(sets.rock, { moss: 0.8, color: 0x6b5847, normalStrength: 1.4, mossColor: 0x344d1c, scale: 1 / 1.2 }),
  };

  const leafTex = makeLeafTexture();
  const leafMat = makeLeafMaterial(leafTex, { flutter: 1 });
  const leafMatNear = makeLeafMaterial(leafTex, { flutter: 0.6 });
  const vineMat = new THREE.MeshStandardMaterial({ color: 0x4a4528, roughness: 0.85 });

  const torches = [];
  const dustMats = {};

  buildJungle();
  const door = buildCorridor();
  const hall = buildHall();
  const treasure = buildTreasure();

  // ---------------------------------------------------------------- 밀림
  function buildJungle() {
    const G = groups.jungle;
    const B = new Builder();
    const r = rng(11);

    // 지면
    const ground = new THREE.PlaneGeometry(50, 42, 140, 120);
    ground.rotateX(-Math.PI / 2);
    ground.translate(0, 0, 12.0 + 21);
    const gp = ground.attributes.position;
    for (let i = 0; i < gp.count; i++) {
      const x = gp.getX(i), z = gp.getZ(i);
      let y = (fbm3(x * 0.18, 0, z * 0.18, 4, 3) - 0.5) * 1.4 + (fbm3(x * 1.2, 1, z * 1.2, 2, 5) - 0.5) * 0.25;
      const path = Math.exp(-(x * x) / 4);
      y = y * (1 - path * 0.75) - 0.05;
      const nearF = THREE.MathUtils.smoothstep(z, 12.0, 14.5);
      y = y * nearF - 0.08 * (1 - nearF);
      y += Math.max(0, Math.abs(x) - 9) * 0.12;
      gp.setY(i, y);
    }
    ground.computeVertexNormals();
    const gm = new THREE.Mesh(ground, M.soil);
    gm.receiveShadow = true;
    G.add(gm);

    // 이끼 낀 판석 길
    for (let z = 12.4; z < 23; z += 0.62 + r() * 0.2) {
      for (const sx of [-1, 1]) {
        if (r() < 0.15) continue;
        const w = 0.6 + r() * 0.35, d = 0.5 + r() * 0.2;
        const g = chippedBlock(w, 0.16, d, r() * 50, 0.04);
        B.add(g, M.facadeRock, mat4(sx * (0.35 + r() * 0.2), -0.02 + r() * 0.03, z, (r() - 0.5) * 0.08, r() * 0.4, (r() - 0.5) * 0.08), { cast: false });
      }
    }
    // 입구 앞 계단
    B.add(chippedBlock(4.6, 0.16, 0.7, 3, 0.03), M.facade, mat4(0, 0.0, 12.45));

    // 신전 정면 (z=12 면)
    const F = LAYOUT.facadeZ;
    const fz0 = 10.5;
    B.box(M.facade, -11, -1.5, 0, 7.0, fz0, F);
    B.box(M.facade, 1.5, 11, 0, 7.0, fz0, F);
    B.box(M.facade, -1.5, 1.5, 4.35, 7.0, fz0, F);
    B.box(M.floor, -1.5, 1.5, -0.4, 0, fz0, F + 0.1); // 문턱 바닥
    // 상인방 (튀어나온 큰 돌)
    B.add(chippedBlock(4.4, 0.85, 0.7, 9, 0.05), M.facadeRock, mat4(0, 4.75, F + 0.12));
    // 문설주
    B.add(chippedBlock(0.6, 4.35, 0.5, 4, 0.04), M.facadeRock, mat4(-1.8, 2.17, F + 0.1));
    B.add(chippedBlock(0.6, 4.35, 0.5, 5, 0.04), M.facadeRock, mat4(1.8, 2.17, F + 0.1, 0, 0, 0.02));
    // 층단
    B.box(M.facade, -9.2, 9.2, 7.45, 9.8, 6.0, F - 0.8);
    B.box(M.facade, -11.3, 11.3, 7.0, 7.45, 6.0, F + 0.28); // 코니스
    B.box(M.facade, -6.8, 6.8, 9.8, 12.4, 3.5, F - 2.4);
    B.box(M.facade, -3.4, 3.4, 12.4, 15.2, 2.0, F - 4.0);
    B.box(M.facade, -2.2, 2.2, 15.2, 17.6, 2.6, F - 4.6); // 꼭대기 사당
    // 프리즈 부조
    const frieze = makeReliefHeight("frieze", 1536, 160, 21);
    const fr = reliefPanel(frieze, 9.0, 0.95, 0.07, 240, 26, 2);
    B.add(fr, M.facadeRock, mat4(0, 6.2, F + 0.005));
    // 측면 장식 판
    const pan = makeReliefHeight("glyphs", 768, 512, 31);
    B.add(reliefPanel(pan, 2.4, 1.6, 0.06, 96, 64, 3), M.facadeRock, mat4(-5.2, 3.2, F + 0.005));
    B.add(reliefPanel(pan, 2.4, 1.6, 0.06, 96, 64, 4), M.facadeRock, mat4(5.2, 3.2, F + 0.005));
    // 무너진 모서리 → 잔해 더미
    for (let i = 0; i < 26; i++) {
      const sx = r() < 0.5 ? -1 : 1;
      const x = sx * (2.6 + r() * 7.5), z = F + 0.4 + r() * 2.0;
      const s = 0.2 + r() * 0.45;
      B.add(chippedBlock(s * 1.6, s, s * 1.2, r() * 99, 0.06), M.facadeRock, mat4(x, s * 0.35, z, r() * 0.6, r() * 3, r() * 0.6));
    }
    // 무너진 기둥: 왼쪽은 서 있고, 오른쪽은 부러져 쓰러짐
    const colL = [-3.4, 13.1];
    let y = 0;
    B.add(chippedBlock(1.2, 0.35, 1.2, 1, 0.04), M.facadeRock, mat4(colL[0], 0.17, colL[1]));
    y = 0.35;
    for (let k = 0; k < 4; k++) {
      const h = 1.15;
      B.add(drumGeo(h, 0.42, k + 3, { broken: k === 3, breakDepth: 0.35 }), M.facadeRock, mat4(colL[0] + (r() - 0.5) * 0.03, y, colL[1], 0, r() * 3, (r() - 0.5) * 0.02));
      y += h;
    }
    const colR = [3.4, 13.1];
    B.add(chippedBlock(1.2, 0.35, 1.2, 2, 0.04), M.facadeRock, mat4(colR[0], 0.17, colR[1]));
    B.add(drumGeo(1.2, 0.42, 9), M.facadeRock, mat4(colR[0], 0.35, colR[1]));
    B.add(drumGeo(1.0, 0.42, 10, { broken: true, breakDepth: 0.5 }), M.facadeRock, mat4(colR[0] + 0.02, 1.55, colR[1], 0.03, 1, 0));
    B.add(drumGeo(1.15, 0.42, 11), M.facadeRock, mat4(4.7, 0.42, 14.3, 0, 0.5, Math.PI / 2 - 0.04));
    B.add(drumGeo(1.1, 0.41, 12, { broken: true }), M.facadeRock, mat4(5.9, 0.4, 13.2, 0.1, -0.9, Math.PI / 2));

    // 나무
    const trees = [];
    const tryTree = (x, z, rad, h) => {
      if (Math.abs(x) < 2.4 && z < 30) return;
      trees.push({ x, z, rad, h });
    };
    tryTree(-2.9, 17.6, 0.55, 18);
    tryTree(3.2, 19.5, 0.7, 19);
    tryTree(-5.5, 13.6, 0.8, 20);
    tryTree(6.8, 15.2, 0.65, 17);
    for (let i = 0; i < 26; i++) tryTree((r() < 0.5 ? -1 : 1) * (3 + r() * 16), 13 + r() * 30, 0.35 + r() * 0.6, 14 + r() * 7);
    for (const T of trees) {
      let tg = new THREE.CylinderGeometry(T.rad * 0.55, T.rad, T.h, 14, 16, true);
      const p = tg.attributes.position;
      const ph = r() * 10;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), yy = p.getY(i) + T.h / 2, z = p.getZ(i);
        const n = 1 + (fbm3(x * 3 + ph, yy * 0.8, z * 3, 3, 9) - 0.5) * 0.5;
        const flare = 1 + Math.max(0, 1.2 - yy) * 0.9;
        const bend = Math.sin(yy * 0.15 + ph) * 0.4;
        p.setXYZ(i, x * n * flare + bend, yy, z * n * flare);
      }
      tg.computeVertexNormals();
      B.add(tg, M.bark, mat4(T.x, -0.2, T.z), { chunk: 1 });
      // 판근
      for (let k = 0; k < 4; k++) {
        const a = r() * Math.PI * 2;
        const rb = chippedBlock(0.18, 1.2, 1.3 * T.rad + 0.4, r() * 40, 0.03);
        B.add(rb, M.bark, mat4(T.x + Math.sin(a) * T.rad * 1.2, 0.3, T.z + Math.cos(a) * T.rad * 1.2, 0, a, 0), { chunk: 1 });
      }
    }

    // 잎 (원거리 수관 + 길 위 덮개 + 덩굴 잎)
    const smallLeaf = leafGeometry(0.9, 0.38, 6, 3, 0.3, 0.2);
    const canopyM = [];
    const canopyC = [];
    const col = new THREE.Color();
    const pushLeaf = (m, shade = 1) => {
      canopyM.push(m);
      col.setHSL(0.22 + r() * 0.08, 0.3 + r() * 0.2, 0.36 + r() * 0.16);
      col.multiplyScalar(shade);
      canopyC.push(col.clone());
    };
    for (const T of trees) {
      const n = 70;
      for (let i = 0; i < n; i++) {
        const a = r() * Math.PI * 2, rr = 1 + r() * 4.2;
        const x = T.x + Math.sin(a) * rr, z = T.z + Math.cos(a) * rr;
        const yy = T.h * (0.62 + r() * 0.38) - 0.6;
        pushLeaf(leafMatrix(x, yy, z, a + (r() - 0.5), -0.2 + r() * 0.7, (r() - 0.5) * 0.6, 1.2 + r() * 1.6));
      }
    }
    for (let i = 0; i < 450; i++) {
      const x = (r() - 0.5) * 14, z = 12.3 + r() * 13;
      const yy = 4.6 + r() * 5;
      const p = new THREE.Vector3(x, yy, z);
      if (pathDist(p) < 1.6) continue;
      pushLeaf(leafMatrix(x, yy, z, r() * Math.PI * 2, -0.3 + r() * 0.6, (r() - 0.5), 1.0 + r() * 1.4));
    }

    // 덩굴
    const vines = [];
    const addVine = (x, z, y0, y1, sway) => {
      const pts = [];
      for (let k = 0; k <= 8; k++) {
        const t = k / 8;
        pts.push(new THREE.Vector3(x + Math.sin(t * 3 + x) * sway, y0 + (y1 - y0) * t, z + Math.cos(t * 2.3 + z) * sway * 0.6));
      }
      for (const p of pts) if (pathDist(p) < 0.45) return false;
      const curve = new THREE.CatmullRomCurve3(pts);
      vines.push(curve);
      const tube = new THREE.TubeGeometry(curve, 40, 0.01 + r() * 0.014, 5, false);
      B.add(tube, vineMat, null, { chunk: 2 });
      // 덩굴 잎
      for (let k = 0; k < 9; k++) {
        const t = 0.15 + r() * 0.85;
        const p = curve.getPoint(t);
        pushLeaf(leafMatrix(p.x, p.y, p.z, r() * Math.PI * 2, -0.4 + r() * 0.5, r(), 0.35 + r() * 0.3), 0.9);
      }
      return true;
    };
    let made = 0;
    for (let i = 0; i < 120 && made < 14; i++) {
      const x = (r() - 0.5) * 9, z = 12.6 + r() * 11;
      if (addVine(x, z, 8 + r() * 3, 1.6 + r() * 3.0, 0.35 + r() * 0.5)) made++;
    }
    // 정면 위에서 늘어진 덩굴
    for (let i = 0; i < 16; i++) {
      const x = (r() < 0.5 ? -1 : 1) * (1.2 + r() * 8), z = F + 0.12 + r() * 0.12;
      addVine(x, z, 7.3 + r() * 2, 0.4 + r() * 3.5, 0.12);
    }
    // 입구 안쪽으로 늘어진 덩굴 (문틀 가장자리)
    for (const x of [-1.25, -1.05, 1.1, 1.3]) addVine(x, F - 0.1, 4.3, 2.4 + r() * 1.2, 0.05);

    const canopy = new THREE.InstancedMesh(smallLeaf, leafMat, canopyM.length);
    canopyM.forEach((m, i) => { canopy.setMatrixAt(i, m); canopy.setColorAt(i, canopyC[i]); });
    canopy.castShadow = true;
    canopy.receiveShadow = true;
    canopy.computeBoundingSphere();
    G.add(canopy);

    // 길가 큰 잎 (화면 가까이를 스치는 전경)
    const bigLeaf = leafGeometry(1.35, 0.6, 14, 6, 0.42, 0.28);
    const nearM = [], nearC = [];
    const testLeaf = (m, s) => {
      const pts = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1.35 * 0.5, -0.1), new THREE.Vector3(0, 1.2, -0.45),
        new THREE.Vector3(0.3, 0.7, -0.15), new THREE.Vector3(-0.3, 0.7, -0.15)];
      for (const p of pts) { p.applyMatrix4(m); if (pathDist(p) < 0.32) return false; }
      return true;
    };
    const plant = (x, z, n, sMin, sMax, yBase = -0.05) => {
      for (let k = 0; k < n; k++) {
        const a = r() * Math.PI * 2;
        const s = sMin + r() * (sMax - sMin);
        const m = leafMatrix(x, yBase, z, a, 0.6 + r() * 0.6, (r() - 0.5) * 0.4, s);
        if (!testLeaf(m, s)) continue;
        nearM.push(m);
        col.setHSL(0.23 + r() * 0.06, 0.3 + r() * 0.2, 0.36 + r() * 0.14);
        nearC.push(col.clone());
      }
    };
    // 시작 프레임을 감싸는 전경 잎: 카메라가 곧 지나갈 자리 옆에서 경로 쪽으로 뻗어, 화면 가장자리를 스친다
    for (let k = 0; k < 34; k++) {
      const t = 0.05 + k * 0.112;
      const P = camPos(Math.min(4.1, t + 0.35));
      const ang = k * 2.39996 + 0.4;
      const ox = Math.cos(ang), oy = Math.sin(ang) * 0.85;
      const dist = 1.05 + r() * 0.45;
      const stem = new THREE.Vector3(P.x + ox * dist, Math.max(-0.05, P.y + oy * dist), P.z + (r() - 0.5) * 0.3);
      const D = new THREE.Vector3(P.x - stem.x, P.y - stem.y, (r() - 0.3) * 0.5).normalize();
      const pitch = Math.asin(THREE.MathUtils.clamp(D.y, -0.9, 0.95));
      const dirA = Math.atan2(-D.x, -D.z);
      let s = (stem.distanceTo(P) - 0.38) / 1.25;
      let placed = false;
      for (let tries = 0; tries < 4 && !placed; tries++) {
        const m = leafMatrix(stem.x, stem.y, stem.z, dirA, pitch + 0.25, (r() - 0.5) * 0.5, s);
        if (testLeaf(m, s)) { nearM.push(m); placed = true; } else s *= 0.82;
      }
      if (placed) {
        col.setHSL(0.23 + r() * 0.06, 0.32 + r() * 0.15, 0.34 + r() * 0.12);
        nearC.push(col.clone());
      }
    }
    for (let i = 0; i < 70; i++) {
      const side = r() < 0.5 ? -1 : 1;
      const x = side * (1.3 + r() * 9), z = 12.6 + r() * 14;
      plant(x, z, 4 + Math.floor(r() * 5), 0.7, 1.5);
    }
    const near = new THREE.InstancedMesh(bigLeaf, leafMatNear, nearM.length);
    nearM.forEach((m, i) => { near.setMatrixAt(i, m); near.setColorAt(i, nearC[i]); });
    near.castShadow = true;
    near.receiveShadow = true;
    near.computeBoundingSphere();
    G.add(near);

    B.build(G);

    // 나뭇잎 사이로 새는 빛줄기
    const sunDir = new THREE.Vector3(-0.45, 1, 0.35).normalize();
    const rayMat = makeShaftMaterial(0xfff0c8, 0.09, { streak: 0.8, bottomFade: 0.15, topFade: 0.4, pow: 3.0 });
    const rays = [[-2.6, 15.6, 0.45], [1.9, 17.4, 0.35], [3.8, 13.6, 0.6], [-4.2, 19.5, 0.5], [2.4, 21.5, 0.4], [-1.6, 13.0, 0.3], [5.5, 18.5, 0.7], [-6.5, 16.5, 0.6]];
    for (const [x, z, rad] of rays) {
      const len = 16;
      const geo = new THREE.CylinderGeometry(rad * 1.25, rad, len, 24, 1, true);
      const mesh = new THREE.Mesh(geo, rayMat);
      const base = new THREE.Vector3(x, 0, z);
      const center = base.clone().addScaledVector(sunDir, len / 2);
      // 경로와 겹치면 건너뜀
      let ok = true;
      for (let k = 0; k <= 12; k++) {
        const p = base.clone().addScaledVector(sunDir, (k / 12) * len);
        if (pathDist(p) < rad * 1.3 + 0.7) { ok = false; break; }
      }
      if (!ok) continue;
      mesh.position.copy(center);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), sunDir);
      mesh.renderOrder = 2;
      G.add(mesh);
    }

    // 습한 안개 카드
    for (let i = 0; i < 12; i++) {
      const side = i % 2 ? -1 : 1;
      const w = 5 + r() * 5, h = 1.8 + r() * 1.6;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), makeMistMaterial(0xb9c9b0, 0.32 + r() * 0.2));
      m.position.set(side * (1.8 + r() * 6), h * 0.42, 12.8 + r() * 12);
      m.rotation.y = side * (0.3 + r() * 0.5);
      m.renderOrder = 3;
      G.add(m);
    }

    // 포자·벌레 같은 부유 입자
    const N = 700;
    const pos = new Float32Array(N * 3), seed = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (r() - 0.5) * 12; pos[i * 3 + 1] = 0.2 + r() * 6; pos[i * 3 + 2] = 12.5 + r() * 12;
      seed[i] = r();
    }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    dg.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    const dm = makeDustMaterial({ size: 0.02, colorOut: 0xf4f0b0, outInt: 0.5, drift: 0.35 });
    const dust = new THREE.Points(dg, dm);
    dust.frustumCulled = false;
    G.add(dust);
    dustMats.jungle = dm;
  }

  // ---------------------------------------------------------------- 복도와 돌문
  function buildCorridor() {
    const G = groups.corridor;
    const B = new Builder();
    const r = rng(23);
    const Z0 = LAYOUT.corridorZ0, ZD = LAYOUT.doorZ;
    const W = 2, HT = 5.2;
    const chunkOf = (z) => Math.floor((z + 8) / 3.2) + 10;

    // 바닥, 벽, 천장 (청크로 나눠 그림자 컬링이 듣게)
    for (let z = ZD; z < Z0; z += 3.15) {
      const z1 = Math.min(Z0, z + 3.15);
      const ch = chunkOf((z + z1) / 2);
      B.box(M.floor, -W, W, -0.4, 0, z, z1, { chunk: ch });
      B.box(M.corridor, -W - 0.8, -W, 0, HT + 0.6, z, z1, { chunk: ch });
      B.box(M.corridor, W, W + 0.8, 0, HT + 0.6, z, z1, { chunk: ch });
      B.box(M.corridor, -W - 0.8, W + 0.8, HT, HT + 0.6, z, z1, { chunk: ch });
      // 내쌓기 천장 (corbel)
      B.box(M.corridor, -W, -W + 0.25, 4.4, HT, z, z1, { chunk: ch });
      B.box(M.corridor, W - 0.25, W, 4.4, HT, z, z1, { chunk: ch });
      B.box(M.corridor, -W + 0.25, -W + 0.5, 4.8, HT, z, z1, { chunk: ch });
      B.box(M.corridor, W - 0.5, W - 0.25, 4.8, HT, z, z1, { chunk: ch });
    }
    // 천장 들보
    for (let z = Z0 - 0.6; z > ZD + 0.4; z -= 1.5) {
      const g = chippedBlock(3.0, 0.3, 0.32, r() * 40, 0.03);
      B.add(g, M.corridorRock, mat4(0, 4.95, z, 0, 0, (r() - 0.5) * 0.02), { chunk: chunkOf(z) });
    }
    // 바닥 깨진 판석
    for (let i = 0; i < 16; i++) {
      const z = ZD + 0.8 + r() * (Z0 - ZD - 1.6);
      const x = (r() - 0.5) * 3.2;
      B.add(chippedBlock(0.7 + r() * 0.5, 0.1, 0.5 + r() * 0.4, r() * 60, 0.04), M.corridorRock,
        mat4(x, 0.01, z, (r() - 0.5) * 0.06, r() * 3, (r() - 0.5) * 0.06), { chunk: chunkOf(z), cast: false });
    }

    // 벽기둥 (좌우 엇갈림) + 횃불
    const pilL = [10.2, 7.2, 4.2, 1.2, -1.8];
    const pilR = [8.7, 5.7, 2.7, -0.3, -3.3];
    const pilaster = (side, z) => {
      const xw = side * W;
      const ch = chunkOf(z);
      const g = chippedBlock(0.28, 4.4, 0.6, r() * 30, 0.03);
      B.add(g, M.corridorRock, mat4(xw - side * 0.14, 2.2, z), { chunk: ch });
      B.add(chippedBlock(0.38, 0.4, 0.76, r() * 30, 0.03), M.corridorRock, mat4(xw - side * 0.19, 0.2, z), { chunk: ch });
      B.add(chippedBlock(0.4, 0.3, 0.78, r() * 30, 0.03), M.corridorRock, mat4(xw - side * 0.2, 4.25, z), { chunk: ch });
    };
    pilL.forEach((z) => pilaster(-1, z));
    pilR.forEach((z) => pilaster(1, z));

    // 횃불 순서: 입구 쪽부터 앞으로, 좌우 교대
    const torchZ = [[-1, 10.2], [1, 8.7], [-1, 7.2], [1, 5.7], [-1, 4.2], [1, 2.7], [-1, 1.2], [1, -0.3]];
    torchZ.forEach(([side, z], i) => {
      const t = makeTorch({
        pos: new THREE.Vector3(side * (W - 0.28), 1.85, z),
        normal: new THREE.Vector3(-side, 0, 0),
        seed: i + 1,
        shadow: i >= 1 && i <= 4,
      });
      t.index = i;
      t.kind = "corridor";
      G.add(t.group);
      torches.push(t);
    });

    // 벽 부조 판 (벽기둥 사이)
    const kinds = ["procession", "serpent", "glyphs", "procession", "serpent", "glyphs", "procession", "serpent", "glyphs"];
    const hms = {};
    for (const k of ["procession", "serpent", "glyphs"]) hms[k] = makeReliefHeight(k, 1024, 640, k.length * 7);
    const panL = [8.7, 5.7, 2.7, -0.3, -3.45];
    const panR = [7.2, 4.2, 1.2, -1.8];
    let ki = 0;
    const panel = (side, z) => {
      const hm = hms[kinds[ki++ % kinds.length]];
      const g = reliefPanel(hm, 2.2, 1.38, 0.1, 120, 76, ki);
      const m = mat4(side * (W - 0.004), 1.48, z, 0, -side * Math.PI / 2, 0);
      B.add(g, M.corridorRock, m, { chunk: chunkOf(z) });
    };
    panL.forEach((z) => panel(-1, z));
    panR.forEach((z) => panel(1, z));

    // 잔해와 쓰러진 돌
    for (let i = 0; i < 22; i++) {
      const side = r() < 0.5 ? -1 : 1;
      const z = ZD + 0.6 + r() * (Z0 - ZD - 1);
      const s = 0.12 + r() * 0.3;
      const p = new THREE.Vector3(side * (W - 0.35 - r() * 0.4), s * 0.3, z);
      B.add(chippedBlock(s * 1.5, s, s * 1.2, r() * 90, 0.06), M.corridorRock, mat4(p.x, p.y, p.z, r(), r() * 3, r()), { chunk: chunkOf(z) });
    }
    B.add(chippedBlock(1.2, 0.5, 0.55, 5, 0.06), M.corridorRock, mat4(-1.35, 0.25, 6.1, 0.05, 0.4, 0.08), { chunk: chunkOf(6.1) });
    B.add(chippedBlock(0.8, 0.45, 0.6, 6, 0.06), M.corridorRock, mat4(1.4, 0.22, 0.6, 0.02, -0.3, 0.1), { chunk: chunkOf(0.6) });

    // 입구로 기어 들어온 뿌리
    for (let i = 0; i < 7; i++) {
      const side = r() < 0.5 ? -1 : 1;
      const pts = [];
      const x0 = side * (1.2 + r() * 0.7);
      for (let k = 0; k <= 6; k++) {
        const t = k / 6;
        pts.push(new THREE.Vector3(x0 + side * Math.sin(t * 3) * 0.2 + side * t * 0.4, 5.1 - t * (2 + r() * 2.5), Z0 - 0.2 - t * (1 + r() * 2)));
      }
      let ok = true;
      for (const p of pts) if (pathDist(p) < 0.5) ok = false;
      if (!ok) continue;
      B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.025 + r() * 0.03, 5), vineMat, null, { chunk: chunkOf(Z0) });
    }

    // 돌문 벽과 문틀
    const DW = 1.4, DH = 3.9;
    B.box(M.corridor, -W - 0.8, -DW, 0, HT + 0.6, ZD - 1.4, ZD, { chunk: 1 });
    B.box(M.corridor, DW, W + 0.8, 0, HT + 0.6, ZD - 1.4, ZD, { chunk: 1 });
    B.box(M.corridor, -DW, DW, DH, HT + 0.6, ZD - 1.4, ZD, { chunk: 1 });
    B.add(chippedBlock(0.38, DH, 0.3, 41, 0.03), M.corridorRock, mat4(-DW - 0.19, DH / 2, ZD + 0.14), { chunk: 1 });
    B.add(chippedBlock(0.38, DH, 0.3, 42, 0.03), M.corridorRock, mat4(DW + 0.19, DH / 2, ZD + 0.14), { chunk: 1 });
    B.add(chippedBlock(3.85, 0.62, 0.34, 43, 0.03), M.corridorRock, mat4(0, DH + 0.31, ZD + 0.15), { chunk: 1 });
    const band = makeReliefHeight("frieze", 1536, 220, 51);
    B.add(reliefPanel(band, 3.5, 0.5, 0.04, 210, 30, 7), M.corridorRock, mat4(0, DH + 0.31, ZD + 0.322), { chunk: 1 });
    // 통로 바닥 (석판이 내려갈 홈 뒤쪽)
    B.box(M.floor, -DW, DW, -0.4, 0, ZD - 1.4, ZD - 0.55, { chunk: 1 });
    B.build(G);

    // 석판 문 (내려가며 열림)
    const slab = new THREE.Group();
    const slabBody = new THREE.Mesh(new THREE.BoxGeometry(2.78, DH, 0.4), M.corridorRock);
    slabBody.position.set(0, DH / 2, ZD - 0.35);
    slabBody.castShadow = true; slabBody.receiveShadow = true;
    const dhm = makeReliefHeight("door", 768, 1080, 61);
    const front = new THREE.Mesh(reliefPanel(dhm, 2.68, 3.78, 0.12, 150, 210, 8), M.door);
    front.position.set(0, DH / 2, ZD - 0.15 + 0.002);
    front.castShadow = true; front.receiveShadow = true;
    slab.add(slabBody, front);
    G.add(slab);

    // 문 옆 화로
    [-1, 1].forEach((side, i) => {
      const t = makeBrazier({ pos: new THREE.Vector3(side * 1.55, 0, ZD + 0.75), seed: 20 + i, stoneMat: M.corridorRock });
      t.kind = "brazier";
      t.index = i;
      G.add(t.group);
      torches.push(t);
    });

    // 복도 먼지
    const N = 500;
    const pos = new Float32Array(N * 3), seed = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (r() - 0.5) * 3.6; pos[i * 3 + 1] = 0.2 + r() * 4.6; pos[i * 3 + 2] = ZD + r() * (Z0 - ZD);
      seed[i] = r();
    }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    dg.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    const dm = makeDustMaterial({ size: 0.014, colorOut: 0xffa860, outInt: 0.28, drift: 0.2 });
    const dust = new THREE.Points(dg, dm);
    dust.frustumCulled = false;
    G.add(dust);
    dustMats.corridor = dm;

    // 문이 열릴 때 쏟아지는 흙먼지
    const ND = 420;
    const o = new Float32Array(ND * 3), v = new Float32Array(ND * 3), s2 = new Float32Array(ND);
    for (let i = 0; i < ND; i++) {
      const top = i < 140;
      o[i * 3] = (r() - 0.5) * 2.8;
      o[i * 3 + 1] = top ? DH - 0.05 : 0.05 + r() * 0.2;
      o[i * 3 + 2] = ZD + 0.05 + r() * 0.2;
      v[i * 3] = (r() - 0.5) * (top ? 0.2 : 1.6);
      v[i * 3 + 1] = top ? -0.2 - r() * 0.5 : 0.2 + r() * 0.7;
      v[i * 3 + 2] = 0.2 + r() * (top ? 0.4 : 1.4);
      s2[i] = r();
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute("position", new THREE.BufferAttribute(o, 3));
    pg.setAttribute("aVel", new THREE.BufferAttribute(v, 3));
    pg.setAttribute("aSeed", new THREE.BufferAttribute(s2, 1));
    const puffMat = new THREE.ShaderMaterial({
      uniforms: { uT: { value: -1 }, uScale: { value: 600 } },
      vertexShader: /* glsl */ `
        attribute vec3 aVel; attribute float aSeed; uniform float uT, uScale; varying float vA;
        void main(){
          float t = max(0.0, uT - aSeed * 0.8);
          vec3 p = position + aVel * t * (1.0 - 0.25 * t) + vec3(0.0, -0.35 * t * t * step(3.0, position.y), 0.0);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          vA = (uT < aSeed * 0.8) ? 0.0 : smoothstep(0.0, 0.2, t) * (1.0 - smoothstep(0.6, 2.2, t));
          gl_PointSize = clamp((0.03 + 0.07 * t) * uScale / max(-mv.z, 0.1), 1.0, 40.0);
        }`,
      fragmentShader: /* glsl */ `
        varying float vA;
        void main(){ vec2 p = gl_PointCoord - 0.5; float a = exp(-dot(p,p) * 10.0);
          gl_FragColor = vec4(vec3(1.0, 0.72, 0.45) * a * vA * 0.1, 1.0); }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const puff = new THREE.Points(pg, puffMat);
    puff.frustumCulled = false;
    G.add(puff);

    return { slab, puffMat, DH };
  }

  // ---------------------------------------------------------------- 원형 홀
  function buildHall() {
    const G = groups.hall;
    const B = new Builder();
    const r = rng(37);
    const C = LAYOUT.hallC, R = LAYOUT.hallR, FY = LAYOUT.hallFloor;
    const top = 9;
    const tp = Math.asin(1.4 / R);

    // 벽 (입구 부분 비움)
    const wall = new THREE.CylinderGeometry(R, R, top - FY, 128, 8, true, tp, Math.PI * 2 - 2 * tp);
    B.add(wall, M.hall, mat4(C.x, (top + FY) / 2, C.z), { chunk: 1 });
    const gapLow = new THREE.CylinderGeometry(R, R, 0 - FY, 8, 2, true, -tp, 2 * tp);
    B.add(gapLow, M.hall, mat4(C.x, FY / 2, C.z), { chunk: 1 });
    const gapHigh = new THREE.CylinderGeometry(R, R, top - 3.9, 8, 2, true, -tp, 2 * tp);
    B.add(gapHigh, M.hall, mat4(C.x, (top + 3.9) / 2, C.z), { chunk: 1 });
    // 돔 + 천창
    const dome = new THREE.SphereGeometry(R, 96, 28, 0, Math.PI * 2, 0.13, Math.PI / 2 - 0.13);
    B.add(dome, M.hall, mat4(C.x, top, C.z, 0, 0, 0, 1, 0.55, 1), { chunk: 2 });
    // 코니스 띠
    const corn = new THREE.CylinderGeometry(R - 0.35, R - 0.35, 0.7, 128, 1, true);
    B.add(corn, M.hall, mat4(C.x, top - 0.35, C.z), { chunk: 2 });
    const cornBottom = new THREE.RingGeometry(R - 0.35, R, 128, 1);
    B.add(cornBottom, M.hallFront, mat4(C.x, top - 0.7, C.z, Math.PI / 2, 0, 0), { chunk: 2 });
    // 바닥
    const floor = new THREE.CylinderGeometry(R, R, 0.4, 128, 1);
    B.add(floor, M.floor, mat4(C.x, FY - 0.2, C.z), { chunk: 3 });
    // 바닥 띠 장식 (원형 고리 돌)
    for (const rr of [4.2, 6.8]) {
      const ring = new THREE.TorusGeometry(rr, 0.12, 6, 128);
      B.add(ring, M.hallRock, mat4(C.x, FY - 0.06, C.z, Math.PI / 2, 0, 0, 1, 1, 0.5), { chunk: 3, cast: false });
    }

    // 착지대와 계단
    B.box(M.hallFront, -1.8, 1.8, FY, 0, C.z + R - 1.3, C.z + R - 0.2, { chunk: 4 });
    for (let i = 0; i < 9; i++) {
      const z0 = C.z + R - 1.3 - i * 0.45;
      const g = chippedBlock(3.6, -FY - 0.3 * (i + 1), 0.46, i * 7, 0.025);
      B.add(g, M.hallRock, mat4((r() - 0.5) * 0.03, (FY + (-0.3 * (i + 1))) / 2, z0 - 0.225), { chunk: 4 });
    }
    // 계단 옆 부서진 난간
    for (const sx of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        if (r() < 0.25) continue;
        const z = C.z + R - 1.0 - i * 0.95;
        const yTop = -0.3 * ((C.z + R - 1.3 - z) / 0.45);
        const h = 0.5 + r() * 0.5;
        B.add(chippedBlock(0.35, h, 0.9, r() * 50, 0.06), M.hallRock, mat4(sx * 1.98, Math.min(0, yTop) + h / 2 - 0.05, z, 0, 0, (r() - 0.5) * 0.1), { chunk: 4 });
      }
    }

    // 기둥
    const colAngles = [28, -44, -76, -128, -156, 178, 136];
    for (const deg of colAngles) {
      const a = D2R(deg);
      const x = C.x + Math.sin(a) * 8.6, z = C.z + Math.cos(a) * 8.6;
      const broken = deg === -76 ? 3.1 : deg === 136 ? 5.2 : deg === -128 ? 1.6 : 0;
      B.add(chippedBlock(1.2, 0.4, 1.2, deg, 0.04), M.hallRock, mat4(x, FY + 0.2, z, 0, a, 0), { chunk: 5 });
      let y = FY + 0.4;
      const total = broken || 11.2;
      while (y < FY + 0.4 + total - 0.01) {
        const h = Math.min(1.4, FY + 0.4 + total - y);
        const last = y + h >= FY + 0.4 + total - 0.01;
        B.add(drumGeo(h, 0.46, deg * 3 + y, { broken: broken && last, breakDepth: 0.45 }), M.hallRock,
          mat4(x + (r() - 0.5) * 0.03, y, z, 0, r() * 3, (r() - 0.5) * 0.015), { chunk: 5 });
        y += h;
      }
      if (!broken) {
        B.add(chippedBlock(1.25, 0.45, 1.25, deg + 1, 0.04), M.hallRock, mat4(x, y + 0.22, z, 0, a, 0), { chunk: 5 });
      }
    }
    // 쓰러진 기둥 조각
    const fa = D2R(-138);
    for (let k = 0; k < 3; k++) {
      const x = C.x + Math.sin(fa) * (6.6 - k * 1.25), z = C.z + Math.cos(fa) * (6.6 - k * 1.25);
      B.add(drumGeo(1.15, 0.45, 70 + k, { broken: k === 2 }), M.hallRock,
        mat4(x, FY + 0.45, z, 0, fa + 0.3 * k, Math.PI / 2 + (r() - 0.5) * 0.1, 1, 1, 1, "YXZ"), { chunk: 6 });
    }
    // 잔해
    for (let i = 0; i < 46; i++) {
      const a = r() * Math.PI * 2;
      const rr = 6 + r() * 3.6;
      if (Math.abs(Math.sin(a) * rr) < 2.3 && Math.cos(a) > 0) continue; // 계단 피함
      const s = 0.12 + r() * 0.4;
      B.add(chippedBlock(s * 1.6, s, s * 1.2, r() * 77, 0.07), M.hallRock,
        mat4(C.x + Math.sin(a) * rr, FY + s * 0.3, C.z + Math.cos(a) * rr, r(), r() * 3, r()), { chunk: 6 });
    }

    // 단과 제단
    B.add(drumGeo(0.25, 2.7, 81, { flutes: 0 }), M.hallRock, mat4(C.x, FY, C.z), { chunk: 7 });
    B.add(drumGeo(0.25, 2.15, 82, { flutes: 0 }), M.hallRock, mat4(C.x, FY + 0.25, C.z), { chunk: 7 });
    const ay = LAYOUT.camFinalTheta;
    B.add(chippedBlock(1.45, 0.88, 1.05, 83, 0.03), M.hallRock, mat4(C.x, FY + 0.5 + 0.44, C.z, 0, ay, 0), { chunk: 7 });
    B.add(chippedBlock(1.75, 0.13, 1.3, 84, 0.02), M.hallRock, mat4(C.x, LAYOUT.altarTop - 0.065, C.z, 0, ay, 0), { chunk: 7 });
    const ahm = makeReliefHeight("glyphs", 768, 512, 85);
    const ap = reliefPanel(ahm, 1.3, 0.72, 0.03, 90, 50, 9);
    {
      const m = new THREE.Matrix4().makeRotationY(ay);
      m.setPosition(C.x + Math.sin(ay) * 0.54, FY + 0.5 + 0.44, C.z + Math.cos(ay) * 0.54);
      B.add(ap, M.hallRock, m, { chunk: 7 });
    }

    // 천창 위 하늘빛 원반
    const sky = new THREE.Mesh(new THREE.CircleGeometry(1.8, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 5.2, 5.8), fog: false }));
    sky.position.set(C.x, top + 0.55 * R * Math.cos(0.13) + 0.25, C.z);
    sky.rotation.x = Math.PI / 2;
    G.add(sky);

    // 천창에서 늘어진 뿌리
    for (let i = 0; i < 7; i++) {
      const a = r() * Math.PI * 2;
      const rr = 1.4 + r() * 1.2;
      const pts = [];
      const L = 3 + r() * 5;
      for (let k = 0; k <= 6; k++) {
        const t = k / 6;
        pts.push(new THREE.Vector3(C.x + Math.sin(a) * (rr - t * 0.3) + Math.sin(t * 4 + i) * 0.15, 14.1 - t * L, C.z + Math.cos(a) * (rr - t * 0.3)));
      }
      B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.02 + r() * 0.03, 5), vineMat, null, { chunk: 8 });
    }
    // 벽의 덩굴
    for (let i = 0; i < 14; i++) {
      const a = r() * Math.PI * 2;
      if (Math.abs(a - MURAL_THETA) < 0.5) continue;
      const pts = [];
      for (let k = 0; k <= 6; k++) {
        const t = k / 6;
        const rr = R - 0.08 - Math.sin(t * Math.PI) * 0.15;
        const aa = a + Math.sin(t * 3 + i) * 0.03;
        pts.push(new THREE.Vector3(C.x + Math.sin(aa) * rr, 8.6 - t * (5 + r() * 6), C.z + Math.cos(aa) * rr));
      }
      B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.025, 5), vineMat, null, { chunk: 8 });
    }
    B.build(G);

    // 벽화
    const muralTex = makeMuralTexture();
    muralTex.repeat.x = -1;
    muralTex.offset.x = 1;
    const arc = 7.4 / (R - 0.06);
    const muralGeo = new THREE.CylinderGeometry(R - 0.06, R - 0.06, 3.7, 64, 1, true, MURAL_THETA - arc / 2, arc);
    const muralMat = new THREE.MeshStandardMaterial({ map: muralTex, roughness: 0.92, bumpMap: muralTex, bumpScale: 1.5, side: THREE.BackSide });
    const mural = new THREE.Mesh(muralGeo, muralMat);
    mural.position.set(C.x, -0.75, C.z);
    mural.receiveShadow = true;
    G.add(mural);
    // 벽화 테두리 돌
    {
      const fb = new Builder();
      const frameTop = new THREE.CylinderGeometry(R - 0.12, R - 0.12, 0.22, 64, 1, true, MURAL_THETA - arc / 2 - 0.02, arc + 0.04);
      fb.add(frameTop, M.hall, mat4(C.x, -0.75 + 1.96, C.z));
      fb.add(frameTop, M.hall, mat4(C.x, -0.75 - 1.96, C.z));
      fb.build(G);
    }

    // 홀 횃불
    const hallTorchDeg = [160, 104, 44, -100];
    hallTorchDeg.forEach((deg, i) => {
      const a = D2R(deg);
      const n = new THREE.Vector3(-Math.sin(a), 0, -Math.cos(a));
      const p = new THREE.Vector3(C.x + Math.sin(a) * (R - 0.25), FY + 2.3, C.z + Math.cos(a) * (R - 0.25));
      const t = makeTorch({ pos: p, normal: n, seed: 40 + i, shadow: false, wall: M.hallFront });
      t.kind = "hall";
      t.index = i;
      G.add(t.group);
      torches.push(t);
    });

    // 빛기둥: 천창 → 제단
    const yTop = top + 0.55 * R * Math.cos(0.13);
    const yBot = LAYOUT.altarTop - 0.9;
    const h = yTop - yBot;
    const shaftMats = [];
    const layers = [[1.25, 1.75, 0.16], [1.0, 1.45, 0.12], [0.7, 1.05, 0.09]];
    for (const [rt, rb, k] of layers) {
      const m = makeShaftMaterial(0xdfe9ff, k, { streak: 1, bottomFade: 0.12, topFade: 0.03, near: [0.15, 0.7] });
      shaftMats.push({ m, k });
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 64, 1, true), m);
      mesh.position.set(C.x, (yTop + yBot) / 2, C.z);
      mesh.renderOrder = 2;
      G.add(mesh);
    }

    // 홀 먼지: 전체에 옅게 + 빛기둥 안에 촘촘히
    const r2 = rng(99);
    const N = 3600;
    const pos = new Float32Array(N * 3), seed = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      let x, y, z;
      if (i < 1800) {
        const a = r2() * Math.PI * 2, rr = Math.sqrt(r2()) * 1.8;
        x = C.x + Math.sin(a) * rr; z = C.z + Math.cos(a) * rr; y = FY + r2() * 14;
      } else {
        const a = r2() * Math.PI * 2, rr = Math.sqrt(r2()) * 8.5;
        x = C.x + Math.sin(a) * rr; z = C.z + Math.cos(a) * rr; y = FY + r2() * 10;
      }
      pos.set([x, y, z], i * 3);
      seed[i] = r2();
    }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    dg.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    const dm = makeDustMaterial({ size: 0.016, colorIn: 0xf2f6ff, colorOut: 0xffb070, outInt: 0.08, axis: new THREE.Vector3(C.x, 0, C.z), radius: 1.6, drift: 0.18 });
    const dust = new THREE.Points(dg, dm);
    dust.frustumCulled = false;
    G.add(dust);

    return { shaftMats, dustMat: dm, sky, yTop };
  }

  // ---------------------------------------------------------------- 보물
  function buildTreasure() {
    const G = groups.hall;
    const C = LAYOUT.hallC, Y = LAYOUT.altarTop;
    const r = rng(55);
    const gold = new THREE.MeshStandardMaterial({ color: new THREE.Color(1.0, 0.62, 0.2), metalness: 1, roughness: 0.26, envMap, envMapIntensity: 1.0 });
    const goldRough = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.85, 0.52, 0.16), metalness: 1, roughness: 0.38, envMap, envMapIntensity: 1.2 });
    const ruby = new THREE.MeshStandardMaterial({ color: 0x8a0816, metalness: 0.2, roughness: 0.06, envMap, envMapIntensity: 2.0, emissive: 0xff1030, emissiveIntensity: 0.3 });
    const emerald = new THREE.MeshStandardMaterial({ color: 0x0c6a3a, metalness: 0.2, roughness: 0.06, envMap, envMapIntensity: 2.0, emissive: 0x10ff80, emissiveIntensity: 0.1 });

    const g = new THREE.Group();
    g.position.set(C.x, Y, C.z);
    g.rotation.y = LAYOUT.camFinalTheta;
    G.add(g);
    // 성배형 유물 (선반 회전체)
    const prof = [
      [0.0, 0], [0.1, 0], [0.11, 0.018], [0.085, 0.03], [0.05, 0.06], [0.042, 0.1], [0.06, 0.125], [0.12, 0.17],
      [0.158, 0.215], [0.165, 0.245], [0.15, 0.29], [0.105, 0.33], [0.082, 0.355], [0.098, 0.37], [0.104, 0.385],
      [0.075, 0.395], [0.06, 0.41], [0.032, 0.445], [0.018, 0.48], [0.0, 0.485],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const vessel = new THREE.Mesh(new THREE.LatheGeometry(prof, 72), gold);
    vessel.castShadow = true; vessel.receiveShadow = true;
    g.add(vessel);
    for (const [yy, rr, tt] of [[0.215, 0.158, 0.008], [0.125, 0.062, 0.006], [0.37, 0.098, 0.006], [0.03, 0.09, 0.006]]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, tt, 8, 72), goldRough);
      ring.rotation.x = Math.PI / 2; ring.position.y = yy;
      g.add(ring);
    }
    // 띠의 보석 박기
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const gem = new THREE.Mesh(new THREE.IcosahedronGeometry(0.014, 0), i % 2 ? emerald : ruby);
      gem.position.set(Math.sin(a) * 0.163, 0.24, Math.cos(a) * 0.163);
      g.add(gem);
    }
    // 손잡이
    for (const s of [-1, 1]) {
      const h = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.011, 8, 28, Math.PI * 1.1), gold);
      h.position.set(s * 0.15, 0.28, 0);
      h.rotation.z = s > 0 ? -Math.PI / 2 - 0.15 : Math.PI / 2 + 0.15;
      g.add(h);
    }
    // 꼭대기 보석
    const topGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.03, 0), ruby.clone());
    topGem.scale.set(1, 1.5, 1);
    topGem.position.y = 0.53;
    g.add(topGem);
    const prong = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.006, 0.08, 6), gold);
    prong.position.y = 0.49;
    g.add(prong);

    // 금화 무더기
    const coinGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.005, 20);
    const NC = 260;
    const coins = new THREE.InstancedMesh(coinGeo, goldRough, NC + 40);
    const m = new THREE.Matrix4();
    const sparkPos = [];
    let ci = 0;
    for (let i = 0; i < NC; i++) {
      let a = r() * Math.PI * 2, rr = 0.19 + Math.pow(r(), 0.7) * 0.5;
      let x = Math.sin(a) * rr, z = Math.cos(a) * rr * 0.75;
      if (Math.abs(x) > 0.8 || Math.abs(z) > 0.6) continue;
      const pile = Math.max(0, 0.06 - rr * 0.07) + (r() < 0.25 ? r() * 0.03 : 0);
      const e = new THREE.Euler((r() - 0.5) * 0.7, r() * 6, (r() - 0.5) * 0.7);
      m.compose(new THREE.Vector3(x, 0.003 + pile, z), new THREE.Quaternion().setFromEuler(e), new THREE.Vector3(1, 1, 1));
      coins.setMatrixAt(ci++, m);
      if (r() < 0.35) sparkPos.push(new THREE.Vector3(x, 0.006 + pile, z));
    }
    // 금화 탑
    for (const [x, z, n] of [[-0.42, -0.12, 9], [0.38, 0.18, 6], [0.5, -0.22, 12]]) {
      for (let k = 0; k < n; k++) {
        m.compose(new THREE.Vector3(x + (r() - 0.5) * 0.006, 0.003 + k * 0.0055, z + (r() - 0.5) * 0.006), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1));
        coins.setMatrixAt(ci++, m);
      }
      sparkPos.push(new THREE.Vector3(x + 0.02, n * 0.0055, z));
    }
    coins.count = ci;
    coins.castShadow = true; coins.receiveShadow = true;
    g.add(coins);
    // 금괴와 흩어진 보석
    for (const [x, z, a] of [[-0.25, 0.3, 0.4], [-0.32, 0.36, 0.9], [0.28, -0.35, -0.3]]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.035, 0.06), goldRough);
      bar.position.set(x, 0.018, z); bar.rotation.y = a;
      bar.castShadow = true;
      g.add(bar);
    }
    for (let i = 0; i < 14; i++) {
      const a = r() * Math.PI * 2, rr = 0.2 + r() * 0.4;
      const gem = new THREE.Mesh(new THREE.IcosahedronGeometry(0.012 + r() * 0.01, 0), r() < 0.5 ? ruby : emerald);
      gem.position.set(Math.sin(a) * rr, 0.012, Math.cos(a) * rr * 0.75);
      gem.rotation.set(r() * 3, r() * 3, r() * 3);
      g.add(gem);
    }
    // 반짝임 점: 유물 표면 + 동전
    for (let i = 0; i < 70; i++) {
      const k = Math.floor(r() * (prof.length - 2)) + 1;
      const a = r() * Math.PI * 2;
      const p = prof[k];
      sparkPos.push(new THREE.Vector3(Math.sin(a) * p.x * 1.02, p.y, Math.cos(a) * p.x * 1.02));
    }
    sparkPos.push(new THREE.Vector3(0, 0.6, 0), new THREE.Vector3(0.02, 0.53, 0.03));
    const sp = new Float32Array(sparkPos.length * 3), ss = new Float32Array(sparkPos.length);
    sparkPos.forEach((p, i) => { sp.set([p.x, p.y, p.z], i * 3); ss[i] = r(); });
    const sg = new THREE.BufferGeometry();
    sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
    sg.setAttribute("aSeed", new THREE.BufferAttribute(ss, 1));
    const sparkMat = makeSparkleMaterial();
    const sparks = new THREE.Points(sg, sparkMat);
    sparks.frustumCulled = false;
    g.add(sparks);
    return { group: g, sparkMat, topGem, gold, ruby };
  }

  return { groups, torches, door, hall, treasure, M, dust: dustMats };
}
