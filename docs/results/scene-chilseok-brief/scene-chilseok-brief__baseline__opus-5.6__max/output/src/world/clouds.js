// 민화풍 구름: 겹겹의 구름송이와 와문(소용돌이)을 직접 그려 만든 종이 구름
import {
  Mesh, InstancedBufferGeometry, InstancedBufferAttribute, BufferAttribute, ShaderMaterial, CustomBlending, OneFactor,
  OneMinusSrcAlphaFactor, DynamicDrawUsage, Vector3,
} from 'three';
import { U } from '../core/paint.js';
import { makeCanvas, canvasTexture } from '../core/textures.js';
import { rng, TAU, clamp, lerp } from '../core/util.js';

const TW = 1024, TH = 512, COLS = 2, ROWS = 3;

/** 붓으로 감아 넣은 와문(소용돌이) */
function spiral(x, cx, cy, r, dir, turns, w, a, start) {
  const n = Math.round(turns * 40);
  const f = (t) => {
    const an = start + dir * t * turns * TAU;
    const rr = r * Math.pow(1 - t, 0.85) + r * 0.10;
    return [cx + Math.cos(an) * rr, cy + Math.sin(an) * rr * 0.9];
  };
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1.15) / n;
    const [ax, ay] = f(t0), [bx, by] = f(Math.min(1, t1));
    x.lineWidth = w * (0.35 + 0.95 * Math.sin(Math.PI * clamp(t0 * 0.92 + 0.10)));
    x.strokeStyle = `rgba(255,255,0,${a})`;
    x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke();
  }
}

/** 구름 한 겹: 송이들을 하나의 윤곽으로 합치고 위쪽 테두리만 밝힌다 */
function bank(x, lobes, base, light, line, rnd, curls) {
  const shape = (dy, grow) => {
    x.beginPath();
    for (const l of lobes) { x.moveTo(l.x + l.rx + grow, l.y + dy); x.ellipse(l.x, l.y + dy, l.rx + grow, l.ry + grow, 0, 0, TAU); }
    const a = lobes[0], z = lobes[lobes.length - 1];
    x.moveTo(a.x, a.y + dy); x.lineTo(z.x, z.y + dy); x.lineTo(z.x + z.rx * 0.6, base + 60); x.lineTo(a.x - a.rx * 0.6, base + 60); x.closePath();
  };
  const c = (v, al = 1) => `rgba(${Math.round(255 * clamp(v))},0,0,${al})`;
  // 금선: 겹쳐 그은 뒤 속을 메워 바깥 윤곽만 남긴다. 송이마다 굵기를 달리해 붓맛을 낸다
  for (const l of lobes) {
    x.beginPath(); x.ellipse(l.x, l.y, l.rx, l.ry, 0, 0, TAU);
    x.lineWidth = line * 2 * l.p; x.strokeStyle = 'rgba(255,255,0,1)'; x.stroke();
  }
  shape(0, 0); x.fillStyle = c(light); x.fill('nonzero');
  x.save();
  shape(0, 0); x.clip('nonzero');
  for (let k = 1; k <= 18; k++) {
    shape(k * k * 0.30 + k * 2.0, -k * 0.55);
    x.fillStyle = c(light * 0.10, 0.155); x.fill('nonzero');
  }
  x.restore();
  for (const l of lobes) if (l.curl) spiral(x, l.x + l.curl * l.rx * 0.10, l.y + l.ry * 0.04, l.rx * 0.52, l.curl, 1.35, line * 1.05, 0.95, l.curl > 0 ? Math.PI * 1.05 : -Math.PI * 0.05);
}

