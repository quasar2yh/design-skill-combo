// 렌더 파이프라인: 장면(HDR, MSAA) → 구름 레이마칭 → 합성 → 빛줄기 → 피사계 심도 → 블룸 → 필름(톤 매핑, 플레어, 비네팅, 그레인)
import * as THREE from 'three';
import { Pass, hdrTarget } from './fullscreen.js';
import { createCloudPass } from '../env/clouds.js';
import { atmo, SKY_GLSL } from '../film/look.js';
import { TONEMAP_GLSL } from '../film/tonemap.js';
import { FILM_WIDTH } from '../film/shots.js';

const V2 = () => new THREE.Vector2(), V3 = () => new THREE.Vector3(), V4 = () => new THREE.Vector4();
const T = () => ({ value: null });
const pick = (...k) => Object.fromEntries(k.map((n) => [n, atmo[n]]));
const SKYU = () => pick('uSunDir', 'uKeyDir', 'uKeyCol', 'uSunTint', 'uZenith', 'uMid', 'uHorizon', 'uGlow', 'uCloudShade', 'uCloudLit', 'uHalo', 'uTime', 'uFog');

// 아주 옅은 필름 그레인: 중간 톤에서 가장 잘 보인다
const GRAIN_GLSL = /* glsl */ `float h12(vec2 p){ vec3 q=fract(vec3(p.xyx)*0.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
      float grain(vec3 s, float amt){ vec2 p=floor(gl_FragCoord.xy); float g=h12(p+vec2(fract(uT*7.31)*631.0,fract(uT*3.17)*977.0))+h12(p*0.5+vec2(fract(uT*5.13)*811.0,fract(uT*9.77)*373.0))-1.0, l=dot(s,vec3(0.3,0.59,0.11)); return g*amt*(0.35+0.65*sqrt(max(l*(1.0-l)*4.0,0.0))); }`;

