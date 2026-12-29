import * as THREE from 'three';
import type { Sim } from '../sim/sim.ts';
import { ball, box, chamferBox, cyl, PartBuilder, plate } from './geo.ts';
import { createHullMaterial } from './hull.ts';
import type { HullMaterial } from './hull.ts';
import { C } from './palette.ts';

const GHOSTS = 6;

/** 옆에서 본 궤도 외곽선 [높이, 앞뒤]. 앞이 들려 있어 진행 방향이 읽힌다 */
const TRACK: [number, number][] = [
  [0.03, -0.42], [0.0, -0.28], [0.0, 0.3], [0.05, 0.46], [0.2, 0.68], [0.33, 0.7], [0.42, 0.58], [0.44, 0.36],
  [0.44, -0.46], [0.36, -0.62], [0.2, -0.64],
];

function buildChassis(): THREE.BufferGeometry {
  const b = new PartBuilder();
  for (const s of [-1, 1]) {
    const x = s * 0.55;
    b.add(plate(TRACK, 0.3, 0.03), { color: C.rubber, at: [x, 0, 0], rot: [0, 0, Math.PI / 2] });
    // 궤도 마디: 외곽선을 따라 일정한 간격으로 두른다
    for (let i = 0; i < TRACK.length; i += 1) {
      const [y0, z0] = TRACK[i];
      const [y1, z1] = TRACK[(i + 1) % TRACK.length];
      const l = Math.hypot(y1 - y0, z1 - z0);
      const n = Math.max(1, Math.round(l / 0.115));
      for (let j = 0; j < n; j += 1) {
        const t = (j + 0.5) / n;
        const y = y0 + (y1 - y0) * t;
        const z = z0 + (z1 - z0) * t;
        const oy = -(z1 - z0) / l;
        const oz = (y1 - y0) / l;
        b.add(box(0.34, 0.035, 0.062), {
          color: '#4a5058', at: [x, y + oy * 0.02, z + oz * 0.02], rot: [Math.atan2(-(y1 - y0), z1 - z0), 0, 0],
        });
      }
    }
    // 바퀴와 옆 덮개
    for (const [z, r] of [[-0.44, 0.15], [-0.14, 0.12], [0.15, 0.12], [0.46, 0.15]]) {
      b.add(cyl(r, r, 0.06, 12), { color: '#7b8591', at: [x + s * 0.16, 0.2, z], rot: [0, 0, Math.PI / 2] });
      b.add(cyl(r * 0.45, r * 0.45, 0.08, 8), { color: C.hazard, at: [x + s * 0.165, 0.2, z], rot: [0, 0, Math.PI / 2] });
    }
    b.add(plate([[-0.2, -0.66], [0.2, -0.66], [0.2, 0.44], [0.13, 0.7], [-0.13, 0.7], [-0.2, 0.44]], 0.09, 0.025), {
      color: C.shell, at: [x, 0.53, -0.02],
    });
    b.add(chamferBox(0.05, 0.14, 0.7, 0.02), { color: C.shell, at: [x + s * 0.19, 0.44, -0.05] });
    b.add(box(0.03, 0.045, 0.46), { color: C.playerShot, glow: 1.15, at: [x + s * 0.222, 0.45, -0.05] });
    b.add(box(0.26, 0.02, 0.1), { color: C.hazard, at: [x, 0.585, 0.42] });
    b.add(box(0.26, 0.02, 0.05), { color: C.frame, at: [x, 0.586, -0.42] });
    // 전조등과 대시 추진기
    b.add(cyl(0.07, 0.08, 0.08, 8), { color: C.frame, at: [s * 0.25, 0.42, 0.6], rot: [Math.PI / 2, 0, 0] });
    b.add(cyl(0.055, 0.055, 0.03, 8), { color: '#fff1d0', glow: 1.3, at: [s * 0.25, 0.42, 0.65], rot: [Math.PI / 2, 0, 0] });
    b.add(cyl(0.12, 0.09, 0.26, 8), { color: C.steel, at: [s * 0.21, 0.4, -0.66], rot: [Math.PI / 2 - 0.12, 0, 0] });
    b.add(cyl(0.075, 0.075, 0.03, 8), { color: C.playerShot, glow: 1.5, at: [s * 0.21, 0.415, -0.8], rot: [Math.PI / 2, 0, 0] });
  }
  b.add(chamferBox(0.74, 0.3, 1.1, 0.08), { color: '#4b5460', at: [0, 0.36, 0] });
  // 앞 범퍼: 노랑·검정 사선
  b.add(chamferBox(0.8, 0.17, 0.12, 0.03), { color: '#1d2024', at: [0, 0.24, 0.64] });
  for (let i = 0; i < 4; i += 1) {
    b.add(plate([[-0.085, -0.075], [0.015, -0.075], [0.085, 0.075], [-0.015, 0.075]], 0.02, 0), {
      color: C.hazard, at: [-0.27 + i * 0.18, 0.24, 0.703], rot: [Math.PI / 2, 0, 0],
    });
  }
  b.add(cyl(0.33, 0.38, 0.14, 14), { color: C.frame, at: [0, 0.56, 0] });
  return b.build();
}

