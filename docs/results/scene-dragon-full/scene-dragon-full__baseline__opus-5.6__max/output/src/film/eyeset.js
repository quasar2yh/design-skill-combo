// 숏 2 전용 클로즈업 세트: 눈꺼풀과 비늘, 눈동자, 앞쪽의 서리 낀 바위.
// 좌표: +X 주둥이 쪽(화면 오른쪽), +Y 위, +Z 카메라 쪽. 단위는 미터, 원점은 눈 한가운데.
import * as THREE from 'three';
import { Pass } from '../post/fullscreen.js';
import { HASH, NRM, bake } from '../env/textures.js';
import { ENV_GLSL, skyUniforms, VN } from '../dragon/materials.js';

export const eyeU = {
  uOpen: { value: 0 }, // 위 눈꺼풀이 열린 정도(1을 살짝 넘칠 수 있다)
  uOpenL: { value: 0 }, // 아래 눈꺼풀
  uPupilW: { value: 0.3 }, // 동공 반폭(홍채 반지름 대비)
  uGaze: { value: new THREE.Vector2(0, 0) }, // 시선(rad): x 오른쪽, y 위
  uNict: { value: 1 }, // 순막이 덮은 정도
  uGlow2: { value: 0.4 }, // 홍채 밝기
  uFrostA: { value: 1 }, // 서리 양
  uBulge: { value: 0 }, // 눈꺼풀 밑 안구의 움직임
  uBreath: { value: 0 },
};

const NX = 62; // 눈을 한 바퀴 두르는 비늘 수
const MU_MAX = 2.25;

// 눈꺼풀 선을 초점으로 하는 타원 좌표(ν 각도, μ 바깥으로). 등각 사상이라 비늘이 찌그러지지 않는다.
const SURF = /* glsl */ `
uniform float uOpen,uOpenL,uBulge,uBreath; uniform vec2 uGaze;
const float EA=0.180, ER=0.200, ETH=0.0125; const vec3 EC=vec3(0.0,0.0,-0.128);
float smaxE(float a,float b,float k){ float h=max(k-abs(a-b),0.0)/k; return max(a,b)+h*h*k*0.25; }
float gE(float x,float s){ x/=s; return exp(-x*x); }
// 얼굴 옆면의 큰 형태: 눈두덩, 광대, 콧등으로 내려가는 선
float faceZ(vec2 p){
  float x=p.x,y=p.y; float z=0.012-0.09*x*x-0.12*max(x,0.0);
  float yb=0.168-0.17*x+0.10*x*x; float d=y-yb;
  float win=smoothstep(-0.62,-0.18,x)*smoothstep(0.52,0.12,x);
  z+=0.125*win*(d<0.0?gE(d,0.046):gE(d,0.110));
  z-=0.046*gE(length(vec2(x*0.8,y+0.02)),0.23);
  z+=0.052*gE(y-(-0.168+0.06*x),0.055)*smoothstep(-0.55,-0.1,x)*smoothstep(0.75,0.1,x);
  z+=0.060*gE(length(p-vec2(-0.55,-0.17)),0.24);
  float top=0.315-0.33*smoothstep(-0.05,0.75,x)+0.06*smoothstep(-0.2,-0.7,x); float o=max(y-top+0.09,0.0); z-=6.5*o*o+14.0*o*o*o;
  float lo=max(-y-0.27,0.0); z-=1.1*lo*lo;
  return z;
}
float ballZ(vec2 p,float r){ return EC.z+sqrt(max(r*r-dot(p,p),1e-5)); }
float marg(float sn,float x0,bool up){ // 눈꺼풀 가장자리 높이
  float c=-0.030*pow(sn,1.5); float yu=0.074*pow(sn,1.25)*(1.0+0.30*x0), yl=-0.056*pow(sn,1.45)*(1.0-0.22*x0);
  float g=ETH*0.16*smoothstep(0.0,0.30,sn);
  return up?mix(c+g,yu,uOpen):mix(c-g,yl,uOpenL);
}
vec3 surfE(float nu,float m){
  float mu=max(m,0.0), q=max(-m,0.0), sv=sin(nu), cv=cos(nu); bool up=sv>=0.0; float sn=abs(sv);
  vec2 p=vec2(EA*cosh(mu)*cv, EA*sinh(mu)*sv);
  float fall=exp(-pow(mu/0.80,2.0)); p.y+=marg(sn,cv,up)*fall;
  // 안구가 눈꺼풀 밑에서 움직일 때 살짝 솟는다
  float bl=uBulge*0.010*gE(length(p-vec2(uGaze.x*0.10,0.02+uGaze.y*0.10)),0.085);
  if(q<=0.0){
    float th=ETH*(1.0+0.35*gE(mu,0.10));
    float z=smaxE(faceZ(p),ballZ(p,ER+th)+bl,0.045);
    // 눈꺼풀 주름: 뜨면 깊어진다
    float o=up?uOpen:uOpenL*0.7; z-=(0.005+(up?0.017:0.007)*o)*gE(mu-(up?0.50:0.42),0.075)*pow(sn,0.6); z+=(0.003+0.011*o)*gE(mu-(up?0.66:0.58),0.10)*pow(sn,0.6);
    z=max(z,ballZ(p,ER+0.0045));
    z+=0.006*uBreath*smoothstep(0.4,1.6,mu);
    return vec3(p,z);
  }
  // 눈꺼풀 두께: 가장자리에서 안구 쪽으로 둥글게 말려 들어간다
  float th=ETH*1.35, zm=smaxE(faceZ(p),ballZ(p,ER+th)+bl,0.045); float a=q*1.95; float dir=up?-1.0:1.0; vec2 pi=p+vec2(0.0,dir*ETH*0.62*mix(0.30,1.0,clamp(uOpen*1.6,0.0,1.0))*sin(min(a,1.5708)));
  float z=mix(ballZ(pi,ER+0.0004),zm,max(cos(a),0.0)); z-=max(a-1.5708,0.0)*0.02;
  return vec3(pi,z);
}
float metricE(float nu,float mu){ float s=sinh(mu), n=sin(nu); return EA*sqrt(s*s+n*n); }
`;

