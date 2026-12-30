// 먼 산: 일월오봉도처럼 겹겹이 솟은 청록 봉우리와 금니 윤곽, 구름 위 하늘 궁궐
import { Mesh, CylinderGeometry, ShaderMaterial, Group, SRGBColorSpace, BackSide } from 'three';
import { U } from '../core/paint.js';
import { makeCanvas, canvasTexture } from '../core/textures.js';
import { rng, TAU, clamp } from '../core/util.js';

const W = 4096, H = 640;

function peakPath(x, cx, base, w, h, skew, wob, k = 1) {
  x.beginPath();
  const n = 56;
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * 2 - 1;
    const s = Math.pow(1 - Math.pow(Math.abs(u), 1.75), 1.22);
    const bump = 0.022 * Math.sin(u * 9 + wob) + 0.012 * Math.sin(u * 21 + wob * 2.3);
    const px = cx + u * w * k + skew * s * w * 0.35;
    const py = base - h * (s * (k < 1 ? 1 - (1 - k) * 0.16 : 1) + bump * (1 - Math.abs(u)));
    i ? x.lineTo(px, py) : x.moveTo(px, py);
  }
}

function massif(x, r, cx, base, w, h, pal, gold) {
  const list = [{ cx, w: w * 0.62, h, b: 0 }];
  for (const s of [-1, 1])
    for (let i = 1; i <= 3; i++)
      list.push({ cx: cx + s * w * (0.24 + 0.25 * i) * r.range(0.9, 1.1), w: w * r.range(0.34, 0.46) * (1 - i * 0.07), h: h * (0.80 - i * 0.19) * r.range(0.86, 1.12), b: i });
  for (let i = 0; i < 3; i++) list.push({ cx: cx + r.range(-0.42, 0.42) * w, w: w * r.range(0.24, 0.36), h: h * r.range(0.24, 0.44), b: 4 });
  list.sort((a, b) => b.h - a.h);
  for (const p of list) {
    const skew = r.range(-0.4, 0.4), wob = r() * TAU;
    const g = x.createLinearGradient(0, base - p.h, 0, base);
    g.addColorStop(0, pal[0]); g.addColorStop(0.34, pal[1]); g.addColorStop(0.8, pal[2]); g.addColorStop(1, pal[2]);
    peakPath(x, p.cx, base, p.w, p.h, skew, wob);
    x.closePath();
    x.fillStyle = g; x.fill();
    x.save(); x.clip();
    // 준법: 윤곽을 따라 안쪽으로 되풀이한 선
    for (let k = 1; k <= 4; k++) {
      peakPath(x, p.cx, base + p.h * 0.05 * k, p.w, p.h * (1 - 0.02 * k), skew, wob, 1 - 0.19 * k);
      x.lineWidth = 7; x.strokeStyle = `rgba(120,190,190,${0.085 - k * 0.012})`; x.stroke();
      x.lineWidth = 1.3; x.strokeStyle = `rgba(232,196,120,${gold * (0.30 - k * 0.045)})`; x.stroke();
    }
    x.restore();
    peakPath(x, p.cx, base, p.w, p.h, skew, wob);
    x.lineWidth = 2.6; x.strokeStyle = `rgba(238,200,122,${gold})`; x.stroke();
  }
}

/** 구름 위 전각 하나 (겹처마 곡선, 불 켜진 창) */
function pavilion(x, cx, base, s, tiers) {
  const roof = (y, w, h) => {
    x.beginPath();
    x.moveTo(cx - w * 0.52, y - h);
    x.quadraticCurveTo(cx, y - h * 0.80, cx + w * 0.52, y - h);
    x.quadraticCurveTo(cx + w * 0.66, y - h * 0.20, cx + w * 1.02, y - h * 0.16);
    x.quadraticCurveTo(cx + w * 0.55, y + h * 0.10, cx, y + h * 0.10);
    x.quadraticCurveTo(cx - w * 0.55, y + h * 0.10, cx - w * 1.02, y - h * 0.16);
    x.quadraticCurveTo(cx - w * 0.66, y - h * 0.20, cx - w * 0.52, y - h);
    x.closePath();
    x.fillStyle = '#16264d'; x.fill();
    x.lineWidth = 2.2; x.strokeStyle = 'rgba(240,204,128,0.95)'; x.stroke();
    x.lineWidth = 0.9; x.strokeStyle = 'rgba(240,204,128,0.40)';
    for (let i = -6; i <= 6; i++) {
      x.beginPath(); x.moveTo(cx + (i / 6) * w * 0.48, y - h * 0.93);
      x.quadraticCurveTo(cx + (i / 6) * w * 0.62, y - h * 0.32, cx + (i / 6) * w * 0.92, y - h * 0.03); x.stroke();
    }
  };
  let y = base;
  x.fillStyle = '#22365f';
  x.fillRect(cx - s * 1.0, y - s * 0.16, s * 2.0, s * 0.16);
  x.strokeStyle = 'rgba(240,204,128,0.6)'; x.lineWidth = 1.4; x.strokeRect(cx - s * 1.0, y - s * 0.16, s * 2.0, s * 0.16);
  y -= s * 0.16;
  for (let t = 0; t < tiers; t++) {
    const w = s * (0.84 - t * 0.20), h = s * (0.52 - t * 0.12);
    const g = x.createLinearGradient(0, y - h, 0, y);
    g.addColorStop(0, '#c9793c'); g.addColorStop(1, '#ffd58c');
    x.fillStyle = g; x.fillRect(cx - w, y - h, w * 2, h);
    x.fillStyle = '#4a2130';
    const n = 6 - t;
    for (let i = 0; i <= n; i++) x.fillRect(cx - w + (i / n) * (w * 2) - s * 0.022, y - h, s * 0.044, h);
    x.fillRect(cx - w, y - h, w * 2, h * 0.16);
    y -= h;
    roof(y, w * 1.12, s * (0.46 - t * 0.07));
    y -= s * (0.40 - t * 0.07);
  }
}

