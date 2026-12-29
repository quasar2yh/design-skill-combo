// Dragon geometry + materials. One skinned mesh (body, head, horns, claws...) and one live membrane mesh.
import * as THREE from 'three';
import { uni, mat, pass, target, HASH } from '../gl.js';
import { SKY, HAZE, SHADOW, LIGHT } from '../shade.js';
import { NB, NS, HEAD_Z, bodyAt } from './rig.js';
import { solve, writeBones, writeMembranes, membraneTopology, MEMB_VERTS } from './pose.js';
import { perform } from './acting.js';

uni('uFrost', 0);        // snow and rime lying on the dragon
uni('uCU', 0);           // 1 while the close-up set replaces the face
uni('uFade', 1);         // dissolve (only used while the film loops)
uni('uFrame', 0); uni('uSnowC', new THREE.Vector3(.62, .68, .80));

// ---------- tileable relief maps, drawn once: overlapping scales and pebbled hide ----------
export function makeHide(renderer, quad, size = 1024) {
  const opt = { type: THREE.UnsignedByteType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter };
  const mk = () => { const t = target(size, size, opt); t.texture.wrapS = t.texture.wrapT = THREE.RepeatWrapping; t.texture.minFilter = THREE.LinearMipmapLinearFilter; t.texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return t; };
  const scales = mk(), hide = mk();
  const enc = /* glsl */`out vec4 o; void main(){ float e = 1.0/${size}.0; vec2 a = H(vUv), b = H(vUv + vec2(e, 0.0)), c = H(vUv + vec2(0.0, e)); vec2 g = clamp(vec2(a.x - b.x, a.x - c.x)*K, -1.0, 1.0); o = vec4(g*0.5 + 0.5, a.x, a.y); }`;
  // u across, v towards the tail; each row overlaps the next one like roof tiles
  const s = pass(/* glsl */`${HASH} const float N = 8.0, LEN = 1.62; const float K = 13.0;
    float wid(float t){ return 0.585*pow(max(1.0 - pow(t, 3.2), 0.0), 0.62); }
    vec2 H(vec2 uv){ vec2 p = uv*N; float r0 = floor(p.y);
      for (int k = 1; k >= 0; k--){ float r = r0 - float(k), t = (p.y - r)/LEN; if (t >= 1.0) continue; float off = 0.5*mod(r + 16.0, 2.0), c = floor(p.x - off + 0.5) + off, du = p.x - c, w = wid(t);
        if (abs(du) < w || k == 0){ float id = h21(vec2(mod(c + 0.25 + 32.0, N), mod(r + 32.0, N))), x = du/max(w, 0.05); float edge = 1.0 - smoothstep(0.60, 1.0, abs(x)); float tip = 1.0 - smoothstep(0.80, 1.0, t);
          float h = 0.30 + 0.42*t - 0.20*x*x + 0.13*exp(-du*du*150.0)*(1.0 - t*0.6) + (id - 0.5)*0.10; h -= 0.22*(1.0 - min(edge + 0.25, 1.0)) + 0.18*(1.0 - tip)*step(0.8, t); h += 0.018*sin(du*46.0 + id*9.0)*tip; return vec2(h, id); } }
      return vec2(0.2, 0.5); } ${enc}`);
  quad.draw(s, scales); s.dispose();
  const p = pass(/* glsl */`${HASH} const float N = 13.0; const float K = 9.0;
    vec2 H(vec2 uv){ vec2 p = uv*N, i = floor(p), f = p - i; float a = 9.0, b = 9.0, id = 0.0;
      for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++){ vec2 g = vec2(x, y), c = mod(i + g + N, N), q = g + 0.12 + 0.76*h22(c + 3.1) - f; float d = dot(q, q); if (d < a){ b = a; a = d; id = h21(c + 9.7); } else if (d < b) b = d; }
      a = sqrt(a); b = sqrt(b); float e = smoothstep(0.02, 0.26, b - a); return vec2(0.16 + 0.62*e*(1.0 - 0.55*a*a) + (id - 0.5)*0.14, id); } ${enc}`);
  quad.draw(p, hide); p.dispose();
  uni('tScale').value = scales.texture; uni('tHide').value = hide.texture;
}

