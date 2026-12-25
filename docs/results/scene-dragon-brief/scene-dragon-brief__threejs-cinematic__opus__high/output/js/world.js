// Mountains, heightmap, sky dome and the raymarched sea of clouds.
import * as THREE from 'three';
import { U, GLSL_COMMON, patch, fbm2, ridged2, clamp, smooth } from './core.js';

const softplus = (x, k) => (k * x > 30 ? x : Math.log(1 + Math.exp(k * x)) / k);
const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };

// A sharp horn peak. (lx,lz) local metres, s = scale, seed shifts noise, arms = ridge angles.
function hornH(lx, lz, s, seed, arms, plateau) {
  const x = lx / s, z = lz / s;
  const wa = 85 * smooth(10, 120, Math.hypot(x, z));
  const wx = x + wa * fbm2(x / 330 + seed, z / 330, 3), wz = z + wa * fbm2(x / 330 + 5 + seed, z / 330 + 3, 3);
  const r = Math.hypot(wx * 0.92, wz * 1.25), th = Math.atan2(wz, wx);
  const t = softplus(r - plateau, 0.4);
  let drop = 1.55 * t + 0.0017 * t * t + 22 * smooth(4, 60, t) * (s === 1 ? 1 : 0);
  let a = 0;
  for (const a0 of arms) { const w = (14 + 0.20 * r) / Math.max(r, 1); const d = angDiff(th, a0) / w; a = Math.max(a, Math.exp(-d * d)); }
  drop *= 1 - 0.50 * a * smooth(14, 70, r);
  // buttresses between the aretes: gullies cut deeper
  drop *= 1 + 0.10 * (1 - a) * smooth(30, 120, r);
  const amp = 0.2 + 0.20 * Math.max(r - plateau - 3, 0);
  const rid = ridged2(x / 95 + seed * 3, z / 95, 5);
  let n = (rid - 0.45) * amp * 1.25 + fbm2(x / 21 + seed, z / 21, 3) * Math.min(amp * 0.5, 5);
  // sine ledges (no sawtooth), strongest on steep middle slopes
  const yb = -drop + 18 * fbm2(x / 160, z / 160, 2);
  n += Math.sin(yb / 11 * Math.PI * 2) * 1.6 * smooth(25, 80, r);
  n += 0.25 * fbm2(x / 3.2, z / 3.2, 2) * (1 - smooth(plateau, plateau + 10, r)); // summit rocks
  if (s === 1) { // boulders and outcrops round the sleeper's dish
    const bo = Math.max(0, ridged2(x / 9 + 4.1, z / 9 - 2.3, 3) - 0.55) * 7.5 * smooth(8, 16, r) * (1 - smooth(30, 60, r));
    n += bo + Math.max(0, fbm2(x / 5, z / 5, 2)) * 1.4 * smooth(9, 14, r) * (1 - smooth(25, 45, r));
  }
  n -= 0.7 * (1 - smooth(0, plateau, r));  // a shallow dish where the sleeper lies
  let h = -drop + n;
  if (s === 1) { // satellite pinnacles round the main summit
    for (const [px, pz, ph, pr] of PINN) { const d = Math.hypot(lx - px, lz - pz); h = Math.max(h, ph - 1.9 * softplus(d - 3, 0.5) - 0.0025 * d * d + (rid - 0.45) * 0.12 * d); }
  }
  return h * s;
}
const PINN = [[46, -30, -38, 0], [-52, -18, -55, 0], [20, 58, -70, 0], [-30, 66, -92, 0], [80, 20, -96, 0]];

