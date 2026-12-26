// Night sky painted in ink and wash: sky dome, the Milky Way as brush-spattered grains (with analytic star
// trails), a cloud sea with the river of light, layered cloud banks on the horizon, cloud islands and puffs.
import * as THREE from 'three';
import { U, NOISE, LIGHT, OUTS, toonMat, rng, ISLAND } from './core.js';

const SKY_R = 4000;

// ---------- sky dome ----------
const DOME_VERT = `out vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * viewMatrix * vec4(cameraPosition + position, 1.0); p.z = p.w * 0.99999; gl_Position = p; }`;
const DOME_FRAG = `
uniform float uSkyAng; uniform vec3 uPole; uniform vec3 uMoonDisk; uniform float uSkyClock;
in vec3 vDir;
${NOISE}
layout(location = 0) out highp vec4 outColor;
layout(location = 1) out highp vec4 outInfo;
void main(){
  vec3 d = normalize(vDir);
  vec3 sd = rotA(d, uPole, -uSkyAng);           // direction in the rotating sky frame
  float el = d.y;
  vec3 col = mix(vec3(0.085, 0.11, 0.2), vec3(0.028, 0.045, 0.115), smoothstep(-0.05, 0.75, el));
  // wash mottling (the sky is a wet indigo wash, not a gradient)
  float m = fbm3(d*2.3 + vec3(0.0, 0.0, uSkyClock*0.0015));
  col *= 0.78 + 0.5*m;
  float st = fbm3(d*1.4 + 11.0);
  float bl = smoothstep(0.55, 0.585, st);
  float rimE = smoothstep(0.53, 0.56, st) - smoothstep(0.56, 0.62, st);
  col = mix(col, col*1.3 + vec3(0.006, 0.01, 0.022), bl*0.6);
  col *= 1.0 - rimE*0.22;
  // Milky Way wash (sky frame: band plane normal = +x)
  float b = sd.x;
  float lon = atan(sd.z, sd.y);
  float wdt = 0.12 + 0.04*sin(lon*2.0 + 1.0) + 0.02*sin(lon*5.0);
  float g = exp(-b*b / (wdt*wdt));
  float gn = fbm3(sd*4.5);
  float gw = g * (0.35 + 0.75*gn);
  float rift = exp(-pow((b - 0.035*sin(lon*3.0 + 0.5)) / 0.03, 2.0)) * smoothstep(0.35, 0.6, fbm3(sd*3.0 + 5.0));
  gw *= 1.0 - 0.75*rift;
  float l1 = smoothstep(0.2, 0.25, gw), l2 = smoothstep(0.45, 0.52, gw), l3 = smoothstep(0.72, 0.8, gw);
  vec3 gcol = vec3(0.04, 0.06, 0.12)*l1 + vec3(0.045, 0.055, 0.085)*l2 + vec3(0.07, 0.068, 0.06)*l3;
  col += gcol * (0.7 + 0.6*fbm3(sd*14.0));
  col *= 1.0 - 0.12*(smoothstep(0.18, 0.22, gw) - smoothstep(0.23, 0.3, gw)); // pigment edge
  // moon: a cream disc with a stepped wash halo
  float md = dot(d, uMoonDisk);
  float disk = smoothstep(0.99955, 0.99965, md);
  float halo = smoothstep(0.985, 0.9995, md);
  float h2 = smoothstep(0.978, 0.997, md);
  col += vec3(0.13, 0.15, 0.2) * (floor(h2*3.0)/3.0) * 0.6 + vec3(0.2, 0.22, 0.26)*halo*0.5;
  vec3 mc = vec3(1.25, 1.2, 1.05) * (0.86 + 0.14*fbm3(d*900.0));
  col = mix(col, mc, disk);
  // below the horizon: deeper ink (hidden by clouds most of the time)
  col = mix(col, vec3(0.05, 0.065, 0.12), smoothstep(0.0, -0.12, el));
  outColor = vec4(col, 1.0);
  outInfo = vec4(0.0, 0.0, 10000.0, 0.0);
}`;

