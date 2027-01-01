// Korean lettering: gold on indigo, set in vertical columns read from right to left, with a vermilion seal.
import * as THREE from 'three';
import FONTS from 'virtual:fonts'; // the needed subsets of Song Myung, bundled by build.mjs
import { canvas } from './tex.js';

export const TEXT = '칠석월초이렛날밤그리고다시한해를기다린다견우직녀성 ';
const F = (px) => `${px}px "Song Myung", "Nanum Myeongjo", "Batang", serif`;

export async function loadFont() {
  const all = Promise.all(FONTS.map(([bytes, unicodeRange]) => { const f = new FontFace('Song Myung', bytes, { unicodeRange }); document.fonts.add(f); return f.load(); }));
  await Promise.race([all.catch(() => {}), new Promise(r => setTimeout(r, 2500))]);
}

function column(g, text, x, y, size, lead, fill) { // one vertical column, centred on x
  g.font = F(size); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fill; let cy = y;
  for (const ch of text) { if (ch === ' ') { cy += size * .50; continue; } g.fillText(ch, x, cy + size / 2); cy += size * lead; } return cy;
}
const goldFill = (g, y0, y1) => { const k = g.createLinearGradient(0, y0, 0, y1); k.addColorStop(0, '#f4dfa6'); k.addColorStop(.45, '#e6c477'); k.addColorStop(1, '#c99a4a'); return k; };
const make = (draw) => { const c = canvas(1920, 1080, (g) => { g.clearRect(0, 0, 1920, 1080); draw(g); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.premultiplyAlpha = false; return t; };

export function openingTitle() {
  return make((g) => {
    const X = 300, Y = 118; column(g, '칠석', X, Y, 176, 1.03, goldFill(g, Y, Y + 370));
    const e = column(g, '칠월 초이렛날 밤', X - 142, Y + 14, 35, 1.24, goldFill(g, Y, Y + 380));
    const s = 64, sx = X - 142 - s / 2, sy = e + 20; g.fillStyle = '#b5301f'; g.beginPath(); g.moveTo(sx + 3, sy); g.lineTo(sx + s - 2, sy + 2); g.lineTo(sx + s, sy + s - 3); g.lineTo(sx + 1, sy + s); g.closePath(); g.fill();
    g.save(); g.fillStyle = '#f3e3c4'; g.font = F(27); g.textAlign = 'center'; g.textBaseline = 'middle'; [['견', .74, .28], ['우', .74, .74], ['직', .27, .28], ['녀', .27, .74]].forEach(([c, u, v]) => g.fillText(c, sx + u * s, sy + v * s + 1)); g.restore();
  });
}
export function closingLine() {
  return make((g) => { const X = 292, Y = 92; column(g, '그리고 다시', X, Y, 46, 1.20, goldFill(g, Y, Y + 380)); column(g, '한 해를 기다린다', X - 78, Y + 52, 46, 1.20, goldFill(g, Y, Y + 420)); });
}
export function starLabel(text) {
  const c = canvas(96, 288, (g) => { column(g, text, 48, 8, 76, 1.16, '#ffffff'); }); const t = new THREE.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}
