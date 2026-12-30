// 밤하늘: 쪽빛 번짐, 은하수 띠, 별, 천상열차분야지도식 별자리, 칠석의 상현달
import {
  Mesh, SphereGeometry, ShaderMaterial, BackSide, Points, BufferGeometry, BufferAttribute, Group,
  PlaneGeometry, Vector3, CustomBlending, OneFactor, SrcAlphaFactor, OneMinusSrcAlphaFactor, Color, DoubleSide,
} from 'three';
import { U } from '../core/paint.js';
import { rng, clamp } from '../core/util.js';

const R = 420;
const D2R = Math.PI / 180;
export const skyDir = (azDeg, elDeg, r = 1) => {
  const a = azDeg * D2R, e = elDeg * D2R;
  return new Vector3(Math.sin(a) * Math.cos(e) * r, Math.sin(e) * r, -Math.cos(a) * Math.cos(e) * r);
};

// 은하수 중심선 (고도 → 방위). 셰이더와 별 뿌리기가 같은 식을 쓴다.
const bandCenter = (e) => 0.3 * Math.sin(2.4 * e) * Math.exp(-e) - 0.35 * e * e;
const bandWidth = (e) => 0.12 + 0.11 * e;

export const ALTAIR = { az: -17.5, el: 27 };
export const VEGA = { az: 20, el: 38 };
export const MOON = { az: 20.5, el: 13.2 };

