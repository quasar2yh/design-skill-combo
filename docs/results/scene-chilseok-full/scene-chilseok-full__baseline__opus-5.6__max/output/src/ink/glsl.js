// 여러 셰이더가 함께 쓰는 GLSL 조각
export const HEAD = /* glsl */`
precision highp float;
precision highp int;
precision highp sampler2D;
`;
export const HASH = /* glsl */`
float hash11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
`;
// 화면 전체를 덮는 삼각형
export const FS_VERT = /* glsl */`
${HEAD}
in vec3 position;
out vec2 vUv;
void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 1., 1.); }
`;
