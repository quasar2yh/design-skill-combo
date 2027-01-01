// Film/lens chain: MSAA HDR scene -> moonlit river mist -> DOF (oval bokeh) -> camera motion blur (depth aware)
// -> bloom + faint streak -> film pass (lens, halation, filmic curve, night grade, dyed-paper fibre, grain, title).
import * as THREE from 'three';
import { U, bind, Pass, hdr } from './core.js';
import { NOISE, WORLD, HAZE } from './glsl.js';

const DEPTH = /* glsl */`uniform highp sampler2D tDepth; uniform vec2 uNF; float linZ(float d){ return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x)); }`;

export class Post {
  constructor(renderer) {
    this.r = renderer;
    this.q = { msaa: 4, dof: 44, mist: 26, mb: 12, bloom: 6 };
    const nf = this.nf = { value: new THREE.Vector2(0.1, 4000) };
    const res = this.res = { value: new THREE.Vector2() };
    const depth = this.depth = { value: null };

    this.mist = new Pass(NOISE + WORLD + HAZE + DEPTH + /* glsl */`
      uniform mat4 uIVP; uniform vec3 uCam; uniform float uT,uAmt,uLantOn; uniform int uN1; uniform sampler2D uN; uniform vec4 uLamp;
      #define cameraPosition uCam
      const float TOP=4.6, BOT=-3.2;
      float top(vec2 p){
        float h=textureLod(uN,p*.0125+vec2(uT*.0045,uT*.0012),0.).r*.60+textureLod(uN,p*.037+vec2(-uT*.004,uT*.007),0.).g*.30+textureLod(uN,p*.11+vec2(uT*.012,0.),1.).r*.13;
        float dx=abs(p.x-riverX(p.y))/riverW(p.y);
        float ch=(1.-smoothstep(.55,1.55,dx)); float bk=(dx-1.18)/.36, bank=exp(-bk*bk);
        return -3.0+6.6*h+bank*1.2-ch*3.1; }
      void main(){
        float z=texture(tDepth,vUv).r; vec4 w=uIVP*vec4(vUv*2.-1.,z*2.-1.,1.); vec3 wp=w.xyz/w.w; vec3 V=wp-uCam; float D=length(V); V/=D;
        float t0=0.,t1=min(D,190.);
        if(uCam.y>TOP){ if(V.y>=-1e-4){ o=vec4(0.,0.,0.,1.); return; } t0=(TOP-uCam.y)/V.y; } 
        if(V.y>1e-4) t1=min(t1,(TOP-uCam.y)/V.y); if(V.y<-1e-4) t1=min(t1,(BOT-uCam.y)/V.y);
        if(t1<=t0){ o=vec4(0.,0.,0.,1.); return; }
        float j=h12(gl_FragCoord.xy); float n=float(uN1); vec3 acc=vec3(0.); float tr=1.;
        float mu=dot(V,uMoonDir); float ph=.35+1.9*pow(max(mu,0.),6.);
        for(int i=0;i<uN1;i++){ float a=(float(i)+j)/n; float a2=a*a*.75+a*.25; float t=t0+(t1-t0)*a2; float dt=(t1-t0)/n*(1.5*a+.25);
          vec3 p=uCam+V*t; float h=top(p.xz+p.y*.6); float d=clamp((h-p.y)*.55,0.,1.); float thin=.010*exp(-max(p.y,0.)*.55);
          float dens=(d*d*.20+thin)*uAmt; if(dens<1e-4) continue;
          float dx=abs(p.x-riverX(p.z))/riverW(p.z);
          float self=exp(-max(h-p.y,0.)*.62);
          vec3 L=vec3(.050,.072,.098)*ph*self+vec3(.0070,.0140,.0270);
          L+=vec3(.026,.056,.080)*exp(-pow(max(dx-.75,0.)*2.2,2.));
          vec3 lq=p-uLamp.xyz; L+=vec3(1.,.44,.15)*uLamp.w*.9/(1.+dot(lq,lq)*.55);
          float e=exp(-dens*dt); acc+=tr*(1.-e)*L; tr*=e; if(tr<.02) break; }
        o=vec4(acc,tr); }`,
      { ...bind(['uSky', 'uMoonDir', 'uMoonCol', 'uHaze', 'uT', 'uN', 'uLantOn']), tDepth: depth, uNF: nf, uIVP: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Vector3() }, uAmt: { value: 1 }, uN1: { value: 26 }, uLamp: { value: new THREE.Vector4(0, 0, 0, 0) } });