function drawCloud(rnd, kind) {
  const [c, x] = makeCanvas(TW, TH);
  x.lineCap = 'round';
  const base = TH * 0.80, cx0 = TW / 2;
  let curls = 0;
  for (let row = 0; row < kind.rows; row++) {
    const f = kind.rows === 1 ? 1 : row / (kind.rows - 1);     // 0: 맨 뒤(위) → 1: 맨 앞(아래)
    const half = TW * 0.405 * lerp(kind.top, 1, Math.pow(f, 0.8));
    const top = lerp(kind.h, kind.h * 0.24, f) * TH;
    const cx = cx0 + kind.lean * (1 - f) * TW * 0.10 + rnd.range(-14, 14);
    const lobes = [];
    let u = -1;
    while (u < 1) {
      const env = Math.pow(Math.max(0.0, 1 - Math.pow(Math.abs(u), 2.0)), 0.75);
      const r = half * (0.085 + 0.150 * env) * rnd.range(0.80, 1.30) * lerp(1.18, 0.95, f);
      const step = (r * 1.42) / half;
      const uu = u + step * 0.5;
      const e2 = Math.pow(Math.max(0.0, 1 - Math.pow(Math.abs(Math.min(1, uu)), 2.0)), 0.75);
      lobes.push({ x: cx + uu * half, y: base - top * (0.18 + 0.82 * e2) + r * 0.72 + rnd.range(-5, 5), rx: r * 1.10, ry: r * 0.92, p: rnd.range(0.55, 1.25), curl: 0 });
      u += step;
    }
    const big = lobes.map((l, i) => [l.rx, i]).sort((a, b) => b[0] - a[0]);
    for (const [, i] of big.slice(0, 2)) if (rnd() < kind.curl && curls < 4) { lobes[i].curl = rnd() < 0.5 ? -1 : 1; curls++; }
    bank(x, lobes, base, lerp(0.86, 1.0, rnd()), 2.5, rnd);
  }
  // 옆으로 길게 흐르는 꼬리
  for (const s of [-1, 1])
    for (let k = 0; k < 3; k++) {
      const L = rnd.range(0.13, 0.24) * TW * kind.tail, yy = base - 26 + k * 15, xx = cx0 + s * TW * (0.30 + 0.035 * k);
      const g = x.createLinearGradient(xx - s * L, 0, xx + s * L, 0);
      g.addColorStop(0, 'rgba(90,0,0,0)'); g.addColorStop(0.4, 'rgba(150,0,0,0.75)'); g.addColorStop(1, 'rgba(210,0,0,0)');
      x.fillStyle = g;
      x.beginPath(); x.ellipse(xx, yy, L, 9 - k * 1.5, 0, 0, TAU); x.fill();
      x.lineWidth = 1.7; x.strokeStyle = 'rgba(255,255,0,0.55)';
      x.beginPath(); x.ellipse(xx, yy, L * 0.92, 8 - k * 1.5, 0, Math.PI * 1.12, Math.PI * 1.88); x.stroke();
    }
  // 아래쪽은 안개로 풀린다
  x.globalCompositeOperation = 'destination-out';
  const y0 = base - kind.h * TH * 0.42;
  const g = x.createLinearGradient(0, y0, 0, base + 30);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.55, 'rgba(0,0,0,0.38)'); g.addColorStop(1, 'rgba(0,0,0,1)');
  x.fillStyle = g; x.fillRect(0, y0, TW, TH);
  for (const s of [0, 1]) {
    const gx = x.createLinearGradient(s ? TW : 0, 0, s ? TW * 0.90 : TW * 0.10, 0);
    gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = gx; x.fillRect(s ? TW * 0.9 : 0, 0, TW * 0.1, TH);
  }
  return c;
}

export function cloudAtlas() {
  const [c, x] = makeCanvas(TW * COLS, TH * ROWS);
  const r = rng(314);
  const kinds = [
    { rows: 4, h: 0.62, top: 0.46, lean: 0.4, curl: 0.9, tail: 1 },
    { rows: 3, h: 0.44, top: 0.55, lean: -0.7, curl: 0.8, tail: 1.2 },
    { rows: 4, h: 0.70, top: 0.40, lean: -0.2, curl: 0.8, tail: 0.9 },
    { rows: 2, h: 0.30, top: 0.62, lean: 0.8, curl: 0.7, tail: 1.4 },
    { rows: 3, h: 0.54, top: 0.50, lean: 0.1, curl: 1, tail: 1 },
    { rows: 2, h: 0.22, top: 0.55, lean: -0.8, curl: 0.35, tail: 1.5 },
  ];
  kinds.forEach((k, i) => x.drawImage(drawCloud(r, k), (i % COLS) * TW, Math.floor(i / COLS) * TH));
  return c;
}

/**
 * specs: { x,y,z, w(폭), k(아틀라스 번호), flip, a(불투명도), tone(0 어두움~1 밝음), gold, drift(x 왕복 폭), ph }
 */
