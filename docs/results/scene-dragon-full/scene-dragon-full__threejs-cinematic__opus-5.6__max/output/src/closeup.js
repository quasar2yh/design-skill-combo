// Shot 2 set: the dragon's eye at 85 mm. A dense face patch, lids that fold as they open, a refracting eye,
// and a frosted rock close to the lens for the rack focus. Everything lives in the head's own space.
import * as THREE from 'three';
import { U, uni, mat, pass, target, HASH, v2, v3, v4, clamp, lerp, smooth, smoother, rng } from './gl.js';
import { SKY, HAZE, SHADOW, LIGHT } from './shade.js';
import { GROUND } from './terrain.js';
import { HEAD_Z } from './dragon/rig.js';

const E = [.515, .53, 1.46], RE = .205, RL = .229, F3 = (a) => `vec3(${a.map((v) => v.toFixed(5)).join(', ')})`;
const nz = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const AX = nz([-.06, -.13, 1]), OU = (() => { const o = [1, .05, 0], d = dt(o, AX); return nz(o.map((v, i) => v - AX[i] * d)); })(), BU = cr(AX, OU);      // along the lids, outwards, upwards

uni('uHeadM', new THREE.Matrix4()); uni('uLid', v4());               // upper lid 0..1, lower lid 0..1, third eyelid (-1 covers .. 1 gone), tremble
uni('uGaze', v4(0, 0, .5, 1));                                       // yaw, pitch, pupil width, light in the iris
uni('uIce', 1); uni('uCU', 0);

// ---------- the shape of the lids, shared by both meshes and by the eyeball (for the shade under the lid) ----------
const LID = /* glsl */`
uniform vec4 uLid; const vec3 EC = ${F3(E)}, AX = ${F3(AX)}, OU = ${F3(OU)}, BU = ${F3(BU)}; const float RL = ${RL}, LX = 0.44, LY = 0.78;      // LX, LY: size of the lid map in metres of skin
float lidMid(float t){ return -0.20 - 0.05*t - 0.05*(1.0 - t*t); }
float lidArch(float t, float p){ return t*t < 1.0 ? pow(1.0 - t*t, p) : 0.0; }
float lidUp(float s){ float t = s/0.176; return lidMid(t) + uLid.x*0.86*lidArch(t, 0.58)*(1.0 - 0.20*t); }
float lidLo(float s){ float t = s/0.176; return lidMid(t) - uLid.y*0.40*lidArch(t, 0.60)*(1.0 + 0.14*t); }
float lidRoot(float up){ return up > 0.5 ? 1.42 : -1.36; }
vec3 onBall(float s, float th, float R){ return EC + AX*s + (OU*cos(th) + BU*sin(th))*sqrt(max(R*R - s*s, 1e-5)); }
`;
const NOISE2 = /* glsl */`
float vn2(vec2 p){ vec2 i = floor(p), f = p - i; f = f*f*(3.0 - 2.0*f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + 1.0), f.x), f.y)*2.0 - 1.0; }
float fb2(vec2 p, int k){ float a = 0.5, s = 0.0; for (int i = 0; i < k; i++){ s += a*vn2(p); p = mat2(1.6, 1.2, -1.2, 1.6)*p + 3.7; a *= 0.5; } return s; }
`;
// scales lie on a grid of confocal ellipses around the slit of the closed eye: rows follow the lids and the scales grow with the distance
const CELLS = /* glsl */`
vec2 ellip(vec2 z){ vec2 w = vec2(z.x*z.x - z.y*z.y - 1.0, 2.0*z.x*z.y); float r = length(w); vec2 q = vec2(sqrt(max((r + w.x)*0.5, 0.0)), sqrt(max((r - w.x)*0.5, 0.0))*(w.y < 0.0 ? -1.0 : 1.0)); if (dot(q, z) < 0.0) q = -q; q += z; return vec2(log(max(length(q), 1.0)), atan(q.y, q.x)); }
vec3 cells(vec2 p, float per, out vec2 dc){ vec2 i = floor(p), f = p - i; float a = 9.0, b = 9.0, id = 0.0; dc = vec2(0.0); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++){ vec2 g = vec2(x, y), c = i + g; if (per > 0.0){ float m = max(per, 1.0); c.y = mod(c.y + m*4.0, m); } vec2 q = g + 0.14 + 0.72*h22(c + 3.7) - f; float d = dot(q, q); if (d < a){ b = a; a = d; dc = q; id = h21(c + 9.1); } else if (d < b) b = d; } return vec3(sqrt(a), sqrt(b), id); }
float dome(vec3 c, float k){ return pow(max(1.0 - pow(c.x/max(c.y, 1e-3), k), 0.0), 0.62); }          // a pebble: round crown, tight furrow
float seg(vec2 p, vec2 a, vec2 b, out float t){ vec2 d = b - a; t = clamp(dot(p - a, d)/dot(d, d), 0.0, 1.0); return length(p - a - d*t); }
`;
// face relief in metres: pebbled plates, fine cracks across the big ones, creases running out of both corners of the eye
const FACE_MAP = (r) => /* glsl */`${HASH}${NOISE2}${CELLS} out vec4 o;
void main(){
  vec2 q = vec2(${r.z0}, ${r.y0}) + vUv*vec2(${(r.z1 - r.z0).toFixed(4)}, ${(r.y1 - r.y0).toFixed(4)}), e = q - vec2(${E[2]}, ${(E[1] - .045).toFixed(3)}), w = vec2(fb2(q*4.5, 3), fb2(q*4.5 + 9.0, 3)); const float N = 44.0, A = 0.19;
  vec2 mn = ellip(e*vec2(1.0, 1.12)/A), p = mn*N/6.2832 + w*vec2(1.5, 1.2), dc, d2; float sh = sinh(min(mn.x, 4.0)), sn = sin(mn.y), s = A*sqrt(sh*sh + sn*sn)*6.2832/N, big = smoothstep(0.034, 0.075, s);
  vec3 c = cells(p, N, dc), c2 = cells(q/(s*0.34) + w*2.0, 0.0, d2), c3 = cells(q/(s*0.13) + 7.0, 0.0, d2); float g = c.y - c.x, bord = smoothstep(0.02, 0.26, g), D = dome(c, 2.5);
  float h = s*(0.235*D + (dc.x*0.10 + (c.z - 0.5)*0.12)*bord); h += s*big*bord*(0.055*exp(-dc.y*dc.y*26.0) + 0.030*(pow(smoothstep(0.0, 0.30, c2.y - c2.x), 0.7) - 1.0));                // the big ones carry a low keel and old cracks
  h += s*0.016*pow(smoothstep(0.02, 0.4, c3.y - c3.x), 0.7)*(0.35 + 0.65*(1.0 - bord));                                                                                       // granules, mostly in the furrows
  float fold = exp(-pow((mn.x - 1.05)/0.22, 2.0)); h += 0.0030*fold*sin(mn.x*62.0 + w.x*9.0 + sin(mn.y*5.0)*0.7);
  { float t, k = 0.0; vec2 y = q + w*0.018; float d = seg(y, vec2(1.62, 0.470), vec2(1.90, 0.405), t); k += exp(-d*d*9000.0)*(1.0 - t)*1.3; d = seg(y, vec2(1.30, 0.492), vec2(1.02, 0.545), t); k += exp(-d*d*9000.0)*(1.0 - t)*1.3; d = seg(y, vec2(1.25, 0.440), vec2(1.02, 0.395), t); k += exp(-d*d*14000.0)*(1.0 - t)*0.8; d = seg(y, vec2(1.26, 0.560), vec2(1.06, 0.655), t); k += exp(-d*d*14000.0)*(1.0 - t)*0.8; h -= k*0.0085; }
  h += s*0.0030*sin(c.x*44.0 + c.z*20.0 + w.y*5.0)*bord*big + fb2(q*95.0, 4)*0.0010*mix(0.6, 1.0, bord) + fb2(q*430.0, 2)*0.00026; vec3 pit = cells(q*210.0, 0.0, d2); h -= 0.00050*smoothstep(0.32, 0.0, pit.x)*step(0.62, pit.z);
  o = vec4(h, bord, c.z, s); }`;
