// 건물 파사드 머티리얼: 창문 격자, 점등 창, 빗물 얼룩을 월드 공간에서 계산
import * as THREE from 'three';
import { NOISE_GLSL } from './util.js';

/**
 * 지오메트리는 aFac(vec4) = (seed, 건물 높이, 층고, 베이 폭) 속성을 가져야 한다.
 * JS에서 같은 층고/베이 값을 사용해 처마·실외기 등 실제 지오메트리를 맞춘다.
 */
export function createFacadeMaterial(shared) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, metalness: 0.0 });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = shared.uTime;
    sh.uniforms.uWindowGain = shared.uWindowGain;
    sh.uniforms.uDebug = shared.uDebug;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 aFac; varying vec3 vFW; varying vec3 vFN; varying vec4 vFac;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vFW = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vFN = normalize(mat3(modelMatrix) * objectNormal);
        vFac = aFac;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uTime; uniform float uWindowGain; uniform int uDebug;
        varying vec3 vFW; varying vec3 vFN; varying vec4 vFac;
        ${NOISE_GLSL}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 fN = normalize(vFN);
        float seed = vFac.x;
        vec2 fc = abs(fN.x) > 0.5 ? vec2(vFW.z * sign(fN.x), vFW.y) : vec2(-vFW.x * sign(fN.z), vFW.y);
        float fh = vFac.z, bw = vFac.w, g0 = 3.8;
        vec2 cc = vec2(fc.x / bw, (fc.y - g0) / fh);
        vec2 cid = floor(cc); vec2 cf = fract(cc);
        float ww = 0.42 + 0.36 * hash11(seed * 5.3);
        float wh = 0.48 + 0.22 * hash11(seed * 7.9);
        float isFac = 1.0 - step(0.5, abs(fN.y));
        float above = step(g0, fc.y) * step(fc.y, vFac.y - 1.0);
        float wx = abs(cf.x - 0.5) / (ww * 0.5);
        float wy = abs(cf.y - 0.5) / (wh * 0.5);
        float win = (1.0 - step(1.0, max(wx, wy))) * above * isFac;
        float frame = win * step(0.84, max(wx, wy));
        float glass = win - frame;
        // 벽 색: 시드별 콘크리트/페인트 계열
        float pk = hash11(seed * 11.7);
        vec3 wallA = pk < 0.35 ? vec3(0.16, 0.16, 0.17) : (pk < 0.6 ? vec3(0.09, 0.12, 0.13) : (pk < 0.8 ? vec3(0.17, 0.12, 0.10) : vec3(0.12, 0.11, 0.14)));
        float streak = vnoise(vec2(fc.x * 2.7, fc.y * 0.12 + seed));
        float grime = smoothstep(0.35, 0.95, streak) * 0.55 + (1.0 - smoothstep(0.0, 4.0, fc.y)) * 0.25;
        float panel = max(step(0.975, fract(fc.x / (bw * 0.5))), step(0.982, fract((fc.y - g0) / fh)));
        vec3 wall = wallA * (1.0 - grime) * (1.0 - 0.45 * panel) * (0.85 + 0.3 * vnoise(fc * 0.7));
        if (fN.y > 0.5) wall = vec3(0.05);
        diffuseColor.rgb = mix(wall, vec3(0.015, 0.017, 0.022), glass);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.04), frame);
        float fRough = mix(0.42 + 0.3 * streak, 0.06, glass);
        fRough = mix(fRough, 0.35, frame);
        float fMetal = frame * 0.6;
        // 점등 창: 따뜻한 텅스텐 / 형광등 / 네온 반사 / TV
        float hcell = hash12(cid + seed * 13.0);
        float litChance = 0.13 + 0.14 * hash11(seed * 2.3);
        float lit = step(hcell, litChance) * glass;
        float pick = hash12(cid * 1.31 + seed);
        vec3 ec = pick < 0.5 ? vec3(1.0, 0.55, 0.24) : (pick < 0.78 ? vec3(0.55, 0.78, 1.0) : (pick < 0.9 ? vec3(1.0, 0.25, 0.6) : vec3(0.25, 1.0, 0.8)));
        float bY = cf.y * 7.0; float bW = fwidth(bY);
        float bl = smoothstep(0.45 - bW, 0.45 + bW, fract(bY));
        bl = mix(bl, 0.55, clamp(bW * 2.0 - 0.5, 0.0, 1.0)); // 픽셀보다 촘촘하면 평균값으로 (모아레 방지)
        float blinds = hash12(cid + 7.0 + seed) < 0.5 ? (0.35 + 0.65 * bl) : 1.0;
        float inner = clamp(1.15 - length((cf - vec2(0.5, 0.7)) / vec2(ww, wh)) * 1.1, 0.25, 1.0);
        // TV 깜빡임: 20초 루프 안에서 정수 주파수
        float tvSel = step(hash12(cid + 3.3 + seed), 0.1);
        float tv = mix(1.0, 0.55 + 0.45 * sin(6.2831853 * (0.35 * floor(uTime * 6.0) + hash12(cid) * 9.0)), tvSel);
        vec3 fEmit = ec * lit * blinds * inner * tv * (0.5 + 1.2 * hash12(cid + 9.1 + seed)) * uWindowGain;
        if (fN.y > 0.5) fEmit = vec3(0.0);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = fRough;`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
        metalnessFactor = fMetal;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance = fEmit;`);
  };
  mat.customProgramCacheKey = () => 'facade-v3';
  return mat;
}

// 가산 혼합 빛기둥(볼륨 근사). 높이 방향 감쇠 + 시선각 소프트 엣지.
export function createBeamMaterial(color, strength = 1) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uStrength: { value: strength } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    fog: false,
    vertexShader: /* glsl */ `
      varying float vAlong; varying vec3 vN; varying vec3 vV; varying float vDist;
      void main(){
        vAlong = uv.y;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vN = normalize(mat3(modelMatrix) * normal);
        vV = normalize(cameraPosition - wp.xyz);
        vDist = length(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uStrength;
      varying float vAlong; varying vec3 vN; varying vec3 vV; varying float vDist;
      void main(){
        float edge = pow(abs(dot(normalize(vN), normalize(vV))), 1.6);
        float fall = pow(vAlong, 2.2);
        float near = smoothstep(0.4, 2.5, vDist);
        float a = edge * fall * near * uStrength * 0.16;
        gl_FragColor = vec4(uColor * a, 1.0);
      }`,
  });
}
