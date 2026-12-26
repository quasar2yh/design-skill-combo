// 견우 (herdsman, ochre + blue), 직녀 (weaver, white + pale pink), the ox and the blue-red silk lantern.
// Simple procedural rigs: a walk cycle shared by both (same beat), a two-bone reach for the hand clasp,
// cloth strips (sash, ribbons, shawl) driven by wind + travelling waves, skirt sway in the vertex shader.
import * as THREE from 'three';
import { U, toonMat, groundY, deckY, smooth, clamp, lerp } from './core.js';

const C = {
  skin: [0.93, 0.8, 0.68], hair: [0.05, 0.05, 0.07], ochre: [0.66, 0.52, 0.33], ochreD: [0.55, 0.42, 0.26],
  blue: [0.16, 0.3, 0.6], white: [0.86, 0.85, 0.82], pink: [0.98, 0.6, 0.64], red: [0.8, 0.2, 0.22],
  straw: [0.72, 0.62, 0.4], gold: [0.95, 0.75, 0.3], ox: [0.56, 0.43, 0.27], oxL: [0.72, 0.6, 0.44], horn: [0.88, 0.84, 0.7],
  ink: [0.05, 0.05, 0.06],
};

const allMats = [];
function M(color, o = {}) { const m = toonMat({ color, dissolve: true, ...o }); allMats.push(m); return m; }

function capsule(r, len, mat, seg = 12) {
  const g = new THREE.CapsuleGeometry(r, len, 5, seg);
  g.translate(0, -len / 2, 0);
  return new THREE.Mesh(g, mat);
}
function sphere(r, mat, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), mat);
  m.scale.set(sx, sy, sz);
  return m;
}
function lathe(pts, mat, seg = 32) {
  return new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg), mat);
}
const grp = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

// ---------- cloth strip in world space ----------
class Ribbon {
  constructor(scene, n, len, width, c0, c1, id) {
    this.n = n; this.len = len; this.width = width;
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array((n + 1) * 2 * 3);
    const uv = new Float32Array((n + 1) * 2 * 2), idx = [];
    for (let k = 0; k <= n; k++) { uv.set([k / n, 0, k / n, 1], k * 4); if (k < n) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array((n + 1) * 2 * 3), 3));
    g.setIndex(idx);
    this.mat = M(c0, { color2: c1, grad: true, side: THREE.DoubleSide, id });
    this.mesh = new THREE.Mesh(g, this.mat);
    this.mesh.frustumCulled = false;
    scene.add(this.mesh);
  }
  // root: world point; flow: world airflow vector (m/s); wAxis: preferred width axis; t: time
  update(root, flow, wAxis, t, seed, waveAmp = 1, startDir = null) {
    const n = this.n, seg = this.len / n;
    const f = flow.length();
    const fd = f > 1e-3 ? flow.clone().divideScalar(f) : new THREE.Vector3(1, 0, 0);
    const down = new THREE.Vector3(0, -1, 0);
    const p = root.clone(), d = new THREE.Vector3(), w = new THREE.Vector3(), nrm = new THREE.Vector3();
    const prevOff = new THREE.Vector3(), off = new THREE.Vector3();
    for (let k = 0; k <= n; k++) {
      const s = k / n;
      const lift = clamp(f / 3.2, 0, 1) * (0.3 + 0.7 * Math.sqrt(s));
      d.copy(down).lerp(fd, lift).normalize();
      if (startDir && s < 0.25) d.lerp(startDir, 1 - s / 0.25).normalize();
      w.copy(wAxis).addScaledVector(d, -wAxis.dot(d)).normalize();
      nrm.crossVectors(d, w).normalize();
      const tw = 0.5 * Math.sin(t * 2.3 + s * 4 + seed);
      const ww = w.clone().multiplyScalar(Math.cos(tw)).addScaledVector(nrm, Math.sin(tw));
      if (k > 0) {
        const amp = waveAmp * (0.04 + 0.1 * lift) * Math.pow(s, 1.2) * this.len;
        off.copy(nrm).multiplyScalar(amp * Math.sin(6.2831 * (1.6 * t) - s * 9 + seed))
          .addScaledVector(ww, amp * 0.5 * Math.sin(6.2831 * (1.1 * t) - s * 6 + seed * 2));
        p.addScaledVector(d, seg).add(off).sub(prevOff);
        prevOff.copy(off);
      }
      const hw = this.width * 0.5 * (1 - 0.35 * s);
      this.pos.set([p.x - ww.x * hw, p.y - ww.y * hw, p.z - ww.z * hw, p.x + ww.x * hw, p.y + ww.y * hw, p.z + ww.z * hw], k * 6);
    }
    this.mesh.geometry.attributes.position.needsUpdate = true;
    this.mesh.geometry.computeVertexNormals();
  }
}

