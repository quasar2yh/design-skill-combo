/**
 * 달 하나가 조명, 그림자, 하늘, 안개를 모두 정한다.
 * 그림자 지도는 길 앞쪽만 딱 맞게 덮고, 텍셀 격자에 맞춰 움직여 가장자리가 헤엄치지 않는다.
 */
import * as THREE from 'three';
import { LOOK } from '../config.js';
import { directionFrom, env } from './env.js';
import { SHADOW_LAYER } from './forest.js';

// 화소마다 표본을 돌리는 기본 PCF는 움직일 때 자글거린다. 고정된 표본 배치로 바꾼다.
THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment.replace(
  'float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;',
  'float phi = 0.7;',
);

const BEHIND = 9;
const AHEAD = 104;
const HALF_WIDTH = 25;
const CASTER_HEIGHT = 19;

export class Moonlight {
  constructor() {
    this.light = new THREE.DirectionalLight(0xffffff, 1);
    this.light.castShadow = true;
    const shadow = this.light.shadow;
    shadow.bias = -0.0006;
    shadow.normalBias = 0.035;
    shadow.radius = 1.3;
    shadow.camera.near = 1;
    shadow.camera.layers.set(SHADOW_LAYER);
    this.fill = new THREE.HemisphereLight(0xffffff, 0xffffff, 1);
    this.group = new THREE.Group();
    this.group.add(this.light, this.light.target, this.fill);
    this.right = new THREE.Vector3();
    this.up = new THREE.Vector3();
    this.center = new THREE.Vector3();
  }

  setResolution(size) {
    const { shadow } = this.light;
    if (shadow.mapSize.x === size) return;
    shadow.mapSize.set(size, size);
    shadow.map?.depthTexture?.dispose();
    shadow.map?.dispose();
    shadow.map = null;
  }

  /** s: 달린 거리, heading/slope: 길의 방향, elevation: 달 고도 */
  update(s, heading, slope, elevation) {
    const azimuth = LOOK.moon.azimuth - heading * LOOK.moon.turn;
    const el = elevation - slope;
    const dir = directionFrom(azimuth, el, env.uMoonDir.value);

    this.light.color.copy(env.uMoonColor.value);
    this.light.intensity = LOOK.moon.intensity;

    // 빛 공간의 축. three의 lookAt과 같은 방식으로 잡는다.
    const { right, up, center } = this;
    right.set(-dir.z, 0, dir.x).normalize();
    up.crossVectors(dir, right).negate();
    if (up.y < 0) up.negate();

    // 받는 면(땅과 나무 밑동)이 빛 공간에서 차지하는 범위
    const sinEl = Math.sin(el);
    const cosEl = Math.cos(el);
    const top = BEHIND * sinEl + 11 * cosEl;
    const bottom = -AHEAD * sinEl - 1.5;
    const halfH = (top - bottom) / 2;
    const midUp = (top + bottom) / 2;
    const middle = (AHEAD - BEHIND) / 2;
    const halfW = HALF_WIDTH;

    const size = this.light.shadow.mapSize.x;
    const texelX = (halfW * 2) / size;
    const texelY = (halfH * 2) / size;
    // 기준점: 여우 자리. 거기서 빛 공간 위쪽으로 midUp만큼 옮긴 곳이 지도의 가운데다.
    let cr = -s * right.z;
    let cu = -s * up.z + midUp;
    cr = Math.round(cr / texelX) * texelX;
    cu = Math.round(cu / texelY) * texelY;
    const cd = -(s + middle) * dir.z;
    center.set(0, 0, 0).addScaledVector(right, cr).addScaledVector(up, cu).addScaledVector(dir, cd);

    // 가장 먼 받는 면보다 뒤에서 드리우는 나무까지 깊이 범위에 넣는다.
    const back = CASTER_HEIGHT / Math.tan(Math.max(el, 0.12));
    const reach = middle * cosEl + back * 0.8 + 12;
    const depth = reach + middle * cosEl + 14;
    this.light.position.copy(center).addScaledVector(dir, reach);
    this.light.target.position.copy(center);
    this.light.updateMatrixWorld();
    this.light.target.updateMatrixWorld();
    const cam = this.light.shadow.camera;
    cam.left = -halfW;
    cam.right = halfW;
    cam.top = halfH;
    cam.bottom = -halfH;
    cam.far = depth;
    cam.updateProjectionMatrix();
  }
}
