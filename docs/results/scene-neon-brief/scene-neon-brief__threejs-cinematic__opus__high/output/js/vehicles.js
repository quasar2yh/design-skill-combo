// Flying vehicles (deterministic paths in trailer time T), the hero patrol craft with a searchlight, distant traffic.
import * as THREE from 'three';
import { std, basic, U, rng } from './util.js';

function craftGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-2.6, 0.12); s.lineTo(-2.55, 0.5); s.lineTo(-1.5, 0.66);
  s.quadraticCurveTo(-0.7, 1.14, 0.45, 1.1); s.lineTo(1.25, 0.74); s.lineTo(2.55, 0.42);
  s.lineTo(2.7, 0.16); s.lineTo(2.25, -0.12); s.lineTo(-2.3, -0.12); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 1.9, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.1, bevelSegments: 2, curveSegments: 8 });
  g.translate(0, 0, -0.95);
  return g;
}
function glassGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-1.35, 0.7); s.quadraticCurveTo(-0.7, 1.12, 0.42, 1.08); s.lineTo(1.12, 0.76); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 1.7, bevelEnabled: false });
  g.translate(0, 0.02, -0.85);
  return g;
}

export function makeCraft(opt = {}) {
  const grp = new THREE.Group();
  const inner = new THREE.Group(); grp.add(inner);
  inner.rotation.y = Math.PI / 2; // shape points along +x -> craft faces -z
  const hull = new THREE.Mesh(craftGeometry(), std({ color: opt.hull || 0x2a2d33, roughness: 0.32, metalness: 0.65 }, 'hull'));
  inner.add(hull);
  const glass = new THREE.Mesh(glassGeometry(), std({ color: 0x05070a, roughness: 0.05, metalness: 0.2, emissive: new THREE.Color(opt.cabin || 0x0a3040), emissiveIntensity: 0.6 }, 'glass'));
  glass.scale.set(1, 1, 1.03); inner.add(glass);
  const thr = std({ color: 0x141518, roughness: 0.4, metalness: 0.7 }, 'dark');
  const glowCol = (opt.thrust || new THREE.Color(3.2, 1.3, 0.45)).clone().multiplyScalar(0.6);
  const glow = basic({ color: glowCol }, 'signb');
  const pods = [];
  for (const px of [-1.7, 1.6]) for (const pz of [-1.2, 1.2]) {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.34, 18), thr);
    pod.position.set(px, -0.12, pz); inner.add(pod);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.22, 18), glow);
    disc.rotation.x = Math.PI / 2; disc.position.set(px, -0.30, pz); inner.add(disc); pods.push(disc);
  }
  const head = basic({ color: new THREE.Color(16, 15, 13) }, 'signb');
  const tail = basic({ color: new THREE.Color(9, 0.5, 0.4) }, 'signb');
  const hb = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 1.5), head); hb.position.set(2.72, 0.3, 0); inner.add(hb);
  const tb = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 1.8), tail); tb.position.set(-2.64, 0.4, 0); inner.add(tb);
  const belly = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.03, 0.08), basic({ color: opt.belly || new THREE.Color(0.2, 2.4, 3.2) }, 'signb'));
  belly.position.set(0.2, -0.13, 0); inner.add(belly);
  const navR = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), basic({ color: new THREE.Color(8, 0.3, 0.2) }, 'signb'));
  navR.position.set(-0.4, 0.1, -1.05); inner.add(navR);
  const navG = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), basic({ color: new THREE.Color(0.3, 8, 1) }, 'signb'));
  navG.position.set(-0.4, 0.1, 1.05); inner.add(navG);
  const out = { grp, navR, navG, bar: null };
  if (opt.police) {
    const bR = basic({ color: new THREE.Color(10, 0.4, 0.5) }, 'signb'), bB = basic({ color: new THREE.Color(0.4, 1.5, 12) }, 'signb');
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.5), bR); r.position.set(-0.75, 1.0, -0.32); inner.add(r);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.5), bB); b.position.set(-0.75, 1.0, 0.32); inner.add(b);
    out.bar = { r, b, bR, bB };
  }
  grp.scale.setScalar(opt.scale || 1);
  return out;
}

