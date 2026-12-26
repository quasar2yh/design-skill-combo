// Ballistic droplets / snow puffs, splash crowns and bonk stars — all evaluated from trailer time.
import * as THREE from 'three';
import { toon, part, rng, bump, win, clamp, easeOutBack } from './util.js';
import { HOLE, HOLE_R, WATER_Y } from './world.js';

const G = -7.5;

export function createFx(scene) {
  const fx = {};
  const MAX = 260;
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 9), toon('#ffffff'), MAX);
  drops.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  drops.castShadow = false; drops.frustumCulled = false;
  scene.add(drops);
  const particles = [];   // { t0, p0:Vector3, v:Vector3, s, life, col, water }
  const waterCol = new THREE.Color('#bfe9ff'), snowCol = new THREE.Color('#ffffff');
  for (let i = 0; i < MAX; i++) drops.setColorAt(i, waterCol);

  // emitters are registered after the choreography knows where things are
  fx.burst = ({ t0, origin, n, up = [2, 3.5], out = [0.6, 1.6], size = [0.035, 0.07], seed = 1, dir = null, spread = 0.5, dt = 0, snow = false, life = 1.6 }) => {
    const r = rng(seed);
    for (let i = 0; i < n && particles.length < MAX; i++) {
      const a = r() * Math.PI * 2, o = out[0] + r() * (out[1] - out[0]);
      const v = new THREE.Vector3(Math.cos(a) * o, up[0] + r() * (up[1] - up[0]), Math.sin(a) * o);
      if (dir) v.copy(dir).multiplyScalar(up[0] + r() * (up[1] - up[0])).add(new THREE.Vector3((r() - 0.5) * spread, (r() - 0.5) * spread, (r() - 0.5) * spread));
      const p0 = typeof origin === 'function' ? origin(t0 + i * dt) : origin.clone();
      particles.push({ t0: t0 + i * dt, p0, v, s: size[0] + r() * (size[1] - size[0]), life: life * (0.7 + r() * 0.3), snow });
    }
  };

  // splash crowns (rings of upward water spikes)
  const crowns = [];
  fx.crown = ({ t0, center, n, radius, height, dur = 0.55 }) => {
    const grp = new THREE.Group(); grp.position.copy(center); scene.add(grp);
    const spikes = [];
    const g = new THREE.SphereGeometry(1, 16, 12); g.scale(0.12, 0.5, 0.12); g.translate(0, 0.4, 0);
    const tip = new THREE.SphereGeometry(0.06, 12, 9);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const s = new THREE.Group();
      const cone = part(g, toon('#d8f3ff'), { shadow: false });
      const ball = part(tip, toon('#d8f3ff'), { shadow: false });
      s.add(cone, ball);
      s.position.set(Math.cos(a) * radius, 0, Math.sin(a) * radius);
      s.rotation.set(Math.sin(a) * 0.75, 0, -Math.cos(a) * 0.75);
      grp.add(s); spikes.push({ s, cone, ball, k: 0.75 + ((i * 37) % 10) / 20 });
    }
    // a central column
    const col = part(new THREE.CylinderGeometry(0.06, radius * 0.55, 1, 16, 1, true).translate(0, 0.5, 0), toon('#e8f8ff', { side: THREE.DoubleSide }), { shadow: false });
    grp.add(col);
    crowns.push({ grp, spikes, col, t0, height, dur });
  };

  // bonk stars
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? 0.045 : 0.1;
    if (i === 0) starShape.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); else starShape.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  const starGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1 });
  starGeo.center();
  const stars = [];
  for (let i = 0; i < 3; i++) { const s = part(starGeo, toon('#ffd84a', { emissive: '#4a3a00' }), { shadow: false }); s.visible = false; scene.add(s); stars.push(s); }

  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3();
  fx.update = (t, ctx) => {
    let k = 0;
    for (const d of particles) {
      const tau = t - d.t0;
      if (tau <= 0 || tau > d.life) continue;
      p.copy(d.p0).addScaledVector(d.v, tau); p.y += 0.5 * G * tau * tau;
      const inHole = Math.hypot(p.x - HOLE.x, p.z - HOLE.z) < HOLE_R;
      const floor = inHole ? WATER_Y : 0.0;
      if (p.y < floor && tau > 0.05) continue;
      const shrink = clamp((d.life - tau) / (d.life * 0.35));
      const stretch = 1 + Math.min(1.2, Math.abs(d.v.y + G * tau) * 0.12);
      sc.set(d.s * shrink, d.s * shrink * stretch, d.s * shrink);
      q.identity();
      m.compose(p, q, sc);
      drops.setMatrixAt(k, m);
      drops.setColorAt(k, d.snow ? snowCol : waterCol);
      k++;
    }
    drops.count = k;
    drops.instanceMatrix.needsUpdate = true;
    if (drops.instanceColor) drops.instanceColor.needsUpdate = true;

    for (const c of crowns) {
      const tau = t - c.t0, u = tau / c.dur;
      const on = u > 0 && u < 1;
      c.grp.visible = on;
      if (!on) continue;
      const hgt = Math.sin(Math.PI * Math.pow(u, 0.6)) * c.height;
      for (const s of c.spikes) {
        const hh = Math.max(0.01, hgt * s.k);
        s.cone.scale.set(1 - u * 0.6, hh, 1 - u * 0.6);
        s.ball.position.y = hh; s.ball.scale.setScalar(1 - u * 0.5);
      }
      c.col.scale.set(1 + u * 0.4, Math.max(0.01, hgt * 1.25), 1 + u * 0.4);
    }

    // stars orbit the head after the bonk
    const sOn = t > 15.66 && t < 16.75;
    for (let i = 0; i < 3; i++) {
      const s = stars[i];
      s.visible = sOn;
      if (!sOn) continue;
      const a = (t - 15.66) * 6.5 + (i / 3) * Math.PI * 2;
      const pop = easeOutBack(win(t, 15.66, 15.85)) * (1 - win(t, 16.5, 16.75));
      s.position.copy(ctx.headTop).add(new THREE.Vector3(Math.cos(a) * 0.42, 0.02 + Math.sin(a * 2) * 0.04, Math.sin(a) * 0.32));
      s.rotation.set(0.3, a * 1.5, Math.sin(a) * 0.3);
      s.scale.setScalar(Math.max(0.01, pop) * 1.1);
    }
  };
  return fx;
}
