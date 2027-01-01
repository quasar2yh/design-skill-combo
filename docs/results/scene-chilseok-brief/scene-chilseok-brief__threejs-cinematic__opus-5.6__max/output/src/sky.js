import * as THREE from 'three';
import { U, bind, Pass, hdr, dirAE, MOON_DIR } from './core.js';
import { NOISE, HAZE } from './glsl.js';
import { rng } from './world.js';
import { starLabel } from './title.js';

// Galactic band: rises out of the river's far end and leans over the herdsman's side.
const G0 = dirAE(-2.5, 0), G1 = dirAE(-30, 62);
const GN = new THREE.Vector3().crossVectors(G0, G1).normalize();
const GE1 = G0.clone(), GE2 = new THREE.Vector3().crossVectors(GN, GE1).normalize();
export const bandDir = (lon, lat) => new THREE.Vector3()
  .addScaledVector(GE1, Math.cos(lon) * Math.cos(lat)).addScaledVector(GE2, Math.sin(lon) * Math.cos(lat)).addScaledVector(GN, Math.sin(lat));

export function bakeSky(renderer, w, h) {
  const rt = hdr(w, h, { wrapS: THREE.RepeatWrapping });
  const p = new Pass(NOISE + HAZE + /* glsl */`
    uniform vec3 GN,GE1,GE2; uniform int uZ; // uZ = 0: loop bounds the compiler cannot unroll, which cuts its time from seconds to a blink
    float fb(vec3 p,int o){ float a=.5,s=0.,n=0.; for(int i=0;i<o+uZ;i++){ s+=a*vn3(p); n+=a; a*=.5; p=p.yzx*2.03+vec3(11.7,3.1,7.9); } return s/n; }
    float ridge(vec3 p,int o){ float a=.5,s=0.,n=0.; for(int i=0;i<o+uZ;i++){ float v=1.-abs(vn3(p)*2.-1.); s+=a*v*v; n+=a; a*=.5; p=p.yzx*2.07+vec3(5.3,1.7,9.1);} return s/n; }
    void main(){
      float az=(vUv.x-.5)*6.2831853, el=mix(SKY_E0,SKY_E1,vUv.y);
      vec3 d=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el));
      // indigo-dyed paper: deep at the zenith, thinner dye near the horizon
      float t=clamp(el/1.2,0.,1.);
      vec3 c=mix(vec3(.0068,.0165,.0400),vec3(.0021,.0052,.0168),pow(t,.55));
      float dye=fb(d*vec3(2.2,3.4,2.2)+4.,5); c*=.74+.52*dye;
      // galactic coordinates
      float b=asin(clamp(dot(d,GN),-1.,1.)), l=atan(dot(d,GE2),dot(d,GE1));
      float w1=fb(d*2.6+3.1,5)-.5, w2=fb(d*6.3+9.,5)-.5;
      float bb=b+w1*.13+w2*.055;
      float core=exp(-bb*bb/(.066*.066)), mid=exp(-bb*bb/(.135*.135)), halo=exp(-b*b/(.30*.30));
      float n=fb(d*8.+vec3(w1,w2,-w1)*2.4,6), n2=fb(d*27.+w2*5.,5);
      // dark lanes drawn along the stream
      vec3 q=vec3(l*4.2,bb*21.,1.7)+vec3(w2,w1,w2)*2.2;
      float lane=smoothstep(.40,.86,ridge(q,5))*exp(-(bb+.018)*(bb+.018)/(.085*.085));
      float cloud=smoothstep(.30,.86,n)*.95+.25*n2;
      float grit=h13(floor(d*900.)); grit=pow(grit,14.)*2.6+pow(h13(floor(d*430.)+7.),20.)*3.2; // unresolved stars
      vec3 silver=vec3(.60,.76,.96), ivory=vec3(1.,.87,.66);
      vec3 mw=silver*halo*.020*(.6+.8*n)+silver*mid*.105*cloud*(.40+1.2*n2)+mix(silver,ivory,.62)*core*.27*cloud*(.30+1.4*n2);
      mw+=mix(silver,ivory,.5)*(mid*.8+core)*grit*.085*(.25+cloud);
      mw*=1.-.86*lane;
      // fine threads of silver, combed along the stream (woven silk)
      vec3 sq=vec3(l*7.,bb*64.,3.)+vec3(w2*3.,w1*9.,0.);
      float th=pow(ridge(sq,3),5.); mw+=mix(silver,ivory,.35)*th*mid*.055*(.3+n);
      mw*=smoothstep(-.10,.10,el)*mix(1.25,1.,smoothstep(.05,.45,el));
      // light pooled at the horizon where the river comes down
      float ha=exp(-(az+.045)*(az+.045)/(.42*.42)); c+=vec3(.040,.066,.086)*ha*exp(-max(el,0.)/.13)*.80;
      c+=vec3(.0050,.0100,.0160)*exp(-max(el,0.)/.17);
      // moon: broad veil + thin ink clouds around it
      float mc=dot(d,uMoonDir), ma=acos(clamp(mc,-1.,1.));
      vec3 mcol=vec3(.92,.90,.78);
      float veil=exp(-ma/.085)*.085+exp(-ma/.30)*.0125;
      vec3 cq=vec3(az*3.2,el*13.,2.)+vec3(w1*3.,w2*2.,0.);
      float cir=smoothstep(.46,.84,fb(cq,6))*smoothstep(-.02,.10,el)*(1.-smoothstep(.35,.95,el));
      c=mix(c,c*.70+vec3(.0022,.0042,.0082),cir*.6);
      c+=mcol*veil*(1.+cir*1.35);
      // merge into the haze used on every object
      c=mix(hazeCol(d)*1.12,c,smoothstep(-.03,.085,el)); c+=mw*mix(.55,1.,smoothstep(-.02,.10,el));
      o=vec4(max(c,0.),1.);
    }`, { ...bind(['uSky', 'uMoonDir', 'uMoonCol', 'uHaze']), uSky: { value: null }, GN: { value: GN }, GE1: { value: GE1 }, GE2: { value: GE2 }, uZ: { value: 0 } });
  // tiled: long shaders on slow GPUs must not hit the driver watchdog
  const N = 8; rt.scissorTest = true;
  for (let i = 0; i < N; i++) { rt.scissor.set(Math.floor(w * i / N), 0, Math.ceil(w / N), h); p.render(renderer, rt); renderer.getContext().flush(); }
  rt.scissorTest = false; rt.scissor.set(0, 0, w, h);
  renderer.setRenderTarget(null);
  U.uSky.value = rt.texture;
  return rt;
}

