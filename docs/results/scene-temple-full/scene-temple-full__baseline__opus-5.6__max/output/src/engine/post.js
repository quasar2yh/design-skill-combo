import * as THREE from 'three';
import { Pass, rt, R, U, NT } from './core.js';
import { NOISE } from './glsl.js';

const V2 = () => new THREE.Vector2(), V3 = () => new THREE.Vector3(), V4 = () => new THREE.Vector4();
// 후처리 공용: 깊이 → 선형 거리, 화면 → 월드 광선
const COMMON = /* glsl */`
uniform sampler2D tDepth; uniform vec2 uNF; uniform vec3 uCamP,uF,uRx,uUy;
float lin(float d){ return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x)); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
vec3 ray(vec2 q){ return uF+uRx*(q.x*2.-1.)+uUy*(q.y*2.-1.); }
`;
const C = { tDepth: { value: null }, uNF: { value: V2() }, uCamP: { value: V3() }, uF: { value: V3() }, uRx: { value: V3() }, uUy: { value: V3() }, uPx: { value: V2() } };

/* ---------------------------------------------------------------- 주변광 차폐 */
const AO = COMMON + /* glsl */`
uniform vec2 uPx; uniform float uAoR;
void main(){
  float z=lin(texture(tDepth,v).r); if(z>30.){ gl_FragColor=vec4(1.,z,0.,1.); return; }
  vec3 P=ray(v)*z; vec2 e=uPx*1.0;
  vec3 a=ray(v+vec2(e.x,0.))*lin(texture(tDepth,v+vec2(e.x,0.)).r)-P, b=P-ray(v-vec2(e.x,0.))*lin(texture(tDepth,v-vec2(e.x,0.)).r);
  vec3 c=ray(v+vec2(0.,e.y))*lin(texture(tDepth,v+vec2(0.,e.y)).r)-P, d=P-ray(v-vec2(0.,e.y))*lin(texture(tDepth,v-vec2(0.,e.y)).r);
  vec3 dx=abs(dot(a,uF))<abs(dot(b,uF))?a:b, dy=abs(dot(c,uF))<abs(dot(d,uF))?c:d; vec3 N=normalize(cross(dx,dy));
  float rad=uAoR, s=0., rot=ign(gl_FragCoord.xy)*6.2832; vec2 sc=rad/z/vec2(length(uRx),length(uUy))*.5; sc=min(sc,vec2(.16));
  for(int i=0;i<NAO;i++){ float k=(float(i)+.5)/float(NAO), t=rot+float(i)*2.39996; vec2 q=v+vec2(cos(t),sin(t))*k*sc; float zz=lin(textureLod(tDepth,q,0.).r); vec3 D=ray(q)*zz-P; float dd=dot(D,D); s+=max(0.,dot(D,N)-.012*z*.35-.006)/(dd+.004)*max(0.,1.-dd/(rad*rad)); }
  gl_FragColor=vec4(pow(clamp(1.-s*2.1*rad/float(NAO),0.,1.),1.25),z,0.,1.);
}`;

