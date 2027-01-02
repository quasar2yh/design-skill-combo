// Rain. Every drop, splash and drip is a pure function of film time, lit by the baked light volume:
// a streak is bright only where a sign or a lamp stands behind it.

import * as THREE from 'three';
import { bind } from './materials.js';
import { NOISE, VOLUME, DYNAMIC } from './glsl.js';
import { rng } from './util.js';

const COMMON = /* glsl */ `
uniform float uTime, uNear, uFar; uniform vec2 uRes; uniform vec4 uDof; uniform vec3 uFwd; uniform float uShut;
float linZ(float z){ return uNear*uFar/(uFar - z*(uFar - uNear)); }
float cocPx(float z){ return min(abs(uDof.x*(1./uDof.y - 1./max(z, .05))), uDof.z*1.6)*uRes.y/1080.; }
vec3 lightAt(vec3 p, vec3 rd){
  vec3 q = volUvw(p); vec3 A = volFluence(q);
  vec3 f = volFlux(q);
  vec3 c = A*clamp(.55 + 2.4*dot(f, rd), .18, 3.4) + pointFluence(p)*.9;
  vec3 sd = p - uSpotP; float s2 = dot(sd, sd); if (uSpotC.x > 0.) { float k = spotCone(p); if (k > 0.) c += uSpotC*k*spotVis(p)/(s2 + 1.)*.35; }
  return c*.0796;
}`;
// fragment: soft streak, hidden behind solid things
const FRAG = /* glsl */ `
precision highp float; in vec2 vQ; in vec3 vC; in float vZ; layout(location = 0) out vec4 o; uniform sampler2D tDepth; uniform vec2 uRes; uniform float uNear, uFar;
float linZ(float z){ return uNear*uFar/(uFar - z*(uFar - uNear)); }
void main(){ float z = linZ(texelFetch(tDepth, ivec2(gl_FragCoord.xy), 0).r); if (z < vZ) discard; float a = exp(-vQ.x*vQ.x*3.2)*smoothstep(1., .55, abs(vQ.y)); o = vec4(vC*a, 0.); }`;

const STREAKV = /* glsl */ `
precision highp sampler3D; precision highp sampler2DShadow;
out vec2 vQ; out vec3 vC; out float vZ;
uniform vec3 uBox, uOrg; uniform float uAmt; uniform vec4 uShel;
${NOISE}${VOLUME}${DYNAMIC}${COMMON}
void main(){
  float id = float(gl_InstanceID); vec3 h = hash31(id*1.371 + .7), h2 = hash31(id*2.113 + 9.1);
  vec3 vel = vec3(-.55 + .5*(h2.x - .5), -(7.2 + 2.6*h2.y), .35*(h2.z - .5));
  vec3 p = mod(h*uBox + vel*uTime - uOrg, uBox) + uOrg;
  vec3 rd = normalize(p - cameraPosition); float z = dot(p - cameraPosition, uFwd);
  vec3 q = p - vel*uShut;
  vec4 a = projectionMatrix*viewMatrix*vec4(p, 1.), b = projectionMatrix*viewMatrix*vec4(q, 1.);
  vQ = position.xy; vZ = z; vC = vec3(0.);
  if (z < .25 || abs(p.x) > 2.96 || a.w < .1 || b.w < .1 || p.y < 0. || (p.y < uShel.y && distance(p.xz, uShel.xz) < uShel.w)) { gl_Position = vec4(2., 2., 2., 1.); return; }
  vec2 sa = a.xy/a.w*uRes*.5, sb = b.xy/b.w*uRes*.5, d = sb - sa; float L = max(length(d), 1e-3); d /= L; vec2 n = vec2(-d.y, d.x);
  float w0 = (.0015 + .0014*h2.z*h2.z)*projectionMatrix[1][1]*uRes.y*.5/z;     // true half width in pixels
  float c = cocPx(z), w = max(w0, .55) + c*.55, e = c*.55;
  vec2 s = mix(sa, sb, position.y*.5 + .5) + d*(position.y)*e + n*position.x*w;
  float cov = w0/w*L/(L + e*2.);
  // a drop is a tiny fisheye: it shows the brightest thing behind it
  vC = lightAt(p, rd)*cov*(3.2 + 9.*h2.x*h2.x*h2.x)*uAmt*smoothstep(.25, .9, z)*exp(-z*.022);
  gl_Position = vec4(s/(uRes*.5), 0., 1.);
}`;

