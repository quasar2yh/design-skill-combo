#define SCALE 1.0
// 벽 부조 패널 2.08 x 1.56 m (4x3 칸), 앞면 +z, 두께 기준면 z=0
float skull2(vec2 p){ p.x=abs(p.x); float d=length((p-vec2(0.,.05))*vec2(1.,1.05))-.135; d=min(d,sdBox2(p-vec2(0.,-.085),vec2(.085,.075))-.02);
  d=max(d,-(length(p-vec2(.058,.035))-.042)); d=max(d,-(length((p-vec2(0.,-.035))*vec2(1.4,1.))-.020)); d=max(d,-max(abs(mod(p.x+.014,.028)-.014)-.004,abs(p.y+.110)-.035)); return d; }
float spiral2(vec2 p,float R,float w){ float r=length(p), a=atan(p.y,p.x); float s=abs(mod(r-w*a/PI*1.0,w*2.)-w)-w*.48; return max(s,r-R); }
float glyph(vec2 p,float id){
  if(id<1.) return skull2(p);
  if(id<2.) return fret(p,.155);
  if(id<3.) return spiral2(p,.165,.030);
  if(id<4.){ float d=1e5; for(int i=0;i<3;i++) d=min(d,sdBox2(p-vec2(0.,-.115+float(i)*.072),vec2(.150,.022))-.006); for(int i=0;i<3;i++) d=min(d,length(p-vec2(float(i-1)*.100,.115))-.034); return d; } // 막대+점 수
  if(id<5.){ float r=length(p), a=atan(p.y,p.x); float d=abs(r-.140)-.016; d=min(d,length(p)-.050); d=min(d,max(abs(mod(a+PI/8.,PI/4.)-PI/8.)*r-.010,abs(r-.095)-.032)); return d; }
  if(id<6.){ vec2 q=vec2(abs(p.x),p.y); float d=abs(length((p-vec2(0.,.01))*vec2(.72,1.25))-.110)-.014; d=min(d,abs(length(p-vec2(0.,.01))-.052)-.012); d=min(d,length(p-vec2(0.,.01))-.022); d=min(d,sdSeg2(q,vec2(.03,-.125),vec2(.10,-.165))-.012); return d; } // 눈
  if(id<7.){ float d=sdBox2(p-vec2(0.,-.060),vec2(.090,.075))-.02; for(int i=0;i<4;i++) d=min(d,sdSeg2(p,vec2(-.075+float(i)*.05,0.),vec2(-.080+float(i)*.053,.135-.02*abs(float(i)-1.5)))-.019); d=min(d,sdSeg2(p,vec2(.085,-.06),vec2(.155,.025))-.019); d=max(d,-(abs(length(p-vec2(0.,-.065))-.040)-.008)); return d; } // 손
  { float d=1e5; vec2 q=p; d=min(d,abs(sdBez2(p,vec2(-.16,-.13),vec2(-.10,.16),vec2(.02,.0)))-.022); d=min(d,abs(sdBez2(p,vec2(.02,.0),vec2(.12,-.16),vec2(.15,.10)))-.022); d=min(d,length(p-vec2(.135,.125))-.045); d=max(d,-(length(p-vec2(.145,.135))-.014)); return d; } // 뱀
}
vec2 map(vec3 p){
  float n1=fbm3(p*2.3+5.), n2=fbm3(p*8.+2.), n3=fbm3(p*26.);
  float base=sdRBox(p-vec3(0.,0.,-.10),vec3(1.04,.78,.10),.025);
  // 테두리
  float fr=-sdBox2(p.xy,vec2(1.04,.78)); base=min(base,extr(abs(fr-.045)-.032,p.z-.0,.040)-.008);
  vec2 g=p.xy/vec2(.49,.49); vec2 id=clamp(floor(g+vec2(2.,1.5)),vec2(0.),vec2(3.,2.)); vec2 c=p.xy-(id-vec2(1.5,1.))*.49;
  float h=hash2(id+vec2(4.,9.));
  float k=mod(id.x*3.+id.y*5.+floor(h*3.),8.);
  // 칸 바탕
  float cart=extr(sdBox2(c,vec2(.165,.165))-.050,p.z-.0,.030)-.010;
  float gl=glyph(c*1.0,k);
  float rel=extr(gl,p.z-.030,.030)-.0055;
  float rec=extr(sdBox2(c,vec2(.160,.160))-.035,p.z-.055,.030);
  cart=smax(cart,-rec,.012); cart=min(cart,rel);
  float d=smin(base,cart,.010);
  // 침식: 아래쪽과 모서리가 더 닳음
  float wear=smoothstep(.25,-.75,p.y)*.6+.4;
  d+=(n1*.060+n2*.020)*wear+n3*.006; float ch=fbm3(p*2.1+17.); d+=smoothstep(.15,.26,ch)*.06;
  d=max(d,-(p.z+.12));
  return vec2(d*.75,0.);
}
