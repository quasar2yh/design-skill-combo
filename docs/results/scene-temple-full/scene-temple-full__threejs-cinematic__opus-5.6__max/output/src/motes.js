// 공기 중의 것들: 빛기둥 속 먼지, 밀림의 꽃가루, 횃불 불티, 문에서 떨어지는 묵은 먼지
import * as THREE from 'three';
import * as L from './layout.js';
import * as TL from './timeline.js';
import { U, pick, rng } from './core.js';
import { COMMON, SUN, SHAFT } from './glsl.js';

export const SCENE_DEPTH = { value: null };                      // motes are drawn after the bokeh pass, so they test depth themselves
export const LENS = { value: new THREE.Vector3(0, 5, 1080) };      // circle of confusion scale (fraction of frame width), focus distance, frame height px
const BLEND = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false };
const FRAG = COMMON + /* glsl */`in vec3 vC; in float vE; out vec4 o0; uniform sampler2D tDepth; void main(){ if(gl_FragCoord.z>texelFetch(tDepth,ivec2(gl_FragCoord.xy),0).r) discard; float r=length(gl_PointCoord-.5)*2.; float a=1.-smoothstep(1.-vE,1.,r); if(a<=0.) discard; o0=vec4(vC*a,0.); }`;
// every mote is its own little bokeh disc: it spreads with defocus and keeps its energy
const SIZE = /* glsl */`uniform vec3 uLens; out vec3 vC; out float vE;
  void put(vec3 w, float size, vec3 col){ vec4 v=viewMatrix*vec4(w,1.); gl_Position=projectionMatrix*v; float z=max(-v.z,.05), px=size*projectionMatrix[1][1]*.5*uLens.z/z, coc=abs(uLens.x*(z-uLens.y)/z)*uLens.z*1.7778*2.; coc=min(coc,46.*uLens.z/1080.);
    float s=max(px,1.3)+coc; vE=clamp(3.2/s,.52,1.); vC=col*min(1.,px*px/(s*s))*mix(1.,.30,smoothstep(2.,13.,coc*1080./uLens.z))*smoothstep(.10,.45,z); if(z<.1||max(vC.r,max(vC.g,vC.b))<.0015) gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=s; }`;
