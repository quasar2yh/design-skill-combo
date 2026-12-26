// The alley: buildings with procedural facades, wall clutter, cables, wet ground with planar reflection, sky, far city.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { patch, std, basic, rng, U, GLSL_NOISE, ATMO } from './util.js';

export const HW = 3.5;        // half width of the alley
export const Z_START = 34;    // near end of the alley
export const Z_END = -108;    // the alley opens onto a cross street here
export const Z_FAR = -126;    // far side of the cross street

// ---------------------------------------------------------------- facade shader
const FACADE = {
  pars: /* glsl */`uniform vec4 uVar;`,
  color: /* glsl */`
    vec3 an = abs(vWN);
    float fu = an.x > 0.5 ? vWPos.z : vWPos.x;
    float fv = vWPos.y;
    float ftop = step(0.5, an.y);
    vec2 fcs = vec2(uVar.y, uVar.y > 2.0 ? 3.4 : 3.2);
    vec2 fc = vec2(fu, fv);
    vec2 fCell = floor(fc/fcs); vec2 fF = fract(fc/fcs);
    float fWin = step(0.15,fF.x)*step(fF.x,0.85)*step(0.30,fF.y)*step(fF.y,0.88)*step(3.6, fv)*(1.0-ftop);
    float fH = hash12(fCell + uVar.x*7.31);
    fWin *= step(0.14, fH);
    float n1 = fbm(fc*vec2(0.45,0.20) + uVar.x);
    float stk = fbm(vec2(fu*2.1, fv*0.10) + uVar.x*3.1);
    vec3 fbase = diffuse*(0.5+0.8*n1)*(0.65+0.7*stk);
    fbase *= 1.0 - 0.45*smoothstep(0.04, 0.0, abs(fF.y - 0.06))*(1.0-ftop);
    fbase *= 1.0 - 0.25*smoothstep(0.025, 0.0, abs(fract(fu/(fcs.x*2.0)) - 0.5))*(1.0-ftop);
    float fShut = step(fv, 2.9)*(1.0-ftop)*step(0.45, hash12(vec2(floor(fu/3.7), 3.0) + uVar.x));
    fbase = mix(fbase, vec3(0.075,0.078,0.085)*(0.7+0.3*step(0.5,fract(fv*9.0))), fShut);
    float fWet = clamp(smoothstep(8.0,0.0,fv)*0.55 + smoothstep(0.55,0.85,stk)*0.6 + ftop, 0.0, 1.0);
    fbase *= 1.0 - 0.3*fWet;
    diffuseColor.rgb = mix(fbase, vec3(0.010,0.012,0.016), fWin);
  `,
  rough: /* glsl */`
    roughnessFactor = mix(mix(0.88, 0.34, fWet), 0.07, fWin);
    roughnessFactor = mix(roughnessFactor, 0.4, fShut);
    metalnessFactor = mix(0.0, 0.55, fShut);
  `,
  emissive: /* glsl */`
    float fLit = fWin*step(1.0 - uVar.z, fract(fH*13.7));
    vec3 fwc = mix(vec3(1.0,0.50,0.22), vec3(0.40,0.65,1.0), step(0.55, fract(fH*5.3)));
    fwc = mix(fwc, vec3(1.0,0.22,0.55), step(0.9, fract(fH*9.1)));
    float fbl = mix(1.0, 0.35 + 0.65*step(0.45, fract(fF.y*14.0)), step(0.4, fract(fH*3.3)));
    float fin = 0.15 + 0.85*pow(fract(fH*21.1), 2.0);
    float ftv = mix(1.0, 0.55 + 0.45*sin(uT*9.0 + fH*40.0)*sin(uT*3.1+fH*11.0), step(0.92, fract(fH*17.0)));
    totalEmissiveRadiance += fwc*fLit*fbl*fin*ftv*uVar.w*smoothstep(0.30,0.45,fF.y);
  `,
};
function facadeMat(color, seed, winW, litP, emis) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0 });
  return patch(m, { key: 'facade', uniforms: { uVar: { value: new THREE.Vector4(seed, winW, litP, emis) } }, ...FACADE });
}