// ---- 비늘 지도: rg 법선, b 높이, a 비늘 난수 ----
const BAKE = /* glsl */ `
const float NXF=${NX}.0, CELL=6.28318531/${NX}.0;
float gB(float x,float s){ x/=s; return exp(-x*x); }
vec2 site(vec2 c,float jit){ float sh=mod(c.y,2.0)*0.5; vec3 h=h3(ivec3(int(mod(c.x,NXF)),int(c.y)+40,2),4096,9u); return vec2(c.x+0.5+sh+(h.x-0.5)*jit,c.y+0.5+(h.y-0.5)*jit); }
// x: 경계까지 거리, y: 가운데서 거리, z: 난수, w: 가운데 기준 y 위치
vec4 cells(vec2 p,float jit){
  vec2 b=floor(p), mc=vec2(0.0), mr=vec2(0.0); float md=9.0;
  for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ vec2 c=vec2(floor(p.x-mod(b.y+float(j),2.0)*0.5)+float(i),b.y+float(j)); vec2 r=site(c,jit)-p; r.y*=0.866; float d=dot(r,r); if(d<md){md=d;mr=r;mc=c;} }
  float e=9.0;
  for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ vec2 c=vec2(floor(p.x-mod(b.y+float(j),2.0)*0.5)+float(i),b.y+float(j)); vec2 r=site(c,jit)-p; r.y*=0.866; vec2 q=r-mr; if(dot(q,q)>1e-4) e=min(e,dot(0.5*(mr+r),normalize(q))); }
  vec3 h=h3(ivec3(int(mod(mc.x,NXF)),int(mc.y)+40,7),4096,5u);
  return vec4(e,sqrt(md),h.x,-mr.y);
}
float fb(vec2 p,int o,uint s){ float a=0.5,r=0.0; for(int i=0;i<o;i++){ r+=a*perlin(vec3(p,0.37+float(i)),512,s+uint(i)); p*=2.03; a*=0.5; } return r; }
vec3 H(vec2 uv){
  float nu=uv.x*6.28318531, mu=uv.y*${MU_MAX.toFixed(3)}; vec2 p=vec2(nu/CELL,mu/(CELL*0.866));
  vec2 wp=p+0.16*vec2(fb(p*0.9,2,21u),fb(p*0.9+9.0,2,23u));
  vec4 c=cells(wp,0.60);
  float gw=mix(0.030,0.055,c.z); float gr=smoothstep(0.004,gw+0.10,c.x); float dm=1.0-smoothstep(0.0,0.62,c.y);
  // 비늘: 볼록한 판, 바깥쪽 끝이 들려 다음 비늘을 덮는다
  float h=gr*(0.50+0.30*dm+0.24*c.w+0.10*(c.z-0.5));
  // 판마다 다른 결: 잔홈과 나이테
  float g1=fb(p*vec2(3.4,2.2)+c.z*17.0,3,31u), g2=fb(p*11.0+c.z*5.0,2,35u);
  float pit=smoothstep(0.30,0.55,fb(p*8.0+c.z*31.0,2,61u)); h+=gr*(0.130*g1+0.075*g2-0.09*pit); h-=gr*0.014*smoothstep(0.35,1.0,sin(c.x*46.0+c.z*20.0+g1*5.0));
  // 가장자리 이빨 빠진 자국
  h-=0.16*gr*smoothstep(0.16,0.42,fb(p*2.6+3.0,3,41u));
  // 눈꺼풀 끝: 알갱이 같은 작은 비늘과 세로 주름
  float bw=0.082; vec2 bp=vec2(fract(nu*NXF*1.5/6.28318531)-0.5,(mu-bw*0.5)/bw)*vec2(1.0,0.92); float bd=length(bp); float bead=sqrt(max(1.0-pow(bd/0.50,2.0),0.0)); h=mix(0.12+0.66*bead+0.10*g2+0.06*g1,h,smoothstep(bw*0.92,bw*1.16,mu)); gr=mix(smoothstep(0.0,0.4,bead),gr,smoothstep(bw*0.9,bw*1.1,mu));
  // 골짜기의 잔주름
  h+=(1.0-gr)*0.05*fb(p*vec2(16.0,16.0),2,51u);
  return vec3(h,c.z,gr);
}
void main(){ o=vec4(H(vUv),1.0); }`;
// 등각 좌표라 두 방향의 기울기 배율이 같다
const BAKE_N = `${NRM.replace('WRAPY', 'clamp(p.y,0,s.y-1)')} void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec2 s=vec2(textureSize(tH,0)); vec4 c=at(p); float hx=at(p+ivec2(1,0)).x-at(p-ivec2(1,0)).x, hy=at(p+ivec2(0,1)).x-at(p-ivec2(0,1)).x;
  vec2 g=vec2(hx*s.x/(2.0*6.28318531),hy*s.y/(2.0*${MU_MAX.toFixed(3)}))*${(6.28318531 / NX * 0.62).toFixed(6)}; g=clamp(g,-3.0,3.0); vec3 n=normalize(vec3(-g,1.0)); o=vec4(n.xy*0.5+0.5,clamp(c.x,0.0,1.0),c.y); }`;

// 컴파일을 미리 걸어 두는 비늘 지도 패스
export function prepareSkin(renderer) { const P = [new Pass(HASH + BAKE), new Pass(BAKE_N, { tH: { value: null } })]; Pass.warm(renderer, P); return P; }

