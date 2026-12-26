// 견우·직녀·소: 단순한 계층형 인형. 걸음, 옷자락·띠의 바람 흔들림, 두 손 맞잡기(2관절 IK).
import * as THREE from 'three';
import { inkMaterial } from './toon.js';
import { couple, deckY, smooth, lerp, clamp01 } from './timeline.js';

const RIBBON_DEFORM = /* glsl */ `
vec3 deformP(vec3 p){
  float s = clamp(-p.z/uLen, 0.0, 1.0);
  float w = p.x/uHW;
  float t = uTime;
  float lift = uWind;
  vec3 c;
  c.y = -s*uLen*mix(0.95, 0.42, lift) - s*s*0.18*(1.0 - 0.5*lift);
  c.z = -s*uLen*mix(0.18, 0.80, lift);
  // 바람에 실린 물결이 띠 끝으로 갈수록 커진다
  float env = s*s*(3.0 - 2.0*s);
  c.x = sin(s*6.0 - t*7.0 + uRPh)*0.22*env*(0.3 + lift) + uSpread*s;
  c.y += sin(s*4.5 - t*5.6 + uRPh*1.7)*0.17*env*lift;
  c.z += sin(s*3.0 - t*4.0 + uRPh)*0.08*env*lift;
  float tw = sin(s*3.0 - t*4.2 + uRPh)*1.1*lift;
  vec3 wa = vec3(cos(tw), sin(tw)*0.7, 0.0);
  return c + wa*w*uHW*(1.0 - 0.3*s);
}`;

const SKIRT_DEFORM = /* glsl */ `
vec3 deformP(vec3 p){
  float h = clamp((uTop - p.y)/(uTop - uBot), 0.0, 1.0);
  float k = h*h;
  float ang = atan(p.x, p.z);
  float rip = sin(ang*7.0 - uTime*5.0)*0.5 + sin(ang*11.0 + uTime*3.7)*0.5;
  vec3 q = p;
  q.xz *= 1.0 + k*0.055*rip*(0.35 + uWind);
  q.z += k*0.07*abs(uGait.x);
  q.x += k*0.045*uGait.y;
  q.z -= k*uFlow*uWind*(0.75 + 0.25*sin(uTime*3.1 + ang*2.0));
  q.y += k*0.018*rip*uWind;
  return q;
}`;

function ribbon(len, hw, mat) {
  const g = new THREE.PlaneGeometry(hw * 2, len, 1, 36);
  g.rotateX(-Math.PI / 2); // 평면을 xz로: 길이 방향 -z
  g.translate(0, 0, -len / 2);
  return new THREE.Mesh(g, mat);
}

function ribbonMat(color, dissolve, len, hw, ph, spread = 0) {
  return inkMaterial({
    color, dissolve, side: THREE.DoubleSide, deform: RIBBON_DEFORM,
    extraUniforms: { uLen: { value: len }, uHW: { value: hw }, uWind: { value: 0.6 }, uRPh: { value: ph }, uSpread: { value: spread } },
  });
}

