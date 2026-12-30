// npm run build : src/ → dist/chilseok.js (three.js까지 한 파일로 묶음, 상대 경로)
import { build } from 'esbuild';

await build({
  entryPoints: ['src/main.js'],
  outfile: 'dist/chilseok.js',
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2020'],
  legalComments: 'eof',
  loader: { '.woff2': 'dataurl' },
  logLevel: 'info',
});
