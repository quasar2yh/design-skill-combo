import * as THREE from 'three';
import type { Obstacle } from '../sim/types';
import { createKitMaterial } from './kitMaterial';
import { buildBranch, buildLog, buildRock } from './ObstacleModels';
import { ATMOSPHERE_GLSL, BEND_GLSL, NEAR_FADE_GLSL, shared } from './shading';

/** 부서진 장애물이 빛으로 흩어지는 시간(초) */
const BREAK_TIME = 0.28;
/** aBreak에 넣는 표시: 낮아서 여우를 가릴 일이 없으니 옅어지지 않는다(통나무) */
const NEVER_FADE = -1;

interface Pool {
  solid: THREE.InstancedMesh;
  outline: THREE.InstancedMesh;
  /** 부서진 정도 0~1, 또는 NEVER_FADE */
  breaking: THREE.InstancedBufferAttribute;
  count: number;
}

/**
 * 장애물 전부. 모양마다 인스턴스 메시 한 쌍(몸체 + 달빛 테두리)을 미리 만들어 두고,
 * 매 프레임 지금 보이는 장애물의 자리만 채워 넣는다. 달리는 동안 새로 만들어지는 것은 없다.
 */
export class Obstacles {
  readonly group = new THREE.Group();
  /** 테두리 두께를 화면 픽셀로 맞추기 위한 해상도 */
  readonly resolution = { value: new THREE.Vector3(1280, 720, 1) };
  private readonly pools: Record<string, Pool> = {};
  private readonly material: THREE.MeshLambertMaterial;
  private readonly outlineMaterial: THREE.ShaderMaterial;
  private readonly dummy = new THREE.Object3D();

  constructor(atlas: THREE.Texture) {
    this.material = createKitMaterial(atlas, { key: 'obstacle', rim: 0.95, obstacle: true });
    this.outlineMaterial = createOutline(this.resolution);
    this.add('log1', buildLog(false, 3), 18);
    this.add('log3', buildLog(true, 7), 12);
    this.add('branch-left', buildBranch(-1, 3.75, 1.08, 2), 12);
    this.add('branch-right', buildBranch(1, 3.75, 1.08, 5), 12);
    this.add('branch-mid-left', buildBranch(-1, 6.3, 1.08, 8), 8);
    this.add('branch-mid-right', buildBranch(1, 6.3, 1.08, 11), 8);
    this.add('branch3-left', buildBranch(-1, 6.4, 3.75, 14), 10);
    this.add('branch3-right', buildBranch(1, 6.4, 3.75, 17), 10);
    this.add('rock1a', buildRock(1, 4), 16);
    this.add('rock1b', buildRock(1, 21), 16);
    this.add('rock2a', buildRock(2, 13), 10);
    this.add('rock2b', buildRock(2, 34), 10);
  }

