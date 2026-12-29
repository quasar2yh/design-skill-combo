// 용 한 마리: 메시, 날개막, 눈알과 눈꺼풀, 그림자용 복제, 쌓인 눈 계산
import { Bone, BufferAttribute, BufferGeometry, DynamicDrawUsage, Group, Matrix4, Mesh, Skeleton, SkinnedMesh, SphereGeometry, Vector3 } from 'three';
import { loadDragonGeometry } from './load.js';
import { Rig } from './rig.js';
import { Membrane } from './membrane.js';
import { SHED, act, ground } from './acting.js';
import { BONE } from './skeleton.js';
import { D2R, clamp, mix, smooth } from '../util.js';
import { U } from '../gfx/common.js';
import { depthMaterial, dragonMaterial, dragonUniforms, eyeMaterial, eyeUniforms, membraneMaterial } from '../gfx/surface.js';

const OCC = [['pelvis', 0, 5.4, -3.6, 1.9], ['spine1', 0, 5.6, -0.6, 1.9], ['chest', 0, 5.3, 2.9, 2.3], ['neck0', 0, 6.2, 5.2, 1.3], ['neck2', 0, 6.4, 7.4, 1.05], ['neck5', 0, 6.7, 10.2, 0.9], ['neck8', 0, 6.9, 12.8, 0.8], ['head', 0, 6.8, 15.0, 1.0], ['head', 0, 6.7, 17.0, 0.62],
  ['tail0', 0, 5.5, -5.6, 1.15], ['tail3', 0, 5.5, -9.0, 0.85], ['tail6', 0, 5.5, -13.0, 0.6], ['tail9', 0, 5.5, -17.2, 0.36], ['tail12', 0, 5.5, -21.2, 0.2], ['armL3', 1.95, 0.4, 3.8, 0.75], ['armR3', -1.95, 0.4, 3.8, 0.75], ['legL3', 2.05, 0.4, -3.0, 0.85], ['legR3', -2.05, 0.4, -3.0, 0.85]];

// 눈꺼풀 한 장 (눈 로컬: +X 콧등 쪽, +Y 위, +Z 바깥). j=0,1 은 두께가 있는 가장자리
const LI = 40, LJ = 26;
function lidPoint(upper, open, i, j, R, out) {
  const f = (i / LI) * 2 - 1, c = Math.pow(Math.max(Math.cos(f * Math.PI * 0.5), 0), 0.72);
  const closed = -9 * c - 4 * f, up = 34 * c - 7 * f, lo = -27 * c - 7 * f;
  const m = upper ? mix(closed, up, open) : mix(closed - 0.4, lo, open * 0.92);
  const s = Math.max(j - 1, 0) / (LJ - 1), th = mix(m, upper ? 104 : -98, Math.pow(s, 1.12)) * D2R, ph = f * 84 * D2R;
  const crease = 0.016 * Math.sin((upper ? 1 : 0.8) * s * 26 + f * 1.5) * smooth(0.04, 0.2, s) * (1 - smooth(0.6, 0.9, s));
  const r = R * (j === 0 ? 0.985 : 1.055 + 0.030 * Math.exp(-((s / 0.07) ** 2)) + 0.42 * smooth(0.34, 1, s) * smooth(0, 0.3, s) + 0.20 * smooth(0.72, 1.0, Math.abs(f)) + crease);
  return out.set(Math.sin(ph) * Math.cos(th) * r, Math.sin(th) * r, Math.cos(ph) * Math.cos(th) * r);
}