// ---------- humanoid rig ----------
function buildPerson(scene, kind) {
  const isG = kind === 'G';
  const root = new THREE.Group(); scene.add(root);
  const hipH = isG ? 0.9 : 0.86;
  const hips = grp(root, 0, hipH, 0);
  const torso = grp(hips, 0, 0, 0);
  const legMat = isG ? M(C.ochre) : M(C.white);
  const shoeMat = isG ? M(C.straw) : M(C.white);
  const legs = [];
  for (const sx of [1, -1]) {
    const thigh = grp(hips, sx * 0.09, 0, 0);
    thigh.add(capsule(isG ? 0.088 : 0.07, 0.36, legMat));
    const knee = grp(thigh, 0, -0.4, 0);
    knee.add(capsule(isG ? 0.068 : 0.055, 0.36, legMat));
    if (isG) { const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.1, 12), M(C.white)); wrap.position.y = -0.3; knee.add(wrap); }
    const ankle = grp(knee, 0, -0.42, 0);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.25), shoeMat);
    foot.position.set(0, -0.02, 0.06);
    ankle.add(foot);
    if (!isG) { const toe = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 10), shoeMat); toe.rotation.x = Math.PI / 2 - 0.35; toe.position.set(0, 0.0, 0.22); ankle.add(toe); }
    legs.push({ thigh, knee, ankle });
  }
  const parts = { root, hips, torso, legs };
  if (isG) {
    torso.add(lathe([[0.0, -0.06], [0.16, -0.05], [0.175, 0.12], [0.18, 0.3], [0.2, 0.46], [0.13, 0.54], [0.05, 0.57], [0, 0.57]], M(C.ochre)));
    torso.add(lathe([[0.0, 0.02], [0.185, 0.03], [0.19, 0.16], [0.195, 0.32], [0.21, 0.45], [0.14, 0.53], [0.0, 0.53]], M(C.blue)));
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 8, 28), M([0.1, 0.18, 0.38]));
    belt.rotation.x = Math.PI / 2; belt.position.y = 0.06; torso.add(belt);
    // lower jeogori hem over the pants
    torso.add(lathe([[0.16, -0.13], [0.2, -0.12], [0.195, 0.04], [0.0, 0.04]], M(C.ochre)));
  } else {
    // skirt (치마): high-waisted bell, sways in the vertex shader
    const skirtMat = M(C.pink, { skirt: true, side: THREE.DoubleSide });
    const sk = lathe([[0.15, 0.37], [0.2, 0.25], [0.27, -0.05], [0.35, -0.45], [0.4, -0.72], [0.41, -0.74]], skirtMat, 48);
    skirtMat.uniforms.uTop.value = 0.37; skirtMat.uniforms.uLen.value = 1.11;
    hips.add(sk);
    parts.skirtMat = skirtMat;
    torso.add(lathe([[0.0, 0.3], [0.165, 0.31], [0.175, 0.42], [0.18, 0.52], [0.12, 0.58], [0.05, 0.61], [0, 0.61]], M(C.white)));
    // collar (깃) and the bow knot of the ribbons
    const knot = sphere(0.035, M(C.red), 1.4, 0.8, 0.7); knot.position.set(0.03, 0.43, 0.165); torso.add(knot);
  }
  // arms
  const shY = isG ? 0.5 : 0.54, shX = isG ? 0.2 : 0.18;
  const sleeveMat = isG ? M(C.ochre) : M(C.white);
  const arms = [];
  for (const sx of [1, -1]) {
    const sh = grp(torso, sx * shX, shY, 0);
    sh.add(capsule(isG ? 0.065 : 0.07, 0.24, sleeveMat));
    const el = grp(sh, 0, -0.28, 0);
    el.add(capsule(isG ? 0.055 : 0.065, 0.2, sleeveMat));
    if (!isG) { const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.06, 12), M(C.pink)); cuff.position.y = -0.22; el.add(cuff); }
    const hand = grp(el, 0, -0.27, 0);
    hand.add(sphere(0.042, M(C.skin), 0.9, 1.1, 0.9));
    arms.push({ sh, el, hand });
  }
  parts.arms = arms;
  // head
  const neck = grp(torso, 0, isG ? 0.56 : 0.6, 0);
  neck.add(capsule(0.045, 0.06, M(C.skin)));
  const head = grp(neck, 0, 0.14, 0);
  head.add(sphere(isG ? 0.105 : 0.098, M(C.skin), 1, 1.08, 1.02));
  const nose = sphere(0.018, M(C.skin)); nose.position.set(0, -0.01, isG ? 0.104 : 0.097); head.add(nose);
  for (const sx of [1, -1]) {
    const eye = sphere(0.016, M(C.ink), 1.5, 0.45, 0.7); eye.position.set(sx * 0.042, 0.012, isG ? 0.088 : 0.082); eye.rotation.y = sx * 0.5; head.add(eye);
    const brow = sphere(0.014, M(C.ink), 2.4, 0.35, 0.7); brow.position.set(sx * 0.044, 0.046, isG ? 0.086 : 0.079); brow.rotation.y = sx * 0.5; head.add(brow);
    if (!isG) { const lip = sphere(0.012, M(C.red), 1.4, 0.6, 0.6); lip.position.set(0, -0.052, 0.088); head.add(lip); }
  }
  const hairMat = M(C.hair);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(isG ? 0.112 : 0.104, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), hairMat);
  cap.rotation.x = -0.35; cap.position.set(0, 0.012, -0.008); head.add(cap);
  const backHair = sphere(isG ? 0.1 : 0.094, hairMat, 1.02, 1.05, 1); backHair.position.set(0, -0.004, -0.022); head.add(backHair);
  if (isG) {
    const knot = sphere(0.042, hairMat, 1, 1.2, 1); knot.position.set(0, 0.13, -0.01); head.add(knot);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.013, 8, 28), M(C.blue));
    band.rotation.x = Math.PI / 2 - 0.3; band.position.set(0, 0.04, 0); head.add(band);
  } else {
    const bun = sphere(0.058, hairMat, 1.2, 0.85, 1); bun.position.set(0, -0.06, -0.1); head.add(bun);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 8), M(C.gold, { emis: [0.08, 0.05, 0.0] }));
    pin.rotation.z = Math.PI / 2; pin.position.set(0, -0.06, -0.12); head.add(pin);
    const flower = sphere(0.022, M(C.red)); flower.position.set(0.1, -0.05, -0.1); head.add(flower);
  }
  parts.head = head; parts.neck = neck;

  // cloth
  const ribbons = [];
  if (isG) {
    ribbons.push({ r: new Ribbon(scene, 10, 0.5, 0.07, C.blue, [0.12, 0.22, 0.48], 0.71), at: { o: torso, p: [-0.17, 0.03, 0.06] }, seed: 0.3 });
    ribbons.push({ r: new Ribbon(scene, 10, 0.42, 0.06, C.blue, [0.12, 0.22, 0.48], 0.71), at: { o: torso, p: [-0.15, 0.03, 0.1] }, seed: 2.1 });
    ribbons.push({ r: new Ribbon(scene, 8, 0.28, 0.025, C.blue, C.blue, 0.72), at: { o: head, p: [0, 0.04, -0.1] }, seed: 4.0 });
  } else {
    ribbons.push({ r: new Ribbon(scene, 12, 0.5, 0.05, C.red, [0.9, 0.42, 0.48], 0.73), at: { o: torso, p: [0.035, 0.42, 0.17] }, seed: 1.0 });
    ribbons.push({ r: new Ribbon(scene, 12, 0.42, 0.045, C.red, [0.9, 0.42, 0.48], 0.73), at: { o: torso, p: [0.06, 0.42, 0.16] }, seed: 2.7 });
    // celestial shawl (피백): two long ends from the forearms
    ribbons.push({ r: new Ribbon(scene, 22, 1.35, 0.15, [0.97, 0.88, 0.9], [0.8, 0.88, 1.0], 0.74), at: { o: arms[0].el, p: [0.06, -0.12, 0] }, seed: 0.0, big: true });
    ribbons.push({ r: new Ribbon(scene, 22, 1.25, 0.15, [0.97, 0.88, 0.9], [0.8, 0.88, 1.0], 0.74), at: { o: arms[1].el, p: [-0.06, -0.12, 0] }, seed: 1.7, big: true });
    // arc of the shawl behind the shoulders (static to the torso)
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.24, 0.3, 0.02), new THREE.Vector3(0.22, 0.56, -0.12), new THREE.Vector3(0, 0.62, -0.2),
      new THREE.Vector3(-0.22, 0.56, -0.12), new THREE.Vector3(-0.24, 0.3, 0.02)]);
    const arc = new THREE.Mesh(new THREE.TubeGeometry(curve, 30, 0.03, 8), M([0.97, 0.88, 0.9]));
    arc.scale.set(1, 1, 1); torso.add(arc);
  }
  parts.ribbons = ribbons;
  return parts;
}

