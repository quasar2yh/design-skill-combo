// The summit (baked), distant peaks breaking through the cloud sea, stone cairns left by pilgrims.
import * as THREE from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { U, bakePass, rt, clamp, mix, hash1 } from './core.js';
import { COMMON, SKYLOOK, HAZE, SHADOW, BRDF } from './glsl/common.js';

export const TU = { tRock: { value: null }, uSnowLine: { value: 1 }, uDrift: { value: new THREE.Vector4(0, -99, 0, 1) } }; // uDrift: snow blown up against the sleeping head

export function makeRockTile(r, size, aniso) {
  const h = rt(size, size, { wrap: THREE.RepeatWrapping });
  const p = bakePass(`${COMMON}
    vec3 hw(vec2 p, float n){ return hash33(vec3(mod(p, n), n + 3.7)); }
    // hewn faces: the highest of many tilted, slightly domed planes, so faces meet in edges instead of cracks
    float hewn(vec2 uv, float n, float tilt, float dome){ vec2 q = uv*n, i = floor(q), f = fract(q); float m = -9.0;
      for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++){ vec2 o = vec2(x, y); vec3 h = hw(i + o, n), g = hw(i + o + 0.5, n); vec2 r = o + h.xy - f; float an = g.x*6.283; m = max(m, h.z*0.75 + dot(r, vec2(cos(an), sin(an)))*tilt*g.y - dot(r, r)*dome); } return m; }
    float vn(vec2 p, float n){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(hw(i,n).x, hw(i+vec2(1,0),n).x, f.x), mix(hw(i+vec2(0,1),n).x, hw(i+vec2(1,1),n).x, f.x), f.y); }
    void main(){ vec2 u = vUv + (vec2(vn(vUv*7.0, 7.0), vn(vUv*7.0 + 2.0, 7.0)) - 0.5)*0.035; float g = 0.0, a = 0.5, n = 24.0; for (int i = 0; i < 5; i++){ g += a*vn(vUv*n, n); n *= 2.0; a *= 0.55; }
      float cr = 0.0, am = 0.5, m = 9.0; vec2 w2 = vUv + (vec2(vn(vUv*13.0 + 4.0, 13.0), vn(vUv*13.0 + 9.0, 13.0)) - 0.5)*0.05; for (int i = 0; i < 4; i++){ cr += am*(1.0 - abs(vn(w2*m, m)*2.0 - 1.0)); m *= 2.0; am *= 0.5; }
      float hh = hewn(u, 4.0, 1.1, 0.55)*0.34 + hewn(u + 0.31, 11.0, 1.2, 0.60)*0.20 + hewn(u + 0.63, 29.0, 1.2, 0.6)*0.10 + g*0.26 - smoothstep(0.72, 0.92, cr)*0.16; o = vec4(hh, g, 0.0, 1.0); }`);
  p.render(r, h);
  const t = rt(size, size, { mips: true, min: THREE.LinearMipmapLinearFilter, wrap: THREE.RepeatWrapping, type: THREE.UnsignedByteType }); t.texture.anisotropy = aniso;
  const p2 = bakePass(`${COMMON} uniform sampler2D tH; void main(){ vec2 e = vec2(1.0/float(textureSize(tH, 0).x), 0.0); vec4 c = texture(tH, vUv); float dx = texture(tH, vUv + e.xy).r - texture(tH, vUv - e.xy).r, dy = texture(tH, vUv + e.yx).r - texture(tH, vUv - e.yx).r;
    vec2 n = -vec2(dx, dy)*float(textureSize(tH, 0).x)/22.0; n /= sqrt(1.0 + dot(n, n)); float m = 0.0; for (int i = 0; i < 16; i++){ float a = float(i)*2.39996, q = sqrt((float(i) + 0.5)/16.0)*16.0; m += texture(tH, vUv + vec2(cos(a), sin(a))*q*e.x).r; } o = vec4(n*0.5 + 0.5, sat(0.5 + (c.r - m/16.0)*2.2), c.g); }`, { tH: { value: h.texture } });
  p2.render(r, t); h.dispose(); p.mat.dispose(); p2.mat.dispose();
  return t.texture;
}

