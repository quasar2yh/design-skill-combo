// 절차적 용: 척추 곡선(각도 스테이션 적분) → 매 프레임 튜브 몸통/날개막/다리 재구성
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { sampleStations, lerp, deg, clamp } from './util.js';
import { makeSkinMaterial, makeHornMaterial, makeFinMaterial, makeMembraneMaterial, makeEyeMaterial } from './materials.js';

export const BODY_LEN = 13.0;
const N = 101;              // 척추 샘플 수 (ds = 0.01)
const ROOT = 33;            // 가슴(루트) 샘플 인덱스 (s = 0.33)
const RS = 24;              // 둘레 분할
export const STATIONS = [0, 0.08, 0.16, 0.24, 0.33, 0.42, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0];
const R_ST = [0, 0.06, 0.16, 0.26, 0.35, 0.45, 0.54, 0.63, 0.75, 0.88, 1.0];
const R_VAL = [0.36, 0.41, 0.52, 0.66, 0.78, 0.75, 0.6, 0.44, 0.27, 0.13, 0.025];
export const GROUND_Y = 0.1;
export const radiusAt = (s) => Math.max(0.015, sampleStations(R_ST, R_VAL, s));

const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _v4 = new THREE.Vector3();
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion();
const UPW = new THREE.Vector3(0, 1, 0);

// 방향: yaw=0 → -Z(해 방향), pitch>0 → 머리 쪽이 위로
function dirYP(yawDeg, pitchDeg, out) {
  const y = deg(yawDeg), p = deg(pitchDeg);
  return out.set(Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p));
}

// ---------- 포즈 정의 (각도는 도 단위, yaw 는 절대 방위) ----------
export const POSES = {
  // 잠: 몸통·꼬리를 335° 감고(나선), 목은 바깥쪽으로 돌아 머리를 땅에 얹음 (2D 간섭 검사로 설계)
  sleep: {
    root: [0.62, GROUND_Y + 0.7, -1.66],
    yaw: [-200, -166, -132, -98, -60, -40, -11, 34, 86, 144, 207, 275],
    pitch: [-4, -3, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0],
    ground: [1, 1, 0.8, 0.6, 1, 1, 1, 1, 1, 1, 1, 1],
    head: [-2, 0, -8], // pitch, yaw, roll (머리 상대)
    legs: [1, 0, 0],      // 웅크림, 서기, 비행
    wing: [0, 0, 0],      // spread, flap(deg), fold
    tailWave: 0,
  },
  // 경계: 몸은 옆(−X)을 향하고 목을 들어 해(−Z) 쪽으로 고개를 돌림
  alert: {
    root: [0.5, GROUND_Y + 1.45, -1.3],
    yaw: [2, -12, -40, -72, -90, -62, -28, 26, 84, 144, 205, 268],
    pitch: [-14, 26, 60, 62, 24, 8, 0, 0, 0, 0, 0, 0],
    ground: [0, 0, 0, 0, 0, 0.4, 1, 1, 1, 1, 1, 1],
    head: [-10, 0, 0],
    legs: [0, 1, 0],
    wing: [0.06, 0, 0],
    tailWave: 0,
  },
  rise: {
    root: [0.3, GROUND_Y + 2.0, -1.2],
    yaw: [-30, -46, -64, -80, -90, -86, -70, -40, 0, 50, 110, 170],
    pitch: [-8, 22, 48, 56, 36, 20, 6, -2, 0, 0, 0, 0],
    ground: [0, 0, 0, 0, 0, 0, 0.5, 1, 1, 1, 1, 1],
    head: [-16, 0, 0],
    legs: [0, 1, 0],
    wing: [1, 0, 0],
    tailWave: 0,
  },
  flight: {
    root: [0, 0, 0],
    yaw: [6, 6, 6, 6, 6, 6, 8, 12, 16, 20, 24, 28],
    pitch: [30, 40, 48, 54, 56, 52, 46, 36, 26, 16, 8, 0],
    ground: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    head: [-22, 0, 0],
    legs: [0, 0, 1],
    wing: [1, 0, 0],
    tailWave: 1,
  },
};

export function clonePose(p) { return JSON.parse(JSON.stringify(p)); }
export function blendPose(a, b, w, out = clonePose(a)) {
  const L = (x, y) => x + (y - x) * w;
  for (let i = 0; i < 3; i++) out.root[i] = L(a.root[i], b.root[i]);
  for (let i = 0; i < STATIONS.length; i++) {
    out.yaw[i] = L(a.yaw[i], b.yaw[i]); out.pitch[i] = L(a.pitch[i], b.pitch[i]); out.ground[i] = L(a.ground[i], b.ground[i]);
  }
  for (let i = 0; i < 3; i++) { out.head[i] = L(a.head[i], b.head[i]); out.legs[i] = L(a.legs[i], b.legs[i]); out.wing[i] = L(a.wing[i], b.wing[i]); }
  out.tailWave = L(a.tailWave, b.tailWave);
  return out;
}

