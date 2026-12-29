// From light to print: clouds over the scene, depth of field, light shafts, bloom, flare, film.
import * as THREE from 'three';
import { U, uni, pass, target, HASH, v2, v3, v4 } from './gl.js';
import { FILM_GLSL } from './film.js';

uni('uLens', v4(1, 0, 40, 0));          // focus distance m, blur radius of infinity (px at 1080p), largest radius (px), taps
uni('uSunS', v4());                     // sun on screen: uv, in front of the lens (0/1), angular size in uv.y
uni('uFx', v4());                       // light shafts, flare, bloom, vignette
uni('uFx2', v4(1, 0, 0, 0));            // exposure, grain, film clock, hold: blur (px) around the focus plane that still counts as sharp
uni('uRes', v2(1920, 1080));

const DEPTH = /* glsl */`uniform vec2 uNF, uRes; uniform vec4 uLens, uFx2; float linZ(float d){ return uNF.x*uNF.y/(uNF.y - d*(uNF.y - uNF.x)); }
float cocOf(float z){ float c = uLens.y*(z - uLens.x)/max(z, 0.05); c = sign(c)*max(abs(c) - uFx2.w, 0.0); return clamp(c, -uLens.z, uLens.z)*uRes.y/1080.0; }`;

// clouds are marched at half size: near an edge the sample that belongs to the same depth is used
const COMBINE = /* glsl */`out vec4 o; uniform sampler2D tScene, tDepth, tCloud, tCloudD; ${DEPTH}
void main(){
  ivec2 p = ivec2(gl_FragCoord.xy); vec4 s = texelFetch(tScene, p, 0); float d = texelFetch(tDepth, p, 0).r, z = d >= 0.9999999 ? 60000.0 : linZ(d);
  vec2 hs = vec2(textureSize(tCloud, 0)), q = vUv*hs - 0.5, f = fract(q); ivec2 b = ivec2(floor(q)), m = ivec2(hs) - 1; vec4 c = vec4(0.0); float cd = 0.0, ws = 0.0;
  for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++){ ivec2 t = clamp(b + ivec2(x, y), ivec2(0), m); vec2 g = texelFetch(tCloudD, t, 0).xy; float w = (x == 0 ? 1.0 - f.x : f.x)*(y == 0 ? 1.0 - f.y : f.y) + 1e-4; w *= 1.0/(1e-3 + min(abs(g.y - z)/z, 1.0)); c += texelFetch(tCloud, t, 0)*w; cd += g.x*w; ws += w; }
  if (ws < 3.0) for (int i = 0; i < 12; i++){ int k = i < 4 ? i : i < 8 ? i - 4 : i - 8; ivec2 e = i < 4 ? ivec2(k - 1, -1) : i < 8 ? ivec2(k - 1, 2) : ivec2((k & 1)*3 - 1, k >> 1), t = clamp(b + e, ivec2(0), m); vec2 g = texelFetch(tCloudD, t, 0).xy; float w = 0.06/(1e-3 + min(abs(g.y - z)/z, 1.0)); c += texelFetch(tCloud, t, 0)*w; cd += g.x*w; ws += w; }      // none of the four fits: look one ring further
  c /= ws; cd /= ws; vec3 col = s.rgb*(1.0 - c.a) + c.rgb; if (bad(col)) col = vec3(0.0); float ze = 1.0/mix(1.0/z, 1.0/max(min(cd, z*1.2), 0.1), c.a);
  o = vec4(col, cocOf(ze)); }`;
const HALF = /* glsl */`out vec4 o; uniform sampler2D tA; void main(){ ivec2 p = ivec2(gl_FragCoord.xy)*2, m = textureSize(tA, 0) - 1; vec4 s = vec4(0.0); float w = 0.0, n = 0.0, f = 0.0;
  for (int i = 0; i < 4; i++){ vec4 c = texelFetch(tA, min(p + ivec2(i & 1, i >> 1), m), 0); float k = 1.0/(1.0 + max(c.r, max(c.g, c.b))*0.25)*(0.25 + min(abs(c.a), 4.0)); s += vec4(c.rgb*k, 0.0); w += k; n = min(n, c.a); f = max(f, c.a); }
  o = vec4(s.rgb/w, (-n > f ? n : f)*0.5); }`;
