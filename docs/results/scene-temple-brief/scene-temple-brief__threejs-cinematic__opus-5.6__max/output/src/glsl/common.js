// 햇살이 닿을 자리를 먼저 정하고(월드 좌표, 반지름), 해 방향으로 바닥면에 투영해 나뭇잎 구멍으로 쓴다.
export const SUN = [0.62, 0.62, 0.42];
const SPOTS = [[2.5, 7.3, 2.7, 1.5], [3.2, 4.7, 2.2, 1.15], [-0.15, 5.4, 3.8, 1.0], [-2.3, 7.4, 2.8, 0.9], [0.2, 8.5, 2.4, 1.35], [-7.6, 8.9, 0.8, 1.7], [7.3, 8.6, 0.7, 1.8], [0.8, 11.0, 0.0, 1.9], [1.1, 0, 7.0, 1.1], [1.3, 0, 9.4, 0.9], [-1.0, 0, 11.0, 1.0], [3.8, 0.6, 7.6, 1.1], [-4.6, 1.2, 9.4, 1.2], [5.6, 1.5, 5.0, 1.3], [0.9, 0, 12.8, 0.8], [-3.2, 0.5, 12.2, 0.9], [1.85, 1.3, 1.9, 0.75]];
const SP = SPOTS.map(([x, y, z, r]) => `vec3(${(x - y * SUN[0] / SUN[1]).toFixed(3)},${(z - y * SUN[2] / SUN[1]).toFixed(3)},${r.toFixed(3)})`);
export const CANOPY = { size: 768, frag: /* glsl */`precision highp float; precision highp int; varying vec2 vUv; uniform sampler2D tNoise;
const vec3 SPOT[${SP.length}]=vec3[${SP.length}](${SP.join(',')});
void main(){ vec2 q=vec2(-19.5,-10.5)+vUv*vec2(26.5,25.5); float a=textureLod(tNoise,q*.115+.31,1.).g, b=textureLod(tNoise,q*.33,1.5).r; vec2 w=q+(vec2(a,b)-.5)*1.1; float o=0.; for(int i=0;i<${SP.length};i++){ vec2 d=(w-SPOT[i].xy)/SPOT[i].z; o=max(o,1.-dot(d,d)*.62); } vec2 e=min(vUv,1.-vUv); gl_FragColor=vec4(smoothstep(.32,.62,o*(.66+.50*b+.16*a))*step(.004,min(e.x,e.y)),0.,0.,1.); }` };
// 장면 전체가 공유하는 조명 모델. 모든 재질이 같은 빛(하늘, 역광 햇살, 횃불, 천장 구멍 빛, 보물실의 빛기둥)을 쓴다.
export const UNI = /* glsl */`
precision highp float; precision highp int; precision highp sampler2DShadow;
uniform float uT; uniform vec3 uCam; uniform vec2 uRes;
uniform float uSunI, uSkyI, uTorchI, uShaftI, uBeamI, uOpen, uCoolI, uDoorI, uDoorY;
uniform vec3 uSunDir, uTorchPos, uTorchDir, uBeamDir; uniform vec4 uHole; uniform vec3 uLid;
uniform mat4 uSunM, uTorchM, uBeamM;
uniform sampler2DShadow tSunS, tTorchS, tBeamS; uniform sampler2D tNoise, tStone, tMoss, tCanopy;
`;
export const LIB = /* glsl */`
#ifndef DOOR_K
#define DOOR_K 1. // 문 너머 푸른 빛을 받는 정도(석문은 광원 바로 옆이라 줄인다)
#endif
#ifndef SH_N
#define SH_N 6
#endif
#define PI 3.14159265359
#define CANOPY_BOX vec4(-19.5,-10.5,26.5,25.5)
#define sat(x) clamp(x,0.,1.)
#define WATER_Y (-1.55)
// 베이크 값 → E/pi 환산(부호화 배율 x 연출용 증폭)
#define BK_SKY (1.20*1.15)
#define BK_SHAFT .55
#define BK_BEAM (.1019*2.15)
#define BK_OCU 2.5
const vec3 SUNC=vec3(1.,.80,.50), SKYC=vec3(.60,.86,.80), TORCHC=vec3(1.,.62,.315), COOLC=vec3(.20,.62,.66), BEAMC=vec3(1.,.83,.55), SHAFTC=vec3(.72,.90,.86);
float luma(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float h13(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
// ---- 그림자 ----
float shadow4(sampler2DShadow m, vec3 c, float r, float a){ // 회전한 4탭 + 하드웨어 PCF
  if(any(greaterThan(abs(c-.5),vec3(.5)))) return 1.;
  float s=0.; float ca=cos(a)*r, sa=sin(a)*r; mat2 R=mat2(ca,sa,-sa,ca);
  for(int i=0;i<SH_N;i++){ float fi=float(i); float t=fi*2.39996, q=sqrt((fi+.5)/float(SH_N)); s+=textureLod(m,vec3(c.xy+R*(vec2(cos(t),sin(t))*q),c.z),0.); }
  return s/float(SH_N); }
// 나뭇잎 사이로 새는 빛: 해 방향으로 투영한 얼룩(로드할 때 한 장으로 구워 둔 tCanopy를 읽는다)
float canopy(vec3 P){ vec2 q=(P-uSunDir*(P.y/uSunDir.y)).xz; q+=.07*vec2(sin(uT*.5+q.y*.5),cos(uT*.43+q.x*.5)); return textureLod(tCanopy,(q-CANOPY_BOX.xy)/CANOPY_BOX.zw,0.).r; }
// ---- 보물실 빛기둥: 둥근 구멍 - 미끄러지는 돌뚜껑 ----
vec2 beamQ(vec3 P){ return P.xz+uBeamDir.xz*((uHole.y-P.y)/uBeamDir.y)-uHole.xz; }
float beamCookie(vec3 P){ float h=uHole.y-P.y; if(h<0.) return 0.; vec2 q=beamQ(P); float soft=.030+.0075*h;
  float a=atan(q.y,q.x); float R=uHole.w*(1.+.035*sin(a*5.+1.)+.022*sin(a*11.)); float d=length(q); if(d>R+soft) return 0.; float o=smoothstep(R+soft,R-soft,d); float l=length(q-uLid.xy);
  vec2 w=q+.03*vec2(sin(uT*.8+q.y*3.),cos(uT*.66+q.x*3.)); float lf=textureLod(tNoise,w*.17+.13,1.6).r*.6+textureLod(tNoise,w*.41+.52,1.6).g*.4; // 구멍 위로 드리운 나뭇잎
  o*=mix(1.,smoothstep(.34,.52,lf),smoothstep(.30,1.05,d/R)*.9);
  return o*smoothstep(uLid.z-soft,uLid.z+soft,l); }
// ---- 회랑 천장 구멍으로 떨어지는 빛 ----
float shaftCookie(vec3 P){ vec2 q=P.xz-vec2(.62,-10.7)+vec2(.10,-.05)*(P.y-4.); float a=atan(q.y,q.x); return smoothstep(.60,.36,length(q*vec2(1.,.72))*(1.+.13*sin(a*3.+.6)+.07*sin(a*7.)))*smoothstep(4.4,3.6,P.y); }
// ---- 하늘(정글 안개) ----
vec3 fogSky(vec3 d){ float s=max(dot(d,uSunDir),0.); vec3 c=mix(vec3(.050,.085,.072),vec3(.30,.40,.355),smoothstep(-.12,.62,d.y)); c+=vec3(1.,.80,.50)*(.30*s*s*s+.95*pow(s,14.)+2.2*pow(s,90.)); return c*uSkyI; }
vec3 skyRefl(vec3 r){ float t=smoothstep(.05,.85,r.y+.25*r.z); return mix(vec3(.030,.050,.040),vec3(.62,.80,.74),t*t)*uSkyI+SUNC*pow(max(dot(r,uSunDir),0.),40.)*uSkyI*1.5; }
// 물에 비쳐 일렁이는 빛그물
vec3 causticC(vec2 p){ float a=textureLod(tNoise,p*.33+vec2(uT*.021,uT*.013),0.).g, b=textureLod(tNoise,p*.33*1.13+vec2(-uT*.017,uT*.019)+.5,0.).g; float k=1.-abs(a-b)*3.2; return vec3(pow(max(k,0.),7.)); }
// 사각 발광면(문 너머의 빛)이 주는 조도
float rectE(vec3 P,vec3 N,vec3 C,vec2 h,float face){ vec3 q=vec3(clamp(P.xy,C.xy-h,C.xy+h),C.z); vec3 L=mix(q,C,.5)-P; float d2=dot(L,L)+.05; L*=inversesqrt(d2); float A=4.*h.x*h.y; return A*sat(dot(N,L)*.75+.25)*sat(-L.z*face)/(PI*d2+A); }
`;
export const LIGHT = /* glsl */`
struct Surf { vec3 P,N,V,alb; float rough,metal,ao,thin; vec4 bake; };
vec3 gSpec; // 마지막 정반사 누적
void addL(Surf s, vec3 L, vec3 Li, vec3 F0, inout vec3 dif, inout vec3 spe){
  float nl=dot(s.N,L); float w=sat(nl); dif+=Li*(vec3(w)+s.thin*sat(-nl*.8+.15)*vec3(1.7,1.45,.45));
  if(w>0.){ vec3 H=normalize(L+s.V); float nh=sat(dot(s.N,H)), nv=max(dot(s.N,s.V),.02), vh=sat(dot(s.V,H)); float a=max(s.rough*s.rough,.006), a2=a*a; float d=nh*nh*(a2-1.)+1.; float D=a2/(PI*d*d); float k=a*.5; float G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.); vec3 F=F0+(1.-F0)*pow(1.-vh,5.); spe+=Li*w*min(D*G,40.)*F; } }
#if ZONE==2
uniform samplerCube tProbe; uniform float uProbeI;
vec3 probe(vec3 P, vec3 R, float rough){ // 섬 위에서 찍은 환경을 돔 크기에 맞춰 시차 보정
  vec3 c=vec3(0.,.55,-31.2); vec3 o=P-vec3(-1.3,-1.,-29.8); float b=dot(o,R), q=dot(o,o)-8.9*8.9; float t=-b+sqrt(max(b*b-q,0.)); vec3 d=P+R*t-c; d.x=-d.x; return textureLod(tProbe,d,.6+rough*6.4).rgb; }
// 금에 비치는 빛기둥: 반사 광선이 기둥 축에 가까이 지날수록 밝은 세로줄이 선다
vec3 beamRefl(vec3 P, vec3 R, float rough){ vec3 A=uHole.xyz, b=uBeamDir, oc=P-A; float bd=dot(b,R), bo=dot(b,oc), a=max(1.-bd*bd,.03), t=max(-(dot(oc,R)-bo*bd)/a,0.); vec3 q=oc+R*t; float d2=max(dot(q,q)-pow(dot(q,b),2.),0.), w=1.1+rough*1.6;
  return BEAMC*uBeamI*uOpen*.020*exp(-d2*1.3/(w*w))*smoothstep(.1,2.2,t)*smoothstep(WATER_Y-.4,WATER_Y+.6,q.y+A.y)/sqrt(a); }
#endif
vec3 shade(Surf s){
  vec3 dif=vec3(0), spe=vec3(0), amb=vec3(0), asp=vec3(0); vec3 F0=mix(vec3(.04),s.alb,s.metal); vec3 R=reflect(-s.V,s.N); float rn=ign(gl_FragCoord.xy)*6.2831; float nv=sat(dot(s.N,s.V));
  vec3 Fr=F0+(max(vec3(1.-s.rough),F0)-F0)*pow(1.-nv,5.);
#if ZONE==0
  // 바깥: 구워 둔 하늘빛 + 나뭇잎 사이 햇살
  amb+=SKYC*uSkyI*s.bake.x*BK_SKY; asp+=skyRefl(R)*min(s.bake.x*1.6,1.)*mix(1.,.35,s.rough);
  if(uSunI>0.){ float c=canopy(s.P); if(c>0.){ vec4 q=uSunM*vec4(s.P+s.N*.05,1.); addL(s,uSunDir,SUNC*uSunI*c*shadow4(tSunS,q.xyz*.5+.5,.0011,rn),F0,dif,spe); } }
#endif
#if ZONE==1
  amb+=SKYC*uSkyI*s.bake.x*BK_SKY; amb+=SHAFTC*uShaftI*s.bake.y*BK_SHAFT;
  { float c=shaftCookie(s.P); if(c>0.) addL(s,normalize(vec3(.10,1.,.05)),SHAFTC*uShaftI*c*4.2,F0,dif,spe); }
  if(uDoorI>0.){ float y0=-1.02, y1=max(uDoorY,y0+.02); vec3 C=vec3(0.,(y0+y1)*.5,-20.75); vec2 h=vec2(1.2,(y1-y0)*.5); amb+=COOLC*uDoorI*rectE(s.P,s.N,C,h,1.)*2.2*DOOR_K;
    if(R.z<-.02){ vec3 q=s.P+R*((C.z-s.P.z)/R.z); float bl=.06+s.rough*s.rough*1.6*length(q-s.P); vec2 e=(h+bl*.5-abs(q.xy-C.xy))/bl; vec2 cv=min(vec2(1.),2.*h/bl); asp+=COOLC*uDoorI*sat(e.x)*sat(e.y)*cv.x*cv.y*1.25*DOOR_K; } }
#endif
#if ZONE==2
  { float r=s.bake.y; amb+=BEAMC*vec3(1.,mix(r,1.,.52),max(r,.10))*uBeamI*uOpen*s.bake.z*BK_BEAM; // 기둥빛이 돌과 금에 튕긴 빛
    amb+=vec3(.50,.84,.90)*uSkyI*uOpen*s.bake.x*BK_OCU;                                              // 구멍으로 내려오는 하늘빛
    amb+=mix(COOLC,vec3(.34,.56,.60),.4)*uCoolI*(s.bake.x/(1.+14.*s.bake.x)*.62+.017*s.bake.w*(.7+.3*s.N.y)); }                                  // 어둠 속의 옅은 청록
  if(uBeamI*uOpen>0.){ float c=beamCookie(s.P); if(c>0.){ vec4 q=uBeamM*vec4(s.P+s.N*.018,1.); addL(s,uBeamDir,BEAMC*uBeamI*c*shadow4(tBeamS,q.xyz*.5+.5,.0022,rn),F0,dif,spe); } }
  if(uOpen>0.){ vec3 q=s.P-vec3(-1.3,0.,-29.8); float w=smoothstep(WATER_Y,WATER_Y+.4,s.P.y)*exp(-(s.P.y-WATER_Y)*.20); vec2 cu=vec2(atan(q.z,q.x)*7.,s.P.y*1.1); amb+=vec3(1.,.80,.46)*causticC(mix(cu,s.P.xz*1.1,step(.6,s.N.y)))*w*uBeamI*uOpen*.0105*(.35+.65*sat(-s.N.y*.5+.8)); }
  asp+=(probe(s.P,R,s.rough)*mix(vec3(.030,.055,.060)*uCoolI,vec3(1.),uOpen)+beamRefl(s.P,R,s.rough))*mix(1.,s.bake.w,.6)*uProbeI;
#endif
  if(uTorchI>0.){ vec3 L=uTorchPos-s.P; float d2=dot(L,L); L*=inversesqrt(d2); float cone=smoothstep(.10,.55,dot(-L,uTorchDir)); float at=uTorchI/(d2+.55)*cone;
    if(at>.002){ vec4 q=uTorchM*vec4(s.P+s.N*.022,1.); vec3 c=q.xyz/q.w*.5+.5; addL(s,L,TORCHC*at*shadow4(tTorchS,c,.0042,rn),F0,dif,spe); }
    // 통로 안에서 한 번 튕긴 횃불빛
    vec3 B=uTorchPos+uTorchDir*1.5+vec3(0.,-.5,0.)-s.P; float b2=dot(B,B); amb+=TORCHC*vec3(1.,.82,.62)*uTorchI*.085/(b2*.55+1.)*(.55+.45*dot(s.N,B*inversesqrt(b2)))*(ZONE==0?.16:1.); }
  vec3 aoc=mix(vec3(s.ao),pow(vec3(max(s.ao,1e-4)),1.2-.6*sat(s.alb)),.6);
  vec3 kd=s.alb*(1.-s.metal)/PI; vec3 c=kd*(dif*mix(1.,s.ao,.55)+amb*aoc*PI*.9);
  if(s.metal>.5) c+=F0*amb*aoc*.16; // 거친 금속의 넓은 반사 보정
  gSpec=spe*mix(1.,s.ao,.5)+(asp+amb*.10*(1.-s.rough))*Fr*s.ao; 
  return c+gSpec; }
// ---- 안개 ----
vec3 applyFog(vec3 c, vec3 P){
#if ZONE==2
  if(P.y<WATER_Y){ float dp=(WATER_Y-P.y)*(1.+length(uCam-P)/max(uCam.y-WATER_Y,.15)*.55); c*=exp(-dp*vec3(1.9,.62,.55)); c+=(COOLC*uCoolI*.004+vec3(.012,.040,.036)*uOpen*uBeamI*.030)*(1.-exp(-dp*.9)); }
#endif
 vec3 d=P-uCam; float Ln=length(d); d/=Ln; float z0=.4; float Le=uCam.z>z0?(P.z<z0?Ln*(uCam.z-z0)/(uCam.z-P.z):Ln):0.;
  if(Le>0.){ float hy=.5*(uCam.y+P.y); float de=.019*exp(-max(hy,0.)*.07)+.020*exp(-max(hy,0.)*.9); float n=textureLod(tNoise,vec2(P.x*.035+uT*.012,P.z*.05+P.y*.03),1.).r; float f=1.-exp(-pow(Le*de*(.65+.75*n),1.22)); c=mix(c,fogSky(d)*(.55+.45*smoothstep(0.,22.,Le)),f); }
  float Li=Ln-Le; if(Li>0.){ float k=1.-exp(-Li*(P.z<-21.?.013:.012)); vec3 g=vec3(0);
#if ZONE==2
    g=COOLC*uCoolI*.06+vec3(.58,.76,.72)*uBeamI*uOpen*.0078;
#else
    g=SKYC*uSkyI*.05*exp(min(P.z,0.)*.35)+TORCHC*uTorchI*.0016+COOLC*uDoorI*.10*smoothstep(-12.,-20.,P.z);
#endif
    c=mix(c,g,k); }
  return min(c,vec3(60.)); }
`;
// 돌 재질: base 색을 구역별로 다르게, 이끼/지의류/물자국/줄눈
export const STONE_FN = /* glsl */`
struct Mat { vec3 alb; float rough; vec3 n; float h; };
// s: 돌 텍스처(합성), ms: 이끼 텍스처, joint: 줄눈 근접도 0..1, up: 법선 y, seed
void stoneMat(vec3 P, vec3 N, vec4 s, vec4 s2, vec4 ms, float joint, float tint, float tint2, out vec3 alb, out float rough, out vec2 slope, out float cav){
  vec4 m1=texture2D(tNoise,vec2(P.x+P.z,P.y*.9+P.z*.35)*.11+tint*.37); vec4 m2=texture2D(tNoise,vec2(P.x-P.z*.8,P.y+P.x*.3)*.37+.2);
  float h=s.r*.75+s2.r*.25; cav=smoothstep(.20,.62,h); slope=(s.gb*2.-1.)*1.05+(s2.gb*2.-1.)*.55;
  float fine=mix(s.a,s2.a,.5);
#if ZONE==0
  vec3 a=mix(vec3(.115,.105,.082),vec3(.235,.215,.172),sat(m1.g*1.2-.1+.25*(tint-.5))); a*=mix(.62,1.12,cav)*(.72+.56*fine); a=mix(a,a*vec3(1.16,.98,.78),tint2*.6);
  // 검은 조류 물자국, 지의류
  float st=smoothstep(.42,.74,texture2D(tNoise,vec2((P.x+P.z)*.16,P.y*.055)).a*.75+m1.r*.35)*sat(1.15-N.y); a=mix(a,vec3(.022,.025,.019)*(.8+.5*fine),st*.80);
  float li=m2.b*smoothstep(.48,.66,m1.g); a=mix(a,mix(vec3(.30,.33,.25),vec3(.34,.24,.10),step(.72,tint2)),li*.62*cav);
  float inn=smoothstep(2.7,1.0,P.z)*smoothstep(3.4,2.4,abs(P.x)); a=mix(a,mix(vec3(.150,.128,.098),vec3(.300,.250,.182),sat(m1.g*1.2-.1))*mix(.50,1.12,cav)*(.66+.68*fine)*(1.-.45*st),inn); 
  float wet=(smoothstep(.50,.80,m1.r+.25*st)*.9+smoothstep(.5,-.1,P.y)*.5)*(1.-.4*inn); 
  float mo=sat(N.y*.75+.18)*1.15+joint*.75+(m1.r-.5)*1.7+(m2.g-.5)*.9-.52+smoothstep(2.2,-.2,P.y)*.42-.25*cav+.25*(1.-h)-inn*.75;
#endif
#if ZONE==1
  float dz=smoothstep(-1.,-9.,P.z); vec3 a=mix(vec3(.150,.128,.098),vec3(.315,.262,.190),sat(m1.g*1.15-.05+.30*(tint-.5))); a*=mix(.58,1.10,cav)*(.70+.60*fine); a=mix(a,a*vec3(1.14,.95,.74),tint2*.55);
  float st=smoothstep(.50,.78,texture2D(tNoise,vec2((P.x+P.z)*.20,P.y*.06+.4)).a*.8+m1.r*.30)*sat(1.1-abs(N.y)); a=mix(a,a*vec3(.26,.27,.24),st*.85);
  a=mix(a,vec3(.40,.38,.32),smoothstep(.70,.86,m2.r)*smoothstep(.55,.7,m1.g)*.45*(1.-st)); a*=mix(1.,.55,smoothstep(1.6,3.2,P.y-max(-1.02,0.)));
  float wet=smoothstep(.56,.80,m1.r+.2*st)*.85; 
  float mo=sat(N.y*.7+.15)+joint*.55+(m1.r-.5)*1.6+(m2.g-.5)*.9-.78-dz*.72-.2*cav+.55*smoothstep(1.7,.4,length((P.xz-vec2(.9,-10.7))*vec2(1.,.7)));
#endif
#if ZONE==2
  vec3 a=mix(vec3(.190,.168,.132),vec3(.36,.315,.245),sat(m1.g*1.2-.08+.30*(tint-.5))); a*=mix(.58,1.10,cav)*(.70+.60*fine); a=mix(a,a*vec3(1.12,.95,.76),tint2*.5);
  float st=smoothstep(.47,.74,texture2D(tNoise,vec2(atan(P.z+29.8,P.x+1.3)*.62,P.y*.045)).a*.8+m1.r*.32)*sat(1.15-N.y); a=mix(a,a*vec3(.22,.25,.21),st*.85);
  float wl=smoothstep(.75,.0,P.y-WATER_Y+.25*(m1.r-.5)); a=mix(a,vec3(.050,.066,.040)*(.7+.6*fine),wl*.75);
  float wet=smoothstep(.55,.80,m1.r+.2*st)*.8+wl*.9;
  float mo=sat(N.y*.6+.1)+joint*.45+(m1.r-.5)*1.6+(m2.g-.5)*.8-.92+wl*.35+smoothstep(4.,7.5,P.y)*.35-.2*cav; mo*=smoothstep(1.6,3.2,length(P-vec3(0.,0.,-33.1)));
#endif
  // 줄눈: 흙이 낀 어두운 틈
  a*=mix(1.,.30,joint*joint*.9); rough=mix(.94,.74,cav*.5)-.10*(fine-.5); 
  wet=sat(wet); a*=mix(1.,.60,wet); rough=mix(rough,.34+.22*(1.-cav),wet*.85);
  // 이끼: 도톰한 쿠션
  float mk=smoothstep(.02,.34,mo+(ms.r-.5)*.55); vec3 mc=mix(vec3(.018,.030,.006),mix(vec3(.060,.094,.018),vec3(.125,.135,.030),ms.a),ms.r)*(ZONE==0?1.25:.85); mc=mix(mc,mc*vec3(1.35,1.1,.8),smoothstep(.55,.8,m2.r));
  a=mix(a,mc,mk); rough=mix(rough,.93,mk); slope=mix(slope,(ms.gb*2.-1.)*1.5,mk*.9); cav=mix(cav,.35+.65*ms.r,mk);
  alb=a; }
`;
