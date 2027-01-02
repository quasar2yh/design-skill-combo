// 렌즈/필름 포스트 체인: AO → 볼류메트릭 → 합성 → 타일 정보 → DOF → 카메라 모션 블러 → 블룸 → 필름 패스
import * as THREE from 'three';
import { U } from './materials.js';
import { UNI, LIB } from './glsl/common.js';
import { drawFull, FSV } from './textures.js';

const DEPTH = /* glsl */`
#ifndef VDIV
#define VDIV 2
#endif
uniform highp sampler2D tDepth; uniform vec2 uNF; uniform mat4 uInvVP; uniform vec4 uProj; // uProj: 1/P00, 1/P11, -, -
float linZ(float d){ return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x)); }
float halfD(){ const int e=VDIV-1; ivec2 h=ivec2(gl_FragCoord.xy), p=h*VDIV, m=textureSize(tDepth,0)-1; float a=texelFetch(tDepth,min(p,m),0).r, b=texelFetch(tDepth,min(p+ivec2(e,0),m),0).r, c=texelFetch(tDepth,min(p+ivec2(0,e),m),0).r, d=texelFetch(tDepth,min(p+e,m),0).r; return ((h.x+h.y)&1)==0?min(min(a,b),min(c,d)):max(max(a,b),max(c,d)); }
`;
// 카메라 재투영 속도(px, 셔터 길이 안에서 움직인 거리)
const VEL = /* glsl */`uniform mat4 uReproj; uniform vec2 uRes2; uniform float uMB,uTS;
vec2 vel(vec2 uv,float d){ vec4 p=uReproj*vec4(uv*2.-1.,d*2.-1.,1.); vec2 v=(uv-(p.xy/p.w*.5+.5))*uMB*uRes2; return v*min(1.,uRes2.y*.05/max(length(v),1e-4)); }
`;
const fs = (frag, uniforms, defines = {}) => new THREE.ShaderMaterial({ vertexShader: FSV, fragmentShader: 'precision highp float; precision highp int; varying vec2 vUv;\n' + frag, uniforms, defines, depthTest: false, depthWrite: false });
const V = (v) => ({ value: v });

