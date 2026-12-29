// Eyes: a refracting cornea over a carved iris with a slit pupil, scaled upper and lower lids, and the
// clear third lid that wipes across before the real ones open.
import * as THREE from 'three';
import { U } from '../core.js';
import { D, FRAG, COLOUR } from './material.js';
import { COMMON, SKYLOOK, HAZE, SHADOW } from '../glsl/common.js';
import { B, HEAD_Z } from './rig.js';

const EYE = { c: [0.350, 0.200, 1.10], r: 0.132, n: [0.885, 0.13, 0.45] };
export const E = {
  uHead: { value: [new THREE.Vector4(1, 0, 0, 0), new THREE.Vector4(0, 1, 0, 0), new THREE.Vector4(0, 0, 1, 0)] },
  uLid: { value: new THREE.Vector4(0, 0, 0, 0) },   // upper open, lower open, third lid 0..1, squint
  uGaze: { value: new THREE.Vector4(0, 0, 0.12, 0) }, // yaw, pitch, pupil width, inner glow
};
const f = (v) => v.toFixed(5), v3 = (a) => `vec3(${a.map(f).join(',')})`;
const nm = (a) => { const l = Math.hypot(...a); return a.map((c) => c / l); }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const n = nm(EYE.n), fw0 = nm([-n[2], 0, n[0]]), up0 = cr(fw0, n).map((c) => c), al = 0.17; // the front corner sits lower than the back one
const fw = fw0.map((c, i) => c * Math.cos(al) - up0[i] * Math.sin(al)), up = up0.map((c, i) => c * Math.cos(al) + fw0[i] * Math.sin(al));

