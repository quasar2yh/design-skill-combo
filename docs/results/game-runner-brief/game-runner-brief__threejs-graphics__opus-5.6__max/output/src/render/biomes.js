/** 달리는 거리에 따라 바뀌는 숲의 구간. 판마다 순서는 같고 세부 배치만 달라진다. */
import * as THREE from 'three';
import { WORLD } from '../config.js';
import { lerp, smoothstep } from '../core/math.js';

const rgb = (r, g, b) => new THREE.Color(r, g, b);

export const BIOMES = {
  pine: {
    label: '솔숲',
    trees: { pine: 1 }, density: 1,
    grass: 0.75, fern: 1, reed: 0, bush: 0.6,
    open: 0.28, air: 1.0, ambient: rgb(0.017, 0.036, 0.07), moon: rgb(0.5, 0.68, 0.92),
    ground: rgb(1, 1, 1),
  },
  birch: {
    label: '자작나무 숲',
    trees: { birch: 1 }, density: 1.25,
    grass: 1, fern: 0.5, reed: 0, bush: 0.5,
    open: 0.42, air: 1.22, ambient: rgb(0.028, 0.046, 0.074), moon: rgb(0.58, 0.72, 0.9),
    ground: rgb(1.05, 1.02, 0.95),
  },
  bamboo: {
    label: '대숲',
    trees: { bamboo: 1 }, density: 1.5,
    grass: 0.35, fern: 0.35, reed: 0, bush: 0.15,
    open: 0.25, air: 1.12, ambient: rgb(0.012, 0.042, 0.052), moon: rgb(0.44, 0.76, 0.8),
    ground: rgb(1.0, 0.98, 0.82),
  },
  reed: {
    label: '억새밭',
    trees: { pine: 0.75, birch: 0.25 }, density: 0.16,
    grass: 0.7, fern: 0, reed: 1, bush: 0.3,
    open: 1, air: 0.72, ambient: rgb(0.026, 0.044, 0.084), moon: rgb(0.56, 0.7, 0.96),
    ground: rgb(2.3, 2.05, 1.75),
  },
};

const ORDER = ['pine', 'birch', 'bamboo', 'reed', 'pine', 'bamboo', 'birch', 'reed'];

/** 거리 s에서의 구간 혼합 비율 { a, b, mix } */
export function biomeAt(s) {
  const f = Math.max(0, s) / WORLD.biomeLength;
  const i = Math.floor(f);
  const into = (f - i) * WORLD.biomeLength;
  const mix = smoothstep(WORLD.biomeLength - WORLD.biomeBlend, WORLD.biomeLength, into);
  return { a: ORDER[i % ORDER.length], b: ORDER[(i + 1) % ORDER.length], mix };
}

export function blendNumber(key, at) {
  return lerp(BIOMES[at.a][key], BIOMES[at.b][key], at.mix);
}

export function blendColor(key, at, out) {
  return out.copy(BIOMES[at.a][key]).lerp(BIOMES[at.b][key], at.mix);
}
