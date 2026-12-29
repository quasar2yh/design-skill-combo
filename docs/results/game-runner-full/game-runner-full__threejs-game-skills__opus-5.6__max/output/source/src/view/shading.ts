import * as THREE from 'three';
import { FOG, PALETTE } from '../config';

/** 달의 방향. 길 끝, 봉우리 바로 위에 떠서 "달을 향해 달리는" 구도를 만든다. */
export const MOON_DIRECTION = new THREE.Vector3(-0.035, 0.245, -1).normalize();

/** 모든 재질이 함께 쓰는 값. 여기 한 곳만 바꾸면 화면 전체가 따라온다. */
export const shared = {
  uTime: { value: 0 },
  /** 길이 휘어 보이는 정도(좌우, 위아래). 판정에는 영향이 없다. */
  uBend: { value: new THREE.Vector2(0, -0.0005) },
  uFog: { value: new THREE.Vector2(FOG.near, FOG.far) },
  uNight: { value: new THREE.Color(PALETTE.night) },
  uZenith: { value: new THREE.Color('#101b36') },
  uForest: { value: new THREE.Color(PALETTE.forest) },
  uMoonColor: { value: new THREE.Color(PALETTE.moon) },
  uMoonDir: { value: MOON_DIRECTION.clone() },
  uNoise: { value: null as THREE.Texture | null },
  /** 노이즈의 기울기(돌의 굴곡, 나뭇결) */
  uRelief: { value: null as THREE.Texture | null },
  /** 카메라에서 여우까지의 거리(m). 그 사이에 낀 장애물을 옅게 만드는 데 쓴다. */
  uFoxDistance: { value: 6.5 },
};

export const BEND_GLSL = /* glsl */ `
uniform vec2 uBend;
void bendView(inout vec4 p) {
  float d = max(0.0, -p.z - 8.0);
  p.xy += uBend * d * d;
}`;

/**
 * 카메라와 여우 사이에 낀 장애물은 점점이 흩어져 여우를 가리지 않는다. 옆 차선의 것은 화면을 벗어날 때까지 그대로 둔다.
 * centerX는 장애물 한가운데의 화면 가로 위치(시점 좌표)다.
 */
export const NEAR_FADE_GLSL = /* glsl */ `
uniform float uFoxDistance;
float nearFade(vec3 view, float centerX) {
  float dist = length(view);
  float aside = smoothstep(0.35, 0.8, min(abs(centerX), abs(view.x)));
  return max(smoothstep(uFoxDistance - 2.0, uFoxDistance - 0.1, dist), aside * smoothstep(1.2, 2.6, dist));
}`;

export const ATMOSPHERE_GLSL = /* glsl */ `
uniform vec2 uFog;
uniform vec3 uNight;
uniform vec3 uZenith;
uniform vec3 uForest;
uniform vec3 uMoonColor;
uniform vec3 uMoonDir;

// 하늘과 안개가 같은 함수를 쓰므로 먼 물체가 하늘색으로 이음매 없이 녹아든다.
vec3 atmosphere(vec3 dir) {
  vec3 color = mix(uNight, uZenith, smoothstep(0.03, 0.55, dir.y));
  float m = max(dot(dir, uMoonDir), 0.0);
  float wide = m * m; wide *= wide * wide;
  float halo = pow(max(m, 0.0001), 90.0);
  color += uMoonColor * (0.045 * wide + 0.10 * halo);
  return mix(color, uForest * 1.6, smoothstep(0.0, -0.4, dir.y) * 0.7);
}

// 40m까지는 또렷하고, 그 너머부터 거리의 제곱으로 짙어진다.
float fogAmount(float dist) {
  float d = max(0.0, dist - uFog.x) / (uFog.y - uFog.x);
  return 1.0 - exp(-3.6 * d * d);
}`;

export interface ShadeOptions {
  /** 프로그램 캐시 구분용 이름 */
  key: string;
  /** 달빛 테두리 세기 */
  rim?: number;
  /** 테두리를 받을 부분(GLSL 식, 0~1) */
  rimMask?: string;
  /** 안개를 계산할 때 거리에 곱하는 값. 1보다 작으면 멀리서도 더 또렷하다(장애물). */
  fog?: number;
  /** 바람에 흔들리는 정도(높이에 비례) */
  wind?: number;
  uniforms?: Record<string, THREE.IUniform>;
  vertexPars?: string;
  /** begin_vertex 뒤에 넣을 코드. transformed를 바꿀 수 있다. */
  vertexMain?: string;
  fragmentPars?: string;
  /** 조명 계산 전에 diffuseColor를 바꿀 코드 */
  fragmentColor?: string;
  /** 조명 계산이 끝난 outgoingLight를 바꿀 코드 */
  fragmentLight?: string;
}

