// src/main.js 와 three.js 를 한 파일로 묶는다. index.html 이 상대 경로로 불러온다.
import { build } from 'esbuild';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const result = await build({
  absWorkingDir: root,
  entryPoints: ['src/main.js'],
  outfile: 'assets/penguin.bundle.js',
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2020'],
  charset: 'utf8',
  legalComments: 'eof',
  metafile: true,
  logLevel: 'warning',
});

const [file, info] = Object.entries(result.metafile.outputs)[0];
console.log(`${file}  ${(info.bytes / 1024).toFixed(0)} KB`);
