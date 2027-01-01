// Magpies and crows. ~2200 birds, every pose a pure function of film time, three LODs per species.
import * as THREE from 'three';
import { bind } from './core.js';
import { WORLD, HAZE } from './glsl.js';
import { B_L, deckY, deckSlope, rng, clamp, mix, smooth, smoother, lin, n1, easeOut } from './world.js';

// ---------------------------------------------------------------- geometry (metres, +Z forward, +Y up)
const SPEC = {
  magpie: {
    body: [[.176, -.006, .0012, .0012], [.158, -.002, .0055, .0065], [.141, .002, .0105, .0125], [.129, .007, .0205, .0215], [.110, .011, .0265, .0275], [.088, .009, .0275, .0285], [.066, .004, .031, .033], [.036, -.004, .042, .044], [.002, -.010, .047, .047], [-.034, -.010, .043, .042], [-.070, -.002, .028, .027], [-.104, .004, .013, .011]],
    root: [.030, .020, .034], wrist: .145, tip: .285, lead: .064, chord: .108, prim: 8, primLen: .150,
    tail: { z: -.088, len: .245, w: .040, n: 7, fan: .050, grad: .58 },
  },
  crow: {
    body: [[.214, -.008, .0012, .0012], [.192, -.002, .0085, .010], [.165, .004, .0150, .0185], [.148, .009, .0250, .0265], [.126, .013, .0315, .0325], [.102, .010, .0325, .0335], [.076, .004, .037, .039], [.042, -.005, .050, .052], [.002, -.012, .055, .056], [-.042, -.012, .050, .049], [-.086, -.003, .032, .030], [-.124, .004, .016, .013]],
    root: [.034, .022, .040], wrist: .205, tip: .425, lead: .080, chord: .150, prim: 8, primLen: .225,
    tail: { z: -.108, len: .165, w: .050, n: 7, fan: .100, grad: .20 },
  },
};
const BLACK = [.010, .011, .014], WHITE = [.86, .88, .86], BILL = [.012, .012, .013];

