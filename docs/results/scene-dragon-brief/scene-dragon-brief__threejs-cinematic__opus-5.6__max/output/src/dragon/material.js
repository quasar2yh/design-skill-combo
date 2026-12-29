// Dragon skin, horn and mouth shading. Skinning reads bone rows from a texture (current and previous pose).
import * as THREE from 'three';
import { U } from '../core.js';
import { COMMON, SKYLOOK, HAZE, SHADOW, BRDF } from '../glsl/common.js';
import { profile } from './rig.js';

export const D = {
  tBones: { value: null }, tBonesPrev: { value: null }, tProf: { value: null }, tScales: { value: null }, tPebble: { value: null }, tVeins: { value: null },
  uCrust: { value: 0 },     // 1 = turned to stone, 0 = awake
  uSnow: { value: 0 },      // settled snow
  uEmber: { value: 0 },     // warmth waking inside the chest
  uWet: { value: 0 },
  uWake: { value: 0 },      // radius round the eyes where the stone has already cracked away
};

export const SKIN_VS = /* glsl */`
in vec3 position; in vec2 aOct; in vec4 aData, aSI, aSW;
uniform highp sampler2D tBones;
vec3 octN(vec2 e){ vec3 n = vec3(e, 1.0 - abs(e.x) - abs(e.y)); if (n.z < 0.0) n.xy = (1.0 - abs(n.yx))*vec2(n.x >= 0.0 ? 1.0 : -1.0, n.y >= 0.0 ? 1.0 : -1.0); return normalize(n); }
void rows(highp sampler2D t, out vec4 a, out vec4 b, out vec4 c){
  a = b = c = vec4(0.0);
  for (int i = 0; i < 4; i++){ float w = aSW[i]; if (w <= 0.0) continue; int k = int(aSI[i] + 0.5); a += w*texelFetch(t, ivec2(0, k), 0); b += w*texelFetch(t, ivec2(1, k), 0); c += w*texelFetch(t, ivec2(2, k), 0); }
}
`;

// profile table: row 0 = yc, w, hu, hd; row 1 = U (running scale count), girth
const N_AROUND = 28;
export function makeProfile() {
  const n = 512, d = new Float32Array(n * 2 * 4), z0 = -16, z1 = 16; let u = 0;
  for (let i = 0; i < n; i++) {
    const z = z0 + ((i + 0.5) / n) * (z1 - z0), p = profile(z, []), g = Math.PI * (p[1] + (p[2] + p[3]) / 2) + 0.02;
    // conformal: scales keep their proportions, so they shrink with the girth
    u += ((z1 - z0) / n) * (N_AROUND / Math.max(g, 0.35));
    d.set(p, i * 4); d.set([u, g, 0, 0], (n + i) * 4);
  }
  const t = new THREE.DataTexture(d, n, 2, THREE.RGBAFormat, THREE.FloatType); t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true; // interpolated by hand: float filtering is optional in WebGL 2
  return t;
}

