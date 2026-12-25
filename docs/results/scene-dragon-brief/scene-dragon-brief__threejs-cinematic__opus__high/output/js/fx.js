// Particles, all positions are pure functions of trailer time: snow blast at take-off, drifting ice motes, breath vapour.
import * as THREE from 'three';
import { U, rng } from './core.js';
export const SOFT = { tDepth: { value: null }, uNF: { value: new THREE.Vector2(1, 1000) }, uRes: { value: new THREE.Vector2(1, 1) } };
const SOFT_GLSL = `uniform sampler2D tDepth; uniform vec2 uNF; uniform vec2 uRes;
float softZ(float z, float sz){ float d = texture(tDepth, gl_FragCoord.xy/uRes).r; if (d >= 0.999999) return 1.0;
  float zn = d*2.0-1.0; float sceneZ = 2.0*uNF.x*uNF.y/(uNF.y + uNF.x - zn*(uNF.y-uNF.x));
  return clamp((sceneZ - z)/max(0.6, z*0.02), 0.0, 1.0); }`;

function points(n, fill, uniforms, vtx, frag, blending = THREE.NormalBlending) {
  const g = new THREE.BufferGeometry();
  const seed = new Float32Array(n * 4); const r = rng(n * 7 + 3);
  for (let i = 0; i < n * 4; i++) seed[i] = r();
  if (fill) fill(seed);
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 4));
  const m = new THREE.ShaderMaterial({
    uniforms: Object.assign({ uT: { value: 0 }, uPx: { value: 800 } }, SOFT, uniforms, U), transparent: true, depthWrite: false, depthTest: false, blending, glslVersion: THREE.GLSL3,
    vertexShader: `precision highp float; in vec4 aSeed; uniform float uT; uniform float uPx; out float vA; out vec3 vC; out float vSz; out float vZ;\n${vtx.replace('gl_Position = projectionMatrix*mv;', 'gl_Position = projectionMatrix*mv; vZ = -mv.z;')}`,
    fragmentShader: `precision highp float; in float vA; in vec3 vC; in float vSz; in float vZ; out vec4 o;\n${SOFT_GLSL}\n${frag.replace('void main(){', 'void main(){ float soft = softZ(vZ, vSz); if (soft <= 0.0) discard;').replace(/o = vec4\(([^;]*)\);/, (m, x) => 'o = vec4(' + x + ')*soft;')}`,
  });
  // GLSL_COMMON's uniforms are declared again (fragment does not need them)
  m.vertexShader = m.vertexShader.replace('precision highp float;', 'precision highp float;\nuniform float uTime; uniform vec3 uSunDir; uniform vec3 uSunCol; uniform float uSunI; uniform float uSunVis; uniform float uSkyI; uniform float uDawn; uniform vec3 uCamPos; uniform float uHazeK;');
  const p = new THREE.Points(g, m); p.frustumCulled = false;
  return p;
}