function makeHuman(o) {
  const dissolve = { value: 0 };
  const M = (c, side) => inkMaterial({ color: c, dissolve, side });
  const root = new THREE.Group();
  const pelvis = new THREE.Group(); pelvis.position.y = 0.88; root.add(pelvis);
  const spine = new THREE.Group(); pelvis.add(spine);
  const mats = { dissolve, wind: [] };
  const cyl = (r1, r2, h, mat, seg = 12) => { const g = new THREE.CylinderGeometry(r1, r2, h, seg); g.translate(0, -h / 2, 0); return new THREE.Mesh(g, mat); };
  const sph = (r, mat, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), mat); m.scale.set(sx, sy, sz); return m; };

  // 다리
  const legs = {};
  for (const s of [1, -1]) {
    const hip = new THREE.Group(); hip.position.set(0.09 * s, 0, 0); pelvis.add(hip);
    const thigh = cyl(o.thighR, o.thighR * 0.85, 0.44, M(o.pants)); hip.add(thigh);
    const knee = new THREE.Group(); knee.position.y = -0.44; hip.add(knee);
    const shin = cyl(o.thighR * 0.85, o.shinR, 0.4, M(o.shin)); knee.add(shin);
    if (o.wrap) { const w = cyl(o.shinR * 1.15, o.shinR * 1.1, 0.14, M(o.wrap)); w.position.y = -0.24; knee.add(w); }
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.055, 0.21), M(o.shoe));
    foot.position.set(0, -0.42, 0.045); knee.add(foot);
    legs[s] = { hip, knee };
  }
  // 몸통
  if (o.female) {
    const top = 0.36, bot = -0.86;
    const pts = [];
    for (let i = 0; i <= 22; i++) {
      const h = i / 22;
      const y = lerp(bot, top, h);
      const r = lerp(0.37, 0.15, Math.pow(h, 0.75)) + 0.012 * Math.sin(h * 3.14);
      pts.push(new THREE.Vector2(r, y));
    }
    const skirtMat = inkMaterial({
      color: o.skirt, dissolve, side: THREE.DoubleSide, deform: SKIRT_DEFORM,
      extraUniforms: { uTop: { value: top }, uBot: { value: bot }, uWind: { value: 0.5 }, uGait: { value: new THREE.Vector2() }, uFlow: { value: 0.17 } },
    });
    const skirt = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), skirtMat);
    pelvis.add(skirt);
    mats.skirt = skirtMat;
    // 짧은 흰 저고리
    const jp = [new THREE.Vector2(0.165, 0.30), new THREE.Vector2(0.175, 0.40), new THREE.Vector2(0.165, 0.50), new THREE.Vector2(0.12, 0.56), new THREE.Vector2(0.06, 0.585)];
    spine.add(new THREE.Mesh(new THREE.LatheGeometry(jp, 24), M(o.top, THREE.DoubleSide)));
    // 붉은 옷고름(적)
    for (const [x, len, ph] of [[0.03, 0.34, 0.0], [0.06, 0.26, 1.3]]) {
      const rm = ribbonMat(o.accent, dissolve, len, 0.022, ph);
      rm.uniforms.uWind.value = 0.3;
      const r = ribbon(len, 0.022, rm);
      r.position.set(x, 0.43, 0.165); r.rotation.set(0, Math.PI, 0);
      spine.add(r);
    }
  } else {
    const pp = sph(0.1, M(o.pants), 1.7, 1.15, 1.35); pp.position.y = 0.02; pelvis.add(pp);
    const jp = [new THREE.Vector2(0.15, 0.0), new THREE.Vector2(0.17, 0.12), new THREE.Vector2(0.185, 0.3), new THREE.Vector2(0.165, 0.45), new THREE.Vector2(0.07, 0.51)];
    spine.add(new THREE.Mesh(new THREE.LatheGeometry(jp, 24), M(o.top, THREE.DoubleSide)));
    const vp = [new THREE.Vector2(0.162, 0.07), new THREE.Vector2(0.183, 0.14), new THREE.Vector2(0.197, 0.3), new THREE.Vector2(0.178, 0.43)];
    spine.add(new THREE.Mesh(new THREE.LatheGeometry(vp, 24), M(o.vest, THREE.DoubleSide)));
    // 저고리 자락(바람·걸음에 흔들림)
    const top = 0.06, bot = -0.2;
    const hp = [new THREE.Vector2(0.215, bot), new THREE.Vector2(0.19, -0.07), new THREE.Vector2(0.165, top)];
    const hemMat = inkMaterial({
      color: o.top, dissolve, side: THREE.DoubleSide, deform: SKIRT_DEFORM,
      extraUniforms: { uTop: { value: top }, uBot: { value: bot }, uWind: { value: 0.4 }, uGait: { value: new THREE.Vector2() }, uFlow: { value: 0.06 } },
    });
    spine.add(new THREE.Mesh(new THREE.LatheGeometry(hp, 28), hemMat));
    mats.skirt = hemMat;
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.016, 6, 24), M(o.accent));
    belt.rotation.x = Math.PI / 2; belt.position.y = 0.065; spine.add(belt);
    const rm = ribbonMat(o.accent, dissolve, 0.3, 0.02, 0.7);
    const r = ribbon(0.3, 0.02, rm); r.position.set(0.1, 0.06, 0.14); r.rotation.set(0, Math.PI * 0.85, 0); spine.add(r); mats.wind.push(rm);
  }
  // 목·머리
  const neck = cyl(0.045, 0.05, 0.1, M(o.skin)); neck.position.y = o.female ? 0.62 : 0.57; spine.add(neck);
  if (o.female) { const col = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 6, 16), M(0xffffff)); col.rotation.x = Math.PI / 2; col.position.y = 0.565; spine.add(col); }
  const head = new THREE.Group(); head.position.y = o.female ? 0.6 : 0.555; spine.add(head);
  const skull = sph(0.1, M(o.skin), 0.95, 1.08, 1.0); skull.position.y = 0.1; head.add(skull);
  const hairM = M(0x14131a);
  const hair = sph(0.106, hairM, 1.0, 0.88, 0.95); hair.position.set(0, 0.13, -0.035); head.add(hair);
  if (!o.female) { const nose = sph(0.016, M(o.skin), 0.8, 1.2, 1.0); nose.position.set(0, 0.085, 0.096); head.add(nose); }
  if (o.female) {
    const bun = sph(0.06, hairM, 1.2, 0.85, 0.9); bun.position.set(0, 0.06, -0.11); head.add(bun);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.22, 6), M(0xd8a83e));
    pin.rotation.z = Math.PI / 2; pin.position.set(0, 0.06, -0.12); head.add(pin);
  } else {
    const knot = sph(0.038, hairM, 1, 1.25, 1); knot.position.set(0, 0.24, -0.01); head.add(knot);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.011, 6, 20), hairM); band.rotation.x = Math.PI / 2 + 0.22; band.position.set(0, 0.175, -0.01); head.add(band);
  }
  // 먹으로 찍은 눈
  for (const s of [1, -1]) { const eye = sph(0.011, hairM, 1.6, 0.6, 0.6); eye.position.set(0.036 * s, 0.112, 0.091); head.add(eye); }
  // 팔
  const arms = {};
  for (const s of [1, -1]) {
    const sh = new THREE.Group(); sh.position.set(0.2 * s, o.female ? 0.5 : 0.43, 0); spine.add(sh);
    const up = cyl(0.05, 0.046, 0.28, M(o.sleeve)); sh.add(up);
    const el = new THREE.Group(); el.position.y = -0.28; sh.add(el);
    const fore = cyl(0.045, o.female ? 0.085 : 0.042, 0.25, M(o.sleeve, o.female ? THREE.DoubleSide : THREE.FrontSide)); el.add(fore);
    if (o.cuff) { const c = cyl(0.087, 0.09, 0.05, M(o.cuff, THREE.DoubleSide)); c.position.y = -0.21; el.add(c); }
    const hand = sph(0.038, M(o.skin), 0.9, 1.15, 0.8); hand.position.y = -0.29; el.add(hand);
    arms[s] = { sh, el };
  }
  // 직녀의 천의(하늘거리는 긴 띠)
  if (o.scarf) {
    for (const [s, ph] of [[1, 0.0], [-1, 2.1]]) {
      const rm = ribbonMat(o.scarf, dissolve, 1.55, 0.06, ph, 0.12 * s);
      const r = ribbon(1.55, 0.06, rm);
      r.position.set(0.17 * s, 0.47, -0.08); r.rotation.set(0.15, 0.18 * s, 0);
      spine.add(r); mats.wind.push(rm);
    }
  }
  return { root, pelvis, spine, head, legs, arms, mats };
}