const TILE = /* glsl */`out vec4 o; uniform sampler2D tA; uniform vec2 uStep; void main(){ float m = 0.0; for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) m = max(m, -textureLod(tA, vUv + (vec2(x, y) - 1.5)*uStep, 0.0).a); o = vec4(0.0, 0.0, 0.0, -m); }`;
const DILATE = /* glsl */`out vec4 o; uniform sampler2D tA; uniform vec2 uStep; void main(){ float m = 0.0; for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++){ float v = -textureLod(tA, vUv + vec2(x, y)*uStep, 0.0).a, r = length(vec2(x, y))*8.0 - 6.0; m = max(m, v > r ? v : 0.0); } o = vec4(0.0, 0.0, 0.0, -m); }`;
// one disc of samples, sorted into what lies behind the focus and what lies in front of it
const GATHER = /* glsl */`layout(location = 0) out vec4 oF; layout(location = 1) out vec4 oN; uniform sampler2D tH, tT; uniform vec2 uStep; uniform vec4 uLens; ${HASH}
void main(){ vec4 c = textureLod(tH, vUv, 0.0); float near = -textureLod(tT, vUv, 0.0).a, R = max(max(abs(c.a), near), 0.6); int n = R < 2.0 ? min(int(uLens.w), 14) : int(uLens.w); float N = float(n), a0 = ign(gl_FragCoord.xy)*6.2832;
  float fc = max(c.a, 0.0), hid = c.a < -0.35 ? max(-c.a, 1.5) : 0.0; vec4 F = vec4(c.rgb, 1.0)*(c.a >= 0.0 ? 1.0 : 0.004)/(0.3 + fc*fc), Q = vec4(0.0);      // hid: something in front of the focus hides the background here, borrow it from around
  for (int i = 0; i < n; i++){ float r = sqrt((float(i) + 0.5)/N), a = float(i)*2.39996 + a0; vec2 d = vec2(cos(a), sin(a))*r*R; vec4 s = textureLod(tH, vUv + d*uStep, 0.0); float l = r*R;
    float cf = hid > 0.0 ? hid : min(s.a, max(fc, 0.35)), wf = s.a > -0.15 ? clamp(cf - l + 1.0, 0.0, 1.0)/(0.3 + cf*cf) : 0.0; F += vec4(s.rgb, 1.0)*wf;
    float cn = -s.a, wn = cn > 0.0 ? clamp(cn - l + 1.0, 0.0, 1.0)/(0.6 + cn*cn) : 0.0; Q += vec4(s.rgb, 1.0)*wn; }
  oF = vec4(F.rgb/F.a, 1.0); float al = clamp(Q.a*(R*R + 0.6)/N*1.15, 0.0, 1.0); oN = vec4(Q.rgb/max(Q.a, 1e-4), smoothstep(0.02, 0.95, al)*step(0.35, near)); }`;
const FILL = /* glsl */`layout(location = 0) out vec4 oF; layout(location = 1) out vec4 oN; uniform sampler2D tF, tN, tH, tT; uniform vec2 uStep;       // closes the gaps between the samples
void main(){ float R = max(abs(textureLod(tH, vUv, 0.0).a), -textureLod(tT, vUv, 0.0).a), k = clamp(R*0.16, 0.0, 3.2); vec4 a = textureLod(tF, vUv, 0.0), b = textureLod(tN, vUv, 0.0); b.rgb *= b.a; if (k > 0.25){ vec3 s = a.rgb; vec4 t = b; for (int i = 0; i < 8; i++){ float g = float(i)*0.7854 + 0.4; vec2 d = vec2(cos(g), sin(g))*k*(i % 2 == 0 ? 1.0 : 0.55)*uStep; s += textureLod(tF, vUv + d, 0.0).rgb; vec4 v = textureLod(tN, vUv + d, 0.0); t += vec4(v.rgb*v.a, v.a); } a.rgb = s/9.0; b = t/9.0; } oF = a; oN = vec4(b.rgb/max(b.a, 1e-4), b.a); }`;
// light shafts: the open sky around the sun, smeared away from it; anything solid leaves a dark streak
const RAYMASK = /* glsl */`out vec4 o; uniform sampler2D tA, tDepth, tCloud; uniform vec4 uSunS; void main(){ vec2 d = vUv - uSunS.xy; d.x *= 1.7778; float open = 0.0; for (int i = 0; i < 4; i++) open += step(0.9999999, textureLod(tDepth, vUv + (vec2(i & 1, i >> 1) - 0.5)/vec2(480.0, 270.0)*0.9, 0.0).r); open *= 0.25*(1.0 - textureLod(tCloud, vUv, 0.0).a);
  vec3 c = textureLod(tA, vUv, 0.0).rgb; float l = max(c.r, max(c.g, c.b)); c *= min(l, 5.0)/max(l, 1e-4); o = vec4(c*open*(exp(-dot(d, d)*26.0) + 0.10*exp(-dot(d, d)*5.0))*uSunS.z, open); }`;
