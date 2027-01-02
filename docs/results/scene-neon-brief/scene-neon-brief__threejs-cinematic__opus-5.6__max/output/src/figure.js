// The only person in the film: a trench coat seen from behind, a suitcase, a clear vinyl umbrella.

import * as THREE from 'three';
import { Geo, M } from './geo.js';
import { uber, bind } from './materials.js';
import { NOISE, VOLUME, DYNAMIC, SPEC } from './glsl.js';
import { bytes } from './assets.js';
import { HERO } from './shots.js';
import { smoother, rng } from './util.js';
import { smoothLine } from './set.js';

//            colour     layer rough metal
const LOOK = [[0x6a6152, 7, 0.50, 0], [0x120f0e, 0, 0.30, 0], [0x8c6c58, 0, 0.45, 0], [0x17191d, 7, 0.5, 0], [0x0d0d0e, 0, 0.18, 0], [0x3f3a31, 7, 0.45, 0]];

function parse(buf) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength); let o = 0; const u32 = () => { const v = dv.getUint32(o, true); o += 4; return v; }, al = (n) => (n + 3) & ~3;
  const parts = [];
  for (let k = u32(); k > 0; k--) {
    const nv = u32(), ni = u32(), g = new THREE.BufferGeometry(), P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), T = new Float32Array(nv * 2), C = new Uint8Array(nv * 4), A = new Uint8Array(nv * 4);
    for (let i = 0; i < nv * 3; i++) P[i] = dv.getInt16(o + i * 2, true) / 16384 + (i % 3 === 1 ? 1 : 0); o += al(nv * 6);
    for (let i = 0; i < nv; i++) { let x = dv.getInt8(o + i * 2) / 127, y = dv.getInt8(o + i * 2 + 1) / 127, z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const s = x; x = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1); y = (1 - Math.abs(s)) * (y >= 0 ? 1 : -1); } const l = Math.hypot(x, y, z); N.set([(x / l) * 127, (y / l) * 127, (z / l) * 127, 0], i * 4); } o += al(nv * 2);
    for (let i = 0; i < nv; i++) { const [c, l, r, m] = LOOK[dv.getUint8(o + i)]; C.set([c >> 16, (c >> 8) & 255, c & 255, 40], i * 4); A.set([l, r * 255, m * 255, 0], i * 4); T.set([Math.atan2(P[i * 3 + 2], P[i * 3]) * 0.2, P[i * 3 + 1]], i * 2); } o += al(nv);
    const I = new Uint16Array(ni); for (let i = 0; i < ni; i++) I[i] = dv.getUint16(o + i * 2, true); o += al(ni * 2);
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(T, 2)); g.setAttribute('color', new THREE.BufferAttribute(C, 4, true)); g.setAttribute('mat', new THREE.BufferAttribute(A, 4)); g.setIndex(new THREE.BufferAttribute(I, 1));
    parts.push(g);
  }
  return parts;
}

// Loose strands over the sculpted bob. Against the light they are what makes it read as hair.
function strands() {
  const g = new Geo(16000), R = rng(77), m = M(0x17110e, 0, 0.26, 0, { g: 0 });
  const cap = (a, t, k) => { const rx = 0.095 * k, rz = 0.109 * k, ry = 0.112 * k; return [Math.cos(a) * Math.sin(t) * rx, 1.655 + Math.cos(t) * ry, 0.008 + Math.sin(a) * Math.sin(t) * rz]; };
  for (let i = 0; i < 340; i++) {
    const a = -0.35 + R() * (Math.PI + 0.7), fly = R() < 0.16, t0 = 0.15 + R() * 0.9, pts = [], w = (R() - 0.5) * 0.35, end = 1.548 - R() * R() * 0.034 + (fly ? 0.03 : 0), lift = 1.012 + R() * 0.018 + (fly ? 0.06 * R() : 0), curl = (R() - 0.35) * 0.018;
    for (let k = 0; k <= 9; k++) {
      const u = k / 9, t = t0 + (1.62 - t0) * Math.min(1, u * 1.5), p = cap(a + w * u, t, lift + (fly ? 0.05 * u : 0.006 * Math.sin(u * 9 + i)));
      if (u > 0.66) { const v = (u - 0.66) / 0.34; p[1] = p[1] + (end - p[1]) * v; p[0] *= 1 + curl * 8 * v * v; p[2] = 0.008 + (p[2] - 0.008) * (1 + curl * 8 * v * v); }
      pts.push(p);
    }
    g.tube(pts, (q) => 0.00155 * (1 - 0.72 * q * q) * (fly ? 0.6 : 1), 3, m, { caps: false });
  }
  return g.geometry();
}

