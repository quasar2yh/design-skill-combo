import * as THREE from 'three';
import { Sim, DT, STONE_TYPES, STONE_ORDER, LAUNCH, SETTLE, launchParams } from './sim.js';
import { STAGES } from './stages.js';
import * as TX from './textures.js';
import { LOOK, createSky, createLights, createEnvironment, createTerrain, createProps } from './scenery.js';
import { Catapult, RopeMesh } from './catapult.js';
import { FX } from './fx.js';
import { Sfx } from './audio.js';

const DEG = Math.PI / 180;
const $ = (id) => document.getElementById(id);

// ───────────────────────── 렌더러 · 장면 ─────────────────────────
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = LOOK.exposure;
renderer.outputColorSpace = THREE.SRGBColorSpace;
$('app').appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(LOOK.fog.color, LOOK.fog.near, LOOK.fog.far);
const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1500);
const sky = createSky();
scene.add(sky);
const lights = createLights(scene);
const envMap = createEnvironment(renderer);

// ───────────────────────── 재질 ─────────────────────────
const woodT = TX.woodTextures(7);
const stoneT = TX.stoneTextures(11);
const glassT = TX.glassTextures();
const WORLD_SIZE = { wood: woodT.worldSize, stone: stoneT.worldSize, glass: glassT.worldSize };

/** 블록 가장자리(월드 m 단위) 강조 — 블록 경계가 색이 아닌 명암으로도 읽히게 */
function patchEdges(mat, mode) {
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = 'attribute vec4 aEdge;\nvarying vec4 vEdge;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vEdge = aEdge;');
    sh.fragmentShader = 'varying vec4 vEdge;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  float edgeD = min(min(vEdge.x, vEdge.z - vEdge.x), min(vEdge.y, vEdge.w - vEdge.y));
  float edgeM = 1.0 - smoothstep(0.0, 0.05, edgeD);
  ${mode === 'glass'
    ? 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.15, 0.22), edgeM * 0.9); diffuseColor.a = mix(diffuseColor.a, 1.0, edgeM);'
    : 'diffuseColor.rgb *= 1.0 - edgeM * 0.42;'}`);
  };
  mat.customProgramCacheKey = () => 'edge-' + mode;
  return mat;
}

const MATS = {
  wood: patchEdges(new THREE.MeshStandardMaterial({ map: woodT.map, bumpMap: woodT.bump, bumpScale: 1.6, roughness: 0.82 }), 'wood'),
  stone: patchEdges(new THREE.MeshStandardMaterial({ map: stoneT.map, bumpMap: stoneT.bump, bumpScale: 3, roughness: 0.94 }), 'stone'),
  glass: patchEdges(new THREE.MeshPhysicalMaterial({
    map: glassT.map, color: '#d6e4ff', transparent: true, opacity: 0.6, roughness: 0.05, metalness: 0.05,
    envMap, envMapIntensity: 2.0, clearcoat: 1, clearcoatRoughness: 0.06,
    emissive: '#ffe6c8', emissiveMap: glassT.glint, emissiveIntensity: 0.6,
  }), 'glass'),
};
const catWood = new THREE.MeshStandardMaterial({ map: woodT.map, bumpMap: woodT.bump, bumpScale: 1.2, roughness: 0.85, color: '#c9a27a' });
const catDark = new THREE.MeshStandardMaterial({ map: woodT.map, roughness: 0.9, color: '#7a5a40' });
const ironMat = new THREE.MeshStandardMaterial({ color: '#3d3a42', roughness: 0.45, metalness: 0.8 });
const PROJ_MATS = {};
for (const k of STONE_ORDER) {
  const t = TX.projectileTexture(k);
  PROJ_MATS[k] = new THREE.MeshStandardMaterial({
    map: t.map, roughness: k === 'bomb' ? 0.5 : 0.85, metalness: k === 'bomb' ? 0.4 : 0,
    emissive: k === 'normal' ? '#000000' : k === 'bomb' ? '#ff7020' : '#5ce6ff', emissiveMap: t.emissive, emissiveIntensity: k === 'normal' ? 0 : 1.6,
  });
}
const flagTex = TX.flagTexture();
const flagTime = { value: 0 };
const debugMats = {
  awake: new THREE.MeshBasicMaterial({ color: '#ff8a3c' }),
  sleep: new THREE.MeshBasicMaterial({ color: '#4b6cff' }),
  pinned: new THREE.MeshBasicMaterial({ color: '#9a9a9a' }),
};

// ───────────────────────── 지오메트리 ─────────────────────────
const geoCache = new Map();
function blockGeometry(w, h, d, mat) {
  const key = `${mat}|${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}`;
  if (geoCache.has(key)) return geoCache.get(key);
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  const edge = new Float32Array(uv.count * 4);
  const ws = WORLD_SIZE[mat];
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  let hsh = 0;
  for (const ch of key) hsh = (hsh * 31 + ch.charCodeAt(0)) >>> 0;
  for (let f = 0; f < 6; f++) {
    const [a, b] = dims[f];
    const ou = ((hsh >> (f * 3)) & 7) / 8, ov = ((hsh >> (f * 2 + 5)) & 7) / 8;
    for (let k = 0; k < 4; k++) {
      const i = f * 4 + k;
      const U = uv.getX(i) * a, V = uv.getY(i) * b;
      edge.set([U, V, a, b], i * 4);
      let tu = U, tv = V;
      if (mat === 'wood' && b > a) { tu = V; tv = U; } // 나뭇결을 긴 축 방향으로
      uv.setXY(i, tu / ws + ou, tv / ws + ov);
    }
  }
  g.setAttribute('aEdge', new THREE.BufferAttribute(edge, 4));
  geoCache.set(key, g);
  return g;
}
const sphereGeos = new Map();
function sphereGeo(r) {
  if (!sphereGeos.has(r)) sphereGeos.set(r, new THREE.SphereGeometry(r, 22, 14));
  return sphereGeos.get(r);
}

// 깃발 (장대 + 펄럭이는 천)
const poleGeo = new THREE.CylinderGeometry(0.03, 0.035, 1.5, 6);
poleGeo.translate(0, 0.75, 0);
const clothGeo = new THREE.PlaneGeometry(0.8, 0.5, 12, 4);
clothGeo.translate(0.4, 0, 0);
function makeFlag() {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(poleGeo, ironMat);
  pole.castShadow = true;
  const mat = new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.9 });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = flagTime;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float fx = position.x / 0.8;
      transformed.z += sin(position.x * 7.0 - uTime * 7.0) * 0.09 * fx + sin(position.y * 5.0 + uTime * 3.0) * 0.02 * fx;
      transformed.y -= fx * fx * 0.05;`);
  };
  const cloth = new THREE.Mesh(clothGeo, mat);
  cloth.position.set(0.03, 1.22, 0);
  cloth.castShadow = true;
  g.add(pole, cloth);
  g.userData.cloth = cloth;
  return g;
}

