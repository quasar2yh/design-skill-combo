import { LIGHT, NOISE } from './glsl.js';

// 태양 원반의 치수(m): 얼굴 반지름, 구운 정사각형의 폭, 최대 돌출
export const UNIT = 0.116, SPAN = 0.40, HMAX = 0.085;

/* 원반의 높이: 얼굴 + 밧줄 테 + 터키석 고리 + 구슬 고리 */
export const DISC_H = NOISE + /* glsl */`
float g1(float x,float w){ return exp(-x*x/(w*w)); }
float g2(vec2 p,vec2 c,vec2 r){ vec2 q=(p-c)/r; return exp(-dot(q,q)); }
float dome(vec2 p,vec2 c,vec2 r){ vec2 q=(p-c)/r; return sqrt(max(1.-dot(q,q),0.)); }
float S(float a,float b,float x){ return smoothstep(a,b,x); }
void main(){
  vec2 p=(v-.5)*(${(SPAN / UNIT).toFixed(5)}); float r=length(p), a=atan(p.y,p.x); vec2 q=vec2(abs(p.x),p.y); float h=0., m=0.;
  float face=S(1.03,.985,r);
  float f=.20+.50*sqrt(max(1.-r*r*.80,0.));
  // 볼, 눈구멍, 눈썹
  f+=.050*g2(q,vec2(.47,-.27),vec2(.24,.21));
  f-=.105*g2(q,vec2(.345,.045),vec2(.235,.135));
  float yb=.235+.085*cos((q.x-.36)*4.2); f+=.082*g1(q.y-yb,.052)*S(.05,.16,q.x)*S(.78,.60,q.x);
  // 반쯤 감은 눈
  vec2 ec=vec2(.355,.020); float al=1.-pow(abs(q.x-ec.x)/.235,1.9); float eh=.118*sqrt(max(al,0.)); float ey=(q.y-ec.y)/max(eh,.002);
  if(al>0.&&abs(ey)<1.){ f+=.088*sqrt(1.-ey*ey)*sqrt(max(al,0.)); f-=.045*g1(q.y-ec.y+.028-.05*(1.-al)*.6,.013)*S(.0,.25,al); }
  // 코
  float nw=mix(.062,.118,S(.22,-.20,p.y)); float nz=S(.30,.10,p.y)*S(-.292,-.215,p.y)*mix(.07,.235,S(.22,-.19,p.y)); f+=nz*g1(q.x,nw);
  f+=.075*g2(q,vec2(.112,-.192),vec2(.062,.052)); f-=.05*g2(q,vec2(.060,-.262),vec2(.040,.022));
  // 입과 턱
  f+=.075*g2(q,vec2(.085,-.415),vec2(.135,.048))+.088*g2(q,vec2(0.,-.520),vec2(.190,.058)); f-=.085*g1(p.y+.462+.018*cos(p.x*9.),.0135)*S(.30,.18,q.x); f-=.045*g2(q,vec2(.275,-.462),vec2(.038,.034));
  f-=.035*g2(p,vec2(0.,-.330),vec2(.030,.055)); f+=.058*g2(p,vec2(0.,-.745),vec2(.20,.13));
  // 볼의 소용돌이
  { vec2 c=q-vec2(.565,-.33); float ra=length(c), an=atan(c.y,c.x); float sp=abs(fract(ra*13.-an/6.2832)-.5); f-=.016*S(.16,.05,sp)*S(.125,.110,ra)*S(.012,.03,ra); }
  // 이마 띠와 보석
  float bd=q.y-(.560-.20*q.x*q.x); f+=.055*S(-.075,-.060,bd)*S(.088,.072,bd);
  { float id=floor(p.x*9.+.5); vec2 c=vec2(id/9.,.565-.20*(id/9.)*(id/9.)); float R0=abs(id)<.5?.072:.040; if(abs(id)<6.5){ float d=dome(p,c,vec2(R0)); if(d>0.){ f+=.05*d+.01; if(abs(id)<.5||mod(abs(id),2.)<.5) m=max(m,step(.05,d)); } } }
  for(int i=0;i<9;i++){ float an=1.5708+(float(i)-4.)*.20; f+=.050*dome(p,vec2(cos(an),sin(an))*.845,vec2(.050)); }
  h=f*face;
  // 밧줄 테
  float rp=sqrt(max(1.-pow((r-1.085)/.060,2.),0.)); h=max(h,(.20+.13*rp*(.80+.20*sin(a*56.+(r-1.085)*52.)))*step(.001,rp));
  // 터키석 고리
  float rc=(r-1.285)/.118, na=20., fa=abs(fract(a/6.28318*na)-.5)*2.;
  if(abs(rc)<1.25){ float edge=min((1.-fa)*.5*6.28318/na*1.285-.018,(1.-abs(rc))*.118); float cell=S(0.,.016,edge); h=max(h,.235); if(edge>0.){ h=mix(.235,.170+.070*sqrt(max(0.,min(edge*11.,1.))),cell); m=max(m,S(.004,.012,edge)); } }
  // 구슬 고리와 테두리
  float nb=76.; vec2 bq=vec2((fract(a/6.28318*nb)-.5)*6.28318/nb*1.475,r-1.475); float bb=sqrt(max(1.-dot(bq,bq)/(.049*.049),0.)); h=max(h,.13*step(abs(r-1.475),.07)+.11*bb);
  float ro=sqrt(max(1.-pow((r-1.590)/.055,2.),0.)); h=max(h,(.10+.14*ro)*step(.001,ro));
  // 두드려 편 자국과 세월의 흠집
  float ham=fbm(v,vec2(26.),3,3.)*.0065+fbm(v,vec2(9.),3,8.)*.010; vec3 w=worley(v,vec2(34.),5.); ham-=.0055*S(.45,.0,w.x)*step(.4,w.z);
  h+=ham*(1.-m);
  gl_FragColor=vec4(clamp(h*${(UNIT / HMAX).toFixed(5)},0.,1.)*S(1.655,1.63,r), m, 0., 1.); }`;

