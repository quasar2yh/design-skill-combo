/** 나무 배치. 조각(chunk)마다 시드로 자리를 정하고, 거리에 따라 근/중/외곽 인스턴스에 나눠 담는다. */
import * as THREE from 'three';
import { WORLD } from '../config.js';
import { Rng, TAU, lerp } from '../core/math.js';
import { env, patchMaterial } from './env.js';
import { PERTURB_GLSL } from './geometry.js';
import { buildSpecies } from './species.js';
import { BIOMES, biomeAt } from './biomes.js';
import { groundHeight } from './terrain.js';

const VARIANTS = { pine: 5, birch: 4, bamboo: 3 };
const CAPACITY = 220;
// 가까운 나무는 잔가지와 작은 잎까지 있는 메시로, 먼 나무는 큰 잎 몇 장으로 그린다.
const DETAIL = { side: 17, from: 24, to: 40, wood: 34 };
const REFRESH = 4; // m. 이만큼 달릴 때마다 단계를 다시 나눈다
const TITLE_SEED = 7; // 시작 지점의 숲은 고정해 제목 화면 구도를 지킨다.
export const SHADOW_LAYER = 2;

const WOOD_VERT_HEAD = 'attribute float aShade; varying float vShade; varying vec2 vBark;';
const WOOD_VERT = 'vShade = aShade; vBark = uv;';
const LEAF_VERT_HEAD = 'attribute float aShade; attribute vec4 aRoot; varying float vShade; varying vec2 vCard;';

// 두 단계를 한순간에 바꾸면 달 앞의 가지가 튄다. 다가오는 동안 작은 잎은 자라나고 큰 잎은 오므라든다.
const LEAF_GROWTH = /* glsl */ `
#ifdef USE_INSTANCING
{
  float away = cameraPosition.z - instanceMatrix[3].z + aShade * 5.0;
  float ripe = abs(instanceMatrix[3].x) < ${DETAIL.side.toFixed(1)} ? smoothstep(${DETAIL.to.toFixed(1)}, ${DETAIL.from.toFixed(1)}, away) : 0.0;
  float grow = aRoot.w > 0.0 ? smoothstep(0.0, 0.6, ripe) : 1.0 - smoothstep(0.4, 1.0, ripe);
  transformed = mix(aRoot.xyz, transformed, grow);
}
#endif
`;

// 역광: 달이 앞에 있으므로 줄기 가장자리와 얇은 잎이 빛을 흘린다.
const RIM = /* glsl */ `
{
  float nv = saturate(dot(normal, geometryViewDir));
  vec3 moonView = (viewMatrix * vec4(uMoonDir, 0.0)).xyz;
  float toward = pow(saturate(dot(-geometryViewDir, moonView)), 3.0);
  float graze = pow(1.0 - nv, 4.0) * saturate(dot(normal, moonView) * 1.6 + 0.55);
  reflectedLight.directDiffuse += uAirMoon * graze * (0.12 + 0.75 * toward) * RIM_GAIN * (0.25 + diffuseColor.rgb * 2.0);
}
`;

function barkMaterial(textures, kind) {
  const birch = kind === 'birch';
  return patchMaterial(
    new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0 }),
    `wood:${kind}`,
    {
      vertexHead: WOOD_VERT_HEAD,
      vertexBody: WOOD_VERT,
      fragmentHead: `varying float vShade; varying vec2 vBark; uniform sampler2D uBark; uniform sampler2D uBarkN; vec4 gBarkN;\n#define RIM_GAIN ${birch ? '0.5' : '0.85'}\n${PERTURB_GLSL}`,
      color: birch
        ? /* glsl */ `
          vec4 bark = texture2D(uBark, vBark);
          gBarkN = texture2D(uBarkN, vBark);
          diffuseColor.rgb = mix(vec3(0.055, 0.05, 0.048), vec3(0.74, 0.74, 0.72), bark.r);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.10, 0.085, 0.075), vShade);
          diffuseColor.rgb *= 0.55 + 0.45 * gBarkN.z;`
        : /* glsl */ `
          vec4 bark = texture2D(uBark, vBark);
          gBarkN = texture2D(uBarkN, vBark);
          vec3 lower = mix(vec3(0.028, 0.024, 0.024), vec3(0.21, 0.175, 0.155), bark.r);
          vec3 upper = mix(vec3(0.05, 0.026, 0.018), vec3(0.34, 0.18, 0.11), bark.r);
          diffuseColor.rgb = mix(lower, upper, vShade);
          float mossy = bark.g * smoothstep(2.6, 0.2, vWorld.y) * (1.0 - vShade);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.05, 0.085, 0.045), mossy * 0.75);
          diffuseColor.rgb *= 0.4 + 0.6 * gBarkN.z;`,
      normal: 'normal = perturbNormal(normal, -vViewPosition, vBark, (gBarkN.xy - 0.5) * 2.0);',
      lights: RIM,
    },
    {
      uBark: { value: (birch ? textures.birch : textures.bark).map },
      uBarkN: { value: (birch ? textures.birch : textures.bark).normal },
    },
  );
}

