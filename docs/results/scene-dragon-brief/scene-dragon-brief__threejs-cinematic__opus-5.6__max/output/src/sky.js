// Sunrise sky: transmittance + multiple scattering tables, a sky-view table refreshed as the sun climbs,
// and the small environment/irradiance maps that light everything else.
import * as THREE from 'three';
import { U, Pass, rt } from './core.js';
import { COMMON, ATMO, SKYLOOK } from './glsl/common.js';

export const SUN_E0 = 22.0;

// ---- the same atmosphere on the CPU, for the colour of the key light -------------------------------
const RAY = [5.802e-3, 13.558e-3, 33.1e-3], OZO = [0.650e-3, 1.881e-3, 0.085e-3], MIE = 2.6;
export function sunTransmittance(el) {
  const SEA = 6360, RG = 6362.9, RT = 6460, r0 = RG + 0.1, mu = Math.sin(el);
  const L = -r0 * mu + Math.sqrt(r0 * r0 * (mu * mu - 1) + RT * RT), n = 80, od = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    const u0 = (i / n) ** 2, u1 = ((i + 1) / n) ** 2, t = ((u0 + u1) / 2) * L, dt = (u1 - u0) * L;
    const r = Math.max(Math.sqrt(r0 * r0 + t * t + 2 * r0 * t * mu), RG), h = r - SEA;
    const dR = Math.exp(-h / 8), dM = Math.exp(-(h - 2) / 1.6), dO = Math.max(0, 1 - Math.abs(h - 25) / 15);
    for (let k = 0; k < 3; k++) od[k] += (RAY[k] * dR + 4.44e-3 * MIE * dM + OZO[k] * dO) * dt;
  }
  return od.map((v) => Math.exp(-v));
}

