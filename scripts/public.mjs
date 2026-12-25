#!/usr/bin/env node
// Leave only the public copy of each game and animation scene run in docs/results (docs/adr/0006): the files its page
// loads and the source code the model wrote. The rest (raw assets, build caches, a skill's test screenshots, unused
// parts of npm packages) moves to work/full/<prompt>/<run-id>/, which git ignores, and meta.json lists it in `public`.
// Run it after shots, check and judge, which use everything the run left behind. A run already done is skipped; one that
// was stopped halfway (`public.pending` in its meta.json) gets its files back and starts again.
//   node scripts/public.mjs                    every game and scene run that has been checked
//   node scripts/public.mjs --only <run-id substring>
//   node scripts/public.mjs --dry-run          say what would move
//   node scripts/public.mjs --restore [--only …]   put the moved files back, for example to check a run again
// "Loads" is what the page asked for while shots.mjs and check.mjs walked it (`loaded` in meta.json) plus the files
// named in the html, css, js and json among those. The walk is repeated on the public copy, and a file it then misses
// comes back.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, rmdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { chromium } from "playwright-core";
import { RESULTS_DIR, ROOT, isolatedPage, loadRubrics, mediumOf, parseArgs, serveStatic } from "./lib.mjs";
import { openStage, stageOf } from "./stage.mjs";
import { loadedFiles, runPrefix } from "./stage-check.mjs";

const args = parseArgs(process.argv.slice(2));
const FULL_DIR = join(ROOT, "work", "full");
/** GitHub Pages holds 1 GB for the whole gallery: a run above this is for a person to decide on. */
const WARN_BYTES = 20 * 1024 * 1024;
const SOURCE = /\.(html?|s?css|[mc]?[jt]sx?|json|glsl|vert|frag|wgsl|hlsl|md|txt|svg|vue|svelte|astro|toml|ya?ml|py|sh|ps1|bat)$/i;
const SOURCE_MAX = 1024 * 1024;
const TEXT = /\.(html?|css|m?js|json|gltf|svg)$/i;
const mb = (n) => `${(n / 1024 / 1024).toFixed(1)}MB`;

const walkDir = (dir, base = dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  const p = join(dir, e.name);
  return e.isDirectory() ? walkDir(p, base) : [relative(base, p).split(sep).join("/")];
});
const at = (dir, path) => join(dir, ...path.split("/"));
function move(from, to) {
  mkdirSync(dirname(to), { recursive: true });
  renameSync(from, to);
}
/** Remove the folders a move left empty, from `dir` up to but not including `root`. */
function dropEmpty(dir, root) {
  while (dir !== root && dir.startsWith(root) && existsSync(dir) && !readdirSync(dir).length) { rmdirSync(dir); dir = dirname(dir); }
}
/** An npm package counts as one entry, or a run would list its thousands of files. */
const packageOf = (path) => /^(.*?\/node_modules\/(?:@[^/]+\/)?[^/]+)\//.exec(path)?.[1] ?? null;