const RAYBLUR = /* glsl */`out vec4 o; uniform sampler2D tA; uniform vec4 uSunS, uFx2; uniform vec2 uStep; uniform float uFan; ${HASH}
float vn(float x){ float i = floor(x), f = x - i; f = f*f*(3.0 - 2.0*f); return mix(h11(i + 0.5), h11(i + 1.5), f); }
void main(){ vec2 d = (uSunS.xy - vUv)*uStep.x; float j = ign(gl_FragCoord.xy); vec4 s = vec4(0.0); float w = 0.0; for (int i = 0; i < 14; i++){ float t = (float(i) + j)/14.0, k = 1.0 - t*uStep.y; s += textureLod(tA, vUv + d*t, 0.0)*k; w += k; } o = s/w; if (uFan > 0.0){ vec2 q = (vUv - uSunS.xy)*vec2(1.7778, 1.0); float a = atan(q.y, q.x), t = uFx2.z, n = vn(a*5.0 + t*0.10 + 20.0)*0.55 + vn(a*12.0 - t*0.16 + 90.0)*0.30 + vn(a*27.0 + 200.0)*0.15; o.rgb *= mix(1.0, 0.12 + 2.1*n*n*1.55, uFan*smoothstep(0.02, 0.14, length(q))); } }`;
const DOWN = /* glsl */`out vec4 o; uniform sampler2D tA; uniform vec2 uStep; vec3 s(float x, float y){ vec3 c = textureLod(tA, vUv + vec2(x, y)*uStep, 0.0).rgb; return min(c, vec3(24.0)); }
void main(){ vec3 a = s(-1.0,-1.0), b = s(1.0,-1.0), c = s(-1.0,1.0), d = s(1.0,1.0), e = s(0.0,0.0); vec3 f = s(-2.0,0.0) + s(2.0,0.0) + s(0.0,-2.0) + s(0.0,2.0), g = s(-2.0,-2.0) + s(2.0,-2.0) + s(-2.0,2.0) + s(2.0,2.0); o = vec4((a + b + c + d)*0.125 + e*0.125 + f*0.0625 + g*0.03125, 1.0); }`;
const UP = /* glsl */`out vec4 o; uniform sampler2D tA, tB; uniform vec2 uStep; uniform float uMixA; void main(){ vec3 s = vec3(0.0); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) s += textureLod(tA, vUv + vec2(x, y)*uStep, 0.0).rgb*float((2 - abs(x))*(2 - abs(y))); o = vec4(textureLod(tB, vUv, 0.0).rgb + s/16.0*uMixA, 1.0); }`;

