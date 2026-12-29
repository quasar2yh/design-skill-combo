// The cloud sea: a raymarched deck below the camera, half resolution, accumulated over time.
// Its height field, the 3D noise that breaks it up, and the forces the dragon puts on it (push, swirl) live here.
import * as THREE from 'three';
import { uni, pass, target, HASH, v2, v3, v4 } from './gl.js';
import { SKY, HAZE, SHADOW } from './shade.js';

uni('uDeck', v4(9, 11, 14, .20));       // mean top height, broad swell, billow height, extinction 1/m
uni('uDeck2', v4(0, 22, 9, 2.8));         // cloud clock, 3D bulge, 3D detail, edge softness (m)
uni('uMist', v4(.0025, 14, 0, 0));      // thin veil over the deck: density, scale height, collar height at the peak, collar radius
uni('uKeyD', v3(0, .1, -1)); uni('uKeyC', v3()); uni('uCAmbT', v3()); uni('uCAmbB', v3());
uni('uPush', v4());                     // wing gust: centre x,z, front radius, rim height
uni('uPush2', v4(0, 14, 0, 0));         // cleared depth behind the front, rim width, outward slip
uni('uVort', v4());                     // swirl: twist (rad), radius, arm height, funnel depth
uni('uVort2', v4());                    // swirl centre x,z, phase, number of arms
uni('uForce', 1);                       // 1 = the dragon's forces act fully, 0 = undisturbed deck
uni('uCamP', v3()); uni('uNF', v2(.3, 20000));
uni('uFrame', 0);
uni('uQual', v4(96, .012, 2.4, 5));     // march: steps, step per metre of distance, smallest step, steps towards the light

export const DECK = /* glsl */`
uniform sampler2D tN2; uniform sampler3D tN3;
uniform vec4 uDeck, uDeck2, uMist, uPush, uPush2, uVort, uVort2; uniform float uForce;
vec2 windAt(){ return vec2(-3.1, 1.3)*uDeck2.x; }
vec2 advect(vec2 p){ if (uForce < 0.004) return p;                               // where the cloud now at p used to be
  if (uVort.x != 0.0){ vec2 d = p - uVort2.xy; float r = length(d), a = uVort.x*exp(-r/uVort.y)*smoothstep(0.0, uVort.y*0.12, r); float s = sin(a), c = cos(a); p = uVort2.xy + mat2(c, s, -s, c)*d; }
  if (uPush.z > 0.0){ vec2 d = p - uPush.xy; float r = length(d) + 1e-3; p -= d/r*uPush2.z*smoothstep(uPush.z + uPush2.y*2.5, uPush.z*0.35, r); }
  return p;
}
float forces(vec2 p){                              // height added or removed by the dragon
  float h = 0.0, clear = smoothstep(0.75, 1.45, length((p - vec2(-5.0, 56.0))/vec2(44.0, 50.0)));                    // the view from the camera to the peak stays open
  if (uPush.z > 0.0){ vec2 d = p - uPush.xy; float r = length(d), an = atan(d.y, d.x), lob = 0.72 + 0.28*sin(an*5.0 + 1.3) + 0.20*sin(an*11.0 + uPush.z*0.05);
    float k = (r - uPush.z)/uPush2.y; h += uPush.w*lob*exp(-k*k*(k > 0.0 ? 1.0 : 0.55))*mix(clear, 1.0, 0.12); h -= uPush2.x*smoothstep(uPush.z, uPush.z - uPush2.y*1.6, r); }
  if (uVort.z != 0.0 || uVort.w != 0.0){ vec2 d = p - uVort2.xy; float r = length(d), an = atan(d.y, d.x), R = uVort.y;
    float arm = smoothstep(-0.95, 0.35, sin(an*uVort2.w - log(max(r, 2.0)/8.0)*7.6 + uVort2.z));
    h += uVort.z*(arm - 0.72)*smoothstep(R*0.24, R*0.50, r)*exp(-r*r/(R*R*3.6))*clear; h -= uVort.w*exp(-r*r/(R*R*0.30)); }
  return h;
}
float topH(vec2 p, float lod){
  vec2 q = advect(p) + windAt();
  float a = textureLod(tN2, q/4300.0 + vec2(0.13, 0.41), lod).r, b = textureLod(tN2, vec2(q.y, -q.x)/1350.0 + 0.37, lod).g;
  if (uForce < 0.999 && uForce > 0.004){ vec2 u = p + windAt(); a = mix(textureLod(tN2, u/4300.0 + vec2(0.13, 0.41), lod).r, a, uForce); b = mix(textureLod(tN2, vec2(u.y, -u.x)/1350.0 + 0.37, lod).g, b, uForce); }
  float h = uDeck.x + (a - 0.5)*2.0*uDeck.y + (b - 0.46)*2.0*uDeck.z;
  float r = length(p); h += uMist.z*exp(-r*r/(uMist.w*uMist.w + 1.0));     // clouds lap up around the peak
  return uForce > 0.004 ? h + forces(p)*uForce : h;
}
float broken(float d, vec3 w, float lod, float fine){
  d += (textureLod(tN3, w/250.0, lod).r - 0.5)*2.0*uDeck2.y;
  if (fine > 0.0 && d > -uDeck2.z*1.6){ d += (textureLod(tN3, w/118.0 + 0.31, lod).g - 0.40)*2.0*uDeck2.z*fine; d += (textureLod(tN3, w/37.0 + vec3(0.0, uDeck2.x*0.012, 0.0), lod).g - 0.40)*0.80*uDeck2.z*fine; }
  return d;
}
float deckD(vec3 p, float h, float lod, float fine){  // metres below the broken-up surface (negative = clear air)
  vec2 q = advect(p.xz) + windAt(); vec3 w = vec3(q.x, p.y*1.25 - uDeck2.x*1.1, q.y); float d = broken(h - p.y, w, lod, fine);
  if (uForce < 0.999 && uForce > 0.004){ q = p.xz + windAt(); d = mix(broken(h - p.y, vec3(q.x, w.y, q.y), lod, fine), d, uForce); }      // the loop: the stirred deck melts into the calm one
  return d;
}
float deck(vec3 p, float h, float lod, float fine){ return clamp(deckD(p, h, lod, fine)/uDeck2.w, 0.0, 1.0); }
`;

