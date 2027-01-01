// The two shores. West-facing herdsman's bank: pine, thatched house, ox. Weaver's bank: tiled pavilion with her loom.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { patch, U, bind } from './core.js';
import { clamp, mix, smooth, rng, n1, B_BASE } from './world.js';
import { Grid, v3, rows, pw } from './body.js';
import { canvas, tex } from './tex.js';
import { WORLD, HAZE } from './glsl.js';

const TAU = Math.PI * 2, lin = (hex) => new THREE.Color(hex);

// ------------------------------------------------------------------ ground
const h2 = (x, z, s) => { const f = (a, b) => { const q = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return q - Math.floor(q); }; const ix = Math.floor(x), iz = Math.floor(z), u = x - ix, w = z - iz, su = u * u * (3 - 2 * u), sw = w * w * (3 - 2 * w); return mix(mix(f(ix, iz), f(ix + 1, iz), su), mix(f(ix, iz + 1), f(ix + 1, iz + 1), su), sw) * 2 - 1; };
const fb = (x, z, s) => h2(x, z, s) * .55 + h2(x * 2.1 + 5, z * 2.1, s + 1) * .28 + h2(x * 4.3, z * 4.3 + 9, s + 2) * .17;
const edgeX = (side, z) => { const s = side < 0 ? 3 : 17; return 19.6 + 1.7 * h2(z * .13, 0, s) + .7 * h2(z * .42, 4, s) + .010 * z * z * (z > 0 ? .55 : .35); };
export function bankH(side, x, z) { // side: -1 herdsman, +1 weaver
  const s = side < 0 ? 3 : 17, ax = Math.abs(x), d = ax - edgeX(side, z);
  const flat = Math.exp(-(z * z) / 90) * smooth(34, 27, ax), fall = smooth(33, 17, Math.abs(z - 1)) * smooth(63, 44, ax);
  let h = -5 + (B_BASE + 5) * smooth(.15, 1.25, d + .25 * h2(z * .9, x * .9, s + 5)) * mix(.25, 1, fall) - 2.2 * (1 - fall);
  h += (side < 0 ? 4.6 : 3.4) * smooth(9, 24, d) * (.75 + .5 * h2(x * .08, z * .08, s)) * fall * (1 - .55 * Math.exp(-Math.pow((z + 7) / 7, 2))); h += fb(x * .33, z * .33, s) * .55 * smooth(.4, 3, d) * (1 - .82 * flat) * fall;
  return h;
}
function groundMesh(side) {
  const X0 = 16.5, X1 = 66, Z = 36, NX = 150, NZ = 190, P = [], C = [], I = [];
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const u = i / NX, x = side * mix(X0, X1, Math.pow(u, 1.9)), z = mix(-Z, Z, j / NZ), jx = .22 * h2(x * 1.7, z * 1.7, 9) * smooth(30, 20, Math.abs(x)); P.push(x + jx, bankH(side, x, z), z + jx); C.push(1, 1, 1); }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; side > 0 ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  const m = patch(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .95 }), {
    key: 'ground', vPars: 'varying vec3 vGN;', vMain: 'vGN=normal;', fPars: 'varying vec3 vGN;',
    fColor: /* glsl */`{ vec3 gn=normalize(vGN); float up=gn.y; vec2 h=vec2(dot(vWP.xz,vec2(.8,.6)),dot(vWP.xz,vec2(-.6,.8)));
      float s1=texture2D(uN,vec2(h.x*.16,vWP.y*.035+h.y*.02)).b, s2=texture2D(uN,vec2(h.y*.21+.3,vWP.y*.06)).b, s3=texture2D(uN,h*.35).r, s4=texture2D(uN,h*.07).g;
      vec3 rock=mix(vec3(.014,.021,.031),vec3(.066,.084,.106),smoothstep(.38,.80,s1*.6+s2*.4))*(.6+.8*s3);
      rock*=mix(.55,1.,smoothstep(-2.5,2.,vWP.y));
      vec3 grass=mix(vec3(.012,.034,.032),vec3(.046,.088,.066),s3*s3*1.3)*(.45+1.0*s4);
      float moss=smoothstep(.55,.70,s3*.5+s4*.6)*.6; float k=smoothstep(.62,.84,up+(s3-.5)*.22); diffuseColor.rgb=mix(mix(rock,grass*.8,moss*step(.2,up)),grass,k);
      float path=(1.-smoothstep(.35,1.35,abs(vWP.z-.2+.5*sin(vWP.x*.35))+ (s3-.5)*.7))*smoothstep(19.,21.,abs(vWP.x))*(1.-smoothstep(30.,40.,abs(vWP.x))); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.120,.112,.100)*(.7+.6*s3),path*.75*k); }`,
  });
  const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.frustumCulled = false; return o;
}

