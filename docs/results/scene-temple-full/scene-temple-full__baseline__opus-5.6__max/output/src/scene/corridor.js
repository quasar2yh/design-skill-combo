import * as THREE from 'three';
import { rng } from '../engine/core.js';
import { Mesh3, M4, fbm3 } from '../engine/geo.js';
import { stoneMat, reliefMat, reliefGeo, plainMat, barkMat } from '../engine/materials.js';
import { PANEL, DOOR, panelArt, doorArt, friezeArt, bakeRelief } from '../engine/relief.js';
import { SET, CUES, DOOR_TORCH } from '../timeline.js';

const H = SET.half, B = SET.bay;
const RIB = 0.54; // 문 벽이 늘 데리고 다니는 기둥 아치의 자리(문 앞 54cm)

/* 복도 한 칸(길이 2m): 벽과 바닥과 천장, 그리고 기둥 아치를 따로 만든다 */
function bayGeo(seed) {
  const m = new Mesh3(), a = new Mesh3(), r = rng(seed);
  for (const s of [-1, 1]) {
    const back = s > 0 ? 'X' : 'x', front = -s;
    const run = (y0, y1, face, z0, z1, lens, o = {}) => { // z0>z1 구간을 블록으로 채운다
      let z = z0; while (z > z1 + 0.02) { let l = r.r(...lens); if (z - l < z1 + lens[0] * 0.5) l = z - z1; const d = o.depth || 0.32; const push = r.r(-0.014, 0.014) + (o.push || 0);
        (o.to || m).block([s * (face + d / 2 + push), (y0 + y1) / 2, z - l / 2], [d, y1 - y0 - 0.014, l - 0.016], { rnd: r, skip: back + (o.skip || ''), front, aoK: o.aoK || 22, r: 0.028, res: o.res || 0.16, bump: 0.013, chip: 0.07, breakage: 0.35, moss: o.moss || 0, rot: M4(0, 0, 0, r.r(-0.006, 0.006), r.r(-0.008, 0.008), r.r(-0.008, 0.008)) }); z -= l; }
    };
    run(0, 0.56, H - 0.10, -0.52, -B + 0.0, [0.55, 0.95], { skip: 'y', moss: 0.06 });                // 걸레받이
    run(0, 0.56, H - 0.32, 0.02, -0.52, [0.54, 0.54], { skip: 'y', moss: 0.04, depth: 0.5, to: a });
    { let y = 0.56; while (y < 2.19) { const h = Math.min(2.2 - y, r.r(0.27, 0.42)); const hh = 2.2 - (y + h) < 0.2 ? 2.2 - y : h; run(y, y + hh, H - 0.26, -0.03, -0.46, [0.43, 0.43], { depth: 0.4, to: a }); y += hh; } }   // 기둥
    run(2.2, 2.5, H - 0.345, 0.04, -0.53, [0.57, 0.57], { depth: 0.5, to: a });                              // 기둥머리
    run(2.2, 2.5, H - 0.19, -0.53, -B + 0.04, [0.5, 0.9], { depth: 0.4, aoK: 7 });                    // 처마 돌
    const vx = [1.64, 1.42, 1.20, 0.97, 0.74];
    vx.forEach((x, k) => { const y = 2.5 + 0.3 * k; run(y, y + 0.3, x, -0.48, -B, [0.45, 0.85], { depth: 0.5, aoK: 4.5, skip: 'Y', res: 0.18 }); run(y, y + 0.3, x - 0.10, 0.0, -0.48, [0.48, 0.48], { depth: 0.5, aoK: 4.5, skip: 'Y', res: 0.18, to: a }); });
    // 기둥 속심: 돌 사이 틈으로 뒤쪽 불빛이 비쳐 보이지 않게 막는다
    a.grid(1, 2, (u, v) => [s * (H - 0.225), 0.5 + v * 1.75, -0.09 - u * 0.31], { aux: () => [0.04, 0.5, 0, 0], flip: s > 0 });
    a.grid(1, 2, (u, v) => [s * (H - 0.225 + u * 0.32), 0.5 + v * 1.75, -0.09], { aux: () => [0.04, 0.5, 0, 0], flip: s < 0 });
    // 벽판 뒤를 막는 어두운 면
    m.grid(1, 2, (u, v) => [s * (H + 0.03), 0.3 + v * 2.3, -0.3 - u * 1.9], { aux: () => [0.05, 0.5, 0, 0], flip: s > 0 });
  }
  { let z = 0; while (z > -B + 0.02) { const l = Math.min(z + B, r.r(0.5, 0.8)); m.block([0, 4.12, z - l / 2], [1.7, 0.24, l - 0.02], { rnd: r, skip: 'Y', front: -2, aoK: 9, r: 0.03, res: 0.2 }); z -= l; } }
  // 바닥 판석
  { let z = 0; while (z > -B + 0.02) { let l = r.r(0.52, 0.86); if (z - l < -B + 0.35) l = z + B; let x = -1.74; while (x < 1.72) { let w = r.r(0.62, 1.15); if (x + w > 1.25) w = 1.74 - x; m.block([x + w / 2, -0.08 + r.r(-0.012, 0.008), z - l / 2], [w - 0.022, 0.16, l - 0.022], { rnd: r, skip: 'y', front: 2, aoK: 26, r: 0.022, res: 0.17, bump: 0.012, chip: 0.06, breakage: 0.5, moss: Math.abs(x + w / 2) > 1.0 ? 0.05 : -0.02, rot: M4(0, 0, 0, r.r(-0.008, 0.008), 0, r.r(-0.008, 0.008)) }); x += w; } z -= l; } }
  m.grid(1, 1, (u, v) => [-1.9 + u * 3.8, -0.11, -v * B], { aux: () => [0.05, 0.5, 0.1, 0] });
  return [m.build(), a.build()];
}

