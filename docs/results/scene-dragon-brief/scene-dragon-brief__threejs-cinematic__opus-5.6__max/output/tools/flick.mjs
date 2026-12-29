// Frame-to-frame unrest without film grain:  node flick.mjs outdir 2.0,5.3,... [frames] [fps] [--q high --gpu nvidia]
import fs from 'node:fs';
import { open } from './lib/page.mjs';
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const out = a[0], list = a[1].split(',').map(Number), n = +(a[2] ?? 6), fps = +(a[3] ?? 60); fs.mkdirSync(out, { recursive: true });
const p = await open({ w: +opt('w', 1920), h: +opt('h', 1080), gpu: opt('gpu', 'nvidia'), query: `?hold=1&q=${opt('q', 'high')}${opt('query', '')}`, quiet: true });
await p.page.waitForFunction('window.__film && window.__film.ready', null, { timeout: 180000 });
for (const t of list) for (let i = 0; i < n; i++) { await p.page.evaluate(([T, dt, f]) => window.__film.seq(T, dt, f, { grain: 0 }), [t + i / fps, 1 / fps, i === 0]); await p.page.screenshot({ path: `${out}/s${t.toFixed(2).padStart(5, '0')}_${i}.png` }); }
if (p.errors.length) console.log([...new Set(p.errors)].filter((e) => !/X3595/.test(e)).slice(0, 5).join('\n').slice(0, 2500));
await p.close();
