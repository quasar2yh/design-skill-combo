import * as THREE from 'three';
import { SHOTS, DISSOLVE, shotAt } from './timeline.js';
import { LOOKS, LOOK_BASE, WASH } from './looks.js';
import { triangle } from './ink/stage.js';
import { light } from './ink/light.js';
import { Sky, EYE_PITCH } from './world/sky.js';
import { River } from './world/river.js';
import { Banks } from './world/banks.js';
import { Birds } from './world/birds.js';
import { Flock } from './world/flock.js';
import { Rain } from './world/rain.js';
import { Glow } from './world/glow.js';
import { makeSlots, deckY, deckSlope } from './world/bridge.js';
import { Wardrobe } from './actors/cloth.js';
import { Gyeonwoo, Jiknyeo } from './actors/people.js';
import { Ox, Lantern } from './actors/ox.js';
import { Walk } from './actors/walk.js';
import { clamp, smooth, smoother, lerp, TAU } from './util.js';

const rad = THREE.MathUtils.degToRad;
const WEST = -17.6, EAST = 17.6;   // 숏 3·4의 카메라가 선 자리(다리 양 끝 안쪽)
const APART = 0.345;               // 마주 선 두 사람과 다리 한가운데의 거리(m)
// 북쪽 기준 방위와 고도를 방향으로
const compass = (az, el) => { const a = rad(az), e = rad(el); return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); };

// 시각 t 하나로 한 프레임이 정해진다. 숏마다 카메라·빛·배우를 놓고 그린다
export class Director {
  constructor(stage) {
    this.stage = stage;
    this.shapes = new THREE.Scene();   // 먹선을 두르는 입체
    this.washes = new THREE.Scene();   // 그 위에 얹는 호분 알갱이·비·불빛
    this.camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 4000);
    this.camera.filmGauge = 36;        // 35mm 풀프레임 가로 폭 기준으로 렌즈 값을 읽는다

    this.sky = new Sky(stage, triangle);
    this.river = new River(stage, stage.splats, this.sky.su);
    this.banks = new Banks(stage);
    this.rain = new Rain(stage);
    this.lampGlow = new Glow(stage);

    this.slots = makeSlots();
    this.flock = new Flock(this.slots);
    this.birds = new Birds(stage, this.slots);

    this.wardrobe = new Wardrobe(stage);
    this.he = new Gyeonwoo(this.wardrobe);
    this.she = new Jiknyeo(this.wardrobe);
    this.ox = new Ox(this.wardrobe);
    this.ox.position.set(-20.15, deckY(-19.9) + 0.01, -0.42); this.ox.rotation.y = -0.06;
    this.lantern = new Lantern(this.wardrobe);
    this.lantern.position.set(-19.25, deckY(-19.2) - 0.05, -1.02);

    this.shapes.add(this.sky.dome, this.banks.mesh, ...this.birds.meshes, this.he, this.she, this.ox, this.lantern);
    this.washes.add(this.sky.trails, this.sky.grains, this.river.mesh, this.rain.mesh, this.lampGlow.mesh);

