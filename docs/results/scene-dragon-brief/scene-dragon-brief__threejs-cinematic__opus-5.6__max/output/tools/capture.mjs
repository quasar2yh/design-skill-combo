// Stills by film time:  node capture.mjs out/prefix 0,2.5,7 [--w 1920 --h 1080 --q high --query "&x=1" --gpu intel]
import fs from 'node:fs';
import path from 'node:path';
import { open } from './lib/page.mjs';
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const [out, list] = a, w = +opt('w', 1920), h = +opt('h', 1080);
const times = list.split(',').map(Number);
const p = await open({ w, h, gpu: opt('gpu', 'nvidia'), query: `?hold=1&q=${opt('q', 'high')}${opt('query', '')}` });
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
await p.page.waitForFunction('window.__film && window.__film.ready', null, { timeout: 180000 });
for (const t of times) {
  await p.page.evaluate(([t, dt]) => window.__film.still(t, dt), [t, +opt('dt', 1 / 24)]);
  const f = `${out}${t.toFixed(2).padStart(5, '0')}.png`; await p.page.screenshot({ path: f }); console.log(f);
}
if (p.errors.length) console.log('PAGE ERRORS', [...new Set(p.errors)].slice(0, 6).join('\n').slice(0, 4000));
await p.close();