const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _qw = new THREE.Quaternion(), _e = new THREE.Euler();
const DOWN = new THREE.Vector3(0, -1, 0), XAX = new THREE.Vector3(1, 0, 0);
function solveArm(arm, targetWorld, a, b, w) {
  if (w <= 0) return;
  const sh = arm.sh;
  const T = sh.parent.worldToLocal(targetWorld.clone()).sub(sh.position);
  const d = Math.min(a + b - 0.002, Math.max(0.08, T.length()));
  const dir = T.normalize();
  const alpha = Math.acos(Math.min(1, Math.max(-1, (a * a + d * d - b * b) / (2 * a * d))));
  const gamma = Math.acos(Math.min(1, Math.max(-1, (a * a + b * b - d * d) / (2 * a * b))));
  _q.setFromUnitVectors(DOWN, dir).multiply(_q2.setFromAxisAngle(XAX, alpha));
  _qw.copy(sh.quaternion);
  sh.quaternion.copy(_qw).slerp(_q, w);
  arm.el.rotation.x = lerp(arm.el.rotation.x, -(Math.PI - gamma), w);
}

function walkPose(h, ph, amp, female, t) {
  const A = 0.33 * amp;
  h.legs[1].hip.rotation.x = -A * Math.cos(ph);
  h.legs[-1].hip.rotation.x = A * Math.cos(ph);
  h.legs[1].knee.rotation.x = 0.05 + 0.55 * amp * Math.max(0, -Math.sin(ph));
  h.legs[-1].knee.rotation.x = 0.05 + 0.55 * amp * Math.max(0, Math.sin(ph));
  h.pelvis.position.y = 0.88 - 0.022 * amp * Math.cos(2 * ph) - 0.012 * amp;
  h.pelvis.rotation.z = 0.035 * amp * Math.sin(ph);
  h.spine.rotation.y = -0.07 * amp * Math.cos(ph);
  h.spine.rotation.x = 0.03 * amp;
  const armA = (female ? 0.16 : 0.32) * amp;
  for (const s of [1, -1]) {
    _e.set(s * armA * Math.cos(ph), 0, s * 0.06 + (female ? s * 0.12 : 0));
    h.arms[s].sh.quaternion.setFromEuler(_e);
    h.arms[s].el.rotation.x = female ? -0.55 : -0.22 - 0.12 * amp;
  }
  h.head.rotation.set(0, 0, 0);
  const gx = Math.cos(ph) * amp, gy = Math.sin(ph) * amp;
  h.mats.skirt.uniforms.uGait.value.set(gx, gy);
  void t;
}

