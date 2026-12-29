// 주인공 정비 로봇. 무한궤도 하체는 이동 방향을, 상체는 커서를 향합니다.
// 상아색 몸체 + 시안 불빛이 화면에서 '나'를 뜻하는 유일한 조합입니다.

import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { TAU, angleDiff, clamp, damp, saturate } from '../util.js';
import { Kit, paint, roundRect, stadium } from './kit.js';
import { hullMaterial, shared } from './materials.js';

const HIP = 0.5; // 상체 회전축 높이
const GUN = { x: -CONFIG.weapon.muzzleSide, y: CONFIG.weapon.muzzleHeight - HIP }; // 어깨에 붙는 자리

const IVORY = paint('#e4dcc6', 0.42, 0.02);
const IVORY_DIM = paint('#c4bba4', 0.5, 0.02);
const COAL = paint('#2a2d32', 0.55, 0.35);
const JOINT = paint('#17191c', 0.5, 0.5);
const STEEL = paint('#7b828a', 0.34, 0.9);
const TRACK = paint('#1b1c1e', 0.96, 0.0);
const GLASS = paint('#050708', 0.08, 0.1);
const CYAN = paint('#35dfff', 0.4, 0, 3.0);
const CYAN_SOFT = paint('#35dfff', 0.4, 0, 1.5);
const LAMP = paint('#eaf6ff', 0.4, 0, 2.2);

/** 바퀴·관처럼 X축으로 눕힌 부품 */
const alongX = { r: [0, 0, -Math.PI / 2] };
const alongZ = { r: [Math.PI / 2, 0, 0] };

function buildChassis() {
  const k = new Kit();
  k.shade = (x, y) => 0.55 + 0.45 * saturate(y / 0.35);
  k.mirror(() => {
    // 궤도: 윤곽은 Z-Y 평면, 두께는 X 방향
    k.at({ p: [0.36, 0.18, 0], r: [-Math.PI / 2, 0, -Math.PI / 2] }, () => k.use(TRACK).prism(stadium(1.06, 0.35, 7), -0.115, 0.115, { c: 0.025, smooth: true, crease: 0.9 }));
    for (const z of [-0.34, 0, 0.34]) k.at({ p: [0.36, 0.17, z], ...alongX }, () => k.use(STEEL).cyl(z ? 0.105 : 0.085, 0.1, 0.135, 14, 0.015));
    // 흙받이
    k.use(IVORY).at({ p: [0.37, 0.395, 0] }, () => k.box(0.27, 0.05, 0.72, 0.018));
    for (const s of [-1, 1]) k.at({ p: [0.37, 0.355, s * 0.44], r: [s * 0.5, 0, 0] }, () => k.box(0.27, 0.045, 0.22, 0.016));
    k.use(COAL).at({ p: [0.37, 0.424, 0] }, () => k.box(0.17, 0.014, 0.4, 0.004));
    // 전조등
    k.use(JOINT).at({ p: [0.17, 0.3, 0.43], ...alongZ }, () => k.cyl(0.065, -0.05, 0.05, 14, 0.012));
    k.use(LAMP).at({ p: [0.17, 0.3, 0.482], ...alongZ }, () => k.cyl(0.045, -0.006, 0.01, 12, 0.003));
    // 견인 고리
    k.use(STEEL).at({ p: [0.12, 0.2, -0.46] }, () => k.box(0.05, 0.1, 0.09, 0.012));
  });
  k.use(COAL).at({ p: [0, 0.25, 0] }, () => k.prism(roundRect(0.5, 0.82, 0.08), -0.1, 0.13, { c: 0.03, smooth: true }));
  k.use(IVORY_DIM).at({ p: [0, 0.3, 0.37], r: [0.5, 0, 0] }, () => k.box(0.3, 0.16, 0.05, 0.015));
  k.use(JOINT).cyl(0.23, 0.36, HIP + 0.01, 24, 0.02);
  k.use(STEEL).ring(0.225, 0.262, 0.4, 0.435, 24, 0.008);
  return k.build();
}

