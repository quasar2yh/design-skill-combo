// 간판에 쓰는 글자만 골라 폰트 외곽선을 JSON 으로 뽑는다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as fontkit from 'fontkit';
import { neededGlyphs } from '../src/world/layout.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const need = neededGlyphs();
const out = {};
let n = 0;
for (const [font, chars] of Object.entries(need)) {
  const files = ['korean', 'latin'].map((s) => path.join(root, `node_modules/@fontsource/${font}/files/${font}-${s}-400-normal.woff2`)).filter((f) => fs.existsSync(f));
  const fonts = files.map((f) => fontkit.openSync(f));
  out[font] = {};
  for (const ch of [...chars].sort()) {
    const cp = ch.codePointAt(0);
    const f = fonts.find((q) => q.hasGlyphForCodePoint(cp));
    if (!f) { console.warn(`[글리프 없음] ${font} ${ch}`); continue; }
    const g = f.glyphForCodePoint(cp);
    const k = 1000 / f.unitsPerEm;
    const r = (v) => Math.round(v * k);
    let d = '';
    for (const c of g.path.commands) {
      const t = { moveTo: 'M', lineTo: 'L', quadraticCurveTo: 'Q', bezierCurveTo: 'C', closePath: 'Z' }[c.command];
      d += t + c.args.map(r).join(' ');
    }
    out[font][ch] = [r(g.advanceWidth), d];
    n++;
  }
}
const dst = path.join(root, 'src/data/glyphs.json');
fs.writeFileSync(dst, JSON.stringify(out));
console.log(`글리프 ${n}자, ${(fs.statSync(dst).size / 1024).toFixed(1)} KB`);
