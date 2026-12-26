// 지형: 용의 봉우리(호장 매개 선반 회전체 + 변위), 해 쪽 산맥(높이장), 원경 봉우리, 서리 바위
import * as THREE from 'three';
import { fbm3, ridged3, smoothstep, lerp, rng, vnoise3 } from './util.js';
import { makeRockMaterial } from './materials.js';

// 단면 (r, y) 폴리라인을 호장 길이로 재표본화한 뒤 각도 방향으로 회전, 노이즈 변위
function latheRock({ profile, rows = 110, cols = 180, seed = 1, plateauR = 3.6, amp = 1.0, lobes = 0.14, colA, colB, snowLine = 1e9, snowCol, rugged = 0 }) {
  // 호장 재표본화
  const segLen = []; let total = 0;
  for (let i = 1; i < profile.length; i++) { const l = Math.hypot(profile[i][0] - profile[i - 1][0], profile[i][1] - profile[i - 1][1]); segLen.push(l); total += l; }
  const samp = [];
  for (let k = 0; k <= rows; k++) {
    let d = (k / rows) * total, i = 0;
    while (i < segLen.length - 1 && d > segLen[i]) { d -= segLen[i]; i++; }
    const t = Math.min(1, d / segLen[i]);
    samp.push([lerp(profile[i][0], profile[i + 1][0], t), lerp(profile[i][1], profile[i + 1][1], t)]);
  }
  const pos = [], col = [], idx = [];
  const cA = new THREE.Color(colA), cB = new THREE.Color(colB), cS = new THREE.Color(snowCol || 0xffffff), c = new THREE.Color();
  for (let k = 0; k <= rows; k++) {
    const [r0, y0] = samp[k];
    for (let j = 0; j <= cols; j++) {
      const th = (j / cols) * Math.PI * 2;
      const cx = Math.cos(th), sz = Math.sin(th);
      const cliff = smoothstep(plateauR - 0.3, plateauR + 2.5, r0);
      // 큰 윤곽 로브 (각도 의존) — 타일 이음새 없도록 원 위 좌표로 샘플
      const lobe = 1 + lobes * fbm3(cx * 1.3, sz * 1.3, seed * 0.37, 3, seed) * smoothstep(1.5, plateauR + 1, r0);
      let r = r0 * lobe;
      let x = cx * r, z = sz * r, y = y0;
      // 절벽 변위: 수직 협곡 (y 방향으로 늘린 리지 노이즈) + 블록 형태
      const gul = ridged3(x * 0.16, y * 0.05, z * 0.16, 4, seed + 3);
      const blk = fbm3(x * 0.45, y * 0.3, z * 0.45, 4, seed + 9);
      const disp = (gul * 1.6 + blk * 0.9) * cliff * amp * (0.6 + 0.4 * smoothstep(0, -30, y));
      x += cx * disp; z += sz * disp;
      // 정상부 미세 기복 (용이 놓일 평탄면 유지)
      const top = 1 - cliff;
      y += top * (0.05 * fbm3(x * 0.8, 0, z * 0.8, 3, seed + 5) - 0.02) + cliff * 0.6 * fbm3(x * 0.3, y * 0.2, z * 0.3, 2, seed + 11);
      // 정상부 가장자리의 거친 암괴 (용이 놓인 중앙 r<2.4 는 평탄 유지)
      if (rugged > 0) {
        const rim = smoothstep(2.4, 3.6, r0) * (1 - smoothstep(5.5, 9, r0));
        y += rugged * rim * (ridged3(x * 0.7, y * 0.5, z * 0.7, 3, seed + 17) - 0.35) * 1.4;
        const rr = rugged * rim * 0.5 * fbm3(x * 1.3, y * 1.3, z * 1.3, 2, seed + 19);
        x += cx * rr; z += sz * rr;
      }
      pos.push(x, y, z);
      // 색: 층리 + 높이
      const strata = 0.5 + 0.5 * Math.sin(y * 2.3 + fbm3(x * 0.2, y * 0.2, z * 0.2, 2, seed) * 4);
      c.copy(cA).lerp(cB, strata * 0.6 + 0.2 * blk);
      const snow = smoothstep(snowLine - 3, snowLine + 3, y + 4 * fbm3(x * 0.1, y * 0.1, z * 0.1, 2, seed + 2));
      if (snow > 0) c.lerp(cS, snow * (1 - 0.5 * cliff));
      col.push(c.r, c.g, c.b);
    }
  }
  for (let k = 0; k < rows; k++) for (let j = 0; j < cols; j++) {
    const a = k * (cols + 1) + j, b = a + cols + 1;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // 이음새 법선 평균 (j=0 과 j=cols)
  const n = g.attributes.normal;
  for (let k = 0; k <= rows; k++) {
    const a = k * (cols + 1), b = a + cols;
    const nx = n.getX(a) + n.getX(b), ny = n.getY(a) + n.getY(b), nz = n.getZ(a) + n.getZ(b), l = Math.hypot(nx, ny, nz) || 1;
    n.setXYZ(a, nx / l, ny / l, nz / l); n.setXYZ(b, nx / l, ny / l, nz / l);
  }
  return g;
}

export const SUN_AZ_DEG = 7;   // 해 방위 (−Z 기준, +X 쪽으로)
export const RIDGE_Z = -165;   // 해 쪽 산등성이 능선 위치

// 해 쪽 산맥 높이 (월드 x,z → y)
function ridgeHeight(x, z) {
  const m1 = Math.exp(-Math.pow((z - RIDGE_Z) / 42, 2));
  const crest = 80 + 26 * (ridged3(x * 0.008, 0, 3.1, 4, 21) - 0.45) * 2;
  let y = -34 + m1 * crest * (0.85 + 0.3 * ridged3(x * 0.02, z * 0.02, 0, 3, 23));
  // 뒤쪽 더 먼 산맥 레이어
  const m2 = Math.exp(-Math.pow((z + 320) / 60, 2));
  y = Math.max(y, -34 + m2 * (112 + 34 * (ridged3(x * 0.005, 0, 7.7, 4, 41) - 0.45) * 2));
  y += 3.5 * fbm3(x * 0.05, 0, z * 0.05, 4, 29) * (m1 + m2 * 0.5);
  return y;
}

export function buildTerrain(scene, { seed = 1 } = {}) {
  const group = new THREE.Group();
  scene.add(group);
  const rockMat = makeRockMaterial({ frost: 0.75 });
  const farMat = makeRockMaterial({ frost: 0.25, sparkle: 0, scale: 0.08 });

  // 용의 봉우리
  const peakGeo = latheRock({
    profile: [[0, 0.1], [1.6, 0.1], [2.9, 0.06], [3.5, -0.08], [3.95, -0.55], [4.3, -1.5], [4.9, -3.4], [5.8, -6.8], [7.2, -11.5], [9.5, -19], [13, -31], [18, -47], [26, -72]],
    rows: 150, cols: 240, seed, plateauR: 3.6, amp: 1.0, colA: 0x5a5550, colB: 0x6e655a, rugged: 0.55,
  });
  const peak = new THREE.Mesh(peakGeo, rockMat);
  peak.castShadow = true; peak.receiveShadow = true;
  group.add(peak);

  // 정상부 자갈/바위들
  const r = rng(seed * 13 + 5);
  const boulderGeo = (s, sd) => {
    const g = new THREE.IcosahedronGeometry(1, 3);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const k = 1 + 0.28 * fbm3(x * 1.4 + sd, y * 1.4, z * 1.4, 4, sd | 0) + 0.12 * ridged3(x * 3, y * 3, z * 3, 2, sd | 0);
      p.setXYZ(i, x * k * s[0], Math.max(y * k * s[1], -0.35 * s[1]), z * k * s[2]);
    }
    g.computeVertexNormals();
    const col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const v = 0.36 + 0.06 * vnoise3(p.getX(i) * 4, p.getY(i) * 4, p.getZ(i) * 4, 3); col[i * 3] = v; col[i * 3 + 1] = v * 0.97; col[i * 3 + 2] = v * 0.93; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  };
  const boulders = [];
  for (let i = 0; i < 9; i++) {
    const a = r() * Math.PI * 2, rad = 2.7 + r() * 1.0;
    const s = 0.25 + r() * 0.45;
    const m = new THREE.Mesh(boulderGeo([s * 1.2, s * 0.8, s], i * 3.3), rockMat);
    m.position.set(Math.cos(a) * rad, 0.05, Math.sin(a) * rad);
    m.rotation.y = r() * 6.28;
    m.castShadow = m.receiveShadow = true;
    group.add(m); boulders.push(m);
  }
  // 숏 2 전경용 서리 바위 (위치는 카메라 앵커 계산 후 배치)
  const frostRock = new THREE.Mesh(boulderGeo([1, 1, 1], 77.7), makeRockMaterial({ frost: 1.0, sparkle: 1.4, scale: 3.0 }));
  frostRock.castShadow = frostRock.receiveShadow = true;
  group.add(frostRock);

  // 해 쪽 산맥 (높이장)
  const W = 1100, D = 420, sx = 330, sz = 120;
  const rg = new THREE.PlaneGeometry(W, D, sx, sz); rg.rotateX(-Math.PI / 2); rg.translate(0, 0, -230);
  const rp = rg.attributes.position;
  const rcol = new Float32Array(rp.count * 3);
  const rock = new THREE.Color(0x4c4a4f), snow = new THREE.Color(0xdfe6f0), c = new THREE.Color();
  for (let i = 0; i < rp.count; i++) {
    const x = rp.getX(i), z = rp.getZ(i);
    const y = ridgeHeight(x, z);
    rp.setY(i, y);
  }
  rg.computeVertexNormals();
  const rn = rg.attributes.normal;
  for (let i = 0; i < rp.count; i++) {
    const y = rp.getY(i), ny = rn.getY(i);
    const s = smoothstep(0.55, 0.8, ny) * smoothstep(-5, 15, y);
    c.copy(rock).lerp(snow, s);
    rcol[i * 3] = c.r; rcol[i * 3 + 1] = c.g; rcol[i * 3 + 2] = c.b;
  }
  rg.setAttribute('color', new THREE.BufferAttribute(rcol, 3));
  const ridge = new THREE.Mesh(rg, farMat);
  ridge.receiveShadow = false;
  group.add(ridge);

  // 원경 봉우리 (구름바다를 뚫고 솟은 첨봉)
  const farPeaks = [
    [-60, 70, 1.0, 14], [55, 95, 1.3, 22], [-140, 40, 1.6, 28], [130, -10, 1.2, 20], [-95, -60, 1.4, 30],
    [40, 210, 2.2, 26], [-200, 150, 2.5, 34], [210, 120, 2.0, 30], [95, -80, 1.1, 18], [-30, -95, 0.9, 12],
    [-30, 150, 1.4, 16], [170, 230, 2.6, 40],
  ];
  farPeaks.forEach(([x, z, s, h], k) => {
    const prof = [[0, h], [h * 0.12, h * 0.85], [h * 0.3, h * 0.45], [h * 0.5, h * 0.1], [h * 0.75, -h * 0.4], [h * 1.1, -h * 1.2], [h * 1.6, -h * 2.2]];
    const g = latheRock({ profile: prof, rows: 50, cols: 72, seed: 40 + k, plateauR: 0.01, amp: s * 2.2, lobes: 0.3, colA: 0x4f4b4c, colB: 0x5e5752, snowLine: h * 0.45, snowCol: 0xdde5ef });
    const m = new THREE.Mesh(g, farMat);
    m.position.set(x, -3, z);
    m.rotation.y = k * 1.7;
    group.add(m);
  });

  return { group, peak, frostRock, boulders, ridgeHeight };
}

// 해 쪽에서 본 능선 고도각 (점 p 에서 해 방위로 지평 탐색) — 해 가시성 계산용
export function ridgeElevationFrom(p, ridgeHeightFn) {
  const az = SUN_AZ_DEG * Math.PI / 180;
  let maxEl = -1;
  for (let d = 20; d < 420; d += 4) {
    const x = p.x + Math.sin(az) * d, z = p.z - Math.cos(az) * d;
    const y = ridgeHeightFn(x, z);
    const el = Math.atan2(y - p.y, d);
    if (el > maxEl) maxEl = el;
  }
  return maxEl * 180 / Math.PI;
}