// ------------------------------------------------------------------ the shore itself: six-sided basalt columns, as in the old paintings of Chongseokjeong
function columns(side, seed) {
  const R = rng(seed), P = [], N = [], K = [], I = []; const q = (p, n, k) => { P.push(...p); N.push(...n); K.push(...k); return P.length / 3 - 1; };
  for (let i = 0; i < 6; i++) { // k: 0 foot / 1 top, across the face, bevel
    const a0 = i * TAU / 6, a1 = (i + 1) * TAU / 6, am = (a0 + a1) / 2, nx = Math.cos(am), nz = Math.sin(am), c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1), b = .90;
    const A = q([c0, 0, s0], [nx, 0, nz], [0, 0, 0]), B = q([c1, 0, s1], [nx, 0, nz], [0, 1, 0]), C = q([c0, 1, s0], [nx, 0, nz], [1, 0, 0]), D = q([c1, 1, s1], [nx, 0, nz], [1, 1, 0]); I.push(A, C, B, B, C, D);
    const E = q([c0, 1, s0], [nx * .7, .7, nz * .7], [1, 0, 1]), F = q([c1, 1, s1], [nx * .7, .7, nz * .7], [1, 1, 1]), G = q([c0 * b, 1, s0 * b], [nx * .7, .7, nz * .7], [1, 0, 1]), H = q([c1 * b, 1, s1 * b], [nx * .7, .7, nz * .7], [1, 1, 1]); I.push(E, G, F, F, G, H);
    const O = q([0, 1, 0], [0, 1, 0], [1, .5, 2]), X = q([c0 * b, 1, s0 * b], [0, 1, 0], [1, .5, 2]), Y = q([c1 * b, 1, s1 * b], [0, 1, 0], [1, .5, 2]); I.push(O, Y, X);
  }
  const A = [], B = [], r = .47, dx = r * 1.5, dz = r * Math.sqrt(3);
  for (let j = -42; j <= 42; j++) for (let i = 0; i < 16; i++) {
    const z = (j + (i % 2) * .5) * dz, ax = 15.4 + i * dx, d = ax - edgeX(side, z); if (d < -3.4 || d > 1.75) continue;
    const hG = bankH(side, side * (ax - d + 1.7), z), g = h2(z * .55, ax * .55, 71) * .5 + .5, rr = R(); let top;
    if (d > .55) top = hG + (rr - .80) * .16; else if (d > -.15) top = hG + (rr - .55) * .26; else if (d > -1.9) top = hG - .25 - Math.pow(-d, 1.2) * 1.9 * (.45 + 1.1 * g) - rr * .7; else { if (rr > .30 || Math.abs(z) > 20) continue; top = -.15 + R() * .85; }
    if (top < -.4) continue; A.push(side * ax, top, z, r * (.985 + .05 * (R() - .5))); B.push(R() * .10 - .05, R(), d > -.45 ? 1 : 0, R());
  }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I);
  g.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(new Float32Array(B), 4)); g.instanceCount = A.length / 4;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: bind(['uSky', 'uMoonDir', 'uMoonCol', 'uHaze', 'uT', 'uN']),
    vertexShader: /* glsl */`attribute vec3 aK; attribute vec4 iA,iB; varying vec3 vWP,vN,vK; varying vec4 vI; varying float vTop; void main(){ float c=cos(iB.x),s=sin(iB.x); mat2 R=mat2(c,s,-s,c); vec3 p=position; p.xz=R*p.xz*iA.w; float tilt=(iB.y-.5)*.16; 
      float y=mix(-5.,iA.y,aK.x)-(aK.z>.5&&aK.z<1.5&&length(position.xz)>.95?.05:0.)+aK.x*(p.x*tilt+p.z*(iB.w-.5)*.16); vTop=iA.y-y; vWP=vec3(p.x+iA.x,y,p.z+iA.z); vec3 n=normal; n.xz=R*n.xz; vN=n; vK=aK; vI=iB; gl_Position=projectionMatrix*viewMatrix*vec4(vWP,1.); }`,
    fragmentShader: WORLD + HAZE + /* glsl */`uniform sampler2D uN; uniform float uT; varying vec3 vWP,vN,vK; varying vec4 vI; varying float vTop;
      void main(){ vec3 N=normalize(vN),V=normalize(cameraPosition-vWP); vec2 f=vec2(vWP.x*N.z-vWP.z*N.x,vWP.y); float px=length(fwidth(vWP));
        float n1=texture2D(uN,f*vec2(.62,.16)+vI.w*7.).r, n2=texture2D(uN,f*vec2(.35,.55)+vI.y*5.).g, n3=texture2D(uN,f*1.7+vI.w).r;
        vec3 rock=mix(vec3(.030,.041,.056),vec3(.098,.122,.146),n1*.55+n2*.45)*(.72+.5*vI.y)*(.75+.5*n3);
        float ed=min(vK.y,1.-vK.y); rock*=mix(.34,1.,smoothstep(0.,.07+px*.5,ed));                         // joint between columns
        float ck=abs(fract(vTop*(.52+.35*vI.w)+vI.y*3.+(n2-.5)*.10)-.5); rock*=mix(.45,1.,smoothstep(.0,.022+px*.4,.5-ck)*.999);  // cross joints
        float up=step(1.5,vK.z); float grass=up*vI.z*smoothstep(.35,.60,n2+.15); rock=mix(rock,vec3(.030,.062,.048)*(.6+.8*n3),grass*.85);
        rock*=mix(.45,1.,smoothstep(-.6,1.6,vWP.y));
        vec3 amb=mix(vec3(.085,.185,.255),vec3(.080,.130,.250),N.y*.5+.5)*(.55+.45*smoothstep(0.,1.2,vTop)*.0+.45);
        float nl=max(dot(N,uMoonDir),0.); vec3 c=rock*(amb*1.15+uMoonCol*nl*2.5+uMoonCol*pow(1.-clamp(dot(N,V),0.,1.),4.)*.16);
        c+=rock*vec3(.30,.62,.80)*exp(-max(vWP.y,0.)*1.15)*.62;                                            // the star river lights the foot of the cliff
        gl_FragColor=vec4(capLum(applyHaze(c,vWP)),1.); }` }));
  m.frustumCulled = false; return m;
}