const FINAL_VS = /* glsl */`in vec3 position; out vec2 vUv; flat out float vSun; uniform sampler2D tDepth, tCloud; uniform vec4 uSunS;   // how much of the sun's disc is visible, once per frame
void main(){ vUv = position.xy*0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); float v = 0.0; if (uSunS.z > 0.5) for (int i = 0; i < 28; i++){ float a = float(i)*2.39996, r = sqrt((float(i) + 0.5)/28.0)*uSunS.w*1.5; vec2 p = uSunS.xy + vec2(cos(a)*0.5625, sin(a))*r; vec2 e = min(p, 1.0 - p); v += step(0.9999999, textureLod(tDepth, clamp(p, 0.001, 0.999), 0.0).r)*(1.0 - textureLod(tCloud, clamp(p, 0.001, 0.999), 0.0).a)*smoothstep(-0.06, 0.02, min(e.x, e.y)); } vSun = v/28.0; }`;
const FINAL = /* glsl */`flat in float vSun; out vec4 o; uniform sampler2D tA, tF, tN, tRay, tBloom, tDepth; uniform vec4 uSunS, uFx, uFx2, uLens; uniform vec2 uRes, uNF; uniform vec3 uGlowC, uSunCol; ${HASH}${FILM_GLSL}
float disc(vec2 p, vec2 c, float r, float s){ return smoothstep(r, r*(1.0 - s), length(p - c)); }
void main(){
  vec4 a = textureLod(tA, vUv, 0.0); vec3 c = a.rgb; if (uLens.y > 0.0){ c = mix(c, textureLod(tF, vUv, 0.0).rgb, smoothstep(0.55, 1.9, abs(a.a))); vec4 n = textureLod(tN, vUv, 0.0); c = mix(c, n.rgb, n.a*step(0.01, n.a)); }
  if (uFx.x > 0.0){ float z = uNF.x*uNF.y/(uNF.y - textureLod(tDepth, vUv, 0.0).r*(uNF.y - uNF.x)); c += textureLod(tRay, vUv, 0.0).rgb*uFx.x*mix(0.34, 1.0, smoothstep(24.0, 500.0, z)); }    // little air between the lens and a near silhouette
  c += textureLod(tBloom, vUv, 0.0).rgb*uFx.z;
  if (uFx.y > 0.0 && vSun > 0.0){                                          // weak flare: a short streak, a halo and a few ghosts on the axis
    vec2 asp = vec2(1.7778, 1.0), p = (vUv - 0.5)*asp, s = (uSunS.xy - 0.5)*asp, q = p - s; float r = length(q), an = atan(q.y, q.x); vec3 f = vec3(0.0), t = uGlowC*1.1;
    f += t*exp(-abs(q.y)*150.0)*exp(-abs(q.x)*3.4)*0.34; f += t*(0.5 + 0.5*pow(abs(cos(an*7.0 + 0.4)), 22.0))*exp(-r*15.0)*0.60; f += vec3(1.0, 0.72, 0.42)*t*smoothstep(0.030, 0.0, abs(r - 0.215))*0.035;
    f += vec3(1.0, 0.62, 0.35)*t*disc(p, -s*0.38, 0.045, 0.5)*0.050 + vec3(0.55, 0.75, 1.0)*t*disc(p, -s*0.72, 0.085, 0.25)*0.022 + vec3(1.0, 0.80, 0.50)*t*disc(p, s*0.36, 0.022, 0.6)*0.050 + vec3(0.75, 0.55, 1.0)*t*disc(p, -s*1.18, 0.030, 0.5)*0.035;
    c += f*uFx.y*vSun; }
  vec2 v = (vUv - 0.5)*vec2(1.12, 1.0); float vg = dot(v, v); c *= uFx2.x*mix(1.0, 1.0/(1.0 + vg*1.6)/(1.0 + vg*1.6), uFx.w);
  vec3 x = film(c);
  // fine grain, renewed 24 times a second, strongest in the mid shadows
  float g = 0.0; { vec2 gp = floor(vUv*vec2(1920.0, 1080.0)); float k = floor(uFx2.z*24.0); g = h21(gp + vec2(k*17.13, k*9.71)) + h21(gp*1.37 + vec2(k*5.3, k*29.1) + 40.0) - 1.0; } float lum = dot(x, vec3(0.299, 0.587, 0.114)); x += g*uFx2.y*(0.35 + 0.65*(1.0 - smoothstep(0.1, 0.9, lum)))*smoothstep(0.0, 0.08, lum + 0.02);
  o = vec4(x + (h21(gl_FragCoord.xy + 7.7) - 0.5)/255.0, 1.0); }`;

