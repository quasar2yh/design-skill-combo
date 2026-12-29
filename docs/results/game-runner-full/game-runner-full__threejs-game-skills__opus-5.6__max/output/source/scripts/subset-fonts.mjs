// 화면에 실제로 쓰는 글자만 남긴 폰트를 만든다: npm run fonts
// 원본은 npm 패키지(@fontsource, 버전 고정)이고 결과만 src/assets/fonts에 저장한다.
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'src/assets/fonts');

const FACES = [
  { family: 'Gowun Batang', pack: 'gowun-batang', weight: 700 },
  { family: 'Gowun Dodum', pack: 'gowun-dodum', weight: 400 },
];

async function collect(dir) {
  let text = '';
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) text += await collect(full);
    else if (entry.name.endsWith('.ts')) text += await readFile(full, 'utf8');
  }
  return text;
}

// 주석과 개발용 문구까지 넣지 않도록 화면 글자가 있는 곳만 읽는다.
const sources = [await readFile(path.join(root, 'index.html'), 'utf8'), await collect(path.join(root, 'src/ui')), await collect(path.join(root, 'src/game')), await readFile(path.join(root, 'src/main.ts'), 'utf8')];
const visible = sources
  .join('\n')
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/^\s*\/\/.*$/gm, '');
const hangul = [...new Set(visible.match(/[ㄱ-ㆎ가-힣]/g) ?? [])].sort().join('');
const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('');
const symbols = '×·←→↑↓–—…‘’“”';

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

const rules = [];
for (const { family, pack, weight } of FACES) {
  for (const [part, text, range] of [
    ['korean', hangul + symbols, 'U+2010-2027, U+2190-2199, U+3131-318E, U+AC00-D7A3'],
    ['latin', ascii + '×·', 'U+0020-007E, U+00B7, U+00D7'],
  ]) {
    const source = await readFile(path.join(root, `node_modules/@fontsource/${pack}/files/${pack}-${part}-${weight}-normal.woff2`));
    const result = await subsetFont(source, text, { targetFormat: 'woff2' });
    const file = `${pack}-${part}.woff2`;
    await writeFile(path.join(outDir, file), result);
    rules.push(
      `@font-face {\n  font-family: '${family}';\n  font-weight: ${weight};\n  font-display: swap;\n  src: url('./assets/fonts/${file}') format('woff2');\n  unicode-range: ${range};\n}`,
    );
    console.log(file, `${(result.length / 1024).toFixed(1)}KB`);
  }
  await writeFile(path.join(outDir, `${pack}-OFL.txt`), await readFile(path.join(root, `node_modules/@fontsource/${pack}/LICENSE`)));
}
await writeFile(path.join(root, 'src/fonts.css'), `/* scripts/subset-fonts.mjs가 만든 파일. 화면 글자를 바꾸면 npm run fonts로 다시 만든다. */\n${rules.join('\n\n')}\n`);
console.log('한글', hangul.length, '자');