// ---------- 지오메트리 도우미 ----------
function ellipsoid(rx, ry, rz, cx, cy, cz, taper = 0, ws = 40, hs = 28) {
  const g = new THREE.SphereGeometry(1, ws, hs);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i) * rx, y = p.getY(i) * ry, z = p.getZ(i) * rz;
    if (taper) { const k = 1 - taper * clamp(z / rz, 0, 1); x *= k; y *= lerp(1, k, 0.7); }
    p.setXYZ(i, x + cx, y + cy, z + cz);
  }
  g.computeVertexNormals();
  return g;
}

// 곡선을 따라 가늘어지는 뿔 (꼭짓점색 그라데이션)
function hornGeo(points, r0, r1, colBase, colTip, seg = 28, rad = 12) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const pos = [], nor = [], col = [], idx = [];
  const cb = new THREE.Color(colBase), ct = new THREE.Color(colTip), c = new THREE.Color();
  const T = new THREE.Vector3(), Nn = new THREE.Vector3(), B = new THREE.Vector3(), P = new THREE.Vector3();
  let prevN = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i <= seg; i++) {
    const u = i / seg;
    curve.getPointAt(u, P); curve.getTangentAt(u, T);
    B.crossVectors(T, prevN).normalize(); Nn.crossVectors(B, T).normalize(); prevN.copy(Nn);
    const r = lerp(r0, r1, Math.pow(u, 0.8)) * (1 + 0.06 * Math.sin(u * 60));
    c.copy(cb).lerp(ct, Math.pow(u, 1.3));
    for (let j = 0; j <= rad; j++) {
      const a = (j / rad) * Math.PI * 2;
      const nx = Nn.x * Math.cos(a) + B.x * Math.sin(a), ny = Nn.y * Math.cos(a) + B.y * Math.sin(a), nz = Nn.z * Math.cos(a) + B.z * Math.sin(a);
      pos.push(P.x + nx * r, P.y + ny * r, P.z + nz * r); nor.push(nx, ny, nz); col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) {
    const a = i * (rad + 1) + j, b = a + rad + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}
function mirrorX(points) { return points.map(([x, y, z]) => [-x, y, z]); }

// 동적 튜브 버퍼 (뼈대: 원뿔대 여러 개를 한 지오메트리에)
class BoneBatch {
  constructor(count, rad = 8) {
    this.count = count; this.rad = rad;
    const nv = count * 2 * (rad + 1);
    this.pos = new Float32Array(nv * 3); this.nor = new Float32Array(nv * 3);
    const idx = [];
    for (let k = 0; k < count; k++) {
      const o = k * 2 * (rad + 1);
      for (let j = 0; j < rad; j++) { const a = o + j, b = o + rad + 1 + j; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    }
    this.geo = new THREE.BufferGeometry();
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    this.geo.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3));
    this.geo.setIndex(idx);
    this.k = 0;
  }
  begin() { this.k = 0; }
  seg(a, b, ra, rb) {
    const rad = this.rad, o = this.k * 2 * (rad + 1); this.k++;
    const T = _v1.subVectors(b, a).normalize();
    const ref = Math.abs(T.y) < 0.9 ? UPW : _v4.set(1, 0, 0);
    const X = _v2.crossVectors(T, ref).normalize(), Y = _v3.crossVectors(X, T);
    for (let e = 0; e < 2; e++) {
      const c = e ? b : a, r = e ? rb : ra;
      for (let j = 0; j <= rad; j++) {
        const ang = (j / rad) * Math.PI * 2, cs = Math.cos(ang), sn = Math.sin(ang);
        const nx = X.x * cs + Y.x * sn, ny = X.y * cs + Y.y * sn, nz = X.z * cs + Y.z * sn;
        const i3 = (o + e * (rad + 1) + j) * 3;
        this.pos[i3] = c.x + nx * r; this.pos[i3 + 1] = c.y + ny * r; this.pos[i3 + 2] = c.z + nz * r;
        this.nor[i3] = nx; this.nor[i3 + 1] = ny; this.nor[i3 + 2] = nz;
      }
    }
  }
  end() { this.geo.attributes.position.needsUpdate = true; this.geo.attributes.normal.needsUpdate = true; }
}

