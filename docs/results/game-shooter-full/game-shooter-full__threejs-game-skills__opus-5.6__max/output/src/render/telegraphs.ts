import * as THREE from 'three';
import { CFG } from '../sim/config.ts';
import type { Sim } from '../sim/sim.ts';
import { Kind } from '../sim/types.ts';
import { HOVER, upload } from './drones.ts';
import { C } from './palette.ts';
import { dynamicAttr, quadInstances } from './shots.ts';

const MAX_LINES = 16;
const MAX_MARKS = 8;

const additive = {
  transparent: true,
  depthWrite: false,
  toneMapped: false,
  side: THREE.DoubleSide,
  blending: THREE.AdditiveBlending,
} as const;

/**
 * 공격 예고. 전부 붉은색이고, 주황색 탄이 날아오기 전에 반드시 먼저 나온다.
 * 저격 조준선 · 보스 돌진 경로 · 탄막 충전 고리 · 소환 지점
 */
export class Telegraphs {
  readonly group = new THREE.Group();

  private readonly lineA = dynamicAttr(MAX_LINES, 4);
  private readonly lineB = dynamicAttr(MAX_LINES, 4);
  private readonly lineGeo: THREE.InstancedBufferGeometry;
  private readonly lineMaterial: THREE.ShaderMaterial;
  private readonly lane: THREE.Mesh;
  private readonly laneMaterial: THREE.ShaderMaterial;
  private readonly barrage: THREE.Mesh;
  private readonly barrageMaterial: THREE.ShaderMaterial;
  private readonly markA = dynamicAttr(MAX_MARKS, 4);
  private readonly markGeo: THREE.InstancedBufferGeometry;
  private readonly markMaterial: THREE.ShaderMaterial;

