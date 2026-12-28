/** 여우 정령: 몸, 털, 꼬리를 한데 묶고 게임 상태에 맞춰 움직인다. */
import * as THREE from 'three';
import { clamp, damp } from '../../core/math.js';
import { env, patchMaterial } from '../env.js';
import { SHADOW_LAYER } from '../forest.js';
import { EYE, MARK, buildBody, buildFur } from './anatomy.js';
import { FoxRig } from './rig.js';
import { Tails } from './tails.js';

const VERT_HEAD = /* glsl */ `
attribute vec4 aFur;
#ifdef SHELL
attribute float aShell;
#endif
varying vec3 vRest;
varying vec3 vRestN;
varying float vShell;
varying float vFur;
`;

// 털은 뿌리에서 곧게 나와 끝에서 몸을 따라 눕는다.
const VERT_BODY = /* glsl */ `
vRest = position;
vRestN = normal;
vFur = aFur.w;
vShell = 0.0;
#ifdef SHELL
  vShell = aShell;
  float wave = texture2D(uNoise, position.zy * 1.1 + vec2(uTime * 0.7, 0.0)).r - 0.4;
  transformed += aFur.w * (normal * aShell * (1.0 - 0.42 * aShell) + aFur.xyz * aShell * aShell * (0.72 + 0.5 * wave));
#endif
`;

const FRAG_HEAD = /* glsl */ `
varying vec3 vRest;
varying vec3 vRestN;
varying float vShell;
varying float vFur;
uniform float uSpirit;
uniform float uDissolve;
uniform float uGhost;
uniform float uPulse;
float gEye;
float gMark;
float gEdge;
float gEar;
float gToe;

// 털 한 올 한 올의 높이. 등뼈와 다리의 축을 따라 빗질한 좌표에서 길쭉한 무늬를 읽는다.
float comb(float across, float along) {
  return texture2D(uNoise, vec2(across * 4.3, along * 0.5)).a * 0.62 + texture2D(uNoise, vec2(across * 1.3 + 0.37, along * 0.21)).a * 0.38;
}
float strandAt(vec3 r, float ax) {
  float spine = mix(0.77, 1.06, smoothstep(-0.36, -0.74, r.z));
  float torso = comb(atan(ax, r.y - spine) * 0.15, r.z + r.y * 0.25);
  float limb = smoothstep(0.62, 0.46, r.y);
  float ear = smoothstep(1.19, 1.22, r.y);
  if (limb + ear < 0.01) return torso;
  float axis = r.z < 0.0 ? -0.36 + 0.13 * (r.y - 0.2) : 0.4 - 0.55 * max(r.y - 0.27, 0.0);
  float leg = comb(abs(atan(r.z - axis, ax - 0.1)) * 0.05 + 0.2, r.y);
  return mix(torso, mix(leg, comb(ax, r.y), ear), max(limb, ear));
}
`;

const glVec = (v) => `vec3(${v.map((n) => n.toFixed(4)).join(', ')})`;

