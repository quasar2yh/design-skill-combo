// Night sky: indigo dome, the Milky Way (Eunhasu) band, stars, Altair (Gyeonu) and Vega (Jiknyeo), a half moon.
import * as THREE from 'three';
import { NOISE } from './glsl.js';
import { rng, gauss } from './util.js';

// The band is a great circle through the far end of the star river (-z), tilted 12° from vertical.
const tilt = THREE.MathUtils.degToRad(12);
export const BAND_N = new THREE.Vector3(-Math.cos(tilt), Math.sin(tilt), 0).normalize();
export const CORE_DIR = new THREE.Vector3(0.01, 0.1, -1).normalize();
export const ALTAIR_DIR = new THREE.Vector3(-0.47, 0.5, -0.73).normalize(); // 견우성, Gyeonu's side (left)
export const VEGA_DIR = new THREE.Vector3(0.5, 0.62, -0.6).normalize(); // 직녀성, Jiknyeo's side (right)
export const MOON_DIR = new THREE.Vector3(0.62, 0.17, -0.77).normalize();

function glowTexture(size = 128, cross = false) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const h = size / 2;
  const grd = g.createRadialGradient(h, h, 0, h, h, h);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.08, 'rgba(255,255,255,0.85)');
  grd.addColorStop(0.25, 'rgba(255,255,255,0.22)');
  grd.addColorStop(0.6, 'rgba(255,255,255,0.05)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  if (cross) {
    g.globalCompositeOperation = 'lighter';
    for (const [w, hgt] of [[size, 2.2], [2.2, size]]) {
      const lg = g.createRadialGradient(h, h, 0, h, h, h);
      lg.addColorStop(0, 'rgba(255,255,255,0.9)');
      lg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = lg;
      g.fillRect(h - w / 2, h - hgt / 2, w, hgt);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function moonTexture() {
  const s = 256, c = document.createElement('canvas');
  c.width = c.height = s;
  const g = c.getContext('2d');
  const h = s / 2, r = s * 0.2;
  // halo
  const halo = g.createRadialGradient(h, h, r * 0.9, h, h, h);
  halo.addColorStop(0, 'rgba(200,215,255,0.35)');
  halo.addColorStop(0.35, 'rgba(160,180,240,0.08)');
  halo.addColorStop(1, 'rgba(120,140,220,0)');
  g.fillStyle = halo;
  g.fillRect(0, 0, s, s);
  // first-quarter moon (sanghyeondal): right half lit, slight gibbous terminator
  g.save();
  g.beginPath();
  g.arc(h, h, r, -Math.PI / 2, Math.PI / 2, false);
  g.ellipse(h, h, r * 0.18, r, 0, Math.PI / 2, -Math.PI / 2, false);
  g.closePath();
  g.clip();
  const body = g.createRadialGradient(h + r * 0.3, h - r * 0.2, r * 0.1, h, h, r);
  body.addColorStop(0, 'rgba(255,248,232,1)');
  body.addColorStop(1, 'rgba(232,222,200,1)');
  g.fillStyle = body;
  g.fillRect(0, 0, s, s);
  // maria
  const R = rng(7);
  for (let i = 0; i < 9; i++) {
    g.fillStyle = `rgba(150,150,160,${0.12 + R() * 0.14})`;
    g.beginPath();
    g.arc(h + R() * r * 0.8, h + (R() - 0.5) * r * 1.4, r * (0.08 + R() * 0.18), 0, 7);
    g.fill();
  }
  g.restore();
  // ash light on the dark side
  g.fillStyle = 'rgba(90,100,140,0.10)';
  g.beginPath();
  g.arc(h, h, r, 0, 7);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createSky(U) {
  const group = new THREE.Group();
  const R = 1400;

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(R, 64, 32),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: { uTime: U.uTime, uBandN: { value: BAND_N }, uCore: { value: CORE_DIR }, uMeet: U.uMeet },
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }`,
      fragmentShader: /* glsl */ `
        uniform float uTime, uMeet; uniform vec3 uBandN, uCore;
        varying vec3 vDir;
        ${NOISE}
        void main(){
          vec3 d = normalize(vDir);
          float el = d.y;
          vec3 zen = vec3(0.004, 0.007, 0.024);
          vec3 hor = vec3(0.020, 0.030, 0.070);
          vec3 col = mix(hor, zen, pow(clamp(el, 0.0, 1.0), 0.45));
          // Milky Way band
          float bd = dot(d, uBandN);
          float core = pow(max(dot(d, uCore), 0.0), 5.0);
          float w = 0.15 + 0.09 * core + 0.03 * (fbm3(d * 2.0) - 0.5);
          float band = exp(-bd * bd / (w * w));
          float n = fbm3(d * 5.0 + vec3(0.0, 0.0, uTime * 0.004));
          float n2 = fbm3(d * 13.0 + 4.0);
          float lane = smoothstep(0.42, 0.72, fbm3(d * 7.0 + vec3(3.0))) * exp(-pow((bd - 0.012) / (0.045 + 0.04 * core), 2.0));
          float glow = band * (0.25 + 1.1 * n * n2 * 1.6) * (1.0 - 0.8 * lane);
          vec3 bandCol = mix(vec3(0.20, 0.30, 0.72), vec3(0.62, 0.70, 1.0), n2);
          bandCol = mix(bandCol, vec3(1.0, 0.80, 0.56), clamp(core * 1.3 * n, 0.0, 1.0));
          col += bandCol * glow * (0.12 + 0.42 * core) * (1.0 + 0.3 * uMeet);
          // soft violet nebulosity off the band
          col += vec3(0.05, 0.03, 0.10) * smoothstep(0.5, 0.8, fbm3(d * 3.0 + 11.0)) * exp(-bd * bd / 0.12) * 0.6;
          // fine unresolved stars inside the band
          vec3 q = d * 420.0;
          float s = hash13(floor(q));
          float star = step(0.985, s) * band * smoothstep(0.5, 0.0, length(fract(q) - 0.5));
          col += vec3(0.8, 0.85, 1.0) * star * 0.5;
          // the river meets the sky at the horizon: a pale glow toward -z
          float riv = exp(-pow(el / 0.035, 2.0)) * pow(max(-d.z, 0.0), 6.0);
          col += vec3(0.30, 0.42, 0.85) * riv * 0.12;
          // below the horizon the river plane takes over
          col *= mix(0.35, 1.0, smoothstep(-0.12, 0.01, el));
          gl_FragColor = vec4(col, 1.0);
        }`,
    })
  );
  dome.renderOrder = -10;
  dome.frustumCulled = false;
  group.add(dome);

  // ---- Stars ----
  const r = rng(11);
  const N = 9000;
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), siz = new Float32Array(N), ph = new Float32Array(N);
  const tmp = new THREE.Vector3();
  const u1 = new THREE.Vector3(0, 0, -1), u2 = new THREE.Vector3().crossVectors(BAND_N, u1).normalize();
  for (let i = 0; i < N; i++) {
    if (i < N * 0.45) {
      const a = r() * Math.PI * 2;
      tmp.copy(u1).multiplyScalar(Math.cos(a)).addScaledVector(u2, Math.sin(a)).addScaledVector(BAND_N, gauss(r) * 0.11).normalize();
    } else {
      tmp.set(gauss(r), gauss(r), gauss(r)).normalize();
    }
    if (tmp.y < -0.08) tmp.y = -tmp.y;
    tmp.multiplyScalar(R * 0.9);
    pos.set([tmp.x, tmp.y, tmp.z], i * 3);
    const m = Math.pow(r(), 5.5);
    siz[i] = 1.1 + m * 4.2;
    const tc = r();
    const c = tc < 0.25 ? [1.0, 0.82, 0.62] : tc < 0.7 ? [0.92, 0.95, 1.0] : [0.72, 0.82, 1.0];
    const b = 0.22 + m * 2.4 + r() * 0.2;
    col.set([c[0] * b, c[1] * b, c[2] * b], i * 3);
    ph[i] = r() * 100;
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  sg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  sg.setAttribute('aSize', new THREE.BufferAttribute(siz, 1));
  sg.setAttribute('aPh', new THREE.BufferAttribute(ph, 1));
  const stars = new THREE.Points(
    sg,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      uniforms: { uTime: U.uTime, uPx: U.uPx },
      vertexShader: /* glsl */ `
        uniform float uTime, uPx; attribute float aSize, aPh; varying vec3 vC;
        void main(){
          float tw = 0.72 + 0.28 * sin(uTime * (1.3 + fract(aPh) * 2.5) + aPh);
          vC = color * tw;
          vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          gl_Position = p.xyww;
          gl_PointSize = aSize * uPx;
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vC;
        void main(){ vec2 c = gl_PointCoord - 0.5; float r2 = dot(c,c) * 4.0;
          float a = exp(-r2 * 5.0) + 0.15 * exp(-r2 * 1.2); gl_FragColor = vec4(vC * a, 1.0); }`,
    })
  );
  stars.frustumCulled = false;
  stars.renderOrder = -9;
  group.add(stars);

  // ---- Altair & Vega: the two lovers as stars ----
  const flare = glowTexture(256, true);
  const mkStar = (dir, color, scale) => {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: flare, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })
    );
    s.position.copy(dir).multiplyScalar(R * 0.85);
    s.scale.setScalar(scale);
    s.renderOrder = -8;
    group.add(s);
    return s;
  };
  const altair = mkStar(ALTAIR_DIR, new THREE.Color(1.0, 0.92, 0.8).multiplyScalar(3.0), 46);
  const vega = mkStar(VEGA_DIR, new THREE.Color(0.8, 0.88, 1.0).multiplyScalar(3.2), 52);

  const moon = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: moonTexture(), color: new THREE.Color(1.3, 1.3, 1.3), depthWrite: false, transparent: true, fog: false })
  );
  moon.position.copy(MOON_DIR).multiplyScalar(R * 0.85);
  moon.scale.setScalar(120);
  moon.renderOrder = -8;
  group.add(moon);

  return {
    group,
    update(T, camera, meet) {
      group.position.copy(camera.position);
      const tw = (k) => 1 + 0.08 * Math.sin(T * 2.1 + k) + 0.05 * Math.sin(T * 5.3 + k * 3);
      altair.material.color.setRGB(1.0, 0.92, 0.8).multiplyScalar(3.0 * tw(1) * (1 + meet * 0.9));
      vega.material.color.setRGB(0.8, 0.88, 1.0).multiplyScalar(3.2 * tw(2) * (1 + meet * 0.9));
    },
  };
}

export { glowTexture };
