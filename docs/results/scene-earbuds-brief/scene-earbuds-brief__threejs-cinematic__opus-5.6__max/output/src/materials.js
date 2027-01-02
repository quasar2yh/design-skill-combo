import * as THREE from 'three';
import { STUDIO, RIDGE, NL } from './glsl.js';
import { BUD, CASE } from './shape.js';

const arr = (n, f) => Array.from({ length: n }, f);
const v3 = (...a) => new THREE.Vector3(...a);
const f = (x) => { const s = String(+x.toFixed(6)); return /[.e]/.test(s) ? s : s + '.0'; };

// One shared uniform object: lights and eye are written once per frame, every material sees them.
export const U = {
  uLc: { value: arr(NL, () => v3()) }, uLx: { value: arr(NL, () => v3(1, 0, 0)) }, uLy: { value: arr(NL, () => v3(0, 1, 0)) },
  uLn: { value: arr(NL, () => v3(0, 0, 1)) }, uLs: { value: arr(NL, () => new THREE.Vector4(1, 1, 0, 0.1)) }, uLi: { value: arr(NL, () => v3()) }, uLk: { value: arr(NL, () => 1) },
  uAmbT: { value: v3() }, uAmbB: { value: v3() }, uFloorK: { value: 1 },
  uEye: { value: v3() }, uMirror: { value: 1 },
  uGlyph: { value: null }, uFoil: { value: null },
  uLidOpen: { value: 0 }, uLens: { value: v3(0, 0, 0) },
};

const VERT = /* glsl */ `
in float ao;
uniform float uMirror;
centroid out vec3 vO; centroid out vec3 vNo; centroid out vec3 vP; centroid out vec3 vN; centroid out float vAo;
out vec3 vOd; out vec3 vNd; // plain copies, only for derivatives (centroid positions jump between pixels)
void main(){
  vO = vOd = position; vNo = normal; vAo = ao;
  vec4 w = modelMatrix*vec4(position, 1.0);
  vP = vec3(w.x, w.y*uMirror, w.z);
  vec3 n = mat3(modelMatrix)*normal; n.y *= uMirror; vN = vNd = n;
  gl_Position = projectionMatrix*viewMatrix*w;
}`;

const HEAD = /* glsl */ `
precision highp float; precision highp int;
centroid in vec3 vO; centroid in vec3 vNo; centroid in vec3 vP; centroid in vec3 vN; centroid in float vAo;
in vec3 vOd; in vec3 vNd;
out vec4 o;
uniform vec3 uEye; uniform mat4 modelMatrix; uniform float uMirror; uniform float uFloorK;
uniform sampler2D uGlyph; uniform sampler2D uFoil; uniform float uHand; uniform float uSeat; uniform float uLidOpen;
uniform vec3 uF0; uniform vec3 uAlb; uniform float uS; uniform float uTheta; uniform float uPitch;
vec3 toWorld(vec3 v){ v = mat3(modelMatrix)*v; v.y *= uMirror; return v; }
${STUDIO}
// a wall seen edge-on is thinner than a pixel: let it go dark instead of breaking into beads
float edgeOn(float nv){ return smoothstep(0.0, 0.08, nv); }
void emit(vec3 c){ float l = max(c.r, max(c.g, c.b)); o = vec4(c*min(1.0, 14.0/max(l, 1e-4)), uMirror > 0.0 ? 100.0*gl_FragCoord.w : 1.0); }
`;

