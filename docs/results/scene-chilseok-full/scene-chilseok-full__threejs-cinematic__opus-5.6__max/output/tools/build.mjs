// src -> dist/film.js (한 파일, 상대 경로). 군집 비행 워커는 문자열로 끼워 넣는다.
import { build } from 'esbuild';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const inlineWorker = {
  name: 'inline-worker',
  setup(b) {
    b.onResolve({ filter: /\.worker\.js$/ }, (a) => ({ path: resolve(a.resolveDir, a.path), namespace: 'worker' }));
    b.onLoad({ filter: /.*/, namespace: 'worker' }, async (a) => {
      const r = await build({ entryPoints: [a.path], bundle: true, minify: true, write: false, format: 'iife', target: 'es2022', charset: 'utf8' });
      return { contents: `export default ${JSON.stringify(r.outputFiles[0].text)};`, loader: 'js', watchFiles: [a.path] };
    });
  },
};
// GLSL 주석과 들여쓰기를 걷어 낸다
const glslMin = {
  name: 'glsl-min',
  setup(b) {
    b.onLoad({ filter: /src[\\/].*\.js$/ }, async (a) => {
      const { readFile } = await import('node:fs/promises');
      let s = await readFile(a.path, 'utf8');
      s = s.replace(/\/\* glsl \*\/\s*`([\s\S]*?)`/g, (_, g) => '`' + g.replace(/\/\/[^\n]*/g, '').replace(/^[ \t]+/gm, '').replace(/\n{2,}/g, '\n') + '`');
      return { contents: s, loader: 'js' };
    });
  },
};

const r = await build({
  entryPoints: [resolve(root, 'src/main.js')],
  outfile: resolve(root, 'dist/film.js'),
  bundle: true, minify: true, format: 'iife', target: 'es2022', charset: 'utf8', legalComments: 'inline',
  loader: { '.bin': 'binary' },
  plugins: [inlineWorker, glslMin], metafile: true,
});
const size = Object.values(r.metafile.outputs)[0].bytes;
console.log(`dist/film.js ${(size / 1024).toFixed(0)} KB`);
if (!existsSync(resolve(root, 'index.html'))) throw new Error('index.html 이 없습니다');
