// 보스 "관제 코어"의 겉모습. 꽃잎 장갑 여섯 장이 닫혀 있으면 피해가 거의 안 들어가고, 열리면 핵이 드러납니다.

import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { TAU, clamp, damp, lerp, saturate } from '../util.js';
import { Kit, paint } from './kit.js';
import { hullMaterial, shared } from './materials.js';

const HULL = paint('#565d66', 0.42, 0.55);
const HULL_2 = paint('#3b4148', 0.48, 0.55);
const DARK = paint('#1d2024', 0.6, 0.45);
const BLACK = paint('#0d0e10', 0.55, 0.35);
const STEEL = paint('#8d949c', 0.32, 0.9);
const CRIMSON = paint('#8b1a12', 0.48, 0.1);
const RED = paint('#ff2412', 0.4, 0, 2.6);
const RED_SOFT = paint('#ff2412', 0.4, 0, 1.3);
const PETALS = 6;
const HINGE_R = 1.34;
const HINGE_Y = 0.98;

function buildBase() {
  const k = new Kit();
  k.shade = (x, y) => 0.5 + 0.5 * saturate((y - 0.2) / 0.6);
  // 아래 치마: 바깥으로 벌어진 두꺼운 원반
  k.use(HULL_2).lathe([[0, 0.3], [0.9, 0.3], [1.2, 0.36], [1.62, 0.52], [1.72, 0.6], [1.72, 0.72], [1.6, 0.8], [1.3, 0.86], [0, 0.86]], 48, { crease: 0.5 });
  k.use(RED).ring(1.06, 1.16, 0.3, 0.345, 40, 0.01);
  k.use(DARK).cyl(0.82, 0.18, 0.32, 32, 0.05, 0.9);
  k.use(RED_SOFT).cyl(0.6, 0.168, 0.182, 28, 0.004);
  for (let i = 0; i < PETALS; i++) {
    k.at({ r: [0, ((i + 0.5) / PETALS) * TAU, 0] }, () => {
      // 꽃잎 사이의 버팀대
      k.use(DARK).at({ p: [0, 0.9, 1.3] }, () => k.box(0.16, 0.26, 0.24, 0.03));
      k.use(STEEL).at({ p: [0, 1.03, 1.3] }, () => k.box(0.1, 0.05, 0.16, 0.015));
      k.use(CRIMSON).at({ p: [0, 0.69, 1.7] }, () => k.box(0.42, 0.13, 0.12, 0.03));
    });
    k.at({ r: [0, (i / PETALS) * TAU, 0] }, () => {
      k.use(STEEL).at({ p: [0, 0.93, 1.32], r: [0, 0, Math.PI / 2] }, () => k.cyl(0.055, -0.3, 0.3, 12, 0.012));
    });
  }
  // 핵 받침
  k.use(BLACK).lathe([[0, 0.84], [1.06, 0.84], [1.02, 1.0], [0.82, 1.08], [0, 1.08]], 40, { crease: 0.6 });
  k.use(RED_SOFT).ring(0.9, 0.96, 1.03, 1.06, 40, 0.004);
  return k.build();
}

/** 탄막 발사구가 달린 회전 고리 */
function buildEmitter() {
  const k = new Kit();
  k.shade = (x, y) => 0.62 + 0.38 * saturate((y + 0.1) / 0.25);
  k.use(HULL).ring(1.6, 1.86, -0.12, 0.1, 60, 0.035);
  k.use(DARK).ring(1.64, 1.82, 0.08, 0.125, 60, 0.01);
  const n = CONFIG.boss.barrage.count[0];
  for (let i = 0; i < n; i++) {
    k.at({ r: [0, (i / n) * TAU, 0] }, () => {
      k.use(DARK).at({ p: [0, 0, 1.88] }, () => k.box(0.17, 0.17, 0.16, 0.03));
      k.use(RED).at({ p: [0, 0, 1.965] }, () => k.box(0.085, 0.085, 0.02, 0.006));
      if (i % 3 === 0) k.use(CRIMSON).at({ p: [0, 0.115, 1.73] }, () => k.box(0.3, 0.04, 0.2, 0.012));
      else k.use(RED).at({ p: [0, 0.13, 1.73] }, () => k.box(0.05, 0.014, 0.1, 0.004));
    });
  }
  return k.build();
}