export class Post {
  constructor(r, q) {
    this.r = r; this.q = q; this.size = new THREE.Vector2();
    const S = this.S = { tDepth: V(null), uNF: V(new THREE.Vector2(0.05, 90)), uInvVP: V(new THREE.Matrix4()), uProj: V(new THREE.Vector4()), uView: V(new THREE.Matrix4()), uTex: V(new THREE.Vector2()), tN: V(null), uTS: V(32), uRes2: V(new THREE.Vector2()), uReproj: V(new THREE.Matrix4()), uMB: V(1), uDof: V(new THREE.Vector3(20, 5, 20)) };
    // ---- AO ----
    this.mAO = fs(DEPTH + /* glsl */`
      uniform vec2 uTex; uniform float uR; 
      vec3 vp(vec2 uv){ float z=linZ(textureLod(tDepth,uv,0.).r); return vec3((uv*2.-1.)*uProj.xy*z,z); }
      void main(){ vec3 p=vp(vUv); if(p.z>40.){ gl_FragColor=vec4(1.,p.z,0.,1.); return; }
        vec3 l=vp(vUv-vec2(uTex.x,0.)),r=vp(vUv+vec2(uTex.x,0.)),b=vp(vUv-vec2(0.,uTex.y)),t=vp(vUv+vec2(0.,uTex.y));
        vec3 dx=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p, dy=abs(b.z-p.z)<abs(t.z-p.z)?p-b:t-p; vec3 n=normalize(cross(dy,dx));
        float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831; float R=mix(.35,.9,smoothstep(3.,14.,p.z)); float sr=min(R/(p.z*uProj.y*2.),.16); float o=0.;
        for(int i=0;i<AO_N;i++){ float f=(float(i)+.5)/float(AO_N); float an=a+f*6.2831*7.; vec2 q=vUv+vec2(cos(an)*uTex.x/uTex.y,sin(an))*sr*f; vec3 v=vp(q)-p; float vv=dot(v,v), vn=dot(v,n); float g=max(R*R-vv,0.); o+=g*g*g*max((vn-.012-.0025*p.z)/(vv+.006),0.); }
        float A=max(0.,1.-o*5./(pow(R,6.)*float(AO_N))*R*.62); gl_FragColor=vec4(A,p.z,0.,1.); }`, { ...S, uR: V(0.5) }, { AO_N: q.ao || 10 });
    this.mAOb = fs(/* glsl */`uniform sampler2D tA; uniform vec2 uD; void main(){ vec2 c=textureLod(tA,vUv,0.).rg; float s=c.r,w=1.; for(int i=-3;i<=3;i++){ if(i==0) continue; vec2 t=textureLod(tA,vUv+uD*float(i),0.).rg; float k=exp(-float(i*i)*.12)*max(0.,1.-abs(t.g-c.g)/(c.g*.035+.02)); s+=t.r*k; w+=k; } gl_FragColor=vec4(s/w,c.g,0.,1.); }`, { tA: V(null), uD: V(new THREE.Vector2()) });
    // ---- 볼류메트릭: 밀림의 빛줄기 / 횃불 먼지 / 천장 구멍 / 보물실 빛기둥 ----
    this.mVol = new THREE.ShaderMaterial({ vertexShader: FSV, defines: { ZONE: 3, NS: q.vol || 20, VDIV: q.volDiv || 2 }, uniforms: { ...U, ...S }, depthTest: false, depthWrite: false, fragmentShader: UNI + LIB + 'varying vec2 vUv;\n' + DEPTH + /* glsl */`
      float hg(float c,float g){ float k=1.+g*g-2.*g*c; return (1.-g*g)/(12.566*k*sqrt(k)); }
      void main(){ float dz=halfD(); vec4 w=uInvVP*vec4(vUv*2.-1.,dz*2.-1.,1.); vec3 e=w.xyz/w.w-uCam; float L=length(e); vec3 d=e/L; float j=ign(gl_FragCoord.xy+uT*0.); vec3 s=vec3(0.); float n=float(NS);
        if(uSunI>0.&&uCam.z>2.5){ float m=min(L,30.); if(d.z<0.) m=min(m,(uCam.z+.6)/-d.z); float a=0.; for(int i=0;i<NS;i++){ float u=(float(i)+j)/n; float t=m*u; vec3 P=uCam+d*t; float c=canopy(P); if(c>0.){ vec4 q=uSunM*vec4(P,1.); vec3 k=q.xyz*.5+.5; float sh=any(greaterThan(abs(k-.5),vec3(.5)))?1.:textureLod(tSunS,k,0.); a+=c*sh*exp(-t*.030)*(.45+1.1*textureLod(tNoise,P.xz*.06+vec2(P.y*.08-uT*.01,uT*.016),1.).r)*exp(-max(P.y-2.,0.)*.05); } } s+=SUNC*uSunI*a*m/n*.0098*smoothstep(2.6,5.5,uCam.z)*(hg(dot(d,uSunDir),.62)*2.6+.045); }
        if(uTorchI>0.&&uCam.z<4.){ float m=min(L,11.); float a=0.; for(int i=0;i<NS/2;i++){ float u=(float(i)+j)/(n*.5); u*=u; float t=.25+m*u; if(t>L) break; vec3 P=uCam+d*t; vec3 l=uTorchPos-P; float d2=dot(l,l); vec4 q=uTorchM*vec4(P,1.); vec3 k=q.xyz/q.w*.5+.5; a+=textureLod(tTorchS,k,0.)/(d2+.8)*(.35+1.3*textureLod(tNoise,P.zy*.21+vec2(uT*.05,-uT*.03),0.).g)*2.*sqrt(max(u,.004))*m/(n*.5); } s+=TORCHC*uTorchI*a*.0016*smoothstep(4.,1.5,uCam.z)*mix(.3,1.,smoothstep(-21.,-19.6,uCam.z)); }
        if(uShaftI>0.&&uCam.z>-11.65&&d.z<0.){ float t0=max((uCam.z+9.7)/-d.z,0.), t1=min(L,(uCam.z+11.7)/-d.z); if(t1>t0){ float a=0.; for(int i=0;i<10;i++){ float t=mix(t0,t1,(float(i)+j)*.1); vec3 P=uCam+d*t; a+=shaftCookie(P)*(.4+1.2*textureLod(tNoise,P.xy*vec2(.35,.16)+vec2(P.z*.3,uT*.03),0.).g); } s+=SHAFTC*uShaftI*a*(t1-t0)*.1*.085; } }
        if(uDoorI>0.&&uCam.z<4.){ float y0=-1.02; vec3 C=vec3(0.,(y0+uDoorY)*.5,-20.7); float hh=max((uDoorY-y0)*.5,.01); float t=clamp(dot(C+vec3(0.,0.,2.2)-uCam,d),0.,L); vec3 q=uCam+d*t-C; float g=exp(-dot(q*vec3(.9,.8,.42),q)*.32); s+=COOLC*uDoorI*g*.055*hh*smoothstep(-20.7,-16.5,uCam.z)*smoothstep(4.,2.,uCam.z); }
        if(uBeamI>0.&&uCam.z<-7.){ vec3 A=uHole.xyz, b=uBeamDir; vec3 oc=uCam-A; float bd=dot(b,d),bo=dot(b,oc); float a=1.-bd*bd, h=dot(oc,d)-bo*bd, c=dot(oc,oc)-bo*bo-1.75*1.75; float q=h*h-a*c;
          float near=max(c,0.); // 기둥 둘레의 옅은 산란광
          if(q>0.&&uOpen>0.){ q=sqrt(q); float t0=max((-h-q)/a,0.), t1=min((-h+q)/a,L); if(t1>t0){ float v=0.; for(int i=0;i<NS;i++){ float t=mix(t0,t1,(float(i)+j)/n); vec3 P=uCam+d*t; if(P.y<WATER_Y) break; float k=beamCookie(P); if(k>0.){ vec4 m=uBeamM*vec4(P,1.); vec3 r=m.xyz*.5+.5; float sh=any(greaterThan(abs(r-.5),vec3(.5)))?1.:textureLod(tBeamS,r,0.); vec2 bq=beamQ(P); float sk=textureLod(tNoise,bq*.30+vec2(uT*.004,0.),1.).r*.55+textureLod(tNoise,bq*.85+.3,1.).g*.45; float du=textureLod(tNoise,P.xy*vec2(.21,.17)+vec2(P.z*.13+uT*.010,uT*.016),1.).r; float f=smoothstep(.22,.78,sk)*(.55+.9*du); v+=k*sh*(.10+1.05*f)*mix(.30,1.,smoothstep(.6,3.2,P.y)); } } s+=BEAMC*uBeamI*v*(t1-t0)/n*.0072; } }
          float tc=clamp(-h/max(a,.02),0.,L); vec3 P=uCam+d*tc; vec3 ax=P-A; float r2=dot(ax,ax)-pow(dot(ax,b),2.); s+=mix(vec3(1.,.72,.38),vec3(1.),.25)*uBeamI*uOpen*.0060/(1.+r2*.55)*smoothstep(-2.,0.,P.y+.6); }
        gl_FragColor=vec4(min(s,vec3(30.)),linZ(dz)); }` });
    this.mVolB = fs(/* glsl */`uniform sampler2D tA; uniform vec2 uD; void main(){ vec4 c=textureLod(tA,vUv,0.); vec3 s=c.rgb; float w=1.; for(int i=-4;i<=4;i++){ if(i==0) continue; vec4 t=textureLod(tA,vUv+uD*float(i),0.); float k=exp(-float(i*i)*.10)*max(0.,1.-abs(t.a-c.a)/(c.a*.10+.05)); s+=t.rgb*k; w+=k; } gl_FragColor=vec4(s/w,c.a); }`, { tA: V(null), uD: V(new THREE.Vector2()) });
    // ---- 합성: 색*AO + 산란광, 알파에 부호 있는 착란원(px) ----
    this.mComp = fs(DEPTH + /* glsl */`uniform sampler2D tC,tAO,tV; uniform vec2 uTex; uniform vec3 uDof; uniform float uAOk;
      vec3 scat(float z){ vec2 hs=vec2(textureSize(tV,0)), p=vUv*hs-.5, f=fract(p); ivec2 b=ivec2(floor(p)); vec3 v=vec3(0.); float W=0.; // 낮은 해상도 버퍼의 깊이 인지 업샘플
        for(int i=0;i<4;i++){ ivec2 o=ivec2(i&1,i>>1); vec2 w2=mix(1.-f,f,vec2(o)); vec4 t=texelFetch(tV,clamp(b+o,ivec2(0),ivec2(hs)-1),0); float k=(w2.x*w2.y+.001)/(.008+abs(t.a-z)/z); v+=t.rgb*k; W+=k; } return v/W; }
      float zAt(ivec2 p){ return linZ(texelFetch(tDepth,clamp(p,ivec2(0),textureSize(tDepth,0)-1),0).r); }
      void main(){ ivec2 ip=ivec2(gl_FragCoord.xy); vec4 c=texelFetch(tC,ip,0); float z=zAt(ip), ao=1.; vec3 v=scat(z);
        // 산란광은 깊이 한 값으로 갈려 윤곽에 계단이 진다. 깊이가 끊기는 곳에서는 이웃의 깊이로도 계산해 섞는다
        vec4 n=vec4(zAt(ip+ivec2(1,0)),zAt(ip-ivec2(1,0)),zAt(ip+ivec2(0,1)),zAt(ip-ivec2(0,1))), r=abs(n-z)/min(n,vec4(z)); if(max(max(r.x,r.y),max(r.z,r.w))>.08) v=v*.4+(scat(n.x)+scat(n.y)+scat(n.z)+scat(n.w))*.15;
#if AO_ON
        vec2 hs=vec2(textureSize(tAO,0)), p=vUv*hs-.5, f=fract(p); ivec2 b=ivec2(floor(p)); float W=0.; ao=0.;
        for(int i=0;i<4;i++){ ivec2 o=ivec2(i&1,i>>1); vec2 w2=mix(1.-f,f,vec2(o)); vec2 a=texelFetch(tAO,clamp(b+o,ivec2(0),ivec2(hs)-1),0).rg; float k=(w2.x*w2.y+.001)/(.02+abs(a.g-z)/z); ao+=a.r*k; W+=k; } ao/=W;
#endif
        float ak=uAOk*exp(-z*.035); vec3 col=c.rgb*mix(1.,ao,ak)+v; col=mix(vec3(0.),col,greaterThanEqual(col,vec3(0.))); float coc=uDof.x*(1./uDof.y-1./z); gl_FragColor=vec4(clamp(col,0.,80.),clamp(coc,-uDof.z,uDof.z)); }`, { ...S, tC: V(null), tAO: V(null), tV: V(null), uAOk: V(0.8) }, { AO_ON: q.ao ? 1 : 0 });
    // ---- DOF: 반해상도 황금각 수집 ----
    this.mHalf = fs(/* glsl */`uniform sampler2D tC; uniform vec2 uTex; void main(){ vec4 s=vec4(0.); float cm=0.,wn=0.; for(int i=0;i<4;i++){ vec4 t=textureLod(tC,vUv+(vec2(i&1,i>>1)-.5)*uTex,0.); float w=1./(1.+max(t.r,max(t.g,t.b))*.25); s+=vec4(t.rgb*w,w); cm=abs(t.a)>abs(cm)?t.a:cm; } gl_FragColor=vec4(s.rgb/s.w,cm*.5); }`, { tC: V(null), uTex: V(new THREE.Vector2()) });
    // 타일(32px@1080)마다 가장 빠른 속도와 가장 크게 흐려진 앞쪽 물체를 찾아 이웃까지 넓힌다: 흐림이 윤곽 밖으로 번지게 하는 근거
    this.mTile = fs(DEPTH + VEL + /* glsl */`uniform vec3 uDof; void main(){ vec2 t=floor(gl_FragCoord.xy), bv=vec2(0.); float bl=-1., nc=0.; ivec2 m=ivec2(uRes2)-1;
        for(int y=0;y<TN;y++)for(int x=0;x<TN;x++){ ivec2 p=min(ivec2((t+(vec2(x,y)+.5)/float(TN))*uTS),m); float d=texelFetch(tDepth,p,0).r; vec2 v=vel((vec2(p)+.5)/uRes2,d); float l=dot(v,v); if(l>bl){ bl=l; bv=v; } nc=max(nc,uDof.x*(1./linZ(d)-1./uDof.y)); } gl_FragColor=vec4(bv,min(nc,uDof.z)*.5,1.); }`, S, { TN: q.dof > 20 ? 8 : 5 });
    this.mNbr = fs(/* glsl */`uniform sampler2D tC; void main(){ ivec2 p=ivec2(gl_FragCoord.xy), m=textureSize(tC,0)-1; vec2 bv=vec2(0.); float bl=-1., nc=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec3 t=texelFetch(tC,clamp(p+ivec2(x,y),ivec2(0),m),0).xyz; float l=dot(t.xy,t.xy); if(l>bl){ bl=l; bv=t.xy; } nc=max(nc,t.z); } gl_FragColor=vec4(bv,nc,1.); }`, { tC: V(null) });
    // 앞쪽 흐림(N)은 덮는 비율(cov)과 함께 따로 모아 뒤쪽 그림(F) 위에 얹는다. 윤곽 안팎이 이어져 부드럽게 녹는다
    this.mDof = fs(/* glsl */`uniform sampler2D tC,tN; uniform vec2 uPx; uniform float uMax,uEdge,uTS;
      float ed(vec2 uv){ vec2 p=uv*2.-1.; return uEdge*smoothstep(.45,1.5,p.x*p.x+p.y*p.y*.5); }
      void main(){ vec4 c=textureLod(tC,vUv,0.); float e=ed(vUv), c0=abs(c.a)+e, kx=smoothstep(.25,.9,-c.a), nt=texelFetch(tN,min(ivec2(gl_FragCoord.xy*2./uTS),textureSize(tN,0)-1),0).z; float R=min(uMax,max(c0,nt>.25?nt+e:0.)); if(R<.35){ gl_FragColor=vec4(0.); return; }
        float n=clamp(R*R*2.2,min(12.,float(DOF_N)),float(DOF_N)), st=R*R/(2.*n), rad=sqrt(st), A=R*R/n, a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831;
        vec3 fc=c.rgb*(1.-kx), nc=c.rgb*kx; float ft=1.-kx, nw=kx, cov=kx*min(1.,A/(c0*c0+1e-3));
        for(int i=0;i<DOF_N;i++){ if(rad>R) break; a+=2.39996323; vec4 t=textureLod(tC,vUv+vec2(cos(a)*.84,sin(a))*rad*uPx,0.); float cs=abs(t.a)+e, kn=smoothstep(.25,.9,-t.a);
          float w=kn*smoothstep(rad-.6,rad+.6,cs); nc+=t.rgb*w; nw+=w; cov+=w*min(1.,A/(cs*cs+1e-3));
          float q=1.-kn, cf=t.a>c.a?min(cs,c0*2.):cs, m=max(smoothstep(rad-.6,rad+.6,cf),kx); fc+=mix(fc/max(ft,1e-3),t.rgb,m)*q; ft+=q; rad+=st/rad; }
        cov=ft<.02?1.:min(1.,cov*1.12); float af=max(smoothstep(.35,1.1,c0),kx), al=1.-(1.-af)*(1.-cov); gl_FragColor=vec4(fc/max(ft,1e-3)*af*(1.-cov)+nc/max(nw,1e-3)*cov,al); }`, { tC: V(null), tN: S.tN, uTS: S.uTS, uPx: V(new THREE.Vector2()), uMax: V(12), uEdge: V(0.9) }, { DOF_N: q.dof || 56 });
    // 픽셀마다 돌려 놓은 표본 무늬를 3x3로 고르게 편다(색은 알파가 곱해진 상태)
    this.mDofB = fs(/* glsl */`uniform sampler2D tC,tN; uniform float uTS; void main(){ ivec2 p=ivec2(gl_FragCoord.xy), m=textureSize(tC,0)-1; vec4 c=texelFetch(tC,p,0); if(c.a<.02&&texelFetch(tN,min(ivec2(gl_FragCoord.xy*2./uTS),textureSize(tN,0)-1),0).z<.25){ gl_FragColor=c; return; } vec4 s=vec4(0.); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++) s+=texelFetch(tC,clamp(p+ivec2(x,y),ivec2(0),m),0); gl_FragColor=s/9.; }`, { tC: V(null), tN: S.tN, uTS: S.uTS });
    // ---- DOF 합치기 + 재투영 모션 블러 ----
    this.mMB = fs(DEPTH + VEL + /* glsl */`uniform sampler2D tC,tD,tN;
#define sat(x) clamp(x,0.,1.)
      vec3 col(vec2 uv){ vec4 d=textureLod(tD,uv,0.), c=textureLod(tC,uv,0.); return d.a<.004?c.rgb:mix(c.rgb,d.rgb/d.a,max(d.a,smoothstep(.7,2.2,abs(c.a)))); }
      void main(){ float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); vec2 vn=texelFetch(tN,clamp(ivec2(gl_FragCoord.xy/uTS+(vec2(j,fract(j*7.31))-.5)*.5),ivec2(0),textureSize(tN,0)-1),0).xy; vec3 s=col(vUv); if(dot(vn,vn)<1.){ gl_FragColor=vec4(s,1.); return; }
        float dz=textureLod(tDepth,vUv,0.).r, z0=linZ(dz); vec2 v0=vel(vUv,dz); float h0=max(length(v0),.5)*.5; vec2 dc=h0>.6?v0:vn; float w=float(MB_N)/(60.*h0); s*=w;
        for(int i=0;i<MB_N;i++){ vec2 o=((i&1)==0?vn:dc)*((float(i)+j)/float(MB_N)-.5), q=vUv+o/uRes2; float d=textureLod(tDepth,q,0.).r, z=linZ(d), hq=max(length(vel(q,d)),.5)*.5, r=length(o), k=(z-z0)*12./min(z,z0);
          float a=sat(1.-k)*sat(1.-r/hq)+sat(1.+k)*sat(1.-r/h0)+2.*(1.-smoothstep(.95*hq,1.05*hq,r))*(1.-smoothstep(.95*h0,1.05*h0,r)); s+=col(q)*a; w+=a; } gl_FragColor=vec4(s/w,1.); }`, { ...S, tC: V(null), tD: V(null) }, { MB_N: q.mb || 12 });
    // ---- 블룸 ----
    this.mDown = fs(/* glsl */`uniform sampler2D tC; uniform vec2 uPx; uniform float uFirst; vec3 S(vec2 o){ return textureLod(tC,vUv+o*uPx,0.).rgb; } float K(vec3 c){ return 1./(1.+max(c.r,max(c.g,c.b))); }
      void main(){ vec3 a=S(vec2(-1,-1)),b=S(vec2(1,-1)),c=S(vec2(-1,1)),d=S(vec2(1,1)),e=S(vec2(0)),f=S(vec2(-2,0)),g=S(vec2(2,0)),h=S(vec2(0,-2)),i=S(vec2(0,2)); vec3 r;
        if(uFirst>.5){ float ka=K(a),kb=K(b),kc=K(c),kd=K(d),ke=K(e); r=(a*ka+b*kb+c*kc+d*kd+e*ke)/(ka+kb+kc+kd+ke); r=min(r,vec3(24.)); } else r=(a+b+c+d)*.15+e*.16+(f+g+h+i)*.06; gl_FragColor=vec4(r,1.); }`, { tC: V(null), uPx: V(new THREE.Vector2()), uFirst: V(0) });
    this.mUp = fs(/* glsl */`uniform sampler2D tC,tB; uniform vec2 uPx; uniform float uK; void main(){ vec3 s=vec3(0.); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ float w=(2.-abs(float(x)))*(2.-abs(float(y)))/16.; s+=textureLod(tC,vUv+vec2(x,y)*uPx*1.2,0.).rgb*w; } gl_FragColor=vec4(mix(textureLod(tB,vUv,0.).rgb,s,uK),1.); }`, { tC: V(null), tB: V(null), uPx: V(new THREE.Vector2()), uK: V(0.6) });
    // ---- 필름 패스 ----
    this.mFilm = fs(/* glsl */`uniform sampler2D tC,tB,tB2; uniform vec2 uRes2,uSrc; uniform float uSharp,uExp,uTime,uFade,uGrain,uWarm,uCoolG,uVig,uFlash;
      float h(vec2 p){ vec3 a=fract(p.xyx*.1031); a+=dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z); }
      float gn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
#if FXAA
      vec3 sq(vec2 uv){ vec3 c=textureLod(tC,uv,0.).rgb*uExp; return c/(1.+max(c.r,max(c.g,c.b))); } // 밝기를 눌러 경계를 고르게 잰다
      vec3 fxaa(vec2 uv){ const vec3 K=vec3(.3,.6,.1); vec2 e=uSrc*.5; float a=sqrt(dot(sq(uv-e),K)), b=sqrt(dot(sq(uv+vec2(e.x,-e.y)),K)), c=sqrt(dot(sq(uv+vec2(-e.x,e.y)),K)), d=sqrt(dot(sq(uv+e),K)); vec2 g=vec2((c+d)-(a+b),(a+c)-(b+d)); g.x=-((a+b)-(c+d));
        float lo=min(min(a,b),min(c,d)), hi=max(max(a,b),max(c,d)); vec2 D=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03125,.0078)),-6.,6.)*uSrc; vec3 p=.5*(sq(uv-D*.16667)+sq(uv+D*.16667)), q=p*.5+.25*(sq(uv-D*.5)+sq(uv+D*.5)); float l=sqrt(dot(q,K)); vec3 r=l<lo||l>hi?p:q; return r/max(1.-max(r.r,max(r.g,r.b)),.01)/uExp; }
#endif
      vec3 rrt(vec3 v){ vec3 a=v*(v+.0245786)-.000090537; vec3 b=v*(.983729*v+.4329510)+.238081; return a/b; }
      vec3 aces(vec3 c){ c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c; c=rrt(c); return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.); }
      void main(){ vec2 p=vUv*2.-1.; float asp=uRes2.x/uRes2.y; float r2=p.x*p.x*.62+p.y*p.y*.38; vec2 uv=(p*(1.+.030*r2)/1.030)*.5+.5; vec2 ca=p*r2*.0016;
#if FXAA
        vec3 c=fxaa(uv);
#else
        vec3 c=vec3(textureLod(tC,uv+ca,0.).r,textureLod(tC,uv,0.).g,textureLod(tC,uv-ca,0.).b);
#endif
        if(uSharp>0.){ vec3 n=(textureLod(tC,uv+vec2(uSrc.x,0.),0.).rgb+textureLod(tC,uv-vec2(uSrc.x,0.),0.).rgb+textureLod(tC,uv+vec2(0.,uSrc.y),0.).rgb+textureLod(tC,uv-vec2(0.,uSrc.y),0.).rgb)*.25; float a=dot(c,vec3(.3,.6,.1)), b=dot(n,vec3(.3,.6,.1)); c*=clamp(1.+uSharp*(a-b)/(a+b+.004)*2.,.75,1.3); } // 확대할 때만: 경계를 조금 또렷하게
        vec3 b=textureLod(tB,uv,0.).rgb, b2=textureLod(tB2,uv,0.).rgb; c=mix(c,b,.055)+max(b2-.9,0.)*vec3(1.,.42,.16)*.022; c+=b2*.018;
        c*=uExp; c*=1.-uVig*smoothstep(.15,1.35,r2); c+=uFlash;
        // 노출 뒤 화이트밸런스: 바깥은 서늘하게, 보물은 따뜻하게
        c*=mix(vec3(1.),vec3(.93,1.0,1.03),uCoolG); c*=mix(vec3(1.),vec3(1.045,1.0,.93),uWarm);
        c=aces(c*1.05); float l=dot(c,vec3(.2126,.7152,.0722));
        c=mix(c,c*mix(vec3(.84,1.03,1.05),vec3(.93,1.0,1.06),uWarm),(1.-smoothstep(0.,.34,l))*.55);  // 그늘은 차갑게
        c*=mix(vec3(1.),vec3(1.035,1.0,.93),smoothstep(.30,.85,l)*.8);                                 // 하이라이트는 따뜻하게
        c=mix(c,c*c*(3.-2.*c),.34); l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,1.10),0.);
        c=pow(c,vec3(1./2.2));
        float fr=floor(uTime*24.); vec2 gp=gl_FragCoord.xy*(1080./uRes2.y)/1.35+vec2(h(vec2(fr,2.3)),h(vec2(fr,7.9)))*977.; float g=(gn(gp)+gn(gp*1.93+17.)*.62+gn(gp*3.71+51.)*.38-1.)*1.35; float lg=clamp(l*1.6,0.,1.); c+=g*uGrain*mix(.45,1.,4.*lg*(1.-lg)); 
        c+=(h(gl_FragCoord.xy+fr)-.5)/255.; gl_FragColor=vec4(c*uFade,1.); }`, { tC: V(null), tB: V(null), tB2: V(null), uRes2: V(new THREE.Vector2()), uSrc: V(new THREE.Vector2()), uSharp: V(0), uExp: V(1), uTime: V(0), uFade: V(1), uGrain: V(0.034), uWarm: V(0), uCoolG: V(0), uVig: V(0.42), uFlash: V(0) }, { FXAA: q.msaa ? 0 : 1 });
    this.materials = [...(q.ao ? [this.mAO, this.mAOb] : []), this.mVol, this.mVolB, this.mComp, this.mTile, this.mNbr, this.mHalf, this.mDof, this.mDofB, this.mMB, this.mDown, this.mUp, this.mFilm];
  }
  /** w,h 내부 해상도 / cw,ch 캔버스 해상도 */
  setSize(w, h, cw = w, ch = h) {
    this.cw = cw; this.ch = ch; if (this.w === w && this.h === h) return; this.w = w; this.h = h; this.dispose();
    const HF = THREE.HalfFloatType, mk = (a, b, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, a), Math.max(1, b), { type: HF, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o });
    const hw = Math.ceil(w / 2), hh = Math.ceil(h / 2);
    this.main = new THREE.WebGLRenderTarget(w, h, { type: HF, format: THREE.RGBAFormat, samples: this.q.msaa, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) });
    this.main.depthTexture.minFilter = this.main.depthTexture.magFilter = THREE.NearestFilter;
    const vd = this.q.volDiv || 2, vw = Math.ceil(w / vd), vh = Math.ceil(h / vd); this.ao = this.q.ao ? [mk(hw, hh, { format: THREE.RGFormat }), mk(hw, hh, { format: THREE.RGFormat })] : []; this.vol = [mk(vw, vh), mk(vw, vh)]; this.ts = Math.max(8, 32 * h / 1080); const NF = { type: HF, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }; this.tile = [0, 1].map(() => mk(Math.ceil(w / this.ts), Math.ceil(h / this.ts), NF)); this.comp = mk(w, h); this.half = mk(hw, hh); this.dof = mk(hw, hh); this.dofB = mk(hw, hh); this.mb = mk(w, h);
    this.bloom = []; let a = hw, b = hh; for (let i = 0; i < 6; i++) { this.bloom.push({ d: mk(a, b), u: mk(a, b) }); a = Math.max(2, Math.ceil(a / 2)); b = Math.max(2, Math.ceil(b / 2)); }
  }
  dispose() { for (const t of [this.main, ...(this.ao || []), ...(this.vol || []), ...(this.tile || []), this.comp, this.half, this.dof, this.dofB, this.mb, ...((this.bloom || []).flatMap((x) => [x.d, x.u]))]) if (t) { t.depthTexture?.dispose(); t.dispose(); } }
  render(cam, prevVP, s, target = null) {
    const r = this.r, S = this.S, { w, h } = this; const hw = this.half.width, hh = this.half.height;
    S.tDepth.value = this.main.depthTexture; S.uNF.value.set(cam.near, cam.far); const vp = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); S.uInvVP.value.copy(vp).invert(); S.uProj.value.set(1 / cam.projectionMatrix.elements[0], 1 / cam.projectionMatrix.elements[5], 0, 0); S.uTex.value.set(1 / hw, 1 / hh); S.uRes2.value.set(w, h); S.uTS.value = this.ts; S.uReproj.value.multiplyMatrices(prevVP, S.uInvVP.value); S.uMB.value = s.mb ?? 1;
    const blur = (m, a, b) => { m.uniforms.tA.value = a.texture; m.uniforms.uD.value.set(1 / a.width, 0); drawFull(r, m, b); m.uniforms.tA.value = b.texture; m.uniforms.uD.value.set(0, 1 / a.height); drawFull(r, m, a); };
    if (this.q.ao) { drawFull(r, this.mAO, this.ao[0]); blur(this.mAOb, this.ao[0], this.ao[1]); }
    drawFull(r, this.mVol, this.vol[0]); blur(this.mVolB, this.vol[0], this.vol[1]);
    const k = h / 1080; const C = this.mComp.uniforms; C.tC.value = this.main.texture; if (this.q.ao) C.tAO.value = this.ao[0].texture; C.tV.value = this.vol[0].texture; S.uDof.value.set(s.aperture * k, s.focus, (s.maxCoc || 26) * k); drawFull(r, this.mComp, this.comp);
    drawFull(r, this.mTile, this.tile[0]); this.mNbr.uniforms.tC.value = this.tile[0].texture; drawFull(r, this.mNbr, this.tile[1]); S.tN.value = this.tile[1].texture;
    this.mHalf.uniforms.tC.value = this.comp.texture; this.mHalf.uniforms.uTex.value.set(1 / w, 1 / h); drawFull(r, this.mHalf, this.half);
    const D = this.mDof.uniforms; D.tC.value = this.half.texture; D.uPx.value.set(1 / hw, 1 / hh); D.uMax.value = Math.max(3, (s.maxCoc || 26) * k * 0.5); D.uEdge.value = 1.1 * k; drawFull(r, this.mDof, this.dof); this.mDofB.uniforms.tC.value = this.dof.texture; drawFull(r, this.mDofB, this.dofB);
    const M = this.mMB.uniforms; M.tC.value = this.comp.texture; M.tD.value = this.dofB.texture; drawFull(r, this.mMB, this.mb);
    let src = this.mb; this.bloom.forEach((b, i) => { const q = this.mDown.uniforms; q.tC.value = src.texture; q.uPx.value.set(1 / src.width, 1 / src.height); q.uFirst.value = i === 0 ? 1 : 0; drawFull(r, this.mDown, b.d); src = b.d; });
    let up = this.bloom[5].d; for (let i = 4; i >= 0; i--) { const q = this.mUp.uniforms; q.tC.value = up.texture; q.tB.value = this.bloom[i].d.texture; q.uPx.value.set(1 / up.width, 1 / up.height); q.uK.value = 0.62; drawFull(r, this.mUp, this.bloom[i].u); up = this.bloom[i].u; }
    const F = this.mFilm.uniforms; F.tC.value = this.mb.texture; F.tB.value = this.bloom[0].u.texture; F.tB2.value = this.bloom[2].u.texture; F.uRes2.value.set(this.cw, this.ch); F.uSrc.value.set(1 / w, 1 / h); F.uSharp.value = Math.min(0.9, Math.max(0, this.cw / w - 1.05) * 0.9); F.uExp.value = s.exposure; F.uTime.value = s.t; F.uFade.value = s.fade; F.uWarm.value = s.warm || 0; F.uCoolG.value = s.coolGrade || 0; F.uFlash.value = s.flash || 0;
    drawFull(r, this.mFilm, target);
  }
}