export class Post {
  constructor(renderer, quad) {
    const t = () => ({ value: null }), st = () => ({ value: v2() }); this.r = renderer; this.quad = quad;
    this.mCombine = pass(COMBINE, { tScene: t(), tDepth: t(), tCloud: t(), tCloudD: t() }); this.mHalf = pass(HALF, { tA: t() }); this.mTile = pass(TILE, { tA: t(), uStep: st() }); this.mDilate = pass(DILATE, { tA: t(), uStep: st() });
    this.mGather = pass(GATHER, { tH: t(), tT: t(), uStep: st() }); this.mFill = pass(FILL, { tF: t(), tN: t(), tH: t(), tT: t(), uStep: st() });
    this.mMask = pass(RAYMASK, { tA: t(), tDepth: t(), tCloud: t() }); this.mRay = pass(RAYBLUR, { tA: t(), uStep: st(), uFan: { value: 0 } }); this.mDown = pass(DOWN, { tA: t(), uStep: st() }); this.mUp = pass(UP, { tA: t(), tB: t(), uStep: st(), uMixA: { value: 1 } });
    const fin = pass(FINAL, {}); const src = fin.fragmentShader; const u = { tA: t(), tF: t(), tN: t(), tRay: t(), tBloom: t(), tDepth: t(), tCloud: t() }; for (const k of ['uSunS', 'uFx', 'uFx2', 'uLens', 'uRes', 'uNF', 'uGlowC', 'uSunCol']) u[k] = U[k];
    this.mFinal = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: 'precision highp float; precision highp int; precision highp sampler2D;\n' + FINAL_VS, fragmentShader: src, uniforms: u, depthTest: false, depthWrite: false });
  }
  setSize(w, h) {
    for (const k of ['rtA', 'rtH', 'rtT', 'rtT2', 'rtG', 'rtG2', 'rtR', 'rtR2']) this[k]?.dispose(); for (const x of [...(this.dn || []), ...(this.up || [])]) x.dispose();
    const w2 = Math.ceil(w / 2), h2 = Math.ceil(h / 2), two = { count: 2 }; U.uRes.value.set(w, h);
    this.rtA = target(w, h); this.rtH = target(w2, h2); this.rtT = target(w2 / 8, h2 / 8); this.rtT2 = target(w2 / 8, h2 / 8); this.rtG = target(w2, h2, two); this.rtG2 = target(w2, h2, two); this.rtR = target(w / 4, h / 4); this.rtR2 = target(w / 4, h / 4);
    this.dn = []; this.up = []; let a = w2, b = h2; for (let i = 0; i < 6; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.dn.push(target(a, b, { type: THREE.HalfFloatType })); if (i < 5) this.up.push(target(a, b)); }
  }
  render(scene, depth, clouds, out = null) {
    const q = this.quad, S = (m, o) => { for (const k in o) { const v = m.uniforms[k]; if (o[k]?.isVector2 || Array.isArray(o[k])) v.value.set(...(Array.isArray(o[k]) ? o[k] : [o[k].x, o[k].y])); else v.value = o[k]; } return m; }, inv = (t) => [1 / t.width, 1 / t.height], L = U.uLens.value, fx = U.uFx.value;
    q.draw(S(this.mCombine, { tScene: scene, tDepth: depth, tCloud: clouds.color, tCloudD: clouds.dist }), this.rtA); q.draw(S(this.mHalf, { tA: this.rtA.texture }), this.rtH);
    if (L.y > 0) {
      q.draw(S(this.mTile, { tA: this.rtH.texture, uStep: [2 / this.rtH.width, 2 / this.rtH.height] }), this.rtT); q.draw(S(this.mDilate, { tA: this.rtT.texture, uStep: inv(this.rtT) }), this.rtT2);
      q.draw(S(this.mGather, { tH: this.rtH.texture, tT: this.rtT2.texture, uStep: inv(this.rtH) }), this.rtG); q.draw(S(this.mFill, { tF: this.rtG.textures[0], tN: this.rtG.textures[1], tH: this.rtH.texture, tT: this.rtT2.texture, uStep: inv(this.rtH) }), this.rtG2);
    }
    if (fx.x > 0) { q.draw(S(this.mMask, { tA: this.rtH.texture, tDepth: depth, tCloud: clouds.color }), this.rtR); q.draw(S(this.mRay, { tA: this.rtR.texture, uStep: [.22, .35], uFan: 0 }), this.rtR2); q.draw(S(this.mRay, { tA: this.rtR2.texture, uStep: [.92, .62], uFan: .62 }), this.rtR); }
    let src = this.rtH; for (const t of this.dn) { q.draw(S(this.mDown, { tA: src.texture, uStep: inv(src) }), t); src = t; }
    for (let i = 4; i >= 0; i--) { q.draw(S(this.mUp, { tA: src.texture, tB: this.dn[i].texture, uStep: inv(src), uMixA: .82 }), this.up[i]); src = this.up[i]; }
    q.draw(S(this.mFinal, { tA: this.rtA.texture, tF: this.rtG2.textures[0], tN: this.rtG2.textures[1], tRay: this.rtR.texture, tBloom: this.up[0].texture, tDepth: depth, tCloud: clouds.color }), out);
  }
}
