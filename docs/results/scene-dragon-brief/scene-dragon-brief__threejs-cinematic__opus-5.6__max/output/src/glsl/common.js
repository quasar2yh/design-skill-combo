// GLSL shared by every material and pass.
export const COMMON = /* glsl */`
#define PI 3.14159265359
#define sat(x) clamp(x, 0.0, 1.0)
float sq(float x){ return x*x; }
float luma(vec3 c){ return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float hash12(vec2 p){ vec3 q = fract(vec3(p.xyx)*0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y)*q.z); }
vec2 hash22(vec2 p){ vec3 q = fract(vec3(p.xyx)*vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz)*q.zy); }
vec3 hash33(vec3 p){ p = fract(p*vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx)*p.zyx); }
float hash13(vec3 p){ p = fract(p*0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y)*p.z); }
float vnoise(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f);
  return mix(mix(mix(hash13(i), hash13(i + vec3(1,0,0)), f.x), mix(hash13(i + vec3(0,1,0)), hash13(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash13(i + vec3(0,0,1)), hash13(i + vec3(1,0,1)), f.x), mix(hash13(i + vec3(0,1,1)), hash13(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float vnoise2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f);
  return mix(mix(hash12(i), hash12(i + vec2(1,0)), f.x), mix(hash12(i + vec2(0,1)), hash12(i + vec2(1,1)), f.x), f.y); }
vec2 octEnc(vec3 n){ n /= abs(n.x) + abs(n.y) + abs(n.z); vec2 e = n.y >= 0.0 ? n.xz : (1.0 - abs(n.zx))*vec2(n.x >= 0.0 ? 1.0 : -1.0, n.z >= 0.0 ? 1.0 : -1.0); return e*0.5 + 0.5; }
vec3 octDec(vec2 e){ e = e*2.0 - 1.0; vec3 n = vec3(e.x, 1.0 - abs(e.x) - abs(e.y), e.y); if (n.y < 0.0) n.xz = (1.0 - abs(n.zx))*vec2(n.x >= 0.0 ? 1.0 : -1.0, n.z >= 0.0 ? 1.0 : -1.0); return normalize(n); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(0.06711056, 0.00583715)))); }
`;

// physically based atmosphere, units: kilometres. The "ground" is the top of the cloud sea.
export const ATMO = /* glsl */`
#define SEA 6360.0
#define RG 6362.9
#define RT 6460.0
const vec3 RAY_S = vec3(5.802e-3, 13.558e-3, 33.1e-3);
const vec3 OZO_A = vec3(0.650e-3, 1.881e-3, 0.085e-3);
#ifndef MIE
#define MIE 2.6
#endif
const float MIE_S = 3.996e-3*MIE, MIE_E = 4.440e-3*MIE;
void medium(float r, out vec3 sR, out float sM, out vec3 ext){
  float h = r - SEA, dR = exp(-h/8.0), dM = exp(-(h - 2.0)/1.6), dO = max(0.0, 1.0 - abs(h - 25.0)/15.0);
  sR = RAY_S*dR; sM = MIE_S*dM; ext = sR + MIE_E*dM + OZO_A*dO;
}
float raySphere(float r, float mu, float R){ float d = r*r*(mu*mu - 1.0) + R*R; if (d < 0.0) return -1.0; float s = sqrt(d), a = -r*mu - s, b = -r*mu + s; return a > 0.0 ? a : (b > 0.0 ? b : -1.0); }
vec2 transUv(float r, float mu){
  float H = sqrt(RT*RT - RG*RG), rho = sqrt(max(r*r - RG*RG, 0.0)), d = max(-r*mu + sqrt(max(r*r*(mu*mu - 1.0) + RT*RT, 0.0)), 0.0);
  float a = RT - r, b = rho + H; return vec2((d - a)/(b - a), rho/H);
}
float phaseR(float c){ return 3.0/(16.0*PI)*(1.0 + c*c); }
float phaseM(float c){ const float g = 0.80; float k = 3.0/(8.0*PI)*(1.0 - g*g)/(2.0 + g*g); return k*(1.0 + c*c)/pow(1.0 + g*g - 2.0*g*c, 1.5); }
`;

// lookup of the finished sky tables, usable in any shader
export const SKYLOOK = /* glsl */`
uniform sampler2D tSky, tEnv, tIrr;
uniform vec3 uSun, uSunCol;
vec2 skyUv(vec3 d){
  float l = asin(clamp(d.y, -1.0, 1.0)), v = 0.5 + 0.5*sign(l)*sqrt(abs(l)/(0.5*PI));
  vec2 s = normalize(uSun.xz), q = normalize(d.xz + 1e-5);
  float a = acos(clamp(dot(s, q), -1.0, 1.0))/PI;
  return vec2(sqrt(a), v);
}
vec3 skyRad(vec3 d){ return textureLod(tSky, skyUv(d), 0.0).rgb; }
vec2 envUv(vec3 d){ return vec2(atan(d.x, -d.z)/(2.0*PI) + 0.5, asin(clamp(d.y, -1.0, 1.0))/PI + 0.5); }
vec3 envRad(vec3 d, float lod){ return textureLod(tEnv, envUv(d), lod).rgb; }
vec3 irradiance(vec3 n){ return textureLod(tIrr, octEnc(n), 0.0).rgb; }
`;

