// 서리 가루와 김: 태어난 시각·자리·속도를 미리 정해 두고 셰이더가 t만으로 위치를 계산한다(되감아도 똑같다)
import * as THREE from 'three';
import { atmo, SKY_GLSL } from '../film/look.js';

const pick = (...k) => Object.fromEntries(k.map((n) => [n, atmo[n]]));
const SKYU = () => pick('uSunDir', 'uKeyDir', 'uKeyCol', 'uSunTint', 'uZenith', 'uMid', 'uHorizon', 'uGlow', 'uCloudShade', 'uCloudLit', 'uHalo', 'uTime', 'uFog');
const MOVE = /* glsl */ `
uniform float uT; attribute vec4 aP, aV; attribute vec4 aS;
// 공기 저항을 받는 이동: 처음 속도는 금세 죽고 바람과 낙하 속도로 옮아간다
vec3 moved(float tau, float k, vec3 drift){ float e=(1.0-exp(-k*tau))/k; return aP.xyz+aV.xyz*e+drift*(tau-e); }
`;
const PHASE = /* glsl */ `float hgP(float c,float g){ float g2=g*g; return (1.0-g2)/pow(max(1.0+g2-2.0*g*c,1e-3),1.5); }`;

export class Particles {
  constructor(tex) {
    this.uT = { value: 0 }; this.uPx = { value: 1080 }; this.group = new THREE.Group(); this.group.matrixAutoUpdate = false;
    this.frostList = []; this.mistList = []; this.tex = tex;
  }
  // p: 자리, t: 태어난 시각, v: 속도, life: 수명, size: 지름(m), seed, spin
  frost(p, t, v, life, size, seed, spin = 1) { this.frostList.push(p[0], p[1], p[2], t, v[0], v[1], v[2], life, size, seed, spin, 0); }
  // s0→s1: 퍼지는 크기, a: 짙기
  mist(p, t, v, life, s0, s1, a, seed) { this.mistList.push(p[0], p[1], p[2], t, v[0], v[1], v[2], life, s0, s1, a, seed); }

  build() {
    const split = (L) => { const n = L.length / 12, A = [0, 1, 2].map(() => new Float32Array(n * 4)); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) for (let c = 0; c < 4; c++) A[k][i * 4 + c] = L[i * 12 + k * 4 + c]; return A; };
    const F = split(this.frostList), g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(F[0].length / 4 * 3), 3));
    ['aP', 'aV', 'aS'].forEach((k, i) => g.setAttribute(k, new THREE.BufferAttribute(F[i], 4)));
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...SKYU(), uT: this.uT, uPx: this.uPx },
      vertexShader: `${SKY_GLSL}${MOVE}${PHASE} uniform float uPx; varying vec3 vC;
        void main(){ float tau=uT-aP.w; if(tau<0.0||tau>aV.w){ gl_Position=vec4(2.0,2.0,2.0,1.0); gl_PointSize=0.0; vC=vec3(0.0); return; }
          float s=aS.y; vec3 p=moved(tau,1.1+1.6*fract(s*7.31),vec3(0.55,-0.75-1.1*fract(s*3.7),0.25)); p+=0.22*tau*vec3(sin(tau*2.3+s*40.0),0.5*sin(tau*1.7+s*70.0),cos(tau*2.1+s*55.0));
          vec4 mv=viewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*mv; float px=aS.x*projectionMatrix[1][1]*0.5*uPx/max(-mv.z,0.1); gl_PointSize=max(px,1.6); float cover=min(px*px/2.56,1.0);
          vec3 V=normalize(p-cameraPosition); float ph=0.25+0.5*min(hgP(dot(V,uKeyDir),0.72),9.0);
          float gl=pow(abs(sin(tau*(2.0+7.0*fract(s*11.3))*aS.z+s*60.0)),10.0); // 얼음 조각이 돌며 반짝인다
          float f=smoothstep(0.0,0.10,tau)*(1.0-smoothstep(0.55,1.0,tau/aV.w));
          vC=(uKeyCol*ph*(0.10+1.5*gl)+(uMid+uZenith)*0.22)*f*cover; }`,
      fragmentShader: `varying vec3 vC; void main(){ vec2 q=gl_PointCoord*2.0-1.0; float r=dot(q,q); gl_FragColor=vec4(vC*exp(-r*2.6)*step(r,1.0),1.0); }`,
    }));
    const M = split(this.mistList), q = new THREE.InstancedBufferGeometry(); q.instanceCount = M[0].length / 4;
    q.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); q.setIndex([0, 1, 2, 0, 2, 3]);
    ['aP', 'aV', 'aS'].forEach((k, i) => q.setAttribute(k, new THREE.InstancedBufferAttribute(M[i], 4)));
    this.puffs = new THREE.Mesh(q, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...SKYU(), uT: this.uT, tNoise: { value: this.tex.noise } },
      vertexShader: `${MOVE} varying vec2 vQ; varying float vA,vSeed,vTau; varying vec3 vP;
        void main(){ float tau=uT-aP.w; if(tau<0.0||tau>aV.w){ gl_Position=vec4(2.0,2.0,2.0,1.0); vA=0.0; return; }
          float n=tau/aV.w; vec3 p=moved(tau,2.4,vec3(0.9,0.35,0.35)); float sz=mix(aS.x,aS.y,1.0-exp(-2.6*n)); float an=aS.w*6.28+tau*(aS.w-0.5)*1.4; vec2 o=mat2(cos(an),-sin(an),sin(an),cos(an))*position.xy;
          vec4 mv=viewMatrix*vec4(p,1.0); mv.xy+=o*sz; gl_Position=projectionMatrix*mv; vQ=position.xy; vA=aS.z*smoothstep(0.0,0.14,n)*pow(1.0-n,1.4); vSeed=aS.w; vTau=tau; vP=p; }`,
      fragmentShader: `precision highp sampler3D; ${SKY_GLSL}${PHASE} uniform sampler3D tNoise; varying vec2 vQ; varying float vA,vSeed,vTau; varying vec3 vP;
        void main(){ float r=dot(vQ,vQ); if(r>1.0||vA<0.002) discard; vec3 q=vec3(vQ*0.17+vSeed*7.3,vSeed*3.1+vTau*0.05); float n=textureLod(tNoise,q,0.0).b*0.62+textureLod(tNoise,q*2.7+0.3,0.0).g*0.38;
          float a=vA*smoothstep(0.10,0.85,(1.0-r)*1.25+(n-0.62)*1.5)*(1.0-r); vec3 V=normalize(vP-cameraPosition); float ph=0.10+0.055*min(hgP(dot(V,uKeyDir),0.62),7.0);
          vec3 c=mix(uCloudShade,uCloudLit,0.25+0.45*n)*0.92+uKeyCol*ph*(0.10+0.42*n); gl_FragColor=vec4(c*a,a); }`,
    }));
    for (const o of [this.puffs, this.points]) { o.frustumCulled = false; o.matrixAutoUpdate = false; o.renderOrder = 5; this.group.add(o); }
    this.frostList = this.mistList = null;
  }
}