// ---- umbrella geometry, local frame: hand at the origin, shaft along +y ----
const R = 0.545, H = 0.285, TOP = 0.845, TH = 1.28;
function canopy(u, phi, out = [0, 0, 0]) {
  const a = u * TH, rib = Math.abs(Math.cos(phi * 4)), sag = 1 - 0.062 * (1 - rib) * u * u, r = (R * Math.sin(a)) / Math.sin(TH) * sag, y = TOP - (H * (1 - Math.cos(a))) / (1 - Math.cos(TH)) + 0.022 * (1 - rib) * u * u;
  out[0] = Math.cos(phi) * r; out[1] = y; out[2] = Math.sin(phi) * r; return out;
}
function umbrellaFrame() {
  const g = new Geo(20000), steel = M(0xc9ccce, 0, 0.2, 0.85, { g: 0.1 }), white = M(0xd7dad6, 0, 0.35, 0, { g: 0.1 }), grip = M(0x1a1612, 0, 0.3, 0, { g: 0.1 });
  g.cyl([0, -0.10, 0], [0, TOP + 0.045, 0], 0.0055, 0.005, 8, steel); g.cyl([0, TOP + 0.03, 0], [0, TOP + 0.075, 0], 0.004, 0.002, 6, steel);
  g.tube(smoothLine([[0, -0.05, 0], [0, -0.16, 0], [0.004, -0.215, 0], [0.032, -0.248, 0], [0.064, -0.226, 0], [0.068, -0.195, 0]], 5), 0.0115, 9, grip);
  for (let i = 0; i < 8; i++) {
    const phi = (i / 8) * Math.PI * 2, pts = []; for (let k = 0; k <= 12; k++) { const p = canopy(k / 12, phi); pts.push([p[0], p[1] - 0.003, p[2]]); } g.tube(pts, 0.0024, 5, steel, { caps: false });
    const m = canopy(0.52, phi), e = canopy(1, phi); g.cyl([Math.cos(phi) * 0.014, TOP - 0.30, Math.sin(phi) * 0.014], [m[0], m[1] - 0.006, m[2]], 0.0018, 0.0018, 4, steel, { caps: false }); g.cyl([e[0], e[1], e[2]], [e[0] * 1.03, e[1] - 0.008, e[2] * 1.03], 0.0035, 0.0028, 6, white);
  }
  g.cyl([0, TOP - 0.33, 0], [0, TOP - 0.27, 0], 0.012, 0.012, 10, white);
  g.tube(Array.from({ length: 96 }, (_, i) => canopy(1, (i / 96) * Math.PI * 2, [0, 0, 0])), 0.0021, 4, white, { closed: true });
  return g.geometry();
}
function canopyMesh() {
  const nu = 14, np = 96, P = [], N = [], T = [], I = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= np; j++) {
    const u = i / nu, ph = (j / np) * Math.PI * 2, p = canopy(u, ph, [0, 0, 0]), a = canopy(Math.min(1, u + 0.01), ph, [0, 0, 0]), b = canopy(Math.max(0.002, u - 0.01), ph, [0, 0, 0]), c = canopy(Math.max(u, 0.02), ph + 0.01, [0, 0, 0]), d = canopy(Math.max(u, 0.02), ph - 0.01, [0, 0, 0]);
    const x = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], y = [c[0] - d[0], c[1] - d[1], c[2] - d[2]]; let n = [y[1] * x[2] - y[2] * x[1], y[2] * x[0] - y[0] * x[2], y[0] * x[1] - y[1] * x[0]]; const l = Math.hypot(...n) || 1; n = n.map((v) => v / l); if (n[1] < 0) n = n.map((v) => -v);
    P.push(...p); N.push(...n); T.push(ph, u);
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < np; j++) { const a = i * (np + 1) + j, b = a + np + 1; I.push(a, a + 1, b + 1, a, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); return g;
}

