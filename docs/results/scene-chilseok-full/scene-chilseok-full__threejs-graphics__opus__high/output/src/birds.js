// 까치·까마귀 떼: InstancedMesh + 군집 규칙(분리·정렬·응집) → 다리 모양 목표점으로 끌려가 오작교가 된다.
import * as THREE from 'three';
import { LIGHT_UNIFORMS_GLSL, NOISE_GLSL, INK_LIGHT_GLSL, mulberry32, shared, inkMaterial } from './toon.js';
import { BRIDGE, deckY, smooth, lerp } from './timeline.js';

export const FLOCK = {
  spawnT: 4.7,      // 숏1→2 디졸브 시작과 함께 등장
  lockEnd: 9.8,     // 이 시각에 다리 완성(숏2 안)
  dt: 1 / 60,       // 고정 시뮬레이션 간격(결정적)
  sepR: 0.65, nbrR: 2.0, maxNbr: 18,
  wSep: 7.0, wAli: 1.8, wCoh: 1.0,
};

// 시각별 이동 목표(무리 전체가 오른쪽→왼쪽으로 흐르며 소용돌이)
const GOAL_KEYS = [
  [4.7, 50, 14, -13], [5.8, 34, 12, -8], [6.9, 16, 9, -3], [7.8, 2, 7, 0], [9.0, -6, 5, 0],
];
function goalAt(t, out) {
  let i = 0;
  while (i < GOAL_KEYS.length - 2 && t > GOAL_KEYS[i + 1][0]) i++;
  const a = GOAL_KEYS[i], b = GOAL_KEYS[i + 1];
  const u = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0])));
  const s = u * u * (3 - 2 * u);
  out[0] = lerp(a[1], b[1], s); out[1] = lerp(a[2], b[2], s); out[2] = lerp(a[3], b[3], s);
  return out;
}

const DECK_SCALE = 1.45; // 다리를 이룰 때 날개를 한껏 펴 서로 겹치게(읽히는 상판)

function generateTargets() {
  const T = [];
  const L = BRIDGE.L;
  const arcStep = (x, sp) => sp / Math.sqrt(1 + (((BRIDGE.H * Math.PI) / (2 * L)) * Math.sin((x / L) * Math.PI / 2)) ** 2);
  const layer = (dy, rows, sp, hw, off, headingMode) => {
    for (let r = 0; r < rows; r++) {
      const z = rows === 1 ? 0 : -hw + (2 * hw * r) / (rows - 1);
      let x = -L + (off ? sp * 0.5 : 0);
      while (x <= L + 1e-6) {
        const head = headingMode === 'out' ? Math.sign(z || 1) : (r % 2 === 0 ? 1 : -1);
        T.push([x, deckY(x) + dy, z, head]);
        x += arcStep(x, sp);
      }
    }
  };
  // 날개를 편 새들이 기와처럼 겹쳐 상판을 이룬다
  layer(-0.10, 7, 0.32, 1.2, false, 'alt');
  layer(-0.30, 7, 0.34, 1.1, true, 'alt');
  layer(-0.52, 5, 0.38, 0.85, false, 'alt');
  layer(-0.74, 3, 0.42, 0.5, true, 'alt');
  layer(-0.95, 2, 0.5, 0.25, false, 'alt');
  // 가장자리에서 바깥을 보며 나는 줄(다리 옆선)
  for (const [z, dy] of [[-1.45, -0.2], [1.45, -0.2], [-1.3, -0.48], [1.3, -0.48]]) {
    let x = -L + 0.2;
    while (x <= L - 0.2) { T.push([x, deckY(x) + dy, z, Math.sign(z)]); x += arcStep(x, 0.31); }
  }
  return T;
}