const FRAME = /* glsl */`
const vec3 EC = ${v3([EYE.c[0], EYE.c[1], EYE.c[2] + HEAD_Z])}, EN = ${v3(n)}, EF = ${v3(fw)}, EU = ${v3(up)}; const float ER = ${f(EYE.r)};
uniform vec4 uHead[3], uLid, uGaze;
vec3 toW(vec3 p){ vec4 q = vec4(p, 1.0); return vec3(dot(uHead[0], q), dot(uHead[1], q), dot(uHead[2], q)); }
vec3 dirW(vec3 d){ return vec3(dot(uHead[0].xyz, d), dot(uHead[1].xyz, d), dot(uHead[2].xyz, d)); }
vec3 dirL(vec3 d){ return uHead[0].xyz*d.x + uHead[1].xyz*d.y + uHead[2].xyz*d.z; }
vec3 toL(vec3 p){ return dirL(p - vec3(uHead[0].w, uHead[1].w, uHead[2].w)); }
`;
const LID_VS = /* glsl */`precision highp float; precision highp int; in vec3 position; in vec4 aLid; uniform mat4 uView, uProj; out vec3 vP, vN, vR, vRN; out vec4 vD;
${FRAME}
vec3 lidP(float s, float t, float k){
  float ph = s*1.36, A = pow(max(1.0 - ph*ph/1.17, 0.0), 0.62), c0 = -0.13 + 0.06*s, m = min(t, 1.0), R = ER*1.060, th;
  float open = k < 0.5 ? uLid.x*0.70*(1.0 - 0.16*s) : uLid.y*0.46;
  if (k < 0.5){ float e = c0 + A*open; th = mix(1.12, e, m); R += ER*0.050*uLid.x*sin(m*3.14159)*(0.5 + 0.5*sin(m*17.0 + 0.6)) ; }
  else { float e = c0 - A*open; th = mix(-1.10, e, m); R += ER*0.040*uLid.y*sin(m*3.14159)*(0.5 + 0.5*sin(m*14.0)); }
  float sg = k < 0.5 ? -1.0 : 1.0;
  // swollen margin, then the edge rolls in to touch the eyeball
  R += ER*0.022*smoothstep(0.80, 0.94, t)*(1.0 - smoothstep(1.0, 1.10, t)); float li = clamp((t - 1.0)/0.25, 0.0, 1.0); R = mix(R, ER*0.985, li*li); th += sg*0.035*sin(li*1.5708)*step(0.001, open*A + 0.02);
  float sk = max(smoothstep(0.30, 0.0, t), smoothstep(0.80, 1.0, abs(s))*0.8*step(t, 1.001)); vec3 d = EF*sin(ph) + cos(ph)*(EN*cos(th) + EU*sin(th)), pl = d - EN*dot(d, EN);
  return EC + R*d + normalize(pl + 1e-4)*ER*0.30*sk*sk - EN*ER*0.10*sk*sk;
}
void main(){
  float s = aLid.x, t = aLid.y, k = aLid.z, sd = aLid.w; vec3 p = lidP(s, t, k), a = lidP(s + 0.01, t, k) - lidP(s - 0.01, t, k), b = lidP(s, t + 0.012, k) - lidP(s, t - 0.012, k); vec3 nn = normalize(cross(b, a)); if (dot(nn, p - EC) < 0.0) nn = -nn;
  p.x *= sd; nn.x *= sd; vR = p; vRN = nn; vP = toW(p); vN = dirW(nn); vD = vec4(s, t, k, sd); gl_Position = uProj*uView*vec4(vP, 1.0);
}`;
const LID_FS = FRAG + COLOUR + /* glsl */`
void main(){
  vec3 gN = normalize(vN), V = normalize(uCam - vP), RN = normalize(vRN); float s = vD.x, t = vD.y, k = vD.z; vec2 uv = vec2(s*1.05, t*(k < 0.5 ? 0.62 : 0.50) + k*0.37)*0.92 + vD.w*0.13;
  vec4 a = texture(tPebble, uv*1.0), b = texture(tPebble, uv*vec2(2.7, 3.4) + 0.3); float fo = sin(t*31.0 + a.w*1.6 + s*s*2.0), rim = smoothstep(0.84, 0.95, t);
  float mg = abs(fract(s*16.0 + 0.5*k) - 0.5)*2.0; // one row of small shields along the edge
  vec3 N = bump(gN, vP, uv, (a.xy*2.0 - 1.0)*0.85*(1.0 - rim) + (b.xy*2.0 - 1.0)*0.40); N = bump(N, vP, vec2(s*3.0, t*3.0), vec2(0.45*rim*(1.0 - smoothstep(1.0, 1.08, t))*(mg*2.0 - 1.0)*sign(fract(s*16.0 + 0.5*k) - 0.5)*-1.0, cos(t*31.0 + a.w*1.6 + s*s*2.0)*0.22*(1.0 - rim)));
  float cav = mix(a.z, smoothstep(0.0, 0.25, 1.0 - mg), rim*0.8);
  vec3 c = mix(C_MID*1.1, C_BRONZE*1.1, 0.30 + 0.35*rim)*(0.55 + 0.75*a.w); c *= mix(0.30, 1.0, smoothstep(0.12, 0.70, cav)); c *= 0.80 + 0.20*fo; c = mix(c, vec3(0.030, 0.011, 0.010), smoothstep(1.0, 1.05, t));
  float ao = smoothstep(-0.05, 0.42, t)*0.85 + 0.15; ao *= 1.0 - 0.5*smoothstep(0.80, 1.0, abs(s));
  Surf q; q.alb = c; q.n = N; q.rough = mix(0.42, 0.24, max(rim*0.6, smoothstep(1.0, 1.05, t))) + 0.12*(1.0 - cav); q.metal = 0.12; q.ao = ao*mix(0.5, 1.0, smoothstep(0.0, 0.6, cav)); q.spec = 1.7; q.emis = vec3(0.0); q.sss = 0.10; q.sssCol = vec3(0.7, 0.12, 0.05);
  if (t < 1.02) crust(q, gN, vR, RN, cav, ao);
  o = vec4(haze(shadeSurf(q, V, gN, sunShadow(vP, gN, gl_FragCoord.xy)), vP), 1.0);
}`;
const EYE_VS = /* glsl */`precision highp float; precision highp int; in vec3 position; in vec4 aLid; uniform mat4 uView, uProj; out vec3 vP, vL; out float vSd;
${FRAME}
void main(){ float sd = aLid.w; vec3 d = normalize(position); vec3 p = EC + (EF*d.x + EU*d.y + EN*d.z)*ER; p.x *= sd; vL = p; vSd = sd; vP = toW(p); gl_Position = uProj*uView*vec4(vP, 1.0); }`;
const EYE_FS = /* glsl */`precision highp float; precision highp int; precision highp sampler2DShadow; layout(location=0) out vec4 o; in vec3 vP, vL; in float vSd; uniform sampler2D tNoise2, tPebble, tVeins;
${COMMON}${SKYLOOK}${HAZE}${SHADOW}${FRAME}
float fbr(vec2 p){ return texture(tNoise2, p).r*0.55 + texture(tNoise2, p*2.7 + 0.31).a*0.30 + texture(tNoise2, p*6.1 + 0.7).a*0.15; }
void main(){
  // work in the space of the left eye, eye frame: x to the front corner, y up, z out along the gaze
  vec3 m = vec3(vSd, 1.0, 1.0), L0 = dirL(uSun)*m, C = toL(uCam)*m - EC, P = vL*m - EC; 
  float ya = uGaze.x, pi = uGaze.y; vec3 g = normalize(EN*cos(ya)*cos(pi) + EF*sin(ya)*cos(pi) + EU*sin(pi)), gx = normalize(EF - g*dot(EF, g)), gy = cross(g, gx); if (dot(gy, EU) < 0.0) gy = -gy;
  mat3 F = mat3(gx, gy, g); vec3 p = P*F/ER, c = C*F/ER, L = L0*F, rd = normalize(p - c); // eyeball radius 1
  // cornea: a tighter sphere standing proud of the ball
  vec3 N = normalize(p); float cr = length(p.xy); bool cor = p.z > 0.0 && cr < 0.80; if (cor){ vec3 q = normalize(vec3(p.xy, p.z - 0.30)); N = normalize(mix(N, q, smoothstep(0.80, 0.55, cr))); }
  float fr = 0.014 + 0.986*pow(1.0 - sat(dot(N, -rd)), 5.0);
  // refract, then meet the iris: a shallow bowl behind the lens
  vec3 r = refract(rd, N, 1.0/1.336); float zi = 0.60, tt = (zi - p.z)/min(r.z, -0.05); vec3 q = p + r*tt; float rr = length(q.xy); zi = 0.60 - 0.10*(1.0 - sat(rr/0.72)); tt = (zi - p.z)/min(r.z, -0.05); q = p + r*tt; rr = length(q.xy);
  const float RI = 0.735; float an = atan(q.y, q.x), rho = rr/RI;
  // vertical slit, pointed at both ends
  float W = uGaze.z*0.62, Hh = mix(0.86, 0.72, uGaze.z), yy = q.y/RI, xx = abs(q.x/RI), wv = W*(1.0 - sq(yy/Hh)); float ed = texture(tNoise2, vec2(yy*0.9 + 0.2, 0.37 + step(0.0, q.x)*0.21)).r - 0.5; float slit = xx - wv - ed*0.030; float pup = 1.0 - smoothstep(-0.012, 0.014, slit); if (abs(yy) > Hh) pup = 0.0;
  float dp = sat(slit/max(sqrt(max(1.0 - yy*yy, 0.02)) - max(wv, 0.0), 0.05)); // 0 at the pupil, 1 at the rim
  // fibres comb outward from the slit
  float fa = an*1.0 + (dp - 0.5)*0.10*sin(an*5.0), fib = fbr(vec2(fa*1.27, dp*0.16 + 0.05)), fi2 = fbr(vec2(fa*3.6 + 0.4, dp*0.34)); float web = texture(tVeins, vec2(fa*0.95, dp*0.55)).b, blot = texture(tNoise2, vec2(fa*0.32, dp*0.5 + 0.6)).g;
  vec3 deep = vec3(0.060, 0.012, 0.002), mid = vec3(0.260, 0.092, 0.006), hot = vec3(0.600, 0.330, 0.028);
  float e1 = fib*0.75 + fi2*0.45 - 0.60; vec3 ir = mix(mid, hot, smoothstep(-0.10, 0.24, e1 + 0.22*(1.0 - dp) - 0.05)); ir = mix(ir, deep, smoothstep(0.42, 0.70, blot + 0.25*dp - 0.16)*0.70); ir = mix(ir, hot*1.15, exp(-dp*7.0)*0.55); ir *= mix(1.0, 0.45, web*0.8); ir = mix(ir, deep*0.35, smoothstep(0.70, 1.0, rho));
  float relief = (fib + fi2)*0.5; 
  // light: enters through the lens, pools on the far side of the bowl
  vec3 Li = refract(-L, vec3(0.0, 0.0, 1.0), 1.0/1.336); float nl = sat(L.z); vec2 off = Li.xy/max(-Li.z, 0.3); float pool = exp(-dot(q.xy - off*0.62, q.xy - off*0.62)*4.2);
  float sh = sunShadow(vP, normalize(dirW(P*vec3(vSd, 1.0, 1.0))), gl_FragCoord.xy); // lids already shade by covering
  float dirL2 = sat(dot(normalize(vec3((relief - 0.5)*-2.2*q.xy/max(rr, 0.05), 1.0)), L));
  vec3 up1 = irradiance(normalize(dirW(EN*vec3(vSd, 1.0, 1.0)))); float lidSh = mix(0.35, 1.0, smoothstep(0.0, 0.6, uLid.x));
  vec3 col = ir*(uSunCol*sh*(0.30*dirL2 + 1.55*pool*smoothstep(-0.15, 0.35, L.z)) + up1*0.55*lidSh) + ir*hot*uGaze.w*(1.0 - 0.6*dp)*1.6;
  col = mix(col, vec3(0.0015, 0.0010, 0.0012) + ir*0.0, pup*0.985); col *= smoothstep(1.04, 0.86, rho);
  // the white is hardly seen: dark, wet, veined
  vec4 ve = texture(tVeins, p.xy*0.55 + 0.2); vec3 scl = mix(vec3(0.085, 0.048, 0.030), vec3(0.120, 0.018, 0.010), ve.b*0.8)*0.75; vec3 wN = dirW(N.x*gx*vec3(vSd,1,1) + N.y*gy*vec3(vSd,1,1) + N.z*g*vec3(vSd,1,1)); float nlS = sat(dot(N, L)); scl = scl*(uSunCol*sh*nlS + irradiance(normalize(wN))*lidSh);
  col = mix(col, scl, cor ? smoothstep(0.735, 0.79, cr) : 1.0);
  // lid shadow and contact darkening along the aperture (in the un-rotated frame)
  vec3 pe = vec3(dot(P, EF), dot(P, EU), dot(P, EN))/ER; float ph = asin(clamp(pe.x, -1.0, 1.0)), th = atan(pe.y, pe.z), A = pow(max(1.0 - ph*ph/1.17, 0.0), 0.62), s = ph/1.36, c0 = -0.13 + 0.06*s, tu = c0 + A*uLid.x*0.70*(1.0 - 0.16*s), tl = c0 - A*uLid.y*0.46;
  col *= mix(0.18, 1.0, smoothstep(0.02, 0.26, tu - th))*mix(0.40, 1.0, smoothstep(0.0, 0.14, th - tl));
  // reflections: the whole dawn in the tear film
  vec3 rl = reflect(rd, normalize(N + (vec3(fbr(p.xy*0.9), fbr(p.yx*0.9 + 0.3), 0.5) - 0.45)*0.012)); vec3 rw = normalize(dirW((gx*rl.x + gy*rl.y + g*rl.z)*vec3(vSd, 1.0, 1.0)));
  vec3 env = envRad(rw, 0.6); float sd = dot(rw, uSun); env += uSunCol*sh*(26.0*smoothstep(0.99925, 0.99975, sd) + 1.4*exp((sd - 1.0)*900.0));
  col += env*fr*mix(0.25, 1.0, smoothstep(0.0, 0.10, tu - th))*(0.6 + 0.4*sh);
  // meniscus along the lower lid
  float men = exp(-sq((th - tl - 0.030)/0.016)); col += (envRad(normalize(rw + vec3(0.0, 0.6, 0.0)), 1.5)*0.20 + uSunCol*sh*0.10)*men*A;
  // third lid: a milky veil drawn from the front corner
  if (uLid.z > 0.001){ float x = mix(1.5, -1.35, 1.0 - uLid.z*0.0 - (1.0 - uLid.z)); float ez = ph + 0.16*th*th - mix(1.25, -1.35, uLid.z); float v = smoothstep(0.0, 0.03, ez); vec3 mc = mix(vec3(0.34, 0.27, 0.23), vec3(0.40, 0.14, 0.09), ve.b*0.6 + exp(-ez*9.0)*0.6); vec3 ml = mc*(uSunCol*sh*(0.45*nlS + 0.15) + irradiance(normalize(wN))*lidSh*0.9); col = mix(col, ml + env*fr*0.8, v*(0.72 + 0.28*exp(-ez*16.0))); }
  o = vec4(haze(min(col, vec3(30.0)), vP), 1.0);
}`;

