// 담채(물감)와 먹선 재질. 장면의 모든 물체가 같은 빛과 안개를 나눠 쓴다.
import { ShaderMaterial, FrontSide, BackSide, DoubleSide, Vector3, Vector2, Color, NormalBlending } from 'three';
import { noiseTexture, flowTexture } from './textures.js';

export const U = {
  uTime: { value: 0 },
  uLoop: { value: 0 },                                   // 0..1, 20초에 한 바퀴
  uNoise: { value: null },
  uFlow: { value: null },
  uRes: { value: new Vector2(1920, 1080) },
  uKeyDir: { value: new Vector3(0.45, 0.7, 0.5).normalize() },
  uKeyCol: { value: new Color(1.0, 0.95, 0.86) },
  uAmbTop: { value: new Color(0.170, 0.225, 0.400) },
  uAmbLow: { value: new Color(0.095, 0.135, 0.290) },
  uGlow: { value: new Color(0.62, 0.78, 1.0) },          // 은하수가 아래에서 올려 비추는 빛
  uRimDir: { value: new Vector3(0, 0.35, -1).normalize() },
  uRimCol: { value: new Color(0.95, 0.86, 0.66) },
  uHazeCol: { value: new Color(0.075, 0.13, 0.30) },
  uHaze: { value: new Vector2(0.0085, 0.95) },
  uMistCol: { value: new Color(0.050, 0.092, 0.225) },
  uMist: { value: new Vector2(-6.5, -1.6) },
};

export function initPaint() {
  U.uNoise.value = noiseTexture(256);
  U.uFlow.value = flowTexture(1024);
}

export const GLSL_LIGHT = /* glsl */ `
uniform float uTime, uLoop;
uniform sampler2D uNoise, uFlow;
uniform vec2 uRes;
uniform vec3 uKeyDir, uKeyCol, uAmbTop, uAmbLow, uGlow, uRimDir, uRimCol, uHazeCol, uMistCol;
uniform vec2 uHaze, uMist;
#define TAU 6.2831853
#define sq(x) ((x)*(x))   // pow(음수, 2.0)은 기기에 따라 NaN이 되므로 쓰지 않는다

vec3 paintLight(vec3 alb, vec3 N, vec3 V, vec3 O, float ao, float rimK, float wash){
  float n1 = texture2D(uNoise, O.xy * 0.83 + O.z * 0.37).r - 0.5;
  float n2 = texture2D(uNoise, O.zy * 2.9 + O.x * 1.7).g - 0.5;
  float w = dot(N, uKeyDir) * 0.5 + 0.5;
  w += (n1 * 0.30 + n2 * 0.12) * wash;
  float lit = smoothstep(0.34, 0.66, w);
  float hi = smoothstep(0.70, 0.95, w);
  vec3 amb = mix(uAmbLow, uAmbTop, N.y * 0.5 + 0.5);
  float up = clamp(0.35 - N.y * 0.65, 0.0, 1.0);
  vec3 light = amb * (0.55 + 0.45 * ao) + uKeyCol * (lit * 0.52 + hi * 0.20) * ao + uGlow * up * up * 0.20 * ao;
  vec3 c = alb * light;
  // 물감이 고이는 곳은 조금 더 진하게
  c *= 1.0 + (n2 * 0.16 + n1 * 0.10) * wash;
  float fr = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.6);
  float rd = smoothstep(-0.35, 0.55, dot(N, uRimDir));
  c += uRimCol * fr * rd * rimK * (0.35 + 0.65 * dot(alb, vec3(0.333)));
  return c;
}

vec3 airHaze(vec3 c, vec3 P){
  float d = length(P - cameraPosition);
  float f = 1.0 - exp(-pow(d * uHaze.x, 1.35));
  c = mix(c, uHazeCol, f * uHaze.y);
  float n = texture2D(uNoise, P.xz * 0.045 + vec2(uLoop, 0.0)).r - 0.5;
  float m = smoothstep(uMist.x, uMist.y, P.y + n * 2.4);
  return mix(uMistCol, c, m);
}
`;