class Lids {
  constructor(eyeMats, R) {
    this.eyeMats = eyeMats; this.R = R; this.open = -1;
    const per = (LI + 1) * (LJ + 1), n = per * 4; this.per = per;
    this.pos = new Float32Array(n * 3); this.nor = new Float32Array(n * 3);
    const rest = new Float32Array(n * 3), m0 = new Float32Array(n * 4), m1 = new Float32Array(n * 4), sl = new Float32Array(n), idx = [];
    for (let k = 0; k < 4; k++) for (let i = 0; i <= LI; i++) for (let j = 0; j <= LJ; j++) {
      const id = k * per + i * (LJ + 1) + j, s = Math.max(j - 1, 0) / (LJ - 1);
      m0.set([0, 0, mix(0.55, 0.95, smooth(0, 0.18, s)) * mix(1, 0.45, smooth(0.6, 1, s)) * mix(1, 0.6, smooth(0.75, 1, Math.abs((i / LI) * 2 - 1))), 1], id * 4); m1.set([0, 0, s, i / LI + k], id * 4); sl[id] = 0;
      if (i < LI && j < LJ) { const a = id, b = id + 1, c = id + LJ + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    }
    this.geometry = new BufferGeometry();
    this.pa = new BufferAttribute(this.pos, 3).setUsage(DynamicDrawUsage); this.na = new BufferAttribute(this.nor, 3).setUsage(DynamicDrawUsage);
    this.geometry.setAttribute('position', this.pa); this.geometry.setAttribute('normal', this.na); this.geometry.setIndex(idx);
    this.set(0); rest.set(this.pos);
    this.geometry.setAttribute('aRestP', new BufferAttribute(rest, 3)); this.geometry.setAttribute('aMask0', new BufferAttribute(m0, 4)); this.geometry.setAttribute('aMask1', new BufferAttribute(m1, 4)); this.geometry.setAttribute('aSleep', new BufferAttribute(sl, 1));
  }
  set(open) {
    if (Math.abs(open - this.open) < 1e-4) return; this.open = open;
    const p = new Vector3(), a = new Vector3(), b = new Vector3(), n = new Vector3(), v = this.pos, W = LJ + 1;
    for (let k = 0; k < 4; k++) {
      const M = this.eyeMats[k >> 1], upper = k % 2 === 0, o = k * this.per;
      for (let i = 0; i <= LI; i++) for (let j = 0; j <= LJ; j++) lidPoint(upper, open, i, j, this.R, p).applyMatrix4(M).toArray(v, (o + i * W + j) * 3);
      const ctr = p.set(0, 0, 0).applyMatrix4(M).clone();
      for (let i = 0; i <= LI; i++) for (let j = 0; j <= LJ; j++) {
        const id = o + i * W + j, g = (x, y) => (o + clamp(x, 0, LI) * W + clamp(y, 0, LJ)) * 3;
        a.fromArray(v, g(i + 1, j)).sub(b.fromArray(v, g(i - 1, j))); n.fromArray(v, g(i, j + 1)).sub(b.fromArray(v, g(i, j - 1)));
        n.crossVectors(a, n).normalize(); b.fromArray(v, id * 3).sub(ctr); if (n.dot(b) < 0) n.negate(); n.toArray(this.nor, id * 3);
      }
    }
    this.pa.needsUpdate = true; this.na.needsUpdate = true;
  }
}

export class Dragon {
  static async load(tex, q) { const { geometry, info } = await loadDragonGeometry(); return new Dragon(geometry, info, tex, q); }
  constructor(geometry, info, tex, q) {
    this.rig = new Rig(ground); this.group = new Group(); this.shadows = new Group();
    const n = this.rig.D.length, sk = new Skeleton(Array.from({ length: n }, () => new Bone()), Array.from({ length: n }, () => new Matrix4()));
    sk.update = () => {}; sk.computeBoneTexture(); this.skeleton = sk;
    this.membrane = new Membrane();
    this.info = info; this.geometry = geometry;
    this.prepareSnow();
    this.body = new SkinnedMesh(geometry, dragonMaterial(tex, q)); this.body.bind(sk, new Matrix4()); this.body.frustumCulled = false; this.group.add(this.body);
    this.wings = new Mesh(this.membrane.geometry, membraneMaterial(tex, q)); this.wings.frustumCulled = false; this.wings.renderOrder = 2; this.group.add(this.wings);
    // 눈알: 살짝 앞을 보는 바깥 방향
    this.eyeRest = [1, -1].map((s) => {
      const z = new Vector3(0.90 * s, 0.04, 0.43).normalize(), x = new Vector3(0, 0, 1).addScaledVector(z, -z.z).normalize(), y = new Vector3().crossVectors(z, x); if (y.y < 0) y.negate();
      const m = new Matrix4().makeBasis(x, y, z); m.setPosition(info.eye[0] * s, info.eye[1], info.eye[2]); return m;
    });
    const eg = new SphereGeometry(info.eyeR, 40, 28), em = eyeMaterial(tex, q);
    this.eyes = this.eyeRest.map(() => { const e = new Mesh(eg, em); e.matrixAutoUpdate = false; e.frustumCulled = false; this.group.add(e); return e; });
    this.lids = new Lids(this.eyeRest, info.eyeR);
    this.lidMesh = new Mesh(this.lids.geometry, dragonMaterial(tex, q, true)); this.lidMesh.matrixAutoUpdate = false; this.lidMesh.frustumCulled = false; this.lidMesh.material.side = 2; this.group.add(this.lidMesh);
    // 그림자 지도에는 같은 지오메트리를 단순 재질로 그린다
    const sb = new SkinnedMesh(geometry, depthMaterial(true)); sb.bind(sk, new Matrix4()); sb.frustumCulled = false; this.shadows.add(sb);
    const sw = new Mesh(this.membrane.geometry, depthMaterial(false)); sw.frustumCulled = false; this.shadows.add(sw);
    this.headPos = new Vector3(); this.eyePos = new Vector3(); this.chestPos = new Vector3(); this.mouthPos = new Vector3(); this.mouthDir = new Vector3(); this.nostrils = [new Vector3(), new Vector3()];
  }