const COLOR = /* glsl */ `
{
  vec3 r = vRest;
  float ax = abs(r.x);
  vec4 cloud = texture2D(uNoise, r.zy * vec2(0.55, 0.8) + ax * 0.4);
  float dissolve = texture2D(uNoise, r.zy * 1.35 + ax).r * 0.6 + texture2D(uNoise, r.xy * 2.9 + r.z).g * 0.4;
  if (dissolve < uDissolve * 1.15 - 0.08) discard;
  gEdge = uDissolve > 0.0 ? smoothstep(0.1, 0.0, dissolve - (uDissolve * 1.15 - 0.08)) : 0.0;
  if (uGhost > 0.0 && fract(dot(floor(gl_FragCoord.xy), vec2(0.5, 0.25))) < uGhost * 0.5) discard;

  #ifdef SHELL
  {
    // 층이 올라갈수록 높이 솟은 털만 남아 끝이 가늘어진다.
    float strand = strandAt(r, ax);
    float cut = mix(0.38, 0.62, vShell);
    diffuseColor.a = smoothstep(cut - 0.03, cut + 0.03, strand);
    diffuseColor.a *= smoothstep(0.0, 0.3, abs(dot(normalize(vNormal), normalize(vViewPosition))) + (1.0 - vShell) * 0.3);
    if (diffuseColor.a < 0.02) discard;
  }
  #endif

  // 여우 무늬: 등·이마·콧등은 은빛, 볼·가슴·배는 흰빛, 다리는 짙은 버선
  float ragged = 0.05 * (cloud.r - 0.5) + 0.03 * (cloud.g - 0.5);
  float muzzle = smoothstep(-0.68, -0.8, r.z);
  float line = mix(mix(0.80, 0.98, smoothstep(-0.4, -0.7, r.z)), 1.03 + 0.05 * smoothstep(-1.08, -0.86, r.z), muzzle);
  float dorsal = max(smoothstep(line - 0.035, line + 0.045, r.y + ragged), smoothstep(0.62, 0.5, r.y + ragged));
  float legs = smoothstep(0.45, 0.2, r.y + ragged);
  vec3 coat = mix(vec3(0.86, 0.85, 0.82), vec3(0.42, 0.47, 0.55), dorsal * (0.82 + 0.18 * cloud.b));
  coat = mix(coat, vec3(0.13, 0.17, 0.24), legs * 0.9);

  // 귀: 바깥은 끝이 짙고, 안쪽은 여우불이 비친다.
  float onEar = smoothstep(1.17, 1.21, r.y);
  coat = mix(coat, vec3(0.13, 0.16, 0.23), onEar * smoothstep(1.27, 1.42, r.y));
  gEar = 0.0;
  if (vFur < -0.5) {
    // 귓속: 가장자리에서 안쪽으로 성긴 털이 자란다.
    float h = (r.y - 1.16) / 0.265;
    float c = (ax - 0.09 - 0.086 * h) / (0.114 * (1.0 - h * h) + 0.01);
    float tuft = smoothstep(0.42, 0.62, comb(ax * 1.3, r.y * 1.6) + 0.34 * c * c - 0.3 * h);
    gEar = (1.0 - h) * (1.0 - tuft);
    coat = mix(mix(vec3(0.20, 0.23, 0.32), vec3(0.10, 0.12, 0.19), h), vec3(0.74, 0.76, 0.78), tuft * (1.0 - 0.7 * h));
  }

  // 코, 입, 눈은 몸 좌표에 직접 그린다.
  float nose = smoothstep(0.03, 0.024, length((r - vec3(0.0, 1.021, -1.1)) * vec3(0.95, 1.15, 1.0)));
  float mouth = smoothstep(0.0045, 0.0, abs(r.y - 0.991 - 0.05 * (r.z + 1.0) - 0.9 * max(r.z + 0.93, 0.0))) * step(r.z, -0.9);
  vec3 e = vec3(ax, r.yz) - ${glVec(EYE)};
  vec2 eye = vec2(dot(e, vec3(0.742, 0.341, 0.578)), dot(e, vec3(-0.302, 0.937, -0.167)));
  float span = 1.0 - (eye.x / 0.036) * (eye.x / 0.036);
  float open = (eye.y > 0.0 ? 0.0185 : 0.0115) * span - abs(eye.y);
  float front = step(length(e), 0.075) * step(r.z, -0.83);
  // 눈꼬리가 귀 쪽으로 치켜 올라간 눈매
  float wing = 0.0075 * smoothstep(0.078, 0.02, eye.x) - abs(eye.y - 0.10 * max(eye.x - 0.02, 0.0)) ;
  float liner = max(smoothstep(-0.0075, -0.004, open) * step(abs(eye.x), 0.042), smoothstep(-0.001, 0.002, wing) * step(0.02, eye.x)) * front;
  float pupil = smoothstep(0.0, 0.003, 0.0065 - abs(eye.x + 0.002) - 0.02 * abs(eye.y));
  gEye = smoothstep(0.0, 0.003, open) * front * (1.0 - pupil);
  coat = mix(coat, vec3(0.012, 0.016, 0.026), max(max(nose, liner), mouth * 0.85));

  // 이마의 초승달
  vec3 k = r - ${glVec(MARK)};
  vec2 m = vec2(k.x, k.y * 0.88 - k.z * 0.76);
  gMark = smoothstep(0.0025, 0.0, length(m) - 0.027) * smoothstep(-0.0015, 0.0015, length(m - vec2(0.0, 0.0165)) - 0.0295) * step(length(k), 0.05) * step(-0.5, vFur);

  // 발가락 사이의 골
  float aside = abs(ax - (r.z < 0.0 ? 0.1 : 0.108));
  gToe = smoothstep(0.0042, 0.0008, min(aside, abs(aside - 0.0235))) * smoothstep(0.06, 0.04, r.y) * smoothstep(-0.012, -0.028, r.z < 0.0 ? r.z + 0.405 : r.z - 0.36);
  coat *= 1.0 - 0.7 * gToe;

  float rootShade = mix(0.38, 1.0, vShell);
  #ifndef SHELL
    // 껍질이 끝나는 발목 아래에도 짧은 털결을 그려 버선 자국이 남지 않게 한다.
    float nap = step(-0.5, vFur) * smoothstep(0.5, 0.3, r.y);
    rootShade = mix(1.0, 0.45, smoothstep(0.004, 0.016, vFur)) * mix(1.0, 0.5 + 0.85 * smoothstep(0.32, 0.68, strandAt(r, ax)), nap);
  #endif
  diffuseColor.rgb = coat * rootShade * (0.86 + 0.28 * cloud.b);
}
`;

