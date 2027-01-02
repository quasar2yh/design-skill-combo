// Bundles src/ + three (npm, pinned) into ./index.html + ./assets/film.js. Relative paths, no requests beyond
// these two files: fonts sit in the page, the product mesh in the script (so it also opens from disk).
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
const r = await build({
  entryPoints: ['src/main.js'], outfile: 'assets/film.js', bundle: true, format: 'iife', target: 'es2022', loader: { '.bin': 'binary' }, minify: !process.argv.includes('--dev'),
  sourcemap: false, legalComments: 'eof', metafile: true, logLevel: 'info',
});
writeFileSync('index.html', readFileSync('src/index.html', 'utf8').replace('/* FONTS */', () => readFileSync('src/fonts.css', 'utf8').trim()));
console.log('bundle', (Object.values(r.metafile.outputs)[0].bytes / 1024).toFixed(0) + ' KB');
