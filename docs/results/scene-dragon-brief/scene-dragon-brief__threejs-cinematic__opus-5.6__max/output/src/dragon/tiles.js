// Skin tiles rendered once on the GPU: overlapping scales, pebbled hide, wing-membrane veins, rock.
import * as THREE from 'three';
import { bakePass, rt } from '../core.js';
import { COMMON } from '../glsl/common.js';

const H = /* glsl */`
vec2 hw(vec2 p, float n){ return hash22(mod(p, n) + 17.3); }
float vn(vec2 p, float n){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(hw(i,n).x, hw(i+vec2(1,0),n).x, f.x), mix(hw(i+vec2(0,1),n).x, hw(i+vec2(1,1),n).x, f.x), f.y); }
float fbm(vec2 p, float n){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++){ s += a*vn(p*n, n); n *= 2.0; a *= 0.5; } return s; }
// F1, F2 and cell id on a torus
vec4 voro(vec2 p, float n, float jit){
  vec2 q = p*n, i = floor(q), f = fract(q); float a = 9.0, b = 9.0; vec2 id = vec2(0.0);
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++){ vec2 o = vec2(x, y), h = hw(i + o, n); vec2 r = o + 0.5 + (h - 0.5)*jit - f; float d = length(r); if (d < a){ b = a; a = d; id = mod(i + o, n); } else if (d < b) b = d; }
  return vec4(a, b, id);
}
`;

// height function -> tile with normal.xy, cavity, id
function bake(r, size, height, strength, repeat) {
  const h = rt(size, size, { wrap: THREE.RepeatWrapping, type: THREE.HalfFloatType });
  const p1 = bakePass(`${COMMON}${H}${height}\nvoid main(){ o = tile(vUv); }`); p1.render(r, h);
  const t = rt(size, size, { mips: true, min: THREE.LinearMipmapLinearFilter, wrap: THREE.RepeatWrapping, type: THREE.UnsignedByteType });
  t.texture.anisotropy = 8;
  const p2 = bakePass(`${COMMON} uniform sampler2D tH; uniform float uS;
    void main(){ vec2 e = vec2(1.0/float(textureSize(tH, 0).x), 0.0); vec4 c = texture(tH, vUv);
      float dx = texture(tH, vUv + e.xy).r - texture(tH, vUv - e.xy).r, dy = texture(tH, vUv + e.yx).r - texture(tH, vUv - e.yx).r;
      vec2 n = -vec2(dx, dy)*uS; n /= sqrt(1.0 + dot(n, n)); 
      // cavity: how far below the neighbourhood this texel sits
      float m = 0.0; for (int i = 0; i < 16; i++){ float a = float(i)*2.39996, q = sqrt((float(i) + 0.5)/16.0)*14.0; m += texture(tH, vUv + vec2(cos(a), sin(a))*q*e.x).r; }
      float cav = clamp(0.5 + (c.r - m/16.0)*2.6, 0.0, 1.0);
      o = vec4(n*0.5 + 0.5, cav*mix(0.35, 1.0, c.g), c.b); }`, { tH: { value: h.texture }, uS: { value: strength } });
  p2.render(r, t); h.dispose(); p1.mat.dispose(); p2.mat.dispose();
  return t.texture;
}

