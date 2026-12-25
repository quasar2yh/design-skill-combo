#!/usr/bin/env node
// Check each successful run's primary HTML against checks/<prompt>.json (required content present, forbidden
// content absent), and record horizontal overflow and JS errors. Results go to meta.json as `checks`.
//   node scripts/check.mjs            runs without checks, or whose checklist changed
//   node scripts/check.mjs --force    recheck all
//   node scripts/check.mjs --only <run-id substring>
// Text is the DOM text (hidden tabs included) plus accessible names (aria-label, title, alt, placeholder).
// At 1440px, `clipped` counts primary-page text cut off where no scrollbar reaches it, `scrollX` text that needs a
// sideways scroll to come into view.
// Layout measures of the primary page: the rendered size of text, text boxes that overlap each other, interactive
// controls, and at 390px whether the page scrolls sideways or puts text off screen. `clicks` presses each visible control
// once and counts how many changed the page.
// A slide deck (a prompt of the slides medium) is stepped through at 1280×720 instead (deck.mjs), and `deck`
// records per slide its steps, the motion set off on entering it, slide number, cut-off text, text size and overlaps,
// and its text, plus the key that
// worked, speaker notes found in the page and whether the last slide is a thank-you slide. `clipped` and `layout`
// then come from the slides; there is no click sweep and no 390px check.
// A game or an animation scene (docs/adr/0007) is walked at fixed moments with fixed input instead (stage-check.mjs),
// and `stage` records its frame rate, motion, blank frames and errors; a scene has no checklist.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, relative, sep } from "node:path";
import { chromium } from "playwright-core";
import { AUX_HTML, RESULTS_DIR, ROOT, isolatedPage, loadRubrics, mediumOf, parseArgs, serveStatic } from "./lib.mjs";
import { DECK_VIEWPORT, closingSlide, findNotes, walkDeck } from "./deck.mjs";
import { stageOf } from "./stage.mjs";
import { checkStage } from "./stage-check.mjs";

const args = parseArgs(process.argv.slice(2));
const { rubrics } = loadRubrics();
const lists = {};
const checklist = (prompt) => {
  if (!(prompt in lists)) {
    const f = join(ROOT, "checks", `${prompt}.json`);
    const raw = existsSync(f) ? readFileSync(f, "utf8") : null;
    const lf = raw?.replace(/\r\n/g, "\n");
    const hash = (text) => createHash("sha1").update(text).digest("hex").slice(0, 10);
    lists[prompt] = lf ? { ...JSON.parse(lf), hashes: [hash(lf), hash(lf.replace(/\n/g, "\r\n"))] }
      : stageOf(mediumOf(rubrics, prompt)) ? { requirements: [], hashes: ["no-list"] } : null;
  }
  return lists[prompt];
};

const todo = [];
for (const prompt of existsSync(RESULTS_DIR) ? readdirSync(RESULTS_DIR) : []) {
  if (prompt.endsWith(".json") || !checklist(prompt)) continue;
  for (const id of readdirSync(join(RESULTS_DIR, prompt))) {
    const f = join(RESULTS_DIR, prompt, id, "meta.json");
    if (!existsSync(f) || (args.only && !id.includes(args.only))) continue;
    const m = JSON.parse(readFileSync(f, "utf8"));
    if (m.status !== "ok" || !m.primary) continue;
    if (!args.force && checklist(prompt).hashes.includes(m.checks?.hash) && m.checks?.file === m.primary) continue;
    todo.push({ m, f, dir: join(RESULTS_DIR, prompt, id) });
  }
}
console.log(`${todo.length} runs to check`);
if (!todo.length) process.exit(0);