function points(n, seed, uniforms, vert, extra = {}) { const r = rng(seed), p = new Float32Array(n * 3), a = new Float32Array(n * 4); for (let i = 0; i < n; i++) { p.set([r(), r(), r()], i * 3); a.set([r(), r(), r(), r()], i * 4); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aR', new THREE.BufferAttribute(a, 4)); for (const k in extra) g.setAttribute(k, extra[k]); const m = new THREE.Points(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, ...BLEND, uniforms: { uLens: LENS, tDepth: SCENE_DEPTH, ...uniforms }, vertexShader: vert, fragmentShader: FRAG })); m.frustumCulled = false; m.layers.set(1); return m; }

/** dust in the cold shaft: it only exists where the light is */
export function shaftDust(n = 2600) {
  return points(n, 21, pick('uT', 'uCam', 'uNoise', 'uShP', 'uShD', 'uShC', 'uShX', 'uShY', 'uShR', 'uShMask', 'uPool', 'uGlow'), COMMON + SHAFT + SIZE + /* glsl */`in vec4 aR; uniform float uGlow;
    void main(){ float h=fract(position.y+uT*.0045*(.4+aR.x)), a=position.x*6.2832, r=sqrt(position.z)*uShR*.95; vec3 p=uShP+uShD*(h*9.4)+uShX*(cos(a)*r)+uShY*(sin(a)*r);
      p+=vec3(sin(uT*.43+aR.x*40.)+.5*sin(uT*1.13+aR.y*30.),.7*sin(uT*.37+aR.z*50.)+.3*sin(uT*.9+aR.w*20.),cos(uT*.39+aR.y*60.)+.5*cos(uT*1.01+aR.z*30.))*.13*(.4+aR.w);
      float m=shaftMask(p,1.)*smoothstep(0.,.05,h)*smoothstep(1.,.93,h), tw=.55+.45*sin(uT*(1.3+aR.x*2.4)+aR.y*40.); float s=mix(.0028,.0080,aR.w*aR.w*aR.w);
      vec3 q=p-uPool.xyz, col=uShC*m*tw*mix(.25,.95,aR.z*aR.z); col=mix(col,col.g*vec3(1.30,.86,.36),sat(uGlow*6.)*exp(-dot(q,q)*.8)*.85);            // around the treasure the dust picks up its gold
      put(p,s,col*(1.-.35*sat(uGlow*6.))); }`);
}
/** pollen and midges in the sunbeams outside */
export function pollen(n = 900) {
  return points(n, 22, pick('uT', 'uCam', 'uNoise', 'uSun', 'uSunCol', 'uSunMat', 'uSunMap', 'uGobo', 'uJ', 'uGx', 'uGy', 'uG0'), COMMON + SUN + SIZE + /* glsl */`in vec4 aR;
    void main(){ vec3 p=vec3((position.x-.5)*5.4,-.25+position.y*3.1,-position.z*6.2); p+=vec3(sin(uT*.5+aR.x*40.)+.6*sin(uT*1.3+aR.y*30.),sin(uT*.41+aR.z*50.)+.4*sin(uT*1.7+aR.w*20.),cos(uT*.46+aR.y*60.)+.6*cos(uT*1.2+aR.z*30.))*.12*(.3+aR.w);
      float m=gobo(p,1.)*sunShadow(p,.001); put(p,mix(.0025,.0065,aR.w*aR.w),uSunCol*m*uJ*mix(.10,.55,aR.z*aR.z)); }`);
}
/** sparks. list: [x, y, z, time of ignition, size] in the space of the group they are added to */
export function sparks(list, per = 12, uClip = { value: -1e3 }) {
  const n = list.length * per, t = new Float32Array(n * 4), k = new Float32Array(n); list.forEach((q, i) => { for (let j = 0; j < per; j++) { t.set(q.slice(0, 4), (i * per + j) * 4); k[i * per + j] = q[4] ?? 1; } });
  return points(n, 23 + list.length, { ...pick('uT', 'uCam', 'uNoise'), uClip }, COMMON + SIZE + /* glsl */`in vec4 aR, aT; in float aK; uniform float uClip;
    void main(){ float life=.55+aR.x*.9, t=(uT-aT.w)/life+aR.y, c=floor(t), f=t-c; float q=fract(sin(c*12.9898+aR.z*78.233)*43758.5), on=step(aT.w,uT)*step(c-aR.y,(uT-aT.w)/life);
      vec3 p=(modelMatrix*vec4(aT.xyz,1.)).xyz; float burst=exp(-max(uT-aT.w,0.)*3.5); float a=q*6.2832+aR.w*6.; vec2 d=vec2(cos(a),sin(a))*(.05+.16*f+burst*.35*f)*aK; p+=vec3(d.x+sin(f*9.+a)*.035*f,(.06+.95*f*(.5+.7*aR.x)-.25*burst*f*f)*aK,d.y+cos(f*8.+a)*.035*f);
      float e=(1.-f)*smoothstep(0.,.08,f); e*=step(q*.99,.34+burst); vec3 col=mix(vec3(1.,.10,.01),vec3(1.,.55,.16),e*e)*e*16.; if(p.z<uClip) col*=0.; put(p,.0046*(.6+.8*q)*aK,col*on); }`, { aT: new THREE.BufferAttribute(t, 4), aK: new THREE.BufferAttribute(k, 1) });
}
/** centuries of dust pouring from the lintel while the door gives way */
export function doorDust(n = 34) {
  const r = rng(61), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, 0.5, -1, 0, -0.5, -1, 0]), 3)); g.setIndex([0, 2, 1, 0, 3, 2]); const a = new Float32Array(n * 4), b = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const c = i < 12; a.set([c ? (r() - 0.5) * 0.18 : (r() - 0.5) * 2.1, 2.60, 0.03 + r() * 0.22, r() * 50], i * 4); b.set([0.10 + r() * 0.34, 0.9 + r() * 1.5, 10.95 + r() * 1.35, 0.55 + r() * 0.7], i * 4); } g.setAttribute('iA', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(b, 4)); g.instanceCount = n;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation, uniforms: pick('uT', 'uCam', 'uNoise', 'uDoor', 'uTCol'),
    vertexShader: /* glsl */`in vec4 iA,iB; out vec3 vQ; out float vS, vX; uniform float uT; void main(){ float t=uT-iB.z, f=clamp(t/iB.w,0.,1.); vQ=vec3(position.x*2.,-position.y,clamp(t/.25,0.,1.)*(1.-smoothstep(iB.w,iB.w+.9,t))); vS=iA.w; float len=iB.y*(f*f*.9+.1)*1.7; vec3 p=iA.xyz+vec3(position.x*iB.x*(1.+1.1*-position.y),position.y*len,0.); vX=p.x; vec4 v=modelViewMatrix*vec4(p,1.); vQ.z*=smoothstep(.8,2.6,-v.z); gl_Position=vQ.z<=0.?vec4(2.,2.,2.,1.):projectionMatrix*v; }`,
    fragmentShader: COMMON + /* glsl */`in vec3 vQ; in float vS, vX; out vec4 o0; uniform vec4 uDoor; uniform vec3 uTCol; void main(){ float y=vQ.y, x=vQ.x; float n=texture(uNoise,vec2(x*.16+vS,y*.10-uT*.62+vS)).r, m=texture(uNoise,vec2(x*.85+vS*1.7,y*.30-uT*1.15)).g; float a=(1.-smoothstep(.25,1.,abs(x)))*smoothstep(0.,.03,y)*(1.-smoothstep(.55,1.,y))*smoothstep(.44,1.0,n*.62+m*.62)*vQ.z*.135; 
      float k=smoothstep(uDoor.y+.42,uDoor.y+.02,abs(vX));                                                   // in the gap the cold light catches it, beside the gap the torches do
      o0=vec4((uTCol*mix(vec3(.40,.37,.36),vec3(.30,.34,.42),k)*(.75+.35*abs(vX))+vec3(.50,.66,.80)*min(uDoor.z,3.)*mix(.012,.088,k))*a,a*.55); }` }));
  m.frustumCulled = false; m.renderOrder = 12; return m;
}
