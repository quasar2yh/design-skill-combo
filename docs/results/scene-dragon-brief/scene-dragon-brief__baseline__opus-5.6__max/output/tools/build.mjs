// src/ → film.js 한 파일로 묶는다. --dev 를 주면 압축하지 않는다.
import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
const dev = process.argv.includes('--dev');
const r = await build({
  entryPoints: ['src/main.js'], bundle: true, format: 'iife', target: 'es2022', outfile: 'film.js', minify: !dev, sourcemap: false, legalComments: 'eof', banner: { js: '/* three.js, meshoptimizer (MIT) 포함. 고지문은 LICENSES.txt */\n"use strict";' }, metafile: true, logLevel: 'info',
  plugins: dev ? [] : [{ name: 'glsl-min', setup(b) { /* 셰이더 문자열의 주석과 들여쓰기를 줄인다 */ b.onLoad({ filter: /src[\\/].*\.js$/ }, async (a) => { let s = await readFile(a.path, 'utf8'); s = s.replace(/\/\* glsl \*\/`([^`]*)`/g, (_, g) => '`' + g.replace(/\/\/[^\n]*/g, '').replace(/\n\s+/g, '\n').replace(/\n{2,}/g, '\n') + '`'); return { contents: s, loader: 'js' }; }); } }],
});
console.log('film.js', (Object.values(r.metafile.outputs)[0].bytes / 1024).toFixed(0) + ' KB');