const MARCH = /* glsl */`
layout(location = 0) out vec4 oC; layout(location = 1) out vec4 oD;
uniform sampler2D tDepth; uniform vec3 uCamP, uCamR, uCamU, uCamF, uKeyD, uKeyC, uCAmbT, uCAmbB; uniform vec2 uNF; uniform float uFrame, uPx; uniform vec4 uQual;
${HASH}${SKY}${HAZE}${SHADOW}${DECK}
const float FAR = 2600.0;
float hg(float c, float g){ float g2 = g*g; return (1.0 - g2)/pow(1.0 + g2 - 2.0*g*c, 1.5); }
float odTo(vec3 p, float lod){                     // optical depth towards the light, steps grow with distance
  float od = 0.0, s = 5.0, t = 3.0;
  int n = int(uQual.w); float grow = uQual.w > 4.5 ? 2.1 : 2.7; for (int i = 0; i < n; i++){ vec3 r = p + uKeyD*t; float h = topH(r.xz, 0.0); if (r.y - h < uDeck2.y) od += deck(r, h, lod + 1.0, 0.0)*s; t += s; s *= grow; }
  return od*uDeck.w;
}
vec3 glow(float od, float mu){                     // three octaves of scattering
  float m = 0.0, a = 1.0, b = 1.0, c = 1.0;
  for (int k = 0; k < 3; k++){ float ph = mix(hg(mu, 0.62*c), hg(mu, -0.18*c), 0.45); m += a*exp(-od*b)*(0.60 + 0.40*ph); a *= 0.52; b *= 0.30; c *= 0.52; }
  return uKeyC*m;
}
void main(){
  vec2 uv = vUv; float d0 = textureLod(tDepth, uv, 0.0).r;
  float zS = uNF.x*uNF.y/(uNF.y - d0*(uNF.y - uNF.x));
  vec3 rd0 = uCamF + uCamR*(uv.x*2.0 - 1.0) + uCamU*(uv.y*2.0 - 1.0); float L0 = length(rd0); vec3 rd = rd0/L0, ro = uCamP;
  bool sky = d0 >= 0.9999999; float tS = sky ? 1e9 : zS*L0;
  float mu = dot(rd, uKeyD), top = uDeck.x + uDeck.y*0.8 + uDeck.z + uDeck2.y*0.95 + max(uPush.w, 0.0)*1.2 + max(uVort.z, 0.0) + uMist.z + uMist.y*1.2;
  float t0 = 0.0, t1 = min(tS, FAR);
  if (ro.y > top){ if (rd.y > -1e-4) t1 = -1.0; else t0 = (ro.y - top)/(-rd.y); } else if (rd.y > 0.0) t1 = min(t1, (top - ro.y)/rd.y);
  float jit = ign(gl_FragCoord.xy + 5.588238*mod(uFrame, 64.0));
  vec3 C = vec3(0.0); float T = 1.0, wT = 0.0, wD = 0.0, tEnd = 0.0;
  if (t1 > t0){
    float t = t0 + jit*clamp(t0*0.012, 1.5, 24.0), pad = uDeck2.y + uDeck2.z*0.6, slope = 1.0/(max(-rd.y, 0.0) + 0.55 + min((abs(uPush.w) + uVort.z)*0.035, 0.9)*uForce);      // steeper surfaces need shorter jumps
    int steps = int(uQual.x); for (int i = 0; i < steps; i++){
      if (t > t1 || T < 0.012) break;
      vec3 p = ro + rd*t; float lod = max(log2(t/900.0), 0.0), h = topH(p.xz, lod*0.8), above = p.y - h;
      float st = clamp(t*uQual.y, uQual.z, 80.0), d = above > pad ? pad - above : deckD(p, h, lod, t < 1400.0 ? 1.0 : 0.0);
      if (d <= 0.0){                               // clear air: jump by the distance to the surface, but gather the thin veil on the way
        float jump = max(-d*0.85*slope, st);
        if (above < uMist.y*4.0 && t < 900.0){ jump = min(jump, max(8.0, t*0.05));
          float n = textureLod(tN3, vec3(mix(p.xz, advect(p.xz), smoothstep(0.0, 1.0, uForce)) + windAt()*1.6, p.y - uDeck2.x*2.0).xzy/150.0, lod).b;
          float od = uMist.x*exp(-max(above, 0.0)/uMist.y)*smoothstep(0.32, 0.78, n)*jump;
          if (od > 1e-4){ float a = 1.0 - exp(-od), sh = shadowTap(p); vec3 c = uKeyC*(0.30 + 0.34*hg(mu, 0.62))*sh + mix(uCAmbB, uCAmbT, 0.8); c = mix(hazeCol(rd), c, exp(-hazeOD(ro, rd, t))); C += T*a*c; wT += T*a*t; wD += T*a; T *= 1.0 - a; } }
        t += jump; continue; }
      float dn = min(d/uDeck2.w, 1.0), od = dn*uDeck.w*st, a = 1.0 - exp(-od);
      float ol = odTo(p, lod), sh = t < 400.0 ? shadowTap(p) : 1.0;
      float up = deck(p + vec3(0.0, 8.0, 0.0), h, lod + 0.5, 0.0), dome = mix(1.0, 0.30, up)*exp(-max(h - p.y, 0.0)*0.022);     // how much sky the point sees
      vec3 c = glow(ol + dn*0.25, mu)*mix(0.10, 1.0, sh)*mix(0.80, 1.0, exp(-od*0.6)) + mix(uCAmbB, uCAmbT, dome*dome*(1.6 - 0.6*dome));
      c = mix(hazeCol(rd), c, exp(-hazeOD(ro, rd, t)));
      C += T*a*c; wT += T*a*t; wD += T*a; T *= 1.0 - a;
      t += st;
    }
    tEnd = t;
  }
  // beyond the march: the deck as a lit relief seen through a lot of air
  if (rd.y < -1e-4 && T > 0.012){ float tp = (ro.y - uDeck.x)/(-rd.y);
    if (tp > 0.0 && tp < tS && tEnd < tS && tp > tEnd*0.6){ vec2 xz = ro.xz + rd.xz*tp, s = normalize(uKeyD.xz)*60.0; float lod = clamp(log2(tp/1800.0), 0.0, 5.0);
      #define REL(v) (topH(v, lod) + (textureLod(tN3, vec3((v).x + windAt().x, uDeck.x*1.25, (v).y + windAt().y)/250.0, lod).r - 0.5)*2.0*uDeck2.y)
      float h = REL(xz), g = clamp(0.55 + (h - REL(xz + s))*0.030, 0.0, 1.25), hh = clamp((h - uDeck.x)/46.0 + 0.5, 0.0, 1.0);
      vec3 c = glow(2.2*(1.15 - g), mu)*mix(0.25, 1.0, g) + mix(uCAmbB, uCAmbT, hh); c = mix(hazeCol(rd), c, exp(-hazeOD(ro, rd, tp)));
      C += T*c; wT += T*tp; wD += T; T = 0.0; } }
  oC = vec4(C, 1.0 - T); oD = vec4(wD > 1e-3 ? wT/wD : min(tS, 60000.0), sky ? 60000.0 : zS, 0.0, 1.0);
  if (!(oC.r + oC.g + oC.b + oC.a < 1e4)) oC = vec4(0.0);
}`;