/** 로컬 +Z가 정면, −X가 로봇의 오른팔(총) */
function buildTorso(): THREE.BufferGeometry {
  const b = new PartBuilder();
  b.add(chamferBox(0.84, 0.46, 0.74, 0.13, [0.92, 0.86]), { color: C.shell, at: [0, 0.3, 0] });
  b.add(chamferBox(0.6, 0.12, 0.5, 0.05), { color: C.frame, at: [0, 0.06, 0] });
  // 가슴판
  b.add(chamferBox(0.5, 0.26, 0.1, 0.04), { color: C.frame, at: [0, 0.3, 0.36], rot: [-0.1, 0, 0] });
  b.add(box(0.3, 0.045, 0.03), { color: C.playerShot, glow: 1.4, at: [0, 0.34, 0.42] });
  // 어깨: 정비 차량 같은 노란 띠
  for (const s of [-1, 1]) {
    b.add(chamferBox(0.32, 0.34, 0.5, 0.09), { color: C.shell, at: [s * 0.56, 0.4, 0.02] });
    b.add(chamferBox(0.335, 0.1, 0.515, 0.03), { color: C.hazard, at: [s * 0.56, 0.46, 0.02] });
    b.add(cyl(0.1, 0.1, 0.36, 8), { color: C.frame, at: [s * 0.56, 0.33, 0.06], rot: [0, 0, Math.PI / 2] });
  }
  // 머리와 바이저: 넓은 유리창에 불빛이 도는 정비 헬멧
  b.add(cyl(0.16, 0.2, 0.1, 10), { color: C.frame, at: [0, 0.56, 0.02] });
  b.add(chamferBox(0.52, 0.32, 0.46, 0.11, [0.84, 0.8]), { color: C.shell, at: [0, 0.755, 0.03] });
  b.add(chamferBox(0.47, 0.17, 0.12, 0.05), { color: '#0b0f14', at: [0, 0.755, 0.235] });
  for (const s of [-1, 1]) {
    b.add(chamferBox(0.13, 0.085, 0.05, 0.03), { color: C.playerShot, glow: 2.1, at: [s * 0.105, 0.76, 0.292] });
    b.add(cyl(0.085, 0.085, 0.07, 10), { color: C.hazard, at: [s * 0.27, 0.75, 0.0], rot: [0, 0, Math.PI / 2] });
    b.add(cyl(0.05, 0.05, 0.09, 8), { color: C.frame, at: [s * 0.275, 0.75, 0.0], rot: [0, 0, Math.PI / 2] });
  }
  b.add(chamferBox(0.13, 0.05, 0.36, 0.015), { color: C.hazard, at: [0, 0.925, 0.0] });
  // 등짐: 산소통 두 개와 공구함, 비스듬히 꽂힌 렌치
  b.add(chamferBox(0.62, 0.42, 0.26, 0.06), { color: '#5a6470', at: [0, 0.34, -0.46] });
  for (const s of [-1, 1]) {
    b.add(cyl(0.105, 0.105, 0.46, 10), { color: s > 0 ? C.hazard : '#aeb8c3', at: [s * 0.2, 0.42, -0.62], flat: false });
    b.add(ball(0.105, 1), { color: s > 0 ? C.hazard : '#aeb8c3', at: [s * 0.2, 0.65, -0.62], flat: false });
    b.add(cyl(0.04, 0.04, 0.08, 6), { color: C.frame, at: [s * 0.2, 0.77, -0.62] });
  }
  const wrench = plate(
    [[-0.045, -0.3], [0.045, -0.3], [0.045, 0.16], [0.13, 0.24], [0.13, 0.4], [0.05, 0.34], [-0.05, 0.34], [-0.13, 0.4], [-0.13, 0.24], [-0.045, 0.16]],
    0.06, 0.012,
  );
  b.add(wrench, { color: '#c3ccd6', at: [0.02, 0.72, -0.5], rot: [-1.05, 0.5, 0.2] });
  // 경광등과 안테나
  b.add(cyl(0.075, 0.085, 0.09, 8), { color: '#ffd23e', glow: 1.1, at: [0.3, 0.68, -0.28] });
  b.add(cyl(0.012, 0.018, 0.62, 5), { color: '#9aa5b2', at: [-0.32, 0.9, -0.42], rot: [-0.16, 0, 0.1] });
  b.add(ball(0.035, 1), { color: C.playerShot, glow: 2, at: [-0.35, 1.21, -0.47] });
  // 왼팔: 집게
  b.add(chamferBox(0.17, 0.17, 0.44, 0.04), { color: C.steel, at: [0.57, 0.26, 0.3], rot: [0.1, -0.12, 0] });
  b.add(cyl(0.12, 0.12, 0.16, 10), { color: C.frame, at: [0.54, 0.24, 0.54], rot: [0, 0, Math.PI / 2] });
  for (const s of [-1, 1]) {
    b.add(chamferBox(0.06, 0.12, 0.26, 0.02), { color: C.hazard, at: [0.53 + s * 0.09, 0.24, 0.68], rot: [0, s * 0.3, 0] });
    b.add(chamferBox(0.05, 0.1, 0.14, 0.015), { color: '#c3ccd6', at: [0.53 + s * 0.08, 0.24, 0.83], rot: [0, -s * 0.5, 0] });
  }
  return b.build();
}

