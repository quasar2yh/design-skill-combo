// 시작할 때 GPU로 굽는 절차 텍스처: 3D 구름 노이즈, 바위, 비늘, 날개막 핏줄
import * as THREE from 'three';
import { Pass } from '../post/fullscreen.js';
import blue from '../assets/bluenoise.js';

export const HASH = /* glsl */ `
uvec3 pcg(uvec3 v){ v=v*1664525u+1013904223u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; return v; }
vec3 h3(ivec3 p, int per, uint s){ p=((p%per)+per)%per; return vec3(pcg(uvec3(p)+s))*(1.0/4294967295.0); }
float worley(vec3 p, int per, uint s){
  ivec3 i=ivec3(floor(p)); vec3 f=fract(p); float d=9.0;
  for(int z=-1;z<=1;z++) for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ ivec3 o=ivec3(x,y,z); vec3 r=vec3(o)+h3(i+o,per,s)-f; d=min(d,dot(r,r)); }
  return clamp(1.0-sqrt(d),0.0,1.0);
}
float perlin(vec3 p, int per, uint s){
  ivec3 i=ivec3(floor(p)); vec3 f=fract(p), u=f*f*f*(f*(f*6.0-15.0)+10.0); float r=0.0;
  for(int k=0;k<8;k++){ ivec3 o=ivec3(k&1,(k>>1)&1,k>>2); vec3 g=normalize(h3(i+o,per,s)*2.0-1.0+1e-4); vec3 w=mix(1.0-u,u,vec3(o)); r+=w.x*w.y*w.z*dot(g,f-vec3(o)); }
  return r;
}
`;

const NOISE = /* glsl */ `
    uniform float uZ;
    float wf(vec3 p,int f,uint s){ return worley(p*float(f),f,s)*0.625+worley(p*float(f*2),f*2,s+7u)*0.25+worley(p*float(f*4),f*4,s+13u)*0.125; }
    float pf(vec3 p,int f,uint s){ float a=0.5,r=0.0; for(int i=0;i<4;i++){ r+=a*perlin(p*float(f),f,s+uint(i)*31u); f*=2; a*=0.5; } return r; }
    void main(){
      vec3 p=vec3(vUv,uZ);
      float per=clamp(pf(p,4,1u)*1.15+0.5,0.0,1.0);
      float w1=wf(p,4,101u), w2=wf(p,10,211u);
      float pw=clamp(mix(w1,1.0,per*0.62)*1.18-0.16,0.0,1.0);
      o=vec4(pw,w1,w2,clamp(pf(p,8,57u)*1.3+0.5,0.0,1.0));
    }`;
function noise3D(renderer, p, size) {
  const rt = new THREE.WebGL3DRenderTarget(size, size, size, { depthBuffer: false, format: THREE.RGBAFormat, type: THREE.UnsignedByteType, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, mipmapsAutoUpdate: false });
  rt.texture.wrapR = THREE.RepeatWrapping;
  for (let z = 0; z < size; z++) { p.u.uZ.value = (z + 0.5) / size; rt.texture.mipmapsAutoUpdate = z === size - 1; p.render(renderer, rt, z); }
  renderer.setRenderTarget(null); p.dispose();
  return rt.texture;
}

// 두 번에 나눠 굽는다: 먼저 높이만 그리고, 그 그림의 기울기로 법선을 만든다(셰이더가 짧아져 컴파일이 빠르다)
export function bake(renderer, [height, normal], w, h, aniso, wrapT = THREE.RepeatWrapping) {
  const opt = { depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: aniso };
  const rt = new THREE.WebGLRenderTarget(w, h, opt);
  if (normal) {
    const tmp = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, type: THREE.FloatType, magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter });
    height.render(renderer, tmp); normal.u.tH.value = tmp.texture; normal.render(renderer, rt); normal.dispose(); tmp.dispose();
  } else height.render(renderer, rt);
  renderer.setRenderTarget(null); height.dispose();
  return rt.texture;
}
export const NRM = 'uniform sampler2D tH; vec4 at(ivec2 p){ ivec2 s=textureSize(tH,0); return texelFetch(tH,ivec2((p.x%s.x+s.x)%s.x,WRAPY),0); }';
const tileN = NRM.replace('WRAPY', '(p.y%s.y+s.y)%s.y');