// lid relief: a row of beads along the edge, then rows of small pebbles that follow it, with creases left by a thousand openings
const LID_MAP = /* glsl */`${HASH}${NOISE2}${CELLS} out vec4 o; const float LX = 0.44, LY = 0.78;
void main(){ vec2 z = vec2((vUv.x - 0.5)*LX, (vUv.y - 0.5)*LY), w = vec2(fb2(z*11.0 + 3.0, 3), fb2(z*11.0 + 8.0, 3)), dc, d2; float side = z.y < 0.0 ? 1.0 : 0.0; const float N = 68.0, A = 0.186;
  vec2 mn = ellip(z/A), p = mn*N/6.2832; float sh = sinh(min(mn.x, 4.0)), sn = sin(mn.y), s = max(A*sqrt(sh*sh + sn*sn)*6.2832/N, 0.004), row = p.x;
  vec3 c = cells(p + w*vec2(0.9, 1.1)*smoothstep(1.0, 3.0, row) + vec2(0.35, side*20.0), 0.0, dc); float D = dome(c, 2.6), bord = smoothstep(0.02, 0.28, c.y - c.x), id = c.z;
  float x = p.y*0.72 + side*17.3 + w.x*0.6, fx = abs(fract(x) - 0.5)*2.0, fy = clamp(abs(row - 0.62)/0.62, 0.0, 1.0), be = pow(max(1.0 - pow(fx, 3.2), 0.0)*max(1.0 - pow(fy, 3.0), 0.0), 0.45), m = smoothstep(1.34, 1.18, row);
  D = mix(D*smoothstep(1.22, 1.55, row), be, m); bord = mix(bord*smoothstep(1.22, 1.50, row), smoothstep(0.0, 0.55, be), m); id = mix(id, h11(floor(x) + side*50.0), m);
  float h = s*(0.245*D + (dc.x*0.08 + (id - 0.5)*0.13)*bord*(1.0 - m)); vec3 c3 = cells(p*3.4 + 5.0, 0.0, d2); h += s*0.016*pow(smoothstep(0.02, 0.4, c3.y - c3.x), 0.7);
  for (int k = 0; k < 4; k++){ float q = k == 0 ? 3.0 : k == 1 ? 5.3 : k == 2 ? 8.1 : 11.2, d = row - q + fb2(vec2(mn.y*2.2 + q, side + 0.3), 2)*0.9; h -= 0.0034*exp(-d*d*9.0)*smoothstep(0.05, 0.5, abs(sn)); h += 0.0016*exp(-pow(abs(d) - 0.9, 2.0)*2.4); }
  h += fb2(z*105.0, 4)*0.0008 + fb2(z*460.0, 2)*0.00022; o = vec4(h, bord, id, s); }`;
// how much sky each point of the closed face sees: the fold under the brow, the crease around the lids
const AO_MAP = (r) => /* glsl */`uniform sampler2D tFaceX; out vec4 o; const vec2 O = vec2(${r.z0}, ${r.y0}), D = vec2(${(r.z1 - r.z0).toFixed(4)}, ${(r.y1 - r.y0).toFixed(4)}); float H(vec2 q){ vec2 d = q - vec2(${E[2]}, ${E[1]}); float r = ${RL * RL} - dot(d, d); return max(textureLod(tFaceX, (q - O)/D, 0.0).r, r > 0.0 ? ${E[0]} + sqrt(r) : -1.0); }
void main(){ vec2 q = O + vUv*D, e = vec2(0.006, 0.0); float h = H(q), a = 0.0; vec2 g = clamp(vec2(H(q + e) - H(q - e), H(q + e.yx) - H(q - e.yx))/0.012, -2.5, 2.5); for (int i = 0; i < 18; i++){ float n = (float(i) + 0.5)*0.34907, s = 0.0; vec2 d = vec2(cos(n), sin(n)); for (int k = 1; k <= 11; k++){ float l = 0.17*pow(float(k)/11.0, 1.7); s = max(s, (H(q + d*l) - h - dot(g, d)*l)/l); } a += 1.0 - s/sqrt(1.0 + s*s); } o = vec4(vec3(a/18.0), 1.0); }`;

