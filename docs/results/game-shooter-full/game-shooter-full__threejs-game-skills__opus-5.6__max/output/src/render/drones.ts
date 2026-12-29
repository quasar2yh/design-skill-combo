import * as THREE from 'three';
import { CFG } from '../sim/config.ts';
import type { Sim } from '../sim/sim.ts';
import { Kind } from '../sim/types.ts';
import type { KindId } from '../sim/types.ts';
import { ball, box, chamferBox, cyl, PartBuilder, plate, ring } from './geo.ts';
import { createHullMaterial } from './hull.ts';
import type { HullMaterial } from './hull.ts';
import { C } from './palette.ts';

/** 드론이 떠 있는 높이. 탄이 지나가는 높이와 같다 */
export const HOVER = 0.92;
const EYE = '#ff4052';

function rotor(b: PartBuilder, x: number, z: number, r: number, y: number, speed: number): void {
  b.add(ring(r, 0.034, 16, 4), { color: C.droneTrim, at: [x, y, z] });
  b.add(cyl(0.055, 0.075, 0.12, 6), { color: C.droneFrame, at: [x, y, z] });
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * Math.PI * 2;
    b.add(box(r * 0.86, 0.02, 0.085), {
      color: '#dfe5ec',
      at: [x + Math.cos(a) * r * 0.46, y + 0.035, z + Math.sin(a) * r * 0.46],
      rot: [0.2, -a, 0],
      spin: { x, z, speed },
    });
  }
}

/** 돌진 드론: 앞이 뾰족한 진홍색 화살촉. 앞쪽에 들이받는 강철 날 */
function buildRusher(): THREE.BufferGeometry {
  const b = new PartBuilder();
  b.add(
    plate([[0, 0.72], [0.2, 0.44], [0.47, -0.26], [0.32, -0.54], [0, -0.38], [-0.32, -0.54], [-0.47, -0.26], [-0.2, 0.44]], 0.26, 0.055),
    { color: C.rusher },
  );
  b.add(plate([[0, 0.42], [0.13, 0.16], [0.21, -0.24], [0, -0.34], [-0.21, -0.24], [-0.13, 0.16]], 0.18, 0.05), {
    color: C.rusherDark, at: [0, 0.18, 0],
  });
  for (const s of [-1, 1]) {
    // 들이받는 날
    b.add(chamferBox(0.1, 0.2, 0.62, 0.03), { color: '#d3dae2', at: [s * 0.175, 0.0, 0.64], rot: [0, -s * 0.46, 0] });
    b.add(chamferBox(0.09, 0.1, 0.34, 0.02), { color: C.droneFrame, at: [s * 0.36, 0.02, -0.12], rot: [0, s * 0.9, 0] });
    b.add(box(0.05, 0.03, 0.34), { color: '#e8606c', at: [s * 0.31, 0.145, -0.1], rot: [0, -s * 0.33, 0] });
    rotor(b, s * 0.56, -0.24, 0.27, 0.05, s * 34);
    b.add(cyl(0.07, 0.09, 0.16, 7), { color: C.droneFrame, at: [s * 0.16, 0.02, -0.52], rot: [Math.PI / 2, 0, 0] });
    b.add(cyl(0.05, 0.05, 0.03, 7), { color: EYE, glow: 1.7, at: [s * 0.16, 0.02, -0.61], rot: [Math.PI / 2, 0, 0] });
  }
  b.add(chamferBox(0.24, 0.09, 0.14, 0.03), { color: '#14161a', at: [0, 0.23, 0.2], rot: [0.25, 0, 0] });
  b.add(box(0.17, 0.045, 0.08), { color: EYE, glow: 2.4, at: [0, 0.255, 0.25], rot: [0.25, 0, 0] });
  return b.build();
}