function dome() {
  const m = new ShaderMaterial({
    side: BackSide, depthWrite: false, depthTest: false,
    uniforms: { ...U, uStarUp: { value: 0 } },
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position,1.0); gl_Position = p; }`,
    fragmentShader: /* glsl */ `
      #define sq(x) ((x)*(x))
      varying vec3 vD; uniform sampler2D uNoise, uFlow; uniform float uLoop;
      float ce(float e){ return 0.3*sin(2.4*e)*exp(-e) - 0.35*e*e; }
      void main(){
        vec3 d = normalize(vD);
        float el = asin(clamp(d.y,-1.0,1.0)), az = atan(d.x,-d.z);
        float b1 = texture2D(uNoise, vec2(az*0.42, el*0.62)).r;
        float b2 = texture2D(uNoise, vec2(az*1.5+0.3, el*1.9)).g;
        // 쪽물 번짐: 지평선 쪽은 옅은 쪽빛, 위로 갈수록 감색
        vec3 hor = vec3(0.0225,0.0560,0.1450), mid = vec3(0.0085,0.0205,0.0760), zen = vec3(0.0042,0.0088,0.0380);
        float e2 = el + (b1-0.5)*0.22 + (b2-0.5)*0.05;
        vec3 c = mix(hor, mid, smoothstep(-0.03,0.40,e2));
        c = mix(c, zen, smoothstep(0.30,1.05,e2));
        c *= 0.80 + 0.40*b1;

        // 은하수
        float w = 0.12 + 0.11*el;
        float warp = texture2D(uNoise, vec2(el*0.8+uLoop, az*0.7)).r - 0.5;
        float x = (az - ce(el) + warp*0.13)/w;
        float n1 = texture2D(uNoise, vec2(el*0.75+uLoop, x*0.21+0.13)).r;
        float n2 = texture2D(uNoise, vec2(el*2.4+uLoop*2.0, x*0.46+0.61)).g;
        vec3 f1 = texture2D(uFlow, vec2(el*1.25+uLoop, x*0.30+0.5)).rgb;
        vec3 f2 = texture2D(uFlow, vec2(el*2.2+uLoop*2.0, x*0.52+0.21)).rgb;
        float up = smoothstep(-0.02,0.06,el);
        float body = exp(-x*x*0.95), core = exp(-x*x*3.6);
        float dens = smoothstep(0.28,0.78, n1*0.68+n2*0.32);
        float rift = exp(-sq((x-0.10-(n1-0.5)*1.6)/0.20))*smoothstep(0.35,0.62,n2)*smoothstep(0.05,0.45,el);
        vec3 cool = vec3(0.060,0.135,0.330), lilac = vec3(0.115,0.100,0.260), warm = vec3(0.56,0.47,0.33);
        vec3 mw = mix(cool, lilac, smoothstep(0.42,0.70,n2)*0.55)*body*(0.30+0.95*dens);
        mw += warm*core*(0.05+0.50*dens*dens);
        mw *= 1.0 - 0.70*rift;
        // 결 따라 그은 금니·은니 세필
        mw += vec3(1.0,0.74,0.36)*f1.r*body*(0.11+0.30*dens);
        mw += vec3(0.60,0.78,1.0)*f2.r*body*0.10;
        mw += vec3(0.40,0.56,0.95)*f1.g*body*0.13;
        mw += vec3(1.0,0.92,0.76)*pow(f2.b,1.4)*body*(0.25+0.6*dens);
        c += mw*up;
        // 강이 하늘로 이어지는 지평선의 빛
        float hz = exp(-sq(az/0.26))*exp(-sq((el-0.015)/0.055));
        c += vec3(0.40,0.46,0.58)*hz*0.30;
        gl_FragColor = vec4(c,1.0);
      }`,
  });
  const mesh = new Mesh(new SphereGeometry(R, 48, 32), m);
  mesh.renderOrder = -100;
  mesh.frustumCulled = false;
  return mesh;
}

function stars() {
  const r = rng(2024);
  const N = 5200;
  const p = new Float32Array(N * 3), a = new Float32Array(N * 4), c = new Float32Array(N * 3);
  const tones = [[1, 0.93, 0.78], [0.8, 0.89, 1], [1, 0.98, 0.94], [1, 0.8, 0.55]];
  for (let i = 0; i < N; i++) {
    let az, el;
    if (r() < 0.62) {
      el = Math.pow(r(), 0.8) * 1.35;
      az = bandCenter(el) + r.gauss() * bandWidth(el) * 0.85;
    } else {
      el = Math.asin(r.range(0.0, 1));
      az = r.range(-1.9, 1.9);
    }
    const v = skyDir(az / D2R, el / D2R, R * 0.96);
    p.set([v.x, v.y, v.z], i * 3);
    const m = Math.pow(r(), 7);
    a[i * 4] = 1.15 + m * 4.2 + r() * 0.75;                     // 지름(px@1080)
    a[i * 4 + 1] = 0.30 + 0.45 * r() + m * 0.8;                 // 밝기
    a[i * 4 + 2] = r();                                          // 위상
    a[i * 4 + 3] = Math.floor(r.range(3, 15));                   // 한 바퀴에 깜빡이는 횟수(정수)
    c.set(r.pick(tones), i * 3);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(p, 3));
  g.setAttribute('aS', new BufferAttribute(a, 4));
  g.setAttribute('aC', new BufferAttribute(c, 3));
  const m = new ShaderMaterial({                                          // transparent를 켜지 않아야 인물보다 먼저 그려진다
    depthWrite: false, depthTest: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneFactor,
    uniforms: { ...U },
    vertexShader: /* glsl */ `
      attribute vec4 aS; attribute vec3 aC; varying vec4 vC; uniform vec2 uRes; uniform float uLoop;
      void main(){
        vec4 q = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position,1.0);
        gl_Position = q;
        float s = aS.x * uRes.y/1080.0;
        float tw = 0.72 + 0.28*sin(6.2831853*(aS.w*uLoop + aS.z));
        gl_PointSize = max(s*1.9, 1.6);
        vC = vec4(aC, aS.y*tw*min(1.0, s*s*0.6+0.35));
      }`,
    fragmentShader: `varying vec4 vC; void main(){ vec2 q = gl_PointCoord*2.0-1.0; float d = length(q); float a = smoothstep(1.0,0.0,d); a = a*a*1.7; gl_FragColor = vec4(vC.rgb*vC.a*a, 1.0); }`,
  });
  const pts = new Points(g, m);
  pts.renderOrder = -98;
  pts.frustumCulled = false;
  return pts;
}

// 별자리: 하고(견우성), 직녀, 남두, 천진(하늘 나루), 우수, 여수, 천시원의 담장
const CONST = [
  { s: [[-16.2, 30.0], [-17.5, 27], [-18.4, 24.2]], e: [[0, 1], [1, 2]], k: 1, hero: 1 },
  { s: [[20, 38], [22.4, 35.4], [18.3, 34.9]], e: [[0, 1], [1, 2], [2, 0]], k: 1, hero: 0 },
  { s: [[-14.5, 9.6], [-12.3, 8.9], [-11.6, 11.2], [-13.9, 12.1], [-9.6, 13.0], [-7.9, 15.0]], e: [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4], [4, 5]] },
  { s: [[-13, 47], [-9, 49.4], [-4.4, 50.2], [0.4, 49], [3.6, 46.2], [-0.6, 45.6], [-4.8, 46.4], [-9, 45.6]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]] },
  { s: [[-27, 13], [-28.6, 15.2], [-26.3, 16.4], [-29.4, 18.4], [-25.6, 19.4], [-30.6, 20.6]], e: [[0, 1], [0, 2], [1, 2], [2, 3], [2, 4], [3, 5]] },
  { s: [[-28, 33], [-26, 35], [-29.3, 36.2], [-27.3, 38.4]], e: [[0, 1], [1, 2], [2, 3]] },
  { s: [[40.5, 15], [42.2, 19], [44, 23.2], [44.6, 27.6], [44, 32.4], [41.8, 36.6]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]] },
  { s: [[6.6, 27.5], [9.4, 29.4], [12.2, 28.6], [11.6, 25.6]], e: [[0, 1], [1, 2], [2, 3]] },
  { s: [[-37, 24], [-39, 27.4], [-36.4, 29.6], [-40, 32]], e: [[0, 1], [1, 2], [2, 3]] },
  { s: [[50, 17], [52.4, 20], [49.8, 23.2], [53, 26]], e: [[0, 1], [1, 2], [2, 3]] },
];

function constellations() {
  const pos = [], uv = [], att = [];
  const idx = [];
  const add = (c, ax, ay, hw, hh, kind, hero) => {
    const b = pos.length / 3;
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const q = c.clone().addScaledVector(ax, sx * hw).addScaledVector(ay, sy * hh);
      pos.push(q.x, q.y, q.z);
      uv.push(sx, sy);
      att.push(kind, hero);
    }
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  };
  for (const g of CONST) {
    const P = g.s.map(([a, e]) => skyDir(a, e, R * 0.955));
    const hero = g.hero === undefined ? 0 : 1;
    for (const [i, j] of g.e) {
      const a = P[i], b = P[j];
      const mid = a.clone().add(b).multiplyScalar(0.5);
      const ax = b.clone().sub(a);
      const L = ax.length();
      ax.normalize();
      const ay = ax.clone().cross(mid.clone().normalize()).normalize();
      const gap = R * 0.0072;
      add(mid, ax, ay, L / 2 - gap, R * 0.00125, 0, hero);
    }
    P.forEach((p, i) => {
      const n = p.clone().normalize();
      const ax = new Vector3(0, 1, 0).cross(n).normalize();
      const ay = n.clone().cross(ax);
      const main = hero && i === (g.hero === 1 ? 1 : 0);
      if (!main) add(p, ax, ay, R * 0.0062, R * 0.0062, 1, hero);
    });
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(Float32Array.from(pos), 3));
  g.setAttribute('uv', new BufferAttribute(Float32Array.from(uv), 2));
  g.setAttribute('aK', new BufferAttribute(Float32Array.from(att), 2));
  g.setIndex(idx);
  const m = new ShaderMaterial({
    side: DoubleSide, depthWrite: false, depthTest: false, blending: CustomBlending, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor,
    uniforms: { ...U, uHero: { value: 1 }, uOther: { value: 1 } },
    vertexShader: `attribute vec2 aK; varying vec2 vU, vK; void main(){ vU = uv; vK = aK; gl_Position = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `
      varying vec2 vU, vK; uniform float uHero, uOther;
      void main(){
        float a;
        if (vK.x < 0.5) { a = smoothstep(1.0,0.25,abs(vU.y))*smoothstep(1.0,0.96,abs(vU.x))*0.36; }
        else { float d = length(vU); float w = fwidth(d)*1.1; a = (smoothstep(0.095+w,0.095,abs(d-0.74)))*0.95 + smoothstep(0.34,0.10,d)*0.75; }
        float k = mix(uOther*0.60, uHero, vK.y);
        gl_FragColor = vec4(vec3(0.86,0.60,0.25)*(1.0+0.35*vK.y), clamp(a*k,0.0,1.0));
      }`,
  });
  const mesh = new Mesh(g, m);
  mesh.renderOrder = -97;
  mesh.frustumCulled = false;
  return mesh;
}