/* ---------------------------------------------------------------- 공기 중의 빛 */
const VOL = COMMON + /* glsl */`
uniform vec4 uTorch[${NT}]; uniform int uTorchN; uniform vec3 uTorchCol; uniform vec3 uSunDir,uSunCol; uniform sampler2D tGobo,tNoise; uniform vec4 uGoboX,uGoboY,uVol; uniform vec4 uBeam; uniform vec3 uBeamO; uniform vec4 uPortal; uniform float uDoorZ,uT; uniform mat4 uSunMat; uniform highp sampler2DShadow tSunSh;
float gb(vec3 P,float l){ return textureLod(tGobo,vec2(dot(P,uGoboX.xyz)+uGoboX.w,dot(P,uGoboY.xyz)+uGoboY.w),l).g; }
float sh(vec3 P){ vec3 c=(uSunMat*vec4(P,1.)).xyz; if(c.x<.0||c.y<.0||c.x>1.||c.y>1.||c.z>1.) return 1.; return texture(tSunSh,vec3(c.xy,c.z-.002)); }
void main(){
  float z=lin(texture(tDepth,v).r); vec3 rr=ray(v); float l=length(rr); vec3 rd=rr/l; float D=min(z*l,40.); float j=ign(gl_FragCoord.xy); vec3 ro=uCamP; vec3 c=vec3(0.);
  // 횃불 주위의 후광: 1/d^2 를 시선 방향으로 적분한 닫힌 식
  if(uVol.x>0.){ float s=0.; for(int i=0;i<${NT};i++){ if(i>=uTorchN) break; vec3 o=uTorch[i].xyz-ro; float b=dot(o,rd), h=sqrt(max(dot(o,o)-b*b,.0012)); s+=uTorch[i].w*(atan((D-b)/h)+atan(b/h))/h; } c+=uTorchCol*s*uVol.x; }
  // 밀림: 잎 사이로 새는 빛
  #ifdef JUNGLE
  if(uVol.y>0.){ float T=min(D,10.5), s=0., mist=0., st=T/float(NV); for(int i=0;i<NV;i++){ float t=(float(i)+j)*st; vec3 P=ro+rd*t; if(P.z<-.35&&P.y<4.) break; float n=.55+.9*textureLod(tNoise,P.xz*.06+vec2(P.y*.05-uT*.012,uT*.008),0.).r; float e=exp(-t*.10); s+=gb(P,2.)*sh(P)*n*e*exp(-max(P.y,0.)*.05); float q=textureLod(tNoise,P.xz*.11+vec2(uT*.016,P.y*.10-uT*.010),0.).g; mist+=smoothstep(.34,.70,q)*exp(-max(P.y+.45,0.)*1.9)*e; }
    float m=dot(rd,uSunDir); c+=uSunCol*vec3(.93,1.,.82)*s*st*uVol.y*(.55+1.6*pow(max(m*.5+.5,0.),4.))+vec3(.62,.80,.60)*mist*st*uVol.z; }
  #endif
  // 천장 구멍의 빛기둥: 기둥 안쪽 구간만 나누어 더한다
  #ifdef BEAM
  if(uBeam.w>0.){ vec3 A=uSunDir; vec3 o=ro-uBeamO; vec3 dp=rd-A*dot(rd,A), op=o-A*dot(o,A); float a=dot(dp,dp), b=dot(op,dp), q=dot(op,op)-uBeam.x*uBeam.x, h=b*b-a*q;
    if(h>0.){ h=sqrt(h); float t0=max((-b-h)/a,0.), t1=min((-b+h)/a,D); if(t1>t0){ float s=0., st=(t1-t0)/float(NB); for(int i=0;i<NB;i++){ vec3 P=ro+rd*(t0+(float(i)+j)*st); float y=dot(P-uBeamO,A); if(y>uBeam.y) continue; vec2 nq=vec2(P.x+P.z*.6,P.y*.55+uT*.05); float n=.42+1.15*textureLod(tNoise,nq*.16,0.).r*textureLod(tNoise,nq*.43+.3-uT*.011,0.).g*2.; float lod=mix(3.6,1.2,clamp(y/uBeam.y,0.,1.)); s+=gb(P,lod)*sh(P)*n*(.75+.25*smoothstep(uBeam.y,0.,y)); }
      c+=uSunCol*s*st*uBeam.w; } } }
  #endif
  // 열리는 문틈의 빛
  #ifdef PORTAL
  if(uPortal.w>0.){ float t0=max(0.,(uDoorZ+9.-ro.z)/min(rd.z,-1e-3)), t1=D; if(rd.z<0.&&t1>t0){ float s=0., st=(t1-t0)/12.; vec3 Lp=vec3(.06,2.3,uDoorZ-3.4); for(int i=0;i<12;i++){ vec3 P=ro+rd*(t0+(float(i)+j)*st); if(P.z<uDoorZ) break; float k=(uDoorZ-P.z)/(Lp.z-P.z); vec3 X=mix(P,Lp,k); vec3 q=Lp-P; s+=smoothstep(uPortal.x*1.25+.05,uPortal.x*.55-.03,abs(X.x))*smoothstep(2.62,2.4,X.y)/(5.+dot(q,q)*.5)*(.5+textureLod(tNoise,P.xy*.3+uT*.03,0.).r); } c+=vec3(.62,.80,1.)*s*st*uPortal.w*.62; } }
  #endif
  gl_FragColor=vec4(c,z);
}`;

