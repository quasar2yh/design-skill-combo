// 식물: 코끼리귀(알로카시아), 바나나, 양치, 야자, 덩굴. 모두 절차적 지오메트리 + 공용 잎 셰이더
import * as THREE from 'three';
import { U, pick, noise3, rng } from './core.js';
import { COMMON } from './glsl.js';
import { zoneChunk, zoneShade, zoneUniforms } from './stone.js';
import { normals } from './geo.js';

class LeafGeo { // position, normal, uv (leaf coordinates), aL = (flex, ao, kind, edge)
  constructor() { this.p = []; this.uv = []; this.a = []; this.i = []; this.n = 0; }
  v(x, y, z, u, w, flex, ao, kind, edge = 0) { this.p.push(x, y, z); this.uv.push(u, w); this.a.push(flex, ao, kind, edge); return this.n++; }
  q(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  build() { const g = new THREE.BufferGeometry(), p = new Float32Array(this.p), n = new Float32Array(p.length); normals(p, this.i, n); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.uv), 2)); g.setAttribute('aL', new THREE.BufferAttribute(new Float32Array(this.a), 4)); g.setIndex(this.i); return g; }
}
const V = (x, y, z) => new THREE.Vector3(x, y, z), cr = (pts, t) => new THREE.CatmullRomCurve3(pts).getPoint(t);
function stem(g, pts, r0, r1, n, flex0, flex1, kind = 9) { // thin round stalk
  const c = new THREE.CatmullRomCurve3(pts), S = 5; let prev = null, N = V(1, 0, 0);
  for (let i = 0; i <= n; i++) { const t = i / n, p = c.getPoint(t), T = c.getTangent(t); N.addScaledVector(T, -N.dot(T)).normalize(); const B = V().crossVectors(T, N), r = r0 + (r1 - r0) * t, row = []; for (let s = 0; s < S; s++) { const a = s / S * 6.2832; row.push(g.v(p.x + (N.x * Math.cos(a) + B.x * Math.sin(a)) * r, p.y + (N.y * Math.cos(a) + B.y * Math.sin(a)) * r, p.z + (N.z * Math.cos(a) + B.z * Math.sin(a)) * r, t, 0, flex0 + (flex1 - flex0) * t, 0.5 + 0.4 * t, kind)); } if (prev) for (let s = 0; s < S; s++) g.q(prev[s], prev[(s + 1) % S], row[(s + 1) % S], row[s]); prev = row; }
}
// outline of a heart/arrow-shaped aroid leaf: radius by angle from the tip (degrees), blade length 1 (0.72 tip + 0.28 lobes)
const HEART = [[0, 0.74], [6, 0.66], [14, 0.565], [28, 0.475], [46, 0.425], [68, 0.405], [92, 0.40], [118, 0.395], [138, 0.375], [153, 0.33], [165, 0.25], [174, 0.13], [180, 0.055]];
const heart = d => { d = Math.abs(d); for (let i = 1; i < HEART.length; i++) if (d <= HEART[i][0]) { const a = HEART[i - 1], b = HEART[i], t = (d - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t; } return 0.05; };

/** 큰 잎 한 장(잎자루 포함). 잎자루 높이 1, 잎 길이 s */
export function aroidLeaf(r, o = {}) {
  const g = new LeafGeo(), s = o.size ?? 0.62, hang = o.hang ?? 0.62, top = V((r() - 0.5) * 0.06, 1, 0.34), seed = r() * 40;
  if (!o.noStem) stem(g, [V(0, 0, 0), V(0, 0.45, 0.06), V(top.x * 0.6, 0.82, 0.19), top], 0.014, 0.007, 6, 0, 0.5);
  const base = o.noStem ? V(0, 0, 0) : top, A = o.ang ?? 32, K = o.rings ?? 6, D = V(0, -Math.sin(hang), Math.cos(hang)), N = V(0, Math.cos(hang), Math.sin(hang)), id = [];
  for (let k = 0; k <= K; k++) { const row = []; for (let j = 0; j <= A; j++) {
    const deg = -180 + 360 * j / A, a = deg * Math.PI / 180, R = heart(deg) * (k / K) * s, x = Math.sin(a) * R, y = Math.cos(a) * R, e = k / K, ax = Math.abs(x) / s, yy = y / s;
    const wav = e * e * (0.030 * Math.sin(a * 7 + seed) + 0.022 * Math.sin(a * 13 + seed * 2)) * s, fold = (0.20 * ax - 0.55 * ax * ax) * s, droop = -(0.30 * Math.max(0, yy) ** 2 + 0.16 * Math.max(0, -yy) + 0.30 * ax * ax) * s * (o.droop ?? 1);
    const h = fold + droop + wav; row.push(g.v(base.x + x, base.y + D.y * y + N.y * h, base.z + D.z * y + N.z * h, x / s, y / s, 0.45 + 0.55 * e, 0.72 + 0.28 * e, 0, e)); } id.push(row); }
  for (let k = 0; k < K; k++) for (let j = 0; j < A; j++) { if (k === 0) g.i.push(id[0][j], id[1][j], id[1][j + 1]); else g.q(id[k][j], id[k + 1][j], id[k + 1][j + 1], id[k][j + 1]); }
  return g.build();
}
/** 바나나 잎: 결을 따라 찢어진 긴 잎 */
export function bananaLeaf(r, o = {}) {
  const g = new LeafGeo(), Ln = 2, pts = [V(0, 0, 0), V(0, 0.62, 0.12), V(0, 1.14, 0.44), V(0, 1.34, 0.92), V(0, 1.16, 1.40), V(0, 0.84, 1.70)], c = new THREE.CatmullRomCurve3(pts); stem(g, pts, 0.030, 0.006, 12, 0, 1);
  const wid = t => 0.285 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.13) / 0.87)) ** 0.72), 0.62);
  for (const sd of [-1, 1]) { let t = 0.135; while (t < 0.985) { const dt = Math.min(0.035 + r() * r() * 0.16, 0.99 - t), droop = 0.18 + r() * 0.65 * (dt < 0.1 ? 1.15 : 0.6), M = Math.max(1, Math.round(dt / 0.04)), Kk = 5, id = [], gap = 0.0025 + r() * 0.010;
    for (let i = 0; i <= M; i++) { const row = [], u = t + dt * i / M; for (let k = 0; k <= Kk; k++) { const e = k / Kk, uu = u + 0.075 * e - (i === M ? gap * 1.6 * e * e : 0) + (i === 0 ? gap * 1.6 * e * e : 0), p = c.getPoint(Math.min(1, uu)), T = c.getTangent(Math.min(1, uu)), B = V(1, 0, 0), N = V().crossVectors(T, B).multiplyScalar(-1), w = wid(u) * e, h = 0.10 * w - droop * w * w * 3.2 + 0.010 * Math.sin(u * 90 + sd) * e;
      row.push(g.v(p.x + sd * w, p.y + N.y * h, p.z + N.z * h, u, sd * e, 0.25 + 0.75 * u, 0.70 + 0.3 * e, 1, e)); } id.push(row); }
    for (let i = 0; i < M; i++) for (let k = 0; k < Kk; k++) sd > 0 ? g.q(id[i][k], id[i + 1][k], id[i + 1][k + 1], id[i][k + 1]) : g.q(id[i][k], id[i][k + 1], id[i + 1][k + 1], id[i + 1][k]);
    t += dt; } }
  return g.build();
}
/** 깃꼴 잎(양치·야자). len 길이 1 기준 */
export function frond(r, o) {
  const g = new LeafGeo(), { n, leaf, width, sag = 0.2, pts, up = 0.25, seg = 2, taper = 0.35, sweep = 0.35, t0 = 0.12 } = o, c = new THREE.CatmullRomCurve3(pts); stem(g, pts, o.r0 ?? 0.008, 0.002, 9, 0, 1);
  for (let i = 0; i < n; i++) for (const sd of [-1, 1]) {
    const t = t0 + (1 - t0) * (i + (sd > 0 ? 0.25 : 0)) / n, p = c.getPoint(t), T = c.getTangent(t), B = V(sd, 0, 0), N = V().crossVectors(T, V(1, 0, 0)).multiplyScalar(-1), prof = Math.pow(Math.sin(Math.PI * Math.min(1, taper + (1 - taper) * t) * 0.985), 0.8), len = leaf * prof * (0.88 + 0.24 * r()), w = width * (0.6 + 0.4 * prof);
    const dir = B.clone().addScaledVector(T, sweep + 0.5 * t).addScaledVector(N, up * (1 - t)).normalize(), side = V().crossVectors(dir, N).normalize(), jag = (r() - 0.5) * 0.12; let L0 = null;
    for (let k = 0; k <= seg; k++) { const e = k / seg, ww = w * (k === seg ? 0.04 : Math.sin(Math.PI * (0.30 + 0.66 * e))), sy = -sag * len * e * e + jag * len * e, q = V(p.x + dir.x * len * e, p.y + dir.y * len * e + sy, p.z + dir.z * len * e), f = 0.2 + 0.8 * t;
      const a = g.v(q.x - side.x * ww, q.y - side.y * ww, q.z - side.z * ww, e, -1, f, 0.55 + 0.45 * e, o.kind ?? 2, e), b = g.v(q.x + side.x * ww, q.y + side.y * ww, q.z + side.z * ww, e, 1, f, 0.55 + 0.45 * e, o.kind ?? 2, e); if (L0) g.q(L0[0], L0[1], b, a); L0 = [a, b]; } }
  return g.build();
}
export const fern = (r, o = {}) => frond(r, { n: 26, leaf: 0.20, width: 0.018, seg: 3, sag: 0.25, up: 0.1, taper: 0.30, sweep: 0.25, pts: [V(0, 0, 0), V(0, 0.38, 0.14), V(0, 0.58, 0.42), V(0, 0.50, 0.80), V(0, 0.30, 1.05)], ...o });
export const palm = (r, o = {}) => frond(r, { n: 30, leaf: 0.58, width: 0.017, seg: 3, sag: 0.55, up: 0.45, taper: 0.26, sweep: 0.55, r0: 0.016, t0: 0.16, pts: [V(0, 0, 0), V(0, 0.85, 0.28), V(0, 1.35, 0.95), V(0, 1.30, 1.70), V(0, 0.92, 2.25)], kind: 3, ...o });

