import * as THREE from 'three';
import { mat, U } from './core.js';
import { LIGHT, WIND } from './glsl.js';

const VS_STONE = /* glsl */`
attribute vec4 aux; varying vec3 vP,vN,vL; varying vec2 vU; varying vec4 vA;
void main(){
  vec4 l=vec4(position,1.); vec3 n=normal; vec2 uo=vec2(0.);
  #ifdef USE_INSTANCING
  l=instanceMatrix*l; n=mat3(instanceMatrix)*n; uo=instanceMatrix[3].xz*.37;
  #endif
  vL=l.xyz; vec4 w=modelMatrix*l; vP=w.xyz; vN=mat3(modelMatrix)*n; vU=uv+uo; vA=aux;
  gl_Position=projectionMatrix*viewMatrix*w;
}`;

// 사암의 색과 결. 이끼는 위를 향한 면, 틈, 낮은 곳부터 덮는다
const STONE_FN = /* glsl */`
uniform vec4 uMoss;   // x 이끼 양, y 풍화(0 실내의 따뜻한 사암 … 1 바깥의 회녹색), z 바닥 젖음, w 바닥 높이
uniform vec3 uTone;   // 돌의 바탕색에 곱하는 값
vec3 bumpN(vec3 N, vec2 uv, vec2 n){
  vec3 q0=dFdx(vP), q1=dFdy(vP); vec2 s0=dFdx(uv), s1=dFdy(uv);
  vec3 a=cross(q1,N), b=cross(N,q0); vec3 T=a*s0.x+b*s1.x, B=a*s0.y+b*s1.y; float m=max(dot(T,T),dot(B,B));
  return m<1e-12?N:normalize(N+(T*n.x+B*n.y)*inversesqrt(m));
}
void stone(inout Surf s, vec3 Ng, vec2 uv, vec4 A, float nk){
  vec4 d=texture(tStone,uv*.667), e=texture(tStone,uv*2.6+.31);
  float dist=length(uCam-vP), fine=sat(1.3-dist*.16);
  vec2 n=(d.xy*2.-1.)+(e.xy*2.-1.)*.62*fine; 
  float hgt=d.z+(e.z-.5)*.35*fine;
  vec4 mV=texture(tMacro,vec2(vL.x+vL.z*.93,vL.y)*.2), mH=texture(tMacro,vL.xz*.2+.43); vec4 m=mix(mV,mH,smoothstep(.35,.75,abs(Ng.y)));
  s.N=bumpN(s.N,uv,n*nk);
  // 사암: 황갈색에서 붉은 층까지
  vec3 c=mix(vec3(.345,.265,.185),vec3(.53,.435,.315),smoothstep(.25,.72,m.b+.3*(d.w-.5)));
  c=mix(c,vec3(.40,.245,.155),.5*smoothstep(.55,.9,d.w+.25*(A.y-.5)));
  vec3 grey=mix(vec3(.19,.195,.165),vec3(.37,.365,.31),smoothstep(.3,.75,m.b)); c=mix(c,grey,uMoss.y*.82);
  c*=.74+.5*A.y; c=mix(c,c*1.35+.02,A.w*.6); c*=uTone;
  c*=mix(1.,.34,smoothstep(.52,.86,m.g)*(.35+.65*uMoss.y)*(1.-.6*A.w));
  c=mix(c,vec3(.50,.52,.42)*(.7+.5*hgt),m.a*uMoss.y*.75);
  float pore=smoothstep(.18,.52,hgt); c*=.50+.58*pore;
  s.rough=mix(.93,.78,smoothstep(.4,.8,m.g));
  s.cav=mix(.30,1.,pore)*mix(.16,1.,A.x); s.ao=A.x*mix(.55,1.,pore);
  // 바닥의 젖은 자리
  float wet=uMoss.z*smoothstep(.40,.60,mH.b+.25*(.5-hgt))*smoothstep(.6,.9,Ng.y); c*=1.-.45*wet; s.rough=mix(s.rough,.22,wet); s.N=normalize(mix(s.N,Ng,wet*.72));
  // 한 픽셀 안에서 휘는 모서리는 반사를 넓게 편다(젖은 판석 가장자리가 점선처럼 깜빡이지 않게)
  { vec3 a=dFdx(Ng),b=dFdy(Ng); float r2=s.rough*s.rough; s.rough=sqrt(sqrt(min(r2*r2+min(dot(a,a)+dot(b,b),.6),1.))); }
  // 이끼
  float low=exp(-max(vL.y-uMoss.w,0.)*1.5);
  float mk=m.r+.34*max(Ng.y,-.25)+.17*low+.20*(1.-A.x)+.18*(.5-hgt)+uMoss.x+A.z-.5; mk=smoothstep(.50,.63,mk);
  if(mk>0.){ vec4 f=texture(tStone,uv*4.3+.7); vec3 g=mix(vec3(.030,.052,.010),vec3(.115,.165,.028),smoothstep(.25,.8,f.z*.6+m.r*.5)); g=mix(g,vec3(.15,.13,.035),.35*smoothstep(.55,.8,m.b));
    c=mix(c,g*(.65+.6*f.z),mk); s.rough=mix(s.rough,1.,mk); s.N=normalize(mix(s.N,normalize(Ng+(s.N-Ng)*.5+.55*vec3(f.x-.5,0.,f.y-.5)),mk)); s.cav=mix(s.cav,mix(.45,1.,f.z)*mix(.3,1.,A.x),mk); }
  s.alb=c;
}
`;