export class Sky {
  constructor(q) {
    this.q = q;
    this.trans = rt(256, 64);
    this.ms = rt(32, 32);
    this.view = rt(q.skyW, q.skyH);
    this.env = rt(128, 64, { mips: true, min: THREE.LinearMipmapLinearFilter, wrap: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping });
    this.irr = rt(16, 16);
    const E0 = SUN_E0.toFixed(1);

    this.pTrans = new Pass(`${COMMON}${ATMO}
      void main(){
        float H = sqrt(RT*RT - RG*RG), rho = H*vUv.y, r = sqrt(rho*rho + RG*RG);
        float a = RT - r, b = rho + H, d = a + vUv.x*(b - a);
        float mu = d < 1e-4 ? 1.0 : clamp((H*H - rho*rho - d*d)/(2.0*r*d), -1.0, 1.0);
        vec3 od = vec3(0.0); float dt = d/48.0;
        for (int i = 0; i < 48; i++){ float t = (float(i) + 0.5)*dt, q = sqrt(r*r + t*t + 2.0*r*t*mu); vec3 s, e; float m; medium(q, s, m, e); od += e*dt; }
        o = vec4(exp(-od), 1.0);
      }`);

    const T = { tTrans: { value: this.trans.texture }, tMs: { value: this.ms.texture }, uSun: U.uSun };
    this.pMs = new Pass(`${COMMON}${ATMO}
      uniform sampler2D tTrans;
      vec3 sunT(float r, float mu){ if (raySphere(r, mu, RG) > 0.0) return vec3(0.0); return textureLod(tTrans, transUv(r, mu), 0.0).rgb; }
      void main(){
        float ms = vUv.x*2.0 - 1.0; ms = sign(ms)*ms*ms; float r0 = mix(RG + 0.01, RT - 0.01, vUv.y*vUv.y);
        vec3 sun = vec3(sqrt(max(1.0 - ms*ms, 0.0)), ms, 0.0), L2 = vec3(0.0), F = vec3(0.0);
        for (int i = 0; i < 8; i++) for (int j = 0; j < 8; j++){
          float a = (float(i) + 0.5)/8.0*2.0*PI, c = (float(j) + 0.5)/8.0*2.0 - 1.0; vec3 d = vec3(sqrt(1.0 - c*c)*cos(a), c, sqrt(1.0 - c*c)*sin(a));
          float tg = raySphere(r0, c, RG), tt = raySphere(r0, c, RT), tm = tg > 0.0 ? tg : tt, dt = tm/20.0; vec3 th = vec3(1.0), l = vec3(0.0), f = vec3(0.0);
          for (int k = 0; k < 20; k++){
            float t = (float(k) + 0.5)*dt; vec3 p = vec3(0.0, r0, 0.0) + d*t; float r = length(p); vec3 s, e; float m; medium(r, s, m, e);
            vec3 sc = s + m, st = exp(-e*dt), q = (1.0 - st)/max(e, 1e-7);
            l += th*sc*q*sunT(r, dot(p/r, sun))*(1.0/(4.0*PI)); f += th*sc*q; th *= st;
          }
          if (tg > 0.0){ vec3 p = vec3(0.0, r0, 0.0) + d*tg; vec3 n = normalize(p); l += th*sunT(RG + 0.001, dot(n, sun))*max(dot(n, sun), 0.0)*0.75/PI; }
          L2 += l/64.0; F += f/64.0;
        }
        o = vec4(L2/(1.0 - min(F, vec3(0.97))), 1.0);
      }`, { tTrans: T.tTrans });

    this.pView = new Pass(`${COMMON}${ATMO}
      uniform sampler2D tTrans, tMs; uniform vec3 uSun;
      vec3 sunT(float r, float mu){
        // soft planet shadow, about the width of the sun
        float hz = -sqrt(max(1.0 - sq(RG/r), 0.0)); return textureLod(tTrans, transUv(r, max(mu, hz + 1e-4)), 0.0).rgb*smoothstep(hz - 0.006, hz + 0.006, mu);
      }
      vec3 msc(float r, float mu){ vec2 uv = vec2(0.5 + 0.5*sign(mu)*sqrt(abs(mu)), sqrt(sat((r - RG)/(RT - RG)))); return textureLod(tMs, uv, 0.0).rgb; }
      void main(){
        float az = vUv.x*vUv.x*PI, l = (vUv.y - 0.5)*2.0; l = sign(l)*l*l*0.5*PI;
        float se = asin(clamp(uSun.y, -1.0, 1.0)); vec3 sun = vec3(cos(se), sin(se), 0.0);
        vec3 d = vec3(cos(l)*cos(az), sin(l), cos(l)*sin(az));
        float r0 = RG + 0.10, tg = raySphere(r0, d.y, RG), tt = raySphere(r0, d.y, RT), tm = tg > 0.0 ? tg : tt;
        float c = dot(d, sun), pr = phaseR(c), pm = phaseM(c); vec3 L = vec3(0.0), th = vec3(1.0); float prev = 0.0;
        for (int i = 0; i < SKY_STEPS; i++){
          float u = (float(i) + 1.0)/float(SKY_STEPS), t1 = tm*u*u, dt = t1 - prev, t = prev + dt*0.45; prev = t1;
          vec3 p = vec3(0.0, r0, 0.0) + d*t; float r = length(p), mu = dot(p/r, sun); vec3 s, e; float m; medium(r, s, m, e);
          vec3 st = exp(-e*dt), q = (1.0 - st)/max(e, 1e-7);
          L += th*q*(sunT(r, mu)*(s*pr + m*pm) + msc(r, mu)*(s + m)); th *= st;
        }
        o = vec4(L*${E0}, 1.0);
      }`, { ...T }, { defines: { SKY_STEPS: q.skySteps } });

    this.pEnv = new Pass(`${COMMON}${SKYLOOK}
      void main(){
        float a = (vUv.x - 0.5)*2.0*PI, l = (vUv.y - 0.5)*PI; vec3 d = vec3(cos(l)*sin(a), sin(l), -cos(l)*cos(a));
        vec3 up = vec3(0.0); for (int i = 0; i < 10; i++){ float f = float(i), e = asin(sqrt((f + 0.5)/10.0)), b = f*2.39996; up += skyRad(vec3(cos(e)*cos(b), sin(e), cos(e)*sin(b))); } up /= 10.0;
        vec3 deck = 0.80*(up + uSunCol*max(uSun.y, 0.0));
        float g = sat(dot(normalize(vec3(d.x, 0.0, d.z) + 1e-4), normalize(vec3(uSun.x, 0.0, uSun.z))));
        deck += uSunCol*0.10*pow(g, 5.0)*smoothstep(-0.02, 0.05, uSun.y)*sat(1.0 + d.y*1.2);
        o = vec4(mix(deck, skyRad(normalize(vec3(d.x, max(d.y, 0.002), d.z))), smoothstep(-0.05, 0.01, d.y)), 1.0);
      }`, { tSky: U.tSky, tEnv: U.tEnv, tIrr: U.tIrr, uSun: U.uSun, uSunCol: U.uSunCol });

    this.pIrr = new Pass(`${COMMON}${SKYLOOK}
      void main(){
        vec3 n = octDec(vUv), t = normalize(cross(abs(n.y) < 0.9 ? vec3(0,1,0) : vec3(1,0,0), n)), b = cross(n, t), s = vec3(0.0);
        for (int i = 0; i < 72; i++){ float u = (float(i) + 0.5)/72.0, a = float(i)*2.39996323, r = sqrt(u); s += envRad(t*(r*cos(a)) + b*(r*sin(a)) + n*sqrt(1.0 - u), 3.0); }
        o = vec4(s/72.0, 1.0);
      }`, { tSky: U.tSky, tEnv: { value: this.env.texture }, tIrr: { value: null }, uSun: U.uSun, uSunCol: U.uSunCol });
    this.pEnv.u.tEnv = { value: null }; this.pEnv.mat.uniforms.tEnv = { value: null }; this.pEnv.mat.uniforms.tIrr = { value: null };

    U.tSky.value = this.view.texture; U.tEnv.value = this.env.texture; U.tIrr.value = this.irr.texture; U.tTrans.value = this.trans.texture;
    this.ready = false;

    // ---- backdrop -------------------------------------------------------------------------------
    this.uStars = { value: 0 }; this.uCirrus = { value: 1 }; this.uDisc = { value: 1 };
    const mat = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3, depthWrite: false, depthTest: true, depthFunc: THREE.LessEqualDepth, name: 'sky',
      uniforms: { ...U, uStars: this.uStars, uCirrus: this.uCirrus, uDisc: this.uDisc },
      vertexShader: `in vec3 position; out vec2 vNdc; void main(){ vNdc = position.xy; gl_Position = vec4(position.xy, 1.0, 1.0); }`,
      fragmentShader: `precision highp float; precision highp sampler3D; in vec2 vNdc; layout(location=0) out vec4 o;
        ${COMMON}${SKYLOOK}
        uniform mat4 uInvVP; uniform vec3 uCam; uniform float uStars, uCirrus, uDisc, uTime; uniform sampler2D tNoise2, tTrans;
        ${ATMO}
        void main(){
          vec4 q = uInvVP*vec4(vNdc, 1.0, 1.0); vec3 rd = normalize(q.xyz/q.w - uCam);
          vec3 d = normalize(vec3(rd.x, max(rd.y, -0.003), rd.z));
          vec3 c = skyRad(d);
          float cs = dot(d, uSun);
          // high ice clouds: long combed streaks that catch the sun long before the valley does
          if (d.y > 0.004){
            float t = 9.0/(d.y + 0.045); vec2 p = d.xz*t; p += vec2(uTime*0.02, 0.0);
            vec2 w = texture(tNoise2, p*0.010).rg - 0.5; vec2 s = vec2(p.x*0.92 + p.y*0.39, -p.x*0.39 + p.y*0.92) + w*5.0;
            float n = texture(tNoise2, s*vec2(0.0085, 0.040)).r*0.62 + texture(tNoise2, s*vec2(0.021, 0.12) + 0.3).r*0.38;
            float m = texture(tNoise2, p*0.0046 + 0.17).g; float a = smoothstep(0.50, 0.90, n + (m - 0.5)*0.85 + (texture(tNoise2, s*vec2(0.06, 0.31) + 0.7).r - 0.5)*0.22)*smoothstep(0.004, 0.10, d.y)*smoothstep(1.0, 0.35, d.y);
            // colour of sunlight at 9 km, with a little more left of the blue than at the summit
            float hz = -0.052; vec3 lit = textureLod(tTrans, transUv(RG + 6.0, max(uSun.y, hz + 0.0005)), 0.0).rgb*smoothstep(hz - 0.012, hz + 0.02, uSun.y)*${E0}/PI;
            float ph = 0.32 + 1.9*pow(sat(cs*0.5 + 0.5), 14.0);
            c = mix(c, c*0.80 + lit*ph*0.42, a*0.62*uCirrus);
          }
          // stars, fading with the dawn
          if (uStars > 0.001 && d.y > 0.0){
            vec3 sd = d*230.0; vec3 id = floor(sd), f = fract(sd) - 0.5; vec3 h = hash33(id);
            float sp = smoothstep(0.985, 1.0, h.x)*exp(-dot(f - (h - 0.5)*0.5, f - (h - 0.5)*0.5)*34.0);
            c += vec3(0.75 + 0.35*h.y, 0.85, 1.0 + 0.2*h.z)*sp*uStars*smoothstep(0.03, 0.35, d.y)*(0.75 + 0.25*sin(uTime*7.0*h.z + h.y*40.0));
          }
          // the disc, a little larger than life as through a long lens
          float R = 0.0118; float an = acos(clamp(cs, -1.0, 1.0)); float e = 1.0 - smoothstep(R - 0.0009, R + 0.0009, an);
          if (e > 0.0){ float mu = sqrt(max(1.0 - sq(an/R), 0.0)); c += uSunCol*uDisc*e*(0.45 + 0.55*mu)*3.4*smoothstep(-0.0035, 0.0012, rd.y); }
          c += uSunCol*uDisc*(0.0085*exp(-max(an - R, 0.0)*26.0) + 0.05*exp(-max(an - R, 0.0)*190.0));
          o = vec4(c, 1.0);
        }` });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 1000;
  }

  // el, az in radians; az = 0 looks to -Z
  setSun(el, az) {
    U.uSun.value.set(Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az)).normalize();
    const T = sunTransmittance(Math.max(el, -0.0045));
    const v = Math.min(Math.max((el + 0.0075) / 0.0125, 0), 1), vis = v * v * (3 - 2 * v);
    U.uSunCol.value.set(T[0], T[1], T[2]).multiplyScalar((SUN_E0 / Math.PI) * vis);
  }
  update(r) {
    if (!this.ready) { this.pTrans.render(r, this.trans); this.pMs.render(r, this.ms); this.ready = true; }
    this.pView.render(r, this.view); this.pEnv.render(r, this.env); this.pIrr.render(r, this.irr);
  }
}
