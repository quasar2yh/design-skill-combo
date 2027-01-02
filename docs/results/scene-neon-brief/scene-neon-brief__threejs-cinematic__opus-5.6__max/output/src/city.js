// Everything beyond the railing: sky, drowned towers, and the only moon this city gets to see,
// which is an advertisement.

import * as THREE from 'three';
import { bind } from './materials.js';
import { NOISE, CODEC, OUT } from './glsl.js';
import { rng } from './util.js';

export const MOON = { x: 1.1, y: 16.2, z: -95, r: 8.3, w: 21.5, h: 34.5, y0: -5 };

const SKYV = /* glsl */ `out vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix*mat4(mat3(viewMatrix))*vec4(position, 1.); gl_Position = p.xyww; gl_Position.z = p.w*.999999; }`;
const SKYF = /* glsl */ `
vec3 skyColor(vec3 d){
  float y = d.y;
  vec3 zen = vec3(.0042, .0068, .0086), hor = vec3(.030, .043, .043);
  vec3 c = mix(hor, zen, smoothstep(-.05, .75, y));
  // low cloud lit from below by the districts
  vec2 q = d.xz/max(y + .12, .05);
  float n = fbm(q*.55 + 3.1) ;
  c *= .72 + .75*smoothstep(.32, .75, n);
  c += vec3(.020, .0075, .004)*exp(-6.*abs(y - .04))*(.5 + .5*sin(atan(d.x, d.z)*3. + 1.));
  return c;
}`;
const SKYFR = /* glsl */ `precision highp float; in vec3 vD; layout(location = 0) out vec4 o; ${NOISE}${CODEC}${OUT}${SKYF} void main(){ vec3 d = normalize(vD); o = fin(skyColor(d), cameraPosition + d*400.); }`;

const TV = /* glsl */ `
in vec4 info; out vec3 vP; out vec3 vN; flat out vec4 vI;
void main(){ vP = position; vN = normal; vI = info; gl_Position = projectionMatrix*viewMatrix*vec4(position, 1.); }`;
const TF = /* glsl */ `
precision highp float; in vec3 vP; in vec3 vN; flat in vec4 vI; layout(location = 0) out vec4 o; uniform float uTime;
${NOISE}${CODEC}${OUT}
void main(){
  vec3 c = vec3(.0036, .0046, .0052);
  if (abs(vN.y) < .5) {
    vec2 g = (abs(vN.x) > .5 ? vP.zy : vP.xy), cs = vec2(vI.y, 3.3);
    vec2 q = g/cs, id = floor(q), f = fract(q), w = fwidth(q);
    float bay = floor(id.x/5.), fl = hash12(vec2(id.y*1.7, vI.x*91.)), h = hash12(id + vI.x*37.);
    float office = step(.90, fl), on = max(step(1. - vI.z, h), office*step(.25, h));
    vec2 b = smoothstep(vec2(.10, .22) - w, vec2(.10, .22) + w, f)*(1. - smoothstep(vec2(.90, .80) - w, vec2(.90, .80) + w, f));
    float m = mix(b.x*b.y, .46, smoothstep(.5, 1.4, max(w.x, w.y)));
    float k = hash12(id*1.31 + vI.x*11.);
    vec3 col = mix(vec3(1., .58, .25), vec3(.50, .86, 1.), step(.62, mix(k, fl, office*.9)));
    c += col*on*m*(.10 + .42*k*k);
    // service spines: thin vertical light lines that give the towers their scale
    float e = abs(fract(g.x/(cs.x*8.) + vI.x) - .5)*cs.x*8., ew = fwidth(g.x);
    c += mix(vec3(.9, .12, .05), vec3(.1, .75, .85), step(.5, fract(vI.x*7.3)))*smoothstep(.16 + ew, .05, e)*min(1., .22/max(ew, .05))*.5*step(.55, fract(vI.x*3.7));
    float band = smoothstep(.06, .0, abs(fract(vP.y/(cs.y*9.) + vI.x) - .5)); c *= 1. - .85*band;
  }
  o = fin(c, vP);
}`;