// ---------- grains (Milky Way particles, brush spatter, analytic trails) ----------
const GRAIN_VERT = `
in vec2 aStrip; in vec3 aDir; in vec4 aProp; in vec3 aCol;
uniform float uSkyAng; uniform float uTrail; uniform vec3 uPole; uniform vec2 uRes; uniform float uPxScale;
out vec2 vQ; out float vLen; out float vR; out vec3 vCol; out float vSeed; out float vTrailK;
vec3 rotA(vec3 v, vec3 k, float a){ float c = cos(a), s = sin(a); return v*c + cross(k, v)*s + k*dot(k, v)*(1.0 - c); }
vec4 proj(vec3 d){ return projectionMatrix * viewMatrix * vec4(cameraPosition + d*${SKY_R.toFixed(1)}, 1.0); }
vec2 scr(vec4 c){ return c.xy / c.w * 0.5 * uRes; }
void main(){
  float s = aStrip.x, side = aStrip.y;
  float tr = uTrail * (0.75 + 0.5*fract(aProp.z*13.7)) * step(0.5, aProp.w + 0.5); // kind<0 (polaris) has no trail
  vec4 ch = proj(rotA(aDir, uPole, uSkyAng));
  vec4 ct = proj(rotA(aDir, uPole, uSkyAng + tr));
  vec4 c  = proj(rotA(aDir, uPole, uSkyAng + tr*s));
  vec4 c2 = proj(rotA(aDir, uPole, uSkyAng + tr*min(s + 0.03, 1.0) ));
  vec4 c1 = proj(rotA(aDir, uPole, uSkyAng + tr*max(s - 0.03, 0.0) ));
  if (ch.w <= 0.0 || c.w <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec2 sc = scr(c);
  vec2 tg = scr(c2) - scr(c1);
  float tl = length(tg);
  // approximate trail pixel length by sampling the arc
  float L = 0.0; vec2 prev = scr(ch);
  for (int k = 1; k <= 6; k++){ vec4 ck = proj(rotA(aDir, uPole, uSkyAng + tr*float(k)/6.0)); vec2 sk = scr(ck); L += length(sk - prev); prev = sk; }
  vec2 dirv = tl > 1e-4 ? tg / tl : vec2(1.0, 0.0);
  vec2 nrm = vec2(-dirv.y, dirv.x);
  float r = aProp.x * uPxScale;
  float ext = (s < 0.001) ? -r : ((s > 0.999) ? r : 0.0);
  float rr = r * mix(1.0, 0.55, s * step(1.0, L));
  sc += dirv * ext + nrm * side * rr * 1.25;
  vQ = vec2(s*L + ext, side * rr * 1.25);
  vLen = L; vR = r; vCol = aCol * aProp.y; vSeed = aProp.z; vTrailK = s;
  gl_Position = vec4(sc / (0.5*uRes) * c.w, c.z, c.w);
}`;
const GRAIN_FRAG = `
in vec2 vQ; in float vLen; in float vR; in vec3 vCol; in float vSeed; in float vTrailK;
layout(location = 0) out highp vec4 outColor;
layout(location = 1) out highp vec4 outInfo;
void main(){
  float a = vQ.x;
  float da = max(0.0, max(-a, a - vLen));
  float rr = vR * mix(1.0, 0.55, clamp(a / max(vLen, 1e-3), 0.0, 1.0) * step(1.0, vLen));
  vec2 q = vec2(da, vQ.y);
  float ang = atan(q.y, a < 0.0 ? a : (a > vLen ? a - vLen : 0.001));
  float wob = 1.0 + 0.1*sin(ang*3.0 + vSeed*40.0) + 0.07*sin(ang*2.0 + vSeed*17.0);
  float dd = length(q) / max(rr, 0.35) * wob;
  float blob = 1.0 - smoothstep(0.7, 1.0, dd);
  float core = 1.0 - smoothstep(0.0, 0.5, dd);
  float tf = vLen > 1.0 ? mix(0.26, 0.0, pow(clamp(a / vLen, 0.0, 1.0), 0.7)) + (1.0 - smoothstep(0.0, vR*2.0, a))*0.6 : 1.0;
  vec3 col = vCol * (blob*0.65 + core*0.7) * tf;
  if (blob <= 0.001) discard;
  outColor = vec4(col, 1.0);
  outInfo = vec4(0.0);
}`;