function birdGeo(kind, lod) {
  const S = SPEC[kind], mag = kind === 'magpie';
  const P = [], N = [], C = [], W = [], I = []; // C.a = iridescence, W = side, outer, uvAcross, uvAlong
  const v = (p, n, c, ir, w) => { P.push(...p); N.push(...n); C.push(c[0], c[1], c[2], ir); W.push(...w); return P.length / 3 - 1; };
  // body
  const seg = [12, 7, 5][lod]; let rings = S.body;
  if (lod === 1) rings = rings.filter((_, i) => [0, 2, 4, 6, 8, 10, 11].includes(i)); if (lod === 2) rings = rings.filter((_, i) => [0, 4, 8, 11].includes(i));
  const base = P.length / 3;
  rings.forEach(([z, cy, rx, ry], i) => {
    const a = rings[Math.max(0, i - 1)], b = rings[Math.min(rings.length - 1, i + 1)], sl = -((b[2] - a[2]) / ((b[0] - a[0]) || 1));
    for (let j = 0; j < seg; j++) {
      const t = j / seg * Math.PI * 2, cx = Math.sin(t), sy = Math.cos(t); const n = new THREE.Vector3(cx, sy, -sl * -1).normalize();
      let c = z > (mag ? .139 : .163) ? BILL : BLACK, ir = z > (mag ? .139 : .163) ? .0 : .35;
      if (mag && sy < -.05 && z < .034 && z > -.075) { c = WHITE; ir = 0; }
      v([cx * rx, cy + sy * ry, z], [n.x, n.y, n.z], c, ir, [0, 0, 0, 0]);
    }
  });
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < seg; j++) { const a = base + i * seg + j, b = base + i * seg + (j + 1) % seg; I.push(a, b, a + seg, a + seg, b, b + seg); }
  // eyes catch the light
  if (lod === 0) for (const s of [-1, 1]) { const e = S.body[4], x = s * e[2] * .86, y = e[1] + e[3] * .30, z = e[0] + .010, r = mag ? .0042 : .005; const o = P.length / 3;
    v([x + s * r, y, z], [s, .3, .3], [.05, .05, .05], 2.0, [0, 0, 0, 0]); for (let k = 0; k < 6; k++) { const t = k / 6 * 6.283; v([x, y + Math.cos(t) * r, z + Math.sin(t) * r], [s, .3, .3], [.02, .02, .02], 2.0, [0, 0, 0, 0]); } for (let k = 0; k < 6; k++) I.push(o, o + 1 + k, o + 1 + (k + 1) % 6); }
  // tail: long graduated feathers for the magpie, a short fan for the crow
  { const T = S.tail, n = lod === 0 ? T.n : lod === 1 ? 5 : 1;
    for (let k = 0; k < n; k++) { const f = n === 1 ? 0 : k / (n - 1) * 2 - 1, L = T.len * (1 - T.grad * Math.abs(f) * (n > 1 ? 1 : 0)), w = n === 1 ? T.w * 1.9 : T.w * (T.n / n) * .5;
      const steps = lod === 0 ? 4 : 1; let pa = -1, pb = -1;
      for (let i = 0; i <= steps; i++) { const t = i / steps, ww = w * (t > .99 ? .42 : mix(.55, 1, Math.min(1, t * 1.6))), x = f * T.fan * t, z = T.z - L * t, y = .002 - Math.abs(f) * .010 - .012 * t * t + (k % 2) * .0012;
        const a = v([x - ww, y, z], [-.15 + f * .3, 1, 0], BLACK, .95, [0, f * t, -1, t]), b = v([x + ww, y, z], [.15 + f * .3, 1, 0], BLACK, .95, [0, f * t, 1, t]);
        if (i) I.push(pa, a, pb, pb, a, b); pa = a; pb = b; } } }
  // wings
  for (const s of [-1, 1]) {
    const [rx, ry, rz] = S.root, wr = S.wrist, nx = [6, 3, 1][lod], nz = [4, 2, 1][lod];
    const lead = (x) => rz + (S.lead - rz) * Math.sin(clamp((x - rx) / (wr - rx)) * 1.57) + .008, trail = (x) => lead(x) - S.chord * mix(1.06, .92, clamp((x - rx) / (wr - rx)));
    const o = P.length / 3;
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
      const u = i / nx, w = j / nz, x = mix(rx * .55, wr, u), z = mix(lead(x), trail(x) - (lod === 0 ? .010 * (i % 2) : 0) * (j === nz ? 1 : 0), w), y = ry + .016 * Math.sin(Math.PI * Math.min(1, w * 1.15 + .08)) * (1 - .4 * u) - .010 * w;
      const cd = Math.cos(Math.PI * Math.min(1, w * 1.15 + .08)) * .45; let c = BLACK, ir = .75;
      if (mag && u < .50 && w < .62) { c = WHITE; ir = 0; } // white scapulars
      v([s * x, y, z], [0, 1, cd], c, ir, [s, 0, u * nx * 1.0, w]);
    }
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = o + i * (nz + 1) + j, b = a + nz + 1; s > 0 ? I.push(a, a + 1, b, b, a + 1, b + 1) : I.push(a, b, a + 1, a + 1, b, b + 1); }
    // primaries: separate fingers
    const n = lod === 0 ? S.prim : lod === 1 ? 5 : 1, zw = lead(wr);
    for (let k = 0; k < n; k++) { const f = n === 1 ? .42 : k / (n - 1), al = mix(.08, -.88, f), L = S.primLen * mix(1.0, .74, f * f), wd = (n === 1 ? S.chord * .40 : S.chord * .140 * Math.pow(8 / n, .85));
      const bx = wr - .012 - f * .020, bz = zw - .010 - f * S.chord * .58, dx = Math.cos(al), dz = Math.sin(al), qx = -dz, qz = dx; const steps = lod === 0 ? 5 : lod === 1 ? 2 : 1; let pa = -1, pb = -1;
      for (let i = 0; i <= steps; i++) { const t = i / steps, w2 = wd * (t > .99 ? .42 : mix(.80, 1, Math.min(1, t * 2.2)) * mix(1, .84, t)), x = bx + dx * L * t, z = bz + dz * L * t, y = ry - .004 + .010 * t * t - f * .0015;
        let c = BLACK, ir = .85; if (mag && t > .10 && t < .84) { c = [WHITE[0] * .92, WHITE[1] * .92, WHITE[2] * .92]; ir = 0; }
        const lc = mag ? BLACK : c, li = mag ? .8 : ir; // dark outer web, white inner web
        const a = v([s * (x + qx * w2), y + .001, z + qz * w2], [0, 1, .12], lod === 0 ? lc : c, lod === 0 ? li : ir, [s, 1, -1, t]), b = v([s * (x - qx * w2), y - .001, z - qz * w2], [0, 1, -.12], c, ir, [s, 1, 1, t]);
        if (i) s > 0 ? I.push(pa, pb, a, a, pb, b) : I.push(pa, a, pb, pb, a, b); pa = a; pb = b; } }
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('aC', new THREE.Float32BufferAttribute(C, 4)); g.setAttribute('aW', new THREE.Float32BufferAttribute(W, 4)); g.setIndex(I);
  g.userData = { root: S.root, wrist: S.wrist, tris: I.length / 3 };
  return g;
}

