// Painted distance: overlapping ink-wash peaks with a thin silver-gold contour, and the cloud sea they stand in.
import * as THREE from 'three';
import { bind } from './core.js';
import { NOISE, WORLD, HAZE } from './glsl.js';

export function makeRidges() {
  const g = new THREE.Group();
  const layers = [ // radius, max height, peaks per radian, seed, ink tone, haze keep, valley
    { r: 900, h: 150, f: 7.5, seed: 11, tone: [0.0150, 0.0300, 0.0520], k: 0.72, v: 0.80 },
    { r: 560, h: 82, f: 8.0, seed: 29, tone: [0.0082, 0.0178, 0.0335], k: 0.88, v: 0.86 },
    { r: 340, h: 44, f: 8.6, seed: 53, tone: [0.0036, 0.0085, 0.0175], k: 1.00, v: 0.94 },
  ];
  layers.forEach((L, i) => {
    const geo = new THREE.CylinderGeometry(L.r, L.r, 1, 160, 1, true);
    const mat = new THREE.ShaderMaterial({
      side: THREE.DoubleSide, transparent: true, depthWrite: true,
      uniforms: { ...bind(['uSky', 'uMoonDir', 'uMoonCol', 'uHaze', 'uN', 'uT']), uL: { value: new THREE.Vector4(L.r, L.h, L.f, L.seed) }, uTone: { value: new THREE.Vector3(...L.tone) }, uK: { value: L.k }, uV: { value: L.v } },
      vertexShader: `uniform vec4 uL; varying vec3 vWP; void main(){ vec3 p=position; p.y=(p.y+.5)*(uL.y*1.25+24.)-24.; vWP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: NOISE + WORLD + HAZE + /* glsl */`
        uniform vec4 uL; uniform vec3 uTone; uniform float uK,uT,uV; uniform sampler2D uN; varying vec3 vWP;
        void main(){
          float a=atan(vWP.x,-vWP.z), arc=a*uL.x, y=vWP.y, px=fwidth(y)+1e-4;
          float va=(a+.035)/.27, valley=1.-uV*exp(-va*va);
          float x=a*uL.z; float ci=floor(x);
          // jagged silhouette noise shared by the layer
          float jg=(texture2D(uN,vec2(arc*.0052,uL.w*.1)).r-.5)*.34+(texture2D(uN,vec2(arc*.021,uL.w*.17)).g-.5)*.13+(texture2D(uN,vec2(arc*.083,uL.w*.23)).r-.5)*.05;
          float best=-1.,dT=0.,sd=0.,hT=1.,al=0.,id=0.,tT=0.;
          for(int j=-3;j<=3;j++){ float c=ci+float(j); vec3 h=h33(vec3(c,uL.w,1.)), h2=h33(vec3(c,uL.w,2.));
            float cx=c+.5+(h.x-.5)*.9; float w=mix(.75,1.75,h.y); float tall=mix(.34,1.,h.z*h.z)*mix(.55,1.,vn2(vec2(c*.31+uL.w,4.)));
            float dx=(x-cx)/w; float asym=1.+.45*(h2.x-.5)*sign(dx); float t=abs(dx)*asym; if(t>1.25) continue;
            float pw=mix(1.05,1.75,h2.y); float prof=1.-pow(t/1.15,pw); prof=prof*(1.-.18*t)+jg*(.35+.65*min(t*3.,1.))*(.6+.4*h2.x);
            float top=uL.y*tall*valley*prof; float d=top-y; if(d<-px) continue;
            float pr=h2.z+(1.-tall)*.9; if(d>px*1.2||al<.5){ if(pr>best||d>px*1.2&&al<.99){ if(d>px*1.2&&pr<best) continue; best=pr; dT=d; sd=dx; hT=uL.y*tall*valley; id=c; tT=t; al=max(al,smoothstep(-px,px,d)); } } }
          if(al<.01) discard;
          float moonSide=smoothstep(-.35,.42,sd*clamp(sin(.227-a)*3.2,-1.,1.));
          // axe-cut strokes falling away from each summit
          float sl=sign(sd)*(.8+.8*tT); vec2 sp=vec2(arc-sl*dT*.55,dT); 
          float st=texture2D(uN,vec2(sp.x*.0105+id*.37,sp.y*.0032)).r, st2=texture2D(uN,vec2(sp.x*.046,sp.y*.0125+id*.2)).g, st3=texture2D(uN,vec2(sp.x*.0042+id*.11,sp.y*.0070)).g;
          float ink=smoothstep(.26,.78,st*.45+st2*.22+st3*.38);
          vec3 c=uTone*mix(.52,1.30,moonSide)*mix(.62,1.28,ink);
          float line=(1.-smoothstep(px*.5,px*2.4+.10,abs(dT-px*.9))); 
          c+=mix(vec3(.20,.31,.42),vec3(.72,.58,.34),moonSide*.8)*line*.115*(.25+1.1*st2)*(.22+.9*moonSide);
          c+=vec3(.060,.092,.125)*.22*exp(-dT/(uL.y*.10))*moonSide*(.4+.8*ink);
          vec3 dir=normalize(vWP-cameraPosition); vec3 hz=hazeCol(dir);
          float wv=(texture2D(uN,vec2(arc*.0030+uT*.0008,y*.004+uL.w)).r-.5);
          float mist=max((1.-smoothstep(-2.,uL.y*.50,y+uL.y*.42*wv)),smoothstep(.55*hT,hT*1.15,dT+hT*.45*wv)*.80);
          c=mix(c,hz*1.18,mist*.97); c=mix(c,hz,1.-uK);
          gl_FragColor=vec4(c,al*smoothstep(-20.,-2.,y));
        }`,
    });
    const m = new THREE.Mesh(geo, mat); m.renderOrder = -60 + i * 2; m.frustumCulled = false; g.add(m);
  });
  return g;
}

export function makeCloudSea() {
  const geo = new THREE.PlaneGeometry(2400, 2400, 1, 1); geo.rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: true, uniforms: bind(['uSky', 'uMoonDir', 'uMoonCol', 'uHaze', 'uN', 'uT']),
    vertexShader: `varying vec3 vWP; void main(){ vWP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vWP,1.); }`,
    fragmentShader: WORLD + HAZE + /* glsl */`uniform sampler2D uN; uniform float uT; varying vec3 vWP;
      float H(vec2 p){ return texture2D(uN,p*.0062+vec2(uT*.0011,0.)).r*.62+texture2D(uN,p*.0171+vec2(uT*.0019,uT*.0008)).g*.28+texture2D(uN,p*.052).r*.10; }
      void main(){ vec2 p=vWP.xz; float h=H(p); vec2 L=normalize(uMoonDir.xz);
        float s=h-H(p+L*7.); float s2=h-H(p+L*2.2);
        float lit=clamp(.42+s*3.4+s2*2.0,0.,1.4);
        vec3 V=normalize(vWP-cameraPosition); float mz=max(dot(normalize(V.xz),L),0.);
        vec3 c=mix(vec3(.0030,.0072,.0165),vec3(.022,.040,.064)*(1.+.9*mz*mz*mz),smoothstep(.28,.86,h)*lit);
        c+=vec3(.045,.050,.048)*pow(mz,18.)*smoothstep(.45,.8,h)*lit*.8;
        float dx=abs(p.x-riverX(p.y))/riverW(p.y); c+=vec3(.020,.045,.068)*exp(-pow(max(dx-.9,0.)*2.2,2.))*(.3+h)*.9;
        c=applyHaze(c,vWP); c=mix(c,hazeCol(V)*1.18,smoothstep(260.,700.,length(vWP-cameraPosition)));
        gl_FragColor=vec4(c,1.); }`,
  });
  const m = new THREE.Mesh(geo, mat); m.position.y = -2.6; m.renderOrder = -70; m.frustumCulled = false;
  return m;
}
