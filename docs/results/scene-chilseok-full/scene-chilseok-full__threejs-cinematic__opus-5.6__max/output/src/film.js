// 장면 조립과 숏별 연출. 모든 것이 필름 시간 T의 함수라서 어느 시각으로 옮겨도 같은 그림이 나온다.
import * as THREE from 'three';
import { U, v3, rgb, clamp, lerp, smooth, DEG, bakeNoise, blit, fsGeo } from './core.js';
import { SHOTS, DISSOLVE, DUR, shotAt, trailAt, cloudAt, worldTime } from './timeline.js';
import { makePipeline } from './pipeline.js';
import { makeSky } from './sky.js';
import { bakeClouds, horizonClouds, bankClouds } from './clouds.js';
import { makeFlock } from './flock.js';
import { makeRiver, bankList } from './river.js';
import { deckY } from './bridge.js';
import { makeCast } from './cast.js';
import { makeRain } from './rain.js';
import { makePair } from './pair.js';
import { END } from './band.js';

export function makeFilm(renderer) {
  U.uNoise.value = bakeNoise(renderer);
  const P = makePipeline(renderer);
  const scene = new THREE.Scene();
  scene.matrixWorldAutoUpdate = false;
  const cam = new THREE.PerspectiveCamera(50, 16 / 9, 0.25, 900);
  cam.filmGauge = 36;
  P.setNF(cam.near, cam.far);

  const sky = makeSky(renderer);
  const tCloud = bakeClouds(renderer);
  const CU = { uCloudT: { value: 0 }, uCloudLift: { value: 0 }, uCloudAmt: { value: 1 }, uCloudLit: { value: rgb('#d3d7da') }, uCloudMid: { value: rgb('#7488a6') }, uCloudDark: { value: rgb('#26344f') } };
  const ring = horizonClouds(tCloud, CU);
  for (const o of [...sky.list, ring]) scene.add(o);

  const world = new THREE.Group(); world.matrixAutoUpdate = false; scene.add(world);
  const flock = makeFlock(), river = makeRiver(), bank = bankClouds(tCloud, CU, bankList()), cast = makeCast(), BU = bank.material.uniforms;
  const rain = makeRain(), pair = makePair();
  world.add(flock.group, ...river.list, bank, cast.group);
  const over = new THREE.Scene(); over.matrixWorldAutoUpdate = false; over.add(...rain.list, pair.mesh); rain.R.uNF = P.nf;      // 배경 흐림 뒤에 덧그리는 층: 비와 두 줄기 빛
  for (const m of rain.list) m.material.uniforms.uNF = P.nf;

  const look = { uGlow: 1, uPaperK: 1, uVig: 0.42, tone: v3(1, 1, 1), line: 1 };
  const SKY1 = END;                                          // 숏 1의 구도이자 숏 6이 도착하는 구도

  // ---- 빛과 공기 ----
  const set3 = (u, c) => u.value.set(c[0], c[1], c[2]);
  const light = (o) => {
    U.uKey.value.set(...o.key).normalize(); set3(U.uKeyCol, o.keyCol); set3(U.uShade, o.shade);
    U.uRimDir.value.set(...o.rim).normalize(); set3(U.uRimCol, o.rimCol); set3(U.uRimCol2, o.rimCol2 ?? o.rimCol); U.uRimK.value = o.rimK ?? 1; U.uRimW.value = o.rimW ?? 0;
    set3(U.uLampCol, o.lampCol ?? [0, 0, 0]); U.uLampK.value = o.lampK ?? .12;
    set3(U.uAir, o.air); U.uAirK.value = o.airK;
    const h = o.haze; sky.S.uHaze.value.set(h[0], h[1], h[2], h[3]);
    set3(CU.uCloudLit, o.cLit ?? [.827, .843, .855]); set3(CU.uCloudMid, o.cMid ?? [.455, .533, .651]); set3(CU.uCloudDark, o.cDark ?? [.149, .204, .310]);
    sky.S.uSkyLift.value = o.sky ?? 1;
  };
  const HAZE = [.34, .41, .53], DEEP = [.285, .355, .485], NIGHT = { cMid: [.405, .482, .612], cDark: [.120, .168, .268] };   // 숏 2-5 는 쪽빛을 한 겹 더 올린다

  const timelapse = (tau) => {                               // 숏 1 과 숏 6 의 하늘: 북극성을 도는 시간
    const t = trailAt(tau);
    sky.S.uTheta.value = t; sky.S.uTrail.value = t;
    sky.S.uSmear.value = 1.5 * DEG * (1 - Math.exp(-t / (5 * DEG)));
    CU.uCloudT.value = cloudAt(tau); CU.uCloudLift.value = 5; sky.S.uHor.value = Math.sin(4 * DEG); sky.MU.uMoonA.value = 0; sky.S.uPair.value = 1;
  };
  const still = (T) => {                                     // 숏 2-5 의 하늘: 은하수가 북쪽 지평선에서 곧게 일어서 있다
    sky.S.uTheta.value = 0; sky.S.uTrail.value = 0; sky.S.uSmear.value = 0;
    CU.uCloudT.value = 2 + T * 0.12; CU.uCloudLift.value = 0; sky.S.uHor.value = -0.02; sky.MU.uMoonA.value = 0;
  };
  const show = (o) => { world.visible = flock.ready; cast.show(o.g, o.j, o.ox); flock.free.visible = !!o.free; BU.uNear.value = o.near ?? 7; flock.U.uPerch.value = o.perch ?? 0; river.under.visible = !!o.perch; rain.set(0, 0, 0, 0); pair.mesh.visible = false; river.R.uRiverAmt.value = river.R.uGrainAmt.value = 1; BU.uBankAmt.value = 1; cast.fade(0); };

  // ---- 숏 ----
  const X3 = -31.2, X4 = 31.2, D3 = 5.15;                    // 숏 3·4 카메라 자리: 서로 거울이다
  const stage = {
    1: {
      cam(T, c) { c.p.set(END.x, END.y, END.z); c.yaw = SKY1.yaw; c.pitch = SKY1.pitch; },
      set(T) { world.visible = false; timelapse(T); light({ key: [.3, .8, .5], keyCol: [1, 1, 1], shade: [.42, .49, .66], rim: [0, .4, -1], rimCol: [1, .98, .92], air: [.19, .25, .37], airK: .004, haze: [...HAZE, 0] }); },
    },
    2: {
      cam(T, c) {
        const k = (T - 5) / 5, phi = lerp(27, -8, k) * DEG, R = lerp(60, 72, smooth(-.1, 1, k));
        c.p.set(Math.sin(phi) * R, lerp(11, 2.6, smooth(-.1, 1, k)), Math.cos(phi) * R);
        c.look(lerp(10, 0, smooth(-.05, .75, k)), lerp(11.5, 7.6, smooth(.1, .95, k)), lerp(8, 0, k));
      },
      set(T) {
        const k = (T - 5) / 5; still(T); show({ free: true });
        light({ key: [.35, .75, .55], keyCol: [.98, 1, 1.06], shade: [.42, .49, .66], rim: [.2, .5, -.8], rimCol: [.86, .90, .96], rimK: .8, air: [.190, .252, .372], airK: .0032, haze: [...DEEP, lerp(.98, .66, smooth(.3, 1, k))], sky: lerp(1, .76, smooth(.15, .9, k)), ...NIGHT });
        flock.select('s2', (x, y, z, i) => { const p = flock.posAt(i, 5.2); return Math.hypot(p[0] - 27, p[1] - 11, p[2] - 53) < 27; }); flock.clip('A');
      },
    },
    3: {
      cam(T, c) { c.p.set(X3, deckY(X3) + .80, D3); c.look(X3, deckY(X3) + .945, 0); },
      set(T) {
        still(T); show({ g: true, ox: true, perch: 1 });
        cast.walkG(T, X3 - 1.02);
        cast.oxAt(X3 - 2.35, -.16, -3.2, -.16, T); cast.lanternAt(X3 - 2.08, -.10, -1.15, .10, T, 1);
        light({ key: [.78, .55, .20], keyCol: [1.04, .95, .80], shade: [.50, .47, .56], rim: [-.65, .45, -.6], rimCol: [1, .83, .55], rimK: 1, lampCol: [.86, .50, .20], lampK: .34, air: [.150, .190, .290], airK: .006, haze: [...DEEP, .55], sky: .76, ...NIGHT });
        set3(U.uLamp, cast.lamp.toArray());
        flock.select('s3', (x, y, z) => Math.abs(x - X3) < 5.5 && y > deckY(x) - 1.2); flock.clip('A'); flock.U.uAnim.value.w = 0;
        cast.feet(flock.U.uFeet.value, cast.g, cast.j);
      },
    },
    4: {
      cam(T, c) { c.p.set(X4, deckY(X4) + .80, D3); c.look(X4, deckY(X4) + .945, 0); },
      set(T) {
        still(T); show({ j: true, perch: 1 });
        cast.walkJ(T, X4 + 1.02);
        sky.MU.uMoonA.value = 1; sky.MU.uMoonDir.value.set(-.055, .098, -1).normalize();
        light({ key: [-.74, .58, .26], keyCol: [.93, .98, 1.06], shade: [.46, .54, .76], rim: [-.25, .55, -.8], rimCol: [.93, .97, 1.0], rimK: 1, air: [.120, .165, .270], airK: .006, haze: [...DEEP, .45], sky: .76, ...NIGHT });
        flock.select('s4', (x, y, z) => Math.abs(x - X4) < 5.5 && y > deckY(x) - 1.2); flock.clip('A');
        cast.feet(flock.U.uFeet.value, cast.g, cast.j);
      },
    },
  };
  const orbit = (T) => (52 - 90 * (T - 14)) * DEG;           // 4초에 정확히 한 바퀴. 직녀의 어깨 너머에서 시작해 왼쪽으로 돈다
  stage[5] = {
    cam(T, c) {
      const a = orbit(T), R = 3.05, y = deckY(0);
      c.p.set(Math.sin(a) * R, y + 1.40, Math.cos(a) * R); c.look(0, y + 1.215, 0);
    },
    set(T) {
      const a = orbit(T), wet = smooth(15.6, 17, T);
      still(T); show({ g: true, j: true, perch: 1 });
      cast.meet(T);
      sky.MU.uMoonA.value = 1 - smooth(15.4, 16.6, T); sky.MU.uMoonDir.value.set(-.055, .098, -1).normalize();
      const s = Math.sin(a), c = Math.cos(a);
      light({ key: [s * .52 - .14, .80, c * .52 + .1], keyCol: [lerp(.91, .85, wet), lerp(.895, .875, wet), lerp(.91, .96, wet)], shade: [.43, .47, .66], rim: [-s * .8, .42, -c * .8], rimCol: [1.06, .88, .58], rimCol2: [.92, 1.0, 1.08], rimK: 1, rimW: .10,
        air: [.140, .185, .290], airK: .008, haze: [...DEEP, lerp(.58, .74, wet)], sky: lerp(.80, .70, wet), ...NIGHT });
      flock.select('s5', (x, y, z) => Math.abs(x) < 6.5 && y > deckY(x) - 1.2); flock.clip('A');
      cast.feet(flock.U.uFeet.value, cast.g, cast.j);
      if (T > 15.95) rain.set(smooth(15.97, 17.1, T), 0, deckY(0), 0);
    },
  };
  // 숏 6: 크레인이 솟으며 고개를 든다. 마지막 프레임의 하늘은 숏 1의 첫 프레임과 같은 식, 같은 구도다.
  const w0 = v3(), w1 = v3(), ease = (x) => { x = clamp(x); return x * x * x * (x * (6 * x - 15) + 10); };
  stage[6] = {
    cam(T, c) {
      const k = ease((T - 17.8) / 2.1), q = ease((T - 18.12) / 1.84);     // 먼저 솟고, 반 박자 늦게 고개를 든다
      c.p.set(lerp(-2.5, END.x, k), lerp(5.6, END.y, k), lerp(40, END.z, k)); c.yaw = lerp(-2 * DEG, SKY1.yaw, q); c.pitch = lerp(3.5 * DEG, SKY1.pitch, q);
    },
    set(T) {
      const tau = T - DUR, out = 1 - smooth(18.9, 19.75, T);
      timelapse(tau); show({ g: T < 19, j: T < 19 });
      cast.meet(T); cast.fade(smooth(18.34, 18.86, T));
      light({ key: [.35, .75, .55], keyCol: [.98, 1, 1.06], shade: [.44, .50, .66], rim: [.2, .5, -.8], rimCol: [.90, .93, .97], rimK: .8, air: [.190, .252, .372], airK: lerp(.0008, .0036, out), haze: [...HAZE, .62 * (1 - smooth(18.2, 19.5, T))] });
      river.R.uRiverAmt.value = river.R.uGrainAmt.value = out; BU.uBankAmt.value = out;
      flock.select('s6', null); flock.clip('B');
      rain.set(.55 * (1 - smooth(18.1, 18.9, T)), cam.position.x, cam.position.y - 3, cam.position.z - 7);
      // 두 사람의 빛 -> 두 별
      pair.mesh.visible = T > 18.3; const Q = pair.Q, k = clamp((T - 18.62) / 1.24); Q.uK.value = k; Q.uOn.value = smooth(18.32, 18.66, T) * (1 - smooth(19.80, 19.97, T));
      sky.S.uPair.value = smooth(19.66, 19.94, T);
      skyVP(cam, 20, U.uSkyVP.value); vpW.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
      const y = deckY(0) + 1.05;
      w0.set(-.42, y, 0).applyMatrix4(vpW); w1.set(.42, y, 0).applyMatrix4(vpW); Q.uA0.value.set(w0.x, w0.y); Q.uA1.value.set(w1.x, w1.y);
      sky.pairDir[0](w0); toSky(w0, Q.uB0.value); sky.pairDir[1](w1); toSky(w1, Q.uB1.value);
    },
  };
  const vpW = new THREE.Matrix4(), v4 = new THREE.Vector4(), toSky = (d, out) => { v4.set(d.x, d.y, d.z, 0).applyMatrix4(U.uSkyVP.value); out.set(v4.x / v4.w, v4.y / v4.w); };

  // ---- 카메라 ----
  const pose = { p: v3(), at: v3(), aim: false, yaw: 0, pitch: 0, roll: 0, look(x, y, z) { this.at.set(x, y, z); this.aim = true; } };
  const skyCam = new THREE.PerspectiveCamera(50, 16 / 9, 0.25, 900); skyCam.filmGauge = 36;
  const prevCam = cam.clone();
  const setCam = (c, sh, T) => {
    pose.aim = false; pose.roll = 0; stage[sh.n].cam(T, pose);
    c.setFocalLength(sh.lens); c.position.copy(pose.p);
    if (pose.aim) { c.up.set(0, 1, 0); c.lookAt(pose.at); if (pose.roll) c.rotateZ(pose.roll); } else c.rotation.set(pose.pitch, -pose.yaw, pose.roll, 'YXZ');
    c.updateMatrixWorld(true);
  };
  const rot = new THREE.Matrix4();
  const skyVP = (c, lens, out) => { skyCam.setFocalLength(lens); rot.extractRotation(c.matrixWorld); rot.invert(); out.multiplyMatrices(skyCam.projectionMatrix, rot); };
  const SHUTTER = 1 / 48, re = new THREE.Matrix4();

  const draw = (sh, T, target) => {
    const skyLens = sh.n === 6 ? 20 : sh.lens;
    setCam(prevCam, sh, T - SHUTTER);                        // 셔터가 열린 순간의 카메라 (컷 바로 앞에서도 같은 움직임의 연장선)
    U.uVPp.value.multiplyMatrices(prevCam.projectionMatrix, prevCam.matrixWorldInverse);
    skyVP(prevCam, skyLens, U.uSkyVPp.value);
    setCam(cam, sh, T);
    U.uT.value = T; U.uW.value = worldTime(T); cast.eye.copy(cam.position);
    stage[sh.n].set(T);
    if (world.visible) bank.userData.sort(cam.position);
    U.uCam.value.copy(cam.position);
    skyVP(cam, skyLens, U.uSkyVP.value);
    U.uSkyRot.value.setFromMatrix4(cam.matrixWorld);
    const ty = Math.tan(skyCam.fov * DEG / 2); U.uSkyTan.value.set(ty * 16 / 9, ty);
    U.uRes.value.set(P.w, P.h); U.uPix.value = P.h / 1080;
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(scene, cam);
  };

  const KEEP = [3.9, 7.5];                                   // 숏 5: 이 거리(m)부터 배경이 붓질로 쓸린다
  let t1 = -99, t2 = -99, turn = 0;                          // 디졸브의 두 그림이 그려진 시각
  const film = {
    P, scene, cam, flock, cast, ready: flock.done,
    resize(w, h, samples) { P.resize(w, h, samples); t1 = t2 = -99; },
    // lite: 느린 GPU 에서는 디졸브의 두 그림을 한 프레임씩 번갈아 그린다
    render(T, lite = false) {
      T = ((T % DUR) + DUR) % DUR;
      P.boil(Math.floor(T * 8) * 0.173);
      const sh = shotAt(T), k = clamp((T - (5 - DISSOLVE)) / (2 * DISSOLVE));
      if (k > 0 && k < 1) {
        const stale = (t) => !lite || T - t > 0.1 || T < t; turn ^= 1;
        if (stale(t1) || turn) { draw(SHOTS[0], T, P.A); P.ink(P.A, P.i1, look.line); t1 = T; }
        if (stale(t2) || !turn) { draw(SHOTS[1], T, P.A); P.ink(P.A, P.i2, look.line); t2 = T; }
        P.dissolve(P.i1, P.i2, P.i3, k); P.finish(P.i3, look);
        return;
      }
      draw(sh, T, P.A);
      if (sh.n === 5) {                                      // 도는 배경은 붓으로 쓸고, 그 위에 먹선을 긋는다
        re.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse).invert().premultiply(U.uVPp.value);
        P.blur(P.A, P.i2, re, 1.15, KEEP); P.ink(P.A, P.i1, look.line, P.i2.texture, KEEP);
      } else P.ink(P.A, P.i1, look.line);
      if (sh.n >= 5) { for (const m of rain.list) m.material.uniforms.tDep.value = P.A.depthTexture; renderer.setRenderTarget(P.i1); renderer.render(over, cam); }
      P.finish(P.i1, look);
      t1 = sh.n === 1 ? T : -99; t2 = -99;
    },

    // ---- 예열 ----
    // 셰이더를 한꺼번에 걸어 두면 드라이버가 뒤에서 나란히 번역한다. [첫 숏에 쓰는 것, 나머지]
    compile() {
      const list = (root) => { const a = []; root.traverse((o) => { if (o.isMesh) a.push(o); }); return a; };
      const post = Object.fromEntries(Object.entries(P.materials).map(([k, m]) => [k, new THREE.Mesh(fsGeo, m)])), sky1 = [...sky.list, ring];
      const job = (a) => renderer.compileAsync({ traverse: (f) => a.forEach(f), traverseVisible() {} }, cam, scene);
      return [job([...sky1, post.ink, post.down, post.up, post.fin]), job([...list(world), ...list(over), post.mb, post.mixp])];
    },
    // 그래도 처음 그리는 순간은 무겁다. 첫 숏이 도는 동안 한 프레임에 하나씩 작은 화면에 미리 그려 본다. [숏 2 에 쓰는 것, 나머지]
    warm() {
      const wc = cam.clone(), soon = [], later = [];
      const one = (root, m, target) => () => {
        const up = []; for (let o = m; o; o = o.parent) { up.push(o, o.visible); o.visible = true; }
        wc.layers.set(7); m.layers.enable(7); renderer.setRenderTarget(target); renderer.render(root, wc); m.layers.disable(7);
        for (let i = 0; i < up.length; i += 2) up[i].visible = up[i + 1];
      };
      soon.push(() => renderer.initTexture(flock.A.t), () => { flock.select('warm', (x, y, z, i) => i < 4); flock.clip('A'); });
      for (const o of [flock.group, ...river.list, bank]) o.traverse((m) => { if (m.isMesh) soon.push(one(scene, m, P.tiny)); });
      soon.push(() => blit(renderer, P.materials.mixp, P.dot));
      for (let i = 0; i < 8; i++) later.push(() => { const o = [...flock.U.uFeet.value]; cast.walkG(10 + i * .24, 0); cast.walkJ(12 + i * .24, 0); cast.meet(14 + i * .5); cast.feet(o, cast.g, cast.j); });
      const seen = new Set();
      cast.group.traverse((m) => { if (m.isMesh && !seen.has(m.material)) { seen.add(m.material); later.push(one(scene, m, P.tiny)); } });
      for (const m of over.children) later.push(one(over, m, P.dot));
      later.push(() => blit(renderer, P.materials.mb, P.dot), () => renderer.initTexture(flock.B.t));
      return [soon, later];
    },
  };
  return film;
}
