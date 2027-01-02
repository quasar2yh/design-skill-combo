// Wet asphalt.
//
// The scene is rendered from a camera mirrored in the ground plane. Every ground pixel then looks that
// image up along reflected rays whose normals follow the slope distribution of the surface: a puddle
// uses one sharp ray bent by rain rings, rough asphalt spreads a fan of rays in the plane of view.
// Long vertical neon smears are not drawn, they fall out of the geometry.

import * as THREE from 'three';
import { U, bind } from './materials.js';
import { NOISE, CODEC, OUT, VOLUME, DYNAMIC } from './glsl.js';
import { pass, draw, target } from './pass.js';

const RIPPLE = /* glsl */ `
uniform float uTime;
${NOISE}
const float TILE = 2.2, N = 5.;
void main(){
  vec2 s = vec2(0.); float h = 0.;
  for (int l = 0; l < LAYERS; l++) {
    vec2 g = vUv*N + float(l)*vec2(.37, .71), id0 = floor(g);
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 id = id0 + vec2(i, j), w = mod(id, N);
      float per = 1.05 + .3*float(l), ph = hash12(w + float(l)*17.3), tt = uTime/per + ph, cyc = floor(tt), age = fract(tt)*per;
      vec2 rnd = hash22(w*1.7 + cyc*7.31 + float(l)*31.7);
      vec2 d = (g - id - .5 - (rnd - .5)*.95)*TILE/N; float r = length(d);
      float big = .45 + .9*hash12(w + cyc*3.1);
      float x = r - .27*age, wd = .010 + .022*age, k = 6.2832/(.016 + .020*age);
      float e = exp(-x*x/(wd*wd))*exp(-age*4.2)*smoothstep(0., .025, age)*big;
      s += d/max(r, 1e-3)*cos(x*k)*e;
      h += exp(-r*r/.00006)*smoothstep(.06, 0., age)*big; // the impact itself
    }
  }
  o = vec4(s*.27, h, 1.);
}`;

// Where the water stands.
const PUDDLE = /* glsl */ `
uniform sampler2D uNoise;
float dip(vec2 p, vec2 c, vec2 r){ vec2 q = (p - c)/r; return exp(-dot(q, q)); }
float waterLevel(vec2 p){ // > 0 under water
  float n = (texture(uNoise, p*.105 + .13).b - .5)*.95 + (texture(uNoise, p*.31 + .4).g - .5)*.42;
  float h = n + .10*abs(p.x + .2) - .02;
  h -= .62*dip(p, vec2(.35, 4.1), vec2(1.55, 1.7)) + .42*dip(p, vec2(-.7, .2), vec2(.9, 1.9)) + .36*dip(p, vec2(.5, -4.6), vec2(.8, 2.2));
  h -= .44*dip(p, vec2(-.1, -10.2), vec2(1.1, 2.4)) + .36*dip(p, vec2(.6, -17.), vec2(1., 2.6)) + .3*dip(p, vec2(-1.2, -7.), vec2(.7, 1.3)) + .3*dip(p, vec2(-.3, 9.5), vec2(1.4, 1.5));
  return -.10 - h;
}`;