function gridGeo(NU, NM) {
  const M = 8, W = NU + 1, P = new Float32Array(W * (NM + M + 1) * 3), I = new Uint32Array(NU * (NM + M) * 6);
  let k = 0;
  for (let j = 0; j <= NM + M; j++) for (let i = 0; i <= NU; i++) { const m = j < M ? -(1 - j / M) : ((j - M) / NM) * MU_MAX; P.set([(i / NU) * Math.PI * 2, m, 0], (j * W + i) * 3); }
  for (let j = 0; j < NM + M; j++) for (let i = 0; i < NU; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; I.set([a, c, d, a, d, b], k); k += 6; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
}

// light: 화소마다 계산하던 노이즈를 미리 구운 3D 노이즈로 바꿔 읽는다
const VN_TEX = 'uniform highp sampler3D tN3; float vN(vec3 x){ return clamp((texture(tN3,x*0.0625).a-0.5)*1.3+0.5,0.0,1.0); }';
function skinMat(map, tex, light) {
  const u = { ...eyeU, tSkin: { value: map } }; if (light) u.tN3 = { value: tex.noise };
  const VERT = `
    float nu=position.x, m=position.y; vec3 s0=surfE(nu,m); float e1=0.006;
    vec3 tU=surfE(nu+e1,m)-surfE(nu-e1,m), tV=surfE(nu,max(m,0.0)+e1)-surfE(nu,max(m,0.0)-(m>e1?e1:0.0));
    if(m<0.0) tV=surfE(nu,min(m+0.03,0.0))-surfE(nu,m-0.03);
    vec3 nB=cross(tU,tV); float ln=length(nB); nB=ln>1e-9?nB/ln:vec3(0.0,0.0,1.0); if(m<0.0) nB=normalize(nB);
    float mu0=max(m,0.0); vec2 uvS=vec2(nu/6.28318531,mu0/${MU_MAX.toFixed(3)});
    float hS=textureLod(tSkin,uvS,1.0).b; float met=metricE(nu,mu0);
    vec3 pS=s0+nB*(hS-0.45)*met*${((2 * Math.PI) / NX * 0.40).toFixed(5)}*(m<0.0?0.0:smoothstep(0.0,0.05,mu0));`;
  const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, side: THREE.DoubleSide });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, skyUniforms(), { uRim: { value: 1 } }, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform sampler2D tSkin; ${SURF}\n varying vec3 vTu,vTv,vNb,vWP; varying vec3 vNm;`)
      .replace('#include <beginnormal_vertex>', `${VERT}\n vec3 objectNormal=nB; vTu=normalize(tU+vec3(1e-7,0.0,0.0)); vTv=normalize(tV+vec3(0.0,1e-7,0.0)); vNb=nB; vNm=vec3(uvS,m);`)
      .replace('#include <begin_vertex>', 'vec3 transformed=pS;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vWP=(modelMatrix*vec4(transformed,1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${ENV_GLSL}\n${light ? VN_TEX : VN}
      uniform sampler2D tSkin; uniform float uFrostA,uOpen; varying vec3 vTu,vTv,vNb,vWP; varying vec3 vNm; vec3 gN; float gOcc,gFr,gRough,gSpark;
      float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*0.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }`)
      .replace('#include <map_fragment>', `
        vec4 q=texture2D(tSkin,vNm.xy); vec2 nt=q.xy*2.0-1.0; float hh=q.b, id=q.a, mu=max(vNm.z,0.0); float rim=smoothstep(0.004,-0.05,vNm.z); hh=mix(hh,0.55,rim); id=mix(id,0.5,rim);
        vec3 nb=normalize(vNb), tu=normalize(vTu), tv=normalize(vTv); nt*=1.0-rim;
        gN=normalize(nb*sqrt(max(1.0-dot(nt,nt),0.05))+tu*nt.x+tv*nt.y);
        vec3 p=vWP; float n1=vN(p*7.0), n2=vN(p*26.0+3.0), n3=vN(p*95.0), n4=vN(p*330.0);
        float cav=smoothstep(0.10,0.46,hh);
        // 비늘 색: 짙은 청록 바탕, 판마다 구리빛·올리브빛이 섞인다
        vec3 al=mix(vec3(0.014,0.024,0.032),vec3(0.040,0.058,0.062),id); al=mix(al,vec3(0.105,0.066,0.036),smoothstep(0.52,0.95,n1*0.6+id*0.55)*0.8);
        al=mix(al,vec3(0.022,0.015,0.018),smoothstep(0.75,0.98,1.0-id+n2*0.2)*0.8);
        al*=0.70+0.45*n2+0.35*(n3-0.5); al*=mix(0.10,1.0,cav); al+=vec3(0.060,0.050,0.036)*smoothstep(0.60,0.92,hh)*(0.4+0.6*n3); // 닳은 모서리
        float lid=exp(-mu/0.13); al=mix(al,vec3(0.050,0.030,0.028)*(0.6+0.7*n3)*mix(0.35,1.0,cav),lid*0.55); // 얇은 눈꺼풀 살
        al=mix(al,vec3(0.030,0.012,0.011),rim); gRough=mix(mix(0.70,0.30+0.18*id+0.18*(n3-0.5),cav),0.22,rim*0.85);
        // 서리: 골짜기와 위쪽 면, 바람 맞는 쪽에 무리 지어 앉은 결정
        float up=gN.y*0.55+0.45*nb.y; float patchy=smoothstep(0.30,0.75,vN(p*vec3(5.5,7.5,6.0)+11.0)*0.75+0.25*n1+0.30*nb.y);
        float fz=(1.0-smoothstep(0.10,0.55,hh))*0.34+up*0.62+(patchy-0.5)*1.25+(n2-0.5)*0.75+(n3-0.5)*0.55;
        gFr=smoothstep(0.16,0.62,fz)*uFrostA*(1.0-rim); gFr*=mix(1.0,1.0-0.92*exp(-mu/0.30),clamp(uOpen,0.0,1.0)); float grain=0.40+1.0*n4; gFr=clamp(gFr*grain*1.25,0.0,1.0);
        al=mix(al,vec3(0.50,0.56,0.70)*(0.65+0.7*n4),gFr*0.88); gRough=mix(gRough,0.55,gFr);
        vec3 jit=vec3(vN(p*820.0),vN(p*820.0+17.0),n4)*2.6-1.3; gSpark=gFr; gN=normalize(gN+jit*gFr*0.22+vec3(n4-0.5,n3-0.5,0.0)*0.10*(1.0-rim));
        gOcc=mix(0.20,1.0,cav)*mix(1.0,mix(0.05,0.42,clamp(uOpen*1.4,0.0,1.0)),rim)*mix(1.0,mix(0.45,0.85,clamp(uOpen,0.0,1.0)),exp(-mu/0.045)*(1.0-rim));
        diffuseColor.rgb=al;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gRough;')
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(gN,0.0)).xyz);')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.specularColor=mix(vec3(0.050,0.056,0.062),vec3(0.03),gFr); material.specularColorBlended=material.specularColor;')
      .replace('#include <aomap_fragment>', `
        // 눈구멍과 눈두덩 아래는 하늘빛이 덜 든다
        float sock=1.0-0.68*exp(-pow(length(vec2(vWP.x*0.72,vWP.y-0.060))/0.125,2.0)); gOcc*=sock;
        reflectedLight.indirectDiffuse*=gOcc; vec3 V=normalize(cameraPosition-vWP);
        reflectedLight.indirectSpecular+=envSpec(gN,V,material.specularColor,gRough)*gOcc*0.62;
        // 얼음 알갱이의 반짝임
        vec2 sq=vWP.xy*520.0+vWP.z*130.0, sc=floor(sq); float r1=h21(sc), r2=h21(sc+7.0), r3=h21(sc+13.0); vec3 sn=normalize(vec3(r1*2.0-1.0,r2*2.0-1.0,0.9)); vec3 Hs=normalize(V+uKeyDir);
        vec2 sd=sq-sc-0.5-vec2(r1-0.5,r2-0.5)*0.36; float sw=max(mix(0.030,0.075,fract(r3*37.0)),0.10*dot(fwidth(vWP.xy*520.0),vec2(0.5))); float dot2=exp(-dot(sd,sd)/sw);
        reflectedLight.directSpecular+=uKeyCol*pow(max(dot(sn,Hs),0.0),220.0)*step(0.80,r3)*dot2*gSpark*6.0;`);
  };
  mat.customProgramCacheKey = () => 'eyeskin';
  const depth = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
  depth.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform sampler2D tSkin; ${SURF}`).replace('#include <begin_vertex>', `${VERT}\n vec3 transformed=pS;`); };
  depth.customProgramCacheKey = () => 'eyeskin-depth';
  return { mat, depth };
}

