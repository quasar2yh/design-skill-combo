import * as THREE from 'three';
import { PALETTE } from '../config';
import { buildFurGeometry } from './FoxFur';
import { BODY, BONES, COAT, HEAD, JOINTS, PARENT, TAIL, foreleg, hindleg, ruffLocks, tailLocks, w, type BoneName } from './FoxShape';
import { MeshBuilder, mixRgb, ramp, type Ring, type Vec3 } from './MeshBuilder';
import { shade } from './shading';
import { createFurTexture } from './textures';

export interface FoxModel {
  mesh: THREE.SkinnedMesh;
  bones: Record<BoneName, THREE.Bone>;
  uniforms: {
    /** 부딪힌 순간의 붉은 번쩍임 0~1 */
    uFlash: THREE.IUniform<number>;
    /** 달의 가호를 두른 정도 0~1 */
    uMoonAura: THREE.IUniform<number>;
    /** 꼬리 밝기 */
    uTail: THREE.IUniform<number>;
    /** 꺼져 가는 정도 0~1(게임 오버) */
    uFade: THREE.IUniform<number>;
  };
  dispose(): void;
}

/** 살갗과 털이 함께 쓰는 재질. 털은 껍질마다 털 다발의 가운데만 남기고 잘라 낸다. */
function createMaterial(uniforms: Record<string, THREE.IUniform>, fur: boolean): THREE.MeshLambertMaterial {
  return shade(new THREE.MeshLambertMaterial({ vertexColors: true, alphaTest: fur ? 0.5 : 0, alphaToCoverage: fur }), {
    key: fur ? 'fox-fur' : 'fox',
    rim: fur ? 0.95 : 1.15,
    rimMask: '1.0 - vFur',
    uniforms,
    vertexPars: `attribute float aFx;
      varying float vFur;
      varying float vEye;
      varying vec3 vRest;
      ${fur ? 'attribute vec2 aFurUv;\nattribute vec4 aComb;\nattribute float aShell;\nvarying vec2 vFurUv;\nvarying float vShell;' : ''}`,
    vertexMain: `vFur = max(aFx, 0.0);
      vEye = max(-aFx, 0.0);
      vRest = position;
      ${
        fur
          ? `vFurUv = aFurUv;
      vShell = aShell;
      transformed += objectNormal * aComb.w * aShell + aComb.xyz * aShell * aShell;
      // 꼬리털은 달리는 바람에 잘게 떨린다
      transformed.x += sin(uTime * 9.0 + position.z * 11.0 + position.y * 7.0) * 0.009 * aShell * vFur;`
          : ''
      }`,
    fragmentPars: `
      uniform float uFlash;
      uniform float uMoonAura;
      uniform float uTail;
      uniform float uFade;
      uniform vec3 uHurtColor;
      varying float vFur;
      varying float vEye;
      varying vec3 vRest;
      ${fur ? 'uniform sampler2D uFurMap;\nvarying vec2 vFurUv;\nvarying float vShell;' : ''}
      // 등의 초승달: 뒤에서 달리는 내내 보이는 수호 정령의 표식. 비스듬히 보이므로 앞뒤로 늘여 그린다.
      float crescent() {
        vec2 m = vec2(vRest.x, (vRest.z - 0.1) / 1.7);
        float outside = smoothstep(0.094, 0.088, length(m));
        float inside = smoothstep(0.073, 0.079, length(m + vec2(0.0, 0.037)));
        return outside * inside * smoothstep(0.64, 0.67, vRest.y);
      }`,
    fragmentColor: fur
      ? `vec3 tuft = texture2D(uFurMap, vFurUv).rgb;
      float mark = crescent();
      diffuseColor.a = tuft.r * (0.86 + 0.28 * tuft.b) - vShell + 0.5;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.74, 0.83, 1.0), mark);
      // 뿌리는 그늘지고 털끝은 밝다
      diffuseColor.rgb *= (0.84 + 0.32 * tuft.g) * mix(0.66, 1.14, vShell);
      float depth = mix(0.42, 1.16, vShell) * (0.82 + 0.36 * tuft.g);`
      : `float mark = crescent();
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.74, 0.83, 1.0), mark) * (vEye > 0.0 ? 1.0 : 0.72);
      float depth = 0.5;`,
    fragmentLight: `
      // 스스로 아주 약하게 빛나는 정령의 몸
      outgoingLight += diffuseColor.rgb * 0.05;
      // 꼬리: 밑동은 은은하고 끝으로 갈수록 반딧불처럼 빛난다
      float facing = saturate(dot(normal, normalize(vViewPosition)));
      float edge = 1.0 - facing;
      vec3 gold = vColor.rgb * vColor.rgb * 0.5 + vColor.rgb * uTail * (0.12 + vFur * vFur * (0.95 + 0.62 * vFur * vFur) * (0.4 + 0.6 * facing));
      outgoingLight = mix(outgoingLight, gold * depth, smoothstep(0.02, 0.35, vFur));
      outgoingLight += uMoonColor * vFur * edge * edge * 0.18 * depth;
      outgoingLight += vColor.rgb * vEye * 1.7;
      outgoingLight += uMoonColor * mark * 0.95 * depth;
      // 달의 가호: 온몸이 달빛으로 물든다
      outgoingLight += uMoonColor * uMoonAura * (0.12 + 1.2 * edge * edge);
      // 부딪힘: 붉은 번쩍임
      outgoingLight = mix(outgoingLight, uHurtColor * (0.75 + 1.15 * edge) * mix(1.0, depth, 0.5), uFlash);
      outgoingLight *= 1.0 - uFade;`,
  });
}

