// One canvas atlas holds every lit face in the alley: acrylic signs, LED strips, windows, posters, menus.
// Letters are drawn from font outlines (assets/glyphs.json), so there is no web-font loading race.

import { rng } from './util.js';

const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };

export class Atlas {
  constructor(glyphs, size = 4096, height = 4096) {
    this.glyphs = glyphs;
    this.cache = new Map(); this.measure = false;
    this.w = size; this.h = height;
    this.canvas = document.createElement('canvas');
    this.canvas.width = size; this.canvas.height = height;
    this.g = this.canvas.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' });
    this.g.fillStyle = '#000'; this.g.fillRect(0, 0, size, height);
    this.x = 4; this.y = 4; this.row = 0;
    this.regions = {};
    this.R = rng(77);
  }

  path(font, ch) {
    const k = font + ch;
    let p = this.cache.get(k);
    if (!p) {
      const g = this.glyphs[font] && this.glyphs[font][ch];
      p = g ? { adv: g[0] / 1000, p: new Path2D(g[1]), box: bounds(g[1]) } : null;
      this.cache.set(k, p);
    }
    return p;
  }

  // Allocate a region of w x h pixels (shelf packing).
  alloc(key, w, h) {
    w = Math.ceil(w); h = Math.ceil(h);
    if (this.x + w + 6 > this.w) { this.x = 4; this.y += this.row + 6; this.row = 0; }
    const r = { x: this.x, y: this.y, w, h };
    this.x += w + 6; this.row = Math.max(this.row, h);
    if (this.y + h > this.h) console.warn('atlas full', key, this.y + h);
    r.uv = [r.x / this.w, 1 - (r.y + r.h) / this.h, (r.x + r.w) / this.w, 1 - r.y / this.h]; // u0 v0(bottom) u1 v1(top)
    this.regions[key] = r;
    return r;
  }

  // Clip + local coordinates, y down, origin top-left of the region.
  paint(r, fn) {
    const g = this.g;
    g.save();
    g.beginPath(); g.rect(r.x - 2, r.y - 2, r.w + 4, r.h + 4); g.clip();
    g.translate(r.x, r.y);
    fn(g, r.w, r.h);
    g.restore();
  }

  // Draw one glyph scaled so that its ink box fills [x,y,w,h].
  glyph(g, font, ch, x, y, w, h, keep = 0.0) {
    if (ch === '·') { g.beginPath(); g.arc(x + w / 2, y + h / 2, Math.min(w, h) * 0.13, 0, 7); g.fill(); return; }
    const q = this.path(font, ch);
    if (!q) return;
    const [bx, by, bw, bh] = q.box;
    let sx = w / bw, sy = h / bh;
    if (keep) { const s = Math.min(sx, sy); sx = sx * (1 - keep) + s * keep; sy = sy * (1 - keep) + s * keep; }
    g.save();
    g.translate(x + w / 2, y + h / 2);
    g.scale(sx, -sy);
    g.translate(-(bx + bw / 2), -(by + bh / 2));
    g.fill(q.p);
    g.restore();
  }

  // Natural line of text, em size px, returns width. align: 0 left, .5 centre.
  text(g, font, str, x, y, px, align = 0.5, track = 0) {
    let w = 0;
    const list = [...str].map((c) => {
      const q = c === ' ' ? { adv: 0.3 } : c === '·' ? { adv: 0.4, dot: 1 } : this.path(font, c) || { adv: 0.5 };
      const r = { c, q, x: w };
      w += (q.adv + track) * px;
      return r;
    });
    w -= track * px;
    const x0 = x - w * align;
    for (const { q, x: ox } of list) {
      if (q.dot) { g.beginPath(); g.arc(x0 + ox + 0.2 * px, y - 0.34 * px, 0.08 * px, 0, 7); g.fill(); continue; }
      if (!q.p) continue;
      g.save(); g.translate(x0 + ox, y); g.scale(px / 1000, -px / 1000); g.fill(q.p); g.restore();
    }
    return w;
  }

