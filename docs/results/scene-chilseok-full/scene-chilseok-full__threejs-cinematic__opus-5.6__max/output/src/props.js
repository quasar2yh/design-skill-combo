// 소와 청사초롱, 등불 무리
import * as THREE from 'three';
import { mat, mesh, v3, lerp, smooth, TAU } from './core.js';
import { rigid, Sheet, clothMat } from './people.js';

const { sin, cos, PI } = Math;
// three 도형 -> 인물과 같은 정점 형식
const conv = (g) => { const n = g.attributes.normal, a = new Float32Array(n.count * 4); for (let i = 0; i < n.count; i++) a.set([n.getX(i), n.getY(i), n.getZ(i), 0], i * 4); g.setAttribute('aN', new THREE.BufferAttribute(a, 4)); g.deleteAttribute('normal'); return g; };

const OX = /* glsl */`
  float n = texture(uNoise, vec2(q.x*.010, q.y*.013 + q.z*.004)).r, h = texture(uNoise, vec2(q.x*.022 + q.y*.006, q.y*.075 - q.x*.02)).a, A = clamp(length(fwidth(q))*.6, .05, 3.);
  alb = mix(vec3(.640, .430, .225), vec3(.480, .300, .155), smoothstep(.34, .80, n + (80. - q.y)*.0026));
  alb = mix(alb, vec3(.760, .580, .360), smoothstep(16., 6., abs(q.z))*smoothstep(78., 62., q.y)*.4);
  alb *= 1. - .10*smoothstep(.54, .68, h);
  float hr = texture(uNoise, vec2(q.x*.030 - q.y*.012, q.y*.006 + q.x*.004)).a; ink = max(ink, smoothstep(.68, .76, hr)*.16*smoothstep(.50, .62, n));                                                // 털결
  if (part > .5 && part < 1.5) alb = mix(vec3(.840, .720, .560), vec3(.300, .235, .215), smoothstep(137., 141., q.x - (q.y - 110.)*.15));
  if (part > 1.5 && part < 2.5) { alb = vec3(.225, .205, .215); id += 1.; }
  if (part > 2.5) { alb = mix(vec3(.620, .560, .470), vec3(.215, .200, .205), smoothstep(160., 172., q.y)); id += 2.; }
  vec2 e = vec2(q.x - 116.5, q.y - 140.5); float side = smoothstep(8.5, 10.5, abs(q.z));
  e = vec2(e.x*.90 - e.y*.42, e.x*.42 + e.y*.90); float ed = length(e/vec2(3.1, 2.1));       // 순한 눈
  alb = mix(alb, vec3(.860, .735, .560), smoothstep(2.3, 1.2, ed)*.55*side);
  ink = max(ink, line(ed, 1., A*.45)*side*.96); ink = max(ink, line(abs(length(e/vec2(3.9, 2.9)) - 1.) + max(-e.y, 0.)*.4, .10, A*.3)*side*.7);
  if (length(e - vec2(.9, .75)) < .62) ink *= .05;
  // 코뚜레와 고삐, 워낭 줄
  float r1 = abs(dot(q.xy - vec2(127., 119.), vec2(.737, -.676))), r2 = abs(dot(q.xy - vec2(83., 124.), vec2(.886, .464)));
  float cheek = abs(dot(q.xy - vec2(113., 130.), vec2(.62, .78))); cheek = (q.x > 100. && q.x < 127.) ? cheek : 99.;
  float rope = min(min(r1*step(115., q.x), q.x < 115. ? 99. : 99.), 99.); rope = q.x > 112. && q.y < 130. ? r1 : 99.; rope = min(rope, cheek);
  vec3 red = vec3(.700, .225, .180);
  vec3 eq = vec3(q.x - 99., q.y*.9689 - abs(q.z)*.2474 - 128.5, q.y*.2474 + abs(q.z)*.9689 - 57.);                         // 귀: 따로 먹선이 서고 안쪽은 그늘진다
  if (part < .5 && length(eq/vec3(4.6, 5.6, 11.)) < 1.14 - .05*cos(q.y*3.)) { rope = 99.; id += 5.; alb = mix(alb*1.05, vec3(.43, .27, .17), smoothstep(1.02, .72, length((eq.yz - vec2(.4, 1.))/vec2(3.3, 9.)) + (n - .5)*.5)*.72); }
  if (rope < 1.05) { alb = red; id += 3.; }
  if (r2 < 1.5 && q.x > 62. && q.x < 100.) { alb = red*(.85 + .3*step(.5, fract(q.y*.35 + q.z*.2))); id += 3.; }
  ink = max(ink, smoothstep(.05, .0, abs(fract(n*6. + q.y*.012) - .5) - .012)*.18*smoothstep(.4, .7, h));
  rim = .9;
`;