const LIGHTS = /* glsl */ `
{
  float nv = saturate(dot(normal, geometryViewDir));
  vec3 moonView = (viewMatrix * vec4(uMoonDir, 0.0)).xyz;
  float toward = saturate(dot(-geometryViewDir, moonView) * 0.6 + 0.4);
  float rim = pow(1.0 - nv, 2.4) * (0.4 + 0.6 * vShell);
  // 달을 등진 털끝은 빛을 머금는다. 그늘에 들어가도 윤곽은 남긴다.
  reflectedLight.directDiffuse += (moonLit * 0.22 + uAirMoon * 0.16) * rim * toward * (diffuseColor.rgb + 0.12);
  vec3 fire = vec3(0.18, 0.68, 0.98);
  // 발끝의 잉걸은 꺼지지 않고, 그 위로 여우불이 버선을 핥으며 타오른다.
  float flick = texture2D(uNoise, vec2(vRest.z * 1.9 + vRest.x * 1.3, vRest.y * 1.1 - uTime * 0.7)).r;
  float paws = max(smoothstep(0.05 + 0.34 * smoothstep(0.3, 0.75, flick), 0.0, vRest.y), 0.66 * smoothstep(0.1, 0.015, vRest.y));
  // 정령이라 스스로 은은하게 빛난다. 위를 보는 면이 조금 더 밝아 입체가 남는다.
  float sky = 0.5 + 0.5 * dot(normal, viewMatrix[1].xyz);
  totalEmissiveRadiance += diffuseColor.rgb * mix(vec3(0.10, 0.17, 0.24), vec3(0.36, 0.44, 0.52), sky * sky) * uSpirit;
  totalEmissiveRadiance += fire * uSpirit * (paws * paws * (0.4 + 0.5 * sky) * (1.0 - 0.7 * gToe) + gMark * 1.2 + rim * (0.14 + 1.1 * uGhost) + gEar * gEar * 0.16);
  totalEmissiveRadiance += vec3(0.55, 0.95, 1.0) * gEye * (0.35 + 1.5 * uSpirit);
  totalEmissiveRadiance += vec3(1.0, 0.68, 0.26) * uPulse * (0.10 + rim * 0.9);
  totalEmissiveRadiance += vec3(0.4, 0.9, 1.0) * gEdge * 2.6;
}
`;