function buildTorso() {
  const k = new Kit();
  k.shade = (x, y) => 0.68 + 0.32 * saturate((y - 0.0) / 0.4);
  k.use(COAL).prism(roundRect(0.44, 0.38, 0.1), 0, 0.16, { c: 0.02, smooth: true });
  // 몸통: 위로 갈수록 살짝 좁아지는 둥근 상자
  k.use(IVORY).prism(roundRect(0.6, 0.54, 0.15, 5), 0.13, 0.6, { c: 0.05, taper: 0.035, smooth: true });
  // 허리띠 홈
  k.use(COAL).prism(roundRect(0.612, 0.552, 0.156, 5), 0.21, 0.245, { c: 0.006, smooth: true });
  // 가슴 계기판
  k.use(GLASS).at({ p: [0, 0.4, 0.262], r: [-0.06, 0, 0] }, () => k.box(0.34, 0.2, 0.05, 0.02));
  k.use(CYAN).at({ p: [-0.07, 0.43, 0.289], r: [-0.06, 0, 0] }, () => k.box(0.13, 0.03, 0.01, 0.003));
  k.use(CYAN_SOFT).at({ p: [-0.09, 0.375, 0.292], r: [-0.06, 0, 0] }, () => k.box(0.09, 0.02, 0.01, 0.003));
  k.use(CYAN).at({ p: [0.095, 0.405, 0.291], r: [Math.PI / 2 - 0.06, 0, 0] }, () => k.cyl(0.04, -0.006, 0.006, 16, 0.002));
  k.use(STEEL);
  for (const [x, y] of [[-0.21, 0.5], [0.21, 0.5], [-0.215, 0.3], [0.215, 0.3]]) k.at({ p: [x, y, 0.262], ...alongZ }, () => k.cyl(0.018, -0.01, 0.012, 8, 0.004));
  // 어깨 관절과 덮개
  for (const s of [-1, 1]) {
    k.use(JOINT).at({ p: [s * 0.35, 0.4, 0], ...alongX }, () => k.cyl(0.115, -0.09, 0.09, 18, 0.02));
    k.use(IVORY).at({ p: [s * 0.41, 0.505, 0], r: [0, 0, s * -0.22] }, () => k.prism(roundRect(0.23, 0.34, 0.07, 4), -0.045, 0.05, { c: 0.03, taper: 0.02, smooth: true }));
    k.use(COAL).at({ p: [s * 0.425, 0.562, 0], r: [0, 0, s * -0.22] }, () => k.box(0.05, 0.012, 0.22, 0.004));
  }
  // 목 고리
  k.use(COAL).cyl(0.17, 0.585, 0.65, 22, 0.015);
  k.use(CYAN_SOFT).ring(0.172, 0.187, 0.605, 0.628, 28, 0.004);

  // 등짐: 추진기 두 개와 산소통
  k.use(COAL).at({ p: [0, 0.36, -0.36] }, () => k.prism(roundRect(0.46, 0.22, 0.06, 4), -0.2, 0.22, { c: 0.03, smooth: true }));
  k.use(IVORY_DIM).at({ p: [0, 0.585, -0.35] }, () => k.box(0.4, 0.05, 0.17, 0.018));
  k.use(CYAN).at({ p: [0, 0.615, -0.35] }, () => k.box(0.2, 0.014, 0.05, 0.004));
  k.use(STEEL).at({ p: [0, 0.5, -0.5], ...alongX }, () => k.cyl(0.07, -0.17, 0.17, 16, 0.025));
  k.use(COAL);
  for (const s of [-1, 1]) k.at({ p: [s * 0.09, 0.5, -0.5], ...alongX }, () => k.cyl(0.077, -0.018, 0.018, 16, 0.004));
  for (const s of [-1, 1]) {
    k.at({ p: [s * 0.15, 0.27, -0.47], r: [-0.95, 0, 0] }, () => {
      k.use(JOINT).cyl(0.07, -0.07, 0.07, 16, 0.012, 0.055);
      k.use(CYAN).cyl(0.05, -0.074, -0.066, 14, 0.002);
    });
  }
  // 등짐에서 총으로 가는 호스
  k.use(JOINT).tube(
    [
      [-0.2, 0.42, -0.42],
      [-0.42, 0.3, -0.36],
      [-0.52, 0.28, -0.08],
      [-0.42, 0.33, 0.12],
    ],
    0.03,
    8,
    14,
  );

  // 왼팔(+X): 집게손
  k.use(JOINT).at({ p: [0.44, 0.31, 0.04], r: [-0.5, 0, 0] }, () => k.cyl(0.062, -0.14, 0.12, 12, 0.012));
  k.use(IVORY).at({ p: [0.45, 0.21, 0.27], r: [0.12, -0.12, 0] }, () => k.prism(roundRect(0.17, 0.36, 0.05, 4), -0.085, 0.085, { c: 0.028, smooth: true }));
  k.use(COAL).at({ p: [0.43, 0.21, 0.27], r: [0.12, -0.12, 0] }, () => k.box(0.19, 0.06, 0.2, 0.012));
  k.at({ p: [0.425, 0.19, 0.47], r: [0.12, -0.12, 0] }, () => {
    k.use(STEEL).at(alongZ, () => k.cyl(0.055, -0.03, 0.05, 14, 0.012));
    for (let i = 0; i < 3; i++) {
      k.at({ r: [0, 0, (i / 3) * TAU + 0.5] }, () => {
        k.use(STEEL).at({ p: [0, 0.055, 0.08], r: [-0.5, 0, 0] }, () => k.box(0.045, 0.03, 0.12, 0.01));
        k.at({ p: [0, 0.065, 0.165], r: [0.45, 0, 0] }, () => k.box(0.04, 0.026, 0.1, 0.009));
      });
    }
  });
  return k.build();
}

