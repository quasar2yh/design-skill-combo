// 구름바다 레이마칭 패스. 절반 해상도로 그리고 깊이를 보며 확대한다.
import * as THREE from 'three';
import { Pass } from '../post/fullscreen.js';
import { atmo, SKY_GLSL } from '../film/look.js';

export const cloudU = {
  uCloudT: { value: 0 }, // 흘러간 시간(초)
  uBase: { value: -14.5 }, // 구름 윗면 평균 높이
  uCenter: { value: new THREE.Vector2(0, 0) }, // 밀어내는 중심
  uSwirlC: { value: new THREE.Vector2(0, 0) }, // 소용돌이 중심
  uShockC: { value: new THREE.Vector2(0, 0) }, // 충격파 중심
  uPush: { value: new THREE.Vector4(0, 20, 0, 0) }, // x: 밀어낸 거리, y: 반경, z: 가라앉은 깊이, w: 둑 높이
  uSwirl: { value: new THREE.Vector4(0, 40, 0, 0) }, // x: 회전(rad), y: 감쇠 반경, z: 가운데 파임, w: 둘레 둑
  uShock: { value: new THREE.Vector4(0, 6, 0, 0) }, // x: 반경, y: 폭, z: 높이
  uCurlA: { value: new THREE.Vector4(0, 0, 0, 0) }, uCurlB: { value: new THREE.Vector4(0, 0, 0, 0) }, // 날개 끝에서 말려 나온 두 소용돌이. xyz: 중심, w: 감긴 각(rad)
  uCurl: { value: new THREE.Vector4(0, 0, 0, 8) }, // x, y: 두 소용돌이 축의 방위각(rad), w: 반경
  uLap: { value: 0 }, // 봉우리로 차오른 구름
  uPeak: { value: 0 }, // 봉우리가 구름에 드리우는 그림자
};