function glowSprite(dir, sizeDeg, frag, uniforms = {}, order = -96) {
  const s = Math.tan(sizeDeg * D2R) * R * 0.95;
  const m = new ShaderMaterial({
    depthWrite: false, depthTest: false,
    blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
    uniforms: { ...U, ...uniforms },
    vertexShader: `varying vec2 vU; void main(){ vU = uv*2.0-1.0; gl_Position = projectionMatrix * mat4(mat3(viewMatrix)) * vec4((modelMatrix*vec4(position,1.0)).xyz,1.0); }`,
    fragmentShader: '#define sq(x) ((x)*(x))\n' + frag,
  });
  const q = new Mesh(new PlaneGeometry(2 * s, 2 * s), m);
  q.position.copy(dir).multiplyScalar(R * 0.95);
  q.lookAt(0, 0, 0);
  q.renderOrder = order;
  q.frustumCulled = false;
  return q;
}

function moon() {
  return glowSprite(skyDir(MOON.az, MOON.el), 15, /* glsl */ `
    varying vec2 vU; uniform sampler2D uNoise; uniform float uMoon, uLoop;
    void main(){
      vec2 p = vU*5.6; float d = length(p);
      float an = -0.62; vec2 q = mat2(cos(an),-sin(an),sin(an),cos(an))*p;
      float aa = fwidth(d);
      float disc = 1.0-smoothstep(1.0-aa,1.0+aa,d);
      // 상현달: 오른쪽 절반이 밝다
      float term = q.x - 0.05*sqrt(max(0.0,1.0-q.y*q.y));
      float n = texture2D(uNoise, p*0.17+0.31).r, n2 = texture2D(uNoise, p*0.55+0.1).g;
      float lit = smoothstep(-0.05,0.10, term + (n2-0.5)*0.05);
      float mare = smoothstep(0.48,0.64,n)*0.26 + smoothstep(0.5,0.72,n2)*0.13;
      vec3 bright = vec3(0.98,0.80,0.50)*(0.98-mare)*(0.86+0.20*smoothstep(0.0,1.0,d));
      vec3 dark = vec3(0.022,0.040,0.105)*(1.0+0.8*(n-0.5));
      vec3 c = mix(dark, bright, lit)*disc;
      float rim = smoothstep(0.045,0.0,abs(d-0.985))*(1.0-lit)*0.20*disc;
      c += vec3(0.75,0.80,0.95)*rim;
      // 홍운탁월: 달 둘레를 물들여 달을 드러낸다
      float g = max(d-0.86,0.0);
      float side = 0.55+0.45*smoothstep(-1.2,1.0,q.x/max(d,0.4));
      float fall = 1.0-smoothstep(3.6,5.6,d);
      float halo = (exp(-g*1.6)*0.20 + exp(-g*0.55)*0.085)*side*fall;
      float ring = exp(-sq((d-2.55+(n-0.5)*0.5)/0.26))*0.018*fall;
      vec3 h = vec3(1.0,0.78,0.46)*halo + vec3(0.80,0.84,1.0)*ring;
      h *= 0.82+0.42*texture2D(uNoise, p*0.09+vec2(0.0,0.4)).r;
      gl_FragColor = vec4(c*uMoon + h*(1.0-disc)*uMoon, disc);
    }`, { uMoon: { value: 1 } }, -95);
}

