// node build.mjs  ->  dist/ (self-contained, relative paths) + a root index.html that plays the same bundle
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';

const dev = process.argv.includes('--dev'), FONT = 'node_modules/@fontsource/song-myung';
fs.rmSync('dist', { recursive: true, force: true }); fs.mkdirSync('dist', { recursive: true });

// Song Myung ships as ninety unicode-range subsets: bundle only the ones our few words need.
const text = /TEXT = '([^']+)'/.exec(fs.readFileSync('src/title.js', 'utf8'))[1], need = new Set([...text].map(c => c.codePointAt(0)).filter(c => c !== 32)), fonts = [];
for (const m of fs.readFileSync(`${FONT}/index.css`, 'utf8').matchAll(/@font-face\s*{([^}]+)}/g)) {
  const file = /url\(\.\/files\/([^)]+\.woff2)\)/.exec(m[1])?.[1], range = /unicode-range:\s*([^;]+);/.exec(m[1])?.[1]; if (!file || !range) continue;
  const hit = range.split(',').some(r => { const [a, b] = r.trim().slice(2).split('-').map(h => parseInt(h, 16)); for (const c of need) if (c >= a && c <= (b ?? a)) return true; return false; });
  if (hit) fonts.push([path.resolve(FONT, 'files', file), range.trim()]);
}
const fontModule = { name: 'fonts', setup(b) {
  b.onResolve({ filter: /^virtual:fonts$/ }, () => ({ path: 'fonts', namespace: 'fonts' }));
  b.onLoad({ filter: /.*/, namespace: 'fonts' }, () => ({ resolveDir: process.cwd(), loader: 'js', contents: fonts.map(([f], i) => `import f${i} from ${JSON.stringify(f)};`).join('\n') + `\nexport default [${fonts.map(([, r], i) => `[f${i}, ${JSON.stringify(r)}]`).join(',')}];` }));
} };

await build({
  entryPoints: ['src/main.js'], bundle: true, format: 'iife', target: 'es2022', outfile: 'dist/main.js', minify: !dev, legalComments: 'eof', charset: 'utf8', logLevel: 'warning',
  loader: { '.woff2': 'binary' }, plugins: [fontModule],
});
const html = fs.readFileSync('src/index.html', 'utf8');
fs.writeFileSync('dist/index.html', html.replaceAll('%BASE%', './'));
fs.writeFileSync('index.html', html.replaceAll('%BASE%', './dist/'));
const lic = (t, f) => `${'='.repeat(78)}\n${t}\n${'='.repeat(78)}\n\n${fs.readFileSync(f, 'utf8').trim()}\n\n`;
fs.writeFileSync('dist/LICENSES.txt', lic('three.js 0.188.0 (npm: three) - MIT', 'node_modules/three/LICENSE') + lic('Song Myung, via @fontsource/song-myung 6.0.1 (npm) - SIL Open Font License 1.1', `${FONT}/LICENSE`));
for (const f of fs.readdirSync('dist')) console.log(f.padEnd(14), (fs.statSync(path.join('dist', f)).size / 1024).toFixed(0).padStart(5) + ' KB');