// ───────────────────────── 게임 객체 ─────────────────────────
const sim = new Sim();
const sfx = new Sfx();
const fx = new FX(scene, TX.softDotTexture());
const catapult = new Catapult(catWood, catDark, ironMat);
scene.add(catapult.root, catapult.rope.mesh);
const bridgeRope = new RopeMesh(220, 0.04, '#a77b4c');
scene.add(bridgeRope.mesh);

const worldGroup = new THREE.Group();
scene.add(worldGroup);
const meshes = new Map();
let terrainObj = null, propsObj = null, terrainKey = '';

// 궤적 미리보기 점
const DOTS = 18;
const dotMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff0d0', transparent: true, opacity: 0.95, fog: false }), DOTS);
dotMesh.frustumCulled = false;
dotMesh.visible = false;
scene.add(dotMesh);

const SAVE_KEY = 'dusk-siege-save-v1';
function loadSave() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && Array.isArray(s.stars)) return { stars: [0, 0, 0].map((v, i) => s.stars[i] || 0), best: [0, 0, 0].map((v, i) => (s.best || [])[i] || 0) };
  } catch (e) { /* 저장소 사용 불가 */ }
  return { stars: [0, 0, 0], best: [0, 0, 0] };
}
function writeSave() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* 무시 */ }
}
let save = loadSave();

const game = {
  screen: 'title', // title | select | play | result
  state: 'idle',   // aim | firing | shot | done
  stageIdx: 0,
  stones: { normal: 0, bomb: 0, split: 0 },
  sel: 'normal',
  elev: 40,
  yaw: 0,
  pull: 0,
  drag: null,
  orbitDrag: null,
  slowmo: 0,
  timeScale: 1,
  fast: false,
  keys: {},
  shots: 0,
  debug: false,
  debugTint: false,
};

// 카메라 리그
const cam = {
  mode: 'title',
  pos: new THREE.Vector3(10, 8, 16),
  target: new THREE.Vector3(0, 2, -14),
  orbit: {
    aim: { yaw: 0, pitch: 0.17, r: 24, min: { yaw: -0.9, pitch: 0.04, r: 12 }, max: { yaw: 0.9, pitch: 0.95, r: 38 } },
    watch: { yaw: 0.55, pitch: 0.22, r: 17, min: { yaw: -1.5, pitch: 0.04, r: 8 }, max: { yaw: 1.5, pitch: 1.0, r: 34 } },
  },
  shake: 0,
  shakeT: 0,
  titleT: 0,
};
const AIM_TARGET = new THREE.Vector3(0, 3.0, -12);

