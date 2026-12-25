import { defineConfig } from 'vite';

// Source lives in ./src (index.html included). The production build is written
// to ./dist with relative asset paths so any static web server (or a sub-path)
// can host it. The root ./index.html simply forwards to ./dist/.
export default defineConfig({
  root: 'src',
  base: './',
  server: {
    host: '127.0.0.1',
    port: 5188,
    strictPort: true,
  },
  preview: {
    host: '127.0.0.1',
    port: 4188,
    strictPort: true,
  },
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    sourcemap: false,
    chunkSizeWarningLimit: 900,
  },
});