/* ------------ grained metal: blade of the bud, lid and bowl of the case ------------ */
// samples across one ridge, evenly spaced in slope: position u and weight du
function strata(K) {
  const u = [], j = [];
  for (let k = 0; k < K; k++) { const v = ((k + 0.5) / K) * 2 - 1; let x = v; for (let i = 0; i < 12; i++) x -= (x * (0.55 + 0.45 * x * x) - v) / (0.55 + 1.35 * x * x); u.push(f(x)); j.push(f(1 / (0.55 + 1.35 * x * x))); }
  return `const float SU[${K}] = float[](${u});\nconst float SJ[${K}] = float[](${j});\n#define K ${K}\n#define KN ${K > 7 ? 5 : 3}\n`;
}
const GRAIN = /* glsl */ `${RIDGE}
float turn(float u){ return u*(0.55 + 0.45*u*u); }
// one facet of a ridge, u = -1..1 from valley to valley
vec3 facet(vec3 P, vec3 N, vec3 V, vec3 G, float u, float th, float s, float valley, float h, inout float sum){
  float a = th*turn(u);
  vec3 n = N*cos(a) + G*sin(a);
  float nv = dot(n, V); if (nv <= 0.0) return vec3(0.0);
  vec3 R = 2.0*nv*n - V;
  h *= nv; sum += h;
  return studio(P, R, s)*(uF0 + (1.0 - uF0)*p5(1.0 - nv))*(h*(1.0 - valley*u*u*u*u)*smoothstep(-0.25, 0.2, dot(R, N)));
}
vec3 grain(vec3 P, vec3 N, vec3 V, vec3 G, float ph, float w, float th, float s, float valley){
  float T = windowOf(w), far = smoothstep(0.5, 0.8, T), sa = 1e-4, sb = 1e-4;
  vec3 a = vec3(0.0), b = vec3(0.0);
  if (far < 1.0) {
    vec3 rest = vec3(0.0); // the piece of a sample that lies beyond a furrow
    for (int k = 0; k <= KN; k++) {
      float u = rest.x, d = rest.y, h = rest.z;
      if (k < KN) { float x = (float(k) + 0.5)/float(KN); vec2 b; h = sin(3.14159265*x); h *= h; u = fract(ph + (x - 0.5)*T)*2.0 - 1.0; d = T/float(KN); float f = split(u, d, b); if (f > 0.0) rest = vec3(b, h*f); h *= 1.0 - f; }
      if (h > 0.0) a += facet(P, N, V, G, u, th, length(vec2(s, 1.2*th*(turn(u + d) - turn(u - d)))), valley, h, sa); // lobe as wide as the turn of the surface under the sample
    }
  }
  if (far > 0.0) {
    float sf = length(vec2(s, 2.4*th/float(K))); vec3 h = hann3(T);
    for (int k = 0; k < K; k++) b += facet(P, N, V, G, SU[k], th, sf, valley, SJ[k]*lock(SU[k], ph, h), sb);
  }
  return mix(a/sa, b/sb, far);
}`;
const METAL = /* glsl */ `
#if defined(BLADE)
  #define TOPY ${f(BUD.topY)}
  float psi(vec3 p){
    float u = (TOPY - p.y)/${f(BUD.topY - BUD.botY)};
    float hw = 1.0 - ${f(1 - BUD.rBot / BUD.rTop)}*0.5*(u + sqrt(u*u + 0.004));
    vec2 q = vec2(p.x/hw, p.y - TOPY);
    float a = ${f(BUD.stoneR + BUD.stoneGap + 0.16)};
    return q.x*(1.0 - a*a/max(dot(q, q), a*a*0.25))/uPitch;
  }
#else
  float psi(vec3 p){
    vec2 q = vec2(p.x - ${f(CASE.stone[0])}, p.z - ${f(CASE.stone[1])});
    float a = ${f(CASE.stoneR + CASE.stoneGap + 0.25)};
    return q.y*(1.0 - a*a/max(dot(q, q), a*a*0.25))/uPitch;
  }
#endif
float pebbleF(vec3 p){
  float r = pow(pow(abs(p.x)/${f(CASE.a)}, ${f(CASE.n)}) + pow(abs(p.z)/${f(CASE.b)}, ${f(CASE.n)}), ${f(1 / CASE.n)});
  return p.y > 0.0 ? pow(pow(r, ${f(CASE.mTop)}) + pow(abs(p.y)/${f(CASE.cTop)}, ${f(CASE.mTop)}), ${f(1 / CASE.mTop)})
                   : pow(pow(r, ${f(CASE.mBot)}) + pow(abs(p.y)/${f(CASE.cBot)}, ${f(CASE.mBot)}), ${f(1 / CASE.mBot)});
}
void main(){
  vec3 N = normalize(vN), No = normalize(vNo), V = normalize(uEye - vP);
  float nv = max(dot(N, V), 0.0);
  float ao = vAo;
  float mask, seat = 1.0, dark = 1.0, matte = 0.0;
#if defined(BLADE)
  float rs = length(vec2(vO.x, vO.y - TOPY));
  ao = mix(ao, 0.6 + 0.4*smoothstep(${f(BUD.stoneR + BUD.stoneGap + 0.1)}, ${f(BUD.stoneR + BUD.stoneGap + 1.3)}, rs), smoothstep(0.45, 0.8, No.z)); // open face: analytic, the baked one is too coarse near the stone
  mask = smoothstep(0.62, 0.93, No.z)*smoothstep(${f(BUD.stoneR + BUD.stoneGap + 0.42)}, ${f(BUD.stoneR + BUD.stoneGap + 0.8)}, rs);
  // microphone: a small pill-shaped slot with a soft chamfer
  vec2 mq = vec2(max(abs(vO.x) - 1.1, 0.0)*sign(vO.x), vO.y + 17.2); float ml = length(mq), mic = ml - 0.34;
  float front = step(0.5, No.z), mw = length(vec2(dFdx(vOd.y), dFdy(vOd.y))) + 1e-4, rim = front*(1.0 - smoothstep(0.055, 0.08, mw)); // from afar the rim is thinner than a pixel: leave it out
  mask *= mix(1.0, smoothstep(0.12, 0.42, mic), rim);
  matte = rim*smoothstep(0.17, 0.0, mic)*smoothstep(-0.02, 0.02, mic);
  N = normalize(N - toWorld(vec3(mq/max(ml, 1e-3), 0.0))*0.8*matte);
  dark = mix(1.0, smoothstep(-mw*0.7, mw*0.7, mic), 0.985*front);
  dark *= mix(0.03, 1.0, smoothstep(${f(BUD.stoneR + BUD.stoneGap + 0.02)}, ${f(BUD.stoneR + BUD.stoneGap + 0.12)}, rs));
  seat = mix(1.0, smoothstep(-1.0, 3.2, vO.z + 1.2), uSeat);
#else
  float rs = length(vec2(vO.x - ${f(CASE.stone[0])}, vO.z - ${f(CASE.stone[1])}));
  mask = smoothstep(0.30, 0.80, No.y)*smoothstep(${f(CASE.stoneR + CASE.stoneGap + 0.55)}, ${f(CASE.stoneR + CASE.stoneGap + 1.2)}, rs);
  #if defined(BASE)
    mask = 0.0;
  #else
    ao = mix(ao, 0.6 + 0.4*smoothstep(${f(CASE.stoneR + CASE.stoneGap + 0.1)}, ${f(CASE.stoneR + CASE.stoneGap + 1.8)}, rs), smoothstep(0.15, 0.5, No.y));
    dark *= mix(0.03, 1.0, max(step(No.y, 0.2), smoothstep(${f(CASE.stoneR + CASE.stoneGap + 0.02)}, ${f(CASE.stoneR + CASE.stoneGap + 0.14)}, rs)));
  #endif
  // the inside of the shell is lined in black
  float lining = 0.0, fw = 0.5*length(fwidth(vOd)) + 0.02;
  if (dot(No, vO) < 6.0) { // inner faces and the rim only
    float F = pebbleF(vO), dep = length(vO)*(1.0/max(F, 1e-3) - 1.0);
    lining = smoothstep(${f(CASE.wall - 0.42)} - fw, ${f(CASE.wall - 0.42)} + fw, dep);
  }
#endif
  float s = curved(vNd, uS) + 0.34*matte;
#if defined(BLADE)
  s += 0.45*smoothstep(0.1, -0.3, No.z); // the tiny fillet behind: satin, so its rim light stays one even line
#endif
#if defined(BASE)
  vec3 R0 = reflect(-V, N);
  vec3 c = studio(vP, R0, s)*(uF0 + (1.0 - uF0)*p5(1.0 - nv));
#else
  float ph = psi(vO);
  vec3 e = vec3(0.03, 0.0, 0.0);
  vec3 g = vec3(psi(vO + e.xyy) - psi(vO - e.xyy), psi(vO + e.yxy) - psi(vO - e.yxy), psi(vO + e.yyx) - psi(vO - e.yyx))/0.06;
  float w = length(vec2(dot(g, dFdx(vOd)), dot(g, dFdy(vOd))));
  vec3 gw = toWorld(g); gw -= N*dot(gw, N);
  float gl = length(gw);
  float amp = mask*smoothstep(0.1, 0.7, gl*uPitch)*smoothstep(0.0, 0.28, nv); // at grazing angles only the crests show
  vec3 G = gw/max(gl, 1e-4);
  vec3 c; float one = 1e-4;
  if (amp < 0.01) { c = facet(vP, N, V, G, 0.0, 0.0, s, 0.0, 1.0, one); c /= one; } // plain metal
  else c = grain(vP, N, V, G, ph, w, uTheta*amp, s, 0.55*amp);
#endif
  c *= specOcc(nv, ao, 0.25)*seat*dark*edgeOn(nv);
#if !defined(BLADE)
  #if defined(LID)
    vec2 fq = vec2(vO.x/26.0, (vO.z + 1.0)/13.0);
    float foil = texture(uFoil, fq*0.5 + 0.5).r*step(max(abs(fq.x), abs(fq.y)), 1.0);
  #endif
  if (lining > 0.0) {
    float open = mix(0.02, 1.0, uLidOpen);
    vec3 R = reflect(-V, N);
    vec3 b = diffuseStudio(vP, N, 0.2)*vec3(0.0105, 0.0100, 0.0098)*ao*ao;
    b += studio(vP, R, 0.30)*(0.035 + 0.5*p5(1.0 - nv))*specOcc(nv, ao, 0.4)*ao;
    #if defined(LID)
      b = mix(b, studio(vP, R, 0.34)*uF0*0.55 + diffuseStudio(vP, N, 0.35)*uF0*0.55, foil*0.92);
    #endif
    c = mix(c, b*open, lining);
  }
#endif
  emit(c);
}`;