const VERT = /* glsl */`
attribute vec4 aC,aW,iP,iQ,iA,iB; uniform vec3 uRoot; uniform float uWrist;
varying vec3 vN,vWP,vFw,vUpw,vLp; varying vec4 vC; varying vec4 vF; varying vec2 vB;
vec3 qr(vec4 q,vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
void main(){
  vec3 p=position,n=normal; float s=aW.x; vF=aW; vLp=position; 
  if(abs(s)>.5){
    float f=iA.z, x=abs(p.x);
    // folding: span slides back along the flank
    float over=max(x-uRoot.x,0.); 
    float a1=iA.x*(1.-f), a2=iA.y*(1.-f);
    vec2 r=vec2(uRoot.x,uRoot.y); vec2 q=vec2(x,p.y)-r; float c1=cos(a1),s1=sin(a1);
    vec2 inner=r+vec2(c1*q.x-s1*q.y,s1*q.x+c1*q.y);
    vec2 wr=vec2(uWrist,uRoot.y)-r; vec2 wp=r+vec2(c1*wr.x-s1*wr.y,s1*wr.x+c1*wr.y); vec2 qo=vec2(x,p.y)-vec2(uWrist,uRoot.y); float a=a1+a2,co=cos(a),so=sin(a);
    vec2 outer=wp+vec2(co*qo.x-so*qo.y,so*qo.x+co*qo.y);
    float k=smoothstep(uWrist-.03,uWrist+.02,x); vec2 xy=mix(inner,outer,k); float an=mix(a1,a,k);
    n=vec3((-sin(an)*n.y)*s,cos(an)*n.y,n.z);
    vec3 op=vec3(xy.x*s,xy.y,p.z);
    // folded pose hugs the body
    float lat=uRoot.x+.017-over*.055; vec3 fp=vec3(s*lat*(1.-.10*aW.w),uRoot.y+.010-aW.w*.034*(1.-aW.y)-over*.05,p.z*.62-over*.74-.004);
    vec3 fn=normalize(vec3(s*.85,.55,0.));
    p=mix(op,fp,f); n=normalize(mix(n,fn,f));
  } else if(abs(aW.y)>0.) { p.x+=aW.y*iA.w*.065; }
  p*=iP.w; vec3 w=qr(iQ,p)+iP.xyz; vN=qr(iQ,n); vFw=qr(iQ,vec3(0,0,1)); vUpw=qr(iQ,vec3(0,1,0)); vWP=w; vC=aC; vB=iB.xy;
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
}`;
const FRAG = WORLD + HAZE + /* glsl */`
varying vec3 vN,vWP,vFw,vUpw,vLp; varying vec4 vC; varying vec4 vF; varying vec2 vB; uniform sampler2D uN; uniform float uT,uLantOn,uGather; uniform vec4 uLamp,uFeet[2];
void main(){
  vec3 V=normalize(cameraPosition-vWP); vec3 N=normalize(vN); bool thin=abs(vF.x)+abs(vF.y)>0.; 
  if(thin&&dot(N,V)<0.) N=-N;
  vec3 alb=vC.rgb; float ir=min(vC.a,1.); float px=length(fwidth(vWP));
  // each feather is a shallow vane: tilt the normal across it, darken its overlap and shaft
  if(thin){ float fz=vF.y>.5||abs(vF.x)<.5?vF.z:fract(vF.z)*2.-1.; float near=(1.-smoothstep(.004,.02,px));
    bool pr=vF.y>.5||abs(vF.x)<.5; N=normalize(N+(pr?vFw:cross(vUpw,vFw)*vF.x)*fz*mix(.08,pr?.25:.18,near)); float sh=(1.-smoothstep(.0,.20,abs(fz))); float ov=smoothstep(.70,1.,abs(fz));
    float barb=.5+.5*sin(vF.w*150.+abs(fz)*34.); alb*=mix(1.,mix(.86,1.10,barb)*(1.-.45*ov)*(1.-.30*sh),near); }
  else { float a=atan(vLp.x,vLp.y), z=vLp.z*46.; float row=floor(z); vec2 c=vec2(fract(a*5.1+row*.5)-.5,fract(z)); float sc=(1.-smoothstep(.20,.62,length(vec2(c.x*1.1,c.y-.15)))); float nr=(1.-smoothstep(.0012,.0045,px)); 
    alb*=mix(1.,.72+.50*sc,nr); N=normalize(N+vFw*(.5-c.y)*.20*nr+vec3(c.x)*.05*nr); ir*=mix(1.,.75+.5*sc,nr); }
  float ao=vB.y; vec3 L=uMoonDir; float nl=dot(N,L), nv=clamp(dot(N,V),0.,1.); float wrap=max((nl+.18)/1.18,0.);
  // sky above, luminous river below
  vec3 col=alb*mix(vec3(.034,.080,.118),vec3(.024,.044,.088),N.y*.5+.5)*ao*1.5;
  col+=alb*uMoonCol*wrap*1.55*mix(.30,1.,ao);
  if(thin) col+=alb*uMoonCol*max(-nl,0.)*.34*ao;                                                   // light through the wing
  vec3 H=normalize(L+V); float nh=max(dot(N,H),0.); float fres=pow(1.-nv,5.);
  vec3 irc=mix(vec3(.05,.36,.44),vec3(.20,.17,.62),smoothstep(.25,.85,nv+.25*N.x));
  col+=uMoonCol*pow(nh,34.)*(.14+.42*ir)*mix(.25,1.,ao);
  col+=irc*ir*(.085*pow(nh,7.)+.006)*ao;
  col+=vec3(.10,.17,.25)*fres*(thin?.16:.75)*ao;                                                     // thin rim against the lit river
  // paper lanterns along the bridge
  float li=clamp(floor(vWP.x/5.4+4.),0.,7.); 
  for(int k=-1;k<=1;k++){ float i=clamp(li+float(k),0.,7.); float lx=(i-3.5)*5.4; float on=smoothstep(abs(lx)-2.,abs(lx)+1.,uLantOn*24.); vec3 d=vec3(lx,deckY(lx)+1.72,mod(i,2.)<.5?1.5:-1.5)-vWP; float r2=dot(d,d); d/=sqrt(r2);
    float w=(k==0?1.:.5); col+=(alb*max(dot(N,d)*.7+.3,0.)+.05*pow(max(dot(N,normalize(d+V)),0.),24.))*vec3(1.,.44,.15)*on*w*2.3/(1.+r2*.9); }
  { vec3 d=uLamp.xyz-vWP; float r2=dot(d,d); d/=sqrt(r2); col+=(alb*max(dot(N,d)*.7+.3,0.)+.06*pow(max(dot(N,normalize(d+V)),0.),24.))*vec3(1.,.46,.17)*uLamp.w*2.6/(1.+r2*.9); }
  // contact shade under the two of them
  for(int i=0;i<2;i++){ vec3 d=vWP-uFeet[i].xyz; float s=exp(-dot(d.xz,d.xz)/(uFeet[i].w*uFeet[i].w))*(1.-smoothstep(-.05,.3,d.y)); col*=1.-.78*s; }
  col+=alb*uGather*vec3(.25,.42,.55)*.35*ao;
  gl_FragColor=vec4(capLum(applyHaze(col,vWP)),1.);
}`;

