// The lens and the film stock: depth of field, motion blur, bloom, halation, print grade, grain.
// All in linear half-float HDR until the very last pass.

import * as THREE from 'three';
import { NOISE } from './glsl.js';
import { pass, draw, target } from './pass.js';

const V2 = () => ({ value: new THREE.Vector2() });

// ---- depth of field ----------------------------------------------------------------------------
// Alpha carries a signed circle of confusion in 1080p pixels: negative in front of focus, positive behind.
const PRE = /* glsl */ `
uniform sampler2D t; uniform vec2 px; uniform float k;
void main(){
  vec4 a = texture(t, vUv + px*vec2(-.5, -.5)), b = texture(t, vUv + px*vec2(.5, -.5)), c = texture(t, vUv + px*vec2(-.5, .5)), d = texture(t, vUv + px*vec2(.5, .5));
  // Karis weights keep single hot pixels from turning into flickering discs
  vec4 w = 1./(1. + vec4(max(a.r, max(a.g, a.b)), max(b.r, max(b.g, b.b)), max(c.r, max(c.g, c.b)), max(d.r, max(d.g, d.b)))*.12);
  vec3 s = (a.rgb*w.x + b.rgb*w.y + c.rgb*w.z + d.rgb*w.w)/(w.x + w.y + w.z + w.w);
  float n = min(min(a.a, b.a), min(c.a, d.a)), f = max(max(a.a, b.a), max(c.a, d.a));
  o = vec4(s, (n < 0. ? n : f)*k);
}`;
const TILE = /* glsl */ `uniform sampler2D t; uniform vec2 px; void main(){ float m = 0.; for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) m = max(m, -textureLod(t, vUv + (vec2(x, y) - 1.5)*px, 0.).a); o = vec4(0., 0., 0., -m); }`;
const TILE2 = /* glsl */ `uniform sampler2D t; uniform vec2 px; void main(){ float m = 0.; for (int y = -2; y <= 3; y++) for (int x = -2; x <= 3; x++) m = max(m, -textureLod(t, vUv + (vec2(x, y) - .5)*px, 0.).a); o = vec4(m); }`;
const GATHER = /* glsl */ `
uniform sampler2D t, tTile; uniform vec2 px; ${NOISE}
void main(){
  vec4 c0 = textureLod(t, vUv, 0.); float nearR = textureLod(tTile, vUv, 0.).r, R = max(abs(c0.a), nearR);
  if (R < .75) { o = vec4(c0.rgb, 0.); return; }
  vec3 s = c0.rgb; float w = 1., nearW = 0.; float a0 = ign(gl_FragCoord.xy)*6.2832*.35;
  for (int i = 0; i < TAPS; i++) {
    float r = sqrt((float(i) + .6)/float(TAPS))*R, an = float(i)*2.3999632 + a0;
    vec4 q = textureLod(t, vUv + vec2(cos(an)*.94, sin(an))*r*px, 0.);
    float cs = q.a > c0.a ? min(abs(q.a), abs(c0.a)*1.6 + .4) : abs(q.a);   // the background never spills over a sharper subject
    float m = smoothstep(r - 1., r + 1., cs + .35);
    s += mix(s/w, q.rgb, m); w += 1.;
    if (q.a < -1. && q.a < c0.a - .8) nearW += m;
  }
  o = vec4(s/w, clamp(nearW/float(TAPS)*1.7, 0., 1.));
}`;
const FILL = /* glsl */ `
uniform sampler2D t, tC; uniform vec2 px;
void main(){
  float c = abs(textureLod(tC, vUv, 0.).a), k = clamp(c*.16, 0., 1.5); vec4 a = textureLod(t, vUv, 0.); if (k < .15) { o = a; return; }
  vec4 s = a*2.; float w = 2.;
  for (int i = 0; i < 8; i++) { float an = float(i)*.7854 + .39; vec2 d = vec2(cos(an), sin(an))*px*k*(i % 2 == 0 ? 1.1 : .8); s += textureLod(t, vUv + d, 0.); w += 1.; }
  o = s/w;
}`;
const DOFC = /* glsl */ `
uniform sampler2D t, tB; uniform float k;
void main(){ vec4 a = texture(t, vUv), b = texture(tB, vUv); float c = abs(a.a)*k; o = vec4(mix(a.rgb, b.rgb, max(smoothstep(.55, 1.9, c), b.a)), 1.); }`;

