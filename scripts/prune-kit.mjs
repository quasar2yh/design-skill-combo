#!/usr/bin/env node
// taste-skill copies its whole kit (~38 MB, ~1,600 files) next to the page. Keep what the page loads and move the
// rest to work/kit-copies/<run-id>/ (git-ignored), then update meta.json's file list.
//   node scripts/prune-kit.mjs <run-id>            report only
//   node scripts/prune-kit.mjs <run-id> --apply    move the files
// "Loads" = files referenced from the top-level pages (recursively through html/css/js/json, srcset included) plus
// every request made while scrolling each page at 1440, 1440@2x, 1024, 768@2x and 390@3x. A module folder that was
// touched (assets/<family>/<name>/) stays whole, as do each touched family's shared files, the kit's top-level files
// and the page's own photographs (assets/img/). Of the flat icon library only the icons the page used stay.
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, posix, relative } from "node:path";
import { chromium } from "playwright-core";
import { RESULTS_DIR, ROOT, parseArgs, serveStatic } from "./lib.mjs";

const args = parseArgs(process.argv.slice(2));
const id = args._[0];
if (!id) throw new Error("usage: node scripts/prune-kit.mjs <run-id> [--apply]");
const runDir = join(RESULTS_DIR, id.split("__")[0], id);
const out = join(runDir, "output");
if (!existsSync(join(out, "assets"))) throw new Error(`${id}: no output/assets folder`);

const list = (root) => {
  const all = [];
  (function walk(d) {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p); else all.push(relative(root, p).split("\\").join("/"));
    }
  })(root);
  return all;
};
const all = list(out);
const allSet = new Set(all);
const pages = all.filter((f) => !f.includes("/") && f.endsWith(".html"));

// Static references.
const used = new Set();
const queue = all.filter((f) => !f.includes("/"));
const refRe = /(?:src|href|poster|content|data-[\w-]+)\s*=\s*["']([^"'#?]+)|url\(\s*["']?([^"')#?]+)|(?:import|from)\s*\(?\s*["']([^"']+)["']|["'`]((?:\.{0,2}\/)?(?:assets|img|photos|icons)\/[^"'`\s?#)]+)["'`]|["'`](\.{1,2}\/[^"'`\s?#)]+\.(?:m?js|css|json|svg|jpe?g|png|webp|avif|woff2?|mp4|webm|glb|wasm|html))["'`]/g;
const follow = (from, ref) => {
  if (!ref || /^(https?:|data:|mailto:|tel:|#|\/\/)/.test(ref)) return;
  const t = ref.startsWith("/") ? ref.slice(1) : posix.normalize(posix.join(posix.dirname(from), ref));
  if (allSet.has(t)) queue.push(t);
  else if (!ref.startsWith(".") && allSet.has(posix.normalize(ref))) queue.push(posix.normalize(ref));
};
while (queue.length) {
  const f = queue.shift();
  if (used.has(f)) continue;
  used.add(f);
  if (!/\.(html|css|m?js|json|svg)$/.test(f)) continue;
  const txt = readFileSync(join(out, f), "utf8");
  for (const m of txt.matchAll(/srcset\s*=\s*["']([^"']+)["']/g)) for (const part of m[1].split(",")) follow(f, part.trim().split(/\s+/)[0]);
  for (const m of txt.matchAll(refRe)) follow(f, m[1] || m[2] || m[3] || m[4] || m[5]);
}

// Live requests.
const { server, url } = await serveStatic(out);
const missing = new Set();
const errors = [];
let browser;
for (const channel of ["chrome", "msedge", "chromium"]) { try { browser = await chromium.launch({ channel }); break; } catch { /* next */ } }
if (!browser) throw new Error("No Chrome/Edge found.");
for (const page of pages) {
  for (const [width, height, dpr] of [[1440, 900, 1], [1440, 900, 2], [1024, 768, 1], [768, 1024, 2], [390, 844, 3]]) {
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dpr });
    const pg = await ctx.newPage();
    pg.on("pageerror", (e) => errors.push(`${page}@${width}: ${e.message}`));
    pg.on("response", (r) => {
      if (!r.url().startsWith(url)) return;
      const p = decodeURIComponent(new URL(r.url()).pathname).slice(1) || "index.html";
      if (r.status() >= 400) missing.add(p); else used.add(p);
    });
    await pg.goto(url + page, { waitUntil: "load", timeout: 60_000 }).catch((e) => errors.push(`${page}: ${e.message}`));
    await pg.waitForTimeout(1500);
    const h = await pg.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += Math.round(height * 0.6)) { await pg.evaluate((y) => scrollTo(0, y), y); await pg.waitForTimeout(250); }
    await pg.waitForTimeout(1500);
    await ctx.close();
  }
}
await browser.close();
server.close();

const dirs = new Set();
const families = new Set();
for (const f of used) {
  const p = f.split("/");
  if (p[0] !== "assets") continue;
  if (p.length >= 4) dirs.add(p.slice(0, 3).join("/") + "/");
  if (p.length >= 3) families.add(p.slice(0, 2).join("/") + "/");
}
const keep = (f) => {
  if (!f.startsWith("assets/") || used.has(f) || f.startsWith("assets/img/")) return true;
  if (f.startsWith("assets/icons/")) return false;
  if ([...dirs].some((d) => f.startsWith(d))) return true;
  const p = f.split("/");
  return p.length === 2 || (p.length === 3 && families.has(p.slice(0, 2).join("/") + "/"));
};
const drop = all.filter((f) => !keep(f));
const bytes = (l) => l.reduce((s, f) => s + statSync(join(out, f)).size, 0);
console.log(`${id}: ${all.length} files · loads ${used.size} · keep ${all.length - drop.length} (${(bytes(all.filter(keep)) / 1e6).toFixed(1)} MB) · move ${drop.length} (${(bytes(drop) / 1e6).toFixed(1)} MB)`);
if (missing.size) console.log("  missing:", [...missing].join(", "));
if (errors.length) console.log("  errors:", errors.slice(0, 10).join("\n    "));
if (!args.apply) process.exit(0);
if (missing.size || errors.length) throw new Error("not moving files while the page has missing files or errors");

const archive = join(ROOT, "work", "kit-copies", id);
for (const f of drop) {
  const to = join(archive, f);
  mkdirSync(dirname(to), { recursive: true });
  renameSync(join(out, f), to);
}
(function clean(d) {
  for (const e of readdirSync(d, { withFileTypes: true })) if (e.isDirectory()) clean(join(d, e.name));
  if (d !== out && !readdirSync(d).length) rmdirSync(d);
})(out);
const metaFile = join(runDir, "meta.json");
const m = JSON.parse(readFileSync(metaFile, "utf8"));
const gone = m.files.filter((f) => f.path && !existsSync(join(runDir, f.path)));
m.files = m.files.filter((f) => !gone.includes(f));
m.pruned = {
  files: (m.pruned?.files ?? 0) + gone.length,
  bytes: (m.pruned?.bytes ?? 0) + gone.reduce((s, f) => s + (f.bytes ?? 0), 0),
  note: "taste-skill kit files the page never loads, moved out of the repo by scripts/prune-kit.mjs",
};
writeFileSync(metaFile, JSON.stringify(m, null, 2));
console.log(`  moved ${drop.length} files to ${relative(ROOT, archive)}; meta.json lists ${m.files.length} files`);