// rg: 법선, b: 높이, a: 색 변화
const ROCK = /* glsl */ `
float vor(vec2 p,int per,uint s){ ivec2 i=ivec2(floor(p)); vec2 f=fract(p); float a=9.0,b=9.0; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ ivec2 o=ivec2(x,y); vec2 r=vec2(o)+h3(ivec3(i+o,0),per,s).xy-f; float d=dot(r,r); if(d<a){b=a;a=d;} else if(d<b) b=d; } return sqrt(b)-sqrt(a); }
float H(vec2 u){
  vec3 p=vec3(u,0.37); float w=perlin(p*4.0,4,3u);
  vec2 q=u+0.035*vec2(w,perlin(p*4.0,4,9u));
  float r=0.0,a=0.5; int f=6; for(int i=0;i<5;i++){ float n=1.0-abs(perlin(vec3(q,0.1*float(i))*float(f),f,11u+uint(i)))*2.2; r+=a*n*n; a*=0.52; f*=2; }
  float c1=smoothstep(0.0,0.07,vor(q*vec2(5.0),5,21u)), c2=smoothstep(0.0,0.10,vor(q*13.0,13,31u));
  float g=perlin(vec3(q,0.6)*90.0,90,41u);
  return r*0.55 + 0.26*c1 + 0.12*c2 + 0.07*g;
}
void main(){ o=vec4(H(vUv), 0.5+0.5*perlin(vec3(vUv,0.9)*7.0,7,77u)+0.25*perlin(vec3(vUv,0.2)*23.0,23,79u),0.0,1.0); }`;
const ROCK_N = `${tileN} void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec4 c=at(p); vec2 d=vec2(at(p+ivec2(1,0)).x-c.x,at(p+ivec2(0,1)).x-c.x)*1024.0*0.016; vec3 n=normalize(vec3(-d,1.0)); o=vec4(n.xy*0.5+0.5,clamp(c.x,0.0,1.0),clamp(c.y,0.0,1.0)); }`;

// 겹쳐진 비늘. rg: 법선, b: 골(어두운 홈), a: 비늘마다 다른 난수
const SCALES = /* glsl */ `
const float NX=8.0, NY=12.0;
vec2 one(vec2 p, vec2 c, float rnd, out float cover){
  vec2 d=p-c; d.x*=1.0; float L=1.62, W=0.60; float y=d.y/L; // y: 0 밑동 → 1 끝
  float w=W*(1.0-pow(max(y-0.18,0.0)/0.82,2.4))*smoothstep(-0.25,0.12,y);
  float ed=(w-abs(d.x)); cover=(y>-0.2&&y<1.0&&ed>0.0)?1.0:0.0;
  float dome=1.0-pow(abs(d.x)/max(w,0.02),2.0);
  float keel=exp(-pow(d.x/0.055,2.0))*smoothstep(0.05,0.4,y)*smoothstep(1.0,0.75,y);
  float h=0.42*y+0.30*dome*(0.6+0.4*y)+0.10*keel+0.10*rnd; h-=0.18*smoothstep(0.10,0.0,ed)+0.25*smoothstep(0.93,1.0,y);
  return vec2(h,min(ed*2.2,(1.0-y)*2.0));
}
vec3 field(vec2 uv){
  vec2 p=uv*vec2(NX,NY); float best=-9.0,edge=0.0,id=0.0;
  for(int j=-2;j<=1;j++) for(int i=-1;i<=1;i++){
    float row=floor(p.y)+float(j); float sh=mod(row,2.0)*0.5; vec2 c=vec2(floor(p.x-sh)+float(i)+0.5+sh,row);
    vec3 r=h3(ivec3(int(mod(c.x-sh-0.5,NX)),int(mod(row,NY)),3),256,5u); vec2 cc=c+vec2((r.x-0.5)*0.10,(r.y-0.5)*0.10);
    float cv; vec2 h=one(p,cc,r.z,cv); if(cv>0.5){ float z=h.x-float(j)*0.42; if(z>best){best=z;edge=h.y;id=r.z;} }
  }
  return vec3(best,edge,id);
}
void main(){ o=vec4(field(vUv),1.0); }`;
const SCALES_N = `${tileN} void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec4 c=at(p); vec2 d=vec2(at(p+ivec2(1,0)).x-c.x,at(p+ivec2(0,1)).x-c.x)*1024.0*0.075; d=clamp(d,-3.0,3.0); vec3 n=normalize(vec3(-d.x,-d.y*0.66,1.0)); o=vec4(n.xy*0.5+0.5,smoothstep(0.0,0.35,c.y),c.z); }`;

