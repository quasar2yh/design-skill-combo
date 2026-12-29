import * as THREE from 'three';
import type { Sim } from '../sim/sim.ts';
import { box, chamferBox, cyl, PartBuilder, ring } from './geo.ts';
import { createHullMaterial } from './hull.ts';
import type { HullMaterial } from './hull.ts';
import { C } from './palette.ts';

const PETALS = 6;
const PIVOT_R = 1.52;
const PIVOT_Y = 0.98;

/** 장갑판 한 단: 안쪽 끝(z0,y0,폭w0)에서 바깥 끝(z1,y1,폭w1)까지 두께 t의 판 */
function slab(z0: number, y0: number, w0: number, z1: number, y1: number, w1: number, t: number): THREE.BufferGeometry {
  const dz = z1 - z0;
  const dy = y1 - y0;
  const l = Math.hypot(dz, dy);
  const nz = (-dy / l) * t;
  const ny = (dz / l) * t;
  const up = ny >= 0 ? 1 : -1;
  const v = (x: number, z: number, y: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
  const a = [v(-w0 / 2, z0, y0), v(w0 / 2, z0, y0), v(w1 / 2, z1, y1), v(-w1 / 2, z1, y1)];
  const inset = 0.05;
  const b = [
    v(-w0 / 2 + inset, z0 + nz * up + dz * 0.04, y0 + ny * up + dy * 0.04),
    v(w0 / 2 - inset, z0 + nz * up + dz * 0.04, y0 + ny * up + dy * 0.04),
    v(w1 / 2 - inset, z1 + nz * up - dz * 0.04, y1 + ny * up - dy * 0.04),
    v(-w1 / 2 + inset, z1 + nz * up - dz * 0.04, y1 + ny * up - dy * 0.04),
  ];
  const center = new THREE.Vector3();
  for (const p of [...a, ...b]) center.add(p);
  center.multiplyScalar(1 / 8);
  const out: number[] = [];
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const n = new THREE.Vector3();
  const mid = new THREE.Vector3();
  const tri = (p: THREE.Vector3, q: THREE.Vector3, r: THREE.Vector3): void => {
    n.crossVectors(e1.subVectors(q, p), e2.subVectors(r, p));
    mid.copy(p).add(q).add(r).multiplyScalar(1 / 3).sub(center);
    if (n.dot(mid) < 0) out.push(p.x, p.y, p.z, r.x, r.y, r.z, q.x, q.y, q.z);
    else out.push(p.x, p.y, p.z, q.x, q.y, q.z, r.x, r.y, r.z);
  };
  const quad = (p: THREE.Vector3, q: THREE.Vector3, r: THREE.Vector3, s: THREE.Vector3): void => {
    tri(p, q, r);
    tri(p, r, s);
  };
  quad(b[0], b[1], b[2], b[3]);
  quad(a[0], a[1], a[2], a[3]);
  for (let i = 0; i < 4; i += 1) quad(a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
  g.computeVertexNormals();
  return g;
}

/** 꽃잎 장갑. 원점이 경첩, −Z가 중심 쪽 */
function buildPetal(): THREE.BufferGeometry {
  const b = new PartBuilder();
  b.add(slab(-0.02, -0.02, 1.62, -0.4, 0.62, 1.2, 0.17), { color: C.bossPlate });
  b.add(slab(-0.44, 0.66, 1.16, -1.34, 1.06, 0.26, 0.17), { color: C.bossPlate });
  // 덧댄 붉은 판과 어두운 골
  b.add(slab(-0.62, 0.92, 0.6, -1.1, 1.13, 0.24, 0.07), { color: C.bossRed });
  b.add(slab(-0.1, 0.24, 1.0, -0.33, 0.62, 0.8, 0.07), { color: C.bossRed });
  for (const s of [-1, 1]) {
    b.add(chamferBox(0.11, 0.1, 0.5, 0.025), { color: C.bossDark, at: [s * 0.6, 0.44, -0.12], rot: [1.02, 0, 0] });
    b.add(cyl(0.05, 0.05, 0.08, 6), { color: '#d6dde5', at: [s * 0.42, 0.88, -0.56], rot: [-0.42, 0, 0] });
  }
  // 경첩
  b.add(cyl(0.13, 0.13, 1.3, 8), { color: C.bossDark, at: [0, -0.02, 0.04], rot: [0, 0, Math.PI / 2] });
  // 안쪽 면: 열렸을 때 드러나는 붉은 발광 줄
  b.add(slab(-0.1, 0.02, 1.0, -0.38, 0.52, 0.76, -0.03), { color: '#ff3b4e', glow: 0.9 });
  return b.build();
}

function buildBase(): THREE.BufferGeometry {
  const b = new PartBuilder();
  b.add(cyl(1.62, 1.36, 0.34, 18), { color: C.bossDark, at: [0, 0.78, 0] });
  b.add(cyl(1.2, 0.72, 0.3, 14), { color: '#24282f', at: [0, 0.48, 0] });
  b.add(cyl(0.62, 0.5, 0.05, 14), { color: '#ff3b4e', glow: 1.5, at: [0, 0.32, 0] });
  // 핵을 받치는 안쪽 고리
  b.add(ring(1.06, 0.09, 28, 6), { color: '#59626e', at: [0, 1.0, 0] });
  for (let i = 0; i < PETALS; i += 1) {
    const a = ((i + 0.5) / PETALS) * Math.PI * 2;
    b.add(chamferBox(0.26, 0.5, 0.34, 0.06), { color: '#7d8794', at: [Math.sin(a) * 1.55, 0.86, Math.cos(a) * 1.55], rot: [0, a, 0] });
    b.add(box(0.09, 0.32, 0.04), { color: '#ff3b4e', glow: 1.5, at: [Math.sin(a) * 1.74, 0.86, Math.cos(a) * 1.74], rot: [0, a, 0] });
  }
  // 정면(+Z): 들이받는 이중 뿔과 눈
  for (const s of [-1, 1]) {
    b.add(chamferBox(0.3, 0.34, 1.0, 0.08, [0.7, 0.9]), { color: C.bossPlate, at: [s * 0.66, 0.74, 1.72], rot: [0.08, -s * 0.24, 0] });
    b.add(chamferBox(0.2, 0.2, 0.52, 0.05, [0.5, 0.8]), { color: C.bossRed, at: [s * 0.55, 0.74, 2.3], rot: [0.08, -s * 0.24, 0] });
  }
  b.add(chamferBox(0.74, 0.3, 0.34, 0.08), { color: '#15171b', at: [0, 0.72, 1.62] });
  b.add(chamferBox(0.54, 0.12, 0.08, 0.03), { color: '#ff3b4e', glow: 2.4, at: [0, 0.74, 1.81] });
  // 뒤쪽 분사구
  for (const s of [-1, 1]) {
    b.add(cyl(0.2, 0.26, 0.4, 9), { color: C.bossDark, at: [s * 0.52, 0.7, -1.74], rot: [Math.PI / 2, 0, 0] });
    b.add(cyl(0.15, 0.15, 0.04, 9), { color: '#ff5a5a', glow: 1.8, at: [s * 0.52, 0.7, -1.95], rot: [Math.PI / 2, 0, 0] });
  }
  return b.build();
}

/** 바깥에서 도는 관제 고리: 눈금 모양 붉은 등과 안테나 날 */
function buildRing(): THREE.BufferGeometry {
  const b = new PartBuilder();
  b.add(ring(2.1, 0.075, 44, 6), { color: '#6b7683' });
  b.add(ring(2.1, 0.03, 44, 4), { color: '#ff3b4e', glow: 1.0, at: [0, 0.085, 0] });
  for (let i = 0; i < 18; i += 1) {
    const a = (i / 18) * Math.PI * 2;
    const big = i % 3 === 0;
    b.add(chamferBox(big ? 0.26 : 0.1, big ? 0.24 : 0.12, big ? 0.32 : 0.18, 0.03), {
      color: big ? '#aab2bd' : '#434a55', at: [Math.sin(a) * 2.13, 0, Math.cos(a) * 2.13], rot: [0, a, 0],
    });
    if (big) {
      b.add(box(0.14, 0.05, 0.16), { color: '#ff5a66', glow: 1.7, at: [Math.sin(a) * 2.13, 0.13, Math.cos(a) * 2.13], rot: [0, a, 0] });
    }
  }
  return b.build();
}

/** 보스 "관제 코어": 장갑이 닫히면 어두운 요새, 열리면 하얗게 달아오른 핵이 드러난다 */
export class BossView {
  readonly group = new THREE.Group();
  readonly material: HullMaterial;
  readonly petalMaterial: HullMaterial;
  /** 쓰러진 뒤 폭발까지의 시간. 음수면 재생 중이 아님 */
  dying = -1;

  private readonly tilt = new THREE.Group();
  private readonly ringMesh: THREE.Mesh;
  private readonly petals: THREE.InstancedMesh;
  private readonly petalState: THREE.InstancedBufferAttribute;
  private readonly core: THREE.Mesh;
  private readonly coreMaterial: THREE.ShaderMaterial;
  private open = 0;
  private openV = 0;
  private spin = 0;
  private spinSpeed = 1;
  private pitch = 0;
  private roll = 0;
  private energy = 0;
  private readonly look = new THREE.Vector3(0, 0.8, 0.6);
  private readonly m = new THREE.Matrix4();
  private readonly m2 = new THREE.Matrix4();

  constructor() {
    this.material = createHullMaterial({ metalness: 0.42, roughness: 0.42, rim: '#ff8088', rimStrength: 0.4 });
    this.petalMaterial = createHullMaterial({ instanced: true, metalness: 0.42, roughness: 0.4, rim: '#ff8088', rimStrength: 0.35 });
    const base = new THREE.Mesh(buildBase(), this.material);
    this.ringMesh = new THREE.Mesh(buildRing(), this.material);
    this.ringMesh.position.y = 0.84;
    const petalGeo = buildPetal();
    this.petalState = new THREE.InstancedBufferAttribute(new Float32Array(PETALS * 4), 4).setUsage(THREE.DynamicDrawUsage);
    petalGeo.setAttribute('iState', this.petalState);
    this.petals = new THREE.InstancedMesh(petalGeo, this.petalMaterial, PETALS);
    this.petals.frustumCulled = false;
    this.coreMaterial = new THREE.ShaderMaterial({
      toneMapped: false,
      uniforms: {
        uTime: { value: 0 }, uOpen: { value: 0 }, uFlash: { value: 0 }, uEnergy: { value: 0 }, uLook: { value: this.look },
      },
      vertexShader: /* glsl */ `
        varying vec3 vN; varying vec3 vV; varying vec3 vP;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal); vV = -mv.xyz; vP = position;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uTime, uOpen, uFlash, uEnergy; uniform vec3 uLook; varying vec3 vN; varying vec3 vV; varying vec3 vP;
        float h(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float n(vec3 x) {
          vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y),
                     mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z);
        }
        void main() {
          float f = clamp(dot(normalize(vN + 1e-5), normalize(vV + 1e-5)), 0.0, 1.0);
          float v = n(vP * 3.4 + vec3(0.0, -uTime * 0.9, uTime * 0.5)) * 0.62 + n(vP * 8.0 - uTime * 1.6) * 0.38;
          float vein = smoothstep(0.36, 0.72, v);
          vec3 closed = mix(vec3(0.10, 0.008, 0.014), vec3(0.95, 0.06, 0.10), vein) * (0.55 + uEnergy * 1.6);
          // 열린 핵은 플레이어를 노려보는 렌즈다: 하얀 동공, 어두운 테, 붉은 홍채
          float e = dot(normalize(vN + 1e-5), normalize((viewMatrix * vec4(uLook, 0.0)).xyz + 1e-5));
          float r = e > 0.0 ? sqrt(max(1.0 - e * e, 0.0)) : 1.5;
          float beat = 0.5 + 0.5 * sin(uTime * 11.0);
          float pupil = 1.0 - smoothstep(0.27 + beat * 0.03, 0.32 + beat * 0.03, r);
          float iris = smoothstep(0.40, 0.45, r) * (1.0 - smoothstep(0.76, 0.81, r));
          float shell = smoothstep(0.86, 0.92, r);
          vec3 hot = vec3(0.10, 0.006, 0.012);
          hot += vec3(2.5, 1.95, 1.85) * pupil;
          hot += mix(vec3(0.95, 0.05, 0.10), vec3(2.0, 0.42, 0.42), smoothstep(0.35, 0.7, v)) * iris * (0.85 + beat * 0.2);
          hot += mix(vec3(0.20, 0.012, 0.022), vec3(1.1, 0.09, 0.14), vein) * shell;
          hot += vec3(0.5, 0.04, 0.07) * pow(max(1.0 - f, 1e-4), 2.0);
          vec3 col = mix(closed, hot, uOpen);
          col = mix(col, vec3(2.0, 1.9, 1.9), uFlash * 0.7);
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    this.core = new THREE.Mesh(new THREE.SphereGeometry(0.98, 28, 18), this.coreMaterial);
    this.core.position.y = 1.32;
    for (const mesh of [base, this.ringMesh, this.petals, this.core]) {
      mesh.castShadow = true;
      mesh.receiveShadow = mesh !== this.core;
    }
    this.tilt.add(base, this.ringMesh, this.petals, this.core);
    this.group.add(this.tilt);
    this.group.visible = false;
  }

  reset(): void {
    this.dying = -1;
    this.group.visible = false;
    this.open = 0;
    this.openV = 0;
    this.pitch = 0;
    this.roll = 0;
    this.energy = 0;
  }

  /** 격파 연출 시작. 약 1초 동안 달아오르다 터진다(폭발 시점은 호출자가 dying으로 확인) */
  die(): void {
    this.dying = 0;
  }

  update(sim: Sim, dt: number, time: number): void {
    const b = sim.boss;
    if (this.dying >= 0) this.dying += dt;
    this.group.visible = b.active || (this.dying >= 0 && this.dying < 1.05);
    if (!this.group.visible) return;

    const dead = this.dying >= 0;
    const st = b.state;
    const warn = st === 'barrageWarn' || st === 'chargeWarn' || st === 'summonWarn';
    const p = b.progress;

    // 장갑 여닫기: 살짝 튕기는 스프링
    const target = dead ? 1.12 : b.open ? (st === 'stun' ? 1.12 : 1) : 0;
    this.openV += ((target - this.open) * 210 - this.openV * 19) * dt;
    this.open = THREE.MathUtils.clamp(this.open + this.openV * dt, -0.04, 1.25);

    const wantSpin = dead ? 14 : st === 'barrageWarn' ? 3 + p * 12 : st === 'barrage' ? 15 : st === 'charge' ? 11 : st === 'stun' ? 0.3 : st === 'summonWarn' ? 7 : 1.5;
    this.spinSpeed += (wantSpin - this.spinSpeed) * (1 - Math.exp(-7 * dt));
    this.spin += this.spinSpeed * dt;

    let wantPitch = 0;
    let wantRoll = 0;
    if (st === 'chargeWarn') wantPitch = -0.26 * Math.min(1, p * 1.6);
    else if (st === 'charge') wantPitch = 0.3;
    else if (st === 'stun') {
      wantPitch = 0.16;
      wantRoll = Math.sin(time * 9) * 0.07 * (1 - p);
    }
    this.pitch += (wantPitch - this.pitch) * (1 - Math.exp(-(st === 'charge' ? 20 : 8) * dt));
    this.roll += (wantRoll - this.roll) * (1 - Math.exp(-14 * dt));
    this.energy += ((warn ? 0.35 + p * 0.9 : st === 'barrage' || st === 'charge' ? 1 : b.phase === 1 ? 0.45 : 0.15) - this.energy) * (1 - Math.exp(-10 * dt));

    const rage = st === 'roar' || dead ? 1 : 0;
    const jitter = rage * 0.07 + (st === 'chargeWarn' && b.laneLocked ? 0.05 : 0);
    this.group.position.set(
      b.x + Math.sin(time * 91) * jitter,
      Math.sin(time * 1.9) * 0.07 + (st === 'summonWarn' ? Math.sin(p * Math.PI) * 0.35 : 0) - (st === 'stun' ? 0.12 : 0),
      b.z + Math.cos(time * 83) * jitter,
    );
    this.group.rotation.y = b.yaw;
    this.tilt.rotation.set(this.pitch, 0, this.roll);
    this.ringMesh.rotation.y = this.spin;
    this.ringMesh.position.y = 0.84 + (st === 'barrageWarn' || st === 'barrage' ? 0.14 : 0);

    // 보스는 초당 10발 넘게 맞는다. 온몸이 하얗게 깜빡이면 눈이 부시므로 쏘고 있는 핵만 번쩍이고 장갑은 살짝 밝아진다
    const flash = dead ? 0.4 + 0.3 * Math.sin(time * 30) : b.flash > 0 ? 1 : 0;
    const plateFlash = flash * (dead ? 0.4 : 0.14);
    const angle = 0.02 + this.open * 1.16;
    for (let i = 0; i < PETALS; i += 1) {
      const a = (i / PETALS) * Math.PI * 2;
      this.m.makeRotationY(a);
      this.m.multiply(this.m2.makeTranslation(0, PIVOT_Y, PIVOT_R));
      const breathe = this.open > 0.5 ? Math.sin(time * 6 + i) * 0.025 : 0;
      this.m.multiply(this.m2.makeRotationX(angle + breathe));
      this.petals.setMatrixAt(i, this.m);
      this.petalState.setXYZW(i, plateFlash, this.energy, 0, 0);
    }
    this.petals.instanceMatrix.needsUpdate = true;
    this.petalState.needsUpdate = true;

    const hull = this.material.userData.hull;
    hull.uTime.value = time;
    hull.uFlash.value = plateFlash;
    hull.uCharge.value = this.energy;
    this.petalMaterial.userData.hull.uTime.value = time;
    const u = this.coreMaterial.uniforms;
    u.uTime.value = time;
    u.uOpen.value = THREE.MathUtils.clamp(this.open, 0, 1);
    u.uFlash.value = flash;
    u.uEnergy.value = this.energy;
    // 렌즈 방향: 플레이어 쪽을 보되 카메라에서도 동공이 보이게 위로 조금 든다
    const lx = sim.player.x - b.x;
    const lz = sim.player.z - b.z;
    const ll = Math.hypot(lx, lz) || 1;
    const k = 1 - Math.exp(-9 * dt);
    this.look.x += ((lx / ll) * 0.8 - this.look.x) * k;
    this.look.z += ((lz / ll) * 0.8 + 0.42 - this.look.z) * k;
    const pulse = 1 + (this.open > 0.5 ? Math.sin(time * 11) * 0.02 : 0) + (dead ? this.dying * 0.35 : 0);
    this.core.scale.setScalar(pulse * (0.94 + this.open * 0.08));
  }

  /** 시작 전에 셰이더를 준비시키려고 화면 밖에 한 번 그린다 */
  warm(on: boolean): void {
    this.group.visible = on;
    this.group.position.set(0, on ? -30 : 0, 0);
  }
}