const CV = /* glsl */ `out vec3 vP, vN; out vec2 vUv; void main(){ vec4 w = modelMatrix*vec4(position, 1.); vP = w.xyz; vN = mat3(modelMatrix)*normal; vUv = uv; gl_Position = projectionMatrix*viewMatrix*w; }`;
// Clear vinyl under rain: every bead is a small lens that turns the picture behind it upside down.
const CF = /* glsl */ `
precision highp float; precision highp sampler3D; precision highp sampler2DShadow;
in vec3 vP, vN; in vec2 vUv; layout(location = 0) out vec4 o;
uniform sampler2D tBack, tDepth; uniform vec2 uRes; uniform float uTime, uNear, uFar, uDetail; uniform vec3 uFwd;
${NOISE}${VOLUME}${DYNAMIC}${SPEC}
float linZ(float z){ return uNear*uFar/(uFar - z*(uFar - uNear)); }
// beads in a jittered grid; returns normal slope xy, mask, rim
vec4 beads(vec2 s, float cs, float seed, float keep){
  vec2 g = s/cs, id = floor(g); vec4 r = vec4(0.);
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 c = id + vec2(i, j); float h = hash12(c + seed), per = 2.2 + 3.*hash12(c*1.7 + seed), t = uTime/per + h*9., cy = floor(t), a = fract(t);
    if (hash12(c + seed + cy*3.7) > keep) continue;
    vec2 o2 = hash22(c + seed*1.3 + cy); float R0 = (.20 + .26*o2.x*o2.y)*smoothstep(0., .06, a)*(1. - smoothstep(.9, 1., a));
    vec2 d = g - c - .5 - (o2 - .5)*.5; float l = length(d); if (l < R0) { float k = l/R0; r = vec4(d/R0, smoothstep(1., .78, k), k); }
  }
  return r;
}
void main(){
  vec2 suv = gl_FragCoord.xy/uRes; float z = dot(vP - cameraPosition, uFwd); if (linZ(texture(tDepth, suv).r) < z - .004) discard;
  vec3 V = normalize(cameraPosition - vP), N = normalize(vN); float side = dot(N, V) < 0. ? -1. : 1.; N *= side; float nv = max(dot(N, V), .02);
  float phi = vUv.x, u = vUv.y, rr = .55*sin(u*1.28)/.958; vec2 s = vec2(phi*max(rr, .05), u*.62);
  vec4 b1 = beads(s, .0125, 3., .62), b2 = beads(s, .0270, 11., .34), b = b2.z > .1 ? b2 : b1;
  // water running down the gores
  float lane = phi*9. + .25*sin(u*9. + phi*5.) + .12*sin(u*23. + phi*11.), id = floor(lane), h = hash12(vec2(id, 5.)), x = fract(lane) - .5, head = fract(uTime*(.16 + .2*h) + h*7.);
  float riv = exp(-x*x*260.)*smoothstep(head - .42, head, u)*step(u, head)*step(.45, h)*smoothstep(.05, .2, u);
  vec3 T = normalize(vec3(-sin(phi), 0., cos(phi))), B = normalize(cross(N, T));
  vec2 sl = b.xy*b.z*uDetail + vec2(-x*26., 0.)*riv*uDetail;
  vec3 N2 = normalize(N - (T*sl.x + B*sl.y)*.9);
  mat3 vm = mat3(viewMatrix); vec2 off = (vm*(N2 - N)).xy;
  // wavy vinyl, then lenses
  vec2 wob = (vec2(vnoise(s*26.), vnoise(s*26. + 40.)) - .5)*.0045;
  vec3 bg = texture(tBack, suv + wob + off*vec2(.050, .085)).rgb;
  float lens = max(b.z, riv); bg *= mix(1., .55 + .75*clamp(1. - b.w*b.w, 0., 1.), b.z);
  vec3 Eb = pointFluence(vP)*.25; Vol v = volFetch(vP); vec3 E = v.A*.25 + Eb;
  vec3 sd = vP - uSpotP; float s2 = dot(sd, sd); vec3 sp = vec3(0.); if (uSpotC.x > 0.) { float c = spotCone(vP); if (c > 0.) sp = uSpotC*c/(s2 + 1.)*spotVis(vP); }
  float gz = max(1. - nv, 0.), F = .045 + .9*gz*gz*gz*gz;
  vec3 R = reflect(-V, N2); vec3 env = envBox(vP, R, mix(.10, .03, lens))*clamp(lum(v.A)/uEnvA, .05, 2.5);
  // thin milky film: it lights up when the search light finds it
  float rimL = smoothstep(.90, 1., u), ribL = smoothstep(.95, 1., abs(cos(phi*4.))), far = 1. - uDetail;
  float film = .020 + .05*gz*gz + .10*smoothstep(.93, 1., u) + .05*smoothstep(.985, 1., abs(cos(phi*4.)));
  // from a distance the vinyl reads only by the moon glowing through it: rim, ribs, a veil of beads
  vec3 glow = vec3(1., .95, .84)*(far*(.030 + .085*pow(gz, 1.5) + .16*rimL + .10*ribL*smoothstep(.1, .5, u)) + .018*lens + .010*rimL);
  vec3 L = normalize(-sd), Hh = normalize(L + V); float gl = pow(max(dot(N2, Hh), 0.), 90.);
  vec3 col = bg*(1. - F)*(1. - film*1.2) + env*F + (E*.9 + sp*.17)*film*.9 + sp*(gl*.10 + lens*.012) + E*lens*.05 + glow;
  o = vec4(col, 1.);
}`;

