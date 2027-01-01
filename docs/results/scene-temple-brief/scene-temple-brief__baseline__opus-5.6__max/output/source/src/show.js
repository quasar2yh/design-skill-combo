// 장면 전체를 만들고, 시각 t 하나를 받아 그 순간을 그린다.
import { Matrix4, PerspectiveCamera, Scene, Vector3 } from 'three';
import { buildChamber } from './build-chamber.js';
import { buildCorridor, buildSlab } from './build-corridor.js';
import { flameState, makeFlames, makeSparks } from './fire.js';
import { Gi } from './gi.js';
import { buildInterior } from './interior.js';
import { buildJungle, SKYCOL } from './jungle.js';
import { BEAM_TILT, L } from './layout.js';
import { mix, noise3, smooth } from './math.js';
import { makeBats, makeDebris, makeLeaves, makeMotes } from './particles.js';
import { FX, Pipeline } from './pipeline.js';
import { NT, U } from './shading.js';
import { orthoShadow, torchShadows } from './shadows.js';
import { compileScene, precompile } from './gl.js';
import { TextureBaker } from './textures.js';
import { cameraAt, igniteAt, stateAt, T } from './timeline.js';
import { buildTreasure, treasureEnv } from './treasure.js';

const TORCH = [7.0, 3.2, 1.08],
  FY = L.floorY;
const DAY = [1.0, 1.3, 1.14];

export class Show {
  /** 단계별로 만들며 사이사이 화면에 숨 쉴 틈을 준다. 셰이더는 CPU가 기하를 만드는 동안 병렬로 컴파일된다. */
  static async create(renderer, q, assets, lap = () => {}) {
    const me = new Show(),
      tick = () => new Promise((r) => setTimeout(r));
    me.r = renderer;
    me.q = q;
    me.scene = new Scene();
    me.cam = new PerspectiveCamera(50, 16 / 9, 0.06, 110);
    me.prev = new Matrix4();
    me.calm = 1;
    const baker = new TextureBaker(renderer, q.tex),
      baked = precompile(renderer, baker.materials);
    await tick();
    me.pipe = new Pipeline(renderer, q);
    const passes = precompile(renderer, me.pipe.materials);
    lap('pass');
    await tick();
    const corr = buildCorridor();
    await tick();
    const chamber = buildChamber(),
      slab = buildSlab();
    await tick();
    lap('geo');
    const { sculpt, gi } = await assets;
    lap('assets');
    const s = me.scene;
    me.inn = buildInterior({ corr, chamber, slab, sculpt, pipe: me.pipe });
    await tick();
    me.jun = buildJungle({ sculpt, q });
    await tick();
    lap('jungle');
    me.tre = buildTreasure({ sculpt, q });
    lap('treasure');
    me.inn.ch.add(me.tre.group);
    me.flames = makeFlames();
    me.sparks = makeSparks(igniteAt);
    me.debris = makeDebris();
    me.inn.cor.add(me.flames, me.sparks, me.debris);
    me.bats = makeBats();
    me.leaves = makeLeaves();
    me.motes = makeMotes(q.motes, FX.focus);
    me.jun.group.add(me.leaves);
    s.add(me.jun.group, me.inn.group, me.bats, me.motes);
    me.hideInMirror = [...me.inn.water, ...me.tre.lite, me.motes, me.inn.fine, me.inn.fineCh];
    me.onlyInMirror = [me.inn.coarse, me.inn.coarseCh];
    for (const o of me.onlyInMirror) o.visible = false;
    for (let i = 0; i < NT; i++) {
      const sd = i & 1 ? 1 : -1;
      U.uTorchP.value[i].set(sd * L.torchX, L.torchY + 0.16, L.torchZ[i >> 1], sd);
    }
    U.uBeamDir.value.set(BEAM_TILT[0], 1, BEAM_TILT[1]).normalize();
    U.uOculus.value.set(L.ch.x, FY + L.ch.top, L.ch.z, L.ch.oculus);
    me.gi1 = new Gi(...gi.cor, ['tGiA', 'tGiB', 'uGiMin', 'uGiSize']);
    me.gi2 = new Gi(...gi.ch, ['tGiC', 'tGiD', 'uGi2Min', 'uGi2Size']);
    renderer.setRenderTarget(me.pipe.main);
    const mats = compileScene(renderer, s, me.cam);
    lap('compile sent');
    await tick();

    await baked;
    lap('bake shaders');
    const tx = baker.run();
    lap('baked');
    for (const [k, v] of Object.entries({
      tStoneN: 'stoneN',
      tStoneC: 'stoneC',
      tMossN: 'mossN',
      tMossC: 'mossC',
      tBarkN: 'barkN',
      tBarkC: 'barkC',
      tLitterN: 'litterN',
      tLitterC: 'litterC',
      tReliefN: 'reliefN',
      tCoinN: 'coinN',
      tHoardN: 'hoardN',
      tGobo: 'gobo',
      tNoise2: 'noise2',
      tNoise3: 'noise3',
    }))
      U[k].value = tx[v];
    U.tEnv.value = treasureEnv(renderer);
    U.uEnvLod.value = U.tEnv.value.mipmaps?.length > 1 ? U.tEnv.value.mipmaps.length - 1 : Math.log2(256);
    lap('env');
    me.staticShadows();
    lap('shadows');
    await Promise.all([mats, passes]);
    lap('compiled');
    return me;
  }

