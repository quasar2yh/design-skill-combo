// Wing membranes: rebuilt every frame from the bones, with sag, slack when folded, billow under load.
import * as THREE from 'three';
import { BONES, B, WING, FINGER_REST, SPUR_REST, profile } from './rig.js';
import { V, qrot } from './pose.js';
import { U } from '../core.js';
import { D, VEL_FS } from './material.js';
import { COMMON, SKYLOOK, HAZE, SHADOW, BRDF } from '../glsl/common.js';

const NU = 13, NV = 19;                     // grid per panel
const PANELS = 6;                           // f1-f2, f2-f3, f3-f4, f4-spur, spur-body, propatagium
const VERTS = PANELS * NU * NV;

const along = (pts, v) => { let L = 0; const l = []; for (let i = 1; i < pts.length; i++) { l.push(V.len(V.sub(pts[i], pts[i - 1]))); L += l[i - 1]; } let d = v * L; for (let i = 0; i < l.length; i++) { if (d <= l[i] || i === l.length - 1) return { i, t: d / l[i] }; d -= l[i]; } };
// flank attachment: rest points with the spine bones that carry them
const FLANK = Array.from({ length: NV }, (_, k) => {
  const t = k / (NV - 1), z = WING.bodyA[2] + (WING.bodyB[2] - WING.bodyA[2]) * t, p = profile(z, []), a = 1.05 + 0.18 * t;
  const pt = [p[1] * Math.sin(a) * 0.97, p[0] + p[2] * Math.cos(a) * 0.97, z];
  const chain = [B.pelvis, B.spine1, B.spine2, B.spine3, B.chest], zs = [0.1, 1.65, 2.75, 3.8, 4.85]; let i = 0; while (i < 3 && z > zs[i + 1]) i++;
  const u = Math.min(Math.max((z - zs[i]) / (zs[i + 1] - zs[i]), 0), 1);
  return { pt, a: chain[i], b: chain[i + 1], u };
});
const NECKPT = [0.62, 0.50, 5.55];

