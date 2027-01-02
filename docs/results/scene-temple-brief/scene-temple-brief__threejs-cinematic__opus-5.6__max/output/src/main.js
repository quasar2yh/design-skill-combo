// 밀림 속 신전 원테이크. 부팅 순서: 렌더러 → (파일 받기 + 셰이더 컴파일) → 장면 조립 → 예열 → 재생
import * as THREE from 'three';
import { U, make } from './materials.js';
import { Post } from './post.js';
import { state, DUR } from './timeline.js';
import { L } from './layout.js';
import { textureJobs, canopyJob, fsTri } from './textures.js';
import { fetchBin, decodeSculpts } from './assets.js';
import { addStone } from './world/stone.js';
import { addCoins, addVessels, addGems, addBeads, EYE } from './world/treasure.js';
import { addWater, renderReflection, REFL } from './world/water.js';
import { addOculus } from './world/oculus.js';
import { facadeRoots, corridorRoots, chamberRoots } from './world/roots.js';
import { addJungle } from './world/jungle.js';
import { addFX } from './world/fx.js';
import { UNI, LIB } from './glsl/common.js';
import { TIERS, CFG, pickTier } from './quality.js';
import { lodReady } from './lib/lod.js';

// 확인용 주소 인자: ?t=12.5(그 시점에 멈춤) ?q=0..3(화질 단계) ?px=(내부 픽셀 수) ?cam=x,y,z,tx,ty,tz,fov
const Q = new URLSearchParams(location.search), DEV = Q.has('dev') || Q.has('t'), RAD = Math.PI / 180;
const $ = (id) => document.getElementById(id), veil = $('veil'), msg = $('msg'), bar = $('bar'); let canvas = $('scene');
let done = 0; const progress = (k) => { done = Math.max(done, k); bar.style.transform = `scaleX(${done})`; };
const say = (text) => { msg.textContent = text; veil.className = 'notice'; };
const sleep = (ms = 0) => new Promise((f) => setTimeout(f, ms));
const MK = {}, mark = (k) => { MK[k] = Math.round(performance.now()); };

const LOCAL = location.protocol === 'file:', base = new URL('./assets/', document.currentScript.src); let got = 0;
const files = LOCAL ? null : Promise.all(['sculpt.bin', 'coins.bin', 'bake.bin'].map((f) => fetchBin(new URL(f, base), () => progress((++got / 3) * 0.35)))); files?.catch(() => {});

let run = 0, losses = 0; // 컨텍스트를 잃으면 새 캔버스로 처음부터 다시 만든다
function relaunch(id) { if (id !== run) return; run++; if (++losses > 4) { say('그래픽 장치를 계속 쓸 수 없습니다. 브라우저를 다시 시작해 주세요.'); return; } msg.textContent = '다시 준비하는 중'; veil.className = ''; setTimeout(boot, 300); }

/** 살아 있는 WebGL 2 컨텍스트를 연다. 그래픽 프로세스가 막 뜨는 환경은 첫 컨텍스트를 곧바로 잃기도 해서 확인하고 돌려준다 */
async function openRenderer() {
  for (let k = 0; k < 6; k++) {
    if (k) { await sleep(100 * k); const c = canvas.cloneNode(false); canvas.replaceWith(c); canvas = c; }
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: Q.get('pp') === 'low' ? 'low-power' : 'high-performance', preserveDrawingBuffer: true }); if (!gl) { if (k) return null; continue; }
    for (let i = 0; i < 3 && !gl.isContextLost(); i++) { gl.clear(gl.COLOR_BUFFER_BIT); gl.getParameter(gl.VERSION); gl.getError(); await sleep(8); } if (!gl.isContextLost()) return new THREE.WebGLRenderer({ canvas, context: gl });
  } return null; }

async function boot() {
  const id = ++run; let r; const gone = () => id !== run; try {
    mark('start'); r = await openRenderer(); if (!r) { say('이 장면을 보려면 WebGL 2를 지원하는 브라우저가 필요합니다.'); return; }
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); relaunch(id); }); await build(r, gone); if (!gone()) { progress(1); veil.className = 'gone'; window.__ready = true; }
  } catch (e) { if (gone()) return; if (r?.getContext().isContextLost()) { relaunch(id); return; } console.error(e); window.__err = String((e && e.stack) || e); say(e.name === 'FileError' ? '장면 파일을 불러오지 못했습니다. 이 폴더를 정적 웹 서버로 열었는지 확인해 주세요.' : '장면을 시작하지 못했습니다. 브라우저를 최신 버전으로 바꾼 뒤 다시 열어 주세요.'); }
}