function buildBirdGeometry() {
  const pos = [], nor = [], part = [], wing = [];
  const C = new THREE.Vector3(0, 0, 0.02);
  const tri = (a, b, c, p, w, fixedN) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), Cc = new THREE.Vector3(...c);
    let n = fixedN ? new THREE.Vector3(...fixedN) : new THREE.Vector3().crossVectors(B.clone().sub(A), Cc.clone().sub(A)).normalize();
    if (!fixedN) {
      const cen = A.clone().add(B).add(Cc).multiplyScalar(1 / 3);
      if (n.dot(cen.sub(C)) < 0) { const t = B.clone(); B.copy(Cc); Cc.copy(t); n.negate(); }
    }
    for (const v of [A, B, Cc]) { pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z); part.push(p); wing.push(w ? v.x / 0.31 : 0); }
  };
  const N = [0, 0.014, 0.175], Tl = [0, 0.012, -0.115];
  const Tp = [0, 0.048, 0.035], R = [0.046, 0.0, 0.03], B = [0, -0.042, 0.03], Lf = [-0.046, 0.0, 0.03];
  tri(N, Tp, R, 0); tri(N, R, B, 0); tri(N, B, Lf, 0); tri(N, Lf, Tp, 0);
  tri(Tl, R, Tp, 0); tri(Tl, B, R, 1); tri(Tl, Lf, B, 1); tri(Tl, Tp, Lf, 0);
  for (const s of [1, -1]) {
    const r0f = [0.035 * s, 0.02, 0.07], r0b = [0.035 * s, 0.02, -0.05];
    const mf = [0.16 * s, 0.015, 0.062], mb = [0.16 * s, 0.015, -0.085];
    const tip = [0.31 * s, 0.0, -0.075], tf = [0.27 * s, 0.0, 0.012];
    const up = [0, 1, 0];
    tri(r0f, mf, r0b, 2, true, up); tri(r0b, mf, mb, 2, true, up);
    tri(mf, tf, mb, 3, true, up); tri(mb, tf, tip, 3, true, up);
  }
  const up = [0, 1, 0];
  tri([-0.02, 0.012, -0.1], [0.02, 0.012, -0.1], [0.045, 0.0, -0.36], 4, false, up);
  tri([-0.02, 0.012, -0.1], [0.045, 0.0, -0.36], [-0.045, 0.0, -0.36], 4, false, up);
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('aPart', new THREE.Float32BufferAttribute(part, 1));
  g.setAttribute('aWing', new THREE.Float32BufferAttribute(wing, 1));
  return g;
}

const birdVS = /* glsl */ `
  ${LIGHT_UNIFORMS_GLSL}
  attribute float aPart; attribute float aWing; attribute float aKind; attribute vec3 aFlap;
  varying vec3 vN; varying vec3 vWP; varying float vPart; varying float vKind; varying float vGlow; varying float vS; varying float vFly;
  void main(){
    vec3 p = position; vec3 n = normal;
    if (aPart > 3.5 && aKind < 0.5) { p.z = mix(-0.10, p.z, 0.58); p.x *= 1.45; }
    float s = abs(aWing);
    if (s > 0.0) {
      float sg = sign(aWing);
      // 날갯짓 + 활공 상반각(날갯짓이 작을수록 V자로 들어 빛을 받는다)
      float a = sin(aFlap.x - s*0.9)*aFlap.y*(0.6 + 0.8*s) + 0.10 + 0.08*(1.0 - aFlap.y);
      float rx = abs(p.x) - 0.035;
      p.x = sg*(0.035 + rx*cos(a)); p.y += rx*sin(a);
      n = vec3(-sg*sin(a), cos(a), 0.0);
    }
    mat4 m = modelMatrix*instanceMatrix;
    vec4 wp = m*vec4(p, 1.0);
    vWP = wp.xyz; vN = normalize(mat3(m)*n);
    vPart = aPart; vKind = aKind; vGlow = aFlap.z; vS = s; vFly = smoothstep(0.3, 0.8, aFlap.y);
    gl_Position = projectionMatrix*viewMatrix*wp;
  }`;
