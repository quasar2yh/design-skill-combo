// Procedural dragon: skinned body + wing membranes on one skeleton, rigid head/limbs on bones,
// eyes with lids, and a pose system that is a pure function of time.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { U, patch, clamp, lerp, smooth } from './core.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const gss = (x) => Math.exp(-x * x);

// ---------------- helpers ----------------
function interpKeys(keys, z) { // keys: [[z, ...vals]] sorted by z, smooth interpolation
  if (z <= keys[0][0]) return keys[0].slice(1);
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (z <= b[0]) { let t = (z - a[0]) / (b[0] - a[0]); t = t * t * (3 - 2 * t); return a.slice(1).map((v, k) => v + (b[k + 1] - v) * t); }
  }
  return keys[keys.length - 1].slice(1);
}

// tube along a curve with radius profile; closed ends (radius -> 0)
function tube(points, rFn, radial = 10, seg = 16, flat = 1) {
  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(seg, false);
  const pos = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, c = curve.getPointAt(t), N = frames.normals[i], B = frames.binormals[i];
    const r = rFn(t);
    for (let j = 0; j < radial; j++) {
      const a = j / radial * Math.PI * 2;
      const p = c.clone().addScaledVector(N, Math.cos(a) * r).addScaledVector(B, Math.sin(a) * r * flat);
      pos.push(p.x, p.y, p.z);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < radial; j++) {
    const a = i * radial + j, b = i * radial + (j + 1) % radial, c = (i + 1) * radial + j, d = (i + 1) * radial + (j + 1) % radial;
    idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const capR = (r0, r1, bulge = 0) => t => { const e = Math.min(1, Math.sqrt(Math.max(0, Math.sin(Math.min(t * 6, 1) * Math.PI / 2))) * Math.sqrt(Math.max(0, Math.sin(Math.min((1 - t) * 6, 1) * Math.PI / 2))) * 1.0); return (r0 + (r1 - r0) * t) * (1 + bulge * Math.sin(t * Math.PI)) * Math.max(e, 0.0); };
const hornR = (r0) => t => r0 * Math.pow(1 - t, 1.15) * Math.min(1, Math.sqrt(t * 12 + 0.02));

// lofted cross sections along z: sections [{z, ring:(phi)=>[x,y]}]
function loft(zs, ringFn, M = 32) {
  const pos = [], idx = [], uv = [];
  zs.forEach((z, i) => { for (let j = 0; j < M; j++) { const ph = j / M * Math.PI * 2; const [x, y] = ringFn(z, ph); pos.push(x, y, z); uv.push(z, j / M); } });
  const R = zs.length;
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < M; j++) {
    const a = i * M + j, b = i * M + (j + 1) % M, c = (i + 1) * M + j, d = (i + 1) * M + (j + 1) % M;
    idx.push(a, c, b, b, c, d);
  }
  // caps
  const c0 = pos.length / 3; pos.push(0, ringFn(zs[0], 0)[1] * 0 + avgY(ringFn, zs[0], M), zs[0]); uv.push(zs[0], 0);
  const c1 = pos.length / 3; pos.push(0, avgY(ringFn, zs[R - 1], M), zs[R - 1]); uv.push(zs[R - 1], 0);
  for (let j = 0; j < M; j++) { idx.push(c0, j, (j + 1) % M); idx.push(c1, (R - 1) * M + (j + 1) % M, (R - 1) * M + j); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
function avgY(f, z, M) { let s = 0; for (let j = 0; j < M; j++) s += f(z, j / M * Math.PI * 2)[1]; return s / M; }
function setConst(g, name, v) { const n = g.attributes.position.count; g.setAttribute(name, new THREE.Float32BufferAttribute(new Float32Array(n).fill(v), 1)); return g; }
function prep(g, belly = 0) { g = g.index ? g.toNonIndexed() : g; if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); setConst(g, 'aBelly', belly); g.computeVertexNormals(); return g; }
function prepB(g, bellyFn) { // per-vertex belly from rest normal/pos
  g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals();
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  const n = g.attributes.position.count, a = new Float32Array(n), P = g.attributes.position, Nn = g.attributes.normal;
  for (let i = 0; i < n; i++) a[i] = bellyFn(P.getX(i), P.getY(i), P.getZ(i), Nn.getX(i), Nn.getY(i), Nn.getZ(i));
  g.setAttribute('aBelly', new THREE.Float32BufferAttribute(a, 1)); return g;
}

// ---------------- materials ----------------
function skinMaterial(opts = {}) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0.12, side: opts.side || THREE.FrontSide });
  m.userData.uniforms = opts.uniforms || {};
  patch(m, {
    key: opts.key || 'skin',
    vertHead: 'attribute float aBelly; varying float vBelly;',
    vert: 'vBelly = aBelly;',
    fragHead: /* glsl */`
      varying float vBelly;
      ${opts.fragHead || ''}
      vec3 hash33(vec3 p){ p = fract(p*vec3(0.1031,0.1030,0.0973)); p += dot(p, p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
      vec3 voro(vec3 p){ vec3 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0; float id = 0.0;
        for (int z=-1; z<=1; z++) for (int y=-1; y<=1; y++) for (int x=-1; x<=1; x++){
          vec3 g = vec3(x,y,z); vec3 o = hash33(i+g); vec3 r = g + o - f; float d = dot(r,r);
          if (d < d1){ d2 = d1; d1 = d; id = o.x; } else if (d < d2) d2 = d; }
        return vec3(sqrt(d1), sqrt(d2), id); }
    `,
    frag: (s) => s
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + (opts.discard || ''))
      .replace('#include <color_fragment>', /* glsl */`#include <color_fragment>
        float sc = ${opts.scale || '5.2'};
        vec3 vr = voro(vRest*sc);
        float edge = vr.y - vr.x;
        float scaleH = smoothstep(0.0, 0.32, edge);
        float fw = clamp(length(fwidth(vRest*sc))*0.9, 0.0, 1.0);
        float cellV = vr.z;
        vec3 top = mix(vec3(0.045,0.048,0.050), vec3(0.075,0.070,0.062), cellV);
        top = mix(top, vec3(0.095,0.080,0.058), smoothstep(0.8,1.0,cellV)*0.5);
        top *= mix(0.72, 1.0, mix(smoothstep(0.0, 0.12, edge), 0.85, fw));   // dark seams between scales
        // belly plates
        float bp = 0.5+0.5*cos(vRest.z*6.2832*1.6 + vRest.y*0.6);
        vec3 belly = vec3(0.20,0.150,0.095)*(0.75 + 0.35*smoothstep(0.1,0.9,bp)*(1.0-fw) + 0.15*fw);
        float bm = smoothstep(0.35, 0.75, vBelly);
        diffuseColor.rgb = mix(top, belly, bm) ${opts.colorMul || ''};
        float gScale = mix(scaleH, 0.6, fw);
      `)
      .replace('#include <roughnessmap_fragment>', /* glsl */`#include <roughnessmap_fragment>
        roughnessFactor = mix(0.50 + 0.18*(1.0-gScale) + 0.10*cellV, 0.66, bm) ${opts.rough || ''};
      `)
      .replace('#include <normal_fragment_maps>', /* glsl */`#include <normal_fragment_maps>
        { vec3 vp = -vViewPosition;
          float h = (mix(scaleH*0.012/sc*5.2, bp*0.03, bm) ) * (1.0 - fw);
          vec3 dpx = dFdx(vp), dpy = dFdy(vp); float dhx = dFdx(h), dhy = dFdy(h);
          vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1);
          vec3 gr = sign(det)*(dhx*r1 + dhy*r2);
          normal = normalize(abs(det)*normal - gr);
        }
      `)
      .replace('#include <opaque_fragment>', /* glsl */`
        { // subtle back-lit rim (scattering at silhouette edges) + extra
          vec3 Vv = normalize(vViewPosition);
          vec3 Lv = normalize((viewMatrix*vec4(uSunDir,0.0)).xyz);
          float rim = pow(1.0 - max(dot(normal, Vv), 0.0), 4.0) * max(dot(-Vv, Lv)*0.5+0.5, 0.0);
          outgoingLight += uSunCol*uSunI*uSunVis*rim*0.06*vec3(1.0,0.75,0.5);
          ${opts.extra || ''}
        }
        #include <opaque_fragment>`),
  });
  return m;
}
function hornMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0.0 });
  patch(m, {
    key: 'horn',
    frag: (s) => s.replace('#include <color_fragment>', /* glsl */`#include <color_fragment>
      float rr = vnoise3(vRest*vec3(9.0,9.0,9.0));
      float ring = 0.5+0.5*sin((vRest.x*3.0+vRest.y*5.0+vRest.z*7.0)*6.0 + rr*3.0);
      diffuseColor.rgb = mix(vec3(0.055,0.048,0.040), vec3(0.24,0.20,0.15), 0.35*ring + 0.25*rr);`),
  });
  return m;
}
export const FOLD = { value: 1 };
function membraneMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, metalness: 0.0, side: THREE.DoubleSide });
  m.userData.uniforms = { uFold: FOLD };
  m.userData.vfold = true;
  patch(m, {
    key: 'memb',
    vertHead: 'attribute vec2 aWing; varying vec2 vWing;', vert: 'vWing = aWing;',
    fragHead: 'varying vec2 vWing;',
    frag: (s) => s
      .replace('#include <color_fragment>', /* glsl */`#include <color_fragment>
        float vn = vnoise3(vRest*2.2)*0.6 + vnoise3(vRest*7.0)*0.4;
        // veins: lines along the radial direction from the wrist, plus branching noise
        float vv = abs(sin(vWing.y*3.14159*3.0 + vn*2.2));
        float vein = (1.0 - smoothstep(0.0, 0.09, vv))*0.7 + (1.0-smoothstep(0.0,0.05,abs(vn-0.5)))*0.35;
        vec3 mc = mix(vec3(0.030,0.024,0.023), vec3(0.052,0.034,0.028), vn);
        mc *= 1.0 - 0.35*vein;
        diffuseColor.rgb = mc;
        float thin = (1.0 - 0.55*vein) * (0.75 + 0.5*vn);
      `)
      .replace('#include <opaque_fragment>', /* glsl */`
        { vec3 Vv = normalize(vViewPosition);
          vec3 Lv = normalize((viewMatrix*vec4(uSunDir,0.0)).xyz);
          float back = max(-dot(normal, Lv), 0.0);
          float fwd = pow(max(dot(-Vv, Lv), 0.0), 3.0);
          vec3 tr = vec3(1.0,0.26,0.07)*thin*(0.25*back + 1.6*fwd*back + 0.5*fwd);
          outgoingLight += uSunCol*uSunI*uSunVis*tr*0.24;
          outgoingLight += uSunCol*vec3(1.0,0.4,0.15)*0.02*uSkyI;
        }
        #include <opaque_fragment>`),
  });
  return m;
}
function eyeMaterial(side) {
  return new THREE.ShaderMaterial({
    uniforms: Object.assign({ uGlow: { value: 0 }, uPupil: { value: 1 } }, U),
    glslVersion: THREE.GLSL3,
    vertexShader: /* glsl */`
      out vec3 vP; out vec3 vN; out vec3 vW;
      void main(){ vP = normalize(position); vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix)*normal);
        gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: /* glsl */`
      precision highp float;
      uniform float uGlow; uniform float uPupil; uniform float uTime; uniform vec3 uSunDir; uniform vec3 uSunCol; uniform float uSunI; uniform float uSunVis; uniform float uSkyI; uniform vec3 uCamPos;
      in vec3 vP; in vec3 vN; in vec3 vW; out vec4 o;
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      void main(){
        vec2 q = vP.xy; float r = length(q);
        float ang = atan(q.y, q.x);
        float fib = 0.5 + 0.5*sin(ang*38.0 + h21(floor(vec2(ang*12.0, 0.0)))*6.0) * (0.6+0.4*sin(ang*9.0+r*20.0));
        vec3 iris = mix(vec3(0.90,0.30,0.02), vec3(1.0,0.66,0.12), smoothstep(0.15, 0.7, r) * 0.7 + fib*0.3);
        iris *= mix(1.0, 0.35, smoothstep(0.62, 0.9, r));       // dark limbal ring
        float pw = mix(0.045, 0.16, uPupil);
        float pupil = 1.0 - smoothstep(pw*0.75, pw, abs(q.x)/max(0.001, sqrt(max(0.0, 1.0 - (q.y/0.82)*(q.y/0.82)))));
        pupil *= step(0.0, vP.z);
        vec3 c = iris*(0.04 + uGlow*1.05)*mix(1.0, 0.03, pupil);
        if (vP.z < 0.2) c *= 0.2;
        vec3 V = normalize(uCamPos - vW), N = normalize(vN);
        float ndl = max(dot(N, uSunDir), 0.0);
        c += iris*uSunCol*uSunI*uSunVis*ndl*0.25*(1.0 - pupil);
        vec3 R = reflect(-V, N);
        float spec = pow(max(dot(R, uSunDir), 0.0), 900.0)*60.0 + pow(max(dot(R, uSunDir), 0.0), 60.0)*0.6;
        float fres = 0.04 + 0.96*pow(1.0 - max(dot(N, V), 0.0), 5.0);
        c += uSunCol*uSunI*uSunVis*spec + vec3(0.35,0.42,0.55)*uSkyI*fres*0.4*max(R.y*0.5+0.5, 0.0);
        o = vec4(c, 1.0);
      }`,
  });
}

// ---------------- the dragon ----------------
export function buildDragon(scene) {
  const group = new THREE.Group(); scene.add(group);
  const bones = [], B = {};
  const mk = (name, parent, x, y, z) => { const b = new THREE.Bone(); b.name = name; b.position.set(x, y, z); if (parent) parent.add(b); bones.push(b); B[name] = b; return b; };
  // spine
  const root = mk('root', null, 0, 0, 0);
  const tailJ = [0, -1.4, -2.8, -4.1, -5.4, -6.6, -7.8, -8.9, -10.0, -11.0, -12.0, -12.9, -13.8, -14.6];
  let p = root; const tails = [];
  for (let i = 0; i < tailJ.length - 1; i++) { const b = mk('t' + i, p, 0, 0, i === 0 ? 0 : tailJ[i] - tailJ[i - 1]); tails.push(b); p = b; }
  const b1 = mk('b1', root, 0, 0, 2.0), b2 = mk('b2', b1, 0, 0, 2.0);
  const neckJ = [5.6, 6.5, 7.4, 8.3, 9.2, 10.1, 11.0, 11.8];
  p = b2; const necks = [];
  for (let i = 0; i < neckJ.length - 1; i++) { const b = mk('n' + i, p, 0, 0, i === 0 ? 1.6 : 0.9); necks.push(b); p = b; }
  const head = mk('head', p, 0, 0, 0.8);
  const jaw = mk('jaw', head, 0, -0.10, 0.30);
  // segment midpoints along z (bind) for body skinning: [boneIndex, zMid]
  const mids = [];
  tails.forEach((b, i) => mids.push([bones.indexOf(b), (tailJ[i] + tailJ[i + 1]) / 2]));
  mids.push([bones.indexOf(root), 1.0], [bones.indexOf(b1), 3.0], [bones.indexOf(b2), 4.8]);
  necks.forEach((b, i) => mids.push([bones.indexOf(b), (neckJ[i] + neckJ[i + 1]) / 2]));
  mids.push([bones.indexOf(head), 12.4]);
  mids.sort((a, b) => a[1] - b[1]);
  const bodyWeights = (z) => {
    if (z <= mids[0][1]) return [[mids[0][0], 1]];
    for (let i = 0; i < mids.length - 1; i++) if (z <= mids[i + 1][1]) { const t = (z - mids[i][1]) / (mids[i + 1][1] - mids[i][1]); return [[mids[i][0], 1 - t], [mids[i + 1][0], t]]; }
    return [[mids[mids.length - 1][0], 1]];
  };

  // legs
  const legs = {};
  for (const s of [1, -1]) {
    const k = s > 0 ? 'L' : 'R';
    const fu = mk('fu' + k, b2, s * 1.2, -0.75, -0.3), fl = mk('fl' + k, fu, 0, -2.1, 0), ff = mk('ff' + k, fl, 0, -1.9, 0);
    const hu = mk('hu' + k, root, s * 1.3, -0.45, -0.5), hl = mk('hl' + k, hu, 0, -2.5, 0), hf = mk('hf' + k, hl, 0, -2.2, 0);
    legs[k] = { fu, fl, ff, hu, hl, hf };
  }
  // wings (bind = spread). +X side = 'L'
  const wing = {};
  const WD = {
    hum: V3(1, 0.26, -0.16).normalize().multiplyScalar(4.8),
    fore: V3(1, 0.08, 0.36).normalize().multiplyScalar(6.2),
    f: [[-0.42, 11.0], [0.12, 12.2], [0.66, 11.4], [1.18, 10.6]], // [angle back from +X, length]
  };
  for (const s of [1, -1]) {
    const k = s > 0 ? 'L' : 'R';
    const wh = mk('wh' + k, b2, s * 1.0, 1.45, 0.1);
    const wf = mk('wf' + k, wh, s * WD.hum.x, WD.hum.y, WD.hum.z);
    const wr = mk('wr' + k, wf, s * WD.fore.x, WD.fore.y, WD.fore.z); // wrist (finger hub)
    const fs = WD.f.map(([a, l], i) => mk('f' + i + k, wr, 0, 0, 0));
    wing[k] = { wh, wf, wr, fs, s };
  }
  const skeletonBones = bones.slice();
  const skeleton = new THREE.Skeleton(skeletonBones);
  const bi = (b) => skeletonBones.indexOf(b);

  const skin = skinMaterial();
  const horn = hornMaterial();
  const memb = membraneMaterial();

  // ----- body tube -----
  const prof = [
    // z, halfW, halfH, yOffset
    [-14.8, 0.06, 0.06, 0.0], [-13.0, 0.22, 0.20, 0.0], [-10.0, 0.40, 0.37, 0.0], [-7.0, 0.60, 0.56, 0.0], [-4.0, 0.86, 0.82, 0.0],
    [-1.6, 1.18, 1.15, 0.0], [0.0, 1.42, 1.40, -0.08], [2.0, 1.72, 1.80, -0.25], [3.8, 1.66, 1.82, -0.15], [5.2, 1.32, 1.42, 0.0],
    [6.4, 0.98, 1.02, 0.05], [8.0, 0.80, 0.82, 0.05], [10.0, 0.70, 0.72, 0.05], [11.6, 0.64, 0.66, 0.05], [12.5, 0.58, 0.60, 0.05]];
  const zs = []; for (let z = -14.8; z <= 12.5001; z += 0.11) zs.push(z);
  const ring = (z, ph) => {
    const [w, h, c] = interpKeys(prof, z);
    const sn = Math.sin(ph), cs = Math.cos(ph);
    let y = cs > 0 ? cs * h : cs * h * 0.86;
    const ridge = gss((ph > Math.PI ? ph - 2 * Math.PI : ph) / Math.sqrt(0.03)) * 0.10 * w;
    let x = sn * w * (1 + 0.06 * Math.cos(2 * ph));
    return [x, c + y + ridge];
  };
  let body = loft(zs, ring, 40);
  // dorsal spines
  const spineGeos = [];
  for (let z = -13.0; z < 11.6; z += 0.75) {
    const [w, h, c] = interpKeys(prof, z);
    const ht = Math.min(0.75, 0.15 + h * 0.45) * (z > 6 ? 0.75 : 1);
    const base = V3(0, c + h * 1.0 + 0.04 * w, z);
    const g = tube([base, base.clone().add(V3(0, ht * 0.6, -ht * 0.35)), base.clone().add(V3(0, ht, -ht * 0.85))], hornR(Math.max(0.05, w * 0.18)), 6, 5, 0.45);
    spineGeos.push(g);
  }
  const spineG = mergeGeometries(spineGeos.map(g => g.index ? g.toNonIndexed() : g));
  // body: belly attr from ring angle (uv.y), skin weights by z
  const addSkin = (g, wfn) => {
    const P = g.attributes.position, n = P.count;
    const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const ws = wfn(P.getX(i), P.getY(i), P.getZ(i)); ws.slice(0, 4).forEach(([b, w], k) => { si[i * 4 + k] = b; sw[i * 4 + k] = w; }); }
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    return g;
  };
  {
    const n = body.attributes.position.count, a = new Float32Array(n), uv = body.attributes.uv;
    for (let i = 0; i < n; i++) { const ph = uv.getY(i) * Math.PI * 2; a[i] = smooth(-0.15, -0.65, Math.cos(ph)); }
    body.setAttribute('aBelly', new THREE.Float32BufferAttribute(a, 1));
  }
  addSkin(body, (x, y, z) => bodyWeights(z));
  const bodyMesh = new THREE.SkinnedMesh(body, skin);
  spineG.deleteAttribute('uv');
  addSkin(spineG, (x, y, z) => bodyWeights(z + 0.3));
  const spineMesh = new THREE.SkinnedMesh(spineG, horn);

  // ----- wing membranes (skinned, nearest-bone weights) -----
  const wingMeshes = [];
  for (const k of ['L', 'R']) {
    const W = wing[k], s = W.s;
    const S = V3(s * 1.0, 1.45, 4.1);
    const E = S.clone().add(V3(s * WD.hum.x, WD.hum.y, WD.hum.z));
    const Wr = E.clone().add(V3(s * WD.fore.x, WD.fore.y, WD.fore.z));
    const tips = WD.f.map(([a, l]) => Wr.clone().add(V3(s * Math.cos(a) * l, -0.25 - l * 0.02, -Math.sin(a) * l)));
    const H = V3(s * 1.15, 0.95, -3.2);
    // segments for weighting
    const segs = [
      [S, E, bi(W.wh)], [E, Wr, bi(W.wf)],
      ...tips.map((t, i) => [Wr, t, bi(W.fs[i])]),
      [S, V3(s * 1.1, 1.2, 1.0), bi(b2)], [V3(s * 1.1, 1.2, 1.0), H, bi(root)],
    ];
    const pos = [], wingUV = [], idx = [];
    const addGrid = (fn, nu, nv) => {
      const base = pos.length / 3;
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [pt, a, b] = fn(i / nu, j / nv); pos.push(pt.x, pt.y, pt.z); wingUV.push(a, b); }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; if (s > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
    };
    // finger panels
    for (let f = 0; f < 3; f++) {
      addGrid((u, v) => {
        const smax = 1 - 0.20 * Math.sin(Math.PI * v);
        const dir = tips[f].clone().sub(Wr).lerp(tips[f + 1].clone().sub(Wr), v);
        const pt = Wr.clone().addScaledVector(dir, u * smax);
        pt.y -= 0.35 * Math.sin(Math.PI * v) * Math.sin(Math.PI * u) * (0.6 + 0.4 * f / 2);
        return [pt, u, f + v];
      }, 22, 10);
    }
    // inner panel: leading edge S->Wr, trailing H->tip4 (scalloped)
    addGrid((u, v) => {
      const lead = S.clone().lerp(Wr, v);
      const trail = H.clone().lerp(tips[3], v);
      const pt = lead.clone().lerp(trail, u * (1 - 0.16 * Math.sin(Math.PI * v)));
      pt.y -= 0.5 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v);
      return [pt, v, 3 + u];
    }, 26, 14);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aWing', new THREE.Float32BufferAttribute(wingUV, 2));
    g.setIndex(idx); g.computeVertexNormals();
    setConst(g, 'aBelly', 0);
    const segDist = (p, a, b) => { const ab = b.clone().sub(a); const t = clamp(p.clone().sub(a).dot(ab) / ab.lengthSq(), 0, 1); return p.distanceTo(a.clone().addScaledVector(ab, t)); };
    addSkin(g, (x, y, z) => {
      const pt = V3(x, y, z);
      const ws = segs.map(([a, b, bone]) => [bone, 1 / Math.pow(segDist(pt, a, b) + 0.25, 3)]);
      // merge duplicates (same bone)
      const m = new Map(); ws.forEach(([b, w]) => m.set(b, (m.get(b) || 0) + w));
      const arr = [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
      const tot = arr.reduce((s, a) => s + a[1], 0); return arr.map(([b, w]) => [b, w / tot]);
    });
    { // folded rest position: projection onto the nearest bone segment (membrane collapses onto the bones)
      const P = g.attributes.position, n = P.count, fa = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const pt = V3(P.getX(i), P.getY(i), P.getZ(i)); let best = 1e9, bp = pt;
        for (const [a, b] of segs) { const ab = b.clone().sub(a); const t = clamp(pt.clone().sub(a).dot(ab) / ab.lengthSq(), 0, 1); const q = a.clone().addScaledVector(ab, t); const d = q.distanceTo(pt); if (d < best) { best = d; bp = q; } }
        fa[i * 3] = bp.x; fa[i * 3 + 1] = bp.y; fa[i * 3 + 2] = bp.z;
      }
      g.setAttribute('aFold', new THREE.Float32BufferAttribute(fa, 3));
    }
    const wm = location.search.includes('noskin') ? new THREE.Mesh(g, memb) : new THREE.SkinnedMesh(g, memb);
    wingMeshes.push(wm);
    // wing bones (rigid on bones): humerus, forearm, fingers, thumb claw
    const addRigid = (bone, geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; bone.add(m); return m; };
    const armG = prep(mergeGeometries([
      tube([V3(0, 0, 0), V3(s * WD.hum.x * 0.5, WD.hum.y * 0.5 + 0.08, WD.hum.z * 0.5), V3(s * WD.hum.x, WD.hum.y, WD.hum.z)], capR(0.50, 0.30, 0.25), 10, 10).toNonIndexed(),
    ]));
    addRigid(W.wh, armG, skin);
    addRigid(W.wf, prep(tube([V3(0, 0, 0), V3(s * WD.fore.x * 0.5, WD.fore.y * 0.5 + 0.05, WD.fore.z * 0.5), V3(s * WD.fore.x, WD.fore.y, WD.fore.z)], capR(0.34, 0.22, 0.15), 10, 12)), skin);
    WD.f.forEach(([a, l], i) => {
      const d = V3(s * Math.cos(a) * l, -0.25 - l * 0.02, -Math.sin(a) * l);
      addRigid(W.fs[i], prep(tube([V3(0, 0, 0), d.clone().multiplyScalar(0.5).add(V3(0, 0.12, 0)), d], t => 0.17 * (1 - t * 0.85) * Math.min(1, Math.sqrt(t * 14 + 0.05)), 7, 14)), skin);
    });
    addRigid(W.wr, prep(tube([V3(0, 0, 0), V3(s * 0.2, 0.25, 0.45), V3(s * 0.25, 0.15, 0.95)], hornR(0.13), 6, 6)), horn);
  }

  // ----- head (rigid on head bone) -----
  const headProf = [
    // z, halfW, top, bottom(+down)
    [-0.5, 0.50, 0.50, 0.42], [0.1, 0.74, 0.70, 0.28], [0.7, 0.76, 0.70, 0.25], [1.15, 0.66, 0.60, 0.24], [1.7, 0.53, 0.48, 0.22],
    [2.4, 0.44, 0.40, 0.20], [2.95, 0.37, 0.33, 0.18], [3.25, 0.25, 0.22, 0.14], [3.38, 0.06, 0.07, 0.07]];
  const hzs = []; for (let z = -0.5; z <= 3.5001; z += 0.05) hzs.push(z);
  const headRing = (z, ph) => {
    const [w, ht, hb] = interpKeys(headProf, z);
    const sn = Math.sin(ph), cs = Math.cos(ph);
    const ex = 0.75;
    let x = Math.sign(sn) * Math.pow(Math.abs(sn), ex) * w;
    let y = cs > 0 ? Math.pow(cs, ex) * ht : -Math.pow(-cs, 0.9) * hb;
    // brow ridges over the eyes
    const brow = gss((z - 0.85) / 0.32) * 0.16;
    if (cs > 0) y += brow * gss((Math.abs(x) / w - 0.72) / 0.2) - gss((z - 1.35) / 0.5) * 0.05 * gss((x / w) / 0.4);
    // eye socket hollow
    const sock = gss((z - 1.0) / 0.22) * gss((y - 0.28) / 0.16) * 0.07;
    x -= Math.sign(x) * sock;
    // nostril bumps
    y += gss((z - 3.05) / 0.14) * gss((Math.abs(x) - 0.14) / 0.08) * 0.06 * (cs > 0 ? 1 : 0);
    return [x, y];
  };
  const headG = prepB(loft(hzs, headRing, 40), (x, y, z, nx, ny) => smooth(-0.3, -0.75, ny) * 0.0);
  const jzs = []; for (let z = 0.0; z <= 3.25; z += 0.05) jzs.push(z);
  const jawProf = [[0.0, 0.66, 0.02, 0.52], [0.5, 0.64, 0.02, 0.46], [1.2, 0.55, 0.02, 0.38], [2.0, 0.44, 0.02, 0.30], [2.7, 0.34, 0.02, 0.23], [3.05, 0.22, 0.02, 0.16], [3.2, 0.06, 0.02, 0.06]];
  const jawRing = (z, ph) => {
    const [w, ht, hb] = interpKeys(jawProf, z);
    const sn = Math.sin(ph), cs = Math.cos(ph);
    return [Math.sign(sn) * Math.pow(Math.abs(sn), 0.7) * w * 0.94, cs > 0 ? cs * ht - 0.06 : -Math.pow(-cs, 0.8) * hb - 0.06];
  };
  const jawG = prepB(loft(jzs, jawRing, 32), (x, y, z, nx, ny) => smooth(-0.2, -0.8, ny) * smooth(0.3, 1.0, z));
  jawG.translate(0, 0, -0.30 + 0.30); // jaw local origin at hinge (head z 0.30) -> geometry starts at hinge
  jawG.translate(0, 0, -0.30);
  const skinH = skinMaterial({ key: 'skinH', scale: '9.5' });
  const headMesh = new THREE.Mesh(headG, skinH); headMesh.castShadow = headMesh.receiveShadow = true; head.add(headMesh);
  const jawMesh = new THREE.Mesh(jawG, skinH); jawMesh.castShadow = jawMesh.receiveShadow = true; jaw.add(jawMesh);
  // mouth interior (dark) and teeth
  const mouthG = prep(loft(jzs.slice(0, -4), (z, ph) => { const [w] = interpKeys(jawProf, z); return [Math.sin(ph) * w * 0.80, Math.cos(ph) * 0.05 + 0.0]; }, 16));
  mouthG.translate(0, -0.05, -0.30);
  const mouthMat = patch(new THREE.MeshStandardMaterial({ color: 0x160404, roughness: 0.6 }), { key: 'mouth' });
  jaw.add(new THREE.Mesh(mouthG, mouthMat));
  const teeth = [], teethL = [];
  for (const s of [1, -1]) for (let z = 0.75; z < 3.2; z += 0.17) {
    const [w, , hb] = interpKeys(headProf, z);
    const l = 0.07 + 0.08 * gss((z - 2.65) / 0.2) * 1.6 + 0.03 * Math.sin(z * 37);
    const b0 = V3(s * w * 0.64, -hb + 0.07, z);
    teeth.push(tube([b0, b0.clone().add(V3(0, -l * 0.5, 0.01)), b0.clone().add(V3(-s * 0.01, -l, 0.03))], hornR(0.035), 5, 4).toNonIndexed());
    const [jw] = interpKeys(jawProf, z);
    if (z > 0.9 && z < 3.0) { const b1p = V3(s * jw * 0.70, -0.04, z - 0.30); teethL.push(tube([b1p, b1p.clone().add(V3(0, l * 0.45, 0)), b1p.clone().add(V3(0, l * 0.85, 0.02))], hornR(0.03), 5, 4).toNonIndexed()); }
  }
  const toothMat = patch(new THREE.MeshStandardMaterial({ color: 0x5e5648, roughness: 0.45 }), { key: 'tooth' });
  head.add(new THREE.Mesh(mergeGeometries(teeth), toothMat));
  jaw.add(new THREE.Mesh(mergeGeometries(teethL), toothMat));
  // horns
  const hornGs = [];
  for (const s of [1, -1]) {
    hornGs.push(tube([V3(s * 0.36, 0.52, 0.25), V3(s * 0.52, 0.86, -0.55), V3(s * 0.66, 1.04, -1.55), V3(s * 0.64, 1.30, -2.55), V3(s * 0.52, 1.66, -3.2)], hornR(0.21), 10, 26).toNonIndexed());
    hornGs.push(tube([V3(s * 0.56, 0.22, 0.10), V3(s * 0.84, 0.18, -0.55), V3(s * 1.02, 0.05, -1.25)], hornR(0.10), 7, 12).toNonIndexed());
    hornGs.push(tube([V3(s * 0.45, 0.62, 0.7), V3(s * 0.55, 0.78, 0.35)], hornR(0.06), 6, 4).toNonIndexed());
    for (let i = 0; i < 4; i++) { const z = -0.1 + i * 0.28; hornGs.push(tube([V3(s * 0.58, -0.15 - i * 0.02, z), V3(s * (0.80 - i * 0.05), -0.25, z - 0.35)], hornR(0.055), 5, 4).toNonIndexed()); }
  }
  hornGs.push(tube([V3(0, 0.26, 2.75), V3(0, 0.40, 2.6)], hornR(0.07), 6, 4).toNonIndexed());
  const hornMesh = new THREE.Mesh(mergeGeometries(hornGs), horn); hornMesh.castShadow = true; head.add(hornMesh);
  // eyes + lids
  const eyes = [], lids = [];
  const lidOpen = { value: 0 };
  const lidMat = skinMaterial({ key: 'lid', uniforms: { uLid: lidOpen }, scale: '30.0', fragHead: 'uniform float uLid;',
    discard: /* glsl */`{ vec3 q = normalize(vRest); float ap = uLid*0.78*sqrt(max(0.0, 1.0 - (q.x/0.92)*(q.x/0.92)));
      if (q.z > 0.0 && abs(q.y + 0.08*q.x*q.x - 0.06) < ap) discard; }`,
    extra: 'outgoingLight *= 1.0 - 0.6*(1.0 - smoothstep(0.0, 0.05, abs(normalize(vRest).y - 0.06)))*step(0.0, normalize(vRest).z)*(1.0-uLid);' });
  // find the head surface at the eye height to seat the eyeball
  let surfX = 0.5; { let bestD = 9; for (let j = 0; j < 400; j++) { const ph = j / 400 * Math.PI; const [x, y] = headRing(1.0, ph); if (Math.abs(y - 0.30) < bestD) { bestD = Math.abs(y - 0.30); surfX = x; } } }
  const EX = surfX - 0.085;
  for (const s of [1, -1]) {
    const g = new THREE.Group();
    g.position.set(s * EX, 0.30, 1.0);
    g.lookAt(V3(s * EX, 0.30, 1.0).add(V3(s * 0.88, 0.10, 0.46)));
    // lookAt for Object3D points +Z toward the target in parent space (group not added yet -> parent space = head)
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.17, 32, 24), eyeMaterial(s)); g.add(eye);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.183, 40, 28), lidMat); lid.scale.set(1.05, 1, 1); g.add(lid);
    head.add(g); eyes.push(eye); lids.push(lid);
  }
  { const HS = 1.32; jaw.position.multiplyScalar(HS);
    head.children.forEach(c => { if (!c.isBone) { c.position.multiplyScalar(HS); c.scale.multiplyScalar(HS); } });
    jaw.children.forEach(c => { if (!c.isBone) c.scale.multiplyScalar(HS); }); }
  // legs (rigid)
  const clawGs = (L, s) => { const arr = []; for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 0.32; const b0 = V3(Math.sin(a) * 0.35, -0.12, 0.35 + Math.cos(a) * 0.3); arr.push(tube([b0, b0.clone().add(V3(Math.sin(a) * 0.12, -0.05, 0.28 * L)), b0.clone().add(V3(Math.sin(a) * 0.15, -0.28, 0.42 * L))], hornR(0.085), 6, 6).toNonIndexed()); } return arr; };
  for (const k of ['L', 'R']) {
    const s = k === 'L' ? 1 : -1, l = legs[k];
    const add = (bone, g, m) => { const mesh = new THREE.Mesh(g, m); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; bone.add(mesh); };
    add(l.fu, prep(tube([V3(0, 0.6, 0.1), V3(s * 0.05, -1.0, 0.15), V3(0, -2.1, 0)], capR(0.80, 0.42, 0.25), 12, 12)), skin);
    add(l.fl, prep(tube([V3(0, 0.15, 0), V3(0, -1.0, 0.08), V3(0, -1.95, 0)], capR(0.44, 0.30, 0.12), 10, 10)), skin);
    add(l.ff, prep(mergeGeometries([tube([V3(0, 0.1, -0.15), V3(0, -0.12, 0.3), V3(0, -0.15, 0.75)], capR(0.28, 0.22, 0.1), 10, 8).toNonIndexed()])), skin);
    add(l.ff, prep(mergeGeometries(clawGs(1, s))), horn);
    add(l.hu, prep(tube([V3(0, 0.8, 0.3), V3(s * 0.1, -0.9, 0.35), V3(0, -2.5, 0)], capR(1.15, 0.52, 0.25), 12, 12)), skin);
    add(l.hl, prep(tube([V3(0, 0.15, 0), V3(0, -1.1, -0.1), V3(0, -2.2, 0)], capR(0.52, 0.32, 0.1), 10, 10)), skin);
    add(l.hf, prep(tube([V3(0, 0.1, -0.2), V3(0, -0.15, 0.4), V3(0, -0.2, 0.95)], capR(0.32, 0.25, 0.1), 10, 8)), skin);
    add(l.hf, prep(mergeGeometries(clawGs(1.15, s)).translate(0, -0.03, 0.25)), horn);
  }

  // assemble + bind
  group.add(root);
  for (const m of [bodyMesh, spineMesh, ...wingMeshes]) { m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; group.add(m); }
  group.updateMatrixWorld(true);
  skeleton.calculateInverses();
  for (const m of [bodyMesh, spineMesh, ...wingMeshes]) if (m.isSkinnedMesh) m.bind(skeleton, new THREE.Matrix4());
  group.traverse(o => { if (o.isMesh) o.frustumCulled = false; });

  return { group, bones, B, legs, wing, head, jaw, eyes, lids, lidOpen, skeleton, mats: { skin, memb, horn } };
}

// ---------------- poses ----------------
// pose: { root:[x,y,z] world offset handled outside; rot: {boneName: [rx,ry,rz]} }
const Z3 = [0, 0, 0];
function add3(a, b, w = 1) { return [a[0] + b[0] * w, a[1] + b[1] * w, a[2] + b[2] * w]; }

function poseSleep(t) {
  const r = {};
  const br = Math.sin(t * 2 * Math.PI / 4.2);
  const tsx = [-0.03, -0.02, -0.01];
  for (let i = 0; i < 13; i++) r['t' + i] = [tsx[i] || 0, 0.29 + 0.01 * Math.sin(t * 0.3 + i), 0];
  r.root = [0, 0, 0.02]; r.b1 = [0, 0.10, 0]; r.b2 = [0.02 * br, 0.10, 0];
  const nk = [[0.10, 0.30], [0.05, 0.32], [0.03, 0.33], [0.02, 0.33], [0.02, 0.32], [0.02, 0.28], [0.0, 0.2]];
  nk.forEach(([x, y], i) => r['n' + i] = [x, y, 0]);
  r.head = [0.02 - 0.01 * br, 0.10, -0.05]; r.jaw = [0, 0, 0];
  legsFolded(r);
  wingsFolded(r, 0);
  return { rot: r, y: 1.62 + 0.03 * br };
}
function legsFolded(r) {
  for (const [k, s] of [['L', 1], ['R', -1]]) {
    r['fu' + k] = [1.25, 0, s * 0.25]; r['fl' + k] = [-2.35, 0, 0]; r['ff' + k] = [1.05, 0, 0];
    r['hu' + k] = [-1.25, 0, s * 0.3]; r['hl' + k] = [2.15, 0, 0]; r['hf' + k] = [-0.95, 0, 0];
  }
}
function legsStand(r, bend = 0, pitch = 0) {
  for (const [k, s] of [['L', 1], ['R', -1]]) {
    r['fu' + k] = [0.25 + bend * 0.5 - pitch, 0, s * 0.05]; r['fl' + k] = [-0.45 - bend * 0.8, 0, 0]; r['ff' + k] = [0.2 + bend * 0.3 + pitch, 0, 0];
    r['hu' + k] = [-0.45 - bend * 0.6 - pitch, 0, s * 0.08]; r['hl' + k] = [0.85 + bend * 1.0, 0, 0]; r['hf' + k] = [-0.40 - bend * 0.4 + pitch, 0, 0];
  }
}
export const WF = { twist: -1.6, sweep: 1.30, drop: 0.30, fore: -2.90, foreZ: 0.0, fing: 3.05, fingZ: 0.0 };
function wingsFolded(r, open) { // open 0..1 partial lift
  for (const [k, s] of [['L', 1], ['R', -1]]) {
    r['wh' + k] = [WF.twist * (1 - open * 0.5), s * (WF.sweep - open * 0.35), s * (WF.drop + open * 0.45)];
    r['wf' + k] = [0, s * WF.fore, s * WF.foreZ];
    r['wr' + k] = [0, 0, 0];
    const af = [-0.42, 0.12, 0.66, 1.18];
    for (let i = 0; i < 4; i++) r['f' + i + k] = [0, s * (WF.fing - af[i] - open * 0.15 * (i - 1.5)), s * WF.fingZ];
  }
}
function wingsSpread(r, lift, sweep = 0, fold = 0) { // lift raises (rad), sweep back, fold 0..1 bends at wrist (upstroke)
  for (const [k, s] of [['L', 1], ['R', -1]]) {
    r['wh' + k] = [0, s * (0.10 + sweep), s * lift];
    r['wf' + k] = [0, s * (-0.05 - fold * 0.9), s * (-0.10 - lift * 0.25)];
    r['wr' + k] = [0, s * fold * 0.7, s * (-fold * 0.3)];
    for (let i = 0; i < 4; i++) r['f' + i + k] = [0, s * ((i - 1.5) * 0.06 + fold * 0.6 * (i / 3)), s * (-0.04 * i * (1 - fold))];
  }
}

// blend rot maps
function blendRot(a, b, t) { const r = {}; for (const k in a) r[k] = b[k] ? [lerp(a[k][0], b[k][0], t), lerp(a[k][1], b[k][1], t), lerp(a[k][2], b[k][2], t)] : a[k]; for (const k in b) if (!a[k]) r[k] = b[k]; return r; }

function poseAlert(t) {
  const r = {};
  const tax = [-0.30, -0.22, -0.12, 0.05, 0.12, 0.12, 0.12, 0.1, 0.06, 0.03, 0, 0, 0];
  for (let i = 0; i < 13; i++) r['t' + i] = [tax[i], 0.14 + 0.03 * Math.sin(t * 1.1 - i * 0.5), 0];
  r.root = [-0.06, 0, 0]; r.b1 = [-0.03, 0.03, 0]; r.b2 = [-0.03, 0.03, 0];
  const nx = [-0.32, -0.30, -0.22, -0.08, 0.06, 0.16, 0.22];
  nx.forEach((x, i) => r['n' + i] = [x, 0.02 * Math.sin(t * 0.8), 0]);
  r.head = [0.28, 0.02 * Math.sin(t * 0.9 + 1), 0]; r.jaw = [0, 0, 0];
  legsStand(r, 0.15, -0.06);
  wingsFolded(r, 0.4);
  return { rot: r, y: 3.7 };
}
function poseSpread(t, roar) {
  const r = {};
  const tpx = [0.0, 0.02, 0.05, 0.08, 0.08, 0.06, 0.04, 0.02, 0, 0, 0, 0, 0];
  for (let i = 0; i < 13; i++) r['t' + i] = [tpx[i], 0.05 * Math.sin(t * 1.3 - i * 0.6), 0];
  const pitch = -0.38;
  r.root = [pitch, 0, 0]; r.b1 = [-0.06, 0, 0]; r.b2 = [-0.06, 0, 0];
  const nx = [-0.10, -0.12, -0.10, -0.04, 0.02, 0.05, 0.05];
  nx.forEach((x, i) => r['n' + i] = [x - roar * 0.05, 0, 0]);
  r.head = [0.35 - roar * 0.55, 0, 0]; r.jaw = [roar * 0.62, 0, 0];
  legsStand(r, 0.25, pitch);
  for (const k of ['L', 'R']) { r['fu' + k] = [-0.55, 0, (k === 'L' ? 1 : -1) * 0.15]; r['fl' + k] = [-0.9, 0, 0]; r['ff' + k] = [0.6, 0, 0]; }
  const breath = Math.sin(t * 1.7) * 0.04;
  wingsSpread(r, 0.80 + breath, 0.02, 0.0);
  for (const [k, s] of [['L', 1], ['R', -1]]) { r['wf' + k][2] += s * 0.12; r['wr' + k] = [0, s * -0.12, s * -0.05]; }
  return { rot: r, y: 4.1 };
}
function poseCrouch(t) {
  const r = poseAlert(t).rot;
  r.root = [0.10, 0, 0];
  ['n0', 'n1', 'n2'].forEach(n => r[n] = [-0.1, 0, 0]);
  r.head = [0.12, 0, 0]; r.jaw = [0.1, 0, 0];
  legsStand(r, 0.85, 0.1);
  wingsSpread(r, 1.05, 0.25, 0.25);
  return { rot: r, y: 2.7 };
}
function poseFlight(t, phase, glide) {
  const r = {};
  for (let i = 0; i < 13; i++) r['t' + i] = [0.02 + 0.04 * Math.sin(phase - i * 0.45) * (1 - glide * 0.6), 0.05 * Math.sin(t * 0.9 - i * 0.4), 0];
  r.root = [0, 0, 0]; r.b1 = [0.02 * Math.sin(phase), 0, 0]; r.b2 = [0.02 * Math.sin(phase + 0.4), 0, 0];
  const nx = [-0.10, -0.08, -0.04, 0.0, 0.03, 0.06, 0.08];
  nx.forEach((x, i) => r['n' + i] = [x - 0.03 * Math.sin(phase + 1.2 - i * 0.3), 0, 0]);
  r.head = [0.12, 0, 0]; r.jaw = [0, 0, 0];
  legsFolded(r);
  for (const k of ['L', 'R']) { r['fu' + k][0] = 1.05; r['hu' + k] = [1.0, 0, (k === 'L' ? 1 : -1) * 0.12]; r['hl' + k] = [0.6, 0, 0]; r['hf' + k] = [1.0, 0, 0]; }
  const sp = Math.sin(phase);
  const amp = lerp(0.82, 0.18, glide);
  const lift = 0.12 + amp * sp;
  const up = clamp(Math.cos(phase), 0, 1); // upstroke while cos > 0 (sin rising)
  wingsSpread(r, lift, 0.18 + 0.12 * up, up * 0.55 * (1 - glide));
  for (const [k, s] of [['L', 1], ['R', -1]]) r['wf' + k][2] += s * (-0.28 * Math.sin(phase - 0.7) * (1 - glide));
  return { rot: r, y: 0 };
}

// ---------------- the act: everything as f(T) ----------------
const hermite = (p0, p1, m0, m1, t) => { const t2 = t * t, t3 = t2 * t; return p0 * (2 * t3 - 3 * t2 + 1) + m0 * (t3 - 2 * t2 + t) + p1 * (-2 * t3 + 3 * t2) + m1 * (t3 - t2); };
export const FLIGHT_KEYS = [ // [T, fwd, up, side]
  [13.55, 0, 0, 0], [14.3, 6, 7.5, 0], [15.2, 20, 19, 1], [16.4, 48, 34, 5], [17.8, 92, 52, 10], [19.2, 146, 72, 9], [20.6, 205, 93, 3], [22.0, 262, 112, -4]];
function flightOffset(T) {
  const K = FLIGHT_KEYS;
  if (T <= K[0][0]) return [0, 0, 0];
  let i = 0; while (i < K.length - 2 && T > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], dt = b[0] - a[0], t = clamp((T - a[0]) / dt, 0, 1.5);
  const tan = (j, c) => { const p = K[Math.max(0, j - 1)], n = K[Math.min(K.length - 1, j + 1)]; if (j === 0) return c === 2 ? 22 : 0; return (n[c] - p[c]) / (n[0] - p[0]); };
  return [1, 2, 3].map(c => hermite(a[c], b[c], tan(i, c) * dt, tan(i + 1, c) * dt, t));
}

export function makeAct(D, groundFn) {
  const groundY = groundFn(0.5, 1.5);
  const sunH = new THREE.Vector3(0.30, 0, -0.95).normalize();
  const yawSun = Math.atan2(sunH.x, sunH.z);
  const side = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), sunH).normalize();
  const base = new THREE.Vector3(0.5, groundY, 1.5);
  const qY = new THREE.Quaternion(), qX = new THREE.Quaternion(), qZ = new THREE.Quaternion();
  const e = new THREE.Euler();
  const state = { lid: 0, glow: 0, pupil: 1, root: new THREE.Vector3(), yaw: 0, flying: 0 };

  function apply(T) {
    // ---- pose weights ----
    const wAlert = smooth(8.55, 10.3, T), wSpread = smooth(10.1, 12.0, T), wCrouch = smooth(12.9, 13.5, T), wFly = smooth(13.5, 14.1, T);
    const roar = smooth(11.5, 12.1, T) * (1 - smooth(12.6, 13.1, T));
    let P = poseSleep(T);
    let rot = P.rot, y = P.y;
    if (wAlert > 0) { const a = poseAlert(T); rot = blendRot(rot, a.rot, wAlert); y = lerp(y, a.y, wAlert); }
    if (wSpread > 0) { const a = poseSpread(T, roar); rot = blendRot(rot, a.rot, wSpread); y = lerp(y, a.y, wSpread); }
    if (wCrouch > 0) { const a = poseCrouch(T); rot = blendRot(rot, a.rot, wCrouch); y = lerp(y, a.y, wCrouch); }
    let phase = 0, glide = 0;
    if (wFly > 0) {
      // flap phase: starts with the wings high, slows down over the climb
      const s = Math.max(0, T - 13.55);
      phase = Math.PI / 2 + 2 * Math.PI * (s / 0.95 - 0.06 * s * s / 2 * 0.5);
      glide = smooth(18.6, 19.8, T) * 0.6;
      const a = poseFlight(T, phase, glide);
      rot = blendRot(rot, a.rot, wFly);
      y = lerp(y, 3.0, wFly);
    }
    // the wake-up stretch: neck lifts a bit before standing
    const lift = smooth(8.25, 9.2, T) * (1 - wAlert);
    if (lift > 0) { rot.n0 = add3(rot.n0, [-0.22, -0.05, 0], lift); rot.n1 = add3(rot.n1, [-0.15, -0.05, 0], lift); rot.head = add3(rot.head, [0.15, 0, 0], lift); }
    // ---- root placement ----
    const yawSleep = yawSun - 1.25;
    const yaw = lerp(yawSleep, yawSun, smoother01(smooth(8.7, 10.6, T)));
    const pos = base.clone(); pos.y += y;
    const shift = smooth(8.8, 10.6, T); pos.addScaledVector(sunH, -2.0 * shift);
    let pitch = 0, bank = 0, fwdYaw = yaw;
    if (wFly > 0) {
      const o = flightOffset(T), o2 = flightOffset(T + 0.05);
      pos.addScaledVector(sunH, o[0]).add(new THREE.Vector3(0, o[1], 0)).addScaledVector(side, o[2]);
      const v = [(o2[0] - o[0]) / 0.05, (o2[1] - o[1]) / 0.05, (o2[2] - o[2]) / 0.05];
      pitch = -Math.atan2(v[1], Math.hypot(v[0], v[2])) * 0.75 * wFly;
      const o3 = flightOffset(T + 0.4); const turn = (o3[2] - 2 * o2[2] + o[2]);
      bank = clamp(-turn * 0.08, -0.5, 0.5) + 0.05 * Math.sin(T * 0.7);
      fwdYaw = yaw - Math.atan2(v[2], v[0]) * 0.8;
      pos.y += 0.45 * Math.cos(phase) * (1 - glide) * wFly;
    }
    D.group.position.copy(pos);
    qY.setFromAxisAngle(new THREE.Vector3(0, 1, 0), fwdYaw);
    qX.setFromAxisAngle(new THREE.Vector3(1, 0, 0), pitch);
    qZ.setFromAxisAngle(new THREE.Vector3(0, 0, 1), bank);
    D.group.quaternion.copy(qY).multiply(qX).multiply(qZ);
    // ---- apply to bones ----
    const setRot = () => { for (const b of D.bones) { const r = rot[b.name] || Z3; e.set(r[0], r[1], r[2], 'YXZ'); b.quaternion.setFromEuler(e); } };
    setRot();
    D.group.updateMatrixWorld(true);
    // ---- leg IK: plant the feet on the summit while standing ----
    const wHind = wAlert * (1 - wFly), wFront = wAlert * (1 - wFly) * (1 - wSpread * (1 - wCrouch));
    if (wHind > 0.001) {
      ikLegs(D, rot, groundFn, wHind, wFront);
      setRot(); D.group.updateMatrixWorld(true);
    }
    FOLD.value = 0.9 * (1 - smooth(10.2, 11.5, T)) * (1 - wFly);
    // ---- eyes ----
    let lid = 0;
    lid = smooth(6.05, 6.35, T) * 0.55;
    lid = lid * (1 - 0.8 * smooth(6.45, 6.55, T) * (1 - smooth(6.6, 6.72, T)));
    lid += smooth(6.9, 7.45, T) * 0.45;
    D.lidOpen.value = clamp(lid, 0, 1);
    const glow = smooth(6.1, 7.8, T) * (1 - 0.35 * smooth(14, 16, T));
    const pupil = 1 - 0.85 * smooth(7.0, 7.7, T);
    for (const eye of D.eyes) { eye.material.uniforms.uGlow.value = glow * 0.85; eye.material.uniforms.uPupil.value = pupil; }
    state.lid = lid; state.flying = wFly; state.phase = phase; state.yaw = fwdYaw;
    state.root.copy(pos);
    return state;
  }
  return { apply, sunH, side, base, yawSun, flightOffset };
}
const smoother01 = (t) => t * t * t * (t * (t * 6 - 15) + 10);

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _qg = new THREE.Quaternion(), _v = new THREE.Vector3(), _h = new THREE.Vector3(), _f = new THREE.Vector3();
function ikLegs(D, rot, groundFn, wHind, wFront) {
  _m.copy(D.group.matrixWorld).invert();
  D.group.getWorldQuaternion(_qg); const qgi = _qg.clone().invert();
  const fwdW = new THREE.Vector3(0, 0, 1).applyQuaternion(_qg); fwdW.y = 0; fwdW.normalize();
  for (const k of ['L', 'R']) {
    const l = D.legs[k];
    for (const [up, lo, ft, L1, L2, front, w, off] of [[l.hu, l.hl, l.hf, 2.5, 2.2, false, wHind, 0.25], [l.fu, l.fl, l.ff, 2.1, 1.9, true, wFront, 0.35]]) {
      if (w < 0.001) continue;
      up.getWorldPosition(_h);
      const tx = _h.x + fwdW.x * off, tz = _h.z + fwdW.z * off;
      const tW = new THREE.Vector3(tx, groundFn(tx, tz) + 0.32, tz);
      const hL = _h.clone().applyMatrix4(_m), tL = tW.applyMatrix4(_m);
      up.parent.getWorldQuaternion(_q); _q.premultiply(qgi);
      const dd = new THREE.Vector3(0, -1, 0).applyQuaternion(_q);
      const pp = Math.atan2(-dd.z, -dd.y);
      const dy = tL.y - hL.y, dz = tL.z - hL.z;
      const d = clamp(Math.hypot(dy, dz), 0.4, (L1 + L2) * 0.985);
      const phi = Math.atan2(dz, -dy);
      const a1 = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
      const a2 = Math.acos(clamp((L2 * L2 + d * d - L1 * L1) / (2 * L2 * d), -1, 1));
      const thW = front ? -(phi - a1) : -(phi + a1);
      const shW = front ? -(phi + a2) : -(phi - a2);
      const ru = rot[up.name], rl = rot[lo.name], rf = rot[ft.name];
      rot[up.name] = [lerp(ru[0], thW - pp, w), ru[1], ru[2]];
      rot[lo.name] = [lerp(rl[0], shW - thW, w), rl[1], rl[2]];
      rot[ft.name] = [lerp(rf[0], -shW, w), rf[1], rf[2]];
    }
  }
}