// accumulation over time; at an outline only samples that lie in front of the same surface are mixed, or the sky would shine through as a rim
const RESOLVE = /* glsl */`
layout(location = 0) out vec4 oC; layout(location = 1) out vec4 oD;
uniform sampler2D tCur, tCurD, tHist, tHistD; uniform mat4 uPrevVP; uniform vec3 uCamP, uCamR, uCamU, uCamF; uniform vec2 uTA;
float same(float a, float b){ return step(abs(a - b), 0.10*min(a, b) + 0.4); }
void main(){
  ivec2 p = ivec2(gl_FragCoord.xy), sz = textureSize(tCur, 0) - 1; vec4 c = texelFetch(tCur, p, 0), d = texelFetch(tCurD, p, 0); oD = d;
  vec3 rd = normalize(uCamF + uCamR*(vUv.x*2.0 - 1.0) + uCamU*(vUv.y*2.0 - 1.0)); vec4 q = uPrevVP*vec4(uCamP + rd*min(d.x, 30000.0), 1.0); vec2 u = q.xy/q.w*0.5 + 0.5;
  vec4 m = c, s = c*c; float n = 1.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) if (x != 0 || y != 0){ ivec2 t = clamp(p + ivec2(x, y), ivec2(0), sz); float k = same(texelFetch(tCurD, t, 0).y, d.y); vec4 v = texelFetch(tCur, t, 0); m += v*k; s += v*v*k; n += k; }
  m /= n; s = sqrt(max(s/n - m*m, 0.0));
  vec2 g = u*vec2(sz + 1) - 0.5, f = fract(g); ivec2 b = ivec2(floor(g)); vec4 h = vec4(0.0); float hw = 0.0; for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++){ ivec2 t = clamp(b + ivec2(x, y), ivec2(0), sz); float k = (x == 0 ? 1.0 - f.x : f.x)*(y == 0 ? 1.0 - f.y : f.y)*same(texelFetch(tHistD, t, 0).y, d.y); h += texelFetch(tHist, t, 0)*k; hw += k; }
  bool lost = q.w <= 0.0 || hw < 0.04 || any(lessThan(u, vec2(0.0))) || any(greaterThan(u, vec2(1.0))); h = clamp(h/max(hw, 1e-3), m - s*1.35 - 0.002, m + s*1.35 + 0.002);
  oC = lost ? mix(c, m, 0.75) : mix(mix(c, m, uTA.y), h, uTA.x);
}`;

