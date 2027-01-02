// Air traffic. The hero is an empty taxi: the boxy sedan every Korean remembers from the eighties,
// with lift fans where the wheels were and its VACANT sign on the belly, where the customers are.

import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { Geo, M } from './geo.js';
import { Faces } from './signs.js';
import { U, uber, faceMaterial, bind } from './materials.js';
import { clamp, lerp, smooth, smoother, rng } from './util.js';

const E = (c, e) => M(c, 0, 0.2, 0, { e, g: 0 });

// Loft half-sections into the builder with creased normals.
function loft(geo, sections, m, crease = 0.62) {
  const n = sections[0].p.length, pos = [];
  const ring = sections.map((s) => { const r = s.p.map(([x, y]) => [x, y, s.z]); const l = s.p.slice().reverse().filter(([x]) => x > 1e-4).map(([x, y]) => [-x, y, s.z]); return [...r, ...l]; });
  const k = ring[0].length;
  const quad = (a, b, c, d) => { pos.push(...a, ...b, ...c, ...a, ...c, ...d); };
  for (let i = 0; i < ring.length - 1; i++) for (let j = 0; j < k; j++) { const q = (j + 1) % k; quad(ring[i][j], ring[i + 1][j], ring[i + 1][q], ring[i][q]); }
  for (const [r, f] of [[ring[0], 1], [ring[ring.length - 1], 0]]) { const c = [0, r.reduce((a, b) => a + b[1], 0) / k, r[0][2]]; for (let j = 0; j < k; j++) { const a = r[j], b = r[(j + 1) % k]; if (f) pos.push(...c, ...a, ...b); else pos.push(...c, ...b, ...a); } }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g = toCreasedNormals(g, crease);
  const P = g.attributes.position, N = g.attributes.normal;
  for (let i = 0; i < P.count; i += 3) { const v = []; for (let j = 0; j < 3; j++) { const q = i + j; v.push(geo.vert(P.getX(q), P.getY(q), P.getZ(q), N.getX(q), N.getY(q), N.getZ(q), P.getX(q) * 0.9 + P.getY(q) * 0.3, P.getZ(q) * 0.9, m)); } geo.tri(v[0], v[1], v[2]); }
  return n;
}

