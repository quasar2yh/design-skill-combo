import * as THREE from 'three';
import type { Rng } from '../sim/rng';
import { MeshBuilder, mixRgb, ramp, rgb, type Ring, type Vec3 } from './MeshBuilder';
import { fbm3 } from './noise';
import { LEAF_ATLAS } from './textures';

/** 숲과 장애물이 함께 쓰는 색 */
export const BARK_DARK = rgb('#232534');
export const BARK_WARM = rgb('#54434a');
export const BARK_PALE = rgb('#aebdd6');
export const BARK_OLD = rgb('#363a47');
export const MOSS = rgb('#33594a');
export const LEAF_DARK = rgb('#13262a');
export const LEAF_MID = rgb('#2c4f50');
export const LEAF_MOON = rgb('#6d93a3');
export const STONE = rgb('#66718a');
export const STONE_DARK = rgb('#333b4e');
export const PAPER = rgb('#dfe9fb');
export const STRAW = rgb('#8d8a7c');
export const WOOD = rgb('#6b6470');
export const GLOW = rgb('#a9d4ff');


export const SOLID: [number, number] = [LEAF_ATLAS.solid[0], LEAF_ATLAS.solid[1]];

/**
 * 정점 값 aFx로 재질 하나 안에서 표면을 나눈다.
 * 0 = 나무, STONE_FX = 돌, 양수 = 바람에 흔들리는 잎, -0.05보다 작으면 스스로 빛나는 세기
 */
export const STONE_FX = -0.01;

/** 텍스처 묶음을 쓰는 잎 카드까지 다루는 빌더 */
export class PropBuilder extends MeshBuilder {
  private readonly cardNormals = new Map<number, Vec3>();

  /** 잎 카드를 뭉치 모양으로 흩뿌린다. 노멀을 뭉치 중심에서 바깥으로 돌려 한 덩어리처럼 빛을 받게 한다. */
  leaves(
    rng: Rng,
    options: { center: Vec3; radius: Vec3; count: number; size: number; kind: 'broad' | 'needle'; tint?: number; lift?: number },
  ): this {
    const [u0, v0, u1, v1] = LEAF_ATLAS[options.kind];
    const tint = options.tint ?? 0;
    for (let i = 0; i < options.count; i += 1) {
      // 구 표면에 가깝게 고르게 뿌린다
      const y = 1 - (2 * (i + 0.5)) / options.count;
      const ring = Math.sqrt(1 - y * y);
      const theta = i * 2.39996 + rng() * 0.6;
      const shell = 0.62 + rng() * 0.38;
      const n: Vec3 = [Math.cos(theta) * ring, y, Math.sin(theta) * ring];
      const center: Vec3 = [
        options.center[0] + n[0] * options.radius[0] * shell,
        options.center[1] + n[1] * options.radius[1] * shell,
        options.center[2] + n[2] * options.radius[2] * shell,
      ];
      const facing = new THREE.Vector3(n[0] + (rng() - 0.5) * 0.9, n[1] * 0.6 + (options.lift ?? 0.35) + (rng() - 0.5) * 0.5, n[2] + (rng() - 0.5) * 0.9 + 0.25).normalize();
      const side = new THREE.Vector3(0, 1, 0).cross(facing);
      if (side.lengthSq() < 1e-4) side.set(1, 0, 0);
      side.normalize();
      const up = new THREE.Vector3().crossVectors(facing, side);
      const spin = rng() * Math.PI * 2;
      const size = options.size * (0.75 + rng() * 0.5) * 0.5;
      const ax = side.clone().multiplyScalar(Math.cos(spin)).addScaledVector(up, Math.sin(spin)).multiplyScalar(size);
      const ay = side.clone().multiplyScalar(-Math.sin(spin)).addScaledVector(up, Math.cos(spin)).multiplyScalar(size);
      // 위쪽 잎일수록 달빛을 받는다
      const light = ramp(-0.5, 0.9, n[1]) * (0.7 + rng() * 0.45) + tint;
      const color = light < 0.5 ? mixRgb(LEAF_DARK, LEAF_MID, light * 2) : mixRgb(LEAF_MID, LEAF_MOON, light * 2 - 1);
      const sway = 0.6 + rng() * 0.4;
      const corners: Array<[number, number]> = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      const normal: Vec3 = [n[0] * 0.8, n[1] * 0.8 + 0.45, n[2] * 0.8];
      const ids = corners.map(([cx, cy]) => {
        const id = this.vertex(
          [center[0] + ax.x * cx + ay.x * cy, center[1] + ax.y * cx + ay.y * cy, center[2] + ax.z * cx + ay.z * cy],
          color,
          [cx < 0 ? u0 : u1, cy < 0 ? v0 : v1],
          sway,
        );
        this.cardNormals.set(id, normal);
        return id;
      });
      this.indices.push(ids[0], ids[1], ids[2], ids[0], ids[2], ids[3]);
    }
    return this;
  }

  finish(options: { facet?: boolean; hull?: boolean } = {}): THREE.BufferGeometry {
    // 잎이 아닌 정점은 모두 흰색 칸을 읽는다
    for (let i = 0; i < this.vertexCount; i += 1) {
      if (this.cardNormals.has(i)) continue;
      this.uvs[i * 2] = SOLID[0];
      this.uvs[i * 2 + 1] = SOLID[1];
    }
    let geometry = this.build({ extraName: 'aFx', uv: true });
    const normal = geometry.getAttribute('normal');
    const v = new THREE.Vector3();
    for (const [id, n] of this.cardNormals) {
      v.set(...n).normalize();
      normal.setXYZ(id, v.x, v.y, v.z);
    }
    // 테두리 껍질은 각진 면에서도 갈라지지 않도록 매끈한 노멀을 따로 간직한다
    if (options.hull) geometry.setAttribute('aHull', normal.clone());
    if (options.facet) {
      geometry = geometry.toNonIndexed();
      geometry.computeVertexNormals();
    }
    return geometry;
  }
}

/** 휘어진 줄기나 가지 하나 */
export function limb(
  builder: PropBuilder,
  points: Vec3[],
  radii: number[],
  segments: number,
  color: (t: number, angle: number, p: Vec3) => Vec3,
  gnarl = 0,
  seed = 0,
): void {
  const rings: Ring[] = points.map((p, i) => ({ p, rx: radii[i], ry: radii[i] }));
  builder.loft(rings, {
    segments,
    right: [0.92, 0.1, 0.38],
    capEnd: true,
    radius: (angle, ring) => 1 + fbm3(Math.cos(angle) * 1.3 + seed, ring * 0.7 + seed, Math.sin(angle) * 1.3) * gnarl,
    color: (angle, _ring, t, p) => color(t, angle, p),
  });
}

export const curve = (count: number, at: (t: number) => Vec3): Vec3[] => Array.from({ length: count }, (_, i) => at(i / (count - 1)));
