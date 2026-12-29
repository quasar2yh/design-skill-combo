// Variants of film frames:  node look.mjs views.json outdir   with [{n, T, o:{cam, sun, look, ...}}]
import fs from 'node:fs';
import { open } from './lib/page.mjs';
const [, , file, out, only] = process.argv; const V = JSON.parse(fs.readFileSync(file, 'utf8')).filter((v) => !only || v.n.startsWith(only));
const p = await open({ query: '?hold=1&q=high', quiet: true });
await p.page.waitForFunction('window.__film && window.__film.ready', null, { timeout: 60000 }).catch(async (e) => { console.log('not ready', String(e).slice(0, 100)); });
for (const v of V) { await p.page.evaluate((v) => { const o = { ...v.o }; if (o.cam) o.camP = o.cam; window.__film.still(v.T, v.dt ?? 1 / 24, o); }, v); await p.page.screenshot({ path: `${out}/${v.n}.png` }); console.log(v.n); }
if (p.errors.length) console.log([...new Set(p.errors)].filter((e) => !/X3595|GPU stall/.test(e)).slice(0, 5).join('\n').slice(0, 2500));
await p.close();