// ───────────────────────── 시뮬레이션 이벤트 ─────────────────────────
const _v3 = new THREE.Vector3();
sim.on('add', (e) => {
  let mesh;
  if (e.kind === 'proj') {
    mesh = new THREE.Mesh(sphereGeo(e.r), PROJ_MATS[e.stone]);
  } else {
    mesh = new THREE.Mesh(blockGeometry(e.size[0], e.size[1], e.size[2], e.mat), MATS[e.mat]);
  }
  mesh.castShadow = true;
  mesh.receiveShadow = e.mat !== 'glass';
  mesh.userData.mat = mesh.material;
  if (e.flag) {
    const f = makeFlag();
    f.position.y = e.size[1] / 2;
    mesh.add(f);
    mesh.userData.flag = f;
  }
  const p = e.body.position, q = e.body.quaternion;
  mesh.position.set(p.x, p.y, p.z);
  mesh.quaternion.set(q.x, q.y, q.z, q.w);
  worldGroup.add(mesh);
  meshes.set(e.id, mesh);
});
sim.on('remove', ({ ent }) => {
  const m = meshes.get(ent.id);
  if (m) { worldGroup.remove(m); meshes.delete(ent.id); }
});
sim.on('break', (d) => {
  fx.breakBurst(d.mat, d.pos, d.size, d.vel);
  sfx.shatter(d.mat);
  if (d.ent.scorable) bumpScore();
  if (d.mat === 'stone') addShake(0.12);
});
sim.on('impact', (d) => {
  const s = Math.min(1, d.dv / 9);
  sfx.hit(d.ent.mat, s);
  if (d.dv > 3) fx.impactPuff(d.ent.mat, d.point, d.dv);
  if (d.J > 7000) addShake(Math.min(0.3, d.J / 40000));
});
sim.on('firstImpact', (d) => {
  if (game.screen !== 'play') return;
  game.slowmo = 0.3; // 실시간 0.3초 슬로모션
  if (d.pos.y < 0.8) fx.groundPuff(d.pos, d.speed);
  if (d.speed > 12) addShake(0.22);
});
sim.on('explode', (d) => {
  fx.explosion(d.pos);
  sfx.explode();
  addShake(0.45);
});
sim.on('split', (d) => {
  fx.splitPuff(d.pos);
  sfx.split();
});
sim.on('flag', (d) => {
  const m = meshes.get(d.ent.id);
  if (m && m.userData.flag) m.userData.flag.userData.cloth.material.color.set('#6c6470');
  sfx.flag();
  updateFlagsHud();
  if (game.screen === 'play') banner(`깃발 쓰러뜨림! (${d.down}/${d.total})`, d.down === d.total ? '모든 깃발이 떨어졌습니다 — 구조물이 멈추면 판정합니다' : '');
});
sim.on('bridge', () => {
  sfx.bridge();
  if (game.screen === 'play') banner('다리가 끊어졌다!', '');
});

function addShake(a) {
  cam.shake = Math.min(0.6, Math.max(cam.shake, a));
  cam.shakeT = 0.28;
}

// ───────────────────────── 스테이지 ─────────────────────────
function buildTerrain(stage) {
  const key = JSON.stringify(stage.terrain);
  if (key === terrainKey) return;
  if (terrainObj) scene.remove(terrainObj.group);
  if (propsObj) scene.remove(propsObj.group);
  terrainObj = createTerrain(stage.terrain);
  propsObj = createProps(stage.terrain);
  scene.add(terrainObj.group, propsObj.group);
  fx.heightAt = terrainObj.heightAt;
  terrainKey = key;
}

function loadStage(i) {
  const st = STAGES[i];
  game.stageIdx = i;
  for (const m of meshes.values()) worldGroup.remove(m);
  meshes.clear();
  fx.clear();
  buildTerrain(st);
  sim.load(st, st.seed);
  game.stones = { ...st.stones };
  game.sel = STONE_ORDER.find((k) => game.stones[k] > 0);
  game.state = 'aim';
  game.drag = null;
  game.pull = 0;
  game.yaw = 0;
  game.elev = 40;
  game.slowmo = 0;
  game.shots = 0;
  game.acc = 0;
  catapult.yaw = catapult.yawTarget = 0;
  catapult.state = 'rest';
  catapult.angle = -15.1 * DEG;
  catapult.angVel = 0;
  catapult.pull01 = 0;
  catapult.onLaunch = null; // 발사 도중 다시 하기를 눌러도 이전 발사가 새 판으로 넘어오지 않게
  catapult.launched = true;
  catapult.recoil = catapult.recoilVel = 0;
  catapult.applyPose();
  loadBall();
  cam.orbit.aim.yaw = 0; cam.orbit.aim.pitch = 0.17; cam.orbit.aim.r = 24;
  Object.assign(cam.orbit.watch, st.watch);
  buildTray();
  updateHud();
}

function startStage(i) {
  loadStage(i);
  showScreen('play');
  cam.mode = 'aim';
  const st = STAGES[i];
  banner(`스테이지 ${st.id} · ${st.name}`, st.hint, 4200);
}

function loadBall() {
  if (game.state === 'aim' && game.sel && game.stones[game.sel] > 0) {
    const m = new THREE.Mesh(sphereGeo(STONE_TYPES[game.sel].r), PROJ_MATS[game.sel]);
    m.castShadow = true;
    catapult.setBall(m);
  } else catapult.setBall(null);
}

function totalStones() { return STONE_ORDER.reduce((s, k) => s + game.stones[k], 0); }

function selectStone(k) {
  if (game.screen !== 'play' || !game.stones[k]) return;
  if (game.drag) return;
  game.sel = k;
  sfx.ui();
  loadBall();
  buildTray();
}

