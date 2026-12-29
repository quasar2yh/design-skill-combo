// The lens and the film: volumetrics composite, depth of field, motion blur, bloom, sun shafts, grade, grain.
import * as THREE from 'three';
import { U, Pass, rt } from './core.js';
import { COMMON } from './glsl/common.js';

const LIN = /* glsl */`uniform float uNear, uFar; float linZ(float z){ return uNear*uFar/(uFar - z*(uFar - uNear)); }\n`;

const MB_TILE = 16; // in half-resolution texels

export class Post {
  constructor(q) {
    this.q = q;
    const t = (v = null) => ({ value: v });
    // ---- scene + clouds
    this.comp = new Pass(`${COMMON}${LIN} uniform sampler2D tC, tDepth, tCl, tClD, tAO; uniform float uAO; uniform vec2 uRes;
      void main(){
        vec3 c = textureLod(tC, vUv, 0.0).rgb; float z = linZ(textureLod(tDepth, vUv, 0.0).r); c = min(max(c, 0.0), vec3(60.0));
        vec2 s = vec2(textureSize(tCl, 0)), p = vUv*s - 0.5, i = floor(p), f = p - i; vec4 a = vec4(0.0); float w = 0.0, ao = 0.0;
        // a bird or a claw thinner than a cloud texel: what floats behind it may not be laid over it
        for (int k = 0; k < 4; k++){ vec2 e = vec2(k & 1, k >> 1), q = (i + e + 0.5)/s; float zq = linZ(textureLod(tDepth, q, 0.0).r); vec2 b = mix(1.0 - f, f, e); float g = (b.x*b.y + 1e-3)/(0.004 + abs(zq - z)/z); vec4 m = textureLod(tCl, q, 0.0); if (zq > z*1.08 + 0.5 && textureLod(tClD, q, 0.0).r > z*1.02) m = vec4(0.0, 0.0, 0.0, 1.0); a += m*g; if (uAO > 0.0) ao += textureLod(tAO, q, 0.0).r*g; w += g; }
        a /= w; if (uAO > 0.0) c *= mix(1.0, ao/w, uAO*(1.0 - smoothstep(0.6, 3.0, luma(c))));
        o = vec4(c*a.a + a.rgb, 1.0); if (any(isnan(o)) || any(isinf(o))) o = vec4(0.0, 0.0, 0.0, 1.0);
      }`, { tC: t(), tDepth: t(), tCl: t(), tClD: t(), tAO: t(), uAO: t(0), uNear: U.uNear, uFar: U.uFar, uRes: U.uRes });
    // ---- contact shading, half resolution, fixed noise
    this.ao = new Pass(`${COMMON}${LIN} uniform sampler2D tDepth; uniform mat4 uProj; uniform vec2 uRes; uniform float uR;
      vec3 vpos(vec2 uv){ float z = linZ(textureLod(tDepth, uv, 0.0).r); vec2 n = uv*2.0 - 1.0; return vec3(n.x*z/uProj[0][0], n.y*z/uProj[1][1], -z); }
      void main(){
        vec3 P = vpos(vUv); if (-P.z > 400.0){ o = vec4(1.0); return; } vec2 e = 1.0/vec2(textureSize(tDepth, 0));
        vec3 a = vpos(vUv + vec2(e.x, 0)) - P, a2 = P - vpos(vUv - vec2(e.x, 0)), b = vpos(vUv + vec2(0, e.y)) - P, b2 = P - vpos(vUv - vec2(0, e.y)); a = abs(a.z) < abs(a2.z) ? a : a2; b = abs(b.z) < abs(b2.z) ? b : b2; vec3 N = normalize(cross(a, b));
        float rp = uR*uProj[1][1]*0.5/-P.z, an = ign(gl_FragCoord.xy)*6.283, s = 0.0; rp = min(rp, 0.12); vec2 asp = vec2(uProj[0][0]/uProj[1][1], 1.0);
        for (int i = 0; i < 10; i++){ float f = (float(i) + 0.5)/10.0, th = an + float(i)*2.39996*1.0; vec3 v = vpos(vUv + vec2(cos(th), sin(th))*asp*rp*f) - P; float d2 = dot(v, v), nv = dot(v, N) - 0.015*-P.z*0.06; s += max(0.0, nv/sqrt(d2 + 1e-5))*max(0.0, 1.0 - d2/(uR*uR)); }
        o = vec4(vec3(clamp(1.0 - s/10.0*2.6, 0.0, 1.0)), 1.0); }`, { tDepth: t(), uProj: U.uProj, uRes: U.uRes, uR: t(1.2), uNear: U.uNear, uFar: U.uFar });
    this.aoBlur = new Pass(`${COMMON}${LIN} uniform sampler2D tA, tDepth; void main(){ vec2 e = 1.0/vec2(textureSize(tA, 0)); float z = linZ(textureLod(tDepth, vUv, 0.0).r), s = 0.0, w = 0.0; for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++){ vec2 q = vUv + (vec2(x, y) + 0.5)*e; float zq = linZ(textureLod(tDepth, q, 0.0).r), g = exp(-abs(zq - z)/z*60.0) + 1e-3; s += textureLod(tA, q, 0.0).r*g; w += g; } o = vec4(s/w); }`, { tA: t(), tDepth: t(), uNear: U.uNear, uFar: U.uFar });
    // ---- depth of field: thin lens, slightly oval bokeh
    const COC = `uniform vec4 uDof; float coc(float z){ return clamp(uDof.x*(1.0/uDof.y - 1.0/z), -uDof.z, uDof.z); }\n`; // px at output height, + = behind focus
    this.dofU = { value: new THREE.Vector4(0, 10, 0, 0) };
    this.dofPre = new Pass(`${COMMON}${LIN}${COC} uniform sampler2D tC, tDepth; void main(){ vec2 e = 0.5/vec2(textureSize(tC, 0)); vec4 s = vec4(0.0); float mc = 0.0, w = 0.0; for (int k = 0; k < 4; k++){ vec2 q = vUv + (vec2(k & 1, k >> 1)*2.0 - 1.0)*e; vec3 c = textureLod(tC, q, 0.0).rgb; float z = coc(linZ(textureLod(tDepth, q, 0.0).r)); float g = 1.0/(1.0 + luma(c)*0.35); s.rgb += c*g; w += g; mc = abs(z) > abs(mc) ? z : mc; } o = vec4(s.rgb/w, mc); }`, { tC: t(), tDepth: t(), uDof: this.dofU, uNear: U.uNear, uFar: U.uFar });
    this.dofG = new Pass(`${COMMON} uniform sampler2D tP; uniform vec2 uPx; uniform float uMax;
      void main(){ vec4 c0 = textureLod(tP, vUv, 0.0); vec3 A = c0.rgb; float W = 1.0; float an = ign(gl_FragCoord.xy)*6.283; float fg = 0.0;
        for (int i = 0; i < DOF_TAPS; i++){ float f = (float(i) + 0.5)/float(DOF_TAPS), r = sqrt(f)*uMax, th = an + float(i)*2.39996323; vec4 s = textureLod(tP, vUv + vec2(cos(th)*0.80, sin(th))*r*uPx, 0.0);
          float cs = abs(s.a); if (s.a > c0.a) cs = min(cs, abs(c0.a)*2.0); // what lies behind may not bleed over a sharper foreground
          float w = smoothstep(r - 1.5, r + 1.5, cs); w *= 1.0 + luma(s.rgb)*0.10; A += s.rgb*w; W += w; if (s.a < 0.0) fg += w; }
        float sz = max(abs(c0.a), uMax*sat(fg/float(DOF_TAPS)*1.6)*step(c0.a, 1e3)); o = vec4(A/W, sz); }`, { tP: t(), uPx: t(new THREE.Vector2()), uMax: t(8) }, { defines: { DOF_TAPS: q.dofTaps } });
    this.dofC = new Pass(`${COMMON} uniform sampler2D tC, tB; void main(){ vec3 c = textureLod(tC, vUv, 0.0).rgb; vec4 b = textureLod(tB, vUv, 0.0); o = vec4(mix(c, b.rgb, smoothstep(0.6, 2.2, b.a)), 1.0); }`, { tC: t(), tB: t() });
    // ---- motion blur: camera by reprojection, the dragon by its own velocity. The strongest motion near a pixel decides
    // how far to look, so a beating wing smears outwards over the sky behind it and not only inside its own outline.
    const VEL = `uniform sampler2D tDepth, tV; uniform mat4 uReproj; uniform float uShut, uHasV, uMaxPx; uniform vec2 uRes;
      vec2 vel(vec2 uv, float d, float z){ vec4 p = uReproj*vec4(uv*2.0 - 1.0, d*2.0 - 1.0, 1.0); vec2 v = uv - (p.xy/p.w*0.5 + 0.5);
        if (uHasV > 0.5){ vec2 e = 1.0/vec2(textureSize(tV, 0)); float best = 0.06*z + 1.2; for (int k = 0; k < 5; k++){ vec2 s = k == 0 ? vec2(0.0) : vec2((k & 1)*2 - 1, ((k >> 1) & 1)*2 - 1); vec4 q = textureLod(tV, uv + s*e, 0.0); float g = abs(q.b - z); if (q.a > 0.5 && g < best){ best = g; v = q.rg; } } }
        v *= uShut; float l = length(v*uRes); return l < 1e5 ? v*min(1.0, uMaxPx/max(l, 1e-4)) : vec2(0.0); }\n`;
    const vu = { tDepth: t(), tV: t(), uReproj: t(new THREE.Matrix4()), uShut: t(1), uRes: U.uRes, uHasV: t(0), uMaxPx: t(48), uNear: U.uNear, uFar: U.uFar };
    this.mbV = new Pass(`${COMMON}${LIN}${VEL} void main(){ float d = 1.0; vec2 q = vUv; for (int k = 0; k < 4; k++){ vec2 s = vUv + (vec2(k & 1, k >> 1) - 0.5)/uRes; float z = textureLod(tDepth, s, 0.0).r; if (z < d){ d = z; q = s; } } float z = linZ(d); o = vec4(vel(q, d, z), z, 1.0); }`, { ...vu });
    this.mbT = new Pass(`uniform sampler2D tM; uniform vec2 uRes; void main(){ ivec2 s = textureSize(tM, 0) - 1, b = ivec2(gl_FragCoord.xy)*MB_TILE; vec2 m = vec2(0.0); float l = -1.0; for (int y = 0; y < MB_TILE; y++) for (int x = 0; x < MB_TILE; x++){ vec2 v = texelFetch(tM, min(b + ivec2(x, y), s), 0).rg, p = v*uRes; float q = dot(p, p); if (q > l){ l = q; m = v; } } o = vec4(m, 0.0, 1.0); }`, { tM: t(), uRes: U.uRes }, { defines: { MB_TILE } });
    this.mbN = new Pass(`uniform sampler2D tM; uniform vec2 uRes; void main(){ ivec2 s = textureSize(tM, 0) - 1, b = ivec2(gl_FragCoord.xy); vec2 m = vec2(0.0); float l = -1.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++){ vec2 v = texelFetch(tM, clamp(b + ivec2(x, y), ivec2(0), s), 0).rg, p = v*uRes; float q = dot(p, p); if (q > l){ l = q; m = v; } } o = vec4(m, 0.0, 1.0); }`, { tM: t(), uRes: U.uRes });
    this.mb = new Pass(`${COMMON}${LIN}${VEL} uniform sampler2D tC, tM, tN;
      // how much of a sample's light crosses this pixel while the shutter is open: whichever of the two is in front must reach
      float share(float zc, float zs, float hc, float hs, float px){ float k = 1.0/(0.03*min(zc, zs) + 0.2); vec2 a = sat(0.5 + vec2(k, -k)*(zs - zc)), b = sat(vec2(hc, hs) - px + 1.0); return dot(a, b); }
      void main(){
        vec3 c = textureLod(tC, vUv, 0.0).rgb; float j = ign(gl_FragCoord.xy); vec2 vn = textureLod(tN, vUv + (vec2(j, fract(j*7.31 + 0.37)) - 0.5)*0.5/vec2(textureSize(tN, 0)), 0.0).rg; float hn = length(vn*uRes)*0.5;
        if (hn < 0.4){ o = vec4(c, 1.0); return; }
        float d = textureLod(tDepth, vUv, 0.0).r, zc = linZ(d); vec2 vc = vel(vUv, d, zc); float hc = length(vc*uRes)*0.5; bool still = hc < 0.4; vec4 A = vec4(0.0);
        for (int i = 0; i < MB_PAIRS; i++){ bool own = (i & 1) == 1 && !still; float f = (float(i) + j)/float(MB_PAIRS), px = (own ? hc : hn)*f; vec2 s = (own ? vc : vn)*0.5*f;
          vec4 a = textureLod(tM, vUv + s, 0.0), b = textureLod(tM, vUv - s, 0.0); float ha = length(a.xy*uRes)*0.5, hb = length(b.xy*uRes)*0.5, wa = share(zc, a.z, hc, ha, px), wb = share(zc, b.z, hc, hb, px);
          bool m = a.z > b.z, n = hb > ha; float qa = m && n ? wb : wa, qb = m || n ? wb : wa; A += vec4(textureLod(tC, vUv + s, 0.0).rgb, 1.0)*qa + vec4(textureLod(tC, vUv - s, 0.0).rgb, 1.0)*qb; }
        A /= float(2*MB_PAIRS); o = vec4(A.rgb + c*(1.0 - A.a), 1.0); }`, { ...vu, tC: t(), tM: t(), tN: t() }, { defines: { MB_PAIRS: Math.max(q.mbTaps >> 1, 2) } });
    // ---- edges for machines that cannot afford multisampling (after Lottes' FXAA, on compressed HDR)
    this.aa = new Pass(`${COMMON} uniform sampler2D tC; vec4 g(vec2 p){ vec3 c = textureLod(tC, p, 0.0).rgb; c /= 1.0 + luma(c); return vec4(c, luma(c)); }
      void main(){ vec2 e = 1.0/vec2(textureSize(tC, 0)); float a = g(vUv + vec2(-1, -1)*e).a, b = g(vUv + vec2(1, -1)*e).a, c = g(vUv + vec2(-1, 1)*e).a, d = g(vUv + vec2(1, 1)*e).a; vec4 m = g(vUv); float lo = min(m.a, min(min(a, b), min(c, d))), hi = max(m.a, max(max(a, b), max(c, d)));
        if (hi - lo < 0.035){ o = vec4(m.rgb/(1.0 - m.a), 1.0); return; } vec2 s = vec2((c + d) - (a + b), (a + c) - (b + d)); s = clamp(s/(min(abs(s.x), abs(s.y)) + max((a + b + c + d)*0.03125, 0.0078)), -6.0, 6.0)*e;
        vec4 p = 0.5*(g(vUv - s/6.0) + g(vUv + s/6.0)), q = p*0.5 + 0.25*(g(vUv - s*0.5) + g(vUv + s*0.5)); if (q.a < lo || q.a > hi) q = p; o = vec4(q.rgb/max(1.0 - luma(q.rgb), 0.02), 1.0); }`, { tC: t() });
    // ---- bloom pyramid
    this.bPre = new Pass(`${COMMON} uniform sampler2D tC; void main(){ vec2 e = 1.0/vec2(textureSize(tC, 0)); vec3 A = vec3(0.0); float W = 0.0; for (int k = 0; k < 4; k++){ vec2 q = (vec2(k & 1, k >> 1)*2.0 - 1.0)*e; vec3 c = min(textureLod(tC, vUv + q, 0.0).rgb, vec3(40.0)); float w = 1.0/(1.0 + luma(c)); A += c*w; W += w; } o = vec4(A/W, 1.0); }`, { tC: t() });
    this.bDn = new Pass(`uniform sampler2D tC; void main(){ vec2 e = 1.0/vec2(textureSize(tC, 0)); vec3 a = textureLod(tC, vUv, 0.0).rgb*4.0; for (int k = 0; k < 4; k++) a += textureLod(tC, vUv + (vec2(k & 1, k >> 1)*2.0 - 1.0)*e, 0.0).rgb; o = vec4(a/8.0, 1.0); }`, { tC: t() });
    this.bUp = new Pass(`uniform sampler2D tC, tL; uniform float uK; void main(){ vec2 e = 1.0/vec2(textureSize(tC, 0)); vec3 a = vec3(0.0); for (int k = 0; k < 4; k++){ a += textureLod(tC, vUv + (vec2(k & 1, k >> 1)*2.0 - 1.0)*e, 0.0).rgb*2.0; } a += textureLod(tC, vUv + vec2(e.x*2.0, 0), 0.0).rgb + textureLod(tC, vUv - vec2(e.x*2.0, 0), 0.0).rgb + textureLod(tC, vUv + vec2(0, e.y*2.0), 0.0).rgb + textureLod(tC, vUv - vec2(0, e.y*2.0), 0.0).rgb; o = vec4(mix(textureLod(tL, vUv, 0.0).rgb, a/12.0, uK), 1.0); }`, { tC: t(), tL: t(), uK: t(0.6) });
    // ---- shafts: two short radial passes instead of one long one
    this.sMask = new Pass(`${COMMON} uniform sampler2D tC, tDepth; uniform vec2 uSunUv; uniform float uAsp, uTh; void main(){ vec3 c = textureLod(tC, vUv, 0.0).rgb; float z = textureLod(tDepth, vUv, 0.0).r; vec2 d = (vUv - uSunUv)*vec2(uAsp, 1.0); float g = exp(-dot(d, d)*7.0); vec2 e = 1.0/vec2(textureSize(tC, 0)); float k = 0.0; for (int i = 0; i < 8; i++){ float a = float(i)*0.7854; k += smoothstep(0.99990, 1.0, textureLod(tDepth, vUv + vec2(cos(a), sin(a))*e*7.0, 0.0).r); } k = (k + smoothstep(0.99990, 1.0, z))/9.0; float l = max(c.r, max(c.g, c.b)); c = mix(c, vec3(l), 0.35); o = vec4(min(max(c - uTh, 0.0), vec3(8.0))*k*g, 1.0); }`, { tC: t(), tDepth: t(), uSunUv: t(new THREE.Vector2()), uAsp: t(16 / 9), uTh: t(0.5) });
    this.sBlur = new Pass(`${COMMON} uniform sampler2D tC; uniform vec2 uSunUv; uniform float uLen; void main(){ vec2 d = (uSunUv - vUv)*uLen; vec3 A = vec3(0.0); float W = 0.0, w = 1.0, j = ign(gl_FragCoord.xy); for (int i = 0; i < 14; i++){ A += textureLod(tC, vUv + d*((float(i) + j)/14.0), 0.0).rgb*w; W += w; w *= 0.93; } o = vec4(A/W, 1.0); }`, { tC: t(), uSunUv: this.sMask.u.uSunUv, uLen: t(0.8) });
    // ---- film
    this.film = new Pass(`${COMMON} uniform sampler2D tC, tB, tB2, tS; uniform vec2 uOut, uSunUv; uniform float uExp, uTime, uFade, uShaft, uBloom, uGrain, uVig, uHal, uSharp, uWhite; uniform vec3 uTint, uShad, uShaftCol; uniform float uSat, uCon;
      vec3 hable(vec3 x){ return (x*(0.22*x + 0.03) + 0.002)/(x*(0.22*x + 0.30) + 0.06) - 0.0333; }
      float h2(vec2 p){ return hash12(p); }
      float gn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
      vec3 fetch(vec2 uv){ vec2 p = uv - 0.5; float r2 = p.x*p.x + p.y*p.y*0.4; vec2 a = p*(1.0 + 0.0080*r2), b = p*(1.0 - 0.0080*r2);
        vec3 c = vec3(textureLod(tC, a + 0.5, 0.0).r, textureLod(tC, uv, 0.0).g, textureLod(tC, b + 0.5, 0.0).b);
        if (uSharp > 0.0){ vec2 e = 1.0/vec2(textureSize(tC, 0)); vec3 n = textureLod(tC, uv + vec2(e.x, 0), 0.0).rgb + textureLod(tC, uv - vec2(e.x, 0), 0.0).rgb + textureLod(tC, uv + vec2(0, e.y), 0.0).rgb + textureLod(tC, uv - vec2(0, e.y), 0.0).rgb; vec3 lo = min(c, n*0.25), d = c - n*0.25; c = max(c + clamp(d*uSharp, -0.25*c, 0.35*c), 0.0); }
        return c; }
      void main(){
        vec2 p = vUv*2.0 - 1.0; float r2 = p.x*p.x*0.80 + p.y*p.y*0.36; vec2 uv = (p*(1.0 - 0.020*(1.16 - r2)*0.0 + 0.012*(r2 - 1.0)))*0.5 + 0.5;
        vec3 c = fetch(uv), b = textureLod(tB, uv, 0.0).rgb, b2 = textureLod(tB2, uv, 0.0).rgb;
        c = mix(c, b, uBloom); c += vec3(1.0, 0.30, 0.10)*max(b2 - 1.0/uExp, 0.0)*uHal;
        c += textureLod(tS, uv, 0.0).rgb*uShaftCol*uShaft;
        c *= uExp*(1.0 - uVig*smoothstep(0.25, 1.35, r2));
        // dye crosstalk: hot light drifts to rose and cream instead of clipping to yellow
        c = vec3(c.r + 0.015*c.g, c.g*0.985 + 0.010*c.r, c.b + 0.034*c.r); float l0 = max(c.r, max(c.g, c.b)), s0 = (l0 - min(c.r, min(c.g, c.b)))/max(l0, 1e-4); c = mix(c, vec3(l0)*vec3(1.0, 0.955, 0.90), smoothstep(0.7, 9.0, l0)*0.56*uWhite*mix(1.0, 0.45, smoothstep(0.72, 0.97, s0)));
        c = hable(c*2.2)/hable(vec3(14.0)); c = max(c, 0.0);
        float l = luma(c); c *= mix(vec3(1.0), uTint, smoothstep(0.10, 0.75, l)); c = mix(c, c*uShad, (1.0 - smoothstep(0.0, 0.40, l))*0.85);
        c = pow(c, vec3(1.0/2.2)); c = mix(c, c*c*(3.0 - 2.0*c), uCon); c = max(mix(vec3(luma(c)), c, uSat), 0.0);
        // grain: a share of the frame, densest in the mid-tones, fresh every 24th of a second
        float f24 = floor(uTime*24.0); vec2 gp = gl_FragCoord.xy*(1080.0/uOut.y)/1.35 + vec2(h2(vec2(f24, 2.3)), h2(vec2(f24, 7.9)))*977.0; float g = (gn(gp) + gn(gp*1.93 + 17.0)*0.62 + gn(gp*3.71 + 51.0)*0.38 - 1.0)*1.35, gl = luma(c);
        c += g*uGrain*mix(0.35, 1.0, sat(4.0*gl*(1.0 - gl))); c = mix(c, vec3(0.0), uFade);
        c += (hash12(gl_FragCoord.xy + f24) - 0.5)/255.0; o = vec4(c, 1.0); }`,
      { tC: t(), tB: t(), tB2: t(), tS: t(), uOut: t(new THREE.Vector2()), uSunUv: this.sMask.u.uSunUv, uExp: t(1), uTime: U.uTime, uFade: t(0), uShaft: t(0), uBloom: t(0.05), uGrain: t(0.045), uVig: t(0.22), uHal: t(0.05), uSharp: t(0), uWhite: t(1), uTint: t(new THREE.Vector3(1.03, 0.99, 0.955)), uShad: t(new THREE.Vector3(0.88, 0.98, 1.10)), uShaftCol: t(new THREE.Vector3(1, 0.84, 0.70)), uSat: t(1.1), uCon: t(0.45) });
    this.black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); this.black.needsUpdate = true;
  }
  tune(q, set) { set(this.dofG.mat, { DOF_TAPS: q.dofTaps }); set(this.mb.mat, { MB_PAIRS: Math.max(q.mbTaps >> 1, 2) }); }
  size(w, h) {
    const q = this.q; for (const k of ['main', 'hdr', 'hdr2', 'aoA', 'aoB', 'dA', 'dB', 'vel', 'mV', 'mT', 'mN', 's0', 's1']) this[k]?.dispose(); this.bl?.forEach((t) => t.dispose()); this.bu?.forEach((t) => t.dispose());
    this.w = w; this.h = h; const h2 = [w >> 1, h >> 1];
    this.main = rt(w, h, { samples: q.msaa, depth: 'texture' });
    this.hdr = rt(w, h); this.hdr2 = rt(w, h);
    if (q.ao) { const f = { type: THREE.UnsignedByteType, format: THREE.RedFormat }; this.aoA = rt(...h2, f); this.aoB = rt(...h2, f); }
    const N = { min: THREE.NearestFilter, mag: THREE.NearestFilter }, tl = h2.map((v) => Math.ceil(v / MB_TILE)); this.dA = rt(...h2); this.dB = rt(...h2);
    if (q.mb) { this.vel = rt(...h2, { depth: true, ...N }); this.mV = rt(...h2, N); this.mT = rt(...tl, N); this.mN = rt(...tl, N); }
    this.bl = []; this.bu = []; let a = w >> 1, b = h >> 1; for (let i = 0; i < 6; i++) { this.bl.push(rt(a, b)); if (i < 5) this.bu.push(rt(a, b)); a = Math.max(a >> 1, 2); b = Math.max(b >> 1, 2); }
    this.s0 = rt(w >> 2, h >> 2); this.s1 = rt(w >> 2, h >> 2);
  }
  // look: {exp, fade, dof:[K, focus, max], shutter, bloom, shaft, shaftTh, tint, shad, sat, con, vig, ao}
  run(r, L, o) {
    const q = this.q, D = this.main.depthTexture; let src;
    if (q.ao && L.ao > 0) { this.ao.u.tDepth.value = D; this.ao.u.uR.value = L.aoR ?? 1.4; this.ao.render(r, this.aoA); this.aoBlur.u.tA.value = this.aoA.texture; this.aoBlur.u.tDepth.value = D; this.aoBlur.render(r, this.aoB); }
    const c = this.comp.u; c.tC.value = this.main.texture; c.tDepth.value = D; c.tCl.value = o.cloud; c.tClD.value = o.cloudD; c.tAO.value = q.ao && L.ao > 0 ? this.aoB.texture : this.black; c.uAO.value = q.ao ? L.ao : 0; this.comp.render(r, this.hdr); o.fx?.(r, this.hdr); src = this.hdr; let dst = this.hdr2;
    const swap = () => { [src, dst] = [dst, src]; };
    if (q.dof && L.dof && L.dof[0] > 0) {
      const k = this.h / 1080 * 0.5; this.dofU.value.set(L.dof[0] * k, L.dof[1], L.dof[2] * k, 0); const p = this.dofPre.u; p.tC.value = src.texture; p.tDepth.value = D; this.dofPre.render(r, this.dA);
      const g = this.dofG.u; g.tP.value = this.dA.texture; g.uPx.value.set(1 / this.dA.width, 1 / this.dA.height); g.uMax.value = L.dof[2] * k; this.dofG.render(r, this.dB);
      this.dofC.u.tC.value = src.texture; this.dofC.u.tB.value = this.dB.texture; this.dofC.render(r, dst); swap();
    }
    if (q.mb && L.shutter > 0 && o.reproj) {
      const m = this.mb.u; m.tDepth.value = D; m.tV.value = o.hasV ? this.vel.texture : this.black; m.uHasV.value = o.hasV ? 1 : 0; m.uReproj.value.copy(o.reproj); m.uShut.value = L.shutter; m.uMaxPx.value = 56 * this.h / 1080; // shared with mbV
      this.mbV.render(r, this.mV); this.mbT.u.tM.value = this.mV.texture; this.mbT.render(r, this.mT); this.mbN.u.tM.value = this.mT.texture; this.mbN.render(r, this.mN);
      m.tC.value = src.texture; m.tM.value = this.mV.texture; m.tN.value = this.mN.texture; this.mb.render(r, dst); swap();
    }
    if (q.aa) { this.aa.u.tC.value = src.texture; this.aa.render(r, dst); swap(); }
    // bloom
    this.bPre.u.tC.value = src.texture; this.bPre.render(r, this.bl[0]); for (let i = 1; i < 6; i++) { this.bDn.u.tC.value = this.bl[i - 1].texture; this.bDn.render(r, this.bl[i]); }
    let up = this.bl[5]; for (let i = 4; i >= 0; i--) { this.bUp.u.tC.value = up.texture; this.bUp.u.tL.value = this.bl[i].texture; this.bUp.u.uK.value = 0.62; this.bUp.render(r, this.bu[i]); up = this.bu[i]; }
    // shafts
    const f = this.film.u; let sh = 0; const s = o.sunUv;
    if (L.shaft > 0 && s && s.z > 0 && s.x > -0.45 && s.x < 1.45 && s.y > -0.5 && s.y < 1.5) { this.sMask.u.uSunUv.value.set(s.x, s.y); this.sMask.u.uTh.value = L.shaftTh ?? 0.6; this.sMask.u.tC.value = src.texture; this.sMask.u.tDepth.value = D; this.sMask.render(r, this.s0); this.sBlur.u.tC.value = this.s0.texture; this.sBlur.u.uLen.value = 0.85; this.sBlur.render(r, this.s1); this.sBlur.u.tC.value = this.s1.texture; this.sBlur.u.uLen.value = 0.12; this.sBlur.render(r, this.s0); sh = L.shaft; }
    f.tC.value = src.texture; f.tB.value = this.bu[0].texture; f.tB2.value = this.bu[2].texture; f.tS.value = sh > 0 ? this.s0.texture : this.black; f.uShaft.value = sh; f.uExp.value = L.exp; f.uFade.value = L.fade ?? 0; f.uBloom.value = L.bloom ?? 0.06; f.uVig.value = L.vig ?? 0.24; f.uSat.value = L.sat ?? 1.1; f.uCon.value = L.con ?? 0.45; f.uHal.value = L.hal ?? 0.05; f.uGrain.value = L.grain ?? 0.028; f.uWhite.value = L.white ?? 1;
    f.uTint.value.set(...(L.tint ?? [1.03, 0.99, 0.955])); f.uShad.value.set(...(L.shad ?? [0.88, 0.98, 1.10])); f.uSharp.value = o.sharp ?? 0; r.getDrawingBufferSize(f.uOut.value); this.film.render(r, null);
  }
}