function buildOx(scene) {
  const root = new THREE.Group(); scene.add(root);
  const body = grp(root, 0, 0, 0);
  const mb = M(C.ox), ml = M(C.oxL);
  const torso = sphere(1, mb, 0.42, 0.42, 0.92); torso.position.set(0, 1.0, 0); body.add(torso);
  const hump = sphere(1, mb, 0.32, 0.22, 0.35); hump.position.set(0, 1.32, 0.45); body.add(hump);
  const legs = [];
  for (const [x, z] of [[0.24, 0.6], [-0.24, 0.6], [0.24, -0.62], [-0.24, -0.62]]) {
    const l = grp(body, x, 0.82, z); l.add(capsule(0.075, 0.6, mb)); legs.push(l);
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.08, 10), M([0.15, 0.12, 0.1])); hoof.position.y = -0.74; l.add(hoof);
  }
  const neck = grp(body, 0, 1.12, 0.78);
  const head = grp(neck, 0, 0, 0.32);
  head.add(sphere(1, mb, 0.17, 0.2, 0.26));
  const snout = sphere(1, mb, 0.13, 0.13, 0.2); snout.position.set(0, -0.09, 0.2); snout.rotation.x = 0.35; head.add(snout);
  const muz = sphere(1, ml, 0.12, 0.1, 0.09); muz.position.set(0, -0.16, 0.36); head.add(muz);
  head.rotation.x = 0.35;
  for (const sx of [1, -1]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.22, 10), M(C.horn));
    horn.position.set(sx * 0.16, 0.18, -0.02); horn.rotation.z = -sx * 0.75; horn.rotation.x = -0.2; head.add(horn);
    const ear = sphere(1, mb, 0.1, 0.035, 0.05); ear.position.set(sx * 0.21, 0.07, -0.08); ear.rotation.z = sx * 0.3; head.add(ear);
    const eye = sphere(0.024, M(C.ink)); eye.position.set(sx * 0.14, 0.04, 0.1); head.add(eye);
  }
  const halter = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.018, 8, 24), M(C.red));
  halter.position.set(0, -0.11, 0.28); halter.rotation.x = 0.35; head.add(halter);
  const tail = grp(body, 0, 1.25, -0.88);
  tail.add(capsule(0.02, 0.62, mb, 6));
  const tuft = sphere(1, M([0.25, 0.17, 0.1]), 0.05, 0.1, 0.05); tuft.position.y = -0.7; tail.add(tuft);
  return { root, body, neck, head, tail, legs };
}