function ballMat() {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, skyUniforms(), { uRim: { value: 1 } }, eyeU);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP,vWP;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vWP=(modelMatrix*vec4(transformed,1.0)).xyz; vP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${ENV_GLSL}\n${VN}\n${SURF}
      uniform float uPupilW,uNict,uGlow2; varying vec3 vP,vWP; vec3 gN0,gC;
      mat3 gazeM(){ float a=uGaze.x,b=-uGaze.y; float ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b); mat3 Y=mat3(ca,0.0,-sa,0.0,1.0,0.0,sa,0.0,ca), X=mat3(1.0,0.0,0.0,0.0,cb,sb,0.0,-sb,cb); return Y*X; }`)
      .replace('#include <map_fragment>', `
        vec3 V=normalize(cameraPosition-vWP), N=normalize(vWP-EC); mat3 G=gazeM(); vec3 pl=transpose(G)*N, vl=transpose(G)*V, ll=transpose(G)*uKeyDir;
        // 각막: 앞이 살짝 더 볼록하다. 홍채는 그 아래 평면에 있어 굴절로 깊이가 생긴다
        float rr=length(pl.xy); float cor=1.0-smoothstep(0.50,0.80,rr); vec3 nl=normalize(vec3(pl.xy*(1.0+0.42*cor),pl.z)); gN0=G*nl;
        vec3 rf=refract(-vl,nl,1.0/1.35); float ti=(0.66-pl.z)/min(rf.z,-0.05); vec2 q=(pl.xy+rf.xy*max(ti,0.0))/0.74; float r=length(q), th=atan(q.y,q.x);
        // 세로로 찢어진 동공
        float ph=0.60, pw=uPupilW; float yy=clamp(q.y/ph,-1.0,1.0); float wob=(vN(vec3(q.y*13.0,step(0.0,q.x)*9.0,1.0))-0.5)*0.020; float sl=pw*pow(max(1.0-yy*yy,0.0),mix(1.25,0.8,smoothstep(0.1,0.45,pw)))+wob*(1.0-yy*yy); float dp=(abs(q.x)-sl);
        float pup=1.0-smoothstep(-0.006,0.016,dp); if(abs(q.y)>ph) pup=0.0;
        // 홍채 섬유: 동공에서 방사형으로 뻗고, 동공이 좁아지면 결이 당겨진다
        float rp=clamp((length(vec2(max(dp,0.0),0.0))+0.0)/(1.0-0.45*pw),0.0,1.2); float ra=mix(r,rp,0.45);
        float f1=vN(vec3(th*17.0,ra*2.6,1.0)), f2=vN(vec3(th*41.0,ra*4.2,5.0)), f3=vN(vec3(q*9.0,3.0)), f4=vN(vec3(th*88.0,ra*7.0,9.0));
        float fib=0.38+0.95*pow(f1,1.5)+0.55*(f2-0.45)+0.35*(f4-0.5); float cry=smoothstep(0.60,0.80,vN(vec3(th*7.0,ra*7.5,2.0)));
        vec3 c0=vec3(1.18,0.46,0.046), c1=vec3(0.98,0.21,0.011), c2=vec3(0.36,0.042,0.005);
        vec3 ir=mix(c0,c1,smoothstep(0.05,0.42,ra)); ir=mix(ir,c2,smoothstep(0.42,0.95,r)); ir*=fib; ir=mix(ir,ir*vec3(0.42,0.30,0.25),cry*0.7); ir+=vec3(1.0,0.60,0.14)*smoothstep(0.72,0.95,vN(vec3(th*46.0,r*9.0,3.0)))*0.35*(1.0-smoothstep(0.45,0.9,r));
        ir+=vec3(1.1,0.50,0.07)*exp(-pow(max(dp,0.0)/0.05,2.0))*0.50; ir*=1.0-0.93*smoothstep(0.74,1.0,r); // 홍채 테두리
        // 각막이 모은 빛이 반대편 홍채를 더 밝힌다
        float ca=0.55+0.95*smoothstep(-0.9,0.9,dot(q,-normalize(ll.xy+1e-4)));
        vec3 scl=vec3(0.040,0.024,0.018)*(0.6+0.8*f3)+vec3(0.06,0.010,0.006)*smoothstep(0.62,0.80,vN(vec3(pl.xy*21.0,4.0)));
        float isc=smoothstep(0.93,1.03,r); vec3 col=ir*ca*uGlow2; col=mix(col,vec3(0.0015,0.0012,0.002),pup); col=mix(col,scl*0.30,isc);
        // 눈꺼풀 그늘
        vec2 e=vWP.xy; float x0=clamp(e.x/EA,-1.0,1.0), sn=sqrt(max(1.0-x0*x0,0.0)); float du=marg(sn,x0,true)-ETH*0.6-e.y, dl=e.y-(marg(sn,x0,false)+ETH*0.6); float sh=smoothstep(-0.004,0.040,du)*mix(0.55,1.0,smoothstep(-0.002,0.020,dl))*mix(0.35,1.0,smoothstep(0.0,0.4,sn)); col*=mix(0.10,1.0,sh);
        // 순막: 눈을 뜬 직후 앞쪽(오른쪽)으로 걷힌다
        float nx=mix(1.35,-1.35,uNict)+0.16*pl.y*pl.y; float nc=smoothstep(-0.02,0.02,pl.x-nx); vec3 milk=mix(col,vec3(0.17,0.15,0.20)*(0.5+0.7*vN(vec3(pl.xy*5.0,1.0)))+col*0.25,0.74); col=mix(col,milk*mix(0.3,1.0,sh),nc); col+=vec3(0.25,0.20,0.22)*exp(-pow((pl.x-nx-0.012)/0.014,2.0))*0.35*sh;
        gC=col; diffuseColor.rgb=mix(vec3(0.0),scl,isc)*sh;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=0.10;')
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(gN0,0.0)).xyz);')
      .replace('#include <aomap_fragment>', `
        vec3 R=reflect(-V,gN0); vec3 sk=envRadiance(R,0.02);
        // 각막에 비친 세상: 밝은 지평선 띠, 그 위 하늘, 산등성이. 위쪽은 눈두덩이 가린다
        float az=max(dot(normalize(R.xz+1e-5),normalize(uSunDir.xz)),0.0); float hz=0.05+0.10*vN(vec3(R.x*5.0,R.z*5.0,2.0))+0.04*vN(vec3(R.x*17.0,R.z*17.0,6.0));
        float band=exp(-pow(max(R.y-hz,0.0)/0.20,1.3))*smoothstep(hz-0.012,hz+0.012,R.y); vec3 warm=uGlow/max(max(uGlow.x,uGlow.y),uGlow.z);
        sk=sk*1.4+warm*band*(0.25+5.5*pow(az,3.0))*uGlow2*1.5; sk=mix(sk,uCloudShade*0.25,smoothstep(hz+0.01,hz-0.01,R.y)*smoothstep(-0.16,-0.10,R.y)*0.9);
        float brow=1.0-smoothstep(0.34,0.70,R.y+0.10*vN(vec3(R.xz*6.0,1.0))); float F=0.030+0.970*pow(1.0-max(dot(gN0,V),0.0),5.0);
        // 아래 눈꺼풀에 고인 눈물띠
        float tear=smoothstep(0.0055,0.0,dl)*smoothstep(0.0,0.3,sn)*uOpen;
        float wd=dot(R,uKeyDir); float win=smoothstep(0.99905,0.99955,wd)*1.6+0.16*smoothstep(0.985,0.9995,wd);
        reflectedLight.directSpecular*=0.0; reflectedLight.indirectSpecular+=(sk*F*3.0*brow+uKeyCol*win*2.6)*sh+tear*(sk*0.35+warm*0.10); reflectedLight.indirectDiffuse*=0.6; reflectedLight.indirectDiffuse+=gC;`);
  };
  m.customProgramCacheKey = () => 'eyeball';
  return m;
}

