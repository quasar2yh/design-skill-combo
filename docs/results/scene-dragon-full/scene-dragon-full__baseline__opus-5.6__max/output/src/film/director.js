// 연출: 시각 t를 받아 카메라·렌즈·조명·용·구름 상태를 정한다. 모든 값이 t만의 함수라 어느 순간이든 똑같이 재현된다.
import * as THREE from 'three';
import { SHOTS, DURATION, LOOP_BLEND, FILM_WIDTH, shotAt } from './shots.js';
import { applyLook, atmo } from './look.js';
import { cloudU } from '../env/clouds.js';
import { wingShade } from '../env/terrain.js';
import { mix, sstep, smoother, easeInOutSine, clamp, noise1, overshoot, breathing } from './ease.js';
import * as POSES from '../dragon/poses.js';
import { lerpPose, POSE_SIZE, LAYOUT, at, wingAt } from '../dragon/pose.js';
import { trackAt } from '../dragon/fit.js';
import { NECK_N, BONE, HEAD_Z } from '../dragon/rig.js';
import { dragonU } from '../dragon/materials.js';
import { eyeU, rockU } from './eyeset.js';
import * as FLIGHT from './flight.js';
import { clock, seedParticles } from './effects.js';

const v = (x, y, z) => new THREE.Vector3(x, y, z), RAD = Math.PI / 180, H = v(0, 0, 0);

export class Director {
  constructor(stage) {
    this.s = stage; this.height = 1080; this.pose = new Float64Array(POSE_SIZE); this.tmp = new Float64Array(POSE_SIZE); this.lag = new Float64Array(POSE_SIZE);
    this.cam = [0, 1].map(() => { const c = new THREE.PerspectiveCamera(40, 16 / 9, 0.3, 7000); c.filmGauge = FILM_WIDTH; c.matrixAutoUpdate = true; return c; });
    seedParticles(this, stage.particles);
  }

  // 35mm 필름(가로 36mm) 기준 초점 거리 → 시야각
  lens(cam, mm) { cam.setFocalLength(mm); }

  stateFor(shot, t, slot) {
    const cam = this.cam[slot], st = { t, shot, camera: cam, scene: this.s.scene, key: 'shot' + shot.id, sun: { on: false, x: 0, y: 0 }, clouds: true };
    st.post = { bloom: 0.5, rays: 0, flare: 0, exposure: 1, vignette: 0.42, grain: 0.014 };
    st.lens = { mm: shot.lens, fstop: shot.fstop, dof: shot.dof, focus: 60, maxR: 6 };
    st.apply = () => { this['shot' + shot.id](st, t); this.finish(st); };
    return st;
  }

  finish(st) {
    const cam = st.camera, c = clock[st.shot.id]; this.s.particles.uT.value = c ? c(st.t) : -1e3; this.s.particles.uPx.value = this.height; this.s.sky.stars.material.uniforms.uPx.value = this.height / 1080; this.lens(cam, st.lens.mm); cam.updateMatrixWorld(true);
    const p = v(0, 0, 0).copy(atmo.uSunDir.value).multiplyScalar(4000).add(cam.position).project(cam);
    st.sun = { on: p.z < 1 && Math.abs(p.x) < 1.6 && Math.abs(p.y) < 1.7, x: p.x * 0.5 + 0.5, y: p.y * 0.5 + 0.5 };
    this.s.sky.stars.material.uniforms.uT.value = st.starT ?? 99; this.s.sky.stars.visible = st.t < 8.5 || st.starT !== undefined;
  }

  resetClouds(t) {
    wingShade.value.w = 0; cloudU.uPeak.value = 0.85;
    cloudU.uCloudT.value = t; cloudU.uBase.value = -12; cloudU.uLap.value = 0;
    cloudU.uPush.value.set(0, 20, 0, 0); cloudU.uSwirl.value.set(0, 40, 0, 0); cloudU.uShock.value.set(0, 6, 0, 0); cloudU.uCurlA.value.w = 0; cloudU.uCurlB.value.w = 0; cloudU.uCenter.value.set(0, 0); cloudU.uSwirlC.value.set(0, 0); cloudU.uShockC.value.set(0, 0);
  }