const GV = /* glsl */ `out vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*viewMatrix*vec4(position, 1.); }`;
const GF = /* glsl */ `
precision highp float; precision highp sampler2DArray; precision highp sampler3D;
in vec3 vP; layout(location = 0) out vec4 o;
uniform sampler2DArray uTexA, uTexN; uniform sampler2D uRefl, uRip;
uniform mat4 uReflVP; uniform vec3 uReflCam; uniform vec3 uReflRes; // w, h, radians per pixel
uniform float uTime, uRipK, uF0;
${NOISE}${CODEC}${OUT}${VOLUME}${DYNAMIC}${PUDDLE}
float lum(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }
vec2 slopeOf(vec3 t, float k){ vec2 n = t.xy*2. - 1.; return n/sqrt(max(1. - dot(n, n), .08))*k; }
void main(){
  vec2 p = vP.xz; vec3 toC = cameraPosition - vP; float D = length(toC); vec3 V = toC/D;
  float wl = waterLevel(p);
  // materials: asphalt, concrete gutter along the walls, a manhole
  float gut = smoothstep(2.30, 2.34, abs(p.x) + .02*(texture(uNoise, p*.9).g - .5));
  vec3 a0 = texture(uTexA, vec3(p*.62, 8.)).rgb, n0 = texture(uTexN, vec3(p*.62, 8.)).rgb;
  vec3 a1 = texture(uTexA, vec3(p.yx*.5, 3.)).rgb, n1 = texture(uTexN, vec3(p.yx*.5, 3.)).rgb;
  vec3 a2 = texture(uTexA, vec3(p*.17 + .3, 8.)).rgb;
  vec3 alb = mix(a0*.115, a1*.17, gut)*(.7 + .6*a2.g);
  vec2 sl = mix(slopeOf(n0, .95), slopeOf(n1, .5).yx, gut); sl.y = -sl.y;
  float rough = mix(.155, .12, gut);
  float metal = 0.;
  // repair patch: smoother, newer bitumen
  vec2 pq = abs(p - vec2(-1.25, 2.6)) - vec2(.55, 1.5); float patchy = 1. - smoothstep(-.01, .01, max(pq.x, pq.y) + .03*(texture(uNoise, p*1.3).g - .5));
  alb *= mix(1., .55, patchy); sl *= mix(1., .55, patchy);
  // manhole cover
  vec2 mc = p - vec2(-1.25, -2.9); float mr = length(mc);
  if (mr < .40) {
    float rim = smoothstep(.325, .335, mr); vec2 g = fract(mc*14.) - .5; float stud = smoothstep(.34, .2, max(abs(g.x), abs(g.y)))*(1. - rim);
    alb = vec3(.05, .048, .045); metal = .55*(1. - smoothstep(.385, .40, mr)); rough = .09;
    sl = g*stud*(1. - stud)*3.2 + mc/max(mr, .01)*(smoothstep(.315, .325, mr) - smoothstep(.335, .345, mr))*.5; wl = mix(wl, -.02, .8);
  }
  // expansion joints and the drain line
  float dl = abs(p.x - 2.32*sign(p.x)); alb *= 1. - .6*smoothstep(.02, .0, dl)*gut;

  float pud = smoothstep(-.035, .035, wl), film = smoothstep(-.34, .02, wl);
  float edge = pud*(1. - pud)*4.;
  float fw = length(fwidth(p));                       // texture detail we can no longer resolve turns into roughness
  float res = 1. - smoothstep(.002, .02, fw);
  float sigma = exp(mix(log(rough*mix(1.30, .50, film)), log(.0030), pud));
  vec2 bump = sl*mix(.62, .22, film)*(1. - pud);
  sigma = sqrt(sigma*sigma + .018*(1. - pud)*(1. - pud)*(1. - res)*mix(1., .35, film));
  // rain rings
  vec3 r1 = texture(uRip, p/2.2).rgb, r2 = texture(uRip, mat2(.8, .6, -.6, .8)*p/2.95 + .37).rgb;
  vec2 rip = (r1.xy + mat2(.8, -.6, .6, .8)*r2.xy*.5)*uRipK;
  float ripA = mix(.06*film, .55, pud);
  bump += rip*ripA + edge*.05*vec2(dFdx(wl), dFdy(wl))/max(fw, 1e-4);
  sigma = sqrt(sigma*sigma + .0004*ripA*uRipK*smoothstep(.006, .03, fw));

  // reflected fan
  vec2 vh = normalize(V.xz + 1e-5), pe = vec2(-vh.y, vh.x);
  vec4 c0 = uReflVP*vec4(vP, 1.); vec2 u0 = c0.xy/c0.w*.5 + .5;
  float Dv = distance(vP, uReflCam);
  float far = max(textureLod(uRefl, u0, mix(4., 1.5, pud)).a - Dv, .02);
  float jit = ign(gl_FragCoord.xy) - .5;
  float att = far/(far + D);
  float stepA = 3.4/float(TAPS);
  float minor = 2.*sigma*max(V.y, .04)*att/uReflRes.z, major = 2.*sigma*stepA*att/uReflRes.z;
  float lod = clamp(log2(max(max(minor*1.1, major*.62), 1.)), 0., 7.);
  vec3 refl = vec3(0.); float ws = 0.;
  for (int i = 0; i < TAPS; i++) {
    float g = (float(i) + .5 + jit*.9)*stepA - 1.7, w = exp(-.5*g*g*1.25);
    vec2 s = bump + vh*sigma*g + pe*sigma*(fract(float(i)*.618 + jit) - .5)*.7;
    vec3 N = normalize(vec3(-s.x, 1., -s.y)); float nv = max(dot(N, V), .015);
    vec3 R = reflect(-V, N); R.y = max(abs(R.y), .004);
    vec4 h = uReflVP*vec4(vP + R*far, 1.); vec2 uv = h.xy/h.w*.5 + .5;
    vec3 c = min(textureLod(uRefl, clamp(uv, .002, .998), lod).rgb, vec3(16.));
    float F = mix(uF0, .5, metal) + mix(1. - uF0, .5, metal)*pow(max(1. - nv, 0.), 3.6); // a little more than water alone, oily street film
    refl += c*F*w; ws += w;
  }
  refl /= ws;
  // under trees of signs the film of water never closes completely
  refl *= mix(mix(.62, .95, film), 1., pud);

  Vol v = volFetch(vP + vec3(0., .1, 0.));
  vec3 N0 = normalize(vec3(-bump.x, 1., -bump.y));
  vec3 E = volIrradiance(v, N0) + pointDiffuse(vP, N0);
  vec3 sd = uSpotP - vP; float s2 = dot(sd, sd); vec3 sL = sd*inversesqrt(s2); vec3 spot = vec3(0.);
  if (uSpotC.x > 0.) { float c = spotCone(vP); if (c > 0.) { spot = uSpotC*c*spotVis(vP + vec3(0., .03, 0.))/(s2 + 1.); E += spot*max(dot(N0, sL), 0.)*1.3; } }
  alb *= mix(1., .55, film)*mix(1., .5, pud);
  vec3 col = alb*E*.3183 + refl;
  if (uSpotC.x > 0.) { vec3 hv = normalize(sL + V); float nh = max(dot(N0, hv), 0.), a2 = .02 + sigma*sigma*2., dd = nh*nh*(a2 - 1.) + 1.; col += spot*min(a2/(3.1416*dd*dd), 8.)*.045; }
  col += v.A*.25*(r1.z + r2.z)*.35*ripA*uRipK; // tiny crowns of the impacts
  o = finMirror(col, vP, 1./mix(1./D, 1./(D + far), pud*.96));
}`;

