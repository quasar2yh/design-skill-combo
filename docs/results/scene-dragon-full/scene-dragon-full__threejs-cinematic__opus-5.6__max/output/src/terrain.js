// The summit (baked sculpt), its rock and snow material, and the far ranges that rise out of the cloud sea.
import * as THREE from 'three';
import { uni, mat, pass, target, HASH, clamp, lerp, smooth } from './gl.js';
import { SKY, HAZE, SHADOW, LIGHT } from './shade.js';

export const OCC_N = 14;                                              // spheres that stand in for the dragon's body in the ambient light
uni('uOcc', Array.from({ length: OCC_N }, () => new THREE.Vector4(0, -999, 0, .01)));
uni('uWingP', Array.from({ length: 12 }, () => new THREE.Vector3(0, -999, 0)));      // outline of each wing: shoulder, wrist, three finger tips, hip
uni('uWingK', 0);
uni('uSnowT', new THREE.Vector3(.80, .85, .93));

export function makeRock(renderer, quad, size = 1024) {              // tileable rock relief: rg = -gradient, b = height, a = tone
  const t = target(size, size, { type: THREE.UnsignedByteType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); t.texture.wrapS = t.texture.wrapT = THREE.RepeatWrapping; t.texture.minFilter = THREE.LinearMipmapLinearFilter; t.texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const m = pass(/* glsl */`${HASH} out vec4 o;
    vec2 gr(vec2 i, float n){ return h22(mod(i, n) + 5.7)*2.0 - 1.0; }
    float pn(vec2 p, float n){ vec2 i = floor(p), f = p - i, u = f*f*f*(f*(f*6.0 - 15.0) + 10.0); return mix(mix(dot(gr(i, n), f), dot(gr(i + vec2(1,0), n), f - vec2(1,0)), u.x), mix(dot(gr(i + vec2(0,1), n), f - vec2(0,1)), dot(gr(i + 1.0, n), f - 1.0), u.x), u.y); }
    float fb(vec2 uv, float n, int k){ float a = 0.5, s = 0.0; for (int i = 0; i < k; i++){ s += a*pn(uv*n, n); n *= 2.0; a *= 0.5; } return s; }
    vec3 vo(vec2 p, float n){ vec2 i = floor(p), f = p - i; float a = 9.0, b = 9.0, id = 0.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++){ vec2 g = vec2(x, y), c = mod(i + g + n, n), q = g + h22(c + 1.3) - f; float d = dot(q, q); if (d < a){ b = a; a = d; id = h21(c + 4.4); } else if (d < b) b = d; } return vec3(sqrt(a), sqrt(b), id); }
    vec2 H(vec2 uv){
      vec2 w = uv + 0.030*vec2(fb(uv + 0.3, 6.0, 3), fb(uv + 0.7, 6.0, 3)); vec3 a = vo(w*vec2(5.0, 5.0), 5.0), b = vo(w*13.0 + 0.4, 13.0), c = vo(w*31.0, 31.0);
      float ra = 1.0 - abs(fb(uv, 7.0, 5))*2.6, h = 0.40 + 0.26*(a.z - 0.5) + 0.15*(b.z - 0.5) + 0.07*(c.z - 0.5) + 0.20*(ra - 0.6);
      h -= 0.30*smoothstep(0.075, 0.0, a.y - a.x) + 0.16*smoothstep(0.10, 0.0, b.y - b.x) + 0.05*smoothstep(0.16, 0.0, c.y - c.x); h += 0.10*fb(uv + 0.2, 40.0, 3);
      return vec2(clamp(h + 0.12, 0.0, 1.0), clamp(0.5 + 0.9*fb(uv + 0.5, 4.0, 5) + 0.25*(b.z - 0.5), 0.0, 1.0)); }
    void main(){ float e = 1.0/${size}.0; vec2 a = H(vUv), b = H(vUv + vec2(e, 0.0)), c = H(vUv + vec2(0.0, e)); vec2 g = clamp(vec2(a.x - b.x, a.x - c.x)*9.0, -1.0, 1.0); o = vec4(g*0.5 + 0.5, a.x, a.y); }`);
  quad.draw(m, t); m.dispose(); uni('tRock').value = t.texture;
}

// shared by the summit, the far ranges and the foreground rock of shot 2
export const GROUND = /* glsl */`
uniform sampler2D tRock, tN2; uniform sampler3D tN3; uniform vec4 uOcc[${OCC_N}]; uniform vec3 uWingP[12], uSnowT; uniform float uWingK; uniform float uPx;
float bodyOcc(vec3 P, vec3 N){ float o = 1.0; if (P.y < 30.0 || dot(P.xz, P.xz) > 700.0) return o; for (int i = 0; i < ${OCC_N}; i++){ vec3 d = uOcc[i].xyz - P; float l2 = dot(d, d), r = uOcc[i].w, l = sqrt(l2); float k = clamp(dot(N, d)/l*0.6 + 0.4, 0.0, 1.0)*r*r/max(l2, r*r*0.8); o *= 1.0 - 0.80*min(k*1.15, 0.92); } return o; }
float canopy(vec3 P, vec3 N){                        // sky light that the spread wings keep from the ground: the form factor of both outlines
  float o = 1.0; if (uWingK < 0.01 || P.y < 28.0 || dot(P.xz, P.xz) > 900.0) return o; for (int s = 0; s < 2; s++){ float f = 0.0; vec3 a = normalize(uWingP[s*6 + 5] - P); for (int i = 0; i < 6; i++){ vec3 b = normalize(uWingP[s*6 + i] - P), c = cross(a, b); f += acos(clamp(dot(a, b), -1.0, 1.0))*dot(N, c)/max(length(c), 1e-4); a = b; } o *= 1.0 - min(abs(f)*0.159*uWingK, 0.88); } return o; }
vec3 rockTri(vec3 p, vec3 n, out float h, out float tone){ vec3 w = pow(abs(n), vec3(5.0)); w /= w.x + w.y + w.z; vec4 a = texture(tRock, p.zy), b = texture(tRock, p.xz + 0.37), c = texture(tRock, p.xy + 0.71);
  h = a.z*w.x + b.z*w.y + c.z*w.z; tone = a.w*w.x + b.w*w.y + c.w*w.z; vec2 ga = a.xy*2.0 - 1.0, gb = b.xy*2.0 - 1.0, gc = c.xy*2.0 - 1.0; return vec3(0.0, ga.y, ga.x)*w.x + vec3(gb.x, 0.0, gb.y)*w.y + vec3(gc.x, gc.y, 0.0)*w.z; }
float glint(vec3 P, vec3 V, float dist){                              // ice crystals that catch the light for an instant
  float fp = dist*0.0011/max(uPx, 0.5), l = floor(log2(fp*1.6)), s = exp2(-l); vec3 q = P*s, c = floor(q); vec3 r = h33(c + 3.7); vec3 n = normalize(r*2.0 - 1.0 + 1e-3), f = q - c - 0.5; float a = max(dot(n, normalize(uLitD + V + 1e-4)), 0.0); return pow(a, 420.0)*step(0.5, r.y)*exp(-dot(f, f)*7.0)*4.5; }
`;

const PEAK_FS = /* glsl */`
centroid in vec3 vP, vN; centroid in vec4 vA; out vec4 o; uniform vec3 cameraPosition;
${HASH}${SKY}${HAZE}${SHADOW}${LIGHT}${GROUND}
void main(){
  vec3 V = cameraPosition - vP; float dist = length(V); V /= dist; vec3 Ng = normalize(vN); float ao = vA.x, cav = vA.y;
  float h1, t1, h2, t2; vec3 g1 = rockTri(vP/6.3, Ng, h1, t1), g2 = rockTri(vP/1.55 + 0.21, Ng, h2, t2); float far = smoothstep(18.0, 70.0, dist);
  vec3 Nr = normalize(Ng + g1*0.95 + g2*mix(0.75, 0.30, far));
  // rock: cold slate with rusty and pale strata, darker in the cracks
  float band = texture(tN2, vec2((vP.y + vP.x*0.17 - vP.z*0.11)*0.034, 0.37 + vP.x*0.0021)).b, big = textureLod(tN3, vP/46.0, 0.0).b;
  vec3 rock = mix(vec3(0.046, 0.047, 0.058), vec3(0.150, 0.124, 0.104), smoothstep(0.30, 0.75, band*0.6 + big*0.5 + (t1 - 0.5)*0.5)); rock *= 0.55 + 0.95*t2; rock = mix(rock, vec3(0.205, 0.180, 0.150), smoothstep(0.55, 0.85, cav)*0.45);
  rock *= mix(0.42, 1.0, smoothstep(0.18, 0.50, cav))*mix(0.50, 1.0, smoothstep(0.25, 0.60, h1*0.6 + h2*0.4));
  // snow: packed drifts from the bake, plus a dusting that sits on every small ledge
  float nz = (h1 - 0.5)*0.55 + (h2 - 0.5)*0.40, bak = smoothstep(0.40, 0.62, vA.z + nz*0.55), dust = smoothstep(0.52, 0.80, Nr.y*0.85 + (h2 - 0.5)*0.55 + (big - 0.5)*0.7 + smoothstep(0.0, 0.5, ao)*0.05)*0.85, s = max(bak, dust);
  vec2 q = vP.xz; float r1 = texture(tN2, vec2(q.x*0.055 + q.y*0.02, q.y*0.26)).b, r2 = texture(tN2, vec2(q.x*0.055 + q.y*0.02 + 0.004, q.y*0.26)).b, r3 = texture(tN2, vec2(q.x*0.055 + q.y*0.02, q.y*0.26 + 0.010)).b;
  vec3 Ns = normalize(Ng + vec3(r1 - r2, 0.0, r1 - r3)*mix(2.2, 0.8, far) + g2*0.05*(1.0 - far) + g1*0.10);
  vec3 N = normalize(mix(Nr, Ns, s)), alb = mix(rock, uSnowT*(0.90 + 0.10*r1), s); float rough = mix(mix(0.62, 0.42, smoothstep(0.30, 0.42, vA.z)*(1.0 - bak)), 0.72, s), f0 = mix(0.045, 0.03, s);
  rough = calm(rough, N); float body = bodyOcc(vP, N)*canopy(vP, normalize(N + vec3(0.0, 0.8, 0.0))), occ = ao*mix(mix(0.5, 1.0, h1), 1.0, s)*body, sh = sunShadow(vP, Ng, 1.7);
  vec3 c = surface(vP, N, V, alb, rough, f0, occ, sh, mix(0.55, 0.30, s));
  // light that enters the snow comes out again softly on the shaded side
  float w = dot(N, uLitD); c += uSunCol*uSnowT*vec3(0.80, 0.88, 1.0)*s*0.16*smoothstep(-0.55, 0.45, w)*(1.0 - max(w, 0.0))*mix(0.35, 1.0, sh)*mix(0.3, 1.0, body);
  if (dist < 75.0) c += (uSunCol*sh + uAmbT*0.5)*glint(vP, V, dist)*s*(1.0 - smoothstep(30.0, 75.0, dist));
  o = vec4(hdrClamp(applyHaze(c, vP, cameraPosition)), 1.0);
}`;

export class Peak {
  constructor(pack, scene, shadowScene) {
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pack.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(pack.nor, 3)); g.setAttribute('aA', new THREE.BufferAttribute(pack.a, 4, true)); g.setIndex(new THREE.BufferAttribute(pack.idx, 1));
    this.mesh = new THREE.Mesh(g, mat(/* glsl */`in vec3 position, normal; in vec4 aA; uniform mat4 projectionMatrix, viewMatrix; centroid out vec3 vP, vN; centroid out vec4 vA; void main(){ vP = position; vN = normal; vA = aA; gl_Position = projectionMatrix*viewMatrix*vec4(position, 1.0); }`, PEAK_FS)); this.mesh.frustumCulled = false; this.mesh.renderOrder = -5; scene.add(this.mesh);
    this.cast = new THREE.Mesh(g, mat('in vec3 position; uniform mat4 projectionMatrix, viewMatrix; void main(){ gl_Position = projectionMatrix*viewMatrix*vec4(position, 1.0); }', 'out vec4 o; void main(){ o = vec4(1.0); }', {}, { side: THREE.DoubleSide })); this.cast.frustumCulled = false; shadowScene.add(this.cast);
    // ground height for the dragon: the baked grid and a softened copy for the long body
    const { x0, z0, s, nx, nz } = pack.grid, D = pack.gnd, B = new Float32Array(D.length); for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) { let a = 0, w = 0; for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) { const q = Math.exp(-(x * x + y * y) / 6), o = clamp(i + x, 0, nx - 1) + clamp(k + y, 0, nz - 1) * nx; a += D[o] * q; w += q; } B[i + k * nx] = a / w; }
    const at = (A) => (x, z) => { const u = clamp((x - x0) / s, 0, nx - 1.001), v = clamp((z - z0) / s, 0, nz - 1.001), i = Math.floor(u), k = Math.floor(v), a = u - i, b = v - k, o = i + k * nx; return (A[o] * (1 - a) + A[o + 1] * a) * (1 - b) + (A[o + nx] * (1 - a) + A[o + nx + 1] * a) * b; };
    this.ground = at(D); this.soft = at(B);
  }
}