export class Wings {
  constructor(q) {
    const n = VERTS * 2; this.n = n;
    this.pos = new Float32Array(n * 3); this.nor = new Float32Array(n * 3); this.prev = new Float32Array(n * 3); this.cmp = new Float32Array(n); // cmp: how far a panel is pushed together, 0 spread .. 1 shut
    const uv = new Float32Array(n * 4), idx = [];
    for (let s = 0; s < 2; s++) for (let p = 0; p < PANELS; p++) {
      const o = s * VERTS + p * NU * NV;
      for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const k = (o + j * NU + i) * 4; uv[k] = i / (NU - 1); uv[k + 1] = j / (NV - 1); uv[k + 2] = p; uv[k + 3] = s; }
      for (let j = 0; j < NV - 1; j++) for (let i = 0; i < NU - 1; i++) { const a = o + j * NU + i, b = a + 1, c = a + NU, d = c + 1; if (s ^ (p === 5)) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); }
    }
    const g = new THREE.BufferGeometry();
    this.aPos = new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage); this.aNor = new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage); this.aPrev = new THREE.BufferAttribute(this.prev, 3).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', this.aPos); g.setAttribute('normal', this.aNor); g.setAttribute('aPrev', this.aPrev); g.setAttribute('aUv', new THREE.BufferAttribute(uv, 4)); g.setIndex(idx);
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    this.geo = g;
    this.mat = new THREE.RawShaderMaterial({ name: 'membrane', glslVersion: THREE.GLSL3, uniforms: { ...U, ...D }, side: THREE.DoubleSide, defines: { SHADOW_TAPS: q.shadowTaps }, vertexShader: VS, fragmentShader: FS });
    this.depthMat = new THREE.RawShaderMaterial({ name: 'membraneDepth', glslVersion: THREE.GLSL3, uniforms: { ...U, ...D }, side: THREE.DoubleSide,
      vertexShader: `in vec3 position; uniform mat4 uShadowM; void main(){ gl_Position = uShadowM*vec4(position, 1.0); }`, fragmentShader: `precision highp float; layout(location=0) out vec4 o; void main(){ o = vec4(1.0); }` });
    this.velMat = new THREE.RawShaderMaterial({ name: 'membraneVelocity', glslVersion: THREE.GLSL3, uniforms: { ...U, ...D }, side: THREE.DoubleSide, vertexShader: `in vec3 position, aPrev; uniform mat4 uView, uProj, uPrevVP; out vec4 vA, vB; void main(){ vA = gl_Position = uProj*uView*vec4(position, 1.0); vB = uPrevVP*vec4(aPrev, 1.0); }`, fragmentShader: VEL_FS });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 5;
    // rest distances between struts, to know how much slack a folded wing has
    this.rest = null;
  }
  struts(rig, s) {
    const sd = s ? 'R' : 'L', m = s ? -1 : 1, out = [];
    for (let f = 0; f < 4; f++) { const pts = FINGER_REST[sd][f], bn = ['a', 'b', 'c'].map((k) => B[`f${f}${k}${sd}`]); out.push(Array.from({ length: NV }, (_, j) => { const { i, t } = along(pts, j / (NV - 1)); const v = pts[i].map((c, k) => c + (pts[i + 1][k] - c) * t); return rig.point(bn[i], v); })); }
    { const [a, b] = SPUR_REST[sd]; out.push(Array.from({ length: NV }, (_, j) => rig.point(B['spur' + sd], a.map((c, k) => c + (b[k] - c) * (j / (NV - 1)))))); }
    out.push(FLANK.map((f) => { const p = [f.pt[0] * m, f.pt[1], f.pt[2]], a = rig.point(f.a, p), b = rig.point(f.b, p); return a.map((c, k) => c + (b[k] - c) * f.u); }));
    return out;
  }
  // P.airL / P.airR: signed billow (+ = pushed towards the dorsal side), P.flutter 0..1, T seconds
  build(rig, P, T, pos = this.pos) {
    const first = !this.rest; if (first) this.rest = [[], []];
    for (let s = 0; s < 2; s++) {
      const st = this.struts(rig, s), sd = s ? 'R' : 'L', m = s ? -1 : 1, air = (s ? P.airR : P.airL) ?? 0, base = s * VERTS;
      const wrist = rig.wp[B['wrist' + sd]], elbow = rig.wp[B['fore' + sd]], shoulder = rig.wp[B['hum' + sd]];
      const up = qrot(rig.wq[B['fore' + sd]], [0, 1, 0]);
      for (let p = 0; p < 5; p++) {
        const A = st[p], C = st[p + 1], o = base + p * NU * NV, scallop = [0.15, 0.17, 0.18, 0.16, 0.14][p];
        if (first) this.rest[s][p] = A.map((a, j) => V.len(V.sub(a, C[j])));
        for (let j = 0; j < NV; j++) {
          const v = j / (NV - 1);
          for (let i = 0; i < NU; i++) {
            const u = i / (NU - 1), arc = 4 * u * (1 - u), vv = v * (1 - scallop * arc * v), fj = vv * (NV - 1), j0 = Math.min(Math.floor(fj), NV - 2), t = fj - j0;
            const a = [0, 1, 2].map((k) => A[j0][k] + (A[j0 + 1][k] - A[j0][k]) * t), c = [0, 1, 2].map((k) => C[j0][k] + (C[j0 + 1][k] - C[j0][k]) * t);
            const d = V.len(V.sub(a, c)), d0 = this.rest[s][p][j0] + (this.rest[s][p][j0 + 1] - this.rest[s][p][j0]) * t;
            // panel normal from the two struts, kept on the dorsal side
            let n = V.cross(V.sub(c, a), V.sub(A[NV - 1], A[0])); n = V.norm(n); if (V.dot(n, up) < 0) n = V.mul(n, -1);
            if (pos === this.pos) this.cmp[o + j * NU + i] = d0 > 0 ? Math.max(1 - d / d0, 0) : 0;
            const slack = Math.min(Math.sqrt(Math.max(d0 * d0 - d * d, 0)) * 0.5, 0.10 * d0 + 0.42) * Math.min(d0, 1);
            const bill = d0 * (0.05 + 0.13 * Math.abs(air)) * Math.sign(air || -1);
            const fold = Math.min(slack / (0.3 * d0 + 0.05), 1);
            const wave = (P.flutter ?? 0) * d0 * 0.030 * v * Math.sin(T * 17 + p * 2.1 + v * 7 - u * 5 + s) + 0.006 * d0 * Math.sin(T * 2.3 + p * 1.7 + v * 3);
            const h = Math.sin(Math.PI * u) * (bill * (1 - fold) - slack) * Math.min(1, v * 3.2 + 0.12) + wave * arc;
            // fine pleats when folded
            const pl = fold * 0.05 * Math.sin(u * Math.PI * 5) * Math.min(1, v * 2);
            const k = (o + j * NU + i) * 3; for (let q = 0; q < 3; q++) pos[k + q] = a[q] + (c[q] - a[q]) * u + n[q] * (h + pl);
          }
        }
      }
      // leading-edge membrane between neck, elbow and wrist
      const o = base + 5 * NU * NV, nk = rig.point(B.neck0, [NECKPT[0] * m, NECKPT[1], NECKPT[2]]);
      for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
        const u = i / (NU - 1), v = j / (NV - 1);                       // v: body -> wrist, u: arm -> free edge
        const arm = v < 0.4 ? shoulder.map((c, k) => c + (elbow[k] - c) * (v / 0.4)) : elbow.map((c, k) => c + (wrist[k] - c) * ((v - 0.4) / 0.6));
        const e0 = nk.map((c, k) => c + (wrist[k] - c) * v), sag = Math.sin(Math.PI * v) * 0.22, mid = V.sub(elbow, e0);
        const edge = e0.map((c, k) => c + mid[k] * sag), b = Math.sin(Math.PI * u) * Math.sin(Math.PI * v) * 0.18;
        const q = (o + j * NU + i) * 3; for (let k = 0; k < 3; k++) pos[q + k] = arm[k] + (edge[k] - arm[k]) * u - up[k] * b;
      }
    }
    return pos;
  }
  normals() {
    const { pos, nor } = this; nor.fill(0);
    for (let g = 0; g < PANELS * 2; g++) {
      const o = g * NU * NV;
      for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
        const a = (o + j * NU + Math.max(i - 1, 0)) * 3, b = (o + j * NU + Math.min(i + 1, NU - 1)) * 3, c = (o + Math.max(j - 1, 0) * NU + i) * 3, d = (o + Math.min(j + 1, NV - 1) * NU + i) * 3;
        const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[d] - pos[c], vy = pos[d + 1] - pos[c + 1], vz = pos[d + 2] - pos[c + 2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = (Math.hypot(nx, ny, nz) || 1) / (1 - 0.5 * this.cmp[o + j * NU + i]), k = (o + j * NU + i) * 3; // the length of the normal carries cmp
        nor[k] = nx / l; nor[k + 1] = ny / l; nor[k + 2] = nz / l;
      }
    }
    this.aPos.needsUpdate = this.aNor.needsUpdate = true;
  }
}