const SR = 1500; // sky sphere radius

export function makeSky() {
  const g = new THREE.Group();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(SR * 1.2, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: bind(['uSky', 'uMoonDir', 'uMoonCol', 'uHaze']),
    vertexShader: `varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); }`,
    fragmentShader: `varying vec3 vD; ${HAZE} void main(){ vec3 d=normalize(vD); gl_FragColor=vec4(textureLod(uSky,skyUV(d),0.).rgb,1.); }`,
  }));
  dome.frustumCulled = false; dome.renderOrder = -100; g.add(dome);

  // ---- stars -------------------------------------------------------------------------------------
  const R = rng(707), pos = [], col = [], par = [];
  const add = (d, mag, c, tw) => { pos.push(d.x, d.y, d.z); col.push(...c); par.push(mag, R() * 6.283, tw); };
  const tint = () => { const k = R(); return k < 0.62 ? [0.80, 0.90, 1.0] : k < 0.86 ? [1.0, 0.97, 0.90] : [1.0, 0.84, 0.58]; };
  for (let i = 0; i < 2600; i++) {
    const d = new THREE.Vector3(R() * 2 - 1, R(), R() * 2 - 1); if (d.lengthSq() > 1 || d.lengthSq() < 0.05) { i--; continue; }
    d.normalize(); add(d, 0.050 + 0.95 * Math.pow(R(), 13), tint(), 1);
  }
  const gauss = () => (R() + R() + R() + R() - 2) * 0.86;
  for (let i = 0; i < 20000; i++) { // star dust of the stream
    const d = bandDir(R() * 2.6 - 0.25, gauss() * (R() < 0.62 ? 0.070 : 0.18));
    if (d.y < -0.02) continue; add(d, 0.030 + 0.34 * Math.pow(R(), 11), tint(), 0.7);
  }
  // Gyeonu (Altair with its two attendants) over the left bank, Jiknyeo (Vega's triangle) over the right one
  const AZ = { al: [-14.6, 15.6], al1: [-15.6, 17.2], al2: [-13.7, 13.9], ve: [2.6, 19.4], ve1: [4.0, 18.3], ve2: [3.2, 17.2] };
  const D = Object.fromEntries(Object.entries(AZ).map(([k, v]) => [k, dirAE(...v)]));
  add(D.al, 3.0, [1.0, 0.95, 0.86], 0.5); add(D.al1, 1.05, [1.0, 0.85, 0.6], 0.5); add(D.al2, 0.85, [1, 0.95, 0.9], 0.5);
  add(D.ve, 3.4, [0.82, 0.92, 1.0], 0.5); add(D.ve1, 0.95, [0.9, 0.95, 1], 0.5); add(D.ve2, 0.95, [0.9, 0.95, 1], 0.5);
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  sg.setAttribute('aCol', new THREE.Float32BufferAttribute(col, 3));
  sg.setAttribute('aPar', new THREE.Float32BufferAttribute(par, 3));
  const stars = new THREE.Points(sg, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, uniforms: bind(['uT', 'uPx', 'uMoonDir']),
    vertexShader: /* glsl */`attribute vec3 aCol,aPar; uniform float uT,uPx; uniform vec3 uMoonDir; varying vec3 vC; varying float vB;
      void main(){ vec3 d=normalize(position); vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*d*${SR}.,1.); p.z=p.w*.99999; gl_Position=p;
        float m=aPar.x; float tw=1.-.34*aPar.z*(.5+.5*sin(uT*(2.1+3.*fract(aPar.y*7.))+aPar.y*9.))*step(.02,m);
        float ext=smoothstep(-.01,.16,d.y);
        float am=acos(clamp(dot(d,uMoonDir),-1.,1.)); float moon=(1.-.75*exp(-am/.07))*(1.-exp(-pow(am/.060,8.)));
        float s=(1.35+4.9*pow(m,.62))*uPx; float grow=max(s,1.7); 
        gl_PointSize=grow*(m>2.?2.4:1.6); vB=m>2.?1.:0.; vC=aCol*(.17+4.2*m)*tw*ext*moon*(s*s)/(grow*grow); }`,
    fragmentShader: /* glsl */`varying vec3 vC; varying float vB; void main(){ vec2 p=gl_PointCoord*2.-1.; float r=dot(p,p); 
        float a=exp(-r*7.5)-exp(-7.5); if(vB>.5){ a=exp(-r*26.)*1.4+.16*exp(-r*3.4)-.006; float x=abs(p.x),y=abs(p.y); a+=.55*(exp(-y*46.-x*3.6)+exp(-x*46.-y*3.6)); }
        gl_FragColor=vec4(vC*max(a,0.),1.); }`,
  }));
  stars.frustumCulled = false; stars.renderOrder = -90; g.add(stars);

  // ---- star-map strokes (thin gold, as on the old celestial charts) ------------------------------
  const seg = [[D.al1, D.al], [D.al, D.al2], [D.ve, D.ve1], [D.ve1, D.ve2], [D.ve2, D.ve]];
  const lp = [], lu = [], li = [];
  seg.forEach(([a, b], i) => {
    const t = new THREE.Vector3().crossVectors(a, b).normalize().multiplyScalar(0.0009), k = lp.length / 3;
    for (const [q, u] of [[a, 0], [b, 1]]) for (const s of [-1, 1]) { const v = q.clone().addScaledVector(t, s); lp.push(v.x, v.y, v.z); lu.push(u, s, i); }
    li.push(k, k + 1, k + 2, k + 2, k + 1, k + 3);
  });
  const lg = new THREE.BufferGeometry(); lg.setIndex(li);
  lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); lg.setAttribute('aU', new THREE.Float32BufferAttribute(lu, 3));
  const lines = new THREE.Mesh(lg, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...bind(['uT']), uA: { value: 0 } },
    vertexShader: `attribute vec3 aU; varying vec3 vU; void main(){ vU=aU; vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*${SR}.,1.); p.z=p.w*.99999; gl_Position=p; }`,
    fragmentShader: `varying vec3 vU; uniform float uA; void main(){ float e=smoothstep(.02,.16,vU.x)*(1.-smoothstep(.84,.98,vU.x)); float g=smoothstep(vU.x*.55+.0,vU.x*.55+.35,uA); 
      gl_FragColor=vec4(vec3(1.,.78,.42)*.55*(1.-vU.y*vU.y*.6)*e*g*min(uA*1.5,1.),1.); }`,
  }));
  lines.frustumCulled = false; lines.renderOrder = -89; g.add(lines);

  // ---- the seventh-night half moon ---------------------------------------------------------------
  const mR = 0.047 * SR;
  const moon = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...bind(['uT']), uS: { value: mR * 3.2 }, uC: { value: MOON_DIR.clone().multiplyScalar(SR) } },
    vertexShader: /* glsl */`uniform float uS; uniform vec3 uC; varying vec2 vP; void main(){ vP=position.xy*3.2;
      vec4 c=vec4(mat3(viewMatrix)*uC,1.); 
      vec3 up=normalize(mat3(viewMatrix)*vec3(0,1,0)-normalize(c.xyz)*dot(mat3(viewMatrix)*vec3(0,1,0),normalize(c.xyz))); vec3 ri=normalize(cross(normalize(c.xyz),up));
      c.xyz+=(ri*position.x+up*position.y)*uS; vec4 p=projectionMatrix*c; p.z=p.w*.99998; gl_Position=p; }`,
    fragmentShader: NOISE + /* glsl */`varying vec2 vP; void main(){
      float r=length(vP); vec3 mcol=vec3(1.,.93,.76);
      // lit limb points down-right, to the sun that set in the west
      const float A=-.42; vec2 q=mat2(cos(A),sin(A),-sin(A),cos(A))*vP; 
      float aa=fwidth(r)*1.2; float disc=1.-smoothstep(1.-aa,1.+aa,r);
      float z=sqrt(max(1.-r*r,0.)); vec3 n=vec3(q,z);
      float lam=dot(n,normalize(vec3(1.,0.,.10)));
      float lit=smoothstep(-.012,.075,lam)*mix(.72,1.,smoothstep(0.,.75,lam));
      float mar=fbm2(q*1.9+vec2(4.3,1.2),5), pit=fbm2(q*7.+3.,4);
      float alb=mix(1.,.62,smoothstep(.47,.66,mar))*(.90+.20*pit);
      vec3 c=mcol*lit*alb*2.35+vec3(.030,.052,.088)*.40*alb*(.35+.65*z);
      float ha=max(r-1.,0.); vec2 lo=q-vec2(.42,0.); float lr=length(lo);
      vec3 glow=mcol*(.34*exp(-max(lr-.72,0.)*2.1)+.05*exp(-lr*.72));
      float edge=(1.-smoothstep(2.2,3.2,r)), lm=smoothstep(-.03,.06,lam), dk=disc*(1.-lm);
      gl_FragColor=vec4(c*disc+glow*edge*((1.-disc)+dk*.66),disc*mix(.62,.985,lm)); }`,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  }));
  moon.frustumCulled = false; moon.renderOrder = -80; g.add(moon);
  // names beside the two stars
  const labels = [[D.al, starLabel('견우성'), -1.9, -1.0], [D.ve, starLabel('직녀성'), 2.75, -1.35]].map(([d, map, dx, dy]) => {
    const h = .046 * SR, m = new THREE.Mesh(new THREE.PlaneGeometry(h / 3, h), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { map: { value: map }, uA: lines.material.uniforms.uA, uC: { value: d.clone().multiplyScalar(SR) }, uO: { value: new THREE.Vector2(dx * SR * .01745, dy * SR * .01745) } },
      vertexShader: `uniform vec3 uC; uniform vec2 uO; varying vec2 vU; void main(){ vU=uv; vec4 c=vec4(mat3(viewMatrix)*uC,1.); vec3 f=normalize(c.xyz), up=normalize(mat3(viewMatrix)*vec3(0,1,0)); up=normalize(up-f*dot(up,f)); vec3 r=normalize(cross(f,up)); c.xyz+=r*(position.x+uO.x)+up*(position.y+uO.y); vec4 p=projectionMatrix*c; p.z=p.w*.99999; gl_Position=p; }`,
      fragmentShader: `uniform sampler2D map; uniform float uA; varying vec2 vU; void main(){ float a=texture2D(map,vU).a*smoothstep((1.-vU.y)*.6,(1.-vU.y)*.6+.4,uA); gl_FragColor=vec4(vec3(1.,.80,.46)*.95*a,1.); }` }));
    m.frustumCulled = false; m.renderOrder = -88; g.add(m); return m; });
  g.userData = { lines, stars, moon, labels };
  return g;
}