const MV = /* glsl */ `out vec2 vL; out vec3 vP; void main(){ vL = position.xy; vP = (modelMatrix*vec4(position, 1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vP, 1.); }`;
const MF = /* glsl */ `
precision highp float; in vec2 vL; in vec3 vP; layout(location = 0) out vec4 o;
uniform sampler2D uMoon, uAtlas; uniform float uTime, uAd, uGlitch; uniform vec4 uB, uT1, uT2, uT3; // uB: r, cy, w, h
${NOISE}${CODEC}${OUT}
vec3 board(vec2 p){
  vec2 m = (p - vec2(0., uB.y))/(uB.x*2.) + .5;
  vec3 c = vec3(.006, .010, .016);
  // a few printed stars
  vec2 sc = floor(p/.155); float s = hash12(sc); c += vec3(.5, .6, .7)*step(.9965, s)*.9*(.6 + .4*sin(uTime*2. + s*900.));
  if (m.x > 0. && m.y > 0. && m.x < 1. && m.y < 1.) { vec3 t = texture(uMoon, m).rgb; c = max(c*(1. - step(.006, t.r)), t*1.0); }
  return c;
}
float line(vec2 p, vec4 reg, vec2 c, float hgt){
  float asp = reg.z*float(textureSize(uAtlas, 0).x)/(reg.w*float(textureSize(uAtlas, 0).y));
  vec2 q = (p - c)/vec2(hgt*asp, hgt) + .5; if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) return 0.;
  return texture(uAtlas, reg.xy + q*reg.zw).r;
}
void main(){
  const float P = .155;                               // LED pitch in metres
  vec2 cell = floor(vL/P), q = fract(vL/P) - .5; vec2 c0 = (cell + .5)*P;
  vec2 mod_ = floor(vL/2.48);                         // cabinets
  float mh = hash12(mod_ + 7.3);
  // one cabinet loses sync now and then
  float sl = step(.985 - .05*uGlitch, hash12(vec2(floor(c0.y/.62), floor(uTime*9.))))*uGlitch;
  vec2 p = c0 + vec2(sl*(hash11(floor(uTime*9.)) - .5)*3., 0.);
  vec3 c = board(p)*vec3(1.0, .965, .86);
  // the sales line, revealed column by column
  float rv = smoothstep(0., .03, uAd*1.05 - (c0.x/uB.z + .5));
  float t1 = max(line(c0, uT1, vec2(0., 5.35), 3.3), line(c0, uT3, vec2(0., 2.05), 3.3)), t2 = line(c0, uT2, vec2(0., -.75), 1.15);
  c = mix(c, vec3(1.0, .93, .78)*1.25, t1*rv);
  c = mix(c, vec3(1.5, .20, .07), t2*rv*(.62 + .38*step(.5, fract(uTime*1.2))));
  float scan = .93 + .07*sin((c0.y*1.7 - uTime*5.5)); c *= scan;
  c *= .93 + .12*mh; if (mh > .982) c *= .10;
  float w = max(fwidth(vL.x), fwidth(vL.y))/P;
  float dot_ = mix(smoothstep(.52, .30, max(abs(q.x), abs(q.y)))*1.45, 1., smoothstep(.10, .30, w));
  vec2 sg = abs(fract(vL/2.48) - .5); float seam = smoothstep(.5 - .012 - w*.02, .5, max(sg.x, sg.y));
  c *= dot_*(1. - .30*seam);
  o = fin(c*2.15, vP);
}`;