let browser;
for (const channel of ["chrome", "msedge", "chromium"]) {
  try { browser = await chromium.launch({ channel }); break; } catch { /* next */ }
}
if (!browser) throw new Error("No Chrome/Edge found.");
const openDesk = () => isolatedPage(browser, { viewport: { width: 1440, height: 900 } });
const openPhone = () => isolatedPage(browser, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const openDeck = () => isolatedPage(browser, { viewport: DECK_VIEWPORT });
const { server, url: base } = await serveStatic(RESULTS_DIR);
const pageUrl = (dir, p) => base + relative(RESULTS_DIR, join(dir, ...p.split("/"))).split(sep).map(encodeURIComponent).join("/");

for (const { m, f, dir } of todo) {
  const list = checklist(m.prompt);
  if (stageOf(mediumOf(rubrics, m.prompt))) { await stageRun(m, f, dir, list); continue; }
  const isDeck = mediumOf(rubrics, m.prompt) === "slides";
  // Read every deliverable HTML (not sources or a skill's QA by-products): some runs split variants into files.
  const files = (m.files ?? []).map((x) => x.path)
    .filter((p) => p && /\.html?$/i.test(p) && !/\.src\.html$/i.test(p) && !AUX_HTML.test(p));
  if (!files.includes(m.primary)) files.unshift(m.primary);
  let text = "";
  let overflowX = 0;
  let clipped = [];
  let scrollX = 0;
  const jsErrors = [];
  const clickErrors = [];
  let layout = null;
  let clicks = null;
  let sweeping = false;
  for (const file of files.slice(0, 8)) {
    const page = await openDesk();
    page.on("pageerror", (e) => (sweeping ? clickErrors : jsErrors).push(`${file}: ${String(e.message).slice(0, 200)}`));
    await page.goto(pageUrl(dir, file), { waitUntil: "load", timeout: 45_000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const r = await page.evaluate(() => {
      const c = document.body.cloneNode(true);
      c.querySelectorAll("script,style,noscript,template").forEach((e) => e.remove());
      // Icon-only controls carry their name in attributes, not text.
      const names = [...c.querySelectorAll("[aria-label],[title],img[alt],[placeholder]")]
        .map((e) => [e.getAttribute("aria-label"), e.getAttribute("title"), e.getAttribute("alt"), e.getAttribute("placeholder")].filter(Boolean).join(" "));
      // Text outside the first view horizontally: "clipped" when nothing scrolls to it (past an overflow-hidden box,
      // an <svg>, or the edge of a page that does not scroll sideways), "scrollX" when a sideways scroll reaches it.
      const vw = window.innerWidth;
      const pageScrolls = document.documentElement.scrollWidth > vw
        && ![document.body, document.documentElement].some((e) => /hidden|clip/.test(getComputedStyle(e).overflowX));
      // Not counted: a strip that moves on its own (a ticker), and a whole panel waiting beside an HTML box (a
      // carousel slide, the next step) — the page brings those into view itself. Past the edge of an <svg> always counts.
      const moving = (el, stop) => {
        for (let y = el; y && y !== stop; y = y.parentElement) {
          const s = getComputedStyle(y);
          if (s.animationName !== "none" && s.animationIterationCount === "infinite") return true;
        }
        return false;
      };
      const outside = (el, b) => {
        if (el.closest("[aria-hidden=true], [inert]")) return null;
        for (let x = el.parentElement; x && x !== document.body; x = x.parentElement) {
          const svg = x instanceof SVGSVGElement;
          const o = svg ? "hidden" : getComputedStyle(x).overflowX;
          if (o === "visible") continue;
          const xb = x.getBoundingClientRect();
          if (b.right <= xb.right + 2 && b.left >= xb.left - 2) continue;
          if (!svg && (moving(el, x) || b.right <= xb.left + 2 || b.left >= xb.right - 2)) return null;
          return o === "hidden" || o === "clip" ? "clipped" : "scrollX";
        }
        return b.right <= vw + 2 ? null : pageScrolls ? "scrollX" : "clipped";
      };
      const clipped = [];
      let scrollX = 0;
      for (const el of document.body.querySelectorAll("*")) {
        if (el.childElementCount || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|TITLE|DESC)$/i.test(el.tagName)) continue;
        const t = el.textContent.trim();
        if (!t) continue;
        const b = el.getBoundingClientRect();
        if (!b.width || getComputedStyle(el).visibility === "hidden") continue;
        const o = outside(el, b);
        if (o === "clipped") clipped.push(t.slice(0, 40));
        else if (o === "scrollX") scrollX++;
      }
      return { text: (c.textContent + " " + names.join(" ")).replace(/\s+/g, " "), overflowX: document.documentElement.scrollWidth - vw, clipped, scrollX };
    });
    if (file === m.primary && !isDeck) {
      layout = await page.evaluate(measureText);
      sweeping = true;
      clicks = await clickSweep(page).catch((e) => ({ error: String(e.message).split("\n")[0] }));
      sweeping = false;
      clicks.errorCount = clickErrors.length;
      clicks.errors = clickErrors.slice(0, 5);
    }
    await page.close();
    text += " " + r.text;
    if (file === m.primary) { overflowX = r.overflowX; clipped = r.clipped; scrollX = r.scrollX; }
  }
  // The primary page at phone width: does it scroll sideways or cut text off? Text past the screen edge counts only
  // when nothing lets the reader get to it: not inside a part that scrolls or clips sideways on purpose (a carousel,
  // a row of phone mockups, a screen waiting off to the side), not hidden from the reader, and not parked wholly off
  // screen by absolute positioning (a skip link or screen-reader text at left:-9999px).
  let deck = null;
  if (isDeck) {
    deck = await deckCheck(dir, m.primary).catch((e) => ({ error: String(e.message).split("\n")[0] }));
    if (!deck.error) {
      overflowX = deck.overflowX;
      clipped = deck.cutTexts;
      scrollX = 0;
      layout = deck.layout;
    }
  }
  const phonePage = isDeck ? null : await openPhone();
  await phonePage?.goto(pageUrl(dir, m.primary), { waitUntil: "load", timeout: 45_000 }).catch(() => {});
  await phonePage?.waitForTimeout(1500);
  const phoneR = isDeck ? null : await phonePage.evaluate(() => {
    const vw = window.innerWidth;
    const hidden = [document.body, document.documentElement].some((e) => /hidden|clip/.test(getComputedStyle(e).overflowX));
    const page = new Set([document.body, document.documentElement]);
    const contained = (el) => {
      if (el.closest("[aria-hidden=true], [inert], [hidden]")) return true;
      for (let x = el.parentElement; x && !page.has(x); x = x.parentElement) {
        const cs = getComputedStyle(x);
        if (cs.overflowX !== "visible" || cs.visibility === "hidden") return true;
      }
      return false;
    };
    const parked = (el, b) => {
      if (b.right > 0 && b.left < vw) return false;
      for (let y = el; y && !page.has(y); y = y.parentElement) if (/absolute|fixed/.test(getComputedStyle(y).position)) return true;
      return false;
    };
    let cut = 0;
    for (const el of document.body.querySelectorAll("*")) {
      if (el.childElementCount || !el.textContent.trim()) continue;
      const b = el.getBoundingClientRect();
      if (b.width && (b.right > vw + 2 || b.left < -2) && !contained(el) && !parked(el, b)) cut++;
    }
    return { overflowX: hidden ? 0 : Math.max(0, document.documentElement.scrollWidth - vw), offscreen: cut };
  }).catch(() => null);
  await phonePage?.close();
  const count =(p) => (text.match(new RegExp(p, "gi")) ?? []).length;
  const items = list.requirements.map((r) => {
    const missing = (r.all ?? []).filter((p) => count(p) < (r.min ?? 1));
    const forbidden = (r.none ?? []).filter((p) => count(p) > 0);
    return { id: r.id, label: r.label, ok: !missing.length && !forbidden.length, ...(missing.length ? { missing } : {}), ...(forbidden.length ? { forbidden } : {}) };
  });
  m.checks = { hash: list.hashes[0], file: m.primary, files: files.length, passed: items.filter((i) => i.ok).length, total: items.length, items, overflowX: Math.max(0, overflowX), clipped: clipped.length, clippedSample: clipped.slice(0, 5), scrollX, jsErrors, layout, phone: phoneR, clicks, ...(deck ? { deck: deck.error ? deck : deck.summary } : {}) };
  writeFileSync(f, JSON.stringify(m, null, 2));
  const miss = items.filter((i) => !i.ok).map((i) => i.id);
  const d = m.checks.deck;
  const deckLog = !d ? "" : d.error ? `  deck error: ${d.error}` : `  deck: ${d.slides} slides · ${d.steps} steps · ${d.key ?? "no key"} · counter ${d.counter.shown}/${d.slides} · notes ${d.notes.dom + d.notes.script}${d.closing ? " · thank-you slide" : ""}`;
  console.log(`  ${m.checks.passed}/${m.checks.total} ${m.id}${deckLog}${miss.length ? `  missing: ${miss.join(", ")}` : ""}${overflowX > 4 ? `  overflowX=${overflowX}px` : ""}${clipped.length ? `  clipped=${clipped.length} (${clipped.slice(0, 3).join(" | ")})` : ""}${scrollX ? `  scrollX=${scrollX}` : ""}${jsErrors.length ? `  jsErrors=${jsErrors.length}` : ""}`);
}
await browser.close();
server.close();

async function stageRun(m, f, dir, list) {
  const medium = mediumOf(rubrics, m.prompt);
  try {
    const url = pageUrl(dir, m.primary);
    const r = await checkStage({ open: (viewport) => isolatedPage(browser, { viewport }), url, dir, medium, requirements: list.requirements });
    m.loaded = [...new Set([...(m.loaded ?? []), ...r.files])].sort();
    m.checks = { hash: list.hashes[0], file: m.primary, ...r.checks };
  } catch (e) {
    console.log(`  ✘ ${m.id}: ${String(e.message).split("\n")[0]}`);
    return;
  }
  writeFileSync(f, JSON.stringify(m, null, 2));
  const s = m.checks.stage;
  const miss = m.checks.items.filter((i) => !i.ok).map((i) => i.id);
  console.log(`  ${m.checks.total ? `${m.checks.passed}/${m.checks.total} ` : ""}${m.id}  ${s.fps ?? "?"} fps (slowest second ${s.slowest ?? "?"}) · blank ${s.blank}/${s.frames.length} · errors ${s.errorCount}${medium === "scenes" ? ` · autoplay ${s.autoplay ? "yes" : "no"} · loop ${s.loop == null ? "?" : s.loop ? "yes" : "no"} (${s.loopDiffs.join(", ")} vs ${s.typicalDiffs.join(", ")})` : ` · start [${s.start.join(", ")}] · again [${s.again ?? "R key"}]`}${s.missing.length ? ` · 404: ${s.missing.join(", ")}` : ""}${miss.length ? `  missing: ${miss.join(", ")}` : ""}`);
}

// Step through a deck (deck.mjs) and sum up each slide as its last step left it. JS errors on load are counted with
// the page above; `errorCount` counts those thrown while stepping.
async function deckCheck(dir, file) {
  const page = await openDeck();
  const errors = [];
  let walking = false;
  page.on("pageerror", (e) => { if (walking) errors.push(String(e.message).slice(0, 200)); });
  try {
    await page.goto(pageUrl(dir, file), { waitUntil: "load", timeout: 45_000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const notes = await page.evaluate(findNotes).catch(() => ({ dom: 0, script: 0, samples: [] }));
    walking = true;
    const walk = await walkDeck(page);
    walking = false;
    const share = (t) => (t.chars ? Math.round((t.small / t.chars) * 1000) / 1000 : 0);
    const lasts = walk.slides.map((s) => s.last.state);
    const perSlide = walk.slides.map((s, i) => {
      const st = s.last.state;
      return {
        n: i + 1, steps: s.steps, entry: i ? (s.first.state.motion ?? null) : null,
        counter: st.counter?.text ?? null, cut: st.cut.length, cutSample: st.cut.slice(0, 3),
        overlaps: st.type.overlaps, smallTextShare: share(st.type), medianBoxPx: st.type.medianPx, text: st.texts.join(" · ").slice(0, 700),
      };
    });
    const total = lasts.reduce((a, s) => ({ chars: a.chars + s.type.chars, small: a.small + s.type.small }), { chars: 0, small: 0 });
    const medians = perSlide.map((s) => s.medianBoxPx).filter((x) => x != null).sort((a, b) => a - b);
    const shownCounters = perSlide.filter((s) => s.counter);
    return {
      summary: {
        key: walk.key, arrowKeys: walk.arrowKeys, ended: walk.ended, drift: walk.drift,
        slides: perSlide.length, steps: walk.steps.length,
        counter: { shown: shownCounters.length, distinct: new Set(lasts.map((s) => s.counter?.cur).filter((x) => x != null)).size, sample: shownCounters[0]?.counter ?? null },
        notes,
        closing: closingSlide(lasts.at(-1).texts),
        errorCount: errors.length, errors: errors.slice(0, 5),
        perSlide,
      },
      overflowX: Math.max(0, ...walk.steps.map((e) => e.state.overflowX)),
      cutTexts: lasts.flatMap((s, i) => s.cut.map((t) => `${i + 1}장: ${t}`)),
      layout: {
        smallTextShare: share(total), medianBoxPx: medians.length ? medians[medians.length >> 1] : null,
        overlaps: perSlide.reduce((a, s) => a + s.overlaps, 0), overlapSlides: perSlide.filter((s) => s.overlaps).map((s) => s.n),
        height: DECK_VIEWPORT.height,
      },
    };
  } finally {
    await page.close();
  }
}

// Press each visible control of the primary page once (buttons, tabs, summaries, in-page links, checkboxes, selects,
// sliders, elements with onclick) and record whether the page changed: DOM or attribute mutations, or a scroll.
// Links to other pages, form submits and new windows are blocked. A page that changes by itself (timers, animation)
// is measured against how much it changes while idle. Changes drawn only on a <canvas> are not seen.
async function clickSweep(page, max = 24, wait = 400) {
  const found = await page.evaluate((max) => {
    const sel = 'button, [role=button], [role=tab], [role=switch], [role=checkbox], summary, a[href^="#"], input[type=checkbox], input[type=radio], input[type=range], select, [onclick]';
    const all = [...document.querySelectorAll(sel)];
    const vis = all.filter((e) => {
      const r = e.getBoundingClientRect();
      const cs = getComputedStyle(e);
      return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && !e.disabled;
    }).slice(0, max);
    vis.forEach((e, i) => e.setAttribute("data-sweep", i));
    const label = (e) => (e.getAttribute("aria-label") || e.textContent || e.value || e.tagName).trim().replace(/\s+/g, " ").slice(0, 30);
    return { controls: all.length, labels: vis.map(label) };
  }, max);
  await page.evaluate(() => {
    window.__sweep = 0;
    new MutationObserver((ms) => { window.__sweep += ms.length; })
      .observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
    document.addEventListener("submit", (e) => e.preventDefault(), true);
    document.addEventListener("click", (e) => {
      const a = e.target.closest?.("a[href]");
      if (a && (!a.getAttribute("href").startsWith("#") || a.getAttribute("href") === "#")) e.preventDefault();
    }, true);
    window.open = () => null;
  });
  const idle = await page.evaluate((ms) => new Promise((r) => { const a = window.__sweep; setTimeout(() => r(window.__sweep - a), ms); }), wait * 2);
  const threshold = Math.ceil(idle * 0.75) + 1;
  let changed = 0;
  let tried = 0;
  const noEffect = [];
  for (let i = 0; i < found.labels.length; i++) {
    const before = await page.evaluate(() => [window.__sweep, scrollX, scrollY]);
    const ok = await page.evaluate((i) => {
      const e = document.querySelector(`[data-sweep="${i}"]`);
      if (!e) return false;
      if (e.type === "range") {
        e.value = e.value === e.max ? e.min : e.max;
        e.dispatchEvent(new Event("input", { bubbles: true }));
        e.dispatchEvent(new Event("change", { bubbles: true }));
      } else if (e.tagName === "SELECT") {
        e.selectedIndex = (e.selectedIndex + 1) % Math.max(1, e.options.length);
        e.dispatchEvent(new Event("change", { bubbles: true }));
      } else e.click();
      return true;
    }, i).catch(() => false);
    if (!ok) continue;
    tried++;
    await page.waitForTimeout(wait);
    // A new document lost the observer: the click left the page (history.pushState keeps it).
    if (!(await page.evaluate(() => typeof window.__sweep === "number").catch(() => false))) return { controls: found.controls, tried, changed, noEffect, idle, navigated: found.labels[i] };
    const after = await page.evaluate(() => [window.__sweep, scrollX, scrollY]);
    if (after[0] - before[0] >= threshold || after[1] !== before[1] || after[2] !== before[2]) changed++;
    else if (noEffect.length < 8) noEffect.push(found.labels[i]);
  }
  return { controls: found.controls, tried, changed, noEffect, idle };
}

// Runs in the page. Text is measured per line box of each visible text node, so SVG labels scaled to fit count at
// the size they are drawn. A box under 12px tall is about a font under 10px. Overlaps count pairs of line boxes from
// different text nodes that cover at least a third of the smaller one, on the first three screens.
function measureText() {
  const seen = new Map();
  const shown = (el) => {
    if (seen.has(el)) return seen.get(el);
    let ok = true;
    for (let x = el; x && x.nodeType === 1; x = x.parentElement) {
      const cs = getComputedStyle(x);
      if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) < 0.1) { ok = false; break; }
    }
    seen.set(el, ok);
    return ok;
  };
  const boxes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let id = 0;
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n.textContent.trim();
    const el = n.parentElement;
    if (!t || !el || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|TITLE|DESC)$/i.test(el.tagName) || !shown(el)) continue;
    id++;
    const rects = el.closest("text") ? [el.getBoundingClientRect()] : (() => { const r = document.createRange(); r.selectNodeContents(n); return [...r.getClientRects()]; })();
    for (const b of rects) if (b.width > 1 && b.height > 1) boxes.push({ id, x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height, chars: t.length / rects.length });
  }
  const total = boxes.reduce((a, b) => a + b.chars, 0) || 1;
  const small = boxes.filter((b) => b.h < 12).reduce((a, b) => a + b.chars, 0);
  const hs = boxes.map((b) => b.h).sort((a, b) => a - b);
  const top = boxes.filter((b) => b.y < innerHeight * 3).slice(0, 2500);
  let overlaps = 0;
  const sample = [];
  for (let i = 0; i < top.length; i++) for (let j = i + 1; j < top.length; j++) {
    const a = top[i], b = top[j];
    if (a.id === b.id) continue;
    const ix = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), iy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
    if (ix > 0 && iy > 0 && ix * iy >= Math.min(a.w * a.h, b.w * b.h) / 3) { overlaps++; if (sample.length < 5) sample.push([Math.round(a.x), Math.round(a.y)]); }
  }
  const controls = document.querySelectorAll("button, input, select, textarea, summary, [role=button], [role=tab], [role=slider], [role=switch]").length;
  return { textBoxes: boxes.length, smallTextShare: Math.round((small / total) * 1000) / 1000, medianBoxPx: hs.length ? Math.round(hs[hs.length >> 1] * 10) / 10 : null, overlaps, overlapSample: sample, controls, height: document.documentElement.scrollHeight };
}
