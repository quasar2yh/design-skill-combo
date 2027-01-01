// 모든 표면 질감은 시작할 때 GPU에서 한 번 구워 쓴다. 이미지 파일 없음.
import {
  Data3DTexture,
  DataTexture,
  HalfFloatType,
  LinearFilter,
  LinearMipmapLinearFilter,
  RedFormat,
  RepeatWrapping,
  RGBAFormat,
  UnsignedByteType,
  WebGLRenderTarget,
} from 'three';
import { draw, pass } from './gl.js';
import { rng } from './math.js';

const NOISE = /* glsl */ `
uvec2 _h(uvec2 v){ v = v*1664525u+1013904223u; v.x += v.y*1664525u; v.y += v.x*1664525u; v ^= v>>16u; v.x += v.y*1664525u; v.y += v.x*1664525u; v ^= v>>16u; return v; }
vec2 h22(ivec2 p, ivec2 per, int s){ p = ((p % per) + per) % per; return vec2(_h(uvec2(p + ivec2(s*131, s*57)) + 7u) >> 8u) / 16777215.; }
float h21(ivec2 p, ivec2 per, int s){ return h22(p, per, s).x; }
float gn(vec2 p, ivec2 per, int s){
  ivec2 i = ivec2(floor(p)); vec2 f = p - vec2(i);
  vec2 u = f*f*f*(f*(f*6.-15.)+10.); float r[4];
  for(int k=0;k<4;k++){ ivec2 o = ivec2(k&1, k>>1); float a = h21(i+o, per, s)*6.2831853; r[k] = dot(vec2(cos(a), sin(a)), f - vec2(o)); }
  return mix(mix(r[0], r[1], u.x), mix(r[2], r[3], u.x), u.y) * 1.42;
}
float fbm(vec2 p, ivec2 per, int oct, int s){ float a=.5, v=0.; for(int i=0;i<oct;i++){ v += a*gn(p, per, s+i); p *= 2.; per *= 2; a *= .5; } return v; }
float ridged(vec2 p, ivec2 per, int oct, int s){ float a=.5, v=0.; for(int i=0;i<oct;i++){ v += a*(1.-abs(gn(p, per, s+i))*1.6); p *= 2.; per *= 2; a *= .5; } return v; }
// x: F1, y: F2, z: 셀 난수, w: 셀 난수2
vec4 wor(vec2 p, ivec2 per, int s, float jit){
  ivec2 i = ivec2(floor(p)); vec2 f = p - vec2(i); vec4 r = vec4(9.,9.,0.,0.);
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ ivec2 o = ivec2(x,y); vec2 h = h22(i+o, per, s); float d = length(vec2(o) + .5 + (h-.5)*jit - f); if(d<r.x){ r.y=r.x; r.x=d; r.zw=h22(i+o, per, s+9); } else if(d<r.y) r.y=d; }
  return r;
}
float sst(float a, float b, float x){ return smoothstep(a,b,x); }
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,s,-s,c); }
float bx(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
float seg(vec2 p, vec2 a, vec2 b){ vec2 d=b-a; return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.)); }
`;

