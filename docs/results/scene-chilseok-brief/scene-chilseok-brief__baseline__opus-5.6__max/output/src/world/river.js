// 은하수 강과 그 둘레의 구름바다
import { Mesh, PlaneGeometry, ShaderMaterial, Points, BufferGeometry, BufferAttribute, AdditiveBlending, Group } from 'three';
import { U } from '../core/paint.js';
import { rng, clamp } from '../core/util.js';

export const RIVER_Y = -4.6;

const RIVER_GLSL = /* glsl */ `
#define sq(x) ((x)*(x))
float cz(float z){ float D = -z; return 11.0*sin(D*0.036)*smoothstep(8.0,60.0,D) - 0.006*max(z,0.0)*max(z,0.0); }
float wz(float z){ float D = max(-z,0.0); return 7.4 + D*0.050 + max(z,0.0)*0.10; }
`;
export const riverCenter = (z) => {
  const D = -z;
  const s = clamp((D - 8) / 52);
  return 11 * Math.sin(D * 0.036) * s * s * (3 - 2 * s) - 0.006 * Math.max(z, 0) ** 2;
};
export const riverHalf = (z) => 7.4 + Math.max(-z, 0) * 0.05 + Math.max(z, 0) * 0.1;

function water() {
  const g = new PlaneGeometry(1000, 1000, 1, 1);
  g.rotateX(-Math.PI / 2);
  g.translate(0, RIVER_Y, 0);
  const m = new ShaderMaterial({
    uniforms: { ...U, uPulse: { value: 0 }, uShine: { value: 1 } },
    vertexShader: `varying vec3 vP; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: /* glsl */ `
      varying vec3 vP; uniform sampler2D uNoise, uFlow; uniform float uLoop, uPulse, uShine; uniform vec3 uHazeCol;
      ${RIVER_GLSL}
      void main(){
        float z = vP.z, d = length(vP - cameraPosition);
        float far = smoothstep(30.0,170.0,d);
        float nb = texture2D(uNoise, vec2(z*0.016, vP.x*0.021)).r - 0.5;
        float nb2 = texture2D(uNoise, vec2(z*0.05 - uLoop, vP.x*0.06)).g - 0.5;
        float w = wz(z);
        float x = (vP.x - cz(z))/w + (nb*0.16 + nb2*0.05)*(1.0-far*0.6);
        float ax = abs(x);
        float river = 1.0 - smoothstep(0.80,1.04, ax);
        float s = -z*0.043;

        // 물결: 넓은 붓질 위에 금니·은니 세필
        vec3 f1 = texture2D(uFlow, vec2(s + uLoop*3.0, x*0.40+0.5)).rgb;
        vec3 f2 = texture2D(uFlow, vec2(s*1.9 + uLoop*5.0, x*0.71+0.13)).rgb;
        vec3 f3 = texture2D(uFlow, vec2(s*0.55 + uLoop*2.0, x*0.23+0.77)).rgb;
        float n1 = texture2D(uNoise, vec2(s*0.42 + uLoop, x*0.24+0.2)).r;
        float n2 = texture2D(uNoise, vec2(s*1.3 + uLoop*4.0, x*0.7)).g;
        float body = 1.0 - smoothstep(0.0,1.0,ax);
        float core = exp(-x*x*5.0);
        float back = smoothstep(-60.0,40.0,z);
        float dens = smoothstep(0.32,0.74, n1*0.7+n2*0.3);
        vec3 deep = vec3(0.014,0.040,0.130), azure = vec3(0.060,0.150,0.360), milk = vec3(0.46,0.50,0.52);
        vec3 r = mix(deep, azure, smoothstep(0.0,0.75,body)*(0.55+0.6*dens));
        r += milk*core*(0.10+0.24*dens)*uShine;
        r += vec3(0.30,0.46,0.82)*(f1.g*0.55+f3.g*0.55)*(0.25+body)*0.42;
        r += vec3(1.0,0.76,0.38)*f1.r*(0.18+0.75*body)*(0.40+0.6*dens)*(1.0-0.45*far);
        r += vec3(0.62,0.80,1.0)*f2.r*(0.10+0.42*body)*(1.0-0.6*far);
        float tw = texture2D(uNoise, vec2(vP.x*0.31 + uLoop*7.0, z*0.33 - uLoop*3.0)).a;
        r += vec3(1.0,0.94,0.80)*(pow(f1.b,1.2)*0.9 + pow(f2.b,1.2)*0.8)*(0.25+1.2*body)*(0.45+0.9*tw);
        r += vec3(1.0,0.80,0.45)*uPulse*core*0.35;

        // 물가의 흰 포말 선
        float shore = exp(-sq((ax-0.90-(n2-0.5)*0.10)/0.030)) + 0.6*exp(-sq((ax-0.80-(n1-0.5)*0.16)/0.018));
        r += vec3(0.62,0.74,0.92)*shore*0.30*(1.0-0.5*far);

        // 구름바다
        float c1 = texture2D(uNoise, vec2(vP.x*0.0065 + uLoop, z*0.030)).r;
        float c2 = texture2D(uNoise, vec2(vP.x*0.018 - uLoop, z*0.095)).g;
        float puff = c1*0.62 + c2*0.38;
        vec3 sea = mix(vec3(0.0048,0.0115,0.043), vec3(0.026,0.056,0.150), smoothstep(0.34,0.74,puff));
        float lit = exp(-max(ax-0.92,0.0)*w*0.20);
        sea += vec3(0.10,0.155,0.27)*lit*(0.15+0.95*puff);

        vec3 c = mix(sea, r, river);
        float az = atan(vP.x-cameraPosition.x, -(z-cameraPosition.z));
        vec3 hor = vec3(0.0225,0.0560,0.1450) + vec3(0.40,0.46,0.58)*0.26*exp(-sq(az/0.26));
        float hz = 1.0 - exp(-pow(d*0.0062,1.7));
        c = mix(c, hor, hz);
        gl_FragColor = vec4(c,1.0);
      }`,
  });
  m.depthWrite = false;
  const mesh = new Mesh(g, m);
  mesh.renderOrder = -80;
  mesh.frustumCulled = false;
  return mesh;
}

/** 강에서 피어오르는 별가루 */
function motes() {
  const r = rng(909);
  const N = 900;
  const p = new Float32Array(N * 3), a = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const z = r.range(-70, 14);
    const x = riverCenter(z) + r.gauss() * riverHalf(z) * 0.5;
    p.set([x, r.range(0, 1), z], i * 3);
    a.set([r(), Math.floor(r.range(1, 4)), Math.pow(r(), 3) * 1.6 + 0.5, r()], i * 4);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(p, 3));
  g.setAttribute('aM', new BufferAttribute(a, 4));
  const m = new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { ...U, uMote: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute vec4 aM; varying vec3 vC; uniform float uLoop, uMote; uniform vec2 uRes;
      void main(){
        float life = fract(uLoop*aM.y + aM.x);
        vec3 q = position;
        q.y = ${RIVER_Y.toFixed(2)} + 0.1 + life*(5.5 + 5.0*position.y);
        q.x += sin(6.2831*(life*1.5+aM.w))*0.7; q.z += life*3.0;
        vec4 v = viewMatrix*vec4(q,1.0);
        gl_Position = projectionMatrix*v;
        float a = smoothstep(0.0,0.12,life)*smoothstep(1.0,0.35,life);
        float s = aM.z*0.075*projectionMatrix[1][1]*uRes.y*0.5/max(-v.z,0.1);
        gl_PointSize = clamp(s, 1.5, 26.0*uRes.y/1080.0);
        float near = smoothstep(1.5,5.0,-v.z);
        float tw = 0.65+0.35*sin(6.2831*(uLoop*floor(6.0+aM.w*12.0)+aM.x));
        vC = mix(vec3(1.0,0.80,0.45), vec3(0.72,0.86,1.0), step(0.55,aM.w))*a*tw*near*uMote*min(1.0,s*0.4);
      }`,
    fragmentShader: `varying vec3 vC; void main(){ float d = length(gl_PointCoord*2.0-1.0); float a = smoothstep(1.0,0.0,d); gl_FragColor = vec4(vC*a*a*0.9,1.0); }`,
  });
  const pts = new Points(g, m);
  pts.frustumCulled = false;
  pts.renderOrder = 40;
  return pts;
}

export function createRiver() {
  const g = new Group();
  const w = water(), mo = motes();
  g.add(w, mo);
  return { group: g, water: w, motes: mo };
}
