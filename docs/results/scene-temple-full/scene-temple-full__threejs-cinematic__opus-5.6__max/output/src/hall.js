// 12–16초: 무너진 돔 아래의 원형 홀. 지역 좌표는 돌문 평면 기준(s' 전진, x 오른쪽)
import * as THREE from 'three';
import * as L from './layout.js';
import * as TL from './timeline.js';
import { U, NL, rng, noise3, pick } from './core.js';
import { Geo, block, rock, tube, normals } from './geo.js';
import { COMMON, STONE } from './glsl.js';
import { stoneMat, reliefMat, reliefGrid, lines, zoneChunk, zoneShade, zoneUniforms, STONE_U } from './stone.js';
import { bakeHallWall, HWALL } from './bake.js';
import { Flames, torchGeo } from './fire.js';
import { aroidLeaf, fern, leafMat, scatter, vineLeaves, C3 } from './plants.js';
import { scanMat } from './jungle.js';
import { UP } from './corridor.js';
import { paintMural } from './mural.js';
import { buildTreasure, metalMat } from './treasure.js';
import { shaftDust, sparks } from './motes.js';

const FL = L.HALL_FLOOR, CZ = -L.HALL_C, TAU = Math.PI * 2;
const P3 = (r, a, y) => [r * Math.cos(a), y, CZ + r * Math.sin(a)];          // local world-like coordinates (z back to the door)
export const HOLE = [1.75, 0.0];                                             // centre of the broken hole, relative to the hall axis (x, z)

