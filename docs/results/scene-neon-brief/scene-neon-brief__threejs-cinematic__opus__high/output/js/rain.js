// Rain streaks lit by the light pool, and steam plumes. Both are pure functions of trailer time.
import * as THREE from 'three';
import { U, GLSL_NOISE, ATMO_U, rng } from './util.js';

const LIGHTING = /* glsl */`
vec3 poolLight(vec3 p, float k){
  vec3 L = vec3(0.0);
  for (int i=0;i<NL;i++){ vec3 d = uLP[i]-p; L += uLC[i]/(dot(d,d)+0.6); }
  vec3 v = p - uSpotP; float d2 = dot(v,v);
  L += uSpotC * smoothstep(uSpotCos.x, uSpotCos.y, dot(v, uSpotD)*inversesqrt(d2+1e-4)) / (d2+1.0);
  return L*k;
}`;

export class Rain {
  constructor(scene, count = 22000) {
    const R = rng(99);
    const geo = new THREE.InstancedBufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    const seed = new Float32Array(count * 4);
    for (let i = 0; i < count * 4; i++) seed[i] = R();
    geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 4));
    geo.instanceCount = count;
    this.uniforms = {
      ...U,
      uCam: { value: new THREE.Vector3() }, uFwd: { value: new THREE.Vector3(0, 0, -1) },
      uBox: { value: new THREE.Vector3(18, 26, 46) }, uWind: { value: new THREE.Vector2(0.9, 0.5) },
      uPix: { value: 0.001 }, uK: { value: 1.0 },
    };
    this.mat = new THREE.ShaderMaterial({
      uniforms: this.uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: ATMO_U + LIGHTING + /* glsl */`
        attribute vec4 aSeed;
        uniform vec3 uCam; uniform vec3 uFwd; uniform float uT; uniform vec3 uBox; uniform vec2 uWind; uniform float uPix;
        varying float vA; varying vec3 vCol; varying vec2 vQ; varying vec3 vWPos;
        void main(){
          float spd = 8.0 + 3.5*aSeed.w;
          vec3 vel = vec3(uWind.x, -spd, uWind.y);
          vec3 c = uCam + uFwd*(uBox.z*0.40); c.y = uCam.y + uBox.y*0.22;
          vec3 p = aSeed.xyz*uBox + vel*uT;
          p = c + mod(p - c + uBox*0.5, uBox) - uBox*0.5;
          vec3 axis = normalize(vel);
          float len = 0.38 + 0.3*aSeed.w;
          vec3 toCam = uCam - p; float dist = length(toCam);
          vec3 side = normalize(cross(axis, toCam/dist));
          float w = max(0.004, dist*uPix*1.15);
          float nearB = smoothstep(0.5, 3.0, dist);
          w *= mix(3.0, 1.0, nearB);
          vec3 wp = p + side*position.x*w + axis*(position.y - 0.5)*len;
          vQ = position.xy;
          vCol = vec3(0.016,0.019,0.028) + poolLight(p, 0.22);
          vA = (0.004/w) * mix(0.35, 1.0, nearB) * step(0.0, p.y) * (1.0 - smoothstep(26.0, 42.0, dist)) * (0.6 + 0.8*fract(aSeed.w*7.13));
          vWPos = wp;
          gl_Position = projectionMatrix*viewMatrix*vec4(wp,1.0);
        }`,
      fragmentShader: /* glsl */`
        uniform float uK;
        varying float vA; varying vec3 vCol; varying vec2 vQ; varying vec3 vWPos;
        void main(){
          float a = vA * (1.0 - abs(vQ.x*2.0)) * sin(vQ.y*3.14159) * uK;
          float d = length(vWPos - cameraPosition);
          gl_FragColor = vec4(vCol*a*exp(-d*0.025), 1.0);
        }`,
    });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 5;
    scene.add(this.mesh);
  }
  update(camera, pxAngle) {
    this.uniforms.uCam.value.copy(camera.position);
    camera.getWorldDirection(this.uniforms.uFwd.value);
    this.uniforms.uPix.value = pxAngle;
  }
}

export class Steam {
  constructor(scene, emitters, perEmitter = 70) {
    const R = rng(7);
    const n = emitters.length * perEmitter;
    const geo = new THREE.InstancedBufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    const o = new Float32Array(n * 4), d = new Float32Array(n * 4);
    let k = 0;
    for (const e of emitters) for (let i = 0; i < perEmitter; i++, k++) {
      o.set([e.p.x, e.p.y, e.p.z, R()], k * 4);
      d.set([e.dir.x, e.dir.y, e.dir.z, R()], k * 4);
    }
    geo.setAttribute('aO', new THREE.InstancedBufferAttribute(o, 4));
    geo.setAttribute('aD', new THREE.InstancedBufferAttribute(d, 4));
    geo.instanceCount = n;
    this.mat = new THREE.ShaderMaterial({
      uniforms: { ...U }, transparent: true, depthWrite: false,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: ATMO_U + LIGHTING + /* glsl */`
        attribute vec4 aO; attribute vec4 aD;
        uniform float uT;
        varying vec2 vQ; varying float vA; varying vec3 vCol; varying float vSeed; varying vec3 vWPos;
        void main(){
          float life = 4.5 + aD.w*2.0;
          float ph = fract(uT/life + aO.w);
          vec3 dir = normalize(aD.xyz);
          vec3 p = aO.xyz + dir*(ph*3.6) + vec3(sin(ph*5.0+aO.w*30.0), 0.0, cos(ph*4.0+aO.w*20.0))*0.35*ph + vec3(0.6,0.0,0.3)*ph*ph;
          float size = 0.35 + ph*2.2;
          vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
          vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
          float rot = aO.w*6.28 + ph*0.8; float cr = cos(rot), sr = sin(rot);
          vec2 q = vec2(cr*position.x - sr*position.y, sr*position.x + cr*position.y);
          vec3 wp = p + (right*q.x + up*q.y)*size;
          vQ = position.xy + 0.5; vSeed = aO.w;
          vA = smoothstep(0.0, 0.12, ph)*(1.0-ph)*(1.0-ph)*0.42;
          vCol = vec3(0.02,0.024,0.034) + poolLight(p, 0.16);
          vWPos = wp;
          gl_Position = projectionMatrix*viewMatrix*vec4(wp,1.0);
        }`,
      fragmentShader: GLSL_NOISE + /* glsl */`
        uniform float uT;
        varying vec2 vQ; varying float vA; varying vec3 vCol; varying float vSeed; varying vec3 vWPos;
        void main(){
          float r = length(vQ - 0.5);
          float n = fbm3(vQ*3.0 + vSeed*17.0 + vec2(0.0, -uT*0.25));
          float a = smoothstep(0.5, 0.05, r) * smoothstep(0.25, 0.75, n) * vA;
          float d = length(vWPos - cameraPosition);
          a *= smoothstep(0.3, 1.2, d);
          gl_FragColor = vec4(vCol*a, a);
        }`,
    });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 4;
    scene.add(this.mesh);
  }
}