export const FRAG = /* glsl */`
precision highp float; precision highp int; precision highp sampler3D; precision highp sampler2DShadow;
layout(location=0) out vec4 o;
in vec3 vP, vN, vR, vRN; in vec4 vD;
uniform highp sampler2D tProf; uniform sampler2D tScales, tPebble, tNoise2; uniform highp sampler3D tNoise3; uniform float uCrust, uSnow, uEmber, uTime, uWet, uWake;
${COMMON}${SKYLOOK}${HAZE}${SHADOW}${BRDF}
vec4 prof(float x, int row){ float p = clamp(x*512.0 - 0.5, 0.0, 510.999), i = floor(p); return mix(texelFetch(tProf, ivec2(int(i), row), 0), texelFetch(tProf, ivec2(int(i) + 1, row), 0), p - i); }
// tangent-space bump from a screen-space frame of any uv set
vec3 bump(vec3 N, vec3 P, vec2 uv, vec2 n){
  vec3 dp1 = dFdx(P), dp2 = dFdy(P); vec2 d1 = dFdx(uv), d2 = dFdy(uv);
  vec3 a = cross(dp2, N), b = cross(N, dp1); vec3 T = a*d1.x + b*d2.x, B = a*d1.y + b*d2.y; float m = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-12));
  return normalize(N + (T*n.x + B*n.y)*m);
}
// rest-space triplanar normal, returned as an offset in rest space
vec4 tri(sampler2D t, vec3 p, vec3 n, float s, out vec3 off){
  vec3 w = pow(abs(n), vec3(5.0)); w /= w.x + w.y + w.z; vec4 a = texture(t, p.zy*s), b = texture(t, p.xz*s), c = texture(t, p.xy*s);
  off = vec3(0.0, a.y*2.0 - 1.0, a.x*2.0 - 1.0)*w.x + vec3(b.x*2.0 - 1.0, 0.0, b.y*2.0 - 1.0)*w.y + vec3(c.x*2.0 - 1.0, c.y*2.0 - 1.0, 0.0)*w.z;
  return a*w.x + b*w.y + c*w.z;
}
// moves a rest-space offset onto the posed surface
vec3 poseOff(vec3 N, vec3 RN, vec3 off){
  vec3 a = dFdx(vR), b = dFdy(vR), A = dFdx(vP), B = dFdy(vP); vec3 t = off - RN*dot(off, RN);
  float aa = dot(a, a), bb = dot(b, b), ab = dot(a, b), det = max(aa*bb - ab*ab, 1e-14); float x = dot(t, a), y = dot(t, b);
  return A*((x*bb - y*ab)/det) + B*((y*aa - x*ab)/det);
}
`;

export const COLOUR = /* glsl */`
const vec3 C_DARK = vec3(0.012, 0.015, 0.018), C_MID = vec3(0.040, 0.037, 0.032), C_BRONZE = vec3(0.150, 0.080, 0.032), C_BELLY = vec3(0.150, 0.100, 0.060), C_BLOOD = vec3(0.080, 0.013, 0.009);
// centuries of stone, lichen and snow over the hide
void crust(inout Surf s, vec3 gN, vec3 R, vec3 RN, float cav, float ao){
  if (uCrust + uSnow <= 0.0) return;
  float n = texture(tNoise2, R.zy*0.21 + R.x*0.13).r*0.6 + texture(tNoise2, R.xz*0.55 + 0.3).r*0.4, f = texture(tNoise2, (R.zy + R.xx)*1.9).a;
  float up = sat(gN.y*0.6 + 0.4);
  float ed = length(vec3(abs(R.x), R.yz) - vec3(0.45, 0.20, 13.12)), wk = uWake > 0.0 ? smoothstep(-0.25, 0.35, uWake - ed + (n - 0.5)*0.9 + (f - 0.5)*0.35)*0.85 : 0.0;
  float m = smoothstep(0.0, 0.05, uCrust*1.18 - wk - (n*0.75 + f*0.22 + (1.0 - up)*0.10) - 0.02);
  float f2 = texture(tNoise2, (R.zy - R.xx)*5.3).a, f3 = texture(tNoise2, (R.xz + R.yy)*0.75 + 0.11).g;
  vec3 st = mix(vec3(0.070, 0.066, 0.063), vec3(0.190, 0.176, 0.160), sat(f*0.55 + n*0.45 + (f2 - 0.5)*0.5)); st = mix(st, vec3(0.030, 0.028, 0.027), smoothstep(0.60, 0.25, cav)*0.80);
  // crusts of lichen: hard-edged, speckled, never airbrushed
  float l = smoothstep(0.03, 0.06, texture(tNoise2, R.zy*0.62 + R.xx*0.5 + 0.61).r*0.62 + f*0.38 - 0.575)*smoothstep(0.35, 0.55, f2 + 0.12)*up; st = mix(st, vec3(0.150, 0.155, 0.095), l*0.62);
  float l2 = smoothstep(0.02, 0.05, f3*0.60 + f2*0.40 - 0.655)*up; st = mix(st, vec3(0.210, 0.100, 0.028), l2*0.70);
  s.alb = mix(s.alb, st, m); s.rough = mix(s.rough, 0.94, m); s.metal *= 1.0 - m; s.spec = mix(s.spec, 0.6, m); s.n = normalize(mix(s.n, normalize(s.n + (vec3(f, n, l) - 0.5)*0.5), m));
  float sn = smoothstep(0.42, 0.62, s.n.y*0.55 + gN.y*0.35 + (n - 0.5)*0.55 + (1.0 - cav)*0.22 - (1.0 - uSnow)*1.15 - wk*0.9);
  s.alb = mix(s.alb, vec3(0.80, 0.84, 0.90), sn); s.rough = mix(s.rough, 0.88, sn); s.metal *= 1.0 - sn; s.spec = mix(s.spec, 0.7, sn); s.n = normalize(mix(s.n, gN, sn*0.75)); s.emis *= 1.0 - max(m, sn);
}
`;

