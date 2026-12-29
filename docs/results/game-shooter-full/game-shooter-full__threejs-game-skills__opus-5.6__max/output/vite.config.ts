import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';

const root = path.dirname(fileURLToPath(import.meta.url));

const NOTICES = [
  ['three.js 0.184.0 (MIT)', 'node_modules/three/LICENSE'],
  ['lil-gui 0.21.0 (MIT), ?debug 화면에서만 사용', 'node_modules/lil-gui/LICENSE.md'],
  ['Gasoek One (SIL OFL 1.1), 쓰는 글자만 남긴 "Deck Display"', 'src/assets/fonts/OFL-GasoekOne.txt'],
  ['IBM Plex Sans KR (SIL OFL 1.1), 쓰는 글자만 남기고 이름을 바꾼 "Deck UI"', 'src/assets/fonts/OFL-IBMPlexSansKR.txt'],
] as const;

/**
 * 빌드 마무리.
 * 1) 프로젝트 폴더를 그대로 정적 서버에 올려도 열리도록 dist/index.html과 같은 화면을 맨 위에도 둔다.
 * 2) 압축 과정에서 빠지는 라이선스 고지를 dist/LICENSES.txt로 함께 내보낸다.
 */
function finishBuild(): Plugin {
  return {
    name: 'finish-build',
    apply: 'build',
    async closeBundle() {
      const html = await readFile(path.join(root, 'dist/index.html'), 'utf8');
      await writeFile(path.join(root, 'index.html'), html.replaceAll('./assets/', './dist/assets/'));
      const parts: string[] = [];
      for (const [title, file] of NOTICES) {
        parts.push(`${'='.repeat(72)}\n${title}\n${'='.repeat(72)}\n\n${(await readFile(path.join(root, file), 'utf8')).trim()}\n`);
      }
      await writeFile(path.join(root, 'dist/LICENSES.txt'), parts.join('\n'));
    },
  };
}

export default defineConfig({
  root: path.join(root, 'src'),
  // 어떤 하위 경로에 올려도 동작하도록 상대 경로로 빌드한다
  base: './',
  publicDir: false,
  build: {
    outDir: path.join(root, 'dist'),
    emptyOutDir: true,
    assetsDir: 'assets',
    target: 'es2022',
    chunkSizeWarningLimit: 900,
  },
  server: { fs: { allow: [root] } },
  plugins: [finishBuild()],
});