const sha = (file) => createHash("sha1").update(readFileSync(file)).digest("hex");
function groupBy(xs, key) {
  const out = new Map();
  for (const x of xs) out.set(key(x), [...(out.get(key(x)) ?? []), x]);
  return [...out.values()];
}
const sharedStart = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i; };
/** Its name with the folder it is in: "models/fox.glb". A file beside the page is named alone. */
const tailOf = (path) => path.split("/").slice(-2).join("/").replace(/^output\//, "");
/**
 * The files among `all` whose content is also in another file of the same name: a build copies public/models/fox.glb to
 * dist/models/fox.glb. The copy that counts is one the page loaded, or else the one nearest to the page.
 */
function spareCopies(dir, all, loaded, primary) {
  const spare = new Set();
  for (const group of groupBy([...all].filter(([f]) => !packageOf(f)), ([f, bytes]) => `${bytes} ${tailOf(f)}`)) {
    if (group.length < 2) continue;
    for (const same of groupBy(group.map(([f]) => f), (f) => sha(at(dir, f)))) {
      const [, ...rest] = same.sort((a, b) => loaded.includes(b) - loaded.includes(a) || sharedStart(b, primary) - sharedStart(a, primary));
      for (const f of rest) if (!loaded.includes(f)) spare.add(f);
    }
  }
  return spare;
}

/** What stays: loaded files, the files those name, and source code outside packages. */
function keepSet(dir, all, loaded, primary) {
  const keep = new Set(loaded.filter((f) => all.has(f)));
  const queue = [...keep];
  const spare = spareCopies(dir, all, loaded, primary);
  const rest = [...all.keys()].filter((f) => !packageOf(f) && !spare.has(f) && !f.endsWith(".map")); // source maps are for developer tools
  while (queue.length) {
    const f = queue.pop();
    if (!TEXT.test(f) || packageOf(f)) continue;
    const text = readFileSync(at(dir, f), "utf8");
    for (const x of rest) {
      if (keep.has(x)) continue;
      if (text.includes(tailOf(x)) || (dirname(x) === dirname(f) && text.includes(x.split("/").pop()))) { keep.add(x); queue.push(x); }
    }
  }
  for (const [f, bytes] of all) if (!packageOf(f) && SOURCE.test(f) && bytes <= SOURCE_MAX) keep.add(f);
  // A package that stays, even in part, keeps its license next to it.
  const packages = new Set([...keep].map(packageOf).filter(Boolean));
  for (const f of all.keys()) if (packages.has(dirname(f)) && /\/licen[cs]e[^/]*$/i.test(f)) keep.add(f);
  return keep;
}

function summarize(files) {
  const out = new Map();
  for (const [path, bytes] of files) {
    const pkg = packageOf(path);
    const e = out.get(pkg ?? path) ?? { path: pkg ?? path, bytes: 0, ...(pkg && { files: 0 }) };
    e.bytes += bytes;
    if (pkg) e.files++;
    out.set(e.path, e);
  }
  return [...out.values()].sort((a, b) => b.bytes - a.bytes);
}

const { rubrics } = loadRubrics();
const runs = [];
for (const prompt of existsSync(RESULTS_DIR) ? readdirSync(RESULTS_DIR) : []) {
  if (prompt.endsWith(".json") || !stageOf(mediumOf(rubrics, prompt))) continue;
  for (const id of readdirSync(join(RESULTS_DIR, prompt))) {
    const dir = join(RESULTS_DIR, prompt, id);
    const file = join(dir, "meta.json");
    if (!existsSync(file) || (args.only && !id.includes(args.only))) continue;
    const m = JSON.parse(readFileSync(file, "utf8"));
    if (args.restore ? !m.public : (m.public && !m.public.pending) || m.status !== "ok" || !m.primary) continue;
    if (!args.restore && !(m.checks?.stage && m.loaded)) { console.log(`  – ${id}: not checked yet, left as it is`); continue; }
    runs.push({ m, dir, file, full: join(FULL_DIR, prompt, id), stage: stageOf(mediumOf(rubrics, prompt)) });
  }
}
console.log(args.restore ? `${runs.length} runs to restore` : `${runs.length} runs to reduce to their public copy`);
if (!runs.length) process.exit(0);

/** Put a run's moved files back and forget its public copy. Returns how many came back. */
function restore({ m, dir, file, full }) {
  const back = existsSync(full) ? walkDir(full) : [];
  for (const f of back) if (!existsSync(at(dir, f))) move(at(full, f), at(dir, f));
  rmSync(full, { recursive: true, force: true });
  m.files = [...m.files, ...(m.public.dropped ?? [])];
  delete m.public;
  writeFileSync(file, JSON.stringify(m, null, 2));
  return back.length;
}
if (args.restore) {
  for (const run of runs) {
    if (!run.m.public.pending && !existsSync(run.full)) { console.log(`  ✘ ${run.m.id}: ${relative(ROOT, run.full)} is not on this computer`); continue; }
    console.log(`  ✔ ${run.m.id}: ${restore(run)} files back`);
  }
  process.exit(0);
}

let browser;
for (const channel of ["chrome", "msedge", "chromium"]) {
  try { browser = await chromium.launch({ channel }); break; } catch { /* next */ }
}
if (!browser) throw new Error("No Chrome/Edge found.");
const { server, url: base } = await serveStatic(RESULTS_DIR);

/** The files the page asks for and does not get, on the same walk as before. */
async function missingNow({ m, dir, stage }) {
  const prefix = runPrefix(dir);
  const page = await isolatedPage(browser, { viewport: stage.viewport });
  try {
    const opened = await openStage(page, base + `${prefix.slice(1)}${m.primary}`.split("/").map(encodeURIComponent).join("/"));
    await stage.walk(opened, async () => {});
    return loadedFiles(opened.missing, prefix);
  } finally {
    await page.close();
  }
}

let warned = 0;
/** Reduce one run. Its meta.json says `pending` from before the first move until the public copy has been walked. */
async function reduce(run) {
  const { m, dir, file, full } = run;
  if (m.public?.pending && !args["dry-run"]) console.log(`  · ${m.id}: stopped halfway before, ${restore(run)} files back first`);
  const all = new Map(walkDir(join(dir, "output")).map((f) => [`output/${f}`, statSync(at(dir, `output/${f}`)).size]));
  const keep = keepSet(dir, all, [m.primary, ...m.loaded], m.primary);
  const moving = new Map([...all].filter(([f]) => !keep.has(f)));
  const total = (entries) => [...entries].reduce((a, [, b]) => a + b, 0);
  if (args["dry-run"]) {
    console.log(`  · ${m.id}: ${all.size} files ${mb(total(all))} → ${keep.size} files ${mb(total(all) - total(moving))}`);
    for (const x of summarize(moving).slice(0, 8)) console.log(`      ${mb(x.bytes)} ${x.path}${x.files ? ` (${x.files} files)` : ""}`);
    return;
  }
  rmSync(full, { recursive: true, force: true }); // left by an earlier run of the same ID: a run stopped halfway is `pending`
  const movedTo = relative(ROOT, full).split(sep).join("/");
  m.public = { pending: true, movedTo };
  writeFileSync(file, JSON.stringify(m, null, 2));
  for (const f of moving.keys()) { move(at(dir, f), at(full, f)); dropEmpty(dirname(at(dir, f)), dir); }
  const restored = [];
  let lost = [];
  for (let round = 0; round < 4; round++) {
    lost = (await missingNow(run)).filter((f) => !m.checks.stage.missing.includes(f));
    const back = lost.filter((f) => moving.has(f));
    if (!back.length) break;
    for (const f of back) { move(at(full, f), at(dir, f)); dropEmpty(dirname(at(full, f)), full); moving.delete(f); restored.push(f); }
  }
  const bytes = total([...all].filter(([f]) => !moving.has(f)));
  m.public = {
    bytes, movedTo, movedBytes: total(moving), moved: summarize(moving), dropped: m.files.filter((x) => x.path && moving.has(x.path)),
    ...(restored.length && { restored }), ...(lost.length && { missing: lost }),
  };
  m.files = m.files.filter((x) => !x.path || !moving.has(x.path));
  writeFileSync(file, JSON.stringify(m, null, 2));
  console.log(`  ${lost.length ? "✘" : "✔"} ${m.id}: ${mb(bytes)} public, ${mb(m.public.movedBytes)} moved${restored.length ? `, ${restored.length} brought back` : ""}${lost.length ? ` · 404: ${lost.join(", ")}` : ""}`);
  if (bytes > WARN_BYTES) { warned++; console.log(`    ⚠ over ${mb(WARN_BYTES)}: decide whether to publish it. Largest: ${[...all].filter(([f]) => !moving.has(f)).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([f, b]) => `${f} ${mb(b)}`).join(", ")}`); }
}
for (const run of runs) {
  try { await reduce(run); } catch (e) {
    process.exitCode = 1;
    console.log(`  ✘ ${run.m.id}: ${String(e.message).split("\n")[0]}. Nothing is lost: run the same command again.`);
  }
}
await browser.close();
server.close();
if (warned) console.log(`\n${warned} run(s) are over ${mb(WARN_BYTES)}.`);