// ---------- skin ----------
const SKIN = (r) => /* glsl */`
${HASH}${SKY}${HAZE}${SHADOW}${LIGHT}${GROUND}
uniform vec3 cameraPosition; uniform float uIce; uniform mat4 uHeadM; uniform sampler2D tAO;
float openSky(vec3 q){ return textureLod(tAO, (q.zy - vec2(${r.z0}, ${r.y0}))/vec2(${(r.z1 - r.z0).toFixed(4)}, ${(r.y1 - r.y0).toFixed(4)}), 0.0).r; }
vec3 skin(vec3 P, vec3 q, vec3 N, vec3 Ng, vec3 V, vec4 m, float cav, float ao, float sh, float wet){
  float n1 = textureLod(tN3, q*0.95, 0.0).b, n2 = texture(tN3, q*4.2).r, n3 = texture(tN3, q*17.0).g, n4 = texture(tN3, q*63.0).r, far = smoothstep(0.17, 0.46, length((q - vec3(q.x, ${E[1]}, ${E[2]})).yz));
  vec3 alb = mix(vec3(0.036, 0.041, 0.060), vec3(0.165, 0.098, 0.070), clamp(m.z*0.60 + (n1 - 0.5)*1.5 + 0.16, 0.0, 1.0))*(0.62 + 0.78*n2); alb = mix(alb, vec3(0.285, 0.225, 0.185), smoothstep(0.58, 1.0, cav + (n4 - 0.45)*0.4)*0.50*m.y);
  alb = mix(vec3(0.036, 0.016, 0.018), alb, smoothstep(0.05, 0.75, m.y)); alb = mix(alb, vec3(0.052, 0.017, 0.017)*(0.5 + n3), wet*0.92);
  float rough = mix(0.64, 0.42, m.y) - 0.10*n3 - 0.26*wet, f0 = 0.048;
  // rime: fine ice on everything that looks up, and in the furrows away from the warm lids
  float up = Ng.y*0.50 + N.y*0.62, f = smoothstep(0.42, 1.02, up + (n2 - 0.5)*0.50 + (n3 - 0.45)*0.35 + (n4 - 0.45)*0.95 + 0.16*far - 0.10)*mix(0.25, 0.80, far); f = max(f, (1.0 - m.y)*smoothstep(0.36, 0.70, n3*0.5 + n4*0.5 + 0.22*far)*0.65*far); f *= uIce*(1.0 - wet);
  alb = mix(alb, uSnowT*0.92, f); rough = mix(rough, 0.72, f); f0 = mix(f0, 0.03, f); rough = calm(rough, N);
  float occ = ao*mix(0.34, 1.0, smoothstep(0.0, 0.8, m.y)); vec3 c = surface(P, N, V, alb, rough, f0, occ, sh, 1.0);
  c += uSunCol*vec3(0.30, 0.050, 0.035)*smoothstep(-0.35, 0.35, dot(N, uLitD))*(1.0 - max(dot(N, uLitD), 0.0))*0.10*(1.0 - f)*mix(1.0, 0.4, m.y)*ao;                 // blood under thin skin
  c += (uSunCol*sh*1.4 + uAmbT*0.7)*glint(P, V, length(cameraPosition - P))*f; if (wet > 0.0) c += (uHor*0.7 + uGlowC*0.5)*wet*pow(clamp(dot(N, normalize(V + vec3(-0.25, 0.95, 0.0))), 0.0, 1.0), 46.0)*(0.25 + 0.75*ao)*0.42; return c; }
`;
const FACE_VS = /* glsl */`in vec3 position, normal; in vec2 uv; uniform mat4 projectionMatrix, viewMatrix, uHeadM; uniform sampler2D tFace; out vec3 vP, vQ, vN; out vec2 vT; void main(){ float h = textureLod(tFace, uv, 1.0).r*smoothstep(0.80, 1.02, length((position.zy - vec2(${E[2]}, ${E[1]}))/vec2(0.215, 0.172))); vQ = position; vec3 p = position + normal*h; vN = normal; vT = uv; vec4 w = uHeadM*vec4(p, 1.0); vP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`;
const FACE_FS = (r) => /* glsl */`in vec3 vP, vQ, vN; in vec2 vT; out vec4 o; uniform sampler2D tFace; ${SKIN(r)}
void main(){
  vec3 V = normalize(cameraPosition - vP), n = normalize(vN); vec2 D = vec2(${(r.z1 - r.z0).toFixed(4)}, ${(r.y1 - r.y0).toFixed(4)}), tx = 1.0/vec2(textureSize(tFace, 0)); vec4 m = texture(tFace, vT);
  vec2 g = vec2(texture(tFace, vT + vec2(tx.x, 0.0)).r - texture(tFace, vT - vec2(tx.x, 0.0)).r, texture(tFace, vT + vec2(0.0, tx.y)).r - texture(tFace, vT - vec2(0.0, tx.y)).r)/(2.0*tx*D);
  vec2 e = vQ.zy - vec2(${E[2]}, ${E[1]}); float wet = smoothstep(1.02, 0.84, length(e/vec2(0.215, 0.172))); g *= 1.0 - 0.90*wet; m.y = mix(m.y, 0.8, wet);                  // wet: the smooth pink corners between the lids
  vec3 Tz = normalize(vec3(-n.z/max(n.x, 0.1), 0.0, 1.0)), Ty = normalize(vec3(-n.y/max(n.x, 0.1), 1.0, 0.0)); mat3 H = mat3(uHeadM); vec3 N = nrm(H*nrm(n - Tz*g.x*Tz.z - Ty*g.y*Ty.y)), Ng = nrm(H*n);
  float cav = clamp(0.5 + (m.r - textureLod(tFace, vT, 4.5).r)/(m.a*0.17 + 1e-4), 0.0, 1.0);
  // small shadows between the scales: walk the relief towards the light
  vec3 L = transpose(H)*uLitD; vec3 l = vec3(dot(L, Tz), dot(L, Ty), dot(L, n)); float sh = sunShadow(vP, Ng, 2.2); if (l.z > 0.0){ float k = 0.0; vec2 st = l.xy/max(l.z, 0.12)*0.0022/D; for (int i = 1; i <= 9; i++){ float t = float(i); k = max(k, (textureLod(tFace, vT + st*t, 0.5).r - m.r - 0.0022*t)/(0.0011*t + 0.0009)); } sh *= 1.0 - clamp(k, 0.0, 1.0); }
  float ao = openSky(vQ)*mix(0.60, 1.0, smoothstep(0.0, 0.5, cav))*mix(1.0, 0.6, wet);
  o = vec4(hdrClamp(skin(vP, vQ, N, Ng, V, m, cav, ao, sh, wet)), 1.0); }`;
