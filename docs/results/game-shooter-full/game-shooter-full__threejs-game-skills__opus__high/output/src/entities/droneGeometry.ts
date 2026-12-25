import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

interface Part {
  geo: THREE.BufferGeometry;
  color: number;
  pos?: [number, number, number];
  rot?: [number, number, number];
  scale?: [number, number, number];
}

function bake(parts: Part[]): THREE.BufferGeometry {
  const baked: THREE.BufferGeometry[] = [];
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const c = new THREE.Color();
  for (const p of parts) {
    let g = p.geo.index ? p.geo.toNonIndexed() : p.geo.clone();
    g.deleteAttribute('uv');
    e.set(...(p.rot ?? [0, 0, 0]));
    q.setFromEuler(e);
    m.compose(
      new THREE.Vector3(...(p.pos ?? [0, 0, 0])),
      q,
      new THREE.Vector3(...(p.scale ?? [1, 1, 1])),
    );
    g.applyMatrix4(m);
    c.setHex(p.color, THREE.SRGBColorSpace);
    const n = g.attributes.position.count;
    const colors = new Float32Array(n * 3);
    for (let i = 0; i < n; i += 1) {
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    baked.push(g);
    if (g !== p.geo) p.geo.dispose();
    g = baked[baked.length - 1];
  }
  const merged = mergeGeometries(baked, false);
  if (!merged) throw new Error('Failed to merge drone geometry');
  for (const g of baked) g.dispose();
  return merged;
}

const HULL = 0x3a3d45;
const PLATE = 0x5b2234;
const DARK = 0x1c1d22;
const METAL = 0x70757f;

/** Rusher: forward-swept wedge with ram spike. Forward = +Z. */
export function rusherBody(): THREE.BufferGeometry {
  return bake([
    { geo: new THREE.OctahedronGeometry(0.5, 0), color: HULL, scale: [0.9, 0.45, 1.25] },
    { geo: new THREE.ConeGeometry(0.16, 0.7, 6), color: METAL, pos: [0, 0, 0.75], rot: [Math.PI / 2, 0, 0] },
    { geo: new THREE.BoxGeometry(1.3, 0.06, 0.34), color: PLATE, pos: [0, 0.02, -0.18], rot: [0, 0, 0] },
    { geo: new THREE.BoxGeometry(0.1, 0.3, 0.4), color: DARK, pos: [0.62, 0.06, -0.22] },
    { geo: new THREE.BoxGeometry(0.1, 0.3, 0.4), color: DARK, pos: [-0.62, 0.06, -0.22] },
    { geo: new THREE.CylinderGeometry(0.14, 0.2, 0.24, 8), color: DARK, pos: [0, 0, -0.58], rot: [Math.PI / 2, 0, 0] },
  ]);
}

export function rusherGlow(): THREE.BufferGeometry {
  return bake([
    { geo: new THREE.SphereGeometry(0.11, 8, 6), color: 0xffffff, pos: [0, 0.16, 0.36] },
    { geo: new THREE.CircleGeometry(0.15, 10), color: 0xffffff, pos: [0, 0, -0.71], rot: [0, Math.PI, 0] },
    { geo: new THREE.BoxGeometry(1.1, 0.03, 0.06), color: 0xffffff, pos: [0, 0.06, -0.02] },
  ]);
}

/** Sniper: tall spindle with a long rail barrel. */
export function sniperBody(): THREE.BufferGeometry {
  return bake([
    { geo: new THREE.CylinderGeometry(0.28, 0.36, 0.5, 8), color: HULL, pos: [0, 0, -0.05] },
    { geo: new THREE.SphereGeometry(0.3, 10, 8), color: PLATE, pos: [0, 0.28, -0.05], scale: [1, 0.6, 1] },
    { geo: new THREE.BoxGeometry(0.12, 0.12, 1.3), color: METAL, pos: [0, 0.12, 0.55] },
    { geo: new THREE.BoxGeometry(0.2, 0.2, 0.3), color: DARK, pos: [0, 0.12, 0.15] },
    { geo: new THREE.TorusGeometry(0.46, 0.05, 6, 20), color: DARK, rot: [Math.PI / 2, 0, 0], pos: [0, -0.05, -0.05] },
    { geo: new THREE.BoxGeometry(0.08, 0.5, 0.08), color: METAL, pos: [0.36, -0.2, -0.05] },
    { geo: new THREE.BoxGeometry(0.08, 0.5, 0.08), color: METAL, pos: [-0.36, -0.2, -0.05] },
  ]);
}

export function sniperGlow(): THREE.BufferGeometry {
  return bake([
    { geo: new THREE.SphereGeometry(0.09, 8, 6), color: 0xffffff, pos: [0, 0.12, 1.22] },
    { geo: new THREE.SphereGeometry(0.1, 8, 6), color: 0xffffff, pos: [0, 0.36, 0.12] },
    { geo: new THREE.TorusGeometry(0.46, 0.02, 4, 20), color: 0xffffff, rot: [Math.PI / 2, 0, 0], pos: [0, 0.0, -0.05] },
  ]);
}

/** Splitter: armoured sphere visibly made of two halves with a glowing seam. */
export function splitterBody(): THREE.BufferGeometry {
  return bake([
    { geo: new THREE.SphereGeometry(0.62, 14, 10, 0, Math.PI), color: HULL, pos: [0.06, 0, 0], rot: [0, 0, 0] },
    { geo: new THREE.SphereGeometry(0.62, 14, 10, Math.PI, Math.PI), color: PLATE, pos: [-0.06, 0, 0] },
    { geo: new THREE.BoxGeometry(0.3, 0.3, 0.3), color: DARK, pos: [0.72, 0, 0] },
    { geo: new THREE.BoxGeometry(0.3, 0.3, 0.3), color: DARK, pos: [-0.72, 0, 0] },
    { geo: new THREE.ConeGeometry(0.12, 0.4, 6), color: METAL, pos: [0, 0, 0.7], rot: [Math.PI / 2, 0, 0] },
  ]);
}

export function splitterGlow(): THREE.BufferGeometry {
  return bake([
    { geo: new THREE.BoxGeometry(0.08, 1.12, 1.12), color: 0xffffff },
    { geo: new THREE.SphereGeometry(0.12, 8, 6), color: 0xffffff, pos: [0.2, 0.3, 0.5] },
    { geo: new THREE.SphereGeometry(0.12, 8, 6), color: 0xffffff, pos: [-0.2, 0.3, 0.5] },
  ]);
}

/** Boss "관제 코어" parts. */
export function bossShellGeometry(): THREE.BufferGeometry {
  const parts: Part[] = [
    { geo: new THREE.TorusGeometry(1.05, 0.12, 8, 28), color: METAL, pos: [0, -0.45, 0], rot: [Math.PI / 2, 0, 0] },
    { geo: new THREE.CylinderGeometry(1.5, 1.7, 0.36, 24), color: HULL, pos: [0, -0.7, 0] },
    { geo: new THREE.CylinderGeometry(0.6, 1.0, 0.5, 16), color: METAL, pos: [0, -1.05, 0] },
  ];
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    parts.push({
      geo: new THREE.BoxGeometry(0.4, 0.4, 1.0),
      color: METAL,
      pos: [Math.sin(a) * 1.65, -0.5, Math.cos(a) * 1.65],
      rot: [0, a, 0],
    });
    parts.push({
      geo: new THREE.CylinderGeometry(0.16, 0.2, 0.5, 8),
      color: DARK,
      pos: [Math.sin(a) * 2.15, -0.5, Math.cos(a) * 2.15],
      rot: [Math.PI / 2, a, 0],
    });
  }
  return bake(parts);
}

export function bossPlateGeometry(): THREE.BufferGeometry {
  // one armour petal; instanced eight times around the core
  return bake([
    { geo: new THREE.BoxGeometry(0.9, 1.3, 0.16), color: PLATE },
    { geo: new THREE.BoxGeometry(0.7, 0.12, 0.2), color: METAL, pos: [0, 0.5, 0.04] },
    { geo: new THREE.BoxGeometry(0.7, 0.12, 0.2), color: METAL, pos: [0, -0.5, 0.04] },
  ]);
}