/** 저격 드론: 긴 레일 총열과 붉은 렌즈. 총열 끝이 z=1.05 */
function buildSniper(): THREE.BufferGeometry {
  const b = new PartBuilder();
  b.add(plate([[0.13, 0.42], [0.25, 0.08], [0.2, -0.5], [0, -0.62], [-0.2, -0.5], [-0.25, 0.08], [-0.13, 0.42]], 0.3, 0.06), { color: C.sniper });
  b.add(chamferBox(0.24, 0.14, 0.5, 0.05), { color: C.sniperDark, at: [0, 0.2, -0.2] });
  for (const s of [-1, 1]) {
    b.add(chamferBox(0.065, 0.13, 1.02, 0.015), { color: '#cfc8e2', at: [s * 0.088, 0.0, 0.56] });
    b.add(chamferBox(0.5, 0.07, 0.12, 0.02), { color: C.droneFrame, at: [s * 0.38, 0.03, -0.12], rot: [0, s * 0.18, 0] });
    b.add(box(0.03, 0.03, 0.42), { color: '#b9a4e6', at: [s * 0.17, 0.165, -0.08] });
    rotor(b, s * 0.64, -0.17, 0.25, 0.06, s * 30);
  }
  // 충전하면 레일 사이가 밝아진다
  b.add(box(0.07, 0.06, 0.94), { color: C.danger, glow: 0.75, at: [0, 0.01, 0.54] });
  for (const z of [0.4, 0.72, 1.0]) b.add(chamferBox(0.26, 0.17, 0.07, 0.02), { color: C.sniperDark, at: [0, 0.0, z] });
  b.add(cyl(0.12, 0.14, 0.14, 10), { color: '#15131c', at: [0, 0.26, 0.12], rot: [Math.PI / 2 - 0.5, 0, 0] });
  b.add(ball(0.095, 2), { color: EYE, glow: 2.2, at: [0, 0.3, 0.2], flat: false });
  b.add(chamferBox(0.09, 0.08, 0.36, 0.02), { color: C.droneFrame, at: [0, 0.03, -0.66] });
  rotor(b, 0, -0.86, 0.22, 0.06, 32);
  return b.build();
}

/** 분열 드론의 반쪽. 안쪽(−X)에 붉게 달아오른 이음매가 있다. 부서지면 이 반쪽이 그대로 작은 드론이 된다 */
function buildHalf(): THREE.BufferGeometry {
  const b = new PartBuilder();
  b.add(plate([[-0.26, 0.5], [0.06, 0.64], [0.32, 0.34], [0.36, -0.3], [0.1, -0.6], [-0.26, -0.5]], 0.34, 0.06), { color: C.splitter });
  b.add(plate([[-0.18, 0.3], [0.04, 0.38], [0.2, 0.18], [0.22, -0.2], [0.04, -0.38], [-0.18, -0.32]], 0.14, 0.04), {
    color: C.splitterDark, at: [0, 0.21, 0],
  });
  b.add(box(0.07, 0.24, 0.9), { color: EYE, glow: 1.55, at: [-0.29, 0.02, 0] });
  for (const z of [-0.3, 0, 0.3]) b.add(chamferBox(0.1, 0.32, 0.1, 0.02), { color: C.droneFrame, at: [-0.28, 0.02, z] });
  b.add(chamferBox(0.13, 0.12, 0.16, 0.03), { color: '#14161a', at: [0.05, 0.12, 0.52], rot: [0.3, 0, 0] });
  b.add(ball(0.06, 1), { color: EYE, glow: 2.3, at: [0.05, 0.17, 0.58] });
  b.add(box(0.05, 0.03, 0.4), { color: '#d5dc8c', at: [0.27, 0.185, 0], rot: [0, 0.06, 0] });
  for (const s of [-1, 1]) {
    b.add(chamferBox(0.3, 0.07, 0.1, 0.02), { color: C.droneFrame, at: [0.36, 0.02, s * 0.36], rot: [0, -s * 0.5, 0] });
    rotor(b, 0.5, s * 0.44, 0.23, 0.05, s * 32);
  }
  return b.build();
}

function buildSplitter(half: THREE.BufferGeometry): THREE.BufferGeometry {
  const b = new PartBuilder();
  b.addBuilt(half, new THREE.Matrix4().makeTranslation(0.37, 0, 0));
  b.addBuilt(half, new THREE.Matrix4().makeScale(-1, 1, 1).setPosition(-0.37, 0, 0));
  // 두 반쪽을 묶은 죔쇠
  for (const z of [-0.3, 0.3]) b.add(chamferBox(0.42, 0.1, 0.13, 0.03), { color: C.droneTrim, at: [0, 0.23, z] });
  b.add(cyl(0.1, 0.12, 0.12, 8), { color: C.hazard, at: [0, 0.25, 0] });
  return b.build();
}

const SPEED = [CFG.rusher.speed, CFG.sniper.speed, CFG.splitter.speed, CFG.mini.speed];

/** 드론 전체. 종류마다 InstancedMesh 하나라서 수가 늘어도 드로우 콜은 4개(그림자 포함 8개)다 */
export class DroneViews {
  readonly group = new THREE.Group();
  readonly material: HullMaterial;
  /** 종류별 화면 표시 수(진단용) */
  readonly counts = [0, 0, 0, 0];

