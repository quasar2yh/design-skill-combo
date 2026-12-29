import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

/** 쓰인 라이브러리와 글꼴의 라이선스 전문을 결과물에 함께 넣는다. */
const licenses = (): Plugin => ({
  name: 'licenses',
  apply: 'build',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'LICENSES.txt', source: readFileSync(new URL('./LICENSES.txt', import.meta.url), 'utf8') });
  },
});

/** 웹 서버 없이 index.html을 바로 열어도 돌아가게, 모듈 대신 보통 스크립트로 연결한다. */
const plainScript = (): Plugin => ({
  name: 'plain-script',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler: (html) => html.replace('<script type="module" crossorigin', '<script defer').replace('<link rel="stylesheet" crossorigin', '<link rel="stylesheet"'),
  },
});

export default defineConfig({
  // 어느 폴더에 올려도 열리도록 모든 주소를 상대 경로로 만든다.
  base: './',
  publicDir: false,
  plugins: [licenses(), plainScript()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
  build: {
    // 결과물은 source/ 바로 위, 넘겨받는 폴더의 맨 위에 놓는다.
    outDir: '..',
    // 상위 폴더에는 source/와 README가 함께 있으므로 비우지 않는다. 파일 이름을 고정해 덮어쓴다.
    emptyOutDir: false,
    target: 'es2022',
    sourcemap: false,
    // 스타일을 스크립트에 섞지 않고 따로 둔다. 게임을 불러오는 동안에도 화면이 제 모습으로 보인다.
    cssCodeSplit: false,
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        format: 'iife',
        codeSplitting: false,
        entryFileNames: 'assets/game.js',
        assetFileNames: (asset) => (asset.names.some((name) => name.endsWith('.css')) ? 'assets/index.css' : 'assets/[name][extname]'),
      },
    },
  },
});