const FS_STONE = LIGHT + /* glsl */`
varying vec3 vP,vN,vL; varying vec2 vU; varying vec4 vA;
` + STONE_FN + /* glsl */`
void main(){
  #ifdef CLIP
  if(vP.z<uDoorZ+(vP.y>.03&&vP.y<3.99?.5:0.)) discard; // 벽은 문이 앞세운 기둥 아치까지만, 바닥과 천장은 문 벽까지 그린다
  #endif
  Surf s; s.P=vP; s.V=normalize(uCam-vP); s.N=normalize(vN); if(!gl_FrontFacing) s.N=-s.N; s.trans=vec3(0.); s.metal=0.;
  stone(s,s.N,vU,vA,1.15);
  gl_FragColor=vec4(fogged(lightAll(s),vP),1.);
}`;

export const stoneMat = (moss, weather, wet, floorY, clip = false, o = {}) => mat({
  vs: VS_STONE, fs: FS_STONE, defines: { ...(clip ? { CLIP: 1 } : {}) },
  uniforms: { uMoss: { value: new THREE.Vector4(moss, weather, wet, floorY) }, uTone: { value: new THREE.Color(...(o.tone || [1, 1, 1])) } }, side: o.side,
});

/* 부조: 높이맵으로 실제로 밀어 올린 판 */
const VS_RELIEF = /* glsl */`
uniform sampler2D tRelief; uniform vec2 uRelSize; uniform float uRelDepth; uniform vec4 uRelUv;
varying vec3 vP,vN,vL,vTL,vBL; varying vec2 vU,vR; varying vec4 vA;
void main(){
  vec2 r=uRelUv.xy+uv*uRelUv.zw; float h=textureLod(tRelief,r,1.).b;
  vec4 l=vec4(position.xy*uRelSize,h*uRelDepth*step(.001,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y))),1.); mat4 M=modelMatrix;
  #ifdef USE_INSTANCING
  l=instanceMatrix*l; M=modelMatrix*instanceMatrix;
  #endif
  vL=l.xyz; vec4 w=modelMatrix*l; vP=w.xyz; vTL=normalize(M[0].xyz)*sign(uRelUv.z); vBL=normalize(M[1].xyz); vN=normalize(M[2].xyz);
  vR=r; vU=position.xy*uRelSize+M[3].xz*.7; vA=vec4(1.,.5,0.,0.);
  gl_Position=projectionMatrix*viewMatrix*w;
}`;
const FS_RELIEF = LIGHT + /* glsl */`
varying vec3 vP,vN,vL,vTL,vBL; varying vec2 vU,vR; varying vec4 vA; uniform float uTint,uPig;
` + STONE_FN + /* glsl */`
void main(){
  #ifdef CLIP
  if(vP.z<uDoorZ) discard;
  #endif
  vec4 h=texture(tRelief,vR); Surf s; s.P=vP; s.V=normalize(uCam-vP); s.trans=vec3(0.); s.metal=0.;
  gTL=normalize(vTL); gBL=normalize(vBL); gNL=normalize(vN); gRuv=vR; gRh=h.b;
  vec2 n=h.xy*2.-1.; float nz=sqrt(max(1.-dot(n,n),.04));
  s.N=normalize(gTL*n.x+gBL*n.y+gNL*nz);
  vec4 A=vA; A.x=clamp(.30+.70*smoothstep(.05,.62,h.b),0.,1.); 
  stone(s,gNL,vU,A,.45);
  // 수백 년을 버틴 안료: 바탕은 청록, 중간 깊이는 붉은 흙, 가장 높은 곳은 닳아서 맨돌
  if(uPig>0.){ vec4 w=texture(tMacro,vU*.31+.17); float keep=smoothstep(.36,.60,w.b*.55+texture(tNoise,vU*.9).r*.62-.08*w.g); vec3 pg=mix(vec3(.050,.155,.140),vec3(.40,.095,.050),smoothstep(.20,.34,h.b)); float a=uPig*keep*(1.-smoothstep(.44,.66,h.b)); s.alb=mix(s.alb,pg*(.55+.9*s.cav),a*.86); }
  s.alb*=mix(.62,1.12,smoothstep(.08,.75,h.b))*uTint; s.cav=max(s.cav,.55);
  gl_FragColor=vec4(fogged(lightAll(s),vP),1.);
}`;
export const reliefMat = (tex, size, depth, moss, weather, o = {}) => mat({
  vs: VS_RELIEF, fs: FS_RELIEF, defines: { RELIEF: 1, ...(o.clip ? { CLIP: 1 } : {}) },
  uniforms: { tRelief: { value: tex }, uRelSize: { value: new THREE.Vector2(...size) }, uRelDepth: { value: depth }, uRelUv: { value: new THREE.Vector4(...(o.uv || [0, 0, 1, 1])) }, uMoss: { value: new THREE.Vector4(moss, weather, 0, o.floorY || 0) }, uTone: { value: new THREE.Color(...(o.tone || [1, 1, 1])) }, uTint: { value: o.tint || 1 }, uPig: { value: o.pig || 0 } },
});

