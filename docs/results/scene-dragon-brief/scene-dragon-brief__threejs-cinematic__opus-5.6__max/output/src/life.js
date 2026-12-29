// Everything small that moves: snow and stone shed by the waking body, breath, spindrift, the wing blast, birds.
// Every particle is a closed-form flight from a known birth, so the film can be entered at any moment.
import * as THREE from 'three';
import { U, clamp, mix, sstep } from './core.js';
import { COMMON, SKYLOOK, HAZE } from './glsl/common.js';
import { B, profile, HEAD_Z, FINGER_REST } from './dragon/rig.js';
import { Rig, AXIAL, S_OF, V, qrot } from './dragon/pose.js';
import { act, FLY0 } from './dragon/acting.js';

const rng = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const POWDER = 0, GRAIN = 1, CHIP = 2, VAPOUR = 3, DRIFT = 4;
const LIT = /* glsl */`uniform highp sampler2DShadow tShadow; uniform highp mat4 uShadowM; uniform highp vec4 uLine; uniform highp float uLineW;
float lit(vec3 P){ vec3 s = (uShadowM*vec4(P, 1.0)).xyz*0.5 + 0.5; float ln = smoothstep(-uLineW, uLineW, dot(P, uLine.xyz) - uLine.w); if (any(lessThan(s, vec3(0.0))) || any(greaterThan(s, vec3(1.0)))) return ln; return ln*texture(tShadow, vec3(s.xy, s.z - 0.0004)); }`;