// 날개막: r 두께, g 핏줄, b 잔주름. 핏줄은 v(손목→뒷전) 방향으로 늘어진 세포 경계라 잎맥처럼 갈라진다
const VEIN = /* glsl */ `
vec2 cell(vec2 p,ivec2 per,uint s){ ivec2 i=ivec2(floor(p)); vec2 f=fract(p); float a=9.0,b=9.0; vec2 ra=vec2(0.0),rb=vec2(0.0); float id=0.0;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ ivec2 o=ivec2(x,y); ivec2 c=i+o; c=((c%per)+per)%per; vec3 h=h3(ivec3(c,0),4096,s); vec2 r=vec2(o)+0.12+0.76*h.xy-f; float d=dot(r,r); if(d<a){b=a;rb=ra;a=d;ra=r;id=h.z;} else if(d<b){b=d;rb=r;} }
  return vec2(max(dot(0.5*(ra+rb),normalize(rb-ra+1e-5)),0.0),id); }
float line(float d,float w){ return exp(-pow(d/w,2.0)); }
void main(){
  vec2 w1=vec2(perlin(vec3(vUv,0.1)*4.0,4,1u),perlin(vec3(vUv,0.7)*4.0,4,2u)), w2=vec2(perlin(vec3(vUv,0.2)*13.0,13,3u),perlin(vec3(vUv,0.8)*13.0,13,4u));
  vec2 q=vUv+w1*0.055+w2*0.012;
  float fade=0.55+0.9*perlin(vec3(vUv,0.3)*5.0,5,12u), fd2=0.5+1.1*perlin(vec3(vUv,0.6)*9.0,9,13u);
  vec2 A=cell(q*vec2(6.0,3.0),ivec2(6,3),5u), B=cell((q+w2*0.010)*vec2(17.0,10.0),ivec2(17,10),6u), C=cell((q+w2*0.014)*vec2(46.0,32.0),ivec2(46,32),7u);
  float v=line(A.x,0.030+0.035*clamp(fade,0.0,1.0))*clamp(0.35+fade,0.0,1.0)+line(B.x,0.055)*0.52*clamp(fd2,0.0,1.0)+line(C.x,0.09)*0.20;
  float t=0.5+0.55*perlin(vec3(q,0.5)*5.0,5,8u)+0.35*perlin(vec3(q,0.5)*21.0,21,9u)+0.16*(B.y-0.5)+0.10*(C.y-0.5);
  float wr=0.5+0.42*perlin(vec3(q*vec2(1.0,1.0),0.4)*27.0,27,10u)+0.25*perlin(vec3(q,0.9)*61.0,61,11u);
  o=vec4(clamp(t,0.0,1.0),clamp(v,0.0,1.0),clamp(wr,0.0,1.0),1.0); }`;

// 셰이더 컴파일을 먼저 걸어 두고, 돌려준 함수를 부르면 굽는다
export function prepareTextures(renderer, { noiseSize = 128, aniso = 8 } = {}) {
  const P = { noise: new Pass(HASH + NOISE, { uZ: { value: 0 } }), rock: [new Pass(HASH + ROCK), new Pass(ROCK_N, { tH: { value: null } })], scales: [new Pass(HASH + SCALES), new Pass(SCALES_N, { tH: { value: null } })], vein: [new Pass(HASH + VEIN)] };
  Pass.warm(renderer, [P.noise, ...P.rock, ...P.scales, ...P.vein]);
  return () => {
    const an = Math.min(aniso, renderer.capabilities.getMaxAnisotropy());
    const u8 = Uint8Array.from(atob(blue), (c) => c.charCodeAt(0));
    const bn = new THREE.DataTexture(u8, 64, 64, THREE.RedFormat, THREE.UnsignedByteType, THREE.UVMapping, THREE.RepeatWrapping, THREE.RepeatWrapping, THREE.NearestFilter, THREE.NearestFilter);
    bn.needsUpdate = true;
    return { noise: noise3D(renderer, P.noise, noiseSize), rock: bake(renderer, P.rock, 1024, 1024, an), scales: bake(renderer, P.scales, 1024, 1024, an), vein: bake(renderer, P.vein, 1024, 1024, an), blue: bn };
  };
}
