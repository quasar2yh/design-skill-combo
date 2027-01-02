// Shared GLSL. The studio is analytic: every softbox is a real rectangle in space and every
// reflection ray is intersected with it, so highlights slide, stretch and roll off like in a
// product shoot (no environment map, nothing pre-baked, every light can move each frame).

export const NL = 4;

export const STUDIO = /* glsl */ `
#define NL ${NL}
uniform vec3 uLc[NL];   // centre
uniform vec3 uLx[NL];   // unit axis, width
uniform vec3 uLy[NL];   // unit axis, height
uniform vec3 uLn[NL];   // unit normal
uniform vec4 uLs[NL];   // 1/half width, 1/half height, falloff toward the rim, edge softness
uniform vec3 uLi[NL];   // radiance
uniform float uLk[NL];  // share of this light the turntable may mirror (a flag in front of the lamp)
uniform vec3 uAmbT;     // dim room, above
uniform vec3 uAmbB;     // dim room, below

float sat(float x){ return clamp(x, 0.0, 1.0); }
float p5(float x){ float y = x*x; return y*y*x; }

// radiance of one softbox along P + tR, seen through a lobe of half-width s (tangent)
vec3 softbox(int i, vec3 P, vec3 R, float s){
  vec3 d = P - uLc[i];
  float dn = dot(R, uLn[i]);
  float t = -dot(d, uLn[i]) / (abs(dn) < 1e-4 ? 1e-4 : dn);
  if (t <= 0.0) return vec3(0.0);
  vec3 q = d + R*t;
  vec2 p = vec2(dot(q, uLx[i]), dot(q, uLy[i])) * uLs[i].xy;
  vec2 w = (s*t/max(abs(dn), 0.25)) * uLs[i].xy + uLs[i].w;
  vec2 a = (p + 1.0)/w, b = (p - 1.0)/w;
  vec2 c = 0.5*(a*inversesqrt(1.0 + a*a) - b*inversesqrt(1.0 + b*b));
  vec2 g = p/(1.0 + w);
  return uLi[i] * (c.x*c.y / (1.0 + uLs[i].z*dot(g, g)));
}

vec3 room(vec3 R){ return mix(uAmbB, uAmbT, smoothstep(-0.6, 0.9, R.y)); }

// everything a reflection ray can see; rays that go down meet the black turntable first
vec3 studio(vec3 P, vec3 R, float s){
  float k = 1.0;
  if (uFloorK > 0.0) { // horizon softened by the lobe, no hard cut in the reflections
    k = mix(uFloorK*(0.05 + 0.5*p5(1.0 - abs(R.y))), 1.0, smoothstep(-s - 0.02, s*0.5 + 0.02, R.y));
    if (R.y < 0.0) { float m = smoothstep(0.0, 0.3, -R.y); P.y *= 1.0 - 2.0*m; s += 0.14*m; R.y = -R.y; } // seen from the mirrored point; eased in, no step at the horizon
  }
  vec3 c = room(R);
  for (int i = 0; i < NL; i++) c += softbox(i, P, R, s);
  return c*k;
}
// widen the lobe where the surface curves faster than the pixels can follow: thin edges stay solid lines
float curved(vec3 N, float s){ vec3 a = dFdx(N), b = dFdy(N); return sqrt(s*s + min(dot(a, a) + dot(b, b), 0.16)); }

// irradiance from the softboxes (area-weighted, wrapped by the light's apparent size)
vec3 diffuseStudio(vec3 P, vec3 N, float wrap){
  vec3 c = mix(uAmbB, uAmbT, N.y*0.5 + 0.5)*2.0;
  for (int i = 0; i < NL; i++) {
    vec3 L = uLc[i] - P; float d2 = dot(L, L); L *= inversesqrt(d2);
    float area = 4.0/(uLs[i].x*uLs[i].y), size = sqrt(area/d2)*0.35 + wrap;
    float nl = sat((dot(N, L) + size)/(1.0 + size)); nl *= nl;
    c += uLi[i]*nl*abs(dot(L, uLn[i]))*area/(d2*3.1416 + area);
  }
  return c;
}
float specOcc(float nv, float ao, float r){ return sat(pow(nv + ao, exp2(-16.0*r - 1.0)) - 1.0 + ao); }
`;

// Fine lines without moire. Each pixel averages the ridges under a Hann window three pixels wide.
// While the window covers part of one ridge the samples travel with it (crisp lines); once it covers
// whole ridges they stay locked to the profile and only their weights change, so the pattern has
// nothing left to beat against the pixel grid. Out of focus the window grows with the blur of the lens.
export const RIDGE = /* glsl */ `
uniform vec3 uLens; // blur in pixels = x*(1/depth - y), at most z
float windowOf(float w){ return min((3.0 + min(abs(uLens.x*(gl_FragCoord.w - uLens.y)), uLens.z))*w, 2.0); }
float hann(float x){ float d = x*(1.0 - x*x); return abs(d) < 0.002 ? (x < 0.5 ? 1.0 : 0.5) : sin(3.14159265*x)/(3.14159265*d); }
vec3 hann3(float T){ return 2.0*vec3(hann(T), hann(2.0*T), hann(3.0*T)); }
// A sample covers u - d .. u + d. Where the furrow (|u| = 1) falls inside, it sees both flanks:
// returns the share beyond the furrow, b = centre and half width of that part, u and d keep the rest.
float split(inout float u, inout float d, out vec2 b){
  float q = abs(u) + d - 1.0; b = vec2(0.0); if (q <= 0.0) return 0.0;
  float s = u < 0.0 ? -1.0 : 1.0, f = 0.5*q/d;
  b = vec2(s*(0.5*q - 1.0), 0.5*q); u = s*(1.0 - d + 0.5*q); d -= 0.5*q;
  return f;
}
float lock(float u, float ph, vec3 h){ float c = cos(6.2831853*(u*0.5 + 0.5 - ph)); return max(1.0 + h.x*c + h.y*(2.0*c*c - 1.0) + h.z*c*(4.0*c*c - 3.0), 0.0); }
`;

export const NOISE = /* glsl */ `
float h12(vec2 p){ vec3 q = fract(vec3(p.xyx)*0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y)*q.z); }
`;
