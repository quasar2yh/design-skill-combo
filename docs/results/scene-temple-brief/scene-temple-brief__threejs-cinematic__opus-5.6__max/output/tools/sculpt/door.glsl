#define SCALE 1.5
// 내려닫히는 석문: 폭 2.5, 높이 2.9(이빨 포함), 아랫변 이빨 끝 y=0, 앞면 +z
vec2 map(vec3 p){
  float n1=fbm3(p*1.6+8.), n2=fbm3(p*5.+3.), n3=fbm3(p*17.+1.);
  vec3 q=vec3(abs(p.x),p.yz);
  float d=sdRBox(p-vec3(0.,1.66,0.),vec3(1.25,1.30,.26),.05);
  vec2 c=p.xy-vec2(0.,1.72); float r=length(c), a=atan(c.y,c.x);
  // 모서리 번개 무늬(계단 나선)
  vec2 k=vec2(abs(c.x)-1.0,abs(c.y)-1.0); float fr=extr(fret(k*vec2(-1.,1.),.155),p.z-.24,.055)-.008; d=smin(d,fr,.012);
  // 해 원반: 겹고리 + 삼각 햇살 + 칸막이 고리
  float ring=extr(abs(r-.93)-.050,p.z-.24,.085)-.014; ring=min(ring,extr(abs(r-.44)-.036,p.z-.24,.095)-.014);
  float n=16.; float s=2.*PI/n; float ra=mod(a+s*.5,s)-s*.5; float tri=abs(ra)*r-.155*(1.-clamp((r-.50)/.36,0.,1.)); tri=max(tri*.8,max(.50-r,r-.86)); ring=min(ring,extr(tri,p.z-.24,.060)-.010);
  ring=min(ring,extr(max(abs(abs(mod(a,s)-s*.5)*r)-.018,abs(r-.80)-.050),p.z-.24,.050)-.008);
  d=smin(d,ring,.016);
  // 한가운데 해골
  vec3 h=vec3(c,p.z-.24); vec3 hq=vec3(abs(h.x),h.yz);
  float sk=sdEll(h-vec3(0.,.07,0.),vec3(.265,.245,.20)); sk=smin(sk,sdRBox(h-vec3(0.,-.155,.0),vec3(.165,.125,.155),.06),.07);
  sk=smin(sk,sdCone2(hq,vec3(.02,.085,.19),vec3(.215,.165,.10),.040,.034),.03);
  sk=smax(sk,-sdEll(hq-vec3(.108,.045,.20),vec3(.078,.072,.12)),.018); sk=smax(sk,-sdCone2(hq,vec3(.026,-.055,.19),vec3(0.,.02,.19),.028,.010),.01);
  sk=smax(sk,-max(.0075-abs(mod(h.x+.021,.042)-.021)*1.-.0+.0,-1.)*1.-1.,.001);
  float teeth=max(abs(h.y+.175)-.075,abs(h.x)-.135); sk=max(sk,-max(max(teeth,.007-0.-(.021-abs(mod(h.x,.042)-.021))*1.-.0),-(h.z-.118))-.0);
  sk=max(sk,-max(max(abs(h.y+.175)-.009,abs(h.x)-.14),-(h.z-.118)));
  d=smin(d,sk,.02);
  // 아랫변: 쐐기 이빨
  float w=.50; float tx=mod(p.x+w*.5,w)-w*.5, id=floor((p.x+w*.5)/w);
  float hgt=.46+.10*hash1(id+3.)-.12*step(.75,hash1(id+9.)); float t=clamp((.44-p.y)/hgt,0.,1.); float kk=mix(1.,.20,t*sqrt(t));
  float th=sdRBox(vec3(tx/kk,p.y-.44+hgt*.5,p.z/mix(1.,.38,t)),vec3(.215,hgt*.5+.03,.20),.05)*.55; th=max(th,abs(p.x)-1.25);
  d=smin(d,th,.03);
  d+=n1*.055+n2*.026+n3*.008; float ch=fbm3(p*1.9+27.); d+=smoothstep(.19,.29,ch)*.07;
  return vec2(d*.72,0.);
}
