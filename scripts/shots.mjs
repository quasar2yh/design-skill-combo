#!/usr/bin/env node
// Screenshot every HTML deliverable of every run with a real browser (system Chrome or Edge), and the primary page
// at phone width (390px): its first screen and up to four screens of the page.
// A slide deck (a prompt whose rubric has `deck: true`) is stepped through at 1280×720 instead (deck.mjs): the first
// screen, each slide as its last step left it (shots/deck/<n>.jpg), every slide on one sheet (the full image) and
// every step on another (shots/deck/steps.jpg). Decks get no phone screenshots.
//   node scripts/shots.mjs            only runs without screenshots
//   node scripts/shots.mjs --force    redo all
//   node scripts/shots.mjs --only <run-id substring>
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { chromium } from "playwright-core";
import { AUX_HTML, RESULTS_DIR, deckPrompts, isolatedPage, parseArgs, serveStatic } from "./lib.mjs";
import { DECK_VIEWPORT, STEPS_ON_SHEET, walkDeck } from "./deck.mjs";

const args = parseArgs(process.argv.slice(2));
const MAX_HTML_PER_RUN = 8;
const FULL_MAX_HEIGHT = 9000;
const PHONE = { width: 390, height: 844 };
const PHONE_SCREENS = 4;

async function launch() {
  for (const channel of ["chrome", "msedge", "chromium"]) {
    try { return await chromium.launch({ channel }); } catch { /* try next */ }
  }
  throw new Error("No Chrome/Edge found for screenshots. Install Google Chrome or run `npx playwright install chromium`.");
}

const DECKS = deckPrompts();
const metas = [];
for (const prompt of existsSync(RESULTS_DIR) ? readdirSync(RESULTS_DIR) : []) {
  const pdir = join(RESULTS_DIR, prompt);
  if (!existsSync(pdir) || prompt.endsWith(".json")) continue;
  for (const id of readdirSync(pdir)) {
    const f = join(pdir, id, "meta.json");
    if (!existsSync(f)) continue;
    if (args.only && !id.includes(args.only)) continue;
    const m = JSON.parse(readFileSync(f, "utf8"));
    const desk = args.force || !m.shots;
    const deck = DECKS.has(prompt);
    const phone = !deck && Boolean(m.primary) && (args.force || !m.phone);
    if (!desk && !phone) continue;
    metas.push({ m, dir: join(pdir, id), file: f, desk, phone, deck });
  }
}
console.log(`${metas.length} runs to screenshot`);
if (!metas.length) process.exit(0);

const browser = await launch();
const openDesk = () => isolatedPage(browser, { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const openPhone = () => isolatedPage(browser, { viewport: PHONE, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const openDeck = () => isolatedPage(browser, { viewport: DECK_VIEWPORT, deviceScaleFactor: 1 });
// Over http, as on GitHub Pages: pages that load ES modules show nothing from file://.
const { server, url: base } = await serveStatic(RESULTS_DIR);
const pageUrl = (dir, p) => base + relative(RESULTS_DIR, join(dir, ...p.split("/"))).split(sep).map(encodeURIComponent).join("/");

// Sections that fade in on scroll stay invisible in a full-page capture unless the page has been scrolled.
// With `scroll-behavior: smooth` each scrollTo below would only start an animation the next one cuts short.
// Each screen stays in view about as long as a reader's quick scroll, so numbers that count up when they come into
// view (and stop when they leave it) reach their final value before the capture.
async function reveal(page) {
  await page.addStyleTag({ content: "html, body { scroll-behavior: auto !important; }" });
  await page.evaluate(async () => {
    const h = Math.min(document.documentElement.scrollHeight, 20000);
    for (let y = 0; y < h; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 400)); }
    scrollTo(0, 0);
  });
  await page.waitForTimeout(1500);
  return page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body?.scrollHeight ?? 0));
}

async function phoneShot(dir, m) {
  const page = await openPhone();
  try {
    await page.goto(pageUrl(dir, m.primary), { waitUntil: "load", timeout: 45_000 });
    await page.waitForTimeout(2000);
    await page.screenshot({ path: join(dir, "shots", "phone.jpg"), type: "jpeg", quality: 78 });
    const height = await reveal(page);
    // One image pixel per CSS pixel keeps four phone screens small.
    await page.screenshot({
      path: join(dir, "shots", "phone.full.jpg"), type: "jpeg", quality: 72, scale: "css", fullPage: true,
      clip: { x: 0, y: 0, width: PHONE.width, height: Math.min(height, PHONE.height * PHONE_SCREENS) },
    });
    console.log(`  ✔ ${m.id} · 390px (${height}px)`);
    return { file: m.primary, first: "shots/phone.jpg", full: "shots/phone.full.jpg", height };
  } catch (e) {
    console.log(`  ✘ ${m.id} · 390px: ${String(e.message).split("\n")[0]}`);
    return { file: m.primary, error: String(e.message).split("\n")[0] };
  } finally {
    await page.close();
  }
}

