// 동전 더미를 강체 물리(Rapier)로 떨어뜨려 쌓고, 멈춘 자세만 저장한다.
// 준비: npm i --no-save @dimforge/rapier3d-compat@0.21.0
// 실행: node tools/coins.mjs [출력 파일]
import fs from 'node:fs'; import RAPIER from '@dimforge/rapier3d-compat'; import { heapGeometry, heapH, stepY } from '../src/world/heap.js'; import { L } from '../src/layout.js'; import { rng } from '../src/lib/rng.js'; import { VESSELS } from '../src/world/vessels.js';
await RAPIER.init(); const W = new RAPIER.World({ x: 0, y: -9.81, z: 0 }); W.timestep = 1 / 120; W.integrationParameters.numSolverIterations = 6;
const g = heapGeometry(); W.createCollider(RAPIER.ColliderDesc.trimesh(new Float32Array(g.attributes.position.array), new Uint32Array(g.index.array)).setFriction(0.9));
const I = L.isl; for (const [r, y] of [[I.R, -1.34], [I.R - 0.55, -1.10], [I.R - 1.08, I.top]]) W.createCollider(RAPIER.ColliderDesc.cylinder(0.5, r).setTranslation(I.x, y - 0.5, I.z).setFriction(0.8));
W.createCollider(RAPIER.ColliderDesc.cuboid(12, 0.5, 12).setTranslation(0, -3.1, -30));
const M = L.mask, az = M.z - 0.12; W.createCollider(RAPIER.ColliderDesc.cuboid(1.02, 0.14, 0.72).setTranslation(0, I.top + 0.14, az)); W.createCollider(RAPIER.ColliderDesc.cuboid(0.84, 0.30, 0.54).setTranslation(0, I.top + 0.58, az)); W.createCollider(RAPIER.ColliderDesc.cuboid(0.98, 0.11, 0.68).setTranslation(0, I.top + 0.99, az));
W.createCollider(RAPIER.ColliderDesc.cuboid(0.52, 0.45, 0.10).setTranslation(0, I.top + 1.5, M.z - 0.02)); // 가면 아래쪽
for (const v of VESSELS) { const q = v.q; W.createCollider(RAPIER.ColliderDesc.cylinder(v.h * v.s * 0.5, v.r * v.s * 0.82).setTranslation(v.p[0] + v.c[0], v.p[1] + v.c[1], v.p[2] + v.c[2]).setRotation({ x: q[0], y: q[1], z: q[2], w: q[3] })); }
const R = rng(77); const N = 6200, CR = 0.037, CH = 0.0042; const bodies = []; let made = 0;
const spawn = () => { // 앞쪽(카메라 쪽)에 더 많이
  for (let k = 0; k < 40; k++) { const a = R() * Math.PI * 2, r = Math.sqrt(R()) * 3.25; const x = I.x + Math.cos(a) * r, z = I.z + Math.sin(a) * r; const h = heapH(x, z), s = stepY(r); const front = z > I.z - 1.0 ? 1 : 0.35; const cover = h > s - 0.03 ? 1 : 0.16; if (R() < front * cover) { const top = Math.max(h, s); const onAltar = Math.abs(x) < 1 && Math.abs(z - az) < 0.7; return [x, (onAltar ? I.top + 1.15 : top) + 0.12 + R() * 0.35, z]; } } return null; };
for (let step = 0; step < 3000; step++) {
  if (made < N && step % 3 === 0) for (let i = 0; i < 14 && made < N; i++) { const p = spawn(); if (!p) continue; const b = W.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(...p).setRotation((() => { const q = [R() - 0.5, R() - 0.5, R() - 0.5, R() * 2]; const l = Math.hypot(...q); return { x: q[0] / l, y: q[1] / l, z: q[2] / l, w: q[3] / l }; })()).setLinearDamping(0.25).setAngularDamping(0.9)); W.createCollider(RAPIER.ColliderDesc.cylinder(CH, CR).setFriction(0.55).setRestitution(0.05).setDensity(8), b); bodies.push(b); made++; }
  W.step(); if (step % 500 === 0) console.log(step, made);
}
const out = []; for (const b of bodies) { const t = b.translation(), q = b.rotation(); if (t.y < -2.55 || t.y > 1.5 || Math.hypot(t.x, t.z + 30) > 9) continue; out.push([t.x, t.y, t.z, q.x, q.y, q.z, q.w]); }
// 카메라에서 가까운 순으로 정렬해 낮은 품질에서는 앞부분만 쓴다
out.sort((a, b) => (a[2] < b[2] ? 1 : -1)); const buf = Buffer.alloc(4 + out.length * 12); buf.writeUInt32LE(out.length); const k = (v, a, b) => Math.round(((v - a) / (b - a)) * 65535);
out.forEach((o, i) => { const p = 4 + i * 12; buf.writeUInt16LE(k(o[0], -6, 6), p); buf.writeUInt16LE(k(o[1], -3, 3), p + 2); buf.writeUInt16LE(k(o[2], -39, -27), p + 4); for (let c = 0; c < 4; c++) buf.writeInt8(Math.round(o[3 + c] * 127), p + 6 + c); buf.writeUInt16LE(Math.floor(R() * 65535), p + 10); });
fs.writeFileSync(process.argv[2] ?? 'dist/assets/coins.bin', buf); console.log('coins', out.length, buf.length);
