import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import { PARAMS, QUERY, DEBUG_MODES, qualityTier } from './config.js';
import { RNG, smooth } from './rng.js';
import { DURATION, evalCamera, smoothTrack } from './camera-path.js';
import { G, stoneMaterial, groundMaterial, barkMaterial, leafMaterial, plainMaterial, goldMaterial, gemMaterial } from './materials.js';
import { buildTemple, LAYOUT } from './temple.js';
import { buildJungle } from './jungle.js';
import { buildTreasure } from './treasure.js';
import { buildShafts, buildBeam, buildDust, buildDustFall, buildFire, flicker } from './fx.js';

const T_START = performance.now();
const tier = qualityTier();
const stage = document.getElementById('stage');
const fadeEl = document.getElementById('fade');
const capEl = document.getElementById('caption');
const loadEl = document.getElementById('loading');
const hudEl = document.getElementById('hud');

const renderer = new THREE.WebGLRenderer({ antialias: !QUERY.post, powerPreference: 'high-performance' });
renderer.setPixelRatio(tier.pixelRatio);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
// Static casters + static lights (sun, skylight, braziers) are baked once; only the moving
// handheld torch re-renders its cube shadow every frame.
renderer.shadowMap.autoUpdate = true;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0, 0, 0);
scene.fog = new THREE.FogExp2(new THREE.Color(...PARAMS.fog.exterior.color), PARAMS.fog.exterior.density);
const camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.05, 600);

G.uDebug.value = DEBUG_MODES[QUERY.debug] ?? 0;
const rng = new RNG(QUERY.seed);

// ------------------------------------------------------------ interior radiance probe (metal reflections)
function buildInteriorEnv() {
  const env = new THREE.Scene();
  const shell = new THREE.Mesh(new THREE.BoxGeometry(18, 10, 18), new THREE.MeshBasicMaterial({ side: THREE.BackSide, color: new THREE.Color().setRGB(0.12, 0.07, 0.035) }));
  env.add(shell);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0.2, 0.11, 0.045) }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -3; env.add(floor);
  const glow = (x, y, z, r, c) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(...c) })); m.position.set(x, y, z); env.add(m); };
  for (const [x, z] of [[-4.6, 4.8], [4.6, 4.8], [-5.4, 0], [5.4, 0], [-4.6, -4.8], [4.6, -4.8]]) glow(x, -0.6, z, 0.45, [9, 3.6, 1.0]);
  glow(-2.6, 4.8, 2.5, 0.9, [14, 12, 9]);
  glow(0, 1.0, 8.5, 1.6, [0.5, 0.3, 0.12]);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(env, 0.03).texture;
  pm.dispose();
  return tex;
}
const envTex = buildInteriorEnv();

// ------------------------------------------------------------ materials (grouped by surface identity)
const mats = {
  stone: stoneMaterial({ seed: 1 }),
  carved: stoneMaterial({ block: [0.78, 0.78], slab: [0.78, 0.78], carve: true, seed: 5, colorA: [0.38, 0.34, 0.27] }),
  fine: stoneMaterial({ block: [0.6, 0.34], slab: [0.6, 0.6], seed: 9, bump: 0.025, colorA: [0.4, 0.36, 0.29] }),
  ground: groundMaterial(),
  bark: barkMaterial(),
  liana: barkMaterial({ sway: true, tint: [0.16, 0.13, 0.08] }),
  stem: barkMaterial({ tint: [0.07, 0.12, 0.035] }),
  leaf: leafMaterial(),
  gold: goldMaterial({ envMap: envTex }),
  goldPile: goldMaterial({ rough: 0.32, pile: true, envMap: envTex }),
  wood: plainMaterial({ color: [0.11, 0.055, 0.026], rough: 0.78, noise: 0.35, key: 'wood' }),
  bronze: plainMaterial({ color: [0.32, 0.17, 0.08], rough: 0.48, metal: 1, noise: 0.25, key: 'bronze' }),
  coal: new THREE.MeshStandardMaterial({ color: 0x080404, roughness: 1, emissive: new THREE.Color(0, 0, 0) }),
  ruby: gemMaterial([0.6, 0.01, 0.03], envTex),
  emerald: gemMaterial([0.01, 0.45, 0.12], envTex),
  sapphire: gemMaterial([0.02, 0.06, 0.6], envTex),
};
mats.bronze.envMap = envTex;

// ------------------------------------------------------------ world
const temple = buildTemple(mats, rng.fork(1));
scene.add(temple.group);

