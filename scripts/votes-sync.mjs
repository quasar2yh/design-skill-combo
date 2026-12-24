#!/usr/bin/env node
// Fetch the vote totals from the Apps Script web app (votes/Code.gs) and write votes.json for the gallery: likes per run
// and champions per prompt, keeping only runs and prompts that docs/results/index.json knows. The votes workflow runs
// this every five minutes and pushes the file to the votes branch when the totals changed.
//   VOTES_READ_KEY=... node scripts/votes-sync.mjs [--out votes.json] [--previous old.json]
// The endpoint is bench.config.json site.votesEndpoint, or VOTES_URL. Without one it does nothing.
// Writes changed=true|false to $GITHUB_OUTPUT when that is set.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const argv = process.argv.slice(2);
const arg = (name, fallback) => { const i = argv.indexOf(`--${name}`); return i >= 0 ? argv[i + 1] : fallback; };
const out = arg("out", "votes.json");
const previous = arg("previous", out);
const readJson = (f) => { try { return JSON.parse(readFileSync(f, "utf8")); } catch { return null; } };
const report = (changed) => process.env.GITHUB_OUTPUT && appendFileSync(process.env.GITHUB_OUTPUT, `changed=${changed}\n`);

const config = readJson(join(ROOT, "bench.config.json")) ?? {};
const endpoint = process.env.VOTES_URL || config.site?.votesEndpoint;
if (!endpoint) { console.log("No votes endpoint (bench.config.json site.votesEndpoint): nothing to do."); report(false); process.exit(0); }
const key = process.env.VOTES_READ_KEY;
if (!key) throw new Error("Set VOTES_READ_KEY to the Apps Script READ_KEY property.");

const index = readJson(join(ROOT, "docs", "results", "index.json"));
if (!index) throw new Error("docs/results/index.json is missing: run npm run site first.");
const runs = new Map(index.runs.map((r) => [r.id, r.prompt]));

const res = await fetch(`${endpoint}?key=${encodeURIComponent(key)}`, { redirect: "follow" });
if (!res.ok) throw new Error(`Votes endpoint answered ${res.status}`);
const raw = await res.json();
if (!raw.ok) throw new Error(`Votes endpoint refused: ${raw.error ?? "unknown"}`);

const likes = {};
for (const [run, n] of Object.entries(raw.likes ?? {})) if (runs.has(run) && n > 0) likes[run] = n;
const champions = {};
for (const [prompt, byRun] of Object.entries(raw.champions ?? {})) {
  for (const [run, n] of Object.entries(byRun ?? {})) {
    if (runs.get(run) !== prompt || !(n > 0)) continue;
    (champions[prompt] ??= {})[run] = n;
  }
}
const sorted = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, typeof v === "object" ? sorted(v) : v]));
const next = { asOf: raw.asOf, likes: sorted(likes), champions: sorted(champions) };

const old = existsSync(previous) ? readJson(previous) : null;
const same = old && JSON.stringify(old.likes) === JSON.stringify(next.likes) && JSON.stringify(old.champions) === JSON.stringify(next.champions);
if (same) { console.log(`Unchanged since ${old.asOf}: ${Object.keys(likes).length} liked runs.`); report(false); process.exit(0); }
mkdirSync(dirname(resolve(out)), { recursive: true });
writeFileSync(out, JSON.stringify(next, null, 1) + "\n");
const picks = Object.values(champions).reduce((s, o) => s + Object.values(o).reduce((a, b) => a + b, 0), 0);
console.log(`${out}: ${Object.values(likes).reduce((a, b) => a + b, 0)} likes on ${Object.keys(likes).length} runs, ${picks} champions (${raw.events} events, as of ${raw.asOf}).`);
report(true);
