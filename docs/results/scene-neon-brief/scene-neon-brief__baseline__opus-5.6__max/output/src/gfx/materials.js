// 장면 재질들. 모두 같은 조명 볼륨과 안개를 공유한다.
import * as THREE from 'three';
import { PRECISION, NOISE, VOLUME, LAMPS, BRDF, FOG, SHADE } from './glsl.js';
import { REFL_H } from './common.js';
import { GROUND_VS, GROUND_FS } from './ground.js';

const COMMON_FS = PRECISION + NOISE + VOLUME + LAMPS + BRDF + FOG + SHADE;

const OUT = /* glsl */ `
layout(location = 0) out vec4 oCol;
uniform vec3 uCam;
void finish(vec3 c, vec3 P) {
  float tr; vec3 f = fogIn(cameraPosition, P, ign(gl_FragCoord.xy, uFrame), tr);
  oCol = vec4(min(c * tr + f, vec3(48.)), clamp(P.y / ${REFL_H.toFixed(1)}, 0., 1.));
}
`;

export function makeMaterials(U, tex) {
  const mat = (name, vs, fs, uniforms = {}, o = {}) => {
    const m = new THREE.ShaderMaterial({
      name, glslVersion: THREE.GLSL3,
      vertexShader: PRECISION + vs,
      fragmentShader: COMMON_FS + OUT + fs,
      uniforms: { ...U, ...uniforms },
      ...o,
    });
    return m;
  };

  const surfVS = (deform = '') => /* glsl */ `
in vec4 aCol;
in vec4 aProp;
out vec3 vP;
out vec3 vN;
out vec2 vT;
out vec4 vC;
flat out vec4 vD;
${deform}
void main() {
  vec3 p = position, n = normal;
  #ifdef DEFORM
  deform(p, n);
  #endif
  vec4 w = modelMatrix * vec4(p, 1.);
  vP = w.xyz;
  vN = mat3(modelMatrix) * n;
  vT = uv;
  vec3 c = aCol.rgb * 1.41667;
  vC = vec4(c * c, aCol.a);
  vD = aProp * 255.;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

  const surfFS = /* glsl */ `
in vec3 vP;
in vec3 vN;
in vec2 vT;
in vec4 vC;
flat in vec4 vD;
uniform sampler2DArray uTexA;
uniform sampler2DArray uTexN;
uniform sampler2D uNoise;
uniform sampler2D uAtlas;
uniform float uTime;
uniform float uDry;
void main() {
  vec3 V = normalize(cameraPosition - vP);
  vec3 Ng = normalize(vN);
  if (!gl_FrontFacing) Ng = -Ng;
  float L = floor(vD.x + .5);
  float metal = vD.y / 255.;
  vec3 alb; float rough, ao = 1.; vec3 N = Ng;
  vec4 nz = texture(uNoise, vec2(vP.x + vP.z, vP.y) * .061 + .13);
  if (L > 7.5) {
    vec4 a = texture(uAtlas, vT);
    if (a.a < .3) discard;
    alb = a.rgb * .62; rough = .7;
  } else {
    vec4 a = texture(uTexA, vec3(vT, L));
    vec4 t = texture(uTexN, vec3(vT, L));
    alb = a.rgb * a.rgb * vC.rgb;
    rough = clamp(a.a * vD.z / 127., .06, 1.);
    ao = t.a;
    vec3 tn = vec3(t.xy * 2. - 1.00392, 0.);
    float bump = vD.w / 127.;
    tn.xy *= bump;
    tn.z = sqrt(max(0., 1. - dot(tn.xy, tn.xy)));
    // 너무 비스듬한 곳은 법선 무늬를 눕혀 지글거림을 막는다
    N = normalize(cotan(Ng, vP, vT) * tn);
  }
  // 비에 젖은 정도: 윗면은 흥건하고, 벽은 흘러내린 자리만 젖는다
  float up = smoothstep(.3, .85, Ng.y);
  float run = texture(uNoise, vec2((vP.x + vP.z) * .17, vP.y * .035)).b;
  float wet = max(up, smoothstep(.42, .62, run + (nz.r - .5) * .5) * .85) * uDry;
  float grime = smoothstep(.35, .75, nz.g) * (1. - .5 * up);
  float foot = exp(-max(vP.y, 0.) * 1.6) * (1. - up);
  alb *= (1. - .34 * grime) * (1. - .45 * foot) * mix(1., .58, wet);
  rough = mix(rough, mix(.13, .24, metal), wet * .82);
  N = normalize(mix(N, Ng, wet * .45));
  // 타일과 셔터는 면이 고르지 않아 비친 간판이 뭉개진다
  vec3 c = shade(vP, N, V, alb, rough, metal, ao, 2.4 * (1. - up));
  finish(c, vP);
}`;

  const M = {};
  M.surf = mat('surf', surfVS(), surfFS, {
    uTexA: { value: tex.albedo }, uTexN: { value: tex.normal }, uNoise: { value: tex.noise }, uAtlas: { value: tex.atlas }, uDry: { value: 1 },
  });

  // ───────── 창, 가게 유리, 자판기, 전구
  M.win = mat('win', surfVS(), /* glsl */ `
in vec3 vP;
in vec3 vN;
in vec2 vT;
in vec4 vC;
flat in vec4 vD;
uniform sampler2D uNoise;
uniform sampler2D uPanels;
uniform sampler2D uCab;
uniform float uTime;
void main() {
  vec3 V = normalize(cameraPosition - vP);
  vec3 N = normalize(vN);
  float kind = floor(vD.x + .5), seed = vD.y / 255.;
  float k = vC.a;
  vec3 em = vec3(0.);
  float pw = power(vP.z);
  float gloss = .9;
  if (kind < .5) {
    em = vec3(0.);
  } else if (kind < 1.5) {
    // 커튼 친 창: 주름, 위쪽 전등 쪽이 밝다
    float fold = .72 + .28 * sin(vT.x * (26. + seed * 20.) + sin(vT.x * 7. + seed * 40.) * 2.);
    float gap = smoothstep(.02, .06, abs(vT.x - (.35 + seed * .5)));
    em = vC.rgb * k * (.35 + .8 * smoothstep(0., 1.6, vT.y)) * mix(1.5, fold, gap) * 1.5;
  } else if (kind < 2.5) {
    // 가게 안: 시선을 방 상자와 교차시켜 깊이를 흉내 낸다
    vec3 T = normalize(cross(vec3(0., 1., 0.), N));
    vec3 rd = -V; vec3 d = notZero(vec3(dot(rd, T), rd.y, -dot(rd, N)));
    vec3 ro = vec3(fract(seed * 7.) * 2., vT.y, 0.);
    vec3 box = vec3(3.2, 2.7, 3.1);
    vec3 inv = 1. / d;
    float tx = ((d.x > 0. ? box.x : -1.2) - ro.x) * inv.x, ty = ((d.y > 0. ? box.y : 0.) - ro.y) * inv.y, tz = box.z * inv.z;
    float t = min(tx, min(ty, tz));
    vec3 h = ro + d * t;
    vec3 c = vC.rgb;
    float shelf = step(.14, fract(h.y * 2.4)) ;
    vec2 cell = floor(vec2(h.x * 7. + h.z * 7., h.y * 2.4));
    vec3 goods = mix(vec3(.5), hash32(cell + seed * 90.), .75) * (.25 + .75 * shelf);
    vec3 room = t == ty ? (d.y > 0. ? vec3(.55) + 3.2 * smoothstep(.16, .08, abs(h.x - 1.)) : vec3(.22)) : goods * .7;
    room *= exp(-t * .18);
    em = c * k * room * 1.9;
  } else if (kind < 3.5) {
    vec2 q = vec2(vT.x / .9, vT.y / .98);
    vec2 uvp = seed < .5 ? vec2(q.x * 470. / 1024., q.y) : vec2((480. + q.x * 470.) / 1024., q.y);
    em = texture(uPanels, uvp).rgb * (1.5 + .25 * vC.rgb) * mix(1., .82, step(.985, fract(uTime * 1.3 + seed)));
    pw = mix(pw, 1., .0);
  } else if (kind < 5.5) {
    em = vC.rgb * vC.a * 9.; gloss = 0.;
  } else if (kind > 7.5) {
    // 택시의 '빈차' 표시등
    float s = smoothstep(.3, .6, texture(uCab, vT).r);
    em = (vC.rgb * s * 7.5 + vec3(.05, .004, .002)) * vC.a; gloss = 0.; pw = 1.;
  } else if (kind > 6.5) {
    em = vC.rgb * vC.a * 9.; gloss = 0.; pw = 1.;
  } else {
    // 이발소 회전등
    float s = fract(vT.y * 5.2 + vT.x * 2.65 - uTime * .5);
    vec3 c = s < .25 ? vec3(1., .06, .04) : s < .5 ? vec3(.9) : s < .75 ? vec3(.05, .14, 1.) : vec3(.9);
    em = c * 1.35;
  }
  em *= pw;
  vec3 c = em;
  if (gloss > 0.) {
    // 유리 표면 반사와 흘러내리는 물줄기
    float run = texture(uNoise, vec2((vP.x + vP.z) * .9, vP.y * .12 + uTime * .05)).b;
    vec3 n = normalize(N + vec3((run - .5) * .22, 0., (run - .5) * .22));
    vec3 g = shade(vP, n, V, vec3(.012), .1, 0., 1., 0.);
    c += g * 1.6;
  }
  finish(c, vP);
}`, { uNoise: { value: tex.noise }, uPanels: { value: tex.panels }, uCab: { value: tex.cab } });

  // ───────── 간판 면 (아크릴 / 네온 바탕판)
  const signVS = /* glsl */ `
in vec4 aCol;
in vec4 aProp;
uniform float uSign[64];
out vec3 vP;
out vec3 vN;
out vec2 vT;
flat out vec3 vK;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.);
  vP = w.xyz; vN = mat3(modelMatrix) * normal; vT = uv;
  vK = vec3(uSign[int(aProp.x * 255. + .5)], aCol.a * 2., aProp.z * 2.);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
  M.sign = mat('sign', signVS, /* glsl */ `
in vec3 vP;
in vec3 vN;
in vec2 vT;
flat in vec3 vK;
uniform sampler2D uAtlas;
uniform sampler2D uNoise;
void main() {
  vec3 V = normalize(cameraPosition - vP);
  vec3 N = normalize(vN);
  vec3 a = texture(uAtlas, vT).rgb;
  vec3 c;
  if (vK.z > .5) {
    // 네온판: 어두운 철판 + 관에서 번진 빛
    float n = texture(uNoise, vP.xy * .7 + vP.z).g;
    c = shade(vP, N, V, vec3(.035) * (.5 + n), .42, .3, 1., 0.);
    c += a * vK.x * vK.y * (1.1 + .5 * n);
  } else {
    c = shade(vP, N, V, a * .3 + .01, .22, 0., 1., 0.);
    c += a * vK.x * vK.y * 1.75;
  }
  finish(c, vP);
}`, { uAtlas: { value: tex.atlas }, uNoise: { value: tex.noise } });

  // ───────── 네온관
  M.neon = mat('neon', /* glsl */ `
in vec4 aCol;
in vec4 aProp;
uniform float uSign[64];
out vec3 vP;
out vec3 vN;
out vec3 vC;
flat out vec2 vK;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.);
  vP = w.xyz; vN = mat3(modelMatrix) * normal;
  vec3 c = aCol.rgb * 1.41667; vC = c * c;
  vK = vec2(uSign[int(aProp.x * 255. + .5)], aCol.a * 2.);
  gl_Position = projectionMatrix * viewMatrix * w;
}`, /* glsl */ `
in vec3 vP;
in vec3 vN;
in vec3 vC;
flat in vec2 vK;
void main() {
  vec3 V = normalize(cameraPosition - vP);
  vec3 N = normalize(vN);
  float f = max(dot(N, V), 0.);
  // 유리관 속 기체: 가운데는 희게 타고 가장자리는 짙은 색
  vec3 core = mix(vC, vec3(1.), .34 + .2 * f);
  vec3 c = (vC * (.9 + .5 * f) + core * f * f * .85) * vK.x * vK.y * 7.5;
  // 꺼진 관: 뿌연 유리
  vec3 off = shade(vP, N, V, mix(vec3(.3), vC, .35) * .5, .2, 0., 1., 0.);
  c += off * (1. - min(vK.x, 1.));
  finish(c, vP);
}`);

  // ───────── 전광판 (점 행렬)
  M.led = mat('led', /* glsl */ `
out vec3 vP; out vec2 vT;
void main() { vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vT = uv; gl_Position = projectionMatrix * viewMatrix * w; }`, /* glsl */ `
in vec3 vP; in vec2 vT;
uniform sampler2D uLed;
uniform float uLedAspect;
uniform float uTime;
uniform vec2 uGrid;
uniform float uLedK;
void main() {
  vec2 g = vT * uGrid;
  vec2 id = floor(g), f = fract(g) - .5;
  float off = floor(uTime / 20. * uLedAspect * uGrid.y);
  vec2 t = vec2((id.x + .5 + off) / (uLedAspect * uGrid.y), (id.y + .5) / uGrid.y);
  float on = smoothstep(.35, .6, texture(uLed, vec2(fract(t.x), t.y)).r);
  float fw = max(fwidth(g.x), fwidth(g.y));
  float dot_ = mix(smoothstep(.46, .3, length(f)), .5, smoothstep(.35, 1.1, fw));
  // 죽은 점 몇 개
  on *= step(.012, hash12(id + 3.));
  vec3 c = vec3(1., .2, .03) * on * dot_ * 6.5 * uLedK * power(vP.z) + vec3(.012, .01, .01) * dot_;
  finish(c, vP);
}`, { uLed: { value: tex.led }, uLedAspect: { value: tex.ledAspect }, uGrid: { value: new THREE.Vector2(168, 27) }, uLedK: { value: 1 } });

  // ───────── 바닥
  M.ground = mat('ground', GROUND_VS, GROUND_FS, {
    uTexA: { value: tex.albedo }, uTexN: { value: tex.normal }, uNoise: { value: tex.noise }, uGround: { value: tex.ground }, uBasin: { value: tex.basin },
    uRefl: { value: null }, uReflMat: { value: new THREE.Matrix4() }, uGArea: { value: new THREE.Vector4(...tex.groundArea) },
    uTaps: { value: 12 }, uGap: { value: 1 }, uJit: { value: 0.4 }, uAniso: { value: 1 }, uFocal: { value: 500 }, uMirK: { value: 1 },
    uFoot: { value: [0, 1, 2, 3].map(() => new THREE.Vector3(0, 0, 2)) }, uMan: { value: new THREE.Vector2() }, uSole: { value: null }, uBody: { value: null },
  });

  M.make = mat;
  M.surfVS = surfVS;
  M.surfFS = surfFS;
  return M;
}