export function makeTiles(r, size) {
  // 8 x 8 overlapping scales; +v points to the tail, free edges too
  const scales = bake(r, size, /* glsl */`
    vec4 tile(vec2 uv){
      const float N = 8.0; vec2 p = uv*vec2(N, N*2.0);           // two rows per unit
      float row = floor(p.y); vec4 best = vec4(-1.0); 
      for (int k = 3; k >= 0; k--){                               // rows nearer the head overlap the ones behind
        float R = row - float(k), off = mod(R, 2.0)*0.5; float cx = floor(p.x - off) ;
        for (int j = 0; j <= 0; j++){
          vec2 id = vec2(mod(cx + float(j), N), mod(R, N*2.0)); vec2 h = hw(id, 97.0);
          float b = p.x - off - (cx + float(j)) - 0.5 + (h.x - 0.5)*0.07, a = p.y - R + (h.y - 0.5)*0.22;   // a: 0 at the root .. ~2.7 at the tip
          float L = 2.72 + (h.x - 0.5)*0.30, w = 0.515*(a < 1.15 ? 1.0 : sqrt(max(1.0 - pow((a - 1.15)/(L - 1.15), 1.75), 0.0)));
          float e = min((w - abs(b))*1.0, (L - a)*0.42); if (e <= 0.0) continue;
          float lift = a/L, keel = exp(-sq(b/0.050))*smoothstep(0.7, 1.6, a)*(1.0 - smoothstep(L - 0.6, L, a));
          float bevel = 1.0 - pow(1.0 - clamp(e/0.13, 0.0, 1.0), 3.0);
          float hgt = 0.10 + 0.50*lift*lift + 0.16*bevel - 0.24*sq(b*2.0) + 0.085*keel + 0.05*(h.y - 0.5);
          // growth lines and chips
          hgt += 0.0045*sin(a*13.0 + h.x*9.0 + b*b*18.0) + 0.034*(fbm(uv + h*0.37, 32.0) - 0.5);
          best = vec4(hgt, mix(0.25, 1.0, bevel), h.x, 1.0); break;
        }
        if (best.w > 0.0) break;
      }
      if (best.w < 0.0) best = vec4(0.0, 0.2, 0.5, 1.0);
      return best;
    }`, size / 58);
  // irregular pebbles, two sizes
  const pebble = bake(r, size, /* glsl */`
    vec4 tile(vec2 uv){
      vec2 w = uv + (vec2(vn(uv*6.0, 6.0), vn(uv*6.0 + 3.0, 6.0)) - 0.5)*0.030;
      vec4 a = voro(w, 12.0, 0.86); float e = (a.y - a.x); float d = 1.0 - pow(1.0 - clamp(e/0.42, 0.0, 1.0), 2.6);
      vec4 c = voro(w + 0.5, 40.0, 0.9); float e2 = clamp((c.y - c.x)/0.4, 0.0, 1.0);
      vec2 h = hw(a.zw, 97.0); float big = 0.30 + 0.42*d + 0.10*(h.y - 0.5)*d;
      float hgt = big + 0.055*(1.0 - pow(1.0 - e2, 2.0))*(1.0 - d*0.75) + 0.03*(fbm(uv, 24.0) - 0.5);
      return vec4(hgt, mix(0.3, 1.0, d), h.x, 1.0);
    }`, size / 46);
  return { scales, pebble };
}

// veins: rg = normal, b = vein mask, a = blotches
export function makeVeins(r, size) {
  const t = rt(size, size, { mips: true, min: THREE.LinearMipmapLinearFilter, wrap: THREE.RepeatWrapping, type: THREE.UnsignedByteType });
  t.texture.anisotropy = 8;
  const f = /* glsl */`
    vec3 net(vec2 uv){
      vec2 w = uv + (vec2(fbm(uv, 4.0), fbm(uv + 0.37, 4.0)) - 0.5)*0.16;
      vec4 a = voro(w*vec2(1.0, 1.0), 5.0, 0.95), b = voro(w + 0.21, 13.0, 0.95), c = voro(w + 0.63, 34.0, 0.95);
      float v0 = exp(-sq((a.y - a.x)/0.055)), v1 = exp(-sq((b.y - b.x)/0.075)), v2 = exp(-sq((c.y - c.x)/0.11));
      return vec3(max(v0, max(v1*0.62, v2*0.32)), v0*0.8 + v1*0.45 + v2*0.2 + fbm(uv, 48.0)*0.5, fbm(uv + 0.11, 6.0));
    }`;
  const p = bakePass(`${COMMON}${H}${f} void main(){ float e = 1.0/${size}.0; vec3 c = net(vUv); float dx = net(vUv + vec2(e, 0)).y - net(vUv - vec2(e, 0)).y, dy = net(vUv + vec2(0, e)).y - net(vUv - vec2(0, e)).y;
    vec2 n = -vec2(dx, dy)*float(${size})/170.0; n /= sqrt(1.0 + dot(n, n)); o = vec4(n*0.5 + 0.5, c.x, c.z); }`);
  p.render(r, t); p.mat.dispose();
  return t.texture;
}