// 판의 크기는 셰이더에서 늘리므로, 화면 밖인지 가리는 경계도 실제 크기로 알려 준다
export const reliefGeo = (w, h, nx, ny) => { const g = new THREE.PlaneGeometry(1, 1, nx, ny); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Math.hypot(w, h) / 2 + 0.15); return g; };

/* 횃불 그림자용 깊이: 빛을 중심으로 한 입체 투영 한 장에 반구 이상을 담는다 */
export const casterMat = (o = {}) => new THREE.ShaderMaterial({
  defines: { ...(o.flex ? { FLEX: 1 } : {}) },
  uniforms: { uL: { value: new THREE.Vector4() }, uAx: { value: new THREE.Vector4() }, uT: U.uT, uPush: U.uPush },
  vertexShader: (o.flex ? WIND : '') + /* glsl */`
    uniform vec4 uL,uAx; uniform float uT; attribute vec4 aux; varying vec3 vD;
    void main(){ vec4 l=vec4(position,1.);
      #ifdef USE_INSTANCING
      l=instanceMatrix*l;
      #endif
      vec3 w=(modelMatrix*l).xyz;
      #ifdef FLEX
      w=wind(w,aux.w*2.,aux.y*40.,uT);
      #endif
      vec3 D=w-uL.xyz; vD=D; float d=length(D); D/=d; float c=dot(D,vec3(uAx.x,0.,uAx.y));
      vec2 st=vec2(dot(D,vec3(uAx.y,0.,-uAx.x)),D.y)/max(1.+c,.03)/2.05;
      gl_Position=vec4(st,d/9.*2.-1.,1.); }`,
  fragmentShader: `uniform vec4 uL,uAx; varying vec3 vD; void main(){ float d=length(vD); if(d<.17||dot(vD,vec3(uAx.x,0.,uAx.y))/d<-.75) discard; gl_FragColor=vec4(1.); }`,
  side: THREE.DoubleSide,
});

/* 해와 빛기둥 그림자용 깊이 */
export const sunCasterMat = (o = {}) => new THREE.ShaderMaterial({
  uniforms: { tLeaf: { value: o.leaf || null } }, defines: { ...(o.leaf ? { LEAF: 1 } : {}) },
  vertexShader: `varying vec2 vU; void main(){ vec4 l=vec4(position,1.); vU=uv;
    #ifdef USE_INSTANCING
    l=instanceMatrix*l;
    #endif
    gl_Position=projectionMatrix*viewMatrix*modelMatrix*l; }`,
  fragmentShader: `uniform sampler2D tLeaf; varying vec2 vU; void main(){
    #ifdef LEAF
    if(texture(tLeaf,vU).a<.5) discard;
    #endif
    gl_FragColor=vec4(1.); }`, side: THREE.DoubleSide,
});