/* ------------ polished pieces ------------ */
const STONE = /* glsl */ `
float gh(vec2 p){ return texture(uGlyph, p*0.5 + 0.5).r; }
void main(){
  vec3 N = normalize(vN), V = normalize(uEye - vP);
#if defined(BLADE)
  vec2 p = vec2(vOd.x*uHand, vOd.y - ${f(BUD.topY)})/${f(BUD.stoneR)}; vec3 X = toWorld(vec3(uHand, 0, 0)), Y = toWorld(vec3(0, 1, 0));
#else
  vec2 p = vec2(vOd.x - ${f(CASE.stone[0])}, -(vOd.z - ${f(CASE.stone[1])}))/${f(CASE.stoneR)}; vec3 X = toWorld(vec3(1, 0, 0)), Y = toWorld(vec3(0, 0, -1));
#endif
  p *= 1.55;
  float fp = length(vec4(dFdx(p), dFdy(p))), e = max(0.018, 0.6*fp), inb = step(max(abs(p.x), abs(p.y)), 1.0);
  float h = gh(p)*inb;
  vec2 d = vec2(gh(p + vec2(e, 0)) - gh(p - vec2(e, 0)), gh(p + vec2(0, e)) - gh(p - vec2(0, e)))*inb;
  d *= 1.0 - smoothstep(0.02, 0.09, fp);
  N = normalize(N + (X*d.x + Y*d.y)*0.55);
  float nv = max(dot(N, V), 0.0);
  vec3 R = reflect(-V, N);
  float lev = smoothstep(0.35, 0.65, h);
  float s = length(vec2(curved(vNd, mix(uS, 0.30, lev)) + 0.28*length(d), min(0.7*length(vec4(dFdx(d), dFdy(d))), 0.5))); // engraved edges turn within a pixel or two
  vec3 c = studio(vP, R, s)*(uF0 + (1.0 - uF0)*p5(1.0 - nv))*mix(1.0, 0.42, lev);
  c += diffuseStudio(vP, N, 0.3)*uF0*0.05*lev;
  emit(c*specOcc(nv, vAo, 0.05));
}`;