const SKIN_VS = /* glsl */`
in vec3 position; uniform highp sampler2D uBones;
mat4 boneM(uint i){ int k = int(i)*3; vec4 a = texelFetch(uBones, ivec2(k, 0), 0), b = texelFetch(uBones, ivec2(k + 1, 0), 0), c = texelFetch(uBones, ivec2(k + 2, 0), 0); return transpose(mat4(a, b, c, vec4(0.0, 0.0, 0.0, 1.0))); }
in uvec4 aSI; in vec4 aSW;
mat4 skinM(){ mat4 m = boneM(aSI.x)*aSW.x; if (aSW.y > 0.0) m += boneM(aSI.y)*aSW.y; if (aSW.z > 0.0) m += boneM(aSI.z)*aSW.z; if (aSW.w > 0.0) m += boneM(aSI.w)*aSW.w; return m; }
`;
const BODY_FS = /* glsl */`
centroid in vec3 vP, vR, vNr; centroid in vec4 vA; centroid in vec3 vU; centroid in mat3 vM; flat in int vMat; out vec4 o;
uniform vec3 cameraPosition; uniform sampler2D tScale, tHide, tN2; uniform sampler3D tN3; uniform float uFrost, uFade, uFrame, uPupil, uEyeLit, uCU; uniform vec3 uSnowC;
${HASH}${SKY}${HAZE}${SHADOW}${LIGHT}
vec3 hideTri(vec3 p, vec3 n, float k, out float h, out float id){     // pebbled relief projected along the three axes of rest space
  vec3 w = pow(abs(n), vec3(4.0)); w /= w.x + w.y + w.z; vec4 a = texture(tHide, p.zy*k), b = texture(tHide, p.xz*k + 0.37), c = texture(tHide, p.xy*k + 0.71);
  h = a.z*w.x + b.z*w.y + c.z*w.z; id = w.x > 0.5 ? a.w : w.y > 0.5 ? b.w : c.w;
  vec2 ga = a.xy*2.0 - 1.0, gb = b.xy*2.0 - 1.0, gc = c.xy*2.0 - 1.0; return vec3(0.0, ga.y, ga.x)*w.x + vec3(gb.x, 0.0, gb.y)*w.y + vec3(gc.x, gc.y, 0.0)*w.z; }
void main(){
  if (uFade < 0.999 && ign(gl_FragCoord.xy + 5.588238*mod(uFrame, 64.0)) >= uFade) discard;               // a new pattern every frame: reads as a dissolve
  if (uCU > 0.5){ if (vR.z < 7.5) discard; if (vR.x > 0.0){ vec2 q = vec2(vR.z - 12.4, vR.y); if (vMat == 7 || (vMat == 1 && q.x > 0.50 && q.x < 2.50 && q.y > -0.06 && q.y < 0.90 && (vNr.x > 0.16 || (q.x > 1.02 && q.x < 2.05 && q.y > 0.27 && q.y < 0.76)))) discard; } }      // shot 2: the dense face takes over
  vec3 V = normalize(cameraPosition - vP), Nr = nrm(vNr + 1e-6); float ao = vA.x, cav = vA.y, par = vA.w; bool body = vMat == 0, headM = vMat == 1;
  vec3 g = vec3(0.0), alb; float rough = 0.5, f0 = 0.045, cavity = 1.0, trans = 0.0; float n1 = textureLod(tN3, vR*0.09, 0.0).b, n2 = texture(tN3, vR*0.31).r;
  if (body || headM){
    float th = vU.x/14.0*3.14159, limb = vU.z; if (headM) limb = 1.0;
    // plates across the throat, chest and belly
    float belly = body ? smoothstep(2.18, 2.42, th + (n1 - 0.5)*0.15)*(1.0 - limb) : 0.0;
    vec3 tu = normalize(vec3(sign(vR.x)*cos(th), -sin(th), 0.0)), tv = vec3(0.0, 0.0, -1.0);
    vec4 s = texture(tScale, vU.xy/8.0); float hh, id2; vec3 pg = hideTri(vR, Nr, headM ? 0.42 : 0.30, hh, id2);
    float h = mix(s.z, hh, limb), id = mix(s.w, id2, step(0.5, limb));
    g = (tu*(s.x*2.0 - 1.0) + tv*(s.y*2.0 - 1.0))*(1.0 - limb)*(1.0 - belly)*0.95 + pg*limb*(headM ? 0.55 : 0.75);
    float h3, i3; g += hideTri(vR, Nr, 1.35, h3, i3)*0.22;                                                   // fine grain inside every scale
    if (belly > 0.0){ float q = vU.y*0.44, f = fract(q), e = smoothstep(0.0, 0.10, f)*smoothstep(1.0, 0.90, f); g += belly*tv*(0.42*(f - 0.5) - 0.9*(1.0 - smoothstep(0.0, 0.08, f)) + 0.6*smoothstep(0.93, 1.0, f)); h = mix(h, 0.30 + 0.5*e, belly); id = mix(id, h11(floor(q)), belly); }
    cavity = smoothstep(0.12, 0.62, h);
    vec3 back = vec3(0.020, 0.024, 0.036), flank = vec3(0.070, 0.055, 0.045), under = vec3(0.270, 0.195, 0.125);
    float sd = headM ? clamp(1.35 - (vR.y + 0.35)*0.95, 0.0, 1.6) : th;
    alb = mix(back, flank, smoothstep(0.25, 1.55, sd + (n1 - 0.5)*1.1)); alb = mix(alb, under, max(belly, headM ? smoothstep(1.25, 1.6, sd)*0.55 : 0.0));
    alb *= 0.62 + 0.76*id; alb = mix(alb, alb*vec3(1.25, 0.92, 0.70), smoothstep(0.35, 0.75, n2)*0.5);
    alb = mix(alb, vec3(0.200, 0.158, 0.112), smoothstep(0.62, 0.92, h)*0.28 + smoothstep(0.56, 0.80, cav)*0.40);      // worn, paler edges
    alb *= mix(0.32, 1.0, cavity)*mix(0.55, 1.0, smoothstep(0.18, 0.50, cav)); rough = mix(0.62, 0.36, cavity) + 0.10*id + belly*0.08; f0 = 0.050;
  } else if (vMat == 2){ alb = mix(vec3(0.20, 0.030, 0.026), vec3(0.32, 0.070, 0.055), n2); rough = 0.30; ao = max(ao, 0.42); trans = 0.16; }
  else if (vMat == 3){ float r = 0.5 + 0.5*sin(par*150.0 + n2*5.0); alb = mix(vec3(0.040, 0.033, 0.030), vec3(0.42, 0.34, 0.235), smoothstep(0.10, 0.95, par + (n1 - 0.5)*0.25)); alb *= 0.72 + 0.4*r*(1.0 - par); alb *= 0.7 + 0.6*texture(tN2, vec2(par*0.6, atan(vNr.y, vNr.x)*0.4)).r; rough = 0.44; f0 = 0.05; }
  else if (vMat == 4){ alb = mix(vec3(0.62, 0.52, 0.36), vec3(0.75, 0.70, 0.58), par)*mix(0.45, 1.0, smoothstep(0.0, 0.3, par)); rough = 0.25; }
  else if (vMat == 5){ alb = vec3(0.070, 0.045, 0.038)*(0.7 + 0.7*n2); rough = 0.48; float a, b; g = hideTri(vR, Nr, 0.8, a, b)*0.5; alb *= 0.5 + a; }
  else if (vMat == 6){ float rib = vA.y; alb = mix(vec3(0.16, 0.050, 0.035), vec3(0.10, 0.035, 0.03), par)*(0.6 + 0.8*n2); trans = 0.55*mix(0.45, 1.0, rib)*mix(0.7, 1.0, par); rough = 0.5; }
  else if (vMat == 7){                                                      // eye: slit pupil in an amber iris
    vec3 q = vR - vec3(sign(vR.x)*0.515, 0.53, ${(HEAD_Z + 1.46).toFixed(3)}); vec2 e = q.zy/0.205; float r = length(e), slit = abs(e.x)/mix(0.05, 0.30, uPupil) + abs(e.y)*1.15; float fib = texture(tN2, vec2(atan(e.y, e.x)*0.9, r*0.22)).a;
    alb = mix(vec3(0.95, 0.36, 0.05), vec3(0.55, 0.13, 0.02), smoothstep(0.25, 0.85, r))*(0.55 + 0.7*fib); alb *= smoothstep(0.80, 1.12, slit); alb = mix(alb, vec3(0.02), smoothstep(0.78, 0.92, r)); rough = 0.10; f0 = 0.06; trans = -1.0; }
  else { alb = vec3(0.020, 0.018, 0.018)*(1.0 + par*2.0); rough = 0.24; f0 = 0.055; }
  vec3 N = nrm(vM*nrm(Nr + g)); if (dot(N, V) < 0.0 && vMat == 6) N = -N; vec3 Ng = nrm(vM*Nr); if (vMat == 6 && dot(Ng, V) < 0.0) Ng = -Ng;
  // snow that settled on it during the long sleep
  if (uFrost > 0.0 && vMat != 7){ float up = Ng.y*0.80 + N.y*0.28, nn = (n1 - 0.5)*0.9 + (texture(tN3, vR*0.75).g - 0.4)*0.55; float s = smoothstep(0.50, 0.74, up + nn + uFrost*0.52 - 0.42)*step(0.01, uFrost); s *= mix(1.0, 0.75, cavity*0.5);
    float rime = smoothstep(0.55, 0.95, 1.0 - cavity + nn*0.4)*uFrost*0.55; float w = max(s, rime); alb = mix(alb, uSnowC, w); rough = mix(rough, 0.82, w); f0 = mix(f0, 0.03, w); N = normalize(mix(N, normalize(Ng + (N - Ng)*0.35), s)); ao = mix(ao, max(ao, 0.7), s); trans *= 1.0 - w; }
  rough = calm(rough, N); float sh = sunShadow(vP, Ng, 1.6), occ = ao*mix(0.45, 1.0, cavity);
  vec3 c = surface(vP, N, V, alb, rough, f0, occ, sh*mix(0.6, 1.0, cavity), 1.0);
  trans = trans > 0.0 ? trans*(1.0 - uFrost) : trans; if (trans > 0.0){ float back = max(-dot(N, uLitD), 0.0), fwd = pow(max(dot(-V, uLitD), 0.0), 5.0); float s2 = sunShadow(vP + uLitD*0.35, -N, 1.6); c += uSunCol*vec3(0.95, 0.26, 0.055)*trans*(back*0.8 + fwd*0.9 + 0.12)*s2; }
  if (trans < 0.0) c += alb*uEyeLit;
  o = vec4(hdrClamp(applyHaze(c, vP, cameraPosition)), 1.0);
}`;