// ------------------------------------------------------------------ grass and small night flowers
function grass(side, N, seed) {
  const R = rng(seed), g = new THREE.InstancedBufferGeometry(), P = [], I = []; const B = 7; for (let b = 0; b < B; b++) { const a = b / B * TAU + R() * .6, l = .55 + R() * .5, dx = Math.cos(a), dz = Math.sin(a), ox = (R() - .5) * .10, oz = (R() - .5) * .10, k0 = P.length / 3; for (let i = 0; i <= 2; i++) { const t = i / 2, w = .0068 * (1 - t * .90), r = .02 + .13 * t * t * l; P.push(ox + dx * r - dz * w, t * .30 * l, oz + dz * r + dx * w, ox + dx * r + dz * w, t * .30 * l, oz + dz * r - dx * w); if (i) I.push(k0 + i * 2 - 2, k0 + i * 2 - 1, k0 + i * 2, k0 + i * 2, k0 + i * 2 - 1, k0 + i * 2 + 1); } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const A = [], C = [];
  for (let i = 0; i < N; i++) { const near = R() < .70, x = side * (near ? 20.0 + Math.pow(R(), 1.15) * 11.5 : 21 + R() * 24), z = near ? (R() * 2 - 1) * 9 : (R() * 2 - 1) * 24; if (Math.abs(x) < edgeX(side, z) + .5) continue; const y = bankH(side, x, z); if (y < 2.4 || (Math.abs(z - .2) < .75 && R() < .72)) continue; const tuft = h2(x * .9, z * .9, 41) * .5 + .5; if (R() > .35 + .85 * tuft) continue; A.push(x, y - .02, z, (.42 + R() * .55 + .45 * tuft * tuft) * (near ? 1 : 1.5)); const f = R() < .045 ? 1 : 0; C.push(R() * 6.28, R(), f, R()); }
  g.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('iC', new THREE.InstancedBufferAttribute(new Float32Array(C), 4)); g.instanceCount = A.length / 4;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: bind(['uSky', 'uMoonDir', 'uMoonCol', 'uHaze', 'uT']),
    vertexShader: `attribute vec4 iA,iC; uniform float uT; varying vec3 vWP; varying vec3 vK; void main(){ vec3 p=position*iA.w; float c=cos(iC.x),s=sin(iC.x); p.xz=mat2(c,s,-s,c)*p.xz; float t=position.y/.3; float w=sin(uT*1.6+iA.x*.8+iA.z*.5)*.5+sin(uT*2.9+iC.x*3.)*.25; p.x+=w*.07*t*t*iA.w; p.z+=w*.03*t*t*iA.w; vWP=p+iA.xyz; vK=vec3(t,iC.y,iC.z); gl_Position=projectionMatrix*viewMatrix*vec4(vWP,1.); }`,
    fragmentShader: WORLD + HAZE + `varying vec3 vWP; varying vec3 vK; void main(){ vec3 V=normalize(cameraPosition-vWP); float back=pow(max(dot(-V,uMoonDir),0.),2.); vec3 c=mix(vec3(.004,.011,.013),mix(vec3(.030,.066,.062),vec3(.060,.090,.068),vK.y),vK.x); c+=vK.x*vec3(.055,.085,.095)*(.35+1.3*back); if(vK.z>.5) c=mix(c,vec3(.36,.36,.30),smoothstep(.80,.92,vK.x)); gl_FragColor=vec4(applyHaze(c,vWP),1.); }` }));
  m.frustumCulled = false; return m;
}

// ------------------------------------------------------------------ merged, vertex-coloured carpentry
class Kit {
  constructor() { this.g = []; }
  put(geo, hex, m, k = 1) { geo = geo.index ? geo.toNonIndexed() : geo; if (m) geo.applyMatrix4(m); const n = geo.attributes.position.count, c = typeof hex === 'number' ? lin(hex) : hex, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r * k; a[i * 3 + 1] = c.g * k; a[i * 3 + 2] = c.b * k; } if (!geo.attributes.color) geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); this.g.push(geo); return this; }
  box(x, y, z, w, h, d, hex, ry = 0, rx = 0, rz = 0) { return this.put(new THREE.BoxGeometry(w, h, d), hex, new THREE.Matrix4().compose(v3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), v3(1, 1, 1))); }
  cyl(x, y, z, r0, r1, h, hex, n = 10, rx = 0, rz = 0) { return this.put(new THREE.CylinderGeometry(r1, r0, h, n), hex, new THREE.Matrix4().compose(v3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz)), v3(1, 1, 1))); }
  tube(pts, r, hex, n = 24, m = 7) { return this.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, r, m, false), hex); }
  surf(nu, nv, fn, hex, col) { const P = [], C = [], U2 = [], c = lin(hex); const q = (u, v) => { const o = fn(u, v), k = col ? col(u, v) : 1; P.push(...o); U2.push(u, v); C.push(c.r * k, c.g * k, c.b * k); }; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = [i / nu, j / nv], b = [(i + 1) / nu, j / nv], d = [i / nu, (j + 1) / nv], e = [(i + 1) / nu, (j + 1) / nv]; for (const t of [a, b, d, b, e, d]) q(t[0], t[1]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U2, 2)); g.computeVertexNormals(); return this.put(g, hex); }
  mesh(mat) { const g = mergeGeometries(this.g.map(q => { for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'color', 'uv'].includes(k)) q.deleteAttribute(k); return q; }), false); const m = new THREE.Mesh(g, mat); m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false; return m; }
}
const wood = (o = {}) => patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82, side: THREE.DoubleSide }), {
  key: 'wood' + (o.k || ''), uniforms: { uIn: { value: o.lamp || new THREE.Vector4(0, 0, 0, 0) }, uMoonCol2: U.uMoonCol }, vPars: 'varying vec2 vUvC;', vMain: 'vUvC=uv;', fPars: 'uniform vec4 uIn; uniform vec3 uMoonCol2; varying vec2 vUvC;',
  fColor: o.col || 'diffuseColor.rgb*=.82+.36*texture2D(uN,vOP.xy*.9+vOP.z*.7).r;',
  fLight: `{ vec3 Nw=inverseTransformDirection(normal,viewMatrix); vec3 d=uIn.xyz-vWP; float r2=dot(d,d); reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.50,.19)*uIn.w*(max(dot(Nw,d/sqrt(r2)),0.)*.75+.25)/(1.+r2*.55); vec3 Vw=normalize(cameraPosition-vWP); float fz=pow(1.-clamp(dot(Nw,Vw),0.,1.),4.); reflectedLight.directSpecular+=vec3(.10,.15,.22)*fz*max(dot(Nw,uMoonDir)*.5+.5,0.)*.5; }`,
});
const glow = (hex, k) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...bind(['uSky', 'uMoonDir', 'uMoonCol', 'uHaze', 'uT']), uC: { value: lin(hex).multiplyScalar(k) } }, vertexShader: `varying vec3 vWP; varying vec2 vU; void main(){ vU=uv; vWP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vWP,1.); }`,
  fragmentShader: WORLD + HAZE + `varying vec3 vWP; varying vec2 vU; uniform vec3 uC; uniform float uT; void main(){ vec2 g=abs(fract(vU*vec2(4.,7.))-.5); float lat=smoothstep(.40,.46,max(g.x,g.y)); vec2 q=vU-vec2(.5,.38); float l=exp(-dot(q,q)*2.6)*(.94+.06*sin(uT*7.3)*sin(uT*3.1)); gl_FragColor=vec4(applyHaze(uC*l*mix(1.,.16,lat),vWP),1.); }` });

