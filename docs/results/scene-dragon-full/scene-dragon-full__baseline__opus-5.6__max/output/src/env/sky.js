// 하늘 돔(그라데이션, 노을, 새털구름, 해)과 하나씩 사라지는 별
import * as THREE from 'three';
import { atmo, SKY_GLSL } from '../film/look.js';

export function createSky(tex) {
  const group = new THREE.Group(); group.matrixAutoUpdate = false;
  const pick = (...k) => Object.fromEntries(k.map((n) => [n, atmo[n]]));
  const base = pick('uSunDir', 'uKeyDir', 'uKeyCol', 'uSunTint', 'uZenith', 'uMid', 'uHorizon', 'uGlow', 'uCloudShade', 'uCloudLit', 'uHalo', 'uTime', 'uFog');
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { ...base, ...pick('uDisk', 'uDiskSize', 'uCirrus'), tNoise: { value: tex.noise } },
    vertexShader: `varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*50.0,1.0); gl_Position=p.xyww; }`,
    fragmentShader: `precision highp sampler3D; ${SKY_GLSL} uniform float uDisk,uDiskSize,uCirrus; uniform sampler3D tNoise; varying vec3 vD;
      void main(){
        vec3 d=normalize(vD); vec3 c=skyColor(d);
        // 높은 새털구름: 바람에 길게 늘어진 결. 해가 아래에서 비춰 먼저 물든다
        if(d.y>0.01){
          vec2 q=d.xz/(d.y+0.10); q=mat2(0.86,-0.51,0.51,0.86)*q; q.x+=uTime*0.004;
          float n=textureLod(tNoise,vec3(q*vec2(0.10,0.34),0.21),0.0).a, m=textureLod(tNoise,vec3(q*vec2(0.27,1.15)+3.0,0.63),0.0).a, w=textureLod(tNoise,vec3(q*0.055+0.4,0.4),0.0).r;
          float k=smoothstep(0.50,0.95,n*0.62+m*0.38+(w-0.5)*0.6)*smoothstep(0.02,0.16,d.y)*smoothstep(0.95,0.35,d.y);
          float s=max(dot(d,uSunDir),0.0); vec3 cc=mix(uCloudLit*0.85,uGlow*1.25,pow(s,6.0)); c=mix(c,cc,k*uCirrus);
        }
        float a=degrees(acos(clamp(dot(d,uSunDir),-1.0,1.0)));
        c+=uSunTint*uDisk*(46.0*smoothstep(uDiskSize,uDiskSize*0.86,a)+2.2*exp(-max(a-uDiskSize,0.0)*1.6));
        gl_FragColor=vec4(c,1.0);
      }`,
  }));
  dome.frustumCulled = false; dome.renderOrder = -10; group.add(dome);

  // 별: 저마다 사라지는 시각을 가진다. 지평선·해 쪽 별부터 꺼진다
  const N = 1500, P = new Float32Array(N * 3), A = new Float32Array(N * 4), C = new Float32Array(N * 3);
  let s = 7; const R = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (let i = 0; i < N; i++) {
    const az = (R() - 0.5) * Math.PI * 1.25, el = Math.asin(0.02 + 0.9 * Math.pow(R(), 1.25));
    P.set([-Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)], i * 3);
    const mag = Math.pow(R(), 5.5), near = Math.exp(-Math.pow((az - 0.38) / 0.7, 2)) * Math.exp(-el * 2.2);
    // 어두운 별부터, 노을 가까운 별부터. 0~4초에 대부분 하나씩 꺼지고 몇 개만 남는다
    const f = 0.25 + 5.6 * Math.pow(R(), 0.8) * (1 - 0.55 * near) + mag * 1.6;
    A.set([mag, f, R(), 0.22 + 0.3 * R()], i * 4);
    const h = R(); C.set(h < 0.18 ? [1.0, 0.86, 0.72] : h < 0.6 ? [0.84, 0.9, 1.0] : [1, 0.98, 0.95], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aStar', new THREE.BufferAttribute(A, 4)); g.setAttribute('aCol', new THREE.BufferAttribute(C, 3));
  const stars = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uT: { value: 0 }, uPx: { value: 1 }, uTime: atmo.uTime },
    vertexShader: `attribute vec4 aStar; attribute vec3 aCol; uniform float uT,uPx,uTime; varying vec3 vC; varying float vS;
      void main(){ float on=1.0-smoothstep(aStar.y,aStar.y+aStar.w,uT); float flare=1.0+0.9*exp(-pow((uT-aStar.y+0.04)/0.07,2.0));
        float tw=0.82+0.18*sin(uTime*(3.0+aStar.z*5.0)+aStar.z*40.0); float ext=smoothstep(0.015,0.20,position.y);
        vC=aCol*on*tw*flare*ext*(0.12+3.0*aStar.x); vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*50.0,1.0); gl_Position=p.xyww; gl_PointSize=(1.9+2.3*aStar.x)*uPx*1.25; vS=aStar.x; if(on<0.004) gl_Position=vec4(2.0,2.0,2.0,1.0); }`,
    fragmentShader: `varying vec3 vC; varying float vS; void main(){ vec2 q=gl_PointCoord*2.0-1.0; float r=dot(q,q); float a=exp(-r*3.2)*step(r,1.0); gl_FragColor=vec4(vC*a,1.0); }`,
  }));
  stars.frustumCulled = false; stars.renderOrder = -9; group.add(stars);
  return { group, dome, stars };
}
