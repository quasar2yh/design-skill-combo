// 로드 시 GPU에서 한 번 굽는 타일 텍스처. 외부 이미지를 쓰지 않는다.
// 1패스: 높이(HEIGHT) → 2패스: 기울기와 색 변조를 묶어 저장(PACK). 높이 함수를 한 번만 인라인해 D3D 컴파일을 짧게 유지한다.
const N = /* glsl */`
precision highp float; precision highp int; varying vec2 vUv;
vec2 h22(vec2 p, float per){ p=mod(p,per); vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973)); a+=dot(a,a.yzx+33.33); return fract((a.xx+a.yz)*a.zy); }
float h21(vec2 p, float per){ p=mod(p,per); vec3 a=fract(p.xyx*.1031); a+=dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z); }
float gn(vec2 p, float per){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*f*(f*(f*6.-15.)+10.); vec4 g;
  for(int k=0;k<4;k++){ vec2 o=vec2(k&1,k>>1); g[k]=dot(normalize(h22(i+o,per)-.4999),f-o); }
  return mix(mix(g.x,g.y,u.x),mix(g.z,g.w,u.x),u.y)*1.41; }
float fbm(vec2 p, float per, int oct){ float a=.5,s=0.; for(int i=0;i<oct;i++){ s+=a*gn(p,per); p*=2.; per*=2.; a*=.5; } return s; }
vec3 wor(vec2 p, float per){ vec2 i=floor(p), f=fract(p); float a=9.,b=9.; vec2 q=vec2(0); for(int k=0;k<9;k++){ vec2 o=vec2(k%3,k/3)-1.; vec2 r=o+h22(i+o,per)-f; float d=dot(r,r); if(d<a){b=a;a=d;q=o;} else b=min(b,d); } return vec3(sqrt(a),sqrt(b),h21(i+q+7.,per)); }
`;
// 돌: R 높이, GB 기울기, A 결(거칠기/색 변조)
const STONE_H = N + /* glsl */`
void main(){ vec2 u=vUv; vec2 w=u+.020*vec2(fbm(u*6.+3.,6.,3),fbm(u*6.+9.,6.,3));
  float h=.62*fbm(u*3.,3.,4)+.16*fbm(w*14.,14.,4);
  float m=smoothstep(-.12,.26,fbm(u*5.+5.,5.,3));
  float P=13., G=.20, lo=.05, hi=.34, th=.42;              // 풍화로 패인 구멍: 크기가 다른 세 무리
  for(int i=0;i<3;i++){ vec3 a=wor(w*P+float(i)*.3,P); h-=G*mix(.25,1.,i<2?m:1.)*smoothstep(hi,lo,a.x)*step(th,a.z); P=i==0?31.:67.; G*=.48; hi+=.04; lo+=.03; th-=.06; }
  h+=.050*fbm(vec2(u.x*9.+u.y*3.,u.y*46.),92.,2)*smoothstep(.06,-.14,fbm(u*4.+1.7,4.,2)); // 정 자국
  vec3 k=wor(w*4.+.5*vec2(fbm(u*9.,9.,3),fbm(u*9.+4.,9.,3)),4.); h-=.16*smoothstep(.040,.0,k.y-k.x)*smoothstep(-.02,.16,fbm(u*3.+8.,3.,2)); // 금
  h+=.034*mix(.45,1.3,m)*fbm(u*90.,90.,3)+.010*gn(u*256.,256.);
  gl_FragColor=vec4(h,0.,0.,1.); }`;
const MOSS_H = N + /* glsl */`
void main(){ vec2 u=vUv; vec2 w=u+.03*vec2(fbm(u*8.,8.,3),fbm(u*8.+4.,8.,3)); float h=.35*fbm(u*4.,4.,3),P=8.,G=.62;
  for(int i=0;i<3;i++){ vec3 a=wor(w*P,P); h+=G*(1.-a.x*a.x*1.1)*(.6+.4*a.z); P=i==0?19.:47.; G*=.52; }
  h+=.11*fbm(u*128.,128.,2); gl_FragColor=vec4(h,0.,0.,1.); }`;
const PACK = N + /* glsl */`
uniform sampler2D tH; uniform vec4 uP; // x 높이배율, y 기울기배율, z 결 주파수, w 높이 오프셋
void main(){ ivec2 s=textureSize(tH,0), p=ivec2(gl_FragCoord.xy); ivec2 X=ivec2(1,0),Y=ivec2(0,1);
  #define T(o) texelFetch(tH,(p+(o)+s)%s,0).r
  float h=T(ivec2(0)); vec2 d=vec2(T(X)-T(-X),T(Y)-T(-Y))*float(s.x)*.5;
  float f=.5+.9*fbm(vUv*uP.z,uP.z,4)+.35*gn(vUv*uP.z*4.,uP.z*4.);
  gl_FragColor=clamp(vec4(uP.w+h*uP.x,.5+d*uP.y,f),0.,1.); }`;
export const STONE = { size: 1024, height: STONE_H, pack: PACK, p: [0.72, 0.030, 48, 0.5] };
export const MOSS = { size: 512, height: MOSS_H, pack: PACK, p: [0.62, 0.022, 16, 0.0] };
// 범용: R 큰 얼룩, G 중간 얼룩, B 지의류 반점, A 세로 흘러내림
export const NOISE = { size: 512, frag: N + /* glsl */`
void main(){ vec2 u=vUv; float r=.5+1.05*fbm(u*4.,4.,6); float g=.5+1.05*fbm(u*9.+3.3,9.,6);
  vec2 w=u+.03*vec2(fbm(u*7.,7.,4),fbm(u*7.+2.,7.,4)); vec3 a=wor(w*11.,11.),b=wor(w*23.,23.); float sp=max(smoothstep(.44,.30,a.x)*step(.55,a.z),.8*smoothstep(.42,.28,b.x)*step(.62,b.z)); sp*=.72+.5*fbm(u*40.,40.,3);
  float s=.5+1.1*(fbm(vec2(u.x*26.,u.y*2.),26.,2)*.6+fbm(vec2(u.x*58.+u.y,u.y*3.),58.,2)*.4+.35*fbm(u*6.,6.,3));
  gl_FragColor=clamp(vec4(r,g,sp,s),0.,1.); }` };