export class Pipeline {
  constructor(renderer, tex, quality) {
    this.r = renderer; this.tex = tex; this.q = quality;
    this.w = this.h = 0;
    this.cloud = createCloudPass(tex, quality);
    const cam = this.cloud.u;
    // 장면 + 구름 + 공기 원근. 알파에는 부호 있는 착란원(px)을 담는다
    this.comp = new Pass(`${SKY_GLSL}
      uniform sampler2D tScene,tDepth,tCloud,tCloudD; uniform vec3 uCam,uF,uR,uU; uniform vec2 uNF,uHalf; uniform vec4 uLens; uniform float uUseCloud;
      void main(){
        ivec2 fp=ivec2(gl_FragCoord.xy); vec2 nd=vUv*2.0-1.0; vec3 rd=normalize(uF+uR*nd.x+uU*nd.y); float cz=dot(rd,uF);
        vec3 c=max(texelFetch(tScene,fp,0).rgb,vec3(0.0)); float z=texelFetch(tDepth,fp,0).r; float ez=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x)); if(z>=1.0) ez=6000.0;
        float dd=ez;
        if(uUseCloud>0.5){
          if(z<1.0){ float f=1.0-exp(-(ez/cz)*uFog/1000.0); c=mix(c,fogColor(rd),f); }
          vec2 hp=vUv*uHalf-0.5; ivec2 b=ivec2(floor(hp)); vec2 f=hp-vec2(b); vec4 s=vec4(0.0); float sd=0.0,sw=0.0; ivec2 mx=ivec2(uHalf)-1;
          for(int i=0;i<4;i++){ ivec2 k=ivec2(i&1,i>>1); ivec2 q=clamp(b+k,ivec2(0),mx); vec4 cd=texelFetch(tCloudD,q,0); float w=(k.x==1?f.x:1.0-f.x)*(k.y==1?f.y:1.0-f.y); w=w/(0.004+abs(cd.x-ez)/max(ez,1.0))+1e-5; s+=texelFetch(tCloud,q,0)*w; sd+=cd.y*w; sw+=w; }
          s/=sw; sd/=sw; c=c*s.a+s.rgb; dd=mix(ez,max(sd,0.5),(1.0-s.a)*step(0.5,sd));
        }
        float coc=uLens.x*(dd-uLens.y)/max(dd,0.05); o=vec4(c,clamp(coc,-uLens.z,uLens.z));
      }`, { ...SKYU(), tScene: T(), tDepth: T(), tCloud: T(), tCloudD: T(), uCam: cam.uCam, uF: cam.uF, uR: cam.uR, uU: cam.uU, uNF: cam.uNF, uHalf: { value: V2() }, uLens: { value: V4() }, uUseCloud: { value: 1 } });
    // 구름 시간 누적: 지난 프레임을 되짚어 노이즈를 지운다(컷마다 초기화)
    this.taa = new Pass(`layout(location=1) out vec4 o1; uniform sampler2D tCur,tCurD,tHist; uniform mat4 uPrevVP; uniform vec3 uCam,uF,uR,uU; uniform float uKeep; uniform vec2 uTx;
      void main(){ ivec2 p=ivec2(gl_FragCoord.xy), mx=textureSize(tCur,0)-1; vec4 c=texelFetch(tCur,p,0), d=texelFetch(tCurD,p,0); o1=d; o=c; if(uKeep<0.01) return;
        vec4 m1=c,m2=c*c; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ if(x==0&&y==0) continue; vec4 q=texelFetch(tCur,clamp(p+ivec2(x,y),ivec2(0),mx),0); m1+=q; m2+=q*q; } m1/=9.0; vec4 sd=sqrt(max(m2/9.0-m1*m1,0.0));
        vec2 nd=vUv*2.0-1.0; vec3 r=uF+uR*nd.x+uU*nd.y; float md=d.y>0.5?d.y:min(d.x,3000.0); vec4 q=uPrevVP*vec4(uCam+r*md,1.0); vec2 u=q.xy/q.w*0.5+0.5;
        if(q.w<=0.0||any(lessThan(u,vec2(0.0)))||any(greaterThan(u,vec2(1.0)))) return;
        vec4 h=textureLod(tHist,u,0.0); vec4 e=sd*1.35+0.004; h=clamp(h,m1-e,m1+e); o=mix(c,h,uKeep); }`, { tCur: T(), tCurD: T(), tHist: T(), uPrevVP: { value: new THREE.Matrix4() }, uCam: cam.uCam, uF: cam.uF, uR: cam.uR, uU: cam.uU, uKeep: { value: 0 }, uTx: { value: V2() } });
    this.hist = [0, 1].map(() => ({ key: null, i: 0, vp: new THREE.Matrix4(), rt: [], used: -1 }));
    // 이음새 디졸브: 눈이 느끼는 밝기에 가까운 공간에서 섞어야 어두운 새벽이 고르게 배어 나온다
    this.mix = new Pass(`uniform sampler2D tA,tB; uniform float uK; void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec4 a=texelFetch(tA,p,0),b=texelFetch(tB,p,0); vec3 c=mix(pow(max(a.rgb,0.0),vec3(0.3)),pow(max(b.rgb,0.0),vec3(0.3)),uK); o=vec4(pow(c,vec3(1.0/0.3)),mix(a.a,b.a,uK)); }`, { tA: T(), tB: T(), uK: { value: 0 } });

    // 빛줄기: 해 주변 밝은 하늘만 남겨 해를 향해 방사 블러
    this.rayMask = new Pass(`uniform sampler2D tC; uniform vec2 uSun; uniform vec3 uTint; uniform float uAsp; void main(){ vec3 c=min(textureLod(tC,vUv,0.0).rgb,vec3(14.0)); vec2 d=(vUv-uSun)*vec2(uAsp,1.0); float l=dot(c,vec3(0.3,0.55,0.15)); float k=(0.45*smoothstep(0.7,2.6,l)*min(l,3.0)+9.0*smoothstep(5.0,18.0,l))*exp(-dot(d,d)*6.0); o=vec4(uTint*k,1.0); }`, { tC: T(), uSun: { value: V2() }, uAsp: { value: 16 / 9 }, uTint: atmo.uSunTint });
    this.rayBlur = new Pass(`uniform sampler2D tC,tBlue; uniform vec2 uSun; uniform float uLen,uFrame; void main(){ vec2 d=(uSun-vUv)*uLen/float(TAPS); float j=fract(texelFetch(tBlue,ivec2(gl_FragCoord.xy)&63,0).r+uFrame*0.618); vec2 p=vUv+d*j; vec3 s=vec3(0.0); float w=1.0,ws=0.0; for(int i=0;i<TAPS;i++){ s+=textureLod(tC,p,0.0).rgb*w; ws+=w; w*=0.965; p+=d; } o=vec4(s/ws,1.0); }`, { tC: T(), tBlue: { value: tex.blue }, uSun: this.rayMask.u.uSun, uLen: { value: 0.8 }, uFrame: { value: 0 } }, { defines: { TAPS: 28 } });

    // 피사계 심도: 앞/뒤를 나눠 모으는 보케
    this.dofPre = new Pass(`uniform sampler2D tC; uniform vec2 uTx; void main(){ vec4 a=textureLod(tC,vUv+uTx*vec2(-0.5,-0.5),0.0),b=textureLod(tC,vUv+uTx*vec2(0.5,-0.5),0.0),c=textureLod(tC,vUv+uTx*vec2(-0.5,0.5),0.0),d=textureLod(tC,vUv+uTx*vec2(0.5,0.5),0.0);
      vec4 w=1.0/(1.0+vec4(max(a.r,max(a.g,a.b)),max(b.r,max(b.g,b.b)),max(c.r,max(c.g,c.b)),max(d.r,max(d.g,d.b)))*0.35); vec3 s=(a.rgb*w.x+b.rgb*w.y+c.rgb*w.z+d.rgb*w.w)/(w.x+w.y+w.z+w.w); float m=min(min(a.a,b.a),min(c.a,d.a)), M=max(max(a.a,b.a),max(c.a,d.a)); o=vec4(s,-m>M?m:M); }`, { tC: T(), uTx: { value: V2() } });
    this.dofGather = new Pass(`layout(location=1) out vec4 o1; uniform sampler2D tC,tBlue; uniform vec2 uTx; uniform float uR,uLod,uFrame;
      void main(){
        vec4 c0=textureLod(tC,vUv,0.0); float cc=c0.a*0.5; // 절반 해상도 px
        float far=max(cc,0.0), nc=step(cc,-0.5), cap=nc>0.5?1e3:far; vec3 fs=c0.rgb*(1.0-0.96*nc); float fw=1.0-0.96*nc; vec3 ns=vec3(0.0); float nw=0.0; // 앞쪽 픽셀은 그 뒤에 있을 배경색을 둘레에서 메워 둔다
        float j=texelFetch(tBlue,ivec2(gl_FragCoord.xy)&63,0).r; float R=uR*0.5, area=3.14159*R*R/float(TAPS);
        for(int i=0;i<TAPS;i++){
          float r=sqrt((float(i)+0.5)/float(TAPS)); float a=(float(i)+j)*2.39996323; vec2 d=vec2(cos(a),sin(a))*r*R;
          vec4 s=textureLod(tC,vUv+d*uTx,uLod); float sc=s.a*0.5, dist=r*R;
          float fr=min(max(sc,0.0),cap); // 뒤쪽 샘플은 가운데보다 크게 번지지 않는다
          float w=max(smoothstep(dist-1.2,dist+0.6,fr),nc*0.05)*step(-0.5,sc); fs+=s.rgb*w; fw+=w;
          float nr=max(-sc,0.0); float cov=smoothstep(dist-1.0,dist+0.8,nr)*step(0.6,nr); float e=cov*area/(3.14159*nr*nr+1.0)*smoothstep(0.55,1.5,nr); ns+=s.rgb*e; nw+=e;
        }
        o=vec4(fs/fw,far); o1=vec4(nw>0.0?ns/nw:vec3(0.0),clamp(nw*1.15,0.0,1.0));
      }`, { tC: T(), tBlue: { value: tex.blue }, uTx: { value: V2() }, uR: { value: 0 }, uLod: { value: 0 }, uFrame: { value: 0 } }, { defines: { TAPS: quality.dofTaps } });
    this.dofFill = new Pass(`layout(location=1) out vec4 o1; uniform sampler2D tA,tB; uniform vec2 uTx; void main(){ vec4 a=vec4(0.0),b=vec4(0.0); float w=0.0; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 q=vUv+vec2(x,y)*uTx*1.15; float k=(x==0?2.0:1.0)*(y==0?2.0:1.0); a+=textureLod(tA,q,0.0)*k; vec4 n=textureLod(tB,q,0.0); b+=vec4(n.rgb*n.a,n.a)*k; w+=k; } o=a/w; b/=w; o1=vec4(b.a>1e-3?b.rgb/b.a:vec3(0.0),b.a); }`, { tA: T(), tB: T(), uTx: { value: V2() } });
    this.dofMerge = new Pass(`uniform sampler2D tC,tA,tB; void main(){ vec4 c=texelFetch(tC,ivec2(gl_FragCoord.xy),0); vec4 f=textureLod(tA,vUv,0.0),n=textureLod(tB,vUv,0.0); float k=smoothstep(0.8,3.0,abs(c.a)); vec3 s=mix(c.rgb,f.rgb,k); s=mix(s,n.rgb,smoothstep(0.0,0.92,n.a)); o=vec4(s,1.0); }`, { tC: T(), tA: T(), tB: T() });

    // 블룸
    this.down = new Pass(`uniform sampler2D tC; uniform vec2 uTx; uniform float uFirst; void main(){ vec2 t=uTx; vec3 s=vec3(0.0); float ws=0.0;
      vec2 k[13]=vec2[13](vec2(0),vec2(-1,-1),vec2(1,-1),vec2(-1,1),vec2(1,1),vec2(-2,-2),vec2(0,-2),vec2(2,-2),vec2(-2,0),vec2(2,0),vec2(-2,2),vec2(0,2),vec2(2,2)); float w[13]=float[13](0.125,0.125,0.125,0.125,0.125,0.03125,0.0625,0.03125,0.0625,0.0625,0.03125,0.0625,0.03125);
      for(int i=0;i<13;i++){ vec3 c=min(textureLod(tC,vUv+k[i]*t,0.0).rgb,vec3(40.0)); float q=w[i]; if(uFirst>0.5){ float m=max(c.r,max(c.g,c.b)); c*=max(m-1.9,0.0)/(m+0.6)+0.035; q*=1.0/(1.0+m*0.12); } s+=c*q; ws+=q; } o=vec4(s/ws,1.0); }`, { tC: T(), uTx: { value: V2() }, uFirst: { value: 0 } });
    this.up = new Pass(`uniform sampler2D tC; uniform vec2 uTx; uniform float uK; void main(){ vec3 s=vec3(0.0); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++) s+=textureLod(tC,vUv+vec2(x,y)*uTx,0.0).rgb*(x==0?2.0:1.0)*(y==0?2.0:1.0); o=vec4(s/16.0*uK,1.0); }`, { tC: T(), uTx: { value: V2() }, uK: { value: 1 } }, { blending: THREE.CustomBlending, extra: { blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, transparent: true } });

    this.final = new Pass(`${TONEMAP_GLSL}
      uniform sampler2D tC,tBloom,tRay,tMask,tBlue; uniform vec2 uSun; uniform vec3 uTint; uniform vec4 uMixer,uWave; uniform float uAsp,uT,uExp,uVig,uGrain,uFade,uAA; // uMixer: 블룸, 빛줄기, 플레어, 해가 화면에 있는 정도
      ${GRAIN_GLSL}
      float sh1(float n){ return fract(sin(n*91.345+7.1)*47453.5453); }
      float str(float x){ float k=6.2831853; float i=floor(x), f=fract(x); f=f*f*(3.0-2.0*f); return mix(sh1(i),sh1(i+1.0),f); }
      float ghost(vec2 p, vec2 c, float r, float soft){ float d=length((p-c)*vec2(uAsp,1.0)); return smoothstep(r,r*(1.0-soft),d); }
      // MSAA를 끈 가벼운 설정에서 계단진 윤곽을 다듬는다(FXAA 방식)
      vec3 sq(vec3 c){ return c/(1.0+max(c.r,max(c.g,c.b))); }
      float lu(vec3 c){ return dot(sqrt(c),vec3(0.3,0.59,0.11)); }
      vec3 tap(vec2 p){ return sq(textureLod(tC,p,0.0).rgb); }
      vec3 smoothed(vec2 uv){
        vec2 t=1.0/vec2(textureSize(tC,0)); vec3 m=tap(uv); float M=lu(m), a=lu(tap(uv-t)), b=lu(tap(uv+vec2(t.x,-t.y))), c=lu(tap(uv+vec2(-t.x,t.y))), d=lu(tap(uv+t));
        float lo=min(M,min(min(a,b),min(c,d))), hi=max(M,max(max(a,b),max(c,d)));
        if(hi-lo>max(0.035,hi*0.10)){ vec2 v=vec2(c+d-a-b,a+c-b-d); v=clamp(v/(min(abs(v.x),abs(v.y))+max((a+b+c+d)*0.03125,0.0078)),-6.0,6.0)*t; vec3 A=0.5*(tap(uv-v/6.0)+tap(uv+v/6.0)), B=A*0.5+0.25*(tap(uv-v*0.5)+tap(uv+v*0.5)); float l=lu(B); m=(l<lo||l>hi)?A:B; }
        return m/max(1.0-max(m.r,max(m.g,m.b)),0.02);
      }
      void main(){
        vec2 uv=vUv; float wv=0.0; vec3 c;
        if(uWave.w>0.0){ // 충격파: 공기가 밀리며 화면이 고리 모양으로 일그러진다
          vec2 q=(vUv-uWave.xy)*vec2(uAsp,1.0); float r=length(q)+1e-4, x=(r-uWave.z)/(0.030+0.05*uWave.z); wv=exp(-x*x)*uWave.w; uv-=q/r/vec2(uAsp,1.0)*wv*0.030; c=textureLod(tC,uv,0.0).rgb*(1.0+0.22*wv); }
        else c=uAA>0.5?smoothed(vUv):texelFetch(tC,ivec2(gl_FragCoord.xy),0).rgb;
        c+=textureLod(tBloom,uv,0.0).rgb*uMixer.x;
        if(uMixer.y>0.001){ // 빛줄기: 공기 속 얼룩 때문에 결이 갈라져 보인다
          vec2 q=(vUv-uSun)*vec2(uAsp,1.0); float r=length(q), th=atan(q.y,q.x); float n=str(th*7.0+uT*0.10)*0.55+str(th*17.0-uT*0.17+9.0)*0.30+str(th*41.0+uT*0.12+31.0)*0.15; n=smoothstep(0.24,0.80,n);
          c+=textureLod(tRay,vUv,0.0).rgb*uMixer.y*mix(1.0,0.42+1.55*n,smoothstep(0.04,0.30,r)); }
        if(uMixer.z>0.001){ // 약한 렌즈 플레어: 해가 가려지면 함께 사라진다
          vec3 vis=textureLod(tMask,clamp(uSun,0.0,1.0),3.0).rgb; float v=clamp(dot(vis,vec3(0.33))*0.35,0.0,1.0)*uMixer.z*uMixer.w; vec2 a=vec2(0.5)-uSun; vec3 f=vec3(0.0);
          f+=vec3(1.0,0.62,0.30)*ghost(vUv,uSun+a*0.55,0.028,0.35)*0.20; f+=vec3(0.55,0.75,1.0)*ghost(vUv,uSun+a*1.28,0.060,0.25)*0.085; f+=vec3(1.0,0.72,0.42)*ghost(vUv,uSun+a*1.62,0.020,0.5)*0.22; f+=vec3(0.65,0.55,1.0)*ghost(vUv,uSun+a*2.05,0.105,0.18)*0.055; f+=vec3(0.45,0.95,0.80)*ghost(vUv,uSun+a*0.86,0.012,0.6)*0.18;
          vec2 q=(vUv-uSun)*vec2(uAsp,1.0); float st=exp(-abs(q.y)*150.0)*exp(-abs(q.x)*3.0); f+=vec3(1.0,0.66,0.38)*st*0.34; float hr=length(q); f+=vec3(1.0,0.7,0.45)*exp(-pow((hr-0.30)/0.016,2.0))*0.045;
          c+=f*v*1.6*uTint; }
        // 비네팅(렌즈 주변 광량 저하)
        vec2 p=(vUv-0.5)*vec2(uAsp,1.0)/length(vec2(uAsp,1.0))*2.0; float vg=1.0-uVig*smoothstep(0.15,1.15,dot(p,p)); c*=vg*uExp;
        vec3 s=toSRGB(acesFilmic(c));
        s+=grain(s,uGrain);
        s+=(texelFetch(tBlue,ivec2(gl_FragCoord.xy)&63,0).r-0.5)/255.0; o=vec4(s*uFade,1.0);
      }`, { tC: T(), tBloom: T(), tRay: T(), tMask: T(), tBlue: { value: tex.blue }, uSun: this.rayMask.u.uSun, uTint: atmo.uSunTint, uMixer: { value: V4() }, uWave: { value: V4() }, uAsp: { value: 16 / 9 }, uT: { value: 0 }, uExp: { value: 1 }, uVig: { value: 0.42 }, uGrain: { value: 0.028 }, uFade: { value: 1 }, uAA: { value: 0 } });
    // 확대: 안쪽 해상도가 화면보다 작을 때 윤곽 방향을 따라 늘인 커널로 키운다(AMD FSR 1.0의 EASU 방식). 그레인은 화면 화소에 입힌다
    this.enlarge = new Pass(`uniform sampler2D tI,tBlue; uniform float uT,uGrain; ${GRAIN_GLSL}
      float lu(vec3 c){ return dot(c,vec3(0.3,0.59,0.11)); }
      void edge(inout vec2 dir, inout float len, float w, float u, float l, float c, float r, float d){ // 한 화소 둘레의 기울기
        float dx=r-l, dy=d-u, sx=clamp(abs(dx)/max(max(abs(r-c),abs(c-l)),1e-4),0.0,1.0), sy=clamp(abs(dy)/max(max(abs(d-c),abs(c-u)),1e-4),0.0,1.0); dir+=vec2(dx,dy)*w; len+=(sx*sx+sy*sy)*w; }
      void tap(inout vec4 s, vec2 p, vec2 dir, vec2 k, float lob, float clp, vec3 c){ vec2 v=vec2(dot(p,dir),dot(p,vec2(-dir.y,dir.x)))*k; float d=min(dot(v,v),clp), b=0.4*d-1.0, a=lob*d-1.0; s+=vec4(c,1.0)*((1.5625*b*b-0.5625)*a*a); }
      void main(){
        ivec2 sz=textureSize(tI,0), mx=sz-1; vec2 q=vUv*vec2(sz)-0.5, b0=floor(q), f=q-b0; ivec2 b=ivec2(b0);
        #define P(x,y) texelFetch(tI,clamp(b+ivec2(x,y),ivec2(0),mx),0).rgb
        vec3 B=P(0,-1),C=P(1,-1),E=P(-1,0),F=P(0,0),G=P(1,0),H=P(2,0),I=P(-1,1),J=P(0,1),K=P(1,1),L=P(2,1),N=P(0,2),O=P(1,2);
        float lb=lu(B),lc=lu(C),le=lu(E),lf=lu(F),lg=lu(G),lh=lu(H),li=lu(I),lj=lu(J),lk=lu(K),ll=lu(L),ln=lu(N),lo=lu(O);
        vec2 dir=vec2(0.0), g=1.0-f; float len=0.0;
        edge(dir,len,g.x*g.y,lb,le,lf,lg,lj); edge(dir,len,f.x*g.y,lc,lf,lg,lh,lk); edge(dir,len,g.x*f.y,lf,li,lj,lk,ln); edge(dir,len,f.x*f.y,lg,lj,lk,ll,lo);
        float dd=dot(dir,dir); dir=dd<3e-5?vec2(1.0,0.0):dir/sqrt(dd); len*=0.5; len*=len;
        vec2 k=vec2(1.0+(1.0/max(abs(dir.x),abs(dir.y))-1.0)*len,1.0-0.5*len); float lob=0.5-0.29*len, clp=1.0/lob; vec4 s=vec4(0.0);
        tap(s,vec2(0,-1)-f,dir,k,lob,clp,B); tap(s,vec2(1,-1)-f,dir,k,lob,clp,C); tap(s,vec2(-1,0)-f,dir,k,lob,clp,E); tap(s,-f,dir,k,lob,clp,F); tap(s,vec2(1,0)-f,dir,k,lob,clp,G); tap(s,vec2(2,0)-f,dir,k,lob,clp,H);
        tap(s,vec2(-1,1)-f,dir,k,lob,clp,I); tap(s,vec2(0,1)-f,dir,k,lob,clp,J); tap(s,vec2(1,1)-f,dir,k,lob,clp,K); tap(s,vec2(2,1)-f,dir,k,lob,clp,L); tap(s,vec2(0,2)-f,dir,k,lob,clp,N); tap(s,vec2(1,2)-f,dir,k,lob,clp,O);
        vec3 c=clamp(s.rgb/s.w,min(min(F,G),min(J,K)),max(max(F,G),max(J,K)));
        o=vec4(c+grain(c,uGrain)+(texelFetch(tBlue,ivec2(gl_FragCoord.xy)&63,0).r-0.5)/255.0,1.0);
      }`, { tI: T(), tBlue: { value: tex.blue }, uT: { value: 0 }, uGrain: { value: 0 } });
    this.frame = 0;
    Pass.warm(renderer, [this.enlarge, this.cloud, this.comp, this.taa, this.mix, this.rayMask, this.rayBlur, this.dofPre, this.dofGather, this.dofFill, this.dofMerge, this.down, this.up, this.final]);
  }