function makeGrains() {
  const R = rng(7);
  const gauss = () => { let u = 0, v = 0; while (u === 0) u = R(); v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2831853 * v); };
  const dirs = [], props = [], cols = [];
  const pick = () => {
    const r = R();
    if (r < 0.62) return [1.0, 0.96, 0.88];
    if (r < 0.84) return [0.74, 0.84, 1.0];
    if (r < 0.95) return [1.0, 0.84, 0.52];
    return [1.0, 0.56, 0.46];
  };
  const bandDir = (lon, lat) => [Math.sin(lat), Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon)];
  const add = (d, size, bright, kind, col) => {
    const l = Math.hypot(d[0], d[1], d[2]);
    dirs.push(d[0] / l, d[1] / l, d[2] / l);
    props.push(size, bright, R(), kind);
    cols.push(...col);
  };
  const lumpy = (lon, lat) => 0.5 + 0.5 * Math.sin(lon * 5.3 + 1.1) * Math.cos(lon * 2.1 - lat * 9.0) + 0.25 * Math.sin(lon * 13.0 + lat * 21.0);
  // band grains
  let n = 0;
  while (n < 4300) {
    const lon = R() * Math.PI * 2;
    const lat = gauss() * 0.11 * (0.8 + 0.4 * Math.sin(lon * 2 + 1));
    if (R() > lumpy(lon, lat)) continue;
    const big = R();
    const size = big < 0.85 ? 0.8 + R() * 1.6 : (big < 0.97 ? 2.4 + R() * 2.4 : 4.5 + R() * 3.5);
    const core = Math.exp(-lat * lat / (2 * 0.05 * 0.05));
    add(bandDir(lon, lat), size, (0.7 + 0.9 * core) * (0.7 + R() * 0.8) * (size > 4 ? 0.7 : 1), 1, pick());
    n++;
  }
  // spatter clusters (a flick of the brush)
  for (let c = 0; c < 70; c++) {
    const lon = R() * Math.PI * 2, lat = gauss() * 0.09;
    const k = 6 + Math.floor(R() * 16);
    for (let j = 0; j < k; j++) {
      add(bandDir(lon + gauss() * 0.018, lat + gauss() * 0.012), 0.6 + R() * 1.6 * (j === 0 ? 2.5 : 1), 0.9 + R(), 1, pick());
    }
  }
  // scattered field grains
  for (let i = 0; i < 2300; i++) {
    const z = R() * 2 - 1, a = R() * Math.PI * 2, s = Math.sqrt(1 - z * z);
    add([s * Math.cos(a), z, s * Math.sin(a)], 0.6 + Math.pow(R(), 3) * 2.6, 0.45 + R() * 0.8, 1, pick());
  }
  // named stars: Polaris (no trail), Vega (직녀성) and Altair (견우성) flanking the river
  const p = U.uPole.value;
  add([p.x, p.y, p.z], 5.2, 2.6, -1, [1.0, 0.9, 0.62]);
  const q0 = new THREE.Vector3(0, p.y, p.z).normalize();
  const rotX = (v, a) => new THREE.Vector3(v.x, v.y * Math.cos(a) - v.z * Math.sin(a), v.y * Math.sin(a) + v.z * Math.cos(a));
  const qa = rotX(q0, 0.30);
  const vega = qa.clone().multiplyScalar(Math.cos(0.30)).add(new THREE.Vector3(-Math.sin(0.30), 0, 0)).normalize();
  const qb = rotX(q0, 0.55);
  const alt = qb.clone().multiplyScalar(Math.cos(0.34)).add(new THREE.Vector3(Math.sin(0.34), 0, 0)).normalize();
  add([vega.x, vega.y, vega.z], 6.0, 2.8, 1, [0.82, 0.9, 1.0]);
  add([alt.x, alt.y, alt.z], 5.6, 2.6, 1, [1.0, 0.86, 0.6]);

  const count = dirs.length / 3;
  const SEG = 10;
  const base = new THREE.InstancedBufferGeometry();
  const strip = [], idx = [];
  for (let k = 0; k <= SEG; k++) { strip.push(k / SEG, -1, k / SEG, 1); }
  for (let k = 0; k < SEG; k++) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  base.setAttribute('aStrip', new THREE.Float32BufferAttribute(strip, 2));
  base.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((SEG + 1) * 2 * 3), 3));
  base.setIndex(idx);
  base.setAttribute('aDir', new THREE.InstancedBufferAttribute(new Float32Array(dirs), 3));
  base.setAttribute('aProp', new THREE.InstancedBufferAttribute(new Float32Array(props), 4));
  base.setAttribute('aCol', new THREE.InstancedBufferAttribute(new Float32Array(cols), 3));
  base.instanceCount = count;
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: { ...U }, vertexShader: GRAIN_VERT, fragmentShader: GRAIN_FRAG,
    transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(base, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;
  return mesh;
}