const SPLASHV = /* glsl */ `
precision highp sampler3D; precision highp sampler2DShadow;
out vec2 vQ; out vec3 vC; out float vZ; out float vAge; flat out vec2 vS;
uniform vec3 uArea; uniform vec2 uAreaC; uniform float uAmt; uniform mat4 uUmbM; // half width x, depth z, size
${NOISE}${VOLUME}${DYNAMIC}${COMMON}
void main(){
  float id = float(gl_InstanceID), life = .22 + .16*hash11(id*.731), tt = uTime/life + hash11(id*1.917), cyc = floor(tt); vAge = fract(tt);
  vec3 r = hash31(id*3.17 + cyc*1.713);
#ifdef CANOPY
  float ph = r.x*6.2832, a = sqrt(r.y)*1.24, rr = .545*sin(a)/.958;                       // a point on the vinyl dome
  vec3 p = (uUmbM*vec4(cos(ph)*rr, .847 - .285*(1. - cos(a))/.713, sin(ph)*rr, 1.)).xyz; float big = .5 + .7*r.z*r.z;
#else
  vec3 p = vec3(uAreaC.x + (r.x*2. - 1.)*uArea.x, .0, uAreaC.y - r.y*r.y*uArea.y); p.x = clamp(p.x, -2.9, 2.9);
  float big = .45 + .9*r.z*r.z*r.z;
#endif
  vec3 rd = normalize(p - cameraPosition), rt = normalize(cross(rd, vec3(0., 1., 0.)));
  float z = dot(p - cameraPosition, uFwd); float S = (SIZE)*big; 
  float c = cocPx(z)/(projectionMatrix[1][1]*uRes.y*.5/max(z, .1));
  vec3 w = p + rt*position.x*(S + c) + vec3(0., 1., 0.)*((position.y*.5 + .5)*(S*1.25 + c*2.) - c);
  vQ = position.xy; vZ = z - .05; vS = vec2(hash11(id + cyc*.37)*6.28, c/S);
  vC = lightAt(p + vec3(0., .1, 0.), rd)*(.5 + 2.4*r.z*r.z)*uAmt*exp(-z*.03)/(1. + 9.*c*c/(S*S));
  gl_Position = z < .2 ? vec4(2., 2., 2., 1.) : projectionMatrix*viewMatrix*vec4(w, 1.);
}`;
const SPLASHF = /* glsl */ `
precision highp float; in vec2 vQ; in vec3 vC; in float vZ; in float vAge; flat in vec2 vS; layout(location = 0) out vec4 o; uniform sampler2D tDepth; uniform float uNear, uFar;
float linZ(float z){ return uNear*uFar/(uFar - z*(uFar - uNear)); }
void main(){
  float z = linZ(texelFetch(tDepth, ivec2(gl_FragCoord.xy), 0).r); if (z < vZ) discard;
  vec2 q = vec2(vQ.x, vQ.y*.5 + .5); float a = 0., s = .026, t = vAge;
  for (int i = 0; i < 6; i++) { // crown droplets on ballistic arcs, each a dot that stretches with speed
    float f = float(i), an = vS.x + f*1.0472 + sin(f*7.)*.3, k = fract(sin(f*12.9 + vS.x)*43.7), v = .45 + .5*k;
    vec2 c = vec2(cos(an)*t*v*.9, t*v*2.4*(1. - t*.95)*(.55 + .45*fract(f*.37 + vS.x))), vel = normalize(vec2(cos(an)*v*.9, v*2.4*(1. - 1.9*t)) + 1e-4);
    vec2 d = q - c; float al = dot(d, vel); d -= vel*al*.72; a += exp(-dot(d, d)/(s*s*(.5 + k)*(1.25 - t)))*(.5 + .7*k);
  }
  float h = .20*sin(min(t*3.6, 3.14)); vec2 j = q; a += exp(-j.x*j.x/(s*s*.8))*smoothstep(h + .02, h - .05, j.y)*step(0., j.y)*.5;  // centre jet
  float ring = abs(length(vec2(q.x, q.y*3.6)) - t*.8); a += exp(-ring*ring/(s*s*.6))*.22*(1. - t);
  vec2 e = vec2(vQ.x, vQ.y); a = mix(a, smoothstep(1., .6, length(e))*.55, smoothstep(.12, .7, vS.y)); // far out of focus: a soft disc
  o = vec4(vC*a*(1. - t*t), 0.);
}`;

const DRIPV = /* glsl */ `
precision highp sampler3D; precision highp sampler2DShadow;
in vec4 drip; // x, y, z, seed
out vec2 vQ; out vec3 vC; out float vZ;
${NOISE}${VOLUME}${DYNAMIC}${COMMON}
void main(){
  float per = .55 + 1.5*hash11(drip.w*91.7), fall = sqrt(2.*drip.y/9.8), tt = uTime/per + drip.w*7., cyc = floor(tt), t = fract(tt)*per;
  // several drops of one drip can be in the air; this instance follows the youngest or the one before
  t += mod(float(gl_InstanceID), 2.)*per; 
  vec3 p = drip.xyz; float vy = 9.8*t; p.y -= .5*9.8*t*t; p.x += (hash11(cyc + drip.w*13.) - .5)*.04 - .05*t;
  vec3 rd = normalize(p - cameraPosition); float z = dot(p - cameraPosition, uFwd); vQ = position.xy; vZ = z; vC = vec3(0.);
  if (t > fall || z < .3) { gl_Position = vec4(2., 2., 2., 1.); return; }
  vec3 q = p + vec3(0., vy*uShut + .012, 0.); vec4 a = projectionMatrix*viewMatrix*vec4(p, 1.), b = projectionMatrix*viewMatrix*vec4(q, 1.);
  vec2 sa = a.xy/a.w*uRes*.5, sb = b.xy/b.w*uRes*.5, d = sb - sa; float L = max(length(d), 1e-3); d /= L; vec2 n = vec2(-d.y, d.x);
  float w0 = .0024*projectionMatrix[1][1]*uRes.y*.5/z, c = cocPx(z), w = max(w0, .6) + c*.55;
  vec2 s = mix(sa, sb, position.y*.5 + .5) + d*position.y*(c*.55 + .5) + n*position.x*w;
  vC = lightAt(p, rd)*(w0/w)*L/(L + c*1.1)*13.*exp(-z*.02); gl_Position = vec4(s/(uRes*.5), 0., 1.);
}`;