/* 나무껍질, 뿌리, 덩굴 줄기 */
export const barkMat = (moss, o = {}) => mat({
  vs: WIND + /* glsl */`uniform float uT; attribute vec4 aux; varying vec3 vP,vN,vL; varying vec2 vU; varying vec4 vA;
  void main(){ vec4 l=vec4(position,1.); vec3 n=normal;
    #ifdef USE_INSTANCING
    l=instanceMatrix*l; n=mat3(instanceMatrix)*n;
    #endif
    vL=l.xyz; vec3 w=(modelMatrix*l).xyz; if(aux.w>0.) w=wind(w,aux.w*2.,aux.y*40.,uT); vP=w; vN=mat3(modelMatrix)*n; vU=uv; vA=aux; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
  fs: LIGHT + /* glsl */`varying vec3 vP,vN,vL; varying vec2 vU; varying vec4 vA; uniform vec4 uMoss; uniform vec3 uBark;
  vec3 bumpN(vec3 N, vec2 uv, vec2 n){ vec3 q0=dFdx(vP),q1=dFdy(vP); vec2 s0=dFdx(uv),s1=dFdy(uv); vec3 a=cross(q1,N),b=cross(N,q0); vec3 T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y; float m=max(dot(T,T),dot(B,B)); return m<1e-12?N:normalize(N+(T*n.x+B*n.y)*inversesqrt(m)); }
  void main(){
    #ifdef CLIP
    if(vP.z<uDoorZ) discard;
    #endif
    Surf s; s.P=vP; s.V=normalize(uCam-vP); vec3 Ng=normalize(vN); s.metal=0.; s.trans=vec3(0.);
    vec2 uv=vec2(vU.y*.35,vU.x*1.9); vec4 d=texture(tStone,uv), e=texture(tStone,vU*1.7);
    s.N=bumpN(Ng,uv,(d.xy*2.-1.)*1.1); float pore=smoothstep(.2,.55,d.z);
    vec4 m=texture(tMacro,vec2(vL.x+vL.z,vL.y)*.33);
    vec3 c=uBark*(.55+.9*e.z)*(.55+.6*pore); c=mix(c,c*vec3(1.25,1.2,1.1)+.01,smoothstep(.5,.7,m.b));
    float mk=smoothstep(.50,.64,m.r+.34*Ng.y+uMoss.x+vA.z+.14*(.5-d.z)); vec3 g=mix(vec3(.028,.050,.010),vec3(.115,.170,.028),e.z); c=mix(c,g,mk);
    s.alb=c; s.rough=mix(.82,1.,mk); s.ao=vA.x*(.6+.4*pore); s.cav=mix(.35,1.,pore)*mix(.35,1.,vA.x);
    gl_FragColor=vec4(fogged(lightAll(s),vP),1.); }`,
  defines: o.clip ? { CLIP: 1 } : {},
  uniforms: { uPush: U.uPush, uMoss: { value: new THREE.Vector4(moss, 0, 0, 0) }, uBark: { value: new THREE.Color(...(o.color || [0.17, 0.135, 0.095])) } },
});

/* 금속, 나무처럼 단순한 표면 */
export const plainMat = (o) => mat({
  vs: VS_STONE,
  fs: LIGHT + /* glsl */`varying vec3 vP,vN,vL; varying vec2 vU; varying vec4 vA; uniform vec3 uCol; uniform vec2 uRM;
  void main(){
    #ifdef CLIP
    if(vP.z<uDoorZ) discard;
    #endif
    Surf s; s.P=vP; s.V=normalize(uCam-vP); s.N=normalize(vN); if(!gl_FrontFacing) s.N=-s.N; vec4 d=texture(tStone,vU*3.);
    s.alb=uCol*(.55+.9*d.z); s.rough=clamp(uRM.x+.3*(d.w-.5),.08,1.); s.metal=uRM.y; s.trans=vec3(0.); s.ao=vA.x; s.cav=vA.x; gl_FragColor=vec4(fogged(lightAll(s),vP),1.); }`,
  defines: o.clip ? { CLIP: 1 } : {},
  uniforms: { uCol: { value: new THREE.Color(...o.color) }, uRM: { value: new THREE.Vector2(o.rough ?? 0.6, o.metal ?? 0) } }, side: o.side,
});