  /** 정지 그림자는 여기서 한 번만 */
  staticShadows() {
    const { r, q, inn, scene: s } = this;
    inn.door.position.y = FY + 2.6;
    inn.door.visible = false;
    s.updateMatrixWorld();
    const only = (...g) => {
      for (const c of s.children) c.visible = g.includes(c);
    };
    only(inn.group);
    inn.ch.visible = false;
    U.uTorchMap.value = torchShadows(r, s, q.torchTile, q.torchCube);
    inn.ch.visible = true;
    inn.cor.visible = false;
    const b = orthoShadow(r, s, {
      dir: U.uBeamDir.value,
      center: new Vector3(L.isl.x, FY + 1.7, L.isl.z),
      w: 2.05,
      h: 2.05,
      size: q.beamMap,
      dist: 20,
      far: 40,
    });
    U.uBeamMap.value = b.map;
    U.uBeamMat.value.copy(b.matrix);
    only(this.jun.group);
    const d = orthoShadow(r, s, { dir: U.uSunDir.value, center: new Vector3(0, 3, 9), w: 19, h: 19, size: q.sunMap, dist: 40, far: 90 });
    U.uSunMap.value = d.map;
    U.uSunMat.value.copy(d.matrix);
    only(...s.children);
    inn.door.visible = inn.cor.visible = true;
  }

