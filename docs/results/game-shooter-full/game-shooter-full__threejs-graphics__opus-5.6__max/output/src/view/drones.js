// 해킹당한 드론. 종류마다 위에서 본 윤곽이 다릅니다.
//   돌진·작은 돌진: 앞이 뭉툭한 쐐기 / 저격: 세 갈래 날개와 긴 총열 / 분열: 자홍색 틈으로 붙은 두 쪽짜리 껍질
// 종류별로 InstancedMesh 하나(드로우콜 하나)이고, 작은 돌진 드론은 돌진 드론 메시를 줄여 함께 그립니다.

import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { TYPE } from '../sim/enemies.js';
import { TAU, damp, saturate, smoothstep } from '../util.js';
import { Kit, paint, roundRect } from './kit.js';
import { hullMaterial } from './materials.js';

const HOVER = CONFIG.weapon.muzzleHeight - 0.08; // 드론 중심 높이 = 탄이 지나가는 높이
const MINI_SCALE = 0.68;

const PLATE = paint('#8b949d', 0.46, 0.35);
const PLATE_2 = paint('#666e77', 0.5, 0.35);
const DARK = paint('#202327', 0.6, 0.4);
const BLACK = paint('#0e0f11', 0.5, 0.4);
const STEEL = paint('#8a9097', 0.34, 0.9);
const RED_PAINT = paint('#8e1d14', 0.5, 0.1);
const RED_DIM = paint('#5d1812', 0.55, 0.1);
const EYE = paint('#ff2412', 0.4, 0, 3.6);
const EYE_SOFT = paint('#ff2412', 0.4, 0, 1.7);
const VIOLET = paint('#66566f', 0.48, 0.3);
const VIOLET_2 = paint('#83728d', 0.48, 0.3);
const SEAM = paint('#ff2bd0', 0.4, 0, 2.7);

const alongZ = { r: [Math.PI / 2, 0, 0] };

/** 돌진 드론: 앞머리의 두꺼운 충각과 뒤로 뻗은 추진기 */
function buildCharger() {
  const k = new Kit();
  k.shade = (x, y) => 0.55 + 0.45 * saturate((y + 0.16) / 0.3);
  // 몸통
  k.use(PLATE).prism([[-0.13, 0.5], [0.13, 0.5], [0.33, 0.14], [0.3, -0.34], [0.17, -0.5], [-0.17, -0.5], [-0.3, -0.34], [-0.33, 0.14]], -0.1, 0.17, { c: 0.04, taper: 0.05 });
  k.use(DARK).prism([[-0.16, 0.36], [0.16, 0.36], [0.24, 0.1], [0.2, -0.36], [-0.2, -0.36], [-0.24, 0.1]], -0.2, -0.08, { c: 0.03, taper: -0.03 });
  // 등판
  k.use(PLATE_2).at({ p: [0, 0.17, -0.12] }, () => k.prism(roundRect(0.3, 0.46, 0.06, 3), 0, 0.07, { c: 0.025, taper: 0.03, smooth: true }));
  k.use(DARK);
  for (let i = 0; i < 3; i++) k.at({ p: [0, 0.243, -0.24 + i * 0.09] }, () => k.box(0.17, 0.014, 0.035, 0.004));
  // 충각: 진행 방향을 가리키는 붉은 갈매기 모양
  k.use(RED_PAINT).prism([[0, 0.76], [0.15, 0.68], [0.52, 0.28], [0.54, 0.08], [0.43, 0.08], [0.12, 0.45], [0, 0.5], [-0.12, 0.45], [-0.43, 0.08], [-0.54, 0.08], [-0.52, 0.28], [-0.15, 0.68]], -0.12, 0.12, { c: 0.045 });
  k.use(STEEL).prism([[0, 0.785], [0.1, 0.73], [0.1, 0.66], [0, 0.71], [-0.1, 0.66], [-0.1, 0.73]], -0.07, 0.07, { c: 0.015 });
  for (const s of [-1, 1]) k.use(STEEL).at({ p: [s * 0.335, 0.115, 0.3], r: [0, s * 0.83, 0] }, () => k.box(0.05, 0.03, 0.12, 0.01));
  // 눈: 위에서도 보이는 붉은 틈
  k.use(BLACK).at({ p: [0, 0.155, 0.33], r: [0.35, 0, 0] }, () => k.box(0.3, 0.07, 0.13, 0.02));
  k.use(EYE).at({ p: [0, 0.182, 0.345], r: [0.35, 0, 0] }, () => k.box(0.23, 0.03, 0.055, 0.01));
  // 추진기
  for (const s of [-1, 1]) {
    k.use(PLATE_2).at({ p: [s * 0.33, 0.02, -0.2] }, () => k.box(0.14, 0.08, 0.16, 0.02));
    k.at({ p: [s * 0.43, 0.02, -0.24], ...alongZ }, () => {
      k.use(DARK).cyl(0.115, -0.26, 0.2, 14, 0.03, 0.095);
      k.use(PLATE).cyl(0.122, -0.06, 0.06, 14, 0.012);
      k.use(EYE).cyl(0.075, -0.272, -0.255, 12, 0.003);
    });
    // 꼬리 날개
    k.use(RED_DIM).at({ p: [s * 0.2, 0.2, -0.4], r: [-0.35, 0, s * -0.35] }, () => k.box(0.035, 0.2, 0.2, 0.012));
  }
  // 바닥 부양 장치
  k.use(EYE_SOFT).at({ p: [0, -0.205, 0] }, () => k.cyl(0.11, -0.012, 0.012, 14, 0.004));
  return k.build();
}