  // Blurred copy only (canvas shadow thrown from off-screen), works in every browser.
  glow(g, color, blur, alpha, draw) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.shadowColor = color; g.shadowBlur = blur * 2; g.globalAlpha = alpha;
    const off = 9000;
    g.shadowOffsetX = off; g.shadowOffsetY = 0;
    g.translate(-off, 0);
    g.fillStyle = '#fff'; g.strokeStyle = '#fff';
    draw(g);
    g.restore();
  }

  // Dust, drip marks and dead bugs: what ten years of rain does to an acrylic face.
  grime(g, w, h, amount = 1, R = this.R) {
    g.save();
    g.globalCompositeOperation = 'multiply';
    const e = g.createLinearGradient(0, 0, 0, h);
    e.addColorStop(0, css([150, 146, 138], 0.55 * amount)); e.addColorStop(0.06, 'rgba(255,255,255,0)');
    e.addColorStop(0.9, 'rgba(255,255,255,0)'); e.addColorStop(1, css([120, 110, 95], 0.75 * amount));
    g.fillStyle = e; g.fillRect(0, 0, w, h);
    for (const [x, d] of [[0, 1], [w, -1]]) {
      const s = g.createLinearGradient(x, 0, x + d * w * 0.1, 0);
      s.addColorStop(0, css([110, 104, 96], 0.6 * amount)); s.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = s; g.fillRect(0, 0, w, h);
    }
    const n = Math.round(w * 0.16);
    for (let i = 0; i < n; i++) {
      const x = R() * w, l = h * (0.05 + 0.4 * R() * R()), t = 0.6 + R() * 2.4;
      const s = g.createLinearGradient(0, 0, 0, l);
      const a = (0.1 + 0.35 * R()) * amount;
      s.addColorStop(0, css([70, 62, 52], a)); s.addColorStop(1, css([70, 62, 52], 0));
      g.fillStyle = s; g.fillRect(x, 0, t, l);
    }
    for (let i = 0; i < n * 2; i++) {
      g.fillStyle = css([50, 44, 38], 0.15 + 0.4 * R());
      const y = h - Math.abs(R() + R() - 1) * h * 0.3;
      g.fillRect(R() * w, y, 1 + R() * 2.5, 1 + R() * 2);
    }
    g.restore();
  }

  // Uneven backlight of fluorescent tubes behind the acrylic.
  tubes(g, w, h, ppm, vertical, R = this.R, sick = 0) {
    g.save();
    g.globalCompositeOperation = 'multiply';
    const n = Math.max(1, Math.round((vertical ? w : h) / ppm / 0.34));
    const s = vertical ? g.createLinearGradient(0, 0, w, 0) : g.createLinearGradient(0, 0, 0, h);
    for (let i = 0; i <= 12 * n; i++) {
      const t = i / (12 * n), k = 0.5 - 0.5 * Math.cos(t * n * Math.PI * 2);
      const v = 168 + 87 * Math.pow(k, 0.8);
      s.addColorStop(t, css([v, v, v]));
    }
    g.fillStyle = s; g.fillRect(0, 0, w, h);
    const L = (vertical ? h : w) / ppm, m = Math.max(1, Math.round(L / 1.25));
    for (let i = 0; i < m; i++) {
      const a = (i / m) * (vertical ? h : w), b = (vertical ? h : w) / m;
      const k = sick && i === m - 1 ? 0.34 + 0.2 * R() : 0.86 + 0.14 * R();
      g.fillStyle = css([255 * k, 255 * Math.min(1, k * 1.04), 255 * k]);
      if (vertical) g.fillRect(0, a, w, b); else g.fillRect(a, 0, b, h);
      const q = vertical ? g.createLinearGradient(0, a - b * 0.06, 0, a + b * 0.06) : g.createLinearGradient(a - b * 0.06, 0, a + b * 0.06, 0);
      q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.5, 'rgba(90,90,90,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)');
      if (i) { g.fillStyle = q; g.fillRect(0, 0, w, h); }
    }
    g.restore();
  }

  // Mean linear colour of a region, used as the emitter colour for the light bake.
  average(r) {
    if (!this.measure) return [0, 0, 0]; // only tools/bake-page.js needs emitter colours
    const d = this.g.getImageData(r.x, r.y, r.w, r.h).data;
    const o = [0, 0, 0];
    let n = 0;
    for (let i = 0; i < d.length; i += 4 * 7) { o[0] += LUT[d[i]]; o[1] += LUT[d[i + 1]]; o[2] += LUT[d[i + 2]]; n++; }
    return o.map((v) => v / n);
  }
}

const LUT = new Float32Array(256).map((_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });

function bounds(d) {
  const n = d.match(/-?\d+/g).map(Number);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i < n.length; i += 2) { x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]); y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]); }
  return [x0, y0, x1 - x0, y1 - y0];
}