const hs = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const lerp3 = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = [x - i, y - j, z - k].map((t) => t * t * (3 - 2 * t)); let r = 0; for (let c = 0; c < 8; c++) { const a = c & 1, b = (c >> 1) & 1, d = c >> 2; r += hs(i + a, j + b, k + d) * (a ? f[0] : 1 - f[0]) * (b ? f[1] : 1 - f[1]) * (d ? f[2] : 1 - f[2]); } return r; };
const clump = (p) => Math.max(0.02, (lerp3(p.x * 34, p.y * 34, p.z * 34) * 0.65 + lerp3(p.x * 90, p.y * 90, p.z * 90) * 0.35 - 0.36) * 3.2); // 서리가 무리 지어 자라는 자리
// 서리 바늘: 바위 표면에서 자라난 얼음 결정
// 가까이서 보는 서리 낀 돌: 어두운 돌 위로 알갱이진 서리 결정이 자란다. 결은 3D 노이즈라 어느 각도에서도 늘어나지 않는다
export const rockU = { uRockKey: { value: new THREE.Vector3(1, 1, 1) }, uTw: { value: 0 } };
function frostRock(tex, light) {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, skyUniforms(), { uRim: { value: 1 }, tN3: { value: tex.noise } }, rockU);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP,vWN;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vWP=(modelMatrix*vec4(transformed,1.0)).xyz; mat3 mR=mat3(modelMatrix); vWN=normalize(mR*(objectNormal/vec3(dot(mR[0],mR[0]),dot(mR[1],mR[1]),dot(mR[2],mR[2]))));');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${ENV_GLSL}
        uniform highp sampler3D tN3; uniform vec3 uRockKey; uniform float uTw; varying vec3 vWP,vWN; float gF,gS; vec3 gN;
        float hR(vec3 p){ return 0.0042*texture(tN3,p*7.0).a${light ? '' : '+0.0016*texture(tN3,p*24.0+0.37).a'}; } // 돌의 굴곡(m)
        float hF(vec3 p){ return 0.00062*texture(tN3,p*62.0+0.11).b${light ? '' : '+0.00040*texture(tN3,p*150.0+0.7).b'}; } // 서리 알갱이(m)
        const vec2 E=vec2(0.0007,0.0);
        vec3 gradR(vec3 p){ return (vec3(hR(p+E.xyy),hR(p+E.yxy),hR(p+E.yyx))-hR(p))/E.x; }
        vec3 gradF(vec3 p){ return (vec3(hF(p+E.xyy),hF(p+E.yxy),hF(p+E.yyx))-hF(p))/E.x; }`)
      .replace('#include <map_fragment>', `
        vec3 n0=normalize(vWN); vec4 a=texture(tN3,vWP*6.0+0.21), b=texture(tN3,vWP*21.0+0.53), c=texture(tN3,vWP*70.0);
        vec3 g1=gradR(vWP); vec3 n1=normalize(n0-1.25*(g1-dot(g1,n0)*n0));
        // 위를 보는 면, 모서리, 우묵한 곳부터 서리가 앉는다
        float m=smoothstep(0.26,0.74,n1.y*0.52+0.40+(a.a-0.5)*0.75+(b.a-0.5)*0.55), gr=c.b;
        gF=clamp(m*1.35-0.55*(1.0-gr)*(1.0-m*0.6),0.0,1.0)*smoothstep(0.02,0.20,m);
        vec3 g2=gradF(vWP); gN=normalize(n1-(0.55+1.5*gF)*(g2-dot(g2,n1)*n1));
        vec3 stone=mix(vec3(0.020,0.021,0.028),vec3(0.092,0.088,0.100),smoothstep(0.30,0.72,a.a*0.5+b.a*0.5)); stone*=0.55+0.9*c.a; stone+=vec3(0.10,0.095,0.11)*smoothstep(0.74,0.90,b.b)*0.5;
        diffuseColor.rgb=mix(stone,vec3(0.74,0.83,0.98)*(0.40+0.92*gr),gF);
        // 결정면의 반짝임
        vec3 q=vWP*760.0, ce=floor(q); float rn=fract(sin(dot(ce,vec3(12.9898,78.233,37.719)))*43758.5453); gS=step(0.955,rn)*smoothstep(0.42,0.08,length(fract(q)-0.5))*gF*pow(0.5+0.5*sin(uTw*(1.2+3.0*fract(rn*91.7))+rn*900.0),5.0);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(0.78,0.46,gF);')
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(gN,0.0)).xyz);')
      .replace('#include <aomap_fragment>', `vec3 V=normalize(cameraPosition-vWP); float oc=0.55+0.45*gr;
        reflectedLight.directDiffuse*=uRockKey*oc; reflectedLight.directSpecular*=uRockKey*0.8;
        reflectedLight.indirectDiffuse*=oc; reflectedLight.indirectSpecular+=envSpec(gN,V,vec3(0.04),mix(0.6,0.35,gF))*(0.5+0.6*gF);
        reflectedLight.indirectDiffuse+=gF*gr*uMid*0.16*min(uRockKey.y,1.0)+gS*(uMid*1.6+uKeyCol*uRockKey*1.3);`);
  };
  m.customProgramCacheKey = () => 'frostrock';
  return m;
}