// 각 질감: vec4 H(uv) → x 높이, yzw 보조 마스크 / vec4 C(uv, h, cav) → rgb 색(선형), a 거칠기
const SETS = {
  // 풍화된 사암·석회암
  stone: {
    size: 1024,
    bump: 7,
    glsl: `
    vec4 H(vec2 uv){
      vec2 w = vec2(fbm(uv*3., ivec2(3), 4, 11), fbm(uv*3., ivec2(3), 4, 23));
      vec2 p = uv + w*.07;
      float big = fbm(p*4., ivec2(4), 7, 1);
      float strata = fbm(vec2(p.x*3., p.y*22.), ivec2(3,22), 4, 41)*.35;
      vec4 a = wor(p*19., ivec2(19), 5, 1.); vec4 b = wor(p*47., ivec2(47), 6, 1.);
      float pa = sst(.34,.0,a.x)*step(.84,a.z)*(.4+.6*a.w); float pb = sst(.36,.04,b.x)*step(.72,b.z)*(.4+.6*b.w);
      vec2 w2 = vec2(fbm(uv*16., ivec2(16), 3, 17), fbm(uv*16., ivec2(16), 3, 19)); vec4 c = wor(uv*3.+w*.55+w2*.10, ivec2(3), 31, 1.);
      float crack = sst(.030+.03*w.x,.0,c.y-c.x)*sst(.08,.42,fbm(uv*2., ivec2(2), 3, 71)+w2.y*.3);
      float grain = gn(uv*95., ivec2(95), 2)*.6 + gn(uv*190., ivec2(190), 3)*.5 + gn(uv*380., ivec2(380), 4)*.35; big += ridged(p*6., ivec2(6), 4, 81)*.22-.12;
      float h = .55 + big*.42 + strata*.22 - pa*.15 - pb*.06 - crack*.26 + grain*.03;
      float lich = sst(.12,.34, fbm(uv*6.+w*2., ivec2(6), 5, 91))*sst(-.1,.25,fbm(uv*2., ivec2(2), 3, 95));
      return vec4(h, max(max(pa*.8,pb*.5),crack*.8), lich, sst(-.25,.45,fbm(vec2(uv.x*5.,uv.y*2.)+w, ivec2(5,2), 5, 61)));
    }
    vec4 C(vec2 uv, vec4 h, float cav){
      float t = fbm(uv*9., ivec2(9), 5, 51)*.5+.5;
      vec3 c = mix(vec3(.235,.212,.182), vec3(.44,.40,.34), t);
      c = mix(c, vec3(.33,.235,.15), h.w*.45);
      c *= mix(1., .36, h.y); c *= .72 + .5*h.x;
      c = mix(c, mix(vec3(.43,.45,.37), vec3(.50,.47,.34), t), h.z*.42);
      c *= mix(.68, 1.1, cav);
      return vec4(c, clamp(.86 - .16*t + h.y*.14 + h.z*.08, .0, 1.));
    }`,
  },
  // 이끼·흙 (이끼 색과 결)
  moss: {
    size: 512,
    bump: 5,
    glsl: `
    vec4 H(vec2 uv){
      vec2 w = vec2(fbm(uv*5., ivec2(5), 3, 11), fbm(uv*5., ivec2(5), 3, 13));
      vec4 a = wor(uv*34.+w*2., ivec2(34), 3, 1.), b = wor(uv*71.+w*3., ivec2(71), 4, 1.);
      float cl = fbm(uv*6.+w, ivec2(6), 5, 8);
      float h = .5 + cl*.35 + (1.-a.x)*.22 + (1.-b.x)*.13 + gn(uv*200., ivec2(200), 9)*.05;
      return vec4(h, a.z, b.z, cl*.5+.5);
    }
    vec4 C(vec2 uv, vec4 h, float cav){
      vec3 c = mix(vec3(.034,.058,.012), vec3(.115,.155,.030), h.x*h.x*1.3);
      c = mix(c, vec3(.17,.15,.045), sst(.72,1.,h.y)*.5); c *= mix(.45,1.15,cav);
      return vec4(c, .95);
    }`,
  },
  // 나무껍질·뿌리 (v 방향이 길이)
  bark: {
    size: 1024,
    bump: 9,
    glsl: `
    vec4 H(vec2 uv){
      vec2 w = vec2(fbm(uv*vec2(4.,2.), ivec2(4,2), 4, 21), 0.);
      vec2 p = uv + w*.09;
      float r = ridged(vec2(p.x*13., p.y*2.), ivec2(13,2), 5, 1);
      float f = fbm(vec2(p.x*60., p.y*5.), ivec2(60,5), 3, 5);
      vec4 k = wor(uv*vec2(5.,3.)+w, ivec2(5,3), 9, 1.);
      float knot = sst(.3,.0,k.x)*step(.72,k.z);
      float ring = sst(.5,.9,abs(gn(vec2(uv.x*2., uv.y*36.), ivec2(2,36), 44)));
      float h = r*.72 + f*.13 + knot*.16 - ring*.07;
      return vec4(h, knot, ring, fbm(uv*5., ivec2(5), 4, 77)*.5+.5);
    }
    vec4 C(vec2 uv, vec4 h, float cav){
      vec3 c = mix(vec3(.062,.046,.034), vec3(.27,.225,.175), clamp(h.x*1.15-.12,0.,1.));
      c = mix(c, vec3(.21,.215,.17), sst(.52,.8,h.w)*.45); c *= mix(.35,1.1,cav);
      return vec4(c, .86);
    }`,
  },
  // 낙엽 깔린 숲 바닥
  litter: {
    size: 1024,
    bump: 8,
    glsl: `
    vec4 H(vec2 uv){
      float base = fbm(uv*7., ivec2(7), 6, 3);
      vec4 best = vec4(.18+base*.18, 0., 0., 0.);
      for(int L=0; L<4; L++){
        int N = 9 + L*3; vec2 p = uv*float(N); ivec2 c = ivec2(floor(p));
        for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){
          ivec2 q = c+ivec2(x,y); vec2 r = h22(q, ivec2(N), 100+L*7), r2 = h22(q, ivec2(N), 103+L*7);
          if(r2.y < .25) continue;
          vec2 d = rot(r.x*6.283 + r2.x*3.)*(p - vec2(q) - .5 - (r-.5)*.9);
          float len = mix(.42,.8,r2.x), wd = len*mix(.28,.5,r.y); float t = d.x/len;
          float e = abs(d.y) - wd*(1.-t*t)*(.75-.35*t);
          if(abs(t) < 1. && e < 0.){
            float curl = (-e/wd); float vein = sst(.045,.0,abs(d.y)) + .5*sst(.1,.0,abs(fract((d.x - abs(d.y)*.8)*9./len)-.5));
            float h = .36 + float(L)*.11 + (r2.x-.5)*.2 + d.x*(r.x-.5)*.5 + d.y*(r.y-.5)*.9 + curl*.05 - vein*.02;
            if(h > best.x) best = vec4(h, 1., r2.x, vein*.6);
          }
        }
      }
      return best;
    }
    vec4 C(vec2 uv, vec4 h, float cav){
      float n = fbm(uv*20., ivec2(20), 4, 15)*.5+.5;
      vec3 soil = mix(vec3(.022,.016,.010), vec3(.062,.044,.028), n);
      vec3 lf = mix(vec3(.105,.058,.022), vec3(.22,.135,.052), h.z); lf = mix(lf, vec3(.09,.105,.032), step(.8,h.z)*.8);
      vec3 c = mix(soil, lf*(.7+.5*n)*(1.-h.w*.3), h.y); c *= mix(.3,1.1,cav);
      return vec4(c, mix(.95,.7,h.y));
    }`,
  },
  // 회랑 부조 시트: 위 절반 = 상형 문자 띠, 아래 절반 = 큰 부조판 4종
  relief: {
    size: 2048,
    bump: 15,
    wrap: true,
    glsl: `
    float eye(vec2 p, float r){ float d = length(p); return max(sst(.018,.0,abs(d-r)-.012), sst(.02,.0,d-r*.42)); }
    float glyph(vec2 p, float id, float id2){ // p∈±.5
      float d = 9.;
      if(id < .16){ d = min(abs(length(p)-.24)-.045, length(p)-.09); d = min(d, bx(vec2(abs(p.x)-.34,p.y), vec2(.03,.22), .02)); }
      else if(id < .32){ float a = atan(p.y,p.x), r = length(p); d = abs(r-.06-.052*(a+3.1416)/1.5708*.72)-.032; d = min(d, abs(r-.36)-.03); }
      else if(id < .48){ d = min(eye(vec2(0.),0.)+9., min(abs(length(vec2(abs(p.x)-.16,p.y-.1))-.085)-.03, length(vec2(abs(p.x)-.16,p.y-.1))-.03)); d = min(d, bx(p-vec2(0.,-.18), vec2(.24,.05), .03)); d = min(d, bx(vec2(abs(p.x)-.08,p.y+.29), vec2(.035,.05), .02)); d = min(d, bx(p-vec2(0.,.01), vec2(.035,.09), .03)); d = min(d, bx(p-vec2(0.,.32), vec2(.3,.035), .02)); }
      else if(id < .64){ for(int i=0;i<3;i++) d = min(d, bx(p-vec2(0.,-.25+.18*float(i)), vec2(.32,.05), .03)); for(int i=0;i<3;i++) d = min(d, length(p-vec2(-.22+.22*float(i),.3))-.07); }
      else if(id < .8){ vec2 q = vec2(abs(p.x), p.y); d = bx(q-vec2(0.,-.3),vec2(.36,.05),.01); d = min(d, bx(q-vec2(0.,-.17),vec2(.27,.05),.01)); d = min(d, bx(q-vec2(0.,-.04),vec2(.18,.05),.01)); d = min(d, bx(q-vec2(0.,.12),vec2(.1,.09),.01)); d = min(d, length(p-vec2(0.,.33))-.07); }
      else { d = abs(bx(p, vec2(.3,.3), .05))-.03; d = min(d, abs(bx(rot(.785)*p, vec2(.15,.15), .02))-.03); d = min(d, length(p)-.055); }
      if(id2 > .6) d = min(d, length(p-vec2(.36,.36))-.05);
      return d;
    }
    float emb(float d, float w){ return sst(w, -w, d); }
    float band(vec2 uv, int row){ // 글자 8칸 + 뇌문 테두리 (uv.y 0..1)
      float h = 0.; vec2 p = uv*vec2(8.,1.);
      float y = uv.y;
      if(y > .22 && y < .78){
        vec2 q = vec2(p.x, (y-.22)/.56); ivec2 c = ivec2(floor(q)); vec2 f = fract(q)-.5; vec2 r = h22(ivec2(c.x, row), ivec2(8,4), 5);
        float fr = bx(f, vec2(.45,.46), .14); h = emb(fr,.012)*.55; h -= emb(abs(fr+.055)-.014,.008)*.3;
        h += emb(glyph(f*1.18, r.x, r.y),.02)*.4;
      } else {
        float s = y < .5 ? y/.22 : (1.-y)/.22; vec2 q = vec2(fract(uv.x*16.)-.5, s);
        h = emb(abs(s-.5)-.34,.02)*.35;
        float fx = q.x*(y<.5?1.:-1.); float d = min(bx(vec2(fx, s-.27),vec2(.4,.06),.01), min(bx(vec2(fx-.34,s-.5),vec2(.06,.28),.01), min(bx(vec2(fx-.06,s-.73),vec2(.33,.06),.01), min(bx(vec2(fx+.2,s-.6),vec2(.06,.17),.01), bx(vec2(fx-.02,s-.49),vec2(.17,.05),.01)))));
        h += emb(d,.02)*.45;
      }
      return h;
    }
    float skull(vec2 p){
      float d = length((p-vec2(0.,.1))/vec2(.33,.3))-1.; d *= .3; d = min(d, bx(p-vec2(0.,-.22), vec2(.19,.14), .08));
      float h = emb(d,.05)*.75 + .2*emb(d+.09,.08);
      vec2 q = vec2(abs(p.x),p.y); h -= emb(length((q-vec2(.135,.05))/vec2(1.,1.1))-.085,.02)*.7; h -= emb(bx(q-vec2(0.,-.085),vec2(.032,.045),.03),.014)*.6;
      float t = max(abs(p.y+.25)-.075, abs(p.x)-.16); h -= emb(max(abs(fract(p.x*13.)-.5)-.1, t),.03)*.35; h -= emb(max(abs(p.y+.25)-.009,abs(p.x)-.16),.01)*.35;
      return h;
    }
    float panel(vec2 p, int k){ // x∈±.5, y∈±.635
      float fr = bx(p, vec2(.475,.61), .03); float h = emb(abs(fr+.03)-.022,.008)*.6; h += emb(length(vec2((fract(p.x*12.)-.5)/12., abs(p.y)-.535))-.024,.01)*.45;
      if(fr > -.06) return h;
      if(k == 0){ // 고리눈 비의 신
        vec2 q = vec2(abs(p.x), p.y); float d = bx(p-vec2(0.,-.02), vec2(.3,.27), .12); h += emb(d,.03)*.35;
        float e = length(q-vec2(.14,.08)); h += emb(abs(e-.085)-.028,.012)*.45; h -= emb(e-.05,.02)*.3;
        h += emb(seg(p,vec2(0.,.1),vec2(0.,-.05))-.04,.02)*.35; h += emb(length(q-vec2(.045,-.07))-.035,.015)*.25;
        h += emb(abs(bx(p-vec2(0.,-.17), vec2(.19,.05),.05))-.018,.01)*.4; h += emb(bx(vec2(q.x-.15,p.y+.25),vec2(.022,.09),.02),.01)*.45; h += emb(bx(vec2(abs(q.x-.045)-.0,p.y+.235),vec2(.022,.05),.015),.01)*.4;
        float a = (p.x+.5)*11.; float top = .44-.35*p.x*p.x*1.4; h += emb(max(abs(fract(a)-.5)-.36, max(p.y-top,.27-p.y)*6.),.08)*.4; h += emb(abs(length(q-vec2(.385,-.02))-.05)-.02,.01)*.4;
      } else if(k == 1){ // 똬리 튼 뱀
        float a = atan(p.y,p.x), r = length(p); float t = (r - .055*(a+3.14159)/6.28318)/.11; float ring = fract(t)-.5; float id = floor(t);
        if(r < .43 && id >= 0.){ h += emb(abs(ring)-.36,.1)*.55; h -= emb(abs(length(vec2(fract(a*(3.+id*3.)+.5)-.5, ring*1.1))-.3)-.05,.06)*.2; }
        h += emb(length(p)-.05,.02)*.35; vec2 q = p-vec2(.28,-.36); h = max(h, emb(bx(q,vec2(.15,.075),.05),.015)*.8 - emb(length(q-vec2(-.02,.02))-.022,.012)*.5 - emb(abs(q.y+.03)-.006,.006)*step(-.06,q.x)*.4);
      } else if(k == 2){ // 해골 벽
        vec2 q = p*2.16; vec2 f = fract(q)-.5; if(abs(q.x)<1. && abs(q.y)<1.) h += skull(f*1.04)*.95;
      } else { // 태양 계단
        float r = length(p-vec2(0.,.08)), a = atan(p.y-.08,p.x); h += emb(r-.13,.02)*.35; h += emb(abs(r-.17)-.014,.008)*.4; float ry = abs(fract(a*16./6.28318)-.5); h += emb(max(ry-.42*(1.-(r-.19)/.17), max(.2-r, r-.36)),.06)*.45;
        vec2 q = p-vec2(0.,.08); h += emb(min(abs(length(vec2(abs(q.x)-.05,q.y-.025))-.022)-.008, bx(q-vec2(0.,-.045),vec2(.055,.012),.01)),.008)*.35;
        for(int i=0;i<4;i++) h = max(h, emb(bx(p-vec2(0.,-.4+.055*float(i)),vec2(.4-.085*float(i),.028),.004),.006)*(.35+.1*float(i)));
      }
      return h;
    }
    vec4 H(vec2 uv){
      float h; float wear = fbm(uv*vec2(10.,10.), ivec2(10), 5, 3);
      vec2 w = vec2(fbm(uv*14., ivec2(14), 3, 5), fbm(uv*14., ivec2(14), 3, 6))*.0035; vec2 p = uv + w;
      if(uv.y > .5){ h = band(vec2(p.x, fract(p.y*4.)), int(floor(p.y*4.))); }
      else { vec2 q = vec2(p.x*4., p.y*2.); int k = int(floor(q.x)) & 3; h = panel(vec2(fract(q.x)-.5, (clamp(q.y,0.,1.)-.5)*1.27), k); }
      float ch = sst(.16,.42, fbm(uv*23., ivec2(23), 4, 33)); h = mix(h, h*.35, ch*.75);
      h = h*.52 + wear*.05 + gn(uv*300., ivec2(300), 7)*.012 + .1;
      vec4 b = wor(uv*90., ivec2(90), 6, 1.); h -= sst(.34,.06,b.x)*step(.7,b.z)*.035;
      return vec4(h, ch, wear*.5+.5, 0.);
    }
    vec4 C(vec2 uv, vec4 h, float cav){ return vec4(vec3(h.x), cav); }`,
  },
  // 금화 더미 바탕: 겹겹이 쌓인 동전
  hoard: {
    size: 1024,
    bump: 7,
    glsl: `
    vec4 H(vec2 uv){ vec4 best = vec4(.1+.1*fbm(uv*9., ivec2(9), 4, 3), 0., 0., 0.);
      for(int L=0; L<5; L++){ int N = 11 + L; vec2 p = uv*float(N); ivec2 c = ivec2(floor(p)); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ ivec2 q = c+ivec2(x,y); vec2 r = h22(q, ivec2(N), 200+L*7), r2 = h22(q, ivec2(N), 203+L*7); vec2 d = p - vec2(q) - .5 - (r-.5)*.95; vec2 tl = (r2-.5)*1.15; d *= 1.+abs(tl)*.55; float R = .40+.08*r.x, l = length(d)/R; if(l < 1.){ float rim = sst(.05,.0,abs(l-.9)-.045); float dots = sst(.2,.0,length(vec2((l-.7)*2.4,(fract(atan(d.y,d.x)*3.183)-.5)*.5))-.1); float in2 = sst(.06,-.02,l-.34); float h = .25 + float(L)*.1 + (r2.x-.5)*.16 + dot(d,tl)*.55 + rim*.03 + dots*.016 + in2*.018; if(h > best.x) best = vec4(h, 1., r2.y, rim); } } }
      return best; }
    vec4 C(vec2 uv, vec4 h, float cav){ return vec4(vec3(cav), .25+.3*h.z); }`,
  },
  // 동전 (앞뒤 공용): 중앙 태양 얼굴 + 점 테두리
  coin: {
    size: 256,
    bump: 5,
    glsl: `
    vec4 H(vec2 uv){ vec2 p = uv*2.-1.; float r = length(p), a = atan(p.y,p.x); float h = sst(.045,.0,abs(r-.9)-.05)*.5;
      vec2 q = vec2(abs(p.x),p.y); h += sst(.03,.0,length(vec2(r-.74, (fract(a*24./6.28318)-.5)*.17))-.035)*.35;
      float ry = abs(fract(a*12./6.28318)-.5); h += sst(.03,-.03,max((ry-.45*(1.-(r-.36)/.26)), max(.36-r,r-.62)))*.35; h += sst(.05,-.02,r-.33)*.28;
      h -= sst(.02,.0,length((q-vec2(.12,.07))/vec2(1.3,1.))-.05)*.25; h -= sst(.02,.0,bx(p-vec2(0.,-.13),vec2(.11,.02),.02))*.25; h += sst(.02,.0,seg(p,vec2(0.,.06),vec2(0.,-.04))-.025)*.16;
      h += fbm(uv*8., ivec2(8), 4, 3)*.12; return vec4(h, 0., 0., 0.); }
    vec4 C(vec2 uv, vec4 h, float cav){ return vec4(vec3(cav), .3); }`,
  },
};