  /** @param rise 0이면 숨고 1이면 다 솟은 상태. 시작 화면에서 달려 나갈 때만 쓴다. */
  update(obstacles: readonly Obstacle[], time: number, rise = 1): void {
    for (const key in this.pools) this.pools[key].count = 0;
    const { dummy } = this;
    for (const obstacle of obstacles) {
      const broken = obstacle.brokenAt >= 0 ? (time - obstacle.brokenAt) / BREAK_TIME : 0;
      if (broken >= 1 || rise <= 0) continue;
      const pool = this.pools[variantOf(obstacle)];
      if (pool.count >= pool.breaking.count) continue;
      dummy.position.set(obstacle.x, 0, -obstacle.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      if (obstacle.kind === 'log' && obstacle.span === 1) dummy.rotation.y = (obstacle.look - 0.5) * 0.24 + (obstacle.look > 0.5 ? Math.PI : 0);
      if (obstacle.kind === 'rock') {
        dummy.rotation.y = (obstacle.look - 0.5) * 0.3;
        dummy.scale.y = 0.94 + ((obstacle.look * 7) % 1) * 0.12;
      }
      dummy.scale.y *= rise;
      dummy.updateMatrix();
      pool.solid.setMatrixAt(pool.count, dummy.matrix);
      pool.breaking.setX(pool.count, broken === 0 && obstacle.kind === 'log' ? NEVER_FADE : broken);
      pool.count += 1;
    }
    for (const key in this.pools) {
      const pool = this.pools[key];
      pool.solid.count = pool.count;
      pool.outline.count = pool.count;
      pool.solid.visible = pool.count > 0;
      pool.outline.visible = pool.count > 0;
      if (pool.count === 0) continue;
      pool.solid.instanceMatrix.needsUpdate = true;
      pool.breaking.needsUpdate = true;
    }
  }

  dispose(): void {
    for (const pool of Object.values(this.pools)) {
      pool.solid.geometry.dispose();
      pool.solid.dispose();
      pool.outline.dispose();
    }
    this.material.dispose();
    this.outlineMaterial.dispose();
  }

  private add(key: string, geometry: THREE.BufferGeometry, capacity: number): void {
    const breaking = new THREE.InstancedBufferAttribute(new Float32Array(capacity), 1);
    breaking.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('aBreak', breaking);
    const solid = new THREE.InstancedMesh(geometry, this.material, capacity);
    solid.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    solid.castShadow = true;
    solid.receiveShadow = true;
    const outline = new THREE.InstancedMesh(geometry, this.outlineMaterial, 0);
    outline.instanceMatrix = solid.instanceMatrix;
    for (const mesh of [solid, outline]) {
      mesh.frustumCulled = false;
      mesh.count = 0;
      mesh.visible = false;
      this.group.add(mesh);
    }
    this.pools[key] = { solid, outline, breaking, count: 0 };
  }
}

function variantOf(obstacle: Obstacle): string {
  const { kind, span, lane, look } = obstacle;
  if (kind === 'log') return span === 3 ? 'log3' : 'log1';
  if (kind === 'rock') return `rock${span}${look < 0.5 ? 'a' : 'b'}`;
  const side = look < 0.5 ? 'left' : 'right';
  if (span === 3) return `branch3-${side}`;
  if (lane === 1) return `branch-mid-${side}`;
  return lane === 0 ? 'branch-left' : 'branch-right';
}

/** 뒤집은 껍질을 화면 픽셀 단위로 부풀려 만든 달빛 테두리. 멀어질수록 조금 두꺼워진다. */
function createOutline(resolution: THREE.IUniform<THREE.Vector3>): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { ...shared, uResolution: resolution },
    vertexShader: /* glsl */ `
      attribute float aFx;
      attribute float aBreak;
      attribute vec3 aHull;
      uniform vec3 uResolution;
      varying vec3 vView;
      varying float vUp;
      varying float vCenterX;
      varying float vBreak;
      ${BEND_GLSL}
      void main() {
        vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
        vCenterX = (viewMatrix * vec4(instanceMatrix[3].xyz, 1.0)).x;
        vBreak = aBreak;
        vec4 mv = viewMatrix * world;
        bendView(mv);
        vView = mv.xyz;
        vec3 worldNormal = normalize(mat3(instanceMatrix) * aHull);
        vUp = worldNormal.y;
        vec3 n = mat3(viewMatrix) * worldNormal;
        gl_Position = projectionMatrix * mv;
        float px = mix(1.5, 2.3, smoothstep(12.0, 60.0, -mv.z)) * uResolution.z;
        gl_Position.xy += normalize(n.xy + vec2(1e-5)) * px * 2.0 / uResolution.xy * gl_Position.w;
        // 잎과 종이, 부서지는 중인 것은 테두리를 그리지 않는다
        if (aFx > 0.001 || (aFx < -0.2 && aFx > -0.4) || aBreak > 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vView;
      varying float vUp;
      varying float vCenterX;
      varying float vBreak;
      ${ATMOSPHERE_GLSL}
      ${NEAR_FADE_GLSL}
      void main() {
        float dist = length(vView);
        // 달을 받는 위쪽은 밝게, 땅에 닿는 아래쪽은 어둡게
        vec3 color = uMoonColor * mix(0.16, 0.92, smoothstep(-0.55, 0.6, vUp));
        vec3 dir = normalize((vec4(vView, 0.0) * viewMatrix).xyz);
        float amount = max(fogAmount(dist * 0.68), smoothstep(94.0, 110.0, dist));
        // 몸체가 옅어지기 시작하면 테두리부터 사라진다
        if (vBreak > -0.5 && nearFade(vView, vCenterX) < 0.98) discard;
        gl_FragColor = vec4(mix(color, atmosphere(vec3(dir.x, max(dir.y, -0.06), dir.z)), amount), 1.0);
      }`,
  });
}