function makeOx() {
  const grp = new THREE.Group();
  const hide = inkMaterial({ color: 0xa47a4c, lanternK: 0.45 });
  const light = inkMaterial({ color: 0xd2b88f, lanternK: 0.45 });
  const dark = inkMaterial({ color: 0x2a211b, lanternK: 0.45 });
  const horn = inkMaterial({ color: 0xe2d8bf, lanternK: 0.45 });
  const sph = (mat, x, y, z, sx, sy, sz, parent = grp) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 14), mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); parent.add(m); return m; };
  const body = sph(hide, 0, 1.0, 0, 0.43, 0.45, 0.95);
  sph(hide, 0, 1.12, 0.55, 0.37, 0.38, 0.42);
  sph(hide, 0, 0.98, -0.6, 0.38, 0.4, 0.42);
  sph(hide, 0, 1.03, 0.98, 0.24, 0.28, 0.33);
  const legs = [];
  for (const [x, z] of [[0.22, 0.6], [-0.22, 0.6], [0.22, -0.62], [-0.22, -0.62]]) {
    const g = new THREE.CylinderGeometry(0.085, 0.06, 0.82, 10); g.translate(0, -0.41, 0);
    const l = new THREE.Mesh(g, hide); l.position.set(x, 0.86, z); grp.add(l);
    const hf = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.07, 0.07, 10), dark); hf.position.y = -0.82; l.add(hf);
    legs.push(l);
  }
  const head = new THREE.Group(); head.position.set(0, 1.08, 1.2); grp.add(head);
  sph(hide, 0, -0.04, 0.12, 0.19, 0.2, 0.34, head).rotation.x = 0.65;
  sph(hide, 0, 0.08, 0.0, 0.2, 0.12, 0.14, head); // 이마
  sph(light, 0, -0.24, 0.36, 0.15, 0.12, 0.15, head);
  sph(dark, 0, -0.25, 0.49, 0.1, 0.06, 0.03, head);
  for (const s of [1, -1]) {
    // 바깥으로 뻗었다 위로 휘는 뿔(두 마디 원뿔)
    const hg = new THREE.CylinderGeometry(0.03, 0.038, 0.16, 8); hg.translate(0, 0.08, 0);
    const h1 = new THREE.Mesh(hg, horn); h1.position.set(0.12 * s, 0.12, 0.0); h1.rotation.z = -s * 1.25; head.add(h1);
    const tg2 = new THREE.ConeGeometry(0.03, 0.17, 8); tg2.translate(0, 0.085, 0);
    const h2 = new THREE.Mesh(tg2, horn); h2.position.set(0, 0.16, 0); h2.rotation.set(-0.3, 0, s * 1.0); h1.add(h2);
    const ear = sph(hide, 0.21 * s, 0.06, -0.02, 0.1, 0.04, 0.06, head); ear.rotation.z = -0.4 * s;
  }
  const tail = new THREE.Group(); tail.position.set(0, 1.25, -0.95); grp.add(tail);
  const tg = new THREE.CylinderGeometry(0.022, 0.016, 0.75, 6); tg.translate(0, -0.375, 0);
  tail.add(new THREE.Mesh(tg, hide));
  sph(dark, 0, -0.78, 0, 0.05, 0.11, 0.05, tail);
  tail.rotation.x = 0.15;
  return { grp, head, tail, body };
}

