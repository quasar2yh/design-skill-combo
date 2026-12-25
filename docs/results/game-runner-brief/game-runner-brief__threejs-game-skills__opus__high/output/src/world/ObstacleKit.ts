import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createSeededRandom } from '../utils/random';
import { createBarkTexture, createRingsTexture } from './textures';

export type ObstacleKind = 'thorn' | 'log' | 'logFull' | 'high';

/** Collision volume in obstacle-local space (x relative to obstacle origin). */
export type ObstacleShape = { halfX: number; minY: number; maxY: number; halfZ: number };

export const SHAPES: Record<ObstacleKind, ObstacleShape> = {
  thorn: { halfX: 0.92, minY: 0, maxY: 1.7, halfZ: 0.6 },
  log: { halfX: 1.0, minY: 0, maxY: 0.78, halfZ: 0.42 },
  logFull: { halfX: 3.9, minY: 0, maxY: 0.78, halfZ: 0.42 },
  high: { halfX: 4.5, minY: 1.1, maxY: 2.1, halfZ: 0.45 },
};

function colored(geo: THREE.BufferGeometry, color: THREE.Color): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.deleteAttribute('uv');
  const count = g.getAttribute('position').count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) colors.set([color.r, color.g, color.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return g;
}

/** Authored procedural templates for every obstacle; instances are cheap clones. */
export class ObstacleKit {
  private readonly templates: Record<ObstacleKind, THREE.Group>;

  constructor() {
    const bark = createBarkTexture();
    bark.repeat.set(3, 1);
    const rings = createRingsTexture();
    const barkMat = new THREE.MeshStandardMaterial({ map: bark, color: '#b8a89c', roughness: 0.9 });
    const ringMat = new THREE.MeshStandardMaterial({ map: rings, roughness: 0.8, color: '#d8d0cc' });
    const vcMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, flatShading: true });
    const thornMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.55,
      flatShading: true,
      emissive: new THREE.Color('#7a2cff'),
      emissiveIntensity: 0.35,
    });
    const berryMat = new THREE.MeshStandardMaterial({
      color: '#ff3d7a',
      emissive: new THREE.Color('#ff2a6a'),
      emissiveIntensity: 2.2,
      roughness: 0.4,
    });

    this.templates = {
      thorn: this.buildThorn(vcMat, thornMat, berryMat),
      log: this.buildLog(2.0, barkMat, ringMat, vcMat, 5),
      logFull: this.buildLog(7.8, barkMat, ringMat, vcMat, 9),
      high: this.buildHighTree(barkMat, ringMat, vcMat),
    };
  }

  create(kind: ObstacleKind): THREE.Group {
    const g = this.templates[kind].clone();
    g.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    return g;
  }

  private buildThorn(vcMat: THREE.Material, thornMat: THREE.Material, berryMat: THREE.Material): THREE.Group {
    const rng = createSeededRandom(5);
    const group = new THREE.Group();
    const blobs: THREE.BufferGeometry[] = [];
    const spikes: THREE.BufferGeometry[] = [];
    const centers: Array<[THREE.Vector3, number]> = [];
    const c = new THREE.Color();
    for (let i = 0; i < 8; i++) {
      const r = 0.42 + rng() * 0.3;
      const x = (rng() - 0.5) * 1.3;
      const y = 0.35 + rng() * 0.75;
      const z = (rng() - 0.5) * 0.6;
      const geo = new THREE.IcosahedronGeometry(r, 1);
      geo.scale(1, 0.85 + rng() * 0.3, 0.9);
      geo.translate(x, y, z);
      c.setHSL(0.78 + rng() * 0.08, 0.28, 0.1 + rng() * 0.07);
      blobs.push(colored(geo, c));
      centers.push([new THREE.Vector3(x, y, z), r]);
    }
    // Thorns: thin cones pointing outward from blob surfaces
    const up = new THREE.Vector3(0, 1, 0);
    const q = new THREE.Quaternion();
    const m = new THREE.Matrix4();
    for (let i = 0; i < 70; i++) {
      const [center, r] = centers[i % centers.length];
      const dir = new THREE.Vector3(rng() - 0.5, rng() - 0.25, rng() - 0.5).normalize();
      const len = 0.22 + rng() * 0.26;
      const cone = new THREE.ConeGeometry(0.035, len, 4);
      cone.translate(0, len / 2, 0);
      q.setFromUnitVectors(up, dir);
      m.compose(center.clone().addScaledVector(dir, r * 0.85), q, new THREE.Vector3(1, 1, 1));
      cone.applyMatrix4(m);
      c.setHSL(0.75, 0.25, 0.6 + rng() * 0.2);
      spikes.push(colored(cone, c));
    }
    // Twisting vine stalks rising above the bush
    for (let i = 0; i < 5; i++) {
      const pts: THREE.Vector3[] = [];
      const bx = (rng() - 0.5) * 1.2;
      const bz = (rng() - 0.5) * 0.5;
      for (let k = 0; k < 5; k++) {
        pts.push(new THREE.Vector3(bx + Math.sin(k * 1.3 + i) * 0.15, 0.6 + k * 0.26, bz + Math.cos(k * 1.1 + i) * 0.12));
      }
      const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.035, 4);
      c.setHSL(0.8, 0.3, 0.16);
      blobs.push(colored(tube, c));
    }
    const blobMesh = new THREE.Mesh(mergeGeometries(blobs), vcMat);
    const spikeMesh = new THREE.Mesh(mergeGeometries(spikes), thornMat);
    group.add(blobMesh, spikeMesh);

    const berries: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 9; i++) {
      const [center, r] = centers[i % centers.length];
      const dir = new THREE.Vector3(rng() - 0.5, rng() * 0.6, 0.4 + rng() * 0.6).normalize();
      const b = new THREE.SphereGeometry(0.05 + rng() * 0.03, 6, 4);
      b.translate(center.x + dir.x * r, center.y + dir.y * r, center.z + dir.z * r);
      berries.push(b);
    }
    const berryMesh = new THREE.Mesh(mergeGeometries(berries), berryMat);
    berryMesh.castShadow = false;
    group.add(berryMesh);
    return group;
  }

  private buildLog(
    length: number,
    barkMat: THREE.Material,
    ringMat: THREE.Material,
    vcMat: THREE.Material,
    seed: number,
  ): THREE.Group {
    const rng = createSeededRandom(seed);
    const group = new THREE.Group();
    const radius = 0.39;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.05, length, 14, 1, true), barkMat);
    trunk.rotation.z = Math.PI / 2;
    trunk.position.y = radius;
    group.add(trunk);
    for (const side of [-1, 1]) {
      const cap = new THREE.Mesh(new THREE.CircleGeometry(radius, 14), ringMat);
      cap.rotation.y = (side * Math.PI) / 2;
      cap.position.set((side * length) / 2, radius, 0);
      group.add(cap);
    }
    const extras: THREE.BufferGeometry[] = [];
    const c = new THREE.Color();
    // Moss blankets on top
    for (let i = 0; i < Math.round(length * 1.6); i++) {
      const geo = new THREE.IcosahedronGeometry(0.16 + rng() * 0.14, 0);
      geo.scale(1.6, 0.45, 1.1);
      geo.translate((rng() - 0.5) * (length - 0.4), radius * 2 - 0.04, (rng() - 0.5) * 0.35);
      c.setHSL(0.27 + rng() * 0.08, 0.45, 0.2 + rng() * 0.08);
      extras.push(colored(geo, c));
    }
    // Branch stubs
    for (let i = 0; i < Math.max(1, Math.round(length / 2.5)); i++) {
      const stub = new THREE.CylinderGeometry(0.05, 0.09, 0.45, 5);
      stub.rotateX(-0.9 - rng() * 0.4);
      stub.translate((rng() - 0.5) * (length - 0.6), radius * 1.5, -0.3);
      c.setHSL(0.07, 0.2, 0.22);
      extras.push(colored(stub, c));
    }
    // Pale shelf fungi on the front face (catch the moonlight)
    for (let i = 0; i < Math.round(length * 1.2); i++) {
      const f = new THREE.CylinderGeometry(0.1 + rng() * 0.06, 0.12 + rng() * 0.06, 0.04, 8, 1, false, 0, Math.PI);
      f.rotateY(Math.PI / 2);
      f.translate((rng() - 0.5) * (length - 0.4), 0.2 + rng() * 0.4, radius - 0.02);
      c.setHSL(0.1, 0.25, 0.62 + rng() * 0.15);
      extras.push(colored(f, c));
    }
    group.add(new THREE.Mesh(mergeGeometries(extras), vcMat));
    return group;
  }

  private buildHighTree(barkMat: THREE.Material, ringMat: THREE.Material, vcMat: THREE.Material): THREE.Group {
    const rng = createSeededRandom(41);
    const group = new THREE.Group();
    const length = 11;
    const radius = 0.48;
    const centerY = 1.6;
    const tilt = 0.02;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.85, radius * 1.1, length, 16, 1, true), barkMat);
    trunk.rotation.z = Math.PI / 2 + tilt;
    trunk.position.y = centerY;
    group.add(trunk);
    const cap = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.85, 14), ringMat);
    cap.rotation.y = -Math.PI / 2;
    cap.rotation.x = tilt;
    cap.position.set(-length / 2, centerY + Math.sin(tilt) * (length / 2), 0);
    group.add(cap);

    const parts: THREE.BufferGeometry[] = [];
    const c = new THREE.Color();
    // Support boulder (left) and splintered stump (right)
    const rock = new THREE.DodecahedronGeometry(1.1, 0);
    rock.scale(1, 0.95, 0.9);
    rock.translate(-4.7, 0.75, 0);
    c.setHSL(0.62, 0.08, 0.36);
    parts.push(colored(rock, c));
    const stump = new THREE.CylinderGeometry(0.55, 0.7, 2.2, 9);
    stump.translate(4.9, 1.1, 0);
    c.setHSL(0.07, 0.2, 0.25);
    parts.push(colored(stump, c));
    for (let i = 0; i < 7; i++) {
      const sp = new THREE.ConeGeometry(0.12 + rng() * 0.08, 0.6 + rng() * 0.6, 4);
      const a = (i / 7) * Math.PI * 2;
      sp.translate(4.9 + Math.cos(a) * 0.45, 2.4 + rng() * 0.2, Math.sin(a) * 0.45);
      c.setHSL(0.08, 0.25, 0.4 + rng() * 0.15);
      parts.push(colored(sp, c));
    }
    // Moss + hanging lichen strands (stay above 1.15 m so the slide gap reads clearly)
    for (let i = 0; i < 18; i++) {
      const x = (rng() - 0.5) * (length - 2.5);
      const topY = centerY + x * Math.tan(-tilt) * -1;
      const geo = new THREE.IcosahedronGeometry(0.18 + rng() * 0.14, 0);
      geo.scale(1.7, 0.5, 1.2);
      geo.translate(x, topY + radius - 0.06, (rng() - 0.5) * 0.4);
      c.setHSL(0.26 + rng() * 0.08, 0.45, 0.2 + rng() * 0.08);
      parts.push(colored(geo, c));
    }
    for (let i = 0; i < 14; i++) {
      const x = (rng() - 0.5) * (length - 2.5);
      const len = 0.12 + rng() * 0.18;
      const strand = new THREE.ConeGeometry(0.06, len, 4);
      strand.rotateX(Math.PI);
      strand.translate(x, centerY - radius - len / 2 + 0.06, 0.18 - rng() * 0.36);
      c.setHSL(0.32, 0.3, 0.45 + rng() * 0.15);
      parts.push(colored(strand, c));
    }
    // A broken branch reaching upward
    const branch = new THREE.CylinderGeometry(0.08, 0.16, 1.8, 6);
    branch.rotateZ(-0.6);
    branch.translate(-1.6, centerY + 1.0, -0.1);
    c.setHSL(0.07, 0.2, 0.28);
    parts.push(colored(branch, c));
    group.add(new THREE.Mesh(mergeGeometries(parts), vcMat));
    return group;
  }
}