const BODY = /* glsl */`
void main(){
  vec3 gN = normalize(vN), V = normalize(uCam - vP), RN = normalize(vRN); float limb = vD.y, wing = vD.z, ao = vD.x;
  float fz = (vR.z + 16.0)/32.0; vec4 pr = prof(fz, 0), pu = prof(fz, 1);
  float yy = vR.y - pr.x, h = yy > 0.0 ? pr.z : pr.w, ang = atan(vR.x/pr.y, yy/h);
  vec2 suv = vec2(ang/(2.0*PI)*${N_AROUND}.0, -pu.x)/8.0;
  // analytic-ish derivatives: hide the wrap at the belly
  vec2 dx = dFdx(suv), dy = dFdy(suv); if (abs(dx.x) > 0.5) dx.x = 0.0; if (abs(dy.x) > 0.5) dy.x = 0.0;
  vec4 sc = textureGrad(tScales, suv, dx, dy);
  float bel = smoothstep(2.05, 2.30, abs(ang) + (texture(tNoise2, vR.xz*0.7).r - 0.5)*0.12)*(1.0 - smoothstep(0.25, 0.6, limb));
  // belly: broad plates, each lapping over the next one towards the tail
  float bu = -pu.x*0.30, bf = fract(bu), bw = fwidth(bu); float step1 = smoothstep(0.0, 0.10 + bw, bf)*(1.0 - smoothstep(0.90 - bw, 1.0, bf));
  vec3 pOff; vec4 pb = tri(tPebble, vR, RN, mix(1.05, 1.55, smoothstep(0.3, 0.9, wing)), pOff); vec3 mOff; vec4 mb = tri(tPebble, vR + 3.7, RN, 3.3, mOff);
  float w = smoothstep(0.30, 0.62, limb);
  // relief finer than a pixel turns into glitter, so it fades with the footprint on the hide
  float fp = max(length(dFdx(vR)), length(dFdy(vR))), rl = smoothstep(0.085, 0.022, fp);
  vec3 N = gN;
  vec2 sn = sc.xy*2.0 - 1.0; 
  vec3 Na = bump(gN, vP, suv, sn*1.15);
  vec3 Nb = normalize(gN + poseOff(gN, RN, pOff)*1.05*rl);
  vec3 dz = poseOff(gN, RN, vec3(0.0, 0.0, 1.0));
  vec3 Nc = normalize(gN + dz*(mix(-0.55, 0.42, bf)*step1)*mix(0.35, 1.0, rl) + poseOff(gN, RN, mOff)*0.28*rl);
  N = normalize(mix(mix(Na, Nc, bel), Nb, w)); N = normalize(N + poseOff(gN, RN, mOff)*0.16*rl);
  float cav = mix(mix(sc.z, mix(0.25, 1.0, step1), bel), pb.z, w), id = mix(sc.w, pb.w, w);
  // colour: near-black back, bronze flanks, pale belly, blood-red towards the wings
  float nz = texture(tNoise2, vR.zy*0.17 + vR.x*0.09).r, up = sat(cos(ang)*0.5 + 0.5);
  vec3 c = mix(C_MID, C_DARK, smoothstep(0.35, 0.95, up + (nz - 0.5)*0.5)); c = mix(c, C_BRONZE, smoothstep(0.62, 0.20, up)*0.55*(0.6 + nz*0.7));
  c = mix(c, C_BLOOD*0.9 + C_DARK*0.5, smoothstep(0.35, 0.9, wing)*0.50 + smoothstep(0.55, 0.75, nz)*0.18*(1.0 - bel));
  c *= 0.62 + 0.80*id; c = mix(c, c*vec3(0.75, 1.12, 1.10), smoothstep(0.6, 1.0, fract(id*7.31))*0.5);
  c = mix(c, C_BELLY*(0.75 + 0.5*mb.w)*mix(0.45, 1.0, step1), bel);
  c = mix(c, c*2.4 + vec3(0.020, 0.015, 0.010), smoothstep(0.62, 0.92, cav)*0.33);       // worn edges
  c *= mix(0.30, 1.0, smoothstep(0.15, 0.60, cav));
  Surf s; s.alb = c; s.n = N; s.rough = mix(0.36, 0.54, id) + 0.16*(1.0 - cav) + bel*0.08 + 0.26*(1.0 - rl)*w; s.metal = 0.22*(1.0 - bel); s.ao = ao*mix(0.45, 1.0, smoothstep(0.1, 0.6, cav)); s.spec = 1.7; s.emis = vec3(0.0); s.sss = 0.0; s.sssCol = vec3(0.0);
  // heat between the chest plates
  float em = uEmber*(smoothstep(8.8, 4.8, vR.z)*smoothstep(1.6, 3.6, vR.z))*smoothstep(1.2, 2.5, abs(ang))*(1.0 - w); s.emis = vec3(3.0, 0.50, 0.05)*em*pow(1.0 - cav, 6.0)*smoothstep(0.50, 0.80, nz + (id - 0.5)*0.3)*0.20;
  crust(s, gN, vR, RN, cav, ao);
  // a finger bone is embedded in the membrane: biased along its normal, the lookup would slip through to the sunny side
  float sh = sunShadow(vP, normalize(gN + V*4.0*smoothstep(0.35, 0.8, wing)), gl_FragCoord.xy);
  o = vec4(haze(shadeSurf(s, V, gN, sh), vP), 1.0);
}`;

