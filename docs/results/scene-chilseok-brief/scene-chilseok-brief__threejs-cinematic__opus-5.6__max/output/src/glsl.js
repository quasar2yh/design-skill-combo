// Shared GLSL: hashes, noise, world functions and one common night haze used by every material.

export const NOISE = /* glsl */`
uvec3 pcg3d(uvec3 v){ v=v*1664525u+1013904223u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; return v; }
vec3 h33(vec3 p){ return vec3(pcg3d(uvec3(ivec3(floor(p)))))*2.3283064365386963e-10; }
float h13(vec3 p){ return h33(p).x; }
vec3 h32(vec2 p){ return h33(vec3(p,7.0)); }
float h12(vec2 p){ return h33(vec3(p,3.0)).x; }
float h11(float p){ return h33(vec3(p,1.0,5.0)).x; }
float vn2(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y); }
float vn3(vec3 p){ vec3 i=floor(p),f=p-i; f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm2(vec2 p,int o){ float a=.5,s=0.,n=0.; mat2 m=mat2(.8,.6,-.6,.8); for(int i=0;i<o;i++){ s+=a*vn2(p); n+=a; a*=.5; p=m*p*2.03+17.1; } return s/n; }
float fbm3(vec3 p,int o){ float a=.5,s=0.,n=0.; for(int i=0;i<o;i++){ s+=a*vn3(p); n+=a; a*=.5; p=p.yzx*2.03+vec3(11.7,3.1,7.9); } return s/n; }
`;

// deck arch, river path: keep in sync with world.js
export const WORLD = /* glsl */`
#define PI 3.14159265359
const float B_L=21.5, B_BASE=3.3, B_RISE=5.2;
float deckY(float x){ float k=x/B_L; return B_BASE+B_RISE*max(0.,1.-k*k); }
float riverX(float z){ float t=max(0.,-z-24.); return 30.*sin(t*.0125)*smoothstep(0.,190.,t)-.035*t; }
float riverW(float z){ float t=max(0.,-z-30.); return 17.5+.05*t; }
float riverY(float z){ float t=max(0.,-z-85.); return .00040*t*t; }
`;

// sky lookup + distance/height haze. uSky is the baked indigo sky (azimuth x elevation).
export const HAZE = /* glsl */`
uniform sampler2D uSky; uniform vec3 uMoonDir; uniform vec3 uMoonCol; uniform float uHaze;
const float SKY_E0=-0.21, SKY_E1=1.5707963;
vec2 skyUV(vec3 d){ return vec2(atan(d.x,-d.z)/6.2831853+.5, (asin(clamp(d.y,-1.,1.))-SKY_E0)/(SKY_E1-SKY_E0)); }
vec3 hazeCol(vec3 d){
  vec2 h=normalize(d.xz+1e-5); vec2 m=normalize(uMoonDir.xz);
  float a=max(dot(h,m),0.); float mid=max(-h.y,0.);
  vec3 c=mix(vec3(.0048,.0108,.0250),vec3(.0125,.0265,.0480),mid*mid);
  c+=vec3(.0170,.0205,.0220)*a*a*a*a*a*a;
  return c*mix(1.,.55,smoothstep(.0,.5,d.y));
}
vec3 applyHaze(vec3 c,vec3 wp){
  vec3 v=wp-cameraPosition; float d=length(v); v/=d;
  float yl=max(min(cameraPosition.y,wp.y),0.);
  float f=1.-exp(-(d*.0011+max(d-6.,0.)*.0032*exp(-yl*.09))*uHaze);
  return mix(c,hazeCol(v),clamp(f,0.,1.));
}
vec3 capLum(vec3 c){ float l=max(max(c.r,c.g),c.b); return c*min(1.,14./max(l,1e-4)); }
`;