/** 장갑 꽃잎 한 장. 원점 = 경첩, +Z가 바깥쪽 */
function buildPetal() {
  const k = new Kit();
  // 닫힌 상태의 돔 단면(경첩 기준 좌표). 바깥선과 안쪽선을 이어 두께를 만듭니다.
  const R = (r, y) => [r, y - HINGE_Y];
  const outer = [R(1.36, 1.0), R(1.33, 1.34), R(1.14, 1.72), R(0.82, 2.0), R(0.42, 2.14), R(0.2, 2.16)];
  const inner = [R(0.2, 2.06), R(0.4, 2.03), R(0.76, 1.9), R(1.04, 1.64), R(1.2, 1.3), R(1.22, 1.0)];
  const half = (27.2 * Math.PI) / 180;
  k.at({ p: [0, 0, -HINGE_R] }, () => {
    k.shade = null;
    k.use(HULL).lathe([...outer, ...inner], 7, { start: -half, length: half * 2, closed: true, crease: 0.75 });
    // 등줄기와 띠
    const rib = [[1.35, 1.12], [1.18, 1.66], [0.86, 1.95], [0.5, 2.1]];
    for (let i = 0; i < rib.length - 1; i++) {
      const [r0, y0] = rib[i];
      const [r1, y1] = rib[i + 1];
      const len = Math.hypot(r1 - r0, y1 - y0);
      const a = Math.atan2(r0 - r1, y1 - y0);
      k.use(HULL_2).at({ p: [0, (y0 + y1) / 2 - HINGE_Y, (r0 + r1) / 2 + 0.02], r: [-a, 0, 0] }, () => k.box(0.2, len + 0.03, 0.09, 0.025));
      if (i === 1) k.use(RED_SOFT).at({ p: [0, (y0 + y1) / 2 - HINGE_Y, (r0 + r1) / 2 + 0.02], r: [-a, 0, 0] }, () => k.box(0.05, len * 0.7, 0.104, 0.006));
    }
    const strip = (t0, t1, p) => {
      const at = (t) => {
        const i = Math.min(outer.length - 2, Math.floor(t));
        const f = t - i;
        return [outer[i][0] + (outer[i + 1][0] - outer[i][0]) * f, outer[i][1] + (outer[i + 1][1] - outer[i][1]) * f];
      };
      const a = at(t0);
      const b = at(t1);
      const n = [b[1] - a[1], a[0] - b[0]];
      const l = Math.hypot(...n);
      const o = [(n[0] / l) * 0.022, (n[1] / l) * 0.022];
      k.use(p).lathe([a, [a[0] + o[0], a[1] + o[1]], [b[0] + o[0], b[1] + o[1]], b], 7, { start: -half * 0.96, length: half * 1.92, closed: true, crease: 0.3 });
    };
    strip(0.35, 0.72, CRIMSON);
    strip(3.25, 3.6, CRIMSON);
    // 안쪽 면의 배선 불빛: 열렸을 때만 보임
    for (const s of [-1, 0, 1]) {
      k.at({ r: [0, s * 0.26, 0] }, () => {
        k.use(RED_SOFT).at({ p: [0, 1.46 - HINGE_Y, 1.09], r: [-0.42, 0, 0] }, () => k.box(0.03, 0.46, 0.03, 0.006));
      });
    }
  });
  return k.build();
}