    this.mistBlur = new Pass(DEPTH + /* glsl */`uniform sampler2D tC; uniform vec2 uD; void main(){ float z0=linZ(texture(tDepth,vUv).r); vec4 s=vec4(0.); float w=0.;
        for(int i=-3;i<=3;i++){ vec2 u=vUv+uD*float(i)*1.4; float z=linZ(texture(tDepth,u).r); float k=exp(-float(i*i)*.16)*exp(-abs(z-z0)/(z0*.05+.05)); s+=texture(tC,u)*k; w+=k; } o=s/w; }`,
      { tDepth: depth, uNF: nf, tC: { value: null }, uD: { value: new THREE.Vector2() } });

    this.combine = new Pass(DEPTH + `uniform sampler2D tC,tM; uniform float uMist; void main(){ vec3 c=texture(tC,vUv).rgb; if(uMist>.5){ vec4 m=texture(tM,vUv); c=c*m.a+m.rgb; } 
        if(!(c.r+c.g+c.b<1e5)) c=vec3(0.); o=vec4(max(c,0.),linZ(textureLod(tDepth,vUv,0.).r)); }`, { tDepth: depth, uNF: nf, tC: { value: null }, tM: { value: null }, uMist: { value: 1 } }); // alpha carries the view distance for the lens passes

    this.dof = new Pass(NOISE + /* glsl */`uniform sampler2D tC; uniform vec2 uRes; uniform vec4 uDof; uniform int uS;
      float edge(vec2 uv){ vec2 p=uv*2.-1.; return uDof.w*smoothstep(.34,1.30,p.x*p.x+p.y*p.y*.30); }
      float coc(float z,vec2 uv){ return min(uDof.x*abs(1./z-1./uDof.y)*(z>1400.?.45:1.)+edge(uv),uDof.z); }
      void main(){ vec4 c4=texture(tC,vUv); vec3 cc=c4.rgb; float z0=c4.a, c0=coc(z0,vUv); 
        vec3 acc=cc; float tot=1.; float mx=uDof.z; float jit=h12(gl_FragCoord.xy)*6.2831; float n=float(uS); 
        for(int i=0;i<uS;i++){ float k=(float(i)+.5)/n; float r=sqrt(k)*mx; float a=float(i)*2.39996323+jit; vec2 u=vUv+vec2(cos(a)*.72,sin(a))*r/uRes;
          vec4 s4=textureLod(tC,u,0.); float zs=s4.a, cs=coc(zs,u); if(zs>z0) cs=min(cs,c0*2.); float w=smoothstep(r-1.2,r+1.2,cs)/max(cs*cs,1.); vec3 s=s4.rgb; 
          acc+=s*w*mx*mx/n; tot+=w*mx*mx/n; }
        // in-focus pixels stay crisp
        vec3 b=acc/tot; o=vec4(b,z0); }`,
      { tC: { value: null }, uRes: res, uDof: { value: new THREE.Vector4(30, 20, 10, 5) }, uS: { value: 44 } });