function buildHead() {
  const k = new Kit();
  k.shade = (x, y) => 0.7 + 0.3 * saturate(y / 0.2);
  k.use(IVORY).prism(roundRect(0.47, 0.4, 0.14, 5), 0.0, 0.3, { c: 0.055, taper: 0.03, smooth: true });
  // 얼굴: 검은 유리 + 시안 눈
  k.use(GLASS).at({ p: [0, 0.15, 0.172], r: [-0.1, 0, 0] }, () => k.prism(roundRect(0.4, 0.09, 0.04, 4), -0.09, 0.09, { c: 0.02, smooth: true }));
  k.use(CYAN);
  for (const s of [-1, 1]) k.at({ p: [s * 0.088, 0.156, 0.214], r: [-0.1, 0, 0] }, () => k.box(0.066, 0.098, 0.022, 0.01));
  // 이마 챙과 정수리 띠(위에서 봐도 앞이 어디인지 보이게)
  k.use(COAL).at({ p: [0, 0.256, 0.17], r: [0.1, 0, 0] }, () => k.box(0.42, 0.03, 0.12, 0.01));
  k.use(CYAN).at({ p: [0, 0.304, 0.09] }, () => k.box(0.2, 0.012, 0.035, 0.004));
  k.use(COAL).at({ p: [0, 0.302, -0.05] }, () => k.box(0.12, 0.014, 0.16, 0.004));
  for (const s of [-1, 1]) {
    k.use(COAL).at({ p: [s * 0.238, 0.14, 0.0], ...alongX }, () => k.cyl(0.075, -0.03, 0.03, 18, 0.012));
    k.use(STEEL).at({ p: [s * 0.262, 0.14, 0.0], ...alongX }, () => k.cyl(0.036, -0.018, 0.018, 12, 0.006));
  }
  return k.build();
}

function buildAntenna() {
  const k = new Kit();
  k.use(JOINT).cyl(0.026, 0, 0.05, 10, 0.006);
  k.use(STEEL).cyl(0.008, 0.04, 0.34, 6, 0.002);
  k.use(CYAN).at({ p: [0, 0.35, 0] }, () => k.sphere(0.024, 10, 6));
  return k.build();
}

