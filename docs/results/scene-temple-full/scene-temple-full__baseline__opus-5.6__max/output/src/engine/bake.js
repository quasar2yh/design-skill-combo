import * as THREE from 'three';
import { bakeTex, bakePass, later, rt, U } from './core.js';
import { NOISE } from './glsl.js';

const toNormal = /* glsl */`
uniform sampler2D tH; uniform vec2 px; uniform float k;
void main(){
  vec4 c=texture(tH,v);
  float l=texture(tH,v-vec2(px.x,0.)).r,r=texture(tH,v+vec2(px.x,0.)).r,d=texture(tH,v-vec2(0.,px.y)).r,u=texture(tH,v+vec2(0.,px.y)).r;
  vec3 n=normalize(vec3((l-r)*k,(d-u)*k,1.));
  gl_FragColor=vec4(n.xy*.5+.5,c.r,c.g);
}`;
// 높이(half float) → 노멀 xy, 높이, 보조값
export function heightToTex(w, h, fs, uniforms, strength, o = {}) {
  const tmp = rt(w, h, { type: THREE.HalfFloatType, wrapS: o.wrap || THREE.RepeatWrapping, wrapT: o.wrap || THREE.RepeatWrapping });
  const p = bakePass(fs, uniforms, { defines: o.defines }); later(() => p.run(tmp));
  const t = bakeTex(w, h, toNormal, { tH: { value: tmp.texture }, px: { value: new THREE.Vector2(1 / w, 1 / h) }, k: { value: strength } }, { wrap: o.wrap, aniso: o.aniso, type: o.type });
  later(() => tmp.dispose());
  return t;
}

export function bakeShared() {
  // 실시간 노이즈: R,G fbm / B 셀 / A 백색
  U.tNoise.value = bakeTex(256, 256, NOISE + `void main(){
    gl_FragColor=vec4(fbm(v,vec2(4.),5,1.)*.5+.5, fbm(v,vec2(4.),5,21.)*.5+.5, worley(v,vec2(8.),3.).x, h3(ivec2(gl_FragCoord.xy),9.).x); }`, {}, { aniso: 1 });

  // 사암 표면(타일 1장 = 1.5m): 알갱이, 물결 층리, 구멍, 균열
  U.tStone.value = heightToTex(1024, 1024, NOISE + `void main(){
    vec2 w=vec2(fbm(v,vec2(3.),4,1.),fbm(v,vec2(3.),4,2.)); vec2 q=v+.045*w;
    float big=fbm(v,vec2(3.),5,3.);
    float grain=fbm(v,vec2(90.),3,5.);
    float mid=fbm(q,vec2(14.),4,8.);
    float strata=fbm(vec2(q.x,q.y+.02*w.x),vec2(2.,22.),4,11.);
    float ledge=smoothstep(.02,.28,abs(fract((q.y*9.+w.y*.9+mid*.16))-.5)); 
    vec2 pq=v+.03*vec2(fbm(v,vec2(11.),3,71.),fbm(v,vec2(11.),3,72.)); vec3 p1=worley(pq,vec2(17.),4.), p2=worley(pq,vec2(47.),6.);
    float pitMask=smoothstep(.10,.55,fbm(v,vec2(4.),4,31.)+.25*mid);
    float pits=(1.-smoothstep(.05,.14+.34*p1.z*p1.z,p1.x+.12*grain))*pitMask*step(.55,p1.z)+.40*(1.-smoothstep(.06,.34,p2.x+.1*grain))*step(.6,p2.z)*smoothstep(-.2,.3,fbm(v,vec2(6.),3,33.));
    vec2 cq=v+.07*w+.016*vec2(mid,fbm(q,vec2(18.),3,77.)); vec3 c=worley(cq,vec2(4.),12.); float ce=c.y-c.x;
    float crackMask=smoothstep(.02,.3,fbm(v,vec2(3.),3,41.)); float crack=(1.-smoothstep(.0,.045,ce))*crackMask;
    vec3 c2=worley(v+.05*w.yx,vec2(9.),14.); crack+=.5*(1.-smoothstep(0.,.05,c2.y-c2.x))*smoothstep(.15,.45,fbm(v,vec2(4.),3,47.));
    float h=.5+.24*big+.16*mid+.065*grain+.13*strata-.05*(1.-ledge)-.30*pits-.42*crack;
    gl_FragColor=vec4(h, sat01(.5+.5*fbm(q,vec2(6.),5,61.)+.25*strata), 0.,1.);
  }`.replace('void main', 'float sat01(float x){return clamp(x,0.,1.);}\nvoid main'), {}, 20);

  // 넓은 변화(타일 1장 = 5m): R 이끼, G 물때, B 색조, A 지의류
  U.tMacro.value = bakeTex(1024, 1024, NOISE + `void main(){
    vec2 w=vec2(fbm(v,vec2(4.),4,101.),fbm(v,vec2(4.),4,102.));
    float moss=.5+.55*fbm(v+.05*w,vec2(5.),7,103.)+.14*fbm(v,vec2(60.),3,104.);
    float st=fbm(vec2(v.x+.03*w.x,v.y),vec2(13.,2.),3,105.)*.55+fbm(v+.05*w,vec2(4.),5,106.)*.75;
    float hue=.5+.6*fbm(v+.08*w,vec2(3.),6,107.);
    vec3 l=worley(v+.02*w+.004*fbm(v,vec2(50.),2,9.),vec2(13.),108.); float li=step(.62,l.z)*(1.-smoothstep(.16+.2*l.z,.24+.2*l.z,l.x+.10*fbm(v,vec2(40.),3,109.)));
    gl_FragColor=vec4(moss,.5+.6*st,hue,li); }`);
}

