// Everything in front of the lens and the order it is drawn in. draw(state) is the only entry point:
// one state in, one finished frame out, nothing remembered except the cloud history.
import * as THREE from 'three';
import { U, rt } from './core.js';
import { Sky } from './sky.js';
import { makeNoise2, makeNoise3, makeDeck } from './noise.js';
import { loadDragon } from './dragon/mesh.js';
import { makeTiles, makeVeins } from './dragon/tiles.js';
import { D, dragonMaterials, dragonDepthMaterial, dragonVelocityMaterial, makeProfile } from './dragon/material.js';
import { BONES, B, HEAD_Z } from './dragon/rig.js';
import { Rig } from './dragon/pose.js';
import { Wings } from './dragon/wings.js';
import { Eyes } from './dragon/eyes.js';
import { TU, makeRockTile, loadSummit, makePeaks, rockMaterial, rockDepthMaterial } from './terrain.js';
import { Clouds, CU } from './clouds.js';
import { Life, LIFT } from './life.js';
import { act, setGround } from './dragon/acting.js';
import { Post } from './post.js';

const D2R = Math.PI / 180;
const Z = new THREE.Vector3(), FR = new THREE.Frustum();

export class World {
  constructor(r, q) {
    this.r = r; this.q = q; this.scene = new THREE.Scene(); this.scene.matrixWorldAutoUpdate = false;
    this.cam = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 40000); this.dummy = new THREE.Camera(); this.vp = new THREE.Matrix4(); this.pvp = new THREE.Matrix4(); this.frame = 0;
  }
  async load(tick = async () => {}) {
    const { r, q, scene } = this;
    const bin = Promise.all([loadDragon('./assets/dragon.bin'), loadSummit('./assets/summit.bin')]);
    U.tNoise2.value = makeNoise2(r); U.tDeck.value = makeDeck(r); await tick(0.12); U.tNoise3.value = makeNoise3(r, q.noise3); await tick(0.25);
    this.sky = new Sky(q);
    const tiles = makeTiles(r, q.tile); D.tScales.value = tiles.scales; D.tPebble.value = tiles.pebble; await tick(0.35);
    D.tVeins.value = makeVeins(r, q.tile); D.tProf.value = makeProfile(); TU.tRock.value = makeRockTile(r, q.tile, q.aniso); await tick(0.45);
    const [drg, sum] = await bin; this.height = sum.height; await tick(0.7);
    const add = (m) => { m.frustumCulled = false; scene.add(m); return m; };
    // dragon
    this.mats = dragonMaterials(q); this.depthMat = dragonDepthMaterial(); this.velMat = dragonVelocityMaterial();
    this.parts = drg.lod[q.lod].map((g, i) => add(new THREE.Mesh(g, this.mats[i]))); this.low = drg.lod[1]; this.macro = q.lod ? [drg.lod[1][0], drg.lod[2][0]] : null;
    this.rig = new Rig(); this.rigP = new Rig(); this.wings = new Wings(q); add(this.wings.mesh); this.eyes = new Eyes(q); add(this.eyes.lids); add(this.eyes.ball);
    const z = { elev: 0, sweep: 0, twist: 0, elbow: 0, wrist: 0 }, o = new Array(29).fill(0); this.rig.solve({ root: { p: [0, 0, 0], yaw: 0, pitch: 0, roll: 0 }, Y: o, P: o, R: o, wingL: z, wingR: z }); this.wings.build(this.rig, {}, 0);
    const bt = () => new THREE.DataTexture(new Float32Array(BONES.length * 12), 3, BONES.length, THREE.RGBAFormat, THREE.FloatType); this.tb = bt(); this.tbp = bt(); D.tBones.value = this.tb; D.tBonesPrev.value = this.tbp;
    // mountain
    this.rock = rockMaterial(q); this.rockDepth = rockDepthMaterial(); this.summit = add(new THREE.Mesh(sum.lod[q.summit], this.rock)); this.summitFull = sum.lod[q.summit]; this.summitLow = sum.lod[1]; this.peaks = new THREE.Group(); scene.add(this.peaks); for (const g of makePeaks(U.uDeckY.value, q.peaks)) { const m = new THREE.Mesh(g, this.rock); m.frustumCulled = false; this.peaks.add(m); }
    add(this.sky.mesh);
    this.shadowMap(q.shadow); this.sun = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 400);
    setGround(this.height); this.rig.solve(act(5)); TU.uDrift.value.set(...this.rig.point(B.head, [0.5, -0.5, HEAD_Z + 1.4]), 4.2); this.life = new Life(q, this.height); add(this.life.birds);
    this.clouds = new Clouds(q); this.post = new Post(q); await tick(0.8);
  }
  shadowMap(S) {
    this.sh?.depthTexture.dispose(); this.sh?.dispose(); this.sh = new THREE.WebGLRenderTarget(S, S, { depthBuffer: true, type: THREE.UnsignedByteType });
    const d = this.sh.depthTexture = new THREE.DepthTexture(S, S, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; U.tShadow.value = d;
  }
  // the same world at another cost, for a graphics card that turns out slower (or faster) than its name. Call size() afterwards.
  retune(tier) {
    const q = Object.assign(this.q, tier), set = (m, d) => { Object.assign(m.defines, d); m.needsUpdate = true; };
    for (const m of [...this.mats, this.rock, this.wings.mat, this.eyes.lids.material, this.eyes.ball.material]) set(m, { SHADOW_TAPS: q.shadowTaps });
    this.clouds.tune(q, set); this.post.tune(q, set); if (this.sh.width !== q.shadow) this.shadowMap(q.shadow);
  }
  // every material that is not a full-screen pass
  programs() { return [...this.mats, this.depthMat, this.velMat, this.wings.mat, this.wings.depthMat, this.wings.velMat, this.rock, this.rockDepth, this.sky.mesh.material, this.eyes.lids.material, this.eyes.ball.material, this.life.birds.material, this.life.scene.children[0].material]; }
  size(w, h) {
    this.w = w; this.h = h; U.uRes.value.set(w, h); this.post.size(w, h); this.clouds.size(Math.round(w * this.q.cloudRes), Math.round(h * this.q.cloudRes));
  }
  place(c, out) {
    const k = this.cam; k.position.set(...c.p); k.up.set(0, 1, 0); k.lookAt(...c.t); if (c.roll) k.rotateZ(c.roll); k.fov = c.fov; k.near = c.near ?? 0.25; k.updateProjectionMatrix(); k.updateMatrixWorld(true); out.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse); return k;
  }
  // which geometry stands in for the sun and velocity passes
  swap(on, mat, wingMat, rockMat) {
    this.parts.forEach((m, i) => { if (on) { m.userData.g = m.geometry; m.geometry = this.low[i]; m.material = mat; } else { m.geometry = m.userData.g; m.material = this.mats[i]; } });
    this.wings.mesh.material = on ? wingMat : this.wings.mat; if (on) { this.summit.userData.g = this.summit.geometry; this.summit.geometry = this.summitLow; } else this.summit.geometry = this.summit.userData.g;
    this.summit.material = on && rockMat ? rockMat : this.rock; this.summit.visible = !on || !!rockMat; this.sky.mesh.visible = !on; this.peaks.visible = !on && !this.near; this.eyes.lids.visible = this.eyes.ball.visible = !on && this.has; this.life.birds.visible = !on;
  }
  draw(s) {
    const { r, q, scene, dummy } = this, dt = s.dt || 1 / 60;
    U.uTime.value = s.T ?? 0; U.uFrame.value = this.frame;
    this.sky.setSun(s.sun[0] * D2R, s.sun[1] * D2R); this.sky.update(r);
    this.sky.uStars.value = s.stars ?? 0; this.sky.uCirrus.value = s.cirrus ?? 1; U.uFogD.value.set(...(s.fog ?? [0.000042, 0.0004, -46, 0.045])); if (s.line) U.uLine.value.set(...s.line); else U.uLine.value.set(0, 1, 0, -1e5); U.uLineW.value = s.lineW ?? 1;
    // dragon
    const has = !!s.P, near = !!this.macro && !!s.macro; if (this.macro) this.parts[0].geometry = this.macro[near ? 1 : 0]; // small machines only get the full head in the close-up, and little else
    this.summit.geometry = near ? this.summitLow : this.summitFull; this.has = has; this.near = near; this.parts.forEach((m) => { m.visible = has; }); this.wings.mesh.visible = has && !near;
    if (has) {
      const w = this.wings;
      if (s.Pp) { this.rigP.solve(s.Pp); this.rigP.write(this.tbp.image.data); w.build(this.rigP, s.Pp, U.uTime.value - dt, w.prev); } else { this.tbp.image.data.set(this.tb.image.data); w.prev.set(w.pos); }
      this.rig.solve(s.P); this.rig.write(this.tb.image.data); w.build(this.rig, s.P, U.uTime.value); w.normals(); w.aPrev.needsUpdate = this.tb.needsUpdate = this.tbp.needsUpdate = true;
      this.eyes.set(this.tb.image.data, s.eye);
      for (const k of ['uCrust', 'uSnow', 'uEmber', 'uWet', 'uWake']) D[k].value = s[k] ?? 0;
    }
    LIFT.value = s.flock ?? 0; this.before?.(s);
    // cameras
    this.place(s.camP ?? s.cam, this.pvp); const c = this.place(s.cam, this.vp);
    U.uCam.value.copy(c.position); U.uView.value.copy(c.matrixWorldInverse); U.uProj.value.copy(c.projectionMatrix); U.uInvVP.value.copy(this.vp).invert(); U.uNear.value = c.near; U.uFar.value = c.far; U.uPrevVP.value.copy(this.pvp);
    FR.setFromProjectionMatrix(this.vp); for (const m of this.peaks.children) m.visible = FR.intersectsSphere(m.geometry.boundingSphere); // three only knows a dummy camera, so the peaks are culled here
    // sun view
    const R = s.shadow?.r ?? 24, L = this.sun, sc = s.shadow?.c ?? [0, 3, 0], dir = Z.copy(U.uSun.value); dir.y = Math.max(dir.y, 0.006); dir.normalize(); L.left = L.bottom = -R; L.right = L.top = R; L.near = s.shadow?.near ? 200 - s.shadow.near : 1; L.updateProjectionMatrix(); L.position.set(...sc).addScaledVector(dir, 200); L.up.set(0, 1, 0); L.lookAt(...sc); L.updateMatrixWorld(true); U.uShadowM.value.multiplyMatrices(L.projectionMatrix, L.matrixWorldInverse); U.uShadowTexel.value.set(1 / q.shadow, 2 * R / q.shadow, 400, 1); if (s.shadowOff) U.uShadowTexel.value.w = 0;
    this.swap(true, this.depthMat, this.wings.depthMat, this.rockDepth); r.setRenderTarget(this.sh); r.clear(true, true, false); r.render(scene, dummy); this.swap(false);
    // picture
    const p = this.post; r.setRenderTarget(p.main); r.setClearColor(0, 1); r.clear(true, true, false); r.render(scene, dummy);
    const hasV = has && q.mb && (s.look?.shutter ?? 1) > 0 && s.vel !== false;
    if (hasV) { this.swap(true, this.velMat, this.wings.velMat, null); r.setRenderTarget(p.vel); r.setClearColor(0, 0); r.clear(true, true, false); r.render(scene, dummy); this.swap(false); }
    for (const [k, v] of Object.entries({ uCloud: [0.075, 1, 1, 0], uMist: [0, 2, 7, 160], uGust: [0, 0, 1, 0], uClear: [0, 0, 0, 0] })) CU[k].value.set(...(s[k] ?? v)); if (s.uGustC) CU.uGustC.value.set(...s.uGustC); CU.uSoft.value = s.soft ?? 0.4;
    if (s.reset) this.clouds.reset = true; let cl; for (let i = 0; i < (s.settle ?? 1); i++) cl = this.clouds.render(r, p.main.depthTexture, i ? this.vp : this.vp, this.frame++);
    const u = Z.copy(U.uSun.value).multiplyScalar(1e4).add(c.position).applyMatrix4(this.vp), front = U.uSun.value.dot(c.getWorldDirection(new THREE.Vector3())) > 0;
    p.run(r, { exp: 1, ao: 0, shutter: 1, ...s.look, shutter: (s.look?.shutter ?? 1) * Math.min((1 / 48) / dt, 1.5) }, { cloud: cl, cloudD: this.clouds.cur.textures[1], hasV, reproj: new THREE.Matrix4().multiplyMatrices(this.pvp, U.uInvVP.value), sunUv: { x: u.x * 0.5 + 0.5, y: u.y * 0.5 + 0.5, z: front ? 1 : -1 }, sharp: q.sharp, fx: (rr, dst) => this.life.draw(rr, dst, p.main.depthTexture, s) });
  }
}
