// 모든 재질이 같이 쓰는 셰이더 조각: 노이즈, 횃불·햇빛·빛기둥 조명, 출력 클램프
export const COMMON = /* glsl */`
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;
#define PI 3.14159265359
uniform float uT; uniform vec3 uCam; uniform sampler2D uNoise;
float sat(float x){ return clamp(x,0.,1.); }
vec3 sat3(vec3 x){ return clamp(x,0.,1.); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(0.06711056,0.00583715)))); }
float h12(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
vec3 hdr(vec3 c){ c=max(c,vec3(0.)); float l=max(c.r,max(c.g,c.b)); return l>14.? c*(14./l) : c; }   // single-pixel glints may not explode in the MSAA resolve
`;

// ---- direct light with a GGX lobe. alb already carries 1/PI --------------------------------------------
export const BRDF = /* glsl */`
struct Surf { vec3 P, N, V, alb, tr; float r, f0, ao; };
vec3 lit(Surf s, vec3 L, vec3 c){
  float nl=dot(s.N,L);
  vec3 o=(nl>0.?s.alb*nl:s.tr*-nl)*c;
  if(nl>0.){
    vec3 H=normalize(L+s.V); float nh=sat(dot(s.N,H)), vh=sat(dot(s.V,H)), nv=abs(dot(s.N,s.V))+.05;
    float a=s.r*s.r, a2=a*a, d=nh*nh*(a2-1.)+1., k=a*.5;
    float D=a2/(PI*d*d), G=.25/((nl*(1.-k)+k)*(nv*(1.-k)+k)), F=s.f0+(1.-s.f0)*pow(1.-vh,5.);
    float sp=D*G*F*nl; o+=c*(sp/(1.+sp*.12));
  }
  return o;
}`;

// ---- torches: uTL = position + intensity ----------------------------------------------------------------
export const TORCH = /* glsl */`
#define NL 14
#ifndef T_R2
#define T_R2 23.
#endif
uniform vec4 uTL[NL]; uniform int uCnt; uniform vec3 uTCol;
float torchAtt(float d2){ float w=sat(1.-d2*d2*(1./(T_R2*T_R2))); return w*w/(d2+.10); }
`;

// ---- jungle: sun through the canopy. gobo = moving holes between leaves, shadow map = the set itself -----
export const SUN = /* glsl */`
uniform vec3 uSun, uSunCol; uniform mat4 uSunMat; uniform sampler2DShadow uSunMap; uniform sampler2D uGobo; uniform float uJ;
uniform vec3 uGx, uGy; uniform vec2 uG0;                                      // axes across the sun's rays; the one big gap that lights the carved sun
float gobo(vec3 p, float lod){
  vec2 q=vec2(dot(p,uGx),dot(p,uGy)); vec2 w1=vec2(sin(uT*.50),cos(uT*.41))*.07, w2=vec2(cos(uT*.37+1.),sin(uT*.58))*.11;
  float a=textureLod(uGobo,q*.118+w1*.118+vec2(.13,.07),lod).r, b=textureLod(uGobo,q.yx*.071+w2*.07+vec2(.61,.23),lod).g;
  vec2 h=(q-uG0)*vec2(.62,1.); return sat(a*(b*1.0+.95*smoothstep(1.15,.35,length(h))));
}
float sunShadow(vec3 p, float bias){
  vec4 c=uSunMat*vec4(p,1.); vec3 q=c.xyz*.5+.5; if(any(lessThan(q,vec3(.002)))||any(greaterThan(q,vec3(.998)))) return 1.;
  q.z-=bias; return texture(uSunMap,q);
}
float sunShadowSoft(vec3 p, float bias){
  vec4 c=uSunMat*vec4(p,1.); vec3 q=c.xyz*.5+.5; if(any(lessThan(q,vec3(.004)))||any(greaterThan(q,vec3(.996)))) return 1.;
  q.z-=bias; float e=1.25/2048.; return .25*(texture(uSunMap,q+vec3(-e,-e*.4,0.))+texture(uSunMap,q+vec3(e*.4,-e,0.))+texture(uSunMap,q+vec3(e,e*.4,0.))+texture(uSunMap,q+vec3(-e*.4,e,0.)));
}`;

// ---- hall: the cold shaft ---------------------------------------------------------------------------------
export const SHAFT = /* glsl */`
uniform vec3 uShP, uShD, uShC, uShX, uShY; uniform float uShR; uniform sampler2D uShMask; uniform vec4 uPool;
float shaftMask(vec3 p, float lod){ vec3 q=p-uShP; vec2 c=vec2(dot(q,uShX),dot(q,uShY))/uShR; float e=max(abs(c.x),abs(c.y)); if(e>1.25) return 0.; return textureLod(uShMask,c*.4+.5,lod).r; }
`;
// the altar and the sun stand in the shaft: they throw a shadow although nothing in the hall has a shadow map
export const ALTAR = /* glsl */`
uniform vec3 uHallC;
float altarShadow(vec3 P){ vec3 q=P-uHallC; float s=1.; vec2 k=uShD.xz/uShD.y; 
  if(q.y<1.10&&dot(q.xz,q.xz)<6.){ vec2 a=q.xz+k*(1.13-q.y); mat2 R=mat2(.9553,-.2955,.2955,.9553); vec2 b=abs(R*a), m=abs(R*(q.xz+k*(.55-min(q.y,.5)))); float d=min(max(b.x,b.y),q.y<.5?max(m.x,m.y):9.)-.575; s=smoothstep(-.05,.07+.05*(1.-q.y),d); }
  vec3 N=vec3(.9436,.1908,.2706), C=vec3(0.,1.43,0.); float dn=-dot(uShD,N), t=dot(C-q,N)/max(dn,.05); if(t>.012){ vec3 h=q-uShD*t-C; float l=length(h); s*=smoothstep(.155,.155+.02+t*.05,l); }
  return s; }
`;

