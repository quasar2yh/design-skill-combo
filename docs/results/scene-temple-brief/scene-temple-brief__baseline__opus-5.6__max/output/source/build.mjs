// src/ → ../assets/app.js 한 파일로 묶는다. three 는 package.json 에 고정한 버전을 쓴다.
import { build } from 'esbuild';
const r = await build({
  entryPoints: ['src/main.js'],
  outfile: '../assets/app.js',
  bundle: true,
  format: 'esm',
  target: 'es2022',
  minify: true,
  legalComments: 'eof',
  metafile: true,
  plugins: [
    {
      name: 'glsl-min',
      setup(b) {
        // 셰이더 문자열의 군더더기 공백만 줄인다
        b.onLoad({ filter: /source[\\/]src[\\/].*\.js$/ }, async (a) => {
          const { readFile } = await import('node:fs/promises');
          return { contents: (await readFile(a.path, 'utf8')).replace(/^[ \t]+(?=[^ \t])/gm, ' '), loader: 'js' };
        });
      },
    },
  ],
});
console.log('assets/app.js', (Object.values(r.metafile.outputs)[0].bytes / 1024).toFixed(0) + ' KB');