const VS = /* glsl */`precision highp float; in vec3 position, normal; in vec4 aUv; uniform mat4 uView, uProj; out vec3 vP, vN; out vec4 vUv;
void main(){ vP = position; vN = normal; vUv = aUv; gl_Position = uProj*uView*vec4(position, 1.0); }`;
const FS = /* glsl */`precision highp float; precision highp int; precision highp sampler3D; precision highp sampler2DShadow;
layout(location=0) out vec4 o; in vec3 vP, vN; in vec4 vUv; uniform sampler2D tVeins, tNoise2; uniform float uCrust, uSnow, uTime;
${COMMON}${SKYLOOK}${HAZE}${SHADOW}${BRDF}
vec3 bump(vec3 N, vec3 P, vec2 uv, vec2 n){ vec3 dp1 = dFdx(P), dp2 = dFdy(P); vec2 d1 = dFdx(uv), d2 = dFdy(uv); vec3 a = cross(dp2, N), b = cross(N, dp1); vec3 T = a*d1.x + b*d2.x, B = a*d1.y + b*d2.y; float m = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-12)); return normalize(N + (T*n.x + B*n.y)*m); }
void main(){
  float u = vUv.x, v = vUv.y, p = vUv.z, sd = vUv.w; vec3 V = normalize(uCam - vP), gN = normalize(vN); if (dot(gN, V) < 0.0) gN = -gN;
  // material coordinates in metres-ish: struts fan out, so the net widens towards the edge
  vec2 q = vec2((u + p*1.37 + sd*3.1)*mix(0.35, 1.0, v), v*1.7 + p*0.31);
  vec4 t = texture(tVeins, q*0.62), t2 = texture(tVeins, q*2.3 + 0.4); float n = texture(tNoise2, q*0.45).r;
  // main vessels leave the finger bones and branch towards the free edge
  float br = abs(fract((u - 0.5)*sign(u - 0.5)*2.0*3.0 + v*3.2 + (n - 0.5)*0.55) - 0.5)*2.0; float ves = smoothstep(0.93, 1.0, br)*smoothstep(0.02, 0.25, min(u, 1.0 - u))*0.55;
  float vein = max(max(t.b, t2.b*0.45), ves), edge = min(u, 1.0 - u);
  // age: nicks along the trailing edge
  if (p < 4.5){ float w = texture(tNoise2, q*vec2(1.7, 0.8) + 0.2).g*0.6 + texture(tNoise2, q*5.0).r*0.4; if (v > 0.985 - 0.055*smoothstep(0.45, 0.75, w)) discard; }
  // a folded wing packs its veins finer than the pixels: without this fade they catch the sun as dashes
  float fq = max(length(dFdx(q)), length(dFdy(q))), rl = smoothstep(0.050, 0.012, fq);
  vec3 N = bump(gN, vP, q*0.62, (t.xy*2.0 - 1.0)*0.75*rl); N = bump(N, vP, q*2.3, (t2.xy*2.0 - 1.0)*0.30*rl);
  float thick = mix(1.0, 0.42, smoothstep(0.0, 0.22, edge)*smoothstep(0.0, 0.2, v)) + vein*0.55 + (t.a - 0.5)*0.45 + 0.25*(1.0 - v) + 3.0*smoothstep(0.20, 0.05, edge*mix(0.25, 5.5, v))*step(p, 4.5);
  vec3 alb = mix(vec3(0.070, 0.018, 0.013), vec3(0.026, 0.011, 0.010), sat(vein*0.8 + (1.0 - v)*0.45)); alb *= 0.7 + 0.6*t.a; alb = mix(alb, vec3(0.055, 0.042, 0.036), smoothstep(0.4, 0.75, n)*0.45);
  float sh = sunShadow(vP, dot(gN, uSun) < 0.0 ? -gN : gN, gl_FragCoord.xy), nl = dot(N, uSun); // thin skin: the bias always goes towards the sun
  Surf s; s.alb = alb; s.n = N; s.rough = 0.46 + 0.2*n; s.metal = 0.0; s.ao = mix(0.75, 1.0, v); s.spec = 1.0; s.emis = vec3(0.0); s.sss = 0.0; s.sssCol = vec3(0.0);
  // stone dust and snow of the long sleep
  float cr = smoothstep(0.0, 0.2, uCrust*1.15 - n*0.8 - t2.a*0.2); s.alb = mix(s.alb, vec3(0.17, 0.165, 0.16)*(0.7 + 0.6*t2.a), cr); s.rough = mix(s.rough, 0.93, cr); thick += cr*2.0;
  float sn = smoothstep(0.50, 0.70, N.y*0.75 + (n - 0.5)*0.6 - (1.0 - uSnow)*1.1); s.alb = mix(s.alb, vec3(0.80, 0.84, 0.90), sn); thick += sn*2.0;
  thick += 1.05*smoothstep(0.28, 0.62, (1.0 - length(vN))*2.0); // a folded wing is many skins deep
  vec3 c = shadeSurf(s, V, gN, sh*smoothstep(-0.02, 0.10, dot(gN, uSun))); // lit from behind: a tilted vein must not mirror a sun the skin itself hides
  // light through the skin: Beer-Lambert with blood in the way
  vec3 tr = exp(-thick*vec3(0.80, 2.20, 5.3)*1.62);
  float back = sat(-nl), fwd = pow(sat(dot(-V, uSun)), 5.0);
  c += uSunCol*sh*tr*(0.70*back + 0.03 + 1.30*fwd*smoothstep(0.0, 0.25, back + 0.12))*0.80;
  c += irradiance(-N)*tr*0.40;
  o = vec4(haze(c, vP), 1.0);
}`;