// x right, y up, nose toward -z. Belly at y = 0.
function buildTaxi(A) {
  const g = new Geo(40000), f = new Faces();
  const PAINT = M(0xc05a24, 0, 0.2, 0.12, { g: 0.35 }), LOW = M(0x1d1f22, 0, 0.42, 0.35, { g: 0.6 }), BELLY = M(0x3c4044, 6, 0.36, 0.6, { g: 0.55 }), TRIM = M(0x0c0d0f, 0, 0.35, 0.1, { g: 0.2 }), CHROME = M(0xa9abad, 0, 0.16, 0.9, { g: 0.2 }), GLASS = M(0x07090c, 0, 0.05, 0, { g: 0.1 });
  const S = (z, w, y0, y1) => ({ z, p: [[0, y0], [w * 0.74, y0], [w * 0.92, y0 + 0.05], [w, y0 + 0.17], [w, y0 + 0.36], [w * 0.985, y1 - 0.14], [w * 0.93, y1 - 0.02], [w * 0.80, y1 + 0.005], [0, y1 + 0.03]] });
  loft(g, [S(-2.32, 0.82, 0.22, 0.50), S(-2.24, 0.90, 0.13, 0.575), S(-1.9, 0.945, 0.04, 0.63), S(-1.0, 0.965, 0, 0.70), S(0, 0.975, 0, 0.73), S(1.0, 0.97, 0, 0.75), S(1.75, 0.955, 0.02, 0.77), S(2.16, 0.93, 0.08, 0.765), S(2.30, 0.88, 0.20, 0.70)], PAINT);
  // greenhouse: dark glass with painted roof and pillars
  const G = (z, wb, wt, yb, yt) => ({ z, p: [[0, yb], [wb, yb], [lerp(wb, wt, 0.5) + 0.012, (yb + yt) / 2], [wt + 0.03, yt - 0.05], [wt - 0.04, yt], [0, yt + 0.018]] });
  loft(g, [G(-1.16, 0.84, 0.82, 0.68, 0.70), G(-0.34, 0.84, 0.63, 0.70, 1.235), G(0.1, 0.84, 0.64, 0.70, 1.265), G(0.72, 0.84, 0.63, 0.70, 1.245), G(1.52, 0.84, 0.80, 0.70, 0.775)], GLASS, 0.5);
  g.box(0, 1.262, 0.2, 1.2, 0.035, 1.02, PAINT, { ch: 0.015 });
  for (const s of [-1, 1]) {
    const bar = (a, b, r) => g.cyl([a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], r, r, 6, PAINT, { caps: false });
    bar([0.84, 0.70, -1.12], [0.655, 1.235, -0.34], 0.026); bar([0.655, 1.24, -0.34], [0.655, 1.25, 0.72], 0.026); bar([0.655, 1.245, 0.72], [0.82, 0.77, 1.5], 0.045); bar([0.86, 0.72, 0.18], [0.67, 1.24, 0.18], 0.024);
    g.box(s * 0.975, 0.44, 0.0, 0.02, 0.035, 3.5, TRIM); // rubbing strip
    g.box(s * 0.99, 0.80, -0.78, 0.16, 0.1, 0.12, PAINT, { ch: 0.02 }); // mirror
    // sill light line: how you see a dark car at night
    g.box(s * 0.962, 0.075, 0.1, 0.018, 0.022, 2.4, E(0xff8a3a, 0.16));
    // lift pods where the wheels were
    for (const z of [-1.42, 1.38]) {
      const px = s * 0.90;
      g.lathe(px, -0.05, z, [[0.30, 0.02], [0.385, 0.0], [0.43, 0.05], [0.44, 0.17], [0.40, 0.255], [0.30, 0.275]], 26, LOW);
      g.lathe(px, -0.05, z, [[0.30, 0.275], [0.30, 0.02]], 26, TRIM);
      g.tube(Array.from({ length: 26 }, (_, i) => [px + Math.cos((i / 26) * 6.2832) * 0.292, 0.02, z + Math.sin((i / 26) * 6.2832) * 0.292]), 0.012, 6, E(0x9fdcff, 0.5), { closed: true });
      g.cyl([px, -0.02, z], [px, 0.2, z], 0.085, 0.085, 12, LOW); g.cyl([px, -0.03, z], [px, -0.02, z], 0.05, 0.05, 10, E(0xbfe8ff, 0.3));
      for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.2832; g.push(px + Math.cos(a) * 0.185, 0.08, z + Math.sin(a) * 0.185, -a, 0.5); g.box(0, 0, 0, 0.21, 0.012, 0.085, CHROME); g.pop(); }
      g.cyl([px, 0.19, z], [px, 0.2, z], 0.295, 0.295, 20, E(0x3c7fb8, 0.10), { cap1: false });
      g.cyl([px, 0.215, z], [px, 0.262, z], 0.31, 0.30, 22, LOW); for (let i = -3; i <= 3; i++) g.box(px + i * 0.075, 0.268, z, 0.022, 0.014, 0.5 - Math.abs(i) * 0.05, TRIM);
      g.box(s * 0.99, 0.28, z, 0.06, 0.1, 0.62, PAINT, { ch: 0.02 });
    }
    // headlights, tail lights, blinkers
    for (const k of [0.66, 0.40]) { g.box(s * k, 0.43, -2.305, 0.235, 0.135, 0.06, CHROME, { ch: 0.012 }); g.box(s * k, 0.43, -2.338, 0.20, 0.10, 0.012, E(0xffe9c8, 0.95)); }
    g.box(s * 0.84, 0.43, -2.27, 0.09, 0.12, 0.05, E(0xff7a1a, 0.22));
    g.box(s * 0.62, 0.55, 2.292, 0.46, 0.085, 0.035, E(0xff1408, 0.62)); g.box(s * 0.62, 0.455, 2.292, 0.46, 0.05, 0.03, E(0xff5a10, 0.14));
    g.cyl([s * 0.46, 0.27, 2.16], [s * 0.46, 0.27, 2.36], 0.11, 0.125, 18, CHROME, { cap0: false, cap1: false }); g.cyl([s * 0.46, 0.27, 2.2], [s * 0.46, 0.27, 2.24], 0.1, 0.1, 18, E(0xff8038, 0.55), { cap0: false });
    // belly furniture
    g.box(s * 0.66, -0.012, 0, 0.07, 0.05, 1.7, BELLY, { ch: 0.01 }); g.cyl([s * 0.52, -0.03, -1.0], [s * 0.52, -0.03, 1.0], 0.02, 0.02, 6, CHROME);
    g.cyl([s * 0.94, 0.30, -2.05], [s * 0.985, 0.30, -2.05], 0.03, 0.03, 8, E(s < 0 ? 0xff1a10 : 0x20ff60, 0.6)); // port red, starboard green
  }
  // grille and bumpers
  g.box(0, 0.43, -2.312, 0.52, 0.13, 0.03, TRIM); for (let i = 0; i < 4; i++) g.box(0, 0.38 + i * 0.033, -2.33, 0.5, 0.008, 0.012, CHROME);
  g.box(0, 0.26, -2.31, 1.66, 0.11, 0.12, LOW, { ch: 0.03 }); g.box(0, 0.30, 2.31, 1.74, 0.11, 0.1, LOW, { ch: 0.03 });
  // belly pan, hatches, battery ribs, running lights
  g.box(0, -0.004, 0, 1.24, 0.03, 3.1, BELLY, { ch: 0.012 });
  for (const z of [-1.28, 1.16]) g.box(0, -0.035, z, 0.92, 0.05, 0.42, LOW, { ch: 0.02 });
  for (let i = 0; i < 6; i++) g.box(0, -0.065, 1.0 + i * 0.065, 0.8, 0.02, 0.02, CHROME);
  g.cyl([0, -0.03, -1.28], [0, -0.13, -1.28], 0.15, 0.135, 18, LOW); g.cyl([0, -0.131, -1.28], [0, -0.135, -1.28], 0.11, 0.11, 18, E(0xfff0d8, 1.0)); // search light
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) g.box(s * 0.58, -0.03, -0.9 + i * 0.3, 0.05, 0.02, 0.09, E(0xffa030, 0.3));
  // roof sign
  g.box(0, 1.37, 0.05, 0.62, 0.17, 0.2, TRIM, { ch: 0.03 }); g.box(0, 1.29, 0.05, 0.5, 0.05, 0.14, LOW);

  if (A) {
    if (!A.regions.cap) {
      const cap = A.alloc('cap', 200, 56); A.paint(cap, (c, w, h) => { c.fillStyle = '#ffb52e'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a0c00'; A.text(c, 'bhs', '택시', w / 2, h * 0.82, 52, 0.5, 0.1); });
      const led = A.alloc('vac', 52, 24); A.paint(led, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; A.glyph(c, 'doh', '빈', 3, 2, 21, 20, 0.2); A.glyph(c, 'doh', '차', 28, 2, 21, 20, 0.2);
        const d = c.getImageData(led.x, led.y, w, h); for (let i = 0; i < d.data.length; i += 4) { const q = d.data[i] > 110 ? 255 : 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = q; } c.putImageData(d, led.x, led.y); });
    }
    const cap = A.regions.cap, led = A.regions.vac;
    for (const s of [1, -1]) f.quad([0, 1.372, 0.05 + s * 0.102], [s, 0, 0], [0, 1, 0], 0.56, 0.13, cap, { gain: 3.2 });
    // belly sign reads for someone standing underneath and looking forward along the flight
    g.box(0, -0.05, -0.02, 1.16, 0.07, 0.62, TRIM, { ch: 0.02 });
    f.quad([0, -0.087, -0.02], [1, 0, 0], [0, 0, 1], 1.06, 0.50, led, { type: 5, gain: 11 });
    g.box(0, 0.60, 2.32, 0.66, 0.27, 0.05, TRIM, { ch: 0.015 }); f.quad([0, 0.60, 2.348], [1, 0, 0], [0, 1, 0], 0.60, 0.235, led, { type: 5, gain: 9 });
  }
  return { body: g.geometry(), faces: f.geometry(), tris: g.triangles };
}