  // 잠든 자세에서 하늘을 향해 드러난 면에만 눈이 쌓인다
  prepareSnow() {
    const a = act(0); this.rig.solve(a.pose); this.membrane.compute(this.rig.D, { ...a.membrane, ground });
    const g = this.geometry, P = g.attributes.position, N = g.attributes.normal, I = g.attributes.skinIndex, W = g.attributes.skinWeight, n = P.count, D = this.rig.D;
    const wp = new Float32Array(n * 3), up = new Float32Array(n), v = new Vector3(), s = new Vector3(), C = 0.4, G = 100, top = new Float32Array(G * G).fill(-99);
    const cell = (x, z) => clamp(Math.floor(x / C + G / 2), 0, G - 1) + G * clamp(Math.floor(z / C + G / 2), 0, G - 1);
    for (let i = 0; i < n; i++) {
      s.set(0, 0, 0); let ny = 0;
      for (let k = 0; k < 4; k++) { const w = W.getComponent(i, k); if (!w) continue; const M = D[I.getComponent(i, k)], e = M.elements; v.fromBufferAttribute(P, i).applyMatrix4(M); s.addScaledVector(v, w); ny += w * (e[1] * N.getX(i) + e[5] * N.getY(i) + e[9] * N.getZ(i)); }
      s.toArray(wp, i * 3); up[i] = ny; const c = cell(s.x, s.z); if (s.y > top[c]) top[c] = s.y;
    }
    const mp = this.membrane.pos, mn = this.membrane.nor, m = mp.length / 3;
    for (let i = 0; i < m; i++) { const c = cell(mp[i * 3], mp[i * 3 + 2]); if (mp[i * 3 + 1] > top[c]) top[c] = mp[i * 3 + 1]; }
    const sl = new Float32Array(n), eye = new Vector3(...this.info.eye), M0 = g.attributes.aMask0;
    for (let i = 0; i < n; i++) {
      const y = wp[i * 3 + 1], open = smooth(1.0, 0.45, top[cell(wp[i * 3], wp[i * 3 + 2])] - y);
      v.fromBufferAttribute(P, i); v.x = Math.abs(v.x); const near = smooth(0.50, 1.0, v.distanceTo(eye));
      const hd = smooth(12.8, 14.2, v.z); sl[i] = smooth(mix(0.10, 0.42, hd), mix(0.80, 0.98, hd), up[i]) * open * mix(0.10, 1, near) * (M0.getX(i) > 0.4 ? 0.72 : 1);
    }
    // 메시를 따라 몇 번 번지게 해 눈 덩이의 가장자리를 부드럽게 하고 외톨이 조각을 없앤다
    const ix = g.index.array, acc = new Float32Array(n), cnt = new Uint16Array(n);
    const hv = this.info.parts.half.verts, mid = []; for (let i = 0; i < hv; i++) if (P.getX(i) < 1e-3) mid.push(i); // 좌우 반쪽이 만나는 정점
    for (let it = 0; it < 14; it++) { // 머리는 삼각형이 잘아 더 여러 번 번져야 같은 폭이 된다
      acc.fill(0); cnt.fill(0);
      for (let k = 0; k < ix.length; k += 3) { const a0 = ix[k], b0 = ix[k + 1], c0 = ix[k + 2], s0 = sl[a0] + sl[b0] + sl[c0]; acc[a0] += s0; acc[b0] += s0; acc[c0] += s0; cnt[a0] += 3; cnt[b0] += 3; cnt[c0] += 3; }
      for (let i = 0; i < n; i++) if (cnt[i] && (it < 4 || P.getZ(i) > 13.2)) sl[i] = mix(sl[i], acc[i] / cnt[i], 0.85);
      for (const i of mid) sl[i] = sl[i + hv] = (sl[i] + sl[i + hv]) / 2;
    }
    g.setAttribute('aSleep', new BufferAttribute(sl, 1));
    const ms = new Float32Array(m);
    for (let i = 0; i < m; i++) ms[i] = smooth(0.25, 0.85, Math.abs(mn[i * 3 + 1])) * smooth(1.0, 0.4, top[cell(mp[i * 3], mp[i * 3 + 2])] - mp[i * 3 + 1]);
    this.membrane.geometry.setAttribute('aSleep', new BufferAttribute(ms, 1));
    this.sleepWorld = wp; this.sleepAmount = sl;
  }

