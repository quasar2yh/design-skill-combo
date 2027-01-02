import * as THREE from 'three';
import { U, R, bakeMats, runBakes, fsObject } from '../engine/core.js';
import { bakeShared, bakeGobos } from '../engine/bake.js';
import { Post } from '../engine/post.js';
import { Torches } from './torches.js';
import { buildCorridor } from './corridor.js';
import { buildHall, makeRocks, BEAM_DIR } from './hall.js';
import { buildTreasure } from './treasure.js';
import { Dust } from './dust.js';
import { bakeLeaves } from './foliage.js';
import { buildJungle, SUN_DIR } from './jungle.js';
import { sample, SET, sstep, lerp, TREASURE } from '../timeline.js';

// 밀림 안개의 색(해를 등진 쪽, 해를 향한 쪽)
const FOG0 = [0.285, 0.380, 0.295], FOG1 = [0.90, 0.95, 0.665];

/* 세트 전체. setup(t)가 그 시각의 카메라, 조명, 문, 불꽃을 정하고 frame(t)가 한 장을 그린다 */
export class World {
  constructor() {
    this.cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.04, 80);
    this.scene = new THREE.Scene();
    this.Q = { msaa: 4, ao: true, dof: true, shadows: 6 };
  }

  /* 단계마다 화면에 숨 돌릴 틈을 주면서 짓는다 */
  async build(step) {
    const { scene } = this;
    await step(0.04);
    bakeShared(); this.gobo = bakeGobos(); U.tGobo.value = this.gobo.canopy;
    const d = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter;
    const r = new THREE.WebGLRenderTarget(4, 4, { depthTexture: d }); R.gl.setRenderTarget(r); R.gl.clear(true, true, false); U.tSunSh.value = d;
    this.torches = new Torches(); this.torches.cam = this.cam;
    await step(0.12);
    this.corridor = buildCorridor(scene, this.torches);
    await step(0.34);
    const rocks = makeRocks(); this.hall = buildHall(scene, this.torches, rocks, this.corridor.arts);
    await step(0.50);
    this.treasure = buildTreasure(this.hall, this.torches); this.hall.bakeSun(); this.holeGobo = this.hall.gobo();
    await step(0.62);
    const leaves = bakeLeaves();
    await step(0.68);
    this.jungle = buildJungle(scene, leaves, this.corridor.arts, rocks, true);
    this.torches.build(); this.post = new Post(); this.dust = new Dust();
    await step(0.78);
  }

  /* 셰이더를 한꺼번에 번역하고(드라이버가 지원하면 여러 스레드에서) 텍스처를 굽는다 */
  async compile() {
    const gl = R.gl, holder = new THREE.Scene(), geo = fsObject.mesh.geometry; // 실제로 그릴 도형과 같아야 번역해 둔 것을 그대로 쓴다
    for (const m of [...bakeMats(), ...this.post.passes().map(p => p.mat)]) holder.add(new THREE.Mesh(geo, m));
    gl.setRenderTarget(this.post.t.main);
    const jobs = [this.scene, this.torches.casters, this.torches.fx, this.dust.scene, holder].map(s => gl.compileAsync(s, this.cam));
    for (const m of this.dust.mats) { const s = new THREE.Scene(); s.add(new THREE.Mesh(this.dust.geo, m)); jobs.push(gl.compileAsync(s, this.cam)); }
    await Promise.all(jobs); runBakes(); this.jungle.bakeSun();
  }
  // 금에 비칠 홀의 모습을 한 번 담는다
  reflect() { this.setup(18); U.uCam.value.set(TREASURE[0], TREASURE[1] + 0.12, TREASURE[2]); this.treasure.capture(this.scene); }

  setup(t) {
    const { cam, corridor, hall, jungle, torches, post, gobo, holeGobo: hg, Q } = this, s = sample(t);
    U.uT.value = t;
    cam.position.set(...s.p); cam.up.set(0, 1, 0); cam.lookAt(V.set(...s.aim)); cam.rotateY(s.shake.yaw); cam.rotateX(s.shake.pitch); cam.rotateZ(s.shake.roll);
    cam.fov = 2 * Math.atan(Math.tan(s.fov * Math.PI / 360) * 9 / 16) * 180 / Math.PI; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    U.uCam.value.copy(cam.position); U.uDoorZ.value = s.doorZ;
    corridor.set(s);
    U.uPortal.value.set(0.862 * (1 - Math.cos(s.open * 1.42)), 0, 0, sstep(0.001, 0.02, s.open));

    /* 홀: 천장 구멍의 빛기둥 */
    const inHall = t > 11.4, hz = s.doorZ - SET.doorZ;
    hall.group.visible = inHall; hall.group.position.z = hz; corridor.group.visible = t < 15;
    if (inHall) {
      const I = 10.5 * s.beam; U.uSunDir.value.copy(BEAM_DIR); U.uSunCol.value.setRGB(0.78 * I, 0.92 * I, 1.06 * I);
      U.tGobo.value = gobo.hole; U.uGoboX.value.set(hg.x[0], hg.x[1], hg.x[2], hg.x[3] - hg.x[2] * hz); U.uGoboY.value.set(hg.y[0], hg.y[1], hg.y[2], hg.y[3] - hg.y[2] * hz);
      U.tSunSh.value = hall.sun.tex; U.uSunMat.value.copy(hall.sun.mat).multiply(OFF.makeTranslation(0, 0, -hz));
      U.uBounce.value.set(TREASURE[0], TREASURE[1] + 0.1, TREASURE[2] + hz, 2.3 * s.beam); U.uBounceCol.value.setRGB(0.55, 0.72, 0.92);
    } else { U.uSunCol.value.setRGB(0, 0, 0); U.uBounce.value.w = 0; }
    { const k = sstep(10.2, 11.8, t); U.uInAmb.value.setRGB(lerp(0.014, 0.008, k), lerp(0.029, 0.013, k), lerp(0.047, 0.021, k)); } // 홀로 갈수록 바탕이 어두워진다

    /* 밀림: 숲 지붕 사이로 새는 해 */
    const out = t < 7, day = 1 - sstep(4.2, 6.2, t); U.uSunIn.value = out ? -0.75 : -1e3;
    jungle.set(t); U.uPush.value.set(s.p[0], s.p[1], s.p[2] - 0.22, 0.95);
    if (out) {
      const I = 26 * day, j = jungle.gobo, dr = 0.006 * Math.sin(t * 0.7); U.uSunDir.value.copy(SUN_DIR); U.uSunCol.value.setRGB(1.0 * I, 0.93 * I, 0.66 * I);
      U.tGobo.value = gobo.canopy; U.uGoboX.value.set(j.x[0], j.x[1], j.x[2], j.x[3] + dr); U.uGoboY.value.set(j.y[0], j.y[1], j.y[2], j.y[3] + dr * 0.7);
      U.tSunSh.value = jungle.sun.tex; U.uSunMat.value.copy(jungle.sun.mat);
      U.uAmbUp.value.setRGB(0.50, 0.62, 0.47).multiplyScalar(1.15 * day); U.uAmbDn.value.setRGB(0.13, 0.17, 0.09).multiplyScalar(day);
      U.uFogC0.value.setRGB(...FOG0); U.uFogC1.value.setRGB(...FOG1);
    }
    U.uFog.value.set(out ? 0.050 * day : 0, 0.22, -0.3, 0);

    /* 횃불과 그 그림자 */
    const hallView = t > 12.9;
    torches.update(t, s.p, { dir: [0, -1], hall: hallView, hallK: sstep(13.0, 13.9, t), past: corridor.group, pastK: 1 - sstep(13.2, 13.8, t), slim: sstep(12.1, 12.85, t) }, Q.shadows);
    torches.renderShadows(hallView ? 'h' : 'c');

    /* 공기: x 횃불 후광, y 잎 사이 빛줄기, z 낮게 깔린 안개 */
    post.volU.uVol.value.set(0.0011, out ? 0.055 * day * (1 - 0.80 * sstep(2.0, 3.9, t)) : 0, out ? 0.030 * day * (1 - 0.5 * sstep(2.4, 4, t)) : 0, 0);
    post.volU.uSunCol.value.set(U.uSunCol.value.r, U.uSunCol.value.g, U.uSunCol.value.b);
    post.volU.uBeamO.value.set(TREASURE[0], TREASURE[1], TREASURE[2] + hz); post.volU.uBeam.value.set(1.75, 8.7, 0, inHall ? 0.0105 * (1 - 0.72 * sstep(15.2, 16.8, t)) : 0);
    return s;
  }

  frame(t, target = null) {
    const { cam, post, torches, dust } = this, s = this.setup(t), f = post.final.u, inside = sstep(4.2, 5.5, t);
    // 흰빛이 터지는 중심: 보물이 화면에 놓인 자리
    V.set(...TREASURE).project(cam); f.uGlint.value.set(t > 12 ? V.x * 0.5 + 0.5 : 0.5, t > 12 ? V.y * 0.5 + 0.5 : 0.55);
    // 눈이 어둠에 익었다가(2.6–4.0초) 첫 횃불에 다시 조여든다
    f.uGrade.value.set(lerp(1.15 + 1.5 * sstep(2.6, 4.0, t), 0.56, sstep(4.05, 5.3, t)), 1.0, lerp(1.06, 1.11, inside), 0.0);
    f.uTintS.value.set(lerp(0.98, 0.93, inside), 1.0, lerp(1.05, 1.10, inside)); f.uTintH.value.set(1.02, 1.0, 0.97);
    post.render(this.scene, cam, s, {
      dofK: lerp(2.1, 1, sstep(3.0, 4.2, t)), // 밀림에서는 앞쪽 잎을 더 부드럽게 흘린다
      clear: 0x000000, vol: t > 13.7 ? 'beam' : s.open > 0.001 ? 'portal' : t < 6.3 ? 'jungle' : 'inside',
      fx: (rt, C) => torches.renderFx(rt, C), dust: (rt, C, dof) => dust.render(rt, C, dof, cam, t, s.doorZ - SET.doorZ), out: target,
    });
    return s;
  }
}
const V = new THREE.Vector3(), OFF = new THREE.Matrix4();
