// node tools/build.mjs [--dev]  →  dist/app.js, dist/index.html, index.html (모두 상대 경로)
import { build } from 'esbuild';
import fs from 'node:fs';
const dev = process.argv.includes('--dev');
// 모듈 대신 일반 스크립트(iife)로 묶는다: .js의 MIME을 잘못 알려 주는 정적 서버에서도 실행된다
await build({ entryPoints: ['src/main.js'], bundle: true, format: 'iife', target: 'es2022', outfile: 'dist/app.js', minify: !dev, sourcemap: false, legalComments: 'eof', logLevel: 'info',
  banner: { js: '"use strict";' }, footer: { js: '/* meshoptimizer decoder & simplifier: Copyright (C) 2016-2026 Arseny Kapoulkine, MIT License */' } });
const page = fs.readFileSync('src/page.html', 'utf8');
fs.writeFileSync('dist/index.html', page.replace('%APP%', './app.js')); // dist만 따로 올려도 되고
fs.writeFileSync('index.html', page.replace('%APP%', './dist/app.js')); // 폴더째 열어도 된다