function pavilion() { // hip roof with lifted corners
  const K = new Kit(), A = 3.55, E = 3.18, PK = 5.75, col = 0x5f2c22, green = 0x2b5547, blue = 0x2a4666, stone = 0x6f7680, tile = 0x3a4250;
  K.box(0, .22, 0, 5.9, .44, 5.9, stone).box(0, .02, 0, 6.5, .22, 6.5, 0x59616b).box(0, .92, 0, 4.7, .12, 4.7, 0x6d4a30);
  for (const x of [-2.1, 0, 2.1]) for (const z of [-2.1, 0, 2.1]) if (x || z) { if (!x || !z) { K.cyl(x, .66, z, .11, .11, .46, stone); continue; } K.cyl(x, 1.86, z, .135, .125, 2.7, col, 12).box(x, .52, z, .42, .18, .42, stone); }
  for (const s of [-1, 1]) for (const [y, h, c, d] of [[3.12, .20, green, .17], [2.88, .13, 0x7a3022, .13], [3.30, .12, blue, .24]]) { K.box(0, y, s * 2.1, 4.6, h, d, c).box(s * 2.1, y, 0, d, h, 4.6, c); }
  for (const s of [-1, 1]) for (const [x, w] of [[-1.55, 1.0], [1.55, 1.0]]) { K.box(x, 1.36, s * 2.1, w, .06, .06, col).box(x, 1.18, s * 2.1, w, .05, .05, col); for (let i = 0; i < 5; i++) K.box(x - w / 2 + (i + .5) * w / 5, 1.17, s * 2.1, .035, .38, .035, col); } K.box(2.1, 1.36, 0, .06, .06, 4.1, col).box(2.1, 1.18, 0, .05, .05, 4.1, col); for (let i = 0; i < 16; i++) K.box(2.1, 1.17, -1.95 + i * .26, .035, .38, .035, col);
  const eave = (u) => { const c = Math.pow(Math.abs(u * 2 - 1), 2.6); return [A * (1 - .055 + .055 * c), E + .62 * c]; };
  const roof = (u, t, off = 0) => { const [r, y0] = eave(u), s = u * 2 - 1, w = r * (1 - t), y = y0 + (PK - y0) * (Math.pow(t, 1.42) * .62 + t * .38) + off * (1 - t * .5); return [s * w, y, w]; };
  for (let k = 0; k < 4; k++) { const R = new THREE.Matrix4().makeRotationY(k * Math.PI / 2), T = (o) => { const v = v3(...o).applyMatrix4(R); return [v.x, v.y, v.z]; };
    K.surf(132, 11, (u, v) => { const o = roof(u, v * .97), w = o[2]; const f = Math.abs(Math.sin((u - .5) * 2 * w * Math.PI / .25)); o[1] += .046 * Math.pow(f, .7); return T(o); }, tile, (u, v) => .78 + .34 * Math.pow(Math.abs(Math.sin((u - .5) * 2 * roof(u, v)[2] * Math.PI / .25)), .7));
    K.surf(40, 2, (u, v) => { const o = roof(u, 0); return T([o[0] * (1 - v * .30), o[1] - .05 - v * .04 + v * .10, o[2] * (1 - v * .30)]); }, 0x3c5a4c, () => .55); K.surf(60, 1, (u, v) => { const o = roof(u, 0); return T([o[0], o[1] + .05 - v * .13, o[2] + .01]); }, 0x9aa3ac, (u, v) => (Math.sin(u * 180) > 0 ? .75 : .35));
    for (let i = 0; i < 17; i++) { const u = (i + .5) / 17, o = roof(u, 0); K.put(new THREE.CylinderGeometry(.045, .045, 1.3, 7), i % 2 ? green : 0x2f5c50, new THREE.Matrix4().makeRotationY(k * Math.PI / 2).multiply(new THREE.Matrix4().compose(v3(o[0] * .90, o[1] - .11, o[2] - .58), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2 - .10, 0, 0)), v3(1, 1, 1)))); }
    const hip = []; for (let i = 0; i <= 10; i++) { const o = roof(1, i / 10 * .97); hip.push(v3(...T([o[0], o[1] + .13, o[2]]))); } K.tube(hip, .10, 0x424b5a, 20, 6); const e = hip[0]; K.put(new THREE.SphereGeometry(.13, 8, 6), 0x4a5464, new THREE.Matrix4().makeTranslation(e.x, e.y + .08, e.z)); }
  K.cyl(0, PK + .10, 0, .26, .16, .34, 0x424b5a).put(new THREE.SphereGeometry(.17, 10, 8), 0x6a7482, new THREE.Matrix4().makeTranslation(0, PK + .40, 0)).cyl(0, PK + .62, 0, .07, .02, .26, 0x6a7482);
  // loom: low frame, breast beam, uprights, heddle bar, warp
  const lw = 0x7a5534; K.box(-.45, 1.30, .42, 2.0, .09, .08, lw, 0, 0, .05).box(-.45, 1.30, -.42, 2.0, .09, .08, lw, 0, 0, .05).box(-1.25, 1.12, 0, .09, .34, .92, lw).box(.45, 1.62, .42, .08, 1.10, .08, lw).box(.45, 1.62, -.42, .08, 1.10, .08, lw).box(.45, 2.16, 0, .10, .08, 1.02, lw).box(-.10, 2.05, .42, 1.2, .06, .06, lw, 0, 0, -.28).box(-.10, 2.05, -.42, 1.2, .06, .06, lw, 0, 0, -.28).cyl(.62, 1.74, 0, .10, .10, .96, 0xcfc9ba, 10, Math.PI / 2).cyl(-1.18, 1.42, 0, .065, .065, .96, 0xe8e4d8, 10, Math.PI / 2).box(-.12, 1.66, 0, .04, .40, .84, 0x9a7448);
  K.surf(8, 10, (u, v) => [mix(-1.18, .62, v), mix(1.46, 1.80, v) + .02 * Math.sin(v * 9), mix(-.36, .36, u)], 0xe6e4dc, (u) => .8 + .2 * Math.sin(u * 60)); K.surf(6, 14, (u, v) => { const s = v * 2.0; return [-1.24 - .16 * Math.sin(v * 2.4) - Math.max(0, s - .75) * .9, 1.42 - Math.min(s, .62) * .78 - Math.max(0, s - .75) * .02, mix(-.36, .36, u) + .05 * Math.sin(v * 7)]; }, 0xf0eee6);
  return K;
}
function cottage() { // choga-jip
  const K = new Kit(), W = 2.5, D = 1.7, H = 2.15, mud = 0x9a7b56, wd = 0x4e3522;
  K.box(0, .14, 0, 5.8, .30, 4.2, 0x5d6067).box(0, H / 2 + .28, 0, W * 2, H, D * 2, mud); for (const x of [-W, -.85, .85, W]) for (const z of [-D, D]) K.cyl(x, H / 2 + .28, z, .085, .08, H, wd, 8); for (const z of [-D, D]) K.box(0, H + .22, z, W * 2 + .3, .14, .16, wd).box(0, 1.15, z, W * 2, .07, .08, wd); for (const x of [-W, W]) K.box(x, H + .22, 0, .16, .14, D * 2, wd);
  K.box(0, .55, D + .42, 4.4, .09, .85, 0x6d4a30); for (const x of [-2.1, 2.1]) K.cyl(x, 1.30, D + .78, .07, .065, 2.1, wd, 8);
  const roof = (u, v) => { const a = u * TAU, t = v, r = Math.pow(Math.max(0, 1 - Math.pow(t, 2.5)), .52), n = 2.7, c = Math.cos(a), s = Math.sin(a), q = Math.pow(Math.pow(Math.abs(c), n) + Math.pow(Math.abs(s), n), -1 / n); const ed = .05 * Math.sin(a * 37) * (1 - t) + .03 * Math.sin(a * 71 + 1); return [c * q * (3.45 + ed) * r, 2.20 + 1.95 * t + .10 * Math.sin(a * 2 + .6) * (1 - t) - .22 * Math.pow(1 - t, 3), s * q * (2.75 + ed) * r]; };
  const TH = new Kit(); TH.surf(110, 22, roof, 0xa88c58, (u, v) => .62 + .38 * v); K.thatch = TH; K.surf(100, 2, (u, v) => { const o = roof(u, 0); return [o[0] * (1 - v * .24), o[1] - .02 - .10 * v + (v > .4 ? .12 : 0), o[2] * (1 - v * .26)]; }, 0x6b5530, () => .5);
  K.box(2.62, 1.5, -.9, .34, 3.3, .34, 0x77604a); // chimney
  return K;
}