  constructor() {
    const red = new THREE.Color(C.danger);
    this.lineGeo = quadInstances({ iA: this.lineA, iB: this.lineB });
    this.lineMaterial = new THREE.ShaderMaterial({
      ...additive,
      uniforms: { uTime: { value: 0 }, uColor: { value: red }, uY: { value: HOVER } },
      vertexShader: /* glsl */ `
        attribute vec4 iA; attribute vec4 iB; // A: 시작 x,z, 방향 x,z / B: 길이, 진행, 고정, 시드
        uniform float uY; varying vec2 vQ; varying vec4 vB; varying float vD;
        void main() {
          float t = position.x * 0.5 + 0.5;
          vec3 dir = vec3(iA.z, 0.0, iA.w);
          vec3 c = vec3(iA.x, uY, iA.y) + dir * iB.x * t;
          vec3 side = normalize(cross(dir, normalize(cameraPosition - c)) + vec3(1e-5));
          float w = mix(0.30, 0.46, iB.z);
          vQ = position.xy; vB = iB; vD = iB.x * t;
          gl_Position = projectionMatrix * viewMatrix * vec4(c + side * position.y * w, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform float uTime; uniform vec3 uColor; varying vec2 vQ; varying vec4 vB; varying float vD;
        void main() {
          float y = abs(vQ.y);
          float lock = vB.z;
          // 조준 중: 가늘고 흐르는 점선 → 고정: 굵게 이어지며 깜빡인다
          float width = mix(0.09 + vB.y * 0.07, 0.24, lock);
          float line = smoothstep(width, width * 0.35, y);
          float dash = smoothstep(0.25, 0.4, abs(fract(vD * 0.7 - uTime * 2.6) - 0.5) * 2.0);
          float solid = mix(mix(0.45, 1.0, dash), 1.0, max(lock, smoothstep(0.35, 0.65, vB.y)));
          float blink = mix(1.0, 0.45 + 0.55 * step(0.42, fract(uTime * 13.0)), lock);
          float halo = exp(-y * y * 7.0) * mix(0.16, 0.42, lock);
          float start = smoothstep(0.0, 0.5, vD);
          float power = mix(0.75 + vB.y * 0.7, 2.1, lock) * blink * start;
          vec3 col = uColor * (line * solid + halo) * power + vec3(1.0, 0.75, 0.75) * smoothstep(width * 0.5, 0.0, y) * lock * blink * 0.9;
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    const lines = new THREE.Mesh(this.lineGeo, this.lineMaterial);
    lines.frustumCulled = false;
    lines.renderOrder = 9;

    const flat = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
    this.laneMaterial = new THREE.ShaderMaterial({
      ...additive,
      uniforms: {
        uTime: { value: 0 }, uColor: { value: red }, uSize: { value: new THREE.Vector2(1, 1) }, uProgress: { value: 0 },
        uLock: { value: 0 },
      },
      vertexShader: 'varying vec2 vQ; void main(){ vQ = vec2(position.x, -position.z); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */ `
        uniform float uTime, uProgress, uLock; uniform vec3 uColor; uniform vec2 uSize; varying vec2 vQ;
        void main() {
          float x = vQ.x * uSize.x;                    // −반폭 ~ 반폭 (m)
          float d = (0.5 - vQ.y * 0.5) * uSize.y;      // 보스에서 떨어진 거리 (m)
          float edge = smoothstep(uSize.x - 0.16, uSize.x - 0.05, abs(x)) * step(abs(x), uSize.x);
          // 꺾쇠의 뾰족한 쪽이 돌진 방향을 가리키고, 그쪽으로 흐른다
          float chev = fract((d + abs(x) * 0.8) * 0.36 - uTime * (1.4 + uLock * 2.2));
          chev = smoothstep(0.52, 0.6, chev) * smoothstep(0.98, 0.9, chev);
          float fill = step(d, uSize.y * uProgress);
          float head = exp(-abs(d - uSize.y * uProgress) * 2.4) * (1.0 - uLock);
          float blink = mix(1.0, 0.5 + 0.5 * step(0.4, fract(uTime * 12.0)), uLock);
          float fade = smoothstep(0.0, 1.6, d);
          float end = smoothstep(uSize.y - 0.35, uSize.y - 0.1, d);
          float v = edge * 0.95 + chev * (0.16 + fill * 0.4 + uLock * 0.4) + fill * 0.07 + head * 0.7 + end * 0.8 + uLock * 0.14;
          gl_FragColor = vec4(uColor * v * blink * fade * (0.8 + uLock * 0.7), 1.0);
        }`,
    });
    this.lane = new THREE.Mesh(flat, this.laneMaterial);
    this.lane.renderOrder = 2;
    this.lane.visible = false;

    this.barrageMaterial = new THREE.ShaderMaterial({
      ...additive,
      uniforms: { uTime: { value: 0 }, uProgress: { value: 0 }, uRed: { value: red }, uOrange: { value: new THREE.Color(C.enemyShot) } },
      vertexShader: 'varying vec2 vQ; void main(){ vQ = position.xz * 6.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */ `
        uniform float uTime, uProgress; uniform vec3 uRed, uOrange; varying vec2 vQ;
        void main() {
          float r = length(vQ), a = atan(vQ.y, vQ.x);
          float R = mix(5.6, 2.35, uProgress * uProgress);
          float shrink = exp(-pow(abs(r - R) * 5.0 + 1e-4, 1.4));
          float outer = smoothstep(0.09, 0.03, abs(r - 2.75));
          float seg = step(0.32, fract(a / 6.2831853 * 18.0 + uTime * 0.4));
          float rays = pow(max(1e-4, abs(sin(a * 9.0 + uTime * 0.6))), 14.0) * smoothstep(5.8, 2.6, r) * step(2.6, r);
          float v = shrink * 1.1 + outer * seg * (0.5 + uProgress) ;
          vec3 col = uRed * v + uOrange * rays * uProgress * 0.75;
          col += uOrange * exp(-max(r - 1.6, 0.0) * 1.7) * uProgress * uProgress * 0.7 * step(1.2, r);
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    this.barrage = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2).scale(1, 1, 1), this.barrageMaterial);
    this.barrage.scale.set(6, 1, 6);
    this.barrage.renderOrder = 2;
    this.barrage.visible = false;

    this.markGeo = quadInstances({ iA: this.markA });
    this.markMaterial = new THREE.ShaderMaterial({
      ...additive,
      uniforms: { uTime: { value: 0 }, uColor: { value: red } },
      vertexShader: /* glsl */ `
        attribute vec4 iA; varying vec2 vQ; varying float vP;
        void main() {
          vQ = position.xy; vP = iA.z;
          gl_Position = projectionMatrix * viewMatrix * vec4(iA.x + position.x * 1.25, 0.04, iA.y - position.y * 1.25, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform float uTime; uniform vec3 uColor; varying vec2 vQ; varying float vP;
        void main() {
          // 네 귀퉁이 꺾쇠가 돌면서 조여 들고, 가운데 X가 채워진다
          float an = uTime * 1.4 * (1.0 - vP) + 0.7854;
          float c = cos(an), s = sin(an);
          vec2 q = mat2(c, -s, s, c) * vQ;
          float size = mix(0.92, 0.6, vP);
          vec2 b = abs(q);
          float m = max(b.x, b.y), n = min(b.x, b.y);
          float corner = smoothstep(0.09, 0.05, abs(m - size)) * step(size * 0.52, n) * step(m, size + 0.09);
          vec2 u = abs(vQ);
          float cross_ = smoothstep(0.07, 0.03, abs(u.x - u.y)) * step(max(u.x, u.y), 0.3 * vP);
          float pool = exp(-dot(vQ, vQ) * 4.5) * vP * 0.5;
          float blink = 0.72 + 0.28 * sin(uTime * 24.0);
          gl_FragColor = vec4(uColor * (corner * 1.4 + cross_ * 1.6 + pool) * blink, 1.0);
        }`,
    });
    const marks = new THREE.Mesh(this.markGeo, this.markMaterial);
    marks.frustumCulled = false;
    marks.renderOrder = 2;

    this.group.add(lines, this.lane, this.barrage, marks);
  }

  update(sim: Sim, time: number): void {
    // 저격 조준선
    let n = 0;
    const A = this.lineA.array as Float32Array;
    const B = this.lineB.array as Float32Array;
    for (const e of sim.enemies) {
      if (!e.active || e.kind !== Kind.Sniper || e.state !== 'aim' || n >= MAX_LINES) continue;
      const start = 1.08;
      A[n * 4] = e.x + e.aimDx * start;
      A[n * 4 + 1] = e.z + e.aimDz * start;
      A[n * 4 + 2] = e.aimDx;
      A[n * 4 + 3] = e.aimDz;
      B[n * 4] = Math.max(0.01, e.aimLen - start);
      B[n * 4 + 1] = 1 - e.timer / CFG.sniper.aimTime;
      B[n * 4 + 2] = e.locked ? 1 : 0;
      B[n * 4 + 3] = e.seed;
      n += 1;
    }
    this.lineGeo.instanceCount = n;
    if (n > 0) {
      upload(this.lineA, n * 4);
      upload(this.lineB, n * 4);
    }
    this.lineMaterial.uniforms.uTime.value = time;

    const b = sim.boss;
    // 돌진 경로
    const laneOn = b.active && (b.state === 'chargeWarn' || b.state === 'charge');
    this.lane.visible = laneOn;
    if (laneOn) {
      const w = CFG.boss.radius;
      // 보스 몸통 앞부분까지 닿는 범위를 그대로 보여 준다
      const len = b.laneLen + w * 0.9;
      if (b.state === 'chargeWarn') {
        this.lane.position.set(b.x + b.laneDx * len * 0.5, 0.05, b.z + b.laneDz * len * 0.5);
        this.lane.scale.set(w, 1, len * 0.5);
        this.lane.rotation.y = Math.atan2(b.laneDx, b.laneDz);
        this.laneMaterial.uniforms.uSize.value.set(w, len);
      }
      const lock = CFG.boss.charge.lockTime[b.phase];
      const u = this.laneMaterial.uniforms;
      u.uTime.value = time;
      u.uProgress.value = Math.min(1, b.state === 'charge' ? 1 : (b.duration - b.timer) / Math.max(0.01, b.duration - lock));
      u.uLock.value = b.state === 'charge' || b.laneLocked ? 1 : 0;
    }
    // 탄막 충전
    this.barrage.visible = b.active && b.state === 'barrageWarn';
    if (this.barrage.visible) {
      this.barrage.position.set(b.x, 0.06, b.z);
      this.barrageMaterial.uniforms.uTime.value = time;
      this.barrageMaterial.uniforms.uProgress.value = b.progress;
    }
    // 소환 지점
    const M = this.markA.array as Float32Array;
    const marks = b.active ? b.marks : [];
    const count = Math.min(MAX_MARKS, marks.length);
    for (let i = 0; i < count; i += 1) {
      M[i * 4] = marks[i].x;
      M[i * 4 + 1] = marks[i].z;
      M[i * 4 + 2] = b.state === 'summonWarn' ? b.progress : 0;
      M[i * 4 + 3] = i;
    }
    this.markGeo.instanceCount = count;
    if (count > 0) upload(this.markA, count * 4);
    this.markMaterial.uniforms.uTime.value = time;
  }

  warm(on: boolean): void {
    this.lane.visible = on;
    this.barrage.visible = on;
    this.lane.position.y = on ? -30 : 0.05;
    this.barrage.position.y = on ? -30 : 0.06;
    this.lineGeo.instanceCount = on ? 1 : 0;
    this.markGeo.instanceCount = on ? 1 : 0;
    if (on) {
      (this.lineA.array as Float32Array).set([0, 900, 0, 1]);
      (this.lineB.array as Float32Array).set([1, 0, 0, 0]);
      (this.markA.array as Float32Array).set([0, 900, 0, 0]);
      this.lineA.needsUpdate = true;
      this.lineB.needsUpdate = true;
      this.markA.needsUpdate = true;
    }
  }
}