const PLAIN = /* glsl */ `
void main(){
  vec3 N = normalize(vN), V = normalize(uEye - vP);
  float nv = max(dot(N, V), 0.0);
  float seat = mix(1.0, smoothstep(-1.0, 3.2, vO.z + 1.2), uSeat);
  vec3 c = studio(vP, reflect(-V, N), curved(vNd, uS))*(uF0 + (1.0 - uF0)*p5(1.0 - nv));
  emit(c*specOcc(nv, vAo, 0.1)*seat*edgeOn(nv));
}`;

/* ------------ black ceramic ------------ */
const CERAMIC = /* glsl */ `
void main(){
  vec3 N = normalize(vN), V = normalize(uEye - vP);
  // shut line between the two halves of the bulb
  float q = abs(vO.z + 5.4), fw = fwidth(vOd.z) + 1e-4, line = (1.0 - smoothstep(0.045, 0.045 + fw*1.5, q))*min(1.0, 0.09/fw);
  // pressure vent on top of the bulb
  vec2 vq = vec2(max(abs(vO.x - 0.5) - 1.35, 0.0)*sign(vO.x - 0.5), vO.z + 8.6); float vl = length(vq), vent = vl - 0.4, top = step(12.0, vO.y);
  N = normalize(N - toWorld(vec3(vq.x, 0.0, vq.y)/max(vl, 1e-3))*0.9*top*smoothstep(0.2, 0.0, vent)*smoothstep(-0.02, 0.02, vent));
  line = max(line, top*smoothstep(0.03, -0.03, vent));
  float nv = max(dot(N, V), 0.0);
  float seat = mix(1.0, smoothstep(-2.0, 3.0, vO.z + 1.2), uSeat);
  vec3 R = reflect(-V, N);
  float F = 0.05 + 0.95*p5(1.0 - nv);
  vec3 c = studio(vP, R, curved(vNd, uS))*F*specOcc(nv, vAo, 0.06);
  c += studio(vP, R, 0.35)*0.012*vAo;
  c += diffuseStudio(vP, N, 0.1)*uAlb*vAo;
  emit(c*seat*(1.0 - 0.9*line)*edgeOn(nv));
}`;