const camSamples = [];
for (let t = 0; t <= 9.2; t += 0.08) { const c = evalCamera(t); camSamples.push(new THREE.Vector3(...c.pos)); }
const jungle = buildJungle(mats, rng.fork(2), { solids: temple.solids, cameraSamples: camSamples, density: tier.density });
scene.add(jungle.group);

const treasure = buildTreasure(mats, rng.fork(3), envTex);
scene.add(treasure.group);

const shafts = buildShafts();
scene.add(shafts);
const beam = buildBeam(LAYOUT.shaftTop.clone().add(new THREE.Vector3(0, -0.02, 0)), LAYOUT.idol);
scene.add(beam.mesh);
const dust = buildDust(rng.fork(4), beam);
scene.add(dust.points);
const fall = buildDustFall(rng.fork(5), mats.stone);
scene.add(fall.points, fall.pebbles);
const fire = buildFire(treasure.braziers, QUERY.seed * 31 + 3);
scene.add(fire.group);

// ------------------------------------------------------------ lights (one sun; practicals with inverse-square falloff)
const S = new THREE.Vector3(...PARAMS.sun.dir);
const sun = new THREE.DirectionalLight(new THREE.Color().setRGB(...PARAMS.sun.color), PARAMS.sun.intensity);
sun.target.position.set(0, 4, 10);
sun.position.copy(sun.target.position).addScaledVector(S, 90);
sun.castShadow = true;
sun.shadow.mapSize.set(tier.shadow, tier.shadow);
const ext = PARAMS.sun.shadowExtent;
Object.assign(sun.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, near: 1, far: 200 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.045;
sun.shadow.autoUpdate = false;
sun.shadow.needsUpdate = true;
scene.add(sun, sun.target);

const hemi = new THREE.HemisphereLight(new THREE.Color().setRGB(...PARAMS.sky.hemiSky), new THREE.Color().setRGB(...PARAMS.sky.hemiGround), PARAMS.sky.hemiIntensity);
scene.add(hemi);

const torch = new THREE.PointLight(new THREE.Color().setRGB(...PARAMS.torch.color), 0, PARAMS.torch.distance, 2);
torch.castShadow = true;
torch.shadow.mapSize.set(512, 512);
torch.shadow.camera.near = 0.05; torch.shadow.camera.far = PARAMS.torch.distance;
torch.shadow.bias = -0.003; torch.shadow.normalBias = 0.02;
scene.add(torch);

const brazierLights = treasure.braziers.map((b) => {
  const l = new THREE.PointLight(new THREE.Color().setRGB(...PARAMS.brazier.color), 0, PARAMS.brazier.distance, 2);
  l.position.copy(b.pos).add(new THREE.Vector3(0, 0.35, 0));
  l.castShadow = true;
  l.shadow.mapSize.set(512, 512);
  l.shadow.camera.near = 0.1; l.shadow.camera.far = PARAMS.brazier.distance;
  l.shadow.bias = -0.004; l.shadow.normalBias = 0.02;
  l.shadow.autoUpdate = false; l.shadow.needsUpdate = true;
  scene.add(l);
  return l;
});

const spot = new THREE.SpotLight(new THREE.Color().setRGB(...PARAMS.sun.color), PARAMS.beam.intensity, 22, 0.27, 0.6, 2);
spot.position.copy(LAYOUT.shaftTop).add(new THREE.Vector3(0, -0.3, 0));
spot.target.position.copy(spot.position).addScaledVector(S, -10);
spot.castShadow = true;
spot.shadow.mapSize.set(tier.spotShadow, tier.spotShadow);
spot.shadow.camera.near = 1.0; spot.shadow.camera.far = 16;
spot.shadow.bias = -0.0002; spot.shadow.normalBias = 0.02;
spot.shadow.autoUpdate = false; spot.shadow.needsUpdate = true;
scene.add(spot, spot.target);

// ------------------------------------------------------------ post chain (HDR → bloom → lens vignette → tone map → grain)
let composer = null, bloomPass = null, grainPass = null, vignettePass = null;
if (QUERY.post) {
  const rt = new THREE.WebGLRenderTarget(16, 9, { type: THREE.HalfFloatType, samples: tier.msaa });
  composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  bloomPass = new UnrealBloomPass(new THREE.Vector2(16, 9), PARAMS.post.bloomStrength, PARAMS.post.bloomRadius, PARAMS.post.bloomThreshold);
  composer.addPass(bloomPass);
  vignettePass = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uVig: { value: PARAMS.post.vignette }, uAspect: { value: 16 / 9 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uVig, uAspect; varying vec2 vUv;
      void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 d = (vUv - 0.5) * vec2(uAspect, 1.0);
        float v = 1.0 - uVig * smoothstep(0.3, 1.1, length(d)); gl_FragColor = vec4(c.rgb * v, c.a); }`,
  });
  composer.addPass(vignettePass);
  composer.addPass(new OutputPass());
  grainPass = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uGrain: { value: PARAMS.post.grain } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime, uGrain; varying vec2 vUv;
      float h(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
      void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
        float g = (h(gl_FragCoord.xy + fract(uTime * 7.31) * 913.0) - 0.5) * uGrain * (1.2 - l);
        gl_FragColor = vec4(c.rgb + g, c.a); }`,
  });
  composer.addPass(grainPass);
}