export class Eyes {
  constructor(q) {
    const g = new THREE.BufferGeometry(), lid = [], idx = [], NS = 56, NT = 26; let o = 0;
    for (const sd of [1, -1]) for (const k of [0, 1]) {
      for (let j = 0; j <= NT; j++) for (let i = 0; i <= NS; i++) { const v = j / NT; lid.push((i / NS) * 2 - 1, v < 0.8 ? v * 1.25 : 1 + (v - 0.8) * 1.25, k, sd); }
      for (let j = 0; j < NT; j++) for (let i = 0; i < NS; i++) { const a = o + j * (NS + 1) + i, b = a + 1, c = a + NS + 1, d = c + 1; idx.push(a, b, c, b, d, c); } o += (NS + 1) * (NT + 1);
    }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(lid.length / 4 * 3), 3)); g.setAttribute('aLid', new THREE.BufferAttribute(new Float32Array(lid), 4)); g.setIndex(idx); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    this.lids = new THREE.Mesh(g, new THREE.RawShaderMaterial({ name: 'lids', glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: { ...U, ...D, ...E }, defines: { SHADOW_TAPS: q.shadowTaps }, vertexShader: LID_VS, fragmentShader: LID_FS }));
    const b = new THREE.BufferGeometry(), pos = [], sd4 = [], id2 = [], N = 48, M = 24; o = 0; // front cap of the eyeball, z along the socket axis
    for (const sd of [1, -1]) { for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2, t = (j / M) * 1.75; pos.push(Math.sin(t) * Math.cos(a), Math.sin(t) * Math.sin(a), Math.cos(t)); sd4.push(0, 0, 0, sd); } for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = o + j * (N + 1) + i, c = a + N + 1; id2.push(a, c, a + 1, a + 1, c, c + 1); } o += (N + 1) * (M + 1); }
    b.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); b.setAttribute('aLid', new THREE.BufferAttribute(new Float32Array(sd4), 4)); b.setIndex(id2); b.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    this.ball = new THREE.Mesh(b, new THREE.RawShaderMaterial({ name: 'eye', glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: { ...U, ...D, ...E }, defines: { SHADOW_TAPS: q.shadowTaps }, vertexShader: EYE_VS, fragmentShader: EYE_FS }));
    this.lids.frustumCulled = this.ball.frustumCulled = false;
  }
  // e: {up, low, third, yaw, pitch, pupil, glow}
  set(rows, e = {}) {
    const o = B.head * 12; for (let k = 0; k < 3; k++) E.uHead.value[k].fromArray(rows, o + k * 4);
    E.uLid.value.set(e.up ?? 1, e.low ?? 1, e.third ?? 0, 0); E.uGaze.value.set(e.yaw ?? 0, e.pitch ?? 0, e.pupil ?? 0.25, e.glow ?? 0);
  }
}
