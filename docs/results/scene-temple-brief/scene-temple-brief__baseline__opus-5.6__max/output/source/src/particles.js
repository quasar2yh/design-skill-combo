// 박쥐, 먼지, 빨려드는 낙엽, 떨어지는 돌부스러기. 모두 시각 t 로 위치가 정해진다.
import {
  AdditiveBlending,
  BufferAttribute,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  ShaderMaterial,
} from 'three';
import { quads } from './fire.js';
import { L } from './layout.js';
import { Mesher } from './geo.js';
import { mix, rng } from './math.js';
import { BEAM, COMMON, NT, SUN, TORCH, U } from './shading.js';
import { T } from './timeline.js';

/** 입에서 쏟아져 나오는 박쥐 떼 */
export function makeBats() {
  // 몸통(x=0) + 날개 마디 둘. aK: 날개 마디(0 몸통, 1 안쪽, 2 바깥쪽)
  const P = [],
    K = [],
    I = [],
    v = (x, y, z, k) => (P.push(x, y, z), K.push(k), P.length / 3 - 1),
    tri = (...a) => I.push(...a);
  const n = v(0, 0.02, 0.085, 0),
    t = v(0, 0, -0.08, 0),
    u = v(0, 0.035, 0, 0),
    b = v(0, -0.03, 0, 0),
    e1 = v(0.016, 0.055, 0.07, 0),
    e2 = v(-0.016, 0.055, 0.07, 0),
    l = v(0.024, 0, 0.01, 0),
    r = v(-0.024, 0, 0.01, 0);
  tri(n, u, l, n, r, u, t, l, u, t, u, r, n, l, b, n, b, r, t, b, l, t, r, b, n, e1, u, n, u, e2);
  for (const s of [1, -1]) {
    const a = v(s * 0.02, 0, 0.045, 1),
      c = v(s * 0.02, 0, -0.05, 1),
      d = v(s * 0.15, 0, 0.075, 1),
      e = v(s * 0.13, 0, -0.035, 1),
      m = v(s * 0.075, 0, -0.025, 1);
    tri(a, d, m, d, e, m, a, m, c);
    const d2 = v(s * 0.15, 0, 0.075, 2),
      e3 = v(s * 0.13, 0, -0.035, 2),
      f = v(s * 0.33, 0, -0.01, 2),
      g = v(s * 0.24, 0, -0.045, 2),
      h = v(s * 0.19, 0, -0.012, 2),
      q = v(s * 0.235, 0, 0.065, 2);
    tri(d2, q, h, q, f, g, q, g, h, d2, h, e3);
  }
  const N = 150,
    R = rng(909),
    a = new Float32Array(N * 4),
    c = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    a.set([T.bats + Math.pow(R(), 0.9) * 1.7, R() * 2 - 1, R(), R()], i * 4);
    c.set([R(), R() * 2 - 1, R() * 2 - 1, R()], i * 4);
  }
  const g = new InstancedBufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3));
  g.setAttribute('aK', new BufferAttribute(new Float32Array(K), 1));
  g.setIndex(I);
  g.setAttribute('aA', new InstancedBufferAttribute(a, 4));
  g.setAttribute('aB', new InstancedBufferAttribute(c, 4));
  g.instanceCount = N;
  const m = new Mesh(
    g,
    new ShaderMaterial({
      name: 'bats',
      side: DoubleSide,
      uniforms: Object.fromEntries(
        ['uTime', 'uSkyCol', 'uSunCol', 'uSunDir', 'uGroundCol', 'uSunMap', 'uSunMat', 'tGobo'].map((k) => [k, U[k]]),
      ),
      vertexShader: /* glsl */ `attribute float aK; attribute vec4 aA, aB; uniform float uTime; varying vec3 vN, vP; varying float vK, vS; float sat(float x){ return clamp(x,0.,1.); } ${SUN}
    vec3 path(float a){ float sp = 5.2 + 2.9*aB.x; float d = a*sp*(1.+.10*a); float out1 = smoothstep(5.6, 12.5, d); float ang = aA.y*3.14159; vec2 dir = vec2(cos(ang)*1.25, abs(sin(ang))*.95 + .18); float w = .42 + .42*aA.z;
      vec3 p = vec3(dir.x*w*.85, 1.28 + (dir.y-.45)*w*1.05, -4.6 + d); p.xy += dir*vec2(3.4,3.3)*out1*(.35+aB.w)*(1.+max(d-6.,0.)*.10); p += vec3(sin(a*9.+aB.y*9.), sin(a*11.+aB.z*9.), 0.)*.11*(.6+out1); p.y -= .55*smoothstep(3.6,0.,d); return p; }
    void main(){ float a = uTime - aA.x; vec3 p0 = path(a), p1 = path(a+.03), f = normalize(p1-p0), r = normalize(cross(vec3(0.,1.,0.), f)), u = cross(f,r); float bank = sin(a*5.+aB.z*6.)*.7; vec3 r2 = r*cos(bank)+u*sin(bank); u = cross(f,r2); r = r2;
      float ph = uTime*(58.+16.*aB.w) + aB.x*40., fl = sin(ph)*.95+.12, fl2 = sin(ph-.95)*1.05; vec3 q = position; float s = sign(q.x); vec3 n = vec3(0.,1.,0.);
      if(aK > .5){ float x = abs(q.x); float x1 = min(x, .14), x2 = max(x-.14, 0.); q.x = s*(x1*cos(fl) + x2*cos(fl+fl2*.75)); q.y += x1*sin(fl) + x2*sin(fl+fl2*.75); n = vec3(-s*sin(fl),cos(fl),0.); }
      float on = step(0., a)*step(a, 3.6); float sc = (1.05+.5*aB.w)*on; vec3 w = p0 + (r*q.x + u*q.y + f*q.z)*sc; vN = r*n.x+u*n.y; vP = w; vK = aK; vS = p0.z > .5 ? gobo(p0)*sunShadow(p0,0.,0.) : 0.; gl_Position = projectionMatrix*viewMatrix*vec4(w,1.); }`,
      fragmentShader: /* glsl */ `varying vec3 vN, vP; varying float vK, vS; uniform vec3 uSkyCol, uSunCol, uSunDir; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; float out1 = smoothstep(-2.5, 3., vP.z); vec3 al = mix(vec3(.030,.024,.022), vec3(.050,.036,.031), step(.5,vK)); float inMouth = smoothstep(5.,2.,vP.z); vec3 c = al*uSkyCol*(.55+.5*n.y+.35*abs(n.z))*(out1*1.1+.3)*(.75+.65*inMouth); float d = dot(n,uSunDir); c += al*uSunCol*vS*(max(d,0.)*.26 + step(.5,vK)*max(-d,0.)*.2); gl_FragColor = vec4(c, 1.); }`,
    }),
  );
  m.frustumCulled = false;
  return m;
}