export const PEAKS = [
  // x, z, top height, scale, seed
  { x: -1250, z: -2500, top: -75, s: 1.35, seed: 3.1 },
  { x: 2350, z: -5600, top: 30, s: 2.4, seed: 7.7 },
  { x: -5200, z: -4200, top: -10, s: 2.6, seed: 11.2 },
  { x: 4300, z: -1700, top: -95, s: 1.9, seed: 5.5 },
  { x: -3300, z: 2500, top: -55, s: 2.1, seed: 9.9 },
  { x: 3500, z: 3900, top: -110, s: 2.3, seed: 2.2 },
  { x: 700, z: 6600, top: -20, s: 2.9, seed: 13.3 },
  { x: -8600, z: -9200, top: 110, s: 3.8, seed: 4.4 },
  { x: 9200, z: -8400, top: 50, s: 3.4, seed: 6.6 },
  { x: -9900, z: 1300, top: 20, s: 3.2, seed: 8.1 },
];
const MAIN_ARMS = [0.35, 1.95, 3.35, 4.95];
export function mainHeight(x, z) { return hornH(x, z, 1, 0, MAIN_ARMS, 16); }
function peakHeight(p, x, z) { return p.top + hornH(x - p.x, z - p.z, p.s, p.seed, [p.seed % 6.28, (p.seed * 2.3) % 6.28, (p.seed * 4.1) % 6.28], 5); }
export function heightAt(x, z) {
  let h = Math.hypot(x, z) < 1700 ? mainHeight(x, z) : -3000;
  for (const p of PEAKS) { const r = Math.hypot(x - p.x, z - p.z); if (r < 900 * p.s) h = Math.max(h, peakHeight(p, x, z)); }
  return h;
}

// log-polar fan mesh around a centre
function fanGeometry(fn, cx, cz, rMax, NR, NA, r0) {
  const k = Math.log(rMax / r0 + 1) / NR;
  const pos = [], idx = [];
  pos.push(cx, fn(cx, cz), cz);
  for (let i = 1; i <= NR; i++) {
    const r = r0 * (Math.exp(k * i) - 1);
    for (let j = 0; j < NA; j++) { const a = j / NA * Math.PI * 2; const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; pos.push(x, fn(x, z), z); }
  }
  for (let j = 0; j < NA; j++) idx.push(0, 1 + (j + 1) % NA, 1 + j);
  for (let i = 1; i < NR; i++) for (let j = 0; j < NA; j++) {
    const a = 1 + (i - 1) * NA + j, b = 1 + (i - 1) * NA + (j + 1) % NA, c = 1 + i * NA + j, d = 1 + i * NA + (j + 1) % NA;
    idx.push(a, b, d, a, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

function rockMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0 });
  patch(m, {
    fragHead: /* glsl */`
      float rockN(vec3 p){ return vnoise3(p)*0.5 + vnoise3(p*2.13)*0.25 + vnoise3(p*4.41)*0.125; }
    `,
    frag: (s) => s
      .replace('#include <color_fragment>', /* glsl */`#include <color_fragment>
        vec3 P = vWP;
        float dist = length(P - uCamPos);
        float fp = dist*0.0012;                       // ~ metres per pixel
        float bed = P.y + 9.0*sin(P.x*0.021) + 7.0*sin(P.z*0.017) + 6.0*rockN(P*0.03);
        float band = 0.5+0.5*sin(bed*0.21);
        float n1 = rockN(P*0.35), n2 = rockN(P*0.06), n3 = rockN(P*0.011+1.7);
        vec3 rock = mix(vec3(0.075,0.074,0.076), vec3(0.155,0.145,0.135), n2);
        rock = mix(rock, vec3(0.20,0.19,0.18), smoothstep(0.62,0.85,n3)*0.5);
        rock *= 0.80 + 0.30*n1 + 0.12*band;
        vec3 wn = normalize(vWN);
        float snowN = rockN(P*0.05 + 7.0)*0.55 + rockN(P*0.4)*0.3 + rockN(P*2.0)*0.15;
        float ledge = 0.5+0.5*sin(bed*0.57);
        float snowAmt = smoothstep(0.50, 0.70, wn.y + (snowN-0.5)*0.6 + ledge*0.10);
        snowAmt *= smoothstep(-360.0, -260.0, P.y + snowN*60.0);
        snowAmt *= mix(1.0, smoothstep(0.38, 0.62, rockN(P*0.16 + 3.0)), 1.0 - smoothstep(-30.0, -60.0, P.y));
        vec3 snow = vec3(0.70,0.72,0.77)*(0.90 + 0.12*n1);
        diffuseColor.rgb = mix(rock, snow, snowAmt);
        float vSnow = snowAmt;
      `)
      .replace('#include <roughnessmap_fragment>', /* glsl */`#include <roughnessmap_fragment>
        roughnessFactor = mix(0.90, 0.6, vSnow);
      `)
      .replace('#include <normal_fragment_maps>', /* glsl */`#include <normal_fragment_maps>
        { // derivative bump: crags at three scales, each faded by its pixel footprint
          vec3 vp = -vViewPosition;
          float h = 0.0;
          h += (rockN(P*0.045) - 0.5)*9.0 * (1.0 - smoothstep(4.0, 12.0, fp));
          h += (rockN(P*0.19) - 0.5)*2.6 * (1.0 - smoothstep(1.0, 3.0, fp));
          h += (rockN(P*0.85) - 0.5)*0.55 * (1.0 - smoothstep(0.25, 0.7, fp));
          h *= mix(1.0, 0.3, vSnow);
          vec3 dpx = dFdx(vp), dpy = dFdy(vp); float dhx = dFdx(h), dhy = dFdy(h);
          vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1);
          vec3 gr = sign(det)*(dhx*r1 + dhy*r2);
          normal = normalize(abs(det)*normal - gr);
        }
      `),
  });
  return m;
}

