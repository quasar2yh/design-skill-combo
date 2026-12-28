/**
 * 모든 재질이 함께 쓰는 환경 값.
 *  - 길 굽이: 게임 논리는 직선 위에서 돌아가고, 정점 셰이더가 거리별 오프셋(LUT)을
 *    더해 길을 휘게 한다. 그림자 좌표는 휘기 전 위치로 계산하므로 어긋나지 않는다.
 *  - 공기: 하늘, 땅, 나무, 볼류메트릭 달빛이 같은 산란식을 쓴다.
 */
import * as THREE from 'three';
import { Rng, TAU, smoothstep } from '../core/math.js';

export const BEND_SAMPLES = 56;
export const BEND_STEP = 4;

export const env = {
  uTime: { value: 0 },
  uBend: { value: Array.from({ length: BEND_SAMPLES }, () => new THREE.Vector2()) },
  uBendZ: { value: 0 },
  // 같은 굽이를 가까운 80 m에서 d²(a + bd + cd²)로 근사한 값. 광선 행진처럼 반복이 많은 곳에서 쓴다.
  uBendFit: { value: [new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2()] },
  uMoonDir: { value: new THREE.Vector3(0, 0.28, -0.96) },
  uMoonColor: { value: new THREE.Color(0.72, 0.85, 1.0) },
  uAirAmbient: { value: new THREE.Color(0.02, 0.04, 0.075) },
  uAirMoon: { value: new THREE.Color(0.5, 0.68, 0.9) },
  // x: 밀도(1/m), y: 높이 감쇠(1/m), z: 기준 높이, w: 볼류메트릭이 맡는 거리(m)
  uAirShape: { value: new THREE.Vector4(0.0115, 0.085, 0, 0) },
  uWind: { value: new THREE.Vector3(0.8, 0.35, 1) }, // xz 방향, z=세기
  uFoxPos: { value: new THREE.Vector3() },
  uFoxLight: { value: new THREE.Color(0, 0, 0) }, // 여우불이 주변을 비추는 빛
  uNoise: { value: null },
  uOpen: { value: 0.3 }, // 그림자 지도 바깥 숲이 받는 달빛의 비율
};

export const BEND_GLSL = /* glsl */ `
uniform vec2 uBend[${BEND_SAMPLES}];
uniform float uBendZ;
vec2 bendOffset(float worldZ) {
  float d = max(uBendZ - worldZ, 0.0) * ${(1 / BEND_STEP).toFixed(4)};
  float i = min(floor(d), ${(BEND_SAMPLES - 2).toFixed(1)});
  int k = int(i);
  return mix(uBend[k], uBend[k + 1], d - i);
}
vec3 bendWorld(vec3 p) { p.xy += bendOffset(p.z); return p; }
`;

export const AIR_GLSL = /* glsl */ `
uniform vec3 uAirAmbient;
uniform vec3 uAirMoon;
uniform vec4 uAirShape;
uniform vec3 uMoonDir;
float airPhase(float c) {
  const float g = 0.70;
  float hg = (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * c, 1.5);
  return 0.045 * hg + 0.022 * (1.0 + c * c);
}
float airDepth(vec3 ro, vec3 rd, float dist) {
  float a = uAirShape.x * exp(-uAirShape.y * (ro.y - uAirShape.z));
  float m = clamp(uAirShape.y * rd.y * dist, -4.0, 60.0);
  float f = abs(m) < 1e-3 ? 1.0 - 0.5 * m : (1.0 - exp(-m)) / m;
  return a * dist * f;
}
vec3 applyAir(vec3 color, vec3 ro, vec3 p) {
  vec3 v = p - ro;
  float dist = length(v);
  vec3 rd = v / max(dist, 1e-4);
  float T = exp(-airDepth(ro, rd, dist));
  float Tn = exp(-airDepth(ro, rd, min(dist, uAirShape.w)));
  return color * T + uAirAmbient * (1.0 - T) + uAirMoon * airPhase(dot(rd, uMoonDir)) * (Tn - T);
}
`;

const PROJECT = /* glsl */ `
vec4 mvPosition = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelMatrix * mvPosition;
/*WORLD*/
vWorld = mvPosition.xyz;
vBent = bendWorld(vWorld);
mvPosition = viewMatrix * vec4(vBent, 1.0);
gl_Position = projectionMatrix * mvPosition;
`;

// 달빛(그림자 적용 후)을 따로 받아 두면 잎의 투과광이나 가장자리 빛에 쓸 수 있다.
const LIGHTS_BEGIN = () =>
  `vec3 moonLit = vec3(0.0);\n${THREE.ShaderChunk.lights_fragment_begin.replace(
    'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\n\t}\n\t#pragma unroll_loop_end\n\n#endif\n\n#if ( NUM_RECT_AREA_LIGHTS',
    'directLight.color *= mix(1.0, uOpen, smoothstep(19.0, 24.0, abs(vWorld.x)));\n\t\tmoonLit += directLight.color;\n\t\tRE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\n\t}\n\t#pragma unroll_loop_end\n\n#endif\n\n#if ( NUM_RECT_AREA_LIGHTS',
  )}`;