/** 공기 중의 먼지: 카메라를 따라 반복되는 상자 안에 떠 있고, 빛 속에서만 드러난다 */
export function makeMotes(count, focus) {
  const R = rng(55),
    a = new Float32Array(count * 4),
    b = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    a.set([R(), R(), R(), R()], i * 4);
    b.set([R(), R()], i * 2);
  }
  const m = new Mesh(
    quads(count, { aA: [a, 4], aB: [b, 2] }),
    new ShaderMaterial({
      name: 'motes',
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: Object.fromEntries(
        [
          'uTime',
          'uSunDir',
          'uSunCol',
          'uSkyCol',
          'uGroundCol',
          'uSunMap',
          'uSunMat',
          'tGobo',
          'uTorchP',
          'uTorchC',
          'uTorchMap',
          'uTorchJit',
          'uDoor',
          'uBeamDir',
          'uBeamCol',
          'uOculus',
          'uCover',
          'uBeamMap',
          'uBeamMat',
          'uSpillP',
          'uSpillC',
        ]
          .map((k) => [k, U[k]])
          .concat([['uFocus', focus]]),
      ),
      vertexShader: /* glsl */ `attribute vec4 aA; attribute vec2 aB; uniform float uTime; uniform vec3 uSpillP, uSpillC; uniform vec2 uFocus; varying vec2 vUv; varying vec3 vC; ${COMMON.replace('float ign', 'float ignUnused')}${SUN}${TORCH}${BEAM}
    void main(){ vec3 box = cameraPosition.z < -26. ? vec3(7.,5.,7.) : vec3(5.,3.6,9.); vec3 c = cameraPosition + vec3(0.,.3,-box.z*.5); vec3 v = vec3(aB.x-.5, aB.y-.62, aA.w-.5)*.16; vec3 p = aA.xyz*box + v*uTime + vec3(sin(uTime*.7+aA.x*40.), cos(uTime*.6+aA.y*40.), sin(uTime*.5+aA.z*40.))*.09;
      vec3 o = c - box*.5; p = o + mod(p - o, box); vec3 e = vec3(0.);
      if(p.z > -1.){ e = uSunCol*gobo(p)*sunShadow(p,0.,0.)*.55 + uSkyCol*.05; } else if(p.z > uDoor.x-uDoor.w){ for(int i=0;i<${NT};i++){ vec3 d = uTorchP[i].xyz-p; e += uTorchC[i]/(dot(d,d)+.25)*.34; } } else { float b = beamMask(p); if(b>.002) b *= beamShadow(p,0.,0.); e = uBeamCol*b*.8; e += uSpillC*doorVis(uSpillP,p)*.5 + uBeamCol*.004; }
      vec4 q = viewMatrix*vec4(p,1.); float z = -q.z; float s = .0022 + .0042*aA.w*aA.w; float coc = clamp(abs(z-uFocus.x)/max(z,.05)*uFocus.y, 0., 1.); float s2 = s + z*(.00035 + coc*.0105); vC = e*(s*s)/(s2*s2)*smoothstep(.15,.6,z)*smoothstep(8.,4.5,z)*(.55+.45*sin(uTime*(1.5+3.*aB.x)+aB.y*30.)); vUv = uv; q.xy += (uv-.5)*2.*s2; gl_Position = projectionMatrix*q; }`,
      fragmentShader:
        'varying vec2 vUv; varying vec3 vC; void main(){ float d = length(vUv-.5)*2.; gl_FragColor = vec4(vC*smoothstep(1.,.35,d), 1.); }',
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 30;
  return m;
}

/** 신전이 들이마시는 숨: 낙엽이 입 쪽으로 끌려간다 */
export function makeLeaves() {
  const N = 90,
    R = rng(414),
    a = new Float32Array(N * 4),
    b = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    a.set([R(), R(), R(), R()], i * 4);
    b.set([R(), R(), R(), R()], i * 4);
  }
  const g = quads(N, { aA: [a, 4], aB: [b, 4] });
  const m = new Mesh(
    g,
    new ShaderMaterial({
      name: 'fallLeaves',
      side: DoubleSide,
      uniforms: {
        uTime: U.uTime,
        uSkyCol: U.uSkyCol,
        uSunCol: U.uSunCol,
        uSunDir: U.uSunDir,
        uSunMap: U.uSunMap,
        uSunMat: U.uSunMat,
        tGobo: U.tGobo,
        uGroundCol: U.uGroundCol,
        uIn: { value: T.inhale },
      },
      vertexShader: /* glsl */ `attribute vec4 aA, aB; uniform float uTime, uIn; varying vec2 vUv; varying vec3 vC; varying vec3 vN; float sat(float x){ return clamp(x,0.,1.); } ${SUN}
    void main(){ float life = 4.2 + aB.w*2.; float ph = uTime/life + aA.w; float k = fract(ph), cyc = floor(ph); vec3 r = fract(aA.xyz + cyc*vec3(.37,.71,.53)); vec3 s = vec3((r.x-.5)*9., 2.2 + r.y*4.8, 2.5 + r.z*14.); float age = k*life; vec3 p = s + vec3(sin(age*1.9+aB.x*9.)*.45, -age*(.5+.3*aB.y), cos(age*1.5+aB.z*9.)*.35);
      float pull = smoothstep(uIn, uIn+1.6, uTime)*smoothstep(0.,.8,k); vec3 mouth = vec3(0., 1.2, -2.5); vec3 d = mouth - p; float far = length(d); p = mix(p, mouth + (p-mouth)*vec3(.12,.2,.1), pow(pull, 2.2)*smoothstep(0.,1.,k)*smoothstep(18.,4.,far)); p.y = max(p.y, .10 + .05*aB.x);
      float spin = age*(2.5+3.*aB.x)*(1.+2.*pull) + aB.y*9.; vec3 ax = normalize(aB.xyz-.5+1e-3); vec3 q = vec3((uv.x-.5)*.055, 0., (uv.y-.5)*.12)*(.7+.7*aB.w)*smoothstep(0.,.06,k)*smoothstep(1.,.95,k); float c = cos(spin), sn = sin(spin); q = q*c + cross(ax,q)*sn + ax*dot(ax,q)*(1.-c); vec3 n = vec3(0.,1.,0.); n = n*c + cross(ax,n)*sn + ax*dot(ax,n)*(1.-c);
      vec3 w = p + q; float v = p.z > 0. ? gobo(p)*sunShadow(p,0.,0.) : 0.; vec3 al = mix(vec3(.20,.13,.035), vec3(.10,.15,.03), step(.55,aB.z)); vC = al*(uSkyCol*smoothstep(-2.,3.,p.z) + uSunCol*v*(.25+.75*abs(dot(n,uSunDir)))*.8); vUv = uv; vN = n; gl_Position = projectionMatrix*viewMatrix*vec4(w,1.); }`,
      fragmentShader:
        'varying vec2 vUv; varying vec3 vC; varying vec3 vN; void main(){ vec2 p = vUv*2.-1.; if(abs(p.x) > (1.-p.y*p.y)*.95) discard; gl_FragColor = vec4(vC*(1.-.3*exp(-abs(p.x)*18.)), 1.); }',
    }),
  );
  m.frustumCulled = false;
  return m;
}

/** 석문이 내려올 때 쏟아지는 돌부스러기 */
export function makeDebris() {
  const N = 230,
    R = rng(77),
    m0 = new Mesher();
  m0.block(0, 0, 0, 1, 0.8, 1.2, { r: 0.22, seg: 1, fine: false, amp: 0.1, chip: 0.1, rnd: 0.3 });
  const base = m0.geometry(),
    a = new Float32Array(N * 4),
    b = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const atDoor = R() < 0.62,
      late = R();
    const x = atDoor ? (R() < 0.7 ? (R() < 0.5 ? -1 : 1) * mix(0.75, 1.15, R()) : mix(-1, 1, R())) : mix(-1.1, 1.1, R()),
      z = atDoor ? L.slabZ + 0.06 + R() * 0.3 : mix(-15, -25, R()),
      y = atDoor ? 2.7 : mix(3.2, 4.6, R());
    a.set([x, L.floorY + y, z, T.door + (atDoor ? late * 2.9 : 0.05 + late * late * 2.6)], i * 4);
    b.set([R(), R(), R(), R()], i * 4);
  }
  const g = new InstancedBufferGeometry();
  g.index = base.index;
  g.setAttribute('position', base.attributes.position);
  g.setAttribute('normal', base.attributes.normal);
  g.setAttribute('aA', new InstancedBufferAttribute(a, 4));
  g.setAttribute('aB', new InstancedBufferAttribute(b, 4));
  g.instanceCount = N;
  const m = new Mesh(
    g,
    new ShaderMaterial({
      name: 'debris',
      uniforms: { uTime: U.uTime, uTorchP: U.uTorchP, uTorchC: U.uTorchC },
      vertexShader: /* glsl */ `attribute vec4 aA, aB; uniform float uTime; varying vec3 vP, vN; varying float vS; void main(){ float t = uTime - aA.w, fl = ${(L.floorY + 0.02).toFixed(3)}, h = aA.y - fl, g = 9.4, t1 = sqrt(2.*h/g), v1 = g*t1*(.16+.14*aB.y), t2 = 2.*v1/g; float tt = clamp(t, 0., t1+t2); vec3 p = aA.xyz; vec2 dr = (aB.xz-.5)*vec2(.5,.7); if(tt < t1) p.y -= .5*g*tt*tt; else { float s = tt-t1; p.y = fl + v1*s - .5*g*s*s; } p.xz += dr*max(tt-t1*.1, 0.)*.8; float sp = tt*(6.+14.*aB.w), c = cos(sp), sn = sin(sp); vec3 ax = normalize(aB.zxy-.5+1e-3); float sc = (.010+.050*aB.y*aB.y*aB.y)*step(0., t); vec3 q = position*sc; q = q*c + cross(ax,q)*sn + ax*dot(ax,q)*(1.-c); vec3 n = normal*c + cross(ax,normal)*sn + ax*dot(ax,normal)*(1.-c); vP = p+q; vN = n; vS = aB.x; gl_Position = projectionMatrix*viewMatrix*vec4(vP,1.); }`,
      fragmentShader: `varying vec3 vP, vN; varying float vS; uniform vec4 uTorchP[${NT}]; uniform vec3 uTorchC[${NT}]; void main(){ vec3 n = normalize(vN), c = vec3(.004); for(int i=0;i<${NT};i++){ vec3 d = uTorchP[i].xyz-vP; float d2 = dot(d,d); c += uTorchC[i]*(.15+max(dot(n,d)/sqrt(d2),0.))/(d2+.12); } gl_FragColor = vec4(c*mix(.16,.34,vS), 1.); }`,
    }),
  );
  m.frustumCulled = false;
  return m;
}
