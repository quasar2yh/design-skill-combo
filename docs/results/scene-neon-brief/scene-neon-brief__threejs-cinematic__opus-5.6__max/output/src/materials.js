// Scene materials. One uber shader for everything solid, one for lit faces (signs, windows, posters).

import * as THREE from 'three';
import { NOISE, CODEC, OUT, VOLUME, DYNAMIC, SPEC } from './glsl.js';

const tiny3D = (r, g, b) => { const t = new THREE.Data3DTexture(new Uint8Array([r, g, b, 255]), 1, 1, 1); t.needsUpdate = true; return t; };
const depthDummy = () => { const t = new THREE.DepthTexture(1, 1); t.compareFunction = THREE.LessEqualCompare; t.needsUpdate = true; return t; };

// Uniforms shared by every material in the film.
export const U = {
  uTime: { value: 0 },
  uRes: { value: new THREE.Vector2(1, 1) },
  uV0: { value: tiny3D(128, 128, 128) }, uV1: { value: tiny3D(128, 128, 128) }, uV2: { value: tiny3D(128, 128, 128) }, uV3: { value: tiny3D(128, 128, 128) }, uVF: { value: tiny3D(128, 128, 128) },
  uVMin: { value: new THREE.Vector3(-4, 0, -40) }, uVInv: { value: new THREE.Vector3(1 / 8, 1 / 16, 1 / 60) },
  uVLog: { value: new THREE.Vector2(-9, 16) },
  uAmb: { value: new THREE.Vector3(0.004, 0.006, 0.0075) },
  uEnv: { value: new THREE.CubeTexture() }, uEnvPos: { value: new THREE.Vector3(0, 2.4, -7) }, uEnvLod: { value: 6 }, uEnvA: { value: 1 },
  uPLp: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, -100, 0, 1)) },
  uPLc: { value: Array.from({ length: 4 }, () => new THREE.Vector3()) },
  uSpotP: { value: new THREE.Vector3(0, 100, 0) }, uSpotD: { value: new THREE.Vector3(0, -1, 0) }, uSpotC: { value: new THREE.Vector3() },
  uSpotA: { value: new THREE.Vector2(0.9, 0.95) }, uSpotM: { value: new THREE.Matrix4() }, uSpotS: { value: depthDummy() },
  uFlick: { value: new Float32Array(8).fill(1) },
  uTexA: { value: null }, uTexN: { value: null },
  uAtlas: { value: null }, uNoise: { value: null },
  uLin: { value: 0 },
};

export const bind = (own = {}) => ({ ...U, ...own });

const VERT = /* glsl */ `
in vec4 color; in vec4 mat;
out vec3 vP, vN; out vec2 vUv; out vec4 vC; flat out vec4 vM; out float vThin;
uniform vec2 uRes; uniform float uLin;
#ifdef DEFORM
uniform float uTime;
#endif
void main(){
  vec3 p = position;
#ifdef DEFORM
  DEFORM
#endif
#ifdef USE_INSTANCING
  mat4 mm = modelMatrix*instanceMatrix;
#else
  mat4 mm = modelMatrix;
#endif
  vec4 w = mm*vec4(p, 1.);
  vP = w.xyz; vN = mat3(mm)*normal; vUv = uv; vC = color; vM = mat;
  gl_Position = projectionMatrix*viewMatrix*w; vThin = 1.;
  if (mat.w > .5) { // glass tubes never get thinner than a pixel, they get dimmer instead: no broken lines far away
    const float r = .009; float px = 2.*gl_Position.w/(projectionMatrix[1][1]*uRes.y*(uLin > .5 ? .5 : 1.)), ex = clamp(px*.60 - r, 0., .05);
    w.xyz += normalize(vN)*ex; vThin = mix(1., r/(r + ex), .7); gl_Position = projectionMatrix*viewMatrix*w;
  }
}`;