function buildLantern(scene) {
  // 청사초롱: red silk body, blue bands top and bottom, glowing
  const g = new THREE.Group(); scene.add(g);
  const red = M([0.8, 0.16, 0.12], { emis: [0.85, 0.1, 0.05] });
  const blue = M([0.15, 0.3, 0.7], { emis: [0.08, 0.14, 0.38] });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.2, 16), red); body.position.y = -0.18; g.add(body);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.092, 0.06, 16), blue); top.position.y = -0.055; g.add(top);
  const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.075, 0.05, 16), blue); bot.position.y = -0.305; g.add(bot);
  const tas = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.12, 6), M([0.85, 0.2, 0.15])); tas.position.y = -0.39; g.add(tas);
  const str = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.05, 4), M(C.ink)); str.position.y = -0.01; g.add(str);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.5, 6), M([0.3, 0.2, 0.12]));
  pole.rotation.x = Math.PI / 2; pole.position.set(0, 0.015, -0.24);
  const holder = new THREE.Group(); holder.add(pole); scene.add(holder);
  return { g, holder, body, pole };
}

// ---------- walk ----------
const STEP = 1.0;   // seconds per full stride cycle (two steps); heel strikes at T = 10.0, 10.5, 11.0 ...
const SPEED = 1.1;
function walkPose(P, phase, amt) {
  const a = phase * Math.PI * 2;
  const th = (P.stride || 0.33) * amt;
  const [L, R] = P.legs;
  L.thigh.rotation.x = -th * Math.cos(a);
  R.thigh.rotation.x = th * Math.cos(a);
  const kL = 0.08 + 0.75 * Math.max(0, Math.sin(a - Math.PI));
  const kR = 0.08 + 0.75 * Math.max(0, Math.sin(a));
  L.knee.rotation.x = kL * amt + 0.04;
  R.knee.rotation.x = kR * amt + 0.04;
  L.ankle.rotation.x = -(L.thigh.rotation.x + L.knee.rotation.x) * 0.7;
  R.ankle.rotation.x = -(R.thigh.rotation.x + R.knee.rotation.x) * 0.7;
  P.hips.position.y = P.hipBase - 0.035 * amt + 0.035 * amt * Math.abs(Math.sin(a)) - 0.012 * (1 - amt);
  P.torso.rotation.y = 0.06 * amt * Math.cos(a);
  P.torso.rotation.x = 0.04 * amt;
  const [AL, AR] = P.arms;
  AL.sh.rotation.x = 0.32 * amt * Math.cos(a) ; AR.sh.rotation.x = -0.32 * amt * Math.cos(a);
  AL.sh.rotation.z = 0.08; AR.sh.rotation.z = -0.08;
  AL.el.rotation.x = -0.25; AR.el.rotation.x = -0.25;
}
// two-bone reach in the shoulder's sagittal plane: target (forward, down) from the shoulder
function reach(arm, fwd, dn, k) {
  const a = 0.28, b = 0.31;
  const d = clamp(Math.hypot(fwd, dn), 0.05, a + b - 0.01);
  const alpha = Math.atan2(fwd, dn);
  const beta = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const gam = Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1));
  const up = alpha - beta, el = Math.PI - gam;
  arm.sh.rotation.x = lerp(arm.sh.rotation.x, -up, k);
  arm.el.rotation.x = lerp(arm.el.rotation.x, -el, k);
  arm.sh.rotation.z = lerp(arm.sh.rotation.z, 0, k);
}

