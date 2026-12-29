import * as THREE from 'three';
import { CFG } from '../sim/config.ts';
import type { Sim } from '../sim/sim.ts';
import { upload } from './drones.ts';
import { dynamicAttr, quadInstances } from './shots.ts';

const MAX = CFG.pool.enemies + 2;

/**
 * 몸 바로 아래의 접지 그늘. 떠 있는 드론의 위치를 바닥에서 읽을 수 있게 하고,
 * 밝은 바닥 표식 위에서도 몸체의 윤곽이 떨어져 보이게 한다.
 */
export class Blobs {
  readonly mesh: THREE.Mesh;
  private readonly geo: THREE.InstancedBufferGeometry;
  private readonly attr = dynamicAttr(MAX, 4);

  constructor() {
    this.geo = quadInstances({ iA: this.attr });
    this.mesh = new THREE.Mesh(
      this.geo,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
        vertexShader: /* glsl */ `
          attribute vec4 iA; varying vec2 vQ; varying float vA;
          void main() {
            vQ = position.xy; vA = iA.w;
            gl_Position = projectionMatrix * viewMatrix * vec4(iA.x + position.x * iA.z, 0.024, iA.y - position.y * iA.z, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          varying vec2 vQ; varying float vA;
          void main() {
            float d = length(vQ);
            float a = smoothstep(1.0, 0.25, d);
            gl_FragColor = vec4(0.0, 0.0, 0.0, a * vA);
          }`,
      }),
    );
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 1;
  }

  update(sim: Sim, bossVisible: boolean): void {
    const A = this.attr.array as Float32Array;
    let n = 0;
    const put = (x: number, z: number, r: number, a: number): void => {
      A[n * 4] = x;
      A[n * 4 + 1] = z;
      A[n * 4 + 2] = r;
      A[n * 4 + 3] = a;
      n += 1;
    };
    if (sim.phase !== 'dead') put(sim.player.x, sim.player.z, 1.25, 0.62);
    if (bossVisible) put(sim.boss.x, sim.boss.z, 2.9, 0.66);
    for (const e of sim.enemies) if (e.active) put(e.x, e.z, e.radius * 1.75, 0.5);
    this.geo.instanceCount = n;
    if (n > 0) upload(this.attr, n * 4);
  }
}