export class Figure {
  constructor(scene, late) { this.scene = scene; this.late = late; }
  async load() {
    const [body, head] = parse(await bytes('figure.bin'));
    const sway = 'float k = smoothstep(1., .42, p.y); p.x += (sin(uTime*1.25 + p.y*3.2)*.0062 + sin(uTime*2.9 + p.z*9. + p.x*5.)*.0032)*k; p.z += (sin(uTime*1.05 + p.x*6. + 1.)*.0060 + .012)*k*k; float ch = exp(-pow((p.y - 1.27)/.13, 2.)); p += normal*ch*.0030*sin(uTime*1.55); p.y += ch*.0014*sin(uTime*1.55);';
    this.cloth = uber({ wet: 0.75, deform: sway, hull: true, cloth: true, shade: 0.42 }); this.skin = uber({ wet: 0.5, hull: true, cloth: true, shade: 0.16 }); this.metal = uber({ wet: 0.3, hull: true });
    const root = (this.root = new THREE.Group()); root.position.set(HERO[0], 0, HERO[2]); this.scene.add(root);
    this.body = new THREE.Mesh(body, this.cloth); root.add(this.body);
    this.head = new THREE.Group(); this.head.position.set(0, 1.5, 0); const hm = new THREE.Mesh(head, this.skin); hm.position.y = -1.5; const st = new THREE.Mesh(strands(), this.skin); st.position.y = -1.5; this.head.add(hm, st); root.add(this.head);
    this.umb = new THREE.Group(); this.umb.position.set(0.128, 1.252, -0.226); this.umb.add(new THREE.Mesh(umbrellaFrame(), this.metal)); root.add(this.umb);
    // suitcase on the wet ground
    const g = new Geo(4000), hide = M(0x4a2c1c, 7, 0.34, 0, { g: 0.5 }), edge = M(0x1c110b, 0, 0.35, 0, { g: 0.4 }), brass = M(0x8c7440, 0, 0.25, 0.8, { g: 0.3 });
    g.push(-0.50, 0.012, 0.10, 0.42); g.box(0, 0.19, 0, 0.56, 0.36, 0.17, hide, { ch: 0.022 }); for (const x of [-0.27, 0.27]) for (const y of [0.03, 0.35]) g.box(x, y, 0, 0.05, 0.05, 0.182, edge, { ch: 0.01 }); g.box(0, 0.19, 0, 0.566, 0.362, 0.012, edge);
    for (const x of [-0.16, 0.16]) { g.box(x, 0.19, 0, 0.034, 0.368, 0.178, edge); g.box(x, 0.30, 0.092, 0.042, 0.034, 0.008, brass, { ch: 0.004 }); } g.tube(smoothLine([[-0.07, 0.37, 0], [-0.062, 0.405, 0], [0, 0.415, 0], [0.062, 0.405, 0], [0.07, 0.37, 0]], 4), 0.011, 7, edge); g.pop();
    root.add(new THREE.Mesh(g.geometry(), this.metal));
    // canopy: drawn after the lens blur so that it can refract the blurred city
    this.cu = { tBack: { value: null }, tDepth: { value: null }, uRes: { value: new THREE.Vector2() }, uNear: { value: 0.08 }, uFar: { value: 700 }, uFwd: { value: new THREE.Vector3() }, uDetail: { value: 1 } };
    const cm = (side) => { const m = new THREE.Mesh(this.cg, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: CV, fragmentShader: CF, uniforms: { ...bind(), ...this.cu }, side, depthTest: false, depthWrite: false })); m.matrixAutoUpdate = false; m.frustumCulled = false; const s = new THREE.Scene(); s.add(m); s.matrixWorldAutoUpdate = true; m.userData.s = s; return m; };
    this.cg = canopyMesh(); this.inner = cm(THREE.BackSide); this.outer = cm(THREE.FrontSide);
    this.tips = Array.from({ length: 8 }, (_, i) => new THREE.Vector3(...canopy(1, (i / 8) * Math.PI * 2, [0, 0, 0])));
  }
  update(T) {
    const up = smoother(9.5, 11.0, T) * (1 - smoother(12.2, 14.4, T)); // looks up at the taxi, then lets it go
    this.up = up;
    this.head.rotation.set(0.10 - 0.36 * up + 0.012 * Math.sin(T * 0.8), 0.10 * Math.sin(T * 0.31 + 1) * (1 - up) + 0.05 * up, -0.02 + 0.015 * Math.sin(T * 0.57));
    this.umb.rotation.set(0.17 + 0.25 * up + 0.014 * Math.sin(T * 1.1) + 0.006 * Math.sin(T * 3.7), 0.02 * Math.sin(T * 0.5), 0.115 - 0.05 * up + 0.012 * Math.sin(T * 0.9 + 2), 'YXZ');
    this.umb.updateMatrix(); this.root.updateMatrixWorld(true);
    for (const m of [this.inner, this.outer]) { m.matrix.copy(this.umb.matrixWorld); m.matrixWorldNeedsUpdate = true; }
  }
}