// ───────────────────────── 발사 ─────────────────────────
function fire() {
  const type = game.sel;
  const yaw = game.yaw, elev = game.elev, pull = game.pull;
  game.stones[type]--;
  game.shots++;
  game.state = 'firing';
  dotMesh.visible = false;
  catapult.release(() => {
    catapult.setBall(null);
    if (game.screen !== 'play') return;
    sim.launch(type, yaw, elev, pull);
    game.state = 'shot';
    cam.mode = 'follow';
    sfx.launch(pull / LAUNCH.maxPull);
  });
  buildTray();
}

function onSettled() {
  if (sim.allFlagsDown) return finish(true);
  if (totalStones() === 0) return finish(false);
  game.state = 'aim';
  cam.mode = 'aim';
  if (!game.stones[game.sel]) game.sel = STONE_ORDER.find((k) => game.stones[k] > 0);
  loadBall();
  buildTray();
}

function finish(win) {
  game.state = 'done';
  const st = STAGES[game.stageIdx];
  const remaining = totalStones();
  const blocks = sim.blockScore;
  const bonus = win ? remaining * 1000 : 0;
  const total = blocks + bonus;
  let stars = 0;
  if (win) stars = 1 + (total >= st.stars[0] ? 1 : 0) + (total >= st.stars[1] ? 1 : 0);
  if (win) {
    save.stars[game.stageIdx] = Math.max(save.stars[game.stageIdx], stars);
    save.best[game.stageIdx] = Math.max(save.best[game.stageIdx], total);
    writeSave();
  }
  $('result-kicker').textContent = `스테이지 ${st.id} · ${st.name}`;
  $('result-title').textContent = win ? '요새 함락!' : '공성 실패';
  $('r-blocks').textContent = blocks.toLocaleString('ko-KR');
  $('r-bonus').textContent = win ? `${remaining} × 1,000 = ${bonus.toLocaleString('ko-KR')}` : '— (깃발이 남음)';
  $('r-total').textContent = total.toLocaleString('ko-KR');
  $('r-thresh').textContent = `★★ ${st.stars[0].toLocaleString('ko-KR')} · ★★★ ${st.stars[1].toLocaleString('ko-KR')}`;
  const starEls = $('result-stars').children;
  for (let i = 0; i < 3; i++) starEls[i].classList.remove('on');
  for (let i = 0; i < stars; i++) setTimeout(() => { starEls[i].classList.add('on'); sfx.star(i); }, 350 + i * 320);
  const next = $('btn-r-next');
  next.style.display = win && game.stageIdx < STAGES.length - 1 ? '' : 'none';
  setTimeout(() => (win ? sfx.win() : sfx.lose()), 100);
  showScreen('result');
}

// ───────────────────────── 입력 ─────────────────────────
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const dragPlane = new THREE.Plane();
function setNdc(e) {
  ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
}

renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
renderer.domElement.addEventListener('pointerdown', (e) => {
  sfx.init();
  if (game.screen !== 'play') return;
  if (e.button === 2) {
    game.orbitDrag = { x: e.clientX, y: e.clientY };
    renderer.domElement.setPointerCapture(e.pointerId);
    return;
  }
  if (e.button !== 0) return;
  if (game.state === 'aim' && game.sel && game.stones[game.sel] > 0 && cam.mode === 'aim') {
    setNdc(e);
    const hit = raycaster.intersectObject(catapult.hitProxy, false)[0];
    if (hit) {
      dragPlane.set(new THREE.Vector3(0, 1, 0), -hit.point.y);
      game.drag = { start: hit.point.clone() };
      game.pull = 0;
      renderer.domElement.setPointerCapture(e.pointerId);
      document.body.style.cursor = 'grabbing';
    } else {
      flashStatus('투석기 팔을 잡고 뒤로 끌어당기세요');
    }
  } else if (game.state === 'shot') {
    if (sim.ability()) { /* 능력 발동 */ }
  }
});
renderer.domElement.addEventListener('pointermove', (e) => {
  if (game.orbitDrag) {
    const o = cam.orbit[cam.mode === 'aim' ? 'aim' : 'watch'];
    const dx = e.clientX - game.orbitDrag.x, dy = e.clientY - game.orbitDrag.y;
    game.orbitDrag.x = e.clientX; game.orbitDrag.y = e.clientY;
    o.yaw = THREE.MathUtils.clamp(o.yaw - dx * 0.005, o.min.yaw, o.max.yaw);
    o.pitch = THREE.MathUtils.clamp(o.pitch + dy * 0.004, o.min.pitch, o.max.pitch);
    if (cam.mode === 'follow') cam.mode = 'watch';
    return;
  }
  if (game.drag) {
    setNdc(e);
    const p = raycaster.ray.intersectPlane(dragPlane, _v3);
    if (!p) return;
    const D = p.clone().sub(game.drag.start);
    let yaw = Math.atan2(-D.x, D.z) / DEG;
    if (D.z < 0.05 && Math.abs(D.x) < 0.05) yaw = game.yaw;
    yaw = THREE.MathUtils.clamp(yaw, -LAUNCH.maxYaw, LAUNCH.maxYaw);
    const back = new THREE.Vector3(-Math.sin(yaw * DEG), 0, Math.cos(yaw * DEG));
    const pull = THREE.MathUtils.clamp(D.dot(back), 0, LAUNCH.maxPull);
    game.yaw = yaw;
    if (pull > game.pull + 0.15) sfx.creak(pull / LAUNCH.maxPull);
    game.pull = pull;
  } else if (game.screen === 'play' && game.state === 'aim' && cam.mode === 'aim') {
    setNdc(e);
    document.body.style.cursor = raycaster.intersectObject(catapult.hitProxy, false).length ? 'grab' : '';
  }
});
function endPointer(e) {
  if (e.button === 2 || (game.orbitDrag && e.type === 'pointercancel')) game.orbitDrag = null;
  if (e.button === 0 && game.drag) {
    game.drag = null;
    document.body.style.cursor = '';
    if (game.pull >= LAUNCH.minPull && game.state === 'aim') fire();
    else { catapult.cancel(); game.pull = 0; dotMesh.visible = false; }
  }
}
renderer.domElement.addEventListener('pointerup', endPointer);
renderer.domElement.addEventListener('pointercancel', endPointer);
renderer.domElement.addEventListener('wheel', (e) => {
  if (game.screen !== 'play') return;
  e.preventDefault();
  const o = cam.orbit[cam.mode === 'aim' ? 'aim' : 'watch'];
  o.r = THREE.MathUtils.clamp(o.r * Math.exp(e.deltaY * 0.001), o.min.r, o.max.r);
  if (cam.mode === 'follow') cam.mode = 'watch';
}, { passive: false });