// ---------------------------------------------------------------- choreography
export const T_BUILD0 = 5.0, T_BUILD1 = 9.35;
export const WIPE = 0.0; // loop point: wings cross the lens around T = 0 (mod 20)
export const N_LANT = 8, lantX = (i) => (i - 3.5) * 5.4;

const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M4 = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
function basisQuat(fwd, up, q) { Z.copy(fwd).normalize(); X.crossVectors(up, Z).normalize(); Y.crossVectors(Z, X); M4.makeBasis(X, Y, Z); return q.setFromRotationMatrix(M4); }

// flight trunks: long approaches that run onto the arch and along it to the open end
function trunk(points) {
  const c = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), false, 'centripetal'), n = 260, pts = c.getPoints(n);
  const deck = []; for (let i = 0; i <= 120; i++) { const x = B_L * (1 - i / 120); deck.push(new THREE.Vector3(x, deckY(x) + .30, 0)); }
  const all = pts.concat(deck.slice(1)), s = [0]; for (let i = 1; i < all.length; i++) s.push(s[i - 1] + all[i].distanceTo(all[i - 1]));
  return { all, s, len: s[s.length - 1], deck0: s[n] };
}
const END = [[33, 10.2, .6], [26.5, 6.6, -.4], [B_L, deckY(B_L) + .3, 0]];
const TRUNKS = [
  trunk([[210, 78, -330], [150, 58, -215], [100, 40, -120], [66, 25, -58], [44, 14, -14], ...END]),
  trunk([[150, 78, 170], [104, 54, 118], [72, 34, 72], [50, 19, 34], [40, 12, 12], ...END]),
];
function onTrunk(tr, d, out) { // d metres along the trunk, extrapolated before the start
  const { all, s } = tr; if (d <= 0) { out.copy(all[0]).addScaledVector(X.copy(all[1]).sub(all[0]).normalize(), d); return out; }
  let a = 0, b = s.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (s[m] <= d) a = m; else b = m; }
  return out.copy(all[a]).lerp(all[b], clamp((d - s[a]) / (s[b] - s[a] || 1)));
}

