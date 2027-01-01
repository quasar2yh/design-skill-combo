// 보물: 황금 가면, 태양 원반, 에메랄드, 금화 더미와 기물.
import {
  AdditiveBlending,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  IcosahedronGeometry,
  InstancedBufferAttribute,
  InstancedMesh,
  LatheGeometry,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Quaternion,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ALTAR, buildHeap, CAUSEWAY, heapAbove, heapY } from './build-chamber.js';
import { L } from './layout.js';
import { mix, rng, TAU } from './math.js';
import { COMMON, material, U } from './shading.js';
import { SHADOW_LAYER } from './shadows.js';

const I = L.isl,
  FY = L.floorY;
export const MASK = { s: 0.178, x: I.x, y: FY + ALTAR.y + 0.325, z: I.z - 0.02 };
const cast = (o) => {
  o.layers.enable(SHADOW_LAYER);
  return o;
};

/** 금속에 비칠 방: 어두운 석실, 천창, 빛 받은 금더미의 반짝임 */
export function treasureEnv(renderer) {
  const s = new Scene(),
    R = rng(21);
  s.background = new Color(0.012, 0.0095, 0.008);
  const add = (g, c, k, x, y, z, look = true) => {
    const m = new Mesh(g, new MeshBasicMaterial({ color: new Color(c[0] * k, c[1] * k, c[2] * k), side: DoubleSide }));
    m.position.set(x, y, z);
    if (look) m.lookAt(0, 0, 0);
    s.add(m);
    return m;
  };
  const warm = [1, 0.66, 0.26],
    day = [1, 0.9, 0.7],
    cool = [0.35, 0.62, 0.72];
  add(new CircleGeometry(1.5, 32), day, 46, 0, 8.2, 2.6);
  add(new PlaneGeometry(1.5, 7), day, 1.6, -1.4, 4, 3.4);
  add(new PlaneGeometry(1.2, 6), day, 1.1, 2.1, 4, 2.4);
  add(new PlaneGeometry(9, 1.5), warm, 1.25, 0, -2.1, 5.2);
  add(new PlaneGeometry(4, 1.2), warm, 1.5, 4.2, -1.2, 2.2);
  add(new PlaneGeometry(4, 1.3), warm, 1.1, -4.4, -1.2, 2.0);
  for (let i = 0; i < 90; i++) {
    const a = R() * TAU,
      d = 3 + R() * 3;
    add(new PlaneGeometry(0.1 + R() * 0.4, 0.06 + R() * 0.3), warm, 2 + R() * R() * 26, Math.sin(a) * d, -2.6 + R() * 2.2, Math.cos(a) * d);
  }
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + 0.3;
    add(new PlaneGeometry(0.9, 5), i % 3 ? warm : cool, 0.1 + R() * 0.16, Math.sin(a) * 8, 1, Math.cos(a) * 8);
  }
  const g = new PMREMGenerator(renderer),
    t = g.fromScene(s, 0.012, 0.1, 60, { size: 256 });
  g.dispose();
  return t.texture;
}

const GOLD = /* glsl */ `
  vec3 gold = vec3(1., .66, .235);
  float gn = texture2D(tNoise2, gp.xy*.11+gp.z*.07).x*.6 + texture2D(tNoise2, gp.yz*.31+gp.x*.2).y*.4;`;