// ------------------------------------------------------------------ pine: bent trunk, flat cloud-like pads
function needleTex() { return tex(canvas(256, 256, (g, w, h) => { const R = rng(4); g.clearRect(0, 0, w, h); g.lineCap = 'round'; for (let i = 0; i < 210; i++) { const a = -Math.PI / 2 + (R() - .5) * 3.5, l = 62 + R() * 58, x = 128 + (R() - .5) * 26, y = 168 + (R() - .5) * 18, b = Math.floor(120 + R() * 135); g.strokeStyle = `rgb(${b},${b},${b})`; g.lineWidth = 1.8 + R() * 1.8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5, y + Math.sin(a) * l * .55, x + Math.cos(a) * l, y + Math.sin(a) * l * .92 + 8); g.stroke(); } }), { data: true }); }
export function pine(seed, H, lean) {
  const R = rng(seed), G = new THREE.Group(), K = new Kit(), tufts = []; const J = (a) => (R() * 2 - 1) * a;
  const limb = (p, d, L, r, lv) => { const pts = [p.clone()], q = p.clone(), dir = d.clone(); const n = lv ? 4 : 7; for (let i = 0; i < n; i++) { dir.x += J(lv ? .30 : .34) + (lv ? 0 : lean * .10); dir.z += J(.28); dir.y += lv ? J(.16) + .02 : .06; dir.normalize(); q.addScaledVector(dir, L / n); pts.push(q.clone()); }
    const c = new THREE.CatmullRomCurve3(pts), seg = lv ? 10 : 26, P = [], I = [], m = 8, C = []; const fr = c.computeFrenetFrames(seg, false); for (let i = 0; i <= seg; i++) { const t = i / seg, o = c.getPoint(t), rr = r * mix(1, lv ? .28 : .40, t) * (lv ? 1 : 1 + .7 * Math.exp(-t * 14)); for (let j = 0; j <= m; j++) { const a = j / m * TAU, k = rr * (1 + .16 * Math.sin(a * 3 + t * 22) + .08 * Math.sin(a * 5 - t * 40)); P.push(o.x + (fr.normals[i].x * Math.cos(a) + fr.binormals[i].x * Math.sin(a)) * k, o.y + (fr.normals[i].y * Math.cos(a) + fr.binormals[i].y * Math.sin(a)) * k, o.z + (fr.normals[i].z * Math.cos(a) + fr.binormals[i].z * Math.sin(a)) * k); const w = .7 + .5 * Math.sin(a * 3 + t * 22); const up = smooth(.25, .8, t + (lv ? .5 : 0)); C.push(mix(.075, .17, up) * w, mix(.058, .072, up) * w, mix(.052, .045, up) * w); } }
    for (let i = 0; i < seg; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j; I.push(a, a + m + 1, a + 1, a + 1, a + m + 1, a + m + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); K.put(g, 0xffffff); return c; };
  const pad = (c, rx, rz, n) => { for (let i = 0; i < n; i++) { const a = R() * TAU, r = Math.sqrt(R()), y = (1 - r * r) * .42 * rx * .55 + J(.09); tufts.push([c.x + Math.cos(a) * r * rx, c.y + y - .06, c.z + Math.sin(a) * r * rz, .42 + R() * .34, r, R(), y]); } };
  const trunk = limb(v3(0, -.5, 0), v3(lean * .35, 1, .05), H, H * .042, 0);
  const NB = 9; for (let i = 0; i < NB; i++) { const t = mix(.40, .97, i / (NB - 1)), p = trunk.getPoint(t), a = i * 2.4 + J(.5), L = H * mix(.40, .20, (t - .4) / .57) * (.85 + R() * .4), d = v3(Math.cos(a), .10 + R() * .12, Math.sin(a) * .85); const b = limb(p, d, L, H * .042 * mix(.42, .24, t), 1); for (const u of [.52, .78, 1.0]) { const o = b.getPoint(u); pad(o.add(v3(J(.2), .14, J(.2))), mix(.75, 1.15, u) * H * .108, mix(.7, 1.0, u) * H * .098, 40); } } pad(trunk.getPoint(1).add(v3(0, .2, 0)), H * .15, H * .13, 80);
  G.add(K.mesh(wood({ k: 'bark' })));
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const A = new Float32Array(tufts.length * 4), B = new Float32Array(tufts.length * 4); tufts.forEach((t, i) => { A.set(t.slice(0, 4), i * 4); B.set([t[4], t[5], t[6], 0], i * 4); }); g.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(B, 4)); g.instanceCount = tufts.length;
  const f = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, alphaToCoverage: true, uniforms: { ...bind(['uSky', 'uMoonDir', 'uMoonCol', 'uHaze', 'uT']), tN: { value: needleTex() } },
    vertexShader: /* glsl */`attribute vec4 iA,iB; uniform float uT; varying vec2 vU; varying vec3 vWP; varying vec3 vK; void main(){ vec3 c=(modelMatrix*vec4(iA.xyz,1.)).xyz; float s=iA.w*length(modelMatrix[0].xyz); vec3 F=normalize(cameraPosition-c); vec3 r=normalize(cross(vec3(0,1,0),F)); vec3 u=normalize(mix(cross(F,r),vec3(0,1,0),.4)); float a=(iB.y-.5)*1.7; vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy; float w=sin(uT*1.3+c.x*.6+c.z*.4)*.03; vWP=c+(r*(q.x+w)+u*q.y)*s; vU=position.xy*.5+.5; vK=vec3(iB.x,iB.y,clamp(iB.z*2.2+.35+position.y*.25,0.,1.)); gl_Position=projectionMatrix*viewMatrix*vec4(vWP,1.); }`,
    fragmentShader: WORLD + HAZE + /* glsl */`uniform sampler2D tN; varying vec2 vU; varying vec3 vWP; varying vec3 vK; void main(){ vec4 t=texture2D(tN,vU); float al=t.a; vec2 dx=dFdx(vU)*256.,dy=dFdy(vU)*256.; float mip=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy)))); al*=1.+mip*.35; al=clamp((al-.42)/max(fwidth(al),.001)+.5,0.,1.); if(al<.02) discard; vec3 V=normalize(cameraPosition-vWP); float back=pow(max(dot(-V,uMoonDir),0.),3.);
      vec3 c=mix(vec3(.0045,.0125,.0135),vec3(.032,.072,.064),t.r*vK.z)*(.7+.6*vK.y); c+=t.r*vK.z*vK.z*vec3(.052,.080,.092)*(.45+1.6*back); gl_FragColor=vec4(applyHaze(c,vWP),al); }` }));
  f.frustumCulled = false; G.add(f); return G;
}

