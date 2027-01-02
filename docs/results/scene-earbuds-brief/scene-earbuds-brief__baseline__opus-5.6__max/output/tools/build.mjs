// src/ → assets/ (three.js·글꼴·모델 포함, 모두 상대 경로)
import { build } from 'esbuild';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';

// 셰이더에 남은 한글 주석을 읽지 못하는 그래픽 드라이버가 있어 빌드할 때 지운다
const plainShaders = {
  name: 'plain-shaders',
  setup(b) {
    b.onLoad({ filter: /src[\\/](glsl|post)\.js$/ }, async ({ path }) => ({
      contents: (await readFile(path, 'utf8')).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, ''),
    }));
  },
};

rmSync('assets', { recursive: true, force: true });
await build({
  entryPoints: { main: 'src/main.js' },
  outdir: 'assets',
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'es2022',
  loader: { '.bin': 'binary', '.woff2': 'file' },
  assetNames: '[name]',
  legalComments: 'eof',
  logLevel: 'info',
  plugins: [plainShaders],
});

const used = [
  ['three.js', 'three', 'LICENSE'],
  ['meshoptimizer', 'meshoptimizer', 'LICENSE.md'],
  ['함렛 (Hahmlet)', '@fontsource-variable/hahmlet', 'LICENSE'],
];
writeFileSync(
  'assets/LICENSES.txt',
  used
    .map(([name, pkg, file]) => {
      const { version } = JSON.parse(readFileSync(`node_modules/${pkg}/package.json`, 'utf8'));
      const text = readFileSync(`node_modules/${pkg}/${file}`, 'utf8').replace(/\r\n/g, '\n').trim();
      return `${name} — npm ${pkg}@${version}\n${'='.repeat(72)}\n\n${text}\n`;
    })
    .join('\n\n'),
);
