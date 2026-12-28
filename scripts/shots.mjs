#!/usr/bin/env node
// Screenshot every HTML deliverable of every run with a real browser (system Chrome or Edge), and the primary page
// at phone width (390px): its first screen and up to four screens of the page.
// A slide deck (a prompt of the slides medium) is stepped through at 1280×720 instead (deck.mjs): the first
// screen, each slide as its last step left it (shots/deck/<n>.jpg), every slide on one sheet (the full image) and
// every step on another (shots/deck/steps.jpg). Decks get no phone screenshots.
// A game or an animation scene (docs/adr/0007) is walked at fixed moments with fixed input (stage.mjs): its frames go on
// one sheet (the full image), and the thumbnail is one of them. Only the primary page, and no phone screenshots.
//   node scripts/shots.mjs            only runs without screenshots
//   node scripts/shots.mjs --force    redo all
//   node scripts/shots.mjs --only <run-id substring>
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { chromium } from "playwright-core";
import { AUX_HTML, RESULTS_DIR, isolatedPage, loadRubrics, mediumOf, parseArgs, serveStatic } from "./lib.mjs";
import { DECK_VIEWPORT, STEPS_ON_SHEET, walkDeck } from "./deck.mjs";
import { TIMED_SHEET, sheet } from "./sheet.mjs";
import { openStage, stageOf } from "./stage.mjs";
import { isBlank, loadedFiles, runPrefix } from "./stage-check.mjs";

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

const { rubrics } = loadRubrics();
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
    const medium = mediumOf(rubrics, prompt);
    const deck = medium === "slides";
    const stage = stageOf(medium);
    const phone = !deck && !stage && Boolean(m.primary) && (args.force || !m.phone);
    if (!desk && !phone) continue;
    metas.push({ m, dir: join(pdir, id), file: f, desk, phone, deck, stage });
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
    frames.length = walk.steps.length; // without a last screen that turned out to repeat an earlier one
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
    const height = await sheet(openDesk, lasts.map((x, n) => ({ buf: x.buf, label: `${n + 1}장` })), { cols: 3, path: join(dir, full) });
    await sheet(openDesk, frames.slice(0, STEPS_ON_SHEET).map((x) => ({ buf: x.buf, label: `${x.slide + 1}장 · ${x.step + 1}/${walk.slides[x.slide].steps}` })), { cols: 4, path: join(dir, stepsSheet) });
    console.log(`  ✔ ${m.id} · ${f.path} (deck: ${slides.length} slides, ${frames.length} steps, ${walk.key ?? "no key"}${errors.length ? `, ${errors.length} JS errors` : ""})`);
    return { file: f.path, thumb, full, height, errors, deck: { key: walk.key, ended: walk.ended, steps: frames.length, stepsSheet, slides } };
  } catch (e) {
    console.log(`  ✘ ${m.id} · ${f.path}: ${String(e.message).split("\n")[0]}`);
    return { file: f.path, error: String(e.message).split("\n")[0] };
  } finally {
    await page.close();
  }
}

/** The frame for the card: the first of `choices` that shows something, or the first of all. */
async function coverOf(frames, choices) {
  const tool = await openDesk();
  try {
    for (const i of choices) if (!(await isBlank(tool, frames[i].buf))) return i;
    return choices[0];
  } finally {
    await tool.close();
  }
}

/** The primary page of a game or scene run, walked as `stage` says. Notes the files it loaded in `m.loaded`. */
async function stageShots(dir, m, stage) {
  const page = await isolatedPage(browser, { viewport: stage.viewport, deviceScaleFactor: 1 });
  try {
    const opened = await openStage(page, pageUrl(dir, m.primary));
    const frames = [];
    const did = await stage.walk(opened, async ({ i, label }) => { if (i < stage.onSheet) frames.push({ label, buf: await page.screenshot({ type: "jpeg", quality: 88 }) }); });
    const thumb = "shots/0.jpg";
    const full = "shots/0.full.jpg";
    const cover = await coverOf(frames, stage.cover);
    writeFileSync(join(dir, thumb), frames[cover].buf);
    const height = await sheet(openDesk, frames, { ...TIMED_SHEET, aspect: stage.viewport.width / stage.viewport.height, path: join(dir, full) });
    m.loaded = loadedFiles(opened.requests, runPrefix(dir));
    console.log(`  ✔ ${m.id} · ${m.primary} (${frames.length} frames${opened.errors.length ? `, ${opened.errors.length} errors` : ""})`);
    return { file: m.primary, thumb, full, height, errors: [...new Set(opened.errors)].slice(0, 10), stage: { ...stage.viewport, frames: frames.map((x) => x.label), cover, ...did } };
  } catch (e) {
    console.log(`  ✘ ${m.id} · ${m.primary}: ${String(e.message).split("\n")[0]}`);
    return { file: m.primary, error: String(e.message).split("\n")[0] };
  } finally {
    await page.close();
  }
}

for (const { m, dir, file, desk, phone, deck, stage } of metas) {
  mkdirSync(join(dir, "shots"), { recursive: true });
  if (phone) m.phone = await phoneShot(dir, m);
  if (!desk) { writeFileSync(file, JSON.stringify(m, null, 2)); continue; }
  if (stage) {
    m.shots = m.primary ? [await stageShots(dir, m, stage)] : [];
    writeFileSync(file, JSON.stringify(m, null, 2));
    continue;
  }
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
