// 간판 면, 전단지, 전광판, 광고판 그림을 캔버스에 그린다.
import { glyph, contours } from '../core/glyphs.js';
import { rng } from '../core/rng.js';
import { ATLAS_W, ATLAS_H, signStrokes } from '../world/signs.js';
import { LED_TEXT, AD_TEXT, GROUND_TEXT, CAB_TEXT, VENDING_TEXT } from '../world/layout.js';

const canvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};

const boxes = new Map();
function bbox(font, ch) {
  const key = font + ch;
  if (!boxes.has(key)) {
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (const q of contours(font, ch, 2)) for (const [a, b] of q) { x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
    boxes.set(key, [x0, x1, y0, y1]);
  }
  return boxes.get(key);
}

// (cx, cy) 중심에 글자 하나. size 는 글자 상자의 긴 변(px)
function drawChar(g, font, ch, cx, cy, size, fitBox = true) {
  if (ch === '·') {
    g.beginPath(); g.arc(cx, cy, size * 0.08, 0, 7); g.fill();
    return;
  }
  const gl = glyph(font, ch);
  if (!gl) return;
  const [x0, x1, y0, y1] = bbox(font, ch);
  const k = (fitBox ? size / Math.max(x1 - x0, y1 - y0) : size) / 1000;
  g.save();
  g.translate(cx, cy);
  g.scale(k, -k);
  g.translate(-(x0 + x1) * 500, -(y0 + y1) * 500);
  g.fill(new Path2D(gl[1]));
  g.restore();
}

// 가로 한 줄. em 은 글자 크기(px). 폭을 돌려준다.
function drawLine(g, font, text, x, base, em, track = 0) {
  for (const ch of text) {
    if (ch === ' ') { x += em * 0.3; continue; }
    if (ch === '·') { g.beginPath(); g.arc(x + em * 0.25, base - em * 0.36, em * 0.07, 0, 7); g.fill(); x += em * 0.5; continue; }
    const gl = glyph(font, ch);
    if (!gl) continue;
    g.save();
    g.translate(x, base);
    g.scale(em / 1000, -em / 1000);
    g.fill(new Path2D(gl[1]));
    g.restore();
    x += (gl[0] / 1000) * em + track;
  }
  return x;
}
const lineWidth = (font, text, em, track = 0) => [...text].reduce((w, ch) => w + (ch === ' ' ? em * 0.3 : ch === '·' ? em * 0.5 : ((glyph(font, ch) || [700])[0] / 1000) * em + track), 0);

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const css = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

function paintBox(g, sl, r) {
  const s = sl.ref, W = sl.pw, H = sl.ph;
  const bg = hex(s.bg), fg = hex(s.fg);
  const light = (bg[0] + bg[1] + bg[2]) / 3 > 150;
  g.fillStyle = s.bg;
  g.fillRect(0, 0, W, H);
  const horiz = W > H;
  const n = s.text.replace(' ', '').length;

  // 상하 띠
  if (s.cross) {
    const q = W * 0.62, cx = W / 2, cy = W * 0.5;
    g.fillStyle = s.fg;
    g.fillRect(cx - q / 2, cy - q / 6, q, q / 3);
    g.fillRect(cx - q / 6, cy - q / 2, q / 3, q);
  }
  if (s.balls) {
    const q = W * 0.13;
    [['#e9c21a', 0.26], ['#c8301e', 0.5], ['#2b55c8', 0.74]].forEach(([c, x]) => {
      g.fillStyle = c; g.beginPath(); g.arc(W * x, W * 0.2, q * 0.8, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(W * x, W * 0.2, q * 0.34, 0, 7); g.fill();
    });
  }
  const top = s.cross ? W * 0.98 : s.balls ? W * 0.36 : W * 0.08;
  const bot = s.sub ? W * 0.42 : W * 0.08;
  if (s.sub) {
    g.fillStyle = css(light ? mix(bg, fg, 0.9) : mix(bg, [255, 255, 255], 0.86));
    g.fillRect(0, H - W * 0.36, W, W * 0.36);
    g.fillStyle = css(light ? [255, 255, 255] : mix(bg, [0, 0, 0], 0.25));
    const em = W * 0.27;
    drawLine(g, 'do-hyeon', s.sub, (W - lineWidth('do-hyeon', s.sub, em)) / 2, H - W * 0.1, em);
  }
  g.fillStyle = s.fg;
  if (horiz) {
    const em = H * 0.86;
    const w = lineWidth(s.font, s.text, em, em * 0.06);
    drawLine(g, s.font, s.text, (W - w) / 2, H * 0.81, em, em * 0.06);
    g.globalAlpha = 0.9;
    for (const q of [0.07, 0.93]) { g.beginPath(); g.arc(W * q, H / 2, H * 0.17, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    g.strokeStyle = s.fg; g.lineWidth = H * 0.035;
    g.strokeRect(H * 0.07, H * 0.07, W - H * 0.14, H - H * 0.14);
  } else {
    const ch = (H - top - bot) / n;
    const size = Math.min(W * 0.76, ch * 0.9);
    [...s.text].forEach((c, i) => drawChar(g, s.font, c, W / 2, top + ch * (i + 0.5), size));
    if (s.border) {
      g.strokeStyle = s.border; g.lineWidth = W * 0.035;
      g.strokeRect(W * 0.06, W * 0.06, W - W * 0.12, H - W * 0.12);
    }
  }

  // 안쪽 형광등: 관이 있는 자리는 밝고 이음새와 가장자리는 어둡다
  g.globalCompositeOperation = 'multiply';
  const tubes = Math.max(1, Math.round((horiz ? W / H : H / W) / 1.6));
  for (let i = 0; i < tubes; i++) {
    const a = i / tubes, b = (i + 1) / tubes;
    const gr = horiz ? g.createLinearGradient(W * a, 0, W * b, 0) : g.createLinearGradient(0, H * a, 0, H * b);
    const dim = r.chance(0.16) ? 0.45 : r.range(0.86, 1); // 가끔 하나가 죽어 있다
    const q = (v) => { const k = Math.round(255 * v * dim); return `rgb(${k},${k},${k})`; };
    gr.addColorStop(0, q(0.58)); gr.addColorStop(0.2, q(0.96)); gr.addColorStop(0.8, q(0.96)); gr.addColorStop(1, q(0.58));
    g.fillStyle = gr;
    horiz ? g.fillRect(W * a, 0, W / tubes + 1, H) : g.fillRect(0, H * a, W, H / tubes + 1);
  }
  const e = horiz ? g.createLinearGradient(0, 0, 0, H) : g.createLinearGradient(0, 0, W, 0);
  e.addColorStop(0, '#6a6a6a'); e.addColorStop(0.22, '#f4f4f4'); e.addColorStop(0.5, '#ffffff'); e.addColorStop(0.78, '#f4f4f4'); e.addColorStop(1, '#6a6a6a');
  g.fillStyle = e; g.fillRect(0, 0, W, H);
  grime(g, W, H, r, 1);
  g.globalCompositeOperation = 'source-over';
}

// 빗물 자국, 먼지, 날벌레
function grime(g, W, H, r, k) {
  for (let i = 0; i < W / 9; i++) {
    const x = r() * W, l = H * r.range(0.05, 0.4);
    const gr = g.createLinearGradient(0, 0, 0, l);
    const v = Math.round(255 - 70 * k * r());
    gr.addColorStop(0, `rgb(${v},${v - 6},${v - 14})`); gr.addColorStop(1, '#fff');
    g.fillStyle = gr; g.fillRect(x, 0, r.range(1, 5), l);
  }
  for (let i = 0; i < (W * H) / 900; i++) {
    const v = Math.round(r.range(110, 225));
    g.fillStyle = `rgba(${v},${v - 8},${v - 18},0.5)`;
    const q = r.range(0.4, 1.7);
    g.beginPath(); g.arc(r() * W, r() < 0.5 ? H - Math.pow(r(), 2) * H * 0.5 : r() * H, q, 0, 7); g.fill();
  }
}

// 네온 간판 바탕판: 관에서 번진 빛만 그린다 (관은 입체로 따로 있다)
function paintPlate(g, sl) {
  const s = sl.ref, W = sl.pw, H = sl.ph, d = sl.d;
  g.fillStyle = '#000';
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter';
  g.lineCap = 'round'; g.lineJoin = 'round';
  const st = signStrokes(s);
  const passes = st.length && st[st.length - 1].contour ? [[0.3, 0.05], [0.19, 0.08], [0.11, 0.13], [0.055, 0.24]] : [[0.4, 0.07], [0.26, 0.1], [0.15, 0.17], [0.075, 0.3]];
  for (const [w, a] of passes) {
    for (const k of st) {
      const c = k.col.map((v) => Math.round(255 * Math.pow(v, 1 / 2.2)));
      g.strokeStyle = css(c, a);
      g.lineWidth = Math.max(1, w * d);
      g.beginPath();
      k.p.forEach(([x, y], i) => (i ? g.lineTo(W / 2 + x * d, H / 2 - y * d) : g.moveTo(W / 2 + x * d, H / 2 - y * d)));
      if (k.closed) g.closePath();
      g.stroke();
    }
  }
  g.globalCompositeOperation = 'source-over';
}

function paintBillboard(g, sl, r) {
  const W = sl.pw, H = sl.ph;
  const [a, b] = sl.ref.text;
  const gr = g.createLinearGradient(0, 0, W, H);
  gr.addColorStop(0, '#032f3c'); gr.addColorStop(1, '#064e57');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // 옅은 물결 무늬
  g.strokeStyle = 'rgba(90,230,235,.16)'; g.lineWidth = 2;
  for (let i = 0; i < 16; i++) {
    g.beginPath();
    for (let x = 0; x <= W; x += 8) g.lineTo(x, H * 0.5 + Math.sin(x * 0.012 + i * 0.32) * (H * 0.08 + i * 7) + (i - 8) * 8);
    g.stroke();
  }
  g.fillStyle = '#eafcff';
  let em = H * 0.35;
  drawLine(g, 'black-han-sans', a, W * 0.06, H * 0.43, em);
  g.fillStyle = '#ffd34a';
  em = H * 0.42;
  drawLine(g, 'black-han-sans', b, W * 0.06, H * 0.88, em);
  g.globalCompositeOperation = 'multiply';
  grime(g, W, H, r, 0.6);
  g.globalCompositeOperation = 'source-over';
}

function paintPoster(g, sl, r) {
  const W = sl.pw, H = sl.ph, p = sl.ref;
  const fillText = (lines, color, em0, y0, lh) => {
    g.fillStyle = color;
    lines.forEach((t, i) => {
      let em = em0;
      const w = lineWidth(p.f, t, em);
      if (w > W * 0.86) em *= (W * 0.86) / w;
      drawLine(g, p.f, t, (W - lineWidth(p.f, t, em)) / 2, y0 + i * lh, em);
    });
  };
  if (p.k === 'spray') {
    // 셔터에 뿌린 글씨. 알파로 바탕을 남긴다
    g.clearRect(0, 0, W, H);
    g.fillStyle = 'rgba(176,22,14,1)';
    drawChar(g, p.f, p.t[0][0], W * 0.28, H * 0.47, W * 0.4);
    drawChar(g, p.f, p.t[0][1], W * 0.72, H * 0.5, W * 0.4);
    for (let i = 0; i < 26; i++) { const x = r() * W, y = H * r.range(0.45, 0.72); g.fillRect(x, y, r.range(1, 3), r.range(8, 34)); }
    for (let i = 0; i < 260; i++) { g.globalAlpha = r() * 0.7; g.beginPath(); g.arc(r() * W, r() * H, r() * 1.6, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    return;
  }
  const paper = { lease: '#e9dfc2', missing: '#dedbd0', closed: '#d9d2bd', warn: '#d8b81d', flyer: '#c9e3df' }[p.k];
  g.fillStyle = paper; g.fillRect(0, 0, W, H);
  if (p.k === 'lease') {
    g.fillStyle = '#b3231a'; g.fillRect(0, 0, W, H * 0.12);
    fillText(p.t, '#b3231a', W * 0.5, H * 0.48, H * 0.34);
  } else if (p.k === 'missing') {
    fillText(p.t, '#1b1b1b', W * 0.25, H * 0.15, H * 0.13);
    g.fillStyle = '#8b8a84'; g.fillRect(W * 0.2, H * 0.34, W * 0.6, H * 0.42);
    g.fillStyle = '#3a3a3a';
    g.beginPath(); g.ellipse(W * 0.5, H * 0.5, W * 0.12, H * 0.09, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(W * 0.5, H * 0.74, W * 0.23, H * 0.13, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#555'; for (let i = 0; i < 4; i++) g.fillRect(W * 0.14, H * (0.81 + i * 0.045), W * (0.72 - (i % 2) * 0.2), 3);
  } else if (p.k === 'closed') {
    fillText(p.t, '#16161a', W * 0.52, H * 0.5, H * 0.3);
    g.fillStyle = '#16161a'; for (let i = 0; i < 5; i++) g.fillRect(W * 0.14, H * (0.62 + i * 0.055), W * (0.72 - (i % 3) * 0.13), 3);
  } else if (p.k === 'warn') {
    for (let i = -6; i < 14; i++) { g.fillStyle = '#161616'; g.beginPath(); g.moveTo(i * 22, 0); g.lineTo(i * 22 + 11, 0); g.lineTo(i * 22 - 5, 22); g.lineTo(i * 22 - 16, 22); g.fill(); }
    fillText(['출입', '금지'], '#161616', W * 0.5, H * 0.52, H * 0.33);
  } else {
    g.fillStyle = '#0d5f63'; g.fillRect(0, H * 0.62, W, H * 0.38);
    fillText(p.t, '#0d5f63', W * 0.44, H * 0.28, H * 0.25);
    g.fillStyle = '#c9e3df'; for (let i = 0; i < 3; i++) g.fillRect(W * 0.14, H * (0.7 + i * 0.07), W * (0.72 - i * 0.16), 4);
  }
  // 젖고 구겨진 자국
  g.globalCompositeOperation = 'multiply';
  for (let i = 0; i < 9; i++) {
    g.strokeStyle = `rgba(90,80,64,${r.range(0.06, 0.2)})`; g.lineWidth = r.range(1, 4);
    g.beginPath(); g.moveTo(r() * W, 0); g.lineTo(r() * W, H); g.stroke();
  }
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#b9b4a8'); gr.addColorStop(0.4, '#f2efe8'); gr.addColorStop(1, '#8f8b80');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'source-over';
}

// 자판기 진열창
function paintVending(g, W, H, warm) {
  const r = rng(warm ? 6 : 9);
  g.fillStyle = warm ? '#f3d9b8' : '#cfe6f2'; g.fillRect(0, 0, W, H);
  const head = H * 0.13;
  g.fillStyle = warm ? '#a31d12' : '#0e4f86'; g.fillRect(0, 0, W, head);
  g.fillStyle = '#fff';
  const t = VENDING_TEXT[warm ? 0 : 1], em = head * 0.86;
  drawLine(g, 'do-hyeon', t, (W - lineWidth('do-hyeon', t, em)) / 2, head * 0.8, em);
  const rows = 3, cols = 7, rh = (H - head) / rows;
  const pal = warm ? ['#4a2413', '#7a3a18', '#b01f16', '#d9a531', '#2f1d14', '#c96a1e'] : ['#0f6ea8', '#d8322a', '#1d8a4c', '#e6b422', '#e8eef2', '#5b2c83', '#f07a1e'];
  for (let j = 0; j < rows; j++) {
    const y = head + j * rh;
    const gr = g.createLinearGradient(0, y, 0, y + rh);
    gr.addColorStop(0, 'rgba(255,255,255,.65)'); gr.addColorStop(0.6, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.28)');
    g.fillStyle = gr; g.fillRect(0, y, W, rh);
    for (let i = 0; i < cols; i++) {
      const cw = W / cols, cx = (i + 0.5) * cw, by = y + rh * 0.74;
      const c = r.pick(pal), tall = j === 0 || r.chance(0.3);
      const bw = cw * (tall ? 0.5 : 0.58), bh = rh * (tall ? 0.62 : 0.44);
      g.fillStyle = c; g.fillRect(cx - bw / 2, by - bh, bw, bh);
      if (tall) { g.fillStyle = '#eee'; g.fillRect(cx - bw * 0.2, by - bh - rh * 0.07, bw * 0.4, rh * 0.08); }
      g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(cx - bw / 2, by - bh * 0.62, bw, bh * 0.28);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(cx + bw * 0.28, by - bh, bw * 0.22, bh);
      g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(cx - bw * 0.4, by - bh, bw * 0.1, bh);
      const sold = r.chance(0.28);
      g.fillStyle = '#222'; g.fillRect(cx - cw * 0.32, y + rh * 0.79, cw * 0.64, rh * 0.13);
      g.fillStyle = sold ? '#ff3a20' : '#39e07a'; g.fillRect(cx - cw * 0.26, y + rh * 0.82, cw * 0.52, rh * 0.07);
    }
  }
}

export function paintAtlas(slots) {
  const c = canvas(ATLAS_W, ATLAS_H);
  const g = c.getContext('2d');
  slots.forEach((sl, i) => {
    const r = rng(100 + i * 7);
    g.save();
    g.translate(sl.x, sl.y);
    g.beginPath(); g.rect(-2, -2, sl.pw + 4, sl.ph + 4); g.clip();
    if (sl.kind === 'box') paintBox(g, sl, r);
    else if (sl.kind === 'plate') paintPlate(g, sl);
    else if (sl.kind === 'billboard') paintBillboard(g, sl, r);
    else paintPoster(g, sl, r);
    g.restore();
  });
  return c;
}

// 자판기 두 대 + 택시 표시등을 한 장에
export function paintPanels() {
  const c = canvas(1024, 512);
  const g = c.getContext('2d');
  paintVending(g, 470, 512, true);
  g.save(); g.translate(480, 0); paintVending(g, 470, 512, false); g.restore();
  return c;
}

// 전광판: 점 행렬용이라 낮은 해상도로 충분하다
export function paintLed() {
  const H = 28, em = 27;
  const w = Math.ceil(lineWidth('do-hyeon', LED_TEXT, em, 1));
  const c = canvas(w, H);
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, w, H);
  g.fillStyle = '#fff';
  drawLine(g, 'do-hyeon', LED_TEXT, 0, H * 0.84, em, 1);
  return { canvas: c, aspect: w / H };
}

// 기업 광고: 세로 글씨
export function paintAd() {
  const W = 512, H = 2048;
  const c = canvas(W, H);
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#0a2a36'); gr.addColorStop(0.5, '#0d3b46'); gr.addColorStop(1, '#071a24');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // 위쪽: 서로 닿지 않는 두 원 (회사 로고)
  g.strokeStyle = '#dffaff'; g.lineWidth = 15;
  g.beginPath(); g.arc(W * 0.37, W * 0.36, W * 0.16, 0, 7); g.stroke();
  g.beginPath(); g.arc(W * 0.63, W * 0.36, W * 0.16, 0, 7); g.stroke();
  g.fillStyle = '#f2fdff';
  const words = AD_TEXT.split(' ');
  const total = words.reduce((n, w) => n + w.length, 0) + (words.length - 1) * 0.55;
  const top = W * 0.78, ch = (H - top - W * 0.16) / total;
  let y = top;
  words.forEach((w) => {
    for (const k of w) { drawChar(g, 'do-hyeon', k, W / 2, y + ch / 2, Math.min(ch * 0.86, W * 0.5)); y += ch; }
    y += ch * 0.55;
  });
  return c;
}

// 바닥 도색: R 흰 페인트, G 콘크리트 땜질, B 맨홀/배수로
export function paintGround(x0, x1, z0, z1) {
  const W = 512, H = 4096;
  const c = canvas(W, H);
  const g = c.getContext('2d');
  const px = W / (x1 - x0), pz = H / (z0 - z1);
  const X = (x) => (x - x0) * px, Z = (z) => (z0 - z) * pz;
  const r = rng(5150);
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter';
  // 땜질한 자리
  g.fillStyle = 'rgb(0,255,0)';
  const patch = (x, z, w, d) => g.fillRect(X(x), Z(z), w * px, d * pz);
  patch(-1.6, 2.6, 1.3, 2.4); patch(0.5, -5.4, 1.5, 1.9); patch(-2.2, -9.6, 1.1, 3.4); patch(0.2, -14.5, 1.9, 2.2); patch(-1.3, -20, 1.6, 3.5); patch(0.6, 7.4, 1.4, 2.0); patch(-0.4, -28, 2, 4); patch(-1.8, -36, 2.2, 3);
  // 배수로 (가운데보다 조금 왼쪽)
  g.fillStyle = 'rgb(0,0,120)';
  g.fillRect(X(-0.62), 0, 0.26 * px, H);
  for (let z = z0; z > z1; z -= 0.075) { g.fillStyle = 'rgb(0,0,90)'; g.fillRect(X(-0.6), Z(z), 0.22 * px, 0.042 * pz); }
  // 맨홀
  const hole = (x, z, q) => {
    g.fillStyle = 'rgb(0,0,255)';
    g.beginPath(); g.ellipse(X(x), Z(z), q * px, q * pz, 0, 0, 7); g.fill();
    g.globalCompositeOperation = 'multiply';
    g.strokeStyle = 'rgb(255,255,120)';
    g.lineWidth = 2;
    for (const k of [0.9, 0.66, 0.4]) { g.beginPath(); g.ellipse(X(x), Z(z), q * px * k, q * pz * k, 0, 0, 7); g.stroke(); }
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.beginPath(); g.moveTo(X(x) + Math.cos(a) * q * px * 0.4, Z(z) + Math.sin(a) * q * pz * 0.4); g.lineTo(X(x) + Math.cos(a) * q * px * 0.9, Z(z) + Math.sin(a) * q * pz * 0.9); g.stroke(); }
    g.globalCompositeOperation = 'lighter';
  };
  hole(1.55, -3.9, 0.34); hole(-1.25, -15.5, 0.34); hole(1.0, -26, 0.4); hole(1.2, 4.6, 0.33);
  // 낡은 페인트: 글씨와 선
  const layer = canvas(W, H);
  const q = layer.getContext('2d');
  q.fillStyle = 'rgb(255,0,0)';
  // 카메라가 -z 를 보므로 먼 쪽(-z)이 위다. 위에서 아래로 읽히도록 먼 쪽에 첫 글자를 둔다
  [...GROUND_TEXT].forEach((ch, i) => {
    q.save();
    q.translate(X(0.55), Z(-16.6 + i * 1.28));
    q.scale(1, -1); // 캔버스 아래가 -z 이므로 뒤집는다
    q.scale(1, pz / px);
    drawChar(q, 'black-han-sans', ch, 0, 0, 1.12 * px);
    q.restore();
  });
  q.fillRect(X(2.2), 0, 0.1 * px, H);
  q.fillRect(X(-2.35), 0, 0.1 * px, H);
  // 닳은 자국으로 지운다
  q.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 9000; i++) {
    q.globalAlpha = r() * 0.8;
    q.beginPath(); q.ellipse(r() * W, r() * H, r.range(0.5, 5), r.range(0.5, 4), 0, 0, 7); q.fill();
  }
  for (let i = 0; i < 70; i++) { q.globalAlpha = r() * 0.55; q.fillRect(r() * W, r() * H, r.range(3, 40), r.range(20, 240)); }
  g.drawImage(layer, 0, 0);
  g.globalCompositeOperation = 'source-over';
  return c;
}

// 택시 배면 글씨
export function paintCab() {
  const c = canvas(256, 128);
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 256, 128);
  g.fillStyle = '#fff';
  [...CAB_TEXT].forEach((ch, i) => drawChar(g, 'black-han-sans', ch, 68 + i * 120, 64, 104));
  return c;
}