// ---------------------------------------------------------------- ground shader (wet asphalt, puddles, ripples, reflection)
export const reflU = {
  tRefl: { value: null },
  uReflMat: { value: new THREE.Matrix4() },
};
const GROUND = {
  pars: /* glsl */`
    uniform sampler2D tRefl; uniform mat4 uReflMat;
    float puddleMask(vec2 p){
      float n = fbm(p*0.30 + 3.1)*0.72 + fbm(p*1.4 + 8.0)*0.28;
      float m = smoothstep(0.50, 0.555, n);
      vec2 d = (p - vec2(0.3, 0.2))*vec2(0.62, 0.24);
      float e = length(d) + (fbm(p*1.6)-0.5)*0.32;
      m = max(m, smoothstep(1.0, 0.92, e));
      m = max(m, smoothstep(0.62, 0.66, n + 0.25*smoothstep(1.2, 0.0, abs(p.x))));
      return m;
    }
    vec2 ripples(vec2 p, float t){
      vec2 g = vec2(0.);
      for (int L=0; L<2; L++){
        float sc = L==0 ? 2.4 : 3.5; vec2 q = p*sc + float(L)*13.7; vec2 id = floor(q);
        for (int j=-1;j<=1;j++) for (int i=-1;i<=1;i++){
          vec2 c = id + vec2(float(i), float(j)); vec2 h = hash22(c + float(L)*31.0);
          vec2 cp = c + 0.15 + 0.7*h; float ph = fract(t*(0.8+0.5*h.x) + h.y);
          vec2 dv = q - cp; float d = length(dv); float x = d - ph*1.15;
          float w = exp(-x*x*110.0) * (1.0-ph)*(1.0-ph) * sin(x*42.0);
          g += dv/(d+1e-3) * w;
        }
      }
      return g;
    }`,
  color: /* glsl */`
    vec2 gp = vWPos.xz;
    float pm = puddleMask(gp);
    float gan = fbm(gp*2.6); float gan2 = vnoise(gp*38.0);
    vec3 asph = vec3(0.040,0.041,0.046)*(0.65+0.7*gan)*(0.8+0.4*gan2);
    float gcr = smoothstep(0.018, 0.0, abs(fbm(gp*0.8+7.0)-0.5));
    asph *= 1.0 - gcr*0.55;
    float ggr = step(abs(gp.x), 0.17)*step(gp.y, 30.0)*step(-107.0, gp.y);
    float gbar = step(0.45, fract(gp.y*8.0));
    asph = mix(asph, vec3(0.015)*(0.5+1.2*gbar), ggr);
    float gmh = length(gp - vec2(-1.2, -3.5));
    float gmhm = step(gmh, 0.45);
    asph = mix(asph, vec3(0.03)*(0.7+0.6*step(0.5, fract((gp.x*0.7+gp.y)*7.0))), gmhm);
    asph = mix(asph, vec3(0.012), smoothstep(0.03,0.0,abs(gmh-0.45)));
    pm *= (1.0 - ggr*0.7)*(1.0-gmhm*0.8);
    diffuseColor.rgb = asph * mix(1.0, 0.3, pm);
  `,
  rough: /* glsl */`
    roughnessFactor = mix(0.36 + 0.3*gan, 0.025, pm);
    metalnessFactor = ggr*0.5 + gmhm*0.5;
  `,
  normal: /* glsl */`
    vec2 grg = ripples(vWPos.xz, uT) * (0.3 + 0.7*pm);
    vec2 gmic = vec2(vnoise(gp*24.0)-0.5, vnoise(gp*24.0+9.0)-0.5)*(1.0-pm);
    vec3 gNW = normalize(vec3(-(grg.x*0.07 + gmic.x*0.22), 1.0, -(grg.y*0.07 + gmic.y*0.22)));
    normal = normalize((viewMatrix * vec4(gNW, 0.0)).xyz);
  `,
  out: /* glsl */`
    {
      vec3 V = normalize(cameraPosition - vWPos);
      float cosT = clamp(dot(gNW, V), 0.0, 1.0);
      float F = 0.02 + 0.98*pow(1.0-cosT, 5.0);
      F = mix(F, 1.0, 0.06);
      vec4 rp = uReflMat * vec4(vWPos, 1.0); vec2 ruv = rp.xy/rp.w;
      ruv += vec2(gNW.x, gNW.z) * mix(0.05, 0.11, pm);
      float rough = 1.0 - pm;
      float blen = rough*0.10 + 0.002;
      float lod = rough*2.2;
      vec3 rc = vec3(0.);
      for (int i=0;i<8;i++){ float o = (float(i)+0.5)/8.0 - 0.5;
        rc += textureLod(tRefl, ruv + vec2(o*blen*0.12, o*blen - blen*0.25), lod).rgb; }
      rc /= 8.0;
      float wet = mix(0.5, 1.0, pm);
      outgoingLight += rc * F * wet;
    }
  `,
};