const VS = /* glsl */`precision highp float; in vec3 position; in vec2 aOct; in vec4 aData; uniform mat4 uView, uProj; out vec3 vP, vN; out vec4 vD;
vec3 octN(vec2 e){ vec3 n = vec3(e, 1.0 - abs(e.x) - abs(e.y)); if (n.z < 0.0) n.xy = (1.0 - abs(n.yx))*vec2(n.x >= 0.0 ? 1.0 : -1.0, n.y >= 0.0 ? 1.0 : -1.0); return normalize(n); }
void main(){ vP = position; vN = octN(aOct); vD = aData; gl_Position = uProj*uView*vec4(position, 1.0); }`;
const FS = /* glsl */`precision highp float; precision highp int; precision highp sampler3D; precision highp sampler2DShadow;
layout(location=0) out vec4 o; in vec3 vP, vN; in vec4 vD; uniform sampler2D tRock, tNoise2; uniform float uSnowLine; uniform vec4 uDrift;
${COMMON}${SKYLOOK}${HAZE}${SHADOW}${BRDF}
vec4 tri(sampler2D t, vec3 p, vec3 n, out vec3 off){ vec3 w = pow(abs(n), vec3(6.0)); w /= w.x + w.y + w.z; vec4 a = texture(t, p.zy), b = texture(t, p.xz), c = texture(t, p.xy);
  off = vec3(0.0, a.y*2.0 - 1.0, a.x*2.0 - 1.0)*w.x + vec3(b.x*2.0 - 1.0, 0.0, b.y*2.0 - 1.0)*w.y + vec3(c.x*2.0 - 1.0, c.y*2.0 - 1.0, 0.0)*w.z; return a*w.x + b*w.y + c*w.z; }
void main(){
  vec3 V = normalize(uCam - vP), sN = normalize(vN), fN = cross(dFdx(vP), dFdy(vP)); float fl = dot(fN, fN); fN = fl > 1e-30 ? fN*inversesqrt(fl) : sN; if (dot(fN, V) < 0.0) fN = -fN; if (dot(fN, sN) < -0.2) fN = sN;
  float dist = length(uCam - vP); if (dist > 300.0 && vP.y < uDeckY - 150.0){ o = vec4(hazeCol(-V), 1.0); return; } // deep inside the cloud sea, nobody sees it
  vec3 gN = normalize(mix(sN, fN, 0.50*(1.0 - vD.y))); vec3 a, b = vec3(0.0), e = vec3(0.0); vec4 t1 = tri(tRock, vP*vec3(0.074, 0.044, 0.074), gN, a), t2 = vec4(0.5), t3 = vec4(0.5); if (dist < 140.0) t2 = tri(tRock, vP*vec3(0.31, 0.21, 0.31) + 0.37, gN, b); if (dist < 32.0) t3 = tri(tRock, vP*1.35 + 0.11, gN, e);
  float nr = smoothstep(90.0, 20.0, dist), nn = smoothstep(26.0, 6.0, dist); t2 = mix(t2, vec4(0.5), smoothstep(95.0, 140.0, dist)); t3 = mix(t3, vec4(0.5), smoothstep(20.0, 32.0, dist));
  vec3 N = normalize(gN + a*1.05 + b*0.85*nr + e*0.50*nn);
  float n0 = texture(tNoise2, vP.xz*0.021 + vP.y*0.013).r, n1 = texture(tNoise2, vec2(vP.x + vP.z, vP.y*0.16)*0.11).r, n2 = texture(tNoise2, vP.zy*0.33 + vP.x*0.21).a;
  vec3 c = mix(vec3(0.105, 0.098, 0.092), vec3(0.245, 0.225, 0.205), sat(n0*0.6 + t1.w*0.5)); c = mix(c, vec3(0.055, 0.052, 0.050), smoothstep(0.52, 0.72, n1)*0.75*(1.0 - sat(gN.y))); // water stains
  c = mix(c, vec3(0.200, 0.135, 0.085), smoothstep(0.58, 0.72, texture(tNoise2, vP.zy*0.052 + 0.4).r)*0.45);
  float li = smoothstep(0.55, 0.70, texture(tNoise2, (vP.xz + vP.yy)*0.23).g + (n2 - 0.5)*0.4)*sat(gN.y*0.7 + 0.55); c = mix(c, vec3(0.170, 0.170, 0.095), li*0.45);
  float cv = smoothstep(0.25, 0.72, t1.z)*0.40 + smoothstep(0.25, 0.72, t2.z)*0.38 + smoothstep(0.25, 0.72, t3.z)*0.22; c *= mix(0.16, 1.45, cv*cv*(3.0 - 2.0*cv)); c *= 0.72 + 0.56*texture(tNoise2, vP.zy*0.14 + vP.xz*0.05).b;
  // snow: baked drifts plus what settles on ledges
  float br = texture(tNoise2, vP.xz*0.055 + vP.y*0.031).r*0.42 + texture(tNoise2, (vP.xz + vP.yy*0.6)*0.31).r*0.34 + texture(tNoise2, (vP.xz + vP.yy*0.7)*1.9).a*0.24 - 0.5;
  float sy = mix(sN.y, gN.y, 0.30), sl = sy + br*1.25 + (0.5 - t1.z)*0.22 + (0.5 - t2.z)*0.20;
  float sn = max(smoothstep(0.10, 0.42, vD.y*smoothstep(0.10, 0.50, sN.y) + (t2.z - 0.5)*0.35 + br*0.25), smoothstep(0.60, 0.74, sl)*smoothstep(0.12, 0.42, sy)*uSnowLine);
  float dr = smoothstep(uDrift.w, uDrift.w*0.55, length(vP - uDrift.xyz) + br*2.0)*smoothstep(0.10, 0.45, sN.y); sn = max(sn, dr);
  Surf s; s.alb = mix(c, vec3(0.80, 0.845, 0.90), sn); vec3 sG = normalize(mix(mix(gN, sN, 0.85), vec3(0.0, 1.0, 0.0), dr*0.72));
  vec2 rp = vP.xz*0.55; vec3 rip = vec3(texture(tNoise2, rp*vec2(0.35, 1.3)).r - 0.5, 0.0, texture(tNoise2, rp*vec2(1.1, 0.4) + 0.5).r - 0.5); if (dist < 9.0) rip += vec3(texture(tNoise2, vP.xz*1.7).g - 0.5, 0.0, texture(tNoise2, vP.zx*1.7 + 0.3).g - 0.5)*0.55*smoothstep(9.0, 3.0, dist);
  s.n = normalize(mix(N, normalize(sG + rip*0.34 + a*0.10), sn)); s.rough = mix(0.90 - 0.16*t1.w, 0.72, sn); s.metal = 0.0; s.ao = vD.x*mix(1.0, 0.45 + 0.55*cv, 1.0 - sn); s.spec = mix(0.8, 1.0, sn); s.emis = vec3(0.0); s.sss = sn*0.30; s.sssCol = vec3(0.85, 0.90, 1.0);
  float sh = sunShadow(vP, gN, gl_FragCoord.xy); vec3 col = shadeSurf(s, V, gN, sh);
  // ice crystals winking in the low sun
  if (sn > 0.4 && dist < 26.0){ vec3 q = floor(vP*46.0); vec3 h = hash33(q); vec3 gl = normalize(h - 0.5); float k = pow(sat(dot(gl, normalize(uSun + V))), 220.0)*step(0.80, h.x); col += uSunCol*sh*k*5.0*smoothstep(26.0, 6.0, dist); }
  o = vec4(haze(col, vP), 1.0);
}`;