const passH = (g) => `${NOISE}${g}\nvarying vec2 vUv; void main(){ gl_FragColor = H(vUv); }`;
const passN = `varying vec2 vUv; uniform sampler2D tH; uniform float px, bump; void main(){
  vec4 h = texture2D(tH, vUv);
  float l = texture2D(tH, vUv-vec2(px,0.)).x, r = texture2D(tH, vUv+vec2(px,0.)).x, d = texture2D(tH, vUv-vec2(0.,px)).x, u = texture2D(tH, vUv+vec2(0.,px)).x;
  vec2 g = vec2(l-r, d-u)*bump; vec3 n = normalize(vec3(g, 1.));
  float cav = 0., w = 0.;
  for(int i=0;i<24;i++){ float a = float(i)*2.39996, s = sqrt(float(i)+.5)*3.2; float k = 1./(1.+s*.08); cav += clamp((texture2D(tH, vUv+vec2(cos(a),sin(a))*s*px).x - h.x)*9., -1., 1.)*k; w += k; }
  cav = clamp(1. - max(cav/w, -.25)*1.15, 0., 1.);
  gl_FragColor = vec4(n.xy*.5+.5, h.x, cav); }`;
const passC = (g) =>
  `${NOISE}${g}\nvarying vec2 vUv; uniform sampler2D tH, tN; void main(){ vec4 h = texture2D(tH, vUv); vec4 c = C(vUv, h, texture2D(tN, vUv).w); gl_FragColor = vec4(sqrt(max(c.rgb,0.)), c.a); }`;

