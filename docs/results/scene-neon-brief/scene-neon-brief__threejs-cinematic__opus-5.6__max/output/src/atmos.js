// Wet air. Half-resolution ray march through the baked light volume: every sign glows into the rain
// haze around it, steam and the taxi's beam are lit by the same data, then the scene is composited.

import * as THREE from 'three';
import { bind } from './materials.js';
import { NOISE, CODEC, VOLUME, DYNAMIC } from './glsl.js';
import { pass, draw, target } from './pass.js';
import { MOON } from './city.js';

const LIN = /* glsl */ `uniform float uNear, uFar; float linZ(float z){ return uNear*uFar/(uFar - z*(uFar - uNear)); }`;

const MARCH = /* glsl */ `
const vec3 AIR = vec3(.68, .97, 1.05);
uniform sampler2D tDepth, uNoise; uniform mat4 uInv; uniform vec3 uCam, uFwd, uMoonP; uniform float uTime, uFog, uMist, uHalo, uSteam;
uniform vec4 uPl[NPLUME]; uniform vec4 uPv[NPLUME];
${LIN}${NOISE}${VOLUME}${DYNAMIC}
float n3(vec3 p){ float z = p.y*6.; float i = floor(z), f = z - i; f = f*f*(3. - 2.*f); vec2 q = p.xz;
  return mix(texture(uNoise, q + hash22(vec2(i, 3.1))).g, texture(uNoise, q + hash22(vec2(i + 1., 3.1))).g, f); }
float plume(vec3 p){
  float d = 0.;
  for (int i = 0; i < NPLUME; i++) {
    vec3 a = uPl[i].xyz, v = uPv[i].xyz - a; float h = clamp(dot(p - a, v)/dot(v, v), -.02, 1.); vec3 c = a + v*h; float r = uPl[i].w*(.55 + 2.6*h);
    vec3 q = p - c; float e = dot(q, q)/(r*r); if (e > 4.) continue;
    float n = n3(vec3(p.x*.20 + float(i)*.3, (p.y - uTime*.62)*.115, p.z*.20)) + .5*n3(vec3(p.x*.5, (p.y - uTime*.85)*.27, p.z*.5 + .3)) - .5*.5;
    d += uPv[i].w*exp(-e*1.9)*smoothstep(.40, .70, n + .10*(1. - h))*(1. - h)*smoothstep(-.02, .05, h)*2.1;
  }
  return d;
}
// Search light: march only the stretch of the view ray that is inside the cone, so a thin beam far
// away is as clean as a near one. Rain makes the air in it denser than plain haze.
vec3 beam(vec3 rd, float tmax, float j){
  if (uSpotC.x <= 0.) return vec3(0.);
  vec3 co = uCam - uSpotP; float c2 = uSpotA.x*uSpotA.x, dv = dot(rd, uSpotD), cv = dot(co, uSpotD);
  float a = dv*dv - c2, b = dv*cv - dot(rd, co)*c2, c = cv*cv - dot(co, co)*c2, h = b*b - a*c; if (h < 0.) return vec3(0.);
  h = sqrt(h); float t0 = (-b - h)/a, t1 = (-b + h)/a; if (t0 > t1) { float s = t0; t0 = t1; t1 = s; }
  float lim = 22.;
  if (a > 0.) { // looking along the beam: the valid part is outside the roots
    if (cv + dv*(t1 + .01) > 0.) { t0 = t1; t1 = tmax; } else { t1 = t0; t0 = 0.; }
  }
  if (cv + dv*(t0 + t1)*.5 < 0.) return vec3(0.);
  t0 = max(t0, .05); t1 = min(t1, tmax); if (t1 <= t0) return vec3(0.);
  vec3 s = vec3(0.); float ds = (t1 - t0)/float(BEAM);
  for (int i = 0; i < BEAM; i++) {
    float t = t0 + (float(i) + j)*ds; vec3 p = uCam + rd*t, sd = p - uSpotP; float s2 = dot(sd, sd); if (s2 > lim*lim || s2 < .02) continue;
    float mu = dot(sd, rd)/sqrt(s2), n = .55 + .9*texture(uNoise, vec2(p.x + p.z*.7, p.y*.35 + uTime*1.1)*.23).r;
    s += uSpotC*spotCone(p)*spotVis(p)/(s2 + .6)*n*(.30 + .70*pow(.5 - .5*mu, 2.) + 1.1*pow(max(-mu, 0.), 6.))*exp(-t*uFog*.8);
  }
  return s*ds*uFog*.105;
}
void main(){
  float z = texture(tDepth, vUv).r; vec4 q = uInv*vec4(vUv*2. - 1., 1., 1.); vec3 rd = normalize(q.xyz/q.w - uCam);
  float cz = dot(rd, uFwd), dist = min(linZ(z)/cz, 240.), L = min(dist, 62.);
  float j = ign(gl_FragCoord.xy);
  vec3 acc = vec3(0.); float T = 1.;
  for (int i = 0; i < STEPS; i++) {
    float a = (float(i) + j)/float(STEPS), s = L*(.25*a + .75*a*a), ds = L*(.25 + 1.5*a)/float(STEPS);
    vec3 p = uCam + rd*s; vec3 uvw = volUvw(p);
    vec3 A = volFluence(uvw) + uAmb*4.;
    vec3 f3 = volFlux(uvw);
    float fwdS = clamp(1. + 2.1*dot(f3, rd), .12, 3.2);              // g ~ 0.7, haze glows when a light is behind it
    float n = texture(uNoise, p.xz*.055 + vec2(uTime*.006, uTime*.011)).g + texture(uNoise, vec2(p.x + p.z, p.y*1.6)*.071 - uTime*.009).b;
    float d = uFog*(.35 + 1.3*smoothstep(.55, 1.45, n))*(.30 + .70*exp(-max(p.y - 4., 0.)*.055));
    d += uMist*exp(-p.y*1.6)*smoothstep(.7, 1.3, n);
    float st = plume(p)*uSteam*smoothstep(1.2, 3.6, s); vec3 Ls = A*fwdS*.0796*(1. + 2.2*st/(d + st + 1e-4)) + pointFluence(p)*.0796; d += st;
    float e = exp(-d*ds); acc += T*Ls*AIR*(1. - e); T *= e;
  }
  acc += beam(rd, dist, j);
  // the long way out to the billboard: one analytic slab
  float far = max(dist - L, 0.);
  if (far > 0.) { float d = uFog*.62*(.30 + .70*exp(-max(uCam.y + rd.y*(L + far*.5) - 4., 0.)*.022)); float e = exp(-d*far); vec3 hz = mix(vec3(.013, .0215, .0225), vec3(.006, .0098, .0115), smoothstep(-.02, .6, rd.y)); acc += T*hz*(1. - e); T *= e; }
  // aureole of the false moon in the droplets, grows with the depth of air in front of things
  float ca = max(dot(rd, normalize(uMoonP - uCam)), 0.); float od = 1. - exp(-dist*uFog*1.5);
  float an = acos(min(ca, .99999));
  acc += vec3(1., .955, .83)*uHalo*od*(.085*exp(-max(an - .085, 0.)*15.) + .030*exp(-max(an - .085, 0.)*4.5));
  o = vec4(acc, T);
}`;

