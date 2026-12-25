import * as THREE from 'three';

/**
 * Immediate-mode batch of flat (deck-parallel) quads drawn with one InstancedMesh.
 * Each frame: begin() → push(...) any number of times → end().
 * Quad local -Z is "forward": the texture's top edge (V=1) points along (dirX, dirZ).
 */
export class FlatBatch {
  readonly mesh: THREE.InstancedMesh;
  private readonly matrices: Float32Array;
  private readonly colors: Float32Array;
  private count = 0;

  constructor(
    readonly capacity: number,
    texture: THREE.Texture | null,
    options: { additive?: boolean; opacity?: number; renderOrder?: number; color?: THREE.ColorRepresentation } = {},
  ) {
    const geo = new THREE.PlaneGeometry(1, 1);
    geo.rotateX(-Math.PI / 2);
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      color: options.color ?? 0xffffff,
      transparent: true,
      opacity: options.opacity ?? 1,
      depthWrite: false,
      blending: options.additive === false ? THREE.NormalBlending : THREE.AdditiveBlending,
      toneMapped: true,
    });
    this.mesh = new THREE.InstancedMesh(geo, material, capacity);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.colors = new Float32Array(capacity * 3);
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(this.colors, 3);
    this.mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    this.matrices = this.mesh.instanceMatrix.array as Float32Array;
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = options.renderOrder ?? 5;
    this.mesh.count = 0;
  }

  begin(): void {
    this.count = 0;
  }

  /** width across, length along (dirX, dirZ) which must be normalised. */
  push(
    x: number,
    y: number,
    z: number,
    dirX: number,
    dirZ: number,
    width: number,
    length: number,
    r: number,
    g: number,
    b: number,
  ): void {
    if (this.count >= this.capacity) return;
    const i = this.count;
    this.count += 1;
    // yaw so that local -Z maps to (dirX, dirZ): sin = -dirX, cos = -dirZ
    const s = -dirX;
    const c = -dirZ;
    const e = this.matrices;
    const o = i * 16;
    e[o] = c * width;
    e[o + 1] = 0;
    e[o + 2] = -s * width;
    e[o + 3] = 0;
    e[o + 4] = 0;
    e[o + 5] = 1;
    e[o + 6] = 0;
    e[o + 7] = 0;
    e[o + 8] = s * length;
    e[o + 9] = 0;
    e[o + 10] = c * length;
    e[o + 11] = 0;
    e[o + 12] = x;
    e[o + 13] = y;
    e[o + 14] = z;
    e[o + 15] = 1;
    const co = i * 3;
    this.colors[co] = r;
    this.colors[co + 1] = g;
    this.colors[co + 2] = b;
  }

  end(): void {
    this.mesh.count = this.count;
    if (this.count > 0) {
      this.mesh.instanceMatrix.needsUpdate = true;
      if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    }
  }

  get size(): number {
    return this.count;
  }
}