const REFLFOG = /* glsl */ `
uniform sampler2D t; uniform mat4 uInv; uniform vec3 uCam; uniform float uTime; uniform vec3 uMoonP;
${NOISE}${VOLUME}
void main(){
  vec4 c = texture(t, vUv); vec4 q = uInv*vec4(vUv*2. - 1., 1., 1.); vec3 rd = normalize(q.xyz/q.w - uCam);
  if (rd.y <= .0005) { o = c; return; }
  float t0 = -uCam.y/rd.y, t1 = min(c.a, 90.); vec3 acc = vec3(0.); float T = 1.;
  if (t1 > t0) {
    float j = ign(gl_FragCoord.xy);
    for (int i = 0; i < 9; i++) { float a = (float(i) + j)/9.; float s = t0 + (t1 - t0)*a*a, ds = (t1 - t0)*2.*a/9.; vec3 p = uCam + rd*s; float d = FOGD*(1. + 1.1*exp(-p.y*.9)); acc += T*volFluence(volUvw(p))*vec3(.74, .98, 1.02)*.0796*d*ds; T *= exp(-d*ds); }
  }
  vec3 md = normalize(uMoonP - uCam); float ca = max(dot(rd, md), 0.);
  acc += vec3(1., .95, .82)*(pow(ca, 140.)*.055 + pow(ca, 18.)*.012)*(1. - T);
  o = vec4(c.rgb*T + acc, c.a);
}`;