// ---------- 날개 관절 (어깨 국소: x=바깥, y=위, z=앞) ----------
const WING_FOLD = { elbow: [0.62, 0.3, -0.95], wrist: [0.7, 0.55, 0.3], f: [[1.0, 0.38, -1.7], [0.98, 0.3, -1.85], [0.94, 0.22, -1.9], [0.86, 0.15, -1.75]] };
const WING_RAISE = { elbow: [1.1, 1.9, -0.5], wrist: [1.8, 3.4, 0.35], f: [[3.0, 6.2, -0.4], [3.2, 5.2, -1.9], [2.7, 3.9, -2.8], [2.0, 2.6, -3.2]] };
const WING_SPREAD = { elbow: [2.1, 0.95, -0.45], wrist: [3.8, 1.55, 0.5], f: [[7.7, 2.9, 0.15], [7.4, 1.25, -1.9], [6.1, 0.15, -3.1], [4.1, -0.35, -3.7]] };
function wingJoint(key, i, s, out) {
  // s: 0 접힘 → 0.5 들어올림 → 1 펼침 (1 초과 = 오버슈트 외삽)
  const A = key === 'f' ? WING_FOLD.f[i] : WING_FOLD[key];
  const B = key === 'f' ? WING_RAISE.f[i] : WING_RAISE[key];
  const C = key === 'f' ? WING_SPREAD.f[i] : WING_SPREAD[key];
  if (s <= 0.5) { const w = s / 0.5; return out.set(lerp(A[0], B[0], w), lerp(A[1], B[1], w), lerp(A[2], B[2], w)); }
  const w = (s - 0.5) / 0.5;
  return out.set(lerp(B[0], C[0], w), lerp(B[1], C[1], w), lerp(B[2], C[2], w));
}