// 얼음 바늘 하나는 밑동 세 점과 끝 한 점짜리 세모뿔. 수만 개를 한 덩어리로 묶는 편이 인스턴싱보다 빠르다
const RC = [[0, 1], [0.866, -0.5], [-0.866, -0.5]];
function needleIndex(n) { const I = new Uint32Array(n * 9); for (let i = 0; i < n; i++) { const b = i * 4; I.set([b, b + 1, b + 3, b + 1, b + 2, b + 3, b + 2, b, b + 3], i * 9); } return new THREE.BufferAttribute(I, 1); }
function frostNeedles(geo, matrix, count, seed, tips, keep, thick) {
  let left = keep;
  let s = seed; const R = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const P = geo.attributes.position, I = geo.index, T = I.count / 3, cum = new Float32Array(T); let sum = 0;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), V = (i, o) => o.fromBufferAttribute(P, i).applyMatrix4(matrix);
  for (let t = 0; t < T; t++) { V(I.getX(t * 3), a); V(I.getX(t * 3 + 1), b); V(I.getX(t * 3 + 2), c); n.crossVectors(b.sub(a), c.sub(a)); const ar = n.length(); n.normalize(); sum += ar * Math.max(0.05, 0.30 + n.y * 1.1 + n.z * 0.20) * Math.pow(clump(a), 2); cum[t] = sum; }
  const NP = new Float32Array(count * 12), NN = new Float32Array(count * 12), ref = new THREE.Vector3(0.31, 0.52, 0.79), d = new THREE.Vector3(), p = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), r1 = new THREE.Vector3();
  let made = 0;
  for (let i = 0; i < count; i++) {
    const r = R() * sum; let lo = 0, hi = T - 1; while (lo < hi) { const k = (lo + hi) >> 1; if (cum[k] < r) lo = k + 1; else hi = k; }
    V(I.getX(lo * 3), a); V(I.getX(lo * 3 + 1), b); V(I.getX(lo * 3 + 2), c); let u = R(), v = R(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
    p.copy(a).multiplyScalar(1 - u - v).addScaledVector(b, u).addScaledVector(c, v); n.crossVectors(b.clone().sub(a), c.clone().sub(a)).normalize();
    d.copy(n).add(new THREE.Vector3((R() - 0.5) * 1.5, (R() - 0.5) * 1.1 + 0.25, (R() - 0.5) * 1.5)).normalize();
    const L = 0.0013 + 0.0098 * Math.pow(R(), 2.6), w = (0.00022 + L * 0.034 * (0.7 + R() * 0.6)) * thick, o = made * 12;
    // 카메라 반대쪽 면에 난 바늘은 뺀다. 끝만 흐린 바위 가장자리 밖으로 나와 공중에 뜬 것처럼 보인다(윗면은 윤곽을 위해 조금 남긴다)
    if (n.x * (-0.075 - p.x) + n.y * (0.012 - p.y) + n.z * (2.6 - p.z) < (n.y > 0.3 ? -0.9 : 0)) continue; made++;
    e1.crossVectors(d, ref).normalize(); e2.crossVectors(e1, d);
    for (let k = 0; k < 3; k++) { r1.copy(e1).multiplyScalar(RC[k][0]).addScaledVector(e2, RC[k][1]); r1.toArray(NN, o + k * 3); NP[o + k * 3] = p.x + r1.x * w; NP[o + k * 3 + 1] = p.y + r1.y * w; NP[o + k * 3 + 2] = p.z + r1.z * w; }
    d.toArray(NN, o + 9); NP[o + 9] = p.x + d.x * L; NP[o + 10] = p.y + d.y * L; NP[o + 11] = p.z + d.z * L;
    // 빛을 받아 반짝일 바늘 몇 개를 고른다: 카메라 쪽을 보고, 화면 안에 있고, 서로 떨어진 것
    if (left > 0 && d.z > 0.12 && L > 0.0032) { const tx = p.x + d.x * L, ty = p.y + d.y * L, tz = p.z + d.z * L + 0.001, k = 2.6 - tz, nx = (tx + 0.075) / k / 0.2118, ny = (ty - 0.012) / k / 0.1191; if (Math.abs(nx) < 0.96 && ny > -0.94 && tips.every((q) => Math.hypot(q[3] - nx, (q[4] - ny) * 0.56) > 0.055)) { tips.push([tx, ty, tz, nx, ny]); left--; } }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(NP.slice(0, made * 12), 3)); g.setAttribute('normal', new THREE.BufferAttribute(NN.slice(0, made * 12), 3)); g.setIndex(needleIndex(made)); return new THREE.Mesh(g);
}