// 4x4 box of an interleaved pattern cancels it exactly; depth keeps edges
const BLUR = /* glsl */ `
uniform sampler2D t, tDepth; uniform vec2 px; ${LIN}
void main(){
  float z0 = linZ(texture(tDepth, vUv).r); vec4 a = vec4(0.); float w = 0.;
  for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) { vec2 u = vUv + (vec2(x, y) - 1.5)*px; float z = linZ(texture(tDepth, u).r); float k = exp(-abs(z - z0)/(z0*.06 + .05)); a += texture(t, u)*k; w += k; }
  o = a/max(w, 1e-4);
}`;

// Ambient occlusion at half resolution: crevices behind pipes, boxes and bags.
const AO = /* glsl */ `
uniform sampler2D tDepth; uniform vec2 uRes2; uniform vec2 uTan; ${LIN}${NOISE}
vec3 vp(vec2 u){ float z = linZ(texture(tDepth, u).r); return vec3((u*2. - 1.)*uTan*z, -z); }
void main(){
  vec3 P = vp(vUv); float z = -P.z; if (z > 60.) { o = vec4(1.); return; }
  vec2 e = 1./uRes2;
  vec3 r = vp(vUv + vec2(e.x, 0.)), l = vp(vUv - vec2(e.x, 0.)), t = vp(vUv + vec2(0., e.y)), b = vp(vUv - vec2(0., e.y));
  vec3 dx = abs(r.z - P.z) < abs(P.z - l.z) ? r - P : P - l, dy = abs(t.z - P.z) < abs(P.z - b.z) ? t - P : P - b;
  vec3 N = normalize(cross(dx, dy));
  float R = .55, rp = min(R/(z*uTan.y*2.)*uRes2.y, uRes2.y*.16), a0 = ign(gl_FragCoord.xy)*6.2832, s = 0.;
  if (rp < 1.2) { o = vec4(1.); return; }
  for (int i = 0; i < AOS; i++) {
    float k = (float(i) + .5)/float(AOS), an = a0 + float(i)*2.39996; vec2 u = vUv + vec2(cos(an), sin(an))*sqrt(k)*rp*e;
    vec3 v = vp(u) - P; float d2 = dot(v, v); float c = max(dot(v, N) - .012*z*.12 - .008, 0.)/(sqrt(d2) + 1e-4);
    s += c*max(0., 1. - d2/(R*R));
  }
  o = vec4(clamp(1. - 2.5*s/float(AOS), 0., 1.));
}`;