const CORE_FRAG = /* glsl */ `
  uniform float uTime; uniform float uOpen; uniform float uCharge; uniform float uPhase; uniform float uFlash; uniform float uDead;
  uniform vec3 uLook; uniform sampler2D uNoise;
  varying vec3 vN; varying vec3 vV;
  void main() {
    vec3 n = normalize( vN );
    float d = acos( clamp( dot( n, normalize( uLook ) ), - 1.0, 1.0 ) );
    float a = atan( n.x, n.z );
    float fiber = texture2D( uNoise, vec2( a * 0.95, d * 0.35 - uTime * 0.05 ) ).g;
    float cell = texture2D( uNoise, n.xz * 0.42 + uTime * 0.02 ).b;
    vec3 hot = mix( vec3( 1.0, 0.09, 0.05 ), vec3( 1.0, 0.05, 0.22 ), uPhase );
    // 흰자(검은 유리) - 홍채 - 동공
    float pupil = 0.13 + 0.05 * sin( uTime * 2.3 ) * ( 1.0 - uCharge ) - 0.07 * uCharge;
    float iris = smoothstep( 0.66, 0.60, d ) * smoothstep( pupil - 0.02, pupil + 0.03, d );
    vec3 col = vec3( 0.012, 0.010, 0.014 );
    col += hot * smoothstep( 0.5, 0.95, cell ) * ( 0.08 + 0.22 * uOpen );
    col += hot * iris * ( 0.25 + 1.15 * fiber * fiber ) * ( 0.75 + 0.55 * uOpen + 1.1 * uCharge );
    col += hot * smoothstep( 0.05, 0.0, abs( d - 0.70 ) ) * ( 1.0 + 0.8 * uOpen + 1.2 * uCharge );
    col += vec3( 1.0, 0.55, 0.42 ) * smoothstep( pupil, pupil - 0.05, d ) * ( 1.1 + 0.9 * uOpen + 2.4 * uCharge );
    float rim = pow( clamp( 1.0 - dot( n, normalize( vV ) ), 0.0, 1.0 ), 2.6 );
    col += hot * rim * ( 0.3 + 0.35 * uOpen );
    col *= 1.0 - uDead;
    col = mix( col, vec3( 2.4 ), uFlash );
    gl_FragColor = vec4( col, 1.0 );
  }`;