// 보석: 볼록 다면체 안에서 광선을 몇 번 꺾어 환경을 비춘다
const GEM_GLSL = (bounces) => /* glsl */ `
  const int NP = 25; vec4 pl(int i){ float k = float(i);
    if(i == 0) return vec4(0.,0.,1.,.40); if(i < 9){ float a = (k-1.)*.785398; return vec4(vec2(cos(a),sin(a))*.60, .80, .66); } if(i < 17){ float a = (k-9.)*.785398 + .3927; return vec4(vec2(cos(a),sin(a))*.96, .28, .985); } float a = (k-17.)*.785398; return vec4(vec2(cos(a),sin(a))*.70, -.714, .70); }
  float enter(vec3 o, vec3 d, out vec3 n){ float t0 = -1e3, t1 = 1e3; for(int i=0;i<NP;i++){ vec4 p = pl(i); float l = length(p.xyz); p /= l; float dn = dot(p.xyz,d), h = p.w - dot(p.xyz,o); if(dn < 0.){ float t = h/dn; if(t > t0){ t0 = t; n = p.xyz; } } else t1 = min(t1, h/max(dn,1e-6)); } return t0 < t1 && t0 > 0. ? t0 : -1.; }
  float leave(vec3 o, vec3 d, out vec3 n){ float t1 = 1e3; for(int i=0;i<NP;i++){ vec4 p = pl(i); p /= length(p.xyz); float dn = dot(p.xyz,d); if(dn > 1e-5){ float t = (p.w - dot(p.xyz,o))/dn; if(t < t1){ t1 = t; n = p.xyz; } } } return max(t1, 0.); }
  vec3 gem(vec3 o, vec3 d, vec3 absorb, mat3 toW, out float hit){ vec3 n; float t = enter(o,d,n); hit = step(0.,t); if(t < 0.) return vec3(0.); vec3 p = o+d*t; float f = .05 + .95*pow(1.-abs(dot(n,d)),5.); vec3 col = envMap(toW*reflect(d,n), .04)*f; vec3 r = refract(d,n,1./1.58), thr = vec3(1.-f);
    for(int i=0;i<${bounces};i++){ vec3 m; float s = leave(p,r,m); p += r*s; thr *= exp(-absorb*s); vec3 q = refract(r,-m,1.58); if(dot(q,q) > 0.){ float g = .05 + .95*pow(1.-abs(dot(r,m)),5.); col += thr*(1.-g)*envMap(toW*q, .08)*1.25; thr *= g*1.6 + .25; } r = reflect(r,m); }
    return col + thr*envMap(toW*r, .3)*.5; }`;