/* 반해상도 공기 빛의 잡음을 깊이를 보며 고른다 */
const VBLUR = /* glsl */`uniform sampler2D tS; uniform vec2 uPx;
void main(){ vec4 c=textureLod(tS,v,0.); vec3 s=c.rgb*1.4; float w=1.4; for(int i=0;i<16;i++){ float r=.9+float(i/8)*1.5, a=float(i)*.7854+float(i/8)*.3927; vec4 q=textureLod(tS,v+vec2(cos(a),sin(a))*r*uPx,0.); float k=exp(-abs(q.a-c.a)/(c.a*.05+.03)*1.5)*(i<8?1.:.7); s+=q.rgb*k; w+=k; } gl_FragColor=vec4(s/w,c.a); }`;

/* ---------------------------------------------------------------- 합치기 */
const COMP = COMMON + /* glsl */`
uniform sampler2D tCol,tAo,tVol; uniform vec2 uHp; uniform float uAoK;
void main(){
  float z=lin(texture(tDepth,v).r); vec3 c=texture(tCol,v).rgb; float w=1e-5,a=0.; vec3 s=vec3(0.);
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 q=v+vec2(x,y)*uHp; vec4 V=textureLod(tVol,q,0.); float k=exp(-abs(V.a-z)/(z*.06+.03)*2.)+1e-4; s+=V.rgb*k; 
    #ifdef HAS_AO
    vec2 A=textureLod(tAo,q,0.).rg; a+=A.r*k;
    #endif
    w+=k; }
  #ifdef HAS_AO
  c*=mix(1.,a/w,uAoK*exp(-z*.06));
  #endif
  gl_FragColor=vec4(c+s/w,1.);
}`;

/* ---------------------------------------------------------------- 피사계 심도 */
const COC = /* glsl */`uniform vec4 uDof; // x 초점거리 y 배율(px) z 상한(px)
float coc(float z){ return clamp(uDof.y*(1.-uDof.x/max(z,.02)),-uDof.z,uDof.z); }`;
const DOF_PRE = COMMON + COC + /* glsl */`
uniform sampler2D tCol; uniform vec2 uPx;
void main(){ vec3 s=vec3(0.); float w=0.,nearC=0.,farC=1e9; for(int i=0;i<4;i++){ vec2 q=v+(vec2(i&1,i>>1)-.5)*uPx; vec3 c=min(texture(tCol,q).rgb,vec3(60.)); float k=coc(lin(texture(tDepth,q).r)); float g=1./(1.+dot(c,vec3(.3))*.25); s+=c*g; w+=g; nearC=min(nearC,k); farC=min(farC,k); }
  gl_FragColor=vec4(s/w,(nearC<0.?nearC:farC)*.5); }`;