// ---------- far ranges: strips of ridged mountains; a notch is left open where the sun will rise ----------
const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v) * 2 - 1; };
function ridged(x, y, oct) { let a = 1, s = 0, n = 0, w = 1; for (let i = 0; i < oct; i++) { let v = 1 - Math.abs(vn(x, y) + .35 * vn(x * 1.7 + 9, y * 1.7)); v = v * v * w; w = clamp(v * 1.6); s += v * a; n += a; a *= .5; const t = x * 1.62 - y * 1.22; y = x * 1.22 + y * 1.62 + 13.7; x = t; } return s / n; }
const FAR_FS = /* glsl */`
in vec3 vP, vN; out vec4 o; uniform vec3 cameraPosition; ${HASH}${SKY}${HAZE}${LIGHT} uniform sampler2D tRock, tN2; uniform vec3 uSnowT;
void main(){ vec3 V = normalize(cameraPosition - vP), Ng = normalize(vN); vec4 r = texture(tRock, vP.xz/190.0 + vP.y/260.0), r2 = texture(tRock, vP.zx/47.0 + vP.y/70.0); vec3 N = normalize(Ng + vec3(r.x - 0.5, 0.0, r.y - 0.5)*1.5 + vec3(r2.x - 0.5, 0.0, r2.y - 0.5)*0.7);
  float s = smoothstep(0.50, 0.74, N.y*0.9 + (r.z - 0.5)*0.75 + (r2.z - 0.5)*0.35); vec3 alb = mix(vec3(0.052, 0.050, 0.060)*(0.6 + r.w), uSnowT*0.92, s); vec3 c = surface(vP, N, V, alb, 0.8, 0.03, 0.55 + 0.45*r.z, smoothstep(-0.05, 0.12, dot(Ng, uLitD)), 0.10); o = vec4(hdrClamp(applyHaze(c, vP, cameraPosition)), 1.0); }`;