export function buildTreasure({ sculpt }) {
  const g = new Group(),
    R = rng(70707);
  const objPars = 'varying vec3 vO; varying vec4 vM;';
  const maskMat = material({
    name: 'mask',
    zone: 'chb',
    aux: true,
    env: 2.2,
    use: ['tNoise2', 'tStoneN'],
    pars: objPars,
    vert: { pars: 'attribute vec4 aMat; varying vec4 vM; varying vec3 vO;', world: 'vO = position; vM = aMat;' },
    surface: /* glsl */ `vec3 gp = vO*.9;${GOLD}
      vec3 tn = (texture2D(tStoneN, vO.xy*.35).xyx*2.-1.)*vec3(1.,1.,0.); s.N = normalize(s.N + tn*.035 + (vec3(gn, fract(gn*7.), 0.)-.5)*.02);
      float cav = smoothstep(.15,.85,vA.x), edge = smoothstep(.5,.8,vA.y), dirt = (1.-cav)*.8 + smoothstep(.55,.8,gn)*.12;
      s.albedo = mix(gold, vec3(.30,.14,.04), clamp(dirt,0.,.85)); s.metal = 1.; s.rough = .20 + .16*gn + dirt*.35 - edge*.06; s.ao = mix(.25,1.,vA.x);
      float j = smoothstep(.35,.65,vM.x), sh = smoothstep(.35,.65,vM.z), co = smoothstep(.35,.65,vM.w), m = max(max(j,sh),co);
      vec3 jade = mix(vec3(.010,.155,.118), vec3(.045,.34,.25), gn); vec3 inlay = jade*j + vec3(.80,.74,.62)*sh + mix(vec3(.30,.022,.012), vec3(.50,.055,.025), gn)*co;
      s.albedo = mix(s.albedo, inlay*mix(.35,1.,cav), m); s.metal *= 1.-m; s.rough = mix(s.rough, .24, m); s.spec = 1.4;`,
  });
  const mask = cast(new Mesh(sculpt.goldMask, maskMat));
  mask.scale.setScalar(MASK.s);
  mask.position.set(MASK.x, MASK.y, MASK.z);
  g.add(mask);
  const plainGold = (name, { rough = 0.26, aux = false, extra = '', use = [], pars = '', vert, side, opt } = {}) =>
    material({
      name,
      zone: 'chb',
      aux,
      env: 2.2,
      side,
      use: ['tNoise2', ...use],
      pars,
      vert,
      surface: `vec3 gp = vP*9.;${GOLD} s.albedo = mix(gold, vec3(.38,.19,.06), smoothstep(.5,.85,gn)*.5); s.metal = 1.; s.rough = ${rough.toFixed(2)} + .22*gn; ${extra}`,
      opt,
    });
  const disc = cast(
    new Mesh(
      sculpt.sunDisc,
      plainGold('disc', {
        aux: true,
        rough: 0.33,
        extra:
          's.ao = mix(.12,.9,vA.x*vA.x); s.albedo = mix(vec3(.13,.055,.018), vec3(.66,.38,.125)*(.8+.4*gn), smoothstep(.25,.95,vA.x)*(.55+.9*smoothstep(.45,.62,vA.y))); s.rough += (1.-vA.x)*.3;',
      }),
    ),
  );
  disc.scale.set(1.74, 1.74, 2.4);
  disc.position.set(I.x, MASK.y + 0.78, I.z - 0.5);
  g.add(disc);

  // 눈동자(흑요석에 에메랄드 빛)와 이마의 에메랄드
  const local = (x, y, z) => new Vector3(MASK.x + x * MASK.s, MASK.y + y * MASK.s, MASK.z + z * MASK.s);
  const glow = { value: 0 },
    pupil = new ShaderMaterial({
      name: 'pupil',
      uniforms: { uGlow: glow, tEnv: U.tEnv, uEnvI: U.uEnvI },
      vertexShader:
        'varying vec3 vN, vV; void main(){ vec4 w = modelMatrix*vec4(position,1.); vN = normalize(mat3(modelMatrix)*normal/vec3(1.,1.,.3)); vV = cameraPosition-w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
      fragmentShader:
        'varying vec3 vN, vV; uniform float uGlow, uEnvI; uniform samplerCube tEnv; void main(){ vec3 n = normalize(vN), v = normalize(vV); float f = .04+.96*pow(1.-max(dot(n,v),0.),5.); gl_FragColor = vec4(vec3(.004,.006,.005) + textureLod(tEnv, reflect(-v,n), 1.).rgb*uEnvI*f*1.5 + vec3(.02,.9,.38)*uGlow*pow(max(dot(n,v),0.),5.), 1.); }',
    });
  for (const s of [-1, 1]) {
    const e = new Mesh(new SphereGeometry(1, 24, 16), pupil);
    e.position.copy(local(s * 1.06, 4.255, 1.5));
    e.scale.set(0.165 * MASK.s, 0.165 * MASK.s, 0.07 * MASK.s);
    g.add(e);
  }
  const gemPos = local(0, BANDY + 0.1, 2.12),
    gemR = 0.475 * MASK.s,
    gemU = { uEnvI: U.uEnvI, tEnv: U.tEnv, uEnvLod: U.uEnvLod, uC: { value: gemPos }, uR: { value: gemR }, uGlow: glow };
  const emerald = new Mesh(
    new SphereGeometry(gemR * 1.12, 24, 16),
    new ShaderMaterial({
      name: 'emerald',
      uniforms: gemU,
      vertexShader:
        'varying vec3 vP; void main(){ vec4 w = modelMatrix*vec4(position,1.); vP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
      fragmentShader: `${COMMON} uniform samplerCube tEnv; uniform float uEnvI, uEnvLod, uR, uGlow; uniform vec3 uC; varying vec3 vP; vec3 envMap(vec3 R, float r){ return textureLod(tEnv, R, uEnvLod*r*(2.-r)).rgb*uEnvI; } ${GEM_GLSL(5)}
      void main(){ vec3 d = normalize(vP - cameraPosition), o = (cameraPosition - uC)/uR; o.z *= 1.; float h; vec3 c = gem(o, d, vec3(3.6,.30,1.5)*.9, mat3(1.), h); if(h < .5) discard; vec2 q = (vP.xy-uC.xy)/uR; float core = exp(-dot(q,q)*1.6); gl_FragColor = vec4(c*vec3(.5,1.5,.85) + vec3(.01,.55,.20)*uGlow*(.35+1.6*core), 1.); }`,
    }),
  );
  emerald.position.copy(gemPos);
  g.add(emerald);

  // ---- 금화 더미
  const heapMat = material({
    name: 'heap',
    zone: 'chb',
    env: 2.4,
    use: ['tHoardN', 'tNoise2'],
    pars: '',
    surface: /* glsl */ `vec3 hw = pow(abs(Ng), vec3(4.)); hw /= hw.x+hw.y+hw.z; vec3 hp = vP*1.02; vec4 Hy = texture2D(tHoardN, hp.xz), H2 = texture2D(tHoardN, hp.xz*.71+.37); Hy = H2.z > Hy.z+.12 ? H2 : Hy; vec4 Hx = texture2D(tHoardN, hp.zy), Hz = texture2D(tHoardN, hp.xy); vec4 H = Hx*hw.x + Hy*hw.y + Hz*hw.z; vec3 gp = vP*9.;${GOLD} s.N = normalize(Ng + (vec3(0., Hx.y*2.-1., Hx.x*2.-1.)*hw.x + vec3(Hy.x*2.-1., 0., Hy.y*2.-1.)*hw.y + vec3(Hz.x*2.-1., Hz.y*2.-1., 0.)*hw.z)*1.25); s.albedo = mix(gold, vec3(.34,.16,.05), clamp(1.15-H.w,0.,1.)*.9); s.metal = 1.; s.rough = .30 + .2*gn; s.ao = H.w*H.w; s.direct = smoothstep(.3,.9,H.w);`,
  });
  const heap = cast(new Mesh(buildHeap(), heapMat));
  g.add(heap);
  const spot = (front) => {
    for (let k = 0; k < 60; k++) {
      const a = front ? (R() - 0.5) * 3.9 : R() * TAU,
        r = 1.2 + 5.2 * Math.sqrt(R()),
        x = Math.sin(a) * r,
        z = Math.cos(a) * r;
      if (heapAbove(x, z) > -0.015) return [x, z];
    }
    return [0, -3.4];
  };
  const nrm = new Vector3(),
    up = new Vector3(0, 1, 0),
    q = new Quaternion(),
    q2 = new Quaternion(),
    M = new Matrix4(),
    P = new Vector3(),
    S = new Vector3(),
    ax = new Vector3();
  const place = (mesh, i, { front = true, lift = 0, tilt = 0.35, scale = 1, sink = 0, at = null, spin = true }) => {
    const [x, z] = at ?? spot(front),
      e = 0.05,
      y = heapY(x, z);
    nrm.set(heapY(x - e, z) - heapY(x + e, z), 2 * e, heapY(x, z - e) - heapY(x, z + e)).normalize();
    nrm.x += (R() - 0.5) * 2 * tilt;
    nrm.y += (R() - 0.5) * tilt;
    nrm.z += (R() - 0.5) * 2 * tilt;
    nrm.normalize();
    q.setFromUnitVectors(up, nrm);
    if (spin) q.multiply(q2.setFromAxisAngle(up, R() * TAU));
    P.set(I.x + x, FY + y + lift * scale - sink, I.z + z);
    mesh.setMatrixAt(i, M.compose(P, q, S.setScalar(scale)));
  };
  // 동전
  const NC = 7600,
    coinG = new CylinderGeometry(1, 1, 0.13, 14, 1);
  {
    const uv = coinG.attributes.uv,
      n = coinG.attributes.normal;
    for (let i = 0; i < uv.count; i++) if (Math.abs(n.getY(i)) < 0.5) uv.setXY(i, 0.5 + 0.46 * Math.cos(i), 0.5 + 0.46 * Math.sin(i));
  }
  const coinMat = material({
    name: 'coin',
    zone: 'chb',
    env: 2.4,
    use: ['tCoinN', 'tNoise2'],
    vert: {
      pars: 'varying vec3 vT, vB; varying float vR;',
      world: 'vT = normalize(M[0].xyz); vB = -normalize(M[2].xyz)*sign(normal.y+.01); vR = fract(dot(M[3].xyz, vec3(7.1,3.3,5.7)));',
    },
    pars: 'varying vec3 vT, vB; varying float vR;',
    surface: /* glsl */ `vec4 cn = texture2D(tCoinN, vUv); vec2 k = (cn.xy*2.-1.)*.9; float cap = step(.5, abs(dot(normalize(cross(vT,vB)), Ng))); s.N = normalize(Ng + (vT*k.x + vB*k.y)*cap); s.albedo = mix(vec3(1.,.69,.27), mix(vec3(1.,.60,.20), vec3(.95,.80,.50), step(.8,vR)), step(.45,vR)); s.albedo *= mix(.45,1.,cn.w); s.metal = 1.; s.rough = .20 + .2*fract(vR*13.); s.ao = .55 + .45*cn.w;`,
  });
  const coins = cast(new InstancedMesh(coinG, coinMat, NC));
  for (let i = 0; i < NC; i++) {
    const f = i < NC * 0.84;
    place(coins, i, { front: f, tilt: R() < 0.16 ? 1.1 : 0.34, scale: 0.034 + R() * 0.014, lift: 0.25 + R() * 0.5 });
  }
  // 진입로에 흩어진 동전
  for (let i = 0; i < 170; i++) {
    const s = R() < 0.5 ? -1 : 1,
      x = s * (CAUSEWAY.w * mix(0.45, 0.98, Math.sqrt(R()))),
      z = mix(4.5, 10.2, R() * R());
    q.setFromAxisAngle(ax.set(R() - 0.5, 0, R() - 0.5).normalize(), R() * 0.14);
    q.multiply(q2.setFromAxisAngle(up, R() * TAU));
    coins.setMatrixAt(
      NC - 1 - i,
      M.compose(P.set(I.x + x, FY + CAUSEWAY.y + 0.006 + R() * 0.004, I.z + z), q, S.setScalar(0.034 + R() * 0.012)),
    );
  }
  coins.frustumCulled = false;
  g.add(coins);
  // 기물: 회전체
  const lathe = (pts, seg = 28) =>
      new LatheGeometry(
        pts.map(([a, b]) => new Vector2(a, b)),
        seg,
      ),
    goldObj = plainGold('goldObj', { side: DoubleSide, rough: 0.18 });
  const shapes = [
    [
      lathe([
        [0, 0],
        [0.34, 0],
        [0.36, 0.05],
        [0.12, 0.12],
        [0.08, 0.35],
        [0.1, 0.5],
        [0.09, 0.62],
        [0.22, 0.72],
        [0.42, 0.9],
        [0.48, 1.2],
        [0.5, 1.45],
        [0.46, 1.45],
        [0.43, 1.2],
        [0.36, 0.95],
        [0, 0.82],
      ]),
      26,
      0.19,
      0.0,
      0.7,
    ],
    [
      lathe([
        [0, 0],
        [0.3, 0],
        [0.32, 0.04],
        [0.25, 0.1],
        [0.42, 0.35],
        [0.55, 0.7],
        [0.5, 1.05],
        [0.28, 1.3],
        [0.2, 1.42],
        [0.2, 1.6],
        [0.32, 1.7],
        [0.3, 1.72],
        [0.17, 1.6],
        [0.16, 1.4],
        [0.4, 1.0],
      ]),
      12,
      0.34,
      0.08,
      0.45,
    ],
    [
      lathe(
        [
          [0, 0.02],
          [0.5, 0.03],
          [0.72, 0.09],
          [0.95, 0.2],
          [1, 0.22],
          [1, 0.25],
          [0.93, 0.235],
          [0.7, 0.13],
          [0.5, 0.07],
          [0.2, 0.09],
          [0, 0.1],
        ],
        44,
      ),
      20,
      0.24,
      0.02,
      0.7,
    ],
    [
      lathe(
        [
          [0, 0],
          [0.3, 0.0],
          [0.34, 0.05],
          [0.62, 0.25],
          [0.8, 0.55],
          [0.86, 0.82],
          [0.9, 0.84],
          [0.84, 0.86],
          [0.76, 0.56],
          [0.56, 0.28],
          [0, 0.12],
        ],
        40,
      ),
      12,
      0.22,
      0.03,
      0.6,
    ],
    [
      mergeGeometries([
        new TorusGeometry(1, 0.11, 10, 44).rotateX(Math.PI / 2),
        new TorusGeometry(1, 0.05, 8, 44).rotateX(Math.PI / 2).translate(0, 0.16, 0),
        new TorusGeometry(1, 0.05, 8, 44).rotateX(Math.PI / 2).translate(0, -0.16, 0),
      ]),
      22,
      0.075,
      0.1,
      0.8,
    ],
  ];
  for (const [geo, n, sc, sink, tilt] of shapes) {
    const m = cast(new InstancedMesh(geo, goldObj, n));
    m.frustumCulled = false;
    for (let i = 0; i < n; i++) place(m, i, { front: i < n * 0.85, tilt, scale: sc * (0.8 + R() * 0.45), sink: sink + 0.01 });
    g.add(m);
  }
  // 왕관
  const crown = (() => {
    const parts = [new CylinderGeometry(1, 0.94, 0.34, 40, 1, true)];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU,
        h = i % 2 ? 0.5 : 0.78,
        b = new CylinderGeometry(0.02, 0.26, h, 4, 1)
          .scale(1, 1, 0.22)
          .translate(0, h / 2 + 0.15, 0.98)
          .rotateY(a);
      parts.push(
        b.toNonIndexed(),
        new SphereGeometry(0.075, 10, 8)
          .translate(0, h + 0.18, 0.98)
          .rotateY(a)
          .toNonIndexed(),
        new SphereGeometry(0.07, 8, 6)
          .translate(0, 0, 1.0)
          .rotateY(a + 0.3)
          .toNonIndexed(),
      );
    }
    parts[0] = parts[0].toNonIndexed();
    return mergeGeometries(parts);
  })();
  const crowns = cast(new InstancedMesh(crown, goldObj, 6));
  crowns.frustumCulled = false;
  [
    [-1.35, 3.95],
    [1.95, 3.35],
    [-2.6, 2.6],
    [1.3, 5.05],
    [2.9, 1.9],
    [-3.2, 1.2],
  ].forEach((at, i) => place(crowns, i, { at, tilt: 0.45, scale: 0.15 + R() * 0.03, lift: 0.1 }));
  g.add(crowns);
  // 작은 황금 신상 머리
  const idolMat = plainGold('goldHead', {
    aux: true,
    rough: 0.22,
    extra: 's.ao = mix(.25,1.,vA.x); s.albedo = mix(vec3(.28,.13,.04), s.albedo, smoothstep(.15,.8,vA.x));',
  });
  const idols = cast(new InstancedMesh(sculpt.guardHead, idolMat, 5));
  idols.frustumCulled = false;
  [
    [-1.72, 4.35, 0.15],
    [1.62, 4.1, -0.3],
    [-3.3, 3.0, 0.5],
    [3.1, 3.2, -0.6],
    [2.35, 2.2, -0.35],
  ].forEach(([x, z, yaw], i) => {
    const s = [0.62, 0.72, 0.9, 0.85, 0.7][i];
    q.setFromAxisAngle(up, yaw)
      .multiply(q2.setFromAxisAngle(ax.set(1, 0, 0), -0.18 + R() * 0.1))
      .multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), (R() - 0.5) * 0.5));
    idols.setMatrixAt(i, M.compose(P.set(I.x + x, FY + heapY(x, z) + 0.1 * s, I.z + z), q, S.setScalar(s)));
  });
  g.add(idols);
  // 진주·금구슬 목걸이
  const beads = [];
  for (let n = 0; n < 9; n++) {
    const [cx, cz] = spot(true),
      pts = [];
    let a = R() * TAU,
      x = cx,
      z = cz;
    for (let i = 0; i < 9; i++) {
      pts.push(new Vector3(x, heapY(x, z) + 0.022, z));
      a += (R() - 0.5) * 1.7;
      x += Math.cos(a) * 0.09;
      z += Math.sin(a) * 0.09;
    }
    const c = new CatmullRomCurve3(pts),
      k = Math.floor(c.getLength() / 0.021);
    for (let i = 0; i < k; i++) {
      const p = c.getPointAt(i / k);
      beads.push([I.x + p.x, FY + Math.max(p.y, heapY(p.x, p.z) + 0.012), I.z + p.z, n % 3]);
    }
  }
  const pearl = material({
    name: 'pearl',
    zone: 'chb',
    env: 2.0,
    pars: 'varying float vK;',
    vert: { pars: 'attribute float aK; varying float vK;', world: 'vK = aK;' },
    surface: 's.albedo = vK < .5 ? vec3(.78,.72,.62) : (vK < 1.5 ? vec3(.02,.24,.17) : vec3(.42,.03,.02)); s.rough = .2; s.spec = 1.6;',
  });
  const bg = new IcosahedronGeometry(0.0115, 1),
    bm = new InstancedMesh(bg, pearl, beads.length);
  bg.setAttribute('aK', new InstancedBufferAttribute(new Float32Array(beads.map((b) => b[3])), 1));
  beads.forEach((b, i) => bm.setMatrixAt(i, M.compose(P.set(b[0], b[1], b[2]), q.identity(), S.setScalar(1))));
  bm.frustumCulled = false;
  g.add(bm);
  // 흩어진 보석
  const NG = 64,
    ga = new Float32Array(NG * 4),
    gc = new Float32Array(NG * 3),
    gq = new Float32Array(NG * 4),
    cols = [
      [3.4, 0.3, 1.5],
      [0.25, 3.6, 2.6],
      [3.0, 1.5, 0.2],
      [0.9, 2.8, 0.35],
      [0.3, 0.9, 3.2],
    ];
  for (let i = 0; i < NG; i++) {
    const [x, z] = spot(i < 56),
      r = 0.022 + R() * R() * 0.035;
    ga.set([I.x + x, FY + heapY(x, z) + r * 0.55, I.z + z, r], i * 4);
    gc.set(cols[Math.floor(R() * 5)], i * 3);
    q.setFromAxisAngle(ax.set(R() - 0.5, R() - 0.5, R() - 0.5).normalize(), R() * 6);
    gq.set([q.x, q.y, q.z, q.w], i * 4);
  }
  const gg = new IcosahedronGeometry(1.25, 1);
  gg.setAttribute('aG', new InstancedBufferAttribute(ga, 4));
  gg.setAttribute('aC', new InstancedBufferAttribute(gc, 3));
  gg.setAttribute('aQ', new InstancedBufferAttribute(gq, 4));
  const gems = new InstancedMesh(
    gg,
    new ShaderMaterial({
      name: 'gems',
      uniforms: { uEnvI: U.uEnvI, tEnv: U.tEnv, uEnvLod: U.uEnvLod },
      vertexShader:
        'attribute vec4 aG, aQ; attribute vec3 aC; varying vec3 vP, vA; flat varying vec4 vG, vQ; void main(){ vP = position*aG.w + aG.xyz; vG = aG; vQ = aQ; vA = aC; gl_Position = projectionMatrix*viewMatrix*vec4(vP,1.); }',
      fragmentShader: `${COMMON} uniform samplerCube tEnv; uniform float uEnvI, uEnvLod; varying vec3 vP, vA; flat varying vec4 vG, vQ; vec3 envMap(vec3 R, float r){ return textureLod(tEnv, R, uEnvLod*r*(2.-r)).rgb*uEnvI; } ${GEM_GLSL(3)}
      void main(){ vec4 q = vQ; mat3 m = mat3(1.-2.*(q.y*q.y+q.z*q.z), 2.*(q.x*q.y+q.w*q.z), 2.*(q.x*q.z-q.w*q.y), 2.*(q.x*q.y-q.w*q.z), 1.-2.*(q.x*q.x+q.z*q.z), 2.*(q.y*q.z+q.w*q.x), 2.*(q.x*q.z+q.w*q.y), 2.*(q.y*q.z-q.w*q.x), 1.-2.*(q.x*q.x+q.y*q.y)); mat3 iM = transpose(m); vec3 d = normalize(vP-cameraPosition); float h; vec3 c = gem(iM*(cameraPosition-vG.xyz)/vG.w, iM*d, vA, m, h); if(h < .5) discard; gl_FragColor = vec4(c*1.5, 1.); }`,
    }),
    NG,
  );
  {
    const id = new Matrix4();
    for (let i = 0; i < NG; i++) gems.setMatrixAt(i, id);
  }
  gems.frustumCulled = false;
  g.add(gems);

  // 마지막 순간 에메랄드의 섬광
  const flare = new Mesh(
    new PlaneGeometry(1, 1),
    new ShaderMaterial({
      name: 'flare',
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: AdditiveBlending,
      uniforms: { uK: { value: 0 }, uC: { value: gemPos.clone().add(new Vector3(0, 0, gemR * 0.5)) }, uTime: U.uTime },
      vertexShader:
        'varying vec2 vUv; uniform vec3 uC; void main(){ vUv = uv*2.-1.; vec4 c = viewMatrix*vec4(uC,1.); c.xy += position.xy*2.6; gl_Position = projectionMatrix*c; }',
      fragmentShader:
        'varying vec2 vUv; uniform float uK, uTime; void main(){ vec2 p = vUv; float r = length(p); float a = atan(p.y,p.x); float st = exp(-abs(p.y)*130.)*exp(-abs(p.x)*3.4) + .7*exp(-abs(p.x)*150.)*exp(-abs(p.y)*6.); vec2 d = mat2(.7071,-.7071,.7071,.7071)*p; st += .30*(exp(-abs(d.y)*190.)*exp(-abs(d.x)*9.)+exp(-abs(d.x)*190.)*exp(-abs(d.y)*9.)); float core = exp(-r*r*900.)*3. + exp(-r*16.)*.35; vec3 c = mix(vec3(.25,1.,.55), vec3(1.), .45); float e = smoothstep(1.,.6,r); gl_FragColor = vec4((c*st*2.6 + vec3(.3,1.,.6)*core)*uK*e, 1.); }',
    }),
  );
  flare.frustumCulled = false;
  flare.renderOrder = 40;
  g.add(flare);
  return { group: g, mask, disc, glow, flareK: flare.material.uniforms.uK, gemPos, lite: [coins, bm, gems, flare] };
}
const BANDY = 6.0;
