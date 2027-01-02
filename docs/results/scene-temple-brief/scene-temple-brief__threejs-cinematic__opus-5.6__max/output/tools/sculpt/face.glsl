// 신전 얼굴과 황금 가면이 공유하는 얼굴(정규화 단위: 얼굴 반폭 ~1)
float faceMass(vec3 p){
  float d=sdEll(p-vec3(0.,-.04,-.20),vec3(1.10,1.30,.84));
  d=smax(d,sdRBox(p-vec3(0.,0.,-.42),vec3(1.0,1.16,1.02),.30),.20);
  return d;
}
// 눈/눈썹/코/광대. open: 눈꺼풀 열림(0~1), beast: 짐승 같은 정도(0~1)
vec2 faceUpper(vec3 p,float d,float open,float beast){
  vec3 q=vec3(abs(p.x),p.yz);
  // 광대
  d=smin(d,sdEll(q-vec3(.60,mix(-.14,-.08,beast),.36),vec3(.28,.20,.22)),.16);
  // 눈구멍
  d=smax(d,-sdEll(q-vec3(.43,.19,.76),vec3(.35,.20,.33)),.08);
  // 코 (사람/짐승 두 벌을 섞는다)
  float n=sdCone2(q,vec3(0.,.44,.55),vec3(0.,.02,.82),.090,.135);
  n=smin(n,sdEll(q-vec3(0.,-.055,.84),vec3(.155,.115,.15)),.08);
  n=smin(n,sdEll(q-vec3(.185,-.085,.68),vec3(.115,.098,.15)),.06);
  float nb=sdCone2(q,vec3(0.,.42,.52),vec3(0.,.07,.74),.095,.150);
  nb=smin(nb,sdEll(q-vec3(0.,-.01,.80),vec3(.20,.125,.13)),.08);
  nb=smin(nb,sdEll(q-vec3(.235,-.045,.66),vec3(.150,.135,.20)),.06);
  n=mix(n,nb,beast);
  d=smin(d,n,.07);
  d=smax(d,-sdEll(q-mix(vec3(.098,-.165,.78),vec3(.215,-.075,.84),beast),mix(vec3(.055,.050,.085),vec3(.078,.066,.16),beast)),.025);
  // 팔자 주름 / 으르렁 주름
  float cr=sdBez2(q.xy,vec2(.22,.05),vec2(.40,-.02),vec2(.50,-.30));
  d=smax(d,-(length(vec2(cr,(q.z-.62)*.16))-.022),.035);
  if(beast>.01){
    float w=min(sdBez2(q.xy,vec2(.13,.24),vec2(.20,.13),vec2(.33,.055)),sdBez2(q.xy,vec2(.12,.33),vec2(.17,.23),vec2(.25,.17)));
    w=min(w,sdBez2(q.xy,vec2(.30,.005),vec2(.50,-.01),vec2(.66,-.20)));
    d=smax(d,-(length(vec2(w,(q.z-.62)*.12))-.017*beast),.03);
  }
  // 눈알
  float eb=sdEll(q-vec3(.43,.205,.35),vec3(.245,.165,.215));
  float ir=length(q.xy-vec2(.425,.195));
  eb=max(eb,-(abs(ir-.100)-.012));
  eb=smax(eb,-(length((q-vec3(.425,.195,.585)))-.056),.01);
  float mat=0.;
  float dd=smin(d,eb,.012); if(eb<d) mat=1.;
  d=dd;
  // 눈꺼풀
  float up=mix(.235,.47,open);
  float l1=sdBez2(q.xy,vec2(.160,.140),vec2(.43,up),vec2(.745,.245));
  float lid=length(vec2(l1,(q.z-(.545-.10*smoothstep(.45,.78,q.x)))*.55))-mix(.036,.046,beast);
  float l2=sdBez2(q.xy,vec2(.160,.140),vec2(.43,-.02),vec2(.745,.245));
  lid=min(lid,length(vec2(l2,(q.z-(.525-.10*smoothstep(.45,.78,q.x)))*.55))-.030);
  if(lid<d) mat=0.;
  d=smin(d,lid,.03);
  // 눈썹: 안쪽이 낮은 성난 눈썹
  float b1=sdBez2(q.xy,mix(vec2(.075,.355),vec2(.060,.285),beast),mix(vec2(.40,.60),vec2(.38,.55),beast),vec2(.94,mix(.43,.47,beast)));
  float bz=.63-.28*smoothstep(.30,1.0,q.x);
  float bw=mix(.078,.098,beast)*mix(.75,1.,smoothstep(.06,.3,q.x))*mix(1.,.6,smoothstep(.6,.95,q.x));
  float br=length(vec2(max(abs(b1)-bw*.45,0.),(q.z-bz)*.62))-bw*.62;
  br=max(br,-(abs(abs(b1)-bw*.52)-.0085));
  if(br<d) mat=0.;
  d=smin(d,br,.045);
  // 미간 주름
  float fz=min(sdSeg2(q.xy,vec2(.030,.40),vec2(.055,.56)),sdSeg2(q.xy,vec2(.09,.47),vec2(.15,.60)));
  d=smax(d,-(length(vec2(fz,(p.z-.66)*.25))-.012),.02);
  return vec2(d,mat);
}