const VERT = (o) => /* glsl */ `
${o.vcol ? 'attribute vec3 color;' : ''}
varying vec3 vN, vP, vC, vO; varying vec2 vUv;
uniform float uTime, uLoop;
${o.vertHead || ''}
void main(){
  vec3 p = position; vec3 n = normal; vec3 tint = vec3(1.0);
  vUv = uv; vO = position;
  ${o.vert || ''}
  #ifdef USE_INSTANCING
    mat4 M = modelMatrix * instanceMatrix;
  #else
    mat4 M = modelMatrix;
  #endif
  vec4 wp = M * vec4(p, 1.0);
  vP = wp.xyz;
  vN = normalize(mat3(M) * n);
  vC = ${o.vcol ? 'color' : 'vec3(1.0)'} * tint;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const FRAG = (o) => /* glsl */ `
varying vec3 vN, vP, vC, vO; varying vec2 vUv;
uniform vec3 uColor; uniform float uRim, uWash;
${GLSL_LIGHT}
${o.fragHead || ''}
void main(){
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vP);
  vec3 alb = uColor * vC; vec3 emi = vec3(0.0);
  float ao = 1.0, alpha = 1.0, rimK = uRim;
  ${o.frag || ''}
  vec3 c = paintLight(alb, N, V, vO, ao, rimK, uWash) + emi;
  c = airHaze(c, vP);
  gl_FragColor = vec4(c, alpha);
}`;

export function paint(o = {}) {
  return new ShaderMaterial({
    uniforms: {
      ...U,
      uColor: { value: new Color(o.color ?? '#ffffff') },
      uRim: { value: o.rim ?? 0.6 },
      uWash: { value: o.wash ?? 1 },
      ...(o.uniforms || {}),
    },
    vertexShader: VERT(o),
    fragmentShader: FRAG(o),
    side: o.side ?? FrontSide,
    transparent: !!o.transparent,
    depthWrite: o.depthWrite ?? true,
    blending: o.blending ?? NormalBlending,
    defines: o.defines || {},
  });
}

/** 뒤집은 껍질로 긋는 먹선. width는 월드 단위 굵기, px 범위로 잘라 붓맛을 준다. */
export function ink(o = {}) {
  return new ShaderMaterial({
    uniforms: {
      ...U,
      uInk: { value: new Color(o.color ?? '#0c0f24') },
      uWidth: { value: o.width ?? 0.007 },
      uPx: { value: new Vector2(o.minPx ?? 0.7, o.maxPx ?? 3.6) },
      ...(o.uniforms || {}),
    },
    vertexShader: /* glsl */ `
      uniform float uTime, uLoop, uWidth; uniform vec2 uRes, uPx; uniform sampler2D uNoise;
      varying vec3 vP;
      ${o.vertHead || ''}
      void main(){
        vec3 p = position; vec3 n = normal; vec3 tint = vec3(1.0);
        ${o.vert || ''}
        #ifdef USE_INSTANCING
          mat4 M = modelMatrix * instanceMatrix;
        #else
          mat4 M = modelMatrix;
        #endif
        vec4 wp = M * vec4(p, 1.0);
        vec3 wn = normalize(mat3(M) * n);
        vP = wp.xyz;
        vec4 vp = viewMatrix * wp, clip = projectionMatrix * vp;
        vp.z -= uWidth * 0.9;                                                // 선을 면보다 조금 뒤로 물려, 접힌 자리에서 점으로 비어져 나오지 않게 한다
        vec4 bk = projectionMatrix * vp;
        clip.z = bk.z / bk.w * clip.w;
        vec2 nc = (projectionMatrix * viewMatrix * vec4(wn, 0.0)).xy;
        nc.x *= uRes.x / uRes.y;
        nc = normalize(nc + 1e-6);
        float press = 0.55 + 0.9 * texture2D(uNoise, position.xy * 1.3 + position.z * 0.9).r;
        float px = uWidth * press * projectionMatrix[1][1] * uRes.y * 0.5 / max(clip.w, 0.01);
        float s = uRes.y / 1080.0;
        px = clamp(px, uPx.x * s, uPx.y * s);
        clip.xy += nc * px * 2.0 / uRes * clip.w;
        gl_Position = clip;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vP; uniform vec3 uInk;
      ${GLSL_LIGHT}
      void main(){ gl_FragColor = vec4(airHaze(uInk, vP), 1.0); }`,
    side: BackSide,
  });
}

export { DoubleSide, FrontSide, BackSide };