  shot1(st, t) {
    applyLook(t); atmo.uTime.value = t; this.resetClouds(t); cloudU.uPeak.value = 0.3; st.starT = t;
    const k = easeInOutSine(clamp(t / 4.6)), cam = st.camera;
    cam.position.set(mix(6.6, 5.8, k), mix(-0.6, -0.9, k), mix(41, 36, k));
    cam.rotation.set(mix(2.2, 5.4, k) * RAD, 18.5 * RAD, 0, 'YXZ');
    st.lens.focus = 38;
    this.sleep(t);
    this.s.light({ fill: 1.35, rimDir: [-0.7, 0.35, -1], rimCol: [0.75, 0.55, 1.0], rimAmt: 0.35 });
  }
  sleep(t) {
    dragonU.uFrost.value = 1; dragonU.uTrans.value = 0.12; dragonU.uOpen.value = 0; dragonU.uRim.value = 1.35;
    this.pose1(t);
  }
  pose1(t) { const d = this.s.dragon; d.rig.setStage(0, -0.22, 0, 0); d.update(POSES.CURLED, { breath: 0.085 * breathing(t), lift: 1.7, time: t, flutter: 0 }); }
  // 숏 2: 앞의 서리 낀 바위에서 감긴 눈으로 초점이 옮겨 가고, 6.5초에 눈을 뜬다
  shot2(st, t) {
    applyLook(t, { az: -122, keyEl: 21 }); atmo.uTime.value = t; st.clouds = false; st.starT = 99;
    const E = this.s.eye, cam = st.camera, k = atmo.uKeyCol.value, d = atmo.uKeyDir.value; st.scene = E.scene; E.flakes.material.uniforms.uT.value = t;
    // 고정 카메라에 아주 미세한 손떨림
    const n = (f, o) => noise1(t * f + o), a = 0.00085;
    cam.position.set(-0.075 + 0.0016 * n(0.6, 3), 0.012 + 0.0016 * n(0.55, 9), 2.60);
    cam.rotation.set(a * (n(0.7, 1) + 0.35 * n(2.3, 5)), a * (n(0.8, 21) + 0.35 * n(2.6, 27)), 0.0006 * n(0.5, 40), 'YXZ');
    // 눈꺼풀: 떨림 → 6.5초에 열림(살짝 넘쳤다 자리 잡음)
    const op = overshoot((t - 6.5) / 0.50, 0.05, 0.62), tw = 0.018 * Math.sin((t - 6.28) * 46) * sstep(6.24, 6.32, t) * (1 - sstep(6.38, 6.5, t));
    eyeU.uOpen.value = Math.max(op + tw, 0); eyeU.uOpenL.value = Math.max(overshoot((t - 6.56) / 0.6, 0.04, 0.62), 0);
    eyeU.uNict.value = 1 - smoother((t - 6.72) / 0.34);
    // 동공: 어둠에 맞춰 넓게 열려 있다가 빛을 받아 가는 틈으로 좁아진다
    const p = smoother((t - 6.86) / 0.62); eyeU.uPupilW.value = mix(0.46, 0.062, p) + 0.012 * Math.sin((t - 7.4) * 9) * Math.exp(-Math.max(t - 7.4, 0) * 3.5) * sstep(7.3, 7.42, t);
    // 시선: 감은 채 한 번 움직이고, 뜬 뒤 빛 쪽을 봤다가 정면으로
    const s1 = sstep(5.95, 6.12, t), s2 = sstep(7.42, 7.50, t); eyeU.uGaze.value.set(mix(mix(-0.10, 0.17, s1), 0.02, s2) + 0.004 * n(1.9, 60), mix(-0.03, 0.01, s2) + 0.004 * n(1.7, 70)); eyeU.uBulge.value = 1 - sstep(6.4, 6.7, t);
    eyeU.uGlow2.value = mix(0.32, 0.66, sstep(6.6, 7.9, t)); eyeU.uFrostA.value = 1; eyeU.uBreath.value = breathing(t);
    // 조명: 주둥이 쪽에서 비껴드는 여명, 위에서 내려오는 보랏빛 하늘
    E.key.color.setRGB(k.x, k.y, k.z); E.key.intensity = mix(3.4, 5.6, sstep(6.4, 8, t)); E.key.target.position.set(0, 0, 0.3); E.key.position.copy(E.key.target.position).addScaledVector(d, 3);
    const z = atmo.uZenith.value, m = atmo.uMid.value, h = atmo.uHorizon.value, c = atmo.uCloudShade.value;
    E.hemi.color.setRGB((z.x + m.x + h.x) / 3, (z.y + m.y + h.y) / 3, (z.z + m.z + h.z) / 3); E.hemi.groundColor.setRGB(c.x * 0.5, c.y * 0.5, c.z * 0.5); E.hemi.intensity = Math.PI * 0.42;
    E.top.color.setRGB(m.x, m.y, m.z); E.top.intensity = 0.35; E.top.position.set(-0.8, 1.6, 0.9);
    // 앞 바위는 빛을 조금 가려 푸르게 두고, 초점이 떠나면 더 어둡게 눌러 눈으로 시선을 넘긴다
    const rk = mix(1.25, 0.26, sstep(4.9, 6.5, t)); rockU.uRockKey.value.set(rk * 0.76, rk * 0.98, rk * 1.24); rockU.uTw.value = t; st.overlay = E.overlay; E.glint.uT.value = t; E.glint.uPx.value = this.height / 1080; E.glint.uAmt.value = 1 - 0.62 * sstep(6.0, 6.7, t);
    // 랙 포커스
    st.lens.focus = mix(1.325, 2.505, smoother((t - 5.05) / 1.05)); st.lens.maxR = 46; st.post.vignette = 0.5; st.post.bloom = 0.6;
  }
  // 숏 3: 고개를 들자 해가 머리 뒤에서 떠오른다
  shot3(st, t) {
    applyLook(t); atmo.uTime.value = t; this.resetClouds(t); st.starT = undefined;
    // 왼쪽 트럭: 시선 방향은 그대로 두고 옆으로만 움직여 해와 용의 시차를 만든다
    const k = easeInOutSine((t - 7.5) / 5.0), cam = st.camera, yaw = 17.5 * RAD;
    cam.position.set(3.75, mix(0.1, 0.5, k), 17.3).addScaledVector(v(Math.cos(yaw), 0, -Math.sin(yaw)), mix(3.6, -2.9, k));
    cam.rotation.set(mix(7.4, 10.4, easeInOutSine((t - 7.6) / 3.4)) * RAD, yaw, 0, 'YXZ');
    dragonU.uFrost.value = 0.75 - 0.6 * sstep(8.6, 11.0, t); dragonU.uTrans.value = 0.9; dragonU.uRim.value = 1.15; dragonU.uOpen.value = 1; dragonU.uPupil.value = 0.12;
    this.pose3(t);
    const g = sstep(8.6, 9.8, t); this.s.light({ fill: 0.5, rimDir: [-0.75, 0.8, -1], rimCol: [1, mix(0.5, 0.42, g), mix(0.6, 0.16, g)], rimAmt: mix(0.6, 3.4, g) }); st.lens.focus = this.depth(cam); st.post.rays = 0.42 * sstep(8.6, 9.6, t); st.post.flare = 0.6 * sstep(9.0, 10.0, t); st.post.vignette = 0.45;
  }
  pose3(t, full = true) {
    const d = this.s.dragon, w = this.pose;
    // 들기(8~9.5초) → 해 쪽으로 돌리기(9.1~11.5초). 목은 밑동부터 움직이고 머리가 조금 늦게 따라온다
    const neck = (tt, out) => { if (tt < 9.35) lerpPose(out, POSES.CURLED, POSES.RISE, easeInOutSine((tt - 7.75) / 1.95)); else out.set(POSES.RISE); const r = easeInOutSine((tt - 9.1) / 2.4); if (r > 0) { trackAt(POSES.TURN, r, this.tmp); const q = sstep(0, 0.12, r); lerpPose(out, out, this.tmp, q); } return out; };
    neck(t, w); const L = LAYOUT, lag = this.lag; for (let i = 0; i <= NECK_N; i++) { neck(t - 0.030 * i, lag); if (i < NECK_N) for (const c of ['P', 'Y', 'R']) w[L['neck' + c][0] + i] = lag[L['neck' + c][0] + i]; else for (let c = 0; c < 3; c++) w[L.head[0] + c] = lag[L.head[0] + c]; }
    w[at('jaw')] += 7 * sstep(10.4, 10.9, t) * (1 - sstep(11.3, 11.9, t));
    d.rig.setStage(0, -0.22, 0, 0); d.update(w, { breath: 0.085 * breathing(t), lift: 1.7, time: t, flutter: 0, full });
  }
  // 초점: 카메라에서 용의 눈까지의 깊이
  depth(cam) { const r = this.s.dragon.rig, p = r.point(BONE.head, 0.4, 0.4, HEAD_Z + 1.0, H); cam.updateMatrixWorld(true); return -p.applyMatrix4(cam.matrixWorldInverse).z; }
  // 발 디딜 자리(무대 yaw 기준)
  feet(yaw, w = 1, front = w, lift = 0) {
    const c = Math.cos(yaw), n = Math.sin(yaw), at3 = (x, y, z) => [x * c + z * n, y + lift, -x * n + z * c], Y = yaw / RAD;
    return { lf: { p: at3(1.95, 0.45, 3.9), yaw: Y + 6, w: front }, rf: { p: at3(-1.95, 0.42, 3.9), yaw: Y - 6, w: front }, lh: { p: at3(2.0, 0.95, -3.3), yaw: Y + 10, w }, rh: { p: at3(-2.0, 0.95, -3.3), yaw: Y - 10, w } };
  }
  // 숏 4: 0.4배속. 일어서며 날개를 활짝 편다. 어깨 → 팔꿈치 → 손목 → 손가락 순으로 풀리고 끝에서 넘쳤다 돌아온다
  spread(tau, out) {
    // pk: 끝점에 처음 닿아 넘치는 순간(동작 시간). 어깨에서 손가락 끝으로 갈수록 늦다
    const sp = (t0, pk, ov) => overshoot((tau - t0) / ((pk - t0) * 1.6), ov, 1.0), body = overshoot((tau + 0.10) / 1.75, 0.03, 0.8);
    lerpPose(out, POSES.LOW, POSES.PROUD, body);
    const A = POSES.LOW, B = POSES.PROUD, set = (k, x) => { for (const s of ['lw', 'rw']) { const i = wingAt(s, k); out[i] = A[i] + (B[i] - A[i]) * x; } };
    set('fs', sp(-0.12, 0.94, 0.06)); set('sweep', sp(-0.12, 0.94, 0.06)); set('flap', sp(-0.10, 1.16, 0.12)); set('twist', sp(0.0, 1.10, 0.05));
    set('fe', sp(0.0, 1.00, 0.07)); set('fw', sp(0.10, 1.10, 0.08)); set('ff', sp(0.20, 1.20, 0.09)); set('curl', sp(0.24, 1.28, 0.30)); set('billow', sp(0.2, 1.24, 0.35));
    return out;
  }
  pose4(t, full = true) { const d = this.s.dragon, tau = (t - 12) * 0.4, yaw = -9 * RAD; d.rig.setStage(0, 0, 0, yaw); d.update(this.spread(tau, this.pose), { breath: 0.05, time: t * 0.4, flutter: 0.9 * sstep(0.2, 0.9, tau), feet: this.feet(yaw, 1, 1 - sstep(0.02, 0.4, tau)), full }); }
  shot4(st, t) {
    applyLook(t); atmo.uTime.value = t; this.resetClouds(t); st.starT = undefined;
    const k = easeInOutSine((t - 11.7) / 4.6), cam = st.camera;
    cam.position.set(mix(4.6, 3.2, k), mix(-6.4, 6.4, k), mix(34.0, 33.0, k)); cam.rotation.set(mix(17.0, 3.4, k) * RAD, mix(6.0, 5.0, k) * RAD, 0, 'YXZ');
    dragonU.uFrost.value = 0.12; dragonU.uTrans.value = 1; dragonU.uRim.value = 1.1; dragonU.uOpen.value = 1; dragonU.uPupil.value = 0.12;
    this.pose4(t);
    wingShade.value.set(0, 1, 13, 0.25 + 0.75 * smoother((t - 12.4) / 2.2)); // 날개를 펼수록 발밑이 짙어진다
    const pu = smoother((t - 12.5) / 3.2); cloudU.uBase.value = -9.5; cloudU.uLap.value = 0.6 * (1 - pu); cloudU.uPush.value.set(17 * pu, 28, 8 * pu, 3 * Math.sin(Math.PI * clamp((t - 12.6) / 4.2)));
    const sh = clamp((t - 12.7) / 3.3); cloudU.uShock.value.set(6 + 62 * sh, 8 + 6 * sh, 3.6 * Math.sin(Math.PI * Math.pow(sh, 0.7)), 0);
    this.s.light({ fill: 0.6, radius: 30, focus: v(0, 5, 0), rimDir: [-0.6, 0.9, -1], rimCol: [1, 0.5, 0.2], rimAmt: 2.6 }); st.lens.focus = this.depth(cam); st.post.rays = 0.30; st.post.flare = 0.3; st.post.vignette = 0.42;
  }
  pose5(t, full = true) { const d = this.s.dragon; d.rig.setStage(0, 0, 0, 0); FLIGHT.pose(t, this.pose); d.update(this.pose, { breath: 0.03, time: t, flutter: 1.6, feet: this.feet(-9 * RAD, 1 - sstep(16.64, 16.76, t), 0), full }); }
  // 숏 5: 카메라는 숏 1의 첫 구도에 고정. 웅크렸다 박차고 올라 세 번의 날갯짓으로 해를 가로질러 화면 위로 빠져나간다
  shot5(st, t) {
    applyLook(t); atmo.uTime.value = t; this.resetClouds(t - DURATION); st.starT = undefined;
    const cam = st.camera;
    // 18.5초 충격파: 짧게 흔들리고 0.6초 안에 가라앉는다
    const q = t - 18.5, sh = q > 0 ? smoother(q / 0.05) * Math.exp(-q * 6.2) * (1 - sstep(0.7, 0.95, q)) : 0, n = (f, o) => noise1(t * f + o);
    cam.position.set(6.6 + 0.30 * sh * n(15, 3), -0.6 + 0.42 * sh * n(17, 11), 41 + 0.35 * sh * n(13, 23));
    cam.rotation.set((2.2 + 1.25 * sh * n(16, 31)) * RAD, (18.5 + 0.9 * sh * n(14, 47)) * RAD, 0.9 * sh * n(12, 59) * RAD, 'YXZ');
    dragonU.uFrost.value = 0.05; dragonU.uTrans.value = 1; dragonU.uRim.value = 1.1; dragonU.uOpen.value = 1; dragonU.uPupil.value = 0.12;
    this.pose5(t);
    const P = FLIGHT.at(t), W = FLIGHT.at(t - 0.22);
    // 구름: 날갯짓마다 고리가 퍼지고, 용이 돌아 나간 자리에 소용돌이가 남는다
    const ring = (t0, dur, r0, r1, w, h, x, z) => { const k = (t - t0) / dur; if (k > 0 && k < 1) { cloudU.uShockC.value.set(x, z); cloudU.uShock.value.set(mix(r0, r1, 1 - Math.pow(1 - k, 1.5)), w * (1 + 0.8 * k), h * Math.sin(Math.PI * Math.pow(k, 0.5)), 0); } };
    ring(16.56, 0.92, 5, 50, 7, 3.4, 0, 0); ring(17.50, 0.68, 4, 40, 6, 3.0, -22, 0); ring(18.20, 1.80, 5, 175, 10, 6.8, -27, -14);
    // 활공할 때는 아래로 기운 날개 끝이 구름을 가른다
    const pu = sstep(16.5, 17.0, t), tip = sstep(16.95, 17.3, t) * (1 - sstep(17.9, 18.3, t)), sw = smoother((t - 16.9) / 2.9);
    cloudU.uCenter.value.set(W[0], W[2] - 7 * tip); cloudU.uPush.value.set(9 * pu, 14, 8 * pu * (1 - 0.8 * sstep(18.2, 19.0, t)), 3.0 * pu * (1 - 0.6 * sstep(18.2, 19.0, t)));
    cloudU.uSwirlC.value.set(-30, -20); cloudU.uSwirl.value.set(3.4 * sw, 32, 3 * sw, 2.4 * sw);
    // 날갯짓에 밀린 구름이 봉우리 양쪽에서 서로 반대로 말려 올라간다. 축이 카메라를 향해 나선이 보인다
    const wind = (t0, a) => { const k = clamp((t - t0) / 2.5); return k > 0 ? a * (1 - Math.pow(1 - k, 1.9)) * sstep(0, 0.10, k) : 0; }, cy = (t0) => mix(-13.5, -8.5, smoother((t - t0) / 1.7));
    cloudU.uCurl.value.set(0.62, -0.24, 0, mix(5.0, 9.2, smoother((t - 17.8) / 1.5))); cloudU.uCurlA.value.set(-37, cy(17.8), -16, wind(17.8, 6.6)); cloudU.uCurlB.value.set(17.5, cy(18.0) + 4.5, -16, -wind(18.0, 6.2));
    this.s.light({ fill: 0.62, radius: 34, focus: v(P[0] * 0.6, Math.min(P[1], 16) * 0.5, P[2] * 0.6), rimDir: [-0.6, 0.9, -1], rimCol: [1, 0.62, 0.32], rimAmt: 2.2 });
    wingShade.value.set(P[0], P[2], 13, 1 - sstep(16.6, 17.1, t));
    // 큰 날갯짓에서 퍼져 나온 공기 고리가 18.5초에 카메라를 지난다
    const wk = (t - 18.22) / 0.5; if (wk > 0 && wk < 1) { const o = FLIGHT.at(18.22), c = v(o[0], o[1] - 2, o[2]).project(cam); st.post.wave = new THREE.Vector4(c.x * 0.5 + 0.5, c.y * 0.5 + 0.5, 0.05 + 1.35 * Math.pow(wk, 1.25), Math.pow(1 - wk, 1.4) * smoother(wk / 0.08)); }
    // 해가 먼저 스러지며 새벽으로 되감긴다
    atmo.uDisk.value *= 1 - sstep(19.5, 19.78, t); atmo.uHalo.value *= 1 - 0.6 * sstep(19.5, 19.9, t);
    st.lens.focus = clamp(this.depth(cam), 14, 80); st.post.rays = 0.26; st.post.flare = 0.28;
  }

  // t초의 화면. 마지막 0.5초는 숏 1의 시작과 겹쳐 돌아간다
  at(t) {
    const shot = shotAt(t), a = this.stateFor(shot, t, 0), b0 = DURATION - LOOP_BLEND;
    if (t < b0) return [a, null, 0];
    return [a, this.stateFor(SHOTS[0], t - DURATION, 1), smoother((t - b0) / LOOP_BLEND)];
  }
}