window.addEventListener('keydown', (e) => {
  game.keys[e.code] = true;
  if (e.repeat) return;
  if (e.code === 'F3' || e.code === 'Backquote') { e.preventDefault(); game.debug = !game.debug; $('debug').classList.toggle('hidden', !game.debug); }
  if (e.code === 'F4') { e.preventDefault(); game.debugTint = !game.debugTint; }
  if (game.screen === 'title' && (e.code === 'Enter' || e.code === 'Space')) { sfx.init(); showSelect(); return; }
  if (game.screen === 'result') {
    if (e.code === 'KeyR') startStage(game.stageIdx);
    if (e.code === 'Escape') showSelect();
    return;
  }
  if (game.screen !== 'play') { if (e.code === 'Escape' && game.screen === 'select') showTitle(); return; }
  if (e.code === 'Digit1') selectStone('normal');
  if (e.code === 'Digit2') selectStone('bomb');
  if (e.code === 'Digit3') selectStone('split');
  if (e.code === 'KeyR') startStage(game.stageIdx);
  if (e.code === 'Escape') showSelect();
  if (e.code === 'Space') {
    e.preventDefault();
    if (game.state === 'shot' && cam.mode === 'follow') cam.mode = 'watch';
  }
});
window.addEventListener('keyup', (e) => { game.keys[e.code] = false; });
window.addEventListener('blur', () => { game.keys = {}; });

// ───────────────────────── UI ─────────────────────────
function showScreen(name) {
  game.screen = name;
  $('screen-title').classList.toggle('hidden', name !== 'title');
  $('screen-select').classList.toggle('hidden', name !== 'select');
  $('screen-result').classList.toggle('hidden', name !== 'result');
  $('hud').classList.toggle('hidden', name !== 'play' && name !== 'result');
  if (name !== 'play') { game.drag = null; dotMesh.visible = false; document.body.style.cursor = ''; }
}
function showTitle() { showScreen('title'); cam.mode = 'title'; }
function showSelect() {
  const cards = $('stage-cards');
  cards.innerHTML = '';
  STAGES.forEach((st, i) => {
    const unlocked = i === 0 || save.stars[i - 1] > 0;
    const c = document.createElement('div');
    c.className = 'card' + (unlocked ? '' : ' locked');
    const ammo = STONE_ORDER.filter((k) => st.stones[k] > 0)
      .map((k) => `<span class="stone-ico sm ${k}" title="${STONE_TYPES[k].label}"></span>×${st.stones[k]}`).join(' ');
    const s = save.stars[i];
    c.innerHTML = `<div class="num">스테이지 ${st.id}${unlocked ? '' : ' · 잠김'}</div><h3>${st.name}</h3><p>${unlocked ? st.desc : '앞 스테이지를 깨면 열립니다.'}</p>
      <div class="meta"><div class="ammo">${ammo}</div><div class="mini-stars">${[0, 1, 2].map((k) => `<span class="${k < s ? 'star-on' : 'star-off'}">★</span>`).join('')}</div></div>
      <div class="meta" style="margin-top:6px;opacity:.75"><span>최고 점수</span><span>${save.best[i] ? save.best[i].toLocaleString('ko-KR') : '—'}</span></div>`;
    if (unlocked) c.addEventListener('click', () => { sfx.init(); sfx.ui(); startStage(i); });
    cards.appendChild(c);
  });
  showScreen('select');
  cam.mode = 'title';
}
$('btn-start').addEventListener('click', () => { sfx.init(); sfx.ui(); showSelect(); });
$('btn-back-title').addEventListener('click', () => { sfx.ui(); showTitle(); });
$('btn-reset-save').addEventListener('click', () => { save = { stars: [0, 0, 0], best: [0, 0, 0] }; writeSave(); showSelect(); });
$('btn-menu').addEventListener('click', () => { sfx.ui(); showSelect(); });
$('btn-retry').addEventListener('click', () => { sfx.ui(); startStage(game.stageIdx); });
$('btn-r-retry').addEventListener('click', () => { sfx.ui(); startStage(game.stageIdx); });
$('btn-r-next').addEventListener('click', () => { sfx.ui(); startStage(Math.min(STAGES.length - 1, game.stageIdx + 1)); });
$('btn-r-select').addEventListener('click', () => { sfx.ui(); showSelect(); });

