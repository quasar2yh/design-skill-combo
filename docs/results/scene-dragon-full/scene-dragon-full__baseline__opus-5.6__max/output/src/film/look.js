// 컬러 스크립트와 조명 설계. 색은 "화면에 보일 색"으로 적고 톤 매핑을 역산해 장면 값으로 바꾼다.
import * as THREE from 'three';
import { curve, sstep, clamp } from './ease.js';
import { scene } from './tonemap.js';

const KEYS = [
  // t,   천정,       중간,      지평선,    해 쪽 노을, 구름 그늘, 구름 볕
  [0.0, '#1c1f47', '#2b2f5c', '#4d4683', '#86689c', '#22264f', '#5d5592'],
  [4.0, '#262a57', '#3f3c73', '#6b5b95', '#b07da0', '#2f3163', '#7f6ca3'],
  [8.0, '#37386b', '#665892', '#a9789a', '#f29c74', '#443f74', '#b98c9d'],
  [9.3, '#424476', '#8d688c', '#e88a54', '#ffa04c', '#4b4172', '#ff9e4a'],
  [12.0, '#50649f', '#b18f98', '#f7a75e', '#ffb564', '#5b5887', '#ffba6e'],
  [14.0, '#4674ba', '#9aa7bf', '#fbc27c', '#ffc97e', '#61699a', '#ffcd86'],
  [16.5, '#3f7cc6', '#8db3d8', '#fecb8c', '#ffce84', '#6680b4', '#ffd598'],
  [19.5, '#3a84d4', '#86bbe6', '#ffd9a0', '#ffd28a', '#6c90c8', '#ffe0b0'],
];
const COLS = ['zenith', 'mid', 'horizon', 'glow', 'cloudShade', 'cloudLit'];
const tracks = COLS.map((_, i) => [0, 1, 2].map((c) => curve(KEYS.map((k) => [k[0], scene(k[i + 1])[c]]))));

// 해의 높이(도): 산등성이를 넘는 순간이 9초 근처
export const sunElevation = curve([[0, -6], [4, -2.0], [8, 3.9], [9, 7.0], [10, 9.4], [12, 12.8], [16, 17.0], [20, 20.5]]);
export const SUN_AZIMUTH = 22; // 카메라 정면(-Z)에서 왼쪽으로
// 색온도(K): 2,500 → 4,500
export const sunKelvin = curve([[0, 2500], [8, 2500], [12, 3200], [16, 4000], [19.5, 4500]]);
// 산등성이를 넘어 직사광이 닿는 정도
export const sunVisible = (t) => sstep(8.45, 9.7, t);

// 흑체 색온도 → 선형 RGB(최대값 1)
export function kelvinToRGB(k) {
  const t = k / 100;
  const r = t <= 66 ? 255 : 329.698727446 * Math.pow(t - 60, -0.1332047592);
  const g = t <= 66 ? 99.4708025861 * Math.log(t) - 161.1195681661 : 288.1221695283 * Math.pow(t - 60, -0.0755148492);
  const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  const lin = [r, g, b].map((x) => { const s = clamp(x / 255); return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); });
  const m = Math.max(...lin); return lin.map((x) => Math.pow(x / m, 1.3)); // 필름 톤 매핑이 색을 옅게 하는 만큼 조금 짙게
}

const v3 = () => new THREE.Vector3();
// 모든 재질·패스가 공유하는 유니폼
export const atmo = {
  uTime: { value: 0 },
  uSunDir: { value: v3() }, uKeyDir: { value: v3() }, uKeyCol: { value: v3() }, uSunTint: { value: v3() },
  uZenith: { value: v3() }, uMid: { value: v3() }, uHorizon: { value: v3() }, uGlow: { value: v3() },
  uCloudShade: { value: v3() }, uCloudLit: { value: v3() },
  uHalo: { value: 0 }, uDisk: { value: 0 }, uDiskSize: { value: 0.9 }, uStars: { value: 1 }, uCirrus: { value: 0.3 }, uFog: { value: 1 },
};

const dirFrom = (el, az, out) => { const e = (el * Math.PI) / 180, a = (az * Math.PI) / 180; return out.set(-Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); };

// az: 해의 방위(도). 숏 2처럼 따로 만든 세트에서 빛이 드는 쪽을 바꿀 때 쓴다
export function applyLook(t, { az = SUN_AZIMUTH, keyEl = 5.5 } = {}) {
  COLS.forEach((c, i) => { const u = atmo['u' + c[0].toUpperCase() + c.slice(1)].value; u.set(tracks[i][0](t), tracks[i][1](t), tracks[i][2](t)); });
  const el = sunElevation(t), vis = sunVisible(t), tint = kelvinToRGB(sunKelvin(t));
  dirFrom(el, az, atmo.uSunDir.value);
  // 해가 뜨기 전에는 지평선 노을이 약한 키 라이트 역할
  dirFrom(Math.max(el, keyEl), az, atmo.uKeyDir.value);
  atmo.uSunTint.value.set(...tint);
  const sun = vis * (2.4 + 5.8 * sstep(9.8, 14, t)), dawn = (0.16 + 0.42 * sstep(0, 8, t)) * (1 - vis);
  const g = atmo.uGlow.value, gm = Math.max(g.x, g.y, g.z);
  atmo.uKeyCol.value.set(tint[0] * sun + (g.x / gm) * dawn, tint[1] * sun + (g.y / gm) * dawn, tint[2] * sun + (g.z / gm) * dawn);
  atmo.uHalo.value = 0.1 + 0.25 * sstep(5, 8.5, t) + 0.75 * vis - 0.62 * sstep(11.5, 17, t);
  atmo.uDisk.value = sstep(8.2, 8.7, t);
  atmo.uCirrus.value = 0.42 - 0.24 * sstep(11.5, 17.5, t);
  atmo.uFog.value = 1.0 - 0.45 * sstep(11, 17, t);
  return { t, el, vis, tint };
}

// 하늘색 함수(하늘, 안개, 비늘 반사, 눈 반사가 함께 쓴다)
export const SKY_GLSL = /* glsl */ `
uniform vec3 uSunDir, uKeyDir, uKeyCol, uSunTint, uZenith, uMid, uHorizon, uGlow, uCloudShade, uCloudLit;
uniform float uHalo, uTime, uFog;
vec3 skyColor(vec3 d){
  float e = max(d.y, 0.0);
  float az = max(dot(normalize(d.xz+1e-5), normalize(uSunDir.xz)), 0.0);
  vec3 c = mix(uHorizon, uMid, smoothstep(0.0, 0.26, e));
  c = mix(c, uZenith, smoothstep(0.10, 0.62, e));
  c = mix(c, uGlow, pow(az, 4.0) * exp(-e*5.5) * 0.85);
  float s = max(dot(d, uSunDir), 0.0);
  c += uSunTint * uHalo * (0.10*pow(s, 10.0) + 0.28*pow(s, 60.0) + 0.7*pow(s, 420.0));
  return c;
}
// 거리에 따른 공기 원근. 해 쪽은 따뜻하게, 반대쪽은 하늘색으로
vec3 fogColor(vec3 d){
  float az = max(dot(normalize(d.xz+1e-5), normalize(uSunDir.xz)), 0.0);
  vec3 c = mix(mix(uMid, uHorizon, 0.55)*0.86, uGlow*0.9, pow(az, 5.0)*0.55);
  float s = max(dot(d, uSunDir), 0.0);
  return c + uSunTint*uHalo*0.16*pow(s, 14.0);
}
`;