const DOF_TILE = `uniform sampler2D tS; uniform vec2 uPx; void main(){ float m=0.; for(int y=0;y<4;y++) for(int x=0;x<4;x++) m=max(m,SRC(textureLod(tS,v+(vec2(x,y)-1.5)*uPx,0.))); gl_FragColor=vec4(m); }`;
const DOF_DIL = `uniform sampler2D tS; uniform vec2 uPx; void main(){ float m=0.; for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++) m=max(m,textureLod(tS,v+vec2(x,y)*uPx,0.).r); gl_FragColor=vec4(m); }`;
const DOF_GATHER = /* glsl */`
uniform sampler2D tS,tT; uniform vec2 uPx; layout(location=0) out highp vec4 pc_fragColor; layout(location=1) out highp vec4 oNear;
void main(){
  vec4 c=textureLod(tS,v,0.); float nr=texture(tT,v).r; float Rr=max(max(c.a,0.),nr);
  vec3 f=c.rgb*.001,n=vec3(0.),g=vec3(0.); float fw=.001,na=0.,gw=0.;
  if(Rr>.6){ float rot=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832; float ar=Rr*Rr/float(ND);
    for(int i=0;i<ND;i++){ float r=Rr*sqrt((float(i)+.5)/float(ND)), t=rot+float(i)*2.39996; vec4 s=textureLod(tS,v+vec2(cos(t),sin(t))*r*uPx,0.);
      if(s.a>0.){ float w=clamp(min(s.a,max(c.a,0.)+1.5)-r+1.,0.,1.); f+=s.rgb*w; fw+=w; }
      else { float k=-s.a; float w=clamp(k-r+1.,0.,1.)*ar/max(k*k,1.); n+=s.rgb*w; na+=w; }
      if(s.a>-.6){ float w=1./(1.+r*r*.03); g+=s.rgb*w; gw+=w; } }
    if(c.a<-.6&&gw>0.){ f=g; fw=gw; } } // 흐린 앞쪽 물체가 가린 자리는 둘레의 배경으로 메운다(가는 물체의 또렷한 심이 남지 않게)
  else { f=c.rgb; fw=1.; }
  float A=clamp(na,0.,1.); pc_fragColor=vec4(f/fw,1.); oNear=vec4(na>1e-4?n/na*A:vec3(0.),A);
}`;
const DOF_FILL = /* glsl */`
uniform sampler2D tF,tN; uniform vec2 uPx; layout(location=0) out highp vec4 pc_fragColor; layout(location=1) out highp vec4 oNear;
void main(){ vec4 f=vec4(0.),n=vec4(0.); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 q=v+vec2(x,y)*uPx*1.35; float w=(2.-abs(float(x)))*(2.-abs(float(y))); f+=textureLod(tF,q,0.)*w; n+=textureLod(tN,q,0.)*w; } pc_fragColor=f/16.; oNear=n/16.; }`;
const DOF_OUT = COMMON + COC + /* glsl */`
uniform sampler2D tCol,tF,tN; uniform vec2 uPx;
float at(vec2 o){ return abs(coc(lin(texture(tDepth,v+o*uPx).r))); }
void main(){ vec3 c=texture(tCol,v).rgb; float k=coc(lin(texture(tDepth,v).r)); vec3 f=texture(tF,v).rgb;
  // 또렷한 물체와 맞닿은 배경 픽셀은 흐린 그림으로 바꾸지 않는다: 물체 가장자리를 부드럽게 다듬은 색이 그 픽셀에 들어 있다
  if(k>.5) k=min(k,min(min(at(vec2(1,0)),at(vec2(-1,0))),min(at(vec2(0,1)),at(vec2(0,-1)))));
  c=mix(c,f,smoothstep(.55,2.2,abs(k))); vec4 n=texture(tN,v); float a=smoothstep(0.,.85,n.a); c=mix(c,n.rgb/max(n.a,1e-3),a); gl_FragColor=vec4(c,1.); }`;

/* ---------------------------------------------------------------- 번짐 */
const DOWN = /* glsl */`uniform sampler2D tS; uniform vec2 uPx; uniform float uK;
vec3 S(vec2 o){ return min(textureLod(tS,v+o*uPx,0.).rgb,vec3(80.)); } float lw(vec3 c){ return 1./(1.+dot(c,vec3(.2126,.7152,.0722))*uK); }
void main(){ vec3 a=S(vec2(-1,-1)),b=S(vec2(1,-1)),c=S(vec2(-1,1)),d=S(vec2(1,1)),e=S(vec2(0)); vec3 f=S(vec2(-2,0)),g=S(vec2(2,0)),h=S(vec2(0,-2)),i=S(vec2(0,2)); float wa=lw(a),wb=lw(b),wc=lw(c),wd=lw(d),we=lw(e);
  vec3 r=(a*wa+b*wb+c*wc+d*wd)/(wa+wb+wc+wd)*.5+(e*we+(f+g+h+i)*.5*we)/(3.*we)*.5; gl_FragColor=vec4(r,1.); }`;
const UP = /* glsl */`uniform sampler2D tS; uniform vec2 uPx; uniform float uK; void main(){ vec3 r=textureLod(tS,v,0.).rgb*4.; for(int i=0;i<4;i++){ vec2 o=vec2(i&1,i>>1)*2.-1.; r+=textureLod(tS,v+o*uPx,0.).rgb; } r+=(textureLod(tS,v+vec2(uPx.x,0.)*1.4,0.).rgb+textureLod(tS,v-vec2(uPx.x,0.)*1.4,0.).rgb+textureLod(tS,v+vec2(0.,uPx.y)*1.4,0.).rgb+textureLod(tS,v-vec2(0.,uPx.y)*1.4,0.).rgb)*2.; gl_FragColor=vec4(r/16.*uK,1.); }`;