// ---------------------------------------------------------------------------------------------
// Painters
// ---------------------------------------------------------------------------------------------

export function paintBox(A, key, s, ppm) {
  const r = A.alloc(key, s.w * ppm, s.h * ppm);
  const R = rng(key.length * 31 + Math.round((s.z + 50) * 97));
  const vertical = s.h >= s.w;
  A.paint(r, (g, w, h) => {
    const ink = rgb(s.ink), bg = rgb(s.bg);
    g.fillStyle = s.bg; g.fillRect(-2, -2, w + 4, h + 4);
    const str = [...s.t];
    const pad = Math.min(w, h) * 0.1;
    const subH = s.sub ? (vertical ? w * 0.42 : 0) : 0;
    const split = s.style === 'split';
    const H = h - subH - pad * (s.sub ? 1.4 : 2);

    if (split) {
      g.fillStyle = s.bg2; g.fillRect(-2, h - subH - pad * 1.2, w + 4, subH + pad * 1.2 + 4);
    }
    const letters = (q) => {
      if (vertical) {
        const ch = H / str.length;
        str.forEach((c, i) => {
          if (c === ' ') return;
          const m = Math.min(ch * 0.88, w * 1.25), lw = Math.min(w * 0.76, m * 1.22);
          A.glyph(q, s.f, c, (w - lw) / 2, pad + i * ch + (ch - m) / 2, lw, m, 0.35);
        });
      } else {
        const px = h * 0.74;
        let tw = 0;
        for (const c of str) tw += (c === ' ' ? 0.3 : c === '·' ? 0.4 : (A.path(s.f, c) || { adv: 0.5 }).adv) * px;
        const k = Math.min(1.25, (w * 0.9) / tw);
        q.save(); q.translate(w / 2, h * 0.5 + px * 0.34); q.scale(k, 1);
        A.text(q, s.f, s.t, 0, 0, px, 0.5); q.restore();
      }
    };
    if (s.style === 'dark') {
      A.glow(g, s.ink, w * 0.16, 0.5, letters);
      A.glow(g, s.ink, w * 0.04, 0.6, letters);
    } else {
      // faint inner border line, like cut vinyl
      g.strokeStyle = css(ink, 0.8); g.lineWidth = Math.max(1.5, Math.min(w, h) * 0.018);
      const b = Math.min(w, h) * 0.055;
      if (!split) g.strokeRect(b, b, w - 2 * b, h - 2 * b);
    }
    g.fillStyle = s.ink; letters(g);
    if (s.sub && vertical) {
      g.fillStyle = split ? s.ink2 : css(ink, 0.92);
      const n = s.sub.length, sz = Math.min(subH * 0.82, (w * 0.84) / n);
      [...s.sub].forEach((c, i) => A.glyph(g, s.f, c, w / 2 + (i - n / 2) * sz + sz * 0.05, h - pad * 0.55 - subH * 0.5 - sz * 0.45, sz * 0.9, sz * 0.9, 0.6));
    }
    if (s.style !== 'dark') A.tubes(g, w, h, ppm, vertical, R, s.sick);
    A.grime(g, w, h, s.style === 'dark' ? 0.6 : 1, R);
  });
  return r;
}

// Dark painted panel behind bent tubes, with the light of the tubes pooling on it.
export function paintPanel(A, key, w, h, ppm, strokes, base = '#0b0a0c') {
  const r = A.alloc(key, w * ppm, h * ppm);
  const R = rng(Math.round(w * 971 + h * 313));
  A.paint(r, (g, W, H) => {
    g.fillStyle = base; g.fillRect(-2, -2, W + 4, H + 4);
    for (let i = 0; i < 60; i++) { g.fillStyle = css([60, 56, 52], 0.05 + R() * 0.07); g.fillRect(R() * W, R() * H, 1 + R() * 3, 4 + R() * 40); }
    for (const grp of strokes) {
      const draw = (q) => {
        q.lineWidth = Math.max(2, 0.02 * ppm); q.lineCap = 'round'; q.lineJoin = 'round';
        for (const s of grp.paths) {
          q.beginPath();
          s.p.forEach((p, i) => (i ? q.lineTo(W / 2 + p[0] * ppm, H / 2 - p[1] * ppm) : q.moveTo(W / 2 + p[0] * ppm, H / 2 - p[1] * ppm)));
          if (s.closed) q.closePath();
          q.stroke();
        }
      };
      A.glow(g, grp.color, 0.028 * ppm, 0.85, draw);
      A.glow(g, grp.color, 0.075 * ppm, 0.8, draw);
      A.glow(g, grp.color, 0.2 * ppm, 0.7, draw);
    }
    A.grime(g, W, H, 0.7, R);
  });
  return r;
}

