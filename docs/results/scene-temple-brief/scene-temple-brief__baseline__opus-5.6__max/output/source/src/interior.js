// 신전 내부 조립: 회랑, 석문, 수호상, 보물실의 돌 구조와 물.
import {
  AddEquation,
  CustomBlending,
  DoubleSide,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  LatheGeometry,
  Matrix4,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { L } from './layout.js';
import { Mesher, spline } from './geo.js';
import { rng } from './math.js';
import { bark, COMMON, material, NT, relief, stone, U } from './shading.js';
import { SHADOW_LAYER } from './shadows.js';

const FY = L.floorY,
  C = L.ch;
// 물과 금에 되튄 빛무늬가 벽에서 일렁인다
const GLINT = `{ vec2 g = vec2(atan(vP.x, vP.z + 39.)*7., vP.y*.9); vec2 d = vec2(texture2D(tNoise2, (g*1.3 + uTime*vec2(.35,.22))/256.).x, texture2D(tNoise2, (g*1.3 - uTime*vec2(.27,.31) + 9.)/256.).y) - .5; g += d*1.5; float a = texture2D(tNoise2, (g*2.1 + uTime*.3)/256.).x, b = texture2D(tNoise2, (g*2.1 - uTime*.26 + 31.)/256.).z; float w = pow(sat(1.-abs(a-b)*1.35), 5.)*smoothstep(8.4, 1.5, vP.y)*smoothstep(-2.2,-.6,vP.y);
  s.emit = s.albedo*vec3(1.,.72,.34)*uBeamCol.x*w*.013*(1. - smoothstep(uOculus.w*1.6, .1, uCover.x)); }`;
const cast = (o) => {
  o.layers.enable(SHADOW_LAYER);
  return o;
};
const fixed = (o) => {
  o.updateMatrixWorld();
  o.matrixAutoUpdate = false;
  return o;
};

export function reliefMesh(panels, mat, nu, nv) {
  const g = new PlaneGeometry(1, 1, nu, nv),
    n = panels.length,
    win = new Float32Array(n * 4),
    rnd = new Float32Array(n),
    R = rng(5),
    m = new InstancedMesh(g, mat, n);
  const M = new Matrix4(),
    q = new Quaternion(),
    up = new Vector3(0, 1, 0),
    p = new Vector3(),
    s = new Vector3();
  panels.forEach((a, i) => {
    if (a.c !== undefined) {
      const r = C.r - 0.03;
      p.set(C.x + Math.sin(a.c) * r, a.y, C.z + Math.cos(a.c) * r);
      q.setFromAxisAngle(up, a.c + Math.PI);
    } else if (a.flat) {
      p.set(...a.flat);
      q.identity();
    } else {
      p.set(...a.p);
      q.setFromAxisAngle(up, a.s ? (-a.s * Math.PI) / 2 : 0);
    }
    s.set(a.w, a.h, 1);
    m.setMatrixAt(i, M.compose(p, q, s));
    rnd[i] = R();
    if (a.band) {
      const du = (a.w / a.h) * 0.25 * 0.94;
      win.set([(a.k * 0.37) % 1, 0.5 + 0.25 * (a.k & 1), du, 0.25], i * 4);
    } else win.set([(a.k & 3) * 0.25 + 0.003, 0.002, 0.244, 0.496], i * 4);
  });
  g.setAttribute('aWin', new InstancedBufferAttribute(win, 4));
  g.setAttribute('aRnd', new InstancedBufferAttribute(rnd, 1));
  m.frustumCulled = false;
  return m;
}

/** 물: 평면 반사 + 잔물결 + 떨어지는 물방울 동심원 */
export function waterMaterial(pipe, name) {
  return new ShaderMaterial({
    name,
    transparent: true,
    depthWrite: false,
    blending: CustomBlending,
    blendEquation: AddEquation,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
    uniforms: { uTime: U.uTime, tRefl: pipe.reflTex, uReflMat: pipe.reflMat, tNoise2: U.tNoise2, uRip: { value: new Vector2(0.4, 1) } },
    vertexShader:
      'varying vec3 vP; varying vec4 vR; uniform mat4 uReflMat; void main(){ vec4 w = modelMatrix*vec4(position,1.); vP = w.xyz; vR = uReflMat*w; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: /* glsl */ `${COMMON} uniform float uTime; uniform sampler2D tRefl, tNoise2; uniform vec2 uRip; varying vec3 vP; varying vec4 vR;
    vec2 n(vec2 p){ return texture2D(tNoise2, p/256.).xy - .5; }
    float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    vec2 drops(vec2 p){ vec2 g = vec2(0.); vec2 c = floor(p/1.3); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 i = c+vec2(x,y); float r = h1(i), per = 2.5+3.*r, ph = uTime/per + h1(i+3.); float k = floor(ph), a = fract(ph)*per; vec2 o = (i + .5 + .7*(vec2(h1(i+k), h1(i+k+7.))-.5))*1.3; vec2 d = p-o; float l = length(d)+1e-3, w = l - a*.55; g += d/l*sin(w*46.)*exp(-w*w*260.)*exp(-a*2.4)*smoothstep(0.,.05,a); } return g; }
    void main(){ vec3 V = cameraPosition - vP; float dist = length(V); V /= dist; vec2 r = n(vP.xz*9. + uTime*vec2(1.1,.7))*.5 + n(vP.xz*23. - uTime*vec2(1.7,2.1))*.22; r = r*.030*uRip.x + drops(vP.xz)*.05*uRip.y; r *= min(1., 5./dist);
      vec3 N = normalize(vec3(r.x, 1., r.y)); float F = .02 + .98*pow(1.-sat(dot(N,V)), 5.); F = min(F*1.5 + .015, 1.); vec2 uv = vR.xy/vR.w + r*vec2(.55, 1.5)*min(1., 3.5/dist)*1.4;
      vec3 c = textureLod(tRefl, uv, .6).rgb; float a = 1. - (1.-F)*.62; gl_FragColor = vec4(c*F, a); }`,
  });
}

export function buildInterior({ corr, chamber, slab, sculpt, pipe }) {
  const g = new Group(),
    cor = new Group(),
    ch = new Group();
  g.add(cor, ch);
  const M = {
    wallI: stone('wallInt', 'int', { wet: 0.8, moss: 0.0001 }),
    floorI: stone('floorInt', 'int', { wet: 1, scale: 0.7 }),
    rootI: bark('rootInt', 'int', { tint: 'vec3(.9,.82,.72)' }),
    relI: relief('reliefInt', 'int', { wet: 0 }),
    wallC: stone('wallCh', 'chb', { wet: 0.7, tint: 'vec3(1.0,1.,.95)', extra: GLINT }),
    floorC: stone('floorCh', 'chb', { wet: 1, scale: 0.7, tint: 'vec3(1.04,1.,.92)' }),
    altarC: stone('altar', 'chb', { scale: 0.9, tint: 'vec3(.060,.056,.060)', extra: 's.rough = .42 + .4*s.rough; s.spec = .7;' }),
    rootC: bark('rootCh', 'chb'),
    relC: relief('reliefCh', 'chb', { depth: 0.09, tint: 'vec3(1.04,1.,.92)' }),
  };
  cor.add(
    fixed(cast(new Mesh(corr.wall, M.wallI))),
    fixed(cast(new Mesh(corr.floor, M.floorI))),
    fixed(cast(new Mesh(corr.root, M.rootI))),
    (M.fine = reliefMesh(corr.panels, M.relI, 52, 64)),
    (M.coarse = reliefMesh(corr.panels, M.relI, 8, 8)),
  );
  ch.add(
    fixed(new Mesh(chamber.wall, M.wallC)),
    fixed(cast(new Mesh(chamber.floor, M.floorC))),
    fixed(cast(new Mesh(chamber.altar, M.altarC))),
    fixed(cast(new Mesh(chamber.root, M.rootC))),
    (M.fineCh = reliefMesh(chamber.panels, M.relC, 48, 48)),
    (M.coarseCh = reliefMesh(chamber.panels, M.relC, 6, 6)),
  );

  // 석문
  const slabMat = stone('slab', 'int', { obj: true, scale: 0.6, tint: 'vec3(.92,.9,.86)' }),
    slabFace = relief('slabFace', 'int', { depth: 0.1 });
  const door = new Group(),
    panel = reliefMesh([{ p: [0, 0, 0], s: 0, w: 1.74, h: 1.72, k: 0 }], slabFace, 84, 84);
  door.add(new Mesh(slab, slabMat));
  panel.position.set(0, 0.97, L.slabT / 2 - 0.035);
  door.add(panel);
  // 석문에 새긴 얼굴의 눈
  const slabEye = { value: 0 },
    sem = new ShaderMaterial({
      name: 'slabEye',
      uniforms: { uE: slabEye },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader:
        'varying vec2 vUv; uniform float uE; void main(){ float r = length(vUv-.5)*2.; gl_FragColor = vec4(vec3(1.,.15,.02)*uE*(smoothstep(1.,.5,r)*.8 + 2.*smoothstep(.55,0.,r)) + vec3(1.,.6,.25)*uE*smoothstep(.35,0.,r)*1.5, smoothstep(1.,.7,r)); }',
      transparent: true,
      depthWrite: false,
    });
  for (const s of [-1, 1]) {
    const e = new Mesh(new PlaneGeometry(0.17, 0.17), sem);
    e.position.set(s * 0.244, 0.97 + 0.108, L.slabT / 2 + 0.012);
    e.renderOrder = 6;
    door.add(e);
  }
  door.position.set(0, FY, L.slabZ - L.slabT / 2);
  cor.add(door);

  // 수호상
  const S = 0.93,
    spots = [];
  for (const z of L.nicheZ)
    for (const s of [-1, 1]) spots.push({ x: s * (L.halfW + 0.16), y: FY + 0.3, z, yaw: (-s * Math.PI) / 2, s, zone: 'int' });
  const gm = stone('guard', 'int', { obj: true, scale: 1.1, tint: 'vec3(.9,.9,.88)' }),
    bodies = cast(new InstancedMesh(sculpt.guardBody, gm, spots.length)),
    heads = cast(new InstancedMesh(sculpt.guardHead, gm, spots.length));
  bodies.frustumCulled = heads.frustumCulled = false;
  const mt = new Matrix4(),
    q = new Quaternion(),
    up = new Vector3(0, 1, 0),
    sc = new Vector3(S, S, S),
    pv = new Vector3();
  spots.forEach((p, i) => bodies.setMatrixAt(i, mt.compose(pv.set(p.x, p.y, p.z), q.setFromAxisAngle(up, p.yaw), sc)));
  cor.add(bodies, heads);
  // 눈
  const eyeU = { value: new Float32Array(spots.length) },
    eg = new SphereGeometry(0.047, 14, 10),
    eyes = new InstancedMesh(
      eg,
      new ShaderMaterial({
        name: 'eyes',
        uniforms: { uEye: eyeU },
        vertexShader: `uniform float uEye[${spots.length}]; varying float vE; varying vec3 vN; varying vec3 vV; void main(){ vE = uEye[gl_InstanceID >> 1]; vec4 w = modelMatrix*instanceMatrix*vec4(position,1.); vN = normalize(mat3(instanceMatrix)*normal); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
        fragmentShader:
          'varying float vE; varying vec3 vN; varying vec3 vV; void main(){ float f = max(dot(normalize(vN), normalize(vV)), 0.); gl_FragColor = vec4(vec3(.012,.008,.006) + vec3(1.,.13,.02)*vE*(.35 + 2.6*f*f*f) + vec3(1.,.62,.25)*vE*pow(f, 14.)*2., 1.); }',
      }),
      spots.length * 2,
    );
  eyes.frustumCulled = false;
  cor.add(eyes);
  const headYaw = new Float32Array(spots.length);
  const placeHeads = () => {
    spots.forEach((p, i) => {
      const yaw = p.yaw + headYaw[i],
        cy = Math.cos(yaw),
        sy = Math.sin(yaw),
        hy = p.y + 1.78 * S;
      q.setFromAxisAngle(up, yaw);
      heads.setMatrixAt(i, mt.compose(pv.set(p.x, hy, p.z), q, sc));
      for (const e of [0, 1]) {
        const ex = (e ? 0.085 : -0.085) * S,
          ez = 0.166 * S;
        eyes.setMatrixAt(
          i * 2 + e,
          mt.compose(pv.set(p.x + ex * cy + ez * sy, hy + 0.2 * S, p.z - ex * sy + ez * cy), q, new Vector3(1, 1, 1)),
        );
      }
    });
    heads.instanceMatrix.needsUpdate = eyes.instanceMatrix.needsUpdate = true;
  };
  placeHeads();

  // 횃불 받침
  const sm = new Mesher(),
    R = rng(3);
  for (let i = 0; i < NT; i++) {
    const z = L.torchZ[i >> 1],
      s = i & 1 ? 1 : -1,
      x0 = s * (L.halfW - 0.24),
      x = s * L.torchX,
      y = L.torchY;
    sm.tube(
      spline(
        [
          [x0, y - 0.62, z, 0.035],
          [x0 - s * 0.05, y - 0.58, z, 0.03],
          [x - s * -0.01, y - 0.46, z, 0.026],
          [x, y - 0.36, z, 0.034],
        ],
        5,
      ),
      { sides: 10, lump: 0 },
    );
    sm.tube(
      spline(
        [
          [x - s * 0.0, y - 0.55, z, 0.026],
          [x, y - 0.3, z, 0.033],
          [x, y - 0.1, z, 0.045],
          [x, y + 0.0, z, 0.058],
          [x, y + 0.03, z, 0.03],
        ],
        4,
      ),
      { sides: 10, rnd: R(), lump: 0.16, cap: true },
    );
    sm.block(x0 + s * 0.02, y - 0.6, z, 0.05, 0.34, 0.2, { r: 0.015, seg: 0.2, amp: 0.004 });
  }
  const prof = [
      [0.0, -0.16],
      [0.045, -0.155],
      [0.05, -0.12],
      [0.085, -0.08],
      [0.105, -0.02],
      [0.112, 0.03],
      [0.1, 0.03],
      [0.09, -0.02],
      [0.0, -0.04],
    ].map(([a, b]) => new Vector2(a, b)),
    cup = new LatheGeometry(prof, 22),
    cups = [];
  for (let i = 0; i < NT; i++) cups.push(cup.clone().translate((i & 1 ? 1 : -1) * L.torchX, L.torchY - 0.1, L.torchZ[i >> 1]));
  const bronze = material({
    name: 'bronze',
    zone: 'int',
    side: DoubleSide,
    use: ['tNoise2', 'tStoneN', 'tStoneC'],
    pars: '',
    surface:
      'float n = texture2D(tNoise2, vP.xy*.06+vP.z*.05).x; s.albedo = mix(vec3(.30,.17,.07), vec3(.06,.10,.075), smoothstep(.45,.7,n)); s.metal = .85; s.rough = .38+.35*n;',
  });
  cor.add(
    fixed(cast(new Mesh(mergeGeometries(cups), bronze))),
    fixed(cast(new Mesh(sm.geometry(), stone('torchStick', 'int', { scale: 2, tint: 'vec3(.30,.20,.13)' })))),
  );

  // 물
  const wm = waterMaterial(pipe, 'water');
  const w1 = new Mesh(new PlaneGeometry(3.3, L.corrZ0 - L.slabZ + 1.2).rotateX(-Math.PI / 2), wm);
  w1.position.set(0, L.waterY, (L.corrZ0 + L.slabZ - 1.2) / 2);
  const wm2 = waterMaterial(pipe, 'waterCh');
  wm2.uniforms.uRip.value.set(0.9, 0.7);
  const w2 = new Mesh(new PlaneGeometry(C.r * 2, C.r * 2).rotateX(-Math.PI / 2), wm2);
  w2.position.set(C.x, L.waterY, C.z);
  w1.renderOrder = w2.renderOrder = 5;
  cor.add(w1);
  ch.add(w2);

  // 보물실을 그리지 않는 동안 문 너머를 막는 어둠
  const dark = new Mesh(
    new PlaneGeometry(4, 4),
    new ShaderMaterial({
      name: 'dark',
      vertexShader: 'void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'void main(){ gl_FragColor = vec4(0.,0.,0.,1.); }',
    }),
  );
  dark.position.set(0, FY + 1.5, L.slabZ - 1.3);
  cor.add(dark);

  return {
    group: g,
    cor,
    ch,
    dark,
    door,
    slabEye,
    fine: M.fine,
    coarse: M.coarse,
    fineCh: M.fineCh,
    coarseCh: M.coarseCh,
    slabPanel: panel,
    bodies,
    heads,
    spots,
    eyeU,
    headYaw,
    placeHeads,
    water: [w1, w2],
    mats: M,
  };
}