const quad = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };

export class Rain {
  constructor(o, set) {
    this.scene = new THREE.Scene();
    const sh = (this.u = { tDepth: { value: null }, uNear: { value: 0.08 }, uFar: { value: 700 }, uRes: { value: new THREE.Vector2() }, uDof: { value: new THREE.Vector4(0, 10, 0, 0) }, uFwd: { value: new THREE.Vector3() }, uShut: { value: 1 / 46 }, uBox: { value: new THREE.Vector3(7, 9, 20) }, uOrg: { value: new THREE.Vector3() }, uAmt: { value: 1 }, uShel: { value: new THREE.Vector4(0, 2, -13, 0.53) }, uArea: { value: new THREE.Vector3(2.8, 12, 0.05) }, uAreaC: { value: new THREE.Vector2() }, uUmbM: { value: new THREE.Matrix4() } });
    const mk = (vs, fs, n, g = quad()) => {
      const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vs, fragmentShader: fs, uniforms: { ...bind(), ...sh }, transparent: true, side: THREE.DoubleSide, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation });
      g.instanceCount = n; const q = new THREE.Mesh(g, m); q.frustumCulled = false; this.scene.add(q); return q;
    };
    this.streaks = mk(STREAKV, FRAG, o.drops);
    this.splashes = mk('#define SIZE uArea.z\n' + SPLASHV, SPLASHF, o.splashes);
    this.canopy = mk('#define CANOPY\n#define SIZE .017\n' + SPLASHV, SPLASHF, Math.round(o.splashes * 0.11));
    // drips from sign edges, awnings, air conditioners and cables
    const R = rng(31), d = [];
    for (const [x0, y, z0, x1, z1] of set.tops) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 0.42)); for (let i = 0; i < n; i++) { const t = R(); d.push(x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t, R()); } }
    for (const [x, y, z] of set.wet) d.push(x, y, z, R());
    this.tip0 = d.length / 4; for (let i = 0; i < 16; i++) d.push(0, -1, 0, R());
    const g = quad(), two = new Float32Array(d.length * 2); for (let i = 0; i < d.length / 4; i++) for (let k = 0; k < 2; k++) two.set(d.slice(i * 4, i * 4 + 4), (i * 2 + k) * 4);
    this.dripA = new THREE.InstancedBufferAttribute(two, 4); this.dripA.setUsage(THREE.DynamicDrawUsage); g.setAttribute('drip', this.dripA);
    this.drips = mk(DRIPV, FRAG, two.length / 4, g);
  }
  umbrella(fig) { // drips from the eight rib tips follow the umbrella
    const v = this._v || (this._v = new THREE.Vector3()), a = this.dripA.array;
    for (let i = 0; i < 16; i++) { v.copy(fig.tips[i % 8]).applyMatrix4(fig.umb.matrixWorld); for (let k = 0; k < 2; k++) { const o = ((this.tip0 + i) * 2 + k) * 4; a[o] = v.x; a[o + 1] = v.y - 0.012; a[o + 2] = v.z; } }
    this.dripA.needsUpdate = true;
    this.u.uUmbM.value.copy(fig.umb.matrixWorld);
    v.set(0, 0.62, 0).applyMatrix4(fig.umb.matrixWorld); this.u.uShel.value.set(v.x, v.y, v.z, 0.53);
  }
  update(cam, shot, depth, w, h) {
    const u = this.u; u.tDepth.value = depth; u.uNear.value = cam.near; u.uFar.value = cam.far; u.uRes.value.set(w, h); cam.getWorldDirection(u.uFwd.value);
    u.uDof.value.set(shot.ap, shot.focus, shot.max, 0);
    const f = u.uFwd.value, p = cam.position, B = u.uBox.value;
    const reach = shot.i === 2 ? 11 : 20; B.set(6.4, shot.i === 2 ? 5 : 11, reach);
    u.uOrg.value.set(-3.2, p.y + f.y * reach * 0.42 - B.y * 0.5, p.z + f.z * reach * 0.5 - B.z * 0.5);
    u.uArea.value.set(2.8, shot.i === 3 ? 30 : 13, shot.i === 3 ? 0.05 : 0.026);
    u.uAreaC.value.set(0, p.z - (shot.i === 3 ? 6 : 0.7));
    this.splashes.visible = shot.i !== 2; this.canopy.visible = shot.i === 2;
  }
}