/* 빛을 가르는 무늬(고보): 숲 지붕 / 무너진 천장 구멍 */
export function bakeGobos() {
  const canopy = bakeTex(1024, 1024, NOISE + `
  void main(){
    float a=0.;
    vec2 w=vec2(fbm(v,vec2(5.),3,1.),fbm(v,vec2(5.),3,2.))*.03;
    float big=fbm(v+w,vec2(3.),3,7.);
    vec3 c=worley(v+w,vec2(20.),3.), d=worley(v-w,vec2(34.),5.);
    float leaf=min(smoothstep(.14,.40,c.x),smoothstep(.10,.36,d.x));
    vec3 h=worley(v+w*1.2,vec2(4.),9.), h2=worley(v+w*1.2+.37,vec2(7.),19.); // 숲 지붕이 뚫린 틈: 큰 것 몇 개와 작은 것 여럿
    float open=max(smoothstep(.36,.20,h.x+.10*fbm(v,vec2(12.),3,12.))*step(.38,h.z),.7*smoothstep(.27,.14,h2.x+.10*fbm(v,vec2(16.),3,13.))*step(.55,h2.z));
    a=max(open*mix(.45,1.,leaf),smoothstep(.16,.40,big)*smoothstep(.45,.75,leaf)*.45);
    // 공기 중에 보이는 빛줄기: 드문드문 난 좁은 틈만 남겨야 한 줄기씩 읽힌다
    vec3 s1=worley(v+w*.8+.11,vec2(5.),29.), s2=worley(v+w*.8+.63,vec2(9.),31.);
    float shaft=max(smoothstep(.215,.10,s1.x)*step(.52,s1.z),.85*smoothstep(.20,.09,s2.x)*step(.70,s2.z));
    gl_FragColor=vec4(clamp(max(a,shaft*mix(.5,1.,leaf)),0.,1.),shaft*mix(.65,1.,leaf),0.,1.); }`);
  const hole = bakeTex(512, 512, NOISE + `
  float seg(vec2 p, vec2 a, vec2 b){ vec2 q=p-a,e=b-a; return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.)); }
  void main(){
    vec2 p=v*2.-1.; float an=atan(p.y,p.x), r=length(p);
    float e=.66+.10*sin(an*3.+1.)+.07*sin(an*5.+2.3)+.05*sin(an*9.+.7)+.05*fbm(v,vec2(6.),4,3.);
    float m=smoothstep(.012,-.012,r-e);
    // 구멍 가장자리에 늘어진 뿌리와 잎 그림자
    for(int i=0,I=dyn(15);i<I;i++){ vec3 h=h3(ivec2(i,3),5.); float a=6.283*(float(i)+h.x)/15.; vec2 s=vec2(cos(a),sin(a))*.86; vec2 t=s*(.10+.62*h.y)+vec2(h.z-.5,h.x-.5)*.34;
      vec2 q=p+.03*vec2(fbm(v,vec2(9.),2,float(i)),fbm(v,vec2(9.),2,40.+float(i)));
      m*=smoothstep(.006,.020,seg(q,s,t)-.010*h.z);
      for(int j=0,J=dyn(5);j<J;j++){ vec3 g=h3(ivec2(i,20+j),6.); vec2 c=mix(s,t,.25+.75*g.x)+(g.yz-.5)*.10; vec2 d=q-c; float b=6.283*g.z; d=mat2(cos(b),-sin(b),sin(b),cos(b))*d; m*=smoothstep(-.004,.006,length(vec2(d.x,d.y*2.6))-.055*(.5+g.y)); } }
    gl_FragColor=vec4(m,m,0.,1.); }`, {}, { wrap: THREE.ClampToEdgeWrapping });
  return { canopy, hole };
}