    this.mb = new Pass(NOISE + DEPTH + /* glsl */`uniform sampler2D tC; uniform mat4 uRe,uPVP,uIV; uniform vec2 uRes; uniform float uMax; uniform int uS; uniform vec4 uObj[2]; uniform vec2 uObjV;
      void main(){ float d=texture(tDepth,vUv).r; vec4 nd=vec4(vUv*2.-1.,d*2.-1.,1.); vec4 p=uRe*nd; vec4 w4=uIV*nd; vec3 w3=w4.xyz/w4.w;
        for(int i=0;i<2;i++){ vec3 q=w3-uObj[i].xyz; if(q.x*q.x+q.z*q.z<uObj[i].w*uObj[i].w&&q.y>.035&&q.y<2.1) p=uPVP*vec4(w3-vec3(i==0?uObjV.x:uObjV.y,0.,0.),1.); }
        vec2 v=vUv-(p.xy/p.w*.5+.5); float L=length(v*uRes); 
        vec3 c0=texture(tC,vUv).rgb; if(L<.7){ o=vec4(c0,1.); return; } v*=min(1.,uMax/L); float zc=linZ(d); vec3 acc=vec3(0.); float ws=0.; float j=h12(gl_FragCoord.xy); float n=float(uS);
        for(int i=0;i<uS;i++){ vec2 u=vUv+v*((float(i)+j)/n-.5); vec4 s4=textureLod(tC,u,0.); float w=step(zc*.93,s4.a); acc+=s4.rgb*w; ws+=w; }
        o=vec4(ws>.5?acc/ws:c0,1.); }`,
      { tDepth: depth, uNF: nf, tC: { value: null }, uRe: { value: new THREE.Matrix4() }, uPVP: { value: new THREE.Matrix4() }, uIV: { value: new THREE.Matrix4() }, uObj: { value: [new THREE.Vector4(0, -99, 0, 0), new THREE.Vector4(0, -99, 0, 0)] }, uObjV: { value: new THREE.Vector2() }, uRes: res, uMax: { value: 60 }, uS: { value: 12 } });

    this.down = new Pass(/* glsl */`uniform sampler2D tC; uniform vec2 uTx; uniform float uFirst; 
      vec3 s(vec2 d){ vec3 c=texture(tC,vUv+d*uTx).rgb; return uFirst>.5?c/(1.+max(c.r,max(c.g,c.b))*.35):c; }
      void main(){ vec3 a=s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)); vec3 b=s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,-2.))+s(vec2(0.,2.)); vec3 e=s(vec2(0.));
        vec3 g=s(vec2(-2.,-2.))+s(vec2(2.,-2.))+s(vec2(-2.,2.))+s(vec2(2.,2.)); o=vec4(a*.125+b*.0625+e*.125+g*.03125,1.); }`, { tC: { value: null }, uTx: { value: new THREE.Vector2() }, uFirst: { value: 0 } });
    this.up = new Pass(/* glsl */`uniform sampler2D tC,tB; uniform vec2 uTx; uniform float uW; void main(){ vec3 s=vec3(0.);
        for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ float w=(x==0?2.:1.)*(y==0?2.:1.); s+=texture(tC,vUv+vec2(float(x),float(y))*uTx).rgb*w; } o=vec4(texture(tB,vUv).rgb+s/16.*uW,1.); }`,
      { tC: { value: null }, tB: { value: null }, uTx: { value: new THREE.Vector2() }, uW: { value: 1 } });