const HEAD = /* glsl */`
void main(){
  vec3 gN = normalize(vN), V = normalize(uCam - vP), RN = normalize(vRN); float ao = vD.x, cavG = vD.y, id = vD.z, mouth = vD.w; vec3 q = vR - vec3(0.0, 0.0, 12.0);
  vec3 a, b = vec3(0.0); vec4 t1 = tri(tPebble, vR, RN, 5.2, a), t2 = vec4(0.5);
#ifndef LEAN
  t2 = tri(tPebble, vR.zxy + 1.3, RN.zxy, 17.0, b); b = b.yzx;
#endif
  float dist = length(uCam - vP), near = smoothstep(9.0, 2.0, dist);
  vec3 N = normalize(gN + poseOff(gN, RN, a)*0.20 + poseOff(gN, RN, b)*0.20*near);
  { float fz = (vR.z + 16.0)/32.0, k = smoothstep(0.02, -0.30, q.z); if (k > 0.0){ vec4 pr = prof(fz, 0), pu = prof(fz, 1); float yy = vR.y - pr.x, ang = atan(vR.x/pr.y, yy/(yy > 0.0 ? pr.z : pr.w)); vec2 suv = vec2(ang/(2.0*PI)*${N_AROUND}.0, -pu.x)/8.0, dx = dFdx(suv), dy = dFdy(suv); if (abs(dx.x) > 0.5) dx.x = 0.0; if (abs(dy.x) > 0.5) dy.x = 0.0; vec4 sc = textureGrad(tScales, suv, dx, dy); N = normalize(mix(N, bump(gN, vP, suv, (sc.xy*2.0 - 1.0)*1.15), k)); cavG = mix(cavG, 1.0 - sc.z, k); id = mix(id, sc.w, k); } }
  float nz = texture(tNoise2, vR.zy*0.33 + 0.2).r, nf = texture(tNoise2, vR.zy*2.1 + vR.x).r, up = smoothstep(-0.25, 0.45, q.y);
  vec3 c = mix(C_MID*1.15, C_DARK, smoothstep(0.30, 0.95, up + (nz - 0.5)*0.55));
  c = mix(c, C_BRONZE, smoothstep(0.30, -0.15, q.y)*0.42); c = mix(c, C_BELLY, smoothstep(-0.22, -0.40, q.y)*0.55);
  // bronze mask sweeping back from the eye
  vec3 e = vec3(abs(q.x), q.y, q.z) - vec3(0.45, 0.20, 1.10); float ey = exp(-dot(e*vec3(1.0, 2.2, e.z < 0.0 ? 0.75 : 1.5), e*vec3(1.0, 2.2, e.z < 0.0 ? 0.75 : 1.5))*13.0);
  c = mix(c, C_BRONZE*1.15, ey*0.50); c = mix(c, C_BLOOD, smoothstep(0.55, 0.72, nz)*0.25);
  c *= 0.60 + 0.78*id; c *= 0.78 + 0.44*nf; c = mix(c, c*vec3(0.75, 1.12, 1.10), smoothstep(0.6, 1.0, fract(id*7.31))*0.5);
  float cav = sat(1.0 - cavG); c = mix(c, c*2.0 + vec3(0.018, 0.013, 0.009), smoothstep(0.70, 1.0, cav)*t1.z*0.34);
  c *= mix(0.20, 1.0, smoothstep(0.10, 0.75, cav)); c *= mix(0.72, 1.0, t1.z);
  Surf s; s.alb = c; s.n = N; s.rough = mix(0.34, 0.52, id) + 0.18*(1.0 - cav) + 0.10*(1.0 - t2.z); s.metal = 0.20; s.ao = ao*mix(0.40, 1.0, smoothstep(0.0, 0.7, cav)); s.spec = 1.7; s.emis = vec3(0.0); s.sss = 0.0; s.sssCol = vec3(0.0);
  vec3 mc = mix(vec3(0.110, 0.018, 0.016), vec3(0.030, 0.008, 0.009), smoothstep(1.9, 0.6, q.z));
  s.alb = mix(s.alb, mc*(0.7 + 0.6*t1.w), mouth); s.rough = mix(s.rough, 0.30, mouth); s.metal *= 1.0 - mouth; s.sss = mouth*0.35; s.sssCol = vec3(0.5, 0.06, 0.03);
  s.emis = vec3(3.4, 0.62, 0.06)*uEmber*mouth*pow(smoothstep(1.35, 0.55, q.z), 2.0)*smoothstep(0.42, 0.62, q.z)*smoothstep(0.26, 0.14, abs(q.x))*1.1;
  if (mouth < 0.5) crust(s, gN, vR, RN, cav, ao);
  float sh = sunShadow(vP, gN, gl_FragCoord.xy);
  o = vec4(haze(shadeSurf(s, V, gN, sh), vP), 1.0);
}`;

