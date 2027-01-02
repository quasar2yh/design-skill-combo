import { NT, NS } from './core.js';

/* ------------------------------------------------------------------ 굽기용 타일 노이즈 */
export const NOISE = /* glsl */`
uvec3 pcg3(uvec3 v){ v=v*1664525u+1013904223u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; return v; }
vec3 h3(ivec2 p, float s){ return vec3(pcg3(uvec3(uint(p.x+4096),uint(p.y+4096),uint(s*17.)+7u))>>8u)/16777216.; }
ivec2 wrapi(ivec2 p, ivec2 per){ return ivec2((p.x%per.x+per.x)%per.x,(p.y%per.y+per.y)%per.y); }
float pn(vec2 x, vec2 per, float s){            // 주기 펄린 노이즈 -1..1
  ivec2 i=ivec2(floor(x)), pr=ivec2(per); vec2 f=fract(x), u=f*f*f*(f*(f*6.-15.)+10.);
  #define GR(o) dot(normalize(h3(wrapi(i+ivec2 o,pr),s).xy*2.-1.+1e-4), f-vec2 o)
  return 1.5*mix(mix(GR((0,0)),GR((1,0)),u.x),mix(GR((0,1)),GR((1,1)),u.x),u.y);
}
// 반복 횟수를 번역기가 미리 알 수 없게 둔다. 그러지 않으면 반복을 모두 펼쳐 번역이 몇 배로 길어진다
int dyn(int n){ return n+int(step(gl_FragCoord.x,-1.)); }
float fbm(vec2 uv, vec2 per, int oct, float s){  // uv 0..1
  float a=.5,r=0.,n=0.; vec2 p=per;
  for(int i=0,N=dyn(oct);i<N;i++){ r+=a*pn(uv*p,p,s+float(i)*3.1); n+=a; a*=.5; p*=2.; }
  return r/n;
}
float ridged(vec2 uv, vec2 per, int oct, float s){
  float a=.5,r=0.,n=0.; vec2 p=per;
  for(int i=0,N=dyn(oct);i<N;i++){ r+=a*(1.-abs(pn(uv*p,p,s+float(i)*3.1))*2.); n+=a; a*=.5; p*=2.; }
  return r/n;
}
vec3 worley(vec2 uv, vec2 per, float s){         // F1, F2, 셀 난수
  vec2 x=uv*per; ivec2 i=ivec2(floor(x)), pr=ivec2(per); vec2 f=fract(x); float a=9.,b=9.,id=0.;
  for(int k=0,K=dyn(9);k<K;k++){ ivec2 o=ivec2(k%3,k/3)-1; vec3 h=h3(wrapi(i+o,pr),s); vec2 d=vec2(o)+.15+.7*h.xy-f; float q=dot(d,d); if(q<a){b=a;a=q;id=h.z;} else if(q<b) b=q; }
  return vec3(sqrt(a),sqrt(b),id);
}
`;

