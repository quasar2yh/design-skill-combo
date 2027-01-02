// 그림체: 부드럽게 끊기는 명암 + 테두리 빛 + 잉크 외곽선
import * as THREE from 'three';
import { smooth } from './anim.js';

/** 명암 단계표. 어두운 면은 환경광만 받아서 푸른 기가 돈다. */
const RAMP = (() => {
  const n = 256;
  const data = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const x = i / (n - 1); // 0.5 가 빛과 그늘의 경계
    data[i] = Math.round(255 * (0.66 * smooth(0.5, 0.565, x) + 0.34 * smooth(0.7, 0.8, x)));
  }
  const tex = new THREE.DataTexture(data, n, 1, THREE.RedFormat);
  tex.minFilter = tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
})();

const LIGHTING_TAIL = /* glsl */ `
  {
    vec3 tView = normalize( vViewPosition );
    float tEdge = 1.0 - saturate( dot( normal, tView ) );
    float tAA = fwidth( tEdge ) + 0.02;
    float tRim = smoothstep( 0.66 - tAA, 0.66 + tAA, tEdge ) * saturate( normal.y * 0.9 + 0.35 );
    outgoingLight += uRimColor * ( diffuseColor.rgb + 0.05 ) * tRim * uRim;
    #if NUM_DIR_LIGHTS > 0
      vec3 tHalf = normalize( directionalLights[ 0 ].direction + tView );
      float tShine = dot( normal, tHalf );
      float tShineAA = fwidth( tShine ) + 0.002;
      outgoingLight += uGloss * smoothstep( uGlossEdge - tShineAA, uGlossEdge + tShineAA, tShine );
    #endif
  }
`;

// three.js 기본 그림자 필터는 픽셀마다 난수로 표본을 돌려서 경계가 지글거린다.
// 무늬가 없는 3×3 필터로 바꾸고, 만화 그림자답게 경계를 또렷하게 다듬는다
const SHADOW_FILTER = THREE.ShaderChunk.shadowmap_pars_fragment.replace(
  /float phi = interleavedGradientNoise\( gl_FragCoord\.xy \) \* PI2;\s+shadow = \([^;]+;/,
  /* glsl */ `shadow = 0.0;
  for ( int i = -1; i <= 1; i ++ ) for ( int j = -1; j <= 1; j ++ ) {
    float w = float( ( 2 - abs( i ) ) * ( 2 - abs( j ) ) ) / 16.0;
    shadow += w * texture( shadowMap, vec3( shadowCoord.xy + vec2( i, j ) * radius, shadowCoord.z ) );
  }
  shadow = smoothstep( 0.2, 0.8, shadow );`,
);

let materialId = 0;

/**
 * 툰 재질.
 *  pattern      : 조각 셰이더에서 diffuseColor.rgb 를 바꾸는 GLSL (vRest = 변형 전 좌표)
 *  lit          : 빛 계산이 끝난 뒤 reflectedLight 를 바꾸는 GLSL
 *  vertexMove   : 정점 셰이더에서 transformed 를 바꾸는 GLSL
 *  vertexNormal : 정점 셰이더에서 objectNormal 을 바꾸는 GLSL
 */
export function toon({
  color = '#ffffff',
  rim = 0.42,
  rimColor = '#cfe2ff',
  gloss = 0,
  glossEdge = 0.985,
  pattern = '',
  patternHead = '',
  lit = '',
  vertexHead = '',
  vertexMove = '',
  vertexNormal = '',
  uniforms = {},
  ...rest
} = {}) {
  const mat = new THREE.MeshToonMaterial({ color, gradientMap: RAMP, ...rest });
  const own = {
    uRim: { value: rim },
    uRimColor: { value: new THREE.Color(rimColor) },
    uGloss: { value: gloss },
    uGlossEdge: { value: glossEdge },
    ...uniforms,
  };
  mat.userData.uniforms = own;
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, own);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vRest;\n${vertexHead}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${vertexNormal}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvRest = position;\n${vertexMove}`);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vRest;
        uniform float uRim; uniform vec3 uRimColor; uniform float uGloss; uniform float uGlossEdge;
        ${patternHead}`,
      )
      .replace('#include <shadowmap_pars_fragment>', SHADOW_FILTER)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${pattern}`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n${lit}`)
      .replace('#include <opaque_fragment>', `${LIGHTING_TAIL}\n#include <opaque_fragment>`);
  };
  const key = pattern || vertexMove || vertexNormal ? `toon-${materialId++}` : 'toon-plain';
  mat.customProgramCacheKey = () => key;
  return mat;
}