const birdFS = /* glsl */ `
  ${LIGHT_UNIFORMS_GLSL}
  ${NOISE_GLSL}
  ${INK_LIGHT_GLSL}
  varying vec3 vN; varying vec3 vWP; varying float vPart; varying float vKind; varying float vGlow; varying float vS; varying float vFly;
  void main(){
    vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(cameraPosition - vWP);
    bool magpie = vKind > 0.5;
    vec3 base = vec3(0.075, 0.078, 0.10);
    vec3 sheen = vec3(0.20, 0.24, 0.42);
    if (magpie) {
      if (vPart > 0.5 && vPart < 1.5) base = vec3(0.90, 0.89, 0.84);
      if (vPart > 2.5 && vPart < 3.5) base = mix(base, vec3(0.86,0.85,0.81), smoothstep(0.6, 0.66, vS)*(1.0 - smoothstep(0.8, 0.86, vS)));
      sheen = vec3(0.10, 0.36, 0.40);
    }
    // 다리를 이룬 새의 흰 깃은 한 톤 죽여 먹 덩어리 속 무늬로만
    base = mix(base, mix(base, vec3(0.30,0.31,0.34), step(0.5, base.r)), (1.0 - vFly)*0.55);
    vec3 col = inkShade(base, N, vWP, V);
    if (uClay < 0.5) {
      // 깃털의 청록·남색 윤기 + 날개 끝 흰 반사
      vec3 Rf = reflect(-uMoonDir, N);
      float sp = dot(Rf, V);
      float sh = smoothstep(0.5, 0.75, sp)*(vPart > 1.5 ? 1.0 : 0.35);
      // 다리를 이룬 뒤(날갯짓 작음)에는 반사를 죽여 먹빛 깃털 덩어리로 읽히게
      float fk = mix(0.25, 1.0, vFly);
      col += sheen*sh*0.45*uMoonI*fk;
      float tipW = smoothstep(0.75, 0.95, vS);
      float glint = smoothstep(0.9, 0.95, sp)*tipW;
      col = mix(col, vec3(0.97, 0.96, 0.92), glint*uMoonI*0.9*fk);
      float fr = 1.0 - abs(dot(N, V));
      col = mix(col, vec3(0.92, 0.94, 1.0), smoothstep(0.75, 0.85, fr)*tipW*0.6*vFly);
      col = inkFog(col, length(cameraPosition - vWP));
      col = mix(col, vec3(1.0, 0.94, 0.76), vGlow);
    }
    gl_FragColor = vec4(col, 1.0);
  }`;

