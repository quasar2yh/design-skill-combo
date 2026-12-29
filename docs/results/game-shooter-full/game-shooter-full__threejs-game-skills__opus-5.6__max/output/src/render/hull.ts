import * as THREE from 'three';

export interface HullUniforms {
  uTime: { value: number };
  uFlash: { value: number };
  uCharge: { value: number };
  uRimColor: { value: THREE.Color };
  uRimStrength: { value: number };
}

export interface HullOptions {
  /** 인스턴스마다 iState(vec4: 번쩍임, 충전, 시드, 등장)를 읽는다 */
  instanced?: boolean;
  rim?: THREE.ColorRepresentation;
  rimStrength?: number;
  metalness?: number;
  roughness?: number;
}

export type HullMaterial = THREE.MeshStandardMaterial & { userData: { hull: HullUniforms } };

/**
 * 로봇·드론·구조물이 함께 쓰는 재질. MeshStandardMaterial의 조명과 그림자를 그대로 쓰면서
 * 정점 색, 발광 부위, 회전 날개, 피격 번쩍임(흰색), 가장자리 빛을 더한다.
 */
export function createHullMaterial(options: HullOptions = {}): HullMaterial {
  const uniforms: HullUniforms = {
    uTime: { value: 0 },
    uFlash: { value: 0 },
    uCharge: { value: 0 },
    uRimColor: { value: new THREE.Color(options.rim ?? '#000000') },
    uRimStrength: { value: options.rimStrength ?? 0 },
  };
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    metalness: options.metalness ?? 0.35,
    roughness: options.roughness ?? 0.46,
  }) as HullMaterial;
  material.userData.hull = uniforms;
  const instanced = options.instanced === true;

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
        attribute float aGlow;
        attribute vec3 aSpin;
        uniform float uTime;
        varying float vGlow;
        ${instanced ? 'attribute vec4 iState; varying vec4 vState;' : ''}
        vec2 spinXZ(vec2 p, vec2 pivot, float a) {
          float c = cos(a), s = sin(a);
          p -= pivot;
          return vec2(p.x * c + p.y * s, -p.x * s + p.y * c) + pivot;
        }`,
      )
      .replace(
        '#include <beginnormal_vertex>',
        /* glsl */ `#include <beginnormal_vertex>
        float spinAngle = aSpin.z == 0.0 ? 0.0 : uTime * aSpin.z ${instanced ? '+ iState.z * 40.0' : ''};
        if (aSpin.z != 0.0) objectNormal.xz = spinXZ(objectNormal.xz, vec2(0.0), spinAngle);`,
      )
      .replace(
        '#include <begin_vertex>',
        /* glsl */ `#include <begin_vertex>
        if (aSpin.z != 0.0) transformed.xz = spinXZ(transformed.xz, aSpin.xy, spinAngle);
        vGlow = aGlow;
        ${instanced ? 'vState = iState;' : ''}`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
        varying float vGlow;
        ${instanced ? 'varying vec4 vState;' : ''}
        uniform float uFlash;
        uniform float uCharge;
        uniform vec3 uRimColor;
        uniform float uRimStrength;`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        /* glsl */ `#include <emissivemap_fragment>
        float hullCharge = ${instanced ? 'vState.y' : 'uCharge'};
        totalEmissiveRadiance += vColor.rgb * vGlow * (1.0 + hullCharge * 2.2);
        diffuseColor.rgb *= 1.0 - min(vGlow, 1.0) * 0.85;
        float rimNdv = saturate(dot(normal, normalize(vViewPosition + vec3(1e-5))));
        float rim = 1.0 - rimNdv;
        rim *= rim;
        totalEmissiveRadiance += uRimColor * (rim * uRimStrength);`,
      )
      .replace(
        '#include <opaque_fragment>',
        /* glsl */ `float hullFlash = ${instanced ? 'vState.x' : 'uFlash'};
        outgoingLight = mix(outgoingLight, vec3(1.25), clamp(hullFlash, 0.0, 1.0));
        ${instanced ? 'outgoingLight += vec3(1.6, 0.25, 0.3) * vState.w;' : ''}
        #include <opaque_fragment>`,
      );
  };
  material.customProgramCacheKey = () => `hull-${instanced ? 'i' : 's'}`;
  return material;
}