/* 기둥 모양만 남긴 그림자용 상자 */
function bayCaster() {
  const m = new Mesh3(); const box = (x0, x1, y0, y1, z0, z1) => m.block([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0)], { res: 0.2, r: 0.01, bump: 0, chip: 0, breakage: 0, rnd: rng(1) });
  for (const s of [-1, 1]) { box(s * (H - 0.26), s * (H + 0.1), 0.5, 2.2, -0.03, -0.46); box(s * (H - 0.345), s * (H + 0.1), 2.2, 2.5, 0.04, -0.53); [1.64, 1.42, 1.20, 0.97, 0.74].forEach((x, k) => box(s * (x - 0.10), s * (x + 0.3), 2.5 + 0.3 * k, 2.8 + 0.3 * k, 0, -0.48)); }
  return m.build();
}

export function buildCorridor(root, torches) {
  const group = new THREE.Group(); root.add(group);
  const door = new THREE.Group(); root.add(door);
  const inMat = stoneMat(-0.17, 0.10, 1.0, 0, true), inMat0 = stoneMat(-0.02, 0.35, 1.0, 0, true), inMat1 = stoneMat(-0.10, 0.2, 1.0, 0, true);
  const geos = [1, 2, 3].map(i => bayGeo(i * 17)), cast = bayCaster();
  const arts = [0, 1, 2, 3].map(k => bakeRelief(panelArt(k), [PANEL.w, PANEL.h], PANEL.depth, { seed: 3 + k * 5, ero: 1 }));
  const plane = reliefGeo(PANEL.w, PANEL.h, 48, 52), bays = []; // 거리에 따라 정밀도를 바꾸면 모양이 튀므로 한 가지만 쓴다
  const mats = {}; const pm = (k, s, near) => mats[k + '|' + s + near] || (mats[k + '|' + s + near] = reliefMat(arts[k], [PANEL.w, PANEL.h], PANEL.depth, near ? -0.06 : -0.20, near ? 0.3 : 0.08, { clip: true, pig: 0.85, uv: s < 0 ? [0, 0, 1, 1] : [1, 0, -1, 1] }));
  const order = [[0, 1], [2, 0], [1, 3], [0, 2], [3, 1], [1, 0], [2, 3], [0, 1], [1, 2], [3, 0], [0, 1], [2, 3], [1, 0]];
  const casters = new THREE.InstancedMesh(cast, inMat, 13);
  for (let k = 0; k < 13; k++) {
    const z = SET.bay0 - B * k, near = k < 2 ? 1 : 0;
    const [b, rib] = [geos[k % 3][0], geos[k < 5 ? k % 3 : 0][1]].map(q => new THREE.Mesh(q, k === 0 ? inMat0 : k < 3 ? inMat1 : inMat)); // 문이 지나가는 다섯째 칸부터는 기둥이 문 쪽 아치와 같은 모양이다
    b.position.z = rib.position.z = z; group.add(b, rib); const own = [b]; bays.push({ z, own, rib });
    for (const s of [-1, 1]) { const p = new THREE.Mesh(plane, pm(order[k][s < 0 ? 0 : 1], s, near)); p.position.set(s * (H + 0.012), 0.58 + PANEL.h / 2 + 0.02, z - 0.48 - PANEL.w / 2 - 0.03); p.rotation.y = -s * Math.PI / 2; group.add(p); own.push(p); }
    casters.setMatrixAt(k, M4(0, 0, z));
  }
  const holder = new THREE.Group(); holder.add(casters); casters.visible = false; group.add(holder); torches.caster(casters, { zone: 'c' });
  const lamps = CUES.map((c, i) => torches.add({ group, p: [c.side * (H - 0.26 - 0.235), 1.86, c.z - 0.0], axis: [-c.side, 0], cue: c.at, power: 1, sway: 0.08, seed: i * 2.3 + 1 }));

  /* ---- 돌문: 이 그룹 전체가 복도를 따라 움직인다. z=0 이 문 벽의 앞면 */
  // 문은 복도와 똑같은 기둥 아치를 앞세우고 물러난다. 기둥 자리를 지날 때 둘이 정확히 겹치므로, 새 기둥은 벽에서 튀어나오지 않고 이 아치에서 갈라져 나온다
  { const mt = stoneMat(-0.17, 0.10, 1.0, 0), k = new THREE.Mesh(geos[0][1], mt), c = new THREE.Mesh(cast, mt); k.position.z = c.position.z = RIB; c.visible = false; door.add(k, c); torches.caster(c, { zone: 'c' }); }
  const dm = new Mesh3(), r = rng(71), dcast = new Mesh3();
  const blk = (x0, x1, y0, y1, z0, z1, o = {}) => dm.block([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0 - 0.014, y1 - y0 - 0.014, z1 - z0], { rnd: r, front: 3, aoK: 8, r: 0.03, res: 0.13, bump: 0.012, chip: 0.07, breakage: 0.4, skip: 'z', ...o });
  for (const s of [-1, 1]) {
    let y = 0; for (const h of [0.62, 0.66, 0.60, 0.67]) { const a = s * 0.87, b = s * 1.25; blk(Math.min(a, b), Math.max(a, b), y, y + h, -0.92, 0.22); y += h; }
    y = 0; for (const h of [0.5, 0.45, 0.55, 0.5, 0.5, 0.55, 0.6]) { const a = s * 1.25, b = s * 2.0; blk(Math.min(a, b), Math.max(a, b), y, y + h, -0.3, r.r(-0.02, 0.02)); y += h; }
  }
  blk(-1.3, 1.3, 2.55, 3.02, -0.92, 0.24, { breakage: 1, breakSize: 1.2 });
  { let y = 3.02; for (const h of [0.5, 0.5]) { let x = -2; while (x < 2) { const w = Math.min(2 - x, r.r(0.6, 1)); blk(x, x + w, y, y + h, -0.3, r.r(-0.02, 0.02)); x += w; } y += h; } }
  dm.block([0, -0.09, -0.35], [2.4, 0.18, 1.16], { rnd: r, front: 2, aoK: 12, r: 0.03, res: 0.16, skip: 'y' });
  const dmat = stoneMat(-0.16, 0.06, 0.0, 0), dmesh = new THREE.Mesh(dm.build(), dmat); door.add(dmesh); torches.caster(dmesh, { zone: 'ch' });
  const frieze = bakeRelief(friezeArt(1600, 250, 21, true), [2.4, 0.375], 0.035, { seed: 9, ra: 0.012, rb: 0.007, ero: 0.8 });
  const fz = new THREE.Mesh(reliefGeo(2.4, 0.375, 150, 22), reliefMat(frieze, [2.4, 0.375], 0.035, -0.18, 0.05, { pig: 0.9 })); fz.position.set(0, 2.785, 0.243); door.add(fz);
  const art = bakeRelief(doorArt(), [DOOR.w, DOOR.h], DOOR.depth, { seed: 31, ra: 0.020, rb: 0.012, ero: 0.75 });
  const leaves = [], leaf = reliefGeo(0.848, 2.5, 60, 160);
  for (const s of [-1, 1]) {
    const hinge = new THREE.Group(); hinge.position.set(s * 0.862, 0, -0.10); door.add(hinge);
    const rel = new THREE.Mesh(leaf, reliefMat(art, [0.848, 2.5], DOOR.depth, -0.24, 0.03, { uv: s < 0 ? [0, 0, 0.5, 1] : [0.5, 0, 0.5, 1], tint: 1.06, pig: 0.9 })); rel.position.set(-s * 0.428, 1.262, 0); hinge.add(rel);
    const bm = new Mesh3(); bm.block([-s * 0.428, 1.262, -0.115], [0.846, 2.5, 0.22], { rnd: r, res: 0.2, r: 0.014, bump: 0.008, chip: 0.03, breakage: 0, skip: 'Z' }); const body = new THREE.Mesh(bm.build(), dmat); hinge.add(body); torches.caster(body, { zone: 'ch' });
    leaves.push({ hinge, s });
  }
  // 문 양쪽의 불그릇: 낮은 자리에서 부조를 아래위로 훑어 올린다
  {
    const pm2 = new Mesh3(), bm = new Mesh3();
    for (const s of [-1, 1]) {
      pm2.block([s * 1.27, 0.07, 0.43], [0.42, 0.14, 0.42], { rnd: r, res: 0.1, r: 0.02, front: 2, aoK: 3, skip: 'y', breakage: 0.8 });
      pm2.block([s * 1.27, 0.40, 0.43], [0.31, 0.54, 0.31], { rnd: r, res: 0.1, r: 0.022, skip: 'yY', breakage: 0.7, ground: 0.25 });
      pm2.block([s * 1.27, 0.725, 0.43], [0.38, 0.11, 0.38], { rnd: r, res: 0.1, r: 0.02, breakage: 0.8 });
      bm.lathe([[0, 0.0], [0.11, 0.0], [0.115, 0.02], [0.07, 0.05], [0.08, 0.075], [0.155, 0.12], [0.195, 0.185], [0.200, 0.195], [0.186, 0.198], [0.165, 0.160], [0, 0.145]], { seg: 28, sub: 2, rough: 0.006, c: [s * 1.27, 0.78, 0.43] });
    }
    const a = new THREE.Mesh(pm2.build(), dmat), b = new THREE.Mesh(bm.build(), plainMat({ color: [0.22, 0.135, 0.06], rough: 0.42, metal: 0.85, side: THREE.DoubleSide })); door.add(a, b); torches.caster(a, { zone: 'ch' }); torches.caster(b, { zone: 'ch' });
    for (const s of [-1, 1]) torches.add({ group: door, p: [s * 1.27, 0.93, 0.43], axis: [0, 1], cue: DOOR_TORCH[s < 0 ? 0 : 1], power: 1.0, scale: 1.15, bowl: true, prio: true, seed: 31 + s * 4 });
  }
  /* 천장 틈으로 내려온 뿌리: 횃불 앞에서 흔들리며 부조 위로 그림자를 움직인다 */
  {
    const m = new Mesh3(), q = rng(404);
    const strand = (q, x, z, len, rad, twigs, loose = 0.85) => {
      const sd = q() * 90, pts = [], N = 22, tn = q();
      for (let j = 0; j <= N; j++) { const f = j / N, a = Math.min(1, f * 4); pts.push([x + fbm3(sd, f * len * 2.6, 1, 3) * 0.15 * a, 2.58 - f * len, z + fbm3(sd, f * len * 2.6, 7, 3) * 0.34 * a]); }
      m.tube(pts, f => rad * (1 - 0.72 * f), { seg: 5, rough: 0.28, seed: sd, tone: tn, flex: f => loose * f * f });
      for (let b = 0; b < twigs; b++) { // 잔뿌리
        const j0 = 5 + Math.floor(q() * 13), p0 = pts[j0], a = q() * 6.283, L = q.r(0.08, 0.28), tw = []; for (let j = 0; j <= 6; j++) { const f = j / 6; tw.push([p0[0] + Math.cos(a) * 0.10 * L * 4 * f * (1 - 0.4 * f), p0[1] - L * f * (0.35 + 0.65 * f), p0[2] + Math.sin(a) * 0.14 * L * 4 * f * (1 - 0.4 * f)]); }
        const f0 = j0 / N; m.tube(tw, f => rad * 0.42 * (1 - 0.7 * f), { seg: 4, tone: tn, flex: f => loose * (f0 + f * 0.12) ** 2 });
      }
    };
    for (let k = 0; k < 9; k++) for (const s of [-1, 1]) {
      const z0 = SET.bay0 - B * k, n = k < 2 ? 6 : k < 5 ? 4 : 3, c = q.r(0.8, 1.7);
      for (let i = 0; i < n; i++) { const z = z0 - Math.min(1.94, Math.max(0.56, c + q.r(-0.30, 0.30))), x = s * (H - q.r(0.14, 0.32)), len = 0.25 + 1.25 * Math.pow(q(), 1.3), rad = 0.0035 + 0.010 * Math.pow(q(), 2); strand(q, x, z, len, rad, 3); }
    }
    // 횃불 곁에 늘어진 굵은 뿌리: 불빛을 가려 부조 한가운데로 그림자를 크게 던진다
    const w = rng(808);
    for (let i = 0; i < 5; i++) for (const e of [1, -1]) {
      if ((i === 0 && e > 0) || (i === 4 && e < 0)) continue; // 입구 바깥과 돌문 벽에는 부조판이 없다
      strand(w, CUES[i].side * (H - w.r(0.24, 0.29)), CUES[i].z + e * w.r(0.40, 0.48), w.r(1.15, 1.5), w.r(0.010, 0.014), 5, 1.4);
    }
    const k = new THREE.Mesh(m.build(), barkMat(-0.06, { color: [0.15, 0.115, 0.075], clip: true })); group.add(k); torches.caster(k, { zone: 'c', flex: true });
  }
  void dcast;
  return { group, door, leaves, arts, set(st) { group.position.z = st.corridorZ; for (const b of bays) { const z = b.z + st.corridorZ, v = z > st.doorZ - 0.2; for (const o of b.own) o.visible = v; b.rib.visible = z >= st.doorZ + RIB; }
    for (const l of lamps) if (l.cue > 7.5) l.obj.visible = st.t >= l.cue; // 늘어난 칸의 횃대는 불이 붙을 때 함께 나타난다
    door.position.z = st.doorZ; for (const l of leaves) l.hinge.rotation.y = -l.s * st.open * 1.42; } };
}