function buildTray() {
  const tray = $('tray');
  tray.innerHTML = '';
  const st = STAGES[game.stageIdx];
  STONE_ORDER.forEach((k, i) => {
    const s = document.createElement('div');
    const n = game.stones[k];
    s.className = 'slot' + (game.sel === k && n > 0 ? ' sel' : '') + (n > 0 ? '' : ' empty');
    const abil = k === 'bomb' ? '비행 중 클릭: 폭발' : k === 'split' ? '비행 중 클릭: 3분열' : '무겁고 단단함';
    s.innerHTML = `<span class="key">${i + 1}</span><span class="stone-ico ${k}"></span><span class="name">${STONE_TYPES[k].label}</span><span class="count">${st.stones[k] ? n : '—'}</span><span class="ability">${abil}</span>`;
    s.addEventListener('click', () => selectStone(k));
    tray.appendChild(s);
  });
}

let shownScore = 0;
function bumpScore() {
  const el = $('hud-score');
  el.classList.remove('bump');
  void el.offsetWidth;
  el.classList.add('bump');
}
function updateFlagsHud() {
  const f = $('hud-flags');
  f.innerHTML = sim.flags.map((e) => `<span class="flag-ico${e.flagDown ? ' down' : ''}"></span>`).join('') +
    `<span class="hud-flagcount">${sim.flags.length - sim.flagsDown}</span>`;
}
function updateHud() {
  const st = STAGES[game.stageIdx];
  $('hud-stage').textContent = `스테이지 ${st.id} · ${st.name}`;
  updateFlagsHud();
  shownScore = sim.blockScore;
  $('hud-score').textContent = shownScore.toLocaleString('ko-KR');
}
let statusFlash = { text: '', t: 0 };
function flashStatus(t) { statusFlash = { text: t, t: 2 }; }
let bannerTimer = 0;
function banner(big, small = '', ms = 2200) {
  const b = $('banner');
  b.innerHTML = `<div class="big">${big}</div>${small ? `<div class="small">${small}</div>` : ''}`;
  b.classList.add('show');
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => b.classList.remove('show'), ms);
}

let lastStatus = '';
function updateStatus(dt) {
  let s = '';
  if (statusFlash.t > 0) { statusFlash.t -= dt; s = statusFlash.text; }
  else if (game.state === 'aim') {
    s = game.drag ? '놓으면 발사 · 좌우로 끌어 방향 조절' : '투석기 팔을 잡고 뒤로 끌어당기세요';
  } else if (game.state === 'shot') {
    const sh = sim.shot;
    if (sim.canAbility()) s = sh.type === 'bomb' ? '<span class="key">클릭</span> 폭발!' : '<span class="key">클릭</span> 세 갈래로 분열!';
    else if (cam.mode === 'follow') s = '<span class="key">Space</span> 따라가기 건너뛰기';
    else {
      const k = Math.min(1, sim.stillTime / SETTLE.time);
      s = `붕괴 관찰 중 · <span class="key">F</span> 빨리 감기 <span class="settle-bar"><i style="width:${(k * 100).toFixed(0)}%"></i></span>`;
    }
  }
  if (s !== lastStatus) { $('hud-status').innerHTML = s; lastStatus = s; }
  if (sim.blockScore !== shownScore) {
    shownScore = sim.blockScore;
    $('hud-score').textContent = shownScore.toLocaleString('ko-KR');
  }
  const pull01 = game.pull / LAUNCH.maxPull;
  $('aim-elev').textContent = `${game.elev.toFixed(0)}°`;
  $('aim-yaw').textContent = `${game.yaw >= 0 ? '+' : ''}${game.yaw.toFixed(0)}°`;
  $('aim-pull').textContent = `${game.pull.toFixed(1)} m`;
  $('aim-bar').style.width = `${(pull01 * 100).toFixed(0)}%`;
}

// ───────────────────────── 궤적 미리보기 ─────────────────────────
const _m4 = new THREE.Matrix4();
function updatePreview() {
  if (!game.drag || game.pull < 0.05) { dotMesh.visible = false; return; }
  const { pos, vel } = launchParams(game.yaw, game.elev, game.pull);
  const g = 9.82;
  // 전체 비행 시간(땅에 닿을 때까지)
  let T = 0;
  for (let t = 0; t < 10; t += 1 / 60) {
    const y = pos.y + vel.y * t - 0.5 * g * t * t;
    const x = pos.x + vel.x * t, z = pos.z + vel.z * t;
    if (t > 0.1 && y < terrainObj.heightAt(x, z)) { T = t; break; }
    T = t;
  }
  const T3 = T / 3; // 앞부분 1/3만 보여준다
  for (let i = 0; i < DOTS; i++) {
    const t = ((i + 1) / DOTS) * T3;
    const s = 1 - (i / DOTS) * 0.65;
    _m4.makeScale(s, s, s);
    _m4.setPosition(pos.x + vel.x * t, pos.y + vel.y * t - 0.5 * g * t * t, pos.z + vel.z * t);
    dotMesh.setMatrixAt(i, _m4);
  }
  dotMesh.instanceMatrix.needsUpdate = true;
  dotMesh.visible = true;
}

