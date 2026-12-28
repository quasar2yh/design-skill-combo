/** 숲길과 양옆 둔덕. 길은 달빛을 받는 밝은 흙, 숲 바닥은 이끼와 낙엽. */
import * as THREE from 'three';
import { WORLD } from '../config.js';
import { noise2, smoothstep } from '../core/math.js';
import { patchMaterial } from './env.js';

const PERIOD = WORLD.chunk * WORLD.templates;
const V = new THREE.Vector3();

/** z 방향으로 PERIOD마다 반복되는 땅 높이. 배치와 렌더링이 같은 함수를 쓴다. */
export function groundHeight(x, z) {
  const a = Math.abs(x);
  const s = x < 0 ? 11 : 23;
  const n = (freq, seed) => noise2(x * freq, z * freq, PERIOD * freq, seed);
  const bank = 0.3 + 0.85 * noise2(0.5, z * 0.075, PERIOD * 0.075, s);
  let h = bank * smoothstep(3.3, 6.6, a);
  // 숲은 길을 감싸는 골짜기다. 양옆이 높아 지평선이 드러나지 않는다.
  h += 0.105 * Math.max(0, a - 6.5) ** 1.12;
  h += (n(0.05, s + 1) - 0.5) * 2.6 * smoothstep(6, 18, a);
  h += (n(0.2, s + 2) - 0.5) * 0.62 * smoothstep(4.2, 7.5, a);
  h += (n(0.8, s + 3) - 0.5) * 0.16 * smoothstep(3.1, 4.6, a);
  h += (n(0.4, 7) - 0.5) * 0.05 * (1 - smoothstep(2.6, 3.6, a));
  return h - 0.02;
}

const COLUMNS = [0, 0.55, 1.1, 1.65, 2.2, 2.75, 3.2, 3.6, 4, 4.5, 5, 5.6, 6.3, 7.2, 8.3, 9.6, 11.2, 13.2, 15.6, 18.5, 22, 27, 34, 44, 60];

function buildChunk(template) {
  const xs = [...COLUMNS.slice(1).map((x) => -x).reverse(), ...COLUMNS];
  const rows = WORLD.chunk;
  const position = [];
  const normal = [];
  const index = [];
  const v = new THREE.Vector3();
  for (let r = 0; r <= rows; r++) {
    const z = -(template * WORLD.chunk + (r / rows) * WORLD.chunk);
    for (const x of xs) {
      position.push(x, groundHeight(x, z), -(r / rows) * WORLD.chunk);
      const e = 0.35;
      v.set(
        groundHeight(x - e, z) - groundHeight(x + e, z),
        2 * e,
        groundHeight(x, z - e) - groundHeight(x, z + e),
      ).normalize();
      normal.push(v.x, v.y, v.z);
    }
  }
  const w = xs.length;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < w - 1; c++) {
      const a = r * w + c;
      index.push(a, a + 1, a + w, a + 1, a + w + 1, a + w);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  g.setIndex(index);
  return g;
}

const HEAD = /* glsl */ `
uniform sampler2D uDirt;
uniform sampler2D uDirtN;
uniform sampler2D uFloor;
uniform sampler2D uFloorN;
uniform vec3 uGroundTint;
uniform vec4 uPaws[4]; // 발자리 xz, 번짐의 역수, 세기
uniform vec4 uBelly; // 몸 가운데 xz, 몸이 향한 쪽
uniform float uBellyShade;
vec4 gDirtN;
vec4 gFloorN;
float gPath;
float gWet;
`;