/** 오른팔에 단 리벳 건. 총구가 로컬 원점 앞 0.55m */
function buildGun(): THREE.BufferGeometry {
  const b = new PartBuilder();
  b.add(chamferBox(0.24, 0.26, 0.58, 0.05), { color: '#525c68', at: [0, 0, 0] });
  b.add(chamferBox(0.26, 0.1, 0.34, 0.03), { color: C.shell, at: [0, 0.12, -0.05] });
  b.add(cyl(0.07, 0.08, 0.42, 10), { color: C.frame, at: [0, 0.02, 0.4], rot: [Math.PI / 2, 0, 0], flat: false });
  b.add(cyl(0.1, 0.1, 0.09, 10), { color: C.steel, at: [0, 0.02, 0.55], rot: [Math.PI / 2, 0, 0] });
  b.add(cyl(0.062, 0.062, 0.1, 10), { color: C.playerShot, glow: 1.8, at: [0, 0.02, 0.56], rot: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 4; i += 1) {
    b.add(box(0.2, 0.035, 0.035), { color: C.playerShot, glow: 0.9, at: [0, 0.175, -0.17 + i * 0.08] });
  }
  b.add(cyl(0.09, 0.09, 0.22, 8), { color: C.hazard, at: [-0.15, -0.04, -0.12], rot: [Math.PI / 2, 0, 0] });
  return b.build();
}

/** 플레이어 로봇. 하체는 움직이는 쪽을, 상체는 커서를 향한다 */
export class RobotView {
  readonly group = new THREE.Group();
  readonly material: HullMaterial;

  private readonly chassis: THREE.Mesh;
  private readonly torso = new THREE.Group();
  private readonly gun: THREE.Mesh;
  private readonly ghosts: THREE.InstancedMesh;
  private readonly ghostAlpha: THREE.InstancedBufferAttribute;
  private readonly ghostTime = new Float32Array(GHOSTS).fill(99);
  private readonly ghostMatrix: THREE.Matrix4[] = [];
  private ghostNext = 0;
  private ghostTimer = 0;
  private readonly flames: THREE.Mesh;
  private readonly flameMaterial: THREE.ShaderMaterial;
  private readonly muzzle: THREE.Mesh;
  private readonly muzzleMaterial: THREE.ShaderMaterial;
  private readonly halo: THREE.Mesh;
  private readonly haloMaterial: THREE.ShaderMaterial;
  private chassisYaw = Math.PI;
  private torsoYaw = Math.PI;
  private recoil = 0;
  private muzzleLife = 0;
  private flame = 0;
  private hitFlash = 0;
  private leanX = 0;
  private leanZ = 0;
  private lastVx = 0;
  private lastVz = 0;
  private readonly tmp = new THREE.Matrix4();
  private readonly tmp2 = new THREE.Matrix4();

  constructor() {
    this.material = createHullMaterial({ metalness: 0.22, roughness: 0.42, rim: C.playerShot, rimStrength: 0.1 });
    const chassisGeo = buildChassis();
    const torsoGeo = buildTorso();
    const gunGeo = buildGun();
    this.chassis = new THREE.Mesh(chassisGeo, this.material);
    const body = new THREE.Mesh(torsoGeo, this.material);
    this.gun = new THREE.Mesh(gunGeo, this.material);
    this.gun.position.set(-0.4, 0.35, 0.36);
    this.torso.position.y = 0.62;
    this.torso.add(body, this.gun);
    for (const m of [this.chassis, body, this.gun]) {
      m.castShadow = true;
      m.receiveShadow = true;
    }
    this.group.add(this.chassis, this.torso);

    // 대시 잔상: 하체+상체를 합친 실루엣을 시안색 윤곽으로 남긴다
    const ghostParts = new PartBuilder();
    ghostParts.addBuilt(chassisGeo, new THREE.Matrix4());
    ghostParts.addBuilt(torsoGeo, new THREE.Matrix4().makeTranslation(0, 0.62, 0));
    ghostParts.addBuilt(gunGeo, new THREE.Matrix4().makeTranslation(-0.4, 0.97, 0.36));
    const ghostGeo = ghostParts.build();
    this.ghostAlpha = new THREE.InstancedBufferAttribute(new Float32Array(GHOSTS), 1).setUsage(THREE.DynamicDrawUsage);
    ghostGeo.setAttribute('iAlpha', this.ghostAlpha);
    this.ghosts = new THREE.InstancedMesh(
      ghostGeo,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        uniforms: { uColor: { value: new THREE.Color(C.playerShot) } },
        vertexShader: /* glsl */ `
          attribute float iAlpha; varying float vA; varying vec3 vN; varying vec3 vV;
          void main() {
            vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
            vN = normalize(normalMatrix * mat3(instanceMatrix) * normal); vV = -mv.xyz; vA = iAlpha;
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor; varying float vA; varying vec3 vN; varying vec3 vV;
          void main() {
            float f = 1.0 - abs(dot(normalize(vN + 1e-5), normalize(vV + 1e-5)));
            gl_FragColor = vec4(uColor * (0.10 + f * f * 1.1) * vA, 1.0);
          }`,
      }),
      GHOSTS,
    );
    this.ghosts.frustumCulled = false;
    this.ghosts.renderOrder = 3;
    for (let i = 0; i < GHOSTS; i += 1) {
      this.ghostMatrix.push(new THREE.Matrix4());
      this.ghosts.setMatrixAt(i, this.tmp.makeScale(0, 0, 0));
    }

    // 추진 불꽃
    const cone = new THREE.ConeGeometry(0.15, 1.5, 10, 6, true).rotateX(-Math.PI / 2).translate(0, 0, -0.75);
    const two = new PartBuilder();
    two.add(cone, { color: '#ffffff', at: [0.24, 0.42, -0.8] });
    two.add(cone, { color: '#ffffff', at: [-0.24, 0.42, -0.8] });
    this.flameMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
      uniforms: { uPower: { value: 0 }, uTime: { value: 0 }, uColor: { value: new THREE.Color(C.playerShot) } },
      vertexShader: /* glsl */ `
        uniform float uPower, uTime; varying float vT;
        void main() {
          vec3 p = position; vT = clamp((-0.8 - p.z) / 1.5, 0.0, 1.0);
          p.z = -0.8 - (-0.8 - p.z) * uPower * (0.9 + 0.1 * sin(uTime * 90.0));
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; uniform float uPower; varying float vT;
        void main() {
          float a = (1.0 - vT); a *= a;
          gl_FragColor = vec4(mix(uColor, vec3(1.0), a * 0.6) * a * uPower * 1.7, 1.0);
        }`,
    });
    this.flames = new THREE.Mesh(two.build(), this.flameMaterial);
    this.flames.visible = false;
    this.flames.renderOrder = 4;
    this.chassis.add(this.flames);

    // 총구 섬광: 앞으로 뻗은 별 모양 세 장
    const flash = new PartBuilder();
    for (let i = 0; i < 3; i += 1) {
      flash.add(new THREE.PlaneGeometry(0.95, 0.95).translate(0.32, 0, 0).rotateY(-Math.PI / 2), {
        color: '#ffffff', rot: [0, 0, (i / 3) * Math.PI],
      });
    }
    flash.add(new THREE.PlaneGeometry(0.8, 0.8), { color: '#ffffff', at: [0, 0, 0.04] });
    this.muzzleMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
      uniforms: { uLife: { value: 0 }, uColor: { value: new THREE.Color(C.playerShot) } },
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */ `
        uniform float uLife; uniform vec3 uColor; varying vec3 vP;
        void main() {
          float r = length(vP.xy), z = vP.z;
          float a = atan(vP.y, vP.x);
          float star = 0.55 + 0.45 * abs(cos(a * 2.5));
          float side = exp(-r * r * 90.0 / max(star, 0.1)) * smoothstep(0.8, 0.0, z) * step(-0.14, z);
          float disc = exp(-r * r * 26.0) * step(abs(z - 0.04), 0.01);
          float v = (side * 1.4 + disc) * uLife;
          gl_FragColor = vec4(mix(uColor, vec3(1.0), min(v, 1.0) * 0.8) * v * 3.0, 1.0);
        }`,
    });
    this.muzzle = new THREE.Mesh(flash.build(), this.muzzleMaterial);
    this.muzzle.position.set(0, 0.02, 0.62);
    this.muzzle.visible = false;
    this.muzzle.renderOrder = 5;
    this.gun.add(this.muzzle);

    // 발밑 고리: 내 위치 표시 겸 대시 재사용 게이지
    this.haloMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
      uniforms: { uFill: { value: 1 }, uReady: { value: 1 }, uColor: { value: new THREE.Color(C.playerShot) } },
      vertexShader: 'varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */ `
        uniform float uFill, uReady; uniform vec3 uColor; varying vec2 vP;
        void main() {
          float r = length(vP);
          float a = atan(vP.x, -vP.y) / 6.2831853; a = a < 0.0 ? a + 1.0 : a;
          float line = smoothstep(0.045, 0.012, abs(r - 1.12));
          float on = step(a, uFill);
          float glow = exp(-abs(r - 1.12) * 9.0) * 0.16;
          float v = line * mix(0.12, 0.62 + uReady * 0.35, on) + glow * on * (0.6 + uReady);
          gl_FragColor = vec4(uColor * v, 1.0);
        }`,
    });
    this.halo = new THREE.Mesh(new THREE.PlaneGeometry(3, 3).rotateX(-Math.PI / 2), this.haloMaterial);
    this.halo.position.y = 0.03;
    this.halo.renderOrder = 2;
  }

  addTo(scene: THREE.Object3D): void {
    scene.add(this.group, this.ghosts, this.halo);
  }

  /** 총구의 월드 위치 */
  muzzleWorld(out: THREE.Vector3): THREE.Vector3 {
    return this.muzzle.getWorldPosition(out);
  }

  onShot(rng: () => number): void {
    this.recoil = 1;
    this.muzzleLife = 1;
    this.muzzle.rotation.z = rng() * Math.PI;
    this.muzzle.scale.setScalar(0.85 + rng() * 0.45);
  }

  onDash(dx: number, dz: number): void {
    this.flame = 1;
    this.ghostTimer = 0;
    this.chassisYaw = Math.atan2(dx, dz);
  }

  onHurt(): void {
    this.hitFlash = 1;
  }

  reset(): void {
    this.ghostTime.fill(99);
    this.flame = 0;
    this.muzzleLife = 0;
    this.recoil = 0;
    this.hitFlash = 0;
    this.chassisYaw = Math.PI;
    this.torsoYaw = Math.PI;
    this.leanX = 0;
    this.leanZ = 0;
  }

  /** dt는 게임 시간(히트스톱이면 0), realDt는 실제 시간 */
  update(sim: Sim, dt: number, realDt: number, time: number): void {
    const p = sim.player;
    const alive = sim.phase !== 'dead';
    this.group.position.set(p.x, 0, p.z);
    this.halo.position.x = p.x;
    this.halo.position.z = p.z;
    this.halo.visible = alive && sim.phase !== 'ready';

    // 하체: 궤도 차량이라 앞이든 뒤든 가까운 쪽으로 돌린다
    const speed = Math.hypot(p.vx, p.vz);
    if (speed > 0.4) {
      const want = Math.atan2(p.vx, p.vz);
      let d = Math.atan2(Math.sin(want - this.chassisYaw), Math.cos(want - this.chassisYaw));
      if (p.dashT <= 0 && Math.abs(d) > Math.PI / 2) d -= Math.sign(d) * Math.PI;
      this.chassisYaw += d * (1 - Math.exp(-14 * dt));
    }
    if (sim.phase === 'ready') this.chassisYaw = 0.5;
    this.chassis.rotation.y = this.chassisYaw;

    // 상체: 거의 즉시 커서를 본다
    const aim = Math.atan2(p.aimX, p.aimZ);
    const da = Math.atan2(Math.sin(aim - this.torsoYaw), Math.cos(aim - this.torsoYaw));
    this.torsoYaw += da * (1 - Math.exp(-38 * realDt));

    // 가속에 따라 상체가 기운다
    if (dt > 0) {
      const ax = (p.vx - this.lastVx) / dt;
      const az = (p.vz - this.lastVz) / dt;
      this.lastVx = p.vx;
      this.lastVz = p.vz;
      const k = 1 - Math.exp(-11 * dt);
      const tx = THREE.MathUtils.clamp(p.vz * 0.012 + az * 0.0016, -0.22, 0.22);
      const tz = THREE.MathUtils.clamp(-p.vx * 0.012 - ax * 0.0016, -0.22, 0.22);
      this.leanX += (tx - this.leanX) * k;
      this.leanZ += (tz - this.leanZ) * k;
    }
    this.torso.rotation.set(this.leanX, this.torsoYaw, this.leanZ, 'XZY');
    const moving = Math.min(1, speed / 7);
    this.torso.position.y = 0.62 + Math.sin(time * 26) * 0.012 * moving + Math.sin(time * 2.1) * 0.012;

    this.recoil *= Math.exp(-24 * realDt);
    this.gun.position.z = 0.36 - this.recoil * 0.15;
    this.gun.rotation.x = -this.recoil * 0.06;
    this.muzzleLife = Math.max(0, this.muzzleLife - realDt / 0.05);
    this.muzzle.visible = this.muzzleLife > 0;
    this.muzzleMaterial.uniforms.uLife.value = this.muzzleLife;

    this.flame = p.dashT > 0 ? 1 : Math.max(0, this.flame - dt / 0.16);
    this.flames.visible = this.flame > 0.01 && alive;
    this.flameMaterial.uniforms.uPower.value = this.flame;
    this.flameMaterial.uniforms.uTime.value = time;

    // 피격 무적: 깜빡임
    this.hitFlash = Math.max(0, this.hitFlash - realDt / 0.12);
    const blink = p.invuln > 0 && Math.floor(p.invuln * 11) % 2 === 1;
    this.group.visible = alive && !blink;
    const hull = this.material.userData.hull;
    hull.uFlash.value = Math.max(this.hitFlash, p.invuln > 0 ? 0.16 : 0);
    hull.uTime.value = time;
    hull.uCharge.value = p.dashT > 0 ? 1.2 : 0;

    const u = this.haloMaterial.uniforms;
    const cd = sim.stats.dashCooldown;
    u.uFill.value = p.dashCd > 0 ? 1 - p.dashCd / cd : 1.01;
    u.uReady.value = p.dashCd > 0 ? 0 : 1;

    this.updateGhosts(sim, dt);
  }

  private updateGhosts(sim: Sim, dt: number): void {
    const p = sim.player;
    if (p.dashT > 0) {
      this.ghostTimer -= dt;
      if (this.ghostTimer <= 0) {
        this.ghostTimer = 0.026;
        const m = this.ghostMatrix[this.ghostNext];
        m.makeRotationY(this.torsoYaw).setPosition(p.x, 0, p.z);
        this.ghostTime[this.ghostNext] = 0;
        this.ghostNext = (this.ghostNext + 1) % GHOSTS;
      }
    }
    let any = false;
    for (let i = 0; i < GHOSTS; i += 1) {
      this.ghostTime[i] += dt;
      const a = Math.max(0, 1 - this.ghostTime[i] / 0.32);
      this.ghostAlpha.setX(i, a * a);
      this.ghosts.setMatrixAt(i, a > 0 ? this.ghostMatrix[i] : this.tmp2.makeScale(0, 0, 0));
      any ||= a > 0;
    }
    this.ghosts.visible = any;
    if (any) {
      this.ghostAlpha.needsUpdate = true;
      this.ghosts.instanceMatrix.needsUpdate = true;
    }
  }
}

