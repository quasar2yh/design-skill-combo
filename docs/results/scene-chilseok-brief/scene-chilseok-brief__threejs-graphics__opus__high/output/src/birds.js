// 까치·까마귀: 날갯짓하는 인스턴스 새와 오작교(烏鵲橋) 배치
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry32, clamp, smoothstep, pulse } from './util.js';

const ROOT = 0.03; // 날개 뿌리의 몸통 쪽 z

/* ---------------------------------------------------------------- 새 지오메트리
   로컬 좌표: 앞 +X, 위 +Y, 날개는 ±Z. 속성
   color = 까치 깃 색, aWing = 부호 있는 날개 스팬 좌표(몸통 0), aTail = 꼬리 표시 */
function decorate(geo, colorFn, wingSign, tail) {
  geo.deleteAttribute('uv');
  const p = geo.attributes.position;
  const n = p.count;
  const col = new Float32Array(n * 3);
  const wing = new Float32Array(n);
  const tl = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    col.set(colorFn(x, y, z), i * 3);
    wing[i] = wingSign ? wingSign * Math.max(Math.abs(z), ROOT + 1e-4) : 0;
    tl[i] = tail ? 1 : 0;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aWing', new THREE.BufferAttribute(wing, 1));
  geo.setAttribute('aTail', new THREE.BufferAttribute(tl, 1));
  return geo;
}

const BLACK = [0.012, 0.012, 0.016];
const BLUEBLACK = [0.012, 0.028, 0.075];
const WHITE = [0.78, 0.79, 0.76];
const TEALBLACK = [0.01, 0.045, 0.05];