const FRAG = /* glsl */ `
precision highp float; precision highp sampler2DArray; precision highp sampler3D;
in vec3 vP, vN; in vec2 vUv; in vec4 vC; flat in vec4 vM; in float vThin;
layout(location = 0) out vec4 o;
uniform sampler2DArray uTexA, uTexN; uniform sampler2D uNoise;
uniform float uTime; uniform float uFlick[8]; uniform float uWet;
${NOISE}${CODEC}${OUT}${VOLUME}${DYNAMIC}${SPEC}
void main(){
  vec3 V = normalize(cameraPosition - vP), Ng = normalize(vN);
  vec3 alb = vC.rgb*vC.rgb*(vC.rgb*.305 + .682) + vC.rgb*.0125;   // sRGB -> linear fit
  if (vM.w > .5) {
    // glowing glass: white-hot core, coloured rim
    float nv = abs(dot(Ng, V)), e = vM.w/255.*16.;
    int f = int(vC.a*255. + .5);
    float k = f > 0 && f < 8 ? uFlick[f] : 1.;
    vec3 c = alb*mix(.62, 1.12, nv) + vec3(.16, .13, .12)*nv*nv*min(1., e*.14);
    vec3 dead = vec3(.012);
    o = fin(mix(dead, c*e*vThin, k), vP);
    return;
  }
  float layer = vM.x, rough = vM.y/255., metal = vM.z/255., grime = vC.a;
#ifdef LITE
  vec4 ta = texture(uTexA, vec3(vUv*.5, layer));
  vec3 N = Ng;
  alb *= ta.rgb*1.9;
#else
  vec4 ta = texture(uTexA, vec3(vUv*.5, layer)), tn = texture(uTexN, vec3(vUv*.5, layer));
  // tangent frame from derivatives
  vec3 dp1 = dFdx(vP), dp2 = dFdy(vP); vec2 du1 = dFdx(vUv), du2 = dFdy(vUv);
  vec3 p2 = cross(dp2, Ng), p1 = cross(Ng, dp1);
  vec3 T = p2*du1.x + p1*du2.x, B = p2*du1.y + p1*du2.y;
  float im = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-20));
  vec2 nt = tn.xy*2. - 1.;
#ifdef CLOTH
  nt *= .45;
#elif defined(HULL)
  nt *= metal > .3 && metal < .8 ? .55 : .05;
#endif
  vec3 N = normalize(mat3(T*im, B*im, Ng)*vec3(nt*mix(1.25, .6, smoothstep(.006, .03, length(du1) + length(du2))), sqrt(max(1. - dot(nt, nt), .05))));
  alb *= ta.rgb*1.9;
  // rain runs: long vertical streaks that darken and polish the wall
  float vert = 1. - smoothstep(.3, .8, abs(Ng.y));
  float run = texture(uNoise, vec2(dot(vP.xz, vec2(1., 1.))*.42, vP.y*.05 + uTime*.006)).r;
  float soak = smoothstep(.46, .66, run)*vert;
#ifdef HULL
  soak = 0.;
#endif
  float dirt = texture(uNoise, vP.zy*.13 + vP.xx*.09).g;
  alb *= mix(1., .45 + .75*dirt, grime);
  alb *= mix(1., .55, uWet*(.45 + .55*soak));
  rough = clamp(rough*mix(.75, 1.25, tn.z), .05, 1.);
  rough = mix(rough, rough*mix(.74, .46, soak), uWet*(metal > .4 ? .5 : .85));
  float fw = length(fwidth(vUv)); rough = sqrt(rough*rough + .10*smoothstep(.004, .03, fw)); // unresolved relief becomes roughness
  // splash line: the lowest half metre is filthy and always wet
  float low = smoothstep(.9, .05, vP.y + dirt*.35);
#ifdef HULL
  low = 0.;
#endif
  alb *= 1. - .45*low; rough = mix(rough, .22, low*.6*uWet);
#endif
  Vol v = volFetch(vP + Ng*.16);
  vec3 E = volIrradiance(v, N);
  float nv = clamp(abs(dot(N, V)), .02, 1.);
  // dynamic lights
  vec3 Ed = pointDiffuse(vP, N);
  vec3 sl = uSpotP - vP; float sd2 = dot(sl, sl); vec3 sL = sl*inversesqrt(sd2);
  vec3 spot = vec3(0.);
  if (uSpotC.x > 0.) { float c = spotCone(vP); if (c > 0.) spot = uSpotC*c*spotVis(vP + Ng*.03)/(sd2 + 1.); }
#ifdef SHADE
  spot *= SHADE; // wet vinyl overhead diffuses the beam
#endif
  Ed += spot*max(dot(N, sL), 0.);
  vec3 col = alb*(1. - metal)*(E + Ed)*.3183;
#ifndef LITE
  vec3 F0 = mix(vec3(.045), alb, metal);
  vec2 ab = envBRDF(nv, rough);
  vec3 R = reflect(-V, N);
  float la = lum(v.A), occ = clamp(la/uEnvA, .02, 2.2);
  vec3 tint = mix(vec3(1.), v.A/max(la, 1e-4), .35);
  vec3 spec = envBox(vP, R, rough)*occ*tint;
  // dominant light lobe: a pipe next to a red sign gets a red line even where the cube map is blind
  vec3 D = vec3(lum(v.A*v.bx), lum(v.A*v.by), lum(v.A*v.bz))/max(la, 1e-5);
  float dl = length(D); D /= max(dl, 1e-4);
  float a = clamp(rough*rough + .12*(1. - dl), .02, 1.);
  vec3 Hh = normalize(D + V);
  spec += v.A*dl*ggx(max(dot(N, Hh), 0.), a)*max(dot(N, D), 0.)*.16;
  col += spec*(F0*ab.x + ab.y);
  if (uSpotC.x > 0.) { vec3 h2 = normalize(sL + V); col += spot*min(ggx(max(dot(N, h2), 0.), max(rough*rough, .03)), 6.)*max(dot(N, sL), 0.)*(F0 + .03)*.5; }
#ifdef HULL
  const int NS = NPL;
#else
  const int NS = 2;
#endif
  for (int i = 0; i < NS; i++) { vec3 d = uPLp[i].xyz - vP; float r2 = dot(d, d) + uPLp[i].w; vec3 l = d*inversesqrt(r2); vec3 h2 = normalize(l + V); col += uPLc[i]/r2*min(ggx(max(dot(N, h2), 0.), max(rough*rough, .04)), 5.)*max(dot(N, l), 0.)*(F0 + .02)*.5; }
#endif
  o = fin(col, vP);
}`;