export function buildHall(renderer, tex) {
  const g = new THREE.Group(), off = { value: new THREE.Vector3() }, r = rng(99), sm = stoneMat('hall', { off, scale: 0.62 });
  // ---- curved walls: nine relief bays; the tenth is the door, the one at 198 degrees carries the mural
  const rel = bakeHallWall(renderer), wm = reliefMat('hall', rel, { off, curved: true, steps: 6, tweak: 'A.z=.22+.30*smoothstep(1.2,.0,y)+.22*smoothstep(4.6,5.8,y); A.w=max(A.w*.6,.5*smoothstep(.56,.8,nA)*smoothstep(1.5,5.,y));' });
  const us = lines(0, HWALL.size[0], 0.16, [1.375, 1.46, 4.19, 4.275]), vs = lines(0, HWALL.size[1], 0.16, [0.505, 0.69, 3.9, 4.05, 4.52, 4.72]), R0 = L.HALL_R + 0.16, HA = 18 * L.RAD;
  for (let i = 1; i < 10; i++) { const mid = (90 + 36 * i) * L.RAD; if (Math.abs(mid - L.MURAL_A) < 0.01) continue;
    g.add(new THREE.Mesh(reliefGrid(us, vs, (u, v) => { const a = mid + HA - u / HWALL.size[0] * 2 * HA; return { p: [R0 * Math.cos(a), FL + v, CZ + R0 * Math.sin(a)], t: [Math.sin(a), 0, -Math.cos(a)], n: [-Math.cos(a), 0, -Math.sin(a)] }; }), wm)); }
  // ---- pillars
  const q = new Geo(), pillarH = 5.9, broken = { 2: 3.35, 6: 1.5, 7: 4.3 };
  const ringBlock = (Gq, Rin, depth, y, h, a, arc, o = {}) => block(Gq, r, { size: [arc * Rin - 0.018, h - 0.014, depth], at: [a * Rin, y + h / 2, -depth / 2], front: true, bevel: 0.03, seg: [3, 2, 1], chip: 0.5, chipSize: 0.10, rough: 0.018, mat: [1, r(), 0.25, 0.1], ...o, map: (x, yy, z) => { const A = x / Rin, R = Rin - z; return [R * Math.cos(A), yy, CZ + R * Math.sin(A)]; } });
  for (let i = 0; i < L.N_PIL; i++) {
    const a = L.pillarAngle(i), [px, , pz] = P3(L.PIL_R, a, 0), H = broken[i] ?? pillarH; let y = FL;
    block(q, r, { size: [1.36, 0.34, 1.36], at: [px, y + 0.17, pz], rot: rotY(-a), bevel: 0.04, seg: [3, 2, 3], chip: 0.7, chipSize: 0.14, rough: 0.02, mat: [1, r(), 0.42, 0.2] }); y += 0.34;
    while (y < FL + H - 0.05) { const h = Math.min(0.72 + r() * 0.3, FL + H - y), pts = [], n = 8, R = 0.50 - 0.028 * (y - FL) / 2, sx = (r() - 0.5) * 0.035, sz = (r() - 0.5) * 0.035, top = y + h >= FL + H - 0.06 && broken[i];
      for (let k = 0; k <= n; k++) { const t = k / n; pts.push([px + sx, y + h * t, pz + sz, R * (k === 0 || k === n ? 0.93 : k === 1 || k === n - 1 ? 0.985 : 1) * (top && t > 0.5 ? 1 - 0.34 * (t - 0.5) * 2 * (0.5 + r()) : 1)]); }
      flutedDrum(q, pts, 32, [1, r(), 0.30 + 0.25 * Math.max(0, 1 - (y - FL) / 2), 0.15 * r()], r() * 9); y += h; }
    if (!broken[i]) { block(q, r, { size: [1.24, 0.36, 1.24], at: [px, L.HALL_WALL_TOP - 0.16, pz], rot: rotY(-a), bevel: 0.05, seg: [3, 2, 3], chip: 0.5, chipSize: 0.12, rough: 0.02, mat: [1, r(), 0.2, 0.1] }); }
    else for (let k = 0; k < 3; k++) fallenDrum(i === 6 ? new Geo() : q, r, P3(L.PIL_R - 1.0 - k * 0.75 - r() * 0.3, a + (r() - 0.5) * 0.42, FL + 0.36), 0.44, 0.7 + r() * 0.3);
  }
  // the column that came down with the roof: its drums lie in the order they stood, the broken end towards the lens
  { const r2 = rng(613), A = P3(6.35, 276 * L.RAD, 0), B = P3(3.05, 303 * L.RAD, 0), dx = B[0] - A[0], dz = B[2] - A[2], len = Math.hypot(dx, dz), n = 4; for (let k = 0; k < n; k++) { const t = 1 - (k + 0.5) / n, e = (r2() - 0.5) * 0.14, w = (r2() - 0.5) * 0.20; columnDrum(q, r2, [A[0] + dx * t - dz / len * e, FL + 0.45 - 0.03 * k * r2(), A[2] + dz * t + dx / len * e], [dx - dz * w, (r2() - 0.5) * 0.25, dz + dx * w], 0.48 - 0.012 * k, len / n - 0.05); } }
  // ---- architrave on the pillars and the corbelled dome, with the collapsed hole
  for (let k = 0; k < 20; k++) { const a = (k + 0.5) / 20 * TAU; if ([2, 6, 7].some(b => Math.abs(angDiff(a, L.pillarAngle(b))) < 0.30)) continue; ringBlock(q, 6.62, 0.95, L.HALL_WALL_TOP, 0.55, a, TAU / 20); }
  for (let k = 0; k < 9; k++) { const ph = (k / 9) * 80 * L.RAD, ph1 = ((k + 1) / 9) * 80 * L.RAD, Rin = 1.15 + 7.3 * Math.cos(ph1), y = L.HALL_WALL_TOP + 0.55 + 3.25 * Math.sin(ph), h = 3.25 * (Math.sin(ph1) - Math.sin(ph)) + 0.02, n = Math.max(9, Math.round(TAU * Rin / 1.05)), sh = r();
    for (let j = 0; j < n; j++) { const a = (j + sh) / n * TAU, hx = Rin * Math.cos(a) - HOLE[0], hz = Rin * Math.sin(a) - HOLE[1]; if (Math.hypot(hx, hz) < 1.45 + 0.45 * r()) continue; ringBlock(q, Rin, 7.3 * (Math.cos(ph) - Math.cos(ph1)) + 0.75, y, Math.max(h, 0.16), a, TAU / n, { soffit: true, mat: [1, r(), 0.18 + 0.35 * Math.exp(-Math.hypot(hx, hz) * 0.6), 0.25 * r()] }); } }
  // ---- floor: rings of slabs round the altar steps
  for (const [r0, r1, n] of [[2.25, 3.2, 14], [3.2, 4.2, 20], [4.2, 5.25, 26], [5.25, 6.35, 30], [6.35, 7.6, 34], [7.6, 9.1, 38]]) for (let j = 0; j < n; j++) { const Rm = (r0 + r1) / 2, a = (j + (r0 * 7 % 1)) / n * TAU, lit = Math.exp(-Math.pow(Math.max(0, Rm - 1.5), 2) / 6);
    block(q, r, { size: [TAU * Rm / n - 0.02, r1 - r0 - 0.02, 0.16], at: [a * Rm, Rm, FL - 0.08 + (r() - 0.5) * 0.03], front: true, bevel: 0.02, seg: [3, 3, 1], chip: 0.5, chipSize: 0.10, rough: 0.012, mat: [1, r() * 0.8, 0.26 + 0.42 * lit * r(), Math.max(0, r() * 1.3 - 0.45)], map: (x, y, z) => { const A = x / Rm; return [y * Math.cos(A), z, CZ + y * Math.sin(A)]; } }); }
  block(q, r, { size: [19, 19, 0.1], at: [0, FL - 0.16, CZ], rot: UP, seg: [2, 2, 1], mat: [0.16, 0.1, 0.2, 0.5] });
  // altar: three worn steps and a carved block
  for (const [k, R0k, R1k] of [[0, 1.55, 2.26], [1, 1.10, 1.78], [2, 0.0, 1.30]]) { const n = k === 2 ? 9 : 15 - k * 3, Rm = k === 2 ? 0.95 : (R0k + R1k) / 2; for (let j = 0; j < n; j++) { const a = (j + k * 0.37) / n * TAU, d = k === 2 ? 0.70 : R1k - R0k, Rc = k === 2 ? 0.95 : Rm;
    block(q, r, { size: [TAU * Rc / n - 0.016, d, 0.17], at: [a * Rc, k === 2 ? 0.95 : Rm, FL + 0.16 * k + 0.075], front: true, bevel: 0.026, seg: [4, 3, 1], chip: 0.6, chipSize: 0.09, rough: 0.012, mat: [1, 0.4 + r() * 0.5, 0.34 + 0.2 * r(), 0.15], map: (x, y, z) => { const A = x / Rc; return [y * Math.cos(A), z, CZ + y * Math.sin(A)]; } }); } }
  // ---- rubble under the hole and along the wall, stairs from the door
  for (let i = 0; i < 120; i++) { const near = i < 70, a = r() * TAU, R = near ? 2.5 + r() * 3.4 : 7.6 + r() * 1.0, z = 0.04 + r() * r() * (near ? 0.30 : 0.36); if (near && Math.abs(angDiff(a, 24 * L.RAD)) < 0.5) continue; const p = P3(R, a, FL + z * 0.3); rock(q, r, { size: [z * (1 + r()), z * (0.6 + r() * 0.5), z * (1 + r() * 0.7)], at: p, detail: z > 0.14 ? 3 : 2, mat: [0.95, r(), 0.30 + r() * 0.35, 0.15] }); }
  for (const [R, a, e] of [[4.1, 150, 0.9], [5.0, 262, 0.7], [3.6, 302, 0.6], [5.6, 236, 0.8], [4.9, 118, 0.7]]) { const p = P3(R, a * L.RAD, FL + e * 0.26); block(q, r, { size: [e, e * 0.55, e * 0.7], at: p, rot: new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.25 * r(), r() * 6, 0.35 * r()))), bevel: 0.05, seg: [3, 2, 3], chip: 0.9, chipSize: 0.16, rough: 0.03, mat: [1, r(), 0.5, 0.15] }); }
  for (let i = 0; i < 13; i++) block(q, r, { size: [2.7, 0.34, 0.5], at: [(r() - 0.5) * 0.04, -0.13 - i * 0.2, -(1.15 + i * 0.27)], bevel: 0.025, seg: [5, 1, 1], chip: 0.6, chipSize: 0.10, rough: 0.014, mat: [1, r(), 0.25, 0.15] });
  g.add(new THREE.Mesh(q.build(), sm));
  // the altar block itself, closer detail
  { const q2 = new Geo(); block(q2, r, { size: [1.04, 0.56, 1.04], at: [0, FL + 0.49 + 0.27, CZ], rot: rotY(-0.3), bevel: 0.03, seg: [6, 4, 6], chip: 0.7, chipSize: 0.06, rough: 0.010, mat: [1, 0.55, 0.20, 0.05] }); block(q2, r, { size: [1.16, 0.115, 1.16], at: [0, L.ALTAR_TOP - 0.055, CZ], rot: rotY(-0.3), bevel: 0.022, seg: [8, 2, 8], chip: 0.9, chipSize: 0.05, rough: 0.007, mat: [1, 0.62, -0.25, 0.0] }); g.add(new THREE.Mesh(q2.build(), stoneMat('hall', { off, scale: 1.25, tint: [0.62, 0.60, 0.57] }))); }

  // ---- mural bay: painted plaster between the two pillars behind the altar
  const mur = paintMural(), MW = 5.65, MH = 4.3, mm = muralMat(mur, off), mv = lines(0, MH, 0.2), mu = lines(0, MW, 0.2), RM = L.HALL_R + 0.02;
  g.add(new THREE.Mesh(reliefGrid(mu, mv, (u, v) => { const a = L.MURAL_A + HA - u / MW * 2 * HA; return { p: [RM * Math.cos(a), FL + 0.42 + v, CZ + RM * Math.sin(a)], t: [Math.sin(a), 0, -Math.cos(a)], n: [-Math.cos(a), 0, -Math.sin(a)] }; }), mm));
  { const q3 = new Geo(); for (let i = 0; i < 7; i++) ringBlock(q3, 8.62, 0.5, FL - 0.02, 0.46, L.MURAL_A - HA + (i + 0.5) / 7 * 2 * HA, 2 * HA / 7, { mat: [1, r(), 0.25, 0.1] }); for (let i = 0; i < 7; i++) ringBlock(q3, 8.78, 0.4, FL + 0.42 + MH - 0.02, 0.5, L.MURAL_A - HA + (i + 0.5) / 7 * 2 * HA, 2 * HA / 7); g.add(new THREE.Mesh(q3.build(), sm)); }

  // ---- greenery that lives off the light: vines in the hole, ferns on the rubble
  const lm = leafMat('hall', { wet: 0.5, sway: 0.8 }), bark = scanMat('hall', tex.bark, tex.barkN, { scale: 0.9, off, tint: [1.2, 1.15, 1.05] });
  { const vq = new Geo(), vl = [], small = aroidLeaf(rng(5), { noStem: true, size: 1, hang: 1.1, ang: 14, rings: 2 });
    for (let i = 0; i < 30; i++) { const a = r() * TAU, R = 1.15 + r() * 0.55, x = HOLE[0] + R * Math.cos(a), z = CZ + HOLE[1] + R * Math.sin(a), len = 0.5 + r() * r() * 3.4, pts = [], n = 14; for (let k = 0; k <= n; k++) { const t = k / n; pts.push([x + noise3(k * 0.24, i, 1) * 0.3 * t, 6.75 - len * t, z + noise3(k * 0.24, i, 7) * 0.3 * t, 0.014 * (1.1 - 0.7 * t)]); } tube(vq, pts, { sides: 5, mat: [0.9, 0.3, 0.4, 0.1], lump: 0.3, seed: i }); vl.push(...vineLeaves(pts, r, { s: 0.14, step: 0.085 })); }
    for (const i of [2, 7, 4, 9]) for (let m = 0; m < 3; m++) { const a0 = L.pillarAngle(i), H = (broken[i] ?? 5.7), pts = [], w = a0 + Math.PI + [-1.25, 1.0, 1.55][m], [cx, , cz] = P3(L.PIL_R, a0, 0), x = cx + Math.cos(w) * 0.53, z = cz + Math.sin(w) * 0.53; for (let k = 0; k <= 20; k++) { const t = k / 20; pts.push([x + noise3(k * 0.3, i + m, 3) * 0.16, FL + H - t * H * (0.55 + 0.3 * m / 2), z + noise3(k * 0.3, i + m, 8) * 0.16, 0.016 * (1.1 - 0.6 * t)]); } tube(vq, pts, { sides: 5, mat: [0.9, 0.3, 0.4, 0.1], lump: 0.3, seed: i + m }); vl.push(...vineLeaves(pts, r, { s: 0.13, step: 0.10 })); }
    // roots reaching down the dome
    for (let i = 0; i < 11; i++) { const a = r() * TAU, pts = [], drop = 0.4 + r() * 1.2, th = 0.026 + r() * 0.030; for (let k = 0; k <= 44; k++) { const t = k / 44, hang = Math.max(0, 1 - t / 0.24), e = Math.max(0, t - 0.06), u = e * e / (e + 0.07), R = 1.66 - 0.22 * hang + 6.7 * Math.sin(u * 1.72), y = 3.95 + 3.0 * Math.cos(u * 1.74), w = noise3(k * 0.15, i, 2); pts.push([R * Math.cos(a + w * 0.35) + HOLE[0] * (1 - t) + noise3(k * 0.55, i, 9) * 0.09, y - 0.10 - drop * hang * hang + noise3(k * 0.5, i, 5) * 0.06, CZ + R * Math.sin(a + w * 0.35) + noise3(k * 0.55, i, 13) * 0.09, th * (1.15 - t) * (0.20 + 0.80 * Math.min(1, t / 0.24))]); } tube(vq, pts, { sides: 6, mat: [0.9, 0.5, 0.35, 0.1], lump: 0.35, seed: i * 2 }); }
    g.add(new THREE.Mesh(vq.build(), bark)); g.add(scatter(small, lm, vl)); }
  { const fe = [0, 1].map(i => fern(rng(70 + i))), ar = aroidLeaf(rng(51), { hang: 0.8 }), F = [[], []], A = []; for (let i = 0; i < 24; i++) { const a = r() * TAU, R = 2.45 + r() * 2.2, [x, , z] = P3(R, a, 0), k = 0.30 + r() * 0.42, a0 = r() * 6; if (Math.abs(angDiff(a, 24 * L.RAD)) < 0.55) continue; for (let j = 0; j < 6; j++) F[j % 2].push({ p: [x, FL + 0.02, z], ry: a0 + j * 1.05, rx: 0.15 + r() * 0.5, s: k * (0.8 + r() * 0.4), c: C3(r, 0.9) }); if (i % 4 === 0) for (let j = 0; j < 4; j++) A.push({ p: [x, FL, z], ry: a0 + j * 1.6, rx: 0.2 + r() * 0.3, s: 0.5 + r() * 0.35, c: C3(r, 0.9) }); } F.forEach((l, i) => g.add(scatter(fe[i], lm, l))); g.add(scatter(ar, lm, A)); }

  // ---- what is above the hole: overcast jungle light, much brighter than anything inside
  const sky = new THREE.Mesh(new THREE.CircleGeometry(16, 40), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: { ...pick('uShC', 'uNoise', 'uGobo', 'uT') }, vertexShader: 'out vec2 vU; void main(){ vU=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: /* glsl */`precision highp float; in vec2 vU; out vec4 o0; uniform vec3 uShC; uniform float uT; uniform sampler2D uNoise,uGobo;
      void main(){ vec2 w=vec2(sin(uT*.5),cos(uT*.43))*.04; float n=texture(uNoise,vU*.07).r, r=length(vU); float a=textureLod(uGobo,vU*.17+w*.3+.2,2.3).r, a2=textureLod(uGobo,vU.yx*.31+w*.4+.7,2.6).r, b=textureLod(uGobo,vU.yx*.085+w*.2+.53,2.4).g; float open=clamp(b*.75+(a*.6+a2*.4)*.55+smoothstep(2.4,.3,r+(n-.5)*2.)*.38,0.,1.);
        vec3 leaf=vec3(.020,.040,.014)*(.5+1.5*a2)+vec3(.045,.075,.022)*a*b; o0=vec4(min(uShC*mix(leaf,vec3(.34,.37,.35)*(.72+.5*n),smoothstep(.18,.95,open)),vec3(9.)),1.); }` })); sky.rotation.x = Math.PI / 2; sky.position.set(HOLE[0], 10.2, CZ + HOLE[1]); g.add(sky);

  // ---- torches on the pillars (the stump has none), two braziers beside the altar, oil lamps under the mural
  const PT = []; for (let i = 0; i < L.N_PIL; i++) if ((broken[i] ?? 9) > 2.9) PT.push(i);
  const inst = new THREE.InstancedMesh(torchGeo(), stoneMat('hall', { off, scale: 2.2, tint: [0.150, 0.120, 0.095] }), PT.length), M = new THREE.Matrix4(), TR = L.PIL_R - 0.74, TY = FL + 2.35, tp = PT.map(i => P3(TR, L.pillarAngle(i), TY));
  PT.forEach((i, j) => { M.makeRotationY(-L.pillarAngle(i) - Math.PI / 2); M.setPosition(tp[j][0], TY - 0.02, tp[j][2]); inst.setMatrixAt(j, M); }); inst.frustumCulled = false; g.add(inst);
  const BR = [16 + 68, 16 - 66].map(d => P3(1.98, d * L.RAD, FL + 1.10));
  { const q5 = new Geo(), q6 = new Geo(); for (const [x, y, z] of BR) { block(q5, r, { size: [0.44, 0.13, 0.44], at: [x, FL + 0.225, z], rot: rotY(0.4), bevel: 0.02, seg: [2, 1, 2], chip: 0.6, chipSize: 0.05, rough: 0.006, mat: [1, 0.5, 0.2, 0.1] }); tube(q5, [[0.10, 0.28], [0.135, 0.285], [0.14, 0.32], [0.105, 0.34], [0.10, 0.36], [0.088, 0.6], [0.10, 0.80], [0.125, 0.82], [0.13, 0.85], [0.10, 0.865]].map(([R, h]) => [x, FL + h, z, R]), { sides: 20, mat: [1, 0.55, 0.12, 0.1], lump: 0.05 });
      const P = [[0.05, 0.865], [0.12, 0.875], [0.20, 0.93], [0.245, 1.01], [0.262, 1.06], [0.275, 1.075], [0.262, 1.085], [0.240, 1.06], [0.20, 1.02], [0.02, 1.0]]; bowl(q6, x, FL, z, P); for (let i = 0; i < 20; i++) { const a = r() * 6.28, R = Math.sqrt(r()) * 0.19, e = 0.035 + r() * 0.03; rock(q5, r, { size: [e * 1.3, e, e], at: [x + Math.cos(a) * R, FL + 1.045 + (0.19 - R) * 0.18, z + Math.sin(a) * R], detail: 1, mat: [0.25, 0, 0, 0.9] }); } }
    g.add(new THREE.Mesh(q5.build(), stoneMat('hall', { off, scale: 1.5 }))); g.add(new THREE.Mesh(q6.build(), metalMat({ side: THREE.DoubleSide }))); }
  const lamps = []; { const q4 = new Geo(); for (let i = 0; i < 7; i++) { const a = L.MURAL_A + (i - 3) * 4.3 * L.RAD + (i % 2 ? 0.006 : -0.006), [x, , z] = P3(8.38, a, 0), y = FL + 0.44; tube(q4, [[x, y, z, 0.045], [x, y + 0.02, z, 0.07], [x, y + 0.05, z, 0.078], [x, y + 0.062, z, 0.06]], { sides: 12, mat: [1, 0.5, 0, 0.2], lump: 0.06 }); lamps.push([x, y + 0.075, z]); } g.add(new THREE.Mesh(q4.build(), stoneMat('hall', { off, scale: 2.5, tint: [0.5, 0.32, 0.2] }))); }
  const nT = PT.length, flames = new Flames(nT + 2 * 3 + 7, 1.15); g.add(flames.mesh);
  g.add(shaftDust()); g.add(sparks([...PT.map((i, j) => [tp[j][0], TY + 0.12, tp[j][2], TL.hallCue(i), 1]), ...BR.map(([x, y, z], i) => [x, y + 0.1, z, TL.brazierCue[i], 1.5])], 14));

  const tre = buildTreasure(renderer, off); g.add(tre.group);
  const D = new THREE.Vector3(-HOLE[0], FL + 1.0 - 6.4, -HOLE[1]).normalize(); U.uShD.value.copy(D); U.uShX.value.set(-D.y, D.x, 0).normalize(); U.uShY.value.crossVectors(D, U.uShX.value); U.uShR.value = 1.55;
  return {
    group: g, off, treasure: tre, flames, sky,
    update(T) {
      g.visible = T > 10.8; const S = TL.doorS(T), gain = TL.shaftGain(T) * (g.visible ? 1 : 0); g.position.z = -S; off.value.set(0, 0, -S); U.uHallC.value.set(0, FL, CZ - S);
      U.uShP.value.set(HOLE[0], 6.4, CZ + HOLE[1] - S); U.uShC.value.setRGB(0.80, 0.92, 1.0).multiplyScalar(8.5 * gain); U.uPool.value.set(0, FL + 1.3, CZ - S, 2.6 * gain);
      let n = 0, f = 0; const B = U.uTB.value, put = (x, y, z, I) => { if (I > 0.002 && g.visible && n < NL) B[n++].set(x, y, z - S, I); };
      for (const [i, [x, y, z]] of BR.entries()) { const I = TL.brazier(i, T); for (let k = 0; k < 3; k++) flames.set(f++, x + [-0.09, 0.085, 0.01][k], y - 0.02, z + [0.03, 0.05, -0.08][k], i * 5.1 + k * 2.3, I * [0.9, 0.85, 1.05][k], [0.95, 0.85, 1.22][k]); put(x + Math.sin(T * 8.3 + i * 2) * 0.05, y + 0.34 + Math.sin(T * 10 + i) * 0.03, z + Math.cos(T * 7.7 + i) * 0.05, I * [2.7, 1.5][i]); }
      PT.forEach((i, j) => { const [x, y, z] = tp[j], I = TL.hallTorch(i, T); flames.set(f++, x, y + 0.055, z, i * 2.17 + 0.6, I); put(x + Math.sin(T * 9 + i * 2) * 0.03, y + 0.22 + Math.sin(T * 11 + i) * 0.02, z + Math.cos(T * 8 + i * 3) * 0.03, I * 3.2); });
      const lam = TL.muralLamps(T); lamps.forEach(([x, y, z], i) => flames.set(f++, x, y, z, i * 3.1 + 5, lam * TL.flick(90 + i, T, 0.2), 0.30));
      for (const d of [-1, 1]) { const [x, , z] = P3(8.2, L.MURAL_A + d * 8 * L.RAD, 0); put(x, FL + 0.95, z, lam * 0.62 * TL.flick(96 + d, T, 0.16)); }
      U.uNB.value = n; flames.commit(); tre.update(T);
    },
  };
}
function bowl(geo, x, y, z, P) { const pos = [], q = [], m = [], n = 40; P.forEach(([R, h], i) => { for (let s = 0; s < n; s++) { const a = s / n * TAU; pos.push(x + Math.cos(a) * R, y + h, z + Math.sin(a) * R); m.push(i > 6 ? 0.35 : 1, 3, 0.3, 0); } }); for (let i = 0; i < P.length - 1; i++) for (let s = 0; s < n; s++) { const a = i * n + s, b = i * n + (s + 1) % n; q.push(a, a + n, b + n, a, b + n, b); } const nor = new Float32Array(pos.length); normals(pos, q, nor); geo.push(pos, nor, m, q); }
const rotY = a => new THREE.Matrix3().set(Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a));
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
function flutedDrum(q, pts, sides, mat, seed) { tube(q, pts, { sides, mat, lump: 0.055, seed }); }
function fallenDrum(q, r, at, R, h) { const M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(Math.PI / 2 + (r() - 0.5) * 0.3, r() * 6.28, (r() - 0.5) * 0.3, 'YXZ')), ax = new THREE.Vector3(0, 1, 0).applyMatrix4(M), pts = []; for (let i = 0; i <= 9; i++) { const t = i / 9 - 0.5; pts.push([at[0] + ax.x * h * t, at[1] + ax.y * h * t, at[2] + ax.z * h * t, R * (i === 0 || i === 9 ? 0.04 : i === 1 || i === 8 ? 0.94 : 1)]); } tube(q, pts, { sides: 22, mat: [1, r(), 0.45, 0.15], lump: 0.09, seed: r() * 9 }); }

// one drum of a toppled column, seen from its end: cut face with a dowel hole, worn and chipped rim. d = axis, towards the viewer
function columnDrum(geo, r, at, d, R, h) {
  const T = new THREE.Vector3(...d).normalize().negate(), N = new THREE.Vector3(0, 1, 0).cross(T).normalize(), B = new THREE.Vector3().crossVectors(T, N), n = 56, sd = r() * 90, tint = 0.45 + r() * 0.5, pos = [], m = [], q = [];
  const prof = [[0.10, 0.01], [0.09, 0.055], [0.004, 0.066], [0, 0.20], [0, R * 0.7], [0.004, R - 0.045], [0.018, R - 0.014], [0.055, R], [h * 0.33, R * 1.006], [h * 0.67, R * 1.006], [h - 0.05, R], [h - 0.015, R - 0.016], [h, R - 0.05], [h, 0.01]];
  prof.forEach(([t, R0], i) => { for (let s = 0; s < n; s++) { const a = s / n * TAU, c = Math.cos(a), e = Math.sin(a), rim = i > 4 && i < 8 ? 1 : i > 9 && i < 13 ? 1 : 0, bite = rim * Math.max(0, noise3(c * 2.1 + sd, e * 2.1, i > 8 ? 9 : 2) - 0.10) * 0.34, k = R0 * (1 + 0.05 * noise3(c * 1.2 + sd, e * 1.2, t * 1.4) - bite), u = t - h / 2 + (i > 1 && i < 7 ? bite * 0.16 + 0.012 * noise3(c * R0 * 9 + sd, e * R0 * 9, 4) : 0);
    pos.push(at[0] + T.x * u + (N.x * c + B.x * e) * k, at[1] + T.y * u + (N.y * c + B.y * e) * k, at[2] + T.z * u + (N.z * c + B.z * e) * k); m.push(i < 2 ? 0.15 : 1, tint, 0.10 + 0.22 * (N.y * c + B.y * e > 0.5 ? 1 : 0), 0.05); } });
  for (let i = 0; i < prof.length - 1; i++) for (let s = 0; s < n; s++) { const a = i * n + s, b = i * n + (s + 1) % n; q.push(a, b, b + n, a, b + n, a + n); }
  const nor = new Float32Array(pos.length); normals(pos, q, nor); geo.push(pos, nor, m, q);
}

// painted plaster: pigment, flaked patches down to the stone, cracks, soot above the lamps
function muralMat(tex, off) {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: { ...zoneUniforms('hall'), ...STONE_U(), uM: { value: tex }, uOff: off, uGlow: U.uGlow },
    vertexShader: /* glsl */`in vec3 aT,aNb; uniform vec3 uOff; out vec3 vW,vO,vT,vNb; out vec2 vUV; void main(){ vUV=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vO=w.xyz-uOff; vT=aT; vNb=aNb; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: COMMON + zoneChunk('hall') + STONE + zoneShade('hall') + /* glsl */`in vec3 vW,vO,vT,vNb; in vec2 vUV; out vec4 o0; uniform sampler2D uM; uniform float uGlow;
      void main(){ vec3 T=normalize(vT), B=vec3(0.,1.,0.), Nb=normalize(vNb); vec2 u=vUV/vec2(5.65,4.3); vec4 p=texture(uM,u);
        vec3 a=texture(uStN,vUV*.55).xyz, b=texture(uStN,vUV*1.9+.3).xyz; float n1=texture(uNoise,vUV*.16).r, n2=texture(uNoise,vUV*.47+.4).g, n3=texture(uNoise,vUV*1.9).r;
        float ck=texture(uStM,vUV*.27+.11).b; float fl=n1*.45+n2*.38+n3*.17-.10*exp(-dot((u-vec2(.5,.46))*vec2(1.,.8),(u-vec2(.5,.46))*vec2(1.,.8))*16.)-.012+.10*(1.-smoothstep(0.,.5,min(min(u.x,1.-u.x)*3.,min(u.y,1.-u.y)*3.)));
        float lost=smoothstep(.628,.640,fl), rim=smoothstep(.604,.628,fl)*(1.-lost);                                 // plaster that has fallen off
        vec3 pl=p.rgb*mix(.72,1.06,n3)*mix(.72,1.,smoothstep(.02,.20,ck)); pl=mix(pl,pl*vec3(.62,.55,.48),smoothstep(.52,.75,n2)*.55); pl=mix(pl,vec3(.60,.52,.40)*(.7+.5*n3),smoothstep(.55,.9,texture(uNoise,vUV*.9+.7).r)*.50);  // worn pigment
        pl=mix(pl,vec3(.74,.66,.52),rim*.7);
        Stone s=stone(vO,Nb,vec4(.8,.35,.15,.1),.7); vec3 n=normalize(Nb+(T*(a.x*2.-1.)+B*(a.y*2.-1.))*.42+(T*(b.x*2.-1.)+B*(b.y*2.-1.))*.30+T*rim*.35);
        Surf f; f.P=vW; f.N=normalize(mix(n,s.N,lost)); f.V=normalize(uCam-vW); f.alb=mix(pl,s.alb*.8,lost); f.tr=vec3(0.); f.r=mix(.62,s.r,lost); f.f0=.035; f.ao=mix(1.,.6,lost)*smoothstep(0.,.10,min(u.y,1.-u.y)+.03);
        vec3 c=shade(f,1.); float gd=p.a; c+=f.alb*vec3(1.,.72,.30)*uGlow*(1.-lost)*(.30+.9*gd)*exp(-dot(u-vec2(.5,.36),u-vec2(.5,.36))*5.);                                                    // light thrown back by the gold
        o0=vec4(hdr(c),1.); }`,
  });
}
