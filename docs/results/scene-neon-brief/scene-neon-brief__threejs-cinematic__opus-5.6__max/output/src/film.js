// The frame graph: search-light shadow, mirror, scene (MSAA), air, lens, shutter, umbrella, rain, film.
// A frame is a pure function of film time, so seeking, looping and slow machines all show the same film.

import * as THREE from 'three';
import { Atlas } from './atlas.js';
import { buildSet } from './set.js';
import { buildCity } from './city.js';
import { U, uber, faceMaterial } from './materials.js';
import { applyCamera } from './shots.js';
import { layers, image, json } from './assets.js';
import { loadVolume, fluenceAt } from './volume.js';
import { target, pass, draw, passSet, forget } from './pass.js';
import { Ground } from './ground.js';
import { Atmos } from './atmos.js';
import { Post } from './post.js';
import { Rain } from './rain.js';
import { Traffic } from './vehicles.js';
import { Figure } from './figure.js';
import { noise1, hash1 } from './util.js';

const SHUTTER = 1 / 48; // 180 degrees at 24 fps
const LAYER_MIRROR = 1, LAYER_SHADOW = 3;

const TIERS = {
  high: { msaa: 4, refl: 0.5, ripple: 768, rippleLayers: 2, taps: 13, aniso: 8, fog: 0.011, steps: 26, beam: 12, volScale: 0.5, ao: 12, sheets: 3, dofTaps: 56, mbTaps: 12, bloomLevels: 7, drops: 9000, splashes: 1500, shadow: 1024, env: 256 },
  mid: { msaa: 4, refl: 0.45, ripple: 512, rippleLayers: 2, taps: 9, aniso: 4, fog: 0.011, steps: 18, beam: 8, volScale: 0.5, ao: 8, sheets: 2, dofTaps: 32, mbTaps: 8, bloomLevels: 6, drops: 6000, splashes: 800, shadow: 1024, env: 128 },
  // software rasterisers: same film, fewer samples
  soft: { msaa: 0, refl: 0.4, ripple: 256, rippleLayers: 1, taps: 5, aniso: 1, fog: 0.011, steps: 9, beam: 5, volScale: 0.34, ao: 0, sheets: 0, dofTaps: 16, mbTaps: 0, bloomLevels: 5, drops: 2200, splashes: 260, shadow: 512, env: 64, lite: true },
};

