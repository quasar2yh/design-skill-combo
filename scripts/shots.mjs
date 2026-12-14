#!/usr/bin/env node
// Screenshot every HTML deliverable of every run with a real browser (system Chrome or Edge).
//   node scripts/shots.mjs            only runs without screenshots
//   node scripts/shots.mjs --force    redo all
//   node scripts/shots.mjs --only <run-id substring>
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { chromium } from "playwright-core";
import { AUX_HTML, RESULTS_DIR, parseArgs, serveStatic } from "./lib.mjs";

const args = parseArgs(process.argv.slice(2));
const MAX_HTML_PER_RUN = 8;
const FULL_MAX_HEIGHT = 9000;

async function launch() {
  for (const channel of ["chrome", "msedge", "chromium"]) {
    try { return await chromium.launch({ channel }); } catch { /* try next */ }
  }
  throw new Error("No Chrome/Edge found for screenshots. Install Google Chrome or run `npx playwright install chromium`.");
}

const metas = [];
for (const prompt of existsSync(RESULTS_DIR) ? readdirSync(RESULTS_DIR) : []) {
  const pdir = join(RESULTS_DIR, prompt);
  if (!existsSync(pdir) || prompt.endsWith(".json")) continue;
  for (const id of readdirSync(pdir)) {
    const f = join(pdir, id, "meta.json");
    if (!existsSync(f)) continue;
    if (args.only && !id.includes(args.only)) continue;
    const m = JSON.parse(readFileSync(f, "utf8"));
    if (!args.force && m.shots) continue;
    metas.push({ m, dir: join(pdir, id), file: f });
  }
}
console.log(`${metas.length} runs to screenshot`);
if (!metas.length) process.exit(0);

const browser = await launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
// Over http, as on GitHub Pages: pages that load ES modules show nothing from file://.
const { server, url: base } = await serveStatic(RESULTS_DIR);
const pageUrl = (dir, p) => base + relative(RESULTS_DIR, join(dir, ...p.split("/"))).split(sep).map(encodeURIComponent).join("/");

for (const { m, dir, file } of metas) {
  const html = (m.files ?? [])
    .filter((f) => f.path && /\.html?$/i.test(f.path) && !/\.src\.html$/i.test(f.path) && (f.path === m.primary || !AUX_HTML.test(f.path)))
    .sort((a, b) => (a.path === m.primary ? -1 : b.path === m.primary ? 1 : a.path.localeCompare(b.path)))
    .slice(0, MAX_HTML_PER_RUN);
  mkdirSync(join(dir, "shots"), { recursive: true });
  m.shots = [];
  for (const [i, f] of html.entries()) {
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 300)));
    try {
      await page.goto(pageUrl(dir, f.path), { waitUntil: "load", timeout: 45_000 });
      await page.waitForTimeout(2000);
      const thumb = `shots/${i}.jpg`;
      const full = `shots/${i}.full.jpg`;
      await page.screenshot({ path: join(dir, thumb), type: "jpeg", quality: 78 });
      // Sections that fade in on scroll stay invisible in a full-page capture unless the page has been scrolled.
      // With `scroll-behavior: smooth` each scrollTo below would only start an animation the next one cuts short.
      await page.addStyleTag({ content: "html, body { scroll-behavior: auto !important; }" });
      await page.evaluate(async () => {
        const h = Math.min(document.documentElement.scrollHeight, 20000);
        for (let y = 0; y < h; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); }
        scrollTo(0, 0);
      });
      await page.waitForTimeout(800);
      const height = await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body?.scrollHeight ?? 0));
      await page.screenshot({
        path: join(dir, full), type: "jpeg", quality: 72, fullPage: height <= FULL_MAX_HEIGHT,
        ...(height > FULL_MAX_HEIGHT ? { clip: { x: 0, y: 0, width: 1440, height: FULL_MAX_HEIGHT }, fullPage: true } : {}),
      });
      m.shots.push({ file: f.path, thumb, full, height, errors });
      console.log(`  ✔ ${m.id} · ${f.path} (${height}px${errors.length ? `, ${errors.length} JS errors` : ""})`);
    } catch (e) {
      m.shots.push({ file: f.path, error: String(e.message).split("\n")[0] });
      console.log(`  ✘ ${m.id} · ${f.path}: ${String(e.message).split("\n")[0]}`);
    } finally {
      await page.close();
    }
  }
  writeFileSync(file, JSON.stringify(m, null, 2));
}
await browser.close();
server.close();