/** 기본 재질에 숲의 공기(안개·휘어짐·달빛 테두리·바람)를 입힌다. */
export function shade<T extends THREE.Material>(material: T, options: ShadeOptions): T {
  const rim = options.rim ?? 0;
  const fog = options.fog ?? 1;
  const wind = options.wind ?? 0;

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared, options.uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        varying vec3 vAtmoView;
        varying vec3 vAtmoWorld;
        ${BEND_GLSL}
        ${options.vertexPars ?? ''}`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        ${
          wind > 0
            ? `{
          #ifdef USE_INSTANCING
            float windPhase = instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.45;
          #else
            float windPhase = 0.0;
          #endif
          float bendable = max(position.y, 0.0) * ${wind.toFixed(3)};
          transformed.x += (sin(uTime * 1.3 + windPhase) + 0.5 * sin(uTime * 2.9 + windPhase * 1.7)) * bendable;
          transformed.z += cos(uTime * 1.1 + windPhase * 1.3) * bendable * 0.6;
        }`
            : ''
        }
        ${options.vertexMain ?? ''}`,
      )
      .replace(
        '#include <project_vertex>',
        `vec4 atmoWorld = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          atmoWorld = instanceMatrix * atmoWorld;
        #endif
        atmoWorld = modelMatrix * atmoWorld;
        vAtmoWorld = atmoWorld.xyz;
        vec4 mvPosition = viewMatrix * atmoWorld;
        bendView(mvPosition);
        vAtmoView = mvPosition.xyz;
        gl_Position = projectionMatrix * mvPosition;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform sampler2D uNoise;
        varying vec3 vAtmoView;
        varying vec3 vAtmoWorld;
        ${ATMOSPHERE_GLSL}
        ${options.fragmentPars ?? ''}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        ${options.fragmentColor ?? ''}`,
      )
      .replace(
        '#include <opaque_fragment>',
        `${
          rim > 0
            ? `{
          vec3 toEye = normalize(vViewPosition);
          float grazing = 1.0 - saturate(dot(normal, toEye));
          grazing *= grazing * grazing;
          vec3 worldNormal = inverseTransformDirection(normal, viewMatrix);
          float moonSide = 0.25 + 0.75 * saturate(dot(worldNormal, normalize(vec3(uMoonDir.x * 2.0, 0.75, uMoonDir.z))) * 0.7 + 0.35);
          outgoingLight += uMoonColor * grazing * moonSide * ${rim.toFixed(3)} * (${options.rimMask ?? '1.0'});
        }`
            : ''
        }
        ${options.fragmentLight ?? ''}
        #include <opaque_fragment>`,
      )
      .replace(
        '#include <fog_fragment>',
        `{
          float dist = length(vAtmoView);
          vec3 dir = inverseTransformDirection(vAtmoView / max(dist, 0.001), viewMatrix);
          vec3 air = atmosphere(vec3(dir.x, max(dir.y, -0.06), dir.z));
          // 땅 가까이 깔린 옅은 안개. 길 위(가운데)는 비워 둔다.
          float low = smoothstep(1.7, 0.0, vAtmoWorld.y) * smoothstep(4.0, 9.0, abs(vAtmoWorld.x)) * smoothstep(10.0, 34.0, dist);
          low *= 0.18 + 0.5 * texture2D(uNoise, vAtmoWorld.xz * 0.021 + vec2(uTime * 0.012, 0.0)).r;
          float amount = max(fogAmount(dist * ${fog.toFixed(3)}), low * 0.62);
          ${fog < 1 ? 'amount = max(amount, smoothstep(96.0, 111.0, dist)); // 생겨나는 순간이 보이지 않게' : ''}
          gl_FragColor.rgb = mix(gl_FragColor.rgb, air, amount);
        }`,
      );
  };
  material.customProgramCacheKey = () => `shade:${options.key}:${rim}:${fog}:${wind}`;
  return material;
}
