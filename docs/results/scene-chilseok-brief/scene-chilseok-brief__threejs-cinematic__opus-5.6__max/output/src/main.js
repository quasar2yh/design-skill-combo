// Chilseok: 20 seconds, looped. Stage, light, film clock and adaptive quality.
import * as THREE from 'three';
import { U, bakeNoise, MOON_DIR } from './core.js';
import { DUR, clamp, smooth, deckY } from './world.js';
import { bakeSky, makeSky } from './sky.js';
import { makeRiver } from './river.js';
import { makeRidges, makeCloudSea } from './land.js';
import { makeBanks } from './banks.js';
import { makeRain } from './rain.js';
import { Flock } from './birds.js';
import { Lanterns } from './lantern.js';
import { Jiknyeo, Gyeonu, initPeopleTextures, plain } from './people.js';
import { jiknyeoPose, gyeonuPose, feetOf, T_TOUCH } from './acting.js';
import { loadFont, openingTitle, closingLine } from './title.js';
import { Post } from './post.js';
import { shotAt, setCamera } from './shots.js';

const HOLD = new URLSearchParams(location.search).has('hold'); // ?hold: draw on demand through __film.seek(t)
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const breathe = () => new Promise(r => setTimeout(r, 0));

// Render width, effect samples, share of grass blades and star grains, bird detail; best first. Effects scale with the picture, so the look does not change.
const LEVELS = [
  { w: 2560, msaa: 4, dof: 44, mist: 24, mb: 12, bloom: 6, geo: 1, lod: 1 }, { w: 1920, msaa: 4, dof: 44, mist: 24, mb: 12, bloom: 6, geo: 1, lod: 1 },
  { w: 1600, msaa: 4, dof: 34, mist: 20, mb: 10, bloom: 6, geo: 1, lod: 1 }, { w: 1280, msaa: 4, dof: 26, mist: 16, mb: 8, bloom: 6, geo: .85, lod: 1 },
  { w: 1024, msaa: 4, dof: 20, mist: 12, mb: 6, bloom: 5, geo: .6, lod: 1.2 }, { w: 800, msaa: 2, dof: 14, mist: 10, mb: 5, bloom: 5, geo: .4, lod: 1.6 }, { w: 800, msaa: 0, dof: 7, mist: 6, mb: 0, bloom: 4, geo: .14, lod: 3 },
];

