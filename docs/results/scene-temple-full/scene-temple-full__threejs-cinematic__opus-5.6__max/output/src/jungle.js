// 0–4초: 밀림 바닥, 잎과 덩굴, 나무뿌리에 감긴 신전 정면
import * as THREE from 'three';
import * as L from './layout.js';
import * as TL from './timeline.js';
import { U, pick, rng, noise3, fbm3 } from './core.js';
import { COMMON, STONE, STONE_VERT } from './glsl.js';
import { Geo, block, rock, tube } from './geo.js';
import { stoneMat, reliefMat, reliefGrid, lines, zoneChunk, zoneShade, zoneUniforms, STONE_U } from './stone.js';
import { aroidLeaf, bananaLeaf, fern, palm, leafMat, scatter, vineLeaves, C3 } from './plants.js';
import { UP } from './corridor.js';

const BRUSH = 'vec4 w=modelMatrix*p; { vec2 d=w.xy-uCam.xy; float l=length(d)+1e-4, near=1.-smoothstep(.15,1.15,abs(w.z-uCam.z+.12)); w.xy+=d/l*max(0.,.46-l)*near; }';
/** bark or forest floor: scanned colour + normal, moss on top */
export function scanMat(zone, tex, nor, o = {}) {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, side: o.side ?? THREE.FrontSide, uniforms: { ...zoneUniforms(zone), ...pick('uMoss', 'uStN'), uA: { value: tex }, uN: { value: nor }, uOff: o.off ?? { value: new THREE.Vector3() }, uS: { value: o.scale ?? 0.6 }, uTint: { value: new THREE.Vector3(...(o.tint || [1, 1, 1])) }, uK: { value: o.bump ?? 1.3 } }, vertexShader: o.brush ? STONE_VERT.replace('in vec4 aMat;', 'in vec4 aMat; uniform vec3 uCam;').replace('vec4 w=modelMatrix*p;', BRUSH) : STONE_VERT,
    fragmentShader: COMMON + zoneChunk(zone) + zoneShade(zone) + /* glsl */`in vec3 vW,vO,vN; in vec4 vA; out vec4 o0; uniform sampler2D uA,uN,uMoss; uniform float uS,uK; uniform vec3 uTint;
      void main(){ vec3 N=normalize(vN), w=abs(N); w=w*w; w*=w; w/=w.x+w.y+w.z; vec3 O=vO*uS; vec2 x=O.zy, y=O.xz, z=O.xy;
        vec3 a=texture(uA,x).rgb*w.x+texture(uA,y).rgb*w.y+texture(uA,z).rgb*w.z, nx=texture(uN,x).xyz, ny=texture(uN,y).xyz, nz=texture(uN,z).xyz; float h=nx.z*w.x+ny.z*w.y+nz.z*w.z;
        nx.xy=(nx.xy*2.-1.)*uK; ny.xy=(ny.xy*2.-1.)*uK; nz.xy=(nz.xy*2.-1.)*uK;
        vec3 n=normalize(vec3(N.x,N.y+nx.y,N.z+nx.x)*w.x+vec3(N.x+ny.x,N.y,N.z+ny.y)*w.y+vec3(N.x+nz.x,N.y+nz.y,N.z)*w.z);
        float cav=smoothstep(.05,.6,h); a*=uTint*mix(.35,1.1,cav)*mix(.65,1.2,vA.y);
        float q=vA.z*1.3-.75+(N.y*.5+.5)*.45+(texture(uNoise,vO.xz*.19+vO.y*.15).r-.5)*1.2+(1.-cav)*.15, mo=smoothstep(.02,.35,q); vec4 t=texture(uMoss,vO.xz*1.3*w.y+vO.zy*1.3*w.x+vO.xy*1.3*w.z); mo=smoothstep(0.,.5,mo*1.3-t.a*.3);
        a=mix(a,t.rgb*vec3(1.7,1.55,1.),mo*.9); n=normalize(mix(n,normalize(N+(t.rgb-vec3(.12,.25,.03))*.8),mo*.5));
        a*=mix(1.,.5,vA.w); Surf f; f.P=vW; f.N=n; f.V=normalize(uCam-vW); f.alb=a; f.tr=vec3(0.); f.r=mix(.85,.38,vA.w*(1.-mo)); f.f0=.035; f.ao=vA.x*mix(.4,1.,cav); o0=vec4(hdr(shade(f,vA.x)),1.); }`,
  });
}