  // 시각 t 의 뼈 행렬 (입자 준비용)
  probe(t) { this.rig.solve(act(t).pose); return this.rig.D; }

  // 특정 시점의 표면 점 하나 (입자 방출용)
  skinPoint(i, D, out) {
    const g = this.geometry, P = g.attributes.position, I = g.attributes.skinIndex, W = g.attributes.skinWeight, v = this._v || (this._v = new Vector3()); out.set(0, 0, 0);
    for (let k = 0; k < 4; k++) { const w = W.getComponent(i, k); if (w) out.addScaledVector(v.fromBufferAttribute(P, i).applyMatrix4(D[I.getComponent(i, k)]), w); }
    return out;
  }

  update(t) {
    const a = act(t), D = this.rig.D; this.state = a;
    this.rig.solve(a.pose); this.skeleton.boneMatrices.set(this.rig.data); this.skeleton.boneTexture.needsUpdate = true;
    this.membrane.compute(D, { ...a.membrane, ground: t < 15 ? ground : null });
    const H = D[BONE.head];
    this.eyes.forEach((e, i) => { e.matrix.multiplyMatrices(H, this.eyeRest[i]); e.matrixWorldNeedsUpdate = true; });
    this.lids.set(clamp(a.eye.open)); this.lidMesh.matrix.copy(H); this.lidMesh.matrixWorldNeedsUpdate = true;
    eyeUniforms.uPupil.value = a.eye.pupil; eyeUniforms.uGaze.value = [a.eye.lookX, a.eye.lookY]; eyeUniforms.uHaw.value = a.eye.haw; eyeUniforms.uOpen.value = clamp(a.eye.open * 1.3); eyeUniforms.uGlowE.value = a.eye.glow ?? 0.16;
    dragonUniforms.uShed.value = smooth(SHED[0], SHED[1], t); dragonUniforms.uFrost.value = 1 - smooth(5.0, 9.6, t); dragonUniforms.uJaw.value = smooth(3, 16, a.pose.jaw); dragonUniforms.uFire.value = a.roar;
    OCC.forEach(([b, x, y, z, r], i) => { const o = U.uOcc.value[i], v = this.headPos.set(x, y, z).applyMatrix4(D[BONE[b]]); o.set(v.x, v.y, v.z, r); });
    this.headPos.set(0, 7.1, 15.8).applyMatrix4(H); this.eyePos.set(-this.info.eye[0], this.info.eye[1], this.info.eye[2]).applyMatrix4(H); this.chestPos.set(0, 6, 1.6).applyMatrix4(D[BONE.chest]);
    this.mouthPos.set(0, 6.72, 17.7).applyMatrix4(H); this.mouthDir.set(0, -0.12, 1).transformDirection(H);
    this.nostrils.forEach((v, i) => v.set(i ? -0.40 : 0.40, 7.28, 17.95).applyMatrix4(H));
    return a;
  }
}