const FRAG = /* glsl */ `
layout(location=1) out vec4 o1;
${SKY_GLSL}
uniform sampler3D tNoise; uniform sampler2D tDepth, tBlue;
uniform vec3 uCam, uF, uR, uU; uniform vec2 uNF, uRes; uniform float uFrame, uStep;
uniform float uCloudT, uBase, uLap, uPeak; uniform vec2 uCenter,uSwirlC,uShockC; uniform vec4 uPush, uSwirl, uShock, uCurlA, uCurlB, uCurl;

float N(vec3 p, float l){ return textureLod(tNoise,p,l).r; }

// 용의 날갯짓이 구름을 밀고 휘젓는 변형
vec2 warp(vec2 x, out float dh, out vec2 fine){
  dh=0.0;
  if(uShock.z>0.001) dh+=uShock.z*exp(-pow((length(x-uShockC)-uShock.x)/uShock.y,2.0));
  if(abs(uSwirl.x)>0.001){ vec2 c=x-uSwirlC; float r=length(c); float a=uSwirl.x*exp(-r/uSwirl.y); float s=sin(a),k=cos(a); x=uSwirlC+mat2(k,-s,s,k)*c; float th=atan(c.y,c.x), arm=0.5+0.5*sin(2.0*(th-uSwirl.x*0.70)+r*0.185+2.0); arm=arm*arm*(3.0-2.0*arm); dh+=uSwirl.w*(1.45*arm-0.45)*exp(-pow((r-uSwirl.y*0.80)/(uSwirl.y*0.66),2.0))-uSwirl.z*exp(-pow(r/(uSwirl.y*0.42),2.0)); }
  fine=x; // 잔결은 밀려날 때 덜 늘어나게 절반만 따라간다
  if(uPush.x>0.001){ vec2 c=x-uCenter; float r=length(c)+1e-3; float e=exp(-pow(r/uPush.y,2.0)); x=uCenter+c*(1.0-min(uPush.x/(r+uPush.x*0.7),0.92)*e); dh+=-uPush.z*exp(-pow(r/(uPush.y*0.72),2.0))+uPush.w*exp(-pow((r-uPush.y*1.02)/(uPush.y*0.30),2.0)); fine=mix(fine,x,0.5); }
  return x;
}
// 구름 윗면 높이
float top(vec2 x, float dh, float l){
  vec2 q=x+vec2(1.9,0.75)*uCloudT;
  float a=N(vec3(q/560.0,0.13),l*0.3), b=N(vec3(q.yx/205.0+0.31,0.57),l*0.5), c=N(vec3(q/92.0+0.7,0.83+uCloudT*0.0012),l*0.7);
  float h=uBase+(a-0.55)*21.0+(b-0.5)*13.0+(c-0.5)*6.5+dh;
  h+=uLap*7.0*exp(-pow(length(x-uCenter)/30.0,2.0));
  return h;
}
// 날개 끝 소용돌이: 축 둘레로 공간을 감아 구름 윗면이 나선으로 말려 올라가게 한다
vec3 curl1(vec3 p, vec4 v, float ax){
  vec3 A=vec3(sin(ax),0.0,cos(ax)), c=p-v.xyz; float s=dot(c,A); vec3 q=c-A*s; float r=length(q)/uCurl.w; if(r>3.6) return p;
  float a=v.w*exp(-pow(r,1.35))*exp(-s*s/230.0)*smoothstep(3.6,2.6,r); return v.xyz+A*s+q*cos(a)+cross(A,q)*sin(a);
}
vec3 curl(vec3 p){ return uCurlA.w==0.0?p:curl1(curl1(p,uCurlA,uCurl.x),uCurlB,uCurl.y); }
float curlGap(vec3 p, vec4 v){ return length(p.xz-v.xz)-uCurl.w*3.4; } // 소용돌이 원통까지 남은 거리
// 밀도: 윗면에서 내려갈수록 짙고, 3D 노이즈로 뭉게뭉게 깎는다
float dens(vec3 p, vec3 p0, float h, vec2 w, float l){
  float d=(h-p.y)/7.5; if(d<-0.55) return 0.0;
  vec3 q=vec3(w.x,p.y,w.y)+vec3(1.9,-0.10,0.75)*uCloudT;
  float n=N(q/vec3(46.0,38.0,46.0),l);
  d+=(n-0.52)*1.55;
  if(d<=0.0) return 0.0;
  vec4 f=textureLod(tNoise,q/vec3(15.5,13.0,15.5)+0.013*uCloudT,l+0.6);
  float er=1.0;
  if(uCurlA.w!=0.0){ er=smoothstep(0.3,5.0,distance(p,p0)); if(er>0.0) f=mix(f,textureLod(tNoise,p0/10.5+vec3(0.0,-0.10,0.0)*uCloudT,l+0.3),0.66*er); er=1.0+0.75*er; } // 말린 구름의 겉결은 늘어나지 않은 자리에서 다시 깎는다
  d-=((1.0-min(d,1.0))*(1.0-f.b)*0.62+(1.0-f.g)*0.16)*er;
  return clamp(d*2.3,0.0,1.0);
}
// 정상 봉우리가 해를 가려 구름 속에 만드는 그림자 기둥(원뿔로 근사)
float peakLight(vec3 p){
  float L=length(uKeyDir.xz); vec2 n=uKeyDir.xz/L, a=p.xz-vec2(0.2,0.7); float s=-dot(a,n); if(s<0.0) return 1.0;
  float h=p.y+uKeyDir.y/L*s, R=mix(8.0,14.0,clamp(-h/15.0,0.0,1.0)), soft=1.2+s*0.035;
  return 1.0-uPeak*smoothstep(R+soft,R-soft,length(a+n*s))*smoothstep(1.6,-1.4,h)*exp(-s*0.006);
}
float hg(float c,float g){ float g2=g*g; return (1.0-g2)/pow(max(1.0+g2-2.0*g*c,1e-3),1.5); }

void main(){
  vec2 nd=vUv*2.0-1.0; vec3 rd=normalize(uF+uR*nd.x+uU*nd.y);
  ivec2 fp=ivec2(vUv*uRes); float z=texelFetch(tDepth,fp,0).r;
  float ez=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x)); float cz=dot(rd,uF); float tm=z>=1.0?1e5:ez/cz;
  o1=vec4(z>=1.0?6000.0:ez,0.0,0.0,1.0); o=vec4(0.0,0.0,0.0,1.0);
  float T=1.0; vec3 L=vec3(0.0); float md=0.0, mw=0.0;
  float TOP=max(uBase+20.0+uLap*7.0+max(uPush.w,0.0)+max(uSwirl.w,0.0)+uShock.z,uCurlA.w!=0.0?uCurlA.y+uCurl.w*2.0:-1e3), BOT=uBase-26.0;
  float t0=0.0, t1=min(tm,2900.0);
  if(uCam.y>TOP){ if(rd.y>=-1e-4) return; t0=(TOP-uCam.y)/rd.y; } else if(rd.y>1e-4) t1=min(t1,(TOP-uCam.y)/rd.y);
  if(rd.y<-1e-4) t1=min(t1,(BOT-uCam.y)/rd.y);
  if(t0>=t1) return;
  float bn=texelFetch(tBlue,ivec2(gl_FragCoord.xy)&63,0).r; bn=fract(bn+uFrame*0.61803399);
  float cs=dot(rd,uKeyDir); float ph=mix(hg(cs,0.70),hg(cs,-0.12),0.5); ph=0.40+0.24*min(ph,3.2);
  vec3 sky=mix(uMid,uZenith,0.45); vec3 shA=mix(uCloudShade,sky,0.30)*1.02, shB=uCloudShade*0.50, lit=max(uCloudLit-uCloudShade*0.4,vec3(0.0))*ph;
  float t=t0, dt=0.6; bool air=true;
  for(int i=0;i<STEPS;i++){
    if(t>=t1||T<0.012) break;
    vec3 p=uCam+rd*t; float lod=clamp(log2(t/150.0),0.0,4.0);
    dt=max(0.55,t*0.0235)*uStep;
    float dh; vec2 fn; vec3 pc=curl(p); vec2 w=warp(pc.xz,dh,fn); float h=top(w,dh,lod); float up=pc.y-h;
    if(up>5.0){ float sk=max(dt,(up-3.8)*0.9); if(uCurlA.w!=0.0){ float g=min(curlGap(p,uCurlA),curlGap(p,uCurlB)); sk=min(sk,max(g,g<0.0?dt*1.6:dt)); } t+=sk; air=true; continue; }
    if(air){ air=false; t+=bn*dt; continue; } // 빈 곳을 건너뛴 뒤에는 시작점을 다시 흩뜨려 띠 무늬를 막는다
    float d=dens(pc,p,h,fn,lod), sl=min(dt*mix(1.0,0.72,d),t1-t);
    if(d>0.004){
      // 해 쪽으로 짧게 걸어가며 그늘을 잰다
      float tau=0.0, ls=2.2;
      vec3 lp=p;
      for(int j=0;j<LSTEPS;j++){ lp+=uKeyDir*ls; float dh2; vec2 f2; vec3 lc=curl(lp); vec2 w2=warp(lc.xz,dh2,f2); float h2=top(w2,dh2,lod+1.0); tau+=dens(lc,lp,h2,f2,lod+1.0)*ls; ls*=1.95; }
      tau*=0.30;
      float lt=(0.78*exp(-tau)+0.22*exp(-tau*0.20))*peakLight(p);
      float dp=clamp((h-pc.y)/9.0+0.22,0.0,1.0);
      float a=1.0-exp(-d*0.50*sl);
      vec3 c=mix(shA,shB,dp)+lit*lt*(0.50+0.50*(1.0-exp(-d*2.6)));
      L+=T*a*c; md+=T*a*t; mw+=T*a; T*=1.0-a;
      t+=sl;
    } else t+=dt*clamp(1.0+up*0.25,1.0,2.2);
  }
  if(T<0.02){ L/=1.0-T; T=0.0; }
  float m=mw>0.0?md/mw:tm;
  // 멀수록 공기에 잠긴다
  float fg=1.0-exp(-pow(m*uFog/950.0,1.25)); L=mix(L,fogColor(rd)*(1.0-T),fg);
  o=vec4(L,T); o1.y=m*cz; o1.z=1.0-T;
}`;

export function createCloudPass(tex, q) {
  const pick = (...k) => Object.fromEntries(k.map((n) => [n, atmo[n]]));
  const p = new Pass(FRAG, {
    ...pick('uSunDir', 'uKeyDir', 'uKeyCol', 'uSunTint', 'uZenith', 'uMid', 'uHorizon', 'uGlow', 'uCloudShade', 'uCloudLit', 'uHalo', 'uTime', 'uFog'), ...cloudU,
    tNoise: { value: tex.noise }, tBlue: { value: tex.blue }, tDepth: { value: null },
    uCam: { value: new THREE.Vector3() }, uF: { value: new THREE.Vector3() }, uR: { value: new THREE.Vector3() }, uU: { value: new THREE.Vector3() },
    uNF: { value: new THREE.Vector2() }, uRes: { value: new THREE.Vector2() }, uFrame: { value: 0 }, uStep: { value: 1 }, // 걸음 폭 배율(가벼운 설정과 디졸브에서 키운다)
  }, { defines: { STEPS: q.cloudSteps, LSTEPS: q.lightSteps } });
  return p;
}