export class Vehicles {
  constructor(scene, world) {
    this.scene = scene;
    // hero patrol craft
    this.hero = makeCraft({ police: true, scale: 1.0 });
    scene.add(this.hero.grp);
    this.spot = new THREE.SpotLight(0xdfe9ff, 0, 0, 0.2, 0.55, 2);
    this.spotTarget = new THREE.Object3D(); scene.add(this.spotTarget); this.spot.target = this.spotTarget;
    scene.add(this.spot);
    this.heroLight = { pos: new THREE.Vector3(), col: [1, 0.2, 0.2], power: 0, f: 1, flick: null, tag: 'hero' };
    this.heroGlow = { pos: new THREE.Vector3(), col: [1.0, 0.45, 0.16], power: 0, f: 1, flick: null, tag: 'heroGlow' };
    world.emitters.push(this.heroLight, this.heroGlow);
    // other craft
    this.others = [
      { c: makeCraft({ scale: 1.0, thrust: new THREE.Color(0.6, 2.0, 3.6), cabin: 0x402010, hull: 0x3a3022 }), path: (T) => [-42 + 26 * (T - 0.8), 5.5, -117.5, 1] },
      { c: makeCraft({ scale: 1.3, thrust: new THREE.Color(0.6, 2.0, 3.6) }), path: (T) => [-70 + 36 * (T - 5.0), 64, -32, 1] },
      { c: makeCraft({ scale: 1.6, thrust: new THREE.Color(3.0, 1.2, 0.4), belly: new THREE.Color(3.0, 0.3, 1.6) }), path: (T) => [-80 + 30 * (T - 15.0), 25, -101, 1] },
      { c: makeCraft({ scale: 1.2, thrust: new THREE.Color(0.6, 2.0, 3.6) }), path: (T) => [60 - 22 * (T - 13.0), 46, -88, -1] },
    ];
    for (const o of this.others) scene.add(o.c.grp);
    this.traffic = this.makeTraffic(scene);
  }