async function boot() {
  const stage = document.getElementById('stage'), renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  renderer.autoClear = false; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping; renderer.setPixelRatio(1); renderer.setClearColor(0x000000, 1);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const canvas = renderer.domElement, gl = renderer.getContext(); stage.prepend(canvas);
  canvas.addEventListener('webglcontextlost', e => e.preventDefault()); canvas.addEventListener('webglcontextrestored', () => location.reload());

  // ---------------------------------------------------------------- the set
  await loadFont(); bakeNoise(renderer); bakeSky(renderer, 4096, 1024); await breathe();
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 16 / 9, .1, 4000), camP = cam.clone();
  const sky = makeSky(), river = makeRiver(), titles = [openingTitle(), closingLine()]; scene.add(sky, makeCloudSea(), makeRidges(), river); await breathe();
  const flock = new Flock(), banks = makeBanks(); scene.add(flock.group, banks.group); await breathe();
  initPeopleTextures(); const J = new Jiknyeo(), G = new Gyeonu(), lanterns = new Lanterns(), rain = makeRain(); scene.add(J.root, G.root, lanterns.group);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.010, .014, 1, 8).translate(0, .5, 0), plain(0x4a3020, .7)); pole.frustumCulled = false; scene.add(pole);

  // light: the half moon behind, the luminous river from below, a breath of fill, two lights that follow the nearest lanterns
  const moon = new THREE.DirectionalLight(0xffffff, 5.2); moon.color.setRGB(.74, .84, 1); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); moon.shadow.bias = -.0006; moon.shadow.normalBias = .018; moon.shadow.radius = 3;
  { const c = moon.shadow.camera; c.left = c.bottom = -3.4; c.right = c.top = 3.4; c.near = 1; c.far = 60; }
  const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1); hemi.color.setRGB(.105, .172, .330); hemi.groundColor.setRGB(.120, .260, .360);
  const fill = new THREE.DirectionalLight(0xffffff, .26); fill.color.setRGB(.70, .82, 1); fill.position.set(-6, 7, 14);
  const glow = [0, 1].map(() => { const l = new THREE.PointLight(0xffffff, 0, 9, 1.7); l.color.setRGB(1, .50, .20); return l; }); scene.add(moon, moon.target, hemi, fill, ...glow);

  // ---------------------------------------------------------------- picture size and effect budget
  const post = new Post(renderer), shown = () => stage.clientWidth * Math.min(window.devicePixelRatio || 1, 2); let level = 1;
  function fit() {
    const q = LEVELS[level], w = Math.max(320, Math.round(Math.min(q.w, shown()) / 2) * 2), h = Math.round(w * 9 / 32) * 2;
    Object.assign(post.q, { msaa: q.msaa, dof: q.dof, mist: q.mist, mb: q.mb, bloom: q.bloom }); if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false); post.setSize(w, h);
    for (const m of [...banks.grass, river.userData.motes]) { const g = m.geometry; g.userData.full ??= g.instanceCount; g.instanceCount = Math.round(g.userData.full * q.geo); }
  }
  let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(fit, 120); });

  // ---------------------------------------------------------------- one frame, a pure function of film time
  const film = { dbg: null }, frustum = new THREE.Frustum(), VP = new THREE.Matrix4(), ball = new THREE.Sphere(V(), 2.8); let tick = 0;
  function play(fig, P, live) { // cloth is rebuilt only for a figure in view, and less often when it is a few pixels tall
    const was = fig.root.visible; ball.center.set(P.x, P.y + 1, P.z); fig.root.visible = frustum.intersectsSphere(ball); if (!fig.root.visible) return;
    const far = ball.center.distanceTo(cam.position) * Math.tan(cam.fov * Math.PI / 360) > 8; if (!live || !far || !was || tick % 4 === 0) fig.update(P);
  }
  function frame(T, live = false) {
    T = ((T % DUR) + DUR) % DUR; U.uT.value = T; tick++; const loop = T > DUR / 2 ? T - DUR : T; // seconds from the loop point
    const shot = shotAt(T), C = setCamera(cam, shot, T, 16 / 9), dof = [shot.dof[0], C.focus ?? shot.dof[1], shot.dof[2]]; { const k = Math.exp(-Math.pow(loop / .55, 2)); dof[0] += 14 * k; dof[2] += 20 * k; }
    const Tp = Math.max(shot.t0, T - (shot.mb ?? 1) / 48); setCamera(camP, shot, Tp, 16 / 9); let prev = Tp < T ? new THREE.Matrix4().multiplyMatrices(camP.projectionMatrix, camP.matrixWorldInverse) : null;
    const d = film.dbg; if (d) { cam.fov = d.fov || 35; cam.position.set(...d.p); cam.up.set(0, 1, 0); cam.lookAt(...d.l); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); dof.splice(0, 3, ...(d.dof || [0, 10, 0])); prev = null; }
    frustum.setFromProjectionMatrix(VP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const lens = { p: cam.position, f: V(0, 0, -1).applyQuaternion(cam.quaternion), r: V(1, 0, 0).applyQuaternion(cam.quaternion), u: V(0, 1, 0).applyQuaternion(cam.quaternion) };

    // lettering: the title and the two star names over the first shot, one line over the last
    const open = T < 3.5, star = open ? smooth(.8, 2.3, T) * (1 - smooth(3.2, 3.5, T)) : 0, { lines, labels } = sky.userData; lines.material.uniforms.uA.value = star; for (const o of [lines, ...labels]) o.visible = star > 0;
    const title = open ? { tex: titles[0], a: smooth(.55, 2, T), o: 1 - smooth(3.15, 3.48, T), r: [.90, .42] } : { tex: titles[1], a: smooth(17.95, 19, T), o: T > 17.5 ? 1 - smooth(19.5, 19.8, T) : 0, r: [.90, .44] }; if (title.o <= 0) title.a = 0;

    // the meeting: a wave of wings runs out along the bridge, the river brightens, starlight rain falls
    const lant = clamp((T - 8.75) / 1.55), wave = T > T_TOUCH ? (T - T_TOUCH) * 5.2 : 0, rainOn = smooth(15.3, 16.8, T) * (1 - smooth(19.1, 19.75, T));
    U.uLantOn.value = lant; U.uGather.value = smooth(T_TOUCH, 16.4, T) * (1 - smooth(18.6, 19.7, T)); rain.userData.uOn.value = rainOn;

    const PJ = jiknyeoPose(T), PG = gyeonuPose(T); play(J, PJ, live); play(G, PG, live); const [bl, br] = d || !shot.banks ? [1, 1] : shot.banks; banks.left.visible = !!bl; banks.right.visible = !!br; if (bl) banks.ox.update(T, clamp((T - 4) / 1.5)); // only the shore in view
    const focus = V((PJ.x + PG.x) / 2); if (Math.abs(PJ.x - PG.x) > 7) focus.x = Math.abs(cam.position.x - PJ.x) < Math.abs(cam.position.x - PG.x) ? PJ.x : PG.x; focus.y = deckY(focus.x) + .85;
    moon.target.position.copy(focus); moon.position.copy(focus).addScaledVector(MOON_DIR, 30); moon.target.updateMatrixWorld();

    const hand = T < 9.3 ? { p: V(PG.x + .98, PG.y + .86, PG.z + .36), on: 1 } : null, n = lanterns.update(T, lant, hand); pole.visible = !!hand && G.root.visible;
    if (pole.visible) { const g = G.hand[1].group; g.updateMatrix(); const a = V(.002, -.030, .074).applyMatrix4(g.matrix).applyMatrix4(G.root.matrix), d = hand.p.clone(); d.y += .475; d.sub(a); const L = d.length(); pole.position.copy(a).addScaledVector(d, -.22); pole.scale.set(1, L * 1.24, 1); pole.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }
    const near = lanterns.pos.slice(0, n).sort((a, b) => Math.hypot(a.x - focus.x, a.y - focus.y, a.z - focus.z) - Math.hypot(b.x - focus.x, b.y - focus.y, b.z - focus.z));
    glow.forEach((l, i) => { const e = near[i]; l.intensity = e ? (hand ? 1.7 : 6) * e.w : 0; if (e) l.position.set(e.x, e.y - .02, e.z); }); if (T > 5.2 && T < 6.9) { glow[1].position.set(22.0, 5.2, 4.3); glow[1].intensity = 2.6; } // unseen lamp for her face

    flock.uni.uFeet.value[0].set(PJ.x, PJ.y, PJ.z, .42); flock.uni.uFeet.value[1].set(PG.x, PG.y, PG.z, .30);
    const see = d ? null : T > 5.2 && T < 6.9 ? { p: cam.position, q: V(PJ.x, PJ.y + 1.38, PJ.z), r: .85 } : { p: cam.position, q: cam.position.clone().addScaledVector(lens.f, 2.4), r: .7 };
    const frame5 = !d && T >= 12.5 && T < 17.2 ? { p: cam.position, q: cam.position.clone().addScaledVector(lens.f, 90), r: .4, cone: .17 * smooth(13.0, 14.6, T) } : null; // the two faces and the moon stay clear
    flock.update(T, cam, { lodBias: LEVELS[level].lod, see, frame: frame5, lens: d ? null : lens, lant, wave, feet: feetOf(PJ, PG), clear: smooth(12.5, 13.6, T) * (1 - smooth(17.3, 18.6, T)) });
    post.render(scene, cam, prev, { dof, edge: d ? 0 : shot.edge, mist: shot.mist, exp: shot.exp ?? .62, fade: 1 - .94 * Math.exp(-Math.pow(loop / .075, 2)), lamp: new THREE.Vector4(), title, overlay: rainOn > 0 ? rain : null,
      obj: [new THREE.Vector4(PJ.x, PJ.y, PJ.z, 1), new THREE.Vector4(PG.x, PG.y, PG.z, .62)], objV: new THREE.Vector2(PJ.x - jiknyeoPose(Tp).x, PG.x - gyeonuPose(Tp).x) });
    return shot;
  }

  // ---------------------------------------------------------------- warm-up: compile every shader before the first visible frame, then size the picture to this GPU
  const px = new Uint8Array(4), wait = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px), ext = gl.getExtension('WEBGL_debug_renderer_info'), gpu = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '';
  let slow = /swiftshader|llvmpipe|software|basic render/i.test(gpu); if (slow) level = LEVELS.length - 1; while (level < LEVELS.length - 1 && LEVELS[level + 1].w >= shown()) level++; fit();
  await Promise.all([renderer.compileAsync(scene, cam), renderer.compileAsync(rain, cam), ...post.passes.map(p => renderer.compileAsync(p.scene, p.camera))]);
  const t0 = performance.now(); for (const t of [1.4, 4.4, 6.0, 8.0, 9.6, 10.4, 13.2, 16.9, 18.8, .1]) {
    frame(t); wait(); if (t === 1.4 && !slow) { const a = performance.now(); frame(1.42); wait(); if (performance.now() - a > 160) { slow = true; level = LEVELS.length - 1; fit(); } }
    await breathe(); if (performance.now() - t0 > (slow ? 900 : 9000)) break;
  }
  function cost(ts) { const a = performance.now(); let c = 0; for (const t of ts) { const b = performance.now(); frame(t); c += performance.now() - b; } wait(); return [c / ts.length, (performance.now() - a) / ts.length]; }
  if (!HOLD && !slow) { // time the three heaviest moments until the GPU has left its idle clocks, keep the best pass
    const W0 = canvas.width, t1 = performance.now(); let cpu = 1e9, all = 1e9, spent = 0, steady = false;
    do {
      const tests = [1.4, 13.2, 10.4].map(t => cost([t, t + .02, t + .04, t + .06])), a = Math.max(...tests.map(x => x[1])); steady = a > all * .94; all = Math.min(all, a); cpu = Math.min(cpu, Math.max(...tests.map(x => x[0])));
      await breathe(); spent = performance.now() - t1;
    } while (all > 9 && spent < 1500 && !(steady && spent > 600));
    const guess = (q) => Math.max(cpu, all * (.06 + Math.pow(Math.min(q.w, shown()) / W0, 2) * (.58 + .28 * q.dof / 44 + .08 * q.mist / 24)));
    level = LEVELS.findIndex(q => guess(q) < 13.5); if (level < 0) level = LEVELS.length - 1; if (level === 0 && shown() <= 1920) level = 1; fit(); frame(0); wait(); film.guess = { cpu, all, level };
  }

  window.__film = Object.assign(film, { ready: true, seek: frame, info: gpu, post, renderer, cam, scene, flock, banks, rain, J, G, lanterns });
  let clock = 0; Object.defineProperty(film, 'T', { get: () => clock % DUR }); document.body.classList.add('on'); if (HOLD) return;

  // ---------------------------------------------------------------- film clock: real time, so slow machines drop frames but never slow the story; it waits while the tab is hidden
  let last = 0, shotNow = null, pending = 0, locked = false, before = 0, span = 0; const dts = []; document.addEventListener('visibilitychange', () => { last = 0; });
  const step = (now) => {
    requestAnimationFrame(step); if (gl.isContextLost()) return;
    const dt = last ? Math.max(0, now - last) / 1000 : 0; last = now; clock += dt; const shot = frame(clock, true);

    // lower the picture one level when the GPU cannot keep up: at the next cut, or at once when it is badly behind
    if (dt > 0) { dts.push(dt); span += dt; }
    if (dts.length >= 40 || (span > 1.5 && dts.length >= 5)) {
      const med = dts.sort((a, b) => a - b)[dts.length >> 1]; dts.length = span = 0;
      if (before) { locked = med > before * .93; before = 0; } // lowering did not help: the limit is elsewhere (30 Hz screen, power saving)
      pending = !locked && med > .0225 && level < LEVELS.length - 1 ? med : 0;
    }
    if (pending && (shot !== shotNow || pending > .045)) { before = pending; do level++; while (level < LEVELS.length - 1 && LEVELS[level].w >= shown()); fit(); pending = dts.length = span = 0; }
    shotNow = shot;
  };
  requestAnimationFrame(step);
}

boot().catch((e) => { console.error(e); document.body.classList.add('fail'); });