/** @param furDetail 털 껍질 수의 배율. 휴대폰에서는 줄인다. */
export function createFox(furDetail = 1): FoxModel {
  const geometry = buildGeometry();
  const furGeometry = buildFurGeometry(furDetail);
  const furMap = createFurTexture();
  const uniforms = {
    uFlash: { value: 0 },
    uMoonAura: { value: 0 },
    uTail: { value: 1 },
    uFade: { value: 0 },
  };
  const all = { ...uniforms, uHurtColor: { value: new THREE.Color(PALETTE.hurt) }, uFurMap: { value: furMap } };
  const material = createMaterial(all, false);
  const furMaterial = createMaterial(all, true);

  const bones = {} as Record<BoneName, THREE.Bone>;
  for (const name of BONES) {
    const bone = new THREE.Bone();
    bone.name = name;
    bones[name] = bone;
    const parent = PARENT[name];
    const p = JOINTS[name];
    if (parent) {
      const q = JOINTS[parent];
      bone.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
      bones[parent].add(bone);
    }
  }
  const mesh = new THREE.SkinnedMesh(geometry, material);
  mesh.add(bones.root);
  mesh.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(BONES.map((name) => bones[name])));
  mesh.castShadow = true;
  mesh.receiveShadow = false;
  mesh.frustumCulled = false;
  const fur = new THREE.SkinnedMesh(furGeometry, furMaterial);
  mesh.add(fur);
  mesh.updateMatrixWorld(true);
  fur.bind(mesh.skeleton, mesh.bindMatrix);
  fur.frustumCulled = false;

  return {
    mesh,
    bones,
    uniforms,
    dispose() {
      for (const part of [geometry, furGeometry, material, furMaterial, furMap]) part.dispose();
      mesh.skeleton.dispose();
    },
  };
}

function buildGeometry(): THREE.BufferGeometry {
  const b = new MeshBuilder();
  const skull = w('head', 1);
  for (const part of [BODY, HEAD, TAIL, ...ruffLocks(), ...tailLocks()]) b.loft(part.rings, part.options);
  b.blob({ center: [0, 0.846, -0.843], size: [0.024, 0.019, 0.018], detail: 1, noise: 0, color: () => COAT.nose, bones: skull });
  for (const s of [-1, 1]) {
    buildEye(b, s);
    buildEar(b, s);
    const [fore, hind] = [foreleg(s), hindleg(s)];
    b.loft(fore.rings, fore.options);
    b.loft(hind.rings, hind.options);
    b.blob({ center: [s * 0.1, 0.036, -0.248], size: [0.047, 0.036, 0.066], detail: 1, noise: 0.04, color: () => COAT.ink, bones: w(s < 0 ? 'pawL' : 'pawR', 1) });
    b.blob({ center: [s * 0.106, 0.036, 0.31], size: [0.047, 0.036, 0.066], detail: 1, noise: 0.04, color: () => COAT.ink, bones: w(s < 0 ? 'footL' : 'footR', 1) });
  }
  buildForeheadMark(b);
  return b.build({ extraName: 'aFx', skinned: true });
}

