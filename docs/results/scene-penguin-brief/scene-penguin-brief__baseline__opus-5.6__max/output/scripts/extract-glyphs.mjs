// 효과음 글자에 쓸 글리프 외곽선만 폰트에서 뽑아 src/glyphs.js 로 저장한다.
// 폰트: Bagel Fat One (SIL Open Font License 1.1) — @fontsource/bagel-fat-one
import { readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as fontkit from 'fontkit';

const CHARS = [...new Set('꼬르륵철퍼덕휴톡첨벙미끄럼주의!~')];

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const fontDir = join(root, 'node_modules/@fontsource/bagel-fat-one/files');
const files = readdirSync(fontDir).filter((f) => f.endsWith('.woff2'));

const glyphs = {};
let unitsPerEm = 1000;

for (const file of files) {
  const missing = CHARS.filter((c) => !glyphs[c]);
  if (missing.length === 0) break;
  const font = fontkit.openSync(join(fontDir, file));
  for (const ch of missing) {
    const cp = ch.codePointAt(0);
    if (!font.hasGlyphForCodePoint(cp)) continue;
    const glyph = font.glyphForCodePoint(cp);
    const { minX, minY, maxX, maxY } = glyph.bbox;
    unitsPerEm = font.unitsPerEm;
    glyphs[ch] = {
      d: glyph.path.toSVG().replace(/(\d+)\.\d+/g, '$1'),
      adv: Math.round(glyph.advanceWidth),
      box: [minX, minY, maxX, maxY].map(Math.round),
    };
  }
}

const notFound = CHARS.filter((c) => !glyphs[c]);
if (notFound.length) throw new Error(`폰트에 없는 글자: ${notFound.join(' ')}`);

const body = CHARS.map((c) => `  ${JSON.stringify(c)}: ${JSON.stringify(glyphs[c])},`).join('\n');
writeFileSync(
  join(root, 'src/glyphs.js'),
  `// scripts/extract-glyphs.mjs 가 만든 파일. 직접 고치지 말 것.
// 글자 모양: Bagel Fat One — Copyright 2022 The Bagel Fat Project Authors
// (https://github.com/JAMO-TYPEFACE/BagelFat), SIL Open Font License 1.1
export const UNITS_PER_EM = ${unitsPerEm};
export const GLYPHS = {
${body}
};
`,
);
console.log(`글리프 ${CHARS.length}개 저장 (em ${unitsPerEm})`);