// ------------------------------------------------------------ 16:9 stage sizing
function resize() {
  const W = window.innerWidth, H = window.innerHeight;
  let w = W, h = Math.round((W * 9) / 16);
  if (h > H) { h = H; w = Math.round((H * 16) / 9); }
  stage.style.width = w + 'px';
  stage.style.height = h + 'px';
  renderer.setSize(w, h, false);
  renderer.domElement.style.width = w + 'px';
  renderer.domElement.style.height = h + 'px';
  if (composer) {
    composer.setPixelRatio(tier.pixelRatio);
    composer.setSize(w, h);
  }
  camera.aspect = 16 / 9;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

// ------------------------------------------------------------ timeline
const exposureTrack = smoothTrack(PARAMS.exposure);
const igniteT = treasure.braziers.map((_, i) => PARAMS.brazier.igniteStart + Math.floor(i / 2) * PARAMS.brazier.igniteStep + (i % 2) * 0.07);
const fogExt = new THREE.Color(...PARAMS.fog.exterior.color), fogInt = new THREE.Color(...PARAMS.fog.interior.color), fogCh = new THREE.Color(...PARAMS.fog.chamber.color);
const tmpC = new THREE.Color();
const torchOff = new THREE.Vector3(...PARAMS.torch.offset);

function update(t) {
  G.uTime.value = t;
  // camera (single owner, written once per frame)
  const c = evalCamera(t, PARAMS.dustEvent.t);
  camera.position.set(...c.pos);
  camera.up.set(0, 1, 0);
  camera.lookAt(c.look[0], c.look[1], c.look[2]);
  camera.rotateZ(c.roll);
  camera.rotateX(c.pitch);
  camera.rotateY(c.yaw);
  if (Math.abs(camera.fov - c.fov) > 1e-4) { camera.fov = c.fov; camera.updateProjectionMatrix(); }
  camera.updateMatrixWorld();

  // eye adaptation + media
  renderer.toneMappingExposure = exposureTrack(t);
  const wIn = smooth(8.45, 9.15, t), wCh = smooth(16.0, 17.6, t);
  tmpC.copy(fogExt).lerp(fogInt, wIn).lerp(fogCh, wCh);
  scene.fog.color.copy(tmpC);
  scene.fog.density = THREE.MathUtils.lerp(THREE.MathUtils.lerp(PARAMS.fog.exterior.density, PARAMS.fog.interior.density, wIn), PARAMS.fog.chamber.density, wCh);

  // handheld torch (flares as the explorer crosses the threshold)
  const tl = PARAMS.torch.lightAt;
  const on = smooth(tl, tl + 0.45, t);
  const flare = t > tl ? Math.exp(-(t - tl) * 2.5) * 0.9 : 0;
  torch.intensity = PARAMS.torch.intensity * on * (1 + flare) * flicker(t, 1.3) * (1 - 0.35 * wCh);
  torch.position.copy(torchOff).applyMatrix4(camera.matrixWorld);

  // braziers ignite in pairs
  let litSum = 0;
  brazierLights.forEach((l, i) => {
    const ig = igniteT[i];
    const lit = smooth(ig, ig + 0.35, t);
    const flash = t > ig ? Math.exp(-(t - ig) * 3.2) : 0;
    litSum += lit;
    l.intensity = PARAMS.brazier.intensity * lit * flicker(t, i * 2.7) * (1 + 1.3 * flash);
    fire.lit[i] = lit;
    treasure.braziers[i].coal.material.emissive.setRGB(2.2 * lit, 0.5 * lit, 0.08 * lit);
  });
  fire.flames.forEach((f) => { const ig = igniteT[f.brazier]; const lit = smooth(ig, ig + 0.35, t); const flash = t > ig ? Math.exp(-(t - ig) * 3.2) : 0; f.u.uLit.value = lit * (1 + 0.45 * flash) * (0.94 + 0.06 * flicker(t, f.u.uSeed.value)); });
  const fireAmt = litSum / brazierLights.length;
  // the radiance probe was captured with the braziers burning: scale it with the fire
  mats.gold.envMapIntensity = 0.12 + 0.88 * fireAmt;
  mats.goldPile.envMapIntensity = 0.1 + 0.9 * fireAmt;
  mats.bronze.envMapIntensity = 0.1 + 0.9 * fireAmt;

  // dust lighting couples to the lights that pass through it
  const px = renderer.domElement.height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
  dust.uniforms.uTorchPos.value.copy(torch.position);
  dust.uniforms.uTorchI.value = torch.intensity * 0.12;
  dust.uniforms.uFire.value = fireAmt;
  dust.uniforms.uPx.value = px;
  fall.uniforms.uTorchPos.value.copy(torch.position);
  fall.uniforms.uTorchI.value = torch.intensity * 0.12;
  fall.uniforms.uPx.value = px;
  fire.emberUniforms.uPx.value = px;
  fall.update(t);

  // fades & caption (loop seam is a fade through black, never a cut inside the take)
  const fIn = 1 - smooth(0, PARAMS.timeline.fadeIn, t);
  const fOut = smooth(DURATION - PARAMS.timeline.fadeOut, DURATION, t);
  fadeEl.style.opacity = Math.max(fIn, fOut).toFixed(3);
  const cap = smooth(PARAMS.timeline.captionIn, PARAMS.timeline.captionIn + 0.9, t) * (1 - smooth(PARAMS.timeline.captionOut - 0.9, PARAMS.timeline.captionOut, t));
  capEl.style.opacity = cap.toFixed(3);
  if (grainPass) grainPass.uniforms.uTime.value = t;
  if (hudEl) hudEl.textContent = `t=${t.toFixed(2)}s  mode=${QUERY.debug}  post=${QUERY.post ? 'on' : 'off'}  tier=${tier.name}`;
}

function render() {
  if (composer) composer.render();
  else renderer.render(scene, camera);
}

let startMs = 0;
let frames = 0;
function frame(now) {
  const t = QUERY.freeze !== null ? Math.min(Math.max(QUERY.freeze, 0), DURATION - 1e-3) : ((now - startMs) / 1000) % DURATION;
  update(t);
  render();
  frames++;
  if (frames === 2) document.body.dataset.ready = '1';
}

// expose deterministic controls for validation
window.__temple = {
  stats: { temple: temple.stats, jungle: jungle.stats, treasure: treasure.stats, tier: tier.name },
  renderAt(t) { update(t); render(); },
  renderer, scene, camera, THREE,
};
if (!QUERY.hud && hudEl) hudEl.remove();

// first frame: compile shaders and bake the static shadow maps, then start the clock
const tBuilt = performance.now();
update(QUERY.freeze ?? 0);
// Compile against the target the scene is actually drawn into (HDR linear target when the
// post chain is on), otherwise every program is rebuilt on the first real frame.
if (composer) renderer.setRenderTarget(composer.renderTarget1);
await renderer.compileAsync(scene, camera); // parallel shader compile where supported
renderer.setRenderTarget(null);
const tCompiled = performance.now();
// Phased static shadow bake: each light only renders the casters that can reach it.
//   1) sun: everything (jungle, temple)          2) skylight spot: chamber incl. loose coins
//   3) braziers: chamber without loose coins     4) torch: live every frame, masonry + props only
const coinMesh = treasure.group.getObjectByName('coins');
const setCast = (root, v) => root.traverse((o) => { if (o.isMesh) o.castShadow = v; });
torch.shadow.autoUpdate = false;
spot.shadow.needsUpdate = false;
brazierLights.forEach((l) => { l.shadow.needsUpdate = false; });
render();                                   // (1) sun
setCast(jungle.group, false);
spot.shadow.needsUpdate = true;
render();                                   // (2) skylight
if (coinMesh) coinMesh.castShadow = false;
brazierLights.forEach((l) => { l.shadow.needsUpdate = true; });
render();                                   // (3) braziers
torch.shadow.autoUpdate = true;
const tFirst = performance.now();
console.info(`[temple] timings build=${(tBuilt - T_START).toFixed(0)}ms compile=${(tCompiled - tBuilt).toFixed(0)}ms first=${(tFirst - tCompiled).toFixed(0)}ms`);
loadEl.style.display = 'none';
startMs = performance.now();
renderer.setAnimationLoop(frame);
console.info('[temple] ready', window.__temple.stats);