const LODS = 3, MAXI = [520, 1300, 2600];
export class Flock {
  constructor() {
    this.group = new THREE.Group(); this.birds = []; const R = this.R = rng(2024);
    const uni = { ...bind(['uSky', 'uMoonDir', 'uMoonCol', 'uHaze', 'uN', 'uT', 'uLantOn', 'uGather']), uLamp: { value: new THREE.Vector4() }, uFeet: { value: [new THREE.Vector4(0, -99, 0, 1), new THREE.Vector4(0, -99, 0, 1)] } };
    this.uni = uni; this.sets = [];
    for (const kind of ['magpie', 'crow']) for (let l = 0; l < LODS; l++) {
      const g = birdGeo(kind, l), mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, uniforms: { ...uni, uRoot: { value: new THREE.Vector3(...g.userData.root) }, uWrist: { value: g.userData.wrist } } });
      const set = { kind, l, n: 0, max: MAXI[l], g, tris: g.userData.tris };
      for (const k of ['iP', 'iQ', 'iA', 'iB']) { const a = new THREE.InstancedBufferAttribute(new Float32Array(MAXI[l] * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); set[k] = a.array; }
      const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 0; set.mesh = m; this.group.add(m); this.sets.push(set);
    }
    this.make();
  }
  make() {
    const R = this.R, B = this.birds, J = (a) => (R() * 2 - 1) * a;
    const arc = []; { let x = B_L, s = 0; arc.push([x, 0]); while (x > 0) { const x2 = x - .02; s += Math.hypot(.02, deckY(x2) - deckY(x)); x = x2; arc.push([x, s]); } }
    const S = arc[arc.length - 1][1], xAt = (s) => { s = clamp(s, 0, S); let i = Math.min(arc.length - 1, Math.floor(s / S * (arc.length - 1))); while (i > 0 && arc[i][1] > s) i--; while (i < arc.length - 1 && arc[i][1] < s) i++; return Math.max(0, arc[i][0]); };
    const slot = (side, s, o) => {
      const x = xAt(s), far = 1 - x / B_L, b = { side, x: x * side, crow: R() < .47, seed: R() * 1000, tr: R() < .56 ? 0 : 1, ...o };
      b.tl = T_BUILD0 + Math.pow(far, .86) * (T_BUILD1 - T_BUILD0) + R() * .30 + (o.late || 0); b.v = 13.5 + R() * 3; b.off = [J(1), J(1), R() * 6.283]; b.f = b.crow ? 3.0 + R() * .7 : 4.2 + R() * 1.1; b.sc = (b.crow ? 1.12 : 1.26) * (.94 + R() * .12); B.push(b);
    };
    for (const side of [1, -1]) {
      for (let s = 0, r = 0; s < S; s += .30, r++) for (let c = -2; c <= 2; c++) slot(side, s + J(.13), { kind: 'top', z: c * .60 + (r % 2 ? .30 : 0) - .15 + J(.13), dy: -.055 + J(.016), yaw: J(.42), pit: J(.09), rol: J(.12) });
      for (let s = .15; s < S; s += .40) for (let c = -1.5; c <= 1.5; c++) slot(side, s + J(.08), { kind: 'mid', z: c * .74 + J(.10), dy: -.22 + J(.03), yaw: J(.6), pit: J(.12), rol: J(.16) });
      for (let s = .1; s < S; s += .46) for (let c = -1.5; c <= 1.5; c++) slot(side, s + J(.1), { kind: 'under', z: c * .78 + J(.14), dy: -.50 + J(.12), yaw: J(.8), pit: .10 + J(.12), rol: J(.14), late: .1 });
      for (let s = .1; s < S; s += .38) for (const e of [-1, 1]) slot(side, s + J(.08), { kind: 'fringe', z: e * (1.62 + J(.10)), dy: -.20 + J(.13), yaw: -e * side * (.34 + J(.42)), pit: J(.12), rol: J(.12), late: .15 });
      for (let s = .3; s < S; s += .58) for (const e of [-1, 1]) if (R() < .80) slot(side, s + J(.18), { kind: 'rail', z: e * (1.46 + J(.05)), dy: .075, yaw: (R() < .55 ? e : -e) * side * (.45 + R() * .95), pit: -.42 - R() * .18, rol: 0, late: .5 + R() * 1.2 });
    }
    // free company around the bridge
    for (let i = 0; i < 230; i++) B.push({ kind: 'free', crow: R() < .5, seed: R() * 1000, side: R() < .5 ? 1 : -1, f: 3 + R() * 1.6, sc: 1.05 + R() * .25, r: 9 + 34 * Math.pow(R(), 1.2), h: 3 + R() * 17, ph: R() * 6.283, w: (.16 + .10 * R()) * (R() < .82 ? 1 : -1), ez: .55 + .5 * R(), cz: -10 + J(9), cx: J(10) });
    // wings across the lens at the loop point
    for (let i = 0; i < 84; i++) { const an = Math.PI / 2 + J(.95); B.push({ kind: 'wipe', crow: R() < .70, seed: R() * 1000, f: 3.0 + R(), sc: 1.2 + R() * .3, a: J(1), b: J(1), c: J(1), at: J(.30) + J(.16), v: 6.0 + R() * 3.5, dist: .85 + 2.3 * Math.pow(R(), 1.2), dx: Math.cos(an), dy: Math.sin(an), cx: J(.52), cy: J(.20) }); }
    // lantern bearers
    for (let i = 0; i < N_LANT; i++) B.push({ kind: 'lant', i, crow: false, seed: R() * 1000, f: 4.4, sc: 1.35 });
    this.p = new THREE.Vector3(); this.pp = new THREE.Vector3(); this.q = new THREE.Quaternion(); this.an = [0, 0, 0, 0]; this.fwd = new THREE.Vector3(); this.t = new THREE.Vector3();
  }
  static lantern(i, T, on, out) { // hanging point carried by bearer i
    const x = lantX(i), sg = Math.sign(x), a = clamp((on * 24 - Math.abs(x) + 2) / 3), k = smoother(0, 1, a);
    out.set(x + sg * (1 - k) * 9 + Math.sin(T * .9 + i * 2) * .10, deckY(x) + 1.72 + (1 - k) * 7 + Math.sin(T * 1.7 + i * 1.3) * .08, (i % 2 === 0 ? 1.5 : -1.5) * (1 + (1 - k) * 3) + Math.cos(T * .8 + i) * .08); return k;
  }
  clearLens(o, see) { // keep the line from the lens to the subject open: birds part around it
    if (!see) return o; const d = X.copy(see.q).sub(see.p), L = d.length(); d.multiplyScalar(1 / L); const w = Y.copy(o).sub(see.p), s = w.dot(d); if (s < -.6 || s > L + 1.2) return o;
    const R = (see.r + (see.cone || 0) * Math.max(0, s)) * smooth(-.6, .2, s) * smooth(L + 1.2, L + .2, s); w.addScaledVector(d, -s); const l = w.length() || .01; return o.addScaledVector(w, (Math.sqrt(l * l + R * R) - l) / l);
  }
  flight(b, T, out) { // position on approach, tau seconds before touching down
    const tau = b.tl - T, d = b.v * (tau - .38 * (1 - Math.exp(-tau / .38))), tr = TRUNKS[b.tr], sl = tr.deck0 + b.sArc; onTrunk(tr, sl - d, out);
    const r = smooth(.0, 26, d), rr = r * (d > 60 ? mix(4.6, 8.5, lin(60, 150, d)) : 4.6), an = b.off[2] + d * .10 + Math.sin(T * .6 + b.seed) * .5; const m = .35 + .65 * Math.sqrt(Math.abs(b.off[0]));
    const oy = Math.cos(an) * rr * m * .72 + n1(T * .5 + b.seed) * 1.1 * r, oz = Math.sin(an) * rr * m + n1(T * .45 + b.seed + 90) * 1.3 * r, ox = b.off[1] * 3.2 * r;
    const near = 1 - smooth(0, 5.5, d), lift = b.kind === 'under' || b.kind === 'mid' ? -.7 : .75;
    out.x += ox; out.z += oz + b.z * near; out.y += oy + (b.dy - .30) * near + lift * Math.sin(Math.PI * clamp(d / 5.5)) * .8; if (d > 5.5 && out.y < deckY(out.x) + .7 && Math.abs(out.z) < 2.2 && out.x < B_L) out.y += (deckY(out.x) + .7 - out.y) * smooth(5.5, 9, d) * (oy > -.4 ? 1 : 0);
    { const ex = out.x - 24.4, ez = out.z - (b.side > 0 ? 1.75 : 1.35), r2 = ex * ex + ez * ez; if (r2 < 1.7 && out.y < 5.9) { const q = Math.sqrt(r2) || .01, k = (1.3 - q) * smooth(5.9, 5.2, out.y); out.x += ex / q * k; out.z += ez / q * k; } } // nobody flies through them
    out.x *= b.side; return tau;
  }
  pose(b, T, S) {
    const p = this.p, q = this.q, an = this.an, w = T * b.f * 6.283 + b.seed;
    let ao = 1, glow = 0;
    if (b.x !== undefined) {
      if (b.sArc === undefined) { const tr = TRUNKS[b.tr]; let i = tr.all.length - 1; while (i > 0 && tr.all[i].x < Math.abs(b.x)) i--; b.sArc = tr.s[i] - tr.deck0; }
      if (T < b.tl) {
        const tau = this.flight(b, T, p); this.clearLens(p, S.see); this.pp.copy(p); this.flight(b, T + .04, this.t); this.clearLens(this.t, S.see); this.fwd.copy(this.t).sub(p); const sp = this.fwd.length() / .04; if (sp < .4) this.fwd.set(-b.side, -.1, 0);
        const L = smooth(.9, 0, tau); basisQuat(this.fwd, UP, q);
        // banking from the turn, flare before landing
        const yawN = n1(T * .7 + b.seed) * .5; Q1.setFromAxisAngle(Z.set(0, 0, 1), yawN * (1 - L)); q.multiply(Q1); Q1.setFromAxisAngle(Z.set(1, 0, 0), -.75 * Math.sin(Math.PI * L) * .8); q.multiply(Q1);
        if (L > .55) { this.rest(b, T, Q0); q.slerp(Q0, smooth(.55, 1, L)); }
        const gl = smooth(.15, .5, n1(T * .8 + b.seed * 3.1)) * (1 - L) * (b.crow ? .8 : .55), A = mix(.80, .16, gl) + L * .25, ph = T * b.f * 6.283 * (1 + L * .15) + b.seed;
        an[0] = Math.sin(ph) * A + .10 + gl * .10; an[1] = -Math.cos(ph) * A * .55 - .10; an[2] = 0; an[3] = .3 + L * 1.4;
        if (b.kind === 'rail') an[2] = smooth(.75, 1, L);
      } else {
        const x = b.x, age = T - b.tl; this.rest(b, T, q); const settle = Math.exp(-age * 3.2);
        let dip = 0, fl = 0; if (S.feet) for (const f of S.feet) { const dx = x - f.x, dz = b.z - f.z, r2 = dx * dx + dz * dz; if (r2 < .8) { const k = Math.exp(-r2 / .10); dip += k * f.press * .055; fl += Math.exp(-r2 / .30) * f.press; } }
        p.set(x, deckY(x) + b.dy - dip - settle * .05 * Math.cos(age * 14) + (b.kind === 'rail' ? 0 : .012 * Math.sin(T * 2.1 + b.seed)), b.z);
        // a soft wave of wings runs out from the couple at the meeting
        const gw = S.wave > 0 ? Math.exp(-Math.pow((Math.abs(x) - S.wave) / 1.6, 2)) : 0;
        if (b.kind === 'top') { const fr = .5 + .5 * n1(T * 1.1 + b.seed * 2); an[0] = -.05 + Math.sin(w * .55) * (.035 + .10 * fr * fr + fl * .28 + settle * .4 + gw * .35); an[1] = .02 + Math.cos(w * .55) * (.03 + .05 * fr + gw * .2); an[2] = .10 * (1 - fr * .5) * (1 - gw); an[3] = .4; ao = .95; }
        else if (b.kind === 'mid') { an[0] = -.02 + Math.sin(w * .5) * .10; an[1] = Math.cos(w * .5) * .08; an[2] = .05; an[3] = .3; ao = .42; }
        else if (b.kind === 'under') { an[0] = .06 + Math.sin(w * .72) * .52; an[1] = -.05 - Math.cos(w * .72) * .30; an[2] = 0; an[3] = .8; ao = .72; }
        else if (b.kind === 'fringe') { const fr = .5 + .5 * n1(T * .9 + b.seed * 2); an[0] = .02 + Math.sin(w * .72) * (.16 + .42 * fr); an[1] = -.04 - Math.cos(w * .72) * (.10 + .24 * fr); an[2] = 0; an[3] = .8; ao = .92; }
        else { const fk = smooth(.80, .95, .5 + .5 * n1(T * .9 + b.seed * 5)) + gw + settle * .8; an[0] = Math.sin(w) * .6 * clamp(fk) + .3; an[1] = -Math.cos(w) * .3; an[2] = 1 - clamp(fk); an[3] = .1; ao = 1; }
      }
    } else if (b.kind === 'free') {
      const keep = (o) => { const dx = o.x, dy = (o.y - 9.9) * 1.1, dz = o.z - 1.5, r = Math.hypot(dx, dy, dz) || .01; if (S.clear > 0 && r < 8) { const k = 1 + S.clear * (8 - r) / r; o.x = dx * k; o.z = 1.5 + dz * k; } return this.clearLens(o, S.frame); };
      const f = (t, o) => { const a = b.ph + t * b.w * b.side + n1(t * .12 + b.seed) * .5, r = b.r * (1 + .18 * n1(t * .2 + b.seed + 50)); o.set(b.cx + Math.cos(a) * r, 5 + b.h + 2.2 * n1(t * .25 + b.seed + 20) + Math.sin(a * 2 + b.seed) * 1.3, b.cz + Math.sin(a) * r * b.ez); };
      keep(f(T, p) || p); keep(f(T + .05, this.t) || this.t); this.fwd.copy(this.t).sub(p); basisQuat(this.fwd, UP, q); Q1.setFromAxisAngle(Z.set(0, 0, 1), -.32 * Math.sign(b.w * b.side)); q.multiply(Q1);
      const gl = smooth(.05, .5, n1(T * .55 + b.seed * 3)), A = mix(.72, .08, gl); an[0] = Math.sin(w) * A + .10 + gl * .08; an[1] = -Math.cos(w) * A * .5 - .08; an[2] = 0; an[3] = .3;
    } else if (b.kind === 'wipe') { // broadside across the lens, rising from below
      const tw = T > 10 ? T - 20 : T; if (tw < -1.5 || tw > 1.3 || !S.lens) return false;
      const C = S.lens, d = (tw - b.at) * b.v, x = b.cx * b.dist + b.dx * d, y = b.cy * b.dist + b.dy * d, z = b.dist + .10 * d * b.c;
      p.copy(C.p).addScaledVector(C.f, z).addScaledVector(C.r, x).addScaledVector(C.u, y); this.fwd.copy(C.r).multiplyScalar(b.dx).addScaledVector(C.u, b.dy).addScaledVector(C.f, .22 * b.c);
      const up = this.t.copy(C.f).multiplyScalar(b.a > 0 ? 1 : -1).addScaledVector(C.r, b.b * .5); basisQuat(this.fwd, up, q); an[0] = Math.sin(w) * .62 + .05; an[1] = -Math.cos(w) * .40; an[2] = 0; an[3] = .6;
    } else if (b.kind === 'lant') {
      const k = Flock.lantern(b.i, T, S.lant, p); if (S.lant <= 0) return false; const sg = Math.sign(lantX(b.i)); p.y += .62; this.fwd.set(-sg * (1.2 - k), -.05 - (1 - k) * .7, k * (b.i % 2 === 0 ? -.9 : .9)); basisQuat(this.fwd, UP, q); Q1.setFromAxisAngle(Z.set(1, 0, 0), -.45 * k); q.multiply(Q1); p.addScaledVector(this.fwd.normalize(), -.20);
      an[0] = Math.sin(w) * .70 + .16; an[1] = -Math.cos(w) * .38; an[2] = 0; an[3] = 1.2;
    }
    this.ao = ao; this.glow = glow; return true;
  }
  rest(b, T, q) {
    const s = deckSlope(b.x), d = -b.side; // heads point to the crown of the arch
    this.fwd.set(d * Math.cos(b.yaw), 0, Math.sin(b.yaw) * d); this.fwd.y = s * this.fwd.x; Y.set(-s, 1, 0).normalize(); const up = this.t.copy(Y); basisQuat(this.fwd, up, q);
    if (b.kind === 'rail') { Q1.setFromAxisAngle(Z.set(0, 1, 0), n1(T * .5 + b.seed) * .5); q.multiply(Q1); }
    Q1.setFromAxisAngle(Z.set(1, 0, 0), b.pit + .03 * Math.sin(T * 1.8 + b.seed)); q.multiply(Q1); Q1.setFromAxisAngle(Z.set(0, 0, 1), b.rol + .03 * Math.sin(T * 1.5 + b.seed * 2)); q.multiply(Q1); return q;
  }
  update(T, cam, S) {
    for (const s of this.sets) s.n = 0; const fr = this.fr || (this.fr = new THREE.Frustum()), sph = this.sph || (this.sph = new THREE.Sphere(new THREE.Vector3(), .7));
    fr.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const tanH = Math.tan(cam.fov * Math.PI / 360);
    const lodBias = S.lodBias || 1;
    for (const b of this.birds) {
      if (b.kind === 'free' && S.free !== undefined && (b.seed / 1000) > S.free) continue;
      if (!this.pose(b, T, S)) continue; sph.center.copy(this.p); if (!fr.intersectsSphere(sph)) continue;
      const d = this.p.distanceTo(cam.position) * tanH * lodBias; let l = d < 2.1 ? 0 : d < 7.0 ? 1 : 2; const k = b.crow ? 3 : 0; let set = this.sets[k + l]; while (set.n >= set.max && l < 2) set = this.sets[k + ++l]; if (set.n >= set.max) continue;
      const i = set.n++ * 4; set.iP[i] = this.p.x; set.iP[i + 1] = this.p.y; set.iP[i + 2] = this.p.z; set.iP[i + 3] = b.sc; set.iQ[i] = this.q.x; set.iQ[i + 1] = this.q.y; set.iQ[i + 2] = this.q.z; set.iQ[i + 3] = this.q.w;
      set.iA[i] = this.an[0]; set.iA[i + 1] = this.an[1]; set.iA[i + 2] = this.an[2]; set.iA[i + 3] = this.an[3]; set.iB[i] = b.seed; set.iB[i + 1] = this.ao;
    }
    let tris = 0; for (const s of this.sets) { s.g.instanceCount = s.n; s.mesh.visible = s.n > 0; for (const k of ['iP', 'iQ', 'iA', 'iB']) { const a = s.g.attributes[k]; a.clearUpdateRanges(); a.addUpdateRange(0, s.n * 4); a.needsUpdate = true; } tris += s.n * s.tris; }
    this.stat = this.sets.map(s => s.n).join('/') + ' tris ' + tris;
  }
}