// ───────────────────────── 카메라 ─────────────────────────
const _desP = new THREE.Vector3(), _desT = new THREE.Vector3(), _dir = new THREE.Vector3();
function orbitPos(target, o, out) {
  const cp = Math.cos(o.pitch);
  return out.set(target.x + Math.sin(o.yaw) * cp * o.r, target.y + Math.sin(o.pitch) * o.r, target.z + Math.cos(o.yaw) * cp * o.r);
}
function updateCamera(dt) {
  let k = 3.2;
  const st = STAGES[game.stageIdx];
  if (cam.mode === 'title') {
    cam.titleT += dt;
    const a = 0.5 + Math.sin(cam.titleT * 0.08) * 0.55;
    _desT.set(st.focus[0], st.focus[1], st.focus[2] + 6);
    _desP.set(Math.sin(a) * 26, 7 + Math.sin(cam.titleT * 0.11) * 1.5, st.focus[2] + 6 + Math.cos(a) * 26);
    k = 1.5;
  } else if (cam.mode === 'aim') {
    _desT.copy(AIM_TARGET);
    orbitPos(_desT, cam.orbit.aim, _desP);
    k = game.orbitDrag ? 10 : 3.5;
  } else if (cam.mode === 'follow') {
    const projs = sim.shot ? sim.shot.projs.filter((p) => p.alive) : [];
    if (!projs.length) { cam.mode = 'watch'; return updateCamera(dt); }
    const c = new THREE.Vector3();
    const v = new THREE.Vector3();
    for (const p of projs) {
      const m = meshes.get(p.id);
      if (m) c.add(m.position);
      v.x += p.body.velocity.x; v.z += p.body.velocity.z;
    }
    c.multiplyScalar(1 / projs.length);
    _dir.set(v.x, 0, v.z);
    if (_dir.lengthSq() < 0.01) _dir.set(0, 0, -1);
    _dir.normalize();
    const side = new THREE.Vector3(-_dir.z, 0, _dir.x);
    _desP.copy(c).addScaledVector(_dir, -8).addScaledVector(side, 1.6);
    _desP.y = Math.max(c.y + 2.6, (terrainObj ? terrainObj.heightAt(_desP.x, _desP.z) : 0) + 1.5);
    _desT.copy(c).addScaledVector(_dir, 4);
    k = 4.5;
  } else if (cam.mode === 'watch') {
    _desT.set(st.focus[0], st.focus[1], st.focus[2]);
    orbitPos(_desT, cam.orbit.watch, _desP);
    k = game.orbitDrag ? 10 : 2.6;
  }
  const a = 1 - Math.exp(-k * dt);
  cam.pos.lerp(_desP, a);
  cam.target.lerp(_desT, a);
  camera.position.copy(cam.pos);
  if (cam.shakeT > 0) {
    cam.shakeT -= dt;
    const s = cam.shake * Math.max(0, cam.shakeT / 0.28);
    camera.position.x += (Math.random() - 0.5) * s;
    camera.position.y += (Math.random() - 0.5) * s;
    camera.position.z += (Math.random() - 0.5) * s * 0.5;
  } else cam.shake = 0;
  camera.lookAt(cam.target);
}

// ───────────────────────── 메시 동기화 (보간) ─────────────────────────
const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion();
function syncMeshes(alpha) {
  for (const e of sim.entities) {
    if (!e.alive) continue;
    const m = meshes.get(e.id);
    if (!m) continue;
    const p = e.body.position, pp = e.prevPos;
    m.position.set(pp.x + (p.x - pp.x) * alpha, pp.y + (p.y - pp.y) * alpha, pp.z + (p.z - pp.z) * alpha);
    const q = e.body.quaternion, pq = e.prevQuat;
    _qa.set(pq.x, pq.y, pq.z, pq.w);
    _qb.set(q.x, q.y, q.z, q.w);
    m.quaternion.slerpQuaternions(_qa, _qb, alpha);
    if (game.debugTint) {
      m.material = e.body.type !== 1 ? debugMats.pinned : e.body.sleepState === 2 ? debugMats.sleep : debugMats.awake;
    } else if (m.material !== m.userData.mat) m.material = m.userData.mat;
  }
}