// distance haze: colour comes from the sky table at the horizon, so far things melt into the sky
export const HAZE = /* glsl */`
uniform vec3 uCam; uniform vec4 uFogD; uniform float uDeckY;
vec3 hazeCol(vec3 rd){ vec3 h = normalize(vec3(rd.x, max(rd.y, 0.0) + 0.012, rd.z)); return skyRad(h); }
vec3 haze(vec3 col, vec3 P){
  vec3 v = P - uCam; float d = length(v); vec3 rd = v/max(d, 1e-3);
  vec3 b = uFogD.x*vec3(0.72, 0.95, 1.40);
  vec3 T = exp(-b*d);
  // thin mist hugging the cloud sea
  float dy = rd.y*d, k = uFogD.w; float f = uFogD.y*exp(-max(uCam.y - uFogD.z, -40.0)*k);
  float m = abs(dy*k) > 1e-3 ? f*d*(1.0 - exp(-clamp(dy*k, -30.0, 30.0)))/(dy*k) : f*d;
  T *= exp(-min(m, 8.0));
  return min(col, vec3(24.0))*T + hazeCol(rd)*(1.0 - T);
}
`;

export const SHADOW = /* glsl */`
uniform highp sampler2DShadow tShadow; uniform mat4 uShadowM; uniform vec4 uShadowTexel, uLine; uniform float uFrame, uLineW;
float sunLine(vec3 P){ return smoothstep(-uLineW, uLineW, dot(P, uLine.xyz) - uLine.w); }
float sunShadow(vec3 P, vec3 N, vec2 frag){
  float ndl = dot(N, uSun);
  vec3 q = P + N*uShadowTexel.y*(1.2 + 2.2*(1.0 - sat(ndl)));
  vec4 c = uShadowM*vec4(q, 1.0); vec3 s = c.xyz*0.5 + 0.5;
  float ln = sunLine(P); if (ln <= 0.0) return 0.0;
  if (s.x < 0.0 || s.y < 0.0 || s.x > 1.0 || s.y > 1.0 || s.z > 1.0) return ln;
  float a = ign(frag)*2.0*PI, r = 0.0;
  for (int i = 0; i < SHADOW_TAPS; i++){
    float t = (float(i) + 0.5)/float(SHADOW_TAPS), an = a + float(i)*2.39996323;
    r += texture(tShadow, vec3(s.xy + vec2(cos(an), sin(an))*sqrt(t)*uShadowTexel.x*2.1, s.z - 0.0002));
  }
  r /= float(SHADOW_TAPS);
  vec2 e = min(s.xy, 1.0 - s.xy); return ln*mix(1.0, r, smoothstep(0.0, 0.04, min(e.x, e.y))*uShadowTexel.w);
}
float shadowTap(vec3 P){ vec4 c = uShadowM*vec4(P, 1.0); vec3 s = c.xyz*0.5 + 0.5; float ln = sunLine(P); if (any(lessThan(s, vec3(0.0))) || any(greaterThan(s, vec3(1.0)))) return ln; return ln*texture(tShadow, vec3(s.xy, s.z - 0.0004)); }
`;

export const BRDF = /* glsl */`
float D_GGX(float a, float nh){ float a2 = a*a, d = nh*nh*(a2 - 1.0) + 1.0; return a2/(PI*d*d); }
float V_Smith(float a, float nv, float nl){ float a2 = a*a; return 0.5/(nl*sqrt(nv*nv*(1.0 - a2) + a2) + nv*sqrt(nl*nl*(1.0 - a2) + a2) + 1e-5); }
vec3 F_Sch(vec3 f0, float u){ float f = pow(1.0 - u, 5.0); return f0 + (vec3(1.0) - f0)*f; }
vec2 envBRDF(float r, float nv){ vec4 c0 = vec4(-1.0, -0.0275, -0.572, 0.022), c1 = vec4(1.0, 0.0425, 1.04, -0.04); vec4 q = r*c0 + c1; float a = min(q.x*q.x, exp2(-9.28*nv))*q.x + q.y; return vec2(-1.04, 1.04)*a + q.zw; }
struct Surf { vec3 alb; vec3 n; float rough; float metal; float ao; float spec; vec3 emis; float sss; vec3 sssCol; };
// one sun, one sky, one bounce from the bright cloud floor (already inside the irradiance table)
vec3 shadeSurf(Surf s, vec3 V, vec3 gN, float sh){
  vec3 L = uSun, H = normalize(L + V);
  float nl = dot(s.n, L), nv = max(abs(dot(s.n, V)), 0.03), nh = sat(dot(s.n, H)), vh = sat(dot(V, H));
  float dif = sat(nl), a = max(s.rough*s.rough, 0.02);
  vec3 f0 = mix(vec3(0.04*s.spec), s.alb, s.metal), dc = s.alb*(1.0 - s.metal);
  vec3 F = F_Sch(f0, vh);
  vec3 spec = F*D_GGX(a, nh)*V_Smith(a, nv, max(dif, 1e-3))*dif*PI;
  // soft knee: wet-looking scales without single-pixel sparks
  float hs = max(spec.r, max(spec.g, spec.b)); spec *= 1.0/(1.0 + hs/5.0);
  spec *= mix(0.35, 1.0, smoothstep(0.02, 0.25, abs(dot(gN, V))));
  vec3 wrap = s.sssCol*s.sss*sat((nl + 0.45)/1.45)*(1.0 - dif*0.6);
  vec3 c = uSunCol*sh*(dc*dif + spec + dc*wrap);
  // sky
  vec3 irr = irradiance(s.n), R = reflect(-V, s.n);
  vec2 eb = envBRDF(s.rough, nv);
  float so = sat(pow(nv + s.ao, exp2(-16.0*s.rough - 1.0)) - 1.0 + s.ao);
  c += dc*irr*s.ao + envRad(R, 1.0 + s.rough*4.5)*(f0*eb.x + eb.y*s.spec)*so*smoothstep(-1.0, 0.1, dot(R, gN));
  return c + s.emis;
}
`;