// Cheap hull for the lanes behind the railing.
function buildFar() {
  const g = new Geo(3000), H = M(0x22272b, 0, 0.3, 0.4, { g: 0.3 });
  const S = (z, w, y0, y1) => ({ z, p: [[0, y0], [w * 0.85, y0], [w, y0 + 0.25], [w * 0.95, y1 - 0.05], [0, y1]] });
  loft(g, [S(-2.3, 0.8, 0.2, 0.52), S(-1.1, 0.97, 0, 0.72), S(-0.3, 0.92, 0, 1.22), S(0.8, 0.92, 0, 1.24), S(1.6, 0.96, 0.02, 0.8), S(2.3, 0.86, 0.2, 0.68)], H, 0.5);
  for (const s of [-1, 1]) { g.box(s * 0.6, 0.45, -2.34, 0.36, 0.14, 0.05, E(0xfff0d8, 1)); g.box(s * 0.58, 0.55, 2.32, 0.5, 0.12, 0.05, E(0xff1808, 0.7)); for (const z of [-1.4, 1.4]) g.cyl([s * 0.9, -0.05, z], [s * 0.9, 0, z], 0.36, 0.36, 10, E(0x8fd0ff, 0.28)); }
  return g.geometry();
}

// ---- flight of the taxi: z(T), with a pause over the only person in the alley ----
const KEY = [[3.0, 27], [4.4, 16], [5.2, 9.4], [5.9, 4.0], [6.6, -1.1], [7.3, -5.3], [8.0, -8.3], [8.8, -10.5], [9.6, -11.9], [10.4, -13.1], [11.0, -14.6], [11.6, -17.8], [12.2, -23.0], [13.0, -33.5], [14.0, -50], [15.0, -68], [16.2, -90], [17.4, -112]];
function hermite(T, K) {
  let i = 0; while (i < K.length - 2 && T > K[i + 1][0]) i++;
  const [t0, a] = K[i], [t1, b] = K[i + 1], h = t1 - t0, u = clamp((T - t0) / h);
  const s = (j) => { const p = K[Math.max(0, j - 1)], q = K[Math.min(K.length - 1, j + 1)]; return (q[1] - p[1]) / (q[0] - p[0]); };
  const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * h * s(i) + (-2 * u3 + 3 * u2) * b + (u3 - u2) * h * s(i + 1);
}
function taxiPose(T) {
  const z = hermite(T, KEY), v = (hermite(T + 0.05, KEY) - hermite(T - 0.05, KEY)) / 0.1, a = (hermite(T + 0.1, KEY) - 2 * z + hermite(T - 0.1, KEY)) / 0.01;
  const out = smooth(12.0, 16.5, T);
  const x = -0.24 + 0.16 * Math.sin(T * 0.9) + out * out * 9 * (T > 12 ? 1 : 0) * 0.35, y = 7.25 + 0.10 * Math.sin(T * 1.7 + 1) + 0.05 * Math.sin(T * 4.1) - 0.25 * smooth(8, 9.6, T) * (1 - smooth(10.6, 12, T)) + 5.5 * smoother(12.2, 16.5, T);
  return { p: [x, y, z], v, pitch: clamp(a * 0.012, -0.13, 0.13) + 0.012 * Math.sin(T * 2.3) + 0.05 * smooth(11.4, 12.4, T) * (1 - smooth(13, 15, T)), roll: 0.035 * Math.sin(T * 1.3 + 0.6) - 0.10 * smooth(12.2, 14, T), yaw: -0.06 * smooth(12.5, 15, T) + 0.02 * Math.sin(T * 0.8) };
}