const LEAF_FRAG = zone => COMMON + zoneChunk(zone) + zoneShade(zone) + /* glsl */`
in vec3 vW,vN,vC; in vec2 vUV; in vec4 vL; out vec4 o0; uniform float uWet,uTr;
vec3 bumpN(vec3 P, vec3 N, float h){ vec3 px=dFdx(P), py=dFdy(P); vec3 a=cross(py,N), b=cross(N,px); float d=dot(px,a); vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b); return normalize(abs(d)*N-g); }
float vein(float c, float w){ float f=abs(fract(c)-.5)*2.; float a=fwidth(c)*2.; return 1.-smoothstep(w,w+a+.02,f); }
void main(){
  vec3 N=normalize(vN), V=normalize(uCam-vW); if(!gl_FrontFacing) N=-N;
  float k=vL.z, v=0., mid=0., h=0.; vec2 q=vUV;
  if(k<.5){ float ax=abs(q.x); float c=(q.y*1.-ax*.60-ax*ax*.5)*8.5; v=vein(c,.045)*smoothstep(.0,.02,ax)*.9; mid=1.-smoothstep(.004,.013+fwidth(q.x),ax); float fc=c*5.+ax*3., fine=vein(fc,.10)*.30*(1.-smoothstep(.12,.40,fwidth(fc))); v*=1.-smoothstep(.25,.7,fwidth(c)); h=(abs(fract(c)-.5)*.010+v*-.002+fine*.0006)*smoothstep(0.,.06,ax)*(1.-smoothstep(.10,.34,fwidth(c))); v=max(v,fine); }
  else if(k<1.5){ float c=q.x*46.-abs(q.y)*3.2; v=vein(c,.10)*.55; mid=1.-smoothstep(.02,.05,abs(q.y)); h=abs(fract(c)-.5)*.0035*(1.-smoothstep(.12,.40,fwidth(c))); v=max(v,vein(c*4.,.2)*.2*(1.-smoothstep(.10,.30,fwidth(c)))); }
  else if(k<5.){ mid=1.-smoothstep(.06,.20,abs(q.y)); h=abs(q.y)*.004*(1.-smoothstep(.25,.9,fwidth(q.y))); }
  else mid=1.;
  N=bumpN(vW,N,h);
  float n=texture(uNoise,vW.xz*.9+vW.y*.7+q*.3).r, old=smoothstep(.62,.9,n*.6+vC.z*.55)*step(k,4.);
  vec3 alb=mix(vec3(.022,.060,.014),vec3(.050,.110,.020),vC.x)*(.75+.5*n); alb=mix(alb,vec3(.20,.15,.035),old*.65*smoothstep(.35,1.,vL.w));
  vec3 tr=mix(vec3(.10,.26,.020),vec3(.25,.40,.035),vC.x); tr=mix(tr,vec3(.42,.27,.03),old*.5);
  alb=mix(alb,vec3(.13,.19,.06),max(v*.55,mid*.75)); tr*=1.-max(v*.35,mid*.8);
  if(k>8.){ alb=vec3(.05,.065,.022); tr=vec3(0.); }
  Surf f; f.P=vW; f.N=N; f.V=V; f.alb=alb*vC.y; f.tr=tr*vC.y*.9*uTr; f.alb*=mix(.62,1.,uTr); f.r=mix(.52,.30,uWet*(.6+.6*n)); f.f0=.045; f.ao=vL.y;
  vec3 c=shade(f,1.);
  #if OUTZ
  vec3 R=reflect(-V,N); float fr=.045+.95*pow(1.-sat(dot(N,V)),5.); c+=uAmbHi*fr*(.35+1.1*smoothstep(-.1,.9,R.y))*(1.-f.r)*f.ao*1.5*uJ;       // wet sheen of the bright canopy
  c+=f.tr*uAmbHi*.30*sat(.5-N.y*.5+.3)*f.ao*uJ;
  #endif
  o0=vec4(hdr(c),1.);
}`;
export function leafMat(zone, o = {}) {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, side: THREE.DoubleSide, defines: { OUTZ: +(zone === 'out'), BRUSH: +!!o.brush },
    uniforms: { ...zoneUniforms(zone), uWet: { value: o.wet ?? 0.6 }, uTr: { value: zone === 'out' ? 0.78 : 0.28 }, uSway: { value: o.sway ?? 1 } },
    vertexShader: /* glsl */`in vec4 aL; out vec3 vW,vN,vC; out vec2 vUV; out vec4 vL; uniform float uT,uSway; uniform vec3 uCam;
      void main(){ vec4 p=vec4(position,1.); vec3 n=normal, c=vec3(.5,1.,.3); vec3 b=vec3(0.);
        #ifdef USE_INSTANCING
        p=instanceMatrix*p; n=mat3(instanceMatrix)*n; b=instanceMatrix[3].xyz; 
        #ifdef USE_INSTANCING_COLOR
        c=instanceColor;
        #endif
        #endif
        vec4 w=modelMatrix*p; float ph=dot(b,vec3(1.7,2.3,1.1)), f=aL.x*aL.x*uSway; 
        w.xyz+=vec3(sin(uT*1.25+ph)+.45*sin(uT*2.9+ph*2.1),.55*sin(uT*1.7+ph*1.3)+.3*sin(uT*4.1+ph),.7*cos(uT*1.05+ph*1.7))*.022*f;
        #if BRUSH
        vec2 d=w.xy-uCam.xy; float l=length(d)+1e-4, near=1.-smoothstep(.15,1.15,abs(w.z-uCam.z+.12)); w.xy+=d/l*max(0.,.46-l)*near;   // the lens pushes leaves aside
        #endif
        vW=w.xyz; vN=mat3(modelMatrix)*n; vUV=uv; vL=aL; vC=c; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: LEAF_FRAG(zone),
  });
}
/** list of {p:[x,y,z], ry, rx, rz, s, c:[hue,bright,age]} -> InstancedMesh */
export function scatter(geo, mat, list) {
  const m = new THREE.InstancedMesh(geo, mat, list.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), P = new THREE.Vector3(), S = new THREE.Vector3(), c = new THREE.Color();
  list.forEach((o, i) => { e.set(o.rx || 0, o.ry || 0, o.rz || 0); q.setFromEuler(e); P.set(...o.p); const s = o.s ?? 1; Array.isArray(s) ? S.set(...s) : S.setScalar(s); M.compose(P, q, S); m.setMatrixAt(i, M); c.setRGB(...(o.c || [0.5, 1, 0.3])); m.setColorAt(i, c); });
  m.computeBoundingSphere(); return m;
}
/** small heart leaves along a hanging vine; returns placement list for scatter() */
export function vineLeaves(pts, r, o = {}) { const L = [], step = o.step ?? 0.055; let acc = 0; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); acc += d; while (acc > step) { acc -= step * (0.6 + r() * 0.8); const t = 1 - acc / d, ang = r() * 6.283; L.push({ p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], ry: ang, rx: 0.3 + r() * 0.7, rz: (r() - 0.5) * 0.8, s: (o.s ?? 0.09) * (0.55 + r() * 0.8), c: [r(), 0.75 + r() * 0.5, r() * 0.8] }); } } return L; }
export const C3 = (r, dark = 1) => [r(), (0.72 + r() * 0.5) * dark, r() * 0.9];
