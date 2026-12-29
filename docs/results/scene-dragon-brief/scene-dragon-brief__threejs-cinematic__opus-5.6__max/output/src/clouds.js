// The cloud sea: a half-resolution march through a billowing deck below the summit, plus the sun-shot mist round the
// ledge (it reads the shadow map, so the dragon throws beams through it). Accumulated over frames.
import * as THREE from 'three';
import { U, Pass, rt } from './core.js';
import { COMMON, SKYLOOK, HAZE, SHADOW } from './glsl/common.js';

export const CU = {
  uCloud: { value: new THREE.Vector4(0.075, 1.0, 1.0, 0) },     // extinction per metre, billow amount, erosion, drift (m)
  uMist: { value: new THREE.Vector4(0.0, 2.0, 7.0, 160) },      // density, base height, falloff height, reach
  uGust: { value: new THREE.Vector4(0, 0, 0, 0) },              // wing blast: radius, strength, ring width
  uGustC: { value: new THREE.Vector3() },
  uClear: { value: new THREE.Vector4(0, 0, 0, 0) },             // sphere kept free of cloud (camera)
  uVol: { value: 1 },
  uSoft: { value: 0.4 },                                        // metres by which the edge of the light in the mist is spread
};
export const CLOUD_FN = /* glsl */`
uniform vec4 uCloud;
float deckTop(vec2 p, float lod){
  vec2 w = p + vec2(0.86, 0.50)*uCloud.w; float r = length(p);
  float a = textureLod(tDeck, w/5200.0, lod).r, b = textureLod(tDeck, w/2300.0 + 0.37, lod).g, c = textureLod(tDeck, (w + 0.35*uCloud.w)/810.0 + 0.71, lod).g;
  float far = smoothstep(500.0, 2600.0, r);
  return uDeckY + ((a - 0.5)*70.0 + (b - 0.52)*110.0 + (c - 0.52)*64.0 + far*210.0*smoothstep(0.50, 0.80, a*0.45 + b*0.50))*uCloud.y - 26.0*exp(-r*r/60000.0);
}
// signed height below the billowing surface, metres; the noise pushes it about like cauliflower
float cloudH(vec3 p, float t, float h, bool fine){
  float lod = clamp(log2(max(t, 1.0)/800.0), 0.0, 5.0);
  vec3 q = p + vec3(0.86, 0.10, 0.50)*uCloud.w*1.2;
  h += (textureLod(tNoise3, q/310.0, lod*0.7).r - 0.60)*150.0*uCloud.z; if (h < -26.0) return h;
  h += (textureLod(tNoise3, q/86.0 + 0.3, lod).g - 0.55)*46.0*uCloud.z;
  if (fine && t < 2600.0) h += (textureLod(tNoise3, q/25.0, lod).b - 0.55)*15.0*uCloud.z*smoothstep(2600.0, 700.0, t);
  if (fine && t < 420.0) h += (textureLod(tNoise3, q/8.3 + 0.6, 0.0).b - 0.55)*5.5*uCloud.z*smoothstep(420.0, 140.0, t);
  return h;
}
float cloudD(vec3 p, float t, float h, bool fine){ return smoothstep(0.0, 13.0 + t*0.006, cloudH(p, t, h, fine))*uCloud.x; }
`;

