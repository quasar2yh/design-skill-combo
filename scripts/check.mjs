#!/usr/bin/env node
// Check each successful run's primary HTML against checks/<prompt>.json (required content present, forbidden
// content absent), and record horizontal overflow and JS errors. Results go to meta.json as `checks`.
//   node scripts/check.mjs            runs without checks, or whose checklist changed
//   node scripts/check.mjs --force    recheck all
// Text is the DOM text (hidden tabs included) plus accessible names (aria-label, title, alt, placeholder).
// At 1440px, `clipped` counts primary-page text cut off where no scrollbar reaches it, `scrollX` text that needs a
// sideways scroll to come into view.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, relative, sep } from "node:path";
import { chromium } from "playwright-core";
import { AUX_HTML, RESULTS_DIR, ROOT, parseArgs, serveStatic } from "./lib.mjs";

const args = parseArgs(process.argv.slice(2));
const lists = {};
const checklist = (prompt) => {
  if (!(prompt in lists)) {
    const f = join(ROOT, "checks", `${prompt}.json`);
    const raw = existsSync(f) ? readFileSync(f, "utf8") : null;
    const lf = raw?.replace(/\r\n/g, "\n");
    const hash = (text) => createHash("sha1").update(text).digest("hex").slice(0, 10);
    lists[prompt] = lf ? { ...JSON.parse(lf), hashes: [hash(lf), hash(lf.replace(/\n/g, "\r\n"))] } : null;
  }
  return lists[prompt];
};

const todo = [];
for (const prompt of existsSync(RESULTS_DIR) ? readdirSync(RESULTS_DIR) : []) {
  if (prompt.endsWith(".json") || !checklist(prompt)) continue;
  for (const id of readdirSync(join(RESULTS_DIR, prompt))) {
    const f = join(RESULTS_DIR, prompt, id, "meta.json");
    if (!existsSync(f)) continue;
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
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const { server, url: base } = await serveStatic(RESULTS_DIR);
const pageUrl = (dir, p) => base + relative(RESULTS_DIR, join(dir, ...p.split("/"))).split(sep).map(encodeURIComponent).join("/");

for (const { m, f, dir } of todo) {
  const list = checklist(m.prompt);
  // Read every deliverable HTML (not sources or a skill's QA by-products): some runs split variants into files.
  const files = (m.files ?? []).map((x) => x.path)
    .filter((p) => p && /\.html?$/i.test(p) && !/\.src\.html$/i.test(p) && !AUX_HTML.test(p));
  if (!files.includes(m.primary)) files.unshift(m.primary);
  let text = "";
  let overflowX = 0;
  let clipped = [];
  let scrollX = 0;
  const jsErrors = [];
  for (const file of files.slice(0, 8)) {
    const page = await ctx.newPage();
    page.on("pageerror", (e) => jsErrors.push(`${file}: ${String(e.message).slice(0, 200)}`));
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
      const outside = (el, b) => {
        for (let x = el.parentElement; x && x !== document.body; x = x.parentElement) {
          const o = x instanceof SVGSVGElement ? "hidden" : getComputedStyle(x).overflowX;
          if (o === "visible") continue;
          const xb = x.getBoundingClientRect();
          if (b.right <= xb.right + 2 && b.left >= xb.left - 2) continue;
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
    await page.close();
    text += " " + r.text;
    if (file === m.primary) { overflowX = r.overflowX; clipped = r.clipped; scrollX = r.scrollX; }
  }
  const count = (p) => (text.match(new RegExp(p, "gi")) ?? []).length;
  const items = list.requirements.map((r) => {
    const missing = (r.all ?? []).filter((p) => count(p) < (r.min ?? 1));
    const forbidden = (r.none ?? []).filter((p) => count(p) > 0);
    return { id: r.id, label: r.label, ok: !missing.length && !forbidden.length, ...(missing.length ? { missing } : {}), ...(forbidden.length ? { forbidden } : {}) };
  });
  m.checks = { hash: list.hashes[0], file: m.primary, files: files.length, passed: items.filter((i) => i.ok).length, total: items.length, items, overflowX: Math.max(0, overflowX), clipped: clipped.length, clippedSample: clipped.slice(0, 5), scrollX, jsErrors };
  writeFileSync(f, JSON.stringify(m, null, 2));
  const miss = items.filter((i) => !i.ok).map((i) => i.id);
  console.log(`  ${m.checks.passed}/${m.checks.total} ${m.id}${miss.length ? `  missing: ${miss.join(", ")}` : ""}${overflowX > 4 ? `  overflowX=${overflowX}px` : ""}${clipped.length ? `  clipped=${clipped.length} (${clipped.slice(0, 3).join(" | ")})` : ""}${scrollX ? `  scrollX=${scrollX}` : ""}${jsErrors.length ? `  jsErrors=${jsErrors.length}` : ""}`);
}
await browser.close();
server.close();