async function build(r, gone) {
  const gl = r.getContext(); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.info.autoReset = false; r.setPixelRatio(1); r.setClearColor(0x000000, 1); r.debug.checkShaderErrors = Q.has('dev');
  const tier = Q.has('q') ? +Q.get('q') : pickTier(gl), q = Object.assign(CFG, TIERS[tier]); U.uRes.value.set(1280, 720);
  const settle = async () => { const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); while (!gone() && s && gl.clientWaitSync(s, gl.SYNC_FLUSH_COMMANDS_BIT, 0) === gl.TIMEOUT_EXPIRED) await sleep(); gl.deleteSync(s); }; // GPU가 여기까지 끝내기를 기다린다

  // ---- 파일을 받는 동안 장면과 무관한 셰이더부터 컴파일 ----
  const cam0 = new THREE.PerspectiveCamera(), par = gl.getSupportedExtensions().includes('KHR_parallel_shader_compile'); 
  const precompile = async (list, step = () => {}) => { const s = new THREE.Scene(), add = ([g, m]) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; s.add(o); }; if (par) { list.forEach(add); await r.compileAsync(s, cam0); return; }
    for (let i = 0; i < list.length && !gone(); i++) { s.clear(); add(list[i]); r.compile(s, cam0); const p = r.properties.get(list[i][1]).currentProgram; if (p) gl.getProgramParameter(p.program, gl.LINK_STATUS); step((i + 1) / list.length); await sleep(); } }; // 병렬 컴파일이 없는 브라우저는 하나씩 끝내며 진행 막대를 움직인다
  const post = new Post(r, q), tj = textureJobs(q.tex, q.aniso), cj = canopyJob(); const early = precompile([...post.materials, ...[...tj, cj].flatMap((j) => j.mats)].map((m) => [fsTri, m]));
  const [sb, cb, bake] = await files; mark('fetch'); const sc = await decodeSculpts(sb); await lodReady(); mark('decode'); await sleep(); if (gone()) return;

  // ---- 장면 조립 ----
  const scene = new THREE.Scene(); const G = { ext: new THREE.Group(), cor: new THREE.Group(), cha: new THREE.Group(), fx: new THREE.Group() }; scene.add(G.ext, G.cor, G.cha, G.fx);
  const info = addStone(G, sc, bake); mark('stone'); progress(0.5); await sleep(); if (gone()) return;
  const coins = addCoins(G.cha, cb, q.coins[0], q.coins[1]); addVessels(G.cha); addGems(G.cha); addBeads(G.cha);
  const fr = facadeRoots(G.ext, sc); addJungle(G.ext, fr, (t) => { const k = state(t, {}); return [k.x, k.y, k.z]; }); mark('jungle'); progress(0.6); await sleep(); if (gone()) return;
  corridorRoots(G.cor); chamberRoots(G.cha, info.topY); const ocu = addOculus(G.cha, info.topY); const waterE = addWater(G.ext, 0), waterC = addWater(G.cha, 2);

  // 횃불: 카메라 오른쪽 조금 앞. 불티도 같은 함수에서 태어난다
  const tc = new THREE.PerspectiveCamera(), te = new THREE.Euler(0, 0, 0, 'YXZ'), rt = new THREE.Vector3(), fw = new THREE.Vector3();
  const torchPose = (k, pos, dir) => {
    te.set(k.pitch * RAD, k.yaw * RAD, k.roll * RAD); tc.quaternion.setFromEuler(te); rt.set(1, 0, 0).applyQuaternion(tc.quaternion); fw.set(0, 0, -1).applyQuaternion(tc.quaternion);
    pos.set(k.x, k.y, k.z).addScaledVector(rt, 0.66 + Math.sin(k.t * 13.1) * 0.02).addScaledVector(fw, 0.34); pos.y += 0.10 + Math.sin(k.t * 9.7 + 1) * 0.02; if (dir) { dir.copy(fw); dir.y *= 0.4; dir.normalize(); } return pos; };
  const fx = addFX(G.fx, (t) => torchPose(state(t, {}), new THREE.Vector3()).toArray(), info.topY, q);

  const PV = 'varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }';
  // 보물실을 그리지 않는 동안 문 너머를 막는 푸른 어둠
  const plug = new THREE.Mesh(new THREE.PlaneGeometry(6, 7), make({ zone: 1, depth: false, vs: PV, fs: 'varying vec3 vP; void main(){ vec2 q=vP.xy-vec2(0.,-.3); gl_FragColor=vec4(applyFog(COOLC*uDoorI*(.010+.022*exp(-dot(q,q)*.5)),vP),1.); }' })); plug.position.set(0, 0.5, -21.4); plug.userData.noShadow = true; plug.renderOrder = 4; G.cor.add(plug);
  // 회랑 천장 구멍 너머의 하늘(옆은 흙벽)
  const hs = new THREE.Mesh(new THREE.BoxGeometry(4, 0.95, 4), make({ zone: 1, depth: false, side: THREE.BackSide, vs: PV, fs: 'varying vec3 vP; void main(){ vec2 p=vP.xz+.04*vec2(sin(uT*.8+vP.z*3.),cos(uT*.7)); float n=texture2D(tNoise,p*.16).r*.6+texture2D(tNoise,p*.52).g*.4; vec3 c=mix(vec3(.03,.07,.03),vec3(.72,.90,.86)*3.2,smoothstep(.44,.52,n))*uShaftI*uShaftI*smoothstep(8.6,5.,uCam.z+10.7); gl_FragColor=vec4(mix(vec3(.006,.008,.006),c,step(5.28,vP.y)),1.); }' })); hs.position.set(0.6, 4.825, L.shaft.z); hs.userData.noShadow = true; hs.renderOrder = 4; G.cor.add(hs);
  // 밀림의 하늘(안개와 같은 색)
  const sky = new THREE.Mesh(new THREE.SphereGeometry(70, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); gl_Position.z=gl_Position.w*.99999; }', fragmentShader: UNI + LIB + 'varying vec3 vD; void main(){ gl_FragColor=vec4(fogSky(normalize(vD)),1.); }' })); sky.userData.noShadow = true; sky.frustumCulled = false; sky.renderOrder = 5; G.ext.add(sky);
  mark('build'); progress(0.68);

  // ---- 나머지 셰이더를 한꺼번에 컴파일(지원하면 병렬) ----
  const mats = new Map(); scene.traverse((o) => { if (o.isMesh) { mats.set(o.material, o.geometry); const d = o.material.userData.depth; if (d && !o.userData.noShadow) mats.set(d, o.geometry); } });
  await sleep(); if (gone()) return; const late = precompile([...mats].map(([m, g]) => [g, m]), (k) => progress(0.68 + k * 0.25)); await Promise.all([early, late]); mark('compile'); progress(0.82); await sleep(); if (gone()) return;
  [U.tStone.value, U.tMoss.value, U.tNoise.value] = tj.map((j) => j.run(r)); U.tCanopy.value = cj.run(r, U.tNoise.value); mark('tex');

  // ---- 그림자 지도 ----
  const mkShadow = (n) => { const t = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); t.compareFunction = THREE.LessEqualCompare; t.minFilter = t.magFilter = THREE.LinearFilter; return new THREE.WebGLRenderTarget(n, n, { depthTexture: t, format: THREE.RedFormat, type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); };
  const sunRT = mkShadow(q.sun), torchRT = mkShadow(q.torch), beamRT = mkShadow(q.beam); U.tSunS.value = sunRT.depthTexture; U.tTorchS.value = torchRT.depthTexture; U.tBeamS.value = beamRT.depthTexture; for (const t of [sunRT, torchRT, beamRT]) { r.setRenderTarget(t); r.clear(); }
  const sunCam = new THREE.OrthographicCamera(-15, 15, 17, -13, 1, 70); sunCam.position.copy(U.uSunDir.value).multiplyScalar(38).add(new THREE.Vector3(0, 2, 5)); sunCam.lookAt(0, 2, 5); sunCam.updateMatrixWorld(); U.uSunM.value.multiplyMatrices(sunCam.projectionMatrix, sunCam.matrixWorldInverse);
  const H = new THREE.Vector3(L.hole[0], info.topY + 0.2, L.hole[2]), A = new THREE.Vector3(...L.aim); U.uBeamDir.value.copy(H).sub(A).normalize(); U.uHole.value.set(H.x, H.y, H.z, L.holeR);
  const beamCam = new THREE.OrthographicCamera(-2.6, 2.6, 2.6, -2.6, 0.5, 16); beamCam.position.copy(A).addScaledVector(U.uBeamDir.value, 12.5); beamCam.up.set(0, 0, -1); beamCam.lookAt(A); beamCam.updateMatrixWorld(); U.uBeamM.value.multiplyMatrices(beamCam.projectionMatrix, beamCam.matrixWorldInverse);
  const torchCam = new THREE.PerspectiveCamera(122, 1, 0.12, 26); const groups = Object.entries(G).filter(([k]) => k !== 'fx');
  const shadowPass = (cam, target, on, torch = false) => {
    const was = [], vis = groups.map(([, g]) => g.visible), f0 = G.fx.visible; G.fx.visible = torch; groups.forEach(([k, g]) => { g.visible = on.includes(k); });
    scene.traverseVisible((o) => { if (!o.isMesh) return; const d = o.material.userData.depth; was.push([o, o.material]); o.userData.cast = !!d && !o.userData.noShadow && !(torch && o.userData.noTorch); }); // 먼저 모으고 나서 바꾼다
    for (const [o] of was) { if (o.userData.cast) o.material = o.material.userData.depth; else o.visible = false; }
    r.setRenderTarget(target); r.clear(); r.render(scene, cam); for (const [o, m] of was) { o.material = m; o.visible = true; } groups.forEach(([, g], i) => { g.visible = vis[i]; }); G.fx.visible = f0; };

  // ---- 한 시점의 상태를 장면에 옮긴다 ----
  const cam = new THREE.PerspectiveCamera(45, 16 / 9, 0.05, 90), s = {}, sp = {}, prevVP = new THREE.Matrix4(), eul = new THREE.Euler(0, 0, 0, 'YXZ'), look = new THREE.Vector3(); let reflRT = null;
  const place = (k) => { cam.position.set(k.x, k.y, k.z); eul.set(k.pitch * RAD, k.yaw * RAD, k.roll * RAD); cam.quaternion.setFromEuler(eul); cam.fov = k.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
  const fv = Q.get('cam')?.split(',').map(Number);
  function update(T) {
    state(T, s); state(Math.max(0, s.t - 1 / 48), sp); place(sp); if (fv) { cam.position.set(fv[0], fv[1], fv[2]); cam.lookAt(fv[3], fv[4], fv[5]); cam.fov = fv[6]; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); } prevVP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); if (!fv) place(s); // 셔터 1/48초 전의 카메라
    U.uT.value = s.t; U.uCam.value.copy(cam.position); U.uSunI.value = 21 * s.sun; U.uSkyI.value = s.sky; U.uTorchI.value = 9.5 * s.torch; U.uShaftI.value = s.shaft; U.uDoorI.value = s.doorGlow; U.uDoorY.value = s.slab + 0.12; U.uCoolI.value = s.cool; U.uBeamI.value = 24 * s.beam; U.uOpen.value = s.open; U.uLid.value.set(0, -s.lid, 1.39);
    info.door.position.y = s.slab + s.slabShake; EYE.value = s.eye; U.uEyeS.value = s.eye2; ocu.lid.position.z = L.hole[2] - s.lid; ocu.lid.position.x = L.hole[0] + s.lidShake;
    const td = U.uTorchDir.value, tp = U.uTorchPos.value; torchPose(s, tp, td); if (fv) tp.copy(cam.position); torchCam.position.copy(tp); torchCam.lookAt(look.copy(tp).add(td)); torchCam.updateMatrixWorld(); U.uTorchM.value.multiplyMatrices(torchCam.projectionMatrix, torchCam.matrixWorldInverse);
    G.ext.visible = s.t < 6.0 || !!fv; G.cor.visible = s.t < 13.4 || !!fv; G.cha.visible = s.t > 5.3 || !!fv; plug.visible = !G.cha.visible; coins.visible = q.farCoins || s.t > 9.3; fx.update(s.t);
  }
  function render(target = null) {
    const inCha = s.t > q.reflFrom, outE = q.reflOut && s.t < 4.45; REFL.uReflOn.value = inCha || outE ? 1 : 0; if (inCha || outE) renderReflection(r, scene, cam, inCha ? L.water : waterE.position.y, reflRT, U);
    if (s.torch > 0.001) shadowPass(torchCam, torchRT, s.t < 5.6 ? ['ext', 'cor'] : ['cor'], true);
    const k = post.h / 1080; fx.mote.value.set(s.aperture * k, s.focus, (s.maxCoc || 26) * k); r.setRenderTarget(post.main); r.clear(); r.render(scene, cam); post.render(cam, prevVP, s, target);
  }

  // ---- 크기: 캔버스는 화면에 맞추고, 내부 해상도는 성능에 맞춘다 ----
  let scale = 1, cw = 0, ch = 0; const cap = +(Q.get('px') || q.px);
  const setScale = (k) => { scale = k; const f = Math.min(1, Math.sqrt(cap / (cw * ch))) * k, w = Math.max(160, Math.round(cw * f / 2) * 2), h = Math.round(w * 9 / 16); post.setSize(w, h, cw, ch); reflRT?.dispose(); reflRT = new THREE.WebGLRenderTarget(Math.round(w * q.refl), Math.round(h * q.refl), { type: THREE.HalfFloatType, format: THREE.RGBAFormat, samples: q.msaa ? 2 : 0, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); U.uRes.value.set(w, h); };
  const resize = () => { const w = Math.min(innerWidth, innerHeight * 16 / 9), h = w * 9 / 16, dpr = Math.min(devicePixelRatio || 1, 2); canvas.style.width = `${w}px`; canvas.style.height = `${h}px`; const c = Math.min(1, Math.sqrt(q.canvas / (w * dpr * h * dpr))); const a = Math.max(320, Math.round(w * dpr * c)), b = Math.round(a * 9 / 16); if (a === cw && b === ch) return; cw = a; ch = b; r.setSize(cw, ch, false); setScale(scale); };

  // ---- 예열: 그림자와 환경 반사를 굽고, 주요 시점을 작게 한 번씩 그려 첫 재생이 끊기지 않게 한다 ----
  const probeRT = new THREE.WebGLCubeRenderTarget(q.probe, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }), black = new THREE.WebGLCubeRenderTarget(4); U.tProbe.value = black.texture; update(0); shadowPass(sunCam, sunRT, ['ext']); shadowPass(beamCam, beamRT, ['cha']);
  { // 빛이 다 들어온 보물실을 섬 위에서 한 번 찍어 금의 반사 환경으로 쓴다
    update(18); G.ext.visible = false; G.cor.visible = true; const hide = [info.mask, waterC, G.fx]; hide.forEach((o) => { o.visible = false; }); const c = new THREE.CubeCamera(0.05, 60, probeRT); c.position.set(0, 0.55, -31.2); U.uCam.value.copy(c.position); U.uTorchI.value = 0; U.uDoorI.value = 0; c.update(r, scene); U.tProbe.value = probeRT.texture; hide.forEach((o) => { o.visible = true; }); }
  cw = 320; ch = 180; r.setSize(cw, ch, false); setScale(1); for (const t of q.warm) { update(t); render(); await sleep(); if (gone()) return; } await settle(); mark('warm'); progress(0.95); if (gone()) return; cw = 0; resize(); const onSize = () => { if (gone()) removeEventListener('resize', onSize); else resize(); }; addEventListener('resize', onSize);
  const cost = async (t) => { update(t); render(); await settle(); const a = performance.now(); update(t); render(); update(t); render(); await settle(); return (performance.now() - a) / 2; };
  let ms = 0; if (q.probeAt.length && !Q.has('px') && !Q.has('t')) { for (const t of q.probeAt) ms = Math.max(ms, await cost(t)); const fit = (b) => Math.sqrt(b / ms); let k = fit(13.5); if (k < 0.66) k = Math.max(fit(q.slow), q.min); if (k < 1) setScale(Math.max(q.min, Math.min(1, k))); } mark('first'); if (gone()) return;

  const stats = () => ({ tier, scale: +scale.toFixed(2), w: post.w, h: post.h, cw, ch, ms: +ms.toFixed(1) });
  let frozen = false; if (DEV) Object.assign(window, { __marks: MK, __scene: { r, scene, G, U, post, cam, s, info, update, render, state, prevVP, stats, setScale }, __seek: (t) => { frozen = true; update(t); render(); gl.finish(); } });
  if (Q.has('t')) { window.__seek(+Q.get('t')); return; }

  // ---- 재생: 20초마다 처음부터. 프레임이 밀리면 내부 해상도를 낮추고, 낮춰도 나아지지 않으면 되돌린다 ----
  let t0 = 0, last = 0, n = 0, sum = 0, before = 0, tries = 0, back = 1;
  const pace = (dt) => { if (tries > 5 || dt > 400) return; n++; sum += dt; if (sum < 900 || n < 5) return; const avg = sum / n; n = sum = 0;
    if (before && avg > before * 0.93) { if (++tries > 1 && back !== scale) { setScale(back); tries = 9; } } else if (before) { tries = 0; back = scale; } before = 0; // 두 번 낮춰도 그대로면 화면 주사율이나 CPU 탓이다
    if (tries < 9 && avg > 21 && scale > q.min) { if (!tries) back = scale; before = avg; setScale(Math.max(q.min, scale * (avg > 30 ? 0.8 : 0.9))); } };
  const loop = (now) => { if (gone()) return; requestAnimationFrame(loop); if (frozen) return; if (!t0) t0 = now; if (last && now - t0 > 400) pace(now - last); last = now; update(((now - t0) / 1000) % DUR); render(); };
  requestAnimationFrame(loop);
}
if (LOCAL) say('파일을 직접 열면 브라우저가 장면을 읽지 못합니다. 이 폴더를 정적 웹 서버로 열어 주세요.'); else boot();