export class Clouds {
  constructor(q) {
    this.q = q; this.i = 0; this.reset = true;
    const u = this.u = { ...U, ...CU, tDepth: { value: null }, uJit: { value: 0 }, uSteps: { value: new THREE.Vector3(q.cloudSteps, q.mistSteps, q.lightSteps) } };
    this.march = new Pass(`${COMMON}${SKYLOOK}${HAZE}${SHADOW}
      uniform highp sampler3D tNoise3; uniform sampler2D tDeck, tDepth; uniform mat4 uInvVP; uniform vec2 uRes; uniform float uJit, uVol, uSoft, uTime; uniform vec4 uMist, uGust, uClear; uniform vec3 uGustC, uSteps;
      ${CLOUD_FN}
      float hg(float c, float g){ float k = 1.0 + g*g - 2.0*g*c; return (1.0 - g*g)/(4.0*PI*k*sqrt(k)); }
      float mist(vec3 p){
        float n = textureLod(tNoise3, (p + vec3(uTime*2.6, -uTime*0.35, uTime*1.1))/38.0, 0.0).r, m = textureLod(tNoise3, (p + vec3(uTime*3.4, 0.0, uTime*1.5))/11.0, 0.0).g;
        float d = uMist.x*exp(-max(p.y - uMist.y, 0.0)/uMist.z)*smoothstep(0.30, 0.86, n*0.75 + m*0.32);
        if (uGust.y > 0.0){ vec3 r = p - uGustC; float l = length(r*vec3(1.0, 2.1, 1.0)); d += uGust.y*exp(-sq((l - uGust.x)/uGust.z))*(0.25 + 1.25*smoothstep(0.35, 0.8, n*0.5 + m*0.6)) ; }
        return d;
      }
      void main(){
        float z = textureLod(tDepth, vUv, 0.0).r; vec4 w = uInvVP*vec4(vUv*2.0 - 1.0, z*2.0 - 1.0, 1.0); vec3 P = w.xyz/w.w, v = P - uCam; float tm = length(v); vec3 rd = v/tm; bool sky = z > 0.9999999; if (sky) tm = 60000.0;
        float cs = dot(rd, uSun), jit = fract(ign(gl_FragCoord.xy) + uJit); vec3 L = vec3(0.0); float T = 1.0, tc = 0.0, wc = 0.0;
        vec3 up = irradiance(vec3(0.0, 1.0, 0.0)), sd = irradiance(normalize(vec3(rd.x, 0.15, rd.z)));
        // ---- mist round the ledge, lit through the shadow map
        if (uMist.x + uGust.y > 0.0 && uVol > 0.0){
          float te = min(tm, uMist.w), pm = mix(hg(cs, 0.72), hg(cs, 0.05), 0.45)*4.0*PI*0.32, pv = 0.0; vec3 amb = (up*0.5 + sd*0.5)*0.85;
          int nm = int(uSteps.y); for (int i = 0; i < nm; i++){
            float f = (float(i) + jit)/uSteps.y, t = te*f*sqrt(f), nt = (float(i) + 1.0 + jit)/uSteps.y, dt = te*(nt*sqrt(nt) - f*sqrt(f)); vec3 p = uCam + rd*t; float d = mist(p)*uVol; if (d < 1e-5) continue;
            float s = shadowTap(p + vec3(0.0, (fract(jit*7.13 + float(i)*0.618) - 0.5)*uSoft, 0.0)), st = exp(-d*dt); vec3 S = uSunCol*s*pm + amb; L += T*(1.0 - st)*S; tc += T*(1.0 - st)*t; wc += T*(1.0 - st); T *= st;
          }
        }
        // ---- the deck
        float topM = uDeckY + 330.0*uCloud.y, botM = uDeckY - 260.0; float t = 0.0, t1 = tm;
        if (uCam.y > topM){ if (rd.y > -1e-4) t = 1e9; else t = (topM - uCam.y)/rd.y; } else if (rd.y > 1e-4) t1 = min(tm, (topM - uCam.y)/rd.y);
        if (rd.y < -1e-4) t1 = min(t1, (botM - uCam.y)/rd.y);
        t1 = min(t1, 24000.0);
        if (t < t1){
          float pf = 0.62*hg(cs, 0.62) + 0.38*hg(cs, -0.18), pf2 = 0.62*hg(cs, 0.34) + 0.38*hg(cs, -0.10), pf3 = 1.0/(4.0*PI), sl = hg(cs, 0.90);
          float g0 = 0.016*150.0/uSteps.x, m0 = 3.2*sqrt(150.0/uSteps.x), dt = max(m0, t*g0); t += dt*jit; vec3 up2 = up*0.92;
          int nc = int(uSteps.x), nl = int(uSteps.z), deep = 0; bool skip = false, inside = false; float tq = t;
          for (int i = 0; i < nc; i++){
            if (t > t1 || T < 0.015) break; vec3 p = uCam + rd*t; float lodT = clamp(log2(max(t, 1.0)/1500.0), 0.0, 4.0), h0 = deckTop(p.xz, lodT) - p.y; dt = max(m0, t*g0);
            if (h0 < -92.0){ t += max(dt, (-h0 - 80.0)*0.75); skip = true; inside = false; continue; }
            // neighbouring rays all stop skipping at the same height; without a shift of their own the deck shows contour lines
            if (skip){ skip = false; tq = t; t += dt*fract(jit*3.71 + 0.19); continue; }
            float h1 = cloudH(p, t, h0, true), wd = 13.0 + t*0.006;
            if (h1 > 0.0 && !inside){ // walk back to where the ray went in
              float a = tq, b = t; for (int k = 0; k < REFINE; k++){ float m = 0.5*(a + b); vec3 q = uCam + rd*m; float hq = deckTop(q.xz, lodT) - q.y, hm = cloudH(q, m, hq, true); if (hm > 0.0){ b = m; h1 = hm; h0 = hq; } else a = m; }
              t = b; p = uCam + rd*t; inside = true; deep = 0; }
            float d = smoothstep(0.0, wd, h1)*uCloud.x; if (uClear.w > 0.0) d *= smoothstep(uClear.w*0.5, uClear.w, length(p - uClear.xyz));
            if (h1 > 0.0){
              dt *= deep < 4 ? NEARSTEP : 0.72; deep++; float od = 0.0, s0 = 0.0, st = max(11.0, t*0.004);
              if (d > 1e-5){
                for (int k = 0; k < nl; k++){ float s1 = s0 + st; vec3 lp = p + uSun*(s0 + st*0.5); od += cloudD(lp, t + 500.0, deckTop(lp.xz, 1.0) - lp.y, false)*st; s0 = s1; st *= 2.0; }
                float ms = exp(-od)*pf + 0.52*exp(-od*0.36)*pf2 + 0.27*exp(-od*0.13)*pf3 + 0.15*exp(-od*0.045)*pf3;
                float h = sat((h0 + 45.0)/150.0); vec3 S = uSunCol*(ms*4.0*PI*0.60 + sl*0.55*exp(-od*1.6)) + up2*mix(0.86, 0.30, h) + sd*0.12;
                float a = 1.0 - exp(-d*dt); L += T*a*S*1.0; tc += T*a*t; wc += T*a; T *= 1.0 - a;
              }
            } else { inside = false; tq = t; dt = max(dt*0.9, -h1*0.6); }
            t += dt;
          }
          // out of steps on a grazing ray: finish on the bare height field, so the far deck keeps its billows
          if (T > 0.015 && t < t1){
            float a = t, ha = (uCam + rd*a).y - deckTop((uCam + rd*a).xz, 2.0), hit = ha < 0.0 ? a : -1.0;
            for (int i = 0; i < 12 && hit < 0.0 && a < t1; i++){ float b = min(a*1.22, t1); vec3 p = uCam + rd*b; float hb = p.y - deckTop(p.xz, clamp(log2(b/1500.0), 0.0, 4.0)); if (hb < 0.0) hit = mix(a, b, ha/(ha - hb)); a = b; ha = hb; }
            if (hit > 0.0){ vec3 p = uCam + rd*hit; float h = sat((deckTop(p.xz - uSun.xz*90.0, 2.0) - p.y)/60.0 + 0.5); vec3 S = uSunCol*mix(0.10, 0.34, h) + up*0.60 + sd*0.2; L += T*S; tc += T*hit; wc += T; T = 0.0; }
          }
        }
        float D = wc > 1e-3 ? tc/wc : min(tm, 24000.0), A = 1.0 - T;
        if (A > 1e-3) L = haze(L/A, uCam + rd*D)*A;
        o = vec4(L, T); o1 = vec4(D, 0.0, 0.0, 1.0);
      }`, u, { outputs: 'layout(location=0) out vec4 o; layout(location=1) out vec4 o1;', defines: { SHADOW_TAPS: 4, REFINE: q.cloudRefine, NEARSTEP: q.cloudNear.toFixed(2) } });
    this.tr = { tC: { value: null }, tD: { value: null }, tH: { value: null }, uInvVP: U.uInvVP, uCam: U.uCam, uPrevVP: { value: new THREE.Matrix4() }, uK: { value: 0 } };
    this.taa = new Pass(`${COMMON} uniform sampler2D tC, tD, tH; uniform mat4 uInvVP, uPrevVP; uniform vec3 uCam; uniform float uK;
      void main(){ vec2 e = 1.0/vec2(textureSize(tC, 0)); vec4 c = textureLod(tC, vUv, 0.0), m = c, s = c*c, lo = c, hi = c;
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++){ if (x == 0 && y == 0) continue; vec4 q = textureLod(tC, vUv + vec2(x, y)*e, 0.0); m += q; s += q*q; lo = min(lo, q); hi = max(hi, q); }
        m /= 9.0; s = sqrt(max(s/9.0 - m*m, 0.0));
        float D = textureLod(tD, vUv, 0.0).r; vec4 w = uInvVP*vec4(vUv*2.0 - 1.0, 1.0, 1.0); vec3 rd = normalize(w.xyz/w.w - uCam); vec4 p = uPrevVP*vec4(uCam + rd*D, 1.0); vec2 h = p.xy/p.w*0.5 + 0.5;
        if (uK <= 0.0 || p.w <= 0.0 || h.x < 0.0 || h.y < 0.0 || h.x > 1.0 || h.y > 1.0){ o = c*0.4 + m*0.6; return; }
        vec4 H = clamp(textureLod(tH, h, 0.0), max(lo, m - 1.35*s), min(hi, m + 1.35*s)); o = mix(c, H, uK); if (any(isnan(o))) o = c; }`, this.tr);
    this.prevVP = new THREE.Matrix4();
  }
  tune(q, set) { set(this.march.mat, { REFINE: q.cloudRefine, NEARSTEP: q.cloudNear.toFixed(2) }); this.u.uSteps.value.set(q.cloudSteps, q.mistSteps, q.lightSteps); }
  size(w, h) {
    [this.cur, this.a, this.b].forEach((t) => t && t.dispose());
    this.cur = rt(w, h, { count: 2 }); this.cur.textures.forEach((t) => { t.minFilter = t.magFilter = THREE.LinearFilter; });
    this.a = rt(w, h); this.b = rt(w, h); this.reset = true;
  }
  render(r, depth, vp, frame) {
    this.u.tDepth.value = depth; this.u.uJit.value = (frame * 0.61803399) % 1;
    this.march.render(r, this.cur);
    this.tr.tC.value = this.cur.textures[0]; this.tr.tD.value = this.cur.textures[1]; this.tr.tH.value = this.a.texture; this.tr.uPrevVP.value.copy(this.prevVP); this.tr.uK.value = this.reset ? 0 : 0.88;
    this.taa.render(r, this.b); [this.a, this.b] = [this.b, this.a]; this.prevVP.copy(vp); this.reset = false;
    return this.a.texture;
  }
}