export function buildFX(scene, summit) {
  // ---- snow blast from the downstroke at take-off ----
  const blast = points(2600, null, { uC: { value: new THREE.Vector3(summit.x, summit.y, summit.z) } }, /* glsl */`
    uniform vec3 uC;
    void main(){
      float born = 13.62 + aSeed.x*aSeed.x*1.6;
      float age = uT - born;
      float life = 2.2 + aSeed.y*2.0;
      if (age < 0.0 || age > life){ gl_Position = vec4(2.0,2.0,2.0,1.0); gl_PointSize = 0.0; vA = 0.0; return; }
      float a = aSeed.z*6.2832;
      vec3 dir = vec3(cos(a), 0.0, sin(a));
      float r0 = 1.5 + aSeed.w*8.0;
      float h2 = fract(aSeed.x*17.31 + aSeed.w*3.7);
      float sp = (5.0 + 10.0*aSeed.y)*(1.0 - 0.4*aSeed.x);
      float drag = 1.3;
      float d = sp*(1.0 - exp(-drag*age))/drag;
      float rise = (1.0 + 8.0*h2*h2)*(1.0 - exp(-1.1*age)) + 0.35*age;
      float rr = r0 + d;
      vec3 p = uC + dir*rr + vec3(0.0, 0.2 + rise - 0.55*max(rr - 13.0, 0.0), 0.0);
      p.x += 2.2*sin(age*1.3 + aSeed.z*20.0)*(0.3 + age*0.5); p.z += 2.2*cos(age*1.1 + aSeed.w*20.0)*(0.3 + age*0.5);
      p += vec3(-0.8, 0.0, 1.4)*age;   // breeze
      vec4 mv = viewMatrix*vec4(p, 1.0);
      gl_Position = projectionMatrix*mv;
      float size = 0.9 + 6.0*sqrt(age/life) + aSeed.w*2.0;
      gl_PointSize = clamp(size*uPx/(-mv.z), 1.0, 260.0);
      vSz = gl_PointSize;
      float fade = smoothstep(0.0, 0.25, age)*(1.0 - smoothstep(life*0.35, life, age));
      vec3 V = normalize(p - uCamPos);
      float fwd = pow(max(dot(V, uSunDir), 0.0), 6.0);
      vC = uSunCol*uSunI*uSunVis*(0.55 + 3.0*fwd) + vec3(0.42,0.48,0.62)*uSkyI*0.9;
      vA = fade*0.085;
    }`, /* glsl */`
    void main(){ vec2 q = gl_PointCoord*2.0-1.0; float r = dot(q,q); if (r > 1.0) discard; float a = exp(-r*3.0)*vA; o = vec4(vC*a, a); }`,
    THREE.CustomBlending);
  blast.material.blendSrc = THREE.OneFactor; blast.material.blendDst = THREE.OneMinusSrcAlphaFactor;
  scene.add(blast);

  // ---- ice motes glinting around the summit ----
  const motes = points(900, null, { uC: { value: new THREE.Vector3(summit.x, summit.y, summit.z) } }, /* glsl */`
    uniform vec3 uC;
    void main(){
      vec3 p = uC + (aSeed.xyz - 0.5)*vec3(120.0, 50.0, 120.0) + vec3(0.0, 14.0, 0.0);
      p += vec3(-1.2, 0.15, 0.7)*uT + vec3(sin(uT*0.7 + aSeed.w*30.0), sin(uT*0.5 + aSeed.x*20.0), cos(uT*0.6 + aSeed.y*25.0))*0.8;
      vec4 mv = viewMatrix*vec4(p, 1.0);
      gl_Position = projectionMatrix*mv;
      gl_PointSize = clamp(0.06*uPx/(-mv.z), 1.2, 5.0);
      vec3 V = normalize(p - uCamPos);
      float fwd = pow(max(dot(V, uSunDir), 0.0), 3.0);
      float tw = 0.5 + 0.5*sin(uT*(6.0 + 9.0*aSeed.w) + aSeed.z*40.0);
      vC = uSunCol*uSunI*uSunVis*(0.25 + 4.0*fwd)*tw*tw + vec3(0.1);
      vA = smoothstep(150.0, 3.0, -mv.z)*0.6;
    }`, /* glsl */`
    void main(){ vec2 q = gl_PointCoord*2.0-1.0; float r = dot(q,q); if (r > 1.0) discard; float a = (1.0 - r)*vA; o = vec4(vC*a, a); }`,
    THREE.AdditiveBlending);
  scene.add(motes);

  // ---- breath vapour from the nostrils ----
  const breath = points(500, null, { uNose: { value: new THREE.Vector3() }, uNoseDir: { value: new THREE.Vector3(0, 0, 1) } }, /* glsl */`
    uniform vec3 uNose; uniform vec3 uNoseDir;
    void main(){
      float born = 7.7 + aSeed.x*0.7;
      float age = uT - born; float life = 1.2 + aSeed.y*0.9;
      if (age < 0.0 || age > life){ gl_Position = vec4(2.0,2.0,2.0,1.0); gl_PointSize = 0.0; vA = 0.0; return; }
      vec3 side = normalize(cross(uNoseDir, vec3(0.0,1.0,0.0)));
      float sp = 1.3*(1.0 - 0.6*aSeed.z);
      vec3 p = uNose + side*(aSeed.w > 0.5 ? 0.15 : -0.15)
             + uNoseDir*sp*(1.0 - exp(-1.6*age))/1.6
             + vec3(0.0, 0.18*age, 0.0)
             + (vec3(aSeed.z, aSeed.w, aSeed.x) - 0.5)*age*0.9;
      vec4 mv = viewMatrix*vec4(p, 1.0);
      gl_Position = projectionMatrix*mv;
      gl_PointSize = clamp((0.12 + 0.9*age)*uPx/(-mv.z), 1.0, 400.0);
      vec3 V = normalize(p - uCamPos);
      float fwd = pow(max(dot(V, uSunDir), 0.0), 4.0);
      vC = uSunCol*uSunI*uSunVis*(0.35 + 2.5*fwd) + vec3(0.35,0.40,0.52)*uSkyI;
      vA = smoothstep(0.0, 0.2, age)*(1.0 - smoothstep(0.3*life, life, age))*0.055;
    }`, /* glsl */`
    void main(){ vec2 q = gl_PointCoord*2.0-1.0; float r = dot(q,q); if (r > 1.0) discard; float a = exp(-r*2.5)*vA; o = vec4(vC*a, a); }`,
    THREE.CustomBlending);
  breath.material.blendSrc = THREE.OneFactor; breath.material.blendDst = THREE.OneMinusSrcAlphaFactor;
  scene.add(breath);

  return {
    update(T, pxScale, D) {
      for (const p of [blast, motes, breath]) { p.material.uniforms.uT.value = T; p.material.uniforms.uPx.value = pxScale; }
      // nostril position from the head bone
      const hd = D.head; const n = new THREE.Vector3(0, 0.22, 3.25).applyMatrix4(hd.matrixWorld);
      const f = new THREE.Vector3(0, -0.15, 1).transformDirection(hd.matrixWorld);
      breath.material.uniforms.uNose.value.copy(n); breath.material.uniforms.uNoseDir.value.copy(f);
      breath.visible = T > 7.6 && T < 9.0; blast.visible = T > 13.5;
    },
  };
}
