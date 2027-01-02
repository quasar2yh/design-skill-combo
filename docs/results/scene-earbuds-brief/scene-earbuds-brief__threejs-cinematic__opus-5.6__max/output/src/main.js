import * as THREE from 'three';
import bytes from './product.bin';
import { U, makeMaterials } from './materials.js';
import { unpack, makeBud, makeCase } from './product.js';
import { makeStage } from './stage.js';
import { Post } from './post.js';
import { setLights } from './rig.js';
import { film, DURATION, CUTS } from './film.js';
import { COPY } from './copy.js';
import { makeType } from './type.js';

// Sample counts per tier. `lite` is for software rendering (no GPU), everything else plays `full`;
// what differs between GPUs is only the render scale, measured before the film starts.
// budget: ms per frame aimed for, easy / slow: frame intervals that allow / force another scale.
const TIERS = {
  full: { grain: 10, floor: 8, taps: 40, msaa: 4, dof: 0.5, width: 2560, budget: 13.5, easy: 17.5, slow: 21 },
  lite: { grain: 5, floor: 4, taps: 12, msaa: 0, dof: 0.5, width: 1280, budget: 62, easy: 40, slow: 110 },
};
const SCALES = [1, 0.85, 0.72, 0.6, 0.5];

const Q = new URLSearchParams(location.search); // ?t=12.5 holds one frame, any tier value can be overridden
const stageEl = document.getElementById('stage'), canvas = document.getElementById('gl'), bar = document.getElementById('load');
const nap = () => new Promise((r) => setTimeout(r));