export class Film {
  constructor(canvas, tier, debug) {
    this.canvas = canvas;
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false }));
    r.autoClear = false; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.setPixelRatio(1); r.debug.checkShaderErrors = !!debug;
    const gl = r.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info');
    this.gpu = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
    this.tierName = tier || (/swiftshader|llvmpipe|software|basic render/i.test(this.gpu) ? 'soft' : 'high');
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.08, 700);
    this.prevCam = new THREE.PerspectiveCamera(35, 16 / 9, 0.08, 700);
    this.vp = new THREE.Matrix4(); this.vpPrev = new THREE.Matrix4();
  }

  async load() {
    const o = TIERS[this.tierName], scene = this.scene, r = this.renderer;
    const [glyphs, texA, texN, noise, moon] = await Promise.all([
      json('glyphs.json'), layers('tex_albedo.webp', o.aniso), layers('tex_normal.webp', o.aniso), image('tex_noise.webp', { repeat: true, aniso: Math.min(4, o.aniso) }), image('moon.webp', { srgb: true, aniso: Math.min(4, o.aniso) }), loadVolume(),
    ]);
    U.uTexA.value = texA; U.uTexN.value = texN; U.uNoise.value = noise;
    const A = new Atlas(glyphs, 4096, 3072), set = (this.set = buildSet(A)), city = (this.city = buildCity(A));
    this.traffic = new Traffic(o, scene, A, city.lights, r);
    const at = new THREE.CanvasTexture(A.canvas); at.colorSpace = THREE.SRGBColorSpace; at.anisotropy = o.aniso; at.generateMipmaps = true; at.minFilter = THREE.LinearMipmapLinearFilter; U.uAtlas.value = at;
    city.board.material.uniforms.uMoon.value = moon;
    this.solid = uber(); this.solidLite = uber({ lite: true });
    this.chunks = set.geo.chunks((x, y, z) => (x < 0 ? 0 : 100) + Math.floor((z + 40) / 8)).map((c) => { const m = new THREE.Mesh(c.geometry, this.solid); m.userData.c = c.geometry.boundingSphere.center; scene.add(m); return m; });
    scene.add(new THREE.Mesh(set.faces.geometry(), faceMaterial()), city.group);
    this.figure = new Figure(scene); await this.figure.load(); this.figure.update(0);
    this.build(this.tierName);
    await this.compile();
    const t = this.traffic, moving = [t.taxi, t.second, t.far, t.dots, t.beacons];
    moving.forEach((m) => (m.visible = false)); this.captureEnv(o.env); moving.forEach((m) => (m.visible = true));
    scene.traverse((m) => { if (m !== this.ground.mesh) m.layers.enable(LAYER_MIRROR); });
    this.chunks.forEach((m) => m.layers.enable(LAYER_SHADOW)); this.figure.root.traverse((m) => m.layers.enable(LAYER_SHADOW));
  }

  // hand every program to the driver at once; it compiles them on all cores while the page stays alive
  async compile() {
    const r = this.renderer, c = this.camera, f = this.figure;
    await Promise.all([this.scene, this.rain.scene, f.inner.userData.s, f.outer.userData.s, passSet()].map((s) => r.compileAsync(s, c)));
  }

  // everything that depends on the quality tier
  build(name) {
    forget();
    this.tierName = name; const o = (this.tier = TIERS[name]);
    if (this.ground) this.scene.remove(this.ground.mesh);
    this.ground = new Ground(o); this.atmos = new Atmos(o, this.set.plumes); this.post = new Post(o); this.rain = new Rain(o, this.set);
    this.scene.add(this.ground.mesh);
    if (this.w) this.resize(this.w, this.h);
  }

  captureEnv(size) {
    const rt = new THREE.WebGLCubeRenderTarget(size, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(6, 60).rotateX(-Math.PI / 2).translate(0, 0, -6), new THREE.ShaderMaterial({ fragmentShader: 'void main(){ gl_FragColor = vec4(.03, .028, .027, 1.); }' }));
    this.scene.add(floor); this.ground.mesh.visible = false;
    const cc = new THREE.CubeCamera(0.1, 400, rt); cc.position.copy(U.uEnvPos.value);
    const auto = this.renderer.autoClear; this.renderer.autoClear = true; U.uLin.value = 1; U.uTime.value = 3; cc.update(this.renderer, this.scene); U.uLin.value = 0; this.renderer.autoClear = auto;
    this.scene.remove(floor); this.ground.mesh.visible = true; floor.geometry.dispose(); floor.material.dispose();
    U.uEnv.value = rt.texture; U.uEnvLod.value = Math.log2(size);
    const f = fluenceAt(...U.uEnvPos.value.toArray()); U.uEnvA.value = f[0] * 0.2126 + f[1] * 0.7152 + f[2] * 0.0722;
  }

  // internal picture size; the film pass scales it to the canvas and adds grain at canvas resolution
  resize(w, h) {
    w = Math.max(160, Math.round(w / 8) * 8); h = Math.round((w * 9) / 16); this.w = w; this.h = h; const o = this.tier;
    this.rt?.dispose(); this.rt = target(w, h, { depth: 'tex', samples: o.msaa });
    this.ground.resize(w * o.refl, h * o.refl); this.atmos.resize(w, h); this.post.resize(w, h);
    U.uRes.value.set(w, h);
  }
  output(w, h) { this.renderer.setSize(w, h, false); }

  // camera now and half a shutter ago, misbehaving signs, cars, person
  pose(T) {
    U.uTime.value = T;
    const cam = this.camera, s = applyCamera(cam, T); s.L = s.shot.look;
    this.vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    applyCamera(this.prevCam, T - SHUTTER, s.i); this.vpPrev.multiplyMatrices(this.prevCam.projectionMatrix, this.prevCam.matrixWorldInverse);
    this.flicker(T); this.traffic.update(T); this.figure.update(T); this.kickers(s);
    return s;
  }

  // Group 1 is VACANCY: it stutters and dies just before the film starts over.
  flicker(T) {
    const F = U.uFlick.value, off = [[2.31, 2.36], [7.05, 7.09], [16.05, 16.1], [17.32, 17.36], [17.41, 17.44], [18.66, 18.74], [18.84, 18.88], [18.98, 19.1], [19.18, 19.36], [19.42, 21]];
    let a = 0.94 + 0.06 * noise1(T * 31, 3); for (const [x, y] of off) if (T >= x && T < y) a = 0.02; if (T > 18.6) a *= 0.72 + 0.28 * hash1(Math.floor(T * 24)); F[1] = a;
    const st = Math.floor(T * 1.7) % 2; F[2] = st ? 1 : 0.03; F[3] = st ? 0.03 : 1;
    const c = (T * 0.9) % 1; for (let i = 0; i < 3; i++) F[4 + i] = 0.35 + 0.75 * Math.max(0, 1 - Math.abs(((c * 3.4 - (2 - i)) + 3.4) % 3.4) * 0.85);
    F[7] = hash1(Math.floor(T * 11)) < 0.16 ? 0.1 : 0.85 + 0.15 * noise1(T * 23, 9);
    U.uPLp.value[2].set(-2.1, 5.9, 1.75, 0.35); U.uPLc.value[2].set(1.9, 0.5, 0.3).multiplyScalar(a);
  }

  // Close shot only: the signs just ahead of the person give a teal edge on the left and an amber one on the right.
  kickers(s) {
    const P = U.uPLp.value, C = U.uPLc.value, on = s.i === 2 ? 1 : 0;
    C[3].set(0.12, 1.0, 1.05).multiplyScalar(2.1 * on); P[3].set(-1.9, 2.15, -14.0, 0.12);
    if (on) { C[1].set(1.0, 0.30, 0.08).multiplyScalar(2.7); P[1].set(1.75, 2.0, -13.9, 0.12); }
  }

  frame(T) { this.draw(this.pose(T), T); }

  draw(s, T) {
    const r = this.renderer, cam = this.camera, o = this.tier, L = s.L || {}, post = this.post, air = this.atmos.look;
    const ad = this.city.board.material.uniforms; ad.uAd.value = s.i === 3 ? Math.min(1, Math.max(0, s.u - 0.14) * 2.6) : 0; ad.uGlitch.value = s.i === 3 ? 1 : 0.25;
    const g = this.ground.mat.uniforms; g.uF0.value = L.f0 ?? 0.035; if (!this.still) g.uRipK.value = L.rip ?? 1;
    this.rain.u.uAmt.value = air.uRain.value = L.rain ?? 1; air.uSteam.value = L.steam ?? 1; air.uFog.value = o.fog * (L.fog ?? 1);
    for (const m of this.chunks) m.renderOrder = m.userData.c.distanceTo(cam.position); // front to back

    this.traffic.renderShadow(r, this.scene);
    const lowest = cam.rotation.x - (cam.fov * Math.PI) / 360 - Math.abs(Math.sin(cam.rotation.z)) * 0.5; // steepest view ray
    if ((this.ground.mesh.visible = lowest < 0.02)) {
      if (o.lite) this.chunks.forEach((m) => (m.material = this.solidLite));
      this.ground.render(r, this.scene, cam, LAYER_MIRROR);
      if (o.lite) this.chunks.forEach((m) => (m.material = this.solid));
    }
    r.setRenderTarget(this.rt); r.setClearColor(0, 1); r.clear(); r.render(this.scene, cam);

    const depth = this.rt.depthTexture;
    this.atmos.setCamera(cam, depth); this.atmos.comp.u.uDof.value.set(s.ap, s.focus, s.max, 0);
    this.atmos.render(r, this.rt.texture, post.r.hdr);
    post.dof(r, s.max);
    if (o.mbTaps && s.shot) { this.traffic.renderVelocity(r, post.r.vel, this.vp, this.vpPrev, depth, cam, SHUTTER); post.motion(r, cam, this.vp, this.vpPrev, depth, post.r.vel.texture); }
    this.umbrella(cam);
    this.rain.umbrella(this.figure); this.rain.update(cam, s, depth, this.w, this.h);
    r.setRenderTarget(post.r.hdr2); r.render(this.rain.scene, cam);
    const f = post.film.u; f.uExp.value = 1.6 * (L.exp ?? 1); f.uBlack.value = s.black ?? L.black ?? 0.002; f.uTime.value = T;
    post.finish(r, post.r.hdr2);
  }

  // clear vinyl: far side, then near side, each refracting everything drawn so far
  umbrella(cam) {
    const r = this.renderer, f = this.figure, P = this.post, u = f.cu; u.tDepth.value = this.rt.depthTexture; u.uNear.value = cam.near; u.uFar.value = cam.far; u.uRes.value.set(this.w, this.h); cam.getWorldDirection(u.uFwd.value);
    const d = f.root.position.distanceTo(cam.position); u.uDetail.value = 1 - Math.min(1, Math.max(0, (d - 7) / 9)) * 0.85; u.tBack.value = P.r.hdr3.texture;
    for (const m of this.tier.lite && d > 8 ? [f.outer] : [f.inner, f.outer]) { P.copy(r, P.r.hdr2, P.r.hdr3); r.setRenderTarget(P.r.hdr2); r.render(m.userData.s, cam); }
  }

  // GPU milliseconds of one frame, measured by forcing a read-back
  time(T, n = 2) {
    const gl = this.renderer.getContext(), px = new Uint8Array(4), sync = () => { this.renderer.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
    this.frame(T); sync(); const t = performance.now(); for (let i = 1; i <= n; i++) this.frame(T + i * 0.02); sync(); return (performance.now() - t) / n;
  }

  // ---- hooks for tools/ ----
  seek(T) { this.frame(T); return this.canvas.toDataURL('image/jpeg', 0.93); }
  quiet() { this.rain.scene.visible = false; this.post.film.u.uGrain.value = 0; U.uFlick.value.fill(1); this.flicker = () => {}; this.ground.mat.uniforms.uRipK.value = 0; this.still = true; }
  dump(tex, k = 1) {
    this._dbg ||= pass('uniform sampler2D t; uniform float k; void main(){ vec3 c = texture(t, vUv).rgb*k; o = vec4(pow(c/(1. + c), vec3(1./2.2)), 1.); }', { t: { value: null }, k: { value: 1 } });
    this._dbg.u.t.value = tex; this._dbg.u.k.value = k; draw(this.renderer, this._dbg, null); return this.canvas.toDataURL('image/jpeg', 0.93);
  }
  free(pos, look, fov, o = {}) {
    U.uTime.value = o.T || 2; this.traffic.update(U.uTime.value); this.figure.update(U.uTime.value); const c = this.camera; c.position.set(...pos); c.up.set(0, 1, 0); c.lookAt(...look); c.fov = fov; c.updateProjectionMatrix(); c.updateMatrixWorld(true);
    this.draw({ i: 0, u: 0, ap: o.ap ?? 0, focus: o.focus ?? 10, max: o.max ?? 0 }, U.uTime.value); return this.canvas.toDataURL('image/jpeg', 0.93);
  }
}