export function paintLed(A, key, s) {
  const em = 20; // dot rows per glyph
  const chars = [...s.t];
  const v = s.dir === 'v';
  const wpx = v ? em : Math.ceil(chars.reduce((a, c) => a + (c === ' ' ? 0.5 : 1.06), 0) * em), hpx = v ? chars.reduce((a, c) => a + (c === ' ' ? 10 : em + 2), 0) : em;
  const r = A.alloc(key, wpx, hpx);
  A.paint(r, (g) => {
    g.fillStyle = '#000'; g.fillRect(-2, -2, wpx + 4, hpx + 4);
    g.fillStyle = '#fff';
    let o = 0;
    for (const c of chars) {
      if (c === ' ') { o += v ? 10 : em * 0.5; continue; }
      if (v) { A.glyph(g, 'doh', c, 1.5, o + 1.5, em - 3, em - 3, 0.4); o += em + 2; } else { A.glyph(g, 'doh', c, o + 1, 1.5, em - 2.5, em - 3, 0.4); o += em * 1.06; }
    }
    // threshold to hard dots
    const d = A.g.getImageData(r.x, r.y, r.w, r.h);
    for (let i = 0; i < d.data.length; i += 4) { const q = d.data[i] > 104 ? 255 : 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = q; }
    A.g.putImageData(d, r.x, r.y);
  });
  return r;
}

// Lit windows. Nobody is ever in them.
export function paintWindows(A) {
  const R = rng(4242);
  const out = [];
  const W = 190, H = 150;
  const kinds = [
    { c: [255, 196, 120], k: 'curtain' }, { c: [255, 214, 160], k: 'blind' }, { c: [190, 226, 255], k: 'tv' }, { c: [255, 170, 84], k: 'plants' },
    { c: [204, 238, 224], k: 'tube' }, { c: [255, 150, 110], k: 'curtain' }, { c: [170, 210, 235], k: 'blind' }, { c: [255, 206, 140], k: 'paper' },
  ];
  kinds.forEach((q, n) => {
    const r = A.alloc('win' + n, W, H);
    A.paint(r, (g, w, h) => {
      const top = g.createLinearGradient(0, 0, 0, h);
      top.addColorStop(0, css(q.c.map((v) => v * 0.95))); top.addColorStop(0.45, css(q.c.map((v) => v * 0.62))); top.addColorStop(1, css(q.c.map((v) => v * 0.26)));
      g.fillStyle = top; g.fillRect(0, 0, w, h);
      if (q.k === 'curtain') {
        for (let x = 0; x < w; x += 5) {
          const open = x > w * 0.56 && x < w * 0.7;
          const k = 0.55 + 0.45 * Math.sin(x * 0.42 + Math.sin(x * 0.11) * 2);
          g.fillStyle = open ? css([12, 10, 8], 0.75) : css([30, 16, 8], 0.42 * (1 - k));
          g.fillRect(x, 0, 5, h);
        }
      } else if (q.k === 'blind') {
        for (let y = 0; y < h; y += 6) { g.fillStyle = css([8, 10, 12], y > h * 0.72 ? 0.2 : 0.62); g.fillRect(0, y, w, 2.6); }
        g.fillStyle = css([8, 8, 10], 0.8); g.fillRect(w * 0.3, 0, 1.5, h); g.fillRect(w * 0.74, 0, 1.5, h);
      } else if (q.k === 'tv') {
        g.fillStyle = css([4, 8, 14], 0.72); g.fillRect(0, 0, w, h);
        const t = g.createRadialGradient(w * 0.3, h * 0.75, 4, w * 0.3, h * 0.75, w * 0.6);
        t.addColorStop(0, css(q.c, 0.95)); t.addColorStop(1, css(q.c, 0)); g.fillStyle = t; g.fillRect(0, 0, w, h);
      } else if (q.k === 'plants') {
        g.fillStyle = css([10, 8, 4], 0.92);
        for (let i = 0; i < 26; i++) { const x = R() * w, y = h - R() * h * 0.5; g.beginPath(); g.ellipse(x, y, 4 + R() * 12, 2 + R() * 5, R() * 3, 0, 7); g.fill(); }
        g.fillRect(0, h * 0.86, w, h);
      } else if (q.k === 'tube') {
        g.fillStyle = css([250, 255, 250]); g.fillRect(w * 0.18, h * 0.08, w * 0.6, 5);
        g.fillStyle = css([16, 24, 24], 0.55); g.fillRect(w * 0.05, h * 0.5, w * 0.3, h); g.fillRect(w * 0.62, h * 0.36, w * 0.24, h);
      } else {
        for (let i = 0; i < 9; i++) { g.fillStyle = css([150, 120, 80], 0.16 + R() * 0.3); g.fillRect((i % 3) * w * 0.33, Math.floor(i / 3) * h * 0.33, w * 0.32, h * 0.32); }
      }
      g.globalCompositeOperation = 'multiply';
      const v = g.createRadialGradient(w / 2, h * 0.4, h * 0.2, w / 2, h * 0.5, w * 0.72);
      v.addColorStop(0, '#fff'); v.addColorStop(1, '#6a6a6a'); g.fillStyle = v; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
    });
    out.push(r);
  });
  return out;
}