// ---- motion blur: camera reprojection + rigid vehicles ------------------------------------------
const MBLUR = /* glsl */ `
uniform sampler2D t, tDepth, tVel; uniform mat4 uReproj; uniform float uShutter, uNear, uFar; uniform vec2 uRes; ${NOISE}
float linZ(float z){ return uNear*uFar/(uFar - z*(uFar - uNear)); }
void main(){
  float d = texture(tDepth, vUv).r; vec4 q = uReproj*vec4(vUv*2. - 1., d*2. - 1., 1.); vec2 v = (vUv - (q.xy/q.w*.5 + .5))*uShutter;
  vec4 ob = texture(tVel, vUv); v = mix(v, ob.xy, ob.a);
  float l = length(v*uRes); if (l < .7) { o = texture(t, vUv); return; }
  v *= min(1., uRes.y*.05/l); float zc = linZ(d), j = ign(gl_FragCoord.xy) - .5; vec3 s = vec3(0.); float w = 0.;
  for (int i = 0; i < MTAPS; i++) { vec2 u = vUv + v*((float(i) + .5 + j*.9)/float(MTAPS) - .5); float k = step(zc*.93, linZ(texture(tDepth, u).r)) + .02; s += texture(t, u).rgb*k; w += k; }
  o = vec4(s/w, 1.);
}`;

// ---- bloom ---------------------------------------------------------------------------------------
const DOWN = /* glsl */ `
uniform sampler2D t; uniform vec2 px; uniform float karis;
vec3 T(vec2 d){ return textureLod(t, vUv + d*px, 0.).rgb; }
float K(vec3 c){ return 1./(1. + karis*max(c.r, max(c.g, c.b))); }
void main(){
  vec3 a = T(vec2(-2, 2)), b = T(vec2(0, 2)), c = T(vec2(2, 2)), d = T(vec2(-2, 0)), e = T(vec2(0)), f = T(vec2(2, 0)), g = T(vec2(-2, -2)), h = T(vec2(0, -2)), i = T(vec2(2, -2));
  vec3 j = T(vec2(-1, 1)), k = T(vec2(1, 1)), l = T(vec2(-1, -1)), m = T(vec2(1, -1));
  vec3 q0 = (j + k + l + m)*.25, q1 = (a + b + d + e)*.25, q2 = (b + c + e + f)*.25, q3 = (d + e + g + h)*.25, q4 = (e + f + h + i)*.25;
  float w0 = .5*K(q0), w1 = .125*K(q1), w2 = .125*K(q2), w3 = .125*K(q3), w4 = .125*K(q4);
  o = vec4((q0*w0 + q1*w1 + q2*w2 + q3*w3 + q4*w4)/(w0 + w1 + w2 + w3 + w4), 1.);
}`;
const UP = /* glsl */ `
uniform sampler2D t, tD; uniform vec2 px; uniform float k, r;
void main(){
  vec3 s = textureLod(t, vUv, 0.).rgb*4.; vec2 e = px*r;
  s += (textureLod(t, vUv + vec2(e.x, 0.), 0.).rgb + textureLod(t, vUv - vec2(e.x, 0.), 0.).rgb + textureLod(t, vUv + vec2(0., e.y), 0.).rgb + textureLod(t, vUv - vec2(0., e.y), 0.).rgb)*2.;
  s += textureLod(t, vUv + e, 0.).rgb + textureLod(t, vUv - e, 0.).rgb + textureLod(t, vUv + vec2(e.x, -e.y), 0.).rgb + textureLod(t, vUv + vec2(-e.x, e.y), 0.).rgb;
  o = vec4(textureLod(tD, vUv, 0.).rgb + s/16.*k, 1.);
}`;
const STREAK = /* glsl */ `
uniform sampler2D t; uniform vec2 px; uniform float first;
void main(){ vec3 s = vec3(0.); float w = 0.;
  for (int i = -7; i <= 7; i++) { float x = float(i); float g = exp(-x*x*.055); vec3 c = textureLod(t, vUv + vec2(x*px.x, 0.), 0.).rgb; if (first > .5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(1.3, 4.5, l)*min(1., 9./max(l, 1e-3)); } s += c*g; w += g; }
  o = vec4(s/w, 1.); }`;

