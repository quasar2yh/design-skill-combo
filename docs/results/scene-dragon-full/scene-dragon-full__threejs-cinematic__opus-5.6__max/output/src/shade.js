// GLSL shared by every surface: one sky, one haze, one sun, one shadow map.
import * as THREE from 'three';
import { uni, v2, v3, v4, target } from './gl.js';

// ---- light state, written by the timeline every frame
uni('uTime', 0);                                   // story time inside the shot (slow motion included)
uni('uSunDir', v3(0, .1, -1));                     // direction towards the sun
uni('uSunCol', v3());                              // key light, scene-linear
uni('uLitD', v3(0, .1, -1));                       // where the key light comes from (the sun, or the dawn glow before it is up)
uni('uZen', v3()); uni('uMid', v3()); uni('uHor', v3());   // sky: zenith, middle, horizon
uni('uGlowC', v3());                               // colour of the light around the sun
uni('uGlowK', v4());                               // horizon band, wide lobe, tight lobe, disc radiance
uni('uGlowE', 14);                                  // tightness of the wide lobe
uni('uSkyK', v4(7, 9, 5, 0));                      // horizon falloff, band height, band width, cirrus amount
uni('uHaze', v4(3e-4, .012, 0, 1));                // density 1/m, height falloff 1/m, base height, maximum
uni('uAmbT', v3()); uni('uAmbB', v3());            // light from the sky, light bounced by the cloud sea
uni('uRimD', v3(0, .3, -1)); uni('uRimC', v3());   // rim light
uni('uShM', new THREE.Matrix4()); uni('uShT', null); uni('uShP', v4(0, 1 / 2048, .0012, .03));  // shadow map: on, texel, depth bias, normal offset

export const SKY = /* glsl */`
uniform vec3 uSunDir, uSunCol, uZen, uMid, uHor, uGlowC; uniform vec4 uGlowK, uSkyK; uniform float uGlowE;
vec3 skyBase(vec3 d){
  float e = max(d.y, 0.0);
  vec3 c = mix(uHor, uMid, 1.0 - exp(-e*uSkyK.x));
  c = mix(c, uZen, smoothstep(0.10, 0.85, e));
  float az = dot(normalize(d.xz + 1e-6), normalize(uSunDir.xz))*0.5 + 0.5, mu = max(dot(d, uSunDir), 0.0);
  float band = exp(-e*uSkyK.y)*pow(az, uSkyK.z*4.0);
  float w = uGlowK.x*band + uGlowK.y*pow(mu, uGlowE); c = mix(c, uHor, 1.0 - exp(-1.7*w)); c = mix(c, uGlowC, 1.0 - exp(-w*w*1.15 - 0.35*w));      // pale first, then golden: blue mixed straight with orange would turn pink
  return c + uGlowC*uGlowK.z*(pow(mu, 180.0) + 0.35*pow(mu, 1400.0));
}
`;
export const HAZE = /* glsl */`
uniform vec4 uHaze;
float hazeOD(vec3 ro, vec3 d, float dist){
  float k = uHaze.y, x = d.y*dist*k, f = abs(x) > 1e-3 ? (1.0 - exp(-x))/x : 1.0 - x*0.5;
  return uHaze.x*dist*exp(-max(ro.y - uHaze.z, -60.0)*k)*f;
}
vec3 hazeCol(vec3 d){ return skyBase(normalize(vec3(d.x, max(d.y, 0.0)*0.7 + 0.015, d.z))); }
vec3 applyHaze(vec3 c, vec3 P, vec3 ro){ vec3 v = P - ro; float L = length(v); v /= L; return mix(c, hazeCol(v), (1.0 - exp(-hazeOD(ro, v, L)))*uHaze.w); }
`;
export const SHADOW = /* glsl */`
uniform sampler2DShadow uShT; uniform mat4 uShM; uniform vec4 uShP;
float sunShadow(vec3 P, vec3 N, float soft){
  if (uShP.x < 0.5) return 1.0;
  vec4 q = uShM*vec4(P + N*uShP.w, 1.0); vec3 s = q.xyz/q.w; s.z -= uShP.z;
  vec2 e = min(s.xy, 1.0 - s.xy); if (min(e.x, e.y) < 0.002 || s.z > 1.0) return 1.0;
  float r = uShP.y*soft, a = 0.0;
  a += texture(uShT, vec3(s.xy + vec2(-0.326,-0.406)*r, s.z)); a += texture(uShT, vec3(s.xy + vec2(-0.840,-0.074)*r, s.z));
  a += texture(uShT, vec3(s.xy + vec2(-0.696, 0.457)*r, s.z)); a += texture(uShT, vec3(s.xy + vec2(-0.203, 0.621)*r, s.z));
  a += texture(uShT, vec3(s.xy + vec2( 0.962,-0.195)*r, s.z)); a += texture(uShT, vec3(s.xy + vec2( 0.473,-0.480)*r, s.z));
  a += texture(uShT, vec3(s.xy + vec2( 0.519, 0.767)*r, s.z)); a += texture(uShT, vec3(s.xy + vec2( 0.185,-0.893)*r, s.z));
  a += texture(uShT, vec3(s.xy + vec2( 0.507, 0.064)*r, s.z)); a += texture(uShT, vec3(s.xy + vec2( 0.080, 0.010)*r, s.z));
  return mix(1.0, a*0.1, smoothstep(0.002, 0.03, min(e.x, e.y)));
}
float shadowTap(vec3 P){ if (uShP.x < 0.5) return 1.0; vec4 q = uShM*vec4(P, 1.0); vec3 s = q.xyz/q.w; if (any(lessThan(s.xy, vec2(0.0))) || any(greaterThan(s.xyz, vec3(1.0)))) return 1.0; return texture(uShT, vec3(s.xy, s.z - uShP.z)); }
`;
export const LIGHT = /* glsl */`
uniform vec3 uAmbT, uAmbB, uRimD, uRimC, uLitD;
vec3 envLight(vec3 r, float rough){           // what a surface sees in its reflection
  vec3 up = skyBase(normalize(vec3(r.x, max(r.y, 0.0) + rough*0.25, r.z)));
  return mix(uAmbB*0.8, up, smoothstep(-0.25 - rough*0.5, 0.12 + rough*0.5, r.y));
}
vec3 ambient(vec3 n){                          // sky dome + light bounced by the cloud sea + the bright side of the horizon
  vec3 a = mix(uAmbB, uAmbT, n.y*0.5 + 0.5); float g = max(dot(n, normalize(vec3(uSunDir.x, 0.12, uSunDir.z)))*0.5 + 0.5, 0.0);
  return a + uGlowC*(uGlowK.x*0.16 + uGlowK.y*0.10)*g*g;
}
float calm(float rough, vec3 N){ vec3 a = dFdx(N), b = dFdy(N); float v = min((dot(a, a) + dot(b, b))*0.35, 0.40), r = rough*rough; return sqrt(sqrt(min(r*r + v, 1.0))); }   // detail smaller than a pixel becomes roughness instead of sparkle
float ggx(float nh, float a){ float a2 = a*a, d = nh*nh*(a2 - 1.0) + 1.0; return a2/(3.14159*d*d); }
vec3 surface(vec3 P, vec3 N, vec3 V, vec3 alb, float rough, float f0, float ao, float sh, float rim){
  float nl = dot(N, uLitD), nv = clamp(dot(N, V), 0.03, 1.0), l = max(nl, 0.0)*sh; vec3 H = normalize(uLitD + V + 1e-4);
  float a = max(rough*rough, 0.02), nh = clamp(dot(N, H), 0.0, 1.0), vh = clamp(dot(V, H), 0.0, 1.0), k = a*0.5;
  float F = f0 + (1.0 - f0)*pow(1.0 - vh, 5.0), G = 1.0/((nv*(1.0 - k) + k)*(max(nl, 0.0)*(1.0 - k) + k)*4.0);
  float sp = ggx(nh, a)*F*G; sp = sp/(1.0 + sp/2.6);                                  // soft knee: no blown glints
  vec3 c = uSunCol*l*(alb + vec3(sp));
  c += alb*ambient(N)*ao;
  float Fe = f0 + max(1.0 - rough - f0, 0.0)*pow(1.0 - nv, 5.0);
  c += envLight(reflect(-V, N), rough)*Fe*ao;
  c += uRimC*rim*pow(1.0 - nv, 3.2)*smoothstep(-0.35, 0.75, dot(N, uRimD))*mix(ao, 1.0, 0.3);
  return c;
}
vec3 hdrClamp(vec3 c){ if (bad(c)) return vec3(0.0); float l = max(c.r, max(c.g, c.b)); return c*(min(l, 14.0)/max(l, 1e-4)); }   // before the MSAA resolve
`;