export function buildMountains(scene) {
  const rock = rockMaterial();
  const main = new THREE.Mesh(fanGeometry(mainHeight, 0, 0, 1700, 190, 360, 0.55), rock);
  main.castShadow = true; main.receiveShadow = true;
  scene.add(main);
  for (const p of PEAKS) {
    const g = fanGeometry((x, z) => peakHeight(p, x, z), p.x, p.z, 900 * p.s, 70, 160, 3 * p.s);
    const m = new THREE.Mesh(g, rock); m.receiveShadow = false; scene.add(m);
  }
  return { main, rock };
}

// heightmap texture for the cloud shader (ray end + mountain shadow on the clouds)
export function buildHeightTex(N = 768) {
  const R = U.uHeightRange.value; // x0, z0, w, h
  const data = new Uint16Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = R.x + (i + 0.5) / N * R.z, z = R.y + (j + 0.5) / N * R.w;
    let h = -3000;
    if (Math.hypot(x, z) < 1700) h = mainHeight(x, z);
    for (const p of PEAKS) { const r = Math.hypot(x - p.x, z - p.z); if (r < 900 * p.s) h = Math.max(h, peakHeight(p, x, z)); }
    data[j * N + i] = THREE.DataUtils.toHalfFloat(Math.max(h, -3000));
  }
  const t = new THREE.DataTexture(data, N, N, THREE.RedFormat, THREE.HalfFloatType);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true;
  return t;
}