function culmMaterial() {
  return patchMaterial(
    new THREE.MeshStandardMaterial({ roughness: 0.46, metalness: 0 }),
    'wood:bamboo',
    {
      vertexHead: WOOD_VERT_HEAD,
      vertexBody: WOOD_VERT,
      fragmentHead: 'varying float vShade; varying vec2 vBark;\n#define RIM_GAIN 1.0',
      // 마디: 0.42 m마다 밝은 띠와 어두운 홈
      color: /* glsl */ `
        float node = fract(vBark.y / 0.42 + vShade * 3.0);
        float ring = smoothstep(0.045, 0.0, abs(node - 0.5) - 0.012);
        float groove = smoothstep(0.03, 0.0, abs(node - 0.46));
        vec3 green = mix(vec3(0.10, 0.17, 0.075), vec3(0.20, 0.25, 0.10), fract(vShade * 7.3));
        diffuseColor.rgb = green * (0.8 + 0.3 * node) + ring * vec3(0.17, 0.19, 0.14);
        diffuseColor.rgb *= 1.0 - 0.65 * groove;`,
      lights: RIM,
    },
  );
}

const leafWind = (sway) => /* glsl */ `
{
  float gust = texture2D(uNoise, mvPosition.xz * 0.011 - uWind.xy * uTime * 0.02).r - 0.42;
  float flutter = sin(uTime * 2.1 + mvPosition.x * 1.7 + mvPosition.z * 1.3 + aShade * 20.0);
  mvPosition.xz += uWind.xy * uWind.z * (gust * ${sway.toFixed(2)} + flutter * ${(sway * 0.07).toFixed(3)});
}`;