const _bp = new THREE.Vector3();
function updateBridgeRopes() {
  const br = sim.bridge;
  if (!br) { bridgeRope.mesh.count = 0; bridgeRope.mesh.visible = false; return; }
  bridgeRope.mesh.visible = true;
  const lines = [];
  const N = br.planks.length;
  [-1, 1].forEach((s, si) => {
    let cur = [];
    const np = br.near[si], fp = br.far[si];
    const postTop = (post) => {
      const m = meshes.get(post.id);
      return m ? m.localToWorld(new THREE.Vector3(0, post.size[1] / 2 - 0.1, 0)) : null;
    };
    if (np.alive) { const t = postTop(np); if (t) cur.push(t); }
    br.planks.forEach((pl, k) => {
      const m = meshes.get(pl.id);
      if (!pl.alive || !m) { if (cur.length > 1) lines.push(cur); cur = []; return; }
      const sag = 0.55 * Math.sin(Math.PI * (k + 0.5) / N);
      const top = m.localToWorld(new THREE.Vector3(s * 1.52, 1.15 - sag, 0));
      const bot = m.localToWorld(new THREE.Vector3(s * 1.52, 0.12, 0));
      lines.push([bot, top.clone()]);
      cur.push(top);
    });
    if (fp.alive) { const t = postTop(fp); if (t) cur.push(t); }
    if (cur.length > 1) lines.push(cur);
  });
  bridgeRope.update(lines);
}

// ───────────────────────── 디버그 ─────────────────────────
let fpsAcc = 0, fpsN = 0, fps = 0, stepMs = 0;
function updateDebug(dt) {
  fpsAcc += dt; fpsN++;
  if (fpsAcc > 0.5) { fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; }
  if (!game.debug) return;
  let alive = 0, awake = 0;
  for (const e of sim.entities) {
    if (!e.alive) continue;
    alive++;
    if (e.body.type === 1 && e.body.sleepState !== 2) awake++;
  }
  $('debug').textContent =
    `FPS ${fps.toFixed(0)}  물리 ${stepMs.toFixed(2)} ms/스텝\n물체 ${alive}  깨어 있음 ${awake}\n정지 타이머 ${sim.stillTime.toFixed(2)} / ${SETTLE.time}s\n시간 배율 ${game.timeScale.toFixed(2)}  카메라 ${cam.mode}\n드로우콜 ${renderer.info.render.calls}  삼각형 ${renderer.info.render.triangles}\nF4: 잠듦(파랑)/깨어남(주황) 색 표시`;
}

// ───────────────────────── 메인 루프 ─────────────────────────
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const rdt = Math.min(0.05, (now - last) / 1000);
  last = now;

  // 시간 배율: 첫 충돌 슬로모션(실시간 0.3초) / F 빨리 감기
  let ts = 1;
  if (game.slowmo > 0) { game.slowmo -= rdt; ts = 0.22; }
  else if (game.keys.KeyF && game.state === 'shot' && cam.mode !== 'follow') ts = 3;
  game.timeScale += (ts - game.timeScale) * (ts < game.timeScale ? 1 : 1 - Math.exp(-8 * rdt));

  const simRunning = game.screen === 'play' || (game.screen === 'result');
  if (simRunning) {
    game.acc = (game.acc || 0) + rdt * game.timeScale;
    let steps = 0;
    const t0 = performance.now();
    while (game.acc >= DT && steps < 8) { sim.step(); game.acc -= DT; steps++; }
    if (steps) stepMs = (performance.now() - t0) / steps;
    if (steps >= 8) game.acc = 0;
  }
  const alpha = simRunning ? Math.min(1, (game.acc || 0) / DT) : 1;

  if (game.screen === 'play') {
    // 각도 조절
    const up = game.keys.KeyW || game.keys.ArrowUp, down = game.keys.KeyS || game.keys.ArrowDown;
    if (game.state === 'aim' && (up || down)) {
      game.elev = THREE.MathUtils.clamp(game.elev + (up ? 1 : -1) * 30 * rdt, LAUNCH.minElev, LAUNCH.maxElev);
    }
    if (game.drag) catapult.setAim(game.yaw, game.pull / LAUNCH.maxPull);
    if (game.state === 'shot' && sim.shot) {
      const el = sim.time - sim.shot.t0;
      if (cam.mode === 'follow' && sim.shot.firstImpact && sim.time - sim.shot.impactTime > 0.9) cam.mode = 'watch';
      for (const p of sim.shot.projs) if (p.alive && !p.impacted) fx.trail(p.body.position, p.stone);
      if (el > 0.6 && sim.settled) onSettled();
      else if (el > SETTLE.maxWait) { sim.forceSleep(); onSettled(); }
    }
    updatePreview();
    updateStatus(rdt);
  }

  syncMeshes(alpha);
  updateBridgeRopes();
  catapult.update(rdt);
  catapult.updateRope();
  fx.update(rdt * game.timeScale);
  flagTime.value += rdt;
  if (propsObj) propsObj.wind.value += rdt;
  updateCamera(rdt);
  sky.position.copy(camera.position);
  updateDebug(rdt);
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// 개발·QA용 핸들 (콘솔에서 상태 확인)
window.__siege = { sim, game, cam, camera, catapult, startStage, THREE, renderer };

// 시작: 1스테이지를 배경으로 깔고 제목 화면
loadStage(0);
game.state = 'idle';
showTitle();
requestAnimationFrame(frame);