// ---------- sky dome ----------
export function buildSky(scene) {
  const mat = new THREE.ShaderMaterial({
    uniforms: U, side: THREE.BackSide, depthWrite: false, depthTest: false, glslVersion: THREE.GLSL3,
    vertexShader: /* glsl */`
      out vec3 vDir;
      void main(){ vDir = position; vec4 p = projectionMatrix*modelViewMatrix*vec4(position + cameraPosition, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */`
      precision highp float; precision highp sampler3D;
      uniform sampler3D uNoise3;
      in vec3 vDir; out vec4 o;
      ${GLSL_COMMON}
      void main(){
        vec3 d = normalize(vDir);
        float mu = dot(d, uSunDir);
        vec3 c = skyBase(d);
        // faint stars before dawn
        if (d.y > 0.05){ vec3 sp = floor(d*900.0); float st = hash13(sp); c += vec3(0.8,0.85,1.0)*step(0.9985, st)*smoothstep(0.05,0.4,d.y)*(1.0-smoothstep(0.0,0.45,uDawn))*0.25; }
        // high altocumulus field, lit from below by the low sun
        if (d.y > 0.012){
          vec2 uv = d.xz*(5200.0/d.y);
          vec2 w = uv + vec2(uTime*6.0, uTime*1.5);
          float n = texture(uNoise3, vec3(w.x/9000.0, w.y/26000.0, 0.37)).r;
          float m = texture(uNoise3, vec3(w/2600.0, 0.71)).g;
          float big = texture(uNoise3, vec3(w/34000.0 + vec2(0.3, 0.1), 0.13)).r;
          float cov = smoothstep(0.50, 0.78, n*0.75 + m*0.35 + 0.02) * smoothstep(0.30, 0.62, big);
          float fade = smoothstep(0.012, 0.10, d.y) * (1.0 - smoothstep(0.45, 0.9, d.y)*0.6);
          float a = cov*fade*0.9;
          float lit = 0.55 + 0.45*m;
          vec3 cl = uSunCol*(0.55 + 2.2*pow(max(mu,0.0),5.0) + 0.6*hgPhase(mu,0.5))*lit*1.25;
          cl = mix(cl, cl*vec3(1.05,0.72,0.82), (1.0-uDawn)*0.6);
          cl += skyBase(vec3(0,1,0))*0.6;
          c = mix(c, cl*uSkyI, a);
        }
        // sun disk (behind the far cloud bank)
        float bt = bankTop(d);
        float sd = acos(clamp(mu, -1.0, 1.0));
        float R = 0.0078;
        float limb = 1.0 - 0.45*(1.0 - sqrt(max(0.0, 1.0 - (sd/R)*(sd/R))));
        float disk = (1.0 - smoothstep(R*0.92, R*1.05, sd))*limb;
        c += uSunCol*disk*30.0*smoothstep(bt-0.0006, bt+0.0012, d.y);
        // far cumulus bank on the horizon
        float bn = texture(uNoise3, vec3(atan(d.x,-d.z)*1.9, d.y*14.0, 0.21)).r;
        float btop = bt + (bn-0.5)*0.004;
        if (d.y < btop){
          float edge = 1.0 - smoothstep(0.0, 0.006, btop - d.y);
          float sa = pow(max(mu,0.0), 30.0);
          vec3 bc = hazeCol(d)*mix(0.78, 0.94, uDawn) + vec3(0.02,0.015,0.03)*(1.0-uDawn);
          bc += uSunCol*edge*(sa*7.0 + pow(max(mu,0.0),4.0)*0.8)*mix(0.4,1.0,uSunVis);
          c = mix(c, bc, smoothstep(btop, btop-0.0030, d.y));
        }
        if (d.y < 0.0) c = mix(c, hazeCol(d)*0.95, smoothstep(0.0, -0.01, d.y));
        o = vec4(c, 1.0);
      }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(1000, 64, 32), mat);
  m.frustumCulled = false; m.renderOrder = -10;
  scene.add(m);
  return m;
}

// ---------- sea of clouds (slab raymarch, drawn on a plane at the slab top) ----------
export const CLOUD_TOP = -205;
export function cloudFrag() { return /* glsl */`
      precision highp float; precision highp sampler3D;
      #define PLANE_Y -205.0
      uniform sampler3D uNoise3; uniform sampler2D uHeight; uniform vec4 uHeightRange;
      uniform sampler2D tScene; uniform sampler2D tDepth; uniform mat4 uInvVP;
      in vec2 vUv; out vec4 o;
      ${GLSL_COMMON}
      float terrH(vec2 xz){ vec2 uv = (xz - uHeightRange.xy)/uHeightRange.zw; return textureLod(uHeight, uv, 0.0).r; }
      float topH(vec2 xz){
        float b = textureLod(uNoise3, vec3(xz/7400.0, 0.31), 0.0).r;
        float m = textureLod(uNoise3, vec3(xz/2300.0 + vec2(uTime*0.0007, 0.0), 0.63), 0.0).r;
        float topv = -330.0 + (b-0.5)*190.0 + (m-0.5)*120.0;
        float r = length(xz);
        topv -= 40.0*(1.0 - smoothstep(200.0, 1100.0, r));   // the deck sits a little lower round the main peak
        return topv;
      }
      float dens(vec3 p, float top){
        float h = top - p.y;                 // depth below the local top
        if (h < -85.0) return 0.0;
        vec3 q = p/640.0 + vec3(uTime*0.0030, 0.0, uTime*0.0008);
        float n = textureLod(uNoise3, q, 0.0).r;
        float n2 = textureLod(uNoise3, p/230.0 + vec3(0.37, uTime*0.002, 0.0), 0.0).r;
        float e = textureLod(uNoise3, p/95.0 + vec3(uTime*0.005, 0.0, 0.0), 0.0).g;
        float hb = h + (n-0.5)*150.0 + (n2-0.5)*55.0;   // billowing domes
        float d = smoothstep(-6.0, 28.0, hb);
        d -= (1.0-e)*0.45*(1.0 - smoothstep(0.0, 45.0, hb));   // wispy, eroded rims
        return max(d, 0.0);
      }
      void main(){
        vec4 sc = texture(tScene, vUv);
        float dz = texture(tDepth, vUv).r;
        vec4 wp = uInvVP*vec4(vUv*2.0-1.0, dz*2.0-1.0, 1.0); wp.xyz /= wp.w;
        vec3 ro = uCamPos; vec3 rd = normalize(wp.xyz - ro);
        float tScene = dz >= 0.999999 ? 1e9 : length(wp.xyz - ro);
        if (rd.y > -0.0005 || ro.y < PLANE_Y - 1.0){ o = vec4(sc.rgb, 1.0); return; }
        float t0 = max(0.0, (ro.y - PLANE_Y)/(-rd.y));
        if (t0 > tScene){ o = vec4(sc.rgb, 1.0); return; }
        vec3 vW = ro + rd*t0;
        float sigma = 0.022;
        vec3 L = uSunDir;
        float mu = dot(rd, L);
        float phase = mix(hgPhase(mu, 0.6), hgPhase(mu, -0.25), 0.35) + 0.5*hgPhase(mu, 0.9);
        float T = 1.0; vec3 S = vec3(0.0); vec3 A = vec3(0.0);
        float t = 0.0;
        float jitter = hash12(gl_FragCoord.xy);
        vec3 hitP = vW + rd*20000.0; float hit = 0.0;
        vec3 skyTop = skyBase(vec3(0.0,1.0,0.0));
        vec3 skyHor = hazeCol(vec3(rd.x, 0.0, rd.z));
        vec3 bellyC = vec3(0.075,0.085,0.125)*uSkyI*mix(0.75,1.0,uDawn);
        for (int i = 0; i < 140; i++){
          if (t0 + t > tScene) break;
          vec3 p = vW + rd*t;
          float top = topH(p.xz);
          float above = p.y - (top + 90.0);
          if (above > 0.0){ t += clamp(above/max(-rd.y, 0.003), 3.0, 2500.0); if (t > 60000.0) break; continue; }
          if (p.y < top - 220.0) break;
          float dt = clamp((t0 + t)*0.004, 3.0, 60.0);
          vec3 pj = p + rd*dt*jitter;
          float d = dens(pj, top);
          if (d > 0.002){
            if (hit < 0.5){ hit = 1.0; hitP = pj; }
            float ld1 = dens(pj + L*16.0, top), ld2 = dens(pj + L*50.0, top), ld3 = dens(pj + L*150.0, topH(pj.xz + L.xz*150.0));
            float tau = (ld1*16.0 + ld2*34.0 + ld3*100.0)*sigma;
            float ms = 0.0, a = 1.0, b = 1.0;
            for (int k = 0; k < 3; k++){ ms += a*exp(-tau*b); a *= 0.5; b *= 0.3; }
            float up1 = dens(pj + vec3(0.0, 22.0, 0.0), top), up2 = dens(pj + vec3(0.0, 60.0, 0.0), top);
            float ao = exp(-(up1*22.0 + up2*38.0)*sigma*0.7);
            float powder = 1.0 - exp(-d*sigma*50.0);
            vec3 amb = mix(bellyC, skyTop*0.9 + skyHor*0.35, ao);
            float st = d*sigma*dt;
            float Ts = exp(-st);
            vec3 sl = uSunCol*(ms*phase*5.0*mix(0.5,1.0,powder));
            S += T*(1.0-Ts)*sl;
            A += T*(1.0-Ts)*amb;
            T *= Ts;
            if (T < 0.02) break;
          }
          t += d > 0.002 ? dt : dt*2.2;
        }
        // mountain shadow on the deck: march to the sun over the heightmap
        float sh = 1.0;
        if (hit > 0.5){
          float tt = 25.0;
          for (int k = 0; k < 28; k++){
            vec3 q = hitP + L*tt;
            float hh = terrH(q.xz);
            sh = min(sh, clamp((q.y - hh)/(tt*0.012) + 0.5, 0.0, 1.0));
            tt *= 1.21;
            if (q.y > 120.0) break;
          }
        }
        vec3 col = S*uSunI*uSunVis*sh + A;
        float alpha = 1.0 - T;
        // aerial perspective by distance to the first hit
        if (hit < 0.5){ o = vec4(sc.rgb, 1.0); return; }
        vec3 fogged = atmo(col/max(alpha,1e-3), hitP);
        o = vec4(sc.rgb*T + fogged*alpha, 1.0);
      }`; }
