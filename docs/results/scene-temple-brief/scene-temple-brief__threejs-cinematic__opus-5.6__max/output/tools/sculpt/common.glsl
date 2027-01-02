// SDF 조각용 공용 함수
#define PI 3.14159265
float hash1(float n){ return fract(sin(n)*43758.5453); }
float hash2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float hash3(vec3 p){ p=fract(p*0.3183099+.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vnoise(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(mix(hash3(i+vec3(0,0,0)),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm3(vec3 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*(vnoise(p)-.5); p=p*2.03+vec3(13.1,7.7,3.3); a*=.5; } return s; }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
float sdSphere(vec3 p,float r){ return length(p)-r; }
float sdEll(vec3 p,vec3 r){ float k0=length(p/r), k1=length(p/(r*r)); return k0*(k0-1.)/max(k1,1e-4); }
float sdBox(vec3 p,vec3 b){ vec3 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.); }
float sdRBox(vec3 p,vec3 b,float r){ return sdBox(p,b-r)-r; }
float sdBox2(vec2 p,vec2 b){ vec2 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,q.y),0.); }
float sdCaps(vec3 p,vec3 a,vec3 b,float r){ vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-r; }
float sdCone2(vec3 p,vec3 a,vec3 b,float r1,float r2){ vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-mix(r1,r2,h); }
float sdCylZ(vec3 p,float r,float h){ vec2 d=vec2(length(p.xy)-r,abs(p.z)-h); return min(max(d.x,d.y),0.)+length(max(d,0.)); }
float sdCylY(vec3 p,float r,float h){ vec2 d=vec2(length(p.xz)-r,abs(p.y)-h); return min(max(d.x,d.y),0.)+length(max(d,0.)); }
float sdTorZ(vec3 p,float R,float r){ return length(vec2(length(p.xy)-R,p.z))-r; }
float extr(float d2,float z,float h){ vec2 w=vec2(d2,abs(z)-h); return min(max(w.x,w.y),0.)+length(max(w,0.)); }
float sdSeg2(vec2 p,vec2 a,vec2 b){ vec2 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h); }
// 2차 베지어 거리(근사: 구간 분할)
float sdBez2(vec2 p,vec2 a,vec2 b,vec2 c){ float d=1e5; vec2 q=a; for(int i=1;i<=10;i++){ float t=float(i)/10.; vec2 n=mix(mix(a,b,t),mix(b,c,t),t); d=min(d,sdSeg2(p,q,n)); q=n; } return d; }
// 스퀘어 나선(계단 무늬)
float fret(vec2 p,float s){ p/=s; float d=1e5;
  d=min(d,sdBox2(p-vec2(0.,-.80),vec2(.92,.12)));
  d=min(d,sdBox2(p-vec2(-.80,0.),vec2(.12,.92)));
  d=min(d,sdBox2(p-vec2(0.,.80),vec2(.92,.12)));
  d=min(d,sdBox2(p-vec2(.80,.25),vec2(.12,.67)));
  d=min(d,sdBox2(p-vec2(.18,-.36),vec2(.72,.12)));
  d=min(d,sdBox2(p-vec2(-.34,-.02),vec2(.12,.44)));
  d=min(d,sdBox2(p-vec2(.03,.36),vec2(.45,.12)));
  return d*s; }