async function boot() {
  const progress = (k) => { bar.style.transform = `scaleX(${k})`; };
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  renderer.autoClear = false; renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  const gl = renderer.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info');
  const software = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  const tier = { ...(software ? TIERS.lite : TIERS.full) };
  for (const k in tier) if (Q.has(k)) tier[k] = +Q.get(k);
  progress(0.1); await nap();

  /* ---------- scene ---------- */
  const geo = unpack(bytes), mats = makeMaterials(tier), type = makeType(stageEl);
  const scene = new THREE.Scene(), hero = new THREE.Group();
  const budR = makeBud(geo, mats, 1), budL = makeBud(geo, mats, -1), pod = makeCase(geo, mats);
  hero.add(budR, budL, pod);
  const st = makeStage(tier);
  scene.add(hero, st.table, st.back);
  const cam = new THREE.PerspectiveCamera(20, 16 / 9, 4, 6000);
  const post = new Post(renderer, tier);

  // words on the product: the engraved glyph and the foil stamp inside the lid
  const print = (w, h, blur, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'left';
    g.translate(-2 * w, 0); g.shadowColor = '#fff'; g.shadowBlur = 2 * blur; g.shadowOffsetX = 2 * w; draw(g); // only the soft shadow of the letters lands on the sheet (canvas filters are missing in Safari)
    const t = new THREE.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; return t;
  };
  const middle = (g, str, x, y, gap = 0) => { const m = g.measureText(str), at = [...str].map((c) => g.measureText(c).width + gap); x -= (at.reduce((a, b) => a + b) - gap) / 2; y += (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2; [...str].forEach((c, i) => { g.fillText(c, x, y); x += at[i]; }); };
  await Promise.all([['500', COPY.glyph], ['300', COPY.name + COPY.tag], ['200', COPY.name + COPY.line.join(' ')]].map(([w, s]) => document.fonts.load(`${w} 64px Hahmlet`, s)));
  U.uGlyph.value = print(512, 512, 3.2, (g) => { g.font = '500 352px Hahmlet, serif'; middle(g, COPY.glyph, 256, 256); });
  U.uFoil.value = print(1024, 512, 0.8, (g) => { g.font = '300 92px Hahmlet, serif'; middle(g, COPY.name, 512, 256, 12); });
  progress(0.3);

  /* ---------- one frame ---------- */
  let scale = +(Q.get('scale') ?? 1);
  function resize() {
    const w = Math.max(320, Math.min(tier.width, Math.round(stageEl.clientWidth * (+Q.get('dpr') || Math.min(devicePixelRatio, 2))))), h = Math.round((w * 9) / 16);
    renderer.setSize(w, h, false);
    post.setSize(Math.round(w * scale), Math.round(h * scale), w, h);
  }
  const eye = new THREE.Vector3(), v = new THREE.Vector3(), glow = new THREE.Vector3();
  function pose(S) {
    const C = S.cam, roll = C.roll || 0;
    cam.fov = C.fov; cam.position.fromArray(C.p); cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(...C.l); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    eye.copy(cam.position);
    for (const [o, s] of [[budR, S.budR], [budL, S.budL]]) {
      o.visible = !!s; if (!s) continue;
      o.position.fromArray(s.p);
      if (s.q) o.quaternion.fromArray(s.q); else o.rotation.set(...s.r, 'YXZ');
      o.userData.setSeated(s.seat || 0);
    }
    pod.visible = !!S.pod;
    if (S.pod) { pod.position.fromArray(S.pod.p); pod.rotation.set(...S.pod.r, 'YXZ'); pod.userData.open(S.pod.open); U.uLidOpen.value = Math.min(1, Math.max(0, S.pod.open / 0.9)); }
    setLights(S.lights);
    const T = S.table; st.table.visible = !!T; U.uFloorK.value = T ? 1 : 0;
    if (T) {
      st.S.uPhi.value = T.phi || 0;
      for (let i = 0; i < 3; i++) st.S.uSt.value[i].set(...(T.stones[i] || [0, 0, 1, 0]));
      st.S.uWave.value.set(...(T.wave || [0, 0.05, 0, 60]));
      for (const [k, d] of Object.entries({ uPitch: 1.7, uTheta: 0.34, uLand: 0.34, uReflK: 1 })) st.S[k].value = T[k] ?? d;
    }
    const B = S.bg; glow.fromArray(B.dir || [0, 0.1, -1]).normalize();
    st.S.uBgA.value.set(glow.x, glow.y, glow.z, B.tight ?? 6); st.S.uBgC.value.fromArray(B.glow || [0, 0, 0]); st.S.uBgBase.value.fromArray(B.base);
    // lens: blur in pixels = K * (1/distance - 1/focus)
    U.uLens.value.set((S.lens.a * post.h) / (2 * Math.tan((C.fov * Math.PI) / 360)), 1 / S.lens.focus, (S.lens.max * post.h) / 1080);
  }
  // part of the picture the mirrored product can fill; outside of it the table skips the lookup
  function mirrorBounds(out) {
    let x0 = 9, y0 = 9, x1 = -9, y1 = -9;
    hero.traverseVisible((o) => {
      if (!o.isMesh) return; const { min, max } = o.geometry.boundingBox;
      for (let i = 0; i < 8; i++) { v.set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z).applyMatrix4(o.matrixWorld).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
    });
    out.set(x0 * 0.5 + 0.485, y0 * 0.5 + 0.485, x1 * 0.5 + 0.515, y1 * 0.5 + 0.515);
  }
  function draw(t, S = film(t)) {
    pose(S); type(S.words);
    st.S.uRefl.value = null;
    if (S.table && st.S.uReflK.value > 0) { // the product seen in the turntable
      hero.scale.y = -1; hero.updateMatrixWorld(true); U.uMirror.value = -1; U.uEye.value.set(eye.x, -eye.y, eye.z);
      mirrorBounds(st.S.uReflBox.value);
      st.table.visible = st.back.visible = false;
      renderer.setRenderTarget(post.rtRefl); renderer.clear(true, true, false); renderer.render(scene, cam);
      hero.scale.y = 1; U.uMirror.value = 1; st.table.visible = st.back.visible = true;
      st.S.uRefl.value = post.rtRefl.texture;
    }
    hero.updateMatrixWorld(true); U.uEye.value.copy(eye);
    st.S.uVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); st.S.uCamI.value.copy(st.S.uVP.value).invert();
    renderer.setRenderTarget(post.rtScene); renderer.clear(true, true, false); renderer.render(scene, cam);
    post.render(U.uLens.value, { uTime: t, ...S.film });
  }
  // draw a frame and wait until the GPU is done with it
  const tick = new MessageChannel(), timed = (t) => new Promise((done) => {
    const a = performance.now(); draw(t);
    const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
    tick.port1.onmessage = () => { if (gl.clientWaitSync(s, 0, 0) === gl.TIMEOUT_EXPIRED) tick.port2.postMessage(0); else { gl.deleteSync(s); done(performance.now() - a); } };
    tick.port2.postMessage(0);
  });
  addEventListener('resize', () => { dirty = true; }); let dirty = false;
  canvas.addEventListener('webglcontextrestored', () => location.reload());

  /* ---------- get ready in the dark ---------- */
  resize(); pose(film(0));
  const build = gl.getExtension('KHR_parallel_shader_compile') ? 'compileAsync' : 'compile';
  await renderer[build](scene, cam); progress(0.7); await nap();
  await renderer[build](post.programs(), post.cam); progress(0.85); await nap();
  for (const t of [2.4, 7, 11.8, 14.2]) await timed(t);
  if (!Q.has('scale')) { // the largest render scale that holds the frame rate on this machine
    if (software) { scale = 0.6; resize(); await timed(11.8); }
    const from = performance.now(); let worst = 0;
    for (const t of [11.8, 2.4, 14.2]) { let best = 1e9; for (let i = 0; i < 4 && performance.now() - from < 700; i++) best = Math.min(best, await timed(t + i * 0.02)); if (best < 1e9) worst = Math.max(worst, best / (scale * scale)); }
    let i = SCALES.findIndex((s) => worst * s * s <= tier.budget); if (i < 0) i = SCALES.length - 1;
    for (; ; i++) { // the last passes run at canvas size, so check the guess
      scale = SCALES[i]; resize(); await timed(11.8);
      if (i === SCALES.length - 1 || Math.min(await timed(11.8), await timed(11.82)) < tier.budget * 1.12) break;
    }
  }
  progress(1);

  if (Q.has('t') || Q.has('hold')) { bar.hidden = true; canvas.style.opacity = 1; draw(+(Q.get('t') ?? 0)); Object.assign(window, { __draw: draw, __api: { renderer, post, U, st, THREE, film, get scale() { return scale; } }, __ready: true }); return; }

  /* ---------- play: picture = film(clock), forever ---------- */
  let t0 = 0, last = 0, shot = 0, n = 0, sum = 0, calm = true, locked = false;
  const shift = (d) => { const i = SCALES.indexOf(scale) + d; if (i >= 0 && i < SCALES.length) { scale = SCALES[i]; dirty = true; } };
  function frame(now) {
    requestAnimationFrame(frame);
    t0 ||= now; const S = film((now - t0) / 1000), dt = now - last; last = now;
    if (dt < 1000) { n++; sum += dt; }
    if (S.shot !== shot) { // the render scale only changes on a cut, where nobody can see it
      const avg = sum / Math.max(1, n);
      if (avg > tier.easy) calm = false;
      if (n > 8 && avg > tier.slow) { locked = true; shift(1); }
      if (S.shot === 0) { if (calm && !locked) shift(-1); calm = true; }
      shot = S.shot; n = sum = 0;
    }
    if (dirty) { dirty = false; resize(); }
    draw(S.t, S);
  }
  await nap(); bar.style.opacity = 0; canvas.style.opacity = 1;
  requestAnimationFrame(frame);
  window.__ready = true;
}

boot().catch((e) => {
  console.error(e); bar.hidden = true;
  const p = document.createElement('p'); p.className = 'note'; p.textContent = '이 장면은 WebGL 2가 켜진 브라우저에서 재생됩니다. 브라우저의 하드웨어 가속을 켜고 새로고침해 주세요.';
  stageEl.append(p);
});