const VELV = /* glsl */ `uniform mat4 uNow, uPrev, uVPnow, uVPprev; uniform float uSh; out vec2 vV; out float vW;
void main(){ vec4 a = uVPnow*uNow*vec4(position, 1.), b = uVPprev*uPrev*vec4(position, 1.); vec2 v = (a.xy/max(a.w, .3) - b.xy/max(b.w, .3))*.5*uSh; float l = length(v); v *= (a.w < .6 || b.w < .6) ? 0. : min(1., .07/max(l, 1e-5)); vec2 n = (uVPnow*vec4(mat3(uNow)*normal, 0.)).xy; a.xy += v*sign(dot(n, v))*a.w; vV = v; vW = a.w; gl_Position = a; }`;
const VELF = /* glsl */ `precision highp float; in vec2 vV; in float vW; layout(location = 0) out vec4 o; uniform sampler2D tDepth; uniform float uNear, uFar; uniform vec2 uR;
void main(){ float z = texture(tDepth, gl_FragCoord.xy/uR).r; z = uNear*uFar/(uFar - z*(uFar - uNear)); if (z < vW - 1.2) discard; o = vec4(vV, 0., 1.); }`;

export class Traffic {
  constructor(o, scene, A, lights, renderer) {
    this.o = o; const t = buildTaxi(A);
    this.mat = uber({ wet: 0.35, hull: true }); this.fmat = faceMaterial();
    const car = (b, f) => { const g = new THREE.Group(); g.add(new THREE.Mesh(b, this.mat), new THREE.Mesh(f, this.fmat)); g.matrixAutoUpdate = false; g.children.forEach((c) => (c.frustumCulled = true)); scene.add(g); return g; };
    this.taxi = car(t.body, t.faces); this.tris = t.tris;
    this.second = car(t.body, t.faces); // comes the other way in the last shot
    this.far = new THREE.InstancedMesh(buildFar(), this.mat, 30); this.far.frustumCulled = false; scene.add(this.far);
    // lanes run below and above the billboard; only two cars are allowed to cross the moon, on cue
    const R = rng(606), L = [[-41, -1.6], [-50, 1.4], [-70, 3.2], [-60, 25.5], [-78, 31]];
    this.lanes = Array.from({ length: 28 }, (_, i) => { const [z, y] = L[i % 5]; return { z, y: y + (R() - 0.5) * 1.2, d: (i % 5) % 2 ? 1 : -1, v: 11 + R() * 7, o: R() * 170, s: 1 + 0.35 * R() }; });
    this.cross = [{ T: 0.9, x: 0.8, y: 12.6, z: -60, d: -1, v: 7.5, s: 1.15 }, { T: 4.15, x: 0.9, y: 11.2, z: -56, d: 1, v: 8.5, s: 1.1 }];
    this.pos = new THREE.Vector3(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(0, 0, 0, 'YXZ'); this.s = new THREE.Vector3(1, 1, 1);
    // moving dots between the towers: thousands of people who are not here
    const n = 420, g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), S = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const lane = R.int(0, 15), r = rng(lane * 31 + 5), a = r() * 3.14, h = 34 + r() * 86, off = 40 + r() * 150; P.set([h, a, off], i * 3); S.set([R() * 260, (lane % 2 ? 1 : -1) * (9 + r() * 9), R(), lane], i * 4); }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('seed', new THREE.BufferAttribute(S, 4));
    this.dots = new THREE.Points(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: bind(), depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      vertexShader: /* glsl */ `in vec4 seed; uniform float uTime; uniform vec2 uRes; out vec3 vC; void main(){ float s = mod(seed.x + uTime*seed.y, 260.) - 130.; vec2 d = vec2(cos(position.y), sin(position.y)), n = vec2(-d.y, d.x); vec2 c = n*(position.z*(seed.w > 7.5 ? 1. : .5)); vec3 p = vec3(c.x + d.x*s, position.x + sin(seed.z*40.)*.8, -40. - abs(c.y) + d.y*s*.6); vec4 v = viewMatrix*vec4(p, 1.); gl_Position = projectionMatrix*v; bool front = dot(vec3(d.x, 0., d.y)*sign(seed.y), p - cameraPosition) < 0.; vC = (front ? vec3(1., .86, .66)*1.1 : vec3(1., .10, .04)*.9)*exp(-length(v.xyz)*.0065); gl_PointSize = clamp(uRes.y*.55/-v.z, 1.3, 6.); }`,
      fragmentShader: /* glsl */ `precision highp float; in vec3 vC; layout(location = 0) out vec4 o; void main(){ vec2 q = gl_PointCoord*2. - 1.; float a = exp(-dot(q, q)*3.); o = vec4(vC*a*.62, 0.); }` }));
    this.dots.frustumCulled = false; this.dots.renderOrder = 2e6; scene.add(this.dots);
    // aviation beacons on the towers
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(lights.flatMap((l) => l.slice(0, 3)), 3)); bg.setAttribute('ph', new THREE.Float32BufferAttribute(lights.map((l) => l[3]), 1));
    this.beacons = new THREE.Points(bg, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: bind(), depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      vertexShader: `in float ph; uniform float uTime; uniform vec2 uRes; out float k; void main(){ vec4 v = viewMatrix*vec4(position, 1.); gl_Position = projectionMatrix*v; k = (.3 + .7*pow(.5 + .5*sin(uTime*2.4 + ph*6.28), 4.))*exp(v.z*.004); gl_PointSize = clamp(uRes.y*1.5/-v.z, 2., 14.); }`,
      fragmentShader: `precision highp float; in float k; layout(location = 0) out vec4 o; void main(){ vec2 q = gl_PointCoord*2. - 1.; o = vec4(vec3(1., .05, .02)*exp(-dot(q, q)*4.)*k*.85, 0.); }` }));
    this.beacons.frustumCulled = false; this.beacons.renderOrder = 2e6; scene.add(this.beacons);
    // search light with a real shadow
    this.spot = new THREE.PerspectiveCamera(46, 1, 0.5, 46); this.shadow = new THREE.WebGLRenderTarget(o.shadow, o.shadow, { depthBuffer: true });
    const d = new THREE.DepthTexture(o.shadow, o.shadow); d.type = THREE.UnsignedIntType; d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; this.shadow.depthTexture = d;
    renderer.setRenderTarget(this.shadow); renderer.clear(); // the depth texture must exist before anything samples it
    this.depthMat = new THREE.MeshBasicMaterial({ colorWrite: false });
    this.velMat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VELV, fragmentShader: VELF, uniforms: { uNow: { value: null }, uPrev: { value: null }, uVPnow: { value: new THREE.Matrix4() }, uVPprev: { value: new THREE.Matrix4() }, uSh: { value: 0.5 }, tDepth: { value: null }, uNear: { value: 0.08 }, uFar: { value: 700 }, uR: { value: new THREE.Vector2() } }, side: THREE.DoubleSide });
  }
  place(m, p, yaw, pitch, roll, s = 1) { this.e.set(pitch, yaw, roll); this.q.setFromEuler(this.e); this.s.setScalar(s); this.pos.set(...p); m.compose(this.pos, this.q, this.s); return m; }
  secondPose(T) { const t = T - 15.6, z = -47 + 12.2 * t + 0.35 * t * t; return { p: [0.45 + 0.12 * Math.sin(T), 9.5 + 0.12 * Math.sin(T * 1.9), z], yaw: Math.PI, pitch: -0.02, roll: 0.03 * Math.sin(T * 1.1) }; }

  update(T) {
    const a = taxiPose(T), vis = T > 3.0 && T < 17.3; this.pose = a; this.taxi.visible = vis;
    this.place(this.taxi.matrix, a.p, a.yaw, a.pitch, a.roll); this.taxi.matrixWorldNeedsUpdate = true;
    const b = this.secondPose(T); this.second.visible = T > 15.0; this.place(this.second.matrix, b.p, b.yaw, b.pitch, b.roll); this.second.matrixWorldNeedsUpdate = true;
    this.T = T; const m = new THREE.Matrix4(); this.lanes.forEach((l, i) => { const x = ((((l.o + T * l.v) % 170) + 170) % 170) - 85; this.place(m, [x * l.d, l.y + 0.25 * Math.sin(T + i), l.z], -l.d * Math.PI / 2, 0, 0, l.s); this.far.setMatrixAt(i, m); });
    this.cross.forEach((c, i) => { const q = (T - c.T) * c.v; this.place(m, [c.x + q * c.d, Math.abs(q) < 40 ? c.y + 0.2 * Math.sin(T * 1.3) : -200, c.z], -c.d * Math.PI / 2, 0, 0.03 * c.d, c.s); this.far.setMatrixAt(28 + i, m); }); this.far.instanceMatrix.needsUpdate = true;

    // light it throws on the alley
    const P = U.uPLp.value, C = U.uPLc.value, on = vis ? 1 - smooth(-32, -44, 0) * 0 : 0, near = on * (1 - smooth(13.0, 14.6, T));
    P[0].set(a.p[0], a.p[1] - 0.55, a.p[2] + 0.1, 0.5); C[0].set(3.2, 1.25, 1.05).multiplyScalar(near);
    P[1].set(b.p[0], b.p[1] - 0.4, b.p[2] - 2.6, 0.6); C[1].set(6.5, 5.6, 4.4).multiplyScalar(T > 15.0 ? 1 : 0);
    // search light: looks ahead while cruising, finds the person, gives up
    const aim = new THREE.Vector3(), look = smoother(7.3, 8.9, T) * (1 - smoother(10.5, 11.9, T));
    const ahead = new THREE.Vector3(a.p[0] + 0.35 * Math.sin(T * 1.1), 0, a.p[2] - 9.5), man = new THREE.Vector3(-0.1, 0.9, -13.0 - 0.25 * Math.sin(T * 0.9));
    aim.lerpVectors(ahead, man, look);
    const s = this.spot; s.position.set(a.p[0], a.p[1] - 0.2, a.p[2] - 1.28); s.up.set(1, 0, 0); s.lookAt(aim); s.updateMatrixWorld(true); s.updateProjectionMatrix();
    U.uSpotP.value.copy(s.position); s.getWorldDirection(U.uSpotD.value);
    const k = on * (1 - smooth(12.6, 13.6, T)) * smooth(3.0, 4.4, T); U.uSpotC.value.set(1.0, 0.90, 0.74).multiplyScalar(1250 * k); U.uSpotA.value.set(Math.cos(0.235), Math.cos(0.09));
    U.uSpotM.value.multiplyMatrices(s.projectionMatrix, s.matrixWorldInverse); U.uSpotS.value = this.shadow.depthTexture;
    this.spotOn = k > 0.001;
  }
  // screen velocity of the two near cars over one shutter (the camera half is done by reprojection)
  renderVelocity(r, rt, vp, vpPrev, depth, cam, sh) {
    r.setRenderTarget(rt); r.setClearColor(0, 0); r.clear(); r.setClearColor(0, 1);
    const u = this.velMat.uniforms, a = taxiPose(this.T - sh), b = this.secondPose(this.T - sh); let any = false; this.vs ||= new THREE.Scene(); this.vs.matrixWorldAutoUpdate = false;
    u.uVPnow.value.copy(vp); u.uVPprev.value.copy(vpPrev); u.tDepth.value = depth; u.uNear.value = cam.near; u.uFar.value = cam.far; u.uR.value.set(rt.width, rt.height); u.uSh.value = 1;
    for (const [car, q] of [[this.taxi, a], [this.second, b]]) {
      if (!car.visible || Math.abs(car.matrix.elements[14] - cam.position.z) > 45) continue; any = true;
      this.vm ||= new THREE.Mesh(this.taxi.children[0].geometry, this.velMat); this.vm.frustumCulled = false; this.vs.children[0] || this.vs.add(this.vm);
      u.uNow.value = car.matrix; u.uPrev.value = this.place(this.pm || (this.pm = new THREE.Matrix4()), q.p, q.yaw, q.pitch, q.roll); this.velMat.uniformsNeedUpdate = true; r.render(this.vs, cam);
    }
    return any;
  }
  renderShadow(r, scene) {
    if (!this.spotOn) return; const hide = [this.taxi, this.second, this.far, this.dots, this.beacons], v = hide.map((h) => h.visible); hide.forEach((h) => (h.visible = false));
    this.spot.layers.mask = 0; this.spot.layers.enable(3); const o = scene.overrideMaterial; scene.overrideMaterial = this.depthMat;
    r.setRenderTarget(this.shadow); r.clear(); r.render(scene, this.spot); scene.overrideMaterial = o; hide.forEach((h, i) => (h.visible = v[i]));
  }
}
