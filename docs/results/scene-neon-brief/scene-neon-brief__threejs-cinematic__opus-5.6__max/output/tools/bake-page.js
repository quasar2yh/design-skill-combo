// Offline light bake (runs in a browser page on a fast GPU, started by tools/bake.mjs).
// For every voxel of the alley: next-event estimation to every sign, window and lamp with BVH shadow
// rays, plus diffuse bounces. Stores fluence A and net flux B per colour channel (an L1 light field).
import * as THREE from 'three';
import { MeshBVH, MeshBVHUniformStruct, FloatVertexAttributeTexture, SAH, BVHShaderGLSL } from 'three-mesh-bvh';
import { Atlas } from '../src/atlas.js';
import { buildSet } from '../src/set.js';
import { MOON } from '../src/city.js';
import { M } from '../src/geo.js';
import { HERO } from '../src/shots.js';
import { VOL } from '../src/vol-layout.js';

export async function bake({ passes = 48, moonGain = 7 } = {}) {
  const glyphs = await (await fetch('/dist/assets/glyphs.json')).json();
  const A = new Atlas(glyphs, 4096, 3072); A.measure = true;
  const set = buildSet(A);
  const g = set.geo;
  // ground, railing void and the figure as occluders
  const G = M(0x4a4a4a, 8, 0.5, 0, { g: 0 });
  g.quad([-3.2, 0, 20], [3.2, 0, 20], [3.2, 0, -30], [-3.2, 0, -30], G);
  g.cyl([HERO[0], 0.02, HERO[2]], [HERO[0], 1.66, HERO[2]], 0.24, 0.15, 10, M(0x15161a, 0));
  const geo = g.geometry();
  const col = new Float32Array(geo.attributes.position.count * 4);
  const c8 = geo.attributes.color.array, m8 = geo.attributes.mat.array;
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  for (let i = 0; i < col.length / 4; i++) {
    const wet = 0.62, k = (m8[i * 4] === 8 ? 0.5 : 1) * wet;
    for (let j = 0; j < 3; j++) col[i * 4 + j] = Math.min(0.7, lin(c8[i * 4 + j]) * k);
  }
  geo.setAttribute('alb', new THREE.BufferAttribute(col, 4));
  const t0 = performance.now();
  const bvh = new MeshBVH(geo, { strategy: SAH, maxLeafTris: 4, maxLeafSize: 4 });
  const bvhU = new MeshBVHUniformStruct(); bvhU.updateFrom(bvh);
  const albT = new FloatVertexAttributeTexture(); albT.updateFrom(geo.attributes.alb);

  // emitters -> texture, 4 texels each: centre+area, ux*w, uy*h, rgb
  const E = set.emit.filter((e) => !e.flick);
  const mr = MOON.r;
  E.push({ c: [MOON.x, MOON.y, MOON.z + 0.3], ux: [1, 0, 0], uy: [0, 1, 0], w: mr * 1.772, h: mr * 1.772, rgb: [0.40 * 1.0, 0.40 * 0.965, 0.40 * 0.86].map((v) => v * moonGain) });
  const ed = new Float32Array(E.length * 16);
  const power = [];
  E.forEach((e, i) => {
    const a = e.w * e.h;
    ed.set([...e.c, a, e.ux[0] * e.w, e.ux[1] * e.w, e.ux[2] * e.w, 0, e.uy[0] * e.h, e.uy[1] * e.h, e.uy[2] * e.h, 0, ...e.rgb, 0], i * 16);
    power.push((e.rgb[0] * 0.3 + e.rgb[1] * 0.5 + e.rgb[2] * 0.2) * a * (i === E.length - 1 ? 0.004 : 1) + 1e-4);
  });
  const sum = power.reduce((a, b) => a + b, 0);
  let acc = 0;
  for (let i = 0; i < E.length; i++) { acc += power[i] / sum; ed[i * 16 + 7] = acc; ed[i * 16 + 11] = power[i] / sum; }
  const eT = new THREE.DataTexture(ed, 4, E.length, THREE.RGBAFormat, THREE.FloatType); eT.needsUpdate = true;

  const renderer = new THREE.WebGLRenderer({ antialias: false });
  renderer.setPixelRatio(1);
  const gl = renderer.getContext(); gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_float_blend');
  const { nx, ny, nz, cols, min, size } = VOL, rows = Math.ceil(nz / cols), W = nx * cols, H = ny * rows;
  const mk = () => new THREE.WebGLRenderTarget(W, H, { count: 4, type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
  const rt = mk();
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
    uniforms: { bvh: { value: bvhU }, albT: { value: albT }, eT: { value: eT }, seed: { value: 0 }, mode: { value: 0 }, e0: { value: 0 }, e1: { value: 0 }, vmin: { value: new THREE.Vector3(...min) }, vsize: { value: new THREE.Vector3(...size) } },
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: /* glsl */ `
precision highp float; precision highp int; precision highp isampler2D; precision highp usampler2D;
${BVHShaderGLSL.common_functions}
${BVHShaderGLSL.bvh_struct_definitions}
${BVHShaderGLSL.bvh_ray_functions}
uniform BVH bvh; uniform sampler2D albT, eT; uniform int seed, mode, e0, e1; uniform vec3 vmin, vsize;
layout(location = 0) out vec4 oA; layout(location = 1) out vec4 oX; layout(location = 2) out vec4 oY; layout(location = 3) out vec4 oZ;
uint st;
uint pcg(){ st = st*747796405u + 2891336453u; uint w = ((st >> ((st >> 28u) + 4u)) ^ st)*277803737u; return (w >> 22u) ^ w; }
float rnd(){ return float(pcg())*2.3283064365386963e-10; }
const int NE = ${E.length};
bool hitAny(vec3 o, vec3 d, float tmax){
  uvec4 f; vec3 n, b; float s, t; if (!bvhIntersectFirstHit(bvh, o, d, f, n, b, s, t)) return false; return t < tmax;
}
// one light sample; returns irradiance-like radiance*cos*area/r2 toward p, w = direction to light
vec3 lightSample(int i, vec3 p, out vec3 w){
  vec4 a = texelFetch(eT, ivec2(0, i), 0), u = texelFetch(eT, ivec2(1, i), 0), v = texelFetch(eT, ivec2(2, i), 0), c = texelFetch(eT, ivec2(3, i), 0);
  vec3 q = a.xyz + u.xyz*(rnd() - .5) + v.xyz*(rnd() - .5), d = q - p; float r2 = dot(d, d), r = sqrt(r2); w = d/r;
  float cy = -dot(w, normalize(cross(u.xyz, v.xyz))); if (cy <= 0.) return vec3(0.);
  if (hitAny(p, w, r - .02)) return vec3(0.);
  return c.rgb*cy*a.w/max(r2, a.w*.02 + .002);
}
int pick(out float pdf){ float x = rnd(); int lo = 0, hi = NE - 1; for (int k = 0; k < 9; k++) { if (lo >= hi) break; int m = (lo + hi)/2; if (texelFetch(eT, ivec2(1, m), 0).w < x) lo = m + 1; else hi = m; } pdf = texelFetch(eT, ivec2(2, lo), 0).w; return lo; }
vec3 sky(vec3 d){ vec3 c = mix(vec3(.030, .043, .043), vec3(.0042, .0068, .0086), smoothstep(-.05, .75, d.y))*1.3; return d.y < -.1 ? c*.4 : c; }
void main(){
  ivec2 px = ivec2(gl_FragCoord.xy), dim = ivec2(${nx}, ${ny}); int s = (px.y/dim.y)*${cols} + px.x/dim.x; 
  oA = oX = oY = oZ = vec4(0.); if (s >= ${nz}) return;
  vec3 vox = vec3(px.x % dim.x, px.y % dim.y, s);
  st = uint(px.x)*1973u + uint(px.y)*9277u + uint(seed)*26699u + uint(mode)*7919u; pcg(); pcg();
  vec3 cell = vsize/vec3(${nx}., ${ny}., ${nz}.);
  vec3 p = vmin + (vox + .5 + (vec3(rnd(), rnd(), rnd()) - .5)*.9)*cell;
  p.y = max(p.y, .012);
  if (mode == 0) { // direct light, every emitter in [e0, e1)
    for (int i = e0; i < e1; i++) { vec3 w; vec3 c = lightSample(i, p, w); oA.rgb += c; oX.rgb += c*w.x; oY.rgb += c*w.y; oZ.rgb += c*w.z; }
    oA.a = e0 == 0 ? 1. : 0.;
  } else { // one path, uniform on the sphere
    for (int q = 0; q < 2; q++) {
      float z = rnd()*2. - 1., ph = rnd()*6.2831853, r = sqrt(max(0., 1. - z*z)); vec3 d0 = vec3(r*cos(ph), z, r*sin(ph)), o = p, d = d0, thr = vec3(1.), L = vec3(0.);
      for (int b = 0; b < 4; b++) {
        uvec4 f; vec3 n, bc; float sd, t;
        if (!bvhIntersectFirstHit(bvh, o, d, f, n, bc, sd, t)) { L += thr*sky(d); break; }
        if (b == 0 && sd < 0.) oX.a += 1.;                        // started inside something
        vec3 h = o + d*t; n = dot(n, d) < 0. ? n : -n;
        thr *= textureSampleBarycoord(albT, bc, f.xyz).rgb;
        vec3 hp = h + n*.004, w; float pdf;
        for (int k = 0; k < 3; k++) { int i = pick(pdf); vec3 c = lightSample(i, hp, w); L += thr*c*max(dot(w, n), 0.)*.3183/(pdf*3.); }
        // cosine bounce
        float a = rnd()*6.2831853, u = rnd(), sr = sqrt(u); vec3 tt = normalize(abs(n.y) < .9 ? cross(n, vec3(0., 1., 0.)) : cross(n, vec3(1., 0., 0.))), bt = cross(n, tt);
        d = normalize(tt*cos(a)*sr + bt*sin(a)*sr + n*sqrt(1. - u)); o = hp;
      }
      L = min(L, vec3(60.))*12.566371;
      oA.rgb += L; oX.rgb += L*d0.x; oY.rgb += L*d0.y; oZ.rgb += L*d0.z;
      oA.a += 1.;
    }
  }
}`,
  });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); q.frustumCulled = false;
  const sc = new THREE.Scene(); sc.add(q); const cam = new THREE.Camera();
  const run = (target, mode, n) => {
    renderer.setRenderTarget(target); renderer.setClearColor(0, 0); renderer.clear(); renderer.autoClear = false;
    for (let s = 0; s < n; s++) {
      mat.uniforms.seed.value = s * 7 + mode * 1000; mat.uniforms.mode.value = mode;
      if (mode === 0) { const step = 12; for (let e = 0; e < E.length; e += step) { mat.uniforms.e0.value = e; mat.uniforms.e1.value = Math.min(E.length, e + step); renderer.render(sc, cam); gl.flush(); } } else renderer.render(sc, cam);
      const px = new Float32Array(4); renderer.readRenderTargetPixels(target, 0, 0, 1, 1, px); // force sync, keeps the driver watchdog happy
    }
    const out = [];
    for (let k = 0; k < 4; k++) { const b = new Float32Array(W * H * 4); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, renderer.properties.get(target).__webglFramebuffer); gl.readBuffer(gl.COLOR_ATTACHMENT0 + k); gl.readPixels(0, 0, W, H, gl.RGBA, gl.FLOAT, b); out.push(b); }
    return out;
  };
  const dir = run(rt, 0, passes), t1 = performance.now();
  const ind = run(rt, 1, passes * 8), t2 = performance.now();
  // combine, flag solid voxels, dilate into them
  const n = nx * ny * nz, F = new Float32Array(n * 12), bad = new Uint8Array(n);
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const i = (z * ny + y) * nx + x, p = ((Math.floor(z / cols) * ny + y) * W + (z % cols) * nx + x) * 4;
    const nd = passes, ni = ind[0][p + 3];
    for (let k = 0; k < 4; k++) for (let c = 0; c < 3; c++) F[i * 12 + k * 3 + c] = dir[k][p + c] / nd + ind[k][p + c] / ni;
    if (ind[1][p + 3] / ni > 0.22) bad[i] = 1;
  }
  let left = bad.reduce((a, b) => a + b, 0);
  const solid = left;
  for (let it = 0; it < 24 && left; it++) {
    const fill = [];
    for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
      const i = (z * ny + y) * nx + x; if (!bad[i]) continue;
      const s = new Float64Array(12); let w = 0;
      for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const X = x + dx, Y = y + dy, Z = z + dz; if (X < 0 || Y < 0 || Z < 0 || X >= nx || Y >= ny || Z >= nz) continue;
        const j = (Z * ny + Y) * nx + X; if (bad[j]) continue; const q2 = 1 / (dx * dx * 0.6 + dy * dy + dz * dz + 0.01); w += q2; for (let k = 0; k < 12; k++) s[k] += F[j * 12 + k] * q2;
      }
      if (w) fill.push([i, s, w]);
    }
    for (const [i, s, w] of fill) { for (let k = 0; k < 12; k++) F[i * 12 + k] = (s[k] / w) * 0.92; bad[i] = 0; }
    left -= fill.length; if (!fill.length) break;
  }
  return { F, E: E.length, tris: geo.index.count / 3, solid, ms: [Math.round(t1 - t0), Math.round(t2 - t1)] };
}
window.__bake = async (o) => {
  const r = await bake(o);
  const b = new Uint8Array(r.F.buffer); let s = ''; const CH = 0x8000; for (let i = 0; i < b.length; i += CH) s += String.fromCharCode.apply(null, b.subarray(i, i + CH));
  return { ...r, F: btoa(s) };
};
window.__ready = true;