const COLOR = /* glsl */ `
{
  vec2 w = vWorld.xz;
  vec4 m = texture2D(uNoise, w * vec2(0.031, 0.037));
  vec4 k = texture2D(uNoise, w * 0.17);
  vec4 d = texture2D(uDirt, w / 2.5);
  vec4 f = texture2D(uFloor, w / 2.1);
  gDirtN = texture2D(uDirtN, w / 2.5);
  gFloorN = texture2D(uFloorN, w / 2.1);

  float edge = abs(vWorld.x + (m.r - 0.5) * 0.9) + (k.g - 0.5) * 1.35;
  float path = 1.0 - smoothstep(2.75, 3.75, edge);
  gPath = smoothstep(0.36, 0.64, path + (d.a - f.a) * 0.55);

  vec3 dirt = mix(vec3(0.13, 0.115, 0.10), vec3(0.43, 0.40, 0.355), d.r);
  dirt *= vec3(0.80, 0.755, 0.70) * (0.78 + 0.5 * m.b * m.g + 0.24 * k.r);
  dirt = mix(dirt, vec3(0.34, 0.24, 0.15) * (0.6 + 0.7 * d.r), d.g * 0.6);
  dirt = mix(dirt, vec3(0.15) + vec3(0.27, 0.275, 0.28) * d.r, d.b * 0.8);
  // 발길이 잦은 세 줄은 조금 더 닳아 밝다.
  float lane = abs(fract(vWorld.x / 2.2 + 0.5) - 0.5) * 2.2;
  dirt *= 0.86 + 0.26 * smoothstep(0.95, 0.25, lane + (k.r - 0.5) * 0.5);

  vec3 moss = mix(vec3(0.014, 0.03, 0.018), vec3(0.085, 0.145, 0.06), f.r);
  vec3 litter = mix(vec3(0.05, 0.034, 0.024), vec3(0.27, 0.18, 0.11), f.r);
  vec3 soil = vec3(0.045, 0.036, 0.028);
  vec3 floorColor = mix(mix(soil, moss, f.b), litter, f.g * 0.85);
  // 길에서 멀어지면 풀과 덤불로 뒤덮인 비탈이 된다. 얼룩진 어두운 층으로 잇는다.
  float wild = smoothstep(5.0, 15.0, abs(vWorld.x));
  float tuft = smoothstep(0.35, 0.75, k.g * 0.6 + texture2D(uNoise, w * vec2(0.31, 0.23)).r * 0.55);
  floorColor = mix(floorColor, mix(vec3(0.012, 0.022, 0.016), vec3(0.07, 0.088, 0.05), tuft), wild * 0.8);
  floorColor *= uGroundTint * 0.72;

  diffuseColor.rgb = mix(floorColor, dirt, gPath);
  float ao = mix(gFloorN.z, gDirtN.z, gPath);
  diffuseColor.rgb *= 0.5 + 0.5 * ao;

  // 물기: 낮은 곳에 얕게 고여 달빛을 되비춘다.
  float puddle = smoothstep(0.56, 0.68, texture2D(uNoise, w * vec2(0.043, 0.026) + 0.37).g + (0.42 - d.a) * 0.35);
  gWet = puddle * gPath;
  diffuseColor.rgb *= mix(1.0, 0.42, gWet);
}
`;

const ROUGH = /* glsl */ `
roughnessFactor = mix(0.94, 0.78 - 0.2 * gDirtN.w, gPath);
roughnessFactor = mix(roughnessFactor, 0.2, gWet);
`;

const NORMAL = /* glsl */ `
{
  vec2 g = mix((gFloorN.xy - 0.5) * 2.0 * 1.25, (gDirtN.xy - 0.5) * 2.0 * 1.1, gPath);
  g *= mix(1.0, 0.16, gWet);
  normal = normalize(normal + viewMatrix[0].xyz * g.x + viewMatrix[2].xyz * g.y);
}
`;

