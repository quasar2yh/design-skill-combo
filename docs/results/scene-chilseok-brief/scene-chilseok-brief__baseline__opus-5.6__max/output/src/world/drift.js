// 바람에 실려 오는 배롱나무 꽃잎과, 두 사람이 만나면 내리는 칠석우(별빛 비)
import { InstancedBufferGeometry, InstancedBufferAttribute, BufferAttribute, Mesh, ShaderMaterial, DoubleSide, AdditiveBlending, Group, Vector4 } from 'three';
import { U } from '../core/paint.js';
import { rng, TAU } from '../core/util.js';

function petals() {
  const r = rng(515), N = 300;
  const g = new InstancedBufferGeometry();
  g.instanceCount = N;
  // 끝이 살짝 갈라지고 가운데가 오목한 잎 한 장
  const p = [0, 0, 0.1], ix = [], n = 22;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU, y = -Math.cos(a) - 0.13 * Math.exp(-(((a - Math.PI) / 0.22) ** 2)), x = 0.60 * Math.sin(a) * (1 - 0.16 * Math.cos(a));
    p.push(x, 0.30 * x * x + 0.16 * y * y, y); if (i) ix.push(0, i, i + 1);
  }
  g.setAttribute('position', new BufferAttribute(Float32Array.from(p), 3)); g.setIndex(ix);
  const A = new Float32Array(N * 4), B = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    A.set([r(), r.range(1.2, 6.4), r.range(-4.5, 5.5), Math.floor(r.range(1, 4))], i * 4);
    B.set([r.range(0.026, 0.050), r(), r.range(4, 14), r()], i * 4);
  }
  g.setAttribute('iA', new InstancedBufferAttribute(A, 4)); g.setAttribute('iB', new InstancedBufferAttribute(B, 4));
  const m = new ShaderMaterial({
    side: DoubleSide, transparent: true, depthWrite: false, uniforms: { ...U, uAmt: { value: 1 }, uFace: { value: [new Vector4(), new Vector4()] } },
    vertexShader: /* glsl */ `
      attribute vec4 iA, iB; uniform float uLoop, uAmt; uniform vec4 uFace[2]; varying vec3 vC; varying float vA; varying vec2 vQ;
      mat3 rx(float a){ float c=cos(a),s=sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
      mat3 ry(float a){ float c=cos(a),s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
      void main(){
        float T = 6.2831853; vQ = position.xz;
        float life = fract(iA.x + uLoop*iA.w);
        vec3 c = vec3(mix(15.0,-13.0,life), iA.y + 1.4*(1.0-life) - 0.6*sin(life*T*1.5+iB.w*T)*0.6, iA.z);
        c.y += 0.35*sin(T*(life*4.0+iB.y)); c.z += 0.6*sin(T*(life*3.0+iB.w));
        float a = T*(uLoop*floor(iB.z) + iB.y), b = T*(uLoop*floor(iB.z*0.6+2.0) + iB.w);
        vec3 q = ry(b)*rx(a)*(position*iB.x);
        vec3 nn = normalize(ry(b)*rx(a)*vec3(0.0,1.0,0.0));
        vec4 v = viewMatrix*vec4(c+q,1.0);
        gl_Position = projectionMatrix*v;
        float k = 0.55 + 0.45*abs(dot(nn, normalize(vec3(-0.2,0.8,0.5))));
        vC = mix(vec3(0.82,0.20,0.36), vec3(0.95,0.52,0.62), iB.w)*k;
        vA = smoothstep(0.0,0.08,life)*smoothstep(1.0,0.88,life)*step(iB.w*0.999, uAmt)*smoothstep(1.1,2.1,-v.z);
        vec3 e = (viewMatrix*vec4(c,1.0)).xyz;
        for (int i = 0; i < 2; i++) {                                       // 두 사람의 얼굴 앞은 가리지 않는다
          vec3 h = (viewMatrix*vec4(uFace[i].xyz,1.0)).xyz;
          float d = length(e.xy*(h.z/min(e.z,-0.1)) - h.xy);                 // 얼굴 깊이에서 잰 거리
          vA *= 1.0 - uFace[i].w*smoothstep(-0.05,0.20,e.z-h.z)*smoothstep(0.54,0.36,d);
        }
      }`,
    fragmentShader: `varying vec3 vC; varying float vA; varying vec2 vQ; void main(){ if (vA < 0.01) discard; float r = clamp(vQ.y*0.5+0.5,0.0,1.0); vec3 c = mix(vC*vec3(1.10,1.35,1.25), vC*vec3(0.86,0.62,0.72), r) * (1.0-0.22*smoothstep(0.05,0.0,abs(vQ.x))); gl_FragColor = vec4(c, vA*0.95); }`,
  });
  const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 28;
  return mesh;
}

function rain() {
  const r = rng(77), N = 460;
  const g = new InstancedBufferGeometry();
  g.instanceCount = N;
  g.setAttribute('position', new BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const A = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) A.set([r.range(-15, 15), r(), r.range(-11, 8.5), r()], i * 4);
  g.setAttribute('iA', new InstancedBufferAttribute(A, 4));
  const m = new ShaderMaterial({
    side: DoubleSide, transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...U, uAmt: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute vec4 iA; uniform float uLoop, uAmt; uniform vec2 uRes; varying vec2 vQ; varying float vA;
      void main(){
        float life = fract(iA.y + uLoop*(9.0+floor(iA.w*4.0)));
        vec3 c = vec3(iA.x - life*0.5, mix(11.0,-4.6,life), iA.z);
        vec3 dir = normalize(vec3(0.035,1.0,0.0));
        vec4 a = viewMatrix*vec4(c,1.0), b = viewMatrix*vec4(c+dir*(0.55+0.65*iA.w),1.0);
        vec2 d = normalize((b.xy-a.xy)+1e-5); vec2 nn = vec2(-d.y,d.x);
        float w = max(0.0040, 0.95*(-a.z)/(projectionMatrix[1][1]*uRes.y*0.5));
        vec4 v = mix(a,b,position.y); v.xy += nn*position.x*w;
        gl_Position = projectionMatrix*v;
        vQ = position.xy;
        vA = uAmt*(0.35+0.65*iA.w)*smoothstep(0.0,0.06,life)*smoothstep(1.0,0.80,life)*smoothstep(1.8,4.8,-a.z);
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vQ; varying float vA;
      void main(){                                                 // 아래 끝이 밝고 위로 스러지는 은실 한 가닥
        float y = clamp(vQ.y,0.0,1.0), a = clamp(1.0-vQ.x*vQ.x,0.0,1.0)*pow(1.0-y,1.7)*vA;
        gl_FragColor = vec4(vec3(0.56,0.72,1.0)*a*0.58 + vec3(1.0,0.90,0.72)*a*smoothstep(0.07,0.0,y)*0.55, 1.0);
      }`,
  });
  const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 34;
  return mesh;
}

export function createDrift() {
  const g = new Group(), p = petals(), w = rain();
  g.add(p, w);
  return { group: g, face(i, on, x, y, z) { p.material.uniforms.uFace.value[i].set(x, y, z, on ? 1 : 0); }, petal(v) { p.material.uniforms.uAmt.value = v; p.visible = v > 0; }, rain(v) { w.material.uniforms.uAmt.value = v; w.visible = v > 0.002; } };
}