// the lids turn about the axis through both corners; their skin slides up under the brow and folds a little on the way
const LID_VS = /* glsl */`in vec3 aL; uniform mat4 projectionMatrix, viewMatrix, uHeadM; uniform sampler2D tLid; ${LID} out vec3 vP, vQ, vN, vS, vV; out vec3 vL;
vec3 at(float s, float v, float up){ float m0 = lidMid(s/0.176), m = up > 0.5 ? lidUp(s) : lidLo(s), r0 = lidRoot(up), k = max(v, 0.0), th = mix(m, r0 + (m - m0)*0.45, k), roll = clamp(-v/0.06, 0.0, 1.0); th -= (up > 0.5 ? 1.0 : -1.0)*sin(roll*1.5708)*0.030;
  float sq = abs(m - m0)*0.55/abs(r0 - m0), R = RL - 0.0215*(1.0 - cos(roll*1.5708)), fold = sin(k*30.0 + s*9.0)*0.5 + sin(k*51.0 - s*14.0)*0.3; vec4 t = textureLod(tLid, vec2(s/LX, (r0 - m0)*k*RL/LY) + 0.5, 1.0);
  R += (t.r*(1.0 + sq*0.8) + fold*0.011*sq*smoothstep(0.04, 0.22, k) + 0.0035*exp(-pow((k - 0.012)/0.03, 2.0)))*(1.0 - roll) - 0.020*smoothstep(0.80, 1.0, k); return onBall(s, th, R); }
void main(){ float s = (aL.x - 0.5)*0.442, v = aL.y; vec3 p = at(s, v, aL.z), ds = at(s + 0.003, v, aL.z) - at(s - 0.003, v, aL.z), dv = at(s, v + 0.012, aL.z) - at(s, v - 0.012, aL.z); vS = ds/0.006; vV = dv/0.024; vec3 n = cross(ds, dv); vN = normalize(aL.z > 0.5 ? -n : n); vQ = p; vL = vec3(s, v, aL.z); vec4 w = uHeadM*vec4(p, 1.0); vP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`;
const LID_FS = (r) => /* glsl */`in vec3 vP, vQ, vN, vS, vV; in vec3 vL; out vec4 o; uniform sampler2D tLid; ${SKIN(r)}${LID} uniform vec4 uGaze;
void main(){ vec3 V = normalize(cameraPosition - vP), n = normalize(vN); mat3 H = mat3(uHeadM); float k = max(vL.y, 0.0), arc = (lidRoot(vL.z) - lidMid(vL.x/0.176))*RL, lv = max(length(vV), 0.02), in0 = smoothstep(-0.004, 0.004, vL.y); vec2 t = vec2(vL.x/LX, arc*k/LY) + 0.5, tx = 1.0/vec2(textureSize(tLid, 0)); vec4 m = texture(tLid, t);
  vec2 g = vec2(texture(tLid, t + vec2(tx.x, 0.0)).r - texture(tLid, t - vec2(tx.x, 0.0)).r, texture(tLid, t + vec2(0.0, tx.y)).r - texture(tLid, t - vec2(0.0, tx.y)).r)/(2.0*tx*vec2(LX, LY))*vec2(1.0, arc/lv); vec3 Ts = normalize(vS), Tv = vV/lv;
  vec3 N = nrm(H*nrm(n - (Ts*g.x + Tv*g.y)*in0)), Ng = nrm(H*n); float cav = clamp(0.5 + (m.r - textureLod(tLid, t, 4.0).r)/(m.a*0.19 + 1e-4), 0.0, 1.0), wet = smoothstep(0.012, -0.004, vL.y); if (wet > 0.0) N = nrm(N + (vec3(texture(tN3, vQ*31.0).r, texture(tN3, vQ*43.0).g, texture(tN3, vQ*37.0).b) - 0.47)*1.1*wet);
  vec3 L = transpose(H)*uLitD; vec3 l = vec3(dot(L, Ts), dot(L, Tv), dot(L, n)); float sh = sunShadow(vP, Ng, 2.0); if (l.z > 0.0 && in0 > 0.5){ float q = 0.0; vec2 st = l.xy/max(l.z, 0.15)*0.0014/vec2(LX, LY)*vec2(1.0, arc/lv); for (int i = 1; i <= 7; i++){ float a = float(i); q = max(q, (textureLod(tLid, t + st*a, 0.5).r - m.r - 0.0014*a)/(0.0008*a + 0.0006)); } sh *= 1.0 - clamp(q, 0.0, 1.0); }
  float ao = openSky(vQ)*mix(0.60, 1.0, smoothstep(0.0, 0.5, cav))*mix(1.0, 0.45, wet); m.y = mix(m.y, 0.75, wet); vec3 c = skin(vP, vQ, N, Ng, V, m, cav, ao, sh, wet); c *= mix(0.30, 1.0, clamp(smoothstep(0.0, 0.05, k) + wet, 0.0, 1.0)); c += vec3(0.95, 0.24, 0.030)*smoothstep(-0.026, -0.058, vL.y)*uGaze.w*(vL.z > 0.5 ? 0.025 : 0.10)*smoothstep(0.25, 1.0, uLid.y)*lidArch(vL.x/0.150, 1.0);          // the bright iris mirrored in the wet edge
  o = vec4(hdrClamp(c), 1.0); }`;