// Wall posters and flyers (lit by the scene, not emissive).
export function paintPosters(A) {
  const R = rng(99);
  const out = [];
  const one = (key, w, h, fn) => { const r = A.alloc(key, w, h); A.paint(r, (g) => { fn(g, w, h); A.grime(g, w, h, 0.9, R); wear(g, w, h, R); }); out.push(r); };
  one('p_moon', 150, 214, (g, w, h) => {
    g.fillStyle = '#16323c'; g.fillRect(0, 0, w, h);
    const q = g.createRadialGradient(w * 0.44, h * 0.36, 2, w * 0.5, h * 0.4, w * 0.36);
    q.addColorStop(0, '#fff8e0'); q.addColorStop(0.95, '#cfc7a4'); q.addColorStop(1, 'rgba(207,199,164,0)');
    g.fillStyle = q; g.beginPath(); g.arc(w / 2, h * 0.4, w * 0.36, 0, 7); g.fill();
    g.fillStyle = '#f5ecd0'; A.text(g, 'song', '달 이주 설명회', w / 2, h * 0.78, 21); g.fillStyle = '#d8502c'; A.text(g, 'bhs', '마지막 모집', w / 2, h * 0.93, 24);
  });
  one('p_miss', 130, 180, (g, w, h) => {
    g.fillStyle = '#d8d2c2'; g.fillRect(0, 0, w, h); g.fillStyle = '#a01818'; A.text(g, 'bhs', '사람을', w / 2, 36, 32);
    g.fillStyle = '#222'; A.text(g, 'doh', '찾습니다', w / 2, 64, 27);
    g.fillStyle = '#8b8678'; g.fillRect(w * 0.24, 76, w * 0.52, 66); g.fillStyle = '#4b473f'; g.beginPath(); g.arc(w / 2, 103, 14, 0, 7); g.fill(); g.beginPath(); g.ellipse(w / 2, 142, 27, 22, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#333'; for (let i = 0; i < 3; i++) g.fillRect(18, 152 + i * 8, w - 36 - i * 16, 2.5);
  });
  one('p_lease', 190, 120, (g, w, h) => { g.fillStyle = '#c9bd52'; g.fillRect(0, 0, w, h); g.fillStyle = '#8c1212'; A.text(g, 'bhs', '임대', w / 2, 78, 74); g.fillStyle = '#222'; for (let i = 0; i < 2; i++) g.fillRect(24, 92 + i * 10, w - 48, 3); });
  one('p_warn', 120, 90, (g, w, h) => { g.fillStyle = '#b98a12'; g.fillRect(0, 0, w, h); g.fillStyle = '#141414'; A.text(g, 'doh', '고압 위험', w / 2, 38, 27); A.text(g, 'doh', '만지지 마시오', w / 2, 70, 19); });
  one('p_ad', 130, 180, (g, w, h) => { g.fillStyle = '#7d1f2b'; g.fillRect(0, 0, w, h); g.fillStyle = '#f0d9a8'; A.text(g, 'song', '마지막', w / 2, 60, 36); A.text(g, 'song', '달', w / 2, 128, 64); g.fillRect(20, 146, w - 40, 3); g.fillRect(34, 156, w - 68, 3); });
  return out;
}
function wear(g, w, h, R) {
  g.save(); g.globalCompositeOperation = 'multiply';
  for (let i = 0; i < 5; i++) { const x = R() * w; g.fillStyle = 'rgba(70,62,50,.28)'; g.fillRect(x, 0, 1, h); }
  g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 4; i++) { // torn corners show the wall colour
    g.fillStyle = '#2c2a28'; const c = R() > 0.5 ? w : 0, y = R() > 0.5 ? h : 0, s = 6 + R() * 24;
    g.beginPath(); g.moveTo(c, y); g.lineTo(c + (c ? -s : s), y); g.lineTo(c, y + (y ? -s : s) * (0.5 + R())); g.fill();
  }
  g.restore();
}