export function buildJungle(renderer, tex, wallRel, doorRel) {
  const g = new THREE.Group(), r = rng(2024), stone = stoneMat('out'), EN = L.ENT_W, EH = L.ENT_H, F = L.ENT_S;
  // ---- facade, built from separate blocks so that every joint is a real gap
  { const q = new Geo(), top = x => { const a = Math.abs(x); return (a < 1.9 ? 4.9 : a < 2.9 ? 3.9 : a < 4.2 ? 2.9 : 1.7) + noise3(x * 1.3, 3, 1) * 1.3; };
    let y = -0.5, c = 0; while (y < 5.2) { const h = 0.34 + r() * 0.13; let x = -6.6 + (c % 2) * 0.4 + r() * 0.3; while (x < 6.6) { const w = 0.5 + r() * 0.62, cx = x + w / 2, a = Math.abs(cx), yc = y + h / 2; x += w; if (yc > top(cx) || (a - w / 2 < 1.62 && yc < EH + 0.5) || (a < 1.35 && yc > EH + 0.45 && yc < EH + 1.75)) continue; if (r() < 0.035 && yc > 1.5) continue;
        const ex = a < 2.9 ? 0 : 0.25 * (a - 2.9), d = (r() - 0.5) * 0.09 + (r() < 0.08 ? 0.06 : 0);
        block(q, r, { size: [w - 0.016, h - 0.014, 0.55], at: [cx, yc, -(F + ex) - 0.275 + d], front: true, bevel: 0.024, seg: [3, 2, 1], chip: 0.5, chipSize: 0.085, rough: 0.016, mat: [1, r(), 0.34 + 0.34 * (1 - Math.min(1, Math.max(0, yc / 2.4))) + r() * 0.15, 0.1 + 0.3 * r()] }); } y += h; c++; }
    // jambs (full wall thickness), lintel, step-in
    for (const sd of [-1, 1]) { let yy = -0.02; for (const h of [0.52, 0.44, 0.50, 0.40, 0.44]) { block(q, r, { size: [0.64, h - 0.012, 1.0], at: [sd * (EN + 0.32 + (r() - 0.5) * 0.02), yy + h / 2, -F - 0.40], front: true, bevel: 0.026, seg: [3, 2, 3], chip: 0.45, chipSize: 0.09, rough: 0.015, mat: [1, r() * 0.8, 0.5, 0.2] }); yy += h; }
      // round colonette with rings
      const pts = []; for (let i = 0; i <= 46; i++) { const t = i / 46, yy2 = -0.05 + t * (EH + 0.1), ring = [0.02, 0.07, 0.48, 0.53, 0.90, 0.96].some(k => Math.abs(t - k) < 0.018) ? 0.035 : 0; pts.push([sd * (EN + 0.80), yy2, -F + 0.14, 0.135 + ring + 0.012 * Math.sin(t * 90)]); } tube(q, pts, { sides: 14, mat: [0.95, 0.6, 0.55, 0.15], lump: 0.08, seed: sd * 3 }); 
      block(q, r, { size: [0.46, 0.34, 0.5], at: [sd * (EN + 0.80), -0.2, -F + 0.12], front: true, bevel: 0.03, seg: [2, 2, 2], chip: 0.7, mat: [1, 0.5, 0.7, 0.3] }); }
    // the lintel cracked off centre and sags a little there
    block(q, r, { size: [2.07, 0.46, 1.05], at: [-0.695, EH + 0.226, -F - 0.38], front: true, bevel: 0.026, seg: [18, 3, 5], chip: 0.6, chipSize: 0.055, rough: 0.02, rot: rz(-0.006), mat: [1, 0.55, 0.45, 0.15] }); block(q, r, { size: [1.37, 0.45, 1.05], at: [1.038, EH + 0.213, -F - 0.36], front: true, bevel: 0.026, seg: [12, 3, 5], chip: 0.6, chipSize: 0.055, rough: 0.02, rot: rz(0.012), mat: [1, 0.45, 0.45, 0.15] });
    for (let i = 0; i < 3; i++) block(q, r, { size: [3.7 - i * 0.15, 0.55, 0.17], at: [(r() - 0.5) * 0.1, L.GROUND_Y + 0.02 + i * 0.13, -(F - 0.72 + i * 0.42)], rot: UP, front: true, bevel: 0.03, seg: [10, 2, 1], chip: 0.7, chipSize: 0.14, rough: 0.02, mat: [1, 0.3 + r() * 0.4, 0.62, 0.3] });
    block(q, r, { size: [2.2, 1.2, 0.12], at: [0, -0.065, -(F + 0.45)], rot: UP, front: true, bevel: 0.02, seg: [6, 4, 1], chip: 0.5, mat: [0.9, 0.3, 0.45, 0.4] });
    g.add(new THREE.Mesh(q.build(), stone));
    // carved lintel band and the sun over the door: the same sun waits inside
    const lm = reliefMat('out', wallRel, { moss: 0.34, steps: 1 }), gl = reliefGrid(lines(0, 2.9, 0.05), lines(0, 0.40, 0.035), (u, v) => ({ p: [u - 1.45, EH + 0.03 + v, -F + 0.055], t: [1, 0, 0], n: [0, 0, 1] })); uvMap(gl, 0.64, 0.02, 0.70, 2.055); g.add(new THREE.Mesh(gl, lm));
    const pm = reliefMat('out', doorRel, { moss: 0.30, steps: 1 }), gp = reliefGrid(lines(0, 1.9, 0.045), lines(0, 1.42, 0.045), (u, v) => ({ p: [u - 0.95, EH + 0.47 + v, -F - 0.02], t: [1, 0, 0], n: [0, 0, 1] })); uvMap(gp, 1.0, 0.13, 1.0, 0.70); g.add(new THREE.Mesh(gp, pm));
  }
  // ---- fallen and broken columns, rubble
  { const q = new Geo(), drum = (x, y, s, R, h, e, m = 0.62) => { const M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...e)), pts = []; const ax = new THREE.Vector3(0, 1, 0).applyMatrix4(M); for (let i = 0; i <= 9; i++) { const t = i / 9 - 0.5, k = i === 0 || i === 9 ? 0.02 : i === 1 || i === 8 ? 0.93 : 1 + 0.02 * Math.sin(i * 2); pts.push([x + ax.x * h * t, y + ax.y * h * t, -s + ax.z * h * t, R * k]); } tube(q, pts, { sides: 18, mat: [1, r(), m, 0.2], lump: 0.10, seed: r() * 9 }); };
    const G0 = L.GROUND_Y; drum(-2.05, G0 + 0.27, 3.55, 0.31, 0.95, [0.2, 0.5, 1.5]); drum(-2.75, G0 + 0.24, 4.35, 0.30, 0.8, [1.45, 0.9, 0.3]); drum(-1.75, G0 + 0.16, 4.75, 0.28, 0.5, [0.1, 0, 0.14]);
    for (const [cx, cs, H, R] of [[2.02, 4.30, 1.95, 0.30], [-2.30, 4.95, 2.45, 0.31], [3.25, 5.15, 2.9, 0.31]]) { let y = G0 + 0.20, k = 0; while (y < G0 + H) { const h = Math.min(0.50 + r() * 0.24, G0 + H - y + 0.01), last = y + h >= G0 + H - 0.05, sx = (r() - 0.5) * 0.030, sz = (r() - 0.5) * 0.030, pts = []; for (let i = 0; i <= 9; i++) { const t = i / 9; pts.push([cx + sx + (last ? 0.05 * t * t : 0), y + h * t, -cs + sz, R * (i === 0 || i === 9 ? 0.92 : i === 1 || i === 8 ? 0.985 : 1) * (last && t > 0.45 ? 1 - 0.75 * (t - 0.45) * (0.7 + 0.5 * r()) : 1)]); } if (last) pts.push([cx + sx + 0.02, y + h - 0.02, -cs + sz, 0.03]); tube(q, pts, { sides: 22, mat: [1, r(), 0.46 + 0.1 * r(), 0.15], lump: 0.07, seed: cx * 9 + k }); y += h - 0.004; k++; } block(q, r, { size: [0.82, 0.30, 0.82], at: [cx, G0 + 0.06, -cs], bevel: 0.03, seg: [3, 2, 3], chip: 0.8, chipSize: 0.1, mat: [1, 0.5, 0.62, 0.3] }); }
    drum(2.9, G0 + 0.2, 3.2, 0.29, 0.7, [1.5, 0.4, 0.2]);
    block(q, r, { size: [0.7, 0.26, 0.5], at: [1.55, G0 + 0.05, -3.55], bevel: 0.03, seg: [3, 2, 3], chip: 0.8, mat: [1, 0.5, 0.7, 0.3] });
    for (let i = 0; i < 46; i++) { const a = (r() < 0.5 ? -1 : 1) * (1.0 + Math.pow(r(), 0.8) * 3.4), z = 0.04 + r() * r() * 0.26; rock(q, r, { size: [z * (1 + r()), z * (0.6 + r() * 0.5), z * (1 + r() * 0.7)], at: [a, G0 + z * 0.2, -(2.6 + r() * 3.1)], detail: z > 0.12 ? 3 : 2, mat: [0.9, r(), 0.6 + r() * 0.25, 0.25] }); }
    g.add(new THREE.Mesh(q.build(), stone)); }
  // ---- strangler roots pouring over the facade
  const bark = scanMat('out', tex.bark, tex.barkN, { scale: 0.9, tint: [1.35, 1.25, 1.15] });
  { const q = new Geo(), root = (x0, rad, sd, wander, reach) => { const pts = [], n = 34; let x = x0, yTop = 4.9 + r() * 0.6; for (let i = 0; i <= n; i++) { const t = i / n, y = yTop + (L.GROUND_Y + 0.03 - yTop) * Math.min(1, t * 1.16); x += (noise3(i * 0.24, sd * 3.1, 1.7) * wander); const keep = EN + 0.16 + rad; if (y < EH + 0.25 && Math.abs(x) < keep) x += (Math.sign(x || 1) * keep - x) * 0.55; const R = rad * (1.15 - 0.62 * t) * (1 + 0.12 * noise3(i * 0.5, sd, 4)); let z = -F + 0.05 + R * 0.45 + (y > EH - 0.15 && y < EH + 0.55 ? 0.07 : 0) + 0.06 * noise3(i * 0.33, sd * 2, 9); if (t > 0.80) { const k = (t - 0.80) / 0.20; z += k * k * reach; } pts.push([x, y + (t > 0.86 ? R * 0.3 : 0), z, R]); } tube(q, pts, { sides: 9, mat: [1, 0.55 + r() * 0.4, 0.36 + r() * 0.2, 0.1], lump: 0.35, seed: sd * 7 }); };
    [[1.35, 0.15, 1.1, 0.10, 0.5], [1.72, 0.19, 2.3, 0.13, 0.9], [2.2, 0.13, 3.7, 0.12, 0.7], [1.05, 0.085, 4.4, 0.15, 0.35], [0.5, 0.06, 5.2, 0.19, 0.3], [2.65, 0.10, 6.1, 0.15, 0.8], [-1.5, 0.11, 7.3, 0.12, 0.6], [-2.05, 0.08, 8.9, 0.14, 0.5], [-0.3, 0.045, 9.4, 0.20, 0.2], [-1.15, 0.05, 10.6, 0.16, 0.3], [3.1, 0.15, 11.8, 0.10, 1.0], [-2.9, 0.12, 12.7, 0.12, 0.7], [0.9, 0.035, 13.5, 0.22, 0.2], [1.9, 0.045, 14.1, 0.20, 0.4], [-1.8, 0.035, 15.3, 0.22, 0.3]].forEach(a => root(...a));
    // roots crossing the path floor
    for (let i = 0; i < 11; i++) { const s = 1.2 + i * 0.42 + r() * 0.3, a = (r() - 0.5) * 0.9, n = 18, R = 0.018 + r() * 0.032, pts = []; for (let k = 0; k <= n; k++) { const t = k / n - 0.5, x = t * 7, z = s + t * 7 * Math.sin(a) + noise3(k * 0.3, i, 2) * 0.5; pts.push([x, groundY(x, z) - R * 0.25 + 0.05 * Math.max(0, noise3(k * 0.4, i, 7)), -z, R * (0.75 + 0.5 * (0.5 - Math.abs(t)))]); } tube(q, pts, { sides: 7, mat: [0.9, 0.5, 0.45, 0.3], lump: 0.3, seed: i }); }
    // big trunks standing in the mist
    for (const [x, s, R] of [[-4.6, 7.6, 0.55], [4.9, 6.4, 0.62], [-6.8, 5.2, 0.45], [6.7, 9.5, 0.7], [-3.7, 11, 0.6], [3.4, 12, 0.5], [-5.4, 2.4, 0.34], [5.2, 2.2, 0.30], [-8.5, 10, 0.7], [8.8, 5.5, 0.55]]) { const pts = []; for (let i = 0; i <= 18; i++) { const t = i / 18, y = L.GROUND_Y - 0.1 + t * 11; pts.push([x + noise3(i * 0.2, x, 1) * 0.5, y, -s + noise3(i * 0.2, x, 5) * 0.4, R * (0.72 + 0.9 * Math.exp(-t * 16) + 0.05 * Math.sin(i))]); } tube(q, pts, { sides: 14, mat: [0.9, 0.3 + r() * 0.3, 0.45, 0.2], lump: 0.45, seed: x * 3 }); }
    g.add(new THREE.Mesh(q.build(), bark)); }
  // ---- forest floor
  { const nx = 96, ns = 80, q = new Geo(), p = [], n = [], m = [], ix = []; for (let j = 0; j <= ns; j++) for (let i = 0; i <= nx; i++) { const x = (i / nx - 0.5) * 22, s = -3 + j / ns * 17, y = groundY(x, s), e = 0.05, dx = (groundY(x + e, s) - groundY(x - e, s)) / (2 * e), ds = (groundY(x, s + e) - groundY(x, s - e)) / (2 * e), l = Math.hypot(dx, 1, ds); p.push(x, y, -s); n.push(-dx / l, 1 / l, ds / l); m.push(1, 0.4 + 0.3 * noise3(x, s, 2), 0.28 + 0.30 * Math.min(1, Math.abs(x) / 3), 0.35); }
    for (let j = 0; j < ns; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; ix.push(a, a + 1, b + 1, a, b + 1, b); } q.push(p, n, m, ix); g.add(new THREE.Mesh(q.build(), scanMat('out', tex.ground, tex.groundN, { scale: 0.62, bump: 1.6, tint: [1.15, 1.12, 1.1] }))); }

  // ---- plants ------------------------------------------------------------------------------------------
  const near = leafMat('out', { brush: true, wet: 0.8, sway: 1.1 }), far = leafMat('out', { wet: 0.55 });
  const aro = [0, 1, 2].map(i => aroidLeaf(rng(50 + i), { hang: [0.55, 0.8, 1.05][i], size: [0.64, 0.58, 0.68][i], ang: 52 })), ban = [0, 1].map(i => bananaLeaf(rng(60 + i))), fe = [0, 1].map(i => fern(rng(70 + i))), pa = [0, 1].map(i => palm(rng(80 + i)));
  const A = [[], [], []], AN = [[], [], []], B = [[], []], Fe = [[], []], Pa = [[], []];
  const plant = (x, s, h, n, list, dark = 1, face = null) => { const y = groundY(x, s) - 0.03, a0 = r() * 6.28; for (let i = 0; i < n; i++) { const az = face !== null ? face + (i / (n - 1 || 1) - 0.5) * 2.6 + (r() - 0.5) * 0.4 : a0 + i * 2.4; list[Math.floor(r() * 3)].push({ p: [x + Math.sin(az) * 0.04, y, -s + Math.cos(az) * 0.04], ry: az, rx: 0.10 + r() * 0.30, rz: (r() - 0.5) * 0.25, s: h * (0.72 + r() * 0.42), c: C3(r, dark) }); } };
  // beside the path: leaves lean over the way and brush the lens
  for (const [x, s, h, n] of [[-0.55, 0.85, 1.16, 4], [1.72, 0.70, 1.20, 4], [-0.80, 1.85, 1.22, 4], [1.52, 1.85, 1.10, 4], [-1.12, 2.90, 1.15, 4], [1.25, 3.00, 1.08, 4], [-1.35, 3.95, 0.95, 4], [1.45, 4.15, 0.88, 4], [-0.05, 0.55, 0.60, 3], [1.15, 0.5, 0.58, 3]]) plant(x, s, h, n, AN, 0.95, x < pathX(s) ? 1.3 : -1.3);
  // the thicket left and right
  for (let i = 0; i < 46; i++) { const sd = i % 2 ? 1 : -1, s = 0.6 + r() * 7.5, a = 1.9 + r() * 3.9 + (s > 5.6 ? 1.6 : 0); plant(sd * a, s, 0.7 + r() * 0.8, 4 + Math.floor(r() * 3), A, 0.9); }
  // bananas: leaves arch away from the temple so that the line of sight to the entrance stays open
  for (const [x, s, h, spread] of [[-3.1, 1.7, 1.45, 1.5], [3.6, 1.9, 1.5, 1.5], [-3.9, 3.8, 1.6, 1.3], [4.1, 4.3, 1.6, 1.3], [-5.4, 5.6, 1.9, 1.2], [5.6, 7.4, 2.0, 1.2], [-2.6, -0.3, 1.3, 1.9], [3.1, 0.1, 1.3, 1.9], [-5.6, 8.6, 2.2, 1.2], [5.9, 9.4, 2.2, 1.2]]) { const n = 7, out = Math.sign(x) * Math.PI / 2; for (let i = 0; i < n; i++) B[i % 2].push({ p: [x, groundY(x, s), -s], ry: out + (i / (n - 1) - 0.5) * 2 * spread + (r() - 0.5) * 0.3, rx: -0.05 + r() * 0.35, rz: (r() - 0.5) * 0.3, s: h * (0.75 + r() * 0.4), c: C3(r, 0.95) }); }
  for (let i = 0; i < 62; i++) { const sd = r() < 0.5 ? -1 : 1, s = 0.9 + r() * 5.2, a = pathX(s) + sd * (0.62 + Math.pow(r(), 0.8) * 3.0), y = groundY(a, s), n = 5, a0 = r() * 6, k = 0.38 + r() * 0.5; if (Math.abs(a) < 1.9 && s > 5.0) continue; for (let j = 0; j < n; j++) Fe[j % 2].push({ p: [a, y, -s], ry: a0 + j * 1.3, rx: 0.15 + r() * 0.5, s: k * (0.8 + r() * 0.4), c: C3(r, 0.9) }); }
  // fronds and banana leaves reaching in from above
  for (const [x, y, s, ry, rx, k, t] of [[-3.0, 3.0, 2.4, 1.1, 1.35, 1.1, 0], [3.3, 3.2, 2.7, -1.2, 1.3, 1.15, 1], [-2.6, 3.9, 4.0, 0.9, 1.5, 1.0, 1], [2.9, 4.0, 4.4, -0.9, 1.5, 1.05, 0], [-4.0, 3.6, 5.2, 1.2, 1.2, 1.3, 0], [4.1, 3.7, 5.4, -1.0, 1.25, 1.3, 1]]) Pa[t].push({ p: [x, y, -s], ry, rx, s: k, c: C3(r, 0.85) });
  for (let i = 0; i < 26; i++) { const sd = i % 2 ? 1 : -1, x = 3.2 + r() * 5, y = 1.4 + r() * 3.6, s = 4 + r() * 8; Pa[i % 2].push({ p: [sd * (s > 5.6 ? Math.max(x, 5.2) : x), y, -s],   /* beside the corridor they keep clear of its vault */ ry: r() * 6.28, rx: 0.2 + r() * 0.9, s: 1.1 + r() * 0.7, c: C3(r, 0.8) }); }
  A.forEach((l, i) => g.add(scatter(aro[i], far, l))); AN.forEach((l, i) => l.length && g.add(scatter(aro[i], near, l))); B.forEach((l, i) => g.add(scatter(ban[i], far, l))); Fe.forEach((l, i) => g.add(scatter(fe[i], far, l))); Pa.forEach((l, i) => g.add(scatter(pa[i], far, l)));
  // ---- hanging vines: a few cross the top of the frame, others drape the entrance
  { const q = new Geo(), vl = [], small = aroidLeaf(rng(5), { noStem: true, size: 1, hang: 1.1, ang: 14, rings: 2 });
    const vine = (x, s, y0, y1, k, R = 0.008) => { const pts = [], n = 16; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([x + noise3(i * 0.22, k, 1) * 0.22 * t, y0 + (y1 - y0) * t, -s + noise3(i * 0.22, k, 6) * 0.22 * t, R * (1.1 - 0.5 * t)]); } tube(q, pts, { sides: 5, mat: [0.8, 0.3, 0.5, 0.2], lump: 0.3, seed: k }); vl.push(...vineLeaves(pts, r, { s: 0.085, step: 0.05 })); };
    for (const [x, s, a, b] of [[-0.35, 1.15, 3.2, 1.62], [1.15, 1.45, 3.2, 1.42], [-0.75, 2.2, 3.4, 1.55], [0.75, 2.6, 3.4, 1.78], [-0.55, 3.3, 3.7, 1.9], [0.95, 3.7, 3.7, 1.7], [-1.5, 2.8, 3.8, 1.2], [1.9, 3.3, 3.9, 1.3]]) vine(x, s, a, b, x * 9 + s);
    for (const [cx, n, lo] of [[-2.45, 3, 0.7], [-1.28, 5, 0.9], [-0.62, 2, 1.95], [0.55, 3, 1.85], [1.22, 5, 0.7], [2.35, 4, 0.5]]) for (let i = 0; i < n; i++) vine(cx + (r() - 0.5) * 0.34, F - 0.16 - r() * 0.16, 4.6 - r() * 1.3, lo + Math.pow(r(), 1.5) * 1.3, cx * 7 + i * 3.3, 0.006 + r() * 0.004);
    g.add(new THREE.Mesh(q.build(), bark)); g.add(scatter(small, far, vl));
    const q2 = new Geo(), v2 = []; for (const [x, low] of [[-0.84, 0.35], [-0.74, 1.15], [-0.66, 0.75], [-0.50, 1.55], [-0.22, 1.98], [0.10, 2.06], [0.44, 1.70], [0.60, 0.95], [0.72, 0.55], [0.80, 1.35], [0.88, 0.25]]) { const i = x * 11, pts = [], n = 18, s = F + 0.30 + (r() - 0.5) * 0.35; for (let k = 0; k <= n; k++) { const t = k / n; pts.push([x + noise3(k * 0.22, i * 3.3, 1) * 0.12 * t, EH + 0.02 + (low - EH) * t, -s + noise3(k * 0.22, i * 3.3, 6) * 0.12 * t, 0.0065 * (1.1 - 0.5 * t)]); } tube(q2, pts, { sides: 5, mat: [0.8, 0.3, 0.5, 0.2], lump: 0.3, seed: i }); v2.push(...vineLeaves(pts, r, { s: 0.10, step: 0.046 })); }
    const strand = scanMat('out', tex.bark, tex.barkN, { scale: 0.9, tint: [1.35, 1.25, 1.15], brush: true }); g.add(new THREE.Mesh(q2.build(), strand)); g.add(scatter(small, near, v2)); }
  { const big = [0, 1].map(i => aroidLeaf(rng(90 + i), { noStem: true, size: 1, hang: 0, ang: 64, rings: 7, droop: 0.9 })), L0 = [[], []];
    // [time the lens is beside it, side -1/1, height offset, distance off the axis, metres ahead of the lens, size, roll, tilt]
    for (const [t, sd, dy, off, ahead, k, roll, tilt] of [[0.0, -1, -0.02, 0.52, 0.62, 0.62, 0.5, 0.35], [0.0, 1, 0.30, 0.66, 0.70, 0.60, -2.3, -0.3], [0.55, -1, 0.34, 0.50, 0.34, 0.55, 2.2, 0.25], [0.9, 1, -0.26, 0.48, 0.30, 0.58, -0.7, 0.3], [1.5, -1, -0.24, 0.46, 0.30, 0.60, 0.9, 0.2], [1.95, 1, 0.24, 0.46, 0.30, 0.56, -2.0, 0.1], [2.5, -1, 0.20, 0.48, 0.28, 0.54, 1.9, -0.2], [3.0, 1, -0.20, 0.50, 0.26, 0.52, -0.9, 0.2], [3.45, -1, -0.16, 0.56, 0.24, 0.48, 1.0, 0.3]]) {
      TL.camera(t, CAM); L0[sd > 0 ? 1 : 0].push({ p: [CAM.x + sd * off, CAM.y + dy, -(CAM.s + ahead)], rx: -Math.PI / 2 + tilt, ry: sd * 0.45, rz: roll, s: k, c: [r() * 0.6, 0.62 + r() * 0.25, r() * 0.3] }); }
    L0.forEach((l, i) => { const m = scatter(big[i], near, l); m.userData.ro = -6; m.userData.noShadow = true; m.frustumCulled = false; g.add(m); }); }

  g.children.forEach((m, i) => { m.renderOrder = m.userData.ro ?? -2; });

  // ---- sun shadow map: the set is still, so once is enough (moving leaves are the gobo's job) ------------
  const N = 2048, smap = new THREE.WebGLRenderTarget(N, N, { depthBuffer: true }); smap.depthTexture = new THREE.DepthTexture(N, N, THREE.UnsignedIntType); smap.depthTexture.compareFunction = THREE.LessEqualCompare; smap.depthTexture.minFilter = smap.depthTexture.magFilter = THREE.LinearFilter;
  const sc = new THREE.OrthographicCamera(-7.5, 7.5, 7.5, -7.5, 0.5, 30), tgt = new THREE.Vector3(0, 1.2, -3.6); sc.position.copy(tgt).addScaledVector(U.uSun.value, 15); sc.lookAt(tgt); sc.updateMatrixWorld(true); sc.matrixWorldInverse.copy(sc.matrixWorld).invert();
  U.uSunMat.value.multiplyMatrices(sc.projectionMatrix, sc.matrixWorldInverse); U.uSunMap.value = smap.depthTexture;
  const bakeShadow = () => { const s = new THREE.Scene(), p = g.parent, v = g.visible; s.add(g); g.visible = true; g.children.forEach(m => { if (m.userData.noShadow) m.visible = false; }); s.overrideMaterial = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide }); renderer.setRenderTarget(smap); renderer.clear(); renderer.render(s, sc); renderer.setRenderTarget(null); s.overrideMaterial.dispose(); g.children.forEach(m => { if (m.userData.noShadow) m.visible = true; }); g.visible = v; if (p) p.add(g); };
  return { group: g, bakeShadow, update(T) { g.visible = T < 5.3; } };
}
const CAM = {};
const rz = a => new THREE.Matrix3().set(Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1);
function uvMap(g, ku, u0, kv, v0) { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * ku + u0, a.getY(i) * kv + v0); }
const PATH = [[-3, 0.8], [0, 0.62], [1.1, 0.5], [2.28, 0.28], [3.58, 0.08], [5, 0], [12, 0]];
function pathX(s) { for (let i = 1; i < PATH.length; i++) if (s <= PATH[i][0]) { const a = PATH[i - 1], b = PATH[i]; return a[1] + (b[1] - a[1]) * (s - a[0]) / (b[0] - a[0]); } return 0; }
function groundY(x, s) { const d = Math.abs(x - pathX(s)), side = Math.min(1, Math.max(0, (d - 0.6) / 2.2)); return L.GROUND_Y + 0.05 * noise3(x * 0.9, s * 0.9, 3) + 0.022 * noise3(x * 2.7, s * 2.7, 8) + side * side * 0.20 + (s > 5.6 ? -0.15 : 0); }
