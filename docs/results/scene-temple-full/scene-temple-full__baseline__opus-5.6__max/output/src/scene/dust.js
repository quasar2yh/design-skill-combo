import * as THREE from 'three';
import { U, NT, R, rng } from '../engine/core.js';
import { TREASURE, sstep } from '../timeline.js';

/* 떠다니는 먼지. 심도 처리 뒤에 그려서, 초점이 나간 먼지는 저마다 동그란 빛망울이 된다.
   빛기둥 안(홀), 잎 사이의 빛줄기(밀림), 횃불 둘레(복도) 세 곳의 빛을 받는다 */
const N = 3200;
export class Dust {
  constructor() {
    const g = new THREE.InstancedBufferGeometry(), r = rng(909), a = new Float32Array(N * 4), b = new Float32Array(N * 4);
    for (let i = 0; i < N * 4; i++) { a[i] = r(); b[i] = r(); }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('iR', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('iS', new THREE.InstancedBufferAttribute(b, 4)); g.instanceCount = N;
    this.u = {
      uT: U.uT, uTorch: U.uTorch, uTorchN: U.uTorchN, uTorchCol: U.uTorchCol, uSunDir: U.uSunDir, uSunCol: U.uSunCol, tGobo: U.tGobo, uGoboX: U.uGoboX, uGoboY: U.uGoboY, uSunMat: U.uSunMat, tSunSh: U.tSunSh, tNoise: U.tNoise,
      tDepth: { value: null }, uNF: { value: null }, uPx: { value: null }, uDof: { value: null }, uFoc: { value: 1 }, uK: { value: new THREE.Vector4() }, uO: { value: new THREE.Vector3() }, uWarm: { value: 1 }, uFade: { value: 1 },
    };
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, premultipliedAlpha: true, uniforms: this.u, defines: { ZONE: 0 },
      vertexShader: /* glsl */`precision highp float; precision highp sampler2DShadow; attribute vec4 iR,iS; varying vec2 vU; varying vec3 vC; varying vec2 vZ;
      uniform float uT,uFoc,uWarm,uFade; uniform vec4 uTorch[${NT}]; uniform int uTorchN; uniform vec3 uTorchCol,uSunDir,uSunCol,uO; uniform sampler2D tGobo,tNoise; uniform vec4 uGoboX,uGoboY,uDof,uK; uniform mat4 uSunMat; uniform sampler2DShadow tSunSh; uniform vec2 uPx;
      float sh(vec3 P){ vec3 c=(uSunMat*vec4(P,1.)).xyz; if(c.x<0.||c.y<0.||c.x>1.||c.y>1.||c.z>1.) return 1.; return texture(tSunSh,vec3(c.xy,c.z-.002)); }
      void main(){
        vec3 P; float ph=iR.w*6.2832; vec3 w=vec3(sin(uT*.31+ph)+.5*sin(uT*.73+ph*2.3),sin(uT*.27+ph*1.7),cos(uT*.35+ph*1.3)+.5*cos(uT*.67+ph*3.1));
        #if ZONE==2
        // 빛기둥 안: 아래로 천천히 가라앉으며 돈다
        vec3 A=uSunDir, X=normalize(vec3(1.,0.,0.)-A*A.x), Y=cross(A,X); float h=fract(iR.x*1.-uT*(.004+.008*iS.x)), a=iR.y*6.2832+uT*.06*(iS.y-.35), q=1.50*sqrt(iR.z);
        // 아래쪽(보물 둘레)에 더 많이 모인다
        h=mix(h*h,h,.45); P=uO+A*(h*8.2-.75)+(X*cos(a)+Y*sin(a))*q+w*.10; vec4 up=textureLod(tNoise,P.xz*.22+vec2(uT*.012,-uT*.02),0.); P+=(up.rgb-.5)*vec3(.7,.35,.7);
        #else
        vec3 lo=uO-uK.xyz, B=uK.xyz*2.; vec3 dr=vec3(.035,-.018,.02)*uT*(.4+iS.x); P=lo+fract(iR.xyz+dr/B-lo/B)*B; P+=w*.07;
        #endif
        vec4 e=viewMatrix*vec4(P,1.); float z=-e.z; vZ=vec2(z,0.);
        // 받는 빛
        vec3 L=vec3(0.); float flake=(.09+1.15*pow(iS.z,6.))*(.55+1.5*pow(.5+.5*sin(uT*(1.3+2.6*iS.y)+ph*5.),8.));
        #if ZONE==1
        for(int i=0;i<${NT};i++){ if(i>=uTorchN) break; vec3 D=uTorch[i].xyz-P; L+=uTorchCol*uTorch[i].w/(dot(D,D)+.10); } L*=.16;
        #else
        float g=textureLod(tGobo,vec2(dot(P,uGoboX.xyz)+uGoboX.w,dot(P,uGoboY.xyz)+uGoboY.w),2.).g; L=uSunCol*g*sh(P);
        #if ZONE==2
        // 금에 되비친 빛: 보물 가까이의 먼지는 따뜻하다
        { vec3 D=P-uO; vec3 off=D-uSunDir*dot(D,uSunDir); L*=smoothstep(1.62,1.25,length(off)); L*=mix(vec3(1.),vec3(1.30,.92,.42),exp(-dot(D,D)*.55))*uWarm; }
        #endif
        #endif
        #if ZONE==0
        if(P.z<-.3) L*=0.; L*=vec3(.95,1.,.70);
        #endif
        // 크기: 실제 지름과 착란원. 넓어진 만큼 옅어진다(제곱보다 느리게: 눈에 남도록)
        float r0=uK.w*(.35+.95*iS.z*iS.z)*uFoc/z, co=min(abs(uDof.y*(1.-uDof.x/max(z,.05))),uDof.z*.85), rad=max(r0,.62)+co*.92;
        float k=min(r0/.62,1.); k*=k; float sp=min(1.,1.7*pow(max(r0,.62)/rad,1.62)); vC=L*flake*k*sp*smoothstep(.12,.55,z)*uFade; vZ.y=rad;
        if(z<.1||dot(vC,vec3(1.))<.004){ gl_Position=vec4(2.,2.,2.,1.); return; }
        vU=position.xy; vec4 c=projectionMatrix*e; c.xy+=position.xy*(rad+.8)*2.*uPx*c.w; gl_Position=c; }`,
      fragmentShader: /* glsl */`precision highp float; varying vec2 vU; varying vec3 vC; varying vec2 vZ; uniform sampler2D tDepth; uniform vec2 uNF,uPx;
      void main(){ float d=length(vU)*(vZ.y+.8), e=clamp(vZ.y+.5-d,0.,1.); if(e<=0.) discard; float q=d/vZ.y; e*=mix(1.,.72+.42*q*q,smoothstep(2.,7.,vZ.y)); float s=uNF.x*uNF.y/(uNF.y-texture(tDepth,gl_FragCoord.xy*uPx).r*(uNF.y-uNF.x)); e*=smoothstep(-.02,.08,s-vZ.x); gl_FragColor=vec4(vC*e,0.); }`,
    });
    const base = this.mat; this.mats = [0, 1, 2].map(z => { const m = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, premultipliedAlpha: true, vertexShader: base.vertexShader, fragmentShader: base.fragmentShader }); m.uniforms = this.u; m.defines = { ZONE: z }; return m; });
    this.mesh = new THREE.Mesh(g, this.mats[2]); this.mesh.frustumCulled = false; this.geo = g;
    this.scene = new THREE.Scene(); this.scene.add(this.mesh); this.scene.matrixWorldAutoUpdate = false;
  }
  // zone 0 밀림, 1 복도, 2 홀
  render(target, C, uDof, cam, t, hz) {
    const u = this.u, zone = t < 5.2 ? 0 : t < 12.9 ? 1 : 2, h = target.height, e = cam.matrixWorld.elements;
    u.tDepth.value = C.tDepth.value; u.uNF.value = C.uNF.value; u.uPx.value = C.uPx.value; u.uDof.value = uDof.value; u.uFoc.value = h / (2 * Math.tan(cam.fov * Math.PI / 360));
    if (zone === 2) { u.uWarm.value = 1 - 0.58 * sstep(15.4, 16.5, t); u.uO.value.set(TREASURE[0], TREASURE[1], TREASURE[2] + hz); u.uK.value.set(0, 0, 0, 0.0021); this.geo.instanceCount = Math.round(N * (1 - 0.55 * sstep(15.2, 16.4, t))); }
    else if (zone === 1) { u.uK.value.set(1.7, 1.5, 3.2, 0.0017); u.uO.value.set(0, 1.5, e[14] - 3.0); this.geo.instanceCount = 900; }
    else { u.uK.value.set(2.6, 1.9, 3.0, 0.0024); u.uO.value.set(e[12], 1.5, e[14] - 2.8); this.geo.instanceCount = 1500; }
    u.uFade.value = zone === 2 ? sstep(12.9, 13.5, t) : zone === 1 ? sstep(5.2, 5.9, t) * (1 - sstep(12.4, 12.86, t)) : 1; // 자리가 바뀔 때 갑자기 나타나거나 사라지지 않게
    this.mesh.material = this.mats[zone]; R.gl.setRenderTarget(target); R.gl.render(this.scene, cam);
  }
}