  /** 시각 t 의 상태를 장면에 적용 */
  set(t) {
    const s = stateAt(t),
      { inn, jun, tre, cam } = this;
    U.uTime.value = t;
    this.s = s;
    const c = cameraAt(t, this.calm);
    cam.fov = c.fov;
    cam.position.set(...c.p);
    cam.up.set(Math.sin(c.roll), Math.cos(c.roll), 0);
    cam.lookAt(...c.q);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    const p = cameraAt(Math.max(0, t - FX.shutter.value), this.calm),
      pc = (this.pcam ??= cam.clone());
    pc.fov = p.fov;
    pc.position.set(...p.p);
    pc.up.set(Math.sin(p.roll), Math.cos(p.roll), 0);
    pc.lookAt(...p.q);
    pc.updateProjectionMatrix();
    pc.updateMatrixWorld();
    this.prev.multiplyMatrices(pc.projectionMatrix, pc.matrixWorldInverse);

    // 구역별로 보이는 것만 그린다
    const z = cam.position.z;
    jun.group.visible = z > -0.7;
    inn.cor.visible = t < T.slam + 0.12;
    inn.ch.visible = t > 11.5;
    inn.dark.visible = !inn.ch.visible;
    this.bats.visible = t > T.bats - 0.1 && t < 7.5;
    this.debris.visible = t > T.door - 0.1 && t < T.slam + 1;
    this.leaves.visible = z > -0.7;
    this.mirror = t > 6.6;
    inn.water[0].visible = inn.cor.visible;
    inn.water[1].visible = inn.ch.visible;

    // 낮빛
    const sunK = 1 - 0.22 * smooth(2, 4.5, t);
    U.uSunCol.value.set(12.0 * sunK, 10.3 * sunK, 7.2 * sunK);
    U.uSkyCol.value.set(0.3, 0.43, 0.38);
    U.uGroundCol.value.set(0.065, 0.085, 0.045);
    SKYCOL.value.set(0.5, 0.64, 0.56);
    U.uDayC.value.set(1.25, 1.62, 1.4);
    FX.fogCol.value.set(0.3, 0.4, 0.345);
    FX.daylight.value.set(0.2, 0.27, 0.24);
    FX.fogExt.value = 0.0165;
    FX.fogInt.value = 0.0062;
    FX.fogCh.value = mix(0.03, 0.017, smooth(16.2, 18.5, t));

    // 횃불
    const pair = [0, 0, 0, 0];
    for (let i = 0; i < NT; i++) {
      const f = s.flame[i],
        l = f.light;
      flameState.value[i].set(f.on, f.burst, f.lean, flameState.value[i].w);
      U.uTorchC.value[i].set(TORCH[0] * l, TORCH[1] * l, TORCH[2] * l);
      pair[i >> 1] += l / 2;
    }
    {
      const k = (pair[3] / 1.2) * smooth(0.02, 0.5, s.door) * smooth(12.5, 13.25, t);
      U.uSpillC.value.set(4.7 * k, 2.2 * k, 0.78 * k);
    }
    U.uTorchJit.value.set(noise3(t * 6.1, 1, 0) * 0.03, noise3(t * 5.3, 2, 0) * 0.03, noise3(t * 6.7, 3, 0) * 0.03);

    // 석문
    const shk = s.doorTremor;
    inn.door.position.set(noise3(t * 31, 4, 0) * 0.006 * shk, FY + s.door, L.slabZ - L.slabT / 2);
    U.uDoor.value.set(L.slabZ, FY + s.door, L.doorW, L.slabT);
    FX.dust.value.set(0, FY + 0.9, L.slabZ + 0.25 - 1.9 * smooth(T.slam, T.slam + 1.2, t), s.dust);

    // 수호상
    for (let i = 0; i < 6; i++) {
      inn.eyeU.value[i] = s.eye[i] * 5.5;
      const sp = inn.spots[i],
        dx = cam.position.x - sp.x,
        dz = cam.position.z - sp.z,
        turn = Math.atan2(dx, dz) - sp.yaw,
        want = 0.9 * Math.tanh(Math.atan2(Math.sin(turn), Math.cos(turn)) * 1.1);
      inn.headYaw[i] = want;
    }
    inn.slabEye.value = s.slabEye * 7;
    if (inn.cor.visible) inn.placeHeads();

    // 빛기둥과 보물
    const b = s.beam,
      R = L.ch.oculus;
    U.uCover.value.set(R * s.cover, R * s.cover * -0.12, 1);
    U.uBeamCol.value.set(b > 0 ? 16 : 0, b > 0 ? 14.6 : 0, b > 0 ? 11.8 : 0);
    U.uEnvI.value = mix(0.015, 1, Math.pow(b, 0.85));
    tre.glow.value = s.gem * 1.0;
    tre.flareK.value = s.flare;
    const F = U.uFillP.value,
      C = U.uFillC.value,
      I = L.isl;
    F[0].set(I.x + 1.7, FY + 1.0, I.z + 2.5, 0.7);
    C[0].set(4.2 * b, 2.5 * b, 0.82 * b);
    F[1].set(I.x - 2.6, FY + 3.3, I.z + 0.4, 0.8);
    C[1].set(0.9 * b, 1.7 * b, 1.9 * b);
    F[2].set(tre.gemPos.x, tre.gemPos.y, tre.gemPos.z + 0.3, 0.05);
    C[2].set(0.02 * s.gem, 0.2 * s.gem, 0.1 * s.gem);

    // 간접광
    const k = (a, m) => [a[0] * m, a[1] * m, a[2] * m];
    if (inn.cor.visible) {
      const g = 0.72,
        P = (i) => k(TORCH, pair[i] * g);
      this.gi1.update([P(0), P(1), P(2), P(3), DAY]);
    }
    if (inn.ch.visible)
      this.gi2.update([k([25, 30, 29], b), k([84, 53, 18], b), k(TORCH, pair[3] * smooth(0, 1.6, s.door) * smooth(12, 13.2, t))]);

    FX.exposure.value = s.exposure;
    FX.focus.value.set(s.focus, s.aperture);
    FX.bloom.value = s.bloom;
    FX.vignette.value = s.vignette;
    const inside = smooth(5.4, 7.2, t),
      trea = smooth(14.6, 16.5, t);
    FX.tint.value.set(
      mix(mix(0.97, 1, inside), 1.02, trea),
      mix(mix(1.02, 1, inside), 1.0, trea),
      mix(mix(0.99, 0.97, inside), 0.97, trea),
    );
    FX.lift.value.set(0.0005, 0.0012, 0.002);
    FX.sat.value = mix(1.03, mix(0.95, 1.05, trea), inside);
  }

  draw(out = null) {
    if (this.mirror && this.pipe.q.reflect) {
      const hide = this.hideInMirror.filter((o) => o.visible);
      for (const o of this.onlyInMirror) o.visible = true;
      this.pipe.reflect(this.scene, this.cam, L.waterY, hide);
      for (const o of this.onlyInMirror) o.visible = false;
    }
    this.pipe.render(this.scene, this.cam, this.prev, out);
  }
}