function heroStar(p, tint, seed) {
  return glowSprite(skyDir(p.az, p.el), 5.2, /* glsl */ `
    varying vec2 vU; uniform float uLoop, uPow; uniform vec3 uTint; uniform float uSeed;
    void main(){
      float d = length(vU)*5.2;
      float an = atan(vU.y,vU.x);
      float tw = 0.90+0.10*sin(6.2831853*(uLoop*9.0+uSeed)) + 0.05*sin(6.2831853*(uLoop*23.0+uSeed*3.0));
      float core = exp(-sq(d/0.155))*2.2;
      float halo = exp(-d*2.3)*0.52 + exp(-d*0.95)*0.16;
      float rays = pow(abs(cos(an*2.0)),60.0)*exp(-d*1.25)*0.55 + pow(abs(sin(an*2.0)),90.0)*exp(-d*2.6)*0.30;
      float edge = 1.0-smoothstep(0.72,1.0,length(vU));
      vec3 c = vec3(1.0,0.97,0.90)*core + uTint*(halo+rays);
      gl_FragColor = vec4(c*tw*uPow*edge, 0.0);
    }`, { uPow: { value: 1 }, uTint: { value: new Color(tint) }, uSeed: { value: seed } }, -96);
}

export function createSky() {
  const g = new Group();
  const d = dome(), st = stars(), cs = constellations(), mo = moon();
  const altair = heroStar(ALTAIR, '#ffe2a8', 0.2);
  const vega = heroStar(VEGA, '#cfe2ff', 0.7);
  g.add(d, st, cs, altair, vega, mo);
  return {
    group: g, moon: mo,
    /** 컷마다 달을 화면 구도에 맞춰 옮긴다 */
    moonAt(az, el, k = 1) { mo.position.copy(skyDir(az, el)).multiplyScalar(R * 0.95); mo.lookAt(0, 0, 0); mo.scale.setScalar(k); mo.updateMatrixWorld(); },
    set({ hero = 1, other = 1, moonPow = 1, altairPow = 1, vegaPow = 1 }) {
      cs.material.uniforms.uHero.value = hero;
      cs.material.uniforms.uOther.value = other;
      altair.material.uniforms.uPow.value = altairPow;
      vega.material.uniforms.uPow.value = vegaPow;
      mo.material.uniforms.uMoon.value = moonPow;
    },
  };
}