/** 저격 드론: 세 갈래 안정 날개 + 1m 총열 */
function buildSniper() {
  const k = new Kit();
  k.shade = (x, y) => 0.55 + 0.45 * saturate((y + 0.16) / 0.3);
  k.use(PLATE_2).cyl(0.27, -0.12, 0.1, 6, 0.04, 0.24);
  k.use(PLATE).cyl(0.2, 0.08, 0.2, 6, 0.04, 0.15);
  k.use(DARK).cyl(0.19, -0.2, -0.1, 12, 0.03);
  k.use(EYE_SOFT).at({ p: [0, -0.205, 0] }, () => k.cyl(0.09, -0.01, 0.01, 14, 0.004));
  // 날개: 뒤쪽 하나와 좌우 두 개
  for (const a of [Math.PI, Math.PI / 3, -Math.PI / 3]) {
    k.at({ r: [0, a, 0] }, () => {
      const tilt = a === Math.PI ? 0 : 1;
      if (tilt) k.at({ r: [0, a > 0 ? 0.42 : -0.42, 0] }, () => arm(k));
      else arm(k);
    });
  }
  // 총열과 렌즈
  k.use(DARK).at({ p: [0, 0.03, 0.27] }, () => k.box(0.15, 0.16, 0.34, 0.03));
  k.use(PLATE).at({ p: [0, 0.12, 0.27] }, () => k.box(0.1, 0.05, 0.3, 0.015));
  k.at({ p: [0, 0.03, 0], ...alongZ }, () => {
    k.use(STEEL).cyl(0.038, 0.4, 0.98, 12, 0.006);
    for (const z of [0.52, 0.66, 0.8]) k.use(DARK).cyl(0.06, z, z + 0.05, 12, 0.012);
    k.use(BLACK).ring(0.045, 0.092, 0.92, 1.06, 16, 0.014);
    k.use(EYE).cyl(0.052, 0.97, 1.045, 14, 0.012);
  });
  for (const s of [-1, 1]) k.use(DARK).at({ p: [s * 0.055, 0.03, 0.7] }, () => k.box(0.016, 0.02, 0.44, 0.004));
  // 정수리의 큰 눈
  k.use(BLACK).at({ p: [0, 0.2, 0.05] }, () => k.cyl(0.115, -0.02, 0.05, 18, 0.015));
  k.use(EYE).at({ p: [0, 0.235, 0.05] }, () => k.sphere(0.075, 16, 7, { from: Math.PI / 2, to: Math.PI, squash: 0.7 }));
  return k.build();
}

