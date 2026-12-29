// Plays the real page for a while and reports what the projector says:  node run.mjs [seconds] [--gpu intel|nvidia|soft] [--w 1920 --h 1080] [--cdn 1] [--shots out/prefix]
import { open } from './lib/page.mjs';
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const sec = +(a[0] && !a[0].startsWith('--') ? a[0] : 22), gpu = opt('gpu', 'nvidia'), t0 = Date.now();
const p = await open({ w: +opt('w', 1920), h: +opt('h', 1080), gpu: gpu === 'soft' ? 'none' : gpu, args: gpu === 'soft' ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [], cdn: !!opt('cdn', ''), query: '?stats=1' + opt('query', '') });
await p.page.waitForFunction(() => document.getElementById('veil')?.dataset.gone || !document.getElementById('veil'), null, { timeout: 240000 }); console.log('first frame after', ((Date.now() - t0) / 1000).toFixed(1), 's');
const pre = opt('shots', ''); const end = Date.now() + sec * 1000; let i = 0; while (Date.now() < end) { await new Promise((r) => setTimeout(r, 1000)); if (pre) await p.page.screenshot({ path: `${pre}${String(i++).padStart(2, '0')}.png` }); }
console.log('errors:', [...new Set(p.errors)].filter((e) => !/X3595|GPU stall/.test(e)).slice(0, 5).join('\n') || 'none'); await p.close();