// ---------- the eye: cornea, refracted iris, slit pupil, third eyelid ----------
const EYE_FS = (r) => /* glsl */`in vec3 vP, vQ; out vec4 o; ${SKIN(r)} uniform vec4 uGaze; ${LID}
uniform vec3 uCamR, uCamU, uCamF;
vec3 mirror(vec3 r){ vec3 c = envLight(r, 0.04); vec2 k = vec2(dot(r, normalize(uCamR)), dot(r, normalize(uCamU))) - vec2(-0.45, 0.24); k = vec2(k.x*0.93 + k.y*0.36, k.y*0.93 - k.x*0.36)/vec2(0.40, 0.135); k.y += 0.22*k.x*k.x; float wn = smoothstep(1.05, 0.30, length(k) + (texture(tN2, k*vec2(0.05, 0.12) + 0.3).r - 0.5)*0.75)*step(0.0, -dot(r, uCamF)); wn *= 0.55 + 0.45*smoothstep(-0.55, 0.25, k.y); c += (uGlowC*1.4 + uHor)*wn*30.0; float hz = exp(-pow((r.y - 0.05)/0.10, 2.0)); c += uGlowC*hz*2.2*smoothstep(-0.9, 0.5, -r.z); float ridge = 0.03 + 0.05*texture(tN2, vec2(atan(r.x, r.z)*0.22, 0.3)).a; return c*mix(0.28, 1.0, smoothstep(ridge - 0.02, ridge + 0.01, r.y)); }
void main(){
  mat3 H = mat3(uHeadM); vec3 V = normalize(cameraPosition - vP), n = normalize(vQ - EC), Vh = transpose(H)*V, Lh = transpose(H)*uLitD; float cy = cos(uGaze.x), sy = sin(uGaze.x), cp = cos(uGaze.y), sp = sin(uGaze.y);
  vec3 go = normalize(OU*cy*cp + AX*sy*cp + BU*sp), ga = normalize(AX - go*dot(AX, go)), gb = cross(ga, go); if (dot(gb, BU) < 0.0) gb = -gb;                    // optic axis, towards the snout, up
  vec3 e = vec3(dot(n, ga), dot(n, gb), dot(n, go)), v = vec3(dot(Vh, ga), dot(Vh, gb), dot(Vh, go)), l = vec3(dot(Lh, ga), dot(Lh, gb), dot(Lh, go)); float rr = length(e.xy), IR = 0.640, dome = smoothstep(IR + 0.05, IR - 0.10, rr);
  vec3 nc = normalize(vec3(e.xy*mix(1.0, 1.42, dome), e.z)); vec3 Nw = nrm(H*(ga*nc.x + gb*nc.y + go*nc.z)), p = e*${RE}, rf = refract(-v, nc, 1.0/1.376); float t = (0.137 - p.z)/min(rf.z, -0.15); vec2 q = (p.xy + rf.xy*t)/0.128; float ri = length(q), an = atan(q.y, q.x);
  // iris: fibres that swell towards the collarette, dark outer ring, molten gold near the pupil
  float w = uGaze.z, y = clamp(abs(q.y)/0.86, 0.0, 1.0), slit = w*pow(1.0 - pow(y, 1.7), 0.8) + 0.004, pd = abs(q.x) - slit, pull = clamp((abs(q.x) - slit)/(1.0 - slit), 0.0, 1.0);
  float f1 = texture(tN2, vec2(an*0.955, ri*0.07 + 0.2)).a, f2 = texture(tN2, vec2(an*2.546, ri*0.16 + 0.5)).a, f3 = texture(tRock, q*0.42 + 0.3).b, fib = f1*0.55 + f2*0.45;
  vec3 iris = mix(vec3(1.00, 0.50, 0.075), vec3(0.62, 0.150, 0.018), smoothstep(0.10, 0.85, ri + (f3 - 0.5)*0.35)); iris = mix(iris, vec3(1.0, 0.74, 0.22), smoothstep(0.30, 0.0, pd)*0.75); iris *= 0.30 + 1.25*pow(fib, 1.25); iris *= 0.70 + 0.7*smoothstep(0.35, 0.75, f3); iris = mix(iris, vec3(0.085, 0.020, 0.010), smoothstep(0.80, 0.99, ri)); iris = mix(vec3(0.0025), iris, smoothstep(-0.004, 0.030, pd));
  vec2 ld = l.xy/max(length(l.xy), 1e-3); float caus = 0.55 + 1.15*smoothstep(-0.6, 0.9, dot(q, -ld)*0.9 + 0.1);                                          // light entering on one side brightens the far side of the iris
  vec3 scl = mix(vec3(0.080, 0.042, 0.030), vec3(0.020, 0.012, 0.012), smoothstep(0.66, 0.95, rr))*(0.6 + 0.8*fib); float irisM = smoothstep(IR + 0.012, IR - 0.030, rr);
  // shade under the lids, and their shadow
  vec3 d = vQ - EC; float s = dot(d, AX), th = atan(dot(d, BU), dot(d, OU)), a1 = lidUp(s) - th, a2 = th - lidLo(s), ao = mix(0.10, 1.0, smoothstep(-0.02, 0.42, a1))*mix(0.35, 1.0, smoothstep(-0.02, 0.22, a2)); float sh = sunShadow(vP, H*n, 2.5);
  vec3 amb = ambient(H*n)*1.25 + uGlowC*0.30, key = uSunCol*(0.35 + 0.65*sh); vec3 c = mix(scl*(amb*ao + key*max(dot(n, Lh), 0.0)*ao), iris*uGaze.w*(amb*ao*1.25 + key*caus*0.62*ao), irisM);
  // third eyelid: a milky skin drawn back towards the snout
  float ed = uLid.z*0.235 + 0.018*sin(th*3.0), nm = smoothstep(ed - 0.004, ed + 0.004, s)*step(-0.99, uLid.z) + step(uLid.z, -0.99); if (uLid.z > 0.98) nm = 0.0; float v1 = texture(tN2, vec2(s*3.1 + th*0.25, th*0.62)).r, v2 = texture(tN2, vec2(s*7.5 - th*0.5, th*1.5) + 0.4).g, vein = max(smoothstep(0.022, 0.0, abs(v1 - 0.5)), 0.55*smoothstep(0.030, 0.0, abs(v2 - 0.5)))*smoothstep(0.28, 0.0, abs(s - ed)); vec3 mem = mix(vec3(0.31, 0.29, 0.32)*(0.86 + 0.28*v2), vec3(0.22, 0.075, 0.080), vein*0.55)*(amb*ao*1.1 + key*(0.25 + 0.75*max(dot(n, Lh), 0.0))*ao); c = mix(c, mix(c*vec3(0.55, 0.50, 0.52), mem, 0.74), nm); c += uGlowC*nm*exp(-abs(s - ed)*220.0)*0.12*ao;
  // wet surface: the dawn sky mirrored in the cornea, and the tear line on the lower lid
  vec3 R = reflect(-V, mix(Nw, nrm(H*n), nm)); float fr = 0.028 + 0.972*pow(1.0 - clamp(dot(mix(Nw, nrm(H*n), nm), V), 0.0, 1.0), 5.0); c += mirror(R)*fr*mix(1.0, 0.55, nm)*mix(0.25, 1.0, ao)*1.5; vec3 hv = normalize(uLitD + V + 1e-4); c += uSunCol*ggx(clamp(dot(Nw, hv), 0.0, 1.0), 0.016)*0.010*sh; float tear = smoothstep(0.030, 0.012, a2)*smoothstep(-0.004, 0.006, a2); c += (uGlowC*0.55 + uAmbT*0.8)*tear*(0.35 + 0.65*texture(tN3, vQ*9.0).r);
  o = vec4(hdrClamp(c), 1.0); }`;