export const VS_GOLD = /* glsl */`
attribute vec4 aux; centroid varying vec3 vP,vN; centroid varying vec2 vU; centroid varying vec4 vA;
#ifdef DISC
uniform sampler2D tDisc; centroid varying vec3 vT,vB;
#endif
void main(){ vec4 l=vec4(position,1.); vec3 n=normal; vU=uv;
  #ifdef DISC
  l.z+=textureLod(tDisc,uv,0.).b*${HMAX.toFixed(4)}; vA=vec4(1.,.5,0.,0.); vT=mat3(modelMatrix)*vec3(1.,0.,0.); vB=mat3(modelMatrix)*vec3(0.,1.,0.); n=vec3(0.,0.,1.);
  #else
  vA=aux;
  #endif
  #ifdef USE_INSTANCING
  l=instanceMatrix*l; n=mat3(instanceMatrix)*n; vU+=instanceMatrix[3].xz*3.;
  #endif
  vec4 w=modelMatrix*l; vP=w.xyz; vN=mat3(modelMatrix)*n; gl_Position=projectionMatrix*viewMatrix*w; }`;

export const FS_GOLD = LIGHT + /* glsl */`
centroid varying vec3 vP,vN; centroid varying vec2 vU; centroid varying vec4 vA; uniform samplerCube tEnv; uniform float uEnvK; uniform vec3 uCol;
#ifdef DISC
uniform sampler2D tDisc; centroid varying vec3 vT,vB;
#endif
vec3 env(vec3 r, float ro){ // 홀을 담은 큐브맵 + 머리 위 빛기둥이 만드는 큰 광원
  vec3 e=textureLod(tEnv,r,ro*6.5).rgb*uEnvK; float b=dot(r,uSunDir); vec3 s=uSunCol;
  e+=s*(.030*pow(sat(b*.5+.5),3.)+.34*pow(sat(b),mix(70.,9.,ro)));
  float st=textureLod(tNoise,vec2(atan(r.x,r.z)*.35,r.y*.16),0.).r; e+=s*.075*smoothstep(.45,.75,st)*smoothstep(-.1,.5,r.y)*(1.-smoothstep(.5,.95,r.y));
  return e; }
void main(){
  Surf s; s.P=vP; s.V=normalize(uCam-vP); s.N=normalize(vN); if(!gl_FrontFacing) s.N=-s.N; s.trans=vec3(0.); s.metal=1.; s.cav=1.; s.ao=vA.x; float inlay=INLAY;
  #ifdef DISC
  vec4 h=texture(tDisc,vU); vec2 n=h.xy*2.-1.; s.N=normalize(normalize(vT)*n.x+normalize(vB)*n.y+s.N*sqrt(max(1.-dot(n,n),.02))); inlay=smoothstep(.3,.7,h.a);
  vec4 lo=textureLod(tDisc,vU,4.5); s.ao=clamp(.62+(h.z-lo.z)*7.,.12,1.); vec4 d=texture(tStone,vU*9.), e=texture(tStone,vU*2.3);
  #else
  vec4 d=texture(tStone,vU*6.), e=texture(tStone,vU*1.7); s.N=normalize(s.N+(vec3(d.x,d.y,d.z)-.5)*.10);
  #endif
  // 오목한 곳엔 어두운 때, 볼록한 곳은 닳아서 반짝인다
  vec3 gold=vec3(1.0,.635,.20)*uCol; float grime=smoothstep(.75,.25,s.ao)*.75+.20*smoothstep(.55,.75,e.w); s.alb=mix(gold,vec3(.26,.145,.055),grime); s.rough=clamp(.17+.14*(d.z-.5)+.16*smoothstep(.4,.8,e.b)+.32*grime,.08,.8);
  if(inlay>.01){ vec3 tq=mix(vec3(.030,.235,.225),vec3(.085,.40,.35),e.z); tq=mix(tq,vec3(.10,.07,.03),smoothstep(.62,.72,e.w)*.6); s.alb=mix(s.alb,tq,inlay); s.metal=1.-inlay; s.rough=mix(s.rough,.16,inlay); }
  // 가는 살과 구슬처럼 한 픽셀 안에서 휘는 곳은 반사를 넓게 편다
  vec3 dx=dFdx(s.N),dy=dFdy(s.N); { float r2=s.rough*s.rough; s.rough=sqrt(sqrt(r2*r2+min((dot(dx,dx)+dot(dy,dy))*.25,.18))); }
  float NoV=dot(s.N,s.V); NoV=clamp(NoV+.5*fwidth(NoV),.02,1.); vec3 F0=F0of(s); vec3 c=lightAll(s);
  float fr=pow(1.-NoV,5.); vec3 F=F0+(max(vec3(1.-s.rough),F0)-F0)*fr, e0=vec3(0.);
  #ifdef DISC
  e0=env(reflect(-s.V,s.N),s.rough);
  #else
  // 가장자리에서는 반사가 한 픽셀보다 가늘게 눌린다: 픽셀 안 네 곳의 반사를 평균해 점선으로 끊기지 않게 한다
  for(int i=0;i<4;i++){ vec2 o=i==0?vec2(.125,.375):i==1?vec2(-.375,.125):i==2?vec2(-.125,-.375):vec2(.375,-.125); e0+=env(reflect(-s.V,normalize(s.N+dx*o.x+dy*o.y)),s.rough)*.25; }
  #endif
  c+=e0*F*mix(s.ao,1.,.25);
  // 두드린 면에 박힌 작은 거울들: 카메라가 움직이면 하나씩 번쩍인다
  { vec3 q=s.P*520.; vec3 id=floor(q), f=fract(q)-.5; vec3 h=fract(sin(vec3(dot(id,vec3(127.1,311.7,74.7)),dot(id,vec3(269.5,183.3,246.1)),dot(id,vec3(113.5,271.9,124.6))))*43758.5453); vec3 mn=normalize(s.N+(h-.5)*.85); vec3 H=normalize(s.V+uSunDir); float g=smoothstep(.985,.9985,dot(mn,H))*smoothstep(.5,.15,length(f))*step(.70,h.x); c+=uSunCol*vec3(1.1,.80,.38)*g*6.*gobo(s.P,2.)*(1.-inlay)*s.ao; }
  gl_FragColor=vec4(c,1.); }`;