// ---- film ----------------------------------------------------------------------------------------
const FILM = /* glsl */ `
uniform sampler2D t, tB1, tB2, tS; uniform vec2 uRes; uniform float uTime, uExp, uVig, uGrain, uBlack, uSharp; uniform vec3 uTint; uniform vec2 uCA;
${NOISE}
vec3 hable(vec3 x){ return ((x*(.15*x + .05) + .004)/(x*(.15*x + .5) + .06)) - .0666667; }
float gn(vec2 p){ return vnoise(p); }
void main(){
  vec2 p = vUv*2. - 1.; float r2 = p.x*p.x*.72 + p.y*p.y*.28;
  vec2 uv = vUv + p*(-.0105*(r2 - .62));                       // a hint of barrel from a wide prime
  vec2 ca = p*r2*uCA.x;
  vec3 c = vec3(texture(t, uv + ca).r, texture(t, uv).g, texture(t, uv - ca).b);
  if (uSharp > .01) { vec2 e = 1./vec2(textureSize(t, 0)); vec3 n = (texture(t, uv + vec2(e.x, 0.)).rgb + texture(t, uv - vec2(e.x, 0.)).rgb + texture(t, uv + vec2(0., e.y)).rgb + texture(t, uv - vec2(0., e.y)).rgb)*.25; vec3 d = c - n; c = max(c + d*uSharp/(1. + 3.*abs(d)), 0.); }
  vec3 b1 = texture(tB1, uv).rgb, b2 = texture(tB2, uv).rgb;
  // soften the corners like an old prime
  c = mix(c, b2, smoothstep(.55, 1.5, r2)*.20);
  c += b1*.060 + b2*.006;
  float hl = dot(b2, vec3(.5, .35, .15)); c += vec3(1., .22, .07)*max(hl - .22, 0.)*.050;   // halation in the red layer
  c += texture(tS, uv).rgb*vec3(.55, .8, 1.)*.055;
  c *= uExp*uTint;
  c *= 1. - uVig*smoothstep(.15, 1.55, r2 + p.y*p.y*.25);
  // print
  float l0 = dot(c, vec3(.2126, .7152, .0722)); c = mix(c, vec3(l0), smoothstep(2.5, 14., l0)*.35);
  c = hable(c*1.9)/hable(vec3(11.2));
  float l = dot(c, vec3(.2126, .7152, .0722));
  c *= mix(vec3(.80, 1.005, 1.20), vec3(1.025, 1., .97), smoothstep(.012, .36, l));   // cool shadows, lamps stay warm
  c = max(c - uBlack, 0.)/(1. - uBlack); c = pow(c, vec3(.93));
  c = mix(c, c*c*(3. - 2.*c), .55);
  float lg = dot(c, vec3(.2126, .7152, .0722)); c = max(mix(vec3(lg), c, 1.16), 0.);
  c *= mix(.84, 1., smoothstep(0., .36, lg));
  c = mix(c*12.92, 1.055*pow(max(c, 1e-5), vec3(1./2.4)) - .055, step(.0031308, c));
  // grain: silver clumps sized to the frame, new pattern every 1/24 s
  float f24 = floor(uTime*24.); vec2 gp = gl_FragCoord.xy*(1080./uRes.y)/1.35 + vec2(hash12(vec2(f24, 2.3)), hash12(vec2(f24, 7.9)))*977.;
  float g = (gn(gp) + gn(gp*1.93 + 17.)*.62 + gn(gp*3.71 + 51.)*.38 - 1.)*1.35, ll = clamp(dot(c, vec3(.3, .6, .1)), 0., 1.);
  c += g*uGrain*mix(.42, 1., 4.*ll*(1. - ll));
  c += (hash12(gl_FragCoord.xy + f24) - .5)/255.;
  o = vec4(clamp(c, 0., 1.), 1.);
}`;