    // 네 걸음 모두 같은 0.5초 박자 위에 있다. 카메라에 가까운 발이 같은 순간에 닿는다
    this.walkHe = new Walk({ dir: 1, x: (t) => WEST - 0.95 + (t - 10), lead: 1 });
    this.walkShe = new Walk({ dir: -1, x: (t) => EAST + 0.95 - 0.94 * (t - 12), lead: -1, reach: 0.25 });
    // 숏 5: 마지막 두 걸음을 딛고 마주 선다
    const meet = (t) => { const u = clamp(t - 14); return -0.84 + (0.84 - APART) * (1.5 * u - 0.5 * u * u * u) + Math.min(0, t - 14) * 0.74; };
    this.meetHe = new Walk({ dir: 1, x: meet, lead: 1, stop: 14.5, rest: 0.03 });
    this.meetShe = new Walk({ dir: -1, x: (t) => -meet(t), lead: -1, reach: 0.25, stop: 14.5, rest: 0.03 });
    // 숏 2: 다리가 놓이기를 양쪽 물가에서 기다린다
    this.waitHe = new Walk({ dir: 1, x: () => -18.5, stop: 0, rest: 0.04 });
    this.waitShe = new Walk({ dir: -1, x: () => 18.95, lead: -1, stop: 0, rest: 0.03 });
    this.soul = new THREE.Vector3();
    this.shutter = new THREE.PerspectiveCamera();
  }

  // 셰이더를 한꺼번에 맡겨 나란히 준비시킨다
  compile() {
    const { stage, camera } = this, passes = new THREE.Scene();
    for (const m of [stage.paintMat, stage.downMat, stage.upMat, stage.finalMat]) passes.add(new THREE.Mesh(triangle, m));
    return Promise.all([this.shapes, this.washes, passes].map((s) => stage.renderer.compileAsync(s, camera)));
  }
  // 첫 재생에서 멈칫하지 않도록 모든 숏을 한 번씩 그려 버퍼와 텍스처를 올려 둔다
  warm() {
    this.flock.idle = true;
    for (const t of [0.5, 5, 11, 13, 16.5, 18.05, 18.7]) this.render(t);
    this.flock.idle = false; this.flock.mode = '';
  }

  // ── 무대 ──────────────────────────────────────────────
  // 숏마다 값을 바꾸는 것은 모두 여기서 기본값으로 되돌린 뒤 필요한 것만 올린다
  dress(t, show) {
    const on = (o, k) => { o.visible = !!show[k]; };
    on(this.river.mesh, 'river'); on(this.banks.mesh, 'banks'); on(this.rain.mesh, 'rain');
    on(this.ox, 'ox'); on(this.lantern, 'ox'); on(this.lampGlow.mesh, 'ox'); on(this.he, 'he'); on(this.she, 'she');
    for (const m of this.birds.meshes) on(m, 'birds');
    const sky = this.sky.u, birds = this.birds.u, rain = this.rain.u;
    sky.uGlowAmt.value = 0; sky.uMoon.value = 0; this.sky.su.uPan.value = 0;
    this.river.u.uAmt.value = 1; this.banks.u.uTint.value.set(0, 0, 0);
    this.wardrobe.shared.uInkFade.value = 0; this.he.head.blink(false); this.she.head.blink(false);
    birds.uCalm.value = 1; for (const f of birds.uFeet.value) f.set(0, 0, 0, 0);
    rain.uAmt.value = 1; rain.uGround.value = 0; rain.uSpread.value = 1; rain.uSpan.value = 7.5;
    if (show.ox) {
      this.ox.update(t); this.lantern.update(t);
      const g = this.lampGlow.u, { size = 1.5, amount = 0.55 } = show.lamp || {};
      this.lantern.lampAt(g.uAt.value); g.uSize.value = size; g.uAmt.value = amount * (0.94 + 0.06 * Math.sin(t * 9.1));
    }
  }
  look(id) {
    const o = { ...LOOK_BASE, ...LOOKS[id] };
    for (const k in o) { const u = light['u' + k]; if (Array.isArray(o[k])) { u.value.set(...o[k]); if (k.endsWith('Dir')) u.value.normalize(); } else u.value = o[k]; }
  }
  wash(dir, { color, amount, size }) {
    const u = this.sky.u;
    u.uGlowDir.value.copy(dir).normalize(); u.uGlowCol.value.set(...color); u.uGlowAmt.value = amount; u.uGlowSize.value = size;
  }
  moon(dir, degrees) { const u = this.sky.u; u.uMoonDir.value.copy(dir); u.uMoonR.value = rad(degrees); u.uMoon.value = 1; }
  place(person, x, yaw) { person.position.set(x, deckY(x), 0); person.rotation.y = yaw; }
  // 디딘 발 아래의 새가 살짝 가라앉는다
  tread(t, ...walks) {
    walks.forEach((w, i) => [1, -1].forEach((side, j) => {
      const f = w.foot(side, t), x = f.x * w.dir;
      this.birds.u.uFeet.value[i * 2 + j].set(x, deckY(x), side * w.dir * 0.07, f.load);
    }));
  }

  // ── 숏 1 · 0–5초 · 20mm · 고정 ─────────────────────────
  shot1(t, cam) {
    cam.position.set(0, 0, 0);
    cam.rotation.set(EYE_PITCH, 0, 0);
    this.sky.setTurning(t);
    this.dress(t, {});
    if (t > 1 && t < DISSOLVE.at - DISSOLVE.half) this.flock.seek('gather', lerp(3.4, 4.6, clamp((t - 1) / 3))); // 숏 2의 무리를 미리 조금씩 풀어 둔다
  }

  // ── 숏 2 · 5–10초 · 35mm · 왼쪽으로 느린 아크 ────────────
  shot2(t, cam) {
    const u = (t - 5) / 5, go = smooth(0, 1, u), az = rad(lerp(17, -13, smooth(-0.15, 1.1, u))), R = lerp(41, 45, go);
    cam.position.set(Math.sin(az) * R, lerp(4.2, 7.2, go), Math.cos(az) * R);
    cam.lookAt(lerp(3.5, 0, smooth(0, 0.8, u)), lerp(7.4, 4.6, smooth(0.1, 0.95, u)), 0);
    this.sky.setRiver(t); this.sky.u.uCloudLift.value = -0.13;
    this.dress(t, { river: 1, banks: 1, birds: 1, he: 1, she: 1, ox: 1, lamp: { size: 3.2, amount: lerp(0.30, 0.66, smooth(7.6, 9.4, t)) } });
    this.look(2);
    this.birds.setFlock(this.flock, this.flock.seek('gather', t), t, { size: 1.15 });
    this.place(this.he, -18.5, 0); this.he.position.z = 0.15; this.place(this.she, 18.95, Math.PI);
    this.he.update(t, { walk: this.waitHe, wind: 0.25, nod: -0.10, far: true }); this.she.update(t, { walk: this.waitShe, wind: 0.75, nod: -0.10, far: true });
  }

  // ── 숏 3 · 10–12초 · 50mm · 고정 ───────────────────────
  shot3(t, cam) {
    cam.position.set(WEST, deckY(WEST) + 0.95, 5.8);
    cam.rotation.set(rad(-1.5), 0, 0);
    this.sky.setRiver(t);
    this.dress(t, { river: 1, banks: 1, birds: 1, he: 1, ox: 1 });
    this.look(3);
    const lamp = this.lantern.lampAt(light.uLamp.value);
    this.wash(lamp.clone().sub(cam.position), WASH.lantern);
    this.banks.u.uTint.value.set(0.30, 0.17, 0.06); this.banks.u.uTintAt.value.copy(lamp);
    this.birds.setDeck(WEST, 3.5, t, 0.4, 3.6);
    const x = this.walkHe.x(t);
    this.place(this.he, x, 0); this.tread(t, this.walkHe);
    this.he.update(t, { walk: this.walkHe, slope: deckSlope(x), wind: 0.22, nod: 0.02 });
  }

  // ── 숏 4 · 12–14초 · 50mm · 고정 ───────────────────────
  shot4(t, cam) {
    cam.position.set(EAST, deckY(EAST) + 0.95, 5.8);
    cam.rotation.set(rad(-1.5), 0, 0);
    this.sky.setRiver(t);
    this.dress(t, { river: 1, banks: 1, birds: 1, she: 1 });
    this.look(4);
    const dir = compass(11.5, 5);
    this.moon(dir, 3.3); this.wash(dir, WASH.moon);
    this.birds.setDeck(EAST, 3.5, t, 0.4, 3.6);
    const x = this.walkShe.x(t);
    this.place(this.she, x, Math.PI); this.tread(t, this.walkShe);
    this.she.update(t, { walk: this.walkShe, slope: -deckSlope(x), wind: 0.85, nod: 0.03 });
  }

  // ── 숏 5 · 14–18초 · 40mm · 4초에 한 바퀴 ──────────────
  // 견우의 등 뒤를 지나 직녀의 얼굴로, 직녀의 등 뒤를 지나 견우의 얼굴로 돈다
  orbit(cam, t) {
    const u = (t - 14) / 4, top = deckY(0), a = rad(-26) + TAU * (u - 0.030 * Math.sin(TAU * u));
    const R = lerp(3.35, 2.84, smooth(0, 0.30, u)) + 0.16 * smooth(0.72, 1, u);
    cam.position.set(-Math.sin(a) * R, top + 1.30 + 0.05 * Math.sin(a), Math.cos(a) * R);
    cam.lookAt(0, top + 1.215, 0); cam.updateMatrixWorld();
  }
  shot5(t, cam) {
    this.orbit(cam, t);
    this.sky.setRiver(t); this.sky.u.uCloudLift.value = -0.20;
    this.dress(t, { river: 1, banks: 1, birds: 1, he: 1, she: 1, rain: 1, ox: 1, lamp: { size: 3.2, amount: 0.7 } });
    this.look(5);
    this.moon(compass(97, 8.5), 4.2); this.wash(compass(-91, 2), WASH.lanternFar);
    // 셔터가 열린 동안(150분의 1초) 돈 만큼 별과 물결이 짧은 획으로 쓸린다
    this.orbit(this.shutter, t - 1 / 150);
    this.sky.su.uPan.value = 1; this.sky.su.uPrevView.value.copy(this.shutter.matrixWorldInverse);

    // 만나는 순간의 정적: 바람이 자고 새들도 날개를 멈춘다. 16초, 비와 함께 숨이 돌아온다
    const still = smooth(14.5, 15.15, t) * (1 - smooth(15.95, 16.7, t)), wet = smooth(15.95, 17.2, t);
    this.birds.setDeck(0, 5.0, t, 0.25);
    this.birds.u.uCalm.value = lerp(1, 0.08, still);
    this.rain.u.uGround.value = deckY(0) - 1.2;
    this.place(this.he, this.meetHe.x(t), 0); this.place(this.she, this.meetShe.x(t), Math.PI); this.tread(t, this.meetHe, this.meetShe);
    // 손을 맞잡고(14.3–15.0초), 직녀는 첫 빗방울을 올려다보고(16.1초), 두 사람은 고개를 숙인다(16.5–17.5초)
    const reach = smoother(14.32, 14.96, t), up = smooth(16.05, 16.6, t) * (1 - smooth(16.9, 17.5, t)), bow = smoother(16.5, 17.5, t);
    this.hold(t, {
      reach, windHe: lerp(0.22, 0.03, smooth(14.3, 15.1, t)) + 0.07 * wet, windShe: lerp(0.70, 0.04, smooth(14.15, 15.2, t)) + 0.10 * wet,
      he: { lean: 0.05 * reach + 0.075 * bow, nod: 0.06 + 0.07 * reach + 0.20 * bow, tilt: 0.05 * bow },
      she: { lean: 0.03 * reach + 0.07 * bow, nod: 0.02 - 0.12 * reach - 0.20 * up + 0.22 * bow, tilt: -0.05 * bow },
    });
    this.he.head.blink(t > 17.05); this.she.head.blink((t > 16.62 && t < 16.72) || t > 17.2);
  }
  // 두 손을 맞잡은 자세. 견우의 손 위에 직녀의 손이 얹힌다
  hold(t, { reach, windHe, windShe, he, she, far = false }) {
    const x = APART - 0.082, y = 0.006 * Math.sin(t * 2.4), palm = { 1: [1, 0.05, -0.12], '-1': [1, 0.05, 0.12] };
    const hands = (h) => ({ 1: [x, h + y, 0.088], '-1': [x, h + y, -0.088] });
    this.he.update(t, { walk: this.meetHe, reach, palm, far, hands: hands(1.075), wind: windHe, ...he });
    this.she.update(t, { walk: this.meetShe, reach, palm, far, hands: hands(1.105), flip: true, wind: windShe, ...she });
  }

  // ── 숏 6 · 18–20초 · 24mm · 크레인 업 ──────────────────
  // 마지막 프레임의 시선은 숏 1과 같다. 24mm와 20mm의 화각 차이는 하늘 세트를 시선 방향으로 24/20배 물려 맞춘다
  shot6(t, cam) {
    const k = smoother(18.05, 19.9, t), left = 1 - smooth(18.5, 19.5, t);
    cam.position.set(lerp(1.4, 0, k), lerp(6.0, 14.5, k), lerp(25.5, 27, k));
    cam.rotation.set(lerp(rad(-5.5), EYE_PITCH, k), rad(3) * (1 - k), 0, 'YXZ'); cam.updateMatrixWorld();
    this.sky.setTurning(t - 20);       // 숏 1의 시계로 −2초에서 0초까지: 별이 제자리로 모여든다
    const sky = this.sky.u, away = 1 - smooth(18.0, 19.7, t);
    sky.uStretch.value = lerp(1, SHOTS[5].lens / SHOTS[0].lens, smooth(0, 1, k));
    sky.uRiver.value = left; sky.uPart.value = away; sky.uCloudLift.value = -0.10 * away;
    this.dress(t, { river: left > 0, banks: t < 19.6, ox: t < 19.6, he: t < 18.9, she: t < 18.9, birds: t < 19.85, rain: t < 19.2, lamp: { size: 3.5, amount: 0.7 * left } });
    this.look(6);
    this.river.u.uAmt.value = left;
    const gone = (i) => { const s = this.slots[i].seed * 0.55; return 1 - smooth(18.95 + s, 19.25 + s, t); };
    this.birds.setFlock(this.flock, this.flock.seek('scatter', t), t, { size: 1.08, vanish: gone });
    this.birds.flyby(cam, t, 18.34);
    const rain = this.rain.u; rain.uGround.value = -6; rain.uSpread.value = 3.6; rain.uSpan.value = 24; rain.uAmt.value = 1 - smooth(18.3, 19.2, t);
    if (t < 18.9) {
      this.wardrobe.shared.uInkFade.value = smooth(18.28, 18.82, t);
      this.place(this.he, -APART, 0); this.place(this.she, APART, Math.PI); this.he.head.blink(true); this.she.head.blink(true);
      this.hold(t, { far: true, reach: 1, windHe: 0.2, windShe: 0.2, he: { lean: 0.125, nod: 0.33, tilt: 0.05 }, she: { lean: 0.10, nod: 0.12, tilt: -0.05 } });
    }
    // 두 사람은 빛이 되어 은하수 양쪽의 견우성과 직녀성으로 돌아간다
    const s = this.sky.su, px = this.stage.common.uRes.value;
    [-APART, APART].forEach((x, i) => { const v = this.soul.set(x, deckY(0) + 1.25, 0).project(cam); s.uSoul.value[i].set(v.x * px.x / 2, v.y * px.y / 2); });
    s.uSoulW.value = 1 - smoother(18.5, 20, t); s.uSoulA.value = smooth(18.3, 18.7, t); s.uSoulHide.value = 1 - smooth(19.6, 20, t);
  }

  // ── 그리기 ────────────────────────────────────────────
  draw(shot, t, target, lite) {
    const cam = this.camera;
    cam.setFocalLength(shot.lens);
    this['shot' + shot.id](t, cam);
    cam.updateMatrixWorld();
    this.wardrobe.shared.uEye.value.copy(cam.position);
    this.stage.paint(this.shapes, this.washes, cam, target, lite);
  }
  render(t) {
    const { stage } = this, shot = shotAt(t), { at, half } = DISSOLVE;
    stage.common.uTime.value = t;
    stage.common.uBoil.value = 0.011 * (Math.sin(Math.floor(t * 7) * 12.9898) * 43758.5453 % 1); // 1초에 일곱 번 다시 그은 듯 먹선이 아주 조금 일렁인다
    const mix = clamp((t - at + half) / (2 * half));
    if (mix > 0 && mix < 1) { // 디졸브: 숏 1과 2를 따로 그려 겹친다
      this.draw(SHOTS[0], t, stage.a, true); this.draw(SHOTS[1], t, stage.b, true);
      stage.present(mix);
    } else {
      this.draw(shot, t, stage.a, shot.id === 1);
      stage.present(0);
    }
  }
}