/* ------------ translucent silicone ------------ */
const SILICONE = /* glsl */ `
uniform vec3 uTipO; uniform vec3 uTipD;
void main(){
  vec3 N = normalize(vN), V = normalize(uEye - vP);
  float nv = abs(dot(N, V));
  vec3 q = vO - uTipO; float h = dot(q, uTipD), r = length(q - uTipD*h);
  float thin = smoothstep(4.2, 6.1, r)*smoothstep(0.5, -3.6, h);
  vec3 c = diffuseStudio(vP, N, 0.55)*uAlb*(0.35 + 0.65*vAo);
  // light carried through the thin skirt
  c += diffuseStudio(vP, -N, 0.35)*uAlb*vec3(1.05, 0.98, 0.92)*(0.25 + 0.9*thin)*(0.5 + 0.5*vAo);
  float F = 0.028 + 0.5*p5(1.0 - nv);
  c += studio(vP, reflect(-V, N), uS)*F*specOcc(nv, vAo, 0.35);
  c += studio(vP, reflect(-V, N), 0.09)*F*0.22*vAo;
  emit(c);
}`;

/* ------------ acoustic mesh ------------ */
const GRILLE = /* glsl */ `
uniform vec3 uTipO; uniform vec3 uTipD;
void main(){
  vec3 N = normalize(vN), V = normalize(uEye - vP);
  vec3 q = vO - uTipO; q -= uTipD*dot(q, uTipD);
  vec3 X = normalize(cross(vec3(0, 1, 0), uTipD)), Y = cross(uTipD, X);
  vec2 p = vec2(dot(q, X), dot(q, Y));
  float r = length(p), mesh = 1.0 - smoothstep(1.66, 1.74, r);
  const float pitch = 0.235;
  vec2 g = p/pitch; g.y *= 1.1547; g.x += 0.5*mod(floor(g.y), 2.0);
  vec2 c2 = fract(g) - 0.5; float d = length(c2), fw = max(length(dFdx(vOd)), length(dFdy(vOd)))/pitch + 1e-3;
  float hole = 1.0 - smoothstep(0.33 - fw*0.6, 0.33 + fw*0.6, d);
  hole = mix(hole, 0.34, smoothstep(0.22, 0.5, fw));
  N = normalize(N + toWorld(X*c2.x + Y*c2.y)*1.1*mesh*(1.0 - smoothstep(0.22, 0.5, fw)));
  float nv = max(dot(N, V), 0.0);
  vec3 c = studio(vP, reflect(-V, N), mix(uS, mix(0.16, 0.55, smoothstep(0.2, 0.6, fw)), mesh))*(uF0 + (1.0 - uF0)*p5(1.0 - nv));
  emit(c*mix(1.0, (1.0 - 0.97*hole)*0.42, mesh)*specOcc(nv, vAo, 0.1));
}`;

