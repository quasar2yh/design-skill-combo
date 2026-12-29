// Stepped playback, to judge motion:  node seq.mjs outprefix t0 t1 stepFps saveEvery [--gpu ..]
import fs from 'node:fs';
import path from 'node:path';
import { open } from './lib/page.mjs';
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const [out, t0, t1, fps, every] = [a[0], +a[1], +a[2], +a[3], +a[4]];
const p = await open({ w: +opt('w', 1920), h: +opt('h', 1080), gpu: opt('gpu', 'nvidia'), query: `?hold=1&q=${opt('q', 'high')}`, quiet: true });
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
await p.page.waitForFunction('window.__film && window.__film.ready', null, { timeout: 180000 });
for (let i = 0, T = t0; T < t1 - 1e-6; i++, T = t0 + i / fps) { await p.page.evaluate(([T, dt, f]) => window.__film.seq(T, dt, f), [T, 1 / fps, i === 0]); if (i % every === 0) await p.page.screenshot({ path: `${out}${T.toFixed(3).padStart(6, '0')}.png` }); }
if (p.errors.length) console.log('PAGE ERRORS', [...new Set(p.errors)].filter((e) => !/X3595/.test(e)).slice(0, 6).join('\n').slice(0, 3000));
await p.close();