export const ink = {
  /** 화면 높이에 대한 선 굵기 비율 */
  width: { value: 0.0023 },
};

const inkCache = new Map();

function inkMaterial({ color, width, lift, vertexHead, vertexMove, uniforms, key }) {
  const id = `${color}|${width}|${lift}|${key}`;
  if (inkCache.has(id)) return inkCache.get(id);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {
      uInk: { value: new THREE.Color(color) },
      uInkWidth: ink.width,
      uInkScale: { value: width },
      uInkLift: { value: lift },
      ...uniforms,
    },
    vertexShader: /* glsl */ `
      #include <common>
      #include <skinning_pars_vertex>
      uniform float uInkWidth; uniform float uInkScale; uniform float uInkLift;
      ${vertexHead}
      void main() {
        vec3 objectNormal = normal;
        vec3 transformed = position;
        ${vertexMove}
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <skinning_vertex>
        vec4 mv = vec4( transformed, 1.0 );
        #ifdef USE_INSTANCING
          mat3 im = mat3( instanceMatrix );
          objectNormal = im * ( objectNormal / max( vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) ), vec3( 1e-8 ) ) );
          mv = instanceMatrix * mv;
        #endif
        vec3 n = normalize( normalMatrix * objectNormal );
        mv = modelViewMatrix * mv;
        float dist = -mv.z;
        // 멀리 있을수록 선을 조금 가늘게 해서 작은 캐릭터가 뭉개지지 않게 한다
        float far = mix( 1.0, 0.6, smoothstep( 5.0, 13.0, dist ) );
        mv.xyz += n * uInkWidth * uInkScale * far * 2.0 * dist / projectionMatrix[ 1 ][ 1 ];
        gl_Position = projectionMatrix * mv;
        // 깊이만 조금 앞으로 당긴다. 부리처럼 얼굴에 박힌 부품도 맞닿은 자리에 선이 이어진다
        vec4 front = projectionMatrix * vec4( mv.xy, mv.z + uInkLift, 1.0 );
        gl_Position.z = front.z / front.w * gl_Position.w;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uInk;
      void main() {
        gl_FragColor = vec4( uInk, 1.0 );
        #include <colorspace_fragment>
      }`,
  });
  inkCache.set(id, mat);
  return mat;
}

/** 메시에 잉크 외곽선(뒤집힌 껍데기)을 붙인다 */
export function addInk(mesh, { color = '#1f2850', width = 1, lift = 0, vertexHead = '', vertexMove = '', uniforms = {}, key = '' } = {}) {
  const mat = inkMaterial({ color, width, lift, vertexHead, vertexMove, uniforms, key });
  let line;
  if (mesh.isInstancedMesh) {
    line = new THREE.InstancedMesh(mesh.geometry, mat, mesh.count);
    line.instanceMatrix = mesh.instanceMatrix;
    line.frustumCulled = false;
  } else if (mesh.isSkinnedMesh) {
    line = new THREE.SkinnedMesh(mesh.geometry, mat);
    line.bind(mesh.skeleton, mesh.bindMatrix);
    line.frustumCulled = false;
  } else {
    line = new THREE.Mesh(mesh.geometry, mat);
  }
  line.castShadow = line.receiveShadow = false;
  line.name = 'ink';
  mesh.add(line);
  return mesh;
}
