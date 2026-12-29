// Builds the whole set and draws one frame of the film for a given time T.
import * as THREE from 'three';
import { U, uni, Quad, target, pass, mat, v3, lerp, clamp, smooth } from './gl.js';
import { makeNoise } from './noise.js';
import { SunShadow, SKY, HAZE, SHADOW, LIGHT } from './shade.js';
import { makeSky } from './sky.js';
import { Clouds } from './clouds.js';
import { Post } from './post.js';
import { makeRock, Peak, makeRanges, OCC_N } from './terrain.js';
import { makeHide, Dragon } from './dragon/mesh.js';
import { PERCH, perform } from './dragon/acting.js';
import { solve } from './dragon/pose.js';
import { CloseUp } from './closeup.js';
import { Powder } from './powder.js';
import { bodyAt, SPINE_Z, WING, I_HIP, side } from './dragon/rig.js';
import * as TL from './timeline.js';

export class Stage {
  constructor(renderer, assets, q) {
    const quad = this.quad = new Quad(renderer); this.r = renderer; this.q = q;
    makeNoise(renderer, quad); makeHide(renderer, quad); makeRock(renderer, quad);
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(40, 16 / 9, .3, 20000);
    makeSky(this.scene);
    this.shadow = new SunShadow(renderer, q.shadow);
    this.peak = new Peak(assets.peak, this.scene, this.shadow.scene); this.ranges = makeRanges(this.scene, TL.SUN_AZ, TL.RIDGE_EL);
    PERCH.ground = this.peak.soft; PERCH.hard = this.peak.ground;
    this.dragon = new Dragon(assets.dragon, this.scene, this.shadow.scene);
    this.close = new CloseUp(renderer, quad, assets.closeup, this.scene, this.shadow.scene); Object.assign(TL.SET2, this.close.place(solve(perform(6)))); TL.SET2.eye = this.close.focusEye; TL.SET2.rock = this.close.focusRock;
    { const S = solve(perform(2.4)), R = S.R[41], o = S.T[41], W = (p) => [0, 1, 2].map((k) => o[k] + R[0][k] * p[0] + R[1][k] * p[1] + R[2][k] * p[2]), n = W([0, .12, 4.45]), m = W([0, .02, 5.45]); this.powder = new Powder(this.scene, this.peak.ground, n, m.map((v, k) => v - n[k])); }
    this.clouds = new Clouds(renderer, quad, q);
    this.post = new Post(renderer, quad);
    this.VP = new THREE.Matrix4(); this.last = 0;
  }
  quality(q) {
    this.q = { ...this.q, ...q }; this.clouds.quality(this.q);
    const gl = this.r.getContext(), x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) for (const k of ['tN2', 'tScale', 'tHide', 'tRock', 'tFace', 'tLid', 'tAO']) { const t = U[k]?.value, id = t && this.r.properties.get(t).__webglTexture; if (!id) continue; t.full ??= t.anisotropy; this.r.state.bindTexture(gl.TEXTURE_2D, id); gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(t.full, this.q.an)); }
  }
  // every program is compiled in parallel before the film starts, so no cut has to wait for a shader
  async compile() {
    const bag = new THREE.Scene(), P = this.post; for (const m of [this.clouds.march, this.clouds.resolve, ...Object.keys(P).filter((k) => P[k]?.isMaterial).map((k) => P[k])]) { const x = new THREE.Mesh(this.quad.mesh.geometry, m); x.frustumCulled = false; bag.add(x); }
    await Promise.all([this.r.compileAsync(this.scene, this.cam), this.r.compileAsync(this.shadow.scene, this.shadow.cam), this.r.compileAsync(bag, this.quad.cam)]);
  }
  setSize(w, h) {
    this.w = w; this.h = h; this.rt?.dispose(); this.depth?.dispose();
    this.depth = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); this.rt = target(w, h, { samples: this.q.msaa, depthBuffer: true, depthTexture: this.depth });
    this.clouds.setSize(w / 2, h / 2); this.post.setSize(w, h); this.last = 0;
  }
  apply(T, over) {
    const L = TL.lookAt(T), s = TL.shotAt(T), c = over || TL.camAt(T), st = (n, a) => U[n].value.set(...a), cam = this.cam;
    cam.near = s.n === 2 ? .2 : .5; cam.far = 20000; cam.fov = over?.fov || TL.vfov(s.mm) * 180 / Math.PI; cam.position.set(...c.p); cam.up.set(0, 1, 0); cam.lookAt(...c.t); if (c.roll) cam.rotateZ(c.roll); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const ty = Math.tan(cam.fov * Math.PI / 360), e = cam.matrixWorld.elements; st('uCamP', c.p); U.uCamR.value.set(e[0], e[1], e[2]).multiplyScalar(ty * 16 / 9); U.uCamU.value.set(e[4], e[5], e[6]).multiplyScalar(ty); U.uCamF.value.set(-e[8], -e[9], -e[10]); U.uNF.value.set(cam.near, cam.far);
    // key light: the sun; before sunrise the glow of the horizon; in the close-up a low light raking over the scales from the left of the lens
    const az = TL.SUN_AZ, el = L.el * Math.PI / 180, sd = [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)]; st('uSunDir', sd);
    const k = TL.kelvin(L.K), clear = s.n === 3 ? smooth(TL.RIDGE_EL - .35, TL.RIDGE_EL + .55, L.el) : 1; st('uSunCol', k.map((v) => v * L.sun * clear)); const back = TL.loopMix(T), loop = T > TL.LOOP_IN, lit = L.lit; if (s.n === 2) { const g = smooth(4, 8, T), k2 = lerp(2.5, 2.35, g), d = [-.83, lerp(.36, .44, g), .40]; U.uLitD.value.set(0, 0, 0).addScaledVector(U.uCamR.value.clone().normalize(), d[0]).addScaledVector(U.uCamU.value.clone().normalize(), d[1]).addScaledVector(U.uCamF.value, -d[2]).normalize(); st('uSunCol', L.glow.map((v, i) => (v * .72 + L.hor[i] * .30) * k2)); } else if (lit > 0) { const e2 = Math.max(el, 11 * Math.PI / 180), a2 = az + .16 * (loop ? back : 1); st('uLitD', [Math.sin(a2) * Math.cos(e2), Math.sin(e2), -Math.cos(a2) * Math.cos(e2)]); U.uSunCol.value.x += L.glow[0] * lit; U.uSunCol.value.y += L.glow[1] * lit; U.uSunCol.value.z += L.glow[2] * lit; } else st('uLitD', sd); st('uZen', L.zen); st('uMid', L.mid); st('uHor', L.hor); st('uGlowC', L.glow); st('uGlowK', L.gk); st('uSkyK', L.sky); U.uGlowE.value = L.ge; st('uHaze', L.haze);
    const amb = L.zen.map((v, i) => (v * .45 + L.mid[i] * .55) * L.amb), bnc = L.hor.map((v, i) => (v * .5 + L.mid[i] * .5) * (s.n === 2 ? 1.0 : .55) * L.amb); st('uAmbT', amb); st('uAmbB', bnc);
    // light for the clouds: the sun, or before sunrise the bright strip of horizon
    const day = clamp(L.sun / 2), keyEl = Math.max(L.el, 7) * Math.PI / 180; st('uKeyD', [Math.sin(az) * Math.cos(keyEl), Math.sin(keyEl), -Math.cos(az) * Math.cos(keyEl)]);
    st('uKeyC', k.map((v, i) => lerp(L.hor[i] * .62 + L.glow[i] * .32, v * L.sun, day) * L.ck)); st('uCAmbT', amb.map((v) => v * .85)); st('uCAmbB', amb.map((v, i) => (v * .55 + L.zen[i] * .45) * .45));
    st('uRimD', [Math.sin(az) * .9, .35, -Math.cos(az) * .9]); st('uRimC', L.glow.map((v, i) => (v * .8 + L.hor[i] * .4) * 1.2));
    U.uFrost.value = L.frost; U.uEyeLit.value = T < 8 || T > TL.LOOP_IN ? 0 : .55; U.uStarT.value = loop ? T - TL.DUR : T; U.uStarK.value = loop ? back : 1; U.uFade.value = loop ? back : 1; U.uTime.value = loop ? T - TL.DUR : T; U.uStory.value = s.n === 4 ? 12 + (T - 12) * s.speed : T; this.powder.mesh.visible = s.n !== 2 && s.n !== 3; U.uPx.value = this.h / 1080; { const f = TL.cloudsAt(T); U.uDeck2.value.x = f.clock; st('uPush', f.push); U.uPush2.value.set(...f.push2, 0); st('uVort', f.vort); st('uVort2', f.vort2); U.uMist.value.z = f.collar[0]; U.uMist.value.w = f.collar[1]; U.uForce.value = f.mix; }
    return s;
  }
  // the dragon's spine as a few spheres: it darkens the snow under and around the body
  occluders() { const S = this.dragon.S, O = U.uOcc.value; for (let i = 0; i < OCC_N; i++) { const k = i < 4 ? 1 + i * 5 : Math.min(18 + (i - 4) * 2.3, 40) | 0, b = bodyAt(SPINE_Z[k]), p = S.T[k]; O[i].set(p[0], p[1], p[2], (b[1] + b[2]) * .56 * Math.sqrt(U.uFade.value) + .01); } }
  // the outline of both wings: what the ground under them sees instead of the sky
  canopy(T) {
    const k = U.uWingK.value = T < 12 ? 0 : 2.6 * smooth(12.3, 13.3, T) * (1 - smooth(18.5, 19.2, T)), S = this.dragon.S, P = U.uWingP.value; if (k > 0) for (let s = 0; s < 2; s++) { const b = side(s), put = (i, p) => P[s * 6 + i].set(p[0], p[1], p[2]), tip = (d) => { const j = b.dg(d, 2), R = S.R[j], a = WING.digits[d][2], c = WING.digits[d][3], x = (s ? -1 : 1) * (c[0] - a[0]), y = c[1] - a[1], z = c[2] - a[2]; return [0, 1, 2].map((q) => S.T[j][q] + R[0][q] * x + R[1][q] * y + R[2][q] * z); }; put(0, S.T[b.hu]); put(1, S.T[b.dg(0, 0)]); put(2, tip(0)); put(3, tip(1)); put(4, tip(3)); put(5, S.T[I_HIP - 1]); }
  }
  // where the lens is focused, how open it is, and where the sun stands in the frame
  lens(T, s) {
    const S = this.dragon.S, F = TL.lensAt(T, S, this.cam.position), sd = U.uSunDir.value, p = sd.clone().multiplyScalar(1e4).add(this.cam.position).applyMatrix4(this.VP), front = sd.dot(U.uCamF.value) > 0;
    U.uLens.value.set(F.focus, F.blur, F.max, Math.max(10, Math.round(F.taps * this.q.taps))); U.uSunS.value.set(p.x * .5 + .5, p.y * .5 + .5, front ? 1 : 0, .0098 / U.uCamU.value.length() * .5);
    U.uFx.value.set(front ? F.rays : 0, front ? F.flare : 0, F.bloom, F.vig); U.uFx2.value.set(F.ev, F.grain, T, F.hold);
  }
  render(T, over) {
    const r = this.r, s = this.apply(T, over); if (s.n !== this.last) { if (!(this.last === 5 && s.n === 1)) this.clouds.reset(); this.last = s.n; }           // a cut starts with fresh clouds; the loop is not a cut
    const near = s.n === 2; this.close.visible = near && !over?.plain; this.dragon.memb.visible = this.dragon.sMemb.visible = !near; this.dragon.update(T, T); this.occluders(); this.canopy(T); if (near) this.close.update(T, this.dragon.S);
    if (near) this.shadow.render(this.close.centre, 1.7, U.uLitD.value, 12, .0009, .0035); else this.shadow.render(v3(0, 42, 0), 40, U.uLitD.value);
    r.setRenderTarget(this.rt); r.setClearColor(0, 1); r.clear(true, true, false); r.render(this.scene, this.cam);
    this.VP.multiplyMatrices(this.cam.projectionMatrix, this.cam.matrixWorldInverse); this.clouds.render(this.depth, this.VP);
    this.lens(T, s); this.post.render(this.rt.texture, this.depth, this.clouds, null);
  }
}