    this.film = new Pass(NOISE + /* glsl */`uniform sampler2D tC,tB,tB2,uN,tTitle; uniform vec4 uTR; uniform vec2 uRes; uniform float uT,uExp,uFade,uGrain,uTitle; uniform vec3 uTint;
      vec3 hable(vec3 x){ return ((x*(.22*x+.03)+.002)/(x*(.22*x+.30)+.06))-.0333; }
      vec2 lens(vec2 uv,float k){ vec2 p=uv*2.-1.; float r=p.x*p.x*.62+p.y*p.y*.24; return (p*(1.+k*r)/(1.+k*.70))*.5+.5; }
      float gn(vec2 p){ return vn2(p); }
      void main(){
        vec2 uv=lens(vUv,.030); vec2 q=vUv*2.-1.; float r2=dot(q*vec2(1.,.72),q*vec2(1.,.72));
        vec2 ca=q*r2*.00055; vec3 c=vec3(texture(tC,uv+ca).r,texture(tC,uv).g,texture(tC,uv-ca).b);
        { vec2 e=1./uRes; vec3 n4=(texture(tC,uv+vec2(e.x,0.)).rgb+texture(tC,uv-vec2(e.x,0.)).rgb+texture(tC,uv+vec2(0.,e.y)).rgb+texture(tC,uv-vec2(0.,e.y)).rgb)*.25; vec3 dt=c-n4; c+=clamp(dt*.62,-.35*c-.004,.35*c+.004); } // a touch of acutance
        vec3 b=texture(tB,uv).rgb, b2=texture(tB2,uv).rgb;
        c+=b*.060; c+=max(b-.35,0.)*vec3(1.,.42,.18)*.050; c+=b2*vec3(.75,.88,1.)*.05;
        c*=uExp*uFade;
        float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(c,vec3(l),smoothstep(1.2,7.,l)*.55);
        c=hable(c*2.6)/hable(vec3(9.));
        // night grade: ink-blue shadows, neutral moon, warm lamp
        l=dot(c,vec3(.2126,.7152,.0722));
        c*=mix(vec3(.90,1.0,1.09),vec3(1.03,1.0,.95),smoothstep(.05,.62,l));
        c=max(c-.0016,0.)*1.0016; c=pow(max(c,0.),vec3(.90));
        c=mix(c,c*c*(3.-2.*c),.42); l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,1.16),0.)*uTint;
        // indigo-dyed mulberry paper: long fibres, very faint
        vec2 pu=vUv*uRes/uRes.y; float fib=texture(uN,pu*vec2(.9,2.6)+.13).b*.6+texture(uN,pu.yx*vec2(1.1,3.1)+.4).b*.4; c*=1.+(fib-.55)*.085*(1.-smoothstep(.25,.8,l));
        float vg=1.-.30*smoothstep(.35,1.75,r2); c*=vg;
        if(uTitle>.001){ vec4 tt=texture(tTitle,vUv); vec2 tp=vec2(vUv.x*uRes.x/uRes.y,vUv.y); float tn=texture(uN,tp*1.7).r*.45+texture(uN,tp*5.1).g*.25; float w=(uTR.x-vUv.y)/uTR.y; // written from the top, the gold soaking into the paper
          float rv=smoothstep(0.,.42,uTitle*(1.72)-clamp(w,0.,1.)*.75-tn*.55); float lf=texture(uN,tp*vec2(9.,13.)).b; c=mix(c,tt.rgb*(.82+.34*lf),tt.a*rv*uTR.z); c+=tt.rgb*texture(tTitle,vUv,3.5).a*.050*rv*uTR.z; }
        c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));
        float f24=floor(uT*24.); vec2 gp=gl_FragCoord.xy*(1080./uRes.y)/1.45+h32(vec2(f24,2.)).xy*977.;
        float g=(gn(gp)+gn(gp*1.93+17.)*.62+gn(gp*3.71+51.)*.38-1.)*1.3; l=clamp(dot(c,vec3(.33)),0.,1.); c+=g*uGrain*mix(.42,1.,4.*l*(1.-l));
        c+=(h12(gl_FragCoord.xy+f24*7.)-.5)/255.;
        o=vec4(clamp(c,0.,1.),1.); }`,
      { tC: { value: null }, tB: { value: null }, tB2: { value: null }, tTitle: { value: null }, uN: U.uN, uRes: res, uT: U.uT, uExp: { value: 1 }, uFade: { value: 1 }, uGrain: { value: 0.026 }, uTitle: { value: 0 }, uTR: { value: new THREE.Vector4(.9, .5, 1, 0) }, uTint: { value: new THREE.Vector3(1, 1, 1) } });
  }

  get passes() { return [this.mist, this.mistBlur, this.combine, this.dof, this.mb, this.down, this.up, this.film]; }

  setSize(w, h) {
    if (this.w === w && this.h === h && this.ms === this.q.msaa) return;
    this.w = w; this.h = h; this.ms = this.q.msaa; this.dispose();
    const dt = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); dt.minFilter = dt.magFilter = THREE.NearestFilter;
    this.scene = hdr(w, h, { samples: this.q.msaa, depthBuffer: true, depthTexture: dt });
    this.a = hdr(w, h); this.b = hdr(w, h);
    this.m1 = hdr(w / 2, h / 2); this.m2 = hdr(w / 2, h / 2);
    this.mips = []; this.ups = []; let mw = w / 2, mh = h / 2;
    for (let i = 0; i < 7; i++) { this.mips.push(hdr(mw, mh)); this.ups.push(hdr(mw, mh)); mw = Math.max(2, mw / 2); mh = Math.max(2, mh / 2); }
    this.depth.value = dt; this.res.value.set(w, h); U.uPx.value = h / 1080;
  }
  dispose() { for (const t of [this.scene, this.a, this.b, this.m1, this.m2, ...(this.mips || []), ...(this.ups || [])]) if (t) { if (t.depthTexture) t.depthTexture.dispose(); t.dispose(); } }

  render(scene, cam, prevVP, s) {
    const r = this.r, q = this.q, px = this.h / 1080;
    this.nf.value.set(cam.near, cam.far);
    r.setRenderTarget(this.scene); r.clear(); r.render(scene, cam);
    let cur = this.a, oth = this.b; const swap = () => { const t = cur; cur = oth; oth = t; };
    const vp = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), ivp = vp.clone().invert();
    if (q.mist > 0 && s.mist > 0) {
      const u = this.mist.u; u.uIVP.value.copy(ivp); u.uCam.value.copy(cam.position); u.uAmt.value = s.mist; u.uN1.value = q.mist; u.uLamp.value.copy(s.lamp);
      this.mist.render(r, this.m1);
      const bu = this.mistBlur.u; bu.tC.value = this.m1.texture; bu.uD.value.set(2 / this.w, 0); this.mistBlur.render(r, this.m2);
      bu.tC.value = this.m2.texture; bu.uD.value.set(0, 2 / this.h); this.mistBlur.render(r, this.m1);
    }
    this.combine.u.tC.value = this.scene.texture; this.combine.u.tM.value = this.m1.texture; this.combine.u.uMist.value = q.mist > 0 && s.mist > 0 ? 1 : 0;
    this.combine.render(r, cur);
    if (q.dof > 0) {
      const u = this.dof.u; u.tC.value = cur.texture; u.uDof.value.set(s.dof[0] * px, s.dof[1], s.dof[2] * px, (s.edge ?? 5) * px); u.uS.value = q.dof;
      this.dof.render(r, oth); swap();
    }
    if (q.mb > 0 && prevVP) {
      const u = this.mb.u; u.tC.value = cur.texture; u.uRe.value.multiplyMatrices(prevVP, ivp); u.uPVP.value.copy(prevVP); u.uIV.value.copy(ivp); if (s.obj) { u.uObj.value[0].copy(s.obj[0]); u.uObj.value[1].copy(s.obj[1]); u.uObjV.value.copy(s.objV); } u.uMax.value = 64 * px; u.uS.value = q.mb;
      this.mb.render(r, oth); swap();
    }
    if (s.overlay) { const u = s.overlay.userData.u; u.tDepth.value = this.depth.value; u.uRes.value.set(this.w, this.h); u.uNF.value.copy(this.nf.value); r.setRenderTarget(cur); r.render(s.overlay, cam); }
    // bloom
    let src = cur; const N = q.bloom;
    for (let i = 0; i < N; i++) { const u = this.down.u; u.tC.value = src.texture; u.uTx.value.set(1 / src.width, 1 / src.height); u.uFirst.value = i === 0 ? 1 : 0; this.down.render(r, this.mips[i]); src = this.mips[i]; }
    let acc = this.mips[N - 1];
    for (let i = N - 2; i >= 0; i--) { const u = this.up.u; u.tC.value = acc.texture; u.tB.value = this.mips[i].texture; u.uTx.value.set(1 / acc.width, 1 / acc.height); u.uW.value = 0.92; this.up.render(r, this.ups[i]); acc = this.ups[i]; }
    const f = this.film.u; f.tC.value = cur.texture; f.tB.value = acc.texture; f.tB2.value = this.mips[Math.min(4, N - 1)].texture;
    f.uExp.value = s.exp; f.uFade.value = s.fade; f.uTitle.value = s.title.a; f.tTitle.value = s.title.tex; f.uTR.value.set(...s.title.r, s.title.o, 0); f.uTint.value.set(...(s.tint || [1, 1, 1]));
    this.film.render(r, null);
  }
}