export class BossView {
  constructor(scene) {
    this.group = new THREE.Group();
    this.group.name = 'boss';
    this.group.visible = false;
    this.mat = hullMaterial({ rim: [0.32, 0.06, 0.045], rimPower: 2.5, grime: 0.8 });
    this.ringMat = hullMaterial({ rim: [0.2, 0.04, 0.03], rimPower: 2.5, grime: 0.7 });
    const add = (geometry, mat, parent = this.tilt) => {
      const m = new THREE.Mesh(geometry, mat);
      m.castShadow = m.receiveShadow = true;
      parent.add(m);
      return m;
    };
    this.tilt = new THREE.Group();
    this.group.add(this.tilt);
    this.base = add(buildBase(), this.mat);
    this.emitter = add(buildEmitter(), this.ringMat);
    this.emitter.position.y = 0.66;
    this.core = new THREE.Mesh(
      new THREE.SphereGeometry(0.82, 48, 28),
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: shared.uTime,
          uNoise: shared.uNoise,
          uOpen: { value: 0 },
          uCharge: { value: 0 },
          uPhase: { value: 0 },
          uFlash: { value: 0 },
          uDead: { value: 0 },
          uLook: { value: new THREE.Vector3(0, 0.6, 1) },
        },
        vertexShader: /* glsl */ `
          varying vec3 vN; varying vec3 vV;
          void main() {
            vec4 w = modelMatrix * vec4( position, 1.0 );
            vN = normalize( mat3( modelMatrix ) * normal );
            vV = cameraPosition - w.xyz;
            gl_Position = projectionMatrix * viewMatrix * w;
          }`,
        fragmentShader: CORE_FRAG,
      }),
    );
    this.core.position.y = 1.22;
    this.tilt.add(this.core);
    const petal = buildPetal();
    this.petals = Array.from({ length: PETALS }, (_, i) => {
      const pivot = new THREE.Group();
      const a = (i / PETALS) * TAU;
      pivot.position.set(Math.sin(a) * HINGE_R, HINGE_Y, Math.cos(a) * HINGE_R);
      pivot.rotation.y = a;
      const hinge = new THREE.Group();
      pivot.add(hinge);
      add(petal, this.mat, hinge);
      this.tilt.add(pivot);
      return hinge;
    });
    scene.add(this.group);
    this.reset();
  }

  reset() {
    this.group.visible = false;
    this.spin = 0;
    this.spinV = 0.4;
    this.t = 0;
    this.pitch = 0;
    this.roll = 0;
    this.kick = 0;
    this.glow = 1;
    this.look = new THREE.Vector3(0, 0.6, 1);
  }

  /** 발사·충돌 순간의 반동 */
  punch(amount = 1) {
    this.kick = Math.max(this.kick, amount);
  }

  update(dt, boss, player) {
    this.group.visible = boss.active;
    if (!boss.active) return;
    this.t += dt;
    const g = this.group;
    const dying = boss.state === 'dying';
    const hover = Math.sin(this.t * 1.9) * 0.05;
    const drop = dying ? Math.min(1, boss.t / 1.4) ** 2 * 0.3 : 0;
    this.kick = damp(this.kick, 0, 9, dt);
    g.position.set(boss.x, hover - drop - this.kick * 0.12, boss.z);
    if (dying) {
      g.position.x += Math.sin(this.t * 71) * 0.05;
      g.position.z += Math.cos(this.t * 83) * 0.05;
    }
    g.rotation.y = boss.yaw;

    // 이동·돌진에 따라 기웁니다.
    const s = Math.sin(boss.yaw);
    const c = Math.cos(boss.yaw);
    const charging = boss.state === 'chargeTell';
    const fwd = clamp(boss.vx * s + boss.vz * c, -20, 20);
    const side = clamp(boss.vx * c - boss.vz * s, -8, 8);
    this.pitch = damp(this.pitch, fwd * 0.016 - (charging ? boss.charge * 0.2 : 0) + (dying ? 0.1 : 0), 8, dt);
    this.roll = damp(this.roll, -side * 0.03, 8, dt);
    this.tilt.rotation.x = this.pitch;
    this.tilt.rotation.z = this.roll;

    // 발사 고리: 탄막 예고 때 빨라지고, 돌진 예고 때는 멈춥니다.
    const barrage = boss.state === 'barrageTell' || boss.state === 'barrage';
    const target = barrage ? 5.5 : charging || boss.state === 'charge' ? 0 : dying ? 9 : 0.5 + boss.phase * 0.5;
    this.spinV = damp(this.spinV, target, 4, dt);
    this.spin += this.spinV * dt;
    this.emitter.rotation.y = this.spin;

    // 꽃잎: 열림 정도에 약간의 시차를 줍니다. 소환 예고 때는 반쯤 벌어집니다.
    const summon = boss.state === 'summonTell' ? boss.charge * 0.45 : 0;
    const shiver = boss.state !== 'open' && boss.charge > 0 ? Math.sin(this.t * 55) * 0.012 * boss.charge : 0;
    this.petals.forEach((h, i) => {
      const o = saturate(Math.max(boss.open, summon) * 1.18 - (i % 3) * 0.06);
      const e = o * o * (3 - 2 * o);
      h.rotation.x = e * 1.32 + shiver + (dying ? Math.sin(this.t * 40 + i) * 0.05 : 0);
    });

    // 핵의 시선
    const dx = player.x - boss.x;
    const dz = player.z - boss.z;
    const d = Math.hypot(dx, dz) || 1;
    _look.set(dx / d, 0.95, dz / d).normalize();
    this.look.lerp(_look, 1 - Math.exp(-7 * dt)).normalize();
    const u = this.core.material.uniforms;
    u.uLook.value.copy(this.look);
    u.uOpen.value = boss.open;
    u.uCharge.value = boss.charge;
    u.uPhase.value = damp(u.uPhase.value, boss.phase, 3, dt);
    const hit = boss.flash / CONFIG.feel.flash; // 1 → 0으로 빠르게 가라앉음
    u.uFlash.value = boss.vulnerable ? 0.8 * hit : 0;
    u.uDead.value = dying ? saturate((boss.t - 1.1) / 0.4) : 0;

    const fx = this.mat.userData.fx;
    const flash = hit * (boss.vulnerable ? 0.14 : 0.035);
    const pulse = boss.phase ? 0.35 * Math.sin(this.t * 9) : 0;
    this.glow = damp(this.glow, 0.8 + boss.charge * 1.6 + boss.phase * 0.5 + boss.open * 0.4, 8, dt);
    fx.set(flash, this.glow + pulse, 0, 0);
    this.ringMat.userData.fx.set(flash, this.glow * (barrage ? lerp(1, 2.1, barrage ? boss.charge : 0) : 0.8) + pulse, 0, 0);
  }
}

const _look = new THREE.Vector3();