function arm(k) {
  k.use(PLATE).prism([[-0.075, 0.18], [0.075, 0.18], [0.045, 0.58], [-0.045, 0.58]], -0.03, 0.05, { c: 0.018, taper: 0.008 });
  k.use(RED_PAINT).prism([[-0.062, 0.36], [0.062, 0.36], [0.055, 0.45], [-0.055, 0.45]], -0.034, 0.056, { c: 0.008 });
  k.at({ p: [0, 0, 0.62] }, () => {
    k.use(DARK).ring(0.095, 0.15, -0.055, 0.06, 18, 0.016);
    k.use(PLATE_2).cyl(0.05, -0.04, 0.05, 10, 0.012);
    for (let i = 0; i < 3; i++) k.at({ r: [0, (i / 3) * TAU, 0] }, () => k.box(0.018, 0.02, 0.2, 0.004));
    k.use(EYE_SOFT).ring(0.128, 0.142, 0.056, 0.066, 18, 0.002);
  });
}

/** 분열 드론: 가운데 자홍색 접합부를 사이에 둔 반쪽 껍질 두 개. x 부호로 좌우가 벌어집니다. */
function buildSplitter() {
  const k = new Kit();
  k.shade = (x, y) => 0.55 + 0.45 * saturate((y + 0.2) / 0.4);
  const outline = [];
  for (let i = 0; i <= 9; i++) {
    const a = -Math.PI / 2 + (i / 9) * Math.PI;
    outline.push([0.06 + Math.cos(a) * 0.63, Math.sin(a) * 0.72]);
  }
  k.mirror(() => {
    k.use(VIOLET).prism(outline, -0.18, 0.16, { c: 0.06, taper: 0.07, smooth: true, crease: 0.5 });
    // 겹친 장갑판
    const plate = (s, y0, y1, p) => k.use(p).prism(outline.map(([x, z]) => [0.085 + (x - 0.06) * s, z * s]), y0, y1, { c: 0.035, taper: 0.04, smooth: true, crease: 0.5 });
    plate(0.74, 0.14, 0.25, VIOLET_2);
    plate(0.42, 0.23, 0.32, VIOLET);
    k.use(DARK);
    for (const z of [-0.36, -0.12, 0.12, 0.36]) k.at({ p: [0.53 - Math.abs(z) * 0.28, 0.115, z], r: [0, -z * 1.4, -0.35] }, () => k.box(0.16, 0.03, 0.06, 0.01));
    // 각 반쪽의 눈: 두 기가 한 몸이라는 신호
    k.use(BLACK).at({ p: [0.27, 0.1, 0.58], r: [0.45, 0.32, 0] }, () => k.box(0.2, 0.08, 0.1, 0.02));
    k.use(EYE).at({ p: [0.275, 0.128, 0.6], r: [0.45, 0.32, 0] }, () => k.box(0.14, 0.035, 0.05, 0.01));
    // 접합부
    k.use(SEAM).at({ p: [0.034, 0.02, 0] }, () => k.box(0.035, 0.34, 1.16, 0.01));
    k.use(DARK);
    for (const z of [-0.42, 0, 0.42]) k.at({ p: [0.075, 0.2 - Math.abs(z) * 0.12, z] }, () => k.box(0.13, 0.1, 0.12, 0.02));
    k.use(EYE_SOFT).at({ p: [0.33, -0.19, 0] }, () => k.cyl(0.12, -0.012, 0.012, 14, 0.004));
    // 뒤쪽 추진기
    k.use(DARK).at({ p: [0.3, -0.02, -0.6], ...alongZ }, () => k.cyl(0.1, -0.12, 0.12, 12, 0.02, 0.09));
    k.use(EYE).at({ p: [0.3, -0.02, -0.725], ...alongZ }, () => k.cyl(0.066, -0.006, 0.006, 12, 0.002));
  });
  return k.build();
}

const SLOT = { [TYPE.CHARGER]: 0, [TYPE.MINI]: 0, [TYPE.SNIPER]: 1, [TYPE.SPLITTER]: 2 };