// ---------------------------------------------------------------- sky
const skyMat = new THREE.ShaderMaterial({
  uniforms: { ...U },
  depthWrite: false,
  side: THREE.BackSide,
  vertexShader: /* glsl */`
    varying vec3 vWPos;
    void main(){ vec4 w = modelMatrix*vec4(position,1.0); vWPos = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; gl_Position.z = gl_Position.w*0.99999; }`,
  fragmentShader: GLSL_NOISE + ATMO + /* glsl */`
    uniform float uT;
    varying vec3 vWPos;
    void main(){
      vec3 d = normalize(vWPos - cameraPosition); float h = d.y;
      vec3 col = mix(vec3(0.050,0.036,0.060), vec3(0.008,0.010,0.020), smoothstep(-0.02, 0.55, h));
      vec2 cuv = d.xz/(max(h,0.0)+0.10)*0.9 + vec2(uT*0.010, uT*0.030);
      float c = fbm(cuv); float c2 = fbm(cuv*2.6+5.0);
      float cl = smoothstep(0.40, 0.80, c*0.7+c2*0.3);
      vec3 ccol = mix(vec3(0.035,0.022,0.04), vec3(0.15,0.075,0.11), c2*c2);
      col = mix(col, ccol, cl*smoothstep(-0.05,0.12,h));
      col += vec3(0.09,0.05,0.07)*exp(-max(h,0.0)*7.0);
      gl_FragColor = vec4(atmo(col, cameraPosition + d*380.0, 1.0), 1.0);
    }`,
});