  // w, h: 안쪽에서 그리는 크기. ow, oh: 화면에 내보내는 크기
  resize(w, h, ow = w) {
    this.ow = ow;
    if (w === this.w && h === this.h && this.cs === this.q.cloudScale && this.ms === this.q.msaa) return;
    for (const k of ['rtFilm', 'rtScene', 'rtCloud', 'rtComp', 'rtCompB', 'rtMix', 'rtRayA', 'rtRayB', 'rtRayC', 'rtHalf', 'rtBokeh', 'rtFill', 'rtDof']) this[k]?.dispose();
    this.bloomRT?.forEach((t) => t.dispose());
    this.w = w; this.h = h; this.cs = this.q.cloudScale; this.ms = this.q.msaa;
    const hw = Math.ceil(w / 2), hh = Math.ceil(h / 2), cw = Math.ceil(w * this.cs), ch = Math.ceil(h * this.cs), qw = Math.ceil(w / 4), qh = Math.ceil(h / 4);
    const depth = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); depth.minFilter = depth.magFilter = THREE.NearestFilter;
    this.rtScene = hdrTarget(w, h, { depthBuffer: true, depthTexture: depth, samples: this.q.msaa, storeMultisampledColorBuffer: false, storeMultisampledDepthBuffer: false });
    this.rtCloud = hdrTarget(cw, ch, { count: 2, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    for (const s of this.hist) { s.rt.forEach((t) => t.dispose()); s.rt = [0, 1].map(() => hdrTarget(cw, ch, { count: 2 })); s.key = null; }
    this.rtComp = hdrTarget(w, h); this.rtCompB = hdrTarget(w, h); this.rtMix = hdrTarget(w, h);
    this.rtFilm = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.rtRayA = hdrTarget(qw, qh, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); this.rtRayB = hdrTarget(qw, qh); this.rtRayC = hdrTarget(qw, qh);
    this.rtHalf = hdrTarget(hw, hh, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    this.rtBokeh = hdrTarget(hw, hh, { count: 2 }); this.rtFill = hdrTarget(hw, hh, { count: 2 }); this.rtDof = hdrTarget(w, h);
    this.bloomRT = []; let bw = hw, bh = hh; for (let i = 0; i < 6; i++) { this.bloomRT.push(hdrTarget(Math.max(bw, 4), Math.max(bh, 4))); bw = Math.ceil(bw / 2); bh = Math.ceil(bh / 2); }
  }

  // 월드 한 벌을 그려 out(HDR + 착란원)에 합성
  world(st, out) {
    const r = this.r, cam = st.camera, u = this.cloud.u, c = this.comp.u;
    // 약한 장치에서는 그림자를 몇 프레임에 한 번만 다시 그린다(컷과 디졸브에서는 항상)
    const se = this.q.shadowEvery ?? 1; r.shadowMap.autoUpdate = se < 2; if (se > 1) { r.shadowMap.needsUpdate = this.sKey !== st.key || this.blend || this.frame % se === 0; this.sKey = st.key; }
    r.setRenderTarget(this.rtScene); r.clear(true, true, false); r.render(st.scene, cam);
    const tv = Math.tan((cam.fov * Math.PI) / 360), th = tv * cam.aspect, e = cam.matrixWorld.elements;
    u.uCam.value.setFromMatrixPosition(cam.matrixWorld);
    u.uR.value.set(e[0], e[1], e[2]).multiplyScalar(th); u.uU.value.set(e[4], e[5], e[6]).multiplyScalar(tv); u.uF.value.set(-e[8], -e[9], -e[10]);
    u.uNF.value.set(cam.near, cam.far); u.uRes.value.set(this.w, this.h); u.tDepth.value = this.rtScene.depthTexture; u.uFrame.value = this.frame % 64;
    let ct = this.rtCloud;
    if (st.clouds !== false) {
      // 같은 숏이 이어지면 같은 이력을 쓰고, 새 숏이면 오래 안 쓴 칸을 비워 쓴다
      let s = this.hist.find((x) => x.key === st.key); const fresh = !s, h = this.taa.u;
      if (fresh) { s = this.hist[0].used <= this.hist[1].used ? this.hist[0] : this.hist[1]; s.key = st.key; }
      // 컷 직후에는 쌓인 이력이 없으므로 첫 프레임만 몇 번 겹쳐 그려 노이즈를 미리 가라앉힌다
      for (let i = 0, n = fresh ? this.q.cutPasses ?? 3 : 1; i < n; i++) {
        u.uFrame.value = (this.frame + i * 7) % 64; this.cloud.render(r, this.rtCloud);
        const a = s.rt[s.i], b = s.rt[1 - s.i]; s.i = 1 - s.i;
        h.tCur.value = this.rtCloud.textures[0]; h.tCurD.value = this.rtCloud.textures[1]; h.tHist.value = a.textures[0]; h.uPrevVP.value.copy(s.vp); h.uKeep.value = fresh ? i / (i + 1) : st.keep ?? 0.88;
        this.taa.render(r, b); ct = b; s.vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
      }
      s.used = this.frame;
    }
    const L = st.lens, S = L.focus * 1000, K = ((0.5 * L.mm * L.mm) / (L.fstop * (S - L.mm)) / FILM_WIDTH) * this.w * L.dof;
    c.uLens.value.set(K, L.focus, L.maxR * (this.w / 1920), 0);
    c.tScene.value = this.rtScene.texture; c.tDepth.value = this.rtScene.depthTexture; c.tCloud.value = ct.textures[0]; c.tCloudD.value = ct.textures[1]; c.uHalf.value.set(this.rtCloud.width, this.rtCloud.height); c.uUseCloud.value = st.clouds === false ? 0 : 1;
    this.comp.render(r, out);
  }

  // st: 화면 상태, stB/k: 이음새 디졸브 상대와 비율
  render(st, stB = null, k = 0, toScreen = null) {
    const r = this.r, was = this.blend; this.frame++; this.blend = !!stB && k > 0; this.cloud.u.uStep.value = (this.q.step ?? 1) * (this.blend && !this.q.light ? 1.45 : 1);
    // 이음새에서는 두 세계를 함께 그린다. 약한 장치에서는 한 프레임에 하나씩 번갈아 그려 부담을 늘리지 않는다
    const turn = this.blend && this.q.light ? (was ? this.frame & 1 : 1) : 2;
    let src = this.rtComp; st.apply(); if (turn !== 1) this.world(st, src);
    const main = st;
    if (this.blend) { const sunA = st.sun; stB.apply(); if (turn !== 0) this.world(stB, this.rtCompB); this.mix.u.tA.value = this.rtComp.texture; this.mix.u.tB.value = this.rtCompB.texture; this.mix.u.uK.value = k; this.mix.render(r, this.rtMix); src = this.rtMix; st.apply(); st.sun = sunA; }
    const f = this.final.u, post = stB && k > 0 ? blendPost(main.post, stB.post, k) : main.post;
    // 빛줄기
    const sunOn = main.sun.on && post.rays + post.flare > 0.001;
    if (sunOn) {
      this.rayMask.u.uSun.value.set(main.sun.x, main.sun.y); this.rayMask.u.tC.value = src.texture; this.rayMask.render(r, this.rtRayA);
      if (post.rays > 0.001) { const b = this.rayBlur.u; b.uFrame.value = this.frame % 64; b.tC.value = this.rtRayA.texture; b.uLen.value = 0.92; this.rayBlur.render(r, this.rtRayB); b.tC.value = this.rtRayB.texture; b.uLen.value = 0.30; this.rayBlur.render(r, this.rtRayC); }
    }
    // 피사계 심도
    const maxR = (main.lens.maxR * this.w) / 1920;
    let img = src;
    if (maxR > 1.2) {
      const hx = 1 / this.rtHalf.width, hy = 1 / this.rtHalf.height;
      this.dofPre.u.tC.value = src.texture; this.dofPre.u.uTx.value.set(1 / this.w, 1 / this.h); this.dofPre.render(r, this.rtHalf);
      const g = this.dofGather.u; g.tC.value = this.rtHalf.texture; g.uTx.value.set(hx, hy); g.uR.value = maxR; const per = (Math.PI * maxR * maxR * 0.25) / this.q.dofTaps; g.uLod.value = Math.max(0, 0.5 * Math.log2(Math.max(per, 1)) - 0.35);
      this.dofGather.render(r, this.rtBokeh);
      const l = this.dofFill.u; l.tA.value = this.rtBokeh.textures[0]; l.tB.value = this.rtBokeh.textures[1]; l.uTx.value.set(hx, hy); this.dofFill.render(r, this.rtFill);
      if (maxR > 12) { l.tA.value = this.rtFill.textures[0]; l.tB.value = this.rtFill.textures[1]; l.uTx.value.set(hx * 1.7, hy * 1.7); this.dofFill.render(r, this.rtBokeh); l.tA.value = this.rtBokeh.textures[0]; l.tB.value = this.rtBokeh.textures[1]; l.uTx.value.set(hx, hy); this.dofFill.render(r, this.rtFill); }
      const m = this.dofMerge.u; m.tC.value = src.texture; m.tA.value = this.rtFill.textures[0]; m.tB.value = this.rtFill.textures[1]; this.dofMerge.render(r, this.rtDof); img = this.rtDof;
    }
    if (main.overlay) { const ac = r.autoClear; r.autoClear = false; main.overlay.children[0].material.uniforms.uLens.value.copy(this.comp.u.uLens.value); r.setRenderTarget(img); r.render(main.overlay, main.camera); r.autoClear = ac; }
    // 블룸
    let s = img;
    this.bloomRT.forEach((t, i) => { this.down.u.tC.value = s.texture; this.down.u.uTx.value.set(1 / s.width, 1 / s.height); this.down.u.uFirst.value = i === 0 ? 1 : 0; this.down.render(r, t); s = t; });
    const ac = r.autoClear; r.autoClear = false;
    for (let i = this.bloomRT.length - 1; i > 0; i--) { const a = this.bloomRT[i]; this.up.u.tC.value = a.texture; this.up.u.uTx.value.set(1 / a.width, 1 / a.height); this.up.u.uK.value = 0.85; this.up.render(r, this.bloomRT[i - 1]); }
    r.autoClear = ac;
    f.tC.value = img.texture; f.tBloom.value = this.bloomRT[0].texture; f.tRay.value = this.rtRayC.texture; f.tMask.value = this.rtRayA.texture;
    f.uMixer.value.set(post.bloom / 4.2, sunOn ? post.rays : 0, sunOn ? post.flare : 0, main.sun.on ? 1 : 0); f.uExp.value = post.exposure; f.uVig.value = post.vignette; f.uT.value = main.t; f.uAA.value = this.q.msaa > 2 ? 0 : 1;
    const big = this.ow > this.w * 1.02; f.uGrain.value = big ? 0 : post.grain;
    if (post.wave) f.uWave.value.copy(post.wave); else f.uWave.value.w = 0;
    this.final.render(r, big ? this.rtFilm : toScreen);
    if (big) { const e = this.enlarge.u; e.tI.value = this.rtFilm.texture; e.uT.value = main.t; e.uGrain.value = post.grain; this.enlarge.render(r, toScreen); }
  }
}

const blendPost = (a, b, k) => Object.fromEntries(Object.keys(a).filter((n) => n !== 'wave').map((n) => [n, a[n] + (b[n] - a[n]) * k]));