function paintLayer(seed, spec) {
  const [c, x] = makeCanvas(W, H);
  const r = rng(seed);
  const base = H + 10;
  x.lineJoin = 'round';
  for (const p of spec.peaks) massif(x, r, p[0] * W, base, p[1] * W, p[2] * H, spec.pal, spec.gold);
  for (const q of spec.halls || []) {
    pavilion(x, q[0] * W, q[1] * H, q[2], q[3]);
  }
  // 아랫자락은 안개로 지운다
  x.globalCompositeOperation = 'destination-out';
  const g = x.createLinearGradient(0, H * spec.mist[0], 0, H * spec.mist[1]);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,1)');
  x.fillStyle = g; x.fillRect(0, H * spec.mist[0], W, H);
  return canvasTexture(c, { aniso: 4, colorSpace: SRGBColorSpace });
}

function layer(tex, radius, height, y, dim, order) {
  const g = new CylinderGeometry(radius, radius, height, 96, 1, true);
  const m = new ShaderMaterial({
    side: BackSide, transparent: true, depthWrite: false,
    uniforms: { ...U, uTex: { value: tex }, uDim: { value: dim } },
    // 앞쪽 반원에 그림을 펴고, 등 뒤 반원에는 뒤집어 이어 붙인다
    vertexShader: `varying vec2 vU; varying vec3 vP; varying vec3 vD; void main(){ vU = uv; vD = position; vec4 w = modelMatrix*vec4(position,1.0); vP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: /* glsl */ `
      varying vec2 vU; varying vec3 vP; varying vec3 vD; uniform sampler2D uTex, uNoise; uniform float uDim, uLoop; uniform vec3 uHazeCol;
      void main(){
        float hz = length(vD.xz);
        float a = asin(clamp(vD.x/hz,-1.0,1.0));                      // -90°..90°, 뒤쪽은 저절로 거울상
        vec2 q = vec2(a/3.14159265+0.5, vU.y);
        vec4 t = texture2D(uTex, q);
        float n = texture2D(uNoise, vec2(q.x*6.0+uLoop, q.y*1.2)).r;
        float mist = smoothstep(0.02, 0.46, q.y + (n-0.5)*0.42);
        vec3 c = mix(vec3(0.030,0.066,0.165), t.rgb, 0.25+0.75*mist)*uDim;
        gl_FragColor = vec4(c, t.a*(0.30+0.70*mist));
      }`,
  });
  const mesh = new Mesh(g, m);
  mesh.position.y = y + height / 2;
  mesh.renderOrder = order;
  mesh.frustumCulled = false;
  return mesh;
}

export function createMountains() {
  const g = new Group();
  const far = paintLayer(21, {
    pal: ['#2f5a86', '#1d3a68', '#152a52'], gold: 0.42, mist: [0.55, 1.0],
    peaks: [[0.05, 0.10, 0.60], [0.17, 0.11, 0.78], [0.285, 0.115, 0.92], [0.385, 0.085, 0.66], [0.605, 0.085, 0.60], [0.70, 0.11, 0.84], [0.82, 0.12, 0.74], [0.94, 0.10, 0.62]],
  });
  const near = paintLayer(48, {
    pal: ['#3f8a86', '#20506a', '#142c50'], gold: 0.72, mist: [0.50, 0.99],
    peaks: [[0.02, 0.10, 0.62], [0.125, 0.10, 0.80], [0.235, 0.095, 0.58], [0.335, 0.070, 0.40], [0.598, 0.050, 0.235], [0.665, 0.075, 0.44], [0.775, 0.10, 0.68], [0.885, 0.11, 0.84], [0.985, 0.09, 0.60]],
    halls: [[0.598, 0.735, 50, 2], [0.624, 0.775, 34, 1], [0.576, 0.785, 30, 1]],
  });
  g.add(layer(far, 250, 62, -9, 0.80, -78), layer(near, 185, 40, -7.5, 0.92, -77));
  return g;
}