/** 잎 그림자. 수관 사이로 빛이 새도록 성긴 구멍을 내고, 보이는 잎과 같은 바람으로 흔든다. */
function leafDepth(map, sway) {
  const material = new THREE.MeshDepthMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, env);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aShade; uniform float uTime; uniform vec3 uWind; uniform sampler2D uNoise; varying vec3 vWorld;')
      .replace('#include <project_vertex>', `
        vec4 mvPosition = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          mvPosition = instanceMatrix * mvPosition;
        #endif
        mvPosition = modelMatrix * mvPosition;
        ${leafWind(sway)}
        vWorld = mvPosition.xyz;
        mvPosition = viewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D uNoise; varying vec3 vWorld;')
      .replace('#include <alphatest_fragment>', `#include <alphatest_fragment>
        vec4 gap = texture2D(uNoise, vWorld.xy * 0.17 + vWorld.z * 0.053);
        if (gap.r + gap.g < 1.04) discard;`);
  };
  material.customProgramCacheKey = () => `yeou:leaf-depth:${sway}`;
  return material;
}

function leafMaterial(map, key, colors, sway) {
  const material = new THREE.MeshLambertMaterial({
    map,
    alphaTest: 0.42,
    alphaToCoverage: true,
    side: THREE.DoubleSide,
  });
  material.userData.depth = leafDepth(map, sway);
  return patchMaterial(
    material,
    `leaf:${key}`,
    {
      vertexHead: LEAF_VERT_HEAD,
      vertexBody: /* glsl */ `
        vShade = aShade;
        vCard = uv;
        ${LEAF_GROWTH}
      `,
      vertexWorld: leafWind(sway),
      fragmentHead: 'varying float vShade; varying vec2 vCard; uniform vec3 uLeafDark; uniform vec3 uLeafLight; float gTone;',
      color: /* glsl */ `
        {
          // 멀어져 밉이 올라가면 가는 잎의 알파가 옅어진다. 그만큼 보정해 수관이 비지 않게 한다.
          vec2 texel = vCard * 512.0;
          float lod = 0.5 * log2(max(dot(dFdx(texel), dFdx(texel)), dot(dFdy(texel), dFdy(texel))) + 1e-6);
          diffuseColor.a = min(1.0, diffuseColor.a * (1.0 + max(lod, 0.0) * 0.42));
          gTone = diffuseColor.r * (0.45 + 0.55 * vShade);
          diffuseColor.rgb = mix(uLeafDark, uLeafLight, gTone);
        }`,
      normal: 'normal = normalize(vNormal);',
      lights: /* glsl */ `
        {
          vec3 moonView = (viewMatrix * vec4(uMoonDir, 0.0)).xyz;
          float through = pow(saturate(dot(-geometryViewDir, moonView)), 5.0);
          reflectedLight.directDiffuse += moonLit * diffuseColor.rgb * (0.05 + 0.55 * through);
        }`,
    },
    { uLeafDark: { value: colors[0] }, uLeafLight: { value: colors[1] } },
  );
}

/** 소나무 잎은 두 장씩 엇갈려 있다. 그림자에는 한 장이면 충분하다(겹쳐 칠하는 양이 절반이 된다). */
function halved(leaf) {
  const g = leaf.clone();
  g.setIndex(Array.from(leaf.index.array).filter((_, i) => Math.floor(i / 6) % 2 === 0));
  return g;
}

export class Forest {
  constructor(textures, seed) {
    this.seed = seed;
    this.group = new THREE.Group();
    this.density = 1;
    this.layouts = new Map();
    const rng = new Rng(9001);
    const color = (r, g, b) => new THREE.Color(r, g, b);
    const materials = {
      pine: [barkMaterial(textures, 'pine'), leafMaterial(textures.pine, 'pine', [color(0.008, 0.017, 0.015), color(0.088, 0.128, 0.088)], 0.35)],
      birch: [barkMaterial(textures, 'birch'), leafMaterial(textures.twig, 'birch', [color(0.03, 0.04, 0.016), color(0.27, 0.27, 0.10)], 0.55)],
      bamboo: [culmMaterial(), leafMaterial(textures.bamboo, 'bamboo', [color(0.012, 0.032, 0.014), color(0.13, 0.22, 0.08)], 0.9)],
    };
    this.sets = {};
    for (const name of Object.keys(VARIANTS)) {
      this.sets[name] = Array.from({ length: VARIANTS[name] }, () => {
        const shapes = buildSpecies(name, rng);
        const make = (shape, material, shadow) => {
          const mesh = new THREE.InstancedMesh(shape, material, CAPACITY);
          mesh.frustumCulled = false;
          mesh.castShadow = shadow;
          mesh.receiveShadow = true;
          mesh.count = 0;
          mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
          this.group.add(mesh);
          return mesh;
        };
        const [bark, foliage] = materials[name];
        const shade = [make(shapes.far.wood, bark, true), make(name === 'pine' ? halved(shapes.far.leaf) : shapes.far.leaf, foliage, true)];
        for (const mesh of shade) mesh.layers.set(SHADOW_LAYER);
        shade[1].customDepthMaterial = foliage.userData.depth;
        return {
          near: [make(shapes.near.wood, bark, false), make(shapes.near.leaf, foliage, false)],
          far: [make(shapes.far.wood, bark, false), make(shapes.far.leaf, foliage, false)],
          shade, // 그림자 지도에만 그리는 간단한 나무
        };
      });
    }
  }

  reset(seed) {
    this.seed = seed;
    this.layouts.clear();
    this.first = undefined;
  }

  /** 조각 하나의 나무 자리. 줄기끼리 너무 붙지 않도록 간격을 확인한다. */
  layout(chunk) {
    const cached = this.layouts.get(chunk);
    if (cached) return cached;
    const seed = chunk < 3 ? TITLE_SEED : this.seed;
    const rng = new Rng((seed * 73856093) ^ ((chunk + 50) * 19349663));
    const at = biomeAt((chunk + 0.5) * WORLD.chunk);
    const trees = [];
    const bands = [
      { from: 4.9, to: 8, count: 5, gap: 2.4 },
      { from: 8, to: 17, count: 12, gap: 2.2 },
      { from: 17, to: 30, count: 11, gap: 2.6 },
      { from: 30, to: 52, count: 12, gap: 3 },
    ];
    const matrix = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const p = new THREE.Vector3();
    const s = new THREE.Vector3();
    for (const side of [-1, 1]) {
      for (const band of bands) {
        const biomeKey = () => (rng.chance(at.mix) ? at.b : at.a);
        const density = lerp(BIOMES[at.a].density, BIOMES[at.b].density, at.mix) * this.density;
        const wanted = band.count * density;
        const count = Math.floor(wanted) + (rng.chance(wanted % 1) ? 1 : 0);
        for (let i = 0; i < count; i++) {
          for (let attempt = 0; attempt < 6; attempt++) {
            const x = side * rng.range(band.from, band.to);
            const z = -(chunk + (i + rng.next()) / count) * WORLD.chunk;
            const crowded = trees.some((t) => (t.x - x) ** 2 + (t.z - z) ** 2 < band.gap ** 2);
            if (crowded) continue;
            const species = rng.weighted(BIOMES[biomeKey()].trees);
            const scale = rng.range(0.85, 1.2);
            // 길가 나무는 길 쪽으로 조금 기울어 터널을 만든다.
            const toward = band.from < 6 ? -side * rng.range(-0.02, 0.09) : rng.range(-0.04, 0.04);
            e.set(rng.range(-0.03, 0.03), rng.range(0, TAU), -toward);
            p.set(x, groundHeight(x, z) - 0.05, z);
            matrix.compose(p, q.setFromEuler(e), s.set(scale, scale * rng.range(0.9, 1.12), scale));
            trees.push({ species, variant: rng.int(0, VARIANTS[species] - 1), x, z, matrix: matrix.clone() });
            break;
          }
        }
      }
    }
    this.layouts.set(chunk, trees);
    return trees;
  }

  update(first, s) {
    const nearLine = Math.floor(s / REFRESH);
    if (this.first === first && this.nearLine === nearLine) return;
    this.first = first;
    this.nearLine = nearLine;
    const counts = new Map();
    const put = (mesh, matrix) => {
      const n = counts.get(mesh) ?? 0;
      if (n >= CAPACITY) return;
      matrix.toArray(mesh.instanceMatrix.array, n * 16);
      counts.set(mesh, n + 1);
    };
    const casters = [];
    for (let c = first; c < first + WORLD.ahead + 2; c++) {
      for (const tree of this.layout(c)) {
        const set = this.sets[tree.species][tree.variant];
        const ahead = -tree.z - s;
        if (ahead < -12) continue;
        const a = Math.abs(tree.x);
        const beside = a < DETAIL.side;
        put((beside && ahead < DETAIL.wood ? set.near : set.far)[0], tree.matrix);
        // 카메라는 여우보다 4~6 m 뒤에 있다. 다음 갱신까지 자라거나 오므라들 잎을 모두 담는다.
        if (beside && ahead < DETAIL.to - 4 + REFRESH) put(set.near[1], tree.matrix);
        if (!beside || ahead > DETAIL.from - 11) put(set.far[1], tree.matrix);
        if (a < 27 && ahead < 140) casters.push(tree);
      }
    }
    // 달은 앞쪽에 있다. 그림자 지도는 달과 가까운 먼 나무부터 그려야 가려진 잎을 다시 칠하지 않는다.
    casters.sort((a, b) => a.z - b.z);
    for (const tree of casters) for (const mesh of this.sets[tree.species][tree.variant].shade) put(mesh, tree.matrix);
    for (const c of this.layouts.keys()) if (c < first - 1) this.layouts.delete(c);
    for (const variants of Object.values(this.sets)) {
      for (const set of variants) {
        for (const meshes of Object.values(set)) {
          for (const mesh of meshes) {
            const n = counts.get(mesh) ?? 0;
            mesh.count = n;
            mesh.visible = n > 0;
            mesh.instanceMatrix.clearUpdateRanges();
            mesh.instanceMatrix.addUpdateRange(0, n * 16);
            mesh.instanceMatrix.needsUpdate = true;
          }
        }
      }
    }
  }
}
