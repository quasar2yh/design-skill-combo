// 20초 원테이크: 밀림 → 복도 → 돌문 → 원형 홀 → 보물
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { FXAAPass } from "three/addons/postprocessing/FXAAPass.js";
import { makeStoneSet } from "./textures.js";
import { buildWorld } from "./world.js";
import { shared } from "./materials.js";
import { DofPass, GradeShader } from "./post.js";
import * as TL from "./timeline.js";

const params = new URLSearchParams(location.search);
const T_OFFSET = parseFloat(params.get("t") ?? "0") || 0;
const FREEZE = params.has("freeze");
const SHOW_HUD = params.has("hud");

const stage = document.getElementById("stage");
const loading = document.getElementById("loading");
const hud = document.getElementById("hud");

const lerp = THREE.MathUtils.lerp;
const { smooth, smoother } = TL;

async function main() {
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
  const PR_MAX = Math.min(window.devicePixelRatio || 1, 1.5);
  let PR = PR_MAX;
  renderer.setPixelRatio(PR);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  stage.appendChild(renderer.domElement);
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));

  // ---------- 절차적 텍스처
  const SAND = { a: [0.6, 0.53, 0.43], b: [0.7, 0.62, 0.5], c: [0.5, 0.43, 0.34], d: [0.26, 0.28, 0.22] };
  const SAND2 = { a: [0.58, 0.51, 0.41], b: [0.68, 0.6, 0.48], c: [0.47, 0.4, 0.31], d: [0.24, 0.26, 0.2] };
  const SOIL = { a: [0.2, 0.15, 0.1], b: [0.29, 0.22, 0.14], c: [0.15, 0.14, 0.08], d: [0.19, 0.25, 0.11] };
  const sets = {
    blocks: makeStoneSet({ blocks: true, rows: 3, meters: 2.4, seed: 3, palette: SAND, cracks: 6, normalStrength: 6, jointWidth: 0.028, jointDark: 0.32, crackDark: 0.4 }),
    rock: makeStoneSet({ blocks: false, meters: 1.5, seed: 7, palette: SAND2, cracks: 3, pits: 0.35, normalStrength: 6, crackDark: 0.3 }),
    soil: makeStoneSet({ blocks: false, meters: 2.5, seed: 13, palette: SOIL, cracks: 0, pits: 0.3, litter: true, normalStrength: 4, roughBase: 0.9 }),
  };
  for (const s of Object.values(sets)) { s.albedo.anisotropy = maxAniso; s.normal.anisotropy = maxAniso; }

  // ---------- 장면
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x4d6148);
  scene.fog = new THREE.FogExp2(0x4d6148, 0.04);

  // 금속 반사용 환경맵 (실내 분위기: 위에서 차가운 빛, 주변에 횃불)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.02, 0.014, 0.009), side: THREE.BackSide })));
  const top = new THREE.Mesh(new THREE.CircleGeometry(4, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 9.4, 10) }));
  top.position.y = 15; top.rotation.x = Math.PI / 2;
  envScene.add(top);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 2.6, 0.8) }));
    s.position.set(Math.sin(a) * 14, 1 + (i % 2) * 2, Math.cos(a) * 14);
    envScene.add(s);
  }
  const floorE = new THREE.Mesh(new THREE.CircleGeometry(18, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.12, 0.08, 0.05) }));
  floorE.position.y = -4; floorE.rotation.x = -Math.PI / 2;
  envScene.add(floorE);
  const envMap = pmrem.fromScene(envScene, 0.02).texture;

  const world = buildWorld(scene, sets, envMap);
  const { groups, torches, door, hall, treasure } = world;

  // ---------- 조명
  const hemi = new THREE.HemisphereLight(0xa8c4a0, 0x3a3222, 1.3);
  scene.add(hemi);
  const sunDir = new THREE.Vector3(-0.45, 1, 0.35).normalize();
  const sun = new THREE.DirectionalLight(0xfff0d2, 4.2);
  sun.target.position.set(0, 0, 7);
  sun.position.copy(sun.target.position).addScaledVector(sunDir, 40);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 19, bottom: -19, near: 5, far: 90 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.04;
  sun.shadow.autoUpdate = false;
  sun.shadow.needsUpdate = true;
  scene.add(sun, sun.target);

  const C = TL.LAYOUT.hallC;
  const spot = new THREE.SpotLight(0xe2eaff, 650, 34, 0.135, 0.55, 2);
  spot.position.set(C.x, 14.3, C.z);
  spot.target.position.set(C.x, -3, C.z);
  spot.castShadow = true;
  spot.shadow.mapSize.set(1024, 1024);
  spot.shadow.camera.near = 6;
  spot.shadow.camera.far = 20;
  spot.shadow.bias = -0.0005;
  spot.shadow.normalBias = 0.02;
  spot.shadow.autoUpdate = false;
  spot.shadow.needsUpdate = true;
  scene.add(spot, spot.target);

  const bounce = new THREE.PointLight(0xa9bcff, 0, 13, 1.6); // 빛기둥이 바닥에서 튀어 오르는 차가운 반사광
  bounce.position.set(C.x, -1.2, C.z);
  scene.add(bounce);

  const ft = TL.LAYOUT.camFinalTheta;
  const treasureLight = new THREE.PointLight(0xffc27a, 0, 4, 2);
  treasureLight.position.set(C.x + Math.sin(ft) * 0.9 + Math.cos(ft) * 0.5, -0.85, C.z + Math.cos(ft) * 0.9 - Math.sin(ft) * 0.5);
  scene.add(treasureLight);

  for (const t of torches) {
    scene.add(t.light);
    if (t.kind === "corridor") t.tIgn = TL.TORCH_TIMES[t.index];
    else if (t.kind === "brazier") t.tIgn = TL.BRAZIER_TIME + t.index * 0.12;
    else t.tIgn = TL.HALL_TORCH_TIMES[t.index];
  }
  if (params.has("nots")) for (const t of torches) t.light.castShadow = false;
  const shadowTorches = torches.filter((t) => t.light.castShadow);

  // ---------- 카메라
  const camera = new THREE.PerspectiveCamera(50, TL.ASPECT, 0.05, 140);

  // ---------- 후처리
  const size = fitSize();
  // 깊이 텍스처를 DOF에서 읽어야 하므로 멀티샘플 없이 렌더하고, 계단 현상은 FXAA로 정리
  const rt = new THREE.WebGLRenderTarget(size.w * PR, size.h * PR, { type: THREE.HalfFloatType, samples: 0 });
  rt.depthTexture = new THREE.DepthTexture(size.w * PR, size.h * PR);
  const composer = new EffectComposer(renderer, rt);
  composer.renderTarget2.depthTexture = new THREE.DepthTexture(size.w * PR, size.h * PR);
  composer.addPass(new RenderPass(scene, camera));
  const dof = new DofPass();
  if (params.has("dofdebug")) dof.uniforms.uDebug.value = 1;
  composer.addPass(dof);
  const bloom = new UnrealBloomPass(new THREE.Vector2(size.w, size.h), 0.5, 0.55, 0.92);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  composer.addPass(new FXAAPass());
  const grade = new ShaderPass(GradeShader);
  composer.addPass(grade);

  function fitSize() {
    const W = window.innerWidth, H = window.innerHeight;
    let w = W, h = Math.round(W / TL.ASPECT);
    if (h > H) { h = H; w = Math.round(H * TL.ASPECT); }
    return { w: Math.max(2, w), h: Math.max(2, h) };
  }
  function resize() {
    const s = fitSize();
    renderer.setPixelRatio(PR);
    composer.setPixelRatio(PR);
    renderer.setSize(s.w, s.h);
    composer.setSize(s.w, s.h);
    renderer.domElement.style.width = s.w + "px";
    renderer.domElement.style.height = s.h + "px";
  }
  resize();
  window.addEventListener("resize", resize);

  // ---------- 상태 계산용 임시값
  const vCam = new THREE.Vector3(), vLook = new THREE.Vector3(), vTmp = new THREE.Vector3();
  const fogJ = new THREE.Color(0x52664b), fogC = new THREE.Color(0x0b0806), fogH = new THREE.Color(0x06070b);
  const fogCol = new THREE.Color();
  const hemiSkyJ = new THREE.Color(0xa8c4a0), hemiSkyH = new THREE.Color(0x8090b0);
  const hemiGndJ = new THREE.Color(0x3a3222), hemiGndH = new THREE.Color(0x1a1410);
  const TREASURE = TL.TREASURE_POS;

  const wave = (e, s) => 0.55 * Math.sin(e * 11.3 + s * 3.1) + 0.3 * Math.sin(e * 23.7 + s * 7.3) + 0.25 * Math.sin(e * 5.1 + s * 1.7) + 0.2 * Math.sin(e * 37.1 + s * 2.2);

  function muralDistance(cam) {
    // 카메라→보물 광선이 벽화 원통과 만나는 거리
    const D = vTmp.copy(TREASURE).sub(cam).normalize();
    const px = cam.x - C.x, pz = cam.z - C.z;
    const a = D.x * D.x + D.z * D.z;
    const b = 2 * (px * D.x + pz * D.z);
    const c = px * px + pz * pz - (TL.LAYOUT.hallR - 0.06) ** 2;
    const disc = b * b - 4 * a * c;
    if (disc < 0 || a < 1e-6) return 12;
    return (-b + Math.sqrt(disc)) / (2 * a);
  }

  function update(t, e) {
    shared.time.value = e;
    const white = TL.whiteAt(t);
    const wonder = TL.wonderAt(t);
    const tension = TL.tensionAt(t);

    // ---- 카메라 경로 (스플라인) + 아주 작은 손떨림
    TL.camPos(t, vCam);
    TL.lookPos(t, vLook);
    const rumble = smooth(10.9, 11.15, t) * (1 - smooth(12.0, 12.6, t));
    let amp = t < 4 ? 0.016 : t < 8 ? 0.01 : t < 12 ? 0.003 : t < 16 ? 0.008 : 0.0025;
    if (t > 3.6 && t < 4.4) amp = lerp(0.016, 0.01, smooth(3.6, 4.4, t));
    const sx = Math.sin(e * 0.9) * 0.6 + Math.sin(e * 1.7 + 1.3) * 0.4;
    const sy = Math.sin(e * 1.1 + 0.4) * 0.6 + Math.sin(e * 2.3 + 2.1) * 0.4;
    vCam.x += sx * amp + Math.sin(e * 41) * rumble * 0.008;
    vCam.y += sy * amp + Math.sin(e * 53 + 1) * rumble * 0.01;
    camera.position.copy(vCam);
    const lookAmp = t > 16 ? 0.004 : t > 8 && t < 12 ? 0.004 : 0.02;
    vLook.x += Math.sin(e * 0.7 + 2.0) * lookAmp;
    vLook.y += Math.sin(e * 0.83 + 0.7) * lookAmp;
    camera.lookAt(vLook);

    // ---- 렌즈
    const hfov = TL.hfovAt(t);
    camera.fov = TL.hfovToVfovDeg(hfov);
    camera.updateProjectionMatrix();
    const focalM = TL.hfovToMm(hfov) / 1000;

    // ---- 초점 거리
    const dFacade = vTmp.set(0, 2.2, 12.0).distanceTo(vCam);
    const dTreasure = vCam.distanceTo(TREASURE);
    let focus;
    if (t < 4.5) focus = lerp(Math.max(3.2, dFacade), 4.2, smooth(3.0, 4.5, t));
    else if (t < 8) focus = lerp(4.2, vCam.z - TL.LAYOUT.doorZ, smooth(7.2, 8.0, t));
    else if (t < 12) focus = vCam.z - TL.LAYOUT.doorZ;
    else if (t < 14) focus = lerp(Math.max(0.5, vCam.z - TL.LAYOUT.doorZ), dTreasure, smooth(12.2, 13.8, t));
    else focus = dTreasure;
    if (t > 17.5) {
      const dm = muralDistance(vCam);
      const w = smoother(17.9, 18.5, t) * (1 - smoother(18.9, 19.45, t));
      focus = 1 / lerp(1 / dTreasure, 1 / dm, w);
    }
    focus = Math.max(0.3, focus);
    const fstop = TL.fstopAt(t);
    const res = composer.renderTarget1;
    dof.uniforms.uResolution.value.set(res.width, res.height);
    dof.uniforms.uFocus.value = focus;
    dof.uniforms.uFocal.value = focalM;
    dof.uniforms.uFstop.value = fstop;
    dof.uniforms.uNear.value = camera.near;
    dof.uniforms.uFar.value = camera.far;
    let maxBlurFrac = t < 4 ? 0.013 : t < 8 ? lerp(0.013, 0.005, smooth(4, 5, t)) : t < 12 ? 0.005 : t < 16 ? 0.006 : lerp(0.006, 0.017, smooth(16, 17.2, t));
    const maxBlur = maxBlurFrac * res.width;
    dof.uniforms.uMaxBlur.value = maxBlur;
    // 전경 잎이 화면을 흐릿하게 감싸도록 밀림 구간만 착란원을 과장 (연출용 배율)
    dof.uniforms.uStrength.value = lerp(2.8, 1.0, smooth(3.6, 4.8, t));
    dof.uniforms.uSamples.value = Math.min(112, Math.max(10, Math.ceil(maxBlur * maxBlur * 0.36)));

    // ---- 공간별 보이기 (보이지 않는 구역은 그리지 않음)
    groups.jungle.visible = t < 6.3;
    groups.corridor.visible = t < 14.8;
    groups.hall.visible = t > 10.6;

    // ---- 밀림 햇빛 → 실내
    const sunK = 1 - smooth(4.3, 5.8, t);
    sun.intensity = 4.2 * sunK;
    shared.leafTrans.value = 0.28 * sunK;
    const hallK = smooth(12.0, 14.0, t);
    hemi.intensity = lerp(lerp(0.03, 1.3, sunK), 0.05, hallK);
    hemi.color.copy(hemiSkyJ).lerp(hemiSkyH, 1 - sunK);
    hemi.groundColor.copy(hemiGndJ).lerp(hemiGndH, 1 - sunK);
    fogCol.copy(fogJ).lerp(fogC, smooth(4.2, 6.0, t)).lerp(fogH, hallK);
    scene.fog.color.copy(fogCol);
    scene.fog.density = lerp(lerp(0.042, 0.05, smooth(4.2, 6, t)), 0.022, hallK);
    scene.background.copy(fogCol);

    // ---- 횃불: 카메라 앞에서 차례로 점화, 8–12초엔 흔들림이 커짐
    const camQ = camera.quaternion;
    for (const T of torches) {
      const k = t - T.tIgn;
      let ign = 0, flash = 1;
      if (k > 0) {
        const x = Math.min(1, k / 0.32);
        const c1 = 1.9, c3 = c1 + 1;
        ign = 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); // easeOutBack
        flash = 1 + 1.3 * Math.exp(-k * 5);
      }
      const fl = wave(e, T.seed);
      const flick = 0.86 + 0.1 * fl + tension * 0.16 * Math.sin(e * 29 + T.seed * 5) * Math.sin(e * 3.7 + T.seed);
      T.light.intensity = T.power * Math.max(0, ign) * flick * flash;
      const jit = 0.02 + tension * 0.035;
      T.light.position.set(
        T.lightBase.x + Math.sin(e * 7.1 + T.seed) * jit,
        T.lightBase.y + Math.sin(e * 9.3 + T.seed * 2) * jit,
        T.lightBase.z + Math.sin(e * 8.2 + T.seed * 3) * jit
      );
      const fm = T.flame.material.uniforms, fm2 = T.flame2.material.uniforms;
      fm.uIgn.value = Math.max(0, ign) * (0.92 + 0.1 * fl);
      fm2.uIgn.value = Math.max(0, ign) * (0.85 + 0.12 * Math.sin(e * 6 + T.seed));
      fm.uInt.value = 1.7 * flick * Math.sqrt(flash);
      fm2.uInt.value = 1.25 * flick * Math.sqrt(flash);
      const yaw = Math.atan2(vCam.x - T.flameBase.x, vCam.z - T.flameBase.z);
      T.flame.rotation.y = yaw;
      T.flame2.rotation.y = yaw + 0.6;
      T.flame.scale.setScalar(T.flameScale * (0.95 + 0.08 * fl));
      T.flame2.scale.setScalar(T.flameScale * 0.72);
      T.glow.quaternion.copy(camQ);
      T.glow.material.uniforms.uInt.value = Math.max(0, ign) * flick * flash;
      T.coal.material.emissiveIntensity = Math.min(1, Math.max(0, ign)) * (1.6 + fl * 0.4);
    }
    const corridorShadows = t > 3.8 && t < 12.8;
    for (const T of shadowTorches) T.light.shadow.needsUpdate = corridorShadows;

    // ---- 돌문
    const open = TL.doorOpenAmount(t);
    door.slab.position.y = -open * (door.DH + 0.06) + Math.sin(e * 47) * rumble * 0.004;
    door.puffMat.uniforms.uT.value = t - TL.DOOR_OPEN[0];

    // ---- 홀의 빛기둥과 먼지
    const shaftLevel = lerp(0.3, 1.0, smooth(11.2, 13.4, t)) * (1 + 0.4 * wonder);
    const shaftVeil = 1 - 0.72 * smooth(15.8, 17.2, t); // 빛기둥을 통과해 보는 근접 구간은 베일을 옅게
    for (const { m, k } of hall.shaftMats) m.uniforms.uInt.value = k * shaftLevel * shaftVeil;
    spot.intensity = 650 * shaftLevel;
    bounce.intensity = 2.0 * shaftLevel;
    hall.dustMat.uniforms.uInt.value = smooth(11.0, 13.0, t) * (1 + 0.6 * wonder);

    // ---- 보물
    const tk = smooth(15.6, 17.0, t);
    treasure.sparkMat.uniforms.uInt.value = tk * (1.2 + 2.2 * wonder);
    treasure.topGem.material.emissiveIntensity = 0.15 + wonder * (0.5 + 0.2 * Math.sin(e * 2.2));
    treasureLight.intensity = 2.2 * tk * (1 + 0.5 * wonder);

    // ---- 입자 크기 환산 (픽셀)
    const pxScale = res.height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
    hall.dustMat.uniforms.uScale.value = pxScale;
    treasure.sparkMat.uniforms.uScale.value = pxScale;
    door.puffMat.uniforms.uScale.value = pxScale;
    world.dust.jungle.uniforms.uScale.value = pxScale;
    world.dust.corridor.uniforms.uScale.value = pxScale;
    world.dust.corridor.uniforms.uInt.value = smooth(4.0, 5.5, t);

    // ---- 노출, 블룸, 그레이딩 (흰빛으로 번지는 이음새)
    const interior = smooth(4.2, 6.0, t);
    const closeUp = smooth(16.3, 17.4, t);
    renderer.toneMappingExposure = lerp(1.0, 1.05, interior) * (1 + 3.0 * white * white) * (1 - 0.22 * closeUp);
    bloom.strength = lerp(0.3, 0.38, interior) - 0.12 * closeUp + 0.16 * wonder + 2.2 * white;
    bloom.radius = 0.45 + 0.4 * white;
    bloom.threshold = lerp(lerp(0.95, 1.3, hallK), 0.2, white);
    grade.uniforms.uWhite.value = white;
    if (dof.uniforms.uDebug.value > 0) { bloom.strength = 0; renderer.toneMappingExposure = 1; grade.uniforms.uWhite.value = 0; }
    grade.uniforms.uTime.value = e;
    grade.uniforms.uVignette.value = lerp(0.35, 0.55, interior) * (1 - white);
    grade.uniforms.uGrain.value = 0.03;

    if (SHOW_HUD) {
      hud.textContent = `${t.toFixed(2)}초 · ${TL.hfovToMm(hfov).toFixed(1)}mm (가로 ${THREE.MathUtils.radToDeg(hfov).toFixed(1)}°) · f/${fstop.toFixed(1)} · 초점 ${focus.toFixed(2)}m`;
    }
  }

  // ---------- 셰이더 예열 + 그림자 1회 생성
  for (const g of Object.values(groups)) g.visible = true;
  update(TL.DURATION * 0.6, 0);
  for (const g of Object.values(groups)) g.visible = true;
  for (const T of shadowTorches) T.light.shadow.needsUpdate = true;
  sun.shadow.needsUpdate = true;
  spot.shadow.needsUpdate = true;
  renderer.compile(scene, camera);
  composer.render();

  loading.classList.add("hidden");
  if (SHOW_HUD) hud.classList.remove("hidden");

  const timer = new THREE.Timer();
  timer.connect(document);
  let frames = 0, fpsT = 0, lastDrop = -100;
  renderer.setAnimationLoop((ts) => {
    timer.update(ts);
    const el = timer.getElapsed();
    const e = el + T_OFFSET;
    const t = FREEZE ? T_OFFSET : ((e % TL.DURATION) + TL.DURATION) % TL.DURATION;
    update(t, FREEZE ? T_OFFSET : e);
    composer.render();
    frames++;
    if (el - fpsT > 1.5) {
      const fps = frames / (el - fpsT);
      window.__fps = fps;
      frames = 0; fpsT = el;
      // 60fps를 지키기 위한 적응형 해상도: 느리면 내부 해상도를 조금씩 낮춘다
      if (!FREEZE && fps < 52 && PR > 0.7) { PR = Math.max(0.7, PR - 0.15); lastDrop = el; resize(); }
      else if (!FREEZE && fps > 59.5 && PR < PR_MAX - 0.01 && el - lastDrop > 10) { PR = Math.min(PR_MAX, PR + 0.05); resize(); }
    }
  });
  window.__ready = true;
  if (params.has("debug")) {
    window.__dbg = () => torches.map((T) => ({ k: T.kind, i: T.index, tIgn: T.tIgn, I: +T.light.intensity.toFixed(2), ign: +T.flame.material.uniforms.uIgn.value.toFixed(2), pos: T.flameBase.toArray().map((v) => +v.toFixed(2)), vis: T.group.visible, parentVis: T.group.parent && T.group.parent.visible }));
  }
}

main().catch((err) => {
  console.error(err);
  loading.textContent = "장면을 불러오지 못했습니다. WebGL2를 지원하는 브라우저에서 열어 주세요.";
});