export class Dragon {
  constructor() {
    this.group = new THREE.Group();
    this.mats = {
      skin: makeSkinMaterial('body'),
      head: makeSkinMaterial('head'),
      horn: makeHornMaterial(),
      fin: makeFinMaterial(),
      membrane: makeMembraneMaterial(),
      eye: makeEyeMaterial(),
      bone: makeSkinMaterial('head'),
    };
    this.p = Array.from({ length: N }, () => new THREE.Vector3());
    this.T = Array.from({ length: N }, () => new THREE.Vector3());
    this.S = Array.from({ length: N }, () => new THREE.Vector3());
    this.U = Array.from({ length: N }, () => new THREE.Vector3());
    this.r = new Float32Array(N);
    this._buildBody();
    this._buildHead();
    this._buildFins();
    this._buildLegs();
    this._buildWings();
    this.group.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } });
    this.headMatrix = new THREE.Matrix4();
    this.eyeWorld = [new THREE.Vector3(), new THREE.Vector3()];
  }

  // ---------- 몸통 튜브 ----------
  _buildBody() {
    const nv = N * (RS + 1);
    this.bodyPos = new Float32Array(nv * 3); this.bodyNor = new Float32Array(nv * 3);
    this.bodyUv = new Float32Array(nv * 2);
    const around = new Float32Array(nv);
    for (let i = 0; i < N; i++) for (let j = 0; j <= RS; j++) around[i * (RS + 1) + j] = j / RS;
    const idx = [];
    for (let i = 0; i < N - 1; i++) for (let j = 0; j < RS; j++) {
      const a = i * (RS + 1) + j, b = a + RS + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.bodyPos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.bodyNor, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(this.bodyUv, 2));
    g.setAttribute('aAround', new THREE.BufferAttribute(around, 1));
    g.setIndex(idx);
    this.bodyGeo = g;
    this.body = new THREE.Mesh(g, this.mats.skin);
    this.group.add(this.body);
  }

  // ---------- 머리 (로컬: +Z 주둥이, +Y 위, +X 왼쪽) ----------
  _buildHead() {
    const head = new THREE.Group();
    const parts = [
      ellipsoid(0.31, 0.27, 0.44, 0, 0.06, -0.08),            // 두개골
      ellipsoid(0.2, 0.15, 0.7, 0, 0.0, 0.56, 0.55),          // 위 주둥이 (길고 가늘게)
      ellipsoid(0.18, 0.085, 0.64, 0, -0.15, 0.46, 0.55),     // 아래턱
      ellipsoid(0.12, 0.07, 0.3, 0.19, 0.2, 0.2),             // 눈썹뼈 L
      ellipsoid(0.12, 0.07, 0.3, -0.19, 0.2, 0.2),            // 눈썹뼈 R
      ellipsoid(0.11, 0.15, 0.28, 0.22, -0.07, 0.0),          // 볼 L
      ellipsoid(0.11, 0.15, 0.28, -0.22, -0.07, 0.0),         // 볼 R
      ellipsoid(0.05, 0.04, 0.07, 0.075, 0.08, 1.12),         // 콧구멍 L
      ellipsoid(0.05, 0.04, 0.07, -0.075, 0.08, 1.12),        // 콧구멍 R
      ellipsoid(0.11, 0.05, 0.4, 0, 0.14, 0.6, 0.4),          // 콧등 능선
      ellipsoid(0.08, 0.1, 0.16, 0, 0.16, -0.42),             // 뒤통수 볏
    ];
    // 눈썹 회전
    parts[3].rotateZ(-0.35); parts[3].translate(0.03, 0.06, 0);
    parts[4].rotateZ(0.35); parts[4].translate(-0.03, 0.06, 0);
    const skin = new THREE.Mesh(mergeGeometries(parts), this.mats.head);
    head.add(skin);

    const hb = 0x3b3127, ht = 0xe0d4b8;
    const horns = [
      hornGeo([[0.17, 0.24, -0.3], [0.27, 0.44, -0.72], [0.34, 0.52, -1.18], [0.31, 0.46, -1.62], [0.25, 0.34, -1.9]], 0.085, 0.006, hb, ht),
      hornGeo(mirrorX([[0.17, 0.24, -0.3], [0.27, 0.44, -0.72], [0.34, 0.52, -1.18], [0.31, 0.46, -1.62], [0.25, 0.34, -1.9]]), 0.085, 0.006, hb, ht),
      hornGeo([[0.27, 0.02, -0.28], [0.42, 0.0, -0.6], [0.52, -0.08, -0.9]], 0.05, 0.005, hb, ht, 16, 10),
      hornGeo(mirrorX([[0.27, 0.02, -0.28], [0.42, 0.0, -0.6], [0.52, -0.08, -0.9]]), 0.05, 0.005, hb, ht, 16, 10),
      hornGeo([[0.0, 0.3, -0.25], [0.0, 0.45, -0.5], [0.0, 0.48, -0.75]], 0.045, 0.004, hb, ht, 12, 8),
      hornGeo([[0.12, -0.2, 0.15], [0.26, -0.3, -0.05], [0.34, -0.38, -0.22]], 0.035, 0.004, hb, ht, 12, 8),
      hornGeo(mirrorX([[0.12, -0.2, 0.15], [0.26, -0.3, -0.05], [0.34, -0.38, -0.22]]), 0.035, 0.004, hb, ht, 12, 8),
      hornGeo([[0.09, -0.1, 0.86], [0.095, -0.2, 0.87], [0.1, -0.27, 0.86]], 0.022, 0.002, 0xcfc2a2, 0xf2ead8, 8, 6), // 송곳니
      hornGeo(mirrorX([[0.09, -0.1, 0.86], [0.095, -0.2, 0.87], [0.1, -0.27, 0.86]]), 0.022, 0.002, 0xcfc2a2, 0xf2ead8, 8, 6),
    ];
    // 눈썹 위 작은 가시
    for (let k = 0; k < 3; k++) for (const sx of [1, -1]) {
      const z = 0.32 - k * 0.14;
      horns.push(hornGeo([[sx * 0.22, 0.27, z], [sx * 0.27, 0.36, z - 0.06], [sx * 0.29, 0.41, z - 0.13]], 0.022, 0.003, hb, ht, 8, 6));
    }
    head.add(new THREE.Mesh(mergeGeometries(horns), this.mats.horn));

    // 눈 + 눈꺼풀
    this.eyes = [];
    const lidMat = makeSkinMaterial('head', 140);
    const eyeR = 0.082;
    for (const sx of [1, -1]) {
      const eg = new THREE.Group();
      eg.position.set(sx * 0.236, 0.115, 0.27);
      const gaze = new THREE.Vector3(sx * 1, 0.06, 0.62).normalize();
      const X = new THREE.Vector3().crossVectors(UPW, gaze).normalize();
      const Y = new THREE.Vector3().crossVectors(gaze, X);
      eg.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, gaze));
      const ball = new THREE.Mesh(new THREE.SphereGeometry(eyeR, 48, 32), this.mats.eye);
      eg.add(ball);
      const up = new THREE.Group(), lo = new THREE.Group();
      const upLid = new THREE.Mesh(new THREE.SphereGeometry(eyeR * 1.07, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), lidMat);
      const loLid = new THREE.Mesh(new THREE.SphereGeometry(eyeR * 1.055, 40, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), lidMat);
      const rimG = new THREE.TorusGeometry(eyeR * 1.065, 0.0075, 8, 48); rimG.rotateX(Math.PI / 2);
      const upRim = new THREE.Mesh(rimG, lidMat), loRim = new THREE.Mesh(rimG.clone().scale(0.99, 1, 0.99), lidMat);
      up.add(upLid, upRim); lo.add(loLid, loRim);
      eg.add(up, lo);
      head.add(eg);
      this.eyes.push({ group: eg, up, lo, side: sx });
    }
    head.scale.setScalar(1.22);
    this.head = head;
    this.group.add(head);
  }

  _buildFins() {
    const g = new THREE.ConeGeometry(0.5, 1, 4, 1); g.translate(0, 0.5, 0); g.scale(0.22, 1, 1.0);
    this.finCount = 42;
    this.fins = new THREE.InstancedMesh(g, this.mats.fin, this.finCount);
    this.group.add(this.fins);
  }

  _buildLegs() {
    this.legs = [];
    const mk = (r, len) => { const g = new THREE.CapsuleGeometry(r, len, 6, 12); return g; };
    const claw = new THREE.ConeGeometry(0.028, 0.16, 8); claw.translate(0, 0.08, 0);
    const defs = [
      { s: 0.31, side: 1, a: 0.7, b: 0.62, ra: 0.19, rb: 0.13, front: true },
      { s: 0.31, side: -1, a: 0.7, b: 0.62, ra: 0.19, rb: 0.13, front: true },
      { s: 0.555, side: 1, a: 0.85, b: 0.7, ra: 0.25, rb: 0.15, front: false },
      { s: 0.555, side: -1, a: 0.85, b: 0.7, ra: 0.25, rb: 0.15, front: false },
    ];
    for (const d of defs) {
      const up = new THREE.Mesh(mk(d.ra, d.a), this.mats.head);
      const lo = new THREE.Mesh(mk(d.rb, d.b), this.mats.head);
      const ft = new THREE.Mesh(mk(d.rb * 0.8, 0.24), this.mats.head);
      const claws = [0, 1, 2].map(() => new THREE.Mesh(claw, this.mats.horn.clone()));
      claws.forEach((c) => { c.material = this.mats.fin; });
      this.group.add(up, lo, ft, ...claws);
      this.legs.push({ ...d, up, lo, ft, claws });
    }
  }

  _buildWings() {
    // 날개막: 날개당 4구역(손가락 사이 3 + 몸통 1), 각 (NU+1)x(NV+1)
    this.NU = 12; this.NV = 8; this.SEC = 4;
    const per = (this.NU + 1) * (this.NV + 1);
    const total = per * this.SEC * 2;
    this.memPos = new Float32Array(total * 3);
    const uv = new Float32Array(total * 2);
    const idx = [];
    for (let w = 0; w < 2; w++) for (let s = 0; s < this.SEC; s++) {
      const o = (w * this.SEC + s) * per;
      for (let i = 0; i <= this.NU; i++) for (let j = 0; j <= this.NV; j++) {
        const k = o + i * (this.NV + 1) + j;
        uv[k * 2] = i / this.NU; uv[k * 2 + 1] = s + j / this.NV;
        if (i < this.NU && j < this.NV) {
          const a = k, b = k + this.NV + 1;
          if (w === 0) idx.push(a, b, a + 1, b, b + 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b + 1);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.memPos, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    this.memGeo = g;
    this.membrane = new THREE.Mesh(g, this.mats.membrane);
    this.group.add(this.membrane);
    this.bones = new BoneBatch(12, 8);
    this.boneMesh = new THREE.Mesh(this.bones.geo, this.mats.skin.clone());
    this.boneMesh.material = this.mats.fin;
    this.group.add(this.boneMesh);
    const thumbG = new THREE.ConeGeometry(0.04, 0.3, 8); thumbG.translate(0, 0.15, 0);
    this.thumbs = [new THREE.Mesh(thumbG, this.mats.fin), new THREE.Mesh(thumbG, this.mats.fin)];
    this.group.add(...this.thumbs);
  }

  // ======================= 매 프레임 갱신 =======================
  update(pose, tau, breath) {
    const { p, T, S, U, r } = this;
    // 1) 각도 → 척추 적분
    const tw = pose.tailWave;
    const yawAt = (s) => sampleStations(STATIONS, pose.yaw, s) + tw * 9 * Math.sin(tau * 3.2 - s * 9) * Math.max(0, s - 0.45);
    const pitchAt = (s) => sampleStations(STATIONS, pose.pitch, s) + tw * 6 * Math.sin(tau * 2.6 - s * 7) * Math.max(0, s - 0.4);
    const ds = 1 / (N - 1), segL = BODY_LEN * ds;
    for (let i = 0; i < N; i++) {
      const s = i * ds;
      dirYP(yawAt(s), pitchAt(s), T[i]);
      const chest = Math.exp(-Math.pow((s - 0.38) / 0.1, 2));
      r[i] = radiusAt(s) * (1 + breath * 0.05 * chest);
    }
    p[ROOT].set(pose.root[0], pose.root[1] + breath * 0.03, pose.root[2]);
    for (let i = ROOT - 1; i >= 0; i--) p[i].copy(p[i + 1]).addScaledVector(_v1.addVectors(T[i], T[i + 1]), 0.5 * segL);
    for (let i = ROOT + 1; i < N; i++) p[i].copy(p[i - 1]).addScaledVector(_v1.addVectors(T[i], T[i - 1]), -0.5 * segL);
    // 2) 지면 붙이기 (정상부 평탄지)
    for (let i = 0; i < N; i++) {
      const s = i * ds;
      const g = sampleStations(STATIONS, pose.ground, s);
      const onRock = Math.hypot(p[i].x, p[i].z) < 4.2 ? 1 : 0;
      const gy = GROUND_Y + r[i] * 0.9;
      if (g > 0) p[i].y = lerp(p[i].y, gy, clamp(g, 0, 1));
      if (onRock) p[i].y = Math.max(p[i].y, GROUND_Y + r[i] * 0.82);
    }
    // 3) 프레임 (T: 머리 방향 접선)
    for (let i = 0; i < N; i++) {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(N - 1, i + 1)];
      T[i].subVectors(a, b).normalize();
      const sx = _v1.crossVectors(T[i], UPW);
      if (sx.lengthSq() < 1e-4) S[i].copy(i ? S[i - 1] : _v2.set(1, 0, 0)); else S[i].copy(sx.normalize());
      U[i].crossVectors(S[i], T[i]).normalize();
    }
    this._writeBody();
    this._placeHead(pose, tau);
    this._placeFins();
    this._placeLegs(pose);
    this._placeWings(pose, tau);
  }

  _writeBody() {
    const { p, T, S, U, r } = this;
    let along = 0;
    for (let i = 0; i < N; i++) {
      if (i > 0) along += p[i].distanceTo(p[i - 1]) / (Math.PI * 2 * Math.max(r[i], 0.06) / 26 * 0.85);
      const dr = (r[Math.max(0, i - 1)] - r[Math.min(N - 1, i + 1)]) / (2 * BODY_LEN / (N - 1));
      for (let j = 0; j <= RS; j++) {
        const a = j / RS, phi = Math.PI + a * Math.PI * 2; // a=0 → 배 중앙
        const c = Math.cos(phi), sn = Math.sin(phi);
        const dorsal = Math.exp(-Math.pow(Math.atan2(Math.sin(phi), Math.cos(phi)) / 0.35, 2));
        const ry = r[i] * (0.93 + 0.1 * dorsal), rx = r[i] * 1.07;
        const k = (i * (RS + 1) + j);
        const ox = U[i].x * c * ry + S[i].x * sn * rx, oy = U[i].y * c * ry + S[i].y * sn * rx, oz = U[i].z * c * ry + S[i].z * sn * rx;
        this.bodyPos[k * 3] = p[i].x + ox; this.bodyPos[k * 3 + 1] = p[i].y + oy; this.bodyPos[k * 3 + 2] = p[i].z + oz;
        let nx = U[i].x * c / ry + S[i].x * sn / rx, ny = U[i].y * c / ry + S[i].y * sn / rx, nz = U[i].z * c / ry + S[i].z * sn / rx;
        const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
        nx -= T[i].x * dr; ny -= T[i].y * dr; nz -= T[i].z * dr;
        const nl2 = Math.hypot(nx, ny, nz);
        this.bodyNor[k * 3] = nx / nl2; this.bodyNor[k * 3 + 1] = ny / nl2; this.bodyNor[k * 3 + 2] = nz / nl2;
        this.bodyUv[k * 2] = along; this.bodyUv[k * 2 + 1] = a * 26;
      }
    }
    this.bodyGeo.attributes.position.needsUpdate = true;
    this.bodyGeo.attributes.normal.needsUpdate = true;
    this.bodyGeo.attributes.uv.needsUpdate = true;
  }

  _placeHead(pose, tau) {
    const T0 = this.T[0], S0 = this.S[0];
    const [hp, hy, hr] = pose.head;
    const F = _v1.copy(T0).applyAxisAngle(S0, deg(hp)).applyAxisAngle(UPW, deg(hy)).normalize();
    const X = _v2.crossVectors(UPW, F).normalize();         // 로컬 +X = 왼쪽
    const Y = _v3.crossVectors(F, X).normalize();
    _m.makeBasis(X, Y, F);
    _q.setFromRotationMatrix(_m);
    if (hr) _q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), deg(hr)));
    this.head.quaternion.copy(_q);
    this.head.position.copy(this.p[0]).addScaledVector(F, 0.16).addScaledVector(Y, 0.03);
    this.head.updateMatrixWorld(true);
    this.headMatrix.copy(this.head.matrixWorld);
    for (let k = 0; k < 2; k++) this.eyes[k].group.getWorldPosition(this.eyeWorld[k]);
  }

  setEye(open, pupil) {
    // open: 0 감음 → 1 뜸
    for (const e of this.eyes) {
      e.up.rotation.x = deg(lerp(21, -62, open));
      e.lo.rotation.x = deg(lerp(17, 34, open));
    }
  }

  _placeFins() {
    const { p, T, S, U, r } = this;
    const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), P = new THREE.Vector3();
    for (let k = 0; k < this.finCount; k++) {
      const s = 0.03 + (k / (this.finCount - 1)) * 0.86;
      const i = Math.round(s * (N - 1));
      const h = 0.06 + 0.26 * Math.exp(-Math.pow((s - 0.3) / 0.2, 2)) + 0.08 * Math.exp(-Math.pow((s - 0.7) / 0.15, 2));
      Y.copy(U[i]).addScaledVector(T[i], -0.75).normalize();
      X.copy(S[i]); Z.crossVectors(X, Y).normalize();
      P.copy(p[i]).addScaledVector(U[i], r[i] * 0.88);
      _m.makeBasis(X, Y, Z).scale(_v1.set(h * 0.9, h, h * 0.9)).setPosition(P);
      this.fins.setMatrixAt(k, _m);
    }
    this.fins.instanceMatrix.needsUpdate = true;
  }

  _placeLegs(pose) {
    const { p, T, S, U, r } = this;
    const [wc, wsd, wf] = pose.legs;
    const H = new THREE.Vector3(), F = new THREE.Vector3(), K = new THREE.Vector3(), fwd = new THREE.Vector3(), side = new THREE.Vector3();
    const Fc = new THREE.Vector3(), Fs = new THREE.Vector3(), Ff = new THREE.Vector3(), toe = new THREE.Vector3(), bend = new THREE.Vector3();
    for (const L of this.legs) {
      const i = Math.round(L.s * (N - 1));
      H.copy(p[i]).addScaledVector(S[i], L.side * r[i] * 0.62).addScaledVector(U[i], -r[i] * 0.3);
      fwd.set(T[i].x, 0, T[i].z).normalize();
      side.copy(S[i]).setY(0).normalize().multiplyScalar(L.side);
      // 웅크림: 몸 옆 지면에 접어 둠
      Fc.copy(H).addScaledVector(side, 0.32).addScaledVector(fwd, L.front ? 0.55 : 0.35); Fc.y = GROUND_Y + 0.08;
      // 서기: 어깨 아래 지면
      Fs.copy(H).addScaledVector(side, 0.22).addScaledVector(fwd, L.front ? 0.35 : 0.1); Fs.y = GROUND_Y + 0.08;
      // 비행: 뒤로 끌림
      Ff.copy(H).addScaledVector(S[i], L.side * 0.2).addScaledVector(T[i], L.front ? -0.7 : -1.0).addScaledVector(U[i], -0.45);
      F.set(0, 0, 0).addScaledVector(Fc, wc).addScaledVector(Fs, wsd).addScaledVector(Ff, wf);
      // 2본 IK
      const a = L.a, b = L.b;
      let d = H.distanceTo(F);
      const dir = _v1.subVectors(F, H).normalize();
      if (d > a + b - 0.02) { d = a + b - 0.02; F.copy(H).addScaledVector(dir, d); }
      d = Math.max(d, Math.abs(a - b) + 0.05);
      const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
      bend.copy(L.front ? fwd : fwd).multiplyScalar(L.front ? -1 : 1).addScaledVector(side, 0.35).addScaledVector(U[i], wf * 0.6);
      bend.addScaledVector(dir, -bend.dot(dir)).normalize();
      K.copy(H).addScaledVector(dir, x).addScaledVector(bend, h);
      toe.copy(F).addScaledVector(wf > 0.5 ? _v2.copy(T[i]).negate() : fwd, 0.26);
      if (wf <= 0.5) toe.y = Math.max(toe.y, GROUND_Y + 0.05);
      this._capsule(L.up, H, K, a); this._capsule(L.lo, K, F, b); this._capsule(L.ft, F, toe, 0.24);
      const td = _v2.subVectors(toe, F).normalize();
      for (let c = 0; c < 3; c++) {
        const off = (c - 1) * 0.07;
        const cp = _v3.copy(toe).addScaledVector(_v4.crossVectors(td, UPW).normalize(), off);
        L.claws[c].position.copy(cp);
        const cd = _v4.copy(td).addScaledVector(UPW, -0.6).normalize();
        L.claws[c].quaternion.setFromUnitVectors(UPW, cd);
      }
    }
  }
  _capsule(mesh, a, b, nominal) {
    const d = a.distanceTo(b);
    mesh.position.addVectors(a, b).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(UPW, _v4.subVectors(b, a).normalize());
    mesh.scale.set(1, Math.max(0.2, d / (nominal + 0.2)) , 1);
  }

  _placeWings(pose, tau) {
    const { p, T, S, U, r } = this;
    const [spread, flapDeg, fold] = pose.wing;
    const iS = Math.round(0.3 * (N - 1)), iH = Math.round(0.58 * (N - 1));
    const per = (this.NU + 1) * (this.NV + 1);
    this.bones.begin();
    const J = { sh: new THREE.Vector3(), el: new THREE.Vector3(), wr: new THREE.Vector3(), f: [0, 1, 2, 3].map(() => new THREE.Vector3()), hip: new THREE.Vector3() };
    const loc = new THREE.Vector3();
    const flap = deg(flapDeg);
    for (let w = 0; w < 2; w++) {
      const side = w === 0 ? 1 : -1;
      const Sx = _v1.copy(S[iS]).multiplyScalar(side), Uy = U[iS], Fz = T[iS];
      const sh = J.sh.copy(p[iS]).addScaledVector(Uy, r[iS] * 0.62).addScaledVector(Sx, r[iS] * 0.42);
      const toWorld = (v, out) => {
        // 어깨 축(앞 방향) 기준 날갯짓 회전
        const cx = v.x * Math.cos(flap) - v.y * Math.sin(flap), cy = v.x * Math.sin(flap) + v.y * Math.cos(flap);
        return out.copy(sh).addScaledVector(Sx, cx).addScaledVector(Uy, cy).addScaledVector(Fz, v.z);
      };
      const sEff = Math.max(0, spread - fold);
      wingJoint('elbow', 0, sEff, loc); loc.sub(_v2.set(0.35, 0.3, 0)).add(_v2.set(0, 0, 0)); toWorld(loc, J.el);
      wingJoint('wrist', 0, sEff, loc); loc.sub(_v2.set(0.35, 0.3, 0)); toWorld(loc, J.wr);
      for (let f = 0; f < 4; f++) { wingJoint('f', f, sEff, loc); loc.sub(_v2.set(0.35, 0.3, 0)); toWorld(loc, J.f[f]); }
      J.hip.copy(p[iH]).addScaledVector(S[iH], side * r[iH] * 0.75).addScaledVector(U[iH], r[iH] * 0.35);
      // 뼈
      this.bones.seg(sh, J.el, 0.1, 0.08);
      this.bones.seg(J.el, J.wr, 0.08, 0.06);
      for (let f = 0; f < 4; f++) this.bones.seg(J.wr, J.f[f], 0.05, 0.012);
      // 엄지 발톱
      const th = this.thumbs[w];
      th.position.copy(J.wr);
      th.quaternion.setFromUnitVectors(UPW, _v3.copy(Fz).addScaledVector(Uy, 0.5).normalize());
      // 막
      const billow = 0.18 * Math.sin(flap) * -1 + 0.08;
      const secs = [[J.wr, J.f[0], J.wr, J.f[1]], [J.wr, J.f[1], J.wr, J.f[2]], [J.wr, J.f[2], J.wr, J.f[3]], [J.wr, J.f[3], sh, J.hip]];
      for (let s = 0; s < this.SEC; s++) {
        const [A0, A1, B0, B1] = secs[s];
        const o = (w * this.SEC + s) * per;
        const nrm = _v4.crossVectors(_v2.subVectors(A1, A0), _v3.subVectors(B1, B0)).normalize().multiplyScalar(side);
        const sag = s === 3 ? 0.22 : 0.16;
        for (let i = 0; i <= this.NU; i++) for (let j = 0; j <= this.NV; j++) {
          const u = i / this.NU, v = j / this.NV;
          const su = u * (1 - sag * Math.sin(Math.PI * v) * u);
          const ax = A0.x + (A1.x - A0.x) * su, ay = A0.y + (A1.y - A0.y) * su, az = A0.z + (A1.z - A0.z) * su;
          const bx = B0.x + (B1.x - B0.x) * su, by = B0.y + (B1.y - B0.y) * su, bz = B0.z + (B1.z - B0.z) * su;
          const bl = billow * Math.sin(Math.PI * v) * Math.sin(Math.PI * Math.min(1, u * 1.1)) * (s === 3 ? 1.5 : 1);
          const k = (o + i * (this.NV + 1) + j) * 3;
          this.memPos[k] = ax + (bx - ax) * v + nrm.x * bl;
          this.memPos[k + 1] = ay + (by - ay) * v + nrm.y * bl;
          this.memPos[k + 2] = az + (bz - az) * v + nrm.z * bl;
        }
      }
    }
    this.bones.end();
    this.memGeo.attributes.position.needsUpdate = true;
    this.memGeo.computeVertexNormals();
  }

  // 머리 로컬 좌표 → 월드
  headPoint(x, y, z, out = new THREE.Vector3()) { return out.set(x, y, z).applyMatrix4(this.headMatrix); }
  chestPoint(out = new THREE.Vector3()) { return out.copy(this.p[ROOT]); }
  spinePoint(s, out = new THREE.Vector3()) { return out.copy(this.p[Math.round(clamp(s, 0, 1) * (N - 1))]); }
}