// ---------- one orthographic sun shadow map that follows the action ----------
export class SunShadow {
  constructor(renderer, size) {
    this.r = renderer; this.size = size; this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.bias = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
    const dt = new THREE.DepthTexture(size, size, THREE.UnsignedIntType); dt.compareFunction = THREE.LessEqualCompare; dt.minFilter = dt.magFilter = THREE.LinearFilter;
    this.rt = new THREE.WebGLRenderTarget(size, size, { type: THREE.UnsignedByteType, format: THREE.RedFormat, depthTexture: dt, generateMipmaps: false });
    uni('uShT').value = dt; uni('uShP').value.y = 1 / size;
  }
  // centre: world point, radius: half size of the covered square, sun: direction to the sun
  render(centre, radius, sun, depth = 120, bias = .0012, off = .03) {
    const c = this.cam; c.left = -radius; c.right = radius; c.top = radius; c.bottom = -radius; c.near = 0; c.far = depth * 2; c.updateProjectionMatrix();
    c.position.copy(centre).addScaledVector(sun, depth); c.up.set(0, 1, 0); c.lookAt(centre); c.updateMatrixWorld();
    // snap to texels so the shadow does not crawl when the target moves
    const t = 2 * radius / this.size, p = centre.clone().applyMatrix4(c.matrixWorldInverse), dx = p.x - Math.round(p.x / t) * t, dy = p.y - Math.round(p.y / t) * t; c.translateX(dx); c.translateY(dy); c.updateMatrixWorld();
    uni('uShM').value.multiplyMatrices(this.bias, c.projectionMatrix).multiply(c.matrixWorldInverse); const P = uni('uShP').value; P.x = 0; P.z = bias; P.w = off;
    this.r.setRenderTarget(this.rt); this.r.clear(true, true, false); this.r.render(this.scene, c); P.x = 1;
  }
}
