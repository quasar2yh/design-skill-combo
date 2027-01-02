// src/ -> assets/app.js (three.js 포함, 상대 경로). 결과는 루트의 index.html에서 바로 재생된다.
import { build, context } from 'esbuild';
const opt = { entryPoints: ['src/main.js'], bundle: true, format: 'esm', target: ['es2022'], minify: true, legalComments: 'none', outfile: 'assets/app.js', logLevel: 'info',
  banner: { js: '/* three.js r188 | Copyright 2010-2026 three.js authors | MIT License | https://github.com/mrdoob/three.js/blob/r188/LICENSE */' } };
if (process.argv.includes('--watch')) { const c = await context({ ...opt, minify: false, sourcemap: 'inline' }); await c.watch(); } else await build(opt);