const HORN = /* glsl */`
void main(){
  vec3 gN = normalize(vN), V = normalize(uCam - vP), RN = normalize(vRN); float ao = vD.x, t = vD.y, id = vD.z, k = vD.w*5.0;
  vec3 a; vec4 m = tri(tPebble, vR*vec3(1.0, 1.0, 0.35), RN, 3.1, a); float f = texture(tNoise2, vR.zy*vec2(0.9, 3.1) + vR.x*2.0).r, g = texture(tNoise2, vR.zy*vec2(2.0, 7.0) + vR.x*5.0 + id).a;
  float tooth = step(1.5, k)*step(k, 2.5), claw = step(0.5, k)*step(k, 1.5), plate = step(2.5, k);
  vec3 bone = vec3(0.330, 0.255, 0.165), dark = vec3(0.030, 0.026, 0.024);
  vec3 c = mix(dark, bone, smoothstep(0.02, 0.85, t + (f - 0.5)*0.5)); c = mix(c, mix(vec3(0.020), vec3(0.090, 0.070, 0.050), smoothstep(0.2, 1.0, t)), claw);
  c = mix(c, mix(vec3(0.30, 0.16, 0.08), vec3(0.56, 0.47, 0.32), smoothstep(0.12, 0.45, t)), tooth); c = mix(c, mix(vec3(0.022, 0.023, 0.025), vec3(0.210, 0.150, 0.092), smoothstep(0.35, 1.0, t + (f - 0.5)*0.4)), plate);
  c *= 0.62 + 0.75*g; c *= 0.8 + 0.4*id; ao = mix(ao, ao*smoothstep(-0.10, 0.25, t), 0.8);
  Surf s; s.alb = c; s.n = normalize(gN + poseOff(gN, RN, a)*0.10*(1.0 - tooth) + (vec3(f, g, f*g) - 0.4)*0.10); s.rough = mix(0.52, 0.30, claw) - tooth*0.22 + (g - 0.5)*0.22; s.metal = 0.0; s.ao = ao; s.spec = 1.3; s.emis = vec3(0.0); s.sss = 0.25*smoothstep(0.4, 1.0, t); s.sssCol = c*vec3(1.3, 0.9, 0.6);
  if (tooth < 0.5) crust(s, gN, vR, RN, 0.7, ao);
  float sh = sunShadow(vP, gN, gl_FragCoord.xy);
  o = vec4(haze(shadeSurf(s, V, gN, sh), vP), 1.0);
}`;