/** 플라스마 리벳 건(오른팔 = 로컬 -X). 원점은 어깨이고, 총열 끝은 CONFIG.weapon.muzzleForward에 맞췄습니다. */
function buildGun() {
  const k = new Kit();
  k.shade = (x, y) => 0.75 + 0.25 * saturate((y + 0.1) / 0.2);
  const y = 0;
  k.use(JOINT).at({ p: [0, y - 0.01, 0.02], ...alongZ }, () => k.cyl(0.07, -0.1, 0.14, 14, 0.012));
  k.use(COAL).at({ p: [0, y, 0.33] }, () => k.box(0.17, 0.2, 0.46, 0.035));
  k.use(IVORY).at({ p: [0, y + 0.095, 0.31] }, () => k.box(0.19, 0.06, 0.4, 0.022));
  k.use(COAL).at({ p: [0, y + 0.13, 0.3] }, () => k.box(0.05, 0.03, 0.34, 0.008));
  // 에너지 셀 창
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) k.use(CYAN).at({ p: [s * 0.088, y + 0.005, 0.2 + i * 0.1] }, () => k.box(0.012, 0.07, 0.05, 0.004));
  k.use(STEEL).at({ p: [0, y - 0.13, 0.36] }, () => k.box(0.08, 0.1, 0.16, 0.02));
  // 총열
  k.at({ p: [0, y, 0], ...alongZ }, () => {
    k.use(STEEL).cyl(0.045, 0.54, 0.94, 16, 0.006);
    k.use(COAL).cyl(0.074, 0.55, 0.62, 16, 0.012);
    k.use(COAL).ring(0.046, 0.078, 0.9, 1.0, 16, 0.012);
    k.use(CYAN).ring(0.05, 0.064, 0.86, 0.892, 16, 0.004);
    k.use(CYAN_SOFT).cyl(0.044, 0.9, 0.935, 14, 0.004);
  });
  for (const s of [-1, 1]) k.use(COAL).at({ p: [s * 0.05, y - 0.045, 0.74] }, () => k.box(0.022, 0.022, 0.3, 0.005));
  return k.build();
}

export class Robot {
  constructor(scene) {
    this.group = new THREE.Group();
    this.group.name = 'robot';
    this.mat = hullMaterial({ tread: true, rim: [0.1, 0.17, 0.22], rimPower: 2.6, grime: 0.55 });
    const mesh = (geometry) => {
      const m = new THREE.Mesh(geometry, this.mat);
      m.castShadow = m.receiveShadow = true;
      return m;
    };
    this.chassis = mesh(buildChassis());
    this.upper = new THREE.Group();
    this.upper.position.y = HIP;
    this.upper.rotation.order = 'YXZ';
    this.torso = mesh(buildTorso());
    this.headPivot = new THREE.Group();
    this.headPivot.position.set(0, 0.63, 0.01);
    this.head = mesh(buildHead());
    this.antenna = mesh(buildAntenna());
    this.antenna.position.set(0.15, 0.28, -0.12);
    this.gun = mesh(buildGun());
    this.gun.position.set(GUN.x, GUN.y, 0);
    this.headPivot.add(this.head, this.antenna);
    this.upper.add(this.torso, this.headPivot, this.gun);
    this.group.add(this.chassis, this.upper);
    scene.add(this.group);

    this.ghosts = this.createGhosts(scene);
    this.reset();
  }

