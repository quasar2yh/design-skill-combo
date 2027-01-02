// 후처리: 볼류메트릭 안개·빛 -> AO -> 보케 심도 -> 블룸 -> 필름(톤, 그레인, 흰빛 이음새)
import * as THREE from 'three';
import { U, NL, pass, blit, rt, pick } from './core.js';
import { COMMON, TORCH, SUN, SHAFT } from './glsl.js';
import { SCENE_DEPTH } from './motes.js';

const strip = s => s.replace(/precision[^;]*;/g, '');
const DEPTH = /* glsl */`uniform sampler2D tDepth; uniform vec2 uNF; float linZ(float d){ return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x)); }`;

export class Post {
  constructor(renderer) {
    this.r = renderer; this.w = this.h = 0; this.samples = 4;
    const V = () => new THREE.Vector3(), c = this.c = {
      tDepth: { value: null }, uNF: { value: new THREE.Vector2(0.05, 60) }, uR: { value: V() }, uUp: { value: V() }, uF: { value: V() },
      uFog: { value: 0 }, uFogC: { value: new THREE.Color(0.17, 0.235, 0.18) }, uDust: { value: 0 }, uHall: { value: 0 }, uShVol: { value: 1 }, uSteps: { value: 1 }, uAO: { value: 1 },
    };
    // ---- half resolution: in-scattered light (rgb) + transmittance (a), and ambient occlusion in o1
    this.mVol = pass(strip(COMMON) + DEPTH + SUN + strip(TORCH).replace('uniform vec4 uTL[NL];', 'uniform vec4 uTL[NL]; uniform vec4 uTL2[NL]; uniform int uCnt2;') + SHAFT + /* glsl */`
      uniform vec3 uR,uUp,uF,uFogC; uniform float uFog,uDust,uHall,uShVol,uSteps,uAO; uniform vec4 uDoor;
      float halo(vec3 rd, vec3 lp, float d){ vec3 q=uCam-lp; float b=dot(rd,q), c=dot(q,q)+.012; float s=inversesqrt(max(c-b*b,.012)); return s*(atan((d+b)*s)-atan(b*s)); }
      vec3 posAt(vec2 uv){ float z=linZ(textureLod(tDepth,uv,0.).r); return (uF+uR*(uv.x*2.-1.)+uUp*(uv.y*2.-1.))*z; }
      void main(){
        float d0=textureLod(tDepth,vUv,0.).r; float z=linZ(d0); vec3 ray=uF+uR*(vUv.x*2.-1.)+uUp*(vUv.y*2.-1.); float len=length(ray); vec3 rd=ray/len; float dist=z*len;
        float j=ign(gl_FragCoord.xy); vec3 S=vec3(0.); float T=1.;
        if(uJ>.002){ // ---- jungle: damp air, sun through the leaves
          float tp=rd.z<-.02?max((-6.15-uCam.z)/rd.z,0.):99.; float tm=min(min(dist,tp),15.); if(uCam.z<-6.15) tm=0.;
          float n=uSteps, dt=tm/n, ph=.55+1.5*pow(sat(dot(rd,uSun)*.5+.5),3.);
          for(float i=0.;i<n;i++){ float t=(i+j)*dt; vec3 p=uCam+rd*t; 
            float nn=texture(uNoise,p.xz*.055+vec2(uT*.012,p.y*.045)).r; float den=uFog*(.45+1.15*nn)*mix(1.55,.75,smoothstep(-.4,2.6,p.y));
            float li=gobo(p,1.); li=mix(li*.35,li*1.45,smoothstep(.10,.62,li))*sunShadow(p,.001); float a=exp(-den*dt); S+=T*(1.-a)*(uSunCol*vec3(.86,1.,.84)*li*ph*.45+uFogC*.74)*uJ; T*=a; }   // the gaps between the leaves draw rays in the damp air
          if(dist>tm&&tp>=dist){ float a=exp(-uFog*(dist-tm)*.9); S+=T*(1.-a)*uFogC*1.15*uJ; T*=a; }
        }
        if(uDust>0.){ // ---- torch glow in dusty air: closed form, so it is free of noise
          float h=0.; for(int i=0;i<uCnt;i++) h+=uTL[i].w*min(halo(rd,uTL[i].xyz,dist),5.5); for(int i=0;i<uCnt2;i++) h+=uTL2[i].w*min(halo(rd,uTL2[i].xyz,dist),5.5)*uHall;
          float dn=.75+.5*texture(uNoise,vUv*vec2(1.7,1.)+vec2(uT*.010,-uT*.014)).r; S+=uTCol*h*uDust*dn; }
        if(uDoor.z>.001&&uCam.z>uDoor.x-.5){ // ---- blade of cold light through the opening door
          float tp=min(dist,(uDoor.x-uCam.z)/min(rd.z,-.01)); float t0=max(0.,tp-7.5), n=10., dt=(tp-t0)/n; vec3 q0=vec3(0.,1.9,uDoor.x-9.5); float a=0.;
          for(float i=0.;i<n;i++){ vec3 p=uCam+rd*(t0+(i+j)*dt); float k=(uDoor.x-p.z)/(q0.z-p.z); vec2 q=mix(p.xy,q0.xy,k); float so=.03+.75*k, w=uDoor.y;
            a+=sat((w+so-abs(q.x))/(2.*so))*min(1.,w/so)*(1.-smoothstep(2.2,2.7,q.y))*(.6+.8*texture(uNoise,p.xy*.23+vec2(p.z*.13,-uT*.03)).r)/(1.+(p.z-uDoor.x)*.16); }
          S+=vec3(.66,.84,1.)*a*dt*uDoor.z*.011; }
        if(uHall>.001){ // ---- the shaft: march only inside its cylinder
          vec3 o=uCam-uShP; float oy=dot(o,uShD), ry=dot(rd,uShD); vec3 op=o-uShD*oy, rp=rd-uShD*ry; float R=uShR*1.12, A=dot(rp,rp), B=dot(op,rp), C=dot(op,op)-R*R, D=B*B-A*C;
          if(D>0.){ D=sqrt(D); float t0=max((-B-D)/A,0.), t1=min((-B+D)/A,dist); if(t1>t0){ float n=uSteps, dt=(t1-t0)/n, a=0.;
            for(float i=0.;i<n;i++){ vec3 p=uCam+rd*(t0+(i+j)*dt); float y=dot(p-uShP,uShD); if(y<-.2) continue;
              float m=shaftMask(p,2.0+y*.16); float nn=texture(uNoise,vec2(dot(p,uShX)*.16+uT*.010,y*.055-uT*.016)).r*.65+texture(uNoise,vec2(dot(p,uShY)*.31-uT*.014,y*.13+uT*.02)).g*.35;
              a+=m*(.35+1.25*nn*nn*1.5)*mix(1.15,.62,sat(y/9.5)); }
            S+=uShC*a*dt*uShVol*uHall; } } }
        float ao=1.;
        if(uAO>.5&&d0<1.){ vec3 P=ray*z; vec3 N=normalize(cross(dFdx(P),dFdy(P))); float R=.42, rs=min(R/z*.5/length(uUp),.16), oc=0.; float an=j*6.2832;
          for(int i=0;i<8;i++){ float f=(float(i)+.6)/8.; float a=an+float(i)*2.39996; vec2 o=vec2(cos(a)*.5625,sin(a))*rs*f; vec3 q=posAt(vUv+o)-P; float l2=dot(q,q); oc+=max(0.,dot(q,N)-.012*z*.3-.006)/(l2+.012)*sat(1.-l2/(R*R)); }
          ao=sat(1.-oc*.30*R*1.35); }
        o0=vec4(S,T); o1=vec4(ao,clamp(z/60.,0.,1.),0.,1.);
      }`, { ...c, ...pick('uGx', 'uGy', 'uG0', 'uT', 'uCam', 'uNoise', 'uTCol', 'uSun', 'uSunCol', 'uSunMat', 'uSunMap', 'uGobo', 'uJ', 'uShP', 'uShD', 'uShC', 'uShX', 'uShY', 'uShR', 'uShMask', 'uPool', 'uDoor'), uTL: U.uTA, uTL2: U.uTB, uCnt: U.uNA, uCnt2: U.uNB }, {}, 2);
    // ---- depth-aware blur that cancels the interleaved noise
    this.mBlur = pass(/* glsl */`uniform sampler2D tA,tB; uniform vec2 uDir;
      void main(){ float z=texture(tB,vUv).g; vec4 s=vec4(0.); float a=0.,w=0.; for(int i=-3;i<=3;i++){ vec2 q=vUv+uDir*float(i); vec4 b=texture(tB,q); float k=exp(-abs(b.g-z)*60./(.05+z*6.))*(abs(i)==3?.5:1.); s+=texture(tA,q)*k; a+=b.r*k; w+=k; } o0=s/w; o1=vec4(a/w,z,0.,1.); }`,
      { tA: { value: null }, tB: { value: null }, uDir: { value: new THREE.Vector2() } }, {}, 2);
    // ---- full resolution: scene * AO * transmittance + light in the air. alpha = signed circle of confusion (px radius at full res)
    this.mComp = pass(DEPTH + /* glsl */`uniform sampler2D tS,tA,tB; uniform vec2 uHpx; uniform vec4 uLens; uniform float uMaxC,uAOk;
      void main(){ float z=linZ(texture(tDepth,vUv).r), zn=clamp(z/60.,0.,1.); vec2 p=vUv/uHpx-.5, f=fract(p); vec2 b=(floor(p)+.5)*uHpx; vec4 s=vec4(0.); float a=0.,w=0.;
        for(int i=0;i<4;i++){ vec2 o=vec2(i&1,i>>1), q=b+o*uHpx; vec4 B=textureLod(tB,q,0.); float k=(o.x>0.?f.x:1.-f.x)*(o.y>0.?f.y:1.-f.y)*(.002+exp(-abs(B.g-zn)*60./(.03+zn*3.))); s+=textureLod(tA,q,0.)*k; a+=B.r*k; w+=k; }
        s/=w; a/=w; vec3 c=texture(tS,vUv).rgb*mix(1.,a,uAOk)*s.a+s.rgb; 
        float coc=uLens.x*(z-uLens.y)/max(z,.02); vec2 e=uHpx*.5; float zm=min(min(linZ(texture(tDepth,vUv+vec2(e.x,0.)).r),linZ(texture(tDepth,vUv-vec2(e.x,0.)).r)),min(linZ(texture(tDepth,vUv+vec2(0.,e.y)).r),linZ(texture(tDepth,vUv-vec2(0.,e.y)).r)));
        float cn=uLens.x*(zm-uLens.y)/max(zm,.02); if(cn<-1.&&cn<coc) coc=cn;                                          // antialiased rims belong to the nearer, blurred thing
        o0=vec4(max(c,vec3(0.)),clamp(coc,-uMaxC,uMaxC)); }`,
      { tDepth: c.tDepth, uNF: c.uNF, tS: { value: null }, tA: { value: null }, tB: { value: null }, uHpx: { value: new THREE.Vector2() }, uLens: { value: new THREE.Vector4() }, uMaxC: { value: 20 }, uAOk: { value: 0.85 } });
    // ---- camera motion blur, depth-aware
    this.mMB = pass(DEPTH + /* glsl */`uniform sampler2D tC; uniform mat4 uInv,uPrev; uniform vec2 uRes,uRail; uniform float uSh,uMaxV;
      float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(0.06711056,0.00583715)))); }
      void main(){ vec4 c=texture(tC,vUv); float d=texture(tDepth,vUv).r; vec4 P=uInv*vec4(vUv*2.-1.,d*2.-1.,1.); P/=P.w; if(P.z<uRail.x) P.z+=uRail.y; vec4 q=uPrev*P;   // the door and the hall behind it ride on rails
        vec2 v=(vUv-(q.xy/q.w*.5+.5))*uSh; float l=length(v*uRes); if(l<1.){ o0=c; return; } v*=min(1.,uMaxV/l);
        float z=linZ(d), w=1., j=ign(gl_FragCoord.xy)-.5; vec4 s=c; for(int i=0;i<8;i++){ vec2 u=vUv+v*((float(i)+.5+j)/8.-.5); float k=step(z*.92,linZ(textureLod(tDepth,u,0.).r)); s+=textureLod(tC,u,0.)*k; w+=k; } o0=vec4(s.rgb/w,c.a); }`,
      { tDepth: c.tDepth, uNF: c.uNF, tC: { value: null }, uInv: { value: new THREE.Matrix4() }, uPrev: { value: new THREE.Matrix4() }, uRail: { value: new THREE.Vector2() }, uRes: { value: new THREE.Vector2() }, uSh: { value: 1 }, uMaxV: { value: 40 } });
    // ---- bokeh: prefilter to half, gather near and far fields, small tent
    this.mPre = pass(/* glsl */`uniform sampler2D tC; uniform vec2 uTx; void main(){ vec4 a=textureLod(tC,vUv+uTx*vec2(-.5,-.5),0.),b=textureLod(tC,vUv+uTx*vec2(.5,-.5),0.),c=textureLod(tC,vUv+uTx*vec2(-.5,.5),0.),d=textureLod(tC,vUv+uTx*vec2(.5,.5),0.);
      vec4 w=1./(1.+vec4(max(a.r,max(a.g,a.b)),max(b.r,max(b.g,b.b)),max(c.r,max(c.g,c.b)),max(d.r,max(d.g,d.b)))*.35); vec3 s=(a.rgb*w.x+b.rgb*w.y+c.rgb*w.z+d.rgb*w.w)/(w.x+w.y+w.z+w.w);
      float mn=min(min(a.a,b.a),min(c.a,d.a)), mx=max(max(a.a,b.a),max(c.a,d.a)); o0=vec4(s,(-mn>mx?mn:mx)*.5); }`, { tC: { value: null }, uTx: { value: new THREE.Vector2() } });
    const K = []; for (const [n, r] of [[1, 0], [8, 0.335], [16, 0.668], [24, 1]]) for (let i = 0; i < n; i++) { const a = (i + (n === 16 ? 0.5 : 0.25)) / n * Math.PI * 2; K.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r)); }
    // how far the near field reaches: widest blur per 8x8 tile, handed on to every tile it can touch. The gathers below use radii of their own size, so small blurs are sampled as densely as large ones
    this.mTile = pass(/* glsl */`uniform sampler2D tC; void main(){ ivec2 b=ivec2(gl_FragCoord.xy)*8, z=textureSize(tC,0)-1; float m=0.; for(int y=0;y<8;y++) for(int x=0;x<8;x++) m=max(m,-texelFetch(tC,min(b+ivec2(x,y),z),0).a); o0=vec4(m); }`, { tC: { value: null } });
    this.mDil = pass(/* glsl */`uniform sampler2D tC; void main(){ ivec2 p=ivec2(gl_FragCoord.xy), z=textureSize(tC,0)-1; float m=0.; for(int y=-4;y<=4;y++) for(int x=-4;x<=4;x++){ float v=texelFetch(tC,clamp(p+ivec2(x,y),ivec2(0),z),0).r; if(v>(float(max(abs(x),abs(y)))-1.5)*8.) m=max(m,v); } o0=vec4(m); }`, { tC: { value: null } });
    // two layers: o0 = the picture behind (far blur; where something blurred stands in front, filled in from its surroundings), o1 = the near field on top, premultiplied
    this.mBok = pass(/* glsl */`uniform sampler2D tC,tN; uniform vec2 uTx,uTS; uniform vec2 uK[49];
      void main(){ vec4 c=textureLod(tC,vUv,0.); float cf=max(c.a,0.), R=textureLod(tN,vUv*uTS,0.).r; vec3 bg=c.rgb; bool nr=c.a<-.4; o1=vec4(0.);
        if(cf>.3){ vec4 s0=vec4(c.rgb,1.); for(int i=1;i<49;i++){ vec2 o=uK[i]*cf; vec4 s=textureLod(tC,vUv+o*uTx,0.); s0+=vec4(s.rgb,1.)*clamp(min(cf,max(s.a,0.))-length(o)+1.,0.,1.); } bg=s0.rgb/s0.a; }
        if(R>.4){ vec4 fg=vec4(0.), b2=vec4(0.); float al=0.; for(int i=0;i<49;i++){ vec2 o=uK[i]*R; float d=length(o); vec4 s=textureLod(tC,vUv+o*uTx,0.); float sn=max(-s.a,0.);
            if(nr) b2+=vec4(s.rgb,1.)*(s.a>-.4?1./(1.+d*.15):.0005);
            float wf=clamp(sn-d+1.,0.,1.)*smoothstep(.35,1.1,sn); fg+=vec4(s.rgb,1.)*wf; al+=wf*min(R*R/max(sn*sn,.01),49.); }
          if(nr) bg=b2.rgb/b2.a; if(fg.a>0.){ al=clamp(al/49.*1.15,0.,1.); o1=vec4(fg.rgb/fg.a*al,al); } }
        o0=vec4(bg,1.); }`, { tC: { value: null }, tN: { value: null }, uTx: { value: new THREE.Vector2() }, uTS: { value: new THREE.Vector2() }, uK: { value: K } }, {}, 2);
    // a second, smaller gather fills the gaps between the rings; things in focus do not bleed into the blur beside them
    this.mTent = pass(/* glsl */`uniform sampler2D tC,tF,tP,tN; uniform vec2 uTx,uTS; void main(){ vec4 s=vec4(textureLod(tC,vUv,0.).rgb,1.), f=textureLod(tF,vUv,0.); float q=textureLod(tP,vUv,0.).a, R=textureLod(tN,vUv*uTS,0.).r, rb=abs(q)*.27+.35, rf=R*.27+.35; bool far=abs(q)>.3, near=R>.4;
      if(far||near) for(int i=0;i<14;i++){ float a=i<9?float(i)*.69813:float(i)*1.25664+.35, k=i<9?1.:.5; vec2 o=vec2(cos(a),sin(a))*k;
        if(far){ vec2 u=vUv+o*rb*uTx; s+=vec4(textureLod(tC,u,0.).rgb,1.)*(q>0.?clamp(textureLod(tP,u,0.).a-rb*k+1.,0.,1.):1.); }
        if(near) f+=textureLod(tF,vUv+o*rf*uTx,0.); }
      o0=vec4(s.rgb/s.a,1.); o1=near?f/15.:f; }`, { tC: { value: null }, tF: { value: null }, tP: { value: null }, tN: { value: null }, uTx: { value: new THREE.Vector2() }, uTS: { value: new THREE.Vector2() } }, {}, 2);
    // ---- bloom
    this.mB0 = pass(/* glsl */`uniform sampler2D tD,tF,tP,tM; void main(){ vec4 p=texture(tP,vUv), f=texture(tF,vUv); vec3 c=mix(p.rgb,texture(tD,vUv).rgb,smoothstep(.4,1.2,abs(p.a)))*(1.-f.a)+f.rgb+texture(tM,vUv).rgb; o0=vec4(min(c,vec3(20.)),1.); }`, { tD: { value: null }, tF: { value: null }, tP: { value: null }, tM: { value: null } });
    this.mDown = pass(/* glsl */`uniform sampler2D tC; uniform vec2 uTx; void main(){ vec3 a=texture(tC,vUv).rgb*4.; a+=texture(tC,vUv+uTx*vec2(-1.,-1.)).rgb+texture(tC,vUv+uTx*vec2(1.,-1.)).rgb+texture(tC,vUv+uTx*vec2(-1.,1.)).rgb+texture(tC,vUv+uTx*vec2(1.,1.)).rgb; o0=vec4(a/8.,1.); }`, { tC: { value: null }, uTx: { value: new THREE.Vector2() } });
    this.mUp = pass(/* glsl */`uniform sampler2D tC,tL; uniform vec2 uTx; uniform float uW; void main(){ vec3 a=vec3(0.); for(int i=0;i<8;i++){ float t=float(i)*.785398; vec2 o=vec2(cos(t),sin(t)); a+=texture(tL,vUv+o*uTx*(i%2==0?2.:1.42)).rgb*(i%2==0?1.:2.); } o0=vec4(texture(tC,vUv).rgb+a/12.*uW,1.); }`, { tC: { value: null }, tL: { value: null }, uTx: { value: new THREE.Vector2() }, uW: { value: 1 } });
    // ---- film
    this.mFin = pass(/* glsl */`uniform sampler2D tC,tD,tF,tB,tM; uniform vec2 uRes; uniform float uSharp,uT,uExp,uBloom,uWhite,uVig,uGrain,uFr; uniform vec3 uTint,uShadow;
      float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
      float gn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y); }
      vec3 S(vec2 u){ vec4 c=textureLod(tC,u,0.), f=textureLod(tF,u,0.); float k=smoothstep(.9,2.4,abs(c.a)); if(k>0.) c.rgb=mix(c.rgb,textureLod(tD,u,0.).rgb,k); return c.rgb*(1.-f.a)+f.rgb; }
      vec3 film(vec3 x){ return (x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); }
      void main(){ vec2 p=vUv*2.-1.; float r2=dot(p*vec2(1.,.62),p*vec2(1.,.62)); vec2 ca=p*r2*.0011; 
        vec3 c=vec3(S(vUv-ca).r,S(vUv).g,S(vUv+ca).b); if(uSharp>.01){ vec2 e=1./vec2(textureSize(tC,0)); vec3 a=.25*(S(vUv+vec2(e.x,0.))+S(vUv-vec2(e.x,0.))+S(vUv+vec2(0.,e.y))+S(vUv-vec2(0.,e.y))); c=max(c+clamp(c-a,-.25*c-.02,.25*c+.02)*uSharp,0.); } c+=texture(tM,vUv).rgb; vec3 b=texture(tB,vUv).rgb; 
        c=mix(c,b,uBloom); c+=max(b-.9,0.)*vec3(1.,.36,.12)*.10;                                                  // bloom + halation
        c*=uExp*(1.-uVig*smoothstep(.15,1.75,r2*1.25));
        float w=uWhite; c*=1.+w*w*7.; c+=b*w*3.;                                                                   // the light overruns the picture
        c*=uTint; c=film(c*.92); float l=dot(c,vec3(.2126,.7152,.0722));
        c*=mix(vec3(.97,1.,1.02),vec3(1.035,1.,.93),smoothstep(.15,.75,l)); c=mix(c,c*uShadow,(1.-smoothstep(0.,.36,l))*.7);
        c=pow(max(c,0.),vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),.34); l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,1.06);
        vec2 g=gl_FragCoord.xy*(1080./uRes.y)/1.25+vec2(h(vec2(uFr,2.3)),h(vec2(uFr,7.9)))*977.; float n=(gn(g)+gn(g*1.93+17.)*.62+gn(g*3.71+51.)*.38-1.)*1.3; c+=n*uGrain*mix(.45,1.,4.*l*(1.-l))*(1.-w);
        c=mix(c,vec3(1.),smoothstep(.35,1.,w)); c+=(h(gl_FragCoord.xy+uFr)-.5)/255.; o0=vec4(clamp(c,0.,1.),1.); }`,
      { tC: { value: null }, tD: { value: null }, tF: { value: null }, tB: { value: null }, tM: { value: null }, uRes: { value: new THREE.Vector2() }, uT: U.uT, uSharp: { value: 0 }, uExp: { value: 1 }, uBloom: { value: 0.10 }, uWhite: { value: 0 }, uVig: { value: 0.34 }, uGrain: { value: 0.034 }, uFr: { value: 0 }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uShadow: { value: new THREE.Vector3(0.90, 0.98, 1.10) } });
    this.prevVP = new THREE.Matrix4(); this.haveprev = false; this.mbOn = true; this.timer = null;
  }
  resize(w, h, outW, outH, samples = this.samples) {
    w = Math.max(16, Math.round(w / 2) * 2); h = Math.max(16, Math.round(h / 2) * 2); this.mFin.uniforms.uRes.value.set(outW, outH);
    if (w === this.w && h === this.h && samples === this.samples && this.scene) return;
    this.dispose(); this.w = w; this.h = h; this.samples = samples; const hw = w / 2, hh = h / 2;
    const dt = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); dt.minFilter = dt.magFilter = THREE.NearestFilter;
    this.scene = rt(w, h, { depthBuffer: true, depthTexture: dt, samples });
    this.v1 = rt(hw, hh, { count: 2 }); this.v2 = rt(hw, hh, { count: 2 }); this.cA = rt(w, h); this.cB = rt(w, h); this.d1 = rt(hw, hh); this.d2 = rt(hw, hh, { count: 2 }); this.d3 = rt(hw, hh, { count: 2 }); this.mo = rt(w, h); const tw = Math.ceil(hw / 8), th = Math.ceil(hh / 8); this.t1 = rt(tw, th); this.t2 = rt(tw, th); this.ts = [hw / 8 / tw, hh / 8 / th];
    this.bl = []; let bw = hw, bh = hh; for (let i = 0; i < 6; i++) { this.bl.push([rt(bw, bh), rt(bw, bh)]); bw = Math.max(2, Math.round(bw / 2)); bh = Math.max(2, Math.round(bh / 2)); }
    this.haveprev = false;
  }
  dispose() { for (const k of ['scene', 'v1', 'v2', 'cA', 'cB', 'd1', 'd2', 'd3', 'mo', 't1', 't2']) if (this[k]) { this[k].depthTexture?.dispose(); this[k].dispose(); this[k] = null; } for (const q of this.bl || []) q.forEach(t => t.dispose()); this.bl = []; }

  /** s: { scene, camera, fovV, focus:{dist,N}, fmm, shutter (fraction of a frame), ... } */
  render(s, target = null) {
    const { r, c, w, h } = this, cam = s.camera, mark = s.mark || (() => {});
    r.setRenderTarget(this.scene); r.clear(); r.render(s.scene, cam); mark('scene');
    const e = cam.matrixWorld.elements, t = Math.tan(s.fovV / 2), a = 16 / 9;
    c.uR.value.set(e[0], e[1], e[2]).multiplyScalar(t * a); c.uUp.value.set(e[4], e[5], e[6]).multiplyScalar(t); c.uF.value.set(-e[8], -e[9], -e[10]); c.uNF.value.set(cam.near, cam.far); c.tDepth.value = this.scene.depthTexture;
    blit(r, this.mVol, this.v1); const B = this.mBlur.uniforms;
    B.tA.value = this.v1.textures[0]; B.tB.value = this.v1.textures[1]; B.uDir.value.set(2 / w, 0); blit(r, this.mBlur, this.v2);
    B.tA.value = this.v2.textures[0]; B.tB.value = this.v2.textures[1]; B.uDir.value.set(0, 2 / h); blit(r, this.mBlur, this.v1); mark('vol');
    // thin lens: circle of confusion radius in pixels of this frame
    const f = s.fmm, zf = Math.max(s.focus.dist * 1000, f * 2), A = f * f / (s.focus.N * (zf - f)) / 36 * w * 0.5, maxC = Math.min(s.maxCoc ?? 44, 48) * h / 1080;
    const C = this.mComp.uniforms; C.tS.value = this.scene.texture; C.tA.value = this.v1.textures[0]; C.tB.value = this.v1.textures[1]; C.uHpx.value.set(2 / w, 2 / h); C.uLens.value.set(A, s.focus.dist, 0, 0); C.uMaxC.value = maxC; blit(r, this.mComp, this.cA); mark('comp');
    let src = this.cA; const VP = this._vp ||= new THREE.Matrix4(); VP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    if (this.mbOn && this.haveprev && s.shutter > 0.01) { const M = this.mMB.uniforms; M.tC.value = this.cA.texture; M.uInv.value.copy(VP).invert(); M.uPrev.value.copy(this.prevVP); M.uRail.value.set(s.rail[0], s.rail[1]); M.uRes.value.set(w, h); M.uSh.value = s.shutter; M.uMaxV.value = 46 * h / 1080; blit(r, this.mMB, this.cB); src = this.cB; mark('mb'); }
    this.prevVP.copy(VP); this.haveprev = true;
    this.mPre.uniforms.tC.value = src.texture; this.mPre.uniforms.uTx.value.set(1 / w, 1 / h); blit(r, this.mPre, this.d1);
    this.mTile.uniforms.tC.value = this.d1.texture; blit(r, this.mTile, this.t1); this.mDil.uniforms.tC.value = this.t1.texture; blit(r, this.mDil, this.t2);
    const K = this.mBok.uniforms; K.tC.value = this.d1.texture; K.tN.value = this.t2.texture; K.uTx.value.set(2 / w, 2 / h); K.uTS.value.set(...this.ts); blit(r, this.mBok, this.d2);
    const G = this.mTent.uniforms; G.tC.value = this.d2.textures[0]; G.tF.value = this.d2.textures[1]; G.tP.value = this.d1.texture; G.tN.value = this.t2.texture; G.uTS.value.set(...this.ts); G.uTx.value.set(2 / w, 2 / h); blit(r, this.mTent, this.d3);
    SCENE_DEPTH.value = this.scene.depthTexture; r.setRenderTarget(this.mo); r.setClearColor(0, 0); r.clear(); cam.layers.set(1); s.scene.matrixWorldAutoUpdate = false; r.render(s.scene, cam); s.scene.matrixWorldAutoUpdate = true; cam.layers.set(0); r.setClearColor(0, 1); mark('dof');
    const b = this.bl; this.mB0.uniforms.tD.value = this.d3.textures[0]; this.mB0.uniforms.tF.value = this.d3.textures[1]; this.mB0.uniforms.tP.value = this.d1.texture; this.mB0.uniforms.tM.value = this.mo.texture; blit(r, this.mB0, b[0][0]);
    for (let i = 1; i < 6; i++) { const q = b[i - 1][0]; this.mDown.uniforms.tC.value = q.texture; this.mDown.uniforms.uTx.value.set(1 / q.width, 1 / q.height); blit(r, this.mDown, b[i][0]); }
    let low = b[5][0]; for (let i = 4; i >= 0; i--) { const M = this.mUp.uniforms; M.tC.value = b[i][0].texture; M.tL.value = low.texture; M.uTx.value.set(0.5 / low.width, 0.5 / low.height); M.uW.value = 0.92; blit(r, this.mUp, b[i][1]); low = b[i][1]; } mark('bloom');
    const F = this.mFin.uniforms; F.tC.value = src.texture; F.tD.value = this.d3.textures[0]; F.tF.value = this.d3.textures[1]; F.tB.value = low.texture; F.tM.value = this.mo.texture; blit(r, this.mFin, target); mark('film');
  }
}
