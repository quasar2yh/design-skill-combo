#define SCALE 1.15
#include "face.glsl"
// 황금 가면. 정규화 단위(얼굴 반폭 1). 재질: 0 금, 1 옥, 2 흑요석, 3 조개, 4 터키석
vec2 U(vec2 a,float d,float m){ return d<a.x? vec2(d,m):a; }
float plate(vec2 c,float r0,float r1,float w0,float w1){ // 깃판(2D): c=(옆,반지름)
  float t=clamp((c.y-r0)/(r1-r0),0.,1.); float w=mix(w0,w1,smoothstep(0.,.75,t))*sqrt(clamp(1.-pow(max(t-.72,0.)/.28,2.2),0.,1.));
  return max(abs(c.x)-w,max(r0-c.y,c.y-r1))*.8; }
vec2 map(vec3 p){
  vec3 q=vec3(abs(p.x),p.yz);
  vec2 r=vec2(1e5,0.);
  // ---- 머리장식: 뒤쪽 긴 깃 / 앞쪽 짧은 깃 ----
  vec2 fp=p.xy-vec2(0.,.20); float fa=atan(fp.x,fp.y), fr=length(fp);
  float bow=-.16*(fr-1.)*(fr-1.); // 살짝 앞으로 휘는 곡면
  { float s=.196; float id=floor((fa+s*.5)/s); float a=mod(fa+s*.5,s)-s*.5;
    if(abs(id)<10.){ float L=2.52-.0062*id*id+.05*mod(id,2.); vec2 c=vec2(sin(a)*fr,cos(a)*fr);
      float pl=plate(c,.90,L,.085,.205); float zz=p.z+.34+.05*mod(id,2.)-bow+.25*c.x*c.x;
      float f=extr(pl,zz,.018)-.014;
      f=min(f,max(length(vec2(c.x,zz-.030))-.022,max(.9-c.y,c.y-L+.06)));          // 중심 심
      float ch=abs(mod(c.y+.75*abs(c.x),.105)-.0525); f=max(f,-max(max(.010-ch,-.01)*-1.+.0,-1.)*0.-1e3); // (자리 유지)
      f+=.010*smoothstep(.014,.004,ch)*step(pl,-.018)*step(.024,abs(c.x));           // 깃가지 새김
      f-=.012*smoothstep(.030,.012,abs(pl+.016));                                      // 테두리 돋움
      r=U(r,f,0.);
      float j=sdEll(vec3(c.x,c.y-L+.215,zz-.028),vec3(.058,.085,.040)); r=U(r,j,1.);
      r=U(r,length(vec2(sdEll(vec3(c.x,c.y-L+.215,0.),vec3(.064,.092,1.)),zz-.032))-.012,0.);
    } }
  { float s=.236; float id=floor((fa+s*.5)/s); float a=mod(fa+s*.5,s)-s*.5;
    if(abs(id)<8.){ float L=1.82-.0052*id*id; vec2 c=vec2(sin(a)*fr,cos(a)*fr);
      float pl=plate(c,.90,L,.090,.178); float zz=p.z+.19-bow*.6+.35*c.x*c.x;
      float f=extr(pl,zz,.020)-.014;
      float ln=abs(abs(c.x)-.060); f+=.011*smoothstep(.013,.004,ln)*step(c.y,L-.20);
      f-=.012*smoothstep(.030,.012,abs(pl+.016));
      r=U(r,f,0.);
      r=U(r,sdSphere(vec3(c.x,c.y-L+.150,zz-.020),.062),4.);
      r=U(r,length(vec2(length(vec2(c.x,c.y-L+.150))-.072,zz-.030))-.014,0.);
    } }
  // ---- 얼굴 ----
  float d=faceMass(p); vec2 fu=faceUpper(p,d,.72,.35); d=fu.x; float m=fu.y>.5?3.:0.;
  // 입술과 이: 입꼬리가 처진 엄숙한 입
  float yc=p.y+.452+.62*q.x*q.x; float mw=.345;
  float op=.052*sqrt(max(1.-pow(q.x/mw,2.),0.));
  d=smin(d,sdEll(q-vec3(0.,-.48,.45),vec3(.47,.27,.21)),.12);
  float lz=.655-.50*q.x*q.x; float tp2=1.-.60*smoothstep(.10,.42,q.x);
  float endc=max(q.x-.385,0.);
  float ulx=.082-.030*exp(-q.x*q.x*260.)+.0*q.x; 
  float li=min(length(vec3(yc-ulx,(q.z-lz)*.72,endc*2.))-.070*tp2, length(vec3(yc+.088,(q.z-lz+.012)*.72,endc*2.))-.074*tp2);
  float hole=max(max(abs(yc)-op,q.x-mw),-(q.z-.34));
  d=smin(d,li,.024); d=smax(d,-hole,.016);
  float tc=.092; float tx=mod(p.x+tc*.5,tc)-tc*.5, ti=floor((p.x+tc*.5)/tc);
  float fang=step(1.5,abs(ti))*step(abs(ti),2.5);
  float te=sdRBox(vec3(tx,yc-.030+.030*fang,p.z-lz+.075),vec3(.0415,.055+.040*fang,.045),.020); te=max(te,abs(p.x)-.31);
  float te2=sdRBox(vec3(tx,yc+.058,p.z-lz+.085),vec3(.0415,.034,.045),.018); te2=max(te2,abs(p.x)-.27);
  float tt=min(te,te2); if(tt<d) m=3.; d=min(d,tt);
  // 턱
  d=smin(d,sdEll(p-vec3(0.,-.86,.36),vec3(.24,.18,.20)),.12);
  // 볼 소용돌이: 파사드의 돌 얼굴과 같은 문양
  { vec2 c=q.xy-vec2(.690,-.400); float cr=length(c), ca=atan(c.y,c.x); float sp=abs(mod(cr-.040*ca/PI,.080)-.040);
    d+=(.016*smoothstep(.020,.006,sp)-.010)*smoothstep(.215,.200,cr); }
  // 관자놀이 계단 무늬
  r=U(r,d,m);
  // 눈동자: 옥 + 흑요석
  float ie=sdEll(q-vec3(.425,.195,.520),vec3(.090,.090,.060)); r=U(r,ie,1.);
  r=U(r,sdEll(q-vec3(.425,.195,.562),vec3(.040,.046,.034)),2.);
  // 미간 보석
  r=U(r,sdEll(p-vec3(0.,.355,.655),vec3(.048,.066,.045)),1.);
  // 턱 장식(옥 라브렛)
  r=U(r,sdCylZ(p-vec3(0.,-.80,.575),.060,.035)-.012,4.);
  r=U(r,sdTorZ(p-vec3(0.,-.80,.590),.078,.016),0.);
  // ---- 이마 관 ----
  { float cz=sqrt(max(1.06-p.x*p.x*.86,0.))*.60-.02; 
    vec3 c=vec3(p.x,p.y-.86-.10*p.x*p.x*-1.,p.z-cz+.10);
    float b=sdRBox(vec3(max(abs(c.x)-.98,0.),c.y,c.z),vec3(.06,.155,.11),.045);
    r=U(r,b,0.);
    r=U(r,length(vec2(abs(c.y)-.150,c.z-.085))-.026+step(1.0,abs(c.x))*.2,0.);
    float s=.176; float cx=mod(p.x+s*.5,s)-s*.5, id=floor((p.x+s*.5)/s);
    if(abs(id)<6.&&abs(id)>1.){ float od=mod(id,2.);
      float cb=od>.5? sdEll(vec3(cx,c.y,c.z-.100),vec3(.056,.082,.050)) : sdRBox(vec3(cx,c.y,c.z-.100),vec3(.050,.072,.028),.014);
      r=U(r,cb,od>.5?1.:4.); }
    for(float k=-1.;k<2.;k+=2.){ float s2=.0585; float bx=mod(p.x+s2*.5,s2)-s2*.5; 
      float gb=sdSphere(vec3(bx,c.y-k*.205,c.z-.075),.024)+step(1.0,abs(c.x))*.2; r=U(r,gb,0.); }
  }
  // ---- 이마의 해 원반 ----
  { vec3 s=p-vec3(0.,.93,.640); float sr=length(s.xy), sa=atan(s.y,s.x);
    float sun=sdCylZ(s,.300,.050)-.020;
    sun=min(sun,sdTorZ(s-vec3(0.,0.,.055),.285,.026));
    sun=min(sun,sdTorZ(s-vec3(0.,0.,.055),.165,.016));
    float sg=PI/8.; float rr=abs(mod(sa+sg*.5,sg)-sg*.5)*sr; 
    sun=min(sun,max(length(vec2(rr,(s.z-.052)))-.016,abs(sr-.222)-.042));
    r=U(r,sun,0.);
    r=U(r,sdEll(s-vec3(0.,0.,.060),vec3(.132,.132,.085)),1.);
    float s3=PI/14.; float ba=mod(sa+s3*.5,s3)-s3*.5; r=U(r,sdSphere(vec3(sin(ba)*sr,cos(ba)*sr-.342,s.z-.030),.030),0.);
  }
  // ---- 귀걸이 원반 + 늘어진 장식 ----
  { vec3 e=q-vec3(1.245,.02,.130); e.xz=rot(-.22)*e.xz; float er=length(e.xy), ea=atan(e.y,e.x);
    float ef=sdCylZ(e,.335,.060)-.022;
    ef=min(ef,sdTorZ(e-vec3(0.,0.,.075),.330,.030)); ef=min(ef,sdTorZ(e-vec3(0.,0.,.075),.205,.020));
    r=U(r,ef,0.);
    float s4=PI/12.; float ba=mod(ea+s4*.5,s4)-s4*.5; r=U(r,sdSphere(vec3(sin(ba)*er,cos(ba)*er-.268,e.z-.078),.027),0.);
    r=U(r,sdCylZ(e-vec3(0.,0.,.06),.185,.030)-.01,4.);
    r=U(r,sdEll(e-vec3(0.,0.,.100),vec3(.105,.105,.070)),1.);
    for(int i=-1;i<=1;i++){ float u=float(i); vec3 g=e-vec3(u*.165,-.46-.05*(1.-abs(u)),.02);
      r=U(r,sdCaps(g,vec3(0.,.10,0.),vec3(0.,.04,0.),.030),0.);
      r=U(r,sdEll(g-vec3(0.,-.065,0.),vec3(.056,.115,.050)),mod(u+2.,2.)>.5?1.:0.);
      r=U(r,sdCone2(g,vec3(0.,-.20,0.),vec3(0.,-.31,0.),.046,.014),0.); }
  }
  // ---- 목걸이: 구슬 줄 ----
  { vec2 c=p.xy-vec2(0.,-.18); float a=atan(c.x,-c.y), cr=length(c);
    for(int k=0;k<4;k++){ float fk=float(k); float R=1.02+fk*.165; float n=fk<3.?.0775:.095; float s=n*2.06/R; float id=floor((a+s*.5)/s); float aa=mod(a+s*.5,s)-s*.5;
      float zz=p.z-.34+.15*fk+.55*a*a*.45; 
      float lim=step(1.18-.03*fk,abs(a))*.3; 
      float bd=fk<2.5? sdSphere(vec3(sin(aa)*cr,cos(aa)*cr-R,zz),n*.98)
                     : sdEll(vec3(sin(aa)*cr,cos(aa)*cr-R-.055,zz),vec3(.082,.170,.060));
      float mt= fk<.5?0.: fk<1.5?(mod(id,3.)<.5?0.:1.): fk<2.5?0.:(mod(id,2.)<.5?4.:0.);
      r=U(r,bd+lim,mt);
      if(fk<2.5) r=U(r,length(vec2(cr-R,zz))-.030+lim,0.); }
  }
  // 받침 뒤판
  r=U(r,sdRBox(p-vec3(0.,-.55,-.30),vec3(.80,.95,.16),.1),0.);
  return vec2(r.x*.80,r.y);
}
