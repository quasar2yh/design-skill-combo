// src → assets/main.js 한 파일로 묶는다. 결과는 상대 경로만 쓰므로 어느 폴더에서 열어도 된다.
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dev = process.argv.includes('--dev');
const r = await build({
  entryPoints: [path.join(root, 'src/main.js')],
  outfile: path.join(root, 'assets/main.js'),
  bundle: true,
  format: 'iife',
  target: ['es2022'],
  minify: !dev,
  legalComments: 'inline',
  loader: { '.bin': 'binary' },
  define: { __DEV__: dev ? 'true' : 'false' },
  logLevel: 'warning',
  metafile: true,
  plugins: [{
    // 셰이더 문자열의 주석과 들여쓰기를 걷어낸다
    name: 'glsl-min',
    setup(b) {
      if (dev) return;
      b.onLoad({ filter: /src[\\/](gfx|world)[\\/].*\.js$/ }, async (a) => {
        let s = await fs.promises.readFile(a.path, 'utf8');
        s = s.replace(/\/\* glsl \*\/ `([^`]*)`/g, (_, g) => '`' + g.replace(/\/\/[^\n]*/g, '').replace(/^[ \t]+/gm, '').replace(/\n{2,}/g, '\n') + '`');
        return { contents: s, loader: 'js' };
      });
    },
  }],
});
const size = fs.statSync(path.join(root, 'assets/main.js')).size;
console.log(`assets/main.js ${(size / 1024).toFixed(0)} KB`, r.warnings.length ? `경고 ${r.warnings.length}` : '');