export function createClouds(specs) {
  const tex = canvasTexture(cloudAtlas(), { aniso: 4 });
  const n = specs.length;
  const g = new InstancedBufferGeometry();
  g.instanceCount = n;
  g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const A = new InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(DynamicDrawUsage); // xyz, 폭
  const B = new InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(DynamicDrawUsage); // 번호, 뒤집기, 불투명도, 밝기
  const C = new InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(DynamicDrawUsage); // 금선, 가까움 페이드, 빛깔(-1 비췻빛 ~ 1 연보라)
  g.setAttribute('iA', A); g.setAttribute('iB', B); g.setAttribute('iC', C);
  const m = new ShaderMaterial({
    transparent: true, depthWrite: false,
    blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
    uniforms: { ...U, uTex: { value: tex }, uAll: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute vec4 iA, iB; attribute vec3 iC; varying vec2 vU; varying vec4 vB; varying float vG, vNear, vH; varying vec3 vP;
      void main(){
        vec2 q = position.xy;
        vec3 right = vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
        vec3 up = normalize(mix(vec3(0.0,1.0,0.0), vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]), 0.35));
        vec3 w = iA.xyz + right*q.x*iA.w*0.5 + up*(q.y*0.5+0.24)*iA.w*0.5;
        vP = w;
        vec4 v = viewMatrix*vec4(w,1.0);
        gl_Position = projectionMatrix*v;
        vec2 uv = q*0.5+0.5; if (iB.y > 0.5) uv.x = 1.0-uv.x;
        float cx = mod(iB.x,2.0), cy = floor(iB.x/2.0);
        uv = clamp(uv, 0.004, 0.996);
        vU = vec2((uv.x+cx)/2.0, 1.0-(1.0-uv.y+cy)/3.0);
        vB = iB; vG = iC.x; vH = iC.z; vNear = smoothstep(iC.y, iC.y*2.6+0.01, -v.z);
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vU; varying vec4 vB; varying float vG, vNear, vH; varying vec3 vP;
      uniform sampler2D uTex, uNoise; uniform float uAll; uniform vec3 uHazeCol;
      void main(){
        vec4 t = texture2D(uTex, vU);
        float a = t.a; if (a < 0.004) discard;
        vec2 k = t.rg/max(a,0.001);
        float n = texture2D(uNoise, vU*3.0).r-0.5;
        float s = clamp(k.r + n*0.25, 0.0, 1.0);
        vec3 lo = mix(vec3(0.0060,0.0140,0.0520), vec3(0.030,0.066,0.180), vB.w);
        vec3 hi = mix(vec3(0.030,0.060,0.150), vec3(0.50,0.57,0.66), vB.w);
        vec3 c = mix(lo, hi, s*s*(0.6+0.4*s));
        c *= vH > 0.0 ? mix(vec3(1.0), vec3(1.42,0.90,1.10), vH) : mix(vec3(1.0), vec3(0.62,1.16,1.00), -vH);
        c = mix(c, vec3(0.80,0.55,0.23)*(0.45+0.75*vB.w), clamp(k.g*vG,0.0,1.0));
        float d = length(vP-cameraPosition);
        c = mix(c, vec3(0.020,0.050,0.132), (1.0-exp(-pow(d*0.0080,1.5)))*0.85);
        float al = a*vB.z*vNear*uAll;
        gl_FragColor = vec4(c*al, al);
      }`,
  });
  const mesh = new Mesh(g, m);
  mesh.frustumCulled = false;
  mesh.renderOrder = 20;
  const order = specs.map((_, i) => i);
  const key = new Float32Array(n);
  const f = new Vector3(), q = new Vector3();
  return {
    mesh, tex,
    update(t, cam) {
      cam.getWorldDirection(f);
      const L = t / 20;
      const px = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const s = specs[i];
        px[i] = s.x + (s.drift || 0) * Math.sin(TAU * (L + (s.ph || 0)));
        key[i] = q.set(px[i], s.y, s.z).sub(cam.position).dot(f);
      }
      order.sort((a, b) => key[b] - key[a]);
      for (let j = 0; j < n; j++) {
        const i = order[j], s = specs[i];
        A.setXYZW(j, px[i], s.y + 0.06 * (s.w || 1) * 0.1 * Math.sin(TAU * (L * 2 + (s.ph || 0) * 3)), s.z, s.w);
        B.setXYZW(j, s.k, s.flip ? 1 : 0, s.a ?? 1, s.tone ?? 0.5);
        C.setXYZ(j, s.gold ?? 0.6, s.near ?? 2.2, s.hue ?? 0);
      }
      A.needsUpdate = B.needsUpdate = C.needsUpdate = true;
    },
  };
}
