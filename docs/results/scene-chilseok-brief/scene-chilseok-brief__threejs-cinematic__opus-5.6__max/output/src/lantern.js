// Cheongsa-chorong: blue-and-red silk lanterns carried along the bridge by magpies, one more in Gyeonu's hand.
import * as THREE from 'three';
import { bind } from './core.js';
import { WORLD, HAZE } from './glsl.js';
import { Flock, N_LANT } from './birds.js';

export const LANT_Z = (i) => (i % 2 === 0 ? 1.5 : -1.5);
export class Lanterns {
  constructor() {
    const P = [], C = [], I = [], N = 8, ring = (y, r, id, e) => { const b = P.length / 3; for (let k = 0; k <= N * 2; k++) { const a = k / (N * 2) * Math.PI * 2, rr = r * (k % 2 ? .965 : 1); P.push(Math.cos(a) * rr, y, Math.sin(a) * rr); C.push(id, e, k % 2); } return b; };
    const band = (a, b) => { for (let k = 0; k < N * 2; k++) I.push(a + k, b + k, a + k + 1, a + k + 1, b + k, b + k + 1); };
    // silk: id 1 red, 2 blue; wood id 0; tassel id 3
    let a, b; a = ring(-.170, .086, 1, 0); b = ring(-.130, .098, 1, .3); band(a, b); a = b; b = ring(-.02, .103, 1, .8); band(a, b); b = ring(.018, .103, 1, 1); band(ring(-.02, .103, 1, .8), b); a = ring(.018, .1032, 2, 1); b = ring(.10, .098, 2, .5); band(a, b); a = b; b = ring(.140, .086, 2, 0); band(a, b);
    for (const [y0, y1, r] of [[-.192, -.168, .092], [.138, .162, .092]]) { a = ring(y0, r, 0, 0); b = ring(y1, r, 0, 0); band(a, b); const c = ring(y0, .001, 0, 0); band(c, a); const d = ring(y1, .001, 0, 0); band(b, d); }
    a = ring(.162, .004, 0, 0); b = ring(.50, .0022, 0, 0); band(a, b); a = ring(-.200, .010, 3, 0); b = ring(-.330, .019, 3, 0); band(b, a);
    const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aC', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
    const M = N_LANT + 1; this.iL = new THREE.InstancedBufferAttribute(new Float32Array(M * 4), 4); this.iS = new THREE.InstancedBufferAttribute(new Float32Array(M * 4), 4); g.setAttribute('iL', this.iL); g.setAttribute('iS', this.iS); g.instanceCount = 0;
    const mat = new THREE.ShaderMaterial({
      side: THREE.DoubleSide, uniforms: bind(['uSky', 'uMoonDir', 'uMoonCol', 'uHaze', 'uT']),
      vertexShader: /* glsl */`attribute vec3 aC; attribute vec4 iL,iS; varying vec3 vC,vWP,vL; varying vec4 vS; void main(){ vec3 p=position; float sy=p.y-.50; float cx=cos(iS.x),sx=sin(iS.x),cz=cos(iS.y),sz=sin(iS.y); p.y=sy; p.yz=mat2(cx,sx,-sx,cx)*p.yz; p.xy=mat2(cz,sz,-sz,cz)*p.xy; p.y+=.50; p*=iS.w; vL=position; vC=aC; vS=iS; vWP=p+iL.xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vWP,1.); }`,
      fragmentShader: WORLD + HAZE + /* glsl */`varying vec3 vC,vWP,vL; varying vec4 vS; void main(){ vec3 V=normalize(cameraPosition-vWP); vec3 N=normalize(cross(dFdx(vWP),dFdy(vWP))); if(dot(N,V)<0.) N=-N; float nv=max(dot(N,V),0.); vec3 c; float on=vS.z;
          if(vC.x<.5) c=vec3(.050,.022,.010)*(.3+.7*max(dot(N,uMoonDir),0.))+vec3(.10,.035,.008)*on*.4;
          else if(vC.x>2.5) c=vec3(.42,.05,.03)*(.12+.5*on);
          else { float h=(vL.y+.01)/.15; float core=exp(-h*h*1.5)*(.35+.65*nv); float rib=mix(1.,.55,smoothstep(.75,1.,vC.z)); bool red=vL.y<.018; 
            c=red?mix(vec3(.30,.008,.004),vec3(1.30,.135,.022),core):mix(vec3(.008,.040,.150),vec3(.09,.26,.52),core*.8); c*=on*rib*1.25; float seam=(1.-smoothstep(.002,.006,abs(vL.y-.018))); c=mix(c,vec3(1.3,.72,.30)*on,seam*.6); c+=(red?vec3(.30,.03,.02):vec3(.02,.05,.16))*max(dot(N,uMoonDir),0.)*.4; }
          gl_FragColor=vec4(capLum(applyHaze(c,vWP)),1.); }`,
    });
    this.group = new THREE.Group(); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; this.group.add(m);
    // soft halo
    const hg = new THREE.InstancedBufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); hg.setIndex([0, 1, 2, 0, 2, 3]); hg.setAttribute('iL', this.iL); hg.setAttribute('iS', this.iS); hg.instanceCount = 0; this.hg = hg;
    const hm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: bind(['uT']),
      vertexShader: `attribute vec4 iL,iS; varying vec2 vP; varying float vO; void main(){ vP=position.xy; vec4 v=viewMatrix*vec4(iL.xyz+vec3(0.,-.02,0.),1.); vO=iS.z*smoothstep(1.0,3.6,-v.z); v.z+=.12; v.xy+=position.xy*1.45*iS.w; gl_Position=projectionMatrix*v; }`,
      fragmentShader: `varying vec2 vP; varying float vO; void main(){ float r=length(vP); float q=max(1.-r,0.); float a=(exp(-r*6.0)*.36+.050*q)*q*q; gl_FragColor=vec4(vec3(1.,.42,.12)*a*vO,1.); }` });
    const h = new THREE.Mesh(hg, hm); h.frustumCulled = false; h.renderOrder = 15; this.group.add(h); this.pos = Array.from({ length: M }, () => new THREE.Vector4());
  }
  // hand: {p, on} lantern held by Gyeonu while he waits
  update(T, on, hand) {
    let n = 0; const v = new THREE.Vector3(), put = (p, k, s, sw) => { const f = k * (.92 + .05 * Math.sin(T * 9 + n * 4) + .03 * Math.sin(T * 23 + n)); this.iL.setXYZW(n, p.x, p.y, p.z, 0); this.iS.setXYZW(n, sw * Math.sin(T * 2.1 + n * 1.9), sw * Math.cos(T * 1.7 + n * 2.3), f, s); this.pos[n].set(p.x, p.y, p.z, f); n++; };
    if (on > 0) for (let i = 0; i < N_LANT; i++) { const k = Flock.lantern(i, T, on, v); put(v, Math.min(1, k * 1.2 + .25), 1.05, .10); }
    if (hand) put(hand.p, hand.on, .95, .07); this.g.instanceCount = this.hg.instanceCount = n; this.iL.needsUpdate = this.iS.needsUpdate = true; return n;
  }
}