export function createCharacters(scene) {
  const gyeonu = makeHuman({
    female: false, pants: 0xa9783d, shin: 0xb4844a, wrap: 0xe0dacb, shoe: 0x4e3a28,
    thighR: 0.085, shinR: 0.055, top: 0xc9974f, vest: 0x2d5b93, sleeve: 0xc9974f, skin: 0xd9b48c, accent: 0xb53a2c,
  });
  const jiknyeo = makeHuman({
    female: true, pants: 0xf4f0e8, shin: 0xf4f0e8, shoe: 0xc8485a, thighR: 0.06, shinR: 0.045,
    top: 0xf5f1e8, skirt: 0xf0c3c9, sleeve: 0xf5f1e8, cuff: 0xe596a4, skin: 0xebd1b6, accent: 0xc23a36, scarf: 0xf7f3f0,
  });
  scene.add(gyeonu.root, jiknyeo.root);
  gyeonu.root.rotation.y = Math.PI / 2;
  jiknyeo.root.rotation.y = -Math.PI / 2;

  const ox = makeOx();
  ox.grp.position.set(-17.6, 0.12, -2.45);
  ox.grp.rotation.y = Math.PI / 2;
  scene.add(ox.grp);

  const tmp = new THREE.Vector3();
  function update(t) {
    const c = couple(t);
    // 등장(다리 완성과 함께) · 퇴장(새들이 흩어질 때 빛 알갱이로 스러짐)
    const vis = t > 8.75 && t < 19.2;
    const dis = Math.max(1 - smooth(8.8, 9.4, t), smooth(18.65, 19.15, t));
    for (const h of [gyeonu, jiknyeo]) { h.root.visible = vis; h.mats.dissolve.value = dis; }
    if (!vis) { updateOx(t); return; }
    gyeonu.root.position.set(c.xG, deckY(c.xG) + 0.02, 0);
    jiknyeo.root.position.set(c.xJ, deckY(c.xJ) + 0.02, 0);
    walkPose(gyeonu, c.ph, c.amp, false, t);
    walkPose(jiknyeo, c.ph, c.amp, true, t);
    // 바람: 숏4(12~14초)에 가장 세게
    const wind = 0.5 + 0.45 * smooth(11.6, 12.3, t) * (1 - smooth(14.2, 15.2, t)) + 0.15 * Math.sin(t * 1.7);
    for (const m of jiknyeo.mats.wind) m.uniforms.uWind.value = clamp01(wind);
    jiknyeo.mats.skirt.uniforms.uWind.value = clamp01(wind);
    for (const m of gyeonu.mats.wind) m.uniforms.uWind.value = clamp01(wind * 0.8);
    gyeonu.mats.skirt.uniforms.uWind.value = clamp01(wind * 0.6);
    // 만남: 15.0초부터 손을 뻗어 15.8초에 맞잡음
    const reach = smooth(14.95, 15.8, t);
    if (reach > 0) {
      for (const h of [gyeonu, jiknyeo]) {
        h.spine.rotation.x += 0.05 * reach;
        h.head.rotation.x = 0.12 * reach;
      }
      gyeonu.root.updateMatrixWorld(true);
      jiknyeo.root.updateMatrixWorld(true);
      const y = deckY(0) + 1.02;
      // 견우 오른손(-x local → 월드 +z) ↔ 직녀 왼손, 견우 왼손 ↔ 직녀 오른손
      solveArm(gyeonu.arms[-1], tmp.set(-0.035, y, 0.13), 0.28, 0.29, reach);
      solveArm(gyeonu.arms[1], tmp.set(-0.035, y, -0.13), 0.28, 0.29, reach);
      solveArm(jiknyeo.arms[1], tmp.set(0.035, y, 0.13), 0.28, 0.29, reach);
      solveArm(jiknyeo.arms[-1], tmp.set(0.035, y, -0.13), 0.28, 0.29, reach);
    }
    updateOx(t);
  }
  function updateOx(t) {
    // 20초 주기의 정수배 주파수만 사용(루프 이음새에서 위상 연속)
    const w = (2 * Math.PI) / 20;
    ox.tail.rotation.z = Math.sin(t * 7 * w) * 0.35 + Math.sin(t * 16 * w) * 0.08;
    ox.head.rotation.y = 0.25 + Math.sin(t * 2 * w) * 0.12;
    ox.head.rotation.x = 0.1 + Math.sin(t * 3 * w + 1) * 0.06;
    ox.body.scale.y = 0.45 * (1 + 0.015 * Math.sin(t * 8 * w));
  }
  return { update, gyeonu, jiknyeo, ox };
}
