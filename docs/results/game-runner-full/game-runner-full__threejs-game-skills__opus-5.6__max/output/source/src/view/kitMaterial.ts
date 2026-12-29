import * as THREE from 'three';
import { NEAR_FADE_GLSL, shade } from './shading';
import { RELIEF_RANGE } from './textures';

export interface KitOptions {
  key: string;
  rim: number;
  /** 장애물: 멀리서도 읽히게 안개를 덜 받고, 부서질 때 빛으로 흩어지며, 여우 앞을 가리면 옅어진다. */
  obstacle?: boolean;
}

/** 나무·돌·잎이 함께 쓰는 재질. 정점 색과 aFx(표면 종류)만으로 모든 소품을 그린다. */
export function createKitMaterial(atlas: THREE.Texture, options: KitOptions): THREE.MeshLambertMaterial {
  const obstacle = options.obstacle ?? false;
  const material = shade(
    new THREE.MeshLambertMaterial({
      vertexColors: true,
      map: atlas,
      alphaTest: obstacle ? 0.3 : 0.42,
      alphaToCoverage: true,
      side: THREE.DoubleSide,
    }),
    {
      key: options.key,
      rim: options.rim,
      // 테두리 빛은 멀리서 모양을 읽으라고 있는 것. 가까이에서는 줄여야 돌이 유리처럼 보이지 않는다.
      rimMask: obstacle
        ? 'vFx > 0.001 ? 0.0 : 0.3 + 0.7 * smoothstep(5.0, 14.0, length(vAtmoView)) + 0.9 * smoothstep(18.0, 60.0, length(vAtmoView))'
        : 'vFx > 0.001 ? 0.0 : 0.3 + 0.7 * smoothstep(5.0, 17.0, length(vAtmoView))',
      fog: obstacle ? 0.8 : 1,
      vertexPars: `attribute float aFx;
        varying float vFx;
        ${obstacle ? 'attribute float aBreak;\nvarying float vBreak;\nvarying float vCenterX;' : ''}`,
      vertexMain: `vFx = aFx;
        #ifdef USE_INSTANCING
        {
          float leaf = max(aFx, 0.0);
          float phase = instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.45 + position.y * 0.6;
          transformed.x += (sin(uTime * 1.25 + phase) + 0.5 * sin(uTime * 2.7 + phase * 1.9 + position.x)) * 0.075 * leaf;
          transformed.z += cos(uTime * 1.05 + phase * 1.2) * 0.05 * leaf;
        }
        #endif
        ${
          obstacle
            ? `vBreak = aBreak;
        vCenterX = (viewMatrix * vec4(instanceMatrix[3].xyz, 1.0)).x;
        float broken = max(aBreak, 0.0);
        transformed += objectNormal * broken * 0.12;
        transformed.y -= broken * broken * 0.3 * position.y;`
            : ''
        }`,
      fragmentPars: `varying float vFx;
        uniform sampler2D uRelief;
        // 돌과 껍질의 잔 굴곡이 기운 방향(월드). 아래에서 법선을 눕히는 데 쓴다.
        vec3 slope = vec3(0.0);
        ${obstacle ? `varying float vBreak;\nvarying float vCenterX;\n${NEAR_FADE_GLSL}` : ''}`,
      fragmentColor: `
        if (vFx <= 0.001 && vFx > -0.05) {
          float around = vAtmoWorld.x * 1.3 + vAtmoWorld.z * 1.3;
          if (vFx < -0.005) {
            // 돌: 세 방향에서 비춘 거친 결, 가는 금, 윗면을 덮은 이끼
            vec3 face = inverseTransformDirection(normalize(vNormal), viewMatrix);
            vec3 share = face * face;
            vec3 q = vAtmoWorld * 0.34;
            vec3 big = texture2D(uNoise, q.zy).rgb * share.x + texture2D(uNoise, q.xz + 0.37).rgb * share.y + texture2D(uNoise, q.xy + 0.71).rgb * share.z;
            q *= 3.3;
            vec3 grit = texture2D(uNoise, q.zy).rgb * share.x + texture2D(uNoise, q.xz).rgb * share.y + texture2D(uNoise, q.xy).rgb * share.z;
            float crack = smoothstep(0.035, 0.004, abs(big.r - 0.46)) * smoothstep(0.32, 0.5, big.g);
            diffuseColor.rgb *= (0.36 + 0.5 * big.b + 0.35 * grit.g + 0.5 * grit.b) * (1.0 - 0.6 * crack) * ${obstacle ? '1.6' : '1.0'};
            float cover = smoothstep(0.58, 0.82, face.y * 0.62 + big.g * 0.62 + grit.b * 0.18);
            vec2 sx = texture2D(uRelief, q.zy).rg - 0.5;
            vec2 sy = texture2D(uRelief, q.xz).rg - 0.5;
            vec2 sz = texture2D(uRelief, q.xy).rg - 0.5;
            slope = (vec3(0.0, sx.yx) * share.x + vec3(sy.x, 0.0, sy.y) * share.y + vec3(sz, 0.0) * share.z) * (${RELIEF_RANGE.stone.toFixed(1)} * (1.0 - 0.5 * cover));
            vec3 moss = mix(vec3(0.010, 0.036, 0.026), vec3(0.058, 0.150, 0.100), grit.b * 0.75 + grit.g * 0.45 - 0.12);
            diffuseColor.rgb = mix(diffuseColor.rgb, moss * ${obstacle ? '1.35' : '0.9'}, cover * ${obstacle ? '0.96' : '0.7'});
          } else {
            // 나무: 결을 따라 길게. 밝은 줄기(자작나무)에는 가로 무늬를 얹는다.
            vec2 along = ${obstacle ? 'vec2(vAtmoWorld.x * 0.16, (vAtmoWorld.y + vAtmoWorld.z) * 1.05)' : 'vec2(around * 0.7, vAtmoWorld.y * 0.11)'};
            float grain = texture2D(uNoise, along).b;
            vec2 rib = (texture2D(uRelief, along).ba - 0.5) * ${(RELIEF_RANGE.grain * 0.02).toFixed(1)};
            slope = ${obstacle ? 'vec3(rib.x * 0.16, rib.yy * 1.05)' : 'vec3(rib.x * 0.91, rib.y * 0.11, rib.x * 0.91)'};
            float pale = ${obstacle ? '0.0' : 'smoothstep(0.30, 0.42, vColor.b)'};
            float band = texture2D(uNoise, vec2(around * 0.16, vAtmoWorld.y * 1.15)).b;
            float scar = smoothstep(0.60, 0.72, band);
            diffuseColor.rgb *= mix(0.55 + 0.9 * grain, 1.12 - 0.86 * scar, pale);
          }
        }
        ${
          obstacle
            ? `float leafEdge = vFx > 0.001 ? 1.0 - smoothstep(0.34, 0.8, diffuseColor.a) : 0.0;
          float screen = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
          if (vBreak > -0.5 && nearFade(vAtmoView, vCenterX) < screen) discard;
          float ash = 1.0;
          if (vBreak > 0.0) {
            ash = texture2D(uNoise, vec2(vAtmoWorld.x + vAtmoWorld.z * 0.6, vAtmoWorld.y + vAtmoWorld.z * 0.3) * 0.42).b - 0.16 - sqrt(vBreak) * 0.86;
            if (ash < 0.0) discard;
          }`
            : ''
        }`,
      fragmentLight: `
        vec3 up = inverseTransformDirection(normal, viewMatrix);
        if (vFx > 0.001) {
          // 잎 뭉치 윗면에만 얹히는 달빛
          float crown = saturate(up.y);
          outgoingLight += uMoonColor * diffuseColor.rgb * crown * crown * 0.5;
        }
        float self = max(-vFx, 0.0);
        outgoingLight += vColor.rgb * self * (0.85 + 0.15 * sin(uTime * 2.3 + vAtmoWorld.z));
        ${
          obstacle
            ? `// 윗면에 고이는 달빛과 잎 가장자리의 은빛
          outgoingLight += uMoonColor * diffuseColor.rgb * saturate(up.y) * 0.55;
          outgoingLight += uMoonColor * leafEdge * 0.34;
          if (vBreak > 0.0) outgoingLight += uMoonColor * 0.42 * smoothstep(0.03, 0.0, ash);`
            : ''
        }`,
    },
  );
  // 잎 카드의 뒷면도 앞면과 같은 빛을 받아야 한 덩어리로 보인다.
  const inject = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    inject.call(material, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      `${THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', '')}
      {
        vec3 tilt = (viewMatrix * vec4(slope, 0.0)).xyz;
        normal = normalize(normal - tilt + normal * dot(tilt, normal));
      }`,
    );
  };
  return material;
}
