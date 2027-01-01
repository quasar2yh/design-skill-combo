// Chilseok-u: the light rain of the seventh night, said to be the two lovers' tears of joy. Here it falls as starlight.
import * as THREE from 'three';
import { U, bind } from './core.js';
import { rng } from './world.js';

export function makeRain() {
  const N = 1500, R = rng(77), a = new Float32Array(N * 4), b = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) { const near = i < 620; a.set([(R() * 2 - 1) * (near ? 9 : 27), R() * 24, near ? 4.5 - R() * 12 : 16 - R() * 50, 4.2 + R() * 2.2], i * 4); b.set([.16 + R() * .22, R(), R(), R()], i * 4); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('iA', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(b, 4)); g.instanceCount = N;
  const uOn = { value: 0 };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...bind(['uT', 'uPx']), uOn, tDepth: { value: null }, uNF: { value: new THREE.Vector2(.1, 4000) }, uRes: { value: new THREE.Vector2(1, 1) } },
    vertexShader: /* glsl */`attribute vec4 iA,iB; uniform float uT,uPx,uOn; varying vec2 vU; varying vec3 vC; varying float vD;
      void main(){ float y=mod(iA.y-iA.w*uT,24.); vec3 p=vec3(iA.x+.05*y,y-.2,iA.z); vec3 dir=normalize(vec3(.05,1.,0.)); vec4 v=viewMatrix*vec4(p,1.); vec4 e=viewMatrix*vec4(p+dir*iB.x*(1.+.6*iB.y),1.);
        float d=max(-v.z,.01); float px=2./(1080.*uPx*projectionMatrix[1][1]); float w=max(.0016,d*px*.55); vec3 q=mix(v.xyz,e.xyz,position.y); vec2 s=normalize((e.xy-v.xy)+1e-5); q.xy+=vec2(-s.y,s.x)*position.x*w; gl_Position=projectionMatrix*vec4(q,1.); vD=-q.z; vU=vec2(position.x,position.y);
        float thin=.0016/w; float on=step(iB.z,uOn*1.02); vC=mix(vec3(.62,.80,1.),vec3(1.,.82,.50),step(.80,iB.w))*on*smoothstep(3.0,5.5,d)*(1.-smoothstep(22.,60.,d))*smoothstep(0.,1.2,y)*(1.-smoothstep(20.,24.,y))*(.5+.5*thin)*(.35+.9*iB.y); }`,
    fragmentShader: `varying vec2 vU; varying vec3 vC; varying float vD; uniform highp sampler2D tDepth; uniform vec2 uNF,uRes; void main(){ float z=texture2D(tDepth,gl_FragCoord.xy/uRes).r; if(uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x))<vD) discard; float h=vU.y; float a=pow(max(1.-h,0.),1.6)*smoothstep(0.,.05,h); gl_FragColor=vec4(vC*a*1.25*(1.-vU.x*vU.x*.7),1.); }`,
  }));
  m.frustumCulled = false; const s = new THREE.Scene(); s.add(m); s.userData = { uOn, u: m.material.uniforms }; return s;
}