// ------------------------------------------------------------------ the ox
export class Ox {
  constructor() {
    const G = this.root = new THREE.Group(), hide = patch(new THREE.MeshStandardMaterial({ color: 0x744122, roughness: .88, vertexColors: true, side: THREE.DoubleSide }), { key: 'hide', uniforms: { uMoonCol2: U.uMoonCol }, fPars: 'uniform vec3 uMoonCol2;', fColor: 'vec2 hq=vec2(vOP.z*1.3+vOP.y*.5,atan(vOP.x,vOP.y-1.)*.55); float hr=texture2D(uN,hq*vec2(2.4,9.)).g, hb=texture2D(uN,hq*.9+.3).r; diffuseColor.rgb*=(.84+.24*hr)*(.70+.56*hb);', fLight: `{ vec3 Vw=normalize(cameraPosition-vWP), Nw=inverseTransformDirection(normal,viewMatrix); float fz=pow(1.-clamp(dot(Nw,Vw),0.,1.),3.); reflectedLight.directSpecular+=vec3(.20,.24,.30)*fz*pow(max(dot(Nw,uMoonDir)*.5+.5,0.),2.)*.7; }` });
    const horn = patch(new THREE.MeshStandardMaterial({ color: 0xb8a888, roughness: .5, vertexColors: true, side: THREE.DoubleSide }), { key: 'plainv' }), dark = patch(new THREE.MeshStandardMaterial({ color: 0x1c120c, roughness: .7 }), { key: 'plain' }), rope = patch(new THREE.MeshStandardMaterial({ color: 0x6e5a38, roughness: .9 }), { key: 'plain' }), brass = patch(new THREE.MeshStandardMaterial({ color: 0xc9973c, roughness: .35, emissive: 0x140b02 }), { key: 'plain' });
    // +z ahead: z, y centre, half width, half height
    const B = [[-1.02, 1.06, .02, .02], [-.98, 1.05, .17, .20], [-.84, 1.03, .27, .32], [-.55, 1.00, .315, .37], [-.20, .955, .345, .385], [.18, .95, .335, .385], [.50, .99, .295, .40], [.76, 1.04, .235, .37], [.94, 1.10, .180, .30], [1.10, 1.20, .150, .235], [1.26, 1.30, .128, .190], [1.36, 1.35, .10, .14]];
    this.body = new Grid(44, 60, hide, { closed: true, static: true }); this.body.fill((u, v, o) => { const [z, y, w, h] = rows(B, v), a = u * TAU, c = Math.cos(a), s = Math.sin(a); const g2 = (zz, aa, rz, ra) => Math.exp(-Math.pow((z - zz) / rz, 2) - Math.pow((Math.abs(Math.atan2(c, s)) - aa) / ra, 2)), hook = .060 * g2(-.56, .80, .13, .30) + .045 * g2(-.93, .55, .09, .30) - .034 * g2(-.34, 1.05, .15, .42) - .026 * g2(.30, 1.25, .16, .6) + .030 * g2(.58, 1.15, .17, .6) + .018 * Math.max(0, s) * Math.exp(-c * c * 22); const hump = .05 * Math.exp(-Math.pow((z - .55) / .22, 2)) * Math.max(0, s) + hook * s, dew = .11 * Math.exp(-Math.pow((z - .95) / .22, 2)) * Math.max(0, -s) * Math.exp(-c * c * 6); o[0] = Math.sign(c) * Math.pow(Math.abs(c), .85) * (w + hook); o[1] = y + Math.sign(s) * Math.pow(Math.abs(s), .85) * h + hump - dew; o[2] = z; o[3] = mix(.62, 1.05, smooth(-.9, .7, s)); }); G.add(this.body.mesh);
    this.legs = [[-1, -.74, 1], [1, -.66, 1], [-1, .56, 0], [1, .64, 0]].map(([sx, z, hind]) => { // top of each leg stays inside the body, then eases out of the belly
      const L = new Grid(16, 26, hide, { closed: true, static: true }); L.fill((u, v, o) => {
        const a = u * TAU, y = mix(1.02, .0, v), r = pw([[0, .02], [.10, hind ? .125 : .095], [.24, hind ? .150 : .112], [.40, hind ? .100 : .082], [.54, .066], [.61, .071], [.72, .045], [.86, .044], [.90, .058], [1, .066]], v), x = pw([[0, .06], [.16, hind ? .125 : .135], [.34, hind ? .165 : .165], [.50, .185], [1, .190]], v);
        const zz = z + (hind ? -.10 * smooth(.25, .58, v) + .075 * smooth(.58, .82, v) : .02 * smooth(.3, .6, v)), cl = v > .90 ? .010 * Math.max(0, Math.sin(a)) : 0;
        o[0] = sx * x + Math.cos(a) * r * .80; o[1] = y; o[2] = zz + Math.sin(a) * r * (v < .5 ? (hind ? 1.30 : 1.12) : 1.05) + cl; o[3] = v > .895 ? .22 : mix(.98, .66, smooth(.2, .9, v)); });
      G.add(L.mesh); return L; });
    const H = this.head = new THREE.Group(); H.position.set(0, 1.42, 1.30); G.add(H);
    const hd = new Grid(24, 22, hide, { closed: true, static: true }), HR = [[-.10, .03, .05, .05], [-.06, .03, .115, .115], [.03, .035, .125, .125], [.13, .02, .110, .118], [.24, -.015, .088, .100], [.35, -.05, .080, .086], [.42, -.066, .083, .080], [.47, -.072, .066, .060], [.485, -.074, .01, .01]]; hd.fill((u, v, o) => { const [z, y, w, h] = rows(HR, v), a = u * TAU; o[0] = Math.cos(a) * w; o[1] = y + Math.sin(a) * h; o[2] = z; o[3] = z > .40 ? .62 : 1; }); H.add(hd.mesh);
    for (const s of [-1, 1]) { const h = new Grid(9, 14, horn, { closed: true, static: true }); h.fill((u, v, o) => { const a = u * TAU, r = .030 * (1 - v * .93), t = v * 1.35; const cx = s * (.085 + .19 * Math.sin(t)), cy = .125 + .20 * (1 - Math.cos(t)) * .9, cz = -.02 + .10 * v; o[0] = cx + Math.cos(a) * r * Math.cos(t) * s; o[1] = cy + Math.cos(a) * -r * Math.sin(t) * 1; o[2] = cz + Math.sin(a) * r; o[3] = mix(1, .35, smooth(.6, 1, v)); }); H.add(h.mesh);
      const e = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), hide); e.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(e.geometry.attributes.position.count * 3).fill(.9), 3)); e.scale.set(.115, .045, .022); e.position.set(s * .19, .055, -.045); e.rotation.set(.3, s * .35, s * -.22); H.add(e); (this.ears = this.ears || []).push(e); const y = new THREE.Mesh(new THREE.SphereGeometry(.019, 10, 8), dark); y.position.set(s * .101, .055, .125); H.add(y); }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.036, .005, 6, 18), rope); ring.position.set(0, -.125, .455); ring.rotation.y = 0; H.add(ring); for (const [y, r, z] of [[-.028, .092, .285]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, .0065, 6, 22), rope); t.position.set(0, y, z); H.add(t); }
    const col = new THREE.Mesh(new THREE.TorusGeometry(1, .045, 6, 30), rope); col.scale.set(.172, .262, .2); col.position.set(0, 1.185, 1.05); col.rotation.x = -.62; G.add(col); this.bell = new THREE.Mesh(new THREE.CylinderGeometry(.026, .046, .075, 12), brass); this.bell.position.set(0, .905, 1.185); G.add(this.bell); this.tail = new Grid(7, 18, hide, { closed: true }); G.add(this.tail.mesh);
    G.traverse(m => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false; } });
  }
  update(T, look) { const h = this.head; h.rotation.set(.32 - .20 * look + .03 * n1(T * .7 + 3), .20 * n1(T * .35 + 60) + .05, .03 * n1(T * .4)); this.ears.forEach((e, i) => { e.rotation.x = .3 + .35 * Math.max(0, n1(T * 1.7 + i * 40) - .3); }); this.bell.rotation.z = .12 * Math.sin(T * 3.1); const s0 = Math.sin(T * 1.25), s1 = Math.sin(T * 2.2 + 1);
    this.tail.fill((u, v, o) => { const a = u * TAU, r = v < .72 ? mix(.026, .013, v / .72) : pw([[.72, .013], [.84, .040], [.94, .034], [1, .004]], v), sw = (.10 * s0 + .05 * s1) * v * v * 2.2; o[0] = sw + Math.cos(a) * r; o[1] = 1.27 - .88 * v + .05 * Math.sin(v * 3.14); o[2] = -.985 - .085 * Math.sin(Math.min(1, v * 2.2) * 1.57) + .03 * v + Math.sin(a) * r; o[3] = v > .74 ? .30 : .9; }); }
}

