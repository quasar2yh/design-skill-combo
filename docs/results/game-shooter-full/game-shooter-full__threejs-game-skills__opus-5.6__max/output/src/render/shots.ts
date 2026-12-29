import * as THREE from 'three';
import type { BulletPool } from '../sim/bullets.ts';
import { CFG } from '../sim/config.ts';
import type { Sim } from '../sim/sim.ts';
import { HOVER, upload } from './drones.ts';
import { C } from './palette.ts';

/** 사각형 한 장을 인스턴스로 늘려 그리는 지오메트리 */
export function quadInstances(attrs: Record<string, THREE.InstancedBufferAttribute>): THREE.InstancedBufferGeometry {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  for (const [name, attr] of Object.entries(attrs)) g.setAttribute(name, attr);
  g.instanceCount = 0;
  return g;
}

export const dynamicAttr = (count: number, size: number): THREE.InstancedBufferAttribute =>
  new THREE.InstancedBufferAttribute(new Float32Array(count * size), size).setUsage(THREE.DynamicDrawUsage);

/** 내 탄: 진행 방향으로 늘어난 시안색 빛줄기. 앞이 희고 뒤로 갈수록 가늘어진다 */
const PLAYER_VERT = /* glsl */ `
attribute vec4 iPos;   // x, z, 진행 방향 x, z
attribute vec2 iInfo;  // 나이, 관통 남은 수
varying vec2 vQ; varying float vHot;
uniform float uY;
void main() {
  float grow = clamp(iInfo.x * 30.0, 0.0, 1.55);
  float halfLen = 0.18 + grow * 0.5;
  vec3 dir = vec3(iPos.z, 0.0, iPos.w);
  vec3 center = vec3(iPos.x, uY, iPos.y) - dir * (halfLen - 0.2);
  vec3 view = normalize(cameraPosition - center);
  vec3 side = normalize(cross(dir, view) + vec3(1e-5));
  float w = 0.27 + iInfo.y * 0.03;
  vec3 p = center + dir * position.x * halfLen + side * position.y * w;
  vQ = position.xy; vHot = min(iInfo.y, 2.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;
const PLAYER_FRAG = /* glsl */ `
uniform vec3 uColor; varying vec2 vQ; varying float vHot;
void main() {
  float t = vQ.x * 0.5 + 0.5;               // 0 꼬리, 1 머리
  float taper = mix(0.10, 0.34, smoothstep(0.0, 0.86, t)) * smoothstep(1.0, 0.9, t);
  float y = abs(vQ.y);
  float body = smoothstep(taper, taper * 0.45, y);
  float core = smoothstep(taper * 0.62, 0.0, y) * smoothstep(0.35, 0.92, t);
  float halo = exp(-y * y * 9.0) * 0.42 * smoothstep(0.0, 0.7, t) * smoothstep(1.0, 0.82, t);
  float fade = t * t;
  vec3 col = uColor * (body * (0.35 + fade * 1.25) + halo) + vec3(1.0) * core * (1.15 + vHot * 0.3);
  float a = max(body * fade, core);
  gl_FragColor = vec4(col, a * 0.55);
}`;

/** 적 탄: 둥근 주황색 구슬. 어두운 테두리를 둘러 밝은 바닥 위에서도 묻히지 않는다. 저격탄은 뒤로 길게 끌린다 */
const ENEMY_VERT = /* glsl */ `
attribute vec4 iPos;
attribute vec4 iInfo; // 반지름, 종류(0 저격, 1 탄막), 나이, 시드
varying vec2 vQ; varying float vKind; varying float vSeed; varying float vStretch;
uniform float uY;
void main() {
  vec3 dir = vec3(iPos.z, 0.0, iPos.w);
  vec3 center = vec3(iPos.x, uY, iPos.y);
  float r = iInfo.x * 2.75 * (0.75 + 0.25 * min(1.0, iInfo.z * 9.0));
  vec3 view = normalize(cameraPosition - center);
  vec3 side = normalize(cross(dir, view) + vec3(1e-5));
  vec3 fwd = normalize(cross(view, side) + vec3(1e-5));
  float sniper = 1.0 - iInfo.y;
  float tail = sniper * 2.6 * min(1.0, iInfo.z * 12.0);
  float x = position.x * r - (position.x < 0.0 ? tail : 0.0);
  vec3 p = center + fwd * x + side * position.y * r;
  vQ = vec2(x / r, position.y); vKind = iInfo.y; vSeed = iInfo.w; vStretch = tail / r + 1.0;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  // 상자 모서리 뒤로 스쳐 지날 때 가려지지 않게 카메라 쪽으로 조금 당긴다
  gl_Position.z -= 0.0022 * gl_Position.w;
}`;
const ENEMY_FRAG = /* glsl */ `
uniform vec3 uColor; uniform float uTime;
varying vec2 vQ; varying float vKind; varying float vSeed; varying float vStretch;
void main() {
  vec2 q = vQ;
  float tailT = clamp(-q.x / max(vStretch, 1.0), 0.0, 1.0);
  if (q.x < 0.0) q.x *= mix(1.0 / vStretch, 1.0, vKind);
  float d = length(vec2(q.x, vQ.y * (1.0 + tailT * (1.0 - vKind) * 1.6)));
  float pulse = 0.94 + 0.06 * sin(uTime * 22.0 + vSeed * 40.0);
  float body = smoothstep(0.60, 0.50, d);
  float core = smoothstep(0.34 * pulse, 0.12, d);
  float rim = smoothstep(0.74, 0.62, d) * (1.0 - body);
  float halo = exp(-d * d * 3.2) * 0.55 * smoothstep(1.0, 0.72, d);
  vec3 col = uColor * body * 1.32 + vec3(1.0, 0.80, 0.52) * core * 1.1 + uColor * halo * 0.85;
  float a = max(body, rim * 0.85);
  gl_FragColor = vec4(col, a);
}`;

/** 탄 300발도 드로우 콜 두 개로 그린다. 시뮬레이션 풀의 배열을 그대로 인스턴스 버퍼로 옮긴다 */
export class ShotViews {
  readonly group = new THREE.Group();
  private readonly playerGeo: THREE.InstancedBufferGeometry;
  private readonly enemyGeo: THREE.InstancedBufferGeometry;
  private readonly pPos = dynamicAttr(CFG.pool.playerBullets, 4);
  private readonly pInfo = dynamicAttr(CFG.pool.playerBullets, 2);
  private readonly ePos = dynamicAttr(CFG.pool.enemyBullets, 4);
  private readonly eInfo = dynamicAttr(CFG.pool.enemyBullets, 4);
  private readonly enemyMaterial: THREE.ShaderMaterial;

  constructor() {
    this.playerGeo = quadInstances({ iPos: this.pPos, iInfo: this.pInfo });
    this.enemyGeo = quadInstances({ iPos: this.ePos, iInfo: this.eInfo });
    const base = {
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      side: THREE.DoubleSide,
      // 미리 곱한 알파: 빛은 더하고, 알파만큼 배경을 가린다
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
    } as const;
    const player = new THREE.Mesh(
      this.playerGeo,
      new THREE.ShaderMaterial({
        ...base,
        vertexShader: PLAYER_VERT,
        fragmentShader: PLAYER_FRAG,
        uniforms: { uColor: { value: new THREE.Color(C.playerShot) }, uY: { value: HOVER } },
      }),
    );
    this.enemyMaterial = new THREE.ShaderMaterial({
      ...base,
      vertexShader: ENEMY_VERT,
      fragmentShader: ENEMY_FRAG,
      uniforms: { uColor: { value: new THREE.Color(C.enemyShot) }, uY: { value: HOVER }, uTime: { value: 0 } },
    });
    const enemy = new THREE.Mesh(this.enemyGeo, this.enemyMaterial);
    player.frustumCulled = false;
    enemy.frustumCulled = false;
    player.renderOrder = 6;
    // 적 탄은 언제나 이펙트보다 위에 그린다
    enemy.renderOrder = 12;
    this.group.add(player, enemy);
  }

  update(sim: Sim, time: number): void {
    this.enemyMaterial.uniforms.uTime.value = time;
    this.playerGeo.instanceCount = this.fill(sim.playerBullets, this.pPos, this.pInfo, false);
    this.enemyGeo.instanceCount = this.fill(sim.enemyBullets, this.ePos, this.eInfo, true);
  }

  private fill(b: BulletPool, pos: THREE.InstancedBufferAttribute, info: THREE.InstancedBufferAttribute, hostile: boolean): number {
    const n = b.count;
    const P = pos.array as Float32Array;
    const I = info.array as Float32Array;
    for (let i = 0; i < n; i += 1) {
      const speed = Math.hypot(b.vx[i], b.vz[i]) || 1;
      P[i * 4] = b.x[i];
      P[i * 4 + 1] = b.z[i];
      P[i * 4 + 2] = b.vx[i] / speed;
      P[i * 4 + 3] = b.vz[i] / speed;
      if (hostile) {
        I[i * 4] = b.radius[i];
        I[i * 4 + 1] = b.kind[i];
        I[i * 4 + 2] = b.age[i];
        I[i * 4 + 3] = b.seed[i];
      } else {
        I[i * 2] = b.age[i];
        I[i * 2 + 1] = b.pierce[i];
      }
    }
    if (n > 0) {
      upload(pos, n * 4);
      upload(info, n * (hostile ? 4 : 2));
    }
    return n;
  }

  warm(on: boolean): void {
    for (const g of [this.playerGeo, this.enemyGeo]) g.instanceCount = on ? 1 : 0;
    if (on) {
      (this.pPos.array as Float32Array).set([0, 900, 0, 1]);
      (this.ePos.array as Float32Array).set([0, 900, 0, 1]);
      this.pPos.needsUpdate = true;
      this.ePos.needsUpdate = true;
    }
  }
}
