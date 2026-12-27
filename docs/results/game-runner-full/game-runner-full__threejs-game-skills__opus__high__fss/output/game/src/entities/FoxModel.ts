// Authored geometry for the hero fox: lofted cross-sections (custom
// BufferGeometry) with baked fur colour zones, plus small decal parts.
import * as THREE from 'three';
import { SURF, paint } from '../world/materials';

export interface LoftSection {
  z: number;
  y: number;
  rx: number;
  ry: number;
  x?: number;
}

export type ColorFn = (p: THREE.Vector3, up: number, out: THREE.Color) => void;

const catmull = (p0: number, p1: number, p2: number, p3: number, t: number) =>
  0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);

/**
 * Sweep elliptical cross-sections along +z (smoothly interpolated), cap both
 * ends, bake per-vertex colour from `color(position, cosθ)`. `tuft` adds fur
 * clump bumps to the silhouette.
 */
export function loft(input: LoftSection[], radial: number, color: ColorFn, surf: number, tuft = 0, sub = 3): THREE.BufferGeometry {
  const sections = [...input].sort((a, b) => a.z - b.z);
  const rings: LoftSection[] = [];
  for (let i = 0; i < sections.length - 1; i += 1) {
    const s0 = sections[Math.max(0, i - 1)];
    const s1 = sections[i];
    const s2 = sections[i + 1];
    const s3 = sections[Math.min(sections.length - 1, i + 2)];
    for (let k = 0; k < sub; k += 1) {
      const t = k / sub;
      rings.push({
        z: catmull(s0.z, s1.z, s2.z, s3.z, t),
        y: catmull(s0.y, s1.y, s2.y, s3.y, t),
        x: catmull(s0.x ?? 0, s1.x ?? 0, s2.x ?? 0, s3.x ?? 0, t),
        rx: Math.max(0.002, catmull(s0.rx, s1.rx, s2.rx, s3.rx, t)),
        ry: Math.max(0.002, catmull(s0.ry, s1.ry, s2.ry, s3.ry, t)),
      });
    }
  }
  rings.push(sections[sections.length - 1]);

  const positions: number[] = [];
  const colors: number[] = [];
  const p = new THREE.Vector3();
  const c = new THREE.Color();
  rings.forEach((ring, i) => {
    for (let j = 0; j < radial; j += 1) {
      const a = (j / radial) * Math.PI * 2;
      const bump = 1 + tuft * Math.sin(a * 5 + i * 0.45) * (0.6 + 0.4 * Math.sin(a * 3 - i * 0.3));
      p.set((ring.x ?? 0) + Math.sin(a) * ring.rx * bump, ring.y + Math.cos(a) * ring.ry * bump, ring.z);
      positions.push(p.x, p.y, p.z);
      color(p, Math.cos(a), c);
      colors.push(c.r, c.g, c.b);
    }
  });
  const capStart = positions.length / 3;
  for (const ring of [rings[0], rings[rings.length - 1]]) {
    p.set(ring.x ?? 0, ring.y, ring.z);
    positions.push(p.x, p.y, p.z);
    color(p, 0, c);
    colors.push(c.r, c.g, c.b);
  }
  const index: number[] = [];
  for (let i = 0; i < rings.length - 1; i += 1) {
    for (let j = 0; j < radial; j += 1) {
      const a = i * radial + j;
      const b = i * radial + ((j + 1) % radial);
      const cIdx = (i + 1) * radial + j;
      const d = (i + 1) * radial + ((j + 1) % radial);
      index.push(a, cIdx, b, b, cIdx, d);
    }
  }
  const last = (rings.length - 1) * radial;
  for (let j = 0; j < radial; j += 1) {
    index.push(capStart, j, (j + 1) % radial);
    index.push(capStart + 1, last + ((j + 1) % radial), last + j);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  g.setAttribute('aSurf', new THREE.Float32BufferAttribute(new Array(positions.length / 3).fill(surf), 1));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

// Fur palette (sRGB hex → linear THREE.Color)
const FUR = new THREE.Color('#d8652a');
const FUR_DEEP = new THREE.Color('#a9431b');
const FUR_LIGHT = new THREE.Color('#e88b45');
const CREAM = new THREE.Color('#f2e6d0');
const SOCK = new THREE.Color('#231813');
const NOSE = new THREE.Color('#15100d');

const sstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export interface FoxGeometries {
  torso: THREE.BufferGeometry;
  neck: THREE.BufferGeometry;
  head: THREE.BufferGeometry;
  cheek: THREE.BufferGeometry;
  ear: THREE.BufferGeometry;
  earInner: THREE.BufferGeometry;
  frontLeg: THREE.BufferGeometry;
  hindLeg: THREE.BufferGeometry;
  tail: THREE.BufferGeometry[];
  tailTip: THREE.BufferGeometry;
  eye: THREE.BufferGeometry;
  crescent: THREE.BufferGeometry;
  swirl: THREE.BufferGeometry;
  spine: THREE.BufferGeometry;
}

/** All lengths in body-local metres (fox faces −z, body origin 0.52 m up). */
export function buildFoxGeometries(): FoxGeometries {
  const torso = loft(
    [
      { z: -0.5, y: 0.1, rx: 0.1, ry: 0.12 },
      { z: -0.4, y: 0.03, rx: 0.175, ry: 0.215 },
      { z: -0.2, y: 0.0, rx: 0.2, ry: 0.22 },
      { z: 0.06, y: 0.01, rx: 0.18, ry: 0.185 },
      { z: 0.28, y: 0.03, rx: 0.205, ry: 0.195 },
      { z: 0.45, y: 0.06, rx: 0.15, ry: 0.145 },
      { z: 0.55, y: 0.08, rx: 0.05, ry: 0.05 },
    ],
    16,
    (p, up, out) => {
      // Deep orange saddle along the spine, cream belly and chest bib.
      out.copy(FUR).lerp(FUR_DEEP, sstep(0.55, 0.95, up) * sstep(-0.35, -0.05, p.z));
      const belly = sstep(-0.05, -0.55, up);
      const bib = sstep(-0.22, -0.42, p.z) * sstep(0.45, -0.1, up);
      out.lerp(CREAM, Math.max(belly, bib));
    },
    SURF.fur,
    0.025,
  );
  const neck = loft(
    [
      { z: -0.36, y: 0.04, rx: 0.16, ry: 0.18 },
      { z: -0.47, y: 0.16, rx: 0.135, ry: 0.15 },
      { z: -0.55, y: 0.28, rx: 0.11, ry: 0.12 },
    ],
    14,
    (_p, up, out) => out.copy(FUR).lerp(CREAM, sstep(-0.1, -0.6, up)),
    SURF.fur,
    0.04,
  );
  const head = loft(
    [
      { z: 0.12, y: 0.03, rx: 0.1, ry: 0.1 },
      { z: 0.04, y: 0.02, rx: 0.17, ry: 0.15 },
      { z: -0.06, y: 0.0, rx: 0.16, ry: 0.135 },
      { z: -0.15, y: -0.04, rx: 0.105, ry: 0.085 },
      { z: -0.25, y: -0.06, rx: 0.068, ry: 0.058 },
      { z: -0.33, y: -0.07, rx: 0.04, ry: 0.036 },
      { z: -0.37, y: -0.07, rx: 0.012, ry: 0.012 },
    ],
    14,
    (p, up, out) => {
      out.copy(FUR).lerp(FUR_LIGHT, sstep(0.2, -0.3, p.z) * 0.6);
      // White muzzle + cheeks below the eye line, black nose tip.
      const muzzle = sstep(0.25, -0.25, up) * sstep(0.08, -0.04, p.z);
      out.lerp(CREAM, muzzle);
      out.lerp(NOSE, sstep(-0.31, -0.345, p.z));
    },
    SURF.fur,
  );
  // Cheek ruff: swept-back cream tufts that widen the head silhouette.
  const cheekParts: THREE.BufferGeometry[] = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 2; i += 1) {
      const tuft = new THREE.ConeGeometry(0.055 - i * 0.012, 0.1 - i * 0.02, 5);
      tuft.rotateZ(side * (Math.PI / 2 + 0.55 + i * 0.35)).rotateY(side * 0.9).translate(side * (0.145 + i * 0.01), -0.06 - i * 0.035, 0.05 + i * 0.03);
      cheekParts.push(paint(tuft, '#e6d3b6', 0.05, i + 3, SURF.fur));
    }
  }
  const cheek = mergeNonIndexed(cheekParts);
  // Ears: flattened four-sided pyramids, black tips, cream inner face.
  const ear = loft(
    [
      { z: 0, y: 0, rx: 0.085, ry: 0.035 },
      { z: 0.12, y: 0.0, rx: 0.06, ry: 0.026 },
      { z: 0.22, y: 0.0, rx: 0.018, ry: 0.01 },
      { z: 0.25, y: 0.0, rx: 0.004, ry: 0.004 },
    ],
    6,
    (p, _up, out) => out.copy(FUR_DEEP).lerp(SOCK, sstep(0.12, 0.19, p.z)),
    SURF.fur,
  ).rotateX(-Math.PI / 2);
  const earInner = loft(
    [
      { z: 0.01, y: 0, rx: 0.055, ry: 0.012 },
      { z: 0.1, y: 0, rx: 0.035, ry: 0.01 },
      { z: 0.17, y: 0, rx: 0.006, ry: 0.004 },
    ],
    6,
    (_p, _up, out) => out.copy(CREAM),
    SURF.fur,
  )
    .rotateX(-Math.PI / 2)
    .translate(0, 0, -0.022);
  // Legs: built along +z then stood up (z → −y). Section y = fore/aft offset.
  const legColor: ColorFn = (p, _up, out) => out.copy(FUR).lerp(SOCK, sstep(-0.2, -0.27, p.y));
  const frontLeg = loft(
    [
      { z: -0.02, y: 0, rx: 0.08, ry: 0.09 },
      { z: 0.12, y: 0.0, rx: 0.062, ry: 0.07 },
      { z: 0.25, y: 0.012, rx: 0.044, ry: 0.048 },
      { z: 0.37, y: 0.0, rx: 0.037, ry: 0.04 },
      { z: 0.43, y: -0.03, rx: 0.046, ry: 0.052 },
      { z: 0.465, y: -0.04, rx: 0.016, ry: 0.02 },
    ],
    8,
    () => undefined,
    SURF.fur,
  );
  const hindLeg = loft(
    [
      { z: -0.03, y: -0.01, rx: 0.095, ry: 0.11 },
      { z: 0.11, y: 0.03, rx: 0.075, ry: 0.085 },
      { z: 0.24, y: 0.075, rx: 0.045, ry: 0.05 },
      { z: 0.36, y: 0.025, rx: 0.037, ry: 0.04 },
      { z: 0.43, y: -0.025, rx: 0.046, ry: 0.052 },
      { z: 0.465, y: -0.035, rx: 0.016, ry: 0.02 },
    ],
    8,
    () => undefined,
    SURF.fur,
  );
  for (const leg of [frontLeg, hindLeg]) {
    leg.rotateX(Math.PI / 2); // z → −y (down), section y → +z
    recolor(leg, legColor);
  }
  // Brush tail in four nested segments (the animation bends between them).
  const tailSpecs: Array<[number, number, number, number]> = [
    // len, r0, rMid, r1
    [0.22, 0.065, 0.1, 0.115],
    [0.26, 0.115, 0.165, 0.17],
    [0.25, 0.17, 0.19, 0.15],
    [0.22, 0.15, 0.11, 0.01],
  ];
  const tail = tailSpecs.map(([len, r0, rm, r1], i) =>
    loft(
      [
        { z: -0.08, y: 0, rx: r0 * 0.88, ry: r0 * 0.84 },
        { z: len * 0.5, y: 0, rx: rm, ry: rm * 0.92 },
        { z: len + 0.02, y: 0, rx: Math.max(r1, 0.01), ry: Math.max(r1, 0.01) * 0.92 },
        ...(i === 3 ? [{ z: len + 0.06, y: 0, rx: 0.004, ry: 0.004 }] : []),
      ],
      12,
      (p, up, out) => {
        out.copy(FUR).lerp(FUR_DEEP, sstep(0.3, 0.9, up) * (i < 2 ? 0.6 : 0.35));
        if (i === 3) out.lerp(CREAM, sstep(0.02, 0.1, p.z));
      },
      SURF.fur,
      0.07,
      4,
    ),
  );
  // Glowing spirit tip: a slightly larger shell over the last third of the tail.
  const tailTip = loft(
    [
      { z: 0.09, y: 0, rx: 0.135, ry: 0.125 },
      { z: 0.17, y: 0, rx: 0.1, ry: 0.093 },
      { z: 0.25, y: 0, rx: 0.035, ry: 0.033 },
      { z: 0.285, y: 0, rx: 0.004, ry: 0.004 },
    ],
    12,
    (_p, _up, out) => out.set(1, 1, 1),
    SURF.plain,
    0.06,
    4,
  );
  const eye = new THREE.SphereGeometry(1, 10, 6);
  // Spirit markings (glowing moon-white decals visible from the chase camera).
  const crescent = new THREE.TorusGeometry(0.05, 0.011, 4, 14, Math.PI * 1.2).rotateZ(-Math.PI * 0.1);
  const swirl = new THREE.TorusGeometry(0.07, 0.009, 4, 16, Math.PI * 1.35);
  const spine = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.2, -0.3),
      new THREE.Vector3(0, 0.215, -0.1),
      new THREE.Vector3(0, 0.2, 0.12),
      new THREE.Vector3(0, 0.215, 0.32),
    ]),
    12,
    0.008,
    4,
    false,
  );
  return { torso, neck, head, cheek, ear, earInner, frontLeg, hindLeg, tail, tailTip, eye, crescent, swirl, spine };
}

function recolor(g: THREE.BufferGeometry, color: ColorFn): void {
  const pos = g.getAttribute('position') as THREE.BufferAttribute;
  const col = g.getAttribute('color') as THREE.BufferAttribute;
  const p = new THREE.Vector3();
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i += 1) {
    p.fromBufferAttribute(pos, i);
    color(p, 0, c);
    col.setXYZ(i, c.r, c.g, c.b);
  }
}

function mergeNonIndexed(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  let total = 0;
  for (const part of parts) total += part.getAttribute('position').count;
  const out = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'color', 'aSurf']) {
    const size = parts[0].getAttribute(name).itemSize;
    const arr = new Float32Array(total * size);
    let offset = 0;
    for (const part of parts) {
      const a = part.getAttribute(name).array as Float32Array;
      arr.set(a, offset);
      offset += a.length;
    }
    out.setAttribute(name, new THREE.BufferAttribute(arr, size));
  }
  return out;
}
