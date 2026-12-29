import * as THREE from 'three';
import { BODY, HEAD, TAIL, foreleg, hindleg, ruffLocks, tailLocks, type Part } from './FoxShape';
import { MeshBuilder, ramp, type Vec3 } from './MeshBuilder';

interface FurOptions {
  shells: number;
  /** 털이 눕는 방향: 고리를 쌓은 순서(+1) 또는 그 반대(-1) */
  flow: 1 | -1;
  /** 살갗에서 뜨는 높이(m) */
  length: (angle: number, t: number, position: Vec3) => number;
  /** 털끝이 결을 따라 눕는 길이. 높이의 몇 배인지 */
  lie: number;
  /** 무늬 한 장이 둘레를 몇 번 도는지, 길이 1m에 몇 번 되풀이되는지 */
  tiles: [around: number, along: number];
}

/**
 * 살갗을 조금씩 부풀린 껍질을 여러 장 겹쳐 털을 만든다(shell fur).
 * 바깥 껍질일수록 털 다발의 가운데만 남아, 겹쳐 보면 보송한 털과 부드러운 윤곽이 된다.
 */
export function buildFurGeometry(detail: number): THREE.BufferGeometry {
  const fur = new FurBuilder(detail);

  fur.add(BODY, {
    shells: 7,
    flow: -1,
    lie: 1.5,
    tiles: [4, 2.1],
    // 가슴과 목은 길고, 등은 짧게
    length: (angle, t) => (0.017 + 0.014 * ramp(0.62, 0.9, t) * (1 - 0.4 * Math.max(0, Math.sin(angle)))) * ramp(0, 0.1, t),
  });
  fur.add(HEAD, {
    shells: 6,
    flow: -1,
    lie: 1.4,
    tiles: [4, 2.4],
    // 주둥이는 매끈하고, 눈가의 털은 짧다
    length: (_angle, _t, p) => {
      const eye = Math.hypot(Math.abs(p[0]) - 0.107, p[1] - 0.905, p[2] + 0.606);
      return 0.018 * ramp(-0.7, -0.54, p[2]) * ramp(0.03, 0.09, eye);
    },
  });
  fur.add(TAIL, { shells: 11, flow: 1, lie: 1.35, tiles: [3, 1.25], length: (_angle, t) => 0.052 * ramp(0.02, 0.3, t) * (1 - 0.72 * ramp(0.72, 1, t)) });
  for (const part of tailLocks()) fur.add(part, { shells: 7, flow: 1, lie: 1.5, tiles: [1, 1.25], length: (_angle, t) => 0.03 * (1 - 0.6 * t) });
  for (const part of ruffLocks()) fur.add(part, { shells: 5, flow: 1, lie: 1.3, tiles: [1, 2], length: (_angle, t) => 0.019 * (1 - 0.5 * t) });
  for (const s of [-1, 1]) {
    const short = (_angle: number, t: number): number => 0.014 * ramp(0.62, 0.3, t) * ramp(0, 0.15, t);
    fur.add(foreleg(s), { shells: 4, flow: 1, lie: 1.4, tiles: [2, 2.2], length: short });
    fur.add(hindleg(s), { shells: 4, flow: 1, lie: 1.4, tiles: [2, 2.2], length: short });
  }
  return fur.build();
}

class FurBuilder {
  private readonly position: number[] = [];
  private readonly normal: number[] = [];
  private readonly color: number[] = [];
  private readonly uv: number[] = [];
  private readonly skinIndex: number[] = [];
  private readonly skinWeight: number[] = [];
  private readonly glow: number[] = [];
  /** 털끝이 눕는 벡터(xyz)와 뜨는 높이(w) */
  private readonly comb: number[] = [];
  private readonly shell: number[] = [];
  private readonly index: number[] = [];

  constructor(private readonly detail: number) {}

  add(part: Part, options: FurOptions): void {
    const { rings } = part;
    const skin = new MeshBuilder();
    skin.loft(rings, { ...part.options, capStart: false, capEnd: false });
    const geometry = skin.build({ skinned: true, uv: true, extraName: 'aFx' });
    const count = skin.vertexCount;
    const stride = part.options.segments + 1;
    const normals = geometry.getAttribute('normal').array;
    const [around, along] = options.tiles;

    const comb = new Float32Array(count * 4);
    const tangent = new THREE.Vector3();
    for (let i = 0; i < count; i += 1) {
      const ring = Math.floor(i / stride);
      const a = rings[Math.max(0, ring - 1)].p;
      const b = rings[Math.min(rings.length - 1, ring + 1)].p;
      tangent.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize().multiplyScalar(options.flow);
      const angle = ((i % stride) / part.options.segments) * Math.PI * 2;
      const p: Vec3 = [skin.positions[i * 3], skin.positions[i * 3 + 1], skin.positions[i * 3 + 2]];
      const length = options.length(angle, ring / (rings.length - 1), p);
      comb[i * 4] = tangent.x * length * options.lie;
      comb[i * 4 + 1] = tangent.y * length * options.lie;
      comb[i * 4 + 2] = tangent.z * length * options.lie;
      comb[i * 4 + 3] = length;
    }

    const shells = Math.max(3, Math.round(options.shells * this.detail));
    for (let s = 1; s <= shells; s += 1) {
      const base = this.position.length / 3;
      for (const value of skin.positions) this.position.push(value);
      for (let i = 0; i < normals.length; i += 1) this.normal.push(normals[i]);
      for (const value of skin.colors) this.color.push(value);
      for (const value of skin.skinIndices) this.skinIndex.push(value);
      for (const value of skin.skinWeights) this.skinWeight.push(value);
      for (const value of skin.extras) this.glow.push(value);
      for (let i = 0; i < comb.length; i += 1) this.comb.push(comb[i]);
      for (let i = 0; i < count; i += 1) {
        this.uv.push(skin.uvs[i * 2] * around, skin.uvs[i * 2 + 1] * along);
        this.shell.push(s / shells);
      }
      for (const value of skin.indices) this.index.push(base + value);
    }
    geometry.dispose();
  }

  build(): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry();
    const attribute = (name: string, values: number[], size: number): void => {
      geometry.setAttribute(name, new THREE.Float32BufferAttribute(values, size));
    };
    attribute('position', this.position, 3);
    attribute('normal', this.normal, 3);
    attribute('color', this.color, 3);
    attribute('aFurUv', this.uv, 2);
    attribute('aFx', this.glow, 1);
    attribute('aComb', this.comb, 4);
    attribute('aShell', this.shell, 1);
    attribute('skinWeight', this.skinWeight, 4);
    geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.skinIndex, 4));
    geometry.setIndex(this.index);
    geometry.computeBoundingSphere();
    return geometry;
  }
}