export function createBirds(scene) {
  const targets = generateTargets();
  const N = targets.length;
  const rnd = mulberry32(2024);
  const geo = buildBirdGeometry();
  const kind = new Float32Array(N);
  const flap = new Float32Array(N * 3);
  const seed = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    kind[i] = rnd() < 0.55 ? 1 : 0;
    for (let k = 0; k < 4; k++) seed[i * 4 + k] = rnd();
    flap[i * 3] = rnd() * 6.283;
  }
  geo.setAttribute('aKind', new THREE.InstancedBufferAttribute(kind, 1));
  const flapAttr = new THREE.InstancedBufferAttribute(flap, 3);
  flapAttr.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aFlap', flapAttr);
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...shared, uRimK: { value: 0.2 }, uLanternK: { value: 0.8 }, uSoft: { value: 0 } },
    vertexShader: birdVS, fragmentShader: birdFS, side: THREE.DoubleSide,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, N);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  scene.add(mesh);

  // 목표점 배열
  const tgt = new Float32Array(N * 3), head = new Float32Array(N);
  targets.forEach((tg, i) => { tgt[i * 3] = tg[0]; tgt[i * 3 + 1] = tg[1]; tgt[i * 3 + 2] = tg[2]; head[i] = tg[3]; });
  const assign = new Int32Array(N); // 새 i → 목표 인덱스
  const scale = new Float32Array(N);
  for (let i = 0; i < N; i++) scale[i] = (kind[i] > 0.5 ? 1.0 : 1.06) * (0.9 + seed[i * 4 + 3] * 0.2);

  // 시뮬레이션 상태
  const P = new Float32Array(N * 3), Vv = new Float32Array(N * 3), Acc = new Float32Array(N * 3);
  let simT = -1, assigned = false;
  const TABLE = 1 << 14, MASK = TABLE - 1;
  const cellCount = new Int32Array(TABLE), cellStart = new Int32Array(TABLE + 1), cellOf = new Int32Array(N), sorted = new Int32Array(N);
  const CS = FLOCK.nbrR, inv = 1 / CS;
  const hashCell = (x, y, z) => (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) & MASK;

  function reset() {
    const r = mulberry32(99);
    const g = () => { let s = 0; for (let k = 0; k < 4; k++) s += r(); return (s - 2) / 1.15; };
    for (let i = 0; i < N; i++) {
      P[i * 3] = 50 + g() * 12; P[i * 3 + 1] = 14 + g() * 5; P[i * 3 + 2] = -13 + g() * 9;
      Vv[i * 3] = -11 + g() * 1.5; Vv[i * 3 + 1] = g() * 0.8; Vv[i * 3 + 2] = 1.5 + g() * 1.5;
      assign[i] = i;
    }
    simT = FLOCK.spawnT; assigned = false;
  }

  // 무리 x 순위 ↔ 목표 x 순위 매칭(교차가 적은 결정적 배정)
  function assignTargets() {
    const bi = Array.from({ length: N }, (_, i) => i).sort((a, b) => P[a * 3] - P[b * 3] || P[a * 3 + 2] - P[b * 3 + 2]);
    const ti = Array.from({ length: N }, (_, i) => i).sort((a, b) => tgt[a * 3] - tgt[b * 3] || tgt[a * 3 + 2] - tgt[b * 3 + 2]);
    for (let k = 0; k < N; k++) assign[bi[k]] = ti[k];
    assigned = true;
  }

  const G = [0, 0, 0];
  function step() {
    const t = simT, dt = FLOCK.dt;
    if (!assigned && t >= 6.7) assignTargets();
    const wT = smooth(6.7, 8.9, t), wMig = 1 - smooth(6.6, 8.2, t);
    const flockK = 1 - 0.85 * wT;
    goalAt(t, G);
    // 격자 해시
    cellCount.fill(0);
    for (let i = 0; i < N; i++) {
      const h = hashCell(Math.floor(P[i * 3] * inv), Math.floor(P[i * 3 + 1] * inv), Math.floor(P[i * 3 + 2] * inv));
      cellOf[i] = h; cellCount[h]++;
    }
    let acc = 0;
    for (let c = 0; c < TABLE; c++) { cellStart[c] = acc; acc += cellCount[c]; }
    cellStart[TABLE] = acc;
    const fill = cellCount; // 재사용: 채우기 커서
    for (let c = 0; c < TABLE; c++) fill[c] = cellStart[c];
    for (let i = 0; i < N; i++) sorted[fill[cellOf[i]]++] = i;

    const sep2 = FLOCK.sepR * FLOCK.sepR, nb2 = FLOCK.nbrR * FLOCK.nbrR;
    for (let i = 0; i < N; i++) {
      const px = P[i * 3], py = P[i * 3 + 1], pz = P[i * 3 + 2];
      const vx = Vv[i * 3], vy = Vv[i * 3 + 1], vz = Vv[i * 3 + 2];
      const cx = Math.floor(px * inv), cy = Math.floor(py * inv), cz = Math.floor(pz * inv);
      let sx = 0, sy = 0, sz = 0, ax = 0, ay = 0, az = 0, hx = 0, hy = 0, hz = 0, cnt = 0;
      outer: for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
        const h = hashCell(cx + dx, cy + dy, cz + dz);
        for (let k = cellStart[h], e = cellStart[h + 1]; k < e; k++) {
          const j = sorted[k]; if (j === i) continue;
          const ox = P[j * 3] - px, oy = P[j * 3 + 1] - py, oz = P[j * 3 + 2] - pz;
          const d2 = ox * ox + oy * oy + oz * oz;
          if (d2 > nb2) continue;
          if (d2 < sep2 && d2 > 1e-6) { sx -= ox / d2; sy -= oy / d2; sz -= oz / d2; }
          ax += Vv[j * 3]; ay += Vv[j * 3 + 1]; az += Vv[j * 3 + 2];
          hx += ox; hy += oy; hz += oz; cnt++;
          if (cnt >= FLOCK.maxNbr) break outer;
        }
      }
      let fx = 0, fy = 0, fz = 0;
      if (cnt > 0) {
        fx += FLOCK.wSep * sx * 0.12 + FLOCK.wAli * (ax / cnt - vx) * 0.5 + FLOCK.wCoh * (hx / cnt) * 0.9;
        fy += FLOCK.wSep * sy * 0.12 + FLOCK.wAli * (ay / cnt - vy) * 0.5 + FLOCK.wCoh * (hy / cnt) * 0.9;
        fz += FLOCK.wSep * sz * 0.12 + FLOCK.wAli * (az / cnt - vz) * 0.5 + FLOCK.wCoh * (hz / cnt) * 0.9;
      }
      fx *= flockK; fy *= flockK; fz *= flockK;
      // 이동 목표 + 소용돌이(군무) + 물결 장
      const gx = G[0] - px, gy = G[1] - py, gz = G[2] - pz;
      const gd = Math.sqrt(gx * gx + gy * gy + gz * gz) + 1e-3;
      fx += wMig * (gx / gd * 7 + (-gz / gd) * 3.0 + Math.sin(py * 0.35 + t * 1.7) * 2.5);
      fy += wMig * (gy / gd * 5 + Math.sin(pz * 0.3 + t * 2.3) * 2.2);
      fz += wMig * (gz / gd * 7 + (gx / gd) * 3.0 + Math.sin(px * 0.28 + t * 1.1) * 2.5);
      // 다리 목표점 인력(도착 감속)
      if (wT > 0) {
        const ti = assign[i];
        const tx = tgt[ti * 3] - px, ty = tgt[ti * 3 + 1] - py, tz = tgt[ti * 3 + 2] - pz;
        const td = Math.sqrt(tx * tx + ty * ty + tz * tz) + 1e-4;
        const sp = Math.min(16, td * 1.8);
        fx += wT * ((tx / td) * sp - vx) * 4.0;
        fy += wT * ((ty / td) * sp - vy) * 4.0;
        fz += wT * ((tz / td) * sp - vz) * 4.0;
      }
      Acc[i * 3] = fx; Acc[i * 3 + 1] = fy; Acc[i * 3 + 2] = fz;
    }
    const maxS = 15, minS = lerp(5.5, 0, wT);
    for (let i = 0; i < N; i++) {
      let vx = Vv[i * 3] + Acc[i * 3] * dt, vy = Vv[i * 3 + 1] + Acc[i * 3 + 1] * dt, vz = Vv[i * 3 + 2] + Acc[i * 3 + 2] * dt;
      const s = Math.sqrt(vx * vx + vy * vy + vz * vz) + 1e-6;
      const cs = Math.min(maxS, Math.max(minS, s));
      vx *= cs / s; vy *= cs / s; vz *= cs / s;
      Vv[i * 3] = vx; Vv[i * 3 + 1] = vy; Vv[i * 3 + 2] = vz;
      P[i * 3] += vx * dt; P[i * 3 + 1] += vy * dt; P[i * 3 + 2] += vz * dt;
    }
    simT += dt;
  }

  const m = mesh.instanceMatrix.array;
  const writeMatrix = (i, x, y, z, fx, fy, fz, s, roll) => {
    let fl = Math.sqrt(fx * fx + fy * fy + fz * fz) || 1; fx /= fl; fy /= fl; fz /= fl;
    // right = up × f
    let rx = fz, ry = 0, rz = -fx;
    let rl = Math.sqrt(rx * rx + rz * rz);
    if (rl < 1e-4) { rx = 1; rz = 0; rl = 1; }
    rx /= rl; rz /= rl;
    // up' = f × right
    let ux = fy * rz - fz * ry, uy = fz * rx - fx * rz, uz = fx * ry - fy * rx;
    if (roll) { // 선회 기울기
      const c = Math.cos(roll), sn = Math.sin(roll);
      const nrx = rx * c + ux * sn, nry = ry * c + uy * sn, nrz = rz * c + uz * sn;
      ux = ux * c - rx * sn; uy = uy * c - ry * sn; uz = uz * c - rz * sn;
      rx = nrx; ry = nry; rz = nrz;
    }
    const o = i * 16;
    m[o] = rx * s; m[o + 1] = ry * s; m[o + 2] = rz * s; m[o + 3] = 0;
    m[o + 4] = ux * s; m[o + 5] = uy * s; m[o + 6] = uz * s; m[o + 7] = 0;
    m[o + 8] = fx * s; m[o + 9] = fy * s; m[o + 10] = fz * s; m[o + 11] = 0;
    m[o + 12] = x; m[o + 13] = y; m[o + 14] = z; m[o + 15] = 1;
  };

  let lastT = null;
  const stats = { steps: 0, N };
  function update(t) {
    const dtF = lastT === null ? 0 : Math.max(0, Math.min(0.1, t - lastT));
    lastT = t;
    if (t < FLOCK.spawnT || t > 19.95) { mesh.visible = false; simT = -1; return; }
    mesh.visible = true;
    stats.steps = 0;
    if (t < FLOCK.lockEnd) {
      if (simT < 0 || t < simT - 1e-4) reset();
      let guard = 0;
      while (simT + FLOCK.dt <= t && guard++ < 700) { step(); stats.steps++; }
    } else if (!assigned) {
      // 다리 완성 이후로 바로 건너뛴 경우: 배정만 결정적으로 맞춘다
      for (let i = 0; i < N; i++) assign[i] = i;
      assigned = true;
    }
    const lock = smooth(8.7, FLOCK.lockEnd, t);
    const L = BRIDGE.L;
    for (let i = 0; i < N; i++) {
      const ti = assign[i];
      const sd = seed[i * 4], sd2 = seed[i * 4 + 1], sd3 = seed[i * 4 + 2];
      // 겹친 날개가 같은 평면에서 깜박이지 않도록 새마다 높이를 몇 cm씩 어긋나게
      let tx = tgt[ti * 3], ty = tgt[ti * 3 + 1] + 0.02 * Math.sin(t * 2.1 + sd * 6.283) + ((ti % 3) - 1) * 0.028 + (sd3 - 0.5) * 0.02, tz = tgt[ti * 3 + 2];
      const hz = head[ti];
      let x, y, z, fx, fy, fz, amp, freq, glow = 0, s = scale[i], roll = 0;
      if (t < FLOCK.lockEnd) {
        const px = P[i * 3], py = P[i * 3 + 1], pz = P[i * 3 + 2];
        const vx = Vv[i * 3], vy = Vv[i * 3 + 1], vz = Vv[i * 3 + 2];
        x = lerp(px, tx, lock); y = lerp(py, ty, lock); z = lerp(pz, tz, lock);
        const vl = Math.sqrt(vx * vx + vy * vy + vz * vz) + 1e-6;
        fx = lerp(vx / vl, (sd - 0.5) * 0.25, lock); fy = lerp(vy / vl, 0, lock); fz = lerp(vz / vl, hz, lock);
        amp = lerp(0.95, 0.22, smooth(7.5, 9.6, t)); freq = lerp(24, 10, smooth(7.5, 9.6, t));
        s *= lerp(1, DECK_SCALE, lock);
        roll = (1 - lock) * Math.sin(t * 2.0 + sd * 9) * 0.5;
      } else {
        const rel = 18.0 + 1.05 * Math.pow(1 - Math.min(1, Math.abs(tx) / L), 0.8) + sd2 * 0.12;
        const tau = t - rel;
        fx = (sd - 0.5) * 0.25; fy = 0; fz = hz;
        x = tx; y = ty; z = tz; amp = 0.22; freq = 10; s *= DECK_SCALE;
        if (tau > 0) {
          let dx = Math.sign(tx || 1) * 0.5 + (sd - 0.5) * 1.4, dy = 0.35 + sd2 * 0.9, dz = (sd3 - 0.5) * 1.6 + Math.sign(tz || 1) * 0.4;
          const dl = Math.hypot(dx, dy, dz); dx /= dl; dy /= dl; dz /= dl;
          const spd = 5 + sd3 * 6;
          x += dx * spd * tau; y += dy * spd * tau + 0.8 * tau * tau; z += dz * spd * tau;
          const b = smooth(0, 0.25, tau);
          fx = lerp(fx, dx, b); fy = lerp(fy, dy, b); fz = lerp(fz, dz, b);
          amp = 1.0; freq = 26;
          s *= 1 - smooth(0.3, 0.75, tau);
          glow = smooth(0.12, 0.55, tau);
        }
      }
      flap[i * 3] = (flap[i * 3] + freq * dtF) % 6.2831853;
      flap[i * 3 + 1] = amp; flap[i * 3 + 2] = glow;
      writeMatrix(i, x, y, z, fx, fy, fz, Math.max(s, 1e-4), roll);
    }
    mesh.instanceMatrix.needsUpdate = true;
    flapAttr.needsUpdate = true;
  }

  // 카메라가 따라갈 무리 중심
  function centroid(out) {
    let x = 0, y = 0, z = 0;
    for (let i = 0; i < N; i++) { x += m[i * 16 + 12]; y += m[i * 16 + 13]; z += m[i * 16 + 14]; }
    return out.set(x / N, y / N, z / N);
  }
  return { mesh, update, centroid, stats, count: N };
}