export class Life {
  constructor(q, height) {
    const rnd = rng(11), r2 = () => rnd() * 2 - 1, k = q.life, A = [], Vv = [], K = [], E = [];
    // p birth place, te birth time, v velocity, life, s0->s1 size, kind, alpha, drag, fall speed, wind share
    const emit = (p, te, v, life, s0, s1, kind, alpha, drag, fall, wind = 0) => { A.push(...p, te); Vv.push(...v, life); K.push(s0, s1, kind, rnd()); E.push(alpha, drag, fall, wind); };
    // poses along the rise, to know where on the body things let go and how fast that place was moving
    const T0 = 7.0, DT = 1 / 15, rigs = Array.from({ length: Math.ceil((16.2 - T0) / DT) }, (_, i) => new Rig().solve(act(T0 + i * DT)));
    const rig = (T) => rigs[clamp(Math.round((T - T0) / DT), 0, rigs.length - 1)];
    const nearest = (z) => { let b = 0, d = 1e9; AXIAL.forEach((_, i) => { const e = Math.abs(S_OF[i] - z); if (e < d) { d = e; b = i; } }); return AXIAL[b]; };
    const born = (bone, pt, T) => { const a = rig(T).point(bone, pt), b = rig(T + DT).point(bone, pt); return { p: a, v: V.mul(V.sub(b, a), 1 / DT) }; };
    const skin = () => { const z = mix(-8, 11.6, rnd()), a = r2() * 1.25, p = profile(z, []); return [nearest(z), [Math.sin(a) * p[1] * 1.03, p[0] + Math.cos(a) * p[2] * 1.03, z]]; };
    const wing = () => { const s = rnd() < 0.5 ? 'L' : 'R', f = Math.floor(rnd() * 4), t = rnd(), P = FINGER_REST[s][f]; return [B[`f${f}a${s}`], [0, 1, 2].map((c) => mix(P[0][c], P[1][c], t) + (c === 1 ? 0.12 : 0))]; };
    const when = () => { const u = rnd(); return u < 0.75 ? mix(7.85, 9.9, Math.pow(rnd(), 0.8)) : mix(9.3, 12.4, rnd()); };
    const n = (c) => Math.round(c * k);
    for (let i = 0; i < n(300); i++) { const T = when(), [b, pt] = T > 9.3 && rnd() < 0.6 ? wing() : skin(), o = born(b, pt, T), w = o.v; emit(o.p, T, [w[0] * 0.55 + r2() * 0.5, w[1] * 0.35 + r2() * 0.3 + 0.2, w[2] * 0.55 + r2() * 0.5], 1.6 + rnd() * 1.6, 0.22 + rnd() * 0.25, 1.1 + rnd() * 1.6, POWDER, 0.026 + 0.045 * rnd(), 1.6, 1.1, 0.9); }
    for (let i = 0; i < n(1500); i++) { const T = when(), [b, pt] = T > 9.3 && rnd() < 0.5 ? wing() : skin(), o = born(b, pt, T), w = o.v, s = 0.010 + 0.030 * rnd() ** 3; emit(o.p, T, [w[0] * 0.8 + r2() * 0.8, w[1] * 0.7 + r2() * 0.6 + 0.3, w[2] * 0.8 + r2() * 0.8], 2.2, s, s, GRAIN, 0.9, 0.55, 9, 0.35); }
    for (let i = 0; i < n(520); i++) { const T = mix(7.8, 10.3, Math.pow(rnd(), 0.9)), [b, pt] = skin(), o = born(b, pt, T), w = o.v, s = 0.014 + 0.065 * rnd() ** 4; emit(o.p, T, [w[0] * 0.9 + r2() * 0.7, w[1] * 0.8 + r2() * 0.5 + 0.2, w[2] * 0.9 + r2() * 0.7], 2.0, s, s, CHIP, 1, 0.12, 60, 0); }
    // dust from the lids and the brow in the close-up
    const H = B.head, eye = [0.350, 0.200, 1.10 + HEAD_Z];
    for (let i = 0; i < n(230); i++) { const T = 5.45 + 1.7 * Math.pow(rnd(), 0.9), a = r2() * 1.2, up = rnd() < 0.75, pt = [eye[0] + 0.13 - 0.05 * Math.abs(a), eye[1] + (up ? 0.03 + 0.10 * rnd() : -0.05), eye[2] + a * 0.12], o = rig(7).point(H, pt), s = 0.0009 + 0.0032 * rnd() ** 3; emit(o, T, [r2() * 0.05, 0.02 * r2(), -0.10 + r2() * 0.05], 1.4, s, s, rnd() < 0.7 ? CHIP : GRAIN, 0.95, 1.2, 3.0, 0.03); }
    for (let i = 0; i < n(26); i++) { const T = 5.5 + 1.5 * rnd(), a = r2(), o = rig(7).point(H, [eye[0] + 0.14, eye[1] - 0.02 + 0.08 * rnd(), eye[2] + a * 0.12]); emit(o, T, [r2() * 0.03, -0.02, -0.06], 1.5, 0.02, 0.13, POWDER, 0.10, 1.0, 0.10, 0.03); }
    // breath: nostrils at rest, the open mouth in the roar
    const fw = (T) => qrot(rig(T).wq[H], [0, 0, 1]);
    const puff = (T, pt, sp, life, s0, s1, al, sprd = 0.18) => { const g = rig(T), p = g.point(H, pt), d = fw(T), o = born(H, pt, T); emit(p, T, [d[0] * sp + o.v[0] + r2() * sp * sprd, d[1] * sp + o.v[1] + r2() * sp * sprd, d[2] * sp + o.v[2] + r2() * sp * sprd], life, s0, s1, VAPOUR, al, 1.9, -0.25, 1.5); };
    const nose = (s) => [0.17 * s, 0.17, 2.68 + HEAD_Z];
    for (let i = 0; i < n(64); i++) { const T = 2.5 + 1.1 * rnd(), s = rnd() < 0.5 ? 1 : -1; puff(T, nose(s), 1.5, 1.5 + rnd(), 0.08, 0.8, 0.055); }
    for (let i = 0; i < n(190); i++) { const T = 9.95 + 0.75 * rnd(), s = rnd() < 0.5 ? 1 : -1; puff(T, nose(s), 5.2 * (0.5 + 0.7 * rnd()), 0.7 + rnd() * 0.8, 0.07, 0.75, 0.070, 0.15); }
    for (let i = 0; i < n(420); i++) { const T = 12.78 + 1.05 * rnd(), pt = [r2() * 0.10, -0.20 + r2() * 0.08, 2.1 + HEAD_Z + r2() * 0.3]; puff(T, pt, 12 * (0.35 + 0.8 * rnd()), 0.8 + rnd() * 1.0, 0.10, 1.25, 0.062, 0.12); }
    // the first downstroke empties the ledge of snow
    for (let i = 0; i < n(1300); i++) { const T = 15.02 + 0.55 * rnd() ** 1.5, a = rnd() * 6.283, r = 1.5 + 7.5 * Math.sqrt(rnd()), x = Math.cos(a) * r, z = 3 + Math.sin(a) * r * 0.9, sp = 9 + 11 * rnd(), s = 0.010 + 0.030 * rnd() ** 3; emit([x, Math.max(height(x, z), -1) + 0.05, z], T, [Math.cos(a) * sp, 1.0 + 5.5 * rnd() ** 2, Math.sin(a) * sp], 1.9, s, s, GRAIN, 0.9, 1.3, 7, 0.3); }
    for (let i = 0; i < n(330); i++) { const T = 15.02 + 0.6 * rnd() ** 1.3, a = rnd() * 6.283, r = 1.5 + 6.5 * Math.sqrt(rnd()), x = Math.cos(a) * r, z = 3 + Math.sin(a) * r * 0.9, sp = 7 + 9 * rnd(); emit([x, Math.max(height(x, z), -1) + 0.15, z], T, [Math.cos(a) * sp, 0.8 + 2.6 * rnd(), Math.sin(a) * sp], 1.5 + rnd(), 0.4, 2.0 + 2.0 * rnd(), POWDER, 0.10 + 0.10 * rnd(), 1.7, 0.8, 0.5); }
    // spindrift, always
    for (let i = 0; i < n(1500); i++) { const s = 0.006 + 0.011 * rnd() ** 2; emit([mix(-27, 27, rnd()), 0.05 + 3.4 * rnd() ** 2.2, mix(-16, 24, rnd())], 0, [6.5 + 3 * rnd(), 0, 1.6 + 1.2 * r2()], 1e6, s, s, DRIFT, 0.75, 1, 0); }
    for (let i = 0; i < n(90); i++) emit([mix(-27, 27, rnd()), 0.15 + 0.6 * rnd(), mix(-14, 14, rnd())], 0, [4.0 + 2 * rnd(), 0, 1.0 + r2() * 0.6], 1e6, 1.4 + 1.4 * rnd(), 1, DRIFT, 0.034, 1, 1);

    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    for (const [nm, a] of [['aP', A], ['aV', Vv], ['aK', K], ['aE', E]]) g.setAttribute(nm, new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); g.instanceCount = A.length / 4; this.count = g.instanceCount;
    this.u = { ...U, tDepth: { value: null }, uDof: { value: new THREE.Vector4(0, 10, 0, 0) }, uAir: { value: 1 }, uBeam: { value: 0 } };
    const mat = new THREE.RawShaderMaterial({ name: 'particles', glslVersion: THREE.GLSL3, uniforms: this.u, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: /* glsl */`precision highp float; in vec3 position; in vec4 aP, aV, aK, aE; uniform mat4 uView, uProj; uniform float uTime, uAir, uBeam; uniform vec2 uRes; uniform vec4 uDof; out vec2 vQ; out vec4 vI; out vec3 vP; out float vZ, vS, vSh;
        ${LIT}
        void main(){
          float t = uTime - aP.w, kind = aK.z, sd = aK.w, al = aE.x, k = aE.y; vec3 p, v; float s = aK.x; vec3 wind = vec3(3.6, 0.15, 0.9);
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vQ = vec2(0.0); vI = vec4(0.0); vP = vec3(0.0); vZ = 1.0; vS = 0.0; vSh = 0.0;
          if (kind > 3.5){ p = aP.xyz + aV.xyz*uTime; vec2 o = vec2(-27.0, -16.0), b = vec2(54.0, 40.0), q = mod(p.xz - o, b); p.xz = q + o; vec2 e = min(q, b - q); al *= smoothstep(0.0, 4.0, min(e.x, e.y))*uAir; p.y += 0.22*sin(p.x*0.7 + sd*30.0) + 0.10*sin(p.x*2.3 + uTime*2.0 + sd*9.0) + 0.0*k; v = aV.xyz + vec3(0.0, 0.22*0.7*aV.x*cos(p.x*0.7 + sd*30.0), 0.0); if (aE.z > 0.5) kind = 0.0; al *= 0.45 + 0.55*smoothstep(-0.2, 0.7, sin(uTime*0.9 + p.x*0.10 + p.z*0.16)); }
          else { if (t < 0.0 || t > aV.w) return; float ex = exp(-k*t), f = (1.0 - ex)/k; p = aP.xyz + aV.xyz*f; v = aV.xyz*ex; p.y -= aE.z*(t - f); v.y -= aE.z*(1.0 - ex); p += wind*aE.w*(t - f); v += wind*aE.w*(1.0 - ex);
            float w = (kind < 0.5 || kind > 2.5) ? 1.0 : 0.25; p += w*0.16*t*vec3(sin(t*2.1 + sd*40.0), 0.7*sin(t*1.7 + sd*70.0), cos(t*2.3 + sd*55.0)); if (kind > 0.5 && kind < 2.5 && aK.x > 0.0055 && p.y < 0.05 && aP.y > -0.5){ if (length(p.xz) < 12.0){ p.y = 0.05; v = vec3(0.0); } }
            float a = t/aV.w; s = mix(aK.x, aK.y, 1.0 - exp(-3.0*a)); al *= (kind < 0.5 || kind > 2.5) ? smoothstep(0.0, 0.06, a)*pow(1.0 - a, 1.4) : smoothstep(1.0, 0.8, a); }
          vec4 c = uView*vec4(p, 1.0); float z = -c.z; if (z < 0.08) return; float px = uProj[1][1]*uRes.y*0.5/z;
          float spin = sd*40.0 + (v == vec3(0.0) ? 0.0 : t*(sd*26.0 - 13.0)); bool soft = kind < 0.5 || kind > 2.5; vec2 dir = vec2(1.0, 0.0); float len = 0.0;
          if (!soft){ vec2 vv = (uView*vec4(v, 0.0)).xy/48.0; len = length(vv)*0.5; if (len > 1e-5) dir = normalize(vv); }
          // the lens: out-of-focus grains open into discs
          float coc = uDof.x > 0.0 ? min(abs(uDof.x*(1.0/uDof.y - 1.0/z)), uDof.z*1.6)*uRes.y/1080.0 : 0.0; float r = s*px, r2 = max(r, 0.65) + coc; float gain = soft ? 1.0 : (r*r)/(r2*r2); if (!soft && r2 > 1.2) gain = min(gain*mix(2.2, 0.8, smoothstep(9.0, 24.0, r2*1080.0/uRes.y)), 1.0);
          float R = r2/px; vec2 q = position.xy; vec2 off = soft ? mat2(cos(sd*6.28), sin(sd*6.28), -sin(sd*6.28), cos(sd*6.28))*q*R : dir*q.x*(R + len) + vec2(-dir.y, dir.x)*q.y*R; gain *= soft ? 1.0 : (R/(R + len*0.8));
          if (soft) al *= smoothstep(0.3, 2.5, z);
          vQ = q; vI = vec4(al*gain, kind, sd, coc/max(r2, 1e-3)); vS = soft ? s : spin; vP = soft ? p + off.x*vec3(uView[0][0], uView[1][0], uView[2][0]) + off.y*vec3(uView[0][1], uView[1][1], uView[2][1]) : p; vZ = z;
          // a puff takes the mean light of its volume. Lit point by point it would be cut in two by the edge of a shadow: under a low sun that edge is a level sheet seen from the side.
          // Where the light falls in beams between rocks (uBeam) the spindrift keeps its edges; -1 means lit in the fragment stage
          if (!soft) vSh = lit(p); else if (aK.z > 3.5 && uBeam > 0.5) vSh = -1.0;
          else { vec3 m = mix(p, vP, 0.7); for (int i = 0; i < 12; i++){ float f = float(i), y = (f + 0.5)/6.0 - 1.0, h = sd*6.283 + f*2.39996; vSh += lit(m + s*(0.35 + 0.65*fract(f*0.618))*vec3(cos(h)*sqrt(1.0 - y*y), y, sin(h)*sqrt(1.0 - y*y)))/12.0; } }
          c.xy += off; gl_Position = uProj*c; }`,
      fragmentShader: /* glsl */`precision highp float; precision highp int; in vec2 vQ; in vec4 vI; in vec3 vP; in float vZ, vS, vSh; layout(location=0) out vec4 o; uniform sampler2D tDepth, tNoise2; uniform mat4 uView; uniform float uNear, uFar, uTime; uniform vec2 uRes; uniform vec3 uCam;
        ${COMMON}${SKYLOOK}${LIT}
        void main(){
          float r = length(vQ), a = vI.x; if (r > 1.0 || a <= 0.0) discard; bool soft = vI.y < 0.5 || vI.y > 2.5;
          float zs = textureLod(tDepth, gl_FragCoord.xy/uRes, 0.0).r; zs = uNear*uFar/(uFar - zs*(uFar - uNear));
          a *= soft ? sat((zs - vZ)/0.7) : smoothstep(-0.05, 0.02, zs - vZ);
          vec3 V = normalize(uCam - vP); float c = dot(-V, uSun), sh = vSh < 0.0 ? (lit(vP - V*vS*0.7) + lit(vP) + lit(vP + V*vS*0.7))/3.0 : vSh; vec3 up = irradiance(vec3(0.0, 1.0, 0.0)), sd = irradiance(-V), col;
          if (soft){ float n = texture(tNoise2, vQ*0.21 + vI.z*7.0 + uTime*0.012).r*0.65 + texture(tNoise2, vQ*0.55 + vI.z*3.0 - uTime*0.02).r*0.35; a *= sq(1.0 - r*r)*smoothstep(0.36, 0.66, n + (1.0 - r)*0.14)*1.5;
            float ph = 0.16 + 1.9*pow(sat(c*0.5 + 0.5), 7.0) + 2.6*pow(sat(c), 48.0); bool vap = vI.y > 2.5; col = uSunCol*sh*ph*(vap ? 0.80 : 0.72) + (up*0.45 + sd*0.45)*(vap ? 1.25 : 0.85); col = mix(col, vec3(luma(col)*1.08), vap ? 0.42 : 0.12); }
          else if (vI.y > 1.5 && vI.y < 2.5){
            // a flake of stone: a convex splinter of six uneven sides, tumbling, one facet to each side
            float cs = cos(vS), sn = sin(vS); vec2 q = mat2(cs, -sn, sn, cs)*vQ; q.y *= 1.25 + 0.75*abs(sin(vS*0.73 + vI.z*9.0)); float m = -1.0; vec2 e = vec2(1.0, 0.0);
            for (int i = 0; i < 6; i++){ float h = hash12(vec2(float(i) + 0.5, vI.z*317.0)), an = (float(i) + h*0.8)*1.0472; vec2 u = vec2(cos(an), sin(an)); float d = dot(q, u)/mix(0.50, 0.92, fract(h*7.7)); if (d > m){ m = d; e = u; } }
            a *= smoothstep(1.0, mix(0.82, 0.45, vI.w), mix(m, r, smoothstep(0.35, 0.8, vI.w)));
            vec3 n = normalize(vec3((mat2(cs, sn, -sn, cs)*e)*smoothstep(0.15, 0.55, m), 0.75)); n = n.x*vec3(uView[0][0], uView[1][0], uView[2][0]) + n.y*vec3(uView[0][1], uView[1][1], uView[2][1]) + n.z*vec3(uView[0][2], uView[1][2], uView[2][2]);
            col = vec3(0.150, 0.135, 0.120)*(uSunCol*sh*(0.12 + 1.5*sat(dot(n, uSun)*0.8 + 0.2)) + irradiance(n)); }
          else { a *= smoothstep(1.0, mix(0.2, 0.72, vI.w), r); col = vec3(0.88)*(uSunCol*sh*(0.30 + 2.2*pow(sat(c), 6.0)) + (up + sd)*0.45); }
          o = vec4(min(col, vec3(20.0))*a, a); }` });
    this.scene = new THREE.Scene(); this.scene.matrixWorldAutoUpdate = false; const m = new THREE.Mesh(g, mat); m.frustumCulled = false; this.scene.add(m); this.cam = new THREE.Camera();
    this.birds = birds(q);
  }
  draw(r, dst, depth, s) { this.u.tDepth.value = depth; const d = s.look?.dof ?? [0, 10, 0]; this.u.uDof.value.set(q0(d[0]), d[1], d[2], 0); this.u.uAir.value = s.air ?? 1; this.u.uBeam.value = s.beam ?? 0; r.setRenderTarget(dst); r.render(this.scene, this.cam); }
}
const q0 = (v) => v ?? 0;

