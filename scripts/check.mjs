#!/usr/bin/env node
// Check each successful run's primary HTML against checks/<prompt>.json (required content present, forbidden
// content absent), and record horizontal overflow and JS errors. Results go to meta.json as `checks`.
//   node scripts/check.mjs            runs without checks, or whose checklist changed
//   node scripts/check.mjs --force    recheck all
// Text is the DOM text (hidden tabs included) plus accessible names (aria-label, title, alt, placeholder).
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import { RESULTS_DIR, ROOT, parseArgs } from "./lib.mjs";

const args = parseArgs(process.argv.slice(2));
const lists = {};
const checklist = (prompt) => {
  if (!(prompt in lists)) {
    const f = join(ROOT, "checks", `${prompt}.json`);
    const raw = existsSync(f) ? readFileSync(f, "utf8") : null;
    lists[prompt] = raw ? { ...JSON.parse(raw), hash: createHash("sha1").update(raw).digest("hex").slice(0, 10) } : null;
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
    if (!args.force && m.checks?.hash === checklist(prompt).hash && m.checks?.file === m.primary) continue;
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

for (const { m, f, dir } of todo) {
  const list = checklist(m.prompt);
  // Read every deliverable HTML (not sources or a skill's QA by-products): some runs split variants into files.
  const files = (m.files ?? []).map((x) => x.path)
    .filter((p) => p && /\.html?$/i.test(p) && !/\.src\.html$/i.test(p) && !/(visual-check|preview|review-\d|[./-]check\.html|snapshot)/i.test(p));
  if (!files.includes(m.primary)) files.unshift(m.primary);
  let text = "";
  let overflowX = 0;
  const jsErrors = [];
  for (const file of files.slice(0, 8)) {
    const page = await ctx.newPage();
    page.on("pageerror", (e) => jsErrors.push(`${file}: ${String(e.message).slice(0, 200)}`));
    await page.goto(pathToFileURL(join(dir, ...file.split("/"))).href, { waitUntil: "load", timeout: 45_000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const r = await page.evaluate(() => {
      const c = document.body.cloneNode(true);
      c.querySelectorAll("script,style,noscript,template").forEach((e) => e.remove());
      // Icon-only controls carry their name in attributes, not text.
      const names = [...c.querySelectorAll("[aria-label],[title],img[alt],[placeholder]")]
        .map((e) => [e.getAttribute("aria-label"), e.getAttribute("title"), e.getAttribute("alt"), e.getAttribute("placeholder")].filter(Boolean).join(" "));
      return { text: (c.textContent + " " + names.join(" ")).replace(/\s+/g, " "), overflowX: document.documentElement.scrollWidth - window.innerWidth };
    });
    await page.close();
    text += " " + r.text;
    if (file === m.primary) overflowX = r.overflowX;
  }
  const count = (p) => (text.match(new RegExp(p, "gi")) ?? []).length;
  const items = list.requirements.map((r) => {
    const missing = (r.all ?? []).filter((p) => count(p) < (r.min ?? 1));
    const forbidden = (r.none ?? []).filter((p) => count(p) > 0);
    return { id: r.id, label: r.label, ok: !missing.length && !forbidden.length, ...(missing.length ? { missing } : {}), ...(forbidden.length ? { forbidden } : {}) };
  });
  m.checks = { hash: list.hash, file: m.primary, files: files.length, passed: items.filter((i) => i.ok).length, total: items.length, items, overflowX: Math.max(0, overflowX), jsErrors };
  writeFileSync(f, JSON.stringify(m, null, 2));
  const miss = items.filter((i) => !i.ok).map((i) => i.id);
  console.log(`  ${m.checks.passed}/${m.checks.total} ${m.id}${miss.length ? `  missing: ${miss.join(", ")}` : ""}${overflowX > 4 ? `  overflowX=${overflowX}px` : ""}${jsErrors.length ? `  jsErrors=${jsErrors.length}` : ""}`);
}
await browser.close();