// ---------------------------------------------------------------- build
export function buildWorld(scene) {
  const R = rng(1977);
  const world = { segs: [], ground: null, sky: null, emitters: [], steam: [] };
  const G = new THREE.Group(); scene.add(G);

  const concrete = [0x8a8178, 0x6f7377, 0x7c6f66, 0x5e6670, 0x8d877c, 0x6b625c];
  const facades = concrete.map((c, i) => facadeMat(c, i * 3.7 + 1, 1.5 + (i % 3) * 0.35, 0.10 + (i % 2) * 0.06, 0.55));
  const towerMats = [0x3a4048, 0x2e3238, 0x40444c].map((c, i) => facadeMat(c, 40 + i * 5, 2.4 + i * 0.4, 0.38, 2.2));

  const addBox = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); G.add(m); return m; };

  // --- alley buildings, both sides
  const segs = world.segs;
  for (const s of [-1, 1]) {
    let z = Z_START;
    while (z > Z_END + 0.01) {
      let L = 5 + R() * 9; if (z - L < Z_END + 3) L = z - Z_END;
      const z1 = z - L;
      const inset = R() * 0.7;
      const H = 17 + R() * 36;
      const D = 12;
      const wx = s * (HW + inset);
      const mat = facades[Math.floor(R() * facades.length)];
      addBox(D, H, L, mat, wx + s * D / 2, H / 2, (z + z1) / 2);
      const seg = { s, z0: z, z1, wx, H, y0: 1e9, ox: wx };
      if (R() < 0.5 && H > 20) {
        const y0 = 10 + R() * 7, over = 0.6 + R() * 0.9, H2 = H + (R() < 0.5 ? 0 : 3 + R() * 6);
        const ox = wx - s * over;
        addBox(D, H2 - y0, L, mat, ox + s * D / 2, y0 + (H2 - y0) / 2, (z + z1) / 2);
        seg.y0 = y0; seg.ox = ox; seg.H = H2;
      }
      segs.push(seg);
      // rooftop clutter
      const nr = Math.floor(R() * 3);
      for (let k = 0; k < nr; k++) {
        const rz = z1 + 1 + R() * (L - 2), rx = seg.ox + s * (1.5 + R() * 6);
        if (R() < 0.5) {
          const t = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 2.2, 14), facades[0]);
          t.position.set(rx, seg.H + 1.1 + 0.6, rz); G.add(t);
        } else addBox(1 + R() * 2.5, 1 + R() * 2, 1 + R() * 2.5, facades[2], rx, seg.H + 0.8, rz);
      }
      z = z1;
    }
  }
  world.segAt = (s, z) => segs.find((g) => g.s === s && z <= g.z0 && z >= g.z1);
  world.facadeX = (g, y) => (y >= g.y0 ? g.ox : g.wx);

  // --- blocks behind the alley (seen from the crane shot)
  for (const s of [-1, 1]) {
    for (let z = Z_START; z > Z_END; z -= 10 + R() * 8) {
      for (let x = 16.5; x < 70; x += 10 + R() * 10) {
        const H = 14 + R() * 60, w = 8 + R() * 6, d = 8 + R() * 6;
        addBox(w, H, d, facades[Math.floor(R() * facades.length)], s * (x + w / 2), H / 2, z - d / 2);
      }
    }
  }
  // --- far side of the cross street
  for (let x = -90; x < 90;) {
    const w = 7 + R() * 12, H = 22 + R() * 55;
    addBox(w, H, 16, facades[Math.floor(R() * facades.length)], x + w / 2, H / 2, Z_FAR - 8);
    x += w;
  }
  // corner buildings along the cross street (near side), beyond the alley blocks
  for (const s of [-1, 1]) for (let x = 16; x < 90;) { const w = 8 + R() * 10, H = 18 + R() * 40; addBox(w, H, 14, facades[Math.floor(R() * 6)], s * (x + w / 2), H / 2, Z_END + 7); x += w; }
  // --- mega towers far away
  for (let i = 0; i < 34; i++) {
    const x = (R() - 0.5) * 700, z = -170 - R() * 520, w = 22 + R() * 40, H = 120 + R() * 330;
    addBox(w, H, w * (0.7 + R() * 0.6), towerMats[i % 3], x, H / 2, z);
  }

  // --- ground
  const gmat = patch(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0 }),
    { key: 'ground', uniforms: reflU, ...GROUND });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 260), gmat);
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -80);
  G.add(ground); world.ground = ground;

  // --- sky
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), skyMat);
  sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky); world.sky = sky;

  // --- wall clutter (instanced): AC units, pipes, ledges, rails, brackets
  const detailMat = std({ color: 0x4a4d52, roughness: 0.5, metalness: 0.45 }, 'detail');
  const darkMat = std({ color: 0x1b1c1f, roughness: 0.45, metalness: 0.6 }, 'dark');
  const lists = { ac: [], pipe: [], slab: [], bar: [], vent: [] };
  const M = (x, y, z, sx, sy, sz, ry = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(sx, sy, sz));
  for (const g of segs) {
    const L = g.z0 - g.z1, a = -g.s; // a = direction into the alley
    const nAC = Math.floor(L * g.H / 55);
    for (let i = 0; i < nAC; i++) {
      const y = 3.6 + R() * (g.H - 6), z = g.z1 + 0.6 + R() * (L - 1.2);
      const fx = world.facadeX(g, y); if (Math.abs(y - g.y0) < 1) continue;
      lists.ac.push(M(fx + a * 0.32, y, z, 0.62, 0.55, 0.85));
    }
    const nP = 1 + Math.floor(R() * 3);
    for (let i = 0; i < nP; i++) {
      const z = g.z1 + 0.3 + R() * (L - 0.6), top = Math.min(g.H, g.y0) - 0.2, r = 0.05 + R() * 0.07;
      lists.pipe.push(M(g.wx + a * (0.12 + r), top / 2, z, r, top, r));
      if (R() < 0.5) { const y = 2.5 + R() * (top - 3); lists.pipe.push(new THREE.Matrix4().compose(new THREE.Vector3(g.wx + a * 0.15, y, (g.z0 + g.z1) / 2),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), new THREE.Vector3(0.06, L, 0.06))); }
    }
    // balconies / fire-escape ledges
    if (R() < 0.55) {
      const fl = 2 + Math.floor(R() * 3), len = Math.min(L - 1, 2.2 + R() * 2.5), zc = g.z1 + L / 2;
      for (let f = 0; f < fl; f++) {
        const y = 4.4 + f * 3.2 + Math.floor(R() * 2) * 3.2; if (y > Math.min(g.H, g.y0) - 1.5) break;
        const fx = world.facadeX(g, y);
        lists.slab.push(M(fx + a * 0.45, y, zc, 0.9, 0.07, len));
        lists.slab.push(M(fx + a * 0.88, y + 1.0, zc, 0.04, 0.04, len));
        for (let b = -len / 2; b <= len / 2 + 0.01; b += 0.22) lists.bar.push(M(fx + a * 0.88, y + 0.5, zc + b, 0.025, 1.0, 0.025));
      }
    }
    if (R() < 0.35) { const y = 0.6 + R() * 1.6, z = g.z1 + 0.5 + R() * (L - 1); lists.vent.push(M(g.wx + a * 0.2, y, z, 0.4, 0.5, 0.9)); }
  }
  const inst = (geo, mat, list) => {
    const im = new THREE.InstancedMesh(geo, mat, list.length);
    const c = new THREE.Color();
    list.forEach((m, i) => { im.setMatrixAt(i, m); c.setScalar(0.55 + R() * 0.7); im.setColorAt(i, c); });
    G.add(im); return im;
  };
  inst(new THREE.BoxGeometry(1, 1, 1), detailMat, lists.ac);
  inst(new THREE.CylinderGeometry(1, 1, 1, 8), darkMat, lists.pipe);
  inst(new THREE.BoxGeometry(1, 1, 1), darkMat, lists.slab);
  inst(new THREE.BoxGeometry(1, 1, 1), darkMat, lists.bar);
  inst(new THREE.BoxGeometry(1, 1, 1), detailMat, lists.vent);

  // --- cables strung across the alley
  const cgeo = [];
  for (let i = 0; i < 46; i++) {
    let z = Z_START - R() * (Z_START - Z_END);
    if (z < -48 && z > -64) continue; // keep the crane path clear
    const y1 = 5.5 + R() * 10, y2 = y1 + (R() - 0.5) * 3, dz = (R() - 0.5) * 6, sag = 0.4 + R() * 1.4;
    const gl = world.segAt(-1, z), gr = world.segAt(1, z + dz);
    if (!gl || !gr) continue;
    const p0 = new THREE.Vector3(world.facadeX(gl, y1), y1, z), p1 = new THREE.Vector3(world.facadeX(gr, y2), y2, z + dz);
    const pts = [];
    for (let k = 0; k <= 16; k++) { const t = k / 16; const p = p0.clone().lerp(p1, t); p.y -= sag * 4 * t * (1 - t); pts.push(p); }
    cgeo.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.012 + R() * 0.02, 4, false));
    if (R() < 0.3) { // a bundle
      for (let b = 0; b < 2; b++) { const q = pts.map((p) => p.clone().add(new THREE.Vector3(0, -0.06 * (b + 1), 0.05 * b))); cgeo.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q), 24, 0.01, 4, false)); }
    }
  }
  const cableMat = std({ color: 0x050506, roughness: 0.35, metalness: 0.2 }, 'cable');
  G.add(new THREE.Mesh(mergeGeometries(cgeo), cableMat));

  // --- ground clutter
  const dumpMat = std({ color: 0x1d3328, roughness: 0.45, metalness: 0.5 }, 'dump');
  const bagMat = std({ color: 0x060607, roughness: 0.18, metalness: 0.0 }, 'bag');
  const crateMat = std({ color: 0x3b2d22, roughness: 0.8, metalness: 0 }, 'crate');
  const bagGeo = new THREE.IcosahedronGeometry(1, 2);
  const placeDump = (s, z) => {
    const g = world.segAt(s, z); if (!g) return;
    const x = g.wx - s * 0.65;
    addBox(1.25, 1.15, 1.9, dumpMat, x, 0.6, z);
    addBox(1.3, 0.08, 1.95, darkMat, x, 1.22, z).rotation.z = s * 0.08;
    for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(bagGeo, bagMat); b.position.set(x - s * (0.6 + R() * 0.5), 0.25, z + (R() - 0.5) * 2.4); b.scale.set(0.35 + R() * 0.2, 0.28 + R() * 0.12, 0.35 + R() * 0.2); b.rotation.y = R() * 6; G.add(b); }
  };
  placeDump(-1, -17); placeDump(1, -31); placeDump(-1, -58); placeDump(1, -77); placeDump(-1, -94); placeDump(1, 9);
  for (let i = 0; i < 26; i++) {
    const s = R() < 0.5 ? -1 : 1, z = Z_START - 6 - R() * (Z_START - Z_END - 10); const g = world.segAt(s, z); if (!g) continue;
    if (Math.abs(z + 42) < 3 && s > 0) continue; // keep the figure's spot clear
    const w = 0.4 + R() * 0.5; const m = addBox(w, w * (0.6 + R() * 0.6), w, crateMat, g.wx - s * (w / 2 + 0.05), 0, z);
    m.position.y = m.geometry.parameters.height / 2; m.rotation.y = (R() - 0.5) * 0.5;
  }
  // vending machine (also a light source)
  {
    const g = world.segAt(-1, -8.5), x = g.wx + 0.45;
    addBox(0.85, 1.95, 1.0, darkMat, x - 0.02, 0.975, -8.5);
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256; const c = cv.getContext('2d');
    c.fillStyle = '#cfe8ff'; c.fillRect(0, 0, 128, 256);
    const cols = ['#e0344a', '#2a6be0', '#f2c230', '#2fbf71', '#f07a2a', '#8a3be0'];
    for (let r = 0; r < 5; r++) for (let k = 0; k < 4; k++) { c.fillStyle = cols[(r * 3 + k) % 6]; c.fillRect(10 + k * 28, 14 + r * 34, 18, 26); c.fillStyle = '#ffffff'; c.fillRect(13 + k * 28, 18 + r * 34, 4, 18); }
    c.fillStyle = '#1a1a22'; c.fillRect(10, 190, 108, 50); c.fillStyle = '#58f0ff'; c.font = 'bold 20px sans-serif'; c.fillText('COLD', 36, 222);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const front = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 1.9), basic({ map: tex, color: new THREE.Color(2.2, 2.2, 2.2) }, 'signb'));
    front.position.set(x + 0.43, 0.98, -8.5); front.rotation.y = Math.PI / 2; G.add(front);
    world.emitters.push({ pos: new THREE.Vector3(x + 1.0, 1.1, -8.5), col: [0.75, 0.88, 1.0], power: 26, f: 1, flick: null });
  }
  // a bare bulb over a back door (warm, noir)
  {
    const g = world.segAt(1, -23), x = g.wx - 0.35;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), basic({ color: new THREE.Color(14, 8, 3.5) }, 'signb'));
    bulb.position.set(x, 3.1, -23); G.add(bulb);
    addBox(0.4, 0.05, 0.3, darkMat, x + 0.15, 3.25, -23);
    addBox(0.06, 2.3, 1.1, std({ color: 0x2b1c16, roughness: 0.6 }, 'door'), g.wx - 0.02, 1.15, -23);
    world.emitters.push({ pos: new THREE.Vector3(x, 3.0, -23), col: [1.0, 0.55, 0.2], power: 14, f: 1, flick: 'none' });
  }
  // steam vents
  world.steam.push({ p: new THREE.Vector3(-1.2, 0.02, -3.5), dir: new THREE.Vector3(0.15, 1, -0.05), rate: 1 });
  world.steam.push({ p: new THREE.Vector3(2.95, 0.4, -44.2), dir: new THREE.Vector3(-0.35, 1, 0.1), rate: 1 });
  world.steam.push({ p: new THREE.Vector3(-2.9, 0.6, -71), dir: new THREE.Vector3(0.3, 1, 0), rate: 0.8 });

  // ambient: the city glow from above + bounce
  scene.add(new THREE.HemisphereLight(0x2a3550, 0x0a0806, 0.35));
  return world;
}
