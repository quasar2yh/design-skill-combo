import * as THREE from 'three';
import { STUDIO, RIDGE } from './glsl.js';
import { U } from './materials.js';

export const TABLE_R = 150;

// Backdrop: an unlit cyclorama with one soft pool of light. Also what the floor mirrors.
const BACKDROP = /* glsl */ `
uniform vec4 uBgA;      // glow direction xyz, tightness
uniform vec3 uBgC;      // glow radiance
uniform vec3 uBgBase;   // wall tone
vec3 backdrop(vec3 rd){
  float up = rd.y;
  float d = dot(rd, uBgA.xyz);
  float g = exp((d - 1.0)*uBgA.w);
  return uBgC*g + uBgBase*(0.35 + 0.65*smoothstep(-0.25, 0.35, up)*(1.0 - 0.7*smoothstep(0.2, 0.95, up)));
}`;

export function makeStage(q) {
  const S = {
    uPhi: { value: 0 }, uSt: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 1, 0)) },
    uPitch: { value: 1.7 }, uTheta: { value: 0.34 }, uLand: { value: 0.34 }, uF0: { value: 0.07 }, uS: { value: 0.05 },
    uWave: { value: new THREE.Vector4(0, 0.2, 0, 0) }, // a sound ripple: amplitude mm, wave number, phase, front radius
    // mirror image of the product, its strength, and the part of it the product fills
    uRefl: { value: null }, uReflK: { value: 1 }, uReflBox: { value: new THREE.Vector4(0, 0, 1, 1) }, uVP: { value: new THREE.Matrix4() }, uReflH: { value: 14 },
    uBgA: { value: new THREE.Vector4(0, 0, -1, 6) }, uBgC: { value: new THREE.Vector3() }, uBgBase: { value: new THREE.Vector3() },
    uCamI: { value: new THREE.Matrix4() },
  };
  const uniforms = { ...U, ...S };

  const floorMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms, defines: { K: q.floor, KN: q.floor > 6 ? 5 : 3 },
    vertexShader: /* glsl */ `
      out vec3 vP; out vec3 vN;
      void main(){ vec4 w = modelMatrix*vec4(position, 1.0); vP = w.xyz; vN = mat3(modelMatrix)*normal; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: /* glsl */ `
      precision highp float;
      in vec3 vP; in vec3 vN; out vec4 o;
      uniform vec3 uEye; uniform float uFloorK;
      uniform float uPhi, uPitch, uTheta, uLand, uF0, uS, uReflK, uReflH; uniform vec4 uSt[3]; uniform vec4 uWave;
      uniform sampler2D uRefl; uniform mat4 uVP; uniform vec4 uReflBox;
      ${STUDIO}${BACKDROP}${RIDGE}
      // raked lines: parallel flow parted by the "stones" that stand on the table
      float psi(vec2 p){
        float s = p.y;
        for (int i = 0; i < 3; i++) { vec2 d = p - uSt[i].xy; d.x *= 0.86; float a2 = uSt[i].z*uSt[i].z; s -= uSt[i].w*a2*d.y/max(dot(d, d), a2*0.3); }
        float wr = length(p - uSt[0].xy); s += uWave.x*sin(wr*uWave.y - uWave.z)*smoothstep(uWave.w, uWave.w - 45.0, wr)*smoothstep(uSt[0].z, uSt[0].z + 14.0, wr)*exp(-wr*0.008);
        return s/uPitch;
      }
      float turn(float u){ float v = max(abs(u) - uLand, 0.0)/(1.0 - uLand); return sign(u)*v*(1.6 - 0.6*v); }
      // one facet of a raked line, u = -1..1 from furrow to furrow
      vec3 facet(vec3 V, vec3 N0, vec3 G, float u, float th, float amp, float s, float lod, float h, inout float sum){
        float v = max(abs(u) - uLand, 0.0)/(1.0 - uLand), a = th*turn(u);
        vec3 n = N0*cos(a) + G*sin(a);
        float nv = dot(n, V); if (nv <= 0.0) return vec3(0.0);
        vec3 R = 2.0*nv*n - V; R.y = max(R.y, 0.02);
        // mirror image of the product, looked up where the tilted ridge sends the ray
        vec4 rf = vec4(0.0);
        if (uReflK > 0.0) {
          vec3 Q = vP + R*(uReflH/max(R.y, 0.10));
          vec4 cl = uVP*vec4(Q.x, -Q.y, Q.z, 1.0); vec2 uv = clamp(cl.xy/cl.w*0.5 + 0.5, 0.0, 1.0);
          if (all(greaterThan(uv, uReflBox.xy)) && all(lessThan(uv, uReflBox.zw))) rf = textureLod(uRefl, uv, lod)*uReflK;
        }
        vec3 li = backdrop(R);
        for (int i = 0; i < NL; i++) li += softbox(i, vP, R, s)*uLk[i];
        h *= nv; sum += h;
        return (li*(1.0 - rf.a) + rf.rgb)*((uF0 + (1.0 - uF0)*p5(1.0 - nv))*h*(1.0 - 0.5*amp*v*v*v));
      }
      void main(){
        vec3 V = normalize(uEye - vP), N0 = normalize(vN);
        float r = length(vP.xz);
        float cp = cos(uPhi), sp = sin(uPhi);
        vec2 q = vec2(cp*vP.x - sp*vP.z, sp*vP.x + cp*vP.z);
        float ph = psi(q), w = length(vec2(dFdx(ph), dFdy(ph)));
        const float e = 0.15;
        vec2 g = vec2(psi(q + vec2(e, 0)) - psi(q - vec2(e, 0)), psi(q + vec2(0, e)) - psi(q - vec2(0, e)))/(2.0*e);
        float gl = length(g); vec2 gq = g/max(gl, 1e-4);
        vec3 G = vec3(cp*gq.x + sp*gq.y, 0.0, -sp*gq.x + cp*gq.y);
        float amp = smoothstep(0.08, 0.6, gl*uPitch)*(1.0 - smoothstep(${(TABLE_R - 5.2).toFixed(1)}, ${(TABLE_R - 4.6).toFixed(1)}, r))*step(0.999, N0.y);
        for (int i = 0; i < 3; i++) { vec2 d = q - uSt[i].xy; d.x *= 0.86; amp *= mix(1.0, smoothstep(0.0, 2.2, length(d) - 0.98*uSt[i].z), uSt[i].w); } // the lines set in gently around each stone
        float th = uTheta*amp, T = windowOf(w), far = smoothstep(0.5, 0.8, T), sa = 1e-4, sb = 1e-4, lod = 1.0 + 1.6*min(T, 1.0)*min(amp, 1.0);
        vec3 c;
        if (amp < 0.01) { c = facet(V, N0, G, 0.0, 0.0, 0.0, uS, 1.0, 1.0, sa); c /= sa; }
        else {
          vec3 a = vec3(0.0), b = vec3(0.0);
          if (far < 1.0) {
            vec3 rest = vec3(0.0);
            for (int k = 0; k <= KN; k++) {
              float u = rest.x, d = rest.y, h = rest.z;
              if (k < KN) { float x = (float(k) + 0.5)/float(KN); vec2 m; h = sin(3.14159265*x); h *= h; u = fract(ph + (x - 0.5)*T)*2.0 - 1.0; d = T/float(KN); float f = split(u, d, m); if (f > 0.0) rest = vec3(m, h*f); h *= 1.0 - f; }
              if (h > 0.0) a += facet(V, N0, G, u, th, amp, length(vec2(uS, 1.2*th*(turn(u + d) - turn(u - d)))), lod, h, sa);
            }
          }
          if (far > 0.0) {
            float sf = length(vec2(uS, 2.6*th/float(K))); vec3 h = hann3(T);
            for (int k = 0; k < K; k++) { float u = (float(k) + 0.5)/float(K)*2.0 - 1.0; b += facet(V, N0, G, u, th, amp, sf, lod, lock(u, ph, h), sb); }
          }
          c = mix(a/sa, b/sb, far);
        }
        float l = max(c.r, max(c.g, c.b));
        o = vec4(c*min(1.0, 12.0/max(l, 1e-4)), 100.0*gl_FragCoord.w);
      }`,
  });
  const pr = [[0.001, 0], [TABLE_R - 0.9, 0], [TABLE_R - 0.55, -0.06], [TABLE_R - 0.2, -0.3], [TABLE_R, -0.8], [TABLE_R, -5], [TABLE_R - 1, -6]].map(([x, y]) => new THREE.Vector2(x, y));
  const table = new THREE.Mesh(new THREE.LatheGeometry(pr.reverse(), 256), floorMat);
  table.frustumCulled = false;

  const back = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 1, 3, -1, 1, -1, 3, 1]), 3)),
    new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, uniforms, depthWrite: false, depthFunc: THREE.LessEqualDepth,
      vertexShader: /* glsl */ `uniform mat4 uCamI; out vec3 vR;
        void main(){ vec4 a = uCamI*vec4(position.xy, 1.0, 1.0); vec4 b = uCamI*vec4(position.xy, -1.0, 1.0); vR = a.xyz/a.w - b.xyz/b.w; gl_Position = vec4(position.xy, 0.99999, 1.0); }`,
      fragmentShader: /* glsl */ `
        precision highp float; in vec3 vR; out vec4 o; uniform vec3 uEye; uniform float uFloorK;
        ${STUDIO}${BACKDROP}
        void main(){
          vec3 rd = normalize(vR), c = backdrop(rd);
          // studio floor under the turntable: barely there, catches the glow
          float below = smoothstep(0.0, -0.05, rd.y);
          if (below > 0.0 && uFloorK > 0.0) {
            vec3 m = vec3(rd.x, abs(rd.y), rd.z);
            c = mix(c, backdrop(m)*(0.10 + 0.6*p5(1.0 - m.y)), below);
          }
          o = vec4(c, 100.0/4000.0);
        }`,
    }));
  back.frustumCulled = false; back.renderOrder = 10;
  return { S, table, back };
}