// Vending machine front: rows of cans, mostly sold out.
export function paintVending(A) {
  const r = A.alloc('vending', 260, 420);
  const R = rng(5);
  A.paint(r, (g, w, h) => {
    const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#eefcff'); q.addColorStop(0.55, '#bfe9f4'); q.addColorStop(0.56, '#0f3b4b'); q.addColorStop(1, '#0a2733');
    g.fillStyle = q; g.fillRect(0, 0, w, h);
    g.fillStyle = '#0c86a8'; g.fillRect(0, 0, w, h * 0.12); g.fillStyle = '#fff'; A.text(g, 'bhs', '자판기', w / 2, h * 0.095, 40);
    const cols = ['#c8281e', '#1e63c8', '#e0a21a', '#2c9c5a', '#e8e4da', '#6a3a1e', '#d24f86'];
    for (let y = 0; y < 3; y++) for (let x = 0; x < 7; x++) {
      const px = w * 0.06 + x * w * 0.127, py = h * (0.15 + y * 0.135);
      g.fillStyle = 'rgba(30,70,84,.35)'; g.fillRect(px - 2, py + h * 0.1, w * 0.115, 4);
      if (R() < 0.3) { g.fillStyle = '#d2271e'; g.fillRect(px + 4, py + h * 0.112, w * 0.07, 5); continue; }
      const s = g.createLinearGradient(px, 0, px + w * 0.095, 0); const c = rgb(cols[R.int(0, 6)]);
      s.addColorStop(0, css(c.map((v) => v * 0.45))); s.addColorStop(0.35, css(c)); s.addColorStop(0.5, css(c.map((v) => Math.min(255, v + 70)))); s.addColorStop(1, css(c.map((v) => v * 0.4)));
      g.fillStyle = s; g.beginPath(); g.roundRect(px, py, w * 0.095, h * 0.1, 5); g.fill();
      g.fillStyle = '#4fc878'; g.fillRect(px + 4, py + h * 0.112, w * 0.07, 4);
    }
    g.fillStyle = '#05161c'; g.fillRect(w * 0.1, h * 0.8, w * 0.8, h * 0.12);
    g.fillStyle = '#ffce5a'; A.text(g, 'doh', '냉', w * 0.2, h * 0.7, 30); g.fillStyle = '#ff6a4a'; A.text(g, 'doh', '온', w * 0.34, h * 0.7, 30);
    g.fillStyle = '#9fe'; g.fillRect(w * 0.62, h * 0.63, w * 0.24, h * 0.05);
    A.grime(g, w, h, 0.5, R);
  });
  return r;
}

// Menu boards on the back wall of the noodle bar.
export function paintMenu(A) {
  const r = A.alloc('menu', 420, 250);
  const R = rng(8);
  A.paint(r, (g, w, h) => {
    const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#ffcf8a'); q.addColorStop(0.5, '#d98a3e'); q.addColorStop(1, '#5a2a10');
    g.fillStyle = q; g.fillRect(0, 0, w, h);
    ['국수', '비빔국수', '만두', '어묵', '김밥', '왕만두'].forEach((t, i) => {
      const x = 18 + i * 66; g.fillStyle = '#f4e6c8'; g.fillRect(x, 20, 54, 128); g.fillStyle = '#7a1408';
      [...t].forEach((c, j) => A.glyph(g, 'dok', c, x + 11, 26 + j * 29, 32, 27, 0.5));
    });
    g.fillStyle = 'rgba(40,16,6,.7)'; g.fillRect(0, h * 0.7, w, 6);
    for (let i = 0; i < 12; i++) { g.fillStyle = css([60 + R() * 120, 40 + R() * 50, 20], 0.9); g.fillRect(14 + i * 33, h * 0.7 - 26 - R() * 12, 18, 34); }
  });
  return r;
}

export const regionGain = (A, r, gain) => A.average(r).map((v) => v * gain);
