// 장면 데이터 모듈을 Node 에서 불러온다 (JSON 가져오기 구문 차이를 esbuild 로 흡수).
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildSync } from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(os.tmpdir(), `neon-alley-scene-${process.pid}-${Math.random().toString(36).slice(2)}.mjs`);
buildSync({
  stdin: {
    contents: `export { buildAlley } from './src/world/alley.js'; export { buildSigns } from './src/world/signs.js';`,
    resolveDir: root, loader: 'js',
  },
  bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error',
});
const mod = await import(pathToFileURL(out));
fs.unlinkSync(out);

export function buildScene() {
  const a = mod.buildAlley();
  const s = mod.buildSigns(a.B);
  return { ...a, signs: s, lights: [...a.lights, ...s.lights] };
}