export async function loadSummit(url) {
  await MeshoptDecoder.ready; const res = await fetch(url); if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const buf = await res.arrayBuffer(), n = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), base = 4 + n, part = ([o, l]) => new Uint8Array(buf, base + o, l);
  const nv = head.nv, raw = new Uint8Array(nv * 16); MeshoptDecoder.decodeGltfBuffer(raw, nv, 16, part(head.vertex), 'ATTRIBUTES'); const i16 = new Int16Array(raw.buffer);
  const pos = new Float32Array(nv * 3), oct = new Int16Array(nv * 2), d = new Uint8Array(nv * 4);
  for (let i = 0; i < nv; i++) { const o = i * 8; for (let k = 0; k < 3; k++) pos[i * 3 + k] = i16[o + k] * head.q; oct[i * 2] = i16[o + 4]; oct[i * 2 + 1] = i16[o + 5]; for (let k = 0; k < 4; k++) d[i * 4 + k] = raw[i * 16 + 12 + k]; }
  const at = { position: new THREE.BufferAttribute(pos, 3), aOct: new THREE.BufferAttribute(oct, 2, true), aData: new THREE.BufferAttribute(d, 4, true) };
  const lod = head.index.map((q) => { const idx = new Uint32Array(q.n); MeshoptDecoder.decodeGltfBuffer(new Uint8Array(idx.buffer), q.n, 4, part(q.at), 'TRIANGLES'); const g = new THREE.BufferGeometry(); for (const k in at) g.setAttribute(k, at[k]); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); return g; });
  const hr = new Int32Array(head.hn * head.hn); MeshoptDecoder.decodeGltfBuffer(new Uint8Array(hr.buffer), hr.length, 4, part(head.height), 'ATTRIBUTES');
  const N = head.hn, S = head.hs;
  const height = (x, z) => { const u = clamp((x / S * 0.5 + 0.5) * (N - 1), 0, N - 1.001), v = clamp((z / S * 0.5 + 0.5) * (N - 1), 0, N - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, h = (p, q) => hr[q * N + p] / 500; return mix(mix(h(i, j), h(i + 1, j), a), mix(h(i, j + 1), h(i + 1, j + 1), a), b); };
  return { lod, height };
}

