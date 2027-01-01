// 횃불 불꽃·불티. 모든 움직임은 시각 t 의 함수라서 되감거나 반복해도 같다.
import { AdditiveBlending, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial, Vector4 } from 'three';
import { rng } from './math.js';
import { COMMON, NT, U } from './shading.js';

/** x: 타오르는 정도 0..1, y: 점화 순간의 부풂, z: 바람에 눕는 정도, w: 난수 위상 */
export const flameState = { value: Array.from({ length: NT }, (_, i) => new Vector4(0, 0, 0, (i * 0.618) % 1)) };

const quads = (n, attr) => {
  const base = new PlaneGeometry(1, 1),
    g = new InstancedBufferGeometry();
  g.index = base.index;
  g.setAttribute('position', base.attributes.position);
  g.setAttribute('uv', base.attributes.uv);
  g.instanceCount = n;
  for (const [k, [a, s]] of Object.entries(attr)) g.setAttribute(k, new InstancedBufferAttribute(a, s));
  return g;
};

export function makeFlames() {
  const g = quads(NT, { aId: [new Float32Array(NT).map((_, i) => i), 1] });
  const m = new ShaderMaterial({
    name: 'flame',
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uTime: U.uTime, uTorchP: U.uTorchP, uFlame: flameState, tNoise2: U.tNoise2 },
    vertexShader: /* glsl */ `attribute float aId; uniform vec4 uTorchP[${NT}], uFlame[${NT}]; varying vec2 vUv; varying vec4 vF; varying float vI;
    void main(){ int i = int(aId + .5); vec4 f = uFlame[i]; vF = f; vI = aId; vUv = uv; vec3 c = uTorchP[i].xyz; vec3 v = normalize(vec3(cameraPosition.x - c.x, 0., cameraPosition.z - c.z)); vec3 r = vec3(v.z, 0., -v.x);
      vec2 s = vec2(.66, .92)*(.25 + .75*f.x + .45*f.y)*step(.004, f.x + f.y); vec3 p = c + r*(uv.x-.5)*s.x + vec3(0., (uv.y-.27)*s.y, 0.); p.z += f.z*uv.y*uv.y*.5; p += v*.04;
      gl_Position = projectionMatrix*viewMatrix*vec4(p, 1.); }`,
    fragmentShader: /* glsl */ `${COMMON} uniform float uTime; uniform sampler2D tNoise2; varying vec2 vUv; varying vec4 vF; varying float vI;
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return texture2D(tNoise2, (i+f+.5)/256.).x; }
    float fb(vec2 p){ return n(p)*.5+n(p*2.02+7.)*.27+n(p*4.1+3.)*.15+n(p*8.2)*.08; }
    void main(){ vec2 u = vec2(vUv.x-.5, vUv.y); float t = uTime*1.0 + vF.w*40.; float y = u.y; vec2 o = vec2(vI*17.3, vF.w*31.);
      float sway = (fb(vec2(y*1.7 - t*1.5, t*.55) + o) - .5)*.62*y; u.x += sway + (fb(vec2(u.x*5., y*3.4 - t*3.1)+o.yx) - .5)*.17*smoothstep(.06,.5,y);
      float w = .285*pow(smoothstep(.02,.2,y), .6)*pow(max(1.-smoothstep(.14,1.04,y), 0.), .78)+.001; float d = abs(u.x)/w;
      float tear = fb(vec2(u.x*7.+o.x, y*4.2 - t*3.6)); float tongues = fb(vec2(u.x*13.-o.y, y*6. - t*5.2));
      float body = smoothstep(1.05, .12, d + (tear-.47)*1.55*smoothstep(.12,.95,y) + (tongues-.5)*.9*smoothstep(.2,1.,y)); body *= smoothstep(.0,.09,y);
      float core = smoothstep(.80,.05, d*1.15 + y*.78 + (tear-.5)*.8); float heat = body*(.35 + .9*core);
      vec3 c = mix(vec3(1.,.105,.008), vec3(1.,.36,.05), smoothstep(.1,.55,heat)); c = mix(c, vec3(1.,.78,.36), smoothstep(.55,1.15,heat));
      float a = body*(1.5 + 8.5*core*core)*(.35+.65*vF.x + 1.1*vF.y); c += vec3(.08,.16,.5)*smoothstep(.14,.03,y)*.12;
      float halo = exp(-dot(vec2(u.x*3.4,(y-.34)*2.6), vec2(u.x*3.4,(y-.34)*2.6))*3.2)*.10; gl_FragColor = vec4(c*a + vec3(1.,.38,.09)*halo*vF.x*smoothstep(.5,.3,abs(vUv.x-.5))*smoothstep(1.,.8,vUv.y)*smoothstep(0.,.1,vUv.y), 1.); }`,
  });
  const mesh = new Mesh(g, m);
  mesh.frustumCulled = false;
  mesh.renderOrder = 20;
  return mesh;
}

