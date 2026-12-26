// 젖은 아스팔트: 물웅덩이 마스크 → 거칠기/알베도/리플 노멀 → 평면 거울 반사(세로 번짐)
// 하나의 마스크가 거칠기, 노멀, 반사량을 모두 결정한다 (precipitation-surfaces 계약).
import * as THREE from 'three';
import { NOISE_GLSL } from './util.js';

// 리플과 스플래시가 공유하는 이벤트 함수. splash.js 에서도 같은 코드를 사용한다.
export const RIPPLE_EVENT_GLSL = /* glsl */ `
// cell: 정수 셀 좌표, 반환: xy = 셀 공간 중심, z = 수명 0..1
vec3 rippleEvent(vec2 cell, float t, float rate, float loopLen, float seedOff){
  float ph = t * rate + hash12(cell + seedOff);
  float cyc = mod(floor(ph), rate * loopLen);
  float f = fract(ph);
  vec2 ctr = cell + 0.2 + 0.6 * hash22(cell + seedOff + cyc * 13.17);
  return vec3(ctr, f);
}
`;

const GROUND_GLSL = /* glsl */ `
uniform sampler2D uReflTex; uniform mat4 uReflMatrix;
uniform float uTime; uniform float uLoop; uniform int uDebug;
uniform float uPuddleThreshold; uniform float uPuddleSoftness;
uniform float uRippleStrength; uniform float uRippleRate; uniform float uRippleCell;
uniform float uReflStrength; uniform float uStreak; uniform float uDistort; uniform float uWetness;
varying vec3 vGW;
${NOISE_GLSL}
${RIPPLE_EVENT_GLSL}

vec2 rippleLayer(vec2 wp, float cellSize, float rate, float seedOff){
  vec2 p = wp / cellSize;
  vec2 c0 = floor(p);
  vec2 g = vec2(0.0);
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++){
    vec2 c = c0 + vec2(float(i), float(j));
    vec3 ev = rippleEvent(c, uTime, rate, uLoop, seedOff);
    vec2 d = p - ev.xy;
    float r = length(d);
    float x = r - ev.z * 1.15;
    float env = (1.0 - ev.z); env *= env;
    float band = exp(-x * x * 70.0);
    float slope = -sin(x * 26.0) * band * env;
    g += (d / max(r, 1e-4)) * slope;
  }
  return g;
}

float puddleMask(vec2 wp){
  float n = fbm(wp * 0.26 + vec2(3.1, 7.7)) * 0.68 + fbm(wp * 0.95 + 11.0) * 0.32;
  float gutter = 1.0 - smoothstep(0.15, 1.5, abs(wp.x));      // 가운데 배수로 쪽으로 물이 모임
  float wallFoot = smoothstep(2.5, 3.1, abs(wp.x));            // 벽 밑 고임
  float v = n + 0.2 * gutter + 0.06 * wallFoot;
  return smoothstep(uPuddleThreshold - uPuddleSoftness, uPuddleThreshold + uPuddleSoftness, v);
}

float asphaltHeight(vec2 p){ return vnoise(p * 7.0) * 0.6 + vnoise(p * 23.0) * 0.4; }
`;

