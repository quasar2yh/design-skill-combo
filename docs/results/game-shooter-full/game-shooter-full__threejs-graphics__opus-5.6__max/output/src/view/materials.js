// 공용 셰이더 부품: 타일 노이즈, 회전 비상등, 구워 둔 가림(차폐) 맵, 정점 속성 PBR 재질

import * as THREE from 'three';
import { Rng } from '../util.js';

/** 모든 재질이 함께 쓰는 유니폼 */
export const shared = {
  uTime: { value: 0 },
  uNoise: { value: null },
  uBake: { value: null }, // R: 반응로 빛이 닿는 정도, G: 비상등 빛이 닿는 정도, B: 문 앞 붉은빛, A: 접촉 그늘
  uBeaconDir: { value: Array.from({ length: 4 }, () => new THREE.Vector2(0, 1)) },
  uBeaconMix: { value: new THREE.Vector2(0.42, 2.2) }, // x: 항상 켜진 빛, y: 회전하는 빛줄기
  uReactor: { value: 1 }, // 반응로 맥동
};

/** 네 채널 타일 노이즈. R: 큰 얼룩, G: 잔 얼룩, B: 균열형, A: 결(가로로 늘어난 스크래치) */
export function createNoise(size = 256, seed = 7) {
  const rng = new Rng(seed);
  const lattice = (n) => {
    const v = new Float32Array(n * n);
    for (let i = 0; i < v.length; i++) v[i] = rng.next();
    return v;
  };
  const layer = (fx, fy) => {
    const n = Math.max(fx, fy);
    const v = lattice(n);
    return (x, y) => {
      const px = (x / size) * fx;
      const py = (y / size) * fy;
      const ix = Math.floor(px);
      const iy = Math.floor(py);
      let tx = px - ix;
      let ty = py - iy;
      tx = tx * tx * (3 - 2 * tx);
      ty = ty * ty * (3 - 2 * ty);
      const x0 = ix % fx;
      const x1 = (ix + 1) % fx;
      const y0 = (iy % fy) * n;
      const y1 = ((iy + 1) % fy) * n;
      return (v[y0 + x0] * (1 - tx) + v[y0 + x1] * tx) * (1 - ty) + (v[y1 + x0] * (1 - tx) + v[y1 + x1] * tx) * ty;
    };
  };
  const fbm = (start, octaves) => {
    const ls = Array.from({ length: octaves }, (_, i) => layer(start << i, start << i));
    return (x, y) => {
      let s = 0;
      let a = 0.5;
      let t = 0;
      for (const l of ls) {
        s += l(x, y) * a;
        t += a;
        a *= 0.5;
      }
      return s / t;
    };
  };
  const big = fbm(4, 5);
  const fine = fbm(16, 4);
  const ridgeA = fbm(6, 4);
  const streakA = layer(6, 128);
  const streakB = layer(14, 256);
  const data = new Uint8Array(size * size * 4);
  const stretch = (v, lo, hi) => Math.max(0, Math.min(255, ((v - lo) / (hi - lo)) * 255));
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      data[i] = stretch(big(x, y), 0.22, 0.78);
      data[i + 1] = stretch(fine(x, y), 0.25, 0.75);
      data[i + 2] = stretch(1 - Math.abs(ridgeA(x, y) * 2 - 1) * 2, 0.0, 1.0);
      data[i + 3] = stretch(streakA(x, y) * 0.55 + streakB(x, y) * 0.45, 0.15, 0.85);
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 점광원 순서 규칙: 0 = 반응로, 1..4 = 비상등, 그 뒤 = 총구·폭발.
 * 비상등은 도는 빛줄기로, 반응로와 비상등은 상자 뒤로 새지 않도록 구워 둔 가림 값을 곱합니다.
 */
export const LIGHT_PARS = /* glsl */ `
uniform vec2 uBeaconDir[4];
uniform vec2 uBeaconMix;
uniform sampler2D uBake;
uniform float uReactor;
float beaconSweep(vec3 lightPos, vec3 pos, vec2 dir) {
  vec3 w = (vec4(pos - lightPos, 0.0) * viewMatrix).xyz;
  float c = dot(w.xz, dir) / max(length(w.xz), 1e-3);
  float lobe = pow(max(c, 0.0), 9.0) + 0.55 * pow(max(-c, 0.0), 9.0);
  return uBeaconMix.x + uBeaconMix.y * lobe;
}`;

export const lightsChunk = (occlusion) =>
  THREE.ShaderChunk.lights_fragment_begin.replace(
    'getPointLightInfo( pointLight, geometryPosition, directLight );',
    /* glsl */ `getPointLightInfo( pointLight, geometryPosition, directLight );
    #if ( UNROLLED_LOOP_INDEX == 0 )
      directLight.color *= uReactor * ${occlusion ? 'bakeVis.r' : '1.0'};
    #elif ( UNROLLED_LOOP_INDEX < 5 )
      directLight.color *= beaconSweep( pointLight.position, geometryPosition, uBeaconDir[ UNROLLED_LOOP_INDEX - 1 ] ) * ${occlusion ? 'bakeVis.g' : '1.0'};
    #endif`,
  );

const HALF = '20.0';
export const bakeLookup = (worldXZ) => `texture2D( uBake, ( ${worldXZ} + ${HALF} ) / ( 2.0 * ${HALF} ) )`;

/**
 * 정점 속성 PBR 재질. 한 드로우콜 안에서 도장·금속·고무·발광 부품을 모두 표현합니다.
 * instanced: 개체별 속성 iFx = (흰 번쩍임, 발광 배율, 좌우로 벌어지는 거리 m, 어두워짐)
 */
export function hullMaterial({ instanced = false, rim = [0, 0, 0], rimPower = 3, dynamic = true, grime = 1, tread = false } = {}) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: 1 });
  const fx = { value: new THREE.Vector4(0, 1, 0, 0) };
  const extra = {
    uFx: fx,
    uRim: { value: new THREE.Vector4(rim[0], rim[1], rim[2], rimPower) },
    uGrime: { value: grime },
    uBlink: { value: 0 },
    uTread: { value: new THREE.Vector2(0, 0) },
  };
  mat.userData.fx = fx.value;
  mat.userData.u = extra;
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared, extra);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
        attribute vec3 aSurf;
        varying vec3 vSurf;
        varying vec3 vObj;
        varying vec3 vObjN;
        varying vec2 vWorldXZ;
        ${instanced ? 'attribute vec4 iFx;' : 'uniform vec4 uFx;'}
        varying vec4 vFx;`,
      )
      .replace(
        '#include <begin_vertex>',
        /* glsl */ `#include <begin_vertex>
        vSurf = aSurf;
        vObj = position;
        vObjN = normal;
        vFx = ${instanced ? 'iFx' : 'uFx'};
        ${instanced ? 'transformed.x += sign( position.x ) * iFx.z;' : ''}`,
      )
      .replace(
        '#include <project_vertex>',
        /* glsl */ `#include <project_vertex>
        {
          vec4 wp = vec4( transformed, 1.0 );
          #ifdef USE_INSTANCING
            wp = instanceMatrix * wp;
          #endif
          vWorldXZ = ( modelMatrix * wp ).xz;
        }`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
        varying vec3 vSurf;
        varying vec3 vObj;
        varying vec3 vObjN;
        varying vec2 vWorldXZ;
        varying vec4 vFx;
        uniform vec4 uRim;
        uniform float uGrime;
        uniform float uBlink;
        uniform vec2 uTread;
        uniform sampler2D uNoise;
        ${LIGHT_PARS}`,
      )
      .replace(
        '#include <clipping_planes_fragment>',
        /* glsl */ `#include <clipping_planes_fragment>
        // 피격 깜빡임: 격자 무늬로 비쳐 보이게 해 위치는 계속 읽히도록 합니다.
        if ( uBlink > 0.5 && mod( floor( gl_FragCoord.x * 0.5 ) + floor( gl_FragCoord.y * 0.5 ), 2.0 ) < 1.0 ) discard;`,
      )
      .replace(
        '#include <color_fragment>',
        /* glsl */ `#include <color_fragment>
        float glow = vSurf.z;
        vec2 grimeUv = abs( vObjN.y ) > 0.6 ? vObj.xz : ( abs( vObjN.x ) > abs( vObjN.z ) ? vObj.zy : vObj.xy );
        vec4 grimeTex = texture2D( uNoise, grimeUv * 0.45 );
        float dirt = ( grimeTex.r * 0.6 + grimeTex.g * 0.4 - 0.5 ) * uGrime;
        diffuseColor.rgb *= 1.0 + dirt * 0.42;
        ${
          tread
            ? /* glsl */ `if ( vSurf.x > 0.93 ) {
          // 무한궤도 마디: 궤도 둘레 길이를 따라 흐르는 띠
          float side = vObj.x > 0.0 ? uTread.x : uTread.y;
          float s = fract( ( vObj.z * ( vObj.y > 0.17 ? 1.0 : -1.0 ) + side ) * 7.0 );
          float px = fwidth( vObj.z * 7.0 ) + 1e-3;
          float cleat = smoothstep( 0.42 - px, 0.42 + px, abs( s - 0.5 ) * 2.0 );
          diffuseColor.rgb *= mix( 0.45, 2.1, mix( cleat, 0.5, smoothstep( 0.4, 1.0, px ) ) );
        }`
            : ''
        }
        diffuseColor.rgb *= glow > 0.0 ? 0.0 : 1.0 - vFx.w * 0.75;
        ${dynamic ? `vec4 bakeVis = ${bakeLookup('vWorldXZ')};\n bakeVis.rg = mix( vec2( 1.0 ), bakeVis.rg, step( max( abs( vWorldXZ.x ), abs( vWorldXZ.y ) ), 20.0 ) );` : ''}`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp( vSurf.x + dirt * 0.22, 0.05, 1.0 );')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = glow > 0.0 ? 0.0 : vSurf.y;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor.rgb * glow * vFx.y;')
      .replace('#include <lights_fragment_begin>', lightsChunk(dynamic))
      .replace(
        '#include <opaque_fragment>',
        /* glsl */ `
        float rimK = pow( 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) ), uRim.w );
        outgoingLight += uRim.rgb * rimK * ( 1.0 - vFx.w );
        outgoingLight = mix( outgoingLight, vec3( 2.1 ), vFx.x );
        #include <opaque_fragment>`,
      );
  };
  mat.customProgramCacheKey = () => `hull-${instanced}-${dynamic}-${tread}`;
  return mat;
}

/** 거친 금속이 비출 어두운 정거장 환경. 천장의 흰 띠 조명 + 한쪽은 푸른빛, 다른 쪽은 붉은빛 */
export function createEnvironment(renderer) {
  const scene = new THREE.Scene();
  const add = (color, intensity, w, h, pos) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }),
    );
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    scene.add(m);
  };
  const room = new THREE.Mesh(
    new THREE.SphereGeometry(40, 24, 12),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.018, 0.021, 0.027), side: THREE.BackSide }),
  );
  scene.add(room);
  add('#dfe9f5', 5.2, 5, 26, [-9, 18, -4]);
  add('#cfdcee', 3.4, 4, 22, [8, 19, -6]);
  add('#dfe9f5', 2.2, 18, 3, [0, 12, -18]);
  add('#3f7dff', 2.4, 9, 7, [14, 3, 8]);
  add('#ff3a26', 1.9, 10, 6, [-15, 2.5, 6]);
  add('#8fa3bd', 0.5, 30, 6, [0, 4, 20]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromScene(scene, 0.035);
  pmrem.dispose();
  scene.traverse((o) => {
    o.geometry?.dispose();
    o.material?.dispose();
  });
  return rt.texture;
}