/** 불티: 점화 때 터지는 것과 계속 피어오르는 것 */
export function makeSparks(igniteAt) {
  const PER = 70,
    R = rng(31),
    N = NT * PER,
    a = new Float32Array(N * 4),
    b = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const k = i % PER,
      burst = k < 44;
    a.set([Math.floor(i / PER), burst ? 1 : 0, R(), R()], i * 4);
    b.set([(R() - 0.5) * 2, R(), (R() - 0.5) * 2, R()], i * 4);
  }
  const g = quads(N, { aA: [a, 4], aB: [b, 4] });
  const m = new ShaderMaterial({
    name: 'sparks',
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uTime: U.uTime, uTorchP: U.uTorchP, uFlame: flameState, uIgnite: { value: igniteAt } },
    vertexShader: /* glsl */ `attribute vec4 aA, aB; uniform float uTime; uniform vec4 uTorchP[${NT}], uFlame[${NT}]; uniform float uIgnite[${NT}]; varying vec2 vUv; varying vec3 vC;
    void main(){ int i = int(aA.x + .5); vec3 o = uTorchP[i].xyz; float side = uTorchP[i].w; vUv = uv; float life, age; vec3 p, vel;
      if(aA.y > .5){ life = .55 + aA.z*1.15; age = uTime - uIgnite[i] - aA.w*.16; vel = vec3(aB.x*1.5 - side*1.1, .7 + aB.y*2.6, aB.z*1.9); p = o + vel*age*(1.-age*.22) + vec3(0., -1.9*age*age, 0.); }
      else { life = 1.1 + aA.z*1.4; age = mod(uTime + aA.w*life, life); vel = vec3(aB.x*.16 - side*.12, .55 + aB.y*.6, aB.z*.18); p = o + vel*age + vec3(sin(age*6.+aB.w*9.)*.05, .1, cos(age*5.+aB.w*7.)*.05)*(1.+age); if(uTime < uIgnite[i]+.3) age = -1.; }
      float k = age/life; float on = step(0., age)*step(k, 1.)*uFlame[i].x; float sz = (.0042 + .0052*aB.w)*(1.-k*.6)*on;
      vec4 c = viewMatrix*vec4(p, 1.); vec3 v2 = (viewMatrix*vec4(vel + vec3(0.,-3.8*max(age,0.)*aA.y,0.), 0.)).xyz; vec2 dir = normalize(v2.xy + 1e-4); vec2 q = (uv-.5); c.xy += (dir*q.y*(1.+length(v2.xy)*2.4*aA.y) + vec2(dir.y,-dir.x)*q.x)*sz*2.;
      vC = mix(vec3(1.,.48,.12)*15., vec3(1.,.14,.02)*3., k)*on; gl_Position = projectionMatrix*c; }`,
    fragmentShader:
      'varying vec2 vUv; varying vec3 vC; void main(){ float d = length(vUv-.5)*2.; gl_FragColor = vec4(vC*smoothstep(1.,.2,d), 1.); }',
  });
  const mesh = new Mesh(g, m);
  mesh.frustumCulled = false;
  mesh.renderOrder = 21;
  return mesh;
}
export { quads };
