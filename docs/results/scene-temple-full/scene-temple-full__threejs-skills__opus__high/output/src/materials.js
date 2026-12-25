// 재질: 삼면 투영 사암(이끼 포함), 바람에 흔들리는 잎, 불꽃, 빛기둥, 먼지, 안개
import * as THREE from "three";

export const shared = {
  time: { value: 0 },
  wind: { value: 1 },
  leafTrans: { value: 0.3 },
};

const GLSL_NOISE = /* glsl */ `
float hh21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(hh21(i),hh21(i+vec2(1,0)),f.x), mix(hh21(i+vec2(0,1)),hh21(i+vec2(1,1)),f.x), f.y); }
float fbm2(vec2 p){ float s=0.0, a=0.5; for(int i=0;i<4;i++){ s+=a*vnoise(p); p=p*2.03+vec2(1.7,9.2); a*=0.5; } return s; }
`;

/**
 * 삼면 투영 돌 재질. UV 없이 월드 좌표로 텍스처를 입혀 모든 형태(상자, 원기둥, 잔해)에 이음새 없이 적용.
 * 이끼(위쪽 면·틈), 물때 얼룩, 실내 판정(바깥 하늘빛과 안개 차단)을 셰이더에서 처리.
 */
export function makeStoneMaterial(set, opts = {}) {
  const {
    color = 0xffffff,
    roughness = 1,
    moss = 0.3,
    mossColor = 0x3d5a22,
    normalStrength = 1.0,
    cavity = 0.75,
    scale = 1 / set.meters,
    side = THREE.FrontSide,
  } = opts;
  const m = new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, side });
  const uni = {
    tAlb: { value: set.albedo },
    tNrm: { value: set.normal },
    uTexScale: { value: scale },
    uNrmStr: { value: normalStrength },
    uMoss: { value: moss },
    uMossCol: { value: new THREE.Color(mossColor) },
    uCavity: { value: cavity },
  };
  m.userData.uniforms = uni;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uni);
    sh.vertexShader = sh.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vTpPos; varying vec3 vTpNrm;`
      )
      .replace(
        "#include <worldpos_vertex>",
        `#include <worldpos_vertex>
        vec4 tpW = vec4(transformed, 1.0);
        vec3 tpN = objectNormal;
        #ifdef USE_INSTANCING
          tpW = instanceMatrix * tpW;
          tpN = mat3(instanceMatrix) * tpN;
        #endif
        tpW = modelMatrix * tpW;
        vTpPos = tpW.xyz;
        vTpNrm = normalize(mat3(modelMatrix) * tpN);
        #ifdef FLIP_SIDED
          vTpNrm = -vTpNrm;
        #endif`
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vTpPos; varying vec3 vTpNrm;
        uniform sampler2D tAlb; uniform sampler2D tNrm;
        uniform float uTexScale; uniform float uNrmStr; uniform float uMoss; uniform vec3 uMossCol; uniform float uCavity;
        float tpH31(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float tpVn3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(tpH31(i), tpH31(i + vec3(1,0,0)), f.x), mix(tpH31(i + vec3(0,1,0)), tpH31(i + vec3(1,1,0)), f.x), f.y),
                     mix(mix(tpH31(i + vec3(0,0,1)), tpH31(i + vec3(1,0,1)), f.x), mix(tpH31(i + vec3(0,1,1)), tpH31(i + vec3(1,1,1)), f.x), f.y), f.z); }`
      )
      .replace(
        "#include <map_fragment>",
        `vec3 tpN0 = normalize(vTpNrm);
        #ifdef DOUBLE_SIDED
          tpN0 *= (gl_FrontFacing ? 1.0 : -1.0);
        #endif
        vec3 tpB = pow(abs(tpN0), vec3(4.0)); tpB /= (tpB.x + tpB.y + tpB.z);
        vec3 tpP = vTpPos * uTexScale;
        vec2 tuvX = tpP.zy, tuvY = tpP.xz, tuvZ = tpP.xy;
        vec4 tAx = texture2D(tAlb, tuvX), tAy = texture2D(tAlb, tuvY), tAz = texture2D(tAlb, tuvZ);
        vec4 tNx = texture2D(tNrm, tuvX), tNy = texture2D(tNrm, tuvY), tNz = texture2D(tNrm, tuvZ);
        vec4 tpAlb = tAx * tpB.x + tAy * tpB.y + tAz * tpB.z;
        float tpCav = tNx.a * tpB.x + tNy.a * tpB.y + tNz.a * tpB.z;
        float mossNoise = tpVn3(vTpPos * 0.45) * 0.65 + tpVn3(vTpPos * 1.7 + 3.1) * 0.35;
        float mossField = mossNoise + tpN0.y * 0.32 + (1.0 - tpCav) * 0.3 - 0.12 + (uMoss - 0.5) * 0.55;
        float mossMask = smoothstep(0.5, 0.72, mossField) * step(0.001, uMoss);
        // 오랜 세월 흘러내린 물때 (세로로 늘인 노이즈)
        float stain = tpVn3(vec3(vTpPos.x * 1.6, vTpPos.y * 0.18, vTpPos.z * 1.6) + 7.0);
        float stainK = smoothstep(0.55, 0.85, stain) * (1.0 - abs(tpN0.y)) * 0.45;
        vec3 stoneCol = tpAlb.rgb * mix(1.0, tpCav, uCavity) * (1.0 - stainK) * (0.86 + 0.28 * tpVn3(vTpPos * 0.9 + 11.0));
        vec3 mossCol = uMossCol * (0.55 + 0.7 * tpCav) * (0.75 + 0.5 * tpVn3(vTpPos * 6.0));
        diffuseColor.rgb *= mix(stoneCol, mossCol, mossMask);
        // 실내 판정: 신전 안쪽은 바깥 하늘빛(앰비언트)과 안개가 닿지 않게
        float tpInterior = (1.0 - smoothstep(8.8, 11.9, vTpPos.z)) * (1.0 - smoothstep(5.5, 6.2, vTpPos.y));`
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `float roughnessFactor = clamp(roughness * mix(tpAlb.a, 0.95, mossMask), 0.05, 1.0);`
      )
      .replace(
        "#include <normal_fragment_maps>",
        `{
          float ns = uNrmStr * (1.0 - 0.55 * mossMask);
          vec3 tnX = tNx.xyz * 2.0 - 1.0; tnX.xy *= ns;
          vec3 tnY = tNy.xyz * 2.0 - 1.0; tnY.xy *= ns;
          vec3 tnZ = tNz.xyz * 2.0 - 1.0; tnZ.xy *= ns;
          tnX = vec3(tnX.xy + tpN0.zy, abs(tnX.z) * tpN0.x);
          tnY = vec3(tnY.xy + tpN0.xz, abs(tnY.z) * tpN0.y);
          tnZ = vec3(tnZ.xy + tpN0.xy, abs(tnZ.z) * tpN0.z);
          vec3 tpWN = normalize(tnX.zyx * tpB.x + tnY.xzy * tpB.y + tnZ.xyz * tpB.z);
          normal = normalize((viewMatrix * vec4(tpWN, 0.0)).xyz);
        }`
      )
      .replace(
        "#include <lights_fragment_end>",
        `#include <lights_fragment_end>
        reflectedLight.indirectDiffuse *= (1.0 - 0.97 * tpInterior);
        reflectedLight.indirectSpecular *= (1.0 - 0.97 * tpInterior);`
      )
      .replace(
        "#include <fog_fragment>",
        `#ifdef USE_FOG
          #ifdef FOG_EXP2
            float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
          #else
            float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
          #endif
          fogFactor *= mix(1.0, 0.3, tpInterior);
          gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
        #endif`
      );
  };
  m.customProgramCacheKey = () => "stone-triplanar-v2";
  return m;
}