const GOBO = `${NOISE} varying vec2 vUv; void main(){ float s=0.; for(int i=0;i<16;i++){ float a=float(i)*2.39996, r=sqrt(float(i)+.5)*.0026; vec2 uv=vUv+vec2(cos(a),sin(a))*r;
  vec2 w = vec2(fbm(uv*9., ivec2(9), 3, 5), fbm(uv*9., ivec2(9), 3, 6)); float big = fbm(uv*3.+w*.25, ivec2(3), 3, 1); vec4 c = wor(uv*26.+w*1.5, ivec2(26), 3, 1.);
  s += sst(.02,.13, big + (c.x-.42)*.34); } gl_FragColor = vec4(vec3(s/16.),1.); }`;

/** materials 를 먼저 병렬 컴파일해 두고, run() 에서 차례로 굽는다 */
export class TextureBaker {
  constructor(renderer, texScale = 1) {
    this.r = renderer;
    this.k = texScale;
    this.sets = Object.entries(SETS).map(([name, d]) => ({
      name,
      ...d,
      h: pass(passH(d.glsl)),
      c: pass(passC(d.glsl), { tH: { value: null }, tN: { value: null } }),
    }));
    this.n = pass(passN, { tH: { value: null }, px: { value: 0 }, bump: { value: 1 } });
    this.gobo = pass(GOBO);
    this.materials = [this.n, this.gobo, ...this.sets.flatMap((s) => [s.h, s.c])];
  }
  run() {
    const { r, k } = this,
      aniso = Math.min(4, r.capabilities.getMaxAnisotropy()),
      out = {};
    const rt8 = (s) => {
      const t = new WebGLRenderTarget(s, s, {
        type: UnsignedByteType,
        format: RGBAFormat,
        depthBuffer: false,
        generateMipmaps: true,
        minFilter: LinearMipmapLinearFilter,
        magFilter: LinearFilter,
        wrapS: RepeatWrapping,
        wrapT: RepeatWrapping,
      });
      t.texture.anisotropy = aniso;
      return t;
    };
    for (const s of this.sets) {
      const size = Math.max(256, s.size * k),
        h = new WebGLRenderTarget(size, size, {
          type: HalfFloatType,
          depthBuffer: false,
          minFilter: LinearFilter,
          magFilter: LinearFilter,
          wrapS: RepeatWrapping,
          wrapT: RepeatWrapping,
        }),
        n = rt8(size),
        c = rt8(size);
      draw(r, h, s.h);
      this.n.uniforms.tH.value = h.texture;
      this.n.uniforms.px.value = 1 / size;
      this.n.uniforms.bump.value = s.bump * (size / s.size);
      draw(r, n, this.n);
      s.c.uniforms.tH.value = h.texture;
      s.c.uniforms.tN.value = n.texture;
      draw(r, c, s.c);
      h.dispose();
      out[s.name + 'N'] = n.texture;
      out[s.name + 'C'] = c.texture;
    }
    const g = rt8(512);
    draw(r, g, this.gobo);
    out.gobo = g.texture;
    for (const m of this.materials) m.dispose();
    // 값 잡음: 2D(256²), 3D(32³)
    const R = rng(77),
      d2 = new Uint8Array(256 * 256 * 4);
    for (let i = 0; i < d2.length; i++) d2[i] = R() * 256;
    const n2 = new DataTexture(d2, 256, 256, RGBAFormat, UnsignedByteType);
    n2.wrapS = n2.wrapT = RepeatWrapping;
    n2.minFilter = n2.magFilter = LinearFilter;
    n2.needsUpdate = true;
    const d3 = new Uint8Array(32 ** 3);
    for (let i = 0; i < d3.length; i++) d3[i] = R() * 256;
    const n3 = new Data3DTexture(d3, 32, 32, 32);
    n3.format = RedFormat;
    n3.type = UnsignedByteType;
    n3.wrapS = n3.wrapT = n3.wrapR = RepeatWrapping;
    n3.minFilter = n3.magFilter = LinearFilter;
    n3.unpackAlignment = 1;
    n3.needsUpdate = true;
    out.noise2 = n2;
    out.noise3 = n3;
    return out;
  }
}
