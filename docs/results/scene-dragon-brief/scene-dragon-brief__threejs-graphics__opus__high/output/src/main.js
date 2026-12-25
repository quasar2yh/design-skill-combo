// 천 년의 잠 — 20 s looping cinematic. Entry point: timeline, cameras, render graph.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { ATMO, SkyLUT, makeSkyDome, sunTransmittance, skyAmbient } from './atmosphere.js';
import { buildTerrain, buildHeightTexture, setTerrainSeed, PLATFORM_Y } from './terrain.js';
import { buildCloudTextures, CloudPass, CLOUD } from './clouds.js';
import { Dragon } from './dragon.js';
import { Particles } from './particles.js';
import { CompositePass, GradeShader } from './post.js';

const DURATION = 20;
const params = new URLSearchParams(location.search);
const SEED = parseInt(params.get('seed') || '7', 10);
const QUALITY = params.get('q') || 'high';           // 'high' | 'low'
const FIXED_T = params.has('t') ? parseFloat(params.get('t')) : null;
const CAM_OVERRIDE = params.get('cam');               // "x,y,z,tx,ty,tz" in dragon-local metres
let debugMode = parseInt(params.get('debug') || '0', 10); // 0 final,1 no-post,2 clay,3 cloud density,4 cloud terrain shadow
const TIER = QUALITY === 'low'
  ? { cloudScale: 0.33, cloudSteps: 44, shadow: 1024, msaa: 2, maxH: 720, terrain: 0.7 }
  : { cloudScale: 0.5, cloudSteps: 64, shadow: 2048, msaa: 4, maxH: 1080, terrain: 1.0 };