const MEMB_FS = /* glsl */`
in vec3 vP, vN; in vec4 vUV4; out vec4 o; uniform vec3 cameraPosition; uniform sampler2D tN2; uniform sampler3D tN3; uniform float uFrost, uFade, uFrame; uniform vec3 uSnowC;
${HASH}${SKY}${HAZE}${SHADOW}${LIGHT}
void main(){
  if (uFade < 0.999 && ign(gl_FragCoord.xy + 5.588238*mod(uFrame, 64.0)) >= uFade) discard;
  float a = vUV4.x, b = vUV4.y, p = floor(vUV4.z + 0.5), sd = vUV4.w; vec2 q = vec2(a + p*1.37 + sd*0.53, b);
  // old wounds: nicks and small tears along the trailing edge
  float tear = texture(tN2, vec2(q.x*0.85, 0.3 + p*0.17 + sd*0.41)).a, lim = 1.0 - 0.10*smoothstep(0.55, 0.95, tear)*step(p, 3.5) - 0.012; if (p < 3.5 && b > lim) discard;
  vec3 V = normalize(cameraPosition - vP), N = nrm(vN + 1e-6); if (dot(N, V) < 0.0) N = -N;
  float web = texture(tN2, vec2(q.x*0.34 + b*0.10, b*0.62)).a, fine = texture(tN2, vec2(q.x*1.10, b*2.1) + 0.31).a; float fold = texture(tN2, vec2(q.x*0.9, b*0.16)).r - 0.5;
  float vein = smoothstep(0.72, 0.98, web)*0.75 + smoothstep(0.78, 1.0, fine)*0.35;
  N = nrm(N + (texture(tN2, vec2(q.x*1.7, b*0.45)).r - 0.5)*0.55*nrm(cross(N, dFdx(vP) + 1e-6)));
  float bone = p < 3.5 ? min(a, 1.0 - a) : 1.0 - a, thick = 0.55 + 1.5*exp(-bone*13.0) + 0.9*exp(-b*7.0) + vein*0.95 + fold*0.5; thick *= mix(1.0, 0.80, b);
  vec3 alb = mix(vec3(0.105, 0.042, 0.034), vec3(0.155, 0.070, 0.050), texture(tN3, vec3(q*0.7, 0.3)).r)*(1.0 - vein*0.45); float rough = 0.46;
  if (uFrost > 0.0){ float w = smoothstep(0.55, 0.80, abs(vN.y) + (texture(tN3, vP*0.11).b - 0.5)*1.1 + uFrost*0.35 - 0.30)*step(0.0, dot(vN, N)*sign(vN.y))*min(uFrost*1.3, 1.0); alb = mix(alb, uSnowC, w); rough = mix(rough, 0.85, w); thick += w*4.0; }
  float sh = sunShadow(vP + uLitD*0.12, N, 1.8);
  vec3 c = surface(vP, N, V, alb, rough, 0.045, 0.85, sh, 0.55);
  // sunlight carried through the skin: redder where it is thicker, darker along the veins
  float back = max(-dot(N, uLitD), 0.0), fwd = pow(max(dot(-V, uLitD), 0.0), 6.0); vec3 tint = exp(-vec3(0.16, 1.05, 2.45)*thick)*vec3(1.15, 1.0, 0.85); float s2 = sunShadow(vP + uLitD*0.45, -N, 2.2);
  float awake = pow(1.0 - uFrost, 1.3); c += uSunCol*tint*(back*0.95 + fwd*0.60 + 0.03)*s2*awake; c += envLight(-V, 0.9)*tint*0.22*awake;                   // and the bright sky behind it
  o = vec4(hdrClamp(applyHaze(c, vP, cameraPosition)), 1.0);
}`;