export function buildCity(A) {
  const group = new THREE.Group();
  const sky = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: SKYV, fragmentShader: SKYFR, side: THREE.BackSide, depthWrite: false, uniforms: bind() }));
  sky.frustumCulled = false; sky.renderOrder = 1e6;
  group.add(sky);

  // ---- towers ----
  const R = rng(2077);
  const P = [], N = [], I = [], ix = [];
  const lights = []; // aviation beacons [x,y,z,phase]
  const box = (x, y0, z, w, h, d, cw, dens) => {
    const s = R(), v = P.length / 3, x0 = x - w / 2, x1 = x + w / 2, y1 = y0 + h, z0 = z - d / 2, z1 = z + d / 2;
    const f = (a, b, c, e, n) => { const k = P.length / 3; P.push(...a, ...b, ...c, ...e); for (let i = 0; i < 4; i++) { N.push(...n); I.push(s, cw, dens, 0); } ix.push(k, k + 1, k + 2, k, k + 2, k + 3); };
    f([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]);
    f([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]);
    f([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]);
    f([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]);
    f([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]);
    return v;
  };
  // the tower that carries the billboard
  box(MOON.x, -60, MOON.z - 9, 30, 150, 16, 2.6, 0.10);
  box(MOON.x - 9, 90, MOON.z - 9, 9, 40, 12, 2.6, 0.10);
  box(MOON.x + 4, 90, MOON.z - 10, 14, 70, 10, 2.6, 0.12);
  // mega blocks leaning over the alley
  const mega = [[-17, -30, 15, 120, 15], [15.5, -24, 13, 92, 14], [-15, 14, 13, 105, 16], [17, 16, 14, 130, 14], [-24, -66, 18, 170, 18], [25, -60, 16, 150, 18], [12.5, -52, 9, 66, 9], [-11.5, -50, 8, 52, 8], [-40, -95, 24, 210, 24], [44, -100, 26, 190, 26]];
  for (const [x, z, w, h, d] of mega) {
    box(x, -50, z, w, h + 50, d, 2.2 + R() * 1.6, 0.10 + R() * 0.12);
    box(x + (R() - 0.5) * w * 0.3, h, z, w * 0.6, h * 0.22, d * 0.6, 2.4, 0.12);
    lights.push([x, h * 1.22 + 1, z, R()]);
  }
  for (let i = 0; i < 46; i++) {
    const a = (R() - 0.5) * 1.9, r = 120 + R() * 240, x = Math.sin(a) * r, z = -Math.cos(a) * r;
    if (Math.abs(x - MOON.x) < 22 && z > -130) continue;
    const h = 40 + R() * R() * 260, w = 14 + R() * 26;
    box(x, -60, z, w, h + 60, 14 + R() * 20, 2.6 + R() * 2, 0.10 + R() * 0.14);
    if (h > 110) lights.push([x, h + 2, z, R()]);
  }
  // sky bridges between the megablocks, high above the roofs
  box(-1, 57, -33, 34, 5, 5, 3, 0.5); box(0, 78, 9, 36, 6, 6, 3, 0.4); box(2, 43, -62, 48, 4, 5, 3, 0.45);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('info', new THREE.Float32BufferAttribute(I, 4)); g.setIndex(ix);
  const towers = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: TV, fragmentShader: TF, uniforms: bind() }));
  towers.frustumCulled = false; towers.renderOrder = 9e5;
  group.add(towers);

  // ---- billboard ----
  const t1 = A.alloc('ad1', 210, 100), t3 = A.alloc('ad3', 410, 100), t2 = A.alloc('ad2', 620, 56);
  A.paint(t1, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; A.text(c, 'bhs', '달로', w / 2, h * 0.84, 100); });
  A.paint(t3, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; A.text(c, 'bhs', '떠나세요', w / 2, h * 0.84, 100); });
  A.paint(t2, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; A.text(c, 'bhs', '마지막 모집 · 마감 하루 전', w / 2, h * 0.8, 50); });
  const reg = (r) => new THREE.Vector4(r.uv[0], r.uv[1], r.uv[2] - r.uv[0], r.uv[3] - r.uv[1]);
  const bm = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: MV, fragmentShader: MF,
    uniforms: bind({ uMoon: { value: null }, uAd: { value: 0 }, uGlitch: { value: 0 }, uB: { value: new THREE.Vector4(MOON.r, MOON.y, MOON.w, MOON.h) }, uT1: { value: reg(t1) }, uT2: { value: reg(t2) }, uT3: { value: reg(t3) } }),
  });
  const pg = new THREE.PlaneGeometry(MOON.w, MOON.h); pg.translate(0, MOON.y0 + MOON.h / 2, 0);
  const board = new THREE.Mesh(pg, bm);
  board.position.set(MOON.x, 0, MOON.z); board.renderOrder = 8e5;
  group.add(board);
  return { group, board, sky, towers, lights };
}