/** Lay 16:9 images out in a grid 1440px wide, each with a label under it; returns the sheet's height. */
async function sheet(items, cols, path) {
  const gap = 16;
  const w = Math.floor((1440 - gap * (cols + 1)) / cols);
  const page = await openDesk();
  try {
    await page.setContent(`<!doctype html><body style="margin:0;background:#e9e7e1;font:600 15px system-ui,sans-serif">
      <div style="display:grid;grid-template-columns:repeat(${cols},${w}px);gap:${gap}px;padding:${gap}px">${items.map((x) => `
        <figure style="margin:0"><img src="data:image/jpeg;base64,${x.buf.toString("base64")}" style="display:block;width:${w}px;height:${Math.round((w * 9) / 16)}px;object-fit:contain;background:#fff;outline:1px solid #c9c5bb">
        <figcaption style="padding:5px 2px 0;color:#3b3934">${x.label}</figcaption></figure>`).join("")}
      </div>`);
    await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
    const height = Math.ceil(await page.evaluate(() => document.body.firstElementChild.getBoundingClientRect().height));
    await page.screenshot({ path, type: "jpeg", quality: 74, fullPage: true, clip: { x: 0, y: 0, width: 1440, height } });
    return height;
  } finally {
    await page.close();
  }
}

async function deckShots(dir, m, f, i) {
  const page = await openDeck();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 300)));
  rmSync(join(dir, "shots", "deck"), { recursive: true, force: true });
  mkdirSync(join(dir, "shots", "deck"), { recursive: true });
  try {
    await page.goto(pageUrl(dir, f.path), { waitUntil: "load", timeout: 45_000 });
    const frames = [];
    const walk = await walkDeck(page, {
      onStep: async ({ slide, step }) => frames.push({ slide, step, buf: await page.screenshot({ type: "jpeg", quality: 78 }) }),
    });
    const thumb = `shots/${i}.jpg`;
    const full = `shots/${i}.full.jpg`;
    const stepsSheet = "shots/deck/steps.jpg";
    writeFileSync(join(dir, thumb), frames[0].buf);
    const lasts = walk.slides.map((_, n) => frames.findLast((x) => x.slide === n));
    const slides = lasts.map((x, n) => {
      const img = `shots/deck/${n + 1}.jpg`;
      writeFileSync(join(dir, img), x.buf);
      return { img, steps: walk.slides[n].steps };
    });
    const height = await sheet(lasts.map((x, n) => ({ buf: x.buf, label: `${n + 1}장` })), 3, join(dir, full));
    await sheet(frames.slice(0, STEPS_ON_SHEET).map((x) => ({ buf: x.buf, label: `${x.slide + 1}장 · ${x.step + 1}/${walk.slides[x.slide].steps}` })), 4, join(dir, stepsSheet));
    console.log(`  ✔ ${m.id} · ${f.path} (deck: ${slides.length} slides, ${frames.length} steps, ${walk.key ?? "no key"}${errors.length ? `, ${errors.length} JS errors` : ""})`);
    return { file: f.path, thumb, full, height, errors, deck: { key: walk.key, ended: walk.ended, steps: frames.length, stepsSheet, slides } };
  } catch (e) {
    console.log(`  ✘ ${m.id} · ${f.path}: ${String(e.message).split("\n")[0]}`);
    return { file: f.path, error: String(e.message).split("\n")[0] };
  } finally {
    await page.close();
  }
}

for (const { m, dir, file, desk, phone, deck } of metas) {
  mkdirSync(join(dir, "shots"), { recursive: true });
  if (phone) m.phone = await phoneShot(dir, m);
  if (!desk) { writeFileSync(file, JSON.stringify(m, null, 2)); continue; }
  const html = (m.files ?? [])
    .filter((f) => f.path && /\.html?$/i.test(f.path) && !/\.src\.html$/i.test(f.path) && (f.path === m.primary || !AUX_HTML.test(f.path)))
    .sort((a, b) => (a.path === m.primary ? -1 : b.path === m.primary ? 1 : a.path.localeCompare(b.path)))
    .slice(0, MAX_HTML_PER_RUN);
  m.shots = [];
  for (const [i, f] of html.entries()) {
    if (deck && f.path === m.primary) { m.shots.push(await deckShots(dir, m, f, i)); continue; }
    const page = await openDesk();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 300)));
    try {
      await page.goto(pageUrl(dir, f.path), { waitUntil: "load", timeout: 45_000 });
      await page.waitForTimeout(2000);
      const thumb = `shots/${i}.jpg`;
      const full = `shots/${i}.full.jpg`;
      await page.screenshot({ path: join(dir, thumb), type: "jpeg", quality: 78 });
      const height = await reveal(page);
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