export class Fox {
  constructor() {
    this.group = new THREE.Group();
    this.uniforms = {
      uSpirit: { value: 1 },
      uDissolve: { value: 0 },
      uGhost: { value: 0 },
      uPulse: { value: 0 },
    };
    this.rig = new FoxRig();
    this.bodyGeometry = buildBody();
    const parts = { self: true, vertexHead: VERT_HEAD, vertexBody: VERT_BODY, fragmentHead: FRAG_HEAD, color: COLOR, lights: LIGHTS };
    this.skin = patchMaterial(new THREE.MeshLambertMaterial({ color: 0xffffff }), 'fox', parts, this.uniforms);
    const strands = new THREE.MeshLambertMaterial({ color: 0xffffff, alphaToCoverage: true });
    strands.defines = { SHELL: 1 };
    this.furMaterial = patchMaterial(strands, 'fox-fur', parts, this.uniforms);

    this.model = new THREE.Group();
    this.group.add(this.model);
    this.body = this.skinned(this.bodyGeometry, this.skin);
    this.body.castShadow = true;
    this.body.layers.enable(SHADOW_LAYER);
    this.model.add(this.body);

    this.tails = new Tails(this.uniforms);
    this.tails.shade.layers.set(SHADOW_LAYER);
    // 꼬리는 몸의 기울기를 바로 따르지 않고 뒤늦게 흐르므로 model 밖에 둔다.
    this.group.add(this.tails.mesh, this.tails.shade);

    this.lean = 0;
    this.yaw = 0;
    this.run = 0;
    this.light = 1;
    this.base = new THREE.Vector3();
  }

  skinned(geometry, material) {
    const mesh = new THREE.SkinnedMesh(geometry, material);
    mesh.bindMode = THREE.DetachedBindMode;
    mesh.bind(this.rig.skeleton, new THREE.Matrix4());
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    return mesh;
  }

  setShells(count) {
    if (this.shells === count) return;
    this.shells = count;
    if (this.fur) {
      this.model.remove(this.fur);
      this.fur.geometry.dispose();
      this.fur = null;
    }
    if (count > 0) {
      this.fur = this.skinned(buildFur(this.bodyGeometry, count), this.furMaterial);
      this.model.add(this.fur);
    }
    this.tails.setLayers(Math.max(1, Math.round(count * 0.55)));
  }

  /**
   * state: { mode, s, x, y, vx, vy, speed, airborne, sliding, rise, tails, light(0..1), yaw }
   */
  update(dt, time, state) {
    this.rig.update(dt, time, state);
    const running = state.mode === 'run';
    this.run = damp(this.run, running ? 1 : 0, 5, dt);
    const steer = running ? clamp((state.vx ?? 0) / 11, -1, 1) : 0;
    this.lean = damp(this.lean, steer, 14, dt);
    this.yaw = running ? damp(this.yaw, -steer * 0.34, 12, dt) : damp(this.yaw, state.yaw ?? 0, 6, dt);
    this.model.position.set(state.x, state.y, 0);
    this.model.rotation.set(0, this.yaw, -this.lean * 0.24, 'YXZ');
    this.model.updateMatrix();
    this.base.copy(this.rig.tail).applyMatrix4(this.model.matrix);
    this.tails.update(dt, time, this.base, {
      count: state.tails,
      run: this.run,
      yaw: this.yaw,
      flat: state.sliding && !state.airborne ? 0.8 : 0,
      height: state.y,
    });

    // 달빛이 줄면 여우불도 사그라들고 떨린다.
    const low = clamp((0.3 - state.light) / 0.3, 0, 1);
    const flicker = 1 - low * 0.45 * (0.5 + 0.5 * Math.sin(time * 17) * Math.sin(time * 7.3));
    this.light = damp(this.light, 0.32 + 0.78 * state.light, 5, dt);
    this.uniforms.uSpirit.value = this.light * flicker;
    this.group.position.z = -state.s;
    env.uFoxPos.value.set(state.x, state.y + 0.7, -state.s);
  }

  /** 월드 좌표의 꼬리 끝 */
  tailTip(i, out) {
    this.tails.tip(i, out);
    out.z += this.group.position.z;
    return out;
  }
}