/* ---------------------------------------------------------------- 현상(노출, 색, 비네트, 그레인) */
const FINAL = /* glsl */`
uniform sampler2D tCol,tBloom; uniform vec2 uPx,uOut; uniform vec4 uGrade; uniform vec3 uTintS,uTintH; uniform float uWhite,uFlash,uT,uBloomK,uSharp; uniform vec2 uGlint;
vec3 aces(vec3 c){ c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c; c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081); return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.); }
float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec3 tap(vec2 q){ return textureLod(tCol,q,0.).rgb; }
vec3 tc(vec3 c){ return c/(1.+max(c.r,max(c.g,c.b))); } vec3 itc(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),1e-3); }
void main(){
  vec2 q=v-.5; float r2=dot(q*vec2(1.,.72),q*vec2(1.,.72));
  // 확대 + 선명화(내부 해상도가 낮을 때도 또렷하게)
  vec3 c=tc(tap(v)); vec3 a=tc(tap(v+vec2(uPx.x,0.))),b=tc(tap(v-vec2(uPx.x,0.))),d=tc(tap(v+vec2(0.,uPx.y))),e=tc(tap(v-vec2(0.,uPx.y)));
  vec3 mn=min(c,min(min(a,b),min(d,e))),mx=max(c,max(max(a,b),max(d,e))); c=clamp(c+(c*4.-a-b-d-e)*uSharp,mn,mx); c=itc(c);
  // 가장자리의 옅은 색수차
  c.r=mix(c.r,tap(v-q*r2*.006).r,.8); c.b=mix(c.b,tap(v+q*r2*.006).b,.8);
  vec3 bl=texture(tBloom,v).rgb; c=c*(1.-uBloomK*.35)+bl*uBloomK*(1.+uFlash*2.);
  { vec2 g=(v-uGlint)*vec2(1.78,1.); float gl=1./(1.+dot(g,g)*9.); c*=uGrade.x*exp2(uFlash*(5.2+2.6*gl)); c+=vec3(1.,.90,.62)*uFlash*uFlash*gl*3.2+uFlash*uFlash*uFlash*vec3(1.,.97,.86)*1.6; }
  c*=1.-smoothstep(.10,.62,r2)*.62*(1.-uFlash);
  c=aces(c*1.05);
  float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l)*vec3(1.12,1.,.80),c,uGrade.y*mix(.70,1.,smoothstep(.0,.05,l))); c=max(c+(c-.5)*(uGrade.z-1.)+uGrade.w,c*.42); // 어두운 곳은 색을 조금 빼서 붉게 쏠리지 않게 한다
 
  c*=mix(uTintS,uTintH,smoothstep(.0,.6,l)); c=clamp(c,0.,1.);
  c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));
  vec2 g=gl_FragCoord.xy; float n=h1(g+fract(uT*7.13)*311.)+h1(g+fract(uT*5.7)*173.+71.)-1.; c+=n*(.018*(1.-.6*l)+.002)*(1.-uWhite);
  c=mix(c,vec3(1.,.992,.965),uWhite);
  gl_FragColor=vec4(c+(h1(g+3.)-.5)/255.,1.);
}`;