export class Clouds {
  constructor(renderer, quad, q) {
    this.r = renderer; this.quad = quad; this.first = 0; this.frame = 0; this.quality(q);
    this.march = pass(MARCH, { tDepth: { value: null } });
    this.resolve = pass(RESOLVE, { tCur: { value: null }, tCurD: { value: null }, tHist: { value: null }, tHistD: { value: null }, uPrevVP: { value: new THREE.Matrix4() }, uTA: { value: v2(.9, 0) } });
  }
  quality(q) { this.q = q; uni('uQual').value.set(q.steps, q.stepK, q.stepMin, q.light); }
  setSize(w, h) {
    for (const t of [this.cur, this.a, this.b]) t?.dispose(); const o = { count: 2 };
    this.cur = target(w, h, o); this.a = target(w, h, o); this.b = target(w, h, o); this.reset();
  }
  reset() { this.first = 0; }                          // called on every cut: no history across an edit
  render(depth, vp) {
    const n = this.first === 0 ? this.q.warm : 1;      // the first frame after a cut converges on the spot
    for (let i = 0; i < n; i++) {
      uni('uFrame').value = this.frame++;
      this.march.uniforms.tDepth.value = depth; this.quad.draw(this.march, this.cur);
      const u = this.resolve.uniforms; u.tCur.value = this.cur.textures[0]; u.tCurD.value = this.cur.textures[1]; u.tHist.value = this.a.textures[0]; u.tHistD.value = this.a.textures[1];
      if (this.first === 0) u.uPrevVP.value.copy(vp);
      const k = this.first; u.uTA.value.set(k === 0 ? 0 : Math.min(k / (k + 1), this.q.hist), k < 3 ? .5 : .12);
      this.quad.draw(this.resolve, this.b); [this.a, this.b] = [this.b, this.a]; this.first++;
    }
    this.resolve.uniforms.uPrevVP.value.copy(vp);
  }
  get color() { return this.a.textures[0]; }
  get dist() { return this.a.textures[1]; }
}