  private readonly meshes: THREE.InstancedMesh[] = [];
  private readonly states: THREE.InstancedBufferAttribute[] = [];
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler(0, 0, 0, 'YXZ');
  private readonly p = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private readonly m = new THREE.Matrix4();

  constructor() {
    this.material = createHullMaterial({ instanced: true, metalness: 0.3, roughness: 0.44, rim: '#ff9aa0', rimStrength: 0.3 });
    const half = buildHalf();
    const geos = [buildRusher(), buildSniper(), buildSplitter(half), half];
    for (const g of geos) {
      const state = new THREE.InstancedBufferAttribute(new Float32Array(CFG.pool.enemies * 4), 4).setUsage(THREE.DynamicDrawUsage);
      g.setAttribute('iState', state);
      const mesh = new THREE.InstancedMesh(g, this.material, CFG.pool.enemies);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      mesh.count = 0;
      this.meshes.push(mesh);
      this.states.push(state);
      this.group.add(mesh);
    }
  }

  update(sim: Sim, time: number): void {
    this.material.userData.hull.uTime.value = time;
    this.counts.fill(0);
    const pl = sim.player;
    for (const e of sim.enemies) {
      if (!e.active) continue;
      const k: KindId = e.kind;
      const i = this.counts[k];
      this.counts[k] += 1;

      const sin = Math.sin(e.yaw);
      const cos = Math.cos(e.yaw);
      const vx = e.vx + e.kx * 0.7;
      const vz = e.vz + e.kz * 0.7;
      const fwd = (vx * sin + vz * cos) / SPEED[k];
      const side = (vx * cos - vz * sin) / SPEED[k];
      const wobble = e.stun > 0 ? Math.sin(time * 42 + e.seed * 30) * 0.3 * Math.min(1, e.stun * 3) : 0;
      const pitch = THREE.MathUtils.clamp(fwd * 0.24, -0.45, 0.5);
      const roll = THREE.MathUtils.clamp(-side * 0.26, -0.5, 0.5) + wobble;
      this.e.set(pitch, e.yaw, roll);
      this.q.setFromEuler(this.e);

      let y = HOVER + Math.sin(time * 3.2 + e.seed * 40) * 0.05;
      let scale = 1;
      let glow = 0;
      if (k === Kind.Mini) {
        const t = Math.min(1, e.age / 0.22);
        scale = 0.72 + 0.28 * t;
        glow = (1 - Math.min(1, e.age / 0.4)) * 0.5;
        y += Math.sin(Math.min(1, e.age / 0.45) * Math.PI) * 0.7;
      } else if (e.gate < 0 && e.age < 0.4) {
        // 보스가 부른 드론은 위에서 떨어진다
        const t = e.age / 0.4;
        y += (1 - t) * (1 - t) * 6.5;
        glow = 1 - t;
      }
      if (e.flash > 0) scale *= 1.07;
      this.p.set(e.x, y, e.z);
      this.s.setScalar(scale);
      this.m.compose(this.p, this.q, this.s).toArray(this.meshes[k].instanceMatrix.array, i * 16);

      let charge = 0;
      if (e.state === 'aim') {
        const t = 1 - e.timer / CFG.sniper.aimTime;
        charge = e.locked ? (Math.sin(time * 70) > 0 ? 2.4 : 1.1) : 0.2 + t * 1.1;
      } else if (k === Kind.Rusher) {
        const d = Math.hypot(e.x - pl.x, e.z - pl.z);
        charge = Math.max(0, 1 - d / 5) * 0.9;
      }
      this.states[k].setXYZW(i, e.flash > 0 ? 1 : 0, charge, e.seed, glow);
    }
    for (let k = 0; k < 4; k += 1) {
      const mesh = this.meshes[k];
      const n = this.counts[k];
      mesh.count = n;
      mesh.visible = n > 0;
      if (n === 0) continue;
      upload(mesh.instanceMatrix, n * 16);
      upload(this.states[k], n * 4);
    }
  }

  /** 첫 등장 때 셰이더 컴파일로 끊기지 않게, 시작 전에 한 번 그려 둔다 */
  warm(on: boolean): void {
    this.m.makeTranslation(0, -30, 0);
    for (const mesh of this.meshes) {
      if (on) mesh.setMatrixAt(0, this.m);
      mesh.count = on ? 1 : 0;
      mesh.visible = on;
    }
  }
}

/** 쓰인 앞부분만 GPU로 올린다 */
export function upload(attr: THREE.BufferAttribute, count: number): void {
  attr.clearUpdateRanges();
  attr.addUpdateRange(0, count);
  attr.needsUpdate = true;
}
