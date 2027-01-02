// Shared GLSL. Lighting model of the whole film:
//   diffuse   baked light volume (path traced offline): fluence A and net flux B per colour channel
//   specular  box-projected cube map of the alley, scaled by the local fluence, plus one lobe
//             along the dominant direction of the volume
//   dynamic   taxi headlight (shadow mapped) and three small point lights (taxi belly, flickering signs)

export const NOISE = /* glsl */ `
float hash11(float p){ p = fract(p*.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y)*p3.z); }
vec2  hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz)*p3.zy); }
vec3  hash31(float p){ vec3 p3 = fract(vec3(p)*vec3(.1031,.1030,.0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xxy + p3.yzz)*p3.zyx); }
float hash13(vec3 p3){ p3 = fract(p3*.1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y)*p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f);
  return mix(mix(hash12(i), hash12(i + vec2(1,0)), f.x), mix(hash12(i + vec2(0,1)), hash12(i + vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a*vnoise(p); p = p*2.03 + 17.1; a *= .5; } return s; }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(.06711056, .00583715)))); }
`;

// Opaque passes write c/(1+max(c)) so the MSAA resolve happens in display-like space:
// a neon tube at radiance 12 against a black wall resolves to a clean edge instead of stair steps.
export const CODEC = /* glsl */ `
vec3 enc(vec3 c){ c = max(c, 0.); return c/(1. + max(c.r, max(c.g, c.b))); }
vec3 dec(vec3 c){ return c/max(1. - max(c.r, max(c.g, c.b)), 1e-3); }
`;
// uLin = 1 for the cube capture and the planar reflection: linear HDR, distance in alpha.
export const OUT = /* glsl */ `
uniform float uLin;
vec4 fin(vec3 c, vec3 p){ return uLin > .5 ? vec4(min(max(c, 0.), vec3(28.)), distance(p, cameraPosition)) : vec4(enc(c), 1.); }
// a mirror is focused at the distance of what it shows, not at its surface: alpha < 1 carries that distance
vec4 finMirror(vec3 c, vec3 p, float optical){ return uLin > .5 ? fin(c, p) : vec4(enc(c), .97*12./(12. + optical)); }
`;

export const VOLUME = /* glsl */ `
uniform highp sampler3D uV0, uV1, uV2, uV3, uVF;
uniform vec3 uVMin, uVInv;
uniform vec2 uVLog;      // log2 range of the fluence encoding
uniform vec3 uAmb;       // unbaked sky / city floor
vec3 volUvw(vec3 p){ return clamp((p - uVMin)*uVInv, vec3(.004), vec3(.996)); }
vec3 volFluence(vec3 uvw){ return exp2(textureLod(uV0, uvw, 0.).rgb*uVLog.y + uVLog.x); }
vec3 volFlux(vec3 uvw){ return textureLod(uVF, uvw, 0.).rgb*2. - 1.; } // mean light direction, length = directionality
struct Vol { vec3 A, bx, by, bz; };
Vol volFetch(vec3 p){
  vec3 q = volUvw(p); Vol v;
  v.A = volFluence(q) + uAmb*4.;
  v.bx = textureLod(uV1, q, 0.).rgb*2. - 1.; v.by = textureLod(uV2, q, 0.).rgb*2. - 1.; v.bz = textureLod(uV3, q, 0.).rgb*2. - 1.;
  return v;
}
// Irradiance from fluence + flux, non-linear L1 reconstruction (Geomerics), per channel.
vec3 volIrradiance(Vol v, vec3 n){
  vec3 r = clamp(sqrt(v.bx*v.bx + v.by*v.by + v.bz*v.bz), 1e-4, .97);
  vec3 q = clamp(.5 + .5*(v.bx*n.x + v.by*n.y + v.bz*n.z)/r, 0., 1.);
  vec3 p = 1. + 2.*r, a = (1. - r)/(1. + r);
  return v.A*.25*(a + (1. - a)*(p + 1.)*pow(q, p));
}
`;

export const DYNAMIC = /* glsl */ `
#define NPL 4
uniform vec4 uPLp[NPL];  // xyz, source radius
uniform vec3 uPLc[NPL];
uniform vec3 uSpotP, uSpotD, uSpotC;
uniform vec2 uSpotA;     // cos outer, cos inner
uniform mat4 uSpotM;
uniform highp sampler2DShadow uSpotS;
float spotCone(vec3 p){ vec3 d = normalize(p - uSpotP); float c = dot(d, uSpotD); float k = smoothstep(uSpotA.x, uSpotA.y, c); return k*k; }
float spotVis(vec3 p){
  vec4 h = uSpotM*vec4(p, 1.); if (h.w <= 0.) return 0.;
  vec3 s = h.xyz/h.w*.5 + .5; if (s.x < 0. || s.y < 0. || s.x > 1. || s.y > 1.) return 0.;
  return texture(uSpotS, vec3(s.xy, s.z - .0006));
}
vec3 pointDiffuse(vec3 p, vec3 n){
  vec3 e = vec3(0.);
  for (int i = 0; i < NPL; i++) { vec3 d = uPLp[i].xyz - p; float r2 = dot(d, d) + uPLp[i].w; float l = sqrt(r2); e += uPLc[i]*(max(dot(n, d)/l, 0.)*.85 + .15)/r2; }
  return e;
}
vec3 pointFluence(vec3 p){
  vec3 e = vec3(0.);
  for (int i = 0; i < NPL; i++) { vec3 d = uPLp[i].xyz - p; e += uPLc[i]/(dot(d, d) + uPLp[i].w); }
  return e;
}
`;

export const SPEC = /* glsl */ `
uniform samplerCube uEnv;
uniform vec3 uEnvPos;
uniform float uEnvLod, uEnvA; // mip count, luminance of the fluence at the capture point
const vec3 BMIN = vec3(-3., 0., -46.), BMAX = vec3(3., 15., 18.);
float lum(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }
vec3 envBox(vec3 p, vec3 r, float rough){
  vec3 inv = 1./(r + vec3(1e-5));
  vec3 t = max((BMAX - p)*inv, (BMIN - p)*inv);
  float d = clamp(min(t.x, min(t.y, t.z)), 0., 60.);
  return textureLod(uEnv, p + r*d - uEnvPos, sqrt(rough)*uEnvLod*.86).rgb;
}
vec2 envBRDF(float nv, float rough){ // Karis mobile fit
  vec4 r = rough*vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04);
  float a = min(r.x*r.x, exp2(-9.28*nv))*r.x + r.y;
  return vec2(-1.04, 1.04)*a + r.zw;
}
float ggx(float nh, float a){ float a2 = a*a, d = nh*nh*(a2 - 1.) + 1.; return a2/(3.14159*d*d); }
`;