const SUN_AZ = 0.35; // radians from -Z toward +X
const sm = (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;

const stage = document.getElementById('stage');
const canvas = document.getElementById('c');
const loading = document.getElementById('loading');
const titleA = document.getElementById('titleA');
const titleB = document.getElementById('titleB');
const help = document.getElementById('help');

function sunElevationDeg(t) { return -2.4 + 0.72 * t - 0.012 * t * t; }
function sunDirAt(t, out = new THREE.Vector3()) {
  const el = sunElevationDeg(t) * Math.PI / 180;
  return out.set(Math.cos(el) * Math.sin(SUN_AZ), Math.sin(el), -Math.cos(el) * Math.cos(SUN_AZ));
}

async function init() {
  const tInit = performance.now();
  setTerrainSeed(SEED);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
  renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.autoClear = true;

  const shared = {
    tSkyLUT: { value: null }, uSunDir: { value: new THREE.Vector3() }, uSunE: { value: new THREE.Vector3() },
    uSunECloud: { value: new THREE.Vector3() }, uSunEHigh: { value: new THREE.Vector3() }, uAmb: { value: new THREE.Vector3() },
    tCirrus: { value: null }, uTime: { value: 0 }, uHazeBeta: { value: new THREE.Vector3(1.9e-5, 3.0e-5, 5.6e-5) }, uDebug: { value: debugMode }, uSnow: { value: 1 },
  };
  const cloudTex = buildCloudTextures(SEED * 31 + 5);
  shared.tCirrus.value = cloudTex.tCirrus;
  const skyLUT = new SkyLUT(256, 128);
  shared.tSkyLUT.value = skyLUT.target.texture;

  const scene = new THREE.Scene();
  const sky = makeSkyDome(shared);
  scene.add(sky);
  const terrain = buildTerrain(shared, TIER.terrain);
  scene.add(terrain);
  const heightTex = buildHeightTexture();
  const dragon = new Dragon(shared, SEED, Math.PI - SUN_AZ);
  scene.add(dragon.root);

  const sun = new THREE.DirectionalLight(0xffffff, 1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(TIER.shadow, TIER.shadow);
  const sc = sun.shadow.camera;
  sc.left = -34; sc.right = 34; sc.top = 34; sc.bottom = -34; sc.near = 1; sc.far = 600;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
  sun.target.position.set(0, PLATFORM_Y + 4, 0);
  scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, Math.PI);
  scene.add(hemi);

  const fxScene = new THREE.Scene();
  const particles = new Particles(shared, SEED);
  fxScene.add(particles.points);

  const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.5, 60000);

  // render targets
  const depthTex = new THREE.DepthTexture(4, 4, THREE.FloatType);
  const sceneRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: TIER.msaa, depthTexture: depthTex, depthBuffer: true });
  const fxRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
  const clouds = new CloudPass(shared, cloudTex, heightTex);
  clouds.uniforms.uSteps.value = TIER.cloudSteps;

  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }));
  const comp = new CompositePass();
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.32, 0.55, 1.6);
  const grade = new ShaderPass(GradeShader);
  composer.addPass(comp); composer.addPass(bloom); composer.addPass(grade);

  let W = 0, H = 0;
  function resize() {
    const r = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let h = Math.round(r.height * dpr);
    h = Math.min(h, TIER.maxH);
    const w = Math.round((h * 16) / 9);
    if (w === W && h === H) return;
    W = w; H = h;
    renderer.setSize(W, H, false);
    sceneRT.setSize(W, H); fxRT.setSize(W, H);
    clouds.setSize(W, H, TIER.cloudScale);
    composer.setSize(W, H);
    bloom.setSize(W, H);
    camera.aspect = 16 / 9; camera.updateProjectionMatrix();
    particles.uniforms.uRes.value.set(W, H);
    grade.uniforms.uRes.value.set(W, H);
    comp.uniforms.uLowRes.value.set(clouds.target.width, clouds.target.height);
  }
  resize();
  window.addEventListener('resize', resize);

  const clay = new THREE.MeshStandardMaterial({ color: 0x8a8a8a, roughness: 0.9 });

  // ------------------------------------------------------------- camera shots
  const L = (x, y, z) => dragon.toWorld(new THREE.Vector3(x, y, z));
  const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
  function shot(t) {
    const s = { pos: new THREE.Vector3(), target: new THREE.Vector3(), fov: 36, near: 0.5, expo: 1, name: '' };
    if (t < 5.0) {
      const e = ease(t / 5.0);
      s.pos.copy(L(-88, 15, -250)).lerp(L(-30, 7.5, -84), e);
      s.target.copy(L(14, 4, 140)).lerp(L(4, 5, 40), e);
      s.fov = 34; s.expo = lerp(2.4, 1.5, sm(1.5, 5.0, t)); s.name = 'S1 establishing';
    } else if (t < 7.6) {
      const e = ease((t - 5.0) / 2.6);
      const hp = dragon.headWorld();
      const ax = dragon.headAxes();
      const off = new THREE.Vector3().addScaledVector(ax.fwd, lerp(4.6, 3.6, e)).addScaledVector(ax.right, -lerp(5.4, 4.3, e)).add(new THREE.Vector3(0, lerp(2.3, 1.7, e), 0));
      s.pos.copy(hp).add(off);
      s.target.copy(hp).addScaledVector(ax.fwd, 0.6).add(new THREE.Vector3(0, 0.1, 0));
      s.fov = 38; s.expo = 1.25; s.name = 'S2 head';
    } else if (t < 10.0) {
      const e = ease((t - 7.6) / 2.4);
      const eye = dragon.eyeWorld(1);
      const ax = dragon.headAxes();
      const gaze = new THREE.Vector3().addScaledVector(ax.right, -1).addScaledVector(ax.fwd, 0.55).addScaledVector(ax.up, 0.12).normalize();
      const d = lerp(1.45, 0.98, e);
      s.pos.copy(eye).addScaledVector(gaze, d).addScaledVector(ax.up, 0.2).addScaledVector(ax.fwd, 0.28);
      s.target.copy(eye).addScaledVector(ax.fwd, 0.06);
      s.fov = 30; s.near = 0.05; s.expo = 1.2; s.name = 'S3 eye';
    } else if (t < 12.4) {
      const e = ease((t - 10.0) / 2.4);
      s.pos.copy(L(15, 1.6, 24)).lerp(L(18.5, 2.6, 28.5), e);
      s.target.copy(dragon.chestWorld()).lerp(dragon.headWorld(), 0.55);
      s.fov = 40; s.expo = 1.15; s.name = 'S4a rise';
    } else {
      const e1 = ease((t - 12.4) / 2.9), e2 = ease((t - 15.3) / 4.7);
      s.pos.copy(L(-10, 1.7, -36)).lerp(L(-11, 2.4, -42), e1).lerp(L(-13, 4.0, -50), e2);
      const chest = dragon.chestWorld();
      tmpA.copy(chest).add(new THREE.Vector3(0, 3.0, 0));
      // late flight: frame the dragon against the rising sun rather than chasing it upward
      tmpB.copy(s.pos).addScaledVector(sunDirAt(t), 400).add(new THREE.Vector3(0, 30, 0));
      s.target.copy(tmpA).lerp(tmpB, 0.45 * ease((t - 16.0) / 3.0));
      s.fov = lerp(46, 36, ease((t - 16.2) / 3.8));
      s.expo = lerp(0.85, 0.75, e2); s.name = 'S4b unfurl + flight';
      // launch shake
      const k = sm(15.35, 15.5, t) * (1 - sm(15.6, 16.3, t));
      s.target.x += Math.sin(t * 61) * 0.12 * k; s.target.y += Math.sin(t * 47 + 1) * 0.12 * k;
    }
    return s;
  }

  // ------------------------------------------------------------- frame
  const sunDir = new THREE.Vector3();
  const sunUV = new THREE.Vector2();
  let frame = 0;
  function renderAt(t) {
    shared.uTime.value = t;
    shared.uDebug.value = debugMode;
    sunDirAt(t, sunDir);
    shared.uSunDir.value.copy(sunDir);
    const el = sunElevationDeg(t);
    const L3 = [sunDir.x, sunDir.y, sunDir.z];
    dragon.update(t);
    dragon.root.updateMatrixWorld(true);
    // camera
    const s = shot(t);
    if (CAM_OVERRIDE) {
      const c = CAM_OVERRIDE.split(',').map(Number);
      s.pos.copy(L(c[0], c[1], c[2])); s.target.copy(L(c[3], c[4], c[5]));
      if (c[6]) s.fov = c[6];
    }
    camera.position.copy(s.pos);
    camera.fov = s.fov; camera.near = s.near; camera.far = 60000;
    camera.lookAt(s.target);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
    const camAlt = ATMO.alt0 + camera.position.y;
    // atmosphere-derived light
    const Tobs = sunTransmittance(camAlt, L3);
    const occl = sm(-0.78, -0.25, el);
    const E = Tobs.map((x) => x * ATMO.sunI * occl);
    const Tc = sunTransmittance(ATMO.alt0 + 30, L3);
    const occC = sm(-1.25, -0.55, el);
    const Ec = Tc.map((x) => x * ATMO.sunI * occC);
    const Th = sunTransmittance(9000, L3);
    const Eh = Th.map((x) => x * ATMO.sunI);
    const amb = skyAmbient(camAlt, L3);
    shared.uSunE.value.set(...E); shared.uSunECloud.value.set(...Ec); shared.uSunEHigh.value.set(...Eh); shared.uAmb.value.set(...amb);
    sun.color.setRGB(E[0], E[1], E[2]);
    sun.intensity = 1;
    sun.position.copy(sun.target.position).addScaledVector(sunDir, 300);
    sun.visible = occl > 0.001;
    // single-scattering sky under-predicts skylight; compensate multiple scattering for the fill
    const MS = 2.2;
    hemi.color.setRGB(amb[0] * MS, amb[1] * MS, amb[2] * MS);
    const g = amb.map((a, i) => a * 0.55 * MS + Ec[i] * Math.max(0.02, sunDir.y) * 0.6);
    hemi.groundColor.setRGB(g[0], g[1], g[2]);
    sky.material.uniforms.uNight.value = 1 - sm(-1.0, 2.5, el);
    shared.uSnow.value = 1 - sm(10.7, 12.2, t);
    // passes
    skyLUT.render(renderer, camAlt, sunDir);
    scene.overrideMaterial = debugMode === 2 ? clay : null;
    sky.visible = debugMode !== 2;
    renderer.setRenderTarget(sceneRT);
    renderer.setClearColor(0x000000, 1);
    renderer.render(scene, camera);
    // fx
    particles.simulateTo(t, dragon);
    particles.updateBuffers(t, occl);
    particles.uniforms.tDepth.value = sceneRT.depthTexture;
    particles.uniforms.uNear.value = camera.near; particles.uniforms.uFar.value = camera.far;
    particles.uniforms.uScale.value = H / (2 * Math.tan((camera.fov * Math.PI) / 360));
    renderer.setRenderTarget(fxRT);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    if (debugMode !== 2) renderer.render(fxScene, camera);
    renderer.setClearColor(0x000000, 1);
    // sun screen position
    const sp = camera.position.clone().addScaledVector(sunDir, 1000).project(camera);
    const inFront = sunDir.dot(camera.getWorldDirection(tmpB)) > 0;
    sunUV.set(sp.x * 0.5 + 0.5, sp.y * 0.5 + 0.5);
    const vis = inFront ? (1 - sm(1.0, 1.6, Math.max(Math.abs(sp.x), Math.abs(sp.y)))) * occl : 0;
    const ambTop = amb.map((a) => a * 1.0), ambBot = amb.map((a, i) => a * 0.45 + Ec[i] * 0.02);
    clouds.uniforms.uSteps.value = TIER.cloudSteps;
    clouds.render(renderer, camera, sceneRT, ambTop, ambBot, sunUV, debugMode === 0 ? vis : 0);
    // composite
    const cu = comp.uniforms;
    cu.tScene.value = sceneRT.texture; cu.tDepth.value = sceneRT.depthTexture; cu.tCloud.value = clouds.target.texture;
    cu.tFx.value = fxRT.texture; cu.tRays.value = clouds.raysTarget.texture;
    cu.uNear.value = camera.near; cu.uFar.value = camera.far;
    cu.uExposure.value = s.expo * 0.55;
    cu.uRayGain.value = debugMode === 0 ? 0.55 : 0;
    cu.uDebug.value = debugMode;
    bloom.enabled = debugMode === 0;
    grade.uniforms.uRaw.value = debugMode === 0 ? 0 : 1;
    grade.uniforms.uTime.value = t;
    grade.uniforms.uFade.value = debugMode === 0 ? sm(0.0, 0.8, t) * (1 - sm(19.25, 19.95, t)) : 1;
    composer.render();
    // titles (Korean on-screen text)
    titleA.style.opacity = String(sm(0.8, 1.8, t) * (1 - sm(3.6, 4.6, t)));
    titleB.style.opacity = String(sm(17.6, 18.4, t) * (1 - sm(19.0, 19.6, t)));
    frame++;
    window.__frameInfo = { t, shot: s.name, el, E, frame };
  }

  // ------------------------------------------------------------- loop
  let t0 = performance.now();
  let paused = FIXED_T !== null;
  let tCur = FIXED_T ?? 0;
  window.addEventListener('keydown', (ev) => {
    if (ev.code === 'Space') { paused = !paused; t0 = performance.now() - tCur * 1000; }
    else if (ev.code === 'ArrowRight') { tCur = (tCur + 0.5) % DURATION; t0 = performance.now() - tCur * 1000; }
    else if (ev.code === 'ArrowLeft') { tCur = (tCur - 0.5 + DURATION) % DURATION; t0 = performance.now() - tCur * 1000; }
    else if (ev.key >= '0' && ev.key <= '4') debugMode = parseInt(ev.key, 10);
    else if (ev.key === 'h' || ev.key === 'H') help.style.display = help.style.display === 'block' ? 'none' : 'block';
  });
  loading.style.display = 'none';
  window.__initMs = Math.round(performance.now() - tInit);
  console.log('init ms', window.__initMs);
  // adaptive resolution tier: if the full tier cannot hold ~38 fps, drop to the 720p tier once
  let lastNow = performance.now(), dtAvg = 16, nFrames = 0, downgraded = false;
  function tick() {
    const now = performance.now();
    dtAvg = dtAvg * 0.95 + (now - lastNow) * 0.05; lastNow = now; nFrames++;
    if (!downgraded && nFrames > 120 && dtAvg > 26 && TIER.maxH > 720 && FIXED_T === null) {
      downgraded = true; TIER.maxH = 720; TIER.cloudScale = Math.min(TIER.cloudScale, 0.42); W = 0; resize();
      console.log('adaptive tier: 720p');
    }
    if (!paused) tCur = ((now - t0) / 1000) % DURATION;
    renderAt(tCur);
    requestAnimationFrame(tick);
  }
  if (FIXED_T !== null) {
    // deterministic still: render a few frames at the fixed time
    for (let i = 0; i < 3; i++) renderAt(FIXED_T);
    window.__ready = true;
    requestAnimationFrame(tick);
  } else {
    t0 = performance.now();
    window.__ready = true;
    requestAnimationFrame(tick);
  }
}

requestAnimationFrame(() => setTimeout(() => {
  init().catch((e) => { loading.textContent = '오류: ' + e.message; console.error(e); });
}, 30));
