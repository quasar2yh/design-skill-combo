#define SCALE 1.0
// 해골 얼굴의 수호상. 키 약 2.25m, 정면 +z, 바닥 y=0
float claw(vec3 p,vec3 a,vec3 b,vec3 c,float r){ // 손가락 두 마디 + 발톱
  float d=sdCone2(p,a,b,r,r*.9); d=smin(d,sdCone2(p,b,c,r*.95,r*.25),.012); return d; }
vec2 map(vec3 p){
  vec3 q=vec3(abs(p.x),p.yz); float mat=0.;
  float n1=fbm3(p*3.1+2.), n2=fbm3(p*9.+7.);
  // 다리
  float d=sdCone2(q,vec3(.215,.05,.02),vec3(.205,.80,.0),.150,.170);
  d=min(d,sdRBox(q-vec3(.225,.075,.13),vec3(.155,.085,.26),.04));
  float toe=abs(mod(q.x-.07,.078)-.039); d=max(d,-max(max(.030-toe-.0,.0)>.022?-.01:.01,.0));
  // 무릎 고리
  d=min(d,length(vec2(length(q.xz-vec2(.21,.01))-.165,q.y-.47))-.040);
  d=smin(d,sdEll(q-vec3(.21,.47,.17),vec3(.10,.11,.05)),.03);
  // 허리천
  float kl=sdRBox(p-vec3(0.,.74,.02),vec3(.37,.155,.235),.06);
  kl=max(kl,-(.012-abs(mod(p.x+.04,.08)-.04))-step(.26,-p.z)*9.);
  float fl=sdRBox(p-vec3(0.,.50,.22),vec3(.135,.335,.045),.02);
  fl=max(fl,-max(fret(p.xy-vec2(0.,.42),.088),-(p.z-.245)));
  d=smin(d,min(kl,fl),.015);
  d=smin(d,sdRBox(p-vec3(0.,.91,.0),vec3(.385,.055,.255),.035),.015);
  d=smin(d,sdCylZ(p-vec3(0.,.91,.25),.085,.04)-.01,.01);
  // 갈비뼈 몸통
  float to=sdEll(p-vec3(0.,1.22,-.02),vec3(.345,.36,.235));
  float ry=p.y-.16*q.x+.10*p.z; float rib=abs(mod(ry,.085)-.0425);
  float ribm=smoothstep(.035,.065,q.x)*smoothstep(1.00,1.05,p.y)*(1.-smoothstep(1.40,1.44,p.y))*smoothstep(-.02,.05,p.z);
  to+=ribm*smoothstep(.022,.0,rib)*.045;
  to=smax(to,-sdEll(p-vec3(0.,1.00,.22),vec3(.17,.10,.11)),.04);
  d=smin(d,to,.05);
  // 목/어깨/팔
  d=smin(d,sdCaps(p,vec3(0.,1.45,-.01),vec3(0.,1.68,.02),.13),.06);
  d=smin(d,sdSphere(q-vec3(.395,1.43,-.01),.135),.06);
  float arm=sdCone2(q,vec3(.42,1.42,.0),vec3(.60,1.16,.17),.088,.078);
  arm=smin(arm,sdCone2(q,vec3(.60,1.16,.17),vec3(.475,1.47,.46),.080,.062),.03);
  arm=min(arm,length(vec2(length(q-vec3(.53,1.33,.325))-.075,dot(q-vec3(.53,1.33,.325),normalize(vec3(-.125,.31,.29)))))-.022);
  // 손: 앞으로 치켜든 발톱
  vec3 hc=vec3(.462,1.525,.505);
  arm=smin(arm,sdEll(q-hc,vec3(.088,.095,.052)),.03);
  for(int i=0;i<4;i++){ float u=float(i)-1.5; vec3 a=hc+vec3(u*.043,.070-.012*abs(u),.012);
    arm=smin(arm,claw(q,a,a+vec3(u*.014,.085-.010*abs(u),.050),a+vec3(u*.020,.060,.185),.0235),.008); }
  arm=smin(arm,claw(q,hc+vec3(-.075,-.01,.01),hc+vec3(-.130,.035,.060),hc+vec3(-.125,.020,.160),.024),.01);
  d=smin(d,arm,.025);
  // 가슴 목걸이
  float nk=1e5; for(int i=-3;i<=3;i++){ float a=float(i)*.27; vec3 c=vec3(sin(a)*.27,1.52-cos(a)*.155,.17+.060*cos(a)); nk=min(nk,sdEll(p-c,vec3(.036,.050,.034))); }
  d=smin(d,nk,.008);
  // 해골: 안쪽으로 내려앉은 눈두덩, 깊은 눈구멍, 큰 치열
  vec3 h=p-vec3(0.,1.86,.06); vec3 hq=vec3(abs(h.x),h.yz);
  float sk=sdEll(h-vec3(0.,.070,-.03),vec3(.315,.300,.300));
  sk=smin(sk,sdRBox(h-vec3(0.,-.175,.060),vec3(.205,.150,.205),.085),.09);
  sk=smin(sk,sdEll(hq-vec3(.235,-.040,.150),vec3(.085,.060,.125)),.05);
  sk=smin(sk,sdCone2(hq,vec3(.030,.085,.325),vec3(.265,.215,.165),.050,.046),.04);
  sk=smax(sk,-sdEll(hq-vec3(.132,.050,.330),vec3(.108,.100,.170)),.022);
  sk=smax(sk,-sdCone2(hq,vec3(.034,-.062,.340),vec3(.002,.040,.340),.036,.012),.012);
  sk=smax(sk,-sdEll(hq-vec3(.255,-.150,.150),vec3(.070,.080,.10)),.05); // 꺼진 볼
  // 입: 크게 벌어진 치열
  float gap=sdEll(h-vec3(0.,-.195,.290),vec3(.190,.092,.155));
  sk=smax(sk,-gap,.014);
  float ang=atan(h.x,h.z+.03), tr=length(vec2(h.x,h.z+.03));
  float cell=.168, ta=mod(ang+cell*.5,cell)-cell*.5, tid=floor((ang+cell*.5)/cell);
  float arc=.028*cos(ang*1.9); // 윗니 아랫니 곡선
  float tu=h.y+.195-.058-arc*.9, tl=h.y+.195+.064+arc*.9;
  float jit=(hash1(tid+3.)-.5)*.016;
  float t1=sdRBox(vec3(ta*tr,tu+.022+jit*.5,tr-.285),vec3(.0205,.046+jit,.022),.011);
  float t2=sdRBox(vec3(ta*tr,tl-.018,tr-.280),vec3(.0205,.040-jit,.022),.011);
  float teeth=max(min(t1,t2),abs(ang)-.80);
  if(teeth<sk) mat=1.5; sk=smin(sk,teeth,.006);
  float ey=sdSphere(hq-vec3(.130,.046,.178),.052);
  if(ey<sk) mat=1.; sk=min(sk,ey);
  d=smin(d,sk,.015);
  // 귀 원반
  vec3 er=q-vec3(.345,1.83,.00); er.xz=rot(-.9)*er.xz;
  float ea=sdCylZ(er,.118,.030)-.010; ea=max(ea,-max(abs(length(er.xy)-.078)-.010,-(er.z-.028)));
  ea=min(ea,sdCone2(q,vec3(.345,1.71,.03),vec3(.350,1.53,.05),.030,.046));
  d=min(d,ea);
  // 머리띠 + 해살처럼 뻗은 깃
  float hb=sdEll(h-vec3(0.,.255,-.015),vec3(.330,.075,.318)); hb=max(hb,-max(abs(mod(atan(h.x,h.z)+.12,.24)-.12)*.3-.007,-(length(h.xz)-.285)));
  d=smin(d,hb,.02);
  vec2 fp=vec2(h.x,h.y-.06); float fa=atan(fp.x,fp.y), fr=length(fp); float fs=.345; float fid=floor((fa+fs*.5)/fs);
  float fl2=mod(fa+fs*.5,fs)-fs*.5; float len=.72-.022*fid*fid+.04*mod(fid,2.);
  if(abs(fid)<5.){ vec2 fc=vec2(fl2*fr,fr); float w=.052+.10*(fr-.30);
    float fe=max(abs(fc.x)-w,abs(fr-(.30+len)*.5)-(len-.30)*.5-.05); fe=max(fe,fr-len+abs(fc.x)*.55-.02);
    fe=extr(fe,h.z+.10,.050)-.012;
    fe=max(fe,-max(abs(abs(fc.x)-w*.55)-.006,-(h.z+.052)));
    fe=max(fe,-max(abs(fr-len+.10+abs(fc.x)*.6)-.010,-(h.z+.052)));
    if(fid==3.) fe=max(fe,fr-.47+n2*.1);
    d=min(d,fe*.85); }
  // 침식
  float st=(mat>.5&&mat<1.2?.0:1.); d+=(n1*.050+n2*.024+fbm3(p*22.)*.010)*st; float ch=fbm3(p*3.3+31.); d+=smoothstep(.17,.26,ch)*.045*st;
  return vec2(d*.72,mat);
}