// ---------- cloud sea with the river of light ----------
const SEA_VERT = `out vec3 vWP; void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vWP = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`;
const SEA_FRAG = `
uniform float uSkyClock; uniform float uTime;
in vec3 vWP;
${NOISE}
${LIGHT}
${OUTS}
void main(){
  float dist = length(vWP - cameraPosition);
  vec2 q = vWP.xz * 0.0032 + vec2(uSkyClock*0.0045, uSkyClock*0.0012);
  float n = fbm2(q) * 0.75 + 0.35*billow2(q*2.6 + 3.0);
  float rx = (vWP.x + 7.0*sin(vWP.z*0.011)) / 17.0;
  float riv = exp(-rx*rx) * smoothstep(-40.0, 30.0, -vWP.z + 60.0);
  n -= riv * 0.55;
  vec3 dark = vec3(0.04, 0.055, 0.11), mid = vec3(0.12, 0.15, 0.26), hi = vec3(0.3, 0.34, 0.48);
  float t1 = smoothstep(0.50, 0.53, n), t2 = smoothstep(0.66, 0.69, n);
  vec3 col = mix(dark, mid, t1); col = mix(col, hi, t2);
  float fw = fwidth(n) * 1.4 + 1e-4;
  float line = max(1.0 - smoothstep(0.0, fw, abs(n - 0.515)), 1.0 - smoothstep(0.0, fw, abs(n - 0.675)));
  line *= 1.0 - smoothstep(120.0, 900.0, dist);
  col = mix(col, vec3(0.025, 0.03, 0.06), line * 0.7);
  // river: luminous wash + flowing grains
  vec3 rc = vec3(0.42, 0.52, 0.8) * riv * (0.55 + 0.45*fbm2(vec2(vWP.x*0.05, vWP.z*0.02 + uSkyClock*0.04)));
  vec2 gq = vec2(vWP.x, vWP.z + uSkyClock*1.6) / 2.2;
  vec2 gc = floor(gq); vec2 gh = hash22(gc);
  float gd = length(fract(gq) - gh);
  float gr = (1.0 - smoothstep(0.05, 0.14, gd)) * step(0.55, hash12(gc + 7.0)) * riv * (1.0 - smoothstep(80.0, 260.0, dist));
  col += rc + vec3(1.0, 0.95, 0.85) * gr * 1.4;
  col = mix(col, vec3(0.085, 0.11, 0.2), smoothstep(250.0, 2400.0, dist));
  outColor = vec4(col, 1.0);
  writeInfo(vec3(0.0, 1.0, 0.0), vWP, 0.12);
}`;

// ---------- horizon cloud banks (layered like mountains in a scroll painting) ----------
const RING_FRAG = `
uniform float uSkyClock; uniform float uR; uniform float uH; uniform float uSeedR; uniform vec3 uTopC; uniform vec3 uBaseC; uniform float uFlow; uniform float uIdR;
in vec3 vWP;
${NOISE}
${OUTS}
void main(){
  float a = atan(vWP.z, vWP.x);
  float h = (vWP.y + 16.0) / uH;
  float x = a * uR / 140.0 + uSkyClock * uFlow;
  float top = 0.18 + 0.62 * billow2(vec2(x*0.35, uSeedR)) * (0.6 + 0.4*vnoise(vec2(x*0.08, uSeedR*3.0)));
  if (h > top) discard;
  float e = (top - h) / max(top, 0.05);
  float inner = billow2(vec2(x*0.9, h*3.0 + uSeedR));
  vec3 col = mix(uTopC, uBaseC, smoothstep(0.0, 0.35, e));
  col = mix(col, uBaseC*0.8, smoothstep(0.55, 0.6, inner) * smoothstep(0.1, 0.4, e) * 0.6);
  float rimL = 1.0 - smoothstep(0.0, 0.05, e);
  col += uTopC * rimL * 0.35;
  outColor = vec4(col, 1.0);
  writeInfo(normalize(vec3(-vWP.x, 0.0, -vWP.z)), vWP, uIdR);
}`;