// ---------- frosted rock and its hoarfrost needles ----------
const ROCK_FS = (r) => /* glsl */`centroid in vec3 vP, vN, vQ; centroid in vec4 vA; out vec4 o; ${SKIN(r)}
void main(){ vec3 V = normalize(cameraPosition - vP), Ng = normalize(vN); float h1, t1, h2, t2; vec3 g1 = rockTri(vQ/0.34, Ng, h1, t1), g2 = rockTri(vQ/0.085 + 0.3, Ng, h2, t2); vec3 N = normalize(Ng + g1*0.55 + g2*0.70); float n1 = texture(tN3, vQ*3.1).b, n2 = texture(tN3, vQ*14.0).r, n3 = texture(tN3, vQ*52.0).g;
  vec3 alb = mix(vec3(0.030, 0.031, 0.040), vec3(0.120, 0.098, 0.086), smoothstep(0.3, 0.8, n1*0.7 + t2*0.45))*(0.55 + 0.9*t1); alb *= mix(0.45, 1.0, smoothstep(0.2, 0.55, vA.y)); alb = mix(alb, vec3(0.24, 0.215, 0.19), smoothstep(0.62, 0.92, vA.y)*0.5);
  float f = smoothstep(0.30, 0.72, N.y*0.62 + Ng.y*0.30 + (n2 - 0.5)*0.75 + (n3 - 0.45)*0.70 + smoothstep(0.52, 0.85, vA.y)*0.42 + 0.02); f = max(f, 0.30*smoothstep(0.35, 0.65, n3)); vec3 Nf = normalize(N + (vec3(n2, n3, texture(tN3, vQ*70.0).r) - 0.45)*1.1); N = normalize(mix(N, Nf, f)); alb = mix(alb, uSnowT*0.95, f); float rough = calm(mix(0.46, 0.66, f), N), ao = vA.x, sh = sunShadow(vP, Ng, 2.0);
  vec3 c = surface(vP, N, V, alb, rough, mix(0.05, 0.035, f), ao*mix(mix(0.6, 1.0, h2), 1.0, f), sh, 0.9); c += uSunCol*uSnowT*f*0.20*smoothstep(-0.6, 0.4, dot(N, uLitD))*mix(0.4, 1.0, sh); c += (uSunCol*sh*1.8 + uAmbT*1.1)*glint(vP, V, length(cameraPosition - vP))*f*1.3; o = vec4(hdrClamp(c), 1.0); }`;
const FROST_VS = /* glsl */`in vec3 position; in vec4 aP, aD; in vec3 aS; uniform mat4 projectionMatrix, viewMatrix, modelMatrix; out vec3 vP, vC; void main(){ vec3 z = normalize(aD.xyz), x = normalize(cross(abs(z.y) > 0.9 ? vec3(1, 0, 0) : vec3(0, 1, 0), z)), y = cross(z, x); float c = cos(aD.w), s = sin(aD.w); vec3 q = position; q.xy = mat2(c, s, -s, c)*q.xy; vec3 p = aP.xyz + (x*q.x + y*q.y)*aS.x + z*q.z*aP.w; vec4 w = modelMatrix*vec4(p, 1.0); vP = w.xyz; vC = vec3(position.z, aS.y, aS.z); gl_Position = projectionMatrix*viewMatrix*w; }`;
const FROST_FS = (r) => /* glsl */`in vec3 vP, vC; out vec4 o; ${SKIN(r)} void main(){ vec3 V = normalize(cameraPosition - vP), N = nrm(cross(dFdx(vP), dFdy(vP)) + 1e-12); if (dot(N, V) < 0.0) N = -N; float sh = sunShadow(vP, N, 2.0), a = pow(max(dot(normalize(N + (vec3(vC.y, vC.z, 0.5) - 0.5)*0.4), normalize(uLitD + V + 1e-4)), 0.0), 38.0);
  vec3 c = uSnowT*(ambient(N)*mix(0.45, 1.0, vC.x)*1.05 + uSunCol*(0.20 + 0.45*max(dot(N, uLitD), 0.0) + 0.30*max(dot(-N, uLitD), 0.0))*mix(0.4, 1.0, sh)); c += uRimC*pow(1.0 - max(dot(N, V), 0.0), 2.0)*0.45 + (uSunCol*1.6 + uAmbT)*a*2.2*sh; o = vec4(hdrClamp(c), 1.0); }`;
// ice dust in the air: each mote is drawn as the disc the lens would make of it
const MOTE_VS = /* glsl */`in vec3 position; in vec4 aS; uniform mat4 projectionMatrix, viewMatrix; uniform vec4 uLens; uniform float uTime, uPx; uniform vec3 uCamP, uCamF; out vec2 vC; void main(){ vec3 p = position + vec3(0.030, -0.045, 0.012)*(uTime - 6.0)*(0.5 + aS.z) + 0.02*sin(uTime*vec3(0.9, 0.7, 1.1)*(0.6 + aS.w) + aS.xyz*40.0); float d = max(dot(p - uCamP, uCamF), 0.05), px = 0.0011*(0.5 + aS.x)*4528.0*uPx/d, R = min(uLens.y*abs(d - uLens.x)/d, 46.0)*uPx; float r = max(max(px*0.5, R), 0.9*uPx); vC = vec2(min(px*px*0.25/(r*r), 1.0)*(0.55 + 0.45*sin(uTime*(3.0 + 5.0*aS.y) + aS.w*30.0)), R > 3.0 ? 1.0 : 0.0); gl_Position = projectionMatrix*viewMatrix*vec4(p, 1.0); gl_PointSize = r*2.0 + 1.5; if (d < 0.35) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`;
const MOTE_FS = /* glsl */`in vec2 vC; out vec4 o; uniform vec3 uAmbT, uSunCol, uGlowC; void main(){ float r = length(gl_PointCoord - 0.5)*2.0, a = vC.y > 0.5 ? smoothstep(1.0, 0.90, r)*(0.75 + 0.35*smoothstep(0.55, 0.95, r)) : exp(-r*r*3.5); o = vec4((uAmbT*2.0 + uSunCol*2.6 + uGlowC*0.8)*vC.x*a*1.15, 1.0); }`;

