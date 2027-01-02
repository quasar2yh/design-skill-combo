// 4–12초: 돌 복도, 부조 벽, 횃불, 그리고 레일 위에서 물러나는 돌문 세트
import * as THREE from 'three';
import * as L from './layout.js';
import { U, NL, rng } from './core.js';
import { Geo, block, rock, tube } from './geo.js';
import { stoneMat, reliefMat, reliefGrid, lines } from './stone.js';
import { bakeWall, bakeDoor, WALL, DOOR } from './bake.js';
import { Flames, torchGeo } from './fire.js';
import * as TL from './timeline.js';

const LEFT = new THREE.Matrix3().set(0, 0, 1, 0, 1, 0, -1, 0, 0);    // local z -> +x, local x -> -z (forward)
const RIGHT = new THREE.Matrix3().set(0, 0, -1, 0, 1, 0, 1, 0, 0);
const UP = new THREE.Matrix3().set(1, 0, 0, 0, 0, 1, 0, -1, 0);      // local z -> up, local y -> forward
export { LEFT, RIGHT, UP };

export function buildCorridor(renderer) {
  const g = new THREE.Group(), r = rng(41), wall = bakeWall(renderer), stone = stoneMat('cor');
  // ---- relief walls
  const S0 = 6.2, W = L.WALL_P, edges = c => c.flatMap(x => [x - 0.267, x - 0.243, x - 0.207, x + 0.207, x + 0.243, x + 0.267]).filter(x => x > 0.01 && x < W - 0.01);
  const ul = lines(0, W, 0.042, edges([1.5, 3.5])), ur = lines(0, W, 0.042, edges([0.5, 2.5]));          // left pilasters at s = 7.7 + 2j, right at 8.7 + 2j
  const vs = lines(0, 2.45, 0.047, [0.412, 0.525, 0.565, 1.905, 1.955, 2.06, 2.344], 0.006);
  const gl = reliefGrid(ul, vs, (u, v) => ({ p: [-(L.COR_W + 0.05), v, -(S0 + u)], t: [0, 0, -1], n: [1, 0, 0] })), gr = reliefGrid(ur, vs, (u, v) => ({ p: [L.COR_W + 0.05, v, -(S0 + u)], t: [0, 0, -1], n: [-1, 0, 0] }));
  shiftU(gl, -1.5); shiftU(gr, -2.5);
  const moss = { tweak: 'A.z=mix(.50,-.02,smoothstep(6.5,13.,-vW.z))+.20*(1.-smoothstep(0.,1.2,y)); A.w=max(A.w,.35*smoothstep(.5,.8,nA)*smoothstep(1.9,2.4,y));' };
  const ml = reliefMat('cor', wall, { ...moss }), walls = [];
  for (let i = 0; i < 6; i++) for (const q of [gl, gr]) { const m = new THREE.Mesh(q, ml); m.position.z = -W * i; g.add(m); walls.push(m); }
  // ---- corbelled vault: three courses stepping inwards, then cap stones
  for (let part = 0; part < 4; part++) {
    const s0 = 6.3 + part * 5.8, s1 = s0 + 5.8, q = new Geo(), mossAt = s => 0.55 - 0.50 * Math.min(1, Math.max(0, (s - 6.5) / 8));
    for (const side of [-1, 1]) for (const [y, h, xi] of [[2.45, 0.35, 1.36], [2.80, 0.34, 1.05], [3.14, 0.35, 0.70]]) {
      let s = s0 - (part ? 0 : 0.2); while (s < s1) { const len = Math.min(0.55 + r() * 0.5, s1 - s + 0.0001); const e = len < 0.3 ? 0.3 : len, dep = 0.55 + (1.36 - xi) + 0.25, j = (r() - 0.5) * 0.05;
        block(q, r, { size: [e - 0.014, h - 0.012, dep], at: [side * (xi + j + dep / 2), y + h / 2, -(s + e / 2)], rot: side < 0 ? LEFT : RIGHT, front: true, soffit: true, bevel: 0.02, seg: [3, 1, 2], chip: 0.45, chipSize: 0.075, rough: 0.014, mat: [1, r(), mossAt(s), r() < 0.3 ? 0.5 : 0.1] }); s += e; }
    }
    let s = s0; while (s < s1) { const e = Math.min(0.5 + r() * 0.45, Math.max(0.3, s1 - s)); block(q, r, { size: [1.9, e - 0.016, 0.3], at: [(r() - 0.5) * 0.05, 3.49 + 0.15 + (r() - 0.5) * 0.03, -(s + e / 2)], rot: new THREE.Matrix3().set(1, 0, 0, 0, 0, -1, 0, 1, 0), front: true, bevel: 0.022, seg: [4, 2, 1], chip: 0.4, chipSize: 0.08, rough: 0.016, mat: [0.9, r(), mossAt(s) * 0.7, 0.2] }); s += e; }
    // ---- floor slabs
    s = s0; let row = 0; while (s < s1) { const e = Math.min(0.62 + r() * 0.34, Math.max(0.35, s1 - s)); let x = -1.66 - (row % 2) * 0.38; while (x < 1.66) { const w = 0.66 + r() * 0.36, tilt = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((r() - 0.5) * 0.026, 0, (r() - 0.5) * 0.026))).multiply(UP), edge = Math.min(1, Math.abs(x + w / 2) / 1.5);
      block(q, r, { size: [w - 0.016, e - 0.016, 0.14], at: [x + w / 2, -0.07 + (r() - 0.5) * 0.02, -(s + e / 2)], rot: tilt, front: true, bevel: 0.016, seg: [3, 3, 1], chip: 0.42, chipSize: 0.07, rough: 0.010, mat: [1, r() * 0.8, mossAt(s) * 0.55 + 0.25 * edge * edge, Math.max(0, r() * 1.35 - 0.45)] }); x += w; } s += e; row++; }
    // ---- rubble against the walls
    for (let i = 0; i < 46; i++) { const side = r() < 0.5 ? -1 : 1, z = 0.018 + Math.pow(r(), 3.2) * 0.11; rock(q, r, { size: [z * (1 + r()), z * (0.7 + r() * 0.5), z * (1 + r() * 0.6)], at: [side * (1.44 - Math.pow(r(), 2.2) * 0.75), z * 0.35, -(s0 + r() * 5.8)], detail: z > 0.06 ? 3 : 1, mat: [0.9, r(), 0.15 + r() * 0.35, 0.1] }); }
    const m = new THREE.Mesh(q.build(), stone); g.add(m);
  }
  // earth under the slabs
  { const q = new Geo(); for (let i = 0; i < 12; i++) block(q, r, { size: [3.4, 2.1, 0.1], at: [0, -0.13, -(6.9 + i * 2)], rot: UP, bevel: 0.01, seg: [2, 2, 1], mat: [0.16, 0.1, 0.2, 0.4] }); g.add(new THREE.Mesh(q.build(), stone)); }
  // ---- roots that found their way through the vault near the entrance
  { const q = new Geo(); for (let i = 0; i < 26; i++) { const s = 6.9 + Math.pow(r(), 1.7) * 8, x0 = (r() - 0.5) * 2.3, len = 0.25 + r() * r() * 1.25, n = 9, pts = [], y0 = Math.abs(x0) > 1.05 ? 2.8 : Math.abs(x0) > 0.7 ? 3.15 : 3.5; for (let k = 0; k < n; k++) { const t = k / (n - 1); pts.push([x0 + Math.sin(t * 5 + i) * 0.05 * t, y0 + 0.02 - t * len, -s + Math.cos(t * 4 + i * 2) * 0.05 * t, 0.010 * (1 - t) + 0.0016]); } tube(q, pts, { sides: 4, mat: [0.8, 0.0, 0.25, 0.3], lump: 0.5 }); } g.add(new THREE.Mesh(q.build(), stone)); }

  // ---- torches
  const tg = torchGeo(), tm = stoneMat('cor', { scale: 2.2, tint: [0.150, 0.120, 0.095] }), N = L.N_COR, inst = new THREE.InstancedMesh(tg, tm, N + 2), M = new THREE.Matrix4(), E = new THREE.Euler();
  for (let k = 0; k < N; k++) { const [x, y, s] = TL.torchPos(k); M.makeRotationY(x < 0 ? Math.PI / 2 : -Math.PI / 2); M.setPosition(x, k === L.SKIP ? -50 : y - 0.02, -s); inst.setMatrixAt(k, M); }
  inst.frustumCulled = false; g.add(inst);
  const flames = new Flames(N + 2); g.add(flames.mesh);

  // ---- the door set: jambs, lintel, two leaves. Local z = 0 is the front plane of the leaves, +z looks at the camera
  const set = new THREE.Group(); g.add(set);
  const off = { value: new THREE.Vector3() }, sm = stoneMat('cor', { off }); sm.defines.ZONE_COR = 0;
  { const q = new Geo();
    for (const sd of [-1, 1]) { let y = 0; for (const h of [0.62, 0.50, 0.56, 0.44, 0.50]) { const w = 0.66; block(q, r, { size: [w, h - 0.012, 1.0], at: [sd * (L.DOOR_W + w / 2 + (r() - 0.5) * 0.012), y + h / 2, 0.14 - 0.5], front: true, bevel: 0.022, seg: [3, 2, 1], chip: 0.3, chipSize: 0.07, rough: 0.012, mat: [1, 0.35 + r() * 0.5, 0.18, 0.1] }); y += h; } }
    block(q, r, { size: [3.5, 0.46, 1.0], at: [0, 2.62 + 0.23, 0.18 - 0.5], front: true, bevel: 0.03, seg: [8, 2, 1], chip: 0.4, chipSize: 0.10, rough: 0.016, mat: [1, 0.55, 0.2, 0.05] });
    for (let i = 0; i < 4; i++) block(q, r, { size: [0.9, 0.5, 0.9], at: [-1.35 + i * 0.9, 3.33, 0.10 - 0.45 + (r() - 0.5) * 0.04], front: true, bevel: 0.025, seg: [3, 2, 1], chip: 0.5, rough: 0.014, mat: [1, r(), 0.2, 0.1] });
    block(q, r, { size: [3.4, 0.5, 0.9], at: [0, 3.80, 0.06 - 0.45], front: true, bevel: 0.02, seg: [4, 2, 1], mat: [0.6, 0.3, 0.2, 0.1] });
    block(q, r, { size: [2.3, 1.1, 0.09], at: [0, 0.0, -0.42], rot: UP, front: true, bevel: 0.016, seg: [6, 2, 1], chip: 0.6, rough: 0.01, mat: [1, 0.3, 0.1, 0.35] });   // threshold
    set.add(new THREE.Mesh(q.build(), sm)); }
  const rel = bakeDoor(renderer), leaves = [];
  const dm = reliefMat('cor', rel, { steps: 7, moss: 0.10, off, tweak: 'A.y=.30+nA*.5; A.w=.30*smoothstep(.25,.0,y); A.z=.02+.30*smoothstep(.9,.0,y)+.22*smoothstep(2.0,2.6,y);' }); dm.defines.ZONE_COR = 0;
  for (const sd of [-1, 1]) {
    const piv = new THREE.Group(); piv.position.set(sd * L.DOOR_W, 0, -0.06); const u0 = sd < 0 ? 0 : 1.08;
    const ux = lines(u0, u0 + 1.08, 0.045, [], 0.004), vy = lines(0, 2.62, 0.05, []);
    const gg = reliefGrid(ux, vy, (u, v) => ({ p: [u - 1.08 - sd * L.DOOR_W, v, 0.06 - 0.062], t: [1, 0, 0], n: [0, 0, 1] }));
    piv.add(new THREE.Mesh(gg, dm));
    const q = new Geo(); block(q, r, { size: [1.076, 2.61, 0.24], at: [-sd * 0.54, 1.31, -0.13], bevel: 0.012, seg: [3, 6, 2], chip: 0, rough: 0.006, mat: [0.9, 0.5, 0.05, 0.05] }); piv.add(new THREE.Mesh(q.build(), sm));
    set.add(piv); leaves.push([piv, sd]);
  }
  // two torches that belong to the door set: they keep their picture size together with the door
  const doorTorch = [[-1.34, 1.74, 0.31], [1.34, 1.74, 0.31]];

  const cand = []; 
  return {
    group: g, set, off, flames, inst, wallRel: wall, doorRel: rel,
    update(T, cam) {
      g.visible = T < 13.9; const S = TL.doorS(T); U.uClip.value = -(S + 0.55); set.position.z = -S; off.value.z = -S;
      const o = TL.doorOpen(T); for (const [p, sd] of leaves) p.rotation.y = -sd * o * 88 * L.RAD;
      const nerv = TL.nervous(T);
      cand.length = 0; const gust = 1 - 0.50 * TL.ss(11.9, 12.7, T);
      for (let k = 0; k < L.N_COR; k++) {
        const I = TL.corridorTorch(k, T), [x, y, s] = TL.torchPos(k), vis = s < S - 0.1 && k !== L.SKIP ? gust : 0;
        const jx = (Math.sin(T * 9.1 + k * 2.1) + Math.sin(T * 14.7 + k)) * 0.020 * (1 + nerv * 1.1), jz = (Math.sin(T * 7.3 + k * 1.3) + Math.sin(T * 12.1 + k * 3.1)) * 0.028 * (1 + nerv * 1.1), jy = Math.sin(T * 10.3 + k * 5) * 0.022;
        flames.set(k, x, y + 0.055, -s, k * 1.37 + 0.2, I * vis);
        if (I * vis > 0.001) cand.push([x + jx, y + 0.20 + jy, -s + jz, I * vis]);
      }
      const D = TL.flick(77, T, 0.26 + 0.2 * nerv) * gust;
      doorTorch.forEach(([x, y, z], i) => { const I = D * TL.ignite(T - TL.doorCue[i]) * TL.flick(60 + i, T, 0.2); flames.set(L.N_COR + i, x, y + 0.055, -S + z, 31 + i * 3.3, I); if (I > 0.001) cand.push([x + Math.sin(T * 8.7 + i * 2) * 0.03, y + 0.20, -S + z + Math.sin(T * 11.9 + i) * 0.03, I * 0.60]);
        M.makeRotationY(0); M.setPosition(x, y - 0.02, -S + z); inst.setMatrixAt(L.N_COR + i, M); });
      inst.instanceMatrix.needsUpdate = true;
      flames.mat.uniforms.uWind.value.set(0, 0.05 + 0.10 * nerv + 0.22 * TL.ss(11.2, 12.4, T)); flames.commit();
      // the 12 lights that matter most: in front of and just behind the camera
      cand.sort((a, b) => score(a, cam) - score(b, cam));
      for (let i = 0; i < NL; i++) { const c = cand[i], v = U.uTA.value[i]; if (c) { const fade = 1 - TL.ss(0.8, 1, (i + 1) / NL) * (cand.length > NL ? 1 : 0); v.set(c[0], c[1], c[2], c[3] * TORCH_I * fade); } else v.set(0, 0, 0, 0); }
      U.uNA.value = Math.min(NL, cand.length);
      // light leaking through the door
      U.uDoor.value.set(-S, L.DOOR_W * Math.max(0, 1 - Math.cos(o * 88 * L.RAD)) + 0.004 * Math.min(1, o * 30), 2.2 * TL.ss(10.9, 11.7, T) * (1 - TL.ss(12.3, 13.0, T)), 0);
    },
  };
}
export const TORCH_I = 2.1;
const score = (c, cam) => { const d = -(c[2] - cam.z); return d < -1.2 ? 100 - d : d < 0 ? 2 - d * 3 : d; };   // behind the camera counts last
function shiftU(g, d) { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setX(i, a.getX(i) + d); }