export function uber(opt = {}) {
  const d = {};
  if (opt.lite) d.LITE = 1;
  if (opt.hull) d.HULL = 1;
  if (opt.cloth) d.CLOTH = 1;
  if (opt.shade) d.SHADE = opt.shade.toFixed(3);
  if (opt.deform) d.DEFORM = opt.deform;
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, defines: d, side: opt.side ?? THREE.FrontSide,
    uniforms: bind({ uWet: { value: opt.wet ?? 1 }, ...(opt.uniforms || {}) }),
  });
}

// ---------------------------------------------------------------------------------------------
// Lit faces
// ---------------------------------------------------------------------------------------------
const FVERT = /* glsl */ `
in vec4 loc, aux, rect;
out vec3 vP, vN; out vec2 vUv; out vec4 vL, vR; flat out vec4 vA;
void main(){ vec4 w = modelMatrix*vec4(position, 1.); vP = w.xyz; vN = mat3(modelMatrix)*normal; vUv = uv; vL = loc; vA = aux; vR = rect; gl_Position = projectionMatrix*viewMatrix*w; }`;

const FFRAG = /* glsl */ `
precision highp float; precision highp sampler3D;
in vec3 vP, vN; in vec2 vUv; in vec4 vL, vR; flat in vec4 vA;
layout(location = 0) out vec4 o;
uniform sampler2D uAtlas; uniform float uTime; uniform float uFlick[8];
${NOISE}${CODEC}${OUT}${VOLUME}${DYNAMIC}${SPEC}
vec3 ledColor(float i){ return i < 7.5 ? vec3(1., .035, .01) : vec3(1., .30, .03); }
void main(){
  vec3 V = normalize(cameraPosition - vP), N = normalize(vN);
  int f = int(vA.z + .5); float fl = f > 0 && f < 8 ? uFlick[f] : 1.;
  vec3 em = vec3(0.), alb = vec3(.03);
  float rough = .18;
  if (vA.x < .5 || (vA.x > 1.5 && vA.x < 2.5)) {
    vec2 uv = vUv;
    if (vA.x > 1.5) { // window: a little parallax so the room sits behind the glass
      vec3 T = normalize(cross(vec3(0., 1., 0.), N)); vec2 off = vec2(dot(V, T), V.y)/max(dot(V, N), .25);
      uv -= clamp(off*.05, -.12, .12)*vR.zw; uv = clamp(uv, vR.xy + vR.zw*.01, vR.xy + vR.zw*.99); rough = .07;
    }
    em = texture(uAtlas, uv, -.35).rgb*vA.y*fl;
  } else if (vA.x < 1.5) {
    // LED strip: dots sampled at cell centres, text scrolls one column at a time
    bool vert = vA.w < 1.95; float pitch = vert ? vL.z/20. : vL.w/20.;
    vec2 cells = floor(vL.zw/pitch + .5), cell = floor(vL.xy*cells), q = fract(vL.xy*cells) - .5;
    vec2 tx = vec2(textureSize(uAtlas, 0)), span = vR.zw*tx;
    vec2 t;
    if (vert) t = vec2(cell.x, mod(span.y - 1. - (cells.y - 1. - cell.y) - floor(uTime*13.), span.y));
    else t = vec2(mod(cell.x + floor(uTime*17.), span.x), cell.y);
    float on = texelFetch(uAtlas, ivec2(vR.xy*tx + t + .5), 0).r;
    float w = fwidth(vL.x*cells.x) + fwidth(vL.y*cells.y);
    float d = smoothstep(.46, .22, length(q)), avg = .32;
    float dot_ = mix(d, avg, smoothstep(.5, 1.5, w));
    em = ledColor(floor(fract(vA.w)*10. + .5))*(on*vA.y + .012)*dot_;
  } else if (vA.x > 4.5) {
    vec2 tx = vec2(textureSize(uAtlas, 0)), n = floor(vR.zw*tx + .5), cell = floor(vL.xy*n), q = fract(vL.xy*n) - .5;
    float on = texelFetch(uAtlas, ivec2(vR.xy*tx + cell + .5), 0).r, w = fwidth(vL.x*n.x) + fwidth(vL.y*n.y);
    em = vec3(1., .045, .012)*(on*vA.y + .01)*mix(smoothstep(.48, .2, length(q)), .36, smoothstep(.5, 1.5, w));
  } else if (vA.x < 3.5) {
    alb = texture(uAtlas, vUv).rgb*.75; rough = .3; // paper under rain film
    if (vA.w > .2 && fract(vL.x*4.) > .965) discard; // slits of the curtain
  } else {
    // barber pole
    float s = fract(vL.x + vL.y*1.6 - uTime*.34); vec3 c = s < .24 ? vec3(1., .03, .03) : s < .5 ? vec3(.95, .9, .82) : s < .74 ? vec3(.03, .14, 1.) : vec3(.95, .9, .82);
    em = c*vA.y*(.55 + .45*sin(vL.y*3.14159)); rough = .06;
  }
  Vol v = volFetch(vP + N*.14);
  float nv = clamp(dot(N, V), .03, 1.);
  vec3 col = em + alb*(volIrradiance(v, N) + pointDiffuse(vP, N))*.3183;
  vec2 ab = envBRDF(nv, rough); vec3 R = reflect(-V, N);
  col += envBox(vP, R, rough)*clamp(lum(v.A)/uEnvA, .02, 2.)*(.045*ab.x + ab.y)*(vA.x > 1.5 && vA.x < 2.5 ? .8 : .5);
  o = fin(col, vP);
}`;

export function faceMaterial() {
  return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: FVERT, fragmentShader: FFRAG, uniforms: bind(), side: THREE.FrontSide });
}
