// 횃불: 벽걸이 받침 + 불꽃(절차적 셰이더) + 불티
import * as THREE from 'three';
import { U, pick, rng } from './core.js';
import { COMMON } from './glsl.js';
import { Geo, tube, block } from './geo.js';

/** instanced flames. inst attribute iP = xyz + seed, iI = intensity (updated each frame), iS = size */
export class Flames {
  constructor(n, size = 1) {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.pos = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.int = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2);
    this.int.setUsage(THREE.DynamicDrawUsage); this.pos.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('iP', this.pos); g.setAttribute('iI', this.int); g.instanceCount = n; this.n = n;
    this.mat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide,
      uniforms: { ...pick('uT', 'uCam', 'uNoise'), uSize: { value: size }, uWind: { value: new THREE.Vector2(0, 0) }, uGain: { value: 1 } },
      vertexShader: /* glsl */`in vec4 iP; in vec2 iI; uniform vec3 uCam; uniform float uSize; uniform vec2 uWind; out vec2 vQ; out float vI, vS;
        void main(){ vI=iI.x; vS=iP.w; float k=uSize*iI.y*(.55+.45*min(iI.x,1.6)); vec3 c=(modelMatrix*vec4(iP.xyz,1.)).xyz; vec3 f=uCam-c; f.y=0.; f=normalize(f); vec3 r=vec3(f.z,0.,-f.x);
          vQ=vec2(position.x,position.y); vec3 p=c+r*position.x*.155*k+vec3(0.,1.,0.)*((position.y*.56-.055)*k); p+=vec3(uWind.x,0.,uWind.y)*position.y*position.y*k;
          p+=normalize(uCam-c)*.03; gl_Position=iI.x<.002?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: COMMON + /* glsl */`in vec2 vQ; in float vI, vS; out vec4 o0; uniform float uGain;
        void main(){ float y=vQ.y, x=vQ.x, t=uT*1.35+vS*7.;
          float n1=texture(uNoise,vec2(x*.10+vS*.37,y*.17-t*.42)).r, n2=texture(uNoise,vec2(x*.24+vS*.71,y*.36-t*.85)).g, n3=texture(uNoise,vec2(x*.5-vS,y*.62-t*1.35)).r;
          x+=((n1-.5)*1.25*y+(n2-.5)*.62*sqrt(y)+.16*sin(t*3.1+vS*9.)*y);
          float w=.66*pow(max(1.-y,0.),.72)*smoothstep(-.10,.26,y)+.02; float b=1.-abs(x)/w;                 // teardrop body
          float tear=(n2-.42)*1.25+(n3-.5)*.85; float f=b*1.15-max(y-.16,0.)*max(tear,0.)*3.1+(n3-.5)*.30;      // licks tear off towards the tip
          float e=smoothstep(.0,.42,f)*smoothstep(1.,.80,y); if(e<=.002) discard;
          float heat=sat(f*1.05)*(1.-y*.62);
          vec3 c=mix(vec3(1.0,.16,.018),vec3(1.0,.40,.07),smoothstep(.05,.45,heat)); c=mix(c,vec3(1.0,.72,.30),smoothstep(.38,.86,heat));
          float blue=smoothstep(.12,.0,y)*smoothstep(.0,.5,b); 
          float g=e*(1.0+heat*heat*7.5)*min(vI,1.5)*uGain; o0=vec4(hdr(c*g+vec3(.03,.06,.22)*blue*.5*min(vI,1.)),e*.55*min(vI*3.,1.)); }`,
    });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 10;
  }
  set(i, x, y, z, seed, intensity, scale = 1) { this.pos.setXYZW(i, x, y, z, seed); this.int.setXY(i, intensity, scale); }
  commit() { this.pos.needsUpdate = true; this.int.needsUpdate = true; }
}

/** bracket, shaft and basket of one torch. Local frame: wall at -z*0.14.. , torch leans out along +z */
export function torchGeo() {
  const g = new Geo(), r = rng(3), iron = [0.9, 0, 0, 1], wood = [1, 1, 0, 0];
  const lean = 0.16; const P = t => [0, -0.46 + t * 0.44, -0.07 + lean * t * 0.45 + 0.0];
  tube(g, [0, 0.35, 0.7, 1].map(t => [...P(t), 0.021 + 0.007 * t]), { sides: 8, mat: wood, lump: 0.25 });
  tube(g, [[0, -0.05, 0.0, 0.030], [0, -0.03, 0.0, 0.050], [0, 0.03, 0.006, 0.056], [0, 0.055, 0.008, 0.038]], { sides: 9, mat: [0.8, 0.5, 0, 0], lump: 0.5 });  // bound cloth
  for (const [t, R] of [[0.93, 0.072], [0.66, 0.052]]) { const c = P(t), q = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * 6.2832; q.push([c[0] + Math.cos(a) * R, c[1], c[2] + Math.sin(a) * R, 0.0085]); } tube(g, q, { sides: 5, mat: iron, lump: 0 }); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832, c = Math.cos(a), s = Math.sin(a), A = P(0.55), B = P(0.95); tube(g, [[A[0] + c * 0.035, A[1], A[2] + s * 0.035, 0.006], [A[0] + c * 0.060, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2 + s * 0.060, 0.007], [B[0] + c * 0.074, B[1], B[2] + s * 0.074, 0.007], [B[0] + c * 0.088, B[1] + 0.055, B[2] + s * 0.088, 0.003]], { sides: 4, mat: iron, lump: 0 }); }
  tube(g, [[0, -0.30, -0.155, 0.012], [0, -0.33, -0.09, 0.012], [0, -0.26, -0.02, 0.011], [0, -0.16, 0.0, 0.010]], { sides: 5, mat: iron, lump: 0.1 });
  block(g, r, { size: [0.075, 0.20, 0.02], at: [0, -0.28, -0.158], bevel: 0.006, seg: [1, 1, 1], chip: 0, mat: iron, rough: 0.001 });
  return g.build();
}