export class CloseUp {
  constructor(renderer, quad, pack, scene, shadowScene) {
    const f = pack.face, mk = (w, h, src) => { const t = target(w, h, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); t.texture.minFilter = THREE.LinearMipmapLinearFilter; t.texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); const m = pass(src); quad.draw(m, t); m.dispose(); return t.texture; };
    uni('tFace').value = mk(2560, 1428, FACE_MAP(f)); uni('tLid').value = mk(1024, 1536, LID_MAP);
    { const t = uni('tFaceX').value = new THREE.DataTexture(Uint16Array.from(pack.faceX, (v) => THREE.DataUtils.toHalfFloat(v)), f.nz, f.ny, THREE.RedFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; uni('tAO').value = mk(768, 428, AO_MAP(f)); }
    this.group = new THREE.Group(); scene.add(this.group); this.casts = new THREE.Group(); shadowScene.add(this.casts); const add = (g, m, cast) => { const x = new THREE.Mesh(g, m); x.frustumCulled = false; x.renderOrder = this.group.children.length - 20; this.group.add(x); if (cast) { const c = new THREE.Mesh(g, cast); c.frustumCulled = false; this.casts.add(c); x.userData.cast = c; } return x; }, dfs = 'out vec4 o; void main(){ o = vec4(1.0); }', two = { side: THREE.DoubleSide };
    // face patch: finer rows and columns near the eye
    { const X = pack.faceX, sx = (z, y) => { const u = clamp((z - f.z0) / (f.z1 - f.z0) * (f.nz - 1), 0, f.nz - 1.001), v = clamp((y - f.y0) / (f.y1 - f.y0) * (f.ny - 1), 0, f.ny - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, o = i + j * f.nz; return (X[o] * (1 - a) + X[o + 1] * a) * (1 - b) + (X[o + f.nz] * (1 - a) + X[o + f.nz + 1] * a) * b; };
      const axis = (a, b, c, n) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, w = .42 * t + .58 * t * t * t; o.push(c + (w < 0 ? (c - a) : (b - c)) * w); } return o; }, Zs = axis(f.z0 + .01, f.z1 - .01, E[2], 420), Ys = axis(f.y0 + .01, f.y1 - .01, E[1], 260), P = [], N = [], T = [], I = [], sm = (z, y) => (sx(z, y) * 2 + sx(z + .012, y) + sx(z - .012, y) + sx(z, y + .012) + sx(z, y - .012)) / 6;
      for (const y of Ys) for (const z of Zs) { const e = .010, dz = (sm(z + e, y) - sm(z - e, y)) / (2 * e), dy = (sm(z, y + e) - sm(z, y - e)) / (2 * e), l = Math.hypot(1, dy, dz); P.push(sm(z, y), y, z); N.push(1 / l, -dy / l, -dz / l); T.push((z - f.z0) / (f.z1 - f.z0), (y - f.y0) / (f.y1 - f.y0)); }
      const C = Zs.length; for (let j = 0; j < Ys.length - 1; j++) for (let i = 0; i < C - 1; i++) { const a = j * C + i, b = a + 1, c = a + C, d = c + 1, xs = [a, b, c, d].map((k) => P[k * 3]); if (Math.max(N[a * 3], N[b * 3], N[c * 3], N[d * 3]) < .12 || Math.min(...xs) < .02 || (Math.max(...xs) - Math.min(...xs) > .09 && Math.hypot((Zs[i] - E[2]) * .8, Ys[j] - E[1]) > .30)) continue; I.push(a, c, b, b, c, d); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); add(g, mat(FACE_VS, FACE_FS(f), {}, two), mat(FACE_VS, dfs, {}, two)); }
    // lids
    { const P = [], I = [], nu = 190, nv = 84; for (let k = 0; k < 2; k++) { const o = P.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const v = j < 8 ? -.06 * (1 - j / 8) : Math.pow((j - 8) / (nv - 8), 1.15); P.push(i / nu, v, k); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * (nu + 1) + i, b = a + nu + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('aL', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); add(g, mat(LID_VS, LID_FS(f), {}, two), mat(LID_VS, dfs, {}, two)); }
    { const g = new THREE.SphereGeometry(RE, 72, 48); add(g, mat('in vec3 position; uniform mat4 projectionMatrix, viewMatrix, uHeadM; out vec3 vP, vQ; void main(){ vQ = position + ' + F3(E) + '; vec4 w = uHeadM*vec4(vQ, 1.0); vP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }', EYE_FS(f))); }
    // rock
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(pack.pos, 3)); rg.setAttribute('normal', new THREE.BufferAttribute(pack.nor, 3)); rg.setAttribute('aA', new THREE.BufferAttribute(pack.a, 4, true)); rg.setIndex(new THREE.BufferAttribute(pack.idx, 1));
    this.rock = add(rg, mat('in vec3 position, normal; in vec4 aA; uniform mat4 projectionMatrix, viewMatrix, modelMatrix; centroid out vec3 vP, vN, vQ; centroid out vec4 vA; void main(){ vQ = position; vA = aA; vN = normalize(mat3(modelMatrix)*(normal*vec3(1.0, 1.0, 6.25))); vec4 w = modelMatrix*vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }', ROCK_FS(f), {}, two), mat('in vec3 position; uniform mat4 projectionMatrix, viewMatrix, modelMatrix; void main(){ gl_Position = projectionMatrix*viewMatrix*modelMatrix*vec4(position, 1.0); }', dfs, {}, two));
    { const R = rng(91), n = 15000, A = new Float32Array(n * 4), D = new Float32Array(n * 4), S = new Float32Array(n * 3), nt = pack.idx.length / 3; let k = 0, guard = 0; while (k < n && guard++ < 6e5) { const t = Math.floor(R() * nt), i = [0, 1, 2].map((c) => pack.idx[t * 3 + c]), w = [R(), R()]; if (w[0] + w[1] > 1) { w[0] = 1 - w[0]; w[1] = 1 - w[1]; } const at = (B, s, c) => B[i[0] * s + c] * (1 - w[0] - w[1]) + B[i[1] * s + c] * w[0] + B[i[2] * s + c] * w[1];
        const N = [0, 1, 2].map((c) => at(pack.nor, 3, c)), edge = at(pack.a, 4, 1) / 255, ao = at(pack.a, 4, 0) / 255, y = at(pack.pos, 3, 1), pr = clamp(N[1] * .8 + .25) * .55 + smooth(.54, .72, edge) * .9; if (R() > pr * ao || y < -.27) continue; const L = (.0035 + .0125 * Math.pow(R(), 2.6)) * (.55 + .8 * smooth(.5, .7, edge)); A.set([at(pack.pos, 3, 0), y, at(pack.pos, 3, 2), L], k * 4); const d = nz([N[0] * .75 - .42 + (R() - .5) * 1.0, N[1] * .75 + .38 + (R() - .5) * .8, N[2] * .75 + .12 + (R() - .5) * .9]); D.set([...d, R() * 6.283], k * 4); S.set([.00022 + .00045 * R(), R(), R()], k * 3); k++; }
      const g = new THREE.InstancedBufferGeometry(), v = [], q = [[1, 0], [-.5, .87], [-.5, -.87]]; for (let a = 0; a < 3; a++) { const p = q[a], r = q[(a + 1) % 3]; v.push(p[0], p[1], 0, r[0], r[1], 0, p[0] * .55, p[1] * .55, .6, r[0], r[1], 0, r[0] * .55, r[1] * .55, .6, p[0] * .55, p[1] * .55, .6, p[0] * .55, p[1] * .55, .6, r[0] * .55, r[1] * .55, .6, 0, 0, 1); }
      g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('aP', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('aD', new THREE.InstancedBufferAttribute(D, 4)); g.setAttribute('aS', new THREE.InstancedBufferAttribute(S, 3)); g.instanceCount = k; this.frost = add(g, mat(FROST_VS, FROST_FS(f), {}, two)); this.frost.matrixAutoUpdate = this.rock.matrixAutoUpdate = false; this.rock.renderOrder = -40; this.frost.renderOrder = -39; }      // nearest first: it hides a third of the face
    { const g = this.motesG = new THREE.BufferGeometry(); this.motes = new THREE.Points(g, mat(MOTE_VS, MOTE_FS, {}, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); this.motes.frustumCulled = false; this.motes.renderOrder = 50; this.group.add(this.motes); }
    this.visible = false;
  }
  set visible(v) { this.group.visible = this.casts.visible = v; U.uCU.value = v ? 1 : 0; }
  // the set is built around the resting head once; the camera is locked to that place
  place(S) {
    const m = this.headMatrix(S), W = (p) => new THREE.Vector3(...p).applyMatrix4(m), eye = W(E), out = new THREE.Vector3(1, .13, .20).normalize().transformDirection(m), D = 2.95, cam = eye.clone().addScaledVector(out, D), look = W([E[0], E[1] - .045, E[2] + .115]);
    const M = new THREE.Matrix4().lookAt(cam, look, new THREE.Vector3(0, 1, 0)).setPosition(cam); this.camM = M; const rm = M.clone().multiply(new THREE.Matrix4().makeTranslation(-.055, -.018, -1.14)).multiply(new THREE.Matrix4().makeRotationY(.10)).multiply(new THREE.Matrix4().makeScale(1, 1, .4)); for (const x of [this.rock, this.frost, this.rock.userData.cast]) { x.matrixAutoUpdate = false; x.matrix.copy(rm); x.matrixWorldNeedsUpdate = true; }
    const R = rng(5), n = 420, P = new Float32Array(n * 3), A = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const d = .5 + 3.2 * Math.pow(R(), .8), p = new THREE.Vector3((R() - .5) * .62 * d, (R() - .5) * .42 * d, -d).applyMatrix4(M); P.set([p.x, p.y, p.z], i * 3); A.set([R(), R(), R(), R()], i * 4); } this.motesG.setAttribute('position', new THREE.BufferAttribute(P, 3)); this.motesG.setAttribute('aS', new THREE.BufferAttribute(A, 4));
    { const V = M.clone().invert().multiply(rm), g = this.rock.geometry.attributes, a = new THREE.Vector3(), b = new THREE.Vector3(), Z = []; for (let i = 0; i < g.position.count; i += 3) { a.fromBufferAttribute(g.position, i).applyMatrix4(V); b.fromBufferAttribute(g.normal, i).transformDirection(V); if (b.dot(a) < 0 && Math.abs(a.x / a.z) < .20 && Math.abs(a.y / a.z) < .115) Z.push(-a.z); } this.focusRock = Z.sort((x, y) => x - y)[Z.length >> 1]; }      // focus: the middle of what the lens sees of the rock
    this.focusEye = D - .20; this.centre = eye.clone().addScaledVector(out, .35); return { p: cam.toArray(), t: look.toArray() };
  }
  headMatrix(S) { const R = S.R[41], T = S.T[41]; return new THREE.Matrix4().set(R[0][0], R[1][0], R[2][0], T[0], R[0][1], R[1][1], R[2][1], T[1], R[0][2], R[1][2], R[2][2], T[2], 0, 0, 0, 1); }
  // the acting of the eye. T: film time (4..8)
  update(T, S) {
    U.uHeadM.value.copy(this.headMatrix(S)); const o = T - 6.5, tw = Math.exp(-(((T - 6.22) / .05) ** 2)) * .035 + Math.exp(-(((T - 6.36) / .04) ** 2)) * .055;              // two small twitches before it wakes
    const up = o <= 0 ? 0 : 1 - Math.exp(-o * 7.5) * (Math.cos(o * 6.5) + .9 * Math.sin(o * 6.5)), settle = .035 * Math.exp(-(((T - 7.42) / .09) ** 2)); U.uLid.value.set(clamp(tw + up * .97 - settle, 0, 1.06), clamp(tw * .4 + smoother(.02, .42, o) * .94, 0, 1), lerp(-1, 1, smoother(.10, .52, o)), 0);
    const pu = o <= .16 ? .62 : lerp(.62, .085, 1 - Math.exp(-(o - .16) * 6.2) * (Math.cos((o - .16) * 5) + .7 * Math.sin((o - .16) * 5))); const sac = smoother(7.30, 7.36, T);                      // the pupil narrows with a slight overshoot; then the gaze jumps to the light
    U.uGaze.value.set(lerp(.10, .235, sac) + .004 * Math.sin(T * 9), lerp(-.03, .045, sac), Math.max(pu, .06), .62 + .42 * smooth(.05, .8, o)); U.uIce.value = 1 - .25 * smooth(0, 1, o);
  }
}