export class Post {
  constructor(o) {
    this.o = o;
    const t = { value: null }, px = V2();
    this.pre = pass(PRE, { t: { value: null }, px: V2(), k: { value: 1 } });
    this.tile = pass(TILE, { t: { value: null }, px: V2() }); this.tile2 = pass(TILE2, { t: { value: null }, px: V2() });
    this.gather = pass(GATHER, { t: { value: null }, tTile: { value: null }, px: V2() }, { TAPS: o.dofTaps });
    this.fill = pass(FILL, { t: { value: null }, tC: { value: null }, px: V2() });
    this.dofc = pass(DOFC, { t: { value: null }, tB: { value: null }, k: { value: 1 } });
    this.mblur = pass(MBLUR, { t: { value: null }, tDepth: { value: null }, tVel: { value: null }, uReproj: { value: new THREE.Matrix4() }, uShutter: { value: 1 }, uNear: { value: 0.08 }, uFar: { value: 700 }, uRes: V2() }, { MTAPS: o.mbTaps });
    this.down = pass(DOWN, { t: { value: null }, px: V2(), karis: { value: 0 } });
    this.up = pass(UP, { t: { value: null }, tD: { value: null }, px: V2(), k: { value: 1 }, r: { value: 1 } });
    this.streak = pass(STREAK, { t: { value: null }, px: V2(), first: { value: 1 } });
    this.film = pass(FILM, { t: { value: null }, tB1: { value: null }, tB2: { value: null }, tS: { value: null }, uRes: V2(), uTime: { value: 0 }, uExp: { value: 1.6 }, uVig: { value: 0.34 }, uGrain: { value: 0.05 }, uBlack: { value: 0.002 }, uSharp: { value: 0 }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uCA: { value: new THREE.Vector2(0.0022, 0) } });
  }
  resize(w, h) {
    this.w = w; this.h = h;
    for (const k of Object.keys(this.r || {})) [].concat(this.r[k]).forEach((x) => x.dispose());
    const H = [Math.round(w / 2), Math.round(h / 2)], r = (this.r = {});
    r.hdr = target(w, h); r.hdr2 = target(w, h); r.hdr3 = target(w, h);
    r.ha = target(...H); r.hb = target(...H); r.hc = target(...H);
    r.vel = target(H[0], H[1], { min: THREE.NearestFilter, mag: THREE.NearestFilter });
    r.t1 = target(H[0] / 4, H[1] / 4, { min: THREE.NearestFilter, mag: THREE.NearestFilter }); r.t2 = target(H[0] / 8, H[1] / 8);
    r.d = []; r.u = [];
    let a = H[0], b = H[1];
    for (let i = 0; i < this.o.bloomLevels; i++) { r.d.push(target(a, b)); r.u.push(target(a, b)); a = Math.max(2, Math.round(a / 2)); b = Math.max(2, Math.round(b / 2)); }
    r.s1 = target(r.d[1].width, r.d[1].height); r.s2 = target(r.d[1].width, r.d[1].height);
  }
  // hdr (with CoC in alpha) -> hdr2
  dof(rn, max) {
    const r = this.r, k = this.h / 1080;
    if (max < 0.5) { this.dofc.u.t.value = r.hdr.texture; this.dofc.u.tB.value = r.hdr.texture; this.dofc.u.k.value = 0; draw(rn, this.dofc, r.hdr2); return; }
    const hp = [1 / r.ha.width, 1 / r.ha.height];
    this.pre.u.t.value = r.hdr.texture; this.pre.u.px.value.set(1 / this.w, 1 / this.h); this.pre.u.k.value = k * 0.5; draw(rn, this.pre, r.ha);
    this.tile.u.t.value = r.ha.texture; this.tile.u.px.value.set(...hp); draw(rn, this.tile, r.t1);
    this.tile2.u.t.value = r.t1.texture; this.tile2.u.px.value.set(1 / r.t1.width, 1 / r.t1.height); draw(rn, this.tile2, r.t2);
    this.gather.u.t.value = r.ha.texture; this.gather.u.tTile.value = r.t2.texture; this.gather.u.px.value.set(...hp); draw(rn, this.gather, r.hb);
    this.fill.u.t.value = r.hb.texture; this.fill.u.tC.value = r.ha.texture; this.fill.u.px.value.set(...hp); draw(rn, this.fill, r.hc);
    this.dofc.u.t.value = r.hdr.texture; this.dofc.u.tB.value = r.hc.texture; this.dofc.u.k.value = k; draw(rn, this.dofc, r.hdr2);
  }
  // hdr2 -> hdr3. Both poses come from film time, so there is no frame history to reset at a cut.
  motion(rn, cam, vp, vpPrev, depth, vel) {
    const r = this.r, u = this.mblur.u; u.t.value = r.hdr2.texture; u.tDepth.value = depth; u.tVel.value = vel; u.uNear.value = cam.near; u.uFar.value = cam.far; u.uRes.value.set(this.w, this.h);
    u.uReproj.value.copy(vp).invert().premultiply(vpPrev); draw(rn, this.mblur, r.hdr3); [r.hdr2, r.hdr3] = [r.hdr3, r.hdr2];
  }
  copy(rn, a, b) { this.cp ||= pass('uniform sampler2D t; void main(){ o = texture(t, vUv); }', { t: { value: null } }); this.cp.u.t.value = a.texture; draw(rn, this.cp, b); }
  finish(rn, src, screen = null) {
    const r = this.r, n = r.d.length, D = this.down.u, Up = this.up.u;
    let s = src;
    for (let i = 0; i < n; i++) { D.t.value = s.texture; D.px.value.set(1 / s.width, 1 / s.height); D.karis.value = i ? 0 : 0.5; draw(rn, this.down, r.d[i]); s = r.d[i]; }
    let u = r.d[n - 1];
    for (let i = n - 2; i >= 0; i--) { Up.t.value = u.texture; Up.tD.value = r.d[i].texture; Up.px.value.set(1 / u.width, 1 / u.height); Up.k.value = this.o.spread ?? 0.92; Up.r.value = 1; draw(rn, this.up, r.u[i]); u = r.u[i]; }
    const S = this.streak.u; S.t.value = r.d[1].texture; S.px.value.set(2.2 / r.s1.width, 0); S.first.value = 1; draw(rn, this.streak, r.s1); S.t.value = r.s1.texture; S.px.value.set(9 / r.s1.width, 0); S.first.value = 0; draw(rn, this.streak, r.s2);
    const f = this.film.u; f.t.value = src.texture; f.tB1.value = r.u[0].texture; f.tB2.value = r.d[Math.min(2, n - 1)].texture; f.tS.value = r.s2.texture;
    const c = rn.getDrawingBufferSize(new THREE.Vector2()); f.uRes.value.copy(screen ? new THREE.Vector2(screen.width, screen.height) : c);
    f.uSharp.value = Math.min(this.o.msaa ? 0.75 : 0.3, Math.max(0, f.uRes.value.x / src.width - 1) * 0.75);
    draw(rn, this.film, screen);
  }
}