export function createEyeSet(renderer, tex, rocks, sky, passes, { skin = 4096, grid = [900, 290], frost = 1, light = false } = {}) {
  const scene = new THREE.Scene(); scene.matrixAutoUpdate = false;
  scene.add(new THREE.Mesh(sky.dome.geometry, sky.dome.material)); scene.children[0].frustumCulled = false; scene.children[0].renderOrder = -10;
  const map = bake(renderer, passes, skin, skin / 4, Math.min(8, renderer.capabilities.getMaxAnisotropy()), THREE.ClampToEdgeWrapping), { mat, depth } = skinMat(map, tex, light);
  const face = new THREE.Mesh(gridGeo(...grid), mat); face.customDepthMaterial = depth; face.frustumCulled = false; face.castShadow = face.receiveShadow = true; scene.add(face);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.2, 96, 64), ballMat()); ball.position.set(0, 0, -0.128); ball.receiveShadow = true; scene.add(ball);

  // 앞쪽 바위
  const rg = new THREE.Group(); scene.add(rg); const rm = frostRock(tex, frost < 0.5);
  const ice = new THREE.MeshStandardMaterial({ color: '#c9d6ee', roughness: 0.28, metalness: 0 });
  ice.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, skyUniforms(), { uRim: { value: 1 } }, rockU);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP,vWN; varying float vH;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vWP=transformed; vWN=normal; vH=float(gl_VertexID%4==3);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${ENV_GLSL}\nuniform vec3 uRockKey; varying vec3 vWP,vWN; varying float vH;`).replace('#include <map_fragment>', 'diffuseColor.rgb*=0.80+0.75*vH;')
      .replace('#include <aomap_fragment>', 'vec3 V=normalize(cameraPosition-vWP); vec3 Nn=normalize(vWN); reflectedLight.indirectSpecular+=envSpec(Nn,V,vec3(0.06),0.25)*1.6; reflectedLight.directDiffuse*=uRockKey; reflectedLight.directDiffuse+=diffuseColor.rgb*(uKeyCol*uRockKey*0.30+uMid*0.42)*(0.25+vH); reflectedLight.indirectDiffuse*=0.45+0.75*vH;');
  };
  ice.customProgramCacheKey = () => 'ice';
  const tips = [];
  const put = (k, pos, rot, s, n, seed, glints) => {
    const m = new THREE.Mesh(rocks[k], rm); m.position.set(...pos); m.rotation.set(...rot); m.scale.set(...s); m.castShadow = m.receiveShadow = true; m.updateMatrix(); m.frustumCulled = false; rg.add(m);
    const f = frostNeedles(rocks[k], m.matrix, Math.round(n * frost), seed, tips, glints, frost < 1 ? 1.5 : 1); f.material = ice; f.frustumCulled = false; f.receiveShadow = true; rg.add(f);
  };
  put('boulA', [-0.150, -0.215, 1.250], [0.10, 2.3, 0.10], [0.105, 0.165, 0.048], 18000, 5, 9);
  put('boulB', [-0.300, -0.170, 1.225], [-0.1, 0.4, -0.16], [0.100, 0.210, 0.046], 22000, 6, 10);
  put('colB', [0.040, -0.262, 1.262], [0.0, 1.1, -0.30], [0.060, 0.046, 0.036], 5000, 8, 3);
  put('colA', [-0.235, -0.250, 1.285], [0.1, 2.0, 0.22], [0.050, 0.050, 0.030], 5000, 9, 2);

  // 얼음 반짝임: 초점이 떠나면 착란원 크기의 빛망울로 풀린다. 피사계 심도 뒤에 따로 얹어 또렷한 원으로 남긴다
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(tips.flatMap((q) => q.slice(0, 3)), 3)); gg.setAttribute('aG', new THREE.Float32BufferAttribute(tips.flatMap((_, i) => { const a = Math.sin(i * 12.9898 + 4.1) * 43758.5453, b = Math.sin(i * 78.233 + 1.7) * 24634.6345; return [a - Math.floor(a), b - Math.floor(b)]; }), 2));
  const glint = new THREE.Points(gg, new THREE.ShaderMaterial({
    uniforms: { ...skyUniforms(), uLens: { value: new THREE.Vector4() }, uT: { value: 0 }, uPx: { value: 1 }, uAmt: { value: 1 } }, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: `attribute vec2 aG; uniform vec4 uLens; uniform float uT,uPx,uAmt; uniform vec3 uKeyCol,uMid; varying vec3 vC; varying float vR;
      void main(){ vec4 v=viewMatrix*vec4(position,1.0); float z=-v.z; vR=length(vec2(min(abs(uLens.x*(z-uLens.y)/z),uLens.z*1.1),1.5*uPx)); float tw=0.25+0.75*pow(0.5+0.5*sin(uT*(1.1+1.9*aG.x)+aG.y*40.0),3.0);
        vec3 c=mix(uMid,uKeyCol,0.35+0.5*aG.y); c/=max(c.r,max(c.g,c.b)); vC=mix(vec3(0.75,0.85,1.0),c,0.55)*min((60.0+230.0*aG.x*aG.x)*uPx*uPx/(vR*vR),4.5)*tw*uAmt; gl_Position=projectionMatrix*v; gl_PointSize=2.0*vR+2.0; }`,
    fragmentShader: `varying vec3 vC; varying float vR; void main(){ float r=length(gl_PointCoord*2.0-1.0)*(vR+1.0)/vR; float a=mix(exp(-r*r*5.0)*1.6,smoothstep(1.0,1.0-min(2.2/vR,0.9),r)*(0.72+0.42*r*r*r),smoothstep(3.0,8.0,vR)); if(a<=0.001) discard; gl_FragColor=vec4(vC*a,0.0); }`,
  })); glint.frustumCulled = false; const overlay = new THREE.Scene(); overlay.add(glint);

  // 비늘에 돋은 서리 바늘. 눈꺼풀이 열리면 부러져 떨어진다
  const NN = Math.round(13000 * frost), NP = new Float32Array(NN * 12), NV = new Float32Array(NN * 12), NA = new Float32Array(NN * 16), ND = new Float32Array(NN * 12), ng = new THREE.BufferGeometry();
  let q0 = 4242; const Q = () => { q0 = (q0 * 16807) % 2147483647; return q0 / 2147483647; };
  for (let i = 0; i < NN; i++) { const lash = i < 4200 * frost, nu = lash ? (Q() < 0.62 ? Q() * Math.PI : Math.PI + Q() * Math.PI) : Q() * Math.PI * 2, mu = lash ? 0.005 + Q() * Q() * 0.10 : 0.1 + Q() * 1.75; const A = [nu, mu, lash ? 0.0026 + 0.0105 * Math.pow(Q(), 1.8) : 0.0020 + 0.0090 * Math.pow(Q(), 2.4), Q()], D = [(Q() - 0.5) * 1.7, (Q() - 0.5) * 1.5, Q() * 0.5];
    for (let k = 0; k < 4; k++) { const v = k < 3 ? [RC[k][0], 0, RC[k][1]] : [0, 1, 0]; NA.set(A, (i * 4 + k) * 4); ND.set(D, (i * 4 + k) * 3); NP.set(v, (i * 4 + k) * 3); NV.set(v, (i * 4 + k) * 3); } }
  ng.setAttribute('position', new THREE.BufferAttribute(NP, 3)); ng.setAttribute('normal', new THREE.BufferAttribute(NV, 3)); ng.setAttribute('aN', new THREE.BufferAttribute(NA, 4)); ng.setAttribute('aD', new THREE.BufferAttribute(ND, 3)); ng.setIndex(needleIndex(NN));
  const hoar = new THREE.MeshStandardMaterial({ color: '#c9d6ee', roughness: 0.3 });
  hoar.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, skyUniforms(), { uRim: { value: 1 }, uFrostA: eyeU.uFrostA }, eyeU);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${SURF}\n${VN}\n attribute vec4 aN; attribute vec3 aD; uniform float uFrostA; varying vec3 vWP,vWN; varying float vH;`)
      .replace('#include <beginnormal_vertex>', `vec3 s0=surfE(aN.x,aN.y); vec3 tU=surfE(aN.x+0.01,aN.y)-surfE(aN.x-0.01,aN.y), tV=surfE(aN.x,aN.y+0.01)-s0; vec3 nB=normalize(cross(tU,tV));
        float lidM=1.0-smoothstep(0.20,0.45,aN.y); float keep=smoothstep(0.46,0.80,vN(s0*vec3(5.5,7.5,6.0)+11.0)*0.75+0.45*max(nB.y,0.0)+0.12*aN.w); keep=max(keep,step(aN.y,0.105)); keep*=1.0-lidM*smoothstep(aN.w*0.5,aN.w*0.5+0.10,uOpen); float len=aN.z*keep*uFrostA;
        vec3 dr=normalize(nB*0.8+aD+vec3(0.0,0.20,0.0)); vec3 b1=normalize(cross(dr,vec3(0.31,0.52,0.79))), b2=cross(b1,dr); float w=(0.00026+aN.z*0.045)*step(1e-5,len);
        vec3 objectNormal=normalize(b1*normal.x+b2*normal.z+dr*(0.1+normal.y));`)
      .replace('#include <begin_vertex>', 'vec3 transformed=s0+nB*0.0008+dr*(position.y*len)+(b1*position.x+b2*position.z)*w;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vWP=transformed; vWN=objectNormal; vH=position.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${ENV_GLSL}\nvarying vec3 vWP,vWN; varying float vH;`).replace('#include <map_fragment>', 'diffuseColor.rgb*=0.50+0.6*vH;')
      .replace('#include <aomap_fragment>', 'vec3 V=normalize(cameraPosition-vWP); reflectedLight.indirectSpecular+=envSpec(normalize(vWN),V,vec3(0.06),0.25)*1.5; reflectedLight.directDiffuse+=diffuseColor.rgb*uKeyCol*0.12; reflectedLight.indirectDiffuse*=0.45+0.75*vH;');
  };
  hoar.customProgramCacheKey = () => 'hoar';
  const needles = new THREE.Mesh(ng, hoar); needles.frustumCulled = false; needles.receiveShadow = true; scene.add(needles);

  // 눈두덩을 따라 난 뿔 가시
  const hornM = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.42 });
  hornM.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, skyUniforms(), { uRim: { value: 1 } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aT; varying vec3 vWP,vWN; varying vec2 vT;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vWP=transformed; vWN=objectNormal; vT=aT;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${ENV_GLSL}\n${VN}\nvarying vec3 vWP,vWN; varying vec2 vT; float gR,gF;`).replace('#include <map_fragment>', `
        float n=vN(vWP*160.0), f=vN(vec3(vT.x*60.0,vT.y*4.0,1.0)), st=vN(vec3(vT.y*38.0,vT.x*3.0,2.0)); vec3 al=mix(vec3(0.022,0.020,0.021),vec3(0.105,0.078,0.056),smoothstep(0.05,0.65,vT.x+(n-0.5)*0.2)); al=mix(al,vec3(0.34,0.28,0.20),smoothstep(0.55,1.0,vT.x+(st-0.5)*0.3)*0.8); al*=0.55+0.5*f+0.4*st;
        gF=smoothstep(0.50,0.85,normalize(vWN).y*0.7+0.55*vN(vWP*42.0)+0.25*(n-0.5))*(0.5+0.8*vN(vWP*330.0)); al=mix(al,vec3(0.50,0.56,0.70),clamp(gF,0.0,1.0)*0.8); gR=mix(0.50,0.34,vT.x)+0.25*gF; diffuseColor.rgb=al;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;').replace('#include <aomap_fragment>', 'vec3 V=normalize(cameraPosition-vWP); float oc=smoothstep(0.0,0.22,vT.x); reflectedLight.indirectDiffuse*=0.35+0.65*oc; reflectedLight.indirectSpecular+=envSpec(normalize(vWN),V,vec3(0.05),gR)*0.8*oc;');
  };
  hornM.customProgramCacheKey = () => 'browhorn';
  const spike = (pts, r0) => {
    const c = new THREE.CatmullRomCurve3(pts.map((a) => new THREE.Vector3(...a)), false, 'centripetal'), SG = 40, SD = 18, P = [], N = [], T = [], I = [], F = c.computeFrenetFrames(SG), v = new THREE.Vector3(), n = new THREE.Vector3();
    for (let i = 0; i <= SG; i++) { const t = i / SG, r = r0 * Math.pow(1 - t, 0.78) * (1 + 0.10 * Math.pow(Math.abs(Math.sin(t * 15 * Math.PI)), 0.7) * (1 - t)) + 0.0004; c.getPointAt(t, v); for (let j = 0; j < SD; j++) { const a = (j / SD) * Math.PI * 2; n.copy(F.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(F.binormals[i], Math.sin(a)); P.push(v.x + n.x * r, v.y + n.y * r, v.z + n.z * r); N.push(n.x, n.y, n.z); T.push(t, a / 6.2832); } }
    for (let i = 0; i < SG; i++) for (let j = 0; j < SD; j++) { const a = i * SD + j, b = i * SD + ((j + 1) % SD), d = a + SD, e = b + SD; I.push(a, b, e, a, e, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I);
    const m = new THREE.Mesh(g, hornM); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
  };
  // GLSL faceZ와 같은 얼굴 높이(뿔 밑동 자리 잡기용)
  const ss = (a, b, x) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); }, ga = (x, s) => Math.exp(-(x / s) * (x / s));
  const faceZ = (x, y) => { let z = 0.012 - 0.09 * x * x - 0.12 * Math.max(x, 0); const d = y - (0.168 - 0.17 * x + 0.1 * x * x); z += 0.125 * ss(-0.62, -0.18, x) * ss(0.52, 0.12, x) * (d < 0 ? ga(d, 0.046) : ga(d, 0.11)); return z; };
  for (const [x, L, r] of [[0.225, 0.045, 0.0125], [0.135, 0.066, 0.0165], [0.030, 0.094, 0.0215], [-0.095, 0.130, 0.0275], [-0.240, 0.165, 0.033], [-0.400, 0.20, 0.038]]) {
    const y = 0.168 - 0.17 * x + 0.1 * x * x + 0.028, z = faceZ(x, y);
    spike([[x + L * 0.05, y - L * 0.10, z - r * 2.2], [x - L * 0.10, y + L * 0.26, z + L * 0.16], [x - L * 0.42, y + L * 0.62, z + L * 0.36], [x - L * 0.92, y + L * 0.84, z + L * 0.42]], r);
  }

  // 떨어지는 서리와 떠다니는 얼음 먼지. 자리·속도를 시각의 함수로 계산한다
  const NF = 240, FP = new Float32Array(NF * 3), FA = new Float32Array(NF * 4), FB = new Float32Array(NF * 4); let q = 99; const R = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
  for (let i = 0; i < NF; i++) {
    if (i < 170) { // 눈꺼풀과 눈두덩에서 떨어진다
      const u = R() * 2 - 1, br = R() < 0.35, x = u * (br ? 0.30 : 0.17), y = br ? 0.13 - 0.17 * x + R() * 0.03 : -0.01 + (R() - 0.35) * 0.05, z = br ? 0.115 : 0.085;
      FP.set([x, y, z + R() * 0.012], i * 3); FA.set([6.50 + R() * R() * 0.75, 0.0006 + R() * R() * 0.0022, (R() - 0.5) * 0.14, 0.05 + R() * 0.16], i * 4); FB.set([R(), R(), R(), 0], i * 4);
    } else { FP.set([(R() - 0.5) * 1.5, (R() - 0.5) * 0.9, 0.25 + R() * 1.7], i * 3); FA.set([-99, 0.0006 + R() * 0.0011, 0.010 + R() * 0.02, 0], i * 4); FB.set([R(), R(), R(), 1], i * 4); }
  }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(FP, 3)); fg.setAttribute('aA', new THREE.BufferAttribute(FA, 4)); fg.setAttribute('aB', new THREE.BufferAttribute(FB, 4));
  const flakes = new THREE.Points(fg, new THREE.ShaderMaterial({
    uniforms: { ...skyUniforms(), uT: { value: 0 }, uH: { value: 1080 } }, transparent: false,
    vertexShader: `attribute vec4 aA,aB; uniform float uT,uH; varying float vL; varying vec3 vC; uniform vec3 uKeyCol,uMid;
      void main(){ vec3 p=position; float s=aA.y; if(aB.w<0.5){ float a=max(uT-aA.x,0.0); p.y-=4.2*a*a*0.5+0.02*a; p.x+=aA.z*a; p.z+=aA.w*a; if(uT<aA.x) s=0.0; }
        else { p+=vec3(sin(uT*0.35+aB.x*6.28),sin(uT*0.27+aB.y*6.28),0.0)*0.045+vec3(0.02,-0.012,0.0)*(uT-6.0); }
        float tw=pow(0.5+0.5*sin(uT*(5.0+aB.z*9.0)+aB.x*40.0),6.0); vC=uKeyCol*(0.25+2.0*tw)+uMid*0.8+vec3(0.05); vec4 v=viewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*v; gl_PointSize=max(s*2.0*projectionMatrix[1][1]*0.5*uH/-v.z,1.2); if(s<=0.0) gl_Position=vec4(3.0,3.0,3.0,1.0); vL=aB.x; }`,
    fragmentShader: `varying float vL; varying vec3 vC; void main(){ vec2 q=gl_PointCoord*2.0-1.0; float a=vL*37.0; q=mat2(cos(a),sin(a),-sin(a),cos(a))*q; q.y*=1.3+2.2*fract(vL*7.3); float e=atan(q.y,q.x); float r=length(q)*(1.0+0.12*cos(e*3.0+vL*20.0)); if(r>0.92) discard; gl_FragColor=vec4(vC*(0.7+0.6*q.x),1.0); }`,
  })); flakes.frustumCulled = false; scene.add(flakes);

  const key = new THREE.DirectionalLight(0xffffff, 1), hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1), top = new THREE.DirectionalLight(0xffffff, 1);
  key.castShadow = true; key.shadow.mapSize.set(skin / 2, skin / 2); const sc = key.shadow.camera; sc.left = -0.95; sc.right = 0.95; sc.top = 0.8; sc.bottom = -0.8; sc.near = 0.1; sc.far = 6; key.shadow.normalBias = 0.0016; key.shadow.bias = -0.0009; key.shadow.radius = 2.5;
  scene.add(key, key.target, hemi, top, top.target);
  return { scene, overlay, glint: glint.material.uniforms, face, ball, rocks: rg, flakes, needles, key, hemi, top, map };
}
