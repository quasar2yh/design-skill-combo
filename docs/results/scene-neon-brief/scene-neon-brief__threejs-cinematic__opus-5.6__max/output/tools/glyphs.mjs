// Extract the outlines of just the letters used on signs from OFL fonts (fontsource npm packages).
// Output: dist/assets/glyphs.json  { font: { upem, asc, g: { char: [advance, "path"] } } }
// The fonts are npm packages; only the outlines of the letters used on signs end up in the page.
import fs from 'fs';
import path from 'path';
import * as fontkit from 'fontkit';
import { SIGNS, FASCIA, STAND, EXTRA_TEXT } from '../src/signs-data.js';
const proj = path.resolve(import.meta.dirname, '..');

const PKG = { bhs: 'black-han-sans', doh: 'do-hyeon', jua: 'jua', song: 'song-myung', dok: 'east-sea-dokdo', yeon: 'yeon-sung' };
const need = {};
const add = (f, s) => { if (!f || !s) return; const k = (need[f] ||= new Set()); for (const c of [].concat(s).join('')) if (c !== ' ') k.add(c); };
for (const s of [...SIGNS, ...FASCIA, ...STAND]) { add(s.f, s.t); add(s.f, s.sub); }
for (const [f, s] of Object.entries(EXTRA_TEXT)) add(f, s);

const out = {};
for (const [k, chars] of Object.entries(need)) {
  const dir = path.join(proj, 'node_modules/@fontsource', PKG[k], 'files');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.woff2') && f.includes('-400-'));
  const g = {};
  let upem = 1000, asc = 800;
  for (const f of files) {
    const font = fontkit.create(fs.readFileSync(path.join(dir, f)));
    upem = font.unitsPerEm; asc = font.ascent;
    const has = new Set(font.characterSet);
    for (const c of chars) {
      if (g[c] || !has.has(c.codePointAt(0))) continue;
      const gl = font.glyphForCodePoint(c.codePointAt(0));
      const sc = 1000 / upem;
      let d = '';
      for (const cmd of gl.path.commands) {
        const a = cmd.args.map((v) => Math.round(v * sc));
        d += { moveTo: 'M', lineTo: 'L', quadraticCurveTo: 'Q', bezierCurveTo: 'C', closePath: 'Z' }[cmd.command] + a.join(' ');
      }
      g[c] = [Math.round(gl.advanceWidth * sc), d];
    }
  }
  const miss = [...chars].filter((c) => !g[c]);
  out[k] = g;
  console.log(k, PKG[k], chars.size, 'glyphs', miss.length ? 'missing ' + miss.join('') : 'ok');
}
fs.writeFileSync(path.join(proj, 'dist/assets/glyphs.json'), JSON.stringify(out));
console.log('bytes', fs.statSync(path.join(proj, 'dist/assets/glyphs.json')).size);