const FOX_LIGHT = /* glsl */ `
{
  vec3 toFox = uFoxPos - vWorld;
  float d2 = dot(toFox, toFox);
  float facing = saturate(dot(normal, (viewMatrix * vec4(toFox * inversesqrt(d2 + 0.01), 0.0)).xyz) * 0.65 + 0.35);
  reflectedLight.directDiffuse += uFoxLight * diffuseColor.rgb * facing * exp(-d2 * 0.07) / (0.5 + d2);
}
`;

/**
 * three 기본 재질에 길 굽이와 공기를 입힌다. 추가 GLSL 조각은 parts로 넘긴다.
 *  vertexHead / vertexNormal / vertexBody / vertexWorld
 *  fragmentHead / color / rough / normal / lights / final
 *  self: true면 여우불 조명을 받지 않는다(여우 자신)
 */
export function patchMaterial(material, key, parts = {}, uniforms = {}) {
  material.fog = false;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, env, uniforms);
    material.userData.uniforms = shader.uniforms;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>\n${BEND_GLSL}\nuniform float uTime;\nuniform vec3 uWind;\nuniform vec3 uFoxPos;\nuniform sampler2D uNoise;\nvarying vec3 vWorld;\nvarying vec3 vBent;\n${parts.vertexHead ?? ''}`,
      )
      .replace(
        '#include <beginnormal_vertex>',
        `#include <beginnormal_vertex>\n${parts.vertexNormal ?? ''}`,
      )
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${parts.vertexBody ?? ''}`)
      .replace('#include <project_vertex>', PROJECT.replace('/*WORLD*/', parts.vertexWorld ?? ''));

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\n${AIR_GLSL}\nuniform float uTime;\nuniform vec3 uFoxPos;\nuniform vec3 uFoxLight;\nuniform float uOpen;\nuniform sampler2D uNoise;\nvarying vec3 vWorld;\nvarying vec3 vBent;\n${parts.fragmentHead ?? ''}`,
      )
      .replace('#include <map_fragment>', `#include <map_fragment>\n${parts.color ?? ''}`)
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>\n${parts.rough ?? ''}`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>\n${parts.normal ?? ''}`,
      )
      .replace('#include <lights_fragment_begin>', LIGHTS_BEGIN())
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n${parts.self ? '' : FOX_LIGHT}\n${parts.lights ?? ''}`)
      .replace(
        '#include <opaque_fragment>',
        `${parts.final ?? ''}\noutgoingLight = applyAir(outgoingLight, cameraPosition, vBent);\n#include <opaque_fragment>`,
      );
  };
  material.customProgramCacheKey = () => `yeou:${key}`;
  return material;
}

function fitBend(table) {
  // d = 28, 52, 80 m 세 점을 정확히 지나는 이차 보간(뉴턴 차분)
  const d = [28, 52, 80];
  const [a, b, c] = env.uBendFit.value;
  for (const axis of ['x', 'y']) {
    const f = d.map((v) => table[v / BEND_STEP][axis] / (v * v));
    const f01 = (f[1] - f[0]) / (d[1] - d[0]);
    const f12 = (f[2] - f[1]) / (d[2] - d[1]);
    const f012 = (f12 - f01) / (d[2] - d[0]);
    c[axis] = f012;
    b[axis] = f01 - f012 * (d[0] + d[1]);
    a[axis] = f[0] - f01 * d[0] + f012 * d[0] * d[1];
  }
}

/** 길의 방향과 기울기를 거리 s의 함수로 정의하고, 여우 앞쪽 오프셋 표를 채운다. */
export class Trail {
  constructor(seed) {
    const r = new Rng(seed ^ 0x51ed);
    this.phase = [r.range(0, TAU), r.range(0, TAU), r.range(0, TAU), r.range(0, TAU)];
  }

  heading(s) {
    const [a, b] = this.phase;
    const ramp = smoothstep(10, 190, s);
    return ramp * (0.3 * Math.sin((s * TAU) / 640 + a) + 0.1 * Math.sin((s * TAU) / 270 + b));
  }

  slope(s) {
    const [, , c, d] = this.phase;
    const ramp = smoothstep(10, 190, s);
    return ramp * (0.034 * Math.sin((s * TAU) / 430 + c) + 0.018 * Math.sin((s * TAU) / 175 + d));
  }

  update(s) {
    const table = env.uBend.value;
    const h0 = this.heading(s);
    const g0 = this.slope(s);
    let x = 0;
    let y = 0;
    const half = BEND_STEP / 2;
    for (let k = 0; k < BEND_SAMPLES; k++) {
      const d = k * BEND_STEP;
      table[k].set(x, y - (d * d) / 5200);
      const mid = s + d + half;
      x += (this.heading(mid) - h0) * BEND_STEP;
      y += (this.slope(mid) - g0) * BEND_STEP;
    }
    env.uBendZ.value = -s;
    fitBend(table);
  }
}

/** 길 기준 방위각/고도를 세계 방향으로 바꾼다. 정면은 -Z, 오른쪽은 +X. */
export function directionFrom(azimuth, elevation, out = new THREE.Vector3()) {
  const c = Math.cos(elevation);
  return out.set(Math.sin(azimuth) * c, Math.sin(elevation), -Math.cos(azimuth) * c);
}