/* ------------------------------------------------------------------ 실시간 조명 */
export const LIGHT = /* glsl */`
#define NT ${NT}
#define NS ${NS}
#define PI 3.14159265
precision highp float; precision highp int; precision highp sampler2DShadow;
uniform float uT; uniform vec3 uCam;
uniform vec4 uTorch[NT]; uniform int uTorchN; uniform vec3 uTorchCol;
uniform vec4 uShA[NS]; uniform int uShN; uniform sampler2DShadow tTorchSh;
uniform vec3 uSunDir, uSunCol; uniform float uSunIn; uniform mat4 uSunMat; uniform sampler2DShadow tSunSh;
uniform sampler2D tGobo; uniform vec4 uGoboX, uGoboY;
uniform vec3 uAmbUp, uAmbDn, uInAmb; uniform vec4 uBounce; uniform vec3 uBounceCol; uniform vec4 uPortal;
uniform vec4 uFog; uniform vec3 uFogC0, uFogC1; uniform float uDoorZ;
uniform sampler2D tNoise, tStone, tMacro;

struct Surf { vec3 P, N, V, alb, trans; float rough, metal, ao, cav; };
float sat(float x){ return clamp(x,0.,1.); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }

float ggx(vec3 N, vec3 V, vec3 L, float NoV, float NoL, float a){
  vec3 H=normalize(V+L); float NoH=sat(dot(N,H)); float a2=a*a; float d=(NoH*a2-NoH)*NoH+1.;
  return a2/(PI*d*d) * .5/mix(2.*NoL*NoV, NoL+NoV, a);
}
vec3 F0of(Surf s){ return mix(vec3(.04), s.alb, s.metal); }
vec3 brdf(Surf s, vec3 L, float NoV, vec3 F0){
  float nl=dot(s.N,L), NoL=sat(nl);
  vec3 H=normalize(s.V+L); float f=pow(1.-sat(dot(s.V,H)),5.);
  vec3 F=F0+(1.-F0)*f*(1.-s.rough);
  vec3 d=s.alb*(1.-s.metal)/PI;
  vec3 r=vec3(0.);
  if(NoL>0.) r=NoL*(d+F*ggx(s.N,s.V,L,NoV,NoL,max(s.rough*s.rough,.006)));
  r+=s.trans*sat(-nl*.8+.2)/PI;
  return r;
}
float torchShadow(int i, vec3 P, vec3 N){
  vec4 A=uShA[i]; vec3 D=P+N*.02-uTorch[i].xyz; float d=length(D); D/=d;
  vec3 az=vec3(A.x,0.,A.y), ax=vec3(A.y,0.,-A.x);
  float c=dot(D,az); if(c<-.62) return 1.;
  vec2 st=vec2(dot(D,ax),D.y)/(1.+c)/2.05;
  float z=d/9.-.004-.006*d/9.;
  const vec2 K=vec2(1./3.,.5); vec2 o=vec2(float(i%3),float(i/3))*K;
  float r=ign(gl_FragCoord.xy)*6.283; vec2 k=vec2(cos(r),sin(r))*.0032*(.6+.6*d/4.);
  float s=0.;
  #define TS(q) s+=texture(tTorchSh,vec3(clamp(st*.5+.5+(q),.004,.996)*K+o,z))
  TS(k); TS(-k); TS(vec2(-k.y,k.x)*.55); TS(vec2(k.y,-k.x)*.55);
  return mix(1.,s*.25,A.z);
}
float sunShadow(vec3 P, vec3 N){
  vec4 q=uSunMat*vec4(P+N*.03,1.); vec3 c=q.xyz;
  if(c.x<.001||c.y<.001||c.x>.999||c.y>.999||c.z>1.) return 1.;
  float r=ign(gl_FragCoord.xy)*6.283; vec2 k=vec2(cos(r),sin(r))*.0011;
  c.z-=.0016;
  return .25*(texture(tSunSh,vec3(c.xy+k,c.z))+texture(tSunSh,vec3(c.xy-k,c.z))+texture(tSunSh,vec3(c.xy+vec2(-k.y,k.x)*.5,c.z))+texture(tSunSh,vec3(c.xy+vec2(k.y,-k.x)*.5,c.z)));
}
float gobo(vec3 P, float lod){ vec2 g=vec2(dot(P,uGoboX.xyz)+uGoboX.w,dot(P,uGoboY.xyz)+uGoboY.w); return textureLod(tGobo,g,lod).r; }

#ifdef RELIEF
uniform sampler2D tRelief; uniform vec2 uRelSize; uniform float uRelDepth;
vec3 gTL; vec3 gBL; vec3 gNL; vec2 gRuv; float gRh;   // 부조 평면의 접선축(월드)과 현재 높이
float reliefShadow(vec3 L){                             // 높이맵을 빛 쪽으로 걸어가며 가려지는지 본다
  float lz=dot(L,gNL); if(lz<=.02) return lz>-.05?.15:0.;
  vec2 dir=vec2(dot(L,gTL),dot(L,gBL))/uRelSize*uRelDepth/max(lz,.045);
  float s=1.; float j=.5+.5*ign(gl_FragCoord.xy+17.);
  for(int i=1;i<=9;i++){ float k=(float(i)-1.+j)/9.; k*=k; float h=textureLod(tRelief,gRuv+dir*k*(1.-gRh),0.).b; float ray=gRh+k*(1.-gRh); s=min(s,1.-sat((h-ray-.012)*9.)); }
  return s;
}
#endif

vec3 lightAll(Surf s){
  // 물체 가장자리에서는 보간값이 범위를 벗어나 빛이 음수가 될 수 있다(검은 점의 원인)
  s.cav=sat(s.cav); s.ao=sat(s.ao); s.alb=max(s.alb,0.); s.trans=max(s.trans,0.); s.rough=clamp(s.rough,.05,1.);
  float NoV=max(dot(s.N,s.V),.02); vec3 F0=F0of(s); vec3 col=vec3(0.); vec3 dif=s.alb*(1.-s.metal);
  // 횃불
  float fill=0.; int nsh=0;
  for(int i=0;i<NT;i++){
    if(i>=uTorchN) break;
    vec4 T=uTorch[i]; vec3 D=T.xyz-s.P; float d2=dot(D,D); if(d2>64.) continue;
    float d=sqrt(d2); vec3 L=D/d; float w=sat(1.-d2*d2/4096.); w*=w;
    fill+=T.w*w/(1.2+d2*.55);
    float att=T.w*w/(d2+.15);
    float nl=dot(s.N,L); if(nl<=0. && dot(s.trans,s.trans)==0.) continue;
    float sh=1.;
    if(i<uShN && att*max(nl,.2)>.003) sh=torchShadow(i,s.P,s.N); // 거의 닿지 않는 불빛은 그림자를 찾지 않는다
    #ifdef RELIEF
    if(att>.06 && nsh<3){ sh*=reliefShadow(L); nsh++; }
    #endif
    col+=uTorchCol*att*sh*s.cav*brdf(s,L,NoV,F0);
  }
  col+=uTorchCol*fill*.030*s.ao*(dif+F0*.25)*(.75+.25*s.N.y);
  // 태양 또는 천장 구멍의 빛
  if(uSunCol.r>0. && s.P.z>uSunIn){
    float nl=dot(s.N,uSunDir);
    if(nl>0.||dot(s.trans,s.trans)>0.){ float g=gobo(s.P,2.); if(g>.004) col+=uSunCol*g*sunShadow(s.P,s.N)*s.cav*brdf(s,uSunDir,NoV,F0); }
  }
  // 빛기둥이 바닥에서 튀어 오른 차가운 간접광
  if(uBounce.w>0.){ vec3 D=uBounce.xyz-s.P; float d2=dot(D,D); vec3 L=D/sqrt(d2); col+=uBounceCol*uBounce.w/(3.+d2)*(sat(dot(s.N,L)*.6+.4))*s.ao*(dif+F0*.4); }
  // 열리는 문틈으로 새어 나온 빛
  if(uPortal.w>0. && s.P.z>uDoorZ){
    vec3 Lp=vec3(.06,2.3,uDoorZ-3.4); vec3 D=Lp-s.P; float d2=dot(D,D); vec3 L=D/sqrt(d2);
    float k=(uDoorZ-s.P.z)/(Lp.z-s.P.z); vec3 X=mix(s.P,Lp,k);
    float m=smoothstep(uPortal.x+.05,uPortal.x-.05-.02,abs(X.x))*smoothstep(2.62,2.4,X.y)*step(.0,X.y+.3);
    col+=uPortal.w*vec3(.62,.80,1.)*m/(6.+d2*.35)*s.cav*brdf(s,L,NoV,F0)*14.;
  }
  // 환경광
  float in_=s.P.z<-.3?exp((s.P.z+.3)*.34)*(.14+.86*sat(s.N.z*.55+.40)):1.; // 입구로 스며든 낮빛
  vec3 amb=mix(uAmbDn,uAmbUp,s.N.y*.5+.5)*in_+uInAmb;
  col+=amb*s.ao*(dif+F0*.35+s.trans*.13);
  return max(col,0.);
}
vec3 fogged(vec3 c, vec3 P){                             // 밀림의 습한 안개(입구 바깥쪽 구간에만)
  if(uFog.x<=0.) return c;
  vec3 r=P-uCam; float d=length(r); vec3 rd=r/d;
  float f=P.z<0.?sat(uCam.z/max(uCam.z-P.z,1e-3)):1.;
  d*=f; float b=uFog.y; float e=b*rd.y*d; float k=uFog.x*exp(-b*(uCam.y-uFog.z))*d*(abs(e)<1e-3?1.:(1.-exp(-e))/e);
  float T=exp(-max(k,0.)); float s=pow(sat(dot(rd,uSunDir)*.5+.5),3.);
  vec3 fc=mix(uFogC0,uFogC1,s)*(.55+.45*smoothstep(-.25,.45,rd.y));
  return c*T+fc*(1.-T);
}
`;

/* 식물과 덩굴이 공유하는 바람 + 카메라가 밀치는 힘 */
export const WIND = /* glsl */`
uniform vec4 uPush;
vec3 wind(vec3 p, float flex, float ph, float t){
  vec3 w=vec3(sin(t*1.1+ph+p.x*.7)+.5*sin(t*2.3+ph*2.1+p.y*1.3), .35*sin(t*1.7+ph*1.7+p.z), cos(t*.9+ph*1.3+p.z*.8)+.5*sin(t*2.9+ph));
  p+=w*flex*.035;
  vec3 d=p-uPush.xyz; d.z*=.55; float q=length(d)+1e-4; float k=smoothstep(uPush.w,0.,q);
  p.xy+=normalize(d.xy+vec2(1e-4,2e-4))*k*k*flex*.55;
  return p;
}
`;