  makeTraffic(scene) {
    const R = rng(31);
    const lanes = [];
    // low hover traffic in the cross street, seen through the end of the alley
    for (let i = 0; i < 4; i++) lanes.push({ o: [0, 2.6 + i * 1.6, -113.5 - i * 2.5], d: [1, 0, 0], L: 200, v: (i % 2 ? -1 : 1) * (16 + R() * 10), n: 6 });
    // sky lanes across the view
    for (let i = 0; i < 16; i++) lanes.push({ o: [0, 45 + R() * 170, -150 - R() * 380], d: [1, 0, 0], L: 900, v: (R() < 0.5 ? -1 : 1) * (25 + R() * 40), n: 22 });
    // lanes receding into the distance
    for (let i = 0; i < 8; i++) lanes.push({ o: [(R() < 0.5 ? -1 : 1) * (40 + R() * 120), 60 + R() * 140, -400], d: [0, 0, 1], L: 700, v: (R() < 0.5 ? -1 : 1) * (30 + R() * 30), n: 20 });
    const pos = [], a1 = [], a2 = [];
    for (const l of lanes) for (let k = 0; k < l.n; k++) {
      pos.push(l.o[0], l.o[1] + (R() - 0.5) * 2, l.o[2] + (R() - 0.5) * 4);
      a1.push(l.d[0], l.d[2], l.L, l.v * (0.85 + R() * 0.3));
      a2.push(R() * l.L, Math.floor(R() * 4), R(), 0);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aL', new THREE.Float32BufferAttribute(a1, 4));
    g.setAttribute('aI', new THREE.Float32BufferAttribute(a2, 4));
    const m = new THREE.ShaderMaterial({
      uniforms: { uT: U.uT, uPx: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */`
        attribute vec4 aL; attribute vec4 aI; uniform float uT; uniform float uPx;
        varying vec3 vC; varying float vA;
        void main(){
          float s = mod(aI.x + aL.w*uT, aL.z) - aL.z*0.5;
          vec3 p = position + vec3(aL.x, 0.0, aL.y)*s;
          vec4 mv = viewMatrix*vec4(p,1.0);
          float d = -mv.z;
          gl_PointSize = clamp(uPx*260.0/d, 1.6*uPx, 9.0*uPx);
          vec3 c = aI.y < 1.0 ? vec3(1.0,0.95,0.85) : (aI.y < 2.0 ? vec3(1.0,0.15,0.1) : (aI.y < 3.0 ? vec3(1.0,0.55,0.15) : vec3(0.4,0.8,1.0)));
          float blink = aI.y > 2.5 ? 0.6 + 0.4*step(0.5, fract(uT*1.3 + aI.z)) : 1.0;
          vC = c * blink * (2.0 + 6.0*aI.z) * exp(-d*0.0028);
          vA = 1.0;
          gl_Position = projectionMatrix*mv;
        }`,
      fragmentShader: /* glsl */`
        varying vec3 vC; varying float vA;
        void main(){ vec2 q = gl_PointCoord - 0.5; float r = length(q); float a = smoothstep(0.5, 0.0, r); a *= a; gl_FragColor = vec4(vC*a, 1.0); }`,
    });
    const pts = new THREE.Points(g, m); pts.frustumCulled = false; scene.add(pts);
    return { pts, mat: m };
  }

  heroState(T) {
    const z = -22 - 17 * (T - 7.6);
    return new THREE.Vector3(0.3 + 0.35 * Math.sin(T * 0.6), 19.5 + 0.3 * Math.sin(T * 1.3), z);
  }

  update(T, pxScale) {
    // hero
    const h = this.hero, p = this.heroState(T);
    h.grp.position.copy(p);
    h.grp.rotation.set(-0.05, 0, 0.04 * Math.sin(T * 0.6 + 1.0));
    const blinkA = Math.floor(T * 3.2) % 2 === 0;
    const pulse = 0.5 + 0.5 * Math.sin(T * 20.0);
    h.bar.bR.color.setRGB(blinkA ? 10 : 0.3, 0.3, 0.3);
    h.bar.bB.color.setRGB(0.2, 0.6, blinkA ? 0.4 : 12);
    const active = T > 4.2 && T < 11.5;
    this.heroLight.pos.copy(p).add(new THREE.Vector3(0, 1.2, 0.5));
    this.heroLight.col = blinkA ? [1, 0.08, 0.1] : [0.1, 0.3, 1];
    this.heroLight.power = active ? 22 * (0.6 + 0.4 * pulse) : 0;
    this.heroGlow.pos.copy(p).add(new THREE.Vector3(0, -0.8, 0));
    this.heroGlow.power = active ? 14 : 0;
    // searchlight
    const sp = p.clone().add(new THREE.Vector3(0, -0.25, -2.0));
    const dir = new THREE.Vector3(Math.sin(T * 0.85) * 0.42, -1, -0.55 + 0.25 * Math.sin(T * 0.5)).normalize();
    this.spot.position.copy(sp);
    this.spotTarget.position.copy(sp).addScaledVector(dir, 10);
    this.spot.intensity = active ? 3800 : 0;
    U.uSpotP.value.copy(sp); U.uSpotD.value.copy(dir);
    U.uSpotC.value.set(0.87, 0.91, 1.0).multiplyScalar(active ? 3800 : 0);
    U.uSpotCos.value.set(Math.cos(0.2), Math.cos(0.2 * (1 - 0.55)));
    // the others
    for (const o of this.others) {
      const [x, y, z, dirx] = o.path(T);
      o.c.grp.position.set(x, y + 0.2 * Math.sin(T + x * 0.1), z);
      o.c.grp.rotation.set(0, dirx > 0 ? -Math.PI / 2 : Math.PI / 2, 0.06 * dirx);
      o.c.grp.visible = Math.abs(x) < 160;
    }
    for (const c of [h, ...this.others.map((o) => o.c)]) {
      const on = (Math.floor(T * 1.5) % 2) === 0 && (T * 1.5 % 1) < 0.25;
      c.navR.visible = on; c.navG.visible = on;
    }
    this.traffic.mat.uniforms.uPx.value = pxScale;
  }
}