// Scene + air. Writes linear HDR, signed circle of confusion in alpha (pixels at full height / 1080).
const COMP = /* glsl */ `
uniform sampler2D tScene, tDepth, tVol, tAO; uniform vec2 pxH; uniform vec4 uDof; uniform mat4 uInv; uniform vec3 uCam, uFwd; uniform float uTime, uRain;
${LIN}${CODEC}${NOISE}${VOLUME}
uniform sampler2D uNoise;
float coc(float z){ float c = uDof.x*(1./uDof.y - 1./max(z, .05)); return clamp(c, -uDof.z, uDof.z); }
void main(){
  float zr = texture(tDepth, vUv).r, z = linZ(zr);
  // bilateral upsample of the half-res air
  vec4 v = vec4(0.); float ao = 0., w = 0.;
  vec2 b = vUv/pxH - .5, f = fract(b); b = (floor(b) + .5)*pxH;
  for (int i = 0; i < 4; i++) { vec2 o2 = vec2(i & 1, i >> 1), u = b + o2*pxH; float zz = linZ(texture(tDepth, u).r); vec2 g = mix(1. - f, f, o2); float k = (g.x*g.y + .01)/(1e-3 + abs(zz - z)/z); v += texture(tVol, u)*k; ao += texture(tAO, u).r*k; w += k; }
  v /= w; ao /= w;
  vec4 sc = texture(tScene, vUv); vec3 c = dec(sc.rgb); float zo = sc.a < .985 ? 12.*(.97/max(sc.a, .02) - 1.) : z;
  float l = dot(c, vec3(.3, .6, .1)); c *= mix(ao, 1., smoothstep(.06, .6, l));
  c = c*v.a + v.rgb;
  // distant rain: three sheets of streaks, visible only where the air is lit
  vec4 q = uInv*vec4(vUv*2. - 1., 1., 1.); vec3 rd = normalize(q.xyz/q.w - uCam); float dist = z/dot(rd, uFwd);
  #if SHEETS > 0
  vec3 add = vec3(0.);
  for (int i = 0; i < SHEETS; i++) {
    float s = 9. + 8.5*float(i); if (dist < s) break; vec3 p = uCam + rd*s; if (abs(p.x) > 3.) continue;
    vec2 r = vec2((p.x + p.y*.05)*(5.2 - float(i)*.9) + float(i)*3.7 + p.z*.3, p.y*.085 + uTime*(1.02 - .1*float(i)) + float(i)*.37);
    float n = texture(uNoise, r*vec2(.5, 1.)).r, m = smoothstep(.60, .86, n);
    add += volFluence(volUvw(p))*m*.0135*exp(-s*.02);
  }
  c += add*uRain;
  #endif
  o = vec4(max(c, 0.), coc(zo));
}`;