export class Ground {
  constructor(o) {
    this.o = o;
    this.ripMat = pass(RIPPLE, { uTime: U.uTime }, { LAYERS: o.rippleLayers });
    this.ripRT = target(o.ripple, o.ripple, { type: THREE.HalfFloatType, mips: true, min: THREE.LinearMipmapLinearFilter, wrap: THREE.RepeatWrapping });
    this.ripRT.texture.anisotropy = o.aniso;
    this.cam = new THREE.PerspectiveCamera();
    this.fog = pass(REFLFOG, { ...bind(), t: { value: null }, uInv: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Vector3() }, uMoonP: { value: new THREE.Vector3() } }, { FOGD: o.fog.toFixed(5) });
    this.mat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, vertexShader: GV, fragmentShader: GF, defines: { TAPS: o.taps },
      uniforms: bind({ uRefl: { value: null }, uRip: { value: this.ripRT.texture }, uReflVP: { value: new THREE.Matrix4() }, uReflCam: { value: new THREE.Vector3() }, uReflRes: { value: new THREE.Vector3() }, uRipK: { value: 1 }, uF0: { value: 0.035 } }),
    });
    const g = new THREE.PlaneGeometry(6.02, 50, 1, 1); g.rotateX(-Math.PI / 2); g.translate(0, 0, -5);
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false;
  }
  resize(w, h) {
    this.w = Math.round(w); this.h = Math.round(h);
    this.raw?.dispose(); this.rt?.dispose();
    this.raw = target(w, h, { depth: true });
    this.rt = target(w, h, { mips: true, min: THREE.LinearMipmapLinearFilter });
    this.mat.uniforms.uRefl.value = this.rt.texture; this.fog.u.t.value = this.raw.texture;
  }
  // scene must contain everything that can be mirrored; the ground itself lives on another layer
  render(renderer, scene, cam, layer) {
    draw(renderer, this.ripMat, this.ripRT);
    const c = this.cam, e = cam.matrixWorld.elements;
    const f = new THREE.Vector3(-e[8], -e[9], -e[10]), up = new THREE.Vector3(e[4], e[5], e[6]);
    c.position.set(cam.position.x, -cam.position.y, cam.position.z); c.up.set(up.x, -up.y, up.z);
    c.lookAt(c.position.x + f.x, c.position.y - f.y, c.position.z + f.z);
    c.fov = cam.fov * 1.14; c.aspect = cam.aspect; c.near = Math.max(0.05, cam.position.y * 0.7); c.far = cam.far; c.updateProjectionMatrix(); c.updateMatrixWorld(true);
    c.layers.mask = 0; c.layers.enable(layer);
    U.uLin.value = 1;
    renderer.setRenderTarget(this.raw); renderer.setClearColor(0, 1); renderer.clear(); renderer.render(scene, c);
    U.uLin.value = 0;
    const vp = this.mat.uniforms.uReflVP.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
    this.mat.uniforms.uReflCam.value.copy(c.position);
    this.mat.uniforms.uReflRes.value.set(this.w, this.h, (2 * Math.tan((c.fov * Math.PI) / 360)) / this.h);
    this.fog.u.uInv.value.copy(vp).invert(); this.fog.u.uCam.value.copy(c.position);
    draw(renderer, this.fog, this.rt);
  }
}
