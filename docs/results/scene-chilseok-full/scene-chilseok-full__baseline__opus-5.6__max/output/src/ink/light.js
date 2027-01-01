import * as THREE from 'three';

const v = (x = 0, y = 0, z = 0) => ({ value: new THREE.Vector3(x, y, z) });

// 모든 입체(새·사람·소)가 함께 쓰는 빛. 숏마다 값만 바뀐다
export const light = {
  uKeyDir: v(0.3, 0.8, 0.5), uKeyCol: v(1, 1, 1), uShade: v(0.5, 0.56, 0.72),
  uWarmDir: v(-1, 0.25, 0), uWarmCol: v(), uCoolDir: v(1, 0.35, 0), uCoolCol: v(),
  uUnder: v(), uLamp: v(), uLampCol: v(), uLampR: { value: 3 }, uRimW: { value: 0.52 },
};

// 먹과 담채로 나누어 칠하는 툰 셰이딩: 밝은 면, 그늘, 깊은 그늘. 경계는 물기로 흔들린다
export const INK_SHADE = /* glsl */`
uniform vec3 uKeyDir, uKeyCol, uShade, uWarmDir, uWarmCol, uCoolDir, uCoolCol, uUnder, uLamp, uLampCol;
uniform float uLampR, uRimW;
// grain: 종이결만 한 잔결, wash: 천 위로 크게 번지는 물맛
vec3 inkShade(vec3 base, vec3 n, vec3 v, vec3 wp, float grain, float wash, float rimAmt, out vec3 edge){
  float j = (grain - .5) * .07 + (wash - .5) * .22;
  float nl = dot(n, uKeyDir) - .10 + j;
  float lit = smoothstep(-.05, .06, nl);
  float deep = smoothstep(-.04, .08, -nl - .42);
  vec3 sh = base * uShade;
  vec3 c = mix(sh, base * uKeyCol, lit);
  c = mix(c, sh * vec3(.72, .74, .80), deep * .75);
  c *= 1. - .12 * exp(-pow((nl + .05) / .05, 2.));       // 경계에 고인 물자국
  c *= .94 + .12 * grain;
  vec3 L = uLamp - wp; float dl = length(L);
  float lamp = smoothstep(-.02, .10, dot(n, L / dl) + .05 + j) * exp(-dl / uLampR);
  c += base * uLampCol * lamp;
  c += base * uUnder * smoothstep(.0, .5, -n.y + j);
  float fr = 1. - max(dot(n, v), 0.);
  // 윤곽 빛: 서쪽 등불은 따뜻하게, 동쪽 달은 차갑게
  float w = smoothstep(uRimW, uRimW + .14, fr + j * .6) * rimAmt;
  edge = uWarmCol * w * smoothstep(.05, .45, dot(n, uWarmDir)) + uCoolCol * w * smoothstep(.05, .45, dot(n, uCoolDir));
  return c;
}
`;