// 다리의 몸: 겹겹이 붙은 새들의 안쪽 덩어리(깃털 비늘 무늬). 새가 날아오르는 시각(끝→가운데)과 같은 규칙으로 사라진다.
export function createBridgeBody(scene) {
  const L = BRIDGE.L, NX = 160;
  const prof = [[-1.22, -0.13], [-1.32, -0.36], [-1.05, -0.62], [-0.55, -0.84], [0, -0.92], [0.55, -0.84], [1.05, -0.62], [1.32, -0.36], [1.22, -0.13], [0.6, -0.11], [0, -0.1], [-0.6, -0.11]];
  const NP = prof.length;
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= NX; i++) {
    const x = -L + (2 * L * i) / NX;
    const y0 = deckY(x);
    const taper = 1 - 0.25 * Math.pow(Math.abs(x) / L, 4);
    for (let j = 0; j < NP; j++) {
      pos.push(x, y0 + prof[j][1] * taper, prof[j][0] * taper);
      uv.push(x, prof[j][1]);
    }
  }
  for (let i = 0; i < NX; i++) for (let j = 0; j < NP; j++) {
    const a = i * NP + j, b = i * NP + ((j + 1) % NP), c = (i + 1) * NP + j, d = (i + 1) * NP + ((j + 1) % NP);
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const dissolve = { value: 1 };
  const mat = inkMaterial({
    color: 0x1e2130, dissolve, side: THREE.DoubleSide, rimK: 0.3, lanternK: 0.7,
    fragHook: /* glsl */ `
      float ax = abs(vUv0.x)/${L.toFixed(1)};
      float rel = 18.0 + 1.05*pow(1.0 - min(1.0, ax), 0.8) + 0.02 + vnoise(vWP.xz*3.0)*0.12;
      if (uTime > rel) discard;
      vec2 q = vec2(vUv0.x*3.4, vUv0.y*7.0 + vWP.z*2.6);
      float row = floor(q.y);
      vec2 f = vec2(fract(q.x + row*0.5) - 0.5, fract(q.y));
      float d = length(f*vec2(1.0, 1.4));
      float scal = smoothstep(0.36, 0.43, d)*(1.0 - smoothstep(0.45, 0.52, d));
      baseCol = mix(baseCol, vec3(0.03,0.032,0.05), scal*0.8);
      float fleck = smoothstep(0.78, 0.9, vnoise(q*1.7 + 3.0));
      baseCol = mix(baseCol, vec3(0.78,0.77,0.72), fleck*0.35);
      baseCol = mix(baseCol, vec3(0.10,0.25,0.30), smoothstep(0.6,0.85,vnoise(q*0.6))*0.35);
    `,
  });
  const mesh = new THREE.Mesh(g, mat);
  scene.add(mesh);
  return {
    update(t) {
      mesh.visible = t > 9.0 && t < 19.4;
      dissolve.value = 1 - smooth(9.1, 9.85, t);
    },
  };
}
