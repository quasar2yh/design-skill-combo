// Subsets Hahmlet (npm @fontsource/hahmlet, SIL OFL 1.1) to the glyphs the film uses -> src/fonts.css (inlined at build).
// Run: npm run fonts
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import subset from 'subset-font';
import { COPY } from '../src/copy.js';

const pkg = new URL('../node_modules/@fontsource/hahmlet/', import.meta.url);
const use = { 200: COPY.name + COPY.line.join(' '), 300: COPY.tag + COPY.name + COPY.line.join(' '), 500: COPY.glyph };
const faces = [];
for (const [w, text] of Object.entries(use)) {
  const left = new Set([...text].map((c) => c.codePointAt(0)));
  const css = readFileSync(new URL(`${w}.css`, pkg), 'utf8');
  for (const m of css.matchAll(/@font-face\s*{([^}]+)}/g)) {
    const file = m[1].match(/url\(\.\/files\/([^)]+\.woff2)\)/)[1];
    const ranges = (m[1].match(/unicode-range:\s*([^;]+);/)?.[1] ?? 'U+0-10FFFF').split(',').map((r) => r.trim().slice(2).split('-').map((h) => parseInt(h, 16)));
    const hit = [...left].filter((c) => ranges.some(([a, b = a]) => c >= a && c <= b));
    if (!hit.length) continue;
    hit.forEach((c) => left.delete(c));
    const buf = await subset(readFileSync(new URL(`files/${file}`, pkg)), String.fromCodePoint(...hit), { targetFormat: 'woff2' });
    faces.push(`@font-face{font-family:Hahmlet;font-style:normal;font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${buf.toString('base64')}) format("woff2");unicode-range:${hit.map((c) => 'U+' + c.toString(16)).join(',')}}`);
  }
  if (left.size) throw new Error(`missing glyphs at ${w}: ${String.fromCodePoint(...left)}`);
}
writeFileSync(new URL('../src/fonts.css', import.meta.url), faces.join('\n') + '\n');
mkdirSync(new URL('../assets/licenses/', import.meta.url), { recursive: true });
copyFileSync(new URL('LICENSE', pkg), new URL('../assets/licenses/Hahmlet-OFL.txt', import.meta.url));
console.log(faces.length, 'faces', (faces.join('').length / 1024).toFixed(1) + ' KB');