function buildEye(b: MeshBuilder, s: number): void {
  const skull = w('head', 1);
  const turn = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.12, s * -0.9, s * 0.42, 'YXZ'));
  const place = (size: Vec3, x: number, y: number, z: number): THREE.Matrix4 =>
    turn.clone().scale(new THREE.Vector3(...size)).setPosition(s * x, y, z);
  b.merge(new THREE.SphereGeometry(1, 12, 8), place([0.045, 0.026, 0.014], 0.107, 0.905, -0.606), COAT.ink, 0, skull);
  b.merge(new THREE.SphereGeometry(1, 10, 8), place([0.026, 0.0195, 0.014], 0.1105, 0.905, -0.6095), COAT.eye, -0.8, skull);
  b.merge(new THREE.SphereGeometry(1, 8, 6), place([0.0085, 0.017, 0.014], 0.1125, 0.905, -0.6125), COAT.nose, 0, skull);
}

/** 밑변이 넓은 세모 귀. 앞은 오목하고 어둡다. 뒤쪽 끝은 먹빛이되 가장자리 털이 밝아, 어두운 숲 앞에서도 귀 끝까지 읽힌다. */
function buildEar(b: MeshBuilder, s: number): void {
  const bones = w(s < 0 ? 'earL' : 'earR', 1);
  const rows = 7;
  const cols = 8;
  const height = 0.252;
  const lean = 0.27;
  const out: Vec3 = [s * Math.cos(lean), -Math.sin(lean), 0];
  const up: Vec3 = [s * Math.sin(lean), Math.cos(lean), 0.1];
  const base: Vec3 = [s * 0.103, 0.982, -0.5];
  const point = (u: number, t: number, front: boolean): Vec3 => {
    // u: 안쪽(-1) → 바깥쪽(+1)
    const half = 0.104 * (1 - Math.pow(t, 1.3)) + 0.002;
    const bowl = (1 - u * u) * 0.05 * (1 - t * 0.75);
    const depth = front ? bowl * 0.55 : bowl + 0.006;
    const swivel = u * -0.03 * (1 - t);
    return [
      base[0] + out[0] * u * half + up[0] * t * height,
      base[1] + out[1] * u * half + up[1] * t * height,
      base[2] + up[2] * t * height + depth - swivel,
    ];
  };
  for (const front of [true, false]) {
    const grid: number[][] = [];
    for (let j = 0; j <= rows; j += 1) {
      const t = j / rows;
      grid.push(
        Array.from({ length: cols + 1 }, (_, i) => {
          const u = (i / cols) * 2 - 1;
          const color = front
            ? mixRgb(mixRgb(COAT.inkSoft, COAT.belly, 0.12), COAT.belly, ramp(0.5, 0.95, Math.abs(u)) * ramp(1, 0.55, t))
            : mixRgb(mixRgb(COAT.flank, COAT.ink, ramp(0.36, 0.66, t)), COAT.belly, ramp(0.7, 1, Math.abs(u)) * 0.7);
          return b.vertex(point(u, t, front), color, [0, 0], 0, bones);
        }),
      );
    }
    const flip = front === s > 0;
    for (let j = 0; j < rows; j += 1) {
      for (let i = 0; i < cols; i += 1) {
        const [a, c, d, e] = [grid[j][i], grid[j][i + 1], grid[j + 1][i], grid[j + 1][i + 1]];
        if (flip) b.indices.push(a, d, c, c, d, e);
        else b.indices.push(a, c, d, c, e, d);
      }
    }
  }
}

/** 이마의 작은 초승달 */
function buildForeheadMark(b: MeshBuilder): void {
  const bones: Ring['bones'] = w('head', 1);
  const place = (x: number, v: number): Vec3 => [x, 1.007 + v * 0.55 - x * x * 3.4, -0.588 + v * 0.62 + x * x * 1.4];
  const steps = 18;
  const radius = 0.026;
  const outer: number[] = [];
  const inner: number[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const k = (i / steps) * 2 - 1;
    const a = k * Math.PI * 0.74;
    const thin = 0.011 * Math.pow(Math.cos((k * Math.PI) / 2), 0.7);
    outer.push(b.vertex(place(Math.sin(a) * radius, Math.cos(a) * radius), COAT.belly, [0, 0], -0.5, bones));
    inner.push(b.vertex(place(Math.sin(a) * (radius - thin), Math.cos(a) * (radius - thin)), COAT.belly, [0, 0], -0.5, bones));
  }
  for (let i = 0; i < steps; i += 1) {
    b.indices.push(outer[i], inner[i], outer[i + 1], outer[i + 1], inner[i], inner[i + 1]);
    b.indices.push(outer[i], outer[i + 1], inner[i], outer[i + 1], inner[i + 1], inner[i]);
  }
}
