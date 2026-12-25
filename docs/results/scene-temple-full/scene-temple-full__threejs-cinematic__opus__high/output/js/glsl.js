// Shared GLSL: noise, lighting (torches, light beams, dappled sun, zone ambient),
// fog + analytic in-scattering (torch airlight, volumetric beams).
// Every scene shader writes vec4(hdrColour, viewDepth) so the post chain gets depth in alpha.

export const NT = 32; // torch-type point lights
export const NB = 5;  // light beams (4 jungle sun shafts + 1 hall oculus shaft)

// Simplex noise: Ashima Arts / Stefan Gustavson, MIT licence (webgl-noise).
const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
float hash12(vec2 p){vec3 p3=fract(vec3(p.xyx)*0.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float hash13(vec3 p3){p3=fract(p3*0.1031);p3+=dot(p3,p3.zyx+31.32);return fract((p3.x+p3.y)*p3.z);}
`;

export const COMMON = /* glsl */ `
#define NT ${NT}
#define NB ${NB}
#define PI 3.14159265
#define Z_DOOR -15.22
#define HALL_Z -22.5
uniform float uT;
uniform vec3 uTP[NT]; uniform vec3 uTC[NT]; uniform float uTZ[NT]; uniform int uNT;
uniform vec3 uBO[NB]; uniform vec3 uBD[NB]; uniform vec4 uBP[NB]; uniform vec3 uBC[NB]; uniform float uBS[NB];
uniform vec3 uSunDir; uniform vec3 uSunCol; uniform vec3 uAmbSky; uniform vec3 uAmbGnd;
uniform vec3 uFogOut; uniform float uDenOut; uniform float uDenIn; uniform float uScat;
uniform float uCamZone;
${NOISE}
float beamProf(float r2){ float r = sqrt(r2); return smoothstep(1.0, 0.62, r)*0.8 + 0.2*exp(-2.5*r2); }
float zoneOf(vec3 P){ return P.z < -15.65 ? 1.0 : 0.0; }
float floorY(vec3 P){ if (P.z > -15.65) return 0.0; return length(P.xz-vec2(0.0,HALL_Z)) < 5.0 ? -3.0 : 0.0; }
`;

export const LIGHT = /* glsl */ `
struct Surf { vec3 P; vec3 N; vec3 V; vec3 alb; float rough; float metal; float ao; float trans; vec3 f0; };

vec3 brdf(Surf s, vec3 L, float NdV){
  float NdL = dot(s.N, L);
  vec3 diff = s.alb*(1.0-s.metal);
  vec3 res = vec3(0.0);
  if (s.trans > 0.0) res += diff*vec3(1.3,1.7,0.5)*s.trans*max(-NdL,0.0);
  if (NdL <= 0.0) return res;
  vec3 H = normalize(L+s.V);
  float NdH = max(dot(s.N,H),0.0), VdH = max(dot(s.V,H),0.0);
  float a = max(s.rough*s.rough, 0.02); float a2 = a*a;
  float dd = NdH*NdH*(a2-1.0)+1.0; float D = a2/(PI*dd*dd);
  float k = a*0.5; float G = 1.0/((NdL*(1.0-k)+k)*(NdV*(1.0-k)+k));
  vec3 F = s.f0 + (1.0-s.f0)*pow(1.0-VdH, 5.0);
  vec3 sp = F*(D*G*0.25*PI);
  sp = sp/(1.0+sp/6.0);                      // soft knee: no blown single-pixel glints
  return res + (diff + sp)*NdL;
}

float dapple(vec3 P){
  vec3 q = P - uSunDir*dot(P,uSunDir);
  float n = snoise(q*0.55 + vec3(0.0, 0.0, uT*0.03))*0.65 + snoise(q*1.6 + vec3(uT*0.05))*0.35;
  return smoothstep(0.25, 0.62, n);
}

vec3 ambientAt(vec3 P, vec3 N){
  vec3 hemi = mix(uAmbGnd, uAmbSky, N.y*0.5+0.5);
  if (P.z > -15.65){
    float outM = smoothstep(-1.6, 0.4, P.z);
    float spill = exp(min(P.z+1.4, 0.0)*0.55)*0.55;
    return hemi*max(outM, spill) + vec3(0.0010,0.0008,0.0006);
  }
  float r = length(P.xz - vec2(0.0,HALL_Z));
  vec3 b = uBC[4]*0.0022*exp(-r*0.35)*(0.75 + 0.25*N.y);
  return vec3(0.0008,0.001,0.0014) + b;
}

#ifndef RELIEF_SHADOW
#define RELIEF_SHADOW(P,L) 1.0
#endif

vec3 lightAll(Surf s){
  vec3 col = vec3(0.0);
  float zP = zoneOf(s.P);
  float NdV = max(dot(s.N,s.V), 1e-3);
  for (int i=0;i<NT;i++){
    if (i >= uNT) break;
    vec3 c = uTC[i];
    if (c.r+c.g+c.b < 1e-4) continue;
    float tz = uTZ[i];
    if (tz < 1.5 && abs(tz-zP) > 0.5) continue;
    vec3 Lv = uTP[i]-s.P; float d2 = dot(Lv,Lv);
    if (d2 > 64.0) continue;
    float d = sqrt(d2); vec3 L = Lv/d;
    float win = 1.0 - d2/64.0; win *= win;
    vec3 rad = c*(win/(d2+0.3))*exp(-0.28*d);
    rad *= RELIEF_SHADOW(s.P, L);
    col += brdf(s, L, NdV)*rad;
  }
  for (int b=0;b<NB;b++){
    vec3 c = uBC[b];
    if (c.r+c.g+c.b < 1e-4) continue;
    vec4 bp = uBP[b];
    if (bp.w < 1.5 && abs(bp.w - zP) > 0.5) continue;
    vec3 A = uBD[b]; vec3 w = s.P - uBO[b]; vec3 wp = w - A*dot(w,A);
    float r2 = dot(wp,wp)/(bp.x*bp.x);
    if (r2 > 6.0) continue;
    float m = beamProf(r2)*smoothstep(bp.y-0.2, bp.y+0.05, s.P.y)*(1.0-smoothstep(bp.z-0.4, bp.z, s.P.y));
    col += brdf(s, -A, NdV)*c*m;
  }
  float outM = smoothstep(-0.8, 0.3, s.P.z);
  if (outM > 0.0) col += brdf(s, uSunDir, NdV)*uSunCol*dapple(s.P)*outM;
  col += ambientAt(s.P, s.N)*(s.alb*(1.0-s.metal) + s.f0*s.metal*0.5)*s.ao;
  return col;
}

vec3 fogTint(vec3 D){ return vec3(1.0 + 0.7*pow(max(dot(D,uSunDir),0.0), 5.0) + 0.25*max(D.y,0.0)); }

vec3 beamScatter(vec3 C, vec3 D, float Lr){
  vec3 acc = vec3(0.0);
  float j = fract(52.9829189*fract(dot(gl_FragCoord.xy + floor(uT*24.0)*vec2(5.588238, 3.1), vec2(0.06711056, 0.00583715))));
  for (int b=0;b<NB;b++){
    vec3 bc = uBC[b];
    if (bc.r+bc.g+bc.b < 1e-4) continue;
    vec4 bp = uBP[b];
    float R = bp.x*1.5;
    vec3 A = uBD[b]; vec3 w = C - uBO[b];
    vec3 Dp = D - A*dot(D,A); vec3 wp = w - A*dot(w,A);
    float a = dot(Dp,Dp); if (a < 1e-6) continue;
    float bb = dot(wp,Dp); float c = dot(wp,wp) - R*R;
    float disc = bb*bb - a*c; if (disc <= 0.0) continue;
    float sq = sqrt(disc);
    float t0 = max((-bb-sq)/a, 0.0), t1 = min((-bb+sq)/a, Lr);
    if (t1 <= t0) continue;
    float ds = (t1-t0)/5.0; float dens = 0.0;
    for (int k=0;k<5;k++){
      float t = t0 + (float(k)+j)*ds;
      vec3 S = C + D*t; vec3 sp = wp + Dp*t;
      float r2 = dot(sp,sp)/(bp.x*bp.x);
      float yM = smoothstep(bp.y, bp.y+0.6, S.y)*(1.0-smoothstep(bp.z-1.5, bp.z, S.y));
      float n = 0.55 + 0.75*snoise(S*vec3(1.4,0.45,1.4) + vec3(0.0, -uT*0.18, uT*0.05));
      dens += beamProf(r2)*yM*max(n, 0.05);
    }
    float cosT = dot(A, -D);
    float g = 0.45; float ph = (1.0-g*g)/pow(1.0+g*g-2.0*g*cosT, 1.5);
    acc += bc*dens*ds*uBS[b]*(0.35+0.65*ph);
  }
  return acc;
}

// distance fog (lit humid mist outside, black air inside) + torch airlight + beams
vec3 applyAir(vec3 col, vec3 P){
  vec3 C = cameraPosition; vec3 Dv = P - C; float Lr = max(length(Dv), 1e-3); vec3 D = Dv/Lr;
  float Lout;
  if (C.z > 0.0 && P.z > 0.0) Lout = Lr;
  else if (C.z <= 0.0 && P.z <= 0.0) Lout = 0.0;
  else { float tz = (0.0-C.z)/(P.z-C.z); Lout = C.z > 0.0 ? Lr*tz : Lr*(1.0-tz); }
  float Lin = Lr - Lout;
  col *= exp(-uDenIn*Lin);
  float To = exp(-uDenOut*Lout);
  col = col*To + uFogOut*fogTint(D)*(1.0-To);
  vec3 sc = vec3(0.0);
  float zP = zoneOf(P);
  for (int i=0;i<NT;i++){
    if (i >= uNT) break;
    vec3 c = uTC[i];
    if (c.r+c.g+c.b < 1e-4) continue;
    float tz = uTZ[i];
    if (tz < 1.5 && abs(tz-zP) > 0.5 && abs(tz-uCamZone) > 0.5) continue;
    vec3 m = C - uTP[i]; float b = dot(m,D);
    float h2 = max(dot(m,m)-b*b, 0.03); float h = sqrt(h2);
    float I = (atan((Lr+b)/h) - atan(b/h))/h;
    sc += c*I;
  }
  col += sc*uScat;
  col += beamScatter(C, D, Lr);
  float l = dot(col, vec3(0.2126,0.7152,0.0722));
  if (l > 14.0) col *= 14.0/l;     // pixel clamp before the MSAA resolve
  return col;
}
`;

// ---------------------------------------------------------------------------------------------
export const SURF_VS = /* glsl */ `
${COMMON}
attribute vec4 aSeed;
varying vec3 vW; varying vec3 vN; varying float vViewZ; varying vec3 vLocal; varying vec2 vUv; varying vec4 vSeed;
void main(){
  vec3 p = position; vec3 n = normal;
  vSeed = aSeed; vUv = uv;
#ifdef FLIP_SIDED
  n = -n;
#endif
#if KIND == 4
  float y = uv.y; float x = uv.x - 0.5;
  p = vec3(x, y, 0.0);
  float fold = 0.10 + 0.22*aSeed.w;
  float curl = 0.15 + 0.55*aSeed.z;
  p.z += abs(x)*fold*2.0 - curl*y*y;
  float sw = sin(uT*1.15 + aSeed.x*6.28)*0.6 + sin(uT*2.6 + aSeed.x*17.0)*0.3;
  p.z += sw*0.045*y*y; p.x += sw*0.02*y*y;
#endif
  vLocal = p;
  vec4 wp = vec4(p, 1.0);
#ifdef USE_INSTANCING
  wp = instanceMatrix*wp; n = mat3(instanceMatrix)*n;
#endif
  wp = modelMatrix*wp;
  vW = wp.xyz;
  vN = normalize(mat3(modelMatrix)*n);
  vec4 mv = viewMatrix*wp; vViewZ = -mv.z;
  gl_Position = projectionMatrix*mv;
}
`;

const SDF = /* glsl */ `
float sdBox(vec2 p, vec2 b){ vec2 d=abs(p)-b; return length(max(d,0.0))+min(max(d.x,d.y),0.0); }
float sdSeg(vec2 p, vec2 a, vec2 b, float r){ vec2 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.0,1.0); return length(pa-ba*h)-r; }
float raiseH(float sd, float h){ return h*smoothstep(0.009, -0.007, sd); }
`;

// Relief carvings: corridor wall panels (RELIEF==1) and the great door (RELIEF==2).
const RELIEF_FN = /* glsl */ `
float gK = 0.0;      // panel index
float gSide = 1.0;   // wall side
float fret(vec2 p){
  vec2 q = vec2(mod(p.x, 0.16)-0.08, p.y);
  float d = sdBox(q-vec2(-0.045,0.0), vec2(0.014,0.045));
  d = min(d, sdBox(q-vec2(0.0,0.032), vec2(0.058,0.013)));
  d = min(d, sdBox(q-vec2(0.045,-0.004), vec2(0.013,0.036)));
  d = min(d, sdBox(q-vec2(0.018,-0.028), vec2(0.04,0.012)));
  return d;
}
#if RELIEF == 1
float reliefAt(vec2 p){
  // p: panel-local (m), panel half-size 0.74 x 0.72
  float band = max(sdBox(p, vec2(0.74,0.72)), -sdBox(p, vec2(0.665,0.645)));
  if (sdBox(p, vec2(0.78,0.76)) > 0.0) return 0.0;
  float h = raiseH(band, 0.032);
  float field = -0.012*smoothstep(0.0,-0.01, sdBox(p, vec2(0.665,0.645)));
  h += field;
  float fr = min(fret(vec2(p.x, p.y-0.56)), fret(vec2(p.x+0.08, -p.y-0.56)));
  h = max(h, raiseH(fr, 0.022) + field);
  vec2 q = p; float k = mod(gK, 3.0);
  float fig = 1e3;
  if (k < 0.5) {               // seated figure in profile with feather headdress
    q.y += 0.04;
    fig = length(q-vec2(0.02,0.27))-0.10;
    for (int f=0; f<5; f++){ float a = 1.05 + float(f)*0.36; vec2 o = vec2(-0.02,0.33);
      fig = min(fig, sdSeg(q, o, o+vec2(-cos(a), sin(a))*0.27, 0.021)); }
    fig = min(fig, sdBox(q-vec2(0.0,0.0), vec2(0.12,0.17))-0.03);
    fig = min(fig, sdSeg(q, vec2(0.06,0.10), vec2(0.27,0.15), 0.034));
    fig = min(fig, length(q-vec2(0.33,0.17))-0.065);
    fig = min(fig, sdBox(q-vec2(0.04,-0.26), vec2(0.17,0.065))-0.02);
    float gl = 1e3;
    for (int g=0; g<3; g++){ vec2 c = vec2(-0.47, 0.30-float(g)*0.30); gl = min(gl, sdBox(q-c, vec2(0.085))-0.025); }
    float holes = 1e3;
    for (int g=0; g<3; g++){ vec2 c = vec2(-0.47, 0.30-float(g)*0.30); holes = min(holes, length(q-c-vec2(0.02,-0.01))-0.035); }
    h = max(h, field + raiseH(fig, 0.045));
    h = max(h, field + raiseH(max(gl, -holes), 0.035));
    h -= 0.012*smoothstep(0.006,-0.004, length(q-vec2(0.05,0.29))-0.018); // eye
  } else if (k < 1.5) {        // sun disk with rays
    float r = length(q); float a = atan(q.y, q.x);
    float ring = abs(r-0.46)-0.04;
    float rays = max(abs(r-0.335)-0.075, (abs(fract(a*16.0/(2.0*PI))-0.5)-0.16)*r*0.39);
    float disk = r-0.22;
    h = max(h, field + raiseH(ring, 0.04));
    h = max(h, field + raiseH(rays, 0.032));
    h = max(h, field + raiseH(disk, 0.048));
    h -= 0.016*smoothstep(0.006,-0.004, min(length(q-vec2(-0.075,0.05))-0.03, length(q-vec2(0.075,0.05))-0.03));
    h -= 0.012*smoothstep(0.006,-0.004, sdBox(q-vec2(0.0,-0.09), vec2(0.08,0.018)));
  } else {                     // serpent
    float yy = 0.20*sin(q.x*5.6+0.4);
    float body = abs(q.y-yy)*0.85 - 0.062*(0.55+0.45*smoothstep(-0.6,0.2,q.x));
    body = max(body, abs(q.x+0.05)-0.52);
    float head = length((q-vec2(0.5,0.20*sin(0.5*5.6+0.4)+0.02))*vec2(0.8,1.15))-0.11;
    float s = min(body, head);
    h = max(h, field + raiseH(s, 0.042));
    float sc = abs(fract(q.x*13.0)-0.5)-0.06;
    h -= 0.008*smoothstep(0.02,0.0,sc)*smoothstep(0.004,-0.01,body);
    float crest = 1e3;
    for (int f=0; f<6; f++){ float x0 = -0.42+float(f)*0.17; float y0 = 0.20*sin(x0*5.6+0.4);
      crest = min(crest, sdSeg(q, vec2(x0,y0+0.06), vec2(x0-0.05,y0+0.17), 0.016)); }
    h = max(h, field + raiseH(crest, 0.03));
  }
  return h;
}
#elif RELIEF == 2
float reliefAt(vec2 p){
  // p: door coordinates, origin at the door centre (x across both leaves, y from 1.85)
  vec2 q = vec2(abs(p.x), p.y);
  float h = 0.0;
  float frameD = max(sdBox(vec2(q.x-0.65, q.y), vec2(0.6,1.7)), -sdBox(vec2(q.x-0.65,q.y), vec2(0.54,1.64)));
  h = max(h, raiseH(frameD, 0.03));
  vec2 c = vec2(p.x, p.y-0.25);
  float r = length(c); float a = atan(c.y, c.x);
  h = max(h, raiseH(abs(r-1.0)-0.05, 0.045));
  h = max(h, raiseH(max(abs(r-0.83)-0.1, (abs(fract(a*24.0/(2.0*PI))-0.5)-0.17)*r*0.26), 0.035));
  h = max(h, raiseH(abs(r-0.62)-0.045, 0.05));
  float face = r-0.44;
  h = max(h, raiseH(face, 0.06));
  h -= 0.02*smoothstep(0.006,-0.004, min(length(c-vec2(-0.15,0.08))-0.06, length(c-vec2(0.15,0.08))-0.06));
  h -= 0.016*smoothstep(0.006,-0.004, sdBox(c-vec2(0.0,-0.18), vec2(0.17,0.035)));
  h = max(h, raiseH(sdSeg(c, vec2(0.0,-0.2), vec2(0.0,-0.36), 0.035), 0.055));
  float fr = fret(vec2(p.x, p.y+1.38)*0.8);
  h = max(h, raiseH(max(fr, abs(p.y+1.38)-0.06), 0.03));
  float glyph = 1e3;
  for (int g=0; g<4; g++){ vec2 gc = vec2(0.32+float(g)*0.25, -1.0); glyph = min(glyph, sdBox(vec2(q.x,q.y)-gc, vec2(0.08,0.12))-0.02); }
  h = max(h, raiseH(glyph, 0.03));
  h = max(h, raiseH(sdBox(q-vec2(0.65,1.38), vec2(0.42,0.12))-0.02, 0.035));
  if (abs(p.x) > 1.3 || abs(p.y) > 1.75) h = 0.0;
  return h;
}
#endif
`;


const RELIEF_LOOKUP = /* glsl */ `
uniform sampler2D tReliefC; uniform sampler2D tReliefD;
float gK = 0.0; float gSide = 1.0; float gLod = 0.0;
#if RELIEF == 1
float reliefAt(vec2 p){
  if (abs(p.x) > 0.78 || abs(p.y) > 0.76) return 0.0;
  vec2 t = p/vec2(0.78,0.76)*0.5 + 0.5;
  return textureLod(tReliefC, vec2((mod(gK,3.0) + t.x)/3.0, t.y), gLod).r*0.05;
}
#else
float reliefAt(vec2 p){
  if (abs(p.x) > 1.3 || abs(p.y) > 1.75) return 0.0;
  return textureLod(tReliefD, p/vec2(1.3,1.75)*0.5 + 0.5, gLod).r*0.05;
}
#endif
`;

// bakes the analytic carvings into height textures once at start-up
export const RELIEF_BAKE_FS = /* glsl */ `
#define PI 3.14159265
varying vec2 vUv;
${SDF}
${RELIEF_FN}
void main(){
#if RELIEF == 1
  gK = floor(vUv.x*3.0);
  vec2 t = vec2(fract(vUv.x*3.0), vUv.y);
  vec2 p = (t*2.0-1.0)*vec2(0.78,0.76);
#else
  vec2 p = (vUv*2.0-1.0)*vec2(1.3,1.75);
#endif
  gl_FragColor = vec4(max(reliefAt(p), 0.0)*20.0, 0.0, 0.0, 1.0);
}
`;

export const SURF_FS = /* glsl */ `
${COMMON}
uniform float uMode; uniform vec3 uBlock; uniform vec3 uTint; uniform float uMossK; uniform vec2 uRingC;
uniform float uLeafX; uniform vec3 uEmit; uniform samplerCube uEnv; uniform float uEnvGain;
varying vec3 vW; varying vec3 vN; varying float vViewZ; varying vec3 vLocal; varying vec2 vUv; varying vec4 vSeed;
${SDF}
vec3 bumpN(vec3 P, vec3 N, float h){
  vec3 dpx = dFdx(P), dpy = dFdy(P); float dhx = dFdx(h), dhy = dFdy(h);
  vec3 r1 = cross(dpy, N), r2 = cross(N, dpx); float det = dot(dpx, r1);
  vec3 g = sign(det)*(dhx*r1 + dhy*r2);
  return normalize(abs(det)*N - g);
}

#ifdef RELIEF
${RELIEF_LOOKUP}
bool gOn = false; vec2 gLoc; vec3 gTu; vec3 gTv; vec3 gNw; float gH0 = 0.0;
float reliefShadow(vec3 P, vec3 L){
  if (!gOn) return 1.0;
  float ln = dot(L, gNw);
  if (ln <= 0.0) return 1.0;
  vec2 du = vec2(dot(L,gTu), dot(L,gTv));
  float sh = 1.0;
  for (int s=1; s<=6; s++){
    float t = 0.011*float(s*s);
    float rh = reliefAt(gLoc + du*t);
    float ray = gH0 + ln*t;
    sh = min(sh, clamp(1.0 - (rh-ray)*70.0, 0.0, 1.0));
  }
  return mix(0.06, 1.0, sh);
}
#define RELIEF_SHADOW(P,L) reliefShadow(P,L)
#endif
${LIGHT}

float jointDist(vec3 P, vec3 Ng, out vec3 cid){
  vec3 an = abs(Ng);
  cid = vec3(0.0);
  if (uMode < 0.5) return 10.0;
  if (uMode < 1.5) {
    vec3 bs = uBlock; vec3 q = P/bs;
    q += vec3(snoise(P*0.9), snoise(P*0.9+7.0), snoise(P*0.9+13.0))*0.045;
    float row = floor(q.y);
    if (an.y > 0.6) { q.x += mod(floor(q.z),2.0)*0.5 + hash12(vec2(floor(q.z), 3.0))*0.3; }
    else { float o = mod(row,2.0)*0.5 + (hash12(vec2(row, 7.0))-0.5)*0.35; q.x += o; q.z += o; }
    vec3 f = fract(q); vec3 dd = min(f, 1.0-f)*bs; dd += step(0.6, an)*10.0;
    cid = floor(q);
    return min(min(dd.x,dd.y),dd.z);
  }
  if (uMode < 2.5) {
    vec2 d = P.xz - uRingC; float r = length(d); float phi = atan(d.x, d.y);
    if (an.y > 0.6) {
      float ri = floor(r/0.8); float fr = fract(r/0.8); float dr = min(fr,1.0-fr)*0.8;
      float rr = (ri+0.5)*0.8; float s = phi*rr/0.95 + ri*0.37; float da = min(fract(s),1.0-fract(s))*0.95;
      cid = vec3(ri, floor(s), 0.0);
      if (r < 0.4) return 10.0;
      return min(dr, da);
    }
    float row = floor(P.y/0.48); float s = phi*max(r,0.5)/1.05 + mod(row,2.0)*0.5;
    float fy = fract(P.y/0.48); float dy = min(fy,1.0-fy)*0.48; float da = min(fract(s),1.0-fract(s))*1.05;
    cid = vec3(row, floor(s), 1.0);
    return min(dy, da);
  }
  if (an.y > 0.6) return 10.0;
  float q = vLocal.y/0.62; cid = vec3(floor(q), floor(P.x*3.0), floor(P.z*3.0));
  return min(fract(q), 1.0-fract(q))*0.62;
}

float mossAmount(vec3 P){
  float outside = smoothstep(-3.5, 0.5, P.z);
  float corr = P.z > Z_DOOR ? 0.10 + 0.7*exp((P.z+1.4)*0.32) : 0.0;
  float hall = 0.0;
  if (P.z < -15.65) { float r = length(P.xz-vec2(0.0,HALL_Z));
    hall = 0.10 + 0.95*exp(-r*r/4.0)*step(P.y,-2.3) + 0.5*smoothstep(8.0,10.4,P.y) + 0.25*smoothstep(0.6,0.0,P.y+3.0); }
  return clamp(max(outside, max(corr, hall)), 0.0, 1.0);
}

vec3 muralPaint(vec2 q, inout float paint){
  vec3 c = vec3(0.60,0.47,0.31);
  float inside = step(sdBox(q, vec2(2.55,1.22)), 0.0);
  if (inside < 0.5) { paint = 0.0; return c; }
  paint = 1.0;
  float bd = abs(sdBox(q, vec2(2.55,1.22))+0.07);
  if (bd < 0.045) c = vec3(0.50,0.12,0.06);
  if (abs(sdBox(q, vec2(2.55,1.22))+0.15) < 0.018) c = vec3(0.07,0.30,0.28);
  vec2 sc = q - vec2(0.0, 0.18);
  float r = length(sc); float a = atan(sc.y, sc.x);
  if (r < 1.0 && r > 0.66 && cos(a*12.0) > 0.35) c = vec3(0.80,0.56,0.16);
  if (r < 0.64) c = mix(vec3(0.82,0.30,0.08), vec3(0.88,0.60,0.18), smoothstep(0.64,0.15,r));
  if (abs(r-0.64) < 0.03 || abs(r-0.42) < 0.02) c = vec3(0.22,0.07,0.04);
  if (r < 0.25) { if (length(sc-vec2(-0.09,0.05))<0.04 || length(sc-vec2(0.09,0.05))<0.04) c = vec3(0.1,0.04,0.03); }
  for (int f=0; f<4; f++){
    float fx = (f<2) ? (-1.35 - float(f)*0.62) : (1.35 + float(f-2)*0.62);
    float s = fx < 0.0 ? 1.0 : -1.0;
    vec2 p = vec2((q.x - fx)*s, q.y + 0.25);
    float d = length(p - vec2(0.0, 0.62)) - 0.12;
    d = min(d, sdBox(p - vec2(-0.02, 0.18), vec2(0.13, 0.30)) - 0.04);
    d = min(d, sdSeg(p, vec2(0.02,0.40), vec2(0.30,0.70), 0.045));
    d = min(d, sdSeg(p, vec2(0.30,0.70), vec2(0.36,0.92), 0.035));
    d = min(d, sdBox(p - vec2(0.06,-0.2), vec2(0.22,0.08)) - 0.03);
    if (d < 0.0) c = vec3(0.34,0.11,0.06);
    float hd = sdSeg(p, vec2(-0.05,0.72), vec2(-0.30,0.98), 0.04);
    hd = min(hd, sdSeg(p, vec2(0.0,0.74), vec2(-0.12,1.04), 0.035));
    if (hd < 0.0) c = vec3(0.07,0.34,0.30);
    if (length(p-vec2(0.05,0.65)) < 0.022) c = vec3(0.9,0.85,0.7);
  }
  if (q.y < -0.9 && q.y > -1.08 && abs(q.x) < 2.35) {
    float cell = floor(q.x/0.22); vec2 lc = vec2(fract(q.x/0.22)-0.5, (q.y+0.99)/0.22);
    if (sdBox(lc, vec2(0.3,0.3)) < 0.0) c = mod(cell,2.0) < 0.5 ? vec3(0.07,0.30,0.28) : vec3(0.48,0.12,0.06);
  }
  float loss = smoothstep(0.25, 0.65, snoise(vec3(q*1.8, 3.0))*0.7 + snoise(vec3(q*6.0, 1.0))*0.35 + 0.1);
  loss = max(loss, smoothstep(-0.6,-1.2, q.y)*0.6);
  paint = 1.0 - loss*0.85;
  return c;
}

void main(){
  vec3 P = vW;
  vec3 Ng = normalize(vN); if (!gl_FrontFacing) Ng = -Ng;
  vec3 V = normalize(cameraPosition - P);
  vec3 col;

#if KIND == 0
  // ----------------------------------------------------------------- weathered sandstone
  vec3 cid; float jd = jointDist(P, Ng, cid);
  float bh = hash13(cid + 7.1);
  float n1 = snoise(P*0.9 + bh*3.0);
  float jw = 0.006 + 0.016*clamp(n1*0.5+0.5, 0.0, 1.0);
  float groove = 1.0 - smoothstep(jw*0.3, jw, jd);
  vec3 wq = P*0.42 + vec3(snoise(P*0.7), snoise(P*0.7+11.0), snoise(P*0.7+23.0))*0.35;
  float cr = abs(snoise(wq));
  float crack = (1.0 - smoothstep(0.0, 0.04, cr))*smoothstep(-0.3, 0.3, snoise(P*0.3 + bh*5.0));
  float cr2 = abs(snoise(P*2.2 + 5.0));
  float crack2 = (1.0 - smoothstep(0.0, 0.05, cr2))*0.6*smoothstep(-0.1, 0.6, snoise(P*0.6 + 2.0));
  float rgh = snoise(P*6.0)*0.55 + snoise(P*17.0)*0.35;
  float erode = smoothstep(0.1, 0.8, snoise(P*1.1 + bh*4.0));
  float pits = smoothstep(0.5, 0.85, snoise(P*8.0 + 3.0));
  groove = max(groove, (1.0 - smoothstep(jw*0.3, jw*3.2, jd))*erode*0.7);
  float h = -0.035*groove - 0.05*crack - 0.014*crack2 + 0.012*rgh - 0.012*pits - 0.01*erode*smoothstep(0.0, 0.6, rgh);
  float relief = 0.0; vec3 Nbase = Ng;
#ifdef RELIEF
#if RELIEF == 1
  if (abs(Ng.x) > 0.8 && P.z < -1.5 && P.z > Z_DOOR + 0.1) {
    gSide = sign(P.x);
    float u = -P.z; gK = floor((u - 2.0)/1.8);
    if (gK >= 0.0 && gK <= 6.0) {
      gOn = true;
      vec2 loc = vec2((u - (2.9 + 1.8*gK))*gSide, P.y - 1.5);
      gLoc = loc; gTu = vec3(0.0,0.0,-gSide); gTv = vec3(0.0,1.0,0.0); gNw = vec3(-gSide,0.0,0.0);
    }
  }
#else
  if (Ng.z > 0.8) {
    gOn = true; gLoc = vec2(vLocal.x + uLeafX, vLocal.y - 1.85);
    gTu = vec3(1.0,0.0,0.0); gTv = vec3(0.0,1.0,0.0); gNw = vec3(0.0,0.0,1.0);
  }
#endif
  if (gOn) {
    gLod = clamp(log2(max(vViewZ*0.3, 1.0)), 0.0, 5.0);
    gH0 = reliefAt(gLoc);
    float e = 0.004;
    float hx = reliefAt(gLoc + vec2(e,0.0)) - reliefAt(gLoc - vec2(e,0.0));
    float hy = reliefAt(gLoc + vec2(0.0,e)) - reliefAt(gLoc - vec2(0.0,e));
    vec3 Nr = normalize(gNw - (gTu*hx + gTv*hy)/(2.0*e));
    float wear = smoothstep(0.2, 0.7, snoise(P*3.0+9.0));
    Nbase = normalize(mix(Nr, gNw, wear*0.5));
    relief = gH0;
    groove *= 0.25;
    h = -0.01*groove - 0.045*crack*0.6 - 0.008*crack2 + 0.006*rgh - 0.006*pits;
  }
#endif
  vec3 sandA = vec3(0.50,0.40,0.29), sandB = vec3(0.64,0.52,0.37), sandC = vec3(0.40,0.33,0.26);
  vec3 alb = mix(sandA, sandB, snoise(P*0.35)*0.5+0.5);
  alb = mix(alb, sandC, smoothstep(0.3, 0.9, bh)*0.6);
  alb *= 0.68 + 0.5*bh;
  alb = mix(alb, alb*vec3(1.08,0.92,0.86), smoothstep(0.6,0.95,hash13(cid+3.3)));
  alb = mix(alb, vec3(dot(alb,vec3(0.33)))*vec3(0.95,0.97,1.0), smoothstep(0.7,1.0,hash13(cid+9.1))*0.6);
  float strata = sin(P.y*13.0 + snoise(P*1.4)*2.6)*0.5+0.5;
  alb *= 0.9 + 0.14*strata;
  alb *= 0.88 + 0.22*(rgh*0.5+0.5);
  float streak = smoothstep(0.15, 0.85, snoise(vec3(P.x*3.0, P.y*0.22, P.z*3.0)))*(1.0-abs(Ng.y));
  alb *= 1.0 - 0.45*streak;
  float lich = smoothstep(0.62, 0.7, snoise(P*3.3+1.0))*mossAmount(P);
  alb = mix(alb, vec3(0.55,0.58,0.48), lich*0.5);
  alb *= 0.75;
  alb *= uTint;
  float cav = max(groove, max(crack, crack2*0.7));
  alb *= mix(1.0, 0.22, cav);
  if (P.z < -1.4 && P.z > Z_DOOR && abs(P.x) > 1.55) {
    float zi = (-P.z - 2.0)/1.8; float dz = (fract(zi + 0.5) - 0.5)*1.8;
    float soot = exp(-dz*dz*9.0)*smoothstep(1.9, 2.6, P.y)*(0.6 + 0.4*snoise(P*4.0));
    alb *= 1.0 - 0.75*clamp(soot, 0.0, 1.0);
  }
#ifdef MURAL
  if (P.z < -15.65) {
    float phi = atan(P.x, P.z - HALL_Z);
    vec2 mq = vec2((PI*0.5 - phi)*6.5, P.y + 1.55);
    float paint = 0.0;
    vec3 mc = muralPaint(mq, paint);
    alb = mix(alb, mc*mix(0.85,1.0,bh), paint*(1.0-cav*0.7));
    h *= mix(1.0, 0.5, paint);
  }
#endif
  float mz = mossAmount(P)*uMossK;
  float mn = snoise(P*1.7+4.0)*0.5 + snoise(P*5.0)*0.25;
  float hyF = P.y - floorY(P);
  float low = hyF < -0.05 ? 0.0 : 1.0 - smoothstep(0.0, 0.9, hyF);
  float mm = mz*smoothstep(0.18, 0.55, max(Ng.y,0.0)*0.85 + mn*0.6 + groove*0.45 + crack*0.35 + low*0.35 - 0.3);
  vec3 mossC = mix(vec3(0.07,0.12,0.03), vec3(0.17,0.23,0.05), clamp(mn+0.5, 0.0, 1.0));
  alb = mix(alb, mossC, mm);
  h += mm*0.014*(rgh*0.5+0.5);
  vec3 N = bumpN(P, Nbase, h);
  float ao = 1.0 - 0.6*cav;
  float hy = P.y - floorY(P);
  if (abs(Ng.y) < 0.5) ao *= mix(0.45, 1.0, smoothstep(0.0, 1.1, hy));
  if (Ng.y > 0.5) {
    if (P.z < -1.4 && P.z > Z_DOOR) ao *= mix(0.5, 1.0, smoothstep(0.0, 0.7, 1.6-abs(P.x)));
    if (P.z < -15.65) { float r = length(P.xz-vec2(0.0,HALL_Z)); ao *= mix(0.5,1.0, smoothstep(0.0,0.9, (P.y < -1.0 ? 5.0 : 6.5) - r)); }
  }
  ao *= 1.0 - 0.5*smoothstep(0.0, -0.012, relief - 0.0) * 0.0;
  Surf s = Surf(P, N, V, alb, mix(0.86,0.95,mm), 0.0, ao, 0.0, vec3(0.035));
  col = lightAll(s);
  col = applyAir(col, P);

#elif KIND == 1
  // ----------------------------------------------------------------- jungle floor
  float n = snoise(P*0.45);
  float lit = snoise(P*vec3(5.0,0.0,5.0)*1.0 + 3.0);
  vec3 mud = vec3(0.085,0.062,0.042);
  vec2 lc = P.xz*7.0 + vec2(snoise(P*2.0), snoise(P*2.0+5.0))*0.8;
  float cell = hash12(floor(lc));
  vec2 f = fract(lc)-0.5;
  float leaf = smoothstep(0.42, 0.25, length(f*vec2(1.0,1.8)));
  vec3 litter = mix(vec3(0.20,0.11,0.05), vec3(0.28,0.21,0.09), cell);
  litter = mix(litter, vec3(0.10,0.12,0.04), step(0.75, cell));
  vec3 alb = mix(mud, litter, leaf*smoothstep(-0.5, 0.3, n));
  float mm = smoothstep(0.1, 0.5, snoise(P*0.8+7.0) + 0.2*lit);
  alb = mix(alb, vec3(0.08,0.13,0.035), mm*0.85);
  float h = 0.02*snoise(P*1.5) + 0.006*snoise(P*9.0) + leaf*0.004;
  vec3 N = bumpN(P, Ng, h);
  float ao = mix(0.6, 1.0, smoothstep(0.0, 0.5, P.z - 0.1 + abs(P.x)*0.0 + 10.0*step(8.5, abs(P.x))));
  Surf s = Surf(P, N, V, alb, 0.8 - 0.35*step(0.6, snoise(P*0.5+2.0)), 0.0, ao, 0.0, vec3(0.04));
  col = lightAll(s);
  col = applyAir(col, P);

#elif KIND == 2
  // ----------------------------------------------------------------- bark
  float a = atan(vLocal.x, vLocal.z);
  float gr = abs(sin(a*9.0 + snoise(vec3(vLocal.x, vLocal.y*0.15, vLocal.z)*2.5)*2.4));
  float h = 0.02*smoothstep(0.0, 0.6, gr) + 0.006*snoise(P*12.0);
  vec3 alb = mix(vec3(0.10,0.085,0.065), vec3(0.22,0.19,0.15), smoothstep(0.1,0.9,gr));
  float mm = smoothstep(0.0, 0.5, snoise(P*vec3(1.2,0.3,1.2)+2.0)) * (0.6 + 0.4*smoothstep(3.0,0.0,P.y));
  alb = mix(alb, vec3(0.08,0.13,0.035), mm);
  vec3 N = bumpN(P, Ng, h);
  Surf s = Surf(P, N, V, alb, 0.9, 0.0, mix(0.5,1.0,smoothstep(0.0,1.2,P.y)), 0.0, vec3(0.03));
  col = lightAll(s);
  col = applyAir(col, P);

#elif KIND == 3
  // ----------------------------------------------------------------- vines and roots
  float n = snoise(P*6.0);
  vec3 alb = mix(vec3(0.10,0.09,0.05), vec3(0.09,0.15,0.04), smoothstep(-0.4,0.6, snoise(P*1.3)))*uTint;
  vec3 N = bumpN(P, Ng, 0.003*n);
  Surf s = Surf(P, N, V, alb*(0.85+0.3*n), 0.75, 0.0, 1.0, 0.25, vec3(0.04));
  col = lightAll(s);
  col = applyAir(col, P);

#elif KIND == 4
  // ----------------------------------------------------------------- big tropical leaves / ferns
  float y = vUv.y; float x = vUv.x - 0.5;
  float type = vSeed.y;
  float w;
  if (type < 0.5) {
    w = 0.5*pow(max(sin(PI*pow(y, 0.8)), 0.0), 0.7)*(1.0 - 0.2*y);
    if (abs(x) > w) discard;
    float sl = fract((y + abs(x)*0.55)*10.0 + hash12(vec2(floor((y + abs(x)*0.55)*10.0), vSeed.x*91.0))*0.5);
    if (abs(x) > 0.05 && sl < 0.05*smoothstep(0.1,0.4,abs(x)/max(w,1e-3)+0.3) && vSeed.z > 0.35) discard;
  } else {
    float stem = abs(x) < 0.012 ? 1.0 : 0.0;
    float env = 0.5*pow(max(sin(PI*y),0.0), 0.9);
    float seg = fract(y*22.0 - abs(x)*2.5);
    w = env*(seg < 0.72 ? 1.0 : 0.0);
    if (abs(x) > w && stem < 0.5) discard;
  }
  vec3 dN = normalize(cross(dFdx(P), dFdy(P)));
  if (dot(dN, V) < 0.0) dN = -dN;
  float vein = (abs(x) < 0.012 ? 1.0 : 0.0) + 0.35*smoothstep(0.85, 1.0, sin((y + abs(x)*0.55)*120.0));
  vec3 alb = mix(vec3(0.04,0.10,0.025), vec3(0.10,0.17,0.035), vSeed.z);
  alb *= 0.8 + 0.35*smoothstep(-0.5, 0.8, snoise(vec3(x*6.0, y*4.0, vSeed.x*30.0)));
  alb = mix(alb*0.6, alb, smoothstep(0.5, 0.2, abs(x)/max(w,1e-3)*0.5));
  alb = mix(alb, vec3(0.16,0.20,0.06), vein*0.5);
  alb *= 0.8 + 0.4*hash12(vec2(vSeed.x*31.0, 2.0));
  alb = mix(alb, vec3(0.20,0.15,0.05), smoothstep(0.85,1.0,y)*0.6*vSeed.w);
  Surf s = Surf(P, dN, V, alb, 0.45, 0.0, 1.0, 0.95, vec3(0.045));
  col = lightAll(s);
  col = applyAir(col, P);

#elif KIND == 5
  // ----------------------------------------------------------------- gold
  float ly = vLocal.y;
  float band = smoothstep(0.35, 0.5, abs(sin(ly*95.0)))*step(0.27, ly)*step(ly, 0.40);
  float bead = smoothstep(0.6,1.0, sin(atan(vLocal.x, vLocal.z)*24.0))*step(0.13,ly)*step(ly,0.16);
  float h = 0.0008*snoise(P*80.0) + 0.0006*band + 0.0008*bead + 0.0012*snoise(P*25.0);
  vec3 N = bumpN(P, Ng, h);
  float rough = 0.20 + 0.10*(snoise(P*30.0)*0.5+0.5) + 0.1*band;
  vec3 f0 = vec3(1.0, 0.74, 0.34)*uTint;
  float tarn = smoothstep(0.2, 0.8, snoise(P*18.0+4.0))*0.35;
  f0 = mix(f0, f0*vec3(0.55,0.42,0.30), tarn);
  Surf s = Surf(P, N, V, vec3(0.0), rough, 1.0, 1.0, 0.0, f0);
  col = lightAll(s);
  vec3 R = reflect(-V, N);
  float NdV = max(dot(N,V),0.0);
  vec3 F = f0 + (1.0-f0)*pow(1.0-NdV, 5.0)*(1.0-rough);
  vec3 env = textureLod(uEnv, R, rough*6.0).rgb;
  col += F*env*uEnvGain;
  col = applyAir(col, P);

#elif KIND == 6
  // ----------------------------------------------------------------- gems
  vec3 N = Ng;
  Surf s = Surf(P, N, V, uTint*0.15, 0.18, 0.0, 1.0, 0.0, vec3(0.05));
  col = lightAll(s);
  vec3 R = reflect(-V, N);
  col += textureLod(uEnv, R, 1.0).rgb*0.08 + uTint*textureLod(uEnv, -V, 3.0).rgb*0.5*uEnvGain;
  col = applyAir(col, P);

#elif KIND == 7
  // ----------------------------------------------------------------- jungle sky / canopy
  vec3 D = normalize(P - cameraPosition);
  vec2 q = D.xz/max(D.y, 0.06)*2.2;
  float can = snoise(vec3(q*0.55, 1.0))*0.6 + snoise(vec3(q*1.7, 2.0))*0.3 + snoise(vec3(q*4.2, 3.0))*0.18;
  float gap = smoothstep(0.38, 0.62, can);
  vec3 c = mix(vec3(0.012,0.022,0.012), vec3(2.0,2.3,2.05), gap);
  vec3 mist = uFogOut*fogTint(D);
  col = mix(mist, c, smoothstep(0.08, 0.5, D.y));
  gl_FragColor = vec4(col, vViewZ);
  return;

#else
  // ----------------------------------------------------------------- emissive (oculus sky)
  col = uEmit;
#endif
  gl_FragColor = vec4(col, vViewZ);
}
`;

// ---------------------------------------------------------------------------------------------
export const FLAME_VS = /* glsl */ `
uniform vec2 uSize;
varying vec2 vUv;
void main(){
  vUv = uv;
  vec4 wc = modelMatrix*vec4(0.0,0.0,0.0,1.0);
  vec4 mv = viewMatrix*wc;
  mv.xy += (position.xy + vec2(0.0,0.5))*uSize;
  gl_Position = projectionMatrix*mv;
}
`;
export const FLAME_FS = /* glsl */ `
uniform float uT; uniform float uI; uniform float uSeed;
varying vec2 vUv;
${NOISE}
void main(){
  float y = vUv.y; float x = vUv.x - 0.5;
  float n = snoise(vec3(x*4.0, y*3.0 - uT*4.5, uSeed*7.0));
  float n2 = snoise(vec3(x*9.0, y*7.0 - uT*8.5, uSeed*3.0));
  x += (n*0.11 + n2*0.045)*y;
  float w = 0.33*pow(max(1.0-y,0.0), 0.7)*smoothstep(0.0, 0.24, y+0.05) + 0.015;
  float m = smoothstep(w, w*0.2, abs(x));
  m *= smoothstep(1.0, 0.5, y + n*0.2);
  float core = smoothstep(w*0.6, 0.0, abs(x))*smoothstep(0.5, 0.08, y);
  vec3 c = mix(vec3(1.0,0.20,0.035), vec3(1.0,0.60,0.20), m) + vec3(1.0,0.85,0.6)*core*1.4;
  gl_FragColor = vec4(c*m*uI*6.0, 0.0);
}
`;

export const SLIT_FS = /* glsl */ `
uniform float uT; uniform float uI;
varying vec2 vUv;
${NOISE}
void main(){
  float e = 1.0 - smoothstep(0.2, 0.5, abs(vUv.x-0.5));
  float n = 0.75 + 0.25*snoise(vec3(vUv.x*2.0, vUv.y*9.0 - uT*0.5, 0.0));
  float v = smoothstep(0.0, 0.08, vUv.y)*smoothstep(1.0, 0.9, vUv.y);
  gl_FragColor = vec4(vec3(0.78,0.90,1.0)*uI*e*n*v, 0.0);
}
`;
export const SLIT_VS = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }
`;

// floating dust / spores, lit by the same lights; self-defocused sprites
export const MOTE_VS = /* glsl */ `
${COMMON}
attribute vec4 aSeed;
uniform float uDofK; uniform float uFocusD; uniform float uMaxR; uniform float uPxScale;
varying vec3 vCol;
void main(){
  vec3 p = position; float g = aSeed.w; float t = uT;
  float vis = 1.0;
  vec3 drift = vec3(sin(t*0.31+aSeed.x*40.0)*0.22, sin(t*0.23+aSeed.y*40.0)*0.16, sin(t*0.27+aSeed.z*40.0)*0.22);
  if (g > 2.5) {
    float t0 = 11.5 + aSeed.x*2.2; float dt = t - t0;
    p.y -= (0.35 + aSeed.y*0.5)*max(dt,0.0)*max(dt,0.0)*1.4 + max(dt,0.0)*0.1;
    p.x += sin(dt*2.0 + aSeed.z*9.0)*0.04;
    vis = step(0.0, dt)*step(0.02, p.y);
  } else if (g > 1.5) {
    p += drift*0.6 + vec3(0.0, sin(t*0.12 + aSeed.y*6.0)*0.25, 0.0);
  } else {
    p += drift;
  }
  vec3 L = vec3(0.0);
  for (int b=0;b<NB;b++){
    vec3 c = uBC[b]; if (c.r+c.g+c.b < 1e-4) continue;
    vec3 A = uBD[b]; vec3 w = p - uBO[b]; vec3 wp = w - A*dot(w,A);
    float r2 = dot(wp,wp)/(uBP[b].x*uBP[b].x);
    float yM = smoothstep(uBP[b].y, uBP[b].y+0.3, p.y)*(1.0-smoothstep(uBP[b].z-1.0, uBP[b].z, p.y));
    L += c*beamProf(r2)*yM*0.16;
  }
  float zP = zoneOf(p);
  for (int i=0;i<NT;i++){
    if (i >= uNT) break;
    vec3 c = uTC[i]; if (c.r+c.g+c.b < 1e-4) continue;
    if (uTZ[i] < 1.5 && abs(uTZ[i]-zP) > 0.5) continue;
    vec3 d = uTP[i]-p; float d2 = dot(d,d);
    L += c*0.045/(d2+0.2)*max(1.0-d2/60.0, 0.0);
  }
  if (p.z > -0.5) L += uSunCol*0.03 + uAmbSky*0.2;
  vec4 mv = viewMatrix*vec4(p,1.0); float z = max(-mv.z, 0.05);
  float coc = min(uDofK*abs(1.0/z - uFocusD), uMaxR);
  float size = (0.004 + 0.004*aSeed.z)*uPxScale/z;
  float ps = max(size, 1.2) + coc*2.0;
  gl_PointSize = min(ps, 120.0);
  float energy = max(size,1.2)*max(size,1.2)/(ps*ps);
  vCol = L*energy*vis*(0.6+0.8*aSeed.x)*step(0.0, -mv.z - 0.06);
  gl_Position = projectionMatrix*mv;
}
`;
export const MOTE_FS = /* glsl */ `
varying vec3 vCol;
void main(){
  float d = length(gl_PointCoord - 0.5)*2.0;
  float a = smoothstep(1.0, 0.55, d);
  gl_FragColor = vec4(vCol*a, 0.0);
}
`;