/** 돌 재질 본체: 삼면 투영 사암 + 얼룩 + 지의류 + 이끼 */
export const STONE = /* glsl */`
uniform sampler2D uStA, uStN, uStM, uMoss;
#ifndef MOSS_TONE
#define MOSS_TONE vec2(.52,.50)
#endif
struct Stone { vec3 alb, N; float r, cav; };
Stone stone(vec3 O, vec3 N, vec4 A, float scale){
  Stone s; vec3 w=abs(N); w=w*w; w*=w; w/=(w.x+w.y+w.z); w=max(w-.03,0.); w/=(w.x+w.y+w.z);
  // triplanar, but an axis without weight costs nothing (explicit gradients keep the branches legal)
  float ms=scale*.37; vec3 dx=dFdx(O), dy=dFdy(O), a=vec3(0.), m=vec3(0.), n=vec3(0.); float h=0.;
  if(w.x>0.){ vec2 u=O.zy*scale+vec2(.13,.37)*floor(O.x), v=O.zy*ms; vec2 gx=dx.zy, gy=dy.zy; vec3 t=textureGrad(uStN,u,gx*scale,gy*scale).xyz; a+=textureGrad(uStA,u,gx*scale,gy*scale).rgb*w.x; m+=textureGrad(uStM,v,gx*ms,gy*ms).rgb*w.x; h+=t.z*w.x; t.xy=(t.xy*2.-1.)*1.5; n+=vec3(N.x,N.y+t.y,N.z+t.x)*w.x; }
  if(w.y>0.){ vec2 u=O.xz*scale, v=O.xz*ms+.3; vec2 gx=dx.xz, gy=dy.xz; vec3 t=textureGrad(uStN,u,gx*scale,gy*scale).xyz; a+=textureGrad(uStA,u,gx*scale,gy*scale).rgb*w.y; m+=textureGrad(uStM,v,gx*ms,gy*ms).rgb*w.y; h+=t.z*w.y; t.xy=(t.xy*2.-1.)*1.5; n+=vec3(N.x+t.x,N.y,N.z+t.y)*w.y; }
  if(w.z>0.){ vec2 u=O.xy*scale+vec2(.41,.23), v=O.xy*ms+.6; vec2 gx=dx.xy, gy=dy.xy; vec3 t=textureGrad(uStN,u,gx*scale,gy*scale).xyz; a+=textureGrad(uStA,u,gx*scale,gy*scale).rgb*w.z; m+=textureGrad(uStM,v,gx*ms,gy*ms).rgb*w.z; h+=t.z*w.z; t.xy=(t.xy*2.-1.)*1.5; n+=vec3(N.x+t.x,N.y+t.y,N.z)*w.z; }
  s.N=normalize(n);
  float crack=smoothstep(.02,.24,m.b); s.cav=smoothstep(.06,.52,h)*mix(.45,1.,crack);
  // sandstone: less yellow than the scan, block-to-block variation, rain stains
  float g=lum(a); a=mix(vec3(g)*vec3(1.05,1.,.92),a,.60);
  a*=mix(vec3(.60,.63,.66),vec3(1.12,1.02,.90),A.y);
  a*=mix(.38,1.12,m.r); a*=mix(.30,1.,s.cav);
  float li=smoothstep(.45,.85,m.g)*smoothstep(.2,.7,A.z+.25); a=mix(a,vec3(.33,.36,.27)*(.5+.7*h),li*.45);   // lichen
  s.r=mix(.86,.72,s.cav);
  // moss: on ledges, in joints, where the block says so
  float up=N.y*.5+.5; vec2 mu=1.45*(w.y>w.x&&w.y>w.z?O.xz:w.x>w.z?O.zy:O.xy); vec3 mw=fwidth(O)*1.45*512.;
  float q=A.z*1.25-.62+up*.46+(1.-A.x)*.28+(1.-s.cav)*.16+(texture(uNoise,O.xz*.21+O.y*.17).r-.5)*.95;
  float mo=smoothstep(.02,.30,q);
  if(mo>.001){ vec4 t=textureLod(uMoss,mu,clamp(log2(length(mw)*.8),0.,7.)); float cover=smoothstep(0.,.55,mo*1.35-t.a*.35+.02);
    vec3 mc=t.rgb*mix(vec3(1.25,1.05,.9),vec3(1.9,1.75,1.1),sat(q*1.2)); mc=mix(vec3(lum(mc))*vec3(1.16,1.02,.62),mc,MOSS_TONE.x)*MOSS_TONE.y;
    a=mix(a,mc,cover*.94); s.r=mix(s.r,.95,cover); s.N=normalize(mix(s.N,normalize(N+(t.rgb-vec3(.12,.25,.03))*.9),cover*.55)); }
  // damp
  a*=mix(1.,.52,A.w); s.r=mix(s.r,.30+.25*(1.-s.cav),A.w);
  s.alb=a; return s;
}`;

export const STONE_VERT = /* glsl */`
in vec4 aMat; uniform vec3 uOff; out vec3 vW, vO, vN; out vec4 vA;
void main(){
  vec4 p=vec4(position,1.); vec3 n=normal;
  #ifdef USE_INSTANCING
  p=instanceMatrix*p; n=mat3(instanceMatrix)*n;
  #endif
  vec4 w=modelMatrix*p; vW=w.xyz; vO=w.xyz-uOff; vN=mat3(modelMatrix)*n; vA=aMat; gl_Position=projectionMatrix*viewMatrix*w;
}`;