export function makeBanks() {
  const left = new THREE.Group(), right = new THREE.Group(), group = new THREE.Group(), turf = [grass(-1, 15000, 5), grass(1, 15000, 6)]; group.add(left, right);
  left.add(groundMesh(-1), columns(-1, 91), turf[0]); right.add(groundMesh(1), columns(1, 92), turf[1]);
  const tree = (side, seed, h, lean, x, z) => { const t = pine(seed, h, lean); t.position.set(x, bankH(side, x, z) - .1, z); (side < 0 ? left : right).add(t); };
  tree(-1, 21, 9.2, .9, -25.6, -4.6); tree(-1, 77, 6.2, -.4, -37.5, -1.5); tree(1, 45, 7.0, -.8, 37.6, -9.5); tree(1, 63, 5.0, .6, 26.4, -11.5);

  // the weaver's pavilion, a lamp over her loom
  const pv = new THREE.Group(), lampR = new THREE.Vector4(31.6, 0, -5.2, 3.9); pv.add(pavilion().mesh(wood({ k: 'pav', lamp: lampR })));
  pv.position.set(31.6, Math.max(3.1, bankH(1, 31.6, -5.2) - .35), -5.2); pv.rotation.y = .22; lampR.y = pv.position.y + 2.65; right.add(pv);

  // the herdsman's house: thatch combed down and tied with a net of straw rope
  const THATCH = `{ float s=texture2D(uN,vec2(vUvC.x*34.,vUvC.y*.9)).r*.6+texture2D(uN,vec2(vUvC.x*90.,vUvC.y*2.1+.3)).g*.5; diffuseColor.rgb*=.30+1.25*s*s*1.6;
    vec2 rp=abs(fract(vec2(vUvC.x*18.+vUvC.y*1.2,vUvC.y*5.))-.5); float rk=1.-smoothstep(.0,.045,min(.5-rp.x,.5-rp.y)*.9); diffuseColor.rgb*=1.-.45*rk; diffuseColor.rgb*=mix(.55,1.,smoothstep(0.,.10,vUvC.y)); }`;
  const ct = new THREE.Group(), lampL = new THREE.Vector4(), kit = cottage(); ct.add(kit.mesh(wood({ k: 'pav', lamp: lampL })), kit.thatch.mesh(wood({ k: 'thatch', lamp: lampL, col: THATCH })));
  const pane = (w, h, k, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glow(0xffa04a, k)); m.position.set(x, y, z); m.rotation.y = ry; ct.add(m); };
  pane(1.25, 1.62, 1.9, 0, 1.42, 1.80); pane(.80, .72, 1.6, -1.68, 1.62, 1.80); pane(.80, .72, 1.6, 2.59, 1.62, .55, Math.PI / 2);
  ct.position.set(-31.8, Math.max(3.1, bankH(-1, -31.8, -7.2) - .25), -7.2); ct.rotation.y = .62; left.add(ct); { const d = v3(.3, 1.5, 3.0).applyAxisAngle(v3(0, 1, 0), .62).add(ct.position); lampL.set(d.x, d.y, d.z, 2.6); }

  const ox = new Ox(); ox.root.position.set(-25.9, bankH(-1, -25.9, 5.3), 5.45); ox.root.rotation.y = Math.PI / 2 + .86; ox.root.scale.setScalar(1.05); left.add(ox.root);
  return { group, left, right, ox, grass: turf };
}