export function createSky(scene) {
  // dome
  const dome = new THREE.Mesh(new THREE.SphereGeometry(SKY_R + 200, 64, 32),
    new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...U }, vertexShader: DOME_VERT, fragmentShader: DOME_FRAG, side: THREE.BackSide, depthWrite: false, depthTest: true }));
  dome.renderOrder = 10;   // drawn after everything opaque, at the far plane, so covered pixels skip its noise
  dome.frustumCulled = false;
  scene.add(dome);

  const grains = makeGrains();
  scene.add(grains);

  // cloud sea
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000, 1, 1).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...U }, vertexShader: SEA_VERT, fragmentShader: SEA_FRAG }));
  sea.position.y = -16;
  sea.frustumCulled = false;
  sea.renderOrder = 6;
  scene.add(sea);

  // horizon banks
  const rings = [];
  const ringDefs = [
    { r: 1900, h: 300, seed: 3.1, top: [0.13, 0.16, 0.26], base: [0.09, 0.115, 0.2], flow: 0.012 },
    { r: 1300, h: 230, seed: 7.7, top: [0.16, 0.19, 0.3], base: [0.07, 0.09, 0.17], flow: 0.02 },
    { r: 820, h: 165, seed: 12.4, top: [0.22, 0.25, 0.36], base: [0.055, 0.07, 0.14], flow: 0.032 },
  ];
  ringDefs.forEach((d, i) => {
    const m = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: { ...U, uR: { value: d.r }, uH: { value: d.h }, uSeedR: { value: d.seed }, uTopC: { value: new THREE.Vector3(...d.top) },
        uBaseC: { value: new THREE.Vector3(...d.base) }, uFlow: { value: d.flow }, uIdR: { value: 0.13 + i * 0.01 } },
      vertexShader: SEA_VERT, fragmentShader: RING_FRAG, side: THREE.DoubleSide,
    });
    const g = new THREE.CylinderGeometry(d.r, d.r, d.h, 256, 1, true);
    g.translate(0, d.h / 2 - 16, 0);
    const mesh = new THREE.Mesh(g, m);
    mesh.frustumCulled = false;
    mesh.renderOrder = 7;
    scene.add(mesh);
    rings.push(mesh);
  });

  // cloud islands at the bridge ends + drifting puffs (cel-shaded lobes; the ink pass draws their outlines)
  const cloudMat = toonMat({ color: [0.7, 0.73, 0.82], id: 0.3, cloud: true, cloudY: [-2.8, 0.3] });
  const cloudMat2 = toonMat({ color: [0.62, 0.65, 0.76], id: 0.31, cloud: true, cloudY: [-3.0, 0.1] });
  const puffMat = toonMat({ color: [0.55, 0.58, 0.7], id: 0.32, cloud: true, cloudY: [-13, -4.5] });
  const sph = new THREE.SphereGeometry(1, 28, 18);
  const R = rng(11);
  const islands = new THREE.Group();
  for (const sgn of [-1, 1]) {
    const main = new THREE.Mesh(sph, cloudMat);
    main.position.set(sgn * ISLAND.cx, ISLAND.cy, 0);
    main.scale.set(ISLAND.rx, ISLAND.ry, 4.6);
    islands.add(main);
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(sph, i % 3 ? cloudMat : cloudMat2);
      const a = R() * Math.PI * 2;
      const rr = 2.2 + R() * 3.2;
      const s = 0.8 + R() * 1.5;
      m.position.set(sgn * (ISLAND.cx + 0.6 * sgn + Math.cos(a) * rr * 1.1), ISLAND.cy - 0.5 - R() * 1.6, Math.sin(a) * rr * 0.9);
      m.scale.set(s * 1.3, s * 0.75, s);
      islands.add(m);
    }
    // puffy rim lobes so the island reads as cloud, not stone (kept off the walking line z = 0)
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + R() * 0.3;
      const ex = Math.cos(a), ez = Math.sin(a);
      if (Math.abs(ez) < 0.35 && ex * sgn < 0) continue;
      const m = new THREE.Mesh(sph, i % 2 ? cloudMat : cloudMat2);
      const s = 0.7 + R() * 0.8;
      m.position.set(sgn * ISLAND.cx + ex * ISLAND.rx * 0.95, ISLAND.cy - 0.15 + R() * 0.35, ez * 4.4);
      m.scale.set(s * 1.2, s * 0.85, s);
      islands.add(m);
    }
  }
  scene.add(islands);

  const puffs = [];
  for (let c = 0; c < 18; c++) {
    const grp = new THREE.Group();
    const k = 4 + Math.floor(R() * 5);
    for (let i = 0; i < k; i++) {
      const m = new THREE.Mesh(sph, puffMat);
      const s = 0.9 + R() * 1.8;
      m.position.set((i - k / 2) * 1.5 + R(), R() * 0.8, (R() - 0.5) * 2.0);
      m.scale.set(s * 1.4, s * 0.85, s);
      grp.add(m);
    }
    let px, pz;
    do { const ang = R() * Math.PI * 2, rad = 18 + R() * 75; px = Math.cos(ang) * rad - 6; pz = Math.sin(ang) * rad * 0.8; } while (pz > 32 || (Math.abs(pz) < 8 && Math.abs(px) < 34));
    grp.userData = { x: px, y: -6 - R() * 8, z: pz, sp: 0.25 + R() * 0.3 };
    scene.add(grp);
    puffs.push(grp);
  }

  return {
    dome, grains, sea, rings, islands,
    update(T) {
      for (const p of puffs) {
        const u = p.userData;
        p.position.set(u.x + u.sp * T, u.y + 0.3 * Math.sin(T * 0.4 + u.x), u.z);
      }
    },
  };
}