export function makeProps(geo, gone) {
  const G = new THREE.Group(); G.matrixAutoUpdate = false;
  const U0 = (id, lw = 1) => ({ uId: { value: id }, uLineW: { value: lw }, uGone: gone });
  const sheet = (nu, nv, closed, m) => { const S = new Sheet(nu, nv, closed, m); return S; };
  // ---- 소 ----
  const ox = new THREE.Group(); ox.matrixAutoUpdate = false; G.add(ox);
  const nod = { value: 0 }, ear = { value: 0 }, br = { value: 0 };
  const body = mesh(geo.ox, rigid('ox', OX, { ...U0(7), uNod: nod, uEar: ear, uBreath: br }, {
    ns: 2.4, vsHead: 'uniform float uNod, uEar, uBreath;',
    warp: /* glsl */`
      float bl = exp(-dot((p - vec3(-.06, .95, 0.))*vec3(1.3, 2.2, 0.), (p - vec3(-.06, .95, 0.))*vec3(1.3, 2.2, 0.))*2.2); p.z += n.z*uBreath*bl; p.y -= max(0., -n.y)*uBreath*bl;
      float ek = smoothstep(.15, .24, abs(p.z))*smoothstep(1.16, 1.22, p.y)*smoothstep(.88, .94, p.x); float el = ek*max(abs(p.z) - .145, 0.), es = .84 - .30*uEar; p.x -= el*es; p.y += el*(.50*uEar - .16); n.z += es*sign(p.z)*n.x*ek; n = normalize(n);   // 귀는 뒤로 누웠다가 가끔 까딱인다
      float hk = smoothstep(.55, 1.0, p.x), an = uNod*hk; vec2 pv = vec2(.62, 1.10), rr = p.xy - pv; float ca = cos(an), sa = sin(an); p.xy = pv + vec2(ca*rr.x - sa*rr.y, sa*rr.x + ca*rr.y); n.xy = vec2(ca*n.x - sa*n.y, sa*n.x + ca*n.y);`,
  }));
  ox.add(body);
  const cl = (name, id, surf, lw = .9) => clothMat(name, surf, U0(id, lw), {});
  const tail = sheet(6, 18, true, cl('tail', 11, 'alb = mix(vec3(.640, .400, .195), vec3(.20, .165, .155), smoothstep(.66, .74, v)); ink = max(ink, smoothstep(.72, .8, v)*smoothstep(.3, .5, abs(fract(u*5.) - .5))*.6);'));
  const bell = mesh(conv(new THREE.LatheGeometry([[.0, .052], [.012, .052], [.026, .040], [.033, .012], [.040, -.020], [.036, -.026], [0, -.024]].map(([x, y]) => new THREE.Vector2(x, y)), 14)), rigid('bell', 'alb = vec3(.820, .630, .250); ink = max(ink, line(abs(q.y + 1.2), .22, .12)*.6);', U0(12)));
  ox.add(tail.mesh, bell);

  // ---- 청사초롱 ----
  const lan = new THREE.Group(); lan.matrixAutoUpdate = false; G.add(lan);
  const curve = new THREE.CatmullRomCurve3([v3(0, -1.2, 0), v3(.01, .6, 0), v3(0, 1.55, 0), v3(.05, 2.06, 0), v3(.22, 2.30, 0), v3(.42, 2.28, 0), v3(.50, 2.16, 0)]);
  const pole = mesh(conv(new THREE.TubeGeometry(curve, 96, .017, 10)), rigid('pole', 'alb = vec3(.235, .195, .175)*(.8 + .5*texture(uNoise, vec2(q.y*.03, q.x*.02)).r);', U0(13)));
  const prof = []; for (let i = 0; i <= 20; i++) { const t = i / 20; prof.push(new THREE.Vector2(.060 + .088 * Math.pow(sin(PI * lerp(.10, .90, t)), .72), lerp(-.20, .20, t))); }
  const glow = { value: 1 };
  const silk = mesh(conv(new THREE.LatheGeometry(prof, 32)), mat({
    name: 'silk', side: THREE.DoubleSide, uniforms: { uGlowK: glow, uGone: gone },
    vs: /* glsl */`in vec4 aN; out vec3 vO, vN; void main(){ vO = position; vN = mat3(modelMatrix)*aN.xyz; gl_Position = projectionMatrix*viewMatrix*modelMatrix*vec4(position, 1.); }`,
    fs: /* glsl */`in vec3 vO, vN; uniform float uGlowK;
    void main(){
      float a = atan(vO.z, vO.x), y = vO.y/.20, n = texture(uNoise, vec2(a*.35, y*.3)).r, rib = abs(fract(a/TAU*12.) - .5)*2.;
      float seam = .06 + (n - .5)*.06;
      vec3 c = mix(vec3(.170, .345, .640), vec3(.860, .235, .165), smoothstep(seam - .02, seam + .02, y));      // 위는 붉은 사, 아래는 푸른 사
      float hot = exp(-pow((y - .02)*1.55, 2.)*1.2);
      c = mix(c*(.60 + .25*n), mix(c, vec3(1., .86, .56), .62)*1.12, hot*uGlowK);
      c *= 1. - .30*smoothstep(.86, .97, rib); c = mix(c, vec3(.16, .11, .10), smoothstep(.90, .96, abs(y))*.9);
      oCol = vec4(c, 1.); oInk = inkTag(mat3(viewMatrix)*normalize(vN), 14., .9);
    }`,
  }));
  const cord = mesh(conv(new THREE.CylinderGeometry(.006, .006, .12, 6)), rigid('cord', 'alb = vec3(.700, .225, .180);', U0(12))); cord.matrix.makeTranslation(0, .25, 0);
  const tassel = sheet(3, 10, false, cl('tassel', 15, 'alb = v < .22 ? vec3(.86, .68, .32) : vec3(.760, .215, .170); ink = max(ink, smoothstep(.55, .9, abs(fract(u*3.) - .5)*2.)*.4*step(.22, v));', .8));
  lan.add(pole); const head = new THREE.Group(); head.matrixAutoUpdate = false; lan.add(head); head.add(silk, tassel.mesh, cord);

  // 등불 무리(번짐): 종이에 스민 황토빛
  const halo = mesh(new THREE.PlaneGeometry(2, 2), mat({
    name: 'halo', blend: 'over', depthWrite: false, uniforms: { uP: { value: v3() }, uR: { value: 2.4 }, uC: { value: v3(.985, .715, .400) }, uA: { value: 1 } },
    vs: /* glsl */`uniform vec3 uP; uniform float uR; out vec2 vQ; void main(){ vQ = position.xy; vec4 v = viewMatrix*vec4(uP, 1.); v.xy += position.xy*uR; gl_Position = projectionMatrix*v; }`,
    fs: /* glsl */`in vec2 vQ; uniform vec3 uC; uniform float uA;
    void main(){ float n = texture(uNoise, vQ*.35 + .3).r, d = length(vQ)*(1. + (n - .5)*.5); float g = exp(-d*d*9.)*.42 + exp(-d*3.4)*.38*smoothstep(1., .55, d); oCol = vec4(uC, 1.)*min(g*uA, .9); oInk = vec4(0., 0., 0., min(g*uA, .9)*.3); }`,
  }), 30);
  G.add(halo);

  const M = new THREE.Matrix4(), lampP = v3();
  return {
    group: G, ox, lan, halo, lampP, glow,
    // 소: (x, y, z), 땅에서 offset. t: 세계 시간
    poseOx(x, y, z, yaw, t) {
      nod.value = .05 * sin(t * 1.1) - .05 + .06 * smooth(.6, 1, sin(t * .9 + 1)); ear.value = .9 * Math.exp(-(((t * .9) % 1.7 - .4) ** 2) / .006) + .10 * sin(t * 2.3); br.value = .018 * sin(t * 2.1);
      ox.matrix.makeRotationY(yaw).setPosition(x, y, z);
      const a = .22 * sin(t * 2.0) + .10 * sin(t * 3.7 + 1);                     // 꼬리
      for (let j = 0; j <= tail.nv; j++) {
        const s = j / tail.nv, r = s < .68 ? lerp(.030, .014, s / .68) : .014 + .034 * sin(PI * Math.min(1, (s - .68) / .32 * .86 + .06));
        const X = -.90 - .10 * sin(s * 2.2) + .02 * s, Y = 1.14 - .80 * s * (1 - .05 * s), Z = a * s * s * 1.1 + .03 * sin(s * 5 - t * 2.6) * s;
        for (let i = 0; i <= tail.nu; i++) { const th = (i / tail.nu) * TAU; tail.put(i, j, X + cos(th) * r, Y, Z + sin(th) * r); }
      }
      tail.done();
      bell.matrix.makeRotationZ(.16 * sin(t * 2.6)).setPosition(.965, .955 + .004 * sin(t * 2.6), .01);
      ox.updateMatrixWorld(true);
    },
    poseLantern(x, y, z, yaw, t) {
      lan.matrix.makeRotationY(yaw).setPosition(x, y, z);
      const sw = .085 * sin(t * 1.7) + .03 * sin(t * 2.9 + 1);
      head.matrix.makeRotationZ(sw).multiply(M.makeTranslation(0, -.30, 0)); head.matrix.premultiply(M.makeTranslation(.50, 2.16, 0));
      for (let j = 0; j <= tassel.nv; j++) { const s = j / tassel.nv; for (let i = 0; i <= tassel.nu; i++) { const k = (i / tassel.nu * 2 - 1) * (.012 + .014 * s); tassel.put(i, j, k + .03 * s * s * sin(t * 2.4 - s), -.205 - .20 * s, .004 * (i & 1)); } }
      tassel.done();
      lan.updateMatrixWorld(true); lampP.set(0, 0, 0).applyMatrix4(head.matrixWorld);
      halo.material.uniforms.uP.value.copy(lampP);
      glow.value = .92 + .05 * sin(t * 7.1) + .03 * sin(t * 12.7);
    },
  };
}
