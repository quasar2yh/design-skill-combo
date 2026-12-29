import * as THREE from 'three';
import { shade } from './shading';
import { createForestFloorTexture, createPathTextures } from './textures';
import { tileFbm } from './noise';

/** 조각 하나의 길이(m). 텍스처와 지형의 주기가 모두 이 길이로 나누어떨어진다. */
export const CHUNK_LENGTH = 30;
const CHUNKS = 6;
const HALF_WIDTH = 46;

/** 길 밖 지면의 높이. 나무와 풀도 이 함수로 바닥을 찾는다. 길 위는 항상 0이다. */
export function groundHeight(x: number, s: number): number {
  const out = Math.abs(x);
  const bank = smooth(4.6, 9.5, out);
  if (bank === 0) return 0;
  const v = s / CHUNK_LENGTH;
  const rolling = tileFbm(x / 10 + 40, v * 3, 64, 3, 3);
  return bank * (0.35 + rolling * 1.5) + smooth(12, 40, out) * 2.4;
}

const smooth = (a: number, b: number, v: number): number => {
  const k = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

/** 돌길과 숲 바닥. 같은 조각을 앞으로 옮겨 가며 끝없이 이어 붙인다. */
export class Ground {
  readonly mesh: THREE.InstancedMesh;
  private readonly matrix = new THREE.Matrix4();
  private firstChunk = Number.NaN;
  private readonly textures = createPathTextures();
  private readonly floor = createForestFloorTexture();

  constructor(anisotropy: number) {
    for (const texture of [this.textures.color, this.textures.normal, this.floor]) texture.anisotropy = anisotropy;

    const material = shade(
      new THREE.MeshLambertMaterial({ normalMap: this.textures.normal, normalScale: new THREE.Vector2(1, 1) }),
      {
        key: 'ground',
        uniforms: { uPath: { value: this.textures.color }, uFloor: { value: this.floor } },
        vertexPars: 'varying vec2 vGround;',
        // 텍스처가 조각마다 정확히 이어지도록 조각 안의 좌표(옆, 앞으로 간 거리)를 쓴다.
        vertexMain: `vGround = vec2(position.x, -position.z);
          vNormalMapUv = vec2(position.x / 2.5 + 0.5, -position.z / 5.0);`,
        fragmentPars: `
          uniform sampler2D uPath;
          uniform sampler2D uFloor;
          varying vec2 vGround;
          // 세 차선이 같은 돌길을 어긋나게 반복한다. 기울기를 직접 넘겨 차선 경계에 줄이 생기지 않게 한다.
          vec4 laneTexture(sampler2D map) {
            vec2 base = vec2(vGround.x / 2.5 + 0.5, vGround.y / 5.0);
            vec2 shifted = base + vec2(0.0, floor(base.x) * 0.37);
            return textureGrad(map, shifted, dFdx(base), dFdy(base));
          }`,
        fragmentColor: `
          vec2 g = vGround;
          vec3 patches = texture2D(uNoise, g / 30.0).rgb;
          vec3 detail = texture2D(uNoise, g / 7.5).rgb;
          vec4 stones = laneTexture(uPath);
          vec3 forest = texture2D(uFloor, g / 6.0).rgb;
          forest *= 0.62 + 0.9 * patches.r;
          float edge = abs(g.x) + (detail.r - 0.5) * 1.5 + (patches.g - 0.5) * 0.9;
          float onPath = 1.0 - smoothstep(3.55, 4.35, edge);
          // 길가에는 흙이 드러난 띠
          vec3 grit = texture2D(uNoise, g / 1.875).rgb;
          vec3 soil = vec3(0.050, 0.058, 0.082) * (0.35 + 0.9 * detail.g + 0.7 * grit.b);
          vec3 ground = mix(forest, soil, smoothstep(5.2, 4.2, edge) * 0.6);
          // 돌길은 여우와 장애물보다 한 단계 어둡게 눌러, 움직이는 것들이 먼저 보이게 한다.
          vec3 paved = mix(vec3(dot(stones.rgb, vec3(0.33))), stones.rgb, 1.12) * vec3(0.50, 0.545, 0.60);
          ground = mix(ground, paved, onPath);
          // 나뭇가지 사이로 떨어지는 달빛 얼룩
          float dapple = smoothstep(0.34, 0.72, texture2D(uNoise, (g + vec2(0.0, g.x * 0.5)) / 15.0 + vec2(0.13, 0.41)).g);
          ground *= 0.62 + 0.62 * dapple;
          diffuseColor.rgb = ground;`,
        fragmentLight: `
          // 돌 윗면에 맺히는 낮은 각도의 달빛
          float onStone = (1.0 - smoothstep(3.55, 4.35, abs(vGround.x)));
          vec3 eye = normalize(vViewPosition);
          vec3 moonView = normalize((viewMatrix * vec4(uMoonDir, 0.0)).xyz);
          float glint = pow(max(dot(normal, normalize(eye + moonView)), 0.0001), 26.0);
          outgoingLight += uMoonColor * glint * onStone * 0.34 * diffuseColor.b * 6.0;`,
      },
    );
    // 노멀맵도 차선마다 어긋나게 읽고, 길 밖에서는 돌 굴곡이 보이지 않게 눕힌다.
    const inject = material.onBeforeCompile;
    material.onBeforeCompile = (shader, renderer) => {
      inject.call(material, shader, renderer);
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `vec3 mapN = laneTexture(normalMap).xyz * 2.0 - 1.0;
        mapN.xy *= normalScale * (1.0 - smoothstep(3.4, 4.4, abs(vGround.x)));
        normal = normalize(tbn * mapN);`,
      );
    };

    this.mesh = new THREE.InstancedMesh(createChunk(), material, CHUNKS);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
  }

  update(distance: number): void {
    const first = Math.floor((distance - 16) / CHUNK_LENGTH);
    if (first === this.firstChunk) return;
    this.firstChunk = first;
    for (let i = 0; i < CHUNKS; i += 1) {
      this.mesh.setMatrixAt(i, this.matrix.makeTranslation(0, 0, -(first + i) * CHUNK_LENGTH));
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.textures.color.dispose();
    this.textures.normal.dispose();
    this.floor.dispose();
    this.mesh.dispose();
  }
}

/** 길 쪽은 촘촘하고 숲 안쪽은 성긴 격자. z는 0 → -30으로 뻗는다. */
function createChunk(): THREE.BufferGeometry {
  const xs: number[] = [];
  for (let x = -HALF_WIDTH; x < -10; x += 4) xs.push(x);
  for (let x = -10; x <= 10.001; x += 1) xs.push(x);
  for (let x = 14; x <= HALF_WIDTH + 0.001; x += 4) xs.push(x);
  const zSteps = 20;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let j = 0; j <= zSteps; j += 1) {
    const s = (j / zSteps) * CHUNK_LENGTH;
    for (const x of xs) {
      positions.push(x, groundHeight(x, s), -s);
      uvs.push(x, s);
    }
  }
  const stride = xs.length;
  for (let j = 0; j < zSteps; j += 1) {
    for (let i = 0; i < stride - 1; i += 1) {
      const a = j * stride + i;
      indices.push(a, a + 1, a + stride, a + 1, a + stride + 1, a + stride);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