  /** 대시 잔상: 로봇 전체 윤곽을 시안 홀로그램으로 남깁니다(인스턴스 8개 재사용). */
  createGhosts(scene) {
    const parts = [
      [this.chassis.geometry, 0, 0, 0],
      [this.torso.geometry, 0, HIP, 0],
      [this.head.geometry, 0, HIP + 0.63, 0.01],
      [this.gun.geometry, GUN.x, HIP + GUN.y, 0],
    ];
    const pos = [];
    const nor = [];
    for (const [g, x, y, z] of parts) {
      const p = g.attributes.position.array;
      for (let i = 0; i < p.length; i += 3) pos.push(p[i] + x, p[i + 1] + y, p[i + 2] + z);
      nor.push(...g.attributes.normal.array);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: shared.uTime },
      vertexShader: /* glsl */ `
        varying vec3 vN; varying vec3 vV; varying float vY; varying float vK;
        void main() {
          vec4 w = instanceMatrix * vec4( position, 1.0 );
          vK = instanceColor.r;
          vY = w.y;
          vec4 mv = viewMatrix * w;
          vN = mat3( viewMatrix ) * mat3( instanceMatrix ) * normal;
          vV = - mv.xyz;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        varying vec3 vN; varying vec3 vV; varying float vY; varying float vK;
        void main() {
          if ( vK <= 0.001 ) discard;
          float f = 1.0 - abs( dot( normalize( vN ), normalize( vV ) ) );
          f = clamp( f, 0.0, 1.0 );
          float scan = 0.75 + 0.25 * step( 0.5, fract( vY * 14.0 - uTime * 3.0 ) );
          vec3 c = vec3( 0.05, 0.62, 0.9 ) * ( 0.10 + 1.5 * f * f ) * scan;
          gl_FragColor = vec4( c * vK, 1.0 );
        }`,
    });
    const mesh = new THREE.InstancedMesh(geo, mat, 8);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(24), 3);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.renderOrder = 5;
    mesh.visible = false;
    scene.add(mesh);
    this.ghostLife = new Float32Array(8);
    return mesh;
  }

  reset() {
    this.bodyYaw = Math.PI;
    this.lastX = 0;
    this.lastZ = 0;
    this.recoil = 0;
    this.recoilV = 0;
    this.leanX = 0;
    this.leanZ = 0;
    this.leanVX = 0;
    this.leanVZ = 0;
    this.pvx = 0;
    this.pvz = 0;
    this.sag = 0;
    this.hit = 0;
    this.ghostNext = 0;
    this.ghostTimer = 0;
    this.eye = 1;
    this.first = true;
    this.t = 0;
    this.ghostLife.fill(0);
    this.ghosts.visible = false;
  }

  fire() {
    this.recoilV -= 2.6;
  }

  hurt() {
    this.hit = 0.09;
  }

  dropGhost(x, z, yaw) {
    const i = this.ghostNext++ % 8;
    this.ghostLife[i] = 1;
    _m.makeRotationY(yaw).setPosition(x, 0, z);
    this.ghosts.setMatrixAt(i, _m);
    this.ghosts.instanceMatrix.needsUpdate = true;
  }

  update(dt, player, { idle = false } = {}) {
    this.t += dt;
    const p = player;
    if (this.first) {
      this.first = false;
      this.lastX = p.x;
      this.lastZ = p.z;
      this.bodyYaw = p.aim;
    }
    const dx = p.x - this.lastX;
    const dz = p.z - this.lastZ;
    this.lastX = p.x;
    this.lastZ = p.z;
    this.group.position.set(p.x, 0, p.z);

    // 하체: 이동 방향으로 돌되, 후진이 더 가까우면 뒤로 굴러갑니다.
    const moved = Math.hypot(dx, dz);
    if (moved > 1e-4 && dt > 0 && moved / dt > 0.4) {
      const dir = Math.atan2(dx, dz);
      const back = Math.abs(angleDiff(this.bodyYaw, dir)) > Math.PI / 2;
      const target = back ? dir + Math.PI : dir;
      const turn = angleDiff(this.bodyYaw, target) * (1 - Math.exp(-14 * dt));
      this.bodyYaw += turn;
      const along = dx * Math.sin(this.bodyYaw) + dz * Math.cos(this.bodyYaw);
      const tread = this.mat.userData.u.uTread.value;
      tread.x = (tread.x - along + turn * 0.36) % 100;
      tread.y = (tread.y - along - turn * 0.36) % 100;
    }
    this.chassis.rotation.y = this.bodyYaw;
    this.upper.rotation.y = p.aim;

    // 상체 기울기: 가속도에 끌려가는 스프링
    if (dt > 0) {
      const ax = clamp((p.vx - this.pvx) / dt, -90, 90);
      const az = clamp((p.vz - this.pvz) / dt, -90, 90);
      this.pvx = p.vx;
      this.pvz = p.vz;
      const n = Math.max(1, Math.ceil(dt / (1 / 120)));
      const h = dt / n;
      for (let i = 0; i < n; i++) {
        this.leanVX += (-this.leanX * 190 - this.leanVX * 15 - ax * 0.17) * h;
        this.leanVZ += (-this.leanZ * 190 - this.leanVZ * 15 - az * 0.17) * h;
        this.leanX += this.leanVX * h;
        this.leanZ += this.leanVZ * h;
        this.recoilV += (-this.recoil * 900 - this.recoilV * 38) * h;
        this.recoil += this.recoilV * h;
      }
    }
    const s = Math.sin(p.aim);
    const c = Math.cos(p.aim);
    const lean = 0.055;
    const lx = clamp(this.leanX + p.vx * 0.045, -3, 3);
    const lz = clamp(this.leanZ + p.vz * 0.045, -3, 3);
    const fwd = lx * s + lz * c;
    const side = lx * c - lz * s;
    this.sag = damp(this.sag, p.alive ? 0 : 1, 3.2, dt);
    const breathe = Math.sin(this.t * 2.2) * 0.008;
    this.upper.rotation.x = fwd * lean + this.sag * 0.42;
    this.upper.rotation.z = -side * lean + this.sag * 0.16;
    this.upper.position.y = HIP + breathe * (p.alive ? 1 : 0) - this.sag * 0.07 + Math.abs(this.recoil) * 0.1;

    this.gun.position.z = clamp(this.recoil, -0.16, 0.05);
    this.gun.rotation.x = this.recoil * 0.5 + this.sag * 0.5;

    // 머리: 시작 화면에서는 두리번거리고, 플레이 중에는 커서를 조금 먼저 봅니다.
    const look = idle ? Math.sin(this.t * 0.7) * 0.34 + Math.sin(this.t * 1.9) * 0.05 : Math.sin(this.t * 1.3) * 0.03;
    this.headPivot.rotation.y = damp(this.headPivot.rotation.y, look, 5, dt);
    this.headPivot.rotation.x = damp(this.headPivot.rotation.x, (idle ? Math.sin(this.t * 0.9 + 1) * 0.05 : 0) - fwd * 0.03 + this.sag * 0.45, 9, dt);
    this.headPivot.rotation.z = this.sag * -0.2;
    this.antenna.rotation.x = -fwd * 0.16 + Math.sin(this.t * 3.1) * 0.03;
    this.antenna.rotation.z = side * 0.16 + Math.cos(this.t * 2.7) * 0.03;

    // 불빛과 피격 표현
    if (this.hit > 0) this.hit -= dt;
    const fx = this.mat.userData.fx;
    fx.x = this.hit > 0 ? 0.85 : 0;
    const flicker = p.alive ? 1 : Math.max(0, 0.9 - this.sag) * (Math.sin(this.t * 60) > 0 ? 1 : 0.2);
    const blinkEye = p.alive && idle && this.t % 3.7 < 0.12 ? 0.15 : 1;
    this.eye = flicker * blinkEye;
    fx.y = this.eye;
    fx.w = this.sag * 0.35;
    const invuln = p.alive && p.invuln > 0;
    this.mat.userData.u.uBlink.value = invuln && Math.floor(p.invuln * 14) % 2 === 0 ? 1 : 0;

    // 잔상
    if (p.dashT > 0) {
      this.ghostTimer -= dt;
      if (this.ghostTimer <= 0) {
        this.ghostTimer = 0.024;
        this.dropGhost(p.x, p.z, p.aim);
      }
    } else this.ghostTimer = 0;
    let any = false;
    for (let i = 0; i < 8; i++) {
      if (this.ghostLife[i] > 0) {
        this.ghostLife[i] = Math.max(0, this.ghostLife[i] - dt * 3.6);
        any = true;
      }
      const k = this.ghostLife[i];
      this.ghosts.instanceColor.setX(i, k * k * 0.9);
    }
    this.ghosts.visible = any;
    if (any) this.ghosts.instanceColor.needsUpdate = true;
  }
}

const _m = new THREE.Matrix4();