// ---- distant peaks: small height fields with eroded ridges --------------------------------------------------
const vh = (x, y, s) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vn = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return mix(mix(vh(i, j, s), vh(i + 1, j, s), u), mix(vh(i, j + 1, s), vh(i + 1, j + 1, s), u), v); };
// [x, z, radius, height above the cloud tops]
export const PEAKS = [[-700, -1050, 460, 200], [980, -1800, 640, 250], [-1900, -2700, 900, 360], [330, -4700, 1100, 330], [2500, -4300, 1300, 560], [-4300, -5200, 1700, 640], [1500, 900, 620, 250], [-1100, 1300, 560, 230], [5200, -7800, 2300, 900], [-1500, -9000, 2300, 800], [2300, 2600, 1000, 420], [-3000, 3400, 1300, 520]];
export function makePeaks(deckY, G) {
  return PEAKS.map(([cx, cz, R, H], s) => {
    const pos = [], idx = [], dat = [], o = 0, an = hash1(s) * 6.28, ca = Math.cos(an), sa = Math.sin(an), k3 = 3 + (s % 3), ph = hash1(s + 40) * 6.28;
    for (let j = 0; j <= G; j++) for (let i = 0; i <= G; i++) {
      const u = (i / G) * 2 - 1, v = (j / G) * 2 - 1, su = Math.sign(u) * Math.abs(u) ** 1.35, sv = Math.sign(v) * Math.abs(v) ** 1.35, x = su * R, z = sv * R, px = su * ca - sv * sa, pz = (su * sa + sv * ca) * 1.45;
      const wx = px + 0.22 * (vn(px * 2.3 + 9, pz * 2.3, s) - 0.5), wz = pz + 0.22 * (vn(px * 2.3, pz * 2.3 + 5, s + 7) - 0.5), r = Math.hypot(wx, wz), th = Math.atan2(wz, wx);
      // arêtes: a few buttress ridges run down from the top, gullies between them
      const ar = Math.abs(Math.sin(th * k3 * 0.5 + ph + r * 1.6)), e = clamp(1 - r * (0.86 + 0.34 * ar) - 0.02);
      let rd = 0, a = 0.5, f = 2.1, w = 1; for (let k = 0; k < 6; k++) { let n = 1 - Math.abs(vn(wx * f + 11.3, wz * f + 4.7, s * 13 + k) * 2 - 1); n *= n; rd += a * n * w; w = clamp(n * 1.7, 0, 1); f *= 2.07; a *= 0.52; }
      const h = Math.pow(e, 1.35) * 1.75 + (rd - 0.35) * Math.sqrt(e) * (1.05 - 0.72 * e);
      pos.push(cx + x, deckY - H * 0.55 + H * h, cz + z); dat.push(clamp(150 + 105 * rd, 0, 255), 0, 255, 0);
    }
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const a = o + j * (G + 1) + i, b = a + 1, c = a + G + 1, d = c + 1; if ((i + j) & 1) idx.push(a, c, b, b, c, d); else idx.push(a, c, d, a, d, b); }
    const P = new Float32Array(pos), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(idx); g.computeVertexNormals();
    const N = g.attributes.normal.array, oct = new Int16Array(P.length / 3 * 2), sg = (v) => (v >= 0 ? 1 : -1);
    for (let i = 0; i < P.length / 3; i++) { let x = N[i * 3], y = N[i * 3 + 1], z = N[i * 3 + 2]; const l = Math.abs(x) + Math.abs(y) + Math.abs(z); x /= l; y /= l; z /= l; if (z < 0) { const t = (1 - Math.abs(y)) * sg(x); y = (1 - Math.abs(x)) * sg(y); x = t; } oct[i * 2] = x * 32767; oct[i * 2 + 1] = y * 32767; }
    g.deleteAttribute('normal'); g.setAttribute('aOct', new THREE.BufferAttribute(oct, 2, true)); g.setAttribute('aData', new THREE.BufferAttribute(new Uint8Array(dat), 4, true)); g.computeBoundingSphere();
    return g;
  });
}
export const rockMaterial = (q) => new THREE.RawShaderMaterial({ name: 'rock', glslVersion: THREE.GLSL3, uniforms: { ...U, ...TU }, defines: { SHADOW_TAPS: q.shadowTaps }, vertexShader: VS, fragmentShader: FS });
export const rockDepthMaterial = () => new THREE.RawShaderMaterial({ name: 'rockDepth', glslVersion: THREE.GLSL3, uniforms: { ...U }, side: THREE.DoubleSide, vertexShader: `in vec3 position; uniform mat4 uShadowM; void main(){ gl_Position = uShadowM*vec4(position, 1.0); }`, fragmentShader: `precision highp float; layout(location=0) out vec4 o; void main(){ o = vec4(1.0); }` });