/* 회벽에 그린 벽화: 색, 금박, 벗겨진 자리 */
export const VS_MURAL = `attribute vec4 aux; varying vec3 vP,vN,vL; varying vec2 vU; varying vec4 vA; void main(){ vL=position; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=mat3(modelMatrix)*normal; vU=uv; vA=aux; gl_Position=projectionMatrix*viewMatrix*w; }`;
export const FS_MURAL = LIGHT + /* glsl */`
varying vec3 vP,vN,vL; varying vec2 vU; varying vec4 vA; uniform sampler2D tPaint,tGoldM; uniform vec2 uSize;
void main(){
  Surf s; s.P=vP; s.V=normalize(uCam-vP); vec3 N=normalize(vN); vec3 T=normalize(cross(vec3(0.,1.,0.),N)); s.trans=vec3(0.); s.ao=1.;
  vec2 q=vU*uSize; vec4 d=texture(tStone,q*.55), e=texture(tStone,q*1.9+.3), m=texture(tMacro,q*.19+.15), m2=texture(tMacro,q*.47+.6);
  vec3 paint=pow(texture(tPaint,vU).rgb,vec3(2.2)); float gm=texture(tGoldM,vU).r;
  // 벗겨진 자리: 가장자리는 밝은 석회, 안쪽은 맨돌
  float edge=min(min(vU.x,1.-vU.x)*1.9,min(vU.y,1.-vU.y)); float pe=m.r*.75+m2.r*.35+.10*(e.z-.5)+.16*smoothstep(.10,0.,edge)-.05; float peel=smoothstep(.655,.668,pe), rim=smoothstep(.630,.655,pe)*(1.-peel);
  vec3 bare=mix(vec3(.30,.23,.16),vec3(.46,.37,.27),d.z), lime=vec3(.62,.56,.45);
  paint*=.72+.5*e.z; paint=mix(paint,lime*.8,.10+.20*smoothstep(.45,.75,m2.b)); paint*=mix(1.,.45,smoothstep(.56,.86,m.g));
  float flake=smoothstep(.60,.64,e.w*.6+m2.r*.45); paint=mix(paint,lime*.85,flake*.35);
  s.alb=mix(mix(paint,lime,rim*.85),bare,peel); gm*=(1.-peel)*(1.-rim)*(1.-flake)*smoothstep(.75,.45,m2.b);
  vec2 n=(d.xy*2.-1.)*mix(.35,1.,peel)+(e.xy*2.-1.)*.35;
  s.N=normalize(N+T*n.x+vec3(0.,1.,0.)*n.y); s.metal=gm*.85; s.alb=mix(s.alb,vec3(1.,.72,.30)*(.6+.5*e.z),gm*.55); s.rough=mix(.86,.34,gm); s.cav=(.6+.4*smoothstep(.2,.5,d.z))*mix(1.,.72,peel);
  gl_FragColor=vec4(lightAll(s),1.); }`;
