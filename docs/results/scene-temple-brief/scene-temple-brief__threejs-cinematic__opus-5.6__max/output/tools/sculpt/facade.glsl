#define SCALE 4.6
#include "face.glsl"
// 월드 단위(m). z+ 가 바깥(관객 쪽). 바닥 y=0
float mouth2(vec2 p){ // 입 안쪽 단면 (음수=뚫림)
  p.x=abs(p.x);
  vec2 q=vec2(p.x/2.22,(p.y-1.75)/(p.y>1.75?1.92:2.75)); q.y=abs(q.y);
  return (pow(pow(q.x,3.0)+pow(q.y,3.0),1./3.0)-1.)*2.05;
}
float tooth(vec3 p,vec3 a,float w,float h,float dp,float curl){ // 위에서 아래로 나는 이
  p-=a; float t=clamp(-p.y/h,0.,1.); p.z-=curl*t*t;
  float k=mix(1.,.26,t*t);
  vec3 q=vec3(p.x/k,p.y+h*.5,p.z/mix(1.,.45,t));
  return sdRBox(q,vec3(w,h*.5,dp),.3*w)*.55;
}
vec2 map(vec3 p){
  float S=4.6; vec3 f=(p-vec3(0.,1.10*4.6,-.35))/S; vec3 q=vec3(abs(p.x),p.yz);
  float mat=0.;
  float n1=fbm3(p*.9+3.), n2=fbm3(p*2.7+11.), n3=fbm3(p*8.+5.);
  // --- 벽체: 블록 줄눈이 있는 석벽 + 계단식 상부 ---
  float row=floor(p.y/.78), cx=(p.x+.55*mod(row,2.))/1.34, col=floor(cx);
  float blk=hash2(vec2(col,row)+3.);
  vec2 bf=vec2((fract(cx)-.5)*1.34,(fract(p.y/.78)-.5)*.78);
  float jt=-sdBox2(bf,vec2(.67,.39)); // 줄눈까지 거리
  float blkz=(blk-.5)*.16-.07*(1.-smoothstep(.0,.07,jt));
  float wall=sdRBox(p-vec3(0.,3.9,-2.6),vec3(9.6,4.6,2.0),.12)-blkz*step(.0,p.z+1.2);
  wall=min(wall,sdRBox(p-vec3(0.,9.35,-3.1),vec3(7.6,1.7,2.1),.12)-blkz);
  wall=min(wall,sdRBox(p-vec3(0.,11.6,-4.3),vec3(5.2,1.3,2.0),.12)-blkz);
  // 벽 기단과 붙임기둥
  wall=min(wall,sdRBox(p-vec3(0.,.25,-.55),vec3(9.8,.62,.45),.1));
  vec3 pl=vec3(abs(p.x)-7.55,p.y-3.7,p.z+.55);
  float pil=sdRBox(pl,vec3(.62,3.9,.42),.08);
  pil=max(pil,-max(abs(abs(pl.x)-.36)-.045,-(pl.z-.36)));
  float py=mod(pl.y+.5,1.0)-.5; 
  pil=min(pil,max(sdRBox(vec3(pl.x,py,pl.z-.42),vec3(.26,.34,.12),.06),abs(pl.y)-3.45));
  wall=min(wall,pil);
  // --- 얼굴 ---
  float d=faceMass(f)*S;
  vec2 fu=faceUpper(f,d/S,.42,1.); d=fu.x*S; mat=fu.y;
  // --- 머리띠 (문양 블록 프리즈, 벽까지 이어짐) ---
  vec3 h=p-vec3(0.,8.25,0.);
  float inF=step(abs(p.x),4.72);
  float fz=mix(-1.15,0.,inF);
  float band=sdRBox(h-vec3(0.,0.,.55),vec3(4.7,.62,1.25),.14);
  band=min(band,sdRBox(h-vec3(0.,0.,-1.1),vec3(9.4,.60,.95),.1));
  float bx=mod(h.x+.66,1.32)-.66, bid=floor((h.x+.66)/1.32);
  float gl=hash1(bid+7.);
  float cell=sdRBox(vec3(bx,h.y,h.z-1.72-fz*1.05),vec3(.53,.47,.24),.10);
  vec2 cp=vec2(bx,h.y); float cz=h.z-1.84-fz*1.05;
  float carve= gl<.34? fret(cp*vec2(mod(bid,2.)<.5?1.:-1.,1.),.36)
             : gl<.67? abs(abs(length(cp)-.20)-.09)-.035
             : min(abs(length(cp)-.28)-.045,length(cp)-.12);
  cell=max(cell,-max(-carve,-cz));
  if(abs(bid)>6.5|| bid==-5.||bid==6.) cell=1e3; // 빠져나간 블록
  band=min(band,cell);
  band=min(band,sdRBox(h-vec3(0.,.74,.7),vec3(4.9,.14,1.40),.07));
  band=min(band,sdRBox(h-vec3(0.,-.74,.55),vec3(4.8,.12,1.40),.07));
  d=smin(d,band,.10);
  // --- 이마의 해 원반 (황금 가면과 같은 문양) ---
  vec3 s=p-vec3(0.,8.45,2.05); float sr=length(s.xy), sa=atan(s.y,s.x);
  float sun=sdCylZ(s,1.06,.24)-.05;
  sun=max(sun,-(max(abs(sr-.84)-.045,-(s.z-.18))));
  sun=max(sun,-(max(abs(sr-.48)-.035,-(s.z-.18))));
  float ray=abs(mod(sa+PI/12.,PI/6.)-PI/12.)*sr;
  sun=max(sun,-(max(max(abs(ray)-.032,abs(sr-.66)-.115),-(s.z-.19))));
  sun=smin(sun,sdEll(s-vec3(0.,0.,.22),vec3(.35,.35,.19)),.03);
  d=min(d,sun);
  // --- 머리 깃: 일부 부서진 돌깃 ---
  for(int i=0;i<4;i++){ float fi=float(i); float x0=.74+fi*1.25; float hh=1.75-.20*fi;
    float brk=(i==2&&p.x>0.)?1.05:0.; brk+=(i==3&&p.x<0.)?.8:0.; brk+=(i==1&&p.x<0.)?.25:0.;
    vec3 c=q-vec3(x0,9.30+(hh-brk)*.5,.15-.10*fi);
    c.xy=rot(.07*fi)*c.xy;
    float pf=sdRBox(c,vec3(.56,(hh-brk)*.5+.1,.72),.14);
    pf=max(pf,-max(abs(abs(c.x)-.32)-.035,-(c.z-.62)));
    pf=max(pf,-max(abs(c.y-.32+.6*abs(c.x))-.04,-(c.z-.62)));
    d=min(d,pf+n2*.14*step(.1,brk)); }
  // --- 귀 장식 ---
  vec3 e=q-vec3(5.15,5.15,.30);
  float ear=sdRBox(e-vec3(0.,0.,-.35),vec3(1.10,1.65,.80),.14);
  ear=min(ear,sdCylZ(e-vec3(0.,.25,.50),.90,.24)-.05);
  float e2=length(e.xy-vec2(0.,.25));
  ear=max(ear,-max(abs(e2-.66)-.05,-(e.z-.67)));
  ear=smax(ear,-sdSphere(e-vec3(0.,.25,.96),.40),.03);
  ear=min(ear,sdRBox(e-vec3(0.,-1.20,.50),vec3(.36,.36,.22),.06));
  d=min(d,ear);
  // --- 볼 소용돌이 부조 ---
  vec2 c2=q.xy-vec2(3.62,3.05); float cr=length(c2), ca=atan(c2.y,c2.x);
  float spi=abs(mod(cr-.155*ca/PI,.31)-.155)-.055;
  float chz=faceMass(f)*S;
  float vol=max(max(chz-.20,cr-.92),-spi);
  d=smin(d,vol,.05);
  // --- 입술 ---
  float m2=mouth2(p.xy);
  float lz=1.50-.060*p.x*p.x+.22*smoothstep(1.5,3.6,p.y);
  float lr=.40+.13*smoothstep(1.2,3.4,p.y);
  float lip=length(vec2(m2-.36,(p.z-lz)*.72))-lr;
  lip=min(lip,max(abs(m2-.40)-.40,max(p.z-lz,-p.z-1.5)));
  lip=smax(lip,-(length(vec2(m2-.60,(p.z-lz-.34)*.9))-.07),.06);
  d=smin(d,lip,.22);
  // 입가 주름
  float fold=abs(m2-1.02)-.045; d=smax(d,-max(fold,-(chz+.16))-.0,.07);
  d=min(d,wall);
  d=max(d,-(p.y+.5));
  // 입 안을 뚫는다: 안쪽으로 좁아지는 목구멍
  float tz=clamp((-p.z)/3.2,0.,1.); vec2 tp=p.xy; tp.x*=mix(1.,1.30,tz); 
  d=smax(d,-max(mouth2(tp),-(p.z+9.)),.05);
  // --- 이빨 ---
  float th=1e5;
  th=min(th,tooth(p,vec3(-.42,3.98,1.62),.34,1.12,.30,.10));
  th=min(th,tooth(p,vec3( .40,3.98,1.62),.34,1.02,.30,.10));
  th=min(th,tooth(p,vec3( 1.10,3.86,1.55),.30,.66,.28,.08));
  th=min(th,tooth(p,vec3(-1.12,3.86,1.55),.31,1.05,.28,.08));
  th=min(th,tooth(p,vec3(-1.80,3.42,1.46),.36,1.95,.36,.34));
  th=min(th,tooth(p,vec3( 1.80,3.42,1.46),.36,1.72,.36,.34));
  vec3 a=vec3(q.x-1.86,p.y+.2,p.z-1.50); float at=clamp(a.y/1.75,0.,1.); a.x+=.12*at; a.z-=.16*at*at;
  float ak=mix(1.,.24,at*at);
  th=min(th,sdRBox(vec3(a.x/ak,a.y-.72,a.z/mix(1.,.4,at)),vec3(.36,.95,.34),.10)*.55);
  if(th<d) mat=1.5;
  d=smin(d,th,.05);
  // 문턱: 혀처럼 밖으로 흘러나온 닳은 돌
  float tong=sdRBox(p-vec3(0.,-.12,2.1),vec3(1.45-.10*p.z*.5,.22,2.3),.12);
  tong=smax(tong,-sdEll(p-vec3(0.,.26,2.0),vec3(.75,.24,3.4)),.12);
  d=smin(d,tong,.08);
  // --- 침식 ---
  d+=n1*.17+n2*.085+n3*.030;
  float ch=fbm3(p*1.1+40.); d+=smoothstep(.17,.26,ch)*.14;
  return vec2(d*.70,mat);
}
