// The celestial river: a stream of silver threads and star grains that comes down out of the Milky Way.
import * as THREE from 'three';
import { U, bind } from './core.js';
import { NOISE, WORLD, HAZE } from './glsl.js';
import { riverX, riverW, riverY, rng, mix } from './world.js';

const Z0 = 95, Z1 = -1050;
const zAt = (t) => mix(Z0, Z1, Math.pow(t, 2.0));

export function makeRiver() {
  const g = new THREE.Group();
  const NR = 320, NC = 28, pos = [], sc = [], idx = [];
  let s = 0, px = 0, py = 0, pz = Z0;
  for (let i = 0; i <= NR; i++) {
    const z = zAt(i / NR), x = riverX(z), y = riverY(z), w = riverW(z) * 1.28;
    s += Math.hypot(x - px, y - py, z - pz); px = x; py = y; pz = z;
    const dz = 0.5, tx = riverX(z - dz) - riverX(z + dz), tz = -2 * dz, tl = Math.hypot(tx, tz), nx = -tz / tl, nz = tx / tl;
    for (let j = 0; j <= NC; j++) { const c = j / NC * 2 - 1; pos.push(x + nx * c * w, y, z + nz * c * w); sc.push(s, c * 1.28, riverW(z)); }
  }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NC; j++) { const a = i * (NC + 1) + j; idx.push(a, a + 1, a + NC + 1, a + NC + 1, a + 1, a + NC + 2); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('aSC', new THREE.Float32BufferAttribute(sc, 3)); geo.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
    transparent: true, side: THREE.DoubleSide, uniforms: bind(['uT', 'uN', 'uSky', 'uMoonDir', 'uMoonCol', 'uHaze', 'uLantOn', 'uGather']),
    extensions: { derivatives: true },
    vertexShader: `attribute vec3 aSC; varying vec3 vSC,vWP; void main(){ vSC=aSC; vWP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vWP,1.); }`,
    fragmentShader: NOISE + WORLD + HAZE + /* glsl */`
      varying vec3 vSC,vWP; uniform float uT,uLantOn,uGather; uniform sampler2D uN;
      vec4 tx(vec2 p){ return texture2D(uN,p); }
      // star grains drifting with the stream, one per cell
      float grains(vec2 p,float cell,float dens,float sz,float t,float fp){
        vec2 q=p/cell, i=floor(q), f=q-i; vec3 h=h33(vec3(i,cell*13.)); if(h.z>dens) return 0.;
        vec2 c=.25+.5*h.xy; float r=length((f-c)*cell); float tw=.45+.55*sin(t*(1.5+4.*h.x)+h.y*40.);
        float s=max(sz*(.6+.8*h.y),fp*.8); return exp(-r*r/(s*s))*tw*min(1.,(sz*sz)/(fp*fp)*2.2);
      }
      void main(){
        float s=vSC.x,c=vSC.y,w=vSC.z; vec3 V=vWP-cameraPosition; float dist=length(V); V/=dist;
        vec2 p=vec2(c*w,s); float T=uT; float fp=max(length(dFdx(p)),length(dFdy(p)));
        // braided flow: the lookup is stretched along the current
        float far=smoothstep(70.,420.,dist);
        vec2 q=p*mix(vec2(1.),vec2(.42),far);
        float a1=tx(vec2(q.x*.0190,(q.y+T*3.0)*.0026)).r, a2=tx(vec2(q.x*.050+.37,(q.y+T*4.0)*.0066)).g;
        float a3=tx(vec2(q.x*.125+.11,(q.y+T*5.0)*.0165)).r;
        float f=a1+.42*a2+.13*a3;
        float edge=(1.-smoothstep(.66,1.16,abs(c)+(a2-.5)*.40));
        float body=exp(-c*c*1.7);
        float e1=tx(vec2((q.x+.5)*.0190,(q.y+T*3.0)*.0026)).r, e2=tx(vec2((q.x+.5)*.050+.37,(q.y+T*4.0)*.0066)).g;
        // silk threads = level lines of the flow
        float wp=(a1-.5)*5.2+(a2-.5)*1.5+(a3-.5)*.35; float L=p.x*.62+wp; float wk=smoothstep(.10,.52,.62+((e1-a1)*5.2+(e2-a2)*1.5)*2.); float fw=max(fwidth(L),1e-4); float ln=abs(fract(L)-.5); 
        float tw=.050+.085*a3*a3; float th=1.-smoothstep(tw,tw+fw*1.3+.07,.5-ln); th*=clamp(.42/fw,0.,1.)*wk;
        float L2=p.x*2.3+wp*3.4; float fw2=max(fwidth(L2),1e-4); float th2=1.-smoothstep(.10,.10+fw2*1.5+.08,.5-abs(fract(L2)-.5)); th2*=clamp(.34/fw2,0.,1.)*wk;
        float vis=smoothstep(.30,.74,a2)*(.45+.9*smoothstep(.30,.75,a1));
        // surface normal from the flow for reflections
        vec2 e=vec2(.35,0.); 
        float h0=tx(vec2(p.x*.05,(p.y+T*3.)*.018)).g, hx=tx(vec2((p.x+e.x)*.05,(p.y+T*3.)*.018)).g, hy=tx(vec2(p.x*.05,(p.y+e.x+T*3.)*.018)).g;
        float r0=tx(vec2(p.x*.21,(p.y+T*3.6)*.085)).r, rx=tx(vec2((p.x+e.x*.3)*.21,(p.y+T*3.6)*.085)).r, ry=tx(vec2(p.x*.21,(p.y+e.x*.3+T*3.6)*.085)).r;
        vec2 gr=vec2(hx-h0,hy-h0)*1.25+vec2(rx-r0,ry-r0)*.55; gr*=1./(1.+dist*.012);
        vec3 N=normalize(vec3(-gr.x,1.,gr.y));
        vec3 Rf=reflect(V,N); Rf.y=abs(Rf.y);
        float fr=.03+.97*pow(1.-clamp(dot(-V,N),0.,1.),5.); fr=mix(fr,min(fr,.62),.8);
        vec3 refl=textureLod(uSky,skyUV(normalize(Rf)),0.).rgb;
        // moon path
        float mg=max(dot(Rf,uMoonDir),0.); refl+=vec3(1.,.93,.78)*(pow(mg,900.)*13.+pow(mg,90.)*.62);
        // the bridge, seen upside down in the water: dark arch and its lanterns
        if(vWP.z>0.&&V.z<0.){ float k=-vWP.z/min(Rf.z,-.02); vec3 hp=vWP+Rf*k; float dy=deckY(hp.x);
          float dark=(1.-smoothstep(-.1,.7,abs(hp.y-(dy-.65))-.55))*step(abs(hp.x),B_L+1.)*uLantOn; refl*=1.-.72*dark; }
        for(int i=0;i<8;i++){ float lx=(float(i)-3.5)*5.4; float on=smoothstep(abs(lx)-2.,abs(lx)+1.,uLantOn*24.);
          vec3 lp=vec3(lx,deckY(lx)+1.9,0.); vec3 to=normalize(lp-vWP); float m=max(dot(Rf,to),0.); refl+=vec3(1.,.40,.14)*pow(m,1100.)*.62*on*(1.-smoothstep(30.,75.,length(vWP-cameraPosition)+length(lp-vWP))); }
        vec3 deep=vec3(.006,.017,.034)+vec3(.012,.034,.050)*body*(.5+a1);
        vec3 silver=vec3(.62,.80,1.), gold=vec3(1.,.80,.46);
        vec3 col=deep*(1.-fr)+refl*fr;
        float lum=mix(1.,2.6,far);
        col+=silver*body*(.026+.070*smoothstep(.42,.78,a1))*lum;
        col+=mix(silver,gold,smoothstep(.55,.8,a3)*.55)*th*vis*.26*lum*(.4+.6*body);
        col+=silver*th2*vis*.060*lum;
        // grains
        vec2 gp=vec2(p.x+(a1-.5)*5.,p.y+T*2.7);
        float g1=grains(gp,.50,.62,.026,T,fp), g2=grains(gp*1.03+31.,1.35,.50,.052,T*.8,fp), g3=grains(gp*.97+77.,4.4,.42,.100,T*.6,fp);
        float gm=body*(.35+1.3*smoothstep(.35,.75,a2));
        col+=silver*(g1*1.7+g2*2.9)*gm+mix(silver,gold,.65)*g3*4.4*gm;
        float al=edge*mix(1.,.10,smoothstep(110.,380.,dist))*(1.-smoothstep(620.,1120.,s)); if(al<.012) discard;
        // foam where the current thins out
        col+=silver*smoothstep(.55,1.0,abs(c))*(1.-smoothstep(.95,1.25,abs(c)))*(.02+.10*smoothstep(.5,.8,a2))*.8;
        col*=1.+.5*uGather;
        col=applyHaze(col,vec3(vWP.xz,0.).xzy+vec3(0.,vWP.y,0.));
        gl_FragColor=vec4(capLum(col),al);
      }`,
  });
  const m = new THREE.Mesh(geo, mat); m.renderOrder = -20; m.frustumCulled = false; g.add(m);

  // ---- star motes above the water ----------------------------------------------------------------
  const N = 19000, R = rng(31), a = new Float32Array(N * 4), b = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const k = R(), near = k < 0.10, far = k > 0.60, len = near ? 90 : far ? 900 : 520; // foreground motes, mid river, the fall out of the sky
    a[i * 4] = (R() + R() + R() - 1.5) * .80; a[i * 4 + 1] = R() * len; a[i * 4 + 2] = far ? R() * 1.2 : near ? Math.pow(R(), 4.0) * 7 : Math.pow(R(), 14.0) * 8; a[i * 4 + 3] = len;
    b[i * 4] = R(); b[i * 4 + 1] = R(); b[i * 4 + 2] = Math.pow(R(), 5); b[i * 4 + 3] = R();
  }
  const pg = new THREE.InstancedBufferGeometry();
  pg.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); pg.setIndex([0, 1, 2, 0, 2, 3]);
  pg.setAttribute('aA', new THREE.InstancedBufferAttribute(a, 4)); pg.setAttribute('aB', new THREE.InstancedBufferAttribute(b, 4)); pg.instanceCount = N;
  const pm = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...bind(['uT', 'uPx', 'uGather']), uRes: { value: new THREE.Vector2(1920, 1080) } },
    vertexShader: WORLD + /* glsl */`attribute vec4 aA,aB; uniform float uT,uPx,uGather; uniform vec2 uRes; varying vec2 vP; varying vec3 vC;
      void main(){ float sp=2.2+2.2*aB.x; float z=(aA.w>800.?-62.:62.)-mod(aA.y-uT*sp*(aA.w>800.?4.:aA.w>200.?2.:1.),aA.w); 
        float x=riverX(z)+aA.x*riverW(z); float rise=mod(uT*.10*(0.4+aB.w)+aB.y,1.);
        vec3 p=vec3(x+sin(uT*.7+aB.y*40.)*.5,riverY(z)+.15+aA.z+rise*1.6*(1.+uGather),z+cos(uT*.6+aB.x*30.)*.4);
        vec4 v=viewMatrix*vec4(p,1.); float d=-v.z;
        float sz=.011+.030*aB.z; float px=2./(uRes.y*projectionMatrix[1][1])*2.; float s=max(sz,d*px*.62); 
        v.xy+=position.xy*s*2.6; gl_Position=projectionMatrix*v; vP=position.xy;
        float tw=.35+.65*pow(.5+.5*sin(uT*(1.4+3.*aB.x)+aB.y*50.),2.);
        float fade=smoothstep(0.,.12,rise)*(1.-smoothstep(.75,1.,rise))*smoothstep(2.,9.,d)*(aA.w>800.?(1.-smoothstep(700.,960.,d))*2.6:(1.-smoothstep(120.,420.,d)));
        vC=mix(vec3(.66,.84,1.),vec3(1.,.78,.42),step(.70,aB.w))*tw*fade*(.45+3.2*aB.z)*min(1.,(sz*sz)/(s*s)*2.); }`,
    fragmentShader: `varying vec2 vP; varying vec3 vC; void main(){ float r=dot(vP,vP); gl_FragColor=vec4(vC*max(exp(-r*6.)-.0025,0.),1.); }`,
  });
  const pts = new THREE.Mesh(pg, pm); pts.frustumCulled = false; pts.renderOrder = 20; g.add(pts);
  g.userData = { motes: pts };
  return g;
}
