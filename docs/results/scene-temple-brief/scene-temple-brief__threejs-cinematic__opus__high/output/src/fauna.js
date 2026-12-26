// Life and air: bats bursting out of the door, dust motes lit only inside the sunbeams,
// dust and stone chips falling when the vault shifts. All pure functions of T.
import * as THREE from 'three';
import { U, LAYOUT, GLSL_COMMON, patch, rng } from './shared.js';
import { camAt, BEATS } from './camera.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

export function buildFauna(scene) {
  const R = rng(99);
  const upd = [];

  // ------------------------------------------------------------------ bats
  const batMat = patch(new THREE.MeshStandardMaterial({ color: new THREE.Color(0.03, 0.025, 0.022), roughness: 0.8, side: THREE.DoubleSide }));
  const wingPts = [[0, 0.045], [-0.09, 0.07], [-0.23, 0.02], [-0.17, -0.02], [-0.13, -0.065], [-0.07, -0.035], [0, -0.06]];
  const wingGeo = (sx) => {
    const sh = new THREE.Shape(wingPts.map(p => new THREE.Vector2(p[0] * sx, p[1])));
    const g = new THREE.ShapeGeometry(sh); g.rotateX(Math.PI / 2); return g;
  };
  const wingL = wingGeo(1), wingR = wingGeo(-1);
  const bodyG = new THREE.SphereGeometry(0.04, 10, 8); bodyG.scale(0.8, 0.7, 1.8);
  const bats = [];
  for (let i = 0; i < 16; i++) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(bodyG, batMat);
    const wl = new THREE.Group(), wr = new THREE.Group();
    wl.add(new THREE.Mesh(wingL, batMat)); wr.add(new THREE.Mesh(wingR, batMat));
    g.add(body, wl, wr);
    const s = 0.9 + R() * 0.6; g.scale.setScalar(s);
    g.visible = false;
    scene.add(g);
    const t0 = BEATS.bats + i * 0.075 + R() * 0.12;
    const dur = 2.4 + R() * 0.6;
    const side = (i % 2 ? 1 : -1) * (0.5 + R());
    const tc = t0 + 1.0 + R() * 0.25;
    const cam = camAt(tc).pos;
    const pts = [
      V3((R() - 0.5) * 1.6, 5.0 + (R() - 0.5) * 1.2, -4.5 - R() * 3),
      V3((R() - 0.5) * 1.8, 5.2 + R() * 0.8, 0.9),
      V3((R() - 0.5) * 3.0, 5.4 + R() * 1.6, (cam.z + 1.8) * 0.5 + 1.2),
      V3(cam.x + side * (0.5 + R() * 0.9), cam.y + 0.25 + R() * 0.9, cam.z + 0.4),
      V3(cam.x + side * 5, cam.y + 3 + R() * 2, cam.z + 7),
    ];
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    bats.push({ g, wl, wr, t0, dur, curve, ph: R() * 6.3, f: 9 + R() * 3 });
  }
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  upd.push((T) => {
    for (const b of bats) {
      const u = (T - b.t0) / b.dur;
      if (u < 0 || u > 1) { b.g.visible = false; continue; }
      b.g.visible = true;
      const uu = Math.min(1, u * (0.85 + 0.3 * u));
      b.curve.getPoint(uu, tmp);
      b.curve.getPoint(Math.min(1, uu + 0.01), tmp2);
      b.g.position.copy(tmp);
      b.g.lookAt(tmp2);
      const flap = Math.sin(T * b.f * 6.283 + b.ph);
      b.wl.rotation.z = flap * 0.95;
      b.wr.rotation.z = -flap * 0.95;
      b.g.rotateZ(Math.sin(T * 3 + b.ph) * 0.35);
    }
  });

  // ------------------------------------------------------------------ motes (lit only in beams)
  const moteMat = (count, boxes, sizeK, brightK, custom = null) => {
    const pos = custom ? custom.pos : new Float32Array(count * 3), seed = custom ? custom.seed : new Float32Array(count);
    for (let i = 0; !custom && i < count; i++) {
      const b = boxes[Math.floor(R() * boxes.length)];
      pos[i * 3] = b[0] + R() * (b[1] - b[0]); pos[i * 3 + 1] = b[2] + R() * (b[3] - b[2]); pos[i * 3 + 2] = b[4] + R() * (b[5] - b[4]);
      seed[i] = R();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    const m = new THREE.ShaderMaterial({
      uniforms: Object.assign({}, U, { uPix: { value: 1080 }, uSize: { value: sizeK }, uBright: { value: brightK }, uFall: { value: 0 }, uFallT: { value: 0 } }),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: GLSL_COMMON + `
        attribute float aSeed; uniform float uPix, uSize, uBright, uFall, uFallT;
        varying float vB; varying float vA;
        void main(){
          vec3 p = position;
          float s = aSeed*6.2832;
          if (uFall > 0.5) {
            // falling dust: emitted after the rumble, accelerating down
            float tau = uFallT - aSeed*aSeed*2.6;
            p.y -= tau > 0.0 ? 0.9*tau + 2.4*tau*tau : 0.0;
            p.x += sin(s*3.0 + tau*2.0)*0.04*max(tau, 0.0);
            p.z += cos(s*5.0 + tau*1.7)*0.04*max(tau, 0.0);
            vA = (tau > 0.0 && p.y > ${LAYOUT.floorC.toFixed(2)}) ? 1.0 : 0.0;
          } else {
            p += vec3(sin(uT*0.21 + s)*0.25, sin(uT*0.13 + s*1.7)*0.18 - uT*0.012, cos(uT*0.17 + s*2.3)*0.25);
            vA = 1.0;
          }
          float vis = sunVis(p);
          vec4 mv = modelViewMatrix*vec4(p, 1.0);
          gl_Position = projectionMatrix*mv;
          float d = -mv.z;
          float px = uSize*(0.6 + aSeed)*uPix/max(d, 0.05);
          vA *= smoothstep(0.25, 1.2, px)*smoothstep(0.6, 2.0, d);
          gl_PointSize = clamp(px, 1.2, 9.0*uPix/1080.0);
          vec3 v = normalize(p - cameraPosition);
          float ph = 0.35 + 1.6*pow(max(dot(v, uSunDir), 0.0), 4.0);
          vB = uBright*(vis*ph + (uFall > 0.5 ? 0.04 : 0.012));
        }`,
      fragmentShader: `varying float vB; varying float vA;
        void main(){ vec2 q = gl_PointCoord*2.0 - 1.0; float r = dot(q, q); if (r > 1.0) discard;
          float a = exp(-r*3.0)*vA; gl_FragColor = vec4(vec3(1.0, 0.86, 0.66)*vB*a, 1.0); }`,
    });
    const pts = new THREE.Points(g, m);
    pts.frustumCulled = false;
    scene.add(pts);
    return m;
  };
  const motes = [
    moteMat(4000, [[-1.45, 1.45, 3.7, 8.0, -20.5, 0.4]], 0.010, 2.2),
    moteMat(6000, [[-7.5, 7.5, 0.7, 9.0, -38.8, -21.2], [-2.5, 1.5, 2.5, 9.0, -36.5, -28.0]], 0.012, 2.0),
    moteMat(3500, [[-7, 7, 0.3, 10, -1, 32]], 0.012, 0.6),
  ];
  // the crack the sand runs from: placed so the stream crosses the beam of gap 3 at eye height
  const gz = LAYOUT.gaps[2] + 1.6;
  const fall = (() => {
    const count = 2600, pos = new Float32Array(count * 3), seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (R() - 0.5) * 0.3; pos[i * 3 + 1] = LAYOUT.capY + 0.05 + R() * 0.3; pos[i * 3 + 2] = gz + (R() - 0.5) * 0.3;
      seed[i] = R();
    }
    const m = moteMat(count, null, 0.008, 6.0, { pos, seed });
    m.uniforms.uFall.value = 1;
    return m;
  })();
  // stone chips falling from the gap
  const chipMat = patch(new THREE.MeshStandardMaterial({ color: new THREE.Color(0.11, 0.1, 0.085), roughness: 0.95 }));
  const chips = [];
  for (let i = 0; i < 4; i++) {
    const s = 0.02 + R() * 0.03;
    const m = new THREE.Mesh(new THREE.BoxGeometry(s, s * 0.7, s * 1.2), chipMat);
    m.castShadow = true;
    scene.add(m);
    chips.push({ m, x: (R() - 0.5) * 0.3, z: gz + (R() - 0.5) * 0.3, t0: BEATS.rumble + 0.05 + R() * 0.5, vx: (R() - 0.5) * 0.4, vz: (R() - 0.5) * 0.4, s, spin: V3(R() * 9, R() * 9, R() * 9) });
  }
  upd.push((T, pix) => {
    for (const m of motes) { m.uniforms.uPix.value = pix; }
    fall.uniforms.uPix.value = pix;
    fall.uniforms.uFallT.value = Math.max(0, T - BEATS.rumble - 0.08);
    for (const c of chips) {
      const tau = T - c.t0;
      if (tau < 0) { c.m.position.set(c.x, LAYOUT.capY + 0.2, c.z); c.m.visible = false; continue; }
      c.m.visible = true;
      const yFree = LAYOUT.capY + 0.1 - 4.9 * tau * tau;
      const floor = LAYOUT.floorC + c.s * 0.35;
      const tHit = Math.sqrt((LAYOUT.capY + 0.1 - floor) / 4.9);
      let y = yFree, x = c.x, z = c.z, k = Math.min(tau, tHit);
      if (tau > tHit) {   // one small bounce, then rest
        const tb = tau - tHit, vb = 9.8 * tHit * 0.18;
        y = floor + Math.max(0, vb * tb - 4.9 * tb * tb);
        k = tHit + Math.min(tb, 2 * vb / 9.8) * 0.6;
      }
      c.m.position.set(x + c.vx * k, y, z + c.vz * k);
      c.m.rotation.set(c.spin.x * k, c.spin.y * k, c.spin.z * k);
    }
  });

  return (T, pix) => { for (const f of upd) f(T, pix); };
}