function wingGeometry(sign) {
  const S = 8, C = 3;
  const pos = [], idx = [];
  for (let i = 0; i <= S; i++) {
    const s = i / S;
    const z = ROOT + s * 0.31;
    const chord = 0.17 * (1 - 0.6 * Math.pow(s, 2.2));
    const xm = -0.012 - 0.05 * s * s;
    for (let j = 0; j <= C; j++) {
      const c = j / C;
      const x = xm + chord * (0.5 - c);
      const y = 0.006 * s - 0.004 * Math.sin(Math.PI * c);
      pos.push(x, y, sign * z);
    }
  }
  for (let i = 0; i < S; i++)
    for (let j = 0; j < C; j++) {
      const a = i * (C + 1) + j, b = a + C + 1;
      if (sign > 0) idx.push(a, b, a + 1, a + 1, b, b + 1);
      else idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function tailGeometry() {
  const S = 4;
  const pos = [], idx = [];
  for (let i = 0; i <= S; i++) {
    const s = i / S;
    const x = -0.085 - s * 0.24;
    const w = 0.02 + 0.018 * s;
    const y = 0.004 + 0.012 * s;
    pos.push(x, y, -w, x, y - 0.006 * (1 - s), 0, x, y, w);
  }
  for (let i = 0; i < S; i++) {
    const a = i * 3, b = a + 3;
    idx.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function buildBirdGeometry() {
  const body = new THREE.SphereGeometry(1, 16, 10);
  body.scale(0.13, 0.043, 0.046);
  body.translate(-0.01, 0, 0);
  const head = new THREE.SphereGeometry(0.032, 12, 8);
  head.scale(1.2, 1, 1);
  head.translate(0.122, 0.02, 0);
  const beak = new THREE.ConeGeometry(0.01, 0.048, 8);
  beak.rotateZ(-Math.PI / 2);
  beak.translate(0.176, 0.016, 0);
  const parts = [
    decorate(body, (x, y, z) => (y < -0.012 && x > -0.085 && x < 0.06 ? WHITE : Math.abs(z) > 0.022 && y > -0.01 && x < 0.03 && x > -0.08 ? WHITE : BLACK), 0, false),
    decorate(head, () => BLACK, 0, false),
    decorate(beak, () => [0.02, 0.02, 0.02], 0, false),
    decorate(tailGeometry(), () => TEALBLACK, 0, true),
  ];
  for (const sg of [1, -1]) {
    parts.push(
      decorate(wingGeometry(sg), (x, y, z) => {
        const s = (Math.abs(z) - ROOT) / 0.31;
        return s > 0.5 && s < 0.88 && x > -0.06 ? WHITE : BLUEBLACK;
      }, sg, false),
    );
  }
  return mergeGeometries(parts, false);
}

/* -------------------------------------------------------------- 머티리얼 주입 */
export function makeBirdMaterial(P) {
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.58,
    metalness: 0.0,
    side: THREE.DoubleSide,
    envMapIntensity: P.birds.sheen,
  });
  const uniforms = {
    uCrow: { value: new THREE.Color(0.011, 0.01, 0.016) },
    uRim: { value: new THREE.Color(P.birds.rim) },
    uGlowColor: { value: new THREE.Color(P.birds.glow) },
  };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute float aWing; attribute float aTail;
        attribute float iType; attribute float iFlap; attribute float iGlow;
        uniform vec3 uCrow; varying float vGlow;`,
      )
      .replace(
        '#include <beginnormal_vertex>',
        `#include <beginnormal_vertex>
        float wingS = abs(aWing);
        float flapA = 0.0;
        float wSg = sign(aWing);
        if (wingS > 0.0) {
          flapA = iFlap * (0.5 + 1.9 * (wingS - ${ROOT.toFixed(3)}));
          float c = cos(flapA), sn = sin(flapA);
          float nr = objectNormal.z * wSg, ny = objectNormal.y;
          objectNormal.z = wSg * (nr * c - ny * sn);
          objectNormal.y = nr * sn + ny * c;
        }`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        if (aTail > 0.5) transformed.x = -0.085 + (transformed.x + 0.085) * mix(0.5, 1.0, iType);
        if (wingS > 0.0) {
          float c = cos(flapA), sn = sin(flapA);
          float r = abs(transformed.z) - ${ROOT.toFixed(3)};
          float y = transformed.y;
          transformed.z = wSg * (${ROOT.toFixed(3)} + r * c - y * sn);
          transformed.y = r * sn + y * c;
        }`,
      )
      .replace('#include <color_vertex>', 'vColor = mix(uCrow, color, iType); vGlow = iGlow;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uRim; uniform vec3 uGlowColor; varying float vGlow;')
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        {
          float ndv = clamp(abs(dot(normal, normalize(vViewPosition))), 0., 1.);
          totalEmissiveRadiance += uRim * pow(1.0 - ndv, 3.0) + uGlowColor * vGlow;
        }`,
      );
    mat.userData.shader = sh;
  };
  return mat;
}

/* --------------------------------------------------------------- 다리 곡선 */
export function makeBridgeCurve(P) {
  const B = P.bridge;
  const L = B.halfSpan;
  const y = (z) => {
    const u = clamp(z / L, -1, 1);
    return B.endY + B.rise * (0.5 + 0.5 * Math.cos(Math.PI * u));
  };
  const slope = (z) => {
    const u = clamp(z / L, -1, 1);
    return Math.abs(z) > L ? 0 : -B.rise * 0.5 * (Math.PI / L) * Math.sin(Math.PI * u);
  };
  // 발이 딛는 면 = 새 등 높이
  const deckTop = (z) => (Math.abs(z) <= L ? y(z) : B.endY) + B.backHeight;
  return { y, slope, deckTop, L };
}

/* ---------------------------------------------------------- 새 무리 시스템 */
export function makeFlock(P, curve) {
  const rng = mulberry32(P.seed ^ 0xb12d);
  const B = P.bridge;
  const geo = buildBirdGeometry();
  const mat = makeBirdMaterial(P);

  // 1) 다리 슬롯: 호 길이를 따라 일정 간격, 4줄 엇갈림
  const zMin = -curve.L - 0.25, zMax = curve.L + 0.25;
  const table = [];
  let acc = 0, prevZ = zMin, prevY = curve.y(zMin);
  for (let k = 0; k <= 2000; k++) {
    const z = zMin + ((zMax - zMin) * k) / 2000;
    const y = curve.y(z);
    acc += Math.hypot(z - prevZ, y - prevY);
    table.push([acc, z]);
    prevZ = z;
    prevY = y;
  }
  const total = acc;
  const zAt = (s) => {
    let lo = 0, hi = table.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (table[mid][0] < s) lo = mid;
      else hi = mid;
    }
    const a = table[lo], b = table[hi];
    return a[1] + ((b[1] - a[1]) * (s - a[0])) / Math.max(1e-6, b[0] - a[0]);
  };

  const birds = [];
  const F = new THREE.Vector3(), T = new THREE.Vector3(), N = new THREE.Vector3(), Z = new THREE.Vector3();
  const mtx = new THREE.Matrix4();
  for (let r = 0; r < B.rows; r++) {
    const x = (r - (B.rows - 1) / 2) * B.rowSpacing;
    const facing = r < B.rows / 2 ? -1 : 1;
    for (let s = (r % 2) * B.step * 0.5; s <= total; s += B.step) {
      const z = zAt(s) + (rng() - 0.5) * 0.02;
      const slot = new THREE.Vector3(x + (rng() - 0.5) * 0.03, curve.y(z) + (rng() - 0.5) * 0.012, z);
      F.set(facing, 0, 0);
      T.set(0, curve.slope(z), 1).normalize();
      N.crossVectors(T, F);
      if (N.y < 0) N.negate();
      // 살짝 흐트러진 방향
      F.applyAxisAngle(N, (rng() - 0.5) * 0.24);
      Z.crossVectors(F, N);
      mtx.makeBasis(F, N, Z);
      const slotQ = new THREE.Quaternion().setFromRotationMatrix(mtx);
      const zN = Math.abs(z) / curve.L;
      const ta = B.arriveStart + (B.arriveEnd - B.arriveStart) * Math.pow(clamp(1 - zN, 0, 1), 0.85) + (rng() - 0.5) * 0.5;
      const D = 4.0 + rng() * 1.4;
      // 대부분 하류(+x, 화면 안쪽)와 높은 하늘에서 날아온다
      const side = rng() < 0.72 ? 1 : -1;
      const P0 = new THREE.Vector3(side * (28 + rng() * 30), 9 + rng() * 15, z * 1.8 + (rng() - 0.5) * 26);
      const C1 = P0.clone().add(new THREE.Vector3(-side * (10 + rng() * 8), -2 - rng() * 3, (rng() - 0.5) * 8));
      const C2 = slot.clone().add(new THREE.Vector3(side * (2.0 + rng() * 2), 2.2 + rng() * 1.6, (rng() - 0.5) * 1.5));
      birds.push({
        kind: 'bridge', row: r, z, slot, slotQ, ta, ts: ta - D, D, P0, C1, C2,
        type: rng() < 0.55 ? 1 : 0, scale: P.birds.size * (0.92 + rng() * 0.16), phase: rng() * 6.283, freq: 3.8 + rng() * 1.4,
      });
    }
  }
  const bridgeCount = birds.length;

  // 2) 다리 주위를 맴도는 호위 새
  for (let k = 0; k < P.birds.escorts; k++) {
    birds.push({
      kind: 'escort',
      te: 0.3 + rng() * 6.0,
      R: 7 + rng() * 8, ex: 0.75 + rng() * 0.5,
      h: 4.6 + rng() * 5.5,
      th0: rng() * 6.283, w: (rng() < 0.5 ? -1 : 1) * (0.22 + rng() * 0.2),
      bw: 0.6 + rng() * 0.8, ph: rng() * 6.283,
      type: rng() < 0.5 ? 1 : 0, scale: P.birds.size * (0.95 + rng() * 0.15), phase: rng() * 6.283, freq: 3.6 + rng() * 1.6,
      glideW: 0.3 + rng() * 0.4,
    });
  }

  const count = birds.length;
  const iType = new Float32Array(count), iFlap = new Float32Array(count), iGlow = new Float32Array(count);
  birds.forEach((b, i) => (iType[i] = b.type));
  geo.setAttribute('iType', new THREE.InstancedBufferAttribute(iType, 1));
  const flapAttr = new THREE.InstancedBufferAttribute(iFlap, 1);
  const glowAttr = new THREE.InstancedBufferAttribute(iGlow, 1);
  flapAttr.setUsage(THREE.DynamicDrawUsage);
  glowAttr.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('iFlap', flapAttr);
  geo.setAttribute('iGlow', glowAttr);
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;

  // ---- 경로 함수 (모두 t 의 순수 함수 → 결정론적)
  const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), tmpC = new THREE.Vector3();
  function bez(b, u, out) {
    const v = 1 - u;
    return out
      .copy(b.P0).multiplyScalar(v * v * v)
      .addScaledVector(b.C1, 3 * v * v * u)
      .addScaledVector(b.C2, 3 * v * u * u)
      .addScaledVector(b.slot, u * u * u);
  }
  function bridgePos(b, t, out) {
    const tau = (t - b.ts) / b.D;
    if (tau <= 0) {
      // 시작점 이전: 첫 속도로 거슬러 올라간 직선
      tmpC.subVectors(b.C1, b.P0).multiplyScalar(6 / b.D);
      return out.copy(b.P0).addScaledVector(tmpC, t - b.ts);
    }
    if (tau >= 1) return out.copy(b.slot);
    const u = 1 - (1 - tau) * (1 - tau);
    return bez(b, u, out);
  }
  function escortPos(b, t, out) {
    const k = 1 - smoothstep(b.te, b.te + 5.5, t);
    const kk = k * k;
    const R = b.R + 52 * kk;
    const th = b.th0 + b.w * t * (1 - 0.6 * kk);
    return out.set(R * Math.cos(th) * b.ex, b.h + 0.5 * Math.sin(t * b.bw + b.ph) + 13 * kk, R * Math.sin(th));
  }
  const posOf = (b, t, out) => (b.kind === 'bridge' ? bridgePos(b, t, out) : escortPos(b, t, out));

  const p = new THREE.Vector3(), pa = new THREE.Vector3(), pb = new THREE.Vector3();
  const vel = new THREE.Vector3(), acc2 = new THREE.Vector3(), up = new THREE.Vector3(), side = new THREE.Vector3();
  const qFly = new THREE.Quaternion(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
  const WORLD_UP = new THREE.Vector3(0, 1, 0);
  const dt = 1 / 30;

  function flyQuat(b, t, out) {
    posOf(b, t - dt, pa);
    posOf(b, t + dt, pb);
    posOf(b, t, p);
    vel.subVectors(pb, pa);
    if (vel.lengthSq() < 1e-8) return false;
    vel.normalize();
    acc2.copy(pb).add(pa).addScaledVector(p, -2).divideScalar(dt * dt);
    acc2.addScaledVector(vel, -acc2.dot(vel));
    up.copy(WORLD_UP).multiplyScalar(9.8).add(acc2.multiplyScalar(0.6)).normalize();
    up.addScaledVector(vel, -up.dot(vel)).normalize();
    side.crossVectors(vel, up);
    mtx.makeBasis(vel, up, side);
    out.setFromRotationMatrix(mtx);
    return true;
  }

  function update(t, camPos, meetT) {
    for (let i = 0; i < count; i++) {
      const b = birds[i];
      let flap, glow = 0;
      const wingbeat = Math.sin(t * b.freq * 6.2832 + b.phase);
      if (b.kind === 'bridge') {
        bridgePos(b, t, p);
        const tau = (t - b.ts) / b.D;
        const settle = smoothstep(0.72, 1.0, tau);
        if (settle < 1 && flyQuat(b, t, qFly)) q.copy(qFly).slerp(b.slotQ, settle);
        else q.copy(b.slotQ);
        // 다리 위: 등을 따라 흐르는 느린 물결 날갯짓
        const deckFlap = 0.03 + 0.06 * Math.sin(t * 2.1 - b.z * 1.15 + b.row * 0.6);
        const flyFlap = 0.62 * wingbeat + 0.12;
        flap = flyFlap + (deckFlap - flyFlap) * smoothstep(0.82, 1.0, tau);
        // 다리 위에 내려앉을 때의 별빛, 다리가 이어지는 순간, 만남의 물결
        const landed = smoothstep(b.ta - 0.1, b.ta + 0.2, t);
        glow = 0.9 * pulse(t - b.ta, 0.32) + landed * P.birds.deckGlow * (0.75 + 0.25 * Math.sin(t * 1.7 + b.z * 2.0));
        glow += 0.55 * pulse(t - P.timeline.bridgeDone - Math.abs(b.z) * 0.06, 0.4);
        glow += 1.0 * pulse(t - meetT - Math.abs(b.z) * 0.22, 0.35) * smoothstep(0, 0.5, t - meetT + 0.5);
        glow += landed * 0.18 * smoothstep(meetT, meetT + 1.5, t) * (0.7 + 0.3 * Math.sin(t * 2.3 - Math.abs(b.z) * 1.4));
      } else {
        escortPos(b, t, p);
        flyQuat(b, t, q);
        const glide = smoothstep(0.2, 0.8, Math.sin(t * b.glideW + b.phase) * 0.5 + 0.5);
        flap = (0.6 * wingbeat + 0.14) * (1 - glide) + (0.08 + 0.05 * wingbeat) * glide;
        glow = 0.05;
      }
      // 카메라와의 최소 거리 유지
      tmpA.subVectors(p, camPos);
      const d = tmpA.length();
      const minD = 2.2;
      if (d < minD) p.copy(camPos).addScaledVector(tmpA.normalize(), minD);
      sc.setScalar(b.scale);
      mtx.compose(p, q, sc);
      mesh.setMatrixAt(i, mtx);
      iFlap[i] = flap;
      iGlow[i] = glow;
    }
    mesh.instanceMatrix.needsUpdate = true;
    flapAttr.needsUpdate = true;
    glowAttr.needsUpdate = true;
  }

  return { mesh, update, birds, bridgeCount };
}
