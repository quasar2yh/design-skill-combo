// Bundle src/ into dist/app.js and write dist/index.html. Every URL is relative, so both this folder
// and dist/ on its own can be served from any static host or sub-path.
import { build } from 'esbuild';
import fs from 'fs';
const dev = process.argv.includes('--dev');
const r = await build({
  entryPoints: ['src/main.js'], outfile: 'dist/app.js', bundle: true, format: 'esm', target: 'es2021',
  minify: !dev, legalComments: 'none', metafile: true, logLevel: 'warning',
  banner: { js: '/* three.js r188 (MIT) is bundled in this file, see licenses/ */' },
});
fs.writeFileSync('dist/index.html', fs.readFileSync('index.html', 'utf8').replaceAll('./dist/', './'));
for (const [k, v] of Object.entries(r.metafile.outputs)) console.log(k, (v.bytes / 1024).toFixed(0), 'KB');