export function dragonMaterials(q) {
  const mk = (main, name) => new THREE.RawShaderMaterial({
    name, glslVersion: THREE.GLSL3, uniforms: { ...U, ...D }, defines: { SHADOW_TAPS: q.shadowTaps, ...(q.lod ? { LEAN: 1 } : {}) },
    vertexShader: `precision highp float; precision highp int; uniform mat4 uView, uProj; out vec3 vP, vN, vR, vRN; out vec4 vD;\n${SKIN_VS}
      void main(){ vec4 a, b, c; rows(tBones, a, b, c); vec3 n = octN(aOct); vec4 p = vec4(position, 1.0); vP = vec3(dot(a, p), dot(b, p), dot(c, p)); vN = vec3(dot(a.xyz, n), dot(b.xyz, n), dot(c.xyz, n)); vR = position; vRN = n; vD = aData; gl_Position = uProj*uView*vec4(vP, 1.0); }`,
    fragmentShader: FRAG + COLOUR + main,
  });
  return [mk(HEAD, 'head'), mk(BODY, 'body'), mk(HORN, 'horn')];
}
export function dragonDepthMaterial() {
  return new THREE.RawShaderMaterial({ name: 'dragonDepth', glslVersion: THREE.GLSL3, uniforms: { ...U, ...D }, side: THREE.DoubleSide,
    vertexShader: `precision highp float; precision highp int; uniform mat4 uShadowM;\n${SKIN_VS} void main(){ vec4 a, b, c; rows(tBones, a, b, c); vec4 p = vec4(position, 1.0); gl_Position = uShadowM*vec4(dot(a, p), dot(b, p), dot(c, p), 1.0); }`,
    fragmentShader: `precision highp float; layout(location=0) out vec4 o; void main(){ o = vec4(1.0); }` });
}

// screen motion of the skin, for the shutter
export const VEL_FS = `precision highp float; in vec4 vA, vB; layout(location=0) out vec4 o; void main(){ o = vec4(vA.xy/vA.w*0.5 - vB.xy/vB.w*0.5, vA.w, 1.0); }`;
export function dragonVelocityMaterial() {
  return new THREE.RawShaderMaterial({ name: 'dragonVelocity', glslVersion: THREE.GLSL3, uniforms: { ...U, ...D }, side: THREE.DoubleSide, vertexShader: `precision highp float; precision highp int; uniform mat4 uView, uProj, uPrevVP; uniform highp sampler2D tBonesPrev; out vec4 vA, vB;\n${SKIN_VS} void main(){ vec4 a, b, c, p = vec4(position, 1.0); rows(tBones, a, b, c); vA = gl_Position = uProj*uView*vec4(dot(a, p), dot(b, p), dot(c, p), 1.0); rows(tBonesPrev, a, b, c); vB = uPrevVP*vec4(dot(a, p), dot(b, p), dot(c, p), 1.0); }`, fragmentShader: VEL_FS });
}