export class Atmos {
  constructor(o, plumes) {
    this.o = o;
    const P = plumes.map((p) => new THREE.Vector4(...p.p, p.r)), V = plumes.map((p) => new THREE.Vector4(...p.v, p.k));
    this.cu = { tDepth: { value: null }, uNear: { value: 0.08 }, uFar: { value: 700 }, uInv: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Vector3() }, uFwd: { value: new THREE.Vector3() }, uMoonP: { value: new THREE.Vector3(MOON.x, MOON.y, MOON.z) } };
    this.look = { uFog: { value: 0.011 }, uMist: { value: 0.03 }, uHalo: { value: 1 }, uRain: { value: 1 }, uSteam: { value: 1 } };
    this.march = pass(MARCH, { ...bind(), ...this.cu, ...this.look, uPl: { value: P }, uPv: { value: V } }, { STEPS: o.steps, NPLUME: plumes.length, BEAM: o.beam });
    this.blur = pass(BLUR, { ...this.cu, t: { value: null }, px: { value: new THREE.Vector2() } });
    this.ao = pass(AO, { ...this.cu, uRes2: { value: new THREE.Vector2() }, uTan: { value: new THREE.Vector2() } }, { AOS: o.ao || 1 });
    this.comp = pass(COMP, { ...bind(), ...this.cu, ...this.look, tScene: { value: null }, tVol: { value: null }, tAO: { value: null }, pxH: { value: new THREE.Vector2() }, uDof: { value: new THREE.Vector4(0, 10, 0, 0) } }, { SHEETS: o.sheets });
  }
  resize(w, h) {
    const k = this.o.volScale; this.w = Math.round(w * k); this.h = Math.round(h * k);
    for (const r of ['a', 'b', 'c', 'd']) this[r]?.dispose();
    this.a = target(this.w, this.h); this.b = target(this.w, this.h);
    this.c = target(this.w, this.h, { type: THREE.UnsignedByteType }); this.d = target(this.w, this.h, { type: THREE.UnsignedByteType });
    this.blur.u.px.value.set(1 / this.w, 1 / this.h); this.comp.u.pxH.value.set(1 / this.w, 1 / this.h); this.ao.u.uRes2.value.set(this.w, this.h);
  }
  setCamera(cam, depth) {
    const c = this.cu; c.tDepth.value = depth; c.uNear.value = cam.near; c.uFar.value = cam.far;
    c.uInv.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert(); c.uCam.value.copy(cam.position); cam.getWorldDirection(c.uFwd.value);
    const t = Math.tan((cam.fov * Math.PI) / 360); this.ao.u.uTan.value.set(t * cam.aspect, t);
  }
  render(renderer, scene, out) {
    draw(renderer, this.march, this.a); this.blur.u.t.value = this.a.texture; draw(renderer, this.blur, this.b);
    if (this.o.ao) { draw(renderer, this.ao, this.c); this.blur.u.t.value = this.c.texture; draw(renderer, this.blur, this.d); } else { renderer.setRenderTarget(this.d); renderer.setClearColor(0xffffff, 1); renderer.clear(); renderer.setClearColor(0, 1); }
    this.comp.u.tScene.value = scene; this.comp.u.tVol.value = this.b.texture; this.comp.u.tAO.value = this.d.texture;
    draw(renderer, this.comp, out);
  }
}
