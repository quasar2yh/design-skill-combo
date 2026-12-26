// A plump cartoon fish (head along local +x) with a smug eyelid and a flapping tail.
import * as THREE from 'three';
import { toon, part, ellipsoid } from './util.js';

export function createFish() {
  const root = new THREE.Group();       // position + yaw
  const spin = new THREE.Group(); root.add(spin);   // flips / rolls
  const squash = new THREE.Group(); spin.add(squash);

  // body with a baked back→belly colour gradient
  const g = ellipsoid(0.3, 0.155, 0.095, 36, 24);
  const pos = g.attributes.position, col = new Float32Array(pos.count * 3);
  const back = new THREE.Color('#2f86e0'), mid = new THREE.Color('#5fc4ff'), bel = new THREE.Color('#f3fbff');
  const stripe = new THREE.Color('#ffb340');
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 0.155, x = pos.getX(i) / 0.3;
    if (y > 0.1) c.copy(mid).lerp(back, Math.min(1, (y - 0.1) / 0.6)); else c.copy(bel).lerp(mid, Math.max(0, (y + 0.45) / 0.55));
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const body = part(g, toon('#ffffff', { vertexColors: true })); squash.add(body);

  // tail
  const tailShape = new THREE.Shape();
  tailShape.moveTo(0, 0); tailShape.lineTo(-0.2, 0.15); tailShape.quadraticCurveTo(-0.15, 0, -0.2, -0.15); tailShape.lineTo(0, 0);
  const tailGeo = new THREE.ExtrudeGeometry(tailShape, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 8 });
  tailGeo.translate(0, 0, -0.01);
  const finMat = toon('#ff9d2f');
  const tail = new THREE.Group(); tail.position.set(-0.26, 0, 0); squash.add(tail);
  tail.add(part(tailGeo, finMat));
  // dorsal fin
  const dShape = new THREE.Shape();
  dShape.moveTo(-0.12, 0); dShape.quadraticCurveTo(-0.06, 0.13, 0.08, 0.02); dShape.lineTo(-0.12, 0);
  const dGeo = new THREE.ExtrudeGeometry(dShape, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1 });
  dGeo.translate(0, 0.12, -0.006);
  squash.add(part(dGeo, finMat));
  // side fins
  const fins = [];
  for (const s of [-1, 1]) {
    const f = new THREE.Group(); f.position.set(0.06, -0.07, 0.07 * s); squash.add(f);
    const m = part(ellipsoid(0.065, 0.016, 0.03), finMat); m.position.set(-0.05, -0.01, 0.02 * s); m.rotation.set(0.5 * s, 0.4 * s, -0.5); f.add(m);
    fins.push({ f, s });
  }
  // eyes with lids
  const lids = [], pupils = [];
  for (const s of [-1, 1]) {
    const eg = new THREE.Group(); eg.position.set(0.15, 0.04, 0.07 * s); squash.add(eg);
    eg.add(part(new THREE.SphereGeometry(0.052, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffffff' })));
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), toon('#141a2c'));
    p.position.set(0.012, 0, 0.034 * s); eg.add(p); pupils.push({ p, s });
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 6), new THREE.MeshBasicMaterial({ color: '#fff' }));
    hl.position.set(0.012, 0.012, 0.024 * s); p.add(hl);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.058, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon('#2f86e0'));
    eg.add(lid); lids.push({ lid, s });
  }
  // lips
  const lip = part(new THREE.TorusGeometry(0.03, 0.014, 8, 16), toon('#ff7f9b'));
  lip.position.set(0.295, -0.025, 0); lip.rotation.y = Math.PI / 2; squash.add(lip);

  function apply(F) {
    root.visible = F.visible !== false;
    root.position.set(F.x, F.y, F.z);
    root.rotation.set(0, F.yaw, 0);
    spin.rotation.set(F.roll, 0, F.pitch, 'XYZ');   // roll about the body axis, pitch = nose up/down flip
    const sq = F.sq; squash.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    tail.rotation.y = F.tail;
    for (const f of fins) f.f.rotation.x = F.fin * f.s;
    // lid = 0 open (hemisphere tucked into the body), 0.5 half-lidded (smug), 1 closed
    for (const l of lids) l.lid.rotation.set(l.s * (F.lid - 0.5) * Math.PI, 0, 0);
    for (const p of pupils) { p.p.position.x = 0.012 + F.look * 0.02; p.p.position.y = F.lookY * 0.02; }
  }
  return { root, apply };
}

export function baseFish() {
  return { visible: true, x: 0, y: 0.155, z: 0, yaw: 0, roll: 0, pitch: 0, sq: 1, tail: 0, fin: 0, lid: 0.35, look: 0, lookY: 0 };
}