/** 잎: 줄기에서 멀수록 바람에 흔들림 + 역광 투과 느낌 */
export function makeLeafMaterial(map, opts = {}) {
  const m = new THREE.MeshStandardMaterial({
    map,
    color: opts.color ?? 0xffffff,
    roughness: 0.7,
    metalness: 0,
    side: THREE.DoubleSide,
  });
  const flutter = opts.flutter ?? 1;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = shared.time;
    sh.uniforms.uWind = shared.wind;
    sh.uniforms.uTrans = shared.leafTrans;
    sh.uniforms.uFlutter = { value: flutter };
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", `#include <common>
        uniform float uTime; uniform float uWind; uniform float uFlutter;`)
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        {
          vec3 ip = vec3(0.0);
          #ifdef USE_INSTANCING
            ip = instanceMatrix[3].xyz;
          #endif
          float k = uv.y * uv.y;
          float ph = uTime * 1.6 + ip.x * 0.9 + ip.z * 0.6 + ip.y * 0.3;
          transformed.z += (sin(ph) * 0.05 + sin(ph * 2.7 + uv.x * 3.0) * 0.015) * k * uWind * uFlutter;
          transformed.x += sin(ph * 1.3 + 1.0) * 0.025 * k * uWind * uFlutter;
        }`
      );
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>
        uniform float uTrans;`)
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * vec3(0.9, 1.1, 0.45) * uTrans;`
      );
  };
  m.customProgramCacheKey = () => "leaf-wind-v1-" + flutter;
  return m;
}