export function makeRanges(scene, sunAz, saddleEl) {
  const m = mat(/* glsl */`in vec3 position, normal; uniform mat4 projectionMatrix, viewMatrix; out vec3 vP, vN; void main(){ vP = position; vN = normal; gl_Position = projectionMatrix*viewMatrix*vec4(position, 1.0); }`, FAR_FS);
  const strip = (r0, r1, a0, a1, cols, rows, H) => {
    const P = new Float32Array((cols + 1) * (rows + 1) * 3), N = new Float32Array(P.length), I = []; let v = 0;
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { const a = lerp(a0, a1, i / cols) * Math.PI / 180, r = lerp(r0, r1, j / rows), x = Math.sin(a) * r, z = -Math.cos(a) * r; P[v++] = x; P[v++] = H(x, z, lerp(a0, a1, i / cols), j / rows); P[v++] = z; }
    const C = cols + 1; for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { const o = j * C + i, a = j * C + Math.max(i - 1, 0), b = j * C + Math.min(i + 1, cols), c = Math.max(j - 1, 0) * C + i, d = Math.min(j + 1, rows) * C + i, ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2], wx = P[d * 3] - P[c * 3], wy = P[d * 3 + 1] - P[c * 3 + 1], wz = P[d * 3 + 2] - P[c * 3 + 2];
      let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = (Math.hypot(nx, ny, nz) || 1) * (ny < 0 ? -1 : 1); N[o * 3] = nx / l; N[o * 3 + 1] = ny / l; N[o * 3 + 2] = nz / l; }
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * C + i, b = a + 1, c = a + C, d = c + 1; I.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(I); const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; m.side = THREE.DoubleSide; scene.add(mesh); return mesh;
  };
  const bump = (a, c, w) => Math.exp(-(((a - c) / w) ** 2)), prof = (v, p) => Math.pow(Math.sin(Math.PI * clamp(v * .94 + .03)), p);
  // the range the sun climbs over: high shoulders either side of a saddle at 9 degrees
  const shape = (x, z, v) => prof(v, .85) * (.44 + .74 * ridged(x / 330 + 3.1, z / 330 + 7.7, 7));
  let need = 200; { const eye = [-1, 42, 27], R0 = 1080, R1 = 1780, el = saddleEl * Math.PI / 180; need = 1e9; for (let i = 1; i < 120; i++) { const v = i / 120, r = lerp(R0, R1, v), x = Math.sin(sunAz) * r, z = -Math.cos(sunAz) * r, k = shape(x, z, v), y = eye[1] + Math.hypot(x - eye[0], z - eye[2]) * Math.tan(el); if (k > .05) need = Math.min(need, (y + 70) / k); } }
  const S = sunAz * 180 / Math.PI, near = (x, z, a, v) => { const e = 160 + 95 * bump(a, -7, 6.5) + 105 * bump(a, 18, 5.5) + 90 * bump(a, 37, 9) + 80 * bump(a, -31, 10) + 40 * bump(a, 1.5, 3), g = bump(a, S, 2.6); return -70 + lerp(e, need, g) * shape(x, z, v); };
  const far = (x, z, a, v) => { const e = 260 + 210 * bump(a, 24, 9) + 120 * bump(a, -20, 10) + 130 * bump(a, -44, 10) + 90 * bump(a, 47, 8) + 60 * bump(a, 1, 6); return -120 + (e + 120) * prof(v, .8) * (.42 + .78 * ridged(x / 760 + 1.3, z / 760 + 2.2, 7)); };
  // two lone summits close enough to slide against the clouds when the camera moves
  const isle = (cx, cz, r, h, sd) => { const n = 72, P = [], N = [], I = [], f = (x, z) => { const d = Math.hypot(x, z) / r; return -40 + (h + 40) * Math.max(0, 1 - d) ** 1.15 * (.62 + .62 * ridged(x / r * 1.7 + sd, z / r * 1.7 + sd * 2, 6)); };
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = (i / n * 2 - 1) * r, z = (j / n * 2 - 1) * r, e = r / n, dx = f(x + e, z) - f(x - e, z), dz = f(x, z + e) - f(x, z - e), l = Math.hypot(dx, 2 * e, dz); P.push(cx + x, f(x, z), cz + z); N.push(-dx / l, 2 * e / l, -dz / l); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; scene.add(mesh); return mesh; };
  return [strip(1080, 1780, -58, 58, 900, 40, near), strip(2700, 4300, -62, 62, 800, 34, far), isle(-215, -210, 95, 34, 2.7), isle(250, -330, 130, 46, 5.1), isle(-420, -560, 170, 60, 8.3)];
}