// ---- a flock of choughs that nested on the horn --------------------------------------------------------------
export const LIFT = { value: 0 }; // metres: the flock keeps clear of the head while the dragon gets up
function birds() {
  const N = 30, g = new THREE.InstancedBufferGeometry(), P = [], I = [];
  // body along z, wings in x with an elbow; w = how far along the wing
  const v = [[0, 0.02, 0.30, 0], [0.05, 0, 0.05, 0], [-0.05, 0, 0.05, 0], [0, 0.0, -0.34, 0], [0.07, 0, -0.42, 0], [-0.07, 0, -0.42, 0], [0.04, 0.01, 0.13, 0], [0.04, 0.01, -0.08, 0], [0.30, 0.01, 0.16, 0.5], [0.28, 0.01, -0.07, 0.5], [0.62, 0.01, 0.02, 1], [0.50, 0.01, -0.12, 1], [-0.04, 0.01, 0.13, 0], [-0.04, 0.01, -0.08, 0], [-0.30, 0.01, 0.16, 0.5], [-0.28, 0.01, -0.07, 0.5], [-0.62, 0.01, 0.02, 1], [-0.50, 0.01, -0.12, 1]];
  v.forEach((a) => P.push(...a)); I.push(0, 1, 2, 1, 3, 2, 3, 4, 5, 6, 8, 7, 8, 9, 7, 8, 10, 9, 10, 11, 9, 12, 13, 14, 14, 13, 15, 14, 15, 16, 16, 15, 17);
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 4)); g.setIndex(I); const r = rng(5), S = []; for (let i = 0; i < N; i++) S.push(r(), r(), r(), r()); g.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(S), 4)); g.instanceCount = N;
  const m = new THREE.Mesh(g, new THREE.RawShaderMaterial({ name: 'birds', glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: { ...U, uLift: LIFT }, defines: { FLY: FLY0.toFixed(3) },
    vertexShader: /* glsl */`precision highp float; in vec4 position, aS; uniform mat4 uView, uProj; uniform float uTime, uLift; out vec3 vP;
      vec3 path(float T, vec4 s){ float t0 = 8.45 + 1.1*s.x, t = max(T - t0, 0.0); if (T > FLY){ float q = T - FLY; return vec3(-29.0 + 23.0*s.x + 1.2*q, 18.0 + 6.5*s.y + 0.6*q, 33.0 - 26.0*s.z - 15.6*q) + vec3(1.1*sin(q*1.1 + s.w*20.0), 0.8*sin(q*0.9 + s.y*30.0), 0.8*cos(q + s.x*20.0)); }
        float a = 2.6 + (s.y - 0.5)*1.4 - t*(0.34 + 0.16*s.z), R = 3.0 + 13.0*(1.0 - exp(-t*0.55)) + 7.0*s.w; vec3 h = vec3(-15.5 + 8.0*(s.w - 0.5), 6.0 + 10.0*s.z, -5.0 + 5.0*(s.y - 0.5)); vec3 c = vec3(1.0, 15.0 + 6.0*s.y + 1.2*sin(t*0.8 + s.x*9.0) + uLift*(1.7 - s.y), -9.0) + vec3(cos(a), 0.0, sin(a))*R; return mix(h, c, smoothstep(0.0, 2.2, t)); }
      void main(){ vec3 p = path(uTime, aS), q = path(uTime + 0.06, aS), d = q - p; vec3 f = length(d) > 1e-3 ? normalize(d) : vec3(0.0, 0.0, 1.0), x = normalize(cross(vec3(0.0, 1.0, 0.0), f)), y = cross(f, x); float gl = smoothstep(0.35, 0.65, sin(uTime*0.7 + aS.x*20.0)*0.5 + 0.5)*smoothstep(1.6, 3.0, uTime - 8.45 - 1.1*aS.x), b = sin(uTime*(19.0 + 6.0*aS.y) + aS.z*40.0); float an = mix(b*0.75 + 0.12, 0.14, gl*0.8), w = position.w; vec3 l = position.xyz; float ax = abs(l.x); l.y += ax*sin(an)*(w > 0.0 ? 1.0 : 0.0) + w*w*0.10*b*(1.0 - gl); l.x *= mix(1.0, cos(an), step(0.01, w)); l.y += l.z*(uTime > FLY ? 0.36 : 0.12); l *= uTime > FLY ? 1.7 : 1.15; vP = p + x*l.x + y*l.y + f*l.z; gl_Position = uTime < 8.45 + 1.1*aS.x && uTime < FLY ? vec4(2.0, 2.0, 2.0, 1.0) : uProj*uView*vec4(vP, 1.0); }`,
    fragmentShader: /* glsl */`precision highp float; in vec3 vP; layout(location=0) out vec4 o; ${COMMON}${SKYLOOK}${HAZE} void main(){ o = vec4(haze(vec3(0.012, 0.012, 0.014)*(irradiance(vec3(0.0, 1.0, 0.0)) + uSunCol*0.4), vP), 1.0); }` }));
  m.frustumCulled = false; return m;
}