export class Post {
  constructor() {
    const q = { value: null }, self = this; void self;
    this.ao = new Pass(AO, { ...C, uAoR: { value: 0.55 } }, { defines: { NAO: 9 } });
    const volU = { ...C, uTorch: U.uTorch, uTorchN: U.uTorchN, uTorchCol: U.uTorchCol, uSunDir: U.uSunDir, uSunCol: { value: V3() }, tGobo: U.tGobo, tNoise: U.tNoise, uGoboX: U.uGoboX, uGoboY: U.uGoboY, uVol: { value: V4() }, uBeam: { value: V4() }, uBeamO: { value: V3() }, uPortal: U.uPortal, uDoorZ: U.uDoorZ, uT: U.uT, uSunMat: U.uSunMat, tSunSh: U.tSunSh };
    this.volU = volU;
    this.vol = { jungle: new Pass(VOL, volU, { defines: { NV: 34, NB: 14, JUNGLE: 1 } }), inside: new Pass(VOL, volU, { defines: { NV: 26, NB: 14 } }), portal: new Pass(VOL, volU, { defines: { NV: 26, NB: 14, PORTAL: 1, BEAM: 1 } }), beam: new Pass(VOL, volU, { defines: { NV: 26, NB: 16, BEAM: 1 } }) };
    this.comp = new Pass(COMP, { ...C, tCol: { value: null }, tAo: { value: null }, tVol: { value: null }, uHp: { value: V2() }, uAoK: { value: 0.85 } }, { defines: { HAS_AO: 1 } });
    this.vblur = new Pass(VBLUR, { tS: { value: null }, uPx: { value: V2() } });
    const dof = { value: V4() }; this.uDof = dof;
    this.dPre = new Pass(DOF_PRE, { ...C, uDof: dof, tCol: { value: null } });
    this.dT1 = new Pass(DOF_TILE, { tS: { value: null }, uPx: { value: V2() } }, { defines: { 'SRC(c)': 'max(-(c).a,0.)' } });
    this.dT2 = new Pass(DOF_TILE, { tS: { value: null }, uPx: { value: V2() } }, { defines: { 'SRC(c)': '(c).r' } });
    this.dDil = new Pass(DOF_DIL, { tS: { value: null }, uPx: { value: V2() } });
    this.dGather = new Pass(DOF_GATHER, { tS: { value: null }, tT: { value: null }, uPx: { value: V2() } }, { defines: { ND: 56 } });
    this.dFill = new Pass(DOF_FILL, { tF: { value: null }, tN: { value: null }, uPx: { value: V2() } });
    for (const p of [this.dGather, this.dFill]) p.mat.glslVersion = THREE.GLSL3;
    this.dOut = new Pass(DOF_OUT, { ...C, uDof: dof, tCol: { value: null }, tF: { value: null }, tN: { value: null } });
    this.down = new Pass(DOWN, { tS: { value: null }, uPx: { value: V2() }, uK: { value: 1 } });
    this.up = new Pass(UP, { tS: { value: null }, uPx: { value: V2() }, uK: { value: 1 } }, { blending: THREE.CustomBlending, blend: { blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation } });
    this.final = new Pass(FINAL, { tCol: { value: null }, tBloom: { value: null }, uPx: { value: V2() }, uOut: { value: V2() }, uGrade: { value: V4() }, uTintS: { value: V3() }, uTintH: { value: V3() }, uWhite: { value: 0 }, uFlash: { value: 0 }, uGlint: { value: V2() }, uT: U.uT, uBloomK: { value: 0.1 }, uSharp: { value: 0.12 } });
    this.t = null; this.w = 0; this.h = 0; void q; void NOISE;
  }
  // 해상도마다 렌더 타깃 한 벌을 만들어 두고 바꿔 끼운다(구간별 해상도 전환이 끊기지 않도록)
  size(w, h, q) {
    const key = w + 'x' + h + 'x' + q.msaa; this.w = w; this.h = h; this.q = q; this.sets = this.sets || new Map();
    if (!this.sets.has(key)) this.sets.set(key, this.make(w, h, q));
    this.t = this.sets.get(key); return key;
  }
  keep(keys) { for (const [k, t] of this.sets) if (!keys.includes(k)) { this.sets.delete(k); for (const n in t) [].concat(t[n]).forEach(x => { if (x.depthTexture) x.depthTexture.dispose(); x.dispose(); }); } }
  passes() { return [this.ao, this.vblur, this.comp, this.dPre, this.dT1, this.dT2, this.dDil, this.dGather, this.dFill, this.dOut, this.down, this.up, this.final, ...Object.values(this.vol)]; }
  make(w, h, q) {
    const hw = Math.ceil(w / 2), hh = Math.ceil(h / 2), t = {};
    const dt = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); dt.minFilter = dt.magFilter = THREE.NearestFilter;
    t.main = rt(w, h, { depthBuffer: true, samples: q.msaa, depthTexture: dt });
    t.a = rt(w, h); t.b = rt(w, h);
    t.ao = rt(hw, hh, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    t.vol = rt(hw, hh, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    t.vol2 = rt(hw, hh, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    t.pre = rt(hw, hh); t.g = rt(hw, hh, { count: 2 }); t.f = rt(hw, hh, { count: 2 });
    const a = [Math.ceil(hw / 4), Math.ceil(hh / 4)], b = [Math.ceil(a[0] / 4), Math.ceil(a[1] / 4)];
    t.t1 = rt(...a, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); t.t2 = rt(...b); t.t3 = rt(...b);
    t.bloom = []; let bw = hw, bh = hh; for (let i = 0; i < 6; i++) { t.bloom.push(rt(bw, bh)); bw = Math.max(2, bw >> 1); bh = Math.max(2, bh >> 1); }
    return t;
  }
  /* fx(target): 깊이 비교를 직접 하는 불꽃, dust(target): 초점이 반영된 먼지 */
  render(scene, cam, s, hooks) {
    const { t, w, h, q } = this, gl = R.gl;
    gl.setRenderTarget(t.main); gl.setClearColor(hooks.clear, 1); gl.clear(true, true, false);
    gl.render(scene, cam);
    // 공용 유니폼
    const e = cam.matrixWorld.elements, ty = Math.tan(cam.fov * Math.PI / 360), tx = ty * cam.aspect;
    C.tDepth.value = t.main.depthTexture; C.uNF.value.set(cam.near, cam.far); C.uCamP.value.setFromMatrixPosition(cam.matrixWorld);
    C.uF.value.set(-e[8], -e[9], -e[10]); C.uRx.value.set(e[0], e[1], e[2]).multiplyScalar(tx); C.uUy.value.set(e[4], e[5], e[6]).multiplyScalar(ty); C.uPx.value.set(1 / w, 1 / h);
    if (q.ao) { this.ao.run(t.ao); this.comp.u.tAo.value = t.ao.texture; }
    this.vol[hooks.vol].run(t.vol);
    this.comp.u.tCol.value = t.main.texture; this.vblur.u.tS.value = t.vol.texture; this.vblur.u.uPx.value.set(1 / t.vol.width, 1 / t.vol.height); this.vblur.run(t.vol2); this.comp.u.tVol.value = t.vol2.texture; this.comp.u.uHp.value.set(1 / t.vol.width, 1 / t.vol.height); this.comp.run(t.a);
    hooks.fx && hooks.fx(t.a, C);
    let src = t.a;
    // 조리개값과 렌즈에서 착란원 크기를 계산: c = f² / (N (s - f)) · |1 - s/z|
    const f = s.mm / 1000, S = s.focus.dist, cocPx = f * f / (s.focus.N * Math.max(0.05, S - f)) / 0.036 * w * 0.5;
    this.uDof.value.set(S, cocPx * (hooks.dofK || 1), Math.min(0.030 * w, 62), 0);
    const hp = [1 / t.pre.width, 1 / t.pre.height];
    if (q.dof) {
      this.dPre.u.tCol.value = src.texture; this.dPre.run(t.pre);
      this.dT1.u.tS.value = t.pre.texture; this.dT1.u.uPx.value.set(...hp); this.dT1.run(t.t1);
      this.dT2.u.tS.value = t.t1.texture; this.dT2.u.uPx.value.set(1 / t.t1.width, 1 / t.t1.height); this.dT2.run(t.t2);
      this.dDil.u.tS.value = t.t2.texture; this.dDil.u.uPx.value.set(1 / t.t2.width, 1 / t.t2.height); this.dDil.run(t.t3);
      this.dGather.u.tS.value = t.pre.texture; this.dGather.u.tT.value = t.t3.texture; this.dGather.u.uPx.value.set(...hp); this.dGather.run(t.g);
      this.dFill.u.tF.value = t.g.textures[0]; this.dFill.u.tN.value = t.g.textures[1]; this.dFill.u.uPx.value.set(...hp); this.dFill.run(t.f);
      this.dOut.u.tCol.value = src.texture; this.dOut.u.tF.value = t.f.textures[0]; this.dOut.u.tN.value = t.f.textures[1]; this.dOut.run(t.b); src = t.b;
    }
    hooks.dust && hooks.dust(src, C, this.uDof);
    // 번짐
    const B = t.bloom; let from = src.texture, fw = w, fh = h;
    for (let i = 0; i < B.length; i++) { this.down.u.tS.value = from; this.down.u.uPx.value.set(1 / fw, 1 / fh); this.down.u.uK.value = i ? 0 : 1; this.down.run(B[i]); from = B[i].texture; fw = B[i].width; fh = B[i].height; }
    for (let i = B.length - 1; i > 0; i--) { this.up.u.tS.value = B[i].texture; this.up.u.uPx.value.set(1 / B[i].width, 1 / B[i].height); this.up.u.uK.value = 0.92; this.up.run(B[i - 1]); }
    const u = this.final.u; u.tCol.value = src.texture; u.tBloom.value = B[0].texture; u.uPx.value.set(1 / w, 1 / h); u.uWhite.value = s.white; u.uFlash.value = s.flash;
    this.final.run(hooks.out || null);
  }
}