/* ------------ the tray: satin black, beds cut with a fine chamfer ------------ */
const TRAY = /* glsl */ `
float smn(float a, float b, float k){ float h = max(k - abs(a - b), 0.0)/k; return min(a, b) - h*h*h*(4.0 - h)*k*0.0625; }
float bed(vec2 q){
  vec2 b = vec2(abs(q.x) - ${f(CASE.budX)}, -(q.y - ${f(CASE.budZ)}));
  float deep = smn(length(b - vec2(0.55, 6.6)) - 8.5, length(b - vec2(5.0, 8.6)) - 6.4, 2.5);
  const float H = ${f(BUD.topY - BUD.botY)}, r1 = ${f(BUD.rTop)}, r2 = ${f(BUD.rBot)}, sb = (r1 - r2)/H; float ca = sqrt(1.0 - sb*sb);
  vec2 p = vec2(abs(b.x), ${f(BUD.topY)} - b.y); float k = dot(p, vec2(-sb, ca));
  float cap = k < 0.0 ? length(p) - r1 : k > ca*H ? length(p - vec2(0.0, H)) - r2 : dot(p, vec2(ca, sb)) - r1;
  return smn(cap - 0.45, deep, 1.0);
}
void main(){
  vec3 N = normalize(vN), No = normalize(vNo), V = normalize(uEye - vP);
  float d = bed(vO.xz), deck = smoothstep(${f(CASE.deckY - 0.45)}, ${f(CASE.deckY - 0.1)}, vO.y);
  vec2 e = vec2(0.05, 0.0), g = vec2(bed(vO.xz + e) - bed(vO.xz - e), bed(vO.xz + e.yx) - bed(vO.xz - e.yx))/0.1;
  vec3 Nd = normalize(toWorld(vec3(0.0, 1.0, 0.0)) - toWorld(vec3(g.x, 0.0, g.y))*1.3*smoothstep(0.42, 0.0, d));
  N = normalize(mix(N, Nd, deck));
  float ao = mix(vAo*0.5*smoothstep(-9.0, 0.5, vO.y - ${f(CASE.deckY)}), 0.42 + 0.58*smoothstep(-0.5, 4.5, d), deck);
  ao *= 0.35 + 0.65*smoothstep(0.0, 5.0, ${f(CASE.a)} - 2.0 - length(vec2(vO.x, vO.z*${f(CASE.a / CASE.b)})*0.93));
  float nv = max(dot(N, V), 0.0), open = mix(0.02, 1.0, uLidOpen);
  vec3 R = reflect(-V, N);
  vec3 c = diffuseStudio(vP, N, 0.2)*vec3(0.0100, 0.0097, 0.0096)*ao;
  c += studio(vP, R, 0.26)*(0.034 + 0.5*p5(1.0 - nv))*specOcc(nv, ao, 0.4)*ao;
  emit(c*open);
}`;

const TITAN = [0.80, 0.765, 0.715];

export function makeMaterials(q) {
  const tipO = v3(...BUD.nozzleEnd).addScaledVector(v3(...BUD.nozzleDir), 0.9);
  const mk = (frag, defines, own) => {
    const uniforms = { ...U, uHand: { value: 1 }, uSeat: { value: 0 }, uF0: { value: v3(...TITAN) }, uAlb: { value: v3() }, uS: { value: 0.1 }, uTheta: { value: 0.45 }, uPitch: { value: 0.42 } };
    for (const [k, v] of Object.entries(own)) uniforms[k] = { value: v };
    const lines = frag === METAL && !defines.BASE ? strata(q.grain) + GRAIN : '';
    return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: HEAD + lines + frag, uniforms, defines });
  };
  return {
    blade: mk(METAL, { BLADE: 1 }, { uS: 0.085, uTheta: 0.62, uPitch: 0.44 }),
    stone: mk(STONE, { BLADE: 1 }, { uS: 0.018, uF0: v3(0.74, 0.715, 0.68) }),
    body: mk(CERAMIC, {}, { uS: 0.02, uAlb: v3(0.006, 0.006, 0.0065) }),
    tip: mk(SILICONE, {}, { uS: 0.3, uAlb: v3(0.052, 0.050, 0.049), uTipO: tipO, uTipD: v3(...BUD.nozzleDir).normalize() }),
    grille: mk(GRILLE, {}, { uS: 0.14, uTipO: tipO, uTipD: v3(...BUD.nozzleDir).normalize() }),
    pins: mk(PLAIN, {}, { uS: 0.06, uF0: v3(1.0, 0.74, 0.40) }),
    lid: mk(METAL, { LID: 1 }, { uS: 0.075, uTheta: 0.5, uPitch: 0.72 }),
    bowl: mk(METAL, { BASE: 1 }, { uS: 0.06, uTheta: 0.0, uPitch: 0.72 }),
    tray: mk(TRAY, {}, {}),
    bezel: mk(PLAIN, {}, { uS: 0.035 }),
    lidBezel: mk(PLAIN, {}, { uS: 0.035 }),
    lidStone: mk(STONE, { LID: 1 }, { uS: 0.018, uF0: v3(0.74, 0.715, 0.68) }),
  };
}