export function createPeople(scene) {
  const G = buildPerson(scene, 'G'); G.hipBase = 0.9;
  const J = buildPerson(scene, 'J'); J.hipBase = 0.86; J.stride = 0.36;
  const ox = buildOx(scene);
  const lan = buildLantern(scene);
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  const sparkSrc = [new THREE.Vector3(), new THREE.Vector3()];

  // Position of each character for a given trailer time and shot (shots 3/4/5 are elliptical in time).
  function layout(t, shot) {
    let gx, jx, gw = 0, jw = 0, gv = 0, jv = 0;
    if (shot <= 2) { gx = -25.6; jx = 25.6; }
    else if (shot === 3 || shot === 4) {
      gx = -24.8 + SPEED * (t - 10); jx = 24.8 - SPEED * (t - 12);
      gw = 1; jw = 1; gv = SPEED; jv = SPEED;
      if (shot === 3) { jx = 24.8; jw = 0; jv = 0; } else { gx = -24.8 + SPEED * 2 + SPEED * (t - 12); }
    } else {
      // shot 5 / 6: last two steps into the middle, stop at 15.0
      // constant pace for half a second, then a linear slow-down to a stop at 15.0
      const u = clamp(t - 14, 0, 1);
      const tau = Math.max(0, u - 0.5);
      gx = -1.275 + SPEED * Math.min(u, 0.5) + SPEED * tau - SPEED * tau * tau;
      jx = -gx;
      gw = 1 - smooth(14.45, 15.0, t); jw = gw;
      gv = u < 0.5 ? SPEED : SPEED * (1 - 2 * tau); jv = gv;
    }
    return { gx, jx, gw, jw, gv, jv };
  }

  function wind(t, shot) {
    // world airflow (wind)
    let k = 1.0;
    if (shot === 3) k = 0.9;
    if (shot === 4) k = 2.0 + 0.6 * Math.sin(t * 1.9) + 0.3 * Math.sin(t * 4.3);
    if (shot === 5) k = lerp(1.3, 0.22, smooth(15.1, 15.9, t)) + 0.1 * Math.sin(t * 2.0);
    if (shot === 6) k = lerp(0.3, 2.4, smooth(18.1, 18.8, t));
    return new THREE.Vector3(1.0, 0.18, 0.35).multiplyScalar(k);
  }

  function poseOne(P, x, walkAmt, faceSign, phase, t, shot) {
    P.root.position.set(x, groundY(x), 0);
    P.root.rotation.y = faceSign > 0 ? Math.PI / 2 : -Math.PI / 2;
    walkPose(P, phase, walkAmt);
    // slope of the arch: lean a touch into it
    const slope = (deckY(x + 0.05) - deckY(x - 0.05)) / 0.1 * faceSign;
    P.torso.rotation.x += 0.12 * clamp(slope, -0.4, 0.4);
    P.head.rotation.set(0, 0, 0);
  }

  function update(t, shot, camPos) {
    const L = layout(t, shot);
    const phase = (t - 10) / STEP;
    const show = t >= -1; // always present (out of frame in shot 1)
    G.root.visible = J.root.visible = show;
    poseOne(G, L.gx, L.gw, 1, phase, t, shot);
    poseOne(J, L.jx, L.jw, -1, phase, t, shot);
    // hand clasp (shot 5 from 15.0, held through shot 6)
    const clasp = shot >= 5 ? smooth(14.95, 15.75, t) : 0;
    if (clasp > 0) {
      for (const [P, dist] of [[G, 0.45], [J, 0.45]]) {
        const sh = P === G ? 0.5 : 0.54;
        const handY = 1.13 - P.hipBase; // torso-local height of the clasped hands
        reach(P.arms[0], dist, sh - handY, clasp);
        reach(P.arms[1], dist, sh - handY, clasp);
        P.arms[0].sh.rotation.y = lerp(0, 0.18, clasp); P.arms[1].sh.rotation.y = lerp(0, -0.18, clasp);
      }
      // quiet: heads bow toward each other, a breath
      const lean = smooth(15.6, 16.8, t);
      G.head.rotation.x = 0.16 * lean; J.head.rotation.x = 0.2 * lean;
      G.torso.rotation.x += 0.05 * lean; J.torso.rotation.x += 0.06 * lean;
      const br = 0.006 * Math.sin(t * 2.2);
      G.hips.position.y += br; J.hips.position.y += br * 0.8;
    } else { G.arms.forEach(a => (a.sh.rotation.y = 0)); J.arms.forEach(a => (a.sh.rotation.y = 0)); }
    // lantern: in Gyeonu's right hand while walking; set down on the deck in shots 5-6
    const right = G.arms[1];
    if (shot >= 5) {
      lan.holder.visible = false;
      const lx = -0.95, lz = 0.55;
      lan.g.position.set(lx, deckY(lx) + 0.5, lz);
      lan.g.rotation.set(0, 0, 0.02 * Math.sin(t * 1.3));
      // a small stand so it sits on the birds
      lan.pole.visible = false;
    } else {
      right.sh.rotation.x = -0.25 + 0.05 * Math.sin(phase * Math.PI * 2);
      right.el.rotation.x = -1.05;
      G.root.updateMatrixWorld(true);
      right.hand.getWorldPosition(tmp);
      lan.holder.visible = true; lan.pole.visible = true;
      lan.holder.position.copy(tmp);
      lan.holder.rotation.set(0, G.root.rotation.y + Math.PI, 0);
      // lantern hangs from the pole end, swinging with the step
      const fwd = new THREE.Vector3(1, 0, 0);
      const sw = 0.18 * Math.sin(phase * Math.PI * 4 - 0.9) * L.gw + 0.03 * Math.sin(t * 1.7);
      lan.g.position.copy(tmp).addScaledVector(fwd, 0.46).add(new THREE.Vector3(0, 0.03, 0));
      lan.g.rotation.set(0, 0, -sw);
    }
    // ox: idles at the west end, watching him go
    ox.root.position.set(-26.6, groundY(-26.6) - 0.06, -3.9);
    ox.root.rotation.y = Math.PI / 2 + 0.55;
    ox.neck.rotation.x = 0.18 + 0.12 * Math.sin(t * 0.6);
    ox.neck.rotation.y = 0.15 * Math.sin(t * 0.33);
    ox.tail.rotation.z = 0.35 * Math.sin(t * 2.1) ; ox.tail.rotation.x = 0.15;
    ox.body.scale.y = 1 + 0.01 * Math.sin(t * 1.4);

    // dissolve into light at the end (shot 6): figures become two stars
    const dis = shot === 6 ? smooth(18.4, 19.2, t) : 0;
    for (const m of allMats) m.uniforms.uDis.value = dis;
    for (const m of allMats) m.uniforms.uT.value = t;

    // skirt sway in Jiknyeo's local frame
    const w = wind(t, shot);
    const airJ = w.clone().add(new THREE.Vector3(L.jv, 0, 0)); // she walks -x: relative airflow +x
    const airG = w.clone().add(new THREE.Vector3(-L.gv, 0, 0));
    if (J.skirtMat) {
      const inv = new THREE.Matrix4().makeRotationY(-J.root.rotation.y);
      const wl = airJ.clone().applyMatrix4(inv).multiplyScalar(0.55);
      J.skirtMat.uniforms.uWindL.value.copy(wl);
      J.skirtMat.uniforms.uWalk.value = phase * Math.PI * 2 * L.jw;
    }
    // cloth strips
    G.root.updateMatrixWorld(true); J.root.updateMatrixWorld(true);
    const wAxisG = new THREE.Vector3(0, 0, 1), wAxisJ = new THREE.Vector3(0, 1, 0.3).normalize();
    for (const [P, air] of [[G, airG], [J, airJ]]) {
      for (const rb of P.ribbons) {
        tmp.set(...rb.at.p); rb.at.o.localToWorld(tmp);
        rb.r.update(tmp, air, rb.big ? wAxisJ : (P === G ? wAxisG : new THREE.Vector3(0, 0, 1)), t, rb.seed, rb.big ? 1.4 : 1.0);
      }
    }
    // lantern light
    lan.g.getWorldPosition(tmp2);
    U.uLanternPos.value.copy(tmp2).add(new THREE.Vector3(0, -0.18, 0));
    G.root.getWorldPosition(sparkSrc[0]); J.root.getWorldPosition(sparkSrc[1]);
  }
  return { G, J, ox, lan, update, layout, sparkSrc };
}