export function createWetGround({ shared, params }) {
  const geo = new THREE.PlaneGeometry(120, 220, 1, 1);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0, -60);

  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, metalness: 0.0, envMapIntensity: 0.0 });
  const u = {
    uReflTex: { value: null },
    uReflMatrix: { value: new THREE.Matrix4() },
    uTime: shared.uTime,
    uLoop: shared.uLoop,
    uDebug: shared.uDebug,
    uPuddleThreshold: params.puddleThreshold,
    uPuddleSoftness: params.puddleSoftness,
    uRippleStrength: params.rippleStrength,
    uRippleRate: params.rippleRate,
    uRippleCell: params.rippleCell,
    uReflStrength: params.reflStrength,
    uStreak: params.streak,
    uDistort: params.distort,
    uWetness: shared.uWetness,
  };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vGW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + GROUND_GLSL)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 gp = vGW.xz;
        float pud = puddleMask(gp) * uWetness;
        float n2 = vnoise(gp * 1.7 + 7.0);
        float speck = hash12(floor(gp * 90.0));
        vec3 asph = vec3(0.05, 0.05, 0.055) * (0.75 + 0.5 * n2) * (0.8 + 0.4 * speck);
        // 보수 패치
        vec2 pc = floor(gp / vec2(2.3, 3.7));
        float patchSel = step(0.78, hash12(pc + 4.0));
        asph *= mix(1.0, 0.7, patchSel);
        // 가운데 콘크리트 배수로 + 그레이팅
        float gutterStrip = 1.0 - step(0.24, abs(gp.x));
        float grateZone = gutterStrip * step(fract(gp.y / 6.0), 0.14);
        float slots = step(0.5, fract(gp.x * 18.0)) * grateZone;
        asph = mix(asph, vec3(0.11, 0.105, 0.1) * (0.8 + 0.3 * n2), gutterStrip);
        asph = mix(asph, vec3(0.01), slots);
        // 바랜 노란 경계선
        float line = (1.0 - smoothstep(0.05, 0.07, abs(abs(gp.x) - 2.55))) * step(vnoise(gp * vec2(3.0, 0.6)), 0.62) * step(gp.y, 8.0) * step(-56.0, gp.y);
        asph = mix(asph, vec3(0.32, 0.24, 0.05), line * 0.7);
        // 맨홀
        vec2 mh = gp - vec2(1.25, -8.6);
        float mr = length(mh);
        float manhole = 1.0 - step(0.42, mr);
        float groove = step(0.5, fract(mr * 22.0)) * step(0.06, mr) * step(mr, 0.36) + step(0.38, mr);
        asph = mix(asph, vec3(0.06, 0.055, 0.05) * (0.6 + 0.6 * groove), manhole);
        // 물은 알베도를 어둡게 한다
        diffuseColor.rgb = asph * mix(1.0, 0.55, max(pud, 0.35 * uWetness));
        float gRough = mix(0.55, 0.3 + 0.22 * n2, uWetness);
        gRough = mix(gRough, 0.03, pud);
        gRough = mix(gRough, 0.7, slots);
        gRough = mix(gRough, 0.32, manhole * (1.0 - pud));`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = gRough;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        // 아스팔트 미세 요철 (유한 차분) + 빗방울 리플 두 겹
        float e = 0.01;
        float h0 = asphaltHeight(gp);
        vec2 gA = vec2(asphaltHeight(gp + vec2(e, 0.0)) - h0, asphaltHeight(gp + vec2(0.0, e)) - h0) / e;
        vec2 gR = rippleLayer(gp, uRippleCell, uRippleRate, 0.0) + 0.7 * rippleLayer(gp + 0.37, uRippleCell * 0.71, uRippleRate * 1.35, 31.7);
        float ripAmt = uRippleStrength * mix(0.18, 1.0, pud) * uWetness;
        vec2 slope = gA * 0.012 * (1.0 - pud) + gR * ripAmt * 0.06;
        vec3 nW = normalize(vec3(-slope.x, 1.0, -slope.y));
        normal = normalize(mat3(viewMatrix) * nW);`)
      .replace('#include <opaque_fragment>', `
        // 평면 거울 반사: 리플 노멀로 왜곡, 거칠기로 밉 블러 + 세로 번짐
        vec4 rc = uReflMatrix * vec4(vGW, 1.0);
        vec2 ruv = rc.xy / rc.w;
        ruv += clamp(nW.xz * uDistort, vec2(-0.025), vec2(0.025));
        float lod = clamp(gRough * gRough * 30.0, 0.0, 6.0);
        float sl = uStreak * (0.003 + gRough * 0.11);
        vec3 refl = vec3(0.0); float wsum = 0.0;
        for (int k = -4; k <= 4; k++){
          float fk = float(k) / 4.0;
          float w = exp(-fk * fk * 2.2);
          refl += textureLod(uReflTex, ruv + vec2(0.0, fk * sl), lod).rgb * w;
          wsum += w;
        }
        refl /= wsum;
        vec3 Vd = normalize(cameraPosition - vGW);
        float NdV = clamp(dot(nW, Vd), 0.0, 1.0);
        float F = 0.02 + 0.98 * pow(1.0 - NdV, 5.0);
        float reflAmt = F * mix(0.35, 1.0, pud) * uWetness * uReflStrength;
        outgoingLight = outgoingLight * (1.0 - reflAmt * 0.5) + refl * reflAmt;
        if (uDebug == 1) { gl_FragColor = vec4(vec3(pud), 1.0); return; }
        if (uDebug == 2) { gl_FragColor = vec4(clamp(nW.x * 4.0 + 0.5, 0.0, 1.0), clamp(nW.z * 4.0 + 0.5, 0.0, 1.0), 1.0, 1.0); return; }
        if (uDebug == 3) { outgoingLight = refl * reflAmt; }
        #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'wet-ground-v4';

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.name = 'wetGround';

  // ---- 평면 거울 (Reflector 수학을 직접 구현: 경사 근평면 클리핑 + 가드 밴드) ----
  const rt = new THREE.WebGLRenderTarget(16, 16, {
    type: THREE.HalfFloatType,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
    magFilter: THREE.LinearFilter,
    samples: 0,
  });
  u.uReflTex.value = rt.texture;

  const vcam = new THREE.PerspectiveCamera();
  vcam.layers.set(0);
  const normal = new THREE.Vector3(0, 1, 0);
  const planePt = new THREE.Vector3(0, 0, 0);
  const view = new THREE.Vector3(), target = new THREE.Vector3(), lookAt = new THREE.Vector3();
  const rot = new THREE.Matrix4(), plane = new THREE.Plane(), clip = new THREE.Vector4(), q = new THREE.Vector4();
  const GUARD = 0.84; // 15~20% 가드 밴드: 리플 왜곡이 화면 밖 내용을 필요로 할 때 대비

  function setSize(w, h, scale = 0.5) {
    rt.setSize(Math.max(2, Math.floor(w * scale)), Math.max(2, Math.floor(h * scale)));
  }

  function render(renderer, scene, camera) {
    const camPos = new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld);
    view.subVectors(planePt, camPos);
    if (view.dot(normal) > 0) return;
    view.reflect(normal).negate().add(planePt);
    rot.extractRotation(camera.matrixWorld);
    lookAt.set(0, 0, -1).applyMatrix4(rot).add(camPos);
    target.subVectors(planePt, lookAt).reflect(normal).negate().add(planePt);
    vcam.position.copy(view);
    vcam.up.set(0, 1, 0).applyMatrix4(rot).reflect(normal);
    vcam.lookAt(target);
    vcam.near = camera.near; vcam.far = camera.far;
    vcam.updateMatrixWorld();
    vcam.projectionMatrix.copy(camera.projectionMatrix);
    vcam.projectionMatrix.elements[0] *= GUARD;
    vcam.projectionMatrix.elements[5] *= GUARD;
    vcam.projectionMatrixInverse.copy(vcam.projectionMatrix).invert();

    const tm = u.uReflMatrix.value;
    tm.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
    tm.multiply(vcam.projectionMatrix);
    tm.multiply(vcam.matrixWorldInverse);

    plane.setFromNormalAndCoplanarPoint(normal, planePt).applyMatrix4(vcam.matrixWorldInverse);
    clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const pm = vcam.projectionMatrix.elements;
    q.x = (Math.sign(clip.x) + pm[8]) / pm[0];
    q.y = (Math.sign(clip.y) + pm[9]) / pm[5];
    q.z = -1.0;
    q.w = (1.0 + pm[10]) / pm[14];
    clip.multiplyScalar(2.0 / clip.dot(q));
    pm[2] = clip.x; pm[6] = clip.y; pm[10] = clip.z + 1.0 - 0.003; pm[14] = clip.w;

    mesh.visible = false;
    const prevRT = renderer.getRenderTarget();
    renderer.setRenderTarget(rt);
    renderer.clear();
    renderer.render(scene, vcam);
    renderer.setRenderTarget(prevRT);
    mesh.visible = true;
  }

  return { mesh, setSize, render, uniforms: u };
}