export class Dragon {
  constructor(pack, scene, shadowScene) {
    const nv = pack.pos.length / 3, U3 = new Float32Array(nv * 3), N = 28;
    // lattice coordinates for the scales: |angle| around the body and arc length measured in scale lengths
    const Z0 = -21, ZN = 700, acc = new Float32Array(ZN + 1); for (let i = 1; i <= ZN; i++) { const z = Z0 + (i - .5) * .05, b = bodyAt(z), per = Math.PI * (3 * (b[1] + (b[2] + b[3]) / 2) - Math.sqrt((3 * b[1] + (b[2] + b[3]) / 2) * (b[1] + 1.5 * (b[2] + b[3])))); acc[i] = acc[i - 1] + .05 / (Math.max(per / N, .05) * 1.12); }
    for (let i = 0; i < nv; i++) { const x = pack.pos[i * 3], y = pack.pos[i * 3 + 1], z = pack.pos[i * 3 + 2], b = bodyAt(z), th = Math.atan2(Math.abs(x) / b[1], y / (y > 0 ? b[2] : b[3])), f = Math.min(Math.max((z - Z0) / .05, 0), ZN - .001), k = Math.floor(f);
      let limb = 0; for (let j = 0; j < 4; j++) if (pack.si[i * 4 + j] >= NS + 2) limb += pack.sw[i * 4 + j] / 255; U3[i * 3] = th / Math.PI * N / 2; U3[i * 3 + 1] = -(acc[k] + (acc[k + 1] - acc[k]) * (f - k)); U3[i * 3 + 2] = Math.min(1, limb * 1.4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pack.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(pack.nor, 3)); g.setAttribute('aA', new THREE.BufferAttribute(pack.a, 4, true)); g.setAttribute('aU', new THREE.BufferAttribute(U3, 3));
    const si = new THREE.BufferAttribute(pack.si, 4); si.gpuType = THREE.IntType; g.setAttribute('aSI', si); g.setAttribute('aSW', new THREE.BufferAttribute(pack.sw, 4, true)); g.setIndex(new THREE.BufferAttribute(pack.idx, 1));
    this.bones = new Float32Array(NB * 12); this.tex = new THREE.DataTexture(this.bones, NB * 3, 1, THREE.RGBAFormat, THREE.FloatType); this.tex.needsUpdate = true; uni('uBones').value = this.tex; uni('uPupil', .5); uni('uEyeLit', .5);
    const m = mat(/* glsl */`${SKIN_VS} in vec3 normal; in vec4 aA; in vec3 aU; uniform mat4 projectionMatrix, viewMatrix; centroid out vec3 vP, vR, vNr, vU; centroid out vec4 vA; centroid out mat3 vM; flat out int vMat;
      void main(){ mat4 M = skinM(); vec4 p = M*vec4(position, 1.0); vP = p.xyz; vR = position; vNr = normal; vA = aA; vMat = int(aA.z*255.0 + 0.5); vU = aU; vM = mat3(M); gl_Position = projectionMatrix*viewMatrix*p; }`, BODY_FS, {}, { side: THREE.DoubleSide });
    this.body = new THREE.Mesh(g, m); this.body.frustumCulled = false; this.body.renderOrder = -10; scene.add(this.body);
    const topo = membraneTopology(); this.mp = new Float32Array(MEMB_VERTS * 3); this.mn = new Float32Array(MEMB_VERTS * 3);
    const mg = this.mg = new THREE.BufferGeometry(); for (const [n, a] of [['position', this.mp], ['normal', this.mn]]) { const A = new THREE.BufferAttribute(a, 3); A.setUsage(THREE.DynamicDrawUsage); mg.setAttribute(n, A); } mg.setAttribute('aUV4', new THREE.BufferAttribute(topo.uv, 4)); mg.setIndex(new THREE.BufferAttribute(topo.idx, 1));
    this.memb = new THREE.Mesh(mg, mat(/* glsl */`in vec3 position, normal; in vec4 aUV4; uniform mat4 projectionMatrix, viewMatrix; out vec3 vP, vN; out vec4 vUV4; void main(){ vP = position; vN = normal; vUV4 = aUV4; gl_Position = projectionMatrix*viewMatrix*vec4(position, 1.0); }`, MEMB_FS, {}, { side: THREE.DoubleSide }));
    this.memb.frustumCulled = false; this.memb.renderOrder = -9; scene.add(this.memb);
    // shadow casters share the geometry
    const dfs = HASH + 'uniform float uFade, uFrame; out vec4 o; void main(){ if (uFade < 0.999 && ign(gl_FragCoord.xy + 5.588238*mod(uFrame, 64.0)) >= uFade) discard; o = vec4(1.0); }'; const o = { side: THREE.DoubleSide };
    this.sBody = new THREE.Mesh(g, mat(`${SKIN_VS} uniform mat4 projectionMatrix, viewMatrix; uniform float uCU; void main(){ gl_Position = projectionMatrix*viewMatrix*skinM()*vec4(position, 1.0); if (uCU > 0.5 && position.z < 14.95 && position.x > 0.2 && position.y < 0.86) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`, dfs, {}, o)); this.sMemb = new THREE.Mesh(mg, mat('in vec3 position; uniform mat4 projectionMatrix, viewMatrix; void main(){ gl_Position = projectionMatrix*viewMatrix*vec4(position, 1.0); }', dfs, {}, o));
    for (const x of [this.sBody, this.sMemb]) { x.frustumCulled = false; shadowScene.add(x); }
  }
  set visible(v) { for (const x of [this.body, this.memb, this.sBody, this.sMemb]) x.visible = v; }
  update(T, time) {
    this.P = perform(T); this.S = solve(this.P); writeBones(this.S, this.bones); this.tex.needsUpdate = true; writeMembranes(this.S, this.mp, this.mn, time); this.mg.attributes.position.needsUpdate = this.mg.attributes.normal.needsUpdate = true;
  }
}