// 젖은 자리에는 하늘과 달무리가 비친다.
const LIGHTS = /* glsl */ `
{
  vec3 r = inverseTransformDirection(reflect(-geometryViewDir, normal), viewMatrix);
  r.y = abs(r.y);
  float mu = max(dot(r, uMoonDir), 0.0);
  vec3 sky = uAirAmbient * 1.4 + uAirMoon * (0.10 * pow(mu, 6.0) + 0.5 * pow(mu, 60.0));
  // 숲 바닥은 이끼와 풀이 서로 가려, 달을 마주 보아도 모래처럼 번들거리지 않는다.
  reflectedLight.directSpecular *= mix(0.12, 1.0, gPath);
  // 젖은 자리에 맺히는 달은 번지되 하얗게 날아가지 않게 누른다.
  reflectedLight.directSpecular *= 1.0 / (1.0 + 0.55 * max(reflectedLight.directSpecular.g, 0.0));
  float fresnel = 0.03 + 0.97 * pow(1.0 - saturate(dot(normal, geometryViewDir)), 5.0);
  reflectedLight.indirectSpecular += sky * fresnel * gWet;

  // 발밑과 배 아래에는 하늘빛도 여우불도 잘 닿지 않는다.
  vec2 under = vWorld.xz - uBelly.xy;
  if (dot(under, under) < 2.4) {
    float along = dot(under, uBelly.zw);
    float across = dot(under, vec2(-uBelly.w, uBelly.z));
    float belly = 1.0 - uBellyShade * exp(-(2.4 * along * along + 15.0 * across * across));
    float paws = 1.0;
    for (int i = 0; i < 4; i++) {
      vec2 d = vWorld.xz - uPaws[i].xy;
      paws *= 1.0 - uPaws[i].w * exp(-dot(d, d) * uPaws[i].z);
    }
    reflectedLight.indirectDiffuse *= belly * paws;
    reflectedLight.indirectSpecular *= belly * paws;
    reflectedLight.directDiffuse *= mix(1.0, belly, 0.6) * paws;
    reflectedLight.directSpecular *= paws;
  }
}
`;

export class Terrain {
  constructor(textures) {
    this.group = new THREE.Group();
    this.tint = { value: new THREE.Color(1, 1, 1) };
    this.paws = { value: Array.from({ length: 4 }, () => new THREE.Vector4()) };
    this.belly = { value: new THREE.Vector4(0, 0, 0, 1) };
    this.bellyShade = { value: 0 };
    this.material = patchMaterial(
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 }),
      'terrain',
      { fragmentHead: HEAD, color: COLOR, rough: ROUGH, normal: NORMAL, lights: LIGHTS },
      {
        uDirt: { value: textures.dirt.map },
        uDirtN: { value: textures.dirt.normal },
        uFloor: { value: textures.floor.map },
        uFloorN: { value: textures.floor.normal },
        uGroundTint: this.tint,
        uPaws: this.paws,
        uBelly: this.belly,
        uBellyShade: this.bellyShade,
      },
    );
    this.templates = Array.from({ length: WORLD.templates }, (_, i) => buildChunk(i));
    this.slots = Array.from({ length: WORLD.ahead + 2 }, () => {
      const mesh = new THREE.Mesh(this.templates[0], this.material);
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      mesh.userData.chunk = null;
      this.group.add(mesh);
      return mesh;
    });
  }

  /** 여우가 딛고 선 자리에 그늘을 드리운다. 발이 땅에서 멀어질수록 옅고 넓게 번진다. */
  shadeUnder(fox, height, amount) {
    const { matrix } = fox.model;
    const z = fox.group.position.z;
    fox.rig.toes.forEach((toe, i) => {
      V.copy(toe).applyMatrix4(matrix);
      const lift = Math.max(0, V.y - 0.03);
      this.paws.value[i].set(V.x, V.z + z, 1 / (0.0055 + lift * lift * 0.5), (0.78 * amount) / (1 + 16 * lift));
    });
    V.set(0, 0, 1).transformDirection(matrix);
    this.belly.value.set(matrix.elements[12], z, V.x, V.z);
    this.bellyShade.value = (0.5 * amount) / (1 + 2.4 * height) ** 2;
  }

  /** first번 조각부터 앞으로 필요한 만큼 늘어놓는다. */
  update(first) {
    for (let i = 0; i < this.slots.length; i++) {
      const chunk = first + i;
      const n = this.slots.length;
      const mesh = this.slots[((chunk % n) + n) % n];
      if (mesh.userData.chunk === chunk) continue;
      mesh.userData.chunk = chunk;
      const t = WORLD.templates;
      mesh.geometry = this.templates[((chunk % t) + t) % t];
      mesh.position.z = -chunk * WORLD.chunk;
      mesh.updateMatrixWorld();
    }
  }
}