export class Drones {
  constructor(scene) {
    this.batches = [buildCharger(), buildSniper(), buildSplitter()].map((geometry, i) => {
      const capacity = CONFIG.enemies.poolSize;
      const mat = hullMaterial({ instanced: true, rim: i === 2 ? [0.26, 0.05, 0.2] : [0.26, 0.045, 0.035], rimPower: 2.7, grime: 0.9 });
      const mesh = new THREE.InstancedMesh(geometry, mat, capacity);
      const fx = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 4), 4);
      fx.setUsage(THREE.DynamicDrawUsage);
      geometry.setAttribute('iFx', fx);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      mesh.count = 0;
      mesh.name = ['charger', 'sniper', 'splitter'][i];
      scene.add(mesh);
      return { mesh, fx, n: 0 };
    });
    this.pose = new Map(); // 개체별 기울기(시뮬레이션에는 없는 표현용 값)
    this.time = 0;
  }

  clear() {
    this.pose.clear();
  }

  update(dt, enemies) {
    this.time += dt;
    const t = this.time;
    for (const b of this.batches) b.n = 0;
    for (const e of enemies.list) {
      const b = this.batches[SLOT[e.type]];
      if (b.n >= b.fx.count) continue;
      let pose = this.pose.get(e.id);
      if (!pose) this.pose.set(e.id, (pose = { pitch: 0, roll: 0, seen: 0, split: 0 }));
      pose.seen = t;

      const s = Math.sin(e.yaw);
      const c = Math.cos(e.yaw);
      // 속도에 따라 앞으로 숙이고, 옆으로 미끄러지면 기웁니다.
      const fwd = (e.vx + e.kx * 0.6) * s + (e.vz + e.kz * 0.6) * c;
      const side = (e.vx + e.kx * 0.6) * c - (e.vz + e.kz * 0.6) * s;
      pose.pitch = damp(pose.pitch, fwd * (e.type === TYPE.SNIPER ? 0.035 : 0.05), 9, dt);
      pose.roll = damp(pose.roll, -side * 0.075, 9, dt);

      const bob = Math.sin(t * 3.4 + e.phase * TAU) * 0.045;
      let y = HOVER + bob;
      let sc = 1;
      let glow = 1;
      let split = 0;
      let pitch = pose.pitch;
      if (e.type === TYPE.MINI) {
        sc = MINI_SCALE * smoothstep(-0.1, 0.16, e.age);
        glow = 1.2;
      } else if (e.type === TYPE.SNIPER) {
        if (e.state === 'aim') {
          const k = e.t / CONFIG.enemies.sniper.telegraph;
          const locked = e.t > CONFIG.enemies.sniper.telegraph - CONFIG.enemies.sniper.lockTime;
          glow = 1 + 1.6 * k * k + (locked ? 1.4 + Math.sin(t * 70) * 0.7 : 0);
          y = HOVER + bob * (1 - k);
        }
        pitch -= e.recoil * e.recoil * 0.35;
      } else if (e.type === TYPE.SPLITTER) {
        // 체력이 줄수록 접합부가 벌어집니다.
        const hurt = 1 - e.hp / CONFIG.enemies.splitter.hp;
        pose.split = damp(pose.split, 0.012 + hurt * 0.1 + (e.flash > 0 ? 0.05 : 0), 14, dt);
        split = pose.split;
        glow = 1 + hurt * 0.9 + 0.12 * Math.sin(t * 6 + e.phase * TAU);
      }
      _e.set(pitch, e.yaw, pose.roll, 'YXZ');
      _q.setFromEuler(_e);
      _p.set(e.x, y, e.z);
      _s.setScalar(sc);
      _m.compose(_p, _q, _s);
      b.mesh.setMatrixAt(b.n, _m);
      b.fx.setXYZW(b.n, e.flash > 0 ? 1 : 0, glow, split, 0);
      b.n++;
    }
    for (const b of this.batches) {
      b.mesh.count = b.n;
      b.mesh.visible = b.n > 0;
      if (b.n) {
        b.mesh.instanceMatrix.clearUpdateRanges();
        b.mesh.instanceMatrix.addUpdateRange(0, b.n * 16);
        b.mesh.instanceMatrix.needsUpdate = true;
        b.fx.clearUpdateRanges();
        b.fx.addUpdateRange(0, b.n * 4);
        b.fx.needsUpdate = true;
      }
    }
    if (this.pose.size > 160) for (const [id, p] of this.pose) if (p.seen < t - 1) this.pose.delete(id);
  }
}

const _e = new THREE.Euler();
const _q = new THREE.Quaternion();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
const _m = new THREE.Matrix4();