/** 횃불 불꽃 (가산 합성, HDR) */
export function makeFlameMaterial(seed) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: shared.time,
      uSeed: { value: seed },
      uIgn: { value: 0 },
      uInt: { value: 1 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uTime, uSeed, uIgn, uInt;
      ${GLSL_NOISE}
      void main(){
        if (uIgn <= 0.001) discard;
        float t = uTime + uSeed * 13.0;
        vec2 q = vec2((vUv.x - 0.5) * 2.0, vUv.y);
        float n = fbm2(vec2(q.x * 2.2 + uSeed, q.y * 2.6 - t * 3.4));
        float n2 = fbm2(vec2(q.x * 5.0 + 3.0, q.y * 5.5 - t * 5.5));
        float yy = q.y / max(uIgn, 0.05);
        q.x += (n - 0.5) * 0.7 * yy;
        float rad = 0.62 * pow(clamp(yy * 2.2, 0.0, 1.0), 0.5) * pow(clamp(1.0 - yy, 0.0, 1.0), 0.75) + 0.001;
        float d = abs(q.x) / rad;
        float body = smoothstep(1.0, 0.25, d + (n2 - 0.5) * 0.9) * smoothstep(1.0, 0.8, yy) * smoothstep(0.0, 0.06, q.y);
        float core = smoothstep(0.55, 0.0, d) * smoothstep(0.65, 0.05, yy);
        vec3 col = mix(vec3(1.0, 0.18, 0.02), vec3(1.0, 0.55, 0.12), smoothstep(0.0, 0.8, body));
        col += core * vec3(1.0, 0.8, 0.5) * 0.7;
        gl_FragColor = vec4(col * body * uInt, 1.0);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

/** 불꽃 주변 빛 번짐 */
export function makeGlowMaterial(color, strength = 1) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uInt: { value: 0 }, uStr: { value: strength } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv=uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv; uniform vec3 uColor; uniform float uInt, uStr;
      void main(){ vec2 p = vUv - 0.5; float r = length(p) * 2.0;
        float g = exp(-r * r * 5.0) * (1.0 - smoothstep(0.85, 1.0, r));
        gl_FragColor = vec4(uColor * g * uInt * uStr, 1.0); }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/** 볼류메트릭 느낌의 빛기둥 (원뿔 껍질, 가장자리로 갈수록 옅어짐) */
export function makeShaftMaterial(color, intensity = 1, opts = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: shared.time,
      uColor: { value: new THREE.Color(color) },
      uInt: { value: intensity },
      uStreak: { value: opts.streak ?? 1 },
      uBottomFade: { value: opts.bottomFade ?? 0.25 },
      uTopFade: { value: opts.topFade ?? 0.08 },
      uNear: { value: new THREE.Vector2(...(opts.near ?? [0.4, 2.5])) },
      uPow: { value: opts.pow ?? 1.6 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWP; varying vec3 vWN; varying vec3 vLP; varying float vY;
      void main(){ vLP = position; vY = uv.y; vec4 wp = modelMatrix * vec4(position,1.0); vWP = wp.xyz;
        vWN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: /* glsl */ `
      varying vec3 vWP; varying vec3 vWN; varying vec3 vLP; varying float vY;
      uniform float uTime, uInt, uStreak, uBottomFade, uTopFade; uniform vec3 uColor; uniform vec2 uNear; uniform float uPow;
      ${GLSL_NOISE}
      void main(){
        vec3 V = normalize(cameraPosition - vWP);
        float f = abs(dot(normalize(vWN), V));
        f = pow(f, uPow);
        float ang = atan(vLP.z, vLP.x);
        float yN = vY * 8.0; // 높이 방향 좌표 (uv.y: 0 아래 → 1 위)
        float s = fbm2(vec2(ang * 3.0 + 4.0, yN * 1.5 - uTime * 0.04));
        float s2 = vnoise(vec2(ang * 9.0, yN * 0.6 + uTime * 0.02));
        float streak = mix(1.0, 0.35 + 1.1 * s * (0.6 + 0.6 * s2), uStreak);
        float y01 = vY;
        float fade = smoothstep(0.0, uBottomFade, y01) * (1.0 - smoothstep(1.0 - uTopFade, 1.0, y01));
        float dist = length(cameraPosition - vWP);
        float near = smoothstep(uNear.x, uNear.y, dist);
        gl_FragColor = vec4(uColor * uInt * f * streak * fade * near, 1.0);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
  });
}

/**
 * 떠다니는 먼지 입자. axis가 있으면 그 원기둥(빛기둥) 안에서 밝게 빛난다.
 */
export function makeDustMaterial(opts) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: shared.time,
      uSize: { value: opts.size ?? 0.025 },
      uScale: { value: 600 },
      uColorIn: { value: new THREE.Color(opts.colorIn ?? 0xffffff) },
      uColorOut: { value: new THREE.Color(opts.colorOut ?? 0xffb070) },
      uInt: { value: 1 },
      uOutInt: { value: opts.outInt ?? 0.12 },
      uAxis: { value: opts.axis ?? new THREE.Vector3(0, 0, 0) },
      uRad: { value: opts.radius ?? 0 },
      uDrift: { value: opts.drift ?? 0.25 },
    },
    vertexShader: /* glsl */ `
      attribute float aSeed;
      uniform float uTime, uSize, uScale, uRad, uDrift, uOutInt;
      uniform vec3 uAxis;
      varying float vB; varying float vIn;
      void main(){
        vec3 p = position;
        float ph = aSeed * 6.2831;
        p += vec3(sin(uTime * 0.21 + ph) * uDrift, sin(uTime * 0.13 + ph * 1.7) * uDrift * 0.6 + uTime * 0.012, cos(uTime * 0.17 + ph * 2.3) * uDrift);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float inS = 0.0;
        if (uRad > 0.0) { float d = length(p.xz - uAxis.xz); inS = 1.0 - smoothstep(uRad * 0.55, uRad, d); }
        vIn = inS;
        float tw = 0.6 + 0.4 * sin(uTime * (1.0 + aSeed * 2.0) + ph);
        vB = tw * mix(uOutInt, 1.0, inS);
        float sz = uSize * (0.5 + aSeed);
        gl_PointSize = clamp(sz * uScale / max(-mv.z, 0.05), 1.0, 28.0);
        float fadeNear = smoothstep(0.15, 0.6, -mv.z);
        vB *= fadeNear;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorIn, uColorOut; uniform float uInt;
      varying float vB; varying float vIn;
      void main(){
        vec2 p = gl_PointCoord - 0.5; float r = length(p) * 2.0;
        float a = exp(-r * r * 4.0) * (1.0 - smoothstep(0.8, 1.0, r));
        vec3 c = mix(uColorOut, uColorIn, vIn);
        gl_FragColor = vec4(c * a * vB * uInt, 1.0);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/** 습한 안개 카드 */
export function makeMistMaterial(color, opacity) {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: shared.time, uColor: { value: new THREE.Color(color) }, uOp: { value: opacity }, uSeed: { value: Math.random() * 10 } },
    vertexShader: /* glsl */ `varying vec2 vUv; varying vec3 vWP; void main(){ vUv=uv; vec4 wp = modelMatrix*vec4(position,1.0); vWP = wp.xyz; gl_Position = projectionMatrix*viewMatrix*wp; }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vWP; uniform vec3 uColor; uniform float uOp, uTime, uSeed;
      ${GLSL_NOISE}
      void main(){
        vec2 p = vUv;
        float n = fbm2(vec2(p.x * 3.0 + uTime * 0.05 + uSeed, p.y * 2.0 - uTime * 0.02));
        float edge = smoothstep(0.0, 0.25, p.x) * smoothstep(1.0, 0.75, p.x) * smoothstep(0.0, 0.3, p.y) * smoothstep(1.0, 0.45, p.y);
        float d = length(cameraPosition - vWP);
        float a = edge * smoothstep(0.3, 0.75, n) * uOp * smoothstep(1.0, 4.0, d);
        gl_FragColor = vec4(uColor, a);
      }`,
    transparent: true,
    depthWrite: false,
  });
}

/** 보물 위 반짝임 (십자 별빛) */
export function makeSparkleMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: shared.time, uInt: { value: 0 }, uScale: { value: 600 } },
    vertexShader: /* glsl */ `
      attribute float aSeed; uniform float uTime, uScale; varying float vB;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
        float ph = aSeed * 40.0;
        float tw = pow(max(0.0, sin(uTime * (1.3 + aSeed * 2.2) + ph)), 14.0);
        vB = tw; gl_PointSize = clamp(0.05 * uScale / max(-mv.z, 0.05) * (0.5 + tw), 1.0, 64.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uInt; varying float vB;
      void main(){ vec2 p = (gl_PointCoord - 0.5) * 2.0;
        float star = max(0.0, 1.0 - abs(p.x) * 9.0) * max(0.0, 1.0 - abs(p.y)) + max(0.0, 1.0 - abs(p.y) * 9.0) * max(0.0, 1.0 - abs(p.x));
        float core = exp(-dot(p,p) * 18.0);
        gl_FragColor = vec4(vec3(1.0, 0.86, 0.55) * (star * 0.9 + core * 1.5) * vB * uInt, 1.0); }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}
